// Checks the relay's promises against a running copy: node test.mjs ws://localhost:8787 (npm run local, or npm run dev for the Cloudflare version)
import WebSocket from 'ws';
import assert from 'node:assert/strict';
const base=process.argv[2]||'ws://localhost:8787',room='test-'+Date.now().toString(36)+'-aaaaaaaa',origin=process.argv[3]||'https://vinchamberlaim.github.io';
const wait=(f,ms=4000)=>new Promise((ok,no)=>{const t=Date.now(),i=setInterval(()=>{if(f()){clearInterval(i);ok()}else if(Date.now()-t>ms){clearInterval(i);no(new Error('Waited too long for '+f))}},10)});
async function come(id,r=room,more){const w=new WebSocket(base+'/r/'+r+'?id='+id,{headers:{Origin:origin,...more}}),p={w,said:[],got:[],shut:0};w.on('message',(m,bin)=>bin?p.got.push([...m]):p.said.push(m.toString()==='.'?'.':JSON.parse(m)));w.on('close',c=>p.shut=c);w.on('error',()=>{});await wait(()=>p.said.length||p.shut);return p}
const a=await come('aaaaaaaa1'),b=await come('bbbbbbbb1'),c=await come('cccccccc1');
delete a.said[0].few;assert.match(a.said[0].pass??'0'.repeat(32),/^[a-f0-9]{32}$/);delete a.said[0].pass;assert.deepEqual(a.said[0],{t:'hi',you:1,who:[]});assert.equal(c.said[0].you,3);assert.deepEqual(c.said[0].who.sort(),[1,2]);await wait(()=>a.said.length===3);
const msg=(to,n)=>{const h=Buffer.alloc(42);h[0]=to;h[1]=2;return Buffer.concat([h,Buffer.from(JSON.stringify([['x',n]]))])},said=g=>[g[0],JSON.parse(Buffer.from(g).subarray(42))[0][1]];
a.w.send(msg(0,78));await wait(()=>b.got.length&&c.got.length);assert.deepEqual(said(b.got[0]),[1,78]);          // to everyone else, marked with who sent it
b.w.send(msg(3,9));await wait(()=>c.got.length===2);assert.deepEqual(said(c.got[1]),[2,9]);assert.equal(a.got.length,0); // to one player only
a.w.send('.');await wait(()=>a.said.at(-1)==='.');
const b2=await come('bbbbbbbb1');await wait(()=>b.shut);assert.equal(b.shut,4001);assert.equal(b2.said[0].you,2);        // the same phone again takes its old place
c.w.close();await wait(()=>a.said.some(m=>m.t==='out'&&m.n===3));
const L=[];for(let i=0;i<6;i++)L.push(await come('dddddddd'+i));assert.equal(L.at(-1).said[0].you,8);const late=await come('eeeeeeee1');await wait(()=>late.shut);assert.equal(late.said[0].t,'full');assert.equal(late.shut,4002);
const alone=await come('aaaaaaaa1',room+'x');assert.deepEqual(alone.said[0].who,[]);                                     // another room hears nothing of this one
for(let i=0;i<300;i++)L[0].w.send(Buffer.from([0,1]));await wait(()=>L[0].shut);assert.equal(L[0].shut,4003);
const hog=await come('hhhhhhhh1',room+'y');for(let i=0;i<50;i++)hog.w.send(Buffer.alloc(190000));await wait(()=>hog.shut);assert.equal(hog.shut,4003);                                                         // and nobody can swamp a room with a few huge messages
for(const p of[a,b2,alone,...L])p.w.close();// a server that runs the animals, if this relay was started with KEEP: it has a seat of its own, however full the room, and nobody gets one without the secret
if(process.env.KEEP){const r=room+'z',P=[];for(let i=0;i<8;i++)P.push(await come('ffffffff'+i,r));const k=await come('kkkkkkkk1',r,{'x-pangaea-keep':process.env.KEEP}),k2=await come('kkkkkkkk2',r,{'x-pangaea-keep':process.env.KEEP});assert.equal(k.said[0].you,9);assert.equal(k2.said[0].you,10);
  const no=await come('kkkkkkkk3',r,{'x-pangaea-keep':process.env.KEEP+'x'}).catch(()=>null);assert.ok(!no||no.shut&&!no.said.length)}
console.log('The relay does what it should');process.exit(0);
