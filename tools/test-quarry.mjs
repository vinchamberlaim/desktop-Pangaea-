// Getting rocks from a river's bed: finding the shallows. Run: node tools/test-quarry.mjs
import assert from 'assert';
import {nearest,QUARRY} from '../quarry.js';
const M=1/22,[lo,hi]=QUARRY.deep;
// a river's bank to the east, at metres from him, dropping slope metres for each metre out
const bank=(at,slope)=>(x,z)=>{const d=(x/M-at)*slope;return d<lo?0:d>hi?2:1};
for(const slope of [.05,.3,1,4,20])for(const at of [1,4.3,17.7,30]){const g=bank(at,slope),b=nearest(0,0,g);assert(b,`slope ${slope} at ${at}`);assert.equal(g(b.x,b.z),1);assert(b.d<at+hi/slope+2.5,`near: ${b.d}`)}
assert.equal(nearest(0,0,()=>0),null,'no river');
assert.equal(nearest(0,0,()=>2),null,'he is out in the deep');
console.log('Getting rocks: all good');
// Where clay lies bare and where stones do, from the lie of the land alone
{const {readFileSync}=await import('fs'),v=readFileSync(new URL('../quarry.js',import.meta.url),'utf8').match(/\?v=\d+/)?.[0]||'',R=await import('../rules.js'+v);
const share=o=>{let s=0,n=0;for(let x=-20;x<20;x+=.11)for(let z=-20;z<20;z+=.11){s+=R.clayBed({x,z,bank:.8,slope:.05,still:0,...o});n++}return s/n};
const lake=share({still:1}),river=share({}),steep=share({slope:.5}),dry=share({bank:0});console.log('bare clay: '+[lake,river,steep,dry].map(s=>Math.round(s*100)+'%').join(', ')+' by a lake, a river, a steep bank, and away from water');
assert(lake>.15&&lake<.75);assert(river>.05&&river<lake);assert(steep<river/3);assert.equal(dry,0);
assert.equal(R.clayBed({x:3,z:4,bank:.8,slope:.1,still:1}),R.clayBed({x:3,z:4,bank:.8,slope:.1,still:1}),'the same on every phone');
const at={x:1,z:1,slope:.05,wet:.5,bank:.8,dry:0,sea:false};assert(R.inGround({...at,clay:1},0).clay>.6&&R.inGround({...at,clay:1},0).clay>R.inGround(at,0).clay*1.5,'digging in a bed gives clay');
{const w=R.inGround({...at,clay:1},.5);assert(Math.abs(Object.values(w).reduce((a,b)=>a+b)-1)<1e-9)}
{let clay=0,stone=0;for(let i=0;i<20000;i++){const k=R.scoopOf({...at,clay:1},.3,Math.random(),Math.random());if(k==='stone')stone+=.7/1.1;else if(['grey','red','yellow','white'].includes(k))clay++}console.log('a stone to every '+(clay/stone).toFixed(1)+' lumps of clay');assert(clay/stone>6&&clay/stone<25,'the odd stone in among the clay')}
const here=()=>({}),n=(runs,steep,bare=0)=>{let k=0;const K=new Set;for(let i=0;i<40;i++)for(let j=0;j<40;j++)for(const o of R.stonyAt(i,j,here,()=>runs,()=>steep,()=>bare)){k++;assert.equal(o.k,'stone');assert(/r\d$/.test(o.key));K.add(o.key)}assert.equal(K.size,k);return k/1600};
assert.equal(n(0,.1),0,'none out on the flat');assert(n(1,0)>4,'plenty by running water');assert(n(0,.8)>4,'and under steep ground');assert(n(1,0,1)===0,'none on bare clay');
// clay is got from a place he is given, and the work goes round until he has as much as he can take
const {quarry,CLAYPIT}=await import('../quarry.js');let got=0;const acts=[],G={name:'Prise out clay',many:()=>'lumps',good:(x,z)=>x>.05?1:0,at:b=>acts.push(b),me:()=>({x:0,z:0}),now:()=>0,can:()=>true,homes:()=>[],sleds:()=>[],haul:()=>null,room:()=>10-got,give:n=>got+=n,bag:()=>got,keep:0,walk:(a,f)=>{G.me=()=>({x:a.x,z:a.z});f()},dig:(t,s,f)=>got<30&&f(),stick:()=>false,busy:()=>false,got:()=>{}},q=quarry(G,CLAYPIT);
const o=q.options(G.me());assert.equal(o[0].n,'Prise out clay');o[0].f();assert.equal(got,10);assert(!q.on);assert.equal(acts.length,1);
G.good=(x,z)=>x>1?1:0;G.me=()=>({x:0,z:0});assert.equal(quarry(G,CLAYPIT).options(G.me()).length,0,'finding a bed is up to you')}
console.log('Clay and stones lie where the water leaves them');
