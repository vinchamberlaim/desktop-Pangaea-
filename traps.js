// Traps on land: a snare, a deadfall, and a pit with a cover over it. What stands where is in camp.js with everything else you put up (D.snares); this says what happens at one.
// Fish traps are another matter and aren't here. Nothing in the game explains a trap or says that something is in it: you go and look.
//
// How much each one holds is a guess. It is set beside what the same traps do today: a hand-twisted loop takes a hare or a small deer and is broken by anything bigger,
// a propped log or stone kills what is well under its own weight, and a pit holds whatever can't reach the rim.
import {scoopOf,SOIL,KILOS} from './rules.js?v=1921300000';
const {hypot,min,max,abs,random,sin,cos,exp,sqrt,PI}=Math,U=22,M=1/U,DAY=288,clamp=(v,a=0,b=1)=>min(b,max(a,v)),rnd=(a,b)=>a+random()*(b-a);

/* ---------------- the numbers ---------------- */
// kg: what each can deal with. secs: how long something lasts in it. A day is 288 seconds
export const TRAP={
  // under slip it walks through the loop, over snap it breaks the cord, over tread it hardly notices
  snare:{slip:.12,small:.4,snap:15,tread:60,near:.34,secs:[45,130],loose:.0022},
  // A loop on a bent sapling. It pulls with its whole spring, so it holds more, and what hangs in the air can't get its feet under it, and is soon done. hangs: up to this weight it leaves the ground
  spring:{slip:.12,small:.3,snap:45,tread:140,secs:[20,60],loose:.0008,hangs:18,high:.7},
  // A log set with points, let go by a cord across the path. power: hit points it takes off thin hide, and the log is what does it, however much the animal weighs. low: what is shorter than this, in metres, goes under the cord. near: how close it has to come
  swing:{power:160,low:1,near:.7,trip:.7},
  // log and flat stone: what each weighs down on. Under light, it eats the bait and nothing falls
  fall:{kg:[5,14],light:.02,near:.4},
  // half: half the width in metres. deep: metres for each go at digging. goes: how many until it is a trap. tread: what it takes to go through the cover. long: metres of animal that still fits in
  pit:{half:1,deep:.475,goes:4,tread:8,long:3.6,secs:[320,620],stick:4,fibre:4,stakes:4},
  // A storage pit: the same hole, wider and not so deep, for keeping things in. It is dug like any other, and there is this much more earth to shift. long: an animal this long still fits in. logs: split in two, they lie across all of it, and then it is a floor to walk on and nothing gets in
  store:{half:1.5,deep:.35,goes:4,work:1.66,long:4,secs:[320,620],logs:6},
  // A cellar: a storage pit with a roof or a house floor over it, dug on down from inside until he can stand up in it. The ladder, and the hatch over it, are at hatch, in metres from the middle
  cellar:{half:1.5,deep:.35,goes:6,work:1.66,long:4,secs:[320,620],logs:6,hatch:[.62,.95]},
  // A trench, dug in lengths that join end to end. half and len: half its width and half its length, without the round ends. work: how much of a pit's digging each go is.
  // long: metres of animal that ends up in it. over: longer than this, it steps across. logs: to walk over on, and wide: half the width of that. secs: how long until what is in it has got out
  trench:{half:.45,len:1.5,deep:.3,goes:4,work:.28,long:2.6,over:5,stakes:3,logs:3,wide:.4,secs:[25,60]},
  // Digging. go: seconds for each go with nothing but a stick, in the softest ground. hard: how much longer the hardest takes, and axe: how much of that is left if you have one to break it up with.
  // down: how much longer for each go already dug, since it all has to be thrown out. bone: how much faster with something to scoop with. beat: seconds a stroke.
  // tire: breath lost a second, and rest: how much he stops to get back. snap: how often a stroke breaks the stick
  dig:{go:80,hard:.9,axe:.4,down:.3,bone:1.4,beat:1.7,tire:.018,low:.1,rest:.6,snap:.003,first:.04,
  // Vin: ten or fifteen minutes, and you have to come back to it. worn: seconds of digging until his arms give out for now, back: seconds until they are as good as new, ready: how worn they may be to start again
    worn:200,back:240,ready:.4},
  // away: how good a day is for one trap with one animal living by it that would go in, when nobody is there to see
  away:.3,wary:500,least:30,
  // an open hole. blind: how often something at a dead run misses it. room: how far from the edge it keeps, in metres, and per metre of its length, and the share of that it keeps to while it walks by. leg: seconds with a leg down one. recall: how long it remembers where
  hole:{blind:.5,room:[.25,.06],slack:.6,leg:[2,3.5],recall:3000},
  // what is caught bellows: how loud to begin with and once it is worn out, how often, in seconds, and how long before it tires. faint: the least of a call you would know for what it is
  cry:{loud:[1,.45],gap:[3,7],worn:[9,22],tires:40,faint:.1}};
// how many metres off you would hear one this long bellow in a trap. The same sum as callReach() in sound.js, and half as strong each time the distance doubles
export const bellows=(len,loud=TRAP.cry.loud[0])=>(.6+1.1*min(len,8))*(.5+loud)*loud/TRAP.cry.faint;
// what a loop does with something of this weight that has put its head in it. luck 0 to 1
export function looped(kg,luck=.5,g=0){const S=g?TRAP.spring:TRAP.snare;return kg<S.slip?'slip':kg<S.small?luck<.4?'slip':'hold':kg<=S.snap?'hold':kg<=S.tread?'break':'trample'}
// the share of its strength an animal loses to the swinging log
export const swung=(t,grow=1,luck=.5)=>TRAP.swing.power*(t.hide<=2?1:t.hide===3?.45:.08)*(.75+.5*luck)/(t.hp*max(.15,grow**1.8));
// what a falling log (g 0) or flat stone (g 1) does to it
export function struck(kg,g,lv=0,luck=.5){const F=TRAP.fall,q=kg/F.kg[g?1:0];return kg<F.light&&luck<.6?'steal':q<1.6&&luck<clamp(1.15-.45*q+.06*lv,.15,.97)?'kill':q<4?'hurt':'knock'}
// whether anything went in over so many seconds. n: animals living close by that would, bait: 0 none, 1 something they eat
export const lucky=(secs,n,bait,k)=>secs<TRAP.least||!n?0:1-exp(-secs/DAY*TRAP.away*min(3,n)*(k===1?bait?1.3:.15:k===2?.5:bait?1.6:.8));
// seconds for one go. hard 0 to 1, g: how deep it is already, tools: what you have on you
export const goSecs=(hard,g,tools={},lv=0)=>{const S=TRAP.dig;return S.go*(1+S.hard*clamp(hard)*(tools.axe?S.axe:1))*(1+S.down*g)/(tools.bone?S.bone:1)/(1+.08*lv)};
const lit=(o,x,z)=>{const c=cos(o.a||0),s=sin(o.a||0),X=(x-o.x)*U,Z=(z-o.z)*U;return[X*c-Z*s,X*s+Z*c]};
const kd=o=>o.k===3?TRAP.trench:o.w>1?TRAP.cellar:o.w?TRAP.store:TRAP.pit,goes=o=>kd(o).goes;
// metres outside the edge of a hole, or less than nothing inside it
const off=(o,x,z)=>{const[u,v]=lit(o,x,z),R=TRAP.trench;return o.k===3?hypot(u,max(0,abs(v)-R.len))-R.half:max(abs(u),abs(v))-kd(o).half};
export const inPit=(o,x,z,m=TRAP.pit.half)=>abs(x-o.x)<=.12&&abs(z-o.z)<=.12&&off(o,x,z)<m-TRAP.pit.half;
export const depth=o=>o.c?0:(o.g||1)*kd(o).deep*M;
// too deep to step out of
const steep=o=>depth(o)*U>=.89,onLogs=(o,x,z)=>!!o.b&&(!!o.w||o.k===3&&abs(lit(o,x,z)[1])<TRAP.trench.wide);

/* ---------------- shapes, in metres ---------------- */
export function trapShapes({T,rod,lump,paint,fuse}){const CORD='#b39a5a',loop=(r,y,flat)=>{const g=new T.TorusGeometry(r,.007,5,20);return paint(flat?g.rotateX(PI/2-.12).translate(.05,y,.03):g.translate(0,y,0),CORD,.12)},stake=(x,h,lean=0)=>rod(h,.02,'#6a4d33').rotateZ(lean).translate(x,h/2-.05,0),cord=(x,y,X,Y,z=0)=>paint(new T.CylinderGeometry(.006,.006,hypot(X-x,Y-y),5).rotateZ(-Math.atan2(X-x,Y-y)).translate((x+X)/2,(y+Y)/2,z),CORD,.12);
  const log=()=>rod(1.25,.085,'#5f4631'),slab=()=>lump(1,'#857d70',1).scale(.5,.07,.42),props=[rod(.42,.014,'#a98a5e').rotateZ(.12).translate(.3,.2,0),rod(.34,.012,'#8a6a45').rotateZ(1.1).translate(.16,.17,.02),rod(.4,.011,'#a98a5e').rotateZ(PI/2).translate(.1,.1,-.02)],down=()=>[rod(.42,.014,'#a98a5e').rotateZ(1.5).rotateY(.5).translate(.42,.02,.2),rod(.34,.012,'#8a6a45').rotateZ(1.5).rotateY(-.8).translate(.36,.02,-.2)];
  return{snare0:()=>fuse([stake(-.24,.42),loop(.13,.2),cord(-.24,.3,-.09,.3),rod(.16,.01,'#6a4d33').translate(.14,.07,0),rod(.16,.01,'#6a4d33').translate(-.13,.07,0)]),
    snare1:()=>fuse([stake(-.24,.42,.12),loop(.05,.015,1),cord(-.24,.3,.02,.02)]),snare2:()=>fuse([stake(-.24,.42,-.22),cord(-.2,.3,.1,.1),loop(.06,.1)]),snare3:()=>fuse([stake(-.24,.42,.4),cord(-.38,.28,-.33,.03)]),
    fall00:()=>fuse([log().rotateZ(PI/2-.42).translate(-.12,.3,0),...props]),fall01:()=>fuse([log().rotateZ(PI/2-.04).translate(-.1,.09,0),...down()]),
    fall10:()=>fuse([slab().rotateZ(.62).translate(-.02,.31,0),...props]),fall11:()=>fuse([slab().rotateZ(.06).translate(-.02,.1,0),...down()]),
    // a sapling bent over and pegged down, with a loop on it, and then sprung up with the cord hanging from it, whole or torn
    ...(()=>{const up=rod(1.7,.022,'#6f5a3a').translate(-.5,.8,0),bow=()=>{const L=[];let x=-.5,y=0,a=-.05;for(let i=0;i<7;i++){const l=.25,X=x+Math.sin(a)*l,Y=y+Math.cos(a)*l;L.push(paint(new T.CylinderGeometry(.019-.002*i,.021-.002*i,l*1.05,6).rotateZ(-a).translate((x+X)/2,(y+Y)/2,0),'#6f5a3a',.15));x=X;y=Y;a+=.38}return{L,x,y}};
      return{snare10:()=>{const b=bow();return fuse([...b.L,cord(b.x,b.y,b.x+.05,.3),loop(.13,.2).translate(b.x+.05,0,0),stake(b.x+.28,.4),stake(b.x-.18,.4)])},
        snare11:()=>fuse([up.clone(),cord(-.5,1.6,-.47,1.1),loop(.05,1.05).translate(-.47,0,0)]),snare12:()=>fuse([rod(1.6,.022,'#6f5a3a').rotateZ(-.25).translate(-.3,.75,0),cord(-.1,1.5,0,TRAP.spring.high+.25)]),snare13:()=>fuse([up.clone(),cord(-.5,1.6,-.44,1.35)])}})(),
    // two pairs of poles, a beam, and a log with points all round it: hauled back, and hanging
    ...(()=>{const frame=()=>[-1,1].flatMap(s=>[rod(2.5,.04,'#6a4d33').rotateX(-.2).translate(s*1,1.18,.23),rod(2.5,.04,'#6a4d33').rotateX(.2).translate(s*1,1.18,-.23)]).concat(rod(2.4,.045).rotateZ(PI/2).translate(0,2.3,0)),ram=()=>{const L=[rod(1.5,.11,'#5f4631').rotateZ(PI/2)];for(let i=0;i<10;i++){const q=(i%5)*.3-.6;L.push(paint(new T.ConeGeometry(.018,.3,6).rotateX(i<5?PI/2:-PI/2).translate(q,0,i<5?.24:-.24),'#c9a878',.12))}return fuse(L)},line=(x,y,z,Y,Z)=>paint(new T.CylinderGeometry(.01,.01,hypot(Y-y,Z-z),5).rotateX(Math.atan2(Z-z,Y-y)).translate(x,(y+Y)/2,(z+Z)/2),CORD,.12);
      return{fall20:()=>fuse([...frame(),ram().rotateX(-.9).translate(0,1.35,-1.35),line(-.55,2.3,0,1.35,-1.3),line(.55,2.3,0,1.35,-1.3),cord(-.95,.42,.95,.42,.1)]),fall21:()=>fuse([...frame(),ram().translate(0,.75,0),line(-.55,2.3,0,.85,0),line(.55,2.3,0,.85,0)])}})(),
    // what you see of a pit before it is dug
    pitmark:()=>paint(new T.BoxGeometry(2,.06,2),'#6d5238',.2),pitstoremark:()=>paint(new T.BoxGeometry(3,.06,3),'#6d5238',.2),trenchmark:()=>paint(new T.BoxGeometry(.9,.06,3.6),'#6d5238',.2)}}

