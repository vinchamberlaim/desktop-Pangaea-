// Water, thirst, and wounds that go bad. Only rules and numbers: camp.js puts them in the world.
// Nobody is told any of this. You find out which water is safe by drinking it, and what a bite needs by having one.
// Times are in play seconds. A day is about 288 of them.
//
// What is real: running water is mostly safer than standing water, a carcass upstream is not good news, boiling makes nearly any fresh water safe, and salt water makes thirst worse.
// Boiling with hot stones in a bark or hide bowl is an old and widespread way of doing it without pottery. Bites carry far more infection than clean cuts.
// Guesses: every number, that conifer bark of the time would fold into a bowl that holds water, and that meat eaters of the time had mouths as dirty as today's.
// Vin's rule: a wound washed in water that hasn't been boiled is more likely to go bad, not less. Today's advice is kinder to clean running water than that.
const {min,max}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),DAY=288;

/* ---------------- thirst ---------------- */
// Vin's rule: thirst takes days to kill, never minutes, and three times over Vin found it came on too fast. A real body lasts about three days without water. Here it is over a week, on purpose: about 16 minutes of play running in the heat before you are even half dry, and about 39 before it kills you.
// secs: how long a full body of water lasts doing nothing in the cool. drink: what one good drink is worth. low: when it starts to slow you. harm: share of your hit points a second once you are dry, so there is still over a day left to find water in
// want: when a drink is the first thing on offer at the water's edge. sea: what a mouthful of the sea costs you. reach: how far from your feet you can get at it, in metres. Nothing on the screen says where water is (Vin): finding it is part of the game. fresh: somebody new dries out this much slower at first, and that wears off over days
export const THIRST={secs:3900,drink:.4,low:.3,harm:.0025,want:.7,sea:.04,reach:2.2,fresh:{by:.5,days:3}};
// how far off you hear a river, in map units of 22 m. A guess, from how far small ones carry on a still day. The nearest water to x, z, as [x, z], or null. fresh(x,z): how far off fresh water is. flows(x,z): is there running water here
export const HEARD=2.8;
export function nearest(x,z,far,fresh,flows){const f=max(0,fresh(x,z));if(!(f<far))return null;let g=null,bd=1e9;
  for(let i=0;i<48;i++){const a=i*Math.PI/24,s=Math.sin(a),c=Math.cos(a);for(const k of[.04,.12,.3])for(const m of[.9,1,1.15]){const r=f*m+k;if(r<bd&&r<far&&flows(x+s*r,z+c*r)){bd=r;g=[x+s*r,z+c*r]}}}return g}
export const settling=alive=>1-THIRST.fresh.by*clamp(1-alive/(THIRST.fresh.days*DAY));
// how much faster you dry out. work and heat go from 0 to 1, fever is how bad an infection is, ill whether your stomach is
export const drying=(work,heat,fever=0,ill=0)=>1+.5*work+.4*heat*(1+.25*work)+.4*fever+(ill?.5:0);
// what thirst does to how fast you go, how fast you heal
export const parched=w=>clamp((THIRST.low-w)/THIRST.low),slowed=w=>1-.25*parched(w);

/* ---------------- how good the water is ---------------- */
// the chance that a drink makes you ill. rot: 0 to 1, how much of a carcass is in it
export const GERMS={river:.04,lake:.22,rot:.85};
export const germs=(still,rot)=>clamp(max(still?GERMS.lake:GERMS.river,GERMS.rot*rot),0,.95);
// A rotting carcass spoils the water it lies in or beside. from: the smallest animal that matters, in kg. In a river it goes downstream only, in a lake all round. lasts: how long the water takes to clear once it has gone
export const ROT={kg:60,after:40,near:.1,down:3.2,round:1.3,lasts:{river:60,lake:300}};
// a and b are places in the water, from land.js: {r, s} is which river and how far down it, l which lake, or -1. a is the carcass. d is how far apart they are
export function reaches(a,b,d){let v=0;if(a.r>=0&&a.r===b.r){const s=b.s-a.s;if(s>-.06&&s<ROT.down)v=1-max(0,s)/ROT.down*.8}if(a.l>=0&&a.l===b.l)v=max(v,1-clamp(d/ROT.round)*.7);return v}

