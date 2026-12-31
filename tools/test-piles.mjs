// Quick check of the stone pile and log pile you place: node tools/test-piles.mjs
import {MAKE,HOARD,BUILDS,STUFF,THINGS,CHORES} from '../rules.js';
let bad=0;const ok=(t,v)=>{if(!v){bad++;console.log('NOT OK',t)}};
for(const [k,of] of Object.entries(HOARD.of)){const r=MAKE.find(r=>r.k===k);ok(k+' can be placed',r?.put);ok(k+' is in the build menu',BUILDS.order.includes(k));ok(k+' holds something that piles up',STUFF.includes(of));ok(k+' keeps a set number on him',HOARD.keep[of]>=0&&HOARD.keep[of]<THINGS[of].cap)}
ok('he keeps the stones that belong in his kit',HOARD.keep.stone===(CHORES.carry.stone||0));
console.log(bad?bad+' not ok':'all ok');process.exit(bad?1:0);
