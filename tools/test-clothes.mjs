// Run with: node tools/test-clothes.mjs
// Checks that everything you can wear can be made, worn, carried, drawn and shown to friends, that what it is made of comes off animals in the game, and that nothing you wear makes you safe.
import {readFileSync,writeFileSync,mkdtempSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),t=mkdtempSync(join(tmpdir(),'clothes-')),src=f=>readFileSync(join(home,f),'utf8');writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of readdirSync(home).filter(f=>f.endsWith('.js')))writeFileSync(join(t,f),src(f).replace(/\?v=\d+/g,''));
const load=f=>import(pathToFileURL(join(t,f)).href),R=await load('rules.js'),C=await load('clothes.js'),X=await load('trophies.js'),A=await load('aloud.js'),W=await load('wheel.js');
for(const k of C.CLOTHES){const q=R.THINGS[k];assert(q&&C.SLOTS.includes(q.on),k+' is worn nowhere');assert(R.MAKE.some(r=>r.k===k)&&R.KILOS[k]>0&&R.HOLD.includes(k)&&R.STASH.toHand.includes(k)&&W.pics[k],k);assert(src('clothes.js').includes(q.on==='legs'?'thigh_'+k:q.on==='feet'?'foot_'+k:'on_'+k)||src('camp.js').includes('on_'+k),k+' can’t be seen on a friend')}
for(const k of['sinew','needle'])assert(R.THINGS[k]&&R.KILOS[k]&&W.pics[k],k);
// what they are made of is a thing, or a sort of thing that some animal or beach gives
for(const r of R.MAKE)for(const k of[...Object.keys(r.need),...Object.keys(r.have)])if(!R.THINGS[k]){assert(R.GROUPS[k],k);const L=Object.keys(R.THINGS).filter(R.GROUPS[k]);assert(L.length>=2,k+' come from nowhere');assert(L.some(q=>R.THINGS[q].cap*L.length>=r.need[k]))}
for(const k of[...R.SEWS,...R.TAILOR]){const r=R.MAKE.find(r=>r.k===k);assert(r);if(r.do)assert(A.deedOf(r.do).length,r.do+' has no picture')}for(const n of['Pull out some sinew','Put on the hide shoes','Patch what you’re wearing'])assert(A.deedOf(n).length,n);
assert(R.SEWS.every(k=>C.WEAR[k].pace>.95&&!R.TAILOR.includes(k)),'nothing that slows you down without your say');
// any claw will do, those there are most of go first, and a sort is never counted as a thing in the bag
{const b=R.grouped({claw_Tawa:1,claw_Coelophysis:3,sharktooth:1,plate_Desmatosuchus:4,pearl:2,stick:3});assert.equal(b.claws,5);assert.equal(b.plates,4);assert.equal(b.beads,2);assert.deepEqual(R.picks(b,'claws',4),[['claw_Coelophysis',3],['claw_Tawa',1]]);assert.equal(R.lacking(R.MAKE.find(r=>r.k==='clawneck'),{...b,sinew:1,knife:1}),null)}
assert(Object.keys(X.OFF).every(k=>Object.keys(R.THINGS).filter(q=>q.startsWith(k+'_')).every(q=>R.THINGS[q].cap>=X.OFF[k])));assert(!Object.values(R.THINGS).some(t=>/armou?r/i.test(t.n)),'nothing is called armour');
assert.equal(R.some('shoes',1),'hide shoes');assert.equal(R.some('shirt',1),'a hide shirt');
// dressed from head to foot
const all=C.outfit(['shirt','hood','leggings','shoes','clawneck']),bare=C.outfit([]);assert.deepEqual(bare,{...C.BARE});assert(all.warm>.5&&all.warm<.7,'warmth '+all.warm);assert(all.pace>.95&&all.guard<.4);assert.deepEqual(C.outfit(['coat']).pace,C.WEAR.coat.pace);
{let k=.55;for(const n of['plated','leggings'])k=C.turned(C.WEAR[n],1,k,'bite').k;assert(k>.4,'the biggest bite still does '+k)}
assert(C.sinewsOf(5)===0&&C.sinewsOf(20)===1&&C.sinewsOf(2000)===4);assert(1/C.TREAD*10>5000,'shoes last a good few kilometres');for(const k in C.PATCH.need)for(const q in C.PATCH.need[k])assert(R.THINGS[q],q);for(const k of C.SOG.of)assert(C.SOG.wet[k]&&C.SOG.need[k]);
console.log(C.CLOTHES.length+' things to wear, all there to be made and seen');
