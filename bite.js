// How a fish finds what is on the end of a line, in a basket or in a pool, and what it does about it. Every bite is a fish that is really there, and can be seen coming.
// fishing.js calls biting() once, and then step() with everything in the water that has bait on it. Nothing here knows an animal by name but for where in the water it feeds: what it likes comes from what it eats (traits.js), and how far off it finds it from its eyes and nose (senses.js).
// What follows from that by itself: bugs bring small fish and lungfish, guts and meat bring sharks and hunters, and a small fish on the hook or a lure the biggest hunters. After dark those that go by their eyes find nothing, and those that go by smell still do. A full one isn't interested. Deep and shallow water hold different ones.
// What rests on something real: sharks follow a smell for a long way, most fish feed by sight, and plenty of them mouth a bait before they take it. The distances, chances and times are guesses, and so is most of LEVEL.
const {sin,cos,PI,hypot,min,max,random,exp,atan2}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),rnd=(a,b)=>a+random()*(b-a);
export const BITE={
  see:10,smell:22,  // metres at which the best eyes and the best nose there could be would find the best bait
  spread:.45,       // metres a second that a smell goes through the water
  look:.7,          // seconds between one chance and the next, for a fish that is near enough
  keen:.8,          // how likely it is to come, each time, with everything in the bait's favour
  layer:1.1,        // metres above or below where it feeds that put most of them off
  dark:.9,          // how much of a fish's sight the night takes
  // shows: how well it is seen. smells: how well it is smelt. long: metres
  baits:{bug:{shows:1,smells:.7,long:.03},guts:{shows:.6,smells:1,long:.09},meat:{shows:.5,smells:.7,long:.06},fish:{shows:.9,smells:.75,long:.16},lure:{shows:1.5,smells:0,long:.12}},
  // doubt: how often it goes off again after a look, how much more with somebody moving about close by (metres), and how much less for each level of fishing
  doubt:{plain:.2,stirred:.4,near:7,skill:.03},off:[12,35],
  strip:.13};       // how often a peck takes the bait off
export const BAITS=['bug','guts','meat','fish'];
// where in the water it feeds: 0 on the bottom, 2 near the top. The rest are in between. Teeth for crushing shells go with the bottom, and flying fish with the top
const LEVEL={0:'Ceratodus Arganodus Ptychoceratodus Acrodus Lissodus Reticulodus Lonchidion Sargodon Colobodus Agkistracanthus Endennia',2:'Italopterus Pholidophorus Pholidoctenus Legnonotus Saurichthys Lasalichthys Cionichthys Synorichthys'};
export const level=id=>LEVEL[0].includes(id)?0:LEVEL[2].includes(id)?2:1;
// how high off the bed that is in water so deep, both in the same units
export const feeds=(id,deep,m=1)=>[.1*m,max(deep*.5,deep-2*m),max(deep*.8,deep-.3*m)][level(id)];
// how much it would like one of these, 0 to about 1. s: its sheet. L: metres long
export function likes(s,kind,L){const p=s.prey||0,w=s.waterlife||0,t=s.tracks?1:0,B=BITE.baits[kind];if(!B)return 0;
  const v=kind==='bug'?w+(s.insects||0)+.5*p:kind==='guts'?.3*w+p+.45*t:kind==='meat'?.35*w+.9*p+.3*t:kind==='fish'?3.2*p+.15*t:2.6*p+.2*w;
  // a crumb isn't worth a big one's while, and nothing takes what it couldn't get its mouth round
  return clamp(v,0,1.1)*min(1,B.long/(.06*L))*(B.long>L*.6?.05:1)}
// metres from which it can find this. t: seconds it has been in the water. light: 1 by day
export const finds=(s,kind,t,light)=>{const B=BITE.baits[kind];return max((s.see||0)*BITE.see*B.shows*light,min((s.smell||0)*BITE.smell*B.smells,.5+t*BITE.spread))};
// the chance, each time it looks. d: metres off. dh: metres above or below where it feeds. hunger: 0 full, 1 hungry
export function notice(s,L,kind,{d,dh=0,t=99,light=1,hunger=.6,dim=0}){const r=finds(s,kind,t,light);return d>r?0:BITE.keen*likes(s,kind,L)*clamp(.35+.75*hunger)*(1-.75*d/r)*exp(-Math.abs(dh)/BITE.layer)*(1+.35*dim)}
// how it takes it. pecks: how many times it tries it first. hard: how much that shows. holds: how long it keeps it in its mouth, as a share of the usual
export const manner=(s,L)=>s.tracks?{pecks:[1,2],every:1.1,hard:.9,holds:1.1}:(s.see||0)<.4?{pecks:[0,1],every:1.6,hard:.35,holds:1.6}:(s.prey||0)>.25?{strike:1,pecks:[0,0],every:1,hard:1,holds:.9}:{pecks:[1,L<.25?5:3],every:.65,hard:.45,holds:1};

