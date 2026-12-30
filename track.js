// Places to find again: the campfires you have made or tended, in this life and the ones before, your own dead bodies, and wild fires you have noticed.
// What there is to find, and which of them you have picked, is kept in camp.js. Here is how it looks: the pictures the compass and the maps share, the marks over the view from above, and the list you pick from.
const {PI,sin,cos,atan2,hypot,min,max,abs,round,floor}=Math,$=i=>document.getElementById(i);
export const TRACK={red:'#e0452b',bone:'#fbf3df',cold:'#a9b0b4',warm:'#ffb067',wild:'#ff5a2a',water:'#8fd4f0',edge:34}; // edge: how close to the side of the screen a mark can be, in pixels

// a small flame over two crossed sticks, so that a cold one can't be taken for a drop of water. 18 high at s = 1
export function flame(g,x,y,lit,s=1){g.save();g.translate(x,y);g.scale(s,s);const f=(s,y,c)=>{g.beginPath();g.moveTo(0,y-9*s);g.bezierCurveTo(1.5*s,y-4*s,6.5*s,y-2*s,6*s,y+3*s);g.bezierCurveTo(5.5*s,y+9*s,-5.5*s,y+9*s,-6*s,y+3*s);g.bezierCurveTo(-6*s,y,-3*s,y-s,-3*s,y-4*s);g.bezierCurveTo(-s,y-4*s,0,y-6*s,0,y-9*s);g.fillStyle=c;g.fill()};
  const up=lit?0:5;g.lineWidth=lit?2.5:3;g.lineCap='round';g.strokeStyle=lit?'#b98a5c':TRACK.cold;for(const k of[1,-1]){g.beginPath();g.moveTo(-7*k,5-up*1.7);g.lineTo(7*k,9-up*.6);g.stroke()}if(lit){f(.95,-2,'#ff7a1f');f(.48,.5,'#ffe07a')}g.restore()}
// a red dot with a skull in it. 20 across at s = 1
export function skull(g,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=TRACK.red;g.beginPath();g.arc(0,0,10,0,7);g.fill();g.fillStyle=TRACK.bone;g.beginPath();g.arc(0,-1.5,6,0,7);g.fill();g.fillRect(-3.3,2.500,6.6,4.500);g.fillStyle=TRACK.red;for(const k of[1,-1]){g.beginPath();g.arc(2.4*k,-1,1.7,0,7);g.fill()}g.fillRect(-.5,4.200,1,2.800);g.restore()}
// a tree with its top alight, or bare and black once it has probably gone out
function tree(g,x,y,lit,s=1){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=lit?'#8a5a34':TRACK.cold;g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(0,10);g.lineTo(0,lit?2:-9);if(!lit){g.moveTo(0,1);g.lineTo(5.5,-5);g.moveTo(0,-1);g.lineTo(-5.500,-6)}g.moveTo(-4,10);g.lineTo(4,10);g.stroke();g.restore();if(lit)for(const[a,b,k]of[[-5,0,.55],[5,0,.55],[0,-3,.8]]){g.save();g.translate(x+a*s,y+b*s);g.scale(s*k,s*k);g.fillStyle=TRACK.wild;g.beginPath();g.moveTo(0,-10);g.quadraticCurveTo(8,0,5,6);g.quadraticCurveTo(0,10,-5,6);g.quadraticCurveTo(-8,0,0,-10);g.fill();g.fillStyle='#ffd65c';g.beginPath();g.arc(0,3,3,0,7);g.fill();g.restore()}}
// a drop of water, the same as on the bar that shows how much is in you
export function drop(g,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=TRACK.water;g.beginPath();g.moveTo(0,-10);g.bezierCurveTo(4,-4,7,-.5,7,3);g.bezierCurveTo(7,11.5,-7,11.5,-7,3);g.bezierCurveTo(-7,-.5,-4,-4,0,-10);g.fill();g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(-2.6,3.6,1.3,2.5,.3,0,7);g.fill();g.restore()}
export const tint=m=>m.k==='body'?TRACK.bone:m.k==='water'?TRACK.water:m.lit?TRACK.warm:TRACK.cold;
export const draw=(g,m,x,y,s=1)=>m.k==='water'?drop(g,x,y,s):m.k==='body'?skull(g,x,y,s):m.k==='wild'?tree(g,x,y,m.lit,s):flame(g,x,y,m.lit,s);
export const name=m=>m.k==='water'?'Water to drink':m.k==='body'?'Your body':m.k==='wild'?'Wild fire':(m.old?'Old ':'Your ')+(m.camp?'camp':'fire');
// the same with a dark ring behind it, to stand out on a map
function badge(g,m,x,y,s){g.fillStyle='rgba(20,23,18,.88)';g.beginPath();g.arc(x,y,13*s,0,7);g.fill();draw(g,m,x,y,s)}
const picture=(m,px)=>{const c=document.createElement('canvas'),k=min(3,devicePixelRatio||1);c.width=c.height=px*k;c.style.width=c.style.height=px+'px';c.setAttribute('aria-hidden','true');badge(c.getContext('2d'),m,px*k/2,px*k/2,px*k/27);return c};

