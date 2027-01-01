// Fishing: node tools/test-fishing.mjs
// Runs fishing.js in a pretend world: water 1.5 m off in front of you, land behind, and fish where each check puts them.
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),d=mkdtempSync(join(tmpdir(),'fishing-'));writeFileSync(join(d,'package.json'),'{"type":"module"}');for(const f of['fishing.js','barbs.js','ways.js','cast.js','rules.js','grove.js','winter.js'])writeFileSync(join(d,f),readFileSync(join(home,f)));
// the dice, so that a check can say how they fall. fishing.js picks Math.random up as it loads
const real=Math.random;let dice=[];Math.random=()=>dice.length?dice.shift():real();
const V=readFileSync(join(home,'fishing.js'),'utf8').match(/\?v=(\d+)/)[1],{FISHING:F,SPEARS,cuts,unseen,stocked,landing,meanBite,rig:tackle,wear,fits,fishing}=await import(pathToFileURL(join(d,'fishing.js')).href),{THINGS,MAKE,KILOS,HOLD,FOODCAP,CRITTERS,SKILLS}=await import(pathToFileURL(join(d,'rules.js')).href+'?v='+V),{BIG}=await import(pathToFileURL(join(d,'cast.js')).href+'?v='+V);
const most=k=>k==='spear'?5:99;
const M=1/22,U=22;
// everything you fish with exists, weighs something, and each recipe can be made from things that are in the game
for(const k of['cord','gorge','line','rod','net','fishtrap','leister','harpoon','castnet','gillnet','noose','lure']){assert(THINGS[k]&&KILOS[k]>0,k);const r=MAKE.find(m=>m.k===k);assert(r,k);for(const q in{...r.need,...r.have})assert(THINGS[q]&&THINGS[q].cap>=(r.need[q]||r.have[q]),k+' needs '+q);if(k!=='cord')assert(r.skill.fish>0)}
for(const k of[...SPEARS,'line','rod','net','fishtrap'])assert(HOLD.includes(k),k);assert(THINGS.stone.cap>=F.wall.stones&&THINGS.stick.cap>=F.weir.sticks);assert(Object.keys(SKILLS.fish.learn).length===3&&CRITTERS.Rhaetavicula);
// bigger fish, more meat. Rivers and the sea hold their own kinds
assert([.2,.5,1,3].map(cuts).join()==='1,2,3,5');for(let i=0;i<=20;i++)for(const s of[0,1]){const r=BIG.find(r=>r[0]===unseen(s,F.trap.size,i/20));assert(r[1]==='fish'&&(r[3]==='W')===!!s&&r[2]<=.5,r[0])}
assert(stocked(0)===F.least&&stocked(1e9)===1);{const l=tackle('line'),r=tackle('rod');assert(landing(r,.3,1)>landing(l,.3,1)&&landing(l,.9,0)<landing(l,.3,0));assert(meanBite(l,{dim:1})<meanBite(l,{})&&meanBite(r,{})<meanBite(l,{}))}
// every step on every part changes something for the better, is one on from the last, and can be made
{const UP=MAKE.filter(r=>r.up),parts=[...new Set(UP.map(r=>r.up))];assert.deepEqual(parts.sort(),Object.keys(F.tackle).sort());assert.equal(new Set(UP.map(r=>r.n)).size,UP.length);
  for(const p of parts)for(let n=1;n<Object.values(F.tackle[p])[0].length;n++){assert(UP.some(r=>r.up===p&&r.to===n),p+n);assert(Object.values(F.tackle[p]).some(L=>L[n]!==L[n-1]),p+n+' does nothing')}
  for(const r of UP){for(const q in{...r.need,...r.have})assert(THINGS[q]?.cap>=(r.need[q]||r.have[q]),r.n);assert(r.for.every(k=>THINGS[k])&&r.do&&r.txt)}
  const a=tackle('rod',{}),b=tackle('rod',{float:2,weight:2,hook:3,cord:2,rod:2});assert(b.cast>a.cast+4&&b.window>a.window&&b.land>a.land&&b.size[1]>a.size[1]&&b.snap<a.snap&&b.mean<a.mean);assert(tackle('rod',{hook:1,w:.95}).land<tackle('rod',{hook:1,w:.3}).land-.1,'a blunt one holds less');
  assert(wear(0,.3)>wear(1,.3)&&wear(2,.3)>wear(3,.3)&&wear(1,1.2)>3*wear(1,.3),'better ones last, big fish wear them');
  // hooks: one step on at a time, a new one only when this one is nearly done, and any he knows when it's gone
  const h=n=>UP.find(r=>r.up==='hook'&&r.to===n),rod=k=>k==='rod';assert(!fits(h(2),{hook:0,best:{}},rod)&&fits(h(1),{hook:0,best:{}},rod)&&!fits(h(1),{hook:1,w:.2,best:{hook:1}},rod)&&fits(h(1),{hook:1,w:.9,best:{hook:1}},rod)&&fits(h(0),{hook:-1,best:{hook:2}},rod)&&fits(h(3),{hook:-1,best:{hook:2}},rod)&&!fits(h(1),{hook:0,best:{}},()=>false));
  const f=n=>UP.find(r=>r.up==='float'&&r.to===n);assert(fits(f(1),{},rod)&&!fits(f(2),{},rod)&&fits(f(2),{float:1},rod)&&!fits(f(1),{float:1},rod))}

