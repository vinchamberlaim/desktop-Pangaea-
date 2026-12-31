// Seeing sound. Every noise opens like a flower where it came from, in a colour that goes with it, and fades. Something that makes no noise shows nothing.
// People do report seeing sounds, in trance and out of it (it is called synaesthesia). Which colour goes with what is made up.
// It knows nothing about who is looking or why: life.js says what was heard, and whoever owns the canvas calls draw() with how strongly it should show.
const {sin,cos,PI,min,max,abs,floor}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const HUE={step:'#efc06a',thud:'#e0573a',knock:'#f6e7c8',whoosh:'#7fc4c9',dig:'#c98a4a',tear:'#e0573a',splash:'#5fa8d8',cricket:'#9fd07a',thunder:'#8f9cf0',pant:'#e79ab0',drum:'#e0573a',slap:'#efa06a',tock:'#f6e7c8',clap:'#f6e7c8',sing:'#f0c04a',moan:'#7fa0c9'},LASTS=2.6,MOST=26;
// the bigger the animal that calls, the deeper the colour
const voice=size=>size>.12?'#7a5fd0':size>.04?'#b98be6':'#8fdcb0';
/* screen(at): where on the screen a place is, as three.js projects it: x and y from -1 to 1, z over 1 behind you. still(): true for no movement. figure(g,x,y,h,a,colour): draws a person, for a sound that a person made */
export function echoes({screen,still=()=>false,figure}){let L=[];
  // kind: a sound in sound.js, or 'call' for an animal's voice. size: how big what made it is. loud: 0 to 1 or so. at: a place in the scene, as a THREE.Vector3. who: anything, if a person made it. blur: 0 to 1, how unsure the direction is
  function heard({kind='',size=1,loud=.5,at,who,colour,blur=0}){if(!at)return;if(L.length>=MOST)L.shift();const call=kind==='call';L.push({at:at.clone(),c:colour||(call?voice(size):HUE[kind]||HUE.knock),big:clamp(.35+.3*loud+(call?.35:0)+(kind==='thunder'?1:0),.3,1.5),n:5+floor(abs(sin(size*37+kind.length))*4),who,blur:clamp(blur),t:0})}
  // W, H: the size of the canvas. k: how strongly it shows, 0 to 1
  function draw(g,W,H,dt,k=1){const R=min(W,H),calm=still();for(const b of L){b.t+=dt;const p=screen(b.at),back=p.z>1,x=back?p.x>0?0:W:(clamp(p.x,-1,1)+1)/2*W,y=back?H/2:(1-clamp(p.y,-1,1))/2*H,u=clamp(b.t/LASTS),o=k*smooth(u*6)*(1-smooth(u))*.8*(1-.5*b.blur),r=R*.16*b.big*(calm?.8:.25+u)*(1+b.blur);
      g.strokeStyle=b.c;g.lineWidth=R*.009*(1+3*b.blur);for(let q=0;q<3;q++){const s=r*(1-.28*q);g.globalAlpha=o*(1-.25*q);g.beginPath();for(let i=0;i<=60;i++){const a=i/60*2*PI,z=s*(1+.16*sin(a*b.n+(calm?0:b.t*1.2)+q));g[i?'lineTo':'moveTo'](x+cos(a)*z,y+sin(a)*z)}g.stroke()}
      if(b.who&&!back)figure?.(g,x,y-R*.04,R*.3,o*.8,b.c)}L=L.filter(b=>b.t<LASTS);g.globalAlpha=1}
  return{heard,draw,clear(){L=[]},get count(){return L.length}}}
