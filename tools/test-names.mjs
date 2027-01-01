// camp.js is one big function, so a name made inside it can quietly hide one it imports, and the syntax check says nothing. That once took every loose stick and stone out of the world (the cellar's CELL hid the size of the grid they lie on)
import fs from 'fs';import assert from 'assert';
const hidden=src=>{const names=new Set;for(const m of src.matchAll(/^import ?\{([^}]*)\}/gm))for(const n of m[1].split(','))names.add(n.split(' as ').pop().trim());const L=[];
  for(const m of src.matchAll(/^ {2}(?:let|const|var) (.*)$/gm)){let d=0,cur='';const out=[];for(const c of m[1]){if('([{'.includes(c))d++;if(')]}'.includes(c))d--;if(d<0||c===';'&&!d)break;if(c===','&&!d){out.push(cur);cur=''}else cur+=c}out.push(cur);for(const o of out){const n=/^\s*([\w$]+)\s*(=|$)/.exec(o);if(n&&names.has(n[1]))L.push(n[1])}}
  for(const m of src.matchAll(/^ {2}(?:async )?function ([\w$]+)/gm))if(names.has(m[1]))L.push(m[1]);return L};
assert.deepEqual(hidden("import {CELL,age} from './rules.js';\nexport function camp(){\n  let a=f(1,2),CELL=null;\n  function age(){}\n}"),['CELL','age']);
const src=fs.readFileSync(process.argv[2]||new URL('../camp.js',import.meta.url),'utf8');
assert.deepEqual(hidden(src),[],'these names in camp.js hide ones it imports');
console.log('ok: nothing in camp.js hides what it imports');
