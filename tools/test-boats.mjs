// Boats: node tools/test-boats.mjs
// Runs boats.js on a pretend lake with a sloping shore: building one, pushing it out, getting in, paddling, landing, tipping over, filling up, and two people in one.
import {mkdtempSync,writeFileSync,readFileSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),t=mkdtempSync(join(tmpdir(),'boats-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of readdirSync(home).filter(f=>f.endsWith('.js')))writeFileSync(join(t,f),readFileSync(join(home,f),'utf8').replace(/\?v=\d+/g,''));
const load=f=>import(pathToFileURL(join(t,f)).href),{BOATS,HULLS,AFLOAT,cargoKg,WATERS,boating,power,tipped,deepOf,seep,sealOf}=await load('boats.js'),R=await load('rules.js'),A=await load('aloud.js');
const M=1/22,U=22,{hypot,sin,cos,PI,abs}=Math;
const V=()=>({x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;return this}});
// dry land where x is below 0, and from there the bed falls away to the right, to 4 metres. land: another shore further out
function lake({wind=0,gust=0,wide=1e9,iced=()=>false}={}){const live=new Map,D={boats:[],bag:{},done:{},held:''},S={said:[],acts:[],t:0,crew:[],n:0,level:0,hands:2,flame:0,trees:[]},e={x:-.05,z:0,y:0,yaw:-PI/2,v:0,air:1,st:'walk'};
  const ht=x=>{const m=x*U,bed=m<0?-m*.12:-Math.min(4,m*.35);return(m>wide?Math.min(1.5,Math.max(bed,-4+(m-wide)*.6)):bed)/U},hw=x=>ht(x);
  const G={ht,hw,wl:()=>0,me:()=>e,data:()=>D,live,show:(o,k)=>{const m={position:V(),rotation:{...V(),order:''},scale:V(),userData:{},k};live.set(o,m);return m},hide:o=>live.delete(o),level:()=>S.level,building:()=>0,strong:()=>0,practise:(k,n)=>{S[k]=(S[k]||0)+n},practiseBuild(){},load:()=>5,kit:()=>D.bag,use:(k,n=1)=>{D.bag[k]-=n},give:k=>{D.bag[k]=(D.bag[k]||0)+1;return 1},spill(){},got:t=>S.said.push(t),act:(n,T,how,f)=>{S.acts.push(n);S.now=f},gest(){},wash(){},soak(){S.wet=1},myN:()=>S.n,crew:()=>S.crew,wind:()=>({x:1,z:0,v:wind}),gust:()=>gust,tends:()=>true,iced:(x,z)=>iced(x*U,z*U),inside:(x,z)=>abs(z)<3&&abs(x)<3,solid:(x,z,r)=>S.trees.find(q=>hypot(q.x-x,q.z-z)<q.r+r),slope:()=>.3,blocks:()=>false,ripple(){},splash(){},sound(){},time:()=>S.t,hands:()=>S.hands,flaming:()=>S.flame,busy:()=>false,still:()=>3,sound_legs:()=>true,touch(){},save(){}};
  const B=boating(G),me=e;
  // the stick, as life.js hands it over: my is forward
  const run=(secs,mx=0,my=0,each)=>{for(let i=0;i<secs*20;i++){const dt=.05;S.t+=dt;const n=Math.min(1,hypot(mx,my)),s=sin(e.yaw),c=cos(e.yaw),tx=mx*c-my*s,tz=-mx*s-my*c;
    if(e.boat)B.sail(dt,e,tx,tz,n,my);else{const p=.062*B.pace()*n/(n||1),x=e.x+tx*p*dt,z=e.z+tz*p*dt;if(!B.stops(e.x,e.z,x,z)){e.x=x;e.z=z}e.v=n*p;e.y=Math.max(ht(e.x),-.055)}
    B.step(dt,e);B.world(dt);if(each?.())break}};
  const opt=re=>B.options(e).find(o=>re.test(o.n)),press=re=>{const o=opt(re);assert(o,re+' not in '+B.options(e).map(o=>o.n));o.f();if(S.now){const f=S.now;S.now=null;f()}};
  return{B,D,S,e,G,run,opt,press,build:(k,x=-.12)=>B.place(k,{x,z:0,a:-PI/2})}}
// what they are made of exists, and each is offered and drawn
for(const K of BOATS){for(const k in K.gives)assert(R.THINGS[k],k);if(K.k!=='dugout'&&!K.bare){const r=R.MAKE.find(r=>r.k===K.k);assert(r?.put,K.k);for(const k in r.need)assert(R.THINGS[k]);/* taking it apart never gives more than went in */for(const k in K.gives)assert(R.MAKE.filter(q=>q.k===K.k).every(q=>K.gives[k]<=(q.need[k]||0)||k==='rawhide'),K.k+' '+k)}}
assert(R.SKILLS.boat&&R.KILOS.paddle&&R.THINGS.paddle.cap===1);
for(const n of['Push it out','Carry the boat','Carry the float','Climb on','Climb out','Turn it over','Put it down','Let go of it','Hollow it out','Burn it out','Start a dugout','Seal it with resin','Seal it with fat','Carve a paddle','Tie a paddle together','Take it apart','Get in with Sam','Drag the trunk','Drag the trunk away','Cut off a length to drag',...R.MAKE.filter(r=>HULLS.includes(r.k)).map(r=>r.do)])assert(A.deedOf(n).length,n+' has no picture');
// each is worth having for something: the raft is steadiest, the dugout fastest, the wicker one turns quickest, stems need no tools
{const[r,f,c,d]=BOATS;assert(tipped(r,{waves:1,turn:1,shock:1})<1,'a raft never goes over');for(const K of[f,c,d])assert(tipped(K,{waves:1,turn:1,shock:1})>1&&tipped(K,{waves:.4,turn:1})<1&&tipped(K,{waves:1,turn:1,shock:1},40)<tipped(K,{waves:1,turn:1,shock:1}),K.k);
assert(d.speed>1.7*c.speed&&c.turn>3*d.turn&&r.seats>d.seats&&c.pace>2*d.pace);for(const K of BOATS.filter(b=>!b.land)){assert(power(K,{paddle:1})>power(K)&&power(K,{level:20})>power(K)&&power(K,{load:40})<power(K));assert(K.floor>K.draft+.03,K.k+' would show the lake inside it')}
assert.deepEqual(R.MAKE.find(q=>q.k==='float').have,{})}
// what lets water in
{const secs=(o,waves=0)=>{let n=0;while(!seep(o,1,waves)&&n<9e4)n++;return n};assert(secs({k:0})===9e4);const bare=secs({k:2,s:0}),done=secs({k:2,s:1});assert(bare<120&&done>20*bare,bare+' '+done);assert(secs({k:3})===9e4&&secs({k:3},1)<400);const f=secs({k:1});assert(f>600&&f<2000);assert(deepOf({k:1,t:1})>deepOf({k:1}))}
// from the shore to the water and off across it with one press, and ashore again with none
for(const k of AFLOAT){const W=lake({wide:40}),o=W.build(k);o.s=1;if(k==='dugout')assert.equal(o.g,1);W.D.bag.paddle=1;W.e.x=k==='coracle'?-.09:-.07-BOATS[o.k].long*.1*M;W.press(/^(Push|Carry)/);assert(W.B.haul===o&&W.B.pace()<1,k);const x0=W.e.x;W.run(90,0,1,()=>!!W.e.boat);assert(W.e.boat===o,k+' never floated: '+(W.e.x*U).toFixed(2)+' '+(o.x*U).toFixed(2));assert(W.e.x>x0);
  W.run(1);assert(W.e.y>=0,k+' sits in the wet');const x1=o.x;W.run(10,0,1);const far=(o.x-x1)*U;assert(far>4&&far<30,k+' went '+far);assert(o.x*U<40);W.go=far;
  W.run(80,0,1,()=>!W.e.boat);assert(!W.e.boat,k+' never landed '+o.x*U);assert(W.e.x*U>40,k);assert(o.m===1);const at=[o.x,o.z];W.run(20);assert.deepEqual([o.x,o.z],at,'pulled up, it stays');assert(!W.S.said.length,W.S.said.join())}
// the dugout runs furthest, the raft least
{const dist=k=>{const W=lake(),o=W.build(k,1);W.D.bag.paddle=1;o.s=1;W.e.x=1;W.B.board(o);W.run(1);const x=o.x;W.run(20,0,1);assert(W.e.boat);return(o.x-x)*U};const d=Object.fromEntries(AFLOAT.map(k=>[k,dist(k)]));assert(d.dugout>1.6*d.coracle&&d.coracle>d.float&&d.float<d.raft+4,JSON.stringify(d))}
// it turns to where you look, and backs away when you pull back
{const W=lake(),o=W.build('coracle',1);o.s=1;W.D.bag.paddle=1;W.e.x=1;W.B.board(o);W.run(1);W.e.yaw=0;W.run(8,0,1);assert(abs(Math.atan2(sin(o.a),cos(o.a)))<.5,'heading '+o.a);const z=o.z;W.run(6,0,-1);assert(o.z>z,'backwards')}
// shaken about, a wicker boat goes over and has to be turned the right way up. A raft doesn't
{const W=lake({gust:1}),o=W.build('coracle',1);o.s=1;W.e.x=1;W.B.board(o);W.run(1);for(let i=0;i<8&&W.e.boat;i++){W.B.shock(.6);W.run(.4,0,1)}assert(!W.e.boat&&o.u===1&&W.S.wet&&W.S.said.length===1);W.e.x=o.x;W.e.z=o.z;assert(!W.opt(/Climb on/));W.press(/^Turn it over/);assert(o.u===0&&W.opt(/^Climb on/));
const Q=lake({gust:1}),r=Q.build('raft',1);Q.e.x=1;Q.B.board(r);Q.run(1);for(let i=0;i<30;i++){Q.B.shock(1);Q.run(.4,1,1)}assert(Q.e.boat===r)}
// calm water and an ordinary jab never tip anything
for(const k of AFLOAT){const W=lake({gust:.2}),o=W.build(k,1);o.s=1;W.e.x=1;W.B.board(o);W.run(1);for(let i=0;i<20;i++){if(i%4===0)W.B.shock(.55);W.run(.7,sin(i),1)}assert(W.e.boat===o,k)}
// nothing rubbed into the hide: it fills while you paddle, he bails when you rest, and it goes from under you if you never do
{const W=lake(),o=W.build('coracle',.5);W.e.x=.5;W.B.board(o);W.run(1);W.run(25,0,1);assert(o.w>.2,'w '+o.w);const w=o.w;W.D.bag.bowl=1;W.run(8);assert(o.w<w);W.D.bag.resin=1;assert.equal(sealOf(W.D.bag),'resin');W.run(140,.2,1);assert(!W.e.boat&&o.u,'still afloat '+o.w)}
{const W=lake(),o=W.build('coracle');W.e.x=o.x+.05;W.D.bag.resin=2;const q=W.opt(/^Seal it with resin/);assert(q.auto);W.press(/^Seal it with resin/);assert(o.s===1&&W.D.bag.resin===1&&!W.opt(/^Seal/),'and only once')}
// left loose it drifts with the wind, and lies still on ice, or where there's none to float it
{const W=lake({gust:.8}),o=W.build('raft',1);o.m=0;const x=o.x;W.e.x=-1;W.run(20);assert(o.x>x&&(o.x-x)*U<6);const Q=lake({gust:.8,iced:()=>true}),q=Q.build('raft',1);q.m=0;Q.run(5);assert.equal(q.x,1)}
{const W=lake({iced:x=>x>30}),o=W.build('raft',1);W.D.bag.paddle=1;W.e.x=1;W.B.board(o);W.run(40,0,1);assert(o.x*U<31,'through the ice')}
// a dugout out of a felled trunk: a good while with an axe, much less with fire
{const secs=hot=>{const W=lake(),f={dn:1,n:R.logsIn(.4,0),h:.4,k:0,b:0},was=f.n;assert(W.B.trunk(f)&&!W.B.trunk({...f,n:9})&&!W.B.trunk({...f,dn:0})&&!W.B.trunk({...f,b:5})&&!W.B.trunk({...f,k:1})&&!W.B.trunk({...f,h:.2,n:R.logsIn(.2,0)}));W.D.bag.axe=1;W.e.x=-.12;if(hot){W.S.flame=1;W.D.held='torch'}W.B.begin(f,-.12,0,0);const o=W.D.boats[0];assert(o.g>0&&o.g<.1&&f.n>0&&f.n<was/2&&f.u===4.8,'the thin end is left over');if(hot)W.press(/^Burn/);let n=0;while(W.S.now&&n++<99){assert(!W.opt(/^(Push|Climb)/));const g=W.S.now;W.S.now=null;g()}assert.equal(o.g,1);assert(W.opt(/^Push/));return n*WATERS.chip};const a=secs(0),b=secs(1);assert(a>120&&a<240&&b<a/2,a+' '+b)}
// two people: a friend's boat is seen under them, you can get in with them, and it's yours when they get out
{const W=lake(),o=W.build('dugout',1);W.S.n=2;const p={n:1,name:'Sam',x:1,z:0,y:.01,yaw:-PI/2,vx:.05,vz:0,t:performance.now()/1000,walk:1};W.S.crew=[p];o.r=1;assert(W.B.of(1)===o&&!W.B.of(3));W.e.x=1;W.press(/^Get in with Sam/);W.run(1);assert(W.e.pass===1&&W.B.of(1)===o);W.run(5,0,1);assert(o.x===1,'he doesn’t steer');W.S.crew=[];W.run(1);assert(!W.e.pass&&o.r===2&&W.e.boat===o);const x=o.x;W.run(5,0,1);assert(o.x>x)
  // both got in at once
  W.S.crew=[p];W.B.clash(o,{x:o.x,z:o.z,k:3,g:1,r:1});assert(W.e.pass===1&&o.r===1);const Q=lake(),c=Q.build('coracle',1);Q.S.n=2;Q.S.crew=[p];Q.e.x=1;Q.B.board(c);Q.run(1);Q.B.clash(c,{x:1,z:0,k:2,g:1,r:1});assert(!Q.e.boat&&c.r===1)}
// what is told is sensible, whatever comes in
{const W=lake(),o=W.build('raft',1),s=W.B.sig(o);o.x+=.02;assert.equal(typeof s,'string');o.x+=3*M;assert.notEqual(W.B.sig(o),s);const d=W.B.sane({k:77,g:-4,r:-3,u:9,a:1e4});assert(d.k===BOATS.length-1&&d.g===0&&d.r===0&&d.u===1&&abs(d.a)<4);for(const k of W.B.keeps)assert(Number.isFinite(d[k]),k)}
// getting out leaves him beside it, and stopping half way leaves nothing behind
{const W=lake(),o=W.build('raft',1);W.e.x=1;W.B.board(o);W.run(1);W.press(/^Climb out/);assert(!W.e.boat&&!o.r&&hypot(W.e.x-o.x,W.e.z-o.z)*U<3);W.B.board(o);W.B.stop();assert(!W.e.boat&&!W.B.on);const Q=lake(),c=Q.build('coracle');Q.e.x=-.1;Q.press(/^Carry/);Q.B.stop();assert(!Q.B.haul&&!c.c&&hypot(c.x-Q.e.x,c.z-Q.e.z)*U<2)}
// the sled: it takes the heavy things, trails behind, slows you by what is on it, stays out of the water, and is emptied at home
{const W=lake(),G=W.G,D=W.D;let home=0;const got={};Object.assign(G,{kilos:R.KILOS,pull:()=>R.steadyKg(1,0),stowFood(){},goods:()=>['log','stone'].map(k=>[k,D.bag[k]||0]).filter(q=>q[1]>0),heap(){},home:()=>home,stow:(k,n)=>{got[k]=(got[k]||0)+n;return n}});
  W.e.x=-1;const o=W.B.place('sled',{x:-1,z:-.05,a:0});assert.deepEqual(o.bag,{});D.bag.log=4;const q=W.opt(/^Load the sled/);assert(q.low);W.press(/^Load the sled/);assert(o.bag.log===4&&!D.bag.log);assert(!W.B.options(W.e).some(a=>/^Load/.test(a.n)),'and then he is done');
  D.bag.log=90;W.press(/^Load the sled/);const kg=cargoKg(o);assert(kg>150&&kg<250&&D.bag.log>0,'it is full at what he can pull: '+kg);D.bag.log=0;
  assert(!W.B.options(W.e).some(a=>/Climb|Push|Carry|apart/.test(a.n)));W.press(/^Pull the sled/);assert(W.B.haul===o);W.e.yaw=0;for(let i=0;i<60;i++){W.e.z-=.004;W.e.v=.04;W.B.step(.1,W.e)}const d=hypot(o.x-W.e.x,o.z-W.e.z)*U;assert(d>1&&d<1.6&&o.z>W.e.z,'it trails behind: '+d);assert(abs(W.B.tug-(kg+10)*R.DRAG.sled)<8,'he feels a share of it: '+W.B.tug);
  W.e.v=0;home=2;const u=W.opt(/^Unload the sled/);assert(u.auto);W.press(/^Unload/);assert(got.log>4&&!Object.keys(o.bag).length);
  for(let i=0;i<900&&W.B.haul;i++){W.e.x+=.004;W.e.v=.04;W.B.step(.1,W.e)}assert(!W.B.haul&&o.x*U<1.5&&!W.B.floats(o),'not into the lake');const j=o.x;for(let i=0;i<50;i++)W.B.world(.1);assert.equal(o.x,j)}
// a loose trunk: heavier ones pull harder, it stays a trunk when he lets go, a hut takes lengths off it, and the rest can be logs
{const W=lake(),G=W.G,D=W.D;const spilt=[];Object.assign(G,{kilos:R.KILOS,pull:()=>60,spill:(k,x,z,n=1)=>spilt.push([k,n]),shed:(k,n)=>{D.bag[k]=(D.bag[k]||0)+n},calm:()=>true,home:()=>0,goods:()=>[]});W.e.x=-1;W.e.z=0;W.e.yaw=0;
  const o=W.B.loose(-1,.16,0,5,.1),kg=W.B.weighs(o);assert(abs(kg-R.barKg(5,.1))<1e-9&&!W.B.sleds().includes(o)&&W.B.trunks().includes(o));W.press(/^Drag the trunk/);assert(W.B.haul===o);for(let i=0;i<60;i++){W.e.z-=.004;W.e.v=.04;W.B.step(.1,W.e)}assert(W.B.tug>kg*.4,'tug '+W.B.tug);assert(hypot(o.x-W.e.x,o.z-W.e.z)*U<4.3);
  W.e.v=0;W.press(/^Let go/);assert(D.boats.includes(o)&&!W.B.haul&&!spilt.length,'still a trunk');assert(W.B.shorten(o,2.7)&&abs(o.l-2.3)<1e-9);assert(!W.B.shorten(o,2.7));assert(W.B.shorten(o,2.2)&&!D.boats.includes(o)&&!spilt.length);
  const q=W.B.loose(-1,W.e.z,0,3.2,.1);assert(W.B.shorten(q,2.7)&&spilt.length===1&&spilt[0][0]==='log');const c=W.B.loose(W.e.x+.02,W.e.z,0,2.7,.1),all=W.B.weighs(c);D.bag.axe=1;W.press(/^Cut it into logs/);let n=0;while(W.S.now&&n++<50){const g=W.S.now;W.S.now=null;g()}assert(!D.boats.includes(c)&&abs(D.bag.log*9-all)<9);
  const d=W.B.sane({k:HULLS.indexOf('trunk'),l:99,q:9});assert(d.l===12&&d.q===.5&&!('l' in W.B.sane({k:0,l:4})))}
console.log('Rafts, stem floats, wicker boats and dugouts all go as they should');
