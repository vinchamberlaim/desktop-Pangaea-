// What makes a home worth living in: things to sit on, tables to work at, beds that are more than a heap of fern, and a lamp that burns fat.
// Vin: "I don't think I can sit down", "we've got no table", and "everything that's made out of wood you can make out of bone". So most of it comes in wood and in bone, and all of it does something.
// Furniture is kept in D.finds with the skulls (trophies.js), and beds in D.beds (camp.js).
const {sin,cos,PI,hypot,min,max,floor}=Math,M=1/22,clamp=(v,a=0,b=1)=>min(b,max(a,v));

/* back: what you get for taking it apart. tops: heights in metres where things can be stood, rows: how far out from the middle each row is, places: where along it.
   sit: how high you sit, rest: how much faster you mend while you do, added to 1, seats: where along it people sit, faces: 1 if it has a back, so you can only sit one way
   work: how long making something takes beside it, 1 being no help. big: how much floor it needs, in metres. All the numbers are guesses */
export const HOME={
  seat:{n:'log seat',back:{log:1},sit:.42,rest:.25,seats:[0]},
  bench:{n:'bench',back:{split:2,stick:2},sit:.44,rest:.25,seats:[-.38,.38]},
  chair:{n:'hide chair',back:{stick:4,rawhide:1},sit:.36,rest:.4,seats:[0],faces:1},
  bonechair:{n:'bone chair',back:{bigbone:4,rawhide:1},sit:.36,rest:.4,seats:[0],faces:1},
  mat:{n:'woven mat',back:{fibre:5},sit:.04,rest:.15,seats:[0],flat:1},
  rug:{n:'hide rug',back:{rawhide:1},sit:.03,rest:.18,seats:[0],flat:1},bigrug:{n:'thick hide rug',back:{bigrawhide:1},sit:.04,rest:.2,seats:[0],flat:1},
  table:{n:'table',back:{split:3,stick:2},tops:[.72],rows:[-.2,.2],places:[-.5,0,.5],work:.6},
  bonetable:{n:'bone table',back:{bigbone:6},tops:[.72],rows:[-.17,.17],places:[-.42,0,.42],work:.6},
  stonetable:{n:'stone table',back:{slab:1,stone:4},tops:[.45],rows:[0],places:[-.4,0,.4],work:.7},
  shelf:{n:'shelf',back:{stick:3,split:1},tops:[.5,.98],rows:[0],places:[-.42,0,.42]},
  lamp:{n:'fat lamp',back:{stone:1}},
  rattle:{n:'rattle line',back:{bone:4,stick:1}}};
// how close you have to be to a table for it to help, and to a seat to sit down, in metres
export const REACH={work:2.2,sit:1.9};
// the best help there is with making things, from [what, how far off in metres]
export const working=L=>L.reduce((a,[k,d])=>HOME[k]?.work&&d<=REACH.work?min(a,HOME[k].work):a,1);
// what sitting does for you: how many times faster than standing about you mend. fire: whether you are warm
export const seated=(k,fire)=>1+(HOME[k]?.rest||0)*(fire?1.2:1);
/* A hollowed stone with fat in it and a bit of fibre for a wick, as people have really used. fat: seconds a lump of each burns. most: the most it holds. dusk, dawn: how dark it is when he lights it by himself and when he puts it out */
export const LAMP={fat:{tallow:480,grease:420,oil:360},most:960,dusk:.45,dawn:.15};
/* Bones hung on a line across a way into camp. They knock together when something goes through. long: from the middle to each end, near: how far from the line counts, in metres. from: the shortest animal that sets it off. again: seconds before it can go off again. shy: how long an animal has to be before the noise doesn't put it off */
export const RATTLE={long:1.3,near:.6,from:.7,again:5,shy:2.2};
// whether something at x, z of so many metres is in the line o. All in the world's units but the length
export const inLine=(o,x,z,long)=>{const dx=(x-o.x)/M,dz=(z-o.z)/M,u=dx*sin(o.a)+dz*cos(o.a),v=dx*cos(o.a)-dz*sin(o.a);return long>=RATTLE.from&&Math.abs(u)<RATTLE.long+long*.12&&Math.abs(v)<RATTLE.near+long*.2};
export const beds=['bed','hammock','logbed','bonebed'];
// the place in BED (rules.js) that each starts at, and the shape for each place
export const BEDS={bed:1,hammock:4,logbed:5,bonebed:7},BEDSHAPE=['','bed','bed2','bed3','hammock','logbed','logbed2','bonebed'];
export const bedName=g=>g===4?'hammock':'bed';

