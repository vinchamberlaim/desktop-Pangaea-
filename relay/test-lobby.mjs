// Checks the lobby against a running copy, like test.mjs: node test-lobby.mjs ws://localhost:8787
import WebSocket from 'ws';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
const base=process.argv[2]||'ws://localhost:8787',origin=process.argv[3]||'https://vinchamberlaim.github.io',rnd=()=>randomBytes(10).toString('hex'),tag=rnd().slice(0,5);
const nap=ms=>new Promise(r=>setTimeout(r,ms)),wait=async(f,ms=4000)=>{const t=Date.now();for(;;){const v=f();if(v)return v;if(Date.now()-t>ms)throw new Error('Waited too long for '+f);await nap(10)}};
async function come(name,o={},key=rnd()){const w=new WebSocket(base+'/lobby',{headers:{Origin:origin}}),p={w,key,me:{key,name:name+tag,...o},got:[],shut:0,say:(t,m={})=>w.send(JSON.stringify({t,...m})),last:t=>p.got.findLast(m=>m.t===t),count:t=>p.got.filter(m=>m.t===t).length};
  w.on('message',m=>{m=m.toString();p.got.push(m==='.'?{t:'.'}:JSON.parse(m))});w.on('close',c=>p.shut=c);w.on('error',()=>{});await wait(()=>w.readyState===1||p.shut);p.say('me',p.me);await wait(()=>p.last('near')||p.shut);p.id=p.last('you')?.id;return p}
