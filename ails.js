// What is wrong with you, as a picture and a word or two on the screen in Walk, and in a few more words when you tap it. Only what you could see or feel: camp.js says how things are, and this picks the words.
// Vin's rule: you can always tell what's wrong. What it doesn't give away is what you couldn't know yet: that a bite was venomous, that the water was bad, or that a wound is going to turn before it has.
import {pics} from './wheel.js?v=1896300000';
Object.assign(pics,{
  a_leg:'M9 2v7l-2 4M7 13l-1 3M6 16l1 4h7M14 2v8M10 12l5 2M9 15l5 1',a_arm:'M4 5l7 3 1 3M13 13l1 3 6 1M4 9l5 2M14 19l6 2M11 14l3-4',a_neck:'M12 2.500a4 4 0 1 0 .1 0M10.500 10l-1 4M13.500 10l1 4M4 21c0-4 2-6 5-7M20 21c0-4-2-6-5-7M9 12l6 1',
  a_wound:'M4 15L20 8M7 10l3 7M11 8.500l3 7M15 6.500l3 7',a_burn:'M12 2v3M4.500 5l2 2M19.500 5l-2 2M12 8a5 5 0 1 0 .1 0M10 12v.1M14 12v.1M5 21c2-2 4 1 7-.5s5 1 7-.5',
  a_ill:'M12 3a9 9 0 1 0 .1 0M8 8.500l2 2M10 8.500l-2 2M14 8.500l2 2M16 8.500l-2 2M8 16.500c1.300-2 2.700 1 4 0s2.700-2 4 0',a_cold:'M12 2v20M3.500 7l17 10M20.500 7l-17 10M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500',
  a_hot:'M12 8a4 4 0 1 0 .1 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',a_weak:'M3 12h4l2-5 3 10 2-5h2M18 12h.1M21 12h.1',a_tired:'M3 9h10a2.500 2.500 0 1 0-2.500-2.500M3 13h15a2.500 2.500 0 1 1-2.500 2.500M3 17h7a2 2 0 1 1-2 2'});
// how bad it has to be before it is shown. Every number is a guess
export const FELT={bleed:.05,sting:.08,cold:.5,numb:.3,hot:.75,weak:.35,air:.12,most:3};
const LIMB={armL:['left arm','arm'],armR:['right arm','arm'],legL:['left leg','leg'],legR:['right leg','leg']};
/* s, how you are: neck, leg, splint, sprain, bent, limb, cuts, part(k) whether a torn limb is of some use again, sting, ill, cold, numb, hot, hp, air, belly, water, low {water,belly}, self: he sees to himself when you stand still.
   Gives [{k: which, i: picture, w: a word or two, t: what it's like, bad: 2 can kill you, 1 slows you, 0 is only for the longer list}], worst first */
