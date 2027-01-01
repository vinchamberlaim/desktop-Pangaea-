// Planning a hut (Vin): you mark its floor out on the ground, how big it is, which way it lies and where the door goes, with a peg at each corner and a line scratched between them. Then you bring the wood, and he puts it up by himself, bit by bit.
// camp.js calls plans() once. A plan is {x,z,y,a,n,m,d,k}: its middle, how high the feet of its walls are, which way it faces, how many squares long and deep, which stretch of wall has the door (counted round from the front), and what the walls are of (a place in SORTS).
// Nothing is remembered about what has been done: he looks at what stands there. So friends can help, you can put pieces up yourself, and what falls down is put back.
// A long trunk is worth what it weighs, as logs are. One that reaches from end to end of a wall does the whole of it at once, a few rows at a time
import {PIECES,P,S,H,COURSES,LAY,HANG,LINTEL,strength} from './build.js?v=1909300000';
const {sin,cos,PI,hypot,min,max,abs,round,floor}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),wrap=a=>Math.atan2(sin(a),cos(a));
export const SORTS=[{wall:'wall',door:'door',floor:'base',n:'Stick walls'},{wall:'logwall',door:'logdoor',floor:'halves',n:'Log walls'},{wall:'cabin',door:'cabindoor',floor:'halves',n:'Notched logs'},{wall:'stone',door:'stonedoor',n:'Stone walls'}];
// long: the most squares it can be one way, and deep: the other way, which is as far as a roof reaches. near: how close he has to be to work on a piece, by: how close the wood has to lie, in metres. pegs: sticks it takes to mark out
export const PLAN={long:4,deep:2,near:6,by:9,pegs:4,spare:.3,cut:.5,room:40};
export const LOG=9; // kilos in an ordinary log
/* ---------------- the pieces of a plan, worked out from its size alone ---------------- */
const at=(o,i,j)=>[o.x+(cos(o.a)*i+sin(o.a)*j)*S*M,o.z+(-sin(o.a)*i+cos(o.a)*j)*S*M];
export function squares(o){const L=[];for(let j=0;j<o.m;j++)for(let i=0;i<o.n;i++){const[x,z]=at(o,i-(o.n-1)/2,j-(o.m-1)/2);L.push({x,z,i,j})}return L}
// round from the front, which is the side that faces you as you mark it out. side: which of the four, so that a whole side can be done at once
export function edges(o){const L=[];for(let s=0;s<4;s++){const c=s%2?o.m:o.n,f=(s%2?o.n:o.m)/2;for(let i=0;i<c;i++){const t=i-(c-1)/2,[x,z]=s===0?at(o,t,f):s===1?at(o,f,-t):s===2?at(o,-t,-f):at(o,-f,t);L.push({x,z,a:wrap(o.a+s*PI/2),side:s,i:L.length})}}return L}
// two slopes that meet in the middle if it is two squares deep, and one if it is only one. It always climbs across the short way
export const roofs=o=>squares(o).map(q=>{const across=o.n<o.m,c=across?o.n:o.m,k=across?q.i:q.j,a=o.a+(across?PI/2:0);return{x:q.x,z:q.z,a:wrap(c>1&&k?a+PI:a)}});

