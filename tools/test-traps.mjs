// Run with: node tools/test-traps.mjs
// Checks what goes into each kind of trap and what doesn't, that a held animal stays held, and that nothing is caught or lost behind your back that shouldn't be.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),t=mkdtempSync(join(tmpdir(),'traps-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['traps.js','rules.js','grove.js','winter.js'])writeFileSync(join(t,f),readFileSync(join(home,f)));
const load=f=>import(pathToFileURL(join(t,f)).href),X=await load('traps.js'),R=await load('rules.js'),M=1/22,{TRAP}=X;
const many=(f,n=4000)=>{let k=0;for(let i=0;i<n;i++)k+=f()?1:0;return k/n};
// what weighs what does
assert.equal(X.looped(.05),'slip');assert.equal(X.looped(3),'hold');assert.equal(X.looped(30),'break');assert.equal(X.looped(400),'trample');
assert(many(()=>X.struck(1,0,1,Math.random())==='kill')>.9);assert(many(()=>X.struck(12,0,1,Math.random())==='kill')===0);assert(many(()=>X.struck(12,1,1,Math.random())==='kill')>.7);assert.equal(X.struck(300,1),'knock');assert.equal(X.struck(.01,0,0,.1),'steal');
assert.equal(X.lucky(1e6,0,1,1),0);assert(X.lucky(288,1,0,0)<X.lucky(288,3,0,0));assert(X.lucky(288,2,0,1)<.1,'a deadfall with nothing under it hardly ever catches');
// a pretend world: flat, with whatever animals we put in it
function world(at=[0,0]){const D={t:0,snares:[],walls:[],fires:[],baskets:[],beds:[],racks:[],piles:[],food:[],bag:{},held:'',killed:{},leg:0},beasts=[],OFF={x:at[0],z:at[1]},me={x:at[0],z:at[1],y:1,yaw:0},live=new Map,log=[];let now=0;
  const G={beasts,OFF,HUMANS:{Small:1,Big:1,Hunter:1},DEN:{near:[]},ht:(x,z)=>1-W.dug(x,z),hw:()=>1,slope:()=>0,solid:()=>0,inside:(x,z,r)=>Math.max(Math.abs(x-OFF.x),Math.abs(z-OFF.z))<r,mine:()=>true,tends:()=>true,take:()=>true,now:()=>now,me:()=>me,myName:()=>'me',nose:()=>.5,carry:()=>1,press(){},blocked(){},replant(){},call(b,t,l){log.push(t+l)},sound(){},learn(){}};
  const stub=()=>{const h={position:{set(){}},rotation:{},add(){}};return h},geo=()=>new Proxy(function(){},{get:(_,k)=>k==='r'||k==='g'||k==='b'?1:k==='count'?0:geo(),apply:()=>geo(),construct:()=>geo()});
  const w_={};const W=X.traps({G,T:geo(),wor:{add(){},remove(){}},mat:0,data:()=>D,live,show:(o,k)=>{const m=stub();m.k=k;live.set(o,m);return m},hide:o=>live.delete(o),rod:()=>geo(),lump:()=>geo(),paint:()=>geo(),fuse:()=>geo(),tuf:b=>({kg:b.kg,hp:b.kg*3+3,hide:1}),know:()=>1,grade:()=>1,soil:(x,z)=>({x,z,slope:0,wet:0,bank:0,dry:1,sea:0}),heaped:(k,n,at)=>{D.up||={};D.up[k]=(D.up[k]||0)+n;D.upAt=at(0)},threads:p=>p.from==='grub',starving:.25,spareFood:3,practise(){},got:t=>log.push(t),practiseClimb(){},dirty(){},stored:()=>W.full||0,unstore(){},restore(){},instore:o=>{o.kept=1},isDeck:w=>!!w.deck,offGround:w=>!!w.deck,deck:(x,z)=>D.walls.some(w=>w.deck&&Math.abs(w.x-x)*22<1.13&&Math.abs(w.z-z)*22<1.13),built:()=>false,boards(){},stand:(x,z)=>G.ht(x,z),recentre(){},harm(b,s){b.hp=(b.hp??1)-s;if(b.hp>0)return false;b.kill({id:'fall'});return true},wants:(b,p)=>b.P.diet==='meat'===!!p.from,reach:R.reach,age:R.age,act:(a,b,c,f)=>{f();return w_.d={T:b,t:b}},kit:()=>D.bag,use(k,n=1){D.bag[k]-=n},give:(k,n=1)=>D.bag[k]=(D.bag[k]||0)+n,spill:(k,x,z,n=1)=>log.push([k,n]),touch(){},greens:k=>k==='seed',nameOf:()=>'thing',bait:()=>0,staked:()=>log.push('staked'),nipped:()=>log.push('nipped')});
  const beast=(id,kg,len,x,z,o={})=>{const b={id,kg,size:len*M,speed:.1,v:.1,x,z,y:1,yaw:0,seed:1,grow:1,hunger:.8,dom:'land',P:{diet:'plant'},row:[id,'',len],q:[],near:true,ok:()=>true,bolt(){b.fled=1},kill(by){b.dead=1;b.by=by.id;b.meat=1;b.dt=0},...o};beasts.push(b);return b};
  const run=(s,dt=.1)=>{for(let i=0;i<s/dt;i++){now+=dt;D.t+=dt;W.step(dt);for(const b of beasts)if(b.trap&&!b.dead)W.hold(b,dt)}},trap=(k,x,z,o={})=>{W.place({k},Object.assign({x,z,a:.5}));const q=D.snares.at(-1);Object.assign(q,o);W.show(q);return q};
  return{w_,D,G,W,beast,run,trap,me,OFF,log,get now(){return now},skip(s){D.t+=s}}}
