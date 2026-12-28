// Who is hungry, who eats whom, who is born and who dies. It draws nothing and knows no animal by name: everything comes from its sheet in traits.js.
// Each animal gets hungry at its own rate and has to find something to eat. Well fed, it breeds. With nothing to eat, it starves.
// Nothing here steers the numbers. Booms, crashes, infestations and hunters gone desperate come out of that by themselves.
// Two things are not hunger and births, because the map is a small piece of a much bigger land:
//   - animals wander in from outside, slowly, when there are fewer of their kind than usual and there is food for them (COMEBACK)
//   - there is a most of each kind, and of all of them together, that a phone can carry (TOP)
//
// Plants, bugs and small water life are only numbers, one for each region, where 1 is the usual amount. So are the animals nobody is near, as good as:
// each is looked at about once a second, and a hunter's search for prey happens only when it's hungry.
// Hunger: 0 is full, 1 is hungry and looking, 2 is dead. All times are in days of this world, and a day is about five minutes.
import {TRAITS,fits} from './traits.js?v=1798500600';
const {hypot,min,max,abs,random,sin,cos,round,ceil,sqrt,exp,PI}=Math,rnd=(a,b)=>a+random()*(b-a),clamp=(v,a=0,b=1)=>min(b,max(a,v)),M=1/22;
export const RULES={
  scale:1,          // every territory times this. The map is 136 m across, so they are far smaller than in life. Raise it when the world grows
  comeback:6,      // days, on average, before a stranger of a missing kind wanders in
  top:620,          // most animals the map holds at once
  gorge:-.3,        // how far past full a big meal can take one
  meal:.08,         // the share of its own weight that takes an animal from hungry to full
  finds:1.5,        // food it can gather in a day when things are as usual, against what it burns
  catch:.3,         // how often a fish that is caught up with is really caught. The rest dart off
  senses:3.2,       // metres at which a one-metre animal is noticed, times how sharp the hunter's sight, hearing and smell are together
  tempers:3,        // how many times a day two rivals close together would come to blows, if nothing held them back
  edge:2.85,land:1.35, // map units: how far from the middle strangers walk in, and how far from its region's middle an animal may settle
  save:15};         // seconds between saves
const LANDS=['U','G','A','S'];

// With several phones, G.mine(b) says whether this phone runs that animal, and G.boss() whether it's the one that keeps the plants, bugs and arrivals.
// What has to go along when an animal changes phones: grow hunger home child age span sex away tried, and season's home and at
export const CARRY=['grow','hunger','home','child','age','span','sex','away','tried'];

