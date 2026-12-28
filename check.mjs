// Run with: node check.mjs
// Fails if any kind of creature leaves a trait empty or out of range, or if a table names one that isn't in the cast.
import {readFileSync,writeFileSync,mkdtempSync,readdirSync} from 'fs';import {tmpdir} from 'os';import {join,dirname} from 'path';import {fileURLToPath,pathToFileURL} from 'url';
const here=dirname(fileURLToPath(import.meta.url)),t=mkdtempSync(join(tmpdir(),'traits-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');
for(const f of readdirSync(here))if(/^(cast|humans|senses|toughness|traits)\.js$/.test(f))writeFileSync(join(t,f),readFileSync(join(here,f)));
const go=f=>import(pathToFileURL(join(t,f)).href+'?v='+(readFileSync(join(here,'traits.js'),'utf8').match(/\?v=(\d+)/)||[])[1]);
const {BIG,BUGS}=await go('cast.js'),{rate}=await go('senses.js'),T=await go('traits.js');rate([...BIG,...BUGS]);T.sheets(BIG,BUGS);
const bad=[...T.faults(),...T.strays().map(s=>s+' is in a table but not in the cast')],n=Object.keys(T.TRAITS).length;
if(n!==BIG.length+BUGS.length)bad.push('Only '+n+' of '+(BIG.length+BUGS.length)+' kinds have a sheet');
if(bad.length){console.error(bad.join('\n'));process.exit(1)}console.log('All '+n+' kinds have filled in all '+Object.keys(T.FIELDS).length+' traits.');
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({fields:T.FIELDS,kinds:[...BIG.map(r=>({id:r[0],plan:r[1],place:r[3],usual:r[4],group:r[7],diet:T.dietWord(T.TRAITS[r[0]]),...T.TRAITS[r[0]]})),...BUGS.map(r=>({id:r[0],plan:r[1],place:r[3],usual:r[4],group:'Bugs and other small life',bug:1,diet:T.dietWord(T.TRAITS[r[0]]),...T.TRAITS[r[0]]}))]}));
