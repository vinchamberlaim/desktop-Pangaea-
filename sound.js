// Every voice in the world, made from scratch in the browser and placed where the animal is.
// Nobody knows what these animals sounded like. Croc relatives get closed-mouth booms and hisses, as living crocs make;
// dinosaurs get the same kind of low boom; elephants, horses and people are modelled on living ones.
// on from the start unless it was turned off last time. Browsers only let a page make noise after a tap or a key, so the first of those starts it
let ac=null,out,dry,far,lp,on=(()=>{try{return localStorage.getItem('sound')!=='0'}catch{return true}})(),noise,live=0;const last=new Map;
const rnd=(a,b)=>a+Math.random()*(b-a);
export const soundOn=()=>on;
export function toggleSound(want=!on){on=want;if(on)wake();else ac?.suspend().catch(()=>{});return on}
// the same, and remembered for next time
export function keepSound(want=!on){try{localStorage.setItem('sound',want?1:0)}catch{}return toggleSound(want)}
// A phone call or another app can take the sound away, and phones don't always give it back. So it's asked for again on coming back to the page
// and on every tap. Never waited for: in the middle of a call the answer may not come until the call ends
let renewed=0,checking=0;
function wake(){if(!on||document.hidden)return;if(!ac||ac.state==='closed')start();if(!bank&&!loading)loadBank();if(ac.state!=='running')ac.resume().catch(()=>{});
  // some phones say it's running when nothing is coming out, and the clock in it has stopped. Then only a new one helps
  if(!checking){const a=ac,t=a.currentTime;checking=setTimeout(()=>{checking=0;if(on&&!document.hidden&&a===ac&&a.state==='running'&&a.currentTime===t&&performance.now()-renewed>1e4){renewed=performance.now();a.onstatechange=null;a.close().catch(()=>{});start();ac.resume().catch(()=>{})}},900)}}
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)ac?.suspend().catch(()=>{});else wake()});addEventListener('pageshow',()=>{if(ac)wake()});
function start(){last.clear();moving.clear();ac=new (window.AudioContext||window.webkitAudioContext)();ac.onstatechange=()=>{if(ac.state!=='running'&&ac.state!=='closed'&&on&&!document.hidden)ac.resume().catch(()=>{})};
    out=ac.createGain();out.gain.value=3.2;const sq=ac.createDynamicsCompressor(),lim=ac.createDynamicsCompressor();sq.threshold.value=-16;sq.ratio.value=5;lim.threshold.value=-5;lim.ratio.value=20;lim.knee.value=0;lim.attack.value=.001;const master=ac.createGain();master.gain.value=.6;out.connect(sq).connect(lim).connect(master).connect(ac.destination);dry=ac.createGain();dry.connect(out);
    // a valley to echo round in
    far=ac.createConvolver();const n=ac.sampleRate*3.2|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate,k=.06+.3*Math.exp(-t*2);y+=k*((Math.random()*2-1)-y);d[i]=y*Math.exp(-t*1.7)*(1+(Math.abs(t-.31-c*.05)<.03?2.2:0)+(Math.abs(t-.74+c*.04)<.04?1.4:0))}}far.buffer=b;const w=ac.createGain();w.gain.value=.8;far.connect(w).connect(out);
    const m=ac.sampleRate*2;noise=ac.createBuffer(1,m,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<m;i++)d[i]=Math.random()*2-1;beds()}
const nz=(t,dur)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.start(t,Math.random()*1.5);s.stop(t+dur);return s};
// one voice: pitch path, roughness, breath and a throat shape
function voice(dst,o){const t=ac.currentTime+(o.at||0)+.01,D=o.dur,g=ac.createGain(),P=o.pitch,osc=ac.createOscillator(),o2=ac.createOscillator();osc.type=o.wave||'sawtooth';o2.type='triangle';for(const[q,k]of[[osc,1],[o2,.5]]){q.frequency.setValueAtTime(P[0]*k,t);P.forEach((p,i)=>i&&q.frequency.linearRampToValueAtTime(p*k,t+D*i/(P.length-1)));q.start(t);q.stop(t+D+.05)}
  const v=ac.createOscillator(),vg=ac.createGain();v.frequency.value=o.vib||6;vg.gain.value=P[0]*(o.vibd??.02);v.connect(vg);vg.connect(osc.frequency);v.start(t);v.stop(t+D+.05);
  const am=ac.createGain();am.gain.value=1;if(o.rough){const r=ac.createOscillator(),rg=ac.createGain();r.type='triangle';r.frequency.value=o.rate||26;rg.gain.value=o.rough;r.connect(rg);rg.connect(am.gain);r.start(t);r.stop(t+D+.05)}
  const mix=ac.createGain();osc.connect(mix);const g2=ac.createGain();g2.gain.value=o.sub??.6;o2.connect(g2).connect(mix);if(o.air){const a=nz(t,D+.05),ag=ac.createGain();ag.gain.value=o.air;a.connect(ag).connect(mix)}
  mix.connect(am);for(const[f,q,l]of o.throat){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const bg=ac.createGain();bg.gain.value=l;am.connect(b).connect(bg).connect(g)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol,t+D*(o.up||.18));g.gain.setValueAtTime(o.vol,t+D*(o.hold||.55));g.gain.exponentialRampToValueAtTime(.0008,t+D);g.connect(dst);return(o.at||0)+D}
