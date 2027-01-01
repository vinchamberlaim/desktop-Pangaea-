// Run with: node tools/test-home.mjs
// Checks the furniture: that all of it can be made and taken apart again for no more than it cost, that sitting and tables do what they should, that a lamp burns down, and which animals have bones big enough to build with.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const read=f=>readFileSync(fileURLToPath(new URL('../'+f,import.meta.url)),'utf8'),t=mkdtempSync(join(tmpdir(),'home-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['trophies.js','home.js','cast.js','rules.js','grove.js','winter.js'])writeFileSync(join(t,f),read(f));
const v='?v='+read('trophies.js').match(/\?v=(\d+)/)[1],load=f=>import(pathToFileURL(join(t,f)).href+v),H=await load('home.js'),R=await load('rules.js'),{BIG}=await load('cast.js'),M=1/22;
const recipe=k=>R.MAKE.find(r=>r.k===k);
for(const k in H.HOME){const r=recipe(k),F=H.HOME[k];assert(r?.put,k+' can be made');for(const q in F.back)assert(F.back[q]<=(r.need[q]||0),k+' gives back more '+q+' than it took');assert(R.ROOM.items.includes(k),k+' is under Furniture');for(const q in r.need)assert(r.need[q]<=R.THINGS[q].cap,k+' needs more '+q+' than he can carry')}
for(const k of H.beds){const r=recipe(k),g=H.BEDS[k];assert(r?.put&&g,k);for(const a of['good','top','warm'])assert(R.BED[a][g]>0,k+' '+a);assert(H.BEDSHAPE[g]);for(const q in r.need)assert(r.need[q]<=R.THINGS[q].cap,k+' '+q)}
assert(recipe('bed').need.fibre<=R.CHORES.carry.fibre,'a fern bed can be made from what he keeps on him');
// what comes in wood comes in bone
for(const[w,b]of[['table','bonetable'],['chair','bonechair'],['logbed','bonebed']])assert(recipe(w)&&recipe(b).need.bigbone);
assert.equal(H.working([]),1);assert.equal(H.working([['table',5]]),1);assert(H.working([['stonetable',1],['table',2]])===.6);assert(H.seated('chair',1)>H.seated('seat',1)&&H.seated('seat',0)>1);assert(H.seated('chair',1)<R.BED.good[1]+1);
{const big=id=>{const r=BIG.find(r=>r[0]===id);return R.bigBones(r[1],r[2])};assert.equal(big('Coelophysis'),0);assert.equal(big('Morganucodon'),0);assert(big('Plateosaurus')>=6&&big('Placerias')>=2&&big('Camelotia')>big('Plateosaurus'));for(const r of BIG)assert(R.bigBones(r[1],r[2])<=R.BIGBONE.most)}
// a place with a bench, and a lamp
{const P=()=>({x:0,y:0,z:0,set(){},setScalar(){}}),e={x:0,y:0,z:.5*M,yaw:0},L=[{k:'bench',x:0,z:0,a:0},{k:'lamp',x:M,z:0,a:0}],bag={tallow:2};let sat=null,crew=[],dark=0,still=1,D={fires:[]};
  const V=H.living({G:{me:()=>e,crew:()=>crew,sit:(...a)=>sat=a,dark:()=>dark,TIME:{value:0},W:{scale:{x:1}},OFF:{x:0,z:0}},T:{PointLight:class{constructor(){this.position=P()}}},D:()=>D,list:()=>L,lev:()=>0,hide(){},redraw(){},flames(){},wor:{add(){}},opt:(n,f)=>({n,f}),act:(a,b,c,f)=>f(),use:k=>bag[k]--,kit:()=>bag,shared(){},refind(){},save(){},snd(){},stillFor:()=>still,lit:()=>true});
  const go=n=>{const o=V.options(e).find(o=>o.n===n);assert(o,n+' in '+V.options(e).map(o=>o.n));o.f();return o};
  go('Sit down');assert(Math.abs(sat[1].z-.38*M)<1e-9,'the near end of the bench');crew=[{st:'sit',x:sat[1].x,z:sat[1].z}];go('Sit down');assert(sat[1].z<0,'a friend has the near end');crew.push({st:'sit',x:sat[1].x,z:sat[1].z});assert(!V.options(e).some(o=>o.n==='Sit down'),'no room');crew=[];e.lie={};assert(!V.options(e).some(o=>o.n==='Sit down'));e.lie=null;
  assert(!V.options(e).find(o=>o.n==='Put fat in the lamp').auto,'not by day');dark=1;assert(go('Put fat in the lamp').auto);assert.equal(bag.tallow,1);assert(go('Light the lamp').auto&&L[1].b);assert(!V.options(e).some(o=>o.auto),'and then he is done');for(let i=0;i<500;i++)V.step(1,new Map);assert(!L[1].b&&L[1].u===0,'it burns out');
  const d={k:'lamp',u:1e9,b:1};V.sane(d);assert.equal(d.u,H.LAMP.most);const q={k:'seat',u:3,b:1};V.sane(q);assert(!('u'in q))}
{const H_=read('camp.js').match(/const HEAPS=\{(.*?)\}/)[1];for(const k of R.STUFF)assert(new RegExp('(^|,)'+k+':').test(H_),k+' can be put down in a heap')}
// a rattle line goes off for what walks through it, and not for what goes round the end or is too small
{const o={x:0,z:0,a:0};assert(H.inLine(o,0,0,3)&&H.inLine(o,.3*M,1.2*M,1)&&!H.inLine(o,0,0,.3)&&!H.inLine(o,3*M,0,3)&&!H.inLine(o,0,3*M,3));const q={x:0,z:0,a:Math.PI/2};assert(H.inLine(q,1.2*M,0,1)&&!H.inLine(q,0,1.2*M,1))}
assert(R.TOOLS.includes('waterskin')&&R.MARROW.food<.3);
// the hide pack only makes the load sit lighter, and a sling beats the hand
assert(R.PACK.feels<1&&R.SLING.hard>1&&R.SLING.fast>1&&R.BROTH.food<.3&&!R.TOOLS.includes('hidepack')&&!R.TOOLS.includes('sling'));
// the bone hut: each stage can be carried in one go, and everything it takes is a thing there is
{const src=read('build.js'),H_=new Function('return {'+src.match(/export const HUT=\{(.*)\};/)[1]+'}')(),base=new Function('return '+src.match(/k:'hut'.*?need:(\{.*?\})/)[1])();for(const n of[base,H_.more,...H_.hides.map(h=>({...h,...H_.tie}))])for(const k in n)assert(n[k]<=R.THINGS[k].cap,'the hut takes '+n[k]+' '+k);assert(/hut3:/.test(src)&&/hutflap:/.test(src)&&/hutopen:/.test(src));assert(read('wheel.js').includes('I.p_hut='))}
// the tent can be carried whole
{const src=read('build.js'),n=new Function('return '+src.match(/k:'tent'.*?need:(\{.*?\})/)[1])();for(const k in n)assert(n[k]<=R.THINGS[k].cap,'the tent takes '+n[k]+' '+k);assert(/tentflap:/.test(src)&&/tentopen:/.test(src)&&read('wheel.js').includes('I.p_tent='))}
// paint on skin: what comes over the line is a colour there is and a pattern there is, or nothing
for(const c in R.PAINTS)assert.deepEqual(R.dye(c+'1'),{c,p:1});for(const q of[null,3,'red','red3','constructor0','red1 ','1',{}])assert.equal(R.dye(q),null);assert(R.LUMP/R.DYED.use>=3);
// a line of bones answers to a friend walking through, not to one standing still or a few steps off
{const o={k:'rattle',x:0,z:0,a:0},e={x:9,y:0,z:9,v:0};for(const[p,hears]of[[{x:0,y:0,z:0,v:.05},1],[{x:0,y:0,z:0,v:0},0],[{x:5*M,y:0,z:5*M,v:.05},0]]){let n=0;const G={me:()=>e,crew:()=>[p],nearL:()=>[],now:()=>50,dark:()=>0,sound:()=>n++,spook:()=>assert(0),TIME:{value:0},W:{scale:{x:1}},OFF:{x:0,z:0}};const V=H.living({G,T:{PointLight:class{constructor(){this.position={set(){}}}}},D:()=>({fires:[]}),list:()=>[o],lev:()=>0,hide(){},redraw(){},flames(){},wor:{add(){}}});V.step(.1,new Map);assert.equal(n>0,!!hears)}}
// cords hold the legs of what is light, slow down a deer, and do nothing to what is heavy. A dagger gets through more than a stone knife, a club less, but it hurts
assert(R.tangled(10)>12&&R.tangled(100)>3&&R.tangled(100)<R.tangled(20)&&R.tangled(300)>2&&R.tangled(400)===0&&R.tangled(NaN)===0);
assert(R.THINGS.dagger.point>R.THINGS.knife.point&&R.THINGS.dagger.power/R.THINGS.dagger.slow<R.THINGS.toothclub.power&&R.wound('toothclub',1)>2.5*R.wound('dagger',1)&&R.wound('dagger',3)>2*R.wound('toothclub',3));
// an earth oven does more at once than a fire, and takes longer over it
assert(R.OVEN.most>R.SPIT.sticks*2&&R.OVEN.secs>3*R.COOK&&R.OVEN.most<=R.BASKETCAP);
// lighting a fire again. A bow drill is quicker and surer than bare hands, and damp is as bad for both. He lays what will really catch: small stuff under sticks, and kindling in the damp
{const r=(d,b,lv=2)=>R.rubbing(lv,d,0,0,b);for(const d of[0,.5,1]){assert(r(d,1).secs<r(d).secs*.6&&r(d,1).odds>r(d).odds);assert(Math.abs(r(d,1).odds/r(0,1).odds-r(d).odds/r(0).odds)<1e-9)}assert(r(0,1,1).odds<.95&&r(0,1,9).odds<=.95);
  const dry={rain:0,damp:0,wind:.2},wet={...dry,damp:.9},K={stick:9,twigs:9,kindling:9};assert(!R.takes({log:3},dry)&&!R.takes({stick:3},{...dry,damp:.5})&&R.takes({twigs:1,stick:2},dry));
  assert.deepEqual(R.kindled({},K,dry),[['twigs',1],['stick',2]]);assert(R.kindled({},K,wet).some(q=>q[0]==='kindling'));assert.equal(R.kindled({},{stick:9},dry),null);assert.equal(R.kindled({},{stick:9,twigs:9},wet),null);assert.deepEqual(R.kindled({twigs:[1,0],stick:[3,0]},{},dry),[]);
  assert(!R.kitWants({bowdrill:1},{firesticks:1},{}).length&&R.kitWants({},{firesticks:1,bowdrill:1},{}).map(q=>q[0]).join()==='bowdrill'&&R.kitWants({},{firesticks:1},{}).length===1);
  const need=R.MAKE.filter(r=>r.k==='bowdrill');assert(need.length===2&&need.every(r=>r.tend>R.RUB.from&&r.tend<R.BANK.from))}
console.log('Furniture, seats, lamps and big bones are in order');
