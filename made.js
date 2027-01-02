// The heads of the people in crowd.js, close up. Each was made on a PC from a picture: how far forward every part of the face is, a picture of the skin and one of how rough it is.
// They move by the same movements as the plain head in face.js, so nobody's phone has to be told which sort they are looking at. Hair, brows and beard are locks of their own, in whatever colour was picked.
// It is used only close up. Further off, and for anybody who was never one of these, there is the plain head.
const {sin,cos,abs,min,max,hypot,PI,sqrt,random}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},ss=(a,b,v)=>smooth((v-a)/(b-a)),gs=(v,s)=>Math.exp(-v*v/(s*s));
import {mould,HAIRS,BEARDS,PIC} from './looks.js?v=1921300000';
import {MOVES,MOODS} from './face.js?v=1921300000';
// each person's measurements: relief, wide, brow and mouth in crowd.js. They are put here while one head is being built
let RELIEF,WIDE,BROW,LIPS=.34;export const wear=m=>{RELIEF=m.relief;WIDE=m.wide;BROW=m.brow;LIPS=clamp((m.mouth||255)/1e4/.0745,.27,.4)};
/* ---------------- the shape ---------------- */
// Rows of points from the crown to under the chin, closer together where a face moves. 0 to 4 are the lips: edge, inside, back of the mouth, inside, edge
const LIP=-.39,ROWS=[1,.99,.965,.92,.86,.79,.72,.65,.58,.52,.465,.42,.38,.345,.31,.28,.25,.22,.19,.165,.14,.115,.09,.065,.04,.015,-.015,-.045,-.075,-.105,-.135,-.165,-.195,-.225,-.25,-.275,-.298,-.32,-.343,-.363,[-.383,0],[-.3875,1],[-.39,2],[-.3925,3],[-.397,4],-.42,-.44,-.463,-.49,-.52,-.555,-.59,-.63,-.67,-.71,-.75,-.79,-.83,-.86,-.89,-.93,-.97,-1],AROUND=56;
const tab=(A,v)=>{v=clamp(v,0,A.length-1.001);const i=v|0;return lerp(A[i],A[i+1],v-i)/1e4};
const wide_=Y=>tab(WIDE,(Y+.1)/.005),relief=(Y,Z)=>{const u=clamp((Y+.108)/.004,0,47.99),v=clamp(abs(Z)/.003,0,21.99),i=u|0,j=v|0,a=u-i,b=v-j,R=(p,q)=>RELIEF[p*23+q];return lerp(lerp(R(i,j),R(i,j+1),b),lerp(R(i+1,j),R(i+1,j+1),b),a)/1e4};
export const MOUTH=-.054;
// how high a row of points lies: the eyes stay where they were, the mouth is 8 mm lower than on the old head, and the last rows turn in under the chin
const high=y=>y>.1?.0118+(y-.1)*.1015:y>LIP?lerp(MOUTH,.0118,(y-LIP)/(.1-LIP)):y>-.86?lerp(-.0955,MOUTH,(y+.86)/(.86+LIP)):-.0955+.004*ss(-.86,-1,y);
// the bare skull and skin with no lips, eyes or hair: y is the row, z -1 to 1 across it, front or back of the ears
function skull(y,z,front){const R=sqrt(max(1e-6,1-y*y)),Y=high(y),t=clamp(z/R,-1,1),k=.0745,H=max(.0005,wide_(Y)),a=min(k*R,H*1.45);let Z=a*t+(H-a)*t*t*t;if(!front)Z=H*t;
  const s=min(1,abs(Z)/H),xc=lerp(-.012,.024,ss(-.02,-.08,Y)),up=clamp((Y-.048)/.0553),xf=Y>.048?xc+(.0885-xc)*max(0,1-up**2.2)**.5:lerp(relief(Y,0),.0885,ss(.03,.048,Y)),dn=clamp((Y-.025)/.0785),xb=Y>.025?xc-.093*sqrt(max(0,1-dn**2.3)):lerp(-.105,-.052,ss(.02,-.07,Y));
  const r=sqrt(max(0,1-s**2.25));let X=front?xc+(xf-xc)*r:xc+(xb-xc)*r;
  if(front){const w=ss(.985,.72,s)*ss(.066,.04,Y);X=lerp(X,relief(Y,Z),w)}
  if(y<-.86){const q=ss(-.86,-1,y);X=lerp(X,-.01,q);Z*=1-q}return[X,Y,Z]}
