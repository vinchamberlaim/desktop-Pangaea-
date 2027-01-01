// What falls out of the sky: when, where, how heavy, and the hole it leaves. No picture and no page in here, so tools/test-skyfall.mjs can run it.
// One rule for all of it. Every few seconds a stone meets the air, small ones far more often than big ones. Most are grit, and burn up as a shooting star. Once in a while
// one is big enough for some of it to get down, and a few times a year one leaves a crater. Nothing is set off for the player, and nothing asks where anybody is.
// It goes by the same clock as the tides, which is the real one, so everybody sees the same stars fall at the same moment without a word between their phones, and they go on falling while nobody is playing.
// What rests on something real: small ones far outnumber big ones; iron gets through the air in one piece more often than stone does; the bang comes long after the light, at the speed of sound;
// fallen stones are black and melted on the outside. Guesses: how many there are, which is far more than the real sky has, and how long a crater lasts.
import {WORLD,HALF,STEP,TC,VC,coast,height,f16} from './land.js?v=1915300000';
import {CAVES} from './caves.js?v=1915300000';
const {floor,min,max,hypot,sqrt,exp,imul,sin,cos,PI}=Math,U=22,clamp=(v,a=0,b=1)=>min(b,max(a,v));
export const FALL={
  slots:72,            // chances for one in a day of the game, so one every four seconds
  least:.002,steep:1.6,// kilos of the smallest, and how quickly they get rarer as they get bigger
  top:3e4,             // kilos of the biggest there is
  lost:[.6,3],         // how much of it is left by the ground: this share, less so many kilos
  lands:2,             // and under this many kilos, nothing is
  iron:.4,             // how many are iron. The rest are stone
  far:180,secs:4.5,    // how long its path through the sky is, in map units of 22 m, and how many seconds it takes to come down it
  hole:.5,pit:.6,      // metres across for the cube root of each kilo, and the smallest hole worth having, as half its width
  deep:.36,rim:.1,     // how deep it is and how high its edge, for each metre of half its width
  keep:[12,400],       // days until the ground has healed and what lay there has gone, for the smallest and at the most
  hot:60,smoke:[.6,4], // from so many kilos what it hits goes on smoking, and for how many days
  sound:343,           // metres a second
  dent:3};             // how far out its edge reaches, in half widths
// the same number on every phone, 0 to 1
const h=(s,k)=>{let v=imul(s|0,374761393)^imul(k+7919,668265263);v=imul(v^v>>>15,2246822519);v=imul(v^v>>>13,3266489917);return((v^v>>>16)>>>0)/4294967296};
// what comes in chance number s. kg: its weight as it meets the air, left: what gets to the ground, t: when it does, in days
export function one(s){const u=h(s,1)+1e-9,kg=min(FALL.top,FALL.least*u**-FALL.steep),q=kg*FALL.lost[0]-FALL.lost[1],left=q<FALL.lands?0:q,o={s,kg,left,t:(s+.05+.5*h(s,2))/FALL.slots,az:h(s,3)*2*PI,el:.45+.7*h(s,4)};
  if(!left)return o;o.x=(h(s,5)*2-1)*WORLD;o.z=(h(s,6)*2-1)*WORLD;o.iron=h(s,7)<FALL.iron;o.sea=coast(o.x,o.z)<0;
  // half the width of the hole, in metres, or nothing for one that only thuds into the ground. What comes down on a cave's roof leaves it be
  const r=FALL.hole*Math.cbrt(left)/2;o.r=!o.sea&&r>=FALL.pit&&!CAVES.some(c=>hypot(c.x-o.x,c.z-o.z)*U<r*FALL.dent+45)?r:0;
  o.keep=clamp(FALL.keep[0]*sqrt(left/8),...FALL.keep);o.smoke=left<FALL.hot||o.sea?0:clamp(.3*sqrt(left/FALL.hot)+.3,...FALL.smoke);return o}
