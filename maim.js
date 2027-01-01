// Injuries that don't go away: a mangled arm or leg, a limb that has had to come off, a ruined neck, and a broken one.
// Rules and numbers first, with nothing drawn, so that tools/test-maim.mjs can run them alone. Then maims(), which camp.js calls once: what you can do about any of it, for yourself or for a friend.
// Nobody is told how it works. You see what has happened to you, and find out what helps. Times are in play seconds: a day is about 288.
//
// What is real: people did this very early. Somebody on Borneo had a lower leg taken off about 31,000 years ago and lived for years afterwards (Maloney and others, Nature 2022),
// which took stone tools, a way to stop the bleeding, and somebody nursing them for a long time. Healed stumps are the ones we find. How many died of it nobody knows.
// Guesses: every number, how these animals would take hold of a person, and that one can be shouted off what it has in its jaws. People have shouted big cats and bears off a friend.
import {knack} from './rules.js?v=1918300000';
import {nibbled} from './water.js?v=1918300000';
const {min,max,random,hypot,sin}=Math,DAY=288,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v));

export const LIMB=['armL','armR','legL','legR'],WORD={armL:'left arm',armR:'right arm',legL:'left leg',legR:'right leg'};
// How far gone a limb is: 1 mangled, still on you but no use. 2 off, and an open wound. 3 off, and healed over
/* In the jaws of something big. where: what it has you by, out of 1. kill: the chance that this is the end of you if it is left to finish shaking you. broken: if you live, the chance that a neck is broken and not just torn
   off: the chance that an arm or leg comes away there and then. hp: what you have left if you live. A friend who makes it let go sooner saves you a share of the risk */
export const JAWS={neck:.5,arm:.25,kill:{neck:.72,arm:.2,leg:.25},broken:.65,off:.35,hp:.38,stands:[4,7],leaves:[.25,.35]};
// t: how much of the shaking you had, 0 to 1. bone: how strong your bones are. luck gives numbers from 0 to 1
export function fate(t,bone=1,luck=random){const a=luck(),where=a<JAWS.neck?'neck':a<JAWS.neck+JAWS.arm?'arm':'leg',k=clamp((t-.12)/.88,.08,1);
  const kill=luck()<JAWS.kill[where]*k/bone,bad=luck(),side=luck()<.5?'L':'R';return{where,kill,neck:where==='neck'?bad<JAWS.broken*k/bone?2:1:0,limb:where==='neck'?'':where+side,off:where!=='neck'&&bad<JAWS.off*k}}
// An ordinary bite from something big can ruin a limb as well. k: how much of your life it took. from: the least that can do it
export const MANGLE={from:.3,odds:.8,less:.2,dirt:.8},mangles=(k,bone=1)=>k<MANGLE.from?0:(k-MANGLE.less)*MANGLE.odds/bone;

/* Keeping a mangled limb. If the wound closes, some use may come back, slowly and never all of it: real ones do mend stiff and weak. How much is settled as it closes, and nothing says so.
   some: from how far back it is any use. well, poor: how far it can get if the wound stayed clean, and if it went bad. span: how long that takes, fed and watered; using it speeds it up, as moving a mended limb does */
export const BACK={some:.4,well:[.5,.8],poor:[0,.6],span:7*DAY,moving:1.6};
export const promise=(well,luck=random)=>{const[a,b]=well?BACK.well:BACK.poor;return a+(b-a)*luck()},works=o=>o?.s===1&&o.u>=BACK.some;
export function backStep(o,dt,b,moving){const was=works(o);o.u=min(o.cap,(o.u||0)+dt/BACK.span*(.3+.7*min(b.fed,b.watered))*(moving?BACK.moving:1));return!was&&works(o)}
/* Getting used to it. People do, very well. Each comes only from doing it: leg from getting about on what you have left, arm from working with what you have left. Days on the move to get most of the way there, and how much each piece of work teaches */
export const COPE={leg:2.5*DAY,arm:.03,crutch:[.5,.85],peg:[.7,.95],weak:[.5,.35,.12],stick:.1,hands:[[1.5,1.35],[1,1.9],[0,2.6]],most:.65};
// how fast you go. lost: legs that are no use, one at most. pegs: wooden legs. weak: how far back each half useful leg is. stick: something to lean on. way: how used to it you are, 0 to 1
export const pace=(lost,pegs,weak,stick,way)=>{const on=(a,b)=>a+(b-a)*way,lean=stick&&!lost?COPE.stick:0;return(lost?on(...COPE.crutch):1)*(pegs?min(.97,on(...COPE.peg)+lean)**pegs:1)*weak.reduce((m,u)=>m*min(.95,COPE.weak[0]+COPE.weak[1]*u+COPE.weak[2]*way+lean),1)};
// how much longer work takes with fewer than two good hands. A half useful one counts as half
export const fumbling=(hands,way)=>hands>=2?1:1+(COPE.hands.find(h=>hands>=h[0])[1]-1)*(1-COPE.most*way);

