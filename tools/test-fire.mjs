// Run with: node tools/test-fire.mjs
// Burns heaps of wood by the game's own rules, to see that more wood lasts longer, that no kind of fuel lasts a silly time, and that a fire is no harder to light than it should be.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const t=mkdtempSync(join(tmpdir(),'fire-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['rules.js','grove.js','winter.js'])writeFileSync(join(t,f),readFileSync(fileURLToPath(new URL('../'+f,import.meta.url))));
const R=await import(pathToFileURL(join(t,'rules.js')).href),DRY={rain:0,damp:0,wind:0},m=s=>(s/60).toFixed(1)+' min';
// lit with a burning stick held to it for 5 seconds. on: already burning when it starts. Gives how long there were flames, how long embers, and the most heat
export function burn(wood,{air=DRY,on={},coal=0,torch=.7,slow=1}={}){const f={bed:{},coal,src:torch,srcT:torch?5:0};for(const k in wood)f.bed[k]=[wood[k],0];for(const k in on)(f.bed[k]??=[0,0])[1]=on[k];let flames=0,embers=0,peak=0;
  for(let s=0;s<4e4;s+=.1){const h=R.burnStep(f,.1*slow,air);if(h>.02)flames=s;if(f.coal>8)embers=s;peak=Math.max(peak,h);if(!(f.coal>0||h>0||f.srcT>0))break}return{flames,embers,peak,left:f.bed}}
