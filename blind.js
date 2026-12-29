// Playing somebody who can't see. The screen is dark, and what shows is what can be heard or felt, for as long as it can.
//
// Two halves. hearing() works out what reaches your ears and your feet, and draws nothing, so it can be tested without a browser. dark() draws it.
// What keeps it fair, both ways:
//  Only things that make a noise show. Anything still and quiet isn't there, and neither is a hunter creeping up until it is very near.
//  Sound comes from all round, through leaves and as well by night as by day, which is more than eyes can do.
//  Far off or faint means vague: a smudge, roughly over there. Near and plain means a shape you can put a name to.
//  Wind, rain, running water and your own running feet drown things out, so standing still to listen is worth it.
//  Each step brings back a sketch of the ground and of what stands on it. Past a drop there is nothing to bring back. Nothing else says so, and nothing stops you.
// Blind people do hear the echoes of their steps, taps and voices off walls and trunks (Kolarik and others 2014, PMC4365952), and many place sounds better than sighted people. How far each thing carries here is a guess.
import {HUE} from './echoes.js?v=1818300000';
const {sin,cos,PI,min,max,abs,hypot,atan2,sqrt,exp,round,floor,ceil}=Math,U=22,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},wrap=a=>atan2(sin(a),cos(a));
// All in metres: how far off each thing can just be made out on a still, dry day, if you stand and listen
export const HEAR={
  walk:5,run:9.5,stalk:1.7,grow:.6,most:30,   // an animal 1 m long; a longer one carries further by its length to the power of grow
  eat:4,breath:1.3,wings:4,
  call:[14,34],                                // a quiet call and a loud one
  mate:{walk:11,run:16,sneak:2,crawl:4,shout:44,talk:26,breath:1.6}, // you know your friends' steps, so they carry better than a stranger's would
  fire:9,wildfire:26,sea:30,stream:10,pond:2.5,
  clear:.4,                                    // how plain a sound has to be, 0 to 1, to give a shape and a name
  wind:.5,rain:.55,water:.45,own:{still:0,sneak:.06,walk:.22,run:.55}, // how much of all that each noise drowns
  step:{sneak:1.3,walk:2.7,run:3},             // how far the ground shows round a footstep
  up:1.6,                                      // and what stands on it shows this many times further
  shout:9,cane:1.9,drop:1.1,                   // the echo of a shout. How far a stick reaches. The biggest step down that the ground carries on past
  feet:.55};

/* ---------------- what reaches you ----------------
   G gives it the world: see life.js. Positions are in the game's units (1 unit = 22 m). rnd is there for tests */
