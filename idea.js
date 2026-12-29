// Tell whoever runs the game about an idea or a problem, by talking, typing or both. It stays on this phone until the
// person sends it themselves, through whichever app they pick from the phone's own share sheet. The game uploads nothing.
import {toggleSound,soundOn} from './sound.js?v=1813300000';
const MAX=180,$=id=>document.getElementById(id),D=$('idea'),q=s=>D.querySelector(s),mike=q('.mike'),go=q('.go'),save=q('.save'),who=q('input[maxlength]'),words=q('textarea'),play=q('audio'),more=q('.more'),facts=q('.facts'),add=q('.add'),say=t=>{q('.how').textContent=t};
let rec=null,mic=null,file=null,url='',t0=0,clock=0,quiet=false,turn=0,state='idle',kind='idea',sent=false,seen='';
const TO='whoever showed you the game',START={idea:'What would you change or add? Type it, or record up to three minutes.',problem:'What went wrong, and what were you doing? Type it, or record up to three minutes.'};
const mmss=s=>(s/60|0)+':'+String(s%60|0).padStart(2,'0');
try{who.value=localStorage.getItem('ideaName')||''}catch{}

// the last few things that went wrong, for a problem report. Web addresses are cut down to the file's name, because the
// game's own address can hold the invitation to somebody's world
const OOPS=[],since=performance.now(),tidy=t=>String(t).replace(/\b(?:https?|wss?|blob|file):\/\/[^\s)]+/gi,u=>{const[,f,n]=/([\w.-]+\.js)[^:]*((?::\d+)*)$/.exec(u)||[];return f?f+n:'[address]'}).replace(/\s+/g,' ').trim().slice(0,160);
const oops=(...a)=>{try{const e=a.find(v=>v instanceof Error),t=tidy(e?e.name+': '+e.message+' '+((e.stack||'').split('\n').find(l=>/\.js/.test(l))||''):a.join(' '));if(t&&!OOPS.includes(t)){OOPS.push(t);if(OOPS.length>3)OOPS.shift();refill()}}catch{}};
addEventListener('error',e=>oops(e.error||e.message));addEventListener('unhandledrejection',e=>oops(e.reason));
const loud=console.error;console.error=(...a)=>{oops(...a);loud.apply(console,a)};

// What a problem report says about the phone and the game, shown in full before it goes. Nothing in it says who you are
async function look(){const L=[],u=navigator.userAgent,d=navigator.userAgentData,put=(k,v)=>v&&L.push(k+': '+v),P=window.P;let h={};try{h=await d?.getHighEntropyValues?.(['model','platformVersion'])||{}}catch{}
  const os=/Android [\d.]+/.exec(u)?.[0]||(/iPhone|iPad/.exec(u)?.[0]||'')+(/ OS (\d+[_\d]*)/.exec(u)?.[1].replace(/_/g,'.').replace(/^/,' iOS ')||'')||/Windows|Mac OS X|CrOS|Linux/.exec(u)?.[0]||'';
  put('Phone or computer',[h.model,h.platformVersion&&d?.platform==='Android'?'Android '+h.platformVersion.split('.')[0]:os].filter(Boolean).join(', '));
  const b=/(SamsungBrowser|EdgA?|Firefox|FxiOS|CriOS|Chrome)\/([\d]+)/.exec(u)||/(Version)\/([\d.]+).*Safari/.exec(u);put('Browser',b&&({EdgA:'Edge',Edg:'Edge',CriOS:'Chrome',FxiOS:'Firefox',SamsungBrowser:'Samsung Internet',Version:'Safari'}[b[1]]||b[1])+' '+b[2]);
  put('Game version',new URL(import.meta.url).searchParams.get('v'));put('Screen',innerWidth+' x '+innerHeight);
  try{if(P?.R)put('Graphics','drawn at '+(+P.R.getPixelRatio().toFixed(2))+' of '+(+devicePixelRatio.toFixed(2))+(P.R.shadowMap.enabled?', shadows on':', shadows off'))}catch{}
  put('Speed',await speed());
  try{if(P){const me=P.ME,c=document.body.classList,x=me?me.x:P.OFF.x,z=me?me.z:P.OFF.z;put('Where',(me?'walking':'looking down')+(c.contains('desk')?', on the desk':'')+' in '+(document.title==='Desktop Pangaea'?P.LAND.place(x,z).n:document.title)+' ('+x.toFixed(2)+', '+z.toFixed(2)+')');put('Time of day',P.day>.8||P.day<.22?'night':'day')}else put('Where','the game hadn’t finished loading')}catch{}
  put('Playing for',Math.round((performance.now()-since)/60000)+' minutes');put(OOPS.length>1?'Last errors':'Last error',OOPS.join(' | ')||'none seen');return L.join('\n')}
