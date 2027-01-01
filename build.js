// Building: pieces that snap together, what holds them up, and what the space inside is like. camp.js calls build() once and owns the list of pieces.
// A piece is {x,z,y,a,p,s,hp}: where it stands, how high its bottom is, which way it faces, which piece it is (a place in PIECES), how skilled the builder was, how sound it still is.
// The list is camp.js's D.walls, so a stick wall from before there were pieces is one too: it has no p.
//
// Every piece belongs to a square 2.2 m on a side. Square pieces (a base, a floor, a roof, a lean-to, a corner) are placed by their middle.
// Pieces that stand on an edge (a wall, a doorway, a leaning wall, a ladder) are placed by the middle of that edge and face outwards.
import * as T from 'three';
const {sin,cos,PI,hypot,min,max,abs,floor,round,sqrt}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),wrap=a=>Math.atan2(sin(a),cos(a));
export const S=2.2,H=2.2,RISE=1.1; // the side of a square, how high a wall is, and how much a roof climbs across a square, in metres

/* ---------------- the pieces ---------------- */
// need: what it takes. skill: how good a builder you must be before it occurs to you. hp: how much it stands, where an old stick wall is 3 and a hunter 6 metres long gets through that in about 7 seconds
// sort: what it takes up room with. t: seconds to put together. n: what the button says to someone who can't see the picture
export const PIECES=[
  {k:'fence',n:'Fence',sort:'edge',hp:3,need:{stick:4,fibre:1}}, // the stick wall from before, no longer offered
  {k:'base',n:'Level base',sort:'base',hp:9,skill:0,t:5,need:{log:1,stick:4,fibre:2},have:{axe:1}},
  {k:'wall',n:'Wall',sort:'edge',hp:4.5,skill:0,t:3.5,need:{stick:5,fibre:1}},
  {k:'corner',n:'Corner',sort:'corner',hp:8,skill:0,t:5.5,need:{stick:9,fibre:2}},
  {k:'lean',n:'Leaning wall',sort:'edge',hp:5.5,skill:0,t:3.5,need:{stick:5,fibre:1}},
  {k:'floor',n:'Floor',sort:'floor',hp:4,skill:1,t:4,need:{stick:7,fibre:2}},
  {k:'roof',n:'Roof',sort:'roof',hp:3,skill:0,t:4,need:{stick:4,fibre:4}},
  {k:'door',n:'Doorway',sort:'edge',door:1,hp:4,skill:1,t:4,need:{stick:5,fibre:2}},
  {k:'leanto',n:'Roof on props',sort:'base',hp:3,need:{stick:4,fibre:4}}, // what a roof becomes when it is put down by itself
  {k:'ladder',n:'Notched pole',sort:'ladder',hp:3,skill:1,t:3,need:{stick:4,fibre:1},have:{axe:1}},
  // dry stone, laid without mud, a course at a time (g, 1 to 3). hp is for each course
  {k:'stone',n:'Stone wall',sort:'edge',laid:1,hp:9,skill:2,t:7,need:{stone:10}},
  // a row of sharp poles leaning outwards. People slip between them. What they do to an animal is in camp.js
  {k:'stakes',n:'Sharpened stakes',sort:'stakes',hp:5,skill:0,t:6,need:{stick:6,fibre:1},have:{knife:1}},
  // whole logs laid on their sides between posts. Then they can be worked where they lie, with an axe (w, 0 to HEWN), until they look something like planks
  {k:'logwall',n:'Log wall',sort:'edge',log:1,hp:9,skill:1,t:8,need:{log:3},have:{axe:1}},
  {k:'logdoor',n:'Log doorway',sort:'edge',log:1,door:1,hp:8,skill:1,t:8,need:{log:3},have:{axe:1}},
  // a log cabin goes up a few logs at a time (g, like the courses of a stone wall). The ends are notched and stick out, and lock into the ones that cross them. hp is for each course
  {k:'cabin',n:'Cabin wall',sort:'edge',laid:1,wood:1,hp:6.5,skill:2,t:8,need:{log:2},have:{axe:1}},
  {k:'cabindoor',n:'Cabin doorway',sort:'edge',laid:1,wood:1,door:1,hp:6,skill:2,t:8,need:{log:2},have:{axe:1}},
  // two stone sides, and across the top of them one long piece, the lintel (w: 1 a log, 2 a long flat stone), which goes on with the last course
  {k:'stonedoor',n:'Stone doorway',sort:'edge',laid:1,door:1,hp:8,skill:2,t:7,need:{stone:7}},
  // a round hut on a frame of big bones, as people really built them out of mammoth. It stands by itself on the ground, and goes up in stages (g, 1 to 3): the ring of bones, the ribs that meet over it, and hides over them. hp is for each stage
  {k:'hut',n:'Bone and hide hut',sort:'hut',hut:1,door:1,hp:5.5,skill:0,t:9,need:{bigbone:6,fibre:3}},
  // hides over a ridge pole, with a flap at one end. It goes up in one go and comes down whole, to be put up somewhere else
  {k:'tent',n:'Hide tent',sort:'tent',tent:1,door:1,hp:6,skill:0,t:9,need:{rawhide:4,stick:6,fibre:4}},
  // logs split down the middle and laid side by side with the flat side up (Vin). It does what a level base does. deck: it counts as one
  {k:'halves',n:'Split-log floor',sort:'base',deck:1,hp:12,skill:1,t:7,need:{log:4},have:{axe:1}},
  // a roof with a hole left in the thatch for the smoke (Vin: a smoke hole, and no windows). The fire goes right under it, and a chimney goes up through it later
  {k:'vent',n:'Roof with a smoke hole',sort:'roof',vent:1,hp:2.8,skill:0,t:5,need:{stick:5,fibre:3}},
  // earth heaped up and beaten hard between poles, thick at the foot. It doesn't burn. as: it counts as an ordinary wall in everything else
  {k:'earth',n:'Earth wall',sort:'edge',as:'wall',hp:8,skill:0,t:9,need:{earth:12}}];
export const VENT={w:.42,from:-.1,to:.72,mid:.31}; // half its width, and how far up the slope it starts and ends, in metres from the middle of the square
export const P=Object.fromEntries(PIECES.map((p,i)=>[p.k,i]));
// a camp may hold a piece from a newer version of the game than this one: that counts as a fence
const kind=o=>PIECES[o.p||0]||PIECES[0],as=K=>K.deck?'base':K.vent?'roof':K.as||K.k,EDGE=new Set(['edge','ladder']);
// how high a course of stones is, in metres, how many courses make a whole wall, and how good a builder you must be to lay each
export const COURSE=H/3,COURSES=3,LAY=[2,2,3],HANG=[2,3,3];
// how far out from the foot of a wall the row stands, and how far its points reach beyond that, in metres
export const STAKES={out:.55,tip:.95};
// how many goes with the axe it takes to turn logs into rough planks, how good a builder you must be for each, and how much stronger each makes it
export const HEWN=4,HEW=[1,1,2,2],BETTER=.15;
// The hut. r: how far out its ring stands, h: how high it is in the middle, n: how many sides, one of them the way in. more: what the second stage takes, hides: any one of these for the third, with tie as well. back: what is left when it comes down, for each stage
export const HUT={r:2,h:2.35,n:10,way:1.72,hole:.3,lie:.9,stages:3,more:{bigbone:6,fibre:3},hides:[{rawhide:6},{bigrawhide:3},{rawhide:2,bigrawhide:2},{rawhide:4,bigrawhide:1}],tie:{fibre:4},tight:.95};
// The tent, in metres. w and l: half its width at the ground and half its length, h: the ridge
export const TENT={w:1.3,l:1.45,h:1.85,lie:.7,tight:.95};
const isTent=o=>!!kind(o).tent,tentSides=o=>{const[u,v]=ALONG(o.a),[p,q]=OUT(o.a),{w,l}=TENT,at=(s,f)=>[o.x+(u*s+p*f)*M,o.z+(v*s+q*f)*M];return[[...at(0,l),o.a,w],[...at(0,-l),o.a,w],[...at(w,0),o.a+PI/2,l],[...at(-w,0),o.a+PI/2,l]]};
const isHut=o=>!!kind(o).hut,HALF=PI/HUT.n;
// how high the hides are, so far out from the middle, in metres
export const domed=r=>HUT.h*(1-min(1,r/HUT.r)**2.6)**(1/2.6);
// its sides, as [middle x, middle z, facing], the way in first
const sidesOf=o=>Array.from({length:HUT.n},(_,i)=>{const a=o.a+i*2*HALF,[u,v]=OUT(a),r=HUT.r*cos(HALF)*M;return[o.x+u*r,o.z+v*r,a]});
const isLog=o=>!!kind(o).log,isDoor=o=>!!kind(o).door,LOGS=["logwall","logdoor","logflap"].flatMap(k=>[0,1,2,3,4].map(w=>[k+(w||""),k,w/HEWN]));
// how much of the wind a piece keeps out where it stands: sticks and round logs have gaps between them, and working the logs closes them
const tight=o=>isHut(o)?HUT.tight:isTent(o)?TENT.tight:isLaid(o)||kind(o).need.earth?1:isLog(o)?.9+.1*(o.w||0)/HEWN:.9;
// what holds the wall up over a stone doorway
export const LINTEL=['','log','slab'];
const isRock=k=>k==='stone'||k==='stonedoor';
const isLaid=o=>!!kind(o).laid,isCabin=o=>isLaid(o)&&!!kind(o).wood,whole=o=>isHut(o)?o.g>=HUT.stages:!isLaid(o)||o.g>=COURSES,tallness=o=>isLaid(o)?(o.g||1)/COURSES:1;
export const strength=o=>kind(o).hp*(isLaid(o)||isHut(o)?o.g||1:isLog(o)?1+BETTER*(o.w||0):1)*(1+.25*(o.s||0));
// slope: the most a base can level off, from its highest corner to its lowest, in metres. It never cuts into the ground: the highest corner sits on it and posts fill in below the rest
export const LEVEL=1.5,TREAD=1.25;
// how well a trunk holds a floor lashed to it: nothing under 18 cm through the radius or 6 m tall, all of it from 30 cm
export const trunkHold=t=>t.r*U>.18&&t.h*U>6?.66+.34*clamp((t.r*U-.18)/.12):0;
const OUT=a=>[sin(a),cos(a)],ALONG=a=>[cos(a),-sin(a)]; // where a piece faces, and along it to its right
// the edges a piece stands on or offers, as [x,z,facing] in the game's units
const edgesOf=o=>[0,1,2,3].map(i=>{const a=o.a+i*PI/2,[u,v]=OUT(a);return[o.x+u*S/2*M,o.z+v*S/2*M,a]});
const wallsOf=o=>EDGE.has(kind(o).sort)?[[o.x,o.z,o.a]]:kind(o).sort==='corner'?edgesOf(o).slice(0,2):[];
const same=(a,b,c,d,t=.3)=>hypot(a-c,b-d)<t*M;

