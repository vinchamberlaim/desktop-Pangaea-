// What a strange little fungus does to you, and what dancing round a fire with your people does with it.
// Nothing in the game says any of this. You find some, somebody eats one, and it goes on from there.
//
// It is personal. Everybody has their own trip and their own chance of seeing something of use. Dancing, a fire, painted rock and company each make that chance better, and none makes it sure.
// What comes is a vision, only ever pictures: two things you carry turning into a third, a place and the way it lies, yourself standing up to something, a journey with trouble on the way, or something bad. Often it is nothing but patterns.
//
// The journey is made up on the spot. It doesn't point anywhere, nothing keeps track of it and nothing waits at the end. If people go and find a mountain because of it, what they meet is whatever lives there.
// Nobody is made a shaman. Whoever starts the dance has started it, and anybody can join in. A mask only makes all of it somewhat stronger.
//
// How sure is this? The patterns are real: dots, zigzags, nested curves and spirals are what people see in trance, and Lewis-Williams and Dowson (1988) argued that much cave art began with them. That is still disputed.
// That any fungus of the time did this to a person is a guess: none is known. It is a little cup and not a mushroom, because the oldest known mushrooms are about 100 million years too young.
// chance(), outcome() and inspire() can be run with no page: tools/test-trance.mjs
import {echoes} from './echoes.js?v=1903300000';
import {MAKE,OILS,WICKS,RUB,THINGS,spotLuck,lacking} from './rules.js?v=1903300000';
const {sin,cos,PI,hypot,min,max,abs,floor,random,exp}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;

/* ---------------- the numbers, all of them guesses and easy to change ---------------- */
// secs: how long a trip lasts. deep: from when to when you can't do much but walk and dance. see: when a vision comes, if one does. near: how close others have to be to count, in metres. after: how long courage or a bad fright stays with you
export const TRIP={secs:84,deep:[14,70],see:[34,62],near:7,after:288,beat:1.9};
// what each thing adds. They are put together so that no heap of them makes it certain. each: for every other person dancing or tripping close by, up to most of them. used: grows with every trip you've had. bones: bones thrown down close by. belief: how much you've come to trust in all this, which grows each time it gives you something in company. It is only faith, and faith is why it works
// music: somebody drumming or singing close by, you or another
// mask: if somebody dancing here wears a mask, you or another
export const LUCK={alone:.1,used:.12,dance:.22,each:.1,most:5,fire:.09,wall:.11,mask:.2,bones:.07,belief:.18,music:.12};
export function chance({trips=0,dance=0,others=0,fire=0,wall=0,mask=0,bones=0,belief=0,music=0}={}){let no=1-LUCK.alone;no*=1-LUCK.used*trips/(trips+4);no*=1-LUCK.dance*clamp(dance);no*=(1-LUCK.each)**min(LUCK.most,max(0,others));if(fire)no*=1-LUCK.fire;if(wall)no*=1-LUCK.wall;if(mask)no*=1-LUCK.mask;if(bones)no*=1-LUCK.bones;if(music)no*=1-LUCK.music;no*=1-LUCK.belief*belief/(belief+3);return 1-no}
// what kind of trip it turns out to be. have: {idea, place} are true if there is one to show. A bad one is likelier if you're hurt, or on your own in the dark
export function outcome(o,have,r=random){if(r()<chance(o)){const L=[['idea',have.idea?6:0],['place',have.place?2.5:0],['brave',2.5],['journey',3]];let q=r()*L.reduce((s,l)=>s+l[1],0);for(const[k,w]of L)if((q-=w)<0)return k;return'brave'}
  return r()<.1+(o.hurt?.2:0)+(o.dark&&!o.others?.15:0)?'bad':''}
