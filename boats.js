// Boats: a log raft, a bundle of stems, a wicker boat with a hide skin, and a trunk hollowed out. Making one, getting it to the water, paddling it, and what goes wrong.
// camp.js calls boating() once with what it needs to know about the world. life.js hands over the walking while ME.boat is set: sail() moves the boat and you with it.
// What rests on something real: hide over a woven frame (coracles, bull boats) is light enough to carry on your back, spins at every stroke and has to be greased or it lets water in. Bundles of stems float because of the air in them, and soak it up, so they sit lower by the hour.
// Dugouts were burnt and scraped hollow, and are fast and straight but roll. A raft can't be tipped over, and is slow and heavy. The oldest boat ever found is a dugout. All the numbers are guesses. Nobody was there in the Triassic to build any of them.
import {knack,takeOff,TREE,barKg,DRAG,tugOf,laden} from './rules.js?v=1924300000';
const {sin,cos,PI,hypot,min,max,abs,random,atan2,floor,round}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>atan2(sin(a),cos(a));
// long, wide, floor: metres, floor being how high you sit or stand above its lowest point. draft: how deep it lies. speed: metres a second with a paddle, for a beginner. hands: how much of that without one. turn: radians a second. quick: how soon it answers
// spin: how much each stroke swings it round. sway: how much waves, a sharp turn and a sudden movement tip it. At 1 it goes over. wind: how far the wind carries it. seats. pace: how fast you walk with it. back: you carry it on your back
export const BOATS=[
  {k:'raft',n:'raft',long:3.2,wide:1.75,floor:.4,draft:.24,speed:.95,hands:.45,turn:.75,quick:.7,spin:0,sway:[.25,0,.1],wind:.1,seats:3,pace:.32,back:0,gives:{log:4,stick:3}},
  {k:'float',n:'float',long:2.7,wide:.95,floor:.4,draft:.24,speed:.8,hands:.75,turn:1.2,quick:1.4,spin:0,sway:[.5,.2,.35],wind:.08,seats:1,pace:.8,back:1,gives:{fibre:8}},
  {k:'coracle',n:'wicker boat',long:1.45,wide:1.3,floor:.22,draft:.15,speed:1.15,hands:.4,turn:2.6,quick:2,spin:.9,sway:[.6,.15,.55],wind:.22,seats:1,pace:.85,back:1,gives:{stick:6,rawhide:1}},
  {k:'dugout',n:'dugout',long:4.8,wide:.78,floor:.3,draft:.23,speed:2.2,hands:.35,turn:.6,quick:.6,spin:.05,sway:[.55,.55,.45],wind:.05,seats:2,pace:.28,back:0,gives:{split:4}},
  // not a boat at all, but it is made, dragged, left and found again like one. land: it never floats, and is pulled along behind on a strap. own: what it weighs, in kilos. What goes on it is a store like any other, but it goes by weight: as much as he is strong enough to pull
  {k:'sled',n:'sled',long:1.7,wide:.85,floor:.2,draft:9,speed:0,hands:0,turn:1,quick:1,spin:0,sway:[0,0,0],wind:0,seats:1,pace:.92,back:0,land:1,own:10,gives:{bigbone:2,stick:4}},
  // and nothing under it at all: what he has by the end and pulls over the ground. bare: it is only there while he has hold of it
  {k:'drag',n:'load',long:1.5,wide:.7,floor:.1,draft:9,speed:0,hands:0,turn:1,quick:1,spin:0,sway:[0,0,0],wind:0,seats:1,pace:.92,back:0,land:1,bare:1,own:0,gives:{}},
  // a trunk, or a length of one, with its own length in metres (l) and radius (q). It stays a trunk when he lets go of it
  {k:'trunk',n:'trunk',long:3,wide:.3,floor:.3,draft:9,speed:0,hands:0,turn:1,quick:1,spin:0,sway:[0,0,0],wind:0,seats:1,pace:.92,back:0,land:1,bare:1,whole:1,own:0,gives:{}}];
// what is on it, in kilos. How fast you get along with it behind you comes out of the one sum for all weight, strain in rules.js
export const cargoKg=o=>laden(o.bag||{},o.food||[]);
export const HULLS=BOATS.map(b=>b.k),AFLOAT=BOATS.filter(b=>!b.land).map(b=>b.k);
export const WATERS={
  leak:75,sealed:2600,   // seconds for a hide boat with nothing rubbed into it to fill, and for what you rub in to wear off
  soak:1100,dry:500,     // for a bundle of stems to be soaked through, and to dry out again on land
  bail:[24,11],waves:150,// to empty one with your hands and with a bowl, and for rough water to fill one with low sides
  sink:.14,sog:.2,       // how much deeper it lies when full, or soaked through, in metres
  hollow:170,burnt:3,    // of work with an axe to hollow out a trunk, and how much faster fire does it
  chip:8,                // seconds at a go
  reach:1.7,shore:14,    // metres: how near you have to be to one, and how near water has to be for him to think of building one
  over:.35};             // seconds past the point of no return
const SEALS={resin:1,gum:1,tallow:.8,grease:.6,oil:.5};
export const sealOf=bag=>Object.keys(SEALS).find(k=>bag[k]>0);
// how hard each stroke pushes: practice, a load and being out of breath all count
export const power=(K,{paddle=0,level=0,load=0,air=1}={})=>(paddle?1:K.hands)*(1+.3*knack(level))/(1+load/140)*(air<.05?.55:1);
// how far it is tipped, 1 being over. waves, turn, shock from 0 to 1
export const tipped=(K,{waves=0,turn=0,shock=0},level=0)=>(K.sway[0]*waves+K.sway[1]*turn+K.sway[2]*shock)/(1+level/20);
export const deepOf=(o,K=BOATS[o.k])=>K.draft+WATERS.sink*(o.w||0)+WATERS.sog*(o.t||0);
// one moment of it lying in the water. waves: 0 to 1. True when it has filled up
export function seep(o,dt,waves=0){const K=BOATS[o.k];if(K.k==='float'){o.t=min(1,(o.t||0)+dt/WATERS.soak);return o.t>=1}if(K.k==='raft')return false;
  let q=waves>.3?(waves-.3)/WATERS.waves:0;if(K.k==='coracle'){o.s=max(0,(o.s||0)-dt/WATERS.sealed);q+=(1-min(1,o.s*2.5))/WATERS.leak}o.w=min(1,(o.w||0)+q*dt);return o.w>=1}

