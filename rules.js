// The rules of staying alive: what you can carry and make, what food does to you, and what lies about on the ground.
// Nothing in here draws anything, so it can be run and changed on its own. Distances are in the game's units (1 unit = 22 m), times in seconds.
// A day in this world is about 288 seconds.

import {SEEDS,isNut,kernelOf} from './grove.js?v=1798700000';
/* ---------------- things ---------------- */
// cap: the most you can carry. reach in metres. power: hit points a good hit takes off (a person has 100). point: the toughest hide it gets through (see toughness.js)
export const THINGS={
  stick:{n:'stick',many:'sticks',cap:20,back:860,reach:1.7,power:7,point:1,verb:'Hit'},
  stone:{n:'stone',many:'stones',cap:12,back:2880,power:10,point:1,verb:'Throw'},
  flint:{n:'piece of flint',many:'pieces of flint',cap:6,back:2880},
  fibre:{n:'bunch of plant fibre',many:'bunches of plant fibre',cap:20,back:860},
  knife:{n:'stone knife',many:'stone knives',cap:1,reach:1.2,power:15,point:2,verb:'Stab'},
  axe:{n:'stone axe',many:'stone axes',cap:1,reach:1.5,power:19,point:2,verb:'Hit'},
  spear:{n:'sharp spear',many:'sharp spears',cap:1,reach:2.4,power:24,point:2,verb:'Stab'},
  bonespear:{n:'bone-tipped spear',many:'bone-tipped spears',cap:1,reach:2.4,power:29,point:3,verb:'Stab'},
  tuskspear:{n:'tusk-tipped spear',many:'tusk-tipped spears',cap:1,reach:2.4,power:35,point:3,verb:'Stab'},
  bone:{n:'bone',many:'bones',cap:8},tusk:{n:'tusk',many:'tusks',cap:4},
  beetle:{n:'dark beetle',many:'dark beetles',cap:9},seed:{n:'fleshy seed',many:'fleshy seeds',cap:9,back:860,verb:'Eat'},shoot:{n:'young fern shoot',many:'young fern shoots',cap:9,back:860},
  // what each of these is, and what has to be done to it before it's safe, is for people to find out
  redseed:{n:'big red seed',many:'big red seeds',cap:9,verb:'Eat'},yellowseed:{n:'smelly yellow seed',many:'smelly yellow seeds',cap:9,verb:'Eat'},nut:{n:'long brown seed',many:'long brown seeds',cap:12,verb:'Eat'},soakseed:{n:'pale soaked seed',many:'pale soaked seeds',cap:9,verb:'Eat'},
  charcoal:{n:'lump of charcoal',many:'lumps of charcoal',cap:4},red:{n:'lump of red clay',many:'lumps of red clay',cap:4,back:860},yellow:{n:'lump of yellow clay',many:'lumps of yellow clay',cap:4,back:860},grey:{n:'lump of grey clay',many:'lumps of grey clay',cap:4,back:860},white:{n:'lump of white clay',many:'lumps of white clay',cap:4,back:860},
  blood:{n:'wad of blood',many:'wads of blood',cap:4,verb:'Hold'},green:{n:'dab of leaf green',many:'dabs of leaf green',cap:4},orange:{n:'lump of burnt orange',many:'lumps of burnt orange',cap:4},bone_black:{n:'lump of bone black',many:'lumps of bone black',cap:4},crimson:{n:'dab of beetle red',many:'dabs of beetle red',cap:4},plum:{n:'dab of seed purple',many:'dabs of seed purple',cap:4},
  firesticks:{n:'pair of fire sticks',many:'pairs of fire sticks',cap:1},tinder:{n:'bundle of tinder',many:'bundles of tinder',cap:3},kindling:{n:'handful of kindling',many:'handfuls of kindling',cap:3},
  torch:{n:'burning branch',many:'burning branches',cap:1,verb:'Wave'},
  embers:{n:'bundle of embers',many:'bundles of embers',cap:1}};
export const HOLD=['tuskspear','bonespear','spear','torch','axe','knife','stick','stone',...Object.keys(SEEDS),'soakseed','blood'];
export const some=(k,n)=>n===1?(/^[aeiou]/.test(THINGS[k].n)?'an ':'a ')+THINGS[k].n:n+' '+THINGS[k].many;

