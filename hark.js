// Stopping to listen. Stand still and you hear further, and each sound shows for a moment where it came from: a ring there. If it's to the side the ring is at that edge of the screen, and the further behind you it is, the lower down it goes, until right behind you is the middle of the bottom.
// Listen for one sort of creature and you hear that sort much further off, but everything else goes faint, and that may be the thing creeping up on you.
// It decides nothing about what makes a sound: life.js asks how well each one is heard, and says where it was.
const {hypot,min,max,round,abs,sign,PI}=Math;
// gain: how much louder than usual. reach: how much further off feet are worth hearing. rest: what's left of everything you aren't listening for
export const EAR={all:1.7,one:2.8,rest:.35,settle:.8,step:.02,lasts:2.4,most:16};
export const SORTS={hunter:{n:'Hunters',c:'#ff7a5c'},plant:{n:'Big plant eaters',c:'#9fd07a'},small:{n:'Small animals',c:'#f4d35e'},water:{n:'Water animals',c:'#6fb7e6'}};
// where on the screen to show something out of view. a: how far you'd have to turn to face it, right is more than 0. half: how far you can see to each side
export const edge=(a,half)=>{const t=min(1,max(0,(abs(a)-half)/(PI-half))),s=sign(a)||1;return t<.5?{x:.94*s,y:-1.3*t,z:0}:{x:.94*s*(2-2*t),y:-.65,z:0}};
// b: an animal. The sort is what a person could go by, not what the animal really is related to
export const sortOf=b=>{const m=b.row[2];return b.P.man?'':b.dom==='amph'||b.P.swim?'water':m<1.1?'small':b.P.diet==='meat'?'hunter':'plant'};
export function hark({cv,screen,turned,half,still,me,tell}){
  const g=cv.getContext('2d'),where=v=>{const a=turned(v),w=half();return abs(a)<w?screen(v):edge(a,w)};let L=[],on=null,x=0,z=0,t=0,wait=0,shown=0;
  const ready=()=>!!on&&t>EAR.settle,stop=say=>{if(!on)return;on=null;if(say)tell('You stop listening.',1500)};
  // a dot where it is and a ring opening from it, dark-edged so that it shows against sky and leaves alike
  function draw(W,H,dt){const calm=still();for(const m of L){m.t+=dt;const u=min(1,m.t/EAR.lasts),p=where(m.at),X=(max(-.94,min(.94,p.x))+1)/2*W,Y=(1-max(-.9,min(.9,p.y)))/2*H,r=W*(.022+.05*m.k),a=min(1,m.t*8)*(1-u)*(.55+.45*min(1,m.k*2));
      for(const[c,w]of[['#181b16',9],[m.c,5]]){g.globalAlpha=a;g.strokeStyle=g.fillStyle=c;g.lineWidth=w;g.beginPath();g.arc(X,Y,r*.45+(w-5)/2,0,2*PI);g.fill();g.beginPath();g.arc(X,Y,r*(calm?1.8:1+1.4*u),0,2*PI);g.stroke()}}
    L=L.filter(m=>m.t<EAR.lasts);g.globalAlpha=1}
  return{sorts:SORTS,get on(){return ready()?on:null},get want(){return on},stop,
    start(k){const e=me();if(!e||e.dead)return;on=k;t=0;x=e.x;z=e.z;L=[];tell(k==='all'?'You stand still and listen. Walk to stop.':'You listen for '+SORTS[k].n.toLowerCase()+' and little else. Walk to stop.',4000)},
    // how well a sound is heard. b: the animal that made it, if one did
    gain:b=>!ready()?1:on==='all'?EAR.all:b&&sortOf(b)===on?EAR.one:EAR.rest,
    // k: how strong it is by the time it gets here, 0 to 1. at: where, in the scene. Faint ones are smaller and paler
    heard(kind,b,k,at){if(!ready()||on!=='all'&&(!b||sortOf(b)!==on))return;if(L.length>=EAR.most)L.shift();L.push({at:at.clone(),k:min(1,k),c:b&&SORTS[sortOf(b)]?.c||(kind==='brook'||kind==='ripple'?SORTS.water.c:'#f3ecdc'),t:0})},
    step(dt,ok){const e=me();if(on){t+=dt;if(!e||e.dead||!ok)stop();else if(hypot(e.x-x,e.z-z)>EAR.step)stop(1)}
      if(!L.length){if(shown){shown=0;cv.style.opacity=0}return}if((wait+=dt)<.05)return;const d=wait;wait=0;const W=480,H=max(200,round(W*innerHeight/innerWidth));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.clearRect(0,0,W,H);draw(W,H,d);if(!shown){shown=1;cv.style.opacity=1}},
    get count(){return L.length}}}
