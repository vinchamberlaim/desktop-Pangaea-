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
for(const n of['Bind the wound','Press on the wound','Eat the cooked meat','Take the cooked meat off','Cook the meat','Store the spare food','Clear up the meat','Store the meat','Put things away','Heat some stones','Light a stick','Split a log for the fire',...R.FOLDS.map(f=>f[0]),'Burn the rotten meat'])assert(A.deedOf(n).length,n+' has no picture');
for(const k of R.TOOLS){const q=R.MAKE.find(q=>q.k===k);assert(q&&!q.put&&R.THINGS[k].cap===1,'one of each, and nothing that has to be placed: '+k)}assert(!R.TOOLS.includes('bigspear'));
// meat by the fire
const T=R.temptation,by=R.drawnBy,OLD=1e6;assert.equal(T(0,0),null,'a fire with no meat draws nobody');assert(T(4,0).far>T(1,0).far&&T(99,0).far<=R.DRAWN.warm*R.DRAWN.most);
assert(by(T(1,0),1,.2,45,OLD)>2*by(T(0,1),1,.2,45,OLD),'cooking tempts far less than meat lying about');assert(by(T(1,0),1,.2,0,OLD)>by(T(1,0),1,.2,45,OLD),'a good fire keeps more of them off');
assert.equal(by(T(3,0),1,.2,45,30),0,'nothing comes for somebody new');assert(by(T(3,0),1,.2,45,R.RESPITE.strange.none+60)<by(T(3,0),1,.2,45,OLD));assert.equal(by(T(3,0),.1,.2,45,OLD),0,'nor when it has eaten');assert.equal(by(T(3,0),1,1,45,OLD),0);
assert(A.signOf('Something has smelt the meat lying by your fire, and it’s coming.'),'the warning has a picture');
// short lists: everything that can be done is still there, once
{const L=[{n:'Put a stick on the fire',first:1,auto:1,w:'stick'},{n:'Cook the meat',now:1,auto:1},...['a log','a split log','a lump of pale resin','a handful of twigs','a stick'].map(q=>({n:'Put '+q+' on the fire ',low:1})).map(o=>({...o,n:o.n.trim()})),...R.MAKE.slice(0,9).map(r=>({n:'Make '+r.k,idea:1})),{n:'Light a stick',w:'stick'},{n:'Light the bark',w:'bark'},{n:'Dance',low:1},{n:'Sing',low:1},{n:'Eat the cooked meat',low:1},{n:'Heat some stones',w:'bowl'}];
const F=R.fold(L,''),flat=L=>L.flatMap(o=>o.of||[o]);assert.deepEqual(flat(F).map(o=>o.n).sort(),L.map(o=>o.n).sort());assert(F.length<=8,F.map(o=>o.n).join());assert.equal(F.at(0).n,'Put a stick on the fire');
const[top,rest]=R.front(F,3);assert.equal(top.length,3);assert.equal(top.filter(o=>o.auto).length,1,'one job of his at a time');assert.equal(top.length+rest.length,F.length);assert(R.front([{n:'a'},{n:'b'},{n:'c'},{n:'d',auto:1}],3)[0].some(o=>o.auto),'the job he is about to do is always in sight');
assert(R.fold(L,'stick').some(o=>o.n==='Light a stick'),'what goes with the thing in your hand stays out');assert(/log|stick|twigs/.test(F.find(o=>o.n==='Add to the fire').of[0].n));
let seen=0,l=Array.from({length:23},(_,i)=>i),p=0;while(l){const q=R.page(l,r=>({r}));assert(q.length<=R.PAGE);seen+=q.filter(x=>typeof x==='number').length;l=q.at(-1).r;assert(p++<9)}assert.equal(seen,23);
const H=R.HOLD.map(k=>({k}));assert(R.sorted(H).length<=5);assert.equal(R.sorted(H).flatMap(q=>q[1]).length,H.length)}
{const L=R.builds([...R.MAKE.filter(r=>!r.up&&!r.art),{k:'walls',n:''}]);assert.equal(L[0].k,'walls');assert(L.every(r=>r.n&&r.n.length<20),L.filter(r=>!r.n||r.n.length>=20).map(r=>r.n).join());assert(L.findIndex(r=>r.k==='fire')<L.findIndex(r=>r.k==='axe'));const W=read('wheel.js');for(const r of L)if(r.k!=='spear')assert(new RegExp('\\b'+r.k+'\\b').test(W),r.k+' has no picture')}
// his kit
{const w=(b,s)=>Object.fromEntries(R.kitWants(b,s)),C=R.CHORES;assert.deepEqual(w({},{axe:1,spear:1,bonespear:2,stick:99,log:4}),{axe:1,bonespear:1,spear:1,stick:C.carry.stick});assert.deepEqual(w({axe:1,knife:1,bonespear:1,spear:2},{spear:9,hardspear:1,tuskspear:1}),{hardspear:1,spear:2});assert.deepEqual(w({axe:1,...C.carry},{lure:2,line:1,rod:1}),{rod:1,lure:1});assert.deepEqual(w({axe:1,...C.carry},{line:2}),{line:1});assert.deepEqual(w({axe:1,...C.carry,lure:1,line:1},{lure:1,line:3}),{});assert(R.armsOver({hardspear:3,spear:4},'spear')===2&&R.armsOver({hardspear:3,spear:4},'hardspear')===0);assert.deepEqual(w({axe:1,knife:1,bonespear:1,spear:5,stick:9,...C.carry},{axe:1,bonespear:1,stick:9,fibre:9}),{});for(const k in {...C.carry,...C.scoop})assert(R.THINGS[k]&&R.THINGS[k].cap>=(C.scoop[k]||C.carry[k]),k);
const kg=R.laden({...C.scoop},0);assert(kg<10,'what he picks up in passing weighs '+kg+' kg');assert(A.deedOf('Top up your kit').length)}
console.log('The options come in order');
// stones for boiling stay in the fire, and can be put in by anybody
{const W=await import('../water.js');assert(!('tend' in W.BOIL)&&W.BOIL.crack<.1&&W.heated(0,W.BOIL.ready)>=1);assert(W.germs(false,0)>W.BOIL.still&&W.germs(false,0)<W.BOIL.running&&W.germs(true,0)<W.BOIL.clear&&W.germs(true,.6)>W.BOIL.clear);assert(A.deedOf('Put stones in the fire').length);assert.equal(R.fold([{n:'Put stones in the fire'},{n:'Put a stick on the fire'},{n:'Put a log on the fire'}],'').length,2)}
// what he gathers by himself is a handful, and he can carry more of all of it
{const C=R.CHORES;for(const k in C.gather)assert(R.THINGS[k].cap>=C.gather[k],k);assert(R.laden(C.gather,0)<12);for(const k in C.aside)assert(C.aside[k]>=Math.min(2,C.carry[k]),k)}
// friends at one camp: turns at the jobs, and both changes count when two take from one store
{for(let t=0;t<12;t+=.1)assert([1,2,5].filter(n=>R.myTurn(t,n,[1,2,5])).length<2);assert(R.myTurn(3,4,[]));for(const n of[1,2])assert([0,1,2,3].some(t=>R.myTurn(t,n,[1,2])));
const S={stick:3,stone:3,fibre:9},a={stick:2,stone:2,fibre:7},b={stick:1,stone:3,fibre:9,log:1};assert.deepEqual(R.both_(S,b,a),{stone:2,fibre:7,log:1});assert(R.sameBag(R.both_(S,b,a),R.both_(S,a,b))&&R.sameBag(R.both_(S,b,S),b)&&!R.sameBag(a,b));
const f=(from,c=0)=>({from,c}),F=[f('x'),f('x'),f('y',1)],k=F.map(R.foodKey);assert.deepEqual(R.bothFood(k,[f('x'),f('y',1)],[f('x'),f('x')]).map(R.foodKey),['x.0']);assert.deepEqual(R.bothFood(k,[...F,f('z')],[f('x')]).map(R.foodKey),['x.0','z.0'])}
// the list is out of the way while he walks, but not for a step or two, and a short pause doesn't bring it back
{const run=L=>{let off=false,t=0,n=0,at=0;for(const[w,secs]of L)for(let i=0;i<secs*20;i++){at+=.05;t=w===t>0?t+(w?.05:-.05):w?.05:-.05;const o=R.away(off,t);if(o!==off){off=o;n++}}return[off,n]};
assert.deepEqual(run([[0,1],[1,.2],[0,1],[1,.2],[0,1]].map(q=>[!!q[0],q[1]])),[false,0]);assert.deepEqual(run([[true,2]]),[true,1]);assert.deepEqual(run([[true,2],[false,.15],[true,1],[false,.15],[true,1]]),[true,1]);assert.deepEqual(run([[true,2],[false,.5]]),[false,2])}
// getting food in, cooking it and drying the rest
{const C=R.CHORES;assert(C.gets>C.cooks&&C.gets<=R.FOODCAP&&C.keeps<=C.cooks);for(const n of['Get the raw meat out','Put up a curing rack','Make the curing rack bigger','Put the two racks together'])assert(A.deedOf(n).length,n);const S=R.MAKE.find(r=>r.k==='strips');assert(S.need.stick<=C.aside.stick+3&&S.put)}
// food comes off in time: well before it burns, seldom burnt by a beginner and never by a good hand
{const C=R.CHORES;assert(C.late>R.COOK&&C.late<R.BURN-10);assert(R.scorch(0)>.05&&R.scorch(0)<.2&&R.scorch(10)<R.scorch(0)/2&&R.scorch(30)<.01);for(const n of['Eat from the stash','Eat from the basket'])assert(A.deedOf(n)?.length,n)}
// he starts on the camp's jobs only where you have left him at camp, never with a body there that still has something on it, and not when you have just taken him off them
{const C=R.CHORES,s=read('camp.js');assert(C.camp<C.reach&&C.near<C.camp&&C.rest>=30&&C.pause>C.wait);assert(/tended=\(\)=>handsOff&&still>=1&&!!G\.me\(\)&&!halted&&\(!prey_/.test(s)&&/atCamp=\(\)=>tended\(\)/.test(s)&&/if\(tended\(\)&&\(back/.test(s));
  assert(R.rank({auto:1,soon:1,now:1,first:1.5})<R.rank({now:1,first:1})&&R.rank({first:2})<R.rank({first:1.5}),'a body comes before the fire, and a wound before the body')}
// whatever goes in a store can be got out of it from as far off, or the cooking stops when the stash isn't beside the fire
{const s=read('camp.js');assert(/pantry=\(e,ok,far=CHORES\.reach\)/.test(s)&&!/by\(stashes\(\)\)/.test(s)&&/pantries\(e,k=>k\.food\.some\(can\)\)/.test(s));assert(R.CHORES.plenty>R.CHORES.scoop.stick)}
// one in the stash is his as well, or he makes another each time he has put one away (Vin: "infinite paddle obsession")
{const s=read('camp.js');assert(/K\[r\.k\]>=plenty\(r\.k\)/.test(s)&&R.plenty('paddle')===2&&R.plenty('axe')===1&&R.plenty('stick')===Infinity);assert(R.STASH.toHand.includes('paddle')&&R.SPARE.paddle===2)}
// everything stored round him is his to use, by one reach, whatever it lies in (Vin: "my inventory effectively should combine with the stashes around me")
{const s=read('camp.js');assert(/lying\(CHORES\.reach\)/.test(s)&&!/lying\(NEARBY\)|stores\(NEARBY\)/.test(s)&&/by=o=>hypot\(o\.x-e\.x,o\.z-e\.z\)<r\*M/.test(s));assert(/kit=\(\)=>\{const A=lying\(CHORES\.reach,about\(\)\)/.test(s)&&/k:'stick',n:'Sticks'/.test(read('rules.js')));assert(/options\(o\)\{const b=\{\.\.\.D\.bag\};for\(const k of WORKS\)/.test(s)&&/WORKS\.includes\(k\)&&!D\.bag\[k\]\)takeOut\(k\)/.test(s));assert(!/\.(find|filter)\(able\)/.test(s),'able takes a second argument, so it must not be handed an index')}
// a length cut off a felled trunk is kept among the boats, and a sled too, but neither is anything to paddle (Vin had no boat)
{const s=read('camp.js'),B=await import('../boats.js');assert(/D\.boats\.some\(o=>o\.g>=1&&AFLOAT\.includes\(HULLS\[o\.k\]\)/.test(s));assert.deepEqual(B.AFLOAT,['raft','float','coracle','dugout'])}
// old camps: two paddles stay, and the rest go back to sticks, bark and fibre
{const was={stick:1,bark:1,fibre:2},D={bag:{paddle:1},baskets:[{g:1,bag:{paddle:6,stick:3}},{food:[]}],boats:[{}],ground:[{food:[{k:'paddle'}]},{food:[{k:'stick'}],n:4}]};assert.equal(R.unmake(D,'paddle',2,was),6);assert.deepEqual(D.baskets[0].bag,{paddle:1,stick:9,bark:6,fibre:12});assert.equal(D.bag.paddle,1);assert.equal(D.ground.length,1);assert.equal(R.unmake(D,'paddle',2,was),0);
const E={bag:{paddle:3},baskets:[],boats:[],ground:[]};assert.equal(R.unmake(E,'paddle',2,was),1);assert.deepEqual(E.bag,{paddle:2,stick:1,bark:1,fibre:2})}
