// Fishing: node tools/test-fishing.mjs
// Runs fishing.js in a pretend world: water 1.5 m off in front of you, land behind, and fish where each check puts them.
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),d=mkdtempSync(join(tmpdir(),'fishing-'));writeFileSync(join(d,'package.json'),'{"type":"module"}');for(const f of['fishing.js','cast.js','rules.js','grove.js','winter.js'])writeFileSync(join(d,f),readFileSync(join(home,f)));
// the dice, so that a check can say how they fall. fishing.js picks Math.random up as it loads
const real=Math.random;let dice=[];Math.random=()=>dice.length?dice.shift():real();
const V=readFileSync(join(home,'fishing.js'),'utf8').match(/\?v=(\d+)/)[1],{FISHING:F,SPEARS,cuts,unseen,stocked,landing,meanBite,fishing}=await import(pathToFileURL(join(d,'fishing.js')).href),{THINGS,MAKE,KILOS,HOLD,FOODCAP,CRITTERS,SKILLS}=await import(pathToFileURL(join(d,'rules.js')).href+'?v='+V),{BIG}=await import(pathToFileURL(join(d,'cast.js')).href+'?v='+V);
const M=1/22,U=22;
// everything you fish with exists, weighs something, and each recipe can be made from things that are in the game
for(const k of['cord','gorge','hook','line','rod','net','fishtrap','leister']){assert(THINGS[k]&&KILOS[k]>0,k);const r=MAKE.find(m=>m.k===k);assert(r,k);for(const q in{...r.need,...r.have})assert(THINGS[q]&&THINGS[q].cap>=(r.need[q]||r.have[q]),k+' needs '+q);if(k!=='cord')assert(r.skill.fish>0)}
for(const k of[...SPEARS,'line','rod','net','fishtrap'])assert(HOLD.includes(k),k);assert(THINGS.stone.cap>=F.wall.stones&&THINGS.stick.cap>=F.weir.sticks);assert(SKILLS.fish.steps.length===3&&CRITTERS.Rhaetavicula);
// bigger fish, more meat. Rivers and the sea hold their own kinds
assert([.2,.5,1,3].map(cuts).join()==='1,2,3,5');for(let i=0;i<=20;i++)for(const s of[0,1]){const r=BIG.find(r=>r[0]===unseen(s,F.trap.size,i/20));assert(r[1]==='fish'&&(r[3]==='W')===!!s&&r[2]<=.5,r[0])}
assert(stocked(0)===F.least&&stocked(1e9)===1);assert(landing('rod',.3,1)>landing('line',.3,1)&&landing('line',.9,0)<landing('line',.3,0));assert(meanBite('line',{dim:1})<meanBite('line',{})&&meanBite('rod',{})<meanBite('line',{}));