// Everything this person has the things, the tools and the skill for, and has never done: [name, the pieces, how much skill it asks]. lv: skill levels
const DULL=['twigs','heap','split','stonepile','logpile'];
export function inspire(bag,lv,done){const L=[],seen=new Set;
  for(const r of MAKE){if(r.up||DULL.includes(r.k)||done[r.k]||seen.has(r.k)||lacking(r,bag)||r.without&&bag[r.without]||r.with&&!bag[r.with]||bag[r.k]>=THINGS[r.k]?.cap)continue;const S=Object.entries({art:r.art||0,fire:r.tend||0,...r.skill});if(!S.every(([k,n])=>(lv[k]||0)>=n))continue;seen.add(r.k);L.push([r.k,[...Object.keys(r.need),...Object.keys(r.have)],S.reduce((s,[,n])=>s+n,0)])}
  const drill=bag.bowdrill?'bowdrill':'firesticks';if(!done.rub&&bag[drill]&&bag.tinder&&(lv.fire||0)>=RUB.from)L.push(['rub',[drill,'tinder'],2]);
  const oil=Object.keys(OILS).find(k=>bag[k]),wick=Object.keys(WICKS).find(k=>bag[k]);if(!done.made&&oil&&wick&&bag.stick&&(lv.fire||0)>1)L.push(['made',['stick',wick,oil],2]);
  if(!done.hardspear&&bag.spear)L.push(['hardspear',['spear','fire'],1]);
  return L}
// the harder it is, the likelier it is to be the one that comes
export function choose(L,r=random){let q=r()*L.reduce((s,l)=>s+1+l[2],0);for(const l of L)if((q-=1+l[2])<0)return l;return L.at(-1)||null}
// Which fallen logs have cups growing on them, and which kind. It goes by where the log lies, so every phone agrees
export const cupAt=(x,z)=>spotLuck(x,z,61.317)>.2?'':spotLuck(x,z,17.731)<.58?'cup':'badcup';
// Going round a fire. Everybody goes the same way at the same rate, a push on each stamp, and drifts towards the same ring, so that people who join in at different times end up going round together
// from: nearest and furthest from the fire you can be and still go round, in metres. ring: where you end up. pace: metres a second there
export const ROUND={from:[1.2,5.5],ring:2.4,pace:.42};
// where the next moment of it takes you. x, z: where you are from the fire, in metres. Gives how far to move, and how much to turn so that the fire stays where it was in front of you
export function round_(x,z,now,dt){const r=hypot(x,z);if(r<ROUND.from[0]||r>ROUND.from[1])return null;const w=ROUND.pace/ROUND.ring*(1-.75*cos(now*TRIP.beat*2*PI))*dt,c=cos(w),s=sin(w),k=1+(ROUND.ring/r-1)*min(1,dt*.35);return{x:(x*c-z*s)*k-x,z:(x*s+z*c)*k-z,turn:-w}}
// how strong it is at a moment, 0 to 1
export const strength=t=>t<0||t>TRIP.secs?0:smooth(t/20)*smooth((TRIP.secs-t)/20);

