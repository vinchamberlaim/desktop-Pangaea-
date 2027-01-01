// Run with: node tools/test-deeds.mjs
// Everything he does has a movement of its own: every job and every recipe names one that exists, no hand flies out of reach or jumps, and what goes round and round ends where it began.
import {readdirSync,readFileSync,writeFileSync,mkdtempSync} from 'fs';import {tmpdir} from 'os';import {join,dirname} from 'path';import {fileURLToPath,pathToFileURL} from 'url';import assert from 'assert';
const home=join(dirname(fileURLToPath(import.meta.url)),'..'),t=mkdtempSync(join(tmpdir(),'deeds-')),src=f=>readFileSync(join(home,f),'utf8');writeFileSync(join(t,'package.json'),'{"type":"module"}');
for(const f of readdirSync(home).filter(f=>f.endsWith('.js')))writeFileSync(join(t,f),src(f).replace(/\?v=\d+/g,''));const load=f=>import(pathToFileURL(join(t,f)).href);
const {MOVES,NAMES,MAKING,making,raising,read,usual,at,pose}=await load('deeds.js'),{MAKE}=await load('rules.js');
// the movements themselves
for(const n of NAMES){const m=MOVES[n];assert(m.say&&m.say.length<34,n+' says nothing about itself');let was=null;for(let i=0;i<=240;i++){const s=i/240,L=m.f(s,s*3,false);assert(L[0].length===6);for(const[k,q]of L.entries()){if(!q)continue;assert(q.every(Number.isFinite),n+' is not a place at '+s);assert(Math.abs(q[0])<.45&&q[1]>-.46&&q[1]<.28&&q[2]<-.2&&q[2]>-.86,n+' is out of reach at '+s+': '+q)}
    if(was)assert(Math.hypot(L[0][0]-was[0],L[0][1]-was[1],L[0][2]-was[2])<.06,n+' jumps at '+s);was=L[0]}
  if(m.beat&&n!=='drill'){const a=m.f(0,0)[0],b=m.f(1-1e-6,m.beat)[0];assert(a.every((v,i)=>Math.abs(v-b[i])<.03),n+' does not end where it began')}}
// everything that can be made
for(const r of MAKE){const k=making(r);assert(read(k),r.k+' has no movement of its own')}for(const k in MAKING)assert(read(MAKING[k]),k);
for(const K of[{need:{stone:3}},{need:{log:2}},{need:{stick:3},sort:'roof'},{need:{stick:3},k:'ladder'},{need:{stick:3}}])assert(read(raising(K)));
// every job in the code
let jobs=0;const plain=[];for(const f of['boats.js','camp.js','dive.js','fishing.js','maim.js','move.js','plans.js','remedy.js','traps.js']){const s=src(f);
  for(const m of s.matchAll(/'(?:hit|knap|whittle|cut|mud|grab|touch|eat|sip):([a-zA-Z]*:?[^']*)'/g)){if(!m[1])continue;jobs++;const names=m[1].split('>').map(q=>q.split(':')[0]);for(const n of names)assert(MOVES[n],f+': there is no movement called '+n)}
  for(const m of s.matchAll(/gest\('([^']*)'/g)){jobs++;for(const q of m[1].split('>'))assert(MOVES[q.split(':')[0]],f+': '+m[1])}
  for(const m of s.matchAll(/act\('[^']*',[^;]{0,60}?,'(hit|knap|whittle|cut|mud|grab|touch)'[,)]/g))plain.push(f+': '+m[0].slice(0,60))}
assert(jobs>95,'only '+jobs);assert.deepEqual(plain,[],'these jobs all look alike: give each a movement, as in deeds.js');
// a job nobody gave a movement still shows something
assert.equal(usual('grab',''),'pick');assert.equal(usual('hit','nosuch'),'chop:=');assert.equal(read('nosuch:a'),null);assert.equal(read('__proto__'),null);
// one after another, sharing the time, and what is picked up is only there once it has been
{const L=read('whittle:knife:stick>tie:fibre:stick');assert.equal(at(L,1,6).d.n,'whittle');assert.equal(at(L,5,6).d.n,'tie');const P=read('pick:stick');assert.equal(pose(at(P,.1,1)).r,'');assert.equal(pose(at(P,.9,1)).r,'stick')}
// the beat of digging is set by whoever digs the pit
assert(Math.abs(at(read('delve:stick'),2.1,20,1.6).s-.3125)<1e-6);
console.log(NAMES.length+' movements, '+MAKE.length+' recipes and '+jobs+' jobs that use them');
