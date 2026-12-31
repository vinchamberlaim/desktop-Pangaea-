// A spear mostly stays in a big fish that lives through it. A plain point slips out again before long. A barbed one never does (Vin): the fish drags it about until it's worn out, gets its breath back and starts again. A land animal goes off with a barbed one too, bleeds, and leaves a trail to follow.
// camp.js calls barbs() once. Barbed points of bone are far older or far younger than this game's people, depending on whom you ask; that they hold fish and game is how harpoons have always worked. All the numbers are guesses.
const {sin,cos,PI,hypot,min,max,random}=Math,U=22,M=1/U;
export const BARB={
  // skill: fishing level that teaches it, or this many land animals killed (Vin: barbs are a land thing too)
  fish:1,kills:3,
  // least: the shortest fish it stays in, and the smallest land animal, in metres. Anything smaller comes back on the point
  least:[.5,.6],
  // tires: seconds a fish fights, to begin with and for each metre of it. rest: how long it then lies there before it has the strength to go on. haul: how near you must be, in metres
  // drag: metres a second, all it can manage with a spear in it once the first burst is over. hampers: the same for a plain one, until it falls out
  tires:[6,9],drag:.9,hampers:1.8,rest:50,haul:2,
  // a plain point in a fish. sticks: how often it stays in, stabbed and thrown. slips: seconds until it falls out, at least and at most
  sticks:[.7,.85],slips:[4,14],
  // land: seconds before the wound stops bleeding, though the spear is still in it. bleed: the share of its life it loses each second. drop: metres between spots of blood, and how long they stay
  land:45,bleed:.008,drop:1.3,stays:300,spots:70,
  // a harpoon's line, in metres: how much of it is in his hand, when it is pulled out of it, how far behind the floats trail, and how near he must be to them to take hold
  line:9,pulls:14,trail:2.2,grab:5,
  // lost: metres off at which a plain one is taken to have fallen out
  lost:90};
