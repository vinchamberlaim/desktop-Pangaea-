// How you carry yourself on foot, and what it does to the animals: sneaking, being big and loud, splashing, driving fish and prey, and falls.
// life.js calls stalk() once with what it needs to know about the world. Nothing here tells the player what any of it is good for.
// What rests on living animals:
//  fish burst away from a threat, tire within seconds, and pack together when they can't get away (startle and shoaling work on living fish);
//  sound carries much further in water than out of it, and very little of a voice in the air gets through the surface;
//  crocodiles come to splashing; heavy animals are hurt far worse by a fall than light ones (Haldane, "On Being the Right Size", 1926);
//  people have driven herds over drops for thousands of years, as at Head-Smashed-In in Canada.
// The distances, chances and speeds are guesses made to fit that. No one can know how these animals took to a shouting person.
import {SNOW} from './winter.js?v=1923300000';
const {sin,cos,PI,hypot,min,max,abs,random,floor,atan2}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
// how loud your feet are, by what is on them. Only bare feet for now: hide shoes and wooden soles belong with clothing
export const FEET={bare:1};
// deepest you can wade: up to the chest, 1.2 metres
export const WADE=.055;
// crawl is dragging a broken leg: as slow as sneaking, and louder than walking
// what each way of moving does: pace, how easily you are seen, how loud your steps are, how far you crouch in metres
export const STANCE={sneak:{pace:.45,seen:.8,heard:.4,low:.62},walk:{pace:1,seen:1,heard:1,low:0},loud:{pace:.8,seen:1.6,heard:1.6,low:0},crawl:{pace:.45,seen:.8,heard:3.8,low:1.1},lie:{pace:0,seen:.8,heard:.4,low:1.24},sit:{pace:0,seen:.9,heard:.6,low:.45},
  /* limp: on the ground and unable to move. lame: dragging yourself, but in a bed. held: in something's jaws */limp:{pace:0,seen:.8,heard:.2,low:1.36},lame:{pace:0,seen:.8,heard:.4,low:1.24},held:{pace:0,seen:1,heard:1,low:0},dance:{pace:.45,seen:1.5,heard:1.5,low:0}};