/* ---------------- making things ---------------- */
// need: used up. have: only has to be with you. without, with: only offered when you don't, or do, have that. dry: can't be done in the rain. tend: how good a fire keeper you must be. t: how long it takes. put: you set it down in front of you
export const MAKE=[
  {k:'knife',n:'Stone knife',need:{flint:1},have:{stone:1},t:4,how:'knap',say:'Strike flint with a stone until it has an edge. Cuts meat, and sharpens sticks quickly.'},
  {k:'spear',n:'Sharp spear',need:{stick:1},have:{knife:1},t:4,how:'whittle',say:'Whittle a stick to a point.'},
  {k:'spear',n:'Sharp spear, the slow way',need:{stick:1},have:{stone:1},without:'knife',t:22,how:'whittle',say:'No knife? Rub the end of a stick on a stone. It takes ages. Charring it in a fire is quicker.'},
  {k:'bonespear',n:'Bone-tipped spear',need:{stick:1,bone:1,fibre:1},have:{knife:1},t:6,how:'whittle',say:'A splinter of bone, worked to a point and lashed on. Gets through thick hide.'},
  {k:'tuskspear',n:'Tusk-tipped spear',need:{stick:1,tusk:1,fibre:2},have:{knife:1},t:7,how:'whittle',say:'Heavier and harder than bone. The best point you can make for now.'},
  {k:'axe',n:'Stone axe',need:{stick:1,stone:1,fibre:2},have:{},t:5,how:'knap',say:'Gets three sticks off a tree at a time instead of one.'},
  {k:'fire',n:'Campfire',need:{stick:3,stone:3},have:{},t:4,how:'knap',put:1,say:'Laid ready, not lit. A burning branch or embers will light it.'},
  {k:'firesticks',n:'Fire sticks',tend:1,need:{stick:2},have:{stone:1},t:12,how:'whittle',say:'A flat piece with a notch, and a straight one to spin in it. You can use them again and again.'},
  {k:'tinder',n:'Tinder',tend:1,need:{fibre:4},have:{},t:7,dry:1,how:'whittle',say:'Dry fibre, teased out fine enough to catch from one tiny ember. Can’t be made in the rain.'},
  {k:'kindling',n:'Kindling',tend:1,need:{stick:1},have:{knife:1},t:6,how:'whittle',say:'A stick shaved into thin curls. Gives you a better chance of lighting a fire, most of all in the damp.'},
  {k:'torch',n:'Burning branch',need:{stick:1},have:{embers:1},with:'embers',t:4,how:'whittle',say:'Lit from your embers. Wave it at a hunter to drive it off its kill. It might not go.'},
  {k:'basket',n:'Food basket',need:{stick:2,fibre:5},have:{},t:5,how:'whittle',put:1,say:'Woven, for storing food at camp. In the shade it keeps longer, and it isn’t on you, smelling.'},
  {k:'wall',n:'Stick wall',need:{stick:4,fibre:1},have:{},t:4,how:'whittle',put:1,say:'Two metres of fence. Keeps small things out for good and big ones out for a while.'},
  // paints. art: how good an artist you must be. fire: only beside a lit fire
  {k:'green',n:'Leaf green',art:1,need:{fibre:3},have:{stone:1},t:4,how:'knap',say:'Leaves, pounded to a wet mush.'},
  {k:'orange',n:'Burnt orange',art:2,fire:1,need:{yellow:1},have:{},t:6,how:'whittle',say:'Yellow clay turns red as it bakes. Take it out halfway.'},
  {k:'bone_black',n:'Bone black',art:2,fire:1,need:{bone:1},have:{stone:1},t:6,how:'knap',say:'Bone burnt through and ground up. Far blacker than charcoal.'},
  {k:'crimson',n:'Beetle red',art:3,need:{beetle:3},have:{stone:1},t:4,how:'knap',say:'Beetles, crushed.'},
  {k:'plum',n:'Seed purple',art:3,need:{seed:3},have:{stone:1},t:4,how:'knap',say:'The flesh of the seeds, squeezed out.'}];

