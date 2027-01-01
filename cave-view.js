// Drawing a cave: the hole in the hillside, the rock inside, the dark, and what is lying and crawling about in there. Where the caves are and their shape is in caves.js.
// Only one is ever drawn: they are far enough apart that you can't see two.
import * as T from 'three';
import {shut} from './caves.js?v=1914300000';
import {TRAP} from './traps.js?v=1914300000';
const {hypot,min,max,abs,sqrt,sin,cos,PI,floor,random}=Math,M=1/22,SZ=96;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};

/* ---------------- the dark ----------------
   Daylight fades with the distance from the mouth, for everything that is in the cave and nothing that isn't. Fires and torches are left alone, so they light it up.
   The change goes into three.js's own lighting text, so it has to be made before the first material is drawn. */
const HOLES=30;
const tex=new T.DataTexture(new Uint16Array(SZ*SZ*4),SZ,SZ,T.RGBAFormat,T.HalfFloatType);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
const U={cvT:{value:tex},cvB:{value:new T.Vector4(0,0,1,0)},cvY:{value:0},cvM:{value:new T.Matrix4},cvP:{value:Array.from({length:HOLES},()=>new T.Vector4(0,0,0,0))},cvN:{value:0}};
// Holes that people have dug, nearest first, as [x, z, cos, sin of the way it lies, 2 for a trench and half the width in metres for a pit]. The ground isn't drawn over them. A pit is square, a trench has round ends: see TRAP in traps.js. The cos and sin are sent times that number, which tells them apart without another list, as old phones have little room for them
export const cutPits=L=>{const n=U.cvN.value=min(HOLES,L.length);for(let i=0;i<n;i++){const q=L[i],k=q[4];U.cvP.value[i].set(q[0],q[1],q[2]*k,q[3]*k)}};
export const CUTGL=`uniform sampler2D cvT;uniform vec4 cvB;uniform float cvY;uniform vec4 cvP[${HOLES}];uniform int cvN;
bool pitCut(vec2 p){for(int i=0;i<${HOLES};i++){if(i>=cvN)break;vec4 b=cvP[i];vec2 q=p-b.xy;float n=dot(b.zw,b.zw);bool t=n>3.;if(t)b.zw*=.5;q=abs(vec2(q.x*b.z-q.y*b.w,q.x*b.w+q.y*b.z));if(t?length(vec2(q.x,max(0.,q.y-${(TRAP.trench.len*M).toFixed(5)})))<${(TRAP.trench.half*M).toFixed(5)}:max(q.x,q.y)<n*${M.toFixed(5)})return true;}return false;}
vec4 cvAt(vec2 p){if(cvB.w<.5)return vec4(0.,-1.,0.,0.);vec2 q=(p-cvB.xy)/cvB.z;if(max(abs(q.x),abs(q.y))>.98)return vec4(0.,-1.,0.,0.);vec4 c=texture2D(cvT,q*.5+.5);c.x+=cvY;return c;}
bool cvCut(vec2 p,float h){if(pitCut(p))return true;vec4 c=cvAt(p);return c.y>.035&&h>c.x+.0006&&h<c.x+c.z*sqrt(c.y)-.0012;}`;
export const cutUniforms=s=>Object.assign(s.uniforms,{cvT:U.cvT,cvB:U.cvB,cvY:U.cvY,cvP:U.cvP,cvN:U.cvN});
{const C=T.ShaderChunk,put=(k,a,b)=>{if(!C[k].includes(a))console.error('cave light: '+k);C[k]=C[k].replace(a,b)};
  C.lights_pars_begin=`#define CAVES\n${CUTGL}\nuniform mat4 cvM;float cvK=1.,cvS=1.;
  void cvLight(vec3 v){
#ifdef NOCAVE
return;
#endif
if(cvB.w<.5)return;vec3 p=(cvM*vec4(v,1.)).xyz;vec4 c=cvAt(p.xz);if(c.y<-.96||p.y>c.x+c.z*sqrt(clamp(c.y*2.+1.,0.,1.))+.014||p.y<c.x-.02)return;float d=max(0.,c.w);cvK=.006+.994*exp(-d*${(1/(3.4*M)).toFixed(2)});cvS=1.-smoothstep(0.,${(3.2*M).toFixed(3)},d);}\n`+C.lights_pars_begin;
  C.lights_fragment_begin='cvLight(-vViewPosition);\n'+C.lights_fragment_begin;
  put('lights_fragment_begin','getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );directLight.color*=cvS;');
  C.lights_fragment_end+='\nreflectedLight.indirectDiffuse*=cvK;reflectedLight.indirectSpecular*=cvK;\n';
  put('fog_fragment','gl_FragColor.rgb = mix(','#ifdef CAVES\nfogFactor*=cvK;\n#endif\ngl_FragColor.rgb = mix(')}
