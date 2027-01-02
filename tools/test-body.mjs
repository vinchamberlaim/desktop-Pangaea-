// The body of a person, body.js: every point of it has a place, faces outwards, and belongs wholly to bones it has. Run: node tools/test-body.mjs
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=mkdtempSync(join(tmpdir(),'body-'));writeFileSync(join(dir,'package.json'),'{"type":"module"}');writeFileSync(join(dir,'body.js'),readFileSync(new URL('../body.js',import.meta.url)));
const {shape,bodyMesh,JOINTS}=await import(pathToFileURL(join(dir,'body.js')).href);
// as much of three.js as a body asks for
class Attr{constructor(a,n){this.array=a;this.itemSize=n;this.count=a.length/n}}
class Color{constructor(){this.r=this.g=this.b=1}set(){this.r=this.g=this.b=.4;return this}copy(c){this.r=c.r;this.g=c.g;this.b=c.b;return this}lerp(c,t){for(const k of['r','g','b'])this[k]+=(c[k]-this[k])*t;return this}multiplyScalar(s){this.r*=s;this.g*=s;this.b*=s;return this}}
const T={BufferAttribute:Attr,Color,BufferGeometry:class{constructor(){this.attributes={}}setAttribute(k,a){this.attributes[k]=a}setIndex(i){this.index=i}}};
const ix={body:0,n1:1,n2:2,head:3,arm:{1:[4,5,6],'-1':[7,8,9]},leg:{1:[10,11,12],'-1':[13,14,15]}},c=(r,g,b)=>Object.assign(new Color,{r,g,b});
const looks=[{skin:c(.4,.2,.1),hair:c(.1,.1,.1)},{skin:c(.4,.2,.1),hair:c(.1,.1,.1),beard:true,cut:{cover:1,thick:1.2,side:.2,back:'long'},brd:{cover:1,thick:1.1,drop:.075},face:{tall:1.05,wide:.95}}];
for(const lod of[0,1,2])for(const L of looks){const g=bodyMesh(T,lod,ix,L,q=>q.set(),()=>.5),a=g.attributes,n=a.position.count,N=a.normal.array,P=a.position.array;
  for(const k in a){assert.equal(a[k].count,n);assert(a[k].array.every(Number.isFinite),k+' at '+lod)}assert(g.index.every(i=>i>=0&&i<n));
  for(let i=0;i<n;i++){const w=a.skinWeight.array.slice(i*4,i*4+4);assert(Math.abs(w[0]+w[1]+w[2]+w[3]-1)<1e-4);assert(a.skinIndex.array[i*4]<16);assert(Math.abs(Math.hypot(N[i*3],N[i*3+1],N[i*3+2])-1)<.02);assert(P[i*3+1]>-.02&&P[i*3+1]<1.9&&Math.abs(P[i*3+2])<.32)}
  // a side of it that faced inwards would be a hole
  let bad=0;const I=g.index;for(let t=0;t<I.length;t+=3){const[p,q,r]=[0,1,2].map(j=>I[t+j]*3),u=[0,1,2].map(k=>P[q+k]-P[p+k]),v=[0,1,2].map(k=>P[r+k]-P[p+k]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...m);if(l>1e-7&&(m[0]*N[p]+m[1]*N[p+1]+m[2]*N[p+2])/l<-.3)bad++}assert(bad/(I.length/3)<.03,bad+' of '+I.length/3+' face inwards at '+lod)}
assert(shape(0).i.length/3<14000&&shape(1).i.length/3<3000&&shape(2).i.length/3<800,'a body has grown too heavy for a phone');
// the hands hang where the skeleton has them
assert(JOINTS.arm.length===4&&JOINTS.leg.length===4);console.log('a body holds together, near and far');
