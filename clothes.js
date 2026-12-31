// Hides, and what you wear. Only rules, numbers and shapes: camp.js puts them in the world, life.js draws them on friends.
// There is no warrior in here, only somebody in thick hides with a heavy spear, and anybody can be that. It costs them: they are slower, louder and hotter, and tire sooner.
// The game calls all of it clothing, and never says what any of it is worth.
//
// What is real: fresh hide rots within days unless it is scraped and dried, and stretching it on sticks to dry is old and widespread. Dried hide in layers turns teeth and claws, does much less against a stab,
// and next to nothing against something heavy. Capes of plant fibre shed rain: the man found frozen in the Alps, some 5,300 years old, had one that may have been a cape or a mat.
// Guesses: every number, that the thick skins of the time would dry into something you could wear, and how well it stood up to teeth. Bony plates can't be cut off as a sheet, so animals that wear them give no hide.
const {min,max,round,sqrt}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),DAY=288;

/* ---------------- hides ---------------- */
// thin: hide 1 or 2 in toughness.js. thick: 3. from: the smallest animal worth skinning, in kg. per: kg for the first hide, and it goes up with the root of the weight, as skin does more or less
// fresh: how much of its first day a carcass can still be skinned in, and left: how much of it must not have been eaten. rots: seconds a fresh hide lasts unscraped
export const HIDE={from:8,thin:25,thick:160,most:5,fresh:.7*DAY,left:.3,rots:1.4*DAY,secs:6};
// which hide an animal gives, and how many: ['hide',2], or null. t is its line from toughness(), grow how grown it is
export function hideOf(t,grow=1){const kg=t.kg*max(.1,grow**3);if(kg<HIDE.from||t.hide<1||t.hide>3)return null;const thick=t.hide===3;if(thick&&kg<60)return null;return[thick?'bighide':'hide',clamp(round(sqrt(kg/(thick?HIDE.thick:HIDE.thin))),1,HIDE.most)]}
// a hide stretched on sticks: {k: 1 for a thick one, c: 1 once scraped, d: how dry, 0 to 1, t: how long it has hung}
export const RACK={dry:[150,290],fire:2.2,night:.45,wet:.6,scrape:[8,14],sticks:3};
// one moment of it. sun: 1 by day, 0 at night. rain and fire: 0 to 1. Gives false once it has rotted
export function drying(r,dt,{sun=1,rain=0,fire=0}){r.t+=dt;if(!r.c)return r.t<HIDE.rots;if(r.d<1)r.d=clamp(r.d+(rain>.1&&!fire?-rain*RACK.wet:(RACK.night+(1-RACK.night)*sun)*(1+(RACK.fire-1)*fire))*dt/RACK.dry[r.k?1:0]);return true}
export const stage=r=>r.d>=1?2:r.c?1:0;

/* ---------------- clothes ---------------- */
// warm: how much of the cold it keeps off. shed: how much of the rain. hot: how much worse the heat gets. guard: the share of a bite it takes, and most: the most it can take off any one, so what the biggest hunters do hardly changes
// pace: how fast you go in it, before its weight. puff: how much faster you tire. din: how loud you are
export const WEAR={
  cape:{warm:.14,shed:.55,hot:.05,guard:0,most:0,pace:1,puff:1.02,din:1.1},
  cloak:{warm:.36,shed:.4,hot:.3,guard:.14,most:.025,pace:.98,puff:1.05,din:1},
  coat:{warm:.42,shed:.45,hot:.75,guard:.5,most:.09,pace:.87,puff:1.1,din:1.35},
  // sewn. A shirt is closed all round, so it is warmer than a cloak, and lets more rain in at the neck
  shirt:{warm:.46,shed:.3,hot:.4,guard:.18,most:.03,pace:1,puff:1.04,din:1},plated:{warm:.42,shed:.5,hot:.85,guard:.62,most:.12,pace:.83,puff:1.14,din:1.5},
  leggings:{warm:.13,shed:.05,hot:.15,guard:.2,most:.025,pace:1,puff:1.02,din:1.05},shoes:{warm:.09,shed:0,hot:.05,guard:0,most:0,pace:1,puff:.95,din:.85},hood:{warm:.12,shed:.12,hot:.15,guard:0,most:0,pace:1,puff:1,din:1},
  // for show. Claws and shells knock together, and a skull is a skull
  toothband:{warm:.02,shed:0,hot:.03,guard:0,most:0,pace:1,puff:1,din:1.03},skullhat:{warm:.08,shed:.1,hot:.12,guard:0,most:0,pace:1,puff:1.02,din:1.05},clawneck:{warm:0,shed:0,hot:0,guard:0,most:0,pace:1,puff:1,din:1.1},beadneck:{warm:0,shed:0,hot:0,guard:0,most:0,pace:1,puff:1,din:1.08}};
