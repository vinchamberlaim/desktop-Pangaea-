// Keeps track of every animal in a world, and sends each player only what is near them. Used by local.mjs, the relay for your own server.
//
// The game has a list with places for about 1,150 animals, so many of each kind, and sharing one list between everybody would leave the last to arrive with none.
// So everyone, player or keeper (keeper/README.md), has a list to themselves, and what is known here is every animal there is and which place it has in whose list.
// Each message is changed on its way through from the sender's places to the receiver's.
//  - An animal is put into the list of whoever it comes near, with all that is known of it, and taken out again once it is well away.
//  - Whose animal it is, is settled here: by whoever has it handing it over, or by somebody who can see it taking it.
//  - In a world of more than eight, players hear nothing of each other until they are near or know each other. The servers that run the animals know everybody.
//    What somebody out of sight has built or set alight still goes to everyone, as text: {t:'e',n:whose,L:[events]}
//  - Where a player is goes only to those near enough to see them, and to their friends and team. Everybody else is told that they are here, and no more.
// The messages are those of net.js: a head of 42 bytes, 22 for each animal, and then a list of events in JSON. What this file has to say itself goes as text: {t:'f',L:[facts]}. {t:'in',n} and {t:'out',n} say who is in sight, with by:1 when they were in the world all along.
import {camps} from './camps.js';
const HEAD=42,REC=22,E=new TextEncoder,D=new TextDecoder,{abs,max,min,floor,hypot}=Math,num=v=>typeof v==='number'&&isFinite(v);
// how near an animal has to be to go into a player's list and into a keeper's, and how much further away it has to get to leave again
const SEE=2,KEEP=3.4,OUT=.4,
  FACES=2,GROUND=5,  // how near a stranger has to be for you to be told where they are. Without a keeper, phones have to know whose ground is whose
  SMALL=8,           // in a world with no more players than this, everybody knows who is here
  WIDE=new Set(['camp','wild','web','bolt','day','sky']), // events that matter to everyone, whoever they come from
  EARS=45,           // drums and singing go only to those who might hear them, about a kilometre, and always from where the player really is
  CELL=4,BIGGEST=4000;
const cell=(x,z)=>floor(x/CELL)*4096+floor(z/CELL),far=(a,x,z)=>max(abs(a[0]-x),abs(a[1]-z));