// a loop: the small one is held, stays where it is, and dies in the end. The big one walks on
{const w=world([.5,.5]),o=w.trap('snare',0,0),b=w.beast('Small',3,1,.002,0);w.run(60);while(!b.trap&&!b.dead&&!b.fled&&w.now<400){o.st=0;w.run(5)}assert(b.trap===o||b.dead||b.fled,'it is caught');assert(Math.hypot(b.x,b.z)<.05);
  JSON.stringify(w.D);const g=w.beast('Big',900,6,0,0);w.run(1);assert(!g.trap)}
{let dead=0,loose=0;for(let i=0;i<60;i++){const w=world([.5,.5]),o=w.trap('snare',0,0),b=w.beast('Small',3,1,0,0);w.W._.hold(b,o);w.run(300);if(b.dead){dead++;assert.equal(o.st,1)}else{loose++;assert.equal(o.st,3);assert(b.fled&&!b.trap)}}assert(dead>40&&loose<20,dead+' '+loose)}
// taken by a hunter while it hung there
{const w=world([.5,.5]),o=w.trap('snare',0,0),b=w.beast('Small',3,1,0,0);w.W._.hold(b,o);b.kill({id:'Hunter'});w.run(1);assert.equal(o.st,3);assert(!b.trap)}
// a deadfall draws only what eats what is under it
{const w=world([.5,.5]),o=w.trap('deadfall1',0,0,{food:[{k:'seed'}]}),b=w.beast('Small',3,1,.3,0),h=w.beast('Hunter',3,1,.2,0,{P:{diet:'meat'}});for(let i=0;i<400&&!b.q.length;i++)w.run(1);assert(b.q[0]?.trap===o);assert(!h.q.length);b.x=.01;w.run(.3);assert.equal(o.st,1);assert(b.dead||b.fled);assert.equal(o.food.length,0)}
// a pit: people go round the cover on foot but not at a run, small things cross it, a hunter goes through, and the ground is there again when it is filled in
{const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4,c:1});assert.equal(w.W.dug(0,0),0);assert(w.W.stops(.08,0,.04,0,false));assert(!w.W.stops(.08,0,.04,0,true));w.beast('Small',1,.5,0,0);w.run(1);assert.equal(o.c,1);
  const h=w.beast('Hunter',25,2.5,0,0,{P:{diet:'meat'},mine:{}});w.run(.3);assert.equal(o.c,0);assert(h.trap===o||h.dead);assert(!h.mine);assert(Math.abs(w.W.dug(0,0)-1.9*M)<1e-6);assert(w.W.stops(0,0,.06,0,true));assert(!w.W.stops(.04,0,.03,0,true));
  w.me.x=w.me.z=0;assert.equal(w.W.around(w.me)[0].n,'Climb out');w.W.around(w.me)[0].f();assert.equal(w.W.at(w.me.x,w.me.z),null);assert.equal(w.W.around(w.me).length,0);w.W.gone(o);assert.equal(w.W.dug(0,0),0)}