/* ---------------- colours ---------------- */
// Every colour is shown from the start, with where to get it. art: the artist level that teaches you to make it, 0 if you can use it as you find it.
// Clay, charcoal, blood, burnt bone and baked yellow ochre are all known from real rock art or old pigments. Leaf green would soon fade.
// Guesses: that some beetle of the time gave a red (the insects people use for it today came much later), and that the flesh of some conifer seeds gave a purple, as a few do now
export const PAINTS={
  charcoal:{n:'Charcoal',col:'#2e2824',art:0,where:'Any lit campfire, or a smouldering tree.'},
  red:{n:'Red clay',col:'#8f2f1a',art:0,where:'Riverbanks away from the sea. Each stretch has its own colour, so follow the water.'},
  yellow:{n:'Yellow clay',col:'#c08a2c',art:0,where:'Riverbanks away from the sea, on different stretches from the red.'},
  grey:{n:'Grey clay',col:'#7d7a72',art:0,where:'The muddy edge of almost any fresh water.'},
  white:{n:'White clay',col:'#ece4d2',art:0,where:'Riverbanks and pools close to the sea.'},
  blood:{n:'Blood',col:'#5a1712',art:0,where:'A fresh carcass. Soak it up with plant fibre.'},
  green:{n:'Leaf green',col:'#5f7031',art:1,where:'Pound plant fibre with a stone.'},
  orange:{n:'Burnt orange',col:'#b8561f',art:2,where:'Bake yellow clay at a fire.'},
  bone_black:{n:'Bone black',col:'#0d0b0c',art:2,where:'Burn a bone at a fire. Bone yards are full of them.'},
  crimson:{n:'Beetle red',col:'#a3162c',art:3,where:'Crush the dark beetles you find under logs.'},
  plum:{n:'Seed purple',col:'#5b2a4d',art:3,where:'Squeeze the fleshy seeds that drop in thick woodland.'}};
// how much painting is in one lump, counted in thousandths of a painting's width, finger-wide, and how fast each tool goes through it
export const LUMP=6000,DAB={finger:1,palm:2.2,stick:.5,point:.25,hand:500,print:250,thumb:0};

/* ---------------- skills ---------------- */
// Skills grow by doing the thing. steps: how much practice each level takes. Add others here as they come
export const SKILLS={stalk:{n:'Stalker',steps:[90,360,1080],learn:['Your feet have started to find the quiet places by themselves.','You keep lower now, and it doesn’t slow you down as much.','You can move through a wood like something that lives there.']},grow:{n:'Plant growing',steps:[10,40,110],learn:['You’ve started to notice where things come up, and where they don’t.','Things come up best where something has died. You could help that along.','You know which seeds are worth stooping for.']},fire:{n:'Fire keeper',steps:[9,40,90],learn:['You’ve worked out how to make fire yourself, with fire sticks and tinder. It’s hard work. Kindling helps.','You can feel when an ember is about to catch.','Damp doesn’t beat you as often now.']},art:{n:'Artist',steps:[2500,8000,18000],learn:['You’ve worked out how to make green from leaves.','You’ve worked out how to make orange and a deep black, with fire.','You’ve worked out how to make paint from beetles and seeds.']}};
export const level=(k,done=0)=>SKILLS[k].steps.filter(s=>done>=s).length;
// what is still missing, as [thing, how many more], or null if it can be made
export function lacking(r,bag){const L=[];for(const k in r.need){const w=r.need[k]+(r.have[k]||0);if((bag[k]||0)<w)L.push([k,w-(bag[k]||0)])}for(const k in r.have)if(!r.need[k]&&(bag[k]||0)<r.have[k])L.push([k,r.have[k]-(bag[k]||0)]);return L.length?L:null}