/* ---------------- in the world ---------------- */
// K is what camp.js gives it: the camp's data, the ways to show and hide things, and G, which is what life.js gives camp.js
export function traps(K){const {G,data,T,wor,mat,M_=M}=K,P=TRAP.pit,look=new WeakMap,seen=new WeakMap;
  // the pits that are open, for ht() in life.js, and the ones the ground is cut away over
  const HEAP=2.15,holes=[],own=o=>{let q=look.get(o);if(!q)look.set(o,q={t:0,lost:0});return q},list=()=>data().snares;
  // What keeps a storage pit shut: logs laid over it, or the floor of a house that covers all of it. A floor is taken up while the pit under it is dug, and goes back down when it is deep enough
  let below=null;const floored=o=>{if((o.g||0)<P.goes)return false;const q=own(o),t=G.now();if(!(t<q.ft&&t>q.ft-2)){q.ft=t+1;const h=kd(o).half*.97,on=[-1,0,1].every(i=>[-1,0,1].every(j=>K.deck(...spot(o,i*h,j*h))));if(on&&!q.fl&&!o.b)caught_(o);q.fl=on}return!!q.fl},
    roofed=o=>!!o.w&&(!!o.b||floored(o)),lidOn=(o,x,z)=>o.w?roofed(o):onLogs(o,x,z),caught_=o=>{const e=G.me();if(e&&inPit(o,e.x,e.z)&&e.y<raw(o.x,o.z)-.5*depth(o))below=o},
    upFloor=(x,z)=>holes.some(o=>o.w&&(o.g||0)<P.goes&&abs(o.x-x)<.2&&abs(o.z-z)<.2&&off(o,x,z)<1.05);
  // the box round all of them, as most of the world is nowhere near one
  let bx=9e9,bz=9e9,bX=-9e9,bZ=-9e9;
  const at=(x,z)=>{if(x<bx||x>bX||z<bz||z>bZ)return null;let b=null;for(const o of holes)if(!o.c&&inPit(o,x,z)){if(lidOn(o,x,z))return null;if(!b||depth(o)>depth(b))b=o}return b},/* the one he is down in, under its lid. For him it is a hole like any other, and for everything else it is ground to walk on */mine=(x,z)=>below&&inPit(below,x,z)?below:at(x,z),dug=(x,z)=>{const o=mine(x,z);return o?depth(o):0},raw=(x,z)=>G.ht(x,z)+dug(x,z);
  const again=()=>{holes.length=0;for(const o of list())if(o.k>=2)holes.push(o);bx=bz=9e9;bX=bZ=-9e9;for(const o of holes){bx=min(bx,o.x-.16);bX=max(bX,o.x+.16);bz=min(bz,o.z-.16);bZ=max(bZ,o.z+.16)}cuts()};
  let cutT=0;function cuts(){const e=G.OFF,L=holes.filter(o=>!o.c).sort((a,b)=>hypot(a.x-e.x,a.z-e.z)-hypot(b.x-e.x,b.z-e.z));G.cutPits?.(L.map(o=>[o.x,o.z,cos(o.a||0),sin(o.a||0),o.k===3?2:kd(o).half]))}
  const kgOf=b=>K.tuf(b).kg*max(.02,(b.grow||1)**3),longOf=b=>b.size*U*(b.grow||1),lv=()=>K.grade('trap');
  const changed=o=>{K.dirty();show(o);if(o.w)K.restore(o)};
  // the storage pit this place is in, and how low its floor is
  const storeAt=(x,z)=>holes.find(o=>o.w&&inPit(o,x,z)),floorOf=o=>raw(o.x,o.z)-depth(o),brim=()=>raw(below.x,below.z);

  /* ---- what it looks like ---- */
  // a pit is made to fit the ground it is in, so that its edge lies on the slope
  function pitMesh(o){const n=6,h=kd(o).half,d=depth(o)*U,L=[],full=min(1,(o.g||1)),sd=(o.x*977+o.z*613)%1,rn=(()=>{let i=0;return()=>{const v=sin((++i+sd)*127.1)*43758.5;return v-Math.floor(v)}})(),y0=raw(o.x,o.z),c=cos(o.a||0),s=sin(o.a||0),Y=(u,v)=>(raw(o.x+(u*c+v*s)*M,o.z+(-u*s+v*c)*M)-y0)*U,q=(a,b,e,f)=>L.push(...a,...b,...e,...a,...e,...f),C=[],col=(k,m)=>{const w=new T.Color(k);for(let i=0;i<6;i++){const j=m*(.86+.28*rn());C.push(w.r*j,w.g*j,w.b*j)}};
    // Sticks across it, level with the ground, and fern laid flat over them. n and m: how much of each is there so far. Nothing stands up: covered, it is ordinary ground with fallen fern lying about on it
    const frond=(u,y,v,a,l,k)=>{const V=[],I=[],ca=cos(a),sa=sin(a),J=9,pt=(x,z,h)=>{V.push(u+x*ca+z*sa,y+h,v-x*sa+z*ca);return V.length/3-1},tri=(a,b,c)=>I.push(a,b,c);
        // a stalk with leaflets down both sides, longest a third of the way along
        for(let j=0;j<J;j++){const t=j/J,z=t*l,w=l*.27*(t<.33?.45+t*1.67:1.5*(1-t)+.06),g=l*.075;for(const e of[-1,1]){const p=pt(0,z,0),q=pt(0,z+g,0),r=pt(e*w,z+g*1.7,-.004);e>0?tri(p,q,r):tri(p,r,q)}}
        {const p=pt(-.007,-.06*l,0),q=pt(.007,-.06*l,0),r=pt(0,l,0);tri(p,r,q)}
        const F=new Float32Array(I.length*3);I.forEach((i,n)=>{for(let c=0;c<3;c++)F[n*3+c]=V[i*3+c]});const G_=new T.BufferGeometry;G_.setAttribute('position',new T.BufferAttribute(F,3));G_.computeVertexNormals();return K.paint(G_,k,.12)},
      LEAF=['#6f7a35','#8a8438','#5d6b30','#93803f','#7b7434'],
      cover=(n,m)=>{const G_=[];for(let i=0;i<n;i++)G_.push(K.rod(2.16,.018,'#6a4d33').rotateX(PI/2).translate(-h+.12+i*.22,.004,0));
        for(let i=0;i<m;i++){const w=o.c?h*(1.05+.45*rn()*rn()):h*.98,l=.5+.3*rn(),a=rn()*6.3,u=(rn()*2-1)*w-sin(a)*l/2,v=(rn()*2-1)*w-cos(a)*l/2;G_.push(frond(u,.014+rn()*.012,v,a,l,LEAF[Math.floor(rn()*5)]))}
        // a flat pale stone at each corner, so that you and your friends know where it is. It means nothing to an animal
        if(o.c)for(const[u,v]of[[-1.15,-1.15],[1.15,-1.15],[1.15,1.15],[-1.15,1.15]])G_.push(K.paint(new T.CylinderGeometry(.05,.075,.03,7).rotateY(rn()*3).translate(u,.012,v),'#cfc6ae',.12));
      // made flat, and then laid over the lie of the land
      const g=K.fuse(G_),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+Y(p.getX(i),p.getZ(i)));return g};
    // loose earth round the hole: hardly higher than the ground, and ragged on the outside
    const edge=(p,m,k)=>{const j=Math.sin(p[0]*41.3+p[1]*17.9+sd*20)*.5+.5;return[p[0]*(m+k*j),p[1]*(m+k*j)]};
    if(o.c)return cover(0,34);
    for(const[ax,az,bx,bz]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])for(let i=0;i<n;i++){const t=i/n,t2=(i+1)/n,A=[(ax+(bx-ax)*t)*h,(az+(bz-az)*t)*h],B=[(ax+(bx-ax)*t2)*h,(az+(bz-az)*t2)*h],ya=Y(...A),yb=Y(...B);
      // the side, darker the further down, and a thin skirt of loose earth round the top that hides where the ground was cut
      for(let j=0;j<3;j++){const f=j/3,g=(j+1)/3,y=(a,w)=>a+(-d-a)*w;q([A[0],y(ya,f),A[1]],[A[0],y(ya,g),A[1]],[B[0],y(yb,g),B[1]],[B[0],y(yb,f),B[1]]);col('#6d5238',(o.w>1?[.8,.58,.42]:[.72,.42,.24])[j])}
      const r=.018*full;for(const[m1,h1,k1,m2,h2,k2]of[[1,.004,0,1.05,r,.12],[1.05,r,.12,1.12,-.02,.34]]){const a1=edge(A,m1,k1),b1=edge(B,m1,k1),a2=edge(A,m2,k2),b2=edge(B,m2,k2),z=(p,k)=>Y(...p)+k;q([a1[0],z(a1,h1),a1[1]],[b1[0],z(b1,h1),b1[1]],[b2[0],z(b2,h2),b2[1]],[a2[0],z(a2,h2),a2[1]]);col('#6b543a',.95)}}
    q([-h,-d,-h],[-h,-d,h],[h,-d,h],[h,-d,-h]);col('#5a4430',o.w>1?.6:.3);
    // The heap beside one from before the earth was worth anything. What comes up now lies there as a pile of its own
    if(o.e===undefined){const k=Math.cbrt((o.g||1)/P.goes),R=(.35+.85*k)*(o.w?1.2:1),H=(.04+.24*k)*(1-.35*(o.l||0)/P.stick-.35*(o.f||0)/P.fibre),cu=(()=>{let u=HEAP+(h-P.half)*1.35;/* outside the house, if there is one over it */if(o.w)while(u<9&&[-1,0,1].some(i=>K.built(...spot(o,u-R*.8,i))||K.built(...spot(o,u+R*.5,i))))u+=.3;return u})(),ring=[1,.86,.66,.42,.18,0],top=[-.06,.2,.55,.85,.98,1],N=18,pt=(j,i)=>{const a=(i%N)/N*2*PI,r=R*ring[j]*(1+.1*sin(a*3+sd*9)+.07*sin(a*7+sd*30)),u=cu+r*cos(a)*.78,v=r*sin(a)*1.3;return[u,Y(u,v)+H*top[j]*(1+(j?.14*sin(a*2+j*2+sd*5):0)),v]};for(let j=0;j<5;j++)for(let i=0;i<N;i++){q(pt(j,i+1),pt(j,i),pt(j+1,i),pt(j+1,i+1));col('#6b543a',.92+.03*j)}}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(L),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));g.computeVertexNormals();
    const lid=roofed(o);if(!o.s&&!o.l&&!o.b&&!lid)return g;const S=[g];if(lid)S.push(...inside(o,h,d,Y));/* halves of logs side by side, flat side up, lying on the ground at both ends */if(o.b){const N=TRAP.store.logs*2,w=2*h/N;for(let i=0;i<N;i++){const u=-h+w*(i+.5),l=2*h+.35+.3*rn(),a=Y(u,-h),b=Y(u,h),y=max((a+b)/2,Y(u,0));S.push(K.paint(new T.CylinderGeometry(w*.47,w*.54,l,8).scale(1,1,.5).rotateX((i%2?-1:1)*PI/2-Math.atan2(b-a,2*h)).translate(u,y+.05,0),['#7a5c3e','#6a4d33','#84664a'][i%3],.14))}}if(o.l)S.push(cover(Math.ceil(9*o.l/P.stick),Math.ceil(52*(o.f||0)/P.fibre)));if(o.s)for(let i=0;i<12;i++)S.push(K.paint(new T.CylinderGeometry(.004,.026,.62,6).rotateX((rn()-.5)*.24).rotateZ((rn()-.5)*.24).translate(-.6+.4*(i%4)+(rn()-.5)*.12,-d+.27,-.55+.55*Math.floor(i/4)+(rn()-.5)*.12),i%2?'#c9a878':'#a98a5e',.15));return K.fuse(S)}
  // the way down into one that is shut: a ladder, and boards over the top of it if it is logs you walk on. In a cellar there are posts in the corners and beams under the roof
  function inside(o,h,d,Y){const[u,w]=TRAP.cellar.hatch,L=[],bar=(a,b,r,c)=>{const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=v.length();L.push(K.paint(new T.CylinderGeometry(r,r*1.1,l,7).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),c,.14))},foot=w+.05,head=h-.08,up=floored(o)?(K.deckAt(o.x,o.z)-raw(o.x,o.z))*U-.1:-9,top=max(Y(u,h)-.02,up);/* earth banked up to the floor of the house, where it stands clear of the ground */if(up>-9)for(const[a,b]of[[0,-1],[1,0],[0,1],[-1,0]]){const lo=min(...[-1,0,1].map(i=>Y((a||i)*h,(b||i)*h)))-.12,H=up+.06-lo;if(H>.14)L.push(K.paint(new T.BoxGeometry(a?.12:2*h+.24,H,a?2*h:.12).translate(a*(h+.06),lo+H/2,b*(h+.06)),'#5a4430',.1))}
    for(const e of[-.2,.2])bar([u+e,-d,foot],[u+e,top,head],.03,'#7a5c3e');for(let y=.25;y<d-.08;y+=.28){const t=y/d;bar([u-.27,y-d,foot+(head-foot)*t],[u+.27,y-d,foot+(head-foot)*t],.022,'#a98a5e')}
    if(o.w>1&&(o.g||0)>=goes(o)){for(const a of[-1,1])for(const b of[-1,1])bar([a*(h-.08),-d,b*(h-.08)],[a*(h-.08),Y(a*h,b*h)-.05,b*(h-.08)],.075,'#5f4631');for(const a of[-.55,.15])bar([a,Y(a,-h)-.1,-h+.02],[a,Y(a,h)-.1,h-.02],.07,'#6a4d33')}
    if(o.b&&!floored(o)){const y=Y(u,w)+.17;for(let i=0;i<5;i++)L.push(K.paint(new T.BoxGeometry(.95,.035,.18).translate(u,y,w-.4+i*.2),i%2?'#a98658':'#c9a878',.14));for(const e of[-.34,.34])L.push(K.paint(new T.BoxGeometry(.09,.03,1).translate(u+e,y+.03,w),'#6a4d33',.14))}return L}
  // a length of trench. Where another one runs into it there is no wall and no bank. The earth from it lies along one side
  function trenchMesh(o){const R=TRAP.trench,d=depth(o)*U,L=[],C=[],y0=raw(o.x,o.z),c=cos(o.a||0),s=sin(o.a||0),W=(u,v)=>[o.x+(u*c+v*s)*M,o.z+(-u*s+v*c)*M],Y=(u,v)=>(raw(...W(u,v))-y0)*U,sd=(o.x*977+o.z*613)%1,rn=(()=>{let i=0;return()=>{const v=sin((++i+sd)*127.1)*43758.5;return v-Math.floor(v)}})();
    const N=holes.filter(q=>q!==o&&!q.c&&hypot(q.x-o.x,q.z-o.z)<.24),other=(u,v)=>{const[x,z]=W(u,v);let k=0;for(const q of N)if(inPit(q,x,z,P.half-.02))k=max(k,depth(q)*U);return k};
    const col=(k,m)=>{const w=new T.Color(k),j=m*(.88+.24*rn());for(let i=0;i<12;i++)C.push(w.r*j,w.g*j,w.b*j)},q=(a,b,e,f,k,m)=>{L.push(...a,...b,...e,...a,...e,...f,...a,...e,...b,...a,...f,...e);col(k,m)};
    const S=[];for(const a of[90,75,60,45,30,15])S.push([-R.len-R.half*sin(a*PI/180),R.half*cos(a*PI/180),-sin(a*PI/180)]);for(let i=0;i<=24;i++)S.push([-R.len+i*R.len/12,R.half,0]);for(const a of[15,30,45,60,75,90])S.push([R.len+R.half*sin(a*PI/180),R.half*cos(a*PI/180),sin(a*PI/180)]);
    for(let i=0;i+1<S.length;i++){const[v,w,n]=S[i],[v2,w2,n2]=S[i+1];
      if(min(other(-w,v),other(w,v),other(-w2,v2),other(w2,v2))<=d+1e-6)q([-w,Y(-w,v)-d,v],[w,Y(w,v)-d,v],[w2,Y(w2,v2)-d,v2],[-w2,Y(-w2,v2)-d,v2],'#5a4430',.62);
      for(const e of[-1,1]){const u=e*w,u2=e*w2,k=min(other(u,v),other(u2,v2));if(k<d-.01)for(let j=0;j<2;j++){const f=k+(d-k)*j/2,g=k+(d-k)*(j+1)/2;q([u,Y(u,v)-f,v],[u,Y(u,v)-g,v],[u2,Y(u2,v2)-g,v2],[u2,Y(u2,v2)-f,v2],'#6d5238',.9-.2*j)}
        const p=(m,u,v,w,n,h)=>{const x=u+e*m*sqrt(max(0,1-n*n)),y=v+m*n;return[x,Y(x,y)+h,y]},A=p(.16,u,v,w,n,-.02),B=p(.16,u2,v2,w2,n2,-.02);if(!k&&!other((A[0]+B[0])/2,(A[2]+B[2])/2)){const a=p(.05,u,v,w,n,.02),b=p(.05,u2,v2,w2,n2,.02);q([u,Y(u,v)+.004,v],[u2,Y(u2,v2)+.004,v2],b,a,'#6b543a',.95);q(a,b,B,A,'#6b543a',.95)}}}
    if(o.e===undefined){const k=(o.g||1)/R.goes,X=[[.58,-.02],[.85,.24],[1.12,.27],[1.65,-.04]],y=(j,v)=>{const u=X[j][0]+.07*sin(v*3+sd*9+j);return[u,Y(u,v)+X[j][1]*k*(1+.18*sin(v*4.3+sd*20+j)),v]};for(let i=0;i<11;i++){const v=-1.65+i*.3;if(X.some(([u])=>other(u,v+.15)||other(u-.12,v+.15)))continue;for(let j=0;j<3;j++)q(y(j,v),y(j+1,v),y(j+1,v+.3),y(j,v+.3),'#6b543a',.93)}}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(L),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));g.computeVertexNormals();if(!o.s&&!o.b)return g;const G_=[g];
    if(o.s)for(let i=0;i<8;i++){const v=-1.4+.4*i,u=i%2?.14:-.14;G_.push(K.paint(new T.CylinderGeometry(.004,.026,.55,6).rotateX((rn()-.5)*.24).rotateZ((rn()-.5)*.24).translate(u,Y(u,v)-d+.24,v),i%2?'#c9a878':'#a98a5e',.15))}
    if(o.b)for(let i=0;i<R.logs;i++){const v=(i-(R.logs-1)/2)*.27;G_.push(K.rod(1.9+.2*rn(),.12,'#5f4631').rotateZ(PI/2).translate(0,max(Y(-.7,v),Y(.7,v))+.02,v))}return K.fuse(G_)}
  const model=o=>(o.k===3?trenchMesh:pitMesh)(o).scale(M,M,M),besides=o=>{if(o.k===3)for(const q of holes)if(q!==o&&q.k===3&&live(q)&&hypot(q.x-o.x,q.z-o.z)<.24){const m=live(q);m.geometry.dispose();m.geometry=model(q)}};
  const live=o=>{const m=K.live.get(o);return m?.own?m:null};
  const baited=(m,o)=>{m.clear();const p=o.c&&o.food[0];if(!p)return;const q=new T.Mesh(K.bait(p),mat);q.position.y=.05*M;q.castShadow=true;m.add(q)};
  function show(o){const was=live(o);if(o.k>=2&&was&&was.c===o.c){was.geometry.dispose();was.geometry=model(o);baited(was,o);besides(o);return}hide(o);if(o.k>=2){again();const m=new T.Mesh(model(o),mat);m.position.set(o.x,raw(o.x,o.z),o.z);m.rotation.y=o.a||0;m.castShadow=m.receiveShadow=true;m.own=1;m.c=o.c;baited(m,o);wor.add(m);K.live.set(o,m);for(const v of o.k===3?[-1.3,0,1.3]:[0])G.press(o.x+v*sin(o.a||0)*M,o.z+v*cos(o.a||0)*M,kd(o).half*(o.k===3?1.1:1.2)*M,1,1);besides(o);G.blocked();G.replant();return}
    const m=K.show(o,o.k?'fall'+(o.g||0)+(o.st?1:0):'snare'+(o.g?1:'')+(o.st||0));if(o.k===1&&o.food[0]&&!o.st){const p=o.food[0],q=new T.Mesh(K.bait(p),mat);q.position.set(.08*M,.06*M,-.02*M);q.castShadow=true;m.add(q)}}
  function hide(o){const m=K.live.get(o);if(m?.own)m.geometry.dispose();K.hide(o)}
  function gone(o){hide(o);const L=list(),i=L.indexOf(o);if(i>=0)L.splice(i,1);if(o.k>=2){again();besides(o);G.blocked();G.replant()}K.dirty()}

  /* ---- something is in it ---- */
  const mineToo=o=>(o.by||G.myName())===G.myName();
  // the animal in a trap, whoever's phone it is run by
  const held=o=>o.st!==2?null:G.beasts.find(b=>b.trap===o&&!b.dead&&!b.away&&!b.bad)||G.beasts.find(b=>b.id===o.kd&&!b.dead&&!b.away&&!b.bad&&hypot(b.x-o.x,b.z-o.z)<.07)||null;
  function slay(b,o,txt){b.hpl=null;b.mine=b.trail=b.met=null;b.hush=0;b.trap=null;b.kill({id:'fall'});b.txt=txt;won(b,o)}
  function won(b,o){if(!mineToo(o))return;const D=data();D.killed[b.id]=(D.killed[b.id]||0)+1;K.practise('trap',3)}
  // It is heard, by you and by whatever else is about, and if it is near enough for you to hear you are told what the noise was
  const LEGGED='Pulling its leg out of a hole',FELL=o=>o.k>=2?'Something has fallen in your '+hole(o):'Something is caught in your snare',LEG=o=>'Something has put a leg down your '+hole(o);
  const told=(o,b,txt)=>{const e=G.me();own(o).told=G.now()+15;if(e&&!e.dead&&hypot(e.x-b.x,e.z-b.z)*U<bellows(longOf(b)))K.got(txt)};
  function racket(o,b,txt,crash){const len=longOf(b),k=min(1,len/4);if(crash){say(o,'knock',3,1.2+1.3*k);say(o,'twig',2,1.6);say(o,'twig',1.3,1);say(o,'thud',max(2,len),1.1+1.3*k);G.noise?.(o.x,o.z,.6+len*M)}
    G.call(b,'distress',TRAP.cry.loud[0]);b.cry_=rnd(1.5,3);b.caughtT=G.now();if(!b.hung)heard(b);told(o,b,txt)}
  // light enough for the sapling to lift
  const hangs=(o,b)=>!o.k&&!!o.g&&o.st===2&&kgOf(b)<=TRAP.spring.hangs,lift=b=>{const o=b.hung&&(b.trap||b.hangs);return o&&o.st===2&&o.kd===b.id&&hypot(b.x-o.x,b.z-o.z)<.07?TRAP.spring.high*M:0};
  const free=b=>{b.hung=0;b.with&&(b.with.with=null);b.with=null;if(b.chaser)b.chaser.prey_===b&&(b.chaser.prey_=null);b.chaser=null;if(b.prey_)b.prey_.chaser=null;b.prey_=b.mine=b.trail=b.met=null;b.trek&&(b.trek.on=0);b.lean=0;b.v=0;b.q=[]};
  function hold(b,o,left){free(b);b.trap=o;b.tug=3;o.st=2;o.kd=b.id;if(o.k===2)o.l=o.f=0;[b.x,b.z]=o.k>=2?within(o,b.x,b.z,.45):[o.x+rnd(-.35,.35)*M,o.z+rnd(-.35,.35)*M];o.left=left??rnd(...(o.k>=2?kd(o).secs:o.g?TRAP.spring.secs:TRAP.snare.secs));own(o).lost=0;changed(o)}
  const within=(o,x,z,m)=>{const[u,v]=lit(o,x,z),c=cos(o.a||0),s=sin(o.a||0),l=o.k===3?1.2:m,p=clamp(u,-(m=o.k===3?.1:m),m)*M,q=clamp(v,-l,l)*M;return[o.x+p*c+q*s,o.z-p*s+q*c]};
  const away=(b,o,txt,run=1.6,r=.6)=>{b.trap=null;b.q=[];b.lk=0;seen.set(b,G.now()+TRAP.wary);b.bolt({x:o.x,z:o.z},txt,run,r)};
  const hole=o=>o.k===3?'trench':o.w>1?'cellar':o.w?'storage pit':'pit',spot=(o,u,v)=>{const c=cos(o.a||0),s=sin(o.a||0);return[o.x+(u*c+v*s)*M,o.z+(-u*s+v*c)*M]};
  // It has found a way up. It has had enough of whatever it was after
  function scramble(o,b){o.st=0;const a=random()*6.3,w=o.k===3?spot(o,random()<.5?-1.2:1.2,lit(o,b.x,b.z)[1]):[o.x+cos(a)*(kd(o).half*1.45+.25)*M,o.z+sin(a)*(kd(o).half*1.45+.25)*M];b.full=max(b.full||0,G.now()+rnd(30,60));away(b,o,'Scrambling out of a '+hole(o));[b.x,b.z]=w;changed(o)}
  // life.js hands over an animal that is held, in place of everything else it might do. False: it isn't any more
  function held_(b,dt){if(!b.trap)return b.down?heave(b,dt):false;const o=b.trap;if(o.st!==2||!list().includes(o)){b.trap=null;return false}
    b.q=[];b.v=0;b.mine=b.met=null;b.tug=(b.tug||0)-dt;if(b.tug<-rnd(3,9))b.tug=rnd(2,5);const on=b.tug>0;b.pose=on?'mired':'look';b.hung=hangs(o,b)?1:0;b.txt=b.hung?'Hanging from a cord':o.k>=2?on?'Trying to get out of a '+hole(o):'Down in a '+hole(o):on?'Fighting a cord round its neck':'Held by a cord';if(on)b.yaw+=sin(G.now()*2.3+b.seed)*dt*1.5;if(o.k===3){/* only room to face along it */const e=(o.a||0)-PI/2-b.yaw,w=e-PI*Math.round(e/PI);b.yaw+=w*min(1,dt*4)}
    o.left-=dt*(on?1.4:.6);if((b.cry_=(b.cry_??rnd(1,5))-dt)<0){const C=TRAP.cry,w=clamp((G.now()-(b.caughtT??-99))/C.tires);b.cry_=rnd(...(w<1?C.gap:C.worn));G.call(b,'distress',C.loud[0]+(C.loud[1]-C.loud[0])*w);G.sound(o.k>=2?'dig':'rustle',1.5+longOf(b)*.5,1.4-.5*w,[b.x,b.y,b.z]);if(o.k<2&&!b.hung)heard(b)/* nothing on the ground can get at what hangs */}
    if(o.left<=0&&o.k===3){scramble(o,b);return true}
    if(o.left<=0){const t=o.k===2?'Died in a pit':'Strangled in a snare';o.st=o.k===2?0:1;slay(b,o,t);changed(o);return true}
    // a strong one may tear loose. The better you are at it, the less often
    const S=o.g&&!o.k?TRAP.spring:TRAP.snare,kg=kgOf(b);if(on&&random()<dt*(o.k>=2?longOf(b)>2.6?.0012:0:S.loose*(1+3*kg/S.snap)/(1+.35*lv()))){if(o.k>=2)scramble(o,b);else{o.st=3;away(b,o,'Tearing loose');changed(o)}}return true}
  // one in trouble makes a noise, and a hungry hunter close by comes to see
  function heard(b){for(const h of G.beasts)if(h!==b&&!h.away&&!h.bad&&!h.dead&&h.dom==='land'&&h.P.diet==='meat'&&h.hunger>.55&&!h.trap&&!h.mine&&!h.met&&!h.prey_&&!h.chaser&&h.pose!=='sleep'&&!h.q[0]?.hunt&&h.size>b.size*1.15&&hypot(h.x-b.x,h.z-b.z)<1.1&&G.mine(h)&&G.mine(b)&&random()<.3){h.with=null;h.lk=0;h.q=[{hunt:b,t:0}];return}}

  /* ---- something comes to it ---- */
  const can=b=>!b.away&&!b.bad&&!b.dead&&!b.trap&&!b.down&&!b.fall&&b.dom==='land'&&!b.P.man&&G.mine(b);
  const say=(o,k,s,v)=>G.sound(k,s,v,[o.x,G.ht(o.x,o.z)+.02,o.z]);
  // the cord across the path is pulled, and the log comes round. What is hunting you forgets about it
  function swings(o,b){o.st=1;say(o,'thud',3,1.8);say(o,'twig',1.5,1.4);const s=swung(K.tuf(b),b.grow||1,random()),hunted=!!b.mine;if(K.harm(b,s)){b.txt='Killed by a swinging log';won(b,o);changed(o);return}
    G.learn(b,'hurt',{x:o.x,z:o.z});G.call(b,'distress',.5);free(b);b.lame=max(b.lame||0,G.now()+30+150*min(1,s));if(hunted){b.full=G.now()+rnd(30,60);b.met={w:'run',t:0,off:0,nx:G.now()+4}}away(b,o,'Hurt, and getting away',1.3,.7);changed(o)}
  function drop(o,b){const kg=kgOf(b),r=struck(kg,o.g,lv(),random());if(r==='steal'){o.food=[];changed(o);return}
    o.st=1;o.food=[];say(o,'thud',2+o.g,1.6);if(r==='kill'){b.x+=(o.x-b.x)*.8;b.z+=(o.z-b.z)*.8;free(b);G.call(b,'distress',.4);slay(b,o,'Killed under a '+(o.g?'stone':'log'))}
    else{if(r==='hurt'){const s=clamp(.55*TRAP.fall.kg[o.g?1:0]/kg,.08,.7);if(K.harm(b,s)){b.txt='Killed under a '+(o.g?'stone':'log');won(b,o);changed(o);return}b.lame=max(b.lame||0,G.now()+90*s)}free(b);away(b,o,r==='hurt'?'Hurt, and getting away':'Startled')}changed(o)}
  function catches(o,b){const kg=kgOf(b),r=looped(kg,random(),o.g);if(r==='slip')return;if(r==='hold'){hold(b,o);say(o,'twig',1,1);racket(o,b,FELL(o));return}
    o.st=r==='break'?3:1;say(o,'twig',1.6,1.2);if(r==='break'){free(b);if(random()<.4)b.lame=max(b.lame||0,G.now()+40);away(b,o,'Breaking loose')}changed(o)}
  // What an animal knows about a hole. An open one it sees, unless it is at a dead run after something or away from it, and then it may not. One with something in it nobody misses. A covered one is only ground, until it has been down it
  const felt=(b,o)=>!!b.felt?.some(f=>f.o===o&&f.t>G.now()),feel=(b,o)=>{b.felt=[...(b.felt||[]).filter(f=>f.o!==o&&f.t>G.now()),{o,t:G.now()+TRAP.hole.recall}]};
  const rush=b=>!!(b.mine||b.prey_||b.chaser||b.q[0]?.hunt||b.panic>G.now()||b.v>b.speed*1.4),busy=o=>o.st===2||G.beasts.some(b=>b.down?.o===o&&!b.dead);
  const look_=new WeakMap,misses=(b,o)=>{let q=look_.get(b);if(!q||q.o!==o||G.now()>q.t)look_.set(b,q={o,v:random()<TRAP.hole.blind});q.t=G.now()+10;return q.v};
  // will it not set foot here?
  function shy(b,x,z){if(!holes.length||x<bx||x>bX||z<bz||z>bZ||b.P.man||b.trap||b.down)return false;const len=longOf(b),/* it plans its way wide of the edge, but may cut the corner a little as it goes, or it would catch on it */room=(TRAP.hole.room[0]+TRAP.hole.room[1]*len)*(hypot(x-b.x,z-b.z)<.012?TRAP.hole.slack:1);for(const o of holes){if(abs(x-o.x)>.16||abs(z-o.z)>.16||(o.g||0)<1||o.b||o.w&&roofed(o)||o.k===3&&len>TRAP.trench.over)continue;
      const d=off(o,x,z);if(d>=room||d>off(o,b.x,b.z)+.01)continue;if(felt(b,o)||!o.c&&(busy(o)||!rush(b)||!misses(b,o)))return true}return false}
  // The ground under one that is down a hole, as a function of x and z: nothing if it isn't, or is too long to be
  function under(b){const o=at(b.x,b.z);if(!o||longOf(b)>kd(o).long&&b.trap!==o||!b.dead&&!b.P.man&&o.st===2&&held(o)!==b)return null;if(o.k===3)return(x,z)=>raw(x,z)-depth(o);const y=raw(o.x,o.z)-depth(o);return()=>y}
  // what steps in it: the middle of a small one, any foot of one that is too long to go down whole
  const treads=(o,b,long)=>inPit(o,b.x,b.z)&&!lidOn(o,b.x,b.z)||longOf(b)>long&&!!b.legs?.some(l=>!l.arm&&l.p&&inPit(o,l.p.x,l.p.z)&&!lidOn(o,l.p.x,l.p.z));
  // through the cover. Too long for the hole, and it only gets a leg in
  function through(o,b){o.c=0;o.food=[];changed(o);if(longOf(b)<=P.long)return into(o,b);legIn(o,b)}
  function legIn(o,b){
    // the big ones don't fit, but a leg goes down to the hip, and with sharp sticks at the bottom that is the end of most chases
    const s=rnd(.04,.1)+(o.s?spiked(b,1.3):0),hunted=!!b.mine;if(K.harm(b,s)){b.txt=o.s?'Killed on sharp stakes':'Broke its leg in a pit';won(b,o);return}feel(b,o);G.learn(b,'hurt',{x:o.x,z:o.z});free(b);b.lame=max(b.lame||0,G.now()+60+120*min(1,s));if(hunted)b.full=G.now()+rnd(30,60);racket(o,b,LEG(o),1);stuck(o,b,hunted)}
  const stuck=(o,b,hunted)=>{b.down={o,l:b.legs?.find(l=>!l.arm&&l.p&&inPit(o,l.p.x,l.p.z)),y:raw(o.x,o.z)-depth(o),t:rnd(...TRAP.hole.leg),hunted}};
  // it stands there with a leg down, heaves it out, and is off
  function heave(b,dt){const d=b.down;b.q=[];b.v=0;b.mine=b.met=null;b.pose='mired';b.txt=LEGGED;if((d.t-=dt)>0)return true;b.down=null;b.pose='';if(d.hunted)b.met={w:'run',t:0,off:0,nx:G.now()+4};crossed.set(b,G.now()+6);away(b,d.o,'Limping away from a hole',1.2,.7);return true}
  // what the points do, as a share of all it can take. The same sum as for the stakes you put up in a row: impale() in camp.js
  const spiked=(b,pace)=>{const t=K.tuf(b);return 26*(max(1,t.kg)/70)**.3*pace*(t.hide<=2?1:t.hide===3?.45:.08)*rnd(.75,1.25)/(t.hp*max(.15,(b.grow||1)**1.8))};
  function into(o,b){feel(b,o);free(b);hold(b,o);racket(o,b,FELL(o),1);let k=.02*K.tuf(b).kg**.25*rnd(.5,1.5);if(o.s){k+=spiked(b,1.6);o.left=min(o.left,rnd(60,160))}if(K.harm(b,k)){b.txt=o.s?'Killed on sharp stakes':'Killed by the fall';b.trap=null;o.st=0;won(b,o);changed(o)}}
  // An animal at a trench. What isn't in a hurry stops at the edge and goes another way. What comes at a run is in it, or gets a leg in, or is so big that it steps across
  const crossed=new WeakMap;function ditch(o,b,now){const R=TRAP.trench,len=longOf(b);if(o.st===2||now<(crossed.get(b)||0)||!treads(o,b,R.long))return;
    if(len>R.over){crossed.set(b,now+6);b.v*=.5;return}
    if(!(b.mine||b.prey_||b.chaser||b.q[0]?.hunt||b.v>b.speed*1.4)){const[u,v]=lit(o,b.x,b.z);[b.x,b.z]=spot(o,(u<0?-1:1)*(R.half+.15+len*.12),v);b.q=[];b.lk=0;b.v=0;b.txt='Stopping at the edge of a trench';return}
    if(len<=R.long)return into(o,b);crossed.set(b,now+8);if(random()<.55)legIn(o,b)}
  const PERIOD=.1;let tick=0,slow=0;
  // a floor that has come or gone over one changes how it looks, and where he is if he was in it
  function lids(){const e=G.me();/* word from a friend's phone may have put another in its place */if(below&&!list().includes(below))below=holes.find(o=>o.w&&list().includes(o)&&hypot(o.x-below.x,o.z-below.z)<.1*M)||below;if(below&&(!e||!list().includes(below)||!inPit(below,e.x,e.z)||!roofed(below))){const o=below;below=null;if(list().includes(o))K.restore(o)}let up='';for(const o of holes)if(o.w){const q=own(o);q.ft=0;const f=floored(o);if(q.was!==undefined&&q.was!==f)changed(o);q.was=f;if((o.g||0)<P.goes)up+=o.x+','+o.z+';'}if(up!==(lids.up||'')){lids.up=up;K.boards()}}
  function step(dt){const L=list();if(!L.length)return;if((cutT-=dt)<0){cutT=1;if(holes.length){cuts();lids()}}if((tick-=dt)>0)return;const el=PERIOD-tick;tick=PERIOD;const S=slow-el<=0;slow=S?1:slow-el;const e=G.me(),now=G.now(),D=data();
    for(const o of[...L]){if(!G.inside(o.x,o.z,2.9))continue;const q=own(o);if(S&&o.w&&(o.g||0)>=P.goes&&G.tends(o.x,o.z))K.instore(o);
      if(o.food[0]){K.age(o.food[0],el);if(o.food[0].from&&o.food[0].f<=0&&random()<el/60){o.food=[];changed(o)}}
      if(o.st===2)keep(o,q,el);else q.caught=0;
      // one that a friend's phone runs, with a leg down it
      if(S&&o.k>=2&&!(q.told>now)){const b=G.beasts.find(b=>!b.dead&&!G.mine(b)&&b.txt===LEGGED&&hypot(b.x-o.x,b.z-o.z)<.3);if(b)told(o,b,LEG(o))}
      // the first moments after you come back to one that has been left
      if(q.back===undefined){q.back=D.t-(o.t??D.t);q.wait=2.5}if(q.wait>0&&(q.wait-=el)<=0&&G.tends(o.x,o.z))while_(o,q.back);if(D.t-(o.t??D.t)>TRAP.least&&!(q.wait>0)){q.back=D.t-o.t;q.wait=2.5}if(!(q.wait>0))o.t=D.t;
      if(e&&!e.dead&&!e.vr){if(o.k>=2)person(o,q,e);/* you know where the cord is, and step over it, but not at a run */else if(o.k===1&&o.g===2&&!o.st&&e.v>.08&&!e.up&&!e.face&&hypot(e.x-o.x,e.z-o.z)*U<TRAP.swing.near&&e.y<G.ht(o.x,o.z)+.5*M){o.st=1;say(o,'thud',3,1.8);changed(o);K.staked(e)}}
      if(o.st&&o.k<2||o.k>=2&&!o.c&&(o.g||0)<3)continue;
      for(const b of G.beasts){if(abs(b.x-o.x)>.3||abs(b.z-o.z)>.3||!can(b))continue;
        // it had a leg down here on a friend's phone, and is run by this one now
        if(o.k>=2&&b.txt===LEGGED&&now>=(crossed.get(b)||0)){stuck(o,b,false);continue}
       const d=hypot(b.x-o.x,b.z-o.z)*U,len=longOf(b);
        if(o.k===3){ditch(o,b,now);continue}if(o.k===2){const long=kd(o).long;if(treads(o,b,long)){/* open: in it goes, if nothing else is in there, or a leg does */if(!o.c){if(now<(crossed.get(b)||0))continue;if(busy(o)||len>long&&(felt(b,o)||!rush(b))){crossed.set(b,now+4);if(inPit(o,b.x,b.z))away(b,o,'Stepping back from a pit',1,.4)}else if(len<=long)into(o,b);else legIn(o,b)}else if(kgOf(b)>=P.tread)through(o,b);/* what is too light for the cover has the bait and is off */else if(o.food[0]&&b.q[0]?.trap===o&&b.q[0].pose){o.food=[];changed(o)}}continue}
        if(o.k===1&&o.g===2){if(len<TRAP.swing.low||d>TRAP.swing.near+len*.25||b.v<b.speed*.15||now<(seen.get(b)||0))continue;seen.set(b,now+4);if(random()<TRAP.swing.trip+.05*lv()){swings(o,b);break}continue}
        const mind=b.q[0]?.trap===o;if(o.k===1&&mind&&d<TRAP.fall.near+len*.4){drop(o,b);break}
        if(d>(o.k?TRAP.fall.near*.6:TRAP.snare.near)+len*.1||b.v<b.speed*.15||now<(seen.get(b)||0))continue;seen.set(b,now+4);if(random()<(o.k?.2:.5+.1*lv())){o.k?drop(o,b):catches(o,b);break}}
      if(S&&(o.k===1||o.k===2&&o.c)&&!o.st&&o.food[0])lure(o,now)}}
  // the smell of the bait works as it does for any food that lies about: see lure() in camp.js
  function lure(o,now){const p=o.food[0];if(G.beasts.some(b=>b.q[0]?.trap===o))return;for(const b of G.beasts){if(!can(b)||b.mine||b.met||b.prey_||b.chaser||b.with||b.trek?.on||b.pose==='sleep'||b.hunger<.12||now<(seen.get(b)||0)||!K.wants(b,p))continue;const q=b.q[0];if(q?.cur||q?.hunt||q?.raid||q?.lie||q?.hot||q?.c)continue;
      const d=hypot(b.x-o.x,b.z-o.z)*U,far=K.reach(p,G.nose(b))*(p.k?1:G.carry(o.x,o.z,b.x,b.z));if(d>far||!b.ok(o.x,o.z)||random()>(.05+.16*clamp(b.hunger))*(1.2-d/far))continue;
      b.with=null;b.lk=0;b.q=[{go:[o.x,o.z],txt:p.k?'Going over to something it can eat':'Following a smell of food',run:.85,lie:o,trap:o},{pose:'eat',t:3,txt:o.k===2?'Eating something off the ground':'Reaching for something under a '+(o.g?'stone':'log'),trap:o,face:[o.x,o.z]}];return}}
  // somebody walks on the cover, or lands on what is under it
  function person(o,q,e){const in_=inPit(o,e.x,e.z);if(!in_){q.me=0;return}if(o.c){if(e.y<raw(o.x,o.z)+.5*M&&!e.up&&!e.face){say(o,'knock',2,1.6);o.c=0;o.food=[];changed(o)}return}
    const n=G.beasts.find(b=>b.trap===o);if(n&&!n.dead&&n.P.diet==='meat'&&(q.bit=(q.bit||1)-PERIOD)<0){q.bit=rnd(1.5,3);K.nipped(e,n)}
    if(o.s&&!q.me&&e.y<raw(o.x,o.z)-depth(o)+.25*M){q.me=1;K.staked(e)}}
  // the animal in it may have been killed, or gone to another phone, or not be there yet after a rest
  function keep(o,q,el){const b=G.beasts.find(b=>b.trap===o);if(b){if(b.dead||b.away||b.bad){b.trap=null;if(b.dead){o.st=o.k>=2?0:3;changed(o)}}else q.lost=0;return}
    const n=held(o);if(n){q.lost=0;if(G.mine(n)){const l=o.left;hold(n,o,l)}else{/* a friend's phone runs it. It hangs here as well, and you hear it too, once */if(!q.caught){q.caught=1;if(q.back!==undefined)told(o,n,FELL(o))}n.hangs=o;n.hung=hangs(o,n)?1:0}return}if((q.lost+=el)<4||!G.tends(o.x,o.z))return;
    const f=G.beasts.filter(b=>b.id===o.kd&&can(b)&&!b.near).sort((a,b)=>hypot(a.x-o.x,a.z-o.z)-hypot(b.x-o.x,b.z-o.z))[0];if(f&&hypot(f.x-o.x,f.z-o.z)<1&&!shown(o))hold(f,o,o.left);else{o.st=o.k>=2?0:1;changed(o)}}
  const shown=o=>max(abs(o.x-G.OFF.x),abs(o.z-G.OFF.z))<1.85;
  // What happened while nobody was near. Only real animals that live close to it can be in it, and only if you are too far off to see one turn up there
  function while_(o,secs){if(secs<TRAP.least)return;if(o.k===3){if(o.st===2&&(o.left-=secs)<=0){const b=held(o);if(b)scramble(o,b);else{o.st=0;changed(o)}}return}if(o.st===2){o.left-=secs;const b=held(o);if(b&&o.left<=0&&G.mine(b)){const t=-o.left;o.st=o.k===2?0:1;slay(b,o,o.k===2?'Died in a pit':'Strangled in a snare');stale(b,t);changed(o)}return}
    if(o.st||o.k===2&&!o.c||shown(o))return;const bait=o.food[0],fit=b=>{const kg=kgOf(b);return o.k===0?looped(kg,.6,o.g)==='hold':o.k===1&&o.g===2?longOf(b)>=TRAP.swing.low&&swung(K.tuf(b),b.grow||1)>=1:o.k===1?kg>=TRAP.fall.light&&kg<TRAP.fall.kg[o.g?1:0]*1.4:kg>=P.tread&&longOf(b)<=P.long};
    const N=G.beasts.filter(b=>can(b)&&!b.near&&!b.trek?.on&&!b.with&&hypot(b.x-o.x,b.z-o.z)<.9&&!(max(abs(b.x-G.OFF.x),abs(b.z-G.OFF.z))<1.85)&&fit(b)&&(!bait||K.wants(b,bait)));
    if(random()>=lucky(secs,N.length,!!bait,o.k===1&&o.g===2?0:o.k)){if(bait&&secs>DAY&&random()<.5){o.food=[];changed(o)}return}
    const b=N[random()*N.length|0],ago=random()*secs;o.food=[];b.x=o.x;b.z=o.z;b.y=G.ht(o.x,o.z);
    if(o.k===1){o.st=1;free(b);slay(b,o,o.g===2?'Killed by a swinging log':'Killed under a '+(o.g?'stone':'log'));stale(b,ago)}else{if(o.k===2){o.c=0;show(o)}hold(b,o);if(o.k===2&&o.s)o.left*=.3;if((o.left-=ago)<=0){const t=-o.left;o.st=o.k===2?0:1;slay(b,o,o.k===2?'Died in a pit':'Strangled in a snare');stale(b,t)}}changed(o)}
  // it has been lying there a while, and others may have been at it
  const stale=(b,t)=>{b.dt=t;b.meat=clamp(1-max(0,t-75)*.004*rnd(.4,1.6),.08,1)};

  /* ---- what you can do at one ---- */
  const there=o=>list().includes(o),need=(k,n)=>(K.kit()[k]||0)>=n,TOOLS=['bigspear','copperspear','tuskspear','bonespear','javelin','heartspear','hardspear','spear','axe','knife','stone','stick'];
  function options(o){const D=data(),L=[],act=K.act,opt=(n,f,x={})=>({n,f,...x}),b=held(o);
    if(b){const t=TOOLS.find(k=>D.bag[k]&&(o.k<2||/spear|stone/.test(k)));if(t||o.k<2&&kgOf(b)<3)L.push(opt('Finish it off',()=>act('',1.3,'hit:'+(/spear/.test(t||'')?'jab:'+t:'chop:'+(t||'')),()=>{if(!there(o)||held(o)!==b)return;G.take(b,1);o.st=o.k>=2?0:1;free(b);b.trap=null;G.call(b,'distress',.4);b.hpl=null;b.kill({id:'you'});b.txt='Killed by you';won(b,o);changed(o)}),{now:1,w:t}));
      if(o.k<2)L.push(opt('Let it go',()=>act('',1.6,'grab:tie',()=>{if(!there(o)||held(o)!==b)return;G.take(b,1);o.st=1;free(b);away(b,o,'Running free');changed(o)}),{low:1}));return L}
    if(o.k>=2)return pitOptions(o,L,opt);
    if(o.k===1&&o.g!==2)bait(o,L,opt);
    if(o.st&&(o.st!==3||need('cord',1)))L.push(opt(o.k?o.g===2?'Haul the log back again':'Prop the '+(o.g?'stone':'log')+' up again':o.st===3?'Tie a new loop':o.g?'Bend the sapling down again':'Open the loop again',()=>act('',o.k?o.g===2?8:3.5:o.g?4:2,o.k?'hit:prop:'+(o.g===1?'slab':'log'):'whittle:tie:cord:stick',()=>{if(!there(o)||!o.st||o.st===2)return;if(o.st===3){if(!need('cord',1))return;K.use('cord',1)}o.st=0;K.practise('trap',.5);changed(o)}),{auto:1}));
    L.push(opt(o.k?'Take it apart':'Take the snare down',()=>act('',1.6,'grab:'+(o.k?'lift:'+(o.g===1?'slab':'log'):'tug:cord'),()=>{if(!there(o)||o.st===2)return;gone(o);if(o.k){K.spill('stick',o.x,o.z,o.g===2?6:3);K.spill(o.g===1?'slab':'log',o.x,o.z);if(o.g===2)K.give('rope')}else{K.give('stick',o.g?2:1);const n=(o.g?2:1)-(o.st===3?1:0);if(n)K.give('cord',n)}if(o.food[0]&&!o.food[0].k)K.takeFood(o.food[0]);K.touch()}),{low:1}));return L}
  // Something to draw them. On a pit it is always for you to choose, since what comes for meat may be what you dug it to keep away
  function bait(o,L,opt){const D=data(),act=K.act;if(!o.st&&!o.food.length&&(o.k===1||o.c)){const g=D.bag[D.held]>0&&K.greens(D.held)?{k:D.held}:null,p=D.food.find(p=>p.from==='guts')||o.k===1&&D.food.find(p=>!p.c&&K.threads(p))||D.food.find(p=>!(p.c===1)),bug=p&&o.k===1&&K.threads(p);for(const q of[g,p])if(q)L.push(opt('Put the '+K.nameOf(q)+(o.k===2?' on it':' under it'),()=>act('',1.2,'grab:'+'put:'+(q.k||(K.threads(q)?'bug0':'food0')),()=>{if(!there(o)||o.st||o.food.length||o.k===2&&!o.c)return;if(q.k){if(!(D.bag[q.k]>0))return;K.use(q.k);o.food=[{k:q.k}]}else{const i=D.food.indexOf(q);if(i<0)return;D.food.splice(i,1);if(!D.food.length&&D.held==='food')D.held='';o.food=[q];K.touch()}changed(o)}),{w:q.k||'food',auto:o.k===1&&!q.k&&(q.from==='guts'||D.food.length>K.spareFood||bug&&D.belly>K.starving)}))}}
  function pitOptions(o,L,opt){const D=data(),act=K.act,e=G.me();if(inPit(o,e.x,e.z)&&!o.c&&steep(o)&&!lidOn(o,e.x,e.z))return L;if((o.g||1)<goes(o)){if(need('stick',1))L.push(opt('Keep digging',()=>dig(o),{w:'stick',auto:(own(o).dug||mineToo(o))&&(e.air??1)>.35&&wornNow()<=TRAP.dig.ready&&!G.nearL().some(b=>b.mine&&!b.dead)?1:0}))}
    else if(o.k===3)trenchOptions(o,L,opt);else if(o.w)lid(o,L,opt);
    else if(!o.c){const l=o.l||0,f=o.f||0,clear=()=>there(o)&&!o.c&&!inPit(o,G.me().x,G.me().z)&&!G.beasts.some(b=>b.trap===o);
      if(!o.s&&!l&&need('stick',P.stakes)&&D.bag.knife)L.push(opt('Stand sharp sticks in the bottom',()=>act('',7,'whittle:stake:stick',()=>{if(!there(o)||o.s||o.l||!need('stick',P.stakes))return;K.use('stick',P.stakes);o.s=1;K.practise('trap',1);changed(o)}),{w:'knife'}));
      // The cover goes on with whatever you have, a stick or a bunch at a time. Once it is begun, or there are points under it, he sees to the rest of it himself
      const lay=(k,q,most,n,how)=>L.push(opt(n,()=>act(how,1+1.3*min(most-(o[q]||0),K.kit()[k]||0),'whittle:lay:'+k,()=>{const n=min(most-(o[q]||0),K.kit()[k]||0);if(!clear()||n<1)return;K.use(k,n);o[q]=(o[q]||0)+n;if(q==='f'&&o.f>=P.fibre){o.c=1;o.l=o.f=0;K.practise('trap',1)}changed(o)}),{w:k,auto:o.s||l?1:0}));
      if(l<P.stick){if(need('stick',1))lay('stick','l',P.stick,'Lay sticks across it','Laying sticks')}else if(f<P.fibre&&need('fibre',1))lay('fibre','f',P.fibre,'Lay fern over the sticks','Laying fern')}
    bait(o,L,opt);/* not while there is anything in it */if(o.w&&(roofed(o)||K.stored(o)))return L;
    L.push(opt('Fill it in',()=>act('Filling it in',3+4*(o.g||1),'dig',()=>{const e=G.me();if(!there(o)||inPit(o,e.x,e.z)||G.beasts.some(b=>b.trap===o))return;if(o.w&&K.stored(o))return;/* with the earth that came out of it, or as much from somewhere else */if(!need('earth',o.e||0)){K.got('There isn’t enough earth here to fill it');return}if(o.e)K.use('earth',o.e);if(o.food[0]&&!o.food[0].k)K.takeFood(o.food[0]);if(o.w)K.unstore(o);gone(o);if(o.b)K.spill('log',o.x,o.z,TRAP.trench.logs);K.touch()}),{low:1}));return L}
  // A roof of split logs over a storage pit. What is in it is out of the sun and the rain and nobody else can get at it, and you can walk over it. You lift one to reach in
  function lid(o,L,opt){const act=K.act,n=TRAP.store.logs,clear=()=>there(o)&&!G.beasts.some(b=>b.trap===o)&&!inPit(o,G.me().x,G.me().z);
    if(roofed(o)&&below!==o)L.push(opt('Climb down',()=>descend(o),{nh:1}));
    if(o.w===1&&roofed(o)&&K.grade('keep')>=3&&need('stick',1))L.push(opt('Dig it down into a cellar',()=>{if(!there(o)||!roofed(o))return;o.w=2;own(o).dug=1;changed(o);dig(o)},{w:'stick'}));if(inPit(o,G.me().x,G.me().z))return;
    if(o.b)L.push(opt('Take the logs up',()=>act('',4,'grab:lift:log',()=>{if(!clear()||!o.b)return;o.b=0;const e=G.me();K.spill('log',e.x+(e.x-o.x)*.2,e.z+(e.z-o.z)*.2,n);changed(o)}),{w:'log',low:1}));
    else if(need('log',n))L.push(opt('Lay split logs over it',()=>act('Laying logs',8,'hit:hew:axe>lift:log',()=>{if(!clear()||o.b||!need('log',n))return;K.use('log',n);o.b=1;K.practise('keep',3);changed(o)}),{w:'log'}))}
  function trenchOptions(o,L,opt){const D=data(),act=K.act,R=TRAP.trench,clear=()=>there(o)&&!G.beasts.some(b=>b.trap===o);
    if(open(o).length&&need('stick',1))L.push(opt('Dig on from the end',()=>K.again('trench'),{w:'stick'}));
    if(!o.s&&need('stick',R.stakes)&&D.bag.knife)L.push(opt('Stand sharp sticks in the bottom',()=>act('',6,'whittle:stake:stick',()=>{if(!clear()||o.s||!need('stick',R.stakes))return;K.use('stick',R.stakes);o.s=1;K.practise('trap',1);changed(o)}),{w:'knife'}));
    if(o.b)L.push(opt('Take the logs up',()=>act('',3,'grab:lift:log',()=>{if(!clear()||!o.b)return;const e=G.me();if(onLogs(o,e.x,e.z)&&inPit(o,e.x,e.z))return;o.b=0;const[x,z]=[e.x+(e.x-o.x)*.3,e.z+(e.z-o.z)*.3];K.spill('log',x,z,R.logs);changed(o)}),{w:'log'}));
    else if(need('log',R.logs))L.push(opt('Lay logs across it',()=>act('',4,'grab:lift:log',()=>{if(!clear()||o.b||!need('log',R.logs))return;K.use('log',R.logs);o.b=1;changed(o)}),{w:'log'}))}
  // the ends of a trench that nothing runs on from, and which way they point
  const open=o=>[-1,1].map(e=>{const s=sin(o.a||0)*e,c=cos(o.a||0)*e;return{x:o.x+s*TRAP.trench.len*M,z:o.z+c*TRAP.trench.len*M,s,c}}).filter(q=>!holes.some(h=>h!==o&&inPit(h,q.x,q.z)));
  // Where the next length would go: across the way you face, or on from the end of one that is there already, towards where you look
  function along(x,z,yaw){const R=TRAP.trench,a=yaw+PI/2;let best=null,bd=2.6*M;for(const o of list())if(o.k===3)for(const q of open(o)){const X=x-q.x,Z=z-q.z,l=hypot(X,Z)||1;if(l<bd&&(X*q.s+Z*q.c)/l>.1){bd=l;best={x:q.x+X/l*R.len*M,z:q.z+Z/l*R.len*M,a:Math.atan2(X,Z)}}}return best||{x,z,a}}
  /* ---- digging ---- */
  // how hard the ground is, 0 to 1: soft by fresh water and after rain, hard where it is dry, steep or high up
  const hardAt=(x,z)=>clamp(.05+.45*(G.wetAt?.(x,z)??.5)+.9*G.slope(x,z)-.35*(data().damp||0));
  // how worn out his arms are, 0 to 1
  const wornNow=()=>{const D=data();return clamp((D.worn||0)-max(0,D.t-(D.wornT||0))/TRAP.dig.back)},wear=k=>{const D=data();D.worn=clamp(wornNow()+k);D.wornT=D.t};
  // One press, and he keeps at it until it is deep enough, his arms give out or you move. He gets down in it, throws the earth out on the heap, and stops for breath when he has none left
  function dig(o){const S=TRAP.dig,e=G.me();if(!there(o)||!e||(o.g||1)>=goes(o)||o.c)return;if(wornNow()>S.ready){K.got('Your arms need a rest first');return}if(roofed(o)&&below!==o)return descend(o,()=>dig(o));const q=own(o),hard=hardAt(o.x,o.z),d=K.act('Digging',1e4,'dig',()=>{}),slow=d.T/1e4;q.dug=1;
    let[u,v]=lit(o,e.x,e.z);const far=max(.01,hypot(u,v)),c=cos(o.a||0),s=sin(o.a||0);if(o.k===3){u=0;v=clamp(v,-1.1,1.1)}else{const r=o.w?.9:.35;u*=r/far;v*=r/far}const X=o.x+(u*c+v*s)*M,Z=o.z+(-u*s+v*c)*M;let p=0,n=0,stab=0,threw=0,air=e.air??1,rest=0,pit=e.pit;
    d.beat=S.beat;d.bar=()=>(o.g||0)/goes(o);d.w=K.kit().bone?'bone':'stick';
    // hands() reads the stroke from how long he has been at it
    const at_=k=>{d.t=d.T-(n%500+k)*S.beat};
    /* with a roof over him he stays down there until you want him up */d.quit=()=>{if(below!==o)out(o,1.3)};/* and back to it after a drink (camp.js) */d.again=()=>{if(there(o))K.back(o,()=>dig(o))};
    // true when there is no more to do
    d.each=dt=>{if(!there(o)||o.c||G.beasts.some(b=>b.trap===o))return true;const kit=K.kit();if(!kit.stick)return true;
      const dx=X-e.x,dz=Z-e.z,l=hypot(dx,dz);if(l>.002){const k=min(1,1.3*M*dt/l);e.x+=dx*k;e.z+=dz*k;if(!e.vr&&!e.tq&&pit!==undefined)e.pit+=(-.62-e.pit)*min(1,dt*2);at_(0);if(l>.02)return false}
      if(rest){air=min(1,e.air??1);at_(0);if(air<S.rest)return false;rest=0}
      air-=dt*S.tire*(K.winded?.()??1);e.air=min(e.air??1,max(0,air));
      p+=dt/(S.beat*slow);at_(p);
      if(!stab&&p>=.3){stab=1;say(o,'dig',1,1.4)}
      if(!threw&&p>=.8){threw=1;const h=raw(o.x,o.z),w=[o.x+.5*c*M,o.z-.5*s*M];for(let i=0;i<3;i++)G.splash?.(w[0]+(i*.35)*c*M,(below===o?e.y:max(h,e.y))+(.35+.15*i)*M,w[1]-(i*.35)*s*M,.32,4,2)}
      if(p<1)return false;
      p-=1;n++;stab=threw=0;const g0=o.g||0,helped=G.now()-(q.help??-99)<14?2:1;o.g=min(goes(o),g0+helped*S.beat/(kd(o).work||1)/goSecs(hard,g0,{bone:kit.bone,axe:kit.axe},lv()));
      K.practise('strong',S.beat*.05);K.practise('dig',S.beat/10);/* how fast he goes at it is in act(), as for any work of the hands */if(Math.floor(o.g)>Math.floor(g0))K.practise(o.w?'keep':'trap',1);bringUp(o,(o.g-g0)*SOIL.kg*(kd(o).work||1)/helped,q);changed(o);
      // on hard ground the axe breaks it up between one scoop and the next
      d.w=hard>.45&&kit.axe&&d.w!=='axe'?'axe':kit.bone?'bone':'stick';if(d.w==='stick'&&random()<S.snap){K.use('stick');say(o,'twig',1.4,1.4)}
      wear(S.beat*slow*(1/S.worn+1/S.back)/(1+.06*(K.skilled?.('fit')||0)));if(o.g<goes(o)&&wornNow()>=.99){K.got('Your arms can’t do any more for now');return true}
      if(air<S.low)rest=1;return o.g>=goes(o)};
    d.done=()=>{if(o.w!==2)out(o,2)}}
  // What a stroke brings up. kg of it goes to whatever the scoop is of, and as soon as there is enough for a piece it lies by the hole: the earth on the heap, the rest across from it. The first of each is pointed out
  function bringUp(o,kg,q){const k=scoopOf(K.soil(o.x,o.z),clamp((o.g||0)/P.goes),random(),random()),B=q.up||={};B[k]=(B[k]||0)+kg;const n=Math.floor(B[k]/KILOS[k]);if(!n)return;B[k]-=n*KILOS[k];if(k==='earth')o.e=(o.e||0)+n;
    const w=kd(o).half+(o.k===3?.75:1.15),[u,v]=k==='earth'?[w,0]:[-w,{stone:-1.1,flint:-.2,greenstone:.35,grey:.9}[k]??1.45];
    K.heaped(k,n,t=>{for(const s of[1,-1]){let d=u+Math.sign(u)*t*1.9,c;/* outside the house, if he digs in one */let i=0;for(;i<20&&K.built(...c=spot(o,s*d,v));i++)d+=Math.sign(u)*.4;if(i)c=spot(o,s*(d+Math.sign(u)*.8),v);if(!at(...c)&&!G.solid(...c,.005,.05))return c}return null});
    if(k!=='earth'&&!(q.saw||={})[k]){q.saw[k]=1;K.got('There’s '+(k==='stone'?'stone':k==='flint'?'flint':k==='greenstone'?'green stone':k+' clay')+' in the ground here')}}
  // down through the hatch, to stand at the foot of the ladder
  function descend(o,then){const d=K.act('Climbing down',1.8*(data().leg>0?2:1),'mud:clamber',()=>{const e=G.me();if(!e||!there(o)||!roofed(o))return;below=o;[e.x,e.z]=spot(o,TRAP.cellar.hatch[0]-.1,.35);e.y=e.peak=floorOf(o);e.vx=e.vy=e.vz=0;e.face=e.up=null;e.yaw=(o.a||0);moved(o);then?.()});d.firm=1}
  const moved=o=>{K.restore(o);K.dirty()}
  // up over the edge, the way you are facing, however hard you are pushed. A pit you are digging has a step left in it
  function out(o,secs){const e=G.me();if(!e||!inPit(o,e.x,e.z)||!steep(o))return;const d=K.act('Climbing out',secs*(data().leg>0?2.5:1),'mud:clamber',()=>over(o));d.firm=1}
  function over(o){const e=G.me();if(!e||!inPit(o,e.x,e.z))return;if(below===o){below=null;[e.x,e.z]=spot(o,TRAP.cellar.hatch[0]-.1,-.1);e.y=e.peak=K.stand(e.x,e.z);e.vy=e.vx=e.vz=0;e.face=null;moved(o);return}for(const a of[0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6,3.1]){const w=e.yaw+a,r=(o.k===3?1:kd(o).half+.75)*M,x=(o.k===3?e.x:o.x)-sin(w)*r,z=(o.k===3?e.z:o.z)-cos(w)*r;if(at(x,z)||G.solid(x,z,.012,.3)||!G.inside(x,z,2.95))continue;e.x=x;e.z=z;e.y=e.peak=G.ht(x,z);e.vy=e.vx=e.vz=0;e.face=null;K.practiseClimb();return}}
  // Down in a pit there is one thing to do, and nobody needs hands for it to be offered
  function around(e){const o=mine(e.x,e.z);if(!o||!steep(o))return[];return[{n:'Climb out',nh:1,go:1,first:1,f:()=>{const d=K.act('Climbing out',(below===o?2:max(1.5,2.95*depth(o)*U))*(data().leg>0?2.5:1),'mud:clamber',()=>over(o));/* he may still be walking when you press it */if(d)d.firm=1}}]}
  // for walking: from inside, the sides stop you a little short of the wall, except in one that is hardly begun
  // Nobody walks onto a cover they can see the marker stones of, but running you may not stop in time
  const stops=(x,z,X,Z,run)=>{if(!run&&holes.some(o=>o.c&&inPit(o,X,Z,P.half+.15)&&!inPit(o,x,z,P.half+.15)))return true;if(!run&&!mine(x,z)){const q=mine(X,Z);if((q?.k===3||q?.w)&&steep(q))return true}
    // from inside, along it is open and the sides are not
    const o=mine(x,z);if(!o||!steep(o))return false;const D=(x,z)=>{let k=9;for(const q of holes)if(!q.c&&steep(q)&&abs(q.x-x)<.14&&abs(q.z-z)<.14)k=min(k,off(q,x,z)+(q.k===3?.2:.28));return k},n=D(X,Z);return n>0&&n>D(x,z)},shallow=(x,z)=>{const o=mine(x,z);return!!o&&!steep(o)};
  function fitsTrench(o){const D=data(),R=TRAP.trench;for(let v=-1.5;v<=1.5;v+=.5)for(const u of[-.45,.45]){const[X,Z]=spot(o,u,v);if(!G.inside(X,Z,2.85)||G.DEN.near.length&&G.DEN.at(X,Z)||G.hw(X,Z)+dug(X,Z)<R.goes*R.deep*M+.003||hypot(raw(X+.02,Z)-raw(X-.02,Z),raw(X,Z+.02)-raw(X,Z-.02))>.018||G.solid(X,Z,.012,.3))return false}
    if([-.9,0,.9].some(v=>holes.some(q=>inPit(q,...spot(o,0,v),q.k===3?P.half-.1:P.half+.3))))return false;return![...D.walls,...D.fires,...D.baskets,...D.beds,...D.racks,...D.piles,...list().filter(q=>q.k<2)].some(q=>off(o,q.x,q.z)<.65)}
  // where one may go. The ground under a pit has to be dry all the way down
  function fits(k,x,z,a=0){if(k==='trench')return fitsTrench({k:3,x,z,a});const D=data();if(!G.inside(x,z,2.85)||G.DEN.near.length&&G.DEN.at(x,z))return false;const big=k==='pitstore';if(k!=='pit'&&!big)return G.slope(x,z)<.6&&G.hw(x,z)>.002&&!at(x,z)&&!list().some(o=>hypot(o.x-x,o.z-z)<(o.k===2?1.7:.7)*M);
    const S=big?TRAP.store:P,under_=big&&[-1,0,1].every(i=>[-1,0,1].every(j=>K.deck(...spot({x,z,a},i*1.45,j*1.45)))),deep=S.goes*S.deep*M,c=cos(a),s=sin(a),q_={k:2,w:big?1:0,x,z,a};for(let i=0;i<9;i++){const r=(S.half+.3)*M,u=(i%3-1)*r,v=(Math.floor(i/3)-1)*r,X=x+(big?u*c+v*s:u),Z=z+(big?v*c-u*s:v);if(G.hw(X,Z)<deep+.004||G.slope(X,Z)>.4||(under_?G.solid(X,Z,.003,.3)?.t===1:G.solid(X,Z,.03,.3)))return false}
    /* one stash may lie where it is to be, and goes into it */const S_=big?D.baskets.filter(q=>q.g&&q.g<3&&off(q_,q.x,q.z)<-.4):[];if(S_.length>1)return false;
    return![...D.walls.filter(w=>!(under_&&K.offGround(w))),...D.fires,...D.baskets,...D.beds,...D.racks,...D.piles,...list()].some(o=>big?/* the store it is to be, which lies in the middle, goes into it */!S_.includes(o)&&(list().includes(o)?hypot(o.x-x,o.z-z)<(o.k>=2?4.6:2.6)*M:off(q_,o.x,o.z)<.6):hypot(o.x-x,o.z-z)<(o.w?3.4:2.6)*M)}
  // where one fits under the floor of a house by this spot: in the middle of four squares of it
  function beneath(x,z){let b=null,bd=2.6*M;for(const w of data().walls)if(K.isDeck(w)&&hypot(w.x-x,w.z-z)<4*M)for(const i of[-1,1])for(const j of[-1,1]){const[X,Z]=spot({x:w.x,z:w.z,a:w.a},i*1.1,j*1.1),d=hypot(X-x,Z-z);if(d<bd&&fits('pitstore',X,Z,w.a)){bd=d;b={x:X,z:Z,a:w.a}}}return b}
  function place(r,o){const k=/^deadfall/.test(r.k)?1:r.k==='pit'||r.k==='pitstore'?2:r.k==='trench'?3:0;Object.assign(o,{k,st:0,food:[],by:G.myName(),t:data().t});delete o.y;if(k===1)o.g=+r.k[8];if(!k&&r.k==='snare1')o.g=1;if(k===3){const e=G.me();if(e&&(e.x-o.x)*cos(o.a)-(e.z-o.z)*sin(o.a)<0)o.a+=PI;o.b=0}if(k>=2){o.g=TRAP.dig.first;o.c=o.s=o.l=o.f=o.e=0}if(r.k==='pitstore'){o.w=1;o.b=0;for(const q of data().baskets)if(q.g&&q.g<3&&off(o,q.x,q.z)<-.4)K.recentre(q,o)}list().push(o);show(o);K.practise(o.w?'keep':'trap',1);G.blocked()}
  // word from a friend's phone about one, put right. False if it makes no sense
  function sane(d,m){const whole=(v,a,b)=>clamp(Math.floor(+v||0),a,b);d.k=whole(d.k,0,3);d.st=whole(d.st,0,3);d.a||=0;if(d.k===2&&d.w)d.w=+d.w===2||list().find(o=>o.id===d.id)?.w===2?2:1;d.g=d.k>=2?clamp(+d.g||0,TRAP.dig.first,d.k===2?goes(d):P.goes):whole(d.g,0,d.k?2:1);d.left=clamp(+d.left||0,0,P.secs[1]);if(d.k===3){d.b=d.b&&d.g>=P.goes?1:0;d.food=[];delete d.w}else if(d.k===2&&d.w){d.b=d.b&&d.g>=P.goes?1:0;d.s=0}else{delete d.b;delete d.w}if(d.k>=2){d.c=d.k===2&&!d.w&&d.c&&d.g>=P.goes?1:0;d.s=d.s?1:0;if(!d.c)d.food=[];if(d.e!==undefined)d.e=whole(d.e,0,400);d.l=d.g>=P.goes&&!d.c&&!d.w?whole(d.l,0,P.stick):0;d.f=d.l>=P.stick?whole(d.f,0,P.fibre-1):0;/* a hole never gets shallower. Word of it from someone else while you dig means there are two of you at it */const o=list().find(o=>o.id===d.id);if(o?.k>=2){if(d.g>(own(o).net||0)&&d.g<goes(d))own(o).help=G.now();own(o).net=d.g;d.g=max(d.g,o.g||0);if(o.e!==undefined)d.e=max(d.e||0,o.e)}}else{delete d.e;delete d.c;delete d.s;delete d.l;delete d.f}if(typeof m.by==='string'&&m.by.length<=20)d.by=m.by;if(typeof m.kd==='string'&&Object.hasOwn(G.HUMANS,m.kd))d.kd=m.kd;if(d.st===2&&!d.kd)d.st=0;return d.food.length<2}
  return{along,storeAt,floorOf,lidded:(x,z)=>{const o=storeAt(x,z);return!!o&&roofed(o)},beneath,roofed,deep:(x,z)=>{const o=storeAt(x,z);return o?depth(o)*U:0},upFloor,descend,cellar:(x,z)=>storeAt(x,z)?.w===2,hatchOf:o=>spot(o,...TRAP.cellar.hatch),/* he is down in one with its lid on. brim: how high the ground over him is */below:(x,z)=>!!below&&(x===undefined||inPit(below,x,z)),brim,hid:(x,z)=>{const o=below&&inPit(below,x,z)?below:null;return o?depth(o):0},edge:(o,x,z,m)=>{const a=Math.atan2(x-o.x,z-o.z),c=cos(a-(o.a||0)),s=sin(a-(o.a||0)),r=(kd(o).half/max(abs(c),abs(s))+m)*M;return[o.x+sin(a)*r,o.z+cos(a)*r]},near:(o,x,z)=>o.k===3?spot(o,0,clamp(lit(o,x,z)[1],-1.8,1.8)):[o.x,o.z],dig,hardAt,on:(x,z)=>holes.some(o=>inPit(o,x,z,P.half+.12)),step,options,around,place,fits,show,hide,gone,again,dug,at:mine,stops,shallow,shy,under,hold:held_,lift,held,sane,sig:o=>[o.k,o.st,o.k>=2?Math.floor((o.g||0)*32):o.g||0,o.b||0,o.w||0,o.l||0,o.f||0,o.c||0,o.s||0,o.kd||'',o.food.map(p=>(p.from||p.k)+p.c).join()].join('.'),holes,
    // for tests
    _:{depth,hold,catches,drop,swings,through,into,while_}}}