// a big one puts a leg down it. Bare, it is shaken off its hunt. On sharp sticks it is badly hurt
{const hurt=s=>{let n=0;for(let i=0;i<300;i++){const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4,c:1,s}),h=w.beast('Big',400,5,0,0,{P:{diet:'meat'},mine:{}});w.run(.3);assert(!h.trap&&!h.mine);assert(h.dead||h.lame>w.now);n+=1-(h.hp??1)}return n/300};const a=hurt(0),b=hurt(1);assert(b>a*1.35,a+' '+b);console.log('a 400 kg hunter loses '+(a*100).toFixed(0)+'% in a bare pit and '+(b*100).toFixed(0)+'% on sharp sticks')}
// you fall in too
{const w=world([0,0]);w.trap('pit',0,0,{g:4,c:1,s:1});w.run(.3);w.me.y=1-1.9*M;w.run(.3);assert(w.log.includes('staked'))}
// left alone: only with animals living by, only ones out of sight, and never in plain view
{const go=(far,n,near)=>many(()=>{const w=world([far,0]),o=w.trap('snare',0,0);for(let i=0;i<n;i++)w.beast('Small',3,1,near?far:-.5,0,{near:!!near,v:0});w.run(1);w.skip(600);w.run(4);return o.st>0},300);const a=go(2.4,3);console.log('two days away, three animals by it: '+(a*100).toFixed(0)+'% have caught something');assert(a>.4&&a<.95);assert.equal(go(2.4,0),0);assert.equal(go(1,3),0);assert.equal(go(2.4,3,1),0)}
// what a friend's phone says is put right or left out
{const w=world(),d={k:9,st:7,g:99,left:1e9,food:[]};w.W.sane(d,{kd:'Nobody',by:3});assert.deepEqual([d.k,d.st,d.g,d.kd,d.by],[3,3,4,undefined,undefined])}
// a cellar: a floor over a storage pit shuts it like logs do, he goes down and up through it, and only for him is it a hole. It goes on down to where he can stand up, and word of it from a friend keeps that
{const S=TRAP.store,C=TRAP.cellar,w=world([.5,.5]),o=w.trap('pitstore',0,0,{a:0,g:2});for(const x of[-1.1,1.1])for(const z of[-1.1,1.1])w.D.walls.push({x:x*M,z:z*M,a:0,deck:1});assert(w.W.upFloor(1.1*M,1.1*M)&&!w.W.roofed(o),'the floor is up while he digs');
  o.g=4;w.run(2);assert(w.W.roofed(o)&&!w.W.upFloor(1.1*M,1.1*M));assert.equal(w.W.dug(0,0),0);assert(w.W.lidded(0,0));w.me.x=w.me.z=0;w.W.descend(o);assert(w.W.below()&&Math.abs(w.W.dug(0,0)-S.goes*S.deep*M)<1e-9);
  const b=w.beast('Hunter',25,2.5,0,0,{P:{diet:'meat'},mine:{}});w.run(3);assert(!b.trap&&!b.dead&&w.W.under(b)===null,'it walks over him');
  o.w=2;o.g=C.goes;assert(w.W._.depth(o)*22>2);const d=JSON.parse(JSON.stringify(o));assert(w.W.sane(d,d));assert.equal(d.w,2);assert.equal(d.g,C.goes);const old={...JSON.parse(JSON.stringify(o)),id:1};o.id=1;old.w=1;old.g=4;w.W.sane(old,old);assert.equal(old.w,2);assert.equal(old.g,C.goes);
  assert(w.W.stops(0,0,.07,0,true));w.W.around(w.me)[0].f();assert(!w.W.below());assert.equal(w.W.dug(0,0),0);w.D.walls.length=0;w.run(3);assert(!w.W.roofed(o)&&w.W.dug(0,0)>0,'with the floor gone it is a hole')}
