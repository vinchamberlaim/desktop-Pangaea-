// Things worth having for their own sake: skulls and claws off the animals, what the sea and the rivers wash out, and a few things to furnish a home with.
// They do nothing but look good. Every kind is an ordinary thing in THINGS, so bags, stashes, bodies and friends' phones know what to do with them.
// A skull is drawn from the same outline as the animal it came off (planOf in life.js), so no two kinds look the same.
import {THINGS,KILOS,STUFF,spotLuck} from './rules.js?v=1920300000';
import {BIG} from './cast.js?v=1920300000';
import {HOME,joinery,living} from './home.js?v=1920300000';
const {sin,cos,PI,hypot,min,max,abs,floor,round}=Math,M=1/22,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>min(b,max(a,v));

/* ---------------- what there is ---------------- */
// Which plans of animal have a skull to take. What lives in the water isn't in it, as nothing dead in the water can be reached
const HEADS=/^(thero|raui|rauiq|popo|sauro|saurq|cursor|phyto|aeto|dicyno|cyno|amph|lizard|drep|glider|turtle|ptero)$/;
// The other part worth taking, by plan: what it is called, and how long it is for each metre of animal. from: the smallest animal it is offered on
export const PARTS={claw:{n:'claw',many:'claws',of:/^(thero|raui|rauiq|sauro|saurq|drep)$/,long:.017,from:1.8},plate:{n:'bony plate',many:'bony plates',of:/^(aeto|phyto)$/,long:.05,from:1.5},shell:{n:'shell',many:'shells',of:/^turtle$/,long:.55,from:.2}};
// Found lying about, the same for everybody. sea: how likely on a beach, bank: by fresh water, land: anywhere else. All are of the time, or were already old:
// trilobites and sea lilies had been stone for longer than the dinosaurs have been gone. rare finds are far apart on purpose
export const CURIOS={
  snailshell:{n:'sea snail shell',many:'sea snail shells',sea:.024,bank:0,land:0},clamshell:{n:'ribbed clam shell',many:'ribbed clam shells',sea:.026,bank:0,land:0},coilshell:{n:'big coiled shell',many:'big coiled shells',sea:.012,bank:0,land:0},
  sharktooth:{n:'shark tooth',many:'shark teeth',sea:.012,bank:0,land:0},backbone:{n:'round bone from something huge',many:'round bones from something huge',sea:.008,bank:0,land:0},
  curvedtooth:{n:'curved tooth',many:'curved teeth',sea:0,bank:.018,land:.005},trilobite:{n:'stone with a creature in it',many:'stones with a creature in them',sea:.005,bank:.009,land:.003},starstone:{n:'stone full of stars',many:'stones full of stars',sea:.006,bank:.011,land:.003},
  crystal:{n:'clear crystal',many:'clear crystals',sea:0,bank:.009,land:.0045},banded:{n:'banded stone',many:'banded stones',sea:.008,bank:.013,land:.004},
  // off a beetle he has caught, never lying about
  wingcase:{n:'shiny beetle shell',many:'shiny beetle shells',sea:0,bank:0,land:0},
  // fallen out of the sky, and never lying about anywhere else: see skyfall.js. The heavy one is iron. Nothing says so. Vin: a bit of it is a curiosity and no use for tools, so all it makes is a bead
  skyiron:{n:'strangely heavy black stone',many:'strangely heavy black stones',sea:0,bank:0,land:0},skystone:{n:'burnt stone from the sky',many:'burnt stones from the sky',sea:0,bank:0,land:0},skybead:{n:'bright bead',many:'bright beads',sea:0,bank:0,land:0},
  // out of shellfish he has opened: see dive.js. The dark ones are from fan shells, whose living kin make brown and black pearls
  pearl:{n:'pearl',many:'pearls',sea:0,bank:0,land:0},darkpearl:{n:'dark pearl',many:'dark pearls',sea:0,bank:0,land:0}};
