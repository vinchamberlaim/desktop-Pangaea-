// What a felled tree gives: node tools/test-trees.mjs
import assert from 'node:assert/strict';
import {TREE,FELL,KILOS,STUFF,fellSecs,trunkKg,boughKg,logsIn,limbing,span,takeOff,takeTip,sized,barKg,cross,LENGTHS,resize,barkOn,coreIn,HEART,MAKE,THINGS,lacking,OUTDOES} from '../rules.js';
const at=m=>m/22;
// a bigger tree always gives more, and never more wood than was in it
for(let m=3.7,was=0;m<=11;m+=.1){const n=logsIn(at(m),0);assert(n>=was&&n*KILOS.log<=trunkKg(at(m),0),m+' m');was=n;assert(logsIn(at(m),1)<=n)}
assert(logsIn(at(3.7),0)<8&&logsIn(at(7),0)>=24&&logsIn(at(11),0)>100,'three saplings, or one good tree, make the walls of a cabin');
// the bark and chips that come loose while he chops weigh no more than the notch does
for(const m of[3.7,5,7,11]){const notch=TREE.wet*Math.PI*(m*TREE.thick)**3*TREE.notch,rounds=Math.ceil(fellSecs(at(m),'conifer',0)/FELL.chip);assert(rounds*KILOS.kindling<=notch*1.5+1,m+' m: '+rounds+' rounds, '+notch)}
// the branches: every go gives something, it ends, and what comes off is what was on
for(const m of[2.1,3.7,7,11])for(const k of[0,1]){const o={h:at(m),k,b:boughKg(at(m),k)},all=o.b;let n=0,kg=0;while(o.b>0&&n++<99){const q=limbing(o);assert(q.stick>0&&q.secs<4);kg+=q.stick*KILOS.stick+q.twigs*KILOS.twigs;o.b=o.b-q.kg<.3?0:o.b-q.kg}assert(n<=TREE.goes+1);if(m>3.5&&!k)assert(Math.abs(kg/all-1)<.2,m+' '+kg+' '+all)}
// a boat takes the thick end, and the rest is still logs
{const hull=o=>takeOff(o,4.8,TREE.hull),tree=m=>({h:at(m),k:0,n:logsIn(at(m),0)}),o=tree(9),r=hull(o);assert(r.n>0&&r.n<o.n/2&&r.u===4.8);assert(r.kg+span({...o,...r}).kg<=trunkKg(o.h,0)+.1&&r.kg+span({...o,...r}).kg>trunkKg(o.h,0)-12,'nothing is lost or gained');assert(!hull({...o,...r}));assert(!hull(tree(5)));assert(hull(tree(6.5)),'the trees that made one before still do')
  // one piece keeps the tree's own length and thickness, and gets shorter from the thin end
  const s=span(o);assert(s.long>8.9&&s.long<=9.01&&Math.abs(s.thick-.54)<.01&&s.thin<s.thick/2);let was=s.long;while(o.n>0){o.n--;const q=span(o);assert(q.long<=was&&q.from===0);was=q.long}assert(was<.4);assert(!takeOff(tree(5),6))}
// what he makes of a trunk that has to go home: he sizes it up by what he can pull
{const tree=m=>({h:at(m),k:0,n:logsIn(at(m),0)});for(const m of[3.7,5,7,9,11])for(const most of[60,140,280]){const o=tree(m),q=sized(o,most),s=span(o);if(!q){assert(m>8&&most<100,m+' '+most);continue}assert(q.long<=s.long+.01&&q.n>=0&&Math.abs(barKg(q.long,q.r)-q.kg)<1);assert(q.kg+q.n*KILOS.log<=s.kg+.1,'no more than there was');assert(q.kg<=most,m+' '+most+' '+q.kg);if(q.n)assert(cross(q.r)>5&&cross(q.r)<60)}
  assert(sized(tree(5),140).n===0,'a small one goes home whole');assert(sized(tree(9),280).long>sized(tree(9),140).long,'the stronger he is, the longer');{const o=tree(11);let n=0,q;while((q=sized(o,140))&&n++<9)o.n=q.n;const s=span(o);assert(n>0&&n<4&&s.kg>400&&s.thick>.6,'the fat end stays where it fell');console.log('An 11 m tree, for a beginner: '+n+' lengths to drag, and '+Math.round(s.kg)+' kg, '+s.long.toFixed(1)+' m long, to be worked where it fell')}const o=tree(9),q=takeTip(o,4.9);o.n=q.n;assert(Math.abs(span(o).long-4.1)<.5);assert(!takeTip(tree(5),7))}
