// Wind, and the smell it carries. Nothing in here draws anything or knows about animals, so it can be run on its own.
// Distances are in the game's units (1 unit = 22 m) and angles are on the ground: x to the east, z to the south.
const {sin,cos,PI,hypot,min,max,exp,sqrt,floor,random}=Math;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const hash=i=>{const s=sin(i*127.1+311.7)*43758.5453;return s-floor(s)},wob=(t,k)=>{const i=floor(t),u=smooth(t-i);return hash(i+k*57)*(1-u)+hash(i+1+k*57)*u};

/* ---------------- the wind ---------------- */
// x, z: the way it is blowing. v: how hard, from 0 (dead calm) to 1 (about 12 metres a second, a strong wind)
export const TOP=12,wind={x:1,z:0,a:0,v:.3};
let from=random()*2*PI,salt=random()*500;
// the two numbers that make this wind this wind: phones that share a world share them
export const windSeed=v=>{if(v)[from,salt]=v;return[from,salt]};
// It is worked out from the clock alone. The direction wanders right round over ten minutes or so with small shifts on top,
// and the strength rises and falls: a spell of a few minutes, and lulls inside it
export function blow(t,rain=0){const a=from+5.5*(wob(t/310+salt,1)-.5)+.9*(wob(t/47+salt,2)-.5)+.3*(wob(t/8+salt,3)-.5),spell=smooth((wob(t/170+salt,4)-.12)/.8),lull=.45+.75*wob(t/29+salt,5);
  wind.a=a;wind.x=cos(a);wind.z=sin(a);wind.v=clamp(spell*lull*.86+rain*.3);return wind}
export const windWord=v=>v<.06?'Still':v<.3?'Light':v<.6?'Fresh':'Strong';

/* ---------------- your smell ---------------- */
// You give off a puff twice a second. Each one goes where the wind takes it, spreads and fades. That gives the three cases by itself:
// still air leaves them in a pool round you; a light wind lays them end to end in one clear trail; a strong wind takes them a long way,
// but thin and with gaps between them
const N=130,LIFE=65,EVERY=.5,R0=.02,puffs=[];let owed=0;
export const cloud=puffs,clearScent=()=>{puffs.length=0;owed=0};
export function shed(x,z,q,dt){owed+=dt;while(owed>EVERY){owed-=EVERY;if(puffs.length>=N)puffs.shift();puffs.push({x,z,q,t:0,r:R0,jx:0,jz:0})}}
// gust: extra strength just now. The ground slows the wind, so at nose height it goes at a bit over half speed
export function drift(dt,gust=0,rain=0){const u=.32*clamp(wind.v+gust*.4,0,1.2)+.004,j=(u*(.1+.55*wind.v*wind.v)+.003)*sqrt(dt)*1.6;for(const p of puffs){p.t+=dt;p.jx+=(random()-.5)*2*j-p.jx*dt*.5;p.jz+=(random()-.5)*2*j-p.jz*dt*.5;p.x+=(wind.x*u+p.jx)*dt;p.z+=(wind.z*u+p.jz)*dt;p.r+=(.006+.085*u)*dt;p.q*=exp(-dt*(1/25+rain*.08))}while(puffs[0]&&(puffs[0].t>LIFE||puffs[0].q<.01))puffs.shift()}
// how much of you is in the air at a spot
export function scentAt(x,z){let c=0;for(const p of puffs){const dx=p.x-x,dz=p.z-z,d=dx*dx+dz*dz,r=p.r*p.r;if(d<r*5)c+=p.q*exp(-d/r)/(p.r/R0)**1.5}return c}
// what a nose makes of it: 0 nothing, 1 as plain as can be. nose is 0 to 1
export const whiff=(x,z,nose)=>{if(!nose)return 0;const c=scentAt(x,z)*nose*nose;return c/(c+.07)};

/* ---------------- following it ---------------- */
// Up the wind while the smell lasts, leaning to whichever side is stronger. When it's lost, back and forth across the wind until it turns up again.
// In still air the smell doesn't point anywhere, so all that's left is to try a few ways and take the best.
// m is the animal's own memory of the trail: {lost, side, n}. Gives the next place to head for
export function track(x,z,nose,m,dt,step=.2){const k=whiff(x,z,nose),still=wind.v<.06;let gx=-wind.x,gz=-wind.z;
  if(k>.1){m.lost=0;m.n=0;m.w=0;if(still){let b=-1;const o=random()*2*PI;for(let i=0;i<6;i++){const a=o+i*PI/3,c=scentAt(x+cos(a)*.1,z+sin(a)*.1)*(.6+.8*random());if(c>b){b=c;gx=cos(a);gz=sin(a)}}step*=.6}
    else{const e=.07,l=scentAt(x-wind.z*e,z+wind.x*e),r=scentAt(x+wind.z*e,z-wind.x*e),s=(l-r)/(l+r+1e-6);gx-=wind.z*s*.9;gz+=wind.x*s*.9}}
  else{m.lost+=dt;m.w=(m.w||0)-dt;if(m.w<=0){m.side=-(m.side||(random()<.5?1:-1));m.n++;m.w=2.5+m.n*2.2}if(still){const a=random()*2*PI;gx=cos(a);gz=sin(a);step*=.5}else{gx=-wind.z*m.side-wind.x*.25;gz=wind.x*m.side-wind.z*.25}}
  const l=hypot(gx,gz)||1;return{k,x:x+gx/l*step,z:z+gz/l*step}}

/* ---------------- everything else's smell ---------------- */
// How far off something at (sx,sz) can be smelt from (x,z), next to how far it could be in still air (1): up to twice as far straight downwind, well under half as far upwind
export function carry(sx,sz,x,z){const d=hypot(x-sx,z-sz);if(d<1e-4)return 1;const c=((x-sx)*wind.x+(z-sz)*wind.z)/d,w=smooth(wind.v/.25)*(1-.3*smooth((wind.v-.5)/.5));return 1+w*(c>0?c*c*c*1.2-.6*(1-c):-.6)}
