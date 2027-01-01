// Painting on rock with whatever you have: a finger, a whole hand, a chewed stick, a pointed stick, a mouthful of colour blown round your hand, and a wet thumb to rub out.
// A painting is kept as strokes, not as a picture: {t: tool, c: colour, s: seed, p: [x,y, x,y, ...] in thousandths of its width}.
// The same strokes always come out the same, so a painting can be stored small and sent to other phones. Only a painting of a remedy matters to the game (remedy.js). The rest are for fun.
import {PAINTS,DAB,SKILLS,level,learnt} from './rules.js?v=1878300000';
const {sin,cos,PI,hypot,min,max,floor}=Math;
export const PW=768,PH=512,TOOLS={finger:'Finger',palm:'Hand',stick:'Chewed stick',point:'Pointed stick',hand:'Blow round your hand',thumb:'Wet thumb'};
export const MOST=9000; // numbers in one painting, all strokes together
const rng=s=>{s=(s*7919+17)%2147483647||1;return()=>(s=(s*16807)%2147483647)/2147483647};
const K=PW/1000,WIDE={finger:14,stick:6,point:2.1,thumb:25,palm:8};
// how much paint a stroke uses, and how much practice it is
export function cost(k){if(k.t==='hand')return DAB.hand;if(k.t==='palm'&&k.p.length<4)return DAB.print;let l=0;for(let i=2;i<k.p.length;i+=2)l+=hypot(k.p[i]-k.p[i-2],k.p[i+1]-k.p[i-1]);return(l+12)*DAB[k.t]}
// one stretch of a stroke, from point i-1 to point i: a run of rough dabs, so it breaks up like paint on stone. A hand dragged along leaves the tracks of its fingers
function run(g,k,i){const p=k.p,palm=k.t==='palm';if(palm&&!i)return;const x1=p[i*2]*K,y1=p[i*2+1]*K,x0=i?p[i*2-2]*K:x1,y0=i?p[i*2-1]*K:y1,r=rng(k.s+i*31),thumb=k.t==='thumb',R=WIDE[k.t],l=hypot(x1-x0,y1-y0),n=max(1,Math.ceil(l/(R*(palm?.4:.22)))),ux=l?(y1-y0)/l:0,uy=l?(x0-x1)/l:0;
  g.save();g.globalCompositeOperation=thumb?'destination-out':'source-over';g.fillStyle=thumb?'#000':PAINTS[k.c].col;
  for(let j=1;j<=n;j++)for(let f=palm?-2:0;f<=(palm?2:0);f++){const t=j/n,x=x0+(x1-x0)*t+ux*f*15,y=y0+(y1-y0)*t+uy*f*15,q=R*(.78+.35*r());g.globalAlpha=thumb?.16:palm?.18+.3*r():.3+.3*r();g.beginPath();g.ellipse(x+(r()-.5)*R*.22,y+(r()-.5)*R*.22,q,q*(.7+.3*r()),r()*PI,0,2*PI);g.fill();
    if(!thumb&&R>3)for(let m=0;m<2;m++){const a=r()*2*PI,d=R*(.8+.55*r());g.globalAlpha=.3*r();g.fillRect(x+cos(a)*d,y+sin(a)*d,1+2*r(),1+2*r())}}g.restore()}
