// Run with: node tools/test-larder.mjs
// How the food at camp is sorted into raw, cooking, drying, ready and rotten, and how long it lasts him.
import {readFileSync,writeFileSync,mkdtempSync} from 'fs';import {tmpdir} from 'os';import {join,dirname} from 'path';import {fileURLToPath,pathToFileURL} from 'url';import assert from 'assert';
const home=join(dirname(fileURLToPath(import.meta.url)),'..'),t=mkdtempSync(join(tmpdir(),'larder-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['larder.js','wheel.js','rules.js','grove.js','winter.js'])writeFileSync(join(t,f),readFileSync(join(home,f),'utf8').replace(/\?v=\d+/g,''));
const {larder,chips,busy,daysOf}=await import(pathToFileURL(join(t,'larder.js')).href),{pics}=await import(pathToFileURL(join(t,'wheel.js')).href);
const m=(c=0,o={})=>({from:'Placerias',diet:'plant',f:1,c,...o}),words=(o,k=26)=>chips(larder(o),k).map(c=>c.n+' '+c.w);
assert.deepEqual(words({}),[]);assert(!busy(larder({kept:[m(1)]})));
assert.deepEqual(words({kept:[m(),m(),m(1,{f:0})],fires:[m(0,{k:13}),m()],racks:[{food:[m()],d:.5}]}),['1 rotten','2 raw','2 cooking','1 drying']);
assert.equal(chips(larder({fires:[m(0,{k:13})]}),26)[0].b,.5);assert.equal(words({racks:[{food:[m()],d:1}]})[0],'1 ready');
// guts for bait are not a meal
assert.deepEqual(words({kept:[{from:'guts',f:1,c:0}]}),[]);
// more food lasts longer, but what goes off before he gets to it doesn't count, and dried meat keeps
const days=L=>larder({kept:L}).days,N=(n,f)=>Array.from({length:n},f);assert(days(N(3,()=>m(1)))>days([m(1)]));assert(days(N(60,()=>m(1)))<=1500/288+.01);assert(days(N(20,()=>m(0,{s:2})))>days(N(20,()=>m(1)))*2);
for(const c of chips(larder({kept:[m(),m(1),m(0,{f:0})],fires:[m()],racks:[{food:[m()],d:0}]})))assert(pics[c.i],c.i);assert.equal(daysOf(1),'for a day');
console.log('The food at camp is sorted, and '+N(6,()=>1).length+' cooked pieces last '+daysOf(days(N(6,()=>m(1)))))
