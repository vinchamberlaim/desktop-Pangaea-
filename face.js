// Players' faces. Nobody presses anything: each phone works out what its own player can see, hear and feel, and tells the others how they look.
//
// Two halves. faces() at the bottom decides the mood of the player on this phone, from things that really are in sight or earshot.
// head() draws a friend's head close up: one skin that is pushed into shape by a set of small movements, much as the muscles of a real face pull on it.
// It is used only when a friend is near enough to make out their features. Further off, the plain head in life.js does.
// Every face is made up from a number, like the rest of the body. None of them is meant to be anybody.
const {sin,cos,abs,min,max,hypot,PI,sqrt,random}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},ss=(a,b,v)=>smooth((v-a)/(b-a)),gs=(v,s)=>Math.exp(-v*v/(s*s));

import {mould,HAIRS,BEARDS,PIC} from './looks.js?v=1924300000';
/* ---------------- what a face can do ----------------
   in: inner brows up. down: brows down and together. out: outer brows up. cheek: cheeks up, as in a squint. nose: nose wrinkled, top lip up.
   jaw: mouth open. wide: corners pulled out and down, as in terror. part: lips drawn back off shut teeth. smile, frown: corners up or down. round: lips pushed forward */
export const MOVES=['in','down','out','cheek','nose','jaw','wide','part','smile','frown','round'];
// What each mood looks like. up and lo: how far open the top and bottom lids are (resting is .5 and .38). shake: trembling. chatter: teeth. fast: how quickly it comes on, a second.
// The order is what goes over the network, so new ones go on the end
export const MOODS=[
{n:'calm',up:.5,lo:.38,fast:2.2},
{n:'flinch',down:1,cheek:1,nose:.8,wide:.7,part:.9,jaw:.08,up:.04,lo:.06,fast:16},
{n:'horror',in:1,out:.75,wide:1,jaw:.62,part:.35,up:.95,lo:.62,shake:.5,fast:9},
{n:'grimace',in:.45,down:.75,cheek:.75,nose:.75,wide:1,part:1,jaw:.05,up:.24,lo:.14,shake:.4,fast:5},
{n:'numb',in:.6,frown:.45,jaw:.13,up:.6,lo:.36,shake:.12,fast:1.2},
{n:'fear',in:.9,out:.5,wide:.6,jaw:.2,up:.85,lo:.5,shake:.35,fast:6},
{n:'pain',in:.35,down:1,cheek:1,nose:.6,wide:.6,jaw:.3,part:.8,up:.06,lo:.06,fast:14},
{n:'scream',in:1,down:.2,out:.3,cheek:.3,nose:.4,jaw:1,wide:.55,part:.5,up:.8,lo:.45,shake:1,fast:14},
{n:'disgust',down:.6,cheek:.45,nose:1,frown:.65,part:.12,up:.3,lo:.2,fast:4},
{n:'cold',in:.4,down:.45,cheek:.25,wide:.35,part:.35,up:.36,lo:.24,shake:.35,chatter:1,fast:2},
{n:'puffed',in:.35,jaw:.3,round:.35,up:.42,lo:.3,pant:1,fast:3},
{n:'weary',in:.3,frown:.4,up:.24,lo:.3,fast:1},
{n:'ache',in:.55,down:.35,cheek:.3,frown:.3,part:.2,up:.32,lo:.22,fast:2},
{n:'ease',smile:.6,cheek:.35,up:.4,lo:.26,fast:1.2},
{n:'blank',jaw:.05,up:.42,lo:.36,still:1,fast:1.5},
{n:'away',in:.25,out:.4,jaw:.2,smile:.2,up:.86,lo:.44,fast:.7}];
export const MOOD=Object.fromEntries(MOODS.map((m,i)=>[m.n,i]));