// pictures a second, counted over half a second. A page in the background draws none, so it gives up after a while
const speed=()=>new Promise(done=>{let n=0,a=0;const end=setTimeout(()=>done(''),3000),f=t=>{a||=t;if(t-a>500){clearTimeout(end);done(Math.round(n*1000/(t-a))+' pictures a second')}else{n++;requestAnimationFrame(f)}};requestAnimationFrame(f)});

// the animals keep quiet while you talk or listen back
const hush=()=>{if(soundOn()){quiet=true;toggleSound(false)}},unhush=()=>{if(quiet){quiet=false;toggleSound(true)}};
const busy=()=>state==='wait'||state==='rec';
function show(s=state){state=s;const any=!!(file||words.value.trim());mike.disabled=s==='wait';mike.textContent=s==='wait'?'Getting ready…':s==='rec'?'Stop':file?'Record again':'Record';play.hidden=!file||busy();
  D.classList.toggle('on',s==='rec');const can=any&&share().ok;go.disabled=busy()||!any;go.textContent=!any||can?'Send it':file?'Save the recording':'Copy it';save.hidden=busy()||!file||!can;
  for(const b of D.querySelectorAll('[data-kind]')){b.setAttribute('aria-pressed',b.dataset.kind===kind);b.disabled=busy()}more.hidden=kind!=='problem'}
const drop=()=>{clearInterval(clock);mic?.getTracks().forEach(t=>t.stop());mic=null};
// looked up again if something else goes wrong meanwhile, or the game was still loading. What's shown is always what's sent
let looking=0,again=0;async function fill(){clearTimeout(again);const me=++looking,early=!window.P,t=await look();if(me!==looking)return;seen=facts.textContent=t;if(early)refill(3000)}
const refill=(ms=600)=>{clearTimeout(again);again=setTimeout(()=>{if(!D.hidden&&kind==='problem')fill()},ms)};
function pickKind(k){kind=k;say(START[k]);show();if(k==='problem'){seen='';facts.textContent='Having a look…';fill()}}