class Obj{constructor(){this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;return this},addScaledVector(){return this}};this.rotation={set(){}};this.scale={setScalar(){}};this.quaternion={setFromUnitVectors(){}}}add(){}remove(){}rotateX(){}}
class Attr{setXYZ(){}}const T={Vector3:class{set(){return this}normalize(){return this}},Mesh:Obj,Line:class extends Obj{constructor(g){super();this.geometry=g}},BufferGeometry:class{constructor(){this.attributes={position:new Attr}}setAttribute(){return this}dispose(){}},BufferAttribute:Attr,LineBasicMaterial:class{}};
// the ground slopes down along +x: yours at x=0, the water's edge at 1.5 m. tide lifts it
function rig(o={}){const e={x:o.x||0,y:0,z:0,yaw:-Math.PI/2,st:'walk'},D={t:1e4,food:[],bag:{},held:'',traps:[],taken:{},killed:{},baited:0},w={e,D,L:[],got:[],tide:0,hits:[],salt:!!o.salt,made:[],laid:[],still:5,lv:1,flame:0,night:0};
  const hw=x=>(1.5*M-x)*.12-w.tide,use=(k,n=1)=>{if((D.bag[k]=(D.bag[k]||0)-n)<=0){delete D.bag[k];if(D.held===k)D.held=''}};w.hw=hw;
  w.F=fishing({T,ht:x=>(1.5*M-x)*.12,hw,wl:()=>w.tide,wor:new Obj,mat:0,me:()=>e,data:()=>D,level:()=>w.lv,practise(){},throwing:()=>w.tl||0,threwOne:n=>{w.threw=(w.threw||0)+n},barred:()=>!!w.wall,lay:p=>w.dry&&!!w.laid.push(p),beasts:w.L,nearL:()=>w.L,look:()=>({x:1,z:0}),iced:()=>w.ice||false,pitAt:()=>null,salt:()=>w.salt,slope:()=>.12,inside:()=>true,floods:()=>true,luck:()=>.1,night:()=>w.night,dim:()=>0,
    take:()=>true,mine:()=>true,tends:()=>true,learn(){},spook(){},carried:b=>{b.gone=1;w.L.splice(w.L.indexOf(b),1)},away(){},spotted(){},disturb(){},ripple(){},sound(){},snd(){},wash(){},hit:(b,k,how)=>{w.hits.push(k);w.how=how;b.dead=!w.tough;b.meat=1},mesh:()=>new Obj,shape:()=>0,show:()=>new Obj,hide(){},drop:k=>w.made.push(k),buzz(){w.buzz=1},
    now:()=>D.t,act:(t,s,h,f)=>f(),seekBait:(go,none)=>none(D.bag.lure?1:0),got:t=>w.got.push(t),give:(k,n=1)=>{const a=Math.min(n,most(k)-(D.bag[k]||0));if(a>0)D.bag[k]=(D.bag[k]||0)+a;return a},use,kit:()=>D.bag,room:k=>(D.bag[k]||0)<most(k),reachOf:k=>THINGS[k].reach,takeFood:p=>D.food.length<FOODCAP&&!!D.food.push(p),foodRoom:()=>FOODCAP-D.food.length,emptied(){},age:(p,s)=>{p.f-=s/480},isBug:p=>p.diet==='bug',isNut:p=>p.from==='nut',diet:()=>'any',eatsOf:()=>'fish',hands:()=>2,threw:k=>{if(k)D.held=k;w.next=k},flaming:()=>w.flame,still:()=>w.still,hunted:()=>false,touch(){},save(){},jab(){w.jab=1}});
  w.fish=(m,L=.3,z=0)=>{const id=BIG.filter(r=>r[1]==='fish').sort((a,b)=>Math.abs(a[2]-L)-Math.abs(b[2]-L))[0][0],b={id,row:BIG.find(r=>r[0]===id),P:{fishy:true},x:e.x+m*M,z:z*M,y:-.02,q:[],size:.01,v:0,yaw:0,ok:()=>true};w.L.push(b);return b};
  w.names=()=>w.F.options(e).map(q=>q.n);w.pick=n=>{const q=w.F.options(e).find(q=>q.n===n);assert(q,n+' is not among '+w.names());q.f()};w.run=(s,dt=.25)=>{for(let i=0;i<s/dt;i++){D.t+=dt;w.F.step(dt,e);w.F.world(dt)}};w.give=(k,n=1)=>{D.bag[k]=n;D.held=k};return w}
