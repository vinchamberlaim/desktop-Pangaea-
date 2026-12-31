// Checks a world with more than eight players in it, which needs a server running the animals. KEEP has to be the relay's.
//   KEEP=... PORT=8795 node local.mjs     and then     KEEP=... node test-crowd.mjs ws://localhost:8795
import assert from 'node:assert/strict';
import WS from 'ws';
const URL_=process.argv[2]||'ws://localhost:8787',KEEP=process.env.KEEP||'',ROOM='crowd-'+Math.random().toString(36).slice(2,14).padEnd(12,'x'),wait=ms=>new Promise(f=>setTimeout(f,ms));
if(KEEP.length<24){console.error('Set KEEP to the same secret as the relay');process.exit(2)}
const come=(id,keep)=>new Promise((yes,no)=>{const w=new WS(URL_+'/r/'+ROOM+'?id='+id,{headers:keep?{'x-pangaea-keep':KEEP}:{}}),p={w,said:[],from:new Set,got:0,shut:0};w.binaryType='nodebuffer';w.on('error',no);w.on('close',c=>p.shut=c);
  w.on('message',(m,bin)=>{if(bin){p.from.add(m[0]);p.got++;return}m=JSON.parse(m);p.said.push(m);if(m.t==='hi'){p.n=m.you;p.who=m.who;yes(p)}else if(m.t==='full')yes(p)})});
const say=(p,x,z,ev=[],to=0)=>{const j=ev.length?Buffer.from(JSON.stringify(ev)):Buffer.alloc(0),b=Buffer.alloc(42);b[0]=to;b[1]=2;b[2]=1;b.writeFloatBE(x,4);b.writeFloatBE(z,8);b.writeFloatBE(x,20);b.writeFloatBE(z,24);p.w.send(Buffer.concat([b,j]))};
const met=p=>{const s=new Set(p.who);for(const m of p.said)if(m.t==='in')s.add(m.n);else if(m.t==='out')s.delete(m.n);return s},id=i=>'player'+String(i).padStart(4,'0');
const P=[];for(let i=0;i<8;i++)P.push(await come(id(i)));
// eight is all there is room for without a server, and then they all know each other
assert.equal((await come(id(8))).said[0].t,'full');assert.deepEqual(P.map(p=>p.n),[1,2,3,4,5,6,7,8]);assert.ok(P.every(p=>met(p).size===7));
const k=await come('keeper0001',1);assert.equal(k.n,9);for(let i=8;i<20;i++)P.push(await come(id(i)));await wait(50);
assert.equal(P[8].n,17);assert.deepEqual(P[8].who,[9]);assert.equal(met(k).size,20);
// two and two, each pair 10 apart from the next. The server is with the first
const spot=i=>[Math.floor(i/2)*10,i%2*.5],all=async()=>{say(k,0,0);P.forEach((p,i)=>say(p,...spot(i)));await wait(150)};for(let i=0;i<3;i++){await all();await wait(1000)}
P.forEach((p,i)=>assert.deepEqual([...met(p)].sort((a,b)=>a-b),[9,P[i^1].n].sort((a,b)=>a-b),'who '+p.n+' knows of'));
// nothing comes from those out of sight, but what they build does
for(const p of P){p.from.clear();p.said=p.said.filter(m=>m.t==='in'||m.t==='out')}say(P[4],...spot(4),[['camp',{a:1}],['shout'],['hello',2]]);await wait(100);
assert.deepEqual([...P[0].from],[]);assert.deepEqual(P[0].said.at(-1),{t:'e',n:P[4].n,L:[['camp',{a:1}]]});assert.ok(P[5].from.has(P[4].n));assert.ok(!P[5].said.some(m=>m.t==='e'));
// drums carry about a kilometre and no further, to people out of sight too, and always come from where the drummer really is
for(const p of P)p.said=p.said.filter(m=>m.t==='in'||m.t==='out');const drums=p=>p.said.filter(m=>m.t==='e').flatMap(m=>m.L);say(P[4],...spot(4),[['tune',{x:99,y:0,z:99,d:'drum'}]]);await wait(100);
assert.deepEqual(drums(P[0]),[['tune',{x:20,y:0,z:0,d:'drum'}]]);assert.equal(drums(P[12]).length,1);assert.equal(drums(P[18]).length,0);
// walking up to somebody
await wait(1000);say(P[19],...spot(0));await wait(100);assert.ok(met(P[0]).has(P[19].n)&&met(P[19]).has(P[0].n)&&!met(P[18]).has(P[19].n)&&P[0].said.at(-1).by===1);
// with the server gone, the first player is the one everybody hears of, and there is room for its players to come back
k.w.terminate();await wait(1100);await all();await wait(100);assert.ok(P.slice(1).every(p=>met(p).has(1)&&!met(p).has(9)));assert.ok(!met(P[2]).has(P[6].n));
P[10].w.terminate();await wait(100);const b=await come(id(10));assert.ok(b.n>0);assert.deepEqual(b.who,[1]);
// and when the first goes, the next
P[0].w.terminate();await wait(100);assert.ok(P.filter((p,i)=>i>1&&i!==10).every(p=>met(p).has(2)));
console.log('A crowd hears only of those who are near');process.exit(0);