export function boating(G){
  const {ht,hw,wl}=G,D=()=>G.data(),L_=()=>D().boats,kind=o=>{const K=BOATS[o.k];return K.whole?{...K,long:o.l,wide:2*o.q,floor:2*o.q}:K},weighs=o=>kind(o).whole?barKg(o.l,o.q):cargoKg(o)+kind(o).own,deep=(x,z)=>-hw(x,z)*U,lv=()=>G.level();
  let haul=null,tug=0,launch=0,hop=null,v=0,w=0,ph=0,tip=0,over=0,jolt=0,push=0,busy_='',went=0,far=9,drops=0;const at_=(o,d,s=0)=>[o.x+(-sin(o.a)*d+cos(o.a)*s)*M,o.z+(-cos(o.a)*d-sin(o.a)*s)*M];
  const floats=o=>o.g>=1&&deep(o.x,o.z)>deepOf(o)+.05&&!G.iced(o.x,o.z);
  // who has it: you, a friend, or nobody. A number left over from somebody who has gone counts for nothing
  const mine=o=>G.me()?.boat===o&&!G.me().pass||haul===o,rider=o=>o.r?G.crew().find(p=>p.n===o.r&&hypot(p.x-o.x,p.z-o.z)<14*M)||null:null,held=o=>mine(o)||!!rider(o);
  // how far a spot is from the side of it, in metres, and in which of its own directions
  const gap=(o,x,z)=>{const K=kind(o),X=(x-o.x)*U,Z=(z-o.z)*U,u=-X*sin(o.a)-Z*cos(o.a),s=X*cos(o.a)-Z*sin(o.a);return hypot(max(0,abs(u)-K.long/2),max(0,abs(s)-K.wide/2))};

  /* ---------------- how it looks where it lies ---------------- */
  const look=o=>kind(o).land?kind(o).k:kind(o).k+(o.k===3?min(4,floor(o.g*4+1e-6)):o.k===2&&o.s>.05?1:'');
  function show(o){const k=look(o),q=kind(o).whole?k+o.l.toFixed(2)+o.q.toFixed(3):kind(o).land?k+JSON.stringify(o.bag||{})+(o.food?.length||0):k,m=G.live.get(o);if(m&&m.userData.look===q){pose(o,0);return}G.hide(o);const n=G.show(o,k);n.rotation.order='YXZ';n.userData.look=q;if(kind(o).whole)n.scale.set(o.q,o.q,o.l);else if(kind(o).land)G.heap(n,o,kind(o).bare?.12:0);pose(o,0)}
  let clock=0;const bob=o=>{const r=rough(o.x,o.z);return[sin(clock*1.3+o.x*70)*(.012+.07*r),sin(clock*1.05+o.z*60)*(.012+.09*r)*(o.k?1:.5),sin(clock*.9+o.x*50)*(.01+.07*r)*(o.k?1:.5)]};
  // waves are for open water, and need a wind
  const rough=(x,z)=>clamp((G.gust(x,z)-.3)*1.25)*clamp((deep(x,z)-.4)/2.5);
  const slant=(o,K)=>{const[a,b]=at_(o,K.long*.35),[c,d]=at_(o,-K.long*.35);return atan2((ht(a,b)-ht(c,d))*U,K.long*.7)};
  function pose(o,dt){const m=G.live.get(o);if(!m)return;const K=kind(o);let x=o.x,z=o.z,a=o.a;const p=rider(o),me=G.me();
    if(p&&!mine(o)){const q=min(.5,performance.now()/1000-p.t);x=p.x+(p.vx||0)*q;z=p.z+(p.vz||0)*q;if(o.c&&K.back)return carried(m,K,p.x,p.y,p.z,p.yaw);if(o.c){const s=K.land?-1:1;x-=sin(p.yaw)*(K.long/2+.5)*M*s;z-=cos(p.yaw)*(K.long/2+.5)*M*s;a=p.yaw}
      else{const s=hypot(p.vx||0,p.vz||0),h=atan2(-(p.vx||0),-(p.vz||0));if(s>.012&&abs(wrap(h-o.a))<1.9)a=h;x+=sin(m.rotation.y)*aft(K)*-M;z+=cos(m.rotation.y)*aft(K)*-M}
      const k=dt?min(1,dt*8):1;if(hypot(x-m.position.x,z-m.position.z)<.3){x=lerp(m.position.x,x,k);z=lerp(m.position.z,z,k);a=m.rotation.y+wrap(a-m.rotation.y)*min(1,dt*3)}}
    else if(haul===o&&K.back&&me)return carried(m,K,me.x,me.y,me.z,me.yaw);
    const wet=deep(x,z)>deepOf(o)&&o.g>=1,ice=G.iced(x,z),deck=K.land?G.deck?.(x,z):undefined,[by,bp,br]=wet&&!ice?bob(o):[0,0,0],y=ice?wl(x,z):wet?wl(x,z)-(o.u?K.floor*.55:deepOf(o))*M+by*M:(deck??ht(x,z))+(o.u?0:.01*M);
    m.position.set(x,y+(o.u?K.floor*1.1*M:0),z);m.rotation.set(wet?bp*.6:deck!==undefined?0:slant(o,K),a,br+(o.u?PI:mine(o)&&me?.boat===o?roll():0))}
  function carried(m,K,x,y,z,yaw){m.position.set(x+sin(yaw)*.32*M,y+.95*M,z+cos(yaw)*.32*M);m.rotation.set(-PI/2+.15,yaw,0)}
  const roll=()=>tip*.42*(sin(clock*2.1)>-.2?1:.6)*(w<0?-1:1);
  // you sit towards the back of a long one, so that you see it in front of you
  const aft=K=>K.long>2?K.long*.2:.12;

  /* ---------------- getting in and out ---------------- */
  const able=e=>!e.vr&&!e.dead&&!e.up&&!e.face&&!e.lie&&!e.held&&!(e.under>0)&&G.hands()>0;
  const seat=(o,p)=>{const m=G.live.get(o),K=kind(o),s=p?-K.long*.24:aft(K),a=m&&p?m.rotation.y:o.a,x=m&&p?m.position.x:o.x,z=m&&p?m.position.z:o.z;return[x+sin(a)*s*M,z+cos(a)*s*M]};
  const deck=o=>max(wl(o.x,o.z)+(kind(o).floor-deepOf(o)+bob(o)[0])*M,o.t>.6||o.w>.75?-9:wl(o.x,o.z)+.02*M);
  function board(o){const e=G.me();if(!e||!able(e)||o.u||e.boat)return;const p=rider(o);if(p&&!mine(o)&&kind(o).seats<2)return;drop(0);e.pass=p?1:0;e.boat=o;e.vx=e.vz=0;e.climb=0;v=w=tip=over=jolt=push=0;hop={x:e.x,z:e.z,y:e.y,t:0};if(!e.pass){o.r=G.myN();o.m=0;o.c=0}G.wash(e.x,e.z,.4);D().done.boat=1;G.touch()}
  // to a spot on the bank, or over the side
  function leave(x,z,moor){const e=G.me(),o=e?.boat;if(!o)return;const p=e.pass;e.boat=null;e.pass=0;hop=null;busy_='';if(!p){o.r=0;o.m=moor?1:0;v=w=0}if(x!==undefined){e.x=x;e.z=z}e.peak=e.y;tip=0;G.touch();G.save()}
  const overboard=()=>{const e=G.me(),o=e.boat;for(const s of[1,-1])for(const d of[0,.8]){const p=at_(o,-aft(kind(o))+d,s*(kind(o).wide/2+.55));if(G.inside(...p)&&!G.solid(...p,.012,.3)&&!G.iced(...p))return p}return[e.x,e.z]};
  const out=()=>{const e=G.me();if(!e?.boat)return;const p=overboard();leave(...p);G.wash(...p,.7)};
  function capsize(sunk){const e=G.me(),o=e.boat,p=overboard();leave(...p);o.u=1;o.w=0;G.wash(...p,1);G.soak();e.red=max(e.red||0,.25);e.dunk=1;G.got(sunk?'It has filled up and gone from under you':'It has tipped over');try{navigator.vibrate?.([60,30,120])}catch{}show(o);G.touch()}
  // somewhere to step off, the way you are pushing
  function bank(o,e,dx,dz){const K=kind(o),a0=atan2(dx,dz);for(const t of[0,.35,-.35,.7,-.7])for(let d=.4;d<K.long/2+aft(K)+2;d+=.2){const x=e.x+sin(a0+t)*d*M,z=e.z+cos(a0+t)*d*M,h=hw(x,z)*U;if(h<-.55||h>.8||gap(o,x,z)<.25)continue;if(!G.inside(x,z)||G.solid(x,z,.012,.3)||G.slope(x,z)>1.3||G.blocks(e.x,e.z,x,z,e.y))break;return[x,z]}return null}
  function ashore(o,e,to){hop={x:e.x,z:e.z,y:e.y,t:0,to,done:()=>{const K=kind(o);leave(...to,1);
    // he hauls it up behind him, so that the tide doesn't have it
    const n=K.back?6:3,dx=(to[0]-o.x)/6,dz=(to[1]-o.z)/6;for(let i=0;i<n;i++){const x=o.x+dx,z=o.z+dz;if(hw(x,z)>.02||G.solid(x,z,.01,.3)||gap({...o,x,z},...to)<.15)break;o.x=x;o.z=z}o.w=0;G.gest('tug',.8);G.wash(o.x,o.z,.4);show(o)}}}

  /* ---------------- on the water ---------------- */
  const paddle=()=>D().bag.paddle>0,bow=(o,x,z,d)=>[x-sin(o.a)*d*M,z-cos(o.a)*d*M];
  function free(o,x,z){const K=kind(o);const d0=deep(x,z);if(!G.inside(x,z)||G.iced(x,z)||d0<deepOf(o)+.03&&d0<=deep(o.x,o.z)+1e-5)return false;for(const d of[K.long*.42,-K.long*.42,0]){const p=bow(o,x,z,d);if(deep(...p)<.1&&deep(...p)<deep(...bow(o,o.x,o.z,d))||G.iced(...p))return false;const t=G.solid(...p,K.wide*.3*M,.3);if(t&&hypot(t.x-p[0],t.z-p[1])<hypot(...((q)=>[t.x-q[0],t.z-q[1]])(bow(o,o.x,o.z,d))))return false}return true}
  // wx, wz: which way the stick points, in the world. my: the stick itself, forward above 0. n: how far it is pushed
  function sail(dt,m,wx,wz,n,my){const o=m.boat,K=kind(o);clock=G.time();if(!L_().includes(o)){leave();return}
    if(m.held||m.lie||m.up){leave(...overboard());return}if(hop){hop.t+=dt/.65;const q=min(1,hop.t),k=q*q*(3-2*q),[x,z]=hop.to||seat(o,m.pass),y=hop.to?max(ht(x,z),wl(x,z)-WADE_):deck(o);m.x=lerp(hop.x,x,k);m.z=lerp(hop.z,z,k);m.y=lerp(hop.y,y,k)+.22*M*sin(PI*q);m.peak=m.y;m.vy=0;if(q>=1){const f=hop.done;hop=null;f?.()}if(hop||!m.boat)return}
    if(m.pass){if(!rider(o)){m.pass=0;o.r=G.myN();const q=G.live.get(o);if(q){o.x=q.position.x;o.z=q.position.z;o.a=wrap(q.rotation.y)}v=w=0}else{[m.x,m.z]=seat(o,1);m.y=m.peak=deck(o);m.vx=m.vz=m.vy=0;return}}
    const l=lv(),r=rough(o.x,o.z),on=n>.08&&!m.dead&&G.hands()>0&&!G.busy(),P=power(K,{paddle:paddle(),level:l,load:max(0,G.load()-10),air:m.air});let to=0,tw=0;
    if(on){const e=wrap(atan2(-wx,-wz)-o.a);if(my<-.3){to=-.4;tw=wrap(e+PI)*.6}else{to=max(0,cos(e))**1.5;tw=clamp(e*1.8,-1,1)}ph+=dt/(paddle()?1.5:1.1);if(floor(ph*2)!==floor((ph-dt/1.5)*2))stroke(o,K)}
    m.air=clamp(m.air+dt*(on?-.012*n:.07));busy_=on?paddle()?'paddle:paddle':'dabble':o.w>.12?'bail:'+(D().bag.bowl?'bowl':''):'';
    if(!on&&o.w>0&&!m.dead)o.w=max(0,o.w-dt/WATERS.bail[D().bag.bowl?1:0]);
    const Q=min(1,dt*K.quick);v=lerp(v,to*n*K.speed*P,Q);w=lerp(w,tw*n*K.turn*min(1,P+.2)+(on?K.spin*cos(ph*2*PI)*(1-.7*knack(l)):0),min(1,dt*K.quick*2.2));o.a=wrap(o.a+w*dt);
    const W=G.wind(),g=G.gust(o.x,o.z)*K.wind*2,dx=(-sin(o.a)*v+W.x*g)*M*dt,dz=(-cos(o.a)*v+W.z*g)*M*dt;
    if(free(o,o.x+dx,o.z+dz)){o.x+=dx;o.z+=dz;push=0}else{const a=free(o,o.x+dx,o.z),b=!a&&free(o,o.x,o.z+dz);if(a)o.x+=dx;else if(b)o.z+=dz;v*=1-min(1,dt*3);
      // run up against the bank and still pushing: he steps off and pulls it up. Nothing to press
      if(on&&to>.2){push+=dt;if(push>.45){push=0;const q=bank(o,m,wx,wz);if(q)return ashore(o,m,q)}}}
    if((went+=abs(v)*dt)>10){went=0;G.practise('boat',1);G.practise('strong',.12);G.practise('fit',.25)}
    // tipping. You see and feel it lean well before it goes
    jolt=max(0,jolt-dt*.9);const T=tipped(K,{waves:r*(.75+.25*sin(clock*1.7)),turn:abs(w)/K.turn*clamp(v/K.speed),shock:jolt},l);tip=lerp(tip,T,min(1,dt*5));over=tip>1?over+dt:0;if(over>WATERS.over&&!m.dead)return capsize(0);
    if(seep(o,dt,r)&&!m.dead)return capsize(1);
    [m.x,m.z]=seat(o);m.y=m.peak=deck(o);m.vx=m.vz=m.vy=0;m.climb=0;show(o)}
  function stroke(o,K){const s=floor(ph*2)%2?1:-1,p=at_(o,-aft(K)+.35,s*(K.wide/2+.2));G.ripple(...p,.35);G.sound('splash',2.1,.28,[p[0],wl(...p),p[1]]);G.splash(p[0],wl(...p)+.001,p[1],.12,3,1)}
  // a stab, a throw, or something hitting it
  const shock=k=>{jolt=min(1.6,jolt+k)};

  /* ---------------- on land ---------------- */
  const gone=o=>{const i=L_().indexOf(o);if(i>=0)L_().splice(i,1);G.hide(o)};
  // how hard it pulls on him, in kilos: by its weight, what it slides on, and whether the ground goes up or down
  const pulls=(o,e)=>{const K=kind(o),d=max(.4,hypot(e.x-o.x,e.z-o.z)*U);return tugOf(weighs(o),K.bare?DRAG.bare:DRAG.sled,(ht(e.x,e.z)-ht(o.x,o.z))*U/d)};
  function drag(bag){const e=G.me();if(!e||haul||!able(e))return;const d=(BOATS.find(b=>b.k==='drag').long/2+.5)*M,o=place('drag',{x:e.x+sin(e.yaw)*d,z:e.z+cos(e.yaw)*d,a:e.yaw},bag);take(o);tug=haul?pulls(o,e):0}
  const drop=(say=1)=>{const o=haul;if(!o)return;haul=null;tug=0;o.c=0;o.r=0;const K=kind(o),e=G.me();if(K.bare&&!K.whole){gone(o);for(const k in o.bag)G.spill(k,o.x,o.z,o.bag[k]);if(say)G.touch();G.save();return}if(K.back&&e){const p=[e.x-sin(e.yaw)*(K.long/2+.45)*M,e.z-cos(e.yaw)*(K.long/2+.45)*M],q=G.solid(...p,.015,.3)||G.blocks(e.x,e.z,...p,e.y)?[e.x,e.z]:p;o.x=q[0];o.z=q[1];o.a=e.yaw}o.m=1;show(o);if(say)G.touch();G.save()};
  function take(o){if(!L_().includes(o)||held(o)||!able(G.me())||G.hands()<2)return;haul=o;launch=0;o.r=G.myN();o.c=1;o.m=0;o.w=0;G.gest(kind(o).back?'lift':'tug',.8);G.touch()}
  function hauling(dt,e){const o=haul,K=kind(o);if(!L_().includes(o)){haul=null;return}if(!able(e)||!G.sound_legs()||(e.red||0)>.6)return drop();const d=K.long/2+.5;
    if(K.land){tug=lerp(tug,pulls(o,e),min(1,dt*3));
      // it trails behind on its strap, so it cuts the corners
      const X=e.x-o.x,Z=e.z-o.z,far=hypot(X,Z)*U;if(far>d+1.2||deep(e.x,e.z)>.5)return drop();if(far>d){const a=atan2(-X,-Z),hits=(x,z)=>{const t=G.solid(x,z,K.wide*.3*M,.3);return t&&hypot(t.x-x,t.z-z)<hypot(t.x-o.x,t.z-o.z)?t:null};let x=e.x+sin(a)*d*M,z=e.z+cos(a)*d*M;const t=hits(x,z);
        /* against a trunk it slides off to the side it is pulled to, as anything on a strap does */if(t){const nx=o.x-t.x,nz=o.z-t.z,n=hypot(nx,nz)||1e-6,vx=x-o.x,vz=z-o.z,l=hypot(vx,vz),s=(vz*nx-vx*nz)>=0?1:-1;x=o.x-nz/n*l*s;z=o.z+nx/n*l*s;const r=hypot(x-t.x,z-t.z)||1e-6,q=max(1,n/r);x=t.x+(x-t.x)*q;z=t.z+(z-t.z)*q}
        if(!hits(x,z)&&G.inside(x,z)&&deep(x,z)<.35&&!G.blocks(o.x,o.z,x,z,ht(x,z))){o.x=x;o.z=z;o.a=wrap(o.a+wrap(a-o.a)*min(1,dt*6));if((went+=e.v*dt*U)>10){went=0;G.practise('strong',.2+tug/100);G.practise('fit',.15)}}if((drops-=dt)<0&&e.v>.004){drops=.8;G.sound('dig',1.5,.35,[o.x,ht(o.x,o.z),o.z])}}
    }else if(K.back){o.x=e.x;o.z=e.z;o.a=e.yaw}else{if(e.v>.004){const a=wrap(o.a+clamp(wrap(e.yaw-o.a),-1.1*dt,1.1*dt)),x=e.x-sin(a)*d*M,z=e.z-cos(a)*d*M,t=G.solid(x,z,K.wide*.3*M,.3);if(!(t&&hypot(t.x-x,t.z-z)<hypot(t.x-o.x,t.z-o.z))&&G.inside(x,z)&&!G.iced(x,z)){o.x=x;o.z=z;o.a=a}else if(hypot(o.x-e.x,o.z-e.z)*U>d+.9)return drop();if((drops-=dt)<0){drops=.7;G.sound(deep(o.x,o.z)>.05?'splash':'dig',1.2,.5,[o.x,ht(o.x,o.z),o.z]);G.practise('strong',.08)}}}
    if(K.land){launch=0;pose(o,dt);return}
    // once there is enough water under it he gets in by himself
    const[x,z]=K.back?[e.x-sin(e.yaw)*d*M,e.z-cos(e.yaw)*d*M]:[o.x,o.z],wet=deep(e.x,e.z);if(deep(x,z)>deepOf(o)+.12&&wet>.3&&!G.iced(x,z)&&!G.solid(x,z,K.wide*.3*M,.3)){if((launch+=dt)>.25){if(K.back){o.x=x;o.z=z;o.a=e.yaw}haul=null;o.c=0;board(o)}}else launch=0;pose(o,dt)}
  const near=e=>{let g=null,bd=WATERS.reach;for(const o of L_()){const d=gap(o,e.x,e.z);if(d<bd){bd=d;g=o}}return g};
  function carve(o,hot){const there=()=>L_().includes(o)&&o.g<1;G.act(hot?'Burning it out':'Hollowing it out',WATERS.chip,hot?'whittle:hold:=>scrape:axe':'hit:hew:axe',()=>{const e=G.me();if(!e||!there()||!D().bag.axe||hot&&!G.flaming())return;o.g=min(1,o.g+WATERS.chip/WATERS.hollow*(hot?WATERS.burnt:1)*(1+.4*knack(G.building())));if(o.g>.999)o.g=1;G.practise('boat',.5);G.practise('strong',.2);G.practiseBuild(.5);show(o);G.touch();G.save();if(o.g<1&&e.v<.02&&gap(o,e.x,e.z)<WATERS.reach)carve(o,hot&&G.flaming())})}
  // how many more kilos he could still pull at a steady walk, on the flat
  const spare=o=>max(0,G.pull()/DRAG.sled-kind(o).own-cargoKg(o));
  // Coming back to it he puts what he carries on it, as in a stash (unload in camp.js), and by a stash he puts it all in there by himself. Loading by hand is only for what weighs something
  function cargo(o){if(kind(o).whole)return[];const L=[],home=G.home(o),there=()=>L_().includes(o)&&(!held(o)||haul===o),fits=()=>{o.bag??={};return G.goods().map(([k,n])=>[k,min(n,floor(spare(o)/(G.kilos[k]||.15)))]).filter(q=>q[1]>0)},has=()=>Object.keys(o.bag||{}).length>0||o.food?.length>0;
    if(!kind(o).bare&&fits().length)L.push({n:'Load the sled',low:1,f:()=>G.act('',1.8,'grab:stow',()=>{if(!there())return;for(const[k,n]of fits()){G.use(k,n);o.bag[k]=(o.bag[k]||0)+n}G.sound('knock',1,.6,[o.x,ht(o.x,o.z),o.z]);show(o);G.touch();G.save()})});
    if(has()&&(home||!kind(o).bare))L.push({n:kind(o).bare?'Put the load away':'Unload the sled',...(home?{now:1}:{low:1}),...(home>1?{auto:1}:{}),f:()=>G.act('',2.4,'grab:stow',()=>{if(!there())return;const all=()=>JSON.stringify(o.bag)+(o.food?.length||0),was=all();for(const k in o.bag){const n=G.stow(k,o.bag[k],o.x,o.z);if((o.bag[k]-=n)<=0)delete o.bag[k]}if(o.food?.length)G.stowFood(o.food,o.x,o.z);if(all()===was)G.got('There’s no room for it here');if(kind(o).bare&&!has()){if(haul===o){haul=null;tug=0}gone(o)}else show(o);G.touch();G.save()})});return L}
  // riding, or beside one
  function options(e){if(e.boat){if(hop)return[];return[{n:'Climb out',go:1,low:1,f:out}]}
    if(haul)return[...(kind(haul).land&&e.v<.01?cargo(haul):[]),{n:kind(haul).back?'Put it down':'Let go of it',go:1,now:1,f:()=>drop()}];if(!able(e))return[];const o=near(e);if(!o)return[];const K=kind(o),L=[],there=()=>L_().includes(o)&&!held(o),p=rider(o),B=G.kit();
    if(p)return K.seats>1&&!o.c?[{n:'Get in with '+(p.name||'them'),first:1,now:1,go:1,f:()=>board(o)}]:[];
    if(o.g<1){if(B.axe){if(D().held==='torch'&&G.flaming())L.push({n:'Burn it out',now:1,w:'torch',f:()=>carve(o,1)});L.push({n:'Hollow it out',now:1,f:()=>carve(o,0)})}return L}
    if(o.u){L.push({n:'Turn it over',first:1,now:1,go:1,f:()=>G.act('',2.2,'grab:lift',()=>{if(!there()||!o.u)return;o.u=0;o.w=0;G.wash(o.x,o.z,.7);show(o);G.touch()})});return L}
    if(K.land){L.push(...cargo(o));if(G.sound_legs()&&G.hands()>1)L.push({n:K.whole?'Drag the trunk':K.bare?'Drag the load':'Pull the sled',now:1,f:()=>take(o)});if(K.whole&&B.axe)L.push({n:'Cut it into logs',w:'axe',f:()=>logs(o)})}
    const s=K.k==='coracle'&&!(o.s>.45)&&sealOf(B);if(s)L.push({n:'Seal it with '+(s==='resin'||s==='gum'?'resin':'fat'),now:1,auto:1,f:()=>G.act('Sealing it',4,'mud:smear:'+s,()=>{if(!there()||!(G.kit()[s]>0))return;G.use(s);o.s=SEALS[s];show(o);G.practise('boat',.5);G.touch()})});
    if(floats(o))L.push({n:'Climb on',first:1,now:1,go:1,f:()=>board(o)});else if(!K.land&&G.sound_legs()&&G.hands()>1)L.push({n:K.back?'Carry the '+(K.k==='float'?'float':'boat'):'Push it out',now:1,f:()=>take(o)});
    if(!K.bare&&!floats(o)&&G.still()>2&&!Object.keys(o.bag||{}).length&&!o.food?.length)L.push({n:'Take it apart',low:1,f:()=>G.act('Taking it apart',5,'mud:tug',()=>{if(!there())return;L_().splice(L_().indexOf(o),1);G.hide(o);for(const k in K.gives)for(let i=0;i<K.gives[k];i++)if(!G.give(k))G.spill(k,o.x,o.z);G.touch();G.save()})});return L}
  /* ---------------- trunks ---------------- */
  // what he can still drag, if not far or fast
  const most=()=>max(40,G.pull()/DRAG.bare*1.4);
  const loose=(x,z,a,l,q)=>{const o={x,z,a,k:HULLS.indexOf('trunk'),l,q,g:1,s:0,w:0,t:0,u:0,m:1,r:0,c:0};L_().push(o);show(o);return o};
  const trunks=()=>L_().filter(o=>kind(o).whole&&(!o.r||o.r===G.myN()||!rider(o)));
  // so many metres come off it, from the end behind. Under two metres, what is left is only good for logs
  function shorten(o,metres){if(!L_().includes(o)||!trunks().includes(o)||o.l<metres-.01)return false;const rest=o.l-metres;if(rest<2){const n=floor(barKg(rest,o.q)/G.kilos.log+.3);if(haul===o){haul=null;tug=0}gone(o);if(n>0)G.spill('log',o.x,o.z,n)}else{o.x-=sin(o.a)*metres/2*M;o.z-=cos(o.a)*metres/2*M;o.l=rest;show(o)}G.touch();G.save();return true}
  function logs(o){G.act('Cutting it into logs',TREE.log,'hit:chop:axe',()=>{const e=G.me();if(!e||!L_().includes(o)||held(o)||!D().bag.axe)return;const one=G.kilos.log/barKg(1,o.q),x=o.x,z=o.z,sd=1.1*M;o.l-=one;if(o.l<one*.7)gone(o);else show(o);G.shed('log',1,x+cos(o.a)*sd,z-sin(o.a)*sd);G.touch();G.save();if(L_().includes(o)&&e.v<.02&&G.calm())logs(o)})}
  // is there water near enough to be worth it? he only thinks of it by the water
  const shore=e=>{for(const d of[3,7,WATERS.shore])for(let i=0;i<10;i++){const a=i*PI/5,x=e.x+sin(a)*d*M,z=e.z+cos(a)*d*M;if(G.inside(x,z)&&deep(x,z)>.35)return true}return false};
  const place=(k,q,bag={})=>{const o={x:q.x,z:q.z,a:q.a,k:max(0,HULLS.indexOf(k)),g:1,s:0,w:0,t:0,u:0,m:1,r:0,c:0};if(kind(o).land)o.bag=bag;if(kind(o).own)o.food=[];L_().push(o);show(o);if(kind(o).bare);else if(kind(o).land)G.practiseBuild(2);else G.practise('boat',4);G.touch();return o};
  // a felled trunk still in one piece becomes the start of a dugout
  const hull=BOATS.find(b=>b.k==='dugout').long,trunk=f=>f.dn&&f.n>0&&!f.k&&!(f.b>0)&&L_().length<80&&!!takeOff(f,hull,TREE.hull);
  // it takes the thick end. The rest of the trunk stays there, to be cut into logs
  function begin(f,x,z,a){const r=takeOff(f,hull,TREE.hull);f.n=r.n;f.u=r.u;const o=place('dugout',{x,z,a});o.g=.02;show(o);carve(o,0)}

  /* ---------------- every frame ---------------- */
  // what lies in walking distance blocks the way, unless you are in it or have hold of it
  const stops=(x0,z0,x,z)=>{for(const o of L_()){if(abs(o.x-x)>.25||abs(o.z-z)>.25||o===haul||held(o)||G.me()?.boat)continue;if(gap(o,x,z)<=.02&&gap(o,x0,z0)<.6&&hypot(o.x-x,o.z-z)<hypot(o.x-x0,o.z-z0))return true}return false};
  function world(dt){clock=G.time();const W=G.wind();for(const o of L_()){if(mine(o)&&G.me()?.boat===o)continue;const K=kind(o);if(o.r&&o.r===G.myN()&&!mine(o)){o.r=0;o.c=0}
      if(G.inside(o.x,o.z)&&!held(o)&&G.tends(o.x,o.z)){const f=floats(o);if(!f){if(o.t>0)o.t=max(0,o.t-dt/WATERS.dry);if(o.w)o.w=0;if(!o.m&&!o.u&&o.g>=1)o.m=1}
        // left loose, it goes where the wind takes it, until it runs aground. One he has pulled up stays put
        else if(!o.m){const g=G.gust(o.x,o.z)*K.wind*.6*M*dt,x=o.x+W.x*g,z=o.z+W.z*g;if(free(o,x,z)){o.x=x;o.z=z}}}
      if(G.live.has(o))pose(o,dt)}}
  function step(dt,e){if(haul)hauling(dt,e)}
  // gone from the walk: nothing is left half done
  function stop(){const e=G.me();if(e?.boat)leave(undefined,undefined,1);drop(0);hop=null}
  /* ---------------- shared with friends ----------------
     Whoever sits in it, or has hold of it, says where it is, every couple of metres. In between it is drawn under them */
  const keeps=['a','k','g','s','w','t','u','m','r','c','l','q'],q=(v,n)=>floor((v||0)*n+1e-6);
  const sig=o=>[o.k,...(o.l?[o.l.toFixed(1)]:[]),round(o.x*U/2),round(o.z*U/2),q(o.g,5),o.s>.05?1:0,q(o.w,3),q(o.t,4),o.u||0,o.m||0,o.r||0,o.c||0,o.r?0:round((o.a||0)*3),o.bag?JSON.stringify(o.bag)+(o.food?.map(p=>p.from+p.c+(p.s||''))||''):''].join('.');
  const sane=d=>{d.k=clamp(floor(d.k||0),0,BOATS.length-1);for(const n of['g','s','w','t'])d[n]=clamp(d[n]||0);for(const n of['u','m','c'])d[n]=d[n]?1:0;d.r=max(0,floor(d.r||0));d.a=wrap(d.a||0);if(BOATS[d.k].whole){d.l=clamp(d.l||3,.3,12);d.q=clamp(d.q||.1,.03,.5)}else{delete d.l;delete d.q}return d};
  // word about the one you are in. If two of you got in at the same moment, one of you is the passenger
  const clash=(o,d)=>{sane(d);const n=G.myN(),e=G.me();if(!d.r||d.r===n||!(d.r<n)||!G.crew().some(p=>p.n===d.r))return;if(haul===o){haul=null}else if(kind(o).seats>1)e.pass=1;else leave(...overboard());for(const k of['x','z',...keeps])o[k]=d[k]??o[k];if(d.bag)o.bag=d.bag;if(d.food)o.food=d.food};
  // the sleds, which are stores to put things in and take them out of. One a friend is pulling is left alone
  const sleds=()=>L_().filter(o=>{if(!kind(o).own||o.g<1||!o.bag||o.r&&o.r!==G.myN()&&rider(o))return false;o.food??=[];return true});
  // how the view tips, over and forward
  const lean=calm=>{const e=G.me(),o=e?.boat;if(!o||hop)return null;const[,p,r]=bob(o),k=calm?.25:1;return[(r*.8+(e.pass?0:roll()*.8))*k,p*.5*k]};
  return{keeps,sig,sane,clash,yours:mine,lean,options,step,world,sail,stop,show,stops,shore,place,trunk,hull,begin,most,loose,trunks,shorten,weighs,shock,board,out,capsize,rider,take,floats,gap,rough,seat,
    of:n=>L_().find(o=>o.r===n&&!o.c&&rider(o)?.n===n)||null,get arms(){return hop?'':busy_},get beat(){return ph},get roll(){return G.me()?.boat?roll():0},get on(){return!!G.me()?.boat},get haul(){return haul},get tug(){return haul?tug:0},drag,spare,sleds,drop,stow:(...a)=>G.stow(...a),stowFood:(...a)=>G.stowFood(...a),get tip(){return tip},get speed(){return v},pace:()=>!haul?1:kind(haul).land?kind(haul).pace:kind(haul).pace*(1+.5*knack(G.strong())),get towing(){return haul?kind(haul).land?'draw':kind(haul).back?'shoulder':'heave':''}}}