// a hand with its fingers spread, about 170 high. arm: with the wrist too
function spread(q,arm){q.lineCap='round';q.beginPath();q.ellipse(0,28,35,40,0,0,2*PI);q.fill();for(const[a,l,w,b]of[[-.34,66,15,-26],[-.12,80,16,-9],[.08,76,16,9],[.29,60,14,25]]){q.lineWidth=w;q.beginPath();q.moveTo(b,6);q.lineTo(b+sin(a)*l,2-cos(a)*l);q.stroke()}q.lineWidth=17;q.beginPath();q.moveTo(22,44);q.lineTo(66,6);q.stroke();if(arm){q.lineWidth=46;q.beginPath();q.moveTo(0,55);q.lineTo(0,105);q.stroke()}}
// blow a mouthful of colour round a hand held against the rock, or press on a painted one
function hand(g,k){const r=rng(k.s),x=k.p[0]*K,y=k.p[1]*K,S=230,c=document.createElement('canvas'),col=PAINTS[k.c].col;c.width=c.height=S*2;const q=c.getContext('2d');q.translate(S,S);q.fillStyle=q.strokeStyle=col;const turn=()=>{q.rotate((r()-.5)*.7);if(r()<.4)q.scale(-1,1)};
  if(k.t==='palm'){q.save();turn();spread(q);q.restore();q.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){q.globalAlpha=.7*r();const z=1+4*r()*r();q.fillRect((r()-.5)*220,(r()-.6)*220,z,z)}q.globalAlpha=.55;q.beginPath();q.ellipse(-4,32,13,17,.4,0,2*PI);q.fill();g.save();g.globalAlpha=.88;g.drawImage(c,x-S,y-S);g.restore();return}
  const h=q.createRadialGradient(0,0,30,0,0,S*.72);h.addColorStop(0,col);h.addColorStop(1,col+'00');q.globalAlpha=.62;q.fillStyle=h;q.fillRect(-S,-S,S*2,S*2);q.fillStyle=col;
  for(let i=0;i<2600;i++){const a=r()*2*PI,d=S*.95*Math.sqrt(-Math.log(1-r()*.98))*.46,z=1+2.6*r()*r();q.globalAlpha=.25+.55*r();q.fillRect(cos(a)*d,sin(a)*d,z,z)}
  q.globalAlpha=1;q.globalCompositeOperation='destination-out';turn();spread(q,1);g.drawImage(c,x-S,y-S)}
export function stroke(g,k){if(k.t==='hand'||k.t==='palm'&&k.p.length<4)hand(g,k);else for(let i=0;i<k.p.length/2;i++)run(g,k,i)}
export function redraw(g,L){g.clearRect(0,0,PW,PH);for(const k of L)stroke(g,k)}
function rock(g){const r=rng(5),N=64,L=new Float32Array(N*N).map(()=>r()),v=(x,y)=>{const i=floor(x),j=floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),w=b*b*(3-2*b),q=(m,n)=>L[(n&63)*N+(m&63)];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-w)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*w},d=g.createImageData(PW,PH);
  for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const a=v(x/90,y/60)*.5+v(x/31+9,y/24)*.28+v(x/9,y/8+5)*.14+v(x/2.3,y/2.3)*.08,e=Math.abs(v(x/70+20,y/45+3)-.5),m=max(0,v(x/120+40,y/120+7)-.52)*2.4,k=(.62+.55*a)*(1-min(1,m)*max(0,1-e*70)*.5),i=(y*PW+x)*4;d.data[i]=172*k;d.data[i+1]=139*k;d.data[i+2]=112*k;d.data[i+3]=255}g.putImageData(d,0,0)}

const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
// every colour there is, whether you have it, and where to get it
export function swatches(left,done){const lv=learnt('art',done),box=el('div','sw'),at=Object.keys(SKILLS.art.learn),next=at[lv];box.append(el('p','',SKILLS.art.n+', level '+level('art',done)+'. '+(next?'Keep painting to learn how to make more colours.':'You know every colour there is.')));
  for(const c in PAINTS){const P=PAINTS[c],r=el('div','swr'),d=el('i','dot'),t=el('div');d.style.background=P.col;if(!left(c))r.classList.add('none');t.append(el('b','',P.n),el('small','',P.where+(P.art>lv?' You’ll learn how at artist level '+at[P.art-1]+'.':'')));r.append(d,t);box.append(r)}return box}