const rig_=g=>{const w=rig({x:1.2*M});w.give('line');w.D.gear={best:{},...g};return w};
const bait=w=>w.D.food.push({from:'Triops',diet:'bug',f:1,c:0});
// nothing in your hands, nothing learnt, and far from the water: nothing on offer
{const w=rig({x:-20*M});w.lv=0;assert.deepEqual(w.names(),[])}
// bare hands: only when one is close, and it can get away
{const w=rig({x:2.5*M});assert(!w.names().includes('Grab the fish'));const b=w.fish(.7);dice=[0];w.pick('Grab the fish');assert(b.gone&&w.D.food.length===1&&w.D.killed[b.id]===1);w.fish(.7);dice=[.999];w.pick('Grab the fish');assert.equal(w.D.food.length,1);dice=[]}
// a stone, the bank, and shells, which take time to come back
{const w=rig({x:2.5*M});w.give('stone');w.fish(.9);dice=[0];w.pick('Slam the stone down');dice=[];assert(w.D.food.length>=1)}
{const w=rig({x:2.6*M});const n=w.names();if(n.includes('Feel about for shells')){w.pick('Feel about for shells');assert.equal(w.D.food[0].from,'Antediplodon');assert(!w.names().includes('Feel about for shells'))}else assert.fail('no shells: '+n)}
// near enough to jab, the button jabs. Further off, the spear goes, stays there with the fish on it, and comes back when you walk up
{const w=rig({x:2.5*M});w.give('spear');w.fish(1);assert.equal(w.F.use('spear',w.e),false)}
for(const k of['spear','hardspear']){const w=rig({x:2.5*M});w.lv=3;w.give(k);const b=w.fish(5,.6);dice=[0,0];assert(w.F.use(k,w.e));dice=[];assert(!w.D.bag[k]);w.run(2,.05);assert.deepEqual(w.hits,[k]);const o=w.D.traps[0];assert(o.k===3&&o.food.length===cuts(b.row[2]));w.e.x=o.x;w.e.z=o.z;w.run(.5);assert(w.D.bag[k]===1&&w.D.held===k&&!w.D.traps.length&&w.D.food.length===cuts(b.row[2]))}
// a fish swimming across in front of you, at a metre a second: he throws ahead of it. Harder the further off it is, easier with practice
{const swims=(w,b,s)=>{for(let t=0;t<s;t+=.05){b.z-=Math.sin(b.yaw)*b.v*.05;b.x+=Math.cos(b.yaw)*b.v*.05;w.run(.05,.05)}},cross=(m,z=0)=>w=>{const b=w.fish(m,.3,z);b.v=1*M;b.yaw=Math.PI/2;return b};
  const hit=(m,lv,L=.3)=>{let n=0;for(let i=0;i<800;i++){const w=rig({x:2.5*M});w.tl=lv;w.give('spear');const b=w.fish(m,L);b.v=1*M;b.yaw=Math.PI/2;assert(w.F.use('spear',w.e));swims(w,b,1.6);n+=w.hits.length}return n/800};
  const [a,b,c]=[hit(3.5,0),hit(5,0),hit(8,0)],[big,small,far,bigger]=[hit(5,0,1.3),hit(5,10),hit(8,25),hit(5,10,1.3)],pc=q=>Math.round(q*100)+'%';console.log('Throws. A beginner hits a 30 cm fish '+[a,b,c].map(pc).join(', ')+' of the time at 3.5, 5 and 8 m, and a 1.3 m one at 5 m '+pc(big)+'. At level 10, 5 m: '+pc(small)+' and '+pc(bigger)+'. At level 25, a small one at 8 m: '+pc(far));
  assert(a>b&&b>c&&a<.6&&a>.25&&big>b+.25&&small>b+.1&&far>c+.15&&bigger>=big)}
{const swims=0,cross=(m,z=0)=>w=>{const b=w.fish(m,.3,z);b.v=1*M;b.yaw=Math.PI/2;return b};
  // up close, looking well to one side of it, and with it right at his feet
  const jab=(k,lv,m,z)=>{let n=0;for(let i=0;i<500;i++){const w=rig({x:2.5*M});w.lv=lv;w.give(k);const b=cross(m,z)(w),q=w.F.mark(w.e,k);assert(q,'no fish found');b.z-=b.v*w.F.lands;n+=!!w.F.struck(q,k)}return n/500};
  const p=jab('bonespear',0,1.5,.7),q=jab('leister',0,1.5,.7);console.log('Up close a beginner hits it '+Math.round(p*100)+'% of the time, and with prongs '+Math.round(q*100)+'%');assert(p>.8&&q>=p&&jab('spear',0,.2,0)>.8);
  const w=rig({x:2.5*M});assert(!w.F.mark(w.e,'spear'));w.fish(1,.3,-3);assert(!w.F.mark(w.e,'spear'),'not one behind his shoulder')}
