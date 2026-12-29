// The moments you can look into. Each one is data plus a few small functions; the engine in life.js runs them all.
// Leave a field out and the engine uses Pangaea's.
import * as P0 from './cast.js?v=1798801000';

const pangaea={key:'pangaea',title:'Desktop Pangaea',sub:'Late Triassic, 215 million years ago',when:'215 million years ago',load:'Laying down the Triassic…',
  blurb:'The first dinosaurs, giant croc relatives and 320 kinds of creature, back when all the land was one.',
  known:'Every animal here is named from real fossils, and its size and build follow them. The tides follow the moon and sun as they moved then: shorter days, a slightly nearer moon, spring and neap tides, and the biggest springs near the equinoxes. Footprints have the shapes found in rocks of this age. Petrified trees with fire scars show that ground fires burned through these forests, and that big trees lived through them.',
  guess:'The colours, the exact plants in each spot, and much of the behaviour, which is worked out from living relatives. Nobody knows what any of them sounded like, or how they took each other’s calls; who runs, who stands and who hides is worked out from living animals of similar size and build. Animals from different places and a few million years apart share one table. How far the tide rose is an estimate, from computer models of the tides before and after this time and from fossil tidal flats; how much storms and the wet season added is a guess. That the big plant-eaters moved with the seasons is a guess, from what large plant-eaters did later and do today. So are how often fires came and what set them off.',
  BIG:P0.BIG,BUGS:P0.BUGS,LOOK:P0.LOOK};

/* ---------------- Hannibal, 218 BC ---------------- */
const TR=[[-3.05,.62],[-2.6,.5],[-2.2,.62],[-1.85,.38],[-1.5,.46],[-1.2,.22],[-.9,.36],[-.62,.12],[-.36,.24],[-.12,.0],[.12,.02],[.34,-.16],[.56,.06],[.8,-.12],[1.02,.16],[1.3,-.02],[1.6,.2],[1.95,.02],[2.35,.18],[3.05,.05]];
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
const LINE=[];for(let i=0;i<TR.length-1;i++)for(let k=0;k<14;k++){const p=[TR[Math.max(0,i-1)],TR[i],TR[i+1],TR[Math.min(TR.length-1,i+2)]];LINE.push([0,1].map(j=>cr(p[0][j],p[1][j],p[2][j],p[3][j],k/14)))}LINE.push(TR.at(-1));
function near(x,z){let d=9,q=null;for(let i=0;i<LINE.length-1;i++){const a=LINE[i],b=LINE[i+1];if(Math.abs(a[0]-x)>.7)continue;const u=b[0]-a[0],v=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v))),X=a[0]+u*t,Z=a[1]+v*t,e=Math.hypot(x-X,z-Z);if(e<d){d=e;q=[X,Z]}}return{d,q}}
const trough=x=>-.1+.16*Math.sin(x*1.35+.6);
function massif(x,z,H){const o=z-trough(x),a=Math.abs(o),{fbm,smooth}=H,pass=.07+.44*Math.exp(-(((x-.12)/1.05)**2)),up=smooth((a-.1)/1.15),ridge=1-Math.abs(2*fbm(x*1.5+4,z*1.5+7,5)-1),ridge2=1-Math.abs(2*fbm(x*3.6+1,z*3.6,4)-1),tall=(o>0?.16+.12*Math.exp(-(((x-.1)/1.2)**2)):.34+.5*Math.exp(-(((x-.1)/1.6)**2)));
  return pass+up*tall*(.18+.95*ridge**1.9)+.13*up*(o>0?.35:1)*ridge2**2+.035*fbm(x*8,z*8,3)*(.25+up)+.05*smooth(a/.35)}
