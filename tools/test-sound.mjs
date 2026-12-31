// Every sound has a source: node tools/test-sound.mjs
import {readFileSync,readdirSync} from 'node:fs';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),src=Object.fromEntries(readdirSync(home).filter(f=>f.endsWith('.js')&&!f.endsWith('.min.js')).map(f=>[f,readFileSync(home+f,'utf8')])),S=src['sound.js'];
// only sound.js can make a noise, and there it's only cry() and foley(), which must be told where, and rain. (idea.js opens a context to turn a recording into text; it plays nothing)
for(const[f,t]of Object.entries(src))if(f!=='sound.js')assert(!/createOscillator|createBufferSource\(\);[^\n]*connect\((?!o\.)|new Audio\(/.test(t),f+' makes its own noise');
for(const l of S.split('\n'))if(l.includes('.loop=true'))assert(l.includes('.stop(')||l.includes('function beds'),'only rain may play without a break');
// each small sound asked for by name exists
const kinds=new Set([...S.slice(S.indexOf('export function foley')).matchAll(/case'(\w+)'/g)].map(m=>m[1]));let n=0;
for(const[f,t]of Object.entries(src))for(const m of t.matchAll(/\b(?:foley_?|fol|snd|sound)\((?:[\w>.&|!]+\?)?'(\w+)'/g)){if(f==='sound.js')continue;n++;assert(kinds.has(m[1]),f+' asks for '+m[1]+', which sound.js can’t make')}
assert(n>20);console.log('Sound: all good.',n,'places ask for a sound,',kinds.size,'kinds')