// To make, and stand in a home: see home.js
export const FURNITURE=HOME;
export const ROWS=Object.fromEntries(BIG.filter(r=>HEADS.test(r[1])).map(r=>[r[0],r]));
// how long a head is for each metre of animal. Only for what it weighs: the shape itself comes from the animal's own outline
const SHARE={dicyno:.2,amph:.28,phyto:.24,raui:.17,rauiq:.17,cyno:.2,ptero:.22},heft=l=>+(12*l**2.6).toFixed(2);
const PRIZES=new Set;
{const add=(k,n,many,kg,cap=2,o={})=>{THINGS[k]={n,many,cap,...o};KILOS[k]=max(.02,kg);PRIZES.add(k)};
  for(const id in ROWS){const r=ROWS[id];add('skull_'+id,id+' skull',id+' skulls',heft(r[2]*(SHARE[r[1]]||.12)));for(const k in PARTS){const q=PARTS[k];if(q.of.test(r[1])&&r[2]>=q.from)add(k+'_'+id,id+' '+q.n,id+' '+q.many,k==='claw'?.03:heft(r[2]*q.long*(k==='shell'?.8:1)),k==='claw'?6:k==='plate'?8:2)}}
  for(const k in CURIOS)add(k,CURIOS[k].n,CURIOS[k].many,k==='backbone'?2:k==='skyiron'?1.6:k==='skystone'?.7:/wingcase|pearl|skybead/.test(k)?.02:.2,/pearl|skybead/.test(k)?12:4,{back:2880})}
// how many come off one animal
export const OFF={claw:3,plate:4};
export const isPrize=k=>PRIZES.has(k),kindOf=k=>k.split('_')[0],
  // what can be taken off an animal of this kind: [the skull, and perhaps something else]
  partsOf=id=>['skull',...Object.keys(PARTS)].map(k=>k+'_'+id).filter(isPrize);
export const LIMIT=160;

// Which animal an old skeleton was. One that is worked out from the place alone, so that all phones agree. Tusked skulls are all Placerias, as in the real bone bed
const DIED=Object.values(ROWS).filter(r=>r[2]>=1.8&&r[2]<=5&&/^(thero|raui|sauro|cursor|popo|aeto|phyto|dicyno)$/.test(r[1])&&r[3]==='U');
export const whose=(x,z,tusked)=>tusked?'Placerias':DIED[floor(spotLuck(x,z,63.17)*DIED.length)%DIED.length][0];

/* one chance in each square of the ground, as in looseAt in rules.js. here(x,z) is null where nothing can lie, and otherwise has sea and bank in it */
const h1=(i,j,k)=>{const s=sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-floor(s)};
export function curioAt(i,j,CELL,here){const x=(i+.1+.8*h1(i,j,81))*CELL,z=(j+.1+.8*h1(i,j,82))*CELL;let r=h1(i,j,83);if(r>.2)return null;const e=here(x,z);if(!e)return null;const w=e.sea?'sea':e.bank>0?'bank':'land';
  for(const k in CURIOS)if((r-=CURIOS[k][w])<0)return{k,x,z,a:h1(i,j,84)*6.283,s:.9+.3*h1(i,j,85),key:i+','+j+'c'};return null}

/* ---------------- shapes, in metres ----------------
   Everything faces along x and stands on y 0 */
