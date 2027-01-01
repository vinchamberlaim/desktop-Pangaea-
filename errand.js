// Going and getting things. What a job takes is often lying in a stash or on a pile a little way off. He walks over, is seen picking it up, carries it to where he works and does the job there (Vin: "You should see him collect the pieces", "Then go to the workplace").
// How much he takes at a time is what he can carry, as with anything else, so what is heavy takes more than one trip (Vin) and lies in a heap where he works until it is all there. Your thumb on the stick, or anything after you, puts an end to it.
// G: me, free() whether he can go at all, stores(e) what lies in reach, nearest first, has(o,k) how many of a thing are in one, take(o,k,n) moves some onto him and says how many, bag(k) how many are on him, room(k) how many more he can carry, heap(at,k) how many lie by a place, heaps(k) whether it can lie in one, drop(k) puts down all he has of it, look(text), walker() finds the way (route.js), open(e,o,m) whether he can reach it with no wall between, bend() a movement for picking up.
const M=1/22,{hypot,min,max}=Math;
// arm: how near is near enough, in metres. bend: seconds to pick things up. still: how long he stands before he sets to work. spare: how many metres he would walk sooner than stop once more for a piece
export const ERRAND={arm:1.7,bend:.9,still:.35,spare:3};
export function errands(G){let job=null;const W=G.walker();
  const far=(e,o)=>hypot(o.x-e.x,o.z-e.z)/M,short=j=>Object.entries(j.need).map(([k,n])=>[k,n-G.bag(k)-(j.at?G.heap(j.at,k):0)]).filter(q=>q[1]>0);
  // what he does next: fetch from a store, bring what he has to the place and come back for the rest, or go there and begin
  // Where there is no way, he goes as near as he can and reaches over from there
  const set=(e,o,what)=>{job.to=o;job.do=what;job.here=!o;job.next=null;if(o)W.go(o)};
  function next(e){const j=job,S=short(j);j.t=0;
    if(!S.length)return set(e,j.at,'work');
    const L=G.stores(e).filter(o=>!(j.at&&far(j.at,o)<ERRAND.arm&&!o.g));
    /* one store with all of it beats picking it up here and there */
    let b=null,bs=1e9;for(const o of L){let n=0,all=0;for(const[k,w]of S){all+=w;if(G.room(k)>0)n+=min(w,G.has(o,k))}const s=far(e,o)+ERRAND.spare*(all-n);if(n>0&&s<bs){bs=s;b=o}}if(b)return set(e,b,'take');
    /* his arms are full, so this lot goes down where he works first */
    if(j.at&&L.some(o=>S.some(([k])=>G.has(o,k)>0))&&Object.keys(j.need).some(k=>G.heaps(k)&&G.bag(k)>0))return set(e,j.at,'drop');
    /* nothing more to be had, or nowhere to put it: he goes and makes do, and the job sees for itself whether it has enough */
    set(e,j.at,'work')}
  // need: {thing: how many}. at: where the work is, or null for right here. With runs on it, it can move, and he goes after it. go: what to do once he is there with it. Back: false if there is nothing to walk for, and then it is done already
  function start(need,at,go){const e=G.me();if(job||!e||!G.free(e)){go();return false}const j=job={need:{...need},at:at?.runs?at:at?{x:at.x,z:at.z}:{x:e.x,z:e.z},go};
    if(!short(j).length&&far(e,j.at)<=ERRAND.arm+.5&&(!G.open||G.open(e,j.at,ERRAND.arm+.5))){job=null;go();return false}
    const S=short(j);next(e);if(S.length)G.look(S);return true}
  const stop=()=>{const was=job;job=null;return!!was};
  function arrive(e){const j=job;if(j.do==='take'){if(!j.t){G.bend();j.t=1e-6}if(j.t<ERRAND.bend||G.turn&&!G.turn(e))return;for(const[k,n]of short(j))if(G.has(j.to,k)>0)G.take(j.to,k,min(n,G.has(j.to,k),G.room(k)));return next(e)}
    if(j.do==='drop'){for(const k in j.need)if(G.heaps(k)&&G.bag(k)>0)G.drop(k);if(j.was===(j.was=JSON.stringify(short(j)))){job=null;return j.go()}return next(e)}
    if(j.t>=ERRAND.still){job=null;j.go()}}
  // once a frame. Back: where he is walking to, or null while he stands
  function step(dt,e){const j=job;if(!j)return;/* a hop down off something is over in a moment */if(e.vy&&(j.air=(j.air||0)+dt)<3)return;if(!G.free(e)){stop();return}j.air=0;j.n=(j.n||0)+dt;
    if(!j.here){const w=W.tick(dt,e,ERRAND.arm);j.next=w.to||null;if(w.there||w.none)j.here=true}else if(j.to&&j.do==='work'&&j.at.runs&&far(e,j.to)>ERRAND.arm+.6&&(j.chase=(j.chase||0)+1)<30){/* it has run off */j.here=false;W.go(j.to)}
    if(j.here){j.next=null;if(j.do!=='take'||j.t)j.t+=dt;arrive(e)}}
  return{start,step,stop,get on(){return!!job},get to(){return job?.next||null},get job(){return job}}}
