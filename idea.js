// Say an idea out loud and pass it on. The recording stays on this phone until the person sends it themselves,
// through whichever app they pick from the phone's own share sheet, so nothing is uploaded or stored by the game.
import {toggleSound,soundOn} from './sound.js?v=1798960000';
const MAX=180,$=id=>document.getElementById(id),D=$('idea'),q=s=>D.querySelector(s),go=q('.go'),again=q('.again'),save=q('.save'),who=q('input'),play=q('audio'),say=t=>{q('.how').textContent=t};
let rec=null,mic=null,file=null,url='',t0=0,clock=0,quiet=false,turn=0,state='';
const START='Say what you’d change or add. Up to three minutes.';
const mmss=s=>(s/60|0)+':'+String(s%60|0).padStart(2,'0');
try{who.value=localStorage.getItem('ideaName')||''}catch{}

// the animals keep quiet while you talk or listen back
const hush=()=>{if(soundOn()){quiet=true;toggleSound(false)}},unhush=()=>{if(quiet){quiet=false;toggleSound(true)}};
function show(s){state=s;go.disabled=s==='wait';again.hidden=save.hidden=play.hidden=s!=='ready';D.classList.toggle('on',s==='rec');
  const canSend=s==='ready'&&share().ok;if(s==='ready'&&!canSend)save.hidden=true;
  go.textContent={idle:'Record',wait:'Getting ready…',rec:'Stop',ready:canSend?'Send it':'Save the recording'}[s]}
const drop=()=>{clearInterval(clock);mic?.getTracks().forEach(t=>t.stop());mic=null};

// AAC in an .m4a plays everywhere. Where the browser can't record that, turn what it can record into a plain .wav
const M4A='audio/mp4;codecs=mp4a.40.2';
async function wav(blob){const C=window.AudioContext||window.webkitAudioContext,c=new C;let b;try{b=await c.decodeAudioData(await blob.arrayBuffer())}finally{c.close()}
  const R=16000,o=new OfflineAudioContext(1,Math.max(1,Math.ceil(b.duration*R)),R),s=o.createBufferSource();s.buffer=b;s.connect(o.destination);s.start();const d=(await o.startRendering()).getChannelData(0),n=d.length,v=new DataView(new ArrayBuffer(44+n*2)),w=(p,t)=>{for(let i=0;i<4;i++)v.setUint8(p+i,t.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,R,true);v.setUint32(28,R*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);return new Blob([v],{type:'audio/wav'})}

async function record(){const me=++turn;if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return say('This browser can’t record. Open the game in Chrome or Safari and try again.');
  show('wait');let m;try{m=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){if(me!==turn)return;show('idle');return say(e.name==='NotFoundError'?'No microphone found on this device.':'The microphone is blocked. Allow it for this page in your browser’s site settings, then press Record.')}
  if(me!==turn)return m.getTracks().forEach(t=>t.stop());
  mic=m;hush();const L=[],aac=MediaRecorder.isTypeSupported(M4A),r=rec=new MediaRecorder(m,aac?{mimeType:M4A,audioBitsPerSecond:64000}:{});
  r.ondataavailable=e=>e.data.size&&L.push(e.data);
  r.onstop=async()=>{drop();rec=null;unhush();if(me!==turn)return;show('wait');try{const raw=new Blob(L,{type:r.mimeType});if(!raw.size)throw 0;const b=aac?raw:await wav(raw);if(me!==turn)return;file={b,ext:aac?'m4a':'wav',type:aac?'audio/x-m4a':'audio/wav'};URL.revokeObjectURL(url);play.src=url=URL.createObjectURL(b);
      show('ready');say(share().ok?'Listen back if you like, then send it to whoever showed you the game. You pick the app.':'Save it, then send the file to whoever showed you the game.')}catch{if(me!==turn)return;show('idle');say('That didn’t record. Try again.')}};
  r.start();t0=performance.now();show('rec');const tick=()=>{const s=(performance.now()-t0)/1000;say('Recording '+mmss(s)+' of '+mmss(MAX));if(s>=MAX)stop()};tick();clock=setInterval(tick,250)}
const stop=()=>{if(rec?.state==='recording')rec.stop()};

const named=()=>{const n=who.value.trim(),s=n.replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'a-friend',d=new Date,p=v=>String(v).padStart(2,'0');return{n,f:`pangaea-idea-${s}-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${file.ext}`}};
function share(){if(!file)return{ok:false};const{n,f}=named(),data={files:[new File([file.b],f,{type:file.type})],title:'An idea for Desktop Pangaea',text:'An idea for Desktop Pangaea'+(n?', from '+n:'')};let ok=false;try{ok=!!navigator.share&&!!navigator.canShare?.(data)}catch{}return{ok,data}}
async function send(){play.pause();try{await navigator.share(share().data);say('Passed to the app you picked. If it’s waiting there, press send.')}catch(e){if(e.name!=='AbortError')say('That app wouldn’t take it. Save the recording and send the file instead.')}}
function keep(){const a=document.createElement('a');a.href=url;a.download=named().f;a.click();say('Saved to your downloads. Send that file to whoever showed you the game.')}

go.onclick=()=>state==='idle'?record():state==='rec'?stop():share().ok?send():keep();
again.onclick=()=>{play.pause();record()};save.onclick=keep;
who.onchange=()=>{try{localStorage.setItem('ideaName',who.value.trim())}catch{}};
play.onplay=hush;play.onpause=play.onended=unhush;
const open=()=>{D.hidden=false;if(!state){show('idle');say(START)}go.focus()};
// closing mid-recording throws that take away; a finished one is still there when you come back
const close=()=>{if(state==='rec'||state==='wait'){turn++;stop();drop();file=null;show('idle');say(START)}play.pause();D.hidden=true};
q('.ok').onclick=close;$('tellus').onclick=open;
for(const k of['keydown','keyup'])D.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Escape')close()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
// a link ending in ?idea opens straight here
if(new URLSearchParams(location.search).has('idea'))open();
