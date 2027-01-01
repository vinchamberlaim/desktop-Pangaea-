// What animals need from water, and what ice and banks will take: node tools/test-water.mjs
import {bearing,thirst,chill,scales,SNOW} from '../winter.js';
import {total} from '../rules.js';
let bad=0;const is=(what,ok)=>{if(!ok)bad++;console.log((ok?'ok   ':'BAD  ')+what)};
const thickest=1.15,kilos=[.05,1,20,60,250,1000,9000];
is('an ordinary person with nothing on them needs what they always did',Math.abs(bearing(60*total(1,0))-SNOW.bear)<1e-9);
is('a load makes the ice work harder',bearing(60*total(1,120))>bearing(60*total(1,0)));
is('the heavier it is, the thicker the ice has to be',kilos.every((k,i)=>!i||bearing(k)>=bearing(kilos[i-1])));
is('a small animal can cross',bearing(20)+.04<.7);
is('no ice here carries half a tonne',bearing(500)>thickest);
is('big ones have to drink more often than small ones',thirst(9000,0)>thirst(1,0)*2);
is('winter dries nobody out faster',kilos.every(k=>thirst(k,1)<thirst(k,0)));
is('cold costs food, and small ones most',chill(.05,1)>chill(9000,1)&&chill(9000,1)>=1&&chill(1,0)===1);
is('the heavier it is, the gentler the bank has to be',kilos.every((k,i)=>!i||scales(k)<=scales(kilos[i-1]))&&scales(9000)>.3);
console.log(bad?bad+' wrong':'all good');process.exit(bad?1:0);