for(const K of[T.MeshStandardMaterial,T.MeshLambertMaterial]){const none=()=>{};Object.defineProperty(K.prototype,'onBeforeCompile',{configurable:true,get(){return this.cvW??=Object.assign(s=>{this.cvF?.(s);Object.assign(s.uniforms,U)},{})},set(f){this.cvF=f;this.cvW=null;this.needsUpdate=true}});
  // three.js tells programs apart by the text of onBeforeCompile, so give it the text of the one that was asked for
  K.prototype.customProgramCacheKey=function(){return(this.cvF||none).toString()}}

/* ---------------- the pictures some have on the wall ----------------
   Somebody did a thing here, and drew what they used, left to right. No words, no message, and looking at one unlocks nothing. */
function picture(n){const w=1024,h=512,k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d'),RED='#8f2f1a',BLK='#1d1613',YEL='#b77a26';let s=n*77+5;const r=()=>(s=s*16807%2147483647)/2147483647;
  const dab=(x,y,a,c)=>{g.fillStyle=c;g.globalAlpha=.35+.5*r();g.beginPath();g.ellipse(x+(r()-.5)*a*.7,y+(r()-.5)*a*.7,a*(.45+.35*r()),a*(.35+.3*r()),r()*3,0,7);g.fill()};
  // a finger drags along a line, wobbling, and runs dry
  const line=(P,a,c)=>{for(let i=0;i<P.length-1;i++){const[x,y]=P[i],[X,Y]=P[i+1],n=Math.ceil(hypot(X-x,Y-y)/(a*.28));for(let j=0;j<=n;j++)dab(lerp(x,X,j/n)+sin(j*.21+i)*a*.18,lerp(y,Y,j/n),a,c)}},blob=(x,y,a,b,c)=>{for(let i=0;i<a*b/26;i++){const q=r()*6.3,d=sqrt(r());dab(x+cos(q)*a*d,y+sin(q)*b*d,13,c)}};
  const man=(x,y,z,arms,c=RED)=>{blob(x,y-118*z,17*z,19*z,c);line([[x,y-98*z],[x+4*z,y-38*z]],17*z,c);line([[x+4*z,y-40*z],[x-20*z,y]],13*z,c);line([[x+4*z,y-40*z],[x+27*z,y]],13*z,c);for(const[ax,ay]of arms)line([[x,y-86*z],[x+(ax-x)*.45,y+(ay-y)*.5-52*z],[ax,ay]],11*z,c)};
  const fire=(x,y,z)=>{for(let i=-3;i<4;i++)line([[x+i*13*z,y],[x+i*9*z+6*sin(i*2)*z,y-(70-abs(i)*15)*z*.7],[x+i*3*z,y-(88-abs(i)*17)*z]],12*z,i%2?YEL:RED);line([[x-46*z,y+9*z],[x+44*z,y-3*z]],12*z,BLK);line([[x-42*z,y-4*z],[x+48*z,y+8*z]],12*z,BLK)},smoke=(x,y,z)=>{line([[x,y],[x+15*z,y-32*z],[x-9*z,y-62*z],[x+13*z,y-98*z]],9*z,BLK)},twigs=(x,y,z)=>{for(let i=0;i<9;i++)line([[x+(r()-.5)*66*z,y],[x+(r()-.5)*70*z,y-(16+34*r())*z]],5*z,BLK)},step=x=>{for(let i=0;i<3;i++)dab(x+i*17,268,14,BLK)};
  const beast=(x,y,z)=>{blob(x,y-52*z,66*z,30*z,RED);line([[x+58*z,y-62*z],[x+98*z,y-104*z],[x+122*z,y-98*z]],19*z,RED);line([[x-60*z,y-58*z],[x-128*z,y-40*z]],14*z,RED);for(const o of[-38,-14,24,44])line([[x+o*z,y-36*z],[x+(o+4)*z,y]],12*z,RED)};
  const Y=380;if(n===1){ // rubbing up a fire: a dry stick turned on a flat one, something fluffy, breath, flame
    man(150,Y,1.35,[[232,Y-62],[222,Y-86]]);line([[228,Y-128],[236,Y-10]],10,BLK);line([[186,Y],[300,Y]],15,BLK);step(330);twigs(455,Y,1.25);smoke(452,Y-62,.85);step(535);man(650,Y,1.2,[[706,Y-40]]);line([[676,Y-140],[738,Y-52]],4,BLK);smoke(756,Y-34,.9);step(800);fire(915,Y,1.4)}
  else if(n===2){ // the end of a long stick held in a fire, and the same stick in an animal's side
    man(165,Y,1.3,[[262,Y-92],[236,Y-70]]);line([[205,Y-46],[400,Y-120]],12,BLK);fire(392,Y,1.15);step(505);beast(745,Y,1.25);line([[610,Y-240],[728,Y-82]],12,BLK);line([[712,Y-104],[732,Y-76]],15,RED)}
  else if(n===3){ // resin off a tree and dry fibre wound on a stick, then lit
    line([[110,Y],[118,Y-250]],27,BLK);for(let i=0;i<5;i++)line([[116,Y-120-i*30],[116+(i%2?-1:1)*70,Y-150-i*30]],10,BLK);for(let i=0;i<4;i++)blob(142,Y-50-i*24,7,10,YEL);man(248,Y,1.1,[[158,Y-82]]);step(300);twigs(415,Y,1.1);step(480);line([[590,Y],[590,Y-190]],11,BLK);blob(590,Y-196,20,34,YEL);step(640);man(800,Y,1.35,[[868,Y-130]]);line([[866,Y-90],[874,Y-212]],11,BLK);fire(876,Y-206,.62)}
  else if(n===4){ // people on the move, and the one in front carries something small that glows
    for(const[x,z]of[[130,1.05],[300,1.2],[455,.8],[600,1.15]])man(x,Y,z,[[x+34,Y-62*z],[x-30,Y-58*z]]);line([[318,Y-120],[250,Y-190]],9,BLK);man(790,Y,1.35,[[862,Y-122],[858,Y-104]]);blob(872,Y-122,15,14,YEL);blob(872,Y-122,7,7,RED);for(let i=0;i<8;i++){const q=i*.785;line([[872+cos(q)*26,Y-122+sin(q)*26],[872+cos(q)*42,Y-122+sin(q)*42]],5,YEL)}smoke(880,Y-168,.7);dab(940,Y-6,12,BLK);dab(975,Y-6,12,BLK)}
  else if(n===6||n===7){ // something off a tree, and somebody lying with a torn leg while another puts it on the place
    line([[120,Y],[128,Y-250]],30,BLK);if(n===6){for(let i=0;i<5;i++)line([[126,Y-120-i*30],[126+(i%2?-1:1)*72,Y-150-i*30]],10,BLK);for(let i=0;i<4;i++)blob(154,Y-46-i*24,8,11,YEL)}else for(const[x,h]of[[96,60],[158,84],[98,118],[156,150]])blob(x,Y-h,19,9,YEL);
    man(262,Y,1.1,[[172,Y-92]]);step(330);blob(446,Y-26,n===6?15:26,n===6?20:11,YEL);step(515);blob(610,Y-26,21,20,RED);line([[632,Y-22],[752,Y-16]],22,RED);line([[752,Y-16],[868,Y-26]],15,RED);line([[752,Y-12],[874,Y-2]],15,RED);for(const o of[-16,0,16])line([[806+o,Y-46],[798+o,Y+2]],6,BLK);man(930,Y,1.3,[[816,Y-40],[846,Y-60]]);blob(806,Y-50,n===6?12:18,n===6?12:8,YEL)}
  else{ // a hunter with a bent stick and a string: nothing you can make yet, only a scene
    man(190,Y,1.4,[[286,Y-138],[212,Y-128]]);line([[272,Y-236],[302,Y-190],[308,Y-138],[302,Y-86],[272,Y-40]],10,BLK);line([[272,Y-236],[216,Y-136],[272,Y-40]],4,BLK);line([[214,Y-137],[352,Y-139]],6,BLK);line([[430,Y-150],[520,Y-138]],6,BLK);beast(760,Y,1.3);line([[655,Y-128],[735,Y-86]],6,BLK)}
  // hands blown round with paint, and the damage of a very long time
  for(const[x,y,q]of[[90,95,.2],[905,120,-.3]]){g.globalAlpha=1;blob(x,y,58,58,n%2?YEL:RED);g.globalCompositeOperation='destination-out';g.save();g.translate(x,y);g.rotate(q);g.fillStyle='#000';g.beginPath();g.ellipse(0,12,17,20,0,0,7);g.fill();for(let i=0;i<5;i++){g.save();g.rotate(-.75+i*.36);g.beginPath();g.ellipse(0,-22,4.6,i?21:14,0,0,7);g.fill();g.restore()}g.restore();g.globalCompositeOperation='source-over'}
  g.globalAlpha=1;g.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){g.globalAlpha=.15+.6*r();g.beginPath();g.ellipse(r()*w,r()*h,1+r()*r()*15,1+r()*5,r()*3,0,7);g.fill()}for(let i=0;i<7;i++){let x=r()*w,y=0;g.globalAlpha=.8;g.lineWidth=1+r()*4;g.beginPath();g.moveTo(x,y);while(y<h){x+=(r()-.5)*40;y+=20+r()*30;g.lineTo(x,y)}g.stroke()}
  const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}

