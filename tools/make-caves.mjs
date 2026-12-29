// Finds where caves can go and writes them to cave-list.js. Run by hand: node tools/make-caves.mjs
// Only needed after changing the shape of the land in land.js or of caves in caves.js. The result is stored so that every phone has exactly the same caves.
//
// A place will do if there is walkable ground outside, a steep enough slope behind it for solid rock over the whole length, and it is dry in every tide.
import fs from 'node:fs';
const out=new URL('../cave-list.js',import.meta.url),save=L=>fs.writeFileSync(out,'// Made by tools/make-caves.mjs: [x, z, way in, seed, sort]. See caves.js\nexport const LIST=['+L.map(l=>'\n'+JSON.stringify(l)).join()+'];\n');if(!fs.existsSync(out))save([]);
const {height,fresh,coast,country,WORLD}=await import('../land.js'),{make}=await import('../caves.js'),{hypot,sin,cos,PI,min,max,round}=Math,M=1/22;
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,H=height,SAFE=.075; // the highest tide with a storm behind it stays well under this near the coast
const steep=(x,z,e=.1)=>{const gx=H(x+e,z)-H(x-e,z),gz=H(x,z+e)-H(x,z-e);return[hypot(gx,gz)/(2*e),Math.atan2(-gz,gx)]};
// how good a cave would be here, or 0 if it won't do
function judge(l){const[x,z,yaw]=l,fx=cos(yaw),fz=-sin(yaw),h0=H(x,z);if(h0<(coast(x,z)<3?SAFE:.02)||fresh(x,z)<.12||coast(x,z)<.12)return 0;
  // open ground to stand on in front, neither falling away nor rising
  let rough=0;for(let d=1;d<=6;d++)for(const o of[-1.2,0,1.2]){const px=x-fx*d*M-fz*o*M,pz=z-fz*d*M+fx*o*M,s=steep(px,pz,.6*M)[0];if(s>.62)return 0;rough=max(rough,s);if(fresh(px,pz)<.03||H(px,pz)<.01)return 0}
  const c=make(l);let cover=9,covered=-1;for(const p of c.P){const d=hypot(p.x-x,p.z-z)*22,t=(p.x-x)*fx+(p.z-z)*fz;for(const q of[-1,-.6,0,.6,1]){const X=p.x+sin(p.a)*p.w*q,Z=p.z+cos(p.a)*p.w*q,o=c.near(X,Z),up=(H(X,Z)-(q%1?c.roof(o,X,Z):q?o.f+.5*M:c.roof(o,X,Z)))*22;if(t*22>4&&up<(q%1===0&&q?1:.35))return 0;if(t*22>4)cover=min(cover,up)}
    // the mouth has to be cut into a face, not come up through the ground a long way in
    if(t*22<-.9&&[-1,-.5,0,.5,1].some(q=>{const h=H(p.x+sin(p.a)*p.w*q,p.z+cos(p.a)*p.w*q)-c.y0;return h>.9*M||h<-.95*M}))return 0;
    if(covered<0&&H(p.x,p.z)>c.y0+p.h*1.1)covered=t*22}
  if(covered<0||covered>3.9)return 0;
  return 1+min(2,cover)-rough-.25*max(0,covered)}
const got=[],far=(x,z,d)=>got.every(g=>hypot(g[0]-x,g[1]-z)>d);
function hunt(tries,place,sorts,apart,want){let n=0;const L=[];for(let i=0;i<tries;i++){let[x,z]=place();if(!far(x,z,apart))continue;const[s,a]=steep(x,z,.16);if(s<.42)continue;
    // step down to the foot of the slope
    for(let k=0;k<26&&steep(x,z,.05)[0]>.4;k++){const b=steep(x,z,.05)[1];x-=cos(b)*.02;z+=sin(b)*.02}
    for(const o of[0,.35,-.35,.7,-.7])for(const f of[0,.05,.1,.15]){const l=[+(x+cos(a+o)*f).toFixed(3),+(z-sin(a+o)*f).toFixed(3),+(a+o).toFixed(2),1+(rnd()*9999|0),sorts[rnd()*sorts.length|0]],g=judge(l);if(g)L.push([g+l[4]*.15,l])}}
  L.sort((a,b)=>b[0]-a[0]);for(const[,l]of L)if(n<want&&far(l[0],l[1],apart)){got.push(l);n++}return[n,L.length]}
console.log('first map',hunt(30000,()=>[(rnd()*2-1)*2.4,(rnd()*2-1)*2.4],[1,1,2],1.9,3));
console.log('elsewhere',hunt(+process.argv[2]||160000,()=>[(rnd()*2-1)*(WORLD-6),(rnd()*2-1)*(WORLD-6)],[0,1,1,2,2],4.6,170));
save(got);const by={};for(const g of got){const c=country(g[0],g[1]),k=Object.keys(c).reduce((a,b)=>c[b]>c[a]?b:a);by[k]=(by[k]||0)+1}console.log(got.length,by,'sorts',[0,1,2].map(s=>got.filter(g=>g[4]===s).length),got.slice(0,3));