export function finery({T,paint,fuse,lump,rod,plan}){
  const BONE='#a2946f',DARK='#241c15',TOOTH='#c9bd9a',ball=(x,y,z,a,b,c,k=BONE,s=.08)=>paint(new T.SphereGeometry(1,10,8).scale(a,b,c).translate(x,y,z),k,s);
  const spike=(p,d,r,k=TOOTH)=>{const l=hypot(...d)||1,g=new T.ConeGeometry(r,l,6).translate(0,l/2,0),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d).normalize());return paint(g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)).translate(...p),k,.06)};
  // a skin over a row of cross sections, [x, y, half width, half height]. flat: how flat it is underneath
  function hull(S,flat=.75,c=BONE,n=14){const N=S.length-1,g=new T.CylinderGeometry(1,1,1,n,N),p=g.attributes.position;for(let i=0;i<p.count;i++){const s=S[clamp(round((.5-p.getY(i))*N),0,N)],u=p.getX(i),v=p.getZ(i);p.setXYZ(i,s[0],s[1]+s[3]*(u>0?u:u*flat),s[2]*v)}g.computeVertexNormals();return paint(g,c,.07)}
  const between=(P,n)=>Array.from({length:n},(_,i)=>{const t=i/(n-1)*(P.length-1),j=min(P.length-2,floor(t)),f=t-j;return P[j].map((v,q)=>lerp(v,P[j+1][q],f*f*(3-2*f)*.5+f*.5))});
  const long_={};
  function skull(id){const row=ROWS[id],P=plan(row),E=P.sp.length-1,k=row[2]/P.len,H=P.sp.slice(P.hb,E+1).map(p=>p.slice()),x0=H[0][0],x1=H.at(-1)[0],L=x1-x0,mouth=(P.jaw?P.jaw[0][1]:H[0][1]-H[0][3]*.5),L_=[];
    const S=between(H,17).map(([x,y,w,h],i)=>{const t=i/16;return[x,y+h*.1,w*(.86-.1*sin(t*PI)),h*(i?.84:.7)]}),at=x=>{let j=0;while(j<15&&S[j+1][0]<x)j++;const t=clamp((x-S[j][0])/(S[j+1][0]-S[j][0]||1));return S[j].map((v,q)=>lerp(v,S[j+1][q],t))};
    L_.push(hull(S));
    const e=P.eye||[x0+L*.35,H[1][1]+H[1][3]*.6,H[1][2],L*.05],c=at(e[0]),r=max(e[3]*1.35,L*(P.tusks?.1:.055));
    for(const s of[1,-1]){const hole=(x,up,a,b)=>{const q=at(x);L_.push(ball(x,q[1]+q[3]*up,s*q[2]*Math.sqrt(max(.1,1-up*up))*.9,a,b,q[2]*.13,DARK,.05))};
      // the eye socket with its rim, the opening behind it where the jaw muscle went, and the nostril. Dinosaurs and croc relatives have one more in front of the eye
      const up=clamp((e[1]-c[1])/c[3],-.1,.8),z=s*c[2]*Math.sqrt(1-up*up)*.93;L_.push(paint(new T.TorusGeometry(r*1.05,r*.2,6,14).rotateX(P.slick?-s*1.1:0).translate(e[0],c[1]+up*c[3],z),BONE,.08),ball(e[0],c[1]+up*c[3],z,r,r,r*.7,DARK,.05));
      if(!P.shell&&!P.slick){const X=max(x0+L*.08,e[0]-r*2.5);hole(X,.25,r*.75,min(r*1.05,at(X)[3]*.45))};if(/^(thero|raui|rauiq|sauro|saurq|cursor|popo|aeto|ptero)$/.test(row[1]))hole(lerp(e[0],x1,.38),.12,L*.075,at(lerp(e[0],x1,.38))[3]*.4);if(row[1]!=='phyto')hole(lerp(e[0],x1,.84),.42,L*.03,L*.02)}
    // the lower jaw follows the underside of the skull and hangs a little open
    if(P.jaw){const J=between(P.jaw,7),a=J[0],under=x=>{const q=at(clamp(x,x0,x1));return q[1]-q[3]*.62};for(const s of[1,-1])L_.push(hull(J.map(([x,y,w,h])=>[x,under(x)-h*.7-max(0,x-a[0])*.09,h*.5+w*.12,h*.85]),1,BONE,8)),L_.at(-1).attributes.position.array.forEach((v,i,A)=>{if(i%3===2)A[i]=v+s*max(0,at(clamp(A[i-2],x0,x1))[2]*.72)})}
    if(P.teeth){const[a,b,,,l0,n]=P.teeth;for(const s of[1,-1])for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(a,b,t),q=at(x),l=min(l0*1.15,q[3]*1.1);L_.push(spike([x,q[1]-q[3]*.5,s*q[2]*.82],[-l*.2,-l*(1.1-.3*t),0],l*.2))}}
    if(P.tusks&&P.o.tusk!==0)for(const s of[1,-1])L_.push(spike([P.sp[10][0]-.02,P.sp[10][1]+.0,s*.085],[.07,-.25,s*.03],.036));
    if(P.o.crest)for(const s of[1,-1])L_.push(ball(lerp(x0,x1,.42),at(lerp(x0,x1,.42))[1]+at(lerp(x0,x1,.42))[3]*1.05,s*.02,L*.2,.028*P.o.crest+.01,.005));
    return stand(fuse(L_),k,x0,x1,id)}
  // sat on the ground, in the middle, at its own size. A few heads are so small that they are drawn at 5 cm, or nobody would find them again
  function stand(g,k,x0,x1){const l=(x1-x0)*k,s=k*max(1,.05/l);g.computeBoundingBox();const b=g.boundingBox;return g.translate(-(b.min.x+b.max.x)/2,-b.min.y,0).scale(s,s,s)}
  const hook=(l,r,c)=>{const n=9,S=Array.from({length:n},(_,i)=>{const t=i/(n-1),a=t*1.5;return[l*.75*sin(a),l*.75*(cos(a)-1)+l*.72,r*(1-t*.96)*.62,r*(1-t*.96)]});return hull(S,1,c,9)};
  const part=(k,id)=>{const row=ROWS[id],l=row[2]*PARTS[k].long;return k==='claw'?hook(max(.06,l),max(.06,l)*.26,'#3d332a'):k==='shell'?fuse([paint(new T.SphereGeometry(l*.5,16,8,0,2*PI,0,PI/2).scale(1,.62,.8),'#8d7a52',.25),paint(new T.CylinderGeometry(l*.5,l*.46,l*.05,16).scale(1,1,.8),'#b7a27a',.12)]):
    fuse([paint(new T.BoxGeometry(l*.7,l*.12,l*1.15,4,1,6).translate(0,l*.08,0),'#a3936f',.28),...(/Desmatosuchus|Longosuchus|Lucasuchus|Rioarribasuchus|Paratypothorax/.test(id)?[spike([0,l*.1,l*.3],[l*.15,l*.6,l*.35],l*.16,'#b5a680')]:[lump(l*.12,'#b5a680',.8).translate(0,l*.16,0)])])};
  const coil=(R,turns,r,flat,c,tall=0)=>{const n=round(turns*13);return Array.from({length:n},(_,i)=>{const t=i/n,q=R*(1-t)**1.35,a=t*turns*2*PI;return paint(new T.SphereGeometry(1,8,6).scale(q*r*1.25,q*r*flat,q*r).rotateY(-a).translate(cos(a)*q,q*r*flat*(tall?1:.95)+tall*t,sin(a)*q),c[i%c.length],.08)})};
  // a pearl is far too small to see across a room, so it is set out in half the shell it came from
  const inShell=(c,rim)=>fuse([paint(new T.SphereGeometry(1,16,8,0,2*PI,PI/2,PI/2).scale(.055,.022,.046).translate(0,.022,0),rim,.12),paint(new T.SphereGeometry(1,16,6,0,2*PI,PI/2,PI/2).scale(.05,.012,.041).translate(0,.0235,0),'#e6dccb',.05),paint(new T.SphereGeometry(.0105,14,10).translate(.006,.022,0),c,.02)]);
  const SMALL={
    // a pair of wing cases, still joined, green and copper
    pearl:()=>inShell('#f3ece0','#b9ae97'),darkpearl:()=>inShell('#4a3540','#7d5a3c'),
    // thumb marks melted into it on the way down, and a thin black crust. Where the stone has broken, it is pale inside
    skyiron:()=>fuse([lump(.085,'#2b2725',.72).scale(1.2,1,.95).translate(0,.05,0),...[[.05,.085,.03],[-.04,.09,-.02],[.01,.1,.0],[.075,.055,-.035],[-.07,.055,.04]].map(([x,y,z])=>ball(x,y,z,.02,.009,.018,'#4b4440',.05)),ball(-.085,.045,.0,.012,.018,.02,'#8f8a86',.03)]),
    skystone:()=>fuse([lump(.07,'#1d1a19',.7).scale(1.1,1,1).translate(0,.042,0),paint(new T.CircleGeometry(.036,9).rotateY(PI/2).translate(.0735,.045,0),'#a39b8d',.12)]),
    skybead:()=>fuse([paint(new T.TorusGeometry(.021,.0125,8,16).rotateX(PI/2).translate(0,.013,0),'#d5dde4',.03),paint(new T.TorusGeometry(.021,.0045,5,16).rotateX(PI/2).translate(0,.0235,0),'#ffffff',.02)]),
    wingcase:()=>fuse([1,-1].flatMap(s=>[paint(new T.SphereGeometry(1,14,9,0,2*PI,0,PI/2).scale(.036,.017,.0145).rotateY(s*.09).translate(0,.002,s*.0135),'#1f8a5b',.05),paint(new T.SphereGeometry(1,12,6,0,2*PI,0,PI/2).scale(.027,.0045,.006).rotateY(s*.09).translate(-.002,.0165,s*.0125),'#d08a35',.05),paint(new T.SphereGeometry(1,8,5).scale(.009,.005,.007).translate(.029,.0065,s*.0125),'#2f5fb0',.05)])),
    snailshell:()=>fuse(coil(.03,4,.42,1.1,['#d8bfa0','#c79d78'],.085)),coilshell:()=>fuse(coil(.09,3,.36,.8,['#cdb48f','#b98f68','#d9c6a4'])),
    clamshell:()=>fuse(Array.from({length:13},(_,i)=>{const a=(i-6)*.2;return paint(new T.CapsuleGeometry(.0075,.07,3,6).rotateZ(PI/2).translate(.036,.012,0).rotateZ(.14).rotateY(a),i%2?'#dccbb0':'#c4a988',.08)})),
    sharktooth:()=>fuse([paint(new T.ConeGeometry(.02,.055,4).scale(1,1,.35).translate(0,.038,0),'#4a4640',.1),paint(new T.BoxGeometry(.05,.014,.014).translate(0,.007,0),'#6d6355',.12)]),
    backbone:()=>{const g=new T.CylinderGeometry(.095,.095,.06,20,1),p=g.attributes.position;for(let i=0;i<p.count;i++)if(hypot(p.getX(i),p.getZ(i))<.01)p.setY(i,p.getY(i)*.25);g.computeVertexNormals();return paint(g.translate(0,.03,0),'#6f6250',.12)},
    curvedtooth:()=>hook(.085,.016,'#6b5540'),
    trilobite:()=>fuse([lump(.075,'#8a8172',.38).scale(1.15,1,.95).translate(0,.028,0),paint(new T.SphereGeometry(.026,12,6,0,2*PI,0,PI/2).scale(1,.6,1.25).translate(.036,.05,0),'#3b342c',.1),...Array.from({length:8},(_,i)=>paint(new T.CapsuleGeometry(.0042,.05-.004*i,3,6).rotateX(PI/2).translate(.017-.009*i,.055,0),i%2?'#3b342c':'#4b4238',.1)),paint(new T.CapsuleGeometry(.007,.062,3,6).rotateZ(PI/2).translate(-.014,.057,0),'#332d26',.1)]),
    starstone:()=>fuse([lump(.075,'#a59a86',.42).translate(0,.03,0),...Array.from({length:7},(_,i)=>{const a=i*2.4,q=.017*Math.sqrt(i);return fuse(Array.from({length:5},(_,j)=>paint(new T.ConeGeometry(.0045,.013,3).rotateZ(-PI/2).translate(.0065,0,0).rotateY(j*2*PI/5),'#e3dac4',.05))).translate(cos(a)*q*1.3,.063-.25*q,sin(a)*q*1.3)})]),
    crystal:()=>fuse([[0,.1,0,0],[.022,.065,.4,1],[-.02,.055,-.45,2.2],[.004,.05,.5,4]].map(([x,h,t,a])=>{const r=h*.16;return fuse([paint(new T.CylinderGeometry(r,r,h,6).translate(0,h/2,0),'#dfe9ec',.1),paint(new T.ConeGeometry(r,r*1.6,6).translate(0,h+r*.8,0),'#f4fafb',.05)]).rotateZ(t).rotateY(a).translate(x,0,x*.5)}).concat(lump(.035,'#8d877b',.5).translate(0,.008,0))),
    banded:()=>fuse(['#8c3f2a','#e0c9a6','#b3603a','#efe2cb','#7a3324'].map((c,i)=>{const y=(i-2)*.013;return paint(new T.CylinderGeometry(.056*Math.sqrt(1-((i-1.9)/3)**2),.056*Math.sqrt(1-((i-2.9+.8)/3)**2),.0131,14).translate(0,y+.034,0),c,.08)}).map(g=>g.rotateX(.25)))};
  const plank=(l,w,y,z=0)=>fuse([paint(new T.BoxGeometry(l,.035,w,8,1,2).translate(0,y,z),'#a07d53',.16),paint(new T.BoxGeometry(l,.012,w*.9).translate(0,y-.02,z),'#5f4631',.15)]);
  const hideOn=(l,w,c)=>{const n=20,g=new T.CylinderGeometry(1,1,.014,n,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const r=hypot(p.getX(i),p.getZ(i));if(r<.01)continue;const a=Math.atan2(p.getZ(i),p.getX(i)),q=.78+.22*abs(cos(2*a))**.7+.05*sin(a*5);p.setX(i,cos(a)*l*q);p.setZ(i,sin(a)*w*q)}g.computeVertexNormals();return paint(g.translate(0,.012,0),c,.16)};
  const wood=joinery({T,paint,fuse,lump,rod});const OLD={
    shelf:()=>{const L=[];for(const s of[1,-1])for(const z of[.13,-.13])L.push(rod(1.12,.022).translate(s*.62,.56,z));for(const y of FURNITURE.shelf.tops)L.push(plank(1.36,.34,y-.0175));for(const s of[1,-1])for(const y of FURNITURE.shelf.tops)L.push(paint(new T.TorusGeometry(.034,.01,4,8).rotateY(PI/2).translate(s*.62,y-.05,.13),'#b39a5a',.3));return fuse(L).rotateY(PI/2)},
    seat:()=>fuse([paint(new T.CylinderGeometry(.21,.225,.42,14).translate(0,.21,0),'#5f4631',.22),paint(new T.CylinderGeometry(.19,.19,.012,14).translate(0,.422,0),'#c9a878',.1),paint(new T.TorusGeometry(.1,.006,4,14).rotateX(PI/2).translate(0,.428,0),'#a5814f',.1)]),
    rug:()=>hideOn(.75,.5,'#8d6a48'),bigrug:()=>hideOn(1.15,.8,'#6f5238'),
    // a stick in the ground with something on top of it
    pole:()=>fuse([rod(1.36,.024).translate(0,.62,0),paint(new T.CylinderGeometry(.034,.034,.09,7).translate(0,1.2,0),'#b39a5a',.3)])};
  const S={...SMALL,...OLD,...wood};for(const id in ROWS)for(const q of partsOf(id)){const k=kindOf(q);S[q]=()=>k==='skull'?skull(id):part(k,id)}
  return S}
