// The shape of the land: how high the ground is, where the water lies and what sort of country it is, anywhere in the world.
// It is all worked out from fixed numbers, so every phone gets exactly the same world and none of it has to be sent or stored.
// Nothing in here draws anything or keeps anything that changes. It also runs in the background, in land-worker.js.
//
// 1 unit is 22 m. x runs west to east and z runs north to south, so north is -z. (0, 0) is the middle of the first map,
// the one the game had before the world grew. That land is still here, unchanged, as a headland on the coast of the Tethys.
// The country follows what is thought of the Late Triassic: monsoon rain off the Tethys to the east, wetter to the north, dry to the south,
// and a rain shadow behind the mountains. How far apart things are is not real: a few kilometres stand for a continent.
import {RIVERS,LAKES} from './map.js?v=1919300000';
const {hypot,min,max,abs,sqrt,floor,exp,sin,round}=Math;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};

export const WORLD=114;           // half the width of the world: about 5 km from side to side
export const HALF=3.1,N=820;      // the piece of ground a phone holds at once, 136 m across, and how many spots are measured along each side of it
export const STEP=2*HALF/(N-1);   // 17 cm
export const TC=41,TILES=N/TC,TILE=TC*STEP,PERIOD=N*STEP; // it comes in tiles of 41 spots, 20 along each side
export const VM=500,VC=VM/TILES;  // the same for the picture of where small plants grow

const LAT=new Float32Array(65536);{let s=7;for(let i=0;i<65536;i++){s=(s*16807)%2147483647;LAT[i]=s/2147483647}}
export function noise(x,y){const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j),g=(a,b)=>LAT[((b&255)<<8)|(a&255)];return lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),v)}
export const fbm=(x,y,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*noise(x,y);t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return s/t};
export {LAT};
const HX={fbm,noise,smooth,lerp,clamp};

/* ---------------- the first map ---------------- */
export const REG={U:{n:'Chinle country',at:[-1.25,.3],s:'the red river plains of what is now Arizona and New Mexico'},G:{n:'Keuper floodplain',at:[1.05,-1.3],s:'the wet lowlands of what is now Germany, Britain and Greenland'},A:{n:'Los Colorados',at:[-.85,1.55],s:'the red beds of what is now Argentina and Brazil'},S:{n:'Elliot badlands',at:[1.15,1.3],s:'the dry south of what is now South Africa'},W:{n:'Tethys lagoon',at:[2.25,-.15],s:'the warm sea that later became the Alps'}};
const RIV=[[[-.2,-.3],[-.7,.05],[-1.25,.3],[-1.8,.2],[-3.1,.5]],[[.1,-.4],[.6,-.95],[1.05,-1.3],[1.4,-1.9],[1.7,-3.1]],[[-.3,.3],[-.7,1],[-.85,1.55],[-1.2,2.1],[-1.3,3.1]],[[.2,.2],[.8,.75],[1.15,1.3],[1.9,1.6],[3.1,2.2]]],LAK=[[-1.25,.3,.33],[1.05,-1.3,.3],[-.85,1.55,.26],[1.15,1.3,.27],[-1.5,-1.35,.2],[.1,-1.9,.17]];
const first=(x,z)=>min(2.62-hypot(x,z*.98),hypot(x-2.35,z+.15)-.72)+(fbm(x*1.1+5,z*1.1,4)-.5)*.95;
// 0 on the first map, 1 well away from it
export const beyond=(x,z)=>smooth((hypot(x,z)-2.75)/1.6);

/* ---------------- the big shape of it ---------------- */
// how far inland you are, in units. Under 0 is sea
export function mainland(x,z){const a=abs(z),r=hypot(x,z),far=smooth((r-4)/26);
  const shore=-1.6-1.8*smooth((a-1)/2.4)+(z<0?70:74)*smooth((a-7)/66);
  return min((shore-x)*.8+(fbm(x*.055+31,z*.055+7,4)-.5)*30*far+(fbm(x*1.1+5,z*1.1,4)-.5)*.95,WORLD-7-max(abs(x),abs(z))+(fbm(x*.07+3,z*.07+60,3)-.5)*12)}
