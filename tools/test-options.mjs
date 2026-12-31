// Run with: node tools/test-options.mjs
// Checks the order that things to do come in, that nothing is offered when you have as good already, and that he makes only tools by himself, one of each.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const read=f=>readFileSync(fileURLToPath(new URL('../'+f,import.meta.url)),'utf8'),t=mkdtempSync(join(tmpdir(),'options-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['rules.js','grove.js','winter.js','aloud.js','wheel.js'])writeFileSync(join(t,f),read(f));
const R=await import(pathToFileURL(join(t,'rules.js')).href),A=await import(pathToFileURL(join(t,'aloud.js')).href);
const sorted=(held,...L)=>L.sort((a,b)=>R.rank(a,held)-R.rank(b,held)).map(o=>o.n).join();
assert.equal(sorted('bowl',{n:'drink',w:'bowl',low:1},{n:'make',idea:1},{n:'gather'},{n:'bag',w:'axe'}),'gather,bag,make,drink','the bowl comes last, even in your hand');
assert.equal(sorted('bowl',{n:'gather'},{n:'drink',w:'bowl',low:1,top:1},{n:'cook',now:1}),'drink,cook,gather','unless you are parched');
assert.equal(sorted('axe',{n:'chop',w:'axe'},{n:'cook',now:1},{n:'wood',first:1}),'wood,cook,chop');
assert(R.OUTDOES.spear.includes('bonespear')&&!R.OUTDOES.bigspear.includes('spear')&&R.OUTDOES.spear.includes('spear'));for(const k in R.OUTDOES)for(const q of R.OUTDOES[k])assert(R.THINGS[q],q);
for(const n of['Bind the wound','Press on the wound','Eat the cooked meat','Take the cooked meat off the fire','Cook the meat','Put the spare food by','Pick up the raw coelophysis meat','Put the cooked coelophysis meat by','Burn the rotten meat'])assert(A.deedOf(n).length,n+' has no picture');
for(const k of R.TOOLS){const q=R.MAKE.find(q=>q.k===k);assert(q&&!q.put&&R.THINGS[k].cap===1,'one of each, and nothing that has to be placed: '+k)}assert(!R.TOOLS.includes('bigspear'));
// meat by the fire
const T=R.temptation,by=R.drawnBy,OLD=1e6;assert.equal(T(0,0),null,'a fire with no meat draws nobody');assert(T(4,0).far>T(1,0).far&&T(99,0).far<=R.DRAWN.warm*R.DRAWN.most);
assert(by(T(1,0),1,.2,45,OLD)>2*by(T(0,1),1,.2,45,OLD),'cooking tempts far less than meat lying about');assert(by(T(1,0),1,.2,0,OLD)>by(T(1,0),1,.2,45,OLD),'a good fire keeps more of them off');
assert.equal(by(T(3,0),1,.2,45,30),0,'nothing comes for somebody new');assert(by(T(3,0),1,.2,45,R.RESPITE.strange.none+60)<by(T(3,0),1,.2,45,OLD));assert.equal(by(T(3,0),.1,.2,45,OLD),0,'nor when it has eaten');assert.equal(by(T(3,0),1,1,45,OLD),0);
assert(A.signOf('Something has smelt the meat lying by your fire, and it’s coming.'),'the warning has a picture');
console.log('The options come in order');