/* ---------------- a bowl of water, and boiling it ---------------- */
// Heat a few stones in the fire and drop them in. Too soon and it only gets warm. Nothing says when: they start to glow
// stones: how many it takes. secs: how long they take over a good fire. hold: seconds for boiling water to go cold. crack: the chance that a stone breaks, as the rest stay in the fire to be used again. ready: how hot they are when he drops them in by himself. still: boiled water that has stood until it is worse than this is boiled again. clear: water worse than this has something rotting in it, and he leaves it alone. running: water as good as a river's, which he drinks sooner than a pool's. parched: so dry that he won't wait for it to boil. stale: how long boiled water takes to be no better than a pool
export const BOIL={stones:3,secs:26,hold:70,crack:.05,ready:.9,still:.03,clear:.3,running:.1,parched:.12,stale:5*DAY,scald:.45};
// How dry he lets himself get before he drinks water this bad, of his own accord: 1 is full, 0 is never. The better his other choices, the longer he waits. other: 2 when he has better water with him, 1 when he could boil this, 0 when there is nothing else
export const waits=(g,other)=>g>BOIL.clear?0:g<=BOIL.still?THIRST.want:other>1?BOIL.parched:g<BOIL.running?other?THIRST.low:THIRST.want:other?BOIL.parched:THIRST.low;
// heat of the water once stones as hot as t (0 to 1) have gone into it. 1 is boiling
export const heated=(h,t)=>min(1.15,h+1.2*t);
// a bowl: {w: how full, g: germs, salt, h: how hot}, and br if there is soup in it, which goes on getting worse where water stops, about as fast as cooked meat does
export function cool(b,dt){b.h=max(0,(b.h||0)-dt/BOIL.hold);if(!(b.h>0))b.g=min(b.br?.9:max(b.g,GERMS.lake),b.g+GERMS.lake*dt/BOIL.stale)}

/* ---------------- wounds ---------------- */
// How likely a wound is to go bad if you leave it alone. A bite from something that eats meat is by far the worst, and worse still if it isn't fussy how old the meat is
export const DIRT={bite:.62,scavenger:.14,claw:.4,tusk:.3,graze:.22,nick:.1};
// What did it. deep: how deep it goes for the harm it does. skin: the chance that it breaks the skin at all. bleed: how freely it bleeds for its depth. dirt: which line of DIRT
// Claws open long shallow cuts that bleed a lot. Teeth go deeper and leave far more behind. A tusk or a spike makes one deep hole. A shove or a kick from something heavy mostly bruises
export const HARMS={bite:{deep:2,skin:1,bleed:.5,dirt:'bite'},claw:{deep:1.4,skin:1,bleed:1.3,dirt:'claw'},tusk:{deep:2.6,skin:1,bleed:.7,dirt:'tusk'},spike:{deep:2.2,skin:.8,bleed:.7,dirt:'tusk'},knock:{deep:1,skin:.35,bleed:.3,dirt:'graze'}};
// what an animal does it with, by its build. Thumb claws in the big plant-eaters and shoulder spikes in some armoured ones are in the bones. Which they'd use on you is a guess
export const harmOf=(P,H)=>P.tusks?'tusk':P.diet==='meat'?'bite':H?.how==='swing'?'spike':P.biped?'claw':'knock';
// secs: how long bleeding takes to slow to a third. harm: share of your hit points a second, for a wound bleeding as hard as it can. most: the most one wound bleeds
export const BLEED={secs:30,harm:.012,most:.4},bleeding=(k,d)=>min(BLEED.most,(HARMS[k]?.bleed||0)*clamp(d,.1,1));
// A wound: {d: how deep, g: the chance that it goes bad, age, due: when that is settled, q: how bad it has got, care: how freshly washed, w: when it was last washed, k: what did it, b: how much it is bleeding}
export const WOUND={due:[1,3],most:4,again:50,sick:3*DAY,mend:1.3*DAY,start:.06,care:DAY,harm:.0045};
export const newWound=(d,g,luck=Math.random())=>({d:clamp(d,.1,1),g:clamp(g,0,.95),age:0,due:DAY*(WOUND.due[0]+luck*(WOUND.due[1]-WOUND.due[0])),q:0,care:0,w:-1e9});
// clean water takes most of the dirt out. Anything else puts more in
export const CLEAN=.015,cleanEnough=b=>b.g<=CLEAN&&!b.salt;
export function wash(c,b,now){c.w=now;if(cleanEnough(b)){c.g*=.15;c.care=1}else{c.g=clamp(c.g+.14+.7*b.g,0,.95);c.care=0;if(c.q>0)c.q=min(1,c.q+.05+.2*b.g)}}
// your body fights it. fed, watered and resting go from 0 to 1. Over 1 and you are winning
export const fight=(fed,watered,resting,care)=>.45*fed+.3*watered+.5*resting+.75*care;
// one moment of a wound. Gives false once it has healed
export function fester(c,dt,b,luck=Math.random){c.age+=dt;c.care=max(0,c.care-dt/WOUND.care);
  if(!c.q){if(c.age<c.due)return true;if(luck()>=c.g)return false;c.q=WOUND.start;return true}
  if(nibbled(c,dt))return true;
  const f=fight(b.fed,b.watered,b.resting,c.care);c.q=min(1,c.q+(f<1?(1-f)*dt/WOUND.sick:-(f-1)*dt/WOUND.mend*2));return c.q>0}
