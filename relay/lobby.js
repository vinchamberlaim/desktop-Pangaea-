// Who is online, and asking each other to be friends, to join a team or to come and play. Shared by worker.js and local.mjs.
// Nothing is written down here: each phone keeps its own friends and team, and says who they are when it connects. What the relay
// knows about someone lasts as long as their connection. Messages are JSON, and anything that doesn't fit the rules is dropped.
//
// Each phone has a secret key. Its id is a hash of that, so an id can be given to friends without letting them pretend to be you.
// The open list gives a name and a number that is new for each connection, never an id. You get someone's id only when you both say yes.
import {createHash,randomInt} from 'node:crypto';
export const LOBBY='/lobby',CROWD=1000, // people online at once
  LISTED=100,                           // names sent for one look at the list
  TALK=20,                              // messages a second from one phone before it is cut off
  LONGEST=9000,TEAM=8,FRIENDS=100,BLOCKED=100,ASKS=12;
const KEY=/^[a-z0-9]{20}$/,PUB=/^[\w-]{16}$/,ROOMY=/^[a-z0-9-]{12,48}$/,KINDS=['friend','team','come','join'];
export const nameOf=s=>typeof s==='string'?s.slice(0,40).replace(/[^\p{L}\p{N} '’.-]/gu,'').replace(/\s+/g,' ').trim().slice(0,16):'';
const ids=(L,n)=>Array.isArray(L)?[...new Set(L.filter(v=>PUB.test(v)))].slice(0,n):[],hash=s=>createHash('sha256').update('pangaea '+s).digest('base64url').slice(0,16);

// all(): everyone connected, as {a,save(),say(object),drop(code,why)}. a is what is known about them, and save() keeps it
export function lobby(all){
  const here=but=>all().filter(q=>q!==but&&q.a.id&&q.a.id!==but?.a.id);
  const barred=(a,b)=>a.no.includes(b.id)||b.no.includes(a.id);
  const tie=(a,b)=>{if(barred(a,b))return 0;return(a.friends.includes(b.id)&&b.friends.includes(a.id)?1:0)|(a.team&&a.team===b.team?2:0)};
  const card=(a,t)=>({id:a.id,k:a.k,name:a.name,world:a.world,friend:!!(t&1),team:!!(t&2)});
  // after something about q has changed: tell the people it matters to. was: their ties before
  function spread(q,was){const near=[];for(const o of here(q)){const t=tie(q.a,o.a);if(t){near.push(card(o.a,t));o.say({t:'on',...card(q.a,t)})}else if(was?.get(o))o.say({t:'off',id:q.a.id})}q.say({t:'near',L:near})}
  const ties=q=>new Map(here(q).map(o=>[o,tie(q.a,o.a)]));
  const by=(q,k)=>here(q).find(o=>o.a.k===k);
  const DO={
    // what a phone says about itself: first on connecting, then whenever it changes
    me(q,m){const a=q.a,first=!a.id;if(first){if(!KEY.test(m.key||''))return q.drop(4005,'No key');const id=hash(m.key);
        for(const o of all())if(o!==q&&o.a.id===id){o.a.id='';o.save();o.drop(4001,'Opened again')}
        if(here().length>=CROWD)return q.drop(4002,'Full');Object.assign(a,{id,friends:[],no:[],asks:[],put:[],team:''})}
      const was=first?null:ties(q),team=typeof m.team==='string'&&KEY.test(m.team)?m.team:'';
      a.name=nameOf(m.name)||'Player';a.show=m.show!==false;a.friends=ids(m.friends,FRIENDS);a.no=ids(m.no,BLOCKED);a.world=/^[a-f0-9]{8}([1-9]\d{0,2})?$/.test(m.world||'')?m.world:'';
      // which connection to a world is theirs. Only the relay and that phone know it, so nobody can pass for somebody else there
      a.pass=/^[a-f0-9]{32}$/.test(m.pass||'')?m.pass:'';
      if(team&&team!==a.team&&here(q).filter(o=>o.a.team===team).length>=TEAM){a.team='';q.say({t:'fullteam'})}else a.team=team;
      q.save();if(first)q.say({t:'you',id:a.id,k:a.k});spread(q,was)},
    // the list of everyone online who doesn't mind being on it. find: part of a name
    look(q,m){const f=nameOf(m.find).toLowerCase(),L=here(q).filter(o=>o.a.show&&!barred(q.a,o.a)&&!tie(q.a,o.a)),F=f?L.filter(o=>o.a.name.toLowerCase().includes(f)):L;
      q.say({t:'list',n:L.length,found:F.length,L:F.slice(0,LISTED).map(o=>[o.a.k,o.a.name])})},
    ask(q,m){const o=by(q,m.to),a=q.a;if(!KINDS.includes(m.kind)||!o||!o.a.show&&!tie(a,o.a))return q.say({t:'gone'});const t=tie(a,o.a);
      // inviting into worlds is for people you know. Someone who has said no isn't bothered again, and the asker isn't told
      if(m.kind==='come'||m.kind==='join'){if(!t)return;if(m.kind==='come'&&!ROOMY.test(m.code||''))return}else if(t&(m.kind==='friend'?1:2))return;
      if(m.kind==='team'&&!a.team)return;if(barred(a,o.a)||o.a.put.includes(a.id+m.kind))return;
      o.a.asks=o.a.asks.filter(s=>s[0]!==a.id||s[1]!==m.kind);if(o.a.asks.length>=ASKS)return;o.a.asks.push([a.id,m.kind]);o.save();
      o.say({t:'ask',from:a.k,name:a.name,kind:m.kind,...(m.kind==='come'?{code:m.code}:{})})},
    // yes only counts if they really did ask
    yes(q,m){const o=by(q,m.to),a=q.a;if(!o)return q.say({t:'gone'});const n=a.asks.length;a.asks=a.asks.filter(s=>s[0]!==o.a.id||s[1]!==m.kind);if(a.asks.length===n)return;q.save();if(barred(a,o.a))return;
      const was=ties(q);
      if(m.kind==='friend'){if(a.friends.length>=FRIENDS||o.a.friends.length>=FRIENDS)return q.say({t:'fullfriends'});for(const[x,y]of[[q,o],[o,q]]){x.a.friends=ids([...x.a.friends,y.a.id],FRIENDS);x.save();x.say({t:'friend',id:y.a.id,name:y.a.name})}spread(q,was)}
      else if(m.kind==='team'){const T=o.a.team;if(!T)return q.say({t:'gone'});if(T===a.team)return;if(here(q).filter(p=>p.a.team===T).length>=TEAM)return q.say({t:'fullteam'});for(const p of here(q))if(a.team&&p.a.team===a.team)p.say({t:'roster',from:a.id,L:[[a.id,a.name,Date.now(),0]]});a.team=T;q.save();q.say({t:'team',code:T});o.say({t:'said',yes:1,kind:'team',name:a.name});spread(q,was)}
      else if(tie(a,o.a)){if(m.kind==='join'&&!ROOMY.test(m.code||''))return;o.say({t:'said',yes:1,kind:m.kind,name:a.name,...(m.kind==='join'?{code:m.code}:{})})}},
    // no, thanks. block: and never again, for which the phone needs their id
    no(q,m){const o=by(q,m.to),a=q.a;if(!o)return;const n=a.asks.length;a.asks=a.asks.filter(s=>s[0]!==o.a.id||s[1]!==m.kind);const asked=a.asks.length!==n;
      if(m.block){const was=ties(q);a.no=ids([o.a.id,...a.no],BLOCKED);a.asks=a.asks.filter(s=>s[0]!==o.a.id);q.save();q.say({t:'blocked',id:o.a.id,name:o.a.name});spread(q,was);return}
      if(!asked)return;if(tie(a,o.a))o.say({t:'said',yes:0,kind:m.kind,name:a.name});else a.put=[o.a.id+m.kind,...a.put].slice(0,50);q.save()},
    // who is in the team, passed round between its members so that everyone also knows the ones who are offline
    roster(q,m){const T=q.a.team;if(!T||!Array.isArray(m.L))return;const L=m.L.slice(0,24).filter(e=>Array.isArray(e)&&PUB.test(e[0])&&typeof e[2]==='number'&&isFinite(e[2])).map(e=>[e[0],nameOf(e[1])||'Player',Math.floor(e[2]),e[3]?1:0]);for(const o of here(q))if(o.a.team===T&&!barred(q.a,o.a))o.say({t:'roster',from:q.a.id,L})}};
  return{tie,
    come:()=>({k:randomInt(1,2**47)}),
    hear(q,s){if(s.length>LONGEST)return q.drop(4004,'Too big');let m;try{m=JSON.parse(s)}catch{return}if(!m||typeof m!=='object'||!Object.hasOwn(DO,m.t)||!q.a.id&&m.t!=='me')return;DO[m.t](q,m)},
    left(q){const a=q.a;if(!a.id)return;for(const o of here(q))if(tie(a,o.a))o.say({t:'off',id:a.id});a.id='';q.save()}}}
