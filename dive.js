// Diving for shellfish: down to the bottom on one breath, whatever lies there comes up with him, and once in a while there is a pearl in it.
// camp.js calls diving() once with what it needs to know about the world. life.js moves the body: under is how far below the surface he has gone, in the game's own units.
// What rests on something real: Korean sea women in water of about 5 m stay down some 32 seconds and rest 46 (Park and others). The oldest loose pearls from bivalves are Late Triassic (Li and others, 2016).
// Gryphaea, a thick curled oyster, lay on soft sea beds from the Triassic on. Pinna, a fan-shaped shell stood on its point in the mud, goes back to the Permian, and living ones make pearls. The river mussel is from the cast, and living ones of its order make pearls too.
// Where they lie, how many there are, how fast he learns and how often there is a pearl are guesses. Real pearls are far rarer.
import {knack} from './rules.js?v=1896300000';
const {hypot,min,max,floor,random,sin,cos,PI}=Math,U=22,M=1/U;
export const DIVE={
  least:1.9,float:1.21, // metres of water to dive in, and how deep you float in it
  down:.8,up:1.15,      // metres a second
  hold:25,longest:120,  // seconds on one breath for a beginner, and the most anybody gets to
  deepest:5,sink:18,    // how far down a beginner gets before the ears hurt, and how much further practice takes you, in metres
  spare:4,rest:14,      // seconds of breath he keeps in hand, always, and how long it takes to get all of it back
  again:.5,             // how much of it he wants before he goes again
  pace:1.6,             // how much faster he goes under water than swimming on top
  reach:1.1,see:[9,4],  // metres: how near a shell has to be, and how far you see by day and by night
  back:2880};           // seconds before others have settled where you took some
// n: how many lie together. secs: to work them loose. pearl: how often there is one in a shell, and which
export const SHELLS={
  Gryphaea:{n:[1,3],secs:1.5,pearl:.03,kind:'pearl',look:'oysters',one:'oyster'},
  Pinna:{n:[1,2],secs:2.4,pearl:.09,kind:'darkpearl',look:'fans',one:'fan shell'},
  Rhaetavicula:{n:[2,3],secs:1.2,pearl:.012,kind:'pearl',look:'clams',one:'clam'},
  Antediplodon:{n:[1,3],secs:1.2,pearl:.04,kind:'pearl',look:'rivermussels',one:'mussel'}};
export const holdFor=(l,tank=1)=>min(DIVE.longest,DIVE.hold*(1+l/20)*Math.sqrt(tank)),depthFor=l=>DIVE.deepest+DIVE.sink*knack(l);
// what is in a handful from the shallows, or from a dive: how many pearls
export const pearls=(id,n,dice=random)=>{let k=0;for(let i=0;i<n;i++)if(dice()<(SHELLS[id]?.pearl||0))k++;return k};
// What lies in one square of the bottom, the same for everybody. They live in beds, so whole stretches have none
const CELL=2.5*M,BED=5;
export function bedAt(i,j,luck,sea){const I=floor(i/BED),J=floor(j/BED);if(luck(I*.137+.3,J*.173+.7,31.7)>.6)return null;const a=i*.0137+.31,b=j*.0173+.73;if(luck(a,b,17.3)>.7)return null;
  const s=luck(I*.137+.3,J*.173+.7,53.9),id=!sea?'Antediplodon':s<.55?'Gryphaea':s<.85?'Pinna':'Rhaetavicula',[lo,hi]=SHELLS[id].n;
  return{id,key:'v'+i+','+j,n:lo+floor(luck(a,b,71.1)*(hi-lo+.999)),x:(i+.2+.6*luck(a,b,23.1))*CELL,z:(j+.2+.6*luck(a,b,41.9))*CELL,a:luck(a,b,11.3)*6.28}}