/* ---------------- the shape ---------------- */
// Rows of points from the crown to under the chin, closer together where a face moves. 0 to 4 are the lips: edge, inside, back of the mouth, inside, edge
const LIP=-.39,ROWS=[1,.985,.95,.89,.81,.73,.66,.59,.53,.47,.42,.37,.33,.29,.25,.21,.17,.13,.09,.05,.01,-.03,-.07,-.11,-.15,-.19,-.23,-.265,-.295,-.32,-.343,-.363,[-.383,0],[-.3875,1],[-.39,2],[-.3925,3],[-.397,4],-.42,-.44,-.463,-.49,-.52,-.555,-.6,-.65,-.7,-.75,-.8,-.85,-.9,-.94,-.97,-.99,-1],AROUND=58;
const open_=z=>sqrt(max(0,1-(z/.34)**2)); // how much of the mouth there is at this distance from the middle
/* folk: the looks of one person, from life.js. noise and C (a colour) come from there too. Gives the skin with every movement in it, for a head about .235 tall with its middle at 0 */
export function shape(T,L,noise,C){
  const cut=L.cut||HAIRS[0],brd=L.brd||BEARDS[2],nz=(x,y,z)=>.12*(noise(z*9+L.f(7)*9,x*6+y*7)-.5),hairy=(x,y,z)=>{const e=nz(x,y,z);return max(ss(.5,.66,y+e-.28*max(0,-x)-.1*gs(abs(z)-.75,.2)),ss(.08,.24,-x+e+.3*max(0,y)+(cut.side||0))*ss(-.62,-.45,y))*(cut.bare?ss(.62,.4,y+e):1)};
  const beard=(x,y,z)=>{if(!L.beard||x<-.2)return 0;const e=nz(x,y,z),j=ss(.0,.14,-y+e-.36-.1*gs(z,.3)+.34*ss(.45,.85,abs(z)));return min(1,max(j*(1-gs(y+.42,.07)*(abs(z)<.33)),gs(y+.31,.045)*ss(.45,.3,abs(z))))};
  // where the skin rests
  const rest=(x,y,z,lip)=>{let X=x*(x>0?.088:.1),Y=y*.118,Z=z*.077*(1-.2*max(0,-y)*(x>-.2))*(1-.05*max(0,y));const a=abs(z);
    if(x>0){X+=.025*gs(z,.17)*(y>-.14?gs(y+.14,.25):gs(y+.14,.09))+.004*gs(a-.13,.07)*gs(y+.17,.06)+.007*gs(y-.27,.09)*(a<.7)-.0135*gs(a-.4,.17)*gs(y-.1,.13)+.006*gs(y+.355,.045)*gs(z,.27)+.008*gs(y+.435,.045)*gs(z,.25)-.004*gs(y+.53,.05)*gs(z,.3)+.01*gs(y+.74,.17)*gs(z,.35)+.005*gs(a-.55,.2)*gs(y+.12,.2);
      if(lip>0&&lip<4){const d=open_(z);X-=(lip===2?.034:.02)*d}}
    [X,Y,Z]=mould(L.face,x,y,z,[X,Y,Z]);
    const bd=beard(x,y,z),g=max(bd*(L.brd?bd:1)*brd.thick/.8*(.006+.012*ss(-.5,-.9,y)),hairy(x,y,z)*cut.thick*(.009+.006*cut.wild*noise(z*7+L.f(7)*9,x*7+y*5)));if(brd.drop)Y-=brd.drop*bd*ss(-.5,-.85,y)*ss(-.1,.4,x);if(g){const l=hypot(X,Y,Z)||1;X+=X/l*g;Y+=Y/l*g;Z+=Z/l*g}return[X,Y,Z]};
  // how one movement at full strength shifts a point
  const shift=(k,x,y,z,p,lip)=>{const a=abs(z),s=z<0?-1:1,F=ss(.0,.3,x),d=open_(z),lo=lip===undefined?(y<LIP?1:0):[0,.05,.5,.95,1][lip],lips=gs(y-LIP,.12)*F;let X=0,Y=0,Z=0;
    if(k==='in'){const m=gs(a-.17,.15)*gs(y-.32,.15)*F;Y=.0125*m;X=.002*m;Z=-s*.002*m}
    else if(k==='down'){const m=gs(a-.2,.22)*gs(y-.28,.14)*F;Y=-.0105*m;Z=-s*.0055*m;X=.004*m+.004*gs(a-.09,.05)*gs(y-.26,.1)*F-.004*gs(z,.035)*gs(y-.25,.1)*F}
    else if(k==='out'){const m=gs(a-.5,.22)*gs(y-.3,.16)*F;Y=.012*m}
    else if(k==='cheek'){const m=gs(a-.45,.2)*gs(y+.13,.13)*F;Y=.008*m;X=.006*m}
    else if(k==='nose'){const m=gs(a-.1,.16)*ss(-.42,-.3,y)*ss(.12,-.1,y)*F;Y=.008*m+.0085*(1-lo)*d*lips;X=.003*gs(a-.36,.1)*gs(y+.2,.14)*F;Z=s*.002*gs(a-.14,.07)*gs(y+.17,.08)*F}
    else if(k==='jaw'){ // the jaw swings about a point just in front of the ear
      const ramp=ss(-.14,-.62,y)*ss(-.42,.12,x),w=lerp(ramp,lo,d*F)*(x>-.42?1:0),th=.5;X=th*(p[1]+.012)*w;Y=-th*(p[0]+.004)*w;const n=lips*d*(1-lo);Y+=.0035*n;const c=gs(a-.34,.14)*lips;Z=-s*.004*c}
    else if(k==='wide'){const c=gs(a-.33,.17)*gs(y-LIP,.13)*F;Z=s*.0125*c;Y=-.0065*c-.0045*lo*d*gs(y-LIP,.1)*F;X=-.003*c+.002*gs(a-.5,.09)*gs(y+.45,.16)*F}
    else if(k==='part'){Y=(lo<.5?.0062:-.0088)*d*gs(y-LIP,.085)*F*(lip===2?0:1);X=-.001*lips}
    else if(k==='smile'){const c=gs(a-.33,.17)*gs(y-LIP,.13)*F;Z=s*.0095*c;Y=.0105*c;X=-.003*c+.004*gs(a-.47,.12)*gs(y+.2,.12)*F}
    else if(k==='frown'){const c=gs(a-.33,.14)*gs(y-LIP,.11)*F;Y=-.0105*c+.004*gs(z,.2)*gs(y+.45,.1)*F;Z=s*.002*c;X=.004*gs(z,.22)*gs(y+.62,.12)*F}
    else if(k==='round'){Z=-s*.0095*gs(a-.3,.2)*gs(y-LIP,.12)*F;X=.0075*gs(z,.36)*gs(y-LIP,.1)*F}
    return[X,Y,Z]};
  const pos=[],col=[],uv=[],gl=[],fr=[],idx=[],pic=L.pic!==undefined,at=(x,y,z)=>{if(pic){uv.push(.5-z/PIC.wide,.5+y/PIC.wide);fr.push(ss(-.012,.022,x))}else uv.push(.31,.43)},mv=MOVES.map(()=>[]),q=C('#000'),lipC=C('#7a3a30').lerp(L.skin,.45),deep=C('#1c0504'),gum=C('#4a1512');
  const put=(x,y,z,lip)=>{const p=rest(x,y,z,lip),a=abs(z);pos.push(...p);at(...p);gl.push(lip>0&&lip<4?.2*open_(z):0);MOVES.forEach((k,i)=>mv[i].push(...shift(k,x,y,z,p,lip)));
    const hr=max(beard(x,y,z)*.92*brd.cover,hairy(x,y,z)*cut.cover);q.copy(L.skin).multiplyScalar(.9+.16*noise(z*5+3,y*5));
    if(x>0){q.multiplyScalar(1-.5*gs(a-.4,.16)*gs(y-.1,.11));q.lerp(L.hair,.85*gs(y-.275-.02*gs(a-.45,.2),.05)*ss(.07,.15,a)*ss(.72,.56,a));q.lerp(lipC,.8*max(gs(y+.36,.035),gs(y+.43,.045))*ss(.36,.28,a));q.multiplyScalar(1-.4*gs(y+.23,.035)*gs(a-.09,.06))}
    if(hr>0)q.lerp(C('#000').copy(L.hair).multiplyScalar(.65+.8*noise(z*16+x*3,y*5)),hr);if(lip!==undefined&&x>0&&lip>0&&lip<4)q.lerp(lip===2?deep:gum,min(1,open_(z)*2.2));col.push(q.r,q.g,q.b)};
  for(const r of ROWS){const y=r[0]??r,R=sqrt(max(0,1-y*y));for(let i=0;i<=AROUND;i++){const w=i/AROUND*2*PI-PI,a=w-.66*sin(w);put(R*cos(a),y,R*sin(a),r[1])}}
  const W=AROUND+1;for(let j=0;j<ROWS.length-1;j++)for(let i=0;i<AROUND;i++){const a=j*W+i,c=a+W;idx.push(a,a+1,c,a+1,c+1,c)}
  // teeth, behind the lips and out of sight until they are drawn back. The bottom row goes with the jaw. Good ones: nobody had sugar
  const skinN=pos.length/3;for(const top of[1,0]){const n=top?10:10,wd=top?.0062:.0055,e=top?-.0525:-.0395,g=top?-.0385:-.054;for(let i=0;i<n;i++){const zc=(i-(n-1)/2)*wd,c=abs(i-(n-1)/2),st=pos.length/3;for(const[u,h]of[[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]]){const z=zc+u*wd*.47,x=(top?.0735:.0705)-z*z*22-(u?.0009:0),y=(h?e+(top?.0016*(c>2)+(u?.0008:0):-(u?.0006:0)):g),p=[x,y,z];pos.push(...p);at(-9,y,z);gl.push(.62);q.set('#cfc09a').multiplyScalar((u?.55:.95)*(h?1:.7)*(1-.05*c));col.push(q.r,q.g,q.b);
        MOVES.forEach((k,m)=>mv[m].push(...(k==='jaw'&&!top?[.5*(y+.012),-.5*(x+.004),0]:[0,0,0])))}
      for(const a of[0,1])idx.push(...(top?[st+a,st+a+1,st+a+3,st+a+1,st+a+4,st+a+3]:[st+a,st+a+3,st+a+1,st+a+1,st+a+3,st+a+4]))}}
  const g=new T.BufferGeometry,A=(v,n)=>new T.Float32BufferAttribute(v,n);g.setIndex(idx);g.setAttribute('color',A(col,3));g.setAttribute('uv',A(uv,2));g.setAttribute('gl',A(gl,1));if(pic)g.setAttribute('fr',A(fr,1));
  // the light has to follow each movement too, or a wrinkle would not show
  const lit=P=>{const h=new T.BufferGeometry;h.setIndex(idx);h.setAttribute('position',A(P,3));h.computeVertexNormals();const n=h.attributes.normal.array;const same=L_=>{let x=0,y=0,z=0;for(const i of L_){x+=n[i*3];y+=n[i*3+1];z+=n[i*3+2]}const l=hypot(x,y,z)||1;for(const i of L_){n[i*3]=x/l;n[i*3+1]=y/l;n[i*3+2]=z/l}};for(let j=1;j<ROWS.length-1;j++)same([j*W,j*W+AROUND]);same([...Array(W).keys()]);same([...Array(W).keys()].map(i=>skinN-W+i));return n};
  const n0=lit(pos);g.setAttribute('position',A(pos,3));g.setAttribute('normal',A([...n0],3));g.morphTargetsRelative=true;g.morphAttributes.position=mv.map(v=>A(v,3));g.morphAttributes.normal=mv.map(v=>{const n=lit(pos.map((p,i)=>p+v[i]));return A([...n].map((c,i)=>c-n0[i]),3)});return g}

