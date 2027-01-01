// Playing with friends, as the page shows it: inviting with a QR code, joining from one, the list of who is here, and the compass strip.
// Friends, the team and who is online are in friends.js, and take up the other page of the same panel.
// Who runs which animal is in net.js, and what friends look like in the world is in life.js.
import {RELAY} from './relay.js?v=1915300000';
import {drawQR} from './qr.js?v=1915300000';
import {cleanName,keeper} from './net.js?v=1915300000';
import {friends,madeUp} from './friends.js?v=1915300000';
import {draw as mark,name as called,TRACK} from './track.js?v=1915300000';
// one colour each, for the name over a friend's head, the dot on the map and the mark on the compass
export const COLOURS=['#ffb079','#8fd3ff','#c8e87a','#ffd76a','#e3a8ff','#7fe6c4','#ff9db0','#cfd6e6'],colour=n=>COLOURS[(n-1)%8];
const {PI,atan2,abs,hypot,round,min,max}=Math;
const wrap=a=>atan2(Math.sin(a),Math.cos(a)),NAMES=['N','NE','E','SE','S','SW','W','NW'],LONG=['north','north-east','east','south-east','south','south-west','west','north-west'];
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},read=k=>{try{return localStorage.getItem(k)||''}catch{return''}};
// a room's name is all it takes to get in, so it is long and random
const code=()=>[...crypto.getRandomValues(new Uint8Array(20))].map(v=>'abcdefghijkmnpqrstuvwxyz23456789'[v&31]).join('');

