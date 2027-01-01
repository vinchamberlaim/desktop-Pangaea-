// Moving what is already in camp (Vin): touch a thing, drag it where it should go, and he shifts it there. Or touch it without dragging, and he turns it.
// camp.js calls moving() once. A store goes with all that is in it. A fire goes as embers, with its wood and what is cooking, and is a little cooler for it
// It goes by weight like everything else he carries. What he can lift he carries. What he can't, he drags along the ground. What he can't drag either he takes a load at a time
import {laden,KILOS,DRAG,tugOf,GRATE} from './rules.js?v=1905300000';
const {sin,cos,PI,hypot,min,max,ceil}=Math,U=22,M=1/U;
// near: how far off he can take hold of something or put it, in metres. tap: how close to it a finger has to land, in pixels. turn: how far one touch turns it
export const MOVE={near:6,tap:70,turn:PI/4};
// what the thing itself weighs, in kilos, without what is in it
const FRAME={baskets:o=>o.g?8:1.5,beds:o=>[,3,9,30,60,14,18,50][o.g]??12,racks:()=>7,hung:o=>5*(o.n||1),piles:()=>0,ground:()=>0,fires:o=>{let n=0;for(let g=0;g<(o.open?0:o.g||1);g++)n+=GRATE[g].stones||0;return 2+n*KILOS.stone},finds:o=>KILOS[o.k]??14};
export const weigh=(k,o)=>FRAME[k](o)+laden(o.bag||{},o.food?.filter(p=>p.from)||[])+(k==='ground'&&o.food[0]?.k?(KILOS[o.food[0].k]??.15)*(o.s?o.n||0:o.n||1):0);
// how he goes about it with so much strength to spare: how, and how many times he has to go
export const means=(kg,free)=>{free=max(free,5);return kg<=free?{how:'carry',n:1}:tugOf(kg,DRAG.bare)<=free?{how:'drag',n:1}:{how:'loads',n:ceil(kg/free)}};
export const secs=(w,m,kg,free,fire)=>(w.how==='drag'?1.5+m*2:w.n*(1+m*.8*(1+min(1,kg/max(free,5)))))+(fire?3:0);