export const slotOf=day=>floor(day*FALL.slots);
// everything that came down before now and can still be found
export function still(day){const L=[],n=slotOf(day);for(let s=n-FALL.keep[1]*FALL.slots;s<=n;s++){if(h(s,1)>.02)continue;const o=one(s);if(o.left&&o.t<=day&&day-o.t<o.keep)L.push(o)}return L}
// how many seconds after the flash you hear it, and how loud it is, from d map units away. A push of air goes down with the distance, and up with the cube root of the weight
export const delay=d=>d*U/FALL.sound;
export const loud=(o,d)=>clamp(14*Math.cbrt(o.left)/max(8,d*U)*3,0,2.4);
// the shape of the hole: metres the ground moves at d metres from the middle of one of half width r
export const bowl=(r,d)=>d>=r*FALL.dent?0:d<r?-FALL.deep*r+(FALL.deep+FALL.rim)*r*(d/r)**2:FALL.rim*r*exp(-(d-r)/(.35*r))*clamp((FALL.dent*r-d)/(.6*r));
// What lies round it: bits it broke into. {k,x,z,key}. They are ordinary things, so they are picked up, carried and set out like any other
export function bits(o){if(!o.left||o.sea)return[];const n=min(14,1+floor(o.left**.38)),L=[];for(let i=0;i<n;i++){const a=h(o.s,20+i)*2*PI,d=(o.r?o.r*(1.15+1.6*h(o.s,40+i)):i?.4+1.6*h(o.s,40+i):0)/U;L.push({k:o.iron?'skyiron':'skystone',x:o.x+cos(a)*d,z:o.z+sin(a)*d,a:h(o.s,60+i)*6.283,s:.8+.5*h(o.s,80+i),key:'m'+o.s+'.'+i+'c'})}return L}
// which fall a thing that was taken came from
export const fellIn=key=>key[0]==='m'&&key.endsWith('c')?+key.slice(1).split('.')[0]:0;

/* ---------------- the hole in the ground ----------------
   It is put into the numbers the ground is made of, so everything that stands, walks, rolls or lies on the ground does so in there too, and where it goes below the water, water stands in it */
const wide=o=>o.r*FALL.dent/U,near=(t,o,m)=>{const W=TC*STEP,x=t.a*W-HALF,z=t.b*W-HALF;return o.x>x-m&&o.x<x+W+m&&o.z>z-m&&o.z<z+W+m};
// t is a tile from land.js. Says whether anything was done to it
export function dent(t,o){if(!o.r||t.dents?.has(o.s)||!near(t,o,wide(o)))return false;(t.dents??=new Set).add(o.s);const R=o.r/U,M=1/U;
  for(let j=0;j<TC;j++)for(let i=0;i<TC;i++){const d=hypot((t.a*TC+i)*STEP-HALF-o.x,(t.b*TC+j)*STEP-HALF-o.z);if(d>=wide(o))continue;const k=j*TC+i;t.h[k]+=bowl(o.r,d*U)*M;t.half[k*2]=f16(t.h[k]);
    // black in the middle, and bare broken earth thrown out round it
    const q=d/R,b=clamp((1.15-q)/.5),e=clamp((2.2-q)/.9)*(1-b);for(let c=0;c<3;c++){const v=t.cd[k*4+c];t.cd[k*4+c]=v*(1-.66*b)+([150,124,98][c]-v)*.55*e}}
  const V=TC*STEP/VC;for(let j=0;j<VC;j++)for(let i=0;i<VC;i++){const d=hypot(t.a*TC*STEP-HALF+(i+.5)*V-o.x,t.b*TC*STEP-HALF+(j+.5)*V-o.z)/R;if(d<1.8)for(let c=0;c<3;c++)t.veg[(j*VC+i)*4+c]*=clamp((d-1.2)/.6)}
  // what grew there is gone, and what stands by it goes up or down with the ground
  const off=(x,z)=>hypot(x-o.x,z-o.z);for(const k in t.plants)t.plants[k]=t.plants[k].filter(p=>off(p[0],p[2])>R*1.5).map(p=>{const q=bowl(o.r,off(p[0],p[2])*U)*M;return q?[p[0],p[1]+q,...p.slice(2)]:p});
  t.trees=t.trees.filter(p=>off(p.x,p.z)>R*1.5);for(const p of t.trees)p.y+=bowl(o.r,off(p.x,p.z)*U)*M;return true}
