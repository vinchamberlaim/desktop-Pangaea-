// The country beyond the haze: on foot you see 22 m clearly, but the shapes of the hills and mountains stand up behind that, paler the further off they are.
// Only the big shape of the land is drawn, never animals, trees or smoke, so it helps you find your way and gives nothing else away.
import * as T from 'three';
import {snowOf} from './winter.js?v=1803300000';
import {height,coast,rainy,treeline,beyond} from './land.js?v=1803300000';
const {sin,cos,PI,hypot,min,max}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const AROUND=192,OUT=28,FROM=1.25,TO=112,N=(AROUND+1)*OUT;
const C=s=>new T.Color(s),TREES=C('#2f4a2c'),OPEN=C('#6d7240'),DRY=C('#a4572f'),ROCK=C('#7d7468'),SEA=C('#5b7f8e'),SNOWY=C('#e6ecf4'),c=new T.Color;

export function far(dome){
  const g=new T.BufferGeometry,P=new Float32Array(N*3),K=new Float32Array(N*3),S=new Float32Array(N*2),ix=[];
  for(let a=0;a<AROUND;a++)for(let r=0;r<OUT-1;r++){const k=a*OUT+r;ix.push(k,k+OUT,k+1,k+1,k+OUT,k+OUT+1)}g.setIndex(ix);
  const pA=new T.BufferAttribute(P,3),kA=new T.BufferAttribute(K,3),sA=new T.BufferAttribute(S,2);for(const a of[pA,kA,sA])a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',pA);g.setAttribute('tint',kA);g.setAttribute('lean',sA);
  const U={eye:{value:new T.Vector3},haze:{value:new T.Color},sun:{value:new T.Vector3(0,1,0)},dim:{value:new T.Vector2(0,0)}};
  // every spot keeps its true place in the world. It is drawn in its true direction, but pulled in to within a few metres, behind everything near you
  const m=new T.Mesh(g,new T.ShaderMaterial({fog:false,side:T.DoubleSide,uniforms:U,vertexShader:`uniform vec3 eye;attribute vec3 tint;attribute vec2 lean;varying vec3 t,q;varying float r,h;
    void main(){vec3 d=position-eye;r=length(d.xz);h=position.y;t=tint;q=normalize(vec3(-lean.x,1.,-lean.y));float f=1.6+log(max(r,1.01)/1.)*1.75;gl_Position=projectionMatrix*modelViewMatrix*vec4(d*f/max(r,.01),1.);}`,
    fragmentShader:`uniform vec3 haze,sun;uniform vec2 dim;varying vec3 t,q;varying float r,h;
    void main(){vec3 c=t*(.42+.75*max(0.,dot(normalize(q),sun)))*mix(1.,.16,dim.x);
      // the haze lies thickest low down, so the ranges stand up out of it
      float k=.5*exp(-r/110.)*smoothstep(2.5,14.,r)*mix(.1,1.,smoothstep(.05,1.6,h))*mix(1.,.3,dim.y);
      gl_FragColor=vec4(mix(haze,c,k),1.);
      #include <colorspace_fragment>
    }`}));m.frustumCulled=false;m.renderOrder=2;dome.add(m);
  let cx=1e9,cz=0,at=AROUND+1,made=false,win=0;
  function slice(a){const t=a/AROUND*2*PI,ca=cos(t),sa=sin(t);for(let i=0;i<OUT;i++){const k=a*OUT+i,r=FROM*(TO/FROM)**(i/(OUT-1)),x=cx+ca*r,z=cz+sa*r,d=coast(x,z),h=d<0?0:height(x,z,undefined,d),u=h;P[k*3]=x;P[k*3+1]=h*(1+.9*smooth((r-6)/30)); // the far ranges are drawn taller than they are, as they look to somebody walking towards them
      P[k*3+2]=z;
      if(d<0)c.copy(SEA);else{const w=rainy(x,z);c.copy(DRY).lerp(OPEN,smooth((w-.3)/.17)).lerp(TREES,max(smooth((w-.52)/.2),smooth((u-.4)/.9)*.9)).lerp(ROCK,smooth((h-treeline(x,z)+.25)/.5)*beyond(x,z)).lerp(SNOWY,snowOf(win,z,h)*.92)}K[k*3]=c.r;K[k*3+1]=c.g;K[k*3+2]=c.b;
      // how the ground leans, from the spots next to it
      const o=i?(P[k*3+1]-P[k*3-2])/(r-r*(FROM/TO)**(1/(OUT-1))):0,b=a?(P[k*3+1]-P[(k-OUT)*3+1])/(r*2*PI/AROUND):0,l=1.6;S[k*2]=(o*ca-b*sa)*l;S[k*2+1]=(o*sa+b*ca)*l}}
  return{mesh:m,step(x,y,z,haze,sun,night,wet,winter=0){U.eye.value.set(x,y,z);U.haze.value.copy(haze);U.sun.value.copy(sun);U.dim.value.set(night,wet);
    if(at>AROUND&&(hypot(x-cx,z-cz)>1||Math.abs(winter-win)>.04)){win=winter;if(hypot(x-cx,z-cz)>12)made=false;cx=x;cz=z;at=0}
    // a few directions a frame, or all of them if you have only just got here
    if(at<=AROUND){const n=made?5:AROUND+1;for(let i=0;i<n&&at<=AROUND;i++)slice(at++);made=true;pA.needsUpdate=kA.needsUpdate=sA.needsUpdate=true}}}}
