// The last thing you see. A big enough hunter takes you in its jaws, lifts you, shakes you and throws you down, and you see it from your own eyes.
// Whoever is watching sees your body thrown about. Every phone works it out from the animal's pose, so nothing more has to be sent.
// The animal's own movement is the 'lift' pose in life.js. The numbers are GRAB in rules.js. life.js calls grab() once with what it needs.
import * as T from 'three';
import {GRAB,heave} from './rules.js?v=1848300000';
const {sin,cos,PI,min,max,abs,hypot}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>(t=clamp(t))*t*(3-2*t),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V(0,1,0);
export function grab(G){
  const still=matchMedia('(prefers-reduced-motion: reduce)'),mx=new T.Matrix4,q=new T.Quaternion,qb=new T.Quaternion,a=V(),b1=V(),c1=V(),f=V(),s=V();let me=null;const held=new Map;
  const calm=()=>still.matches||!!G.me()?.vr;
  // can this one lift you, here?
  function can(b){const P=b.P,m=G.me();if(!m||b.mob||!P.jaw||P.diet!=='meat'||b.dom!=='land')return false;const k=b.k*b.grow*U;return heave(G.weigh(b)*min(1,b.grow)**3,(P.sp[P.hb][2]+P.jaw[0][2])*k,P.sp[P.hb][1]*k,G.you())&&G.over(m)>GRAB.room*M}
  // where its jaws are, and which way its head points, in the world's own measure
  const wq=new T.Quaternion;function jaws(b,p){b.root.updateWorldMatrix(true,true);const P=b.P,h=b.bones[P.B.head],J=P.J[P.B.head].p,e=P.sp.at(-1),n=P.sp[P.hb];p.set(e[0]*.6+n[0]*.4-J.x,(e[1]+n[1])/2-J.y-P.jaw[0][3],0);G.wor.worldToLocal(h.localToWorld(p));h.getWorldQuaternion(q);G.wor.getWorldQuaternion(wq);q.premultiply(wq.invert());f.set(1,0,0).applyQuaternion(q);s.set(0,0,1).applyQuaternion(q);return p}
  /* How the body lies at a time t after the bite: o.p its middle, o.up the way from the feet to the head, o.f the way it faces.
     It hangs across the jaws with the head low, and swings after them, then goes end over end when it is let go */
  function carry(o,b,t,dt,x,z){
    const stand=V(x,G.floor(x,z)+.95*M,z);
    if(t<GRAB.toss){jaws(b,a);const r=smooth(t/GRAB.rise);b1.copy(s).multiplyScalar(o.sg*.82).addScaledVector(Y,-.62).normalize();c1.copy(Y).lerp(b1,r);if(c1.lengthSq()<.05)c1.copy(b1);c1.normalize();
      // the limp body lags behind the head that is swinging it
      o.up.lerp(c1,min(1,dt*(t<GRAB.shake?20:13))).normalize();o.p.lerpVectors(stand,a,r);o.f.copy(f);o.p0.copy(o.p);o.u0.copy(o.up);o.ax.copy(f).setY(0).normalize()}
    else{const u=clamp((t-GRAB.toss)/(GRAB.land-GRAB.toss));o.p.lerpVectors(o.p0,stand.setY(stand.y-.75*M),u);o.p.y+=1.1*M*4*u*(1-u);o.up.copy(o.u0).applyAxisAngle(o.ax,-o.sg*2.4*PI*u)}
    // facing square to the body
    o.f.addScaledVector(o.up,-o.f.dot(o.up));if(o.f.lengthSq()<1e-3)o.f.set(o.up.y,-o.up.x,0);o.f.normalize();return o}
  const body=(b,x,z)=>{const h=b.root.rotation.y,side=(x-b.x)*sin(h)+(z-b.z)*cos(h);return{b,t:0,sg:side<0?-1:1,p:V(),up:V(0,1,0),f:V(),p0:V(),u0:V(0,1,0),ax:V(1,0,0)}};
  /* ---- you ---- */
  // live: they may yet come out of it, so nothing is lying on the ground and life.js says how it ends
  function start(b,pile,live){const m=G.me(),C=calm(),o=me=body(b,m.x,m.z);Object.assign(o,{pile,C,q0:null,eye:null,dv:0,look:null,beat:0});G.show(pile,false);if(!live)m.dead=C?GRAB.calm.end:GRAB.end;m.grab=1;document.body.classList.add('grab');
    // you are turned towards whoever is nearest, so that you may see them seeing it
    if(!C){let d=1.3;for(const p of G.friends()){const e=hypot(p.x-m.x,p.z-m.z);if(e<d&&e>.04){d=e;o.look=p}}}}
  // moves the eye e, which is measured from the middle of the window, and turns cam. Called once the ordinary view of a dead character has been worked out
  function view(e,cam,dt,off){const m=G.me(),o=me;if(!o)return;if(!m||!m.dead&&!m.held||m.seek||m.grab!==1){drop();return}o.t+=dt;const t=o.t,D=o.C?GRAB.calm.dark:GRAB.dark;G.dark(smooth((t-D[0])/(D[1]-D[0])));
    if(t>GRAB.land&&!o.dn){o.dn=1;G.show(o.pile,true)}
    carry(o,o.b,t,dt,m.x,m.z);a.copy(o.p).addScaledVector(o.up,.72*M);a.x-=off.x;a.z-=off.z;const lo=G.floor(a.x+off.x,a.z+off.z)+.2*M;if(a.y<lo)a.y=lo;
    o.e0??=e.clone();o.q0??=cam.quaternion.clone();
    if(o.C){// up slowly, with the view kept level: nothing swings
      o.eye??=e.clone();b1.copy(o.e0);b1.y=max(o.e0.y,min(a.y,o.e0.y+.7*M));o.eye.lerp(b1,min(1,dt*2));e.copy(o.eye);if(!m.vr)cam.quaternion.copy(o.q0).multiply(qb.setFromAxisAngle(b1.set(0,0,1),.22*smooth(t/1.6)));return}
    const r=smooth(t/GRAB.rise);e.lerpVectors(o.e0,a,r);
    // which way you look: at the nearest friend, or back along the animal that has you
    if(t<GRAB.toss){jaws(o.b,b1);const w=o.look;if(w)b1.set(w.x-o.p.x,(w.y||0)+1.5*M-o.p.y,w.z-o.p.z).normalize();else b1.copy(f).multiplyScalar(-1).addScaledVector(s,o.sg*.12).normalize();
      // the head swinging you swings the view, though never so far that a friend is lost for good
      const h=o.b.root.rotation.y,yw=Math.atan2(-f.z,f.x)-h,d=Math.atan2(sin(yw),cos(yw));if(w)b1.applyAxisAngle(Y,clamp(d,-.8,.8)*.8);
      c1.copy(o.up).addScaledVector(b1,-o.up.dot(b1));if(c1.lengthSq()<.02)c1.copy(Y).addScaledVector(b1,-b1.y);c1.normalize();a.crossVectors(b1,c1);mx.makeBasis(a,c1,b1.negate());q.setFromRotationMatrix(mx);(o.q1??=q.clone()).slerp(q,min(1,dt*18));cam.quaternion.copy(o.q0).slerp(o.q1,r)}
    else{const u=clamp((t-GRAB.toss)/(GRAB.land-GRAB.toss));cam.quaternion.copy(o.q1||o.q0).multiply(qb.setFromAxisAngle(b1.set(1,0,0),-2.4*PI*u))}
    if(t>GRAB.shake&&t<GRAB.toss){const n=Math.floor((t-GRAB.shake)*GRAB.beats*2);if(n!==o.beat){o.beat=n;G.jolt(o.b,o.p,n%2)}}
    cam.updateMatrixWorld()}
  // it opens its jaws, early or not. pile: the body, if that was the end of you
  function toss(pile){if(!me)return;if(me.t<GRAB.toss){me.t=GRAB.toss;if(!me.q0)me.p0.copy(me.p)}if(pile){me.pile=pile;G.show(pile,false)}}
  function drop(){const o=me;me=null;if(!o)return;document.body.classList.remove('grab');const m=G.me();if(m)m.grab=0;G.show(o.pile,true);G.dark(0)}
  /* ---- somebody else, as seen from here ---- */
  function limp(b,o,t){const B=b.bones,I=b.P.B,k=b.k,w=t<GRAB.shake?.35:t<GRAB.toss?1:.7;b.y=o.p.y;b.x=o.p.x;b.z=o.p.z;b.pose='';b.root.updateMatrix();
    a.copy(o.f);c1.crossVectors(a,o.up);mx.makeBasis(a,o.up,c1);b.root.quaternion.setFromRotationMatrix(mx);b.root.position.copy(o.p).addScaledVector(o.up,-.95*M);b.mesh.scale.setScalar(k);
    B[0].position.copy(b.rest);B[0].rotation.set(0,0,0);const n=t*2*PI*GRAB.beats;B[I.n1].rotation.set(.35*w*sin(n-1),0,.25);B[I.n2].rotation.set(.3*w*sin(n-1.4),0,.2);B[I.head].rotation.set(.3*w*sin(n-1.8),0,.15);
    b.legs.forEach((l,i)=>{const g=sin(n-.8-i*.5);l.p=null;if(l.arm){l.h.rotation.set(l.s*(-.9-.5*w*g),0,1.1+.9*w*sin(n+i));l.kn.rotation.set(0,0,.5+.4*w*g)}else{l.h.rotation.set(.35*w*g,0,.35+.5*w*sin(n-1+i*1.3));l.kn.rotation.set(0,0,-.6-.5*w*abs(g))}l.a.rotation.set(0,0,-.3)})}
  function others(dt,peers,pal,sees){
    for(const p of peers){let o=held.get(p.n);const live=p.walk&&p.st==='held';if(p.walk&&!live)p.hung=0;
      if(!o){if(p.hung||!live&&(!p.dead||p.walk||!p.fell||G.now()-p.fell>1.5))continue;for(const b of G.near())if(b.pose==='lift'&&hypot(b.x-p.x,b.z-p.z)<b.size*.8+.1){o=body(b,p.x,p.z);o.x=p.x;o.z=p.z;held.set(p.n,o);p.grab=b;p.hung=1;break}if(!o)continue}
      o.t+=dt;const b=pal(p),up=o.t<GRAB.land&&(o.b.pose==='lift'||o.t<.4||o.t>GRAB.toss)&&(!p.walk||live)&&!o.b.dead;if(!p.walk)o.pile??=G.pile(o.x,o.z);
      if(!up){held.delete(p.n);p.grab=0;p.fell=-1;b.root.rotation.set(0,b.yaw,0);b.lf=-9;b.root.visible=false;if(b.tg)b.tg.visible=true;if(o.pile)G.show(o.pile,true);continue}
      if(o.pile)G.show(o.pile,false);carry(o,o.b,o.t,dt,o.x,o.z);limp(b,o,o.t);if(b.tg)b.tg.visible=false;b.txt='In the jaws of '+o.b.id;b.root.visible=sees(p,b);
      G.face(b,p,dt)}}
  return{can,start,view,toss,drop,others,get mine(){return me},held}}
