// node tools/test-temper.mjs: what is hurt mostly runs, and a hunter weighs you up before it commits. The sums are in rules.js, under "fight, or get away"
import {HUMANS} from '../humans.js';import {toughness} from '../toughness.js';import {BIG} from '../cast.js';import {angry,doubt,wants} from '../rules.js';
let bad=0;const ok=(v,t)=>{if(!v){bad++;console.log('WRONG:',t)}};
const turns=(n,o)=>{const r=BIG.find(r=>r[0]===n),a=HUMANS[n].awake;return angry({mood:(a[2]+a[3])/100,kg:toughness(r).kg,d:1,...o})};
const plants=BIG.filter(r=>HUMANS[r[0]]&&/^(plants|seeds|roots)/.test(HUMANS[r[0]].food)),n=plants.filter(r=>turns(r[0])>.5);
ok(!n.length,'plant eaters that turn on you more often than not: '+n.map(r=>r[0]));
for(const r of plants)ok(turns(r[0],{d:9})<=turns(r[0]),r[0]+' is angrier about a spear from far off');
ok(turns('Silesaurus')===0,'a small nervous runner turns and fights');ok(turns('Silesaurus',{stuck:1})>0,'one with no way out never fights');
ok(turns('Placerias')>turns('Jachaleria'),'tusks make no difference');ok(turns('Placerias',{touchy:1})>turns('Placerias')+.2,'young make no difference');
ok(turns('Postosuchus')>.5,'a big hunter takes a stab lying down');ok(turns('Coelophysis')<.1,'a light hunter alone fights on');
ok(turns('Placerias',{left:.2})<turns('Placerias')*.5,'one nearly done for fights on');
const me={kg:273,hunger:.7};ok(doubt({...me,faced:1,armed:1})>.5,'facing a hunter with a spear does too little');ok(doubt({...me,ran:1})<.1,'running doesn’t cost you');ok(doubt({...me,hunger:1,faced:1})<doubt({...me,faced:1}),'hunger makes no difference');
ok(wants(.2)===0&&wants(1)===1,'a fed hunter hunts');
console.log(bad?bad+' wrong':'Animals fight when they should, and mostly leave');process.exit(bad?1:0);
