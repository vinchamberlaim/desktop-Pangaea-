// A fish on the end of a line, and somebody at the other end of it. fishing.js calls fighting() once, start() when the hook goes in, and step() after that.
// There is no roll of the dice for whether it comes in. The line can take so much and no more, a fish pulls as hard as its weight lets it, and it wears itself out pulling. Pull while it runs and a big one breaks the line. Let it run and the line goes out, until there is none left. Give it slack and the hook can fall out.
// Walk along the bank, or turn away from it, and the line pulls it round to that side, so that it runs across in front of you and not straight out. It makes for deep water, and for rocks: a line that has gone round a rock holds nothing and saws through, unless you walk round until it comes free.
// What follows by itself: a small one just comes in. A big one has to be let go when it runs and pulled when it rests. Better cord, a longer rod, a strong arm and walking along the bank all help, each in its own way.
// What rests on something real: how hard a fish can pull goes up a little slower than its weight, and people have always tired big ones out before landing them. The numbers are guesses.
import {BARB} from './barbs.js?v=1914300000';
const {sin,cos,PI,hypot,min,max,random,atan2}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),rnd=(a,b)=>a+random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t;
export const FIGHT={
  // pull: kilos that a fish of one kilo pulls with, going all out, and how that goes up with weight. heavy: kilos in a fish a metre long
  pull:3.6,power:.7,heavy:10,
  arm:14,           // kilos a beginner can hold, pulling
  weary:[.1,.16,.4],// how quickly that wears his arms out, how quickly they recover while he isn't, and what is left of them at worst
  cord:.8,          // what a line can take, as a share of what the longest fish it is for can pull
  grip:.3,          // how hard he holds the line when you aren't pulling, as a share of what it can take. Any more and he lets it run through his hands
  spare:[9,13],      // metres of line he has in hand beyond where he threw it: a plain line, and a rod
  takes:[.7,1.35],   // metres a second that he gets line in, by himself, and when you pull
  drags:.7,         // what it takes to move a fish through the water, as a share of its own pull
  run:2.3,          // how much faster it goes than it usually swims, going all out. least: metres a second
  least:1.1,rests:.22, // rests: how hard it still pulls in between
  tires:1.25,       // seconds it lasts pulling its hardest, as a share of what it lasts with a spear in it (barbs.js)
  over:1.5,eases:.6,// how quickly too hard a pull breaks the line, and how quickly it recovers
  // the cord frays for as long as it is pulled hard, past so much of what it can take, and it doesn't mend: how quickly, and how quickly where it saws over a bank or stakes
  frays:[.5,.04],saws:.05,
  // it gets its breath back only so many times over. slides: what it takes to drag it where the water is too shallow to hold it up, as a share of its weight. bank: metres out of the water that he can drag it over
  breath:.3,slides:.1,bank:.8,
  slack:.35,falls:1.1, // metres of loose line that let a hook fall out, and how often a second it does with the worst hook there could be
  // lean: how quickly a pull to one side brings its head round. side: how much of that is which way he faces, and how much is walking along the bank
  lean:2.2,side:[1,.9],
  // deeper, rocky: how much it cares for deep water and for rocks when it picks a way to run, against a toss-up of 1. rocky is how near one has to be too, in metres
  deeper:.5,rocky:[.9,7],
  // leaps: how often a second a running fish comes out of the water. costs: what that takes out of it. thrown: how easily a hook is thrown if he is pulling just then, and jerk: what it does to the line
  leaps:.16,costs:.07,thrown:1.4,jerk:.3,
  rested:.03,       // how quickly his arms recover between one fish and the next, each second
  clears:5,         // seconds after coming off a rock before it can go round another
  stab:.55,         // what a spear in its side takes out of it
  near:1.35};       // metres from him at which he can get hold of it
export const kilos=L=>FIGHT.heavy*L**3,pullOf=L=>FIGHT.pull*kilos(L)**FIGHT.power,lasts=L=>FIGHT.tires*(BARB.tires[0]+BARB.tires[1]*L);
// what a line holds: as much as the longest fish it is meant for can pull
export const holds=R=>FIGHT.cord*pullOf(R.size[1]);
// how it goes about it. runs, rests: seconds. turns: how far to the side it goes. back: how often it comes at you instead, which leaves the line loose. m: manner() in bite.js
export const temper=m=>m.strike?{runs:[1.6,3.4],rests:[.9,2],turns:.8,back:.22}:m.holds>1?{runs:[2.2,4.5],rests:[.8,1.6],turns:1.2,back:.05}:{runs:[.7,1.6],rests:[.6,1.5],turns:1.1,back:.12};

