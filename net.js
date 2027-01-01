// Friends in the same world. Talks to the relay in the relay folder, and keeps the animals the same on every phone.
//
// Each animal is run by one phone at a time, normally that of the player nearest to it, so what is close to you always answers at once.
// The other phones show it from what they are sent: where it is five times a second, and the rest when it changes. Beast.own is whose it is, and Beast.ep
// counts how many times it has changed hands: if two phones disagree, the higher count is right. When someone leaves, or their
// phone goes to sleep, the one with the lowest number left (the lead) takes on their animals and hands them out again.
// A server can run the animals instead: it joins as a keeper, which is the game itself with nobody playing it (relay/keeper). A keeper has a seat from 9 up, given only by the relay,
// comes before every player, and is handed whatever is on the ground it has. Where there is no keeper the phones do it, as above.
// Nothing here draws anything or knows the page: life.js calls net() once with what it needs, and the panel and compass are in crew.js.
const {cos,sin,hypot,min,max,abs,round,floor}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),wrap=a=>Math.atan2(sin(a),cos(a));
const PROTO=2,EVERY=.2,HEAD=42,REC=22,CHUNK=60000,ASLEEP=6,WAIT=4;
// how near something has to be to a player for them to be sent it often. They see just over 1 in each direction
const SEEN=1.25;
// how far from the middle of its ground a keeper takes animals on. It has a little more than that
const HELD=2.7;
const POSES=['','eat','sniff','feed','shake','drink','dig','high','look','nuzzle','groom','spar','display','snap','rub','mired','heave','wallow','sleep','bask','curious','talk','nuzzle2','study','nod','chew','bite','stalk','hunker','lurk','lift','leap','cling'],STANCES=['walk','sneak','loud','crawl','lie','lame','limp','held','dance','sit'];
// what matters even from somebody far off. The same list as in relay/herd.js
const WIDE=['camp','wild','web','bolt','day','sky','tune'];
const CALLS=['roar','bellow','contact','alarm','distress','display','chirp','trumpet','snort','shout','talk','reply'];
// what goes with an animal when it changes hands, besides where it is. Numbers only; times are on the shared clock
// Each is kept between its limits, whatever a friend's phone says
const LIMIT={dry:[0,2],grow:[.05,1.2],hunger:[-2,5],seed:[0,1000],dt:[0,1e5],meat:[0,1],gone:[0,1e5],hpl:[-1e3,1e5],tame:[0,1],blood:[0,100],stam:[0,1],depth:[-5,5],full:[0,1e8],lame:[0,1e8],child:[0,1],age:[0,1e5],span:[.3,2],sex:[0,1],away:[0,1],tried:[0,20]};
export const FIELDS=['grow','hunger','dry','seed','dt','meat','gone','hpl','tame','blood','stam','depth','full','lame','child','age','span','sex','away','tried'];
const num=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,txt=(v,n)=>typeof v==='string'?v.slice(0,n):'',EDGE=120,q=v=>round(v*1e4),ok=(...L)=>L.every(v=>v>=-EDGE&&v<=EDGE),TAU=2*Math.PI,ang=a=>round(((a%TAU+TAU)%TAU)/TAU*65535)&65535,E=new TextEncoder,D=new TextDecoder;
export const keeper=k=>k>8&&k<17;                              // seats 9 to 16. The rest are players, up to 208: see relay/room.js
const order=k=>keeper(k)?k-1000:k;                             // who comes first
export const cleanName=s=>txt(s,40).replace(/[^\p{L}\p{N} '’.-]/gu,'').replace(/\s+/g,' ').trim().slice(0,16);

export function net(G){
  const {beasts,trees}=G,peers=new Map,secs=()=>performance.now()/1000;
  let ws=null,on=false,ready=false,n=0,room='',id='',url='',state='off',retry=0,timer=0,joinT=0,owed=0,turn=0,slow=0,slot=0,out=[],shut=false,pass='',few=false,greet=0,far=new Map; // few: the relay keeps track of the animals, and gives everyone a list to themselves (relay/herd.js)
  // trees come and go as the land moves with you, so they go by the number they are given in land.js
  let byId=new Map,moves=-1;const tree=id=>{if(moves!==G.moves()){moves=G.moves();byId=new Map(trees.map(t=>[t.id,t]))}return byId.get(id)};
  // the same list of animals and the same land, or it isn't the same world
  const sig=(()=>{let h=2166136261;const add=s=>{for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)};add(PROTO);for(const b of beasts)add(b.id);for(const v of G.land)add(v);return h>>>0})();
  const tell=(...a)=>{if(on&&(few||peers.size))out.push(a)};
  const all=()=>[...peers.values()].filter(p=>p.awake&&p.ok),awake=()=>all().filter(p=>!keeper(p.n)),before=p=>order(p.n)<order(n),lead=()=>{let l=999,o=999;if(ready){l=n;o=order(n)}for(const p of all())if(order(p.n)<o){l=p.n;o=order(l)}return l},leading=()=>!on||ready&&lead()===n;
  // How often a friend's phone may do the things that make a noise, draw something or ask for a lot. The rest is dropped. [a second, saved up at most]
  const FEW={c:[15,30],bolt:[.5,3],shout:[1,3],day:[.5,3],hello:[.3,4],wild:[4,20],sky:[1,2],away:[1,5],world:[.2,2],face:[6,14],maim:[2,8],broke:[2,8],aid:[6,16],wear:[2,8],look:[1,4],tune:[5,12],deed:[5,14]};
  function spare(p,k){const f=FEW[k];if(!f)return true;const t=secs(),B=p.few??={},b=B[k]??={n:f[1],t};b.n=min(f[1],b.n+(t-b.t)*f[0]);b.t=t;if(b.n<1)return false;b.n--;return true}
  // Nobody's clock can have run faster than real time. A phone that says otherwise is wrong or up to something, so it is not followed
  let ck0=0,cw0=0;const wall=()=>Date.now()/1000,clockCap=()=>ck0+max(0,wall()-cw0)*1.02+3,setCap=t=>{ck0=t;cw0=wall()};
  const set=s=>{if(s===state)return;state=s;G.changed?.(s)};

  /* ---------------- the line ---------------- */
  function join(code,address,who){leave();room=code;url=address;id=who;shut=false;retry=0;open()}
  function open(){clearTimeout(timer);set(state==='on'||state==='lost'?'lost':'connecting');let w;try{w=new WebSocket(url.replace(/\/+$/,'')+'/r/'+room+'?id='+id)}catch{again();return}ws=w;w.binaryType='arraybuffer';
    w.onmessage=e=>{if(ws!==w)return;try{typeof e.data==='string'?desk(e.data):frame(e.data)}catch(x){console.error(x)}};w.onclose=e=>{if(ws!==w)return;ws=null;gone(e.code)};w.onerror=()=>{}}
  function gone(code){pass='';const w=ws;ws=null;try{w?.close()}catch{}for(const p of[...peers.values()])away(p);if(shut)return;if(code===4002){alone();set('full');return}if(code===4001){alone();set('elsewhere');return}
    // carry on alone until the line is back
    for(const b of beasts)if(!mine(b))adopt(b);on=false;ready=false;set('lost');again()}
  const again=()=>{clearTimeout(timer);timer=setTimeout(open,min(20000,1000*1.7**retry++))};
  function alone(){for(const b of beasts)if(!mine(b))adopt(b);on=false;ready=false;n=0;out=[]}
  function leave(){shut=true;clearTimeout(timer);const w=ws;ws=null;try{w?.close(1000)}catch{}for(const p of[...peers.values()])away(p);if(on)alone();set('off')}
  const seatOk=k=>Number.isInteger(k)&&k>0&&k<255;
  function desk(s){if(s==='.')return;const m=JSON.parse(s);if((m.t==='in'||m.t==='out')&&!seatOk(m.n)||m.t==='hi'&&(!seatOk(m.you)||!Array.isArray(m.who)||!m.who.every(seatOk)))return;if(m.t==='f'){if(few&&Array.isArray(m.L))for(const o of m.L)try{learn(null,o)}catch(x){console.error(x)}return}if(m.t==='hi'){pass=txt(m.pass,40);few=!!m.few;setCap(G.time());n=m.you;on=true;retry=0;out=[];owed=0;joinT=secs();
      // someone is here already: the world is theirs, so nothing is mine until they hand it over
      ready=!m.who.length;for(const b of beasts){b.own=ready?n:0;b.ep=0;b.hold=0;b.sent='';if(!ready)shed(b)}if(few){tell('kinds',G.kinds());for(const b of beasts)if(!ready)empty(b);else if(!b.away)tell('f',{...facts(b),nb:1})}G.camp?.begin(ready);if(!ready)G.web?.forget();far.clear();for(const k of m.who)meet(k,0,0);set(ready?'on':'joining');hello(0,1)}
    else if(m.t==='in'){meet(m.n,m.by?1:0);greet=1}else if(m.t==='out'){const p=peers.get(m.n);if(p){p.by=m.by?1:0;away(p)}}
    // what has been built near here, from the relay's own list (relay/camps.js), and what is too far off now to keep
    else if(m.t==='camp'){if(few){if(Array.isArray(m.off))G.camp?.off(m.off);if(Array.isArray(m.L))for(const o of m.L)try{G.camp?.apply(o)}catch(x){console.error(x)}}}
    // from somebody too far off to be told of
    else if(m.t==='e'){if(few&&seatOk(m.n)&&!peers.has(m.n)&&Array.isArray(m.L)){let p=far.get(m.n);if(!p)far.set(m.n,p={n:m.n,ok:true});for(const e of m.L)if(Array.isArray(e)&&WIDE.includes(e[0]))try{hear(p,e)}catch(x){console.error(x)}}}else if(m.t==='full')gone(4002)}
  // by: they were here all along, and have only come into sight. Whoever comes after us has nothing to tell us of the world
  function meet(k,by=0,end=1){const o=peers.get(k);if(o)away(o);peers.set(k,{n:k,by,end,name:'',awake:true,ok:false,t:secs(),x:0,z:0,y:0,yaw:0,v:0,ox:9,oz:9,walk:false,st:'walk',held:'',got:-1})}
  function away(p){peers.delete(p.n);if(!keeper(p.n))G.left?.(p)}
  // want: 1 asks everyone for the whole world
  function hello(to=0,want=0){send(to,[],[['hello',PROTO,sig,G.name(),want,G.line?.()||0]])}

  /* ---------------- whose is it ---------------- */
  const mine=b=>!on||b.own===n;
  // in the middle of something with another animal or a person: not the moment to change hands
  const busy=b=>!!(b.down||b.mine||b.tied>0||b.trail||b.prey_||b.chaser||b.with||b.fall||b.air||b.panic>G.time()||b.sc||b.q[0]&&(b.q[0].hunt||b.q[0].soc||b.q[0].c||b.q[0].raid||b.q[0].lie||b.q[0].fd||b.q[0].cur));
  // someone else runs it from now on: let go of everything that ties it to the animals and people here
  function shed(b){b.keep=secs()+5;if(b.with?.with===b)b.with.with=null;if(b.prey_?.chaser===b)b.prey_.chaser=null;b.with=b.prey_=b.chaser=b.mine=b.trail=b.met=b.sc=b.fall=b.down=b.quarry=null;b.tied=0;b.panic=0;b.q=[];b.nt=0;b.lock=0;b.was=''}
  // it is run here from now on, starting from what was last seen of it
  function adopt(b){b.own=n;b.tied=G.cords?.(b)||0;/* still tangled, whoever has it now */b.with=b.prey_=b.chaser=b.mine=b.trail=null;b.q=b.next?[b.next]:[];b.next=null;b.to=null;b.lk=0;b.stuck=0;b.lock=0;b.sent='';b.hold=secs()+4;if(b.dom==='tree')b.t=2}
  // take an animal over because something here has just happened to it. force: even if it is busy with somebody else
  function take(b,force){if(!on||b.own===n)return true;if(!ready||!force&&(b.lock||secs()<(b.keep||0)))return false;b.ep++;adopt(b);b.hold=secs()+7;full(b);return true}
  const at=p=>p.walk?[p.x,p.z]:[p.ox,p.oz],me=()=>{const m=G.me(),o=G.view();return m?[m.x,m.z,1]:[o.x,o.z,0]};
  function share(){const m=me(),L=all(),t=secs(),I=keeper(n),K=L.filter(p=>keeper(p.n));for(let i=slow;i<beasts.length;i+=5){const b=beasts[i];if(b.own!==n){if(!few&&leading()&&!L.some(p=>p.n===b.own)){b.ep++;adopt(b);full(b)}continue}
      if(b.away||!L.length||t<b.hold||busy(b))continue;
      // on a keeper's ground it goes to the keeper, unless you and it are in the middle of sizing each other up
      if(K.length){let g=null,d=I?hypot(b.x-m[0],b.z-m[1])-.25:9;for(const p of K){const e=hypot(b.x-p.ox,b.z-p.oz);if(e<d&&max(abs(b.x-p.ox),abs(b.z-p.oz))<HELD){d=e;g=p}}if(g){if(I||!b.met||hypot(b.x-m[0],b.z-m[1])>1){b.ep++;b.own=g.n;full(b);shed(b)}continue}}if(I&&G.inside(b.x,b.z,2.9))continue;
      const d0=hypot(b.x-m[0],b.z-m[1])-(m[2]?.3:0);let g=null,d=min(d0-.25,G.inside(b.x,b.z,2.9)?SEEN+.2:3);for(const p of L){if(keeper(p.n))continue;const[x,z]=at(p),e=hypot(b.x-x,b.z-z)-(p.walk?.3:0);if(e<d){d=e;g=p}}
      if(g){b.ep++;b.own=g.n;full(b);shed(b)}}slow=(slow+1)%5}

  /* ---------------- sending ---------------- */
  function rec(v,o,b,i){const T=b.dom==='tree',air=T&&b.air;v.setUint16(o,i);v.setUint16(o+2,b.ep);if(T){v.setUint32(o+4,b.tr.id);v.setUint32(o+8,air?b.nx.id:round(clamp(b.hh)*60000));v.setFloat32(o+12,air?clamp(b.air/b.dur):0)}else{v.setFloat32(o+4,b.x);v.setFloat32(o+8,b.z);v.setFloat32(o+12,b.y||0)}
    v.setUint16(o+16,ang(T?b.a:b.yaw));v.setUint8(o+18,min(255,round((b.dom==='air'?.2:max(0,b.v))*400)));v.setUint8(o+19,max(0,POSES.indexOf(b.pose)));
    v.setUint8(o+20,(b.dead?1:0)|(b.bad?2:0)|(busy(b)?4:0)|(b.prey_?8:0)|(b.chaser?16:0)|(air?32:0)|(b.stress>.5?64:0)|(b.quiet?128:0));v.setUint8(o+21,b.own)}
  function head(v){const m=G.me(),o=G.view();v.setUint8(1,PROTO);v.setUint8(2,(m?1:0)|(m?.dead?2:0)|(m&&G.above()?4:0)|(m?1+round(clamp(G.flesh()/2.5)*30):0)<<3);v.setUint8(3,max(0,STANCES.indexOf(m?.lie?m.lie.sit?'sit':m.st==='crawl'||m.st==='limp'?'lame':'lie':m?.st)));v.setFloat32(4,m?m.x:o.x);v.setFloat32(8,m?m.z:o.z);v.setFloat32(12,m?m.y:0);v.setUint16(16,ang(m?m.lie&&!m.lie.sit?m.lie.yaw:m.st==='limp'?m.by??m.yaw:m.yaw:0));v.setUint8(18,m?min(255,round(m.v*400)):0);v.setUint8(19,m?G.held():0);
    v.setFloat32(20,o.x);v.setFloat32(24,o.z);v.setFloat64(28,G.time());v.setFloat32(36,G.day())}
  function send(to,L,ev=[]){if(ws?.readyState!==1)return;const j=ev.length?E.encode(JSON.stringify(ev)):null,a=new Uint8Array(HEAD+L.length*REC+(j?j.length:0)),v=new DataView(a.buffer);v.setUint8(0,to);head(v);v.setUint16(40,L.length);L.forEach((i,k)=>rec(v,HEAD+k*REC,beasts[i],i));if(j)a.set(j,HEAD+L.length*REC);ws.send(a)}
  const R3=v=>+v.toFixed(4);
  const empty=b=>{b.own=0;G.clear(b);b.own=n;b.nt=0;b.ep=0;b.parts=null};
  function facts(b){const o={i:b.no,vr:b.vr||0,...(b.dom==='tree'?{tr:1}:{}),e:b.ep,o:b.own,x:R3(b.x),z:R3(b.z)};if(b.away)return{...o,away:1,bad:1}; // an empty place, kept for one of its kind
    for(const k of FIELDS)if(typeof b[k]==='number'&&isFinite(b[k]))o[k]=R3(b[k]);o.home=b.home.map(R3);if(b.mem)o.mem=[b.mem.use,b.mem.fear,b.mem.bold,b.mem.pl.map(p=>[R3(p.x),R3(p.z),R3(p.v)])];if(b.dead){o.dead=1;if(b.parts)o.had=b.parts}if(b.bad)o.bad=1;if(b.quiet)o.quiet=1;if(b.season){o.s=b.season.at;if(b.season.home)o.sh=b.season.home.map(R3)}o.txt=b.txt;
    const s=b.q[0];if(s?.go)o.go=[R3(s.go[0]),R3(s.go[1]),R3(s.run||1),s.txt||''];else if(s?.pose&&s.t>0)o.do=[s.pose,R3(min(60,s.t)),s.txt||''];return G.more?{...o,m:G.more(b)}:o}
  const full=b=>tell('f',facts(b)),fresh=b=>tell('f',few?{...facts(b),nb:1}:facts(b)); // fresh: a new animal, just put into an empty place
  function flush(L){let ev=[],size=0;const all=out;out=[];for(const e of all){const l=JSON.stringify(e).length*1.1;if(l>CHUNK*3)continue;if(size+l>CHUNK&&ev.length){send(0,L,ev);L=[];ev=[];size=0}ev.push(e);size+=l}send(0,L,ev)}
  // everything a newcomer has to know. The lead sends the camp and the fires, and everyone sends the animals they run
  function world(to){let L=[],ev=[],size=0;const go=()=>{if(L.length||ev.length)send(to,L,ev);L=[];ev=[];size=0},add=e=>{const l=JSON.stringify(e).length*1.1;if(l>CHUNK*3)return;if(size+l>CHUNK)go();ev.push(e);size+=l};
    if(leading()){add(['sky',G.sky()]);for(const e of G.camp?.all()||[])if(!few||!e.k)add(['camp',e]);const w=G.wild?.all();if(w)add(['wild',w]);for(const e of G.web?.everything()||[])add(['web',e])}if(!few)beasts.forEach((b,i)=>{if(b.own!==n)return;L.push(i);add(['f',facts(b)])});add(['end']);go()}
  function tick(){const L=[],who=awake(),m=G.me(),eyes=who.some(p=>p.up)?[...(m?[[m.x,m.z]]:[]),...who.filter(p=>p.walk).map(at)]:[];turn++;share(); // someone looking down from the sky sees what is round everybody on foot
    if(!all().length&&!out.length&&!few){if(turn%10===0)send(0,[]);return}
    beasts.forEach((b,i)=>{if(b.own!==n)return;const by=(x,z)=>abs(b.x-x)<SEEN+b.size&&abs(b.z-z)<SEEN+b.size,near=who.some(p=>by(...at(p)))||eyes.some(e=>by(...e)),s=(turn+i)%10===0;if(!near&&!s)return;
      if(near){if(b.txt!==b.was){b.was=b.txt;tell('t',i,b.txt)}}const k=q(b.x)+','+q(b.z)+','+q(b.y||0)+b.pose+(b.dead||0)+(b.bad||0)+(b.v>.002)+round(b.yaw*20);if(s?near||k!==b.sent:k!==b.sent){b.sent=k;L.push(i)}});
    // and the slow things, a few animals at a time
    for(let k=0,i=0;k<3&&i<60;i++){const b=beasts[slot=(slot+1)%beasts.length];if(b.own===n&&!b.away){full(b);k++}else if(b.own===n&&i%20===0)full(b)}for(const e of G.web?.changes()||[])tell('web',e);for(const e of G.camp?.changes()||[])tell('camp',e);flush(L)}

  /* ---------------- receiving ---------------- */
  // is what p says about this animal newer than what is known here? If so it is theirs
  function newer(b,p,ep,own){
    // the relay has settled whose it is, and only something older than what was just done here is wrong
    if(few){if(ep<b.ep)return false;const was=b.own;b.ep=ep;b.own=own;if(was===n&&own!==n)shed(b);return own===n&&was!==n?'mine':true}if(ready&&(ep>b.ep+300||own!==p.n&&b.own!==p.n&&b.own))return false; // you can take an animal, or hand over one of yours, but not somebody else's
    if(ep<b.ep||ep===b.ep&&b.own!==own&&b.own&&b.own<own&&(b.own===n||peers.has(b.own)))return false;if(b.own===n&&own!==n)shed(b);else if(own===n&&b.own!==n){b.ep=ep;return'mine'}b.own=own;b.ep=ep;return true}
  function frame(buf){const v=new DataView(buf),k=v.getUint8(0),p=peers.get(k);if(!p||buf.byteLength<HEAD||v.getUint8(1)!==PROTO)return;const t=secs(),L=v.getUint16(40);if(HEAD+L*REC>buf.byteLength)return;p.t=t;p.awake=true;
    const f=v.getUint8(2),was=p.walk;p.walk=!!(f&1)&&!(f&2);p.dead=!!(f&2);p.up=!!(f&4);p.flesh=f>>3?((f>>3)-1)/30*2.5:1;p.st=STANCES[v.getUint8(3)&127]||'walk';p.hid=!!(v.getUint8(3)&128);const X=v.getFloat32(4),Z=v.getFloat32(8),Y=v.getFloat32(12),OX=v.getFloat32(20),OZ=v.getFloat32(24);if(!ok(X,Z,Y,OX,OZ))return;const gap=t-(p.at||0);p.at=t;p.vx=gap>.02&&gap<.6?clamp((X-p.x)/gap,-.3,.3):0;p.vz=gap>.02&&gap<.6?clamp((Z-p.z)/gap,-.3,.3):0;p.x=X;p.z=Z;p.y=Y;p.yaw=v.getUint16(16)/65535*TAU;p.v=v.getUint8(18)/400;p.held=v.getUint8(19);p.ox=OX;p.oz=OZ;if(p.hid){p.walk=p.up=false;p.x=p.z=p.ox=p.oz=999}if(was&&f&2&&p.ok)G.fell?.(p);if(p.ok)G.lies?.(p);if(p.walk&&!was)p.fresh=1; // too far off to be any business of ours
    const ck=v.getFloat64(28),day=v.getFloat32(36);if(p.ok&&isFinite(ck)&&ck>=0&&ck<1e8){const own=G.time();if(own>clockCap()||!ready&&p.n===lead())setCap(max(own,ck))}if(p.ok&&isFinite(ck)&&ck>=0&&ck<=clockCap())G.clock(ck,p.n===lead()&&day>=0&&day<=1?day:null);
    if(p.ok)for(let i=0;i<L;i++)seen(p,v,HEAD+i*REC,t);if(HEAD+L*REC<buf.byteLength){const ev=JSON.parse(D.decode(new Uint8Array(buf,HEAD+L*REC)));if(Array.isArray(ev))for(const e of ev)if(Array.isArray(e))try{hear(p,e)}catch(x){console.error(x)}}}
  function seen(p,v,o,t){const b=beasts[v.getUint16(o)],own=v.getUint8(o+21),T=b?.dom==='tree';if(!b||own!==p.n||!T&&!ok(v.getFloat32(o+4),v.getFloat32(o+8),v.getFloat32(o+12))||newer(b,p,v.getUint16(o+2),own)!==true)return;const a=T?v.getUint32(o+4):v.getFloat32(o+4),c=T?v.getUint32(o+8):v.getFloat32(o+8),e=v.getFloat32(o+12),y=v.getUint16(o+16)/65535*TAU,f=v.getUint8(o+20);
    b.bad=f&2?1:0;b.lock=f&4;b.pose=POSES[v.getUint8(o+19)]||'';b.den=b.pose==='sleep'&&G.wintering?.(b)?1:0;b.nv=v.getUint8(o+18)/400;b.nyaw=y;b.nh=(f&8?1:0)|(f&16?2:0);b.stress=f&64?.7:min(b.stress||0,.4);
    if(T){const w=G.treeAt(a);if(!ok(...w))return;[b.x,b.z]=w;b.nair=f&32?[a,c,clamp(e)]:null;b.ntr=a;b.nhh=c/60000}else{b.nx_=a;b.nz_=c;b.ny=e}
    b.nt=t;if(!!(f&1)!==!!b.dead){if(f&1){G.died(b,!(f&128));b.quiet=f&128?1:0}else G.born(b)}}
  // what has been had off a body. It only ever goes up, so whoever has seen the most of it is right
  function heard(b,had){for(const k of Object.keys(had).slice(0,20))if(/^[\w -]{1,40}$/.test(k)&&num(had[k],1,999)){b.parts??=Object.create(null);b.parts[k]=max(b.parts[k]||0,had[k])}if(b.parts)G.parted?.(b)}
  function learn(p,o){if(!o||typeof o!=='object')return;const b=beasts[o.i];if(!b||!num(o.e,0,1e9)||!Number.isInteger(o.e)||!seatOk(o.o))return;
    // another animal altogether has this place now, or none
    if(few&&o.nu){empty(b);if(o.away)return;b.own=0;b.ep=o.e;if(!num(o.x,-EDGE,EDGE)||!num(o.z,-EDGE,EDGE))return;b.x=b.nx_=o.x;b.z=b.nz_=o.z;b.ny=b.y||0;b.nyaw=b.yaw;b.nv=0;if(b.dom!=='tree')b.nt=secs();if(num(o.vr,0,9)&&b.vr!==o.vr){b.vr=o.vr;b.lod=-1}}const r=newer(b,p,o.e,o.o);if(!r)return;if(b.away&&!o.away)G.fresh?.(b);
    if(!!o.dead!==!!b.dead){if(o.dead){G.died(b,(o.dt||0)<3&&!o.quiet);b.quiet=o.quiet?1:0}else G.born(b)}for(const k of FIELDS)if(num(o[k],-1e9,1e9))b[k]=clamp(o[k],...LIMIT[k]);if(o.hpl===undefined)b.hpl=undefined;if(b.dead&&o.had&&typeof o.had==='object')heard(b,o.had);if(Array.isArray(o.home)&&o.home.length===3&&o.home.every(v=>num(v,-EDGE,EDGE)))b.home=[o.home[0],o.home[1],clamp(o.home[2],.05,4)];if(b.dom!=='tree'&&num(o.x,-EDGE,EDGE)&&num(o.z,-EDGE,EDGE)&&hypot(o.x-b.x,o.z-b.z)>.5){b.x=b.nx_=o.x;b.z=b.nz_=o.z}b.bad=o.bad?1:0;b.txt=txt(o.txt,120);
    if(Array.isArray(o.mem)&&Array.isArray(o.mem[3]))b.mem={use:clamp(+o.mem[0]||0),fear:clamp(+o.mem[1]||0),bold:clamp(+o.mem[2]||0),pl:o.mem[3].slice(0,4).filter(a=>Array.isArray(a)&&a.length>2&&a.every(v=>num(v,-EDGE,EDGE))).map(([x,z,v])=>({x,z,v}))};else b.mem=null;
    if(b.season&&(o.s==='wet'||o.s==='dry'))b.season.at=o.s;if(b.season&&Array.isArray(o.sh)&&o.sh.length===3&&o.sh.every(v=>num(v,-4,4)))b.season.home=o.sh;if(o.m)G.less?.(b,o.m);
    if(r==='mine'){b.next=null;if(Array.isArray(o.go)&&num(o.go[0],-EDGE,EDGE)&&num(o.go[1],-EDGE,EDGE))b.next={go:[o.go[0],o.go[1]],run:clamp(+o.go[2]||1,.2,4),txt:txt(o.go[3],120)};else if(Array.isArray(o.do)&&POSES.includes(o.do[0])&&o.do[0]!=='feed'&&o.do[0]!=='bite'&&o.do[0]!=='leap'&&o.do[0]!=='cling')b.next={pose:o.do[0],t:clamp(+o.do[1]||1,0,60),txt:txt(o.do[2],120)};
      if(b.nt&&!b.near&&b.dom!=='tree'){b.x=b.nx_;b.z=b.nz_}adopt(b)}}
  function hear(p,e){const[k,a,c]=e;if(typeof k!=='string'||!spare(p,k))return;if(k==='hello'){if(a!==PROTO||c!==sig){G.differs?.(p);return}p.name=keeper(p.n)?'':cleanName(e[3])||'Player '+p.n;p.line=Number.isSafeInteger(e[5])&&e[5]>0?e[5]:0;const first=!p.ok;p.ok=true;if(first&&!keeper(p.n))G.came?.(p);if(e[4]&&ready&&spare(p,'world')){hello(p.n);world(p.n)}return}if(!p.ok)return;
    if(k==='f')learn(p,a);else if(k==='t'){const b=beasts[a];if(b&&b.own===p.n)b.txt=txt(c,120)}
    else if(k==='c'){const b=beasts[a];if(b&&b.own===p.n&&CALLS.includes(c)&&num(e[3],0,2))G.called(b,c,e[3],CALLS.includes(e[4])?e[4]:c)}
    else if(k==='camp')G.camp?.apply(a,p);else if(k==='wild')G.wild?.apply(a);else if(k==='mend'){if(a===n&&num(c,0,2))G.mend?.(p,c)}else if(k==='maim')G.maim?.(p,a);else if(k==='aid'){if(a===n&&typeof c==='string')G.aid?.(p,c,e[3],e[4],e[5])}else if(k==='web')G.web?.hear(a);else if(k==='bolt'){if(num(a,-EDGE,EDGE)&&num(c,-EDGE,EDGE))G.bolt([a,c])}else if(k==='broke'){if(num(a,-EDGE,EDGE)&&num(c,-EDGE,EDGE))G.broke?.(a,c,num(e[3],.01,.12)?e[3]:undefined)}else if(k==='hole'){if(num(a,-EDGE,EDGE)&&num(c,-EDGE,EDGE))G.hole?.(a,c)}else if(k==='shout')G.shout?.(p);else if(k==='face')G.face?.(p,a);else if(k==='wear')G.wear?.(p,a,c,e[3],e[4],e[5],e[6]);else if(k==='look')G.look?.(p,a);else if(k==='tune')G.tune?.(p,a);else if(k==='deed')G.deed?.(p,a,c,e[3]);
    else if(k==='day'){if(num(a,0,1))G.setDay(a)}else if(k==='sky'){if(!ready&&Array.isArray(a)&&a.length===2&&a.every(v=>num(v,0,1000)))G.sky(a)}
    else if(k==='away'){p.awake=false;p.walk=false}else if(k==='end'){p.end=1;if(!ready&&[...peers.values()].every(p=>!p.ok||p.end))begin()}}
  function begin(){ready=true;G.camp?.begin(true);set('on')}

  /* ---------------- every frame ---------------- */
  function step(dt){if(!on)return;const t=secs();for(const p of peers.values())if(p.awake&&t-p.t>ASLEEP){p.awake=false;p.walk=false}
    if(!ready&&t-joinT>WAIT&&(t-joinT>WAIT*3||!all().length))begin();if((owed+=dt)<EVERY)return;owed=min(owed-EVERY,EVERY);if(greet){greet=0;hello(0)}if(ready)tick();else send(0,[],[])}
  // move an animal that someone else is running. Returns false if nothing has been heard of it yet
  const STUB=new WeakMap,stub=b=>{let s=STUB.get(b);if(!s)STUB.set(b,s={dead:0,id:'',chaser:null,size:b.size,x:0,y:0,z:0});return s};
  function show(b,dt,near){if(!b.nt)return false;const a=min(.5,secs()-b.nt);if(b.blood>0)b.blood-=dt;b.q=b.pose==='bite'?[{pose:'bite',t:max(0,(b.q[0]?.t??.95)-dt)}]:[];
    if(b.dom==='tree'){b.t=99;const A=b.nair;if(A){const f=tree(A[0]),g=tree(A[1]);if(f&&g&&(!b.air||b.nx!==g)){b.fr={x:f.x,y:f.y+f.h*.3,z:f.z};b.nx=g;b.dur=hypot(g.x-f.x,g.z-f.z)/.17+.6;b.air=max(.001,A[2]*b.dur)}b.nair=null}else if(!b.air){{const w=tree(b.ntr);if(w)b.tr=w}b.to2=b.nhh;b.da=0;b.a+=wrap(b.nyaw-b.a)*min(1,dt*3);if(abs(b.nhh-b.hh)>.15)b.hh=b.nhh}return true}
    const X=b.nx_+cos(b.nyaw)*b.nv*a,Z=b.nz_-sin(b.nyaw)*b.nv*a,s=stub(b);s.x=b.x+cos(b.yaw)*.2;s.z=b.z-sin(b.yaw)*.2;s.y=b.y;b.prey_=b.nh&1?s:null;b.chaser=b.nh&2?s:null;
    if(!near||hypot(X-b.x,Z-b.z)>.3){b.x=X;b.z=Z;b.yaw=b.nyaw;b.v=b.nv;b.y=b.ny;if(near)b.lf=-9;return true}
    const k=min(1,dt*7);b.x+=(X-b.x)*k;b.z+=(Z-b.z)*k;b.yaw+=wrap(b.nyaw-b.yaw)*min(1,dt*8);b.v+=(b.nv-b.v)*min(1,dt*6);return true}
  // the phone is being put away: give everything up at once, while there is still time to say so
  function sleep(){if(!on||!ready||!peers.size)return;const L=all();if(L.length){const g=L.reduce((a,p)=>order(p.n)<order(a.n)?p:a);beasts.forEach(b=>{if(b.own===n){b.ep++;b.own=g.n;full(b);shed(b)}})}tell('away');flush([])}
  function wake(){if(state==='lost'){retry=0;open()}else if(on&&ws){hello(0,1);if(!all().length)joinT=secs()}}
  return{join,leave,step,full,fresh,rename:()=>hello(0),show,mine,take,tell,busy,sleep,wake,peers,awake,all,before,lead,leading,cleanName,get on(){return on},get ready(){return ready},get n(){return n},get pass(){return pass},get few(){return few},get state(){return state},get room(){return room},get sig(){return sig},CALLS}}