// trees felled in an older version
{const h=at(7),o=resize({dn:1,h,k:0,n:4});assert(o.n===logsIn(h,0)&&o.b===0);const n=resize({dn:1,h,k:0,n:2}).n;assert(Math.abs(n/o.n-.5)<.1);assert.equal(resize({dn:1,h,k:0,n:0}).n,0);assert.equal(resize({dn:1,h,k:0,n:9,b:3}).n,9)}
// the hard middle: next to none in a thin tree, a lot in a fat one, only in the kinds that have it, and no wood from nowhere
{const tree=(m,k=0)=>({h:at(m),k,n:logsIn(at(m),k)});assert(!coreIn(tree(3.7),'conifer'));let was=0;for(let m=4;m<=11;m+=.25){const o=tree(m),c=coreIn(o,'conifer'),n=c?.n||0;assert(n>=was,m+' m');was=n;assert(!coreIn(o,'araucaria')&&!coreIn(o,'ginkgo')&&!coreIn(o,undefined));if(!c)continue;
    assert(n*KILOS.core+c.split*KILOS.split+c.left.n*KILOS.log<=trunkKg(o.h,0),m+' m');assert(c.split*KILOS.split>n*KILOS.core,'most of it is still firewood')}
  assert(was>coreIn(tree(7),'conifer').n*3,'fatness matters');
  // piece after piece it ends, with logs left over, and the fuller end gives the most
  const o=tree(9);let c,N=[];while((c=coreIn(o,'conifer'))&&N.length<9){N.push(c.n);Object.assign(o,c.left)}assert(N.length>1&&N.length<5&&o.n>0&&N.every((n,i)=>!i||n<=N[i-1]),N+' '+o.n);console.log('A 9 m conifer: '+N.join(', ')+' lengths of heartwood, and '+o.n+' logs left');
  // begun on, it keeps that piece until somebody finishes it: cutting logs off the thin end changes nothing about it
  const q=tree(7),a=coreIn(q,'conifer');q.n-=5;const b=coreIn(q,'conifer');assert(b.n===a.n&&b.split===a.split);
  const make=k=>MAKE.filter(r=>r.k===k);assert(!lacking(make('heartspear')[0],{core:1,knife:1}));assert(make('bigspear').filter(r=>!r.without||r.without!=='core').length===1);
  assert(!THINGS.heartspear.snap&&THINGS.heartspear.power>THINGS.hardspear.power&&THINGS.heartspear.power<THINGS.bonespear.power&&OUTDOES.spear.includes('heartspear'));
  for(const m of[4,5,6,7,8,9,10,11]){const c=coreIn(tree(m),'conifer');console.log(m+' m conifer: '+(c?c.n+' lengths of heartwood and '+c.split+' split logs from the first piece, '+Math.round(Math.ceil(c.split/HEART.go)*HEART.secs)+' s':'no core worth having'))}}
// bark: a strip for each log, which goes with the log when that is cut, and none on a dead tree. The fibre in it weighs less than the strip, and is slower to get than picking it off a plant
{const o={h:at(5),k:0,n:logsIn(at(5),0)},all=barkOn(o);assert.equal(all,o.n);o.r=all-3;assert.equal(barkOn(o),all-3);o.n=2;assert.equal(barkOn(o),2);o.r=0;assert.equal(barkOn(o),0);assert.equal(barkOn({k:1,n:9}),0);
  const f=MAKE.find(r=>r.k==='fibre');assert(KILOS.fibre*(f.makes||1)<=KILOS.bark*f.need.bark&&f.t>3);assert(!lacking(f,{bark:1}))}
for(const k of['stick','twigs','bark','kindling','log','core'])assert(STUFF.includes(k),k+' can lie in a pile');
for(const m of[3.7,5,7,9,11])console.log(m+' m: '+Math.round(fellSecs(at(m),'conifer',0))+' s to fell, '+logsIn(at(m),0)+' logs, '+boughKg(at(m),0)+' kg of branches');
console.log('Trees give what is in them');
