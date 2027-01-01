// Run with: node tools/test-soup.mjs
// Checks that soup is worth what goes into it and no more, that what would go off first goes in first, and that nothing bad for him goes in by itself.
import {cpSync,writeFileSync,mkdtempSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),t=mkdtempSync(join(tmpdir(),'soup-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of readdirSync(home).filter(f=>f.endsWith('.js')))cpSync(join(home,f),join(t,f));
const V=(await import('node:fs')).readFileSync(join(home,'soup.js'),'utf8').match(/\?v=(\d+)/)[1],S=await import(pathToFileURL(join(t,'soup.js')).href),R=await import(pathToFileURL(join(t,'rules.js')).href+'?v='+V),W=await import(pathToFileURL(join(t,'water.js')).href);
const meat=(f=.9,c=0,o={})=>({from:'Coelophysis',diet:'meat',f,c,...o}),near=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' '+b),bug={from:Object.keys(R.CRITTERS)[0],diet:'bug',f:1,c:1};
assert.equal(S.soup([],0),null);assert.deepEqual([S.soup([],1).n,S.soup([],1).fd],['bone broth',R.BROTH.food]);
{const a=meat(.9),b=meat(.3),q=S.soup([a,b],0);assert.equal(q.L[0],b,'the older piece first');near(q.fd,q.L.reduce((s,p)=>s+R.fill({...p,c:1}),0));assert.equal(q.n,'meat soup');assert(q.rk<.1,'it is cooked through');assert(a.c===0&&b.c===0,'looking at it changes nothing')}
for(const[p,why]of[[meat(0),'rotten'],[meat(.9,2),'burnt'],[{from:'guts',diet:'meat',f:1,c:0},'guts'],[{from:'you',diet:'meat',f:1,c:0},'somebody'],[{from:'redseed',diet:'plant',f:1,c:1},'poison']])assert.equal(S.soup([p],0),null,why+' stays out');
{const q=S.soup(Array.from({length:20},()=>({...bug})),0);assert(q.L.length<=S.SOUP.most&&q.n==='bug soup')}
{const q=S.soup([meat(),{from:'nut',diet:'plant',f:1,c:1}],1);assert(q.bone&&q.fd>=R.fill(meat(1,1))+R.BROTH.food-1e-9)}
// left standing it goes bad, at about the pace of cooked meat, and hot soup doesn't
{const o={w:1,g:0,h:0,br:1};let s=0;while(o.g<W.BOIL.clear&&s<1e4){W.cool(o,1);s++}assert(s>900&&s<2500,'goes off in '+s);const h={w:1,g:0,h:1,br:1};W.cool(h,5);assert.equal(h.g,0);const w={w:1,g:0,h:0};for(let i=0;i<1e4;i++)W.cool(w,1);assert(w.g<=W.GERMS.lake)}
console.log('Soup is worth what goes in it');