/* ---------------- one friend's head ---------------- */
let EYE,LID;
function eye(T,L,C){const g=new T.SphereGeometry(1,28,20);g.rotateZ(-PI/2);const P=g.attributes.position,K=[],c=C('#000'),a=C(['#3d2413','#4a2d17','#2c1a10','#5a3d1e'][L.f(12)*4|0]);for(let i=0;i<P.count;i++){const x=P.getX(i),r=hypot(P.getY(i),P.getZ(i));if(x>0&&r<.2)c.set('#020202');else if(x>0&&r<.5)c.copy(a).multiplyScalar(.8+.9*ss(.2,.4,r)*(1-ss(.42,.5,r)));else c.set('#c9bfb2').lerp(C('#a05a4c'),.55*ss(.62,1,r));K.push(c.r,c.g,c.b)}g.setAttribute('color',new T.Float32BufferAttribute(K,3));return g}
/* b: a friend's body from life.js. at: the middle of the head on its head bone. mat: the skin's material, made for a shape with movements in it */
export function head({T,C,noise,L,seed,mat,eyeMat}){
  EYE??=new T.Vector3(.0615,.0118,.0292);LID??=new T.SphereGeometry(1,18,9,0,PI*2,0,PI/2);
  const G=new T.Group,skin=new T.Mesh(shape(T,L,noise,C),mat);skin.frustumCulled=false;G.add(skin);const w=skin.morphTargetInfluences,lidM=new T.MeshStandardMaterial({color:C('#000').copy(L.skin).multiplyScalar(.53),roughness:.8,clippingPlanes:mat.clippingPlanes});
  const balls=eye(T,L,C),E=[1,-1].map(s=>{const g=new T.Group;g.position.set(EYE.x,EYE.y,s*EYE.z);const ball=new T.Mesh(balls,eyeMat),up=new T.Mesh(LID,lidM),lo=new T.Mesh(LID,lidM),h=new T.Group;ball.scale.setScalar(.0136);up.scale.setScalar(.0149);lo.scale.setScalar(.0147);h.rotation.y=-s*.18;h.add(up,lo);g.add(ball,h);G.add(g);return{ball,up,lo,s}});
  for(const s of[1,-1]){const e=new T.Mesh(LID.ear??=new T.SphereGeometry(1,10,8),lidM);e.position.set(-.006,-.002,s*.0775);e.scale.set(.019,.03,.0095);e.rotation.set(0,s*.35,-.15);G.add(e)}
  const now={up:.5,lo:.38,shake:0,chatter:0,pant:0};let t=seed*9,bl0=-9,blT=0,gx=0,gy=0,wx=0,wy=0,gT=0;const v=new T.Vector3;
  // m: which mood, k: how strongly, look: something to look at [x,y,z] as seen from the head (or nothing), shadow: whether it casts one
  function step(dt,m,k,look,shadow){t+=dt;skin.castShadow=shadow;skin.receiveShadow=true;const M=MOODS[m]||MOODS[0],r=min(1,dt*M.fast),q=.55+.45*k;const still=M.still;
    for(const n of['shake','chatter','pant'])now[n]=lerp(now[n],(M[n]||0)*k,r);now.up=lerp(now.up,lerp(.5,M.up,q),r);now.lo=lerp(now.lo,lerp(.38,M.lo,q),r);
    // nothing on a living face is ever quite still
    const tr=now.shake*(sin(t*47)*.5+sin(t*31+1)*.5)*.09,br=.5+.5*sin(t*(now.pant>.3?7.5:1.5));
    MOVES.forEach((n,i)=>{now[n]=lerp(now[n]||0,(M[n]||0)*k,r);let x=now[n];if(x>.05&&(n==='wide'||n==='in'||n==='jaw'||n==='part'))x+=tr;if(n==='jaw')x+=now.pant*.16*(br-.5)+now.chatter*.11*(.5+.5*sin(t*52))*(.4+.6*(sin(t*1.7)>-.2));else if(!still&&(n==='in'||n==='smile'))x+=.05*sin(t*.31+i*2+seed*7);w[i]=clamp(x,-.1,1.15)});
    if(t>blT){bl0=t;blT=t+(still?6+random()*5:now.up>.75?3+random()*4:random()<.2?.3:1.8+random()*4.5)}const u=(t-bl0)/.19,shut=u<1?sin(u*PI):0;
    // the eyes go to a thing before the head has turned to it. With nothing to look at they wander
    if(look){v.set(...look).sub(EYE);const d=hypot(v.x,v.z);wx=clamp(Math.atan2(-v.z,v.x),-.62,.62);wy=clamp(Math.atan2(v.y,d),-.4,.4)}else if(t>gT){gT=t+.6+random()*(still?9:3.2);wx=still?0:(random()-.5)*.6;wy=still?.02:(random()-.6)*.25}
    const e=min(1,dt*24);gx=lerp(gx,wx,e);gy=lerp(gy,wy,e);for(const o of E){o.ball.rotation.set(0,gx,gy,'YZX');
      const U_=(lerp(.0,1.0,now.up)+gy*.45)*(1-shut)-.16*shut,L_=lerp(-.02,1.0,now.lo)-gy*.2;o.up.rotation.z=max(-.16,U_);o.lo.rotation.z=PI-max(L_*(1-shut*.5),-.05)}}
  return{G,step,now,free(){skin.geometry.dispose();lidM.dispose();balls.dispose()}}}

