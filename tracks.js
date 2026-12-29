// Footprints: what each kind of foot leaves, how well the ground holds it and for how long, and what a person can read from it.
// life.js calls tracks() once with what it needs to know about the world.
// Read for this: Klein and Lucas 2021 on Triassic footprints, New Mexico Museum of Natural History and Science Bulletin 83.
// The shapes follow the footprints found in rocks of this age. Which animal made which is only certain down to the family, so two
// kinds with the same sort of foot leave the same print here too, and telling them apart goes by size.
// Snow only up high and in the far north, in winter (winter.js). The only sign of ice from this time is lake ice near the north pole of the day (Olsen and others 2022), far from this place.
import * as T from 'three';
const {sin,cos,PI,hypot,min,max,abs,floor}=Math,U=22,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const TAU=2*PI,CELLS=16,SCUFFS=1500,MANY=SCUFFS+15000,PATCH=.012; // the same on every phone, because a trail is something to follow. Scuffs on dry ground have their own few places, so they never push out prints in mud

/* ---------------- feet ---------------- */
// cell in the picture, length as a share of the body, and what it looks like to someone who doesn't know the animal. hand: how big the front print is next to the back one
export const FEET={
  three:{c:0,len:.17,say:'Three long toes with claws'},                              // Grallator and Eubrontes: meat-eating dinosaurs, and two-legged croc relatives
  round:{c:1,len:.075,hand:1,say:'A great round pad'},
  hoof:{c:2,len:.075,hand:1,say:'A split hoof'},
  shoe:{c:3,len:.17,say:'A shoe'},
  splay:{c:4,len:.13,hand:.7,say:'Short fat toes, spread wide, with a drag mark'},      // big flat amphibians
  paw:{c:5,len:.14,hand:.55,say:'Four thick toes and a small one out to the side, like a hand'},// Brachychirotherium: big croc relatives and the armoured plant-eaters
  broad:{c:6,len:.15,say:'Four broad toes, on two feet'},                            // Evazoum and its like: early long-necked dinosaurs
  drum:{c:7,len:.12,hand:.6,say:'A deep oval, as wide as a log, with stubby toes'},      // Eosauropus: the first four-footed giants
  stump:{c:8,len:.12,hand:.9,say:'A round, heavy print with five blunt toes in a row'},  // Pentasauropus: dicynodonts
  heel:{c:9,len:.13,hand:.6,say:'Five slim toes and a long heel'},                    // Apatopus: phytosaurs
  thin:{c:10,len:.13,hand:.65,say:'Thin curved toes, the outer ones longest'},          // Rhynchosauroides: lizard-like reptiles
  wide:{c:11,len:.12,hand:.9,say:'Short claws, set far apart'},                       // early turtles
  neat:{c:12,len:.11,hand:.75,say:'A small neat paw with short toes'},                 // Batrachopus: the first crocodile line; and the mammal line
  bare:{c:13,len:.26/1.7,say:'A bare human foot'}};
const OF={thero:'three',popo:'three',sauro:'broad',saurq:'drum',raui:'paw',rauiq:'paw',aeto:'paw',cursor:'neat',cyno:'neat',dicyno:'stump',phyto:'heel',lizard:'thin',drep:'thin',glider:'thin',turtle:'wide',amph:'splay',eleph:'round',horse:'hoof',man:'shoe'};
export const footOf=row=>OF[row[1]];

