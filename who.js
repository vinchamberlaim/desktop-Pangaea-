// Who you are when you start (Vin): a couple of things already up a bit, anything you like taken down to pay for more, and both of them change how fast you learn that thing.
// There are no classes. All it does is set where a skill, your bones or your weight begin, and everything else follows from the rules those already have.
import {SKILLS,practiceFor} from './rules.js?v=1907300000';
import {PARTS,cleanLook,turn,anyLook} from './looks.js?v=1907300000';
import {describe} from './describe.js?v=1907300000';
import {nearest,free,wearing,knows} from './people.js?v=1907300000';
// free: what everybody has to spend. back: the most that taking things down can add to it. learn: how fast you learn what is up, and what is down. All guesses
export const WHO={free:4,back:4,learn:{up:1.25,down:.8}};
// c: what it costs up, and what it gives back down. up, down: the level a skill starts at. No down where being worse at it would cost a beginner nothing
// Strength and stamina are worth less a level than the rest, so they move further. Fire costs the most, as nobody else can light one (Vin)
export const TRAITS={
  fit:{n:'Stamina',g:0,c:2,up:10,down:-8,say:['You tire sooner','Ordinary','You run and climb for longer']},
  strong:{n:'Strength',g:0,c:2,up:10,down:-8,say:['Loads weigh you down','Ordinary','You hit harder and carry more, and eat more']},
  bone:{n:'Bones',g:0,c:1,up:1.3,down:.75,say:['A leg breaks in a smaller fall','Ordinary','It takes a bigger fall to break a leg']},
  flesh:{n:'Weight',g:0,c:1,down:1.7,say:['Heavy: slower and sooner tired, but warm, tough and slow to starve','Ordinary','']},
  climb:{n:'Climbing',g:0,c:1,up:5,down:-3,say:['You slip more','Ordinary','You get a good way up a tree']},
  jump:{n:'Jumping and landing',g:0,c:1,up:5,down:-3,say:['Falls hurt sooner','Ordinary','You jump further and land better']},
  swim:{n:'Swimming',g:0,c:1,up:5,say:['','Ordinary','You swim better']},
  fire:{n:'Fire',g:1,c:3,up:5,say:['','You have to find your first fire','You know how to light one, slowly']},
  stalk:{n:'Sneaking',g:1,c:1,up:5,down:-3,say:['Animals notice you sooner','Ordinary','Animals notice you later']},
  fight:{n:'Fighting',g:1,c:1,up:5,down:-3,say:['Your blows are weaker','Ordinary','Your blows land harder']},
  throw:{n:'Throwing',g:1,c:1,up:5,down:-3,say:['Your throws are weak and go wide','Ordinary','You throw harder and straighter']},
  craft:{n:'Toolmaking',g:1,c:1,up:5,down:-3,say:['Making things takes longer','Ordinary','You make things faster']},
  fish:{n:'Fishing',g:1,c:1,up:5,say:['','Ordinary','You know a few ways to catch fish']},
  trap:{n:'Trapping',g:1,c:1,up:5,say:['','Ordinary','You already know a trap']},
  mend:{n:'Healing',g:1,c:1,up:5,say:['','Ordinary','You know how to treat wounds and breaks']},
  build:{n:'Building',g:1,c:1,up:5,say:['','Ordinary','You build faster, and better']},
  clothes:{n:'Clothing',g:1,c:1,up:5,say:['','Ordinary','You can make more out of hides']},
  cook:{n:'Cooking',g:1,c:1,up:5,say:['','Ordinary','You burn less food']},
  grow:{n:'Plant growing',g:1,c:1,up:5,say:['','Ordinary','You know something about growing food']}};