/* ---------------- what this player feels ----------------
   me: the player, or nothing. sees(x,z): is there a clear line to it. near: animals close by, coming: is it coming for you. body: how you are, from camp.js.
   say(mood, strength, x, y, z): tells everybody else. grim: how many horrors this character has been through, kept with the character */
const FAR={see:.95,night:.42,hear:1.5};
export function faces(G){
  let shock=null,cur={m:0,k:0,at:null},sent='',sentT=0,late=0,wounded=0,bodyT=0,foul=0,relief=0,chased=0;const found=new Set;
  // Something horrible at x,z. how: 0 to 1, how bad. who: whose death or hurt it is, or 0. Called again and again while it goes on
  function horror(x,z,how,who=0){const m=G.me();if(!m||m.dead||G.above()||!(how>0))return;const d=hypot(x-m.x,z-m.z),lit=lerp(FAR.see,FAR.night,G.night()),seen=d<lit&&G.sees(x,z),t=G.now();
    if(!seen){if(how>.5&&d<FAR.hear&&(!shock||shock.k<.4)){shock={x,z,who,k:.45*(1-.4*d/FAR.hear),t0:t,t,heard:1};}return}
    const k=clamp(how*(1.12-.45*d/FAR.see)),on=shock&&!shock.heard&&t-shock.t<3&&shock.who===who;
    if(on){shock.t=t;shock.x=x;shock.z=z;shock.k=max(shock.k,k);if(k>=.45)count()}else if(!shock||shock.heard||k>=shock.k*.8||t-shock.t>4){shock={x,z,who,k,t0:t,t,heard:0,n:0};if(k>=.45)count()}}
  // once for each horror, however long it lasts
  function count(){if(shock.n)return;shock.hard=hard();shock.n=1;G.body.grim=min(99,(G.body.grim||0)+1)}
  // The more of it somebody has seen, the less shows. It never goes altogether
  const hard=()=>1/(1+.14*(G.body.grim||0));
  function feel(dt){const m=G.me(),t=G.now(),B=G.body;if(G.above())return[MOOD.blank,1,null];
    if((m.red||0)>.45)wounded=1.1;else wounded-=dt;if(wounded>0&&m.red>0.02)return[MOOD.pain,clamp(.55+.6*(1-m.hp)),null];
    let hunt=null,hd=.75;for(const b of G.near())if(b.mine&&!b.mine.def&&!b.dead&&G.fierce(b)){const d=hypot(b.x-m.x,b.z-m.z);if(d<hd){hd=d;hunt=b}}
    if(shock){const s=shock,h=s.hard??hard(),k=s.k*lerp(.45,1,h),a=t-s.t0,since=t-s.t,at=[s.x,G.ht(s.x,s.z)+.05,s.z];
      if(s.heard){if(since<5)return[MOOD.fear,k*(1-since/7),at]}
      else if(k<.4){if(since<1.6)return[MOOD.grimace,.35+k,at]}
      else if(a<.38&&h>.45)return[MOOD.flinch,k,at];
      else if(since<1.7&&h>.3)return[MOOD.horror,k,at];
      else if(since<5)return[MOOD.grimace,k,at];
      else if(since<8+22*k)return hunt&&hd<.5?[MOOD.fear,.9,hunt]:[MOOD.numb,k*clamp(1.3-since/(8+22*k)),since<9?at:null];
      if(since>5)shock=null}
    if(hunt){chased=t;relief=0;return[MOOD.fear,clamp(1.15-hd*.9,.4,1)*(1-.55*max(0,G.body.nerve?.()||0)),hunt]}if(G.body.trip>.25)return[MOOD.away,clamp(G.body.trip),null];
    if((bodyT-=dt)<0){bodyT=.5;foul=0;for(const p of G.bodies()){const d=hypot(p.x-m.x,p.z-m.z);if(d>.35||!G.sees(p.x,p.z))continue;if(d<.16&&p.rot>.15&&p.rot<1)foul=max(foul,1-d*3);const id=p.id||p.x+','+p.z;if(d<.28&&!found.has(id)){found.add(id);if(!(p.rot>=1))horror(p.x,p.z,p.rot>.15?.5:.62,0)}}}
    if(foul>0)return[MOOD.disgust,foul,null];if(chased&&t-chased>2.5&&t-chased<9&&m.air>.4)return[MOOD.ease,.5,null];
    const cold=B.cold||0,D=B.data;if(cold>.35)return[MOOD.cold,clamp(cold),null];if(m.air<.5)return[MOOD.puffed,clamp(1.2-m.air*1.6),null];
    if(D.leg>0||D.sprain>0||D.neck>0||Object.values(D.limb||{}).some(o=>o.s===2)||m.hp<.55||B.ill>0||B.fever?.()>.25)return[MOOD.ache,D.leg>0?1:.7,null];if(D.belly<.12||D.water<.12)return[MOOD.weary,1,null];if(m.lie||G.byFire(m))return[MOOD.ease,m.lie?.45:.8,null];return[0,0,null]}
  function step(dt){const m=G.me();if(!m||m.dead){if(!m)shock=null;cur={m:0,k:0,at:null};wounded=0;return cur}
    const[a,k,at]=feel(dt);cur={m:a,k:clamp(k),at:at?Array.isArray(at)?at:[at.x,at.y+at.size*.2,at.z]:null};
    if((late+=dt)>=.1){sentT+=late;late=0;const s=a+'|'+Math.round(cur.k*5)+(cur.at?'|'+cur.at.map(v=>Math.round(v*12)).join():'');if(s!==sent||sentT>4){sent=s;sentT=0;const r=v=>+v.toFixed(3);G.say(...(cur.at?[a,r(cur.k),...cur.at.map(r)]:[a,r(cur.k)]))}}return cur}
  return{horror,step,again(){sent=''},get mood(){return MOODS[cur.m].n},get now(){return cur},get shock(){return shock},reset(){shock=null;found.clear()}}}
// What a friend's phone says about their face, made safe: a mood there is, a strength from 0 to 1, and a place in the world, or nothing at all
export function told(a){const n=(v,l,h)=>typeof v==='number'&&v>=l&&v<=h;if(!Array.isArray(a)||!Number.isInteger(a[0])||!MOODS[a[0]]||!n(a[1],0,1))return null;const at=a.slice(2,5);return{m:a[0],k:a[1],at:at.length===3&&at.every(v=>n(v,-120,120))?at:null}}
