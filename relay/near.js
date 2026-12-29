// Sends each player only what is near them, once a server runs the animals (keeper/README.md). local.mjs uses it for any room with a keeper in it.
// Until then the relay passes everything on, because the phones need it all to share the animals out between them.
//  - An animal is sent to the players near it. What it is like (how big, how hungry, whose) is remembered here and goes along whenever it comes back into range.
//  - Where a player is goes only to those near enough to see them, and to their friends and team. Everybody else is told that they are here, and no more.
//  - Keepers are sent everything.
// The messages are those of net.js: a head of 42 bytes, 22 for each animal, and then a list of events in JSON.
const HEAD=42,REC=22,RANGE=2,KEEPER_RANGE=5,AGAIN=3,E=new TextEncoder,D=new TextDecoder,{abs,max}=Math,num=v=>typeof v==='number'&&isFinite(v);

// knows(a,b): are these two connections friends, or in the same team?
export function nearby({keeper,knows,send,now=()=>Date.now()/1000}){
  const A=[]; // what is known of each animal: f the last facts, x, z, ep, own
  const at=q=>q.at||null,far=(a,x,z,r)=>max(abs(a[0]-x),abs(a[1]-z))>r;
  // the places q can see: where they stand, and from the sky round everyone they know
  function eyes(q,L){const a=at(q);if(!a)return[];const P=[a];if(q.up)for(const o of L)if(o!==q&&o.at&&o.walk&&!keeper(o)&&knows(q,o))P.push(o.at);return P}
  const sees=(P,x,z,r=RANGE)=>P.some(a=>!far(a,x,z,r));
  const fact=(i,own)=>{const a=A[i];return['f',{...a.f,x:a.x,z:a.z,e:a.ep,o:own}]};
  // what somebody's message says about where they and the animals are
  function read(p,m){if(m.length<HEAD)return null;const v=new DataView(m.buffer,m.byteOffset,m.length),n=v.getUint16(40),end=HEAD+n*REC;if(end>m.length)return null;
    p.walk=!!(v.getUint8(2)&1)&&!(v.getUint8(2)&2);p.up=!(v.getUint8(2)&1)||!!(v.getUint8(2)&4);const x=v.getFloat32(p.walk?4:20),z=v.getFloat32(p.walk?8:24);if(num(x)&&num(z))p.at=[x,z];p.head=m.subarray(0,HEAD);
    const R=[];for(let k=0;k<n;k++){const o=HEAD+k*REC,i=v.getUint16(o),a=A[i];R.push([i,o]);if(!a||a.own!==p.n&&!keeper(p)||a.ep>v.getUint16(o+2))continue;a.own=p.n;a.ep=v.getUint16(o+2);
      if(!a.f.tr){const x=v.getFloat32(o+4),z=v.getFloat32(o+8);if(num(x)&&num(z)){a.x=+x.toFixed(4);a.z=+z.toFixed(4)}}}
    let ev=[];if(end<m.length)try{ev=JSON.parse(D.decode(m.subarray(end)))}catch{return null}if(!Array.isArray(ev))return null;
    ev=ev.filter(Array.isArray).map(e=>{const o=e[1];if(e[0]!=='f')return{e};if(!o||!Number.isInteger(o.i)||o.i<0||o.i>4999||!num(o.x)||!num(o.z)||!num(o.e)||!num(o.o))return{};const a=A[o.i],was=a?.own,news=!a||!a.f.away!==!o.away;
      if(!a||o.e>=a.ep&&(a.own===p.n||o.o===p.n||keeper(p)))A[o.i]={f:o,x:o.x,z:o.z,ep:o.e,own:o.o};return{e,i:o.i,was,news}}).filter(o=>o.e);
    return{R,ev}}
  // head, animals and events as one message
  function pack(head,m,R,ev,hide){const j=ev.length?E.encode(JSON.stringify(ev)):null,b=Buffer.alloc(HEAD+R.length*REC+(j?j.length:0));head.copy(b,0);if(hide){b[3]|=128;b[2]&=~4;b.fill(0,4,16);b.fill(0,20,28)}b.writeUInt16BE(R.length,40);R.forEach(([,o],k)=>m.copy(b,HEAD+k*REC,o,o+REC));if(j)b.set(j,HEAD+R.length*REC);return b}
  const hidden=(q,p,P)=>!p.at||!sees(P,...p.at,keeper(p)?KEEPER_RANGE:RANGE)&&(keeper(p)||!knows(q,p));
  // p has sent m, to one player or to all of them. L: everyone in the room
  function pass(p,m,to,L){const got=read(p,m);if(!got)return;const t=now();
    for(const q of L){if(q===p||to&&q.n!==to)continue;if(keeper(q)){send(q,m);continue}
      const P=eyes(q,L),S=q.sent??=new Map,ev=[],hide=hidden(q,p,P),R=got.R.filter(([i])=>{const a=A[i];if(a&&!sees(P,a.x,a.z,RANGE+(a.f.tr?.5:0)))return false;
        // back in range after a while: say again what it is like
        if(a&&a.own===p.n&&t-(S.get(i)??-99)>AGAIN)ev.push(fact(i,p.n));S.set(i,t);return true});
      for(const{e,i,was,news}of got.ev){const k=e[0],a=A[k==='f'?i:e[1]];
        if(k==='f'){if(!news&&e[1].o!==q.n&&was!==q.n&&!sees(P,e[1].x,e[1].z))continue}
        else if((k==='t'||k==='c')&&a){if(!sees(P,a.x,a.z))continue}else if((k==='shout'||k==='face')&&hide)continue;ev.push(e)}
      // nothing to say but that they are still here: once a second will do
      if(!R.length&&!ev.length&&hide){const H=q.heard??={};if(t-(H[p.n]||0)<1)continue;H[p.n]=t}
      send(q,pack(p.head,m,R,ev,hide))}}
  // q is about to go without: everything it has not been sent, as if from whoever runs it
  function all(q,L){const by={};A.forEach((a,i)=>{(by[a.own]??=[]).push(i)});for(const p of L){if(p===q||!p.head||!by[p.n])continue;for(let k=0;k<by[p.n].length;k+=150)send(q,pack(p.head,p.head,[],by[p.n].slice(k,k+150).map(i=>fact(i,p.n)),hidden(q,p,eyes(q,L))))}}
  return{pass,all,read,A}}
