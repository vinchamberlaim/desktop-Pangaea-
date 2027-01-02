// Every way of getting fish besides jabbing at them: bare hands, a big stone, shells, a thrown spear, a line, a rod, a hand net, and things left in the water to do it for you.
// camp.js calls fishing() once with what it needs to know about the world. The numbers are at the top. Nothing in here tells the player which way is best.
// What rests on something real: straight bone gorges and basket traps are old, and so are stone walls that the falling tide leaves fish behind (one off Alaska is about 11,100 years old).
// Fish coming to a light at night, and hiding under banks and stones, is how living ones behave. The times, chances and distances are all guesses.
import {BIG} from './cast.js?v=1923300000';
import {BARB} from './barbs.js?v=1923300000';
import {BAITS,biting,manner} from './bite.js?v=1923300000';
import {fighting} from './fight.js?v=1923300000';
import {WAYS,ways,wayShapes} from './ways.js?v=1923300000';
import {ARMS,arms,nextSpear,throwing,hurled,pieces} from './rules.js?v=1923300000';
import {heft} from './toughness.js?v=1923300000';
const {sin,cos,PI,hypot,min,max,abs,random,floor,exp,atan2,ceil}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
export const FISHING={
  // your hands. reach in metres, longest: the longest fish you could hold on to. calm, scared: how often you get one that hasn't noticed you, and one that has
  hand:{reach:1.1,longest:.6,calm:.5,scared:.1,sneak:.2,skill:.08},
  // what hides under a bank or a stone is one of the fish that live within so many metres (near). some: how many places are any good for it. back: seconds until another has moved in. crayfish: how often it's one of those
  under:{some:.55,odds:.5,near:5,skill:.1,back:1440,crayfish:.15,stone:.75},
  // a stone slammed down stuns what is near it. reach in metres
  slam:{reach:.7,longest:.6,odds:.7},
  shells:{some:.6,back:1440},
  // a thrown spear. wide: how far off the point may land and still hit, in metres
  // cone: how far to the side of where you look he still picks out a fish, in radians. He throws at where it will be, so what is left to go wrong is his hand and a fish that turns
  // how fast, how far, how straight and how hard he throws goes by his Throwing, in THROW in rules.js. Small fish die of any of them
  // game: the same as cone for anything that isn't a fish. body: how much of its length counts as the thing itself
  throw:{wide:.1,cone:.45,small:.5,game:.22,body:.26},
  // a spear in the water. deep: metres of it that hide a spear standing in the bed, so that the shaft lifts it out and it lies on the surface, where it came down. reach: metres from which he picks it up. most: pieces of fish that stay on it when he has no room
  adrift:{deep:.75,reach:2,most:10},
  // the same for a stab at one within reach, but stray is for the whole of it, in metres. lands: seconds before the point is there
  jab:{wide:.2,stray:.28,cone:.6,lands:.15},
  net:{skill:.08},
  // cast: metres. window: seconds before it lets go. land: how well the hook stays in when the line goes loose. size: the lengths it is for: a smaller one can't get it in its mouth, and one longer than that can break the line. What happens once one is on is in fight.js. What comes to it, and when, is in bite.js. A bone gorge has to be swallowed, so it holds on longer but fails more
  line:{cast:3.2,window:4,land:.76,size:[.15,.8]},rod:{cast:6,window:3.4,land:.82,size:[.15,1.1]},
  // What each part of the gear is worth, a step at a time. The recipes with up: in rules.js are how you get from one to the next. All guesses
  // float: seconds more to pull. weight: metres further, and how much faster it takes the bait down. hook: how much oftener it holds, how much longer a fish it holds, how many small fish it lasts, and how often one of the big ones that get away takes it
  // cord: how often one of those takes the whole line, and longer fish. rod: metres, and holding. net: reach, longest, odds, most. prong: metres off that still hit. buoy: the floats on a harpoon's line. how long the fish fights as a share of what it would, how long it rests before it goes on, and the share of its life it loses each second. trap: room, and seconds as a share of a plain one's, and how often it gets broken open
  tackle:{float:{window:[0,1.2,2.4]},weight:{cast:[0,1.1,2.2],sinks:[.25,.5,.9]},hook:{land:[0,.05,.09,.13],big:[0,.15,.3,.5],life:[9,16,26,50],snap:[.35,.25,.15,.06]},cord:{snap:[.3,.14,.04],big:[0,.15,.35]},rod:{cast:[0,1.2,2.4],land:[0,.03,.06]},
    net:{reach:[1.7,1.7,2.3],longest:[.5,.5,.75],odds:[.6,.72,.8],most:[3,4,6]},prong:{wide:[.3,.36,.44]},barb:{holds:[0,1]},buoy:{tires:[1,.65,.4],rest:[50,110,1e9],bleed:[0,.003,.007]},trap:{room:[0,1,3],soon:[1,.8,.65],wreck:[.3,.3,.08]}},
  blunt:{from:.4,off:.25,tired:.75,big:4}, // a hook is blunt past the first of these, as a share of its life. off: how much less often it holds by the end. tired: when he'd sooner fit a new one. big: how much more of its life a metre of fish past 40 cm takes
  // better: what a trap where it stands can have done to it, once. room: more fish. soon: as above
  better:{pool:{stone:6,room:2,rob:.35},weir:{fibre:8,room:2,soon:.7,steer:3},wall:{stone:8,room:2,odds:.15}},
  bait:{bug:1,meat:4},
  // left in the water. holds: how many. near: metres from it, or from its way in, at which a fish that is only passing may go in, and odds: how likely that is each second. Bait brings them from further off: see bite.js
  trap:{near:1,odds:.04,holds:4,size:[.05,.5]},setline:{holds:1,size:[.2,1],odds:.75},wall:{stones:12,odds:.6,from:16,holds:3,size:[.05,.7],up:.24}, // from: metres out from which fish come in over the sand with the tide. up: how high on the beach it can be, as a part of the year's highest tide, for the sea to go over it on most days
  // a pool dug into the bank with a narrow way in, and stakes across the water. Stakes also steer more of the fish that pass into a basket or a pool close by. steer: how many times as many, guides: metres
  pool:{near:1.3,odds:.05,holds:4,size:[.05,.8],up:.36},weir:{sticks:10,near:2.4,odds:.05,holds:3,size:[.1,.8],steer:2.2,guides:5},
  rob:.035, // how often something hungry comes for what is in one, each time it's asked
  whole:1,  // metres. One shorter than this goes home whole. A longer one is cut up where it lies
  lift:60,  // kilos. With nothing to cut it up with, he puts one up to this heavy over his shoulder as it is
  most:60};
export const SPEARS=['spear','hardspear','bonespear','tuskspear','leister','bigspear','harpoon','heartspear','javelin','copperspear'],isSpear=k=>SPEARS.includes(k);
const FISH=BIG.filter(r=>r[1]==='fish'),ROW=Object.fromEntries(BIG.map(r=>[r[0],r]));
// how many pieces of food are in a fish so many metres long. It goes by weight, as with everything else there is to eat
export const cutsOf=(id,L)=>ROW[id]?.[1]==='fish'?pieces(heft(ROW[id],L||ROW[id][2])):1;
// what you've got on the end, from which step each part is at. w: how much of the hook's life is gone
export const rig=(kind,g={})=>{const K=FISHING.tackle,B=FISHING[kind],at=(p,q)=>K[p][q][clamp(g[p]||0,0,K[p][q].length-1)],b=FISHING.blunt,rod=kind==='rod';
  return{cast:B.cast+at('weight','cast')+(rod?at('rod','cast'):0),sinks:at('weight','sinks'),window:B.window+at('float','window'),land:B.land+at('hook','land')+(rod?at('rod','land'):0)-b.off*clamp(((g.w||0)-b.from)/(1-b.from)),size:[B.size[0],B.size[1]+at('hook','big')+at('cord','big')],snap:at('cord','snap'),lose:at('hook','snap')}};
export const wear=(hook,L)=>(1+FISHING.blunt.big*max(0,L-.4))/FISHING.tackle.hook.life[max(0,hook)];
// whether a step on MAKE is the next one for you. A hook that has gone, or nearly, can be any he has learnt to make
export function fits(r,g,have){if(!r.for.some(have))return false;const now=g[r.up]??0,top=g.best?.[r.up]??0;if(r.up!=='hook')return r.to===now+1;return r.to<=max(top,now)+1&&(r.to>now||r.to===now&&(g.w||0)>=FISHING.blunt.tired)}