export const shapes=({T,paint,fuse,lump})=>{
  // half a shell, hollow side down, with its growth rings
  const valve=(l,w,h,c)=>fuse([1,.82,.6].map((s,i)=>paint(new T.SphereGeometry(1,12,6,0,2*PI,0,PI/2).scale(l*s,h*(1+.12*i),w*s).translate(l*(1-s)*-.35,.002*i,0),c[i%c.length],.14)));
  const oyster=(s=1)=>fuse([paint(new T.SphereGeometry(1,12,8).scale(.085*s,.05*s,.065*s).translate(0,.035*s,0),'#6b675c',.22),paint(new T.TorusGeometry(.035*s,.024*s,6,10,4).translate(-.075*s,.055*s,0),'#5b574d',.2),paint(new T.CylinderGeometry(.062*s,.066*s,.012*s,12).scale(1.05,1,.85).translate(.012*s,.078*s,0),'#8b8573',.2)]);
  const fan=(h,c)=>fuse([1,-1].map(q=>paint(new T.CylinderGeometry(h*.36,.012,h,12,4,false).scale(1,1,.2).rotateX(q*.07).translate(0,h/2,q*.012),c,.22)));
  const many=(f,P)=>fuse(P.map(([x,z,a,s])=>f(s).rotateY(a).translate(x,-.008,z)));
  return{oysters:()=>many(oyster,[[0,0,.4,1.25],[.17,.09,2.3,1],[-.12,.15,4.1,1.1],[.06,-.17,5.2,.85]]),
    fans:()=>fuse([[0,0,.2,.34,.1],[.16,.08,1.3,.27,-.12],[-.1,.14,2.5,.22,.16]].map(([x,z,a,h,t],i)=>fan(h,i%2?'#7d5a3c':'#8f6b45').rotateZ(t).rotateY(a).translate(x,-.05,z))),
    clams:()=>many(s=>valve(.055*s,.045*s,.028*s,['#b7a583','#9d8b6b']),[[0,0,0,1.2],[.1,.06,2,1],[-.09,.08,4,1.1],[.03,-.11,1,.9],[-.1,-.06,5.4,1]]),
    rivermussels:()=>many(s=>valve(.09*s,.042*s,.034*s,['#3c3a2c','#57523a']),[[0,0,.3,1.1],[.12,.1,1.8,1],[-.13,.06,3.6,1.05],[.02,-.13,5,.9]])}};

