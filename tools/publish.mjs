// Makes the copy of the game that people play: the same game, squashed, without the comments. window.P, the test controls, is cut down to
// the few things a problem report (idea.js) reads, and none of them can change the game.
// Run with: cd tools && npm install && node publish.mjs <empty or earlier folder to fill> [https://address/it/will/have/]
// Cover Spotter (covers) is left out. Nothing in the game needs this. It is there so the readable source can stay private while the page stays public.
import {build} from 'esbuild';
import {readFileSync,writeFileSync,existsSync,readdirSync,rmSync,mkdirSync,cpSync} from 'fs';
import {join,dirname,resolve,relative} from 'path';
import {fileURLToPath} from 'url';

const home=resolve(dirname(fileURLToPath(import.meta.url)),'..'),[to,address]=process.argv.slice(2),MARK='.made-by-publish';
if(!to)throw Error('Say which folder to fill');
const out=resolve(to);
if(!relative(home,out)||relative(out,home)===''||!relative(out,home).startsWith('..'))throw Error('That folder holds the source');
// only ever empties a folder that this made, and leaves .git alone
if(existsSync(out)){const L=readdirSync(out).filter(f=>f!=='.git');if(L.length&&!L.includes(MARK))throw Error(out+' has something else in it');for(const f of L)rmSync(join(out,f),{recursive:true})}
mkdirSync(out,{recursive:true});

const page=readFileSync(join(home,'index.html'),'utf8'),entry=[...page.matchAll(/<script type="module" src="([\w-]+\.js)\?v=\d+"/g)].map(m=>m[1]);
if(!entry.length)throw Error('Found no scripts in index.html');
// every file is asked for with ?v=…, which isn't part of its name. Built together, so that what two of them share, such as the sound, is still one thing
const SAFE='window.P={R:{getPixelRatio:()=>R.getPixelRatio(),shadowMap:{get enabled(){return R.shadowMap.enabled}}},LAND:{place:(x,z)=>({n:LAND.place(x,z).n})},get day(){return day},get ME(){return ME&&{x:ME.x,z:ME.z}},get OFF(){return{x:OFF.x,z:OFF.z}}};!1&&';
const names={name:'names',setup(b){
  b.onResolve({filter:/^\.\/.*\?v=\d+$/},a=>({path:join(a.resolveDir,a.path.split('?')[0])}));
  b.onLoad({filter:/life\.js$/},a=>{const s=readFileSync(a.path,'utf8'),n=s.split('window.P=').length-1;if(n!==1)throw Error('Expected window.P once in life.js, found '+n);return{contents:s.replace('window.P=',()=>SAFE),loader:'js'}})}};
await build({entryPoints:[...entry,'land-worker.js'].map(f=>join(home,f)),outdir:out,bundle:true,splitting:true,minify:true,format:'esm',target:'es2022',
  external:['three','three/addons/*','https://*'],chunkNames:'[hash]',plugins:[names],logLevel:'error'});

writeFileSync(join(out,'index.html'),address?page.replaceAll('https://vinchamberlaim.github.io/desktop-Pangaea-/',address.replace(/\/*$/,'/')):page);
for(const f of['sw.js','manifest.webmanifest','icons','faces','people','skins','world.webp','world.png','voices.mp3','breath.mp3','CREDITS.txt'])cpSync(join(home,f),join(out,f),{recursive:true});
writeFileSync(join(out,'.nojekyll'),'');writeFileSync(join(out,MARK),'Made from the source by tools/publish.mjs. Change the source, not this.\n');
console.log('Filled '+out+' with '+readdirSync(out).length+' files and folders');