export function fishing(G){
  const {T,ht,hw,wl,wor,mat}=G,me=()=>G.me(),D=()=>G.data(),lv=()=>G.level(),F=FISHING;
  const wade=e=>{const h=hw(e.x,e.z);return h<-.004&&h>-.05&&!G.iced(e.x,e.z)},fwd=(e,d)=>[e.x-sin(e.yaw)*d*M,e.z-cos(e.yaw)*d*M],salt=(x,z)=>G.salt(x,z);
  // your gear. best: the furthest you've got with each part
  const gear=()=>{const d=D(),g=d.gear??={};g.best??={};g.hook??=d.bag.rod?1:0;return g},step_=(p,q)=>F.tackle[p][q][clamp(gear()[p]||0,0,F.tackle[p][q].length-1)],myRig=k=>rig(kindOf(k),gear());
  const fit=r=>fits(r,gear(),k=>D().bag[k]>0)&&(r.up!=='barb'||lv()>=BARB.fish||hunted()>=BARB.kills),
    // land animals he has killed. Barbs can come to him from fishing or from hunting
    hunted=()=>Object.entries(D().killed||{}).reduce((n,[id,k])=>n+(ROW[id]&&ROW[id][1]!=='fish'?k:0),0),
    barbed=k=>k==='harpoon'||(k==='leister'?gear().prong>0:(k==='bonespear'||k==='tuskspear')&&gear().barb>0);
  // it's done. A new hook is sharp
  function fitted(r){const g=gear();g[r.up]=r.to;g.best[r.up]=max(g.best[r.up]||0,r.to);if(r.up==='hook')g.w=0;G.practise(1.5)}
  // a line has just been tied, or lost: it starts plain again
  const plain=()=>{const g=gear();g.hook=0;g.w=0;g.weight=0;g.cord=0};
  const HOOKS=['bone splinter','bone hook','barbed hook','tusk hook'],SAY={float:['','bark float','wooden float'],weight:['','stone weight','clay weight'],cord:['','double line','waxed line'],rod:['','bound with cord','long and springy'],net:['','fine mesh','wide and fine'],trap:['','second way in','second way in, bound tight'],prong:['','barbed','barbed, five points'],buoy:['on a line','on a line with bark floats','on a line with a float of blown-up hide']};
  const about=k=>{const g=gear(),L=k==='line'||k==='rod'?[g.hook<0?'no hook':((g.w||0)>.6?'blunt ':'')+HOOKS[g.hook],SAY.float[g.float||0],SAY.weight[g.weight||0],SAY.cord[g.cord||0],k==='rod'?SAY.rod[g.rod||0]:'']:k==='net'?[SAY.net[g.net||0]]:k==='fishtrap'?[SAY.trap[g.trap||0]]:k==='leister'?[SAY.prong[g.prong||0]]:k==='harpoon'?[SAY.buoy[g.buoy||0]]:barbed(k)?['barbed']:[];return L.filter(Boolean).join(', ')};
  // a fish has pulled on the hook. True if that was the end of it
  function dulled(L){const g=gear();g.w=(g.w||0)+wear(g.hook,L);if(g.w<1)return false;g.hook=-1;g.w=0;return true}
  const len=b=>b.row[2]*(b.grow||1),live=b=>b.P.fishy&&!b.dead&&!b.bad;
  // places are remembered by the square they're in, like everything else that is picked up and comes back
  const spot=(k,x,z,w)=>k+floor(x/(w*M))+','+floor(z/(w*M)),mid=key=>{const[a,b]=key.slice(1).split(',').map(Number);return[a*.137+.3,b*.173+.7]},since=key=>D().t-(D().taken[key]??-1e9),spend=key=>{D().taken[key]=D().t};

  /* ---------------- a fish becomes food ---------------- */
  // from: its kind. Returns how many pieces you had room for
  function pocket(id,n=cutsOf(id),f=1,w=ROW[id]?.[2]){const d=D(),r=ROW[id];let k=0;for(;k<n;k++)if(!G.takeFood({from:id,diet:r?G.diet(id):'any',f,c:0,...(k||!(w>0)?{}:{w})}))break;if(k){G.got('+ '+id+(k>1?', '+k+' pieces':''));if(!d.held)d.held='food'}return k}
  // one that is dead at the end of your spear, or lying there. A really big one has to be cut up where it is
  const lifts=b=>len(b)<F.whole||!G.kit().knife&&heft(b.row,len(b))<=F.lift;
  function land(b){if(!b.P.fishy||!b.dead||b.meat<=0||!lifts(b))return false;G.take(b,1);return share(b,clamp(1-(b.dt||0)/480))}
  // he takes what he can carry of it, and the rest stays where it lies
  function share(b,f){const all=cutsOf(b.id,len(b)),n=max(1,Math.round(all*b.meat)),k=pocket(b.id,n,f,len(b));if(!k){G.got('You can’t carry any more food');return false}if(k<n){b.meat=max(.01,b.meat-k/all);G.told(b);G.got('That’s all you can carry. The rest is still there')}else{b.meat=0;G.told(b);G.away(b)}G.practise(2);G.touch();return true}
  // one taken alive
  // he drags it out beside him, onto dry ground if there is any there, as what sinks by the bank is soon eaten. As near ahead of him as the land allows
  function ashore(b){const e=me(),r=.45*M+b.size*.33,a0=Math.atan2(b.x-e.x,b.z-e.z);let at=[e.x+sin(a0)*min(r,hypot(b.x-e.x,b.z-e.z)),e.z+cos(a0)*min(r,hypot(b.x-e.x,b.z-e.z))];
    for(let i=0;i<16;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*PI/8,x=e.x+sin(a)*r,z=e.z+cos(a)*r;if(hw(x,z)>.1*M){at=[x,z];break}}b.x=at[0];b.z=at[1]}
  function grab(b){G.take(b,1);const L=len(b),n=cutsOf(b.id,L);if(lifts(b)&&G.foodRoom()>=n){if(!pocket(b.id,n,1,L))return false;const d=D();d.killed[b.id]=(d.killed[b.id]||0)+1;G.spotted(b.row);G.carried(b);G.practise(3);return true}
    // too big for that, or too much on him already. He knocks it on the head and it lies in front of him, to be cut up like any other animal
    ashore(b);G.spotted(b.row);G.fell(b);G.practise(3);if(lifts(b))share(b,1);return true}
  // one of the fish that live round here and could be out of sight in such a hole
  function hider(x,z,[lo,hi],far=F.under.near){let g=null,bd=far*M;for(const b of G.beasts)if(live(b)&&!b.away&&!b.sc&&len(b)>=lo&&len(b)<=hi){const d=hypot(b.x-x,b.z-z);if(d<bd){bd=d;g=b}}return g}
  function haul(id){if(!pocket(id))return false;const d=D();d.killed[id]=(d.killed[id]||0)+1;if(ROW[id])G.spotted(ROW[id]);G.practise(3);return true}
  // the nearest live fish in front of you: far in metres, wide in radians
  function ahead(e,far,wide,longest=9,near=0,sighted=0){const v=G.look(),a=atan2(v.x,v.z);let g=null,bd=9;for(const b of G.nearL()){if(!live(b)||len(b)>longest)continue;const dx=b.x-e.x,dz=b.z-e.z,d=hypot(dx,dz)*U;if(d>far+len(b)*.3||d<near||d>.5&&abs(wrap(atan2(dx,dz)-a))>wide)continue;const s=sighted?abs(wrap(atan2(dx,dz)-a))+d*.02:d;/* sighted: the one you are looking at, not the nearest */if(s<bd){bd=s;g=b}}return g}

  /* ---------------- hands, stones and shells ---------------- */
  const bankBy=e=>{for(let i=0;i<8;i++){const a=i*PI/4;if(hw(e.x+cos(a)*1.3*M,e.z+sin(a)*1.3*M)>.003)return true}return false};
  const hidden=key=>since(key)>F.under.back&&G.luck(...mid(key),23.7)<F.under.some;
  function feel(){const e=me(),key=spot('u',e.x,e.z,1.5);if(!hidden(key)||!wade(e)){spend(key);return G.got('Nothing but mud')}spend(key);G.practise(.7);
    const b=hider(e.x,e.z,[.05,.5]),cray=!salt(e.x,e.z)&&random()<F.under.crayfish;if(!b&&!cray)return G.got('Nothing but mud');
    if(random()>min(.97,F.under.odds+F.under.skill*lv())+(e.st==='sneak'?.15:0))return G.got('It slipped through your fingers');
    if(cray){if(G.takeFood({from:'Enoploclytia',diet:'bug',f:1,c:0})){G.got('+ crayfish');G.practise(2)}return}grab(b)}
  function snatch(b){const e=me(),H=F.hand;if(!live(b)||hypot(b.x-e.x,b.z-e.z)*U>H.reach*1.5||random()>(WY.stunned(b)?9:b.sc?H.scared:H.calm)+(e.st==='sneak'?H.sneak:0)+H.skill*lv()){G.practise(.5);if(live(b)){G.take(b);G.spook(b,e.x,e.z,.8)}return G.got('It slipped through your fingers')}grab(b)}
  function slam(){const e=me(),[x,z]=fwd(e,.8),S=F.slam,key=spot('u',x,z,1.5);G.wash(x,z,1);G.snd('knock',1);let n=0;
    for(const b of[...G.nearL()])if(live(b)&&len(b)<S.longest&&hypot(b.x-x,b.z-z)*U<S.reach&&random()<S.odds&&grab(b))n++;
    if(!n&&hidden(key)){spend(key);const b=hider(x,z,[.05,.4]);if(b&&random()<F.under.stone)n=grab(b)?1:0}G.disturb(x,z,.8,1,1);G.practise(.5);if(!n)G.got('Nothing floats up')}
  const shelly=e=>{const h=hw(e.x,e.z),s=salt(e.x,e.z);return h>-.022&&h<(s?.008:-.002)&&!G.iced(e.x,e.z)&&G.slope(e.x,e.z)<.35};
  function shells(){const e=me(),key=spot('s',e.x,e.z,2.5),s=salt(e.x,e.z),had=since(key)>F.shells.back&&G.luck(...mid(key),51.3)<F.shells.some;spend(key);if(!had)return G.got('Only mud');if(G.takeFood({from:s?'Rhaetavicula':'Antediplodon',diet:'bug',f:1,c:0})){G.got(s?'+ clams':'+ mussels');G.practise(1);G.opened?.(s?'Rhaetavicula':'Antediplodon')}}
  function scoop(e){const v=G.look(),a=atan2(v.x,v.z),N={reach:step_('net','reach'),longest:step_('net','longest'),odds:step_('net','odds'),most:step_('net','most'),skill:F.net.skill};let n=0,any=0;for(const b of[...G.nearL()]){if(!live(b)||len(b)>N.longest||n>=N.most)continue;const dx=b.x-e.x,dz=b.z-e.z,d=hypot(dx,dz)*U;if(d>N.reach||d>.5&&abs(wrap(atan2(dx,dz)-a))>.8)continue;any=1;if(random()<(N.odds+N.skill*lv())*(b.sc?.85:1)&&grab(b))n++}
    const[x,z]=fwd(e,1);if(hw(x,z)<0){G.wash(x,z,.5);G.disturb(x,z,.3,.8,1)}if(any&&!n)G.got('They slipped round it')}

  /* ---------------- throwing the spear ----------------
     It goes where the fish is heading, on through the water and into the bed, and stands there until you walk up to it, with the fish on it if you were lucky. The next spear comes to hand. With one in his hand that isn't for throwing he throws one that is, if he has it, and keeps hold of the other */
  // where a fish will be in so many seconds if it keeps on as it is
  const lead=(b,T)=>{const v=(b.v||0)*T,x=b.x+cos(b.yaw)*v,z=b.z-sin(b.yaw)*v;return b.ok(x,z)?[x,z]:[b.x,b.z]},off_=([x,z],r)=>{const a=random()*6.283;r*=random()*M;return[x+cos(a)*r,z+sin(a)*r]};
  const spread=(k,plain)=>(k==='leister'?step_('prong','wide'):plain)*M;
  // what a point that comes down there goes into
  function under(x,z,wide){let g=null,bd=wide;for(const b of G.nearL()){if(!live(b))continue;const d=hypot(b.x-x,b.z-z)-len(b)*.3*M;if(d<bd){bd=d;g=b}}return g}
  // a stab: where he puts the point, if there is a fish within reach in front of him, or at his feet
  function mark(e,k){const J=F.jab,b=ahead(e,G.reachOf(k),J.cone);if(!b||G.iced(b.x,b.z))return null;const[x,z]=off_(lead(b,J.lands),J.stray/(1+.6*lv()));return{x,z,y:b.y}}
  const struck=(q,k)=>under(q.x,q.z,spread(k,F.jab.wide));
  const air=[];
  const arm=k=>{const A=throwing(G.throwing()),q=hurled(k,k!=='harpoon'&&D().bag.thrower>0);/* a harpoon has its line to drag */return{speed:A.speed*q.fast,far:A.far*q.far,harm:A.harm*q.harm,stray:A.stray}},harm=(b,f)=>{const h=f.harm;return b.P.fishy&&len(b)<F.throw.small?max(1,h):h};
  // an animal in front of you that isn't a fish. at: how far off you are looking from it, to set against a fish. When something is after you it is that or nothing
  function game(e,far,cone,after){const v=G.look(),a=atan2(v.x,v.z);let g=null,bs=9;for(const b of G.nearL()){if(b.dead||b.bad||b.P.fishy||after&&!b.mine||b.y-e.y>.13||b.dom==='air'&&b.y-ht(b.x,b.z)>.05)continue;const dx=b.x-e.x,dz=b.z-e.z,d=max(.001,hypot(dx,dz)-b.size*.34),off=max(0,abs(wrap(atan2(dx,dz)-a))-atan2(b.size*F.throw.body,d));if(d*U>far||off>cone||G.barred(e,b))continue;const s=off+d*U*.02;if(s<bs){bs=s;g={b,s,d:d*U}}}return g}
  const lookedAt=(e,b)=>{const v=G.look(),dx=b.x-e.x,dz=b.z-e.z;return abs(wrap(atan2(dx,dz)-atan2(v.x,v.z)))+hypot(dx,dz)*U*.02};
  function hurl(e,held){const k=ARMS.of.includes(held)||held==='harpoon'?held:nextSpear(D().bag),S=F.throw,A=arm(k),near=G.reachOf(held),far=k==='harpoon'?min(WAYS.harpoon.far,A.far):A.far,after=G.hunted();if(!k||G.under?.())return false;
    // what is within reach is stabbed, and with something after him he keeps the last spear in his hand
    if(game(e,near,.55)||ahead(e,near,F.jab.cone)||after&&arms(D().bag)<2&&ARMS.of.includes(held))return false;
    const f=after||G.iced(e.x,e.z)?null:ahead(e,far,S.cone,9,near,1),w=game(e,far,S.game,after),b=f&&!G.iced(f.x,f.z)&&!(w&&w.s<lookedAt(e,f))?f:w?.b;if(!b)return false;
    const d=hypot(b.x-e.x,b.z-e.z)*U,T_=.15+d/A.speed,q=off_(lead(b,T_),d*A.stray),o=G.mesh(k,e.x,e.z);G.use(k);G.threw(k===held?D().bag[k]?k:nextSpear(D().bag):held);if(b.P.fishy)G.practise(.6);G.threwOne(1);
    air.push({o,k,harm:A.harm,t:0,T:T_,p:[e.x,e.y+1.6*M,e.z],q,y:b.P.fishy?max(ht(...q)+.03*M,min(b.y,wl(...q)-.05*M)):b.y+b.size*.16});return true}
  // what isn't a fish and is where the point has come
  function bulk(x,z,y){let g=null,bd=F.throw.wide*M;for(const b of G.nearL()){if(b.dead||b.bad||b.P.fishy||abs(b.y+b.size*.16-y)>b.size*.35+.03)continue;const d=hypot(b.x-x,b.z-z)-b.size*F.throw.body;if(d<bd){bd=d;g=b}}return g}
  const dir_=new T.Vector3,UP_=new T.Vector3(0,1,0),SHAFT=.95*M; // from the middle of a spear to its point
  function flying(dt){for(let i=air.length;i--;){const f=air[i],[x,z]=f.q;f.t+=dt;
      if(f.hit){const s=min(1,(f.t-f.T)/f.hit.T);f.o.position.y=lerp(f.hit.y,f.hit.to,s);if(s<1)continue;wor.remove(f.o);air.splice(i,1);const o={x,z,a:random()*6,k:3,s:SPEARS.indexOf(f.k),food:f.hit.food};put(o);if(f.k==='harpoon')WY.missed(o);continue}
      // the point runs along the path and the shaft follows it
      const u=min(1,f.t/f.T),A=.05*f.T,X=lerp(f.p[0],x,u),Z=lerp(f.p[2],z,u),y=lerp(f.p[1],f.y,u)+A*sin(u*PI);dir_.set(x-f.p[0],f.y-f.p[1]+A*PI*cos(u*PI),z-f.p[2]).normalize();
      f.o.quaternion.setFromUnitVectors(UP_,dir_);f.o.position.set(X,y,Z).addScaledVector(dir_,-SHAFT);if(!f.wet&&hw(X,Z)<0&&y<wl(X,Z)){f.wet=1;G.wash(X,Z,.5)}if(u<1)continue;
      const g=under(x,z,F.throw.wide*M)||bulk(x,z,f.y),food=[],how=g&&{k:harm(g,f),snap:0};if(g){G.hit(g,f.k,how);G.threwOne(2);if(g.P.fishy&&g.dead&&len(g)<F.whole){const n=cutsOf(g.id,len(g));for(let j=0;j<n;j++)food.push({from:g.id,diet:G.diet(g.id),f:1,c:0,...(j?{}:{w:len(g)})});G.take(g,1);g.meat=0;G.away(g);G.practise(3)}}
      if(how?.stuck||how?.snap&&!food.length){if(!how.stuck)G.drop('stick',x,z);wor.remove(f.o);air.splice(i,1);continue}
      if(hw(x,z)<0)G.disturb(x,z,.35,.8,1);else G.sound('knock',1,.7,[x,ht(x,z),z]);
      const y0=f.o.position.y,drop=max(0,f.y-ht(x,z));f.hit={y:y0,to:y0-drop,T:.05+drop*U/5,food}}} // through the fish, or past it, and into the bed

  /* ---------------- a line in the water ---------------- */
  // what you'd put on the end. He starts with guts, then something that wriggles, then the oldest meat, then a small fish, whole, and leaves what nothing came to last time till last
  const isBait=p=>!p.c&&!p.s&&(G.isBug(p)||!G.isNut(p)),sortOf=p=>G.isBug(p)?'bug':p.from==='guts'?'guts':ROW[p.from]?.[1]==='fish'&&p.w<.26?'fish':'meat',FIRST=['guts','bug','meat','fish'];
  const baitOf=()=>{const no=D().dull,w=p=>{const k=sortOf(p);return FIRST.indexOf(k)+(k===no?9:0)+.5*p.f};return D().food.filter(isBait).sort((a,b)=>w(a)-w(b))[0]};
  let sort_='';const bait=()=>{const p=baitOf();if(!p)return 0;sort_=sortOf(p);D().food.splice(D().food.indexOf(p),1);G.emptied();return G.isBug(p)?F.bait.bug:F.bait.meat};
  // the same, onto the hook
  const onHook=()=>{const d=D(),n=bait();if(n){d.baited=n;d.baitk=sort_}return n};
  let cast=null;const kindOf=k=>k==='rod'?'rod':'line';
  // somewhere in front of you deep enough, as far out as it will go
  function water(e,far,deep=.012,shallow=9){for(let d=far;d>.7;d-=.25){const[x,z]=fwd(e,d);if(!G.inside(x,z))continue;const p=G.pitAt(x,z,.02);if(p)return[p.x,p.z];const h=hw(x,z);if(h<-deep&&h>-shallow&&!G.iced(x,z))return[x,z]}return null}
  const lineG=()=>new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(9),3)),lineM=new T.LineBasicMaterial({color:'#b9aa80'});
  function throwIn(k){const e=me(),lu=k==='lure',kind=kindOf(lu&&D().bag.rod?'rod':k),R=myRig(kind),at=e&&water(e,R.cast);if(lu&&!D().bag.rod&&!D().bag.line)return G.got('There’s no line to put it on');if(!lu&&gear().hook<0)return G.got('There’s no hook on it');if(!at)return G.got('It won’t reach deep enough water');const d=D();if(!lu&&!(d.baited>0)){const p=baitOf();/* he sees to that himself, and then throws (Vin) */if(!p)return G.seekBait(()=>{if(!cast&&D().held!==k&&D().bag[k])D().held=k;if(baitOf())throwIn(k)},lure=>{if(lure&&D().bag.lure&&!cast){D().held='lure';G.touch();return throwIn('lure')}G.got('No bait. A bug, a scrap of raw meat or some guts would do')});
      // he puts it on first, a bug if he has one, and then throws
      return G.act('Baiting the hook',1.1,'mud:tie:'+(G.isBug(p)?'bug0':p.from==='guts'?'guts':'food0')+':gorge',()=>{const d=D();if(cast||d.held!==k||!(d.baited>0)&&!onHook())return;throwIn(k);if(cast)G.gest?.('cast:=',.9)})}
    cast={k,lu,kind:'',kind_:kind,R,x:at[0],z:at[1],t:0,bite:0,on:null,tw:0,line:1,up:9,take:took,peck:pecked,o:G.mesh(lu?'lure':'float'+(gear().float||0),at[0],at[1]),l:new T.Line(lineG(),lineM)};cast.l.frustumCulled=false;wor.add(cast.l);hang(cast);G.sound('splash',2.2,.4,[at[0],wl(...at),at[1]]);G.ripple(at[0],at[1],.5);G.touch()}
  function stop(){if(!cast)return;BT.off(cast);wor.remove(cast.o,cast.l);cast.l.geometry.dispose();cast=null;unstrung();FT.stop()}
  // where what is on the end hangs, in metres off the bed: it sinks to the bottom, or a float holds it halfway. A lure runs nearer the top
  function hang(c){const deep=max(0,-hw(c.x,c.z)*U),d=D();c.kind=c.lu?'lure':d.baited>0?d.baitk||'bug':'';c.up=c.lu?deep*.7:max(gear().float?deep*.5:.08,deep-.1-c.t*c.R.sinks);const e=me();c.lit=d.held==='torch'&&G.flaming()>0&&e?.6:0}
  // a fish is trying it: you see it on the float, and feel it
  function pecked(b,hard){const c=cast,d=D();if(!c)return;c.tw=max(c.tw,hard);G.ripple(c.x,c.z,.25+.3*hard);G.buzz(15);if(!c.lu&&random()<.13){d.baited=max(0,d.baited-1);if(!(d.baited>0)){stop();G.got('Something has had what was on it');G.touch()}}}
  // a fish has it in its mouth. One too small can't
  function took(b){const c=cast;if(!c||c.bite>0||len(b)<c.R.size[0])return false;c.bite=(c.lu?WAYS.lure.window:c.R.window)*manner(G.sheet(b.id),len(b)).holds;G.sound('splash',2,.8,[c.x,wl(c.x,c.z),c.z]);G.ripple(c.x,c.z,1);G.buzz();G.touch();return true}
  // a bait that lies on the bottom by a rock can catch there as he draws it in. A float holds it clear. A pull from another side always frees it, and a hard tug from the same one may leave the hook behind
  function onRock(c){const e=me();if(c.lu)return false;if(c.stuck){const s=c.stuck;if(hypot(e.x-s[0],e.z-s[1])*U>1.5||random()<.5)return false;gear().hook=-1;gear().w=0;BT.off(c,.3);stop();G.got('The hook has stayed on the rock');G.touch();return true}
    if(gear().float||!rocks().some(q=>hypot(q.x-c.x,q.z-c.z)*U<q.r+.35))return false;c.stuck=[e.x,e.z];G.buzz([90,40,90]);G.got('The hook has caught on a rock');G.touch();return true}
  function pull(){const c=cast;if(!c||c.f)return;const d=D(),b=c.on;G.sound('splash',2,.5,[c.x,wl(c.x,c.z),c.z]);if(!(c.bite>0)||!b||!live(b)){if(onRock(c))return;if(!c.lu&&!c.seen&&c.t>25)d.dull=c.kind;BT.off(c,.3);stop();return G.got('Nothing on it')}
    // the hook goes in, and the rest is between the two of you: see fight.js
    const L=len(b);if(!c.lu){d.baited=max(0,d.baited-1);d.dull=''}G.wash(c.x,c.z,.6);BT.hooked(b,c);b.sc=null;c.bite=0;c.f=FT.start(b,{R:c.R,rod:c.kind_==='rod',L,m:manner(G.sheet(b.id),L),keeps:clamp(c.R.land+.04*lv(),.15,.98)});G.touch()}
  // how it ended
  function ends(c,b,how){const d=D(),L=len(b),hook=()=>!c.lu&&dulled(L);BT.leave(b,90);unstrung(how==='line');stop();spent=hauling;if(how==='line')G.sound('tock',1.6,1,[me().x,me().y+1.2*M,me().z]);
    if(how==='in'){const got=grab(b);if(got)G.gest?.(b.dead?'reel':'reel>prize:fish',2);else G.spook(b,c.x,c.z,.6);if(hook())G.got((got?'+ '+b.id+'. ':'')+'That was the end of the hook')}
    else{G.spook(b,me().x,me().z,1);G.practise(1);if(how==='off'){hook();G.got('The line went loose and it got off')}
      else if(how==='out'){lost(c);G.got('It has pulled the line out of your hands')}
      else if(c.lu){G.use('lure');G.got('The line has snapped. It has gone off with the lure')}
      // what goes first is the hook or the line, whichever is the worse
      else if(random()<c.R.lose/(c.R.lose+c.R.snap)){gear().hook=-1;gear().w=0;G.got('It got away, and the hook has snapped')}else{lost(c);G.got('The line has snapped')}}G.touch()}
  function lost(c){const k=c.lu?D().bag.rod?'rod':'line':c.k;if(c.lu)G.use('lure');G.use(k);if(k==='rod')G.give('stick');plain()}
  // what a line can go round: rocks in the water, and what has been put up in it. top: how high it stands over the water, in metres
  const rocks=()=>[...(G.rocks?.()||[]).filter(([x,,z])=>hw(x,z)<-.008&&near_(x,z)).map(([x,,z,q])=>({x,z,r:max(.3,q*.46*U),top:(hw(x,z)+q*.3)*U})),...TR().filter(o=>o.k>4&&near_(o.x,o.z)).map(o=>({x:o.x,z:o.z,r:.35,top:.3}))],near_=(x,z)=>{const e=me();return hypot(x-e.x,z-e.z)*U<40};
  const FT=fighting({me,now:()=>D().t,rocks,depth:(x,z)=>-hw(x,z)*U,blocked:(b,x,z)=>WY.fenced(b,x,z),brawn:()=>G.brawn?.()||1,felt:(what,b,q)=>{const e=me();
    if(what==='run'){G.buzz(50);G.wash(b.x,b.z,.3+.5*q);G.sound('splash',1.4+.8*q,.3+.5*q,[b.x,wl(b.x,b.z),b.z])}
    else if(what==='leap'){b.lj=.001;G.buzz([20,30,60]);G.ripple(b.x,b.z,1);G.wash(b.x,b.z,.5+.5*q);G.sound('splash',1.2,.6+.4*q,[b.x,wl(b.x,b.z),b.z]);if(cast)cast.down=.95}
    else if(what==='snag'){G.buzz([90,40,90]);G.got('The line has caught on something')}
    else if(what==='free'){G.buzz(40);G.got('The line is free')}
    else{G.buzz(Math.round(8+30*q));if(q>.8&&e)G.sound('tock',.5+.5*q,.5,[e.x,e.y+1.2*M,e.z])}}});
  let hauling=0,spent=0;
  // a finger is down, or up again. Down while one has the bait in its mouth, he pulls
  function tugs(v){hauling=v?1:0;if(v)spent=0;if(v&&cast&&!cast.f&&cast.bite>0)pull()}
  function fish(dt,e){const c=cast;if(!c)return;const d=D();if(d.held!==c.k||!d.bag[c.k]||e.lie||e.up||e.face||e.held||!c.f&&hypot(c.x-e.x,c.z-e.z)*U>c.R.cast+4||!G.hands())return stop();c.t+=dt;if(c.f)return tussle(c,dt,e);hang(c);
    if(c.lu&&!c.on&&WY.drawn(c,dt,e)<0){stop();G.got('Nothing took it');G.touch();return}
    // it has had it in its mouth long enough, or something frightened it
    if(c.bite>0&&((c.bite-=dt)<=0||!c.on)){const b=c.on;c.bite=0;if(b){b.hunger=max(0,(b.hunger||0)-.1);BT.leave(b)}c.on=null;if(!c.lu&&random()<.6)d.baited=max(0,d.baited-1);if(!c.lu&&!(d.baited>0)&&!onHook()){stop();G.got('Something has had what was on it');G.touch();return}G.touch()}
    c.tw=max(0,c.tw-dt*2.2);
    const y=wl(c.x,c.z)+(c.bite>0?-(gear().float?.014:.006)-.008*sin(c.t*17):.002*sin(c.t*2.1)-.007*c.tw*abs(sin(c.t*23))),p=c.l.geometry.attributes.position,rod=c.kind_==='rod',[hx,hz]=fwd(e,rod?1.7:.5),hy=e.y+(rod?2:1.15)*M;c.o.position.set(c.x,y-(c.lu?.12*M:0),c.z);p.setXYZ(0,hx,hy,hz);p.setXYZ(1,(hx+c.x)/2,(hy+y)/2-(c.bite>0?0:.012),(hz+c.z)/2);p.setXYZ(2,c.x,y+.002,c.z);p.needsUpdate=true}

  // one is on. The line is straight when it is tight, and goes pale and shivers, then red, as it nears breaking
  const PALE=[.73,.67,.5],RED=[1,.22,.1];
  // the cord as you see it: thick enough to see on a phone, with threads that spring out of it as it frays. Once it snaps, what is left whips back at him
  const cordG=new T.CylinderGeometry(1,1,1,5,1,true).translate(0,.5,0),va=new T.Vector3,vb=new T.Vector3;let rope=null;const whips=[];
  function roped(){if(rope)return rope;const m=new T.MeshBasicMaterial({color:'#b9aa80'}),g=new T.Group,L=[0,1].map(()=>new T.Mesh(cordG,m)),H=Array.from({length:10},(_,i)=>{const h=new T.Mesh(cordG,m);h.at=(i*.618+.13)%1;h.a=i*2.4;return h});for(const o of[...L,...H])o.frustumCulled=false;g.add(...L,...H);wor.add(g);return rope={g,m,L,H}}
  const span=(o,a,b,w)=>{vb.subVectors(b,a);const l=vb.length()||1e-6;o.position.copy(a);o.quaternion.setFromUnitVectors(UP_,vb.divideScalar(l));o.scale.set(w,l,w)};
  const A3=new T.Vector3,B3=new T.Vector3,C3=new T.Vector3,D3=new T.Vector3;
  function strung(f,t,far){const R=roped(),w=clamp(far*.0003,.0002,.0007)*(1-.45*clamp(f.wear));R.m.color.copy(lineM.color);R.m.color.multiplyScalar?.(.6);span(R.L[0],A3,B3,w);span(R.L[1],B3,C3,w);R.H.forEach((h,i)=>{h.visible=i<Math.floor(f.wear*11+.3);if(!h.visible)return;const u=h.at*2,[p,q]=u<1?[A3,B3]:[B3,C3];va.lerpVectors(p,q,u%1);const l=(.05+.05*((i*.37)%1))*M*(1+far);D3.set(va.x+cos(h.a+t*.7)*l,va.y+(.6+.4*sin(t*9+i))*l,va.z+sin(h.a+t*.7)*l);span(h,va,D3,w*.6)})}
  const unstrung=snapped=>{if(!rope)return;if(snapped){whips.push({...rope,t:0,a:A3.clone(),b:B3.clone().lerp(C3,.3)})}else wor.remove(rope.g);if(!snapped)rope.m.dispose();rope=null};
  function whipping(dt){for(let i=whips.length;i--;){const w=whips[i];w.t+=dt;const u=w.t/.7;if(u>=1){wor.remove(w.g);w.m.dispose();whips.splice(i,1);continue}C3.lerpVectors(w.b,w.a,u*u);C3.y+=sin(u*PI)*.9*M;B3.lerpVectors(w.a,C3,.5);B3.x+=sin(u*19)*.3*M*(1-u);B3.y+=cos(u*14)*.35*M*(1-u);span(w.L[0],w.a,B3,.0004);span(w.L[1],B3,C3,.0004)}}
  function tussle(c,dt,e){const f=c.f,b=f.b;if(b.dead||b.away||b.bait?.st!=='fight'){stop();G.got('It’s gone');return G.touch()}
    b.sc=null;f.deep=max(0,-hw(b.x,b.z)*U);const how=FT.step(dt,hauling);if(how)return ends(c,b,how);if(c.down>0&&(c.down-=dt)<=0){G.wash(b.x,b.z,.9);G.ripple(b.x,b.z,1);G.sound('splash',1,.9,[b.x,wl(b.x,b.z),b.z])}
    c.x=b.x+cos(b.yaw)*b.size*.4;c.z=b.z-sin(b.yaw)*b.size*.4;const rod=c.kind_==='rod',bend=clamp(f.ratio),[hx,hz]=fwd(e,rod?1.7-.35*bend:.5),hy=e.y+(rod?2-.7*bend:1.15)*M,y=min(wl(c.x,c.z),b.y+b.size*.1),sag=f.T>.05?0:.006+clamp((f.out-hypot(b.x-e.x,b.z-e.z)*U)*.5,0,.9)*M,sh=bend>.55?(bend-.55)*.003*sin(c.t*55):0,hot=clamp((f.ratio-.75)/.45);
    lineM.color?.setRGB(lerp(PALE[0],RED[0],hot),lerp(PALE[1],RED[1],hot),lerp(PALE[2],RED[2],hot));c.o.position.set(c.x,y-(c.lu?.05*M:0),c.z);c.l.visible=false;A3.set(hx,hy,hz);if(f.snag)B3.set(f.snag.x,max(ht(f.snag.x,f.snag.z)+.01,wl(f.snag.x,f.snag.z)+f.snag.top*.8/U),f.snag.z);else B3.set((hx+c.x)/2+sh,(hy+y)/2-sag+sh,(hz+c.z)/2);C3.set(c.x,f.air>0?max(y,b.root?.position.y??y):y+.002,c.z);strung(f,c.t,1+hypot(b.x-e.x,b.z-e.z)*.5);
    if(f.going&&(c.sp=(c.sp||0)-dt)<=0){c.sp=.35;if(f.deep<2.5||f.vig<.5)G.ripple(b.x,b.z,.4+.5*bend)}}

  /* ---------------- things left in the water ----------------
     D.traps: k 0 a basket, 1 a line tied to a stone, 2 a curve of stones on the beach, 3 a spear you threw, 4 a pool in the bank, 5 stakes, 6 a standing net, 7 a brush pile, 8 a length of fence. n: bait left. h: 1 once the tide has been over the stones. food: the fish in it, whole.
     A fish in a basket or behind a wall is alive, so it doesn't go off */
  const STILL={holds:0,size:[0,0]},TR=()=>D().traps,sort=o=>[F.trap,F.setline,F.wall,F.trap,F.pool,F.weir,WAYS.gill,STILL,STILL][o.k],BE=o=>o.u?[0,0,F.better.wall,0,F.better.pool,F.better.weir][o.k]||0:0,room=o=>sort(o).holds+(o.k?BE(o).room||0:F.tackle.trap.room[o.u||0]),apt=o=>1/(o.k?BE(o).soon||1:F.tackle.trap.soon[o.u||0]),steered=o=>o.k!==5&&TR().some(q=>q.k===5&&hypot(q.x-o.x,q.z-o.z)<F.weir.guides*M)?TR().some(q=>q.k===5&&q.u&&hypot(q.x-o.x,q.z-o.z)<F.weir.guides*M)?F.better.weir.steer:F.weir.steer:WY.steers(o),mouth=o=>[o.x+sin(o.a)*1.4*M,o.z+cos(o.a)*1.4*M];
  // A spear you threw stands in the bed where the water is shallow. Where it is deeper the shaft lifts it and it floats, in the same place. It never comes to you (Vin): you go and get it
  const lies=new Map,A_=F.adrift,deepAt=(x,z)=>-hw(x,z)*U;
  function pose(o){const m=lies.get(o),{x,z}=o,g=ht(x,z);if(deepAt(x,z)>A_.deep){m.position.set(x,max(g+.05*M,wl(x,z)+.02*M+.03*M*sin(D().t*2+x*90)),z);m.rotation.set(PI/2-.12,(o.a||0)+.15*sin(D().t*.7),0,'YXZ')}else{m.position.set(x,g+.6*M,z);m.rotation.set(.35,o.a||0,.2)}}
  const afloat=()=>{for(const o of lies.keys())if(TR().includes(o))pose(o);else lies.delete(o)};
  function show(o){G.hide(o);const m=G.show(o,o.k===3?SPEARS[o.s]||'spear':['fishtrap','setline','fishwall','','fishpool','weir','setnet','brush','fence'][o.k]+(o.u&&(o.k===2||o.k>3)?'1':''));if(!o.k&&o.u)m.scale.setScalar(1+.12*o.u);if(o.k===3){if(o.food.length){const f=new T.Mesh(G.shape('fish'),mat);f.position.y=-.1*M;f.scale.setScalar(1.6);m.add(f)}lies.set(o,m);pose(o)}else if(o.food.length&&o.k!==1)for(let i=0;i<min(3,o.food.length);i++){const f=new T.Mesh(G.shape('fish'),mat);f.position.set((i-1)*.16*M,(o.k===2?.06:o.k===4?.13:o.k===6?.5:.16)*M,(o.k===2?.1*i:o.k===6?.6*(i-1):0)*M);f.rotation.y=i;m.add(f)}return m}
  // what has bait on it, for the fish that are about. The bait in a trap lies on the bed
  const BT=biting({beasts:G.beasts,hw,now:()=>G.now(),me,mine:b=>G.mine(b),take:b=>G.take(b),night:()=>G.night(),dim:()=>G.dim(),level:lv,sheet:G.sheet,spook:(...a)=>G.spook(...a)}),lays=new WeakMap;
  const baited=()=>{const L=cast?[cast]:[];for(const o of TR()){if(!(o.n>0)||o.k!==0&&o.k!==1&&o.k!==4||!G.tends(o.x,o.z))continue;const[x,z]=o.k===4?mouth(o):[o.x,o.z];if(hw(x,z)>-.004||G.iced(x,z))continue;let c=lays.get(o);if(!c)lays.set(o,c={o,t0:D().t,take:b=>caught(o,b)});c.x=x;c.z=z;c.kind=BAITS[o.b||0];c.up=o.k===1?.3:.1;c.t=D().t-c.t0;c.full=o.food.length>=room(o);L.push(c)}return L};
  // a fish goes into a trap, or takes what is on a line that was left. It is gone from the water, and it is that one that is in there
  function goesIn(o,b){if(!G.take(b,1))return false;o.food.push({from:b.id,diet:G.diet(b.id),f:1,c:0,w:+len(b).toFixed(2)});G.wash(b.x,b.z,.5);G.carried(b);show(o);G.touch();return true}
  function caught(o,b){const S=sort(o).size,L=len(b);if(o.food.length>=room(o))return false;const ate=()=>{o.n=max(0,o.n-1);G.touch()};if(o.k===1){if(L<S[0]){if(random()<.3)ate();return false}ate();if(L>S[1]||random()>F.setline.odds){G.spook(b,o.x,o.z,.5);return false}return goesIn(o,b)}
    if(L<S[0]||L>S[1]||random()>.7)return false;if(random()<.5)ate();return goesIn(o,b)}
  const put=o=>{o.x=+o.x.toFixed(4);o.z=+o.z.toFixed(4);o.food??=[];TR().push(o);show(o);if(TR().length>F.most){const i=TR().findIndex(q=>q!==o&&q.k!==3&&!q.food.length);lift(TR()[max(0,i)])}G.touch();G.save()},lift=o=>{const i=TR().indexOf(o);if(i>=0)TR().splice(i,1);G.hide(o);G.touch()};
  const clear=(x,z,k=0)=>TR().length<F.most&&!TR().some(o=>o.k!==3&&hypot(o.x-x,o.z-z)<((o.k===5)!==(k===5)?1.5:3)*M);
  // The spear comes back to his hand with whatever is on it. What he has no room for he lays on the bank, or, out in the water, keeps on the spear until he can
  function pickUp(o){const d=D(),L=o.food.splice(0),id=L[0]?.from;let n=0;for(const p of L)if(G.foodRoom()>0&&G.takeFood(p))n++;else if(!G.lay(p)){const S=d.speared??=[];if(S.length<A_.most)S.push(p)}
    if(id){G.got('+ '+id+(L.length>1?', '+L.length+' pieces':'')+(d.speared?.length?', on the spear':n<L.length?', on the ground':''));G.gest?.('prize:fish',1.6);if(!d.held)d.held='food'}
    const k=SPEARS[o.s]||'spear';if(G.room(k)){const h=d.held;lift(o);G.give(k,1,!!id);if(!h||h==='food')d.held=k}else if(id)show(o);G.touch()}
  function unload(dt){const S=D().speared;if(!S?.length)return;for(const p of[...S]){G.age(p,dt);if(G.foodRoom()>0?G.takeFood(p):G.lay(p)){S.splice(S.indexOf(p),1);G.touch()}}}
  // the fish out of a trap. Each is whole
  function empty(o){let n=0;while(o.food.length){const p=o.food[0],k=cutsOf(p.from,p.w),room=G.foodRoom();if(room<k)break;o.food.shift();{pocket(p.from,k,p.f,p.w||ROW[p.from]?.[2]);const d=D();d.killed[p.from]=(d.killed[p.from]||0)+1;if(ROW[p.from])G.spotted(ROW[p.from]);G.practise(2)}n++}if(o.food.length)G.got('You can’t carry any more food');show(o);G.touch();return n}
  let sec=0,robT=0,BTon=0;
  // one that only happens to swim by the way into a trap may go in
  function passing(s){for(const o of TR()){if(o.k!==0&&o.k!==4&&o.k!==5||!G.tends(o.x,o.z)||o.food.length>=room(o))continue;const X=sort(o),[x,z]=o.k===4?mouth(o):[o.x,o.z];if(hw(x,z)>-.004||G.iced(x,z))continue;const p=1-exp(-s*X.odds*apt(o)*steered(o));for(const b of[...G.beasts])if(live(b)&&!b.away&&!b.bait&&hypot(b.x-x,b.z-z)*U<X.near&&len(b)>=X.size[0]&&len(b)<=X.size[1]&&random()<p&&o.food.length<room(o))goesIn(o,b)}}
  function world(dt){flying(dt);{const L=baited();if(L.length||BTon){BT.step(dt,L);BTon=L.length}}afloat();WY.world(dt);for(const b of G.beasts){const o=b.q[0]?.robs;if(!o||b.q[0].pose!=='feed'||b.dead)continue;const q=b.q[0];q.n=(q.n||0)+dt;if(q.n<2.5)continue;q.n=0;if(!TR().includes(o)||!o.food.length){q.t=0;continue}o.food.shift();b.hunger=max(0,b.hunger-.35);G.learn(b,'fed',o);if(o.k===0&&b.size>.1&&random()<F.tackle.trap.wreck[o.u||0]){lift(o);for(let i=0;i<2;i++)G.drop('stick',o.x+rnd(-.03,.03),o.z+rnd(-.03,.03));q.t=0}else show(o);G.touch()}
    if((sec+=dt)<1)return;const s=sec;sec=0;passing(s);const look=(robT-=s)<=0;if(look)robT=3;const e=me();
    for(const o of[...TR()]){if(!G.tends(o.x,o.z))continue;const h=hw(o.x,o.z),sea=salt(o.x,o.z),X=sort(o);
      if(o.k===3){for(const p of o.food)G.age(p,s);continue}
      if(o.k===1||o.k===6)for(const p of o.food)G.age(p,s*.5);else if(o.k!==4&&h>(o.k===2?.004:-.004))for(const p of o.food)G.age(p,s);
      if(o.k===2||o.k===4&&sea){if(h<(o.k===4?-.006:-.012)){o.h=1;/* what you leave behind the stones may be gone with the next tide */if(o.food.length&&random()<s/90){o.food.shift();show(o);G.touch()}}else if(o.h&&h>(o.k===4?-.002:-.007)){/* small fish come in over the sand with the water, and some don't get back out */o.h=0;const S=X.size;for(const b of[...G.beasts]){if(o.food.length>=room(o))break;if(!live(b)||b.away||b.dom!=='sea'||len(b)<S[0]||len(b)>S[1])continue;const d=hypot(b.x-o.x,b.z-o.z)*U/F.wall.from;if(d<1&&random()<min(.95,F.wall.odds+(BE(o).odds||0)+(o.n>0?.2:0))*(1-.6*d)&&goesIn(o,b))o.n=max(0,(o.n||0)-1)}}}
      // Things that live on fish find them. They keep off while you stand there
      if(look&&o.food.length&&!(e&&!e.dead&&hypot(e.x-o.x,e.z-o.z)<4*M))for(const b of G.beasts){if(!b.near||b.dead||b.bad||!G.mine(b)||b.dom!=='amph'&&b.dom!=='land'||b.mine||b.met||b.prey_||b.chaser||b.with||b.pose==='sleep'||b.hunger<.35||b.q[0]?.cur||b.q[0]?.hunt||b.q[0]?.raid||b.q.some(q=>q.robs)||!/fish|meat|anything/.test(G.eatsOf(b))||hypot(b.x-o.x,b.z-o.z)>.9||!b.ok(o.x,o.z)||random()>F.rob*(BE(o).rob||1)*(1+b.hunger))continue;
        b.lk=0;b.q=[{go:[o.x+rnd(-.01,.01),o.z+rnd(-.01,.01)],txt:'Nosing after trapped fish',run:.9},{pose:'feed',t:rnd(5,10),txt:'Helping itself to your fish',robs:o,face:[o.x,o.z]}];break}}}

  /* ---------------- what you can do ---------------- */
  const act=(n,w,t,how,f,x={})=>({n,w,f:()=>G.act(x.txt||'',t,how,f),...x});
  // what stands in front of you in the water
  function at(o){const there=()=>TR().includes(o),L=[],B=D().bag;if(o.k===3)return L;if(o.k>6||o.k===6&&!o.food.length)return WY.at(o);
    if(o.k===1){L.push(act('Pull the line in','*',1.6,'grab:reel',()=>{if(!there())return;const L=o.food.length?ROW[o.food[0].from]?.[2]||.3:0;if(L&&!empty(o))return;const got=G.give('line');if(L&&!o.food.length&&gear().hook>=0&&dulled(L))G.got('That was the end of the hook');if(got&&!o.food.length)lift(o)}));return L}
    if(o.food.length)L.push(act('Take the fish out','*',1.2,'grab:pick:fish',()=>{if(there())empty(o)},{now:1,auto:G.wants?.()??G.foodRoom()>0}));
    if((!o.k||o.k===4)&&!(o.n>0)&&baitOf())L.push(act('Put some bait in','food',1,'grab:put:food0',()=>{if(there()&&!(o.n>0)){o.n=bait();o.b=BAITS.indexOf(sort_);lays.delete(o);G.touch()}},{auto:baitOf()?.from==='guts'||D().food.length>G.spareFood||G.isBug(baitOf())&&D().belly>G.starving}));
    // built better where it stands
    if(!o.u&&(o.k===2||o.k===4||o.k===5)&&lv()>=2){const Q=[0,0,F.better.wall,0,F.better.pool,F.better.weir][o.k],q=Q.stone?'stone':'fibre',n=Q[q];if((G.kit()[q]||0)>=n)L.push(act(o.k===2?'Pile it higher':o.k===4?'Line the pool':'Weave the stakes',q,8,'mud:'+(q==='stone'?'lay:stone':'weave:fibre:stick'),()=>{if(!there()||o.u||(G.kit()[q]||0)<n)return;G.use(q,n);o.u=1;show(o);G.practise(2);G.touch()},{now:1}))}
    if(!o.food.length&&o.k!==6&&G.still()>1)L.push(o.k===4?act('Fill the pool in','-',5,'mud:scoop',()=>{if(there()&&!o.food.length)lift(o)},{low:1}):o.k===5?act('Pull the stakes out','-',4,'mud:tug:stick',()=>{if(!there()||o.food.length)return;lift(o);G.give('stick',F.weir.sticks);if(o.u)G.give('fibre',F.better.weir.fibre)},{low:1}):o.k?act('Take the stones back','-',4,'mud:lift:stone',()=>{if(!there()||o.food.length)return;lift(o);G.give('stone',F.wall.stones+(o.u?F.better.wall.stone:0))},{low:1}):act('Lift the trap out','-',1.2,'grab:lift:fishtrap',()=>{if(there()&&!o.food.length&&G.give('fishtrap'))lift(o)}));return L}
  // one that is played in close can have a spear put in it, and that takes the fight out of it. Not the line in his other hand
  function spearing(e){const f=cast.f,b=f.b,K=G.kit(),k=[...SPEARS].reverse().find(k=>K[k]>0);if(!k||f.vig<.15||cast.cut>cast.t||hypot(b.x-e.x,b.z-e.z)*U-len(b)*.3>G.reachOf(k))return[];return[{n:'Spear it',w:k,now:1,f:()=>{if(!cast?.f||cast.f!==f)return;cast.cut=cast.t+1.6;G.gest?.('jab:'+k,.7);FT.stab();G.wash(b.x,b.z,1);G.sound('splash',1.3,.9,[b.x,wl(b.x,b.z),b.z]);b.blood=45;G.touch()}}]}
  function options(e){if(e.up||e.face||e.lie||e.held)return[];if(cast)return cast.f?[{n:'Hold to pull',w:'*',first:1,now:1,f(){}},...spearing(e)]:[{n:cast.bite>0?'Pull! It’s biting':'Pull the line in',w:'*',first:1,now:1,f:pull}];
    const L=[],d=D(),k=d.held,B=d.bag,K=G.kit(),wet=wade(e);
    if(k==='lure'&&(B.line||B.rod)&&water(e,myRig(B.rod?'rod':'line').cast))L.push({n:'Throw the lure in',w:k,now:1,f:()=>throwIn(k)});
    if(k==='line'||k==='rod'){const p=gear().hook<0?null:water(e,myRig(k).cast);if(p){L.push({n:'Throw the line in',w:k,now:1,f:()=>throwIn(k)});if(k==='line'&&K.stone&&(d.baited>0||baitOf())&&!G.iced(...p)&&clear(...p))L.push(act('Leave the line in',k,2.5,'mud:tie:line:stone>cast:stone',()=>{const q=water(me(),myRig('line').cast);if(!q||!D().bag.line||!G.kit().stone||!clear(...q))return;const n=D().baited>0?D().baited:onHook(),b=BAITS.indexOf(D().baitk||'bug');if(!n)return;D().baited=0;G.use('line');G.use('stone');put({x:q[0],z:q[1],a:e.yaw,k:1,n,b})}))}}
    if(k==='fishtrap'&&K.stone){const p=water(e,1.6,.012,.06);if(p&&!G.iced(...p)&&clear(...p))L.push(act('Sink the trap',k,2.5,'mud:put:fishtrap',()=>{const q=water(me(),1.6,.012,.06);if(!q||!D().bag.fishtrap||!G.kit().stone||!clear(...q))return;G.use('fishtrap');G.use('stone');put({x:q[0],z:q[1],a:me().yaw,k:0,n:0,u:gear().trap||0})}))}
    if(k==='torch'&&G.flaming()>0&&G.night()>.4){const s=SPEARS.find(q=>B[q]&&q!=='harpoon');if(s&&ahead(e,G.reachOf(s),F.jab.cone))L.push({n:'Jab at the fish',go:1,w:'*',now:1,f:()=>G.jab(s)})}
    if(wet){const b=ahead(e,F.hand.reach,1.2,F.hand.longest)||G.nearL().find(b=>live(b)&&WY.stunned(b)&&hypot(b.x-e.x,b.z-e.z)*U<F.hand.reach*1.4);if(b&&!isSpear(k)&&k!=='net')L.push(act('Grab the fish',k==='torch'?'-':undefined,.4,'grab:catch',()=>snatch(b)));if(k==='stone'&&hw(e.x,e.z)>-.03)L.push(act('Slam the stone down',k,.8,'grab:slam:stone',slam));
      if(!salt(e.x,e.z)&&bankBy(e)&&since(spot('u',e.x,e.z,1.5))>F.under.back)L.push(act('Feel under the bank',undefined,2.2,'grab:grope',feel))}
    if(shelly(e)&&G.still()>.6&&since(spot('s',e.x,e.z,2.5))>F.shells.back)L.push(act('Feel about for shells',undefined,2,'grab:grope',shells,{auto:G.wants?.()??G.foodRoom()>0}));
    if(k==='stone'&&lv()>=1&&salt(e.x,e.z)&&(K.stone||0)>=F.wall.stones&&G.still()>.6){const[x,z]=fwd(e,1.5),h=hw(x,z);if(abs(h)<.03&&G.slope(x,z)<.35&&salt(x,z)&&G.floods(x,z,F.wall.up)&&clear(x,z))L.push(act('Pile a tide wall',k,10,'mud:lay:stone',()=>{if((G.kit().stone||0)<F.wall.stones||!clear(x,z))return;G.use('stone',F.wall.stones);put({x,z,a:e.yaw,k:2,h:0});G.practise(3)},{txt:'Piling stones'}))}
    if(k==='stick'&&lv()>=1&&G.still()>.6){const p=bank(e);if(p&&clear(...p,4))L.push(act('Dig a fish pool',k,14,'mud:dig:stick>scoop',()=>{const q=bank(me());if(!q||!clear(...q,4))return;put({x:q[0],z:q[1],a:q[2],k:4,n:0,h:0});G.practise(3)},{txt:'Digging a pool'}));
      if(hw(e.x,e.z)<.015&&!salt(e.x,e.z)&&(K.stick||0)>=F.weir.sticks){const[x,z]=fwd(e,1.4),h=hw(x,z);if(h<-.006&&h>-.05&&!salt(x,z)&&!G.iced(x,z)&&clear(x,z,5))L.push(act('Push stakes in',k,10,'mud:stake:stick',()=>{if((G.kit().stick||0)<F.weir.sticks||!clear(x,z,5))return;G.use('stick',F.weir.sticks);put({x,z,a:e.yaw,k:5});G.practise(3)},{txt:'Pushing stakes in'}))}}
    L.push(...WY.options(e,k,K));return L}
  // low, dry ground right beside water, and which way the water is. Looks where you're facing first, then to either side
  function bank(e){for(const[d,s]of[[1.1,0],[.4,0],[1.8,0],[.2,1],[.2,-1]]){const[fx,fz]=fwd(e,d),x=fx+cos(e.yaw)*s*M,z=fz-sin(e.yaw)*s*M,h=hw(x,z);if(h<.001||h>.035||G.slope(x,z)>.45||!G.inside(x,z)||salt(x,z)&&!G.floods(x,z,F.pool.up))continue;for(let i=0;i<12;i++){const a=e.yaw+PI+(i%2?1:-1)*ceil(i/2)*PI/6;if(hw(x+sin(a)*1.4*M,z+cos(a)*1.4*M)<-.004)return[x,z,+a.toFixed(3)]}}return null}
  // the round button, with something to fish with in your hand. True if that was what it did
  function use(k,e){if(cast){pull();return true}if(k==='line'||k==='rod'||k==='lure'){throwIn(k);return true}if(WY.use(k,e))return true;if(k==='net'){scoop(e);return true}return isSpear(k)&&hurl(e,k)}
  let sp_=0;function step(dt,e){whipping(dt);fish(dt,e);WY.step(dt,e);if((sp_+=dt)>1){unload(sp_);sp_=0}if(e.up||e.face||e.lie||e.held)return;for(const o of[...TR()])if(o.k===3&&(o.food.length||G.room(SPEARS[o.s]||'spear')))if(hypot(o.x-e.x,o.z-e.z)<A_.reach*M)pickUp(o)}
  // what draws a calm fish: bait thrown in, or a light over the water at night
  function lure(b){const e=me();if(e&&!e.dead&&G.night()>.4&&D().held==='torch'&&G.flaming()>0){const d=hypot(e.x-b.x,e.z-b.z);if(d<7*M&&d>1.7*M)return{x:e.x+(b.x-e.x)/d*1.6*M,z:e.z+(b.z-e.z)/d*1.6*M}}return WY.draw(b)}
  const WY=ways(G,{TR,put,lift,show,act,grab,haul,spot,mid,since,spend,fwd,wade,salt,lv,ahead,live,len,water,bait,baitOf,lead,gear,pickUp,goesIn,sort,room,most:F.most});
  return{lifts,bites:BT,haul:tugs,/* the press that ended a fight isn't the start of something else */spent:()=>{const s=spent;spent=0;return!!s},get fight(){return FT.on},barbed,runs:b=>b.P.fishy&&len(b)<F.throw.small,/* a spear goes straight through one this small, and it stays on it */lay:(k,x,z)=>put({x,z,a:random()*6,k:3,s:max(0,SPEARS.indexOf(k)),food:[]}),fit,fitted,plain,about,gear,options,at,use,mark,struck,lands:F.jab.lands,step,world,stop:()=>{stop();WY.stop()},fenced:WY.fenced,ways:WY,buoy:()=>{const B=F.tackle.buoy,n=gear().buoy||0;return{n,tires:B.tires[n],rest:B.rest[n],bleed:B.bleed[n]}},land,show,lure,find:go=>{for(const o of TR())if(o.k!==3)go('trap',o,o.x,o.z,o.k===1?3.2:2.4,o.k===2?.03:0,-.5)},get out(){return!!cast},get cast(){return cast},get air(){return air.length}}}

