// Soup: whatever is in reach that can be eaten, put in water that has just boiled. Nothing here is a recipe. What goes in is what would go off first, one of each sort and then more until there is a meal in it,
// and what it is worth is what those things are worth cooked, no more. It makes raw meat safe as a fire does, and gives him the water and the warmth as well.
// A bowl of it is a bowl of water (water.js) with br: 1, fd: what a full one feeds, rk: the chance that it makes him ill, n: what it is called, of: what is in it
import {BIG} from './cast.js?v=1909300000';
import {BROTH,fill,risk,lastsFor,isBug,isGrub,isGuts} from './rules.js?v=1909300000';
import {isNut} from './grove.js?v=1909300000';

// full: when there is enough in it. most: pieces in a bowl. warm: how much of the cold a bowlful takes off him, if he drinks it hot
export const SOUP={full:.55,most:6,warm:1.6,secs:4.5};
const FISHES=new Set(BIG.filter(r=>r[1]==='fish').map(r=>r[0])),KNOWN=new Set(BIG.map(r=>r[0]));
const NAMES={meat:'meat soup',fish:'fish soup',bug:'bug soup',seed:'seed soup'};
export const sortOf=p=>isNut(p)?'seed':isBug(p)?'bug':FISHES.has(p.from)?'fish':'meat';
const done=p=>isNut(p)?p:{...p,c:p.c||1};
// what he would put in by himself: nothing rotten, burnt or foul, no guts, and nobody he might have known
export const fit=p=>p.f>0&&p.c!==2&&!isGuts(p)&&(isNut(p)||isBug(p)||KNOWN.has(p.from))&&risk(done(p))<=.1;
// L: the pieces there are. bone: is there one to spare? Gives {L: which go in, bone, fd, rk, n}, or nothing if there is nothing to make it from
export function soup(L,bone){const F=L.filter(fit),other=F.filter(p=>sortOf(p)!=='bug'&&sortOf(p)!=='seed'),/* a skewer isn't pulled apart for it while there is meat */A=(other.length?F.filter(p=>sortOf(p)!=='bug'):F).sort((a,b)=>lastsFor(a)-lastsFor(b)),seen=new Set,put=[];let fd=0;
  const add=p=>{put.push(p);seen.add(sortOf(p));fd+=fill(done(p))};
  for(const p of A)if(!seen.has(sortOf(p))&&fd<SOUP.full&&put.length<SOUP.most)add(p);
  for(const p of A)if(!put.includes(p)&&fd<SOUP.full&&put.length<SOUP.most)add(p);
  if(!put.length&&!bone)return null;
  return{L:put,bone:bone?1:0,fd:fd+(bone?BROTH.food:0),rk:1-put.reduce((s,p)=>s*(1-risk(done(p))),1),n:put.length?NAMES[['meat','fish','bug','seed'].find(k=>seen.has(k))]:'bone broth'}}
// what it goes down as in the book
export const eatenAs=p=>isGrub(p)?'Grubs':isNut(p)?p.from+' boiled':p.from;