/* ---------------- shapes, in metres ---------------- */
// rough: a beginner's work is crooked and full of gaps, and gets straighter with skill
const ONE={g:0,len:S,i:0,l:0,r:0},chance=(a,b)=>{const n=abs(sin(a*127.1+b*311.7)*43758.5);return n-floor(n)};
// a row longer than this is more than one log end to end, as no trunk goes on for ever
export const ROW=4;
export function shapes({rod,paint,fuse,lump}){const W='#7a5a3c',D='#5f4631',L='#8b6a48',ST='#b39a5a',LEAF=['#6f7a3a','#7d7440','#5f6a34','#8a7f49'];
  const tie=(x,y,z,r=.06)=>paint(new T.TorusGeometry(r,.014,3,6).rotateY(PI/2).translate(x,y,z),ST);
  const bar=(l,r,x,y,z,c=L)=>rod(l,r,c).rotateZ(PI/2).translate(x,y,z);
  // logs that cross at a corner lie half a log higher one way than the other, so each rests in the notch of the one below
  const make=(r)=>{const j=(a)=>(Math.random()*2-1)*a*(r?1:.3),n=r?11:13;
    const stakes=(x0,x1,h,low=.5)=>{const O=[],m=max(2,round((x1-x0)/(2.2/n)));for(let i=0;i<m;i++){const l=h+low+j(.1);O.push(rod(l,.05,i%3?W:D).rotateZ(j(.045)).translate(x0+(i+.5)*(x1-x0)/m+j(.015),l/2-low,j(.025)))}return O};
    const wall=(h=H)=>{const O=stakes(-1.1,1.1,h);for(const y of[.45,1.2,1.95])O.push(bar(2.24,.03,0,y+j(.05),.065),bar(2.24,.026,0,y+.05+j(.04),-.065));for(let i=0;i<4;i++)for(const y of[.47,1.97])O.push(tie(-.9+i*.6,y,0,.075));return O};
    const deck=()=>{const O=[];for(let i=0;i<14;i++)O.push(rod(2.2+j(.05),.062,i%4?W:'#6a4d33').rotateX(PI/2).translate(-1.03+i*.158,-.06,j(.03)));return O};
    // a panel of poles with fern laid over it like tiles. It lies flat here, high towards +z, and is tilted afterwards
    const thatch=(l,hole)=>{const O=[],h0=VENT.from*l/S,h1=VENT.to*l/S,w=VENT.w;for(let i=0;i<5;i++)if(hole&&i===2)for(const[a,b]of[[-l/2-.1,h0],[h1,l/2+.1]])O.push(rod(b-a,.035,L).rotateX(PI/2).translate(0,0,(a+b)/2));else O.push(rod(l+.2,.035,L).rotateX(PI/2).translate(-1+i*.5+j(.03),0,0));
      for(let i=0;i<4;i++){const z=-l/2+.2+i*(l-.4)/3;if(hole&&z>h0&&z<h1)for(const s of[-1,1])O.push(bar(1.12-w,.025,s*(1.12+w)/2,.04,z));else O.push(bar(2.24,.025,0,.04,z))}
      if(hole){for(const x of[-w,w])O.push(rod(h1-h0+.3,.03,D).rotateX(PI/2).translate(x,.12,(h0+h1)/2));for(const z of[h0,h1])O.push(bar(w*2+.3,.03,0,.15,z,D))}
      const rows=8,m=r?10:13;for(let k=0;k<rows;k++)for(let i=0;i<m;i++){if(hole){const x=-1.05+(i+.5)*2.2/m,z=-l/2+.12+(k+.5)*l/rows;if(abs(x)<w+.08&&z>h0-.3&&z<h1+.3)continue}const g=new T.ConeGeometry(.17,.8,4,1).scale(1,1,.13).rotateX(-PI/2+.1).rotateY(j(.35)).translate(-1.05+(i+.5)*2.2/m+j(.05),.1+j(.015),-l/2+.12+(k+.5)*l/rows);O.push(paint(g,LEAF[(k*3+i*7)%4],.3))}return O};
    const tilt=(O,run,rise)=>O.map(g=>g.rotateX(-Math.atan2(rise,run)).translate(0,rise/2,0));
    const len=hypot(S,RISE),steep=1.8,run=sqrt(len*len-steep*steep);
    // logs lying on their sides. f: how far they have been worked, 0 round with the bark on, 1 rough slabs with bark left along the edges. No two are at quite the same stage
    // Walls in a row are one long log to look at (Vin). So everything about a log goes by where along the whole row you are, and which log up it is, and never by chance: two pieces that meet have the same thickness, bend, bark and axe marks there. It gets thinner towards one end, like a trunk, every other one the other way about
    // run: this piece's share of the row. g: how far its middle is from the middle of the row, len: how long the row is, l and r: how many courses the piece on that side has (0: nothing there, so the end shows)
    const PITCH=.245,PALE=['#96734b','#876540','#a07d53','#8d6d49'],lie=(l,x,y,i,f,run=ONE)=>{const V=x+run.g,ph=i*1.9+run.len*.7,R0=.114+(chance(i,run.len)*2-1)*.008*(r?1:.3),rad=X=>R0+.012*(i%2?1:-1)*(X+V)/run.len*min(2,run.len/S),bend=.012*(r?1.7:1),n8=max(2,round(l/.32)),g0=new T.CylinderGeometry(1,1,l,10,n8).rotateZ(PI/2),p=g0.attributes.position,
        // how far each stretch of it has got, how thick it is there and how far up and down it reaches: hacked, not sawn
        far=X=>f>0&&f<1?clamp(f+.34*sin(i*2.7+(X+V)*2.2+1)):f,t=X=>rad(X)+(.05+.012*sin((X+V)*5+ph*3)-rad(X))*far(X),h=(X,s)=>rad(X)+(PITCH/2+.009+.012*(r?1.3:1)*sin((X+V)*4.3+ph*4+s)-rad(X))*far(X);
      for(let n=0;n<p.count;n++){const X=p.getX(n),Y=p.getY(n)*rad(X);p.setY(n,clamp(Y*(1+.3*far(X)),-h(X,2),h(X,0))+bend*(1-.8*f)*sin((X+V)*2+ph));p.setZ(n,clamp(p.getZ(n)*rad(X),-t(X),t(X))+bend*sin((X+V)*2.6+ph*2))}
      const g=paint(g0.translate(x,y,0),i%3?'#5f4631':'#6a4d33',.2);if(f>0)g.computeVertexNormals();
      // bare wood where the axe has been and at the ends, with bark left along the edges and in the hollows
      const c=new T.Color(PALE[i%4]),N=g.attributes.normal,C=g.attributes.color,P_=g.attributes.position;for(let n=0;n<C.count;n+=3){const w=P_.getX(n),e=abs(N.getX(n))>.9&&!(run.l&&w<-1.09&&w>-1.11||run.r&&w>1.09&&w<1.11),X=(w+P_.getX(n+1)+P_.getX(n+2))/3-x,a=far(X)>.3+.12*sin((X+V)*9+ph)&&abs(N.getZ(n))>.8;if(e||a){const s=1+j(.16);for(let m=0;m<3;m++)C.setXYZ(n+m,c.r*s,c.g*s,c.b*s)}}return g};
    // half a log on its round side, from x0 to x1, with the split face on top. It carries on through a row like the logs in a wall
    const half=(x0,x1,z,i,run=ONE)=>{const l=x1-x0,x=(x0+x1)/2,V=x+run.g,ph=i*2.3+run.len,g0=new T.CylinderGeometry(1,1,l,10,max(2,round(l/.32))).rotateZ(PI/2),p=g0.attributes.position;
      for(let n=0;n<p.count;n++){const X=p.getX(n)+V,R=.138+.006*(i%2?1:-1)*X/run.len*2;p.setY(n,p.getY(n)>-.01?.004*sin(X*7+ph*3):p.getY(n)*R);p.setZ(n,clamp(p.getZ(n)*R+.004*sin(X*3.1+ph),-.1385,.1385))}
      const g=paint(g0.translate(x,0,z),i%3?'#5f4631':'#6a4d33',.2);g.computeVertexNormals();const N=g.attributes.normal,C=g.attributes.color,P_=g.attributes.position,c=new T.Color(PALE[i%4]);
      for(let n=0;n<C.count;n+=3){const w=P_.getX(n),e=abs(N.getX(n))>.9&&!(run.l&&w<-1.09||run.r&&w>1.09);if(e||N.getY(n)>.7){const s=1+j(.1);for(let m=0;m<3;m++)C.setXYZ(n+m,c.r*s,c.g*s,c.b*s)}}return g};
    const logs=(x0,x1,f,a=-2,b=9,run=ONE)=>{const O=[];for(let i=a;i<b;i++){/* an end that meets another is cut dead square at the edge of the piece */const l=run.l&&x0<-1.05?-1.1:x0+j(.03),e=run.r&&x1>1.05?1.1:x1+j(.03);O.push(lie(e-l,(l+e)/2,.12+i*PITCH,i+2,f,run))}return O},pegs=(x,f)=>[-1,1].map(s=>rod(H+.55,.045,D).translate(x+j(.03),H/2-.22,s*(.16-.055*f))),
      // the posts stand at the ends of the row, and by every other piece along it
      logwall=(f,run=ONE)=>fuse([...logs(-1.1,1.1,f,-2,9,run),...(run.l?[]:pegs(-.88,f)),...(run.r?[]:pegs(.88,f)),...(run.l&&run.r&&run.i%2?pegs(0,f):[])]),
      logdoor=(f,run=ONE)=>fuse([...logs(-1.1,-.52,f,-2,8,run),...logs(.52,1.1,f,-2,8,run),...logs(-1.1,1.1,f,8,9,run),...(run.l?[]:pegs(-.95,f)),...(run.r?[]:pegs(.95,f)),...[-.5,.5].map(x=>rod(H+.2,.065,D).translate(x,H/2-.35,0))]),
      logflap=f=>{const O=[];for(let i=0;i<4;i++)O.push(lie(1.72+j(.05),0,0,i,f).rotateZ(PI/2).translate(-.36+i*.24,.92,0));for(const y of[.4,1.4])O.push(bar(.98,.035,0,y,.1-.03*f,D));return fuse(O)};
    // each course is three logs. up: this is the way that lies half a log higher. The gaps are stuffed with moss
    const MOSS=['#5d6a35','#6b6a3c','#535c33'],cabin=(g,up,door,run=ONE)=>{const O=[],top=3*g,moss=(x0,x1,y,i)=>O.push(paint(new T.BoxGeometry(x1-x0,.06,.1+.02*chance(i,7)-.01).translate((x0+x1)/2,y,0),MOSS[(i+9)%3],.3));
      for(let i=-2;i<top;i++){const y=(up?0:PITCH/2)+i*PITCH,full=!door||i>=8,last=up&&i===8,c=max(1,floor(i/3)+1),jl=run.l>=c,jr=run.r>=c,e0=jl?-1.1:-1.34+j(.06),e1=jr?1.1:1.34+j(.06);for(const[x0,x1]of full?[[e0,e1]]:[[e0,-.52+j(.02)],[.52+j(.02),e1]]){O.push(lie(x1-x0,(x0+x1)/2,y,i+2+(up?1:0),0,run));if(i<top-1||last)moss(jl?max(x0,-1.1):max(x0,-1.08),jr?min(x1,1.1):min(x1,1.08),y+PITCH/2,i)}}
      // a thin one to finish the lower side level with the top
      if(up&&g===COURSES){const e0=run.l>=g?-1.1:-1.34,e1=run.r>=g?1.1:1.34;O.push(lie(e1-e0,(e0+e1)/2,0,3,0,run).scale(1,.55,1).translate(0,9*PITCH-.055,0))}
      if(door)for(const x of[-.5,.5])O.push(rod(top*PITCH+.3-(g===COURSES?.25:0),.065,D).translate(x,(top*PITCH-.3-(g===COURSES?.25:0))/2,0));return fuse(O)};
    const cabins=Object.fromEntries(['cabin','cabindoor'].flatMap((k,d)=>[0,1].flatMap(up=>[1,2,3].map(g=>[k+(up?'up':'')+(g>1?g:''),run=>cabin(g,up,d,run)]))));
    const log={logwall,logdoor,logflap};
    /* the hut. The way in is at +z. Bones thick at the foot, bent in over the middle, and a hide between each two, pegged down with more bones */
    const BONE=['#d3c6a4','#cbbd98','#ddd2b4'],HIDES=['#8d6a48','#7d5c3e','#9a7752','#84603f','#a3835c'],arc=(t,s=0)=>{const y=HUT.h*sin(t),r=HUT.r*max(0,1-max(0,y/HUT.h)**2.6)**(1/2.6)+s;return[r,y]},top=Math.asin(domed(HUT.hole)/HUT.h),
      tube=(P,R,c)=>{const C=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(C,max(4,P.length*2),R,6);return paint(g,c,.1)},knob=(x,y,z,R,c)=>paint(new T.SphereGeometry(R,7,5).translate(x,y,z),c,.1),
      at=(a,r,y)=>[sin(a)*r,y,cos(a)*r],rib=(a,t0,t1,R,c,s=0)=>{const P=[];for(let i=0;i<=4;i++)P.push(at(a,...arc(t0+(t1-t0)*i/4,s)));return[tube(P,R,c),knob(...P[0],R*1.45,c),knob(...P[4],R*1.4,c)]},
      ring=(y,R)=>{const r=(()=>{const t=Math.asin(y/HUT.h);return arc(t)[0]})(),O=[];for(let i=1;i<HUT.n;i++){const a=(i*2-1)*HALF,b=(i*2+1)*HALF;O.push(tube([at(a-.05,r+.05,y+j(.04)),at((a+b)/2,r*cos(HALF)+.06,y+j(.04)),at(b+.05,r+.05,y+j(.04))],R,BONE[i%3]))}return O},
      way=()=>[...[-1,1].flatMap(s=>{const x=s*HUT.r*sin(HALF),z=HUT.r*cos(HALF);return[tube([[x,-.35,z],[x*1.04,.8,z+.05],[x*.96,HUT.way+.05,z]],.06,BONE[s+1]),knob(x*.96,HUT.way+.07,z,.09,BONE[1])]}),tube([[-.8,HUT.way,HUT.r*cos(HALF)],[0,HUT.way+.08,HUT.r*cos(HALF)+.03],[.8,HUT.way,HUT.r*cos(HALF)]],.05,BONE[2])],
      low=()=>[...way(),...Array.from({length:HUT.n-1},(_,i)=>i+1).flatMap(i=>i<HUT.n-1?rib((i*2+1)*HALF,-.12,.62,.06,BONE[i%3]):[]),...ring(.35,.04)],
      frame=()=>[...low(),...Array.from({length:HUT.n},(_,i)=>i).flatMap(i=>rib((i*2+1)*HALF,.55,top,.045,BONE[(i+1)%3])),...ring(1.3,.035),paint(new T.TorusGeometry(HUT.hole,.035,5,12).rotateX(PI/2).translate(0,domed(HUT.hole),0),BONE[0],.1)],
      // a sheet over a grid of points
      sheet=(f,n,m,c)=>{const P=[];for(let i=0;i<n;i++)for(let k=0;k<m;k++){const q=[f(i/n,k/m),f((i+1)/n,k/m),f((i+1)/n,(k+1)/m),f(i/n,(k+1)/m)];P.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3])}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return paint(g,c,.09)},
      skins=()=>{const O=[];for(let i=0;i<HUT.n;i++){const a=(i*2-1)*HALF,from=i?-.09:Math.asin(HUT.way/HUT.h),cut=i?.5+j(.12):.98,on=(t0,t1,s,c)=>O.push(sheet((u,v)=>{const t=t0+(t1-t0)*v,[r,y]=arc(max(0,t),.055+s);return at(a+u*2*HALF,r*(1-.05*sin(PI*u)*cos(t))+(t<0?.12:0),t<0?-.28:y)},5,6,c));
          if(i)on(from,cut,.012,HIDES[(i*2)%5]);on(i?cut-.06:from,top,0,HIDES[(i*3+1)%5]);
          // laced where one hide meets the next
          if(i)for(let k=0;k<7;k++){const[r,y]=arc(.12+k*.17,.085);O.push(paint(new T.BoxGeometry(.13,.016,.016).rotateY(a).rotateZ(0).translate(...at(a,r,y)),ST,.2))}
          if(i)O.push(tube([at(a+.1,HUT.r+.2,.05),at(a+HALF,HUT.r*cos(HALF)+.24,.07),at(a+2*HALF-.1,HUT.r+.2,.05)],.055,BONE[i%3]))}
        // over the way in
        const z1=HUT.r*cos(HALF)+.02,x1=HUT.r*sin(HALF),t1=Math.asin(HUT.way/HUT.h),[r1]=arc(t1,.05);O.push(sheet((u,v)=>{const x=(u*2-1)*(x1+.06),k=r1*cos(HALF);return[x*(1-.18*(1-v)),HUT.way+.02+.1*(1-v)-.04*sin(PI*u)*v,k+(z1+.12-k)*v]},4,3,HIDES[1]));
        for(const s of[-1,1])O.push(sheet((u,v)=>{const y=-.2+(HUT.way+.24)*v,b=arc(Math.asin(clamp(y/HUT.h)),.05)[0]*cos(HALF);return[s*(x1+.03),y,b+(z1-b)*u]},2,6,HIDES[3]));return O};
    // the tent: two pairs of crossed poles, a ridge pole, hides laced together over it, and stones along the foot
    const TW=TENT.w,TL=TENT.l,TH=TENT.h,slope=(s,u0,u1,c)=>sheet((u,v)=>{const z=-TL+2*TL*(u0+(u1-u0)*u);return[s*(TW*(1-v)+.03),TH*v+.05-.07*sin(PI*v)*sin(PI*u)-(v<.01?.2:0),z*(1+.02*v)]},5,5,c),
      end=(z,x0,x1,c)=>sheet((u,v)=>{const x=x0+(x1-x0)*u;return[x*(1-v+.07),-.12+(TH+.14)*v,z+.03*sin(PI*v)*sin(5*u)]},5,6,c),
      tent=()=>{const O=[tube([[0,TH,-TL-.22],[0,TH+.02,0],[0,TH,TL+.22]],.04,W)];for(const z of[-TL,TL])for(const s of[-1,1])O.push(tube([[s*(TW+.03),-.25,z],[-s*.16,TH+.28,z]],.035,s>0?L:D));
        for(const s of[-1,1])for(let i=0;i<3;i++)O.push(slope(s,i/3-(i?.03:0),(i+1)/3,HIDES[(i*2+(s>0?1:0))%5]));O.push(end(-TL,-TW,.05,HIDES[1]),end(-TL,-.05,TW,HIDES[3]));
        for(const s of[-1,1])for(let i=0;i<5;i++)O.push(lump(.11+j(.02),'#7a746a',.7).translate(s*(TW+.1+j(.04)),.04,-TL+.25+i*(TL*2-.5)/4));for(const z of[-TL,TL])O.push(tie(0,TH+.02,z,.07));return O};
    return{tent:()=>fuse(tent()),tentflap:()=>fuse([end(TL,-TW,.06,HIDES[4]),end(TL+.02,-.06,TW,HIDES[0])]),
      tentopen:()=>fuse([-1,1].map(s=>sheet((u,v)=>{const x=TW*(1-v),w=.12+.32*abs(v-.4);return[s*(x+.09-u*min(w,x)),-.1+(TH+.12)*v,TL+.03+.05*sin(u*9)]},5,7,HIDES[s>0?4:0]))),
      hut:()=>fuse(low()),hut2:()=>fuse(frame()),hut3:()=>fuse([...frame(),...skins()]),
      hutflap:()=>fuse([sheet((u,v)=>[(u*2-1)*.6,.03+(HUT.way-.02)*v,HUT.r*cos(HALF)+.09+.04*sin(u*9)*(1-v)],8,5,HIDES[4])]),
      hutopen:()=>fuse([sheet((u,v)=>{const w=.12+.26*abs(v-.45);return[.6-w*u*1.1,.05+(HUT.way-.04)*v,HUT.r*cos(HALF)+.1+.05*sin(u*14)]},8,6,HIDES[4]),tie(.5,.82,HUT.r*cos(HALF)+.1,.09)]),
      ...Object.fromEntries(LOGS.map(([id,k,f])=>[id,run=>log[k](f,run)])),...cabins,fence:null,
      base:()=>{const O=deck();for(const z of[-.95,.95])O.push(bar(2.3,.085,0,-.2,z,D));for(const x of[-.9,.9])for(const z of[-.95,.95])O.push(tie(x,-.16,z,.11));return fuse(O)},
      halves:run=>{const O=[];for(let i=0;i<8;i++)O.push(half(run?.l?-1.1:-1.1+j(.05),run?.r?1.1:1.1+j(.05),(i-3.5)*.275,i,run));for(const x of[-.75,.75])O.push(rod(2.2,.09,D).rotateX(PI/2).translate(x,-.21,0));return fuse(O)},
      wall:()=>fuse(wall()),
      corner:()=>fuse([...wall().map(g=>g.translate(0,0,1.1)),...wall().map(g=>g.translate(0,0,1.1).rotateY(PI/2)),rod(H+.75,.075,D).translate(1.1,H/2-.12,1.1)]),
      // the foot is on the edge and the top leans in over the square
      lean:()=>fuse([...wall(2.4).map(g=>g.rotateX(-Math.atan2(1.1,H))),rod(1.9,.045,D).rotateX(.75).translate(.8,.72,-1.15),rod(1.9,.045,D).rotateX(.75).translate(-.8,.72,-1.15)]),
      floor:()=>{const O=deck();for(const z of[-.8,0,.8])O.push(bar(2.24,.055,0,-.165,z,D));return fuse(O)},
      roof:()=>fuse(tilt(thatch(len),S,RISE)),
      vent:()=>fuse(tilt(thatch(len,1),S,RISE)),
      door:()=>fuse([...stakes(-1.1,-.5,H),...stakes(.5,1.1,H),rod(H+.5,.06,D).translate(-.5,H/2-.2,0),rod(H+.5,.06,D).translate(.5,H/2-.2,0),bar(2.24,.045,0,2.02,.06),bar(2.24,.04,0,2.14,-.05),...[-.8,.8].flatMap(x=>[bar(.62,.028,x,.5,.065),bar(.62,.028,x,1.25,.065)]),tie(-.5,2.05,0,.09),tie(.5,2.05,0,.09)]),
      hurdle:()=>fuse([...stakes(-.46,.46,1.75,-.06),bar(.96,.026,0,.45,.05),bar(.96,.026,0,1.45,.05),rod(1.35,.024,L).rotateZ(.62).translate(0,.95,.06)]),
      leanto:()=>fuse([...tilt(thatch(len),run,steep),...[-.95,.95].map(x=>rod(steep+.55,.05,D).translate(x,steep/2-.24,run/2-.06)),bar(2.2,.035,0,steep-.12,run/2-.06)]),
      // the feet are dug in along the middle of the piece, and the points lean out over +z at the height of a chest
      stakes:()=>{const O=[],m=r?7:9,tilt=(g,a,x)=>g.rotateX(a).translate(x,0,0);for(let i=0;i<m;i++){const x=-1+i*2/(m-1)+j(.05),a=.78+j(.12),l=1.35+j(.12);O.push(tilt(rod(l+.35,.045,i%3?W:D).translate(0,l/2-.175,0),a,x),tilt(paint(new T.ConeGeometry(.034,.3,6).translate(0,l+.13,0),'#d8b98a'),a,x))}
        O.push(bar(2.24,.035,0,.47,.42,D));for(let i=0;i<m;i+=2)O.push(tie(-1+i*2/(m-1),.47,.44,.075));return fuse(O)},
      // unit height: stretched to fit
      ladder:()=>{const O=[rod(1,.075,D).translate(0,.5,0)];for(let i=0;i<9;i++)O.push(paint(new T.BoxGeometry(.17,.012,.1).translate(0,.08+i*.105,.05),'#c9a878'));return fuse(O)},
      earth:()=>{const g=new T.BoxGeometry(2.2,H+.5,1,10,12,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+(H-.5)/2,z=p.getZ(i),w=.66-.16*max(0,y)/H,q=abs(x)>1.09?0:1,b=.03*sin(y*9+x*q*3)+q*.035*sin(x*7+y*13);p.setY(i,y+(y>H-.05?q*.04*sin(x*5)-.05*abs(z)*2:0));p.setZ(i,z*(w+b))}g.computeVertexNormals();return fuse([paint(g,'#6b543a',.14)])},
      leg:()=>rod(1,.075,D).translate(0,.5,0),stone:()=>dry(1),stone2:()=>dry(2),stone3:()=>dry(3),stonedoor:()=>jambs(1),stonedoor2:()=>jambs(2),stonedoor31:()=>jambs(3,1),stonedoor32:()=>jambs(3,2)}};
  // Big stones at the foot, smaller ones higher up, each over the join below. It starts half a metre down, so a slope doesn't show under it
  const GR=['#6b665f','#7a746a','#5c5852','#807868'];
  function dry(g){const O=[],R=g=>{const n=abs(sin(g*127.1)*43758.5);return n-floor(n)};for(let y=-.5,k=0;y<g*COURSE-.06;k++){const u=max(0,y)/H,h=min(.3-.1*u,g*COURSE-y+.03),n=round(5+2.5*u),w=2.2/n;for(let i=0;i<n+(k%2);i++){const q=k*31+i,end=k%2&&(!i||i===n),x=-1.1+(i+(k%2?0:.5))*w+(end?(i?-.25:.25)*w:0);
        const s=lump(1,GR[floor(R(q)*4)],1).scale(w*(end?.3:.56),h*.6,.27-.07*u+.03*R(q+.5)).rotateZ((R(q+.3)-.5)*.16).rotateY((R(q+.7)-.5)*.2);O.push(s.translate(x,y+h/2,(R(q+.9)-.5)*.05))}y+=h*.86}
    return fuse(O)}
  // the sides of a doorway, then the lintel resting on both of them, and a row of stones on top of that
  const UNDER=1.84,THICK=.17;
  function jambs(g,li){const O=[],R=g=>{const n=abs(sin(g*91.7)*43758.5);return n-floor(n)},row=(x0,x1,y,h,n,q0,z=.27)=>{const w=(x1-x0)/n;for(let i=0;i<n;i++){const q=q0+i;O.push(lump(1,GR[floor(R(q)*4)],1).scale(w*.56,h*.6,z+.03*R(q+.5)).rotateZ((R(q+.3)-.5)*.1).rotateY((R(q+.7)-.5)*.16).translate(x0+(i+.5)*w,y+h/2,(R(q+.9)-.5)*.04))}};
    const end=g<COURSES?g*COURSE:UNDER;for(let y=-.5,k=0;y<end-.05;k++){let h=min(.29-.08*max(0,y)/H,end-y);if(end-y-h<.1)h=end-y;for(const s of[-1,1]){/* a long stone through the whole thickness, then two side by side, turn about */const a=s<0?-1.1:.5;row(a,a+.6,y,h*1.06,(k+(s>0))%2?1:2,k*13+s*5+40)}y+=h}
    if(li){if(li<2)O.push(rod(1.95,.1,D).rotateZ(PI/2).translate(0,UNDER+.09,.08),rod(1.9,.085,W).rotateZ(PI/2).translate(.03,UNDER+.085,-.1));else O.push(lump(1,'#857d70',1).scale(.86,THICK*.62,.27).rotateY(.03).translate(0,UNDER+THICK/2,0));row(-1.1,1.1,UNDER+THICK-.01,H-UNDER-THICK+.03,7,7,.23);for(const s of[-1,1])row(s*.98-.12,s*.98+.12,UNDER,THICK,1,90+s,.25)}
    return fuse(O)}
  const both=[make(true),make(false)],G={};
  // a log piece in a row has its place in it after an @: how many there are in the row, which this is, and the courses on its left and right
  return(k,neat)=>G[k+neat]??=(()=>{const[b,q]=k.split('@'),[n,i,l,r]=q?q.split(',').map(Number):[];return both[neat?1:0][b](q?{g:(i-(n-1)/2)*S,len:n*S,i,l,r}:undefined)})().scale(M,M,M)}