// AAC in an .m4a plays everywhere. Where the browser can't record that, turn what it can record into a plain .wav
const M4A='audio/mp4;codecs=mp4a.40.2';
async function wav(blob){const C=window.AudioContext||window.webkitAudioContext,c=new C;let b;try{b=await c.decodeAudioData(await blob.arrayBuffer())}finally{c.close()}
  const R=16000,o=new OfflineAudioContext(1,Math.max(1,Math.ceil(b.duration*R)),R),s=o.createBufferSource();s.buffer=b;s.connect(o.destination);s.start();const d=(await o.startRendering()).getChannelData(0),n=d.length,v=new DataView(new ArrayBuffer(44+n*2)),w=(p,t)=>{for(let i=0;i<4;i++)v.setUint8(p+i,t.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,R,true);v.setUint32(28,R*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);return new Blob([v],{type:'audio/wav'})}

async function record(){const me=++turn;if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return say('This browser can’t record. Type it instead.');
  play.pause();show('wait');let m;try{m=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){if(me!==turn)return;show('idle');return say(e.name==='NotFoundError'?'No microphone found on this device. You can type it instead.':'The microphone is blocked. Allow it for this page in your browser’s site settings, or type it instead.')}
  if(me!==turn)return m.getTracks().forEach(t=>t.stop());
  mic=m;hush();const L=[],aac=MediaRecorder.isTypeSupported(M4A),r=rec=new MediaRecorder(m,aac?{mimeType:M4A,audioBitsPerSecond:64000}:{});
  r.ondataavailable=e=>e.data.size&&L.push(e.data);
  r.onstop=async()=>{drop();rec=null;unhush();if(me!==turn)return;show('wait');try{const raw=new Blob(L,{type:r.mimeType});if(!raw.size)throw 0;const b=aac?raw:await wav(raw);if(me!==turn)return;file={b,ext:aac?'m4a':'wav',type:aac?'audio/x-m4a':'audio/wav'};sent=false;URL.revokeObjectURL(url);play.src=url=URL.createObjectURL(b);
      show('idle');say(share().ok?'Listen back if you like, then send it to '+TO+'. You pick the app.':'Save it, then send the file to '+TO+'.')}catch{if(me!==turn)return;show('idle');say('That didn’t record. Try again.')}};
  r.start();t0=performance.now();show('rec');const tick=()=>{const s=(performance.now()-t0)/1000;say('Recording '+mmss(s)+' of '+mmss(MAX));if(s>=MAX)stop()};tick();clock=setInterval(tick,250)}
const stop=()=>{if(rec?.state==='recording')rec.stop()};

const named=ext=>{const s=who.value.trim().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'a-friend',d=new Date,p=v=>String(v).padStart(2,'0');return`pangaea-${kind}-${s}-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${ext}`};
const title=()=>(kind==='idea'?'An idea for':'A problem in')+' Desktop Pangaea'+(who.value.trim()?', from '+who.value.trim():'');
const note=()=>[title(),words.value.trim(),kind==='problem'&&add.checked?seen:''].filter(Boolean).join('\n\n');
// Some apps keep the recording and lose the words sent beside it, so with a recording the words go along as a small file
// too, wherever the phone allows that
function share(){const text=note(),long=text!==title(),t={title:title(),text},ok=d=>{try{return!!navigator.share&&(!d.files&&!navigator.canShare||!!navigator.canShare?.(d))}catch{return false}};if(!file)return{ok:ok(t),data:t};
  const a=new File([file.b],named(file.ext),{type:file.type}),one={files:[a],...t};if(long){const two={files:[a,new File([text],named('txt'),{type:'text/plain'})],title:title(),text:title()};if(ok(two))return{ok:true,data:two}}return{ok:ok(one),data:one}}
async function send(){play.pause();try{await navigator.share(share().data);sent=true;say('Passed to the app you picked. If it’s waiting there, press send.')}catch(e){if(e.name!=='AbortError')say(file?'That app wouldn’t take it. Save a copy and send the file instead.':'That app wouldn’t take it. Try another.')}}
async function copy(){try{await navigator.clipboard.writeText(note());return true}catch{return false}}
async function keep(){const extra=note()!==title(),a=document.createElement('a');a.href=url;a.download=named(file.ext);a.click();sent=true;const c=extra&&await copy();say('Saved to your downloads. Send that file to '+TO+(c?', and paste in the words, which are copied.':'.'))}

mike.onclick=()=>state==='rec'?stop():record();
go.onclick=async()=>{if(share().ok)return send();if(file)return keep();const c=await copy();sent||=c;say(c?'Copied. Paste it into a message to '+TO+'.':'This browser won’t copy it. Select the words and copy them yourself.')};
save.onclick=keep;words.oninput=()=>{sent=false;show()};add.onchange=()=>show();for(const b of D.querySelectorAll('[data-kind]'))b.onclick=()=>pickKind(b.dataset.kind);
who.onchange=()=>{try{localStorage.setItem('ideaName',who.value.trim())}catch{}};
play.onplay=hush;play.onpause=play.onended=unhush;
// what you'd written or recorded is still there when you come back, unless it has already gone
const open=k=>{if(sent){sent=false;file=null;words.value='';play.removeAttribute('src')}D.hidden=false;D.scrollTop=0;pickKind(k||kind);q('[data-kind='+kind+']').focus()};
const close=()=>{if(busy()){turn++;stop();drop();show('idle')}play.pause();D.hidden=true};
q('.ok').onclick=close;$('tellus').onclick=()=>open();
for(const k of['keydown','keyup'])D.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Escape')close()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
// a link ending in ?idea or ?problem opens straight here
{const p=new URLSearchParams(location.search);if(p.has('problem'))open('problem');else if(p.has('idea'))open('idea')}
