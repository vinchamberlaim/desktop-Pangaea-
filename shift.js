// Moving camp. Vin: "Can we not have a migrate thing where it just moves all this".
// One press at the new place: he walks to the old camp, loads up, brings it here and goes back for more until nothing is left there. All of it has been gathered already, so going for it is his job. Finding more is still the player's.
// Nothing jumps from one place to the other: he walks every metre, carries what he could carry anyway, and pulls a sled if there is one. What weighs more takes more trips. He drinks and eats on the way like anybody.
// Your thumb on the stick stops him, and one press sends him on from wherever he is. If something drove him off he goes on by himself once it is quiet.
const M=1/22,{hypot,min,max,floor,ceil,round}=Math;
// reach: how far round its middle a camp goes, in metres, the same as for everything else he uses (CHORES.reach). hop: how far he walks at a time before he looks again. cell: how coarse the way is that he has in mind for a long walk, and how coarse if that finds nothing, and most how many such squares he thinks over. deep: metres of water he won't walk through. steep: how much the ground can rise in a metre before he would sooner walk round, and before he can't. by: how near a sled has to be. puffed: out of breath he stands still until he has it back, from and to. secs: loading and unloading. lost: how often he looks for another way
export const SHIFT={reach:15,hop:18,cell:[5,2.5],most:7000,deep:.28,steep:[.8,1.7],by:12,least:10,secs:[2.4,1.8],lost:5,puffed:[.25,.7],balk:60};
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)/M;
// A way over open country from a to b, as spots to walk to one after the other, or null. ground(x,z): how high it is in metres, or null where he can't go. shun: spots that turned out to be no good
// pull: he has a sled behind him, and goes a long way round sooner than up a hill
export function trek(a,b,ground,shun=[],pull=false,C=0){if(!C){for(const c of SHIFT.cell){const W=trek(a,b,ground,shun,pull,c);if(W)return W}return null}const n=round(gap(a,b)/C);if(n<2)return[{x:b.x,z:b.z}];
  const H=new Map,N=new Map,heap=[],key=(i,j)=>(i+4096)*8192+j+4096,at=(i,j)=>[a.x+i*C*M,a.z+j*C*M],g_=(x,z)=>{const k=round(x/M*4)*131072+round(z/M*4);let h=H.get(k);if(h===undefined)H.set(k,h=ground(x,z));return h};
  const up=q=>{let i=heap.length;while(i){const p=(i-1)>>1;if(heap[p].f<=q.f)break;heap[i]=heap[p];i=p}heap[i]=q},pop=()=>{const t=heap[0],q=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=q.f)break;heap[i]=heap[c];i=c}heap[i]=q}return t};
  // a stretch is looked at every step, as a stream is narrower than a square
  const cost=(x,z,X,Z)=>{const d=hypot(X-x,Z-z)/M,m=max(1,ceil(d/.7));let c=0,h=g_(x,z);for(let i=1;i<=m;i++){const k=g_(x+(X-x)*i/m,z+(Z-z)*i/m);if(k===null||k===undefined)return Infinity;if(h!==null){const s=(k-h)*m/d;const q=s<0?-s:s;if(q>SHIFT.steep[1])return Infinity;c+=d/m*(1+(pull?12:2)*max(0,s)+max(0,-s-.4)+14*max(0,q-SHIFT.steep[0]))}else c+=d/m;h=k}for(const s of shun)if(hypot(s.x-X,s.z-Z)<C*M)c+=40;return c};
  const put=(i,j,g,p)=>{const[x,z]=at(i,j),q={i,j,x,z,g,p,f:g+hypot(b.x-x,b.z-z)/M};N.set(key(i,j),q);up(q)};put(0,0,0,null);
  for(let k=0;k<SHIFT.most&&heap.length;k++){const q=pop();if(q.shut)continue;q.shut=1;
    if(gap(q,b)<=C*1.5&&cost(q.x,q.z,b.x,b.z)<Infinity){const L=[];for(let p=q;p.p;p=p.p)L.unshift({x:p.x,z:p.z});/* every few squares is enough, if it is open in between */const W=[];let from=a,i=0;while(i<L.length){let j=i;while(j+1<L.length&&gap(from,L[j+1])<=SHIFT.hop&&cost(from.x,from.z,L[j+1].x,L[j+1].z)<=(gap(from,L[j+1]))*1.3)j++;W.push(L[j]);from=L[j];i=j+1}W.push({x:b.x,z:b.z});return W}
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){if(!u&&!v)continue;const i=q.i+u,j=q.j+v,o=N.get(key(i,j));if(o?.shut)continue;const[x,z]=at(i,j),c=cost(q.x,q.z,x,z);if(c===Infinity||o&&o.g<=q.g+c)continue;if(o)o.shut=1;put(i,j,q.g+c,q)}}
  return null}
