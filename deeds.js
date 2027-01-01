// How everything he does looks (Vin: "animations for everything he does, so you can tell what he's doing"). One table moves both his own arms in Walk (camp.js) and the arms of a friend you are watching (life.js).
//
// A deed is named by a string: 'peel:knife:bark' is the movement, then what is in the right hand, then what is in the left. '=' is whatever he is holding already and nothing at all is an empty hand.
// Movements one after another are joined with '>': 'whittle:knife:stick>tie:fibre:stick'. They share the time out equally.
// act() in camp.js takes the sort of work and the deed together, as 'grab:pick:stick'. The first word decides the sound and what may interrupt it, as before. For something over in a moment there is gest().
//
// Every movement answers with where the hands are: [x, y, z, turn about x, y, z] in metres from your eyes, x to the right, y up, z towards you. The item stands along the fist, so turning about x tips it away from you below 0.
const {sin,cos,PI,min,max,floor,abs,round}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,k)=>a+(b-a)*k,smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const span=(s,a,b)=>smooth((s-a)/(b-a)),there=s=>(1-cos(2*PI*s))/2,turn=s=>sin(2*PI*s),over=q=>[-q[0],q[1],q[2],q[3],-q[4],-q[5]];
// drawn back slowly, down fast, and it lands at .5
const blow=s=>s<.38?smooth(s/.38):s<.5?1-((s-.38)/.12)**2:0;
// what is lifted and put down with both hands is held between them
const BOTH=[[-.09,0,-.02],[0,0,0]],ACROSS=[[.04,.11,-.02],[0,0,PI/2]],DOWN=[[0,-.42,0],[.5,0,0]],SMALL=[[0,.05,-.03],[0,.4,.3]];
const PADDLE=[[0,.18,0],[-.1,0,0]];
const LONG=['log','core','bigbone','stick','split','bigspear','spear','slab'];

/* beat: seconds for one go, and it is fitted so that a whole number of them fills the time. Without one it happens once.
   from, till: the part of each go in which the thing in the right hand is there. low, bow: how far somebody crouches and leans over it, which only shows on a friend. rope: a line runs through the hands. fly: what comes flying off as it lands: the sort of bits, where, and when if not at .5. noise: a sound with that. bench: what lies before him to be worked on. hot: what is in his hand glows. say: what they're doing, in words */