export function foodweb(G){
  const {beasts,BIG,BUGS,DAY}=G,sheet=b=>TRAITS[b.id],row=Object.fromEntries(BIG.map(r=>[r[0],r])),here=r=>r;
  const alive=b=>!b.dead&&!b.bad,count={},log={born:{},came:{},eaten:{},starved:{},old:{},left:{},fights:{},rival:{},you:{},other:{}},note=(k,id)=>log[k][id]=(log[k][id]||0)+1;
  // how many times its usual reach it will go to when it is starving
  const want=b=>clamp(b.hunger-1),stretch=b=>1+(sheet(b).roams-1)*want(b),reach=b=>sheet(b).range*M*RULES.scale*stretch(b);

  /* ---------------- the small things, as numbers ---------------- */
  // green: plants. fry: small fish and shrimps. bugs[kind][region]. 1 is the usual amount
  const green={U:1,G:1,A:1,S:1,W:1},fry={U:1,G:1,A:1,S:1,W:1},bugs={},INFO=BUGS.map(r=>{const s=TRAITS[r[0]],sea=s.realm==='sea',set=sea?['W']:LANDS;bugs[r[0]]=Object.fromEntries(set.map(k=>[k,1]));return{id:r[0],s,set,wet:s.realm==='lake'||sea,mood:rnd(-.2,.2)}});
  const mean=(r,wet)=>{let s=0,n=0;for(const q of INFO)if(q.wet===wet&&r in bugs[q.id]){s+=bugs[q.id][r];n++}return n?s/n:1};
  let insects={},water={};const tally=()=>{for(const r of LANDS){insects[r]=mean(r,false);water[r]=.5*fry[r]+.5*mean(r,true)}insects.W=(insects.G+insects.S)/2;water.W=.5*fry.W+.5*mean('W',true)};tally();
  // what it can gather without catching anything: its food shares times how much of each there is
  const plenty=(s,r)=>s.plants*green[r]+s.insects*insects[r]+s.waterlife*water[r];
  // Animals of about the same size that eat the same things get in each other's way, its own kind most of all.
  // rub[kind] is who they are and how much; crowd[kind] is how many of them there are, where 1 is as usual
  const rub={},crowd={};for(const r of BIG){const s=TRAITS[r[0]],L=[];let u=0;for(const o of BIG){if(here(o[3])!==here(r[3]))continue;const q=TRAITS[o[0]],e=Math.log(q.length/s.length),k=o===r?1:.5*(min(s.plants,q.plants)+min(s.insects,q.insects)+min(s.waterlife,q.waterlife))*exp(-e*e*3);if(k>.04){L.push([o[0],k]);u+=k*o[4]}}rub[r[0]]={L,u};crowd[r[0]]=1}
  const jostle=()=>{for(const id in rub){let n=0;for(const[o,k]of rub[id].L)n+=k*(count[o]||0);crowd[id]=n/rub[id].u}};
  const share=(s,r)=>plenty(s,r)/(.3+.7*(crowd[s.id]??1));
  // food found in a day against food burnt in a day
  const income=a=>RULES.finds*a/(1+.2*a);
  // how much each region's animals eat. A bigger animal eats more, but not in step with its weight
  const bite=s=>s.weight**.67,CARC={};
  function mouths(list){const D={};for(const r of[...LANDS,'W'])D[r]={plants:0,insects:0,waterlife:0};for(const[s,r,n]of list)for(const k of['plants','insects','waterlife'])if(s[k])D[r][k]+=s[k]*bite(s)*n;return D}
  const usual=mouths(BIG.map(r=>[TRAITS[r[0]],here(r[3]),r[4]]));
  // bugs that eat bugs, or plants, against the usual
  const crawl=(r,k)=>{let s=0,n=0;for(const q of INFO)if(q.s[k]>0&&r in bugs[q.id]){s+=q.s[k]*bugs[q.id][r];n+=q.s[k]}return n?s/n:0};
  // y: how fast it grows back. held: the share of its losses that comes from being eaten; the rest is crowding, weather and age.
  // glut: how many it takes before mouths have all they can eat, which is what lets a swarm outrun them. The last few are hard to find, so few of them means few get eaten
  const grow=(v,dt,y,food,held,eaters,glut)=>clamp(v*exp(dt*y*(food-(1-held)*v-held*eaters*v*(1+glut*glut)/(v*v+glut*glut))),.03,8);
  function nature(dt){const d=dt/DAY,D=mouths(beasts.filter(b=>alive(b)&&b.dom!=='march').map(b=>[sheet(b),here(b.row[3]),(b.grow||1)*clamp(b.hunger/.9)/.75])),wet=G.wetSeason(),ratio=(r,k)=>usual[r][k]?D[r][k]/usual[r][k]:1;
    for(const r of LANDS)CARC[r]=0;for(const b of beasts)if(b.dead&&b.meat>0&&!b.bn&&b.row[3]!=='W')CARC[b.row[3]]+=min(1,b.row[2]/3);
    for(const r of LANDS)green[r]=grow(green[r],d,.1,.84+.32*wet,.4,.8*ratio(r,'plants')+.2*crawl(r,'plants'),1.5);
    for(const r of[...LANDS,'W'])fry[r]=grow(fry[r],d,.35,1,.6,ratio(r,'waterlife'),2);
    for(const q of INFO){q.mood+=(-q.mood*.35)*d+.22*sqrt(d)*(random()+random()+random()-1.5)*2;const s=q.s;
      for(const r of q.set){const f=s.plants*(q.set.length>1?green[r]:1)+s.insects*insects[r]+s.waterlife*water[r],rains=.16*(wet-.5),rot=s.eatsCarrion&&!q.wet?.25*min(4,CARC[r]):0;
        const hunters=.75*ratio(r,q.wet?'waterlife':'insects')+.25*crawl(r,q.wet?'waterlife':'insects');
        bugs[q.id][r]=grow(bugs[q.id][r],d,s.young/100,f+rot+rains+q.mood,.75,hunters,2)}}
    tally()}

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
  function prey(b){const R=max(.3,reach(b)*1.25);let g=null,d=R;const L=sheet(b).length;for(const o of beasts){if(o===b||!alive(o)||o.dom!=='land'&&o.dom!=='amph'||o.P.top)continue;if(abs(o.x-b.x)>R||abs(o.z-b.z)>R)continue;const k=takes(b,o);if(!k||worth(b,o)<.02*(1-want(b))||b.dom==='amph'&&!G.bank(o.x,o.z))continue;
      const far=hypot(o.x-b.x,o.z-b.z),e=far*(1.4-min(.7,sheet(o).length/L))/k/b.airs(o);if(e<d&&far<finds(b,o)){d=e;g=o}}return g}
  // how much hunger a carcass of this weight can take away, all told
  const mass=b=>sheet(b).weight*min(1,b.grow||1)**3,worth=(b,c)=>mass(c)/(mass(b)*RULES.meal);
  // how hungry it is after eating something that weighs kg
  const fill=(b,kg)=>max(RULES.gorge,b.hunger-kg/(mass(b)*RULES.meal));
  function chew(b,c,dt){const w=worth(b,c),n=min(.09*dt,w*c.meat,w*dt*.25,max(0,b.hunger-RULES.gorge));b.hunger-=n;c.meat-=n/w;return n>0&&b.hunger>RULES.gorge+.01}
  // fish and flyers: pick one out, go after it, and take it. Out of sight it is over at once
  function fishing(b,el){const s=sheet(b);if(b.quarry){const o=b.quarry,d=hypot(o.x-b.x,o.z-b.z);b.tries=(b.tries||0)+el;if(!alive(o)||b.tries>14){b.quarry=null;b.again=G.now()+rnd(20,50);return}
      const near=b.near||o.near;if(!near||d<.03+b.size*.5+o.size*.3){if(near)G.splash(o.x,o.y+o.size*.1,o.z,.4,8);if(random()>RULES.catch){b.quarry=null;b.again=G.now()+rnd(50,130)*(1.6-.6*want(b));return}b.hunger=max(RULES.gorge,b.hunger-worth(b,o));b.quarry=null;note('eaten',o.id);if(!G.mine||G.mine(o))leave(o);else G.took?.(o);return}
      if(b.dom!=='amph'){b.to=[o.x,o.z];b.dash=true;b.dip=true;b.txt='Going after a fish'}return}
    if(b.hunger<=1||!s.eatsFish||G.now()<(b.again||0)||b.pose==='sleep')return;const R=max(.35,reach(b)*1.25);let g=null,d=R;for(const o of beasts){if(o===b||!alive(o)||!WATER.test(sheet(o).realm)||abs(o.x-b.x)>R||abs(o.z-b.z)>R||!takes(b,o)||worth(b,o)<.1*(1-want(b)))continue;const e=hypot(o.x-b.x,o.z-b.z);if(e<d&&random()<.7){d=e;g=o}}
    if(g&&random()<.6){b.quarry=g;b.tries=0}else b.again=G.now()+rnd(25,60)}

  /* ---------------- coming and going ---------------- */
  const recount=()=>{for(const r of BIG)count[r[0]]=0;for(const b of beasts)if(alive(b)&&b.id in count)count[b.id]++;jostle()};
  const total=()=>beasts.reduce((n,b)=>n+(alive(b)?1:0),0);
  // out of the world. Its place is kept for another of its kind
  function leave(b){b.bad=1;b.away=1;b.dead=0;b.q=[];b.quarry=null;if(b.with){b.with.with=null;b.with=null}if(b.chaser){b.chaser.prey_=null;b.chaser=null}if(b.prey_){b.prey_.chaser=null;b.prey_=null}b.mine=b.trail=b.met=null;b.root.visible=false;G.lost(b)}
  function die(b,why,txt){note(why,b.id);if(!b.near&&(b.P.swim||b.dom==='air'||b.dom==='tree'))return leave(b);b.fade(txt)}
  function enter(id,x,z,home,g){const free=beasts.filter(o=>o.away&&o.id===id),b=free.find(o=>!G.mine||G.mine(o))||free.find(o=>G.take(o));if(!b)return null;b.anew(x,z,home,g);b.wt=G.now();b.away=0;b.span=rnd(.7,1.35);b.age=0;b.sex=random()<.5?1:0;b.truce=0;count[id]=(count[id]||0)+1;return b}
  // a spot it can stand on, within r of (x,z), where nobody would see it appear
  function hidden(b,x,z,r){for(let i=0;i<40;i++){const a=rnd(0,2*PI),d=sqrt(random())*r,X=x+cos(a)*d,Z=z+sin(a)*d;if(b.always(X,Z)&&!G.seen(X,Z))return[X,Z]}return null}
  function birth(b){const s=sheet(b);if(count[b.id]>=s.most||total()>=RULES.top)return;const p=b.dom==='tree'||b.dom==='air'?(G.seen(b.x,b.z)?null:[b.x,b.z]):hidden(b,b.x,b.z,.12)||hidden(b,b.home[0],b.home[1],b.home[2]);if(!p)return;
    const c=enter(b.id,p[0],p[1],[...b.home],.45);if(!c)return;c.season&&b.season&&(c.season.home=[...b.season.home],c.season.at=b.season.at);c.child=1;note('born',b.id);G.came?.(c);return c}
  // two that would get in each other's way: the same kind if it holds a territory, or hunters after the same prey
  const rivals=(a,b)=>{const s=sheet(a),q=sheet(b);if(s.apart<.3||q.apart<.3)return 0;if(a.id===b.id)return min(s.apart,q.apart);if(!s.eatsMeat||!q.eatsMeat||s.prey<.5||q.prey<.5||s.realm!==q.realm)return 0;const w=s.length/q.length;return w>.6&&w<1.65&&!(s.nocturnal!==q.nocturnal&&s.daytime!==q.daytime)?.7*min(s.apart,q.apart):0};
  // how clear a spot is of rivals' home spots: under 1, they overlap too much
  function room(b,x,z){let m=9;for(const o of beasts){if(o===b||!alive(o)||o.child||!o.home)continue;const k=rivals(b,o);if(!k)continue;const c=k*.62*(sheet(b).range+sheet(o).range)*M*RULES.scale,d=hypot(o.home[0]-x,o.home[1]-z);if(d/c<m)m=d/c}return m}
  // G.country(x,z), when there is one, says what sort of country a spot is, and animals settle where it suits them.
  // grown up: find a home spot of its own. With no room, it hangs on for a while and then leaves for somewhere else
  function settle(b,first){const s=sheet(b),R=s.range*M*RULES.scale;if(b.season&&!first&&b.season.at==='wet')return 0;const at=G.region(b.row[3]);let g=null,bs=-9;for(let i=0;i<60;i++){const a=rnd(0,2*PI),d=sqrt(random())*(first?1:R*2.2+.25),x=(first?at[0]:b.home[0])+cos(a)*d,z=(first?at[1]:b.home[1])+sin(a)*d;if(hypot(x-at[0],z-at[1])>RULES.land||!b.always(x,z))continue;const q=min(1.05,room(b,x,z))*(G.country?.4+.6*fits(b.id,G.country(x,z)):1)-.1*random();if(q>bs){bs=q;g=[x,z]}}
    if(!g)return 0;if(bs<.8&&s.apart>=.3&&!first)return -1;b.home=[...g,R];if(b.season)b.season.home=[...b.home];return 1}
  function arrive(id){const s=TRAITS[id],r=row[id],probe=beasts.find(b=>b.id===id);if(!probe||total()>=RULES.top)return;const at=G.region(r[3]);let p=null;
    // from the edge of the map, on the side nearest where its kind lives
    if(s.realm!=='tree'&&s.realm!=='air')for(let i=0,bd=9;i<160;i++){const E=RULES.edge,e=rnd(-E,E),q=[[e,-E],[e,E],[-E,e],[E,e]][i%4],d=hypot(q[0]-at[0],q[1]-at[1])+rnd(0,.8);if(d<bd&&probe.always(...q)&&!G.seen(...q)){bd=d;p=q}}
    p??=hidden(probe,at[0],at[1],1);if(!p)return;const b=enter(id,p[0],p[1],[...at,s.range*M*RULES.scale],rnd(.84,1));if(!b)return;b.child=0;b.age=rnd(0,.5)*s.life;settle(b,1);b.hunger=rnd(.4,.9);note('came',id);
    if(b.dom==='land'){for(let i=1;i<=3;i++)b.q.push({go:[p[0]+(b.home[0]-p[0])*i/3,p[1]+(b.home[1]-p[1])*i/3],txt:'New here, looking for a place of its own',run:1})}G.came?.(b)}
  // is there a living here for one more of this kind? 1 is as usual
  function living(id){const s=TRAITS[id],r=here(row[id][3]);let a=share(s,r);if(s.prey){let n=0,u=0;for(const o of BIG){const q=TRAITS[o[0]],k=q.length/s.length;if(k<s.preyMin||k>s.preyMax||WATER.test(q.realm)&&!s.eatsFish||!WATER.test(q.realm)&&!s.eatsMeat)continue;n+=count[o[0]];u+=o[4]}a+=s.prey*(u?n/u:0)}return a}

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
  function live(b,el){const s=sheet(b),d=el/DAY,a=income(share(s,here(b.row[3])));
    // up to hungry at one pace, then on towards starving at another. What it gathers sets against that
    if(b.hpl!==undefined){const full=s.hp*max(.15,(b.grow||1)**1.8);b.hpl+=full*d*.25;if(b.hpl>=full)b.hpl=undefined}
    const net=1-a*min(1,max(0,b.hunger)/.9);b.hunger+=d*net/(b.hunger>1&&net>0?s.starve:s.hungry);b.hunger=max(RULES.gorge,b.hunger);
    if(b.grow<.9)b.grow=min(1,b.grow+.45*d/s.grown*clamp(1.6-b.hunger,.2,1));
    if(!b.trek){const R=reach(b);if(b.season?.at==='wet')b.home[2]=max(.6,R);else b.home[2]=max(b.dom==='land'?.14:.3,R)}
    if(b.hunger>=2)return die(b,'starved','Starved');
    if(b.mine||b.prey_||b.chaser)return;
    if(b.grow>=.85){if((b.age=(b.age??rnd(0,s.life*.8))+d)>s.life*(b.span??=rnd(.7,1.35)))return die(b,'old','Died of old age');
      if(b.child&&random()<d*3){const k=settle(b);if(k>0){b.child=0;b.tried=0}else if(k<0&&(b.tried=(b.tried||0)+1)>4&&!b.near){note('left',b.id);return leave(b)}}
      const fed=clamp((1.05-b.hunger)/.6),k=bunch(s);if(fed>0&&random()<d*s.young/100*fed*(1+k*cos(2*PI*(G.date()/G.year-G.wettest))))birth(b)}
    if(s.prey&&s.eatsFish)fishing(b,el);
    quarrel(b,d)}

  /* ---------------- running it ---------------- */
  let at=0,nT=0,aT=5,cT=0,sT=RULES.save;
  function step(dt){const n=beasts.length;let k=min(n,ceil(n*min(1,dt)));const now=G.now();while(k-->0){at=(at+1)%beasts.length;const b=beasts[at],el=now-(b.wt??now);b.wt=now;if(!alive(b)||b.dom==='march'||G.mine&&!G.mine(b)||b.fall||el<=0)continue;live(b,min(el,60))}
    if((cT-=dt)<=0){cT=5;recount()}if((sT-=dt)<=0){sT=RULES.save;keep()}
    // what isn't about one animal runs on one phone only, and the others are told
    if(G.boss&&!G.boss())return;
    if((nT-=dt)<=0){nature(3-nT);nT=3}
    if((aT-=dt)<=0){aT=5;recount();for(const r of BIG){const id=r[0],u=r[4];if(count[id]>=u)continue;if(random()<5/DAY/RULES.comeback*(u-count[id])*clamp(living(id)*1.3-.3,.03,1.5))arrive(id)}}}
  // call when something was killed: by is who or what did it
  function killed(b,by){note(by.id==='you'?'you':by.id==='rival'?'rival':by.id==='fall'?'other':'eaten',b.id)}

  /* ---------------- keeping it between visits ---------------- */
  const KEY='foodweb'+(G.world||''),f2=v=>+v.toFixed(2);function state(){const n={};for(const r of BIG)n[r[0]]=[];for(const b of beasts){if(!n[b.id])continue;if(!alive(b)||!b.home){n[b.id].push(0);continue}const h=b.season?.home||b.home;n[b.id].push([f2(b.grow),f2(b.hunger),f2(h[0]),f2(h[1]),b.child?1:0,f2(b.age||0),b.sex?1:0])}return{v:2,green:Object.values(green).map(f2),fry:Object.values(fry).map(f2),bugs:BUGS.map(r=>Object.values(bugs[r[0]]).map(f2)),n}}
  // the small things, for the other phones
  const small=()=>[Object.values(green).map(f2),Object.values(fry).map(f2),BUGS.map(r=>Object.values(bugs[r[0]]).map(f2))];
  function hear(m){if(!Array.isArray(m)||!m.slice(0,3).every(Array.isArray))return;const put=(o,L)=>{if(Array.isArray(L))Object.keys(o).forEach((k,i)=>{const v=L[i];if(typeof v==='number'&&v>=0&&v<=8)o[k]=v})};put(green,m[0]);put(fry,m[1]);BUGS.forEach((r,i)=>put(bugs[r[0]],m[2]?.[i]));tally()}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(state()))}catch{}};
  let old=null;try{old=JSON.parse(localStorage.getItem(KEY));if(old?.v!==2)old=null}catch{}
  // The list holds a place for every animal there can be, so that it's the same list in the same order on every phone. An empty place is 0.
  // Otherwise it's how the animal was when last seen, [grow, hunger, home x, home z, still a child, age], or null for a new one
  const cast=r=>Array.from({length:TRAITS[r[0]].most},(_,i)=>old?old.n[r[0]]?.[i]??0:i<r[4]?null:0);
  function start(){if(old){Object.keys(green).forEach((k,i)=>green[k]=old.green[i]??1);Object.keys(fry).forEach((k,i)=>fry[k]=old.fry[i]??1);BUGS.forEach((r,i)=>Object.keys(bugs[r[0]]).forEach((k,j)=>bugs[r[0]][k]=old.bugs[i]?.[j]??1));tally()}
    recount();for(const b of beasts){if(b.bad&&b.kept&&b.always(b.kept[2],b.kept[3]))b.bad=0;if(b.bad||b.dom==="march")continue;b.wt=G.now()-rnd(0,1);if(b.kept){const[g,h,x,z,c,age,sex]=b.kept;b.sex=sex;b.age=age;b.grow=g;b.hunger=h;b.child=c;if(b.always(x,z)){b.home=[x,z,sheet(b).range*M];b.x=x;b.z=z}continue}
      b.hunger=rnd(.15,.95);if(sheet(b).apart>=.3&&b.dom!=='tree'&&b.dom!=='air'&&settle(b,1)){b.x=b.home[0];b.z=b.home[1]}else b.home[2]=max(.14,sheet(b).range*M*RULES.scale)}}
  return{small,hear,step,start,cast,enter,fill,prey,chew,worth,killed,leave,state,keep,log,count,recount,total,room,reach,living,green,fry,bugs,insects:r=>insects[r],water:r=>water[r],touchy,outcome,rut,peak,dry:()=>1.6-G.wetSeason()*1.2,bold:b=>(1+.6*want(b))*(1+.6*touchy(b)),hunts:b=>sheet(b).eatsMeat,scavenges:b=>sheet(b).eatsCarrion,many:(id,r)=>bugs[id]?.[r]??bugs[id]?.W??1,want}}
