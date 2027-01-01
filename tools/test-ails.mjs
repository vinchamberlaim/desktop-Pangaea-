// Run with: node tools/test-ails.mjs
// Everything that can be wrong with you shows, worst first, in two or three words with a picture, and nothing gives away what you couldn't know.
import {readFileSync,writeFileSync,mkdtempSync} from 'fs';import {tmpdir} from 'os';import {join,dirname} from 'path';import {fileURLToPath,pathToFileURL} from 'url';import assert from 'assert';
const home=join(dirname(fileURLToPath(import.meta.url)),'..'),t=mkdtempSync(join(tmpdir(),'ails-'));writeFileSync(join(t,'package.json'),'{"type":"module"}');for(const f of['ails.js','wheel.js','rules.js','grove.js','winter.js'])writeFileSync(join(t,f),readFileSync(join(home,f),'utf8').replace(/\?v=\d+/g,''));
const {ails,clearOf}=await import(pathToFileURL(join(t,'ails.js')).href),{pics}=await import(pathToFileURL(join(t,'wheel.js')).href);
const well={neck:0,leg:0,splint:0,sprain:0,bent:0,limb:{},cuts:[],part:()=>false,sting:0,ill:0,cold:0,numb:0,hot:0,hp:1,air:1,belly:1,water:1,low:{water:.3,belly:.2},self:true},on=o=>ails({...well,...o}),cut={d:.5,g:.6,q:0,b:0,care:0};
assert.deepEqual(on({}),[]);
const CASES={Bleeding:{cuts:[{...cut,b:.3}]},'Can’t move':{neck:2},'Broken leg':{leg:9},'Lost leg':{limb:{legL:{s:2,q:0,b:0,fresh:1}}},'Bad stump':{limb:{armL:{s:2,q:.5,b:0,fresh:1}}},Freezing:{numb:.5},Cold:{cold:.8},'Burning bite':{sting:.4},'Bad wound':{cuts:[{...cut,q:.7}]},'Sore wound':{cuts:[{...cut,q:.1}]},'Torn arm':{limb:{armR:{s:1}}},Sick:{ill:5},'Very weak':{hp:.2},'Too hot':{hot:.9},'Hurt neck':{neck:1},'Sore ankle':{sprain:5},'Worn out':{air:.05},Thirsty:{water:.2},Dry:{water:.05},Hungry:{belly:.1},Starving:{belly:0},'A cut':{cuts:[cut]},'Leg tied up':{leg:9,splint:1},'Wooden leg':{limb:{legR:{s:3,peg:1}}},'Crooked leg':{bent:5}};
const seen=new Set;for(const[w,o]of Object.entries(CASES)){const L=on(o);assert.equal(L[0]?.w,w);for(const a of L){seen.add(a.w);assert(a.w.split(' ').length<4,a.w+' is too long');assert(!a.bad||pics[a.i],a.w+' has no picture');assert(!/venom|poison|infect|germ|boil/i.test(a.w+a.t),a.w+' gives something away')}}
// a wound that hasn't turned yet says nothing about whether it will
assert.equal(on({cuts:[{...cut,g:.9}]})[0].t,on({cuts:[{...cut,g:0}]})[0].t);
const all=on({leg:9,cuts:[{...cut,q:.2,b:.3}],ill:4,sting:.5,water:.1,belly:.1});assert.equal(all[0].w,'Bleeding');assert(all.every((a,i)=>!i||all[i-1].bad>=a.bad));
// the signs never lie over a message: below it if there is room, and gone if there isn't
{const b={x:12,y:160,w:150,h:130},m=(y,h,x=40,w=300)=>({x,y,w,h});assert.equal(clearOf(b,[],700),160);assert.equal(clearOf(b,[m(150,60)],700),216);assert.equal(clearOf(b,[m(66,100),m(172,60)],700),238);assert.equal(clearOf(b,[m(150,60,200,100)],700),160);assert.equal(clearOf(b,[m(150,60)],300),null)}
console.log(Object.keys(CASES).length+' things that can be wrong each show in a word or two');