/* ---------------- lighting a fire with nothing but sticks ---------------- */
// Slow for everyone. Skill mostly means fewer failed tries, above all in the damp, and it never gets quick.
// from: the skill level you must reach before you can do it at all. 1 means a beginner has to find fire first, carry it home and tend it; 0 would let anyone try from the start
export const RUB={from:1,secs:[45,40,35,30],odds:[.35,.5,.62,.72],kindling:.15};
// how long one try takes and how likely it is to catch. damp and wind go from 0 to 1. Each try uses up a bundle of tinder, and the kindling if you have any and the skill to use it
export function rubbing(lv,damp,wind,kindling){const k=kindling&&lv>0?RUB.kindling:0;return{secs:RUB.secs[lv]*(1+.5*damp),odds:Math.min(.9,Math.max(.04,(RUB.odds[lv]+k)*(1-damp*(.75-.12*lv-k))*(1-.35*wind)))}}
// how fast everything outdoors gets soaked in full rain, and how long it takes to dry out again
export const SOAK=20,DRY=170;
// practice in keeping fire
export const TEND={stick:1,cook:1,light:2,fail:3,rub:6};
// Fire comes from lightning. The first one turns up on a random day of your first week, and after that it's rare, so losing your fire hurts. Times are in play seconds: nothing burns down or comes round while the game is shut.
// smoulder: how long a struck tree goes on burning. again: the average wait for another. retry: days until the next one if you missed the first
export const DAY=288,LIGHTNING={first:[1,6],smoulder:5*DAY,again:14*DAY,retry:[1,3]};

/* ---------------- a night without fire ---------------- */
// A guess: it was a warm world, but clear nights far inland can still turn chilly. It wears you down and never kills you by itself.
// after: seconds of night without fire until you are fully chilled, warm: seconds by a fire to lose it. hunger, heal and pace are how much it changes each. bold: how much likelier hunters are to go for you in the dark with no fire near
export const CHILL={after:80,warm:20,hunger:.35,heal:.8,pace:.1,bold:1.4};

/* ---------------- fire you carry, and mud ---------------- */
// how long a bundle of embers keeps glowing, what a handful of fibre adds to it, and how long a branch burns. Rain gets through both, and wading puts both out
export const EMBERS=480,FEED=150,BRANCH=80;
// how likely waving a burning branch is to send an animal off. attack: how often its kind goes for people, out of 100 (humans.js)
export const daunt=(attack,hunger,size,night)=>Math.min(.95,Math.max(.12,1.02-attack*.0045-.25*Math.min(1,Math.max(0,hunger))-(size>.2?.08:0)+.12*night));
// a coat of mud (1 fresh, 0 gone) lasts most of a day and hides up to five sixths of your smell. Rain washes it off, wading does it in seconds
export const MUD=240,masked=m=>1-.83*Math.sqrt(m);

/* ---------------- food ---------------- */
// a piece of food: {from: which animal, diet: what that animal ate, f: 1 fresh to 0 rotten, c: 0 raw, 1 cooked, 2 burnt}
export const HUNGER=900,FOODCAP=6,BASKETCAP=12,COOK=26,BURN=62;
const LASTS=[600,1500,3000];
export const isGrub=p=>p.from==='grub';
export function age(p,dt,k=1){p.f=Math.max(0,p.f-dt*k/(isGrub(p)?500:isNut(p)?6000:LASTS[p.c]))}
export const fill=p=>isNut(p)?kernelOf(p.from).kernel*(p.f>0?1:.5):isGrub(p)?.16:[.28,.42,.16][p.c]*(p.f>0?1:.5);
// the chance it makes you ill. Animals that eat other animals pick up their parasites; cooking right through kills most of them, but does little for rotten meat. Fresh grubs are always safe, because you may go days without a fire
const RISK={plant:.1,root:.12,bug:.12,any:.25,meat:.5};
export function risk(p){if(isNut(p))return p.f>0?kernelOf(p.from).kbad:.6;if(isGrub(p))return p.f>0?0:.4;if(p.f<=0)return p.c?.75:.95;return Math.min(.95,(RISK[p.diet]??.25)*(1+1.6*(1-p.f))*[1,.05,.02][p.c])}
export const stateOf=p=>p.f<=0?'rotten':p.f<.3?'going off':p.f<.7?'a day or two old':'fresh';
export const foodName=p=>isNut(p)?'Roasted '+THINGS[p.from].n:isGrub(p)?'Grubs':['Raw ','Cooked ','Burnt '][p.c]+p.from+' meat';
// how many pieces a carcass has in it when nobody has eaten any
/* ---------------- food lying on the ground ---------------- */
// What each kind eats is in humans.js. Seeds and shoots are found by eye from close by. Meat is found by smell, further off the older it is and the better the nose.
// The distances are guesses, in metres. Living scavengers find a carcass from far further, but the smell of a piece this size soon thins out
export const GREENS=[...Object.keys(SEEDS),'soakseed','shoot','fibre'];
const seedy=k=>k in SEEDS||k==='soakseed';
export const eats=(food='',p)=>isNut(p)?/seed|anything/.test(food):p.k?seedy(p.k)?/seed|anything/.test(food):/plant|anything/.test(food):isGrub(p)?/grub|insect|bug|anything/.test(food):/meat|scrap|anything|carr/.test(food);
export const reach=(p,nose=.3)=>isNut(p)?9:p.k?seedy(p.k)?9:7:isGrub(p)?5:(8+30*nose*nose)*(1+1.2*(1-p.f))*(p.c?.8:1);
export const pieces=kg=>Math.round(Math.min(30,Math.max(1,kg*.35)));