export function crew({$,on:here,tell,metres,me,menu}){
  const at=new URL(location.href),q=at.searchParams,home=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),test=home?q.get('relay')||'':'',relay=/^wss?:\/\//.test(test)?test:RELAY,on=here&&!!relay;
  let own=read('pangaea-own');if(on&&!/^[a-z0-9]{20}$/.test(own))save('pangaea-own',own=code());let id=read('pangaea-id');if(on&&!/^[a-z0-9]{20}$/.test(id))save('pangaea-id',id=code());
  // the link you came in on: a friend's world, or your own after a reload
  const asked=on&&/^[a-z0-9-]{12,48}$/.test(q.get('with')||'')?q.get('with'):'',guest=!!asked&&asked!==own,box=$('crew'),body=$('crewB'),el=(t,x,c)=>{const e=document.createElement(t);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e};
  let NET=null,name=cleanName(read('pangaea-name')),said='',shown='',page='invite',folk=null,line=0;if(!name){name=on?madeUp():'Player';if(on)save('pangaea-name',name)}
  const link=c=>{const u=new URL(location.pathname,location.origin);u.searchParams.set('with',c);if(test)u.searchParams.set('relay',test);return u.href},stay=c=>{const u=new URL(location.href);c?u.searchParams.set('with',c):u.searchParams.delete('with');history.replaceState(null,'',u)};
  const open=p=>{page=p;menu(false);box.hidden=false;draw();(body.querySelector('button')||$('crewX')).focus()},shut=()=>{box.hidden=true;folk?.show()};
  const btn=(x,f,c='wide')=>{const b=el('button',x,c);b.onclick=f;return b};
  function naming(){const l=el('label','Your name'),i=el('input');i.maxLength=16;i.autocomplete='nickname';i.value=name;i.onchange=()=>{name=i.value=cleanName(i.value)||madeUp();save('pangaea-name',name);if(NET?.on)NET.rename();folk?.me()};l.append(i);return l}
  async function share(u,b){try{if(navigator.share){await navigator.share({title:'Desktop Pangaea',text:'Come and join me in the Triassic',url:u});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(u);b.textContent='Link copied'}catch{const p=el('p',u);p.style.overflowWrap='anywhere';b.replaceWith(p)}}
  const players=()=>[...NET.peers.values()].filter(p=>!keeper(p.n));
  const STATE={off:'',connecting:'Connecting…',joining:'Coming into the world…',on:'',lost:'The connection dropped. You can carry on, and it will keep trying.',full:'This world is full.',elsewhere:'You opened this world again somewhere else, so it stopped here.'};
  function list(){const u=el('ul');u.id='crewL';const add=(t,c,s,p)=>{const l=el('li'),d=el('i');d.style.background=c;l.append(d,el('b',t),el('small',s));if(p?.line)l.append(folk.asker('Add friend','friend',p.line,p.line));u.append(l)};add(name+' (you)',colour(max(1,NET.n)),me()?'On foot':'Looking down from above');const m=me();for(const p of players())if(p.ok)add(p.name,colour(p.n),!p.awake?'Away':!knows(p)?'':p.walk?m?metres(hypot(p.x-m.x,p.z-m.z))+' m from you':'On foot':'Looking down from above',knows(p)?null:p);return u}
  // where somebody is shows only to their friends and team: on the map, the compass, the sky view and the list of places
  const knows=p=>!!folk?.knows(p.n);
  // a friend or teammate who can't get up: you're told by itself, once, wherever they are. Two seconds first, as small hunters can pull somebody over for a moment, and a minute up before it is news again
  function lies(p){const t=performance.now(),d=p.walk&&['crawl','limp','lame'].includes(p.st);if(!d){p.downAt=0;if(p.toldDown&&t-p.lastDown>60e3)p.toldDown=0;return}p.downAt||=t;p.lastDown=t;if(p.toldDown||t-p.downAt<2000||!knows(p))return;p.toldDown=1;const m=me();tell(p.name+' is hurt and can’t get up'+(m&&!m.dead?', '+metres(hypot(p.x-m.x,p.z-m.z))+' m away. The compass shows the way.':'.'),7000)}
  function draw(){if(!on)return;const T=$('crewT'),B=[],st=NET?.state||'off',live=NET&&st!=='off';shown=key();
    if(guest&&!live){T.textContent='Join your friend';B.push(el('p','You’ll be in the same world, with the same animals, and can do everything they can. Your own camp stays as you left it.'),naming(),btn('Join them',()=>{enter(asked);draw()}),btn('Play on my own',()=>{location.href=location.pathname+(test?'?relay='+encodeURIComponent(test):'')},'wide plain'))}
    else if(page==='friends'){T.textContent='Friends';B.push(folk.view(),naming(),btn('Invite with a code or link',()=>{page='invite';draw()},'wide plain'))}
    else{T.textContent=guest?'Playing together':'Invite a friend';const u=link(guest?asked:own);if(!live){B.push(el('p','Your friend scans a code and comes into your world, wherever they are. They can do everything you can, so only share it with people you trust.'),naming(),btn('Show the code',()=>{enter(own);draw()}))}
      else{if(STATE[st])B.push(el('p',STATE[st],'state'));if(st==='on'||st==='joining'||st==='lost'||st==='connecting'){const c=el('canvas');c.id='qr';c.hidden=true;c.setAttribute('role','img');c.setAttribute('aria-label','QR code. Scan it with a phone’s camera to join this world.');drawQR(c,u);B.push(c);const b=btn(navigator.share?'Send the link':'Copy the link',()=>share(u,b));B.push(b)}
        if(st==='on'){B.push(el('h3','Here now'),list());if(players().some(p=>p.ok&&!knows(p)))B.push(el('p','The map and compass show only friends and your team.','hint'))}B.push(naming());if(st==='full'||st==='elsewhere')B.push(btn('Try again',()=>enter(guest?asked:own)));
        B.push(btn(guest?'Leave this world':'Stop playing together',()=>{NET.leave();stay('');if(guest)location.href=location.pathname+(test?'?relay='+encodeURIComponent(test):'');else draw()},'wide plain'));
        if(!guest)B.push(btn('Make a new code',()=>{NET.leave();save('pangaea-own',own=code());enter(own);draw()},'wide plain'),el('p','A new code stops the old one letting anyone in.','hint'))}}
    if(page!=='friends'&&(!guest||live))B.push(btn('Friends and who’s online',()=>{page='friends';draw()},'wide plain'));body.replaceChildren(...B);folk?.show()}
  const key=()=>[NET?.state,NET?.n,...(NET?players().map(p=>p.name+p.ok+p.awake+p.walk+p.line+knows(p)):[])].join();
  function enter(c){if(guest)try{sessionStorage.setItem('pangaea-in',c)}catch{}stay(c);NET.join(c,relay,id)}
  if(on){for(const b of['invite','friends']){$(b).hidden=false;$(b).onclick=()=>open(b)}$('crewX').onclick=shut;
    const F=$('friends').lastElementChild;folk=friends({relay,name:()=>name,room:()=>NET&&NET.state!=='off'?NET.room:'',seat:()=>NET?.n||0,pass:()=>NET?.pass||'',line:k=>{line=k;if(NET?.on)NET.rename()},host:()=>{if(!NET.on&&!['connecting','joining','lost'].includes(NET.state))enter(guest?asked:own);return NET.room},go:c=>{if(NET?.on&&NET.room===c)return;if(c===own&&!guest){enter(own);return}try{sessionStorage.setItem('pangaea-in',c)}catch{}location.href=link(c)},tell,code,read,save,el,btn,asked:n=>{F.textContent=n?'Add friends ('+n+')':'Add friends'}});setInterval(()=>{if(!box.hidden&&page!=='friends'&&NET&&key()!==shown&&!body.contains(document.activeElement?.closest?.('input')))draw()},1000)}

  /* ---------------- the compass strip ----------------
     A flat tape, as on an aeroplane's display: what is straight ahead is in the middle, and friends are marked where you'd turn to face them */
  const C=$('compass'),g=C.getContext('2d'),SPAN=PI/3;let was='',nextSay=0;
  // H: the places you are keeping track of, your own fire first
  function strip(m,L,H=[]){if(m.dead){C.hidden=true;return}C.hidden=false;const to=p=>({p,d:hypot(p.x-m.x,p.z-m.z),a:wrap(atan2(p.x-m.x,m.z-p.z)+m.yaw)}),P=L.filter(p=>p.walk&&knows(p)).map(to).sort((a,b)=>a.d-b.d),F=H.map(to).sort((a,b)=>(b.p.home||0)-(a.p.home||0)||a.d-b.d),w=C.clientWidth,h=P.length||F.length?46:26,k=min(3,devicePixelRatio||1),face=-m.yaw,sig=[round(wrap(face)*w),w,k,...F.map(q=>q.p.k+q.p.lit+metres(q.d)+':'+round(q.a*w)),...P.map(q=>q.p.n+q.p.name+metres(q.d)+':'+round(q.a*w))].join();if(sig===was)return;was=sig;
    if(C.width!==round(w*k)||C.height!==round(h*k)){C.width=round(w*k);C.height=round(h*k);C.style.height=h+'px'}C.classList.toggle('two',h>30);g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h);g.fillStyle='rgba(24,27,22,.72)';g.beginPath();g.roundRect(0,0,w,h,10);g.fill();g.textAlign='center';g.textBaseline='middle';
    const X=a=>w/2+a/SPAN*(w/2);for(let i=0;i<24;i++){const a=wrap(i*PI/12-face);if(abs(a)>SPAN)continue;const x=X(a),big=i%3===0;g.globalAlpha=min(1,(SPAN-abs(a))/.16);g.fillStyle=i===0?'#ff9c80':'#f3ecdc';if(big){g.font=(i%6===0?'700 17px':'500 14px')+' "Alegreya Sans",sans-serif';g.fillText(NAMES[i/3],x,15)}else g.fillRect(x-.75,11,1.5,7)}g.globalAlpha=1;g.fillStyle='#f3ecdc';g.beginPath();g.moveTo(w/2-5,0);g.lineTo(w/2+5,0);g.lineTo(w/2,6);g.fill();
    const used=[];g.font='700 13px "Alegreya Sans",sans-serif';
    // fires and your own bodies have a picture and no words. The first on each side that you'd have to turn to gets the arrow, and a few more wait beside it
    const side={'1':0,'-1':0},far=[],free=(a,b)=>!used.some(([l,r])=>a<r+1&&b>l-1),
      tag=(x,q,s)=>{const more=s?22*(min(3,side[s])-1):0;const t=metres(q.d)+' m',tw=g.measureText(t).width;for(const k of s?[-s]:[1,-1]){const l=k>0?x+12+more:x-12-more-tw;if(l<4||l+tw>w-4||!free(l,l+tw))continue;g.fillStyle=q.p.k==='body'?TRACK.bone:q.p.lit?TRACK.warm:TRACK.cold;g.textAlign='left';g.fillText(t,l,35);used.push([l,l+tw]);return}};
    for(const q of F)if(abs(q.a)<=SPAN*.93){q.x=min(w-12,max(12,X(q.a)));used.push([q.x-10,q.x+10])}else far.push(q);
    for(const q of far){const s=Math.sign(q.a)||1,n=side[s]++;if(n>2)continue;const x=w/2+s*(w/2-20-n*22);mark(g,q.p,x,34,.9);used.push([x-10,x+10]);if(!n){g.fillStyle=q.p.k==='body'?TRACK.red:q.p.k==='star'?TRACK.star:q.p.lit?TRACK.warm:TRACK.cold;g.beginPath();g.moveTo(x+s*18,34);g.lineTo(x+s*11,28);g.lineTo(x+s*11,40);g.fill()}q.x=x;q.s=s}
    // with several waiting at one side, a distance belongs to nobody in particular, unless they are all about as far
    const alike=s=>{const L=far.filter(q=>q.s===s).map(q=>q.d);return max(...L)-min(...L)<max(...L)*.15+.5};
    for(const q of F)if(q.x!==undefined&&(!q.s||side[q.s]===1||q.x===w/2+q.s*(w/2-20)&&alike(q.s)))tag(q.x,q,q.s);for(const q of[...F].reverse())if(q.x!==undefined&&!q.s)mark(g,q.p,q.x,34,.9);
    for(const{p,d,a}of P){const off=abs(a)>SPAN*.93,s=Math.sign(a)||1,x=off?w/2+s*(w/2-8):X(a),t=p.name+' '+metres(d)+' m',tw=g.measureText(t).width;g.fillStyle=colour(p.n);g.beginPath();if(off){g.moveTo(x+s*5,34);g.lineTo(x-s*3,28);g.lineTo(x-s*3,40)}else{g.moveTo(x,23);g.lineTo(x-5,30);g.lineTo(x+5,30)}g.fill();const l=off?(s>0?x-7-tw:x+7):min(w-tw-4,max(4,x-tw/2));if(used.some(([a,b])=>l<b+6&&l+tw>a-6))continue;used.push([l,l+tw]);g.textAlign='left';g.fillText(t,l,off?34:38)}
    if(performance.now()>nextSay){nextSay=performance.now()+3000;const f=LONG[((round(face/(PI/4))%8)+8)%8];C.setAttribute('aria-label','Facing '+f+'. '+[...F.slice(0,4).map(q=>({...q,p:{name:called(q.p)+(q.p.k==='body'||q.p.k==='star'?'':q.p.lit?', burning,':q.p.k==='wild'?', probably out,':', cold,')}})),...P].map(({p,d,a})=>p.name+' is '+metres(d)+' metres away, '+(abs(a)<.4?'ahead':abs(a)>2.6?'behind you':a>0?'to your right':'to your left')+'.').join(' '))}}

  return{guest,knows,lies,get line(){return line},left(p){folk?.left(p.n)},came(p){setTimeout(()=>{if(NET.peers.get(p.n)===p&&p.awake&&p.line&&!knows(p))tell('Add '+p.name+' as a friend to see each other on the map',6000)},7000)},get folk(){return folk},get name(){return name},world:guest?'-'+asked:'',strip,on,
    start(n){NET=n;if(!on||!asked)return;let back=!guest;try{back||=sessionStorage.getItem('pangaea-in')===asked}catch{}if(back)enter(asked);else open('invite')},
    changed(s){folk?.me();if(!box.hidden&&page!=='friends')draw();else folk?.show();if(s==='lost'&&said!=='lost')tell(STATE.lost,6000);if(s==='on'&&said==='lost')tell('Connected again',3000);if(s==='full'||s==='elsewhere')tell(STATE[s],8000);said=s},
    differs(p){tell('Your friend has a different version of the game. Both of you need to reload the page.',12000)}}}
