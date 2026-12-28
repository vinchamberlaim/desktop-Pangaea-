// Living off the land on foot: gathering, making, fire, food, walls and weapons. The numbers are in rules.js; this puts them in the world.
// life.js calls camp() once with what it needs to know about the world, and then the functions at the bottom.
import * as T from 'three';
import {THINGS,HOLD,some,MAKE,lacking,HUNGER,FOODCAP,BASKETCAP,COOK,BURN,isGrub,age,fill,risk,stateOf,foodName,pieces,wound,CELL,looseAt,EMBERS,FEED,BRANCH,MUD,daunt,masked,boneYards,YARDR,BONEBACK,PAINTS,LUMP,SKILLS,DAB,level,RUB,rubbing,SOAK,DRY,TEND,LIGHTNING,DAY,CHILL,GREENS,eats,reach} from './rules.js?v=1798700000';
import {grove,SEEDS,SOAKED,SOAKING,SINK,FEED as RICHER,DIG,GROW,AGAIN,bears,isNut} from './grove.js?v=1798700000';
import {easel,redraw,swatches,PW,PH} from './paint.js?v=1798700000';
import {icon} from './wheel.js?v=1798700000';
import {toughness} from './toughness.js?v=1798700000';
const {sin,cos,PI,hypot,min,max,abs,random,floor,exp}=Math,U=22,M=1/U,clamp=(v,a=0,b=1)=>min(b,max(a,v)),rnd=(a,b)=>a+random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,$=i=>document.getElementById(i);
const wrap=a=>Math.atan2(sin(a),cos(a)),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
// animals keep this far from a fire that is burning well: 7 metres
const FEAR=.32,WARM=.1,WALL=2.2*M;

/* ---------------- shapes, all in metres ---------------- */
const paint=(g,c,k=.18)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3),q=new T.Color(c);let s=1;for(let i=0;i<n;i++){if(i%3===0)s=1+(random()-.5)*2*k;a.set([q.r*s,q.g*s,q.b*s],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
function fuse(L){const g=new T.BufferGeometry;for(const k of['position','normal','color']){const n=L.reduce((s,q)=>s+q.attributes[k].array.length,0),a=new Float32Array(n);let o=0;for(const q of L){a.set(q.attributes[k].array,o);o+=q.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(a,3))}return g}
const WOOD='#7a5a3c',PALE='#c9a878',GREY='#6b665f',FLINT='#55524d',GREEN='#8a9a4a',STRAW='#b39a5a';
// a rough stick along y, thicker at the bottom
function rod(l,r,c=WOOD){const g=new T.CylinderGeometry(r*.7,r,l,7,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/l;p.setX(i,p.getX(i)+r*.7*sin(y*7));p.setZ(i,p.getZ(i)+r*.5*cos(y*5))}g.computeVertexNormals();return paint(g,c)}
function lump(r,c,sq=.7,sharp=0){const g=new T.IcosahedronGeometry(r,sharp?0:1),p=g.attributes.position,m=new Map;for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(4)).join();if(!m.has(k))m.set(k,.78+.44*random());const s=m.get(k);p.setXYZ(i,p.getX(i)*s*1.15,p.getY(i)*s*sq,p.getZ(i)*s)}g.computeVertexNormals();return paint(g,c,.12)}
function tuft(){const L=[];for(let i=0;i<13;i++){const a=i*2.4,h=rnd(.4,.68),g=new T.ConeGeometry(.016,h,3).translate(0,h/2,0).rotateZ(rnd(.1,.5)).rotateY(a);L.push(paint(g,i%3?GREEN:STRAW))}return fuse(L)}
const flake=()=>{const g=new T.ConeGeometry(.034,.17,4,1).scale(1,1,.3);return paint(g,FLINT,.3)};
const wrapOf=(y,r)=>paint(new T.CylinderGeometry(r,r,.07,7).translate(0,y,0),STRAW,.3);
const flesh=(c,s=1)=>paint(new T.SphereGeometry(.085*s,9,7).scale(1.25,.8,.75),['#8e2622','#6b3f22','#1f1713'][c],.16);
const SHAPE={stick:()=>fuse([rod(1.05,.022),rod(.26,.01).rotateZ(-.8).translate(.09,.22,0)]),stone:()=>lump(.075,GREY),flint:()=>lump(.07,FLINT,.6,1),fibre:tuft,
  knife:()=>fuse([flake().translate(0,.14,0),wrapOf(0,.019),rod(.11,.017,PALE).translate(0,-.02,0)]),
  axe:()=>fuse([rod(.62,.02),lump(.085,GREY,.6,1).scale(1.25,1,.55).translate(.05,.27,0),wrapOf(.26,.032)]),
  spear:()=>fuse([rod(1.75,.014),paint(new T.ConeGeometry(.012,.2,7).translate(0,.96,0),PALE)]),
  bonespear:()=>fuse([rod(1.75,.014),paint(new T.ConeGeometry(.014,.2,5).translate(0,.95,0),'#d9cba8'),wrapOf(.84,.018)]),
  tuskspear:()=>fuse([rod(1.75,.016),paint(new T.ConeGeometry(.02,.27,7).translate(0,.98,0),'#e6d9b6'),wrapOf(.84,.021)]),
  red:()=>lump(.05,'#8f3a22'),yellow:()=>lump(.05,'#b98a3a'),white:()=>lump(.05,'#d8d0bf'),
  // a trunk split and burnt by lightning, still glowing inside
  struck(){const C='#1b1512',L=[rod(1.7,.13,C).rotateZ(.09).translate(0,.75,0),rod(.9,.08,C).rotateZ(-.35).translate(.16,.55,.05),rod(1.6,.09,'#2a201a').rotateZ(1.5).rotateY(.6).translate(.7,.09,-.4)];for(let i=0;i<5;i++)L.push(paint(new T.ConeGeometry(.03,.4,4).rotateZ(rnd(-.3,.3)).translate(rnd(-.09,.02),1.65,rnd(-.07,.07)),C));for(let i=0;i<9;i++)L.push(paint(new T.SphereGeometry(.035,6,5).scale(1,1.5,1).translate(.12*cos(i*2.1),.12+i*.1,.12*sin(i*2.1)),'#ff6a1c',.1));L.push(paint(new T.CylinderGeometry(.42,.5,.02,14).translate(0,.012,0),'#17120f'));return fuse(L)},
  // a dicynodont's skull: deep, toothless, with a pair of tusks
  skull(){const c='#b9ac90',S=(x,y,z,a,b,d,k=c)=>paint(new T.SphereGeometry(1,14,10).scale(a,b,d).translate(x,y,z),k,.12),L=[S(-.04,.15,0,.17,.12,.13),S(.14,.12,0,.14,.09,.075),S(.25,.07,0,.05,.08,.05),S(-.17,.17,0,.07,.13,.15),S(.06,.035,0,.19,.03,.08)];for(const e of[1,-1])L.push(paint(new T.ConeGeometry(.02,.2,8).rotateX(PI).rotateZ(.3).translate(.21,.03,e*.065),'#e6d9b6',.06),S(.04,.17,e*.085,.045,.04,.03,'#2a211a'),S(-.09,.16,e*.105,.05,.045,.03,'#2f261d'));return fuse(L)},
  redseed:()=>paint(new T.SphereGeometry(.026,9,7).scale(1.25,1,1).translate(0,.022,0),'#b8412a',.12),yellowseed:()=>paint(new T.SphereGeometry(.018,9,7).translate(0,.017,0),'#c99a45',.14),nut:()=>paint(new T.CapsuleGeometry(.009,.04,3,7).rotateZ(PI/2).translate(0,.01,0),'#7a4a26',.14),soakseed:()=>paint(new T.SphereGeometry(.022,9,7).scale(1.2,1,1).translate(0,.02,0),'#d9cda8',.1),
  blood:()=>lump(.05,'#5a1712',.6),grey:()=>lump(.05,'#7d7a72'),seed:()=>fuse([0,1,2,3].map(i=>paint(new T.SphereGeometry(.02,7,6).translate(cos(i*1.7)*.035,.018,sin(i*1.7)*.035),'#7a3350',.2))),
  // curled at the tip, the way a fern comes up
  shoot:()=>fuse([0,1,2].map(i=>{const h=.1+.03*i;return fuse([paint(new T.CylinderGeometry(.006,.009,h,6).translate(0,h/2,0),'#6f8f3a',.15),paint(new T.TorusGeometry(.02,.008,5,12,5).translate(.02,h,0),'#86a548',.15)]).rotateZ(.15*(i-1)).rotateY(i*2.1).translate(cos(i*2.1)*.03,0,sin(i*2.1)*.03)})),
  food0:()=>flesh(0),food1:()=>flesh(1),food2:()=>flesh(2),grub:()=>fuse([0,1,2].map(i=>paint(new T.CapsuleGeometry(.011,.035,3,6).rotateZ(1.4).translate(i*.012-.01,i*.018,(i%2)*.02),'#e4d3a8',.08))),
  torch:()=>fuse([rod(.95,.02),paint(new T.CylinderGeometry(.021,.017,.2,7).translate(0,.4,0),'#1c1512')]),
  basket(){const L=[];for(let k=0;k<6;k++)L.push(paint(new T.TorusGeometry(.2+.05*sin(k/5*2.4),.028,5,16).rotateX(PI/2).translate(0,.03+k*.055,0),k%2?STRAW:'#94803f',.2));L.push(paint(new T.CylinderGeometry(.2,.2,.02,14).translate(0,.02,0),'#6b5a30'));return fuse(L)},
  pile:()=>fuse([rod(.9,.022).rotateZ(1.5).translate(0,.04,0),rod(.8,.02).rotateZ(1.6).rotateY(.7).translate(0,.07,.03),lump(.08,GREY).translate(.15,.06,.12),lump(.07,FLINT,.6,1).translate(-.16,.05,.1),paint(new T.SphereGeometry(.17,9,6).scale(1,.55,.8).translate(0,.09,-.08),'#94803f')]),
  hearth(){const L=[];for(let i=0;i<9;i++)L.push(lump(.11,GREY).rotateY(i).translate(cos(i*.698)*.42,.045,sin(i*.698)*.42));for(let i=0;i<7;i++)L.push(rod(.62,.028,i%2?'#33261c':WOOD).translate(0,.3,0).rotateZ(.62).rotateY(i*.9));L.push(paint(new T.CylinderGeometry(.33,.36,.03,12).translate(0,.015,0),'#241f1b',.2));return fuse(L)},
  wall(){const L=[];for(let i=0;i<12;i++){const h=rnd(1.45,1.8);L.push(rod(h,.045,i%3?WOOD:'#6a4d33').rotateZ(rnd(-.05,.05)).translate(-1.03+i*.187,h/2-.12,rnd(-.02,.02)))}for(const y of[.5,1.15])L.push(rod(2.2,.03,'#8b6a48').rotateZ(PI/2).translate(0,y,.06),rod(2.2,.026,'#8b6a48').rotateZ(PI/2).translate(0,y+.05,-.06));for(let i=0;i<6;i++)L.push(paint(new T.TorusGeometry(.065,.014,4,7).rotateY(PI/2).translate(-.94+i*.374,.52,0),STRAW),paint(new T.TorusGeometry(.065,.014,4,7).rotateY(PI/2).translate(-.94+i*.374,1.17,0),STRAW));return fuse(L)},
  hand(){const s='#a87350',L=[paint(new T.CylinderGeometry(.031,.045,.34,9).rotateX(PI/2).translate(0,-.012,.2),s,.05),paint(new T.SphereGeometry(.045,10,8).scale(.95,.85,1.1),s,.05)];for(let i=0;i<4;i++)L.push(paint(new T.CapsuleGeometry(.0115,.04,3,7).rotateZ(PI/2).translate(-.012,.026-i*.019,-.036),s,.05));L.push(paint(new T.CapsuleGeometry(.0125,.04,3,7).rotateX(1.1).translate(.03,.03,-.03),s,.05));return fuse(L)}};

