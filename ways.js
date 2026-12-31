// More ways to get fish, each of which plays differently: a net you throw, a net you leave standing and drive fish into, a fence of sticks across a river that they can't get past, a brush pile they hide in,
// bait thrown in to bring them to you, a lure drawn past the ones you can see, a loop slipped over a resting one, crushed seeds that stun them, and lungfish asleep in the mud. The harpoon's line and floats are here too.
// fishing.js calls ways() once, and passes on what each hands back.
// What rests on something real: fences and brush piles are old and found the world over, plant poisons were used on every continent people fish from, and lungfish burrows are known from the Triassic. That cycad seeds would do for a poison is a guess, as are all the numbers.
const {sin,cos,PI,hypot,min,max,abs,random,exp}=Math,U=22,M=1/U,lerp=(a,b,t)=>a+(b-a)*t;
export const WAYS={
  // far: metres. wide: metres from its middle to its edge. T: seconds in the air. sinks: seconds before he draws it in. deep: metres of water past which most get out underneath
  cast:{far:4.5,wide:1.4,T:.7,sinks:1.3,longest:.65,odds:.8,scared:.65,skill:.05,deep:1.7,most:6},
  // a loop on a stick. calm: how often it goes over one that hasn't noticed you. moving: metres a second past which it is hard
  noose:{reach:1.9,size:[.45,1.7],calm:.55,scared:.08,sneak:.2,skill:.08,moving:.35,snap:.2},
  // seeds: how many. wide: metres it spreads. after: seconds before it takes hold. longest: fish bigger than this only feel it
  stun:{seeds:4,wide:4,after:5,secs:50,longest:1.3},
  // bait thrown in. secs: how long it draws them, to begin with and for each bite of it. wide: metres it draws them from
  chum:{far:3.5,secs:[30,16],wide:7},
  // sticks sunk in a heap. It catches nothing. Fish gather in it
  pile:{sticks:8,wide:7,longest:1,deep:[.35,1.6]},
  // long: metres. near: metres from it that count as in it. scared, calm: how likely one that close is to be caught, each second, and through: how likely one that swims right through is, scared and calm. tears: metres of fish it won't hold
  gill:{long:3,near:.3,scared:3,calm:.12,through:[.9,.3],every:[420,0],holds:6,size:[.12,1.1],tears:1.25},
  // steer: how much better a trap near by does, for each length of it, up to three
  fence:{sticks:6,long:2.4,steer:.7,near:5},
  // a fish that is driven close to a trap's mouth goes in. in metres, and how likely each second
  driven:{near:.6,odds:.9},
  lung:{some:.14,back:4000,odds:.8,of:['Ceratodus','Arganodus','Ptychoceratodus']},
  // drawn: metres a second towards you. sees: metres. strikes: metres, and how likely each second. window: seconds to pull
  lure:{drawn:.55,sees:2.6,strikes:.5,odds:1.3,window:2.2},
  // far: metres it can be thrown. line: metres from which he draws it back in. What the line does once it is in something is in barbs.js
  harpoon:{far:7,line:9}};
// whether the way from one place to another crosses a length of fence. o.a is the way it runs
export function crosses(o,long,x0,z0,x1,z1){const s=sin(o.a),c=cos(o.a),h=long/2*M,u0=(x0-o.x)*c-(z0-o.z)*s,u1=(x1-o.x)*c-(z1-o.z)*s;if(u0*u1>=0)return false;const t=u0/(u0-u1),v=(lerp(x0,x1,t)-o.x)*s+(lerp(z0,z1,t)-o.z)*c;return abs(v)<h}
// how far a place is from it, and how far along
export const beside=(o,long,x,z)=>{const s=sin(o.a),c=cos(o.a),v=(x-o.x)*s+(z-o.z)*c,h=long/2*M;return hypot((x-o.x)*c-(z-o.z)*s,max(0,abs(v)-h))};