export function ails(s){
  const L=[],add=(k,i,w,t,bad)=>L.push({k,i,w,t,bad}),limbs=Object.entries(s.limb||{}),cuts=s.cuts||[],q=cuts.reduce((m,c)=>Math.max(m,c.q||0),0),blood=cuts.reduce((m,c)=>m+(c.b||0),0)+limbs.reduce((m,[,o])=>m+(o.s===2&&o.b||0),0),still=s.self?' Stand still and you’ll see to it, if you have the things.':'';
  if(blood>FELT.bleed)add('blood','blood','Bleeding','Blood is running out of you. It wants something tied tight round it.'+still,2);
  if(s.neck>1)add('neck','a_neck','Can’t move','You can’t feel your legs, and your arms won’t lift.',2);
  if(s.leg>0&&!s.splint)add('leg','a_leg','Broken leg','It won’t take your weight. It needs tying straight.'+still,2);
  for(const[k,o]of limbs)if(o.s===2)add(k,k[0]==='l'?'a_leg':'a_arm',o.q>.3?'Bad stump':'Lost '+LIMB[k][1],'Your '+LIMB[k][0]+' is gone'+(o.q>.3?', and what’s left is hot, swollen and smells.':o.fresh<.5?', and the binding on it is dirty.':'. The skin hasn’t closed over yet.')+still,o.q>.3?2:1);
  if(s.numb>FELT.numb)add('cold','a_cold','Freezing',s.numb>.75?'You feel warm, and you want to lie down. Don’t.':'Your fingers won’t do what you want. Get warm and dry.',2);else if(s.cold>FELT.cold)add('cold','a_cold','Cold','You can’t stop shivering.',1);
  if(s.sting>FELT.sting)add('sting','a_burn','Burning bite','The bite has swollen up and it burns. Your heart is racing. You feel worse when you move.',2);
  if(q>=.5)add('wound','a_wound','Bad wound','It’s hot, swollen and smells.'+still,2);else if(q>0)add('wound','a_wound','Sore wound','It’s red and hot round the edges.'+still,1);
  for(const[k,o]of limbs)if(o.s===1&&!s.part(k))add(k,k[0]==='l'?'a_leg':'a_arm','Torn '+LIMB[k][1],'Your '+LIMB[k][0]+' is torn, and won’t move.',1);
  if(s.ill>0)add('ill','a_ill','Sick','Your stomach is turning, and you’re weak with it.',1);
  if(s.hp<FELT.weak)add('weak','a_weak','Very weak','You’re badly hurt. A little more and you’re dead. Food, water and rest bring you back.',2);
  if(s.hot>FELT.hot)add('hot','a_hot','Too hot','You’re sweating, and it’s drying you out.',1);
  if(s.neck===1)add('neck','a_neck','Hurt neck','Something in it is torn. Your head won’t stay up.',1);
  if(s.sprain>0&&!(s.leg>0))add('sprain','a_leg','Sore ankle','You’ve twisted it. It gets better sooner if you stay off it.',1);
  if(s.air<FELT.air)add('air','a_tired','Worn out','You’re out of breath. Slow down a moment.',1);
  // the food and water bars say these two on the screen already
  if(s.water<s.low.water)add('water','drop',s.water<.1?'Dry':'Thirsty','Your mouth is dry. You need water'+(s.water<.1?' now.':'.'),0);if(s.belly<s.low.belly)add('belly','food',s.belly<=0?'Starving':'Hungry','Your stomach is empty. You need to eat'+(s.belly<=0?' now.':'.'),0);
  if(cuts.length&&!q&&blood<=FELT.bleed)add('cut','a_wound',cuts.length>1?'Cuts':'A cut','It has stopped bleeding.'+(cuts.some(c=>c.care>.3)?' It’s clean.':''),0);
  if(s.leg>0&&s.splint)add('leg','a_leg','Leg tied up','The break is held straight. It’s knitting.',0);
  for(const[k,o]of limbs)if(o.s===3||o.s===1&&s.part(k))add(k,k[0]==='l'?'a_leg':'a_arm',o.s===3?(o.peg?'Wooden leg':'Lost '+LIMB[k][1]):'Weak '+LIMB[k][1],o.s===3?'Your '+LIMB[k][0]+' is gone. It has healed over.':'Your '+LIMB[k][0]+' has some use in it again.',0);
  if(s.bent>0&&!(s.leg>0))add('bent','a_leg','Crooked leg','It knit, but not straight.',0);
  return L.sort((a,b)=>b.bad-a.bad)}
// Where a box may stand so that it covers nothing in L: as near its own place as it can be, and further down if it must. box and L: {x,y,w,h}. end: no lower than this. Null if there is no room, and then it is the one to go, never the message
export function clearOf(box,L,end,gap=6){let y=box.y;const over=o=>o.w>0&&o.h>0&&o.x<box.x+box.w+gap&&o.x+o.w+gap>box.x&&o.y<y+box.h+gap&&o.y+o.h+gap>y;for(let i=0;i<=L.length;i++){const o=L.find(over);if(!o)return y+box.h<=end?y:null;y=o.y+o.h+gap}return null}
