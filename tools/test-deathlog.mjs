// Run with: node tools/test-deathlog.mjs
// What killed you is written down with the minute before it, kept on the phone, and sent only where there is a store to send it to
import assert from 'node:assert/strict';
import {deathlog,bearing,side,LOG} from '../deathlog.js';
const M=1/22,box={};globalThis.localStorage={getItem:k=>box[k]??null,setItem:(k,v)=>{box[k]=String(v)}};
// looking north, which is -z: east is on your right
const N={x:0,z:-1};assert.equal(side(bearing(N,0,-1)),'ahead');assert.equal(side(bearing(N,1,0)),'right');assert.equal(side(bearing(N,-1,0)),'left');assert.equal(side(bearing(N,0,1)),'behind');assert.equal(side(bearing({x:1,z:0},0,1)),'right');
function rig(store=async()=>null){const s={now:0,e:{x:0,z:0,hp:1},L:[],seen:new Set};const G={me:()=>s.e,now:()=>s.now,near:()=>s.L,facing:()=>N,inView:b=>s.seen.has(b),hunts:b=>b.hunter,doing:()=>'Fishing',you:()=>({held:'spear'}),world:()=>({hour:20}),version:'1',store:()=>store()};s.D=deathlog(G);s.run=t=>{for(let i=0;i<t*5;i++){s.now+=.2;s.D.step(.2)}};return s}
const beast=(id,x,z,o={})=>({id,row:[id,'',4],grow:1,x:x*M,z:z*M,hunter:1,...o});
// comes from behind, never seen
{const s=rig(),b=beast('Rauisuchus',0,12),c=beast('Tawa',5,-5);s.L=[b,c];s.seen.add(c);s.run(10);b.mine={};s.run(4);b.z=1*M;s.e.hp=.4;s.D.hit(b,.6,'bite');s.run(2);s.e.hp=-.1;s.D.hit(b,.5);
  assert.equal(s.D.told(b),'It was about 4 metres long, and came from behind you. You never had it in view.');const r=s.D.died('Eaten by a Rauisuchus','',b);
  assert.equal(r.killer.kind,'Rauisuchus');assert.equal(r.killer.came.from,'behind');assert.equal(r.killer.came.away_m,12);assert.equal(r.killer.came.you_were,'Fishing');assert.equal(r.killer.ever_in_view,false);assert(Math.abs(r.killer.came.secs_before-6)<.7);assert.equal(r.hits.length,2);assert.equal(r.hits[1].left,0);assert.deepEqual(r.others_near.map(o=>[o.kind,o.seen]),[['Tawa',true]]);assert.equal(r.health[0][1],1);assert.equal(s.D.blame(),b);assert.equal(s.D.read().length,1)
  // the next character has nothing of it
  s.e={x:0,z:0,hp:1};s.L=[];s.run(1);assert.equal(s.D.blame(),null)}
// seen coming
{const s=rig(),b=beast('Postosuchus',3,-9);s.L=[b];s.seen.add(b);s.run(2);b.mine={};s.run(1);assert.equal(s.D.told(b),'It was about 4 metres long, and came from in front of you.')}
// nothing to do with an animal
{const s=rig(),r=s.D.died('Starved','');assert.equal(r.killer,null);assert.equal(r.title,'Starved')}
// sent once each, and kept for later when it fails
{box.deaths='';const got={};let down=true;const db={doc:p=>({set:async v=>{if(down)throw Error('no');got[p]=v}})},s=rig(async()=>db);await s.D.send();s.D.died('Starved','');await s.D.send();assert.equal(Object.keys(got).length,0);down=false;await s.D.send();await s.D.send();const k=Object.keys(got);assert.equal(k.length,1);assert(k[0].startsWith('deaths/'));assert(!('sent'in got[k[0]]));assert(s.D.read().every(r=>r.sent));
  for(let i=0;i<LOG.keep+5;i++)s.D.died('Starved','');assert.equal(s.D.read().length,LOG.keep)}
console.log('What killed you is written down, and sent only where it should be');