function picture(){const c=document.createElement('canvas');c.width=128*CELLS;c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.filter='blur(2px)';
  const el=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()},at=(n,f)=>{g.save();g.translate(n*128,0);f();g.restore()};
  // toes spread out from a point: [angle, length, thickness], each ending in a claw mark if claw is set
  const toes=(x,y,L,claw=0)=>{for(const[a,l,w]of L){g.save();g.translate(x,y);g.rotate(a);el(l*.55,0,l*.5,w);if(claw)el(l*1.05+claw,0,claw,w*.35);g.restore()}};
  at(0,()=>{for(const[a,l]of[[0,50],[.5,41],[-.5,41]]){g.save();g.translate(34,64);g.rotate(a);el(34*l/50,0,l*.62,8.5);el(34*l/50+l*.62,0,9,3.2);g.restore()}el(34,64,13,13)});
  at(1,()=>{el(50,64,34,31);for(const a of[-.75,-.25,.25,.75])el(50+cos(a)*40,64+sin(a)*40,10,8,a)});
  at(2,()=>{el(64,54,30,8,.08);el(64,74,30,8,-.08)});at(3,()=>{el(78,64,24,15);el(46,64,14,12)});
  at(4,()=>{toes(44,64,[[-1.15,44,9],[-.55,52,9.5],[0,54,10],[.6,48,9]]);el(42,64,20,24)});
  at(5,()=>{toes(48,60,[[-.42,46,10],[-.12,56,11],[.18,56,11],[.5,46,10]],5);el(42,60,22,24);el(36,100,14,8,.9)});
  at(6,()=>{toes(42,64,[[-.62,48,10.5],[-.2,60,12],[.2,60,12],[.62,46,10]],6);el(42,64,20,21)});
  at(7,()=>{el(56,64,42,34);for(const[a,r]of[[-.6,11],[-.2,12],[.2,12],[.6,10]])el(56+cos(a)*44,64+sin(a)*40,r,8,a)});
  at(8,()=>{el(46,64,32,36);for(const a of[-1,-.5,0,.5,1])el(50+cos(a)*42,64+sin(a)*44,13,9,a)});
  at(9,()=>{toes(52,62,[[-.75,40,6],[-.38,52,6.5],[-.05,58,7],[.28,52,6.5],[.75,36,5.5]],5);el(34,64,26,14);el(54,64,16,17)});
  at(10,()=>{for(const[a,l]of[[-.95,30],[-.5,44],[-.1,56],[.28,66],[.95,34]]){g.save();g.translate(36,60);g.rotate(a);el(l*.5,2,l*.5,4.4);el(l,5,8,3,.35);g.restore()}el(36,60,12,13)});
  at(11,()=>{el(50,64,20,34);for(const y of[-30,-15,0,15,30])el(88,64+y,13,5)});
  at(12,()=>{toes(50,64,[[-.6,40,7.5],[-.2,48,8],[.2,48,8],[.6,40,7.5]],3);el(48,64,17,20)});
  at(13,()=>{el(30,64,17,14);el(56,68,26,11);el(82,64,18,17);for(const[x,y,r]of[[107,50,8],[107,63,6],[103,73,5.4],[98,82,5],[92,89,4.4]])el(x,y,r*1.15,r)});
  const t=new T.CanvasTexture(c);t.anisotropy=4;return t}

/* ---------------- how you would describe it ---------------- */
const WINDS=['north','north-east','east','south-east','south','south-west','west','north-west'];
export const heading=yaw=>WINDS[(Math.round(Math.atan2(cos(yaw),sin(yaw))/(PI/4))+8)%8]; // yaw 0 faces east, and a quarter turn from there is north
export const lengthTxt=m=>m<.05?'as long as your thumb':m<.09?'as long as your finger':m<.16?'as wide as your palm':m<.23?'as long as your hand':m<.32?'as long as your foot':m<.5?'as long as your forearm':m<.8?'as long as your arm':'longer than your arm';
const COUNT=['','','two','three','four','five','six'];