// the page you paint on. open(strokes, kit), where kit is {left: {colour: how much}, stick, point: whether you have them, done: practice so far, end(strokes, left, practice)}
export function easel(){const $=i=>document.getElementById(i),box=$('paint'),C=$('rock'),P=$('pigment'),W=$('paintWhere'),g=P.getContext('2d');for(const c of[C,P]){c.width=PW;c.height=PH}let L=[],tool='finger',col='charcoal',kit=null,old=0,drawn=false,hint='';const on={};
  const size=()=>[...L,...Object.values(on)].reduce((s,k)=>s+k.p.length+6,0),full=()=>size()>MOST,dry=()=>tool!=='thumb'&&!(kit.left[col]>0);
  const have=t=>t==='stick'?kit.stick:t==='point'?kit.point:true;
  const spot=e=>{const r=P.getBoundingClientRect();return[Math.round(min(1,max(0,(e.clientX-r.left)/r.width))*1000),Math.round(min(1,max(0,(e.clientY-r.top)/r.height))*1000*PH/PW)]};
  function bar(){const B=$('paintBar');B.replaceChildren();const but=(txt,f,p,o={})=>{const b=el('button',o.dot?'dot':'',o.dot?'':txt);b.setAttribute('aria-label',txt);b.title=txt;if(p!==undefined)b.setAttribute('aria-pressed',p);if(o.dot)b.style.background=o.dot;if(o.none)b.classList.add('none');b.disabled=!!o.off;b.onclick=()=>{hint='';f();bar()};B.append(b)};
    for(const c in PAINTS){const n=PAINTS[c].n,h=kit.left[c]>0;but(n+(h?'':', none left'),()=>{if(!h){hint=n+'. '+PAINTS[c].where;return}col=c;if(tool==='thumb')tool='finger'},c===col&&tool!=='thumb',{dot:PAINTS[c].col,none:!h})}
    for(const t in TOOLS)but(TOOLS[t],()=>{if(!have(t)){hint=t==='stick'?'Pick up a stick first.':'You need a sharp spear, or a stick and a knife to sharpen it.';return}tool=t},t===tool,{none:!have(t)});
    but('Colours',()=>{W.replaceChildren(swatches(c=>kit.left[c]>0,kit.done));const b=el('button','','Back to the rock');b.onclick=()=>W.hidden=true;W.append(b);W.hidden=false;W.scrollTop=0});but('Undo',()=>{const k=L.pop();if(L.length<old)old=L.length;else if(k.t!=='thumb')kit.left[k.c]+=cost(k);redraw(g,L)},undefined,{off:!L.length});but('Done',close);
    $('paintSay').textContent=hint||(full()?'There’s no room for any more on this rock.':dry()?'You’ve run out of '+PAINTS[col].n.toLowerCase()+'.':tool==='palm'?'Tap to leave a handprint, or drag to smear.':'')}
  const finish=k=>{L.push(k);if(k.t!=='thumb')kit.left[k.c]=max(0,kit.left[k.c]-cost(k))};
  P.addEventListener('pointerdown',e=>{if(e.button>0||full()||dry()){bar();return}e.preventDefault();try{P.setPointerCapture(e.pointerId)}catch{}const k={t:tool,c:col,s:1+floor(Math.random()*99999),p:spot(e)};if(tool==='hand'){finish(k);hand(g,k);bar();return}on[e.pointerId]=k;run(g,k,0)});
  P.addEventListener('pointermove',e=>{const k=on[e.pointerId];if(!k||full())return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const[x,y]=spot(q),n=k.p.length;if(hypot(x-k.p[n-2],y-k.p[n-1])<(k.t==='palm'&&n<4?16:5)||k.t!=='thumb'&&cost(k)>=kit.left[k.c])continue;k.p.push(x,y);run(g,k,k.p.length/2-1)}});
  const up=e=>{const k=on[e.pointerId];if(!k)return;delete on[e.pointerId];finish(k);
    // a painting made with two fingers at once is kept one stroke after the other, so show it that way too
    if(!Object.keys(on).length)redraw(g,L);bar()};P.addEventListener('pointerup',up);P.addEventListener('pointercancel',up);
  function close(){if(box.hidden)return;for(const i in on){finish(on[i]);delete on[i]}box.hidden=W.hidden=true;const f=kit;f.end(L,f.left,L.slice(old).reduce((s,k)=>s+(k.t==='thumb'?0:cost(k)/(DAB[k.t]<1?DAB[k.t]:1)),0))}
  return{open(strokes,k){L=structuredClone(strokes);old=L.length;kit=k;hint='';if(!(kit.left[col]>0))col=Object.keys(PAINTS).find(c=>kit.left[c]>0)||col;if(!have(tool)||tool==='thumb')tool='finger';if(!drawn){rock(C.getContext('2d'));drawn=true}redraw(g,L);box.hidden=false;W.hidden=true;bar()},close,get isOpen(){return!box.hidden}}}
