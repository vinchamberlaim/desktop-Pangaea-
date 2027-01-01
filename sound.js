// Every voice in the world, made from scratch in the browser and placed where the animal is.
// Nobody knows what these animals sounded like. Croc relatives get closed-mouth booms and hisses, as living crocs make;
// dinosaurs get the same kind of low boom; elephants, horses and people are modelled on living ones.
// on from the start unless it was turned off last time. Browsers only let a page make noise after a tap or a key, so the first of those starts it
let ac=null,out,dry,far,lp,on=(()=>{try{return localStorage.getItem('sound')!=='0'}catch{return true}})(),noise,live=0;const last=new Map;
const rnd=(a,b)=>a+Math.random()*(b-a),max_=Math.max;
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
// water and breath: it swells and dies away with no sharp edge anywhere. hiss() starts hard, and when it comes again and again it sounds like somebody tapping the phone. top: how far through it's loudest
const swell=(dst,o)=>{const t=ac.currentTime+(o.at||0)+.01,n=33,c=new Float32Array(n),p=Math.log(.5)/Math.log(o.top||.45),s=nz(t,o.dur+.05),f=ac.createBiquadFilter(),g=ac.createGain();for(let i=0;i<n;i++)c[i]=o.vol*Math.sin(Math.PI*Math.pow(i/(n-1),p))**2;f.type='bandpass';f.Q.value=o.q||.5;f.frequency.setValueAtTime(o.f[0],t);f.frequency.linearRampToValueAtTime(o.f[1],t+o.dur);g.gain.setValueAtTime(0,0);g.gain.setValueCurveAtTime(c,t,o.dur);s.connect(f).connect(g).connect(dst);return(o.at||0)+o.dur};
const hiss=(dst,o)=>{const t=ac.currentTime+(o.at||0)+.01,s=nz(t,o.dur+.05),f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.frequency.setValueAtTime(o.f[0],t);f.frequency.linearRampToValueAtTime(o.f[1],t+o.dur);f.Q.value=o.q||1;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol,t+o.dur*.15);g.gain.exponentialRampToValueAtTime(.0008,t+o.dur);s.connect(f).connect(g).connect(dst);return(o.at||0)+o.dur};
// real animals underneath the big voices: cattle, pigs, crows, dogs and snoring, slowed to the size of the caller and layered
let bank=null,loading=false;const CUT={"moo":[[0.1,1.74],[1.96,1.16],[3.24,2.03],[5.39,1.95],[7.46,1.34],[8.92,1.22]],"growl":[[10.26,2.08],[12.46,0.78],[13.36,1.27],[14.75,1.27]],"grunt":[[16.14,0.32],[16.58,0.3],[17.0,0.3],[17.42,0.3]],"squeal":[[17.84,1.06],[19.02,1.73],[20.87,1.4],[22.39,0.52]],"rattle":[[23.03,1.6],[24.75,1.14],[26.01,1.45]],"croak":[[27.58,0.63],[28.33,0.83],[29.28,0.42],[29.82,0.47]],"bark":[[30.41,0.27],[30.8,0.35]]},used={};
// somebody really breathing, in and out. [where it starts, how long]. rate: lower for a bigger chest. part: how much of it, as breaths get shorter but no higher when you're tired
let lungs=null;const AIR={in:[[0.1,0.8],[1.05,0.88]],out:[[2.08,0.6],[2.83,0.54],[3.52,0.58],[4.25,0.54]]};
function air(dst,kind,rate,vol,at=0,part=1){const L=AIR[kind];let i=Math.random()*L.length|0;if(i===used[kind])i=(i+1)%L.length;used[kind]=i;const[o,d]=L[i],D=d*part/rate,t=ac.currentTime+at+.01,q=ac.createBufferSource(),g=ac.createGain();q.buffer=lungs;q.playbackRate.value=rate;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+D*.25);g.gain.setValueAtTime(vol,t+D*.55);g.gain.linearRampToValueAtTime(0,t+D);q.connect(g).connect(dst);q.start(t,o,d*part);return at+D}
async function loadBank(){loading=true;try{const r=await fetch('voices.mp3?v=1916300000');if(r.ok)bank=await ac.decodeAudioData(await r.arrayBuffer())}catch{}try{const r=await fetch('breath.mp3?v=1916300000');if(r.ok)lungs=await ac.decodeAudioData(await r.arrayBuffer())}catch{}loading=false}
function smp(dst,kind,rate,vol,at=0,bend=[1,1,.9],cut=9000){const L=CUT[kind];let i=Math.random()*L.length|0;if(i===used[kind])i=(i+1)%L.length;used[kind]=i;const[o,d]=L[i],D=d/rate/((bend[0]+bend[1]+bend[2])/3),t=ac.currentTime+at+.01,q=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();q.buffer=bank;const R=q.playbackRate;R.setValueAtTime(rate*bend[0],t);R.linearRampToValueAtTime(rate*bend[1],t+D*.35);R.linearRampToValueAtTime(rate*bend[2],t+D);
  f.type='lowpass';f.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*2.6,t+.02);g.gain.setValueAtTime(vol*2.6,t+D*.8);g.gain.linearRampToValueAtTime(0,t+D);q.connect(f).connect(g).connect(dst);q.start(t,o,d);q.stop(t+D+.05);return at+D}