export const MOVES={
  /* ---- picking up, putting down, gathering ---- */
  pick:{say:'Picking something up',from:.5,low:.6,bow:.5,f:s=>{const h=there(s);return[[.13-.03*h,-.18-.06*h,-.42-.22*h,.1-.75*h,.15,0]]}},
  put:{fly:['dust',.1,-.3,-.7],say:'Putting something down',till:.52,low:.6,bow:.5,f:s=>{const h=there(s);return[[.13-.03*h,-.18-.06*h,-.42-.22*h,.1-.65*h,.15,0]]}},
  stow:{say:'Putting things away',beat:.55,till:.5,low:.6,bow:.5,f:s=>{const h=there(s);return[[.12-.05*h,-.16-.1*h,-.42-.16*h,.1-.6*h,.15,0],over([.13,-.22,-.5,-.2,.3,0])]}},
  gather:{say:'Gathering',beat:.7,low:.45,bow:.45,f:s=>{const a=there(s),b=there(s+.5);return[[.13-.05*a,-.24+.07*a,-.4-.22*a,-.05-.4*a,.2,-.3*a],over([.13-.05*b,-.24+.07*b,-.4-.22*b,-.05-.4*b,.2,-.3*b])]}},
  snap:{fly:['chips',.05,-.02,-.55],say:'Breaking off a branch',beat:1.4,from:.55,f:s=>{const u=span(s,0,.35),j=span(s,.46,.58),q=u-j*1.15+.15*span(s,.8,1),w=s>.3&&s<.46?.012*sin(s*140):0;return[[.13,-.2+.26*q+w,-.42-.14*u*(1-j),.2+.6*q,.15,0],over([.1,-.24+.24*q+w,-.4-.14*u*(1-j),.2+.6*q,.15,0])]}},
  sew:{say:'Sewing',beat:1.2,low:.5,bow:.4,f:s=>{const u=span(s,.12,.55)-span(s,.66,1),o=turn(s);return[[.03+.2*u,-.2+.17*u,-.43+.05*u,.35+.5*u,.3-.3*u,-1.1+.7*u],over([.1,-.21+.01*o,-.44,.35,.35,0])]}},
  break:{say:'Snapping sticks',beat:.9,f:s=>{const b=span(s,.2,.5)-span(s,.62,.95);return[[.1+.03*b,-.14-.03*b,-.42,.2,.1,-1.3-.55*b],over([.1+.03*b,-.14-.03*b,-.42,.2,.1,-1.3-.55*b])]}},
  tug:{fly:['dust',0,-.3,-.65],say:'Pulling something loose',beat:.8,from:.0,low:.45,bow:.4,f:s=>{const j=blow(1-s*.98);return[[.05,-.2+.06*j,-.62+.2*j,-.3+.3*j,.2,0],over([.05,-.23+.06*j,-.56+.2*j,-.3+.3*j,.2,0])]}},
  catch:{fly:['dust',.05,-.28,-.65],say:'Snatching at something',low:.75,bow:.6,f:s=>{const c=span(s,.42,.56),o=span(s,0,.35)*(1-c),r=span(s,.72,1);return over_([.06+.15*o,-.16-.08*c+.06*r,-.42-.2*max(o,c)+.14*r,-.35-.2*c+.6*r,.5+.5*c,0])}},
  grope:{fly:['drips',.1,-.3,-.6],say:'Feeling about under the water',beat:1.1,low:.7,bow:.65,f:s=>[[.15+.06*turn(s),-.24,-.55+.06*cos(2*PI*s),-.6,.15,.2*turn(s)],over([.15+.06*turn(s+.5),-.24,-.55+.06*cos(2*PI*s+PI),-.6,.15,.2*turn(s+.5)])]},
  lift:{say:'Lifting something',low:.4,bow:.35,grip:1,f:s=>{const u=span(s,.3,.85),d=span(s,0,.25);return over_([.13,-.18-.07*d*(1-u)+.24*u,-.42-.14*d,-.35*d+.6*u,.25,0])}},
  // one bug after another pushed down over the end of a stick
  thread:{say:'Threading bugs',beat:.75,from:.06,till:.66,low:.5,bow:.3,f:s=>{const u=span(s,.02,.36)-span(s,.7,1),d=span(s,.4,.62)-span(s,.72,.98);return[[.17-.14*u,-.26+.25*u-.085*d,-.38-.05*u,.1-.2*d,.4-.3*u,0],[-.05,-.2,-.42,.05,-.3,.12]]}},
  /* ---- tools ---- */
  chop:{fly:['chips',.05,-.12,-.85],say:'Chopping',beat:.9,two:.17,f:s=>{const w=blow(s);return[[.08+.13*w,-.14+.2*w,-.56+.16*w,-.75+1.35*w,.35-.25*w,.25-.75*w]]}},
  hew:{fly:['chips',.05,-.34,-.8],bench:'log',say:'Splitting wood',beat:.95,two:.17,low:.2,bow:.3,f:s=>{const w=blow(s);return[[.06+.05*w,-.24+.3*w,-.56+.14*w,-1.45+2.1*w,.1,0]]}},
  cut:{say:'Cutting',beat:.6,low:.6,bow:.5,f:s=>{const w=turn(s);return[[.05+.02*w,-.2-.01*w,-.48+.07*w,-.45,.25,-.5],over([.09,-.23,-.52,-.25,.55,0])]}},
  peel:{say:'Peeling',beat:1,f:s=>{const d=span(s,.05,.6)-span(s,.65,1),o=span(s,.15,.6)-span(s,.65,1);return[[.09,-.03-.17*d,-.54+.02*d,.1-.5*d,.3,-.2],[-.1-.06*o,-.05-.08*o,-.52+.1*o,.35,-.3,.35*o]]}},
  scrape:{fly:['dust',.03,-.2,-.6],say:'Scraping',beat:.8,low:.35,bow:.4,f:s=>{const d=span(s,.1,.62)-span(s,.68,1);return[[.05,-.11-.11*d,-.62+.22*d,-.45+.15*d,.25,0],over([.03,-.13-.11*d,-.57+.22*d,-.4+.15*d,.45,0])]}},
  knap:{fly:['flakes',0,-.11,-.4],say:'Chipping stone',beat:.7,low:.5,bow:.3,f:s=>{const w=blow(s);return[[.055+.07*w,-.125+.11*w,-.37,.1+.45*w,.4,-.15*w],[-.07,-.17,-.38,.3,-.35,0]]}},
  pound:{fly:['dust',.0,-.24,-.5],say:'Pounding',beat:.6,low:.6,bow:.45,f:s=>{const w=blow(s);return[[.03+.03*w,-.17+.16*w,-.46+.03*w,-.5+.4*w,.2,0],[-.08,-.24,-.47,.1,-.6,0]]}},
  whittle:{fly:['chips',-.02,-.14,-.5],say:'Whittling',beat:.75,low:.5,bow:.3,f:s=>{const d=span(s,.05,.45)-span(s,.55,1),o=.03*there(s+.25);return[[.055,-.12-.02*d+o,-.34-.17*d,-.1,.5,-.35],[-.08,-.18,-.33,.3+.05*d,-.45,.5]]}},
  grind:{say:'Grinding',beat:.7,low:.6,bow:.4,f:s=>[[.05+.05*cos(2*PI*s),-.14,-.44+.05*turn(s),-.3,.3,.15*turn(s)],[-.06,-.21,-.45,.1,-.7,0]]},
  // the bow goes to and fro, with its cord round the drill, while the other hand leans on the stone that holds the drill upright
  sawing:{fly:['smoke',-.04,-.42,-.5],say:'Working a bow drill',beat:.5,low:.9,bow:.6,f:s=>[[.24+.06*turn(s),-.24,-.56,-.25,0,1.45],[.05,-.06+.004*turn(s*2),-.62,0,0,0]]},
  drill:{fly:['smoke',0,-.4,-.45],say:'Rubbing up a fire',beat:.36,low:.9,bow:.6,grip:[[-.028,-.1,0],[0,0,0]],f:(s,p)=>{const v=(p/1.5)%1,d=v<.8?v/.8:(1-v)/.2,w=.045*turn(s);return[[.03,-.1-.1*d,-.44+w,.15,.25,-.1],[-.03,-.1-.1*d,-.44-w,.15,-.25,.1]]}},
  dig:{fly:['dust',.05,-.42,-.6],say:'Digging',beat:1.25,two:.26,low:.35,bow:.5,grip:DOWN,f:s=>{const w=blow(s),l=span(s,.56,.8)-span(s,.85,1);return[[.07+.05*l,-.1+.16*w+.04*l,-.45-.03*l,-.1+.5*l,.1,-.25*l]]}},
  // work at a pit, with a stick, a bone or an axe: stab it in, lean on it, lever it back and throw the earth to one side. The stab lands at .3 and the throw is at .8, which is when traps.js moves the earth. When he is out of breath he leans on it
  delve:{say:'Digging',beat:1.6,two:.24,low:.35,bow:.55,grip:DOWN,f:(s,p,tired)=>{if(tired)return[[.05,-.17+.012*sin(tired*2.6),-.4,.2,.1,.1]];const up=1-span(s,.06,.3)**2+span(s,.9,1),in_=span(s,.3,.48)-span(s,.62,.74),b=span(s,.46,.66)-span(s,.8,.95),t=span(s,.68,.82)-span(s,.86,1);return[[.05+.17*t,-.19+.2*min(1,up)-.05*in_+.1*t,-.46+.09*b,-.12+.75*b+.35*t,.1-.5*t,-.55*t]]}},
  pry:{fly:['dust',.05,-.4,-.7],say:'Working something loose',beat:1.5,two:.24,low:.3,bow:.4,grip:DOWN,f:s=>{const d=span(s,.15,.5)-span(s,.65,1),w=d>.9?.01*sin(s*90):0;return[[.07,-.04-.15*d+w,-.46+.05*d,.25+.55*d,.1,0]]}},
  stake:{say:'Pushing stakes in',beat:1.1,two:.2,low:.3,bow:.4,grip:DOWN,f:s=>{const w=blow(s);return[[.05,-.17+.24*w,-.5,-.15+.1*w,.15,0]]}},
  scoop:{fly:['dust',.05,-.3,-.6],say:'Moving earth',beat:1,from:.5,till:.9,low:.75,bow:.6,f:s=>{const d=span(s,.05,.45)-span(s,.55,.9);return over_([.07+.05*(1-d),-.17-.08*d,-.42-.2*d,.1-.75*d,.5,0])}},
  /* ---- making things ---- */
  tie:{say:'Tying something',beat:.75,low:.35,bow:.25,f:s=>[[-.02+.075*cos(2*PI*s),-.13+.075*turn(s),-.4+.02*cos(2*PI*s),.3,.55,.5*turn(s)],[-.08,-.18,-.4,.25,-.35,.25]]},
  twist:{say:'Twisting cord',beat:.65,low:.35,bow:.25,f:s=>{const w=turn(s),d=.02*there(s);return[[.055+d,-.14+.02*w,-.38,.35,.7,.2+.75*w],[-.055-d,-.14-.02*w,-.38,.35,-.7,-.2+.75*w]]}},
  weave:{say:'Weaving',beat:1,low:.5,bow:.35,f:s=>[[.07*cos(2*PI*s),-.1+.055*sin(4*PI*s),-.41+.05*turn(s),.05,.45,.3*turn(s)],[-.09,-.19,-.42,.2,-.5,0]]},
  lay:{say:'Laying things in place',beat:1.35,till:.6,low:.6,bow:.55,grip:1,f:s=>{const i=span(s,0,.22),d=span(s,.24,.5),p=.015*blow(clamp((s-.5)/.3)),o=span(s,.66,1);return over_([.12+.05*o+.05*(1-i),-.13-.11*d*(1-o)-.06*(1-i)-p-.06*o,-.4-.2*d*(1-o),.15-.55*d*(1-o),.2,0])}},
  prop:{say:'Propping something up',low:.45,bow:.4,grip:1,f:s=>{const u=span(s,.1,.5),w=s>.5&&s<.9?.008*sin(s*60):0;return over_([.12,-.26+.2*u+w,-.56,-.35+.55*u,.2,0])}},
  /* ---- fire ---- */
  // something to eat goes into the bowl, and then it is stirred
  drop:{say:'Putting it in the hot water',beat:1,till:.5,low:.4,bow:.4,fly:['steam',-.03,-.13,-.47],noise:['splash',.3],f:s=>{const o=span(s,0,.3)-span(s,.62,1),d=span(s,.36,.5)-span(s,.62,.9);return[[.17-.15*o,-.27+.25*o-.08*d,-.6+.14*o,-.5+.3*o-.4*d,.3*o,0],[-.05,-.2,-.46,.1,-.35,0]]}},
  stir:{say:'Stirring the soup',beat:.9,low:.4,bow:.4,grip:[[0,.28,0],[0,0,0]],fly:['steam',-.03,-.13,-.47],f:s=>[[.06+.035*cos(2*PI*s),.03,-.5+.035*turn(s),-.1,.15,.1*cos(2*PI*s)],[-.05,-.2,-.46,.1,-.35,0]]},
  scald:{say:'Dropping hot stones in the water',beat:.95,till:.5,hot:1,low:.4,bow:.4,fly:['steam',-.03,-.13,-.47],noise:['sizzle',.8],f:s=>{const o=span(s,0,.3)-span(s,.62,1),d=span(s,.36,.5)-span(s,.62,.9);return[[.17-.15*o,-.27+.25*o-.08*d,-.6+.14*o,-.5+.3*o-.4*d,.3*o,0],[-.05,-.2-.012*blow(clamp((s-.42)/.4)),-.46,.1,-.35,0]]}},
  prize:{say:'Holding up the catch',low:.1,fly:['drips',.05,-.05,-.45],f:s=>{const u=span(s,0,.3)-span(s,.85,1),w=u*.05*sin(s*42)*(1-s);return[[.12-.06*u,-.32+.29*u,-.55+.1*u,.1+.3*u,.2+w*4,w*3],[-.13+.05*u,-.33+.2*u,-.5+.05*u,.5,-.7,0]]}},
  feed:{fly:['sparks',.07,-.3,-.85],noise:['crackle',.7],say:'Putting wood on the fire',till:.6,low:.4,bow:.4,f:s=>{const t=span(s,.25,.6)-span(s,.65,1),b=span(s,0,.22)*(1-span(s,.25,.45));return[[.18-.1*t,-.2+.04*t-.03*b,-.42-.24*t+.08*b,.1-.65*t+.2*b,.15,0]]}},
  hold:{say:'Holding something to the fire',low:.5,bow:.4,f:(s,p)=>{const i=span(p,0,.3);return[[.13-.04*i,-.2+.006*sin(p*3),-.46-.16*i,-.55*i,.12,.08*sin(p*1.7)]]}},
  blowOn:{fly:['sparks',0,-.32,-.7],say:'Blowing on the embers',beat:1.3,low:1,bow:.75,f:s=>{const b=span(s,.35,.55)-span(s,.75,1);return over_([.055+.02*b,-.15,-.32-.05*b,.35,.9,-.15])}},
  // a smouldering handful, held low and swung about so that the smoke gets in
  waft:{fly:['smoke',-.02,-.3,-.65],hot:1,say:'Smoking something out',beat:1.2,low:.6,bow:.5,f:s=>{const w=turn(s);return[[.03+.12*w,-.24-.02*abs(w),-.52,-.5,.35*w,.2]]}},
  sweep:{fly:['ash',.05,-.3,-.75],say:'Raking the ash',beat:.9,low:.75,bow:.6,f:s=>{const w=turn(s);return[[.03+.13*w,-.2+.03*abs(w),-.56,-.4,.35*w,-.2],over([.2,-.27,-.42,-.2,.2,0])]}},
  /* ---- eating, drinking, washing ---- */
  eat:{shrinks:1,say:'Eating',beat:.8,f:s=>{const h=there(s);return[[.08-.05*h,-.21+.1*h,-.36+.13*h,.3+.35*h,.45,0]]}},
  drink:{fly:['drips',0,-.18,-.45,.62],say:'Drinking',low:.85,bow:.8,f:s=>{const d=span(s,0,.28)-span(s,.34,.58),u=span(s,.34,.6);return over_([.05,-.17-.1*d+.06*u,-.42-.16*d+.18*u,.1-.6*d+.75*u,.75,-.35])}},
  sip:{say:'Drinking',f:s=>{const u=span(s,0,.35)-span(s,.88,1);return over_([.075,-.2+.09*u,-.4+.07*u,.1+.6*u*(.6+.4*s),.35,0])}},
  fill:{fly:['drips',.08,-.24,-.66],say:'Filling a bowl',low:.8,bow:.6,f:s=>{const d=there(s);return[[.12-.03*d,-.18-.08*d,-.42-.2*d,-.35*d,.12,-.5*d*(s<.5?1:.2)]]}},
  wash:{fly:['drips',-.05,-.2,-.42,.62],say:'Washing',beat:1.1,low:.6,bow:.45,f:s=>{const d=there(clamp(s/.45)),r=s>.45?turn((s-.45)*3.6):0,i=span(s,.36,.5)-span(s,.92,1);return[[mix(.1,-.02+.05*r,i),-.15-.12*d+.02*i,mix(-.44,-.35-.04*r,i)-.14*d,-.4*d-.2*i,.3+.5*i,0],[-.08,-.17,-.37,.25,-1,0]]}},
  // one end of a whistle in his lips, and a flute held out to the front with the fingers of both hands going up and down on it
  blow:{say:'Blowing a whistle',f:s=>{const u=span(s,0,.2)-span(s,.82,1);return[[.2-.17*u,-.34+.19*u,-.42+.1*u,.1-1.2*u,.1,.1]]}},
  play:{say:'Playing a flute',beat:2.1,f:s=>{const a=.012*turn(s),b=.014*turn(2*s);return[[.035+b*.4,-.2+a,-.45,-.75+a,.35,b*3],[-.05-b*.4,-.155+a,-.36,.35,-.7,.3-b*3]]}},
  mould:{say:'Shaping clay',beat:.9,low:.25,bow:.35,f:s=>{const w=turn(s);return[[.06+.03*w,-.16-.015*w,-.38-.03*w,-.25,.75,0],[-.06-.03*w,-.16+.015*w,-.38+.03*w,-.25,-.75,0]]}},
  pump:{say:'Working the bellows',beat:1.1,low:.7,bow:.45,fly:['sparks',0,-.3,-.75],f:s=>{const w=blow(s);return[[.07,-.17+.1*w,-.46,-.5+.25*w,.2,0],[-.07,-.17+.1*w,-.46,-.5+.25*w,-.2,0]]}},
  smear:{say:'Rubbing something on',beat:.8,low:.2,bow:.15,f:s=>{const w=turn(s);return[[-.03+.08*w,-.12-.015*w,-.35-.05*w,-.25,.75,0],[-.09,-.17,-.38,.25,-1.05,.25*w]]}},
  /* ---- wounds and clothes ---- */
  bind:{say:'Tying up a wound',beat:.9,low:.3,bow:.3,f:s=>[[-.03+.08*cos(2*PI*s),-.155+.075*turn(s),-.35,.1,.6,.3*turn(s)],[-.09,-.165,-.38,.25,-1.05,0]]},
  press:{say:'Pressing on a wound',low:.8,bow:.6,f:(s,p)=>{const i=span(p,0,.35),w=.008*sin(p*5);return[[.035,-.14-.07*i+w,-.46-.06*i,-.5,.7,-.2],[-.035,-.15-.07*i+w,-.44-.06*i,-.45,-.7,.2]]}},
  wear:{say:'Putting something on',from:0,till:.72,f:s=>{const u=span(s,.05,.42),d=span(s,.5,.85);return over_([.1+.13*u-.06*d,-.22+.34*u-.32*d,-.45+.16*u+.03*d,.2+.7*u-.7*d,.1,-.5*u+.3*d])}},
  doff:{say:'Taking something off',from:.3,f:s=>over_(MOVES.wear.f(1-s)[0])},
  mask:{say:'Putting on a mask',till:.85,f:s=>{const u=span(s,.1,.8)-span(s,.88,1);return over_([.11,-.2+.17*u,-.44+.17*u,.1+.25*u,.2,0])}},
  /* ---- ropes and lines ---- */
  haul:{say:'Pulling on a rope',beat:.95,rope:[.0,0,-.46,0],f:s=>{const a=s<.55?1-smooth(s/.55)*1:smooth((s-.55)/.45),q=(s+.5)%1,b=q<.55?1-smooth(q/.55):smooth((q-.55)/.45);return[[.025,-.2+.26*a,-.45+.03*a,.35+.35*a,.35,0],[-.025,-.2+.26*b,-.45+.03*b,.35+.35*b,-.35,0]]}},
  reel:{say:'Pulling a line in',beat:.95,rope:[0,-.12,-.62,1.25],bow:.15,f:s=>{const a=s<.55?1-smooth(s/.55):smooth((s-.55)/.45),q=(s+.5)%1,b=q<.55?1-smooth(q/.55):smooth((q-.55)/.45);return[[.03,-.17+.02*a,-.36-.24*a,-.1-.1*a,.35,0],[-.03,-.18+.02*b,-.36-.24*b,-.1-.1*b,-.35,0]]}},
  cast:{fly:['drips',.1,-.05,-.8,.58],say:'Throwing a line in',f:s=>{const b=span(s,0,.4),f=span(s,.42,.6),e=span(s,.75,1);return[[.2-.06*f,-.18+.22*b-.18*f,-.42+.12*b-.26*f+.12*e,.1+.85*b-1.25*f+.35*e,.12,0]]}},
  /* ---- one-off ---- */
  slam:{fly:['drips',0,-.4,-.7,.58],say:'Slamming a stone down',low:.2,bow:.3,grip:BOTH,till:.62,f:s=>{const u=span(s,0,.42),d=clamp((s-.45)/.13)**2;return over_([.1,-.2+.3*u-.36*d,-.42+.06*u-.2*d,.1+.6*u-1*d,.2,0])}},
  toss:{say:'Throwing bones',till:.68,low:.2,bow:.25,f:s=>{const k=s<.52?1-span(s,.45,.52):0,t=span(s,.55,.72)-span(s,.82,1);return over_([.05+.07*t,-.16+.025*k*sin(s*75)-.03*t,-.38-.22*t,.2-.55*t,.7-.6*t,.12*k*sin(s*75)])}},
  give:{say:'Holding something out',f:s=>{const o=span(s,0,.35)-span(s,.85,1);return[[.16-.08*o,-.22+.09*o,-.4-.24*o,-.1*o,.1,0]]}},
  show:{say:'Showing how something is done',beat:1.5,f:s=>{const o=there(s);return[[.1-.12*o,-.14+.04*o,-.42-.12*(1-o),.15,.2+.5*o,0],[-.1,-.17,-.44,.25,-.8,0]]}},
  daub:{say:'Painting on the rock',beat:1.7,f:s=>[[.02+.13*turn(s),.0+.07*sin(4*PI*s+.6),-.6+.02*cos(4*PI*s),.25+.2*sin(4*PI*s),.15*turn(s),-.2*turn(s)],over([.17,-.23,-.42,.15,.3,0])]},
  scrub:{say:'Scrubbing the rock',beat:.55,f:s=>[[.05+.12*turn(s),.0+.035*cos(2*PI*s),-.58,.35,.2,-.25*turn(s)],over([.14,-.05,-.6,.7,.1,0])]},
  door:{say:'Moving a door',f:s=>{const p=span(s,.15,.7),b=span(s,.8,1);return[[.2-.26*p+.2*b,-.1-.08*b,-.56+.1*b,.45,.35-.5*p,0],[-.0-.24*p,-.13-.08*b,-.56+.1*b,.45,.2-.5*p,0]]}},
  clamber:{say:'Climbing out',beat:1.1,f:s=>{const a=there(s),b=there(s+.5);return[[.15,-.2+.28*a,-.46-.06*a,.35+.45*a,.2,0],over([.15,-.2+.28*b,-.46-.06*b,.35+.45*b,.2,0])]}},
  tend:{say:'Lighting something',low:.3,bow:.3,f:s=>{const o=span(s,0,.4)-span(s,.8,1);return[[.12-.07*o,-.18+.04*o,-.42-.05*o,.1,.3*o,.25*o],over([.12-.04*o,-.22+.02*o,-.42-.05*o,.25,.35,0])]}},
  /* ---- what his arms do by themselves. s goes with how far he has gone, or with the time if he keeps still ---- */
  swim:{say:'Swimming',beat:1.5,still:1,f:s=>{const o=span(s,.3,.62)-span(s,.7,1),r=1-(span(s,.1,.3)-span(s,.62,1));return over_([.07+.27*o,-.15-.04*o,-.36-.26*(1-r)-.02*o,-.25,.15+.8*o,-.3-.5*o])}},
  scale:{say:'Climbing',still:1,f:s=>{const a=there(s),b=there(s+.5);return[[.17-.02*a,-.13+.22*a,-.5-.05*(1-a),.5+.35*a,.15,0],over([.17-.02*b,-.13+.22*b,-.5-.05*(1-b),.5+.35*b,.15,0])]}},
  crawl:{say:'Crawling',still:1,f:s=>{const a=there(s),b=there(s+.5),h=s=>.05*max(0,turn(s-.25));return[[.17,-.26+h(s),-.36-.24*a,-.3,.15,0],over([.17,-.26+h(s+.5),-.36-.24*b,-.3,.15,0])]}},
  run:{say:'Running',still:1,f:s=>{const w=turn(s);return[[.2-.05*max(0,w),-.24+.07*w,-.4-.1*w,.6+.25*w,.45,0],over([.2-.05*max(0,-w),-.24-.07*w,-.4+.1*w,.6-.25*w,.45,0])]}},
  // in a boat: a stroke on one side and then the other, or with bare hands over the side
  paddle:{fly:['drips',.2,-.3,-.7,.5],say:'Paddling',beat:1.5,still:1,grip:PADDLE,f:s=>{const c=cos(2*PI*s),side=c*(1.5-.5*c*c),pull=turn(2*s),dip=.5+.5*cos(4*PI*s);return[[.17*side,-.19-.05*dip,-.5+.1*pull,.2-.42*pull,0,.95*side],[-.08*side,-.05-.05*dip,-.44+.05*pull,.3,-.4,.5*side]]}},
  dabble:{fly:['drips',.1,-.3,-.6,.5],say:'Paddling with both hands',beat:1.1,still:1,low:.5,bow:.45,f:s=>{const a=2*PI*s;return[[.3,-.29+.06*cos(a),-.48+.13*sin(a),-.55+.3*sin(a),-.2,-.35],[-.3,-.29-.06*cos(a),-.48-.13*sin(a),-.55-.3*sin(a),.2,.35]]}},
  bail:{fly:['drips',.25,-.18,-.5,.62],say:'Scooping the water out',beat:1.6,still:1,low:.5,bow:.45,f:s=>{const u=there(s),o=turn(s);return[[.1+.12*u,-.34+.14*u,-.44-.04*o,-.3+.4*u,.1,-.8*u]]}},
  heave:{fly:['dust',0,-.35,-.75],say:'Pushing a boat along',still:1,low:.45,bow:.55,f:(s,p)=>{const w=.012*turn(s);return over_([.17,-.24+w,-.56,.25,.1,0])}},
  shoulder:{say:'Carrying a boat',still:1,low:.1,bow:.25,f:(s,p)=>{const w=.008*turn(s);return over_([.22,-.13+w,-.4,.75,.1,0])}},
  hollow:{fly:['chips',.05,-.32,-.75],say:'Hollowing out a trunk',beat:.95,two:.17,low:.45,bow:.5,f:s=>{const w=blow(s);return[[.06+.05*w,-.26+.28*w,-.56+.14*w,-1.35+1.9*w,.1,0]]}},
  draw:{say:'Pulling a sled',still:1,low:.12,bow:.3,f:(s,p)=>{const w=.014*turn(s);return[[.14,-.17+w,-.3,.7,-.3,.2],over([.17,-.24-w,-.36,.5,-.2,.1])]}},
  tow:{say:'Dragging a friend',still:1,low:.35,bow:.35,f:(s,p)=>{const w=.012*turn(s);return over_([.13,-.25+w,-.34,-.35,.2,0])}},
  angle:{say:'Fishing',still:1,two:.2,f:(s,p,b)=>{const w=b?.018*sin(p*31):.004*sin(p*1.3);return[[.13,-.18+w-(b?.03:0),-.46,.08+w*2-(b?.12:0),.1,0]]}},
  /* ---- weapons. Your own arms have their own way of doing these in camp.js, so here they are only for a friend ---- */
  jab:{say:'Stabbing',f:s=>{const h=there(s);return[[.23-.1*h,-.2+.08*h,-.42-.3*h,-.1*h,.12,0]]}},
  swipe:{say:'Swinging at something',f:s=>{const w=blow(clamp(.1+s*.9));return[[.1+.16*w,-.18+.32*w,-.6+.22*w,-.9+1.6*w,.1,0]]}},
  // round and round over his head, faster and faster, and one end let go
  whirl:{say:'Swinging something round',till:.75,f:s=>{const a=s*s*26,u=span(s,0,.15),t=span(s,.55,.75);return[[.2+.07*u*(1-t)*Math.cos(a),-.1+.32*u-.35*t,-.34+.07*u*(1-t)*Math.sin(a)-.35*t,.4+1.1*u-2*t,.1,.25*u*(1-t)*Math.cos(a)]]}},
  hurl:{say:'Throwing',till:.5,f:s=>{const b=span(s,0,.35),t=span(s,.38,.58);return[[.24-.1*t,-.15+.3*b-.2*t,-.36+.15*b-.42*t,.4+.6*b-1.5*t,.1,0]]}},
  shove:{say:'Pushing something away',f:s=>{const h=there(s);return over_([.14,-.2+.08*h,-.38-.26*h,.4,.1,0])}},
  splash:{say:'Splashing',f:s=>{const h=there(s);return over_([.14,-.28+.2*h,-.4-.2*h,-.4+.9*h,.12,0])}}};
