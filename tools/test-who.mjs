// Who you are when you start: node tools/test-who.mjs
// It always balances, a trait does what it says through the rules everything goes by, and it changes how fast you learn.
import {existsSync,mkdtempSync,writeFileSync,readFileSync,readdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('..',import.meta.url)),d=mkdtempSync(join(tmpdir(),'who-'));writeFileSync(join(d,'package.json'),'{"type":"module"}');for(const f of readdirSync(home))if(/^(rules|grove|winter|who|looks|describe|people|crowd)\.js$/.test(f))writeFileSync(join(d,f),readFileSync(join(home,f)));
const W=await import(pathToFileURL(join(d,'who.js')).href),R=await import(pathToFileURL(join(d,'who.js')).href.replace('who.js','rules.js')+'?v='+/\?v=(\d+)/.exec(readFileSync(join(home,'who.js'),'utf8'))[1]),{TRAITS,WHO,left,move,clean,become,pace,anybody}=W;
const fresh=()=>({skill:{},flesh:1,bone:1}),made=P=>{const D=fresh();become(D,P);return D},lv=(D,k)=>R.skilled(k,D.skill[k]);
for(const[k,t]of Object.entries(TRAITS)){assert(t.n&&t.c>0&&(t.up!==undefined||t.down!==undefined)&&t.say.length===3,k);assert(R.SKILLS[k]||k==='bone'||k==='flesh',k);
  for(const[v,to]of[[1,t.up],[-1,t.down]]){if(to===undefined){assert.equal(move({},k,v),null);continue}assert(t.say[v+1],k+' says nothing');const D=made({[k]:v});if(R.SKILLS[k]){assert.equal(R.level(k,D.skill[k]),to,k);for(const q of['mastery','learnt'])assert(Number.isFinite(R[q](k,D.skill[k])),k)}else assert.equal(D[k],to)}}
