// Puts people made on the PC into the game: node tools/make-crowd.mjs <folder with index.json and one folder for each person>
// Their pictures go in people/, and everything that is numbers and words goes in crowd.js, as the page a copy of the game is played from may not let it fetch data files.
// The folder is only data: each number is checked, and nothing else in it is kept.
import {readFileSync,writeFileSync,copyFileSync,mkdirSync,existsSync,rmSync} from 'node:fs';import {join,dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
const home=resolve(dirname(fileURLToPath(import.meta.url)),'..'),from=process.argv[2];if(!from)throw Error('Say which folder the people are in');
const J=f=>JSON.parse(readFileSync(join(from,f),'utf8')),int=(v,a,b)=>{if(!Number.isInteger(v)||v<a||v>b)throw Error('Odd number '+v);return v},L=[],to=join(home,'people');
rmSync(to,{recursive:true,force:true});mkdirSync(to);
for(const{id}of J('index.json')){if(!/^p\d{4}-[0-9a-f]{6}$/.test(id))throw Error('Odd name '+id);const p=J(id+'/person.json');if(p.relief.length!==1127||p.wide.length!==45||p.look.length!==6||p.brow.length!==5)throw Error(id+' is the wrong size');
  if(!(p.seed>0&&p.seed<1e4)||!p.words.every(w=>/^[a-z][a-z -]{1,30}$/.test(w)))throw Error(id+' has odd words');
  L.push({id,look:p.look.map(v=>int(v,0,8)),words:p.words,seed:p.seed,mouth:int(p.mouth,100,600),brow:p.brow.map(b=>b.slice(0,3).map(v=>int(v,-200,1500))),wide:p.wide.map(v=>int(v,-200,1500)),relief:p.relief.map(v=>int(v,-1500,1500))});
  for(const k of['skin','bump','face']){const f=join(from,id,k+'.webp'),b=readFileSync(f);if(b.toString('latin1',0,4)!=='RIFF'||b.toString('latin1',8,12)!=='WEBP')throw Error(f+' is no picture');copyFileSync(f,join(to,id+'-'+k+'.webp'))}}
writeFileSync(join(home,'crowd.js'),'// The people there are to pick from, one of each. Made by tools/make-crowd.mjs, not by hand. None of them is anybody.\n// look: as in looks.js. words: what they look like. relief, wide, brow, mouth: how their face is shaped, in tenths of a millimetre (made.js). Pictures: people/\nexport const CROWD=[\n'+L.map(p=>JSON.stringify(p)).join(',\n')+'];\n');
console.log(L.length+' people');
