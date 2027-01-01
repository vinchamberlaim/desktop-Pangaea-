// What falls from the sky: how often, how big, the hole it leaves, and what lies round it. Run: node tools/test-skyfall.mjs
import assert from 'assert';
import {FALL,one,still,bits,bowl,dent,delay,loud,fellIn,slotOf} from '../skyfall.js';
import {tile,TC,STEP,HALF,TILE,coast} from '../land.js';
const now=6243000,U=22;
// the same every time it is asked, and in order
assert.deepEqual(one(449496001),one(449496001));
// a year of the game: plenty of shooting stars, a fall every few days, a big one now and then
{const n=383*FALL.slots,s0=slotOf(now),L=[];for(let i=0;i<n;i++)L.push(one(s0+i));const D=L.filter(o=>o.left),big=D.filter(o=>o.left>100),pits=D.filter(o=>o.r);
  console.log(`a year: ${n} stars, ${D.length} reach the ground, ${D.filter(o=>o.sea).length} of them in the sea, ${big.length} over 100 kg, ${pits.length} craters, biggest ${Math.round(Math.max(...D.map(o=>o.left)))} kg`);
  const every=383/D.length;assert(every>1.5&&every<5,'one every '+every);assert(big.length>8&&big.length<70);assert(pits.length<D.length/3);for(const o of D){assert(o.t>=o.s/FALL.slots&&o.t<(o.s+1)/FALL.slots);assert(Math.max(Math.abs(o.x),Math.abs(o.z))<=114)}}
// what is still there is what fell, and it heals
{const L=still(now);console.log(`lying about now: ${L.length}, ${L.filter(o=>o.r).length} with a crater, ${L.filter(o=>!o.sea).length} on land`);assert(L.length>3&&L.length<80);for(const o of L)assert(o.t<=now&&now-o.t<o.keep);const o=L.at(-1);assert(!still(o.t+o.keep+.01).some(q=>q.s===o.s));assert(!still(o.t-.01).some(q=>q.s===o.s));assert(still(o.t+.001).some(q=>q.s===o.s))}
// further is later and fainter, heavier is louder
assert(Math.abs(delay(343/U)-1)<1e-9);assert(loud({left:100},50)>loud({left:100},100));assert(loud({left:1000},50)>loud({left:100},50));
// the hole: down in the middle, up at the edge, level again further out, with no step anywhere
for(const r of[.7,2,6]){assert(bowl(r,0)<-.3*r);assert(Math.abs(bowl(r,r)-FALL.rim*r)<1e-9);assert.equal(bowl(r,r*FALL.dent),0);for(let d=0;d<r*3.2;d+=.01)assert(Math.abs(bowl(r,d+.01)-bowl(r,d))<.0101*1.1,`step at ${d} of ${r}`)}
// put into the ground across a corner of four tiles: the same hole from every side, once only, and nothing left standing in it
{let a=-30,b=12;const o={s:1,r:5,x:a*TILE-HALF+.01,z:b*TILE-HALF-.02};assert(coast(o.x,o.z)>0);
  for(const[i,j]of[[a,b],[a-1,b],[a,b-1],[a-1,b-1]]){const t=tile(i,j,.04),was=t.h.slice();t.trees=t.trees.map(([x,z,y])=>({x,z,y}));assert(dent(t,o));let lo=0;for(let k=0;k<t.h.length;k++){const x=(i*TC+k%TC)*STEP-HALF,z=(j*TC+(k/TC|0))*STEP-HALF,d=Math.hypot(x-o.x,z-o.z)*U;assert(Math.abs((t.h[k]-was[k])*U-bowl(5,d))<1e-4);lo=Math.min(lo,t.h[k]-was[k])}assert(lo*U<-1);const two=t.h.slice();assert(!dent(t,o));assert.deepEqual(t.h,two);
    for(const k in t.plants)for(const p of t.plants[k])assert(Math.hypot(p[0]-o.x,p[2]-o.z)*U>7)}
  assert(!dent(tile(a+6,b,.04),o))}
// the bits: each has a name of its own that says which fall it came from
{const s=slotOf(now),L=[];for(let i=0;L.length<300;i++)L.push(...bits(one(s-i)));assert.equal(new Set(L.map(o=>o.key)).size,L.length);for(const o of L){assert(/^[\w,.-]{1,24}$/.test(o.key));assert(!o.key.endsWith('n'));assert(one(fellIn(o.key)).left>0)}assert.equal(fellIn('12,4c'),0)}
console.log('What falls from the sky: all good');
