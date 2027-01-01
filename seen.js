// Whether an animal notices you on foot: how much of you it can really see from where it stands, how well lit you are, where its head is pointing, and what it is busy with.
// Nothing here is shown or explained to the player. life.js asks look() a few times a second, only for animals near enough to matter.
//
// What rests on evidence:
//  An animal only sees what is inside its field of view, and that goes by where its eyes sit. The widths for each kind are in senses.js.
//  Two eyes on the same spot help to pick a still, camouflaged shape out of its background. That is shown in people (Adams and others 2019, PMC6408597).
//    How far it holds for other animals isn't settled: in most birds the overlap seems to be there to guide the beak (PMC5371358).
//  The width of what both eyes see was narrow in the big meat-eating dinosaurs that have been measured, about 20 degrees, much like a crocodile's (Stevens 2006).
//    So a hunter here isn't given a cat's eyes just for being a hunter.
//  Moving things catch the eye anywhere in view, and still ones mostly don't: true of living lizards, frogs and birds.
// The distances, times and shares below are guesses made to fit that.
import {TILE,TILES,HALF} from './land.js?v=1919300000';
const {sin,cos,PI,hypot,min,max,abs,random,floor,ceil,atan2,exp}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+random()*(b-a),wrap=a=>atan2(sin(a),cos(a));
// the parts of a person: how high up (as a share of the height), how far to the side in metres, how much of the whole it is, and how much of a lean it takes
const BODY=[[.93,0,.14,1],[.74,-.2,.14,.6],[.74,.2,.14,.6],[.5,-.14,.14,.25],[.5,.14,.14,.25],[.22,-.11,.15,0],[.22,.11,.15,0]];
// plants you can hide in: from how high to how high, how wide (all as a share of the plant's size), and how thick
const LEAFY={fern:[0,.68,.6,.8],horsetail:[0,.95,.2,1],cycad:[.12,.85,.5,1],conifer:[.3,1,.26,1.2],treefern:[.72,1.05,.38,.8]};
const BUSY={eat:.65,feed:.6,drink:.6,dig:.55,wallow:.5,groom:.6,rub:.6,sniff:.8,hunker:.7},ALERT={look:1.15,study:1.2,display:1.2,stalk:1.2};
// how much of its sight an animal loses in the dark, by when it is up and about. 1 would mean it needs full light
const DIM={day:.65,both:.32,night:.065};

