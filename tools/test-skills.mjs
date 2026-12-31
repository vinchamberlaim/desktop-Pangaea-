// Skills: node tools/test-skills.mjs
// Every skill is on the one curve, nobody loses what they had learnt, and what it is worth goes on growing with no top.
import {mkdtempSync,writeFileSync,readFileSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),d=mkdtempSync(join(tmpdir(),'skills-'));writeFileSync(join(d,'package.json'),'{"type":"module"}');for(const f of readdirSync(home))if(/^(rules|grove|winter|deeds|build)\.js$/.test(f))writeFileSync(join(d,f),readFileSync(join(home,f)));
const R=await import(pathToFileURL(join(d,'rules.js')).href),{MOVES}=await import(pathToFileURL(join(d,'deeds.js')).href),{SKILLS,skilled,level,learnt,mastery,practiceFor}=R,near=(a,b)=>Math.abs(a-b)<1e-6*Math.max(1,b);
for(const[k,S]of Object.entries(SKILLS)){assert(S.n&&S.A>0&&S.learn&&!S.steps,k);
  // each level takes a tenth more than the last, for ever
  assert.equal(level(k,0),0);assert.equal(level(k,undefined),0);for(const l of[1,2,10,50,120]){const p=practiceFor(k,l),step=practiceFor(k,l+1)-p;assert.equal(level(k,p*(1+1e-9)),l,k+l);assert.equal(level(k,p*(1-1e-6)),l-1,k+l);assert(near(step,(p-practiceFor(k,l-1))*1.1))}
  assert(near(practiceFor(k,1),S.A));
  // ideas come one by one, and grade goes through each of them without a jump or an end
  const L=Object.keys(S.learn).map(Number);assert(L.length&&L.every((m,i)=>m>0&&(!i||m>L[i-1])),k);L.forEach((m,i)=>{const p=practiceFor(k,m);assert.equal(learnt(k,p*(1+1e-9)),i+1);assert(Math.abs(mastery(k,p)-i-1)<1e-4,k+m)});assert.equal(mastery(k,0)<1e-6,true);
  let was=-.01;for(let l=0;l<150;l+=.25){const g=mastery(k,practiceFor(k,l));assert(g>was&&g-was<.3,k+' '+l);was=g}}
// what each step took before the curve. Anybody who had got there still has
const OLD={fish:[6,28,80],clothes:[8,30,80],build:[4,18,50],stalk:[90,360,1080],grow:[10,40,110],fire:[9,40,90],keep:[4,16],trap:[4,16,45],music:[12,45,130],dance:[12,45,130],art:[2500,8000,18000]};
for(const k in OLD)OLD[k].forEach((p,i)=>{assert.equal(learnt(k,p),i+1,k+' '+p);assert.equal(learnt(k,p*.88),i,k+' too soon')});
// no recipe asks for an idea that never comes
for(const r of R.MAKE)for(const[k,n]of Object.entries({art:r.art||0,fire:r.tend||0,...r.skill}))assert(n<=Object.keys(SKILLS[k].learn).length,r.k);
// a throw: faster, further, straighter and harder at every level, and harm goes up in a straight line, as in Tibia
{const T=R.throwing;for(let l=0;l<120;l++){const a=T(l),b=T(l+1);assert(b.speed>a.speed&&b.far>a.far&&b.stray<a.stray&&near(b.harm-a.harm,T(1).harm-T(0).harm));assert(near(a.harm/a.speed**2,T(0).harm/T(0).speed**2),'harm goes with the square of the speed')}
  console.log('Throwing: '+[0,5,10,20,40].map(l=>{const q=T(l);return'level '+l+' after '+Math.round(practiceFor('throw',l)/2)+' throws, '+Math.round(q.speed)+' m/s, '+q.far.toFixed(0)+' m, off by '+(q.stray*5).toFixed(2)+' m at 5 m, harm x'+q.harm.toFixed(2)}).join('; '))}
// the first stone does what it did before there was a skill in it
assert(near(R.THINGS.stone.power*R.throwing(0).harm,10));
assert(R.deft(0)===1&&R.brawn(0)===1&&R.deft(50)>R.deft(25));
for(const m in R.HANDS){assert(MOVES[m],m+' is not a movement');assert(SKILLS[R.HANDS[m]],m)}
// lighting a fire stays a try at every level, and gets better at every one
for(const damp of[0,.5,1]){let a=R.rubbing(1,damp,0,0);for(let g=1.1;g<12;g+=.1){const b=R.rubbing(g,damp,0,0);assert(b.secs<a.secs&&b.odds>=a.odds&&b.odds<=.95,'g'+g);a=b}}assert(R.rubbing(5,0,0,0).secs>20);
{let a=9;for(let l=0;l<60;l++){const b=R.scorch(l);assert(b>0&&b<a);a=b}}
console.log(Object.keys(SKILLS).length+' skills, all on one curve');
