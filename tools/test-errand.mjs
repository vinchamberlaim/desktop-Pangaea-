// He goes and gets what a job takes, in as many trips as it weighs, and then goes to where he works
import assert from 'node:assert/strict';
import {errands,ERRAND} from '../errand.js';
const M=1/22,KG={stone:1.1,stick:.6,fibre:.1};
function camp({most=20,wall=false,wet=false}={}){const e={x:0,z:0},bag={},S=[{x:8*M,z:0,g:1,bag:{stone:60,fibre:10}},{x:0,z:-9*M,g:1,bag:{stick:20}}],heaps=[],log=[];let done=0,free=true;
  const kg=()=>Object.entries(bag).reduce((s,[k,n])=>s+n*KG[k],0),G={me:()=>e,free:()=>free,stores:e=>[...S,...heaps].sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z)),has:(o,k)=>o.g?o.bag[k]||0:o.k===k?o.n:0,
    take:(o,k,n)=>{if(o.g)o.bag[k]-=n;else o.n-=n;bag[k]=(bag[k]||0)+n;log.push(k+n);return n},bag:k=>bag[k]||0,room:k=>Math.max(0,Math.floor((most-kg())/KG[k]+1e-9)),heap:(at,k)=>heaps.filter(h=>h.k===k&&Math.hypot(h.x-at.x,h.z-at.z)<2.2*M).reduce((s,h)=>s+h.n,0),heaps:k=>k!=='fibre',
    drop:k=>{heaps.push({x:e.x,z:e.z,k,n:bag[k]});bag[k]=0;log.push('drop')},look(){},walker(){let o;return{go(q){o=q},tick(dt,e,arm){const d=Math.hypot(o.x-e.x,o.z-e.z)/M;return d<=arm?{there:1}:wet||wall?{none:1}:{to:o}}}},bend(){log.push('bend')}};
  const E=errands(G);let way=0;const run=s=>{for(let t=0;t<s&&E.on;t+=.05){const to=E.to;if(to&&!wall){const dx=to.x-e.x,dz=to.z-e.z,d=Math.hypot(dx,dz),v=Math.min(d,1.3*M*.05);e.x+=dx/d*v;e.z+=dz/d*v;way+=v/M}E.step(.05,e)}};
  return{e,bag,S,heaps,log,E,run,kg,get way(){return way},go:()=>done++,get done(){return done},halt(){free=false}}}
// two stores, one trip: both, then the place
{const c=camp(),at={x:-4*M,z:0};assert.equal(c.E.start({stick:3,fibre:5},at,c.go),true);assert.equal(c.done,0);c.run(90);assert.equal(c.done,1);assert.deepEqual([c.bag.stick,c.bag.fibre],[3,5]);assert(Math.hypot(c.e.x-at.x,c.e.z-at.z)/M<=ERRAND.arm);assert(c.way>12);assert.equal(c.log.filter(q=>q==='bend').length,2)}
// stone weighs: what he can carry decides how often he goes, and nothing says so about stone
{const trips=most=>{const c=camp({most}),at={x:-4*M,z:0};c.E.start({stone:30},at,c.go);c.run(400);assert.equal(c.done,1);const lies=c.heaps.reduce((s,h)=>s+h.n,0);assert.equal(lies+(c.bag.stone||0),30);return c.log.filter(q=>q.startsWith('stone')).length};assert.equal(trips(99),1);assert.equal(trips(20),2);assert.equal(trips(12),3)}
// with all of it on him and the place at his feet there is nothing to walk for
{const c=camp();c.bag.stick=5;assert.equal(c.E.start({stick:3},{x:0,z:M},c.go),false);assert.equal(c.done,1)}
// no way through: it gets done all the same, and doesn't go on for ever
{const c=camp({wall:true});c.E.start({stick:3},{x:-4*M,z:0},c.go);c.run(20);assert.equal(c.done,1);assert.equal(c.bag.stick,3)}
// water in between: he doesn't go in, and reaches over for it
{const c=camp({wet:true});c.E.start({stick:3},{x:0,z:0},c.go);c.run(10);assert.equal(c.done,1);assert.equal(c.way,0)}
// something after him, or your thumb: it is over, and the job isn't done
{const c=camp();c.E.start({stick:3},null,c.go);c.run(2);c.halt();c.E.step(.05,c.e);assert(!c.E.on&&!c.done)}
// a friend had the last of it: he doesn't stand there for ever
{const c=camp();c.E.start({stick:3},null,c.go);c.run(1);c.S[1].bag.stick=0;c.run(60);assert(!c.E.on)}
console.log('He fetches what he needs and takes it to where he works');