export function seen(G){
  const {ht,hw,SENSES,HUMANS}=G,me=()=>G.me();
  /* ---------------- leaves ----------------
     The plants of each tile are sorted into small squares the first time anything looks through that tile */
  const C=8,CW=TILE/C,index=new WeakMap;
  function sorted(t){let I=index.get(t);if(I)return I;I=Array.from({length:C*C},()=>null);const x0=t.a*TILE-HALF,z0=t.b*TILE-HALF;for(const k in LEAFY)for(const[x,y,z,s,a]of t.plants[k]||[]){const[lo,hi,r,o]=LEAFY[k],i=clamp(floor((x-x0)/CW),0,C-1),j=clamp(floor((z-z0)/CW),0,C-1);(I[j*C+i]??=[]).push({x,z,lo:y+lo*s,hi:y+hi*s,r:r*s,o,s,k,a})}index.set(t,I);return I}
  function square(i,j){const a=floor(i/C),b=floor(j/C),g=G.GR,A=a-g.A,B=b-g.B;if(A<0||B<0||A>=TILES||B>=TILES)return null;const t=g.held[B*TILES+A];return t?sorted(t)[(j-b*C)*C+i-a*C]:null}
  const burnt=p=>(p.k==='fern'||p.k==='horsetail')&&G.char(p.x,p.z)>.25+.5*(p.a*13%1);
  function plantsBy(x,z,r,f){const i0=floor((x-r+HALF)/CW),i1=floor((x+r+HALF)/CW),j0=floor((z-r+HALF)/CW),j1=floor((z+r+HALF)/CW);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const L=square(i,j);if(L)for(const p of L)if(!burnt(p))f(p)}}
  // 0 in the open to 1 deep in the undergrowth
  function cover(x,z){let c=0;plantsBy(x,z,.05,p=>{if(p.lo-ht(p.x,p.z)>.06)return;const d=hypot(p.x-x,p.z-z);if(d<p.r+.03)c+=.4*p.o*min(1,p.s/.03)*(1-d/(p.r+.03)*.6)});return clamp(c)}
  // how much of the sky the trees close by take away
  function shade(x,z){let s=0;for(const o of G.near(x,z))if(o.h>.1&&o.t){const d=hypot(o.x-x,o.z-z),r=.3*o.h;if(d<r)s=max(s,1-.6*d/r)}return clamp(max(.75*s,.55*G.woodAt(x,z)))}

  /* ---------------- light ----------------
     1 is open sunlight, about .2 a moonlit night, 0 pitch dark. dark holds extra things that shut out the light, such as caves: each is (x,z) => 0 to 1 */
  const dark=[];
  // extra walls the ground heights don't know about, such as those of caves: each is (x,z of the animal, x,z of you) => true if one is in the way
  const walls=[];
  function light(x,z){const n=G.night(),sky=lerp(1-.3*G.cloud()-.15*G.rain(),lerp(.1,.26,G.moon())*(1-.45*G.cloud()),n);let L=sky*(1-.5*shade(x,z));for(const f of dark)L*=1-clamp(f(x,z));
    let F=0;for(const f of G.fires())if(f.fuel>0){const d=hypot(f.x-x,f.z-z);if(d<.36)F=max(F,(1-d/.36)**1.3)}const w=G.blaze(x,z);if(w<.5)F=max(F,1-w/.5);const t=G.torch();if(t>.02)F=max(F,.55+.35*min(1,t));
    return clamp(max(L,F*.95),.004)}

  /* ---------------- how much of you shows ---------------- */
  // from the eye of b to each part of you: ground in the way hides it, so do trunks, rocks and walls, and leaves hide some of it. Gives 0 to 1
  function shows(b,e){const hd=b.hw!==undefined&&b.dom==='land'?b.hw:b.yaw,k=b.size*.35,ex=b.x+cos(hd)*k,ez=b.z-sin(hd)*k,ey=b.y+max(.01,k),dx=e.x-ex,dz=e.z-ez,d=hypot(dx,dz);for(const f of walls)if(f(b.x,b.z,e.x,e.z))return 0;if(d<.02)return 1;
    const px=-dz/d,pz=dx/d,tall=(e.eh||.0736)+.005,foot=e.y,ln=clamp(e.lean||0,-.6,.6)*M,rx=cos(e.yaw)*ln,rz=-sin(e.yaw)*ln;const n=clamp(ceil(d/.05),2,14);
    // the ground: the lowest thing at your end of the line that still clears every rise in between
    let low=-9;for(let i=1;i<n;i++){const t=i/n;low=max(low,ey+(ht(ex+dx*t,ez+dz*t)-ey)/t)}
    // what stands near the line
    const hard=[],soft=[],had=new Set,m=ceil(d/.06);for(let i=0;i<=m;i++){const t=i/m,x=ex+dx*t,z=ez+dz*t;for(const o of G.near(x,z)){if(had.has(o))continue;had.add(o);const q=(o.x-ex)*dx/d+(o.z-ez)*dz/d,s=(o.x-ex)*px+(o.z-ez)*pz;if(q>.01+b.size*.2&&q<d+.004&&abs(s)<o.r+.045)hard.push([q/d,s,o.r,o.y+o.h])}
      plantsBy(x,z,.03,p=>{if(had.has(p))return;had.add(p);const q=(p.x-ex)*dx/d+(p.z-ez)*dz/d,s=(p.x-ex)*px+(p.z-ez)*pz;if(q>.02+b.size*.25&&q<d+p.r&&abs(s)<p.r+.045)soft.push([q/d,s,p.r,p.lo,p.hi,p.o,q>d-p.r])})}
    let sum=0;for(const[h,side,w,l]of BODY){const y=foot+tall*h;if(y<low)continue;const s0=side*M+(rx*px+rz*pz)*l;let see=1;
      for(const[t,s,r,top]of hard){if(abs(s-s0*t)<r&&ey+(y-ey)*t<top){see=0;break}}if(!see)continue;
      for(const[t,s,r,lo,hi,o,round]of soft){const Y=ey+(y-ey)*min(1,t),c=abs(s-s0*min(1,t));if(c<r&&Y>lo&&Y<hi)see*=exp(-o*1.5*(1-(c/r)**2)*(round?.75:1))}
      sum+=w*see}
    return sum}

  /* ---------------- noticing ---------------- */
  const FULL={ov:20,all:300};
  // where its head points, and whether you are inside what it can see. 0 not at all, 1 out to the side, 2 where both eyes meet
  function facing(b,x,z){const f=SENSES[b.id]?.field||FULL;if(b.P.swim||b.dom==='air'||b.dom==='tree')return 1;const a=abs(wrap(atan2(-(z-b.z),x-b.x)-(b.hw??b.yaw)))*180/PI;return a<f.ov/2+4?2:a<f.all/2?1:0}
  // how far off it could make you out, in the state you and it are in now. R0 is how near you may come before a wide-awake one in the open takes you seriously
  function reach(b,e,R0){const s=SENSES[b.id],f=s.field||FULL,at=facing(b,e.x,e.z);if(!at||b.pose==='sleep')return 0;const stereo=at===2?clamp(f.ov/60):0,still=e.v<.006,creep=e.v<.03;if(still&&s.see<.4&&e.st!=='loud')return R0*.12;
    const show=shows(b,e);if(show<.02)return 0;const flame=G.torch(),L=e.lit??1,low=e.st==='sneak';
    let D=R0*(.4+.7*s.see)*show**(.5-.2*stereo)*L**(DIM[s.active]??.4);
    D*=e.v>.08?1.35:still?.56+.3*stereo:creep?.8:1;
    // among leaves your outline is broken up, most of all if you keep still. That is what two eyes on one spot see through
    D*=1-(still?.42:.15)*(e.cov||0)*(1-.8*stereo);
    D*=(e.poise??1)*(1-.35*G.rain())*(1-.3*G.haze());if(flame>.02)D*=1+.9*G.night()*min(1,flame);
    D*=(b.prey_||b.chaser||b.q[0]?.hunt?.6:BUSY[b.pose]??ALERT[b.pose]??1)*((b.sus||0)>.35?1.2:1);return D}
  function heard(b,e,R0){const s=SENSES[b.id],loud=e.din>G.now()?1.7:0,v=e.v>.08?2:e.v>.03?.75:e.v>.01?.24:0;return R0*min(2.1,s.hear*max(loud,v*(e.noise??1)))*(1-.5*G.rain())*(b.pose==='sleep'?.55:1)}
  // turn its head towards something, and if it isn't doing much, stop and look that way
  const turnTo=(b,p,t,txt)=>{b.gaze=p;b.gazeT=G.now()+t;const q=b.q[0];if(b.dom!=='land'||b.pose==='sleep'||b.with||b.trail||b.mine||b.prey_||b.chaser||b.met||q?.cur||q?.hunt||q?.fd||q?.run>1.05||q?.hot||G.now()<(b.turnT||0)||!G.mine(b))return;b.turnT=G.now()+rnd(4,8);if(q?.pose==='look'&&q.ear){q.face=p;q.t=max(q.t,t);return}b.q.unshift({pose:'look',t:t+rnd(.4,1.2),txt,face:p,ear:1})};
  // it doesn't hear exactly where: poor ears and distance make it look the wrong way
  function guess(b,x,z,far){const s=SENSES[b.id],d=hypot(x-b.x,z-b.z),a=atan2(z-b.z,x-b.x)+rnd(-1,1)*(.1+1.1*(1-s.hear)*(.35+far)),r=d*rnd(.7,1.35);const X=b.x+cos(a)*r,Z=b.z+sin(a)*r;return[X,ht(X,Z)+.05,Z]}

  // called for one animal that hasn't noticed you. dt: how long since this was last asked. R0: see reach(). True once it knows
  function look(b,d,R0,dt){const e=me(),now=G.now();b.lkA=(b.lkA||0)+dt;if(b.lkA<.23)return false;const t=min(.6,b.lkA);b.lkA=0;
    // what it half thinks it saw fades
    const gap=min(60,now-(b.susT??now));b.susT=now;let s=max(0,(b.sus||0)-gap*.09);if(d>R0*2.4){b.sus=s;return false}
    if(d<max(.006,R0*.05)&&b.pose!=='sleep'){b.sus=0;return true}
    let up=0,top=0;const Dh=heard(b,e,R0)/max(d,.004);
    if(Dh>1){up+=.5+1.1*(Dh-1);top=Dh>2.2||SENSES[b.id].see<.4&&Dh>1.3?1.1:.78;if(now>(b.earT||0)&&random()<1-.8*(b.dull||0)){b.earT=now+rnd(.8,1.8);turnTo(b,guess(b,e.x,e.z,1/Dh),rnd(1.2,2.4),'Listening')}}
    const Ds=reach(b,e,R0)/max(d,.004);if(Ds>1){up+=.7+1.8*(Ds-1);top=1.1}
    else if(Ds>.72){up+=.45*(Ds-.6);top=max(top,.6)}
    if(up)s=max(s,min(top,s+up*t*rnd(.6,1.4)));
    if(s>=1){b.sus=.5;b.dull=0;return true}
    // a glimpse: it looks harder at where it thought that was
    if(s>.35&&Ds>.72&&now>(b.gazeT||0)){const k=.12*d;turnTo(b,[e.x+rnd(-k,k),e.y+.05,e.z+rnd(-k,k)],rnd(1.4,2.8),'Staring at something')}
    b.sus=s;return false}

  /* ---------------- noises ----------------
     Anything that knocks, snaps or splashes, whoever made it. r: how far off a sharp-eared animal hears it. The same noise over and over with nothing coming of it is ignored in the end */
  function noise(x,z,r){const now=G.now();for(const b of G.nearL()){if(b.dead||b.bad||b.P.fishy||b.mine||b.prey_||b.chaser||b.met||!HUMANS[b.id])continue;const s=SENSES[b.id];if(!s)continue;const d=hypot(b.x-x,b.z-z),q=r*(.25+.75*s.hear)*(1-.45*G.rain())*(b.pose==='sleep'?.35:1);if(d>q||d<b.size*.1)continue;
      b.dull=max(0,(b.dull||0)-(now-(b.dullT??now))/150);b.dullT=now;const care=1-.85*b.dull;b.dull=min(1,b.dull+.2);if(random()>care)continue;
      // it takes a moment to turn round, and until then it goes on as it was
      b.sus=min(.7,(b.sus||0)+.16*care);b.susT=now;b.earT=now+2.5;b.turnT=0;turnTo(b,guess(b,x,z,d/q),rnd(1.8,3.4),'Heard something')}}

  // out of sight behind something, as a hunter that is after you sees it
  const hides=b=>{const now=G.now();if(now>(b.vwT||0)){b.vwT=now+.24;b.vw=shows(b,me())}return b.vw<.09};
  return{cover,shade,light,dark,walls,shows,facing,reach,heard,look,noise,hides}}
