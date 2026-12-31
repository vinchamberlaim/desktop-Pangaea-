// Drums and singing: node tools/test-music.mjs
import {mkdtempSync,writeFileSync,copyFileSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),d=mkdtempSync(join(tmpdir(),'music-'));writeFileSync(join(d,'package.json'),'{"type":"module"}');copyFileSync(join(home,'music.js'),join(d,'music.js'));
const {music,keep,due,verse,carries,clean,rootOf,PLAIN,ROUND,STEP,LOOP,BEAT,MUSIC,air}=await import(pathToFileURL(join(d,'music.js')).href),near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,a+' is not '+b);
assert.equal(BEAT,+readFileSync(join(home,'trance.js'),'utf8').match(/beat:([\d.]+)/)[1],'the drums and the dancers go by the same beat');
// your own beat comes back, nearer to the count the more practice you have, and only the last time round of it
{const now=100*ROUND+ROUND*.9,T=[[now-ROUND*1.2,0],...[0,4.3,8,12.2].map(p=>[100*ROUND+p*STEP,p>8?1:0])],a=keep(T,now,0),b=keep(T,now,3);assert.equal(a.length,4);assert.equal(a[3][1],1);assert(Math.abs(b[1][0]-4)<Math.abs(a[1][0]-4)&&a[1][0]!==4)}
// every hit comes round once a loop, however the frames fall
for(const f of[.007,.033,.21]){let n=0,t=50;while(t<50+10*ROUND){for(const[p]of PLAIN)n+=due(p,t,t+f).length;t+=f}assert(Math.abs(n-10*PLAIN.length)<=1,n)}
// lines fit the loop and end on time. Callers and answerers take turns, and all sing the last one
for(let n=0;n<200;n++)for(const v of[0,.3,.6,.9]){const L=verse(n,v);assert.equal(L.length>0,n%4===3||n%2===Math.floor(v*4)%2);let at=0;for(const[q,w,up,k]of L){assert(q===at&&w>0&&up>=0&&up<=12&&k<4);at+=w}if(L.length)assert.equal(at,15)}
assert.deepEqual(verse(7,.1),verse(7,.6));assert([0,.3,.6,.9].every(v=>[110,165,220].includes(rootOf(v))));
near(carries(10,1,1,1),1);assert(carries(300,1,0,0)>carries(300,0,0,0)&&carries(300,0,1,1)>1&&carries(300,0,-1,1)<1&&carries(300,0,-1,1)>.5);
// nothing out of range gets in from somebody else's phone
assert.equal(clean(null),null);assert.equal(clean({x:1e9,y:0,z:0}),null);assert.equal(clean({x:0,y:0,z:'1'}),null);{const c=clean({x:1,y:0,z:1,d:'__proto__',k:99,v:'a',s:5,l:[[99,0],[2,7],'x',...Array(99).fill([1,1])],t:[[-1,0],[5,1]]});assert.equal(c.d,'');assert.equal(c.k,0);assert.equal(c.s,0);assert(c.l.length<=MUSIC.most&&c.l.every(o=>o[0]<=LOOP&&o[1]<2));assert.deepEqual(c.t,[[5,1]])}

// two people, one of them 200 metres off
const rig=(x,rock=[])=>{const e={x,y:0,z:0,yaw:0,st:'walk',red:0},D={held:'drum',bag:{drum:1},voice:.1},o={e,D,t:1000,heard:[],sent:[],noise:0};o.m=music({U:22,me:()=>e,now:()=>o.t,night:()=>0,wind:()=>({x:1,z:0,v:0}),gust:()=>o.wind||0,sound:(k,m,v,p,x)=>o.heard.push({k,v,p,...x}),noise:()=>o.noise++,crew:()=>[],send:(...a)=>o.sent.push(a),data:()=>D,level:()=>1,practise(){},caves:rock,wet:()=>false});o.run=s=>{for(let i=0;i<s*30;i++){o.t+=1/30;o.m.step(1/30)}};return o};
{const a=rig(0),b=rig(200/22);a.run(1);b.run(1);a.m.begin('drum',PLAIN);a.m.sing();a.heard.length=0;
  for(let i=0;i<12;i++){a.run(1);b.run(1);for(const[,q]of a.sent.splice(0))b.m.hear(7,JSON.parse(JSON.stringify(q)))}
  const D=b.heard.filter(h=>h.k==='drum'||h.k==='slap');assert(D.length>=14);for(const h of D)assert(h.at>.55&&h.at<.75,'sound takes its time: '+h.at);assert(D.every(h=>Math.abs(h.p[0])<.1),'and comes from the drummer');assert(b.heard.some(h=>h.k==='sing'));assert(a.noise>4,'animals hear it');
  assert.deepEqual(b.m.near(0,0,10),[7]);a.m.stop();b.run(9);b.heard.length=0;b.run(5);assert.equal(b.heard.length,0,'it stops when nobody plays')}