/* ---------------- the pictures ---------------- */
// line drawings on a 24 by 24 square, for what the round menu has no picture of
const PIC={flint:'M12 3l6 5-2 9-5 4-5-6 1-8zM12 3l-1 9 5 5M11 12l-5 3',bone:'M7 9l8 8M6 6a2 2 0 1 0-1 3.500M9 7a2 2 0 1 0-3-1M17 15a2 2 0 1 1 1 3.500M15 18a2 2 0 1 0 3 .5M9 7l8 8',tusk:'M5 5c0 8 5 14 14 14-6-2-10-7-11-14z',rope:'M6 6c4 0 4 4 0 4M6 10c6 0 6 4 0 4M6 14c8 0 8 4 0 4M9 7c8-3 12 4 8 11',basket:'M4 10h16l-2 10H6zM5 13h14M6 16.500h12M7 10c0-7 10-7 10 0',bed:'M3 17h18M4 17c2-5 14-5 16 0M7 13l-2-3M11 12l-1-4M15 12l1-4M18 14l3-3',fire:'M12 3c4 4 5 7 4 10-1 3-7 3-8 0-1-3 2-4 2-7M5 19l14-3M5 16l14 3',
  beetle:'M12 7a5 6 0 1 0 .1 0M12 7v12M9 6l-2-3M15 6l2-3M7 12H4M7 15l-3 2M17 12h3M17 15l3 2',clay:'M4 16c1-6 5-9 9-8 5 1 7 5 7 9-5 3-12 3-16-1z',paint:'M7 11c-3 5-1 9 4 9s8-4 6-9M8 11L7 5M11 10V3M14 10l1-6M17 12l3-4',
  man:'M12 3a2 2 0 1 0 .1 0M12 7v7M12 14l-4 7M12 14l4 7M12 9l-5 3M12 9l6-4M18 5V1M18 5l2 9',bones:'M4 15c2-6 6-8 9-8s6 2 6 5-2 4-4 4H7zM15 10.500h.1M7 16v3M10 16v3M3 20h18',beast:'M2 14c3-1 5-4 9-4 4-1 6-5 9-6l2 2-4 2c-1 4-3 6-6 6l1 6M10 14l-2 6M19 6l3 2M12 13l3 3'};
for(const k of['red','yellow','grey','white'])PIC[k]=PIC.clay;for(const k of['green','orange','bone_black','crimson','plum'])PIC[k]=PIC.paint;
PIC.rub=PIC.fire;
const END={mount:'M1 21L8 6l3 5 4-7 8 17M6 10l2 2 2-3M13 8l2 2 2-2',lake:'M2 14c2-5 18-5 20 0-2 6-18 6-20 0zM6 14c2-1 3 1 5 0M13 15c2-1 3 1 5 0',sea:'M1 10c3-4 4 2 7 0s4 2 7 0 4 2 8 0M1 15c3-4 4 2 7 0s4 2 7 0 4 2 8 0M1 20c3-4 4 2 7 0s4 2 7 0 4 2 8 0'},
  TRIAL={beast:PIC.beast,river:'M8 2c6 4-5 7 1 11s-4 6 0 9M13 2c6 4-5 7 1 11s-4 6 0 9',storm:'M5 10c-3-5 4-8 6-5 3-4 9 0 7 5zM13 10l-4 6h5l-4 7',dark:'M3 21C3 6 21 6 21 21M8 21c0-8 8-8 8 0',fire:PIC.fire,teeth:'M2 6l3 6 3-6 3 6 3-6 3 6 3-6M2 19l3-5 3 5 3-5 3 5 3-5 3 5'},SUN='M12 12c1-2 3 0 2 2-2 3-6 1-6-2 0-5 8-6 9 0 1 7-9 9-12 3';
const any=(o,n,r=random)=>{const L=Object.keys(o),R=[];while(R.length<n)R.push(L.splice(floor(r()*L.length),1)[0]);return R};
const NS='http://www.w3.org/2000/svg',dots=new Map;
// a drawing as a run of finger dabs: [x, y, ...] from -.5 to .5
function dabs(d){if(!d)d=PIC.man;let L=dots.get(d);if(!L){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);const l=p.getTotalLength(),n=min(120,Math.ceil(l/.75));L=[];for(let i=0;i<=n;i++){const q=p.getPointAtLength(l*i/n);L.push(q.x/24-.5,q.y/24-.5)}dots.set(d,L)}return L}
const RED='#d8653a',YEL='#efc06a',PALE='#f6e7c8',DARK='#2a1a12';

