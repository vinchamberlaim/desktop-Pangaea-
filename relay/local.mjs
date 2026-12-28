// The same relay for testing on your own computer: npm install, then npm run local. It also serves the game, at http://localhost:8787
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,normalize,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {WebSocketServer} from 'ws';
import {MOST,BIGGEST,RATE,ROOM,ID,seat} from './room.js';
const PORT=+process.env.PORT||8787,ROOT=fileURLToPath(new URL('..',import.meta.url)),TYPE={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.txt':'text/plain'};
const http=createServer(async(q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/')p='/index.html';const f=normalize(join(ROOT,p));if(!f.startsWith(ROOT)||!TYPE[extname(f)]){r.writeHead(404).end();return}try{const b=await readFile(f);r.writeHead(200,{'content-type':TYPE[extname(f)]}).end(b)}catch{r.writeHead(404).end()}});
const rooms=new Map,wss=new WebSocketServer({noServer:true,maxPayload:BIGGEST}),tell=(L,o)=>{for(const q of L)q.w.send(JSON.stringify(o))};
http.on('upgrade',(q,s,h)=>{const u=new URL(q.url,'http://x'),m=ROOM.exec(u.pathname),id=u.searchParams.get('id')||'';if(!m||!ID.test(id)){s.destroy();return}wss.handleUpgrade(q,s,h,w=>join_(w,m[1],id))});
function join_(w,room,id){const L=rooms.get(room)||[];rooms.set(room,L);const out=q=>{const i=L.indexOf(q);if(i<0)return;L.splice(i,1);tell(L,{t:'out',n:q.n});if(!L.length&&rooms.get(room)===L)rooms.delete(room)};
  for(const q of[...L])if(q.id===id){out(q);q.w.close(4001,'Joined again')}rooms.set(room,L);const n=seat(L.map(q=>q.n));if(!n){w.send(JSON.stringify({t:'full',most:MOST}));w.close(4002,'Full');return}
  const me={w,n,id};w.send(JSON.stringify({t:'hi',you:n,who:L.map(q=>q.n)}));tell(L,{t:'in',n});L.push(me);let s=0,c=0;
  w.on('message',(m,bin)=>{if(!bin){if(m.toString()==='.')w.send('.');return}if(!L.includes(me)||m.length<2)return;const t=Date.now()/1000|0;if(t!==s){s=t;c=0}if(++c>RATE){out(me);w.close(4003,'Too much');return}const to=m[0];m[0]=n;for(const q of L)if(q!==me&&(!to||q.n===to))q.w.send(m)});w.on('close',()=>out(me));w.on('error',()=>out(me))}
http.listen(PORT,()=>console.log('Game and relay on http://localhost:'+PORT));