export function fighting(G){const F=FIGHT;let f=null,sore=null;const now=()=>G.now?.()||0,wrap=a=>atan2(sin(a),cos(a));
  // R: the gear. keeps: how well the hook is in, 0 to 1. L: its length
  function start(b,{R,rod,keeps,L,m}){const e=G.me(),d=hypot(b.x-e.x,b.z-e.z)*U;f={b,R,L,keeps,T:0,ratio:0,strain:0,vig:1,out:d,most:R.cast+F.spare[rod?1:0],hold:holds(R),pull:pullOf(L),run:max(F.least,b.speed*U*F.run),tem:temper(m),t:0,n:0,going:0,a:0,ex:e.x,ez:e.z,bz:0,edge:0,wear:0,well:F.breath,lean:0,air:0,clear:0,snag:null,rocks:(G.rocks?.()||[]).filter(r=>hypot(r.x-b.x,r.z-b.z)*U<30),
    // arms that are still sore from the last one
    fresh:sore?min(1,sore.v+(now()-sore.t)*F.rested):1};turn(1);return f}
  // it makes up its mind: off it goes, or it gets its breath
  function turn(go){const e=G.me(),b=f.b,away=atan2(b.z-e.z,b.x-e.x),T=f.tem,K=F.rocky;f.going=go;f.n=rnd(...(go?T.runs:T.rests))*(go?.45+.55*f.vig:1+.8*(1-f.vig));if(!go)return;
    let best=null,bs=-9;const back=random()<T.back*f.vig?PI:0;for(let i=0;i<12;i++){const a=away+back+rnd(-1,1)*T.turns*(1+i*.2),x=b.x+cos(a)*1.4*M,z=b.z+sin(a)*1.4*M;if(!b.ok(x,z))continue;let s=random()+.6*cos(a-away-back)+F.deeper*min(1,G.depth(x,z)-G.depth(b.x,b.z));if(f.vig>.3&&!f.snag)for(const q of f.rocks){const d=hypot(q.x-b.x,q.z-b.z)*U;if(d<K[1]&&d>.8)s+=K[0]*max(0,cos(atan2(q.z-b.z,q.x-b.x)-a)-.7)/.3}if(s>bs){bs=s;best=a}}
    f.a=best??away+rnd(-1,1)*2.6;if(f.pull>1.5)G.felt('run',b,clamp(f.pull/12))}
  // the line from his hands to the fish goes round a rock if it is lower there than the top of it
  function round(e,b){const S=f.snag,dx=b.x-e.x,dz=b.z-e.z,d2=dx*dx+dz*dz||1e-9,off=q=>((q.x-e.x)*dz-(q.z-e.z)*dx)/Math.sqrt(d2);
    if(S){const o=off(S),u=((S.x-e.x)*dx+(S.z-e.z)*dz)/d2;if(u>.97||o*S.side>S.r*.9){f.snag=null;f.clear=f.t+F.clears;G.felt('free',b,.5)}return}if(f.t<f.clear)return;
    for(const q of f.rocks){const u=((q.x-e.x)*dx+(q.z-e.z)*dz)/d2;if(u<.1||u>.93)continue;const o=off(q);if(Math.abs(o)<q.r*.7&&lerp(1.2,-(f.deep||0)*.8,u)<q.top){f.snag={x:q.x,z:q.z,r:q.r,top:q.top,side:o>0?1:-1};G.felt('snag',b,1);return}}}
  // pulling: you are. What came of it: '' it goes on, 'in' he has it, 'line' it broke, 'out' all of the line went, 'off' the hook came out
  function step(dt,pulling){const e=G.me(),b=f.b;f.t+=dt;if((f.n-=dt)<=0)turn(!f.going&&f.vig>.06);if(f.T>.05||f.snag)round(e,b);
    // from the fish to where the line comes from: his hands, or the rock that it has gone round
    const S=f.snag,ax=S?S.x:e.x,az=S?S.z:e.z,base=S?hypot(S.x-e.x,S.z-e.z)*U:0,dx=b.x-ax,dz=b.z-az,d1=max(.01,hypot(dx,dz)*U),d=base+d1,away=atan2(dz,dx),arm=F.arm*G.brawn()*lerp(F.weary[2],1,f.fresh),
      // walking off with the line in your hand pulls as well, and going after it gives it line
      mx=e.x-f.ex,mz=e.z-f.ez,walks=(mx*-dx+mz*-dz)/(d1*M)*U/max(dt,.001),along=(mx*-dz+mz*dx)/(d1*M)*U/max(dt,.001);f.ex=e.x;f.ez=e.z;
    // to which side he is pulling: 1 is to the left of the fish as he sees it
    f.lean=lerp(f.lean,S?0:clamp(F.side[0]*sin(wrap(atan2(-cos(e.yaw||0),-sin(e.yaw||0))-away))*(e.yaw===undefined?0:1)+F.side[1]*along,-1,1),min(1,dt*5));
    const go=(f.going?1:F.rests)*(f.well>0||f.vig>.1?.2+.8*f.vig:.05),hard=f.pull*go;
    if(f.going&&f.T>.3&&!S)f.a+=clamp(sin(away+PI/2*Math.sign(f.lean)-f.a)*Math.abs(f.lean)+.15*sin(away+PI-f.a),-1,1)*F.lean*min(1,f.T/hard*1.5)*dt;
    const o=hard*max(0,cos(f.a-away)),hauls=pulling||walks>.25&&d>f.out-.1,loose=f.out-d;
    if(loose>.06){/* nothing on it: he gathers it in */f.T=0;f.out=max(d,f.out-dt*(pulling?F.takes[1]*1.5:F.takes[0]*.8))}
    else if(hauls){f.T=min(arm,o+F.drags*f.pull);if(o>arm)f.out=min(f.most,f.out+dt*f.run*(o-arm)/f.pull);else if(pulling)f.out=max(.4,f.out-dt*F.takes[1]*clamp(1.15*(arm-o)/arm)*(S?.35:1))}
    else{const g=min(F.grip*f.hold,arm*.6);if(o>g){f.T=g;f.out=min(f.most,f.out+dt*f.run*go*(o-g)/max(o,.01))}else{f.T=min(g,o+F.drags*f.pull*.5);f.out=max(.4,f.out-dt*F.takes[0]*(1-.8*o/g)*(S?.35:1))}}
    f.fresh=clamp(f.fresh+dt*(hauls&&f.T>1?-F.weary[0]*f.T/(F.arm*G.brawn())*(1+(f.T>.9*arm)):F.weary[1]));sore={v:f.fresh,t:now()};
    // none left to give
    if(f.out>=f.most-.01&&d>f.most-.15&&o>f.T){f.T=o;if(o>arm*1.3&&(f.strain+=dt)>1)return'out'}
    f.ratio=f.T/(f.hold*(1-.8*f.wear));f.wear+=dt*F.frays[1]*max(0,f.ratio-F.frays[0])**2;if(S&&f.T>.05)f.wear+=dt*F.saws*(.12+min(1.2,f.ratio));if(f.wear>=1)return'line';if(f.ratio>1)f.strain+=dt*((f.ratio-1)*F.over+.12);else f.strain=max(0,f.strain-dt*F.eases);if(f.strain>=1)return'line';
    if(f.going||f.T>.08*f.pull)f.vig=max(0,f.vig-dt*(.3*go+.7*min(1,f.T/f.pull))/lasts(f.L));else if(f.well>0){f.vig=min(1,f.vig+dt*.012);f.well-=dt*.012}
    // out of the water it comes, shaking its head. Give it line just then, and nothing happens. Pull, and it may throw the hook
    if(f.air>0){if((f.air-=dt)<=.45&&f.up_){f.up_=0;if(pulling){f.strain+=F.jerk*min(1.2,f.ratio);if(random()<(1-f.keeps)*min(1,.3+f.ratio)*F.thrown)return'off'}}}
    else if(f.going&&f.vig>.35&&f.L>.35&&!S&&G.depth(b.x,b.z)>.45&&random()<dt*F.leaps){f.air=.95;f.up_=1;f.vig-=F.costs;G.felt('leap',b,clamp(f.L/1.5))}
    if(loose>F.slack&&random()<dt*F.falls*(1-f.keeps))return'off';
    // where it is going, and what the line lets it do about it
    const v=f.run*go*M,T=1-clamp(f.vig/.35);b.to=[b.x+cos(f.a)*.09,b.z+sin(f.a)*.09];b.bait.v=v;b.bait.up=f.deep===undefined?undefined:lerp(f.deep*.92,f.deep*.45,f.vig);b.bait.roll=f.slid>0?1:T*T*(f.going?.5:1);f.slid=max(0,(f.slid||0)-dt);b.txt=f.air>0?'Leaping':S?'Round a rock':f.vig<.2?'Worn out':f.going?'Fighting the line':'Getting its breath back';f.edge=0;
    if(d>f.out){const s=min(d1,d-max(f.out,d-2.2*dt))/d1,X=b.x-dx*s,Z=b.z-dz*s;if(b.ok(X,Z)){b.x=X;b.z=Z}else{
      // too shallow for it to swim. It comes over the mud on its side if he can pull that hard, the harder the less water there is under it. Behind stakes, or a bank, it stays, and the line saws on that
      const w=G.depth(X,Z),lies=kilos(f.L)*F.slides*clamp(1-w/(.35*f.L)),can=max(f.T,hauls?arm:0)-hard*.5;f.edge=1;
      if(w>-F.bank&&!G.blocked(b,X,Z)&&can>lies){const k=clamp(.25+(can-lies)/arm);b.x-=dx*s*k;b.z-=dz*s*k;f.slid=.4;f.vig=max(0,f.vig-dt*.06)}
      else{f.wear+=dt*F.saws;if(f.wear>=1)return'line'}
      f.out=max(f.out,base+hypot(b.x-ax,b.z-az)*U-.1)}}
    if((f.bz-=dt)<=0&&f.T>.9){const q=clamp(f.ratio);f.bz=lerp(.55,.1,q);G.felt('pull',b,q)}
    return!S&&(d<F.near||f.edge&&d<2.5&&(pulling||f.vig<.3))&&(hard<arm*.55||f.vig<.05)?'in':''}
  // a spear in its side, once it is close enough
  const stab=()=>{if(f){f.vig=max(0,f.vig-F.stab);f.well=max(0,f.well-.25)}};
  return{start,step,stab,stop:()=>{f=null},get on(){return f}}}