export function hearing(G,rnd=Math.random){
  const src=new Map,H=HEAR;let dots=[],T=0,shore=[],shoreT=0,wet=0,tapYaw=9,tapT=0,news=[];
  const mates=()=>G.mates();
  // is the land in the way of a sound? 1 for a clear path, falling as more of a hill stands between
  function open(x,y,z){const e=G.ear(),d=hypot(x-e.x,z-e.z),n=clamp(ceil(d/.04),2,40);let up=0;for(let i=1;i<n;i++){const t=i/n;up=max(up,G.ht(lerp(e.x,x,t),lerp(e.z,z,t))-lerp(e.y,y,t))}return 1/(1+up*U*.9)}
  // how much of a sound is left once everything else has had its share
  function hush(){const m=G.me(),own=m.v>.08?H.own.run:m.v<.006?H.own.still:m.st==='sneak'?H.own.sneak:H.own.walk;return(1-H.wind*clamp(G.wind()))*(1-H.rain*clamp(G.rain()))*(1-H.water*wet)*(1-own)}
  // a noise from o. reach: how far it carries, in metres. Gives how plain it was, 0 if you didn't hear it
  function sound(o,x,y,z,reach,{kind='step',size=.05,loud=.4,b=null,p=null,hold=1,flat=0}={}){const e=G.ear(),d=hypot(x-e.x,y-e.y,z-e.z)*U,far=min(reach,H.most*(reach>H.most?2:1))*hush();if(d>far)return 0;
    const R=far*(flat?1:.45+.55*open(x,y,z));if(d>R)return 0;const c=clamp((1-d/R)*1.25),k=c**.8;
    let s=src.get(o);if(!s||s.g<.03)src.set(o,s={at:-9,e1:0,e2:0,first:1,c:0});
    // you misjudge where a faint sound is, and by the same amount for a while, so waiting for the next one doesn't settle it
    if(T-s.at>2.2){s.at=T;s.e1=(rnd()+rnd()-1);s.e2=(rnd()+rnd()-1)}
    const off=(1-c)**1.5,a=atan2(z-e.z,x-e.x)+s.e1*.75*off,r=hypot(x-e.x,z-e.z)*(1+s.e2*.7*off);
    s.x=e.x+cos(a)*r;s.z=e.z+sin(a)*r;s.y=y;s.c=c;s.g=max(s.g||0,.35+.65*k);s.kind=kind;s.size=size;s.b=b;s.p=p;s.hold=hold;s.yaw=b?b.yaw:0;s.d=d;s.loud=loud;
    if(s.first||kind==='call'||kind==='shout'){s.first=0;news.push({kind,c,d,b,p,x:s.x,z:s.z,size})}return c}
  // how far an animal can be heard from what it is doing, in metres, and how often it makes that noise
  function carries(b){const l=max(.1,b.long||b.size*U),k=l**H.grow;if(b.dead||b.bad)return null;
    if(b.P?.swim)return null;if(b.dom==='air')return b.v>.01?{r:H.wings*l**.4,every:.4,kind:'whoosh'}:null;
    if(b.v>.012){const creep=b.pose==='stalk'||b.q?.[0]?.hunt&&b.v<(b.speed||.05)*.7,run=b.v>max(.07,(b.speed||.05)*1.5);return{r:min(H.most,(creep?H.stalk:run?H.run:H.walk)*k)*G.ground(b.x,b.z),every:clamp(.3*sqrt(l)*(run?.55:1),.16,1.1),kind:G.wet(b.x,b.z)?'splash':l>1.5?'thud':'step'}}
    if('eat high feed drink dig wallow rub chew spar'.split(' ').includes(b.pose))return{r:H.eat*l**.4,every:.9,kind:b.pose==='feed'?'tear':b.pose==='drink'||b.pose==='wallow'?'splash':'dig'};
    // a big animal breathing, and only from right beside it
    return b.pose!=='stalk'&&b.pose!=='lurk'&&l>1.2?{r:H.breath*l**.5,every:2.6,kind:'pant'}:null}

  /* ---------------- the echo of a step ----------------
     reach: how far the ground answers, in metres. aim: only towards there (an angle), arc wide. What stands up answers from further off */
  function echo(reach,{aim=null,arc=PI,up=H.up,bright=1}={}){const m=G.me(),R=reach/U,n=aim===null?30:9,rung=.4/U;
    for(let i=0;i<n;i++){const a=aim===null?i/n*2*PI+(floor(T*3)%2)*.1:aim+(i/(n-1)-.5)*2*arc,cx=cos(a),cz=sin(a);let px=m.x,pz=m.z,h0=m.y,ground=1;
      for(let r=rung*(.6+.4*(i%2));r<=R*up;r+=rung){const x=m.x+cx*r,z=m.z+cz*r,o=G.stands(px,pz,x,z);
        if(o){const top=min(o.h*U,2.6),base=G.ht(x,z);for(let q=.15;q<top;q+=.3)put(o.x??x,base+q/U,o.z??z,r,'#cfd8d2',bright*(1-r/(R*up))*.9+.1,.075,o.r?(rnd()-.5)*2*min(o.r,.02):0,-cz,cx);break}
        if(ground&&r<=R){const w=G.wl(x,z),g=max(G.floor(x,z),w);
          // the ground has gone, or is too far down to answer: nothing comes back from there on
          if((h0-g)*U>H.drop||hypot(r,(m.y-g)*1.4)>R*1.15)ground=0;else{put(x,g,z,r,w>=g-1e-6&&w>G.ht(x,z)+.001?'#6fa9d0':'#b9a27c',bright*(1-.75*r/R),.055);h0=g}}
        px=x;pz=z}}
    for(const o of G.loose()){const d=hypot(o.x-m.x,o.z-m.z);if(d<R*.9)for(let q=0;q<3;q++)put(o.x+(q-1)*.004,G.ht(o.x,o.z)+.003,o.z,d,'#f6e7c8',bright,.07)}
    if(dots.length>1400)dots.splice(0,dots.length-1400)}
  const put=(x,y,z,r,c,a,s,side=0,sx=0,sz=0)=>dots.push({x:x+sx*side,y,z:z+sz*side,c,a:clamp(a),s:s/U,t:-r*3.2});

  /* ---------------- things that happen ---------------- */
  // your own foot comes down
  function stride(run){const m=G.me(),k=m.st==='sneak'||m.st==='crawl'?'sneak':run?'run':'walk';echo(H.step[k]*(1-.35*G.snow()));if(G.cane())tap()}
  function tap(){const m=G.me();tapYaw=m.yaw;tapT=T+.55;echo(H.cane,{aim:atan2(-cos(m.yaw),-sin(m.yaw)),arc:.5,up:1.05,bright:.85});G.tapped?.()}
  const shout=()=>echo(H.step.walk,{up:H.shout/H.step.walk});
  // an animal calls. loud is 0 to 1 or so
  const call=(b,loud)=>sound(b,b.x,(b.y||0)+b.size*.4,b.z,lerp(...H.call,clamp(loud)),{kind:'call',size:b.size,loud,b,hold:1.6});
  // somebody speaks. For voice chat, once there is any: call it for as long as they go on. level is 0 to 1
  const speech=(p,level=.6)=>sound('p'+p.n,p.x,p.y+1.2/U,p.z,H.mate.talk*(.4+.6*clamp(level)),{kind:'shout',size:.08,loud:level,p,hold:1.4});
  // anything else that made a noise: kind is one of those in sound.js
  const FARS={thunder:400,knock:16,splash:9,crackle:8,chomp:14,twig:7,dig:7,tear:8,whoosh:5,knap:14};let sn=0;
  const noise=(kind,vol,x,y,z)=>FARS[kind]&&sound('n'+kind+(sn=(sn+1)%6),x,y,z,FARS[kind]*clamp(vol,.4,1.6),{kind,size:kind==='thunder'?.4:.04,loud:vol,hold:kind==='thunder'?2:1,flat:kind==='thunder'});

  /* ---------------- water ----------------
     Moving water never stops, so it is always there to steer by, and it hides other sounds near it. Land in the way muffles it: at the top of a sea cliff the roar comes up all at once */
  function waters(){const e=G.me(),L=[];let w=0;for(let i=0;i<20;i++){const a=i/20*2*PI;for(let r=.03;r<1.3;r+=.03+r*.09){const x=e.x+cos(a)*r,z=e.z+sin(a)*r;if(!G.water(x,z))continue;const k=G.flow(x,z),y=G.wl(x,z),R=H[k]*(.3+.7*open(x,y+.01,z))*(1-.3*clamp(G.rain())),d=r*U;if(d<R){const c=1-d/R;L.push({x,y,z,c,k});w=max(w,c*(k==='pond'?.2:1))}break}}shore=L;wet+=(w-wet)*.6}

  /* ---------------- all the time ---------------- */
  function step(dt){T+=dt;const m=G.me();if(!m)return;
    for(const[o,s]of src){s.g-=dt/(1.15*s.hold);if(s.g<=0)src.delete(o)}
    for(const d of dots)d.t+=dt;dots=dots.filter(d=>d.t<1.7);
    if((shoreT-=dt)<=0){shoreT=.35;waters()}
    for(const b of G.near()){const k=carries(b);if(!k)continue;b.ear=(b.ear??rnd()*k.every)-dt;if(b.ear>0)continue;b.ear=k.every;sound(b,b.x,(b.y||0)+b.size*.05,b.z,k.r,{kind:k.kind,size:b.size,b,hold:max(1,k.every*1.3)})}
    for(const p of mates()){const M=H.mate,run=p.v>.09,go=p.v>.01,r=p.st==='loud'?M.shout:go?p.st==='sneak'?M.sneak:p.st==='crawl'?M.crawl:run?M.run:M.walk:M.breath;p.ear=(p.ear??0)-dt;if(p.ear>0)continue;p.ear=p.st==='loud'?1.7:go?run?.34:.52:1.5;sound('p'+p.n,p.x,p.y+(go?0:1.2/U),p.z,r,{kind:p.st==='loud'?'shout':go?'step':'pant',size:.08,p,hold:p.st==='loud'?1.6:1.4})}
    for(const f of G.fires())sound(f,f.x,f.y,f.z,f.wild?H.wildfire:H.fire,{kind:'crackle',size:f.wild?.3:.06,hold:.6});
    // a stick is swept round as you turn, so you can feel about before you move
    if(G.cane()&&T>tapT&&abs(wrap(m.yaw-tapYaw))>.22&&m.v<.03&&!m.dead)tap()}
  // is this animal, or friend, plain enough just now to say what it is?
  const knows=b=>{const s=src.get(b.slot?'p'+b.slot:b);return!!s&&s.g>.05&&(s.c>=H.clear||!!b.slot)};
  const said=()=>{const L=news;news=[];return L};
  return{step,sound,call,speech,noise,stride,tap,shout,echo,open,hush,knows,carries,said,src,clear(){src.clear();dots=[];shore=[];news=[];wet=0},get dots(){return dots},get shore(){return shore},get wet(){return wet}}}