const hiss=(dst,o)=>{const t=ac.currentTime+(o.at||0)+.01,s=nz(t,o.dur+.05),f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.frequency.setValueAtTime(o.f[0],t);f.frequency.linearRampToValueAtTime(o.f[1],t+o.dur);f.Q.value=o.q||1;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol,t+o.dur*.15);g.gain.exponentialRampToValueAtTime(.0008,t+o.dur);s.connect(f).connect(g).connect(dst);return(o.at||0)+o.dur};
// real animals underneath the big voices: cattle, pigs, crows, dogs and snoring, slowed to the size of the caller and layered
let bank=null,loading=false;const CUT={"moo":[[0.1,1.74],[1.96,1.16],[3.24,2.03],[5.39,1.95],[7.46,1.34],[8.92,1.22]],"growl":[[10.26,2.08],[12.46,0.78],[13.36,1.27],[14.75,1.27]],"grunt":[[16.14,0.32],[16.58,0.3],[17.0,0.3],[17.42,0.3]],"squeal":[[17.84,1.06],[19.02,1.73],[20.87,1.4],[22.39,0.52]],"rattle":[[23.03,1.6],[24.75,1.14],[26.01,1.45]],"croak":[[27.58,0.63],[28.33,0.83],[29.28,0.42],[29.82,0.47]],"bark":[[30.41,0.27],[30.8,0.35]]},used={};
async function loadBank(){loading=true;try{const r=await fetch('voices.mp3?v=1824300000');if(r.ok)bank=await ac.decodeAudioData(await r.arrayBuffer())}catch{}loading=false}
function smp(dst,kind,rate,vol,at=0,bend=[1,1,.9],cut=9000){const L=CUT[kind];let i=Math.random()*L.length|0;if(i===used[kind])i=(i+1)%L.length;used[kind]=i;const[o,d]=L[i],D=d/rate/((bend[0]+bend[1]+bend[2])/3),t=ac.currentTime+at+.01,q=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();q.buffer=bank;const R=q.playbackRate;R.setValueAtTime(rate*bend[0],t);R.linearRampToValueAtTime(rate*bend[1],t+D*.35);R.linearRampToValueAtTime(rate*bend[2],t+D);
  f.type='lowpass';f.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*2.6,t+.02);g.gain.setValueAtTime(vol*2.6,t+D*.8);g.gain.linearRampToValueAtTime(0,t+D);q.connect(f).connect(g).connect(dst);q.start(t,o,d);q.stop(t+D+.05);return at+D}
function beast(dst,type,m,s){const r=Math.min(1.5,Math.max(.4,Math.pow(2.4/m,.42)))*s,R=(a,b)=>a+Math.random()*(b-a),sub=(D,v)=>voice(dst,{dur:D,pitch:[62*r,74*r,58*r],rough:.3,rate:13,throat:[[110,.8,1]],sub:1.2,vol:v,up:.3});let e=0;
  switch(type){
  case'roar':e=Math.max(smp(dst,'growl',r*.6,1,0,[.8,1.15,.7]),smp(dst,'squeal',r*.33,.6,.08,[.8,1.2,.75],2200),smp(dst,'rattle',r*.5,.7,0,[1,1.1,.8]));sub(Math.min(3,e),.5);break;
  case'bellow':e=Math.max(smp(dst,'moo',r*.7,1,0,[.85,1,.8],3500),smp(dst,'rattle',r*.45,.4,.1));if(m>4)sub(Math.min(3.5,e),.45);break;
  case'talk':{const n=2+(Math.random()*3|0),mo=Math.random()<.45;for(let i=0;i<n;i++){const u=1+.16*i*(Math.random()<.5?1:-.6);e=mo?smp(dst,'moo',r*1.25*u,.45,e+(i?-.25:0),[.95,1.2,1.35],3200):smp(dst,'grunt',r*.78*u,.8,i?e+R(.02,.14):0,[.9,1.1,1.25])}if(Math.random()<.5)e=smp(dst,'rattle',r*.8,.3,e*.6);break}
  case'contact':e=Math.random()<.5?smp(dst,'grunt',r*.62,.7):smp(dst,'moo',r*.95,.4,0,[.9,1,.85],2600);break;
  case'alarm':{const k=m<3?'croak':'bark',n=2+(Math.random()*2|0);for(let i=0;i<n;i++)e=smp(dst,k,r*(k==='bark'?.5:.62),1,i*R(.42,.6),[1.1,1,.75]);break}
  case'distress':e=Math.max(smp(dst,'squeal',r*.6,.9,0,[1,1.15,.8]),smp(dst,'moo',r*1.15,.6,.15,[1,1.25,.9]));break;
  case'display':e=smp(dst,'growl',r*.55,.8,0,[.9,1.05,.8],3000);e=Math.max(e,smp(dst,'rattle',r*.5,.6,.2));break;
  case'snort':e=smp(dst,'grunt',R(.85,1.1)*s,.8);if(Math.random()<.5)e=smp(dst,'grunt',R(.7,.9)*s,.6,e+.12);break;
  case'trumpet':e=Math.max(smp(dst,'squeal',.72*s,.55,0,[.8,1.25,.9],5200),sing(dst,'trumpet',m,s,1));smp(dst,'rattle',.45*s,.5,.1);break}
  return e}
