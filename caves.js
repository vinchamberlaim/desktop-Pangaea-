// Where the caves are, and their shape. Each one is a winding hollow with a floor and a roof, running into the side of a hill.
// The ground itself is one height for every spot and can't have a hole in it, so a cave is kept apart from it: life.js cuts the ground
// away where the two meet, which makes the mouth. Nothing in here draws anything or keeps anything that changes, and every phone gets the same caves.
//
// The places in LIST were found by tools/make-caves.mjs: dry spots at the foot of steep slopes with enough rock overhead. [x, z, way in, seed, sort]
// sort: 0 a short shelter, 1 a cave with one room, 2 a longer one with a low back part
import {LIST} from './cave-list.js?v=1913300000';
import {height,fbm} from './land.js?v=1913300000';
const {hypot,min,max,abs,sqrt,sin,cos,PI,exp,floor}=Math;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const M=1/22; // one metre

// the far end is round
export const shut=t=>t>.84?sqrt(max(0,1-((t-.84)/.16)**2)):1;
export function make([x,z,yaw,seed,sort],n=0){let s=seed*7919%2147483646+1;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<5;i++)r();
  const len=[6.5+2*r(),10+3*r(),14+4*r()][sort]*M,room=[2.4+.5*r(),3.3+.9*r(),3.1+.8*r()][sort]*M,neck=(sort?1.5+.5*r():2.1+.4*r())*M,at=sort===0?.55:sort===1?.68:.5,bend=(r()-.5)*(sort===0?.3:.9),high=(sort?2.7+.6*r():2.5+.4*r())*M,K=26,ST=len/K,P=[];
  // the middle line starts a little outside, so that the mouth is wherever the hill happens to meet it
  let a=yaw,px=x-cos(yaw)*1.6*M,pz=z+sin(yaw)*1.6*M;for(let i=0;i<=K;i++){const t=i/K,sw=exp(-(((t-at)/.2)**2)),tail=sort===2?.75*exp(-(((t-.9)/.13)**2)):0;
    let w=lerp(neck,room,max(sw,tail*.6))*(1+.22*(fbm(t*5+seed,3.3,2)-.5)*2);if(t<.12)w+=(.12-t)*4*M;P.push({x:px,z:pz,a,w,h:high*(sort===2&&t>.68?lerp(1,.52,smooth((t-.68)/.14)):1)*lerp(1,1.22,sw)});
    px+=cos(a)*ST;pz-=sin(a)*ST;a+=bend/K*(1+sin(t*7+seed))}
  const y0=height(x,z)+.0015;let R=0,cx=0,cz=0;for(const p of P){cx+=p.x/P.length;cz+=p.z/P.length}for(const p of P)R=max(R,hypot(p.x-cx,p.z-cz)+p.w);R+=.02;
  const c={n,x,z,yaw,sort,seed,len,P,K,cx,cz,R,y0,mid:P[floor(at*K)],back:P[K-3],deep:P[floor(K*(sort===2?.88:.8))]};
  c.front=[P[0].x-cos(yaw)*1.4*M,P[0].z+sin(yaw)*1.4*M]; // the spot just outside
  // how far along it a spot is and how far off the middle: s is 1 on the middle line, 0 at the wall and less beyond. o is reused, to save making thousands of them
  const O={s:-9,out:9,t:0,f:0,h:0};c.near=(X,Z)=>{let b=0,d=9e9;for(let i=0;i<=K;i++){const p=P[i],e=(p.x-X)**2+(p.z-Z)**2;if(e<d){d=e;b=i}}let bs=-1e30,bt=0,bh=0;for(const i of[b-1,b]){if(i<0||i>=K)continue;const p=P[i],q=P[i+1],dx=q.x-p.x,dz=q.z-p.z,u=((X-p.x)*dx+(Z-p.z)*dz)/(dx*dx+dz*dz),v=clamp(u),l=hypot(X-p.x-dx*v,Z-p.z-dz*v),w=lerp(p.w,q.w,v)*shut((i+v)/K)+1e-5,e=min(1-(l/w)**2,i===0?u*2.2:1);if(e>bs){bs=e;O.out=l-w;bt=(i+v)/K;bh=lerp(p.h,q.h,v)}}
    O.s=max(-9,bs);O.t=bt;O.h=bh;O.f=y0+bt*len*.05+(fbm(X*9+seed,Z*9,2)-.5)*.014*smooth(bt*5);
    // the first steps in follow the ground outside, so there is no lip to trip over
    const D=bt*len;if(D<2.8*M)O.f=lerp(max(O.f-1.2*M,min(O.f+1.2*M,height(X,Z)+.0045)),O.f,smooth(D/(2.8*M)));return O};
  // the roof over a spot, given what near() said
  c.roof=(o,X,Z)=>o.f+o.h*sqrt(clamp(o.s))*(1+.3*(fbm(X*11+seed,Z*11+4,3)-.5));
  return c}
export const CAVES=LIST.map((l,i)=>make(l,i));

/* ---------------- what has happened in each one ----------------
   Most caves are empty, or only have small things in. Droppings build up where insects swarm in the dark and small animals come after them, and nothing big will put up with that.
   A few have something bigger, never one of the foul ones. There were no bats: the oldest known are about 52 million years old, some 160 million too late.
   That insects had moved into Triassic caves is a guess. The oldest known cave insects are about 99 million years old. */
