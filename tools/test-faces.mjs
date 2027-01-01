// Run with: node tools/test-faces.mjs
// Checks when players' faces change, and that nothing odd sent by another phone gets through. Needs no browser.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const dir=mkdtempSync(join(tmpdir(),'faces-')),f=join(dir,'face.js');writeFileSync(join(dir,'package.json'),'{"type":"module"}');for(const n of['face.js','looks.js'])writeFileSync(join(dir,n),readFileSync(fileURLToPath(new URL('../'+n,import.meta.url))));const {faces,told,MOODS,MOOD}=await import(pathToFileURL(f).href);
function world(o={}){const w={t:100,me:{x:0,z:0,y:0,hp:1,air:1,red:0},up:false,night:0,sees:true,near:[],bodies:[],fire:false,sent:[],body:{grim:0,cold:0,ill:0,data:{leg:0,sprain:0,belly:1,water:1},fever:()=>0},...o};
  w.F=faces({me:()=>w.me,above:()=>w.up,now:()=>w.t,night:()=>w.night,ht:()=>0,sees:()=>w.sees,near:()=>w.near,fierce:()=>true,bodies:()=>w.bodies,byFire:()=>w.fire,say:(...a)=>w.sent.push(a),body:w.body});
  w.run=(s,each)=>{const L=[];for(let i=0;i<s*20;i++){w.t+=.05;each?.(i);w.F.step(.05);if(L.at(-1)!==w.F.mood)L.push(w.F.mood)}return L};return w}
let w=world();assert.deepEqual(w.run(1),['calm']);
w.F.horror(.1,0,.8,2);assert.deepEqual(w.run(60),['flinch','horror','grimace','numb','calm'],'seeing a friend die');assert.equal(w.body.grim,1);
assert(w.sent.every(a=>told(a)),'whatever is sent is taken');
w=world();w.sees=false;w.F.horror(.1,0,.8,2);assert.deepEqual(w.run(8),['fear','calm'],'heard but not seen');assert.equal(w.body.grim,0);
w=world();w.F.horror(1.3,0,.3,0);assert.deepEqual(w.run(2),['calm'],'far off and small');
w=world({night:1});w.F.horror(.7,0,.8,2);assert.equal(w.run(1)[0],'fear','too dark to see it');
w=world();w.F.horror(.1,0,.25,0);assert.deepEqual(w.run(6),['grimace','calm'],'an animal killed close by');assert.equal(w.body.grim,0);
w=world();w.run(4,()=>w.F.horror(.1,0,1,3));assert.equal(w.body.grim,1,'one horror counts once');assert.equal(w.F.mood,'horror','for as long as it goes on');
{const fresh=world(),old=world();old.body.grim=40;fresh.F.horror(.1,0,.8,2);old.F.horror(.1,0,.8,2);const a=fresh.run(1),b=old.run(1);assert(a.includes('horror')&&!b.includes('horror')&&b.includes('grimace'),'somebody who has seen a lot');assert(old.F.now.k<fresh.F.now.k)}
w=world();w.me.red=1;w.me.hp=.6;assert.equal(w.run(.2)[0],'pain');w.me.red=0;assert.equal(w.run(3).at(-1),'calm');
w=world();w.near=[{x:.3,z:0,y:0,size:.3,mine:{}}];assert.deepEqual(w.run(1),['fear']);w.near=[];assert(w.run(12).includes('ease'),'relief when it gives up');
for(const[k,v,m]of[['cold',.9,'cold'],['ill',5,'ache']]){w=world();w.body[k]=v;assert.deepEqual(w.run(1),[m])}
for(const[k,v,m]of[['leg',50,'ache'],['belly',.05,'weary'],['water',.05,'weary']]){w=world();w.body.data[k]=v;assert.deepEqual(w.run(1),[m])}
w=world();w.me.air=.1;assert.deepEqual(w.run(1),['puffed']);w=world({fire:true});assert.deepEqual(w.run(1),['ease']);w=world({up:true});assert.deepEqual(w.run(1),['blank']);
w=world({bodies:[{x:.1,z:0,id:'a',rot:.02}]});assert(w.run(3).includes('horror'),'finding a body');w.run(60);assert(!w.run(20).includes('horror'),'only the first time');
w=world({bodies:[{x:.1,z:0,id:'b',rot:1}]});assert.deepEqual(w.run(2),['calm'],'old bones');
w=world();w.F.horror(.1,0,.8,2);w.run(1);w.me={...w.me,dead:1};w.run(1);w.me=null;w.run(.1);w.me={x:0,z:0,hp:1,air:1,red:0};assert.deepEqual(w.run(1),['calm'],'a new start is a clean slate');
// not every message is a kind one
for(const a of[null,1,'x',{},[],[99,1],[-1,1],[1.5,1],['2',1],[2],[2,2],[2,-1],[2,NaN],[2,'1'],['__proto__',1],[2,null]])assert.equal(told(a),null,JSON.stringify(a));
assert.deepEqual(told([2,.5,1e9,0,0]),{m:2,k:.5,at:null});assert.deepEqual(told([2,.5,1,0,NaN]),{m:2,k:.5,at:null});assert.deepEqual(told([2,.5,1,0,3,'more']),{m:2,k:.5,at:[1,0,3]});assert.equal(MOODS[MOOD.horror].n,'horror');
console.log('Faces change when they should');
