// Picking somebody from the people in crowd.js. There is one of each, and once picked they are gone (Vin). Until there is a server to keep count for everybody, all a phone knows of is
// whoever was picked on it, and the friends who are there. So each phone goes through them in an order of its own, which makes it less likely that two players pick the same one, and no more than that.
import {PARTS} from './looks.js?v=1916300000';
import {describe} from './describe.js?v=1916300000';
// words that say something about a face, and what they mean in crowd.js
const SCAR=['scarred cheek','scarred forehead','scarred lip'],SAME={old:['old','very old'],elderly:['old','very old'],ancient:['very old'],young:['young'],big:['heavy','strong'],fat:['heavy'],chubby:['heavy'],heavy:['heavy'],strong:['strong'],muscular:['strong'],thin:['lean'],skinny:['lean'],slim:['lean'],lean:['lean'],
  scar:SCAR,scars:SCAR,scarred:SCAR,rugged:['rugged'],rough:['rugged'],weathered:['weathered','rugged'],clean:['clean'],freckles:['freckles'],freckled:['freckles'],pockmarked:['pockmarks'],broken:['broken nose'],hooked:['hooked nose'],square:['square face','strong jaw'],bony:['bony face'],round:['round face']};
export const knows=w=>Object.hasOwn(SAME,w);
const far=(i,a,b)=>a===b?0:i===0?((a>2)!==(b>2)?4:1):i===2?Math.min(3,Math.abs(a-b)):i===4||i===5?Math.min(2,Math.abs(a-b)*.8):1.5;
// all of them, nearest to the words first
export function nearest(text,list){
  // a part of the look counts only if the words said it: it then comes out the same whatever it started from
  const A=describe(text,PARTS.map(()=>0)).L,B=describe(text,PARTS.map(([,L])=>L.length-1)).L,say=String(text).toLowerCase().split(/[^a-z]+/).filter(knows),sex=(A[0]>2)===(B[0]>2),size=A[0]%3===B[0]%3;
  return list.map(p=>{let d=0;for(let i=1;i<A.length;i++)if(A[i]===B[i])d+=far(i,A[i],p.look[i])*(i===1?.5:1);if(sex&&(A[0]>2)!==(p.look[0]>2))d+=4;if(size&&A[0]%3!==p.look[0]%3)d+=1;for(const w of say)if(!SAME[w].some(x=>p.words.includes(x)))d+=2;return{p,d}}).sort((a,b)=>a.d-b.d).map(o=>o.p)}
// who is still there to pick, in this phone's own order. mix: any whole number, the same each time. gone: who isn't. When everybody has gone, those picked here come round again, but never a friend who is there
export function free(list,mix,gone,here=[]){const h=s=>{let n=2166136261^mix;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);n^=n>>>15;n=Math.imul(n,2246822507);return(n^n>>>13)>>>0},L=list.filter(p=>!here.includes(p.id)),K=L.filter(p=>!gone.includes(p.id));return(K.length?K:L).map(p=>[h(p.id),p]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])}
// their look, with whatever the words said put on them. Their face stays their own
export function wearing(p,text){const L=text?describe(text,p.look).L:[...p.look];L[1]=p.look[1];L[6]=p.id;return L}