// a storage pit: wider than a trap, dug by the same rules, and once it is dug it is a store. Nobody walks into it by mistake. With logs over it, it is ground again for everybody
{const S=TRAP.store,w=world([.5,.5]),o=w.trap('pitstore',0,0);assert(o.w&&!o.b&&o.g===TRAP.dig.first);w.run(3);assert(!o.kept);o.g=4;w.W.show(o);w.run(3);assert(o.kept);
  const wide=u=>w.W.dug(u*Math.cos(.5)*M,-u*Math.sin(.5)*M);assert(wide(1.45)>0&&!wide(1.55));assert(Math.abs(wide(0)-1.4*M)<1e-6);
  assert(w.W.stops(.12,0,.05,0,false)&&!w.W.stops(.12,0,.05,0,true));const n=w.W.options(o).map(q=>q.n);assert(n.includes('Fill it in')&&!n.some(q=>/sharp|fern|sticks/.test(q)),n.join());w.W.full=1;assert(!w.W.options(o).some(q=>q.n==='Fill it in'));
  w.D.bag.log=6;w.me.x=.1;w.W.options(o).find(q=>/^Lay split/.test(q.n)).f();assert(o.b&&!w.D.bag.log);assert.equal(w.W.dug(0,0),0);assert(!w.W.stops(.12,0,.05,0,false));
  const b=w.beast('Hunter',25,2.5,0,0,{P:{diet:'meat'},mine:{}});w.run(1);assert(!b.trap&&!b.down);o.b=0;w.W.show(o);w.run(1);assert(b.trap===o||b.dead,'open, it falls in');
  const d={k:2,w:5,b:3,c:1,s:1,g:4,food:[]};w.W.sane(d,{});assert.deepEqual([d.w,d.b,d.c,d.s],[1,1,0,0]);assert(S.work>1)}
// digging: slow with a stick, quicker with a bone to scoop with, hard ground slower but less so with an axe
{const T=(h,o)=>[0,1,2,3].reduce((s,g)=>s+X.goSecs(h,g+.5,o),0);assert(T(.4,{})>600&&T(.4,{})<900,'ten to fifteen minutes');assert(T(.4,{bone:1})<T(.4,{})*.8);assert(T(1,{})>T(0,{})*1.5);assert(T(1,{axe:1})<T(1,{})*.8)}
// Every scoop is something. The same hole gives the same weight however it is dug, clay comes up by the water and stone on a slope, more of it further down, and it takes the earth to fill the hole again
{const {inGround,KILOS,SOIL}=R,dry={x:5,z:5,slope:.3,wet:0,bank:0,dry:1,sea:0},by={...dry,slope:0,wet:1,bank:1,dry:0},sum=w=>Object.values(w).reduce((a,n)=>a+n,0);
  for(const at of[dry,by])for(const d of[0,.5,1]){const w=inGround(at,d);assert(Math.abs(sum(w)-1)<1e-9&&w.earth>=.149,JSON.stringify(w))}
  assert(inGround(dry,.5).stone>inGround(by,.5).stone);assert(inGround(by,.5).clay>inGround(dry,.5).clay*3);assert(inGround(dry,1).stone>inGround(dry,0).stone);
  const go=(k,bag)=>{const w=world([.5,.5]),o=w.trap(k,0,0);w.me.x=.02;w.me.air=1;w.D.bag={stick:50,...bag};let n=0;const gets=[];while(o.g<4&&n++<60){w.D.worn=0;w.W.dig(o);const d=w.w_.d;for(let i=0;i<4e4&&!d.each(.1);i++){w.me.air=1;gets.push(sum(w.D.up||{}))}}assert.equal(o.g,4);return{w,o,kg:Object.entries(w.D.up).reduce((a,[q,n])=>a+n*KILOS[q],0)}};
  const a=go('pit',{}),b=go('pit',{bone:1}),c=go('pitstore',{bone:1}),t=go('trench',{});for(const[q,work]of[[a,1],[b,1],[c,TRAP.store.work],[t,TRAP.trench.work]]){const want=SOIL.kg*4*work;assert(q.kg>want*.9-15&&q.kg<=want,q.kg+' of '+want);assert(q.w.D.up.stone>0&&q.w.D.up.earth===q.o.e);assert(!q.w.W.at(...q.w.D.upAt),'it lies outside the hole')}
  console.log('a pit in dry ground gives',a.w.D.up);
  const fill=()=>a.w.W.options(a.o).find(q=>q.n==='Fill it in').f();a.w.me.x=.1;fill();assert(a.w.D.snares.includes(a.o)&&a.w.log.some(t=>/enough earth/.test(t)));a.w.D.bag.earth=a.o.e;fill();assert(!a.w.D.snares.includes(a.o));assert.equal(a.w.D.bag.earth,0)}