const SHIFT={};
// the row and place across it of a point on the front of the face
const find=(Y,Z)=>{let a=-.86,b=.99;for(let i=0;i<22;i++){const m=(a+b)/2;high(m)<Y?a=m:b=m}const y=(a+b)/2,R=sqrt(1-y*y);a=0;b=R;for(let i=0;i<18;i++){const m=(a+b)/2;skull(y,m,1)[2]<abs(Z)?a=m:b=m}return[y,(Z<0?-1:1)*(a+b)/2]};
// how deep in an eyebrow a point is. BROW: from the nose outwards, [across, middle, half as tall], in tenths of a millimetre
const brow=(Y,Z)=>{const a=abs(Z)*1e4,B=BROW;if(!B||a<B[0][0]-20||a>B[B.length-1][0]+20)return 0;let i=0;while(i<B.length-2&&a>B[i+1][0])i++;const t=clamp((a-B[i][0])/(B[i+1][0]-B[i][0]));return ss(1.5,.6,abs(Y*1e4-lerp(B[i][1],B[i+1][1],t))/lerp(B[i][2],B[i+1][2],t))};
const open_=z=>sqrt(max(0,1-(z/LIPS)**2)); // how much of the mouth there is at this distance from the middle
/* folk: the looks of one person, from life.js. noise and C (a colour) come from there too. Gives the skin with every movement in it, for a head about .235 tall with its middle at 0 */
export function shape(T,L,noise,C){
  const cut=L.cut||HAIRS[0],brd=L.brd||BEARDS[2],nz=(x,y,z)=>.12*(noise(z*9+L.f(7)*9,x*6+y*7)-.5),hairy=(x,y,z)=>{const e=nz(x,y,z);return max(ss(.5,.66,y+e-.28*max(0,-x)-.1*gs(abs(z)-.75,.2)),ss(.08,.24,-x+e+.3*max(0,y)+.34*ss(.06,.3,y)+(cut.side||0))*ss(-.62,-.45,y))*(cut.bare?ss(.62,.4,y+e):1)};
  const beard=(x,y,z)=>{if(!L.beard||x<-.2)return 0;const e=nz(x,y,z),j=ss(.0,.14,-y+e-.36-.1*gs(z,.3)+.34*ss(.45,.85,abs(z)));return min(1,max(j*(1-gs(y+.42,.07)*(abs(z)<.33)),gs(y+.31,.045)*ss(.45,.3,abs(z))))};
  // where the skin rests
  const bare=(x,y,z,lip)=>{let[X,Y,Z]=skull(y,z,x>=0);const a=abs(z);
    if(x>0){ // the hollow the eye sits in, almond shaped, and the lips turned in to the mouth
      const ez=(abs(Z)-.0292)/.0141,ey=(Y-.0118-.0012*ez)/(.0071*sqrt(max(.05,1-min(1,ez*ez)*.75))),e=sqrt(ez*ez+ey*ey);X=lerp(min(X,.0585),max(X,lerp(.0752,X,ss(1,1.9,e))),ss(.5,.72,e));{const r2=(abs(Z)-.0292)**2+(Y-.0118)**2;if(e>.6&&r2<.0154**2)X=max(X,.0618+sqrt(.0154**2-r2)*.985)}
      if(lip>0&&lip<4){const d=open_(z);X-=(lip===2?.032:.012)*d}}
    if(x>0){Z+=(L.f(41)-.5)*.0056*gs(z,.2)*gs(y+.14,.15);Y+=(L.f(42)-.5)*.045*Z*gs(y-LIP,.2)+(L.f(43)-.5)*.05*Z*gs(y-.3,.12)}return mould(L.face,x,y,z,[X,Y,Z])};
  const rest=(x,y,z,lip)=>{const p=bare(x,y,z,lip),bd=beard(x,y,z),g=max(bd*brd.thick*.0035*ss(-.3,-.6,y),hairy(x,y,z)*cut.thick*.0055);if(g){const l=hypot(...p)||1;for(const i of[0,1,2])p[i]+=p[i]/l*g}return p};
  // how one movement at full strength shifts a point
  const lean=MOVES.map((_,i)=>(L.f(20+i)*2-1)*(i===5?.06:.34)),shift=(k,x,y,z,p,lip)=>{const q=1+lean[MOVES.indexOf(k)]*clamp(z/.25,-1,1);return shift0(k,x,y,z,p,lip).map(v=>v*q)},shift0=(k,x,y,z,p,lip)=>{const a=abs(z),s=z<0?-1:1,F=ss(.0,.3,x),d=open_(z),lo=lip===undefined?(y<LIP?1:0):[0,.05,.5,.95,1][lip],lips=gs(y-LIP,.12)*F;let X=0,Y=0,Z=0;
    if(k==='in'){const m=gs(a-.17,.15)*gs(y-.32,.15)*F;Y=.0125*m;X=.002*m;Z=-s*.002*m}
    else if(k==='down'){const m=gs(a-.2,.22)*gs(y-.28,.14)*F;Y=-.0105*m;Z=-s*.0055*m;X=.004*m+.004*gs(a-.09,.05)*gs(y-.26,.1)*F-.004*gs(z,.035)*gs(y-.25,.1)*F}
    else if(k==='out'){const m=gs(a-.5,.22)*gs(y-.3,.16)*F;Y=.012*m}
    else if(k==='cheek'){const m=gs(a-.45,.2)*gs(y+.13,.13)*F;Y=.008*m;X=.006*m}
    else if(k==='nose'){const m=gs(a-.1,.16)*ss(-.42,-.3,y)*ss(.12,-.1,y)*F;Y=.008*m+.0085*(1-lo)*d*lips;X=.003*gs(a-.36,.1)*gs(y+.2,.14)*F;Z=s*.002*gs(a-.14,.07)*gs(y+.17,.08)*F}
    else if(k==='jaw'){ // the jaw swings about a point just in front of the ear
      const ramp=ss(-.14,-.62,y)*ss(-.42,.12,x),w=lerp(ramp,lo,d*F)*(x>-.42?1:0),th=.5;X=th*(p[1]+.012)*w;Y=-th*(p[0]+.004)*w;const n=lips*d*(1-lo);Y+=.0035*n;const c=gs(a-.34,.14)*lips;Z=-s*.004*c}
    else if(k==='wide'){const c=gs(a-.33,.17)*gs(y-LIP,.13)*F;Z=s*.0125*c;Y=-.0065*c-.0045*lo*d*gs(y-LIP,.1)*F;X=-.003*c+.002*gs(a-.5,.09)*gs(y+.45,.16)*F}
    else if(k==='part'){Y=(lo<.5?.0062:-.0088)*d*gs(y-LIP,.085)*F*(lip===2?0:1);X=-.001*lips}
    else if(k==='smile'){const c=gs(a-.33,.17)*gs(y-LIP,.13)*F;Z=s*.0095*c;Y=.0105*c;X=-.003*c+.004*gs(a-.47,.12)*gs(y+.2,.12)*F}
    else if(k==='frown'){const c=gs(a-.33,.14)*gs(y-LIP,.11)*F;Y=-.0105*c+.004*gs(z,.2)*gs(y+.45,.1)*F;Z=s*.002*c;X=.004*gs(z,.22)*gs(y+.62,.12)*F}
    else if(k==='round'){Z=-s*.0095*gs(a-.3,.2)*gs(y-LIP,.12)*F;X=.0075*gs(z,.36)*gs(y-LIP,.1)*F}
    return[X,Y,Z]};
  const pos=[],col=[],uv=[],gl=[],fr=[],sd=[],idx=[],pic=L.pic!==undefined,at=(x,y,z)=>{sd.push(x/.26,(y-abs(z))/.26);if(pic){uv.push(.5-z/PIC.wide,.5+y/PIC.wide);fr.push(x>.0?ss(.95,.78,abs(z)/max(.001,wide_(y)))*ss(.07,.052,y):x<-1?1:0)}else uv.push(.31,.43)},mv=MOVES.map(()=>[]),q=C('#000'),lipC=C('#7a3a30').lerp(L.skin,.45),deep=C('#1c0504'),gum=C('#4a1512');
  const put=(x,y,z,lip)=>{const p=rest(x,y,z,lip),a=abs(z);pos.push(...p);at(...p);gl.push(lip>0&&lip<4?.2*open_(z):0);MOVES.forEach((k,i)=>mv[i].push(...shift(k,x,y,z,p,lip)));
    const hr=max(beard(x,y,z)*(brd.thick?.66:.92)*brd.cover,hairy(x,y,z)*cut.cover,x>0?.18*brow(p[1],p[2]):0);q.copy(L.skin).multiplyScalar(.9+.16*noise(z*5+3,y*5));
    if(x>0){const E=hypot((abs(p[2])-.0292)/.0141,(p[1]-.0118)/.0088);q.multiplyScalar(1-.45*gs(E-.9,.22));q.lerp(lipC,.35*max(gs(y+.36,.035),gs(y+.43,.045))*ss(.36,.28,a))}
    if(hr>0)q.lerp(C('#000').copy(L.hair).multiplyScalar((cut.thick>.3?.68:1)*(.65+.8*noise(z*16+x*3,y*5))),hr);if(lip!==undefined&&x>0&&lip>0&&lip<4)q.lerp(lip===2?deep:gum,min(1,open_(z)*2.2+.7*ss(LIPS+.07,LIPS+.03,abs(z))));col.push(q.r,q.g,q.b)};
  for(const r of ROWS){const y=r[0]??r,R=sqrt(max(0,1-y*y));for(let i=0;i<=AROUND;i++){const w=i/AROUND*2*PI-PI,a=w-.66*sin(w);put(R*cos(a),y,R*sin(a),r[1])}}
  const W=AROUND+1;for(let j=0;j<ROWS.length-1;j++)for(let i=0;i<AROUND;i++){const a=j*W+i,c=a+W;idx.push(a,a+1,c,a+1,c+1,c)}
  // teeth, behind the lips and out of sight until they are drawn back. The bottom row goes with the jaw. Good ones: nobody had sugar
  const skinN=pos.length/3;for(const top of[1,0]){const n=top?10:10,wd=top?.0062:.0055,e=top?-.0605:-.0475,g=top?-.0465:-.062;for(let i=0;i<n;i++){const zc=(i-(n-1)/2)*wd,c=abs(i-(n-1)/2),st=pos.length/3;for(const[u,h]of[[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]]){const z=zc+u*wd*.47,x=(top?.0735:.0705)-z*z*22-(u?.0009:0),y=(h?e+(top?.0016*(c>2)+(u?.0008:0):-(u?.0006:0)):g),p=[x,y,z];pos.push(...p);at(-9,y,z);gl.push(.62);q.set('#cfc09a').multiplyScalar((u?.55:.95)*(h?1:.7)*(1-.05*c));col.push(q.r,q.g,q.b);
        MOVES.forEach((k,m)=>mv[m].push(...(k==='jaw'&&!top?[.5*(y+.012),-.5*(x+.004),0]:[0,0,0])))}
      for(const a of[0,1])idx.push(...(top?[st+a,st+a+1,st+a+3,st+a+1,st+a+4,st+a+3]:[st+a,st+a+3,st+a+1,st+a+1,st+a+3,st+a+4]))}}
  SHIFT.skin=pos.slice(0,skinN*3);SHIFT.f=shift;SHIFT.rest=rest;SHIFT.hairy=hairy;SHIFT.beard=beard;SHIFT.cut=cut;SHIFT.brd=brd;
  const g=new T.BufferGeometry,A=(v,n)=>new T.Float32BufferAttribute(v,n);g.setIndex(idx);g.setAttribute('color',A(col,3));g.setAttribute('uv',A(uv,2));g.setAttribute('gl',A(gl,1));g.setAttribute('sd',A(sd,2));if(pic)g.setAttribute('fr',A(fr,1));
  // the light has to follow each movement too, or a wrinkle would not show
  const lit=P=>{const h=new T.BufferGeometry;h.setIndex(idx);h.setAttribute('position',A(P,3));h.computeVertexNormals();const n=h.attributes.normal.array;const same=L_=>{let x=0,y=0,z=0;for(const i of L_){x+=n[i*3];y+=n[i*3+1];z+=n[i*3+2]}const l=hypot(x,y,z)||1;for(const i of L_){n[i*3]=x/l;n[i*3+1]=y/l;n[i*3+2]=z/l}};for(let j=1;j<ROWS.length-1;j++)same([j*W,j*W+AROUND]);same([...Array(W).keys()]);same([...Array(W).keys()].map(i=>skinN-W+i));return n};
  const n0=lit(pos);g.setAttribute('position',A(pos,3));g.setAttribute('normal',A([...n0],3));g.morphTargetsRelative=true;g.morphAttributes.position=mv.map(v=>A(v,3));g.morphAttributes.normal=mv.map(v=>{const n=lit(pos.map((p,i)=>p+v[i]));return A([...n].map((c,i)=>c-n0[i]),3)});return g}

