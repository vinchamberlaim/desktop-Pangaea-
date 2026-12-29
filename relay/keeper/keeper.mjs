// Runs the animals for a world: the game itself, with nobody playing and nothing drawn. See README.md
// RELAY: where the relay is, ws://localhost:8787 if not given. ROOM: which world. KEEP: the same secret the relay was given
// SAVE: a folder to keep the world in, so that it is still there after a restart. Without it the world is forgotten when the last keeper and player have gone
import {register} from 'node:module';
import WS from 'ws';
import {join} from 'node:path';
import {mkdirSync,readFileSync,writeFileSync,renameSync,openSync,fsyncSync,closeSync,copyFileSync,existsSync} from 'node:fs';
import {ID,ROOM as ROOMS} from '../room.js';
const {RELAY='ws://localhost:8787',ROOM='',KEEP='',SAVE=''}=process.env,{hypot,max,min,abs}=Math;
if(!ROOMS.test('/r/'+ROOM)||KEEP.length<24){console.error('Set ROOM to the name of a world, and KEEP to a secret of 24 characters or more.');process.exit(2)}
const HERTZ=20,EYES=1.3,REACH=2.3;   // REACH: how far from the middle of its ground a keeper can look after somebody
register('./hooks.mjs',import.meta.url);await import('./page.mjs');
const FILE=SAVE&&join(SAVE,ROOM+'.json'),OURS=['camp1','paint1','foodweb'],EVERY=20; // what the game itself saves of a world, and how many seconds between writing it down
if(FILE)load();
globalThis.WebSocket=class extends WS{constructor(u){super(u,{headers:{'x-pangaea-keep':KEEP}})}};
globalThis.Worker=undefined;
let people=[],N=null;const at=p=>p.walk?[p.x,p.z]:[p.ox,p.oz];
// is anybody near enough to see it? Those are run in full, the rest now and then
globalThis.PANGAEA_KEEPER=b=>{for(const[x,z]of people)if(abs(b.x-x)<EYES+b.size*.5&&abs(b.z-z)<EYES+b.size*.5){b.px=99;return true}return false};
// A file that is there but can't be read stops everything here: starting without it would write an empty world over it
function load(){mkdirSync(SAVE,{recursive:true,mode:0o700});if(!existsSync(FILE))return;let s;try{s=JSON.parse(readFileSync(FILE,'utf8'));if(s?.v!==1||OURS.some(k=>s[k]!==undefined&&!JSON.parse(s[k])))throw new Error('It is not a saved world')}catch(e){console.error('The saved world in '+FILE+' can’t be read, so it has been left alone: '+e.message+'. The one before it is in '+FILE+'.old');process.exit(3)}
  copyFileSync(FILE,FILE+'.old');for(const k of OURS)if(s[k])localStorage.setItem(k,s[k]);console.log('Opened the world saved '+s.at)}
// Only the keeper in the lowest seat writes, and only once it knows the world. First to a file beside it, so that being cut off half way does no harm
let wrote='';function store(){if(!FILE||!N?.on||!N.ready||!N.leading())return;try{const s={v:1,at:new Date().toISOString()};for(const k of OURS)s[k]=localStorage.getItem(k)??undefined;const now=OURS.map(k=>s[k]).join();if(!s.camp1||now===wrote)return;
  const f=openSync(FILE+'.new','w',0o600);try{writeFileSync(f,JSON.stringify(s));fsyncSync(f)}finally{closeSync(f)}renameSync(FILE+'.new',FILE);wrote=now}catch(e){console.error('Could not save the world: '+e.message)}}
