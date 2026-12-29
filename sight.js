// Who can see what: how far people on foot see, what is in the way, which ground they have walked near enough to know, and what they remember of the animals on it.
// Nothing in here draws anything. The sky view, in sky.js, shows what this works out.
// It takes any number of viewers. Each one is {x, z, eye}: where they stand, and how high their eyes are above the middle of the tide.
// The ground everyone in the list can see is added together, so friends share what they see. Distances are in the game's units (1 unit = 22 m).
import {DataTexture,RGFormat,UnsignedByteType,LinearFilter,RepeatWrapping} from 'three';
import {HALF,PERIOD} from './land.js?v=1817300000';
const {sin,cos,PI,hypot,min,max,floor,ceil}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
export const SIGHT={
  day:1,           // how far a person makes out a big animal or the lie of the land by day: 22 m, as far as you can see on foot in this small world
  night:.38,       // the same in the dark. People see badly at night
  rain:.65,        // what a downpour leaves of either
  fire:.2,         // ground this close to a burning campfire can be seen from as far off as by day
  small:.14,big:.09, // an animal .09 long (2 m) or more can be seen as far as the ground can. Smaller ones have to be nearer, down to this share of it
  water:.3,        // what being under water leaves of that
  every:.25,       // seconds between looks
  forget:[180,900]}; // seconds that a small and a large animal are remembered for: about half a day to three days
// the grid wraps round like the land itself does (see ground.js), so it always covers the piece of the world round you
const H=PERIOD/2,N=124,CELL=PERIOD/N,NN=N*N,CH=16,mod=(v,n)=>((v%n)+n)%n,RAYS=256,STEP=.025;

