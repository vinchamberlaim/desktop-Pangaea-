// What killed you, and the minute before it. Written down when you die, so that it can be looked up afterwards.
// It holds what happened in the game and nothing about who was playing: no names, no looks, no pictures.
// It is kept on this phone (localStorage 'deaths'). It leaves the phone only from a page whose owner has given it somewhere to keep things, which is
// Vin's private copy on claude.ai. There send() puts each death in the page's own store, under deaths/, which only its owner can read. Everywhere else store() gives nothing.
// life.js calls deathlog() once with what it needs. Nothing here changes how anything behaves.
const U=22,{hypot,atan2,abs,round,min}=Math;
export const LOG={keep:30,every:.4,far:40,forget:150,hits:12,trace:60};
// where something is from where you are looking, in radians: 0 straight ahead, above 0 to your right
export const bearing=(f,dx,dz)=>atan2(dz*f.x-dx*f.z,dx*f.x+dz*f.z);
export const side=a=>abs(a)<.6?'ahead':abs(a)>2.2?'behind':a>0?'right':'left';
const SIDE={ahead:'from in front of you',behind:'from behind you',left:'from your left',right:'from your right'},r1=v=>round(v*10)/10,r2=v=>round(v*100)/100;
const long=m=>m<.95?round(m*20)*5+' cm':(m<3?r1(m):round(m))+' metre'+(r1(m)===1?'':'s');

export function deathlog(G){
  let T=new Map,hits=[],trace=[],who=null,t=0,doing='',sending=null;
  const read=()=>{try{const L=JSON.parse(localStorage.getItem('deaths'));return Array.isArray(L)?L:[]}catch{return[]}},write=L=>{try{localStorage.setItem('deaths',JSON.stringify(L.slice(-LOG.keep)))}catch{}};
  const metres=(b,e)=>r1(hypot(b.x-e.x,b.z-e.z)*U),from=(b,e)=>side(bearing(G.facing(),b.x-e.x,b.z-e.z));
  function note(b,e){let o=T.get(b);if(!o)T.set(b,o={near:G.now(),seen:-1,came:null});o.t=G.now();if(G.inView(b))o.seen=o.t;
    if(!o.came&&(b.mob||b.mine&&!b.mine.def))came(o,b,e);else if(o.came&&!b.mob&&!b.mine&&o.t-o.came.t>30)o.came=null;return o}
  const came=(o,b,e)=>{const n=G.now();o.came={t:n,m:metres(b,e),side:from(b,e),seen:o.seen>=0&&n-o.seen<1,doing:G.doing()||''}};
  function step(dt){const e=G.me();if(!e||e.dead)return;if(e!==who){who=e;T=new Map;hits=[];trace=[];doing=''}if((t-=dt)>0)return;t=LOG.every;const n=G.now();doing=G.doing()||'';
    for(const b of G.near())if(!b.dead&&!b.bad&&(b.mine||b.mob||G.hunts(b))&&hypot(b.x-e.x,b.z-e.z)*U<LOG.far)note(b,e);
    for(const[b,o]of T)if(n-o.t>LOG.forget)T.delete(b);
    if(!trace.length||n-trace.at(-1)[0]>=5){trace.push([n,r2(e.hp)]);while(n-trace[0][0]>LOG.trace)trace.shift()}}
  // something has just hurt you. took: how much of your life that was
  function hit(b,took,how){const e=G.me();if(!e)return;const o=note(b,e);if(!o.came)came(o,b,e);hits.push({t:G.now(),b,took:r2(took),left:r2(Math.max(0,e.hp)),how:how||'bite',side:from(b,e)});if(hits.length>LOG.hits)hits.shift()}
  // the animal to blame, when you died of what it did to you some time ago
  const blame=()=>hits.at(-1)?.b||null;
  // for the card: how big it was, which way it came from, and whether you ever had it in sight
  function told(b){const o=T.get(b);if(!o?.came)return'';const L=b.row[2]*(b.grow||1),s=o.came.side,many=!!b.mob;return(many?'They were':'It was')+' about '+long(L)+' long, and came '+SIDE[s]+'.'+(o.seen<0?' You never had '+(many?'them':'it')+' in view.':'')}
  // has to be called before anything of the character is cleared away
  function died(title,why,b){const e=G.me(),n=G.now(),ago=v=>v<0||v===undefined?null:r1(n-v),o=b&&T.get(b);
    const rec={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:new Date().toISOString(),version:G.version,title,why,
      killer:b?{kind:b.id,long_m:r1(b.row[2]*(b.grow||1)),away_m:metres(b,e),pack:!!b.mob,defending:!!b.mine?.def,
        came:o?.came?{secs_before:ago(o.came.t),from:o.came.side,away_m:o.came.m,in_view:o.came.seen,you_were:o.came.doing}:null,
        ever_in_view:!!o&&o.seen>=0,last_in_view_secs_before:o?ago(o.seen):null,first_near_secs_before:o?ago(o.near):null}:null,
      hits:hits.map(h=>({secs_before:ago(h.t),kind:h.b.id,how:h.how,from:h.side,took:h.took,left:h.left})),
      health:trace.map(([q,hp])=>[ago(q),hp]),
      others_near:[...T].filter(([x,q])=>x!==b&&!x.dead&&n-q.t<2).map(([x,q])=>({kind:x.id,away_m:metres(x,e),from:from(x,e),after_you:!!(x.mob||x.mine),seen:q.seen>=0})).sort((a,c)=>a.away_m-c.away_m).slice(0,8),
      you:{doing,...G.you()},world:G.world()};
    write([...read(),{...rec,sent:0}]);send();return rec}
  // puts what hasn't been sent yet in the page's own store, if it has one. Whatever fails waits for the next time
  function send(){return sending??=(async()=>{await null;try{if(!read().some(r=>!r.sent))return;const db=await G.store();if(!db)return;
    for(let r;r=read().find(r=>!r.sent);){const{sent,...rec}=r;await db.doc('deaths/'+r.id).set(rec);write(read().map(q=>q.id===r.id?{...q,sent:1}:q));if(!read().find(q=>q.id===r.id)?.sent)return}}catch{}finally{sending=null}})()}
  return{step,hit,blame,told,died,send,read}}
