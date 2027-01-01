// A fish on the end of a line, and somebody at the other end of it. fishing.js calls fighting() once, start() when the hook goes in, and step() after that.
// There is no roll of the dice for whether it comes in. The line can take so much and no more, a fish pulls as hard as its weight lets it, and it wears itself out pulling. Pull while it runs and a big one breaks the line. Let it run and the line goes out, until there is none left. Give it slack and the hook can fall out.
// What follows by itself: a small one just comes in. A big one has to be let go when it runs and pulled when it rests. Better cord, a longer rod, a strong arm and walking along the bank all help, each in its own way.
// What rests on something real: how hard a fish can pull goes up a little slower than its weight, and people have always tired big ones out before landing them. The numbers are guesses.
import {BARB} from './barbs.js?v=1900300000';
const {sin,cos,PI,hypot,min,max,random,atan2}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),rnd=(a,b)=>a+random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t;
export const FIGHT={
  // pull: kilos that a fish of one kilo pulls with, going all out, and how that goes up with weight. heavy: kilos in a fish a metre long
  pull:2.6,power:.7,heavy:10,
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
  slack:.35,falls:1.1, // metres of loose line that let a hook fall out, and how often a second it does with the worst hook there could be
  near:1.35};       // metres from him at which he can get hold of it
export const kilos=L=>FIGHT.heavy*L**3,pullOf=L=>FIGHT.pull*kilos(L)**FIGHT.power,lasts=L=>FIGHT.tires*(BARB.tires[0]+BARB.tires[1]*L);
// what a line holds: as much as the longest fish it is meant for can pull
export const holds=R=>FIGHT.cord*pullOf(R.size[1]);
// how it goes about it. runs, rests: seconds. turns: how far to the side it goes. back: how often it comes at you instead, which leaves the line loose. m: manner() in bite.js
export const temper=m=>m.strike?{runs:[1.6,3.4],rests:[.9,2],turns:.8,back:.22}:m.holds>1?{runs:[2.2,4.5],rests:[.8,1.6],turns:1.2,back:.05}:{runs:[.7,1.6],rests:[.6,1.5],turns:1.1,back:.12};

export function fighting(G){const F=FIGHT;let f=null;
  // R: the gear. keeps: how well the hook is in, 0 to 1. L: its length
  function start(b,{R,rod,keeps,L,m}){const e=G.me(),d=hypot(b.x-e.x,b.z-e.z)*U;f={b,R,L,keeps,T:0,ratio:0,strain:0,vig:1,out:d,most:R.cast+F.spare[rod?1:0],hold:holds(R),pull:pullOf(L),run:max(F.least,b.speed*U*F.run),tem:temper(m),t:0,n:0,going:0,a:0,ex:e.x,ez:e.z,bz:0,edge:0,fresh:1};turn(1);return f}
  // it makes up its mind: off it goes, or it gets its breath
  function turn(go){const e=G.me(),b=f.b,away=atan2(b.z-e.z,b.x-e.x),T=f.tem;f.going=go;f.n=rnd(...(go?T.runs:T.rests))*(go?.45+.55*f.vig:1+.8*(1-f.vig));if(go){let best=null;for(let i=0;i<9;i++){const a=away+(random()<T.back*f.vig?PI:0)+rnd(-1,1)*T.turns*(1+i*.3);if(b.ok(b.x+cos(a)*1.4*M,b.z+sin(a)*1.4*M)){best=a;break}}f.a=best??away+rnd(-1,1)*2.6;if(f.pull>1.5)G.felt('run',b,clamp(f.pull/12))}}
  // pulling: you are. What came of it: '' it goes on, 'in' he has it, 'line' it broke, 'out' all of the line went, 'off' the hook came out
  function step(dt,pulling){const e=G.me(),b=f.b;f.t+=dt;if((f.n-=dt)<=0)turn(!f.going&&f.vig>.06);
    const dx=b.x-e.x,dz=b.z-e.z,d=max(.01,hypot(dx,dz)*U),away=atan2(dz,dx),arm=F.arm*G.brawn()*lerp(F.weary[2],1,f.fresh),
      // walking off with the line in your hand pulls as well, and going after it gives it line
      walks=((e.x-f.ex)*-dx+(e.z-f.ez)*-dz)/(d*M)*U/max(dt,.001);f.ex=e.x;f.ez=e.z;
    const go=(f.going?1:F.rests)*(.2+.8*f.vig),hard=f.pull*go,o=hard*max(0,cos(f.a-away)),hauls=pulling||walks>.25&&d>f.out-.1,loose=f.out-d;
    if(loose>.06){/* nothing on it: he gathers it in */f.T=0;f.out=max(d,f.out-dt*(pulling?F.takes[1]*1.5:F.takes[0]*.8))}
    else if(hauls){f.T=min(arm,o+F.drags*f.pull);if(o>arm)f.out=min(f.most,f.out+dt*f.run*(o-arm)/f.pull);else if(pulling)f.out=max(.4,f.out-dt*F.takes[1]*clamp(1.15*(arm-o)/arm))}
    else{const g=min(F.grip*f.hold,arm*.6);if(o>g){f.T=g;f.out=min(f.most,f.out+dt*f.run*go*(o-g)/max(o,.01))}else{f.T=min(g,o+F.drags*f.pull*.5);f.out=max(.4,f.out-dt*F.takes[0]*(1-.8*o/g))}}
    f.fresh=clamp(f.fresh+dt*(hauls&&f.T>1?-F.weary[0]*f.T/(F.arm*G.brawn())*(1+(f.T>.9*arm)):F.weary[1]));
    // none left to give
    if(f.out>=f.most-.01&&d>f.most-.15&&o>f.T){f.T=o;if(o>arm*1.3&&(f.strain+=dt)>1)return'out'}
    f.ratio=f.T/f.hold;if(f.ratio>1)f.strain+=dt*((f.ratio-1)*F.over+.12);else f.strain=max(0,f.strain-dt*F.eases);if(f.strain>=1)return'line';
    f.vig=clamp(f.vig+dt*(f.going||f.T>.08*f.pull?-(.3*go+.7*min(1,f.T/f.pull))/lasts(f.L):.012));
    if(loose>F.slack&&random()<dt*F.falls*(1-f.keeps))return'off';
    // where it is going, and what the line lets it do about it
    const v=f.run*go*M;b.to=[b.x+cos(f.a)*.09,b.z+sin(f.a)*.09];b.bait.v=v;b.bait.up=f.deep===undefined?undefined:lerp(f.deep*.9,f.deep*.45,f.vig);b.txt=f.vig<.2?'Worn out':f.going?'Fighting the line':'Getting its breath back';f.edge=0;
    if(d>f.out){const s=(d-max(f.out,d-2.2*dt))/d,X=b.x-dx*s,Z=b.z-dz*s;if(b.ok(X,Z)){b.x=X;b.z=Z}else{f.edge=1;f.out=max(f.out,d-.1)}}
    if((f.bz-=dt)<=0&&f.T>.9){const q=clamp(f.ratio);f.bz=lerp(.55,.1,q);G.felt('pull',b,q)}
    return(d<F.near||f.edge&&d<4.5&&(pulling||f.vig<.3))&&(hard<arm*.55||f.vig<.05)?'in':''}
  return{start,step,stop:()=>{f=null},get on(){return f}}}
