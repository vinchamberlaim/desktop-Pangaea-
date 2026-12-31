// Run with: node tools/test-maim.mjs
// Plays the rules for lasting injuries thousands of times, to see that they come out as meant, and that nothing odd from another phone or a save gets through.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const t=mkdtempSync(join(tmpdir(),'maim-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['maim.js','water.js','rules.js','grove.js','winter.js','remedy.js'])writeFileSync(join(t,f),readFileSync(fileURLToPath(new URL('../'+f,import.meta.url))));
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
const c=X.told(X.code({armR:{s:1},legL:{s:3,peg:1}},2,'armR',{bleeds:1,sore:1}));assert.deepEqual(c,{L:{armR:1,legL:3},neck:2,hold:'armR',bleeds:true,crutch:false,peg:{legL:true,legR:false},sore:true,bad:false,hurt:false});
for(const a of[null,-1,1.5,'3',1<<20,NaN,{}])assert.equal(X.told(a),null);assert.equal(X.told(1<<10).hold,'','nothing to take off');
assert.deepEqual(X.sound({armL:{s:9},armR:{s:1},legL:{s:2,q:NaN,heal:.5},tail:{s:1}}),{armR:{s:1},legL:{s:2,heal:.5,fresh:0,good:0,q:0,b:0,r:0}});assert.deepEqual(X.sound('x'),{});
// a limb you keep: how often it is some use again, and how long that takes once the wound has closed
const kept=(well,fed,moving)=>{let n=0,t=0,top=0;for(let i=0;i<3000;i++){const o={s:1,u:0,cap:X.promise(well)};for(let s=0;s<30*DAY;s+=20)if(X.backStep(o,20,{fed,watered:fed},moving)){n++;t+=s/DAY;break}for(let s=0;s<30*DAY;s+=200)X.backStep(o,200,{fed:1,watered:1},1);top=Math.max(top,o.u)}return[n/3000,t/n,top]};
const clean=kept(1,.9,1),foul=kept(0,.9,1),idle=kept(1,.3,0);console.log('A mangled limb kept: '+pc(clean[0])+' get some use back if it stayed clean, after about '+clean[1].toFixed(1)+' more days; '+pc(foul[0])+' if it went bad. Hungry and lying about: '+idle[1].toFixed(1)+' days');
assert.equal(clean[0],1);assert(foul[0]>.2&&foul[0]<.5);assert(clean[2]<=.8,'never all of it');assert(idle[1]>clean[1]*1.8);
const m=(...a)=>X.pace(...a);console.log('Pace, new to it and used to it. Crutch '+[m(1,0,[],1,0),m(1,0,[],1,1)].map(pc)+', wooden leg '+[m(0,1,[],0,0),m(0,1,[],0,1)].map(pc)+', with a stick '+[m(0,1,[],1,0),m(0,1,[],1,1)].map(pc)+', weak leg '+[m(0,0,[.4],0,0),m(0,0,[.8],1,1)].map(pc)+'. One-handed work takes '+[X.fumbling(1,0),X.fumbling(1,1)].map(v=>v.toFixed(2))+' times as long');
assert.equal(m(0,0,[],1,1),1);for(const a of[[1,0,[]],[0,1,[]],[0,2,[]],[0,0,[.4]],[0,0,[.8,.8]],[1,1,[]],[1,0,[.5]]])for(const st of[0,1]){assert(m(...a,st,1)>m(...a,st,0));assert(m(...a,st,1)<1);assert(m(...a,st,0)>.2)}
assert.equal(X.fumbling(2,0),1);for(const h of[.5,1,1.5]){assert(X.fumbling(h,1)<X.fumbling(h,0));assert(X.fumbling(h,1)>1)}
assert.deepEqual(X.sound({legL:{s:1,u:.9,cap:.6},legR:{s:1,u:2,cap:7}}),{legL:{s:1,cap:.6,u:.6},legR:{s:1}});assert.deepEqual(X.ways('x'),{leg:0,arm:0});assert.deepEqual(X.ways({leg:9,arm:NaN}),{leg:1,arm:0});
// what people put on wounds: how often a dirty bite goes bad with each, in hands that know it and hands that don't, and how much of the bleeding is left
const Y=await import(pathToFileURL(join(t,'remedy.js')).href);for(const[i,q]of Y.CURES.entries()){const go=ok=>{const c={g:.62,b:.4};Y.onCut(c,i,ok);Y.onCut(c,i,ok);return[c.g,c.b/.4]},[a,b]=[go(1),go(0)];console.log(q.n+' on a bite: goes bad '+pc(a[0])+', or '+pc(b[0])+' the first time. Bleeding left '+pc(1)+' to '+pc(a[1]));
  assert(a[0]<=b[0]&&a[1]<=b[1]);for(const c of['charcoal','red'])for(const s of Y.pictureOf(i,c)){assert.equal(s.p.length%2,0);for(const v of s.p)assert(v>=0&&v<=1000)}}
assert.deepEqual(Y.CURES.map(q=>q.k),['resin','crust','fat','jelly','punk'],'new ones go on the end');
console.log('Lasting injuries come out as meant');
