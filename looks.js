// What you look like (Vin): the frame of your body, your head, skin, hair and beard. It is only looks. How strong, fit or heavy you are is chosen in who.js and grows with what you do.
// A look is a short list of whole numbers, one for each part below, in that order. It goes over the network and into saved games like that, so new choices go on the end of each list.
const {abs,exp,min,max,floor}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},gs=(v,s)=>exp(-v*v/(s*s));
// sh, chest, waist, hip: how much wider there than the plain body. limb: metres thicker all round. neck: thicker. bust: metres
export const FRAMES=[
{n:'Man, ordinary',sh:0,chest:0,waist:0,hip:0,limb:0,neck:0,bust:0},
{n:'Man, lean',sh:-.1305,chest:-.1885,waist:-.232,hip:-.12,limb:-.0087,neck:-.1,bust:0},
{n:'Man, broad',sh:.29,chest:.29,waist:.174,hip:.04,limb:.013,neck:.22,bust:0},
{n:'Woman, ordinary',sh:-.203,chest:-.145,waist:-.1885,hip:.12,limb:-.0072,neck:-.16,bust:.024},
{n:'Woman, lean',sh:-.2755,chest:-.19,waist:-.23,hip:0,limb:-.013,neck:-.22,bust:.016},
{n:'Woman, broad',sh:.029,chest:.087,waist:.087,hip:.24,limb:.0058,neck:-.04,bust:.03}];
// tall, wide: the whole head. nose: further out. wing: wider. hook: a bump on the bridge. jaw: wider at the bottom. chin, brow, cheek: further out. All in metres but tall, wide and jaw
// Each also has a picture of its skin seen from straight in front, in grey, that the skin tone colours: faces/head-0.webp for the first and so on. To swap one, put another file of that name there. 512 dots are .26 m, with the middle of the head in the middle.
export const PIC={at:i=>'faces/head-'+i+'.webp',wide:.26,grey:.52};
export const HEADS=[
{n:'Plain',tall:1,wide:1,nose:0,wing:0,hook:0,jaw:0,chin:0,brow:0,cheek:0},
{n:'Long',tall:1.06,wide:.94,nose:.0075,wing:-.0015,hook:.003,jaw:-.075,chin:.006,brow:0,cheek:-.0015},
{n:'Round',tall:.96,wide:1.07,nose:-.006,wing:.003,hook:-.003,jaw:.15,chin:-.0075,brow:-.003,cheek:.0045},
{n:'Square',tall:.99,wide:1.03,nose:.0015,wing:.003,hook:0,jaw:.3,chin:.0105,brow:.0075,cheek:0},
{n:'Fine',tall:1,wide:.95,nose:-.0075,wing:-.0037,hook:-.003,jaw:-.225,chin:-.0015,brow:-.0075,cheek:.006},
{n:'Hooked nose',tall:1.02,wide:.97,nose:.009,wing:0,hook:.009,jaw:0,chin:-.001,brow:.002,cheek:.001},
{n:'Broad nose',tall:.99,wide:1.02,nose:.0015,wing:.0105,hook:-.006,jaw:.075,chin:.003,brow:.0015,cheek:.0045},
{n:'Heavy brow',tall:.97,wide:1.04,nose:.004,wing:.005,hook:.001,jaw:.14,chin:-.006,brow:.013,cheek:.002},
{n:'High cheeks',tall:1.01,wide:1,nose:-.003,wing:-.0015,hook:0,jaw:-.15,chin:.003,brow:-.003,cheek:.0135}];
export const SKINS=[['Darkest','#3b2217'],['Very dark','#54311f'],['Dark','#6f4430'],['Brown','#8a5a3c'],['Light brown','#a87350'],['Tan','#bd8a66'],['Light','#cf9d7c'],['Pale','#dfb395']].map(([n,c])=>({n,c}));
// cover: how much of the scalp still has hair. thick: how far it stands out. wild: how uneven. side: how much further forward past the ears. back: what hangs behind
export const HAIRS=[
{n:'Short',cover:1,thick:1,wild:1},
{n:'Shaved',cover:.5,thick:0,wild:0},
{n:'None',cover:0,thick:0,wild:0},
{n:'Thin on top',cover:1,thick:.9,wild:1,bare:1},
{n:'Shaggy',cover:1,thick:1.6,wild:2,side:.14},
{n:'Long',cover:1,thick:1.25,wild:1.2,side:.24,back:'long'},
{n:'Tied back',cover:1,thick:.6,wild:.6,back:'tail'},
{n:'In a knot',cover:1,thick:.7,wild:.7,back:'knot'}];
export const TINTS=[['Black','#120d0a'],['Dark brown','#2a1a10'],['Brown','#4b301c'],['Red','#5e2a14'],['Fair','#a67c43'],['Grey','#77716a'],['White','#c9c4ba']].map(([n,c])=>({n,c}));
export const BEARDS=[{n:'None',cover:0,thick:0},{n:'Stubble',cover:.42,thick:0},{n:'Short',cover:1,thick:.8},{n:'Full',cover:1,thick:1.1,drop:.022},{n:'Long',cover:1,thick:1.1,drop:.075}];
// what can be chosen, in the order a look keeps them
export const PARTS=[['Body',FRAMES],['Head',HEADS],['Skin',SKINS],['Hair',HAIRS],['Hair colour',TINTS],['Beard',BEARDS]];
// a look from a saved game or another phone, made safe, or null
// Somebody picked from the people in crowd.js has their name there on the end as well, as their face is their own. The rest of it is still up to whoever picked them
export const ONE=/^p\d{4}-[0-9a-f]{6}$/;
export const cleanLook=a=>Array.isArray(a)&&(a.length===PARTS.length||a.length===PARTS.length+1&&typeof a[6]==='string'&&ONE.test(a[6]))&&PARTS.every(([,L],i)=>Number.isInteger(a[i])&&a[i]>=0&&a[i]<L.length)?[...a]:null;
export const turn=(a,i,d)=>{const n=PARTS[i][1].length,o=[...a];o[i]=(o[i]+d+n)%n;return o};
// anybody at all. Mostly no beard on a woman, and grey hair is for a few
export function anyLook(rnd=Math.random){const a=PARTS.map(([,L])=>floor(rnd()*L.length));if(a[4]>4&&rnd()<.6)a[4]=floor(rnd()*3);if(a[0]>2)a[5]=0;return a}
// for whoever draws a head: what a look changes in it. C makes a colour
export function person(a,C){const h=HAIRS[a[3]],b=BEARDS[a[5]];return{skin:C(SKINS[a[2]].c),hair:C(TINTS[a[4]].c),beard:b.cover>0,cut:h,brd:b,face:HEADS[a[1]],pic:a[1],who:a[6],pale:a[2]>5}}
// The same head pulled into another shape. x forward, y up, z across, each -1 to 1 on the plain head; p is where that point of it lies, in metres, and is changed. The mouth and the eyes stay where they are
export function mould(f,x,y,z,p){if(!f)return p;const a=abs(z),s=z<0?-1:1;p[2]*=1+f.jaw*ss(-.36,-.68,y)*ss(-.6,.1,x);if(x>0){const N=gs(z,.19)*(y>-.14?gs(y+.14,.25):gs(y+.14,.09));
  p[0]+=f.nose*N+f.hook*gs(z,.12)*gs(y-.02,.09)+f.chin*gs(y+.76,.17)*gs(z,.38)+f.brow*gs(y-.27,.09)*ss(.78,.55,a)+f.cheek*.5*gs(a-.55,.18)*gs(y+.1,.17);p[2]+=s*(f.wing*gs(a-.14,.08)*gs(y+.18,.08)+f.cheek*gs(a-.6,.18)*gs(y+.1,.17))}return p}
// The plain body made into another frame. P: its points, N: which way each faces, arm: how far each belongs to an arm, limb: and to any limb. z is across
export function build(f,P,N,arm,limb){for(let i=0;i<P.length;i+=3){let x=P[i],y=P[i+1],z=P[i+2];if(y>1.56)continue;const A=arm(i/3),L=limb(i/3),s=z<0?-1:1,k=f.sh*gs(y-1.41,.1)+f.chest*gs(y-1.25,.13)+f.waist*gs(y-1.08,.1)+f.hip*gs(y-.88,.2),n=f.neck*gs(y-1.53,.05),b=f.bust&&x>0?f.bust*gs(y-1.275,.07)*gs(abs(z)-.062,.05)*(1-A):0;
  // an arm goes out with the shoulder it hangs from, and keeps its own shape
  P[i]=x*(1+(k*.7+n)*(1-A))+b+N[i]*f.limb*L;P[i+2]=(z*(1+k+n))*(1-A)+(z+s*.15*f.sh)*A+N[i+2]*f.limb*L}return P}