// some spears are for throwing and some aren't. With one of those in his hand he throws a wooden one, if he has it, and keeps hold
for(const k of['bonespear','tuskspear','bigspear','leister']){const w=rig({x:2.5*M});w.give(k);w.fish(5);assert.equal(w.F.use(k,w.e),false,k);w.D.bag.spear=2;w.D.bag.hardspear=1;assert(w.F.use(k,w.e));assert(w.D.bag[k]===1&&w.D.held===k&&w.D.bag.spear===1&&w.D.bag.hardspear===1);w.run(2,.05);const o=w.D.traps[0];w.e.x=o.x;w.e.z=o.z;w.run(.5);assert(w.D.bag.spear===2&&w.D.held===k)}
{const w=rig({x:2.5*M});w.give('hardspear');w.D.bag.spear=2;w.fish(5);w.F.use('hardspear',w.e);assert.equal(w.D.held,'spear','the next one comes to hand')}
// barbs come to him from fishing, or from hunting on land, and only on the spears that stay in his hands
{const r=MAKE.find(r=>r.up==='barb'),w=rig();w.lv=0;w.give('bonespear');assert(!w.F.fit(r));w.lv=1;assert(w.F.fit(r));w.lv=0;w.D.killed={Coelophysis:3};assert(w.F.fit(r));w.D.killed={Ceratodus:9};assert(!w.F.fit(r));assert(!w.F.barbed('bonespear'));w.F.fitted(r);assert(w.F.barbed('bonespear')&&!w.F.barbed('spear')&&!w.F.barbed('leister')&&w.F.about('bonespear')==='barbed')}
// a line wants bait, bites, and gives up a fish only while something pulls. Walking off ends it
{const w=rig({x:1.2*M});w.give('line');w.F.use('line',w.e);assert(!w.F.out);assert(w.got.some(t=>/would do/.test(t)),'he says what would do for bait');bait(w);w.F.use('line',w.e);assert(w.F.out&&!w.D.food.length);assert.deepEqual(w.names(),['Pull the line in']);w.F.use('line',w.e);assert(!w.F.out&&w.D.baited>0,'the bait is still on it');
  w.F.use('line',w.e);let t=0;while(!(w.F.cast.bite>0)&&t++<4000)w.run(.25);assert(w.buzz);dice=[.5,0];w.pick('Pull! It’s biting');dice=[];assert(w.D.food.length>=1);bait(w);w.F.use('line',w.e);w.e.x-=20*M;w.run(.5);assert(!w.F.out)}
