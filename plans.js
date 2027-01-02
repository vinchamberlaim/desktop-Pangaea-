// Planning a hut (Vin): a peg goes in at one corner, you walk to the other corner and press again, and then you look at the side the door belongs on. Those two corners are all there is to it: how far apart they are settles how many squares it is, and the way from one to the other settles how it lies.
// Then he puts it up by himself, bit by bit. He fells what stands in the way first, and builds as well as he knows how. What a beginner made of sticks he takes down later, a wall at a time, and puts up logs instead.
// camp.js calls plans() once. A plan is {x,z,y,a,n,m,d,h,k,f,c}: its middle, how high the feet of its walls are, which way it faces, how many squares long and deep, which stretch of wall has the door (counted round from the front), h: which square has the fire and the smoke hole over it, and 3 in k if the walls are to be of stone. f: 1 once it is up but still has walls of sticks in it, 2 when there is nothing left to better. c: the old wood that lay there has been cleared off.
// Nothing is remembered about what has been done: he looks at what stands there. So friends can help, you can put pieces up yourself, and what falls down is put back.
// A long trunk is worth what it weighs, as logs are. One that reaches from end to end of a wall does the whole of it at once, a few rows at a time
import {THINGS} from './rules.js?v=1923300000';
import {PIECES,P,S,H,COURSES,LAY,HANG,LINTEL,VENT,strength} from './build.js?v=1923300000';
const {sin,cos,PI,hypot,min,max,abs,round,floor}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),wrap=a=>Math.atan2(sin(a),cos(a));
export const SORTS=[{wall:'wall',door:'door',floor:'base',n:'Stick walls'},{wall:'logwall',door:'logdoor',floor:'halves',n:'Log walls'},{wall:'cabin',door:'cabindoor',floor:'halves',n:'Notched logs'},{wall:'stone',door:'stonedoor',n:'Stone walls'}];
// long: the most squares it can be one way, and deep: the other way, which is as far as a roof reaches. near: how close he has to be to work on a piece, by: how close the wood has to lie, in metres. pegs: sticks it takes to mark out. sizes: what it can be, from one corner to the other. least, far: how far apart the corners can be. clear: trees this near to it come down too
export const PLAN={long:4,deep:2,near:6,by:9,pegs:4,spare:.3,cut:.5,room:40,wood:15,sizes:[[1,1],[2,1],[2,2],[3,2],[4,2]],least:1.6,far:16,clear:1};
export const LOG=9; // kilos in an ordinary log
/* ---------------- the pieces of a plan, worked out from its size alone ---------------- */
const at=(o,i,j)=>[o.x+(cos(o.a)*i+sin(o.a)*j)*S*M,o.z+(-sin(o.a)*i+cos(o.a)*j)*S*M];
export function squares(o){const L=[];for(let j=0;j<o.m;j++)for(let i=0;i<o.n;i++){const[x,z]=at(o,i-(o.n-1)/2,j-(o.m-1)/2);L.push({x,z,i,j})}return L}
// round from the front, which is the side that faces you as you mark it out. side: which of the four, so that a whole side can be done at once
export function edges(o){const L=[];for(let s=0;s<4;s++){const c=s%2?o.m:o.n,f=(s%2?o.n:o.m)/2;for(let i=0;i<c;i++){const t=i-(c-1)/2,[x,z]=s===0?at(o,t,f):s===1?at(o,f,-t):s===2?at(o,-t,-f):at(o,-f,t);L.push({x,z,a:wrap(o.a+s*PI/2),side:s,i:L.length})}}return L}
// the squares in the middle of the floor, where a fire goes unless you say otherwise
export const middle=o=>floor((o.m-1)/2)*o.n+floor((o.n-1)/2);
// where a fire stands in square i: right under the smoke hole, which is in the roof over that square. So there is one place for it in each square
export const hearth=(o,i)=>{const r=roofs(o)[i];return[r.x+sin(r.a)*VENT.mid*M,r.z+cos(r.a)*VENT.mid*M]};
// two slopes that meet in the middle if it is two squares deep, and one if it is only one. It always climbs across the short way
export const roofs=o=>squares(o).map(q=>{const across=o.n<o.m,c=across?o.n:o.m,k=across?q.i:q.j,a=o.a+(across?PI/2:0);return{x:q.x,z:q.z,a:wrap(c>1&&k?a+PI:a)}});

