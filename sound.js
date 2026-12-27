// Every voice in the world, made from scratch in the browser and placed where the animal is.
// Nobody knows what these animals sounded like. Croc relatives get closed-mouth booms and hisses, as living crocs make;
// dinosaurs get the same kind of low boom; elephants, horses and people are modelled on living ones.
let ac=null,out,dry,far,lp,on=false,noise,live=0;const last=new Map;
const rnd=(a,b)=>a+Math.random()*(b-a);
export const soundOn=()=>on;
export async function toggleSound(want=!on){if(want&&!ac){ac=new (window.AudioContext||window.webkitAudioContext)();
    out=ac.createGain();out.gain.value=3.2;const sq=ac.createDynamicsCompressor(),lim=ac.createDynamicsCompressor();sq.threshold.value=-16;sq.ratio.value=5;lim.threshold.value=-5;lim.ratio.value=20;lim.knee.value=0;lim.attack.value=.001;const master=ac.createGain();master.gain.value=.6;out.connect(sq).connect(lim).connect(master).connect(ac.destination);dry=ac.createGain();dry.connect(out);
    // a valley to echo round in
    far=ac.createConvolver();const n=ac.sampleRate*3.2|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate,k=.06+.3*Math.exp(-t*2);y+=k*((Math.random()*2-1)-y);d[i]=y*Math.exp(-t*1.7)*(1+(Math.abs(t-.31-c*.05)<.03?2.2:0)+(Math.abs(t-.74+c*.04)<.04?1.4:0))}}far.buffer=b;const w=ac.createGain();w.gain.value=.8;far.connect(w).connect(out);
    const m=ac.sampleRate*2;noise=ac.createBuffer(1,m,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<m;i++)d[i]=Math.random()*2-1;beds()}
  on=want;if(ac)await(on?ac.resume():ac.suspend());return on}
const nz=(t,dur)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.start(t,Math.random()*1.5);s.stop(t+dur);return s};
// one voice: pitch path, roughness, breath and a throat shape
function voice(dst,o){const t=ac.currentTime+(o.at||0)+.01,D=o.dur,g=ac.createGain(),P=o.pitch,osc=ac.createOscillator(),o2=ac.createOscillator();osc.type=o.wave||'sawtooth';o2.type='triangle';for(const[q,k]of[[osc,1],[o2,.5]]){q.frequency.setValueAtTime(P[0]*k,t);P.forEach((p,i)=>i&&q.frequency.linearRampToValueAtTime(p*k,t+D*i/(P.length-1)));q.start(t);q.stop(t+D+.05)}
  const v=ac.createOscillator(),vg=ac.createGain();v.frequency.value=o.vib||6;vg.gain.value=P[0]*(o.vibd??.02);v.connect(vg);vg.connect(osc.frequency);v.start(t);v.stop(t+D+.05);
  const am=ac.createGain();am.gain.value=1;if(o.rough){const r=ac.createOscillator(),rg=ac.createGain();r.type='triangle';r.frequency.value=o.rate||26;rg.gain.value=o.rough;r.connect(rg);rg.connect(am.gain);r.start(t);r.stop(t+D+.05)}
  const mix=ac.createGain();osc.connect(mix);const g2=ac.createGain();g2.gain.value=o.sub??.6;o2.connect(g2).connect(mix);if(o.air){const a=nz(t,D+.05),ag=ac.createGain();ag.gain.value=o.air;a.connect(ag).connect(mix)}
  mix.connect(am);for(const[f,q,l]of o.throat){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const bg=ac.createGain();bg.gain.value=l;am.connect(b).connect(bg).connect(g)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol,t+D*(o.up||.18));g.gain.setValueAtTime(o.vol,t+D*(o.hold||.55));g.gain.exponentialRampToValueAtTime(.0008,t+D);g.connect(dst);return(o.at||0)+D}
