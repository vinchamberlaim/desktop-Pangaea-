// Diving: node tools/test-dive.mjs
// Runs dive.js in a pretend sea of any depth: down, along the bottom, back up in time, and what comes up with him.
import {mkdtempSync,writeFileSync,readFileSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),t=mkdtempSync(join(tmpdir(),'dive-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of readdirSync(home).filter(f=>f.endsWith('.js')))writeFileSync(join(t,f),readFileSync(join(home,f),'utf8').replace(/\?v=\d+/g,''));
const load=f=>import(pathToFileURL(join(t,f)).href),{DIVE,SHELLS,holdFor,depthFor,pearls,bedAt,diving}=await load('dive.js'),R=await load('rules.js'),X=await load('trophies.js'),A=await load('aloud.js');
const M=1/22,U=22;
// every shell is food, every pearl a thing to keep that is never found lying about
for(const id in SHELLS){assert(R.critter({from:id})&&R.isBug({from:id}),id);assert(!R.threads({from:id,diet:'bug'}));assert(X.isPrize(SHELLS[id].kind)&&R.KILOS[SHELLS[id].kind]<.1);assert(SHELLS[id].pearl>0&&SHELLS[id].pearl<.12)}
for(let i=0;i<80;i++)for(const e of[{sea:1,bank:0},{sea:0,bank:1},{sea:0,bank:0}])assert(!/pearl/.test(X.curioAt(i,i*3,R.CELL,()=>e)?.k));
for(const n of['Dive','Dive for shellfish','Come up','Set out the pearl','Cook the oysters'])assert(A.deedOf(n).length,n+' has no picture');
// practice: longer and deeper, never without end
for(let l=0;l<60;l+=5){assert(holdFor(l+5)>=holdFor(l)&&depthFor(l+5)>depthFor(l));assert(holdFor(l)<=DIVE.longest&&depthFor(l)<DIVE.deepest+DIVE.sink)}assert(holdFor(0,1.5)>holdFor(0));
// where they lie: the same each time, in beds, and river mussels only in fresh water
let n=0;const kinds=new Set;for(let i=0;i<200;i++)for(let j=0;j<200;j++){const o=bedAt(i,j,R.spotLuck,true);if(!o)continue;n++;kinds.add(o.id);assert.deepEqual(o,bedAt(i,j,R.spotLuck,true));assert(o.n>=SHELLS[o.id].n[0]&&o.n<=SHELLS[o.id].n[1]);assert.equal(bedAt(i,j,R.spotLuck,false).id,'Antediplodon')}
assert(n>40000*.2&&n<40000*.5,'beds in '+n+' of 40000');assert(kinds.size===3&&!kinds.has('Antediplodon'));
function rig(depth,o={}){const e={x:1,z:1,y:0,v:0,vx:0,vz:0,red:0},D={t:1e4,food:[],bag:{},taken:{}},w={e,D,got:[],told:[],lv:0,depth:()=>depth,shown:0,ice:()=>false};
  w.V=diving({ht:(x,z)=>-w.depth(x,z)*M,wl:()=>0,me:()=>e,data:()=>D,level:()=>w.lv,tank:()=>1,practise(){},luck:R.spotLuck,salt:()=>true,iced:(x,z)=>w.ice(x,z),inside:()=>true,mesh:()=>{w.shown++;return{}},remove(){w.shown--},wash(){},gest(){},got:t=>w.got.push(t),tell:t=>w.told.push(t),give:k=>(D.bag[k]=(D.bag[k]||0)+1,1),takeFood:p=>D.food.length<12&&!!D.food.push(p),foodRoom:()=>12-D.food.length,touch(){},pearl:k=>w.pearl=k,gasp(){w.gasped=1}});
  w.run=(s,go=()=>{},dt=.05)=>{for(let i=0;i<s/dt;i++){D.t+=dt;go(dt);w.V.step(dt,e);if(w.low===undefined||e.breath<w.low)w.low=e.breath;w.most=Math.max(w.most||0,(e.under||0)*U)}};w.run(1);return w}
const names=w=>w.V.options(w.e).map(o=>o.n);
{const w=rig(1.5);assert.deepEqual(names(w),[]);const v=rig(3);v.e.vr=1;assert.deepEqual(names(v),[]);const i=rig(3);i.ice=()=>true;assert.deepEqual(names(i),[])}
// down and up again with air to spare, whatever the depth and however little practice
for(const d of[2,4,6,10,20])for(const l of[0,10,40]){const w=rig(d);w.lv=l;assert(/^Dive/.test(names(w)[0]));w.V.options(w.e)[0].f();assert(w.V.on);assert.deepEqual(names(w),['Come up']);w.run(200);assert(!w.V.on&&w.e.under===0,'back up from '+d);assert(w.low>0,'out of breath at '+d+' m, level '+l);assert(w.most<=depthFor(l)+.01&&w.most<=d-DIVE.float+.01);assert.equal(w.told.length,d-DIVE.float-.3>depthFor(l)?1:0,d+' '+l);assert(w.e.breath===1)}
// not twice on one breath
{const w=rig(4);w.V.begin();w.run(14);w.V.rise();w.run(5);assert(!w.V.on);w.e.breath=.3;assert.deepEqual(names(w),[]);w.run(DIVE.rest);assert.equal(names(w).length,1)}
// swimming along the bottom brings shells up, and the same place is empty afterwards
{let all=0;for(let k=0;k<30;k++){const w=rig(4);w.e.x=k*.7;w.V.begin();w.run(60,dt=>{if(w.V.way==='down'){w.e.v=.025;w.e.x+=.025*dt}});all+=w.D.food.length;assert(w.D.food.every(p=>SHELLS[p.from]&&p.diet==='bug'));const keys=Object.keys(w.D.taken);assert(keys.length>0===w.D.food.length>0);assert(w.V.near.every(o=>!keys.includes(o.key)))}console.log('Shells on a beginner’s dive to 4 m, swimming blind: '+(all/30).toFixed(1));assert(all/30>1&&all/30<9)}
// a full bag takes no more, shallows and ice bring him up, and being pulled out leaves nothing behind
{const w=rig(4);w.D.food=Array(12).fill({});w.V.begin();w.run(60,dt=>{if(w.V.way==='down')w.e.x+=.025*dt});assert.equal(w.D.food.length,12);assert(!Object.keys(w.D.taken).length)}
{const w=rig(4);w.depth=x=>x>1.1?1:4;w.V.begin();w.run(9,dt=>{w.e.x+=.025*dt});assert(!w.V.on)}
{const w=rig(4);w.ice=x=>x>1.05;let far=0;w.V.begin();w.run(9,dt=>{if(w.V.on){w.e.x+=.025*dt;far=Math.max(far,w.e.x)}});assert(far<1.053&&!w.V.on)}
{const w=rig(4);w.V.begin();w.run(4);w.e.dead=1;w.run(1);assert(!w.V.on&&w.e.under===0);w.V.stop();assert.equal(w.shown,0)}
// now and then a pearl
{let p=0,s=0;for(let i=0;i<4000;i++){p+=pearls('Gryphaea',4);s+=4}console.log('A pearl in one oyster out of '+(s/p).toFixed(0));assert.equal(pearls('Pinna',3,()=>0),3);assert.equal(pearls('Pinna',3,()=>.99),0)}
console.log('Diving is in order');