/* ---------------- what it looks like ----------------
   A dark canvas over the whole world. G.matrix(): from the world to the screen, as 16 numbers. G.body(b): points on its body, or nothing if there are none to hand */
export function dark(cv,E,G){
  const g=cv.getContext('2d',{alpha:false}),SPR={};let t=0,W=0,Hh=0,m=null,f=1,sc=1;
  // a soft dot of each colour, made once
  const spr=c=>SPR[c]??=(()=>{const s=document.createElement('canvas');s.width=s.height=48;const q=s.getContext('2d'),r=q.createRadialGradient(24,24,0,24,24,24);r.addColorStop(0,c+'ff');r.addColorStop(.35,c+'88');r.addColorStop(1,c+'00');q.fillStyle=r;q.fillRect(0,0,48,48);return s})();
  const P=[0,0,0];const at=(x,y,z)=>{const w=m[3]*x+m[7]*y+m[11]*z+m[15];P[0]=((m[0]*x+m[4]*y+m[8]*z+m[12])/w+1)/2*W;P[1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)/2*Hh;P[2]=w;return w>.0005*sc};
  const dot=(x,y,r,c,a)=>{if(a<.01||x<-r||y<-r||x>W+r||y>Hh+r)return;g.globalAlpha=min(1,a);g.drawImage(spr(c),x-r,y-r,2*r,2*r)};
  const hue=s=>s.p?G.colour(s.p):s.kind==='call'?s.size>.12?'#8d75e0':s.size>.04?'#b98be6':'#8fdcb0':s.kind==='shout'?'#f6e7c8':HUE[s.kind]||(s.kind==='crackle'?'#ff9a45':HUE.knock);
  // something you hear but can't see from here: a glow at the edge of the screen on that side
  function aside(s,c,a){const e=G.eye(),w=wrap(atan2(-(s.x-e.x),-(s.z-e.z))-e.yaw),left=w>0,back=clamp((abs(w)-.5)/2.6);for(let i=-2;i<=2;i++)dot(left?0:W,Hh*(.5+.16*back)+i*Hh*.055,min(W,Hh)*.11,c,a*.5*(1-.3*abs(i)/2))}
  function figure(s,c,a){const L=G.body(s),k=s.p?1:clamp((s.c-HEAR.clear)/.4),still=G.still();if(!L)return smudge(s,c,a);const cs=cos(s.yaw),sn=sin(s.yaw),n=L.p.length/3,wob=(1-.8*k)*s.size*.13;let shown=0;
    for(let i=0;i<n;i++){const X=L.p[i*3]*L.k,Y=L.p[i*3+1]*L.k,Z=L.p[i*3+2]*L.k,q=still?i*1.7:t*2.6+i*1.7;if(!at(s.x+X*cs+Z*sn+sin(q)*wob-G.off.x,s.y+Y+cos(q*1.3)*wob*.6+(still?0:(1-s.g)*(1-s.g)*s.size*.12),s.z-X*sn+Z*cs+cos(q)*wob-G.off.z))continue;shown=1;dot(P[0],P[1],clamp(s.size*.085*f*sc/P[2],1.6,Hh*.09),c,a*(.2+.22*k))}
    if(!shown)aside(s,c,a)}
  // too faint to make out: a cloud, about there
  function smudge(s,c,a){const R=max(.03,s.size*.55)*(1+1.2*(1-s.c)),still=G.still();if(!at(s.x-G.off.x,s.y+s.size*.3,s.z-G.off.z))return aside(s,c,a);const x=P[0],y=P[1],r=clamp(R*f*sc/P[2],5,Hh*.3);if(x<0||x>W)return aside(s,c,a);for(let i=0;i<6;i++){const q=i*1.047+(still?0:t*(1.3+i*.21));dot(x+cos(q)*r*.45,y+sin(q*1.2)*r*.3,r*.8,c,a*.2)}}
  function draw(dt){t+=dt;const w=innerWidth,h=innerHeight,d=min(devicePixelRatio||1,1.5);if(cv.width!==round(w*d)||cv.height!==round(h*d)){cv.width=round(w*d);cv.height=round(h*d)}W=cv.width;Hh=cv.height;m=G.matrix();sc=G.scale();f=G.zoom()*Hh/2;
    g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#060608';g.fillRect(0,0,W,Hh);g.globalCompositeOperation='lighter';const o=G.off;
    // underfoot, always
    const e=G.eye();for(let i=0;i<14;i++){const a=i/14*2*PI,x=e.x+cos(a)*HEAR.feet/U,z=e.z+sin(a)*HEAR.feet/U,y=G.floor(x,z);if((e.foot-y)*U<HEAR.drop&&at(x-o.x,y,z-o.z))dot(P[0],P[1],.05/U*f*sc/P[2],'#b9a27c',.35)}
    for(const q of E.dots){if(q.t<0)continue;if(!at(q.x-o.x,q.y,q.z-o.z))continue;const u=q.t/1.7;dot(P[0],P[1],clamp(q.s*f*sc/P[2],1.2,Hh*.05),q.c,q.a*smooth(q.t*7)*(1-u)*(1-u)*.85)}
    // water shimmers for as long as you can hear it
    for(const s of E.shore)for(let i=0;i<4;i++){const j=s.x*91+s.z*57+i*2.4,y=s.y+.004+(G.still()?0:.006*sin(t*3+j));if(at(s.x+sin(j)*.05-o.x,y,s.z+cos(j*1.7)*.05-o.z))dot(P[0],P[1],clamp(.35/U*f*sc/P[2]*(1+s.c),3,Hh*.12),s.k==='sea'?'#4f8fc4':'#6fa9d0',s.c*.4)}
    for(const s of E.src.values()){const c=hue(s),a=smooth(s.g*1.3)*(.55+.45*s.c);s.b&&s.c>=HEAR.clear||s.p?figure(s,c,a):smudge(s,c,a);
      // a voice opens out in rings
      if((s.kind==='call'||s.kind==='shout')&&at(s.x-o.x,s.y+s.size*.5,s.z-o.z)){const x=P[0],y=P[1],r=clamp(s.size*f*sc/P[2],10,Hh*.3);g.strokeStyle=c;g.lineWidth=Hh*.0035*(1+2*(1-s.c));for(let q=0;q<2;q++){g.globalAlpha=a*.4*(1-q*.4);g.beginPath();g.ellipse(x,y,r*(.7+(G.still()?.3:(1-s.g)*1.4)+q*.35),r*(.6+(G.still()?.3:(1-s.g)*1.2)+q*.3),0,0,2*PI);g.stroke()}}}
    // what you are about to put down is in your hands, so you can feel its shape
    const H=G.holding?.();if(H)for(let i=0;i<H.length;i+=3)if(at(H[i]-o.x,H[i+1],H[i+2]-o.z))dot(P[0],P[1],clamp(.06/U*f*sc/P[2],1.5,Hh*.04),'#8dff9a',.4);
    g.globalAlpha=1}
  return{draw}}
// The same in words, for a screen reader: where it is by the clock, and how far. L is what hearing().said() gives
export function words(L,eye,name){let b=null;for(const n of L)if(!b||(n.kind==='shout'?2:n.kind==='call'?1:0)+n.size*3+n.c>(b.kind==='shout'?2:b.kind==='call'?1:0)+b.size*3+b.c)b=n;if(!b)return'';
  const w=wrap(atan2(-(b.x-eye.x),-(b.z-eye.z))-eye.yaw),side=abs(w)<.4?'ahead':abs(w)>2.7?'behind':(w>0?'left':'right')+(abs(w)<1.1?', ahead':abs(w)>2?', behind':''),what=b.p?b.p.name:b.b?b.c>=HEAR.clear?name(b.b):b.size>.2?'Something very big':b.size>.08?'Something big':'Something small':({thunder:'Thunder',crackle:'Fire',splash:'A splash'})[b.kind]||'A noise';
  return what+(b.kind==='call'?' calling':'')+', '+side+(b.kind==='thunder'?'':b.d<4?', very close':b.d<10?', close':b.d<20?'':', far off')}