export function ways(G,X){const W=WAYS,{TR,put,lift,show,act,grab,haul,spot,mid,since,spend,fwd,wade,salt,lv,ahead,live,len,water,bait,baitOf,lead,gear,fished}=X,me=()=>G.me(),D=()=>G.data(),{hw,wl,wor}=G;
  const flat=(k,near)=>TR().filter(o=>o.k===k&&(!near||hypot(o.x-near.x,o.z-near.z)<9*M));

  /* ---------------- the net you throw ---------------- */
  const nets=[];
  function toss(e){const C=W.cast,b=ahead(e,C.far,.5,9,0,1),q=b?lead(b,C.T):water(e,3.5,.006);if(!q||G.iced(...q)||hw(...q)>-.004)return G.got('There’s no open water there');G.use('castnet');nets.push({h:D().held,o:G.mesh('castnet1',e.x,e.z),p:[e.x,e.y+1.3*M,e.z],q,t:0,got:null});G.gest?.('hurl:castnet',.8);G.practise(.5)}
  function netting(dt){const C=W.cast;for(let i=nets.length;i--;){const n=nets[i],[x,z]=n.q;n.t+=dt;const u=min(1,n.t/C.T);n.o.position.set(lerp(n.p[0],x,u),lerp(n.p[1],wl(x,z)-(u<1?0:min(.5,n.t-C.T)*.5*M),u)+sin(u*PI)*.9*M,lerp(n.p[2],z,u));n.o.scale.setScalar(.25+.75*u);n.o.rotation.y=u*2;if(u<1)continue;
      if(!n.got){n.got=[];G.wash(x,z,.9);const deep=-hw(x,z)*U>C.deep?.4:1;for(const b of G.nearL())if(n.got.length<C.most&&live(b)&&len(b)<C.longest&&hypot(b.x-x,b.z-z)<C.wide*M&&random()<min(.95,C.odds+C.skill*lv())*(b.sc?C.scared:1)*deep&&G.take(b,1))n.got.push(b);G.disturb(x,z,.3,.9,1)}
      for(const b of n.got)held(b);if(n.t<C.T+C.sinks)continue;let k=0;for(const b of n.got)if(live(b)&&!b.away&&grab(b))k++;wor.remove(n.o);nets.splice(i,1);G.give('castnet');if(D().held===n.h||D().held==='food')D().held='castnet';G.gest?.(k?'reel>prize:fish':'reel',1.5);if(!k)G.got(n.got.length?'You can’t carry any more food':'Only water in it');if(k)fished(x,z);G.touch()}}
  // it can't swim off
  function held(b){b.sc=null;b.to=null;b.v=0;b.brave=G.now()+2;b.stun=G.now()+1}

  /* ---------------- the loop ---------------- */
  function loop(e){const N=W.noose,b=ahead(e,N.reach,.7,N.size[1]);if(!b||len(b)<N.size[0])return G.got('Nothing in reach that it would hold');const p=(b.sc?N.scared:N.calm)+(e.st==='sneak'?N.sneak:0)+N.skill*lv()-(b.v*U>N.moving?.25:0);G.wash(b.x,b.z,.4);
    if(random()<p){if(grab(b))G.gest?.('reel>prize:fish',1.6);return}G.practise(.7);if(live(b)){G.take(b);G.spook(b,e.x,e.z,1)}if(random()<N.snap){G.use('noose');G.give('stick');return G.got('It has gone off with the loop')}G.got('It slipped out of the loop')}

  /* ---------------- seeds that stun, and bait thrown in ---------------- */
  const milk=[],crumbs=[];
  function stunning(dt){const S=W.stun;for(let i=milk.length;i--;){const q=milk[i];q.t+=dt;if(q.t>S.secs){milk.splice(i,1);continue}for(const b of G.nearL())if(live(b)&&len(b)<S.longest){const d=hypot(b.x-q.x,b.z-q.z)*U;if(d<S.wide&&q.t>S.after+d&&G.take(b)){held(b);b.stun=G.now()+4;b.txt='Floating on its side'}}}
    for(let i=crumbs.length;i--;)if((crumbs[i].t-=dt)<=0)crumbs.splice(i,1)}
  const stunned=(b)=>b.stun>G.now();

  /* ---------------- the harpoon's line and floats ---------------- */
  // missed, or through something small: with the line still in his hand he draws it in
  const backs=[];
  function reeling(dt,e){for(let i=backs.length;i--;){const q=backs[i];if((q.t-=dt)>0)continue;backs.splice(i,1);if(TR().includes(q.o)&&hypot(q.o.x-e.x,q.o.z-e.z)*U<W.harpoon.line){X.pickUp(q.o);G.gest?.('reel',.9)}}}
  const missed=o=>{if(!(gear().buoy>0))backs.push({o,t:.9})};

  /* ---------------- drawing fish ---------------- */
  // where a calm fish would sooner be
  function draw(b){let g=null,bd=99;for(const c of crumbs){const d=hypot(c.x-b.x,c.z-b.z);if(d<W.chum.wide*M&&d<bd){bd=d;g=c}}if(!g&&len(b)<W.pile.longest)for(const o of TR())if(o.k===7){const d=hypot(o.x-b.x,o.z-b.z);if(d<W.pile.wide*M&&d<bd){bd=d;g=o}}return g}
  // a lure is on its way in: the ones that see it come after it. True once one has struck
  function chased(c,dt,e){const Q=W.lure,d=hypot(e.x-c.x,e.z-c.z);if(d*U<1.2)return -1;c.x+=(e.x-c.x)/d*Q.drawn*M*dt;c.z+=(e.z-c.z)/d*Q.drawn*M*dt;if(hw(c.x,c.z)>-.004)return -1;let hit=0;for(const b of G.nearL()){if(!live(b)||b.sc||stunned(b)||len(b)<c.R.size[0]||len(b)>c.R.size[1])continue;const q=hypot(b.x-c.x,b.z-c.z)*U;if(q<Q.sees&&b.ok(c.x,c.z)){b.to=[c.x,c.z];b.dash=1}if(q<Q.strikes+len(b)*.4&&random()<1-exp(-dt*Q.odds))hit=1}return hit}

  /* ---------------- nets and fences that stand in the water ---------------- */
  const ends=o=>{const h=W.fence.long/2*M,s=sin(o.a),c=cos(o.a);return[[o.x+s*h,o.z+c*h],[o.x-s*h,o.z-c*h]]};
  // out from where he stands, or on from the end of the last one
  function row(e,k,long,deep){const o=TR().find(o=>o.k===8&&k===8&&ends(o).some(([x,z])=>hypot(x-e.x,z-e.z)<1.1*M)),from=o?ends(o).sort((p,q)=>hypot(p[0]-e.x,p[1]-e.z)-hypot(q[0]-e.x,q[1]-e.z))[0]:fwd(e,.35),x=from[0]-sin(e.yaw)*long/2*M,z=from[1]-cos(e.yaw)*long/2*M;
    if(!G.inside(x,z)||salt(x,z)&&k===8||TR().length>=X.most||TR().some(o=>(o.k===6||o.k===8)&&hypot(o.x-x,o.z-z)<long*.7*M))return null;for(const s of[-.4,0,.4]){const X_=x-sin(e.yaw)*s*long*M,Z_=z-cos(e.yaw)*s*long*M,h=hw(X_,Z_);if(h>(s?.006:-.006)||h<-deep*M||G.iced(X_,Z_))return null}return[x,z]}
  const fenced=(b,x,z)=>{for(const o of TR())if(o.k===8&&abs(o.x-b.x)<.4&&abs(o.z-b.z)<.4&&crosses(o,W.fence.long,b.x,b.z,x,z))return true;return false};
  const steers=o=>1+W.fence.steer*min(3,TR().filter(q=>q.k===8&&hypot(q.x-o.x,q.z-o.z)<W.fence.near*M).length);
  // real fish that come up against a net, or are driven into the mouth of a trap
  const was=new WeakMap;let sw=0;function sweep(dt){if((sw+=dt)<.15)return;const s=sw,any=TR().some(o=>o.k===6);sw=0;for(const o of[...TR()]){if(o.k!==0&&o.k!==5&&o.k!==6||!G.tends(o.x,o.z)||hw(o.x,o.z)>-.004)continue;const K=W.gill,D_=W.driven,net=o.k===6;for(const b of[...G.nearL()]){if(!live(b)||stunned(b))continue;const L=len(b),p=was.get(b),cut=net&&p&&hypot(p[0]-b.x,p[1]-b.z)<.1&&crosses(o,K.long,p[0],p[1],b.x,b.z);if(net?!cut&&beside(o,K.long,b.x,b.z)*U>K.near+L*.25:!b.sc||hypot(b.x-o.x,b.z-o.z)*U>D_.near)continue;
        if(net&&L>K.tears){if(b.sc&&random()<1-exp(-s*K.scared)){lift(o);G.drop('fibre',o.x,o.z);G.wash(o.x,o.z,1);G.got('Something big has gone through the net');break}continue}
        const S=X.sort(o).size;if(L<S[0]||L>S[1]||o.food.length>=X.room(o)||random()>(cut?K.through[b.sc?0:1]:1-exp(-s*(net?b.sc?K.scared:K.calm:D_.odds)))||!G.take(b,1))continue;o.food.push({from:b.id,diet:G.diet(b.id),f:1,c:0});G.wash(b.x,b.z,.6);G.carried(b);show(o);G.touch()}}if(any)for(const b of G.nearL())if(b.P.fishy)was.set(b,[b.x,b.z])}

  /* ---------------- what there is to do ---------------- */
  function options(e,k,K){const L=[],wet=wade(e);
    if(k==='gillnet'&&(K.stick||0)>1){const f=()=>row(me(),6,W.gill.long,2.2);if(f())L.push(act('Stand the net up',k,5,'mud:stake:stick>weave:gillnet',()=>{const q=f(),e=me();if(!q||!D().bag.gillnet||(G.kit().stick||0)<2)return;G.use('gillnet');G.use('stick',2);put({x:q[0],z:q[1],a:+e.yaw.toFixed(3),k:6,n:0});G.practise(2)},{now:1}))}
    if(k==='stick'&&lv()>=1&&G.still()>.6&&(K.stick||0)>=W.fence.sticks){const f=()=>row(me(),8,W.fence.long,1.3);if(f())L.push(act('Fence the river',k,6,'mud:stake:stick',()=>{const q=f(),e=me();if(!q||(G.kit().stick||0)<W.fence.sticks)return;G.use('stick',W.fence.sticks);put({x:q[0],z:q[1],a:+e.yaw.toFixed(3),k:8});G.practise(1.5)},{txt:'Pushing sticks in'}))}
    if(k==='stick'&&lv()>=1&&G.still()>.6&&(K.stick||0)>=W.pile.sticks){const f=()=>{const q=water(me(),2.2,W.pile.deep[0]*M,W.pile.deep[1]*M);return q&&!G.iced(...q)&&TR().length<X.most&&!TR().some(o=>o.k!==3&&hypot(o.x-q[0],o.z-q[1])<2*M)?q:null};if(f())L.push(act('Sink a brush pile',k,5,'mud:lay:stick',()=>{const q=f();if(!q||(G.kit().stick||0)<W.pile.sticks)return;G.use('stick',W.pile.sticks);put({x:q[0],z:q[1],a:random()*6,k:7});G.wash(...q,1);G.practise(1)},{txt:'Sinking sticks'}))}
    if(k==='food'&&baitOf()&&!crumbs.some(c=>hypot(c.x-e.x,c.z-e.z)<6*M)){const f=()=>{const q=water(me(),W.chum.far,.008);return q&&!G.iced(...q)?q:null};if(f())L.push(act('Throw some bait in',k,.8,'grab:cast:food0',()=>{const q=f(),n=q&&bait();if(!n)return;crumbs.push({x:q[0],z:q[1],t:W.chum.secs[0]+W.chum.secs[1]*n});G.ripple(...q,.5);G.touch()}))}
    if(k==='redseed'&&wet&&!salt(e.x,e.z)&&(K.redseed||0)>=W.stun.seeds&&K.stone&&!milk.length)L.push(act('Crush them into the water',k,4,'grab:grind:stone:seed',()=>{const e=me();if(!wade(e)||(G.kit().redseed||0)<W.stun.seeds)return;G.use('redseed',W.stun.seeds);const[x,z]=fwd(e,1.5);milk.push({x,z,t:0});G.ripple(x,z,.6);fished(x,z);G.practise(2)}));
    if((k==='stick'||k==='bone'||k==='axe')&&G.still()>.6&&!salt(e.x,e.z)){const h=hw(e.x,e.z),key=spot('l',e.x,e.z,2.5);if(h>.002&&h<.035&&G.slope(e.x,e.z)<.4&&since(key)>W.lung.back&&G.luck(...mid(key),77.1)<W.lung.some*(1.4-.8*(G.wetSeason?.()??.5)))L.push(act('Dig at a small hole',k,6,'mud:dig:stick>scoop',()=>{if(!(since(key)>W.lung.back))return;spend(key);if(random()<W.lung.odds)haul(W.lung.of[random()*3|0]);else G.got('Nobody home')},{txt:'Digging in the mud'}))}
    return L}
  function at(o){const there=()=>TR().includes(o)&&!o.food.length;if(o.food.length||G.still()<=1)return[];
    return o.k===6?[act('Take the net up','-',3,'mud:tug:gillnet',()=>{if(!there())return;if(!G.give('gillnet'))return;lift(o);G.give('stick',2)},{low:1})]:[act('Pull the sticks out','-',3,'mud:tug:stick',()=>{if(!there())return;const n=o.k===7?W.pile.sticks:W.fence.sticks;lift(o);G.give('stick',n)},{low:1})]}
  function use(k,e){if(k==='castnet'){toss(e);return true}if(k==='noose'){loop(e);return true}return false}
  // a net in the air is his again
  function stop(){for(const n of nets.splice(0)){wor.remove(n.o);G.give('castnet')}milk.length=crumbs.length=backs.length=0}
  return{options,at,use,stop,draw,chased,fenced,steers,stunned,missed,step(dt,e){netting(dt);reeling(dt,e)},world(dt){stunning(dt);sweep(dt)},get nets(){return nets.length},milk,crumbs}}