export const coast=(x,z)=>max(first(x,z),mainland(x,z));
// the high ground: a long range down the west, a lower one in the north-east, and a dry plateau in the south
const RANGE=z=>-60+11*sin(z*.034+.6)+5*sin(z*.081+2);
export function uplift(x,z){const r=hypot(x,z);if(r<4)return 0;const m=(x-RANGE(z))/19,e=hypot((x-16)/20,(z+72)/13),t=clamp(1.12-(abs(z)/104)**3),u=7.6*exp(-m*m)*t+4.2*exp(-e*e)+1.5*smooth((z-38)/22)*smooth((30-x)/22);
  const ridge=1-abs(2*fbm(x*.13+9,z*.13+2,4)-1),roll=fbm(x*.21+50,z*.21,3);
  return(u*(.35+.95*ridge*ridge)+1.1*max(0,roll-.42)*(1+u*.3))*smooth((r-4)/9)}
// 0 is parched, 1 is soaking
export const rainy=(x,z)=>clamp(.52-.0036*z+(fbm(x*.045+80,z*.045+11,3)-.5)*1.15-.34*smooth((RANGE(z)-x+4)/14)+.1*smooth((x-RANGE(z))/16)*smooth((26-(x-RANGE(z)))/14));

/* ---------------- fresh water ---------------- */
// pieces of river as [x, z, half its width, x, z, half its width], sorted into squares so that only nearby ones are ever looked at
// Each piece also knows which river it is part of and how far down that river it starts. Both lists run from the source to the mouth
const SEG=[];{let n=0,far=0;const add=(...s)=>{SEG.push([...s,n,far]);far+=hypot(s[3]-s[0],s[4]-s[1])};for(const r of RIV){for(let i=0;i<r.length-1;i++)add(...r[i],.075,...r[i+1],.075);n++;far=0}for(const r of RIVERS){for(let i=0;i+5<r.length;i+=3)add(r[i]/100,r[i+1]/100,r[i+2]/1000,r[i+3]/100,r[i+4]/100,r[i+5]/1000);n++;far=0}}
const POOL=[...LAK,...LAKES.map(l=>[l[0]/100,l[1]/100,l[2]/100])];
const toSeg=(px,pz,s)=>{const dx=s[3]-s[0],dz=s[4]-s[1],t=clamp(((px-s[0])*dx+(pz-s[1])*dz)/(dx*dx+dz*dz));return hypot(px-s[0]-dx*t,pz-s[1]-dz*t)-s[2]-(s[5]-s[2])*t};
const BOX=2,BR=BOX*Math.SQRT1_2+.45,NEAR=new Map;
function close(x,z){const i=floor(x/BOX),j=floor(z/BOX),k=i*4096+j;let L=NEAR.get(k);if(L)return L;const cx=(i+.5)*BOX,cz=(j+.5)*BOX,D=SEG.map(s=>toSeg(cx,cz,s)),E=POOL.map(l=>hypot(cx-l[0],cz-l[1])-l[2]),m=min(Math.min(...D),Math.min(...E))+2*BR;L=[SEG.filter((_,i)=>D[i]<m),POOL.filter((_,i)=>E[i]<m)];NEAR.set(k,L);return L}
// distance to the nearest river or lake. Under 0 is in it
export function fresh(x,z){const wx=x+(noise(x*3+4,z*3)-.5)*.3,wz=z+(noise(x*3,z*3+8)-.5)*.3,[S,P]=close(x,z);let d=99;for(const s of S)d=min(d,toSeg(wx,wz,s));for(const l of P)d=min(d,hypot(wx-l[0],wz-l[1])-l[2]);
  return d<.2?d+(fbm(x*10+3,z*10,3)-.5)*.075*smooth((.2-d)/.1):d}
