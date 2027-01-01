// Small hunters in numbers. One of them alone keeps its distance from anything as tall as you. Enough of them together don't.
// There is no plan of attack in here. Each one has its own nerve, which goes up and down with what it can see, and it jumps when it has enough:
//   up:   company, an empty stomach, you hurt, you with your back turned, you running, the dark, and above all another one already hanging off you
//   down: fire, shouting, friends beside you, being hit, and seeing one of its own killed
// So they gather, circle and call, one that has the nerve goes first, and if it gets hold of you the others follow. If it goes badly for the first few, the rest lose heart one by one.
// life.js calls mob() once with what it needs to know about the world. Nothing here tells the player any of it.
//
// How sure is this? Hundreds of Coelophysis were buried together at Ghost Ranch, but that may only mean they gathered at water or died in one flood. Nobody has shown that any
// dinosaur of the time hunted as a pack. Living crocodiles, Komodo dragons and many birds do mob a kill together without any plan, so that is what this copies: a loose crowd, not wolves.
// That they had grasping hands with sharp claws, and rows of blade-like teeth, is in the bones. Every number is a guess.
import {TEMPER} from './rules.js?v=1911300000';
const {sin,cos,PI,hypot,min,max,abs,random,atan2}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
// pack: how strongly a kind is drawn on by company (humans.js) to do this at all. kg: the heaviest that does it. least, most: how many it takes, and how many come. call: how far the first one's call brings others, in metres
// new: seconds a new character is left alone. hold: how many can hang on at once, standing and on the ground. leap: from how far it jumps, in metres, and how long it's in the air
export const MOB={pack:10,kg:45,least:4,most:10,call:26,new:576,hold:[4,6],leap:[4.6,.4],ring:[8.5,3.4],patience:35,harm:.022};
// what each thing does to its nerve
export const NERVE={start:-.55,each:.13,hungry:.35,hurt:.4,behind:.28,running:.2,dark:.18,first:.38,down:.35,torch:.95,friend:.24,loud:.4,wounded:.7,fear:.5,bold:.3,mood:.12,nerve:.22};
// how much nerve it takes to jump: each animal has its own, and keeps it
const grit=b=>.36+.34*((b.seed*7.31)%1);

