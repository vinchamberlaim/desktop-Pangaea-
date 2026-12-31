// Drums and singing, yours and other people's. All of it is made by somebody, from where they are, and a drum carries a long way.
// There is no marker and no message. Far off you hear it faintly, from the right side, and whether you go and see is up to you. A camp of anybody else's could use it the same way: give hear() a number, a place and what they play.
//
// The beat is yours. Hit the drum as you like, and if you want your hands free, the last few seconds of it go round again by themselves. Nobody is told whether it's any good.
// What keeps people together is the clock that every phone shares: a loop is as long as everybody else's and starts when theirs does, and there is only one song at a time, everywhere. So people who can't see each other are still in time and in tune.
// Practice pulls your beat towards the count, and makes you a little louder. A beginner drags.
//
// How sure is this? The oldest drums found are from Stone Age China, some with alligator skins. Singing leaves nothing to find. The five notes are a guess: scales like it are very common in old music round the world.
// Sound really is late from far off, about a second for 340 metres, so far drummers and near dancers never look quite in time. It really does carry better at night and downwind. Bare rock really sends it back.
// Caves that breathe are real too: air moves in and out of a big one as the wind and the pressure change, and some can be heard. How loud and how low it is here is made up.
// keep(), due(), verse(), carries() and clean() can be run with no page: tools/test-music.mjs
const {hypot,min,max,floor,sin,random,abs}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v));