// a hook lasts so many fish, then it has gone, and the line is no use until there's another. Making do with the same one never leaves you with two
{const lasts=(hook,L)=>{const w=rig_({hook}),g=w.F.gear();let n=0;while(g.hook>=0&&n<200){w.D.baited=9;w.D.food.length=0;w.L.length=0;w.F.use('line',w.e);const c=w.F.cast,b=w.fish(0,L);b.x=c.x;b.z=c.z;c.bite=3;dice=[0];w.F.use('line',w.e);dice=[];n++}assert(!w.F.out);w.F.use('line',w.e);assert(!w.F.out,'no hook, no fishing');assert.match(w.got.at(-1),/no hook/);assert.match(w.F.about('line'),/no hook/);w.F.fitted({up:'hook',to:0});w.F.use('line',w.e);assert(w.F.out);return n};
  const n=[lasts(0,.3),lasts(1,.3),lasts(3,.3),lasts(1,.75)];console.log('Small fish on a splinter '+n[0]+', a bone hook '+n[1]+', a tusk hook '+n[2]+'. Bigger ones on a bone hook '+n[3]);assert(n[0]<n[1]&&n[1]<n[2]&&n[3]<n[1])}
// a snapped line takes the hook and the weight, and leaves the float
{const w=rig_({hook:2,weight:2,float:2,cord:1});w.D.baited=9;w.F.use('line',w.e);const c=w.F.cast,b=w.fish(0,.95);b.x=c.x;b.z=c.z;c.bite=3;dice=[.999,0];w.F.use('line',w.e);dice=[];assert(!w.D.bag.line);const g=w.F.gear();assert.deepEqual([g.hook,g.weight,g.cord,g.float],[0,0,0,2])}
// an old save with a rod in it had a bone hook
{const w=rig({x:1.2*M});w.give('rod');delete w.D.gear;assert.equal(w.F.gear().hook,1)}
// what's in the water can be built better, once, and holds more
{const w=rig({x:1.2*M});w.lv=2;for(const[k,q,n]of[[2,'stone',8],[4,'stone',6],[5,'fibre',8]]){const o={x:2*M,z:0,a:0,k,food:[]};w.D.traps.push(o);w.D.bag[q]=n;const f=()=>w.F.at(o).find(a=>/higher|Line the pool|Weave/.test(a.n));f().f();assert(o.u===1&&!w.D.bag[q]&&!f())}}
// a line left out, a basket, a pool and stakes
{const w=rig({x:1.2*M});w.give('line');w.D.bag.stone=1;bait(w);w.pick('Leave the line in');const o=w.D.traps[0];assert(o.k===1&&o.n>0&&!w.D.bag.line&&!w.D.bag.stone);w.run(1500,1);assert.equal(o.food.length,1);w.F.at(o)[0].f();assert(w.D.bag.line===1&&!w.D.traps.length&&w.D.food.length)}
{const w=rig({x:3*M});w.give('fishtrap');w.D.bag.stone=1;w.pick('Sink the trap');const o=w.D.traps[0];bait(w);w.F.at(o).find(q=>/bait/.test(q.n)).f();assert(o.n>0);w.run(4000,1);assert(o.food.length>=2&&o.food.length<=F.trap.holds&&o.food.every(p=>p.f===1),'alive, so fresh');w.F.at(o)[0].f();assert(!o.food.length||w.D.food.length>=FOODCAP-4);o.food.length=0;w.F.at(o).find(q=>/Lift/.test(q.n)).f();assert(w.D.bag.fishtrap===1&&!w.D.traps.length)}
{const w=rig({x:0});w.lv=0;w.give('stick',12);assert(!w.names().some(n=>/pool/.test(n)));w.lv=1;w.pick('Dig a fish pool');const o=w.D.traps[0];assert(o.k===4&&w.hw(o.x)>0,'on dry land');assert(Math.sin(o.a)>.5,'opening on the water');w.run(5000,1);assert(o.food.length>0&&o.food.length<=F.pool.holds&&o.food.every(p=>p.f===1));o.food.length=0;w.F.at(o).find(q=>q.n==='Fill the pool in').f();assert(!w.D.traps.length)}
{const w=rig({x:2.5*M});w.give('stick',12);w.pick('Push stakes in');const o=w.D.traps[0];assert(o.k===5&&w.D.bag.stick===2);w.run(3000,1);assert(o.food.length>0);o.food.length=0;w.F.at(o).find(q=>/stakes out/.test(q.n)).f();assert(w.D.bag.stick===12)}
// stakes send more into a basket near by
{const n=steer=>{let s=0;for(let i=0;i<400;i++){const w=rig({x:2*M});if(steer)w.D.traps.push({x:3.5*M,z:2*M,a:0,k:5,food:[]});const o={x:3*M,z:0,a:0,k:0,n:0,food:[]};w.D.traps.push(o);w.run(300,1);s+=o.food.length}return s},a=n(0),b=n(1);assert(b>a*1.15,a+' and '+b)}
// the tide: over the wall or the pool, then out again, and it leaves some behind
for(const[name,k,x]of[['Pile a tide wall',2,1.2],['Dig a fish pool',4,0]]){const w=rig({x:x*M,salt:1});w.give(k===2?'stone':'stick',14);w.pick(name);const o=w.D.traps[0];assert.equal(o.k,k);w.run(30,1);assert(!o.food.length);let n=0;for(let i=0;i<60;i++){w.tide=.05;w.run(5,1);assert(o.h);w.tide=-.01;w.run(3,1);n+=o.food.length;o.food.length=0}assert(n>20,name+' '+n)}
// something big that isn't a fish, on land or in the water: he throws at that too, a beginner does it little harm, and the spear comes back. Not through a wall, and not the last one with something after him
{const beast=(w,m)=>{const b={id:'Placerias',row:['Placerias','dicyno',3],P:{},dom:'land',x:w.e.x+m*M,z:0,y:0,q:[],size:3*M,v:0,yaw:0,ok:()=>true};w.L.push(b);return b};
  const w=rig({x:-20*M});w.tough=1;w.give('spear',2);const b=beast(w,6);dice=[0,0];assert(w.F.use('spear',w.e));dice=[];w.run(2,.05);assert(w.hits.length===1&&w.how.k<.5&&!w.D.traps[0].food.length);b.dead=1;w.e.x=w.D.traps[0].x;w.run(.5);assert(w.D.bag.spear===2&&w.threw===3);
  const v=rig({x:-20*M});v.tough=1;v.tl=30;v.give('spear',2);beast(v,6);dice=[0,0];v.F.use('spear',v.e);dice=[];v.run(2,.05);assert(v.how.k>.8,'more harm with skill');
  const u=rig({x:-20*M});u.give('spear',2);u.wall=1;beast(u,6);assert(!u.F.use('spear',u.e));u.wall=0;u.L[0].x=u.e.x+2*M;assert(!u.F.use('spear',u.e),'near enough to stab');u.L[0].x=u.e.x+6*M;u.L[0].mine={};u.D.bag.spear=1}
