// Winter, and what the weather does to you. Nothing in here draws anything, so it can be run and changed on its own.
//
// What is known, and what isn't. This country lay about ten degrees north of the equator. The rains came in summer, off the Tethys, and winter was the dry season:
// the rocks of the Chinle show rain that was plentiful but very seasonal (Parrish 1993). Ice in winter is only known from close to the pole (Olsen and others 2022),
// so snow and frozen lakes are only found high up and in the far north (Vin: "maybe not too much snow then"). At home, what makes winter hard is that it is chilly,
// little grows, small animals are asleep out of sight, and the hunters are hungry too.
// Guesses: how chilly the nights got, snow on the mountains, which animals slept, every number below, and that ginkgos dropped their leaves.
// Something like hibernation shows in the tusks of Antarctic Lystrosaurus, from some 35 million years earlier (Whitney and Sidor 2020).
//
// Players are told none of this (Vin). They see the country turn, and find out.
const {min,max}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};

// wet goes from 1 at the height of the rains to 0 in the middle of the dry season. Winter begins to bite at from, and is at its worst below full
export const WINTER={from:.42,full:.1,turn:.68,   // turn: when the plants start to show it
  ease:3,                                         // a new player's first days, in days of play, when it bites less: nobody should have to start in the worst of it unprepared
  night:[.5,.6],day:.3,                           // how cold a night is, and how much winter adds to it; and what winter adds in daytime
  high:.4,wind:.3,soaked:.45,                     // the most that height, wind and wet clothes and skin each add
  roof:.22,walls:.33,fire:1.15,                   // what each takes off. A cave has both
  harm:.0035,floor:.22,                           // past fully chilled, health lost each second, and where that stops: cold weakens you, and something else finishes you
  walk:.9,cold:.5,rest:.55,settle:15,             // food burnt: added for moving about in winter, added when fully chilled, and the share left when you keep still somewhere warm for this many seconds
  dry:.3,                                         // how much longer food keeps in dry winter air
  shoot:.92,seed:.65,grub:.45,crop:.5};           // how much of each kind of food is missing in midwinter. crop: past this, nothing bears
export const winterOf=wet=>smooth((WINTER.from-wet)/(WINTER.from-WINTER.full));
// how far the plants have turned, which starts a good while before it gets hard
export const turning=wet=>smooth((WINTER.turn-wet)/(WINTER.turn-WINTER.from+.1));
// how hard it is on somebody who has been alive for t seconds, in days of the given length
export const felt=(winter,t,day)=>winter*(.4+.6*clamp(t/(WINTER.ease*day)));

/* ---------------- cold ---------------- */
// 0 is comfortable, 1 is chilled through, and it can go past that. night, wind, soak, roof, walls: 0 to 1. h: height of the ground in units of 22 m
export function exposure({night,winter,h=0,wind=0,soak=0,roof=0,walls=0,fire=false}){const w=WINTER,air=night*(w.night[0]+w.night[1]*winter)+w.day*winter+w.high*smooth((h-.7)/2.6)*(.4+.6*max(night,winter));
  const chilly=clamp(.35+air);return clamp((air+w.soaked*soak*chilly+w.wind*clamp(wind)*(1-walls)*air)*(1-w.roof*roof-w.walls*walls)-(fire?w.fire:0),0,1.4)}
// How hot it is where you stand, 0 to 1: worst in the middle of a clear summer day out in the open. Shade, cloud, rain, water and high ground all help. Other rules read it; nothing in here acts on it.
// noon is 1 by day and 0 at night
export const swelter=({noon,winter,cloud=0,rain=0,shade=0,soak=0,roof=0,h=0})=>clamp(noon*(1-.85*winter)*(1-.45*cloud)*(1-.8*rain)*(1-.55*max(shade,roof))*(1-.6*soak)*(1-.6*smooth((h-.7)/2.6)));
// how fast you get wet and dry again, in seconds. Standing by a fire does it far quicker
export const WET={rain:35,dry:200,fire:30};
export const soaking=(s,dt,rain,wading,fire)=>clamp(wading?s+dt*.6:s+(rain>.1?rain*dt/WET.rain:0)-(rain>.1&&!fire?0:dt/(fire?WET.fire:WET.dry)));
// food burnt, against an ordinary hour of standing about
// going from 0, standing, to 1, running. In the cold, being out and about costs far more than sitting it out (Vin)
export const burning=({run,going,still,winter,cold,snug})=>(going>0?(run?1.8:1)+WINTER.walk*going*winter:snug&&still>WINTER.settle?WINTER.rest:1)*(1+WINTER.cold*min(1,cold));

/* ---------------- food ---------------- */
// luck: a number from 0 to 1 that belongs to the spot, so every phone finds the same things missing
export const missing=(k,winter,luck)=>luck<winter*(WINTER[k]||0);
// Meat left over embers with no flame dries in the smoke instead of burning, and then keeps many times longer. secs of smoke it takes
export const SMOKE={secs:80,flame:.12,coal:12,keeps:8};

/* ---------------- storms ---------------- */
// In the height of the rains some of the showers are storms that go on and on. n: which cloud it is. luck: from 0 to 1
export const stormy=(wet,luck)=>luck<.3*smooth((wet-.5)/.3);

/* ---------------- snow and ice ---------------- */
// high: the height, in units, where snow lies in midwinter at home. north: from this far north it starts to come lower, and by all it lies right down to the lakes
export const SNOW={high:1.45,north:48,all:76,late:1.2,edge:.3,
  bear:.62,crack:.45,                 // how thick ice must be to carry you, and to be there at all
  hole:70,slow:.72,hush:.4,           // seconds a hole stays open. How fast you walk in deep snow. How much of a snowfall soaks you, next to rain
  // a hole somebody has chopped. pit: half its width. again: seconds until it has frozen over. chop: seconds to get through with an axe, to begin with and for thick ice. stone: how much longer a stone takes. deep: how much water there must be under it
  // lure: how far off fish come to it from, for the light and the air. A guess
  pit:.018,again:420,chop:[2.5,5],stone:2.4,deep:.006,lure:.55};
// how much snow lies at a spot, 0 to 1. The same sum is in the ground's shader, as SNOWGL
export const snowOf=(winter,z,h)=>winter<=0?0:smooth((h/SNOW.high+1.35*smooth((-z-SNOW.north)/(SNOW.all-SNOW.north))-1-SNOW.late*(1-winter)+SNOW.edge/2)/SNOW.edge);
export const SNOWGL=`float snowOf(float w,float z,float h){return w<=0.?0.:smoothstep(0.,1.,(h/${SNOW.high.toFixed(3)}+1.35*smoothstep(0.,1.,(-z-${SNOW.north.toFixed(1)})/${(SNOW.all-SNOW.north).toFixed(1)})-1.-${SNOW.late.toFixed(2)}*(1.-w)+${(SNOW.edge/2).toFixed(3)})/${SNOW.edge.toFixed(3)});}`;

/* ---------------- sleeping through it ---------------- */
// Small animals that live close to the ground and burrow, or whose living kin do. What they burn while asleep is next to nothing
const DENS=/^(cyno|dicyno|lizard|turtle)$/;
export const SLEEP={most:45,burn:.06,from:.3,spread:.35};
export const sleeps=(plan,kg)=>DENS.test(plan)&&kg<=SLEEP.most;
// luck: a number that belongs to the animal, so they don't all go down on the same day
export const asleep=(winter,luck)=>winter>SLEEP.from+SLEEP.spread*luck;