const hiss=(dst,o)=>{const t=ac.currentTime+(o.at||0)+.01,s=nz(t,o.dur+.05),f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.frequency.setValueAtTime(o.f[0],t);f.frequency.linearRampToValueAtTime(o.f[1],t+o.dur);f.Q.value=o.q||1;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol,t+o.dur*.15);g.gain.exponentialRampToValueAtTime(.0008,t+o.dur);s.connect(f).connect(g).connect(dst);return(o.at||0)+o.dur};
// m: real length in metres sets the pitch; s: this animal's own voice, steady for life
function sing(dst,type,m,s){const f=Math.min(1500,Math.max(46,215/Math.pow(m,.82)))*s,T=k=>[[f*2.1*k,3,1],[f*4.3*k,4,.8],[f*8*k,5,.4],...(f<200?[[380,.9,.9],[820,1.1,.6]]:[])];let e=0;
  switch(type){
  case'roar':e=voice(dst,{dur:rnd(1.6,2.3),pitch:[f*.8,f*1.35,f*1.1,f*.62],rough:.55,rate:rnd(22,34),air:.35,throat:T(1),vol:.95});e=Math.max(e,hiss(dst,{at:e-.5,dur:.9,f:[900,300],vol:.16}));break;
  case'bellow':e=voice(dst,{dur:rnd(1.8,3),pitch:[f*.7,f,f*.96,f*.6],rough:.2,rate:14,air:.12,throat:T(.8),sub:1,vol:1,up:.3});break;
  case'contact':e=voice(dst,{dur:rnd(.5,.9),pitch:[f,f*1.12,f*.9],rough:.25,rate:18,throat:T(.9),vol:.5});break;
  case'alarm':{const n=2+(Math.random()*3|0);for(let i=0;i<n;i++)e=voice(dst,{at:i*rnd(.24,.32),dur:.24,pitch:[f*1.7,f*2.5,f*1.5],rough:.3,rate:48,air:.2,throat:T(1.8),vol:.8,up:.08});break}
  case'distress':e=voice(dst,{dur:rnd(1,1.7),pitch:[f*2,f*3.1,f*2.6,f*2.9,f*1.5],rough:.6,rate:58,vib:9,vibd:.09,air:.3,throat:T(2),vol:.95,up:.05});break;
  case'display':for(let i=0;i<3;i++)e=voice(dst,{at:i*.55,dur:.48,pitch:[f*.75,f*(.95+i*.1),f*.7],rough:.4,rate:20,throat:T(.8),sub:1,vol:.75});break;
  case'chirp':{const n=1+(Math.random()*4|0),h=Math.max(620,f*3);for(let i=0;i<n;i++)e=voice(dst,{at:i*rnd(.1,.17),dur:.1,pitch:[h,h*1.5,h*1.1],vib:30,vibd:.04,sub:.1,throat:[[h*1.2,2,1],[h*2.4,4,.4]],vol:.9,up:.1});break}
  case'trumpet':e=voice(dst,{dur:rnd(1.1,1.7),pitch:[260*s,540*s,610*s,520*s,300*s],rough:.35,rate:44,vib:7,vibd:.05,air:.25,throat:[[700,2,1],[1500,3,.9],[2900,4,.5]],vol:1.5,up:.08});break;
  case'snort':e=hiss(dst,{dur:.38,f:[700,240],q:.8,vol:1.6});if(Math.random()<.35)e=voice(dst,{at:.45,dur:1.1,pitch:[900*s,760*s,640*s,420*s],rough:.5,rate:17,vib:11,vibd:.07,air:.15,throat:[[900,2,1],[1900,3,.7]],vol:.55,up:.06});break;
  case'shout':{const p=rnd(125,165)*s,n=1+(Math.random()*2|0);for(let i=0;i<n;i++)e=voice(dst,{at:i*.42,dur:rnd(.28,.45),pitch:[p,p*1.6,p*1.15],rough:.12,rate:60,air:.1,throat:[[rnd(550,760),5,1],[rnd(1050,1500),7,.7],[2500,8,.3]],vol:1.7,up:.1});break}}
  return e}
// where the listener is, in the same space as everything drawn
const L={x:0,y:0,z:0,k:1};
export function listen(m,k){if(!on||!ac)return;const e=m.elements,l=ac.listener,t=ac.currentTime;L.x=e[12];L.y=e[13];L.z=e[14];L.k=k;const S=(p,v)=>p.setTargetAtTime(v,t,.04);
  if(l.positionX){S(l.positionX,e[12]/k);S(l.positionY,e[13]/k);S(l.positionZ,e[14]/k);S(l.forwardX,-e[8]);S(l.forwardY,-e[9]);S(l.forwardZ,-e[10]);S(l.upX,e[4]);S(l.upY,e[5]);S(l.upZ,e[6])}else{l.setPosition(e[12]/k,e[13]/k,e[14]/k);l.setOrientation(-e[8],-e[9],-e[10],e[4],e[5],e[6])}
  for(const[b,p]of moving)place(p,p.get())}