export function sight(G){
  const {ht,wl,solid}=G,now=new Uint8Array(NN),ever=new Uint8Array(NN),shown=new Float32Array(NN*2),px=new Uint8Array(NN*2);
  const tex=new DataTexture(px,N,N,RGFormat,UnsignedByteType);tex.magFilter=tex.minFilter=LinearFilter;tex.wrapS=tex.wrapT=RepeatWrapping;tex.unpackAlignment=1;tex.needsUpdate=true;
  // which column of the whole world each column of the grid is standing for just now, and the same for the rows
  const cols=new Int32Array(N).fill(1e9),rows=new Int32Array(N).fill(1e9);let g0=0,h0=0;
  const at=(x,z)=>{const i=floor((x+HALF)/CELL),j=floor((z+HALF)/CELL);return i<g0||j<h0||i>=g0+N||j>=h0+N?-1:mod(j,N)*N+mod(i,N)},top=(x,z)=>max(ht(x,z),wl(x,z));
  const seen=new Map; // what is remembered of each animal: where it was last seen, and when
  let T=0,known=0,dirty=0,here=[],last='',stood='',idle=0;

  // ground you know, wherever it is: squares of 16 by 16 cells, a bit for each cell
  const book=new Map,ck=(i,j)=>floor(i/CH)+','+floor(j/CH);
  const note=k=>{const i=cols[k%N],j=rows[k/N|0],q=ck(i,j);let B=book.get(q);if(!B)book.set(q,B=new Uint8Array(CH*CH/8));const b=mod(j,CH)*CH+mod(i,CH);B[b>>3]|=1<<(b&7)};
  const told=(i,j)=>{const B=book.get(ck(i,j));if(!B)return 0;const b=mod(j,CH)*CH+mod(i,CH);return B[b>>3]>>(b&7)&1};
  // the land has moved on: the cells that now stand for somewhere else are filled in with what is remembered of that place
  function moved(){g0=floor((G.GR.x-H+HALF)/CELL+.5);h0=floor((G.GR.z-H+HALF)/CELL+.5);const C=[],R=[];for(let q=0;q<N;q++){const i=g0+mod(q-g0,N),j=h0+mod(q-h0,N);if(cols[q]!==i){cols[q]=i;C.push(q)}if(rows[q]!==j){rows[q]=j;R.push(q)}}if(!C.length&&!R.length)return;
    const cell=(q,r)=>{const k=r*N+q;now[k]=0;ever[k]=told(cols[q],rows[r]);shown[k*2]=0;shown[k*2+1]=ever[k]};for(const q of C)for(let r=0;r<N;r++)cell(q,r);for(const r of R)for(let q=0;q<N;q++)cell(q,r);stood='';known=0;for(let k=0;k<NN;k++)known+=ever[k]}

  const far=()=>lerp(SIGHT.day,SIGHT.night,G.night())*lerp(1,SIGHT.rain,G.rain());
  const lit=(x,z)=>{for(const f of G.fires())if(f.fuel>0&&hypot(f.x-x,f.z-z)<SIGHT.fire)return true;return false};
  // trunks and boulders you could hide behind. The same test as for whether an animal can see you
  const blocks=(x,z)=>{const o=solid(x,z,0,.5);return!!o&&o.r>.012};

  // the ground: out along each line of sight, keeping the steepest look upwards so far. Anything lower than that is behind a rise
  function sweep(v){const R=far(),dark=G.night()>.05&&G.fires().some(f=>f.fuel>0),end=dark?SIGHT.day:R;const k0=at(v.x,v.z);if(k0>=0)now[k0]=1;
    for(let i=0;i<RAYS;i++){const a=i/RAYS*2*PI,c=cos(a),s=sin(a);let m=-99;for(let d=STEP;d<=end;d+=STEP){const x=v.x+c*d,z=v.z+s*d,k=at(x,z);if(k<0)break;const h=top(x,z);
      if((h+.025-v.eye)/d>=m&&(d<=R||lit(x,z)))now[k]=1;m=max(m,(h-v.eye)/d);if(d>.05&&blocks(x,z))break}}}

  // small gaps with known ground nearly all round them are filled in
  function mend(){for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(!ever[k]&&ever[k-1]+ever[k+1]+ever[k-N]+ever[k+N]+ever[k-N-1]+ever[k-N+1]+ever[k+N-1]+ever[k+N+1]>4){ever[k]=1;note(k);known++}}}

  // one viewer, one animal
  function sees(v,b){const d=hypot(b.x-v.x,b.z-v.z),w=wl(b.x,b.z),under=b.P.swim&&b.y<w-.001,y=under?w+.01:b.y+b.size*.4,base=lit(b.x,b.z)?SIGHT.day:far();
    if(d>base*clamp(SIGHT.small+(1-SIGHT.small)*b.size/SIGHT.big)*(under?SIGHT.water:1)+b.size*.3)return false;
    const n=ceil(d/.035);for(let i=1;i<n;i++){const t=i/n,x=lerp(v.x,b.x,t),z=lerp(v.z,b.z,t);if(t*d<d-b.size*.4&&top(x,z)>lerp(v.eye,y,t))return false;if(t*d>.05&&d-t*d>b.size*.3&&b.dom!=='tree'&&blocks(x,z))return false}return true}

  const keep=b=>lerp(...SIGHT.forget,clamp(b.size/.25)),name=b=>b.id+'#'+b.nth;
  function animals(V){for(const b of G.beasts){let s=false;if(!b.bad)for(const v of V)if(hypot(b.x-v.x,b.z-v.z)<SIGHT.day+b.size&&sees(v,b)){s=true;break}b.insight=s;
      // small ones aren't worth remembering, and a dead one stays where it is
      if(!s||b.size<.04)continue;const k=name(b);if(b.dead){seen.delete(k);continue}seen.set(k,{id:b.id,n:b.nth,x:b.x,y:b.y,z:b.z,yaw:b.yaw,t:G.now(),b,g:b.grow||1});dirty=1}
    // gone from where you last saw it, or too long ago
    for(const[k,m]of seen){if(G.now()-m.t>keep(m.b)){seen.delete(k);dirty=1}else if(!m.b.insight&&G.now()-m.t>1&&V.some(v=>sees(v,{x:m.x,y:m.y,z:m.z,size:m.b.size,P:m.b.P,dom:m.b.dom}))){seen.delete(k);dirty=1}}}

  // call every frame. soon: look again straight away
  // open: between lives there is no cloud, and every animal can be seen. None of it is remembered
  let open=false;
  function step(dt,soon){if((T-=dt)>0&&!soon)return;T=SIGHT.every;if(open){now.fill(1);here=[];for(const b of G.beasts)b.insight=!b.bad;stood='';return}here=G.viewers();
    // nobody has moved: the ground looks the same, so only check it now and then, for the light and the tide
    const sig=here.map(v=>[v.x,v.z,v.eye].map(q=>Math.round(q*150))).join();if(sig===stood&&!soon&&++idle<8)return animals(here);stood=sig;idle=0;now.fill(0);for(const v of here)sweep(v);let n=0;for(let k=0;k<NN;k++)if(now[k]&&!ever[k]){ever[k]=1;note(k);n++}if(n){known+=n;dirty=1;mend()}animals(here)}
  // the picture for the graphics chip, eased so that ground clears and clouds over gently
  function paint(dt,snap){const a=snap?1:min(1,dt*3.5);let ch=0;for(let k=0;k<NN;k++){const i=k*2,u=shown[i]+(now[k]-shown[i])*a,w=shown[i+1]+((open?1:ever[k])-shown[i+1])*a;shown[i]=u;shown[i+1]=w;const p=u*255+.5|0,q=w*255+.5|0;if(p!==px[i]||q!==px[i+1]){px[i]=p;px[i+1]=q;ch=1}}if(ch)tex.needsUpdate=true}

  // remembered between visits. The animals go back to their home ground when the game is opened, so where they were is still a fair guess
  function save(){if(!dirty)return;dirty=0;const land={};for(const[q,B]of book)land[q]=btoa(String.fromCharCode(...B));
    const t=G.now(),r=v=>+v.toFixed(3),out=JSON.stringify({land,seen:[...seen.values()].map(m=>[m.id,m.n,r(m.x),r(m.y),r(m.z),r(m.yaw),Math.round(t-m.t),r(m.g)])});if(out===last)return;last=out;try{localStorage.setItem(G.key,out)}catch{}}
  function load(){try{const D=JSON.parse(localStorage.getItem(G.key));if(!D)return;if(D.land)for(const q in D.land)book.set(q,Uint8Array.from(atob(D.land[q]),c=>c.charCodeAt(0)));
      // from before the world was made bigger: one square, 124 by 124, which is still where it was
      else if(D.n===124&&D.ground){const s=atob(D.ground);for(let k=0;k<NN;k++)if(s.charCodeAt(k>>3)>>(k&7)&1){const i=k%N,j=k/N|0,q=ck(i,j),b=mod(j,CH)*CH+mod(i,CH);if(!book.has(q))book.set(q,new Uint8Array(CH*CH/8));book.get(q)[b>>3]|=1<<(b&7)}}
      const by=new Map(G.beasts.map(b=>[name(b),b]));for(const[id,n,x,y,z,yaw,ago,g]of D.seen){const b=by.get(id+'#'+n);if(b&&!b.bad)seen.set(id+'#'+n,{id,n,x,y,z,yaw,t:G.now()-ago,b,g:g||b.grow||1})}}catch{}}
  load();moved();
  return{step,paint,save,sees,moved,far,tex,seen,now:(x,z)=>{const k=at(x,z);return k<0?0:now[k]},ever:(x,z)=>{const k=at(x,z);return k<0?0:open||ever[k]},get open(){return open},set open(v){if(v!==open){open=v;stood='';now.fill(0);T=0}},
    fade:m=>clamp((G.now()-m.t)/keep(m.b)),reset(){book.clear();ever.fill(0);now.fill(0);seen.clear();known=0;dirty=1;save()},get known(){return known/NN},get viewers(){return here},N,H,px}}
