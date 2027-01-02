// Getting rocks out of a river. Vin: "the riverbed should be all rocks", and "it should be more a case of like get rocks as opposed to oh, there's a rock there".
// One press: he goes to the nearest shallow stretch of river, works stones loose by hand or with a stick, and takes them home, on the sled if there is one by him and otherwise in his arms, as many times as it takes.
// Running water carries the mud off and leaves the stones, so a river has them and a lake doesn't. There are metres of gravel under a river, far more than anybody could shift, so the bed never runs out.
// The walking is errand.js, the sled boats.js, and what he can carry goes by weight like everything else. Your thumb on the stick puts an end to it, and a press starts it again from wherever he has got to.
const M=1/22,{hypot,sin,cos,min,max,floor,ceil,PI}=Math;
// far: how far off he looks for a river, or for home, in metres. deep: how much water he reaches down through, from and to. go: stones in one go, and secs how long that takes by hand, stick how much quicker with something to lever with. load: how many he puts on a sled, and arms how many he fetches in all without one. by: how near the sled has to be. least: stones a sled has to have room for to be worth taking. tries: how often he goes back for a sled that caught on something
export const QUARRY={far:40,deep:[.08,.32],go:4,secs:4.2,stick:.7,load:80,arms:60,by:12,least:12,tries:3};
// Clay out of a bed of it goes the same way (Vin: "places where you can just prise clay out the ground"). look: he only offers it when he is this near one, in metres, as finding a bed is up to you. There are metres of it under the top, so a bed doesn't run out either
export const CLAYPIT={...QUARRY,secs:3.4,load:60,arms:40,look:4};
// the nearest place in a ring of places, or null. good(x,z) says whether it will do: 0 no, 1 yes, 2 too far in, so the place is somewhere on the way there, as a steep bank has only a thin strip of shallows
export function nearest(x,z,good,far=QUARRY.far){for(let d=0;d<=far;d+=d<8?.5:1){const n=d?ceil(2*PI*d/1.4):1;for(let i=0;i<n;i++){const a=i/n*2*PI,X=x+sin(a)*d*M,Z=z+cos(a)*d*M;const g=good(X,Z);if(g===2){let a=0,b=1;for(let k=0;k<12;k++){const m=(a+b)/2,px=x+(X-x)*m,pz=z+(Z-z)*m,h=good(px,pz);if(h===1||h===true)return{x:px,z:pz,d:d*m};if(h)b=m;else a=m}}else if(g)return{x:X,z:Z,d}}}return null}
// P: QUARRY or CLAYPIT. G: name, what the button says, many, what the things are called, good(x,z) whether a place will do when it isn't a river's bed, at(b) told which place he works at. me, can(e) whether he is free to go, hands, rocky(x,z) whether that is a river's bed, depth(x,z) metres of water, iced, homes() where things are kept, sleds(), spare(o) kilos it still takes, haul() what he pulls, take(o), drop(), load(o,n) puts stones on a sled, room() how many more he can carry at a steady walk, give(n), bag() stones on him, kept() stones in reach with his own, keep how many stay on him, stow(o,x,z) puts all of it away and says how many, walk(at,then), dig(secs,stick,then), stick(), busy(), got(text)
export function quarry(G,P=QUARRY){let job=null,spot=null,sx=9e9,sz=0,st=-9;
  const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)/M,good=G.good||((x,z)=>{const d=G.depth(x,z);return d<P.deep[0]||G.iced(x,z)||!G.rocky(x,z)?0:d>P.deep[1]?2:1});
  // looked for again only once he has moved a bit, or after a while, as the water goes up and down
  function bed(e,now){if(hypot(e.x-sx,e.z-sz)>1.5*M||now-st>6||now<st||spot&&G.iced?.(spot.x,spot.z)){sx=e.x;sz=e.z;st=now;spot=nearest(e.x,e.z,good,P.look||P.far)}return spot}
  const home=e=>G.homes().filter(o=>gap(o,e)<=P.far).sort((a,b)=>gap(a,e)-gap(b,e))[0]||null;
  const go=(at,then)=>{const j=job;G.walk({x:at.x,z:at.z},()=>{if(job===j)then()})};
  function begin(){const e=G.me(),b=e&&bed(e,G.now());if(!b||job||!G.can(e))return;const h=home(e);G.at?.(b);job={home:h&&{x:h.x,z:h.z},sled:null,bed:b,n:0,tries:0};out()}
  // off to the river, with the sled if there is one about
  function out(){const j=job,e=G.me(),b=P.look?j.bed:bed(e,G.now());if(!b)return end();const held=G.haul();if(held&&!G.sleds().includes(held))return end();
    const s=j.home?held||G.sleds().filter(o=>gap(o,e)<P.by&&G.spare(o)>=P.least).sort((a,c)=>gap(a,e)-gap(c,e))[0]:null;
    j.sled=s||null;if(s&&s!==held)return go(s,()=>{if(!G.take(s))j.sled=null;there(b)});there(b)}
  const there=b=>go(b,()=>{const e=G.me();if(gap(b,e)>2.6){G.got('He can’t get to the '+(P.look?'clay':'river')+' from here');return end()}if(G.haul())G.drop();if(job.sled&&gap(job.sled,e)>5)job.sled=null;job.on=0;dig()});
  // enough: this load is as much as he will take
  const more=()=>{const j=job;return j.sled?min(G.spare(j.sled),P.load-j.on):min(G.room(),j.home?P.arms-j.n-j.on:1e9)};
  function dig(){const j=job;if(more()<1)return j.on||G.bag()>G.keep?back():(G.got('You can’t carry any more '+G.many()),end());
    const s=G.stick();G.dig(P.secs*(s?P.stick:1),s,()=>{if(job!==j)return;const n=floor(min(P.go,more()));if(n>0){if(j.sled)G.load(j.sled,n);else G.give(n);j.on+=n}dig()})}
  function back(){const j=job;if(!j.home)return end();if(j.sled&&G.haul()!==j.sled&&!G.take(j.sled))return end();
    go(j.home,()=>{if(gap(j.home,G.me())>6){G.got('He can’t get home from here');return end()}
      // it caught on something on the way
      if(j.sled&&G.haul()!==j.sled){if(++j.tries>P.tries)return end();return go(j.sled,back)}
      if(j.sled)G.drop();j.n+=j.on;j.on=0;G.stow(j.sled,j.home.x,j.home.z);if(j.sled||j.n>=P.arms){G.got(j.n+' '+G.many()+' brought home');return end()}out()})}
  const end=()=>{job=null};
  return{begin,step(){if(job&&!G.busy())job=null},get on(){return!!job},get job(){return job},bed,
    // by the river it is what the place is for. At home it is one of the things he could do, and sooner when he is short of stones
    options(e){if(job||!G.can(e,1))return[];const b=bed(e,G.now());if(!b)return[];const by=b.d<4,h=home(e);if(P.look?!G.good(b.x,b.z):!by&&!(h&&gap(h,e)<8))return[];return[{n:G.name,...(by?{now:1}:G.kept()<P.arms?{}:{low:1}),f:begin}]}}}