// two at the same hole: it never gets shallower, and nonsense about it is put right
{const w=world(),o=w.trap('pit',0,0,{g:1.5,id:'aaaaaaaa'}),d={id:'aaaaaaaa',k:2,g:1.2,l:3,f:9,c:1,food:[]};w.W.sane(d,{});assert.equal(d.g,1.5);assert.deepEqual([d.c,d.l,d.f],[0,0,0])}
// a cover goes on a bit at a time, with whatever there is
{const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4,s:1}),pick=()=>w.W.options(o).find(q=>q.auto),B=w.D.bag;w.me.x=.1;assert(!pick());B.stick=3;pick().f();assert.equal(o.l,3);assert.equal(o.c,0);B.stick=5;pick().f();assert.equal(o.l,4);assert.equal(B.stick,4);assert(!pick());B.fibre=2;pick().f();assert.equal(o.f,2);B.fibre=2;pick().f();assert.equal(o.c,1);assert(!pick())}
// bait on a covered pit draws what eats it, which goes through. Something light has the bait and leaves the cover whole
{const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4,c:1});w.D.food=[{from:'Small',f:1,c:0}];w.me.x=.1;w.W.options(o).find(q=>/on it$/.test(q.n)).f();assert.equal(o.food.length,1);assert.equal(w.D.food.length,0);assert(!w.W.options(o).some(q=>/on it$/.test(q.n)))}
// he baits a deadfall with a bug by himself, however little else he has, unless he is starving, and keeps his meat
{const w=world([.5,.5]),o=w.trap('deadfall0',0,0,{}),pick=()=>w.W.options(o).find(q=>/under it$/.test(q.n)&&q.auto);w.me.x=.1;w.D.belly=.6;w.D.food=[{from:'Small',f:1,c:0}];assert(!pick());w.D.food.push({from:'grub',f:1,c:0});pick().f();assert.equal(o.food[0].from,'grub');assert.equal(w.D.food.length,1);o.food=[];w.D.food=[{from:'grub',f:1,c:0}];w.D.belly=.1;assert(!pick())}
{const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4,c:1,food:[{k:'seed'}]}),b=w.beast('Small',40,2,.3,0);for(let i=0;i<400&&!b.q.length;i++)w.run(1);assert(b.q[0]?.trap===o);b.x=0;w.run(.3);assert.equal(o.c,0);assert.equal(o.food.length,0);assert(b.trap===o||b.dead)}
{const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4,c:1,food:[{k:'seed'}]}),b=w.beast('Small',2,.6,0,0);b.q=[{pose:'eat',t:3,trap:o}];w.run(.3);assert.equal(o.c,1);assert.equal(o.food.length,0)}
// a trench: narrow, quicker to dig than a pit, joined end to end, and you can walk along it but not up its sides
{const w=world([0,0]),a=w.W.along(.1,.1,.3);assert.equal(a.x,.1);const o=w.trap('trench',0,0,{g:4,a:0}),L=1.5*M;assert(Math.abs(w.W.dug(0,L)-1.2*M)<1e-6);assert.equal(w.W.dug(.5*M,0),0);
  const n=w.W.along(.3*M,3.1*M,0);assert(Math.hypot(n.x+Math.sin(n.a)*L,n.z+Math.cos(n.a)*L)>0);const ends=[-1,1].map(e=>Math.hypot(n.x+e*Math.sin(n.a)*L,n.z+e*Math.cos(n.a)*L-L));assert(Math.min(...ends)<1e-6,'it starts where the last one ends');
  assert(w.W.fits('trench',n.x,n.z,n.a));assert(!w.W.fits('trench',0,0,0));w.trap('trench',n.x,n.z,{g:4,a:n.a});
  assert(w.W.stops(1*M,0,.4*M,0,false),'nobody walks into it');assert(!w.W.stops(1*M,0,.4*M,0,true));assert(w.W.stops(0,0,.4*M,0,true));for(let v=0;v<2.6;v+=.2)assert(!w.W.stops(0,v*M,0,(v+.2)*M,true),'along it '+v);
  o.b=1;assert.equal(w.W.dug(0,0),0);assert(!w.W.stops(1*M,0,.4*M,0,false),'over the logs');assert(w.W.dug(0,1*M)>0)}
