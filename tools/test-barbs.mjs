// Barbed spears: node tools/test-barbs.mjs
// Runs barbs.js in a pretend world with one animal in it.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),t=mkdtempSync(join(tmpdir(),'barbs-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');writeFileSync(join(t,'barbs.js'),readFileSync(join(home,'barbs.js')));
const {barbs,BARB,tiring}=await import(pathToFileURL(join(t,'barbs.js')).href),M=1/22;
class Mesh{constructor(){this.position={set(){}};this.rotation={set(){}};this.scale={setScalar(){}}}}
const T={Mesh,CircleGeometry:class{rotateX(){return this}},MeshLambertMaterial:class{}};
const world=(o={})=>{const e={x:0,z:0},w={e,D:{bag:{bonespear:1}},t:0,lay:[],landed:0,life:o.life??1,barbed:true},b=w.b={id:'Beast',row:['Beast','x',o.L||1],grow:1,P:{fishy:!!o.fish,swim:!!o.fish},x:0,y:0,z:1.5*M,v:2*M,yaw:0,size:.04};
  w.B=barbs({T,clip:[],data:()=>w.D,touch(){},wor:{add(){},remove(){}},ht:()=>0,hw:()=>o.fish?-.02:.05,me:()=>e,now:()=>w.t,mesh:()=>new Mesh,barbed:()=>w.barbed,lay:(k,x,z)=>w.lay.push([k,x,z]),use:k=>{w.D.bag[k]--},give:k=>{w.D.bag[k]=(w.D.bag[k]||0)+1},got(){},known:()=>true,act:(a,s,h,f)=>f(),landed:()=>w.landed++,wash(){},blood(){},spook:q=>{q.sc={}},drain:(q,s)=>{w.life-=s;if(w.life<=0)q.dead=1;return!!q.dead}});
  w.run=(s,f=()=>{})=>{for(let i=0;i<s*20;i++){w.t+=.05;f();w.B.step(.05)}};return w};
// a plain point mostly stays in a big fish, and soon slips out where it is, whether it was stabbed or thrown. Not in a land animal, and nothing stays in one that is small
{let n=0;for(let i=0;i<400;i++){const w=world({fish:1});w.barbed=false;if(!w.B.stay(w.b,'bonespear'))continue;n++;w.run(BARB.slips[1]+.2,()=>{w.b.x+=.001});assert(w.lay.length===1&&Math.abs(w.lay[0][1]-w.b.x)<.3&&!w.b.dead&&!w.b.tired&&!w.B.out&&!w.B.options(w.e).length)}assert(n>200&&n<360,'stays '+n+' of 400');const l=world();l.barbed=false;assert(!l.B.stay(l.b,'bonespear'));
  const h=world({fish:1});h.barbed=false;while(!h.B.stay(h.b,'bonespear'));h.run(2);assert(h.b.snag>BARB.drag*M,'it is hampered');h.run(BARB.slips[1]);assert(!h.b.snag);const v=world({fish:1});v.barbed=false;let k=0;while(!v.B.stay(v.b,'spear',{}))k++;assert(v.D.bag.bonespear===1&&!v.D.bag.spear,'a thrown one was not in his bag');const s=world({fish:1,L:.3});assert(!s.B.stay(s.b,'bonespear')&&s.D.bag.bonespear===1)}
// a big fish fights it, slower and slower to give in the bigger it is, and then it can be pulled in, once
{const w=world({fish:1});assert(w.B.stay(w.b,'bonespear')&&w.D.bag.bonespear===0&&w.D.snagged.length===1);w.run(tiring(1)-1);assert.deepEqual(w.B.options(w.e),[]);w.run(2);const o=w.B.options(w.e);assert(o.length===1&&o[0].auto);o[0].f();assert(w.b.dead&&w.landed===1&&w.D.bag.bonespear===1&&!w.D.snagged.length&&!w.B.out);assert.deepEqual(w.B.options(w.e),[]);assert(tiring(2)>tiring(1)+5)}
// left alone it gets its breath back with the spear still in it, tires again, and all the spears in it come out when it is pulled in
{const w=world({fish:1});w.D.bag={bonespear:2};w.B.stay(w.b,'bonespear');w.B.stay(w.b,'bonespear');assert(w.B.out===2);w.run(tiring(1)+BARB.rest+2);assert(!w.b.dead&&!w.b.tired&&!w.lay.length&&w.B.out===2);w.run(tiring(1)+1);const o=w.B.options(w.e);assert.equal(o.length,1);o[0].f();assert(w.D.bag.bonespear===2&&!w.B.out)}
// on land it bleeds, leaves a trail, and either dies of it, with the spear by it, or goes on with the spear in it
{const w=world({life:.2});w.B.stay(w.b,'bonespear');w.run(BARB.land+1,()=>{if(!w.b.dead)w.b.x+=w.b.v*.05});assert(w.b.dead&&w.lay.length===1&&Math.abs(w.lay[0][1]-w.b.x)<1e-9&&w.B.spots.length>10);w.run(BARB.stays+1);assert.equal(w.B.spots.length,0)}
{const w=world();w.B.stay(w.b,'bonespear');w.run(BARB.land+60);assert(!w.b.dead&&!w.lay.length&&w.B.out===1&&w.life>.5);w.b.dead=1;w.run(.1);assert.equal(w.lay.length,1)}
// shutting the game with a spear out there doesn't lose it. An animal that gets clean away with a barbed one does
{const w=world();w.B.stay(w.b,'bonespear');w.B.back();assert(w.D.bag.bonespear===1&&!w.D.snagged.length&&!w.B.out);w.B.stay(w.b,'bonespear');w.b.away=1;w.run(.1);assert(!w.lay.length&&!w.B.out&&!w.D.snagged.length)}
console.log('Barbs hold, tire a fish out, and leave a trail');
