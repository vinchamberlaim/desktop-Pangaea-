// Finding a way on foot, for everything he walks to by himself: round walls and through the doorway, round trees, water too deep, drops and the fire. Vin: "You just go straight at whatever it is you think it needs to go at."
// A search over squares of a third of a metre that looks towards the goal first (A*), done a little each frame so a phone doesn't stutter, then pulled straight so he walks it like a person.
// G: foot(ax,az,bx,bz,y) what a short step costs, 1 on easy ground, more where it is heavy going and 0 where it can't be done, with the height he then stands at in foot.y. wall(ax,az,bx,bz,y) whether a wall stands between. round() what lies about to walk round: {x, z, r: metres, c: what stepping over it costs in metres, or Infinity}
const M=1/22,{hypot,min,max,floor,round,ceil}=Math;
// cell: metres. wide: how far beyond the straight line he looks for a way round. near: how close the way has to come, in metres. steps: squares looked at each frame. most: squares before he gives up. turn: how near a corner counts as round it
export const ROUTE={cell:.3,wide:14,near:1.25,steps:260,most:9000,turn:.2};
export function routes(G){
  // things lying about, in a grid of metres so a step looks only at what is near
  const about=()=>{const B=new Map;for(const o of G.round())for(let i=floor(o.x/M-o.r);i<=floor(o.x/M+o.r);i++)for(let j=floor(o.z/M-o.r);j<=floor(o.z/M+o.r);j++){const k=i+','+j,a=B.get(k);a?a.push(o):B.set(k,[o])}return B};
  // one step: its length in metres times how heavy the going is, or Infinity. You can always step away from what you are in the middle of
  function step(B,ax,az,bx,bz,y){let c=G.foot(ax,az,bx,bz,y);if(!c)return Infinity;c*=hypot(bx-ax,bz-az)/M;const L=B.get(floor(bx/M)+','+floor(bz/M));if(L)for(const o of L){const d=hypot(o.x-bx,o.z-bz);if(d<o.r*M&&d<hypot(o.x-ax,o.z-az))c+=o.c}return c}
  // what walking straight from one spot to another costs, and the height he ends at
  function line(B,ax,az,bx,bz,y){const d=hypot(bx-ax,bz-az)/M,n=max(1,ceil(d/ROUTE.cell));let c=0,x=ax,z=az;for(let i=1;i<=n&&c<Infinity;i++){const X=ax+(bx-ax)*i/n,Z=az+(bz-az)*i/n;c+=step(B,x,z,X,Z,y);if(c<Infinity)y=G.foot.y;x=X;z=Z}line.y=y;return c}
  // whether he could reach it from here: near enough, and no wall between
  const reach=(x,z,y,o,far=ROUTE.near)=>{if(hypot(o.x-x,o.z-z)>far*M)return false;const n=ceil(hypot(o.x-x,o.z-z)/M/.3)||1;for(let i=1;i<=n;i++)if(G.wall(x+(o.x-x)*(i-1)/n,z+(o.z-z)*(i-1)/n,x+(o.x-x)*i/n,z+(o.z-z)*i/n,y))return false;return true};
  // looks for a way. run(n) looks at n more squares, and is true once it is done. Then way is the corners, and whole is whether it gets there or only as near as he can
  function plan(e,o,shun=[]){const B=about(),X0=e.x,Z0=e.z,C=ROUTE.cell*M,far=max(ROUTE.wide,hypot(o.x-e.x,o.z-e.z)/M*.5+ROUTE.wide*.6)*M,lo=[min(e.x,o.x)-far,min(e.z,o.z)-far],hi=[max(e.x,o.x)+far,max(e.z,o.z)+far];for(const s of shun)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const k=floor(s.x/M+i)+','+floor(s.z/M+j),a=B.get(k);a?a.push(s):B.set(k,[s])}
    const N=new Map,heap=[],key=(i,j)=>(i+4096)*8192+j+4096,left=n=>max(0,hypot(o.x-n.x,o.z-n.z)/M-ROUTE.near);
    const up=n=>{let i=heap.length;while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p}heap[i]=n},pop=()=>{const t=heap[0],n=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=n.f)break;heap[i]=heap[c];i=c}heap[i]=n}return t};
    const s={i:0,j:0,x:e.x,z:e.z,y:e.y||0,g:0,p:null};let best=s,looked=0,P;s.h=left(s);s.f=s.h;N.set(key(0,0),s);up(s);
    const finish=(n,whole)=>{const L=[];for(let q=n;q;q=q.p)L.unshift(q);/* pulled straight wherever that is no dearer */const W=[];let a=0;while(a<L.length-1){let b=a+1;for(let c=min(L.length-1,a+40);c>a+1;c--)if(line(B,L[a].x,L[a].z,L[c].x,L[c].z,L[a].y)<=(L[c].g-L[a].g)*1.02+.05){b=c;break}W.push({x:L[b].x,z:L[b].z});a=b}P.way=W;P.whole=whole;P.done=true;P.looked=looked;P.long=n.g;return true};
    return P={way:null,whole:false,done:false,run(n=ROUTE.steps){if(P.done)return true;while(n-->0){if(!heap.length||looked>=ROUTE.most)return finish(best,false);const q=pop();if(q.shut)continue;q.shut=1;looked++;if(q.h<best.h-.2)best=q;if(!q.h&&reach(q.x,q.z,q.y,o))return finish(q,true);
      for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){if(!di&&!dj)continue;const i=q.i+di,j=q.j+dj,x=X0+i*C,z=Z0+j*C;if(x<lo[0]||z<lo[1]||x>hi[0]||z>hi[1])continue;const k=key(i,j);let m=N.get(k);if(m?.shut)continue;const c=step(B,q.x,q.z,x,z,q.y);if(c===Infinity)continue;const g=q.g+c;if(m&&m.g<=g)continue;const n={i,j,x,z,y:G.foot.y,g,p:q};n.h=left(n);n.f=g+n.h;if(m)m.shut=1;N.set(k,n);up(n)}}return false}}}
  // takes him to one thing, which may move. tick() once a frame: {to} where to walk now, {wait} while he looks for a way, {there}, or {none:1} when this is as near as he gets
  function walker(){let o=null,P=null,at=0,t=0,was=null,stuck=0,tries=0,shun=[],aim=null,sure=0;
    const plan_=e=>{P=plan(e,o,shun);at=0;aim={x:o.x,z:o.z};stuck=0;was=null};
    return{go(to){o=to;P=null;tries=0;shun=[];was=null;stuck=0;sure=0},tick(dt,e,arm){if(!o)return{none:1};if(reach(e.x,e.z,e.y,o,arm))return{there:1};
      if(!P||P.done&&hypot(o.x-aim.x,o.z-aim.z)>.5*M)plan_(e);if(!P.done&&!P.run())return{wait:1};
      const W=P.way;/* a wall put up or a tree down since he looked: every so often he makes sure of the next stretch */if((t-=dt)<=0){t=.2;if(at<W.length){const B=about();while(at<W.length-1&&hypot(W[at].x-e.x,W[at].z-e.z)<1.5*M&&line(B,e.x,e.z,W[at+1].x,W[at+1].z,e.y)<=hypot(W[at+1].x-e.x,W[at+1].z-e.z)/M*1.25)at++;sure=line(B,e.x,e.z,W[at].x,W[at].z,e.y)===Infinity?sure+1:0;if(sure>1){sure=0;if(++tries>4)return{none:1};plan_(e);return{wait:1}}}}
      while(at<W.length&&hypot(W[at].x-e.x,W[at].z-e.z)<ROUTE.turn*M)at++;if(at>=W.length){if(P.whole&&tries<4){/* pushed aside on the last step */tries++;plan_(e);return{wait:1}}return{none:1}}
      /* walking on the spot: something is there that he didn't see. He remembers where and looks for another way */
      if(!was||hypot(e.x-was.x,e.z-was.z)>.3*M){was={x:e.x,z:e.z};stuck=0}else if((stuck+=dt)>1.7){const d=hypot(W[at].x-e.x,W[at].z-e.z)||1;shun.push({x:e.x+(W[at].x-e.x)/d*.45*M,z:e.z+(W[at].z-e.z)/d*.45*M,r:.5+.25*tries,c:12});if(++tries>4)return{none:1};plan_(e);return{wait:1}}
      return{to:W[at]}},get plan(){return P}}}
  return{plan,walker,reach}}

