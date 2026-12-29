// Draws the whole world from above, for the view you choose a new start from (wide.js): world.webp is what it looks like, world.png how high it is.
// Run by hand, about two minutes: node tools/make-world.mjs. Only needed after changing the big shape of the land in land.js, or its rivers.
// It uses Playwright's browser to squash the pictures. If this folder has none, point NODE_PATH at one that has.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {fileURLToPath} from 'node:url';
const L=await import('../land.js'),{WORLD,coast,fresh,height,country,wood}=L,{min,max,sqrt,hypot}=Math;
const SIZE=1536,LOW=512,TOP=10; // TOP is the height, in units, that white stands for in world.png. It is stored as a square root, so low ground is the most exact
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},hex=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const GROUND={wetland:'#5f6138',fern:'#7d7440',forest:'#5f5a36',dry:'#b4714a',upland:'#7a6b4b',alpine:'#968d82',coast:'#c4ab7c',river:'#6b6443',lake:'#6b6443',sea:'#c4ab7c'};for(const k in GROUND)GROUND[k]=hex(GROUND[k]);
const TREES=hex('#2c4526'),FRESH=hex('#4a8288'),SHOAL=hex('#5b9a97'),DEEP=hex('#1d4f63'),PALE=hex('#b8b0a6');
function rows(from,to){const px=new Uint8ClampedArray((to-from)*SIZE*4),w=2*WORLD/SIZE,at=i=>-WORLD+(i+.5)*w;
  for(let j=from;j<to;j++)for(let i=0;i<SIZE;i++){const x=at(i),z=at(j),d=coast(x,z),f=fresh(x,z),h=height(x,z,f,d),c=country(x,z,f,d);let q=[0,0,0];for(const k in c)q=mix(q,q.map((v,n)=>v+GROUND[k][n]*c[k]),1);
    q=mix(q,TREES,clamp(wood(x,z,c)*1.15)*(1-c.alpine)*.92);q=mix(q,PALE,smooth((h-5)/3)*.6);
    // the light comes from the south-east, as it does in the game in the morning. Hills are seen from their slopes
    if(d>0){const e=.3,gx=(height(x+e,z)-height(x-e,z))/(2*e),gz=(height(x,z+e)-height(x,z-e))/(2*e),n=1/hypot(gx*1.6,1,gz*1.6),l=(-gx*1.6*.6+.65-gz*1.6*.45)*n/.65;q=q.map(v=>v*clamp(.35+.65*l,.4,1.35))}
    if(d>0)q=mix(q,FRESH,smooth((.1-f)/w*.8+.5));q=mix(q,mix(SHOAL,DEEP,smooth(-d/2.6)),smooth(-d/w*.8+.5));
    const o=((j-from)*SIZE+i)*4;for(let n=0;n<3;n++)px[o+n]=255*q[n]**(1/2.2);px[o+3]=255}return px}
if(!isMainThread){parentPort.postMessage(rows(...workerData))}else{
  const N=4,all=new Uint8ClampedArray(SIZE*SIZE*4);await Promise.all([...Array(N*8).keys()].reduce((q,k)=>{q[k%N].push(k);return q},Array.from({length:N},()=>[])).map(async L=>{for(const k of L){const a=SIZE*k/(N*8),b=SIZE*(k+1)/(N*8);await new Promise((ok,no)=>{const w=new Worker(fileURLToPath(import.meta.url),{workerData:[a,b]});w.on('message',m=>{all.set(m,a*SIZE*4);ok()});w.on('error',no)})}}));
  const low=new Uint8ClampedArray(LOW*LOW*4);for(let j=0;j<LOW;j++)for(let i=0;i<LOW;i++){const w=2*WORLD/LOW,h=max(0,height(-WORLD+(i+.5)*w,-WORLD+(j+.5)*w)),o=(j*LOW+i)*4;low[o]=low[o+1]=low[o+2]=Math.round(255*sqrt(min(1,h/TOP)));low[o+3]=255}
  const{chromium}=createRequire(import.meta.url)('playwright'),b=await chromium.launch(),p=await b.newPage();
  for(const[name,px,n,type]of[['world.webp',all,SIZE,'image/webp'],['world.png',low,LOW,'image/png']]){const s=await p.evaluate(async([s,n,type])=>{const d=Uint8ClampedArray.from(atob(s),c=>c.charCodeAt(0)),c=new OffscreenCanvas(n,n);c.getContext('2d').putImageData(new ImageData(d,n,n),0,0);const f=new Uint8Array(await(await c.convertToBlob({type,quality:.82})).arrayBuffer());let o='';for(let i=0;i<f.length;i+=8192)o+=String.fromCharCode(...f.subarray(i,i+8192));return btoa(o)},[Buffer.from(px.buffer).toString('base64'),n,type]);
    const f=Buffer.from(s,'base64');writeFileSync(new URL('../'+name,import.meta.url),f);console.log(name,f.length)}
  await b.close()}