// where things are worn, one on each, in the order friends are told of them. The bark mask goes on the head as well
export const SLOTS=['body','head','legs','feet','neck'];
// all that you have on, taken together
export function outfit(L){const o={...BARE};for(const k of L){const w=WEAR[k];if(!w)continue;for(const q of['warm','shed','guard'])o[q]=1-(1-o[q])*(1-w[q]);for(const q of['hot','most'])o[q]+=w[q];for(const q of['pace','puff','din'])o[q]*=w[q]}return o}
// Sinew: how many times you can pull some out of a carcass of so many kilos, and how much comes each time. Real: the long tendons of the back and legs, dried and split, are some of the oldest thread there is, and bone needles with eyes are about 50,000 years old. secs: how long that takes
export const SINEW={from:8,secs:2.8,each:2,fresh:480},sinewsOf=kg=>kg<SINEW.from?0:clamp(round(sqrt(kg/40)),1,4);
// how much of a pair of shoes ten metres on foot wears away
export const TREAD=.0012;
// Hides are no good in the rain (Vin). A plain dried hide keeps the first of it off, then drinks it up: it hangs heavy, stops keeping you warm, keeps you damp under it, and takes a long time to dry. Fat rubbed in keeps most of the water out until it wears off.
// Real: dried hide does soak and go limp, and people have long worked fat, oil and smoke into skins against the wet. Plant fibre sheds it, so the cape isn't in here. Guesses: every number
// wet: seconds of heavy rain that soak one through. greased: how much slower that is with fat in it. shed: what a greased one keeps off you. dry: seconds in the open, and by a fire. heavy: how much more it weighs. limp: how much of its warmth goes. clammy: how wet it keeps you. lasts: seconds of heavy rain the fat stands up to
export const SOG={of:['cloak','coat','shirt','plated'],wet:{cloak:70,coat:110,shirt:80,plated:120},greased:.2,shed:.8,dry:260,fire:75,heavy:.8,limp:.8,clammy:.45,lasts:700,fats:['tallow','grease','oil'],need:{cloak:1,coat:2,shirt:1,plated:2},again:.6};
// one moment of a hide: how wet it is, 0 to 1, and how much fat is in it. in_: how far up you the water comes, or 0 if it is in your bag and you're not swimming
export function sogging(wet,fat,k,dt,{rain=0,in_=0,fire=false,cold=0}){const keep=1-(1-SOG.greased)*fat;if(in_>.3)return[min(1,wet+dt*.15*in_*keep),max(0,fat-dt/SOG.lasts)];
  if(rain>.1&&!fire)return[min(1,wet+dt*rain/SOG.wet[k]*keep),max(0,fat-dt*rain/SOG.lasts)];return[max(0,wet-dt/(fire?SOG.fire:SOG.dry)*(fire?1:1-.65*cold)),fat]}
export const sheds=(w,wet,fat)=>max(w.shed*(1-wet),SOG.shed*fat*(1-.5*wet));
export const CLOTHES=Object.keys(WEAR),BARE={warm:0,shed:0,hot:0,guard:0,most:0,pace:1,puff:1,din:1};
// how well it stands up to each kind of harm
const TURNS={bite:1,claw:1.15,spike:.55,tusk:.5,knock:.35};
// what is left of a hit of k, and what it does to the clothes. fit: what state they are in, 1 new to 0 in rags
export function turned(w,fit,k,how){const off=min(k*w.guard*(TURNS[how]??1),w.most)*(.35+.65*fit);return{k:k-off,fit:max(0,fit-(w.guard?.5*min(k,.2)+.004:.7*k))}}
// what one more hide sewn over the holes puts right
export const PATCH={need:{cape:{fibre:4},cloak:{rawhide:1,fibre:1},coat:{bigrawhide:1,fibre:1},shirt:{rawhide:1,sinew:1},plated:{bigrawhide:1,sinew:1},leggings:{sinew:1},shoes:{sinew:1}},by:.6,below:.8,small:.5};