/* ---------------- weapons ---------------- */
// hit points taken off. A point that can't get through the hide only scratches it
export const wound=(thing,hide,luck=.5)=>THINGS[thing].power*(.75+.5*luck)*(hide<=THINGS[thing].point?1:hide===THINGS[thing].point+1?.3:.08);

/* ---------------- bone yards ---------------- */
// Places where animals crowded round the last of the water in the dry season and died there. The Placerias quarry in Arizona is a real one: about 41 of them in one bed, from about this time.
// Picked from the lie of the land alone, so they are in the same places for everybody. fit(x,z) says how good a spot is, 0 for no good. Gives [{x,z,bits:[{x,z,a,s,k}]}], k 0 a skeleton, 1 a tusked skull
export const YARDS=4,YARDR=.17,BONEBACK=2880;
export function boneYards(fit){const Y=[];for(let n=0;n<YARDS;n++){let b=null,bs=.2;for(let i=0;i<900;i++){const x=(h1(i,n,11)*2-1)*1.85,z=(h1(i,n,12)*2-1)*1.85;if(Y.some(y=>Math.hypot(y.x-x,y.z-z)<1))continue;const s=fit(x,z);if(s>bs){bs=s;b={x,z}}}if(!b)continue;
    b.bits=[];for(let i=0;i<60&&b.bits.length<16;i++){const a=h1(i,n,13)*6.283,r=YARDR*Math.sqrt(h1(i,n,14)),x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r;if(fit(x,z)<=0||b.bits.some(q=>Math.hypot(q.x-x,q.z-z)<.028))continue;b.bits.push({x,z,a:h1(i,n,15)*6.283,s:.6+.8*h1(i,n,16),k:b.bits.length%4===1?1:0,key:'y'+n+'.'+b.bits.length})}Y.push(b)}return Y}

/* ---------------- what lies about ---------------- */
// Worked out from the place alone, so every phone finds the same things in the same spots. One chance in each square of CELL
export const CELL=2.6/22;
const h1=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
// which clay a bank has: white near the sea, elsewhere red or yellow by the stretch, and plain grey mixed in everywhere
const clay=(x,z,sea,r)=>r<.35?'grey':sea?'white':h1(Math.floor(x/.42),Math.floor(z/.42),21)<.5?'red':'yellow';
// here(x,z) gives {wood, wet, bank} from 0 to 1 (bank reaches further from the water than wet) and sea, whether the sea is close, or null where nothing can lie
export function looseAt(i,j,here){const x=(i+.15+.7*h1(i,j,1))*CELL,z=(j+.15+.7*h1(i,j,2))*CELL,e=here(x,z);if(!e)return null;
  const w={stick:.05+.42*e.wood,stone:.1+.22*e.wet,flint:.035+.09*e.wet,fibre:.1+.12*e.wood+.12*e.wet,seed:.035*e.wood,clay:e.bank>0?.08+.17*e.bank:0,shoot:.025+.05*e.wood+.05*e.wet};let r=h1(i,j,3);
  for(const k in w)if((r-=w[k])<0)return{k:k==='clay'?clay(x,z,e.sea,h1(i,j,6)):k,x,z,a:h1(i,j,4)*6.283,s:.8+.4*h1(i,j,5),key:i+','+j};return null}