// m: real length in metres sets the pitch; s: this animal's own voice, steady for life
function sing(dst,type,m,s,raw){if(bank&&!raw&&type!=='shout'&&type!=='chirp'&&(m>1.1||type==='roar'))return beast(dst,type,m,s);const f=Math.min(1500,Math.max(46,215/Math.pow(m,.82)))*s,T=k=>[[f*2.1*k,3,1],[f*4.3*k,4,.8],[f*8*k,5,.4],...(f<200?[[380,.9,.9],[820,1.1,.6]]:[])];let e=0;
  switch(type){
  case'roar':e=voice(dst,{dur:rnd(1.6,2.3),pitch:[f*.8,f*1.35,f*1.1,f*.62],rough:.55,rate:rnd(22,34),air:.35,throat:T(1),vol:.95});e=Math.max(e,hiss(dst,{at:e-.5,dur:.9,f:[900,300],vol:.16}));break;
  case'bellow':e=voice(dst,{dur:rnd(1.8,3),pitch:[f*.7,f,f*.96,f*.6],rough:.2,rate:14,air:.12,throat:T(.8),sub:1,vol:1,up:.3});break;
  case'contact':e=voice(dst,{dur:rnd(.5,.9),pitch:[f,f*1.12,f*.9],rough:.25,rate:18,throat:T(.9),vol:.5});break;
  case'alarm':{const n=2+(Math.random()*3|0);for(let i=0;i<n;i++)e=voice(dst,{at:i*rnd(.24,.32),dur:.24,pitch:[f*1.7,f*2.5,f*1.5],rough:.3,rate:48,air:.2,throat:T(1.8),vol:.8,up:.08});break}
  case'distress':e=voice(dst,{dur:rnd(1,1.7),pitch:[f*2,f*3.1,f*2.6,f*2.9,f*1.5],rough:.6,rate:58,vib:9,vibd:.09,air:.3,throat:T(2),vol:.95,up:.05});break;
  case'display':for(let i=0;i<3;i++)e=voice(dst,{at:i*.55,dur:.48,pitch:[f*.75,f*(.95+i*.1),f*.7],rough:.4,rate:20,throat:T(.8),sub:1,vol:.75});break;
  case'talk':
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
let bed=null,spots=[],air;function beds(){{const n=ac.sampleRate*19|0,f=ac.sampleRate*2|0;air=ac.createBuffer(1,n,ac.sampleRate);const d=air.getChannelData(0),h=new Float32Array(n+f);let a=0,b=0;for(let i=0;i<n+f;i++){const w=Math.random()*2-1;a+=.012*(w-a);b+=.09*(w-b);h[i]=a*6+b*1.5}for(let i=0;i<n;i++)d[i]=i<f?h[i]*Math.sqrt(i/f)+h[n+i]*Math.sqrt(1-i/f):h[i]}const mk=(f,q,type,rate,dep,to=out)=>{const s=ac.createBufferSource();s.buffer=type==='lowpass'?air:noise;s.loop=true;s.playbackRate.value=rate;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=0;const a=ac.createGain();a.gain.value=1;const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=dep[0];lg.gain.value=dep[1];l.connect(lg).connect(a.gain);l.start();s.connect(b).connect(a).connect(g).connect(to);s.start(0,Math.random()*1.5);g.tone=b.frequency;return g};
  const pan=()=>{const p=ac.createPanner();p.panningModel='HRTF';p.distanceModel='exponential';p.refDistance=.35;p.rolloffFactor=1.05;p.connect(out);return p};
  // each clump of trees and each stretch of water has its own place on the table and its own sound
  const spot=(kind,f,rate,dep)=>{const p=pan(),q={kind,pan:p,at:null,k:Math.random()*20};q.f=f;q.g=mk(f,kind==='water'?.7:.3,kind==='water'?'bandpass':'lowpass',rate,dep,p);if(kind==='trees')q.bugs=mk(4300+Math.random()*900-450,16,'bandpass',1,[12+Math.random()*3,.9],p);return q};
  spots=[spot('trees',520,.8,[.031,.15]),spot('trees',680,.9,[.023,.15]),spot('trees',430,.75,[.037,.15]),spot('water',1300,.8,[.9,.2]),spot('water',1050,.75,[.7,.25])];
  bed={wind:mk(260,.3,'lowpass',.7,[.019,.2]),rain:mk(3000,.35,'bandpass',1,[.23,.15])}}
// find(kind, others) gives a new place, still(kind, place) says if the old one will do, world(place) puts it in the drawn world
export function mood({wind=0,bugs=0,rain=0,gust,find,still}){if(!on||!bed)return;const t=ac.currentTime;bed.wind.gain.setTargetAtTime(wind*.2*gust(null),t,.6);bed.rain.gain.setTargetAtTime(rain*.09,t,1.5);
  for(const q of spots){if(q.at&&!still(q.kind,q.at)){q.at=null;q.g.gain.setTargetAtTime(0,t,.15);q.bugs?.gain.setTargetAtTime(0,t,.15);continue}if(!q.at){q.at=find(q.kind,spots.filter(o=>o!==q&&o.at&&o.kind===q.kind).map(o=>o.at));if(!q.at)continue}
    // leaves are silent until a gust gets to that clump
    const br=q.kind==='water'?0:Math.min(1.1,gust(q.at));q.g.gain.setTargetAtTime(q.kind==='water'?.2:.62*br,t,q.kind==='water'?.8:.45);if(q.kind==='trees')q.g.tone.setTargetAtTime(q.f*(.55+1.5*br),t,.5);q.bugs?.gain.setTargetAtTime(bugs*.07,t,2)}}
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
  case'chomp':hiss(g,{dur:.05,f:[2600,900],q:.8,vol:1.6});thump(150-70*big,.09,1.2);e=hiss(g,{at:.07,dur:.16,f:[900,400],q:1.4,vol:.7});break;
  case'sniff':for(let i=0;i<2;i++)e=hiss(g,{at:i*.17,dur:.1,f:[2300,3100],q:1.2,vol:.45});break;
  case'pant':hiss(g,{dur:.26,f:[900,1500],q:1.1,vol:.5});e=hiss(g,{at:.34,dur:.34,f:[1300,600],q:.9,vol:.6});break;
  case'knock':thump(190,.07,1.3);hiss(g,{dur:.04,f:[2600,1200],q:2,vol:.9});break;
  case'twig':hiss(g,{dur:.03,f:[3400,1500],q:2.5,vol:2});thump(240,.05,.9);hiss(g,{at:.05,dur:.03,f:[2600,1300],q:3,vol:.9});break;
  case'knap':hiss(g,{dur:.035,f:[5200,3600],q:5,vol:1.5});hiss(g,{at:.012,dur:.05,f:[2900,1900],q:3,vol:.8});break;
  case'whittle':e=hiss(g,{dur:.2,f:[2400,3800],q:2.2,vol:.7});break;
  case'whoosh':e=hiss(g,{dur:.18,f:[500,1500],q:1.2,vol:.6});break;
  case'thunder':e=3.6;hiss(g,{dur:.12,f:[2600,500],q:.6,vol:1});for(let i=0;i<7;i++)hiss(g,{at:.05+i*.38+rnd(0,.2),dur:rnd(.5,1.1),f:[rnd(120,260),60],q:.7,vol:1.5*(1-i/8)});break;
  case'crackle':for(let i=0;i<4;i++)e=hiss(g,{at:rnd(0,.5),dur:.03,f:[rnd(1800,4200),1500],q:3,vol:rnd(.3,1)});e=.6;hiss(g,{dur:.6,f:[420,360],q:.7,vol:.25});break;
  case'cricket':{const f=rnd(3100,5200),n=4+(Math.random()*9|0),r=rnd(.045,.075);const t=ac.currentTime+.01,o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f;q.gain.setValueAtTime(0,t);for(let i=0;i<n;i++){q.gain.setValueAtTime(0,t+i*r);q.gain.linearRampToValueAtTime(.3,t+i*r+r*.25);q.gain.linearRampToValueAtTime(0,t+i*r+r*.7)}o.connect(q).connect(g);o.start(t);o.stop(t+n*r+.02);e=n*r}}
  setTimeout(()=>{small--;g.disconnect();p.disconnect()},(e||.5)*1000+500)}
export const hasBank=()=>!!bank;