// spending
assert.equal(left({}),WHO.free);let P=move(move({},'fit',1),'strong',1);assert.equal(left(P),0);assert.equal(move(P,'fish',1),null,'nothing left');P=move(P,'throw',-1);assert.equal(left(P),1);P=move(P,'fish',1);assert(P);assert.equal(move(P,'throw',1),null,'what paid for something can’t be taken back while you still have it');assert.equal(move(P,'fit',1),null,'one step only');
assert.equal(left({fit:-1,strong:-1,climb:-1,jump:-1,bone:-1}),WHO.free+WHO.back,'only so much back');
assert.deepEqual(clean({fit:1,strong:1,fire:1}),{});assert.deepEqual(clean({fit:5,nope:1,swim:-1,__proto__:1,fish:1}),{fish:1});for(const x of[null,7,'a',[1]])assert.deepEqual(clean(x),{});
for(let i=0;i<500;i++){const q=anybody();assert.equal(left(q),0);assert.deepEqual(clean(q),q)}
// what it is worth, by the rules for everybody
const o=fresh(),fit=made({fit:1}),un=made({fit:-1}),st=made({strong:1}),wk=made({strong:-1});
assert(R.tank(lv(fit,'fit'))>1.15&&R.tank(lv(un,'fit'))<.9);assert(R.strain(1,20,lv(st,'strong'))<R.strain(1,20,0)*.9&&R.strain(1,20,lv(wk,'strong'))>R.strain(1,20,0)*1.1);
const J=D=>R.spring(lv(D,'jump'),D.bone);assert(J(made({bone:1})).leg>J(o).leg*1.2&&J(made({bone:-1})).leg<J(o).leg*.8&&J(made({jump:-1})).safe<J(o).safe);
assert(R.learnt('fire',made({fire:1}).skill.fire)>=R.RUB.from,'can light a fire');assert.equal(R.learnt('fire',0),0);
const T=R.throwing(lv(made({throw:-1}),'throw'));assert(T.stray>R.THROW.stray&&T.speed<R.THROW.speed&&T.harm>0);assert(R.deft(-3)<1&&R.deft(-3)>.8);for(const l of[-3,0,5]){const s=R.slips(R.trunkNeed(0,0,5,l),l,.5,0);assert(s>0&&s<=.9)}
// learning, and making up for a bad start
assert(pace({fit:1},'fit')>1&&pace({fit:-1},'fit')<1&&pace({fit:1},'fish')===1&&pace(null,'fit')===1);
{let D=un,was=-99;for(let i=0;i<4000;i++){D.skill.fit+=pace(D.self,'fit');const l=lv(D,'fit');assert(l>was);was=l}assert(was>0)}
// what they had learnt is added to, never lost
{const D=fresh();D.skill.fish=200;const b=R.level('fish',200);become(D,{fish:1});assert(R.level('fish',D.skill.fish)>b);become(D,{throw:-1});assert(D.skill.fish>200)}
// looks: only what there is gets through, every head and body holds together, and none of it reaches the skills
const K=await import(pathToFileURL(join(d,'looks.js')).href);for(const x of[null,[],[0,0,0,0,0],[0,0,0,0,0,99],[0,0,0,0,0,-1],[0,0,0,0,0,.5],['0',0,0,0,0,0],{length:6}])assert.equal(K.cleanLook(x),null);
for(let i=0;i<300;i++){const L=K.anyLook();assert.deepEqual(K.cleanLook(L),L)}K.PARTS.forEach(([n,L],i)=>{assert(L.length>1&&new Set(L.map(o=>o.n)).size===L.length,n);let a=[0,0,0,0,0,0];for(let k=0;k<L.length;k++)a=K.turn(a,i,1);assert.equal(a[i],0);assert.equal(K.turn(a,i,-1)[i],L.length-1)});
for(const f of K.HEADS){const eye=K.mould(f,.7,.1,.38,[.0615,.0118,.0292]);assert(Math.abs(eye[0]-.0615)<.0035&&Math.abs(eye[2]-.0292)<.002,f.n+' moves the eyes');const lip=K.mould(f,.9,-.39,0,[.1,-.046,0]);assert(Math.abs(lip[0]-.1)<.0035,f.n+' moves the mouth')}
for(const f of K.FRAMES)for(let y=.1;y<1.55;y+=.05){const P=K.build(f,[0,y,.1,0,y,-.1],[0,0,1,0,0,-1],()=>0,()=>0);assert(P[2]>.06&&P[2]<.14&&Math.abs(P[2]+P[5])<1e-9,f.n+' is lopsided or out of shape at '+y)}
// described in words. L: body, head, skin, hair, its colour, beard
const {describe}=await import(pathToFileURL(join(d,'describe.js')).href),as=(t,L=[0,0,4,0,0,0])=>describe(t,L);let q=as('old bloke, white hair, big and slow');assert.deepEqual([q.L,q.P,q.lost],[[2,0,4,0,6,0],{fit:-1},[]]);
q=as('skinny woman with long ginger hair who can climb and swim',[2,0,4,0,0,4]);assert.deepEqual([q.L,q.P],[[4,0,4,5,3,0],{climb:1,swim:1}]);q=as('black guy, bald, massive beard, strong');assert.deepEqual([q.L,q.P],[[0,0,1,2,0,4],{strong:1}]);
assert.deepEqual(as('bad at fighting and throwing but good at fishing and healing').P,{fight:-1,throw:-1,fish:1,mend:1});assert.deepEqual(as('not very strong, can’t swim').P,{strong:-1});assert.equal(as('no beard',[0,0,0,0,0,4]).L[5],0);assert.equal(as('hair is white').L[4],6);assert.deepEqual(as('black hair, pale').L,[0,0,7,0,0,0]);
q=as('fast strong hunter good with fire');assert.deepEqual(q.over,['stalk','throw','fire']);assert(left(q.P)>=0);for(const x of['','   ','purple','!!!','constructor __proto__ toString','no no not at at'])assert.equal(as(x).got,0,x);assert.deepEqual(as('purple').L,[0,0,4,0,0,0]);
{const V='old white hair beard long big woman man strong slow fire no not bad at good and with , skin nose climb fish hunter fat light very dark brown'.split(' ');for(let i=0;i<4000;i++){const r=as(Array.from({length:12},()=>V[Math.random()*V.length|0]).join(' '),K.anyLook());assert(K.cleanLook(r.L)&&left(r.P)>=0);assert.deepEqual(clean(r.P),r.P)}}
// the people to pick from: each is sound, and comes up when described. Once picked, or on a friend who is there, they are not offered again
{const N=await import(pathToFileURL(join(d,'people.js')).href),{CROWD}=await import(pathToFileURL(join(d,'crowd.js')).href);assert(CROWD.length>=50&&new Set(CROWD.map(p=>p.id)).size===CROWD.length);
  for(const p of CROWD){assert(K.cleanLook([...p.look,p.id]),p.id);assert(p.relief.length===1127&&p.wide.length===45&&p.brow.length===5);for(const k of['skin','bump','face'])assert(existsSync(join(home,'people',p.id+'-'+k+'.webp')),p.id+' has no '+k)}
  for(const x of['p1','../../x',7,null,'p0001-924656/..'])assert.equal(K.cleanLook([0,0,0,0,0,0,x]),null);assert.equal(K.turn([...CROWD[0].look,CROWD[0].id],2,1)[6],CROWD[0].id,'a new skin tone keeps the face');
  const a=N.free(CROWD,7,[]),b=N.free(CROWD,8,[]);assert.deepEqual(a,N.free(CROWD,7,[]));assert.notDeepEqual(a,b,'each phone in its own order');assert(!N.free(CROWD,7,[a[0].id],[a[1].id]).some(p=>p===a[0]||p===a[1]));assert.equal(N.free(CROWD,7,CROWD.map(p=>p.id),[a[0].id]).length,CROWD.length-1,'they come round again when all have gone');
  let n=N.nearest('old bloke with white hair and a long beard',CROWD)[0];assert(n.look[0]<3&&n.look[4]>4&&n.look[5]>2);assert(N.nearest('young woman',CROWD)[0].look[0]>2);assert.equal(N.nearest('constructor toString __proto__',CROWD).length,CROWD.length);
  n=CROWD.find(p=>p.look[2]!==7);const w=N.wearing(n,'pale, red hair, round face');assert.deepEqual([w[1],w[2],w[4],w[6]],[n.look[1],7,3,n.id]);assert.deepEqual(N.wearing(n,''),[...n.look,n.id])}
console.log(Object.keys(TRAITS).length+' things to put up or down, and they balance');
