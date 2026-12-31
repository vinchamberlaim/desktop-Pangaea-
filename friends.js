// Who is online, your friends and your one team. Talks to the lobby in the relay folder (lobby.js there has the rules), and draws the Friends page of the panel in crew.js.
// Your friends and team are kept on this phone and nowhere else. The relay only tells people who have both said yes about each other.
import {cleanName} from './net.js?v=1865300000';
const {min,max,random,floor}=Math,CODE=/^[a-z0-9-]{12,48}$/,KEY=/^[a-z0-9]{20}$/,PUB=/^[\w-]{16}$/,TEAM=8,DAYS=864e5;
// a name to start with, so that nobody has to give their own
export const madeUp=()=>{const p=L=>L[floor(random()*L.length)];return p(['Mossy','Quiet','Swift','Dusty','Bold','Sleepy','Muddy','Lucky','Brave','Stormy','Sunny','Windy'])+' '+p(['Fern','Cycad','Ginkgo','Ember','Flint','Pebble','Reed','River','Cliff','Cone','Moss','Cloud'])+' '+(10+floor(random()*90))};
// which world someone is in, as a short number that friends can compare but can't get in with
const mark=s=>{if(!s)return'';let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(16).padStart(8,'0')};
const ASK={friend:n=>n+' wants to be friends',team:n=>n+' wants you in their team',come:n=>n+' wants you to come and play in their world',join:n=>n+' wants to come into your world'};

