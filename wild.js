// Wildfire: where it can burn, how it starts, how the wind and the slope drive it, and what is left behind.
// Campfires, torches and embers are in camp.js. This only reads where campfires are, and tells camp.js what is alight so a branch can be lit from it.
// Is it real? Yes. Petrified logs from the Chinle of Arizona and Utah carry fire scars: low ground fires burned the undergrowth, and the big trees
// lived and grew over the wound (Byers and others 2014 and 2020). So here the ferns burn and most trees are left standing, blackened.
// Guesses: how often fires came, what set them off (lightning, as today), how fast they moved, and how soon the ferns came back.
import * as T from 'three';
import {HALF,PERIOD,TILES} from './land.js?v=1920300000';
const {sin,cos,PI,hypot,min,max,abs,random,floor,exp,ceil}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},rnd=(a,b)=>a+random()*(b-a);
export const FIRE={
  cell:PERIOD/120,         // one patch of ground, about a metre across
  perDay:[.01,.06],  // chance of a lightning fire each day in the middle of the dry season, and in the storms that end it. None in the wet season
  first:[.6,1.4],    // days: somebody who has never had fire gets their first one to go and find this soon, picked at random, which is three to seven minutes
  again:[2.5,4],     // days from that one until another, if they never got to it: twelve to nineteen minutes. After they have had fire there is no help
  off:[1.8,2.6],     // how far away it comes down, in map units: 40 to 57 metres, at the edge of what you see on foot. Its smoke shows from much further
  seen:70,           // map units from which the smoke of a wildfire can be made out on foot, about a mile
  stay:1440,         // seconds that first one smoulders for, whatever the weather: about five days
  embers:[300,1440], // and any other that lightning lights: one to five days. Really a struck tree can smoulder for anything from hours to weeks
  spread:.07,        // chance a second that a burning patch lights a dry one beside it, in still air on the flat
  wind:2.4,slope:2.6,// how much a following wind and a rising slope hurry it
  burn:[9,26],       // seconds a patch flames for, thin to thick
  glow:200,          // seconds it goes on glowing. Rain puts it out
  back:1700,         // seconds until the ferns have grown back: about six days here. Really it would be weeks to months
  most:600};         // patches one fire can burn before it dies down by itself

