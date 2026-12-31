// Food plants that come up where people have been, and ground that gets richer the more is spilled on it.
// Nobody is told any of this. You eat the soft part of a seed and spit out the stone, some stones come up, and years of camp dinners leave a grove of whatever you like to eat.
// The numbers are at the top. Nothing in here draws anything: the plants stand in the same lists as the wild ones (plants in life.js), so they cost the graphics chip nothing extra.
//
// Real plants of the time, or the nearest thing: cycads, ginkgos, relatives of the monkey puzzle, and conifers with a soft coat on the seed. Nothing had true fruit.
// What is known from living ones: the soft coat of cycad seeds is eaten raw, but the kernel is poisonous until it has been soaked for days (Bonta and others 2019). Ginkgo kernels are poisonous raw and in quantity, and the coat stinks.
// People may have spread the Parana pine through southern Brazil by carrying its nuts about (Lauterjung and others 2018). That is what this copies.
// Guesses: that the Triassic kinds were the same, how filling each is, and above all the time. Trees like these take 10 to 40 years to bear. Here it is about 38 days of play, or 3 hours.
const {hypot,min,max,abs,floor,round,random}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),DAY=288,U=22,M=1/U;

// plant: which plant it grows into, size: how tall a sprout and a grown one are, days: from seed to first crop on fair ground, tough: how little it minds dry ground.
// flesh: how filling the soft part is, 0 if there is none, bad: the chance that it makes you ill. kernel, kbad: the same for the inside, once roasted
export const SEEDS={
  redseed:{plant:'cycad',size:[.013,.1],days:36,tough:.75,flesh:.03,bad:0,kernel:.12,kbad:.8,soaks:'soakseed'},
  yellowseed:{plant:'ginkgo',size:[.013,.22],days:42,tough:.4,flesh:.02,bad:.3,kernel:.12,kbad:.04},
  nut:{plant:'araucaria',size:[.013,.25],days:46,tough:.45,flesh:0,bad:.02,kernel:.15,kbad:.01,raw:.09},
  seed:{plant:'conifer',size:[.013,.2],days:40,tough:.35,flesh:.05,bad:.02,kernel:0,kbad:0}};
// a red seed that has lain long enough in a stream or a lake to lose its poison. It won't grow any more
export const SOAKED={soakseed:{kernel:.2,kbad:.03}},SOAKING=DAY;
export const SEEDOF=Object.fromEntries(Object.entries(SEEDS).map(([k,s])=>[s.plant,k]));
// how far along: g goes from 0 to 1. Under UP it is a seed in the ground, under YOUNG anything that eats plants can finish it off, and from TRUNK on you walk round it
export const UP=.03,YOUNG=.25,TRUNK=.6;
// how long a grown one takes to bear again, and how long a seed you put down lies there before it works its way into the ground
export const AGAIN=5*DAY,SINK=150,MOST=220;
// what feeding the ground is worth. 1 is as rich as it is any use being. skill: what you can only do once you are good enough at growing things
// Fish and carcasses are well measured: trees by an Alaskan stream grew faster for 20 years of dumped salmon, and ground under a dead kangaroo was still different after five years. Ash gives potassium and lime but hardly any nitrogen, so it counts for less.
// Add a bowl of blood here once there are bowls.
export const FEED={blood:.4,fish:.6,meat:.4,grub:.12,charcoal:.1,plant:.05},DIG=2; // DIG: the level of Plant growing at which you think of digging things in
export const FADE=25*DAY,PATCH=.07,RICH=1.3; // half of it is gone after FADE. A patch is a metre and a half across
// practice at growing
export const GROW={gather:1,up:3,own:3,feed:3};
// a seed or a kernel that has been roasted, as a piece of food
export const isNut=p=>p.from in SEEDS||p.from in SOAKED,kernelOf=k=>SEEDS[k]||SOAKED[k];

const hash=(s,k)=>{let h=2166136261^k*7919;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>15,2246822507);return((h^h>>>13)>>>0)/4294967296};
// how fast something grows, 1 on fair ground. wet: how near water, 0 to 1. season: 1 at the height of the rains
export const speed=(K,wet,season,rich)=>{const m=clamp(.2+.5*wet+.5*season);return(m+(1-m)*K.tough*.8)*(.85+.95*min(1,rich))*1.4};
// the chance that a seed comes up at all
export const luck=(K,wet,rich)=>clamp(.22+.22*wet+.1*K.tough+.35*min(1,rich),0,.85);
// is this wild plant one that bears? About half of all cycads and ginkgos are male, and not everything bears in the same year
export const bears=(k,x,z,size)=>k==='cycad'?size>.07&&hash(round(x*1e3)+','+round(z*1e3),5)<.35:k==='ginkgo'?size>.24&&hash(round(x*1e3)+','+round(z*1e3),5)<.5:k==='araucaria'&&size>.28&&hash(round(x*1e3)+','+round(z*1e3),5)<.4;

