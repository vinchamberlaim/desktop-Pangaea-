// Checks that players are sent only what is near them once a server runs the animals. The relay must have been started with KEEP, and so must this: KEEP=... node test-near.mjs ws://localhost:8787
import WebSocket from 'ws';
import assert from 'node:assert/strict';
const base=process.argv[2]||'ws://localhost:8787',origin=process.argv[3]||'https://vinchamberlaim.github.io',room='near-'+Date.now().toString(36)+'-aaaaaaaa',wait=ms=>new Promise(f=>setTimeout(f,ms));
if(!process.env.KEEP){console.log('No KEEP, so nothing to check');process.exit(0)}
async function come(id,keep){const w=new WebSocket(base+'/r/'+room+'?id='+id,{headers:{Origin:origin,...(keep?{'x-pangaea-keep':process.env.KEEP}:{})}}),p={w,said:[],got:[]};w.on('message',(m,bin)=>bin?p.got.push(open(m)):p.said.push(JSON.parse(m)));w.on('error',()=>{});while(!p.said.length)await wait(10);return p}
const open=m=>{const n=m.readUInt16BE(40),e=42+n*22;return{raw:Buffer.from(m),from:m[0],hid:!!(m[3]&128),x:m.readFloatBE(4),z:m.readFloatBE(8),recs:Array.from({length:n},(_,k)=>m.readUInt16BE(42+k*22)),ev:e<m.length?JSON.parse(m.subarray(e)):[]}};
const say=(p,x,z,recs=[],ev=[],to=0)=>{const j=ev.length?Buffer.from(JSON.stringify(ev)):Buffer.alloc(0),b=Buffer.alloc(42+recs.length*22);b[0]=to;b[1]=2;b[2]=1;for(const o of[4,20]){b.writeFloatBE(x,o);b.writeFloatBE(z,o+4)}b.writeUInt16BE(recs.length,40);recs.forEach(([i,ep,X,Z,own],k)=>{const o=42+k*22;b.writeUInt16BE(i,o);b.writeUInt16BE(ep,o+2);b.writeFloatBE(X,o+4);b.writeFloatBE(Z,o+8);b[o+21]=own});p.w.send(Buffer.concat([b,j]))};
const clear=(...P)=>P.forEach(p=>p.got.length=0),fact=(i,x,z,o,e=1,more)=>['f',{i,e,o,x,z,grow:.9,...more}];
const a=await come('aaaaaaaa1'),b=await come('bbbbbbbb1');
// no keeper: everything goes to everyone
say(a,1,1,[[5,1,50,50,1]]);say(b,60,60);await wait(80);assert.deepEqual(b.got[0].recs,[5]);assert.equal(b.got[0].x,1);assert.equal(b.got[0].hid,false);
const k=await come('kkkkkkkk1',1);await wait(50);assert.ok(a.said.some(m=>m.t==='near'&&m.on===1));clear(a,b,k);
// strangers far apart: here, but not where
say(a,1.25,1.5);say(b,60.25,60.5);await wait(80);assert.equal(b.got.length,1);assert.equal(b.got[0].hid,true);assert.ok(b.got[0].raw.subarray(4,16).every(v=>!v)&&b.got[0].raw.subarray(20,28).every(v=>!v));assert.equal(k.got[0].x,1.25);clear(a,b,k);
// animals only to those near them, and what they are like only when they come into range
say(k,30,30,[],[fact(7,1.5,1.5,9),fact(8,60,61,9)]);await wait(80);assert.deepEqual(a.got[0].ev.map(e=>e[1].i),[7,8]); // the first anyone has heard of them
clear(a,b);say(k,30,30,[[7,1,1.6,1.5,9],[8,1,60,61.2,9]],[['t',7,'Grazing'],['c',8,'roar',1,'roar']]);await wait(80);
assert.deepEqual(a.got[0].recs,[7]);assert.deepEqual(b.got[0].recs,[8]);assert.deepEqual(a.got[0].ev.map(e=>e[0]).sort(),['f','t']);assert.equal(a.got[0].ev.find(e=>e[0]==='f')[1].x,1.6);assert.deepEqual(b.got[0].ev.map(e=>e[0]).sort(),['c','f']);assert.equal(a.got[0].hid,true);
clear(a,b);say(k,30,30,[[7,1,1.7,1.5,9]]);await wait(80);assert.deepEqual(a.got[0].ev,[]);
// somebody who is handed an animal, or loses one, hears of it wherever it is
clear(a,b);say(k,30,30,[],[fact(7,1.7,1.5,2,2)]);await wait(80);assert.equal(b.got[0].ev[0][1].i,7);clear(a,b);say(k,30,30,[],[fact(7,1.7,1.5,9,3)]);await wait(80);assert.equal(b.got[0].ev[0][1].o,9);
// close to each other they are seen; and a player can't speak for the server's animals
clear(a,b);say(b,2,2);await wait(50);say(a,1,1);await wait(80);assert.equal(b.got[0].hid,false);assert.equal(a.got[0].x,2);say(b,2,2,[[8,9,1,1,9]]);await wait(50);say(b,60,60);await wait(50);
// in the same team: seen however far. Saying you are in somebody's place without the relay's word for it does nothing
const lob=async(key,m)=>{const w=new WebSocket(base+'/lobby',{headers:{Origin:origin}});w.on('error',()=>{});await new Promise(f=>w.on('open',f));w.send(JSON.stringify({t:'me',key,name:'X',friends:[],no:[],team:'t'.repeat(20),world:'',...m}));return w};
assert.match(a.said[0].pass,/^[a-f0-9]{32}$/);const la=await lob('a'.repeat(20),{pass:a.said[0].pass}),lx=await lob('x'.repeat(20),{world:'12345678'+2,pass:'0'.repeat(32)});await wait(1100);clear(b);say(a,1,1);await wait(80);assert.equal(b.got[0].hid,true);
const lb=await lob('b'.repeat(20),{pass:b.said[0].pass});await wait(1100);clear(b);say(a,1,1);await wait(80);assert.equal(b.got[0].hid,false);assert.equal(b.got[0].x,1);
// the server goes: whoever is left is told all of it first
clear(a,b);k.w.terminate();await wait(150);assert.equal(a.said.at(-1).t,'out');assert.equal(a.said.at(-2).on,0);const T=a.got.flatMap(g=>g.ev.map(e=>e[1].i));assert.ok(T.includes(7)&&T.includes(8));clear(a,b);say(a,1,1,[[8,2,60,60,1]]);await wait(80);assert.deepEqual(b.got[0].recs,[8]);
console.log('The relay sends only what is near');process.exit(0);