export function tracks(G){
  const {ht,hw,BIG}=G,X=new Float32Array(MANY),Z=new Float32Array(MANY),T0=new Float32Array(MANY),L=new Float32Array(MANY),A=new Float32Array(MANY),Y=new Float32Array(MANY),SZ=new Float32Array(MANY)/* of the back foot, also for a front print, so either can be read as the size of the animal */,KIND=new Int16Array(MANY).fill(-1),WHO=new Int32Array(MANY);let n=0,ns=0,wipe=0;const over=new Map,key=(x,z)=>floor(x/PATCH)*65536+floor(z/PATCH);
  // a foot that comes down on an old print treads it out and takes its place
  const slot=(x,z,firm)=>{const k=key(x,z);let i=over.get(k);if(i!==undefined&&KIND[i]!==-1&&key(X[i],Z[i])===k&&(i<SCUFFS)===!firm)return i;i=firm?SCUFFS+n++%(MANY-SCUFFS):ns++%SCUFFS;if(KIND[i]!==-1){const o=key(X[i],Z[i]);if(over.get(o)===i)over.delete(o)}over.set(k,i);return i};
  const g=new T.InstancedBufferGeometry,b=new T.PlaneGeometry(1,1).rotateX(-PI/2),ATT=[['iP',4],['iQ',4],['iN',3]];g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);for(const[k,w]of ATT){const a=new T.InstancedBufferAttribute(new Float32Array(MANY*w),w);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a)}g.instanceCount=0;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{t:{value:picture()},tm:G.TIME,uO:G.uO,uS:G.uS,lt:{value:G.light}},vertexShader:`attribute vec4 iP,iQ;attribute vec3 iN;uniform float tm;uniform vec2 uO,uS;varying vec2 u;varying float a,sn;varying vec2 ld;void main(){float g=(tm-iQ.y)/iQ.w;a=g>1.||g<0.?0.:abs(iQ.z)*(1.-smoothstep(.45,1.,g));sn=step(iQ.z,0.);vec3 n=normalize(iN),f=vec3(cos(iP.w),0.,-sin(iP.w));f=normalize(f-n*dot(f,n));vec3 r=cross(f,n);float ty=floor(iQ.x),s=fract(iQ.x);vec3 p=iP.xyz+(f*position.x+r*position.z)*s+n*.0007;u=vec2((ty+.5+position.x*.98)/${CELLS}.,uv.y);ld=vec2(cos(iP.w)*.7-sin(iP.w)*.7,sin(iP.w)*.7+cos(iP.w)*.7);vec2 e=abs(p.xz-uO)/uS;if(max(e.x,e.y)>.995)a=0.;gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform sampler2D t;uniform vec3 lt;varying vec2 u,ld;varying float a,sn;void main(){vec2 q=ld*vec2(${(.028/CELLS).toFixed(5)},.028);float m=texture2D(t,u).a,l=texture2D(t,u+q).a,d=texture2D(t,u-q).a;float rim=clamp(max(l,d)-m,0.,1.),sh=clamp(m-l,0.,1.);float al=min(.92,m*.6+sh*.55)*a;vec3 c=mix(vec3(.045,.03,.018),vec3(.36,.45,.6)*lt,sn);float hi=rim*.55*a;float o=al+hi*(1.-al);if(o<.01)discard;gl_FragColor=vec4((c*al+lt*mix(vec3(.42,.32,.22),vec3(1.),sn)*hi*(1.-al))/o,o);}`});
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=1;G.wor.add(mesh);
  const push=(i,ks)=>{for(const[k,w]of ATT)if(ks.includes(k)){const q=g.attributes[k];q.addUpdateRange(i*w,w);q.needsUpdate=true}};

  // what the ground is like just here. hold: how clear a print is, last: seconds until it has gone if nothing washes it out
  // Mud by fresh water is best and holds for days, and there is more of it in the wet season. Wet sand is as good until the tide comes back. Dry ground takes a scuff at most
  function soft(x,z){const h=ht(x,z),sea=G.felt(x,z),w=G.wetness();if(G.snowAt)return G.snowAt(x,z)>.35?{hold:-.7,last:300}:{hold:.3,last:110};
    if(G.snowOn?.(x,z)>.35)return{hold:-.75,last:1100};
    if(sea>.05&&h<G.high()*sea+.004){const up=h-G.strand()*sea;return up<.0015?{hold:.95,last:700,sand:1}:{hold:.4,last:90,sand:1}}
    const mud=1-smooth((G.wetAt(x,z)-.03)/(.08+.12*G.wetSeason())),k=max(mud,w*.55);return k>.4?{hold:.45+.5*k,last:mud>.4?300+560*mud:220}:{hold:.4,last:80}}
  function put(x,z,yaw,foot,s,kind,who,hand){const q=soft(x,z),F=FEET[foot],i=slot(x,z,abs(q.hold)>.5),e=.01,h=ht(x,z);X[i]=x;Z[i]=z;Y[i]=yaw;T0[i]=G.now();L[i]=q.last;A[i]=q.hold;SZ[i]=hand?s/F.hand:s;KIND[i]=kind;WHO[i]=who;
    g.attributes.iP.setXYZW(i,x+cos(yaw)*s*.2,h,z-sin(yaw)*s*.2,yaw);g.attributes.iQ.setXYZW(i,F.c+min(.98,s),T0[i],q.hold,q.last);g.attributes.iN.setXYZ(i,ht(x-e,z)-ht(x+e,z),2*e,ht(x,z-e)-ht(x,z+e));push(i,['iP','iQ','iN']);g.instanceCount=n?SCUFFS+min(n,MANY-SCUFFS):min(ns,SCUFFS)}
  const kindOf=b=>b.kindN??=BIG.indexOf(b.row);
  // a foot has just come down. Small feet only show on soft ground
  function foot(b,l){if(b.P.wing||b.P.swim||b.v<b.speed*.08)return;const x=l.p.x,z=l.p.z;if(hw(x,z)<.0008)return;const f=b.pal?'bare':footOf(b.row);if(!f||b.size<.045||abs(x-G.OFF.x)>1.1||abs(z-G.OFF.z)>1.1)return;if(b.size<.075&&abs(soft(x,z).hold)<.5)return;
    const F=FEET[f],hand=l.k==='f'&&!b.P.biped&&!!F.hand;put(x,z,b.yaw+(l.s||0)*(b.P.man?-.12:.06),f,b.size*F.len*(b.grow<.8?b.grow:1)*(hand?F.hand:1),kindOf(b),b.no,hand)}
  // animals too far off to be drawn still leave a trail on soft ground, so it is there to be found when you get to it
  function far(b,ox,oz){if(b.dead||b.bad||b.size<.1||b.dom!=='land'&&b.dom!=='amph'||b.P.wing||b.P.swim)return;const dx=b.x-ox,dz=b.z-oz,d=hypot(dx,dz);if(d<1e-5||d>.2)return;const st=max(.012,b.legL*b.k*.7),f=footOf(b.row);if(!f)return;const F=FEET[f];
    for(let q=st-(b.owe||0);q<d;q+=st){const x=ox+dx/d*q,z=oz+dz/d*q;b.side=-(b.side||1);const w=b.size*.05*b.side,yaw=Math.atan2(-dz,dx),X2=x+sin(yaw)*w,Z2=z+cos(yaw)*w;if(hw(X2,Z2)<.0008||abs(soft(X2,Z2).hold)<.5)continue;put(X2,Z2,yaw,f,b.size*F.len*(b.grow<.8?b.grow:1),kindOf(b),b.no,false)}b.owe=((b.owe||0)+d)%st}
  // yours. They are the same sort of record as everyone else's, so a friend could follow them one day
  function you(x,z,yaw,side){if(hw(x,z)<.0004)return;put(x+cos(yaw+PI/2)*.0045*side,z-sin(yaw+PI/2)*.0045*side,yaw,'bare',FEET.bare.len*1.7/U*1.25,-2,-2,false)}
  // the tide wipes the beach clean, and rain wears prints away
  function step(dt){const N=g.instanceCount,rain=G.rain(),m=min(N,280);for(let k=0;k<m;k++){const i=wipe=(wipe+1)%N;if(KIND[i]===-1||G.now()-T0[i]>L[i])continue;let l=L[i];if(hw(X[i],Z[i])<0)l=0.001;else if(rain>.3)l=max(1,l-dt*N/m*rain*7);if(l!==L[i]){L[i]=l;g.attributes.iQ.setW(i,l);push(i,['iQ'])}}}
  // how plain a print is now, 0 to 1
  const plain=i=>{const u=(G.now()-T0[i])/L[i];return u>1?0:abs(A[i])*(1-smooth((u-.45)/.55))};
  // the plainest print in front of you, within reach of your eye
  function near(e){const fx=-sin(e.yaw),fz=-cos(e.yaw);let best=-1,bs=9;const N=g.instanceCount;for(let i=0;i<N;i++){if(KIND[i]===-1)continue;const dx=X[i]-e.x,dz=Z[i]-e.z,d=hypot(dx,dz);if(d>.12||d>.02&&(dx*fx+dz*fz)/d<.6)continue;const p=plain(i);if(p<.4)continue;const s=d*8+(KIND[i]===-2?2:0)-p*.3;if(s<bs){bs=s;best=i}}return best}
  // What can be made of it. If you have the animal in your book you can name it, or the few in your book it could be. If not, only what is there to see
  function read(i,book){const len=SZ[i]*U*.8,age=G.now()-T0[i],u=age/L[i],when=age<40?'They’re fresh: whatever made them is close.':u<.3?'The edges are still sharp.':u<.6?'The edges have started to crumble.':'They’re old and half gone.',way='heading '+heading(Y[i]);
    if(KIND[i]===-2)return{known:1,text:'Your own footprints, '+way+'.'};if(KIND[i]<-2)return{known:1,text:(G.friend?.(-3-KIND[i])||'Someone')+'’s footprints, '+way+'. '+when};
    const row=BIG[KIND[i]],f=footOf(row),F=FEET[f],seen=new Set;for(let j=0;j<g.instanceCount;j++)if(KIND[j]===KIND[i]&&plain(j)>.3&&hypot(X[j]-X[i],Z[j]-Z[i])<.35&&abs(T0[j]-T0[i])<60)seen.add(WHO[j]);
    const many=seen.size>1?' At least '+(COUNT[seen.size]||'seven')+' animals went this way.':'',could=BIG.filter(r=>book[r[0]]&&footOf(r)===f).map(r=>[r[0],SZ[i]/(G.sizeOf(r[6].draw||r[2])*F.len)]).filter(r=>r[1]>.8&&r[1]<1.25).sort((a,b)=>abs(1-a[1])-abs(1-b[1])).map(r=>r[0]);
    // the true one is always among those named if you know it
    const own=could.includes(row[0]);let L3=could.slice(0,3);if(own&&!L3.includes(row[0]))L3[2]=row[0];L3.sort();
    if(!L3.length)return{known:0,kind:row[0],text:F.say+', '+lengthTxt(len)+', '+way+'. You haven’t met anything that leaves these.'+many+' '+when};
    const list=L3.length>1?L3.slice(0,-1).join(', ')+' or '+L3.at(-1):L3[0];return{known:own?1:.5,kind:row[0],text:(L3.length>1?'Could be '+list:own?list+' tracks':'Like '+list+' tracks')+', '+way+'.'+many+' '+when}}
  return{foot,far,you,step,near,read,plain,soft,mesh,get count(){return g.instanceCount},get laid(){return n},at:i=>({x:X[i],z:Z[i],yaw:Y[i],kind:KIND[i],who:WHO[i],hold:A[i],last:L[i],t:T0[i],size:SZ[i]}),max:MANY}}
