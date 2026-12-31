// A barbed point doesn't come out again. What lives through a stab with one goes off with the spear in it: a big fish drags it about until it's worn out, and a land animal bleeds, and leaves a trail to follow.
// camp.js calls barbs() once. Barbed points of bone are far older or far younger than this game's people, depending on whom you ask; that they hold fish and game is how harpoons have always worked. All the numbers are guesses.
const {sin,cos,PI,hypot,min,max,random}=Math,U=22,M=1/U;
export const BARB={
  // skill: fishing level that teaches it, or this many land animals killed (Vin: barbs are a land thing too)
  fish:1,kills:3,
  // least: the shortest fish it stays in, and the smallest land animal, in metres. Anything smaller comes back on the point
  least:[.5,.6],
  // tires: seconds a fish fights, to begin with and for each metre of it. rest: how long it then lies there before it shakes the spear off. haul: how near you must be, in metres
  // drag: metres a second, all it can manage with a spear in it once the first burst is over
  tires:[6,9],drag:.9,rest:50,haul:2,
  // land: seconds before it works loose. bleed: the share of its life it loses each second. drop: metres between spots of blood, and how long they stay
  land:45,bleed:.008,drop:1.3,stays:300,spots:70,
  // lost: metres off at which you have seen the last of it
  lost:90};
export const tiring=L=>BARB.tires[0]+BARB.tires[1]*L;
export function barbs(G){const L=[],spots=[],D=G.data,len=b=>b.row[2]*(b.grow||1),keep=()=>{D().snagged=L.map(q=>q.k);G.touch()};let geo=null,mat=null;
  const off=q=>{const i=L.indexOf(q);if(i>=0)L.splice(i,1);G.wor.remove(q.o);q.b.snag=q.b.tired=0;keep()},falls=(q,x,z)=>{off(q);G.lay(q.k,x,z)};
  // it has been stabbed and is getting away. True if the spear went with it
  function stay(b,k){const L_=len(b);if(!G.barbed(k)||L_<BARB.least[b.P.fishy?0:1]||!(D().bag[k]>0)||L.some(q=>q.b===b))return false;G.use(k);const o=G.mesh(k,b.x,b.z);L.push({b,k,o,t:0,n:0,x:b.x,z:b.z,id:b.id});keep();G.got('The spear has stuck in it');return true}
  function spot(x,z){geo??=new G.T.CircleGeometry(1,7).rotateX(-PI/2);mat??=new G.T.MeshLambertMaterial({color:'#4e0d0a',clippingPlanes:G.clip});for(let i=0;i<2;i++){const a=random()*6.28,r=random()*.25*M,X=x+cos(a)*r,Z=z+sin(a)*r,m=new G.T.Mesh(geo,mat);m.scale.setScalar((.05+.07*random())*M);m.position.set(X,G.ht(X,Z)+.03*M,Z);G.wor.add(m);spots.push({m,t:BARB.stays})}while(spots.length>BARB.spots)G.wor.remove(spots.shift().m)}
  function step(dt){for(let i=spots.length;i--;)if((spots[i].t-=dt)<=0)G.wor.remove(spots.splice(i,1)[0].m);
    for(const q of[...L]){const b=q.b,e=G.me();q.t+=dt;
      // it is dead, or gone, and the spear is where it was last
      if(b.dead||b.away||b.id!==q.id||e&&hypot(b.x-e.x,b.z-e.z)*U>BARB.lost){falls(q,b.dead?b.x:q.x,b.dead?b.z:q.z);continue}
      const L_=len(b),wet=b.P.swim;q.x=b.x;q.z=b.z;q.o.position.set(b.x,b.y+b.size*.15+.6*M,b.z);q.o.rotation.set(PI-.5,b.yaw,.25*sin(q.t*3));
      if(wet){const T=tiring(L_),done=q.t>T;if((q.n-=dt)<=0){q.n=done?2.5:.45;G.blood(b.x,b.z);if(!done)G.wash(b.x,b.z,.35*(1-.6*q.t/T))}
        if(!done){if(q.t>1.6)b.snag=BARB.drag*M;/* dart() in stalk.js keeps to it */b.puff=min(b.puff??1,max(0,1-q.t/T));if(!b.sc&&e)G.spook(b,e.x,e.z,.8)}
        else if(q.t<T+BARB.rest){b.tired=1;b.sc=null;b.to=null;b.brave=G.now()+2;b.v=min(b.v,.12*M);b.txt='Worn out'}
        else{b.tired=0;b.txt='It has shaken the spear off';falls(q,b.x,b.z)}
      }else{if(q.at===undefined||hypot(b.x-q.at[0],b.z-q.at[1])*U>BARB.drop){q.at=[b.x,b.z];if(G.hw(b.x,b.z)>0)spot(b.x,b.z)}
        if(G.drain(b,BARB.bleed*dt)){continue}if(q.t>BARB.land)falls(q,b.x,b.z)}}}
  // a tired fish within reach. He pulls it in by himself
  const near=e=>L.find(q=>q.b.P.swim&&q.b.tired&&hypot(q.b.x-e.x,q.b.z-e.z)*U<BARB.haul+len(q.b)*.3);
  function options(e){const q=near(e);return q?[{n:'Haul the fish in',w:q.k,now:1,auto:1,soon:1,f:()=>G.act('',1.4,'grab:reel>prize:fish',()=>{const e=G.me();if(!L.includes(q)||!e||near(e)!==q)return;const b=q.b;b.tired=0;off(q);G.give(q.k);G.drain(b,9);G.landed(b)})}]:[]}
  // what was still out there when the game was shut comes back to him
  function back(){const S=D().snagged||[];D().snagged=[];for(const q of[...L])G.wor.remove(q.o);L.length=0;for(const k of S)if(G.known(k))D().bag[k]=(D().bag[k]||0)+1}
  // somebody new sets out: what the last one left in an animal is let go
  const loose=()=>{for(const q of[...L])falls(q,q.x,q.z)};
  return{stay,step,options,back,loose,get out(){return L.length},list:L,spots}}
