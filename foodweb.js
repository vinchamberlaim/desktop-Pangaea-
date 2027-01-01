// Who is hungry, who eats whom, who is born and who dies. It draws nothing and knows no animal by name: everything comes from its sheet in traits.js.
// Each animal gets hungry at its own rate and has to find something to eat. Well fed, it breeds. With nothing to eat, it starves.
// Nothing here steers the numbers. Booms, crashes, infestations and hunters gone desperate come out of that by themselves.
// Two things are not hunger and births, because a phone holds only a small piece of the land at once:
//   - animals wander in from outside, slowly, when there are fewer of their kind than usual and there is food for them (COMEBACK)
//   - there is a most of each kind, and of all of them together, that a phone can carry (TOP)
//
// The world is 5 km across, in patches of 68 m. Who lives in a patch is settled the first time anybody comes near it, by how well its country suits each kind,
// so different places have different animals. The ones on the land round you are out and about. The rest are notes in their patch: what they are, where,
// how old and how hungry. Come back days later and they are older, and some have gone and others taken their place.
//
// Plants, bugs and small water life are only numbers, one of each for every patch, where 1 is the usual amount. The animals nobody is near:
// each is looked at about once a second, and a hunter's search for prey happens only when it's hungry.
// Hunger: 0 is full, 1 is hungry and looking, 2 is dead. All times are in days of this world, and a day is about five minutes.
import {sleeps,asleep,SLEEP,thirst,chill,DRINK} from './winter.js?v=1919300000';
import {RESPITE} from './rules.js?v=1919300000';
import {tenant} from './caves.js?v=1919300000';
import {TRAITS,COUNTRY,fits} from './traits.js?v=1919300000';
const {hypot,min,max,abs,random,floor,sin,cos,round,ceil,sqrt,exp,PI}=Math,rnd=(a,b)=>a+random()*(b-a),clamp=(v,a=0,b=1)=>min(b,max(a,v)),M=1/22;
export const RULES={
  scale:1,          // every territory times this. They are far smaller than in life, so that a place with its own animals is never far off
  comeback:6,      // days, on average, before a stranger of a missing kind wanders in
  shoal:3,          // how many fish under 1.2 m there are in rivers and lakes for each one in the numbers in cast.js, as every one that is caught is one of them
  spawn:1.5,        // days, on average, before a missing fish has grown up out of the small fry there. More fry, sooner
  top:620,          // most animals the map holds at once
  gorge:-.3,        // how far past full a big meal can take one
  meal:.08,         // the share of its own weight that takes an animal from hungry to full
  finds:1.5,        // food it can gather in a day when things are as usual, against what it burns
  catch:.3,         // how often a fish that is caught up with is really caught. The rest dart off
  senses:3.2,       // metres at which a one-metre animal is noticed, times how sharp the hunter's sight, hearing and smell are together
  tempers:3,        // how many times a day two rivals close together would come to blows, if nothing held them back
  edge:2.85,        // map units: how far from the middle of the land round you strangers walk in
  crowd:115,        // most animals to a patch, when it is first lived in
  choosy:1.7,       // how much more a kind is found in the country that suits it best than in country that suits it half as well
  near:2.94,far:3.25, // map units from the middle: animals come out of the notes within the first, and go back into them beyond the second
  kept:120,         // patches remembered between visits
  recall:3,         // days it takes for where hunters and people have been to stop counting for much. A guess
  save:15};         // seconds between saves
const PS=3.1,GRID=10; // a patch, in map units, and how many spots along each side of it are looked at

// With several phones, G.mine(b) says whether this phone runs that animal, and G.boss() whether it's the one that keeps the plants, bugs and arrivals.
// What has to go along when an animal changes phones: grow hunger home child age span sex away tried, and season's home and at
export const CARRY=['grow','hunger','dry','home','child','age','span','sex','away','tried'];
const hash=(i,j,k=0)=>{let h=Math.imul(i+1024,73856093)^Math.imul(j+1024,19349663)^Math.imul(k+7,83492791);h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296};