// Which fresh water a place is in or beside: r is the river and s how far down it, l the lake, -1 for neither. within is how far from the edge still counts
export function stream(x,z,within=.1){const wx=x+(noise(x*3+4,z*3)-.5)*.3,wz=z+(noise(x*3,z*3+8)-.5)*.3,o={r:-1,s:0,l:-1};let b=within;for(const s of close(x,z)[0]){const d=toSeg(wx,wz,s);if(d<b){b=d;const dx=s[3]-s[0],dz=s[4]-s[1],L=hypot(dx,dz);o.r=s[6];o.s=s[7]+clamp(((wx-s[0])*dx+(wz-s[1])*dz)/(L*L))*L}}b=within;for(const l of close(x,z)[1]){const d=hypot(wx-l[0],wz-l[1])-l[2];if(d<b){b=d;o.l=POOL.indexOf(l)}}return o}
const isLake=(x,z)=>{for(const l of close(x,z)[1])if(hypot(x-l[0],z-l[1])<l[2]+.2)return true;return false};

/* ---------------- how high the ground is ---------------- */
// Rivers run at the level of the sea, so high ground is cut by valleys: it can only climb so fast away from the water
const climb=(u,fr)=>{const v=.42*max(0,fr-.25);return u*v/(u+v+1e-6)};
export function height(x,z,fr=fresh(x,z),d=coast(x,z)){
  if(d<0)return -.006-.4*smooth(-d/.75)**1.3-.02*fbm(x*5,z*5,3);
  let h=.012+.17*fbm(x*1.2+3,z*1.2,3)**1.6+.05*fbm(x*3.7,z*3.7,3)+.014*fbm(x*13,z*13,3);const near=hypot(x,z);
  if(near<4.5){const ridge=1-abs(2*fbm(x*2.6+2,z*2.6,4)-1),pk=exp(-((hypot(x+.42,z+.38)/.52)**2))+.75*exp(-((hypot(x-.35,z-.05)/.42)**2))+.6*exp(-((hypot(x+1.55,z+.75)/.34)**2));h+=pk*(.12+.62*ridge**2.6)+.05*pk*fbm(x*14,z*14,3)}
  if(near>4){const u=climb(uplift(x,z)*smooth(d/5),fr);if(u>.001){const crag=1-abs(2*fbm(x*.9+2,z*.9+5,4)-1);h+=u*(.92+.1*crag*crag)+.12*smooth(u/2)*crag**3}}
  h*=smooth(d/.3)*.9+.1*smooth(d/.04);h=lerp(.007+.014*fbm(x*7,z*7,3),h,smooth(fr/.42));return lerp(-.03-.042*fbm(x*6,z*6,2),h,smooth((fr+.03)/.055))}
// where trees stop. The first map's small hills keep the low tree line they had
export const treeline=(x,z)=>lerp(.42,1.65+1*fbm(x*.4+7,z*.4+3,3),beyond(x,z));

/* ---------------- what sort of country it is ----------------
   Shares that add up to 1. They shade into each other: there are no borders anywhere.
   wetland: river banks, swamp and lake edges. fern: open country of ferns and low plants; there was no grass yet. forest: conifers and their kin.
   dry: scrub and badlands. upland: wooded hills. alpine: bare rock above the trees. coast: beach and tidal flat. river, lake, sea: water */
export const KINDS=['wetland','fern','forest','dry','upland','alpine','coast','river','lake','sea'];
export function country(x,z,fr=fresh(x,z),d=coast(x,z)){
  const c={wetland:0,fern:0,forest:0,dry:0,upland:0,alpine:0,coast:0,river:0,lake:0,sea:0};if(d<0){c.sea=smooth(-d/.12);c.coast=1-c.sea;return c}
  let left=1;const take=(k,s)=>{s=clamp(s)*left;c[k]+=s;left-=s},m=rainy(x,z),u=climb(uplift(x,z)*smooth(d/5),fr)*beyond(x,z);
  take(isLake(x,z)?'lake':'river',smooth((.04-fr)/.08));take('coast',1-smooth((d-.15)/.8));take('wetland',(1-smooth((fr-.08)/(.25+1.1*m*m)))*(.45+.55*m));
  take('alpine',smooth((u-1.55)/.8));take('upland',smooth((u-.45)/.9));take('dry',1-smooth((m-.3)/.17));take('forest',smooth((m-.58+1.3*(fbm(x*.13+20,z*.13+44,3)-.5))/.2));c.fern+=left;return c}
