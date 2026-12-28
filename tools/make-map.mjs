// Works out where the big rivers and lakes run, from the shape of the high ground, and writes them to map.js. Run by hand: node tools/make-map.mjs
// Only needed after changing the big shape of the land in land.js. The result is stored so that every phone has exactly the same rivers.
import fs from 'node:fs';
const out=new URL('../map.js',import.meta.url);if(!fs.existsSync(out))fs.writeFileSync(out,'export const RIVERS=[],LAKES=[];\n');
const {uplift,coast,mainland,rainy,fbm,WORLD}=await import('../land.js'),{hypot,min,max,floor,sqrt,round}=Math;
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const C=2,H=WORLD+2,N=2*H/C,NN=N*N,co=i=>-H+(i+.5)*C,px=new Float64Array(NN),pz=px.slice(),e=px.slice(),acc=px.slice(),to=new Int32Array(NN).fill(-1),done=new Uint8Array(NN),sea=new Uint8Array(NN);
for(let k=0;k<NN;k++){const x=co(k%N)+(rnd()-.5)*1.3,z=co(k/N|0)+(rnd()-.5)*1.3;px[k]=x;pz[k]=z;const d=mainland(x,z);sea[k]=d<0?1:0;e[k]=round((uplift(x,z)+.02*min(d,40)+1.2*fbm(x*.07+4,z*.07,3))*1e6)/1e6;acc[k]=.35+1.3*rainy(x,z)}
const blocked=k=>hypot(px[k],pz[k])<5.2; // the first map has rivers of its own
// flood in from the sea, lowest first: every spot drains to the one it was reached from
const Q=[],push=(k,h)=>{Q.push([h,k]);let i=Q.length-1;while(i){const p=i-1>>1;if(Q[p][0]<=Q[i][0])break;[Q[p],Q[i]]=[Q[i],Q[p]];i=p}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){let a=2*i+1;if(a>=Q.length)break;if(a+1<Q.length&&Q[a+1][0]<Q[a][0])a++;if(Q[a][0]>=Q[i][0])break;[Q[a],Q[i]]=[Q[i],Q[a]];i=a}}return r};
const near=k=>{const i=k%N,j=k/N|0,L=[];for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)if((u||v)&&i+u>=0&&j+v>=0&&i+u<N&&j+v<N)L.push((j+v)*N+i+u);return L};
for(let k=0;k<NN;k++)if(sea[k]&&!blocked(k)){done[k]=1;push(k,-1)}
const order=[],pit=new Uint8Array(NN);while(Q.length){const[h,k]=pop();order.push(k);for(const q of near(k))if(!done[q]&&!blocked(q)){done[q]=1;to[q]=k;if(e[q]<h-.03)pit[q]=1;push(q,max(h,e[q]))}}
for(const k of order.reverse())if(to[k]>=0&&!sea[k])acc[to[k]]+=acc[k];
const BIG=17,isR=k=>!sea[k]&&acc[k]>=BIG&&to[k]>=0,wide=k=>min(.42,.035+.0125*sqrt(acc[k])),heads=[];const fed=new Uint8Array(NN);for(let k=0;k<NN;k++)if(isR(k))fed[to[k]]=1;for(let k=0;k<NN;k++)if(isR(k)&&!fed[k])heads.push(k);
heads.sort((a,b)=>acc[b]-acc[a]);const used=new Uint8Array(NN),R=[];
for(const h of heads){const L=[];let k=h;for(;;){L.push([px[k],pz[k],wide(k)]);if(sea[k]||used[k]||to[k]<0)break;used[k]=1;k=to[k]}if(L.length>2)R.push(L)}
// the first map's western river carries on inland to join the nearest big one
{let b=null,bd=99;for(const L of R)for(const p of L){const d=hypot(p[0]+3.1,p[1]-.5);if(p[0]<-4.5&&d<bd){bd=d;b=p}}if(b)R.push([[-3.1,.5,.075],[(-3.1+b[0])/2,(.5+b[1])/2+.7,.08],[b[0],b[1],.09]])}
// round the corners off, and let the middle of each piece wander
const chaikin=L=>{const o=[L[0]];for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],m=(t)=>a.map((v,n)=>v+(b[n]-v)*t);o.push(m(.25),m(.75))}o.push(L.at(-1));return o};
const RIV=R.map(L=>chaikin(L).map((p,i,A)=>i&&i<A.length-1?[p[0]+(fbm(p[0]*.8,p[1]*.8+9,2)-.5)*1.5,p[1]+(fbm(p[0]*.8+30,p[1]*.8,2)-.5)*1.5,p[2]]:p));
// lakes: where the flood had to fill a hollow, and here and there along a big river
const LAKES=[];const cand=[];for(let k=0;k<NN;k++)if(isR(k)&&e[k]<2.4)cand.push([k,(pit[k]?1:0)+rnd()+.004*acc[k]]);cand.sort((a,b)=>b[1]-a[1]);
for(const[k]of cand){if(LAKES.length>=70)break;const r=.35+1.9*rnd()**2.2;if(hypot(px[k],pz[k])<7||mainland(px[k],pz[k])<r+1.5||LAKES.some(l=>hypot(l[0]-px[k],l[1]-pz[k])<9+l[2]+r))continue;LAKES.push([px[k],pz[k],r])}
const q=RIV.map(L=>L.flatMap(p=>[round(p[0]*100),round(p[1]*100),round(p[2]*1000)]));
fs.writeFileSync(out,'// Made by tools/make-map.mjs: rivers as x, z and half width, over and over, in hundredths and thousandths of a unit, and lakes as [x, z, radius] in hundredths\nexport const RIVERS=['+q.map(L=>'\n['+L+']').join()+'];\nexport const LAKES='+JSON.stringify(LAKES.map(l=>l.map(v=>round(v*100))))+';\n');
let land=0;for(let k=0;k<NN;k++)land+=!sea[k];console.log('rivers',RIV.length,'pieces',RIV.reduce((n,L)=>n+L.length-1,0),'lakes',LAKES.length,'land',(land/NN).toFixed(2),'bytes',fs.statSync(out).size);