export function biting(G){const B=BITE,at=new Map,len=b=>b.row[2]*(b.grow||1);let t=0;
  const fit=b=>b.P.fishy&&!b.dead&&!b.bad&&!b.away&&!b.sc&&!b.prey_&&!b.chaser&&!b.quarry&&!(b.gash>0)&&!b.snag&&!(b.stun>G.now());
  function leave(b,secs=rnd(...B.off)){const n=at.get(b);at.delete(b);b.bait=null;b.to=null;b.offT=G.now()+secs;if(n?.c.on===b)n.c.on=null}
  const clear=(b,x0,z0,x1,z1)=>{const n=max(3,Math.ceil(hypot(x1-x0,z1-z0)*U/1.2));for(let i=1;i<n;i++)if(!b.ok(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n))return false;return true};
  // the way there through the water: straight, or round one bend. Null if there is none
  function way(b,c){if(clear(b,b.x,b.z,c.x,c.z))return[c.x,c.z];const dx=c.x-b.x,dz=c.z-b.z;for(const k of[.25,-.25,.5,-.5,.9,-.9]){const x=b.x+dx/2-dz*k,z=b.z+dz/2+dx*k;if(b.ok(x,z)&&clear(b,b.x,b.z,x,z)&&clear(b,x,z,c.x,c.z))return[x,z]}return null}
  // L: what there is in the water with bait on it. x, z: where. kind: of bait. up: how high off the bed it hangs, in metres. t: seconds it has been there. peck(b,hard), and take(b), which answers true if the fish has it in its mouth now. line: it can swim off with it
  function step(dt,L){for(const[b,n]of[...at])if(b.bait!==n)at.delete(b)/* it has died out there, and another lives in its place */;else if(n.st==='fight'){if(b.dead||b.away||!G.mine(b))leave(b)}else if(!fit(b)||!G.mine(b)||!L.includes(n.c)||!n.c.kind||n.c.on&&n.c.on!==b||(n.age+=dt)>70)leave(b,n.c.on?rnd(3,9):undefined);else nose(b,n,dt);
    if((t-=dt)>0)return;t=B.look;const now=G.now(),dark=G.night(),dim=G.dim();
    for(const c of L){if(!c.kind||c.on||c.full)continue;const deep=-G.hw(c.x,c.z)*U;for(const b of G.beasts){if(at.has(b)||now<(b.offT||0)||now<(b.calm||0)||!fit(b))continue;const d=hypot(b.x-c.x,b.z-c.z)*U;if(d>B.smell*1.1)continue;const s=G.sheet(b.id),l=len(b);
        if(random()>=notice(s,l,c.kind,{d,dh:feeds(b.id,deep)-c.up,t:c.t,light:max(1-B.dark*dark,c.lit||0),hunger:b.hunger??.6,dim}))continue;const w=way(b,c);if(!w||!G.take(b))continue;
        const m=manner(s,l);at.set(b,b.bait={c,via:w,st:'come',age:0,t:0,a:random()*6.3,bad:0,m,left:0,v:b.speed,up:c.up});b.to=w;b.txt='On its way to something it has found';c.seen=1}}}
  function nose(b,n,dt){const c=n.c,d=hypot(b.x-c.x,b.z-c.z)*U,by=.25+b.size*U*.45;n.up=c.up;n.t-=dt;
    if(n.st==='on'){// off it goes with it, slowly, and away from whoever is there
      if(!n.to){const e=G.me();let g=null,bs=-9;for(let i=0;i<14;i++){const a=i*.449,x=b.x+cos(a)*.12,z=b.z+sin(a)*.12;if(b.ok(x,z)){const q=(e?hypot(x-e.x,z-e.z):0)+rnd(0,.03);if(q>bs){bs=q;g=[x,z]}}}n.to=g||[b.x,b.z]}b.to=n.to;n.v=b.speed*.75;b.txt='It has the bait in its mouth';if(c.line){c.x=b.x+cos(b.yaw)*b.size*.4;c.z=b.z-sin(b.yaw)*b.size*.4}return}
    if(n.st==='come'){if(n.via&&(hypot(n.via[0]-b.x,n.via[1]-b.z)*U<.6+b.size*U*.5||hypot(n.via[0]-c.x,n.via[1]-c.z)<.01))n.via=null;b.to=n.via||[c.x,c.z];n.v=b.speed*(n.m.strike&&d<2.5?3:1.5);if(b.stuck>.8&&(n.bad+=dt)>2||n.bad>9)return leave(b);if(d<by||n.m.strike&&d<by+.3){if(n.m.strike)return bite(b,n);n.st='look';n.t=rnd(.8,2.8);b.txt='Having a look at it'}return}
    if(d>by+2.2){n.st='come';return}
    if(n.st==='look'){n.a+=dt*1.2;b.to=[c.x+cos(n.a)*by*1.2*M,c.z+sin(n.a)*by*1.2*M];n.v=b.speed*.45;if(n.t>0)return;
      const D=B.doubt,e=G.me(),near=e&&hypot(e.x-c.x,e.z-c.z)*U<D.near&&(e.v||0)>.012;if(c.line&&random()<clamp(D.plain+(near?D.stirred:0)-D.skill*G.level()-.1*G.night(),.04,.8)){b.txt='It didn’t like the look of it';return leave(b)}
      n.st='peck';n.left=Math.round(rnd(...n.m.pecks));n.t=.3;return}
    // trying it, a little at a time
    b.to=[c.x,c.z];n.v=b.speed*.7;if(n.t>0||d>by+.25)return;if(n.left-->0){n.t=n.m.every*rnd(.6,1.5);b.txt='Pecking at it';c.peck?.(b,n.m.hard);return}bite(b,n)}
  function bite(b,n){if(!n.c.take(b)){if(at.has(b))leave(b);return}if(n.c.line){n.c.on=b;n.st='on';n.to=null}else{at.delete(b);b.bait=null}}
  // the hook is in it: from here on fight.js says where it goes
  const hooked=(b,c)=>{const n=at.get(b)||{c,age:0,v:b.speed,up:c.up};n.st='fight';at.set(b,b.bait=n)};
  // what was at this leaves it. scare: it got a fright
  function off(c,scare){for(const[b,n]of[...at])if(n.c===c){leave(b);if(scare)G.spook(b,c.x,c.z,scare)}}
  return{step,leave,off,hooked,at:c=>[...at].filter(([,n])=>n.c===c).map(([b])=>b)}}
