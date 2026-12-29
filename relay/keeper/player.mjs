// A pretend player for trying a keeper out: the game with nothing drawn, somebody on foot at AT=x,z, and a line of what they see every few seconds.
// RELAY and ROOM as for keeper.mjs. TO=x,z: walk there, at 3 metres a second. EXACT=1: stand on that very spot, and not where there is a good place to land near it. SECS: how long to stay. BUILD=1: put up a fire, a bed and a wall. CAMP=1: say at the end how many of each there are
import {register} from 'node:module';
import WS from 'ws';
const {RELAY='ws://localhost:8787',ROOM='',AT='-1,0.05',SECS='40',NAME='Ann',TO=''}=process.env,to=TO&&TO.split(',').map(Number),[x,z]=AT.split(',').map(Number),wait=ms=>new Promise(f=>setTimeout(f,ms));
register('./hooks.mjs',import.meta.url);await import('./page.mjs');
let down=0,up=0;const origin=RELAY.replace(/^ws/,'http');globalThis.WebSocket=class extends WS{constructor(u){super(u,{origin});this.on('message',m=>down+=m.byteLength||m.length)}send(m){up+=m.byteLength||m.length;super.send(m)}};globalThis.Worker=undefined;
const err=console.error;let errs=0;console.error=(...a)=>{if(/Worker/.test(String(a[0]?.message)))return;errs++;err(NAME,...a)};
await import('../../life.js');while(!globalThis.P)await wait(50);const G=globalThis.P,N=G.NET;
N.join(ROOM,RELAY,(await import('node:crypto')).randomBytes(10).toString('hex'));
await G.travel(x,z);globalThis.__loop(performance.now());G.goDown();
if(process.env.EXACT&&G.ME){G.ME.x=G.OFF.x=x;G.ME.z=G.OFF.z=z}
const end=performance.now()+SECS*1000;let built=!process.env.BUILD;let next=performance.now()+5000,was=new Map;
while(performance.now()<end){const t=performance.now();globalThis.__loop(t);
  if(G.ME){G.ME.hp=1;G.ME.dead=0}
  if(to){const o=G.ME||G.OFF,k=Math.min(1,.0075/Math.hypot(to[0]-o.x,to[1]-o.z));o.x+=(to[0]-o.x)*k;o.z+=(to[1]-o.z)*k;if(G.ME){G.OFF.x=o.x;G.OFF.z=o.z}}
  if(!built&&G.ME&&N.ready&&end-t<SECS*500){built=true;const d=G.CAMP.data,{x,z}=G.ME;d.fires.push({x:x+.05,z,a:0,g:1,fuel:250,coal:60,bed:{stick:[2,2]},food:[]});d.beds.push({x,z:z+.05,a:0,g:1});d.walls.push({x:x-.1,z,a:0,p:0,s:0,hp:1})}
  if(t>next){next+=5000;const near=G.beasts.filter(b=>b.near&&!b.away&&!b.dead),by={};let moved=0;for(const b of G.beasts)if(!b.away)by[b.own]=(by[b.own]||0)+1;const nb={};for(const b of near){nb[b.own]=(nb[b.own]||0)+1;const w=was.get(b);if(w&&Math.hypot(w[0]-b.x,w[1]-b.z)>.004)moved++}was=new Map(near.map(b=>[b,[b.x,b.z]]));
    console.log(JSON.stringify({NAME,seat:N.n,state:N.state,t:+G.time.toFixed(1),at:G.ME&&[+G.ME.x.toFixed(1),+G.ME.z.toFixed(1)],players:N.awake().length+1,keepers:N.all().length-N.awake().length,alive:by,near:nb,moved,downKB:+(down/5e3).toFixed(1),upKB:+(up/5e3).toFixed(1),errs}));down=up=0;
    if(process.env.SNAP)console.log('SNAP'+JSON.stringify({name:NAME,wall:Date.now(),me:G.ME?[G.ME.x,G.ME.z]:[G.OFF.x,G.OFF.z],others:N.awake().map(p=>[p.n,p.hid?1:0,p.x]),near:near.map(b=>[b.no,+b.x.toFixed(2),+b.z.toFixed(2),b.id,b.own])}))}
  await wait(Math.max(1,50-(performance.now()-t)))}
if(process.env.CAMP)console.log('CAMP '+['fires','beds','walls'].map(k=>G.CAMP.data[k].length).join());
N.leave();await wait(100);process.exit(errs?1:0);
