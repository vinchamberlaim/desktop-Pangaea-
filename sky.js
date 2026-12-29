// The sky view: up off your own shoulders to look down on the land, while your body stays where it was.
// What you see from up here is only what somebody on the ground can see (sight.js works that out). Ground nobody has been near is under cloud,
// ground you have left is dim, with the animals drawn in ochre where you last saw them, and smoke stands up through all of it.
// The world carries on. Your body can be found and bitten while you are up here, and being hurt drops you back into it.
import * as T from 'three';
const {sin,cos,tan,PI,hypot,min,max,abs}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},$=i=>document.getElementById(i);
export const SKY={
  window:2.2,        // how much of the land is laid out at once: a circle reaching 48 m from the middle
  edge:2.2,          // how far the view can be moved from the middle of the land the phone is holding, which ends at 3.1
  near:.4,out:3.3,   // closest and furthest the view goes, above the ground
  start:1.5,         // where it starts
  tilt:[.85,1.2],    // looking down at 49 degrees when low and 69 when high
  fov:42,
  up:1.1,down:.45};  // seconds to rise and to drop back

/* ---------------- cloud over what nobody can see ----------------
   Everything solid in the world goes through three.js's own fog step when it is drawn, so that is where this is added, once for all of it.
   The values below are handed over by reference: change them here and every material sees it */
const byRef=t=>{t.clone=()=>t;return t},blank=byRef(new T.DataTexture(new Uint8Array(2),1,1,T.RGFormat,T.UnsignedByteType));
const VEIL={fwT:{value:blank},fwC:{value:{x:.7,y:.72,z:.74,w:0}},fwO:{value:{x:0,y:0,z:1,w:1}},fwM:{value:{elements:new Float32Array(16)}},fwS:{value:{x:0,y:3.1,z:0,w:0}},fwB:{value:{x:0,y:0}}};
export function veil(tex){byRef(tex);VEIL.fwT.value=tex;
  for(const k of['physical','standard','lambert','basic','points'])Object.assign(T.ShaderLib[k].uniforms,VEIL);
  const add=(k,s)=>{T.ShaderChunk[k]+='\n#ifdef USE_FOG\n'+s+'\n#endif\n'};
  add('fog_pars_vertex','uniform mat4 fwM;varying vec3 vFw;');
  // three.js thickens fog by how far ahead a thing is. By how far away it is, the haze is a ring round you, and hides the square edge of the land off to the sides
  add('fog_vertex','vFogDepth=length(mvPosition.xyz);vFw=(fwM*(inverse(viewMatrix)*mvPosition)).xyz;');
  add('fog_pars_fragment',`uniform mat4 fwM;uniform sampler2D fwT;uniform vec4 fwC,fwO;uniform vec4 fwS;uniform vec2 fwB;varying vec3 vFw;
    float fwH(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
    float fwN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fwH(i),fwH(i+vec2(1.,0.)),f.x),mix(fwH(i+vec2(0.,1.)),fwH(i+1.),f.x),f.y);}`);
  // fwC: the colour of the cloud, and how far up you are, 0 to 1. fwO: the middle of the table, and its size
  add('fog_fragment',`if(fwC.w>0.){vec2 p=vFw.xz+fwO.xy,e=vFw.xz/fwO.zw;vec2 k=texture2D(fwT,(p+3.1)/(2.*fwS.y)).rg*step(max(abs(p.x-fwS.z),abs(p.y-fwS.w)),fwS.y-.03);float rim=1.-smoothstep(.84,.98,length(e));
    // the phone holds a square of land. All of it that shows is a circle, and what is round your body
    k*=max(1.-smoothstep(2.7,3.02,length(p-fwS.zw)),1.-smoothstep(.95,1.15,length(p-fwB)));
    float n=fwN(p*3.1+fwS.x*.05)*.6+fwN(p*8.3-fwS.x*.07)*.4,open=smoothstep(.22,.78,k.g+(n-.5)*.55*step(.004,k.g))*rim;
    vec3 c=gl_FragColor.rgb;float g=dot(c,vec3(.3,.59,.11));vec3 old=mix(vec3(g),c,.4)*.56+fwC.rgb*.13;c=mix(old,c,smoothstep(.05,.95,k.r));
    // the billows are worked out where your line of sight meets one flat layer, so the hills underneath don't show through as edges
    vec3 cp=(fwM*vec4(cameraPosition,1.)).xyz,r=vFw-cp;vec2 q=cp.xz+r.xz*((.3-cp.y)/min(r.y,-.05))+fwO.xy;float b=fwN(q*2.7+fwS.x*.04)*.6+fwN(q*7.1-fwS.x*.06)*.4,rm=1.-smoothstep(.7,.95,length((q-fwO.xy)/fwO.zw));
    c=mix(fwC.rgb*mix(1.,.86+.24*b,rm),c,open);gl_FragColor.rgb=mix(gl_FragColor.rgb,c,max(fwC.w,1.-rim));}`)}

