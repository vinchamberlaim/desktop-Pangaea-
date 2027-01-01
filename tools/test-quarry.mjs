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
