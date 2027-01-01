// What animals need from water, and what ice and banks will take: node tools/test-water.mjs
import {bearing,thirst,chill,scales,SNOW} from '../winter.js';
import {total} from '../rules.js';
import {waits,GERMS,BOIL,THIRST} from '../water.js';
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
// how dry he lets himself get before he drinks it of his own accord
{const {river,lake}=GERMS;
is('boiled water he drinks as soon as he could do with a drink',waits(0,0)===THIRST.want);
is('with nothing else he drinks from a lake, but later than from a river',waits(river,0)>waits(lake,0)&&waits(lake,0)>0);
is('the better his other choices, the longer he waits',[river,lake].every(g=>waits(g,0)>waits(g,1)-1e-9&&waits(g,1)>=waits(g,2)&&waits(g,0)>waits(g,2)));
is('a lake he could boil he leaves until he is parched, and then he drinks',waits(lake,1)===BOIL.parched&&BOIL.parched>0);
is('what something rots in he never touches',waits(.5,0)===0)}
console.log(bad?bad+' wrong':'all good');process.exit(bad?1:0);