const list=async(p,find=tag)=>{const n=p.count('list');p.say('look',{find});await wait(()=>p.count('list')>n);return p.last('list').L},k=async(p,q)=>(await list(p)).find(e=>e[1]===q.me.name)?.[0];
let a=await come('Ann'),b=await come('Bo'),c=await come('Cy',{show:false});
// the list: names and passing numbers only, never you, never someone hidden, never an id or a key
let L=await list(a);assert.deepEqual(L.map(e=>e[1]),['Bo'+tag]);assert.ok(!JSON.stringify(a.got.slice(1)).includes(b.id));assert.equal((await list(c)).length,2);assert.equal((await list(a,'zzzzqq')).length,0);
// saying yes when nobody asked does nothing
b.say('yes',{to:await k(b,a),kind:'friend'});await nap(150);assert.ok(!a.last('friend')&&!b.last('friend'));
// asking, and yes: both get the other's id, and both see the other online
a.say('ask',{to:await k(a,b),kind:'friend'});let q=await wait(()=>b.last('ask'));assert.equal(q.name,'Ann'+tag);assert.ok(!q.id);b.say('yes',{to:q.from,kind:'friend'});await wait(()=>a.last('friend')&&b.last('friend'));
assert.equal(a.last('friend').id,b.id);assert.equal(b.last('friend').id,a.id);await wait(()=>a.last('on')?.id===b.id);assert.equal((await list(a)).length,0); // friends are shown as friends, not among strangers
// offline and back: the green dot goes and returns
a.me.friends=[b.id];b.me.friends=[a.id];b.w.close();await wait(()=>a.last('off')?.id===b.id);b=await come('Bo',{friends:[a.id]},b.key);await wait(()=>a.count('on')===2);assert.equal(b.last('near').L[0].id,a.id);assert.equal(b.last('near').L[0].friend,true);
// claiming someone as a friend tells you nothing unless they agree
const spy=await come('Spy',{friends:[a.id,b.id]});assert.equal(spy.last('near').L.length,0);spy.say('ask',{to:await k(spy,c)??1,kind:'friend'});await wait(()=>spy.last('gone'));assert.ok(!c.last('ask'));
// worlds: only between people who know each other. A made-up kind, or a bad code, goes nowhere
const n0=a.count('ask');spy.say('ask',{to:await k(spy,a),kind:'come',code:'x'.repeat(20)});const ka=b.last('near').L[0].k;b.say('ask',{to:ka,kind:'come',code:'<b>'});b.say('ask',{to:ka,kind:'constructor'});await nap(150);assert.equal(a.count('ask'),n0);
b.say('ask',{to:ka,kind:'come',code:'x'.repeat(20)});q=await wait(()=>a.last('ask'));assert.equal(q.code,'x'.repeat(20));a.say('ask',{to:q.from,kind:'join'});q=await wait(()=>b.last('ask'));b.say('yes',{to:q.from,kind:'join',code:'y'.repeat(20)});await wait(()=>a.last('said')?.code==='y'.repeat(20));
// a team: c is hidden, asks a, and both see each other. The list of members goes round the team and no further
const T=rnd();c.say('me',{...c.me,team:T});c.say('ask',{to:await k(c,a),kind:'team'});q=await wait(()=>a.got.findLast(m=>m.t==='ask'&&m.kind==='team'));a.say('yes',{to:q.from,kind:'team'});assert.equal((await wait(()=>a.last('team'))).code,T);await wait(()=>a.last('near').L.some(e=>e.team&&e.id===c.id)&&c.last('on')?.team);
a.say('roster',{L:[[a.id,'Ann<img>',5,1],['bad','x',1,1],[b.id,'Bo','x',1]]});q=await wait(()=>c.last('roster'));assert.deepEqual(q.L,[[a.id,'Annimg',5,1]]);assert.ok(!b.last('roster'));
// no: a stranger isn't told, and can't ask again. Block: neither can see the other, even by coming back
const pest=await come('Pest');pest.say('ask',{to:await k(pest,b),kind:'friend'});q=await wait(()=>b.got.findLast(m=>m.t==='ask'&&m.name==='Pest'+tag));b.say('no',{to:q.from,kind:'friend'});await nap(100);const n1=b.count('ask');pest.say('ask',{to:await k(pest,b),kind:'friend'});await nap(150);assert.equal(b.count('ask'),n1);assert.ok(!pest.last('said'));
b.say('no',{to:q.from,kind:'friend',block:1});assert.equal((await wait(()=>b.last('blocked'))).id,pest.id);assert.equal(await k(pest,b),undefined);assert.equal(await k(b,pest),undefined);
// leaving the team
a.say('me',{...a.me,friends:[b.id]});await wait(()=>c.last('off')?.id===a.id);
// a team holds eight
const M=[];for(let i=0;i<8;i++)M.push(await come('T'+i,{team:'t'.repeat(15)+tag}));const ninth=await come('T9',{team:'t'.repeat(15)+tag});assert.ok(ninth.last('fullteam'));assert.equal(ninth.last('near').L.length,0);
// the same phone twice: the newer one stays, and friends see no gap
const b2=await come('Bo',{friends:[a.id]},b.key);await wait(()=>b.shut===4001);assert.equal(b2.id,b.id);await nap(100);assert.equal(a.got.filter(m=>['on','off'].includes(m.t)&&m.id===b.id).at(-1).t,'on');
// nonsense, no key, floods and huge messages
spy.w.send('{');spy.w.send('null');spy.w.send('[]');spy.w.send(Buffer.from([1,2]));spy.say('__proto__');spy.say('roster',{L:3});spy.w.send('.');await wait(()=>spy.last('.'));
const bad=await come('Bad',{},'nope');await wait(()=>bad.shut===4005);const big=await come('Big');big.w.send('"'+'x'.repeat(20000)+'"');await wait(()=>big.shut);for(let i=0;i<50;i++)pest.say('look');await wait(()=>pest.shut===4003);await nap(100);assert.ok(!(await list(spy)).some(e=>e[1].startsWith('Pest')));
// your number in the world you share reaches friends, and is only ever a number from 1 to 8
{const x=await come('X'),y=await come('Y',{friends:[x.id]});x.say('me',{...x.me,friends:[y.id],world:'0123abcd4'});await wait(()=>y.got.some(m=>m.world==='0123abcd4'));x.say('me',{...x.me,friends:[y.id],world:'0123abcd9'});await wait(()=>y.last('on').world==='')}
console.log('The lobby does what it should');process.exit(0);
