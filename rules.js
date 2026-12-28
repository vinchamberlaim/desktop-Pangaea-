// The rules of staying alive: what you can carry and make, what food does to you, and what lies about on the ground.
// Nothing in here draws anything, so it can be run and changed on its own. Distances are in the game's units (1 unit = 22 m), times in seconds.
// A day in this world is about 288 seconds.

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
  beetle:{n:'dark beetle',many:'dark beetles',cap:9},seed:{n:'fleshy seed',many:'fleshy seeds',cap:9,back:860},
  charcoal:{n:'lump of charcoal',many:'lumps of charcoal',cap:4},red:{n:'lump of red clay',many:'lumps of red clay',cap:4,back:860},yellow:{n:'lump of yellow clay',many:'lumps of yellow clay',cap:4,back:860},grey:{n:'lump of grey clay',many:'lumps of grey clay',cap:4,back:860},white:{n:'lump of white clay',many:'lumps of white clay',cap:4,back:860},
  blood:{n:'wad of blood',many:'wads of blood',cap:4},green:{n:'dab of leaf green',many:'dabs of leaf green',cap:4},orange:{n:'lump of burnt orange',many:'lumps of burnt orange',cap:4},bone_black:{n:'lump of bone black',many:'lumps of bone black',cap:4},crimson:{n:'dab of beetle red',many:'dabs of beetle red',cap:4},plum:{n:'dab of seed purple',many:'dabs of seed purple',cap:4},
  torch:{n:'burning branch',many:'burning branches',cap:1,verb:'Wave'},
  embers:{n:'bundle of embers',many:'bundles of embers',cap:1}};
export const HOLD=['tuskspear','bonespear','spear','torch','axe','knife','stick','stone'];
export const some=(k,n)=>n===1?(/^[aeiou]/.test(THINGS[k].n)?'an ':'a ')+THINGS[k].n:n+' '+THINGS[k].many;

/* ---------------- making things ---------------- */
// need: used up. have: only has to be with you. without, with: only offered when you don't, or do, have that. dry: can't be done in the rain. t: how long it takes. put: you set it down in front of you
export const MAKE=[
  {k:'knife',n:'Stone knife',need:{flint:1},have:{stone:1},t:4,how:'knap',say:'Strike flint with a stone until it has an edge. Cuts meat, and sharpens sticks quickly.'},
  {k:'spear',n:'Sharp spear',need:{stick:1},have:{knife:1},t:4,how:'whittle',say:'Whittle a stick to a point.'},
  {k:'spear',n:'Sharp spear, the slow way',need:{stick:1},have:{stone:1},without:'knife',t:22,how:'whittle',say:'No knife? Rub the end of a stick on a stone. It takes ages. Charring it in a fire is quicker.'},
  {k:'bonespear',n:'Bone-tipped spear',need:{stick:1,bone:1,fibre:1},have:{knife:1},t:6,how:'whittle',say:'A splinter of bone, worked to a point and lashed on. Gets through thick hide.'},
  {k:'tuskspear',n:'Tusk-tipped spear',need:{stick:1,tusk:1,fibre:2},have:{knife:1},t:7,how:'whittle',say:'Heavier and harder than bone. The best point you can make for now.'},
  {k:'axe',n:'Stone axe',need:{stick:1,stone:1,fibre:2},have:{},t:5,how:'knap',say:'Gets three sticks off a tree at a time instead of one.'},
  {k:'fire',n:'Campfire',need:{stick:3,stone:3,fibre:1},have:{},without:'embers',t:18,dry:1,how:'whittle',put:1,say:'Cooks meat, and most animals won’t come near it. Starting one by rubbing sticks is slow, and won’t work in the rain. Embers from an old fire are far quicker.'},
  {k:'fire',n:'Campfire, from your embers',need:{stick:3,stone:3,embers:1},have:{},with:'embers',t:4,how:'knap',put:1,say:'Tip the embers under the sticks and blow. Works in the rain.'},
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
  charcoal:{n:'Charcoal',col:'#2e2824',art:0,where:'Any lit campfire.'},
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
export const SKILLS={art:{n:'Artist',steps:[2500,8000,18000],learn:['You’ve worked out how to make green from leaves.','You’ve worked out how to make orange and a deep black, with fire.','You’ve worked out how to make paint from beetles and seeds.']}};
export const level=(k,done=0)=>SKILLS[k].steps.filter(s=>done>=s).length;
// what is still missing, as [thing, how many more], or null if it can be made
export function lacking(r,bag){const L=[];for(const k in r.need){const w=r.need[k]+(r.have[k]||0);if((bag[k]||0)<w)L.push([k,w-(bag[k]||0)])}for(const k in r.have)if(!r.need[k]&&(bag[k]||0)<r.have[k])L.push([k,r.have[k]-(bag[k]||0)]);return L.length?L:null}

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
export function age(p,dt,k=1){p.f=Math.max(0,p.f-dt*k/(isGrub(p)?500:LASTS[p.c]))}
export const fill=p=>isGrub(p)?.13:[.28,.42,.16][p.c]*(p.f>0?1:.5);
// the chance it makes you ill. Animals that eat other animals pick up their parasites; cooking right through kills most of them, but does little for rotten meat
const RISK={plant:.1,root:.12,bug:.12,any:.25,meat:.5};
export function risk(p){if(isGrub(p))return p.f>0?.02:.4;if(p.f<=0)return p.c?.75:.95;return Math.min(.95,(RISK[p.diet]??.25)*(1+1.6*(1-p.f))*[1,.05,.02][p.c])}
export const stateOf=p=>p.f<=0?'rotten':p.f<.3?'going off':p.f<.7?'a day or two old':'fresh';
export const foodName=p=>isGrub(p)?'Grubs':['Raw ','Cooked ','Burnt '][p.c]+p.from+' meat';
// how many pieces a carcass has in it when nobody has eaten any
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
  const w={stick:.05+.42*e.wood,stone:.1+.22*e.wet,flint:.035+.09*e.wet,fibre:.1+.12*e.wood+.12*e.wet,seed:.035*e.wood,clay:e.bank>0?.08+.17*e.bank:0};let r=h1(i,j,3);
  for(const k in w)if((r-=w[k])<0)return{k:k==='clay'?clay(x,z,e.sea,h1(i,j,6)):k,x,z,a:h1(i,j,4)*6.283,s:.8+.4*h1(i,j,5),key:i+','+j};return null}
