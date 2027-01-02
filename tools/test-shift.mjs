// Moving camp: the way over open country, which camp is the old one, and that every trip ends with all of it at the new camp. Run: node tools/test-shift.mjs
import assert from 'assert';
import {trek,climb,oldCamp,shifting,SHIFT} from '../shift.js';
const M=1/22,at=(x,z)=>({x:x*M,z:z*M}),far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)/M,along=(a,W)=>W.reduce(([n,p],q)=>[n+far(p,q),q],[0,a])[0];
// open ground: straight there, in stretches he can look over
{const a=at(0,0),b=at(120,35),W=trek(a,b,()=>1);assert(along(a,W)<far(a,b)*1.1);[a,...W].reduce((p,q)=>(assert(far(p,q)<=SHIFT.hop+SHIFT.cell[0]*2),q));assert.deepEqual(W.at(-1),{x:b.x,z:b.z})}
// a stream three metres wide with a dry ford 60 m off: he goes round by it, and never through the water
{const wet=(x,z)=>Math.abs(x/M-50)<1.5&&Math.abs(z/M-60)>6,deep_=(x,z)=>Math.abs(x/M-50)<1.1&&Math.abs(z/M-60)>6.4,g=(x,z)=>wet(x,z)?null:1,a=at(0,0),b=at(100,0),W=trek(a,b,g);assert(W);let p=a;for(const q of W){for(let i=0;i<=40;i++)assert(!deep_(p.x+(q.x-p.x)*i/40,p.z+(q.z-p.z)*i/40));p=q}assert(along(a,W)>130);
  assert.equal(trek(a,b,(x,z)=>Math.abs(x/M-50)<1.5?null:1),null,'a river right across: no way')}
// a steep hill in between: with a sled he takes the long way round sooner than without
{const g=(x,z)=>9*Math.exp(-(((x/M-50)/14)**2+((z/M)/25)**2)),a=at(0,0),b=at(100,0),W=trek(a,b,g,[],false),S=trek(a,b,g,[],true);assert(along(a,S)>along(a,W));assert(climb(a,S,g)<climb(a,W,g));assert.equal(climb(a,[b],()=>3),0)}
// the nearest camp with something in it that is out of reach from here
{const here=at(0,0),L=[{...at(5,0),n:9},{...at(60,0),n:4},{...at(70,3),n:6},{...at(200,0),n:50}],o=oldCamp(here,[at(0,2),at(62,0),at(200,3)],L);assert(far(o,at(62,0))<.1);assert.equal(o.n,10);assert.equal(oldCamp(here,[at(0,2)],L),null,'what lies about far from any camp of his is not a camp');assert.equal(oldCamp(here,[at(62,0)],[{...at(60,0),n:0}]),null)}
// all of it gets there, in as many trips as it weighs
const world=({kg=20,n=90,room=1e9,bad=false}={})=>{const e={...at(0,0),air:1},store={...at(80,0),n},off={...at(88,0),n:bad?5:0},new_={...at(0,0),n:0};let job=null,busy=null,trips=0,says='',t=0;const near=o=>o.n>0;
  const S=shifting({me:()=>e,now:()=>t,can:()=>true,job:()=>job,keep:v=>{job=v},middles:()=>[new_,store],things:(q,all)=>[store,off,new_].filter(near).map(o=>({o,x:o.x,z:o.z,n:all||room>new_.n?o.n:0})).filter(o=>o.n>0),here:()=>new_,held:()=>new_.n,sleds:()=>[],spare:()=>0,haul:()=>null,take(){},drop(){},holds:()=>false,tows:()=>0,room:()=>kg,more:()=>kg-(job.on.stone||0)>=1,
    takes:(o,j)=>{const a=Math.min(o.n,kg-(j.on.stone||0),room-new_.n-(j.on.stone||0));o.n-=a;j.on.stone=(j.on.stone||0)+a;return a},put:j=>{new_.n+=j.on.stone||0;j.on={};trips++;return 0},ground:()=>1,walk:(q,then)=>{busy=()=>{if(!(bad&&far(q,off)<1)){e.x=q.x;e.z=q.z}then()}},work:(s,how,then)=>{busy=then},need:()=>null,do_(){},busy:()=>!!busy,got:q=>{says=q}});
  return{S,e,store,off,new_,run(steps=4000){while(steps-->0){const b=busy;busy=null;b?.();t+=.1;S.step(.1,e);if(!S.on)break}},get job(){return job},get trips(){return trips},get says(){return says},drive(){busy=null}}};
{const w=world();assert.match(w.S.options(w.e)[0].n,/^Bring everything/);w.S.options(w.e)[0].f();w.run();assert.equal(w.new_.n,90);assert.equal(w.trips,5);assert(!w.S.on&&!w.job);assert.match(w.says,/^Everything/);assert.equal(w.S.options(w.e).length,0)}
// your thumb stops him, and then only you send him on. Nothing is lost by it
{const w=world();w.S.begin();w.run(9);w.S.step(.1,{...w.e,go:true});assert(!w.S.on&&w.job.held);const o=w.S.options(w.e);assert(!o[0].auto);w.drive();o[0].f();w.run();assert.equal(w.new_.n,90)}
// something drove him off: he goes on by himself afterwards
{const w=world();w.S.begin();w.run(9);w.drive();w.S.step(.1,w.e);assert(!w.S.on&&!w.job.held);assert(w.S.options(w.e)[0].auto)}
// a small store: he brings what goes in and leaves the rest where it was
{const w=world({room:50});w.S.begin();w.run();assert.equal(w.new_.n,50);assert.equal(w.store.n,40);assert.match(w.says,/room/)}
// one thing he can't get to doesn't keep him from the rest
{const w=world({bad:true});w.S.begin();w.run();assert.equal(w.new_.n,90);assert.equal(w.off.n,5);assert.match(w.says,/couldn’t get to all/)}
console.log('He moves camp, all of it, one load after another');
