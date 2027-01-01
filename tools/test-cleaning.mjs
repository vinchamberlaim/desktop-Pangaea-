import {readFileSync} from 'node:fs';
// What comes out of a catch when he cleans it: node tools/test-cleaning.mjs
import assert from 'node:assert/strict';
import {fineBones,stoutBones,gutsOf,GRISTLE,GUTTING,isGuts,thinned,age,risk,eats,reach,foodName,threads,isBug,CHORES,MAKE,THINGS,lacking} from '../rules.js';
// bones: none in a mouthful, fine ones in what he carries home, proper ones in what he can't, and more in a longer one
{let was=0;for(let L=.05;L<1;L+=.05){const n=fineBones('Semionotus',L);assert(n>=was);was=n}assert.equal(fineBones('Semionotus',.1),0);assert(fineBones('Semionotus',.25)>0&&was>1);assert.equal(fineBones('Semionotus',undefined),0);
  was=0;for(let L=1;L<4;L+=.25){const n=stoutBones('Birgeria',L,0,1);assert(n>0&&n>=was);was=n}was=0;for(const kg of[5,50,500,5000]){const n=stoutBones('Plateosaurus',3,kg,0);assert(n>0&&n>=was&&n<=3);was=n}}
// a shark is gristle: no more than the spines on its back, however long it is
for(const id in GRISTLE){assert(fineBones(id,.9)<=2&&stoutBones(id,3,0,1)<=2,id);assert.equal(fineBones(id,.9),GRISTLE[id])}
// guts: bait, and nothing he would cook, dry or eat. They go off sooner than meat, and what still has them in it goes off sooner than what hasn't
const g={from:'guts',diet:'meat',f:1,c:0},m={from:'Semionotus',diet:'bug',f:1,c:0},w={...m,w:.3};
assert(isGuts(g)&&!thinned(g)&&!threads(g)&&!isBug(g)&&risk(g)>.5);assert.equal(foodName(g),'Guts');assert(eats('meat',g)&&!eats('plants',g));for(const p of[g,m,w])age(p,60);assert(g.f<w.f&&w.f<m.f);assert(reach(g)>reach(m),'they smell further as they go off');
assert(gutsOf(1)>=1&&gutsOf(5000)<=4&&CHORES.guts>0);
// a fine bone makes what a splinter does, and a needle with less work than a whole bone
{const N=MAKE.filter(r=>r.k==='needle');assert(N.length===2&&N.some(r=>r.need.gorge&&!lacking(r,{gorge:1,knife:1,rawhide:1}))&&N.find(r=>r.need.gorge).t<N.find(r=>r.need.bone).t);assert(THINGS.gorge)}
console.log('Bones, meat and guts');
// what has been had off a body is counted on the animal itself and goes to every phone, so that two people get no more than one would
{const f=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8'),c=f('camp.js'),n=f('net.js');for(const k of['hide','fat','sinew','big','guts','bone'])if(!c.includes("offIt('"+k+"')"))throw Error(k+' is counted by each phone for itself');
  if(!/if\(b\.parts\)o\.had=b\.parts/.test(n)||!/heard\(b,o\.had\)/.test(n))throw Error('the other phones are not told');const bare=c.match(/[^\n]{0,80}[^_]act\('[^']*',(GUTTING\.cut|SINEW\.secs|HIDE\.secs|MARROW\.secs)/);if(bare)throw Error('nobody takes turns: '+bare[0])}
console.log('A body gives the same however many are at it');