const ROCKS=4; // how many places in a tile are tried for a rock under the water
export const NAMED=[['alpine','High rock','bare mountain, above the last of the trees'],['upland','Wooded hills','the foothills of the mountains'],['coast','Tethys shore','the edge of the warm sea to the east'],['wetland','River swamp','wet ground along a river or a lake'],['dry','Red badlands','dry country, a long way from the rain'],['forest','Conifer forest','tall woods of conifers and their kin'],['fern','Fern plains','open country of ferns and low plants, long before there was any grass'],['lake','Lake','still, fresh water'],['river','River','running water'],['sea','Tethys sea','the warm sea that later became the Alps']];
// the name to put to a place: the first map's own places near there, and the sort of country elsewhere
export function region(x,z){let b='U',d=9e9;for(const k in REG){const q=hypot(x-REG[k].at[0],z-REG[k].at[1]);if(q<d){d=q;b=k}}return first(x,z)<-.05&&coast(x,z)<-.05?'W':b}
export function place(x,z){if(hypot(x,z)<3.2)return REG[region(x,z)];const c=country(x,z);let b=NAMED[0];for(const n of NAMED)if(c[n[0]]>c[b[0]])b=n;return{n:b[1],s:b[2],at:[x,z]}}

/* ---------------- what grows ---------------- */
// how thick the trees stand, 0 to 1
export function wood(x,z,c,k=beyond(x,z)){const old=smooth((fbm(x*2.1+40,z*2.1,3)-.44)*7);if(k<=0)return old;c??=country(x,z);return lerp(old,clamp(c.forest*(.5+.7*old)+c.upland*(.15+.7*old)+c.wetland*.75*old+c.fern*.16*old*old+c.dry*.1*old+c.coast*.3*old),k)}
// how green the ground is where the water makes no difference, on the scale the first map's regions were given
const GREEN={U:.22,G:.45,A:.22,S:.02,W:.22};
const lushness=(x,z,c,k)=>{const old=k<1?GREEN[region(x,z)]:0;return k<=0?old:lerp(old,.5*c.wetland+.42*c.forest+.36*c.fern+.2*c.upland-.35*c.alpine-.12*c.dry+.12*c.coast,k)};

/* ---------------- one tile, ready to use ---------------- */
// sRGB hex to the linear numbers the lighting works in
const col=h=>{const v=parseInt(h.slice(1),16),f=c=>{c/=255;return c<.04045?c*.0773993808:(c*.9478672986+.0521327014)**2.4};return{r:f(v>>16),g:f(v>>8&255),b:f(v&255)}};
const mix=(c,o,t)=>{c.r+=(o.r-c.r)*t;c.g+=(o.g-c.g)*t;c.b+=(o.b-c.b)*t},K={mud:'#54452f',sand:'#b39b70',moss:'#5d6234',litter:'#5c4630',rock:'#7d7266',deep:'#3d4636',sea:'#a89c78',gravel:'#8b857a'};for(const k in K)K[k]=col(K[k]);
const T2={U:['#9a5a3a','#7c4630'],A:['#a0643e','#7f4a33'],S:['#a88a62','#86694a'],G:['#7c6c4a','#5f5439'],W:['#a08c66','#7d6c4e'],wetland:['#6f6446','#544c36'],fern:['#8d6a45','#6f5638'],forest:['#6f5a3e','#57462f'],dry:['#a8623c','#86503a'],upland:['#86705a','#6a5a48'],alpine:['#8b8379','#6d675f'],coast:['#a08c66','#7d6c4e']};for(const k in T2)T2[k]=T2[k].map(col);
const f16=(()=>{const f=new Float32Array(1),u=new Uint32Array(f.buffer);return v=>{f[0]=v;const b=u[0],s=b>>>16&0x8000,e=(b>>>23&255)-112,m=b&0x7fffff;if(e<=0){if(e<-10)return s;const q=(m|0x800000)>>>(1-e);return s|(q+0x1000>>>13)}return s|((e<<10|m>>>13)+(m>>>12&1))}})();
const hash=(a,b,s)=>{let h=Math.imul(a+7919,374761393)^Math.imul(b+104729,668265263)^Math.imul(s,2246822519);h=Math.imul(h^h>>>13,1274126177);return(h^h>>>16)>>>0};
const lies=(x,z,d)=>1-smooth((d-.18)/.32);
export {f16};

