// The night sky, and what comes down out of it. The stars turn round a point low in the north, as they would have over Pangaea, which lay near the equator; and the moon shows the shape it has in the tides (TIDE in life.js),
// so a full moon or a new one means a big tide. Nobody says so.
// The stars are not ours: over some 200 million years they have all moved on, so none of our constellations would have been there. Here they are made up, and the same every night, so a path can be learnt by them.
// What falls, and when, is in skyfall.js. Here is how it looks and sounds, and what it does where it lands.
import * as T from 'three';
import {FALL,one,still,slotOf,delay,loud,dent,bits} from './skyfall.js?v=1923300000';
const {sin,cos,PI,hypot,min,max,abs,sqrt,floor}=Math,U=22,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const NIGHT={lat:12*PI/180,stars:1500,year:383,far:11.4,
  trail:150,         // how many pieces a trail is drawn in
  die:[2.2,7],       // kills within so many half widths of the hole, and hurts out to so many
  scare:[90,900]};   // metres the bang makes animals run from, for a small one and at the most
// how clouds cover a direction. The same sum as in the dome in life.js
const PUFF=`uniform sampler2D n;uniform vec3 k;uniform float tm;float puff(vec2 p){return texture2D(n,p*.31+tm*.00035).a*.5+texture2D(n,p*.83-tm*.0005).a*.3+texture2D(n,p*2.1+tm*.0006).a*.2;}
  float clear(vec3 v){float t=mix(.6,.34,k.y),m=puff(v.xz/(v.y+.16));return 1.-.95*smoothstep(t,t+.2,m)*smoothstep(.03,.16,v.y);}`;
// which way the sky has turned, for the time of day and of year
const axis=new T.Vector3(0,-sin(NIGHT.lat),cos(NIGHT.lat));
export const turned=(q,day,today)=>q.setFromAxisAngle(axis,((day+(today/NIGHT.year)%1)%1)*2*PI);

