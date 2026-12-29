// The rules of the strange fungus and the dance: node tools/test-trance.mjs
import {mkdtempSync,readFileSync,writeFileSync,copyFileSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),d=mkdtempSync(join(tmpdir(),'trance-'));writeFileSync(join(d,'package.json'),'{"type":"module"}');for(const f of readdirSync(home))if(f.endsWith('.js'))copyFileSync(join(home,f),join(d,f));
const {chance,outcome,inspire,choose,cupAt,strength,TRIP}=await import(pathToFileURL(join(d,'trance.js')).href),{THINGS,HOLD,MAKE}=await import(pathToFileURL(join(d,'rules.js')).href+'?v='+readFileSync(join(d,'trance.js'),'utf8').match(/rules\.js\?v=(\d+)/)[1]);
// each thing helps, and nothing makes it certain
const alone=chance(),full={trips:50,dance:1,others:9,fire:1,wall:1,mask:1,bones:1,belief:20};for(const k in full)assert(chance({[k]:full[k]})>alone,k);assert(alone<.15&&chance(full)<.86&&chance(full)>.6);
let n=0;const kinds={};for(let i=0;i<20000;i++){const k=outcome({dance:1,others:3,fire:1},{idea:true,place:true});kinds[k]=(kinds[k]||0)+1}for(const k of['idea','place','brave','journey','bad',''])assert(kinds[k]>200,k);
for(let i=0;i<5000;i++)assert(!['idea','place'].includes(outcome(full,{idea:false,place:false})));
// only what you have the things, the tools and the skill for, and have never made
const ks=L=>L.map(l=>l[0]).sort();assert.deepEqual(ks(inspire({flint:1,stone:1},{},{})),['knife']);assert.deepEqual(inspire({flint:1,stone:1},{},{knife:1}),[]);assert.deepEqual(inspire({flint:1},{},{}),[]);
assert(!ks(inspire({stick:2,stone:1},{fire:0},{})).includes('firesticks'));assert(ks(inspire({stick:2,stone:1},{fire:9},{})).includes('firesticks'));assert(ks(inspire({firesticks:1,tinder:1},{fire:9},{})).includes('rub'));assert(!ks(inspire({firesticks:1,tinder:1},{fire:9},{rub:1})).includes('rub'));
assert(ks(inspire({bark:2,bone:1,fibre:3,knife:1},{},{})).includes('mask'));assert.equal(choose([]),null);assert.equal(choose([['a',[],0]])[0],'a');
// the fungus: rare, more good than bad, and the same on every phone
const c={'':0,cup:0,badcup:0};for(let i=0;i<20000;i++)c[cupAt(i*.0371-300,i*.0193+7)]++;assert(c['']/20000>.75&&c['']/20000<.85&&c.cup>c.badcup&&c.badcup>500);assert.equal(cupAt(1.5,2.5),cupAt(1.5,2.5));
assert(strength(0)===0&&strength(TRIP.secs)<1e-9&&strength(40)===1);for(const k of HOLD)assert(!k||THINGS[k],k);
console.log('Trance: all good. Best chance',chance(full).toFixed(2),'alone',alone.toFixed(2),'dancing by a fire with three others',chance({dance:1,others:3,fire:1}).toFixed(2),c)