export function wildfire(G){
  const {ht,hw,GR}=G,C=FIRE.cell,N=120,NN=N*N,PT=N/TILES,mod=(v,n)=>((v%n)+n)%n;
  // The patches cover the ground the phone holds and wrap round as it moves along (see ground.js). I0 and J0: the patch in its north-west corner, counted from where the first map begins
  let I0=GR.A*PT,J0=GR.B*PT;const col=k=>I0+mod(k%N-I0,N),row=k=>J0+mod((k/N|0)-J0,N),cell=(i,j)=>i<I0||j<J0||i>=I0+N||j>=J0+N?-1:mod(j,N)*N+mod(i,N);
  const at=(x,z)=>cell(floor((x+HALF)/C),floor((z+HALF)/C)),cx=k=>-HALF+(col(k)+.5)*C,cz=k=>-HALF+(row(k)+.5)*C;
  // the same number for the same patch on every phone, wherever it is
  const name=k=>(col(k)+8192)*16384+row(k)+8192,named=g=>cell(floor(g/16384)-8192,g%16384-8192);
  const fuel=new Float32Array(NN),left=new Float32Array(NN),glow=new Float32Array(NN),char=new Float32Array(NN),burning=new Set,embers=new Set;let spent=0,T0=0,dirty=true,rowT=0,scareT=0,lightT=0,seenT=0;
  const grow=k=>{const x=cx(k),z=cz(k),h=ht(x,z);fuel[k]=h<.006||G.salt(x,z)?0:clamp(G.veg(x,z))*(1-smooth((.05-G.wetAt(x,z))/.04))};for(let k=0;k<NN;k++)grow(k)
  // how ready everything is to burn, 0 to 1. A shower wets it for a while, and in the wet season it never really dries
  const dryness=()=>clamp(1.15*(1-G.wetSeason())+.1)*(1-.9*G.wetness());
  // trodden and worn ground has little left on it to burn, so paths and camps hold a fire up
  const ready=k=>fuel[k]*(1-smooth(char[k]*1.6))*(1-.95*smooth((G.worn(cx(k),cz(k))-.12)/.4));

  /* ---------------- what you see ---------------- */
  const map=new Uint8Array(NN*2),tex=new T.DataTexture(map,N,N,T.RGFormat,T.UnsignedByteType);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=tex.minFilter=T.LinearFilter;tex.unpackAlignment=1;tex.needsUpdate=true;
  const mark=k=>{map[k*2]=255*char[k];map[k*2+1]=255*(burning.has(k)?.75:.45*clamp(glow[k]/FIRE.glow));dirty=true};
  const PER=7,SLOTS=260,F=SLOTS*PER,pos=new Float32Array(F*3),how=new Float32Array(F*3),free=[],slot=new Map;for(let i=SLOTS;i--;)free.push(i);
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('q',new T.BufferAttribute(how,3)); // q: seed, strength, 1 for smoke
  const pts=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{PX:G.PX,tm:G.TIME,WD:G.WD,WX:G.WX,uO:G.uO,uS:G.uS,lt:{value:G.light}},
    vertexShader:`attribute vec3 q;uniform float PX,tm;uniform vec2 WD,uO,uS;uniform vec4 WX;varying float a,s,t;void main(){s=q.z;t=fract(tm*(s<.5?.95:.1)*(.75+.5*q.x)+q.x*17.);float r=q.x*81.;vec3 p=position;float z;
      if(s<.5){p.xz+=vec2(cos(r+tm),sin(r*1.3+tm*.8))*.006;p.y+=t*(.03+.035*q.y);p.xz+=WD*t*t*(.008+.05*WX.z);z=.046*(1.-t*.7)*(.55+.6*q.y);a=smoothstep(0.,.15,t)*(1.-t)*step(.01,q.y)*1.25;}
      else{float tall=step(1.5,q.y);p.y+=.02+t*mix(.6-.25*WX.z,1.25-.5*WX.z,tall);p.xz+=WD*t*(.08+.75*WX.z)+vec2(cos(r+t*3.),sin(r+t*3.))*.04*t;z=mix(.06+.22*t,.04+.2*t,tall);a=smoothstep(0.,.1,t)*(1.-t)*mix(.5*min(q.y+.2,1.),.62,tall);}
      vec2 e=abs(p.xz-uO)/uS;a*=step(max(e.x,e.y),1.);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=a<.004?0.:clamp(PX*length(modelMatrix[0].xyz)*z/-v.z,1.,340.);}`,
    fragmentShader:'uniform vec3 lt;varying float a,s,t;void main(){vec2 q=gl_PointCoord-.5;float d=smoothstep(.5,.04,length(q));if(s<.5){vec3 c=mix(vec3(.95,.55,.16),vec3(.6,.1,.01),smoothstep(0.,.7,t));gl_FragColor=vec4(c*d*a,d*a*.3);}else{float k=d*a;gl_FragColor=vec4(lt*mix(.2,.5,t)*k,k);}}'}));
  pts.frustumCulled=false;pts.renderOrder=8;pts.visible=false;G.wor.add(pts);
  const lamp=new T.PointLight('#ff8a35',0,1.4,2);G.wor.add(lamp);
  const put=(k,v)=>{const s=slot.get(k);if(s===undefined)return;for(let i=0;i<PER;i++)how[(s*PER+i)*3+1]=v;g.attributes.q.needsUpdate=true};
  function show(k){const s=free.pop();if(s===undefined)return;slot.set(k,s);for(let i=0;i<PER;i++){const j=s*PER+i,x=cx(k)+rnd(-.5,.5)*C,z=cz(k)+rnd(-.5,.5)*C;pos.set([x,ht(x,z),z],j*3);how.set([random(),fuel[k],i>=PER-2?1:0],j*3)}g.attributes.position.needsUpdate=g.attributes.q.needsUpdate=true}
  // what smoulders for days sends up a thicker column, to be seen over the trees
  const more=new Map;function plume(k){if(!more.has(k)){const L=[];for(let n=0;n<2&&free.length>20;n++){const s=free.pop();L.push(s);for(let i=0;i<PER;i++)pos.set([cx(k)+rnd(-.008,.008),ht(cx(k),cz(k)),cz(k)+rnd(-.008,.008)],(s*PER+i)*3)}more.set(k,L);g.attributes.position.needsUpdate=true}return more.get(k)}
  function hide(k){for(const s of more.get(k)||[]){for(let i=0;i<PER;i++)how[(s*PER+i)*3+1]=0;free.push(s)}more.delete(k);const s=slot.get(k);if(s===undefined)return;put(k,0);slot.delete(k);free.push(s)}

  /* A fire out past the haze: a column of smoke that stands over the trees and leans with the wind, and a glow at its foot after dark.
     Like the hills in far.js it keeps its true direction and is pulled in close, so a hill in between hides it. The nearest three, wherever in the world they are */
  const FAR=[];let farT=0,farL=[];
  function column(){const n=46,p=new Float32Array(n*3),g=new T.BufferGeometry;for(let i=0;i<n;i++)p.set([random(),i/(n-1),i<n-1?0:1],i*3);g.setAttribute('position',new T.BufferAttribute(p,3));
    const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{PX:G.PX,tm:G.TIME,WD:G.WD,WX:G.WX,lt:{value:G.light},on:{value:0},gl:{value:0}},
      vertexShader:`uniform float PX,tm,on,gl;uniform vec2 WD;uniform vec4 WX;varying float a,s,b;void main(){s=position.z;float t=fract(tm*.018+position.y),r=position.x*44.;vec3 p=vec3(0.,.06,0.);float z=1.7;b=gl*pow(1.-t,3.);
        if(s<.5){p.y=t*(2.6-1.1*WX.z);p.xz=WD*t*t*(.5+1.6*WX.z)+vec2(cos(r+t*3.),sin(r+t*3.))*.12*t;z=.14+.5*t;a=on*smoothstep(0.,.06,t)*(1.-t)*.5;}else a=gl*on;
        vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=a<.004?0.:clamp(PX*length(modelMatrix[0].xyz)*z/-v.z,s<.5?PX*.008:PX*.08,300.);}`,
      fragmentShader:'uniform vec3 lt;varying float a,s,b;void main(){float d=smoothstep(.5,.0,length(gl_PointCoord-.5));if(s<.5){float k=d*a;gl_FragColor=vec4((lt*.42+vec3(1.3,.45,.1)*b)*k,k);}else gl_FragColor=vec4(vec3(1.,.42,.1)*d*a*1.4,0.);}'}));
    o.frustumCulled=false;o.renderOrder=7;o.visible=false;G.wor.add(o);return o}
  const gx=g=>-HALF+(floor(g/16384)-8192+.5)*C,gz=g=>-HALF+(g%16384-8192+.5)*C;
  // every fire there is to see from (x,z), as {x, z, d: how far, left: seconds it has yet to smoulder}: what burns or smoulders on the ground held here, and what was left smouldering further off
  function fires(x,z){const L=[],t=G.TIME.value,add=(X,Z,left)=>{const d=hypot(X-x,Z-z),o=L.find(o=>hypot(o.x-X,o.z-Z)<1.5);if(o)o.left=max(o.left,left);else if(d<FIRE.seen)L.push({x:X,z:Z,d,left})};for(const[k,s]of stay)add(cx(k),cz(k),s);if(burning.size>3){const f=nearest(x,z,9);if(f)add(f.x,f.z,FIRE.burn[1])}for(const[g,p]of past)if(p[2]>t-p[1])add(gx(g),gz(g),p[2]-t+p[1]);for(const o of G.camp()?.struck||[])add(o.x,o.z,o.left);return L.sort((a,b)=>a.d-b.d).slice(0,3)}
  // x, y, z is your eye, or nothing when you aren't on foot
  function afar(x,y,z,dt=0){if(x===undefined){for(const o of FAR)o.visible=false;return}if((farT-=dt)<0){farT=1;farL=fires(x,z)}
    for(let i=0;i<3;i++){const f=farL[i];if(!f){if(FAR[i])FAR[i].visible=false;continue}const o=FAR[i]||=column(),dx=f.x-x,dz=f.z-z,r=max(.01,hypot(dx,dz)),k=r>1.6?(1.6+Math.log(r)*1.75)/r:1,s=clamp((r-6)/30),h=G.land(f.x,f.z)*(1+.9*s*s*(3-2*s)),u=o.material.uniforms;
      // the smoke you see close by is the fire's own. This takes over as that goes out of sight
      u.on.value=smooth((r-1.3)/.5)*(1-.6*smooth(r/FIRE.seen))*(1-.6*G.rain());u.gl.value=G.night();o.visible=u.on.value>.01;o.position.set(x+dx*k,y+(h-y)*k,z+dz*k);o.scale.setScalar(k*(1+smooth(r/16)))/* drawn bigger than it is, as the far hills are */}}
  // smoke on the wind, from a fire you may not have seen yet
  let smellT=0;function smell(dt){if((smellT-=dt)>0)return;smellT=3;const e=G.me();if(!e||e.dead||e.seek)return;const w=G.wind;if(w.v<.08||G.rain()>.3)return;for(const f of fires(e.x,e.z)){const c=((e.x-f.x)*w.x+(e.z-f.z)*w.z)/max(.01,f.d);if(f.d>1.2&&f.d<20&&c>.85){smellT=G.daySecs*1.5;G.tell?.('Smoke on the wind.',5000);return}}}

  /* ---------------- burning ---------------- */
  // news: patches lit here that friends' phones haven't been told about
  const news=[],held=[]/* what has begun to smoulder, to tell friends */,tends=(x,z)=>!G.tends||G.tends(x,z);
  function light(k,told){if(k<0||burning.has(k)||fuel[k]<.12)return false;if(!told&&G.friends?.())news.push(name(k));if(!burning.size&&!embers.size)spent=0;spent++;burning.add(k);left[k]=FIRE.burn[0]+(FIRE.burn[1]-FIRE.burn[0])*fuel[k]*rnd(.8,1.2);show(k);mark(k);return true}
  function out(k){burning.delete(k);if(stay.has(k)){for(const s of[slot.get(k),...plume(k)])if(s!==undefined){for(let i=0;i<PER;i++){const j=(s*PER+i)*3;how[j]=(i+random())/PER;how[j+1]=i<1?.4:2;how[j+2]=i<1?0:1}g.attributes.q.needsUpdate=true}}else hide(k);glow[k]=FIRE.glow*rnd(.4,1)*(.3+.7*fuel[k]);embers.add(k);char[k]=1;mark(k);G.charred()}
  // a spot with something dry to burn, near (x,z) if given
  function tinder(x,z,r){let b=-1,bs=.25;for(let i=0;i<60;i++){const k=x===undefined?random()*NN|0:at(x+rnd(-r,r),z+rnd(-r,r));if(k<0)continue;const s=ready(k);if(s>bs){bs=s;b=k}}return b}
  function start(x,z,r=.15){const k=tinder(x,z,r);spent=0;return k>=0&&light(k)?[cx(k),cz(k)]:null}
  // what lightning lights goes on smouldering in the heart of the wood for days, whatever the weather
  const smoulder=(k,s)=>{stay.set(k,s);held.push(name(k),Math.round(s));G.kept?.(name(k),s)};
  // something hot has come down at (x,z), and goes on smoking for s seconds. Every phone works that out for itself, so nobody is told. Too far off to have the ground, it is only noted, as for a friend's fire
  function fell(x,z,s){const k=at(x,z);if(k<0){const g=(floor((x+HALF)/C)+8192)*16384+floor((z+HALF)/C)+8192;if(!past.has(g))past.set(g,[1,G.TIME.value,s,0]);return}if(stay.has(k)||ht(cx(k),cz(k))<0)return;if(!burning.has(k)&&!light(k,1)){burning.add(k);show(k)}stay.set(k,s);out(k)}
  function strike(){const p=start();if(p){const s=rnd(...FIRE.embers);smoulder(at(...p),s);G.strikeTree(...p,s);G.thunder(p)}return p}
  const NEXT=[];for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(u||v)NEXT.push([u,v,hypot(u,v)]);
  function creep(dt){const d=dryness(),rain=G.rain(),wind=G.wind,v=clamp(wind.v+.4*G.WX.value.z,0,1.1),tired=1-smooth((spent-FIRE.most*.6)/(FIRE.most*.4));
    for(const k of[...burning]){const i=col(k),j=row(k),h=ht(cx(k),cz(k));left[k]-=dt*(1+rain*3);if(left[k]<=0||hw(cx(k),cz(k))<0){out(k);continue}char[k]=max(char[k],.7);if(!tends(cx(k),cz(k)))continue;
      for(const[u,w,l]of NEXT){const q=cell(i+u,j+w);if(q<0||burning.has(q)||fuel[q]<.12)continue;const f=ready(q);if(f<.1)continue;const with_=(u*wind.x+w*wind.z)/l,up=(ht(cx(q),cz(q))-h)/(C*l),p=FIRE.spread*f*d*tired*(1-.93*rain)*exp(FIRE.wind*v*with_-(with_<0?.5*v:0)+FIRE.slope*clamp(up,-.6,.6))/l;if(random()<p*dt)light(q)}
      // in a strong wind burning scraps blow ahead of it and start new fires, across a river now and then
      if(v>.5&&random()<dt*.012*v*d*tired*(1-rain)){const r=rnd(.1,.34),q=at(cx(k)+wind.x*r+rnd(-.05,.05),cz(k)+wind.z*r+rnd(-.05,.05));if(q>=0&&ready(q)>.35)light(q)}}
    for(const k of embers){const s=stay.get(k);if(s>0&&!burning.has(k)){stay.set(k,s-dt);glow[k]=max(glow[k],FIRE.glow*.8);mark(k);continue}if(s!==undefined&&!burning.has(k)){stay.delete(k);hide(k)}glow[k]-=dt*(1+rain*8);if(glow[k]<=0||burning.has(k)){glow[k]=0;embers.delete(k)}mark(k)}}
  function regrow(){for(let i=0;i<N;i++){const k=rowT*N+i;if(char[k]>0&&!burning.has(k)){char[k]=max(0,char[k]-N*.5/FIRE.back);mark(k)}}rowT=(rowT+1)%N}

  /* ---------------- what starts one ---------------- */
  // Dry lightning, mostly in the first storms at the end of the dry season; and sparks from a campfire nobody is minding, in a strong wind with dry ferns close by
  const chance=()=>{const w=G.wetSeason(),turn=G.rising()?smooth((w-.12)/.2)*(1-smooth((w-.6)/.2)):0;return(FIRE.perDay[0]*smooth((.5-w)/.3)+FIRE.perDay[1]*turn)/G.daySecs};
  function sparks(dt){const o=G.me()||G.OFF;if(!tends(o.x,o.z)||burning.size||G.rain()>.05)return;if(random()<chance()*dt)strike();const d=dryness(),wind=G.wind,e=G.me();if(d<.55||wind.v<.6)return;for(const f of G.fires())if(f.fuel>40&&!(e&&hypot(e.x-f.x,e.z-f.z)<.2)&&random()<dt*.0005){const r=rnd(.07,.2),k=at(f.x+wind.x*r,f.z+wind.z*r);if(k>=0&&ready(k)>.3)light(k)}}

  // The first fire anyone has is one they go and find: lightning strikes somewhere they can walk to, and it smokes for days.
  // Nothing says so, there is only the thunder and the smoke. If they never got to it, another comes some days later
  const stay=new Map;let firstT=0;
  function firstFire(){const e=G.me(),D=G.camp();if(!e||e.dead||!D)return;const F=D.first??={};if(F.done)return;if(G.hadFire()){F.done=1;return}if(F.at===undefined)F.at=D.t+rnd(...FIRE.first)*G.daySecs;if(D.t<F.at||G.rain()>.1||stay.size||D.struck.some(o=>hypot(o.x-e.x,o.z-e.z)<3))return;
    let k=-1;for(let i=0;i<500&&k<0;i++){const a=rnd(0,2*PI),r=i<300?rnd(...FIRE.off):rnd(1.1,2.6),x=e.x+cos(a)*r,z=e.z+sin(a)*r,q=at(x,z);if(q<0||!GR.inside(x,z,2.9)||fuel[q]<(i<350?.25:.12)||char[q]>.2)continue;let ok=true;for(let t=0;t<1&&ok;t+=.03)ok=G.dry(e.x+(x-e.x)*t,e.z+(z-e.z)*t);if(ok)k=q}
    if(k<0)return;const x=cx(k),z=cz(k);if(!light(k))return;spent=FIRE.most*.9;smoulder(k,FIRE.stay);F.at=D.t+rnd(...FIRE.again)*G.daySecs;G.strikeTree(x,z);G.thunder([x,z]);G.tell?.('A crack of lightning out of a dry sky. Something’s burning, some way off.',9000)}

  /* ---------------- what runs from it ---------------- */
  const hot=(x,z)=>{const k=at(x,z);return k>=0&&burning.has(k)};
  function nearest(x,z,r){let b=-1,d=r;for(const k of burning){const e=hypot(cx(k)-x,cz(k)-z);if(e<d){d=e;b=k}}return b<0?null:{k:b,d,x:cx(b),z:cz(b)}}
  // They smell and see it coming, from further off down the wind. Nothing is brave about this one
  function scare(){for(const b of G.beasts){if(b.dead||b.bad||G.mine&&!G.mine(b)||b.P.swim||b.dom!=='land'||b.q[0]?.hot)continue;const f=nearest(b.x,b.z,.6);if(!f||f.d>.17+b.size*.5+.1*G.carry(f.x,f.z,b.x,b.z))continue;b.mine=b.trail=b.met=null;if(b.prey_){b.prey_.chaser=null;b.prey_=null}b.chaser=null;for(const r of[.5,.3,.75,.15]){b.bolt(f,'Running from the fire',2.2,r);if(b.q[0]?.go)break}if(b.q[0])b.q[0].hot=1}}
  // smoke hides your smell from anything downwind
  const smoky=(x,z)=>{if(!burning.size)return 0;const f=nearest(x-G.wind.x*.12,z-G.wind.z*.12,.35);return f?1-f.d/.35:0};

  function step(dt){if((T0+=dt)>=.5){const d=T0;T0=0;sparks(d);if(burning.size||embers.size)creep(d);regrow();if(dirty){dirty=false;tex.needsUpdate=true}}
    if((firstT-=dt)<0){firstT=2;firstFire()}pts.visible=burning.size>0||stay.size>0;smell(dt);if(burning.size&&(scareT-=dt)<0){scareT=.4;scare()}
    const e=G.me(),x=e?e.x:G.OFF.x,z=e?e.z:G.OFF.z,f=burning.size?nearest(x,z,1.5):null;if(f){const s=G.scale(),w=G.TIME.value;lamp.position.set(f.x,ht(f.x,f.z)+.06,f.z);lamp.distance=1.2*s;lamp.intensity=(.01+.09*G.night())*(.8+.14*sin(w*9)+.1*sin(w*15.7))*s*s;if(random()<dt*(f.d<.5?4:1))G.sound('crackle',7,1.1,[f.x,ht(f.x,f.z)+.02,f.z])}else lamp.intensity=0;
    for(const w of G.walls())if(w.hp>0&&(hot(w.x,w.z)||f&&hypot(f.x-w.x,f.z-w.z)<C))w.hp-=dt*.18;
    if(e&&!e.dead&&f&&f.d<.045){e.hp-=dt*(f.d<.028?.3:.09)/G.tough();e.red=max(e.red||0,.55);if(e.hp<=0)G.die('Burnt','The fire caught you.')}}
  // spots near you that are still alight or glowing, nearest first, for camp.js to take fire from
  const sources=()=>{const e=G.me();if(!e||!burning.size&&!embers.size)return[];const L=[];for(const s of[burning,embers])for(const k of s){const x=cx(k),z=cz(k),d=hypot(x-e.x,z-e.z);if(d<.14)L.push({x,z,d})}return L.sort((a,b)=>a.d-b.d).slice(0,12)};
  // the ground has moved along. What was burnt in the strip left behind is remembered, and comes back with it, regrown by as much as it would have
  const past=new Map;
  function drop(k,g,t){const s=stay.get(k);if(char[k]>.05||s||glow[k])past.set(g,[char[k],t,s||0,glow[k]]);if(slot.has(k)||more.has(k))hide(k);stay.delete(k);burning.delete(k);embers.delete(k);glow[k]=char[k]=0}
  function pick(k,t){grow(k);const g=name(k),p=past.get(g);if(p){past.delete(g);const d=t-p[1];char[k]=max(0,p[0]-d*.5/FIRE.back*2);if(p[2]>d){stay.set(k,p[2]-d);show(k);out(k)}else if(p[3]>d){glow[k]=p[3]-d;embers.add(k)}}mark(k)}
  function moved(m){const t=G.TIME.value,ALL=[];if(m)for(const q of m.tiles)for(let j=0;j<PT;j++)for(let i=0;i<PT;i++)ALL.push(mod(q.b*PT+j,N)*N+mod(q.a*PT+i,N));else for(let k=0;k<NN;k++)ALL.push(k);
    for(const k of ALL)drop(k,name(k),t);I0=GR.A*PT;J0=GR.B*PT;for(const k of ALL)pick(k,t);if(past.size>20000)for(const g of past.keys()){past.delete(g);if(past.size<=15000)break}tex.needsUpdate=true}
  const reset=()=>{past.clear();for(const k of[...slot.keys()])hide(k);stay.clear();burning.clear();embers.clear();glow.fill(0);char.fill(0);map.fill(0);tex.needsUpdate=true;G.charred()};
  /* ---------------- shared with friends ---------------- */
  const cellOk=k=>Number.isInteger(k)&&k>=0&&named(k)>=0,n1=v=>Math.round(v*100)/100;
  const changes=()=>news.length||held.length?{lit:news.splice(0,600),...(held.length?{stay:held.splice(0,60)}:{})}:null;
  // a friend may be too far off to have that ground. They keep a note of it, so its smoke still shows, and find it smouldering if they get there
  const afield=(g,s)=>{if(Number.isInteger(g)&&g>=0&&named(g)<0&&max(abs(gx(g)),abs(gz(g)))<120&&s>0&&s<1e5&&past.size<2e4){const p=past.get(g);past.set(g,[p?.[0]||1,G.TIME.value,s,p?.[3]||0])}};
  const all=()=>{news.length=held.length=0;const C=[];for(let k=0;k<NN;k++)if(char[k]>.05)C.push(name(k),n1(char[k]));return{lit:[...burning].map(name),left:[...burning].map(k=>n1(left[k])),glow:[...embers].flatMap(k=>[name(k),Math.round(glow[k])]),char:C.slice(0,12000),stay:[...stay].flatMap(([k,s])=>[name(k),s]),spent}};
  function apply(o){if(!o||typeof o!=='object')return;const L=(a,f)=>{if(Array.isArray(a))for(let i=0;i+1<a.length;i+=2)if(cellOk(a[i])&&a[i+1]>0&&a[i+1]<1e5)f(named(a[i]),a[i+1])};if(Array.isArray(o.lit))o.lit.slice(0,4000).forEach((k,i)=>{const q=cellOk(k)?named(k):-1;if(q>=0&&light(q,1)&&o.left?.[i]>0)left[q]=min(60,o.left[i])});
    if(Array.isArray(o.stay))for(let i=0;i+1<min(o.stay.length,400);i+=2)afield(o.stay[i],o.stay[i+1]);L(o.stay,(k,s)=>{stay.set(k,s);if(!burning.has(k)){show(k);out(k)}});L(o.glow,(k,g)=>{glow[k]=min(FIRE.glow,g);embers.add(k);mark(k)});L(o.char,(k,c)=>{char[k]=min(1,c);mark(k)});if(o.spent>0)spent=min(1e4,o.spent);if(o.char)G.charred()}
  return{afar,fires,moved,changes,all,apply,step,hot,stay,firstFire,light:(x,z)=>light(at(x,z)),start,strike,fell,sources,smoky,nearest,dryness,chance,reset,tex,burning,embers,charAt:(x,z)=>{const k=at(x,z);return k<0?0:char[k]},fuelAt:(x,z)=>{const k=at(x,z);return k<0?0:fuel[k]},readyAt:(x,z)=>{const k=at(x,z);return k<0?0:ready(k)},get spent(){return spent},cells:NN,at,cx,cz}}