function beast(dst,type,m,s){const r=Math.min(m<1.1?2.3:1.5,Math.max(.4,Math.pow(2.4/m,.42)))*s,R=(a,b)=>a+Math.random()*(b-a),sub=(D,v)=>voice(dst,{dur:D,pitch:[62*r,74*r,58*r],rough:.3,rate:13,throat:[[110,.8,1]],sub:1.2,vol:v,up:.3});let e=0;
  switch(type){
  case'roar':e=Math.max(smp(dst,'growl',r*.6,1,0,[.8,1.15,.7]),smp(dst,'squeal',r*.33,.6,.08,[.8,1.2,.75],2200),smp(dst,'rattle',r*.5,.7,0,[1,1.1,.8]));sub(Math.min(3,e),.5);break;
  case'bellow':e=Math.max(smp(dst,'moo',r*.7,1,0,[.85,1,.8],3500),smp(dst,'rattle',r*.45,.14,.1));if(m>4)sub(Math.min(3.5,e),.45);break;
  case'talk':{const n=2+(Math.random()*3|0),mo=Math.random()<.45;for(let i=0;i<n;i++){const u=1+.16*i*(Math.random()<.5?1:-.6);e=mo?smp(dst,'moo',r*1.25*u,.45,e+(i?-.25:0),[.95,1.2,1.35],3200):smp(dst,'grunt',r*.78*u,.8,i?e+R(.02,.14):0,[.9,1.1,1.25])}break}
  // an animal close by that isn't calling to anyone: its breath, or a low grumble to itself
  case'breath':{if(lungs){const q=Math.max(.5,Math.min(1.15,Math.pow(1.75/m,.35)))*s;e=air(dst,'out',q,1.7,air(dst,'in',q,1.2)+rnd(.05,.25));break}const k=Math.min(1,m/7),b=rnd(620,760)*(1-.6*k),d=.5+.6*k;swell(dst,{dur:d,f:[b,b*1.4],q:.8,vol:1,top:.6});e=swell(dst,{at:d*rnd(.95,1.25),dur:d*1.5,f:[b*1.2,b*.6],q:.7,vol:1.3,top:.3});break} // not the snoring recording: slowed down, that's ten knocks a second
  case'mutter':e=smp(dst,'grunt',r*.6,.6,0,[.95,1.05,.85],2400);if(Math.random()<.45)e=smp(dst,'grunt',r*.55,.45,e+R(.1,.4),[1,1,.85],2000);break;
  case'chirp':{const n=1+(Math.random()*3|0);for(let i=0;i<n;i++)e=smp(dst,'croak',Math.max(1.5,r)*R(.95,1.1),.5,i?e+R(.06,.2):0,[1,1.15,.95]);break}
  case'contact':e=Math.random()<.5?smp(dst,'grunt',r*.62,.7):smp(dst,'moo',r*.95,.4,0,[.9,1,.85],2600);break;
  case'alarm':{const k=m<3?'croak':'bark',n=2+(Math.random()*2|0);for(let i=0;i<n;i++)e=smp(dst,k,r*(k==='bark'?.5:.62),1,i*R(.42,.6),[1.1,1,.75]);break}
  case'distress':e=Math.max(smp(dst,'squeal',r*.6,.9,0,[1,1.15,.8]),smp(dst,'moo',r*1.15,.6,.15,[1,1.25,.9]));break;
  case'display':e=smp(dst,'growl',r*.55,.8,0,[.9,1.05,.8],3000);e=Math.max(e,smp(dst,'rattle',r*.5,.25,.2));break;
  case'snort':e=smp(dst,'grunt',R(.85,1.1)*s,.8);if(Math.random()<.5)e=smp(dst,'grunt',R(.7,.9)*s,.6,e+.12);break;
  case'trumpet':e=Math.max(smp(dst,'squeal',.72*s,.55,0,[.8,1.25,.9],5200),sing(dst,'trumpet',m,s,1));smp(dst,'rattle',.45*s,.5,.1);break}
  return e}
