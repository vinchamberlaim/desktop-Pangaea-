// Checks that everyone has a list of animals to themselves, and is sent only what is near them. The relay must have been started with KEEP, and so must this: KEEP=... node test-herd.mjs ws://localhost:8787
import WebSocket from 'ws';
import assert from 'node:assert/strict';
const base=process.argv[2]||'ws://localhost:8787',origin=process.argv[3]||'https://vinchamberlaim.github.io',room='herd-'+Date.now().toString(36)+'-aaaaaaaa',wait=ms=>new Promise(f=>setTimeout(f,ms));
if(!process.env.KEEP){console.log('No KEEP, so nothing to check');process.exit(0)}
async function come(id,keep){const w=new WebSocket(base+'/r/'+room+'?id='+id,{headers:{Origin:origin,...(keep?{'x-pangaea-keep':process.env.KEEP}:{})}}),p={w,said:[],got:[]};w.on('message',(m,bin)=>bin?p.got.push(open(m)):p.said.push(JSON.parse(m)));w.on('error',()=>{});while(!p.said.length)await wait(10);return p}
const open=m=>{const n=m.readUInt16BE(40),e=42+n*22;return{raw:Buffer.from(m),from:m[0],hid:!!(m[3]&128),x:m.readFloatBE(4),z:m.readFloatBE(8),recs:Array.from({length:n},(_,k)=>m.readUInt16BE(42+k*22)),ev:e<m.length?JSON.parse(m.subarray(e)):[]}};
const say=(p,x,z,recs=[],ev=[],to=0)=>{const j=ev.length?Buffer.from(JSON.stringify(ev)):Buffer.alloc(0),b=Buffer.alloc(42+recs.length*22);b[0]=to;b[1]=2;b[2]=1;for(const o of[4,20]){b.writeFloatBE(x,o);b.writeFloatBE(z,o+4)}b.writeUInt16BE(recs.length,40);recs.forEach(([i,ep,X,Z,own],k)=>{const o=42+k*22;b.writeUInt16BE(i,o);b.writeUInt16BE(ep,o+2);b.writeFloatBE(X,o+4);b.writeFloatBE(Z,o+8);b[o+21]=own});p.w.send(Buffer.concat([b,j]))};
const clear=(...P)=>P.forEach(p=>p.got.length=0);
const facts=p=>p.said.filter(m=>m.t==='f').flatMap(m=>m.L),clean=(...P)=>P.forEach(p=>{p.got.length=0;p.said=p.said.filter(m=>m.t!=='f')});
// the list has three places for the first kind and two for the second: 0 to 2, and 3 and 4
const kinds=['kinds',[3,2]],born=(i,x,z,o,more)=>['f',{i,e:0,o,x,z,grow:.9,home:[x,z,1],nb:1,...more}];
const a=await come('aaaaaaaa1'),b=await come('bbbbbbbb1');assert.equal(a.said[0].few,1);
// everyone has a list of their own: both have an animal in place 0, far apart, and neither hears of the other's
say(a,1.25,1.5,[],[kinds,born(0,1.5,1.5,1),born(3,1.2,1.2,1)]);say(b,60.25,60.5,[],[kinds,born(0,60,60,2)]);await wait(80);assert.deepEqual([facts(a),facts(b)],[[],[]]);
// strangers far apart without a server running the animals: here, but not where
assert.equal(b.got.at(-1).hid,true);assert.ok(b.got.at(-1).raw.subarray(4,16).every(v=>!v)&&b.got.at(-1).raw.subarray(20,28).every(v=>!v));
// a server comes, is told where everybody is, and gets what is on its ground
const k=await come('kkkkkkkk1',1);say(k,1,1,[],[kinds]);await wait(80);let F=facts(k);assert.equal(F.length,2);assert.ok(F.every(f=>f.nu===1&&f.o===1));assert.deepEqual(F.map(f=>f.i).sort(),[2,4]);say(a,1.25,1.5);await wait(50);assert.equal(k.got.at(-1).x,1.25);
// what one does with an animal reaches those who have it, by the place it has in their list
clean(a,b,k);say(a,1.25,1.5,[[0,0,1.6,1.5,1]],[['t',0,'Grazing'],['c',3,'roar',1,'roar']]);await wait(80);let g=k.got.at(-1);assert.deepEqual(g.recs,[2]);assert.deepEqual(g.ev,[['t',2,'Grazing'],['c',4,'roar',1,'roar']]);assert.ok(b.got.every(g=>!g.recs.length&&!g.ev.length));
// handed over, taken back, and not by somebody it isn't near
clean(a,b,k);say(a,1.25,1.5,[],[['f',{i:0,e:1,o:9,x:1.6,z:1.5,grow:.9}]]);await wait(80);assert.equal(facts(k).at(-1).o,9);clean(a,k);say(a,1.25,1.5,[[0,0,9,9,1]]);await wait(50);assert.ok(k.got.every(g=>!g.recs.length));
say(k,1,1,[[2,1,1.7,1.5,9]]);await wait(50);assert.deepEqual(a.got.at(-1).recs,[0]);clean(a,k);say(a,1.25,1.5,[],[['f',{i:0,e:2,o:1,x:1.7,z:1.5,grow:.9}]]);await wait(50);assert.equal(facts(k).at(-1).o,1);
clean(b,k);say(b,60.25,60.5,[],[['f',{i:1,e:99,o:2,x:1.7,z:1.5,grow:.9}]]);await wait(50);assert.equal(facts(k).length,0);
// an animal that wanders off is taken out of the list, and one that comes near is put in
clean(a,b,k);say(a,1.25,1.5,[[0,0,20,20,1]]);await wait(1100);say(k,1,1);await wait(80);assert.deepEqual(facts(k).map(f=>[f.i,f.away]),[[2,1]]);
clean(b);say(b,20,20.5);await wait(80);assert.deepEqual(facts(b).filter(f=>!f.away).map(f=>[f.i,f.o,f.x,f.nu]),[[2,1,20,1]]);
// close to each other they are seen
clean(a,b);say(b,2,2);await wait(50);say(a,1,1);await wait(80);assert.equal(b.got.at(-1).hid,false);assert.equal(a.got.at(-1).x,2);say(b,60,60);await wait(50);
// in the same team: seen however far. Saying you are in somebody's place without the relay's word for it does nothing
const lob=async(key,m)=>{const w=new WebSocket(base+'/lobby',{headers:{Origin:origin}});w.on('error',()=>{});await new Promise(f=>w.on('open',f));w.send(JSON.stringify({t:'me',key,name:'X',friends:[],no:[],team:'t'.repeat(20),world:'',...m}));return w};
assert.match(a.said[0].pass,/^[a-f0-9]{32}$/);const la=await lob('a'.repeat(20),{pass:a.said[0].pass}),lx=await lob('x'.repeat(20),{world:'12345678'+2,pass:'0'.repeat(32)});await wait(1100);clear(b);say(a,1,1);await wait(80);assert.equal(b.got[0].hid,true);
const lb=await lob('b'.repeat(20),{pass:b.said[0].pass});await wait(1100);clear(b);say(a,1,1);await wait(80);assert.equal(b.got[0].hid,false);assert.equal(b.got[0].x,1);
// whoever leaves has their animals looked after by the server, and when that goes too, by the player nearest to them. Rubbish does no harm
clean(a,b,k);for(const e of[['f'],['f',{i:-1}],['f',{i:1e9,e:0,o:1,x:0,z:0,nb:1}],['kinds',[1]],['t',77],['c',null],7])say(a,1,1,[[4000,1,1,1,1]],[e]);a.w.send(Buffer.from([0,1]));
b.w.terminate();await wait(120);assert.ok(k.said.some(m=>m.t==='out'&&m.n===2));assert.ok(facts(k).some(f=>f.o===9&&f.x===60));
say(k,1,1,[],[born(1,1.1,1.1,9)]);await wait(1100);say(a,1,1);await wait(80);assert.equal(facts(a).at(-1).o,9);clean(a);k.w.terminate();await wait(120);assert.ok(facts(a).some(f=>f.o===1&&f.x===1.1));
console.log('Everyone gets the animals near them, and nobody else’s');process.exit(0);