// a spear that came down in deep water stays there, however long you wait, and he picks it up with the fish when he swims up to it
{const w=rig({x:4*M});w.give('spear',2);w.F.lay('spear',14*M,0);const o=w.D.traps[0];for(let i=0;i<2;i++)o.food.push({from:'Chinlea',diet:'any',f:1,c:0});assert(-w.hw(14*M)*U>1.4);const x=o.x;w.run(20,.1);assert(w.D.traps[0]===o&&o.x===x&&w.D.bag.spear===2,'it stays put');w.e.x=12.5*M;w.run(.5);assert(!w.D.traps.length&&w.D.food.length===2&&w.D.bag.spear===3);assert(w.got.includes('+ Chinlea, 2 pieces'),w.got.join())}
// with no room for more food the spear still comes back. The fish stays on it until there is a bank to lay it on
{const w=rig({x:2.5*M});w.give('spear',1);while(w.D.food.length<FOODCAP)w.D.food.push({from:'Chinlea',diet:'any',f:1,c:0});w.F.lay('spear',3*M,0);w.D.traps[0].food.push({from:'Chinlea',diet:'any',f:1,c:0});w.run(1);assert(w.D.bag.spear===2&&!w.D.traps.length&&w.D.speared.length===1);w.dry=1;w.run(3);assert(!w.D.speared.length&&w.laid.length===1);
  const v=rig({x:2.5*M});v.give('spear',1);v.F.lay('spear',3*M,0);v.D.traps[0].food.push({from:'Chinlea',diet:'any',f:1,c:0});v.D.bag.spear=5;v.run(1);assert(v.D.food.length===1&&v.D.traps.length===1,'the fish, though he has all the spears he can carry')}