export function plans(G){const {T,B}=G,ht=G.floor,D=()=>G.data(),L_=()=>D().plans,kd=o=>SORTS[o.k]||SORTS[0],know=()=>G.know('build'),can=k=>know()>=PIECES[P[k]].skill;
  const wide=o=>max(o.n,o.m)*S/2,away=(o,e)=>{const X=(e.x-o.x)*U,Z=(e.z-o.z)*U,u=X*cos(o.a)-Z*sin(o.a),v=X*sin(o.a)+Z*cos(o.a);return hypot(max(0,abs(u)-o.n*S/2),max(0,abs(v)-o.m*S/2))};
  // what stands there already
  const stands=(x,z,ok)=>B.near(x,z,.5*M).find(ok),onEdge=(o,q)=>stands(q.x,q.z,w=>B.kind(w).sort==='edge'&&abs(sin(w.a-q.a))<.3&&abs(B.bottom(w)-o.y)<.6*M),
    deckAt=(o,q)=>stands(q.x,q.z,w=>B.kind(w).sort==='base'&&abs(B.bottom(w)-o.y)<.6*M),roofAt=(o,q)=>stands(q.x,q.z,w=>B.kind(w).sort==='roof'&&abs(B.bottom(w)-o.y-H*M)<.6*M);
  // walls can stand on the ground itself if it is nearly level. If not, the floor goes down first, on posts, and they stand on that
  const even=o=>edges(o).every(q=>{const[u,v]=[cos(q.a),-sin(q.a)];return[-1,-.5,0,.5,1].every(t=>{const h=G.floor(q.x+u*t*S/2*M,q.z+v*t*S/2*M);return o.y-h<.95*M})&&o.y-G.floor(q.x,q.z)<.5*M});
  const wallOf=(o,q)=>q.i===o.d?kd(o).door:kd(o).wall;
  const spec=(o,k,q,y=o.y)=>({x:q.x,z:q.z,y,a:q.a??o.a,p:P[k]});
  /* ---------------- what he does next ----------------
     The first thing there is the wood for. null when there is nothing he can do with what is here: he can only wait for more */
  const lacks=need=>{const K=G.kit();for(const k in need)if((K[k]||0)<need[k])return true;return false};
  // at: which bit of the hut it is, so that a friend can take another. only: just that one, to see whether it still wants doing
  function step(o,e,only){const skip=busy(o)?o.wi:-1,ok=i=>only===undefined?i!==skip:i===only,near=q=>hypot(q.x-e.x,q.z-e.z)<PLAN.near*M,K=kd(o),E=edges(o),flat=even(o),axe=D().bag.axe>0,out=[];
    // a floor that isn't needed to stand anything on comes last, inside
    const floors=()=>{if(!K.floor||flat&&K.floor==='base'||!can(K.floor)||!axe)return null;for(const[i,q]of squares(o).entries()){const at=100+i;if(!ok(at)||deckAt(o,q)||!near(q))continue;const s=spec(o,K.floor,q),need=PIECES[P[K.floor]].need;s.a=wrap(o.n<o.m?o.a+PI/2:o.a);if(!B.fits(s))continue;if(!lacks(need))return{at,s,need};
        // half logs that reach right across the row are split out of a trunk
        if(K.floor==='halves'){const t=trunk(e,S+PLAN.cut);if(t)return{at,s,trunk:t,kg:need.log*LOG}}}return null};
    if(!flat){const f=floors();if(f)return f;if(squares(o).some(q=>!deckAt(o,q)))return null}
    const kinds=PIECES[P[K.wall]],laid=kinds.laid,top=laid?COURSES:1;
    for(let c=0;c<top;c++){if(laid&&know()<(kinds.wood?HANG:LAY)[c])break;
      for(let s=0;s<4;s++){const W=E.filter(q=>q.side===s).map(q=>({q,w:onEdge(o,q),k:wallOf(o,q)})),open=W.filter(({w,k})=>c?w&&w.p===P[k]&&(w.g||1)===c:!w&&can(k));if(!open.length)continue;
        // one trunk as long as the whole wall. It has to weigh enough for at least one round of the logs that go into it
        if(ok(300+s)&&(only===undefined?!(skip<100&&open.some(({q})=>q.i===skip)):true)&&kinds.need.log&&axe&&W.every(({w,k})=>w||can(k))){const n=W.length,row=open.length*kinds.need.log*LOG,long=n*S+PLAN.cut,mid=W[floor(n/2)].q,t=near(mid)&&trunk(e,long,row);if(t&&open.every(({q,w,k})=>w?G.bears(w):B.fits(spec(o,k,q)))){const times=laid?clamp(floor(t.kg/t.l*long/row),1,(know()<HANG[1]?1:know()<HANG[2]?2:COURSES)-c):1;return{at:300+s,row:open,trunk:t,long,times,course:c}}}
        for(const{q,w,k}of open){if(!ok(q.i)||skip===300+s||!near(q))continue;const N=PIECES[P[k]],need={...N.need};if(N.have&&!axe)continue;let li=0;if(k==='stonedoor'&&c===COURSES-1){li=[2,1].find(i=>!lacks({[LINTEL[i]]:1}));if(!li)continue;need[LINTEL[li]]=1}
          if(lacks(need))continue;if(w){if(G.bears(w))return{at:q.i,w,need,li,course:c}}else{const s=spec(o,k,q);if(B.fits(s))return{at:q.i,s,need}}}}}
    for(const[i,q]of roofs(o).entries()){if(!ok(200+i)||roofAt(o,q)||!near(q))continue;const s=spec(o,'roof',q,o.y+H*M);if(!lacks(PIECES[P.roof].need)&&B.fits(s))return{at:200+i,s,need:PIECES[P.roof].need}}
    return flat?floors():null}
  const trunk=(e,long,kg=0)=>{let b=null;for(const t of G.trunks(e.x,e.z,PLAN.by))if(t.l>=long-PLAN.spare&&t.kg*min(1,long/t.l)>=kg&&(!b||t.l<b.l))b=t;return b};
  const done=o=>edges(o).every(q=>{const w=onEdge(o,q);return w?B.whole(w):q.i===o.d&&!can(kd(o).door)})&&roofs(o).every(q=>roofAt(o,q))&&(!kd(o).floor||even(o)&&kd(o).floor==='base'||!can(kd(o).floor)||squares(o).every(q=>deckAt(o,q)));
  const place=(o,s,times=1)=>{const w={x:+s.x.toFixed(5),z:+s.z.toFixed(5),y:+s.y.toFixed(5),a:+s.a.toFixed(4),p:s.p,s:know(),by:G.myName()};if(B.kind(w).laid)w.g=times;if(B.onIce(w))w.ic=1;w.hp=strength(w);D().walls.push(w)};
  const higher=(w,times,li)=>{const per=strength(w)/(w.g||1);w.g=min(COURSES,(w.g||1)+times);if(li)w.w=li;w.hp=min(strength(w),w.hp+per*times)};
  // friends at the same hut take different bits of it. Whoever is at something says which, for as long as it takes
  const seen=new WeakMap,busy=o=>o.wk&&o.wk!==G.myN()&&D().t-(seen.get(o)??-99)<14;
  const free=o=>{if(o.wk===G.myN())o.wk=0};
  function build(o,e=G.me()){if(!e||!L_().includes(o))return;const q=step(o,e);if(!q)return;const lv=know(),k=q.s?.p??q.w?.p??P[q.row[0].k],K=PIECES[k],kg=q.trunk?q.trunk.kg/q.trunk.l*(q.long||S+PLAN.cut):0,t=(q.trunk?6+kg/30:K.t+2*(q.course||0))*(1-.12*min(3,lv));
    o.wk=G.myN();o.wi=q.at;G.touch();G.act(q.trunk?q.s?'Splitting a trunk':'Raising a trunk':q.s&&K.sort==='base'&&K.deck?'Splitting logs':'Building',t,q.trunk?'hit:hew:axe>lift:log>lay:log':K.deck?'hit:hew:axe>lay:split':'hit:'+G.raising(K),()=>{if(!L_().includes(o))return;free(o);const now=G.me(),r=now&&step(o,now,q.at);/* a friend may have been quicker, or the wood gone */if(!r||!!r.trunk!==!!q.trunk||r.w!==q.w||r.course!==q.course){G.touch();return build(o)}
      if(r.trunk&&!G.useTrunk(r.trunk,min(r.trunk.l,r.long||S+PLAN.cut)))return;for(const i in r.need||{})G.use(i,r.need[i]);
      if(r.row)for(const{q:i,w,k:n}of r.row)w?higher(w,r.times):place(o,spec(o,n,i),r.times);else if(r.w)higher(r.w,1,r.li);else{place(o,r.s);if(r.trunk){/* what is over from a length goes on to the next square */const left=floor((r.trunk.kg/r.trunk.l*min(r.trunk.l,S+PLAN.cut)-r.kg)/LOG);if(left>0)G.spill('log',now.x-sin(now.yaw)*.9*M,now.z-cos(now.yaw)*.9*M,left)}}
      G.practise('build',r.row?1.5*r.row.length:1);D().done.build=1;G.rebuilt();G.touch();if(done(o)){forget(o);G.finished()}G.save();build(o)});G.doing().quit=()=>{free(o);G.touch()}}
  // logs and sticks near an unfinished plan are for the hut, and not for the fire
  const wants=e=>{return L_().some(o=>away(o,e)<PLAN.by)?['log','stick']:null};
  /* ---------------- how it looks: a line scratched in the ground, and pegs ---------------- */
  const LINE=new T.MeshBasicMaterial({color:'#2c2018',transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:T.DoubleSide}),live=new Map;
  function strip(o,w,lift){const P_=[],E=edges(o),run=(x0,z0,x1,z1)=>{const L=hypot(x1-x0,z1-z0),n=max(1,Math.ceil(L*U/.3)),u=(x1-x0)/L,v=(z1-z0)/L,p=(t,s)=>{const X=x0+(x1-x0)*t-v*s*w*M,Z=z0+(z1-z0)*t+u*s*w*M;return[X-o.x,ht(X,Z)+lift*M-o.y,Z-o.z]};for(let i=0;i<n;i++){const a=p(i/n,-1),b=p(i/n,1),c=p((i+1)/n,-1),d=p((i+1)/n,1);P_.push(...a,...b,...c,...b,...d,...c)}};
    for(const q of E){const u=cos(q.a)*M,v=-sin(q.a)*M,h=S/2;for(const[a,b]of q.i===o.d?[[-h,-.46],[.46,h]]:[[-h,h]])run(q.x+u*a,q.z+v*a,q.x+u*b,q.z+v*b)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P_,3));return g}
  const corners=o=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>at(o,i*o.n/2,j*o.m/2)),jambs=o=>{const q=edges(o)[o.d];return[-.46,.46].map(t=>[q.x+cos(q.a)*t*M,q.z-sin(q.a)*t*M])};
  function hide(o){const g=live.get(o);if(!g)return;G.wor.remove(g);g.children[0].geometry.dispose();live.delete(o)}
  function show(o){hide(o);const g=new T.Group;g.position.set(o.x,o.y,o.z);const m=new T.Mesh(strip(o,.045,.02),LINE);m.renderOrder=1;g.add(m);for(const[i,L]of[corners(o),jambs(o)].entries())for(const[x,z]of L){const p=new T.Mesh(G.peg(),G.mat);p.position.set(x-o.x,ht(x,z)-o.y,z-o.z);p.scale.y=i?.7:1;p.castShadow=true;g.add(p)}G.wor.add(g);live.set(o,g)}
  const forget=o=>{const i=L_().indexOf(o);if(i>=0)L_().splice(i,1);hide(o)};
  /* ---------------- marking it out ---------------- */
  let mk=null,ghost=null;
  const highest=o=>{let h=-9;for(const q of squares(o))for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)h=max(h,G.floor(q.x+(cos(o.a)*i+sin(o.a)*j)*S/4*M,q.z+(cos(o.a)*j-sin(o.a)*i)*S/4*M));return h};
  // whether it can go there. why says what is in the way, for the tests
  function judge(o){const no=w=>{o.why=w;return false};o.why='';o.y=highest(o)+(kd(o).floor==='halves'?.16:.03)*M;const flat=even(o);if(!flat){if(!kd(o).floor||!can(kd(o).floor))return no('steep');o.y=highest(o)+.16*M}
    for(const q of squares(o)){if(!G.inside(q.x,q.z,2.9)||G.wet(q.x,q.z)>G.floor(q.x,q.z)-.002)return no('water');if(deckAt(o,q))return no('built');if(G.trees.some(t=>hypot(t.x-q.x,t.z-q.z)<S*.55*M+t.r))return no('tree');if(!flat&&!B.fits(spec(o,kd(o).floor,q)))return no('floor')}
    for(const q of edges(o)){if(onEdge(o,q))return no('built');if(flat&&!B.fits(spec(o,wallOf(o,q),q)))return no('wall')}
    return L_().every(p=>hypot(p.x-o.x,p.z-o.z)>(wide(p)+wide(o)+.4)*M||p===o)||no('plan')}
  const kinds=()=>SORTS.map((s,i)=>i).filter(i=>can(SORTS[i].wall)),best=()=>{const L=kinds();return[2,1,0].find(i=>L.includes(i))};
  const offered=()=>(G.kit().stick||0)>=PLAN.pegs&&kinds().length>0&&L_().length<PLAN.room;
  function start(){const e=G.me();if(!e||!offered())return;G.rise();const k=best(),d=(innerWidth<innerHeight?6.4:5.2)*M;mk={x:e.x-sin(e.yaw)*d,z:e.z-cos(e.yaw)*d,a:wrap(e.yaw),n:2,m:1,d:0,k,t:0,ex:e.x,ez:e.z};
    // where he stands is where the door is wanted. Look down a bit, so that the ground is what you see
    mk.pit=1;G.pad(true)}
  function stop(){if(!mk)return;mk=null;if(ghost){G.wor.remove(ghost);ghost.geometry.dispose();ghost.material.dispose();ghost=null}G.pad(false)}
  const shape=(o,[x0,z0],[x1,z1])=>{const X=(x1-x0)*U,Z=(z1-z0)*U,u=X*cos(o.a)-Z*sin(o.a),v=X*sin(o.a)+Z*cos(o.a);let n=clamp(round(abs(u)/S+.15),1,PLAN.long),m=clamp(round(abs(v)/S+.15),1,PLAN.long);if(min(n,m)>PLAN.deep)if(abs(u)<abs(v))n=PLAN.deep;else m=PLAN.deep;
    const i=(u<0?-1:1)*n/2,j=(v<0?-1:1)*m/2,was=edges(o)[o.d]?.side||0;o.n=n;o.m=m;o.x=x0+(cos(o.a)*i+sin(o.a)*j)*S*M;o.z=z0+(-sin(o.a)*i+cos(o.a)*j)*S*M;const W=edges(o).filter(q=>q.side===was);o.d=W[floor((W.length-1)/2)].i;o.dirty=1};
  // a finger on the ground. From a corner it pulls that corner, from inside it moves the whole of it, and from anywhere else it starts a new one there
  let drag=null;function touch(what,p){if(!mk)return;if(what==='down'){drag=null;if(!p)return;const C=corners(mk),i=C.findIndex(c=>hypot(c[0]-p[0],c[1]-p[1])<.95*M);drag={p,far:0,...(i>=0?{from:C[(i+2)%4],pull:1}:away(mk,{x:p[0],z:p[1]})<=0?{ox:mk.x-p[0],oz:mk.z-p[1]}:{from:p,pull:1})};return}
    if(!drag||!p)return;drag.far=max(drag.far,hypot(p[0]-drag.p[0],p[1]-drag.p[1])*U);
    if(what==='move'){if(drag.far<.5)return;if(drag.pull)shape(mk,drag.from,p);else{mk.x=p[0]+drag.ox;mk.z=p[1]+drag.oz;mk.dirty=1}return}
    // a touch that didn't go anywhere: the door goes in the nearest stretch of wall
    if(drag.far<.5&&away(mk,{x:p[0],z:p[1]})<2){let b=null,bd=9;for(const q of edges(mk)){const d=hypot(q.x-p[0],q.z-p[1]);if(d<bd){bd=d;b=q}}if(b){mk.d=b.i;mk.dirty=1;try{navigator.vibrate?.(8)}catch{}}}drag=null}
  function frame(dt,e){if(!mk)return;if(hypot(e.x-mk.ex,e.z-mk.ez)>12*M||e.red>.9)return stop();if(mk.pit){if(e.pit>-.42&&!e.tq){e.pit=max(-.42,e.pit-dt*1.2)}else mk.pit=0}
    const key=[mk.x,mk.z,mk.n,mk.m,mk.d,mk.k].join();if(key!==mk.key){const was=mk.n+','+mk.m;if(mk.size&&mk.size!==was)try{navigator.vibrate?.(6)}catch{}mk.size=was;mk.key=key;mk.ok=judge(mk);if(!ghost){ghost=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({transparent:true,opacity:.9,depthTest:false,side:T.DoubleSide}));ghost.renderOrder=6;G.wor.add(ghost)}ghost.geometry.dispose();ghost.geometry=strip(mk,.07,.03);ghost.position.set(mk.x,mk.y,mk.z)}
    ghost.material.color.set(mk.ok?'#e9f6c8':'#ff7a5a');const L=kinds();
    G.buttons([{n:mk.ok?'Mark it out here':'It won’t fit here',off:!mk.ok,f:mark},...(L.length>1?[{n:kd(mk).n,f:()=>{if(mk)mk.k=L[(L.indexOf(mk.k)+1)%L.length]}}]:[]),{n:'Never mind',f:stop}])}
  function mark(){if(!mk?.ok||lacks({stick:PLAN.pegs}))return;const o={x:+mk.x.toFixed(5),z:+mk.z.toFixed(5),y:+mk.y.toFixed(5),a:+mk.a.toFixed(4),n:mk.n,m:mk.m,d:mk.d,k:mk.k,by:G.myName()};stop();G.act('Pegging it out',4,'mud:delve:stick>stake:stick',()=>{if(lacks({stick:PLAN.pegs}))return;G.use('stick',PLAN.pegs);L_().push(o);show(o);G.touch();G.save();G.again()})}
  function options(e){if(mk||e.vr||e.st==='crawl')return[];const o=L_().filter(o=>away(o,e)<PLAN.near).sort((a,b)=>away(a,e)-away(b,e))[0];if(!o)return[];if(done(o)){forget(o);G.touch();return[]}const L=[];
    if(step(o,e))L.push({n:'Work on the hut',now:1,auto:1,w:'*',f:()=>build(o)});
    if(G.still()>1&&G.mine(o)&&away(o,e)<2)L.push({n:'Pull the pegs up',low:1,f:()=>G.act('',2,'grab:tug:stick',()=>{if(!L_().includes(o))return;forget(o);G.give('stick',PLAN.pegs);G.touch();G.save();G.again()})});return L}
  /* ---------------- shared with friends ---------------- */
  const keeps=['a','y','n','m','d','k','wk','wi'],sig=o=>[o.n,o.m,o.d,o.k,o.wk||0,o.wk?o.wi:0].join('.');
  const sane=d=>{for(const q of['n','m','d','k','wk','wi'])d[q]=max(0,floor(d[q]||0));d.n=clamp(d.n,1,PLAN.long);d.m=clamp(d.m,1,PLAN.long);if(min(d.n,d.m)>PLAN.deep||!(d.y>=-1&&d.y<=9))return false;d.a=wrap(d.a||0);d.k=min(d.k,SORTS.length-1);d.d=min(d.d,2*(d.n+d.m)-1);return true};
  const heard=o=>{if(o.wk)seen.set(o,D().t)};
  return{keeps,sig,sane,heard,show,hide,options,offered,start,stop,frame,touch,wants,step,build,done,judge,even,mark,get marking(){return mk}}}