const WADE_=.055;

// what each looks like, in metres. The bow points away from you, to -z, and the lowest point is at 0
export const shapes=({T,paint,fuse,rod,lump})=>{const BARK='#5f4631',PALE='#b08d5c',CORD='#b39a5a',WITHY='#8a6a3e',STEM=['#7c7a3a','#8c8544','#6d7034'];
  const ring=(r,t,c)=>paint(new T.TorusGeometry(r,t,5,16),c,.15);
  // from sections across it: f(t) gives the outline from one gunwale, under the hull, and back inside, with t from -1 at the stern to 1 at the bow
  const loft=(f,n,c)=>{const S=[];for(let i=0;i<=n;i++)S.push(f(i/n*2-1));const m=S[0].length,P=[];const q=(a,b)=>S[a][b];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=(j+1)%m;P.push(...q(i,j),...q(i+1,j),...q(i+1,k),...q(i,j),...q(i+1,k),...q(i,k))}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return paint(g,c,.14)};
  const dug=g=>()=>{const H=.56,F=lerp(.55,.27,g),end=t=>1-abs(t)**5*.55,hull=loft(t=>{const e=end(t),w=.39*e,lo=.16*abs(t)**6,L=[];for(let i=0;i<=8;i++){const a=PI*i/8;L.push([-cos(a)*w,H-(H-lo)*sin(a)**.8,-t*2.4])}const k=abs(t)<.84?1:0,b=w*(k?.8:.55),y=k?F:H-.01;L.push([b,H,-t*2.4],[b*.86,y,-t*2.4],[-b*.86,y,-t*2.4],[-b,H,-t*2.4]);return L},26,BARK);
    const cap=s=>{const e=end(1),w=.39*e,sh=new T.Shape;for(let i=0;i<=8;i++){const a=PI*i/8;sh.lineTo(-cos(a)*w,H-(H-.16)*sin(a)**.8)}return paint(new T.ShapeGeometry(sh).translate(0,0,s*2.4),PALE,.1)};
    const L=[hull,cap(1),cap(-1)];if(g>0){L.push(paint(new T.BoxGeometry(.52,.012,3.9).translate(0,F+.006,0),g<1?'#3d2c20':PALE,.22));for(const s of[1,-1])L.push(paint(new T.BoxGeometry(.05,.02,2.9).translate(s*.335,H+.002,0),PALE,.15))}
    if(g>0&&g<1)for(let i=0;i<14;i++)L.push(lump(.05,i%2?PALE:'#2a211b',.5).translate(sin(i*5)*.2,F+.02,-1.8+i*.27));return fuse(L)};
  const wicker=tar=>()=>{const L=[],A=.66,B=.73,H=.46,r=y=>Math.sqrt(1-(1-y/H)**2.6)*.98+.02,V=(a,y,k=1)=>new T.Vector3(cos(a)*A*r(y)*k,y,sin(a)*B*r(y)*k);
    // the skin, and the basket inside it
    const pts=[];for(let i=0;i<=10;i++){const y=H*(i/10)**1.7;pts.push(new T.Vector2(max(.001,r(y)),y))}pts[0].x=.001;L.push(paint(new T.LatheGeometry(pts,26).scale(A+.02,1,B+.02),tar?'#4a3524':'#a08560',.1));
    const tube=(P,t,c)=>paint(new T.TubeGeometry(new T.CatmullRomCurve3(P),P.length*2,t,5,false),c,.2);
    for(let i=0;i<11;i++){const a=i/11*PI,P=[];for(const y of[.46,.34,.22,.12])P.push(V(a,y,.95));P.push(new T.Vector3(cos(a)*A*.45,.05,sin(a)*B*.45),new T.Vector3(-cos(a)*A*.45,.05,-sin(a)*B*.45));for(const y of[.12,.22,.34,.46])P.push(V(a+PI,y,.95));L.push(tube(P,.011,i%2?WITHY:'#7a5a34'))}
    for(const y of[.15,.2,.25,.3,.35,.4])for(const s of[0,1]){const P=[];for(let i=0;i<=44;i++){const a=i/44*2*PI;P.push(V(a,y,.94+.012*sin(a*11+s*PI)))}L.push(tube(P,.008,s?WITHY:'#9a7a48'))}
    for(const[y,t]of[[.45,.03],[.485,.024]]){const P=[];for(let i=0;i<=40;i++){const a=i/40*2*PI;P.push(new T.Vector3(cos(a)*(A+.015),y+.006*sin(a*20),sin(a)*(B+.015)))}L.push(tube(P,t,WITHY))}
    L.push(paint(new T.CylinderGeometry(.6,.56,.02,20).scale(.98,1,1.08).translate(0,.2,0),'#94803f',.25));for(const x of[-.07,.07])L.push(rod(1.28,.03).rotateZ(PI/2).translate(0,.37,.18+x));return fuse(L)};
  // two big bones for runners, sticks lashed across them, and a rail to tie the load to
  const sled=()=>{const L=[],P='#d6c9a8',tube=(q,t,c)=>paint(new T.TubeGeometry(new T.CatmullRomCurve3(q.map(p=>new T.Vector3(...p))),10,t,6,false),c,.15);
    for(const s of[-1,1]){L.push(tube([[s*.34,.06,.8],[s*.34,.05,.2],[s*.34,.05,-.5],[s*.33,.12,-.8],[s*.31,.27,-.95]],.05,P));L.push(paint(new T.SphereGeometry(.07,8,6).translate(s*.34,.07,.82),'#cbbd98',.12));L.push(rod(1.5,.024).rotateX(PI/2).translate(s*.36,.32,.02));for(const z of[-.55,.05,.65])L.push(rod(.24,.02).translate(s*.35,.2,z))}
    for(let i=0;i<8;i++)L.push(rod(.84,.026).rotateZ(PI/2).translate(0,.13+.008*sin(i*5),-.62+i*.19));for(const s of[-1,1])for(const z of[-.55,.05,.65])L.push(ring(.055,.012,CORD).rotateY(PI/2).translate(s*.35,.13,z));
    for(const s of[-1,1])L.push(tube([[s*.31,.27,-.95],[s*.2,.24,-1.25],[0,.3,-1.5]],.012,CORD));return fuse(L)};
  // the ends of the cord he pulls by
  const drag=()=>fuse([-1,1].map(s=>paint(new T.TubeGeometry(new T.CatmullRomCurve3([[s*.25,.12,-.3],[s*.18,.2,-.9],[0,.34,-1.35]].map(p=>new T.Vector3(...p))),8,.012,5,false),CORD,.15)));
  return{sled,drag,trunk:()=>fuse([paint(new T.CylinderGeometry(.82,1.16,1,12).rotateX(PI/2).translate(0,1.1,0),BARK,.25),...[-1,1].map(s=>paint(new T.CylinderGeometry(s<0?.78:1.1,s<0?.78:1.1,.004,12).rotateX(PI/2).translate(0,1.1,s*.501),PALE,.12))]),raft:()=>{const L=[];for(let i=0;i<4;i++){const x=(i-1.5)*.42,l=3.2+.18*sin(i*4),z=.08*cos(i*3);L.push(paint(new T.CylinderGeometry(.18,.205,l,10).rotateX(PI/2).translate(x,.2,z),i%2?BARK:'#6a4d33',.2));for(const s of[1,-1])L.push(paint(new T.CylinderGeometry(s>0?.182:.16,.17,.01,10).rotateX(PI/2).translate(x,.2,z+s*(l/2+.003)),PALE,.12))}
      for(const z of[-1.15,0,1.15]){L.push(rod(1.78,.042).rotateZ(PI/2).translate(0,.425,z));for(let i=0;i<4;i++)for(const s of[-.03,.03])L.push(ring(.215,.011,CORD).scale(1,1.12,1).translate((i-1.5)*.42,.215,z+s*1.9))}return fuse(L)},
    float:()=>{const L=[],bundle=(x,y,r,l,n)=>{for(let k=0;k<n;k++){const a=k/n*2*PI,q=r*.62,g=new T.CylinderGeometry(r*.42,r*.42,l,6,10).rotateX(PI/2).translate(x+cos(a)*q,y+sin(a)*q,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),t=abs(z)/(l/2),f=1-.75*t**3;p.setX(i,x+(p.getX(i)-x)*f);p.setY(i,y+(p.getY(i)-y)*f+(z<0?.34:.16)*t**4)}g.computeVertexNormals();L.push(paint(g,STEM[k%3],.25))}for(const z of[-.95,-.5,0,.5,.95])L.push(ring(r*1.07*(1-.75*(abs(z)/(l/2))**3),.013,CORD).translate(x,y+(z<0?.34:.16)*(abs(z)/(l/2))**4,z))};bundle(-.25,.2,.21,2.7,9);bundle(.25,.2,.21,2.7,9);bundle(0,.27,.13,2.3,7);return fuse(L)},
    coracle:wicker(0),coracle1:wicker(1),...Object.fromEntries([0,1,2,3,4].map(i=>['dugout'+i,dug(i/4)])),dugout:dug(1),
    paddle:()=>fuse([rod(1.15,.017).translate(0,.1,0),paint(new T.CylinderGeometry(.075,.06,.42,8).scale(1,1,.2).translate(0,-.62,0),PALE,.15),paint(new T.SphereGeometry(.075,8,4).scale(1,.5,.2).translate(0,-.41,0),PALE,.15)])}};