export function plans(G){const {T,B}=G,ht=G.floor,D=()=>G.data(),L_=()=>D().plans,know=()=>G.know('build'),can=k=>know()>=PIECES[P[k]].skill,top=k=>(PIECES[P[k]].wood?HANG:LAY)[COURSES-1],full=k=>!PIECES[P[k]].laid||know()>=top(k),
    // the best he knows how to build. Logs take an axe, and stone is only for a hut that was meant to be of stone
    sort_=()=>D().bag.axe>0&&[2,1].find(i=>can(SORTS[i].wall)&&full(SORTS[i].wall))||0,kd=o=>SORTS[o.k===3&&can('stone')&&full('stone')?3:sort_()];
  // whether he can lay it to its full height. One he can only get halfway up would never be done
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
  let want=null;const lacks=need=>{const K=G.kit();for(const k in need)if((K[k]||0)<need[k]){want??=need;return true}return false},/* want: the first thing there wasn't enough for */short=()=>{const K=G.kit(),N={};for(const k in want||{})if((K[k]||0)<want[k])N[k]=want[k]-(K[k]||0);return N};
  // whether something lies or stands over the floor of it, or within so many metres
  const inside_=(o,x,z,r=0)=>away(o,{x,z})<=r,across=(o,l,r=.2)=>[-.5,-.25,0,.25,.5].some(t=>inside_(o,l[0]+cos(l[4])*l[3]*t,l[2]-sin(l[4])*l[3]*t,r));
  const inWay=o=>G.trees.filter(t=>t.id!==undefined&&!G.down(t.id)&&G.mayFell(t)&&inside_(o,t.x,t.z,PLAN.clear+t.r*U)),oldWood=o=>o.c?[]:G.oldLogs().filter(l=>across(o,l));
  // a tree he couldn't get to is left alone for a bit. by_: how near he has to be to cut at it
  const cant_=new WeakMap,cant={has:t=>D().t-(cant_.get(t)??-99)<20,add:t=>cant_.set(t,D().t)},by_=t=>t.r+1.4*M,toTree=(t,e,at)=>{const d=hypot(t.x-e.x,t.z-e.z);return d<by_(t)?{at,fell:t}:{at,fell:t,go:{x:t.x+(e.x-t.x)/d*(t.r+.5*M),z:t.z+(e.z-t.z)/d*(t.r+.5*M)}}},toTrunk=(l,e)=>{if(reach(l,e))return;let b=null,bd=9;for(const t of[-.4,-.2,0,.2,.4]){const x=l[0]+cos(l[4])*l[3]*t,z=l[2]-sin(l[4])*l[3]*t,d=hypot(x-e.x,z-e.z);if(d<bd){bd=d;b={x,z}}}return b};
  // First he clears the ground: old wood is dragged off it, the trees in the way and close to it come down, and their branches come off
  function clearing(o,e){const old=oldWood(o);if(old.length){const l=old.find(l=>hypot(l[0]-e.x,l[2]-e.z)<PLAN.near*M);return l?{at:400,old}:{at:400,old,go:{x:old[0][0],z:old[0][2]}}}if(!(D().bag.axe>0))return null;
    const t=inWay(o).filter(t=>!cant.has(t)).sort((a,b)=>hypot(a.x-e.x,a.z-e.z)-hypot(b.x-e.x,b.z-e.z))[0];if(t)return toTree(t,e,401);if(inWay(o).length)return{wait:1};
    const F=G.fallen().find(l=>l.f.b>0&&across(o,l)&&reach(l,e));return F?{at:402,limb:F.f}:null}
  const reach=(l,e)=>[-.5,-.25,0,.25,.5].some(t=>hypot(l[0]+cos(l[4])*l[3]*t-e.x,l[2]-sin(l[4])*l[3]*t-e.z)<2.5*M);
  /* ---------------- bettering it ----------------
     A wall of sticks is no start for one of logs, so it comes down, and the new one goes up in its place in the same go: the roof stays up and only one side is ever open. That is why all the wood for it has to be there first */
  /* and so does one of notched logs or stone that he can't get any higher */const poor=w=>w&&(w.p===P.wall||w.p===P.door||B.kind(w).laid&&!B.whole(w)&&know()<(B.kind(w).wood?HANG:LAY)[w.g||1]);
  function better(o,e,ok){const i=sort_(),n=i===2&&know()>=HANG[COURSES-1]?2:i?1:0;if(!n)return null;for(const q of edges(o)){const w=onEdge(o,q);if(!ok(q.i)||!poor(w)||!near_(q,e)||!G.mayTake(w))continue;const k=q.i===o.d?SORTS[n].door:SORTS[n].wall,N=PIECES[P[k]],times=N.laid?COURSES:1,need={log:N.need.log*times};if(!can(k))continue;
      if(!lacks(need))return{at:q.i,old_:w,k,q,need,times};const t=trunk(e,S+PLAN.cut);if(t&&t.kg/t.l*min(t.l,S+PLAN.cut)>=need.log*LOG)return{at:q.i,old_:w,k,q,trunk:t,kg:need.log*LOG,times}}return null}
  const near_=(q,e)=>hypot(q.x-e.x,q.z-e.z)<PLAN.near*M;
  // at: which bit of the hut it is, so that a friend can take another. only: just that one, to see whether it still wants doing
  function step(o,e,only){const skip=busy(o)?o.wi:-1,ok=i=>only===undefined?i!==skip:i===only,near=q=>hypot(q.x-e.x,q.z-e.z)<PLAN.near*M,K=kd(o),E=edges(o),flat=even(o),axe=D().bag.axe>0;if(o.f>1)return null;if(!o.f){const c=clearing(o,e);if(c)return c.wait||!ok(c.at)?null:c}
    // a floor that isn't needed to stand anything on comes last, inside
    const floors=()=>{if(!K.floor||flat&&K.floor==='base'||!can(K.floor)||!axe)return null;for(const[i,q]of squares(o).entries()){const at=100+i;if(!ok(at)||deckAt(o,q)||!near(q))continue;const s={...spec(o,K.floor,q),sunk:1},need=PIECES[P[K.floor]].need;s.a=wrap(o.n<o.m?o.a+PI/2:o.a);if(!B.fits(s))continue;if(!lacks(need))return{at,s,need};
        // logs he hasn't got, but there is a trunk to cut them off
        if(K.floor==='base'&&!lacks({...need,log:0})){const t=G.trunks(e.x,e.z,PLAN.by).find(t=>t.f?.n>0);if(t)return{at:404,cut:t.f,most:need.log*squares(o).filter(q=>!deckAt(o,q)).length}}
        // half logs that reach right across the row are split out of a trunk
        if(K.floor==='halves'){const t=trunk(e,S+PLAN.cut);if(t)return{at,s,trunk:t,kg:need.log*LOG}}}return null};
    if(o.f)return better(o,e,ok)||floors();
    // with nothing else to do, a trunk that lies across it is cut into logs, a few at a time, until the ground is clear for the floor
    const offIt=()=>{const l=axe&&ok(403)&&G.fallen().find(l=>!(l.f.b>0)&&l.f.n>0&&!l.f.q&&across(o,l,.45)&&reach(l,e));return l?{at:403,cut:l.f,most:4}:null};
    if(!flat){const f=floors();if(f)return f;if(squares(o).some(q=>!deckAt(o,q)))return offIt()}
    const kinds=PIECES[P[K.wall]],laid=kinds.laid,top=laid?COURSES:1;
    for(let c=0;c<top;c++){if(laid&&know()<(kinds.wood?HANG:LAY)[c])break;
      for(let s=0;s<4;s++){const W=E.filter(q=>q.side===s).map(q=>({q,w:onEdge(o,q),k:wallOf(o,q)})),open=W.filter(({w,k})=>c?w&&w.p===P[k]&&(w.g||1)===c:!w&&can(k));if(!open.length)continue;
        // one trunk as long as the whole wall. It has to weigh enough for at least one round of the logs that go into it
        if(ok(300+s)&&(only===undefined?!(skip<100&&open.some(({q})=>q.i===skip)):true)&&kinds.need.log&&axe&&W.every(({w,k})=>w||can(k))){const n=W.length,row=open.length*kinds.need.log*LOG,long=n*S+PLAN.cut,mid=W[floor(n/2)].q,t=near(mid)&&trunk(e,long,row);if(t&&open.every(({q,w,k})=>w?G.bears(w):B.fits(spec(o,k,q)))){const times=laid?clamp(floor(t.kg/t.l*long/row),1,(know()<HANG[1]?1:know()<HANG[2]?2:COURSES)-c):1;return{at:300+s,row:open,trunk:t,long,times,course:c}}}
        for(const{q,w,k}of open){if(!ok(q.i)||skip===300+s||!near(q))continue;const N=PIECES[P[k]],need={...N.need};if(N.have&&!axe)continue;let li=0;if(k==='stonedoor'&&c===COURSES-1){li=[2,1].find(i=>!lacks({[LINTEL[i]]:1}));if(!li)continue;need[LINTEL[li]]=1}
          if(lacks(need))continue;if(w){if(G.bears(w))return{at:q.i,w,need,li,course:c}}else{const s=spec(o,k,q);if(B.fits(s))return{at:q.i,s,need}}}}}
    /* a roof needs all of its walls under it. Only the doorway may be open still */if(E.every(q=>q.i===o.d||onEdge(o,q)))for(const[i,q]of roofs(o).entries()){if(!ok(200+i)||roofAt(o,q)||!near(q))continue;const k=i===o.h?'vent':'roof',s=spec(o,k,q,o.y+H*M);if(!lacks(PIECES[P[k]].need)&&B.fits(s))return{at:200+i,s,need:PIECES[P[k]].need}}
    return better(o,e,ok)||(flat?floors():null)||offIt()}
  const trunk=(e,long,kg=0)=>{let b=null;for(const t of G.trunks(e.x,e.z,PLAN.by))if(t.l>=long-PLAN.spare&&t.kg*min(1,long/t.l)>=kg&&(!b||t.l<b.l))b=t;return b};
  const done=o=>edges(o).every(q=>{const w=onEdge(o,q);return w?B.whole(w):q.i===o.d&&!can(kd(o).door)})&&roofs(o).every(q=>roofAt(o,q))&&(!kd(o).floor||even(o)&&kd(o).floor==='base'||!can(kd(o).floor)||squares(o).every(q=>deckAt(o,q)||!B.fits({sunk:1,...spec(o,kd(o).floor,q),a:wrap(o.n<o.m?o.a+PI/2:o.a)})));
  // once it is up, the line and the pegs are gone. What is kept is only where it stands, for as long as it has walls of sticks that could be better
  const settle=o=>{const E=edges(o).map(q=>onEdge(o,q)).filter(Boolean);if(!E.length)return forget(o);const was=o.f||0;o.f=E.some(poor)?1:2;if(o.f!==was){G.touch();hide(o);if(o.f>1&&!o.c)forget(o)}};
  // wood that is left over goes out by the nearest wall, where it is in nobody's way, and not by the door
  const toss=(o,k,n)=>{const e=G.me();let b=null,bd=9;for(const q of edges(o)){const d=hypot(q.x-e.x,q.z-e.z);if(q.i!==o.d&&d<bd){bd=d;b=q}}const u=sin(b.a),v=cos(b.a),t=((b.x-o.x)*u+(b.z-o.z)*v<0?-1:1)*.9*M;G.spill(k,b.x+u*t,b.z+v*t,n)};
  const place=(o,s,times=1)=>{const w={x:+s.x.toFixed(5),z:+s.z.toFixed(5),y:+s.y.toFixed(5),a:+s.a.toFixed(4),p:s.p,s:know(),by:G.myName()};if(B.kind(w).laid)w.g=times;if(B.onIce(w))w.ic=1;w.hp=strength(w);D().walls.push(w)};
  const higher=(w,times,li)=>{const per=strength(w)/(w.g||1);w.g=min(COURSES,(w.g||1)+times);if(li)w.w=li;w.hp=min(strength(w),w.hp+per*times)};
  // friends at the same hut take different bits of it. Whoever is at something says which, for as long as it takes
  const seen=new WeakMap,busy=o=>o.wk&&o.wk!==G.myN()&&D().t-(seen.get(o)??-99)<14;
  const free=o=>{if(o.wk===G.myN())o.wk=0};
  // one piece after another, but water comes first (waterFirst in camp.js). He comes back to it by himself
  const next=o=>{if(!G.dry())return build(o);const e=G.me();back={o,x:e.x,z:e.z};G.again()};
  function build(o,e=G.me()){if(!e||!L_().includes(o))return;on_=o;back=null;const q=step(o,e);if(!q||q.go)return;if(q.fell)return G.chop(q.fell);if(q.limb)return G.limb(q.limb);if(q.cut)return G.cutUp(q.cut,q.most);if(q.old)return clearOld(o,q.old);if(q.old_)return swap(o,q);const lv=know(),k=q.s?.p??q.w?.p??P[q.row[0].k],K=PIECES[k],kg=q.trunk?q.trunk.kg/q.trunk.l*(q.long||S+PLAN.cut):0,t=(q.trunk?6+kg/30:K.t+2*(q.course||0))*(1-.12*min(3,lv));
    o.wk=G.myN();o.wi=q.at;G.touch();G.act(q.trunk?q.s?'Splitting a trunk':'Raising a trunk':q.s&&K.sort==='base'&&K.deck?'Splitting logs':'Building',t,q.trunk?'hit:hew:axe>lift:log>lay:log':K.deck?'hit:hew:axe>lay:split':'hit:'+G.raising(K),()=>{if(!L_().includes(o))return;free(o);const now=G.me(),r=now&&step(o,now,q.at);/* a friend may have been quicker, or the wood gone */if(!r||!!r.trunk!==!!q.trunk||r.w!==q.w||r.course!==q.course){G.touch();return build(o)}
      const over=r.row&&r.trunk?floor((r.trunk.kg/r.trunk.l*min(r.trunk.l,r.long)-r.row.reduce((n,i)=>n+PIECES[P[i.k]].need.log,0)*r.times*LOG)/LOG):0;if(r.trunk&&!G.useTrunk(r.trunk,min(r.trunk.l,r.long||S+PLAN.cut)))return;if(over>0)/* a fat trunk is more than the wall wants, and what is hewn off it is still logs */toss(o,'log',over);for(const i in r.need||{})G.use(i,r.need[i]);
      if(r.row)for(const{q:i,w,k:n}of r.row)w?higher(w,r.times):place(o,spec(o,n,i),r.times);else if(r.w)higher(r.w,1,r.li);else{place(o,r.s);if(r.s.p===P.vent)G.vented();if(r.trunk){/* what is over from a length goes on to the next square */const left=floor((r.trunk.kg/r.trunk.l*min(r.trunk.l,S+PLAN.cut)-r.kg)/LOG);if(left>0)toss(o,'log',left)}}
      G.practise('build',r.row?1.5*r.row.length:1);D().done.build=1;G.rebuilt();G.touch();if(!o.f&&done(o)){settle(o);G.finished()}G.save();next(o)});G.doing().quit=()=>{free(o);G.touch()}}
  // old wood has next to no weight left in it, but what there is burns
  function clearOld(o,L){o.wk=G.myN();o.wi=400;G.touch();G.act('Clearing the old wood',3+2*L.length,'grab:tug:log',()=>{free(o);if(!L_().includes(o)||o.c)return;o.c=1;const e=G.me(),n=L.reduce((s,l)=>s+(G.once(l)?max(1,min(3,round(l[3]*U/2))):0),0);if(n&&e)toss(o,'split',n);G.restock();G.touch();G.save();G.again()});G.doing().quit=()=>{free(o);G.touch()}}
  function swap(o,q){const N=PIECES[P[q.k]];o.wk=G.myN();o.wi=q.at;G.touch();G.act('Changing sticks for logs',N.t*1.5+3,['grab:tug:stick',G.raising(N)].join('>'),()=>{if(!L_().includes(o))return;free(o);const e=G.me(),r=e&&step(o,e,q.at);if(!r||r.old_!==q.old_||r.k!==q.k||!!r.trunk!==!!q.trunk){G.touch();return}
      if(r.trunk){const left=floor((r.trunk.kg/r.trunk.l*min(r.trunk.l,S+PLAN.cut)-r.kg)/LOG);if(!G.useTrunk(r.trunk,min(r.trunk.l,S+PLAN.cut)))return;if(left>0)toss(o,'log',left)}else for(const i in r.need)G.use(i,r.need[i]);
      const W=D().walls,w=r.old_;W.splice(W.indexOf(w),1);place(o,spec(o,r.k,r.q),r.times);/* the ties are done for, and a stick or so snaps. The rest goes on the wood pile, and is as good for the fire as any */{const K=PIECES[w.p],k=K.laid?K.wood?'log':'stone':'stick';toss(o,k,K.laid?K.need[k]*(w.g||1):max(1,round((K.need.stick-1)*min(1,w.hp/strength(w)))))}
      G.practise('build',2);G.rebuilt();/* with the roof still to do it isn't up yet */if(o.f||done(o)){const first=!o.f;settle(o);if(first)G.finished()}G.touch();G.save();if(L_().includes(o))next(o)});G.doing().quit=()=>{free(o);G.touch()}}
  // a fire put down close to where one belongs goes right there
  const nook=(x,z)=>{let b=[x,z],bd=1.2*M;for(const q of[...G.holes(),...L_().filter(o=>!o.f).map(o=>hearth(o,o.h||0))]){const d=hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;b=q}}return b};
  // logs and sticks near an unfinished plan are for the hut, and not for the fire
  const wants=e=>{return L_().some(o=>!o.f&&away(o,e)<PLAN.by)?['log','stick']:null};
  /* ---------------- how it looks: a line scratched in the ground, and pegs ---------------- */
  const LINE=new T.MeshBasicMaterial({color:'#2c2018',transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:T.DoubleSide}),live=new Map;
  function strip(o,w,lift){const P_=[],E=edges(o),run=(x0,z0,x1,z1)=>{const L=hypot(x1-x0,z1-z0),n=max(1,Math.ceil(L*U/.3)),u=(x1-x0)/L,v=(z1-z0)/L,p=(t,s)=>{const X=x0+(x1-x0)*t-v*s*w*M,Z=z0+(z1-z0)*t+u*s*w*M;return[X-o.x,ht(X,Z)+lift*M-o.y,Z-o.z]};for(let i=0;i<n;i++){const a=p(i/n,-1),b=p(i/n,1),c=p((i+1)/n,-1),d=p((i+1)/n,1);P_.push(...a,...b,...c,...b,...d,...c)}};
    for(const q of E){const u=cos(q.a)*M,v=-sin(q.a)*M,h=S/2;for(const[a,b]of q.i===o.d?[[-h,-.46],[.46,h]]:[[-h,h]])run(q.x+u*a,q.z+v*a,q.x+u*b,q.z+v*b)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P_,3));return g}
  // where the fire goes, as a circle scratched in the ground
  const ring=(w,x,z,y)=>{const P_=[],n=28,R=.45,p=(i,s)=>{const a=i*2*PI/n,X=x+cos(a)*(R+s*w)*M,Z=z+sin(a)*(R+s*w)*M;return[X,y(X,Z),Z]};for(let i=0;i<n;i++)P_.push(...p(i,-.5),...p(i,.5),...p(i+1,-.5),...p(i,.5),...p(i+1,.5),...p(i+1,-.5));const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P_,3));return g};
  const corners=o=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>at(o,i*o.n/2,j*o.m/2)),jambs=o=>{const q=edges(o)[o.d];return[-.46,.46].map(t=>[q.x+cos(q.a)*t*M,q.z-sin(q.a)*t*M])};
  function hide(o){const g=live.get(o);if(!g)return;G.wor.remove(g);g.children[0].geometry.dispose();g.children[1]?.geometry.dispose();live.delete(o)}
  function show(o){hide(o);if(o.f)return;const g=new T.Group;g.position.set(o.x,o.y,o.z);const m=new T.Mesh(strip(o,.045,.02),LINE);m.renderOrder=1;g.add(m);{const[x,z]=hearth(o,o.h||0),c=new T.Mesh(ring(.07,x-o.x,z-o.z,(X,Z)=>ht(X+o.x,Z+o.z)+.02*M-o.y),LINE);c.renderOrder=1;g.add(c)}for(const[i,L]of[corners(o),jambs(o)].entries())for(const[x,z]of L){const p=new T.Mesh(G.peg(),G.mat);p.position.set(x-o.x,ht(x,z)-o.y,z-o.z);p.scale.y=i?.7:1;p.castShadow=true;g.add(p)}G.wor.add(g);live.set(o,g)}
  const forget=o=>{const i=L_().indexOf(o);if(i>=0)L_().splice(i,1);hide(o)};
  /* ---------------- marking it out ---------------- */
  let mk=null,ghost=null;
  const highest=o=>{let h=-9;for(const q of squares(o))for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)h=max(h,G.floor(q.x+(cos(o.a)*i+sin(o.a)*j)*S/4*M,q.z+(cos(o.a)*j-sin(o.a)*i)*S/4*M));return h};
  // whether it can go there. Trees are no hindrance, as they can come down, unless somebody lives in one. why says what is in the way, for the tests
  function judge(o){const no=w=>{o.why=w;return false};o.why='';o.y=highest(o)+.16*M;const flat=even(o),free={free:1};if(!flat&&(!kd(o).floor||!can(kd(o).floor)))return no('steep');
    if(G.trees.some(t=>inside_(o,t.x,t.z,t.r*U+.1)&&(t.id===undefined||!G.down(t.id)&&!G.mayFell(t))))return no('tree');
    for(const q of squares(o)){if(!G.inside(q.x,q.z,2.9)||G.wet(q.x,q.z)>G.floor(q.x,q.z)-.002)return no('water');if(deckAt(o,q))return no('built');if(!flat&&!B.fits({...spec(o,kd(o).floor,q),...free}))return no('floor')}
    for(const q of edges(o)){if(onEdge(o,q))return no('built');if(flat&&!B.fits({...spec(o,wallOf(o,q),q),...free}))return no('wall')}
    return L_().every(p=>p.f||hypot(p.x-o.x,p.z-o.z)>(wide(p)+wide(o)+.4)*M||p===o)||no('plan')}
  const offered=()=>(G.kit().stick||0)>=PLAN.pegs&&can('wall')&&L_().filter(o=>!o.f).length<PLAN.room;
  // the first corner is where he stands
  function start(){const e=G.me();if(!e||!offered())return;G.rise();mk={at:[e.x,e.z],x:e.x,z:e.z,y:e.y,a:wrap(e.yaw),n:1,m:1,d:0,h:0,k:0,t:0};span(mk,[e.x-sin(e.yaw)*2.2*M,e.z-cos(e.yaw)*2.2*M]);G.tell('That’s one corner. Now walk to the other one.',5000)}
  function stop(){if(!mk)return;mk=null;if(ghost){G.wor.remove(ghost);ghost.geometry.dispose();ghost.material.dispose();ghost=null}chart(null)}
  // the biggest that reaches from the first corner to here, lying so that these really are its two far corners
  function span(o,[x,z]){const dx=x-o.at[0],dz=z-o.at[1],far=hypot(dx,dz)*U,long=([n,m])=>hypot(n,m)*S;let b=PLAN.sizes[0];for(const q of PLAN.sizes)if(abs(long(q)-far)<abs(long(b)-far))b=q;[o.n,o.m]=b;const w=Math.atan2(dz,dx),l=long(b)/2*M;o.a=wrap(Math.atan2(o.m,o.n)-w);o.x=o.at[0]+cos(w)*l;o.z=o.at[1]+sin(w)*l;o.d=min(o.d,2*(o.n+o.m)-1);o.h=middle(o);o.far=far}
  // the stretch of wall he is looking at
  const facing=(o,e)=>{let b=0,bs=9;for(const q of edges(o)){const s=abs(wrap(Math.atan2(-(q.x-e.x),-(q.z-e.z))-e.yaw))+.04*hypot(q.x-e.x,q.z-e.z)*U;if(s<bs){bs=s;b=q.i}}return b};
  // the square he is looking down at, or the nearest to it, and to begin with the one with a fire in it already, or the middle
  const spotAt=(o,e)=>{let b=0,bs=9;for(let i=0;i<o.n*o.m;i++){const[x,z]=hearth(o,i),s=abs(wrap(Math.atan2(-(x-e.x),-(z-e.z))-e.yaw))+.15*abs(hypot(x-e.x,z-e.z)*U-1.6/Math.tan(max(.12,-e.pit)));if(s<bs){bs=s;b=i}}return b};
  const usual=o=>{const f=G.fires().find(f=>inside_(o,f.x,f.z));if(!f)return middle(o);let b=0,bd=9;for(let i=0;i<o.n*o.m;i++){const[x,z]=hearth(o,i),d=hypot(x-f.x,z-f.z);if(d<bd){bd=d;b=i}}return b};
  // the same thing from above, in the corner of the screen, as most of it lies behind you while you walk away from the first corner. You are the dot
  let map_=null,was_='';function chart(e){if(typeof document==='undefined')return;if(!mk||!e){map_?.remove();map_=null;was_='';return}const p=([x,z])=>{const X=(x-mk.x)*U,Z=(z-mk.z)*U;return[(X*cos(e.yaw)-Z*sin(e.yaw)).toFixed(1),(X*sin(e.yaw)+Z*cos(e.yaw)).toFixed(1)]},E=edges(mk),J=jambs(mk).map(p),h=p([e.x,e.z]),c=mk.ok?'#e9f6c8':'#ff7a5a',L=E.map(q=>{const u=cos(q.a)*S/2*M,v=-sin(q.a)*S/2*M;return'<path d="M'+p([q.x-u,q.z-v])+'L'+p([q.x+u,q.z+v])+'"/>'}).join(''),
      t='<g fill="none" stroke="'+c+'" stroke-width=".28" stroke-linecap="round">'+L+(mk.door>1?'<circle r=".6" stroke="#ff9a3c" cx="'+p(hearth(mk,mk.h))[0]+'" cy="'+p(hearth(mk,mk.h))[1]+'"/>':'')+(mk.door?'<path stroke="#2c2018" stroke-width=".5" d="M'+J[0]+'L'+J[1]+'"/>':'')+'</g><circle r=".5" style="fill:#fff;stroke:none" cx="'+h[0]+'" cy="'+h[1]+'"/>';if(t===was_)return;was_=t;
    if(!map_){map_=document.createElement('div');map_.id='plan';map_.setAttribute('aria-hidden','true');map_.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 84px);width:112px;height:112px;margin-left:-56px;border-radius:14px;background:rgba(20,18,14,.5);pointer-events:none;z-index:5';document.body.append(map_)}map_.innerHTML='<svg viewBox="-7 -7 14 14" width="112" height="112">'+t+'</svg>'}
  function frame(dt,e){if(!mk)return;if(e.red>.9||e.dead)return stop();const gone=hypot(e.x-mk.at[0],e.z-mk.at[1])*U;
    if(mk.door){/* he looks round at it, and after that it is up to you where you look */if(mk.turn>0&&!e.v){const w=wrap(Math.atan2(-(mk.x-e.x),-(mk.z-e.z))-e.yaw),s=dt*3.2;mk.turn-=dt;e.yaw=wrap(e.yaw+clamp(w,-s,s));e.pit=max(-.3,e.pit-dt*.8)}else mk.turn=0;if(mk.door<2)mk.d=facing(mk,e);/* the middle is offered, until you look about for another spot */else if(mk.looked||abs(wrap(e.yaw-mk.yaw0))>.35||abs(e.pit-mk.pit0)>.25){mk.looked=1;mk.h=spotAt(mk,e)}/* walk off, and what was last shown is what it will be */if(away(mk,e)>5)return mark(1)}
    else{if(gone>PLAN.far)return stop();if((mk.t-=dt)<=0&&gone>.6){mk.t=.1;span(mk,[e.x,e.z])}}
    const key=[mk.x,mk.z,mk.n,mk.m,mk.d,mk.a,mk.door>1?mk.h:-1].join();if(key!==mk.key){const was=mk.n+','+mk.m;if(mk.size&&mk.size!==was)try{navigator.vibrate?.(8)}catch{}mk.size=was;mk.key=key;if(!mk.door)mk.ok=judge(mk);if(!ghost){ghost=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({transparent:true,opacity:.9,depthTest:false,side:T.DoubleSide}));ghost.renderOrder=6;G.wor.add(ghost)}ghost.geometry.dispose();ghost.geometry=strip(mk,.07,.03);ghost.position.set(mk.x,mk.y,mk.z);if(mk.door>1){const[x,z]=hearth(mk,mk.h),c=ring(.12,x-mk.x,z-mk.z,(X,Z)=>ht(X+mk.x,Z+mk.z)+.03*M-mk.y),a=[...ghost.geometry.attributes.position.array,...c.attributes.position.array];c.dispose();ghost.geometry.setAttribute('position',new T.Float32BufferAttribute(a,3))}}
    ghost.material.color.set(mk.ok?'#e9f6c8':'#ff7a5a');chart(e);
    G.buttons([mk.door>1?{n:'The fire goes here',f:()=>mark()}:mk.door?{n:'Put the door here',f:third}:gone<PLAN.least?{n:'Walk to the other corner',off:1,f(){}}:{n:mk.ok?'Other corner here':'It won’t fit here',off:!mk.ok,f:second},{n:'Never mind',f:stop}])}
  function second(){if(!mk?.ok||mk.door)return;mk.door=1;mk.turn=1.2;G.tell('Now look at the side you want the door on.',5000)}
  function third(){const e=G.me();if(!mk||!e)return;mk.door=2;mk.h=usual(mk);mk.turn=0;mk.yaw0=e.yaw;mk.pit0=e.pit;G.tell('And where does the fire go? The smoke hole will be over it.',5000)}
  function mark(off){if(!mk?.ok||lacks({stick:PLAN.pegs}))return stop();const o={x:+mk.x.toFixed(5),z:+mk.z.toFixed(5),y:+mk.y.toFixed(5),a:+mk.a.toFixed(4),n:mk.n,m:mk.m,d:mk.d,h:mk.door>1?mk.h:usual(mk),k:0,f:0,c:0,by:G.myName()};stop();
    // enough stone lying ready for the first course all round: then that is what it is to be of
    if(can('stone')&&(G.kit().stone||0)>=edges(o).length*PIECES[P.stone].need.stone)o.k=3;
    const put=()=>{if(lacks({stick:PLAN.pegs}))return;G.use('stick',PLAN.pegs);if(!oldWood(o).length)o.c=0;L_().push(o);show(o);G.touch();G.save();G.again();const n=inWay(o).length;if(n)G.tell(D().bag.axe?(n>1?n+' trees are':'A tree is')+' in the way. Go and stand by '+(n>1?'each of them':'it')+', and he’ll fell it.':'There are trees in the way. You’ll need an axe.',7000)};if(off)put();else G.act('Pegging it out',4,'mud:delve:stick>stake:stick',put)}
  /* ---------------- carrying on ----------------
     Vin: "I stopped building the foundation and it won't start building", "maybe run out of material". Whatever keeps him from going on, he goes and sees to it if he can, and if he can't the button says what it is.
     on_: the hut he is at, until you walk him off. So long as he is, he may go further from where you left him than for other jobs */
  let on_=null,halt=false;let back=null;const leave=()=>{on_=back=null};
  // wood for it from what lies or stands about: first the branches off a trunk, then logs off it. Then he stops. Finding more is the player's part (Vin: "They should have to go and explore"), and so is picking a tree to fell
  function supply(o,e,N){if(N.fibre){if(D().bag.bark>0)return{bark:1};const l=D().bag.knife>0&&G.fallen().filter(l=>!(l.f.b>0)&&G.bark(l.f)>0&&hypot(l[0]-o.x,l[2]-o.z)<PLAN.wood*M).sort((a,b)=>hypot(a[0]-e.x,a[2]-e.z)-hypot(b[0]-e.x,b[2]-e.z))[0];if(l)return{peel:l.f,go:toTrunk(l,e)}}
    if(!(D().bag.axe>0)||!(N.log||N.stick))return null;const at=(x,z)=>hypot(x-o.x,z-o.z)<PLAN.wood*M,far=l=>hypot(l[0]-e.x,l[2]-e.z),F=G.fallen().filter(l=>!l.f.q&&at(l[0],l[2])).sort((a,b)=>far(a)-far(b)),b=F.find(l=>l.f.b>0);
    if(b)return{limb:b.f,go:toTrunk(b,e)};const l=N.log&&F.find(l=>l.f.n>0);if(l)return{cut:l.f,most:N.log,go:toTrunk(l,e)};
    return null}
  /* ---------------- what is left to do ----------------
     Vin: "Does it create a list of things that need to be done to get it built?" It is read off what stands there, like all the rest: jobs is [what, how many done, how many in all], and need what there isn't enough of within reach for all that is left. Logs still in a trunk beside it count, as he cuts them himself */
  function left(o){const K=kd(o),axe=D().bag.axe>0,flat=even(o),N={},add=(k,t=1)=>{const n=PIECES[P[k]].need;for(const i in n)N[i]=(N[i]||0)+n[i]*t},jobs=[],E=edges(o),Q=squares(o),R=roofs(o),t=oldWood(o).length+inWay(o).length,floors=K.floor&&!(flat&&K.floor==='base')&&(!flat||axe&&can(K.floor));
    if(t)jobs.push(['Clear the ground',0,0]);if(floors){const u=Q.filter(q=>!deckAt(o,q)).length;add(K.floor,u);jobs.push(['Floor',Q.length-u,Q.length])}
    let up=0;for(const q of E){const w=onEdge(o,q),k=wallOf(o,q);if(w&&B.whole(w))up++;else if(w&&B.kind(w).laid&&!poor(w)){const n=B.kind(w).need;for(const i in n)N[i]=(N[i]||0)+n[i]*(COURSES-(w.g||1))}else add(k,PIECES[P[k]].laid?COURSES:1)}jobs.push(['Walls',up,E.length]);
    let on=0;for(const[i,q]of R.entries())if(roofAt(o,q))on++;else add(i===o.h?'vent':'roof');jobs.push(['Roof',on,R.length]);
    const kit=G.kit(),need={};if(axe)kit.log=(kit.log||0)+G.fallen().reduce((n,l)=>n+(hypot(l[0]-o.x,l[2]-o.z)<PLAN.wood*M?l.f.n:0),0);if(!axe&&(inWay(o).length||floors&&N.log))need.axe=1;for(const k in N)if(N[k]>(kit[k]||0))need[k]=N[k]-(kit[k]||0);return{jobs,need}}
  let list_=null,listT=0,said='';function list(dt,e){if(typeof document==='undefined'||(listT-=dt)>0)return;listT=.5;const o=!mk&&e&&!e.dead&&!e.vr&&L_().filter(o=>!o.f&&away(o,e)<PLAN.near).sort((a,b)=>away(a,e)-away(b,e))[0];if(!o){list_?.remove();list_=null;said='';return}
    const{jobs,need}=left(o),L=Object.entries(need).map(([k,n])=>k==='axe'?'a stone axe':n+' '+(k==='fibre'?'plant fibre':THINGS[k][n>1?'many':'n'])),t=JSON.stringify([jobs,L,halt]);if(t===said)return;said=t;
    if(!list_){list_=document.createElement('div');list_.id='hutlist';list_.setAttribute('aria-label','What is left to do on the hut');document.body.append(list_)}list_.replaceChildren(...['The hut',...jobs.map(([n,a,b])=>(b&&a>=b?'✓ ':'○ ')+n+(b&&a<b?' '+a+' of '+b:'')),...(L.length?['Still needs',...L]:halt?['Something is in the way']:[])].map((t,i)=>{const d=document.createElement(/^(The hut|Still needs)$/.test(t)?'b':'span');d.textContent=t;return d}))}
  const do_=(o,q)=>{const e=G.me();if(!e||!L_().includes(o))return;on_=o;if(q.fell){if(hypot(q.fell.x-e.x,q.fell.z-e.z)>by_(q.fell)+.8*M){if(q.go)cant.add(q.fell);return G.again()}return G.chop(q.fell)}if(q.bark)return G.strip();if(q.peel)return G.peel(q.peel);if(q.limb)return G.limb(q.limb);if(q.cut)return G.cutUp(q.cut,q.most);build(o)};
  /* he left off to drink, and the stores or the hut may be out of reach from the water: then he goes back to where he stood */
  function options(e){const L=choices(e);if(back&&(back.o.f||!L_().includes(back.o)))back=null;if(back&&!L.some(q=>q.auto)&&hypot(back.x-e.x,back.z-e.z)>2*M)L.push({n:'Carry on with the hut',now:1,auto:1,roam:1,at:{x:back.x,z:back.z},w:'*',f:()=>{back=null;G.again()}});return L}
  function choices(e){if(e.go)leave();if(mk||e.vr||e.st==='crawl')return[];const o=L_().filter(o=>o.f!==2&&away(o,e)<(o.f?PLAN.near:PLAN.wood)).sort((a,b)=>(a.f||0)-(b.f||0)||away(a,e)-away(b,e))[0];if(!o)return[];if(!o.f&&done(o)||o.f&&!edges(o).some(q=>onEdge(o,q))){settle(o);return[]}want=null;halt=false;const L=[],roam=on_===o;let q=step(o,e);
    if(q&&!q.go)L.push({n:q.fell?'Fell it for the hut':q.old?'Clear the old wood':q.old_?'Change the sticks for logs':'Work on the hut',now:1,auto:1,w:'*',f:()=>build(o)});
    else if(!o.f&&!busy(o)){
      // from the middle of it all of it is in reach: is there anything he could do if he stood closer?
      if(!q){want=null;const c={x:o.x,z:o.z},p=step(o,c),at=p&&(p.s||p.w||p.q||p.row?.[p.row.length>>1].q);if(at)q={go:{x:at.x,z:at.z}};else if(p&&!p.fell&&!p.old)q={...p,go:c}}
      const N=short(),near=away(o,e)<PLAN.near;
      if(q)L.push({n:q.fell?'Fell it for the hut':'Carry on with the hut',...(near||roam?{now:1}:{}),auto:near||roam?1:0,roam,at:q.go,w:'*',f:()=>do_(o,q)});
      else{const no=!(D().bag.axe>0)&&(inWay(o).length||!even(o)&&squares(o).some(q=>!deckAt(o,q))),s=!no&&supply(o,e,N);halt=!no&&!Object.keys(N).length;
        if(s)L.push({n:s.fell?'Fell it for the hut':s.bark?'Strip fibre for the hut':s.peel?'Peel bark for the hut':s.limb?'Strip a trunk for the hut':'Cut logs for the hut',...(near||roam?{now:1}:{}),auto:near||roam?1:0,roam,at:s.go,w:'*',f:()=>do_(o,s)});}}
    if(!o.f&&G.still()>1&&G.mine(o)&&away(o,e)<2)L.push({n:'Pull the pegs up',low:1,f:()=>G.act('',2,'grab:tug:stick',()=>{if(!L_().includes(o))return;forget(o);G.give('stick',PLAN.pegs);G.touch();G.save();G.again()})});return L}
  /* ---------------- shared with friends ---------------- */
  const keeps=['a','y','n','m','d','h','k','f','c','wk','wi'],sig=o=>[o.n,o.m,o.d,o.h||0,o.k,o.f||0,o.c||0,o.wk||0,o.wk?o.wi:0].join('.');
  const sane=d=>{for(const q of['n','m','d','h','k','f','c','wk','wi'])d[q]=max(0,floor(d[q]||0));d.n=clamp(d.n,1,PLAN.long);d.m=clamp(d.m,1,PLAN.long);if(min(d.n,d.m)>PLAN.deep||!(d.y>=-1&&d.y<=9))return false;d.a=wrap(d.a||0);d.k=min(d.k,SORTS.length-1);d.f=min(d.f,2);d.c=min(d.c,1);d.d=min(d.d,2*(d.n+d.m)-1);d.h=min(d.h,d.n*d.m-1);return true};
  /* old wood that has been cleared off is gone for everybody */let swept='';const cleared=l=>L_()?.some(o=>o.c&&across(o,l)),heard=o=>{const c=L_().filter(o=>o.c).map(o=>o.x+','+o.z).join();if(c!==swept){swept=c;G.restock()}if(o.wk)seen.set(o,D().t)};
  /* a hut still to be built near here wants its trunks whole, for walls of one long log */const wood=(x,z)=>L_().some(o=>!o.f&&hypot(o.x-x,o.z-z)<PLAN.wood*M);
  return{wood,toTree,toTrunk,keeps,sig,sane,heard,show,hide,options,offered,start,stop,frame,hearth:nook,second,third,wants,step,build,done,judge,even,cleared,inWay,leave,left,list,get marking(){return mk},get busy(){return!!on_}}}