/* ---------------- the cave itself ---------------- */
export function caveView(G){const {DEN,wor,clip}=G;let cur=null,root=null,bugs=null,shown=0;
  const rockM=new T.MeshStandardMaterial({roughness:.93,clippingPlanes:clip,envMapIntensity:.5,side:T.DoubleSide}),foul={value:0},soot={value:0};
  rockM.onBeforeCompile=s=>{Object.assign(s.uniforms,{uH:G.uH,uO:G.uO,uD:G.uD(),foul,soot});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float up;varying vec3 vQ;varying vec3 vN2;varying float vU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;vN2=normal;vU=up;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+G.HLSL+'uniform sampler2D uD;uniform float foul;varying vec3 vQ,vN2;varying float vU;vec4 tri(float f){vec3 n=abs(normalize(vN2));n/=n.x+n.y+n.z;return texture2D(uD,vQ.xz*f)*n.y+texture2D(uD,vQ.zy*f)*n.x+texture2D(uD,vQ.xy*f)*n.z;}float bumpC(vec3 p){vec3 n=abs(vN2);vec2 q=n.y>max(n.x,n.z)?p.xz:n.x>n.z?p.zy:p.xy;vec4 t=texture2D(uD,q*7.);return t.r*.0055+t.b*.0022+texture2D(uD,q*23.).r*.0022;}')
      .replace('#include <map_fragment>',`if(vQ.y>hAt(vQ.xz)+mix(.0022,-.0003,step(.02,vU)))discard;vec4 a=tri(5.),b=tri(23.),d=tri(1.9);float ly=vQ.y*58.+d.a*2.4+a.r*.8,f=fract(ly);vec3 g=mix(vec3(.21,.165,.125),vec3(.36,.3,.235),d.a)*mix(.76,1.16,a.r)*mix(.85,1.15,b.r);g*=mix(.8,1.05,smoothstep(0.,.22,f)*(1.-vU)+vU);
       vec3 e=mix(vec3(.2,.135,.085),vec3(.3,.21,.135),d.r)*mix(.6,1.3,a.r)*mix(.75,1.2,b.g);g=mix(g,e,vU*.85);float in_=smoothstep(.0,.16,cvAt(vQ.xz).w);
       float gu=smoothstep(.62-.5*foul,.86-.42*foul,a.r*.55+d.a*.5)*in_*step(.1,foul);g=mix(g,mix(vec3(.035,.026,.018),vec3(.19,.17,.13),smoothstep(.62,.8,b.r)),gu*(vU*.95+(1.-vU)*.28*foul));diffuseColor.rgb=g;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.95,.55,vU*foul*smoothstep(.5,.7,tri(5.).r));')
      .replace('#include <normal_fragment_maps>','{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float k=2.6/length(cvM[0].xyz),h=bumpC(vQ),hx=(bumpC(vQ+dFdx(vQ))-h)*k,hy=(bumpC(vQ+dFdy(vQ))-h)*k;vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);if(abs(dt)>1e-14)normal=normalize(abs(dt)*normal-gr*.2);}')};
  const paintM=new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:1,clippingPlanes:clip,envMapIntensity:.4,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,opacity:.86});
  const stoneG=(()=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.8+.3*G.noise(x*1.7+5,y*1.7+z*1.3+9);p.setXYZ(i,x*k,y*k*.62,z*k*.85)}g.computeVertexNormals();return g})(),stoneM=new T.MeshStandardMaterial({color:'#5f5343',roughness:.95,clippingPlanes:clip}),
    boneG=(()=>{const p=[];for(const[x,r]of[[-1,0],[-.99,.12],[-.9,.16],[-.8,.1],[-.6,.062],[0,.052],[.6,.062],[.8,.11],[.9,.17],[.99,.13],[1,0]])p.push(new T.Vector2(r,x));return new T.LatheGeometry(p,8).rotateZ(PI/2)})(),boneM=new T.MeshStandardMaterial({color:'#b5a684',roughness:.75,clippingPlanes:clip}),dropM=new T.MeshStandardMaterial({color:'#1f1812',roughness:.8,clippingPlanes:clip}),
    bugM=new T.MeshStandardMaterial({vertexColors:true,roughness:.45,clippingPlanes:clip,side:T.DoubleSide});
  // a spot on the lining. u runs across the floor, -1 to 1, or q round the roof, 0 to pi
  const P3=new T.Vector3;function spot(c,t,o,roof,out=new T.Vector3){const f=clamp(t)*c.K,i=min(c.K-1,floor(f)),v=f-i,p=c.P[i],n=c.P[i+1],a=lerp(p.a,n.a,v),w=lerp(p.w,n.w,v)*shut(clamp(t)),u=(roof?cos(o):o)*w*.9995,x=lerp(p.x,n.x,v)+sin(a)*u,z=lerp(p.z,n.z,v)+cos(a)*u,q=c.near(x,z),h=roof?lerp(p.h,n.h,v)*sin(o)*(c.roof({f:0,h:1,s:1},x,z)):0;return out.set(x,q.f+h,z)}
  function build(c){const K=c.K*3,A=18,B=26,p=[],up=[],I=[],row=A+B+2;const at=i=>{const u=i/K;return u<.6?u*1.12:1-(1-u)**1.6*(.328/.4**1.6)};for(let i=0;i<=K;i++){for(let j=0;j<=A;j++){spot(c,at(i),j/A*2-1,0,P3);p.push(P3.x,P3.y,P3.z);up.push(1-smooth((abs(j/A*2-1)-.8)/.2))}for(let j=0;j<=B;j++){spot(c,at(i),j/B*PI,1,P3);p.push(P3.x,P3.y,P3.z);up.push(0)}}
    for(let i=0;i<K;i++)for(let j=0;j<row-1;j++){if(j===A)continue;const a=i*row+j,b=a+row;I.push(a,a+1,b,b,a+1,b+1)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('up',new T.Float32BufferAttribute(up,1));g.setIndex(I);g.computeVertexNormals();return g}
  const m4=new T.Matrix4,q4=new T.Quaternion,eu=new T.Euler,sc=new T.Vector3,va=new T.Vector3,vb=new T.Vector3,vc=new T.Vector3;
  function bake(c){const d=tex.image.data,H=T.DataUtils.toHalfFloat;for(let j=0;j<SZ;j++)for(let i=0;i<SZ;i++){const x=c.cx+((i+.5)/SZ*2-1)*c.R,z=c.cz+((j+.5)/SZ*2-1)*c.R,o=c.near(x,z),k=(j*SZ+i)*4,f=o.f;d[k]=H(f-c.y0);d[k+1]=H(o.s<0&&o.t>.1?max(-1,-o.out/.04):max(-1,o.s));d[k+2]=H((c.roof(o,x,z)-f)/sqrt(max(o.s,1e-4))*(o.s>0?1:0)||o.h);d[k+3]=H((o.t-c.tm)*c.len)}
    tex.needsUpdate=true;U.cvB.value.set(c.cx,c.cz,c.R,1);U.cvY.value=c.y0}
  const some=(geo,mat,n,f)=>{const im=new T.InstancedMesh(geo,mat,n);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;for(let i=0;i<n;i++){f(i);im.setMatrixAt(i,m4)}root.add(im);return im};
  function show(c){if(root){wor.remove(root);root.traverse(o=>{if(o.own)o.geometry.dispose()});paintM.map?.dispose()}cur=c;root=null;bugs=null;U.cvB.value.w=0;if(!c)return;bake(c);foul.value=c.foul;root=new T.Group;wor.add(root);const m=new T.Mesh(build(c),rockM);m.own=1;m.receiveShadow=true;m.frustumCulled=false;root.add(m);
    let s=c.seed*31+7;const r=()=>(s=s*16807%2147483647)/2147483647,lie=(t,u,k,sy=1,y=0)=>{spot(c,t,u,0,va);m4.compose(va.setY(va.y+y),q4.setFromEuler(eu.set(r()*.3,r()*6.3,r()*.3)),sc.set(k,k*sy,k))};
    // fallen stones along the walls, and under the lip
    some(stoneG,stoneM,34,i=>{const e=r()<.5?-1:1;lie(c.tm*.6+r()*(.95-c.tm*.6),e*(.72+.24*r()),(.05+.3*r()*r())*M)});
    if(c.sort_==='den')some(boneG,boneM,17,()=>lie(clamp(c.tm+.1+r()*.6),(r()*2-1)*.8,(.07+.17*r())*M,1,.012*M));
    if(c.foul>.1)some(stoneG,dropM,floor(260*c.foul),()=>lie(clamp(c.tm+.2+sqrt(r())*(.75-c.tm)),(r()*2-1)*.92,(.008+.017*r())*M,1.3));
    if(c.art){paintM.map=picture(c.art);paintM.needsUpdate=true;const n=40,h=12,p=[],uv=[],I=[],t0=c.tm+(c.mid?.16:.1),wide=3.1*M/c.len,left=c.seed%2;for(let i=0;i<=n;i++)for(let j=0;j<=h;j++){const a=lerp(.2,.92,j/h);spot(c,t0+wide*i/n,left?PI-a:a,1,va);spot(c,t0+wide*i/n,0,0,vb);vb.y+=.9*M;va.lerp(vb,.012);p.push(va.x,va.y,va.z);uv.push(left?i/n:1-i/n,j/h);if(i<n&&j<h){const q=i*(h+1)+j;I.push(q,q+1,q+h+1,q+h+1,q+1,q+h+2)}}
      const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,paintM);o.own=1;o.renderOrder=1;o.frustumCulled=false;root.add(o);c.artAt=spot(c,t0+wide/2,left?PI-.5:.5,1)}
    // the crawling things. They keep to the dark, up the walls and over the roof as well as on the floor
    const n=c.foul>.5?150:c.sort_==='small'?16:5;bugs={im:some(G.bug,bugM,n,()=>{}),L:Array.from({length:n},()=>({t:lerp(c.tm+.18,.97,sqrt(random())),a:random()*(PI+2),d:random()*6.3,w:0,v:0,k:.7+.7*random()}))}}
  // a is a lap round the inside: 0 to pi over the roof, then 2 more back across the floor
  const on=(c,t,a,o)=>a<PI?spot(c,t,a,1,o):spot(c,t,a-PI-1,0,o);
  function crawl(dt,c){const e=G.me(),L=bugs.L,fires=G.fires();for(let i=0;i<L.length;i++){const b=L[i];if((b.w-=dt)<0){b.w=.4+random()*3;b.v=random()<.45?.35+random():0;b.d+=(random()-.5)*2.5}
      let v=b.v*.02;on(c,b.t,b.a,va);let scare=0;if(e&&hypot(va.x-e.x,va.z-e.z)<(e.torch?2.2:1.1)*M)scare=1;for(const f of fires)if(hypot(va.x-f.x,va.z-f.z)<2.6*M)scare=1;if(scare){v=.045;b.d=(b.t<.93?0:PI)+sin(i)*.7;b.w=.3}
      const w=c.P[floor(clamp(b.t)*c.K)].w||.05,ot=b.t,oa=b.a;b.t+=cos(b.d)*v*dt/c.len;b.a+=sin(b.d)*v*dt/w;if(b.t<c.tm+.13||b.t>.975){b.t=clamp(b.t,c.tm+.13,.975);b.d+=1.9}b.a=(b.a+PI+2)%(PI+2);
      on(c,b.t,b.a,va);on(c,min(1,b.t+cos(b.d)*.012),(b.a+sin(b.d)*.05+PI+2)%(PI+2),vb).sub(va).normalize();on(c,b.t,b.a<PI?PI/2:PI+1,vc);const roof=b.a<PI;if(roof){spot(c,b.t,0,0,vc);vc.y+=1*M;vc.sub(va).normalize()}else vc.set(0,1,0);const z=sc.crossVectors(vb,vc).normalize();vc.crossVectors(z,vb).normalize();m4.makeBasis(vb,vc,z);const k=.075*b.k*M*1.9;m4.scale(vb.set(k,k,k)).setPosition(va);bugs.im.setMatrixAt(i,m4)}bugs.im.instanceMatrix.needsUpdate=true}
  return{get cur(){return cur},foul,step(dt,x,z){let b=null,d=9;for(const c of DEN.near){const e=hypot(c.cx-x,c.cz-z)-c.R;if(e<d&&e<1.45){d=e;b=c}}if(b!==cur)show(b);if(bugs&&d<.5)crawl(dt,cur)},
    // where the eye is, in the world's own measure, for the dark
    see(cam,off){U.cvM.value.copy(G.W.matrixWorld).multiply(m4.makeTranslation(-off.x,0,-off.z)).invert().multiply(cam.matrixWorld)},
    // redo the shape after the ground has been laid afresh
    again(){if(cur&&!DEN.near.includes(cur))show(null)}}}