export function camp(G){
  const {ht,hw,wl,trees,plants,beasts,solid,wor,HUMANS}=G,KEY='camp1'+(G.world||'');
  const fresh=()=>({t:0,bag:{},food:[],belly:.8,held:'',fires:[],baskets:[],walls:[],piles:[],ground:[],taken:{},extra:[],eaten:{},killed:{},ember:0,torch:0,mud:0,yards:{},told:{},used:{},skill:{},damp:0,struck:[],next:0,hadFire:0,gone:[],grove:[],soil:[]});
  // in a friend's world you start with nothing but what you've learnt
  let D=fresh();if(G.world)try{D.skill={...JSON.parse(localStorage.getItem('camp1'))?.skill}}catch{}try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.bag)D={...D,...s}}catch{}
  let dirty=0,saveT=0;const save=()=>{dirty=0;try{D.mem=G.keep()||D.mem;localStorage.setItem(KEY,JSON.stringify(D))}catch{}},touch=()=>{dirty=1;if(!$('bag').hidden)panel()};
  addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});

  /* ---------------- drawing ---------------- */
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,clippingPlanes:G.clip,envMapIntensity:.4,side:T.DoubleSide}),handM=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,envMapIntensity:.4}),
    ghostM=new T.MeshBasicMaterial({color:'#8dff9a',transparent:true,opacity:.4,depthWrite:false}),geo={},shape=k=>geo[k]??=SHAPE[k]().scale(M,M,M);
  const mesh=(k,x,z,a=0,m=mat)=>{const o=new T.Mesh(shape(k),m);o.position.set(x,ht(x,z),z);o.rotation.y=a;o.castShadow=o.receiveShadow=true;wor.add(o);return o};
  const live=new Map; // what has a shape in the world, by the thing it stands for
  const show=(o,k)=>{const m=mesh(k,o.x,o.z,o.a||0);live.set(o,m);return m},hide=o=>{const m=live.get(o);if(!m)return;wor.remove(m);live.delete(o);m.traverse(q=>{if(q.isPoints){q.geometry.dispose();q.material.dispose()}})};
  const BLOCKK=['stick','stone','flint','fibre','red','yellow','grey','white','seed','shoot'],NL=90,loose={};for(const k of BLOCKK){const im=new T.InstancedMesh(shape(k),mat,NL);im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;im.count=0;wor.add(im);loose[k]=im}
  // a slow glint over anything you could pick up, so it can be found among the ferns
  const glintG=new T.BufferGeometry;glintG.setAttribute('position',new T.BufferAttribute(new Float32Array(NL*9*3),3));glintG.setDrawRange(0,0);
  const EYE={value:new T.Vector3},glint=new T.Points(glintG,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{PX:G.PX,tm:G.TIME,EYE},vertexShader:'uniform float PX,tm;uniform vec3 EYE;varying float a;void main(){float d=length(position-EYE),s=sin(position.x*913.+position.z*517.);a=smoothstep(.42,.2,d)*(.3+.7*pow(.5+.5*sin(tm*1.7+s*9.),4.));vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=a<.01?0.:clamp(PX*length(modelMatrix[0].xyz)*.0042/-v.z,3.,26.);}',fragmentShader:'varying float a;void main(){vec2 p=abs(gl_PointCoord-.5);float s=smoothstep(.5,0.,p.x+p.y+7.*p.x*p.y*4.);gl_FragColor=vec4(1.,.93,.72,s*a*.9);}'}));glint.frustumCulled=false;glint.renderOrder=8;glint.visible=false;wor.add(glint);
  const lamp=new T.PointLight('#ff9a45',0,1.4,2);wor.add(lamp);
  function flames(tall=0){const n=tall?90:34,p=new Float32Array(n*3),g=new T.BufferGeometry;for(let i=0;i<n;i++)p.set([random(),random(),i<22?0:1],i*3);g.setAttribute('position',new T.BufferAttribute(p,3));
    const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{PX:G.PX,tm:G.TIME,WD:G.WD,WX:G.WX,on:{value:1},tall:{value:tall},lt:{value:G.light}},
      vertexShader:`uniform float PX,tm,on,tall;uniform vec2 WD;uniform vec4 WX;varying float a,s,t;void main(){s=position.z;t=fract(tm*(s<.5?1.25:.13)*(.75+.5*position.x)+position.y);float r=position.x*6.283*7.;vec3 p;float z;
        if(s<.5){p=vec3(cos(r)*.011*(1.-t),.004+t*.034*on,sin(r)*.011*(1.-t));z=.0125*(1.-t*.7)*on;a=smoothstep(0.,.15,t)*(1.-t);p.xz+=WD*t*t*.012*(.3+WX.z);}
        else{p=vec3(cos(r)*.007,.035+t*(.3+tall),sin(r)*.007);p.xz+=WD*t*(.05+.4*WX.z)*(1.+tall);z=.02+(.075+.12*tall)*t;a=smoothstep(0.,.12,t)*(1.-t)*mix(.24*on,.5,step(.01,tall));}
        vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(PX*length(modelMatrix[0].xyz)*z/-v.z,1.,260.);}`,
      fragmentShader:'uniform vec3 lt;uniform float tall;varying float a,s,t;void main(){vec2 q=gl_PointCoord-.5;float d=smoothstep(.5,.05,length(q));if(s<.5){vec3 c=mix(vec3(.75,.42,.12),vec3(.5,.09,.01),smoothstep(0.,.75,t));gl_FragColor=vec4(c*d*a*1.1,d*a*.25);}else{float k=d*a;gl_FragColor=vec4(lt*(tall>0.?.3:.5)*k,k);}}'}));o.frustumCulled=false;o.renderOrder=8;return o}
  function showFire(f){const m=show(f,'hearth');m.fl=flames();m.add(m.fl);m.bits=[];dress(f)}
  // the pieces of meat propped over a fire
  function dress(f){const m=live.get(f);if(!m)return;for(const b of m.bits)m.remove(b);m.bits=f.food.map((p,i)=>{const a=i*2.09+.5,o=new T.Mesh(shape(isGrub(p)?'grub':isNut(p)?p.from:'food'+p.c),mat);o.position.set(cos(a)*.24*M,.38*M,sin(a)*.24*M);o.rotation.y=-a;o.castShadow=true;m.add(o);const s=new T.Mesh(shape('stick'),mat);s.scale.set(.7,.62,.7);s.position.set(cos(a)*.36*M,.26*M,sin(a)*.36*M);s.rotation.set(0,-a,.55,'YXZ');m.add(s);return[o,s]}).flat()}

  /* ---------------- what is lying about ---------------- */
  // things taken grow or turn up again after a while. Trees and logs are remembered the same way
  const here=(x,z)=>{const h=ht(x,z);if(h<.004||h>5||hw(x,z)<.001||!G.inside(x,z,2.95)||G.slope(x,z)>.6||solid(x,z,.004,.02))return null;return{wood:clamp(G.woodAt(x,z)),wet:clamp(1-G.wetAt(x,z)/.12),bank:clamp(1-G.wetAt(x,z)/.32),sea:G.salt(x,z,.9)}};
  let near=[],cell='';const free=(key,back)=>!(D.t-D.taken[key]<back);
  function scatter(x,z){const ci=floor(x/CELL),cj=floor(z/CELL);cell=ci+','+cj;near=[];for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const o=looseAt(ci+i,cj+j,here);if(o&&free(o.key,THINGS[o.k].back))near.push(o)}
    for(const o of D.extra)if(hypot(o.x-x,o.z-z)<.6)near.push(o);const m=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,p=new T.Vector3,s=new T.Vector3,n={};for(const k of BLOCKK)n[k]=0;let g=0;const A=glintG.attributes.position;
    for(const o of near){if(n[o.k]>=NL)continue;const flat=o.k==='stick',h=ht(o.x,o.z);m.compose(p.set(o.x,h+(flat?.024:o.k==='fibre'?0:.03)*M,o.z),q.setFromEuler(e.set(0,o.a,flat?PI/2:0,'YXZ')),s.setScalar(o.s||1));loose[o.k].setMatrixAt(n[o.k]++,m);A.setXYZ(g++,o.x,h+(o.k==='fibre'?.35:.16)*M,o.z)}
    for(const k of BLOCKK){loose[k].count=n[k];loose[k].instanceMatrix.needsUpdate=true}glintG.setDrawRange(0,g);A.needsUpdate=true}
  const drop=(k,x,z)=>{D.extra.push({k,x:+x.toFixed(4),z:+z.toFixed(4),a:random()*6.3,s:1});if(D.extra.length>40)D.extra.shift();cell=''};

  /* ---------------- telling you things ---------------- */
  let gotT=0;const got=t=>{const g=$('got');g.textContent=t;g.style.opacity=1;gotT=1.8},snd=(k,v=1,m=1)=>{const e=G.me();if(e)G.sound(k,m,v,[e.x-sin(e.yaw)*.02,e.y+.05,e.z-cos(e.yaw)*.02])};
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  function give(k,n=1){const c=THINGS[k].cap,h=D.bag[k]||0,a=min(n,c-h);if(a<=0){got('You can’t carry any more '+THINGS[k].many);return 0}D.bag[k]=h+a;if(!D.held&&HOLD.includes(k))D.held=k;got('+ '+some(k,a));touch();return a}
  const use=(k,n=1)=>{D.bag[k]=max(0,(D.bag[k]||0)-n);if(!D.bag[k]&&D.held===k)D.held=HOLD.find(q=>D.bag[q])||'';touch()};
  // nothing here says what to look for or what a thing is made of. Have the things, the tools and the skill, and the option turns up (Vin)

  /* ---------------- fire and what fears it ---------------- */
  const heat=f=>f.fuel<=0?0:FEAR*(.55+.45*clamp(f.fuel/60));
  // the few that nothing on land frightens will come through if they are hungry enough
  const brave=b=>b.hunger>.9&&HUMANS[b.id]?.awake[3]>=55;
  function shuns(b,x,z){for(const f of D.fires)if(f.fuel>0&&hypot(x-f.x,z-f.z)<heat(f)&&!brave(b))return true;return false}
  function scare(){for(const f of D.fires){if(f.fuel<=0)continue;const r=heat(f);for(const b of beasts)if(b.near&&!b.dead&&!b.bad&&G.mine(b)&&!b.chaser&&!b.prey_&&(b.dom==='land'||b.dom==='amph')&&hypot(b.x-f.x,b.z-f.z)<r&&!brave(b)&&!b.q[0]?.hot){b.mine=null;b.trail=null;for(const k of[.12,.35,.6,-.1]){b.bolt(f,'Keeping away from the fire',1.6,r+k);if(b.q[0]?.go)break}if(b.q[0])b.q[0].hot=1}}}
  function burn(dt){let bl=null,bd=1.6;const e=G.me(),x=e?e.x:G.OFF.x,z=e?e.z:G.OFF.z;for(const f of D.fires){const m=live.get(f);if(f.fuel>0){f.fuel=max(0,f.fuel-dt*(1+G.rain()*1.2));if(hw(f.x,f.z)<.0006)f.fuel=0;if(!f.fuel)dirty=1}
      if(f.fuel>0)for(const p of f.food){p.k=(p.k||0)+dt;const c=p.k>BURN?2:p.k>COOK?1:0;if(c!==p.c&&!isGrub(p)){p.c=c;if(c===1)p.f=max(p.f,p.f>0?.75:0);dress(f);dirty=1}}
      if(m){m.fl.visible=f.fuel>0;m.fl.material.uniforms.on.value=.45+.55*clamp(f.fuel/50)}const d=hypot(f.x-x,f.z-z);if(f.fuel>0&&d<bd){bd=d;bl=f}}
    if(bl){const s=G.W.scale.x;lamp.position.set(bl.x,ht(bl.x,bl.z)+.03,bl.z);lamp.distance=1.1*s;lamp.intensity=(.004+.05*G.night())*(.8+.13*sin(G.TIME.value*11)+.1*sin(G.TIME.value*17.3))*(.5+.5*clamp(bl.fuel/50))*s*s;if(e&&bd<.5&&random()<dt*1.3)G.sound('crackle',1,1.1,[bl.x,ht(bl.x,bl.z)+.01,bl.z])}else lamp.intensity=0;
    if(e&&D.held==='torch'&&!(bd<.12)){const s=G.W.scale.x;lamp.position.set(e.x-sin(e.yaw)*.025,e.y+.075,e.z-cos(e.yaw)*.025);lamp.distance=.8*s;lamp.intensity=(.001+.016*G.night())*(.8+.13*sin(G.TIME.value*13)+.1*sin(G.TIME.value*19))*s*s}}
  // what you carry that glows or washes off
  function carry(dt){const e=G.me(),w=e&&!e.dead&&ht(e.x,e.z)-wl(e.x,e.z)<-.004,r=G.rain();
    if(D.bag.embers){D.ember-=dt*(1+r*1.5)+(w?dt*120:0);if(D.ember<=0){D.ember=0;use('embers');got(w?'The water put your embers out':'Your embers have gone cold')}}
    if(D.bag.torch){D.torch-=dt*(1+r*1.5)+(w?dt*60:0);if(D.torch<=0){D.torch=0;use('torch');got(w?'The water put your branch out':'Your branch has burnt out')}}
    if(D.mud>0){D.mud-=dt/MUD*(1+r*4)+(w?dt*.25:0);if(D.mud<=0){D.mud=0;got('The mud has come off. You smell like you again')}}handM.color.copy(CLEAN).lerp(MUDDY,min(1,D.mud*1.6))}
  const CLEAN=new T.Color('#ffffff'),MUDDY=new T.Color('#5a4636');
  // wind at a fire, less behind a wall, a rock or a trunk on the side it blows from
  const windAt=f=>{const w=clamp(G.WX.value.z),d=G.WD.value,l=hypot(d.x,d.y)||1;for(let s=.6;s<2.6;s+=.3){const x=f.x-d.x/l*s*M,z=f.z-d.y/l*s*M;if(solid(x,z,.012,.02)||D.walls.some(q=>posts(q).some(p=>hypot(p[0]-x,p[1]-z)<.5*M)))return w*.2}return w};
  const rub=f=>rubbing(level('fire',D.skill.fire),D.damp,windAt(f),D.bag.kindling);
  const tend=k=>practise('fire',TEND[k]);
  // trees struck by lightning, still smouldering: {x,z,a,left}. lightning(x,z), which is CAMP.strike outside, burns one near there and gives where it stands, or null if there's nowhere for it
  const showStruck=o=>{const m=show(o,'struck'),f=flames(.9);f.material.uniforms.on.value=.45;f.position.y=.25*M;m.add(f)};
  const sfit=(x,z)=>abs(x)>1.9||abs(z)>1.9||hw(x,z)<.012||ht(x,z)>.4||G.slope(x,z)>.45||G.salt(x,z)||solid(x,z,.02,.3)||yards.some(y=>hypot(y.x-x,y.z-z)<.3)?0:.3+G.woodAt(x,z);
  function lightning(x,z){let g=null,bs=0;for(let i=0;i<120;i++){const a=rnd(0,6.283),r=.3*Math.sqrt(random()),X=x+cos(a)*r,Z=z+sin(a)*r,s=sfit(X,Z)*(1.3-r);if(s>bs){bs=s;g=[X,Z]}}if(!g)return null;const o={x:g[0],z:g[1],a:rnd(0,6.283),left:LIGHTNING.smoulder};D.struck.push(o);showStruck(o);dirty=1;return{x:o.x,z:o.z}}
  // when lightning strikes. Set P.CAMP.clock to false to run this from somewhere else and only call strike()
  let clock=true;
  function storms(dt){for(const o of[...D.struck])if((o.left-=dt)<=0){hide(o);D.struck.splice(D.struck.indexOf(o),1);dirty=1}if(!clock)return;const e=G.me();if(!D.next)D.next=DAY*rnd(...LIGHTNING.first);if(!e||e.dead||D.t<D.next||G.rain()>.1)return;
    // the first is within a walk of you. Later ones could be anywhere
    const near=!D.hadFire;let hit=null;for(let i=0;i<30&&!hit;i++){const a=rnd(0,6.283),r=rnd(10,26)*M,x=near?e.x+cos(a)*r:rnd(-1.8,1.8),z=near?e.z+sin(a)*r:rnd(-1.8,1.8);if(sfit(x,z)>0)hit=lightning(x,z)}
    if(hit&&hypot(hit.x-e.x,hit.z-e.z)<1.3)G.tell('A crack of lightning out of a dry sky. Something’s burning, not far off.',7000);
    D.next=D.t+(hit?near?LIGHTNING.smoulder+DAY*rnd(...LIGHTNING.retry):LIGHTNING.again*-Math.log(1-random()*.98):20)}
  const gotFire=()=>{if(D.hadFire)return;D.hadFire=1;D.next=D.t+LIGHTNING.again*(.5+random());dirty=1};
  // everywhere fire can be taken from besides your own camp. Each entry is a function giving [{x,z}] of what is burning now
  const sources=[()=>D.struck];
  const branchOpt=()=>({n:'Light a branch to carry',w:'stick',f:()=>{gotFire();use('stick');give('torch');lightBranch();swing=.6;snd('crackle',1);touch()}});
  const emberOpt=on=>({n:'Take embers, wrapped in fibre',f:()=>act('Wrapping up embers',2,'grab',()=>{if((D.bag.fibre||0)<2||!on())return;gotFire();use('fibre',2);if(!D.bag.embers)give('embers');D.ember=EMBERS;touch()})});
  const lightBranch=()=>{D.torch=BRANCH;D.held='torch'},glow=()=>D.ember>EMBERS*.55?'glowing well':D.ember>EMBERS*.2?'glowing':'nearly out';
  // wave fire at whatever is in front of you. Most things leave. A hungry hunter may not, and may take it badly
  function wave(e){const v=G.look(),L=Math.atan2(v.x,v.z);D.torch-=2.5;cool=1.1;let any=0;for(const b of G.nearL()){if(b.dead||b.bad||b.dom!=='land'&&b.dom!=='amph')continue;const dx=b.x-e.x,dz=b.z-e.z,d=hypot(dx,dz)-b.size*.34;if(d>.25||abs(wrap(Math.atan2(dx,dz)-L))>1)continue;const H=HUMANS[b.id];if(!H||G.now()<(b.steady||0)||!G.take(b,1))continue;any=1;
      if(random()<daunt(H.awake[3],b.hunger,b.size,G.night())){G.learn(b,'cowed',e);const c=b.q[0]?.c;if(c?.eater===b)c.eater=null;if(b.prey_){if(b.prey_.chaser===b)b.prey_.chaser=null;b.prey_=null}b.mine=b.trail=null;b.met={w:'stay',t:0,off:0,nx:G.now()+25};b.full=G.now()+rnd(25,45);b.again=G.now()+60;for(const k of[.55,.35,.8,.2]){b.bolt(e,c?'Driven off its kill by your fire':'Backing off from your fire',1.7,k);if(b.q[0]?.go)break}if(b.q[0])b.q[0].hot=1}
      else{b.steady=G.now()+6;if(b.mine)continue;b.met={w:'warn',t:0,off:0,nx:G.now()+3};if(H.awake[3]>=20&&random()<.4){b.met.w='go';G.after(b,0)}else{b.hush=0;G.call(b,'display',.6);b.q.unshift({pose:'display',t:2.2,txt:'Standing its ground against your fire',face:[e.x,e.z],cur:1})}}}
    return any}

  /* ---------------- bone yards ---------------- */
  const yards=boneYards((x,z)=>{const h=hw(x,z),w=G.wetAt(x,z);if(h<.006||ht(x,z)<.01||ht(x,z)>.14||G.salt(x,z)||G.slope(x,z)>.35||solid(x,z,.02,.3)||w<.05||w>.42)return 0;return 1.1-abs(w-.14)*2-G.woodAt(x,z)*.8-G.slope(x,z)});
  // the same skeleton as a fresh kill leaves, weathered clean
  const old=g=>{const q=g.clone(),k=q.attributes.color;for(let i=0;i<k.count;i++){const v=.34+.25*k.getY(i)+.12*sin(i*.37);k.setXYZ(i,v,v*.9,v*.72)}return q};
  {const n=yards.reduce((s,y)=>s+y.bits.length,0),A=new T.InstancedMesh(old(G.bones),mat,max(1,n)),B=new T.InstancedMesh(shape('skull'),mat,max(1,n)),m=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,p=new T.Vector3,s=new T.Vector3;let a=0,b=0;for(const o of[A,B]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;wor.add(o)}
    for(const y of yards)for(const o of y.bits){const tilt=.12*sin(o.a*7);q.setFromEuler(e.set(tilt,o.a,tilt*.7));p.set(o.x,ht(o.x,o.z)-(o.k?.02:.002)*M,o.z);if(o.k)B.setMatrixAt(b++,m.compose(p,q,s.setScalar(.7+.5*o.s)));else{A.setMatrixAt(a,m.compose(p,q,s.setScalar(.045*o.s)));a++}}A.count=a;B.count=b}
  let yardT=0;const picked=new WeakMap;
  // there is always something picking over them, more so in the dry season
  function haunt(dt){if((yardT-=dt)>0)return;yardT=lerp(9,24,G.wetSeason());for(const y of yards){G.press(y.x,y.z,YARDR*.9,.5,.5);if(abs(y.x-G.OFF.x)>1||abs(y.z-G.OFF.z)>1)continue;const e=G.me();if(e&&!D.yards[yards.indexOf(y)]&&hypot(e.x-y.x,e.z-y.z)<.5){D.yards[yards.indexOf(y)]=1;dirty=1;G.tell('Bones everywhere. Animals came here for the last of the water, and died here. Good picking, but you won’t be the only one.',7000)}
      if(beasts.filter(b=>b.q.some(q=>q.yard===y)).length>=3)continue;let g=null,d=1.3;for(const b of beasts){if(b.dead||b.bad||!G.mine(b)||b.dom!=='land'||b.P.diet!=='meat'||b.size<.045||b.mine||b.met||b.trail||b.prey_||b.chaser||b.with||b.pose==='sleep'||b.q[0]?.hunt||b.q[0]?.cur||b.q[0]?.yard||b.q[0]?.raid||G.now()<(b.yardT||0))continue;const r=hypot(b.x-y.x,b.z-y.z)*rnd(.7,1.3);if(r<d){d=r;g=b}}
      if(g){g.yardT=G.now()+rnd(60,120);g.lk=0;g.q=[];for(let i=0;i<3;i++){const a=rnd(0,6.3),r=YARDR*rnd(.1,.8),p=[y.x+cos(a)*r,y.z+sin(a)*r];if(g.ok(...p))g.q.push({go:p,txt:'Picking its way through the old bones',run:.9,yard:y},{pose:i%2?'dig':'sniff',t:rnd(5,10),txt:'Turning over old bones for scraps',yard:y})}}}}

  /* ---------------- painting on rock ---------------- */
  const PA=easel(),PK='paint1'+(G.world||''),PZ=[2.4*M,1.6*M];let art=[];try{art=JSON.parse(localStorage.getItem(PK))||[]}catch{}
  const keepArt=()=>{try{localStorage.setItem(PK,JSON.stringify(art.map(({x,z,gx,gz,y,L,id})=>({x,z,gx,gz,y,L,id}))))}catch{got('This phone has no room to keep that painting')}};
  // a steep face in front of you, and the point on it at chest height
  function face(e){const fx=-sin(e.yaw),fz=-cos(e.yaw),y=e.y+1.35*M;for(let s=.5*M;s<3.2*M;s+=.12*M){const x=e.x+fx*s,z=e.z+fz*s;if(ht(x,z)<y)continue;const q=.02,gx=ht(x+q,z)-ht(x-q,z),gz=ht(x,z+q)-ht(x,z-q),l=hypot(gx,gz);if(l/(2*q)<.75||(gx*fx+gz*fz)/l<.55)return null;return{x,z,y,gx:gx/l,gz:gz/l}}return null}
  // the painting is laid over the rock: each point of a grid goes to where the face reaches that height
  function hang(a){unhang(a);const nx=24,ny=16,g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*PZ[0],y=a.y+p.getY(i)*PZ[1],x0=a.x-a.gz*u,z0=a.z+a.gx*u;let lo=-3*M,hi=3*M;for(let k=0;k<14;k++){const m=(lo+hi)/2;if(ht(x0+a.gx*m,z0+a.gz*m)<y)lo=m;else hi=m}const s=lo-.035*M;p.setXYZ(i,x0+a.gx*s,y+.01*M,z0+a.gz*s)}g.computeVertexNormals();
    const c=document.createElement('canvas');c.width=PW;c.height=PH;redraw(c.getContext('2d'),a.L);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshStandardMaterial({map:t,transparent:true,opacity:.93,color:'#b5aca2',depthWrite:false,roughness:1,envMapIntensity:.4,side:T.DoubleSide,clippingPlanes:G.clip,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});a.o=new T.Mesh(g,m);a.o.receiveShadow=true;a.o.renderOrder=1;wor.add(a.o)}
  function unhang(a){if(!a.o)return;wor.remove(a.o);a.o.geometry.dispose();a.o.material.map.dispose();a.o.material.dispose();a.o=null}
  // paint in the bag is counted in lumps, and D.used is how much of the one you've started is gone
  const left=k=>(D.bag[k]||0)*LUMP-(D.used[k]||0),practise=(k,n)=>{const a=level(k,D.skill[k]);D.skill[k]=(D.skill[k]||0)+n;const b=level(k,D.skill[k]);dirty=1;if(b>a)G.tell(SKILLS[k].n+' level '+b+'. '+SKILLS[k].learn.slice(a,b).join(' '),8000)};
  const paints=()=>Object.keys(PAINTS).filter(k=>D.bag[k]),paintOn=a=>{PA.open(a.L,{left:Object.fromEntries(Object.keys(PAINTS).map(k=>[k,left(k)])),stick:!!D.bag.stick,point:!!(D.bag.spear||D.bag.bonespear||D.bag.tuskspear||D.bag.stick&&D.bag.knife),done:D.skill.art,end(L,now,did){for(const k in now){const n=Math.ceil(now[k]/LUMP-1e-6);D.bag[k]=n;D.used[k]=n*LUMP-now[k]}practise('art',did);touch();a.L=L;const i=art.indexOf(a);if(!L.length){if(i>=0)art.splice(i,1);unhang(a)}else{if(i<0)art.push(a);hang(a)}keepArt();findT=0}})};
  for(const a of art)hang(a);

  /* ---------------- thieves and wreckers ---------------- */
  // how likely each kind is to come for food is rated in humans.js (night). It only happens while you are not standing over it, and nothing tells you: there is just less than you left
  let raidT=0;const wants=(b,p)=>eats(HUMANS[b.id]?.food,p);
  function raids(dt){for(const b of beasts){const q=b.q[0];if(!q?.raid||b.dead)continue;const k=q.raid;if((q.pose==='feed'||q.pose==='eat')&&hypot(b.x-k.x,b.z-k.z)<.05+b.size*.45){q.n=(q.n||0)+dt;if(q.n>2.5){q.n=0;const i=k.food.findIndex(p=>wants(b,p));if(i<0)q.t=0;else{const p=k.food.splice(i,1)[0];if(p.k)GROVE.ate(b,p.k);else if(k.lie&&!isNut(p))GROVE.feed(k.x,k.z,.1);G.learn(b,'fed',k);b.hunger=max(0,b.hunger-(k.lie?.2:.4));dirty=1;if(k.lie&&!k.food.length){lift(k);q.t=min(q.t,.6)}}}}}
    if((raidT-=dt)>0)return;raidT=3;const e=G.me();for(const k of D.baskets){if(!k.food.length)continue;if(e&&hypot(e.x-k.x,e.z-k.z)<.14)continue;if(D.fires.some(f=>f.fuel>0&&hypot(f.x-k.x,f.z-k.z)<heat(f)))continue;
      for(const b of beasts){const H=HUMANS[b.id];if(!H||!b.near||b.dead||b.bad||!G.mine(b)||b.dom!=='land'||b.mine||b.met||b.prey_||b.chaser||b.with||b.q[0]?.cur||b.q[0]?.hunt||b.hunger<.35||b.pose==='sleep')continue;if(hypot(b.x-k.x,b.z-k.z)>.9||!k.food.some(p=>wants(b,p)))continue;
        if(random()<H.night[0]/100*(G.night()>.5?.22:.06)*(1+max(0,b.hunger-1))){b.q=[{go:[k.x+rnd(-.01,.01),k.z+rnd(-.01,.01)],txt:'Following the smell of stored food',run:.9},{pose:'feed',t:rnd(5,9),txt:'Helping itself to your food',raid:k,face:[k.x,k.z]}];b.lk=0;break}}}}
  // Food put down anywhere. Whatever eats it and comes across it may come and take it, and you don't get to choose what that is
  const shapeOf=p=>p.k||(isNut(p)?p.from:0)||(isGrub(p)?'grub':'food'+p.c),lay=g=>{const m=show(g,shapeOf(g.food[0]));if(!g.food[0].k&&!isGrub(g.food[0])&&!isNut(g.food[0]))m.position.y+=.05*M;return m},lift=g=>{const i=D.ground.indexOf(g);if(i>=0)D.ground.splice(i,1);hide(g)};
  // fresh water shallow enough to leave something lying in
  const steep=(x,z)=>hw(x,z)<.001&&hw(x,z)>-.03&&!G.salt(x,z,.3);
  // what becomes of things that nobody eats: seeds work their way into the ground, meat rots into it, and red seeds in fresh water slowly lose their poison. The phone that put a thing down looks after it, and if that one has gone the lead does
  function lies(g,p){g.t=(g.t||0)+1;const late=g.by?0:G.lead()?30:1e9;if(p.k==='redseed'&&steep(g.x,g.z)){if(g.t>SOAKING+late){const q={x:g.x,z:g.z,a:g.a,lie:1,by:g.by,food:[{k:'soakseed'}]};lift(g);D.ground.push(q);lay(q);dirty=1}return 1}
    if(hw(g.x,g.z)<(p.k==='soakseed'?-.05:0))return 0;if(SEEDS[p.k]&&g.t>SINK+late){GROVE.add(p.k,g.x,g.z,g.by);return 0}if(p.k&&g.t>900)return 0;if(!p.k&&p.f<=0&&(g.rot=(g.rot||0)+1)>90+late){GROVE.feed(g.x,g.z,worth(p));return 0}return 1}
  function putDown(p){const e=G.me();if(!e||e.dead)return;const x=e.x-sin(e.yaw)*.9*M,z=e.z-cos(e.yaw)*.9*M;if(hw(x,z)<.001&&!(p.k==='redseed'&&steep(x,z))||solid(x,z,.003,.3)){got('Not there');return}if(p.k)use(p.k);else D.food.splice(D.food.indexOf(p),1);if(!D.food.length&&D.held==='food')D.held=HOLD.find(q=>D.bag[q])||'';const g={x,z,a:random()*6,lie:1,by:1,food:[p]};D.ground.push(g);lay(g);if(D.ground.length>16)lift(D.ground[0]);swing=.6;touch()}
  let lureT=0;function lure(dt){for(const g of D.ground)if(!g.food[0].k)age(g.food[0],dt);if((lureT-=dt)>0)return;lureT=1;for(let i=D.ground.length;i--;){const g=D.ground[i],p=g.food[0];if(!lies(g,p)){lift(g);continue}if(!D.ground.includes(g))continue;
      if(D.fires.some(f=>f.fuel>0&&hypot(f.x-g.x,f.z-g.z)<heat(f)))continue;let on=0;for(const b of beasts)if(b.q[0]?.lie===g||b.q[0]?.raid===g)on++;if(on>2)continue;
      for(const b of beasts){if(!b.near||b.dead||b.bad||!G.mine(b)||b.dom!=='land'&&b.dom!=='amph'||b.mine||b.met||b.prey_||b.chaser||b.with||b.trek?.on||b.pose==='sleep'||b.hunger<.12)continue;const q=b.q[0];if(q?.cur||q?.hunt||q?.raid||q?.lie||q?.hot||q?.c||!wants(b,p))continue;
        const d=hypot(b.x-g.x,b.z-g.z)*U,far=reach(p,G.nose(b))*(p.k?1:G.carry(g.x,g.z,b.x,b.z));if(d>far||!b.ok(g.x,g.z))continue;if(random()>(.05+.16*clamp(b.hunger))*(1.2-d/far))continue;
        b.with=null;b.lk=0;b.q=[{go:[g.x+rnd(-.006,.006),g.z+rnd(-.006,.006)],txt:p.k?'Going over to something it can eat':'Following a smell of food',run:.85,lie:g},{pose:b.P.diet==='meat'?'feed':'eat',t:rnd(6,9),txt:'Eating something off the ground',raid:g,face:[g.x,g.z]}];break}}}
  // a wall is solid. Something big that wants you leans on it until it goes
  const posts=w=>[-2,-1,0,1,2].map(i=>[w.x+cos(w.a)*i*WALL/5,w.z-sin(w.a)*i*WALL/5]);
  function ram(dt){for(let i=D.walls.length;i--;){const w=D.walls[i];for(const b of G.nearL())if(b.mine&&!b.dead&&b.size>.1&&hypot(b.x-w.x,b.z-w.z)<b.size*.5+.06){w.hp-=dt*b.size*1.6;w.sh=1;if(random()<dt*2.5)G.sound('knock',b.row[2],1.3,[w.x,ht(w.x,w.z)+.04,w.z])}const m=live.get(w);if(m){w.sh=max(0,(w.sh||0)-dt*2);m.rotation.x=(1-w.hp/3)*.28+w.sh*.03*sin(G.TIME.value*40)}
      if(w.hp<=0){G.sound('tear',4,2,[w.x,ht(w.x,w.z)+.04,w.z]);hide(w);D.walls.splice(i,1);G.blocked();drop('stick',w.x+.02,w.z);drop('stick',w.x-.02,w.z+.01);dirty=1}}}

  /* ---------------- hitting and throwing ---------------- */
  const tough=new Map,tuf=b=>{if(!tough.has(b.id))tough.set(b.id,toughness(b.row));return tough.get(b.id)};
  function hit(b,k){G.take(b,1);const t=tuf(b),full=t.hp*max(.15,(b.grow||1)**1.8),dmg=wound(k,t.hide,random());b.hpl=min(b.hpl??full,full)-dmg;G.learn(b,'hurt');const y=b.y+b.size*.18,soft=t.hide<=THINGS[k].point;if(soft)G.splash(b.x,y,b.z,.3,8);G.sound(soft?'chomp':'knock',b.row[2],1.4,[b.x,y,b.z]);try{navigator.vibrate?.(25)}catch{}
    if(b.hpl<=0){b.hpl=null;b.mine=b.trail=b.met=null;b.hush=0;G.call(b,'distress',.6);b.kill({id:'you'});b.txt='Killed by you';D.killed[b.id]=(D.killed[b.id]||0)+1;got('You killed '+(/^[AEIOU]/.test(b.id)?'an ':'a ')+b.id);touch();return}
    if(!soft)got(k==='stone'?'It glanced off':'Barely a scratch');const H=HUMANS[b.id];if(!H)return;
    if(b.mine){if(b.hpl<full*.45){b.mine=null;b.full=G.now()+45;b.met={w:'run',t:0,off:0,nx:G.now()+1.5};G.flee(b,H)}return}
    const fight=(H.awake[2]+H.awake[3]+10)/110*(b.hpl<full*.45?.3:1);b.trail=null;b.met={w:'run',t:0,off:0,nx:G.now()+1.5};if(b.dom==='land'&&b.size>.06&&!b.prey_&&!b.chaser&&random()<fight){b.met.w=H.awake[3]>=20?'go':'warn';G.after(b,H.awake[3]>=20?0:1)}else G.flee(b,H)}
  const fly=[];let swing=0,cool=0,scoop=0;const V3=new T.Vector3;
  function strike(){const e=G.me();if(!e||e.dead||doing||placing||PA.isOpen||cool>0)return;const k=D.held;if(SEEDS[k]||k==='soakseed'){nibble(k);return}if(!k||k==='food'){if(k==='food'&&D.food.length)eat(best());else if(!k){if(inWater(e))splash();else if(cool<=0){cool=.55;scoop=1}}return}swing=1;cool=k==='stone'?.7:.6;snd('whoosh',.8);if(k==='torch'){snd('crackle',1);wave(e);return}
    if(k==='stone'){const v=G.look(),o=mesh('stone',e.x,e.z);o.position.set(e.x+cos(e.yaw)*.008,e.y+1.55*M,e.z-sin(e.yaw)*.008);fly.push({o,v:v.clone().multiplyScalar(.74).add(V3.set(0,.055,0)),t:0});use('stone');return}
    const v=G.look(),L=Math.atan2(v.x,v.z),r=THINGS[k].reach*M;let t=null,bs=9;for(const b of G.nearL()){if(b.dead||b.bad||b.P.fishy)continue;const dx=b.x-e.x,dz=b.z-e.z,d=max(0,hypot(dx,dz)-b.size*.34),a=abs(wrap(Math.atan2(dx,dz)-L));if(d>r||b.y-e.y>.13||a>.55+b.size*.5/max(.03,d+.03))continue;if(d+a*.03<bs){bs=d+a*.03;t=b}}if(t)hit(t,k);else if(hw(e.x+v.x*r*.7,e.z+v.z*r*.7)<-.004)jab={t:.15,k,L,r}}
  // A stab or a swing into the water. The point lands a moment after you start, where you aimed, so a fish that is moving has gone. Anything lying in the way of it is hit
  let jab=null;function land(e){const{k,L,r}=jab,sx=sin(L),sz=cos(L);jab=null;let t=null,bs=9;for(const b of G.nearL()){if(b.dead||b.bad||!b.P.fishy)continue;const dx=b.x-e.x,dz=b.z-e.z,al=dx*sx+dz*sz,la=abs(dx*sz-dz*sx),len=b.size*(b.grow||1);if(al<.012||al>r+len*.3||la>.005+len*.24)continue;if(la<bs){bs=la;t=b}}
    const q=t?min(r,hypot(t.x-e.x,t.z-e.z)):r*.7,x=e.x+sx*q,z=e.z+sz*q,bash=k==='stick'||k==='axe';if(t)hit(t,k);if(hw(x,z)<0){wash(x,z,bash?1:.35);G.disturb(x,z,bash?.7:.16,bash?1:.6,1)}}
  function wash(x,z,s){G.splash(x,wl(x,z)+.002,z,.3+.55*s,floor(8+30*s),1);G.ripple(x,z,.5+.9*s);G.sound('splash',1.75,.6+1.1*s,[x,wl(x,z),z])}
  const inWater=e=>hw(e.x,e.z)<-.004;let wet_=0;
  // splashing about: with your hands, or harder with whatever you could hit the water with
  function splash(loud){const e=G.me();if(!e||e.dead||doing||placing||!inWater(e)||!loud&&cool>0)return;const k=D.held,bash=k==='stick'||k==='axe'||/spear/.test(k||''),v=G.look(),l=hypot(v.x,v.z)||1,q=(bash?1.3:.75)*M,x=e.x+v.x/l*q,z=e.z+v.z/l*q;if(!loud)cool=.55;swing=1;if(!bash)scoop=1;wash(x,z,bash?1:.6);G.disturb(x,z,bash?.7:.38,bash?1:.75,1)}
  function flying(dt){for(let i=fly.length;i--;){const f=fly[i],p=f.o.position;f.t+=dt;f.v.y-=.445*dt;const n=3;let end=0;for(let s=0;s<n&&!end;s++){p.addScaledVector(f.v,dt/n);for(const b of G.nearL())if(!b.dead&&!b.bad&&hypot(p.x-b.x,p.y-b.y-b.size*.16,p.z-b.z)<b.size*.26+.006){hit(b,'stone');end=1;break}if(!end&&(p.y<ht(p.x,p.z)+.002||solid(p.x,p.z,.002,.3)&&p.y<ht(p.x,p.z)+.15))end=2}f.o.rotation.x+=dt*9;if(end||f.t>5){wor.remove(f.o);fly.splice(i,1);if(hw(p.x,p.z)>.001){if(end===2)G.sound('knock',1,.7,[p.x,p.y,p.z]);drop('stone',p.x,p.z)}else if(hw(p.x,p.z)<=0){G.sound('splash',1,1,[p.x,p.y,p.z]);G.splash(p.x,wl(p.x,p.z)+.002,p.z,.4,12,1);G.ripple(p.x,p.z,.9);G.disturb(p.x,p.z,.3,.8)}dirty=1}}}

  /* ---------------- growing things ---------------- */
  // The rules are in grove.js. Nothing here explains any of it
  const GROVE=grove({data:()=>D,dirty:()=>{dirty=1},free,give,practise:n=>practise('grow',n),lead:G.lead,fires:()=>D.fires,posts:()=>D.walls.flatMap(posts),ht,hw,trees,plants,beasts,HUMANS,OFF:G.OFF,slope:G.slope,salt:G.salt,wetAt:G.wetAt,inside:G.inside,nose:G.nose,carry:G.carry,mine:G.mine,blocked:G.blocked,replant:G.replant,burnt:G.burnt,hot:G.hot,wetSeason:G.wetSeason});
  // what a piece of food is worth to the ground
  const fishes=new Map,fishy=id=>{if(!fishes.has(id))fishes.set(id,!!beasts.find(b=>b.id===id)?.P.fishy);return fishes.get(id)},worth=p=>(isNut(p)?RICHER.plant:isGrub(p)?RICHER.grub:fishy(p.from)?RICHER.fish:RICHER.meat)*(p.c===2?.6:1);
  // you eat the soft part and the stone goes on the ground by your feet
  function nibble(k){if(doing||!D.bag[k])return;const s=SEEDS[k];act('Eating',1.2,'eat',()=>{if(!D.bag[k])return;use(k);D.belly=min(1,D.belly+(s?s.flesh||s.raw:.07));D.eaten[k]=(D.eaten[k]||0)+1;if(random()<(s?s.bad:.35)&&!illIn)illIn=rnd(14,30);const e=G.me();if(e&&s&&(s.flesh||random()<.25)){const a=rnd(0,6.283),r=rnd(.3,1.6)*M;GROVE.add(k,e.x+cos(a)*r,e.z+sin(a)*r,1)}got(D.belly>.95?'You’re full':'That’s better');touch()})}
  const wildKey=q=>'w'+Math.round(q[0]*1e3)+','+Math.round(q[2]*1e3);
  function growing(e){const L=[],b=D.bag,k=D.held,lv=level('grow',D.skill.grow),fx=e.x-sin(e.yaw)*.8*M,fz=e.z-cos(e.yaw)*.8*M;
    // seeds under something that bears, wild or not
    let t=null,bd=1.9*M;for(const p of D.grove){const d=hypot(p.x-fx,p.z-fz);if(d<bd&&GROVE.ripe(p)){bd=d;t={p,k:p.k}}}for(const n in SEEDS){if(n==='seed')continue;const w=SEEDS[n].plant;for(const q of plants[w]?.list||[]){if(q.own||abs(q[0]-fx)>bd||abs(q[2]-fz)>bd)continue;const d=hypot(q[0]-fx,q[2]-fz);if(d<bd&&bears(w,q[0],q[2],q[3])&&free(wildKey(q),AGAIN)){bd=d;t={q,k:n}}}}
    if(t&&(b[t.k]||0)<THINGS[t.k].cap)L.push({n:'Gather the '+THINGS[t.k].many,w:'*',f:()=>act('',1.6,'grab',()=>{if(t.p){if(GROVE.gather(t.p,lv))practise('grow',GROW.own)}else if(free(wildKey(t.q),AGAIN)&&give(t.k,1+floor(random()*2)+(lv>2?1:0))){D.taken[wildKey(t.q)]=D.t;practise('grow',GROW.gather)}snd('dig',.5)})});
    if(SEEDS[k]||SOAKED[k]){if((SEEDS[k]||SOAKED[k]).kernel&&byFire())L.push({n:'Roast '+some(k,1),w:k,f:()=>act('Roasting',6,'cut',()=>{if(!D.bag[k]||!byFire()||!takeFood({from:k,diet:'plant',f:1,c:1}))return;use(k);snd('crackle',.6)})});L.push({n:'Put one down',w:k,f:()=>putDown({k})})}
    // good enough at it, with something the ground would like, and ground to put it in
    if(lv>=DIG&&hw(fx,fz)>.002&&ht(fx,fz)>.004&&!solid(fx,fz,.003,.3)&&GROVE.rich(fx,fz)<1.2){const p=k==='food'?D.food.reduce((a,q)=>!a||risk(q)>risk(a)?q:a,null):null,dig=(n,had,v,smell)=>L.push({n:'Dig '+n+' into the ground',w:k,f:()=>act('Digging it in',4,'mud',()=>{if(!had())return;GROVE.feed(fx,fz,v,smell);practise('grow',GROW.feed);touch()})});
      if(p)dig('the '+foodName(p)[0].toLowerCase()+foodName(p).slice(1),()=>{const i=D.food.indexOf(p);if(i<0)return 0;D.food.splice(i,1);if(!D.food.length)D.held=HOLD.find(q=>D.bag[q])||'';return 1},worth(p),!isNut(p));else if(k==='blood')dig('the blood',()=>{if(!D.bag.blood)return 0;use('blood');return 1},RICHER.blood,1)}
    return L}

  /* ---------------- eating ---------------- */
  const best=()=>D.food.map((p,i)=>[risk(p)-(p.c===1?.3:0)+p.f*.05,i]).sort((a,b)=>a[0]-b[0])[0]?.[1]??-1;let ill=0,illIn=0;
  function eat(i){const p=D.food[i];if(!p||doing)return;act('Eating',1.6,'eat',()=>{const j=D.food.indexOf(p);if(j<0)return;D.food.splice(j,1);D.belly=min(1,D.belly+fill(p));const n=isGrub(p)?'Grubs':isNut(p)?p.from+' roasted':p.from;D.eaten[n]=(D.eaten[n]||0)+1;if(random()<risk(p)&&!illIn)illIn=rnd(14,30);if(!D.food.length&&D.held==='food')D.held=HOLD.find(q=>D.bag[q])||'';got(D.belly>.95?'You’re full':'That’s better');touch()})}
  // warm: a lit fire within a few steps, or a burning branch in your hand
  let cold=0;const warm=e=>!!D.bag.torch||D.fires.some(f=>f.fuel>0&&hypot(f.x-e.x,f.z-e.z)<4.5*M)||sources.some(S=>S().some(o=>hypot(o.x-e.x,o.z-e.z)<3*M));
  function chill(dt){const e=G.me();if(!e||e.dead){cold=0;return}cold=clamp(cold+(G.night()>.55&&!warm(e)?dt/CHILL.after:-dt/CHILL.warm));if(cold>.5&&!D.told.cold){D.told.cold=1;G.tell('You’re getting chilled. Without a fire tonight you’ll tire, hunger faster and hardly heal.',7000)}}
  function hunger(dt){const e=G.me();if(!e||e.dead)return;D.belly=max(0,D.belly-dt/HUNGER*(e.v>.09?1.8:1)*(1+CHILL.hunger*cold)*(ill>0?1.6:1));if(illIn>0&&(illIn-=dt)<=0){ill=80;G.tell('Your stomach cramps. Something you ate has made you ill.',6000)}if(ill>0)ill-=dt;if(D.belly<=0){e.hp-=dt*.006;if(e.hp<=0)G.die('Starved','You ran out of food.')}}

  /* ---------------- doing things that take time ---------------- */
  let doing=null,placing=null;
  function act(txt,t,how,done){doing={txt,t,T:t,how,done,n:0}}
  const byFire=()=>{const e=G.me();return e&&D.fires.some(f=>f.fuel>0&&hypot(f.x-e.x,f.z-e.z)<3*M)};
  function make(r){if(doing||placing)return;const L=lacking(r,D.bag);if(L)return;$('bag').hidden=true;if(r.dry&&G.rain()>.35){got('Everything is too wet for that. Wait for the rain to stop');return}if(r.fire&&!byFire()){got('Stand beside a lit fire for that');return}if(r.put){placing={r,o:null};return}act('Making '+some(r.k,1),r.t,r.how,()=>{if(lacking(r,D.bag))return;for(const k in r.need)use(k,r.need[k]);give(r.k);if(HOLD.includes(r.k))D.held=r.k;if(r.k==='torch')lightBranch();touch()})}
  const TW={fire:2.4,basket:2,wall:2.4};
  function ghost(e){const k=placing.r.k,d=TW[k]*M,x=e.x-sin(e.yaw)*d,z=e.z-cos(e.yaw)*d,o=placing.o??=(()=>{const m=mesh(k==='fire'?'hearth':k,x,z,0,ghostM.clone());m.castShadow=m.receiveShadow=false;return m})();o.position.set(x,ht(x,z)+.0005,z);o.rotation.y=e.yaw;const pts=k==='wall'?posts({x,z,a:e.yaw}):[[x,z]];
    placing.ok=pts.every(p=>abs(p[0])<2.02&&abs(p[1])<2.02&&hw(...p)>.002&&G.slope(...p)<.6&&!solid(p[0],p[1],k==='wall'?.001:.012,.3))&&(k==='wall'||![...D.fires,...D.baskets,...D.piles].some(q=>hypot(q.x-x,q.z-z)<.035));o.material.color.set(placing.ok?'#8dff9a':'#ff7a5a');Object.assign(placing,{x,z,a:e.yaw})}
  function cancel(){if(placing?.o){wor.remove(placing.o);placing.o.material.dispose()}placing=null}
  function put(){const p=placing;if(!p?.ok)return;const o={x:p.x,z:p.z,a:p.a},r=p.r;cancel();act('Building '+(r.k==='fire'?'a fire':r.k==='wall'?'a wall':'a basket'),r.t,r.how,()=>{if(lacking(r,D.bag))return;for(const k in r.need)use(k,r.need[k]);
      if(r.k==='fire'){Object.assign(o,{fuel:0,laid:1,food:[]});D.fires.push(o);showFire(o);scare()}else if(r.k==='basket'){o.food=[];D.baskets.push(o);show(o,'basket')}else{o.hp=3;D.walls.push(o);show(o,'wall');G.blocked()}tread();touch();save()})}
  // the ground stays trodden flat where you have built
  function tread(){for(const f of D.fires)G.press(f.x,f.z,.05,1,.5);for(const k of D.baskets)G.press(k.x,k.z,.02,1,.2);for(const w of D.walls)for(const p of posts(w))G.press(...p,.016,1,.1)}

  /* ---------------- what is in front of you, and what you can do with it ---------------- */
  const artTip=()=>{if(D.told.art)return;D.told.art=1;G.tell('That will mark stone. Stand at a steep rock face and you can paint on it.',7000)};
  const takeFood=p=>{if(D.food.length>=FOODCAP){got('You can’t carry any more food');return 0}D.food.push(p);touch();return 1};
  function options(o){const b=D.bag,opt=(n,f,off,w)=>({n,f,off,w});switch(o.what){
    case'loose':return[opt('Pick up '+some(o.o.k,1),()=>act('',.45,'grab',()=>{if(!near.includes(o.o)||!give(o.o.k))return;if(o.o.key)D.taken[o.o.key]=D.t;else D.extra.splice(D.extra.indexOf(o.o),1);cell='';snd('dig',.5);if(o.o.k in PAINTS)artTip()}))];
    case'pile':return[opt(o.o.by?'Pick up '+o.o.by+'’s things':'Pick up your things',()=>act('',1,'grab',()=>{const p=o.o;for(const k in p.bag)D.bag[k]=min(THINGS[k].cap,(D.bag[k]||0)+p.bag[k]);D.food=[...D.food,...p.food].slice(0,FOODCAP);D.piles.splice(D.piles.indexOf(p),1);hide(p);D.held||=HOLD.find(q=>D.bag[q])||'';got(p.by?'You have '+p.by+'’s things':'You have your things back');touch()}))];
    case'tree':{const n=b.axe?3:1;return[opt(b.axe?'Chop off sticks':'Break off a stick',()=>act('',b.axe?1.8:1.4,'hit',()=>{const key=o.key,q=D.taken[key+'n']=(free(key,860)?0:D.taken[key+'n']||0)+1;if(q===1)D.taken[key]=D.t;if(q>=4)D.taken[key+'x']=D.t;give('stick',n)}))]}
    case'log':return[opt('Look under the log',()=>act('',1.3,'grab',()=>{D.taken[o.key]=D.t;snd('dig');const bug=random()<.3&&give('beetle',1+floor(random()*3));if(random()<.75){if(takeFood({from:'grub',diet:'bug',f:1,c:0}))got(bug?'Fat white grubs, and some dark beetles':'Fat white grubs')}else if(!bug){got('Nothing but damp earth');touch()}}))];
    case'meat':{const c=o.o,small=c.row[2]*(c.grow||1)<(c.P.fishy?1:.45);if(!b.knife&&!small)return[opt('Too tough to tear. You need a stone knife',null,1)];const B=!small&&(c.dt||0)<200&&b.fibre&&(b.blood||0)<4?[opt('Soak up blood, for paint',()=>act('',1.4,'grab',()=>{if(D.bag.fibre){use('fibre');give('blood');artTip()}}))]:[];return[opt(small?'Take the '+c.id:'Cut meat off the '+c.id,()=>act('',small?.7:2.3,small?'grab':'cut',()=>{if(!c.dead||c.meat<=0)return got('There’s nothing left on it');G.take(c,1);const n=small?1:pieces(tuf(c).kg*max(.1,(c.grow||1)**3));if(takeFood({from:c.id,diet:c.P.diet,f:clamp(1-(c.dt||0)/480),c:0})){c.meat=max(0,c.meat-1/n);got('+ raw '+c.id+' meat')}})),...B]}
    case'fire':{const f=o.o,L=[],done=f.food.find(p=>p.c),raw=D.food.find(p=>!p.c&&!isGrub(p));if(done)L.push(opt('Take the '+(done.c===2?'burnt':'cooked')+' meat',()=>{if(takeFood({from:done.from,diet:done.diet,f:done.f,c:done.c})){f.food.splice(f.food.indexOf(done),1);dress(f);swing=.6}},0,'*'));
      if(f.fuel<=0){const wood=f.laid||b.stick,lv=level('fire',D.skill.fire),lit=()=>{if(!f.laid)use('stick');f.fuel=f.laid?110:70;f.laid=0;snd('crackle',1);scare();touch()},can=()=>f.fuel<=0&&(f.laid||D.bag.stick);
        if(!wood)L.push(opt('It needs a stick to burn',null,1));else if(b.torch)L.push(opt('Light it with your branch',()=>act('Lighting the fire',1.6,'grab',()=>{if(D.bag.torch&&can()){lit();tend('light')}}),0,'torch'));else if(b.embers)L.push(opt('Light it from your embers',()=>act('Blowing on the embers',2.6,'whittle',()=>{if(D.bag.embers&&can()){use('embers');D.ember=0;lit();tend('light')}})));
        else{const no=lv<RUB.from?'It needs fire. Look for smoke, and bring some back':!b.firesticks?'You need embers, a burning branch or fire sticks':!b.tinder?'Your fire sticks need tinder':G.rain()>.35?'Too wet to rub up a fire until the rain stops':'';
          L.push(no?opt(no,null,1):opt(D.damp>.35?'Rub up a fire. Everything’s damp, so it’ll be hard':'Rub up a fire',()=>act('Spinning the stick',rub(f).secs,'whittle',()=>{if(!D.bag.tinder||!D.bag.firesticks||!can())return;const q=rub(f).odds;use('tinder');if(D.bag.kindling&&lv>0)use('kindling');if(random()<q){lit();got('It’s caught!');tend('rub')}else{got(['A wisp of smoke, then nothing','The ember went out before it caught','It smoked, but it never glowed'][floor(random()*3)]);tend('fail')}touch()})))}}
      else{if(raw&&f.food.length<3)L.push(opt('Cook the '+raw.from+' meat',()=>{D.food.splice(D.food.indexOf(raw),1);raw.k=0;f.food.push(raw);dress(f);swing=.6;tend('cook');touch()},0,'food'));if(b.stick&&f.fuel<240)L.push(opt('Add a stick',()=>{use('stick');f.fuel=min(300,f.fuel+45);tend('stick');swing=.6;snd('knock',.5)},0,'stick'));if(b.stick&&!b.torch)L.push(branchOpt());if(b.fibre>=2&&!(b.embers&&D.ember>EMBERS*.8))L.push(emberOpt(()=>f.fuel>0));if((b.charcoal||0)<4)L.push(opt('Take a lump of charcoal',()=>{give('charcoal');swing=.6;artTip()}));if(b.stick&&!b.spear&&!b.bonespear&&!b.tuskspear)L.push(opt('Char a stick to a point',()=>act('Turning it in the embers',9,'whittle',()=>{if(!D.bag.stick)return;use('stick');give('spear');D.held='spear'}),0,'stick'))}return L}
    case'basket':{const k=o.o,L=[];if(D.food.length&&k.food.length<BASKETCAP)L.push(opt('Put your food in',()=>{while(D.food.length&&k.food.length<BASKETCAP)k.food.push(D.food.shift());if(!D.food.length&&D.held==='food')D.held=HOLD.find(q=>D.bag[q])||'';swing=.6;touch()},0,'food'));if(k.food.length)L.push(opt('Take some food',()=>{const p=k.food.reduce((a,b)=>risk(b)<risk(a)?b:a);if(takeFood(p)){k.food.splice(k.food.indexOf(p),1);got('+ '+foodName(p).toLowerCase())}}));return L.length?L:[opt('An empty basket',null,1)]}
    case'hot':{const L=[],on=()=>sources.some(S=>S().includes(o.o)||S().some(q=>hypot(q.x-o.o.x,q.z-o.o.z)<.02));if(b.stick&&!b.torch)L.push(branchOpt());if(b.fibre>=2&&!(b.embers&&D.ember>EMBERS*.8))L.push(emberOpt(on));if((b.charcoal||0)<4)L.push(opt('Take a lump of charcoal',()=>{give('charcoal');swing=.6;artTip()}));return L.length>1||b.torch||b.embers?L:[opt('Bring a stick or fibre to carry this fire',null,1),...L]}
    case'bones':return[opt('Pull a bone loose',()=>act('',1.6,'grab',()=>{const n=(picked.get(o.o)||0)+1;if(give('bone')){picked.set(o.o,n);snd('dig')}}))];
    case'ground':{const g=o.o,p=g.food[0],n=p.k?THINGS[p.k].n:isGrub(p)?'grubs':foodName(p).toLowerCase();return[opt('Pick up the '+n,()=>act('',.45,'grab',()=>{if(!D.ground.includes(g)||!g.food.length||!(p.k?give(p.k):takeFood(p)))return;lift(g);dirty=1}))]}
    case'yard':return[opt(o.o.k?'Take a tusk':'Take a bone',()=>act('',o.o.k?2.4:1.6,'grab',()=>{if(give(o.o.k?'tusk':'bone')){D.taken[o.o.key]=D.t;snd('dig')}}))];
    case'face':{const a=o.o;return[opt(a.L.length?'Paint some more':'Paint on the rock',()=>paintOn(a)),...(a.L.length?[opt('Scrub the painting off',()=>act('Scrubbing it off',4,'mud',()=>{art.splice(art.indexOf(a),1);unhang(a);keepArt()}))]:[])]}
    case'mud':return[opt('Rub on mud to hide your smell',()=>act('Rubbing on mud',2.6,'mud',()=>{D.mud=1;got('You smell of the riverbank');touch()}))];
    case'wall':return[opt('Take the wall down',()=>act('Taking it down',2.6,'hit',()=>{const i=D.walls.indexOf(o.o);if(i<0)return;D.walls.splice(i,1);hide(o.o);G.blocked();give('stick',3)}))]}return[]}
  function find(e){const fx=-sin(e.yaw),fz=-cos(e.yaw);let b=null,bs=1e9;const go=(what,o,x,z,reach,r=0,w=0,key)=>{const dx=x-e.x,dz=z-e.z,d=hypot(dx,dz)-r;if(d>reach*M)return;const a=abs(wrap(Math.atan2(dx,dz)-Math.atan2(fx,fz)));if(a>1.15&&d>.5*M)return;const s=max(0,d)*U*(1+a*1.3)+a*.5+w;if(s<bs){bs=s;b={what,o,key}}};
    for(const o of near)go('loose',o,o.x,o.z,2.5,0,-.3);for(const f of D.fires)go('fire',f,f.x,f.z,2.6,.012,-.5);for(const k of D.baskets)go('basket',k,k.x,k.z,2.4,.006,-.4);for(const p of D.piles)go('pile',p,p.x,p.z,2.5,0,-.8);for(const g of D.ground)go('ground',g,g.x,g.z,2.2,0,-.3);
    for(const c of G.nearL())if(c.dead&&!c.bn&&c.meat>0&&(!c.P.swim||c.P.fishy&&hw(c.x,c.z)>-.075))go('meat',c,c.x,c.z,c.P.swim?2.5:1.7,c.size*.33,-.3);for(const w of D.walls)for(const p of posts(w))go('wall',w,...p,1.7,0,.7);
    for(let i=0;i<trees.length;i++){const t=trees[i];if(abs(t.x-e.x)<.14&&abs(t.z-e.z)<.14&&free('t'+t.id+'x',860))go('tree',t,t.x,t.z,1.2,t.r,.5,'t'+t.id)}
    const lg=plants.log?.list||[];for(let i=0;i<lg.length;i++){const l=lg[i];if(abs(l[0]-e.x)<.2&&abs(l[2]-e.z)<.2&&l[3]>.05&&free('l'+i,860))for(const q of[-.35,0,.35])go('log',l,l[0]+cos(l[4])*l[3]*q,l[2]-sin(l[4])*l[3]*q,1.3,l[3]*.06,.2,'l'+i)}
    for(const y of yards)if(hypot(y.x-e.x,y.z-e.z)<YARDR+.15)for(const o of y.bits)if(free(o.key,BONEBACK))go('yard',o,o.x,o.z,1.9,.012,-.1);
    for(const o of G.skeletons())if((picked.get(o)||0)<2)go('bones',o,o.position.x,o.position.z,1.7,o.scale.x*.8,0);
    if(paints().length&&(!b||b.what==='tree')){const f=face(e);if(f){const a=art.find(a=>hypot(a.x-f.x,a.z-f.z)<1.5*M&&abs(a.y-f.y)<1.2*M);if(a||art.length<24&&!art.some(a=>hypot(a.x-f.x,a.z-f.z)<2.5*M))b={what:'face',o:a||{...f,L:[]}}}}
    for(const S of sources)for(const o of S())go('hot',o,o.x,o.z,2.7,.012,-.4);
    // mud: right at the edge of a river or lake, not the sea
    if(D.mud<.7&&b?.what!=='face'){const h=hw(e.x,e.z);if(h>-.004&&h<.012&&G.wetAt(e.x,e.z)<.12&&!G.salt(e.x,e.z))go('mud',null,e.x+fx*.03,e.z+fz*.03,2,0,1.1)}return b}

  /* ---------------- buttons ---------------- */
  let acts=[],sig='',findT=0;const HK=['E','F','G','H','J'],keysOn=matchMedia('(hover:hover) and (pointer:fine)').matches;
  function buttons(L){acts=L;const s=L.map(o=>o.n+(o.off?'-':'')).join('|');if(s===sig)return;sig=s;const A=$('acts');A.replaceChildren(...L.slice(0,SHOWN).map((o,i)=>{const b=el('button','do');if(keysOn&&!o.off)b.append(el('kbd','',HK[i]));b.append(el('span','',o.n));b.disabled=!!o.off;b.onclick=()=>run(i);return b}));$('more').hidden=L.length<=SHOWN}
  // only what you can do, and no more than SHOWN of it on the screen: first what goes with the thing in your hand, then what your hands can do alone, then what you'd have to get out of the bag, then what you could make. The rest is in the round menu
  const SHOWN=2,fits=o=>o.idea?3:o.w==='*'||o.w&&o.w===D.held?0:o.w?2:1,offer=L=>buttons(L.filter(o=>!o.off).sort((a,b)=>fits(a)-fits(b))),pick=n=>{const i=acts.findIndex(o=>o.n===n);if(i>=0)run(i)};
  // what you could make this moment: the things, the tools, the skill, room to carry it, and the right place and weather
  // skill: {fire:2,art:1} on a recipe asks for several skills at once. know() takes the best of everyone in helpers(), which is only you until friends can work together at the same fire
  const helpers=()=>[D.skill],know=k=>max(...helpers().map(q=>level(k,q[k])));
  const able=r=>!lacking(r,D.bag)&&Object.entries({art:r.art||0,fire:r.tend||0,...r.skill}).every(([k,n])=>know(k)>=n)&&!(r.without&&D.bag[r.without])&&!(r.with&&!D.bag[r.with])&&!(D.bag[r.k]>=THINGS[r.k]?.cap)&&!(r.dry&&G.rain()>.35)&&!(r.fire&&!byFire());
  // stand still with something in your hand, and what it could become comes to mind. Never a fire beside a fire
  let still=0;const ideas=e=>still<1||!D.held?[]:MAKE.filter(r=>(r.w===D.held||r.need[D.held]||r.have[D.held])&&able(r)&&!(r.put&&(inWater(e)||r.k==='fire'&&D.fires.some(f=>hypot(f.x-e.x,f.z-e.z)<8*M)))).map(r=>({n:r.k==='fire'?'Pile the wood up for a fire':'Make '+(THINGS[r.k]?some(r.k,1):'a '+r.n.toLowerCase()),idea:1,f:()=>make(r)}));
  const run=i=>{const o=acts[i],e=G.me();if(!o||o.off||doing||!e||e.dead)return;o.f();findT=0};
  function hud(){const k=D.held,f=k==='food'?D.food[best()]:null,h=$('held'),t=f?'Eat':k?THINGS[k].verb:'Empty',n=f?foodName(f):k?cap(THINGS[k].n)+(k==='stone'||k==='stick'?' × '+D.bag[k]:''):'hands';if(h.dataset.k!==t+n){h.dataset.k=t+n;const c=el('small','',k==='stone'||k==='stick'?D.bag[k]:k==='food'?D.food.length:'');c.hidden=!c.textContent;h.replaceChildren(icon(k||'hand'),c);h.setAttribute('aria-label',t+' '+n+'. Hold for the menu')}
    const st=G.me()?.st||'walk',m=$('mood');if(m.dataset.s!==st){m.dataset.s=st;m.hidden=st==='walk';if(st!=='walk'){m.replaceChildren(icon(st));m.setAttribute('aria-label',st==='sneak'?'Sneaking. Tap to stand up':'Being loud. Tap to calm down')}}$('swap').hidden=HOLD.filter(q=>D.bag[q]).length+(D.food.length?1:0)<2;const b=$('belly');b.firstElementChild.style.transform='scaleX('+D.belly.toFixed(2)+')';b.classList.toggle('low',D.belly<.2);if(D.belly>bellyWas+.01)fedT=D.t+4;bellyWas=D.belly;b.classList.toggle('show',D.belly<.25||D.t<fedT)}
  let bellyWas=1,fedT=0;const takeUp=k=>{if(k&&k!=='food'&&!D.bag[k]||k==='food'&&!D.food.length)return;D.held=k;swing=.4;touch()},holds=()=>[...HOLD.filter(k=>D.bag[k]).map(k=>({k,n:cap(D.bag[k]>1?D.bag[k]+' '+THINGS[k].many:THINGS[k].n)})),...(D.food.length?[{k:'food',n:foodName(D.food[best()])}]:[])];
  function swap(){const L=HOLD.filter(q=>D.bag[q]);if(D.food.length)L.push('food');if(!L.length)return;D.held=L[(L.indexOf(D.held)+1)%L.length];swing=.4;touch()}
  let swOpen=false;
  function panel(){const c=$('bagC');c.replaceChildren();
    c.append(el('p','',Object.keys(SKILLS).map(k=>SKILLS[k].n+' '+level(k,D.skill[k])+' of '+SKILLS[k].steps.length).join(', ')));c.append(el('h3','','You’re carrying'));const have=Object.keys(THINGS).filter(k=>D.bag[k]),l=el('div','chips');for(const k of have)l.append(el('span','',cap(D.bag[k]===1?THINGS[k].n:D.bag[k]+' '+THINGS[k].many)));if(!have.length)l.append(el('span','','Nothing yet'));c.append(l);
    if(D.bag.embers){const r=el('div','row'),b=el('button','','Feed them fibre');r.append(el('span','','Your embers are '+glow()));b.disabled=!D.bag.fibre||D.ember>EMBERS*.85;b.onclick=()=>{D.ember=min(EMBERS,D.ember+FEED);use('fibre')};r.append(b);c.append(r)}if(D.mud>0)c.append(el('p','next',D.mud>.4?'You’re covered in mud. Animals will find you hard to smell.':'Your mud is wearing thin.'));
    if(D.food.length){c.append(el('h3','','Food'));D.food.forEach((p,i)=>{const r=el('div','row'),b=el('button','','Eat');r.append(el('span','',foodName(p)+', '+stateOf(p)));b.onclick=()=>{$('bag').hidden=true;eat(i)};const d=el('button','','Put down');d.onclick=()=>{$('bag').hidden=true;putDown(p)};r.append(b,d);c.append(r)})}
    for(const k of GREENS)if(D.bag[k]){const r=el('div','row'),d=el('button','','Put one down');r.append(el('span','',cap(some(k,D.bag[k]))));d.onclick=()=>{$('bag').hidden=true;putDown({k})};r.append(d);c.append(r)}
    const list=t=>{const L=MAKE.filter(r=>!!r.art===t&&able(r));if(L.length)c.append(el('h3','',t?'Paint':'Make'));for(const r of L){const b=el('button','mk');b.append(el('b','',r.n));b.onclick=()=>make(r);c.append(b)}};
    list(false);list(true);const w=el('details'),s=el('summary','','Colours, and where to find them');w.open=swOpen;w.ontoggle=()=>swOpen=w.open;w.append(s,swatches(k=>left(k)>0,D.skill.art));c.append(w)}
  $('pack').onclick=()=>{if($('bag').hidden){if(doing)return;cancel();panel();$('bag').hidden=false}else $('bag').hidden=true};$('bag').querySelector('.ok').onclick=()=>$('bag').hidden=true;$('swap').onclick=swap;$('held').onclick=strike;
  addEventListener('keydown',e=>{if(PA.isOpen){e.stopImmediatePropagation();if(e.key==='Escape')PA.close();return}if(!G.me()||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),open=!$('bag').hidden;if(k==='escape'&&(open||placing)){e.stopImmediatePropagation();$('bag').hidden=true;cancel();return}if(k==='b'&&!e.repeat){$('pack').click();return}if(open)return;if(k===' '&&$('say').hidden){e.preventDefault();if(!e.repeat)strike()}else if(e.repeat)return;else if(k==='q')swap();else{const i=['e','f','g','h','j'].indexOf(k);if(i>=0)run(i)}},true);

  /* ---------------- your hands ---------------- */
  const HH=new T.Group,arm=new T.Mesh(shape('hand'),handM),arm2=new T.Mesh(shape('hand'),handM),item=new T.Mesh(shape('stick'),handM),item2=new T.Mesh(shape('stone'),handM);arm2.scale.x=-1;HH.add(arm,arm2);arm.add(item);arm2.add(item2);HH.visible=false;G.S.add(HH);const branch=flames();branch.scale.setScalar(.34);branch.position.y=.44*M;branch.visible=false;item.add(branch);for(const o of[arm,arm2,item,item2])o.frustumCulled=false;
  // where the thing sits in the fist: how far along itself it is held, in metres, and a turn
  const GRIP={torch:[[0,.2,0],[-.45,0,.16]],stick:[[0,.22,0],[-.5,0,.12]],spear:[[0,.32,0],[-1.12,0,.05]],bonespear:[[0,.32,0],[-1.12,0,.05]],tuskspear:[[0,.32,0],[-1.12,0,.05]],knife:[[0,.05,0],[-.55,0,0]],axe:[[0,.16,0],[-.35,-1.57,0]],stone:[[0,.045,-.03],[0,0,0]],food:[[0,.05,-.03],[0,.5,0]]};
  function hands(dt,e){const d=doing;let k=D.held,two=false;if(d&&(d.how==='knap'||d.how==='whittle'))two=true;if(d?.how==='cut')k='knife';if(d?.how==='grab'||d?.how==='mud')k='';if(d?.how==='hit'&&D.bag.axe)k='axe';const f=k==='food'?D.food[best()]:null;if(k==='food'&&!f)k='';if(d?.how==='eat')k=k||'food';
    const yell=e.st==='loud'&&!d&&!two;HH.visible=!!(k||d||yell||scoop>0)&&!e.dead;if(!HH.visible)return;G.eye(HH);const g=two?(d.how==='knap'?'stone':D.bag.knife?'knife':'stone'):k;item.visible=!!g;if(g){item.geometry=shape(g==='food'?(f?(isGrub(f)?'grub':isNut(f)?f.from:'food'+f.c):'food0'):g);const q=GRIP[g]||[[0,.05,-.03],[0,.4,.3]];item.rotation.set(...q[1]);item.position.set(...q[0]).applyEuler(item.rotation).multiplyScalar(M);item.scale.setScalar(g==='food'?.5:g==='stone'?.75:1)}branch.visible=g==='torch';if(branch.visible)branch.material.uniforms.on.value=.35+.65*clamp(D.torch/25);
    arm2.visible=two||yell&&swing<=0||scoop>0&&!d;item2.visible=two;if(two)item2.geometry=shape(d.how==='knap'?'flint':'stick'),item2.position.set(0,.05*M,-.03*M),item2.rotation.set(d.how==='knap'?0:-.9,0,d.how==='knap'?0:.9),item2.scale.setScalar(d.how==='knap'?.65:1);
    let x=.23,y=-.25,z=-.52,rx=.12,ry=.12,rz=0;const b=sin(e.step*2*PI)*min(1,e.v*10)*.012;y+=b;x+=b*.5;
    if(swing>0){const s=1-swing,h=sin(s*PI);if(k==='torch'){x-=.3*h*(.5-.5*cos(s*4*PI));y+=.1*h;z-=.16*h;rz+=.6*sin(s*4*PI)*h}else if(k==='spear'||k==='bonespear'||k==='tuskspear'||k==='knife'){z-=.3*h;y+=.06*h;x-=.08*h}else if(k==='stone'||s>=0&&!k){z-=.2*h;y+=.22*h;rx-=.5*h}else{y+=.16*sin(min(1,s*1.6)*PI);z-=.2*h;rx+=.7*sin(min(1,s*2)*PI)*(s<.4?1:.3)-1.3*h*(s>.3?1:0);x-=.12*h}}
    if(d){const p=d.T-d.t,w=sin(p*(d.how==='knap'?9:7));if(d.how==='knap'){x=.09+.05*max(0,w);y=-.13+.06*max(0,w);z=-.36;arm2.position.set(-.07*M,-.17*M,-.37*M);arm2.rotation.set(.3,-.35,0);ry=.4}else if(d.how==='whittle'){x=.06;y=-.13;z=-.4+.07*w;ry=.5;arm2.position.set(-.08*M,-.19*M,-.33*M);arm2.rotation.set(.3,-.45,0)}else if(d.how==='mud'){two=true;arm2.visible=true;item2.visible=false;x=.09+.06*w;y=-.16;z=-.4;ry=.6;arm2.position.set((-.1-.05*w)*M,-.17*M,-.42*M);arm2.rotation.set(.3,-.6,0)}else if(d.how==='cut'){x=.05+.07*w;y=-.3;z=-.5;rx=-.5}else if(d.how==='hit'){const q=(p*1.5)%1,h=sin(q*PI);x=.12-.1*h;y=-.12+.12*sin(min(1,q*2)*PI);z=-.42-.16*h;rx=.6-1.4*q}else if(d.how==='eat'){x=.05;y=-.14+.02*w;z=-.24}else{const h=sin(clamp(p/d.T)*PI);x=.12;y=-.22-.2*h;z=-.45-.2*h;rx=-.5*h}}
    // both arms up and waving, or both hands through the water
    if(yell&&swing<=0){const w=sin(G.TIME.value*7),u=.05*sin(G.TIME.value*11);x=.37+.04*w;y=-.03+u;z=-.66;rx=.95;ry=.1;rz=-.2*w;arm2.position.set((-.37+.04*w)*M,(-.03-u)*M,-.66*M);arm2.rotation.set(.95,-.1,-.2*w)}
    else if(scoop>0&&!d){const h=sin((1-scoop)*PI);if(!k||k==='food'||k==='stone'||k==='knife'||k==='torch'){x=.14;y=-.3+.24*h;z=-.4-.2*h;rx=-.5+1.1*h}arm2.position.set(-.14*M,(-.3+.24*h)*M,(-.4-.2*h)*M);arm2.rotation.set(-.5+1.1*h,-.12,0)}
    x*=G.wide();arm2.position.x*=G.wide();arm.position.set(x*M,y*M,z*M);arm.rotation.set(rx,ry,rz)}

  /* ---------------- called from life.js ---------------- */
  for(const f of D.fires)showFire(f);for(const k of D.baskets)show(k,'basket');for(const w of D.walls)show(w,'wall');for(const p of D.piles)show(p,'pile');for(const g of D.ground)lay(g);for(const o of D.struck)showStruck(o);let scareT=0;
  function step(dt){D.t+=dt;D.damp=clamp(D.damp+(G.rain()>.15?G.rain()*dt/SOAK:-dt/DRY));burn(dt);carry(dt);haunt(dt);storms(dt);chill(dt);if((scareT-=dt)<0){scareT=.4;scare()}for(const p of D.food)age(p,dt);for(const p of D.piles)for(const q of p.food)age(q,dt);for(const f of D.fires)for(const p of f.food)if(!p.c)age(p,dt);for(const k of D.baskets){for(const p of k.food)age(p,dt,.65);if(k.food.length&&hw(k.x,k.z)<0){k.food=[];dirty=1}}raids(dt);lure(dt);GROVE.step(dt);ram(dt);flying(dt);if((saveT+=dt)>6){saveT=0;tread();for(const k in D.taken)if(k.endsWith('n')?!(k.slice(0,-1)in D.taken):D.t-D.taken[k]>3000)delete D.taken[k];if(dirty||G.me())save()}}
  function walk(dt){const e=G.me();if(!e)return;hunger(dt);if(e.dead||!G.me())return;still=e.v<.01?still+dt:0;swing=max(0,swing-dt*2.1);cool-=dt;scoop=max(0,scoop-dt*2.1);if(jab&&(jab.t-=dt)<=0)land(e);if(gotT>0&&(gotT-=dt)<=0)$('got').style.opacity=0;const c=floor(e.x/CELL)+','+floor(e.z/CELL);if(c!==cell)scatter(e.x,e.z);EYE.value.set(e.x,e.y,e.z);
    if(doing){const d=doing;d.t-=dt;d.n-=dt;if(d.n<0&&d.how!=='grab'){d.n=d.how==='hit'?.66:d.how==='knap'?.7:d.how==='eat'?.8:.45;snd({hit:'knock',knap:'knap',whittle:'whittle',cut:'tear',eat:'munch',mud:'dig'}[d.how],1,2)}if(e.v>.03&&d.T>.5||e.red>.9){doing=null;got(d.txt?'You stopped':'')}else if(d.t<=0){doing=null;d.done()}}
    const pr=$('prog');pr.hidden=!doing||doing.T<1;if(!pr.hidden){pr.firstElementChild.style.transform='scaleX('+clamp(1-doing.t/doing.T).toFixed(3)+')';pr.lastElementChild.textContent=doing.txt}
    if(PA.isOpen){if(e.red>.9)PA.close();buttons([])}else if(placing){ghost(e);buttons([{n:placing.ok?'Put it here':'It won’t stand here',f:put,off:!placing.ok},{n:'Never mind',f:cancel}])}else if(doing)buttons([]);else if((findT-=dt)<0){findT=.12;const o=find(e);offer([...(o?options(o):[]),...growing(e),...(G.extra?.(act)||[]),...ideas(e)])}hud();hands(dt,e)}
  function enter(){for(const i of['acts','kit','belly','got'])$(i).hidden=false;glint.visible=true;cell='';sig='-';ill=illIn=0;cool=.3;doing=null;hud()}
  function leave(){PA.close();G.shut?.();$('more').hidden=true;for(const i of['acts','kit','belly','got','bag','prog'])$(i).hidden=true;glint.visible=HH.visible=false;$('got').style.opacity=0;doing=null;cancel();save()}
  // what you had on you stays where you fell. The camp is still there
  function died(e){G.shut?.();buttons([]);delete D.bag.embers;delete D.bag.torch;D.ember=D.torch=D.mud=0;if(Object.values(D.bag).some(v=>v)||D.food.length){let x=e.x,z=e.z;if(hw(x,z)<.001){let bd=9;for(let i=0;i<200;i++){const a=rnd(0,6.3),r=rnd(0,.7),X=e.x+cos(a)*r,Z=e.z+sin(a)*r;if(r<bd&&G.inside(X,Z,2.95)&&hw(X,Z)>.006){bd=r;x=X;z=Z}}}const p={x,z,a:random()*6,bag:{...D.bag},food:D.food};D.piles.push(p);show(p,'pile');if(D.piles.length>(G.friends()?12:3))hide(D.piles.shift())}D.bag={};D.food=[];D.held='';D.belly=.7;save()}
  /* ---------------- shared with friends ----------------
     Everything standing or lying about in the world is the same for everyone: camps, food put down, paintings, what has been picked up.
     Rather than report each thing as it happens, this looks over the lists a few times a second and passes on what has changed. What you carry stays yours */
  const LISTS={fires:()=>D.fires,baskets:()=>D.baskets,walls:()=>D.walls,piles:()=>D.piles,ground:()=>D.ground,struck:()=>D.struck,extra:()=>D.extra,art:()=>art,grove:()=>D.grove,soil:()=>D.soil},SHOW={grove:GROVE.draw,soil:()=>{},fires:showFire,baskets:o=>show(o,'basket'),walls:o=>show(o,'wall'),piles:o=>show(o,'pile'),ground:lay,struck:showStruck,extra:()=>{cell=''},art:hang};
  // what goes with each kind of thing besides its place, and which of them hold food
  const KEEPS={fires:['a','fuel','laid'],baskets:['a'],walls:['a','hp'],piles:['a'],ground:['a','lie'],struck:['a','left'],extra:['a','s'],art:['gx','gz','y'],grove:['a','g','v'],soil:['n']},HAS={fires:1,baskets:1,piles:1,ground:1};
  const known=new Map,took=new Map;let ready=false;const newId=()=>random().toString(36).slice(2,10).padEnd(8,'0'),r4=v=>+v.toFixed(4),counts=k=>k.endsWith('n');
  // what has to differ before it is worth telling anyone. Fires burn down on every phone by themselves
  const sigOf=(k,o)=>k==='grove'?floor(o.g*8)+'.'+(o.v||0):k==='soil'?String(Math.ceil(o.n*5)):k==='fires'?[o.laid?1:0,o.fuel>0?1:0,o.food.map(p=>p.from+p.c)].join():k==='walls'?String(Math.ceil(o.hp*3)):k==='art'?o.L.length+':'+o.L.reduce((s,l)=>s+l.p.length,0):o.food?o.food.map(p=>(p.from||p.k)+p.c).join():'';
  const pack=(k,o)=>{const m={k,id:o.id,x:r4(o.x),z:r4(o.z),v:{}};for(const q of KEEPS[k])if(typeof o[q]==='number')m.v[q]=r4(o[q]);if(HAS[k])m.food=o.food.map(p=>p.from?{from:p.from,diet:p.diet,f:r4(p.f),c:p.c,...(p.k?{k:r4(p.k)}:{})}:{k:p.k});if(k==='piles'){m.bag=o.bag;m.by=o.by||G.myName()}if(k==='extra'||k==='grove')m.of=o.k;if(k==='art')m.L=o.L;return m};
  const takenNow=()=>{const T={};for(const k in D.taken){took.set(k,D.taken[k]);T[k]=counts(k)?D.taken[k]:r4(D.t-D.taken[k])}return T};
  const bury=id=>{D.gone.push(id);if(D.gone.length>300)D.gone.shift()};
  function changes(){if(!ready)return[];const out=[],here=new Set;for(const k in LISTS)for(const o of LISTS[k]()){o.id??=newId();here.add(o.id);const s=sigOf(k,o),q=known.get(o.id);if(q&&q.s===s&&!(k==='fires'&&o.fuel>q.fuel+3)){q.fuel=o.fuel;continue}known.set(o.id,{s,fuel:o.fuel});out.push(pack(k,o))}
    for(const id of[...known.keys()])if(!here.has(id)){known.delete(id);bury(id);out.push({gone:id})}
    const T={};let n=0;for(const k in D.taken)if(took.get(k)!==D.taken[k]){took.set(k,D.taken[k]);T[k]=counts(k)?D.taken[k]:r4(D.t-D.taken[k]);n++}for(const k of took.keys())if(!(k in D.taken))took.delete(k);if(n)out.push({took:T});return out}
  // the whole of it, for someone who has just come in
  function all(){const L=[];for(const k in LISTS)for(const o of LISTS[k]()){o.id??=newId();known.set(o.id,{s:sigOf(k,o),fuel:o.fuel});L.push(pack(k,o))}return[{took:takenNow()},{old:D.gone},...L]}
  const num=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,str=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n,foodOk=p=>p&&typeof p==='object'&&(p.from===undefined?GREENS.includes(p.k):str(p.from,40)&&num(p.f,0,1)&&[0,1,2].includes(p.c));
  const strokesOk=L=>Array.isArray(L)&&L.length>0&&L.length<3000&&L.every(l=>l&&typeof l==='object'&&Object.hasOwn(DAB,l.t)&&(l.t==='thumb'||Object.hasOwn(PAINTS,l.c))&&num(l.s,-1e12,1e12)&&Array.isArray(l.p)&&l.p.length>1&&l.p.length%2===0&&l.p.every(v=>num(v,-100,1100)))&&L.reduce((s,l)=>s+l.p.length,0)<20000;
  function lose(id){for(const k in LISTS){const L=LISTS[k](),i=L.findIndex(o=>o.id===id);if(i<0)continue;const o=L[i];L.splice(i,1);if(k==='art'){unhang(o);keepArt()}else if(k==='grove')GROVE.gone(o);else hide(o);if(k==='walls')G.blocked();if(k==='extra')cell=''}known.delete(id);dirty=1;findT=0}
  // word from a friend's phone. Nothing in it is taken on trust: only things this game knows, in places that exist
  function apply(m){if(!m||typeof m!=='object')return;
    if(m.took&&typeof m.took==='object'){let i=0;for(const k in m.took){if(++i>4000)break;const v=m.took[k];if(!/^[\w,.-]{1,24}$/.test(k)||k in{}||!num(v,-10,1e6))continue;D.taken[k]=counts(k)?v:D.t-v;took.set(k,D.taken[k])}cell='';return}
    if(Array.isArray(m.old)){for(const id of m.old.slice(0,300))if(str(id,12)&&!D.gone.includes(id)){bury(id);lose(id)}return}if(str(m.gone,12)){bury(m.gone);lose(m.gone);return}
    const k=m.k;if(typeof k!=='string'||!Object.hasOwn(LISTS,k)||!str(m.id,12)||!num(m.x,-120,120)||!num(m.z,-120,120)||D.gone.includes(m.id))return;const L=LISTS[k](),o=L.find(o=>o.id===m.id),d={id:m.id,x:m.x,z:m.z};for(const q of KEEPS[k])if(num(m.v?.[q],-1e5,1e5))d[q]=m.v[q];
    if(k==='extra'){if(!BLOCKK.includes(m.of))return;d.k=m.of}if(k==='grove'){if(typeof m.of!=='string'||!Object.hasOwn(SEEDS,m.of)||!num(d.a,0,7))return;d.k=m.of;d.g=clamp(d.g||0)}if(k==='soil')d.n=clamp(d.n||0,0,1.3);
    if(k==='piles'){d.by=str(m.by,20)&&m.by!==G.myName()?m.by:'';d.bag={};for(const q in m.bag||{})if(Object.hasOwn(THINGS,q)&&num(m.bag[q],0,999))d.bag[q]=m.bag[q]}
    if(HAS[k]){if(!Array.isArray(m.food)||m.food.length>BASKETCAP||!m.food.every(foodOk)||k==='ground'&&m.food.length!==1)return;d.food=m.food.map(p=>p.from?{from:p.from,diet:str(p.diet,12)?p.diet:'any',f:p.f,c:p.c,...(num(p.k,0,1e5)?{k:p.k}:{})}:{k:p.k})}
    if(k==='fires')d.fuel=clamp(d.fuel||0,0,300);if(k==='walls')d.hp=clamp(d.hp??3,0,3);if(k==='struck')d.left=clamp(d.left||0,0,LIGHTNING.smoulder);if(k==='art'){if(!num(d.gx,-1,1)||!num(d.gz,-1,1)||!num(d.y,-1,2)||!strokesOk(m.L))return;d.L=m.L}
    if(o){Object.assign(o,d);if(k==='fires')dress(o);if(k==='art')hang(o);if(k==='grove')GROVE.draw(o)}else{if(L.length>=(k==='extra'?120:k==='grove'||k==='soil'?240:80))return;L.push(d);SHOW[k](d);if(k==='walls')G.blocked()}
    known.set(d.id,{s:sigOf(k,o||d),fuel:d.fuel});if(k==='art')keepArt();dirty=1;findT=0}
  // on: this phone sees the world as the others do, so from here it reports what changes
  function begin(on){ready=on;if(!on){known.clear();took.clear()}}
  // take a share of its full hit points off an animal that has had a fall. True if that killed it
  function harm(b,share){const full=tuf(b).hp*max(.15,(b.grow||1)**1.8);b.hpl=min(b.hpl??full,full)-full*share;G.splash(b.x,b.y+b.size*.15,b.z,.3,10);if(b.hpl>0)return false;b.hpl=null;b.mine=b.trail=b.met=null;b.hush=0;G.call(b,'distress',.6);b.kill({id:'fall'});return true}
  GROVE.stock();
  return{GROVE,able,takeUp,holds,pick,changes,all,apply,begin,HOLDS:['',...HOLD,'food'],prop:k=>{const o=new T.Mesh(shape(k==='food'?'food0':k),mat);if(k==='torch'){const f=flames();f.scale.setScalar(.34);f.position.y=.44*M;o.add(f)}return o},step,walk,enter,leave,died,shuns,harm,splash,putDown,lure,skill:k=>level(k,D.skill[k]),hold:strike,posts:()=>[...D.walls.flatMap(posts),...GROVE.posts()],busy:()=>!!doing||!!placing,
    // how your state changes the way you walk, heal and smell
    pace:()=>(ill>0?.72:1)*(D.belly<.12?.85:1)*(1-CHILL.pace*cold),bold:()=>{const e=G.me();return e&&G.night()>.55&&!warm(e)?CHILL.bold:1},heal:()=>D.belly<=0?0:(1-CHILL.heal*cold)*(ill>0?.15:1)*(D.belly<.2?.4:1),smell:()=>(1+D.food.reduce((s,p)=>s+(p.f<=0?.7:p.c||isGrub(p)?.05:.3),0))*masked(max(0,D.mud)),
    home:()=>D.fires.at(-1)||D.baskets.at(-1)||null,places:()=>[...D.fires,...D.piles],yards,known:()=>yards.filter((y,i)=>D.yards[i]),get told(){return D.told},logs:()=>plants,lying(){const L=[];const ci=floor(G.OFF.x/CELL),cj=floor(G.OFF.z/CELL);for(let i=-18;i<=18;i++)for(let j=-18;j<=18;j++){const o=looseAt(ci+i,cj+j,here);if(o)L.push([o.k,o.x,o.z])}return L},practise,left,art,face,easel:PA,sources,strike:lightning,get clock(){return clock},set clock(v){clock=v},get struck(){return D.struck},get cold(){return cold},rub,tend,lost:()=>D.piles.length>0,
    // for looking inside from the console and from tests
    get data(){return D},wave,reset(){for(const o of[...live.keys()])hide(o);GROVE.clear();D=fresh();cell='';G.blocked();for(const a of art)unhang(a);art.length=0;keepArt();save()},give,make,put,run,swap,eat,find,options,hit,brave,heat,panel,set ill(v){ill=v},get ill(){return ill},get doing(){return doing},get placing(){return placing},get near(){return near},get acts(){return acts},takeFood}}
