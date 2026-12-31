// What people put on wounds, how they find out what is any good, and how that gets from one person to another.
// Nobody is told what works. You hold something, you have a wound, and you can try it. If the wound then closes clean you believe in it, whether or not it did anything: that is how it went with real remedies, and some of what gets passed on is useless.
// You can pick it up by trying, by having it done to you, by a friend showing you, or from a picture on a wall that somebody else left. Whoever knows a thing does it better, and thinks of it without having to have it in their hand.
//
// How sure is this? Resin salves on wounds have been tested in modern trials and do help (see maim.js). The soft flesh of some tree fungi was pressed on cuts to stop bleeding for centuries; that the pale crusts here would do the same is a guess.
// Fat has been in salves for as long as there have been any, with little to show that fat alone does much. The orange fungus does nothing. Rotten wood in a wound is as bad an idea as it sounds. Every number is a guess.
import {THINGS} from './rules.js?v=1867300000';
import {RESIN} from './maim.js?v=1867300000';
const {hypot,min,max,random}=Math,M=1/22;
/* of: what it is made of, in the bag. n: what people call it. how: what you do with it. clean: what it leaves of the chance that a cut goes bad. clot: what it leaves of the bleeding. dirt: what it puts in. art: which old cave painting shows it, if any
   New ones go on the end, as their place in the list goes between phones and into paintings */
export const CURES=[
  {k:'resin',of:['resin','gum'],n:'resin',how:'Smear',clean:RESIN.clean,clot:.8,dirt:0,art:6},
  {k:'crust',of:['crust'],n:'pale fungus',how:'Press',clean:1,clot:.2,dirt:0,art:7},
  {k:'fat',of:['tallow','grease','oil'],n:'fat',how:'Smear',clean:.95,clot:1,dirt:0},
  {k:'jelly',of:['jelly'],n:'orange fungus',how:'Smear',clean:1,clot:1,dirt:0},
  {k:'punk',of:['punk'],n:'rotten wood',how:'Pack',clean:1,clot:.7,dirt:.12}];
// how much of the good it does in hands that have never done it
export const GREEN=.65;
const part=(v,k)=>1-(1-v)*k;
// on an ordinary cut. Each does its work once, however often you put it on
export function onCut(c,i,known){const q=CURES[i],k=known?1:GREEN,had=c.had||'';c.on=q.k;if(c.b>0)c.b*=part(q.clot,k);if(had.includes(i))return;c.had=had+i;c.g=min(.95,c.g*part(q.clean,k)+q.dirt);if(q.k==='resin'){c.r=1;c.care=max(c.care||0,.8*k)}}
// and on an open stump
export function onStump(o,i,known,luck=random){const q=CURES[i],k=known?1:GREEN;o.on=q.k;if(o.b>0)o.b*=part(q.clot,k);if(q.k==='resin')o.r=k;if(q.dirt&&!o.q&&luck()<q.dirt)o.q=.06}

/* A picture that says it without a word, in the same strokes a player makes: where the stuff comes from, then somebody with a wound and another putting it on. c: colour, i: which cure. In thousandths of the painting's width */
export function pictureOf(i,c,s=7){const L=[],go=(...p)=>L.push({t:'finger',c,s:s+L.length,p}),dab=(x,y)=>go(x,y,x+7,y+5,x-3,y+8);
  if(i<2){go(130,520,138,330,130,170);go(134,290,70,220);go(134,250,205,180);if(i===0){dab(168,330);dab(170,385);dab(168,445)}else{dab(160,350);dab(168,372);dab(104,420);dab(98,444)}}else{dab(110,440);dab(145,425);dab(128,470);dab(168,462);go(80,500,200,500)}
  go(265,400,340,400);go(318,380,342,400,318,420);dab(395,400);
  // lying down, with a cut in the leg
  go(530,500,690,505);dab(500,488);go(690,505,790,490);go(690,508,800,525);go(735,470,752,520);go(752,470,735,520);
  // bending over them
  go(860,520,850,400,810,320);go(850,400,905,520);dab(795,285);go(815,335,760,440);dab(752,455);return L}