// nothing under the ice, by hand or thrown
{const w=rig({x:2.5*M});w.ice=true;w.give('spear');w.fish(5);assert(!w.F.use('spear',w.e));w.D.held='';assert(!w.names().includes('Grab the fish'))}
// something hungry helps itself, and not while you stand there
{const w=rig({x:-20*M});const o={x:2*M,z:0,a:0,k:0,n:0,food:[{from:'Semionotus',diet:'any',f:1,c:0}]};w.D.traps.push(o);const b={id:'x',row:['x','q',1],P:{},near:1,dom:'land',hunger:.9,q:[],x:.3,z:0,size:.02,ok:()=>true};w.L.push(b);w.run(900,1);assert(b.q[1]?.robs===o,'comes for it');b.q.shift();b.pose=b.q[0].pose;w.run(4,.5);assert(!o.food.length||b.hunger<.9)}
// a light at night brings them, not by day
{const w=rig({x:2*M}),b=w.fish(5);w.give('torch');w.flame=1;assert.equal(w.F.lure(b),null);w.night=1;assert(w.F.lure(b).x<b.x);w.D.bag.spear=1;w.L.length=0;w.fish(1);w.pick('Jab at the fish');assert(w.jab)}
// a full bag never eats a catch
{const w=rig({x:2.5*M});for(let i=0;i<FOODCAP;i++)bait(w);const o={x:3*M,z:0,a:0,k:0,n:0,food:[{from:'Semionotus',diet:'any',f:1,c:0}]};w.D.traps.push(o);w.F.at(o)[0].f();assert.equal(o.food.length,1)}
// the thrown net takes several small ones at once, not the big one, and comes back to his hand
{const w=rig({x:3*M});w.give('castnet');w.lv=3;for(const z of[-.5,0,.5])w.fish(3,.3,z);const big=w.fish(3,1.3,.2);w.F.use('castnet',w.e);assert(!w.D.bag.castnet);w.run(4,.05);assert(w.D.bag.castnet===1&&w.D.held==='castnet'&&w.D.food.length>=1&&!big.gone,'net');w.F.use('castnet',w.e);w.F.stop();assert(w.D.bag.castnet===1,'never lost in the air');const d=rig({x:-20*M});d.give('castnet');d.F.use('castnet',d.e);assert(d.D.bag.castnet===1&&/no open water/.test(d.got[0]))}
// a loop goes over a big one that is lying still, seldom over a scared one, and small ones slip through
{const n=(sc,L)=>{let k=0;for(let i=0;i<300;i++){const w=rig({x:3*M});w.give('noose');const b=w.fish(1.2,L);b.sc=sc?{}:null;w.F.use('noose',w.e);k+=!!b.gone}return k/300},a=n(0,1.3),b=n(1,1.3);assert(a>.5&&b<.3&&n(0,.2)===0,a+' '+b)}
// seeds in still water: they float up after a while, and then hands are enough. Not in the sea
{const w=rig({x:3*M});w.give('redseed',5);w.D.bag.stone=1;const b=w.fish(1.8,.9);w.pick('Crush them into the water');assert(w.D.bag.redseed===1);w.run(1,.1);assert(!w.F.ways.stunned(b));w.run(9,.1);assert(w.F.ways.stunned(b));w.D.held='';w.e.x=b.x-.8*M;w.pick('Grab the fish');assert(b.gone&&w.D.food.length===cuts(b.row[2]));const s=rig({x:3*M,salt:1});s.give('redseed',5);s.D.bag.stone=1;assert(!s.names().includes('Crush them into the water'))}
// bait thrown in, and a heap of sticks, draw them. The bait doesn't last
{const w=rig({x:1.2*M});bait(w);w.D.held='food';const b=w.fish(6);assert.equal(w.F.lure(b),null);w.pick('Throw some bait in');assert(!w.D.food.length&&w.F.lure(b).x<b.x);w.run(60,.5);assert.equal(w.F.lure(b),null);w.D.traps.push({x:8*M,z:0,a:0,k:7,food:[]});assert.equal(w.F.lure(b),w.D.traps[0]);assert.equal(w.F.lure(w.fish(6,1.5)),null)}
// a lure only takes a fish that is there to see it, needs no bait, and a lost one takes no hook with it
{const w=rig({x:1.2*M});w.give('lure');w.F.use('lure',w.e);assert(!w.F.out&&/no line/.test(w.got[0]));w.D.bag.line=1;w.F.use('lure',w.e);assert(w.F.out);w.run(20,.1);assert(!w.F.out&&w.got.at(-1)==='Nothing took it');w.F.use('lure',w.e);const b=w.fish(0);b.x=w.F.cast.x;b.z=w.F.cast.z;dice=[];let t=0;for(;t<99&&!(w.F.cast.bite>0);t++){b.x=w.F.cast.x;dice=[0];w.run(.1,.1)}dice=[];assert(w.F.cast.bite>0&&w.F.gear().hook===0);dice=[0];w.F.use('lure',w.e);dice=[];assert(b.gone&&w.D.bag.lure===1&&w.D.food.length)}
// a net left standing: a fish driven into it is caught at once, one that is only passing seldom. A big one goes through it
{const n=sc=>{let k=0;for(let i=0;i<200;i++){const w=rig({x:3*M});w.D.traps.push({x:5*M,z:0,a:0,k:6,n:0,food:[]});const b=w.fish(2);b.sc=sc?{}:null;w.run(.8,.1);k+=w.D.traps[0].food.length}return k/200},a=n(1),b=n(0);assert(a>.75&&b<.3,a+' '+b);
  const w=rig({x:3*M});w.give('gillnet');w.D.bag.stick=2;w.pick('Stand the net up');const o=w.D.traps[0];assert(o.k===6&&!w.D.bag.stick&&!w.D.bag.gillnet);const B=w.fish(2,1.5);B.x=o.x;B.z=o.z;w.run(6,.1);assert(w.D.traps.length===1,'calm, it goes round');B.sc={};w.run(6,.1);assert(!w.D.traps.length&&/gone through/.test(w.got.at(-1)));
  const v=rig({x:3*M});v.give('gillnet');v.D.bag.stick=2;v.pick('Stand the net up');const q=v.D.traps[0];v.F.at(q)[0].f();assert(v.D.bag.gillnet===1&&v.D.bag.stick===2&&!v.D.traps.length)}