/* Taking a limb off. at: how good a Healer you must be to dare. fibre: for the cord round it. hp: how much it takes out of you, and how much more in unpractised hands, and on yourself.
   table: the chance of dying of it there and then, falling with practice, and how much is added when you do it to yourself */
export const SURGERY={at:6,fibre:3,secs:16,hp:[.25,.25,.12],table:[.52,.2],bleed:.4};
export const cutting=(l,self)=>{const k=knack(l);return{hp:SURGERY.hp[0]+SURGERY.hp[1]*(1-k)+(self?SURGERY.hp[2]:0),table:SURGERY.table[0]*(1-k)**2+(self?SURGERY.table[1]:0),bleed:SURGERY.bleed*(1-.6*k)}};
/* The days after. heal: how long until it has closed. fresh: how long a dressing does any good. bad, open: how often in a day it goes bad or bleeds again with nobody looking after it. A fresh, clean, well tied dressing prevents nearly all of that.
   sick: how long until an infection is at its worst. harm: what it takes from you a second by then. clot: how slowly a stump stops bleeding by itself */
export const STUMP={heal:4*DAY,fresh:.5*DAY,bad:4,open:.8,sick:.7*DAY,mend:1.1*DAY,harm:.006,clot:75,fibre:2};
export const raw=(g=.4)=>({s:2,heal:0,fresh:.35,good:.3,q:0,b:g});
// how good a dressing is. l: healing skill. self: you did your own. clean: the water had been boiled
export const dressing=(l,self,clean)=>(self?.56+.2*knack(l):.72+.28*knack(l*2.5))*(clean?1:.5);
export function dress(o,good,clean,luck=random){o.fresh=1;o.good=good;o.b*=.15;if(!clean&&!o.q&&luck()<.25)o.q=.06}
// cutting away what has gone bad
export const debride=(o,l)=>{if(o.q>.05)o.q=max(.05,o.q-.12-.5*knack(l))};
/* Resin from a conifer, smeared on a wound. Resin salves on wounds have been tested in modern trials and do help, conifers were already making resin (Late Triassic amber is known), and it is the only remedy here with that much behind it.
   That theirs worked as well as spruce resin does now is a guess, and so is how much it helps. clean: what it leaves of the chance that a cut goes bad. keeps: the same for a stump. fights: against what has already gone bad */
export const RESIN={clean:.45,keeps:.5,fights:.3,lasts:1.2*DAY};
// One moment of it. b: fed, watered and resting, 0 to 1. Gives what has just happened: 'open' it is bleeding again, 'bad' it has gone bad, 'healed', or nothing
export function stumpStep(o,dt,b,luck=random){o.fresh=max(0,o.fresh-dt/STUMP.fresh);o.r=max(0,(o.r||0)-dt/RESIN.lasts);const safe=clamp(o.good*min(1,o.fresh*2.5)),young=1-.7*o.heal;let was='';o.b=o.b>.02?o.b*Math.exp(-dt/STUMP.clot):0;
  if(nibbled(o,dt)){}else if(o.q>0){const f=.3*b.fed+.25*b.watered+.3*b.resting+.55*safe+RESIN.fights*(o.r||0);o.q=min(1,o.q+(f<1?(1-f)*dt/STUMP.sick:-(f-1)*dt/STUMP.mend*2.5));if(o.q<=0)o.q=0}
  else{o.heal+=dt/STUMP.heal*(.45+.55*safe)*(.6+.4*min(b.fed,b.watered));if(luck()<STUMP.bad*(1-.88*safe)*(1-(1-RESIN.keeps)*(o.r>0?1:0))*young*dt/DAY){o.q=.06;was='bad'}}
  if(!was&&!(o.b>.1)&&luck()<STUMP.open*(1-.9*safe)*(1.4-.8*b.resting)*young*dt/DAY){o.b=.4;was='open'}
  if(o.heal>=1&&!o.q){o.s=3;o.b=0;return'healed'}return was}

