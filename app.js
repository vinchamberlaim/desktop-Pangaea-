// The game as an app: putting it on the home screen, sharing it, and keeping it up to date.
// Sharing gives someone the game, with a world of their own. Inviting a friend into your world is in crew.js.
// Runs before life.js, so that a camp brought over from the browser is in place before the game reads it.
import {drawQR} from './qr.js?v=1914300000';
const $=i=>document.getElementById(i),C=document.body.classList,D=$('app'),B=$('appB'),el=(t,x,c)=>{const e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e},btn=(x,f,c='wide')=>{const b=el('button',x,c);b.onclick=()=>f(b);return b};
const mode=m=>matchMedia(`(display-mode:${m})`).matches,framed=self!==top;
const inApp=!!navigator.standalone||mode('standalone')||mode('fullscreen')&&!document.fullscreenElement;
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
C.toggle('app',inApp);C.toggle('framed',framed);
const shut=()=>D.hidden=true,open=(t,...x)=>{$('appT').textContent=t;B.replaceChildren(...x);D.hidden=false;(B.querySelector('button')||$('appX')).focus()};
$('appX').onclick=shut;for(const k of['keydown','keyup'])D.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Escape')shut()});

/* ---------------- sharing ---------------- */
const link=location.origin+location.pathname.replace(/index\.html$/,'');
async function copy(t,b,done){try{await navigator.clipboard.writeText(t);b.textContent=done;return true}catch{return false}}
async function send(b){try{if(navigator.share){await navigator.share({title:'Desktop Pangaea',text:'A living piece of the Triassic for your phone',url:link});return}}catch(e){if(e.name==='AbortError')return}
  if(!await copy(link,b,'Link copied')){const p=el('p',link);p.style.overflowWrap='anywhere';b.replaceWith(p)}}
$('share').onclick=()=>{const c=el('canvas',undefined,'qr');c.hidden=true;c.setAttribute('role','img');c.setAttribute('aria-label','QR code for the game. Scan it with a phone’s camera to open it.');drawQR(c,link);
  open('Share the game',el('p','Scan this with a phone’s camera to get the game.'),c,btn(navigator.share?'Send the link':'Copy the link',send),...($('friends').hidden?[]:[el('p','They get a world of their own. To play in yours, use Friends instead.','hint')]))};

/* ---------------- installing ---------------- */
let ask=null;const can=on=>{$('install').hidden=$('get').hidden=!on;
  // the title has usually faded by the time the browser says yes, so it comes back once with the button
  if(on){$('top').classList.add('offer');const t=setInterval(()=>{if(loading())return;clearInterval(t);setTimeout(()=>$('top').classList.remove('offer'),16000)},500)}},loading=()=>!!$('load')&&!$('load').hidden;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;can(true)});
addEventListener('appinstalled',()=>{ask=null;can(false);shut()});
async function install(){if(ask){const a=ask;ask=null;can(false);await a.prompt();return}
  // an iPhone lets no page do this itself
  const o=el('ol');for(const t of['Tap Share, the square with an arrow. If you can’t see it, tap the three dots beside the address first.','Scroll down and tap Add to Home Screen.','Leave Open as Web App on if you see it, then tap Add.'])o.append(el('li',t));
  open('Put it on your home screen',o,...(Object.keys(kept()).length?[el('p','The icon starts with an empty world, because iPhones keep it apart from this page. To take your camp with you, copy it here, then open the icon and tap Bring my camp.'),btn('Copy my camp',async b=>{if(!await copy(MARK+JSON.stringify(kept()),b,'Copied. Now add the icon'))b.textContent='This browser wouldn’t copy it'})]:[]))}
$('install').onclick=$('get').onclick=install;
if(iOS&&!inApp&&!framed)can(true);

/* ---------------- bringing a camp from the browser to the icon on an iPhone ----------------
   Only the game's own things go: nothing from the other page on this site, and not the codes that let friends in */
const MARK='desktop-pangaea-camp:',OURS=/^(camp1|paint1|foodweb|seen|book|tame|left|stood)(pangaea)?$|^(mydesk|lasted|onfoot|self|gyro|byhimself|sound|aloud|skytold|ideaName|deaths|pangaea-name)$/;
function kept(){const o={};try{if(localStorage.getItem('camp1'))for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(OURS.test(k))o[k]=localStorage.getItem(k)}}catch{}return o}
const take=t=>{if(!t.startsWith(MARK))return null;try{const o=JSON.parse(t.slice(MARK.length)),L=Object.entries(o).filter(([k,v])=>OURS.test(k)&&typeof v==='string');return L.some(([k])=>k==='camp1')?L:null}catch{return null}};
// left here by the last page, which could not put it in place itself: the running game saves over it on the way out
try{const t=sessionStorage.getItem('bring');if(t){sessionStorage.removeItem('bring');for(const[k,v]of take(t)||[])localStorage.setItem(k,v)}}catch(e){console.error(e)}
if(iOS&&inApp){let done=false;try{done=!!localStorage.getItem('brought')||!!localStorage.getItem('camp1')}catch{}
  if(!done){const b=$('bring');b.hidden=false;b.onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch{}
    if(!take(t))return open('No camp copied yet',el('p','Open the game in the browser you played it in, tap Menu, Install, then Copy my camp. Then come back and tap Bring my camp again.'));
    try{localStorage.setItem('brought','1');sessionStorage.setItem('bring',t);location.reload()}catch{open('That didn’t fit',el('p','This phone has no room to keep the camp.'))}}}}

/* ---------------- always the newest version ----------------
   sw.js sees to it on opening. But an app left open for days only comes back to the front, so look again then */
if(!framed&&isSecureContext)navigator.serviceWorker?.register('sw.js',{updateViaCache:'none'}).catch(e=>console.error(e));
const HERE=(document.querySelector('script[src^="life.js"]').src.match(/v=(\d+)/)||[])[1],AWAY=+new URLSearchParams(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?location.search:'').get('away')||6e5;let left=0;
async function newer(){try{const r=await fetch('./',{cache:'no-store'}),v=r.ok&&(await r.text()).match(/life\.js\?v=(\d+)/);return!!v&&v[1]!==HERE}catch{return false}}
document.addEventListener('visibilitychange',async()=>{if(document.hidden){left=Date.now();return}if(!left||Date.now()-left<AWAY||!await newer()||document.hidden)return;
  // reload by itself only when there's nothing to interrupt
  if(!C.contains('walk')&&!C.contains('desk')&&![...document.querySelectorAll('.dlg,#paint')].some(d=>!d.hidden))return location.reload();
  if(D.hidden)open('There’s a newer version',el('p','Loading it takes a few seconds. Your camp and what you carry are kept.'),btn('Load it',()=>location.reload()),btn('Not now',shut,'wide plain'))});