export function foodweb(G){
  const {beasts,BIG,BUGS,DAY}=G,sheet=b=>TRAITS[b.id],row=Object.fromEntries(BIG.map(r=>[r[0],r])),here=r=>r==='W'?'W':'L';
  const alive=b=>!b.dead&&!b.bad,count={},log={born:{},came:{},eaten:{},starved:{},old:{},left:{},fights:{},rival:{},you:{},other:{}},note=(k,id)=>log[k][id]=(log[k][id]||0)+1;
  // how many times its usual reach it will go to when it is starving
  const want=b=>clamp(b.hunger-1),stretch=b=>1+(sheet(b).roams-1)*want(b),reach=b=>sheet(b).range*M*RULES.scale*stretch(b);

  /* ---------------- the small things, as numbers ---------------- */
  // green: plants. fry: small fish and shrimps in rivers and lakes, salt: the same in the sea. bugs: one number for each kind. 1 is the usual amount
  const INFO=BUGS.map((r,i)=>{const s=TRAITS[r[0]];return{id:r[0],i,s,sea:s.realm==='sea',wet:s.realm==='lake'||s.realm==='sea',mood:rnd(-.2,.2)}}),LEV=['green','fry','salt'];
  const mean=(p,f)=>{let s=0,n=0;for(const q of INFO)if(f(q)){s+=p.bugs[q.i];n++}return n?s/n:1},dryQ=q=>!q.wet,lakeQ=q=>q.wet&&!q.sea,seaQ=q=>q.sea;
  const tally=p=>{p.insects=mean(p,dryQ);p.water=.5*p.fry+.5*mean(p,lakeQ);p.sea=.5*p.salt+.5*mean(p,seaQ)};

  /* ---------------- the land, in patches ---------------- */
  const LAND=new Map,ix=v=>floor(v/PS)+1,today=()=>G.date();
  function patch(i,j){const k=i+','+j;let p=LAND.get(k);if(!p){p={k,i,j,x:(i-.5)*PS,z:(j-.5)*PS,green:1,fry:1,salt:1,bugs:new Float32Array(INFO.length).fill(1),notes:new Map,t:today(),done:0,news:0};tally(p);LAND.set(k,p)}return p}
  const land=(x,z)=>patch(ix(x),ix(z));
  // where each sort of animal can be. o is one spot: how high the ground is, how far to fresh water, how far inland, how thick the trees
  const STANDS={sea:o=>o.co<-.08&&o.h<-.07,lake:o=>o.co>-.03&&o.fr<.02&&o.h<-.022,shore:o=>o.co>-.05&&o.fr<.1&&o.h<.03,air:o=>1,tree:o=>o.w>.3&&o.h>.01,land:o=>o.h>.012&&o.co>0};
  // about how many spots there are of each sort in the part of the first map that its animals live on, which is what the numbers in cast.js were made for
  const USUAL={sea:55,lake:7,shore:16,air:150,tree:60,land:130};
  const KNOWN=BIG.filter(r=>r[1]!=='man').map((r,n)=>({id:r[0],r,n,s:TRAITS[r[0]],v:Float32Array.from(COUNTRY,c=>TRAITS[r[0]].suits[c]||0)}));
  // who lives in a patch: hope[id] is how many, and spots[id] where each of them, or each herd, has its home. The same on every phone
  function survey(p){if(p.hope)return p;p.hope={};p.homes=[];let q=0,z_=0,tops=0;const R=()=>hash(p.i,p.j,++q),few=(id,s)=>{const m=G.menace?.(id);return m?(m>1?RESPITE.few:RESPITE.some)[s.realm]??1:1},
      // which of n hunters are really there, whole groups at a time. The rest of the place comes out the same as if they all were
      Q=()=>hash(p.i,p.j,1e5+ ++z_),thin=(id,s,n,g)=>{const f=few(id,s),top=G.menace?.(id)>1;let on=true;return Array.from({length:n},(_,m)=>{if(m%g===0||!s.groups){on=f>=1||Q()<f&&!(top&&tops>=RESPITE.apart);if(on&&top)tops++}return on})};
    // the first map keeps the animals it has always had
    if(p.i>=0&&p.i<=1&&p.j>=0&&p.j<=1){for(const{id,r,s}of KNOWN){const[x,z]=G.region(r[3]);if(ix(x)!==p.i||ix(z)!==p.j)continue;const IN=thin(id,s,r[4],r[4]);if(IN.some(v=>v))p.hope[id]=IN.filter(v=>v).length;const far=r[3]==='W'?1.25:r[2]>3?.95:.75;let a=0,d=0;for(let n=0;n<r[4];n++){if(!n||!s.groups){a=R()*2*PI;d=sqrt(R())*far}if(IN[n])p.homes.push([id,x+cos(a)*d,z+sin(a)*d,r[2]>3?.95:.75])}}}
    const O=[];for(let b=0;b<GRID;b++)for(let a=0;a<GRID;a++){const x=(p.i-1+(a+.5)/GRID)*PS,z=(p.j-1+(b+.5)/GRID)*PS;if(p.homes.length&&hypot(x,z)<2.75)continue;const o=G.look(x,z);o.x=x;o.z=z;o.c=COUNTRY.map(k=>o.blend[k]);O.push(o)}
    const reg=G.regionAt(p.x,p.z),L=[],ON={};for(const k in STANDS)ON[k]=O.filter(STANDS[k]);let all=0;
    for(const{id,r,s,v,n:q}of KNOWN){const on=ON[s.realm];if(!on?.length)continue;let W=0;const w=on.map(o=>{let f=0;for(let k=0;k<v.length;k++)f+=v[k]*o.c[k];return W+=f**RULES.choosy});if(W<.5)continue;
      // the same country a few hundred metres on has some of the same animals and some others
      const n=G.vary(p.x,p.z,q*7.31),e=min(r[4]*1.2,r[4]*W/USUAL[s.realm]*(here(r[3])==='W'||r[3]===reg?1:.45)*(.15+1.9*n));if(e<.03)continue;L.push([id,r,s,on,w,W,e]);all+=e}
    const room=max(0,RULES.crowd-p.homes.length)/max(1,all),k=min(1,room);
    for(const[id,r,s,on,w,W,e]of L){const g=s.groups?max(2,round(r[4]*.7)):1,n=g*floor(e*k/g+R());if(!n)continue;const IN=thin(id,s,n,g);if(IN.some(v=>v))p.hope[id]=(p.hope[id]||0)+IN.filter(v=>v).length;let o=null;for(let m=0;m<n;m++){if(!m||!s.groups){const t=R()*W;o=on[max(0,w.findIndex(v=>v>=t))]}const hx=o.x+(R()-.5)*.25,hz=o.z+(R()-.5)*.25;if(IN[m])p.homes.push([id,hx,hz,.3])}}
    // more of the smaller fish in fresh water. Last, and with dice of their own, so that everybody else lives where they always did
    {let n=0;for(const[id,x,z,far]of[...p.homes]){if(row[id][1]!=='fish'||TRAITS[id].realm!=='lake'||row[id][2]>=1.2)continue;for(let m=1;m<RULES.shoal;m++){const k=++n;if((p.hope[id]||0)>=TRAITS[id].most)break;p.hope[id]=(p.hope[id]||0)+1;p.homes.push([id,x+(hash(p.i,p.j,2e5+k)-.5)*.4,z+(hash(p.i,p.j,3e5+k)-.5)*.4,far])}}}
    // and whoever has the caves here, a few of them, if anybody has: see caves.js
    for(const c of G.caves||[]){const at=c.sort_==='small'?c.deep:c.mid;if(ix(at.x)!==p.i||ix(at.z)!==p.j)continue;const w=tenant(c,TRAITS,fits,G.country(c.x,c.z));if(!w||!row[w[0]])continue;p.hope[w[0]]=(p.hope[w[0]]||0)+w[1];for(let m=0;m<w[1];m++)p.homes.push([w[0],at.x,at.z,.05])}
    return p}
  // the first time anybody comes near: everyone who lives here is written down
  function stock(p){if(p.done)return;survey(p);p.done=1;p.t=today();const nth={};p.homes.forEach(([id,x,z,far],n)=>{const q='n'+p.k+','+n,m=nth[id]=(nth[id]??-1)+1;p.notes.set(q,{q,id,x,z,far,n:1,tame:far>.5?G.tame(id,m):0})});p.news=1}
  // it has been left to itself for a while: what was eaten has grown back, and there are about as many animals as such a place holds
  function rest(p){const d=max(0,today()-p.t);p.t=today();if(d<.05)return;const to=(v,y)=>1+(v-1)*exp(-d*y);p.green=to(p.green,.1);p.fry=to(p.fry,.35);p.salt=to(p.salt,.35);for(let i=0;i<p.bugs.length;i++)p.bugs[i]=to(p.bugs[i],.5);tally(p);if(d<1)return;
    survey(p);const n={},k=1-exp(-d/15);for(const o of p.notes.values()){n[o.id]=(n[o.id]||0)+1;if(n[o.id]>(p.hope[o.id]||0)+1&&random()<k)drop(p,o)}
    p.homes.forEach(([id,x,z,far])=>{if(G.lived?.(x,z))return;if((n[id]||0)<p.hope[id]&&random()<k){n[id]=(n[id]||0)+1;write(p,{q:G.name(),id,x,z,far,n:1})}})}
  const TELL=[];const write=(p,o)=>{p.notes.set(o.q,o);TELL.push({a:[p.k,jot(o)]})},drop=(p,o)=>{if(p.notes.delete(o.q))TELL.push({d:[p.k,o.q]})};
  const f3=v=>+v.toFixed(3),jot=o=>o.n?[o.q,o.id,f3(o.x),f3(o.z),o.far]:[o.q,o.id,f3(o.x),f3(o.z),0,f3(o.t),...[o.grow,o.hunger,...o.home,o.child,o.age,o.sex,o.span,o.tame||0].map(f3),o.at?o.at==='wet'?2:1:0,...(o.at?o.sh.map(f3):o.mem?[0,0,0]:[]),...(o.mem||[]).map(f3)];
  const num=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,open=L=>{if(!Array.isArray(L)||typeof L[0]!=='string'||L[0].length>24||!Object.hasOwn(row,L[1])||!L.slice(2).every(v=>num(v,-1e9,1e9))||!num(L[2],-130,130)||!num(L[3],-130,130))return null;const[q,id,x,z,far,t,grow,hunger,hx,hz,hr,child,age,sex,span,tame,at,sx,sz,sr,...mem]=L;if(far)return{q,id,x,z,far:clamp(far,.1,2),n:1};
    return L.length>16&&num(hx,-130,130)&&num(hz,-130,130)?{q,id,x,z,t,grow:clamp(grow,.2,1.1),hunger:clamp(hunger,-.5,1.99),home:[hx,hz,clamp(hr,.05,3)],child:child?1:0,age:max(0,age),sex:sex?1:0,span:clamp(span,.5,1.5),tame:clamp(tame),...(at&&sr?{at:at===2?'wet':'dry',sh:[sx,sz,sr]}:{}),...(mem.length>2&&mem.length<16&&mem.length%3===0&&mem.every(v=>num(v,-130,130))?{mem}:{})}:null};
  // out of the notes and onto its feet. Gives false if there is no room for it just now
  function wake(p,o){if(o.n&&o.far<.1&&G.lived?.(o.x,o.z))return false;const s=sheet(o),probe=kin[o.id][0],h=o.home||[o.x,o.z],r0=o.n?o.far:.05;let w=null;const spare=kin[o.id].some(b=>b.away);if(!spare||total_>=RULES.top)return false;
    if(s.realm==='tree')w=G.mineAt(o.x,o.z)&&G.treeNear(o.x,o.z)?[o.x,o.z]:null;else for(let i=0;i<30&&!w;i++){const a=rnd(0,2*PI),d=sqrt(random())*(r0+i*.012),X=o.x+cos(a)*d,Z=o.z+sin(a)*d;if(probe.always(X,Z)&&G.mineAt(X,Z))w=[X,Z]}
    if(!w){o.tries=(o.tries||0)+1;if(o.tries>8&&o.n){drop(p,o);return true}return false}
    const R=s.range*M*RULES.scale,el=o.n?0:max(0,today()-o.t),b=enter(o.id,w[0],w[1],o.home?[...o.home]:[o.far>.5?w[0]:h[0],o.far>.5?w[1]:h[1],max(s.realm==='land'?.14:.3,R)],1);if(!b)return false;drop(p,o);
    const fresh=o.n||(o.age||0)+el>s.life*o.span;b.hunger=o.n||el>.4?rnd(.15,.95):o.hunger;b.age=o.n?rnd(0,.8)*s.life:fresh?rnd(0,.4)*s.life:o.age+el;b.grow=fresh?s.groups&&random()<.25?rnd(.5,.66):rnd(.84,1.04):min(1.04,o.grow+(o.grow<1?.45*el/s.grown:0));if(!fresh){b.sex=o.sex;b.span=o.span;b.child=o.child&&b.grow<.9?1:0}
    G.joined(b,o);G.came?.(b);return true}
  // back into the notes, out of sight
  function note_(b){const h=b.home,o={q:G.name(),id:b.id,x:b.x,z:b.z,t:today(),grow:b.grow||1,hunger:b.hunger,home:[...h],child:b.child?1:0,age:b.age||0,sex:b.sex?1:0,span:b.span||1,tame:b.tame||0};if(b.season&&b.season.home){o.at=b.season.at;o.sh=[...b.season.home]}const m=b.mem;if(m&&(m.use>.03||m.fear>.05||m.bold>.05||m.pl.length))o.mem=[m.use,m.fear,m.bold,...m.pl.slice(0,4).flatMap(p=>[p.x,p.z,p.v])];return o}
  function stow(b){if(alive(b)){const p=land(b.x,b.z);p.done=1;write(p,note_(b))}leave(b)}
  const kin={};let HERE=[],hope={},total_=0;
  // which patches are round you, and who ought to be in them
  function round_(){const[X,Z]=G.middle(),E=RULES.near;HERE=[];hope={};for(let j=ix(Z-E);j<=ix(Z+E);j++)for(let i=ix(X-E);i<=ix(X+E);i++){const p=patch(i,j),w=max(0,min(X+E,i*PS)-max(X-E,(i-1)*PS)),h=max(0,min(Z+E,j*PS)-max(Z-E,(j-1)*PS));p.part=w*h/PS/PS;if(p.part>.002)HERE.push(p)}}
  function flow(all){const[X,Z]=G.middle(),E=RULES.near,F=RULES.far;round_();total_=total();let n=all?1e9:24,fresh=all?99:1;
    for(const b of beasts)if(!b.away&&b.dom!=='march'&&(!G.mine||G.mine(b))&&max(abs(b.x-X),abs(b.z-Z))>F&&!G.others(b.x,b.z,F)){stow(b);total_--}
    HERE.sort((a,b)=>b.part-a.part);for(const p of HERE){if(!G.keeps(p.x,p.z)){if(!p.done)continue}else if(!p.done){if(fresh--<=0)continue;stock(p)}else if(!p.live)rest(p);p.live=1;p.t=today();survey(p);for(const o of[...p.notes.values()]){if(n<=0)break;if(max(abs(o.x-X),abs(o.z-Z))>E||!G.mineAt(o.x,o.z)||o.wait>G.now())continue;n--;if(wake(p,o))total_++;else o.wait=G.now()+rnd(3,8)}}
    for(const p of LAND.values())if(p.live&&!HERE.includes(p)){p.live=0;p.t=today()}
    for(const p of HERE)for(const id in p.hope||{})hope[id]=(hope[id]||0)+p.hope[id]*min(1,p.part)}
  // what it can gather without catching anything: its food shares times how much of each there is
  const plenty=(s,p)=>s.plants*p.green+s.insects*p.insects+s.waterlife*(s.realm==='sea'?p.sea:p.water);
  // Animals of about the same size that eat the same things get in each other's way, its own kind most of all.
  // rub[kind] is who they are and how much; crowd[kind] is how many of them there are, where 1 is as usual
  const rub={},crowd={};for(const r of BIG){const s=TRAITS[r[0]],L=[];for(const o of BIG){if(here(o[3])!==here(r[3]))continue;const q=TRAITS[o[0]],e=Math.log(q.length/s.length),k=o===r?1:.5*(min(s.plants,q.plants)+min(s.insects,q.insects)+min(s.waterlife,q.waterlife))*exp(-e*e*3);if(k>.04)L.push([o[0],k])}rub[r[0]]=L;crowd[r[0]]=1}
  const jostle=()=>{for(const id in rub){if(!count[id]&&!hope[id])continue;let n=.6,u=.6;for(const[o,k]of rub[id]){n+=k*(count[o]||0);u+=k*(hope[o]||0)}crowd[id]=min(4,n/u)}};
  const share=(s,p)=>plenty(s,p)/(.3+.7*(crowd[s.id]??1));
  // food found in a day against food burnt in a day
  const income=a=>RULES.finds*a/(1+.2*a);
  // how much the animals on land, and those in the sea, eat. A bigger animal eats more, but not in step with its weight
  const bite=s=>s.weight**.67;
  function mouths(list){const D={L:{plants:0,insects:0,waterlife:0},W:{plants:0,insects:0,waterlife:0}};for(const[s,r,n]of list)for(const k of['plants','insects','waterlife'])if(s[k])D[r][k]+=s[k]*bite(s)*n;return D}
  const base=mouths(BIG.map(r=>[TRAITS[r[0]],here(r[3]),r[4]]));
  // bugs that eat bugs, or plants, against the usual
  const crawl=(p,k,sea)=>{let s=0,n=0;for(const q of INFO)if(q.s[k]>0&&q.sea===sea){s+=q.s[k]*p.bugs[q.i];n+=q.s[k]}return n?s/n:0};
  // y: how fast it grows back. held: the share of its losses that comes from being eaten; the rest is crowding, weather and age.
  // glut: how many it takes before mouths have all they can eat, which is what lets a swarm outrun them. The last few are hard to find, so few of them means few get eaten
  const grow=(v,dt,y,food,held,eaters,glut)=>clamp(v*exp(dt*y*(food-(1-held)*v-held*eaters*v*(1+glut*glut)/(v*v+glut*glut))),.03,8);
  function nature(dt){const d=dt/DAY,D=mouths(beasts.filter(b=>alive(b)&&b.dom!=='march').map(b=>[sheet(b),here(b.row[3]),(b.grow||1)*clamp(b.hunger/.9)/.75])),wet=G.wetSeason();
    // eaters against the usual for the land round you. The little added on both sides keeps one animal more or less from mattering where there are few
    const usual=mouths(KNOWN.filter(q=>hope[q.id]).map(q=>[q.s,here(q.r[3]),hope[q.id]])),ratio=(g,k)=>base[g][k]?(D[g][k]+.12*base[g][k])/(usual[g][k]+.12*base[g][k]):1;
    let dead=0;for(const b of beasts)if(b.dead&&b.meat>0&&!b.bn&&b.row[3]!=='W')dead+=min(1,b.row[2]/3)/3;
    const eat={plants:ratio('L','plants'),insects:ratio('L','insects'),water:ratio('L','waterlife'),sea:ratio('W','waterlife')};for(const q of INFO)q.mood+=(-q.mood*.35)*d+.22*sqrt(d)*(random()+random()+random()-1.5)*2;
    for(const p of HERE){if(!G.keeps(p.x,p.z))continue;p.green=grow(p.green,d,.1,.84+.32*wet-.12*(G.winter?.()||0),.4,.8*eat.plants+.2*crawl(p,'plants',false),1.5);p.fry=grow(p.fry,d,.35,1,.6,eat.water,2);p.salt=grow(p.salt,d,.35,1,.6,eat.sea,2);
      for(const q of INFO){const s=q.s,f=s.plants*(q.sea?1:p.green)+s.insects*p.insects+s.waterlife*(q.sea?p.sea:p.water),rains=.16*(wet-.5),rot=s.eatsCarrion&&!q.wet?.25*min(4,dead):0,k=q.wet?'waterlife':'insects',hunters=.75*(q.sea?eat.sea:q.wet?eat.water:eat.insects)+.25*crawl(p,k,q.sea);
        p.bugs[q.i]=grow(p.bugs[q.i],d,s.young/100,f+rot+rains+q.mood,.75,hunters,2)}tally(p)}}

  /* ---------------- prey that has to be caught ---------------- */
  const WATER=/lake|sea/;
  // would this one take that one? Starving animals try things they would normally leave alone
  // how many of its own kind are near enough to help. Ten together can pull down what one would leave alone
  function pack(b){const s=sheet(b);if(!s.groups)return 1;if(b.packT>G.now())return b.pack;let n=1;for(const o of beasts)if(o!==b&&o.id===b.id&&alive(o)&&abs(o.x-b.x)<.4&&abs(o.z-b.z)<.4)n+=s.social;b.packT=G.now()+4;return b.pack=n}
  function takes(b,o){const s=sheet(b),q=sheet(o),top=s.preyMax*pack(b)**.4;if(!s.prey||o.id===b.id&&want(b)<.8)return 0;const w=want(b),r=q.length*min(1,o.grow||1)/(s.length*(b.grow||1));if(r<s.preyMin*(1-.4*w)||r>top*(1+.25*w))return 0;
    if(q.prey>.5&&r>min(top,.6*pack(b)**.4+.3*w))return 0;return 1/(1+(q.hide>=4?.7:q.hide>=3?.2:0)*(1-w))}
  // how far off, in map units, it picks up something this long. Hungry animals pay more attention. With little about, it has to walk until it meets something
  const finds=(b,o)=>{const s=sheet(b);return RULES.senses*(s.see+s.hear+s.smell)*(.5+.5*min(1.6,sqrt(sheet(o).length)))*(1+.6*want(b))*M};
  // the nearest thing on land it would hunt. life.js does the stalking and the chase
  function prey(b){const R=max(.3,reach(b)*1.25);let g=null,d=R;const L=sheet(b).length;for(const o of beasts){if(o===b||!alive(o)||o.dom!=='land'&&o.dom!=='amph'||o.P.top||o.den&&o.pose==='sleep'&&hypot(o.x-b.x,o.z-b.z)>.04)continue;if(abs(o.x-b.x)>R||abs(o.z-b.z)>R)continue;const k=takes(b,o);if(!k||worth(b,o)<.02*(1-want(b))||b.dom==='amph'&&!G.bank(o.x,o.z))continue;
      const far=hypot(o.x-b.x,o.z-b.z),e=far*(1.4-min(.7,sheet(o).length/L))/k/b.airs(o);if(e<d&&far<finds(b,o)){d=e;g=o}}return g}
  // how much hunger a carcass of this weight can take away, all told
  const mass=b=>sheet(b).weight*min(1,b.grow||1)**3,worth=(b,c)=>mass(c)/(mass(b)*RULES.meal);
  // how hungry it is after eating something that weighs kg
  const fill=(b,kg)=>max(RULES.gorge,b.hunger-kg/(mass(b)*RULES.meal));
  function chew(b,c,dt){const w=worth(b,c),n=min(.09*dt,w*c.meat,w*dt*.25,max(0,b.hunger-RULES.gorge));b.hunger-=n;c.meat-=n/w;return n>0&&b.hunger>RULES.gorge+.01}
  // fish and flyers: pick one out, go after it, and take it. Out of sight it is over at once
  function fishing(b,el){if(b.trap||b.down){b.quarry=null;return}const s=sheet(b);if(b.quarry){const o=b.quarry,d=hypot(o.x-b.x,o.z-b.z);b.tries=(b.tries||0)+el;if(!alive(o)||b.tries>14){b.quarry=null;b.again=G.now()+rnd(20,50);return}
      const near=b.near||o.near;if(!near||d<.03+b.size*.5+o.size*.3){if(near)G.splash(o.x,o.y+o.size*.1,o.z,.4,8);if(random()>RULES.catch){b.quarry=null;b.again=G.now()+rnd(50,130)*(1.6-.6*want(b));return}b.hunger=max(RULES.gorge,b.hunger-worth(b,o));b.quarry=null;note('eaten',o.id);if(!G.mine||G.mine(o))leave(o);else G.took?.(o);return}
      if(b.dom!=='amph'){b.to=[o.x,o.z];b.dash=true;b.dip=true;b.txt='Going after a fish'}return}
    if(b.hunger<=1||!s.eatsFish||G.now()<(b.again||0)||b.pose==='sleep')return;const R=max(.35,reach(b)*1.25);let g=null,d=R;for(const o of beasts){if(o===b||!alive(o)||!WATER.test(sheet(o).realm)||abs(o.x-b.x)>R||abs(o.z-b.z)>R||!takes(b,o)||worth(b,o)<.1*(1-want(b)))continue;const e=hypot(o.x-b.x,o.z-b.z);if(e<d&&random()<.7){d=e;g=o}}
    if(g&&random()<.6){b.quarry=g;b.tries=0}else b.again=G.now()+rnd(25,60)}

  /* ---------------- coming and going ---------------- */
  const recount=()=>{for(const r of BIG){count[r[0]]=0;kin[r[0]]??=beasts.filter(b=>b.id===r[0])}const[X,Z]=G.middle(),F=RULES.far+.3;for(const b of beasts)if(alive(b)&&b.id in count&&max(abs(b.x-X),abs(b.z-Z))<F)count[b.id]++;jostle()};
  const total=()=>{const[X,Z]=G.middle(),F=RULES.far;return beasts.reduce((n,b)=>n+(alive(b)&&max(abs(b.x-X),abs(b.z-Z))<F+.3?1:0),0)}; // round you. A friend a long way off has their own
  // out of the world. Its place is kept for another of its kind
  function leave(b){b.bad=1;b.away=1;b.dead=0;b.q=[];b.quarry=null;if(b.with){b.with.with=null;b.with=null}if(b.chaser){b.chaser.prey_=null;b.chaser=null}if(b.prey_){b.prey_.chaser=null;b.prey_=null}b.mine=b.trail=b.met=null;b.root.visible=false;b.season=null;G.lost(b)}
  function die(b,why,txt){note(why,b.id);if(!b.near&&(b.P.swim||b.dom==='air'||b.dom==='tree'))return leave(b);b.fade(txt)}
  function enter(id,x,z,home,g){const free=kin[id].filter(o=>o.away),b=free.find(o=>!G.mine||G.mine(o))||free.find(o=>G.take(o));if(!b)return null;b.anew(x,z,home,g);b.wt=G.now();b.away=0;b.span=rnd(.7,1.35);b.age=0;b.sex=random()<.5?1:0;b.truce=0;count[id]=(count[id]||0)+1;return b}
  // a spot it can stand on, within r of (x,z), where nobody would see it appear
  function hidden(b,x,z,r){for(let i=0;i<40;i++){const a=rnd(0,2*PI),d=sqrt(random())*r,X=x+cos(a)*d,Z=z+sin(a)*d;if(b.always(X,Z)&&!G.seen(X,Z))return[X,Z]}return null}
  function birth(b){const s=sheet(b);if(count[b.id]>=s.most||total()>=RULES.top)return;const p=b.dom==='tree'||b.dom==='air'?(G.seen(b.x,b.z)?null:[b.x,b.z]):hidden(b,b.x,b.z,.12)||hidden(b,b.home[0],b.home[1],b.home[2]);if(!p)return;
    const c=enter(b.id,p[0],p[1],[...b.home],.45);if(!c)return;c.season&&b.season&&(c.season.home=[...b.season.home],c.season.at=b.season.at);c.child=1;note('born',b.id);G.came?.(c);return c}
  // two that would get in each other's way: the same kind if it holds a territory, or hunters after the same prey
  const rivals=(a,b)=>{const s=sheet(a),q=sheet(b);if(s.apart<.3||q.apart<.3)return 0;if(a.id===b.id)return min(s.apart,q.apart);if(!s.eatsMeat||!q.eatsMeat||s.prey<.5||q.prey<.5||s.realm!==q.realm)return 0;const w=s.length/q.length;return w>.6&&w<1.65&&!(s.nocturnal!==q.nocturnal&&s.daytime!==q.daytime)?.7*min(s.apart,q.apart):0};
  // how clear a spot is of rivals' home spots: under 1, they overlap too much
  function room(b,x,z){let m=9;for(const o of beasts){if(o===b||!alive(o)||o.child||!o.home)continue;const k=rivals(b,o);if(!k)continue;const c=k*.62*(sheet(b).range+sheet(o).range)*M*RULES.scale,d=hypot(o.home[0]-x,o.home[1]-z);if(d/c<m)m=d/c}return m}
  // G.country(x,z) says what sort of country a spot is, and animals settle where it suits them.
  // grown up: find a home spot of its own. With no room, it hangs on for a while and then leaves for somewhere else
  function settle(b,first){const s=sheet(b),R=s.range*M*RULES.scale;if(b.season&&!first&&b.season.at==='wet')return 0;let g=null,bs=-9;for(let i=0;i<60;i++){const a=rnd(0,2*PI),d=sqrt(random())*(first?1.3:R*2.2+.25),x=b.home[0]+cos(a)*d,z=b.home[1]+sin(a)*d;if(!b.always(x,z))continue;const q=min(1.05,room(b,x,z))*(.25+.75*fits(b.id,G.country(x,z)))-.1*random();if(q>bs){bs=q;g=[x,z]}}
    if(!g)return 0;if(bs<.8&&s.apart>=.3&&!first)return -1;b.home=[...g,R];if(b.season)b.season.home=[...b.home];return 1}
  function arrive(id){const s=TRAITS[id],r=row[id],probe=kin[id][0],[mx,mz]=G.middle();if(!probe||total()>=RULES.top)return;let p=null;
    // fish grow up in the water their kind lives in, out of sight
    if(r[1]==='fish'){const E=RULES.edge,L=HERE.flatMap(q=>(q.homes||[]).filter(h=>h[0]===id&&abs(h[1]-mx)<E&&abs(h[2]-mz)<E)),h=L[random()*L.length|0];if(h)p=hidden(probe,h[1],h[2],.35)}
    // from the edge of the land round you, on the side with the country that suits it best
    if(!p&&s.realm!=='tree'&&s.realm!=='air')for(let i=0,bd=-9;i<80;i++){const E=RULES.edge,e=rnd(-E,E),q=[[mx+e,mz-E],[mx+e,mz+E],[mx-E,mz+e],[mx+E,mz+e]][i%4];if(!probe.always(...q)||G.seen(...q))continue;const d=fits(id,G.country(...q))+rnd(0,.3);if(d>bd){bd=d;p=q}}
    p??=hidden(probe,mx+rnd(-2,2),mz+rnd(-2,2),1);if(!p)return;
    // it makes for one of the places its kind lives in here. Settling where they walked in, they would all end up in a ring round the edge
    const E=RULES.edge-.3,L=HERE.flatMap(q=>(q.homes||[]).filter(h=>h[0]===id&&!G.lived?.(h[1],h[2])&&abs(h[1]-mx)<E&&abs(h[2]-mz)<E)),to=L.length?L[random()*L.length|0].slice(1,3):p;
    const b=enter(id,p[0],p[1],[...to,s.range*M*RULES.scale],rnd(.84,1));if(!b)return;b.child=0;b.age=rnd(0,.5)*s.life;settle(b,1);b.hunger=rnd(.4,.9);note('came',id);
    if(b.dom==='land'){for(let i=1;i<=3;i++)b.q.push({go:[p[0]+(b.home[0]-p[0])*i/3,p[1]+(b.home[1]-p[1])*i/3],txt:'New here, looking for a place of its own',run:1})}G.came?.(b)}
  // is there a living here for one more of this kind? 1 is as usual
  function living(id){const s=TRAITS[id];let a=share(s,land(...G.middle()));if(s.prey){let n=0,u=0;for(const o of BIG){const q=TRAITS[o[0]],k=q.length/s.length;if(k<s.preyMin||k>s.preyMax||WATER.test(q.realm)&&!s.eatsFish||!WATER.test(q.realm)&&!s.eatsMeat)continue;n+=count[o[0]];u+=hope[o[0]]||0}a+=s.prey*(u?min(2,n/u):n?1:0)}return a}

  /* ---------------- the yearly round ---------------- */
  // The dry months are the lean ones: less grows, so there are fewer bugs and thinner, hungrier animals, and hunters go further for a meal. All of that comes from nature() and hunger.
  // Mating comes a little before the rains are at their height, so that the young arrive while there's plenty.
  // most small animals live a few days here and a year is hundreds, so for them a breeding season would mean dying out. It counts only as far as they live long enough to wait for it
  const bunch=s=>s.season*min(1,s.life/(G.year*.25));
  const peak=()=>max(0,cos(2*PI*(G.date()/G.year-G.wettest+.12)))**2;
  // how far into its mating season it is, 0 to 1. Kinds that breed all year squabble a little all year
  const rut=b=>{const s=sheet(b);if(!s.fightsMates||(b.grow||1)<.85)return 0;const k=bunch(s);return(1-k)*.25+k*peak()};
  const male=b=>b.sex??=random()<.5?1:0,fighter=b=>{const r=sheet(b).rivals;return r!=='none'&&(r==='males')===!!male(b)};
  // on edge: a rival-minded animal in season, or a parent with young close by
  function touchy(b){const s=sheet(b);let k=fighter(b)?rut(b)*s.fights:0;if(s.guards&&(b.grow||1)>=.85&&beasts.some(o=>o.id===b.id&&o!==b&&alive(o)&&o.grow<.8&&abs(o.x-b.x)<.3&&abs(o.z-b.z)<.3))k+=s.guards;return k}
  const busy=b=>b.with||b.prey_||b.chaser||b.mine||b.trek||b.pose==='sleep'||b.q?.[0]?.hunt||b.q?.[0]?.c||(b.truce||0)>G.now();
  // two that meet and won't share: rivals for a mate, or neighbours whose patches overlap
  function quarrel(b,d){const s=sheet(b),m=fighter(b)?rut(b)*s.fights:0,t=s.apart>=.3&&!b.child?s.apart:0;if(random()>=d*RULES.tempers*(m+t)||busy(b)||b.grow<.85||b.hunger>1.5||!/land|shore/.test(s.realm))return;
    for(const o of beasts){if(o===b||!alive(o)||(o.grow||1)<.85||abs(o.x-b.x)>.45||abs(o.z-b.z)>.45||busy(o))continue;const mates=o.id===b.id&&random()<m/(m+t)&&fighter(o),turf=!mates&&t&&hypot(o.x-b.home[0],o.z-b.home[1])<b.home[2]&&random()<rivals(b,o);if(!mates&&!turf||G.mine&&!G.mine(o)&&!G.take(o))continue;
      if(b.near||o.near){if(b.meet(o,0,mates?1:2))return}else{outcome(b,o,mates);return}}}
  const might=b=>{const s=sheet(b);return s.weight**.5*(b.grow||1)**2*(1-.25*max(0,b.hunger-.5))*(b.hpl===undefined?1:max(.2,b.hpl/s.hp))*rnd(.75,1.3)};
  // who wins, and what it costs. Returns the loser
  function outcome(a,o,mates){const lose=might(a)>might(o)?o:a,win=lose===a?o:a;log.fights[a.id]=(log.fights[a.id]||0)+1;for(const b of[a,o]){b.hunger+=.05;b.truce=G.now()+rnd(90,260)}
    // most fights end in shoving and a retreat. Now and then somebody gets hurt
    if(random()<(mates?.5*sheet(win).fights:.35)){const s=sheet(lose),full=s.hp*max(.15,(lose.grow||1)**1.8),k=rnd(.05,.4)*(1-s.hide*.1)*min(1.6,win.size/lose.size);lose.hpl=min(lose.hpl??full,full)-full*k;lose.lame=G.now()+90*k;if(lose.hpl<=0){lose.kill({id:'rival'});return lose}}
    if(!mates&&random()<.6)settle(lose);return lose}

  /* ---------------- one animal, about once a second ---------------- */
  // small burrowers sleep the winter away. They hardly get hungry, and little finds them
  const slept=b=>b.dom==='land'&&!b.child&&(b.tame||0)<.55&&sleeps(b.row[1],sheet(b).weight)&&asleep(G.winter?.()||0,(b.seed||0)%1);
  function live(b,el){const s=sheet(b),d=el/DAY*(b.den&&b.pose==='sleep'?SLEEP.burn:1),a=income(share(s,land(b.x,b.z)));
    // up to hungry at one pace, then on towards starving at another. What it gathers sets against that
    if(b.hpl!==undefined){const full=s.hp*max(.15,(b.grow||1)**1.8);b.hpl+=full*d*.25;if(b.hpl>=full)b.hpl=undefined}
    const kg=s.weight*(b.grow||1)**3,w=G.winter?.()||0;
    // water, for what walks on land. Short of it, an animal does badly on what it eats, and that is what wears it down
    if(b.dom==='land'&&G.water){b.dry=min(2,max(0,(b.dry??=rnd(0,.8))+d*thirst(kg,w)*(G.raining()?-DRINK.rain:1)))}
    // The cold: it costs food to keep warm, except under a roof
    const burn=b.P.swim?1:chill(kg,G.indoors(b.x,b.z)?0:G.cold?.(b.x,b.z)||0)+(b.dry>1?DRINK.waste*(b.dry-1):0);
    const net=burn-a*min(1,max(0,b.hunger)/.9);b.hunger+=d*net/(b.hunger>1&&net>0?s.starve:s.hungry);b.hunger=max(RULES.gorge,b.hunger);
    if(b.grow<.9)b.grow=min(1,b.grow+.45*d/s.grown*clamp(1.6-b.hunger,.2,1));
    if(!b.trek){const R=reach(b);if(b.season?.at==='wet')b.home[2]=max(.6,R);else b.home[2]=max(b.dom==='land'?.14:.3,R)}
    if(b.hunger>=2)return die(b,'starved','Starved');
    if(b.mine||b.prey_||b.chaser)return;
    if(b.grow>=.85){if((b.age=(b.age??rnd(0,s.life*.8))+d)>s.life*(b.span??=rnd(.7,1.35)))return die(b,'old','Died of old age');
      if(b.child&&random()<d*3){const k=settle(b);if(k>0){b.child=0;b.tried=0}else if(k<0&&(b.tried=(b.tried||0)+1)>4&&!b.near){note('left',b.id);return leave(b)}}
      const fed=clamp((1.05-b.hunger)/.6),k=bunch(s);if(fed>0&&random()<d*s.young/100*fed*(1+k*cos(2*PI*(G.date()/G.year-G.wettest))))birth(b)}
    if(s.prey&&s.eatsFish)fishing(b,el);
    if(random()<d)drift(b);
    quarrel(b,d)}

  /* ---------------- which places are safe ----------------
     An animal lives where it has the least to fear, as living ones do. For each kind that hunts, and for people, this keeps how much of its time was lately spent in each patch.
     The danger of a place is how much of the time something that could kill it is there. People go by the same sum, counted by how likely this animal is to run from them: odds() in stalk.js,
     so what it has learnt of them is already in it. Nothing here says that people are a shelter. If hunters keep clear of a camp, the ground round it comes out safer than the rest, and animals
     that fear people less than hunters end up living there, about as close as they dare. If hunters come anyway, or the people hunt, or the camp is left, it doesn't.
     Moose in Grand Teton calve near roads that bears avoid (Berger 2007), but in ten places in western Canada there was little of it (2023): it depends on the place */
  const CELL=.2,cell=v=>floor(v/CELL),spot=(i,j)=>(i+2048)*4096+j+2048,KILLERS=BIG.filter(r=>TRAITS[r[0]].prey>0&&TRAITS[r[0]].eatsMeat&&/land|shore/.test(TRAITS[r[0]].realm)).map(r=>r[0]),killer=new Set(KILLERS),trod=new Map;
  // Later marks count for more, which is the same as old ones fading. A land patch's eye is how long anybody has been about to see who goes there, fading too
  let ink=1,hT=0,sweep=60;
  function mark(dt){ink*=exp(dt/DAY/RULES.recall);const w=dt*ink,put=(k,o)=>{const q=spot(cell(o.x),cell(o.z));let m=trod.get(q);if(!m)trod.set(q,m={});m[k]=(m[k]||0)+w};for(const b of beasts)if(!b.away&&killer.has(b.id)&&alive(b)&&(b.grow||1)>.6)put(b.id,b);for(const p of G.people?.()||[])put('people',p);for(const p of HERE)p.eye=(p.eye||0)+w;
    if((sweep-=dt)>0)return;sweep=60;const k=ink>1e6?1/ink:1;for(const[q,m]of trod){let n=0;for(const h in m){m[h]*=k;if(m[h]<.5*ink*k)delete m[h];else n++}if(!n)trod.delete(q)}for(const p of LAND.values())if(p.eye)p.eye*=k;ink*=k}
  const eye=(x,z)=>LAND.get(ix(x)+','+ix(z))?.eye||0,watched=(x,z)=>eye(x,z)/ink>DAY*.4;
  // which kinds would take a grown one of this kind on an ordinary day, and how readily
  const foes={},foesOf=id=>foes[id]??=Object.fromEntries(KILLERS.flatMap(h=>{const s=TRAITS[h],q=TRAITS[id],g=s.groups?(1+2*s.social)**.4:1,r=q.length/s.length;return h===id||r<s.preyMin||r>s.preyMax*g||q.prey>.5&&r>.6*g?[]:[[h,1/(1+(q.hide>=4?.7:q.hide>=3?.2:0))]]}));
  // the share of the time that something which takes this kind spends within a cell and a half of here
  function stalked(b,x,z){const e=eye(x,z),F=foesOf(b.id),X=cell(x),Z=cell(z);if(!e)return 0;let n=0;for(let j=Z-1;j<=Z+1;j++)for(let i=X-1;i<=X+1;i++){const m=trod.get(spot(i,j));if(m)for(const h in m)if(F[h])n+=F[h]*m[h]}return n/e}
  // people, by the same sum: how much of the time they are close enough to worry it, times how it feels about them
  function peopled(b,x,z){const f=G.fears?.(b),e=eye(x,z);if(!f||!e)return 0;const[k,R]=f,c=ceil(R/CELL),X=cell(x),Z=cell(z);let n=0;for(let j=Z-c;j<=Z+c;j++)for(let i=X-c;i<=X+c;i++){const m=trod.get(spot(i,j))?.people;if(m)n+=m*clamp(1.5*(1-hypot((i+.5)*CELL-x,(j+.5)*CELL-z)/(R+CELL)))}
    let bad=0;for(const p of b.mem?.pl||[])if(p.v<0&&hypot(p.x-x,p.z-z)<.5)bad-=p.v;return k*n/e+.3*bad}
  const danger=(b,x,z)=>stalked(b,x,z)+peopled(b,x,z);
  // now and then it moves its home spot a little way to somewhere clearly safer, and takes those that live with it along
  function drift(b){if(!b.home||b.child||b.dom!=='land'||b.season?.at==='wet')return;const[x0,z0,R]=b.home;if(!watched(x0,z0)||G.indoors(x0,z0))return; /* a cave is shelter enough */ const c0=danger(b,x0,z0);if(c0<.02)return;const r0=min(1,room(b,x0,z0));let g=null,bs=c0*.7;
    for(let i=0;i<14;i++){const a=rnd(0,2*PI),d=sqrt(random())*(R*1.4+.3),x=x0+cos(a)*d,z=z0+sin(a)*d;if(!watched(x,z))continue;const c=danger(b,x,z);if(c<bs&&b.always(x,z)&&room(b,x,z)>=r0*.95&&fits(b.id,G.country(x,z))>=fits(b.id,G.country(x0,z0))*.9){bs=c;g=[x,z]}}
    if(!g)return;const own=sheet(b).social>.3?beasts.filter(o=>o!==b&&o.id===b.id&&alive(o)&&o.home&&hypot(o.home[0]-x0,o.home[1]-z0)<.15&&(!G.mine||G.mine(o))):[];for(const o of[b,...own]){o.home=[...g,o.home[2]];if(o.season)o.season.home=[...o.home]}}
  // Which way to run from a hunter: mostly straight away from it, but better towards ground its enemies keep off, and not at people it fears. a: straight away. Lowest is best
  function flight(b,a,o){let n=.35*abs(o);if(!watched(b.x,b.z))return n;const here=stalked(b,b.x,b.z),f=G.fears?.(b);let k=0;for(const r of[.15,.4,.8]){const x=b.x+cos(a+o)*r,z=b.z+sin(a+o)*r;if(r>.2){const h=stalked(b,x,z);n+=.4*h/(h+here+.004)}if(f)for(const p of G.people())k=max(k,clamp(1.5*(1-hypot(p.x-x,p.z-z)/(f[1]+.05))))}return f?n+1.2*f[0]*k:n}

  /* ---------------- running it ---------------- */
  let at=0,nT=0,aT=5,cT=0,fT=0,sT=RULES.save;
  function step(dt){const n=beasts.length;let k=min(n,ceil(n*min(1,dt)));const now=G.now();while(k-->0){at=(at+1)%beasts.length;const b=beasts[at],el=now-(b.wt??now);b.wt=now;if(!alive(b)||b.dom==='march'||G.mine&&!G.mine(b)||b.fall||el<=0)continue;live(b,min(el,60))}
    if((hT+=dt)>=2){mark(hT);hT=0}if((cT-=dt)<=0){cT=5;recount()}if((fT-=dt)<=0){fT=.4;flow()}if((sT-=dt)<=0){sT=RULES.save;keep()}
    // what isn't about one animal runs on one phone only for each patch, and the others are told
    if((nT-=dt)<=0){nature(3-nT);nT=3}
    if((aT-=dt)<=0){aT=5;if(!G.keeps(...G.middle()))return;recount();for(const r of BIG){const id=r[0],u=hope[id]||0;if(count[id]>=u-.4)continue;if(r[1]==='fish'){const p=land(...G.middle());if(random()<5/DAY/RULES.spawn*(u-count[id])*clamp(r[3]==='W'?p.salt:p.fry,.1,1.5))arrive(id)}else if(random()<5/DAY/RULES.comeback*(u-count[id])*clamp(living(id)*1.3-.3,.03,1.5))arrive(id)}}}
  // call when something was killed: by is who or what did it
  function killed(b,by){note(by.id==='you'?'you':by.id==='rival'?'rival':by.id==='fall'||by.id==='stone from the sky'?'other':'eaten',b.id)}

  /* ---------------- keeping it between visits ---------------- */
  const KEY='foodweb'+(G.world||''),f2=v=>+v.toFixed(2),levels=p=>[p.k,f3(p.t),p.done?1:0,f2(p.green),f2(p.fry),f2(p.salt),[...p.bugs].every(v=>abs(v-1)<.03)?0:[...p.bugs].map(f2)];
  function state(){const add={};for(const b of beasts)if(alive(b)&&b.home&&b.dom!=='march')(add[land(b.x,b.z).k]??=[]).push(jot(note_(b)));for(const p of HERE)if(p.live)p.t=today();
    return{v:3,few:2,at:G.middle().map(f2),land:[...LAND.values()].filter(p=>p.done).sort((a,b)=>b.t-a.t).slice(0,RULES.kept).map(p=>[...levels(p),[...[...p.notes.values()].map(jot),...(add[p.k]||[])]])}}
  function fill_(L,notes){if(!Array.isArray(L)||!/^-?\d{1,2},-?\d{1,2}$/.test(L[0])||!L.slice(1,6).every(v=>num(v,-1e9,1e9)))return;const ij=L[0].split(',').map(Number);if(ij.some(v=>abs(v)*PS>130))return;const p=patch(...ij);if(L[2])p.done=1;p.t=min(L[1],today());[p.green,p.fry,p.salt]=[L[3],L[4],L[5]].map(v=>clamp(v,.03,8));/* one kind of bug has been taken out since this was kept, fifth in the list: the rest move up */if(Array.isArray(L[6])&&L[6].length===INFO.length+1)L[6].splice(4,1);if(Array.isArray(L[6]))for(let i=0;i<p.bugs.length;i++)if(num(L[6][i],0,8))p.bugs[i]=L[6][i];tally(p);if(notes)for(const n of(L[7]||[]).slice(0,500)){const o=open(n);if(o&&(p.notes.size<500||p.notes.has(o.q)))p.notes.set(o.q,o)}}
  // for the other phones: everything, for somebody new, and what has changed since last time
  const everything=()=>[...LAND.values()].filter(p=>p.done).sort((a,b)=>b.t-a.t).slice(0,RULES.kept).map(p=>({p:[...levels(p),[...p.notes.values()].map(jot)]}));
  let nw=0;function changes(){const L=TELL.splice(0,400);if(++nw%75===0)for(const p of HERE)if(p.done&&G.keeps(p.x,p.z))L.push({p:levels(p)});for(const p of LAND.values())if(p.news){p.news=0;L.push({p:[...levels(p),[...p.notes.values()].map(jot)]})}return L}
  function hear(m){if(!m||typeof m!=='object')return;const at=v=>typeof v==='string'&&/^-?\d{1,2},-?\d{1,2}$/.test(v)&&v.split(',').every(n=>abs(n)*PS<130)?patch(...v.split(',').map(Number)):null;if(m.p)return fill_(m.p,true);if(m.a){const p=at(m.a[0]),o=open(m.a[1]);if(p&&o&&(p.notes.size<500||p.notes.has(o.q))){p.done=1;p.notes.set(o.q,o)}}else if(m.d)at(m.d[0])?.notes.delete(m.d[1])}
  // someone else's world: nothing written here counts any more
  function forget(){LAND.clear();TELL.length=0;HERE=[]}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(state()))}catch{}};
  let old=null;try{old=JSON.parse(localStorage.getItem(KEY));if(old?.v!==3)old=null}catch{}
  // The list holds a place for every animal there can be round you, so that it's the same list in the same order on every phone. They all start empty
  const cast=r=>Array(TRAITS[r[0]].most).fill(0);
  function start(){if(old)for(const L of old.land||[])fill_(L,true);
    // a world from before there were fewer hunters: the ones too many are gone when you come back to it
    if(old&&!(old.few>1))for(const p of LAND.values())if(p.done){survey(p);const n={};for(const[q,o]of[...p.notes])if(G.menace?.(o.id)&&(n[o.id]=(n[o.id]||0)+1)>(p.hope[o.id]||0)&&!(o.tame>.2))p.notes.delete(q)}
    recount();flow(true);recount();for(const b of beasts)b.wt=G.now()-rnd(0,1)}
  // somebody has been carried a long way off at once: everything there has to be up and about when they arrive
  const arrived=()=>{flow(true);recount()};
  // a spot where this kind could live, as near to (x,z) as can be found
  function haunt(id,x,z){const q=KNOWN.find(q=>q.id===id);if(!q)return null;let g=null,bs=0;for(let n=0;n<900;n++){const a=n*2.39996,d=2.5*sqrt(n)+(n?.8:0),X=x+cos(a)*d,Z=z+sin(a)*d;if(abs(X)>108||abs(Z)>108)continue;const o=G.look(X,Z);if(!STANDS[q.s.realm](o))continue;const f=fits(id,o.blend)/(1+d/60);if(f>bs){bs=f;g=[X,Z];if(f>.8)break}}return g}
  // makes sure there is one there
  function invite(id,x,z){const p=land(x,z);stock(p);const o={q:G.name(),id,x,z,far:.3,n:1};for(let i=0;i<6&&!kin[id].some(b=>alive(b));i++){p.notes.set(o.q,o);wake(p,o)}return kin[id].find(b=>alive(b))}
  const where=id=>{for(const p of LAND.values())for(const o of p.notes.values())if(o.id===id)return[o.x,o.z]};
  // how many of a kind of bug there are at (x,z), where 1 is as usual
  let mx=9e9,mz=0,blend=null;const nthBug=new Map(INFO.map(q=>[q.id,q]));
  function many(id,x,z){if(!blend||hypot(x-mx,z-mz)>.15){mx=x;mz=z;blend=G.country(x,z)}const q=nthBug.get(id);return q?land(x,z).bugs[q.i]*clamp(1.5*fits(id,blend),q.wet?.5:.1,1.2):1}
  // you caught one of these. One is next to nothing, but clear a place out and there are fewer to find until they breed back
  const fewer=(id,x,z)=>{const q=nthBug.get(id);if(!q)return;const p=land(x,z);p.bugs[q.i]=max(.03,p.bugs[q.i]*.985);tally(p)};
  return{fewer,lost:(b,txt)=>die(b,'other',txt),asleep:slept,danger,drift,stalked,peopled,flight,trod,eye,everything,changes,hear,forget,step,start,arrived,haunt,invite,where,cast,enter,fill,prey,chew,worth,killed,leave,stow,state,keep,log,count,recount,total,room,reach,living,LAND,patch,land,survey,get here(){return HERE},get hope(){return hope},get at(){return old?.at},touchy,outcome,rut,peak,dry:()=>1.6-G.wetSeason()*1.2,bold:b=>(1+.6*want(b))*(1+.6*touchy(b)),hunts:b=>sheet(b).eatsMeat,scavenges:b=>sheet(b).eatsCarrion,many,want}}