/* data, me, crew, send, tell, act, use, practise, touch as in maim.js. stumps(): open ones. hands(): how many are any use. art(): every painting. dark(x,z): how dark it is there, 0 to 1 */
export function remedies(G){
  const D=()=>G.data(),known=i=>!!(D().done['on_'+CURES[i].k]||CURES[i].art&&D().arts?.[CURES[i].art]),has=i=>CURES[i].of.includes(D().held)&&D().bag[D().held]?D().held:CURES[i].of.find(k=>D().bag[k]),inHand=i=>CURES[i].of.includes(D().held),told=new Set;let look=0;
  const learn=i=>{D().done['on_'+CURES[i].k]=1;G.touch()},word=(i,whose)=>CURES[i].how+' '+CURES[i].n+(CURES[i].how==='Pack'?' into ':' on ')+whose;
  const wants=i=>D().cuts.some(c=>c.on!==CURES[i].k)||G.stumps().some(o=>i===0?!(o.r>.4):o.on!==CURES[i].k),bleeds=()=>[...D().cuts,...G.stumps()].some(c=>c.b>.08);
  function put(i,ok){const was=bleeds();for(const c of D().cuts)onCut(c,i,ok);for(const o of G.stumps())onStump(o,i,ok);if(was&&CURES[i].clot<.5){G.tell('The bleeding is slowing.',4000);learn(i)}G.touch()}
  const near=n=>{const e=G.me();return G.crew().find(p=>p.n===n&&hypot(p.x-e.x,p.z-e.z)<2.6*M)};
  // what he puts on by himself: only what he already believes in, once on each wound. Rotten wood is left for you to pick
  const byHand=(i,q)=>known(i)&&q.k!=='punk'&&(q.clot<.5?D().cuts.some(c=>c.b>.08&&!(c.had||'').includes(i))||G.stumps().some(o=>o.b>.08&&o.on!==q.k):D().cuts.some(c=>!(c.had||'').replace('1',''))||G.stumps().some(o=>i===0?!(o.r>.4):!o.on&&!(o.r>0)));
  function options(){const L=[],e=G.me();if(!e||!G.hands())return L;
    CURES.forEach((q,i)=>{const k=has(i);if(!k||!(known(i)||inHand(i)))return;if(wants(i))L.push({n:word(i,'it'),w:inHand(i)?k:'*',...(byHand(i,q)?{first:2,auto:1,down:1}:{}),f:()=>G.act('Putting it on',3,'mud:'+'smear:'+k,()=>{if(!D().bag[k])return;G.use(k);put(i,known(i));G.practise('mend',1.5)})})});
    if(G.down())return L;
    for(const p of G.crew().filter(p=>hypot(p.x-e.x,p.z-e.z)<1.9*M).slice(0,2))CURES.forEach((q,i)=>{const k=has(i);if(!k)return;
      if(p.maim?.hurt&&(known(i)||inHand(i)))L.push({n:word(i,p.name+'’s wound'),w:inHand(i)?k:'*',f:()=>G.act('Putting it on',3,'mud:'+'smear:'+k,()=>{if(!near(p.n)||!D().bag[k])return;G.use(k);G.send('aid',p.n,'on',i,known(i)?1:0);G.practise('mend',3)})});
      if(known(i)&&inHand(i)&&!told.has(p.name+i)&&p.st!=='limp')L.push({n:'Show '+p.name+' what you do with '+q.n,w:k,f:()=>G.act('Showing '+p.name,3,'mud:'+'show:'+k,()=>{if(!near(p.n))return;told.add(p.name+i);G.send('aid',p.n,'show',i);G.practise('mend',2)})})});
    return L}
  // from a friend's phone, who has already been found to be beside you
  function got(p,what,i,ok){if(!Number.isInteger(i)||i<0||i>=CURES.length)return;const q=CURES[i];
    if(what==='on'){if(!wants(i))return;G.tell(p.name+' has put '+q.n+' on your wound.',4000);put(i,ok===1);learn(i)}else if(!known(i)){learn(i);G.tell(p.name+' shows you: '+q.n+', '+(q.how==='Pack'?'packed into':q.how==='Press'?'pressed on':'smeared on')+' a wound.',6000)}else G.tell(p.name+' shows you what they do with '+q.n+'. You do the same.',4000)}
  // a wound has closed. was: it had gone bad on the way
  function closed(on,was){const i=CURES.findIndex(q=>q.k===on);if(i<0||was||D().done['on_'+on])return;learn(i);G.tell('The wound you had '+CURES[i].n+' on has closed up clean.',6000)}
  // stand in front of a picture somebody made of it, with enough light to see by, and you've seen it. Nothing says so
  function step(dt){if((look-=dt)>0)return;look=.7;const e=G.me();for(const a of G.art())if(a.k>0&&a.k<=CURES.length&&!known(a.k-1)&&hypot(a.x-e.x,a.z-e.z)<2.6*M&&Math.abs(a.y-e.y)<3*M&&-Math.sin(e.yaw)*(a.x-e.x)-Math.cos(e.yaw)*(a.z-e.z)>0&&G.dark(a.x,a.z)<.75)learn(a.k-1)}
  return{options,got,closed,step,known,paint:()=>CURES.map((q,i)=>i).filter(i=>known(i)&&has(i)),name:i=>CURES[i].n}}
