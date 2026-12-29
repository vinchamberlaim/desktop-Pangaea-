// The same relay for your own server, or for testing on your own computer: npm install, then npm run local.
// It also serves the game, at http://localhost:8787. ORIGINS limits which web addresses may connect, and PORT changes the port
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,normalize,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {WebSocketServer} from 'ws';
import {MOST,BIGGEST,RATE,ROOM,ID,seat,allowed} from './room.js';
import {lobby,LOBBY,TALK} from './lobby.js';
const PORT=+process.env.PORT||8787,ROOT=fileURLToPath(new URL('..',import.meta.url)),TYPE={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.txt':'text/plain'};
const read=s=>{try{const u=new URL(s,'http://x');return{path:decodeURIComponent(u.pathname),id:u.searchParams.get('id')||''}}catch{return{path:'/?',id:''}}};
const http=createServer(async(q,r)=>{let p=read(q.url).path;if(p==='/')p='/index.html';const f=normalize(join(ROOT,p));if(!f.startsWith(ROOT)||!TYPE[extname(f)]){r.writeHead(404).end();return}try{const b=await readFile(f);r.writeHead(200,{'content-type':TYPE[extname(f)]}).end(b)}catch{r.writeHead(404).end()}});
const rooms=new Map,wss=new WebSocketServer({noServer:true,maxPayload:BIGGEST}),tell=(L,o)=>{for(const q of L)q.w.send(JSON.stringify(o))};
http.on('upgrade',(q,s,h)=>{const{path,id}=read(q.url),m=ROOM.exec(path);s.on('error',()=>{});if(path!==LOBBY&&(!m||!ID.test(id))||!allowed(q.headers.origin,process.env.ORIGINS)){s.destroy();return}if(!m){wss.handleUpgrade(q,s,h,enter);return}wss.handleUpgrade(q,s,h,w=>join_(w,m[1],id))});
function join_(w,room,id){const L=rooms.get(room)||[];rooms.set(room,L);const out=q=>{const i=L.indexOf(q);if(i<0)return;L.splice(i,1);tell(L,{t:'out',n:q.n});if(!L.length&&rooms.get(room)===L)rooms.delete(room)};
  for(const q of[...L])if(q.id===id){out(q);q.w.close(4001,'Joined again')}rooms.set(room,L);const n=seat(L.map(q=>q.n));if(!n){w.send(JSON.stringify({t:'full',most:MOST}));w.close(4002,'Full');return}
  const me={w,n,id};w.send(JSON.stringify({t:'hi',you:n,who:L.map(q=>q.n)}));tell(L,{t:'in',n});L.push(me);let s=0,c=0;w.live=1;w.on('pong',()=>w.live=1);
  w.on('message',(m,bin)=>{if(!bin){if(m.toString()==='.')w.send('.');return}if(!L.includes(me)||m.length<2)return;const t=Date.now()/1000|0;if(t!==s){s=t;c=0}if(++c>RATE){out(me);w.close(4003,'Too much');return}const to=m[0];m[0]=n;for(const q of L)if(q!==me&&(!to||q.n===to))q.w.send(m)});w.on('close',()=>out(me));w.on('error',()=>out(me))}
// who is online: the rules are in lobby.js
const crowd=new Set,LOB=lobby(()=>[...crowd]);
function enter(w){const q={w,a:LOB.come(),save(){},say(o){if(w.readyState===1)w.send(JSON.stringify(o))},drop(c,y){crowd.delete(q);w.close(c,y)}},out=()=>{if(crowd.delete(q)||q.a.id)LOB.left(q)};crowd.add(q);let s=0,c=0;w.live=1;w.on('pong',()=>w.live=1);
  w.on('message',(m,bin)=>{if(bin||!crowd.has(q))return;m=m.toString();if(m==='.'){w.send('.');return}const t=Date.now()/1000|0;if(t!==s){s=t;c=0}if(++c>TALK){out();w.close(4003,'Too much');return}LOB.hear(q,m)});w.on('close',out);w.on('error',out)}
// let go of phones that vanished without saying so
setInterval(()=>{for(const w of wss.clients){if(!w.live)w.terminate();else{w.live=0;w.ping()}}},30000);
http.listen(PORT,()=>console.log('Game and relay on http://localhost:'+PORT));