const alps={key:'alps',title:'Hannibal in the Alps',sub:'Autumn, 218 BC',when:'218 BC',load:'Raising the Alps…',
  blurb:'War elephants, horses, mules and men climb through early snow to surprise Rome from the north.',
  known:'Hannibal did take an army and 37 elephants over the Alps in the autumn of 218 BC. Polybius, writing about 60 years later, says he spoke to people who were there. He describes ambushes, fresh snow over old, and a landslide that blocked the way down.',
  guess:'Which pass he used is still argued over. The clothes, the colours, the elephants’ exact kind and this order of march are best guesses. The mountains are squashed to fit a desk, and you’re seeing 9 of the 37 elephants.',
  start:{x:-.1,z:-.12},day:.38,deep:.16,wall:'.9,.95,1.02',rock:'#6f7276',
  reg:{V:{n:'The climb',at:[-1.7,.3],s:'the forested valleys on the Gaulish side'},T:{n:'The pass',at:[.05,0],s:'the top of the pass, in the first snow of the year'},I:{n:'The way down',at:[1.9,.1],s:'the steep Italian side, with the plain of the Po beyond'}},
  tintAt:{V:['#6f6a48','#565438'],T:['#77716a','#5f5a55'],I:['#7d7458','#646047']},
  mist:[.02,.05,.4,.47,.54,.61,.69,.77],snowfall:700,spindrift:.5,backdrop:'radial-gradient(130% 90% at 50% 25%,#c3ccd2 0,#74818a 50%,#2a3036 100%)',
  path:LINE,coast:()=>9,wood:(x,z,H)=>H.smooth((H.fbm(x*2.1+40,z*2.1,3)-.4)*6),
  fresh:(x,z)=>Math.abs(z-trough(x)+.07)-.03+(x>-1.5&&x<2?.5:0),
  clear:(x,z)=>near(x,z).d>.13,
  height(x,z,fr,H){let h=massif(x,z,H);const{d,q}=near(x,z);if(q){const p=massif(q[0],q[1],{...H,fbm:(a,b)=>H.fbm(a,b,2)});h=H.lerp(p,h,H.smooth((d-.045)/.13))}if(fr<.05)h=H.lerp(-.02,h,H.smooth((fr+.03)/.08));return h},
  tint(c,o,H,C){const{x,z,h,sl,f,f2}=o,{smooth,clamp,lerp}=H,{d}=near(x,z),line=.33+.1*(f2-.5)+.07*(f-.5);c.lerp(C.moss,.55*smooth((.34-h)/.14)*(1-smooth((sl-.5)/.4)));c.lerp(C.rock,.85*smooth((sl-.55)/.45));
    let s=smooth((h-line)/.1)*(1-smooth((sl-1.5)/.8));const tr=1-smooth((d-.022)/.028);c.lerp(C.snow,s);c.lerp(C.track,tr*(.5+.35*f));s*=1-tr*.8;return clamp(s)},
  sow(r,put,q,tree){const{x,z,h,sl,H}=q,{d}=near(x,z),w=alps.wood(x,z,H),a=r();if(d>.07&&h<.4&&sl<.95&&h>.01&&a<.075*w*(1-H.smooth((h-.26)/.14))){tree('conifer',.13+r()**1.5*.24);return}if(d>.06&&h<.44&&a>.9&&a<.9+.012*w){put('conifer',.03+r()*.05);return}if(a>.985&&d>.05)put('rock',(.006+r()**5*.075));else if(a>.955&&h<.3&&d>.06)put('log',.03+r()*.09);else if(a>.75&&a<.75+.13*H.smooth((.3-h)/.12)&&d>.05)put('fern',.012+r()*.014)},
  LOOK:{hide:['#4d4742','#6a625a','#857a6e','#3a3531',''],bay:['#3d2417','#5d3722','#7a4e33','#1c110b',''],dun:['#5b4a37','#7b6750','#a08c70','#33281d',''],grey:['#55524d','#7b7770','#a19c92','#34322e','spot'],goat:['#4a3a2c','#6d5742','#a8937a','#2c2119',''],
    wool:['#5e4a34','#7a634a','#6b5540','#3f3022','spot'],red:['#6b2a22','#7d3a2e','#5c281f','#3d1814',''],flax:['#8d7f66','#a39578','#7d7059','#5c513f',''],indigo:['#2f3a4c','#3f4d61','#2c3644','#1d2530',''],pelt:['#4b3c2e','#675443','#58483a','#2d241b','spot'],white:['#a59c8b','#b8af9d','#988f7e','#6e2027','']},
  BIG:[
['War elephant','eleph',2.5,'T',9,'hide',{dom:'march',tone:.25,gear:['cap'],gearC:'#8b7c60',say:'About 2.5 m at the shoulder'},'Elephants','Probably a small North African kind, now extinct. Polybius says they were starved and weak by the time they got down.'],
['Hannibal','horse',1.45,'T',1,'bay',{dom:'march',say:'On horseback',rider:'purple',tone:.45,beard:1},'People','He was about 29. What he wore on the march isn’t known, so the dark cloak is a guess.'],
['Numidian rider','horse',1.35,'T',8,'dun',{dom:'march',say:'Rider and small, tough horse',rider:'white',tone:.22,beard:.5},'People','North African horsemen, famous for riding without a bridle.'],
['Elephant driver','man',1.65,'T',9,'flax',{dom:'march',cloak:1,tone:.25,gear:['cap',0,'hood'],gearC:'#7d6a4c',say:'Walking with his elephant'},'People','Each elephant had its own driver, who fed it and calmed it.'],
['Libyan foot soldier','man',1.68,'T',24,'red',{dom:'march',cloak:1,pack:1,tone:.3,beard:.6,gear:[0,'cap','hood'],gearC:'#5a2a22',say:'On foot, carrying his kit'},'People','The core of the army. Many had fought beside Hannibal in Spain.'],
['Iberian foot soldier','man',1.66,'T',18,'white',{dom:'march',pack:1,tone:.55,beard:.4,gear:[0,'cap',0],gearC:'#54402c',say:'On foot, carrying his kit'},'People','From Spain, often described in white tunics edged with crimson. Few had seen snow like this.'],
['Gaulish ally','man',1.74,'T',12,'indigo',{dom:'march',cloak:1,trews:1,tone:.88,beard:.8,hair:'#4a2f1a',gear:[0,0,'hood'],gearC:'#4b4a3c',say:'On foot'},'People','Some mountain and Po valley Gauls joined him. Good guides were worth more than gold up here.'],
['Pack mule','horse',1.3,'T',10,'grey',{dom:'march',say:'Loaded with food and tents',load:1,mule:1},'Animals','Polybius says pack animals broke through the fresh snow and stuck fast in the old ice beneath.'],
['Mountain tribesman','man',1.7,'T',7,'pelt',{watch:1,cloak:1,trews:1,tone:.78,beard:.8,hair:'#38261a',gear:['hood',0,'cap'],gearC:'#5d4b37',steep:1,say:'Watching from the slopes'},'People','Local tribes ambushed the column and rolled rocks down on it in the narrow places.'],
['Alpine ibex','horse',.9,'T',8,'goat',{horns:1,nk:.62,bk:1.12,lg:.92,steep:1,say:'About 90 cm at the shoulder'},'Animals','A wild goat of the high crags. Its rubbery hooves grip almost sheer rock.'],
['Chamois','horse',.75,'V',6,'goat',{horns:.35,nk:.72,steep:1,say:'About 75 cm at the shoulder'},'Animals','A small, quick mountain goat-antelope that comes down to the trees as the snow arrives.']],
  BUGS:[],
  // the order of march, front to back: name, room in the file, places across the track
  file(){const F=[],add=(n,g,l=0)=>F.push({n,g,l}),foot=(n,k)=>{for(let i=0;i<k;i++)add(n,i%2?.062:0,i%2?-.019:.019)};foot('Gaulish ally',6);add('Hannibal',.16);for(let i=0;i<4;i++)add('Numidian rider',.15);foot('Libyan foot soldier',12);
    for(let i=0;i<5;i++){add('Elephant driver',0,.052);add('War elephant',.3,-.006)}foot('Iberian foot soldier',10);for(let i=0;i<5;i++)add('Pack mule',.14);for(let i=0;i<4;i++){add('Elephant driver',0,.052);add('War elephant',.3,-.006)}foot('Libyan foot soldier',12);for(let i=0;i<4;i++)add('Numidian rider',.15);for(let i=0;i<5;i++)add('Pack mule',.14);foot('Iberian foot soldier',8);foot('Gaulish ally',6);return F}};

export const SCENES=[pangaea,alps];