/* ---------------- shapes, in metres. Everything faces along x and stands on y 0. Beds lie along z ---------------- */
export function joinery({T,paint,fuse,lump,rod}){
  const W='#7a5a3c',D='#5f4631',L='#a07d53',ST='#b39a5a',BONE='#d3c6a4',HIDE='#8d6a48';
  const cyl=(r,h,c,n=12)=>paint(new T.CylinderGeometry(r,r,h,n),c,.15);
  // a long bone: a shaft, and two knobs at each end
  const bone=(l,r)=>fuse([paint(new T.CylinderGeometry(r*.8,r*.8,l*.92,8),BONE,.1),...[1,-1].flatMap(s=>[1,-1].map(q=>paint(new T.SphereGeometry(r*1.25,8,6).scale(1,.9,1).translate(q*r*.8,s*l*.46,0),BONE,.1)))]);
  const tie=(x,y,z,r=.036)=>paint(new T.TorusGeometry(r,.011,4,8).rotateX(PI/2).translate(x,y,z),ST,.3);
  const plank=(l,w,y,x=0)=>paint(new T.BoxGeometry(w,.035,l,2,1,8).translate(x,y,0),L,.16);
  // stretched hide, sagging in the middle by dip. a: tilted about z
  const skin=(w,l,dip,c=HIDE)=>{const g=new T.BoxGeometry(w,.014,l,8,1,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w*2,v=p.getZ(i)/l*2;p.setY(i,p.getY(i)-dip*(1-u*u)*(1-v*v))}g.computeVertexNormals();return paint(g,c,.14)};
  const legs=(R,h,x,z,r)=>[1,-1].flatMap(s=>[1,-1].flatMap(q=>[R(h,r).translate(s*x,h/2,q*z),tie(s*x,h-.07,q*z,r*1.5)]));
  const seat_=R=>{const O=[...[1,-1].flatMap(s=>[R(.4,.028).translate(.24,.2,s*.24),R(.95,.028).rotateZ(.17).translate(-.27,.46,s*.24),tie(.24,.37,s*.24),tie(-.2,.37,s*.24)]),...[.24,-.21].map(x=>R(.56,.022).rotateX(PI/2).translate(x,.38,0)),...[1,-1].map(s=>R(.5,.02).rotateZ(PI/2).translate(0,.36,s*.24)),R(.56,.022).rotateX(PI/2).translate(-.345,.88,0),skin(.44,.46,.06).translate(.02,.39,0)];return O};
  const top=.0175;
  // Paint round a limb: three bands, rows of dots, or a line wound round it. R: how thick the limb is at z, both ways. a, b: where the paint starts and ends. w: how broad a mark is. Every mark is sunk into the skin so that only a flat top shows
  const daub=(p,R,cy,a,b,w)=>{const up=w*.22,at=(t,z,o=0)=>{const[x,y]=R(z);return[cos(t)*(x+o),cy+sin(t)*(y+o),z]},t=k=>a+(b-a)*k;
    if(p===0){const g=[.1,.5,.9].map(k=>{const q=new T.CylinderGeometry(1,1,w*2,18,1,true).rotateX(PI/2),v=q.attributes.position;for(let i=0;i<v.count;i++){const z=v.getZ(i)+t(k);v.setXYZ(i,...at(Math.atan2(v.getY(i),v.getX(i)),z,up))}q.computeVertexNormals();return paint(q,'#ffffff',.12)});return fuse(g)}
    if(p===1)return fuse([0,.25,.5,.75,1].flatMap((k,i)=>[0,1,2,3,4].map(j=>paint(new T.SphereGeometry(w*.95,8,6).translate(...at(j*2*PI/5+i*.62,t(k),up-w*.95)),'#ffffff',.1))));
    return fuse([paint(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:41},(_,i)=>new T.Vector3(...at(i/40*6*PI,t(i/40),up-w*.6)))),72,w*.6,6),'#ffffff',.1)])};
  // your own forearm goes from the hand up. Those of a friend, and their shins, go from the far end up: see the limbs of a man in life.js
  const mine=z=>{const r=.0505-.0317*(z-.03);return[r,r]},limb=(th,l,end,mid)=>z=>{const k=min(1,z/l/.6),q=k*k*(3-2*k);return[th*(end[0]+(mid[0]-end[0])*q),th*(end[1]+(mid[1]-end[1])*q)]};
  // and on a face, as patches of the same shape as the head (headOf in life.js) held just off it: bars on the cheeks, dots, or lines down from the eyes
  const cheek=p=>{const patch=(y0,y1,z0,z1)=>{const g=new T.PlaneGeometry(1,1,5,5),q=g.attributes.position;for(let i=0;i<q.count;i++){const z=z0+(z1-z0)*(q.getX(i)+.5),y=y0+(y1-y0)*(q.getY(i)+.5),x=Math.sqrt(Math.max(0,1-y*y-z*z)),k=1.06*1.05;q.setXYZ(i,.045+x*.088*k+.002,1.685+y*.118*k,z*.077*k*(1-.2*Math.max(0,-y)))}g.computeVertexNormals();return paint(g,'#ffffff',.1)};
    const L=p===0?[[-.09,-.17,.36,.82],[-.25,-.33,.36,.78]]:p===1?[[-.08,-.17,.4,.5],[-.12,-.21,.6,.7],[-.26,-.35,.44,.54],[.33,.42,.05,.15],[.31,.4,.3,.4]]:[[-.06,-.62,.33,.41],[-.06,-.5,.52,.6]];
    return fuse(L.flatMap(([a,b,c,d])=>[patch(a,b,c,d),patch(a,b,-c,-d)]))};
  return{
    bench:()=>fuse([plank(1.5,.17,.44-top,.09),plank(1.5,.17,.44-top,-.09),...[1,-1].flatMap(s=>[rod(.5,.03,W).rotateZ(.25).translate(-.12,.21,s*.55),rod(.5,.03,W).rotateZ(-.25).translate(.12,.21,s*.55),rod(.4,.026,D).rotateZ(PI/2).translate(0,.39,s*.55),tie(0,.39,s*.55)])]),
    chair:()=>fuse([...seat_((l,r)=>rod(l,r,W)),skin(.5,.46,.03).rotateZ(PI/2+.17).translate(-.31,.66,0)]),
    // the back is a row of ribs
    bonechair:()=>fuse([...seat_(bone),...[-.14,-.07,0,.07,.14].map(z=>bone(.5,.014).rotateZ(.17).translate(-.3,.64,z))]),
    mat:()=>fuse(Array.from({length:11},(_,i)=>paint(new T.BoxGeometry(.075,.016,1.1,1,1,14).translate(-.4+i*.08,.008+.004*(i%2),0),i%2?'#94803f':ST,.25)).concat([-.56,.56].map(z=>paint(new T.BoxGeometry(.9,.018,.03).translate(0,.01,z),'#7a6a35',.2)))),
    table:()=>fuse([...[-.25,0,.25].map(x=>plank(1.5,.235,.72-top,x)),...legs((l,r)=>rod(l,r,W),.7,.27,.6,.034),...[1,-1].flatMap(s=>[rod(.68,.026,D).rotateZ(PI/2).translate(0,.66,s*.6),rod(.68,.022,D).rotateZ(PI/2).translate(0,.24,s*.6)]),rod(1.2,.022,D).rotateX(PI/2).translate(0,.24,0)]),
    // the top is flat bones, such as shoulder blades, laced edge to edge
    bonetable:()=>fuse([...legs(bone,.68,.23,.5,.038),...[1,-1].map(s=>bone(.6,.026).rotateZ(PI/2).translate(0,.66,s*.5)),...[1,-1].map(s=>bone(1.15,.026).rotateX(PI/2).translate(s*.2,.67,0)),...[-.45,-.15,.15,.45].flatMap((z,i)=>[paint(new T.CylinderGeometry(.33,.3,.022,9).scale(1,1,.5).rotateY(i%2?.12:-.1).translate(0,.709,z),i%2?'#cbbd98':BONE,.1),...[.18,-.18].map(x=>paint(new T.BoxGeometry(.02,.012,.12).translate(x,.722,z+.15),ST,.2))].slice(0,i<3?3:1))]),
    stonetable:()=>fuse([paint(lump(1,'#857d70',1).scale(.3,.05,.66).translate(0,.4,0),'#857d70',.2),...[1,-1].flatMap(s=>[lump(.17,'#77726a',.75,s+2).translate(.02*s,.1,s*.36),lump(.15,'#8a8378',.75,s+5).translate(-.02*s,.28,s*.36)])]),
    lamp:()=>fuse([lump(.1,'#6f6a62',.5).translate(0,.035,0),cyl(.062,.012,'#2a2420').translate(0,.079,0),cyl(.052,.008,'#d9c68c').translate(0,.083,0),cyl(.005,.045,'#3b3126',5).rotateZ(-.5).translate(.035,.1,0)]),
    // a slack line between two leaning sticks, with bones hung along it so that they touch
    rattle:()=>{const O=[...[1,-1].flatMap(s=>[rod(1.05,.026,W).rotateX(s*.12).translate(0,.45,s*1.3),tie(0,.86,s*1.34,.04)])],y=z=>.62+.22*(z/1.3)**2;for(let i=0;i<10;i++){const a=-1.3+i*.26,b=a+.26,l=hypot(.26,y(b)-y(a));O.push(paint(new T.CylinderGeometry(.008,.008,l,4).rotateX(PI/2-Math.atan2(y(b)-y(a),.26)).translate(0,(y(a)+y(b))/2,(a+b)/2),ST,.2))}
      for(let i=0;i<13;i++){const z=-1.08+i*.18,l=.2+.07*sin(i*2.3);O.push(paint(new T.CylinderGeometry(.003,.003,.1,3).translate(0,y(z)-.05,z),ST),bone(l,.014).rotateX(.12*sin(i*1.7)).rotateZ(.1*cos(i*2.9)).translate(0,y(z)-.1-l/2,z))}return fuse(O)},
    hidepack:()=>fuse([paint(new T.SphereGeometry(.2,12,9).scale(1,1.2,.62),'#7a5a3c',.18),paint(new T.SphereGeometry(.13,10,6).scale(1.25,.5,.9).translate(0,.2,.02),'#8d6a48',.14),...[-1,1].map(i=>paint(new T.TorusGeometry(.13,.014,5,12,PI).rotateY(PI/2).rotateX(PI/2).scale(1,1,1).translate(i*.09,.02,-.11),ST,.2))]),
    dagger:()=>fuse([paint(new T.ConeGeometry(.017,.23,7).scale(1,1,.6).translate(0,.16,0),BONE,.12),paint(new T.CylinderGeometry(.015,.017,.11,8).translate(0,-.005,0),BONE,.1),...[-.035,-.01,.015].map(y=>paint(new T.TorusGeometry(.0165,.005,4,10).rotateX(PI/2).translate(0,y,0),ST,.2))]),
    toothclub:()=>fuse([paint(new T.CylinderGeometry(.036,.018,.7,9).translate(0,.16,0),D,.2),...[0,1,2,3,4].flatMap(i=>[1,-1].map(s=>paint(new T.ConeGeometry(.012,.06,6).rotateZ(-s*PI/2).translate(s*.056,.22+i*.062,0),'#e6d9b6',.1))),...[.2,.33,.46].map(y=>paint(new T.TorusGeometry(.035,.005,4,12).rotateX(PI/2).translate(0,y,0),ST,.2)),paint(new T.TorusGeometry(.021,.006,4,10).rotateX(PI/2).translate(0,-.12,0),ST,.2)]),
    // held where the cords meet, with the stones hanging
    bolas:()=>fuse([0,1,2].flatMap(i=>{const a=i*2*PI/3;return[paint(new T.CylinderGeometry(.004,.004,.34,5).translate(0,-.17,0).rotateZ(.28),ST,.2),lump(.042,'#77726a',.9,i+1).translate(.095,-.35,0)].map(g=>g.rotateY(a))})),
    // the bow is held near one end, with its cord on the side of the drill. The drill is held by the stone on top of it, and stands in a notch in a flat piece
    guts:()=>fuse([0,1,2,3].map(i=>paint(new T.TorusGeometry(.03+.006*i,.011,6,12,4.6).rotateX(1.3+.25*i).rotateY(i*1.7).translate(.018*(i%2?1:-1),.012*i,.014*(i>1?1:-1)),i%2?'#9c5a55':'#b77a6c',.2))),
    bowdrill:()=>{const O=[],y=i=>-.14+i*.088,x=i=>.05*sin(i*PI/7);for(let i=0;i<7;i++)O.push(paint(new T.CylinderGeometry(.009,.01,hypot(.088,x(i+1)-x(i))+.004,6).rotateZ(-Math.atan2(x(i+1)-x(i),.088)).translate((x(i)+x(i+1))/2,(y(i)+y(i+1))/2,0),W,.18));O.push(paint(new T.CylinderGeometry(.003,.003,.616,5).translate(-.004,.168,0),ST,.2));return fuse(O)},
    drillstick:()=>fuse([lump(.036,'#77726a',.7,3).translate(0,.005,0),paint(new T.CylinderGeometry(.012,.01,.33,7).translate(0,-.16,0),L,.15),paint(new T.BoxGeometry(.09,.022,.3).translate(.01,-.33,0),D,.2)]),
    whistle:()=>fuse([paint(new T.CylinderGeometry(.011,.013,.1,9,1,true),BONE,.1),paint(new T.SphereGeometry(.016,8,5).scale(1,.6,1).translate(0,-.05,0),BONE,.12),paint(new T.BoxGeometry(.012,.012,.004).translate(0,.02,.012),'#2a1d12',.1)]),
    flute:()=>fuse([paint(new T.CylinderGeometry(.011,.014,.32,10,1,true).translate(0,.05,0),BONE,.1),...[0,1,2,3,4].map(i=>paint(new T.SphereGeometry(.0045,6,4).translate(0,.11-i*.034,.0115),'#2a1d12',.05)),paint(new T.TorusGeometry(.0135,.003,4,10).rotateX(PI/2).translate(0,.17,0),ST,.2)]),
    // Paint on skin, white here and coloured where it's put on. daub: along a forearm, from the hand at 0. cheek: on a face
    ...Object.fromEntries([0,1,2].flatMap(p=>[['daub'+p,()=>daub(p,mine,-.012,.09,.26,.011)],['arm_'+p,()=>daub(p,limb(.036,.233,[.42,.41],[.78,.62]),0,.05,.19,.0075)],['shin'+p,()=>daub(p,limb(.056,.411,[.57,.55],[.88,.7]),0,.13,.33,.011)],['cheek'+p,()=>cheek(p)]])),
    // held by the ends of the cords, with the cup swung out away from the hand
    sling:()=>fuse([paint(new T.SphereGeometry(.055,9,6).scale(1.2,.6,.8).translate(0,.42,0),'#8d6a48',.14),...[-1,1].map(i=>paint(new T.CylinderGeometry(.004,.004,.42,5).translate(0,.21,0).rotateZ(-i*.12),ST,.2))]),
    waterskin:()=>fuse([paint(new T.SphereGeometry(.12,12,9).scale(.8,1.25,1).translate(0,-.02,0),'#7d5c3e',.16),paint(new T.CylinderGeometry(.022,.045,.09,8).translate(0,.16,0),'#8d6a48',.12),paint(new T.TorusGeometry(.027,.007,4,8).rotateX(PI/2).translate(0,.165,0),ST,.2),paint(new T.CylinderGeometry(.018,.018,.03,7).translate(0,.215,0),W,.1),paint(new T.TorusGeometry(.13,.006,4,14,PI).translate(0,.1,0).rotateY(PI/2),ST,.2)]),
    // two pairs of crossed poles, and a net of cord slung between them
    hammock:()=>{const O=[];for(const s of[1,-1])for(const q of[1,-1])O.push(rod(1.5,.04,D).rotateX(s*.22).rotateZ(q*.42).translate(-q*.02,.62,s*1.02));O.push(rod(2.2,.032,W).rotateX(PI/2).translate(0,1.2,0));
      for(let i=0;i<9;i++){const x=(i-4)*.085,n=12;for(let j=0;j<n;j++){const f=j=>{const v=j/n*2-1;return[x*(1-.75*v**4),.5+.62*v*v+x*x*.9*(1-v*v),v*.98]},a=f(j),b=f(j+1),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d).divideScalar(l));O.push(paint(new T.CylinderGeometry(.011,.011,l,4).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),ST,.25))}}
      for(let j=1;j<10;j++){const v=j/5-1,w=.34*(1-.75*v**4);O.push(paint(new T.CylinderGeometry(.009,.009,w*2,4).rotateZ(PI/2).translate(0,.52+.62*v*v,v*.98),ST,.25))}return fuse(O)},
    logbed:()=>{const O=[];for(const s of[1,-1]){O.push(rod(2.05,.085,D).rotateX(PI/2).translate(s*.45,.36,0));for(const q of[1,-1])O.push(rod(q>0?.62:.8,.06,W).translate(s*.45,q>0?.31:.4,-q*.92))}for(let i=0;i<9;i++)O.push(paint(new T.BoxGeometry(.92,.03,.17).translate(0,.43,-.82+i*.205),i%2?L:'#93714a',.16));O.push(rod(.95,.045,W).rotateZ(PI/2).translate(0,.7,.92));return O},
    bonebed:()=>{const O=[];for(const s of[1,-1]){O.push(bone(1.95,.05).rotateX(PI/2).translate(s*.42,.4,0));for(const q of[1,-1])O.push(bone(q>0?.5:.85,.045).translate(s*.42,q>0?.25:.42,-q*.85),tie(s*.42,.4,-q*.85,.07))}for(const z of[-.85,.85])O.push(bone(.9,.035).rotateZ(PI/2).translate(0,.4,z));for(let i=0;i<5;i++)O.push(bone(.6,.018).rotateZ((i-2)*-.16).translate((i-2)*.15,.72,.86));
      O.push(skin(.84,1.8,.09,'#7d5c3e').translate(0,.43,0),paint(new T.SphereGeometry(1,14,8,0,2*PI,0,PI/2).scale(.32,.1,.18).translate(0,.4,.62),'#a3835c',.12));return fuse(O)},
    bigbone:()=>bone(.72,.045)}}