class Obj{constructor(){this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z}};this.rotation={set(){}}}add(){}remove(){}rotateX(){}}
class Attr{setXYZ(){}}const T={Mesh:Obj,Line:class extends Obj{constructor(g){super();this.geometry=g}},BufferGeometry:class{constructor(){this.attributes={position:new Attr}}setAttribute(){return this}dispose(){}},BufferAttribute:Attr,LineBasicMaterial:class{}};
// the ground slopes down along +x: yours at x=0, the water's edge at 1.5 m. tide lifts it
function rig(o={}){const e={x:o.x||0,y:0,z:0,yaw:-Math.PI/2,st:'walk'},D={t:1e4,food:[],bag:{},held:'',traps:[],taken:{},killed:{},baited:0},w={e,D,L:[],got:[],tide:0,hits:[],salt:!!o.salt,made:[],still:5,lv:1,flame:0,night:0};
  const hw=x=>(1.5*M-x)*.12-w.tide,use=(k,n=1)=>{if((D.bag[k]=(D.bag[k]||0)-n)<=0){delete D.bag[k];if(D.held===k)D.held=''}};w.hw=hw;
  w.F=fishing({T,ht:x=>(1.5*M-x)*.12,hw,wl:()=>w.tide,wor:new Obj,mat:0,me:()=>e,data:()=>D,level:()=>w.lv,practise(){},beasts:w.L,nearL:()=>w.L,look:()=>({x:1,z:0}),iced:()=>w.ice||false,pitAt:()=>null,salt:()=>w.salt,slope:()=>.12,inside:()=>true,floods:()=>true,luck:()=>.1,night:()=>w.night,dim:()=>0,
    take:()=>true,mine:()=>true,tends:()=>true,learn(){},spook(){},carried:b=>{b.gone=1;w.L.splice(w.L.indexOf(b),1)},away(){},spotted(){},disturb(){},ripple(){},sound(){},snd(){},wash(){},hit:(b,k)=>{w.hits.push(k);b.dead=true;b.meat=1},mesh:()=>new Obj,shape:()=>0,show:()=>new Obj,hide(){},drop:k=>w.made.push(k),buzz(){w.buzz=1},
    act:(t,s,h,f)=>f(),got:t=>w.got.push(t),give:(k,n=1)=>{const a=Math.min(n,THINGS[k].cap-(D.bag[k]||0));if(a>0)D.bag[k]=(D.bag[k]||0)+a;return a},use,kit:()=>D.bag,room:k=>(D.bag[k]||0)<THINGS[k].cap,reachOf:k=>THINGS[k].reach,takeFood:p=>D.food.length<FOODCAP&&!!D.food.push(p),foodRoom:()=>FOODCAP-D.food.length,emptied(){},age:(p,s)=>{p.f-=s/480},isBug:p=>p.diet==='bug',isNut:p=>p.from==='nut',diet:()=>'any',eatsOf:()=>'fish',hands:()=>2,flaming:()=>w.flame,still:()=>w.still,hunted:()=>false,touch(){},save(){},jab(){w.jab=1}});
  w.fish=(m,L=.3,z=0)=>{const id=BIG.filter(r=>r[1]==='fish').sort((a,b)=>Math.abs(a[2]-L)-Math.abs(b[2]-L))[0][0],b={id,row:BIG.find(r=>r[0]===id),P:{fishy:true},x:e.x+m*M,z:z*M,q:[],size:.01};w.L.push(b);return b};
  w.names=()=>w.F.options(e).map(q=>q.n);w.pick=n=>{const q=w.F.options(e).find(q=>q.n===n);assert(q,n+' is not among '+w.names());q.f()};w.run=(s,dt=.25)=>{for(let i=0;i<s/dt;i++){D.t+=dt;w.F.step(dt,e);w.F.world(dt)}};w.give=(k,n=1)=>{D.bag[k]=n;D.held=k};return w}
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
for(const k of['spear','leister']){const w=rig({x:2.5*M});w.lv=3;w.give(k);const b=w.fish(5,.6);dice=[0,0];assert(w.F.use(k,w.e));dice=[];assert(!w.D.bag[k]);w.run(2,.05);assert.deepEqual(w.hits,[k]);const o=w.D.traps[0];assert(o.k===3&&o.food.length===cuts(b.row[2]));w.e.x=o.x;w.e.z=o.z;w.run(.5);assert(w.D.bag[k]===1&&w.D.held===k&&!w.D.traps.length&&w.D.food.length===cuts(b.row[2]))}
{const hit=k=>{let n=0;for(let i=0;i<400;i++){const w=rig({x:2.5*M});w.lv=0;w.give(k);w.fish(6);w.F.use(k,w.e);w.run(1.5,.1);n+=w.hits.length}return n/400},a=hit('spear'),b=hit('leister');console.log('A beginner hits a still fish 6 m off '+Math.round(a*100)+'% of the time, and '+Math.round(b*100)+'% with prongs');assert(b>a+.05&&a>.2&&a<.95)}
// a line wants bait, bites, and gives up a fish only while something pulls. Walking off ends it
{const w=rig({x:1.2*M});w.give('line');w.F.use('line',w.e);assert(!w.F.out);bait(w);w.F.use('line',w.e);assert(w.F.out&&!w.D.food.length);assert.deepEqual(w.names(),['Pull the line in']);w.F.use('line',w.e);assert(!w.F.out&&w.D.baited>0,'the bait is still on it');
  w.F.use('line',w.e);let t=0;while(!(w.F.cast.bite>0)&&t++<4000)w.run(.25);assert(w.buzz);dice=[.5,0];w.pick('Something’s pulling. Pull it in');dice=[];assert(w.D.food.length>=1);bait(w);w.F.use('line',w.e);w.e.x-=20*M;w.run(.5);assert(!w.F.out)}
