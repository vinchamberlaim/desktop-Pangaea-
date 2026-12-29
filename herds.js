// The big plant-eaters move with the seasons, and some hunters go after them. Nothing in here draws anything.
// In the dry season they stay by the rivers and lakes, where there is still water and green food. When the rains come and the higher ground
// greens up they leave for it, and come back when it dries out.
// How sure is this? The strong wet and dry seasons are well supported by the rocks (Dubiel and others 1991, on the Pangaean megamonsoon).
// That plant-eating dinosaurs migrated is known from the chemistry of Camarasaurus teeth (Fricke and others 2011), some 60 million years later.
// For the animals here it is a guess, from that, from their size and from what large plant-eaters do today where the rain is seasonal.
const {hypot,min,max,abs,random,sin,cos,floor,PI}=Math,rnd=(a,b)=>a+random()*(b-a);
import {TRAITS} from './traits.js?v=1825300000';
export const RULES={  // who goes is in traits.js: migrates
  spread:25,       // days. Each region sets off up to this long before or after the season turns, so they don't all go at once
  kinds:2,         // days between the first kind to leave and the last, within a region
  behind:1.5,      // days that hunters hang back
  far:[1.4,3.2]};  // how far they go, along the way they walk. 1 is 22 m; everything here is squeezed to fit a desk
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>15,2246822507);return((h^h>>>13)>>>0)/4294967296};