export function mob(G){
  const gang=new Set;let t=0,fear=0,downT=0,down=0,upT=0,lastLeap=0,jolt=0,joltA=0,yaw0=null,bitten=0,met=0;
  const me=()=>G.me(),kg=b=>G.kg(b)*max(.2,(b.grow||1)**3),fits=b=>{const H=G.HUMANS[b.id];return!!H&&H.pack>=MOB.pack&&b.dom==='land'&&G.kg(b)<=MOB.kg};
  const free=b=>!b.dead&&!b.bad&&!b.mine&&!b.prey_&&!b.chaser&&!b.fall&&!b.child&&(b.grow||1)>.7&&b.pose!=='sleep'&&G.now()>=(b.full||0)&&!((b.tame||0)>.5)&&b.hunger>TEMPER.peckish; // one that has eaten has no reason to risk it, whatever the others are doing
  const on=()=>{let n=0;for(const b of gang)if(b.mob.on)n++;return n},busy_=()=>{let n=0;for(const b of gang)if(b.mob.on||b.mob.fly)n++;return n};
  function add(b){if(!G.take(b))return false;const e=me();b.mob={nerve:0,ang:atan2(b.z-e.z,b.x-e.x),way:random()<.5?1:-1,t:0,low:0,wait:0};b.mine={t:0,lost:0,on:1,mob:1};b.met={w:'go',t:0,off:0,nx:0};b.trail=null;b.with=null;b.lk=0;b.q=[];gang.add(b);return true}
  // b has made up its mind to go for you. True if there are enough of them for it to be done this way
  function start(b){if(!fits(b)||!free(b))return false;if(gang.size){if([...gang][0].id!==b.id||gang.size>=MOB.most)return false;return add(b)}
    if(G.age()<MOB.new)return false;const L=G.nearL().filter(o=>o!==b&&o.id===b.id&&free(o)&&hypot(o.x-b.x,o.z-b.z)<MOB.call*M).sort((p,q)=>hypot(p.x-b.x,p.z-b.z)-hypot(q.x-b.x,q.z-b.z));
    if(L.length+1<MOB.least)return false;t=fear=bitten=0;met=0;lastLeap=0;if(!add(b))return false;G.call(b,'chirp',.6,'contact');for(const o of L)if(gang.size<MOB.most)add(o);return true}
  // let go, and stagger back from you
  function off(b,back=.09){const m=b.mob;if(!m)return;const was=m.on;m.on=m.fly=0;m.wait=rnd(1.4,2.8);if(!was)return;const e=me(),a=atan2(b.z-e.z,b.x-e.x);for(const q of[back,back*.6,back*.3]){const x=e.x+cos(a)*(m.r+q),z=e.z+sin(a)*(m.r+q);if(b.ok(x,z)){m.push=[x,z,.25];break}}b.q=[{pose:'look',t:.8,txt:'Knocked off its feet',cur:1}]}
  function leave(b,txt,k=rnd(60,120)){const m=b.mob;b.mob=null;gang.delete(b);if(!b.mine?.mob)return;b.mine=null;if(b.dead)return;b.full=G.now()+k;b.met={w:'stay',t:0,off:0,nx:G.now()+20};b.q=[];const e=me();if(e)b.bolt(e,txt,1.7,.5);if(m?.scared)G.learn(b,'cowed');G.tell(b)}
  function clear(){for(const b of gang){b.mob=null;if(b.mine?.mob)b.mine=null}gang.clear();down=downT=0;yaw0=null}
  // somebody else has seen to it: killed, driven off by fire or shouting, or taken over by a friend's phone
  function prune(){for(const b of[...gang])if(b.dead||b.bad||!b.mine?.mob||!G.mine(b)){gang.delete(b);b.mob=null;const k=b.dead?.3:.12;fear+=b.dead?.22:.07;for(const o of gang)o.mob.nerve-=k}}

  /* ---------------- making up its mind, a few times a second ---------------- */
  function step(dt){prune();const e=me();if(!gang.size||!e||e.dead)return;t+=dt;const N=NERVE,now=G.now(),n=on(),L=[...gang],mates=G.mates().filter(p=>hypot(p.x-e.x,p.z-e.z)<4*M).length,running=e.v>.08,torch=G.torch(),fx=-sin(e.yaw),fz=-cos(e.yaw),deep=G.hw(e.x,e.z)<-.03;
    // it wears off if nobody ever gets hold of you
    if(n)bitten=t;else if(t-bitten>MOB.patience)fear+=dt*.03;if(gang.size<2)for(const b of L)b.mob.scared=1;
    for(const b of L){const m=b.mob,d=hypot(b.x-e.x,b.z-e.z),H=G.HUMANS[b.id],high=G.aloft(b),lost=G.hides(b)&&d>.1;m.t+=dt;m.wait-=dt;m.gone=lost?(m.gone||0)+dt:0;if(m.fly)continue;
      const back=(fx*(b.x-e.x)+fz*(b.z-e.z))/(d||1)<-.1,pals=L.filter(o=>o!==b&&hypot(o.x-b.x,o.z-b.z)<.8).length;
      let want=N.start+N.each*min(8,pals)+N.hungry*clamp(b.hunger)+N.hurt*(1-e.hp)+(back?N.behind:0)+(running?N.running:0)+N.dark*G.night()+N.first*min(3,n-(m.on?1:0))+(down?N.down:0)-(torch?back?N.torch*.65:N.torch:0)-N.friend*mates-(e.st==='loud'?N.loud:0)-N.wounded*(1-clamp((b.hpl??1e9)/G.full(b)))-N.fear*(b.mem?.fear||0)+N.bold*(b.mem?.bold||0)-N.nerve*G.nerve()-fear+N.mood*sin(now*.23+b.seed);
      if(high||deep)want=min(want,-.4);m.nerve=min(1,m.nerve+clamp(want-m.nerve,-.6*dt,(n?.9:.07)*dt*(.7+.6*((b.seed*1.93)%1))));
      // one that has hold of you keeps it until it has really had enough
      if(m.on){if(m.nerve<-.15)off(b);continue}m.low=m.nerve<-.1&&want<.05?m.low+dt:max(0,m.low-dt*.5);
      if(m.low>2.5||gang.size<2){m.scared=1;leave(b,'Losing its nerve');continue}if(d>1.5||m.gone>6||!b.near||t>110&&!n){leave(b,'Given up on you',rnd(30,60));continue}
      if(m.wait>0)continue;
      // the jump
      const cap=MOB.hold[down?1:0];
      if(m.nerve>grit(b)&&t>5&&d<MOB.leap[0]*M&&d>.03&&busy_()<cap&&now-lastLeap>(n?.22:.9)&&!high&&!deep&&!lost&&b.ok((b.x+e.x)/2,(b.z+e.z)/2)&&!G.blocks(b.x,b.z,e.x,e.z)){lastLeap=now;const T=MOB.leap[1]*(.75+.25*d/(MOB.leap[0]*M));m.fly=T;m.T=T;m.from=[b.x,b.z];
        // where you will be if you carry on as you are. Step aside and it misses
        m.to=[e.x+(e.vx||0)*T*.8,e.z+(e.vz||0)*T*.8];b.q=[{pose:'leap',t:T+.2,txt:'Jumping at you',cur:1,at:[e.x,e.y+1.1*M,e.z]}];b.hush=0;if(!n)G.call(b,'display',.8);continue}
      // round and round, closer as it gets bolder
      m.ang+=m.way*dt*rnd(.15,.75);if(random()<dt*.12)m.way*=-1;const k=clamp((m.nerve+.2)/.7),R=(MOB.ring[0]+(MOB.ring[1]-MOB.ring[0])*k)*M;let g=null;for(const o of[0,.5,-.5,1,-1,1.7,-1.7]){const a=m.ang+o,x=e.x+(e.vx||0)*.5+cos(a)*R,z=e.z+(e.vz||0)*.5+sin(a)*R;if(b.ok(x,z)&&!G.solid(x,z,b.size*.12,b.size)){g=[x,z];m.ang=a;break}}
      const far=g?hypot(g[0]-b.x,g[1]-b.z):0,s=b.q[0];if(random()<dt*.09)G.call(b,'chirp',.4,'contact');
      if(!g||far<.03&&!running){if(!s?.wt)b.q=[{pose:'stalk',t:rnd(.5,1.4),txt:'Watching you with the others',face:[e.x,e.z],cur:1,wt:1}]}
      else{const run=d>R*1.6||running?2.7:.9+.7*k,txt='Circling you with the others (hunting together is a guess)';if(s?.go&&s.mb){s.go=g;s.run=run}else b.q=[{go:g,txt,run,cur:1,mb:1}]}}}

  /* ---------------- hanging on, every frame ---------------- */
  function reach(b){return b.P.sp.at(-1)[0]*b.k*.62+.006}
  function land(b,e){const m=b.mob,r=reach(b);let a=atan2(b.z-e.z,b.x-e.x);if(hypot(b.x-e.x,b.z-e.z)>r+.034||G.aloft(b)){m.fly=0;m.wait=rnd(.8,1.8);m.nerve-=.12;b.v=b.speed*1.5;b.q=[{pose:'look',t:.7,txt:'Missed you',cur:1}];return}
    // not where another already is
    const A=[...gang].filter(o=>o!==b&&o.mob.on).map(o=>o.mob.a),gap=PI/3.2;for(let i=1;i<12&&A.some(q=>abs(wrap(q-a))<gap);i++)a+=(i%2?1:-1)*i*gap*.5;
    Object.assign(m,{fly:0,on:1,a,r,grip:1,rip:rnd(.15,.4)});b.q=[{pose:'cling',t:9,txt:'Hanging on to you',cur:1}];if(!met){met=1;G.call(b,'display',.6,'reply')}}
  function frame(dt){if(!gang.size&&!down)return;const e=me();if(!e)return clear();if(e.dead)return feast(e);
    const dy=yaw0===null?0:abs(wrap(e.yaw-yaw0));yaw0=e.yaw;jolt=max(0,jolt-dt*3.2);let load=0;
    for(const b of[...gang]){const m=b.mob;if(!m||!b.mine?.mob)continue;
      if(m.push){const k=min(1,dt*9);b.x+=(m.push[0]-b.x)*k;b.z+=(m.push[1]-b.z)*k;if((m.push[2]-=dt)<=0)m.push=null}
      if(m.fly){m.fly-=dt;const u=clamp(1-m.fly/m.T),r=reach(b)*.9,a=atan2(m.from[1]-m.to[1],m.from[0]-m.to[0]),X=m.to[0]+cos(a)*r,Z=m.to[1]+sin(a)*r;b.x=m.from[0]+(X-m.from[0])*u;b.z=m.from[1]+(Z-m.from[1])*u;b.yaw=atan2(-(m.to[1]-m.from[1]),m.to[0]-m.from[0]);b.v=b.speed*2;if(m.fly<=0)land(b,e);continue}
      if(!m.on)continue;
      const x=e.x+cos(m.a)*m.r,z=e.z+sin(m.a)*m.r;if(G.aloft(b)||G.shuns(b,e.x,e.z)||G.hw(e.x,e.z)<-.05||G.blocks(e.x,e.z,x,z)){off(b);continue}
      const k=min(1,dt*16);b.x+=(x-b.x)*k;b.z+=(z-b.z)*k;b.yaw+=wrap(atan2(-(e.z-b.z),e.x-b.x)-b.yaw)*min(1,dt*12);b.v=0;b.lk=0;const s=b.q[0];if(s?.pose!=='cling')b.q=[{pose:'cling',t:9,txt:'Hanging on to you',cur:1,at:[e.x,e.y,e.z]}];else{s.t=9;s.at=[e.x,e.y+(down?.35:.75+.5*((b.seed*3.7)%1))*M,e.z]}
      // swinging round throws them about
      m.grip=min(1,m.grip+dt*.08-min(dy,dt*6)*.075);if(m.grip<=0){thrown(b);continue}load+=kg(b)/G.person;
      if((m.rip-=dt)<=0){m.rip=rnd(.75,1.35);jolt=1;joltA=random()<.5?1:-1;b.blood=40;m.tug=G.now()+.5;G.hurt(b,MOB.harm*sqrt_(kg(b)/20)*rnd(.7,1.35)*(down?1.5:1),random()<.6?'bite':'claw');if(e.dead)return feast(e)}}
    // their weight against your legs
    load/=G.strong();if(down){downT+=dt;upT=load?0:upT+dt;if(upT>1.3)down=downT=0}
    else if(load>.5&&random()<dt*(load-.5)*.28*(1+2.5*(1-e.hp))){down=1;downT=upT=0;jolt=1;G.thud()}}
  const sqrt_=v=>Math.sqrt(max(0,v));
  function thrown(b){off(b);b.mob.nerve-=.25;fear+=.03;G.thud(b)}
  // with your bare hands: whichever has the weakest hold, the ones in front of you first
  function shove(){const e=me();let g=null,s=9;for(const b of gang)if(b.mob.on){const v=b.mob.grip+.35*(1-cos(wrap(atan2(-(b.x-e.x),-(b.z-e.z))-e.yaw)));if(v<s){s=v;g=b}}if(!g)return false;g.mob.grip-=rnd(.45,.85)*min(1.8,G.strong())*(down?.65:1);if(g.mob.grip<=0)thrown(g);return true}
  // it has been hit with something
  function struck(b){const m=b.mob;if(!m)return;m.nerve-=.6;fear+=.07;for(const o of gang)if(o!==b)o.mob.nerve-=.12;if(m.on||m.fly)off(b,.11)}
  function feast(e){const L=[...gang];down=0;if(!L.length)return;L.sort((a,b)=>hypot(a.x-e.x,a.z-e.z)-hypot(b.x-e.x,b.z-e.z));L.forEach((b,i)=>{b.mob=null;if(!b.mine?.mob)return;b.mine=null;b.met=null;b.full=G.now()+rnd(60,90);b.shy=G.now()+20;b.wary=0;b.blood=70;G.learn(b,'fed');G.eat(b,G.person*.9/L.length);const a=i/L.length*2*PI,x=e.x+cos(a)*.06,z=e.z+sin(a)*.06,f={pose:'feed',t:rnd(12,18),txt:'Eating you',face:[e.x,e.z],...(i?{}:G.meal())};b.q=i>5&&b.ok(x,z)?[{go:[x,z],txt:'Pushing in for a share',run:1.6},f]:[f];G.tell(b)});gang.clear()}
  return{start,step,frame,shove,struck,clear,gang,
    // how much of your pace is left, whether you're down, how many have hold of you, and how hard you're being pulled about: -1 to 1
    drag:()=>{let w=0;for(const b of gang)if(b.mob?.on)w+=kg(b)/G.person;return clamp(1-w*.95/G.strong(),.12,1)},get down(){return down},get on(){return on()},get tug(){return jolt*jolt*joltA},get fear(){return fear}}}