// What friends' phones need to know, as one number: each limb, the neck, a limb held out to be taken off, whether you're bleeding, on a crutch, on a wooden leg, or have something that wants dressing, has gone bad, or any wound at all
export const code=(L,neck,hold,f)=>LIMB.reduce((s,k,i)=>s|(L[k]?.s||0)<<i*2,0)|neck<<8|(hold?LIMB.indexOf(hold)+1:0)<<10|(f.bleeds?1:0)<<13|(f.crutch?1:0)<<14|(L.legL?.peg?1:0)<<15|(L.legR?.peg?1:0)<<16|(f.sore?1:0)<<17|(f.bad?1:0)<<18|(f.hurt?1:0)<<19;
export function told(c){if(!Number.isInteger(c)||c<0||c>=1<<20)return null;const L={};LIMB.forEach((k,i)=>{const s=c>>i*2&3;if(s)L[k]=s});const h=c>>10&7;return{L,neck:min(2,c>>8&3),hold:h>0&&h<5&&L[LIMB[h-1]]===1?LIMB[h-1]:'',bleeds:!!(c>>13&1),crutch:!!(c>>14&1),peg:{legL:!!(c>>15&1),legR:!!(c>>16&1)},sore:!!(c>>17&1),bad:!!(c>>18&1),hurt:!!(c>>19&1)}}
// a save can hold anything
export function sound(L){const R={};if(L&&typeof L==='object')for(const k of LIMB){const o=L[k];if(!o||![1,2,3].includes(o.s))continue;const n=(v,d=0)=>v>=0&&v<=1?v:d;R[k]={s:o.s,...(o.s===2?{heal:n(o.heal),fresh:n(o.fresh),good:n(o.good),q:n(o.q),b:n(o.b),r:n(o.r)}:{}),...(o.peg&&k[0]==='l'&&o.s===3?{peg:1}:{}),...(o.s===1&&o.cap>=0&&o.cap<=1?{cap:o.cap,u:min(o.cap,n(o.u))}:{})}}return R}
export const ways=w=>({leg:clamp(+w?.leg||0),arm:clamp(+w?.arm||0)});

/* ---------------- in the world ----------------
   data(): what is saved with the character: limb, neck, crutch (1, or 2 for only a stick to lean on), ways, fate. act, use, practise, cut and so on are camp.js's own */
