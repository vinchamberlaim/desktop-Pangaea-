// Run with: node tools/test-forge.mjs
// Checks that a pot can be fired in an ordinary fire, that copper takes charcoal, clay walls and blown air, that charcoal is never got out of nothing, and where green stone lies.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),t=mkdtempSync(join(tmpdir(),'forge-')),V=readFileSync(join(home,'forge.js'),'utf8').match(/\?v=(\d+)/)[1];writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['forge.js','rules.js','grove.js','winter.js'])writeFileSync(join(t,f),readFileSync(join(home,f)));
const F=await import(pathToFileURL(join(t,'forge.js')).href),R=await import(pathToFileURL(join(t,'rules.js')).href+'?v='+V),{FORGE,KILN,degrees,bake,baked,greened}=F,AIR={rain:0,damp:.1,wind:.1};
assert.equal(FORGE.keep.length,R.GRATE.length);assert(!R.GRATE[KILN].stones&&!R.GRATE[KILN-1].stones,'a chimney is never built up into a kiln');
// a fire laid and lit, burnt for so long with somebody feeding it. Gives the hottest it got, and how long it stood at each of the heats that matter
function burnt(lay,grade,{feed={},every=20,blow=0,secs=240,inn=0}={}){const f={bed:{},coal:0,src:.9,srcT:12,food:[],in:inn,it:0};for(const k in lay)f.bed[k]=[lay[k],0];let top=0,at=0;const dt=.1;for(let s=0;s<secs;s+=dt){if(s>20&&s%every<dt)for(const k in feed)(f.bed[k]??=[0,0])[0]+=feed[k];f.pk=blow&&s>20?1:0;R.burnStep(f,dt*R.GRATE[grade].slow*(f.pk?FORGE.hard:1),AIR);const d=degrees(f,grade,f.pk);top=Math.max(top,d);if(s>25&&d>=1085)at+=dt;if(f.in&&bake(f,d,dt)){f.when=s;break}}return{f,top,at}}
const wood={tinder:1,twigs:3,stick:6},sticks={stick:2},coal={tinder:1,twigs:3,stick:3,charcoal:4},more={charcoal:2};
const show=(n,r)=>console.log(n.padEnd(38),Math.round(r.top)+' °C at most, '+Math.round(r.at)+' s hot enough for copper');
const camp=burnt(wood,0,{feed:sticks}),kiln=burnt(wood,KILN,{feed:sticks}),kilnBlown=burnt(wood,KILN,{feed:sticks,blow:1}),ring=burnt(coal,1,{feed:more,blow:1}),hearth=burnt(coal,2,{feed:more,blow:1}),still=burnt(coal,KILN,{feed:more}),forge=burnt(coal,KILN,{feed:more,blow:1});
show('sticks on open ground',camp);show('sticks in a kiln',kiln);show('sticks in a kiln, blown',kilnBlown);show('charcoal in a ring of stones, blown',ring);show('charcoal on a hearth, blown',hearth);show('charcoal in a kiln',still);show('charcoal in a kiln, blown',forge);
assert(camp.top>620&&camp.top<800);assert(kiln.top>camp.top+80&&kiln.top<1000);for(const r of[camp,kiln,kilnBlown,ring,still])assert(r.at<FORGE.secs[FORGE.ore]/2,'not hot enough for copper');assert(forge.at>90);
// a pot is fired in a campfire that is kept up, sooner in a kiln, and never in a few embers
{const a=burnt(wood,0,{feed:sticks,inn:FORGE.pot}),b=burnt(wood,KILN,{feed:sticks,inn:FORGE.pot});assert(baked(a.f)&&baked(b.f));assert(b.f.when<=a.f.when);console.log('a pot is fired after '+Math.round(a.f.when)+' s in a campfire, '+Math.round(b.f.when)+' s in a kiln');const c=burnt({},0,{inn:FORGE.pot});assert(!baked(c.f))}
// copper comes only out of the one that is hot enough, and it uses up a fair load of charcoal
{const a=burnt(coal,KILN,{feed:more,blow:1,inn:FORGE.ore});assert(baked(a.f));assert(!baked(burnt(wood,KILN,{feed:sticks,blow:1,inn:FORGE.ore}).f));console.log('copper after '+Math.round(a.f.when)+' s')}
// what bursts, and the bare stone, are gone once they have had their time. The flames over green stone are green, and over clay never
{const f={in:FORGE.bad,it:0};let r='';for(let i=0;i<400&&!r;i++)r=bake(f,700,.1);assert.equal(r,'burst');assert.equal(f.in,0);assert.equal(bake(f,700,.1),'');assert(greened({in:FORGE.stone,it:1},650)>.9);assert.equal(greened({in:FORGE.pot,it:1},650),0);assert.equal(greened({in:FORGE.stone,it:1},300),0)}
// under ash nothing gets hot
assert(degrees({bed:{log:[2,0]},coal:400,bank:3},KILN,1)<400);
// raked out of the embers and burnt again, charcoal never gives back more than it took
{const B=R.BURNS.charcoal;assert(B.secs*B.hot/1.6+B.glow<B.lump);const f={bed:{charcoal:[0,1]},coal:0};for(let s=0;s<200;s+=.1)R.burnStep(f,.1,AIR);assert.equal(f.coal,0)}
// green stone: in patches, on dry ground, never at the water, and the rest lies where it always did
{let green=0,n=0,cells=new Set;const dry=()=>({wood:.1,wet:0,bank:0,sea:0}),wet=()=>({wood:.1,wet:.9,bank:1,sea:0});for(let i=-200;i<200;i++)for(let j=-200;j<200;j++){const o=R.looseAt(i,j,dry);if(o){n++;if(o.k==='greenstone'){green++;cells.add(Math.floor(o.x/R.SEAM.size)+','+Math.floor(o.z/R.SEAM.size))}}assert.notEqual(R.looseAt(i,j,wet)?.k,'greenstone')}
  const area=(400*R.CELL/R.SEAM.size)**2;console.log('one stretch in '+(area/cells.size).toFixed(1)+' has green stone, '+(green/cells.size).toFixed(1)+' pieces in each');assert(area/cells.size>6&&area/cells.size<14);assert(green/cells.size>4)}
// every metal thing can be made once there is copper, and nothing of metal without it
for(const k of['copperspear','copperblade','copperhead']){const r=R.MAKE.find(r=>r.k===k);assert(r.need.copper>0&&r.fire);assert(!R.lacking(r,{copper:2,stick:1,fibre:2,stone:1,knife:1,axe:1}));assert(R.lacking(r,{stick:9,fibre:9,stone:9,knife:1,axe:1}))}
assert.equal(R.edged('knife',{knife:1}),undefined||'');assert.equal(R.edged('knife',{copperblade:1}),'copperblade');assert(!R.edged('stone',{copperblade:1}));
console.log('Clay and copper go by the heat');