// stone round a fire: a hearth, and then its chimney one course at a time. g is how far it has got
export function hearthShape({lump,paint,fuse},g){const O=[],C=['#6b665f','#7a746a','#5c5852'],put=(r,x,y,z,i)=>O.push(lump(r,C[i%3],.8).rotateY(i*1.7).translate(x,y,z));
  // a kiln: a footing of stones, and clay built up on it ring by ring, drawn in to a hole at the top, with a mouth towards +z
  if(g===6){for(let y=0;y<8;y++){const r=.5-.018*y-(y>4?.05*(y-4):0),n=13;for(let i=0;i<n;i++){const a=(i+(y%2)*.5)*2*PI/n,f=Math.abs(Math.atan2(cos(a),sin(a)));if(y<4&&f<.55-.08*y)continue;y<1?put(.13,cos(a)*r,.07,sin(a)*r,i):O.push(lump(.125,['#8a6a4c','#936f4f','#7f6146'][(i+y)%3],.25).scale(1.15,.85,1.15).rotateY(i*1.3).translate(cos(a)*r,.1+y*.125,sin(a)*r))}}
    O.push(paint(new T.CylinderGeometry(.4,.44,.05,12).translate(0,.025,0),'#241f1b',.2));return fuse(O)}
  // three sides, open towards +z
  const rows=g>3?5:4;for(let y=0;y<rows;y++)for(let i=0;i<11;i++){const a=PI*.5+.62+(i+(y%2)*.5)*(2*PI-1.24)/11;if(i===10&&y%2)continue;put(.15,cos(a)*(.52-.02*y),.08+y*.17,sin(a)*(.52-.02*y),i+y*3)}
  O.push(paint(new T.CylinderGeometry(.4,.44,.05,12).translate(0,.025,0),'#241f1b',.2));
  if(g>3){const top=[0,1.7,2.7,3.75][g-2];for(let y=.93,k=0;y<top;y+=.17,k++){const r=max(.24,.5-.1*k);for(let i=0;i<7;i++){const a=(i+(k%2)*.5)*2*PI/7;put(.135,cos(a)*r,y,sin(a)*r-min(.14,.03*k),i+k)}}}
  return fuse(O)}