const moving=new Map;
function place(p,w){const x=w.x/L.k,y=w.y/L.k,z=w.z/L.k,t=ac.currentTime,d=Math.hypot(x-L.x/L.k,y-L.y/L.k,z-L.z/L.k);if(p.pan.positionX){p.pan.positionX.setTargetAtTime(x,t,.05);p.pan.positionY.setTargetAtTime(y,t,.05);p.pan.positionZ.setTargetAtTime(z,t,.05)}else p.pan.setPosition(x,y,z);
  // far off means duller, quieter and more echo than voice
  p.lp.frequency.setTargetAtTime(Math.max(420,9000*Math.exp(-d*.75)),t,.08);p.wet.gain.setTargetAtTime(Math.min(.85,.08+d*.17),t,.08)}
// get() gives the caller's place in world space right now, so a voice moves with its owner
export function cry(id,type,loud,metres,get){if(!on||!ac||ac.state!=='running'||live>13)return;const now=ac.currentTime;if(now-(last.get(id)||-9)<.5)return;last.set(id,now);if(last.size>400)last.clear();
  const pan=ac.createPanner();pan.panningModel=live>6?'equalpower':'HRTF';pan.distanceModel='inverse';pan.refDistance=.55;pan.rolloffFactor=1.15;pan.maxDistance=12;const g=ac.createGain(),f=ac.createBiquadFilter(),wet=ac.createGain();f.type='lowpass';g.gain.value=loud*.9;g.connect(f);f.connect(pan).connect(dry);const wp=ac.createGain();f.connect(wet).connect(wp).connect(far);
  const p={pan,lp:f,wet,get},key={};place(p,get());moving.set(key,p);live++;let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;const e=sing(g,type,metres,.86+((h>>>0)%1000)/1000*.28);setTimeout(()=>{live--;moving.delete(key);g.disconnect();f.disconnect();pan.disconnect();wet.disconnect();wp.disconnect()},(e+.4)*1000)}
// quiet background: air in the trees, water, insects at night. mood is set by the engine
let bed=null,spots=[];function beds(){const mk=(f,q,type,rate,dep,to=out)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.playbackRate.value=rate;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=0;const a=ac.createGain();a.gain.value=1;const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=dep[0];lg.gain.value=dep[1];l.connect(lg).connect(a.gain);l.start();s.connect(b).connect(a).connect(g).connect(to);s.start(0,Math.random()*1.5);return g};
  const pan=()=>{const p=ac.createPanner();p.panningModel='HRTF';p.distanceModel='exponential';p.refDistance=.35;p.rolloffFactor=1.05;p.connect(out);return p};
  // each clump of trees and each stretch of water has its own place on the table and its own sound
  const spot=(kind,f,rate,dep)=>{const p=pan(),q={kind,pan:p,at:null,k:Math.random()*20};q.g=mk(f,kind==='water'?.7:.6,'bandpass',rate,dep,p);if(kind==='trees')q.bugs=mk(4300+Math.random()*900-450,16,'bandpass',1,[12+Math.random()*3,.9],p);return q};
  spots=[spot('trees',900,.55,[.11,.3]),spot('trees',1250,.6,[.083,.3]),spot('trees',700,.5,[.137,.3]),spot('water',1300,.8,[.9,.2]),spot('water',1050,.75,[.7,.25])];
  bed={wind:mk(330,.5,'bandpass',.45,[.07,.55]),rain:mk(3000,.35,'bandpass',1,[.23,.15])}}