// what each thing looks like, in metres. s: the ways of making shapes in camp.js
export const shapes=({T,paint,fuse,rod,lump,wrapOf,GREY,PALE})=>{const CORD='#b39a5a',WEAVE='#94803f',hoop=(r,x,c)=>paint(new T.TorusGeometry(r,.014,5,14).rotateY(PI/2).translate(x,r*.95,0),c,.2),coil=(r,n,c)=>Array.from({length:n},(_,i)=>paint(new T.TorusGeometry(r+.004*i,.005,4,14).rotateX(PI/2+.12*(i-1)).translate(0,.01*i,0),c,.2));
  const curve=n=>{const L=[];for(let j=0;j<n;j++)for(let i=0;i<15-j;i++){const a=PI+(i+j*.5)/14*PI;L.push(lump(.15-.02*j,GREY,.75).rotateY(i*1.7+j).translate(cos(a)*1.1,.07+.15*j,sin(a)*1.1))}return fuse(L)};
  const pond=up=>{const L=[paint(new T.CylinderGeometry(.82,.82,.02,20).translate(0,.1,0),'#2f4a4c',.05),paint(new T.BoxGeometry(.34,.02,.9).translate(0,.09,1.1),'#2f4a4c',.05)];for(let i=0;i<18;i++){const a=.32+i/17*(2*PI-.64);L.push(lump(.24,i%3?'#5d4a35':'#6b563d',.8).rotateY(i*2.1).translate(sin(a)*.95,.06,cos(a)*.95))}for(const s of[-1,1])for(let j=0;j<2;j++)L.push(lump(.15,'#5d4a35',.8).translate(s*.32,.04,1.2+.3*j));if(up)for(let i=0;i<16;i++){const a=.34+i/15*(2*PI-.68);L.push(lump(.13,GREY,.8).rotateY(i*1.3).translate(sin(a)*.74,.13,cos(a)*.74))}return fuse(L)};
  const fence=up=>{const L=[],S=(x,z,i)=>L.push(paint(new T.CylinderGeometry(.018,.028,1.7,5).rotateZ(.09*sin(i*5.1)).rotateX(.09*sin(i*3.3)).translate(x,.72+.06*sin(i*7),z),i%3?'#7a5a3c':'#8a6a48',.2));let n=0;for(const s of[-1,1])for(let i=0;i<9;i++)S(s*(.16+i*.17),.1+i*.1,n++);for(let i=0;i<9;i++){const a=PI*(.62+i/8*.76*1);S(sin(a*2-PI)*.42,-.3+cos(a*2-PI)*-.36,n++)}if(up)for(const s of[-1,1])for(let j=0;j<5;j++)L.push(paint(new T.CylinderGeometry(.016,.016,1.6,4).rotateZ(PI/2).rotateY(-s*Math.atan2(.1,.17)).translate(s*.84,.2+.2*j,.5),j%2?'#94803f':'#7a6433',.2));return fuse(L)};
  return{cord:()=>fuse(coil(.045,4,CORD)),gorge:()=>fuse([0,1,2].map(i=>paint(new T.CylinderGeometry(.002,.006,.09,5).rotateZ(1.4+.2*i).translate(0,.01*i,.02*(i-1)),'#d9cba8',.12))),hook:()=>fuse([paint(new T.TorusGeometry(.02,.005,5,12,3.6).rotateZ(PI).translate(0,.02,0),'#d9cba8',.1),paint(new T.CylinderGeometry(.005,.006,.05,5).translate(.02,.045,0),'#d9cba8',.1)]),
    line:()=>fuse([...coil(.05,5,CORD),paint(new T.CylinderGeometry(.002,.006,.07,5).rotateZ(1.2).translate(.06,0,0),'#d9cba8',.1)]),rod:()=>fuse([rod(2.1,.013),wrapOf(-.55,.018),paint(new T.CylinderGeometry(.002,.002,.6,3).translate(.02,.75,0),CORD)]),
    net:()=>{const L=[rod(1.1,.016).translate(0,-.1,0),paint(new T.TorusGeometry(.2,.01,5,18).translate(0,.62,0),'#7a5a3c',.2)];for(let i=-3;i<=3;i++){const w=.2*Math.sqrt(1-(i/4)**2);L.push(paint(new T.CylinderGeometry(.003,.003,w*2,3).translate(i*.05,.62,-.03),CORD),paint(new T.CylinderGeometry(.003,.003,w*2,3).rotateZ(PI/2).translate(0,.62+i*.05,-.03),CORD))}return fuse(L)},
    leister:()=>fuse([rod(1.75,.014),wrapOf(.84,.022),...[-1,0,1].map(i=>paint(new T.CylinderGeometry(.003,.009,.28,5).rotateZ(-i*.2).translate(i*.035,.98,0),'#d9cba8',.12))]),
    // lying on its side, wide mouth towards x
    fishtrap:()=>{const L=[hoop(.17,.36,WEAVE),hoop(.17,.16,CORD),hoop(.15,-.05,WEAVE),hoop(.11,-.26,CORD),hoop(.05,-.42,WEAVE),hoop(.07,.2,WEAVE)];for(let i=0;i<12;i++){const a=i*PI/6;for(const[x0,r0,x1,r1]of[[.36,.17,-.05,.155],[-.05,.155,-.42,.05],[.36,.17,.2,.07]]){const g=new T.CylinderGeometry(.007,.007,1,4),p=new T.Vector3(x0,.165+cos(a)*r0,sin(a)*r0),q=new T.Vector3(x1,.165+cos(a)*r1,sin(a)*r1),d=q.clone().sub(p);g.scale(1,d.length(),1).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())).translate((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2);L.push(paint(g,i%2?WEAVE:'#7a6433',.2))}}return fuse(L)},
    setline:()=>fuse([lump(.09,GREY).translate(0,.05,0),wrapOf(.06,.07),paint(new T.CylinderGeometry(.005,.005,.5,4).rotateZ(.35).translate(-.08,.28,0),CORD),paint(new T.CylinderGeometry(.018,.018,.22,6).rotateZ(1.2).translate(-.17,.52,0),PALE)]),
    // open towards the beach
    fishwall:()=>curve(2),fishwall1:()=>curve(3),
    // a ring of dug-out earth round still water, with the way in towards z
    fishpool:()=>pond(0),fishpool1:()=>pond(1),
    // two arms of stakes that close in on a small pen
    weir:()=>fence(0),weir1:()=>fence(1),
    ...wayShapes({T,paint,fuse,rod,lump,wrapOf,GREY,PALE,CORD}),
    fish:()=>fuse([paint(new T.SphereGeometry(.12,10,7).scale(1,.42,.25),'#8c979c',.1),paint(new T.ConeGeometry(.05,.09,4).scale(1,1,.25).rotateZ(-PI/2).translate(-.14,0,0),'#6f7b80',.1)]),
    float0:()=>paint(new T.CylinderGeometry(.006,.006,.09,4).rotateZ(1.3),'#7a5a3c',.1),float1:()=>paint(new T.BoxGeometry(.07,.03,.05).rotateZ(.3),'#8a5f3a',.25),
    float2:()=>fuse([paint(new T.CapsuleGeometry(.02,.07,4,8).rotateZ(.25),'#e0cfa0',.1),paint(new T.SphereGeometry(.021,8,5,0,6.3,0,1.6).translate(-.01,.04,0),'#a5402a',.1)])}};