// a fence of sticks: each length goes on from the last, no fish crosses it, and a trap beside it does better, as does one a fish is driven into
{const w=rig({x:2*M});w.give('stick',12);w.pick('Fence the river');const o=w.D.traps[0];assert(o.k===8&&w.D.bag.stick===6);w.e.x=o.x+1.2*M;w.pick('Fence the river');const p=w.D.traps[1];assert(Math.abs(Math.abs(p.x-o.x)*U-2.4)<.1,'end to end');const b={x:o.x,z:.5*M};assert(w.F.fenced(b,o.x,-.5*M)&&w.F.fenced(b,p.x,-.5*M)&&!w.F.fenced(b,o.x,.2*M)&&!w.F.fenced({x:o.x+20*M,z:.5*M},o.x+20*M,-.5*M));assert(w.F.ways.steers({x:o.x,z:0})>2);
  w.D.traps.push({x:o.x,z:2*M,a:0,k:0,n:0,food:[]});const f=w.fish(0);f.x=o.x+.2*M;f.z=2*M;f.sc={};w.run(6,.1);assert(f.gone&&w.D.traps[2].food[0].from===f.id)}
// a sleeping lungfish under dry mud, once, and only by fresh water
{const w=rig({x:0});w.give('stick');dice=[0,.1];w.pick('Dig at a small hole');dice=[];assert(w.D.food[0].from==='Ceratodus'&&!w.names().includes('Dig at a small hole'));const s=rig({x:0,salt:1});s.give('stick');assert(!s.names().includes('Dig at a small hole'))}
// the harpoon is thrown. Missed, he draws it in by its line. With floats tied on it lies where it fell
for(const buoy of[0,2]){const w=rig({x:2.5*M});w.give('harpoon');w.D.gear={best:{},buoy};w.tough=1;const b=w.fish(6,1.4);assert(w.F.use('harpoon',w.e));w.L.length=0;w.run(4,.05);assert.equal(w.D.bag.harpoon||0,buoy?0:1);assert.equal(w.D.traps.length,buoy?1:0)}
console.log('Fishing: all good');
