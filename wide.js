// The whole world from above, drawn round the ground the phone is holding while you choose where a new life starts, so you can pull back until you see all of it.
// The two pictures are made ahead of time from the shape of the land itself by tools/make-world.mjs, so this costs a phone next to nothing.
// It shows only the lie of the land: no animals, no camps and no people.
import * as T from 'three';
import {WORLD} from './land.js?v=1884300000';
const AROUND=160,OUT=72,FROM=.05,TO=900,TOP=10; // TOP as in make-world.mjs
// how far out of the detailed ground a place is: under 1 is inside. The same sum is done by everything drawn in detail (see veil in sky.js), so one stops where the other starts
export const RIM=`float fwIn(vec2 p,vec4 o,vec4 g,float r){return max(length(p-g.zw)/min(r,2.95),length(p-o.xy)/min(r,o.z));}`;

export function wide({GR,land,VEIL}){
  let pics=null;const U={pic:{value:null},low:{value:null},uH:{value:GR.hTex},uO:{value:new T.Vector2},gr:{value:new T.Vector2},sun:{value:new T.Vector3(1,1,1)},cloud:{value:new T.Color},ink:{value:0},far:{value:1},...VEIL};
  const P=[],I=[];for(let r=0;r<OUT;r++)for(let a=0;a<=AROUND;a++){const t=a/AROUND*2*Math.PI,d=r?FROM*(TO/FROM)**((r-1)/(OUT-2)):0;P.push(Math.cos(t)*d,0,Math.sin(t)*d);if(r<OUT-1&&a<AROUND){const k=r*(AROUND+1)+a,n=k+AROUND+1;I.push(k,k+1,n,n,k+1,n+1)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
  const m=new T.ShaderMaterial({fog:false,side:T.DoubleSide,uniforms:U,vertexShader:`${land}uniform sampler2D low;uniform vec2 gr;varying vec2 p;varying float dist;
    void main(){p=position.xz+uO;float l=texture2D(low,p/${(2*WORLD).toFixed(1)}+.5).r,h=l*l*${TOP.toFixed(1)};
      // close to the ground held here, take the height from it, so the two meet
      vec2 e=abs(p-gr);h=mix(max(hAt(p),0.),h,smoothstep(2.6,3.05,max(e.x,e.y)));vec4 v=modelViewMatrix*vec4(position.x,h,position.z,1.);dist=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform sampler2D pic,fwT;uniform vec4 fwO,fwS;uniform vec2 fwW;uniform float far;uniform vec3 sun,cloud;varying vec2 p;varying float dist;${RIM}
    float H(vec2 q){return fract(sin(dot(q,vec2(12.98,78.2)))*43758.5);}float N(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+1.),f.x),f.y);}
    void main(){float w=N(p*7.)*.6+N(p*19.)*.4;if(fwW.x>0.&&fwIn(p,fwO,fwS,fwW.x)+(w-.5)*.16<.97)discard;
      vec3 c=texture2D(pic,p/${(2*WORLD).toFixed(1)}+.5).rgb;
      // tree tops, close to. Woods are the dark green parts of the picture
      float wood=smoothstep(.02,.07,c.g-c.r)*smoothstep(.2,.1,c.b),near=1.-smoothstep(12.,45.,far);c*=mix(1.,.5+N(p*9.)*.55+N(p*23.)*.5,wood*near)*mix(1.,.86+.28*w,near);
      gl_FragColor=vec4(mix(c*sun,cloud,.75*smoothstep(3.2,9.,dist/far)),1.);
      #include <colorspace_fragment>
    }`});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=-1;
  // where you are
  const ring=new T.Mesh(new T.RingGeometry(.8,1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#f3ecdc',transparent:true,opacity:.85,depthWrite:false,depthTest:false,fog:false}));ring.renderOrder=9;ring.frustumCulled=false;o.add(ring);
  const load=()=>pics??=Promise.all(['world.webp','world.png'].map(f=>new T.TextureLoader().loadAsync(new URL('./'+f+'?v=1884300000',import.meta.url).href))).then(([a,b])=>{a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;b.generateMipmaps=false;b.minFilter=T.LinearFilter;for(const t of[a,b])t.flipY=false;U.pic.value=a;U.low.value=b;return a.image}).catch(e=>{pics=null;console.warn('No picture of the world',e)});
  return{mesh:o,ring,load,get image(){return U.pic.value?.image},get ready(){return!!U.pic.value},
    // l is how bright the day is, d how far off the view is
    step(x,z,d,l,night,cloud){U.uO.value.set(x,z);U.gr.value.set(GR.x,GR.z);U.far.value=d;U.cloud.value.copy(cloud);const n=1-night;U.sun.value.set(.3+.75*n*l,.36+.67*n*l,.5+.48*n*l)}}}