// how much the way climbs at its steepest, over a stretch of a few metres
export function climb(a,W,ground){let most=0,from=a;const H=[];for(const b of W){const n=max(1,round(gap(from,b)));for(let i=1;i<=n;i++)H.push(ground(from.x+(b.x-from.x)*i/n,from.z+(b.z-from.z)*i/n)??0);from=b}for(let i=4;i<H.length;i++)most=max(most,(H[i]-H[i-4])/4);return most}
// The old camp: of all the places things are kept, the nearest that is out of reach from here and has something in it, with what lies round it. things: {x, z, n: how many}. middles: the fires and stores a camp stands round
export function oldCamp(here,middles,things){let best=null,bd=Infinity;const L=things.filter(o=>o.n>0&&gap(o,here)>SHIFT.reach);if(!L.length)return null;
  for(const m of middles){const d=gap(m,here);if(d>=bd||d<=SHIFT.reach*.5)continue;if(L.some(o=>gap(o,m)<=SHIFT.reach)){bd=d;best=m}}
  return best&&{x:best.x,z:best.z,d:bd,n:L.reduce((s,o)=>s+(gap(o,best)<=SHIFT.reach?o.n:0),0)}}

// G: me, now, can(e,asks) whether he is free to go, job() and keep(v) the move as it is saved: {f: old camp, t: new one, on: what he carries of it, food: how many pieces, held: the player stopped him}
// middles(), things(at) the places with something in them as {o,x,z,n}, here(e) the store or fire to bring it to, takes(o,job,sled,rise) moves what fits out of o onto him, or onto a sled if there is one, less of it the more the way climbs, and says how much, room() kilos, bag and food as he has them, sleds, spare, haul, take, drop as in quarry.js, put(job,sled) puts it all away by the new camp and says how many had no room
// ground(x,z), walk(at,then), work(secs,how,then), need(e) what he has to see to first, if anything, and do_(need), busy(), got(text)
const FULL='There’s no room here for the rest. A bigger store would hold it';
export function shifting(G){let on=null,wasGo=0;
  const end=t=>{on=null;G.keep(null);if(t)G.got(t)},rest=()=>{on=null},job=()=>G.job();
  const left=()=>{const j=job();return G.things(j.t).filter(o=>!on?.skip?.has(o.o)&&gap(o,j.f)<=SHIFT.reach&&gap(o,j.t)>SHIFT.reach)};
  const laden_=()=>{const j=job();return Object.values(j.on).some(n=>n>0)||j.food>0||!!on.sled&&G.holds(on.sled)};
  function begin(){const e=G.me();if(on||!e||!G.can(e,1))return;let j=job();if(!j){const h=G.here(e),o=h&&old(e,h);if(!o)return;G.keep(j={f:{x:o.x,z:o.z},t:{x:h.x,z:h.z},on:{},food:0,held:0})}j.held=0;on={sled:G.sleds().includes(G.haul())?G.haul():null,tries:0,shun:[],no:{}};laden_()?home():out()}
  // what there is no room for is not in left(), and neither is what he could not get to
  const done=()=>{const j=job(),skip=on?.skip;end(G.things(j.t,1).some(o=>!skip?.has(o.o)&&gap(o,j.f)<=SHIFT.reach&&gap(o,j.t)>SHIFT.reach)?FULL:skip?.size?'He couldn’t get to all of it. The rest is still there':'Everything from the old camp is here')};
  const old=(e,h)=>oldCamp(h,G.middles(),G.things(h));
  // over the country to a spot, a stretch at a time, seeing to himself in between
  function go(to,then,arm=3,miss){const me=on;let W=null;const next=()=>{if(on!==me)return;const e=G.me(),q=G.need(e);if(q&&!(G.now()-(me.no[q.n]??-1e9)<SHIFT.balk)){me.no[q.n]=G.now();me.then=next;me.t=0;G.do_(q);return}
      // the sled caught on something on the way, so he goes back for it
      if(me.sled&&me.pull&&G.haul()!==me.sled){const s=me.sled;if(!G.sleds().includes(s))return lose('The sled is gone');if(!me.caught||gap(me.caught,s)>8){me.slips=0;me.caught={x:s.x,z:s.z}}if(++me.slips>SHIFT.lost)return lose('The sled is stuck');
        /* it came in from behind, so that is where it comes out: he takes hold of it there and pulls it back a few metres, and then goes round */const back=(me.trod||[]).filter(p=>gap(p,s)>1.4),k=back.length-1,to=back[max(0,k-1-2*me.slips)];W=null;me.shun.push({x:s.x,z:s.z});
        return G.walk(k>=0&&gap(back[k],s)<4?back[k]:s,()=>{if(on!==me)return;if(!G.take(s))return G.walk(s,()=>{if(on===me){G.take(s);next()}});if(!to)return next();me.trod=back.slice(0,max(1,k-2*me.slips));G.walk(to,()=>{if(on===me)next()})})}
      if(gap(to,e)<=SHIFT.hop){return G.walk(to,()=>{if(on!==me)return;if(gap(to,G.me())>arm&&!wayOn(to))return;then()})}
      if(e.air<SHIFT.puffed[me.puff?1:0]){me.puff=1;return G.work(4,'touch:hold:=',next,'Getting his breath back')}me.puff=0;
      if(!W)W=trek(e,to,G.ground,me.shun,!!me.pull);if(!W)return lose('There is no dry way there on foot');
      while(W.length>1&&gap(W[0],e)<3)W.shift();const at=W[0];G.walk(at,()=>{if(on!==me)return;if(gap(at,G.me())>4){if(!wayOn(at))return;W=null}next()})},
      wayOn=at=>{me.shun.push({x:at.x,z:at.z});if(++me.tries>SHIFT.lost){if(miss&&gap(to,G.me())<SHIFT.hop*1.5){/* this one he can't get to, but perhaps the others */me.tries=0;me.shun=[];(me.skip??=new Set).add(miss);arrive();return false}lose('He can’t find a way there');return false}return true};next()}
  const lose=t=>{job().held=1;rest();G.got(t)};
  // off to the old camp. A sled standing by him comes along
  function out(){const j=job(),L=left();if(!L.length)return done();const e=G.me();grab(e);start(()=>{const o=near_(L,G.me());go(o,arrive,4.5,o.o)})}
  const grab=e=>{if(!on.sled&&!on.bare)on.sled=G.sleds().filter(o=>gap(o,e)<SHIFT.by&&G.spare(o)>=SHIFT.least).sort((a,b)=>gap(a,e)-gap(b,e))[0]||null},
    near_=(L,e)=>[...L].sort((a,b)=>gap(a,e)-gap(b,e))[0],
    start=then=>{const me=on;me.slips=0;me.caught=null;me.trod=[];if(me.sled&&G.haul()!==me.sled){const s=me.sled;G.walk(s,()=>{if(on!==me)return;if(!G.take(s))me.sled=null;me.pull=!!me.sled;then()})}else{me.pull=!!me.sled;then()}};
  // at one of the places there. He takes what he can, then goes to the next while there is room, and then home
  function arrive(){const me=on,e=G.me();if(!me.sled){grab(e);if(me.sled&&G.haul()!==me.sled&&gap(me.sled,e)>2.6)return start(arrive)}
    const j=job(),L=left(),o=near_(L,e);if(!o)return laden_()?home():done();if(gap(o,e)>4.5)return go(o,arrive,4.5,o.o);
    me.pull=false;if(me.sled&&G.haul()===me.sled)G.drop();
    G.work(SHIFT.secs[0],'grab:gather>stow',()=>{if(on!==me)return;if(me.sled&&me.rise===undefined){const W=trek(G.me(),j.t,G.ground,[],true);me.rise=W?climb(G.me(),W,G.ground):0;/* up a steep hill he can carry more than he can pull, and then the sled stays */if(!G.holds(me.sled)&&G.tows(me.sled,me.rise)<G.room()){me.sled=null;me.bare=1}}
      const n=G.takes(o.o,j,me.sled,me.rise);if(!n){if(laden_())return home();/* there is no room for any of it at the new camp, or it is more than he can lift */return done()}
      me.n=(me.n||0)+n;const M_=left();if(!M_.length||!G.more(me.sled,me.rise))return home();const q=near_(M_,G.me());go(q,arrive,4.5,q.o)})}
  function home(){const j=job();start(()=>go(j.t,()=>{const me=on;me.pull=false;if(me.sled&&G.haul()===me.sled)G.drop();G.work(SHIFT.secs[1],'grab:stow',()=>{if(on!==me)return;const no=G.put(job(),me.sled);if(no)return end(FULL);const n=left().reduce((s,o)=>s+o.n,0);if(n)G.got(n+' more to bring');me.tries=0;me.shun=[];out()})}))}
  return{begin,get on(){return!!on},
    // your thumb on the stick
    halt(){if(on){job().held=1;rest()}},
    step(dt,e){if(!on)return;if(e.go)return this.halt();/* where he has come with the sled */if(on.pull&&G.haul()===on.sled){const L=on.trod??=[],q=L.at(-1);if(!q||gap(q,e)>1){L.push({x:e.x,z:e.z});if(L.length>40)L.shift()}}
      if(G.busy()){on.t=0;return}
      /* between two things: what he broke off for is done, or else something drove him off */
      if(on.then){if((on.t=(on.t||0)+dt)<.3)return;const f=on.then;on.then=null;if(G.can(e,1))return f()}rest()},
    options(e){if(on||!G.can(e,1))return[];const j=job();if(j)return[{n:'Carry on moving camp',now:1,...(j.held?{}:{auto:1,roam:1}),f:begin},...(j.held?[{n:'Leave the rest at the old camp',low:1,f:()=>G.keep(null)}]:[])];
      const h=G.here(e),o=h&&old(e,h);return o?[{n:'Bring everything from your old camp',...(o.n>G.held(h)?{now:1}:{}),f:begin}]:[]}}}