/* ---------------- the numbers, all of them guesses and easy to change ---------------- */
// beat: beats a second, the same as the dancers' feet. A loop is 16 half beats, a bit over four seconds
export const BEAT=1.9,LOOP=16,STEP=1/(2*BEAT),ROUND=LOOP*STEP;
// ahead: how far in front sounds are asked for, so that a slow phone still keeps time. tell: how often others hear what you're playing. gone: when they give you up. heed: how far off the animals turn their heads for each, in 22 metres. join: how near music has to be to make you want to join in, in metres
export const MUSIC={ahead:.14,tell:2.5,gone:7,late:.5,taps:3,most:24,heed:{drum:3.2,stick:1.2,sing:1.4,flute:1.3},join:30,hands:12,learn:.1,rock:[35,190],answer:.4,sound:343};
// how much of the way to the count a hit is pulled, by level
export const SNAP=[.35,.55,.75,.9];
// for somebody who only wants a drum going. 0 is the deep middle of the skin, 1 the sharp edge
export const PLAIN=[[0,0],[4,0],[6,1],[8,0],[12,0],[13,1],[14,1]];
const mod=(a,n)=>((a%n)+n)%n;
// The last time round of what you tapped, as [half beats into the loop, which]. taps: [when, which]
export function keep(taps,now,lv=0){const s=SNAP[clamp(lv,0,3)],L=[];for(const[t,k]of taps){if(t<=now-ROUND||t>now)continue;const p=mod(t,ROUND)/STEP,q=mod(+(p+(Math.round(p)-p)*s).toFixed(2),LOOP);if(!L.some(o=>abs(mod(o[0]-q+LOOP/2,LOOP)-LOOP/2)<.2))L.push([+q.toFixed(2),k?1:0])}return L.slice(0,MUSIC.most).sort((a,b)=>a[0]-b[0])}
// when something that comes round at p half beats falls between a and b
export function due(p,a,b){const T=[];for(let n=floor(a/ROUND);n*ROUND+p*STEP<=b;n++){const t=n*ROUND+p*STEP;if(t>a)T.push(t)}return T}
const hash=(a,b)=>{let h=Math.imul(a+101,374761393)^Math.imul(b+7,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// One line of the song for one voice: [half beats in, how long, notes up from the root, vowel]. n counts loops. Half the voices call, the other half answer, and everybody comes in on every fourth line. The song changes after four verses
const SCALE=[0,3,5,7,10,12];
export function verse(n,voice){const part=floor(clamp(voice,0,.999)*4),l=mod(n,4);if(l!==3&&l%2!==part%2)return[];const s=floor(n/16)*4+l,L=[];let at=0,d=floor(hash(s,0)*4)+(l===3?1:0),i=1;
  while(at<11){const w=[2,2,3,4][floor(hash(s,i)*4)];L.push([at,w,SCALE[d],floor(hash(s,i+40)*4)]);at+=w;d=clamp(d+[-2,-1,-1,1,1,2][floor(hash(s,i+20)*6)],0,5);i++}L.push([at,15-at,l===3?0:SCALE[l===0?3:0],1]);return L}
// low voices, one that sings high, and one a fifth up
// A flute plays whichever half's line it is, so it goes with whoever sings, and it never rests
export const air=n=>verse(n,mod(n,4)%2*.25);
export const FLUTE=440,PIPES=['drum','stick','flute','whistle'];
export const rootOf=voice=>[110,110,220,165][floor(clamp(voice,0,.999)*4)];
// How much better or worse a sound does over a long way: at night, and with the wind or against it. d: metres. along: 1 if the wind blows from it to you, -1 if the other way. wind: 0 to 1
export const carries=(d,night,along,wind)=>1+clamp((d-30)/120)*(.35*night+.35*along*clamp(wind));
// what somebody else's phone says they are playing, with everything out of range thrown away. null if it isn't worth anything
const num=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b;
export function clean(a){if(!a||typeof a!=='object'||!num(a.x,-120,120)||!num(a.z,-120,120)||!num(a.y,-9,30))return null;const pairs=(L,n,hi)=>Array.isArray(L)?L.slice(0,n).filter(o=>Array.isArray(o)&&num(o[0],0,hi)).map(o=>[o[0],o[1]===1?1:0]):[];
  return{x:a.x,y:a.y,z:a.z,v:num(a.v,0,1)?a.v:0,s:a.s===1?1:0,d:PIPES.includes(a.d)?a.d:'',l:pairs(a.l,MUSIC.most,LOOP),t:pairs(a.t,8,1e9),k:num(a.k,0,3)?floor(a.k):0}}

/* G: me, now, night(), wind(): {x,z,v}, sound(kind,size,loud,[x,y,z],{at,...}), noise, crew(): people on foot in sight, send, data(), level(k), practise, caves, gust(x,z), wet(e), U (metres to one of the world's) */
export function music(G){
  const U=G.U,M=1/U,them=new Map;let loop=null,inst='',sings=false,taps=[],fresh=[],last=null,tellT=0,dinT=0,hitT=-9,side=0,moanT=3,was='';
  const mine=()=>({v:G.data().voice??=+random().toFixed(3),k:min(3,G.level('music'))});
  const on=()=>!!(loop||sings),hot=()=>G.now()-(taps.at(-1)?.[0]??-99)<2.5;
  function stop(){loop=null;sings=false;inst='';taps=[];fresh=[]}
  const mouth=e=>[e.x-sin(e.yaw||0)*.02,e.y+1.5*M,e.z-Math.cos(e.yaw||0)*.02],lap=e=>[e.x-sin(e.yaw||0)*.02,e.y+.9*M,e.z-Math.cos(e.yaw||0)*.02];
  // everything goes out through here. at: seconds from now
  function snd(k,m,v,p,x={}){const e=G.me(),dx=e.x-p[0],dz=e.z-p[2],d=hypot(dx,dz)*U,w=G.wind(),l=d/U||1;G.sound(k,m,v*carries(d,G.night(),(dx*w.x+dz*w.z)/l,w.v),p,{...x,at:max(0,x.at||0)+d/MUSIC.sound})}
  const strike=(o,p,k,at)=>{if(o.d==='flute')return;if(o.d==='whistle'){snd('whistle',1,1.25,p,{at});return}const v=.85+.08*o.k;snd(o.d==='stick'?'tock':k?'slap':'drum',o.d==='stick'?k?.7:1:1,v*(k?.8:1.1),p,{at})};
  // the nearest bare rock face big enough to send a drum back
  function rock(e,k,at){let c=null,b=MUSIC.rock[1];for(const q of G.caves){const d=hypot(q.x-e.x,q.z-e.z)*U;if(d<b){b=d;c=q}}if(!c||b<MUSIC.rock[0])return;snd(k?'slap':'drum',1,MUSIC.answer*(k?.8:1),[c.x,c.y0+2*M,c.z],{at:at+b/MUSIC.sound,back:1})}
  function hit(e,k,at){const o={...mine(),d:inst||'drum'};strike(o,lap(e),k,at);if(o.d==='drum')rock(e,k,at)}
  // one tap on the drum in your hands. Leave it a moment and it's the deep one, follow up quickly and it's the edge
  function tap(){const e=G.me(),t=G.now(),k=t-(taps.at(-1)?.[0]??-9)<.4?1:0;if(inst!=='drum'){inst='drum';loop=null}taps=taps.filter(q=>q[0]>t-ROUND*1.5);taps.push([t,k]);fresh.push([+t.toFixed(3),k]);if(fresh.length>8)fresh.shift();hitT=t;side^=1;hit(e,k,0);G.practise('music',.05)}
  // one blast on a whistle, which goes out the way a tap on the drum does
  function pipe(){const e=G.me(),t=G.now();stop();inst='whistle';fresh.push([+t.toFixed(3),0]);strike({...mine(),d:inst},mouth(e),0,0)}
  // nobody sings with a flute in their mouth
  function begin(d,L){inst=d;loop=L;taps=[];tellT=0;if(d==='flute')sings=false}
  function sing(v=!sings){if(v&&inst==='flute'){inst='';loop=null}sings=v;tellT=0}
  // the notes and hits of one person between two moments
  function play(o,p,e,a,b,now){const ears=e?null:p;if(o.d)for(const[q,k]of o.l)for(const t of due(q,a,b)){if(e){hitT=t;side^=1;hit(e,k,t-now)}else strike(o,lap(ears),k,t-now)}
    if(o.d==='flute')for(let n=floor(a/ROUND);n*ROUND<=b;n++)for(const[q,w,up]of air(n)){const t=n*ROUND+q*STEP;if(t<=a||t>b)continue;const off=(1-SNAP[o.k])*.35*(hash(n,q+floor(o.v*999)+5)-.5);snd('flute',1,.8+.06*o.k,mouth(e||p),{at:t-now,hz:FLUTE*2**((up+off)/12),secs:w*STEP*.95})}
    if(o.s)for(let n=floor(a/ROUND);n*ROUND<=b;n++)for(const[q,w,up,vowel]of verse(n,o.v)){const t=n*ROUND+q*STEP;if(t<=a||t>b)continue;const off=(1-SNAP[o.k])*.5*(hash(n,q+floor(o.v*999))-.5);snd('sing',1,.9+.06*o.k,mouth(e||p),{at:t-now,hz:rootOf(o.v)*2**((up+off)/12),secs:w*STEP*1.05,vowel})}}
  // somebody else is playing. id: whatever tells them apart
  function hear(id,a){const o=clean(a);if(!o)return;const e=G.me(),now=G.now(),w=them.get(id);if(w||them.size<40)them.set(id,{...o,until:now+MUSIC.gone});if(e&&!e.dead&&o.d)for(const[t,k]of o.t){const at=t+MUSIC.late-now;if(at>-.3&&at<2)strike(o,(o.d==='whistle'?mouth:lap)(at_(id,o)),k,at)}}
  // where they are now, if they're in sight, or else where they said
  const at_=(id,o)=>G.crew().find(p=>p.n===id&&!p.hid)||o;
  // who is making music within r metres of a place, not counting yourself
  function near(x,z,r){const L=[];for(const[id,o]of them)if(o.s||o.d==='flute'||o.d!=='whistle'&&(o.l.length&&o.d||o.t.length)){const p=at_(id,o);if(hypot(p.x-x,p.z-z)*U<r)L.push(id)}return L}
  // A cave with a long way in breathes when the wind gets up. The three nearest that you might hear take turns
  function moans(e,dt){if((moanT-=dt)>0)return;moanT=2.5+3*random();const L=G.caves.filter(c=>c.sort===2).map(c=>[hypot(c.x-e.x,c.z-e.z)*U,c]).filter(q=>q[0]<450).sort((a,b)=>a[0]-b[0]).slice(0,3);if(!L.length)return;const[,c]=L[floor(random()*L.length)],g=G.gust(c.x,c.z);if(g<.22)return;
    // the tone its length would give, taken up to where people can hear it
    const own=343/(4*c.len*U);snd('moan',1,min(1,.35+.8*g),[c.front[0],c.y0+1*M,c.front[1]],{hz:own*(2*Math.ceil(80/own/2)+1),secs:2.6+1.6*random()})}
  function step(dt){const e=G.me(),now=G.now();if(!e||e.dead){stop();return}
    const D=G.data();if(e.red>.9||G.wet(e)||['sneak','crawl','limp','held'].includes(e.st)){if(on())stop()}
    if(inst==='drum'&&D.held!=='drum'||inst==='flute'&&D.held!=='flute'||inst==='stick'&&(D.held!=='stick'||!(D.bag.stick>1))){loop=null;inst=''}
    const a=last,b=now+MUSIC.ahead;last=b;for(const[id,o]of them)if(o.until<now)them.delete(id);
    if(a!==null&&b>a&&b-a<.6){if(on())play({...mine(),d:loop?inst:'',l:loop||[],s:sings?1:0},null,e,a,b,now);for(const[id,o]of them)play(o,at_(id,o),null,a,b,now);
      // anybody dancing where there's music claps along
      const crew=G.crew();for(const q of[4,12])for(const t of due(q,a,b)){const C=[e.st==='dance'&&!loop&&!hot()?e:null,...crew.filter(p=>p.st==='dance'&&hypot(p.x-e.x,p.z-e.z)*U<MUSIC.join)];C.forEach((p,i)=>{if(p&&(near(p.x,p.z,MUSIC.join).some(id=>id!==p.n)||on()&&hypot(p.x-e.x,p.z-e.z)*U<MUSIC.join))snd('clap',1,.7,mouth(p),{at:max(0,t-now)+.012*((i*7)%5)})})}}
    if(on()||hot()){G.practise('music',dt*(on()?MUSIC.learn:0));if((dinT-=dt)<0){dinT=2;G.noise(e.x,e.z,max(sings?MUSIC.heed.sing:0,loop||hot()?MUSIC.heed[inst||'drum']:0))}}
    // tell the others: at once when something changes, in handfuls while you tap, and now and then so that whoever comes near finds out
    const sig=inst+(loop||'')+sings;if((tellT-=dt)<=0||sig!==was&&tellT<MUSIC.tell-.4||fresh.length&&tellT<MUSIC.tell-.3){if(on()||fresh.length||sig!==was){const o=mine();G.send('tune',{v:o.v,k:o.k,s:sings?1:0,d:loop||fresh.length?inst:'',l:loop||[],t:fresh,x:+e.x.toFixed(3),y:+e.y.toFixed(3),z:+e.z.toFixed(3)})}was=sig;fresh=[];tellT=MUSIC.tell}
    moans(e,dt)}
  return{step,stop,tap,pipe,sing,begin,hear,near,keep:()=>keep(taps,G.now(),G.level('music')),
    get taps(){return hot()?taps.length:0},get loop(){return loop},get inst(){return loop||hot()?inst:''},get sings(){return sings},get on(){return on()||hot()},
    // 1 as a hand comes down, fading, and which hand
    get blow(){return[clamp(1-(G.now()-hitT)/.22)*(G.now()>=hitT?1:0),side]},
    // is this one drumming, singing?
    of:id=>{const o=them.get(id);return o&&{drum:o.d==='drum'||o.d==='stick',sing:!!o.s,flute:o.d==='flute'}}}}
