// The same relay for your own server, or for testing on your own computer: npm install, then npm run local.
// With GAME=1, which npm run local sets, it also serves the game at http://localhost:8787, from the folder above this one. Leave that off on a server. ORIGINS limits which web addresses may connect, and PORT changes the port
// With TRIAL=1 it serves the game with playing together switched on, to whatever address it is reached at, and lets in only pages from that same address. See trial/README.md
// With KEEP set to a long secret, whoever connects with that secret in an x-pangaea-keep header may run the animals: see keeper/README.md
// With SAVE set to a folder, what has been built in a world that a keeper looks after is kept there, and is still there after a restart
import {createServer} from 'node:http';
import {timingSafeEqual,createHash,randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {existsSync,mkdirSync,readFileSync,copyFileSync,openSync,writeFileSync,fsyncSync,closeSync,renameSync} from 'node:fs';
import {join,normalize,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {WebSocketServer} from 'ws';
import {herd} from './herd.js';
import {MOST,CROWD,BIGGEST,RATE,ROOM,ID,seat,allowed,flow} from './room.js';
import {lobby,LOBBY,TALK} from './lobby.js';
const KEEP=process.env.KEEP||'',mash=s=>createHash('sha256').update(s).digest(),keeps=q=>KEEP.length>=24&&timingSafeEqual(mash(KEEP),mash(String(q.headers['x-pangaea-keep']||'')));
const PORT=+process.env.PORT||8787,ROOT=fileURLToPath(new URL('..',import.meta.url)),TYPE={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.txt':'text/plain','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const TRIAL=!!process.env.TRIAL,GAME=TRIAL||!!process.env.GAME,HERE="export const RELAY=location.origin.replace(/^http/,'ws');\n";
// in a trial, the page must come from the address it was asked for at
const home=q=>{try{return new URL(q.headers.origin).host===q.headers.host}catch{return false}};
const read=s=>{try{const u=new URL(s,'http://x');return{path:decodeURIComponent(u.pathname),id:u.searchParams.get('id')||''}}catch{return{path:'/?',id:''}}};
const http=createServer(async(q,r)=>{if(!GAME){r.writeHead(200).end('Pangaea relay');return}let p=read(q.url).path;if(p==='/')p='/index.html';if(TRIAL&&p==='/relay.js'){r.writeHead(200,{'content-type':TYPE['.js'],'cache-control':'no-store'}).end(HERE);return}const f=normalize(join(ROOT,p));if(!f.startsWith(ROOT)||!TYPE[extname(f)]||TRIAL&&/^(relay|covers|tools|\..*)$/.test(f.slice(ROOT.length).split(sep)[0])){r.writeHead(404).end();return}try{const b=await readFile(f);r.writeHead(200,{'content-type':TYPE[extname(f)]}).end(b)}catch{r.writeHead(404).end()}});
const MANY=2000, // connections at once
  RESTING=6e5;   // a server that runs the animals may be away this long, being restarted, before a world is full at eight again
// somebody who takes too long to read what they are sent is let go, or it would all pile up here
const post=(w,m)=>{if(w.bufferedAmount>2e7)w.terminate();else w.send(m)};
const rooms=new Map,wss=new WebSocketServer({noServer:true,maxPayload:BIGGEST});
http.on('upgrade',(q,s,h)=>{const{path,id}=read(q.url),m=ROOM.exec(path);s.on('error',()=>{});if(path!==LOBBY&&(!m||!ID.test(id))||wss.clients.size>=MANY||q.headers['x-pangaea-keep']&&!keeps(q)||!(keeps(q)||(TRIAL?home(q):allowed(q.headers.origin,process.env.ORIGINS)))){s.destroy();return}if(!m){wss.handleUpgrade(q,s,h,enter);return}wss.handleUpgrade(q,s,h,w=>join_(w,m[1],id,keeps(q)))});
// What has been built in a world, on disk. Only worlds that a keeper has been in, or anybody could fill the disk by making up names
const SAVE=process.env.SAVE||'',file=room=>join(SAVE,room+'.camps.json');if(SAVE)mkdirSync(SAVE,{recursive:true,mode:0o700});
function open(L,room){L.room=room;if(!SAVE||!existsSync(file(room)))return;try{L.herd.things.load(JSON.parse(readFileSync(file(room),'utf8')));copyFileSync(file(room),file(room)+'.old');L.ours=1}catch(e){L.broken=1;console.error('What was built in '+file(room)+' can’t be read, so the file has been left alone and nothing new will be saved: '+e.message)}}
function store(L){if(!SAVE||L.broken||!L.ours||L.saved===L.herd.things.changed)return;const f=file(L.room);try{const d=openSync(f+'.new','w',0o600);try{writeFileSync(d,JSON.stringify(L.herd.things.dump()));fsyncSync(d)}finally{closeSync(d)}renameSync(f+'.new',f);L.saved=L.herd.things.changed}catch(e){console.error('Could not save what was built: '+e.message)}}
if(SAVE){setInterval(()=>{for(const L of rooms.values())store(L)},20000);for(const s of['SIGINT','SIGTERM'])process.on(s,()=>{for(const L of rooms.values())store(L);process.exit(0)})}
function join_(w,room,id,keep){const L=rooms.get(room)||[];rooms.set(room,L);const first=!L.herd;L.herd??=herd({keeper:q=>q.keep,knows,send:(q,m)=>post(q.w,m),say:(q,o)=>post(q.w,JSON.stringify(o))});if(first)open(L,room);if(keep)L.ours=1;const out=q=>{const i=L.indexOf(q);if(i<0)return;L.splice(i,1);L.herd.leave(q);if(q.keep)L.kept=Date.now();if(!L.length&&rooms.get(room)===L){store(L);rooms.delete(room)}};
  for(const q of[...L])if(q.id===id){out(q);q.w.close(4001,'Joined again')}rooms.set(room,L);const most=L.some(q=>q.keep)||Date.now()-(L.kept||0)<RESTING?CROWD:MOST,n=seat(L.map(q=>q.n),keep,most);if(!n){w.send(JSON.stringify({t:'full',most}));w.close(4002,'Full');return}
  const me={w,n,id,keep,mine:createHash('sha256').update('camp '+id).digest('base64url').slice(0,16),pass:randomBytes(16).toString('hex')};L.push(me);w.send(JSON.stringify({t:'hi',you:n,few:1,pass:me.pass,who:L.herd.join(me)}));let s=0,c=0;const f={};w.live=1;w.on('pong',()=>w.live=1);
  w.on('message',(m,bin)=>{if(!bin){if(m.toString()==='.')w.send('.');return}if(!L.includes(me)||m.length<2)return;const t=Date.now()/1000|0;if(t!==s){s=t;c=0}if(!keep&&(++c>RATE||!flow(f,m.length))){out(me);w.close(4003,'Too much');return}const to=m[0];m[0]=n;L.herd.pass(me,m,to)});w.on('close',()=>out(me));w.on('error',()=>out(me))}
// who is online: the rules are in lobby.js
const crowd=new Set,LOB=lobby(()=>[...crowd]);
// the same person in the lobby, by what the relay calls their connection to the world. Friends and teams are kept there
function who(q){if(q.who&&crowd.has(q.who)&&q.who.a.pass===q.pass)return q.who;const t=Date.now();if(t-(q.asked||0)<1000)return null;q.asked=t;return q.who=[...crowd].find(o=>o.a.id&&o.a.pass===q.pass)||null}
function knows(a,b){const x=who(a),y=who(b);return!!x&&!!y&&LOB.tie(x.a,y.a)>0}
function enter(w){const q={w,a:LOB.come(),save(){},say(o){if(w.readyState===1)w.send(JSON.stringify(o))},drop(c,y){crowd.delete(q);w.close(c,y)}},out=()=>{if(crowd.delete(q)||q.a.id)LOB.left(q)};crowd.add(q);let s=0,c=0;w.live=1;w.on('pong',()=>w.live=1);
  w.on('message',(m,bin)=>{if(bin||!crowd.has(q))return;m=m.toString();if(m==='.'){w.send('.');return}const t=Date.now()/1000|0;if(t!==s){s=t;c=0}if(++c>TALK){out();w.close(4003,'Too much');return}LOB.hear(q,m)});w.on('close',out);w.on('error',out)}
// let go of phones that vanished without saying so
setInterval(()=>{for(const w of wss.clients){if(!w.live)w.terminate();else{w.live=0;w.ping()}}},30000);
http.listen(PORT,()=>console.log((GAME?'Game and relay':'Relay')+' on http://localhost:'+PORT));
if(process.env.STATS)setInterval(()=>{for(const L of rooms.values())console.log(JSON.stringify({people:L.length,...L.herd.stats()}))},10000);