// what each size of animal does at a trench
{const go=(len,kg,o,b=0)=>{const w=world([.5,.5]),t=w.trap('trench',0,0,{g:4,a:0,b}),h=w.beast('Big',kg,len,.2*M,0,{P:{diet:'meat'},...o});w.run(.3);return{w,t,h}};
  let r=go(1.8,40,{mine:{}});assert(r.h.trap===r.t||r.h.dead);r.w.run(200);assert(r.h.dead||!r.h.trap&&r.t.st===0,'it gets out again');
  r=go(1.8,40,{});assert(!r.h.trap);assert.equal(r.w.W.at(r.h.x,r.h.z),null);r=go(7,2000,{mine:{}});assert(!r.h.trap&&r.h.mine);r=go(1.8,40,{mine:{}},1);assert(!r.h.trap&&r.h.mine,'logs carry it too');
  let turned=0;for(let i=0;i<200;i++){r=go(4,300,{mine:{}});assert(!r.h.trap);turned+=r.h.mine?0:1}assert(turned>70&&turned<150,'turned '+turned)}
// a big one stands there with a leg down it, then limps off, and keeps away from that hole from then on, covered or not. It never sinks: under it is the ground as it was
{let n=0;for(let i=0;i<30;i++){const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4,c:1}),h=w.beast('Big',400,5,0,0,{P:{diet:'meat'},mine:{}});w.run(.3);if(h.dead)continue;n++;assert(h.down&&!h.fled);assert.equal(w.W.under(h),null);for(let t=0;t<50&&h.down;t++){w.W.hold(h,.1)}assert(h.fled&&!h.down);h.x=.2;h.mine={};o.c=1;assert(w.W.shy(h,0,0));const other=w.beast('Else',400,5,.2,0);assert(!w.W.shy(other,0,0),'covered, it looks like ground');o.c=0;assert(w.W.shy(other,0,0),'open, it is seen')}assert(n>20)}
// at a dead run it may not be seen, unless something is in it already. Nothing joins what is down there
{let miss=0;for(let i=0;i<200;i++){const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4}),h=w.beast('Run',40,2.5,.2,0,{mine:{}});miss+=w.W.shy(h,0,0)?0:1;const a=w.beast('In',40,2.5,0,0);w.W._.into(o,a);if(a.dead)continue;assert(w.W.shy(h,0,0));assert(Math.abs(w.W.under(a)(0,0)-(1-1.9*M))<1e-6);h.x=0;w.run(.3);assert(!h.trap);assert.equal(w.W.under(h),null)}assert(miss>60&&miss<140,'missed '+miss)}
// a catch is heard: loud at first, weaker as it tires, and told to you only if you are near enough to hear it. A big one carries further
{const go=d=>{const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4,c:1}),b=w.beast('Fell',40,2.5,0,0);w.me.x=d*M;w.W._.through(o,b);return{w,b}};let a=go(40);assert(a.w.log.includes('distress1'));assert(a.w.log.some(t=>/fallen in your pit/.test(t)),'told');a=go(400);assert(!a.w.log.some(t=>/your pit/.test(t)),'too far to hear');assert(X.bellows(8)>X.bellows(3)*1.8);
  for(let i=0;i<20;i++){a=go(40);if(!a.b.dead)break}a.w.log.length=0;a.w.run(40);const n=a.w.log.filter(t=>/^distress/.test(t)).length;assert(n>=5&&n<16,n+' cries');console.log('heard from '+[1,3,4.5,8].map(l=>l+' m long: '+X.bellows(l).toFixed(0)+' m').join(', '))}