/* G: pics (the round menu's drawings), me, now, look(), fov(), still (true to keep it from moving), stance(s), sound, noise, crew, tripping(p), byFire(), wall(), mask(): is it on you, bones(), place(x,y,z): that spot as drawn, screen(v): where on the screen a place is, data(), levels(), places(), take, scare(b), nearL, HUMANS, taken(), ill(secs), band(): how many are drumming or singing close by, level(k), practise(k,n) */
export function trance(G){
  const $=i=>document.getElementById(i),cv=$('trance'),g=cv.getContext('2d');let T=null,drawT=0,beatN=0,din=0,daunt=3;
  const pic=k=>PIC[k]||G.pics[k];
  // one that makes you see things, or another while you're still in it, which is asking for trouble
  function eat(){if(T){T.t=min(T.t,30);if(random()<.4)G.ill(60);return}const D=G.data();D.trips=(D.trips||0)+1;T={t:0,dance:0,others:0,seed:random()*99,kind:null,v:null,form:floor(random()*4)}}
  const ECHO=echoes({screen:G.screen,still:G.still,figure:(g_,x,y,h,a,c)=>put(PIC.man,x,y,h,a,c)}),heard=(kind,size,loud,at,who)=>{if(T)ECHO.heard({kind,size,loud,at,who})};
  const stop=()=>{T=null;ECHO.clear();cv.style.opacity=0;$('vision').textContent=''};
  const mates=()=>{const e=G.me();return G.crew().filter(p=>hypot(p.x-e.x,p.z-e.z)<TRIP.near/22)};
  const maskHere=()=>G.mask()||mates().some(p=>p.wear?.[1]==='mask'&&p.st==='dance');
  function settle(e){const D=G.data(),ideas=inspire(D.bag,G.levels(),D.done).filter(l=>!D.shown?.[l[0]]),P=G.places(),spot=P.length?P.reduce((a,b)=>hypot(b.x-e.x,b.z-e.z)<hypot(a.x-e.x,a.z-e.z)?b:a):null;
    T.kind=outcome({trips:D.trips-1,dance:T.dance/18,others:T.others,fire:G.byFire(),wall:G.wall(),music:G.band()>0,mask:maskHere(),bones:G.bones(),belief:T.others>.5||maskHere()?D.belief||0:0,hurt:e.hp<.5,dark:G.night()>.5},{idea:ideas.length>0,place:!!spot});
    if(T.kind==='idea'){const l=choose(ideas);T.v={k:l[0],from:l[1]};(D.shown??={})[l[0]]=1}else if(T.kind==='place')T.v=spot;else if(T.kind==='journey')T.v={end:any(END,1)[0],trials:any(TRIAL,3),sun:random()<.5,who:min(4,1+Math.round(T.others))};else if(T.kind==='brave')D.nerve=[1,D.t+TRIP.after*(maskHere()?1.4:1)];else if(T.kind==='bad')D.nerve=[-1,D.t+TRIP.after*.6];
    if(T.kind&&T.kind!=='bad'&&T.others>.5)D.belief=(D.belief||0)+1;
    // the same thing in words, for somebody who can't see the screen. It isn't shown
    $('vision').textContent=T.kind==='idea'?'Painted shapes drift together: '+T.v.from.map(k=>THINGS[k]?.n||k).join(', ')+'. They become something new.':T.kind==='place'?'Painted bones or painted rock, off to one side, and footprints going to it.':T.kind==='brave'?'A painted figure stands up to a great beast, and the beast turns away.':T.kind==='journey'?'Painted people walk a long way, past '+T.v.trials.map(k=>({beast:'a beast',river:'a river',storm:'a storm',dark:'a dark place',fire:'fire',teeth:'teeth'})[k]).join(', ')+', to '+({mount:'a mountain',lake:'a lake',sea:'the sea'})[T.v.end]+'.':T.kind==='bad'?'A painted beast comes closer and closer.':'Drifting patterns.';
    // and it can be heard: a breath of wind as it comes, and heavy steps if something is after you
    G.sound('whoosh',2,.5,[e.x,e.y,e.z]);if(T.kind==='bad'||T.kind==='brave')for(let i=0;i<8;i++)setTimeout(()=>T&&G.sound('thud',40,T.kind==='bad'?.25+i*.08:.8-i*.08,[e.x,e.y,e.z]),2500+i*1900)}
  function step(dt){const e=G.me();if(!e||e.dead){if(T)stop();return}const on=e.st==='dance',now=G.now();
    if(on&&(e.red>.9||G.wet(e)))G.stance('walk');
    // the beat goes by the clock every phone shares, so everybody stamps together
    const b=floor(now*TRIP.beat);if(b!==beatN){beatN=b;const hit=(x,y,z,v)=>G.sound(b%2?'step':'thud',1.3,v,[x,y,z]);if(on){hit(e.x,e.y,e.z,.6);if(G.mask()&&b%2)G.sound('knock',.2,.25,[e.x,e.y,e.z])}for(const p of G.crew())if(p.st==='dance'&&hypot(p.x-e.x,p.z-e.z)<.8){hit(p.x,p.y,p.z,.55);if(T&&b%4===0)heard('thud',2,.5,G.place(p.x,p.y+.05,p.z),1)}}
    if(on){G.practise('dance',dt*.1);if((din-=dt)<0){din=2;G.noise(e.x,e.z,.55*(1+.15*min(8,mates().filter(p=>p.st==='dance').length)))}
      // Lots of stamping round a fire puts hunters off. One person hopping about hardly does, and a starving animal doesn't care
      if((daunt-=dt)<0){daunt=4;const n=1+mates().filter(p=>p.st==='dance').length+G.band();for(const b of G.nearL()){if(b.dead||b.bad||b.dom!=='land'||b.P.diet!=='meat'||b.mob||b.prey_||!((G.HUMANS[b.id]?.awake[3]||0)>=15)||hypot(b.x-e.x,b.z-e.z)>1)continue;if(random()<.05*(.4+.6*min(8,n))*(1+.1*G.level('dance'))*(G.byFire()?1.6:1)*(maskHere()?1.4:1)*(b.hunger>.9?.25:1)*(b.mine?.5:1)&&G.take(b))G.scare(b)}}}
    if(!T)return;const was=T.t;T.t+=dt;if(T.t<TRIP.see[0]){const M=mates().filter(p=>p.st==='dance'||G.tripping(p)).length;T.others=max(T.others-dt*.05,M);if(on)T.dance+=dt}
    if(was<TRIP.see[0]&&T.t>=TRIP.see[0])settle(e);if(T.t>TRIP.secs){stop();return}
    if((drawT-=dt)<=0){drawT=.05;draw(e)}}

  /* ---------------- drawing it ---------------- */
  // d: a drawing. x, y: where, h: how tall, all in canvas pixels. a: how solid. part: how much of it has been drawn yet
  function put(d,x,y,h,a,c=RED,flip=1,part=1){const L=dabs(d),n=floor(L.length/2*clamp(part)),r=h*.03,q=T.t;if(!(a>.01))return;for(let k=0;k<2;k++){g.fillStyle=k?c:DARK;g.globalAlpha=a*(k?.9:.35);g.beginPath();for(let i=0;i<n;i++){const w=.75+.5*abs(sin(i*12.9+k)),X=x+L[i*2]*h*flip+r*.35*sin(i*7.1+(G.still()?0:q*1.3)),Y=y+L[i*2+1]*h+r*.35*cos(i*5.3+(G.still()?0:q*1.1)),s=r*w*(k?1:1.7);g.moveTo(X+s,Y);g.arc(X,Y,s,0,2*PI)}g.fill()}}
  // the patterns people really see: a grid of dots, zigzags, nested arcs, a spiral. They fade from one to the next, and nothing flashes
  function form(n,W,H,a,t){const R=min(W,H),cx=W/2,cy=H/2;g.globalAlpha=a;g.lineCap='round';g.strokeStyle=g.fillStyle=[YEL,PALE,RED,YEL][n];g.lineWidth=R*.011;g.beginPath();
    if(n===0)for(let i=-9;i<10;i++)for(let j=-9;j<10;j++){const d=hypot(i,j)||1,k=R*.075*(1+.05*d)*(1+.06*sin(t*.5-d*.6)),A=t*.03,x=cx+(i*cos(A)-j*sin(A))*k,y=cy+(i*sin(A)+j*cos(A))*k,s=R*(.004+.0018*d);if(d<2.5)continue;g.moveTo(x+s,y);g.arc(x,y,s,0,2*PI)}
    else if(n===1)for(let r=2;r<8;r++){const q=R*(.1*r+.02*sin(t*.4+r)),Z=36;for(let i=0;i<=Z;i++){const an=-PI*.95+PI*1.9*i/Z+PI/2+.05*sin(t*.3)*r,z=q+(i%2?R*.028:0);g[i?'lineTo':'moveTo'](cx+cos(an)*z,cy+sin(an)*z*.9)}}
    else if(n===2)for(let r=1;r<9;r++)for(const s of[1,-1]){const q=R*(.055*r+.015*sin(t*.45+r*.7)),x=cx+s*R*.62;g.moveTo(x+q,cy);g.ellipse(x,cy,q,q*1.5,0,0,2*PI)}
    else for(let i=16;i<150;i++){const an=i*.19+t*.12,q=R*.0052*i;g[i>16?'lineTo':'moveTo'](cx+cos(an)*q*1.1,cy+sin(an)*q)}
    n?g.stroke():g.fill()}
  function draw(e){const w=innerWidth,h=innerHeight,W=480,H=max(200,Math.round(W*h/w));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const t=T.t,k=strength(t),still=G.still(),q=still?T.seed:t+T.seed,R=min(W,H);cv.style.opacity=1;g.globalAlpha=1;g.clearRect(0,0,W,H);
    // the light goes warm and strange, slowly
    const C=.5+.5*sin(q*.21),tint=g.createRadialGradient(W/2,H/2,R*.15,W/2,H/2,max(W,H)*.75);tint.addColorStop(0,'rgba(230,150,80,0)');tint.addColorStop(1,`rgb(${Math.round(lerp(120,60,C))},${Math.round(lerp(50,40,C))},${Math.round(lerp(40,100,C))})`);g.fillStyle=tint;g.globalAlpha=.62*k;g.fillRect(0,0,W,H);
    const v=T.kind?smooth((t-TRIP.see[0])/4)*smooth((TRIP.see[1]-t)/4):0,span=13,i=floor(t/span),u=t/span-i,f=smooth(u*4);form((T.form+i)%4,W,H,.4*k*(1-.75*v)*f,q);if(f<1)form((T.form+i+3)%4,W,H,.4*k*(1-.75*v)*(1-f),q);
    ECHO.draw(g,W,H,.05,k);
    if(v>0){const n=t-TRIP.see[0];g.fillStyle='#1c110b';g.globalAlpha=.42*v;g.fillRect(0,0,W,H);see(e,W,H,R,v,n)}g.globalAlpha=1}
  function see(e,W,H,R,a,n){const N=TRIP.see[1]-TRIP.see[0],cx=W/2,cy=H*.44;
    if(T.kind==='idea'){// one piece after another, then they come together, and what they make is there instead
      const L=T.v.from.slice(0,4),m=smooth((n-13)/5),z=R*.24,gone=smooth((n-16.5)/2);L.forEach((k,i)=>{const s=n-1.5-i*2.6,x=(i-(L.length-1)/2)*min(R*.3,W/(L.length+.6)),y=R*.03*sin(i*2+(G.still()?0:n*.5));put(pic(k),cx+x*(1-m),cy+y*(1-m),z,a*smooth(s)*(1-gone),[RED,YEL,PALE,RED][i],1,s/2)});
      const b=smooth((n-16)/2.5);if(b>0){g.globalAlpha=a*b*.35;const l=g.createRadialGradient(cx,cy,0,cx,cy,R*.4);l.addColorStop(0,YEL);l.addColorStop(1,'rgba(239,192,106,0)');g.fillStyle=l;g.fillRect(0,0,W,H);put(pic(T.v.k),cx,cy,R*.42*lerp(.8,1,b),a*b,PALE)}}
    else if(T.kind==='place'){// It lies where it really lies: turn towards it and it is in front of you
      const l=G.look(),at=Math.atan2(T.v.x-e.x,T.v.z-e.z),to=Math.atan2(l.x,l.z),d=Math.atan2(sin(to-at),cos(to-at)),x=cx+d/G.fov()*W,s=clamp(x,R*.13,W-R*.13);put(pic(T.v.k),s,cy,R*(x===s?.4:.24),a*smooth(n/3)*(x===s?1:.6),PALE);
      for(let i=0;i<9;i++){const u=(i+1)/10,X=lerp(cx,s,u),Y=lerp(H*.86,cy+R*.2,u),o=(i%2?1:-1)*R*.022*(1.4-u);g.globalAlpha=a*smooth(n-3-i*.8)*.9;g.fillStyle=YEL;g.beginPath();g.ellipse(X+o,Y,R*.012*(1.6-u),R*.024*(1.6-u),0,0,2*PI);g.fill()}}
    else if(T.kind==='brave'){const m=smooth((n-9)/7);put(PIC.man,cx-R*.24,cy+R*.1,R*lerp(.26,.52,m),a*smooth(n/2),YEL);put(PIC.beast,cx+R*lerp(.2,.34,m),cy,R*lerp(.62,.28,m),a*smooth((n-2.5)/3)*(1-.6*smooth((n-18)/6)),RED,m>.45?1:-1)}
    else if(T.kind==='journey'){// the walkers stay in the middle and the way there goes by them, one trouble after another
      const w=min(W*.3,R*.5),Y=H*.62,go=n*.17;for(let i=0;i<60;i++){const x=i*R*.05-(go*w)%(R*.05)-R*.1;g.globalAlpha=a*.6;g.fillStyle=YEL;g.beginPath();g.arc(x,Y+R*.13+R*.012*sin(i*1.7+floor(go*w/(R*.05))*1.7),R*.006,0,2*PI);g.fill()}
      T.v.trials.forEach((k,i)=>{const x=cx+(1.15+i*.95-go)*w,q=1-clamp((abs(x-cx)-W*.32)/(W*.16));put(TRIAL[k],x,Y-R*.19-R*.03*(i%2),R*.27,a*q,RED,k==='beast'?-1:1)});
      const m=smooth((n-16)/7),z=R*lerp(.16,.62,m),x=cx+lerp(W*.36,R*.1,m),up=Y+R*.12-z*.5;put(END[T.v.end],x,up,z,a*smooth((n-2)/4)*lerp(.6,1,m),PALE);if(T.v.sun)put(SUN,x,up-z*.62,R*.17,a*smooth((n-20)/3),YEL);
      for(let i=0;i<T.v.who;i++)put(PIC.man,cx-R*.15-i*R*.085*lerp(1,.6,m),Y+R*.05+R*.012*abs(sin((G.still()?i:n*2.6+i))),R*lerp(.17,.12,m),a,i%2?PALE:YEL)}
    else{const m=smooth(n/(N-4));put(PIC.man,cx,cy+R*.3,R*lerp(.24,.12,m),a*smooth(n/2),PALE);put(PIC.beast,cx+R*.05*(1-m),cy-R*.05,R*lerp(.25,1.05,m),a*smooth((n-2)/4),RED,-1)}}
  return{eat,stop,step,heard,get on(){return T?strength(T.t):0},get deep(){return!!T&&T.t>TRIP.deep[0]&&T.t<TRIP.deep[1]},get now(){return T},
    // 1 for bold, -1 for badly frightened, fading out at the end. From what is kept with the character
    nerve(){const D=G.data(),q=D.nerve;return q&&q[1]>D.t?q[0]*clamp((q[1]-D.t)/60):0}}}