// tapping: a pause gives the deep one, a quick one the edge, and others hear the same
{const a=rig(0),b=rig(2);a.run(.5);b.run(.5);for(const w of[1,.2,.2]){a.run(w);a.m.tap()}assert.deepEqual(a.heard.map(h=>h.k),['drum','slap','slap']);assert.equal(a.m.taps,3);b.t=a.t;a.run(.5);for(const[,q]of a.sent)b.m.hear(3,q);assert.deepEqual(b.heard.map(h=>h.k),['drum','slap','slap']);
  a.m.begin('drum',a.m.keep());assert.equal(a.m.loop.length,3);a.D.held='stick';a.run(.1);assert.equal(a.m.loop,null,'not without the drum in your hands');a.m.sing(true);a.e.st='sneak';a.run(.1);assert(!a.m.sings)}
// a rock face sends the drum back late and quieter, and a deep cave breathes only when it blows
{const c={x:5,z:0,y0:0,sort:2,len:.7,front:[5,0]},a=rig(0,[c]);a.run(.1);a.m.tap();const E=a.heard.filter(h=>h.back);assert.equal(E.length,1);near(E[0].at,220/343);assert(E[0].v<a.heard[0].v/2);assert.equal(E[0].p[0],5);a.heard.length=0;a.run(12);assert(!a.heard.some(h=>h.k==='moan'));a.wind=.7;a.run(12);const L=a.heard.filter(h=>h.k==='moan');assert(L.length>1&&L.every(h=>h.p[0]===5&&h.hz>=70&&h.hz<140))}
// a flute has a line every time round, the same one whoever sings has, and stops when it's put away. Nobody sings while they play
{for(let n=0;n<16;n++){assert(air(n).length);assert.deepEqual(air(n),verse(n,n%2*.25))}const a=rig(0),b=rig(2);a.D.held='flute';a.run(1);b.run(1);a.m.sing(true);a.m.begin('flute',[]);assert(!a.m.sings);for(let i=0;i<8;i++){a.run(1);b.run(1);for(const[,q]of a.sent.splice(0))b.m.hear(3,JSON.parse(JSON.stringify(q)))}
  assert(b.heard.filter(h=>h.k==='flute').length>=5&&!b.heard.some(h=>['drum','tock','slap','sing'].includes(h.k)));assert.deepEqual(b.m.of(3),{drum:false,sing:false,flute:true});assert.deepEqual(b.m.near(0,0,10),[3]);a.m.sing(true);assert(a.m.sings&&!a.m.inst);a.m.begin('flute',[]);a.D.held='';a.run(.1);assert(!a.m.on)}
// a whistle is heard once by each of them, straight away for whoever blows it, and isn't music to join in with
{const a=rig(0),b=rig(100/22);a.D.held='whistle';a.run(.5);b.run(.5);a.m.pipe();assert.deepEqual(a.heard.map(h=>h.k),['whistle']);b.t=a.t;a.run(.5);for(const[,q]of a.sent)b.m.hear(3,q);assert.deepEqual(b.heard.map(h=>h.k),['whistle']);assert.deepEqual(b.m.near(0,0,10),[]);assert(!b.m.of(3).drum)}
console.log('Music: all good');