const own=(o,k)=>Object.hasOwn(o,k),can=(k,v)=>own(TRAITS,k)&&(v===1&&TRAITS[k].up!==undefined||v===-1&&TRAITS[k].down!==undefined);
// what is left to spend. Below 0 it won't do
export function left(P){let up=0,down=0;for(const k in P)if(P[k]>0)up+=TRAITS[k].c;else down+=TRAITS[k].c;return WHO.free+Math.min(WHO.back,down)-up}
// picks from a phone's memory, made safe: only what there is, and only if it balances
export function clean(P){const o={};if(P&&typeof P==='object'&&!Array.isArray(P))for(const k in P)if(can(k,P[k]))o[k]=P[k];return left(o)<0?{}:o}
// picks, with k moved one step up or down, or null if it can't be: it has no further to go, or there isn't enough left for it
export function move(P,k,d){const v=(P[k]||0)+d,o={...P};if(v&&!can(k,v))return null;if(v)o[k]=v;else delete o[k];return left(o)<0?null:o}
export const pace=(P,k)=>{const v=P&&own(P,k)?P[k]:0;return v>0?WHO.learn.up:v<0?WHO.learn.down:1};
// puts it into a character, on top of whatever they have learnt already. D: what camp.js keeps of them
export function become(D,P){P=clean(P);D.self=P;for(const k in P){const t=TRAITS[k],v=P[k]>0?t.up:t.down;if(own(SKILLS,k))D.skill[k]=(D.skill[k]||0)+practiceFor(k,v)*(1+(v>0?1e-9:0));else if(k==='flesh')D.flesh=Math.max(D.flesh,v);else D[k]=v}return P}
// somebody at random, who always balances and has nothing left over
export function anybody(rnd=Math.random){const K=Object.keys(TRAITS),any=()=>K[Math.floor(rnd()*K.length)];let P={};for(let i=0,n=Math.floor(rnd()*3);i<n;i++)P=move(P,any(),-1)||P;for(let i=0;i<400&&left(P)>0;i++){const k=any();if(!P[k])P=move(P,k,1)||P}return P}

/* ---------------- choosing ----------------
   Two pages, what you look like and what you're good at, beside a picture of the person as they are now (portrait in life.js draws it).
   o: read(), save(text) for what was picked last time, so that starting again is one press. crowd(): the people to pick from, once they are there. here(): whose faces friends have on */