// knows(a,b): are these two connections friends, or in the same team? send(q,bytes), say(q,object)
export function herd({keeper,knows,send,say,now=()=>Date.now()/1000}){
  const L=[],cells=new Map;const count={full:0,born:0,dropped:0};let kinds=null,kindOf=null,first=null,ids=0; // kinds: how many places the game's list has for each kind, in order
  const things=camps({say,eyes:q=>eyes(q),people:()=>L,now});
  const stats=()=>({things:things.size,animals:[...cells.values()].reduce((n,s)=>n+s.size,0),cells:cells.size,...count});

  /* ---------------- animals, and their places in people's lists ---------------- */
  function put(g){const c=cell(g.x,g.z);if(c===g.c)return;lift(g);let s=cells.get(c);if(!s)cells.set(c,s=new Set);s.add(g);g.c=c}
  function lift(g){const s=cells.get(g.c);if(s){s.delete(g);if(!s.size)cells.delete(g.c)}g.c=undefined}
  function*round(x,z,r){for(let i=floor((x-r)/CELL);i<=floor((x+r)/CELL);i++)for(let j=floor((z-r)/CELL);j<=floor((z+r)/CELL);j++){const s=cells.get(i*4096+j);if(s)yield*s}}
  // what q is told of an animal. nu: this place in your list holds a different animal from now on
  const fact=(q,g,nu)=>{const f={...g.f,i:q.place.get(g),x:g.x,z:g.z,e:g.ep,o:g.own.n};delete f.nu;if(nu)f.nu=1;return f};
  const tell=(q,f)=>{(q.news??=[]).push(f)},flush=q=>{if(q.news?.length){for(let i=0;i<q.news.length;i+=120)say(q,{t:'f',L:q.news.slice(i,i+120)})}q.news=null};
  function show(q,g){if(q.place.has(g))return true;if(!q.list)return false;const from=first[g.k],to=from+kinds[g.k];let i=to-1;while(i>=from&&q.list[i])i--;
    // no room for another of its kind: the one furthest off makes way, if it is further than this
    if(i<from&&q.at){let d=far(q.at,g.x,g.z)+.3,w=null;for(let k=from;k<to;k++){const o=q.list[k];if(o.own!==q){const e=far(q.at,o.x,o.z);if(e>d){d=e;w=o}}}if(w){i=q.place.get(w);hide(q,w,1)}}
    if(i<from){count.full++;return false}q.list[i]=g;q.place.set(g,i);g.seen.add(q);tell(q,fact(q,g,1));return true}
  function hide(q,g,quiet){const i=q.place.get(g);if(i===undefined)return;q.place.delete(g);q.list[i]=null;g.seen.delete(q);if(!quiet)tell(q,{i,e:0,o:q.n,x:0,z:0,away:1,bad:1,nu:1})}
  function gone(g,by){for(const q of[...g.seen])hide(q,g,q===by);lift(g)}
  // somebody else has it now. Everyone who can see it hears so
  function give(g,q){if(!show(q,g))return false;g.own=q;for(const o of g.seen)tell(o,fact(o,g));return true}
  // whoever is best placed to look after an animal: a keeper with it on its ground, or the nearest player, or failing that any keeper
  function heir(g,but){const T=L.filter(q=>q!==but&&q.at&&q.list).map(q=>[keeper(q)?(far(q.at,g.x,g.z)<2.9?-1:9+hypot(q.at[0]-g.x,q.at[1]-g.z)):far(q.at,g.x,g.z)<2.9?hypot(q.at[0]-g.x,q.at[1]-g.z):null,q]).filter(e=>e[0]!==null).sort((a,b)=>a[0]-b[0]);g.ep++;for(const[,q]of T)if(give(g,q))return;count.dropped++;gone(g,but)}

  /* ---------------- who sees what ---------------- */
  // the places q can see: where they are, and from the sky round everyone they know
  function eyes(q){if(!q.at)return[];const P=[q.at];if(q.up)for(const o of L)if(o!==q&&o.at&&o.walk&&!keeper(o)&&knows(q,o))P.push(o.at);return P}
  const nearest=(P,x,z)=>P.reduce((m,a)=>min(m,far(a,x,z)),99);
  // is somebody on the ground of a server that runs the animals?
  const kept=q=>L.some(k=>keeper(k)&&k.at&&far(k.at,...q.at)<2.9);
  // how far q can be told of p
  const reach=(q,p)=>!keeper(p)&&q.at&&q.kept&&p.kept?FACES:GROUND;
  const hidden=(q,p,P,more=0)=>!p.at||nearest(P,...p.at)>reach(q,p)+more&&(keeper(p)||!knows(q,p));
  // Who hears of whom: q.vis, always both ways. With no server to do it, the first player to have come tells newcomers what the world is like, so everybody hears of them
  const order=q=>keeper(q)?q.n-1000:q.n,first_=()=>L.reduce((a,q)=>!a||order(q)<order(a)?q:a,null);
  const meet=(q,p,by)=>{if(q.vis.has(p))return;q.vis.add(p);p.vis.add(q);say(q,{t:'in',n:p.n,...by});say(p,{t:'in',n:q.n,...by})};
  const part=(q,p)=>{if(!q.vis.delete(p))return;p.vis.delete(q);say(q,{t:'out',n:p.n,by:1});say(p,{t:'out',n:q.n,by:1})};
  function sight(q){q.kept=!!q.at&&kept(q);const f=first_(),small=L.reduce((n,p)=>n+!keeper(p),0)<=SMALL,P=eyes(q);
    for(const p of L){if(p===q)continue;if(small||keeper(q)||keeper(p)||p===f||q===f){meet(q,p,{by:1});continue}const more=q.vis.has(p)?OUT:0;
      if(!hidden(q,p,P,more)||q.at&&!hidden(p,q,eyes(p),more))meet(q,p,{by:1});else part(q,p)}}
  // bring q's list up to date with where they are now
  function look(q){if(!q.list||!q.at)return;const P=eyes(q),R=keeper(q)?KEEP:SEE;for(const g of[...q.place.keys()])if(g.own!==q&&nearest(P,g.x,g.z)>R+OUT)hide(q,g);
    const N=new Set;for(const a of P)for(const g of round(a[0],a[1],R))if(!q.place.has(g)){const d=nearest(P,g.x,g.z);if(d<R)N.add([d,g])}for(const[,g]of[...N].sort((a,b)=>a[0]-b[0]))show(q,g);flush(q)}

  /* ---------------- messages ---------------- */
  const good=o=>o&&typeof o==='object'&&Number.isInteger(o.i)&&o.i>=0&&o.i<BIGGEST&&num(o.x)&&num(o.z)&&abs(o.x)<200&&abs(o.z)<200&&Number.isInteger(o.e)&&o.e>=0&&num(o.o);
  // what p says an animal is like, or whose. Returns the animal if the others should hear of it
  function hear(p,o){if(!p.list||!good(o)||!(o.i<p.list.length))return;const g=p.list[o.i];
    if(!g){if(!o.nb||o.away){return}count.born++;const n={id:++ids,k:kindOf[o.i],f:null,x:o.x,z:o.z,ep:o.e,own:p,seen:new Set([p])};n.f=keep(o);p.list[o.i]=n;p.place.set(n,o.i);put(n);return n}
    // a new one of theirs in a place that has just been filled from here: that message is on its way to them, and settles it
    if(o.nb)return;
    if(g.own!==p){if(o.o!==p.n||o.e<=g.ep){tell(p,fact(p,g));return}g.own=p}
    if(o.away){gone(g,p);return}
    g.f=keep(o);g.x=o.x;g.z=o.z;g.ep=max(g.ep,o.e);put(g);
    if(o.o!==p.n){const q=L.find(q=>q.n===o.o);if(!q||!show(q,g)){g.ep++;tell(p,fact(p,g));return}g.own=q}return g}
  const keep=o=>{const{i,e,o:own,x,z,nu,nb,...f}=o;return f};
  // p has sent m, to one player or to all of them
  function pass(p,m,to){if(m.length<HEAD)return;const v=new DataView(m.buffer,m.byteOffset,m.length),n=v.getUint16(40),end=HEAD+n*REC;if(end>m.length)return;let ev=[];if(end<m.length)try{ev=JSON.parse(D.decode(m.subarray(end)))}catch{return}if(!Array.isArray(ev))return;
    const was=p.at,t=now();p.walk=!!(v.getUint8(2)&1)&&!(v.getUint8(2)&2);p.up=!(v.getUint8(2)&1)||!!(v.getUint8(2)&4);const x=v.getFloat32(p.walk?4:20),z=v.getFloat32(p.walk?8:24);if(!num(x)||!num(z)||abs(x)>200||abs(z)>200)return;p.at=[x,z];
    let tune=null;const rest=[],changed=new Set,out=new Map(L.map(q=>[q,{R:[],ev:[]}]));
    for(const e of ev){if(!Array.isArray(e))continue;const k=e[0];
      if(k==='kinds'){if(!p.list&&Array.isArray(e[1])&&e[1].length<400&&e[1].every(c=>Number.isInteger(c)&&c>=0&&c<500)){const s=e[1].join();if(!kinds){kinds=e[1];kindOf=[];first=[];kinds.forEach((c,k)=>{first.push(kindOf.length);for(let i=0;i<c;i++)kindOf.push(k)})}if(kinds.join()===s&&kindOf.length<=BIGGEST){p.list=Array(kindOf.length).fill(null)}}}
      else if(k==='f'){const g=hear(p,e[1]);if(g)changed.add(g)}
      else if(k==='t'||k==='c'){const g=p.list?.[e[1]];if(!g||g.own!==p)continue;if(k==='t')g.f.txt=e[2];for(const q of g.seen)if(q!==p)out.get(q)?.ev.push([k,q.place.get(g),...e.slice(2)])}
      else if(k==='camp'&&things.hear(p,e[1]))continue;
      else if(k==='tune'){if(p.walk&&e[1]&&typeof e[1]==='object')tune=['tune',{...e[1],x:+x.toFixed(3),z:+z.toFixed(3)}]}
      else rest.push(e)}
    for(let k=0;k<n;k++){const o=HEAD+k*REC,g=p.list?.[v.getUint16(o)];if(!g||g.own!==p)continue;const f=v.getUint8(o+20);if(!g.f.tr){const x=v.getFloat32(o+4),z=v.getFloat32(o+8);if(!num(x)||!num(z)||abs(x)>200||abs(z)>200)continue;g.x=+x.toFixed(4);g.z=+z.toFixed(4);put(g)}if(f&1)g.f.dead=1;else delete g.f.dead;if(f&2)g.f.bad=1;else delete g.f.bad;
      for(const q of g.seen)if(q!==p)out.get(q)?.R.push([q.place.get(g),g.ep,o])}
    for(const g of changed)for(const q of g.seen)if(q!==p||g.own!==p)tell(q,fact(q,g));
    for(const q of L){const O=out.get(q);if(q===p)continue;const hears=tune&&!to&&!keeper(q)&&q.at&&far(q.at,x,z)<EARS;
      if(!p.vis.has(q)){if(O.R.length)meet(q,p,{by:1});else{const W=to?[]:rest.filter(e=>WIDE.has(e[0]));if(hears)W.push(tune);if(W.length)say(q,{t:'e',n:p.n,L:W});flush(q);continue}}
      const h=!keeper(q)&&hidden(q,p,eyes(q));if(!to||q.n===to)for(const e of rest)if(!(h&&(e[0]==='shout'||e[0]==='face'||e[0]==='maim'||e[0]==='deed'||e[0]==='wear'||e[0]==='look')))O.ev.push(e);if(hears)O.ev.push(tune);
      // nothing to say but that they are still here: once a second will do
      if(!O.R.length&&!O.ev.length){if(to&&q.n!==to)continue;if(h){const H=q.heard??={};if(t-(H[p.n]||0)<1)continue;H[p.n]=t}}
      const j=O.ev.length?E.encode(JSON.stringify(O.ev)):null,b=Buffer.alloc(HEAD+O.R.length*REC+(j?j.length:0));m.copy(b,0,0,HEAD);if(h){b[3]|=128;b[2]&=~4;b.fill(0,4,16);b.fill(0,20,28)}b.writeUInt16BE(O.R.length,40);
      O.R.forEach(([i,ep,o],k)=>{const at=HEAD+k*REC;m.copy(b,at,o,o+REC);b.writeUInt16BE(i,at);b.writeUInt16BE(ep&65535,at+2);b[at+21]=p.n});if(j)b.set(j,HEAD+O.R.length*REC);flush(q);send(q,b)}
    for(const q of L)if(q!==p&&q.post)things.flush(q);
    if(!was||t-(p.looked||0)>1||far(was,...p.at)>1){p.looked=t;look(p);sight(p);things.look(p)}else{flush(p);things.flush(p)}}
  // returns the numbers of those they hear of from the start
  function join(q){q.place=new Map;q.list=null;q.vis=new Set;things.join(q);const small=L.reduce((n,p)=>n+!keeper(p),keeper(q)?0:1)<=SMALL;L.push(q);const f=first_();for(const p of L)if(p!==q&&(small||keeper(q)||keeper(p)||p===f)){q.vis.add(p);p.vis.add(q);say(p,{t:'in',n:q.n})}return[...q.vis].map(p=>p.n)}
  // their animals go to others, and they are told of no more
  function leave(q){const i=L.indexOf(q);if(i<0)return;L.splice(i,1);things.leave(q);for(const g of[...q.place.keys()]){hide(q,g,1);if(g.own===q)heir(g,q)}for(const o of L)flush(o);for(const p of q.vis){p.vis.delete(q);say(p,{t:'out',n:q.n})}q.vis.clear();const f=first_();if(f)for(const p of L)if(p!==f)meet(f,p,{by:1})}
  return{join,leave,pass,stats,things,L,cells}}