export function stalk(G){
  const {ht,hw,ok,beasts,plants,HUMANS,SENSES}=G,me=()=>G.me(),lvl=()=>G.skill();
  /* ---------------- cover, and the ground under your feet ---------------- */
  const cover=G.cover;
  // Dry litter and twigs under trees are loud, and damp hushes them. Mud and bare wet ground are quiet. Pushing through plants rustles
  function under(x,z){const h=hw(x,z);if(h<-.002)return 1.15;const wet=clamp(max(G.wetness(),G.rain()*.8,h<.01&&G.wetAt(x,z)<.1?1:0)),wood=G.woodAt(x,z);return(.7+.75*wood)*(1-.55*wet)+.7*cover(x,z)}
  function stride(){const e=me();if(!e||e.dead||hw(e.x,e.z)<0)return;const sneak=e.st==='sneak';let snap=0;
    // a stick you could have seen and stepped round, or one under the leaves that you couldn't
    for(const o of G.loose())if(o.k==='stick'&&hypot(o.x-e.x,o.z-e.z)<.011)snap=1;
    const dry=1-clamp(max(G.wetness(),G.rain()));if(!snap&&random()<.03*G.woodAt(e.x,e.z)*dry*(sneak?.5/(1+.5*lvl()):1))snap=1;
    if(snap){e.din=max(e.din||0,G.now()+.9);G.noise(e.x,e.z,.75);G.sound('twig',1,1,[e.x,ht(e.x,e.z)+.004,e.z])}}

  /* ---------------- fish ---------------- */
  // k: how badly it is scared, 0 to 1
  function spook(b,x,z,k){const now=G.now();if(!b.sc)b.back=b.back||[b.x,b.z];const s=b.sc;b.br=0;b.sc={x,z,k:max(k,s?s.k*.7:0),t:now+1+2.6*k,n:s?s.n:random()*.12,burst:s?.burst||0,way:s?.way,w:s?.w};if(!s){b.to=null;b.stuck=0}}
  // one that has been stabbed and isn't dead: it bursts away through the water, and leaves blood on it for a while. part: how much of its life that blow took
  const GASH={burst:1.6,speed:3.4*M,secs:25,every:.5};
  // what it does about it. left: how much of its life is left. Most bolt. One that is nearly done rolls at the surface, a bigger one makes for deep water and keeps to the bottom, a smaller one goes a little way and lies still, and now and then a big hunter of fish comes at you first
  const WAY={roll:[.35,.6,3.2],turn:[1.2,.22],deep:.4,still:[.9,.35,13]};
  function manner(b,left){const L=b.row[2]*(b.grow||1),H=HUMANS[b.id],e=me();if(left<WAY.roll[0]&&random()<WAY.roll[1])return'roll';if(L>=WAY.turn[0]&&/^fish/.test(H?.food||'')&&e&&hw(e.x,e.z)<-.012&&random()<WAY.turn[1])return'turn';if(L<WAY.still[0]&&random()<WAY.still[1])return'still';return random()<WAY.deep?'deep':''}
  function gash(b,part,left=1){const e=me();if(e)spook(b,e.x,e.z,1);if(!b.sc)return;const s=b.sc;s.way=manner(b,left);s.w=0;if(s.way==='roll')s.t=max(s.t,G.now()+WAY.roll[2]+2);if(s.way==='still')s.t=G.now()+WAY.still[2];if(s.way==='deep')s.t+=7;b.sc.burst=G.now()+GASH.burst;b.sc.n=0;b.puff=1;b.gash=max(b.gash||0,GASH.secs*clamp(.3+part));b.drip=0;G.wash(b.x,b.z,clamp(b.size*8,.3,1))}
  function bleeds(b,dt){if(!(b.gash>0))return;b.gash-=dt;if((b.drip=(b.drip||0)-dt)>0)return;b.drip=GASH.every;G.blood(b.x,b.z);if(b.sc?.burst>G.now())G.wash(b.x,b.z,.3)}
  // everyone on foot. mates are your friends, and is empty when you play alone
  const mates=[],crew=()=>{const e=me();return e&&!e.dead?[e,...mates]:[]};
  // called for each fish near you, a few times a second
  function fish(b,dt){bleeds(b,dt);const e=me(),H=HUMANS[b.id];if(!H||b.prey_||b.chaser)return;const now=G.now(),dp=-hw(e.x,e.z),wet=dp>.004&&!G.iced(e.x,e.z),go=clamp(e.v/.03,0,2),calm=min(1,(e.still||0)/8),d=max(0,hypot(b.x-e.x,b.z-e.z)-b.size*.3);
    const R=H.at*M*(1-.8*(b.tame||0))*ease(b)*(e.st==='sneak'?.62:1)*(wet?.32+.33*(1-calm)+.75*go:.22+.28*go);if(d>R||now<(b.brave||0))return;
    if(b.sc&&b.sc.t>now+.8)return;if(random()*100>H.awake[0]){b.brave=now+rnd(2,5);return}if(!G.take(b))return;spook(b,e.x,e.z,clamp(.25+.45*go+(wet?.1:0)))}
  // something hits the water
  function disturb(x,z,r,k,who){const e=me(),now=G.now();if(e&&who)e.din=max(e.din||0,now+.8);G.noise(x,z,r*2.2);
    for(const b of beasts){if(!b.near||b.dead||b.bad||b.dom!=='sea'&&b.dom!=='lake'&&b.dom!=='amph')continue;const d=hypot(b.x-x,b.z-z),H=HUMANS[b.id];if(!H)continue;
      if(b.P.fishy){const q=r*clamp(H.at/4,.7,1.4);if(d<q&&random()*100<H.awake[0]*1.15&&G.take(b))spook(b,x,z,k*(1-.5*d/q))}
      // the hunters that lie in the water come to splashing
      else if(b.dom==='amph'&&who&&H.awake[3]>=10&&d<r*1.7&&d>.1&&b.hunger>.4&&!b.mine&&!b.prey_&&!b.chaser&&b.pose!=='sleep'&&now>(b.full||0)&&now>(b.come||0)&&random()<.22*b.hunger&&G.take(b)){b.come=now+rnd(20,40);for(let i=0;i<14;i++){const a=rnd(0,6.3),q=rnd(.07,.2),X=x+cos(a)*q,Z=z+sin(a)*q;if(b.ok(X,Z)&&hw(X,Z)<0){b.with=null;b.q=[{go:[X,Z],txt:'Sliding over for a look',run:1.2},{pose:'lurk',t:rnd(5,9),txt:'Watching from the water'}];break}}}}}
  // a scared fish: pick the way out, a few times a second. Returns how fast to swim, or 0 once it has calmed down
  function dart(b,dt){const s=b.sc,now=G.now();if(now>s.t){b.sc=null;b.to=null;b.pin=0;b.calm=now+rnd(9,24);return 0}
    if(s.way){const e=me();s.w+=dt;
      if(s.way==='roll'){if(s.w>WAY.roll[2])s.way='';else{b.to=null;b.v=min(b.v,.3*M);b.yaw+=dt*5;b.txt='Rolling at the surface';if((s.r=(s.r||0)-dt)<0){s.r=.35;G.wash(b.x,b.z,.7);G.blood(b.x,b.z)}return .25*M}}
      if(s.way==='turn'){const d=e&&!e.dead?hypot(e.x-b.x,e.z-b.z):9;if(d>.4||s.w>2.5||hw(e.x,e.z)>-.008)s.way='';else if(d<.02+b.size*.45){s.way='';s.burst=now+GASH.burst;G.wash(b.x,b.z,1);if(G.mine(b))G.hurt(b,clamp(b.size*1.2,.05,.16),'knock')}else{const a=wrap(atan2(-(e.z-b.z),e.x-b.x)-b.yaw),x=b.x+cos(b.yaw)*.02,z=b.z-sin(b.yaw)*.02;b.yaw+=clamp(a,-8*dt,8*dt);b.txt='Coming at you';if(!b.ok(x,z))s.way='';else{b.to=[e.x,e.z];const top=min(b.snag||9,3.2*M);b.v=min(top,b.v+dt*.7);return top}}}
      if(s.way==='still'&&now>s.burst){const g=G.refuge?.(b.x,b.z);if(!g||hypot(g.x-b.x,g.z-b.z)<.025){b.to=null;b.v=min(b.v,.02*M);b.txt='Lying still on the bottom';return .01*M}b.to=[g.x,g.z];b.txt='Making for cover';return min(b.snag||9,b.speed*2)}}
    b.puff=max(0,(b.puff??1)-dt*(b.pin?.02:.16));
    if((s.n-=dt)<=0||!b.to||hypot(b.to[0]-b.x,b.to[1]-b.z)<.02+b.size*.3||b.stuck>.3){s.n=rnd(.2,.34);b.stuck=0;
      const T=[s];for(const p of crew())if(hw(p.x,p.z)<-.004&&hypot(p.x-b.x,p.z-b.z)<.42)T.push(p);const far=(x,z)=>{let m=.6;for(const t of T)m=min(m,hypot(x-t.x,z-t.z));return m};
      let cx=0,cz=0,n=0;for(const o of G.nearL())if(o!==b&&o.P.fishy&&!o.dead&&o.dom===b.dom&&o.size<b.size*2&&hypot(o.x-b.x,o.z-b.z)<.4){cx+=o.x;cz+=o.z;n++}if(n){cx/=n;cz/=n}
      const d0=far(b.x,b.z),pack=(x,z)=>n?.22*hypot(x-cx,z-cz):0;let best=null,bs=-9,gain=0,vx=0,vz=0;for(const t of T){const q=hypot(b.x-t.x,b.z-t.z)+.02;vx+=(b.x-t.x)/q/q;vz+=(b.z-t.z)/q/q}const ax=atan2(vz,vx);
      for(let i=0;i<18;i++){const a=i/18*2*PI+rnd(-.1,.1);for(const r of[.34,.17,.08]){const x=b.x+cos(a)*r,z=b.z+sin(a)*r;let clear=1,mid=9;for(const q of[.33,.66,1]){const X=lerp(b.x,x,q),Z=lerp(b.z,z,q);if(!b.ok(X,Z)){clear=0;break}mid=min(mid,far(X,Z))}if(!clear)continue;
        // straight away from the fright, not cleverly round it: that is how they end up in a corner
        const f=far(x,z),sc=.5*f+.12*cos(a-ax)-pack(x,z)-(mid<d0*.85?.5*(d0-mid)/d0:0)-(mid<min(d0*.95,.14)?.3:0)+rnd(0,.015)+(s.way==='deep'?min(.4,-hw(x,z)*3):0);if(sc>bs){bs=sc;best=[x,z];gain=f-d0}break}}
      const near=d0<.34;b.pin=near&&gain<.045?1:0;
      if(b.pin){s.t=max(s.t,now+.5);
        // nowhere left to go: mill about with the rest, and now and then one makes a dash for it past your legs
        if(d0<.11&&random()<.16){const t=T.reduce((p,q)=>hypot(q.x-b.x,q.z-b.z)<hypot(p.x-b.x,p.z-b.z)?q:p),a=atan2(t.z-b.z,t.x-b.x);for(const o of[.35,-.35,.7,-.7,1,-1]){const x=b.x+cos(a+o)*.3,z=b.z+sin(a+o)*.3;if(b.ok(x,z)&&b.ok((x+b.x)/2,(z+b.z)/2)){best=[x,z];b.pin=0;s.n=.8;s.k=1;b.puff=max(b.puff,.6);break}}}
        else for(let i=0;i<10;i++){const x=(n?lerp(b.x,cx,.6):b.x)+rnd(-.03,.03),z=(n?lerp(b.z,cz,.6):b.z)+rnd(-.03,.03);if(b.ok(x,z)&&far(x,z)>d0*.8){best=[x,z];break}}}
      if(best)b.to=best;b.txt=b.pin?'Packed in tight with the others':'Darting away'}
    const burst=s.burst>now,top=min(b.snag||9,max(burst?GASH.speed:0,b.speed*(b.pin?1.1:(1.9+3*s.k*(.3+.7*b.puff)))));if(b.snag&&b.v>top)b.v=max(top,b.v-dt*.2);
    // it snaps round and goes. steer() alone would turn it like something out for a cruise
    if(b.to){const a=wrap(atan2(-(b.to[1]-b.z),b.to[0]-b.x)-b.yaw);b.yaw+=clamp(a,-9*dt,9*dt);if(abs(a)<.9&&b.v<top)b.v=min(top,b.v+dt*(burst?.8:b.pin?.12:.55))}return top}
  // it was driven off from somewhere, all is quiet, and it works its way back
  // under ice, some come to a hole for the light and the air
  function drift(b){b.puff=min(1,(b.puff??1)+.15);
    // or they come to bait, or to a light over the water at night
    if(b.P.fishy&&b.size*U<1.5&&G.now()>(b.calm||0)){const p=G.lure?.(b);if(p&&random()<.5){const x=p.x+rnd(-.02,.02),z=p.z+rnd(-.02,.02);if(b.ok(x,z)&&b.ok((x+b.x)/2,(z+b.z)/2))return[x,z]}}
    if(b.P.fishy&&b.dom==='lake'&&G.now()>(b.calm||0)){const p=G.pitAt(b.x,b.z,SNOW.lure);if(p&&random()<.6){const x=p.x+rnd(-.008,.008),z=p.z+rnd(-.008,.008);if(b.ok(x,z)&&b.ok((x+b.x)/2,(z+b.z)/2))return[x,z]}}if(!b.back||G.now()<(b.calm||0))return null;const now=G.now();b.home_??=0;if(hypot(b.back[0]-b.x,b.back[1]-b.z)<.13&&!b.home_)b.home_=now+rnd(60,120);if(b.home_&&now>b.home_){b.back=null;b.home_=0;return null}const by=b.home_?.09:0;let g=null,bs=9;for(let i=0;i<24;i++){const a=rnd(0,6.3),r=rnd(.1,.3),x=b.x+cos(a)*r,z=b.z+sin(a)*r,d=max(by,hypot(b.back[0]-x,b.back[1]-z))+(by?rnd(0,.05):0);if(d<bs&&b.ok(x,z)&&b.ok((x+b.x)/2,(z+b.z)/2)){bs=d;g=[x,z]}}return g}

  /* ---------------- big and loud ---------------- */
  // send one running from a point. It would rather have clear ground, but it is running, not thinking
  function drive(b,from,txt,k=1){const a=atan2(b.z-from.z,b.x-from.x),now=G.now();let g=null;for(const r of[.5,.28])for(const o of[0,.3,-.3,.65,-.65,1.1,-1.1]){if(g)break;const x=b.x+cos(a+o)*r,z=b.z+sin(a+o)*r;if(b.ok(x,z))g=[x,z]}
    b.mine=b.trail=null;b.with=null;b.lk=0;b.panic=now+5*k;b.met={w:'run',t:0,off:0,nx:now+1.4};b.q=g?[{go:g,txt,run:2.3},{pose:'look',t:rnd(3,6),txt:'Checking the danger has gone'}]:[{pose:'look',t:2,txt:'Frozen, watching'}]}
  function backOff(b,e){const now=G.now();learn(b,'cowed',e);e.peace=max(e.peace||0,now+30);b.mine=b.trail=null;b.met={w:'stay',t:0,off:0,nx:now+25};b.full=now+rnd(28,48);for(const k of[.55,.35,.8,.2]){b.bolt(e,'Backing off from all that noise',1.5,k);if(b.q[0]?.go)break}}
  // the chance that one shout turns a hunter away. Big, bold, starving or in company, and it hardly cares. A burning branch helps
  function cowed(b,H){const pals=G.nearL().filter(o=>o!==b&&o.id===b.id&&!o.dead&&hypot(o.x-b.x,o.z-b.z)<.6).length;return clamp((.5-H.awake[3]*.0035+.25*(b.mem?.fear||0)-.25*(b.mem?.bold||0)-(b.size>.25?.24:b.size>.13?.12:0)-(b.hunger>.9?.18:0)-.06*min(3,pals)-(b.mine?.on?.08:0))*(G.torch()?1.6:1)*(1+.35*G.nerve())*(1+.35*(crew().length-1)),.02,.8)*.62**(b.numb||0)}
  function shout(){const e=me(),now=G.now();e.din=now+1.5;e.voc=now+.8;G.cry();
    for(const b of G.nearL()){if(b.dead||b.bad||b.P.swim||b.prey_||now<(b.deaf||0))continue;const H=HUMANS[b.id],s=SENSES[b.id];if(!H||!s||b.q[0]?.hot)continue;
      // with somebody in its jaws it has its mouth full and can't fight you as well, so it is a little readier to let go
      if(b.pose==='lift'){if(e.st!=='held'&&hypot(b.x-e.x,b.z-e.z)<.6&&random()<cowed(b,H)*1.5+.1&&G.take(b,1)){G.freed(b);backOff(b,e)}b.deaf=now+.5;continue}
      const d=hypot(b.x-e.x,b.z-e.z),reach=.95*(.35+.65*s.hear)*(1-.35*G.rain())*(b.pose==='sleep'?.6:1);if(d>reach||!G.take(b,1))continue;
      if(now-(b.numbT||-99)>90)b.numb=0;b.numbT=now;b.deaf=now+rnd(1.1,2);const[run,stay,warn,go]=odds(b,H.awake),calm=1-(b.tame||0);
      if(b.mine){if(b.mine.def)continue;if(random()<cowed(b,H))backOff(b,e);else b.numb=(b.numb||0)+1;continue}
      if(b.dom==='air'||b.dom==='tree'){if(random()*100<run)G.flee(b,H);b.deaf=now+4;continue}
      if(go>=15&&b.P.diet==='meat'){if(random()<cowed(b,H)*(d<.5?1:.4)){backOff(b,e);continue}b.numb=(b.numb||0)+1;
        if(d<H.at*M*1.4)G.noticed(b);else if(!b.met&&b.pose!=='sleep'&&!b.q[0]?.hunt&&now>(b.full||0)&&random()<.12*clamp(b.hunger)){const k=max(0,1-.35/d);for(const o of[0,.4,-.4]){const a=atan2(e.z-b.z,e.x-b.x)+o,x=b.x+cos(a)*d*k,z=b.z+sin(a)*d*k;if(b.ok(x,z)){b.with=null;b.lk=0;b.q=[{go:[x,z],txt:'Coming to see what the noise is',run:1.1},{pose:'look',t:rnd(3,6),txt:'Looking for what made the noise'}];break}}b.deaf=now+12}continue}
      let r=random()*((run*1.6+8)*calm+stay*.7+warn);
      if((r-=(run*1.6+8)*calm)<0){if(b.dom==='amph'){G.flee(b,H);continue}drive(b,e,'Running from the noise');
        // and the ones beside it run because it ran
        for(const o of G.nearL())if(o!==b&&o.id===b.id&&!o.dead&&!o.bad&&o.dom==='land'&&!(o.panic>now)&&!o.mine&&!o.prey_&&!o.chaser&&hypot(o.x-b.x,o.z-b.z)<.3&&random()<.75&&G.take(o))drive(o,e,'Running because the others ran')}
      else if((r-=stay*.7)<0){b.deaf=now+rnd(4,8);if(b.pose!=='sleep'&&b.q[0]?.pose)b.q.unshift({pose:'look',t:rnd(1.5,3),txt:'Looking over at the noise',face:G.EYE})}
      else if(d<H.at*M*1.5){b.met={w:'warn',t:0,off:0,nx:now+2};G.standoff(b,H);b.deaf=now+4}}}

  /* ---------------- over the edge ---------------- */
  // An animal in a panic, going flat out, can fail to stop at a drop. The heavier it is, and the more that push from behind, the less it can help it
  function brink(b,tx,tz,sp){const now=G.now(),ht=G.lay||G.ht;if(!(b.panic>now)||b.v<b.speed*1.2||now<(b.edge||0))return 0;const a=atan2(-(tz-b.z),tx-b.x);if(abs(wrap(a-b.yaw))>.7)return 0;const l=max(.045,b.size*.42+sp*.25)+.012,h0=ht(b.x,b.z);
    let drop=0;for(const q of[.6,1,1.5]){const x=b.x+cos(a)*l*q,z=b.z-sin(a)*l*q;if(!G.inside(x,z,2.95))return 0;const h=h0-max(ht(x,z),G.wl(x,z)-.02);if(h>drop&&h/(l*q)>.72)drop=h}
    if(drop<max(.07,b.size*.12))return 0;b.edge=now+1.6;let push=0;for(const o of G.nearL())if(o!==b&&o.id===b.id&&o.panic>now&&hypot(o.x-b.x,o.z-b.z)<.3)push++;
    if(random()>clamp(.35+b.size*1.1+.12*min(3,push)))return 0;b.fall={a,h:h0,t:0};b.q=[];b.pose='';b.txt='Over the edge';return 1}
  function tumble(b,dt){const f=b.fall,ht=G.lay||G.ht;f.t+=dt;b.yaw+=clamp(wrap(f.a-b.yaw),-3*dt,3*dt);b.v=max(b.v,.13);const n=3;let end=f.t>2.2;for(let i=0;i<n&&!end;i++){const x=b.x+cos(f.a)*b.v*dt/n,z=b.z-sin(f.a)*b.v*dt/n;if(!G.inside(x,z,3)||hw(x,z)<-.03||f.t>.35&&f.h-ht(b.x,b.z)>.03&&ht(b.x,b.z)-ht(x,z)<.35*b.v*dt/n){end=1;break}b.x=x;b.z=z}b.txt='Over the edge';if(!end)return;
    b.fall=null;b.v=0;b.lk=0;const h=(f.h-ht(b.x,b.z))*U,len=b.size*U*(b.grow||1),hurt=clamp(.085*(h-1)*max(.05,len)**.75,0,1.5)*(hw(b.x,b.z)<-.02?.4:1)*rnd(.8,1.2);b.panic=0;if(h>1){G.sound('thud',max(2,b.row[2]),1.8,[b.x,b.y,b.z]);G.press(b.x,b.z,b.size*.2,.5,.6);G.noise(b.x,b.z,.6+b.size)}
    if(hurt<.04){b.q=[{pose:'look',t:2,txt:'Shaken, but on its feet'}];return}if(G.harm(b,hurt)){b.txt='Killed by the fall';return}b.lame=G.now()+70*hurt;b.met={w:'run',t:0,off:0,nx:G.now()+3};b.q=[{pose:'look',t:2+5*hurt,txt:hurt>.35?'Badly hurt by the fall':'Hurt by the fall'}]}

  /* ---------------- what each animal remembers of you ----------------
     Animals that are left alone get used to people, and hunted ones don't: that is well known in living birds, deer and lizards, and so are bears and
     hyenas that grow bolder round camps that feed them. How fast is a guess. use: how used to you it is. fear: how much trouble you have been.
     bold: how easy you have been. pl: places it thinks well or badly of. All of it fades, and nothing on screen says any of it is there.
     Getting used to you never makes a hunter less likely to go for you, only less likely to leave */
  const mind=b=>b.mem??={use:0,fear:0,bold:0,pl:[]};
  function place(b,x,z,v){const L=mind(b).pl;let p=L.find(p=>hypot(p.x-x,p.z-z)<.3);if(!p){p={x,z,v:0};L.push(p);if(L.length>4)L.splice(L.reduce((m,q,i)=>abs(q.v)<abs(L[m].v)?i:m,0),1)}p.v=clamp(p.v+v,-1,1)}
  function learn(b,what,at){const m=mind(b),e=me();at=at||e;if(!at)return;const add=(k,v)=>m[k]=clamp(m[k]+v);
    if(what==='hurt'){m.use=0;add('fear',.5);m.bold*=.4;place(b,at.x,at.z,-.7);for(const o of G.nearL())if(o!==b&&o.id===b.id&&!o.dead&&hypot(o.x-b.x,o.z-b.z)<.7){const q=mind(o);q.use*=.1;q.fear=clamp(q.fear+.25);place(o,at.x,at.z,-.3)}}
    else if(what==='cowed'){add('fear',.24);m.bold*=.6;place(b,at.x,at.z,-.6)}
    else if(what==='ran'){add('bold',.22);m.fear*=.7;place(b,at.x,at.z,.25)}
    else if(what==='fed'){add('bold',.2);add('use',.08);m.fear*=.7;place(b,at.x,at.z,.5)}}
  const ease=b=>{const m=b.mem;return m?(1-.6*m.use)*(1+.6*m.fear):1};
  // changes the odds of [run, stay, warn, go]
  const odds=(b,L)=>{const m=b.mem;return m?[L[0]*(1-.7*m.use)*(1+1.5*m.fear)*(1-.4*m.bold),L[1],L[2]*(1-.5*m.use),L[3]*(1+m.bold)*(1-.8*m.fear)]:L};
  // somewhere it had a bad time: it mostly goes elsewhere
  const sour=(b,x,z)=>!!b.mem&&b.mem.pl.some(p=>p.v<-.1&&hypot(p.x-x,p.z-z)<.5&&random()<-p.v*1.2);
  // somewhere it was fed: it looks in again when it's hungry. Returns the next stretch of the way there
  function haunt(b){if(!b.mem||b.P.diet!=='meat'&&b.P.diet!=='any'||b.dom!=='land'||b.trek?.on||G.now()<(b.mem.nx||0))return null;const p=b.mem.pl.filter(p=>p.v>.1).sort((p,q)=>q.v-p.v)[0];if(!p||random()>p.v*clamp(b.hunger+.15)*.5)return null;
    const d=hypot(p.x-b.x,p.z-b.z);if(d<.12){b.mem.nx=G.now()+rnd(60,140);p.v*=.85;return null}const a=atan2(p.z-b.z,p.x-b.x);for(const o of[0,.35,-.35,.8,-.8,1.3,-1.3]){const r=min(d,.8),x=b.x+cos(a+o)*r,z=b.z+sin(a+o)*r;if(b.ok(x,z))return[x,z]}return null}
  let mt=0;function remember(dt){if((mt+=dt)<2)return;const s=mt;mt=0;const f=Math.exp(-s/1500),u=Math.exp(-s/7000);for(const b of beasts){const m=b.mem;if(!m||!G.mine(b))continue;m.fear*=f;m.bold*=f;m.use*=u;for(let i=m.pl.length;i--;)if(abs(m.pl[i].v*=f)<.05)m.pl.splice(i,1)}
    const e=me();if(!e||e.dead)return;for(const b of G.nearL()){const H=HUMANS[b.id];if(!H||b.dead||b.bad||!G.mine(b)||b.mine||b.prey_||b.chaser||b.pose==='sleep')continue;const d=hypot(b.x-e.x,b.z-e.z);if(d>H.at*M*2.2)continue;const m=mind(b),now=G.now();
      if(b.sc||b.panic>now||b.met?.w==='run'&&b.met.t<6)m.use=max(0,m.use-s/700);else if(e.st!=='loud')m.use=min(1,m.use+s/900*(b.size<.1?1.3:1))}}
  const keep=()=>beasts.filter(b=>b.mem&&!b.dead&&!b.bad&&(b.mem.use>.03||b.mem.fear>.05||b.mem.bold>.05)).map(b=>[b.no,b.id,...['use','fear','bold'].map(k=>+b.mem[k].toFixed(3)),b.mem.pl.map(p=>[+p.x.toFixed(2),+p.z.toFixed(2),+p.v.toFixed(2)])]);
  const recall=L=>{for(const[no,id,use,fear,bold,pl]of L||[]){const b=beasts.find(b=>b.no===no&&b.id===id);if(b)b.mem={use,fear,bold,pl:pl.map(([x,z,v])=>({x,z,v}))}}};

  // one that was out of the way for a while remembers you still, as faintly as if it had been here all along
  const back=(b,[use,fear,bold,...L],s)=>{const f=Math.exp(-s/1500),u=Math.exp(-s/7000),pl=[];for(let i=0;i+2<L.length;i+=3)if(abs(L[i+2]*f)>.05)pl.push({x:L[i],z:L[i+1],v:clamp(L[i+2]*f,-1,1)});b.mem={use:clamp(use*u),fear:clamp(fear*f),bold:clamp(bold*f),pl}};

  /* ---------------- every frame on foot ---------------- */
  let t=0,sec=0;
  function step(dt){const e=me();if(!e||e.dead)return;e.st??='walk';const S=STANCE[e.st],wet=hw(e.x,e.z)<-.004;e.still=e.v<.006?(e.still||0)+dt:max(0,(e.still||0)-dt*4);
    if((t-=dt)<0){t=.15;const c=cover(e.x,e.z),low=e.st==='sneak'?1:0,k=lvl();e.cov=c;
      // how well lit you are, and how smoothly you move. What shows of you past leaves, trunks and rises is worked out for each animal, in seen.js
      e.lit=G.light(e.x,e.z);e.poise=S.seen/(1+.1*k*low);e.noise=S.heard/(1+.2*k*low)*under(e.x,e.z)*FEET.bare*(G.rustle?.()??1)}
    if(e.st==='loud'){e.yell=(e.yell??.3)-dt;if(e.yell<=0){if(e.air>.14){e.air-=.085;e.yell=rnd(1.5,2.2);shout();if(wet)G.splash()}else e.yell=.8}}
    // you learn it by getting near things that don't know you're there
    if(e.st==='sneak'&&(sec+=dt)>1){sec=0;if(G.nearL().some(b=>!b.dead&&!b.bad&&!b.met&&!b.mine&&!b.sc&&!(b.tame>.3)&&b.pose!=='sleep'&&b.size>.02&&HUMANS[b.id]&&hypot(b.x-e.x,b.z-e.z)<HUMANS[b.id].at*M*1.15))G.practise()}}
  return{backOff,back,crew,mates,learn,ease,odds,sour,haunt,remember,keep,recall,mind,step,stride,cover,under,spook,gash,fish,disturb,dart,drift,shout,drive,brink,tumble,cowed}}