/* ---------------- one friend's head ---------------- */
let EYE;
// Skin that a person's own pictures go on. pic: 512 dots are .26 m, seen from in front, with a strip of side skin down its left edge. bmp: how rough it is, laid out the same. It dresses lids and ears too
export const STRIP=.17;
export function dress(mat,pic,bmp){mat.onBeforeCompile=q=>{q.uniforms.pic={value:pic};q.uniforms.bmp={value:bmp};
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float fr;attribute vec2 sd;varying float vF;varying vec2 vP,vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fr;vP=uv;vS=sd;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D pic,bmp;varying float vF;varying vec2 vP,vS;vec2 sideAt(vec2 p){return vec2(.012+${(STRIP-.024).toFixed(3)}*abs(fract((p.x+p.y*.45)/${(2*STRIP-.048).toFixed(3)})*2.-1.),.5+p.y);}
vec2 slope(vec2 p){float a=texture2D(bmp,p).r;return vec2(texture2D(bmp,p+vec2(1./512.,0.)).r-a,texture2D(bmp,p+vec2(0.,1./512.)).r-a);}
vec3 rough(vec3 n,vec2 p,vec2 g){vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition);vec2 ux=dFdx(p),uy=dFdy(p);float D=ux.x*uy.y-ux.y*uy.x;if(abs(D)<1e-12)return n;vec3 t=(X*uy.y-Y*ux.y)/D,b=(Y*ux.x-X*uy.x)/D;if(dot(t,t)<1e-12||dot(b,b)<1e-12)return n;return normalize(n+normalize(t)*g.x+normalize(b)*g.y);}`)
  .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vF>.5&&vF<1.01){vec2 q=(vP-.5)*.26;float ez=(abs(q.x)-.0292)/.0141,ey=(q.y-.0118-.0012*ez)/(.0071*sqrt(max(.05,1.-min(1.,ez*ez)*.75)));if(ez*ez+ey*ey<1.)discard;}float fF=min(vF,1.);').replace('#include <color_fragment>','#include <color_fragment>\nvec2 sA=sideAt(vS);diffuseColor.rgb*=mix(texture2D(pic,sA).rgb,texture2D(pic,vP).rgb,fF)/.52;')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness+(.5-mix(texture2D(bmp,sA).r,texture2D(bmp,vP).r,fF))*.3,.56,.95);')
  .replace('#include <normal_fragment_maps>','normal=rough(normal,vP,slope(vP)*fF*.4);normal=rough(normal,vS,slope(sA)*(1.-fF)*.5);')
  // light goes a little way into skin and comes out redder, most where it is seen edge on
  .replace('#include <emissivemap_fragment>','float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.13,.035,.02)*(.35+rim);')};return mat}
// the eyeball, painted: fibres in the iris, a dark ring round it, and whites that are neither white nor clean
function eye(T,L,C){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),R=k=>{const s=sin(k*91.7+L.f(12)*470)*43758.5;return s-Math.floor(s)};const hue=[[24,46,8],[26,42,12],[20,40,6],[32,28,15],[80,14,25],[208,20,31]][min(5,L.f(12)*(L.pale?6:3.4))|0];
  let q=g.createRadialGradient(128,128,40,128,128,128);q.addColorStop(0,'#b3a698');q.addColorStop(.5,'#a59182');q.addColorStop(1,'#74453a');g.fillStyle=q;g.fillRect(0,0,256,256);
  for(let i=0;i<34;i++){const a=(i%2?PI:0)+(R(i)-.5)*1.3;let r=126,x=128+cos(a)*r,y=128+sin(a)*r,d=a;g.strokeStyle=`rgba(150,52,40,${.16+.3*R(i+50)})`;g.lineWidth=.6+R(i+90)*.9;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){d=a+(R(i*9+k)-.5)*1.5;r=7;x-=cos(d)*r;y-=sin(d)*r;g.lineTo(x,y)}g.stroke()}
  const I=57,hs=(l,A=1)=>`hsla(${hue[0]},${hue[1]}%,${l}%,${A})`;q=g.createRadialGradient(128,128,0,128,128,I+4);q.addColorStop(0,hs(hue[2]*1.5));q.addColorStop(.45,hs(hue[2]*1.45));q.addColorStop(.78,hs(hue[2]));q.addColorStop(.92,hs(hue[2]*.36));q.addColorStop(1,hs(10,0));g.fillStyle=q;g.beginPath();g.arc(128,128,I+4,0,7);g.fill();
  for(let i=0;i<150;i++){const a=R(i+200)*7,r0=22+R(i+400)*10,r1=36+R(i+600)*18;g.strokeStyle=hs(hue[2]*(R(i+800)<.5?2.3:.45),.34);g.lineWidth=.8+R(i+900);g.beginPath();g.moveTo(128+cos(a)*r0,128+sin(a)*r0);g.lineTo(128+cos(a+.05)*r1,128+sin(a+.05)*r1);g.stroke()}
  q=g.createRadialGradient(128,128,17,128,128,23);q.addColorStop(0,'#050403');q.addColorStop(1,'rgba(5,4,3,0)');g.fillStyle=q;g.beginPath();g.arc(128,128,23,0,7);g.fill();
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const o=new T.SphereGeometry(1,20,14);o.rotateZ(-PI/2);const P=o.attributes.position,U=o.attributes.uv;for(let i=0;i<P.count;i++){const k=P.getX(i)<0?.5/max(.01,hypot(P.getY(i),P.getZ(i))):.5;U.setXY(i,.5-P.getZ(i)*k,.5+P.getY(i)*k)}o.userData.tx=tx;return o}
// A lid wears the skin it has in the picture with the eyes shut, so it must be told where that is. top: upper or lower. turn: how far it is turned when shut
const SHUT=-.16;
function lid(T,s,top,r,L){const g=new T.SphereGeometry(1,18,7,0,PI*2,0,PI/2),P=g.attributes.position,c=[],u=[],d=[],f=[],l=[],v=new T.Vector3,z=top?SHUT:PI+SHUT;for(let i=0;i<P.count;i++){{const a=Math.acos(clamp(P.getY(i),-1,1))/(PI/2),b=PI/2*(1-(1-a)**2.1),o=hypot(P.getX(i),P.getZ(i))||1;P.setXYZ(i,P.getX(i)/o*sin(b),cos(b),P.getZ(i)/o*sin(b))}const e=P.getY(i);v.set(P.getX(i),e,P.getZ(i)).applyAxisAngle(new T.Vector3(0,0,1),z).applyAxisAngle(new T.Vector3(0,1,0),-s*.18).multiplyScalar(r);const X=v.x+.0615,Y=v.y+.0118,Z=v.z+s*.0292;u.push(.5-Z/PIC.wide,.5+Y/PIC.wide);d.push(X/.26,(Y-abs(Z))/.26);f.push(2);l.push(0);const k=e<.01?(top?.12:.6):1;c.push(L.skin.r*k,L.skin.g*k*.97,L.skin.b*k*.95)}
  const A=(n,a,m)=>g.setAttribute(n,new T.Float32BufferAttribute(a,m));A('color',c,3);A('uv',u,2);A('sd',d,2);A('fr',f,1);A('gl',l,1);return g}
// the shadow a lid throws on the eye, darkest right under it and in the corners
function shade(T,top){const g=new T.SphereGeometry(1,12,6,-PI/2,PI,PI/2-.06,top?1.15:.55),P=g.attributes.position,c=[];for(let i=0;i<P.count;i++){const a=Math.asin(clamp(-P.getY(i),-1,1)),q=max((top?.8:.4)*ss(top?.62:.3,-.04,a),top?.85*ss(.5,.92,abs(P.getZ(i))):0)*ss(top?1.09:.49,top?.7:.3,a);c.push(.05,.02,.012,q)}g.setAttribute('color',new T.Float32BufferAttribute(c,4));return g}
function ear(T,L){const P=[],K=[],I=[],N=20,M=7,U=[],S=[],F=[],G_=[];for(let j=0;j<=M;j++)for(let i=0;i<N;i++){const r=j/M,a=i/N*2*PI,c=cos(a),s=sin(a),low=ss(.1,-1,s),rx=.0165*(1-.32*low),ry=.032,back=c<0?1:0;
  const rim=gs(r-.88,.13)*(1-.75*low)*(back?1:.55),anti=gs(r-.58,.12)*(back?.75:.2)*ss(-.9,-.3,s),dip=gs(r,.34),out=.004+.0115*r*(back?1:.25);const drag=c>0?1-.25*r:1;P.push(rx*r*c*drag-.003*s*r,ry*r*s*(1-.06*low),out+.0048*rim+.0034*anti-.0062*dip-(j===M?.006:0));const k=clamp(.62+.42*r-.35*dip-.22*gs(r-.73,.07)*(1-low)+.1*rim,.2,1.08)*.95;K.push(L.skin.r*k,L.skin.g*k*.86,L.skin.b*k*.82);U.push(.5,.5);S.push((rx*r*c+.02)/.26,(ry*r*s+.02)/.26);F.push(0);G_.push(0)}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;I.push(a,a+N,b,b,a+N,b+N)}const g=new T.BufferGeometry,A=(n,a,m)=>g.setAttribute(n,new T.Float32BufferAttribute(a,m));g.setIndex(I);A('position',P,3);A('color',K,3);A('uv',U,2);A('sd',S,2);A('fr',F,1);A('gl',G_,1);g.computeVertexNormals();return g}
let STRANDS;function strands(T){if(STRANDS)return STRANDS;const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');for(let i=0;i<230;i++){const r=(k)=>{const s=sin(i*91.7+k*47.3)*43758.5;return s-Math.floor(s)},x=14+r(1)*228,e=300+r(2)*212,v=150+r(3)*105|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=1.1+r(4)*2.1;g.beginPath();g.moveTo(x,r(7)*r(7)*70);g.quadraticCurveTo(x+(r(5)-.5)*40,e*.55,128+(x-128)*.55+(r(6)-.5)*50,e);g.stroke()}STRANDS=new T.CanvasTexture(c);STRANDS.colorSpace=T.SRGBColorSpace;STRANDS.anisotropy=8;return STRANDS}
// locks of hair: thin curved strips with cut-out ends. The beard's follow the jaw, as they carry the same movements as the skin under them
function clumps(T,C,noise,L,seed,clip){const S=SHIFT,rnd=(()=>{let s=(seed*1e4|0)+7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})(),out=[],v3=()=>new T.Vector3,cut=S.cut,tied_=cut.back==='tail'||cut.back==='knot';
  const up=2-.95*min(1,(L.hair.r+L.hair.g+L.hair.b)*.8);const mat=new T.MeshStandardMaterial({map:strands(T),alphaTest:.3,alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,/* a half covered edge must not leave a hole in the picture for the page to shine through */side:T.DoubleSide,vertexColors:true,roughness:.78,clippingPlanes:clip});
  mat.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vMapUv);diffuseColor.a*=min(1.,tx.a*2.2);diffuseColor.rgb*=min(vec3(.85),tx.rgb/max(tx.a,.12));').replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
  // how far out the scalp is in each direction, so that no lock sinks into it
  const LA=20,LO=36,far_=new Float32Array(LA*LO),K_=S.skin;for(let i=0;i<K_.length;i+=3){const x=K_[i]+.005,y=K_[i+1],z=K_[i+2],r=hypot(x,y,z)||1,a=min(LA-1,(Math.asin(y/r)/PI+.5)*LA|0),b=min(LO-1,(Math.atan2(z,x)/PI+1)/2*LO|0);far_[a*LO+b]=max(far_[a*LO+b],r)}
  for(let a=0;a<LA;a++)for(let b=0;b<LO;b++)if(!far_[a*LO+b])for(let q=1;q<LO/2&&!far_[a*LO+b];q++)far_[a*LO+b]=max(far_[a*LO+(b+q)%LO],far_[a*LO+(b+LO-q)%LO]);
  const out_=c=>{const r=hypot(c.x+.005,c.y,c.z),a=clamp((Math.asin(c.y/r)/PI+.5)*LA-.5,0,LA-1.001),b=((Math.atan2(c.z,c.x+.005)/PI+1)/2*LO-.5+LO)%LO,i=a|0,j=b|0,J=(j+1)%LO;return lerp(lerp(far_[i*LO+j],far_[i*LO+J],b-j),lerp(far_[i*LO+LO+j],far_[i*LO+LO+J],b-j),a-i)};
  // n: how many. pick: where. flow: which way it lies. lift: how far it stands off, fall: how soon it drops, mess: how wild. SG: bends in each
  const make=(n,pick,flow,len,wid,moves,SG,bit=.2)=>{if(L.few&&!Array.isArray(pick)){n=n*.5|0;wid*=1.4}const P=[],N=[],U=[],K=[],I=[],mv=MOVES.map(()=>[]);let got=0;const set=Array.isArray(pick);for(let q=0;q<(set?pick.length:n*400)&&got<n;q++){let y,x,z,A,R;const own=set&&pick[q].p;if(own)[x,y,z]=own.map((v,i)=>v/[.098,.109,.0745][i]);else if(set){[y,z]=pick[q];R=sqrt(1-y*y);A=Math.asin(clamp(z/R,-1,1));x=R*cos(A)}else{y=-1+2*rnd();A=(rnd()*2-1)*PI;R=sqrt(1-y*y);x=R*cos(A);z=R*sin(A);if(pick(x,y,z)<(moves?.3+rnd()*.4:x>.35&&y<.68?.8:.32+rnd()*.38))continue}got++;
    let p,nm;if(own){p=v3().set(...own);nm=v3().set(...pick[q].n).normalize()}else{p=v3().set(...S.rest(x,y,z));const e=.03,A2=A+e,y2=min(.999,y+e),R2=sqrt(1-y2*y2),pa=v3().set(...S.rest(R*cos(A2),y,R*sin(A2))).sub(p),pu=v3().set(...S.rest(R2*cos(A),y2,R2*sin(A))).sub(p);nm=pu.cross(pa).normalize()}if(!(nm.lengthSq()>.5))continue;if(!own&&nm.dot(p)<0)nm.negate();
    const d=v3().set(...flow(x,y,z,rnd));d.addScaledVector(nm,-d.dot(nm)).normalize();const l=len(x,y,z)*(.75+.5*rnd()),w=wid*(.7+.7*rnd()),sd=v3().crossVectors(nm,d).normalize(),st=P.length/3,tone=.72+.2*rnd()+.3*noise(z*9+4,x*6+y*6),c=p.clone().addScaledVector(nm,flow.off||-.0012),dir=d.clone().addScaledVector(nm,flow.lift*(.6+.8*rnd()));const sh=moves?MOVES.map(k=>S.f(k,x,y,z,[p.x,p.y,p.z])):0,bend=(rnd()-.5)*flow.mess,rough=rnd(),u0=rnd()*(1-bit);
    for(let i=0;i<=SG;i++){const u=i/SG;for(const s of[-1,1]){const o=c.clone().addScaledVector(sd,s*w*(.66+.45*sin(u*2.4)-.5*u)).addScaledVector(nm,-abs(s)*w*.14);P.push(o.x,o.y,o.z);const nn=nm.clone().addScaledVector(sd,s*.55).addScaledVector(d,.2);if(!moves)nn.y=max(nn.y,-.15);nn.normalize();N.push(nn.x,nn.y,nn.z);U.push(u0+bit*(.5+s*.5),1-u);const t=tone*(moves?.42+.62*u:.55+.45*smooth(u*2));K.push((L.hair.r+.004)*t*up,(L.hair.g+.003)*t*up*.95,(L.hair.b+.002)*t*up*.9);if(moves)MOVES.forEach((k,m)=>mv[m].push(...sh[m]))}
      if(flow.wind){const o=v3().subVectors(c,flow.wind).normalize();dir.addScaledVector(o,-dir.dot(o)-.06).normalize()}dir.y-=flow.fall;dir.addScaledVector(sd,bend).normalize();c.addScaledVector(dir,l/SG);
      // hair lies on a head, not in it, and follows it round
      if(!moves&&c.y>-.05){const g=v3().set((c.x+.005)/.0098,c.y/.0109,c.z/.0062).normalize(),o=dir.dot(g),m=tied_?.02:.1;if(o>m)dir.addScaledVector(g,m-o).normalize()}
      // long hair is kept out of the eyes, and goes behind the shoulders more than in front of them
      if(flow.apart&&c.x>0&&c.y<.06){const k=ss(.06,.0,c.y),s=(c.z||z)<0?-1:1;c.z=s*max(abs(c.z),.073*k);c.x=min(c.x,lerp(.09,.03,k))}
      if(!moves&&c.y<=-.05){const w=ss(-.13,-.27,c.y),a=lerp(.071,.132,w)+.004+.012*rough*u,b=lerp(.066,.15,w)+.004+.012*rough*u,X=c.x+.035,e=hypot(X/a,c.z/b);if(e<1&&e>.01){c.x=X/e-.035;c.z/=e}if(c.x>-.02&&w>0)c.x+=.02*w}
      if(!moves&&c.y>-.06){const R_=hypot(c.x+.005,c.y,c.z),m=out_(c)+.0012+.0035*u*(.5+rough);if(R_<m){c.x+=.005;c.multiplyScalar(m/R_);c.x-=.005}}}
    for(let i=0;i<SG;i++){const a=st+i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new T.BufferGeometry,F=(v,n)=>new T.Float32BufferAttribute(v,n);g.setIndex(I);g.setAttribute('position',F(P,3));g.setAttribute('normal',F(N,3));g.setAttribute('uv',F(U,2));g.setAttribute('color',F(K,3));if(moves){g.morphTargetsRelative=true;g.morphAttributes.position=mv.map(v=>F(v,3))}const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;out.push(m)};
  const brd=S.brd,part=(L.f(30)-.5)*.5;
  if(cut.cover>.6&&cut.thick>.3){const back=cut.back,lg=back==='long',long=cut.thick>1.1,tied=back==='tail'||back==='knot',wild=cut.wild||1,f=(x,y,z,r)=>{const s=z<part?-1:1;if(tied){const Y=.25-y+1.1*ss(-.3,.6,x),Z=-z,l=hypot(x+1,Y,Z)||1;return[-(x+1)/l-.25,Y/l,Z/l]}
      // it grows round a crown at the back, forwards at the front, and is parted to one side
      const top=ss(.35,.8,y),fr=lg?-.1:1;return[lerp(-.35,(x+.3)*1.1*fr,top)+(x>.35&&y>.35?-.35*(L.f(31)>.5?1:-.6):0)*(lg?1.6:1)+(r()-.5)*.25*wild,lerp(-1,-.15,top),s*lerp(.1,lg?1.1:.75,top)+(r()-.5)*.25*wild]};f.lift=tied?.03:lg?.03:.1*wild;f.fall=tied?.02:lg?.42:.3;f.mess=(lg?.05:.11)*wild;f.apart=lg;
    // long hair is as long as it takes to come down to one line behind the shoulders, and shorter at the face
    make(tied?900:long?820:900,(x,y,z)=>S.hairy(x,y,z),f,(x,y,z)=>tied?min(.055,hypot((x+1.05)*.098,(y-.25)*.109,z*.0745)*.85):lg?(x>.3&&y>.2?.15:.2+.11*(y+.5))*ss(.75,.2,x-(y>.3?.5:0))+.02:(long?.06+.03*ss(.3,-.2,y)*ss(.3,-.2,x)+0:.034*lerp(.5,1,ss(-.55,-.15,y)))*(x>.45&&y>.3?.72:1),lg?.0088:long?.0072:.0062,0,lg?8:long?4:3,.16);
    const own=[];if(back==='tail'){for(let i=0;i<110;i++){const a=rnd()*2*PI,q=sqrt(rnd())*.013;own.push({p:[-.106-.004*rnd(),.024+q*sin(a),q*cos(a)],n:[-.5-.6*rnd(),.2+.5*sin(a),cos(a)*1.1]})}const h=(x,y,z)=>[-.6,.05+.15*rnd(),z*.6];h.lift=.02;h.fall=.36;h.mess=.02;make(110,own,h,()=>.16,.0062,0,8,.14)}
    if(back==='knot'){for(let i=0;i<150;i++){const v=rnd()*2-1,a=rnd()*2*PI,r=sqrt(1-v*v),N=[v*.8,r*cos(a),r*sin(a)];own.push({p:[-.112+.027*N[0],.045+.031*N[1],.033*N[2]],n:N})}const C0=v3().set(-.112,.045,0),h=(x,y,z)=>{const Y=y*.109-.045,Z=z*.0745;return[.15,-Z*30,Y*30]};h.lift=0;h.fall=0;h.mess=.02;h.wind=C0;make(150,own,h,()=>.045,.0058,0,5,.14)}
  }
  if(L.beard&&brd.thick){const f=(x,y,z)=>{const s=z<0?-1:1;return[.3,-1,-z*.2+s*.05]};f.lift=.26;f.fall=.22;f.mess=.16;make(290,(x,y,z)=>S.beard(x,y,z)*(abs(z)<.42&&y>-.475&&y<-.2?0:1),f,(x,y,z)=>(.014+.016*ss(-.4,-.8,y)*ss(-.1,.5,x))*(brd.thick+(brd.drop||0)*13),.0052,1,2,.2);
    const h=(x,y,z)=>{const s=z<0?-1:1;return[.1,-.75-.5*ss(.2,.4,abs(z)),s*(.25+abs(z)*1.6)]};h.lift=.16;h.fall=.12;h.mess=.1;make(80,(x,y,z)=>x>0&&abs(z)<.37&&y<-.275&&y>-.33-.13*ss(.25,.37,abs(z))?1:0,h,(x,y,z)=>.0085+.012*ss(.15,.35,abs(z)),.0022,1,1,.11)}
  if(BROW&&!L.nobrow){const pts=[],a=BROW[0][0]/1e4,b=BROW[BROW.length-1][0]/1e4;for(const s of[1,-1])for(let i=0;i<62;i++){const Z=a+(b-a)*(i+rnd())/62;let Y=0,g=0;while(g++<40){Y=.02+rnd()*.035;if(brow(Y,Z)>.75)break}if(g<40)pts.push(find(Y,s*Z))}
    const f=(x,y,z)=>{const s=z<0?-1:1,o=ss(.1,.42,abs(z));return[.1,lerp(.6,-.35,o),s*lerp(.6,1,o)]};f.lift=.34;f.fall=.1;f.mess=.16;f.off=.0006;make(130,pts,f,()=>.0095,.0017,1,1,.12)}
  return out}
// what a calm face does by itself now and then
const IDLE=[{in:.28},{out:.3},{down:.3,cheek:.12},{smile:.2,cheek:.14},{part:.14,jaw:.05},{frown:.3},{nose:.16},{round:.25,down:.1},{cheek:.3}];
/* L.me: the person, from crowd.js. mat: their skin, see dress(). L.few: half as much hair, for slow phones */
export function head({T,C,noise,L,seed,mat}){
  if(L.me){wear(L.me);if(L.face){const f={};for(const k in L.face)f[k]=typeof L.face[k]==='number'?L.face[k]*.5:L.face[k];L={...L,face:f}}}EYE??=new T.Vector3(.0615,.0118,.0292);
  const G=new T.Group,H=new T.Group,skin=new T.Mesh(shape(T,L,noise,C),mat);G.add(H);skin.frustumCulled=false;H.add(skin);const w=skin.morphTargetInfluences,bin=[skin.geometry];
  const balls=eye(T,L,C),eyeM=new T.MeshStandardMaterial({map:balls.userData.tx,roughness:.16,clippingPlanes:mat.clippingPlanes}),dark=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,clippingPlanes:mat.clippingPlanes}),sT=shade(T,1),sB=shade(T,0);bin.push(balls,sT,sB);
  const E=[1,-1].map(s=>{const g=new T.Group;g.position.set(EYE.x,EYE.y,s*EYE.z);const gu=lid(T,s,1,.0149,L),gl=lid(T,s,0,.0147,L);bin.push(gu,gl);const ball=new T.Mesh(balls,eyeM),up=new T.Mesh(gu,mat),lo=new T.Mesh(gl,mat),h=new T.Group,a=new T.Mesh(sT,dark),b=new T.Mesh(sB,dark);ball.scale.setScalar(.0136);up.scale.setScalar(.0149);lo.scale.setScalar(.0147);a.scale.setScalar(.0138/.0149);b.scale.setScalar(.0138/.0147);up.add(a);b.scale.z*=1;lo.add(b);h.rotation.y=-s*.18;h.add(up,lo);g.add(ball,h);H.add(g);return{ball,up,lo,s,fix:L.f(s+50)}});
  const earG=ear(T,L);bin.push(earG);for(const s of[1,-1]){const e=new T.Mesh(earG,mat);e.position.set(-.006,-.001,s*(wide_(-.001)-.0035));e.scale.set(1.02,.92,s*.85);e.rotation.y=s*.3;H.add(e)}
  const hair=clumps(T,C,noise,L,seed,mat.clippingPlanes);for(const m of hair){H.add(m);m.frustumCulled=false;bin.push(m.geometry);if(m.morphTargetInfluences)m.morphTargetInfluences=w}
  const now={up:.44,lo:.34,shake:0,chatter:0,pant:0,shut:0},vel={};let t=seed*9,blT=0,bl0=-9,blK=1,gx=0,gy=0,wx=0,wy=0,ox=0,oy=0,far=9,gT=0,away=0,idT=2,id=null,id0=0,hx=0,hy=0;const v=new T.Vector3,wob=k=>sin(t*.43+k*5+seed*7)*.5+sin(t*.71+k*3)*.3+sin(t*1.13+k)*.2;
  const blink=k=>{bl0=t;blK=k;blT=t+(random()<.16?.28:1.6+random()*random()*7)};
  // down fast, a moment shut, up slowly
  const lash=u=>u<0||u>.34?0:u<.075?smooth(u/.075):u<.11?1:1-smooth((u-.11)/.23);
  // m: which mood, k: how strongly, look: something to look at [x,y,z] as seen from the head (or nothing), shadow: whether it casts one
  function step(dt,m,k,look,shadow){dt=min(dt,.034);t+=dt;skin.castShadow=shadow;skin.receiveShadow=true;const M=MOODS[m]||MOODS[0],r=min(1,dt*M.fast),q=.55+.45*k,still=M.still,calm=m===0||M.n==='ease'||M.n==='weary';
    for(const n of['shake','chatter','pant'])now[n]=lerp(now[n],(M[n]||0)*k,r);now.up=lerp(now.up,lerp(.44,m?M.up:.44,q),min(1,r*1.4));now.lo=lerp(now.lo,lerp(.34,m?M.lo:.34,q),r);
    const tr=now.shake*(sin(t*47)*.5+sin(t*31+1)*.5)*.09,rate=now.pant>.3?7.5:now.shake>.3?3.4:1.45,br=.5+.5*sin(t*rate+.5*sin(t*.37));
    if(calm&&t>idT){id=IDLE[random()*IDLE.length|0];id0=t;idT=t+2.2+random()*6}const iu=(t-id0)/1.7,ik=id&&calm&&iu<1?ss(0,.25,iu)*ss(1,.5,iu):0;
    // each part of a face gets there in its own time, and goes a little past. The brows lead and the mouth follows
    MOVES.forEach((n,i)=>{const go=(M[n]||0)*k+(ik?(id[n]||0)*ik:0),f=M.fast*(i<3?2.5:i<5?2.1:1.7)*(.85+.3*L.f(60+i)),z=min(f,26);vel[n]=(vel[n]||0)+((go-(now[n]||0))*z*z-1.5*z*(vel[n]||0))*dt;now[n]=clamp((now[n]||0)+vel[n]*dt,-.15,1.15);let x=now[n];
      if(x>.05&&(n==='wide'||n==='in'||n==='jaw'||n==='part'))x+=tr;if(x>.25)x*=1+.07*wob(i);if(n==='jaw')x+=.012*br+now.pant*.16*(br-.5)+now.chatter*.11*(.5+.5*sin(t*52))*(.4+.6*(sin(t*1.7)>-.2));else if(!still&&i!==4)x+=.05*wob(i+3);if(n==='nose')x+=.05*br;w[i]=clamp(x,-.1,1.15)});
    if(t>blT)blink(random()<.2&&now.up<.6?.55:1);
    // the eyes jump, rest, and jump again: to the thing, to another part of it, and now and then away. They get there before the head does
    if(t>gT){const was=ox;gT=t+.22+random()*random()*(still?8:2.4);if(away){away=0;ox=oy=0}else if(random()<(look?(m&&!calm?.04:.16):1)){away=look?1:0;ox=still?0:(random()-.5)*.75;oy=still?.02:(random()-.62)*.3;if(away)gT=t+.35+random()*.8}else{ox=(random()-.5)*.075;oy=(random()-.55)*.06}if(abs(ox-was)>.2&&random()<.55)blink(1)}
    if(look){v.set(...look).sub(EYE);far=max(.25,hypot(v.x,v.z));wx=clamp(Math.atan2(-v.z-EYE.z,v.x),-.62,.62);wy=clamp(Math.atan2(v.y,far),-.4,.4)}else wx=wy=0,far=3;
    const e=min(1,dt*42),X=clamp(wx+ox,-.66,.66),Y=clamp(wy+oy,-.42,.42);gx=lerp(gx,X,e);gy=lerp(gy,Y,e);
    // the head goes part of the way after them, and is never held quite still
    const hr=min(1,dt*3.2);hx=lerp(hx,ox*.22+.028*wob(11),hr);hy=lerp(hy,oy*.2+.018*wob(14)+.008*(br-.5)+(m===7?.09:0),hr);H.rotation.set(.022*wob(17)+.03*(L.f(70)-.5),hx,hy);H.position.set(0,.0011*(br-.5),0);
    const Gx=gx-hx;now.shut=0;for(const o of E){const s=blK*lash(t-bl0-.012*o.fix);now.shut=max(now.shut,s);o.ball.rotation.set(0,Gx+o.s*.0292/far,gy-hy,'YZX');
      const U_=(lerp(-.08,.86,now.up)+(o.fix-.5)*.05+gy*.72-.05*abs(Gx))*(1-s)+SHUT*s,L_=lerp(.0,.8,now.lo)-gy*.34;o.up.rotation.z=max(SHUT,U_);o.lo.rotation.z=PI-max(lerp(L_,.02,s*.6),-.05)}}
  return{G,step,now,free(){for(const g of bin)g.dispose();balls.userData.tx.dispose();eyeM.dispose();dark.dispose();if(hair[0])hair[0].material.dispose()}}}
