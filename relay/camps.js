// Keeps everything that has been built, lit, painted or left lying in a world, and gives each player only their own and what is near them. Used by herd.js.
//
// The game has room for so many of each thing (400 pieces of wall, 80 fires), which is plenty for one place but not for a whole world of people.
// So the full list is here, and a phone or keeper has the part of it that matters to it. What a thing is like is for the game to say (pack and apply in camp.js): here it is only
// passed on, by its id. {t:'camp',L:[things],off:[ids]} is what this file sends: off means out of sight, and not that it has gone.
const NEAR=3.2,OUT=.6,      // how near a thing has to be to go to somebody, and how much further before it is taken back
  CELL=4,MOST=60000,EACH=1500, // things in a world, and by one player
  GONE=20000,BIGGEST=80000, // how many of those taken away are remembered, and bytes for one thing
  OUTAFTER=600;             // seconds with nobody near after which a fire has burned out, if the game didn't say how long it would last (v.last)
const {abs,floor,min}=Math,num=v=>typeof v==='number'&&isFinite(v)&&abs(v)<200,ID=/^[a-z0-9]{1,12}$/,KIND=/^[a-z]{1,12}$/,cell=(x,z)=>floor(x/CELL)*4096+floor(z/CELL);

// q.mine: whoever they are, the same each time they come. people(): everyone in the world
export function camps({say,eyes,people,now=()=>Date.now()/1000}){
  const all=new Map,cells=new Map,gone=new Set,made=new Map;let changed=0; // all: id => {m: the thing, by: whose, seen: who has it, t: when somebody last did}
  const near=(P,g,r)=>P.some(a=>abs(a[0]-g.m.x)<r&&abs(a[1]-g.m.z)<r);
  function put(g){const c=cell(g.m.x,g.m.z);if(c===g.c)return;lift(g);let s=cells.get(c);if(!s)cells.set(c,s=new Set);s.add(g);g.c=c}
  function lift(g){const s=cells.get(g.c);if(s){s.delete(g);if(!s.size)cells.delete(g.c)}}
  const count=(by,n)=>{const c=(made.get(by)||0)+n;c>0?made.set(by,c):made.delete(by)};
  function add(id,m,by,t){const g={id,m,by,seen:new Set,t};all.set(id,g);put(g);count(by,1);return g}
  const box=q=>q.post??={L:[],off:[]};
  // send what has been put by, in pieces that the game will take
  function flush(q){const b=q.post;if(!b)return;q.post=null;const off=b.off.filter(id=>!q.things.has(id));let L=[],n=0;const go=()=>{if(L.length)say(q,{t:'camp',L,off:[]});L=[];n=0};if(off.length)say(q,{t:'camp',L:[],off});for(const m of new Set(b.L)){if(!m.gone&&!q.things.has(m.id))continue;const s=JSON.stringify(m).length;if(n+s>BIGGEST)go();L.push(m);n+=s}go()}
  // time has gone by with nobody there to see it
  function age(g){const dt=now()-g.t;if(g.seen.size||dt<1)return;const v=g.m.v;if(!v)return;if(g.m.k==='fires'&&(v.fuel>0||v.coal>0)){const late=(v.late||0)+dt;g.m=late>(v.last>0?v.last:OUTAFTER)?{...g.m,v:{...v,fuel:0,coal:0,blow:0,late:0,bank:0},bed:{}}:{...g.m,v:{...v,late}}}if(g.m.k==='piles'&&v.body)g.m={...g.m,v:{...v,rot:min(1e5,(v.rot||0)+dt)}};g.t=now()}
  function show(q,g){if(q.things.has(g.id))return;age(g);q.things.set(g.id,g);g.seen.add(q);box(q).L.push(g.m)}
  function hide(q,g){q.things.delete(g.id);g.seen.delete(q);g.t=now()}
  const join=q=>{q.things=new Map;q.fresh=1},leave=q=>{for(const g of[...q.things.values()])hide(q,g)};
  // bring what q has up to date with where they are
  function look(q){const P=eyes(q);if(!P.length)return;if(q.fresh&&q.mine){q.fresh=0;if(made.has(q.mine))for(const g of all.values())if(g.by===q.mine)show(q,g)}
    for(const g of[...q.things.values()])if(g.by!==q.mine&&!near(P,g,NEAR+OUT)){hide(q,g);box(q).off.push(g.id)}
    for(const[x,z]of P)for(let i=floor((x-NEAR)/CELL);i<=floor((x+NEAR)/CELL);i++)for(let j=floor((z-NEAR)/CELL);j<=floor((z+NEAR)/CELL);j++)for(const g of cells.get(i*4096+j)||[])if(near(P,g,NEAR))show(q,g);flush(q)}
  // what p says of one thing. False if it is none of this file's business
  // was: how it stood before, which is only for those who have it already (camp.js), and isn't kept
  const kept=({was,...m})=>m;
  function hear(p,m){if(!m||typeof m!=='object')return true;
    if(typeof m.gone==='string'){const g=all.get(m.gone);if(!g||!p.things.has(g.id))return true;all.delete(g.id);lift(g);count(g.by,-1);gone.add(g.id);if(gone.size>GONE)gone.delete(gone.values().next().value);changed++;for(const q of g.seen){q.things.delete(g.id);if(q!==p){flush(q);box(q).L.push({gone:g.id});flush(q)}}return true}
    if(m.k===undefined)return false;if(typeof m.k!=='string'||!KIND.test(m.k)||typeof m.id!=='string'||!ID.test(m.id)||!num(m.x)||!num(m.z))return true;
    const g=all.get(m.id);
    // an old copy from the last time they were here: they get it as it is now, or are told that it isn't near
    if(gone.has(m.id)){box(p).off.push(m.id);return true}
    if(g&&!p.things.has(m.id)){if(near(eyes(p),g,NEAR)||g.by===p.mine)show(p,g);else box(p).off.push(m.id);return true}
    if(!g){const by=p.keep?'':p.mine||'';if(all.size>=MOST||by&&(made.get(by)||0)>=EACH){box(p).off.push(m.id);return true}
      const n=add(m.id,kept(m),by,now());p.things.set(m.id,n);n.seen.add(p);changed++;for(const q of people())if(q!==p&&near(eyes(q),n,NEAR))show(q,n);return true}
    if(g.m.k!==m.k)return true;g.m=kept(m);put(g);changed++;for(const q of g.seen)if(q!==p)box(q).L.push(m);return true}
  // everything, to be written down, and read back
  const dump=()=>({v:1,L:[...all.values()].map(g=>[g.m,g.by,Math.round(g.seen.size?now():g.t)]),gone:[...gone]});
  function load(s){if(s?.v!==1||!Array.isArray(s.L)||!Array.isArray(s.gone))throw new Error('It is not a saved world');for(const[m,by,t]of s.L)add(m.id,m,by,t);for(const id of s.gone)gone.add(id)}
  return{join,leave,look,hear,flush,dump,load,get size(){return all.size},get changed(){return changed}}}