// For an animal that is stopped by water, a bank or a wall: a short look round for a way that leads nearer to where it was going, not all the way there. can(ax,az,bx,bz) says whether it can walk that stretch.
// step: how far apart the spots are that it looks at. gain: how much nearer the way has to bring it. Gives the corners of the way, or null if there is none
const WAYS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
export function skirt(can,x0,z0,tx,tz,step,gain,most=420){const aim=max(hypot(tx-x0,tz-z0)-gain,step*1.5),seen=new Map,open=[],key=(i,j)=>i*4096+j;
  const put=(i,j,g,from)=>{const x=x0+i*step,z=z0+j*step,d=hypot(tx-x,tz-z),n={i,j,x,z,g,d,f:g+d,from};seen.set(key(i,j),n);open.push(n)};put(0,0,0,null);
  let end=null;for(let n=0;n<most&&open.length;n++){let m=0;for(let i=1;i<open.length;i++)if(open[i].f<open[m].f)m=i;const c=open[m],l=open.pop();if(l!==c)open[m]=l;if(seen.get(key(c.i,c.j))!==c)continue;if(c.d<aim&&c.from){end=c;break}
    for(const[u,v]of WAYS){const i=c.i+u,j=c.j+v,g=c.g+hypot(u,v)*step;if((seen.get(key(i,j))?.g??Infinity)<=g+1e-9)continue;if(can(c.x,c.z,x0+i*step,z0+j*step))put(i,j,g,c)}}
  if(!end)return null;let L=[];for(let c=end;c.from;c=c.from)L.unshift([c.x,c.z]);
  const P=[];let at=[x0,z0];while(L.length){let k=min(L.length,9)-1;while(k>0&&!can(...at,...L[k]))k--;at=L[k];P.push(at);L=L.slice(k+1)}return P}