const quiet=console.error;console.error=(...a)=>{if(!/Worker/.test(String(a[0]?.message)))quiet(...a)};
await import('../../life.js');const wait=ms=>new Promise(f=>setTimeout(f,ms));for(let i=0;!globalThis.P;i++){if(i>1200)throw new Error('The game did not start');await wait(50)}
const G=globalThis.P;N=G.NET;console.error=quiet;
// where an animal's feet and joints go is each phone's own business. All that is needed from it is how high it stands
Object.getPrototypeOf(G.beasts[0]).body=function(){const g=G.ht(this.x,this.z);this.y=this.dom==='amph'?max(g,G.wl(this.x,this.z)-this.hipH*this.k*this.grow*.95):g};
let id=(await import('node:crypto')).randomBytes(10).toString('hex');N.join(ROOM,RELAY,id);

// With several keepers, each in turn takes the place where it can look after the most people that nobody before it has, and the nearer of two as good
function post(){const K=[{n:N.n,x:G.OFF.x,z:G.OFF.z},...N.all().filter(p=>p.n>8&&p.n<17).map(p=>({n:p.n,x:p.ox,z:p.oz}))].sort((a,b)=>a.n-b.n);let left=people.slice();
  for(const k of K){if(!left.length)return null;let best=null,bs=-1e9;for(const[x,z]of left){const with_=left.filter(p=>max(abs(p[0]-x),abs(p[1]-z))<REACH),X=with_.map(p=>p[0]),Z=with_.map(p=>p[1]),c=[(min(...X)+max(...X))/2,(min(...Z)+max(...Z))/2],s=with_.length-hypot(c[0]-k.x,c[1]-k.z)*.02;if(s>bs){bs=s;best={c,with_}}}
    if(k.n===N.n)return best.c;left=left.filter(p=>!best.with_.includes(p))}}
let last=performance.now(),turn=0,going=false,said='',spent=process.cpuUsage(),idle=0;
const log=s=>{if(s!==said){said=s;console.log(new Date().toISOString().slice(11,19),s)}};
async function step(){const t=performance.now(),dt=min(.1,(t-last)/1000);last=t;people=N.on?N.awake().map(at):[];turn++;
  log(N.on?'Keeping '+ROOM.slice(0,4)+'… for '+people.length+(people.length===1?' player':' players'):'Waiting for the relay');
  // with nobody there the world waits
  if(!people.length){idle=1;if(N.on)N.step(dt);return}idle=0;
  if(!going&&turn%10===0){const c=post();if(c){const d=max(abs(c[0]-G.OFF.x),abs(c[1]-G.OFF.z));if(d>1.9){going=true;Promise.resolve(G.travel(...c)).catch(e=>console.error(e)).finally(()=>going=false)}else if(d>.25){G.OFF.x=c[0];G.OFF.z=c[1]}}}
  if(going){N.step(dt);return} // the ground is being changed over
  if(turn%40===0)G.frame(t);else{G.sim(dt);G.GR.follow(G.R,G.OFF.x,G.OFF.z)}}
// the game saves by itself every so often. This makes it do so now
function keepNow(){try{G.WEB?.keep();G.CAMP?.save()}catch(e){console.error(e.stack||e)}}
if(FILE)setInterval(()=>{keepNow();store()},EVERY*1000);
let off=0;(async function loop(){for(;;){const t=performance.now();try{await step();off=0}catch(e){console.error(e.stack||e);if(++off>50)process.exit(1)}await wait(max(1,(idle?200:1000/HERTZ)-(performance.now()-t)))}})();
if(process.env.STATS)setInterval(()=>{const u=process.cpuUsage(spent);spent=process.cpuUsage();const own=G.beasts.filter(b=>N.mine(b));console.log(JSON.stringify({core:+((u.user+u.system)/1e7).toFixed(3),mb:process.memoryUsage().rss/1e6|0,seat:N.n,lead:N.leading(),mine:own.length,alive:own.filter(b=>!b.away&&!b.dead).length,at:[G.OFF.x.toFixed(2),G.OFF.z.toFixed(2)],time:+G.time.toFixed(1)}))},10000);
for(const s of['SIGINT','SIGTERM'])process.on(s,()=>{keepNow();store();N.leave();setTimeout(()=>process.exit(0),200)});
