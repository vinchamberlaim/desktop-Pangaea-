// Checks who is given what of the things people build. Needs no relay: node test-camps.mjs
import assert from 'node:assert/strict';
import {camps} from './camps.js';
let t=0;const P=[],C=camps({say:(q,o)=>q.said.push(o),eyes:q=>q.at?[q.at]:[],people:()=>P,now:()=>t});
const come=(mine,at,keep)=>{const q={mine,at,keep,said:[]};P.push(q);C.join(q);return q},go=q=>{C.leave(q);P.splice(P.indexOf(q),1)},all=()=>P.forEach(C.flush);
const thing=(id,x,z,v={hp:3},k='walls')=>({k,id,x,z,v}),got=q=>{const L=q.said.splice(0);return{L:L.flatMap(m=>m.L),off:L.flatMap(m=>m.off)}},ids=q=>got(q).L.map(m=>m.id).sort();
let a=come('ann',[0,0]),b=come('bob',[1,1]),c=come('cat',[50,50]);[a,b,c].forEach(C.look);
// near somebody it goes to them at once, and not to those far off, nor back to whoever built it
assert.equal(C.hear(a,thing('w1',.1,.1)),true);all();assert.deepEqual([ids(a),ids(b),ids(c)],[[],['w1'],[]]);
C.hear(b,thing('w1',.1,.1,{hp:1}));all();assert.equal(got(a).L[0].v.hp,1);
// each gets what is near as they move, and keeps their own wherever they go
C.hear(c,thing('w2',50,50));all();a.at=b.at=[50,51];C.look(a);C.look(b);let g=got(a);assert.deepEqual([g.L.map(m=>m.id),g.off],[['w2'],[]]);g=got(b);assert.deepEqual([g.L.map(m=>m.id),g.off],[['w2'],['w1']]);
// somebody who doesn't have a thing can't change it or take it away. They are told how it stands
C.hear(b,thing('w1',.1,.1,{hp:9}));C.hear(b,{gone:'w1'});all();assert.deepEqual(got(b).off,['w1']);assert.equal(C.size,2);
// taken away, it goes for everyone who has it, and an old copy doesn't bring it back
C.hear(a,{gone:'w2'});all();assert.deepEqual(got(c).L,[{gone:'w2'}]);C.hear(b,thing('w2',50,50));all();assert.deepEqual(got(b).off,['w2']);assert.equal(C.size,1);
// a fire that nobody is near burns out
C.hear(c,thing('f1',50,50,{fuel:200,coal:9},'fires'));all();for(const q of[a,b,c])go(q);t=700;c=come('dan',[50,50]);C.look(c);assert.equal(got(c).L[0].v.fuel,0);
// one with plenty of wood on it doesn't, and whoever comes back is told how long it has been burning by itself. When its wood would be gone, it is out
C.hear(c,thing('f2',50,50,{fuel:60,coal:90,last:3000},'fires'));all();got(c);go(c);t+=700;c=come('dan',[50,50]);C.look(c);let f2=got(c).L.find(m=>m.id==='f2').v;assert.deepEqual([f2.fuel,f2.late],[60,700]);go(c);t+=2500;c=come('dan',[50,50]);C.look(c);f2=got(c).L.find(m=>m.id==='f2').v;assert.deepEqual([f2.fuel,f2.late],[0,0]);
// more walls than one phone has room for, and it comes back from a file the same
for(let i=0;i<3000;i++)C.hear(P[0],{...thing('m'+i,(i%60)*3-90,Math.floor(i/60)*3-75)});assert.ok(C.size>1400&&C.size<1600,'one player has a limit');const s=JSON.parse(JSON.stringify(C.dump())),D=camps({say(){},eyes:()=>[],people:()=>[],now:()=>t});D.load(s);assert.equal(D.size,C.size);assert.throws(()=>D.load({v:2}));
// rubbish does no harm
for(const m of[null,7,{},{k:'walls'},{k:'walls',id:'x!',x:0,z:0},{k:'walls',id:'x',x:1e9,z:0},{gone:'no'},{k:'__proto__',id:'x',x:0,z:0}])C.hear(P[0],m);
// what has been picked is the game's own business
assert.equal(C.hear(P[0],{took:{}}),false);console.log('Everyone gets their own camp and those near them');
