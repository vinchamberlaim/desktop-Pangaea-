// Passes messages between the phones in one shared world. Runs on Cloudflare: one Durable Object for each room, and one more, the lobby, for who is online.
// A message is bytes. The first says who it is for (0 is everyone else), and is changed to who it came from on the way through.
import {DurableObject} from 'cloudflare:workers';
import {MOST,BIGGEST,RATE,ROOM,ID,seat,allowed,flow} from './room.js';
import {lobby,LOBBY,TALK} from './lobby.js';

export default{fetch(req,env){const u=new URL(req.url),m=ROOM.exec(u.pathname),lob=u.pathname===LOBBY;
  if(!m&&!lob)return new Response('Pangaea relay',{status:u.pathname==='/'?200:404});
  if(req.headers.get('Upgrade')!=='websocket')return new Response('WebSockets only',{status:426});
  if(!allowed(req.headers.get('Origin'),env.ORIGINS))return new Response('Not from here',{status:403});
  if(lob)return env.LOBBY.get(env.LOBBY.idFromName('lobby')).fetch(req);
  if(!ID.test(u.searchParams.get('id')||''))return new Response('No id',{status:400});
  return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req)}};

export class Room extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.rate=new WeakMap;this.much=new WeakMap;ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.','.'))}
  // sockets that are still open, with the number and id each was given
  all(but){return this.ctx.getWebSockets().filter(w=>w!==but&&w.readyState===1).map(w=>({w,...w.deserializeAttachment()})).filter(q=>q.n)}
  tell(L,o){const s=JSON.stringify(o);for(const q of L)try{q.w.send(s)}catch{}}
  drop(w,code,why){const a=w.deserializeAttachment();w.serializeAttachment({n:0});try{w.close(code,why)}catch{}if(a?.n)this.tell(this.all(w),{t:'out',n:a.n})}
  fetch(req){const id=new URL(req.url).searchParams.get('id'),[a,b]=Object.values(new WebSocketPair);
    // the same phone back again: its old line is dead even if nobody has noticed yet
    for(const q of this.all())if(q.id===id)this.drop(q.w,4001,'Joined again');
    const L=this.all(),n=seat(L.map(q=>q.n));
    if(!n){b.accept();b.send(JSON.stringify({t:'full',most:MOST}));b.close(4002,'Full')}
    else{this.ctx.acceptWebSocket(b);b.serializeAttachment({n,id});b.send(JSON.stringify({t:'hi',you:n,who:L.map(q=>q.n)}));this.tell(L,{t:'in',n})}
    return new Response(null,{status:101,webSocket:a})}
  webSocketMessage(w,m){const me=w.deserializeAttachment();if(!me?.n||typeof m==='string')return;const s=Date.now()/1000|0,r=this.rate.get(w);if(r?.s===s){if(++r.c>RATE)return this.drop(w,4003,'Too much')}else this.rate.set(w,{s,c:1});
    let f=this.much.get(w);if(!f)this.much.set(w,f={});if(!flow(f,m.byteLength))return this.drop(w,4003,'Too much');
    if(m.byteLength>BIGGEST||m.byteLength<2)return this.drop(w,4004,'Too big');const v=new Uint8Array(m),to=v[0];v[0]=me.n;for(const q of this.all(w))if(!to||q.n===to)try{q.w.send(m)}catch{}}
  webSocketClose(w){this.drop(w,1000,'')}
  webSocketError(w){this.drop(w,1011,'')}}

// The rules are in lobby.js. What is known about each person is kept with their socket, so this can sleep between messages without forgetting anyone
const {max}=Math,QUIET=150000; // a phone says '.' every minute, so one that hasn't for this long is gone, even if nobody was told
export class Lobby extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.rate=new WeakMap;this.known=new WeakMap;ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.','.'));this.L=lobby(()=>this.all())}
  wrap(w){let q=this.known.get(w);if(!q){q={w,a:w.deserializeAttachment()||{},save(){w.serializeAttachment(this.a)},say(o){try{w.send(JSON.stringify(o))}catch{}},drop(c,y){try{w.close(c,y)}catch{}}};this.known.set(w,q)}return q}
  all(){return this.ctx.getWebSockets().filter(w=>w.readyState===1).map(w=>this.wrap(w))}
  sweep(){const t=Date.now();for(const q of this.all())if(t-max(q.a.at||0,this.ctx.getWebSocketAutoResponseTimestamp(q.w)?.getTime()||0)>QUIET){this.L.left(q);q.drop(4006,'Quiet')}}
  fetch(){this.sweep();const[a,b]=Object.values(new WebSocketPair);this.ctx.acceptWebSocket(b);b.serializeAttachment({...this.L.come(),at:Date.now()});return new Response(null,{status:101,webSocket:a})}
  webSocketMessage(w,m){if(typeof m!=='string')return;const q=this.wrap(w),s=Date.now()/1000|0,r=this.rate.get(w);if(r?.s===s){if(++r.c>TALK){this.L.left(q);return q.drop(4003,'Too much')}}else this.rate.set(w,{s,c:1});this.L.hear(q,m)}
  webSocketClose(w){const q=this.wrap(w);this.L.left(q);q.drop(1000,'')}
  webSocketError(w){this.L.left(this.wrap(w))}}