/* ---------------- you, seen from above ---------------- */
function figure(clip){const M=1/22,g=new T.Group,skin=new T.MeshStandardMaterial({color:'#8a5a3c',roughness:.8,clippingPlanes:clip}),hide=new T.MeshStandardMaterial({color:'#5b4330',roughness:.95,clippingPlanes:clip}),hair=new T.MeshStandardMaterial({color:'#1d1512',roughness:.9,clippingPlanes:clip});
  const add=(geo,m,x,y,z,rx=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;g.add(o)};
  for(const s of[1,-1]){add(new T.CapsuleGeometry(.075,.66,4,8),skin,s*.1,.42,0);add(new T.CapsuleGeometry(.05,.5,4,8),skin,s*.25,1.13,-.03,.12,s*.12)}
  add(new T.CylinderGeometry(.19,.24,.5,10),hide,0,.92,0);add(new T.CapsuleGeometry(.17,.26,4,10),skin,0,1.28,0);add(new T.SphereGeometry(.115,12,10),skin,0,1.62,-.02);add(new T.SphereGeometry(.125,12,10),hair,0,1.66,.02);
  // a ring trodden round your feet, so you can find yourself again
  const r=new T.Mesh(new T.RingGeometry(.72,.9,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#f3ecdc',transparent:true,opacity:.75,depthWrite:false,depthTest:false,fog:false,clippingPlanes:clip}));r.position.y=.1;r.renderOrder=7;g.add(r);g.ring=r;g.scale.setScalar(M);return g}

export function sky(G){
  const {cam,W,wor,S,OFF,sight,ht,wl,clip}=G,P={},keys={},ROW=['x','y','z','w'];
  let on=false,k=0,leaving=false,d=SKY.start,yaw=0,set=null,saved=null,hp0=1,D=SKY.start,vr=null,cloud=new T.Color,tapped=null;
  const you=figure(clip);you.visible=false;wor.add(you);
  const v=new T.Vector3,at0=new T.Vector3,q0=new T.Quaternion,q1=new T.Quaternion,mt=new T.Matrix4,eye=new T.Vector3,look=new T.Vector3;

  /* ---------------- memories ---------------- */
  const ghosts=new Map,ochre=new T.Color('#8e4a26');
  // inside the ring of land that shows
  const shows=(x,z)=>hypot(x-OFF.x,z-OFF.z)<SKY.window*.92&&hypot(x-G.GR.x,z-G.GR.z)<2.9;
  function remember(){for(const[key,o]of ghosts)if(!sight.seen.has(key)){wor.remove(o);o.material.dispose();ghosts.delete(key)}
    for(const[key,m]of sight.seen){let o=ghosts.get(key);const show=!m.b.insight&&shows(m.x,m.z);if(!show){if(o)o.visible=false;continue}
      if(!o){o=new T.Mesh(G.body(m.b),new T.MeshBasicMaterial({transparent:true,fog:false,clippingPlanes:clip}));o.frustumCulled=false;o.renderOrder=6;wor.add(o);ghosts.set(key,o)}
      o.visible=true;o.position.set(m.x,max(m.y,wl(m.x,m.z)-.004),m.z);o.rotation.y=m.yaw;o.scale.setScalar(m.b.k*m.g);o.material.color.copy(ochre).multiplyScalar(lerp(1,.4,G.night()));o.material.opacity=k*lerp(.8,.2,sight.fade(m))}}

  // on your feet, or flat on your back in bed with your head the way the bed lies
  function rest(m){const l=m.lie,r=you.ring;if(l){you.position.set(m.x-sin(l.yaw)*.86/22,m.y+(l.top+.12)/22,m.z-cos(l.yaw)*.86/22);you.rotation.set(PI/2,l.yaw,0,'YXZ');r.position.set(0,.86,-.1);r.rotation.x=-PI/2}else{you.position.set(m.x,ht(m.x,m.z),m.z);you.rotation.set(0,saved.yaw,0,'YXZ');r.position.set(0,.1,0);r.rotation.x=0}}

  /* ---------------- going up and coming down ---------------- */
  // choosing: your last character is dead, and you are looking for where the next one starts
  function up(choosing){const m=G.me();if(on||!m||m.dead&&!choosing||!choosing&&G.busy())return false;on=true;leaving=false;k=0;hp0=m.hp;saved={yaw:m.yaw,fogs:G.fogs.map(o=>o.visible),near:S.fog.near,far:S.fog.far,bg:S.background};
    d=D=SKY.start*(m.vr?1:innerWidth<innerHeight?1.35:1);yaw=m.yaw;m.mx=m.my=0;for(const i in keys)delete keys[i];for(const i in P)delete P[i];
    G.look(null);G.fit(SKY.window);G.replant();for(const o of G.fogs)o.visible=false;S.fog.near=1e3;S.fog.far=2e3;G.dome.visible=false;document.body.classList.add('sky');$('skypad').hidden=false;$('up').hidden=!m.seek;document.body.classList.toggle('seek',!!m.seek);label(true);
    q0.copy(cam.quaternion);set={x:OFF.x,z:OFF.z};you.visible=true;rest(m);
    if(m.vr){const e=G.head();vr={x:e.x-sin(m.yaw+m.wy)*.9,y:e.y-1.05,z:e.z-cos(m.yaw+m.wy)*.9,wy:m.wy};yaw=0}
    sight.step(0,true);sight.paint(0,true);if(m.seek)for(const o of you.children)o.visible=o===you.ring;else if(!G.told.sky){G.told.sky=1;G.tell(matchMedia('(pointer:coarse)').matches?'Drag to look across the land, pinch to rise or sink, twist to turn.':'W A S D or drag to move, wheel to rise or sink, Q and E to turn, V to come down.',7000)}return true}
  const label=u=>{$('sky').setAttribute('aria-pressed',u);$('sky').lastElementChild.textContent=!u?'Look down from above':G.me()?.seek?'Start here':'Back down'};
  // now: no gliding back, for when something has hold of you
  function down(now){if(!on||G.me()?.seek)return;if(now||G.me()?.vr)return off();leaving=true}
  // the choice is made: glide down into whoever is standing there
  function land(){const m=G.me();if(!on||!m)return;for(const o of you.children)o.visible=true;document.body.classList.remove('seek');$('up').hidden=true;label(true);hp0=0;G.look(null);tapped=null;if(m.vr)return off();q0.setFromEuler(new T.Euler(m.pit,m.yaw,0,'YXZ'));saved.yaw=m.yaw;you.position.set(m.x,ht(m.x,m.z),m.z);you.rotation.y=m.yaw;set.x=OFF.x;set.z=OFF.z;k=1;leaving=true}
  function off(){if(!on)return;on=leaving=false;const m=G.me();for(const o of you.children)o.visible=true;document.body.classList.remove('seek');G.look(null);G.fit(1);G.fogs.forEach((o,i)=>o.visible=saved.fogs[i]);S.fog.near=saved.near;S.fog.far=saved.far;S.background=saved.bg;G.dome.visible=true;VEIL.fwC.value.w=0;you.visible=false;for(const o of ghosts.values())o.visible=false;
    document.body.classList.remove('sky');$('skypad').hidden=true;label(false);if(m){$('up').hidden=false;OFF.x=G.kx(m.x);OFF.z=G.kz(m.z);m.yaw=saved.yaw;m.tq=null;m.p0=null;if(!m.vr){cam.fov=G.walkFov();cam.updateProjectionMatrix()}}
    vr=null;G.shown();G.replant();sight.save()}

  /* ---------------- moving about up there ---------------- */
  // no further out than SKY.edge from the middle of the land held here, whichever way
  const aim=(x,z)=>{const g=G.GR,l=hypot(x-g.x,z-g.z),q=l>SKY.edge?SKY.edge/l:1;OFF.x=g.x+(x-g.x)*q;OFF.z=g.z+(z-g.z)*q};
  const zoom=f=>{D=clamp(D*f,SKY.near,SKY.out)},perPx=()=>vr?.0022/W.scale.x:2*d*tan(cam.fov*PI/360)/innerHeight;
  // across and away, in the direction you are looking
  function slide(ax,ay){const h=vr?G.headYaw()-vr.wy+yaw:yaw,c=cos(h),s=sin(h);aim(OFF.x+ax*c-ay*s,OFF.z-ax*s-ay*c);if(tapped)G.look(null),tapped=null}
  const pad=$('skypad'),two=()=>{const L=Object.values(P);if(L.length<2)return null;const[a,b]=L;return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,l:hypot(a.x-b.x,a.y-b.y),t:Math.atan2(b.y-a.y,b.x-a.x)}};
  pad.addEventListener('pointerdown',e=>{if(!on)return;G.menu();try{pad.setPointerCapture(e.pointerId)}catch{}const n=Object.keys(P).length;for(const i in P)P[i].tap=0;P[e.pointerId]={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),tap:!n&&!e.button,turn:e.button===2}});
  pad.addEventListener('contextmenu',e=>e.preventDefault());
  pad.addEventListener('pointermove',e=>{const p=P[e.pointerId];if(!p||!on||leaving)return;const was=two(),dx=e.clientX-p.x,dy=e.clientY-p.y;if(hypot(e.clientX-p.x0,e.clientY-p.y0)>8)p.tap=0;p.x=e.clientX;p.y=e.clientY;const u=perPx(),lean=1/sin(tilt());
    if(was){const w=two();if(w.l>20&&was.l>20)zoom(was.l/w.l);let t=w.t-was.t;t=Math.atan2(sin(t),cos(t));if(abs(t)<.5)yaw+=t;slide(-(w.x-was.x)*u,(w.y-was.y)*u*lean)}else if(p.turn)yaw-=dx*.006;else if(!p.tap)slide(-dx*u,dy*u*lean)});
  const end=e=>{const p=P[e.pointerId];delete P[e.pointerId];if(p?.tap&&e.type==='pointerup'&&performance.now()-p.t<450)tap(e.clientX,e.clientY)};pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end);
  pad.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-120,120)*.0016))},{passive:false});
  // these come before every other key handler, so that nothing you press up here moves or uses your body
  addEventListener('keydown',e=>{if(!G.me()||e.ctrlKey||e.metaKey||e.altKey||G.shut()&&!on)return;const q=e.key.toLowerCase();if(q==='v'&&!G.shut()){e.stopImmediatePropagation();if(!e.repeat)on?down():up();return}if(!on)return;if(q==='enter'&&G.me().seek&&!e.target.closest?.('button')){e.stopImmediatePropagation();if(!e.repeat&&!G.shut())G.settle();return}
    if(q==='tab'||(q==='enter'||q===' ')&&e.target.closest?.('button'))return;e.stopImmediatePropagation();if(G.shut())return;if(q==='escape')return down();if(q.startsWith('arrow')||q===' ')e.preventDefault();keys[q]=1},true);
  addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()]});addEventListener('blur',()=>{for(const i in keys)delete keys[i]});
  $('sky').onclick=()=>G.me()?.seek?G.settle():on?down():up();

  // what is under your finger: an animal in sight, or the memory of one
  const ago=t=>t<50?'a moment ago':t<200?'a little while ago':t<300?'about a day ago':'days ago';
  function tap(x,y){let best=null,bs=34;const c=G.camera(),test=(o,px,py,pz,s)=>{v.set(px-OFF.x,py+s*.2,pz-OFF.z);if(!shows(px,pz))return;v.applyMatrix4(W.matrixWorld);const f=v.distanceTo(at0.setFromMatrixPosition(c.matrixWorld));v.project(c);if(v.z>1)return;const r=hypot((v.x+1)/2*innerWidth-x,(1-v.y)/2*innerHeight-y)-min(60,s*W.scale.x/f*innerHeight*.5);if(r<bs){bs=r;best=o}};
    for(const b of[...G.beasts,...G.pals])if(b.insight&&b.root.visible)test({b},b.x,b.y,b.z,b.size);for(const m of sight.seen.values())if(!m.b.insight)test({m},m.x,m.y,m.z,m.b.size);
    if(best?.b){tapped=best.b;G.look(best.b);return}G.look(null);tapped=null;if(best){const m=best.m;G.tell((G.book[m.id]?m.id:'Something '+G.metre(m.b.row[2])+' long')+' was here '+ago(G.now()-m.t)+'.',4500)}}

  /* ---------------- every frame ---------------- */
  const tilt=()=>lerp(...SKY.tilt,clamp((d-SKY.near)/(2.2-SKY.near)));
  // the world goes on round your body, not round where you are looking, so the table goes back under it while the animals have their turn
  function body(){if(!on)return;const m=G.me();if(!m)return;set.x=OFF.x;set.z=OFF.z;OFF.x=G.kx(m.x);OFF.z=G.kz(m.z)}
  // called after your body has had its turn. eyeAt is where its eyes are, on the table
  function step(dt,eyeAt){const m=G.me();if(!on)return;if(!m||m.dead&&!m.seek||m.hp<hp0-.02)return off();hp0=max(hp0,m.hp);
    k=leaving?k-dt/SKY.down:min(1,k+dt/SKY.up);if(k<=0)return off();
    const bx=OFF.x,bz=OFF.z;OFF.x=set.x;OFF.z=set.z; // the body's own turn put the table back under it
    const run=(keys.shift?1.9:1)*d*.75*dt,ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),ay=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);if((ax||ay)&&!leaving){const l=hypot(ax,ay);slide(ax/l*run,ay/l*run)}
    if(keys.q)yaw+=dt*1.3;if(keys.e)yaw-=dt*1.3;if(keys.r||keys['-'])zoom(1+dt*1.2);if(keys.f||keys['=']||keys['+'])zoom(1-dt*1.2);d=lerp(d,D,min(1,dt*9));
    set.x=OFF.x;set.z=OFF.z;if(m.seek){m.x=OFF.x;m.z=OFF.z;m.y=max(ht(m.x,m.z),wl(m.x,m.z));you.position.set(m.x,m.y,m.z)}if(tapped&&!tapped.insight){tapped=null;G.look(null)}
    for(const b of G.beasts)if(b.root.visible&&!b.insight)b.root.visible=false;G.hush();
    const e=smooth(k),gy=max(ht(OFF.x,OFF.z),wl(OFF.x,OFF.z)),n=G.night(),t=tilt();
    if(m.vr){W.scale.setScalar(clamp(1.6/d,.35,3));W.quaternion.setFromAxisAngle(v.set(0,1,0),vr.wy-yaw);W.position.set(vr.x,vr.y-gy*W.scale.x,vr.z)}
    else{look.set(0,gy,0);eye.set(sin(yaw)*cos(t)*d,gy+sin(t)*d,cos(yaw)*cos(t)*d);eye.y=max(eye.y,ht(eye.x+OFF.x,eye.z+OFF.z)+.06);mt.lookAt(eye,look,cam.up);q1.setFromRotationMatrix(mt);
      // your body's eyes, from wherever the table is now
      v.set(eyeAt.x+bx-OFF.x,eyeAt.y,eyeAt.z+bz-OFF.z);cam.position.lerpVectors(v,eye,e);cam.quaternion.slerpQuaternions(q0,q1,e);const f=lerp(G.walkFov(),SKY.fov,e);if(abs(f-cam.fov)>.01){cam.fov=f;cam.updateProjectionMatrix()}cam.updateMatrixWorld()}
    // the cloud takes the colour of the light on it
    const c=VEIL.fwC.value,l=G.light;c.x=lerp(clamp(l.x*.92),.1,n*.55);c.y=lerp(clamp(l.y*.95),.13,n*.55);c.z=lerp(clamp(l.z*.97),.2,n*.55);c.w=smooth(k*1.6);
    G.aim(gy);if(!m.vr){cloud.setRGB(c.x,c.y,c.z,T.SRGBColorSpace);S.background=cloud}
    if(!m.seek)rest(m);you.ring.material.opacity=.45+.3*sin(G.now()*2.4);you.ring.scale.setScalar(max(1,d*.9));sight.paint(dt);remember()}
  // the last thing before drawing: where the table has ended up
  function place(){if(!on)return;W.updateWorldMatrix(true,false);VEIL.fwM.value.elements.set(mt.copy(W.matrixWorld).invert().elements);const o=VEIL.fwO.value;o.x=OFF.x;o.y=OFF.z;o.z=o.w=SKY.window;const s=VEIL.fwS.value;s.x=G.now();s.y=sight.H;s.z=G.GR.x;s.w=G.GR.z;const m=G.me(),b=VEIL.fwB.value;if(m){b.x=m.x;b.y=m.z}}

  /* ---------------- the little map: ground you haven't been near is blank on it ---------------- */
  const mc=document.createElement('canvas');mc.width=mc.height=sight.N;const mg=mc.getContext('2d'),im=mg.createImageData(sight.N,sight.N);
  function map(c){const px=im.data,h=2*sight.H/sight.N;for(let j=0,i=0;j<sight.N;j++)for(let q=0;q<sight.N;q++,i+=4){const x=G.GR.x-sight.H+(q+.5)*h,z=G.GR.z-sight.H+(j+.5)*h,e=sight.ever(x,z);px[i]=e?10:150;px[i+1]=e?12:154;px[i+2]=e?10:156;px[i+3]=!e?255:sight.now(x,z)?0:95}mg.putImageData(im,0,0);c.drawImage(mc,0,0,208,208);
    const m=G.me(),p=u=>(u-G.GR.x+sight.H)/(2*sight.H)*208,pz=u=>(u-G.GR.z+sight.H)/(2*sight.H)*208;c.fillStyle='#fff';c.strokeStyle='#22261f';c.lineWidth=3;c.beginPath();c.arc(p(m.x),pz(m.z),8,0,7);c.fill();c.stroke();
    if(on){c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(p(OFF.x),pz(OFF.z),clamp(d*.42)*208/(2*sight.H),0,7);c.stroke()}}
  const go=(x,z)=>{if(on){aim(x,z);set.x=OFF.x;set.z=OFF.z;G.look(null);tapped=null}};
  // asked for by name, in the book: the nearest one in sight, or else the last place you saw one
  function find(id){const m=G.me();let b=null,e=999;for(const o of sight.seen.values())if(o.id===id){const q=hypot(o.x-m.x,o.z-m.z)+(o.b.insight?0:5);if(q<e){e=q;b=o}}if(!b)return false;if(!G.GR.inside(b.x,b.z,3)){G.tell(id+' was '+G.metre(Math.hypot(b.x-m.x,b.z-m.z)*22)+' to the '+G.toward(b.x-m.x,b.z-m.z)+', '+ago(G.now()-b.t)+'.',4500);return true}go(b.x,b.z);if(b.b.insight){tapped=b.b;G.look(b.b)}else G.tell(id+' was here '+ago(G.now()-b.t)+'.',4500);return true}
  // moved to another part of the world, between lives
  const hop=()=>{if(on){set.x=OFF.x;set.z=OFF.z;tapped=null}};
  return{up,down,off,land,hop,body,step,place,map,go,find,tap,ghosts,you,zoom,get on(){return on},get k(){return k},get d(){return d},get yaw(){return yaw},set yaw(v){yaw=v}}}
