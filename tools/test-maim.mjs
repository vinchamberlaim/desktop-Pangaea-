// Run with: node tools/test-maim.mjs
// Plays the rules for lasting injuries thousands of times, to see that they come out as meant, and that nothing odd from another phone or a save gets through.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const t=mkdtempSync(join(tmpdir(),'maim-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['maim.js','rules.js','grove.js','winter.js'])writeFileSync(join(t,f),readFileSync(fileURLToPath(new URL('../'+f,import.meta.url))));
const X=await import(pathToFileURL(join(t,'maim.js')).href),N=20000,DAY=288,pc=v=>(100*v).toFixed(0)+'%';
{const go=(t,b)=>{let k=0,p=0,n=0;for(let i=0;i<N;i++){const f=X.fate(t,b);if(f.where!=='neck')continue;n++;if(f.kill)k++;else if(f.neck>1)p++}return[k/n,p/(n-k)]},full=go(1,1),soon=go(.3,1),tough=go(1,1.4);console.log('Shaken by the neck: '+pc(full[0])+' die, and of the rest '+pc(full[1])+' are paralysed. Dropped early: '+pc(soon[0])+' die');
  assert(full[0]>.6&&full[0]<.85);assert(soon[0]<.25);assert(tough[0]<full[0])}
// the whole of losing a limb: l the healer's level, self, and how often the dressing is seen to, in days
function live(l,self,every,rest=.8,clean=true,resin=false){let hp=.9;const c=X.cutting(l,self);hp-=c.hp;if(hp<=0||Math.random()<c.table)return 0;const o=X.raw(c.bleed);let next=0;
  for(let s=0;s<12*DAY;s+=2){const w=X.stumpStep(o,2,{fed:.9,watered:.9,resting:rest});if(w==='healed')return 1;if(every&&every<.5&&o.b>.1&&s%20===0)o.b=0;if(every&&s>=next){next=s+every*DAY;X.dress(o,X.dressing(l,self,clean),clean);if(resin)o.r=1;if(o.q>.1){X.debride(o,self?l*.6:l);hp-=self?.1:.08}}
    hp=Math.min(1,hp+2*.014*.35*(1-.9*o.q));hp-=2*(o.b*.012+(o.q>=1?X.STUMP.harm:0));if(hp<=0)return 0}return 0}
const odds=(...a)=>{let n=0;for(let i=0;i<6000;i++)n+=live(...a);return n/6000},R={'A good healer, there the whole time':odds(25,0,.4),'A new surgeon, there the whole time':odds(6,0,.4),'A good healer who looks in every third day':odds(25,0,3),'Doing it all yourself':odds(8,1,.4),'A good healer, dirty water':odds(25,0,.4,.8,false),'A new surgeon with dirty water and resin':odds(6,0,.4,.8,false,true),'Doing it all yourself, with resin':odds(8,1,.4,.8,true,true),'Cut off and then left':odds(25,0,0)};
for(const k in R)console.log(k+': '+pc(R[k])+' live');const v=Object.values(R);assert(v[0]>.6&&v[0]<.93);assert(v[1]<v[0]&&v[1]>.35);assert(v[2]<v[0]);assert(v[3]<.6&&v[3]>.1);assert(v[4]<v[0]-.2);assert(R['Cut off and then left']<.25);assert(R['A new surgeon with dirty water and resin']>v[4]+.2);
// what goes between phones comes out as it went in, and rubbish doesn't
const c=X.told(X.code({armR:{s:1},legL:{s:3,peg:1}},2,'armR',{bleeds:1,sore:1}));assert.deepEqual(c,{L:{armR:1,legL:3},neck:2,hold:'armR',bleeds:true,crutch:false,peg:{legL:true,legR:false},sore:true,bad:false});
for(const a of[null,-1,1.5,'3',1<<19,NaN,{}])assert.equal(X.told(a),null);assert.equal(X.told(1<<10).hold,'','nothing to take off');
assert.deepEqual(X.sound({armL:{s:9},armR:{s:1},legL:{s:2,q:NaN,heal:.5},tail:{s:1}}),{armR:{s:1},legL:{s:2,heal:.5,fresh:0,good:0,q:0,b:0,r:0}});assert.deepEqual(X.sound('x'),{});
console.log('Lasting injuries come out as meant');