// a line left out, a basket, a pool and stakes
{const w=rig({x:1.2*M});w.give('line');w.D.bag.stone=1;bait(w);w.pick('Tie it to a stone and leave it in');const o=w.D.traps[0];assert(o.k===1&&o.n>0&&!w.D.bag.line&&!w.D.bag.stone);w.run(1500,1);assert.equal(o.food.length,1);w.F.at(o)[0].f();assert(w.D.bag.line===1&&!w.D.traps.length&&w.D.food.length)}
{const w=rig({x:3*M});w.give('fishtrap');w.D.bag.stone=1;w.pick('Sink it with a stone in it');const o=w.D.traps[0];bait(w);w.F.at(o).find(q=>/bait/.test(q.n)).f();assert(o.n>0);w.run(4000,1);assert(o.food.length>=2&&o.food.length<=F.trap.holds&&o.food.every(p=>p.f===1),'alive, so fresh');w.F.at(o)[0].f();assert(!o.food.length||w.D.food.length>=FOODCAP-4);o.food.length=0;w.F.at(o).find(q=>/Lift/.test(q.n)).f();assert(w.D.bag.fishtrap===1&&!w.D.traps.length)}
{const w=rig({x:0});w.lv=0;w.give('stick',12);assert(!w.names().some(n=>/pool/.test(n)));w.lv=1;w.pick('Dig a pool into the bank');const o=w.D.traps[0];assert(o.k===4&&w.hw(o.x)>0,'on dry land');assert(Math.sin(o.a)>.5,'opening on the water');w.run(5000,1);assert(o.food.length>0&&o.food.length<=F.pool.holds&&o.food.every(p=>p.f===1));o.food.length=0;w.F.at(o).find(q=>q.n==='Fill the pool in').f();assert(!w.D.traps.length)}
{const w=rig({x:2.5*M});w.give('stick',12);w.pick('Push stakes in across the water');const o=w.D.traps[0];assert(o.k===5&&w.D.bag.stick===2);w.run(3000,1);assert(o.food.length>0);o.food.length=0;w.F.at(o).find(q=>/stakes out/.test(q.n)).f();assert(w.D.bag.stick===12)}
// stakes send more into a basket near by
{const n=steer=>{let s=0;for(let i=0;i<400;i++){const w=rig({x:2*M});if(steer)w.D.traps.push({x:3.5*M,z:2*M,a:0,k:5,food:[]});const o={x:3*M,z:0,a:0,k:0,n:0,food:[]};w.D.traps.push(o);w.run(300,1);s+=o.food.length}return s},a=n(0),b=n(1);assert(b>a*1.15,a+' and '+b)}
// the tide: over the wall or the pool, then out again, and it leaves some behind
for(const[name,k,x]of[['Pile the stones in a curve',2,1.2],['Dig a pool into the bank',4,0]]){const w=rig({x:x*M,salt:1});w.give(k===2?'stone':'stick',14);w.pick(name);const o=w.D.traps[0];assert.equal(o.k,k);w.run(30,1);assert(!o.food.length);let n=0;for(let i=0;i<60;i++){w.tide=.05;w.run(5,1);assert(o.h);w.tide=-.01;w.run(3,1);n+=o.food.length;o.food.length=0}assert(n>20,name+' '+n)}
// nothing under the ice, by hand or thrown
{const w=rig({x:2.5*M});w.ice=true;w.give('spear');w.fish(5);assert(!w.F.use('spear',w.e));w.D.held='';assert(!w.names().includes('Grab the fish'))}
// something hungry helps itself, and not while you stand there
{const w=rig({x:-20*M});const o={x:2*M,z:0,a:0,k:0,n:0,food:[{from:'Semionotus',diet:'any',f:1,c:0}]};w.D.traps.push(o);const b={id:'x',row:['x','q',1],P:{},near:1,dom:'land',hunger:.9,q:[],x:.3,z:0,size:.02,ok:()=>true};w.L.push(b);w.run(900,1);assert(b.q[1]?.robs===o,'comes for it');b.q.shift();b.pose=b.q[0].pose;w.run(4,.5);assert(!o.food.length||b.hunger<.9)}
// a light at night brings them, not by day
{const w=rig({x:2*M}),b=w.fish(5);w.give('torch');w.flame=1;assert.equal(w.F.lure(b),null);w.night=1;assert(w.F.lure(b).x<b.x);w.D.bag.spear=1;w.L.length=0;w.fish(1);w.pick('Jab at the fish');assert(w.jab)}
// a full bag never eats a catch
{const w=rig({x:2.5*M});for(let i=0;i<FOODCAP;i++)bait(w);const o={x:3*M,z:0,a:0,k:0,n:0,food:[{from:'Semionotus',diet:'any',f:1,c:0}]};w.D.traps.push(o);w.F.at(o)[0].f();assert.equal(o.food.length,1)}
console.log('Fishing: all good');