// what each looks like, in metres
export const wayShapes=({T,paint,fuse,rod,lump,wrapOf,GREY,PALE,CORD})=>{const cord=(w,h,d,x,y,z,c=CORD)=>paint(new T.BoxGeometry(w,h,d).translate(x,y,z),c,.1),sticks=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const bundle=()=>[paint(new T.SphereGeometry(.1,9,7).scale(1,1.5,.8),CORD,.25),...sticks(5,i=>lump(.03,GREY).translate(.09*cos(i*1.26),-.16,.07*sin(i*1.26)))];
  const mesh=(w,h,y)=>{const L=[];for(let i=0;i<=w/.25;i++)L.push(cord(.008,h,.008,0,y+h/2,-w/2+i*.25));for(let j=0;j<=h/.2;j++)L.push(cord(.008,.008,w,0,y+j*.2,0));return L};
  return{castnet:()=>fuse(bundle()),gillnet:()=>fuse([paint(new T.CapsuleGeometry(.07,.4,4,8).rotateZ(PI/2),CORD,.25),wrapOf(0,.075).rotateZ(PI/2)]),
    // thrown open: a round net with stones about its edge
    castnet1:()=>{const L=[],R=WAYS.cast.wide;for(let i=0;i<10;i++){const a=i*PI/5;L.push(cord(R,.012,.012,R/2,0,0).rotateY(a),lump(.05,GREY).translate(R*cos(a),-.03,-R*sin(a)))}for(const r of[.25,.5,.75,1])L.push(paint(new T.TorusGeometry(R*r,.008,3,22).rotateX(PI/2),CORD,.1));return fuse(L)},
    setnet:()=>{const w=WAYS.gill.long;return fuse([...mesh(w,1,.1),...[-1,1].map(s=>rod(1.8,.024).translate(0,.75,s*w/2)),...sticks(6,i=>paint(new T.BoxGeometry(.05,.03,.09),'#8a5f3a',.2).translate(0,1.12,-w/2+.25+i*.5))])},
    brush:()=>fuse(sticks(16,i=>rod(1.1+.3*sin(i*3),.014+.004*(i%3)).rotateZ(1.2+.5*sin(i*2.3)).rotateY(i*1.9).translate(.18*sin(i*4),.12+.045*i,.18*cos(i*5)))),
    fence:()=>{const w=WAYS.fence.long;return fuse([...sticks(17,i=>rod(1.55+.12*sin(i*5),.017).rotateX(.07*sin(i*3.1)).translate(.03*(i%2?1:-1),.62,-w/2+i*w/16)),...[.45,1.05].map(y=>paint(new T.CylinderGeometry(.016,.016,w,5).rotateX(PI/2).translate(0,y,0),'#7a6433',.2))])},
    noose:()=>fuse([rod(1.6,.013),paint(new T.TorusGeometry(.1,.006,4,16).translate(0,.9,0),CORD,.1)]),
    lure:()=>fuse([paint(new T.SphereGeometry(.03,8,6).scale(1.9,.6,.4),'#e6dcc0',.12),paint(new T.ConeGeometry(.018,.03,4).scale(1,1,.4).rotateZ(-PI/2).translate(-.065,0,0),'#a5402a',.1)]),
    harpoon:()=>fuse([rod(1.75,.018),wrapOf(.8,.026),paint(new T.ConeGeometry(.022,.3,6).translate(0,1,0),'#e6d9b6'),...[-1,1].map(s=>paint(new T.ConeGeometry(.012,.1,4).rotateZ(s*2.6).translate(s*.03,.93,0),'#e6d9b6')),...sticks(3,i=>paint(new T.TorusGeometry(.035,.006,4,10).rotateX(PI/2).translate(0,-.1+.02*i,0),CORD))]),
    buoy1:()=>fuse([0,1,2].map(i=>paint(new T.BoxGeometry(.2,.07,.12).rotateY(i).translate(.16*(i-1),.02,.05*(i%2)),'#9a6a40',.2))),
    // a small hide, sewn up and blown full of air
    buoy2:()=>fuse([paint(new T.SphereGeometry(.24,12,9).scale(1.35,.85,.9).translate(0,.12,0),'#d8b98c',.1),wrapOf(0,.05).rotateZ(PI/2).translate(.33,.14,0)])}};
