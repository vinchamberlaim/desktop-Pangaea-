// Run with: node tools/test-trophies.mjs
// Checks that every land animal has a skull to take, that what is found lying about is the same for everybody and not too thick on the ground, and that it can all be carried, stashed and read out.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const read=f=>readFileSync(fileURLToPath(new URL('../'+f,import.meta.url)),'utf8'),t=mkdtempSync(join(tmpdir(),'trophies-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['trophies.js','cast.js','rules.js','grove.js','winter.js','aloud.js','wheel.js'])writeFileSync(join(t,f),read(f));
// with the same ?v= as inside the files, or there would be two of each
const v='?v='+read('trophies.js').match(/\?v=(\d+)/)[1],load=f=>import(pathToFileURL(join(t,f)).href+v),X=await load('trophies.js'),R=await load('rules.js'),{BIG}=await load('cast.js'),A=await load('aloud.js');
const land=BIG.filter(r=>!/^(fish|ichthy|plesio|placod|horse|eleph|man)$/.test(r[1]));for(const r of land)assert(X.partsOf(r[0]).includes('skull_'+r[0]),r[0]+' has no skull');console.log(land.length+' kinds of animal have a skull to take');
for(const id in X.ROWS)for(const k of X.partsOf(id)){assert(R.THINGS[k].n&&R.THINGS[k].cap>0&&R.KILOS[k]>0,k);assert(k.length<60)}
assert(R.laden({skull_Coelophysis:2},0)<3&&R.laden({skull_Placerias:1},0)<20&&R.laden({skull_Smilosuchus:1},0)>R.laden({skull_Morganucodon:1},0)*50,'a big skull is a load');
assert.equal(R.some('skull_Aetosaurus',1),'an Aetosaurus skull');assert.equal(X.whose(1,1,1),'Placerias');for(let i=0;i<200;i++)assert(X.ROWS[X.whose(i*.37,i*.11,0)]);
for(const n of['Take the Coelophysis skull','Take the Plateosaurus claw','Set out the clear crystal','Put something on show','Put it on a stick','Turn it','Lay hides over it','Roll up the hide rug','Take the shelf apart','Pick up a shark tooth'])assert(A.deedOf(n).length,n+' has no picture');assert.deepEqual(A.deedOf('Take the Coelophysis skull'),['skull']);assert(A.signOf('That’s one to keep.'));
const count=e=>{let n=0;for(let i=0;i<200;i++)for(let j=0;j<200;j++)if(X.curioAt(i,j,R.CELL,()=>e))n++;return n/400},c={sea:count({sea:1,bank:0}),bank:count({sea:0,bank:1}),land:count({sea:0,bank:0})};console.log('Finds in each 100 squares:',c);
assert(c.sea>c.bank&&c.bank>c.land&&c.land>.8&&c.sea<12);assert.deepEqual(X.curioAt(5,9,R.CELL,()=>({sea:1})),X.curioAt(5,9,R.CELL,()=>({sea:1})));
{const F=R.fold([{n:'Set out the Tawa skull'},{n:'Set out the clear crystal'},{n:'Dance'}],'');assert.equal(F[0].n,'Put something on show');assert.equal(R.within('Set out the Tawa skull'),'Tawa skull')}
assert(R.MAKE.find(r=>r.k==='bed').need.fibre<=R.CHORES.scoop.fibre,'what he picks up in passing is enough for a bed');for(const k in X.FURNITURE)assert(R.MAKE.some(r=>r.k===k&&r.put));assert(R.BED.top.length===R.BED.good.length&&R.BED.warm.length===4);
console.log('Skulls and finds are in order');