export function herds(G){
  const {beasts,REG,ht,slope,wetAt,coast,felt}=G,C=.1,H=2.8,N=Math.round(2*H/C)+1,co=i=>-H+i*C,ROADS={};
  // ground a big animal can cross at any state of the tide
  const good=(x,z)=>{for(const[a,b]of[[0,0],[.04,0],[-.04,0],[0,.04],[0,-.04]]){const h=ht(x+a,z+b);if(h<.006||slope(x+a,z+b)>.62||felt(x+a,z+b)>.02)return false}return true};
  const OPEN=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)OPEN[j*N+i]=good(co(i),co(j))?1:0;
  // the easiest way from one spot to everywhere it can reach
  function reach(s){const D=new Float32Array(N*N).fill(1e9),P=new Int32Array(N*N).fill(-1),Q=[s];D[s]=0;while(Q.length){let b=0;for(let i=1;i<Q.length;i++)if(D[Q[i]]<D[Q[b]])b=i;const k=Q[b];Q[b]=Q.at(-1);Q.pop();const i=k%N,j=k/N|0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){if(!u&&!v)continue;const a=i+u,c=j+v;if(a<0||c<0||a>=N||c>=N)continue;const q=c*N+a;if(!OPEN[q]||u&&v&&(!OPEN[j*N+a]||!OPEN[c*N+i]))continue;const d=D[k]+C*hypot(u,v)*(1+1.5*slope(co(a),co(c)));if(d<D[q]-1e-6){if(D[q]>1e8)Q.push(q);D[q]=d;P[q]=k}}}return{D,P}}
  for(const r in REG){if(r==='W')continue;const[cx,cz]=REG[r].at;let s=-1,bs=9;for(let k=0;k<N*N;k++)if(OPEN[k]){const x=co(k%N),z=co(k/N|0),w=wetAt(x,z),d=hypot(x-cx,z-cz)+max(0,w-.25);if(d<bs){bs=d;s=k}}if(s<0)continue;
    const{D,P}=reach(s);let e=-1,es=-9;for(let k=0;k<N*N;k++){if(D[k]<RULES.far[0]||D[k]>RULES.far[1])continue;const x=co(k%N),z=co(k/N|0),w=wetAt(x,z);if(w<.3||coast(x,z)<.3||ht(x,z)>.34)continue;let room=0;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++)room+=OPEN[k+v*N+u]||0;const other=min(9,...Object.keys(REG).filter(q=>q!==r).map(q=>hypot(REG[q].at[0]-x,REG[q].at[1]-z))),q=room/49+.5*min(1,w)+.3*min(1,other)+.6*D[k]/RULES.far[1];if(q>es){es=q;e=k}}
    if(e<0)continue;const way=[];for(let k=e;k>=0;k=P[k])way.push([co(k%N),co(k/N|0)]);way.reverse();const road=way.filter((p,i)=>i%2===0||i===way.length-1);ROADS[r]={road,dry:road[0],wet:road.at(-1)}}

  const goes=b=>{const t=TRAITS[b.id];if(!t?.migrates||b.dom!=='land'||b.bad&&!b.away||!ROADS[b.row[3]])return 0;return t.eatsMeat?2:1};
  const list=[];
  // one that lives in the hills and rivers of the first map, come back from the notes in foodweb.js. at: which end of its journey it was at
  function enlist(b,at,home){if(!goes(b)||!b.home||hypot(b.home[0],b.home[1])>3)return;if(!list.includes(b))join(b);else b.season={...seasonOf(b)};if(!b.season)return;if(home)b.season.home=home;if(at)b.season.at=at}
  const seasonOf=b=>{const r=b.row[3];return{g:goes(b),r,home:[...b.home],off:(hash('road'+r)*2-1)*RULES.spread+(hash(b.id)-.5)*RULES.kinds+(goes(b)===2?RULES.behind:0),at:'dry'}};
  const join=b=>{if(!goes(b)||!b.home)return;b.season=seasonOf(b);list.push(b)};for(const b of beasts)if(!b.away)enlist(b);
  // where the calendar says it should be, and how many days ago that changed
  const due=(b,d)=>{const Y=G.year,t=((d-b.season.off)/Y-G.wettest+1.25)%1;return t<.5?{to:'wet',ago:t*Y}:{to:'dry',ago:(t-.5)*Y}};
  function settle(b,to){const s=b.season;s.at=to;b.trek=null;b.home=to==='wet'?[...ROADS[s.r].wet,.6]:[...s.home]}
  function place(b,to){settle(b,to);const p=b.spot();if(p){[b.x,b.z]=p;b.q=[];b.with=null;b.lf=-9}}
  let T=0;function step(dt){if((T-=dt)>0)return;T=2;const d=G.today();for(const b of list){if(!b.season||b.dead||b.bad||G.mine&&!G.mine(b))continue;const s=b.season,w=due(b,d);if(w.to===(b.trek?b.trek.to:s.at))continue;
      // away while the game was shut, or turned round half way: it has long since arrived
      if(w.ago>2.5&&!b.near){place(b,w.to);continue}
      const R=ROADS[s.r].road;b.trek={to:w.to,road:w.to==='wet'?R:[...R].reverse(),i:0,n:0};snap(b)}}
  function snap(b){const t=b.trek;let bd=9;t.road.forEach((p,i)=>{const d=hypot(p[0]-b.x,p[1]-b.z);if(d<bd){bd=d;t.i=i}});t.n=0}
  // called when it next decides what to do. Gives false if it has nothing to do with the journey just now
  function walk(b,add,go){const t=b.trek,s=b.season;if(t.i<t.road.length&&hypot(t.road[t.i][0]-b.x,t.road[t.i][1]-b.z)>.75&&t.n>1)snap(b);
    while(t.i<t.road.length&&(hypot(t.road[t.i][0]-b.x,t.road[t.i][1]-b.z)<.17||t.n>3)){t.i++;t.n=0}
    if(t.i>=t.road.length){settle(b,t.to);add('look',rnd(2,4),t.to==='wet'?'Arrived on fresh ground':'Back by the water');return true}
    // the ones in front wait for the ones behind
    let last=t.i,mates=0;for(const o of list)if(o!==b&&o.id===b.id&&!o.dead&&o.trek?.to===t.to){mates++;last=min(last,o.trek.i)}
    if(t.i>last+1&&(t.w=(t.w||0)+1)<5){add('look',rnd(3,6),'Waiting for the others to catch up');return true}t.w=0;
    const[x,z]=t.road[t.i];t.n++;let p=null;for(let i=0;i<14&&!p;i++){const a=rnd(0,2*PI),r=rnd(0,.09+i*.006),q=[x+cos(a)*r,z+sin(a)*r];if(b.ok(...q)&&!G.solid(q[0],q[1],b.size*.13,b.size))p=q}
    if(!p){t.i++;return walk(b,add,go)}
    go(p,s.g===2?'Trailing the herds':(mates?'On the move with the herd, ':'On the move, ')+(t.to==='wet'?'making for higher ground':'heading back to the water'),1.1);
    if(random()<.16)add(s.g===2?'sniff':'eat',rnd(3,6),s.g===2?'Checking the ground for scent':'A few mouthfuls on the way');return true}
  // put everything where the calendar has it, for when the game opens
  function start(){const d=G.today();for(const b of list)if(b.season&&!b.away&&due(b,d).to!==b.season.at)place(b,due(b,d).to)}
  return{join,enlist,step,walk,start,due,roads:ROADS,list}}
