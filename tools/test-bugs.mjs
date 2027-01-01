// Run with: node tools/test-bugs.mjs
// What bugs are good for besides eating raw: how they go on a stick over the fire, that cooking makes them safer and better, maggots in a bad wound, and a shell to keep.
import {readFileSync,writeFileSync,mkdtempSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('../',import.meta.url)),t=mkdtempSync(join(tmpdir(),'bugs-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of readdirSync(home).filter(f=>f.endsWith('.js')))writeFileSync(join(t,f),readFileSync(join(home,f),'utf8').replace(/\?v=\d+/g,''));
const load=f=>import(pathToFileURL(join(t,f)).href),R=await load('rules.js'),W=await load('water.js'),X=await load('trophies.js'),{spits,fits,threads,CRITTERS,SPIT}=R;
const bug=(from='Notocupes',o={})=>({from,diet:'bug',f:1,c:0,...o}),meat=o=>({from:'Coelophysis',diet:'meat',f:1,c:0,...o}),n=(k,f=bug)=>Array.from({length:k},()=>f());
// on the stick
assert.deepEqual(spits([...n(2),meat(),...n(3)]).map(L=>L.length),[5,1]);assert.equal(fits([],n(40)).length,SPIT.holds*SPIT.sticks);assert.equal(fits(n(2,meat),[meat(),...n(9)]).length,1,'meat first');
assert.equal(fits([meat(),meat(),bug()],[meat(),...n(20)]).length,SPIT.holds-1,'what doesn’t fit is passed over');assert.equal(fits(n(3,meat),n(3)).length,0);
// ten to a stick, and a stick of them takes the room of one piece in a store
{const L=n(23,()=>bug('Notocupes',{c:1}));assert.equal(SPIT.holds,10);assert.equal(R.stickOf(L[3],L).length,10);assert.equal(new Set(R.stickOf(L[3],L)).size,10);assert.deepEqual(R.stickOf(meat({c:1}),L).length,1);assert.equal(R.bulky([...L,meat()]),4);assert.equal(R.foodRoom({g:1,food:L})-L.length,R.STASH.food[1]-3);assert.equal(R.foodRoom({g:1}),R.STASH.food[1])}
// he waits for ten, unless he is hungry or they are going off
assert(!R.skewers(9,1,false)&&R.skewers(10,1,false)&&R.skewers(2,1,true)&&R.skewers(3,.1,false)&&!R.skewers(1,.1,false)&&!R.skewers(9,.5,false)&&!R.skewers(0,0,true));
assert(threads(bug('grub'))&&threads(bug('Triassaraneus'))&&!threads(bug('Antediplodon'))&&!threads(bug('Rhaetavicula'))&&!threads(meat())&&!threads({k:'stick'}));
// cooked is better, and nothing cooked is ever more likely to make you ill
for(const k of['grub',...Object.keys(CRITTERS)]){const a=bug(k),b=bug(k,{c:1}),z=bug(k,{c:2});assert(R.fill(b)>R.fill(a)&&R.fill(z)<R.fill(a),k);assert(R.risk(b)<=R.risk(a),k);assert(R.foodName(b)!==R.foodName(a),k)}
// maggots clear most of a bad wound, never quite all, and stop it getting worse while they're there. Nothing else about it changes
{const poor={fed:0,watered:0,resting:0},a={...W.newWound(.5,.9),q:.5,age:999},b={...a,mg:W.MAGGOTS.secs};for(let s=0;s<W.MAGGOTS.secs;s++){assert(W.fester(a,1,poor));assert(W.fester(b,1,poor))}assert(a.q>.5&&b.q<.06&&b.q>0,b.q+'');const q=b.q;for(let s=0;s<60;s++)W.fester(b,1,poor);assert(b.q>q,'left alone it comes back');const well={fed:1,watered:1,resting:1};let days=0;while(W.fester(b,1,well)&&days++<9999);assert(days<300)}
assert(R.maggoted(meat({f:0}))&&!R.maggoted(meat())&&!R.maggoted(meat({f:0,c:1}))&&!R.maggoted(bug('grub',{f:0}))&&!R.maggoted({k:'stick',f:0}));
// the shell is there to be kept, and never found lying about
assert(X.isPrize('wingcase')&&R.THINGS.wingcase&&R.KILOS.wingcase<.1);for(let i=0;i<60;i++)for(let j=0;j<60;j++)for(const e of[{sea:1,bank:0},{sea:0,bank:1},{sea:0,bank:0}])assert(X.curioAt(i,j,R.CELL,()=>e)?.k!=='wingcase');for(const k of R.SHINY.of)assert(CRITTERS[k]);
console.log('Bugs: all good');