// m: real length in metres sets the pitch; s: this animal's own voice, steady for life
function sing(dst,type,m,s,raw){if(type==='breath'||type==='mutter')return bank?beast(dst,type,m,s):0;if(bank&&!raw&&type!=='shout')return beast(dst,type,m,s);const f=Math.min(1500,Math.max(46,215/Math.pow(m,.82)))*s,T=k=>[[f*2.1*k,3,1],[f*4.3*k,4,.8],[f*8*k,5,.4],...(f<200?[[380,.9,.9],[820,1.1,.6]]:[])];let e=0;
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
// Every sound has a source: something really there, heard from where it is. Nothing here plays just for mood.
// where the listener is, in the same space as everything drawn. On foot k makes the space metres, and sounds fade as real ones do:
// 6 dB, or half as strong, each time the distance doubles. So how far one carries depends only on how loud it is up close
const L={x:0,y:0,z:0,k:1,foot:false,r:[1,0,0],f:[0,0,-1]};
// which side of the head a place is on, -1 left to 1 right, and how far behind, 0 to 1. Something almost on top of you has no side
const side=w=>{const x=w.x-L.x,y=w.y-L.y,z=w.z-L.z,d=Math.hypot(x,y,z)||1,n=Math.min(1,d/L.k/.8);return{s:n*(x*L.r[0]+y*L.r[1]+z*L.r[2])/d,b:n*Math.max(0,-(x*L.f[0]+y*L.f[1]+z*L.f[2])/d)}};
// The browser's own placing is hard to tell apart on low growls and on a phone's two small speakers. So on foot the far ear also gets less, and what's behind you is duller
const LEAN=.6,DULL=.6;
// how many metres off a sound is still at full strength, on foot. m is the animal's length, loud 0 to 1
export const callReach=(m,loud)=>(.6+1.1*Math.min(m,8))*(.5+loud);
const REACH={boom:[22,0],stroke:[1.6,0],wade:[1.2,3],thunder:[60,0],splash:[1.2,3],thud:[.6,3.6],step:[.9,0],snow:[.8,4],crackle:[.7,3.5],sizzle:[.7,3.5],rustle:[2.5,0],ripple:[1.2,0],brook:[3.5,0],twig:[4,0],knock:[4,0],cricket:[2,0],pant:[1.2,3],drum:[14,0],slap:[11,0],tock:[4,0],clap:[3.5,0],sing:[4.5,0],whistle:[16,0],flute:[4.5,0],moan:[10,0]};
// People's music, and caves breathing. It carries, so it's heard down to very faint, gets dull with distance, and has a count of its own so that a band never drowns out a footstep behind you. The number is how many metres take the top off it
const TUNES={drum:260,slap:150,tock:110,clap:90,sing:130,whistle:330,flute:120,moan:400};let band=0;
export const smallReach=(type,m)=>{const[a,b]=REACH[type]||[.8,2.5];return a+b*Math.min(1,m/7)};
const FAINT=.025;
// the least of a sound that is still worth playing, by the time it gets to you
export const least=type=>type==='thunder'||type==='boom'||type==='crackle'||type==='pant'||TUNES[type]?FAINT:.07;
const off=w=>Math.hypot(w.x-L.x,w.y-L.y,w.z-L.z)/L.k;
export function listen(m,k,foot=false){if(!on||!ac)return;L.foot=foot;const e=m.elements,l=ac.listener,t=ac.currentTime;L.x=e[12];L.y=e[13];L.z=e[14];L.k=k;const u=Math.hypot(e[0],e[1],e[2])||1,v=Math.hypot(e[8],e[9],e[10])||1;L.r=[e[0]/u,e[1]/u,e[2]/u];L.f=[-e[8]/v,-e[9]/v,-e[10]/v];const S=(p,v)=>p.setTargetAtTime(v,t,.04);
  if(l.positionX){S(l.positionX,e[12]/k);S(l.positionY,e[13]/k);S(l.positionZ,e[14]/k);S(l.forwardX,-e[8]);S(l.forwardY,-e[9]);S(l.forwardZ,-e[10]);S(l.upX,e[4]);S(l.upY,e[5]);S(l.upZ,e[6])}else{l.setPosition(e[12]/k,e[13]/k,e[14]/k);l.setOrientation(-e[8],-e[9],-e[10],e[4],e[5],e[6])}
  for(const[b,p]of moving)place(p,p.get())}
const moving=new Map;
function place(p,w){const x=w.x/L.k,y=w.y/L.k,z=w.z/L.k,t=ac.currentTime,d=off(w)*(L.foot?.025:.75);if(p.pan.positionX){p.pan.positionX.setTargetAtTime(x,t,.05);p.pan.positionY.setTargetAtTime(y,t,.05);p.pan.positionZ.setTargetAtTime(z,t,.05)}else p.pan.setPosition(x,y,z);
  // far off means duller, quieter and more echo than voice
  const q=L.foot?side(w):{s:0,b:0};p.lean?.pan.setTargetAtTime(q.s*LEAN,t,.05);p.lp.frequency.setTargetAtTime(Math.max(420,9000*Math.exp(-d)*(1-DULL*q.b)),t,.08);p.wet.gain.setTargetAtTime(L.foot?Math.min(1,p.R/Math.max(.1,off(w)))*Math.min(.3,.03+d*.18):Math.min(.85,.08+d*.23),t,.08)} // the echo doesn't go through the panner, so on foot it's faded here
// get() gives the caller's place in world space right now, so a voice moves with its owner
export function cry(id,type,loud,metres,get){if(!on||!ac||ac.state!=='running'||live>13)return;const R=callReach(metres,loud);if(L.foot&&loud*Math.min(1,R/off(get()))<.05)return;const now=ac.currentTime;if(now-(last.get(id)||-9)<.5)return;last.set(id,now);if(last.size>400)last.clear();
  const pan=ac.createPanner();pan.panningModel=live>6?'equalpower':'HRTF';pan.distanceModel='inverse';pan.refDistance=L.foot?R:.55;pan.rolloffFactor=L.foot?1:1.15;pan.maxDistance=L.foot?500:12;const g=ac.createGain(),f=ac.createBiquadFilter(),wet=ac.createGain();f.type='lowpass';g.gain.value=loud*.9;g.connect(f);const lean=ac.createStereoPanner?.();f.connect(pan);lean?pan.connect(lean).connect(dry):pan.connect(dry);const wp=ac.createGain();f.connect(wet).connect(wp).connect(far);
  const p={pan,lp:f,wet,get,R,lean},key={};place(p,get());moving.set(key,p);live++;let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;const e=sing(g,type,metres,.86+((h>>>0)%1000)/1000*.28);setTimeout(()=>{live--;moving.delete(key);g.disconnect();f.disconnect();pan.disconnect();lean?.disconnect();wet.disconnect();wp.disconnect()},(e+.4)*1000)}
// rain is so many drops that it's one sound. It's the only thing that plays without a break, and only while it rains. mood is set by the engine
let bed=null;function beds(){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;b.type='bandpass';b.frequency.value=3000;b.Q.value=.35;g.gain.value=0;s.connect(b).connect(g).connect(out);s.start(0,Math.random()*1.5);bed={rain:g}}
export function mood({rain=0}){if(!on||!bed)return;bed.rain.gain.setTargetAtTime(rain*.09,ac.currentTime,1.5)}
// x: for music, when it starts, in seconds from now, and the note
// one-off small sounds: leaves in a gust, water, feet, feeding, drinking, digging, insects. m is the animal's length in metres
let small=0;export function foley(type,m,vol,get,x={}){const tune=TUNES[type];if(!on||!ac||ac.state!=='running'||(tune?band>22:small>12))return;const w=get(),R=smallReach(type,m),late=x.at||0;if(L.foot&&vol*Math.min(1,R/off(w))<least(type))return;const p=ac.createPanner(),g=ac.createGain(),X=w.x/L.k,y=w.y/L.k,z=w.z/L.k;p.panningModel=tune&&band>5?'equalpower':'HRTF';p.distanceModel='inverse';p.refDistance=L.foot?R:.5;p.rolloffFactor=L.foot?1:1.2;if(p.positionX){p.positionX.value=X;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(X,y,z);g.gain.value=vol;let o=dry;const q=L.foot?side(w):null,ln=q&&ac.createStereoPanner?.(),dl=q&&ac.createBiquadFilter();if(ln){ln.pan.value=q.s*LEAN;ln.connect(dry);o=ln}if(dl){dl.type='lowpass';dl.frequency.value=max_(320,9000*(1-DULL*q.b)*(tune?Math.exp(-off(w)/tune):1));dl.connect(p);g.connect(dl)}else g.connect(p);p.connect(o);if(tune)band++;else small++;
  const big=Math.min(1,m/7);let e=.4;
  const thump=(f,d,v)=>{const t=ac.currentTime+late+.01,o=ac.createOscillator(),q=ac.createGain();o.frequency.setValueAtTime(f*1.8,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.008);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(g);o.start(t);o.stop(t+d+.02)};
  switch(type){
  case'thud':e=.3+.25*big;hiss(g,{dur:e,f:[260-90*big,95],q:.5,vol:2.2});hiss(g,{at:.03,dur:.2+.15*big,f:[620,300],q:.4,vol:.4});if(m>4)thump(70,.22,.8);break; // weight going into soft ground. A short sharp one sounds like somebody tapping
  case'step':hiss(g,{dur:.17,f:[800,330],q:.45,vol:.6});break;
  case'snow':for(let i=0;i<3;i++)e=hiss(g,{at:i*.035,dur:.07,f:[rnd(1500,2600),900],q:1.6,vol:.7});if(m>3)thump(60,.2,.6);break;
  case'splash':e=.42;hiss(g,{dur:.4,f:[1000,380],q:.6,vol:.9});hiss(g,{at:.12,dur:.28,f:[1700,900],q:.8,vol:.3});break;
  // one arm stroke of somebody swimming, and a leg pushed through water too deep to lift a foot out of. One rise each, or one after another turns into a knocking
  case'stroke':{const f=rnd(480,680);e=swell(g,{dur:rnd(1.3,2),f:[f,f*rnd(.9,1.25)],vol:rnd(.3,.5),top:rnd(.4,.55)});break}
  case'wade':{const f=rnd(420,620);e=swell(g,{dur:rnd(.75,1.15),f:[f,f*rnd(1.1,1.5)],vol:rnd(.28,.42),top:rnd(.35,.5)});break}
  case'munch':{let t=0;for(let i=0,n=2+(Math.random()*2|0);i<n;i++){e=swell(g,{at:t,dur:rnd(.26,.38),f:[rnd(1300,2100)-800*big,750-250*big],q:1,vol:rnd(.6,1),top:.35});t+=rnd(.4,.75)}break}
  case'tear':e=swell(g,{dur:rnd(.45,.7),f:[700,1900],q:1,vol:1,top:.7});break;
  case'lap':{let t=0;for(let i=0,n=3+(Math.random()*3|0);i<n;i++){e=swell(g,{at:t,dur:rnd(.2,.3),f:[rnd(520,760),rnd(900,1300)],q:1,vol:rnd(.5,.9),top:.45});t+=rnd(.26,.5)}break}
  case'dig':{let t=0;for(let i=0,n=2+(Math.random()*2|0);i<n;i++){e=swell(g,{at:t,dur:rnd(.28,.42),f:[rnd(800,1100),420],q:.7,vol:rnd(.7,1),top:.35});t+=rnd(.38,.62)}break}
  case'chomp':hiss(g,{dur:.05,f:[2600,900],q:.8,vol:1.6});thump(150-70*big,.09,1.2);e=hiss(g,{at:.07,dur:.16,f:[900,400],q:1.4,vol:.7});break;
  case'sniff':{const b=2000-900*big;swell(g,{dur:.2,f:[b,b*1.4],q:.9,vol:.45,top:.6});e=swell(g,{at:rnd(.26,.4),dur:.24,f:[b,b*1.5],q:.9,vol:.4,top:.6});break}
  case'pant':{const u=x.puff||0;if(lungs){const q=(x.hz||1)*rnd(.96,1.04),part=1-.38*u;e=air(g,'out',q,1,air(g,'in',q,.85,0,part)+rnd(.02,.06)+.22*(1-u),Math.min(1,part+.12));break}const b=900-450*big;swell(g,{dur:.42,f:[b,b*1.5],q:.9,vol:.45,top:.6});e=swell(g,{at:.4,dur:.62,f:[b*1.35,b*.7],q:.8,vol:.5,top:.3});break}
  case'sizzle':e=1.3;hiss(g,{dur:.12,f:[1500,3800],q:.8,vol:1.1});hiss(g,{at:.06,dur:1.25,f:[5200,2600],q:.6,vol:.7});break; // something hot in water, or wet meat on the embers
  case'knock':thump(190,.07,1.3);hiss(g,{dur:.04,f:[2600,1200],q:2,vol:.9});break;
  case'twig':hiss(g,{dur:.03,f:[3400,1500],q:2.5,vol:2});thump(240,.05,.9);hiss(g,{at:.05,dur:.03,f:[2600,1300],q:3,vol:.9});break;
  case'knap':hiss(g,{dur:.035,f:[5200,3600],q:5,vol:1.5});hiss(g,{at:.012,dur:.05,f:[2900,1900],q:3,vol:.8});break;
  case'whittle':e=hiss(g,{dur:.2,f:[2400,3800],q:2.2,vol:.7});break;
  case'rustle':e=rnd(.7,1.5);hiss(g,{dur:e,f:[rnd(500,800),rnd(1100,1900)],q:.5,vol:.35});hiss(g,{at:e*.2,dur:e*.6,f:[rnd(2200,3200),1700],q:.8,vol:.14});break;
  case'brook':case'ripple':{const f=rnd(420,760);e=swell(g,{dur:rnd(.8,1.5),f:[f,f*rnd(.8,1.5)],q:.9,vol:rnd(.35,.6),top:rnd(.3,.65)});break}
  case'drum':e=late+.55;thump(86,.5,.22);thump(196,.3,.15);thump(275,.2,.1);hiss(g,{at:late,dur:.05,f:[1100,350],q:.6,vol:.16});break; // the higher two are what a phone's small speaker can play
  case'slap':e=late+.25;thump(330,.12,.2);hiss(g,{at:late,dur:.07,f:[2300,1100],q:.9,vol:.3});break;
  case'tock':e=late+.12;thump(430*(.8+.3*m),.05,.9);hiss(g,{at:late,dur:.025,f:[2900,1700],q:3,vol:.8});break;
  case'clap':for(let i=0;i<3;i++)e=hiss(g,{at:late+i*.011,dur:i===2?.09:.02,f:[1500,1050],q:1.3,vol:.9});break;
  // an open voice on one note. The vowel is where the two humps lie
  case'sing':{const[a,b]=[[720,1180],[470,830],[440,1850],[330,720]][x.vowel||0],f=x.hz||110;e=voice(g,{at:late,dur:x.secs||.5,pitch:[f*.95,f,f,f*.985],vib:5.3,vibd:.011,sub:.35,air:.035,throat:[[a,5,1],[b,8,.7],[2600,9,.22]],vol:.8,up:.13,hold:.68});break}
  // a bone whistle: one hard high note that jumps up as he blows, with a lot of breath in it. A flute is the same thing played softly
  case'whistle':e=voice(g,{at:late,wave:'triangle',dur:.62,pitch:[1750,2380,2420,2400,2120],vib:9,vibd:.012,sub:0,air:.12,throat:[[2350,2,1.3]],vol:.55,up:.06,hold:.85});hiss(g,{at:late,dur:.5,f:[2600,2300],q:1.4,vol:.12});break;
  case'flute':{const f=x.hz||440;e=voice(g,{at:late,wave:'triangle',dur:x.secs||.5,pitch:[f*.985,f,f,f*.995],vib:4.8,vibd:.007,sub:0,air:.1,throat:[[f,1.5,1.2],[f*2,4,.35]],vol:.42,up:.09,hold:.75});hiss(g,{at:late,dur:.07,f:[f*3,f*2],q:1.5,vol:.06});break}
  // wind over the mouth of a long cave
  case'moan':{const f=x.hz||90;e=voice(g,{at:late,wave:'triangle',dur:x.secs||3,pitch:[f*.95,f,f*1.02,f*.93],vib:.7,vibd:.02,sub:.2,air:.22,throat:[[f,4,.6],[f*3,6,1.6]],vol:.3,up:.35,hold:.6});break}
  case'whoosh':e=hiss(g,{dur:.18,f:[500,1500],q:1.2,vol:.6});break;
  case'thunder':e=3.6;hiss(g,{dur:.12,f:[2600,500],q:.6,vol:1});for(let i=0;i<7;i++)hiss(g,{at:.05+i*.38+rnd(0,.2),dur:rnd(.5,1.1),f:[rnd(120,260),60],q:.7,vol:1.5*(1-i/8)});break;
  // a stone coming through the air faster than sound: two bangs on top of each other, and then the hills handing it on
  case'boom':e=5;thump(58,.5,2);thump(120,.3,1.2);hiss(g,{dur:.22,f:[900,140],q:.5,vol:2});hiss(g,{at:.16,dur:.3,f:[600,110],q:.5,vol:1.6});for(let i=0;i<8;i++)swell(g,{at:.3+i*.5+rnd(0,.25),dur:rnd(.9,1.6),f:[rnd(110,240),70],q:.6,vol:1.5*(1-i/9),top:.3});break;
  case'crackle':for(let i=0;i<4;i++)e=hiss(g,{at:rnd(0,.5),dur:.03,f:[rnd(1800,4200),1500],q:3,vol:rnd(.3,1)});e=.6;hiss(g,{dur:.6,f:[420,360],q:.7,vol:.25});break;
  case'cricket':{const f=rnd(3100,5200),n=4+(Math.random()*9|0),r=rnd(.045,.075);const t=ac.currentTime+.01,o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f;q.gain.setValueAtTime(0,t);for(let i=0;i<n;i++){q.gain.setValueAtTime(0,t+i*r);q.gain.linearRampToValueAtTime(.3,t+i*r+r*.25);q.gain.linearRampToValueAtTime(0,t+i*r+r*.7)}o.connect(q).connect(g);o.start(t);o.stop(t+n*r+.02);e=n*r}}
  setTimeout(()=>{if(tune)band--;else small--;g.disconnect();p.disconnect();dl?.disconnect();ln?.disconnect()},(e||.5)*1000+500)}
export const hasBank=()=>!!bank;