export function diving(G){
  const {ht,wl}=G,D=()=>G.data(),lv=()=>G.level(),deep=(x,z)=>(wl(x,z)-ht(x,z))*U; // metres of water
  let way='',haul=null,work=null,t0=0,hurt=0,safe=null,full=0;const live=new Map;let lookT=0;
  const beds=(e,far)=>{const L=[],r=Math.ceil(far*M/CELL),I=floor(e.x/CELL),J=floor(e.z/CELL),d=D();for(let i=I-r;i<=I+r;i++)for(let j=J-r;j<=J+r;j++){const x=(i+.5)*CELL,z=(j+.5)*CELL;if(hypot(x-e.x,z-e.z)>(far+2)*M||deep(x,z)<DIVE.least-.3)continue;const o=bedAt(i,j,G.luck,G.salt(x,z));if(o&&!(d.t-d.taken[o.key]<DIVE.back)&&deep(o.x,o.z)>=DIVE.least-.3&&!G.iced(o.x,o.z))L.push(o)}return L};
  function show(L){const want=new Set(L.map(o=>o.key));for(const[k,m]of live)if(!want.has(k)){G.remove(m);live.delete(k)}for(const o of L)if(!live.has(o.key))live.set(o.key,G.mesh(SHELLS[o.id].look,o.x,o.z,o.a))}
  const clear=()=>show([]),able=e=>!e.vr&&!e.dead&&!e.up&&!e.face&&!e.lie&&!e.held&&deep(e.x,e.z)>=DIVE.least&&!G.iced(e.x,e.z)&&G.inside(e.x,e.z);
  function begin(){const e=G.me();if(!e||way||!able(e)||(e.breath??1)<DIVE.again)return;way='down';e.under=1e-4;e.breath??=1;haul={};work=null;t0=0;hurt=0;full=0;safe=[e.x,e.z];G.wash(e.x,e.z,.7);G.gest('swim',.9);G.touch()}
  const rise=()=>{if(way==='down'){way='up';work=null;G.touch()}};
  // back on top. This is where he opens what he has
  function surface(e){const s=t0,h=haul;way='';e.under=0;haul=work=null;G.wash(e.x,e.z,.8);G.gasp();G.practise('dive',s/10);G.practise('fit',.3);
    const L=Object.keys(h||{}).filter(id=>h[id]);if(L.length){const what='+ '+L.map(id=>h[id]+' '+SHELLS[id].one+(h[id]>1?'s':'')).join(', ');let one='';for(const id of L)for(let n=pearls(id,h[id]);n--;)if(G.give(SHELLS[id].kind))one=SHELLS[id].kind;G.got(what);if(one)G.pearl(one)}G.touch()}
  // somebody pulled out of the water, killed, or grabbed. Nothing is left half done
  function stop(){const e=G.me();if(e)e.under=0;way='';haul=work=null;clear()}
  // whatever lies within reach. It takes a moment, and comes along by itself
  function gather(dt,e,L){if(work&&(!live.has(work.o.key)||hypot(work.o.x-e.x,work.o.z-e.z)>DIVE.reach*1.3*M))work=null;
    if(!work){let g=null,bd=DIVE.reach*M;for(const o of L){const d=hypot(o.x-e.x,o.z-e.z);if(d<bd&&live.has(o.key)){bd=d;g=o}}if(!g)return;if(G.foodRoom()<1){if(!full){full=1;G.got('You can’t carry any more food')}return}work={o:g,t:SHELLS[g.id].secs};G.gest('grope',SHELLS[g.id].secs)}
    if((work.t-=dt)>0)return;const o=work.o;work=null;let n=0;while(n<o.n&&G.takeFood({from:o.id,diet:'bug',f:1,c:0}))n++;if(!n)return;haul[o.id]=(haul[o.id]||0)+n;D().taken[o.key]=D().t;G.remove(live.get(o.key));live.delete(o.key);G.got('+ '+n+' '+SHELLS[o.id].one+(n>1?'s':''));G.practise('dive',.4);G.touch()}
  let near=[];
  function step(dt,e){const D_=deep(e.x,e.z),in_=D_>1.3&&!e.vr;if((lookT-=dt)<0){lookT=.4;near=in_&&!e.dead?beds(e,DIVE.see[0]):[];show(near)}
    if(!way){if((e.breath??1)<1)e.breath=min(1,e.breath+dt/DIVE.rest);if(e.under)e.under=0;return}
    if(e.dead||e.held||e.vr||e.up||e.face)return stop();
    // no way through from under ice or past the end of the world
    if(G.iced(e.x,e.z)||!G.inside(e.x,e.z)){[e.x,e.z]=safe;e.vx=e.vz=0;rise()}else safe=[e.x,e.z];
    const l=lv(),floor_=max(0,D_-DIVE.float),most=depthFor(l),hold=holdFor(l,G.tank());t0+=dt;e.breath=max(0,e.breath-dt/hold*(e.v>.012?1.15:.9));
    if(way==='down'){const to=min(floor_,most);e.under=min(to*M,e.under+DIVE.down*dt*M);if(floor_<.35)rise();else if(most<floor_-.3&&e.under>=to*M-1e-6){if(!hurt)G.tell('Your ears hurt too much to go any deeper.',4000);hurt+=dt;if(hurt>1.2)rise()}
      // he always leaves himself enough to get back up
      if(e.breath*hold<e.under*U/DIVE.up+DIVE.spare||e.red>.9)rise();
      if(way==='down'&&D_-DIVE.float-e.under*U<.45)gather(dt,e,near);else work=null}
    else{e.under=min(floor_*M,e.under-DIVE.up*dt*M);if(e.under<=1e-4)surface(e)}}
  // what you can do. With shells below him it is worth a place at the top of the list
  function options(e){if(way)return way==='down'?[{n:'Come up',first:2,now:1,go:1,f:rise}]:[];if(!able(e)||(e.breath??1)<DIVE.again)return[];const some=G.foodRoom()>0&&near.some(o=>live.has(o.key)&&hypot(o.x-e.x,o.z-e.z)<6*M);return[{n:some?'Dive for shellfish':'Dive',now:some?1:0,go:1,low:some?0:1,f:begin}]}
  return{options,step,stop,rise,begin,get on(){return!!way},get way(){return way},get near(){return near}}}