function over_(q){return[q,over(q)]}
export const NAMES=Object.keys(MOVES);

// how each thing you can make is made. test-deeds.mjs fails if one is missing
const PAINTY='grind:stone:';
export const MAKING={knife:'knap:stone:flint',skybead:'knap:stone:skyiron',spear:'whittle:knife:stick',heartspear:'whittle:knife:core',bonespear:'whittle:knife:bone>tie:fibre:stick',tuskspear:'whittle:knife:stick>tie:fibre:stick',bigspear:'hew:axe>whittle:knife:stick>tie:fibre:stick',
  rack0:'lay:stick>tie:fibre:stick',rack1:'lay:stick>tie:fibre:stick',cape:'tie:fibre:cape',cloak:'cut:knife:rawhide>tie:fibre:cloak',coat:'cut:knife:bigrawhide>tie:fibre:coat',needle:'grind:stone:bone',shirt:'cut:knife:rawhide>sew:needle:sewing',leggings:'cut:knife:rawhide>sew:needle:sewing',shoes:'cut:knife:rawhide>sew:needle:sewing',hood:'cut:knife:rawhide>sew:needle:sewing',plated:'sew:needle:sewing',clawneck:'tie:sinew:clawneck',beadneck:'grind:flint:bone>tie:sinew:beadneck',toothband:'cut:knife:rawhide>sew:needle:sewing',skullhat:'cut:knife:rawhide>sew:needle:sewing',axe:'knap:stone:stone>tie:fibre:stick',
  fire:'lay:stone>lay:stick',heap:'lay:stick',split:'hew:axe',stick:'hew:axe',twigs:'break:stick:stick',firesticks:'whittle:stone:stick',bowdrill:'whittle:knife:stick>tie:fibre:bowdrill',fibre:'peel::bark>twist:fibre:fibre',tinder:'twist:fibre:tinder',rope:'twist:fibre:cord',bowl:'break:bark:bark>tie:fibre:bowl',mask:'cut:knife:bark>tie:fibre:mask',
  drum:'pound:axe:log>tie:fibre:drum',kindling:'whittle:knife:stick',basket:'weave:fibre:basket',stash:'lay:stick',stonepile:'lay:stone',shelf:'lay:stick>tie:fibre:stick',seat:'lay:log',bench:'hew:axe>tie:fibre:stick',chair:'tie:fibre:stick>lay:rawhide',bonechair:'tie:fibre:bigbone>lay:rawhide',mat:'weave:fibre:fibre',table:'hew:axe>lay:split>tie:fibre:stick',bonetable:'lay:bigbone>tie:fibre:bigbone',stonetable:'lay:stone>lay:slab',lamp:'pound:stone:stone',sled:'stake:bigbone>tie:fibre:stick>cut:knife:rawhide',rattle:'tie:fibre:bone',waterskin:'cut:knife:rawhide>tie:fibre:waterskin',hidepack:'cut:knife:rawhide>tie:fibre:rawhide',sling:'cut:knife:rawhide>tie:fibre:sling',dagger:'grind:stone:bone>tie:sinew:dagger',toothclub:'whittle:knife:stick>tie:sinew:toothclub',bolas:'tie:sinew:stone>tie:sinew:bolas',whistle:'whittle:knife:bone',flute:'whittle:knife:bone>grind:flint:flute',hammock:'weave:cord:cord>tie:cord:log',logbed:'hew:axe>lay:split>lay:fibre',bonebed:'lay:bigbone>tie:fibre:rawhide',rug:'lay:rawhide',bigrug:'lay:bigrawhide',logpile:'lay:stick',strips:'stake:stick>tie:fibre:stick',bed:'lay:fibre',cord:'twist:fibre:cord',gorge:'pound:stone:bone',line:'tie:gorge:cord',
  leister:'whittle:knife:gorge>tie:cord:stick',fishtrap:'weave:fibre:fishtrap',rod:'whittle:knife:stick>tie:cord:stick',net:'weave:cord:net',harpoon:'whittle:knife:tusk>tie:cord:stick',castnet:'weave:cord:castnet>tie:cord:stone',gillnet:'weave:cord:gillnet',noose:'tie:cord:stick',raft:'lay:log>tie:fibre:stick>tug:fibre>tie:fibre:stick',float:'tie:fibre:fibre>tug:fibre>tie:fibre:fibre',coracle:'weave:stick:fibre>weave:fibre:stick>cut:knife:rawhide>tie:fibre:rawhide',paddle:'whittle:knife:paddle',lure:'whittle:knife:bone',snare:'tie:cord:stick',deadfall0:'whittle:knife:stick>prop:log',deadfall1:'whittle:knife:stick>prop:slab',rawpot:'mould:grey',bellows:'whittle:knife:stick>sew:needle:rawhide',copperspear:'pound:stone:copper>tie:fibre:stick',copperblade:'pound:stone:copper>tie:fibre:knife',copperhead:'pound:stone:copper>tie:fibre:axe',snare1:'whittle:knife:stick>tie:cord:stick',deadfall2:'hew:axe>whittle:knife:stick>tie:fibre:cord>prop:log',javelin:'knap:stone:flint>whittle:knife:stick>tie:fibre:stick',thrower:'whittle:knife:stick>tie:fibre:stick',pit:'dig:stick',pitstore:'dig:stick',trench:'dig:stick',
  green:PAINTY+'fibre',orange:'hold:yellow',bone_black:PAINTY+'bone',crimson:PAINTY+'beetle',plum:PAINTY+'seed'};
