// Run with: node tools/test-stores.mjs
// Dries meat and lets beetles loose by the game's own rules, to see that rain spoils a rack, that beetles stay until they are starved or burnt out, and that no way of keeping food takes a silly time.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const t=mkdtempSync(join(tmpdir(),'stores-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['rules.js','grove.js','winter.js','aloud.js','wheel.js'])writeFileSync(join(t,f),readFileSync(fileURLToPath(new URL('../'+f,import.meta.url))));
const R=await import(pathToFileURL(join(t,'rules.js')).href),A=await import(pathToFileURL(join(t,'aloud.js')).href),{DAY,STRIPS,PEST}=R,meat=(o={})=>({from:'Coelophysis',diet:'meat',f:1,c:0,...o}),rack=(o={})=>({d:0,c:0,food:[meat(),meat()],...o});
const dry=(air,o,most=5*DAY)=>{const g=rack(o);let s=0;for(;s<most&&g.d<1;s++)R.airing(g,1,air(s));return[g.d>=1?s:0,g]};
// day and night, half and half
const days=s=>({sun:s%DAY<DAY/2?1:0});
const[sunny,g]=dry(()=>({}));assert(sunny>100&&sunny<DAY/2,'a sunny day does it: '+sunny);assert(g.food[0].f>.8);
const[round]=dry(days),[damp]=dry(()=>({damp:1})),[fire]=dry(()=>({sun:0,fire:1})),[night]=dry(()=>({sun:0})),[thin]=dry(()=>({}),{c:1});
assert(damp>sunny*2&&fire<night*.5&&thin<sunny*.8&&round);console.log('Strips dry in: sun '+sunny+' s, damp spell '+damp+' s, by a fire at night '+fire+' s, with practice '+thin+' s');
const[wet,w]=dry(()=>({rain:.6}));assert.equal(wet,0);assert(w.food[0].f<=0,'and it rots in the rain');
{const q=rack({d:1});for(let s=0;s<60;s++)R.airing(q,1,{rain:.6});assert(q.d<1,'rain undoes it')}
const life=o=>{const p=meat(o);let s=0;for(;p.f>0;s++)R.age(p,1);return s/DAY};assert(life({s:2})>life()*5&&life({s:2})<life({c:1,s:1}));console.log('Meat lasts, in days: raw '+life().toFixed(1)+', dried '+life({s:2}).toFixed(1)+', smoked '+life({c:1,s:1}).toFixed(1));
assert(R.risk(meat({s:2}))<R.risk(meat()));assert.equal(R.foodName(meat({s:2})),'Dried Coelophysis meat');assert.equal(R.foodName(meat({s:1,c:1})),'Smoked Coelophysis meat');
assert(R.thinned(meat())&&!R.thinned(meat({c:1}))&&!R.thinned(meat({s:2}))&&!R.thinned(meat({f:0}))&&!R.thinned({from:'grub',diet:'bug',f:1,c:0}));
// beetles: they stay as long as there is anything to eat, and starve slowly
{const k={food:[meat()],w:PEST.first};let s=0;for(;s<20*DAY;s++)assert(!R.crawl(k,1));assert.equal(k.w,1);k.food=[];for(s=0;!R.crawl(k,1);s++);console.log('Left empty, they are gone after '+(s/DAY).toFixed(1)+' days');assert(s>3*DAY&&s<5*DAY);assert.equal(k.w,0);assert(!R.crawl(k,1))}
// what keeps them down. Smoke or ash on its own turns them back while it lasts, both together are quicker, and a fire close by is enough to keep them from building up
{const run=(o,keep,most=9)=>{const k={food:[meat({b:1})],w:.4,...o};let s=0;for(;s<most*DAY&&!R.crawl(k,1);s++)keep(k);return[s/DAY,k]},
  [smoke,k]=run({},k=>{if(!(k.u>.25))k.u=1;R.fades(k,1)}),[ash]=run({},k=>{if(!(k.h>.25))k.h=1;R.fades(k,1)}),[both]=run({},k=>{if(!(k.u>.25))k.u=1;if(!(k.h>.25))k.h=1;R.fades(k,1)}),[fire]=run({},k=>R.fades(k,1,{fire:1})),[none,w]=run({},k=>R.fades(k,1));
  console.log('Beetles gone after, in days: smoke '+smoke.toFixed(1)+', ash '+ash.toFixed(1)+', both '+both.toFixed(1)+', a fire by it '+fire.toFixed(1));assert(both<smoke&&both<ash&&smoke<4&&ash<7&&fire<6);assert(none>=9&&w.w===1);assert(!k.food[0].b,'and the food is clean')}
{const f=(o,a)=>R.found({food:[meat()],...o},a);assert(f({u:1})<f()*.25&&f({h:1})<f()*.35&&f({},{mess:3})>f()*2&&f({},{mess:9})===f({},{mess:3}))}
assert(R.edible({food:[],bag:{seed:2}})&&!R.edible({food:[],bag:{stick:6}})&&!R.edible({food:[]}));
const F=(o,a)=>R.found({food:[meat(o)]},a);assert(F({f:.1})>F());assert(F({},{close:1})>1);assert(F({},{winter:1})<F()*.3);assert.equal(R.found({food:[]}),0);assert.equal(R.found({food:[meat()],w:.5}),0);
for(const n of['Pull the food up into the tree','Pull this up with it','Let the food down','Take the rope down','Cut the meat thin and lay it out','Cut some more thin and lay it out','Take the dried meat','Take the raw meat back','Take the half-dry meat back','Smoke the meat','Take the smoked meat off','Take the rack apart','Burn the hole out','Set fire to it','Pick the beetles out','Smoke the beetles out','Rake ash over the food'])assert(A.deedOf(n).length,n+' has no picture');
// what he can put up at one camp holds more than he keeps cooked, and raw meat is still fit to dry after waiting for one lot
assert(R.STRIPS.rows*R.STRIPS.holds>R.CHORES.cooks*2&&R.STRIPS.sticks*R.STRIPS.rows<12);
// one rack, which grows. Two old frames become one and nothing on them is lost
{const a=rack({d:.5}),b=rack({d:0,food:[meat()]});assert.equal(R.curesAt(a),4);assert(R.joinRacks(a,b)&&a.n===2&&a.food.length===3&&R.curesAt(a)===8);assert(Math.abs(a.d-1/3)<1e-9);assert(!R.joinRacks(a,rack({n:2}))&&a.n===2&&a.food.length===3)}
// a little water in a store spoils food sooner, and only once it is over the top is the food gone
{const f=(g,up)=>R.flooded({g},up);assert.deepEqual([0,1,2].map(g=>[f(g,-.1),f(g,.1),f(g,.3),f(g,.7)]),[[0,1,1,2],[0,1,1,2],[0,1,1,2]]);assert.equal(f(undefined,.4),2);assert.equal(R.waterTook(['a']),'High water has been here. It took a.');assert.equal(R.waterTook(['a','b','c']),'High water has been here. It took a, b and c.')}
// it needs no skill, so that somebody new can put one up, and only water right over it takes it away
{const r=R.MAKE.find(r=>r.k==='strips');assert(!r.skill&&!r.meat&&r.put);assert.deepEqual([.3,.49,.7,1.1].map(R.swept),[0,0,1,2])}
// raw meat is still fit to dry after waiting for one lot, and what goes off soonest is seen to first, whatever it is and however fresh it looks
{const L=Array.from({length:12},()=>meat());for(const p of L)R.age(p,R.STRIPS.secs/R.STRIPS.fire*2);assert(R.inTime(L),'twelve pieces can wait for a second lot')}
{const old=meat({f:.3}),whole=meat({f:.4,w:.5}),young=meat({f:.9}),L=[young,old,whole];assert.deepEqual(R.soonest(L),[old,whole,young].sort((a,b)=>R.lastsFor(a)-R.lastsFor(b)));assert.equal(L[0],young,'the bag itself stays as it was');assert(R.inTime([])&&R.inTime([young])&&!R.inTime([meat({f:.15})]))}
// the more there is, the sooner he has to begin
{const f=.5,n=k=>Array.from({length:k},()=>meat({f}));assert(R.inTime(n(3))&&!R.inTime(n(30)));assert(!R.inTime(n(3),R.RESCUE.slack+300))}
// left till the last moment he can still cook every piece before it goes off
{for(const n of[3,12,24]){const L=Array.from({length:n},()=>meat());let s=0;while(R.inTime(L)&&s<1e4){for(const p of L)R.age(p,1);s++}let done=0;while(L.length){for(let i=0;i<R.RESCUE.batch;i++)for(const p of L)R.age(p,1);assert(L.every(p=>p.f>0),n+' pieces');R.soonest(L).slice(0,R.RESCUE.lot).forEach(p=>L.splice(L.indexOf(p),1));done++}}}
// a storage pit is the biggest store, and with its logs on food lasts longest there. It takes the second idea of Food keeping
{const S=R.STASH;assert(S.holds[3]>S.holds[2]&&S.food[3]>S.food[2]&&S.shut<S.rots[3]&&S.rots[3]<S.rots[2]);assert.equal(R.roomIn({g:3,bag:{stone:10}}),S.holds[3]-10);assert.equal(R.MAKE.find(r=>r.k==='pitstore').skill.keep,2)}
console.log('Food keeps as it should');