/* ---------------- sitting, and lamps ---------------- */
// list(): what stands about. Gives the options that are there whichever way you happen to look, as long as you're beside the thing
export function living({G,T,D,list,lev,hide,redraw,flames,wor,opt,act,use,kit,shared,refind,save,snd,stillFor,lit}){
  const near=(e,r,ok)=>list().filter(o=>ok(HOME[o.k]||{},o)&&hypot(o.x-e.x,o.z-e.z)<r*M&&Math.abs(lev(o)-e.y)<.8*M).sort((a,b)=>hypot(a.x-e.x,a.z-e.z)-hypot(b.x-e.x,b.z-e.z));
  // the places to sit on it that nobody is in, nearest first
  const free=(o,e)=>HOME[o.k].seats.map(u=>({x:o.x+sin(o.a)*u*M,z:o.z+cos(o.a)*u*M})).filter(p=>!G.crew().some(q=>q.st==='sit'&&hypot(q.x-p.x,q.z-p.z)<.3*M)).sort((a,b)=>hypot(a.x-e.x,a.z-e.z)-hypot(b.x-e.x,b.z-e.z));
  function sit(o){const e=G.me(),p=e&&list().includes(o)&&free(o,e)[0];if(!p)return;const F=HOME[o.k],f=D().fires.filter(f=>hypot(f.x-o.x,f.z-o.z)<4*M).sort((a,b)=>hypot(a.x-o.x,a.z-o.z)-hypot(b.x-o.x,b.z-o.z))[0];
    // on something with a back you face away from the back, and otherwise the fire if there is one
    G.sit(o,p,F.sit,F.faces||!f?F.faces?o.a-PI/2:e.yaw:Math.atan2(-(f.x-p.x),-(f.z-p.z)))}
  const burning=()=>lit()||list().some(o=>{const e=G.me();return o.k==='lamp'&&o.b&&hypot(o.x-e.x,o.z-e.z)<3*M});
  function lamps(e){const L=[];for(const o of near(e,3,(F,o)=>o.k==='lamp')){const dark=G.dark(),there=()=>list().includes(o),done=()=>{redraw(o);shared();refind();save()},fat=Object.keys(LAMP.fat).find(k=>kit()[k]>0);
      if(!(o.u>60)&&fat)L.push({...opt('Put fat in the lamp',()=>act('',1.4,'grab:put:'+fat,()=>{if(!there()||!kit()[fat])return;use(fat);o.u=min(LAMP.most,(o.u||0)+LAMP.fat[fat]);done()})),now:dark>LAMP.dusk?1:undefined,auto:dark>LAMP.dusk?1:undefined,low:dark>LAMP.dusk?undefined:1});
      if(!o.b&&o.u>0&&burning())L.push({...opt('Light the lamp',()=>act('',1.2,'touch:hold:twigs',()=>{if(!there()||!(o.u>0))return;o.b=1;snd('whoosh',.2);done()})),...(dark>LAMP.dusk?{now:1,auto:1}:{low:1})});
      if(o.b)L.push({...opt('Put the lamp out',()=>act('',.6,'grab:put',()=>{if(!there())return;o.b=0;done()})),low:1,auto:dark<LAMP.dawn?1:undefined})}return L}
  const quiet=new WeakMap,shake=new Map,lamp=new T.PointLight('#ffb35c',0,1,2);wor.add(lamp);let syncT=0;
  return{near,sit,seats:e=>near(e,REACH.sit,(F,o)=>F.seats).find(o=>free(o,e).length),
    options(e){const L=lamps(e);if(!e.lie&&stillFor()>.4){const o=near(e,REACH.sit,F=>F.seats&&!F.flat).concat(near(e,1.2,F=>F.flat)).find(o=>free(o,e).length);if(o)L.push({n:'Sit down',w:'*',f:()=>sit(o)})}return L},
    // the nearest place to work at, and how much quicker it goes there
    bench:(e,far)=>{let b=null,bd=far*M;for(const o of list()){const w=HOME[o.k]?.work,d=w?hypot(o.x-e.x,o.z-e.z):9;if(d<bd){bd=d;b={x:o.x,z:o.z,y:lev(o),work:w}}}return b},
    // how much quicker making things goes where you are
    help:e=>working(list().map(o=>[o.k,hypot(o.x-e.x,o.z-e.z)/M])),
    // how high the seat is that somebody sits on, for drawing them
    high:(x,z)=>{let b=.42,bd=.8*M;for(const o of list()){const F=HOME[o.k];if(!F?.seats)continue;const d=hypot(o.x-x,o.z-z);if(d<bd){bd=d;b=F.sit}}return b},
    flame(o,m){if(o.k!=='lamp'||!o.b)return;const f=flames();f.scale.setScalar(.16);f.position.set(.045*M,.1*M,0);m.add(f);m.wick=f},
    step(dt,live){const e=G.me(),x=e?e.x:G.OFF.x,z=e?e.z:G.OFF.z;let b=null,bd=1;for(const o of list()){if(o.k!=='lamp'||!o.b)continue;o.u=(o.u||0)-dt;if(o.u<=0){o.u=0;o.b=0;redraw(o);shared();continue}const w=live.get(o)?.wick;if(w){w.material.uniforms.on.value=.55;w.material.uniforms.gl.value=.12+.35*G.dark()}const d=hypot(o.x-x,o.z-z);if(d<bd){bd=d;b=o}}
      // whatever walks into a line of bones sets them knocking, and the smaller ones think better of it
      for(const o of list()){if(o.k!=='rattle'||G.now()<(quiet.get(o)||0))continue;const b=G.nearL?.().find(b=>!b.dead&&!b.bad&&!b.away&&b.dom==='land'&&b.v>0&&inLine(o,b.x,b.z,b.size/M))||[e,...G.crew?.()||[]].find(p=>p&&!p.dead&&!p.hid&&(p===e?hypot(e.vx||0,e.vz||0)>.02:p.v>.02)&&inLine(o,p.x,p.z,1.7)&&Math.abs(p.y-lev(o))<M);if(!b)continue;quiet.set(o,G.now()+RATTLE.again);
        for(let i=0;i<7;i++)G.sound('tock',.55+.25*Math.random(),b===e?.9:2.2,[o.x,lev(o)+.6*M,o.z],{at:i*.13+Math.random()*.06});shake.set(o,1.2);if(b!==e&&b.size/M<RATTLE.shy&&!b.mine)G.spook?.(b,o.x,o.z,.8)}
      for(const[o,s]of shake){const m=live.get(o);if(!m||s<=0){if(m)m.rotation.x=0;shake.delete(o);continue}m.rotation.x=.09*s*sin(G.now()*31);shake.set(o,s-dt)}
      if((syncT+=dt)>30){syncT=0;if(b)shared()}
      if(b){const s=G.W.scale.x;lamp.position.set(b.x,lev(b)+.012,b.z);lamp.distance=.75*s;lamp.intensity=(.0012+.018*G.dark())*(.9+.06*sin(G.TIME.value*7)+.04*sin(G.TIME.value*12.7))*s*s}else lamp.intensity=0},
    sane(d){if(d.k!=='lamp'){delete d.u;delete d.b;return}d.u=clamp(+d.u||0,0,LAMP.most);d.b=d.b&&d.u>0?1:0}}}