/* ---------------- shapes, in metres ----------------
   What friends see you in stands on the feet, facing along x, like the bodies in life.js: shoulders at about 1.45, waist at 1 */
export function wardrobe({T,paint,fuse,rnd}){const {cos,sin,PI}=Math;
  // rings from the neck down, [middle, height, front to back, side to side], open in front by gap
  function robe(rings,c,{gap=.5,rag=.03,n=22,fold=.05,seed=1,k=.16}={}){const P=[],I=[];rings.forEach(([x,y,a,b],j)=>{for(let i=0;i<=n;i++){const q=gap/2+(2*PI-gap)*i/n,f=1+fold*(j/rings.length)*sin(q*7+seed),last=j===rings.length-1;P.push(x+cos(q)*a*f,y+(last?rag*sin(i*2.7+seed)+rag*sin(i*5.1):0),sin(q)*b*f)}});
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const p=j*(n+1)+i,q=p+n+1;I.push(p,p+1,q,p+1,q+1,q)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return paint(g,c,k)}
  const tie=(y,r)=>paint(new T.TorusGeometry(r,.013,5,20).rotateX(PI/2).scale(.78,1,1).translate(0,y,0),'#b39a5a',.2);
  const frame=()=>{const L=[];const pole=(x0,y0,x1,y1,r)=>{const l=Math.hypot(x1-x0,y1-y0);L.push(paint(new T.CylinderGeometry(r*.8,r,l,6).rotateZ(-Math.atan2(x1-x0,y1-y0)).translate((x0+x1)/2,(y0+y1)/2,0),'#7a5a3c'))};pole(-.72,-.1,-.66,1.65,.028);pole(.72,-.1,.66,1.62,.028);pole(-.8,1.5,.8,1.53,.022);pole(-.8,.22,.8,.2,.022);return L};
  // a hide, legs and all, laced into the frame
  const blot=(x,y,q)=>.5+.25*sin(x*11+q)*cos(y*9-q*2)+.17*sin(x*23-y*17+q*3)+.08*sin(x*51+y*43);
  const sheet=(c,edge,thick,taut)=>{const n=40,m=7,C1=new T.Color(c),C2=new T.Color(edge),q=new T.Color,P=[],K=[],I=[],E=[],L=[];
    const out=i=>{const a=i/n*2*PI,leg=Math.exp(-(((Math.abs((a%(PI/2))-PI/4))/.2)**2))*.17;return[(.41+leg+.012*sin(i*2.3))*cos(a),(.47+leg*1.15+.012*sin(i*3.1))*sin(a)]};for(let i=0;i<n;i++)E.push(out(i));
    for(let j=0;j<=m;j++)for(let i=0;i<n;i++){const f=j/m,x=E[i][0]*f,y=E[i][1]*f,b=blot(x,y,thick?2:5);P.push(x,.86+y,(taut?.006:.022)*sin(x*13+y*6)*(1-f));q.copy(C1).lerp(C2,clamp(f**5*.75+(b-.5)*(thick?1.1:.8))).multiplyScalar(.82+.36*b);K.push(q.r,q.g,q.b)}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=j*n+i,r=j*n+(i+1)%n;I.push(p,p+n,r,r,p+n,r+n)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();for(const z of thick?[-.01,.01]:[0])L.push(g.clone().translate(0,0,z).toNonIndexed());
    for(let i=0;i<n;i+=3){const x=E[i][0],y=E[i][1]+.86,side=Math.abs(x)>.3,X=side?Math.sign(x)*.69:x,Y=side?y:y>.86?1.51:.21,l=Math.hypot(X-x,Y-y);L.push(paint(new T.CylinderGeometry(.005,.005,l,4).rotateZ(-Math.atan2(X-x,Y-y)).translate((x+X)/2,(y+Y)/2,0),'#b39a5a'))}return L};
  const roll=(c,r=.075,l=.42)=>fuse([paint(new T.CylinderGeometry(r,r*1.05,l,11).rotateZ(PI/2),c,.16),...[-.12,.12].map(x=>paint(new T.TorusGeometry(r*1.06,.008,4,12).rotateY(PI/2).translate(x,0,0),'#b39a5a',.2))]);
  const S={hide:()=>roll('#7a4536',.07),bighide:()=>roll('#6e4238',.1,.5),rawhide:()=>roll('#b08a5c',.06),bigrawhide:()=>roll('#8a6a48',.09,.5),cape:()=>roll('#98863f',.08),cloak:()=>roll('#8d6840',.085),coat:()=>roll('#5f452e',.12,.5),
    on_cape(){const L=[robe([[0,1.5,.09,.1],[-.01,1.44,.15,.19],[-.02,1.2,.19,.245],[-.03,.93,.215,.27]],'#8f7f3f',{gap:.7,rag:.05,fold:.09,k:.3}),tie(1.47,.125)];
      // hanging strands, so it reads as fibre and not as skin
      for(let j=0;j<3;j++)for(let i=0;i<26;i++){const a=.4+(2*PI-.8)*(i+.5*(j%2))/26,u=[.16,.195,.215][j],w=[.205,.25,.272][j],h=.34;L.push(paint(new T.ConeGeometry(.017,h,3).rotateX(PI).rotateY(a).translate(-.015+cos(a)*u,1.33-j*.18+rnd(-.02,.02),sin(a)*w),['#a4934c','#857638','#b09f58'][(i+j)%3],.2))}return fuse(L)},
    on_cloak:()=>fuse([robe([[0,1.51,.1,.11],[-.01,1.45,.165,.205],[-.03,1.22,.2,.255],[-.06,.93,.22,.265],[-.09,.62,.225,.255]],'#8d6840',{gap:.85,rag:.05,fold:.07}),robe([[0,1.53,.115,.125],[-.01,1.45,.18,.225],[-.02,1.36,.19,.24]],'#6b4a2c',{gap:.6,rag:.03}),tie(1.49,.13)]),
    // two layers of thick hide, belted, with pads on the shoulders and forearms bare so you can throw a spear
    on_coat(){const L=[robe([[0,1.5,.12,.13],[0,1.43,.185,.215],[0,1.22,.215,.255],[0,1.03,.2,.225],[0,.8,.235,.265],[0,.6,.25,.28]],'#5f452e',{gap:.18,rag:.03,fold:.03}),robe([[0,1.47,.17,.185],[0,1.38,.215,.25],[0,1.14,.235,.27]],'#4b3522',{gap:.25,rag:.025,fold:.03,seed:4}),robe([[0,1.0,.22,.24],[0,.82,.255,.285]],'#4b3522',{gap:.5,rag:.03,seed:2}),tie(1.03,.235),tie(1.5,.15)];
      for(const s of[1,-1])L.push(paint(new T.SphereGeometry(.115,10,7,0,2*PI,0,1.75).scale(1.05,.62,1).rotateX(s*.42).translate(0,1.42,s*.225),'#6d5036',.15));return fuse(L)},
    // the end of it, on your own arm
    cuff_cloak:()=>paint(new T.CylinderGeometry(.075,.062,.2,12,2,true).rotateX(PI/2).translate(0,-.012,.32),'#8d6840',.18),cuff_coat:()=>fuse([paint(new T.CylinderGeometry(.075,.062,.26,12,2,true).rotateX(PI/2).translate(0,-.012,.27),'#5f452e',.18),...[.17,.27,.36].map(z=>paint(new T.TorusGeometry(.064+(z-.14)*.05,.007,4,14).translate(0,-.012,z),'#b39a5a',.2))]),
    // {rack}{thick}{how far on}
    rack00:()=>fuse([...frame(),...sheet('#7d4a3a','#4a2a20')]),rack01:()=>fuse([...frame(),...sheet('#a5856a','#7a5a42',0,1)]),rack02:()=>fuse([...frame(),...sheet('#a98350','#6d4c2b',0,1)]),
    rack10:()=>fuse([...frame(),...sheet('#5c3a2e','#34211a',1)]),rack11:()=>fuse([...frame(),...sheet('#83664f','#563f30',1,1)]),rack12:()=>fuse([...frame(),...sheet('#7b5a38','#46301d',1,1)])};
  const HIDE1='#87643f',HIDE2='#6f5033',LACE='#cdb988';
  // a tube down a limb, open at both ends: rings are [x, y, front to back, side to side]
  const tube=(rings,c,o={})=>robe(rings,c,{gap:.001,rag:.008,n:14,fold:.04,k:.14,...o});
  const lace=(x0,y0,x1,y1,z,n)=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n;return paint(new T.CylinderGeometry(.0035,.0035,.045,4).rotateX(PI/2).rotateY(i%2?.5:-.5).rotateZ(PI/2).translate(x0+(x1-x0)*t,y0+(y1-y0)*t,z),LACE,.1)});
  // a curved claw hanging down, or standing up if up is 1
  const claw=(l,c)=>{const L=[];for(let i=0;i<4;i++){const r=l*.16*(1-i/4.6);L.push(paint(new T.CylinderGeometry(r,r*.72,l*.3,6).rotateZ(-.18*i).translate(l*.035*i*i,-l*.26*i-l*.13,0),c,.1))}return L};
  // a string round the neck, with things on it. y: how far down it hangs in front
  const string=(n,thing)=>{const L=[];const at=a=>[.03+cos(a)*(.115+.035*max(0,cos(a))),1.475-.11*max(0,cos(a))**1.5,sin(a)*.125];for(let i=0;i<28;i++){const a=i/28*2*PI,p=at(a),q=at(a+2*PI/28),d=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]),l=d.length();L.push(paint(new T.CylinderGeometry(.004,.004,l,4).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).translate((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2),LACE,.1))}
    for(let i=0;i<n;i++){const a=(i-(n-1)/2)*(1.9/n),p=at(a);for(const g of thing(i))L.push(g.rotateY(-a).translate(p[0]+.012,p[1],p[2]))}return fuse(L)};
  const shells=i=>i%3===1?[paint(new T.SphereGeometry(.013,8,6).translate(0,-.014,0),i%2?'#efe6d8':'#5a4350',.06)]:[paint(new T.SphereGeometry(.02,8,6,0,2*PI,0,PI/2).rotateZ(-PI/2).scale(.5,1.1,1).translate(0,-.022,0),i%2?'#c9b08a':'#d9cbb2',.2)];
  Object.assign(S,{sinew:()=>fuse(Array.from({length:7},(_,i)=>paint(new T.CylinderGeometry(.003,.0022,.24,4).rotateZ(.08*sin(i*2.1)).rotateX(.09*cos(i*1.7)).translate(.008*cos(i*.9),0,.008*sin(i*.9)),i%2?'#dccdaa':'#c9b48c',.12))),
    needle:()=>fuse([paint(new T.CylinderGeometry(.0045,.0008,.1,6),'#e0d3b2',.08),paint(new T.TorusGeometry(.005,.002,4,8).translate(0,.054,0),'#e0d3b2',.08)]),
    shirt:()=>roll(HIDE1,.085,.46),plated:()=>fuse([roll('#5f452e',.13,.52),...[-.17,-.06,.06,.17].map(x=>paint(new T.BoxGeometry(.075,.018,.09).translate(x,.135,0),'#a39272',.2))]),leggings:()=>roll(HIDE2,.07,.44),hood:()=>roll(HIDE2,.07,.26),
    shoes:()=>fuse([1,-1].flatMap(s=>[S.foot_shoes().translate(0,.09,s*.07)])),
    // what he is at work on: two pieces of hide held edge to edge, half sewn
    sewing(){const half=(x0,x1,c)=>{const g=new T.PlaneGeometry(x1-x0,.26,8,8).translate((x0+x1)/2,.06,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),e=Math.abs(x)/.17;p.setX(i,x*(1+.07*sin(y*31)*e));p.setY(i,y-.05*e*e+.012*sin(x*40)*(y>.1?1:-1));p.setZ(i,-.55*x*x*4+.012*sin(y*24+x*9))}g.computeVertexNormals();return paint(g,c,.2)};
      return fuse([half(-.17,.004,HIDE1),half(-.004,.17,HIDE2),...lace(0,.18,0,-.02,.006,7)])},
    // round the head, which is centred on .05, 1.69
    on_hood:()=>fuse([paint(new T.SphereGeometry(.128,16,10,.62,2*PI-1.24,0,PI*.72).rotateY(PI).scale(.98,1.06,.92).translate(.035,1.7,0),HIDE2,.16),tube([[.025,1.64,.1,.105],[.01,1.54,.125,.15],[-.01,1.45,.16,.215]],HIDE2,{gap:.8,rag:.02}),tie(1.545,.12)]),
    on_toothband(){const L=[paint(new T.CylinderGeometry(.101,.104,.036,20,1,true).scale(.98,1,.92).translate(.045,1.755,0),HIDE2,.15)];for(let i=0;i<11;i++){const a=(i-5)*.3;for(const g of claw(.085-.004*Math.abs(i-5),i%2?'#d9cba8':'#3d332a'))L.push(g.rotateZ(PI).rotateY(-a).translate(.045+cos(a)*.101,1.755,sin(a)*.095))}return fuse(L)},
    on_clawneck:()=>string(9,i=>claw(.075-.005*Math.abs(i-4),i%3?'#3d332a':'#d9cba8')),on_beadneck:()=>string(15,shells),
    clawneck:()=>S.on_clawneck().translate(-.03,-1.42,0),beadneck:()=>S.on_beadneck().translate(-.03,-1.42,0),toothband:()=>S.on_toothband().translate(-.045,-1.75,0),
    on_shirt:()=>fuse([robe([[0,1.5,.085,.095],[0,1.44,.155,.185],[0,1.25,.165,.19],[-.005,1.05,.15,.175],[-.01,.9,.165,.19],[-.01,.74,.185,.21]],HIDE1,{gap:.001,rag:.025,fold:.04}),...lace(.165,1.4,.165,1.12,0,8),tie(1.02,.178)]),
    // the coat, with rows of plates over the shoulders, chest and back
    on_plated(){const L=[S.on_coat()];for(const[y,a,b,n]of[[1.36,.222,.257,11],[1.26,.232,.264,12],[1.16,.24,.274,12]])for(let i=0;i<n;i++){const q=.32+(2*PI-.64)*i/(n-1);L.push(paint(new T.BoxGeometry(.022,.098,.118).rotateZ(.1).rotateY(-q).translate(cos(q)*a,y,sin(q)*b),['#a39272','#94835f','#b1a07e'][(i+n)%3],.22),paint(new T.ConeGeometry(.018,.02,5).rotateZ(-PI/2).rotateY(-q).translate(cos(q)*(a+.018),y,sin(q)*(b+.018)),'#8a7a58',.15))}return fuse(L)},
    // from the hip, the knee and the ankle down, so that each part goes with its own bone
    thigh_leggings:()=>fuse([tube([[0,.0,.088,.084],[.006,-.14,.084,.08],[.012,-.3,.07,.066],[.018,-.43,.06,.058]],HIDE2),...lace(.004,-.05,.014,-.38,.078,6)]),shin_leggings:()=>fuse([tube([[0,.02,.061,.059],[-.012,-.12,.064,.06],[-.02,-.26,.052,.05],[-.026,-.36,.05,.048]],HIDE2),...lace(-.004,-.03,-.024,-.32,.058,5)]),
    foot_shoes:()=>fuse([paint(new T.SphereGeometry(1,14,9).scale(.138,.048,.056).translate(.045,-.05,0),HIDE1,.16),tube([[-.004,.055,.05,.048],[-.002,.0,.049,.047],[.0,-.05,.058,.05]],HIDE1,{rag:.012}),paint(new T.TorusGeometry(.05,.005,5,16).rotateX(PI/2).translate(-.003,.02,0),LACE,.12)])});
  S.cuff_shirt=S.cuff_cloak;S.cuff_plated=S.cuff_coat;S.rack0=S.rack00;S.rack1=S.rack10;return S}