/* Maggots in a wound that has gone bad. They eat dead flesh and leave the living, and hospitals still use them. There were flies by now, but blowflies, whose maggots do it best, came much later, so that these did it too is a guess.
   from: how bad a wound is before it's worth it. secs: how long they are at it. clears: how long they would take over the worst there is. left: what they can't get at. cold: no flies when it is this wintry */
export const MAGGOTS={from:.12,secs:.6*DAY,clears:.9*DAY,left:.03,cold:.6};
// a moment of that. o is a cut or a stump. True while they are at it, when it can't get any worse
export function nibbled(o,dt){if(!(o.mg>0))return false;o.mg=max(0,o.mg-dt);if(!(o.q>0)){o.mg=0;return false}o.q=max(min(o.q,MAGGOTS.left),o.q-dt/MAGGOTS.clears);return o.q>MAGGOTS.left}
/* ---------------- venom ---------------- */
// Two reptiles of the time have teeth that look made for venom: Uatchitodon, with a groove or a closed tube down each tooth, and the tiny Microzemiotes, with grooves (PeerJ 18279, whose authors call venom a hypothesis).
// No dinosaur is accepted as venomous, there were no snakes yet, and I found no scorpion on record from this late in the Triassic. How strong either venom was is a guess, taken from living beaded lizards.
// It works in seconds, where a dirty wound takes days. Lie still, drink, and most people live. Run about and it can kill.
// dose: how much one bite puts in, 1 being the most a body can hold. bite: hit points, as a share. near: how close your feet may come, in metres from its body. again: seconds before it will bite twice. onset: seconds until it is felt in full
export const VENOM={Uatchitodon:{dose:.7,bite:.05,near:.3,again:12},Microzemiotes:{dose:.14,bite:.01,near:.12,again:20}},SICKEN={onset:20,harm:.0045,fades:.5*DAY};
export const strength=v=>v?v.d*min(1,v.t/SICKEN.onset):0;
// one moment of it: gives the share of your hit points it takes
export function sicken(v,dt,b){v.t+=dt;const s=strength(v);v.d-=v.d*dt/SICKEN.fades*(.5+.8*b.resting+.5*b.watered);return dt*SICKEN.harm*s*(1+b.work)}
export const worst=L=>L.reduce((m,c)=>max(m,c.q),0);