const hash=(a,b)=>{let h=Math.imul(a+1013,374761393)^Math.imul(b+7,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
for(const c of CAVES){const r=hash(c.seed,1);
  c.sort_=c.n===0?'small':r<.44?'empty':r<.72?'small':r<.86?'foul':c.sort?'den':'empty';c.foul=c.sort_==='foul'?.75+.25*hash(c.seed,2):c.sort_==='small'?.18:c.sort_==='den'?.1:.04;
  // a rare few have old paintings, each showing somebody doing something. Which one is told by the pictures and nothing else
  c.art=c.sort>0&&(c.sort_==='empty'||c.sort_==='small')&&hash(c.seed,3)<.3?1+floor(hash(c.seed,4)*5):0;
  // and a few more show somebody seeing to a wound: 6 with resin, 7 with a pale fungus
  if(!c.art&&c.sort>0&&(c.sort_==='empty'||c.sort_==='small')&&hash(c.seed,5)<.2)c.art=6+floor(hash(c.seed,6)*2)}
if(!CAVES.some(c=>c.art)&&CAVES[1])CAVES[1].art=1;
// who lives in it, from the trait sheets. blend is the country round about. [id, how many], or null
export function tenant(c,TRAITS,fits,blend){if(c.sort_==='empty')return null;const big=c.sort_==='den',L=[];let all=0;for(const id in TRAITS){const s=TRAITS[id];if(!s.suits||s.realm!=='land'||!(s.caves>0)||s.weight<.0005||s.see===undefined)continue;if(big?s.length<1.1||s.length>5:s.length>=1.1||s.length<.08)continue;const w=s.caves*s.caves*(.15+fits(id,blend));L.push([id,w,s]);all+=w}
  let r=hash(c.seed,5)*all;for(const[id,w,s]of L)if((r-=w)<=0)return[id,big?(s.groups?2:1):s.groups?3:2];return null}

/* ---------------- the ones near you ---------------- */
// surface(x,z) is the height of the hill itself. floorAt gives the ground an animal or a person stands on: inside a cave that is the cave's floor
export function den(surface){let near=[];
  const at=(x,z)=>{for(const c of near){if((x-c.cx)**2+(z-c.cz)**2>c.R*c.R)continue;const o=c.near(x,z);if(o.s>0){o.c=c;return o}}return null};
  const D={at,get near(){return near},hold(x,z,r=3.1){near=CAVES.filter(c=>abs(c.cx-x)<r+c.R&&abs(c.cz-z)<r+c.R);for(const c of near)if(c.tm===undefined){c.tm=0;for(let i=0;i<=c.K;i++){const p=c.P[i],o=c.near(p.x,p.z);if(surface(p.x,p.z)>c.roof(o,p.x,p.z)){c.tm=i/c.K;break}}}},
    floorAt(x,z,h){if(!near.length)return h;const o=at(x,z);return o&&o.f<h?o.f:h},
    // rock overhead: the cave this spot is in, or null if it is out of doors
    under(x,z){const o=near.length?at(x,z):null;return o&&surface(x,z)>o.c.roof(o,x,z)?o.c:null},
    // how high the roof is, or far off if there isn't one
    roof(x,z){const o=near.length?at(x,z):null;if(!o)return 9;const r=o.c.roof(o,x,z);return surface(x,z)>r?r:9},
    // how far in from the mouth, 0 out of doors
    depth(x,z){const o=near.length?at(x,z):null;return o?max(0,o.t-o.c.tm)*o.c.len:0},
    // how dark it is on account of being in a cave, 0 out of doors to nearly 1. It fades the same way as the light does in cave-view.js
    dark(x,z){return 1-exp(-D.depth(x,z)/(3.4*M))},
    // is there a rock wall between two spots that are close together?
    wall(ax,az,bx,bz){if(!near.length)return false;const a=at(ax,az)?.c,b=at(bx,bz)?.c;return a!==b&&!!(a&&D.under(ax,az)||b&&D.under(bx,bz))},
    // or anywhere along the line between two spots further apart?
    hides(ax,az,bx,bz){if(!near.length||!near.some(c=>{const dx=bx-ax,dz=bz-az,t=clamp(((c.cx-ax)*dx+(c.cz-az)*dz)/(dx*dx+dz*dz+1e-9));return hypot(ax+dx*t-c.cx,az+dz*t-c.cz)<c.R}))return false;const d=hypot(bx-ax,bz-az),n=Math.ceil(d/.02);let x=ax,z=az;for(let i=1;i<=n;i++){const X=lerp(ax,bx,i/n),Z=lerp(az,bz,i/n);if(D.wall(x,z,X,Z))return true;x=X;z=Z}return false},
    // room for a person: headroom of a metre, and a shoulder's width from the wall. Always free to back away from a wall
    fits(ax,az,bx,bz){const o=at(bx,bz);if(!o)return true;const c=o.c,s=o.s,f=o.f,rf=c.roof(o,bx,bz);if(surface(bx,bz)<=rf)return true;if(s>.36&&rf-f>1*M)return true;const p=at(ax,az);return!!p&&s>p.s},
    // the next spot to head for on the way from one place to another when a cave is in it, or null to go straight
    way(ax,az,bx,bz){if(!near.length)return null;const A=D.under(ax,az),B=D.under(bx,bz);if(!A&&!B)return null;const c=A||B,K=c.K,m=max(1,floor(c.tm*K));if(A){const i=floor(c.near(ax,az).t*K);if(B===A){const j=floor(c.near(bx,bz).t*K);if(abs(i-j)<5)return null;const p=c.P[i+(j>i?4:-4)];return[p.x,p.z]}if(i>m-1){const p=c.P[max(0,i-4)];return i-4<=0?c.front:[p.x,p.z]}return c.front}
      const fx=cos(c.yaw),fz=-sin(c.yaw),q=(ax-c.front[0])*fx+(az-c.front[1])*fz,l=abs((ax-c.front[0])*fz-(az-c.front[1])*fx);if(q>-.02&&l<.075){const p=c.P[min(K,m+4)];return[p.x,p.z]}return c.front}};
  return D}