export function chooser(o){
  const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},d=$('who'),cv=$('whoC');let P={},L=anyLook(),words='',done=null,told=()=>{},rows={},looks=[],near=false,spin=null,mix=0,gone=[],all=[],row=[],said='',strip=null,mine=false;
  const end=r=>{d.hidden=true;const f=done;done=null;f?.(r)};
  function draw(){const n=left(P);$('whoN').textContent=n?n+' left to spend':'All spent';for(const k in rows){const r=rows[k],v=P[k]||0,t=TRAITS[k];r.e.dataset.v=v;r.say.textContent=t.say[v+1];r.up.disabled=!move(P,k,1);r.down.disabled=!move(P,k,-1);
    r.up.setAttribute('aria-label',t.n+' up'+(v===0?', costs '+t.c:''));r.down.setAttribute('aria-label',t.n+' down'+(v===0?', gives '+t.c:''))}
    looks.forEach((s,i)=>{const c=PARTS[i][1][L[i]];s.textContent=c.n;s.style.setProperty('--c',c.c||'transparent');s.classList.toggle('hue',!!c.c)});for(const b of strip?.children||[])b.setAttribute('aria-pressed',b.dataset.id===L[6])}
  // the people to pick from, a dozen at a time
  const pick=p=>{L=wearing(p,said);draw()};
  function show(from=0){strip.hidden=!row.length;strip.replaceChildren();strip.scrollLeft=0;for(const p of row.slice(from,from+12)){const b=el('button'),i=el('img');i.src='people/'+p.id+'-face.webp?v=1907300000';i.alt='';i.width=i.height=92;b.dataset.id=p.id;b.setAttribute('aria-label',p.words.join(', '));b.append(i);b.onclick=()=>{mine=near=true;pick(p)};strip.append(b)}
    if(row.length>12){const b=el('button','','More');b.onclick=()=>show(from+12<row.length?from+12:0);strip.append(b)}draw()}
  function fill(){const b=$('whoB'),l=$('whoL');b.replaceChildren();l.replaceChildren();rows={};looks=PARTS.map(([n],i)=>{const e=el('div','stat'),w=el('div'),s=el('small'),back=el('button','','‹'),on=el('button','','›');s.setAttribute('aria-live','polite');w.append(el('b','',n),s);
      for(const[q,k,t]of[[back,-1,'the one before'],[on,1,'the next one']]){q.setAttribute('aria-label',n+', '+t);q.onclick=()=>{mine=true;L=turn(L,i,k);near=i>0;draw()}}e.append(back,w,on);l.append(e);return s});
    // or say roughly who they are, and get somebody to put right
    {const f=el('form'),t=el('input'),go=el('button','','Make them'),say=el('small');t.type='text';t.maxLength=200;t.placeholder='old, white hair, big and slow';t.autocomplete='off';t.enterKeyHint='done';t.setAttribute('aria-label','Describe them in a few words');say.setAttribute('role','status');say.hidden=true;f.append(el('b','','Describe them'),t,go,say);strip=el('div','strip');strip.hidden=true;strip.setAttribute('role','group');strip.setAttribute('aria-label','People to pick from');l.prepend(f,strip);told=x=>{say.textContent=x;say.hidden=!x};
      f.onsubmit=e=>{e.preventDefault();const x=t.value.trim();if(!x)return t.focus();const r=describe(x,L);t.blur();if(x.toLowerCase().split(/[^a-z]+/).some(knows))r.got++;r.lost=r.lost.filter(w=>!knows(w));if(r.got){mine=true;L=r.L;P=r.P;words=said=x;near=false;if(all.length){row=nearest(x,all);show();pick(row[0]);requestAnimationFrame(()=>strip.scrollIntoView({block:'nearest'}))}draw()}
        const up=Object.keys(P).map(k=>TRAITS[k].n+(P[k]>0?' up':' down')),no=[...r.over.map(k=>TRAITS[k].n)];told(r.got?(up.length?up.join(', ')+'. ':'')+(no.length?'Not enough to spend for '+no.join(' or ')+'. ':'')+(r.lost.length?'I don’t know “'+r.lost.slice(0,3).join('”, “')+'”. ':'')+(row.length?'These are the nearest. ':'')+'Now change what you like.':'I didn’t get that. Try words like old, long hair, strong or slow.')}}
    ['Your body','What you know'].forEach((h,g)=>{b.append(el('h3','',h));for(const k in TRAITS){const t=TRAITS[k];if(t.g!==g)continue;const e=el('div','stat'),w=el('div'),say=el('small'),down=el('button','','−'),up=el('button','','+'),n=el('b','',t.n);
      say.setAttribute('aria-live','polite');n.append(el('i','','•'.repeat(t.c)));w.append(n,say);down.style.visibility=t.down===undefined?'hidden':'';up.style.visibility=t.up===undefined?'hidden':'';
      for(const[q,s]of[[down,-1],[up,1]])q.onclick=()=>{const m=move(P,k,s);if(m){P=m;near=false;draw()}};e.append(w,down,up);b.append(e);rows[k]={e,say,up,down}}})}
  function page(n){d.dataset.page=n;for(const[b,p]of[['whoTL','looks'],['whoTS','stats']])$(b).setAttribute('aria-pressed',p===n);if(n==='stats')near=false}
  $('whoTL').onclick=()=>page('looks');$('whoTS').onclick=()=>page('stats');
  // drag to turn them round, and tap to look closer or stand back
  {let x0=null,moved=0,s0=0;cv.onpointerdown=e=>{x0=e.clientX;moved=0;s0=spin??-.35;cv.setPointerCapture?.(e.pointerId)};cv.onpointermove=e=>{if(x0===null)return;const m=e.clientX-x0;if(Math.abs(m)>8)moved=1;if(moved)spin=s0+m*.012};cv.onpointerup=()=>{if(x0!==null&&!moved)near=!near;x0=null};cv.onpointercancel=()=>{x0=null}}
  $('whoAny').onclick=()=>{if(d.dataset.page==='stats')P=anybody();else if(all.length){mine=true;said='';near=false;pick(all[Math.floor(Math.random()*all.length)])}else L=anyLook();draw()};$('whoGo').onclick=()=>{if(L[6]&&!gone.includes(L[6]))gone=[...gone,L[6]].slice(-400);try{o.save(JSON.stringify({P,L,words,mix,gone}))}catch{}end({P,L,words})};$('whoNo').onclick=()=>end(null);
  d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')end(null)});
  return{get open(){return!d.hidden},shut(){if(done)end(null)},
    // what the picture shows, or null when nobody is choosing
    get now(){return d.hidden?null:{canvas:cv,look:L,flesh:P.flesh<0?TRAITS.flesh.down:1,near,spin}},
    // gives {P: the picks, L: the look, words: what they were described as, if they were}, or null if they would rather not. t: the words at the top, no: what the way out says
    ask(t,no){if(done)end(null);if(!d.dataset.full){d.dataset.full=1;fill()}let s=null;try{s=JSON.parse(o.read())}catch{}P=clean(s?.P);L=cleanLook(s?.L)?.slice(0,6)||anyLook();words=said='';mine=false;mix=Number.isInteger(s?.mix)?s.mix:Math.floor(Math.random()*1e9);gone=Array.isArray(s?.gone)?s.gone.filter(x=>typeof x==='string').slice(-400):[];all=row=[];
      // somebody new each time, as whoever it was before is gone. If the people can't be had, there are still the plain heads
      o.crowd?.().then(c=>{if(d.hidden||all.length)return;all=row=free(c,mix,gone,o.here?.()||[]);show();if(!mine&&all.length)pick(all[0])});told('');spin=null;near=false;$('whoT').textContent=t;$('whoNo').textContent=no;page('looks');show();d.hidden=false;$('whoB').scrollTop=$('whoL').scrollTop=0;$('whoGo').focus({preventScroll:true});return new Promise(f=>{done=f})}}}