export function build(G){
  const {list,ht,inside,solid,trees,mesh}=G;let ver=0,hold=new Map,cells=null,rooms=new Map,at_=0;
  const bottom=o=>o.y??ht(o.x,o.z),low=(x,z,a)=>{let l=9,h=-9;for(const i of[-1,1])for(const j of[-1,1]){const[u,v]=ALONG(a),[p,q]=OUT(a),X=x+(u*i+p*j)*S/2*M,Z=z+(v*i+q*j)*S/2*M,e=ht(X,Z);l=min(l,e);h=max(h,e)}return[l,h]};
  // whether it stands on the ice of a lake, and not on something that does. ht and wet are given to this file with the ice as ground
  const onIce=o=>!['floor','roof','ladder'].includes(as(kind(o)))&&!!G.iced?.(o.x,o.z)&&bottom(o)-ht(o.x,o.z)<.55*M;
  // everything is looked up by square metre or so, and worked out again only when something is built or falls
  const CELL=3*M,key=(x,z)=>floor(x/CELL)*8192+floor(z/CELL);
  function grid(){if(cells)return cells;cells=new Map;for(const o of list())for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=key(o.x+i*CELL,o.z+j*CELL),a=cells.get(k);a?a.push(o):cells.set(k,[o])}return cells}
  const NONE=[],by=(x,z)=>grid().get(key(x,z))||NONE;
  const changed=()=>{cells=null;rooms.clear();ver++;at_=0};
  // a spot as a piece sees it: across it and out from it, in metres
  const local=(o,x,z)=>{const[u,v]=ALONG(o.a),[p,q]=OUT(o.a),X=(x-o.x)*U,Z=(z-o.z)*U;return[X*u+Z*v,X*p+Z*q]};
  const LRUN=sqrt(S*S+RISE*RISE-1.8*1.8);

  /* ---------------- standing on things, going round them and ducking under them ---------------- */
  // the highest thing underfoot at a spot for someone whose feet are at y: no more than chest height above them, or it is a ceiling and not a step
  function top(x,z,y){let t=-9;for(const o of by(x,z)){const k=as(kind(o));const low=isLaid(o)&&(o.g||1)<2;if(k!=='base'&&k!=='floor'&&k!=='ladder'&&!low||k==='base'&&G.up?.(o))continue;const[a,b]=local(o,x,z),Y=bottom(o);let h=-9;if(low){if(abs(a)<S/2&&abs(b)<.3&&!(isDoor(o)&&abs(a)<.46))h=Y+COURSE*M}else if(k==='ladder'){const g=ht(o.x,o.z),l=(Y-g)*U,f=l*.42;if(abs(a)<.35&&b>-.05&&b<f)h=Y-(b/f)*l*M}else if(abs(a)<S/2+.04&&abs(b)<S/2+.04)h=Y;if(h>t&&h<=y+(k==='ladder'?.55:TREAD)*M)t=h}return t}
  // the underside of whatever is over your head
  function ceil(x,z,y){let t=9;for(const o of by(x,z)){const k=as(kind(o)),Y=bottom(o),[a,b]=local(o,x,z);let h=9;
      if(k==='floor'&&abs(a)<S/2&&abs(b)<S/2)h=Y-.22*M;else if(k==='roof'&&abs(a)<S/2+.05&&abs(b)<S/2+.05)h=kind(o).vent&&abs(a)<VENT.w&&b>VENT.from&&b<VENT.to?9:Y+(RISE*(b/S+.5)-.05)*M;else if(k==='leanto'&&abs(a)<S/2&&abs(b)<LRUN/2)h=Y+(1.8*(b/LRUN+.5)-.05)*M;else if(k==='lean'&&abs(a)<S/2&&b<0&&b>-1.15)h=Y+(-b/1.1*H-.06)*M;else if(k==='hut'&&whole(o)){const r=hypot(a,b);if(r<HUT.r)h=Y+((b>0&&abs(a)<.6?max(HUT.way,domed(r)):domed(r))-.05)*M}
      else if(k==='tent'&&abs(a)<TENT.w&&abs(b)<TENT.l)h=Y+(TENT.h*(1-abs(a)/TENT.w)-.05)*M;
      if(h>y+.3*M&&h<t)t=h}return t}
  // the solid stretches of a piece that someone with their feet at y would walk into: [x0,z0,x1,z1]
  function bars(o,y,tall=1.5){const k=as(kind(o)),Y=bottom(o),L=[];if(k==='ladder'||k==='roof'||k==='floor')return L;if(k==='tent'){if(Y<y+tall*M&&Y+1.2*M>y+.25*M)tentSides(o).forEach(([x,z,a,w],i)=>{if(i||o.d)L.push([-w,0,w,0,a,x,z])});return L}if(k==='hut'){const w=HUT.r*sin(HALF);if(whole(o)&&Y<y+tall*M&&Y+HUT.way*M>y+.25*M)sidesOf(o).forEach(([x,z,a],i)=>{if(i||o.d)L.push([-w,0,w,0,a,x,z])});return L}if(k==='base'||k==='leanto'){if(k==='leanto'&&Y<y+tall*M&&Y+1.8*M>y){L.push([-S/2,-.1*LRUN,S/2,-.1*LRUN,o.a,o.x,o.z])}return L}
    const h=k==='fence'?1.6:H*tallness(o);if(Y>y+tall*M||Y+h*M<y+.25*M)return L;for(const[x,z,a]of wallsOf(o)){if(isDoor(o)&&!o.d)L.push([-S/2,0,-.46,0,a,x,z],[.46,0,S/2,0,a,x,z]);else L.push([-S/2,0,S/2,0,a,x,z]);if(k==='lean')L.push([-S/2,-.42,S/2,-.42,a,x,z])}return L}
  const off=(b,x,z)=>{const[x0,z0,x1,,a,X,Z]=b,[u,v]=ALONG(a),[p,q]=OUT(a),dx=(x-X)*U,dz=(z-Z)*U,s=dx*u+dz*v,t=dx*p+dz*q-z0;return[hypot(s-clamp(s,x0,x1),t),s,t]};
  // whether a step from one spot to another runs into something
  // halfway up a notched pole you go over the wall it leans on
  const upPole=(o,y)=>by(o.x,o.z).some(q=>as(kind(q))==='ladder'&&same(q.x,q.z,o.x,o.z)&&y>bottom(o)+.9*M&&bottom(q)>=bottom(o));
  // over: you can step over the first course of a stone wall
  function blocks(x0,z0,x1,z1,y,r=.27,over=1){for(const o of by(x1,z1))for(const b of upPole(o,y)||over&&isLaid(o)&&(o.g||1)<2?[]:bars(o,y)){const n=off(b,x1,z1),w=off(b,x0,z0);if(n[0]<r&&n[0]<w[0]-1e-7||n[2]*w[2]<0&&n[1]>b[0]&&n[1]<b[2])return o}return null}
  // what animals go round: spots along the foot of everything that stands near the ground
  const posts=()=>list().flatMap(o=>{const k=as(kind(o)),Y=bottom(o),L=[],row=(x,z,a,skip)=>{const[u,v]=ALONG(a);for(const i of[-2,-1,0,1,2])if(!(skip&&!i))L.push([x+u*i*S/5*M,z+v*i*S/5*M,(k==='base'?0:k==='fence'?1.6:k==='leanto'?1:H*tallness(o))*M,Y])};if(k==='floor'||k==='roof'||k==='ladder')return L;if(k==='tent'){tentSides(o).forEach(([x,z,a,w],i)=>{if(i||o.d){const[u,v]=ALONG(a);for(const j of[-.8,-.4,0,.4,.8])L.push([x+u*j*w*M,z+v*j*w*M,1.2*M,Y])}});return L}if(k==='hut'){sidesOf(o).forEach(([x,z,a],i)=>{if(i||o.d&&whole(o)){const[u,v]=ALONG(a);for(const j of[-.4,0,.4])L.push([x+u*j*M,z+v*j*M,1.6*M,Y])}});return L}
    if(k==='stakes'){row(o.x,o.z,o.a);return L}if(k==='base'){if(Y-low(o.x,o.z,o.a)[0]>.35*M)for(const e of edgesOf(o))row(...e);return L}if(k==='leanto'){const e=edgesOf(o)[2];row(...e);return L}if(Y-ht(o.x,o.z)>1.4*M)return L;for(const e of wallsOf(o))row(...e,isDoor(o)&&!o.d);return L});

  // how far a spot is along the row of stakes and out in front of its feet, in metres
  const before=(o,x,z)=>local(o,x,z);
  /* ---------------- what holds what up ---------------- */
  // 1 is on the ground. Each step out over nothing costs some, and under .2 it falls. The same pieces give the same answer on every phone
  function weigh(L=list()){const h=new Map(L.map(o=>[o,0])),grounded=o=>{const k=as(kind(o)),g=bottom(o)-ht(o.x,o.z);return k==='base'||k==='tent'||k==='leanto'||k==='fence'||k==='stakes'||k!=='floor'&&k!=='roof'&&k!=='ladder'&&g<.55*M||!!o.ic};
    const near_=(a,b)=>abs(a-b)<.3*M,decks=L.filter(o=>['base','floor'].includes(as(kind(o)))),walls=L.filter(o=>['wall','door','corner','lean'].includes(as(kind(o)))||isLog(o)||isLaid(o)&&whole(o)),roofs=L.filter(o=>as(kind(o))==='roof');
    for(const o of L)if(grounded(o))h.set(o,1);
    for(let n=0,more=true;more&&n<40;n++){more=false;for(const o of L){const k=as(kind(o)),Y=bottom(o);let b=h.get(o);if(b>=1)continue;const on=(q,c)=>{const v=(h.get(q)||0)-c;if(v>b+1e-6)b=v};
        if(k==='floor'||k==='roof'){for(const w of walls)if(as(kind(w))!=='lean'&&hypot(w.x-o.x,w.z-o.z)<2*S*M){const E=edgesOf(o);const W=wallsOf(w);E.forEach(([x,z],i)=>{const h=bottom(w)+H*M;if((near_(h,Y)||k==='roof'&&!i&&near_(h,Y+RISE*M))&&W.some(q=>same(x,z,q[0],q[1])))on(w,.1)})}
          for(const d of k==='floor'?decks:roofs)if(d!==o&&near_(bottom(d),Y)&&abs(hypot(d.x-o.x,d.z-o.z)-S*M)<.3*M)on(d,.45);
          // a floor can be lashed to a trunk that is thick enough. It remembers which (tr) and how well it holds (th), as trees far from anyone aren't here to ask
          if(k==='floor'){if(o.tr===undefined){let q=null,w=0;for(const t of trees)if(hypot(t.x-o.x,t.z-o.z)<S*.75*M&&trunkHold(t)>w){w=trunkHold(t);q=t}if(q&&q.id!==undefined){o.tr=q.id;o.th=+w.toFixed(3)}else b=max(b,w)}if(o.tr!==undefined&&!G.down?.(o.tr))b=max(b,o.th||.66)}}
        else if(k==='ladder'){for(const d of decks)if(near_(bottom(d),Y)&&edgesOf(d).some(e=>same(e[0],e[1],o.x,o.z)))on(d,0)}
        else if(!isRock(k))for(const d of decks)if(near_(bottom(d),Y)&&edgesOf(d).some(e=>wallsOf(o).some(w=>same(e[0],e[1],w[0],w[1]))))on(d,0);
        if(b>h.get(o)+1e-6){h.set(o,b);more=true}}}
    return h}
  const falling=()=>{const L=list(),h=weigh(L);return L.filter(o=>h.get(o)<.2&&inside(o.x,o.z,2.9))};

  /* ---------------- caves ---------------- */
  // The rock closes in on whatever stands in a cave, so a wall there only has to stand where there is room for it. clear: is this spot open floor?
  const clear=(x,z)=>{const o=G.den?.at(x,z);return!!o&&o.s>.12};
  // across the way in, a stride inside the mouth and a bit further back: a door's width in the middle, and one more each side if it takes that to reach the rock
  function mouths(x,z,add){for(const c of G.den?.near||[]){if(hypot(c.P[0].x-x,c.P[0].z-z)>9*M)continue;const st=c.len/c.K,i0=Math.ceil(c.tm*c.K+.5*M/st);for(const d of[0,1.3,2.6]){const i=min(c.K-5,round(i0+d*M/st));if(d&&i>c.K-9)continue;const p=c.P[i],a=Math.atan2(-cos(p.a),sin(p.a)),[u,v]=ALONG(a),Y=c.near(p.x,p.z).f;for(const j of[0,-1,1])if(!j||p.w>(S/2+.15)*M)add(p.x+u*j*S*M,p.z+v*j*S*M,Y,a,d*.04)}}}
  // how much of the way in is closed off between a spot in a cave and the open air, 0 to 1, and whether a door stands open in it. Anything creeping along would find the gap, so it is tried in lanes from wall to wall
  function closed(c,x,z){const end=c.near(x,z).t*c.K,from=max(0,Math.floor(c.tm*c.K)-1),N=list().filter(o=>hypot(o.x-c.cx,o.z-c.cz)<c.R+S*M&&wallsOf(o).length);let n=0,air=0;if(N.length)for(let l=-3;l<=3;l++){let hit=0;for(let i=from;i<end&&hit<1;i+=.5){const k=min(c.K-1,floor(i)),f=i-k,p=c.P[k],q=c.P[k+1],w=(p.w+(q.w-p.w)*f)*l*.27,X=p.x+(q.x-p.x)*f+sin(p.a)*w,Z=p.z+(q.z-p.z)*f+cos(p.a)*w,y=c.near(p.x,p.z).f+.3*M;for(const o of N){const door=isDoor(o);if(bars(door?{...o,d:1}:o,y,.9).some(b=>off(b,X,Z)[0]<.32)){hit=max(hit,tallness(o)*tight(o));if(door&&!o.d)air=1;if(hit===1)break}}}n+=hit}return{shut:n/7,air}}
  /* ---------------- where the next piece can go ---------------- */
  const near=(x,z,r)=>list().filter(o=>hypot(o.x-x,o.z-z)<r);
  // a base's top: on its highest corner, or level with the one beside it
  const rest=(x,z,a)=>low(x,z,a)[1]+.16*M;
  function spots(p,x,z,e){const k=as(PIECES[p]),sort=PIECES[p].sort,L=[],add=(X,Z,Y,a,q=0,o)=>L.push({x:X,z:Z,y:Y,a:wrap(a),q,p,...o}),N=near(x,z,6*M);if(sort==='edge'&&k!=='lean')mouths(x,z,add);
    // against a trunk: a bit above you if you stand on something, or at your feet if you are up the tree
    if(k==='floor'&&e)for(const t of trees){if(!(hypot(t.x-x,t.z-z)<3.4*M)||e.up&&e.up.t!==t||!trunkHold(t))continue;const a0=round(Math.atan2(e.x-t.x,e.z-t.z)/(PI/8)),Ys=e.up?[e.y-.12*M]:[];if(!e.up)for(let n=2;n<30;n++){const Y=t.y+n*.55*M;if(Y>e.y+.9*M&&Y<e.y+2.4*M)Ys.push(Y)}
      for(const Y of Ys)if(Y<t.y+t.h*.78&&Y>t.y+.8*M)for(let j=-2;j<3;j++){const a=(a0+j)*PI/8,[u,v]=OUT(a),d=t.r+(S/2+.02)*M;add(t.x+u*d,t.z+v*d,Y,a,abs(j)*.1)}}
    for(const o of N){const K=as(kind(o)),Y=bottom(o),deck=K==='base'||K==='floor',wall=K==='wall'||K==='door'||K==='corner'||K==='fence'||isLaid(o)||isLog(o),tall=wall&&K!=='fence'&&whole(o),E=edgesOf(o);
      if(k==='base'&&(K==='base'))for(const[X,Z,a]of E){const[u,v]=OUT(a),cx=X+u*S/2*M,cz=Z+v*S/2*M;for(const d of[0,.5,-.5,1,-1])add(cx,cz,Y+d*M,o.a,abs(d)*.6)}
      if(k==='floor'){if(deck&&K==='floor')for(const[X,Z,a]of E){const[u,v]=OUT(a);add(X+u*S/2*M,Z+v*S/2*M,Y,o.a)}if(tall)for(const[X,Z,a]of wallsOf(o)){const[u,v]=OUT(a);add(X-u*S/2*M,Z-v*S/2*M,Y+H*M,a);if(K!=='corner')add(X+u*S/2*M,Z+v*S/2*M,Y+H*M,a,.2)}}
      if(k==='roof'){if(tall)for(const[X,Z,a]of wallsOf(o)){const[u,v]=OUT(a);add(X-u*S/2*M,Z-v*S/2*M,Y+H*M,a+PI);add(X-u*S/2*M,Z-v*S/2*M,Y+H*M,a,.5);if(K!=='corner')add(X+u*S/2*M,Z+v*S/2*M,Y+H*M,a,.4)}
        if(K==='roof'){const[u,v]=ALONG(o.a),[c,d]=OUT(o.a);for(const i of[-1,1])add(o.x+u*S*i*M,o.z+v*S*i*M,Y,o.a);add(o.x+c*S*M,o.z+d*S*M,Y,o.a+PI)}
        if(K==='leanto'){const[u,v]=ALONG(o.a);for(const i of[-1,1])add(o.x+u*S*i*M,o.z+v*S*i*M,null,o.a,0,{p:P.leanto});const[c,d]=OUT(o.a);add(o.x+c*LRUN*M,o.z+d*LRUN*M,null,o.a+PI,0,{p:P.leanto})}
        // against a wall, high side to it
        if(wall&&whole(o)&&Y-ht(o.x,o.z)<.5*M)for(const[X,Z,a]of wallsOf(o)){const[u,v]=OUT(a);add(X+u*(LRUN/2+.12)*M,Z+v*(LRUN/2+.12)*M,null,a+PI,.1,{p:P.leanto})}}
      // along the foot of a wall, points away from it. A wall with nothing behind it has no inside, so either side will do. And on along the row
      if(k==='stakes'&&Y-ht(o.x,o.z)<1.2*M){if(wall&&!isDoor(o)||K==='lean')for(const[X,Z,a]of wallsOf(o)){const[u,v]=OUT(a);for(const i of[1,-1])add(X+u*STAKES.out*i*M,Z+v*STAKES.out*i*M,null,i>0?a:a+PI,i>0?0:.15)}
        if(K==='stakes'){const[u,v]=ALONG(o.a);for(const i of[-1,1])add(o.x+u*S*i*M,o.z+v*S*i*M,null,o.a,.1)}}
      if(sort==='edge'){if(deck&&!isRock(k))for(const[X,Z,a]of E)add(X,Z,Y,a);
        if(wall||K==='lean')for(const[X,Z,a]of wallsOf(o)){const[u,v]=ALONG(a),[c,d]=OUT(a),up=(X,Z)=>{const g=ht(X,Z);/* logs go on level, so that the next one can carry on from them */return abs(Y-g)<((isLog(o)||isCabin(o))&&(PIECES[p].log||PIECES[p].wood)?.02:.55)*M?g:abs(Y-g)<.55*M&&Y<g-.4*M?g:Y};for(const i of[-1,1]){const ex=X+u*S*i*M,ez=Z+v*S*i*M;add(ex,ez,up(ex,ez),a);if(k!=='lean'&&K!=='lean')for(const j of[-1,1]){const cx=X+(u*i*S/2+c*j*S/2)*M,cz=Z+(v*i*S/2+d*j*S/2)*M;add(cx,cz,up(cx,cz),a+PI/2*i,.15)}}
          // the other half of a tent
          if(k==='lean'){const cx=X-c*S*M,cz=Z-d*S*M;add(cx,cz,up(cx,cz),a+PI)}}}
      if(sort==='corner'){if(deck)for(let i=0;i<4;i++)add(o.x,o.z,Y,o.a+i*PI/2,i*.01);if(wall)for(const[X,Z,a]of wallsOf(o)){const[u,v]=ALONG(a),[c,d]=OUT(a);for(const i of[-1,1]){const cx=X+(u*S*i-c*S/2)*M,cz=Z+(v*S*i-d*S/2)*M,g=ht(cx,cz);add(cx,cz,abs(Y-g)<.55*M?g:Y,i>0?a:a-PI/2)}}}
      if(k==='ladder'&&deck&&Y-ht(o.x,o.z)>.5*M&&Y-ht(o.x,o.z)<5.2*M)for(const[X,Z,a]of E)add(X,Z,Y,a);
    }
    return L}
  // whether it could stand there. free: nothing to do with what is already there
  function fits(s){const K=PIECES[s.p],k=as(K),g=ht(s.x,s.z),Y=s.y??g;if(!inside(s.x,s.z,2.95))return false;
    // nothing else that is built may stand in a hut's ring, whichever was there first
    for(const o of near(s.x,s.z,2*HUT.r*M+.3*M))if((k==='hut'||isHut(o))&&hypot(o.x-s.x,o.z-s.z)<(HUT.r+(k==='hut'&&isHut(o)?HUT.r:k==='stakes'||as(kind(o))==='stakes'?.35:S/2))*M)return false;
    // and nor may it in a tent
    for(const o of near(s.x,s.z,4*M))if((k==='tent'||isTent(o))&&hypot(o.x-s.x,o.z-s.z)<(TENT.l+(k==='tent'&&isTent(o)?TENT.w:as(kind(o))==='stakes'||k==='stakes'?.35:S/2))*M)return false;
    if(k==='tent'){let l=g,h=g;if(abs(Y-g)>.05*M||G.wet(s.x,s.z)>g-.002)return false;for(const[x,z,a,w]of tentSides(s)){const[u,v]=ALONG(a);for(const i of[-1,0,1]){const X=x+u*i*w*M,Z=z+v*i*w*M,e=ht(X,Z);l=min(l,e);h=max(h,e);if(G.wet(X,Z)>e-.002||G.stone(X,Z)>e+.3*M)return false}}if((h-l)*U>TENT.lie)return false;for(const t of trees){const[a,b]=local(s,t.x,t.z);if(abs(a)<TENT.w+t.r*U&&abs(b)<TENT.l+t.r*U)return false}return!G.bears||G.bears(s)}
    if(k==='hut'){let l=g,h=g;if(abs(Y-g)>.05*M||G.wet(s.x,s.z)>g-.002)return false;for(const[x,z]of sidesOf(s)){const e=ht(x,z);l=min(l,e);h=max(h,e);if(G.wet(x,z)>e-.002||G.stone(x,z)>e+.3*M)return false}if((h-l)*U>HUT.lie)return false;for(const t of trees)if(hypot(t.x-s.x,t.z-s.z)<(HUT.r+.15)*M+t.r)return false;return!G.bears||G.bears(s)}
    for(const o of near(s.x,s.z,3.4*M)){const q=kind(o),Yo=bottom(o),qk=as(q);if(abs(Yo-Y)>1.1*M)continue;const mine=wallsOf({...s,p:s.p}),its=wallsOf(o);
      if(q.sort===K.sort&&k==='stakes'){const[u,v]=local(o,s.x,s.z);if(abs(u)<S*.8&&abs(v)<.5||hypot(u,v)<.5)return false;continue}
      // a row of stakes needs a bit of room in front of a wall, whichever of them is there first
      if((k==='stakes')!==(q.k==='stakes')){const r=k==='stakes'?s:o;if((k==='stakes'?its:mine).some(([X,Z,A])=>{const[u,v]=local({x:X,z:Z,a:A},r.x,r.z);return abs(sin(A-r.a))<.5&&abs(u)<S*.8&&abs(v)<STAKES.out-.1}))return false}
      if(k==='stakes'&&q.sort==='base'){const[u,v]=local(o,s.x,s.z);if(abs(u)<S/2&&abs(v)<S/2)return false}if(q.sort===K.sort&&!EDGE.has(q.sort)&&K.sort!=='corner'&&hypot(o.x-s.x,o.z-s.z)<S*.8*M)return false;if(k==='ladder'||q.k==='ladder'){if(k===q.k&&same(o.x,o.z,s.x,s.z))return false;continue}
      if(mine.some(a=>its.some(b=>same(a[0],a[1],b[0],b[1],.45)&&abs(sin(a[2]-b[2]))<.3)))return false;
      // no wall across the middle of a base that has nothing to do with it
      if((K.sort==='edge'||K.sort==='corner')&&qk==='base'&&mine.some(a=>{const[u,v]=local(o,a[0],a[1]);return abs(u)<S/2-.35&&abs(v)<S/2-.35}))return false}
    if(k==='floor'||k==='roof'||k==='ladder'){if(G.wet(s.x,s.z)>.5*M+Y)return false}
    else if(k==='base'){const[l,h]=low(s.x,s.z,s.a);if(h>Y-.04*M||(Y-l)*U>LEVEL+.16+(s.sunk?.15:0)/* sunk: marked out already, and the ground has been trodden down since */)return false;if(G.wet(s.x,s.z)-l>1*M)return false;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)if(G.stone(s.x+(cos(s.a)*i+sin(s.a)*j)*.5*M,s.z+(cos(s.a)*j-sin(s.a)*i)*.5*M)>Y+.3*M)return false;for(const t of s.free?[]:trees)if(hypot(t.x-s.x,t.z-s.z)<S*.62*M+t.r)return false}
    else{if(Y-g<.55*M){for(const[x,z,a]of k==='leanto'||k==='stakes'?[[s.x,s.z,s.a]]:wallsOf(s)){const[u,v]=ALONG(a);if(G.wet(x,z)>ht(x,z)-.002)return false;let l=9,h=-9;const I=[-1,-.75,-.5,-.25,0,.25,.5,.75,1],cave=I.some(i=>clear(x+u*i*S/2*M,z+v*i*S/2*M));for(const i of I){const X=x+u*i*S/2*M,Z=z+v*i*S/2*M,e=ht(X,Z);if(cave&&!clear(X,Z)&&e>Y+.3*M)continue;l=min(l,e);h=max(h,e);for(const t of s.free?[]:trees)if(hypot(t.x-X,t.z-Z)<t.r+.06*M)return false/* free: the trees will be felled first */}
          // it needs ground it can stand on: about 1 up in 2 along. Anything steeper wants a base first
          if((s.y===null||abs(Y-g)<.02*M)&&(h-l)*U>1.15||(Y-l)*U>1.05)return false}}}
    if(G.bears&&!G.bears(s))return false;
    const L=[...near(s.x,s.z,9*M),s];return(weigh(L).get(s)||0)>=.2}
  // the best place for piece p, for someone looking from E along dir. turn: how many times they have pressed Turn it
  function aim(p,e,E,dir,turn){const fx=-sin(e.yaw),fz=-cos(e.yaw);let b=null,bs=1.25;const k=as(PIECES[p]),sort=PIECES[p].sort;
    for(const s of spots(p,e.x+fx*2.4*M,e.z+fz*2.4*M,e)){const Y=s.y??ht(s.x,s.z),m=as(PIECES[s.p])==='base'?0:k==='floor'?0:k==='roof'?.5:k==='ladder'?-.5:1,X=(s.x-E.x)*U,Z=(s.z-E.z)*U,h=(Y-E.y)*U+m,d=hypot(X,h,Z);if(d>6.5)continue;const t=X*dir.x+h*dir.y+Z*dir.z;if(t<0)continue;
      const q=sqrt(max(0,d*d-t*t))*(1+.05*d)+s.q*.6+max(0,d-3.5)*.12;if(q<bs){const f=fits(s);if(f){bs=q;b=s}}}
    if(b){b.snap=1;if(turn){const n=EDGE.has(sort)?2:4,s={...b,a:wrap(b.a+(turn%n)*2*PI/n)};if(as(PIECES[b.p])!=='leanto'&&fits(s))b=s;else b.stuck=1}return b}
    // nothing to join on to: on the ground in front of you, facing you, turned an eighth at a time
    if(k==='floor'||k==='ladder')return null;const d=(k==='wall'||k==='door'||PIECES[p].log||PIECES[p].laid||k==='lean'||k==='stakes'?2.3:k==='hut'?HUT.r+1.3:k==='tent'?TENT.l+1.2:2.9)*M,q=k==='roof'?P.leanto:p,s={x:e.x+fx*d,z:e.z+fz*d,p:q,a:wrap(e.yaw+(k==='corner'?PI*.75:k==='lean'||k==='stakes'?PI:0)+turn*PI/4)};s.y=k==='base'?rest(s.x,s.z,s.a):null;s.bad=!fits(s);return s}

  /* ---------------- the space inside ---------------- */
  // cover: how much is overhead. shut: how far it is closed in all round, 0 to 1. air: whether a doorway stands open. Worked out once a second for each spot anybody asks about
  function room(x,z,y=ht(x,z)){const k=round(x*U*2)+','+round(z*U*2)+','+round(y*U),t=G.now();let r=rooms.get(k);if(r&&t-r.t<1&&t>=r.t)return r;let c=0,s=0,air=0;const cv=G.den?.near.length&&G.den.under(x,z);if(cv&&y<cv.roof(cv.near(x,z),x,z)){const q=closed(cv,x,z);c=1;s=q.shut;air=q.air}else if(by(x,z).length||near(x,z,4*M).length){for(const[i,j]of[[0,0],[.7,0],[-.7,0],[0,.7],[0,-.7]])if(ceil(x+i*M,z+j*M,y+.2*M)<8)c+=.2;
      const N=near(x,z,6*M),Y=y+.2*M,n=16;for(const o of N)if(isDoor(o)&&!o.d&&hypot(o.x-x,o.z-z)<4*M)air=1;for(let i=0;i<n;i++){const a=i*2*PI/n,u=cos(a),v=sin(a);let hit=0;for(let d=.3;d<4.2&&hit<1;d+=.2){const X=x+u*d*M,Z=z+v*d*M;for(const o of N){const C=as(kind(o));if((C==='leanto'||C==='lean')&&ceil(X,Z,y-.4*M)<y+.6*M){hit=1;break}for(const b of bars(o,Y,.9))if(off(b,X,Z)[0]<.13){hit=max(hit,tallness(o)*tight(o));break}if(hit===1)break}if(hit<1&&ht(X,Z)>y+1.1*M)hit=1}s+=hit/n}}
    r={t,cover:c,shut:s,air};if(rooms.size>200)rooms.clear();rooms.set(k,r);return r}
  // whether something at a spot is out of the rain, 0 to 1
  const dry=(x,z,y)=>list().length?clamp(room(x,z,y).cover*1.25):0;

  /* ---------------- drawing ---------------- */
  // one drawing call for each kind of piece, however many there are
  const ims=new Map,m4=new T.Matrix4,q4=new T.Quaternion,e3=new T.Euler,p3=new T.Vector3,s3=new T.Vector3;
  const form=o=>{const k=kind(o).k;return isHut(o)?k+(o.g>1?min(HUT.stages,o.g):''):isCabin(o)?k+(floor((wrap(o.a)+2*PI+.013)/(PI/2))&1?'up':'')+(o.g>1?min(COURSES,o.g):''):isLaid(o)?k+(o.g>1?min(COURSES,o.g)+(k==='stonedoor'&&o.g>=COURSES?o.w>1?'2':'1':''):''):isLog(o)&&o.w?k+min(HEWN,o.w):k};
  function draw(c){const L=list().filter(o=>max(abs(o.x-c.x),abs(o.z-c.z))<1.7&&!(as(kind(o))==='base'&&G.up?.(o))),n=new Map,put=(k,neat,x,y,z,a,sy=1,rx=0,rz=0)=>{const id=k+(neat?1:0);let im=ims.get(id),i=n.get(id)||0;if(!im||i>=im.cap){const cap=im?im.cap*2:24,w=new T.InstancedMesh(G.shape(k,neat),G.mat,cap);w.cap=cap;w.castShadow=w.receiveShadow=true;w.frustumCulled=false;for(let j=0;j<i;j++){im.getMatrixAt(j,m4);w.setMatrixAt(j,m4)}if(im){G.wor.remove(im);im.dispose()}G.wor.add(w);ims.set(id,im=w)}
      im.setMatrixAt(i,m4.compose(p3.set(x,y,z),q4.setFromEuler(e3.set(rx,a,rz,'YXZ')),s3.set(1,sy,1)));n.set(id,i+1)};
    for(const o of L){const k=as(kind(o)),q=rows.get(o),Y=q?q.y:bottom(o),neat=q?q.neat:(o.s||0)>=2,st=isLaid(o),lg=isLog(o),w=(q?q.worn():1-clamp(o.hp/strength(o)))*(st?.3:lg?.5:1),sh=(st?.3:1)*(q?q.shook():o.sh||0)*.03*sin(G.time()*40),t=EDGE.has(kind(o).sort)?w*.22+sh:w*.05+sh;
      if(k==='ladder'){const g=ht(o.x,o.z),l=(Y-g)*U,f=l*.42,[u,v]=OUT(o.a),L=hypot(l,f);put(k,neat,o.x+u*f*M,g-.02*M,o.z+v*f*M,o.a,L,-Math.atan2(f,l));continue}
      if(q)put(form(o)+q.at,neat,o.x,Y,o.z,q.a,1,t,w*.03);else put(form(o),neat,o.x,Y,o.z,o.a,1,t,w*.03);
      // props from the trunk out to a floor that is lashed to it
      if(k==='floor'&&o.tr!==undefined&&!G.down?.(o.tr)){const q=trees.find(q=>q.id===o.tr);if(q&&Y>ht(o.x,o.z)+1.2*M){const d=hypot(o.x-q.x,o.z-q.z)||1,u=(o.x-q.x)/d,v=(o.z-q.z)/d;for(const i of[-1,1]){const X=q.x+(u*.6-v*i*.8)*q.r,Z=q.z+(v*.6+u*i*.8)*q.r,y0=Y-1.25*M,ex=o.x+(u*.45-v*i*.75)*M,ez=o.z+(v*.45+u*i*.75)*M,h=1.1*M,l=hypot(ex-X,ez-Z);put('leg',neat,X,y0,Z,Math.atan2(ex-X,ez-Z),hypot(l,h)*U,Math.atan2(l,h))}}}
      if(isTent(o))put(o.d?'tentflap':'tentopen',neat,o.x,Y,o.z,o.a);else if(isHut(o)){if(whole(o))put(o.d?'hutflap':'hutopen',neat,o.x,Y,o.z,o.a)}else if(isDoor(o)&&whole(o)){const[u,v]=ALONG(o.a),[c,d]=OUT(o.a),big=lg||st,id=big?'logflap'+(lg&&o.w||''):'hurdle',q=big?.17:.1,r=lg?.29:st?.2:.16;if(o.d)put(id,neat,o.x+c*q*M,Y,o.z+d*q*M,o.a);else put(id,neat,o.x+(u*.98+c*r)*M,Y,o.z+(v*.98+d*r)*M,o.a)}
      // posts down to the ground, however far that is
      if(k==='base')for(const i of[-1,1])for(const j of[-1,1]){const[u,v]=ALONG(o.a),[c,d]=OUT(o.a),X=o.x+(u*i+c*j)*.98*M,Z=o.z+(v*i+d*j)*.98*M,g=ht(X,Z)-.25*M,l=(Y-.1*M-g)*U;if(l>.1&&!G.hole?.(X,Z))put('leg',neat,X,g,Z,o.a+i+j,l)}
      // the high side of a roof with nothing under it stands on two props
      if(k==='roof'&&!o.met){const[u,v]=ALONG(o.a),[c,d]=OUT(o.a);for(const i of[-1,1]){const X=o.x+(u*i*.98+c*1.04)*M,Z=o.z+(v*i*.98+d*1.04)*M,g=max(Y-H*M,ht(X,Z)-.1*M);put('leg',neat,X,g,Z,0,(Y-g)*U+RISE)}}}
    for(const[id,im]of ims){im.count=n.get(id)||0;im.instanceMatrix.needsUpdate=true}}
  // a roof meets another at the ridge, or rests on something, or needs props
  function ridge(){const L=list();for(const o of L)if(as(kind(o))==='roof'){const[c,d]=OUT(o.a),hx=o.x+c*S*M,hz=o.z+d*S*M;o.met=L.some(q=>q!==o&&as(kind(q))==='roof'&&same(q.x,q.z,hx,hz)&&abs(bottom(q)-bottom(o))<.3*M&&cos(q.a-o.a)<-.9)}}
  // Log walls side by side in a line are drawn as one long log, and those that touch as level with each other, where the ground made them a hand higher or lower. at: its place in the row, for shapes(). a: they all face the same way, as the front and back of a log are the same
  let rows=new Map;const isWood=o=>isLog(o)||isCabin(o)||!!kind(o).deck,ends=o=>{const[u,v]=ALONG(o.a);return[-1,1].map(i=>[o.x+u*i*S/2*M,o.z+v*i*S/2*M])};
  function line(){rows=new Map;const L=list().filter(isWood);for(const o of L){if(rows.has(o))continue;const C=[o];rows.set(o,{});for(const p of C)if(!kind(p).deck)for(const e of ends(p))for(const q of by(...e))if(isWood(q)&&!kind(q).deck&&!rows.has(q)&&abs(bottom(q)-bottom(o))<.3*M&&ends(q).some(f=>same(...e,...f))){rows.set(q,{});C.push(q)}
      const Y=C.map(bottom),lo=min(...Y),hi=max(...Y),y=hi-lo<.3*M?(lo+hi)/2:null;for(const p of C){let a=((p.a%PI)+PI)%PI;if(a>PI-.02)a-=PI;Object.assign(rows.get(p),{y:y??bottom(p),a,neat:(p.s||0)>=2})}}
    const next=(o,i)=>{const q=rows.get(o),[u,v]=ALONG(q.a),x=o.x+u*i*S*M,z=o.z+v*i*S*M;return by(x,z).find(p=>p!==o&&rows.has(p)&&isLog(p)===isLog(o)&&!kind(p).deck===!kind(o).deck&&(p.w||0)===(o.w||0)&&same(p.x,p.z,x,z,.12)&&abs(sin(rows.get(p).a-q.a))<.03&&abs(rows.get(p).y-q.y)<.02*M)},tall=o=>o?isLog(o)||kind(o).deck?1:o.g||1:0;
    for(const o of L){if(next(o,-1))continue;const R=[o];for(let p=o;(p=next(p,1))&&R.length<200;)R.push(p);for(let i=0;i<R.length;i+=ROW){const T=R.slice(i,i+ROW),neat=T.some(p=>rows.get(p).neat);T.forEach((p,k)=>{const q=rows.get(p),me=tall(p);q.neat=neat;/* what shakes or pushes over one of them moves the logs all along */q.worn=()=>T.reduce((s,p)=>s+1-clamp(p.hp/strength(p)),0)/T.length;q.shook=()=>max(...T.map(p=>p.sh||0));q.at='@'+[T.length,k,min(me,tall(T[k-1])),min(me,tall(T[k+1]))].join(',')})}}
    for(const q of rows.values())q.at??=''}
  let drawn=-1,dx=9,dz=9;function show(c,shaking){if(drawn===ver&&!shaking&&max(abs(c.x-dx),abs(c.z-dz))<.35)return;if(drawn!==ver){ridge();line()}drawn=ver;dx=c.x;dz=c.z;draw(c)}
  // how many of its ends are notched into another cabin wall that crosses it there, 0 to 2. Each makes both of them harder to push in
  const locked=o=>{if(!isCabin(o))return 0;const[u,v]=ALONG(o.a);let n=0;for(const i of[-1,1]){const x=o.x+u*i*S/2*M,z=o.z+v*i*S/2*M;if(by(x,z).some(q=>{if(q===o||!isCabin(q)||abs(cos(q.a-o.a))>.3||abs(bottom(q)-bottom(o))>.6*M)return false;const[c,d]=ALONG(q.a);return[-1,1].some(j=>same(x,z,q.x+c*j*S/2*M,q.z+d*j*S/2*M,.35))}))n++}return n};
  return{sides:o=>isHut(o)?sidesOf(o):isTent(o)?tentSides(o):[],wide:o=>isHut(o)?HUT.r*M:isTent(o)?TENT.w*M:0,changed,onIce,form,locked,firm:o=>1+.25*locked(o),whole,before,show,top,ceil,blocks,posts,weigh,falling,spots,fits,aim,room,closed,dry,near,bottom,kind,wallsOf,edgesOf,rest,by,
    // the middle of a piece, for sounds, sparks and looking at it
    mid:o=>[o.x,bottom(o)+(['wall','door','corner','lean','leanto'].includes(as(kind(o)))||isLog(o)||isHut(o)||isTent(o)?1:isLaid(o)?H/2*tallness(o):.2)*M,o.z],
    redraw:()=>{drawn=-1}}}
