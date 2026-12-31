// Run with: node tools/test-weight.mjs
// Checks that carrying goes by weight alone: about 200 kilos for somebody fit (Vin), slower and sooner out of breath the more there is, and that dragging moves more than carrying does.
import {readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
import * as R from '../rules.js';
const {spareKg,steadyKg,strain,swift,tread,easeOf,winded,tugOf,DRAG,KILOS,THINGS,laden,foodKg,LIFT}=R,at=(kg,strong=0,w=1)=>strain(w,kg,strong);
// how much
assert.equal(Math.round(spareKg(1,0)),120);{const fit=spareKg(1,22);assert(fit>190&&fit<210,'somebody fit can hold up '+fit)}
assert(spareKg(2,10)<spareKg(1,10)&&spareKg(1,0,R.PACK.feels)>spareKg(1,0),'your own weight counts, and a pack helps');assert(Math.abs(at(spareKg(1,7),7)-LIFT)<1e-9,'the limit is where the one sum for weight says');
// what it does to you: every kilo counts, and there is no step anywhere
{let a=9,b=9,c=9,d=0;for(let kg=0;kg<=120;kg+=2){const s=at(kg),q=[swift(s,0),tread(s),easeOf(s),winded(s,1,0)];assert(q[0]<a&&q[1]<=b&&q[2]<=c&&q[3]>d,kg+' kg');if(kg)assert(a-q[0]<.05);[a,b,c,d]=q}}
assert(swift(at(20),0)>.75&&tread(at(20))>.93,'20 kilos is hardly felt');assert(easeOf(at(45))>.4,'you can march with 45');assert(tread(at(80))>.5&&easeOf(at(80))<.1,'80 across the camp is hard work');
assert(easeOf(at(120))<-1&&tread(at(120))<.3,'at the limit you stagger, and not for long');for(const kg of[45,80,120])assert(easeOf(at(kg,22))>easeOf(at(kg)),'and a strong one keeps it up longer');
// the same weight on your bones or on your back
assert(Math.abs(at(18)-strain(2,0,0))<1e-9);
// dragging
const most=(mu,strong=0)=>spareKg(1,strong)/mu;assert(most(DRAG.bare)>=190&&most(DRAG.sled)>300);assert(tugOf(100,DRAG.bare,-.3)<tugOf(100,DRAG.bare)&&tugOf(100,DRAG.bare,.3)>tugOf(100,DRAG.bare)&&tugOf(100,DRAG.sled,-.6)===0,'easier downhill');
assert(steadyKg(1,0)<spareKg(1,0)&&easeOf(at(steadyKg(1,0)))>0,'a full sled can be pulled without stopping');assert(DRAG.of.every(k=>R.STUFF.includes(k)&&KILOS[k]>=1));
// everything weighs something, and nothing in the bag goes by a count any more
for(const k in THINGS)assert(KILOS[k]>0,k+' has no weight');for(const f of['bug','meat'])assert(foodKg({from:f==='bug'?'grub':'Coelophysis',diet:f==='bug'?'bug':'meat',f:1,c:0})>0);
{const m={from:'Coelophysis',diet:'meat',f:1,c:0};assert(foodKg({...m,s:2})<foodKg({...m,c:1})&&foodKg({...m,c:1})<foodKg(m)&&foodKg({from:'grub',c:0})<.1);assert.equal(laden({log:2},[m]),18+foodKg(m));assert.equal(laden({},3),3*.8)}
{const src=readFileSync(fileURLToPath(new URL('../camp.js',import.meta.url)),'utf8');for(const m of src.matchAll(/THINGS\[?[^;]{0,14}\.cap\b[^;]{0,12}/g))assert(/cap===1/.test(m[0]),'a count is back: '+m[0])}
console.log('Carrying goes by weight. A beginner can hold up '+Math.round(spareKg(1,0))+' kg and somebody fit '+Math.round(spareKg(1,22))+', and drag '+Math.round(most(DRAG.bare))+' and '+Math.round(most(DRAG.bare,22)));
