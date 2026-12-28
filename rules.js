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
  spear:{n:'sharp spear',many:'sharp spears',cap:1,reach:2.4,power:24,point:2,verb:'Stab'}};
export const HOLD=['spear','axe','knife','stick','stone'];
export const some=(k,n)=>n===1?(/^[aeiou]/.test(THINGS[k].n)?'an ':'a ')+THINGS[k].n:n+' '+THINGS[k].many;

/* ---------------- making things ---------------- */
// need: used up. have: only has to be with you. t: how long it takes. put: you set it down in front of you
export const MAKE=[
  {k:'knife',n:'Stone knife',need:{flint:1},have:{stone:1},t:4,how:'knap',say:'Strike flint with a stone until it has an edge. Cuts meat, and sharpens sticks quickly.'},
  {k:'spear',n:'Sharp spear',need:{stick:1},have:{knife:1},t:4,how:'whittle',say:'Whittle a stick to a point.'},
  {k:'spear',n:'Sharp spear, the slow way',need:{stick:1},have:{stone:1},without:'knife',t:22,how:'whittle',say:'No knife? Rub the end of a stick on a stone. It takes ages. Charring it in a fire is quicker.'},
  {k:'axe',n:'Stone axe',need:{stick:1,stone:1,fibre:2},have:{},t:5,how:'knap',say:'Gets three sticks off a tree at a time instead of one.'},
  {k:'fire',n:'Campfire',need:{stick:3,stone:3,fibre:1},have:{},t:4,how:'knap',put:1,say:'Cooks meat, and most animals won’t come near it. Feed it sticks.'},
  {k:'basket',n:'Food basket',need:{stick:2,fibre:5},have:{},t:5,how:'whittle',put:1,say:'Woven, for storing food at camp. In the shade it keeps longer, and it isn’t on you, smelling.'},
  {k:'wall',n:'Stick wall',need:{stick:4,fibre:1},have:{},t:4,how:'whittle',put:1,say:'Two metres of fence. Keeps small things out for good and big ones out for a while.'}];
// what is still missing, as [thing, how many more], or null if it can be made
export function lacking(r,bag){const L=[];for(const k in r.need){const w=r.need[k]+(r.have[k]||0);if((bag[k]||0)<w)L.push([k,w-(bag[k]||0)])}for(const k in r.have)if(!r.need[k]&&(bag[k]||0)<r.have[k])L.push([k,r.have[k]-(bag[k]||0)]);return L.length?L:null}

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

/* ---------------- what lies about ---------------- */
// Worked out from the place alone, so every phone finds the same things in the same spots. One chance in each square of CELL
export const CELL=2.6/22;
const h1=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
// here(x,z) gives {wood, wet} from 0 to 1, or null where nothing can lie
export function looseAt(i,j,here){const x=(i+.15+.7*h1(i,j,1))*CELL,z=(j+.15+.7*h1(i,j,2))*CELL,e=here(x,z);if(!e)return null;
  const w={stick:.05+.42*e.wood,stone:.1+.22*e.wet,flint:.035+.09*e.wet,fibre:.1+.12*e.wood+.12*e.wet};let r=h1(i,j,3);
  for(const k in w)if((r-=w[k])<0)return{k,x,z,a:h1(i,j,4)*6.283,s:.8+.4*h1(i,j,5),key:i+','+j};return null}