export function moving(G){const {T}=G,D=()=>G.data();let on=null,pick=null,ghost=null,go=null;
  const KINDS=['fires','baskets','beds','racks','hung','piles','ground','finds'],able=(k,o)=>k==='fires'?!(o.bank&&o.food.length)/* an earth oven is buried */:k==='baskets'?!(o.g>1):k==='hung'?!!o.k:k==='piles'?!o.body:k==='finds'?o.m!==1:k==='beds'?!G.taken(o):true;
  const things=e=>KINDS.flatMap(k=>D()[k].filter(o=>able(k,o)&&hypot(o.x-e.x,o.z-e.z)<MOVE.near*M&&Math.abs(G.lev(o)-e.y)<1.5*M).map(o=>[k,o]));
  const offered=()=>{const e=G.me();return!!e&&!e.vr&&G.hands()>0&&things(e).some(([k])=>k!=='ground')};
  function start(){const e=G.me();if(!e||!offered())return;G.rise();on={x:e.x,z:e.z};G.pad(true)}
  const clear=()=>{if(ghost){G.wor.remove(ghost);ghost.material.dispose();ghost=null}pick=null};
  function stop(){clear();if(on){on=null;G.pad(false)}}
  // the thing under a finger: what you see of it stands up from the ground, so it goes by where it is on the screen
  function under(cx,cy){const e=G.me();let b=null,bd=MOVE.tap;for(const[k,o]of things(e))for(const h of[0,.2,.45]){const s=G.onScreen(o.x,G.lev(o)+h*M,o.z);if(!s)continue;const d=hypot(s[0]-cx,s[1]-cy)+(k==='ground'&&!o.s?12:0);if(d<bd){bd=d;b={k,o}}}return b}
  function touch(what,cx,cy,p){if(!on||go)return;const e=G.me();
    if(what==='down'){clear();const q=under(cx,cy);if(!q||!p)return;pick={...q,x:q.o.x,z:q.o.z,dx:q.o.x-p[0],dz:q.o.z-p[1],cx,cy,far:0};const m=G.live.get(q.o);if(!m){pick=null;return}ghost=new T.Mesh(m.geometry,G.ghostM());ghost.rotation.y=m.rotation.y;ghost.position.copy(m.position);ghost.renderOrder=5;G.wor.add(ghost);return}
    if(!pick)return;pick.far=max(pick.far,hypot(cx-pick.cx,cy-pick.cy));
    if(p&&pick.far>12){pick.x=p[0]+pick.dx;pick.z=p[1]+pick.dz;pick.top=G.spot(pick.k,pick.o,pick.x,pick.z,pick.o.a);pick.ok=pick.top!==null&&hypot(pick.x-e.x,pick.z-e.z)<MOVE.near*M;ghost.position.set(pick.x,(pick.top??G.ground(pick.x,pick.z))+.0006,pick.z);ghost.material.color.set(pick.ok?'#8dff9a':'#ff7a5a')}
    if(what==='up'){const q=pick;clear();if(q.far<=12){const a=(q.o.a||0)+MOVE.turn,top=G.spot(q.k,q.o,q.o.x,q.o.z,a);if(top!==null)shift(q.k,q.o,q.o.x,q.o.z,a,top)}else if(q.ok)shift(q.k,q.o,q.x,q.z,q.o.a,q.top)}}
  function shift(k,o,x,z,a,top){const m=hypot(x-o.x,z-o.z)*U,kg=weigh(k,o),free=G.free(),w=means(kg,free),fire=k==='fires'&&(o.fuel>0||o.coal>0),t=m<.05?1:secs(w,m,kg,free,fire),x0=o.x,z0=o.z,there=()=>D()[k].includes(o)&&hypot(o.x-x0,o.z-z0)<.01*M&&able(k,o);
    go={k,o,m:G.live.get(o),w,p0:G.live.get(o)?.position.clone(),p1:new T.Vector3(x,top,z)};const back=()=>{go=null;if(D()[k].includes(o))G.reshow(k,o)};
    G.act(m<.05?'Turning it':fire?'Carrying the fire over':w.how==='carry'?'Moving it':w.how==='drag'?'Dragging it':'Moving it a load at a time',t,fire?'mud:scoop>put:embers':w.how==='drag'?'grab:tug':w.how==='loads'?'grab:stow>lift>put':'grab:lift>put',()=>{go=null;if(!there())return back();const y=G.spot(k,o,x,z,a);if(y===null){G.got('There’s no room there now');return back()}
      G.place(k,o,x,z,y,a);G.practise('strong',min(4,kg*m/60))});G.doing().quit=back}
  // what he is carrying goes along with the work, off the ground if he has lifted it
  function frame(dt,e){if(go){const d=G.doing();if(!d||!go.m||G.live.get(go.o)!==go.m)return;const s=min(1,max(0,1-d.t/d.T)),u=s*s*(3-2*s);go.m.position.lerpVectors(go.p0,go.p1,u);if(go.w.how==='carry')go.m.position.y+=.35*M*sin(PI*u)}
    if(on&&(hypot(e.x-on.x,e.z-on.z)>12*M||e.red>.9||e.dead))stop()}
  const buttons=()=>[{n:pick?pick.far<=12?'Let go to turn it':pick.ok?'Let go to put it here':'It won’t go there':'Drag a thing to move it',off:1},{n:'Done',f:stop}];
  // for the tests: straight to a spot, without a finger
  const try_=(k,o,x,z,a=o.a||0)=>{const t=G.spot(k,o,x,z,a);if(t!==null)shift(k,o,x,z,a,t);return t};
  return{try_,start,stop,touch,frame,buttons,offered,things,get on(){return!!on},get busy(){return!!go},why:"",get pick(){return pick}}}
