// How the food at camp stands, as big pictures with a number and a word at the left of the Walk screen (Vin: "he's making food, but I don't know what's going on with the food"). camp.js says what there is, and this sorts it.
// Only what you could see by looking round the camp: what is raw, on the fire, on the rack, ready to eat, and gone off.
import {pics} from './wheel.js?v=1904300000';
import {isNut} from './grove.js?v=1904300000';
import {HUNGER,DAY,fill,isBug,isGuts,lastsFor} from './rules.js?v=1904300000';
Object.assign(pics,{
  f_raw:'M5 15c-3-4 0-10 6-11 6-1 10 3 9 7-1 5-4 4-6 6-3 3-7 1-9-2zM13 7a2.500 2.500 0 1 0 .1 0',
  f_fire:'M6 7c0-3 12-3 12 0s-12 3-12 0zM2 7h4M18 7h4M12 22c-4 0-6-2-6-4.500 0-2 2-3 2.500-5 1.500.7 2 1.500 2 2.500 1.500-.7 2-2 1.700-3.500 3.300 1.500 5.800 3.500 5.800 6 0 2.500-2 4.500-6 4.500z',
  f_rack:'M3 21L6 3M21 21L18 3M4 6h16M8 6v8c0 2 2.500 2 2.500 0V6M13.500 6v9c0 2 2.500 2 2.500 0V6',
  f_ready:'M3 12h18c0 5-3.500 8-9 8s-9-3-9-8zM7 12c0-5 10-5 10 0M9 5.500c-1.500-1.500 1-2 0-3.500M14 5.500c-1.500-1.500 1-2 0-3.500',
  f_rot:'M5 15c-3-4 0-10 6-11 6-1 10 3 9 7-1 5-4 4-6 6-3 3-7 1-9-2zM9 9l4 4M13 9l-4 4M20 19h.1M17 21h.1M21 15h.1'});
const good=p=>p.f>0&&(p.c===1||p.s>0||p.c===2&&!isBug(p)),sum=(L,f)=>L.reduce((m,p)=>m+f(p),0);
/* kept: what is in the stores and on him. fires: what lies over the fires. racks: [{food, d: how dry, 0 to 1}]. Bait and seeds to plant are left out.
   days: how many days of plain living the ready food is, eating first what goes off first, and counting nothing that would have gone off by then */
export function larder({kept=[],fires=[],racks=[]}){
  const F=kept.filter(p=>!(isGuts(p)||isBug(p)&&!p.c)),hung=racks.flatMap(r=>r.food),dry=racks.filter(r=>r.d>=1).flatMap(r=>r.food).filter(p=>p.f>0),ready=F.filter(p=>p.f>0&&(isNut(p)||good(p)));
  let t=0;for(const p of[...ready].sort((a,b)=>lastsFor(a)-lastsFor(b)))if(lastsFor(p)>t)t=Math.min(t+fill(p)*HUNGER,Math.max(t,lastsFor(p)));
  return{raw:F.filter(p=>p.f>0&&!isNut(p)&&!good(p)).length,fire:fires.filter(p=>!p.c).length,done:fires.filter(p=>p.c===1).length,rack:hung.length-dry.length,dry:dry.length,d:racks.length?Math.max(0,...racks.filter(r=>r.food.length).map(r=>Math.min(1,r.d||0))):0,ready:ready.length,rot:F.filter(p=>p.f<=0).length,days:t/DAY,k:sum(fires.filter(p=>!p.c),p=>p.k||0)/Math.max(1,fires.filter(p=>!p.c).length)}}
// the days in a word or two
export const daysOf=d=>d<.75?'not for long':d<1.5?'for a day':Math.round(d)+' days';
// what goes on the screen, in the order food goes through: {i: picture, n: how many, w: word, c: colour, b: how far along, 0 to 1}
export function chips(s,cook=1){const L=[];
  if(s.rot)L.push({k:'rot',i:'f_rot',n:s.rot,w:'rotten'});if(s.raw)L.push({k:'raw',i:'f_raw',n:s.raw,w:'raw'});
  if(s.fire)L.push({k:'fire',i:'f_fire',n:s.fire,w:'cooking',b:Math.min(1,s.k/cook)});if(s.rack)L.push({k:'rack',i:'f_rack',n:s.rack,w:'drying',b:s.d});
  const r=s.ready+s.done+s.dry;if(r)L.push({k:'ready',i:'f_ready',n:r,w:'ready'+(s.ready?', '+daysOf(s.days):'')});return L}
// whether anything is being done with the food, so that it is worth keeping on the screen
export const busy=s=>s.raw+s.fire+s.rack+s.rot>0;