// r: a line of MAKE in rules.js
export const making=r=>r.k==='spear'&&r.without?'grind:stick:stone':r.k==='cord'&&r.need.sinew?'twist:sinew:cord':r.up?'tie:cord:'+({trap:'fishtrap',net:'net',prong:'leister',barb:'spear',buoy:'buoy1'}[r.up]||'line'):MAKING[r.k]||'';
// a piece of a building, by what it takes. need: its line in PIECES in build.js
export const raising=K=>K.tent?'stake:stick>tie:fibre:stick>lay:rawhide':K.hut?'stake:bigbone>lift:bigbone>tie:fibre:bigbone':K.need.stone?'lay:stone':K.need.earth?'lay:earth>pound:earth':K.need.log?'lay:log>hew:axe':K.sort==='roof'||K.sort==='floor'||K.k==='ladder'?'lay:stick>tie:fibre:stick':'stake:stick>tie:fibre:stick';
// what somebody is seen to do when nobody said: by the sort of work alone
const USUAL={grab:'pick',cut:'cut:knife',hit:'chop:=',knap:'knap:stone:flint',whittle:'whittle:knife:stick',mud:'smear',touch:'hold:=',eat:'eat:=',sip:'sip:bowl',dig:'delve:stick'};

const seen=new Map;
// 'peel:knife:bark' taken apart, or null if there is no such movement
export function read(key){let q=seen.get(key);if(q!==undefined)return q;q=typeof key==='string'&&key?key.split('>').map(k=>{const[m,r='',l='']=k.split(':');return Object.hasOwn(MOVES,m)?{n:m,m:MOVES[m],r,l}:null}):null;if(q&&q.includes(null))q=null;if(seen.size>400)seen.clear();seen.set(key,q);return q}
export const usual=(how,key)=>read(key)?key:USUAL[how]||'pick';
// which part of it he is at, p seconds into T of them: {d: the part, s: how far through one go, p: seconds into the part, u: through the whole part}
export function at(L,p,T,beat){const n=L.length,i=n>1?clamp(floor(p/T*n),0,n-1):0,t=T/n,d=L[i],q=max(0,p-i*t),B=beat||d.m.beat,b=beat||B&&(isFinite(t)?t/max(1,round(t/B)):B);return{d,i,p:q,s:b?q/b%1:clamp(isFinite(t)?q/t:0),u:isFinite(t)?clamp(q/t):0}}
// seconds from one blow to the next, for the sound: it lands halfway through a go
export const pulse=(L,p,T)=>{const q=at(L,p,T),t=T/L.length,B=q.d.m.beat;return B?t/max(1,round(t/B)):0};
// Where the hands are: {R, L, r, l, grip}. What is in the right hand comes and goes, as it is picked up or laid down
export function pose(a,flag){const{d,s,p}=a,m=d.m,[R,L]=m.f(s,p,flag),out={R,L:L||null,r:s>=(m.from??-1)&&s<=(m.till??2)?d.r:'',l:d.l,grip:m.grip===1?LONG.includes(d.r)?ACROSS:BOTH:m.grip||null,rope:m.rope||null};
  // both hands on one shaft: the other is further down it
  if(m.two){const k=R[3]+(m.grip===DOWN?.5:-.35),q=m.two;out.L=[R[0]-.05,R[1]-q*cos(k)*.75-.01,R[2]-q*sin(k)*.75+.05,R[3],-.45,0]}return out}