const LAY={fibre:1,twigs:2},fire=(w,o)=>burn({...LAY,...w},o);
const S=[1,3,6,9].map(n=>fire({stick:n}).flames),L=[1,2,3,6,8].map(n=>fire({stick:3,log:n}).flames);console.log('Sticks, 1 3 6 9: '+S.map(m).join(', ')+'\nThree sticks and logs, 1 2 3 6 8: '+L.map(m).join(', '));
for(const A of[S,L])for(let i=1;i<A.length;i++)assert(A[i]>A[i-1]*1.15,'more wood lasts longer');
// each log is worth a little less than the one before, as a bigger fire burns faster, but always worth putting on
const each=[L[1]-L[0],L[2]-L[1],(L[3]-L[2])/3,(L[4]-L[3])/2];console.log('Each log more adds: '+each.map(m).join(', '));for(let i=0;i<each.length;i++){assert(each[i]>150&&each[i]<620,each.join());if(i>1)assert(each[i]<each[i-1],each.join())}
const small=fire({log:2,stick:3}),large=fire({log:4,stick:3});assert(large.flames>small.flames*1.35&&large.flames<small.flames*1.9);assert(large.peak>small.peak*1.1,'and it is hotter');
assert(fire({log:8,stick:3}).peak<4.5,'a bigger heap is not a bonfire');
// one of each by itself on a bed of embers
console.log('One piece, flames: '+R.FUELS.filter(k=>R.BURNS[k].secs).map(k=>{const q=burn({},{on:{[k]:1},torch:0}).flames;assert(Math.abs(q-R.BURNS[k].secs)<1+.05*R.BURNS[k].secs,k);return k+' '+q.toFixed(0)+' s'}).join(', '));
// what only smoulders is not wasted on embers that are already at their most
const P=[1,2,4].map(n=>burn({punk:n},{coal:60,torch:0}).embers);assert(P[1]>P[0]+120&&P[2]>P[1]+250,P.join());
// lasts() is near enough to go by
for(const w of[{stick:3},{stick:9},{stick:3,log:3},{log:6,stick:4}]){const a=R.lasts({bed:Object.fromEntries(Object.entries({...LAY,...w}).map(([k,n])=>[k,[n,0]])),coal:0}),b=fire(w);assert(a>b.flames*.6&&a<b.embers*1.4,JSON.stringify([w,a,b.flames,b.embers]))}
// weather: rain and wet wood make it harder and shorter, and never longer
const WET={rain:0,damp:1,wind:0},POUR={rain:1,damp:1,wind:.5};const wet=fire({stick:4,log:3},{air:WET}),dry=fire({stick:4,log:3}),pour=fire({log:3},{on:{log:1,stick:3},coal:200,air:POUR});console.log('Four sticks and three logs: '+m(dry.flames)+' dry, '+m(wet.flames)+' damp. Going well when a downpour starts: '+m(pour.flames));
assert(wet.flames<=dry.flames*1.02);assert(wet.left.log===undefined||wet.left.log[0]<.05,'the logs still catch on a damp day');assert(pour.flames<dry.flames*.8);
// lighting: fibre and twigs carry a stick, a bare log never takes, and a soaked heap in full rain doesn't either
assert(fire({stick:1}).flames>100);assert(burn({log:2}).flames<1);assert(fire({stick:3},{air:POUR,torch:.35}).flames<5);
// a finished chimney makes the same wood last longer
assert(fire({stick:3,log:2},{slow:.6}).flames>fire({stick:3,log:2}).flames*1.4);
// anyone can keep a fire in: a log put on good embers catches by itself, dry or damp, but not on the last few
const onto=(k,coal,air=DRY)=>burn({[k]:1},{coal,torch:0,air});for(const k of['log','split','stick']){assert(onto(k,200).flames>R.BURNS[k].secs*.8,k+' on good embers');assert(onto(k,220,WET).flames>R.BURNS[k].secs*.7,k+' on good embers on a damp day')}assert(onto('log',60).flames<1);
// what a fire of six sticks leaves is enough for a log a minute after the flames die, and then for another, and so on
{const f={bed:{fibre:[1,0],twigs:[2,0],stick:[6,0]},coal:0,src:.7,srcT:5};let s=0,n=0,out=0;for(;s<6000;s+=.1){const h=R.burnStep(f,.1,DRY);if(s>60&&h<.02&&!R.unlit(f)){if((out+=.1)>40&&n<5){f.bed.log=[1,0];n++;out=0}}else if(h>.02)out=0}assert(n===5&&!f.bed.log,'five logs, one after another')}
// covered with ash: no flames, longer the more practice you have and the better the embers, and it flames again when raked open
const settled=wood=>{const f={bed:{fibre:[1,0],twigs:[2,0]},coal:0,src:.7,srcT:5};for(const k in wood)f.bed[k]=[wood[k],0];let s=0;for(;s<1500&&!R.bankable(f);s+=.1)R.burnStep(f,.1,DRY);return s<1500?f:null},run=(f,air=DRY)=>{let s=0;for(;s<8e4&&(f.coal>8||R.flame(f)>.02);s+=.1){const b=f.bank,h=R.burnStep(f,.1,air);if(b)assert.equal(h,0)}return s};
assert.equal(settled({stick:3}),null,'a few sticks never make embers deep enough');
const NEW=40,OLD=400,A=[{stick:9},{stick:3,log:3}].map(w=>{const f=settled(w),at=(d,air)=>{const q=structuredClone(f);R.bank(q,d);const said=R.lasts(q),s=run(q,air);if(!air)assert(Math.abs(said/s-1)<.15,said+' '+s);return s};const r=[run(structuredClone(f)),at(NEW),at(OLD),at(OLD,POUR)];console.log(Object.entries(w).map(q=>q[1]+' '+q[0]).join(', ')+', once the embers are deep: '+m(r[0])+' left alone, covered '+m(r[1])+' new to it, '+m(r[2])+' well practised, '+m(r[3])+' in a downpour');return r.map(x=>x/r[0])});
for(const r of A){assert(r[1]>1.15,'always worth doing');assert(r[2]>r[1]*1.3);assert(r[3]<r[2]*.5)}assert(A[1][1]>A[0][1]*1.05,'logs hold better than sticks');
const emb=(k,d)=>{const f={bed:{},coal:300,hold:R.BANK.keep[k]};R.bank(f,d);return run(f)};assert(emb('knob',NEW)>emb('stick',NEW)*1.3&&emb('stick',NEW)>emb('twigs',NEW)*1.1);
const B=settled({stick:3,log:3});R.bank(B,NEW);assert(!R.bankable(B));for(let s=0;s<1500;s+=.1)R.burnStep(B,.1,DRY);assert(B.bank&&B.coal>=100);R.unbank(B);for(let s=0;s<20;s+=.1)R.burnStep(B,.1,DRY);assert(R.flame(B)>1,'flames again after 25 minutes under the ash');
console.log('Fires last as they should');