// a and b say which tile: number 0 starts at -3.1, where the first map did. beach is the height only the biggest tides pass
export function tile(a,b,beach){
  const W=TC+1,x0=a*TC,z0=b*TC,X=i=>(x0+i)*STEP-HALF,Z=j=>(z0+j)*STEP-HALF,H=new Float32Array(W*W),F=new Float32Array(W*W),Q=new Float32Array(W*W); // one extra row and column in front, to measure the slope from
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=X(i-1),z=Z(j-1),k=j*W+i;F[k]=fresh(x,z);Q[k]=coast(x,z);H[k]=height(x,z,F[k],Q[k])}
  const n=TC*TC,h_=new Float32Array(n),fr_=new Float32Array(n),co=new Float32Array(n),tm=new Float32Array(n),tm8=new Uint8Array(n),half=new Uint16Array(n*2),cd=new Uint8Array(n*4),c={r:0,g:0,b:0};
  // the sort of country changes slowly, so it is measured at the corners and shaded in between
  const CT=[0,1].map(v=>[0,1].map(u=>country(X(u*TC),Z(v*TC)))),blend=(i,j)=>{const u=i/TC,v=j/TC,o={};for(const k of KINDS)o[k]=lerp(lerp(CT[0][0][k],CT[0][1][k],u),lerp(CT[1][0][k],CT[1][1][k],u),v);return o};
  for(let j=0;j<TC;j++)for(let i=0;i<TC;i++){const q=(j+1)*W+i+1,k=j*TC+i,x=X(i),z=Z(j),h=H[q],fr=F[q],d=Q[q],t=lies(x,z,d);h_[k]=h;fr_[k]=fr;co[k]=d;tm[k]=t;tm8[k]=t*255;
    const f=fbm(x*9,z*9,4),f2=fbm(x*2.2+30,z*2.2,3),sl=hypot(h-H[q-1],h-H[q-W])/STEP,far=beyond(x,z),ct=far>0?blend(i,j):null,tl=treeline(x,z);
    let w=0;c.r=c.g=c.b=0;const g=smooth((f-.35)*3.5),add=(s,e)=>{w+=e;for(const p in c)c[p]+=lerp(s[0][p],s[1][p],g)*e};if(far<1)for(const r in REG){const u=x-REG[r].at[0],v=z-REG[r].at[1];add(T2[r],(exp(-(u*u+v*v)*2.2)+1e-5)*(1-far))}if(far>0)for(const r of KINDS)if(T2[r])add(T2[r],(ct[r]+.001)*far);for(const p in c)c[p]/=w;
    const green=smooth(1-fr/.34)*(.5+f2)+.35*exp(-((x-1.05)**2+(z+1.3)**2))+(far>0?far*(.3*ct.fern+.25*ct.forest+.2*ct.wetland+.12*ct.upland):0);if(h>0){mix(c,K.moss,clamp(smooth((green-.3+(f-.5)*.9)*1.8)*.75));mix(c,K.litter,smooth((f2-.5)*4)*.45)}
    const lit=h>.004?clamp(wood(x,z,ct,far)*(max(smooth(1-fr/.5)*1.1,far>0?far*(ct.forest+.6*ct.upland):0)+.12)*(.55+1.1*f)*(1-smooth((sl-.35)/.3))*(1-smooth((h-tl+.02)/.08))):0;mix(c,K.litter,lit*.6);mix(c,K.rock,smooth((sl-.45)/.35)*.8*smooth((fr-.015)/.07));
    if(far>0)mix(c,K.rock,.7*far*smooth((h-tl+.2)/.5));
    const inland=d>.06;if(h<.012)mix(c,inland?K.mud:K.sand,smooth((.012-h)/.012)*.85);if(h<-.01){mix(c,inland?K.deep:K.sea,.7);/* stones on the bed of a river, seen best where it is shallow */if(inland&&h>-.07&&fr<.03&&!isLake(x,z))mix(c,K.gravel,(.35+.5*f)*(1-smooth((-h-.03)/.04)))}{const e=beach*t;if(h>=0&&e>.002)mix(c,K.sand,(1-smooth((h-e*.8)/(e*.5)))*.75)}
    const v=.86+.28*f,wet=clamp(1-(h-.001)/.014)*(1-t);cd[k*4]=sqrt(clamp(c.r*v))*255;cd[k*4+1]=sqrt(clamp(c.g*v))*255;cd[k*4+2]=sqrt(clamp(c.b*v))*255;cd[k*4+3]=wet*255;half[k*2]=f16(h);half[k*2+1]=f16(lit)}
  // heights between the spots, and slopes, inside this tile
  const at=(A,x,z)=>{const u=clamp((x+HALF)/STEP-x0+1,0,TC-.001),v=clamp((z+HALF)/STEP-z0+1,0,TC-.001),i=u|0,j=v|0,k=j*W+i,p=u-i,q=v-j;return lerp(lerp(A[k],A[k+1],p),lerp(A[k+W],A[k+W+1],p),q)},ht=(x,z)=>at(H,x,z),slope=(x,z)=>hypot(ht(x+.008,z)-ht(x-.008,z),ht(x,z+.008)-ht(x,z-.008))/.016;
  // small ferns, moss and horsetail shoots
  const veg=new Uint8Array(VC*VC*4);for(let j=0;j<VC;j++)for(let i=0;i<VC;i++){const x=X((i+.5)/VC*TC),z=Z((j+.5)/VC*TC),h=ht(x,z),d=at(Q,x,z),t=lies(x,z,d);if(h<-.012||t>.02&&h<beach*t||d<.05)continue;const far=beyond(x,z),ct=far>0?blend((i+.5)/VC*TC,(j+.5)/VC*TC):null,fr=at(F,x,z),sl=slope(x,z),n1=fbm(x*3+9,z*3,3),n2=fbm(x*11+3,z*11,2),wd=wood(x,z,ct,far),lush=smooth(1-fr/.6)*.75+lushness(x,z,ct,far)+(n1-.5)*1.1,q=(j*VC+i)*4,hi=1-smooth((h-treeline(x,z)-.02)/.1)*(1-.12*far),deep=far>0?far*ct.wetland:0;
    veg[q]=255*clamp((lush*1.3+(n2-.5)*.8+.02)*(1-smooth((sl-.6)/.3))*hi)*(h>.004?1:0);veg[q+1]=255*clamp((lush*.75+wd*.45+smooth(1-fr/.12)*.5+(n2-.5)*1.3-.3)*(1-smooth((sl-.5)/.35))*hi)*(h>.0025?1:0);veg[q+2]=255*clamp(smooth(1-fr/.13)*(.55+n1*.7)+(lush-.75)*.35+(n2-.5)*.8+deep*.25)*(sl<.6?1:0)*(h>-.009?1:0);veg[q+3]=255}
  // bigger plants. Each tile has its own run of chance numbers, so a tree is always in the same place
  const plants={},trees=[];let s=hash(a,b,3)%2147483646+1;const r=()=>(s=(s*16807)%2147483647)/2147483647,TW=TILE;for(let i=0;i<4;i++)r();
  for(let k=0;k<258;k++){const u=r(),v=r(),x=X(0)+u*TW,z=Z(0)+v*TW,q=r(),h=ht(x,z);if(h<.0035||slope(x,z)>.7)continue;const d=at(Q,x,z),t=lies(x,z,d),wet=t>=.02&&h<beach*t,fr=at(F,x,z),far=beyond(x,z),ct=far>0?blend(u*TC,v*TC):null,g=far>0&&hash(k,a^b,9)%1000<far*1000?null:region(x,z),lush=smooth(1-fr/.5)*.8+lushness(x,z,ct,far)*.7+(fbm(x*3+9,z*3,3)-.5)*1.1,tl=treeline(x,z),high=smooth((h-tl+.7)/.7)*far;
    const put=(t,sz)=>{if(!wet||t==='rock'||t==='log')(plants[t]??=[]).push([x,h,z,sz,r()*6.3,1])},wd=wood(x,z,ct,far),thick=far>0?lerp(lush,max(lush,.75*ct.forest+.5*ct.upland),far):lush;
    if(q<.07*thick*wd&&fr>.02&&h<tl){if(wet||min(u,v,1-u,1-v)<.045||trees.some(t=>hypot(t.x-x,t.z-z)<.036))continue;const dryish=g?g==='S':r()<ct.dry+.3*ct.fern,green=g?g==='G':r()<ct.wetland+.4*ct.forest,sz=(.17+r()**1.7*.33)*(1-.68*high),t1=green?(r()<.45?'ginkgo':'conifer'):dryish?(r()<.5?'ginkgo':'conifer'):'conifer',t2=t1==='conifer'&&sz>.24&&fbm(x*1.7+70,z*1.7,2)>.47?'araucaria':t1,snag=r()<.045+.2*high&&sz>.1;put(snag?'snag':t2,sz);trees.push([x,z,h,snag?sz*.55:sz,sz*.03,snag?'snag':t2]);continue}
    if(wd>.6&&q>.962&&q<.968&&lush>.3&&h<tl)put('conifer',.03+r()*.06);else if(wd>.5&&q>.952&&q<.962&&lush>.2&&h<tl)put('log',.03+r()*.07);else if(q<.03*(lush+.2)&&h<tl)put('cycad',.055+r()*.06);else if(q<.045*lush&&fr<.35)put('treefern',.1+r()*.11);else if(q<.55*lush*(1-.7*high))put('fern',.016+r()*.026);else if(q<.62*lush&&fr<.09)put('horsetail',.035+r()*.05);else if(q>.985-.03*high)put('rock',.008+r()**4*.07);else if(q>.983&&lush>.2&&h<tl)put('log',.12+r()*.22)}
  for(let k=0;k<32;k++){const x=X(0)+r()*TW,z=Z(0)+r()*TW,h=ht(x,z),d=at(Q,x,z),t=lies(x,z,d);if(h>-.012&&h<.006&&at(F,x,z)<.06&&d>.05&&!(t>=.02&&h<beach*t)&&fbm(x*6,z*6,2)>.45)(plants.horsetail??=[]).push([x,h,z,.05+r()*.05,r()*6.3,1])}
  // rocks under the shallows, which a fishing line can go round. Their chance numbers are their own too, so that nothing else moves
  for(let k=0;k<ROCKS;k++){const n=i=>hash(a*97+k,b,20+i)%9973/9973,x=X(0)+n(0)*TW,z=Z(0)+n(1)*TW,h=ht(x,z);if(h<-.02&&h>-.075&&slope(x,z)<.7)(plants.rock??=[]).push([x,h,z,.045+.05*n(2),n(3)*6.3,1])}
  return{a,b,h:h_,fr:fr_,co,tm,tm8,half,cd,veg,plants,trees}}
// every tree has a number of its own, the same on every phone, and the number says which tile it stands in
export const treeId=(a,b,i)=>((a+1024)*2048+b+1024)*64+i,treeAt=id=>{const t=Math.floor(id/64);return[(Math.floor(t/2048)-1024+.5)*TILE-HALF,(t%2048-1024+.5)*TILE-HALF]};
// the kinds of country worth going to see, and the nearest good stretch of one to (x,z) that isn't where you already are
export const WILDS=['fern','forest','dry','wetland','upland','alpine'];
export function nearest(k,x,z){let g=[0,0],bs=-1;for(let n=1;n<2600;n++){const a=n*2.39996,d=3+2*Math.sqrt(n),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(abs(X)>WORLD-8||abs(Z)>WORLD-8||coast(X,Z)<1)continue;const v=country(X,Z)[k]-d*.002;if(v>bs){bs=v;g=[X,Z]}if(v>.86-d*.002&&v>bs-.02&&bs>.8)break}return g}
