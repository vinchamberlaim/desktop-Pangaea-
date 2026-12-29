// Loads the game's own files, which are written for a browser, into Node: three.js comes from npm, with the drawing left out (three.mjs), and web addresses give nothing
import {readFile} from 'node:fs/promises';import {pathToFileURL,fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const GAME=new URL('../../',import.meta.url).href,THREE=pathToFileURL(createRequire(import.meta.url).resolve('three').replace(/build[^]*$/,'')).href;
export async function resolve(s,c,n){if(s==='three')return{url:new URL('three.mjs',import.meta.url).href,shortCircuit:true};if(s==='three-real')return{url:THREE+'build/three.module.js',shortCircuit:true};if(s.startsWith('three/addons/'))return{url:THREE+'examples/jsm/'+s.slice(13),shortCircuit:true};
  if(/^https?:/.test(s))return{url:'data:text/javascript,export default null',shortCircuit:true};return n(s,c)}
export async function load(u,c,n){if(u.startsWith(GAME)&&!u.startsWith(GAME+'relay/')&&/\.js(\?|$)/.test(u))return{format:'module',source:await readFile(fileURLToPath(u.split('?')[0])),shortCircuit:true};return n(u,c)}