// G: dome, PX, GR, today(), day(), night(), me(), OFF, W, land(x,z), ht, beasts, mine(b), WILD(), walls(), stock(): the trees and plants have changed, hearing(), boom(vol,at), tell, die, tough(), seen(o), daySecs, wor
export function stars(G){
  const du=G.dome.material.uniforms,uni=()=>({n:du.n,k:du.k,tm:du.tm,PX:G.PX});
  /* ---------------- the stars ---------------- */
  let s=20261;const r=()=>(s=s*16807%2147483647)/2147483647,N=NIGHT.stars,p=new Float32Array(N*3),c=new Float32Array(N*4),v=new T.Vector3;
  for(let i=0;i<N;i++){const y=r()*2-1,a=r()*2*PI,w=sqrt(1-y*y);v.set(cos(a)*w,y,sin(a)*w);
    // some of them bunch up along the Milky Way, which is where its light comes from
    if(i>N*.55){v.y*=.28;v.normalize()}p.set([v.x,v.y,v.z],i*3);const m=r()**7,t=r();c.set([t<.2?1:t<.5?.92:.78,t<.2?.8:.9,t<.2?.62:1,.16+m],i*4)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('q',new T.BufferAttribute(c,4));
  const pts=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{...uni(),sd:du.sd,lit:{value:0},turn:{value:new T.Matrix3}},vertexShader:PUFF+`uniform mat3 turn;uniform vec3 sd;uniform float PX,lit;attribute vec4 q;varying vec4 c;
      void main(){vec3 v=turn*position;float low=1.-smoothstep(.0,.5,v.y),b=q.w*(1.+(.25+.5*low)*sin(tm*(5.+9.*fract(q.w*97.))+position.x*400.));c=vec4(q.rgb,min(1.,.35+b)*k.x*(1.-lit)*smoothstep(.0,.2,v.y)*clear(v)*step(dot(v,normalize(sd)),.99905)); // none in front of the dark part of the moon
      vec4 e=modelViewMatrix*vec4(v*${NIGHT.far},1.);gl_Position=projectionMatrix*e;gl_PointSize=c.a<.01?0.:max(1.3,PX*(.0016+.0042*min(1.,b)));if(c.a<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb*c.a*smoothstep(.5,.12,d),1.);\n#include <colorspace_fragment>\n}'}));
  pts.frustumCulled=false;pts.renderOrder=1.1;G.dome.add(pts);
  const Q=new T.Quaternion,M4=new T.Matrix4;

  /* ---------------- a trail ----------------
     A ribbon along its path, always turned to face you, with a light at the front of it. head: how far down it the stone has got, 0 to 1 and on past that as what it left behind fades. Everything is a direction from your eye, pulled in behind the hills, which hide it */
  const K=NIGHT.trail;function trail(){const f=new Float32Array(K*4),ix=[],g=new T.BufferGeometry,at=()=>new T.BufferAttribute(new Float32Array(K*6),3).setUsage(T.DynamicDrawUsage);for(let i=0;i<K;i++){f.set([i/(K-1),-1,i/(K-1),1],i*4);if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}
    g.setIndex(ix);g.setAttribute('position',at());g.setAttribute('side',at());g.setAttribute('f',new T.BufferAttribute(f,2));const un={...uni(),head:{value:0},size:{value:0},tail:{value:.2},glow:{value:1},low:{value:0}},LOOK={transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:un};
    const o=new T.Mesh(g,new T.ShaderMaterial({...LOOK,side:T.DoubleSide,vertexShader:PUFF+`uniform float head,size,tail,glow,low;attribute vec2 f;attribute vec3 side;varying vec3 c;varying vec2 w;
        void main(){vec3 v=normalize(position);float b=head-f.x,a=step(0.,b)*exp(-b/tail);w=vec2(f.y,b);c=mix(mix(vec3(.5,.95,.75),vec3(1.,.62,.3),smoothstep(.0,.7,f.x)*low),vec3(1.),a*.6)*a*glow*mix(clear(v),1.,low*smoothstep(.5,.9,f.x));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position+side*f.y*size*(.12+.38*a),1.);}`,
      fragmentShader:'varying vec3 c;varying vec2 w;void main(){if(w.y<0.)discard;float d=max(0.,1.-abs(w.x));gl_FragColor=vec4(c*d*d*1.3,1.);\n#include <colorspace_fragment>\n}'}));
    const h=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(3),3)),new T.ShaderMaterial({...LOOK,vertexShader:'uniform float PX,size,glow,head;void main(){vec4 e=modelViewMatrix*vec4(position,1.);gl_Position=head<1.02?projectionMatrix*e:vec4(2.,2.,2.,1.);gl_PointSize=clamp(PX*size*2.6/11.4,2.,400.);}',
      fragmentShader:'uniform float glow;void main(){float d=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(glow*(vec3(1.)*smoothstep(.72,.86,d)+vec3(.62,1.,.85)*d*d*d*.8),1.);\n#include <colorspace_fragment>\n}'}));
    for(const q of[o,h]){q.frustumCulled=false;q.renderOrder=3}o.add(h);o.tip=h.geometry.attributes.position;o.visible=false;G.dome.add(o);return o}
  // lay it along the directions given by f(i), and put the light at the front
  const A=new T.Vector3,B=new T.Vector3,C=new T.Vector3;function lay(m,f,head){const p=m.geometry.attributes.position,q=m.geometry.attributes.side,put=(a,i,v)=>{a.setXYZ(i*2,v.x,v.y,v.z);a.setXYZ(i*2+1,v.x,v.y,v.z)};B.copy(f(0));for(let i=0;i<K;i++){A.copy(B);if(i<K-1){B.copy(f(i+1));C.subVectors(B,A).cross(A);if(C.lengthSq()>1e-16)C.normalize()}put(p,i,A);put(q,i,C)}p.needsUpdate=q.needsUpdate=true;tip(m,f,head)}
  const tip=(m,f,head)=>{const v=f(min(1,head)*(K-1));m.tip.setXYZ(0,v.x,v.y,v.z);m.tip.needsUpdate=true};
  const LIT=[];let flare=0;
  const spare=()=>{const o=LIT.find(q=>!q.on);if(o)return o;if(LIT.length<4){const q={m:trail(),on:null};LIT.push(q);return q}return LIT.find(q=>!q.on.left)||LIT[0]};
  // where a falling stone is, t of the way down, in map units. What only burns up does it high overhead, too far off for it to matter where you stand
  const way=(o,t,y)=>{const L=FALL.far*(1-t);return v.set(o.x+cos(o.az)*cos(o.el)*L,y+sin(o.el)*L,o.z+sin(o.az)*cos(o.el)*L)};
  function start(o,age=0){const q=spare();q.on=o;q.t=age;const big=clamp((Math.log10(o.kg)+2.7)/5),u=q.m.material.uniforms;q.secs=o.left?FALL.secs:.35+1.1*big;q.big=big;
    // drawn bigger than it is, as all lights at night look to be
    u.size.value=o.left?.16+.3*clamp(Math.log10(o.left)/4):.035+.16*big**1.5;u.tail.value=o.left?.16:.4;u.low.value=o.left?1:0;q.y=o.left?max(0,G.land(o.x,o.z)):0;
    if(!o.left){const l=.1+.9*big,n=o.az,b=o.el,h=o.s%628/100;q.dir=i=>{const t=(i/(K-1)-.5)*l;return v.set(cos(b)*cos(n)-t*sin(n)*cos(h),sin(b)+t*sin(h)*.7,cos(b)*sin(n)+t*cos(n)*cos(h)).setLength(NIGHT.far)};lay(q.m,q.dir,0)}}
  function draw(q,dt,x,y,z){const o=q.on,u=q.m.material.uniforms;q.t+=dt;const h=q.t/q.secs;if(h>(o.left?4:2.4)){q.on=null;q.m.visible=false;return}u.head.value=h;
    const day=1-G.night();u.glow.value=(h<1?1:Math.exp(-(h-1)*2.2))*(o.left?1-.35*day:(.35+.65*q.big)*G.night()**2);q.m.visible=u.glow.value>.01;
    if(o.left)lay(q.m,i=>{way(o,i/(K-1),q.y);v.x-=x;v.y-=y;v.z-=z;if(v.lengthSq()<1e-9)v.y=1e-4;return v.setLength(NIGHT.far)},h);else tip(q.m,q.dir,h);
    // a big one lights the land up, as a real one does
    if(h<1.15){const d=o.left?way(o,min(1,h),q.y).distanceTo(E.set(x,y,z)):60;flare=max(flare,clamp((o.left?sqrt(o.left):q.big**4*3)*(o.left?.12:.05)*smooth(h*2.5)*smooth((1.15-h)/.15)*30/(30+d),0,1))}}
  const E=new T.Vector3;

  /* ---------------- where it lands ---------------- */
  const GR=G.GR;let L=[],slot=slotOf(G.today()),warm=new Set;
  // a tile of ground that has just been worked out gets its old holes
  const arrived=t=>{for(const o of L)dent(t,o)};
  const smoke=o=>{const left=(o.smoke-(G.today()-o.t))*G.daySecs;if(!o.smoke||left<=0||warm.has(o.s)||!G.WILD())return;warm.add(o.s);G.WILD().fell(o.x,o.z,left)};
  function land(o,late){L.push(o);if(GR.dent(t=>dent(t,o)))G.stock();smoke(o);if(late||o.sea)return;
    // whatever was standing there. The same push for everything, by how far off it was
    const R=max(o.r,.25)/U,far=clamp(NIGHT.scare[0]*Math.cbrt(o.left/8),...NIGHT.scare)/U;
    for(const b of G.beasts){if(b.dead||b.bad||b.away||!G.mine(b))continue;const d=hypot(b.x-o.x,b.z-o.z);if(d<R*NIGHT.die[0])b.kill({id:'stone from the sky'});else if(d<far&&(b.dom==='land'||b.dom==='amph')&&b.near){b.mine=b.trail=b.met=null;if(b.prey_){b.prey_.chaser=null;b.prey_=null}b.bolt(o,'Running from the bang',2.2,.5)}}
    for(const w of G.walls()){const d=hypot(w.x-o.x,w.z-o.z);if(w.hp>0&&d<R*NIGHT.die[1])w.hp-=d<R*NIGHT.die[0]?99:2}
    const e=G.me();if(!e||e.dead||e.seek)return;const d=hypot(e.x-o.x,e.z-o.z);if(d<R*NIGHT.die[1]){e.hp-=d<R*NIGHT.die[0]?9:.5/G.tough();e.red=1;if(e.hp<=0)G.die('Killed by a stone out of the sky','There was a light, and then nothing.')}}
  const WAY=['north','north-east','east','south-east','south','south-west','west','north-west'],toward=(x,z)=>WAY[(Math.round(Math.atan2(x,-z)/(PI/4))+8)%8];
  // the light is there at once. The bang takes as long as it takes, so counting tells you how far away it was
  const wait=[];function bang(o,x,z){const d=hypot(o.x-x,o.z-z);wait.push({t:delay(d),o})}
  // what came down while nobody was looking, this moment or years ago
  const begin=()=>{const t=G.today();L=still(t);slot=slotOf(t);warm=new Set;GR.arrived=arrived;GR.dent(t=>{let d=false;for(const o of L)d=dent(t,o)||d;return d})};begin();
  const due=[];
  // x, y, z is your eye, or nothing when you aren't on foot
  function step(dt,x,y,z){flare*=Math.exp(-dt*9);const t=G.today(),n=slotOf(t),foot=x!==undefined;
    if(n<slot-2||n>slot+FALL.slots*2){begin();due.length=0}else while(slot<n+2){const o=one(++slot);if(o.left||o.kg>FALL.least*3)due.push(o)}
    for(const o of[...due]){const secs=(o.t-t)*G.daySecs,lead=o.left?FALL.secs:0;if(secs>lead)continue;
      if(!o.up){o.up=1;if(foot&&secs>-3&&(o.left||G.night()>.5))start(o,lead-max(0,secs))}
      if(secs<=0){due.splice(due.indexOf(o),1);if(!o.left)continue;land(o,secs<-3);const e=G.me();if(!foot||secs<-20)continue;bang(o,x,z);G.seen(o);
        if(e&&!e.dead)G.tell('Something has fallen out of the sky, '+(hypot(o.x-x,o.z-z)<2?'close by':'away to the '+toward(o.x-x,o.z-z))+'.',7000)}}
    for(const w of[...wait])if((w.t-=dt)<=0){wait.splice(wait.indexOf(w),1);if(!foot)continue;const d=hypot(w.o.x-x,w.o.z-z),l=loud(w.o,d),k=min(1,1/(d||1));if(l>.03)G.boom(l,()=>[x+(w.o.x-x)*k,y+.1,z+(w.o.z-z)*k])}
    if(!foot){for(const q of LIT){q.on=null;q.m.visible=false}return}
    for(const o of L)smoke(o);
    for(const q of LIT)if(q.on)draw(q,dt,x,y,z);turned(Q,G.day(),t);pts.material.uniforms.turn.value.setFromMatrix4(M4.makeRotationFromQuaternion(Q));pts.visible=G.night()>.02;pts.material.uniforms.lit.value=min(1,flare*1.5);du.sr.value.copy(pts.material.uniforms.turn.value).transpose();
    // 0 full, .5 new
    du.ph.value=(t/G.month)%1}
  return{step,get flare(){return flare},get list(){return L},due,wait,lit:LIT,
    // what lies loose on the ground near there. test says whether it can
    near(x,z,far){const A=[];for(const o of L)if(hypot(o.x-x,o.z-z)<far+(o.r||1)*FALL.dent/U)for(const b of bits(o))if(hypot(b.x-x,b.z-z)<far)A.push(b);return A},
    // for trying it out: a stone of so many kilos, so many seconds from now
    drop(x,z,kg=500,secs=6,iron=true){const s=slotOf(G.today())*10+floor(Math.random()*9),r=FALL.hole*Math.cbrt(kg)/2,o={...one(s),s,kg:kg*1.6,left:kg,x,z,iron,sea:false,r:r>=FALL.pit?r:0,keep:100,smoke:kg>=FALL.hot?2:0,t:G.today()+secs/G.daySecs};due.push(o);return o}}}