/* G: marks(): everything there is to find, pick(mark): its on has been changed, days(mark): game days since it was left, me(), metres(d), project(x,z): where on the screen a place is as [x, y, behind you], view(): is the view from above up */
export function track(G){
  const box=$('track'),list=$('trackB'),over=$('marks'),on=()=>G.marks().filter(m=>m.on),live=new Map;
  const WAY=['north','north-east','east','south-east','south','south-west','west','north-west'];
  const when=m=>{const d=floor(G.days(m));return d<1?'Less than a day ago':d===1?'A day ago':d+' days ago'};
  function rows(){const e=G.me(),here=e&&!e.dead,far=m=>here?hypot(m.x-e.x,m.z-e.z):0,L=G.marks().map(m=>({m,d:far(m)})).sort((a,b)=>here?a.d-b.d:(b.m.t||0)-(a.m.t||0));
    $('trackN').textContent=L.length?'Tap one to show it or hide it. A body stays until you find it.':'Nothing to find yet. Fires you make turn up here, and so do your bodies.';
    list.replaceChildren(...L.map(({m,d})=>{const b=document.createElement('button'),t=document.createElement('span'),n=document.createElement('b'),s=document.createElement('small'),c=document.createElement('i');b.className='tr';b.setAttribute('aria-pressed',!!m.on);n.textContent=name(m);
      const a=atan2(m.x-(e?.x||0),(e?.z||0)-m.z);s.textContent=(here?G.metres(d)+' m '+WAY[(round(a/(PI/4))+8)%8]:when(m))+(m.k==='body'||m.k==='water'?'':m.lit?', burning':m.k==='wild'?', probably out':', cold');
      t.append(n,s);b.append(picture(m,46),t);c.className='tk';c.setAttribute('aria-hidden','true');b.append(c);b.onclick=()=>{const v=!m.on;m.on=v?1:0;G.pick(m);b.setAttribute('aria-pressed',v)};return b}))}
  const open=()=>{rows();box.hidden=false;(list.querySelector('button')||box.querySelector('.ok')).focus({preventScroll:true})},shut=()=>{box.hidden=true};
  box.querySelector('.ok').onclick=shut;
  for(const i of['find','findsky'])$(i).onclick=()=>{G.menu();open()};
  // a tap on the compass opens it too. The strip itself lets touches through, so that you can still start a drag there to look round
  let p=null;addEventListener('pointerdown',e=>{const c=$('compass'),r=c.hidden||!G.me()?null:c.getBoundingClientRect();p=r&&!e.button&&!e.target.closest?.('button,.dlg,#ringback,#drawer')&&e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom+4?{id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}:null},true);
  addEventListener('pointerup',e=>{const q=p;p=null;if(q&&q.id===e.pointerId&&e.timeStamp-q.t<400&&hypot(e.clientX-q.x,e.clientY-q.y)<10&&!document.querySelector('.dlg:not([hidden])'))setTimeout(open)},true);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){e.stopImmediatePropagation();shut()}},true);

  // two that would lie on top of each other, such as a camp and whoever died in it, stand side by side
  const aside=(L,x,y,gap,max_)=>{for(let i=0;i<8&&L.some(q=>hypot(q[0]-x,q[1]-y)<gap*.8);i++)x+=x+gap>max_?-gap*(i+1):gap;L.push([x,y]);return x};
  // over the view from above. One that is out of sight waits at the side of the screen it is off
  function frame(){const show=G.view();if(!show){if(!over.hidden){over.hidden=true;over.replaceChildren();live.clear()}return}over.hidden=false;const L=on(),P=[],had=new Set(live.keys());
    for(const m of L){const key=m.k+m.x+','+m.z;had.delete(key);let o=live.get(key);if(!o||o.lit!==m.lit){o?.c.remove();o={c:picture(m,38),lit:m.lit};over.append(o.c);live.set(key,o)}
      const W=innerWidth,H=innerHeight,e=TRACK.edge;let[x,y,back]=G.project(m.x,m.z);x-=W/2;y-=H/2;if(back){const l=hypot(x,y)||1;x*=4e3/l;y*=4e3/l}const f=max(abs(x)/(W/2-e),abs(y)/(H/2-e));if(f>1){x/=f;y/=f}x=aside(P,x+W/2,y+H/2,34,W-e+1)-W/2;o.c.style.transform='translate('+(x+W/2-19).toFixed(1)+'px,'+(y+H/2-19).toFixed(1)+'px)';o.c.style.opacity=f>1?.75:1}
    for(const k of had){live.get(k).c.remove();live.delete(k)}}
  // on the little map, 208 across. px and pz turn a place into a spot on it. Anything further off waits at the edge
  function map(g,px,pz,s){const P=[],e=13*s;for(const m of on()){const x=min(208-e,max(e,px(m.x))),y=min(208-e,max(e,pz(m.z)));badge(g,m,aside(P,x,y,e*1.8,209-e),y,s)}}
  return{open,shut,frame,map,on}}