// o: relay, name(), room() the world you share now or '', seat() your number in it, pass() what the relay calls this connection to it, line(k) your number on the open list has changed, host() opens your world and gives its code, go(code), tell(text,ms), code() makes a key, read, save, el, btn, asked(n) how many are waiting for an answer
export function friends(o){
  const {el,btn,tell}=o,parse=(k,d)=>{try{return JSON.parse(o.read(k))||d}catch{return d}},pairs=L=>Array.isArray(L)?L.filter(e=>Array.isArray(e)&&PUB.test(e[0])).map(e=>[e[0],cleanName(e[1])||'Player']):[];
  let key=o.read('pangaea-key');if(!KEY.test(key))o.save('pangaea-key',key=o.code());
  let F=new Map(pairs(parse('pangaea-friends',[]))),no=new Map(pairs(parse('pangaea-no',[]))),hide=o.read('pangaea-hide')==='1',team='',roll=new Map; // roll: everyone who is or was in the team, id to [name, when, in or out]
  {const t=parse('pangaea-team',{});if(KEY.test(t.code||'')){team=t.code;merge(t.L)}}
  let ws=null,id='',num=0,kept=new Set,near=new Map,asks=[],sent=new Map,crowd={n:0,found:0,L:[]},find='',state='off',retry=0,timer=0,joined=-1e9,beat=0,heard=0,lookT=0,more='',V=null,barT=0;
  const bar=document.getElementById('ask');
  const keep=()=>{o.save('pangaea-friends',JSON.stringify([...F]));o.save('pangaea-no',JSON.stringify([...no]));o.save('pangaea-hide',hide?'1':'');o.save('pangaea-team',team?JSON.stringify({code:team,L:rows()}):'')};
  const rows=()=>[...roll].map(([i,e])=>[i,...e]),mates=()=>[...roll].filter(([i,e])=>e[2]&&i!==id),say=(t,m)=>{if(ws?.readyState!==1)return false;ws.send(JSON.stringify({t,...m}));return true};
  const me=()=>say('me',{key,name:o.name(),show:!hide,friends:[...F.keys()],no:[...no.keys()],team,pass:o.pass(),world:mark(o.room())+(o.room()&&o.seat()||'')});
  // Is the player with this number, in the world you share, a friend or in your team? Their own phone says which number they are, and the relay
  // passes that only to people they have said yes to. While the line to the relay is down, whoever was known stays known
  const spot=n=>mark(o.room())+n,knows=n=>{if(!n||!o.room())return false;const w=spot(n);return state==='on'?[...near.values()].some(c=>c.world===w):kept.has(w)};

  /* ---------------- the line ---------------- */
  function open(){clearTimeout(timer);if(ws||document.hidden)return;state='connecting';let w;try{w=new WebSocket(o.relay.replace(/\/+$/,'')+'/lobby')}catch{again();return}ws=w;
    w.onopen=()=>{if(ws===w)me()};w.onmessage=e=>{if(ws!==w)return;heard=performance.now();if(e.data==='.')return;try{const m=JSON.parse(e.data);if(Object.hasOwn(HEAR,m.t))HEAR[m.t](m)}catch(x){console.error(x)}};w.onerror=()=>{};w.onclose=e=>{if(ws!==w)return;lost();if(e.code===4001)state='elsewhere';else again(e.code===4002?60000:0)}}
  function lost(){const w=ws;ws=null;try{w?.close(1000)}catch{}if(state==='on')kept=new Set([...near.values()].map(c=>c.world));near=new Map;crowd={n:0,found:0,L:[]};asks=asks.filter(a=>a.here);sent.clear();state='lost';show()}
  const again=t=>{clearTimeout(timer);timer=setTimeout(open,t||min(60000,2000*1.7**retry++))};
  // online means playing now, so a phone that has been put away isn't
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);if(ws)lost()}else{retry=0;open()}});addEventListener('pagehide',()=>{if(ws)lost()});addEventListener('pageshow',e=>{if(e.persisted)open()});
  setInterval(()=>{if(!ws||ws.readyState!==1)return;const t=performance.now();if(t-beat>50000){beat=t;ws.send('.');setTimeout(()=>{if(ws&&heard<t){lost();again()}},15000)}if(seen()&&t-lookT>5000)look()},1000);
  const look=()=>{lookT=performance.now();say('look',find?{find}:{})};

  /* ---------------- the team ----------------
     Everyone in it knows its secret code, and keeps the list of members. The newest word on each person is the right one */
  function merge(L){let any=false;if(!Array.isArray(L))return any;for(const e of L.slice(0,24)){if(!Array.isArray(e)||!PUB.test(e[0])||typeof e[2]!=='number')continue;const t=min(e[2],Date.now()+DAYS),was=roll.get(e[0]);if(was&&(was[1]>t||was[1]===t&&(!was[2]||e[3])))continue;if(!e[3]&&Date.now()-t>60*DAYS)continue;roll.set(e[0],[cleanName(e[1])||'Player',t,e[3]?1:0]);any=true}return any}
  const pass=()=>{if(team)say('roster',{L:rows().sort((a,b)=>b[2]-a[2]).slice(0,24)})};
  function enlist(code){team=code;roll=new Map;joined=performance.now();roll.set(id,[o.name(),Date.now(),1]);keep()}
  function leave(){if(!team)return;roll.set(id,[o.name(),Date.now(),0]);pass();out()}
  function out(){team='';roll=new Map;keep();me();show()}

  /* ---------------- what the relay says ---------------- */
  const HEAR={
    you(m){if(!PUB.test(m.id))return;id=m.id;num=Number.isSafeInteger(m.k)?m.k:0;o.line(num);retry=0;if(team&&!roll.has(id))roll.set(id,[o.name(),Date.now(),1]);look()},
    near(m){state='on';near=new Map(m.L.map(c=>[c.id,c]));for(const c of m.L)known(c);if(m.L.some(c=>c.team))pass();show()},
    on(m){const was=near.get(m.id);near.set(m.id,m);known(m);for(const[k,t]of[['friend',m.friend],['team',m.team]])if(t){sent.delete(k+m.id);sent.delete(k+m.k)}if(!was&&F.has(m.id))tell(m.name+' is online',3000);show();if(seen())look()},
    off(m){near.delete(m.id);show()},
    list(m){crowd=m;show()},
    ask(m){if(!Object.hasOwn(ASK,m.kind)||m.kind==='come'&&!CODE.test(m.code||''))return;asks=asks.filter(a=>a.from!==m.from||a.kind!==m.kind);asks.push({...m,name:cleanName(m.name)||'Player'});barT=performance.now()+25000;setTimeout(show,25100);show()},
    friend(m){F.set(m.id,cleanName(m.name));keep();tell(m.name+' is your friend now',4000);show()},
    team(m){if(!KEY.test(m.code))return;enlist(m.code);tell('You’re in the team',4000);pass();show()},
    roster(m){if(!team)return;if(merge(m.L))keep();const mine=roll.get(id);if(mine&&!mine[2]){
        // back in after being out: the old news doesn't count
        if(performance.now()-joined<10000){mine[1]++;mine[2]=1;keep();pass()}else{tell('You’re not in the team any more',5000);out();return}}
      // somebody who knows less is put right by one of us
      const theirs=new Map(m.L.map(e=>[e[0],e]));if([...roll].some(([i,e])=>!theirs.has(i)||theirs.get(i)[2]<e[1])&&![...near.values()].some(c=>c.team&&c.id!==m.from&&c.id<id))pass();show()},
    said(m){const n=cleanName(m.name);if(!m.yes)tell(n+' can’t right now',4000);else if(m.kind==='team')tell(n+' is in your team now',4000);else if(m.kind==='come')tell(n+' is on the way',4000);
      else if(m.kind==='join'&&CODE.test(m.code||'')){const t=[...sent].find(([k])=>k.startsWith('join')&&near.get(k.slice(4))?.name===m.name);if(!t)return;if(performance.now()-t[1]<30000)o.go(m.code);else{asks.push({from:0,here:1,name:n,kind:'come',code:m.code});barT=performance.now()+25000;show()}}},
    blocked(m){no.set(m.id,cleanName(m.name));F.delete(m.id);keep();look();show()},
    gone(){tell('They’ve just gone offline',3000);sent.clear();look();show()},fullteam(){tell('That team is full. A team holds eight.',5000);if(team&&![...near.values()].some(c=>c.team))out()},fullfriends(){tell('One of you has no room for more friends',5000)}};
  // names change: keep the latest of anyone you know
  function known(c){const n=cleanName(c.name)||'Player';if(F.has(c.id)&&F.get(c.id)!==n){F.set(c.id,n);keep()}const r=roll.get(c.id);if(r&&r[0]!==n){r[0]=n;keep()}}

  /* ---------------- asking and answering ---------------- */
  function ask(kind,k,who){if(kind==='team'){if(mates().length>=TEAM-1){tell('A team holds eight, and yours is full.',4000);return}if(!team){enlist(o.code());me()}}
    const m={to:k,kind};if(kind==='come')m.code=o.host();if(say('ask',m)){sent.set(kind+who,performance.now());tell('Asked',1800)}show()}
  function answer(a,yes,block){asks=asks.filter(x=>x!==a);const m={to:a.from,kind:a.kind};if(yes){if(a.kind==='join')m.code=o.host();if(!a.here)say('yes',m);if(a.kind==='come')setTimeout(()=>o.go(a.code),150)}else if(!a.here)say('no',block?{...m,block:1}:m);show()}
  const seen=()=>!!V?.offsetParent; // the page is open
  const plain=(t,f)=>btn(t,f,'mini'),strong=(t,f)=>btn(t,f,'mini yes');
  function asking(a){const d=el('div',undefined,'asking'),r=el('div',undefined,'acts');d.append(el('b',ASK[a.kind](a.name)));if(a.kind==='team'&&mates().length)d.append(el('small','You would leave the team you’re in.'));if(a.kind==='join')d.append(el('small','They can do everything there that you can.'));r.append(strong('Yes',()=>answer(a,1)),plain('No',()=>answer(a,0)));if(!a.here&&(a.kind==='friend'||a.kind==='team')&&![...near.values()].some(c=>c.k===a.from))r.append(plain('Block',()=>answer(a,0,1)));d.append(r);return d}

  /* ---------------- the page ---------------- */
  // the light: green and full when they're online, an empty grey ring when they aren't
  function row(name,note,on,acts){const l=el('li'),i=el('i',undefined,on?'live':'dead'),d=el('div'),r=el('div',undefined,'acts');i.setAttribute('role','img');i.setAttribute('aria-label',on?'Online':'Offline');d.append(el('b',name),el('small',note));r.append(...acts);l.append(i,d,r);return l}
  function asker(t,kind,k,who){const b=(kind==='friend'||kind==='team'?plain:strong)(t,()=>{ask(kind,k,who);done()}),done=()=>{if(performance.now()-(sent.get(kind+who)??-1e9)<60000){b.textContent='Asked';b.disabled=true}};done();return b}
  function person(i,name,inTeam){const c=near.get(i),same=c&&c.world&&c.world.slice(0,8)===mark(o.room()),A=[];if(c&&!same)A.push(asker('Join',"join",c.k,i),asker('Invite','come',c.k,i));const m=plain('…',()=>{more=more===i?'':i;show()});m.setAttribute('aria-label','More for '+name);m.setAttribute('aria-expanded',more===i);A.push(m);
    if(more===i){if(c&&!inTeam)A.push(asker('Add to team','team',c.k,i));if(c&&!F.has(i))A.push(asker('Add friend','friend',c.k,i));if(F.has(i))A.push(plain('Remove friend',()=>{F.delete(i);keep();me();show()}));if(inTeam)A.push(plain('Take out of team',()=>{roll.set(i,[name,Date.now(),0]);keep();pass();show()}))}
    return row(name,same?'In your world':c?'Online':'Offline',!!c,A)}
  const order=L=>L.sort((a,b)=>near.has(b[0])-near.has(a[0])||a[1].localeCompare(b[1])),ul=L=>{const u=el('ul',undefined,'folk');u.append(...L);return u};
  function part(n,k,make){if(n.was===k)return;n.was=k;n.replaceChildren(...make())}
  // draw only what has changed, so that nothing jumps under a finger
  function show(){o.asked(asks.length);const a=asks.at(-1),up=!!a&&!seen()&&performance.now()<barT;bar.hidden=!up;if(up)part(bar,[a.from,a.kind,asks.length,mates().length].join(),()=>[asking(a)]);if(!seen())return;
    const t=performance.now(),S=[...sent].filter(([,v])=>t-v<60000).map(([k])=>k).join(),N=JSON.stringify([...near.values()]),r=o.room(),T=order(mates().map(([i,e])=>[i,e[0]])),L=order([...F].filter(([i])=>!T.some(e=>e[0]===i)));
    part(V.st,state,()=>state==='on'?[]:[el('p',state==='elsewhere'?'The game is open somewhere else too, so friends show there.':state==='connecting'?'Connecting…':'Not connected. It will keep trying.','state')]);
    part(V.asks,JSON.stringify(asks)+T.length,()=>asks.map(asking));
    part(V.team,[N,S,r,more,T].join('|'),()=>T.length?[el('h3','Your team'),ul(T.map(([i,n])=>person(i,n,true))),plain('Leave the team',leave)]:[]);
    part(V.mine,[N,S,r,more,L].join('|'),()=>L.length?[el('h3','Friends'),ul(L.map(([i,n])=>person(i,n,false)))]:[]);
    const folk=crowd.L.filter(([k])=>![...near.values()].some(c=>c.k===k));part(V.all,JSON.stringify([crowd,folk.length])+S+state,()=>state!=='on'?[]:folk.length?[ul(folk.map(([k,n])=>row(cleanName(n)||'Player','',true,[asker('Add friend','friend',k,k),asker('Add to team','team',k,k)]))),...(crowd.found>crowd.L.length?[el('p','And '+(crowd.found-crowd.L.length)+' more. Type part of a name to find someone.','hint')]:[])]:[el('p',find?'Nobody online has that in their name.':'Nobody else is online just now.','hint')]);
    V.find.hidden=!find&&crowd.n<9;part(V.no,[...no].join(),()=>{if(!no.size)return[];const d=el('details');d.append(el('summary','Blocked ('+no.size+')'),ul([...no].map(([i,n])=>{const l=el('li');l.append(el('b',n),plain('Unblock',()=>{no.delete(i);keep();me();look();show()}));return l})));return[d]})}
  function view(){const s=()=>el('section');V=s();for(const k of['st','asks','team','mine'])V.append(V[k]=s());V.append(el('h3','Online now'));const l=V.find=el('label','Find a name'),i=el('input');i.maxLength=16;i.type='search';i.value=find;i.oninput=()=>{find=cleanName(i.value);look()};l.append(i);V.append(l,V.all=s());
    const h=el('label',undefined,'tick'),c=el('input');c.type='checkbox';c.checked=!hide;c.onchange=()=>{hide=!c.checked;keep();me()};h.append(c,el('span','Show my name in everyone’s list'));V.append(h,V.no=s());queueMicrotask(()=>{look();show()});return V}
  open();
  return{view,me,show,knows,asker,left:n=>kept.delete(spot(n)),get state(){return state},get id(){return id},get near(){return near},get team(){return team}}}