export const tiring=L=>BARB.tires[0]+BARB.tires[1]*L;
export function barbs(G){const L=[],spots=[],D=G.data,len=b=>b.row[2]*(b.grow||1),keep=()=>{D().snagged=L.map(q=>q.k);G.touch()};let geo=null,mat=null;
  const roped=q=>q.k==='harpoon'&&(q.b.P.swim||q.b.dom==='amph'),off=q=>{const i=L.indexOf(q);if(i>=0)L.splice(i,1);G.wor.remove(q.o);if(q.f)G.wor.remove(q.f);if(q.l){G.wor.remove(q.l);q.l.geometry.dispose()}if(!L.some(o=>o.b===q.b))q.b.snag=q.b.tired=0;keep()},falls=(q,x,z)=>{off(q);G.lay(q.k,x,z)};
  // it has been hit and is getting away. thrown: it isn't in his hand any more. True if the spear went with it
  function stay(b,k,thrown){const L_=len(b),fish=b.P.fishy,plain=!G.barbed(k);if(L_<BARB.least[fish?0:1]||plain&&(!fish||random()>BARB.sticks[thrown?1:0])||!thrown&&!(D().bag[k]>0))return false;if(!thrown)G.use(k);const o=G.mesh(k,b.x,b.z);L.push({b,k,o,t:0,n:0,x:b.x,z:b.z,id:b.id,a:L.filter(q=>q.b===b).length,...(plain?{slip:BARB.slips[0]+random()*(BARB.slips[1]-BARB.slips[0])}:{})});keep();G.got('The spear has stuck in it');return true}
  function spot(x,z){geo??=new G.T.CircleGeometry(1,7).rotateX(-PI/2);mat??=new G.T.MeshLambertMaterial({color:'#4e0d0a',clippingPlanes:G.clip});for(let i=0;i<2;i++){const a=random()*6.28,r=random()*.25*M,X=x+cos(a)*r,Z=z+sin(a)*r,m=new G.T.Mesh(geo,mat);m.scale.setScalar((.05+.07*random())*M);m.position.set(X,G.ht(X,Z)+.03*M,Z);G.wor.add(m);spots.push({m,t:BARB.stays})}while(spots.length>BARB.spots)G.wor.remove(spots.shift().m)}
  function step(dt){for(let i=spots.length;i--;)if((spots[i].t-=dt)<=0)G.wor.remove(spots.splice(i,1)[0].m);
    for(const q of[...L]){const b=q.b,e=G.me();q.t+=dt;
      // it is dead, or gone, and the spear is where it was last
      const gone=b.away||b.id!==q.id;if(gone&&!q.slip){off(q);continue}/* it got away with it */if(b.dead||gone||q.slip&&(q.t>q.slip||e&&hypot(b.x-e.x,b.z-e.z)*U>BARB.lost)){falls(q,b.dead?b.x:q.x,b.dead?b.z:q.z);continue}
      const L_=len(b),wet=b.P.swim;q.x=b.x;q.z=b.z;q.o.position.set(b.x,b.y+b.size*.15+.6*M,b.z);q.o.rotation.set(PI-.5+.3*(q.a%3),b.yaw+q.a*1.1,.25*sin(q.t*3));if(q.slip&&wet&&q.t>1.6&&!(b.snag>0))b.snag=BARB.hampers*M;if(q.slip||L.find(o=>o.b===b&&!o.slip)!==q)continue; // one barb is enough to tire it
      const R=roped(q)?q.r??=G.buoy():null;if(R)rope(q,R,e,dt);
      if(wet){if(R?.bleed&&G.drain(b,R.bleed*dt))continue;const T=tiring(L_)*(R?R.tires:1),done=q.t>T;if((q.n-=dt)<=0){q.n=done?2.5:.45;G.blood(b.x,b.z);if(!done)G.wash(b.x,b.z,.35*(1-.6*q.t/T))}
        if(!done){if(q.t>1.6||q.taut)b.snag=(q.taut?.15:BARB.drag)*M;/* dart() in stalk.js keeps to it */b.puff=min(b.puff??1,max(0,1-q.t/T));if(!b.sc&&e)G.spook(b,e.x,e.z,.8)}
        else if(q.t<T+(R?R.rest:BARB.rest)){b.tired=1;b.sc=null;b.to=null;b.brave=G.now()+2;b.v=min(b.v,.12*M);b.txt='Worn out'}
        else{b.tired=0;b.txt='It has got its breath back';q.t=0}
      }else{if(q.t<BARB.land&&(q.at===undefined||hypot(b.x-q.at[0],b.z-q.at[1])*U>BARB.drop)){q.at=[b.x,b.z];if(G.hw(b.x,b.z)>0)spot(b.x,b.z)}
        if(q.t<BARB.land)G.drain(b,BARB.bleed*dt);else if(R?.bleed)G.drain(b,R.bleed*dt)}}}
  // the line on a harpoon: in his hand, or tied to floats that trail behind the fish on top of the water, so he can see where it has gone
  function rope(q,R,e,dt){const b=q.b,d=e?hypot(b.x-e.x,b.z-e.z):9,far=R.n?hypot((q.fx??b.x)-b.x,(q.fz??b.z)-b.z):0;let x,y,z;
    if(R.n){q.f??=G.mesh('buoy'+R.n,b.x,b.z);q.fx??=b.x;q.fz??=b.z;if(far*U>BARB.trail){const s=1-BARB.trail*M/far;q.fx+=(b.x-q.fx)*s;q.fz+=(b.z-q.fz)*s}x=q.fx;z=q.fz;y=max(G.wl(x,z),G.ht(x,z))-.02*M+.03*M*sin(q.t*5);q.f.position.set(x,y,z);q.f.rotation.set(.12*sin(q.t*4),b.yaw,.15*sin(q.t*3))}
    else{if(q.cut)return;if(!e||d*U>BARB.pulls){q.cut=1;if(q.l)q.l.visible=false;G.got('The line has pulled out of your hand');return}q.taut=d*U>BARB.line;/* he holds on, and one that is worn out comes to him */if(q.taut){const s=min(d-BARB.line*.95*M,(b.tired?1.2:.4)*M*dt)/d,X=b.x+(e.x-b.x)*s,Z=b.z+(e.z-b.z)*s;if(b.P.swim&&b.ok(X,Z)){b.x=X;b.z=Z}}x=e.x+cos(e.yaw)*.2*M;z=e.z-sin(e.yaw)*.2*M;y=e.y+1.1*M}
    if(!q.l){q.l=new G.T.Line(new G.T.BufferGeometry().setAttribute('position',new G.T.BufferAttribute(new Float32Array(6),3)),new G.T.LineBasicMaterial({color:'#b9aa80'}));q.l.frustumCulled=false;G.wor.add(q.l)}const p=q.l.geometry.attributes.position;p.setXYZ(0,x,y,z);p.setXYZ(1,b.x,b.y+b.size*.15,b.z);p.needsUpdate=true}
  // from how far off he can pull it in, and from where
  const holds=(q,e)=>!roped(q)?hypot(q.b.x-e.x,q.b.z-e.z)*U<BARB.haul+len(q.b)*.3:q.r?.n?min(hypot(q.fx-e.x,q.fz-e.z)*U,hypot(q.b.x-e.x,q.b.z-e.z)*U)<BARB.grab:hypot(q.b.x-e.x,q.b.z-e.z)*U<(q.cut?BARB.haul+len(q.b)*.3:BARB.line);
  // a tired fish within reach. He pulls it in by himself
  const near=e=>L.find(q=>!q.slip&&q.b.P.swim&&q.b.tired&&holds(q,e));
  function options(e){const q=near(e);return q?[{n:'Haul the fish in',w:q.k,now:1,auto:1,soon:1,f:()=>G.act('',1.4,'grab:reel>prize:fish',()=>{const e=G.me();if(!L.includes(q)||!e||near(e)!==q)return;const b=q.b;b.tired=0;for(const o of L.filter(o=>o.b===b)){off(o);G.give(o.k)}const s=max(0,1-1.3*M/max(.001,hypot(b.x-e.x,b.z-e.z))),X=b.x+(e.x-b.x)*s,Z=b.z+(e.z-b.z)*s;b.x=X;b.z=Z;G.drain(b,9);G.landed(b)})}]:[]}
  // what was still out there when the game was shut comes back to him
  function back(){const S=D().snagged||[];D().snagged=[];for(const q of[...L])for(const o of[q.o,q.f,q.l])if(o)G.wor.remove(o);L.length=0;for(const k of S)if(G.known(k))D().bag[k]=(D().bag[k]||0)+1}
  // somebody new sets out: what the last one left in an animal is let go
  const loose=()=>{for(const q of[...L])falls(q,q.x,q.z)};
  return{stay,step,options,back,loose,get out(){return L.length},list:L,spots}}