// find(kind, others) gives a new place, still(kind, place) says if the old one will do, world(place) puts it in the drawn world
export function mood({wind=0,bugs=0,rain=0,gust=0,find,still}){if(!on||!bed)return;const t=ac.currentTime;bed.wind.gain.setTargetAtTime(wind*.13*Math.max(0,Math.sin(t*.23)*Math.sin(t*.091+1)+.12),t,1.5);bed.rain.gain.setTargetAtTime(rain*.09,t,1.5);
  for(const q of spots){if(q.at&&!still(q.kind,q.at)){q.at=null;q.g.gain.setTargetAtTime(0,t,.15);q.bugs?.gain.setTargetAtTime(0,t,.15);continue}if(!q.at){q.at=find(q.kind,spots.filter(o=>o!==q&&o.at&&o.kind===q.kind).map(o=>o.at));if(!q.at)continue}
    // leaves are quiet most of the time and stir when a breath of wind gets to that clump
    const br=Math.max(0,Math.sin(t*.31+q.k)*Math.sin(t*.117+q.k*2.3)-.25)*1.35+gust;q.g.gain.setTargetAtTime(q.kind==='water'?.2:.5*Math.min(1,br),t,q.kind==='water'?.8:1.1);q.bugs?.gain.setTargetAtTime(bugs*.07,t,2)}}
export function anchorBeds(world){if(!on||!bed)return;const t=ac.currentTime;for(const q of spots)if(q.at){const w=world(q.at),p=q.pan;if(p.positionX){p.positionX.setTargetAtTime(w.x/L.k,t,.05);p.positionY.setTargetAtTime(w.y/L.k,t,.05);p.positionZ.setTargetAtTime(w.z/L.k,t,.05)}else p.setPosition(w.x/L.k,w.y/L.k,w.z/L.k)}}
// one-off small sounds: feet, feeding, drinking, digging, insects. m is the animal's length in metres
let small=0;export function foley(type,m,vol,get){if(!on||!ac||ac.state!=='running'||small>12)return;const p=ac.createPanner(),g=ac.createGain(),w=get(),x=w.x/L.k,y=w.y/L.k,z=w.z/L.k;p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=.5;p.rolloffFactor=1.2;if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z);g.gain.value=vol;g.connect(p).connect(dry);small++;
  const big=Math.min(1,m/7);let e=.4;
  const thump=(f,d,v)=>{const t=ac.currentTime+.01,o=ac.createOscillator(),q=ac.createGain();o.frequency.setValueAtTime(f*1.8,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.008);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(g);o.start(t);o.stop(t+d+.02)};
  switch(type){
  case'thud':thump(120-70*big,.12+.16*big,1.1);hiss(g,{dur:.09,f:[1400,500],q:.6,vol:.5});break;
  case'step':hiss(g,{dur:.08,f:[1100,500],q:.7,vol:.8});break;
  case'snow':for(let i=0;i<3;i++)e=hiss(g,{at:i*.035,dur:.07,f:[rnd(1500,2600),900],q:1.6,vol:.7});if(m>3)thump(60,.2,.6);break;
  case'splash':e=hiss(g,{dur:.3,f:[1900,600],q:.7,vol:1.1});hiss(g,{at:.09,dur:.22,f:[3200,1500],q:1.2,vol:.5});break;
  case'munch':for(let i=0;i<3;i++)e=hiss(g,{at:i*rnd(.24,.34),dur:.11,f:[rnd(1500,2700)-900*big,800],q:1.8,vol:1});break;
  case'tear':e=hiss(g,{dur:.32,f:[700,2100],q:1.5,vol:1.2});hiss(g,{at:.34,dur:.12,f:[1700,500],q:2,vol:1});break;
  case'lap':for(let i=0;i<4;i++)e=hiss(g,{at:i*.19,dur:.07,f:[900,1900],q:3,vol:1});break;
  case'dig':for(let i=0;i<3;i++)e=hiss(g,{at:i*.2,dur:.14,f:[1000,420],q:.9,vol:1});break;
  case'sniff':for(let i=0;i<2;i++)e=hiss(g,{at:i*.17,dur:.1,f:[2300,3100],q:1.2,vol:.45});break;
  case'cricket':{const f=rnd(3100,5200),n=4+(Math.random()*9|0),r=rnd(.045,.075);const t=ac.currentTime+.01,o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f;q.gain.setValueAtTime(0,t);for(let i=0;i<n;i++){q.gain.setValueAtTime(0,t+i*r);q.gain.linearRampToValueAtTime(.3,t+i*r+r*.25);q.gain.linearRampToValueAtTime(0,t+i*r+r*.7)}o.connect(q).connect(g);o.start(t);o.stop(t+n*r+.02);e=n*r}}
  setTimeout(()=>{small--;g.disconnect();p.disconnect()},(e||.5)*1000+500)}
