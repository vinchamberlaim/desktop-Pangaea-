// Run with: node tools/test-route.mjs
// He finds his own way: round a wall, through the doorway, round a fire and water, after something that moves, and as near as he can where there is no way
import assert from 'node:assert/strict';
import {routes,ROUTE,skirt} from '../route.js';
const M=1/22,{hypot}=Math;
// walls: [x0,z0,x1,z1] along x or z, in metres. pools: [x,z,r]
function world({walls=[],pools=[],round=[],ghosts=[]}={}){const cross=(ax,az,bx,bz,r=0)=>walls.some(([x0,z0,x1,z1])=>{const off=(x,z)=>hypot(x-Math.max(x0,Math.min(x1,x)),z-Math.max(z0,Math.min(z1,z)));if(off(bx,bz)<r&&off(bx,bz)<off(ax,az))return true;
    return x0===x1?(ax-x0)*(bx-x0)<0&&(az+bz)/2>z0&&(az+bz)/2<z1:(az-z0)*(bz-z0)<0&&(ax+bx)/2>x0&&(ax+bx)/2<x1});
  const foot=(ax,az,bx,bz)=>{foot.y=0;[ax,az,bx,bz]=[ax,az,bx,bz].map(v=>v/M);return cross(ax,az,bx,bz,.27)||pools.some(p=>hypot(bx-p[0],bz-p[1])<p[2])?0:cross(ax,az,bx,bz,.42)?2:1};
  const G={foot,wall:(...a)=>cross(...a.slice(0,4).map(v=>v/M)),round:()=>round.map(o=>({...o,x:o.x*M,z:o.z*M}))},R=routes(G),e={x:0,z:0,y:0};
  const go=(o,secs=60,move)=>{const t={x:o.x*M,z:o.z*M},W=R.walker();W.go(t);let way=0,r={},near=99,most=0;for(let s=0;s<secs;s+=.05){move?.(t,s);r=W.tick(.05,e,1.7);if(W.plan)most=Math.max(most,W.plan.looked||0);if(r.there||r.none)return{...r,way,secs:s,near,most};if(!r.to)continue;const d=hypot(r.to.x-e.x,r.to.z-e.z),v=Math.min(d,1.2*M*.05),u=(r.to.x-e.x)/d*v,w=(r.to.z-e.z)/d*v;/* he slips along what he touches, as walk() in life.js lets him */let x,z;for(const a of[0,.4,-.4,.8,-.8,1.2,-1.2]){x=e.x+u*Math.cos(a)-w*Math.sin(a);z=e.z+u*Math.sin(a)+w*Math.cos(a);if(foot(e.x,e.z,x,z))break}if(!foot(e.x,e.z,x,z)||ghosts.some(g=>hypot(x/M-g[0],z/M-g[1])<g[2]&&hypot(x/M-g[0],z/M-g[1])<hypot(e.x/M-g[0],e.z/M-g[1])))continue;way+=v/M;e.x=x;e.z=z;for(const q of round)near=Math.min(near,hypot(x/M-q.x,z/M-q.z))}return{late:1,way,near}};
  return{e,go,walls}}
// nothing between: straight there
{const r=world().go({x:8,z:3});assert(r.there);assert(r.way<hypot(8,3)-1.6+.3,r.way)}
// a wall across the way: round the end of it
{const r=world({walls:[[4,-5,4,3]]}).go({x:8,z:-1});assert(r.there);assert(r.way>7&&r.way<14,r.way)}
// a room with one doorway, a metre wide less the posts, on the far side from him
{const r=world({walls:[[4,-2,4,2],[4,-2,8,-2],[4,2,8,2],[8,-2,8,-.46],[8,.46,8,2]]}).go({x:5,z:0});assert(r.there);assert(r.way>11&&r.way<20,r.way)}
// round the fire, and round a pool
{const r=world({round:[{x:4,z:0,r:.6,c:Infinity}]}).go({x:8,z:0});assert(r.there);assert(r.near>.5,r.near)}{const r=world({pools:[[5,0,3]]}).go({x:10,z:0});assert(r.there);assert(r.way<13,r.way)}
// no doorway at all: up to the wall, and then he stops
{const w=world({walls:[[4,-2,4,2],[4,-2,8,-2],[4,2,8,2],[8,-2,8,2]]}),r=w.go({x:6,z:0});assert(r.none);assert(hypot(w.e.x/M-6,w.e.z/M)<2.6);assert(r.most<=ROUTE.most&&r.secs<30,r.secs)}
// something he didn't know of is in the way: he notices that he is getting nowhere and goes round
{const r=world({ghosts:[[4,0,.6]]}).go({x:8,z:0});assert(r.there,JSON.stringify(r))}
// a wall goes up while he walks
{const w=world(),r=w.go({x:8,z:0},60,(t,s)=>{if(s>1&&!w.walls.length)w.walls.push([4,-2,4,2])});assert(r.there);assert(r.way>6.5)}
// it moves, and he goes after it
{const r=world().go({x:4,z:0},60,(t,s)=>{t.z=Math.min(6,s*.5)*M});assert(r.there)}
// an animal at the water: round the end of a bend in the shore, each stretch on dry ground and nearer at the end. With water right across, or all round it, there is no way
{const dry=f=>(ax,az,bx,bz)=>{for(let i=1;i<=8;i++)if(f(ax+(bx-ax)*i/8,az+(bz-az)*i/8))return false;return true},bend=(x,z)=>x>.1&&x<.2&&z>-.3&&z<.3||x>-.1&&x<.2&&(z>.1&&z<.3||z<-.1&&z>-.25),can=dry(bend),P=skirt(can,0,0,1,0,.03,.14);
  assert(P,'no way out of the bend');let a=[0,0];for(const p of P){assert(can(...a,...p),'it would walk into the water');a=p}assert(hypot(1-a[0],a[1])<.87);
  assert.equal(skirt(dry(x=>x>.1&&x<.2),0,0,1,0,.03,.14),null);assert.equal(skirt(dry((x,z)=>hypot(x,z)>.1),0,0,1,0,.03,.14),null)}
console.log('He finds his way round walls, fire and water, and through doorways')