// one that a friend's phone runs: you are told as well, and once. Not about one that was there when you came
{const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4,c:1}),b=w.beast('Theirs',40,2.5,.3,0),n=()=>w.log.filter(t=>/your pit/.test(t)).length;w.G.mine=x=>x!==b;w.run(3);b.x=0;o.c=0;o.st=2;o.kd='Theirs';w.run(5);assert.equal(n(),1);
  o.st=0;b.x=.05;b.txt='Pulling its leg out of a hole';w.run(20);b.txt='Limping away from a hole';w.run(3);assert.equal(n(),2);
  const v=world([.5,.5]),q=v.trap('pit',0,0,{g:4,st:2,kd:'Theirs'}),c=v.beast('Theirs',40,2.5,0,0);v.G.mine=()=>false;v.run(5);assert(!v.log.some(t=>/your pit/.test(t)))}
// this phone takes over one with its leg down: it pulls it out here, once, and does not run on with it
{const w=world([.5,.5]),o=w.trap('pit',0,0,{g:4}),b=w.beast('Theirs',400,5,.05,0);b.txt='Pulling its leg out of a hole';w.run(.3);assert(b.down);for(let t=0;t<50&&b.down;t++)w.W.hold(b,.1);assert(b.fled&&!b.down);w.run(3);assert(!b.down)}
// taken apart, you have back what went into it
{const w=world([.5,.5]),o=w.trap('snare',0,0);w.W.options(o).find(q=>/down/.test(q.n)).f();assert.deepEqual(w.D.bag,{stick:1,cord:1});assert.equal(w.D.snares.length,0)}
// a loop on a bent sapling holds more, and what it lifts is out of reach of whatever hears it
assert.equal(X.looped(30,.5,1),'hold');assert.equal(X.looped(100,.5,1),'break');assert.equal(X.looped(400,.5,1),'trample');
{const go=(k,kg)=>{const w=world([.5,.5]),o=w.trap(k,0,0),b=w.beast('Small',kg,1,0,0),h=w.beast('Hunter',80,3,.5,0,{P:{diet:'meat'},v:0});w.W._.hold(b,o,1e6);let came=0,up=0;for(let i=0;i<400&&b.trap;i++){w.run(1);came|=h.q[0]?.hunt===b?1:0;up=Math.max(up,w.W.lift(b))}return{came,up,o}};
  let a=0,c=0,u=0;for(let i=0;i<20;i++){a+=go('snare',5).came;const r=go('snare1',5);c+=r.came;u+=r.up>0?1:0;assert.equal(r.o.g,1)}assert(a>15&&c===0&&u>15,a+' '+c+' '+u);assert.equal(go('snare1',30).up,0)}
// a swinging log needs no bait. It kills what a man could carry, sends a big one off lame, and lets small things go under the cord
{const go=(len,kg,o)=>{const w=world([.5,.5]),t=w.trap('deadfall2',0,0),h=w.beast('Big',kg,len,0,0,{P:{diet:'meat'},...o});for(let i=0;i<30&&!t.st&&!h.fled&&!h.dead;i++){h.x=h.z=0;w.run(5)}return{w,t,h}};
  let r=go(.6,3,{});assert.equal(r.t.st,0);r=go(1.8,30,{mine:{}});assert(r.h.dead);assert.equal(r.t.st,1);r=go(6,1500,{mine:{}});assert(!r.h.dead&&!r.h.mine&&r.h.lame>r.w.now);assert(r.h.hp<1);
  assert(!r.w.W.options(r.t).some(q=>/under it/.test(q.n)));r.w.me.x=.1;r.w.W.options(r.t).find(q=>/^Haul/.test(q.n)).f();assert.equal(r.t.st,0);
  r.w.me.x=r.w.me.z=0;r.w.beast;r.h.x=1;r.w.me.v=.04;r.w.run(1);assert.equal(r.t.st,0,'you step over the cord');r.w.me.v=.1;r.w.run(1);assert.equal(r.t.st,1);assert(r.w.log.includes('staked'));
  r.w.W.options(r.t).find(q=>/apart/.test(q.n)).f();assert.equal(r.w.D.bag.rope,1)}
{const w=world(),d={k:1,st:0,g:2,food:[]},e={k:0,st:0,g:2,food:[]};w.W.sane(d,{});w.W.sane(e,{});assert.deepEqual([d.g,e.g],[2,1])}
console.log('Traps catch what they should');