export function maims(G){
  const D=()=>G.data(),lv=()=>G.skilled('mend'),st=k=>D().limb[k]?.s||0,good=k=>!st(k),hurts=G.hurts;let hold='',holdT=0,tow=null,towed=null,sure=0,sureOff='',sureT=0,sent=-1,sentT=0;
  const paralysed=()=>D().neck>1,part=k=>works(D().limb[k]),hands=()=>paralysed()?0:['armL','armR'].reduce((s,k)=>s+(good(k)?1:part(k)?.5:0),0),weak=()=>['legL','legR'].filter(part),lost=()=>['legL','legR'].filter(k=>st(k)&&!D().limb[k].peg&&!part(k)).length,pegs=()=>['legL','legR'].filter(k=>D().limb[k]?.peg).length;
  const grounded=()=>paralysed()||lost()>1||lost()===1&&!(D().crutch===1&&hands()),lame=()=>lost()+pegs()+weak().length>0||!!tow,stride=(leg=k=>k)=>(grounded()?1:leg(pace(lost(),pegs(),weak().map(k=>D().limb[k].u),D().crutch&&hands(),D().ways.leg)))*(tow?.42:1)*(D().neck===1?.85:1);
  const open_=()=>LIMB.filter(k=>st(k)===2),bad=()=>open_().reduce((m,k)=>max(m,D().limb[k].q),0);
  function lose(k){const d=D();d.limb[k]=raw();d.cuts=d.cuts.filter(c=>c.l!==k);if(d.crutch&&!hands())d.crutch=0;if(!hands())d.held='';if(k[0]==='l')d.leg=d.splint=d.set=d.sprain=0;hold='';G.touch()}
  function mangle(k){if(st(k))return false;const d=D();d.limb[k]={s:1};G.cut(1,MANGLE.dirt,'bite',k);if(!hands())d.held='';G.touch();return true}
  // a bite that didn't kill you
  function bite(k,how){if(how!=='bite'||random()>=mangles(k,D().bone||1))return;const L=LIMB.filter(good);if(!L.length)return;const q=L[Math.floor(random()*L.length)];if(mangle(q))G.tell('It has torn your '+WORD[q]+' open. You can’t move it.',6000)}
  // it has hold of you, and this is written down there and then: putting the phone away doesn't get you out of it
  function seize(){D().fate=1;G.save()}
  // it lets go. t: how much of the shaking you had
  function release(t){const d=D(),e=G.me(),f=fate(t,d.bone||1);d.fate=0;if(f.kill){G.save();return{kill:1}}e.hp=JAWS.hp;let say;
    if(f.neck){d.neck=max(d.neck,f.neck);G.cut(.7,.6,'bite');if(paralysed()){d.held='';d.crutch=0;say='You can hear yourself breathing. You can’t feel your legs, and your arms won’t lift.'}else say='Something in your neck has torn. Your head won’t stay up.'}
    else{const o=st(f.limb);if(f.off&&o<2||o===1){lose(f.limb);say='Your '+WORD[f.limb]+' is gone.'}else if(!o){mangle(f.limb);say='Your '+WORD[f.limb]+' is torn open. It won’t move.'}else{G.cut(1,.7,'bite');say='You’re alive.'}}
    G.touch();G.save();return{say}}
  // a cut on a mangled limb has closed. well: it never went bad
  function closed(k,well){if(st(k)!==1)return;const o=D().limb[k];o.cap=promise(well);o.u=0;G.tell('Your '+WORD[k]+' has healed over, but it won’t move.',6000);G.touch()}
  // working with the hands you have: how much longer it takes, and you learn from it
  function fumble(){const h=hands(),w=D().ways,k=fumbling(h,w.arm);if(h<2)w.arm+=(1-w.arm)*COPE.arm;return k}

  /* ---------------- each moment on foot ---------------- */
  function step(dt,e,b){const d=D();if(d.fate&&!e.held){const r=release(1);if(r.kill)return G.die('Killed in its jaws','');G.tell(r.say,7000)}
    for(const k of open_()){const o=d.limb[k],w=stumpStep(o,dt,b);G.dirty();if(w==='open')G.tell('It’s bleeding again.',5000);else if(w==='healed'){G.tell('The skin has closed over where your '+WORD[k]+' was.',6000);G.healed(o);G.touch();G.save()}
      e.hp-=hurts(dt*(o.b*G.bleed*(e.lie?.7:1)+(o.q>=1?STUMP.harm:0)));if(e.hp<=0)return G.die(o.b>.1?'Bled to death':'Died of a wound',o.b>.1?'':'It had gone bad.')}
    const about=e.v>.01&&!e.lie;for(const k of LIMB){const o=d.limb[k];if(o?.s!==1||d.cuts.some(c=>c.l===k))continue;o.cap??=promise(0);if(o.u>=o.cap)continue;G.dirty();if(backStep(o,dt,b,about)){G.tell(k[0]==='l'?'Your '+WORD[k]+' will take a little of your weight again.':'You can close your '+(k==='armL'?'left':'right')+' hand again. There isn’t much strength in it.',6000);G.touch();G.save()}}
    if(about&&!grounded()&&lost()+pegs()+weak().length)d.ways.leg+=(1-d.ways.leg)*dt/COPE.leg;
    if(hold&&(e.v>.02||(holdT-=dt)<0||st(hold)!==1))hold='';if(sure&&(sure-=dt)<0)sure=0;if(sureOff&&(sureT-=dt)<0)sureOff='';
    if(tow){const p=G.crew().find(p=>p.n===tow.n);if(!p||!down(p)||hypot(p.x-e.x,p.z-e.z)>3.5*M||grounded()||G.crawling()||e.red>.9)tow=null;else if((tow.t-=dt)<0){tow.t=.4;G.send('aid',p.n,'tow',1)}}
    tellAll(dt)}
  function tellAll(dt){const d=D(),c=code(d.limb,d.neck,hold,{crutch:d.crutch,bleeds:open_().some(k=>d.limb[k].b>.1),sore:G.open()||open_().some(k=>d.limb[k].fresh<.5),bad:bad()>0,hurt:d.cuts.length>0||open_().length>0});if(c!==sent||(sentT+=dt)>6){sent=c;sentT=0;G.send('maim',c)}}

  /* ---------------- things to do about it ----------------
     nh: can be done by somebody with no use of their hands */
  const F=()=>D().bag.fibre||0,water=()=>{const o=D().bag.bowl?D().bowl:null;return o?.w>.2&&!o.br&&o.h<.45?o:null},down=p=>['crawl','limp','lame'].includes(p.st),by=r=>{const e=G.me();return G.crew().filter(p=>hypot(p.x-e.x,p.z-e.z)<r*M).sort((p,q)=>hypot(p.x-e.x,p.z-e.z)-hypot(q.x-e.x,q.z-e.z))};
  const near=n=>by(2.6).find(p=>p.n===n),slow=()=>12/(1+lv()/20);
  function scoop(){const o=water();if(!o)return null;o.w=max(0,o.w-.4);return o}
  function own(){const d=D(),L=[],e=G.me();if(!e)return L;
    if(paralysed()||lost()>1||!hands()){if(sure)L.push({n:'Yes, start again',nh:1,w:'*',f:()=>G.die('Their story ends here','')},{n:'Not yet',nh:1,w:'*',f:()=>{sure=0}});else L.push({n:'Start again as somebody new',nh:1,w:'-',f:()=>{sure=12}})}
    if(!hands())return L;
    for(const k of open_()){const o=d.limb[k];if(o.b>.1&&F())L.push({n:'Press on it and bind it',w:'*',first:3,auto:1,down:1,f:()=>G.act('Holding it shut',4,'whittle:press:fibre>bind:fibre',()=>{if(!F())return;G.use('fibre');o.b=0;G.practise('mend',2);G.touch()})});
      if(o.fresh<.5&&F()>=STUMP.fibre&&water())L.push({n:'Clean it and bind it afresh',w:'*',first:2,auto:G.clean(water()),down:1,f:()=>G.act('Cleaning it',slow()*1.3,'mud:wash>bind:fibre',()=>{if(F()<STUMP.fibre)return;const q=scoop();if(!q)return;G.use('fibre',STUMP.fibre);dress(o,dressing(lv(),1,G.clean(q)),G.clean(q));G.practise('mend',4);G.touch()})});
      if(o.q>.05&&d.bag.knife&&lv()>=SURGERY.at)L.push({n:'Cut away what’s gone bad',w:'knife',first:o.q>.3?2:0,auto:o.q>.3&&e.hp>.5,down:1,f:()=>G.act('Cutting it back',slow(),'cut:cut:knife',()=>{debride(o,lv()*.6);e.hp-=hurts(.1);e.red=1;G.practise('mend',5);if(e.hp<=0)G.die('Died under the knife','');G.touch()})});}
    for(const k of LIMB)if(st(k)===1&&!part(k)&&hands()){const c=d.cuts.find(c=>c.l===k);if(by(3).length&&hold!==k)L.push({n:'Hold out your '+WORD[k]+' to be taken off',w:c?.q>0?'*':'-',f:()=>{hold=k;holdT=60}});
      if(c?.q>0&&d.bag.knife&&F()>=SURGERY.fibre&&lv()>=SURGERY.at){const off=()=>G.act('Cutting',SURGERY.secs*1.4,'cut:cut:knife>bind:fibre',()=>{if(F()<SURGERY.fibre||st(k)!==1)return;G.use('fibre',SURGERY.fibre);taken(k,lv(),1);G.practise('mend',12)});if(sureOff===k)L.push({n:'Yes, take your '+WORD[k]+' off',w:'knife',first:2,f:()=>{sureOff='';off()}},{n:'No, leave it',w:'*',first:2,f:()=>{sureOff=''}});else L.push({n:'Take your '+WORD[k]+' off',w:'knife',f:()=>{sureOff=k;sureT=12;G.tell('It could kill you, and it can’t be undone.',6000)}})}}
    const two=()=>{const K=G.kit?.()||D().bag;return K.stick>=2&&K.fibre>=2};if(lost()===1&&d.crutch!==1&&two())L.push({n:'Tie yourself a crutch',w:'*',first:2,auto:1,down:1,f:()=>G.act('Tying a crutch',8,'whittle:tie:fibre:stick',()=>{if(!two())return;G.use('stick',2);G.use('fibre',2);D().crutch=1;G.touch()})});
    if(!lost()&&!d.crutch&&pegs()+weak().length&&d.bag.stick)L.push({n:'Cut a stick to lean on',w:'stick',auto:1,f:()=>G.act('Trimming a stick',5,'whittle:whittle:knife:stick',()=>{if(!D().bag.stick||D().crutch)return;G.use('stick');D().crutch=2;G.touch()})});
    for(const k of['legL','legR'])if(st(k)===3&&!d.limb[k].peg&&d.bag.log&&d.bag.knife&&F()>=3){L.push({n:'Carve a wooden leg',w:'log',f:()=>G.act('Carving a leg',22,'whittle:whittle:knife:log>whittle:knife:split>tie:fibre:split',()=>{if(!D().bag.log||F()<3)return;G.use('log');G.use('fibre',3);D().limb[k].peg=1;G.touch();G.save()})});break}
    return L}
  function others(){const d=D(),L=[];if(hands()<1||G.crawling())return L;if(tow){const p=G.crew().find(p=>p.n===tow.n);L.push({n:'Let go of '+(p?.name||'them'),go:1,w:'*',f:()=>{if(tow)G.send('aid',tow.n,'tow',0);tow=null}})}
    for(const p of by(1.9).slice(0,2)){const m=p.maim,to=(...a)=>G.send('aid',p.n,...a),N=p.name;if(!tow&&down(p)&&(p.st!=='lame'||m?.neck>1))L.push({n:'Drag '+N,w:'*',f:()=>{tow={n:p.n,t:0}}});if(!m)continue;
      if(m.bleeds&&F())L.push({n:'Press on '+N+'’s wound and bind it',w:'*',first:3,auto:1,f:()=>G.act('Holding it shut',3,'whittle:press:fibre>bind:fibre',()=>{if(!near(p.n)||!F())return;G.use('fibre');to('press',1);G.practise('mend',4)})});
      if(m.sore&&F()>=STUMP.fibre&&water())L.push({n:'Clean and bind '+N+'’s wound',w:'*',f:()=>G.act('Cleaning it',slow(),'mud:wash>bind:fibre',()=>{if(!near(p.n)||F()<STUMP.fibre)return;const q=scoop();if(!q)return;G.use('fibre',STUMP.fibre);to('dress',r3(dressing(lv(),0,G.clean(q))),r3(q.g),q.salt?1:0);G.practise('mend',8)})});
      if(m.bad&&d.bag.knife&&lv()>=SURGERY.at)L.push({n:'Cut away what’s gone bad on '+N,w:'knife',f:()=>G.act('Cutting it back',slow(),'cut:cut:knife',()=>{if(!near(p.n))return;to('back',r3(lv()));G.practise('mend',8)})});
      if(m.hold&&d.bag.knife&&F()>=SURGERY.fibre&&lv()>=SURGERY.at)L.push({n:'Take '+N+'’s '+WORD[m.hold]+' off',w:'knife',f:()=>G.act('Cutting',SURGERY.secs,'cut:cut:knife>bind:fibre',()=>{const q=near(p.n);if(!q?.maim?.hold||F()<SURGERY.fibre)return;G.use('fibre',SURGERY.fibre);to('off',r3(lv()),LIMB.indexOf(q.maim.hold));G.practise('mend',20)})});
      if(m.neck>1){const o=water();if(o)L.push({n:'Give '+N+' a drink',w:'bowl',f:()=>G.act('',2,'grab:give:bowl',()=>{if(!near(p.n))return;const q=scoop();if(q)to('drink',r3(q.g),q.salt?1:0)})});if(d.food.length)L.push({n:'Feed '+N,w:'food',f:()=>G.act('',2,'grab:give:food0',()=>{const i=d.food.findIndex(q=>q.c);if(!near(p.n)||!d.food.length)return;const[q]=d.food.splice(max(0,i),1);to('feed',{from:q.from,diet:q.diet,f:r3(q.f),c:q.c||0});G.touch()})})}}
    return L}
  const r3=v=>+(v||0).toFixed(3);
  // the limb comes off. l: how good a healer did it
  function taken(k,l,self){const e=G.me(),q=cutting(l,self);lose(k);D().limb[k].b=q.bleed;e.hp-=hurts(q.hp);e.red=1;if(e.hp<=0||random()<q.table){e.hp=0;return G.die('Died under the knife','')}G.tell('It’s off. You’re shaking all over.',6000);G.save()}
  // What a friend's hands did. It came over the network, so it is only believed if it could be true: they are beside you, and there is something there to do it to
  const num=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b;
  function aided(p,what,a,b,c){const e=G.me(),d=D();if(!e||e.dead||hypot(p.x-e.x,p.z-e.z)>4*M)return;
    if(what==='tow'){if(a===1&&(grounded()||G.crawling())){if(e.lie){if(!paralysed())return;G.rise()}towed={p,t:1.4}}else if(a===0)towed=null;return}
    if(what==='press'){for(const k of open_())d.limb[k].b=0;for(const c of d.cuts)c.b=0;G.tell(p.name+' has stopped the bleeding.',4000)}
    else if(what==='dress'&&num(a,0,1)&&num(b,0,1)){const q={g:b,salt:c?1:0},ok=G.clean(q);for(const k of open_())dress(d.limb[k],a,ok);G.bathe(q);G.tell(p.name+' has cleaned it and bound it.',4000)}
    else if(what==='on'||what==='show')G.remedy(p,what,a,b);
    else if(what==='back'&&num(a,SURGERY.at,1e3)&&bad()>0){for(const k of open_())if(d.limb[k].q>0)debride(d.limb[k],a);e.hp-=hurts(.08);e.red=1;if(e.hp<=0)return G.die('Died under the knife','')}
    else if(what==='off'&&num(a,SURGERY.at,1e3)&&hold&&LIMB[b]===hold&&st(hold)===1)taken(hold,a,0);
    else if(what==='drink'&&num(a,0,1)&&paralysed())G.gulp({g:a,salt:b?1:0});
    else if(what==='feed'&&paralysed()&&G.foodOk(a))G.swallow({from:a.from,diet:a.diet,f:a.f,c:a.c});else return;
    G.touch()}
  // pulled along by a friend: where to, keeping a body's length behind them
  function pulled(dt,m){if(!towed)return null;const p=towed.p;if((towed.t-=dt)<0||!p.walk||hypot(p.x-m.x,p.z-m.z)>4*M||!(grounded()||G.crawling())){towed=null;return null}const dx=m.x-p.x,dz=m.z-p.z,l=hypot(dx,dz)||1,k=1.3*M/l;return{x:l>1.3*M?p.x+dx*k:m.x,z:l>1.3*M?p.z+dz*k:m.z,yaw:Math.atan2(-dx,-dz)}}
  return{lost,good,part,bite,seize,release,closed,step,own,others,aided,pulled,hands,fumble,paralysed,grounded,lame,stride,lose,mangle,bad,stumps:()=>open_().map(k=>D().limb[k]),again(){sent=-1},reset(){tow=towed=null;hold='';sure=0;sureOff=''},droop:()=>D().neck===1?.42:0,get towing(){return tow?.n||0},get hold(){return hold}}}
