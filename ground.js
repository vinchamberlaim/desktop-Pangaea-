// The piece of the world the phone is holding: 136 m square, always round where you are. The shape of the land itself is in land.js.
//
// Places keep the same coordinates everywhere, so nothing else has to know that the ground moves. The numbers are kept in square tables
// that wrap round: the spot at x is always in the same column, and what was 136 m to the west of it used to be in that column before.
// As you walk, a strip of tiles is worked out ahead of time by land-worker.js, and takes the place of the strip furthest behind you.
import * as T from 'three';
import {HALF,N,STEP,TC,TILES,TILE,PERIOD,VM,VC,WORLD,tile,treeId,height,fresh,coast} from './land.js?v=1917300000';
const {floor,abs,min,max,round}=Math,mod=(v,n)=>((v%n)+n)%n;
const lies=(x,z)=>{const t=min(1,max(0,(coast(x,z)-.18)/.32));return 1-t*t*(3-2*t)};

// moving: false keeps the one piece there is, for the scenes that are only as big as the table's land
export function ground({moving,beach,HM,FR,TM,CM}){
  const mk=(d,n,f,ty)=>{const t=new T.DataTexture(d,n,n,f,ty);t.magFilter=t.minFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t};
  const half=new Uint16Array(N*N*2),cd=new Uint8Array(N*N*4),tm8=new Uint8Array(N*N),veg=new Uint8Array(VM*VM*4);
  const h=mk(half,N,T.RGFormat,T.HalfFloatType),c=mk(cd,N,T.RGBAFormat,T.UnsignedByteType),m=mk(tm8,N,T.RedFormat,T.UnsignedByteType),v=mk(veg,VM,T.RGBAFormat,T.UnsignedByteType);
  const SETS=[[h,half,'half',N,TC,2],[c,cd,'cd',N,TC,4],[m,tm8,'tm8',N,TC,1],[v,veg,'veg',VM,VC,4]],FLOATS=[[HM,'h'],[FR,'fr'],[TM,'tm'],[CM,'co']];
  const G={hTex:h,cTex:c,mTex:m,vTex:v,A:0,B:0,x:0,z:0,moves:0,held:[],onMove:null,busy:false};
  const middle=()=>{G.x=G.A*TILE-HALF+(PERIOD-STEP)/2;G.z=G.B*TILE-HALF+(PERIOD-STEP)/2};middle();
  if(!moving){G.x=G.z=0}

  /* ---------------- getting tiles worked out ---------------- */
  const done=new Map,want=new Map,key=(a,b)=>a*4096+b,KEEP=TILES*TILES+260;let crew=null,queue=[],free=[];
  const known=t=>{t.trees=t.trees.map(([x,z,y,h,r,k],i)=>({x,z,y,h,r,k,id:treeId(t.a,t.b,i)}));return t};
  const arrive=t=>{const k=key(t.a,t.b),w=want.get(k);done.set(k,known(t));G.arrived?.(t);want.delete(k);w?.forEach(f=>f(done.get(k)))};
  function hire(){crew=[];try{const n=min(3,max(1,(navigator.hardwareConcurrency||4)-2));for(let i=0;i<n;i++){const w=new Worker(new URL('./land-worker.js?v=1917300000',import.meta.url),{type:'module'});w.job=null;w.onmessage=e=>{const j=w.job;w.job=null;free.push(w);arrive(e.data);hand()};w.onerror=e=>{console.error('land-worker',e.message);dismiss()};crew.push(w);free.push(w)}}catch(e){console.error(e);dismiss()}}
  // no background help on this phone: do it here, a tile at a time
  let alone=false;function dismiss(){for(const w of crew||[]){if(w.job)queue.unshift(w.job);w.terminate()}crew=[];free=[];if(!alone){alone=true;slog()}}
  function slog(){const t0=performance.now();while(queue.length&&performance.now()-t0<9){const[a,b]=queue.shift();if(want.has(key(a,b)))arrive(tile(a,b,beach))}setTimeout(slog,queue.length?4:60)}
  // A phone short of memory can stop a helper without a word, and then the land ahead never comes and you walk on the spot. One that has been silent for SILENT seconds of play is let go and new ones taken on, and after the second time the work is done here
  const SILENT=4;let hired=0,seen=0;function check(){const t=performance.now(),dt=min(.1,(t-seen)/1000);seen=t;if(!crew?.some(w=>w.job&&(w.idle+=dt)>SILENT))return;console.warn('land-worker went silent');if(++hired>2)return dismiss();for(const w of crew){w.onmessage=w.onerror=null;w.terminate();if(w.job)queue.unshift(w.job)}crew=null;free=[];hand()}
  function hand(){if(!crew)hire();while(free.length&&queue.length){const w=free.pop(),[a,b]=queue.shift();if(!want.has(key(a,b))){free.push(w);continue}w.job=[a,b];w.idle=0;w.postMessage({a,b,beach})}}
  const ask=(a,b)=>{const k=key(a,b),t=done.get(k);if(t){done.delete(k);done.set(k,t);return t}if(!want.has(k)){want.set(k,[]);queue.push([a,b])}return null};
  const get=(a,b)=>{const t=ask(a,b);return t||new Promise(f=>want.get(key(a,b)).push(f))};
  function forget(){if(done.size<=KEEP)return;const inside=t=>t.a>=G.A&&t.a<G.A+TILES&&t.b>=G.B&&t.b<G.B+TILES;for(const[k,t]of done){if(done.size<=KEEP)break;if(!inside(t))done.delete(k)}}

  /* ---------------- putting them in place ---------------- */
  function lay(t){const si=mod(t.a,TILES),sj=mod(t.b,TILES);for(const[A,k]of FLOATS)for(let j=0;j<TC;j++)A.set(t[k].subarray(j*TC,j*TC+TC),(sj*TC+j)*N+si*TC);
    for(const[,A,k,n,w,p]of SETS)for(let j=0;j<w;j++)A.set(t[k].subarray(j*w*p,j*w*p+w*p),((sj*w+j)*n+si*w)*p)}
  // only the strip that changed goes to the graphics chip
  const patch=new Map,box=new T.Box2,to=new T.Vector2;
  function send(R,L,col){for(const s of SETS){const[tex,A,,n,w,p]=s,W=col?w:n,H=col?n:w,k=n+'/'+p+col+A.BYTES_PER_ELEMENT;let q=patch.get(k);if(!q){q=new T.DataTexture(new A.constructor(W*H*p),W,H,tex.format,tex.type);q.unpackAlignment=1;patch.set(k,q)}
      const s0=mod(L,TILES)*w,d=q.image.data;for(let j=0;j<H;j++){const o=col?(j*n+s0)*p:((s0+j)*n)*p;d.set(A.subarray(o,o+W*p),j*W*p)}q.needsUpdate=true;box.min.set(0,0);box.max.set(W,H);to.set(col?s0:0,col?0:s0);
      // three.js r180 copies into whichever texture unit was used last if this texture is already in the first one, so pick the first one here
      R.state.activeTexture(R.getContext().TEXTURE0);R.copyTextureToTexture(q,tex,box,to)}}
  function stock(){G.held=[];for(let b=0;b<TILES;b++)for(let a=0;a<TILES;a++)G.held.push(done.get(key(G.A+a,G.B+b)))}
  const LIM=floor((WORLD+HALF)/TILE)-TILES,aim=x=>max(-floor((WORLD-HALF)/TILE)-0,min(LIM,round((x-(PERIOD-STEP)/2+HALF)/TILE)));

  // the whole piece at once, for the start and for going somewhere far off
  G.load=async(x,z,bar=()=>{})=>{G.busy=true;const A=aim(x),B=aim(z),L=[];queue=[];want.clear();let n=0;const all=[];for(let b=0;b<TILES;b++)for(let a=0;a<TILES;a++)all.push([A+a,B+b]);const mid=TILES/2-.5;all.sort((p,q)=>Math.hypot(p[0]-A-mid,p[1]-B-mid)-Math.hypot(q[0]-A-mid,q[1]-B-mid));
    for(const[a,b]of all){const t=get(a,b);L.push(t.then?t.then(t=>{bar(++n/400);return t}):(++n,t))}hand();const got=await Promise.all(L);G.A=A;G.B=B;middle();for(const t of got)lay(t);for(const[t]of SETS)t.needsUpdate=true;stock();forget();G.moves++;G.busy=false;G.onMove?.(null)};
  // arrived(t): somebody wants to change each tile as it comes in, before it is used. dent(f): change those that are here already. f says whether it did anything to a tile
  G.arrived=null;G.dent=f=>{let any=false;for(const t of done.values())if(f(t)&&G.held.includes(t)){lay(t);any=true}if(any)for(const[t]of SETS)t.needsUpdate=true;return any};
  // called every frame with where the middle should be. Moves one strip at most
  G.follow=(R,x,z)=>{if(!moving)return;check();if(G.busy)return;const da=(x-G.x)/TILE,db=(z-G.z)/TILE;for(const[d,col]of abs(da)>abs(db)?[[da,true],[db,false]]:[[db,false],[da,true]]){if(abs(d)<.35)continue;const s=d>0?1:-1,first=col?G.A:G.B;if(first+s<-floor((WORLD-HALF)/TILE)||first+s>LIM)continue;
      // the next strip, and the one after it, so it is ready before it's needed
      const strip=n=>{const L=[];for(let i=0;i<TILES;i++)L.push(col?ask(n,G.B+i):ask(G.A+i,n));return L},n=s>0?first+TILES:first-1,L=strip(n);strip(n+s);hand();if(abs(d)<.8||L.some(t=>!t))continue;
      if(col)G.A+=s;else G.B+=s;middle();for(const t of L)lay(t);send(R,n,col);stock();forget();G.moves++;G.onMove?.({tiles:L,col,n});return}};
  G.inside=(x,z,m)=>abs(x-G.x)<=m&&abs(z-G.z)<=m;
  // a number from one of the tables, between the spots. Outside the piece held here it is worked out from scratch, which is slow but right
  const SLOW=new Map([[HM,height],[FR,fresh],[TM,lies],[CM,coast]]);
  G.at=moving?(A,x,z)=>{const u=(x+HALF)/STEP,v=(z+HALF)/STEP,i=floor(u),j=floor(v),oi=i-G.A*TC,oj=j-G.B*TC;if(!(oi>=0&&oj>=0&&oi<N-1&&oj<N-1))return SLOW.get(A)(x,z);const a=u-i,b=v-j,i0=mod(i,N),j0=mod(j,N),i1=i0+1<N?i0+1:0,j1=j0+1<N?j0+1:0,p=A[j0*N+i0],q=A[j1*N+i0],t=p+(A[j0*N+i1]-p)*a;return t+(q+(A[j1*N+i1]-q)*a-t)*b}
    :(A,x,z)=>{const u=min(.99999,max(0,(x+HALF)/(2*HALF)))*(N-1),v=min(.99999,max(0,(z+HALF)/(2*HALF)))*(N-1),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i,p=A[k]+(A[k+1]-A[k])*a;return p+(A[k+N]+(A[k+N+1]-A[k+N])*a-p)*b};
  // which spot of an n by n wrapped table (x,z) is in
  G.cell=(n,x,z)=>mod(floor((z+HALF)/PERIOD*n),n)*n+mod(floor((x+HALF)/PERIOD*n),n);
  return G}