export function grove(G){
  // D() gives the camp's own data, where both lists are kept: D().grove [{id,x,z,a,k,g}] and D().soil [{id,x,z,n}]
  const D=G.data,wets=new WeakMap,drawn=new Map,guts=new WeakMap,fed=new WeakMap,smells=[],newId=()=>random().toString(36).slice(2,10).padEnd(8,'0'),r4=v=>+v.toFixed(4);
  const wetOf=p=>{let w=wets.get(p);if(w===undefined)wets.set(p,w=clamp(1-G.wetAt(p.x,p.z)/.6));return w};

  /* ---------------- the ground ---------------- */
  function rich(x,z){let s=G.burnt(x,z)*.2;for(const o of D().soil){const d=hypot(o.x-x,o.z-z);if(d<PATCH*2)s+=o.n*(1-(d/(PATCH*2))**2)}return min(RICH,s)}
  // n: how much, from FEED. smell: whether it is something a meat eater would come and look at
  function feed(x,z,n,smell){if(!(n>0)||G.hw(x,z)<0)return;let b=null,bd=PATCH;for(const o of D().soil){const d=hypot(o.x-x,o.z-z);if(d<bd){bd=d;b=o}}if(b)b.n=min(RICH,b.n+n);else{D().soil.push({id:newId(),x:r4(x),z:r4(z),n:min(RICH,n)});if(D().soil.length>MOST)D().soil.shift()}
    if(smell){smells.push({x,z,t:140});if(smells.length>8)smells.shift()}G.dirty()}

  /* ---------------- seeds and plants ---------------- */
  const fits=(x,z)=>G.ht(x,z)>.004&&G.hw(x,z)>.002&&G.slope(x,z)<.8&&!G.salt(x,z,.3);
  // a and the numbers after it are cut short the same way they are when sent, and a is picked so that the poorest phone draws it too (see sowWindow in life.js)
  function add(k,x,z,mine=0){if(!SEEDS[k]||!fits(x,z))return null;const L=D().grove;if(L.length>=MOST){const i=L.findIndex(p=>p.g<UP);if(i<0)return null;L.splice(i,1)}let a;do a=r4(random()*6.28);while((a*97)%1>.5);const p={id:newId(),k,x:r4(x),z:r4(z),a,g:0};if(mine)p.mine=1;L.push(p);G.dirty();return p}
  const size=p=>{const s=SEEDS[p.k].size;return s[0]+(s[1]-s[0])*min(1,p.g)**1.15};
  function draw(p){const o=drawn.get(p),s=size(p);if(p.g<UP||!G.inside(p.x,p.z,2.95)){undraw(p);return}if(o&&o.s>=s*.96&&o.s<=s*1.02)return;const L=G.plants[SEEDS[p.k].plant]?.list;if(!L)return;
    if(o){o.e[3]=s;o.s=s}else{const e=[p.x,G.ht(p.x,p.z),p.z,s,p.a,1];e.own=1;L.unshift(e);drawn.set(p,{e,s,L})}if(abs(p.x-G.OFF.x)<1.4&&abs(p.z-G.OFF.z)<1.4)G.replant()}
  function undraw(p){const o=drawn.get(p);if(!o)return;drawn.delete(p);const i=o.L.indexOf(o.e);if(i>=0){o.L.splice(i,1);G.replant()}}
  // the lists have just been filled again because the ground moved: put ours back
  function stock(){drawn.clear();for(const p of D().grove)draw(p)}
  function lose(p){const L=D().grove,i=L.indexOf(p);if(i>=0)L.splice(i,1);gone(p);G.dirty()}
  // it has been taken off the list, here or on a friend's phone
  function gone(p){undraw(p);if(p.g>=TRUNK)G.blocked()}
  const key=p=>'g'+p.id,ripe=p=>p.g>=1&&G.free(key(p),AGAIN);
  const crop=(p,lv)=>1+round(min(1,rich(p.x,p.z))*2)+(lv>=3?1:0);
  function gather(p,lv){if(!ripe(p))return 0;const n=G.give(p.k,crop(p,lv));if(n)D().taken[key(p)]=D().t;return n}

  /* ---------------- animals ---------------- */
  // left alone, and with nothing better to do
  const idle=b=>b.near&&!b.dead&&!b.bad&&G.mine(b)&&b.dom==='land'&&!b.mine&&!b.met&&!b.prey_&&!b.chaser&&!b.with&&!b.trail&&!b.trek?.on&&b.pose!=='sleep'&&!(b.q[0]&&(b.q[0].cur||b.q[0].hunt||b.q[0].raid||b.q[0].lie||b.q[0].hot||b.q[0].c||b.q[0].nib||b.q[0].yard));
  const foodOf=b=>G.HUMANS[b.id]?.food||'';
  // what an animal swallows whole comes out somewhere else, with something to grow in
  const ate=(b,k)=>{if(SEEDS[k]&&random()<.6)guts.set(b,{k,t:80+random()*200})};
  const go=(b,p,q)=>{b.lk=0;b.q=[{go:[p.x+(random()-.5)*.014,p.z+(random()-.5)*.014],txt:q.on,run:.85,nib:p},{pose:q.pose,t:4+random()*4,txt:q.txt,nib:p,face:[p.x,p.z]}]};
  function visit(){const near=D().grove.filter(p=>p.g>=UP&&(p.g<YOUNG||ripe(p))&&abs(p.x-G.OFF.x)<1.6&&abs(p.z-G.OFF.z)<1.6);if(!near.length&&!smells.length)return;
    for(const b of G.beasts){if(!idle(b))continue;const f=foodOf(b);
      if(near.length&&b.hunger>.35&&random()<.012){const p=near[random()*near.length|0],d=hypot(p.x-b.x,p.z-b.z),leaf=p.g<YOUNG;if(d<(leaf?.3:.45)&&(leaf?/plant/:/seed|anything/).test(f)&&b.ok(p.x,p.z)){go(b,p,leaf?{on:'Browsing its way along',pose:'eat',txt:'Eating a young plant'}:{on:'Going over to some fallen seeds',pose:'eat',txt:'Picking up fallen seeds'});continue}}
      if(smells.length&&b.P.diet==='meat'&&b.hunger>.25&&random()<.25){const s=smells[random()*smells.length|0],n=G.nose(b);if(hypot(s.x-b.x,s.z-b.z)*U<(8+30*n*n)*1.3*G.carry(s.x,s.z,b.x,b.z)&&b.ok(s.x,s.z))go(b,s,{on:'Following a smell of blood',pose:'sniff',txt:'Smelling blood in the ground'})}}}
  function chew(dt){for(const b of G.beasts){if(b.dead)continue;const q=b.q[0],p=q?.nib;if(p?.k&&q.pose&&hypot(b.x-p.x,b.z-p.z)<.05+b.size*.45){q.n=(q.n||0)+dt;if(q.n>2.2){q.n=-99;if(!D().grove.includes(p)){q.t=0;continue}b.hunger=max(0,b.hunger-.12);
        if(p.g<YOUNG){p.g-=.14;p.v=(p.v||0)+1;if(p.g<UP)lose(p);else draw(p)}else{D().taken[key(p)]=D().t;ate(b,p.k)}G.dirty()}}}}

  /* ---------------- as time goes by ---------------- */
  let owed=0;function step(dt){chew(dt);owed+=dt;if(owed<2)return;const t=owed;owed=0;for(let i=smells.length;i--;)if((smells[i].t-=t)<0)smells.splice(i,1);
    const S=D().soil,fade=.5**(t/FADE);for(let i=S.length;i--;)if((S[i].n*=fade)<.004)S.splice(i,1);
    // the dead feed the ground they lie on, bigger ones for longer
    for(const b of G.beasts){const u=b.dead?null:guts.get(b);if(u&&(u.t-=t)<0){guts.delete(b);if(G.mine(b)&&b.dom==='land'){feed(b.x,b.z,.1);add(u.k,b.x,b.z)}}
      if(b.dead&&!b.bad&&!b.away&&G.mine(b)&&(b.dt||0)>40){const n=fed.get(b)||0,most=clamp(b.size*(b.grow||1)*2.2,.08,1);if(n<most){fed.set(b,n+t*.006);feed(b.x,b.z,t*.006)}}else if(!b.dead&&fed.has(b))fed.delete(b)}
    const L=D().grove,wet=G.wetSeason();for(const p of[...L]){const K=SEEDS[p.k],was=p.g,w=wetOf(p),r=rich(p.x,p.z);
      // fire takes all of them but a grown cycad, which shoots again from the trunk as they do today
      if(was>=UP&&(G.hot(p.x,p.z)&&!(p.k==='redseed'&&was>=TRUNK)||was<TRUNK&&G.fires().some(f=>f.fuel>0&&hypot(f.x-p.x,f.z-p.z)<.035))){lose(p);continue}
      if(was<1)p.g=min(1,was+t/(K.days*DAY)*speed(K,w,wet,r));
      if(was<UP&&p.g>=UP){const taken=L.some(o=>o!==p&&o.g>=UP&&(o.g>was)&&hypot(o.x-p.x,o.z-p.z)<.045)||G.trees.some(o=>abs(o.x-p.x)<.05&&abs(o.z-p.z)<.05&&hypot(o.x-p.x,o.z-p.z)<.036)||G.posts().some(q=>hypot(q[0]-p.x,q[1]-p.z)<.012);
        if(taken||!fits(p.x,p.z)||hash(p.id,1)>luck(K,w,r)){lose(p);continue}if(p.mine)G.practise(GROW.up)}
      if(was<TRUNK&&p.g>=TRUNK)G.blocked();draw(p)}
    visit()}
  const clear=()=>{for(const p of[...drawn.keys()])undraw(p)};
  return{add,feed,rich,clear,step,stock,draw,gone,gather,ripe,ate,size,smells,posts:()=>D().grove.filter(p=>p.g>=TRUNK).map(p=>[p.x,p.z])}}