export const POLE=1.27;

/* ---------------- setting them out ----------------
   D.finds: {k: what, x, z, y: how high, if it isn't on the bare ground, a: which way it faces, m: 0 stood there, 1 hung on a wall, 2 on a stick in the ground} */
export function trophies({flames,lit,G,T,D,M:_,wor,mat,shape,show,hide,live,B,lev,over,act,cut_,opt,give,use,kit,got,snd,know,touch,save,refind,start,stop,stillFor,knife,solid,shared}){
  const {ht,hw}=G,size={},big=k=>size[k]??=(()=>{const g=shape(k);g.computeBoundingBox();const b=g.boundingBox;return[(b.max.x-b.min.x)/M,(b.max.y-b.min.y)/M,(b.max.z-b.min.z)/M]})(),nameOf=k=>FURNITURE[k]?.n||THINGS[k].n,the=k=>'the '+nameOf(k);
  const showFind=o=>{hide(o);if(o.m!==2){const m=show(o,o.k);LV.flame(o,m);return m}const m=show(o,'pole'),c=new T.Mesh(shape(o.k),mat);c.position.y=(POLE-.06*min(1,big(o.k)[1]))*M;c.castShadow=c.receiveShadow=true;m.add(c);return m};
  const list=()=>D().finds,LV=living({G,T,D,list,lev,hide,redraw:o=>showFind(o),flames,wor,opt,act,use,kit,shared,refind,save,snd,stillFor,lit}),atHome=e=>[...D().fires,...D().beds,...D().walls,...D().baskets,...list()].some(o=>hypot(o.x-e.x,o.z-e.z)<10*M);
  // which way a thing faces so that it looks at somebody who looks along yaw
  const facing=yaw=>yaw-PI/2;
  const spots=s=>{const F=FURNITURE[s.k];return F.tops.flatMap(y=>F.rows.flatMap(v=>F.places.map(u=>({x:s.x+(sin(s.a)*u+cos(s.a)*v)*M,z:s.z+(cos(s.a)*u-sin(s.a)*v)*M,y:lev(s)+y*M,a:s.a}))))},board=s=>!!FURNITURE[s.k]?.tops;
  /* Where what you're holding would go: a free place on a shelf you look at, else the wall you look at, else the ground where you look */
  function aim(e,k,pole,turn){const d=G.look(),o=[e.x,e.y+1.6*M,e.z],S=big(k),room=(x,z,y)=>!list().some(q=>hypot(q.x-x,q.z-z)<max(.1,min(.5,(big(q.k)[0]+S[0])*.35))*M&&!FURNITURE[q.k]?.flat&&abs(lev(q)+(q.m===2?POLE*M:0)-y)<.3*M);
    if(!pole&&(!FURNITURE[k]||k==='lamp')&&max(S[0],S[2])<.5){let b=null,bd=.3;for(const s of list())if(board(s)&&hypot(s.x-e.x,s.z-e.z)<3*M)for(const p of spots(s)){const v=[p.x-o[0],p.y+.05*M-o[1],p.z-o[2]],l=hypot(...v)||1,a=Math.acos(clamp((v[0]*d.x+v[1]*d.y+v[2]*d.z)/l,-1,1));if(a<bd&&room(p.x,p.z,p.y)){bd=a;b={...p,a:p.a+turn,m:0}}}if(b)return b}
    if(!pole&&k.includes('_')&&S[0]<1.5){let b=null,bt=3.4*M;for(const w of B.near(e.x,e.z,4.5*M)){const K=B.kind(w);if(K.door||K.k==='lean'||K.k==='stakes'||!B.whole(w))continue;const Y=B.bottom(w);for(const[x,z,a]of B.wallsOf(w)){const n=[sin(a),cos(a)],q=d.x*n[0]+d.z*n[1];if(abs(q)<.15)continue;const t=((x-o[0])*n[0]+(z-o[2])*n[1])/q;if(t<.3*M||t>bt)continue;
        const X=o[0]+d.x*t,Z=o[2]+d.z*t,y=o[1]+d.y*t,u=(X-x)*cos(a)-(Z-z)*sin(a);if(abs(u)>1*M||y<Y+.3*M||y>Y+(K.k==='fence'?1.4:2)*M)continue;const s=q>0?-1:1,off=(.13+(S[0]/2))*M,p={x:X+n[0]*s*off,z:Z+n[1]*s*off,y:y-S[1]/2*M,a:Math.atan2(-n[1]*s,n[0]*s),m:1};if(!room(p.x,p.z,p.y))continue;bt=t;b=p}}if(b)return b}
    const r=clamp(d.y<-.05?1.6/-d.y*hypot(d.x,d.z):2.4,1.1+S[0]*.4,3),x=e.x-sin(e.yaw)*r*M,z=e.z-cos(e.yaw)*r*M,t=over(x,z,e.y),g=ht(x,z),up=t>g+.05*M,y=up?t:g;
    return{x,z,...(up?{y:+t.toFixed(4)}:{}),a:facing(e.yaw)+turn,m:pole?2:0,bad:!G.inside(x,z,2.95)||!up&&(hw(x,z)<.002||G.slope(x,z)>.6||solid(x,z,.004,.2))||abs(y-e.y)>1.3*M||B.blocks(e.x,e.z,x,z,e.y)||!room(x,z,y)||D().fires.some(f=>hypot(f.x-x,f.z-z)<.7*M)}}
  function begin(k,r){if(list().length>=LIMIT)return got('No more room for things here');start({k:'find',on:k,turn:0,pole:false,make:r})}
  function ghost(e,p,m){const k=p.r.on;if(!p.o){p.o=new T.Mesh(shape(k),m());p.o.renderOrder=5;wor.add(p.o)}const s=aim(e,k,p.r.pole,p.r.turn);p.s=s;p.ok=!s.bad;const pole=s.m===2;if(!!p.stick!==pole){if(p.stick)p.o.remove(p.stick);p.stick=null;if(pole){p.stick=new T.Mesh(shape('pole'),p.o.material);p.stick.position.y=-POLE*M;p.o.add(p.stick)}}
    p.o.position.set(s.x,(s.y??ht(s.x,s.z))+(pole?POLE*M:.0005),s.z);p.o.rotation.y=s.a;p.o.material.color.set(p.ok?'#8dff9a':'#ff7a5a')}
  function put(p){if(!p.ok||!p.s)return;const{bad,...s}=p.s,r=p.r,k=r.on,o={k,...s},pole=s.m===2;stop();
    act(r.make?'Building '+('a '+nameOf(k)):'',r.make?r.make.t:pole?2:.8,r.make?r.make.how:pole?'hit':'grab',()=>{const K=kit();if(r.make){for(const q in r.make.need)if(!(K[q]>=r.make.need[q]))return;for(const q in r.make.need)use(q,r.make.need[q]);know(k)}else{if(!K[k]||pole&&!K.stick)return;use(k);if(pole)use('stick')}if(list().length>=LIMIT)return;list().push(o);showFind(o);snd('knock',.5);refind();touch();save()})}
  const buttons=p=>{const k=p.r.on,L=[{n:p.ok?'Put it here':'It won’t stand here',f:()=>put(p),off:!p.ok}];if(!FURNITURE[k]&&(p.r.pole||kit().stick>0))L.push({n:p.r.pole?'Take it off the stick':'Put it on a stick',f:()=>{p.r.pole=!p.r.pole}});L.push({n:'Turn it',f:()=>{p.r.turn+=PI/4}},{n:'Never mind',f:stop});return L};
  // what he could set out here. Only at home, so that it isn't in the way out in the wild. The bag can do it anywhere
  const mine=()=>{const K=kit();return Object.keys(K).filter(k=>K[k]>0&&isPrize(k))},offers=e=>!atHome(e)||hw(e.x,e.z)<0?[]:mine().map(k=>({n:'Set out '+the(k),...(D().bag[k]>0?{w:stillFor()>1?'*':undefined}:{low:1}),f:()=>begin(k)}));
  function options(o){const there=()=>list().includes(o),F=FURNITURE[o.k];if(F)return stillFor()>1?[{...opt(F.flat?'Roll up '+the(o.k):'Take '+the(o.k)+' apart',()=>act('',1.6,'whittle:gather',()=>{if(!there())return;list().splice(list().indexOf(o),1);hide(o);for(const k in F.back)give(k,F.back[k]);refind();save()}),0,'-'),low:1}]:[];
    return[{...opt('Take '+the(o.k),()=>act('',.6,'grab:'+'pick:'+o.k,()=>{if(!there()||!give(o.k))return;list().splice(list().indexOf(o),1);hide(o);if(o.m===2)give('stick');refind();save()}),0,'-'),low:1}]}
  /* what has nothing left to hang on or stand on comes down */
  let t=0;function step(dt){LV.step(dt,live);if((t+=dt)<1)return;t=0;for(const o of list()){if(o.y===undefined||!G.tends(o.x,o.z))continue;if(o.m===1){if(D().walls.some(w=>B.wallsOf(w).some(([x,z,a])=>{const v=(o.x-x)*sin(a)+(o.z-z)*cos(a),u=(o.x-x)*cos(a)-(o.z-z)*sin(a);return abs(v)<(big(o.k)[0]/2+.4)*M&&abs(u)<1.15*M})&&B.whole(w)))continue;o.m=0}
      else if(list().some(s=>board(s)&&s!==o&&hypot(s.x-o.x,s.z-o.z)<.7*M&&spots(s).some(p=>abs(p.y-o.y)<.05*M)))continue;
      const f=over(o.x,o.z,o.y+.1*M),g=ht(o.x,o.z);if(f>g+.05*M){if(abs(f-o.y)<.05*M)continue;o.y=+f.toFixed(4)}else delete o.y;showFind(o);shared()}}

  /* ---------------- taking them ---------------- */
  // taken: what has been had from each animal or skeleton, by the thing itself. Off a fresh animal it takes a knife, off old bones nothing
  const has=(o,k)=>!!o.parts?.[k],left=(o,id)=>partsOf(id).filter(k=>!has(o,k)),note=(o,k)=>{if(o.row)G.take(o,1);(o.parts??={})[k]=1;if(o.row)G.told(o)};
  let told=0;const first=()=>{if(D().told.prize||told)return;D().told.prize=told=1;G.tell('That’s one to keep. Back home, you can set it on the floor, hang it on a wall or put it up on a stick.',7000)};
  const off=(k,o,done,cut)=>({...opt('Take the '+(kindOf(k)==='skull'?nameOf(k):THINGS[k].n),()=>cut_('Working it loose',cut?3.4:1.4,cut?'cut:cut:knife':'grab:tug:'+k,()=>{if(has(o,k)||!give(k,OFF[kindOf(k)]||1))return;note(o,k);done(k);snd('dig');first();refind()},o.row&&o),0,cut?'knife':undefined),now:1,soon:1,top:kindOf(k)==='skull'?1:0,/* claws he sees to himself, until he has a few */auto:kindOf(k)==='claw'&&!!cut&&Object.keys(D().bag).filter(q=>q.startsWith('claw_')).reduce((n,q)=>n+D().bag[q],0)<4});
  const room=k=>(D().bag[k]||0)<(G.most?.(k)??THINGS[k].cap);
  const carcass=c=>c.dead&&!c.bn&&ROWS[c.id]&&(c.grow||1)>.6&&knife()?left(c,c.id).filter(room).map(k=>off(k,c,q=>{if(kindOf(q)==='skull')G.behead(c)},1)):[];
  const skeleton=o=>{const id=o.userData.of;return id&&ROWS[id]&&(o.userData.grow||1)>.6?left(o,id).filter(k=>!(kindOf(k)==='skull'&&o.userData.bare)&&room(k)).map(k=>off(k,o,q=>{if(kindOf(q)==='skull')G.bareHead(o)})):[]};
  const yard=(o,free,taken)=>{const id=whose(o.x,o.z,o.k),k='skull_'+id;return free(o.key+'h')&&room(k)?[{...off(k,{},()=>taken(o)),now:1}]:[]};
  return{first,showFind,ghost,put,buttons,begin,offers,options,step,carcass,skeleton,yard,mine,big,aim,LV,
    find(go){for(const o of list())go('shown',o,o.x,o.z,2.2,min(.3,big(o.k)[0]*.3)*M,FURNITURE[o.k]?1.3:.5)},
    // word of one from a friend's phone
    sane(d,of){if(typeof of!=='string'||!(isPrize(of)||Object.hasOwn(FURNITURE,of)))return false;d.k=of;d.m=FURNITURE[of]?0:clamp(floor(d.m||0),0,2);d.a=d.a||0;LV.sane(d);return true}}}
