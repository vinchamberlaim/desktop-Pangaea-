// The game without reading: pictures beside the words, and the words read out loud.
// It only watches the page, so nothing else has to know about it. Whatever turns up in #msg, #got and #say is read when Read aloud is on, and gets a picture whether it's on or not.
// A new way to die or a new warning needs a line in SIGNS, and a new thing to do needs one in DEEDS: node tools/test-aloud.mjs says which have none.
// It reads out what is on the screen and never more, so it gives nothing away that the game keeps to itself.
import {pics} from './wheel.js?v=1924300000';
import {THINGS,CRITTERS,SKILLS} from './rules.js?v=1924300000';

export const DRAW={
  jaws:'M3 5c5-2 12-2 18 1l-1 4-2.500-1.500L16 11l-2.500-2.500L11 11 8.500 8.500 6 11 3.500 9zM4 19c5 1.500 11 1 16-2l-1.500-3-2.500 1.500-2-2-2.500 2.500-2.500-2.500L6.500 16 4 14.500z',
  pack:'M2 4l8 1-1.500 2.500-2-1-1.500 2L3 6.500zM14 5l8-1-1 2.500-2 2-1.500-2-2 1zM7 13l10 0-1.500 3-2-1.500L12 17l-1.500-2.500-2 1.500zM8 20c3 1 5 1 8 0',
  fall:'M4 3v18h5M14 3v6M11.500 6.500L14 9l2.500-2.500M12 13l4 1.500 4-2M16 14.500l-1 3.500 4 1.500M15 18l-3 2M21 16.500a1.500 1.500 0 1 0 .1 0',
  pit:'M1.500 8h5v13h11V8h5M12 1.500v6M9.500 5L12 7.500 14.500 5M8 18.500c0-4 2-6 4-6s4 2 4 6M10.500 15.500v.1M13.500 15.500v.1',loop:'M12 1.500v8M12 9.500a6 6 0 1 0 .1 0M8.500 17l2-2M13.500 15l2 2',
  crushed:'M6 4l6-2 6 3 1 6-6 3-7-2zM3 21h18M5 18h11M19 17.500a1.200 1.200 0 1 0 .1 0',
  flame:'M12 21c-4 0-6.500-2.700-6.500-6 0-4 3-5 3.500-9 2 1 3 2.700 3 4.500 1-.7 1.500-2 1.300-3.500 3 1.800 5.200 4.500 5.200 8 0 3.300-2.500 6-6.500 6z',
  hungry:'M3 11h18c0 5-3.500 9-9 9s-9-4-9-9zM7 3l10 5M17 3L7 8',
  thirst:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM3 21L21 5',
  blood:'M9 2c3 4 5 6.500 5 9a5 5 0 0 1-10 0c0-2.500 2-5 5-9zM17.500 12c2 2.500 3 4 3 5.500a3 3 0 0 1-6 0c0-1.500 1-3 3-5.500z',
  wound:'M3 9l6-6 12 12-6 6zM9 9l6 6M12 8l1 1M8 12l1 1M15 11l1 1M11 15l1 1',
  fangs:'M4 5c5-2 11-2 16 0M7 5c0 5 .5 8 2 11 1-3 1.500-6 1.500-11M13.500 5c0 5 .5 8 1.500 11 1.500-3 2-6 2-11M9 19.500v.1M15 19.500v.1',
  end:'M7 21V9a5 5 0 0 1 10 0v12M4 21h16M9.500 10h5M9.500 13h5',
  leg:'M9 2v7l-2 4M7 13l-1 3M6 16l1 4h7M14 2v8M10 12l5 2M9 15l5 1',
  bolt:'M13 2L6 13h5l-2 9 9-12h-6z',cold:'M12 2v20M3.500 7l17 10M20.500 7l-17 10M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500',
  ill:'M12 3a9 9 0 1 0 .1 0M8 8.500l2 2M10 8.500l-2 2M14 8.500l2 2M16 8.500l-2 2M8 16.500c1.300-2 2.700 1 4 0s2.700-2 4 0',
  quiet:'M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9.500l5 5M20.500 9.500l-5 5',near:'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM12 6c-2 4-2 8 0 12 2-4 2-8 0-12z',
  ice:'M2 8h7l2 4-2 4 3 4M9 8l3-4M13 12h9M4 21c2-2 4 0 6-1M16 17c2-1 3 1 5 0',eye:'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM12 9a3 3 0 1 0 .1 0',
  soup:'M3 12h18c0 5-3.500 8.500-9 8.500S3 17 3 12zM8 9c-1.500-2 1.500-3 0-5.500M12 9c-1.500-2 1.500-3 0-5.500M16 9c-1.500-2 1.500-3 0-5.500',
  book:'M12 6c-2-1.500-5-2-8-1.500v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500v-13c-3-.5-6 0-8 1.500zM12 6v13',person:'M12 3a3 3 0 1 0 .1 0M5 21c0-6 3-9 7-9s7 3 7 9',people:'M8.500 5a3 3 0 1 0 .1 0M2.500 20c0-4.500 2.500-7 6-7s6 2.500 6 7M16 5.500a2.700 2.700 0 0 1 0 5M17.500 13.500c2.500.8 4 3 4 6.500',
  rise:'M5 13l7-8 7 8M5 20l7-8 7 8',star:'M3 3l11 7M5 9l6 5M9 3l6 6M16 13a4 4 0 1 0 .1 0',skull:pics.skull,bones:'M6 6l12 12M6 6a2 2 0 1 0-2.500 1.500M6 6a2 2 0 1 0 1.500-2.500M18 18a2 2 0 1 0 2.500-1.500M18 18a2 2 0 1 0-1.500 2.500',yes:'M4.500 12.500l5 5L19.500 7',no:'M6 6l12 12M18 6L6 18',
  home:'M4 11l8-7 8 7M6 9.500V20h12V9.500',make:'M4 20l9-9M10 8l4-4 6 6-4 4zM17 3l1-1M21 7l1-1',eat:'M4 9c4-4 12-4 16 0M4 9c1 7 4 10 8 10s7-3 8-10M7.500 7.500V10M12 6.500V9.500M16.500 7.500V10',drink:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9 14.500a3 3 0 0 0 3 3',
  bug:'M12 8c3 0 4.500 2.500 4.500 6s-1.500 6-4.500 6-4.500-2.500-4.500-6 1.500-6 4.500-6zM12 8v12M9.500 8.500a2.500 2.500 0 0 1 5 0M10.500 5.800L8.500 3M13.500 5.800L15.500 3M7.500 11.500L3.500 9M7.500 14.500H3M8 17.500L4.500 20.500M16.500 11.500L20.500 9M16.500 14.500H21M16 17.500l3.500 3',
  sit:'M7 3v18M7 13h9v8M11 4.500a1.800 1.800 0 1 0 .1 0M11 8.500v4.500h4.500v5',
  climb:'M6 21V3M6 8h4M6 14h4M17 20V7M13.500 10.500L17 7l3.500 3.500',lie:'M2 18h20M4 14.500a1.800 1.800 0 1 0 .1 0M8 17v-3h9c2.500 0 4 1 4 3',down:'M12 4v13M6.500 11.500L12 17l5.500-5.500M4 21h16',meat:pics.food,cut:pics.knife,hand:pics.hand,throw:'M4 18C6 9 12 6 19 8M15 4l4.500 4-4 4.500',
  build:'M4 20V5M8 20V4M12 20V5M16 20V4M20 20V5M3 9h18M3 15h18',paint:'M4 20c3 0 5-1 5-3.500L7 14.500C5 15 5 18 4 20zM9 14l9-10 2.500 2L11 16',wash:'M4 13h16l-2 7H6zM8 3v3M12 5v4M16 3v3',shout:pics.loud,dance:pics.dance,drum:pics.drum,sing:'M4 13c0-5 3-8 7-8M5 15a5 5 0 0 0 9 1c.5-2-1-4-4.500-4S5 13 5 15zM17 14V4l4 2M17 14a2 2 0 1 1-1.500-1.900',mud:'M5 13c0-4 3-5 5-8 3 3 9 3 9 9 0 4-3 6-7 6s-7-3-7-7zM10 12h.1M14 15h.1',
  read:'M3 20c0-3 1-4 1-6-1-5 2-10 7-10 4 0 6 3 6 6l1.500 2.500-1.500.8V16c0 1-1 1.500-3 1.300V20M19.500 6.500a5 5 0 0 1 0 6M21.500 5a7.500 7.500 0 0 1 0 9'};

// what killed you, and what the game warns you about. The first that fits wins
export const SIGNS=[[/out of the sky|where it came down/,'star'],[/^That’s one corner|side you want the door/,'build'],[/where does the fire go/,'flame'],[/in the way\. (Go and stand|You’ll need an axe)/,'cut'],[/^Something has .* your (pit|storage pit|trench)$/,'pit'],[/^Something is caught/,'loop'],[/ soup| broth/i,'soup'],[/^Dinner|dried meat/,'eat'],[RegExp('^('+Object.values(SKILLS).map(s=>s.n).join('|')+') \\d+$'),'rise'],[/pack of/,'pack'],[/^(Eaten|Killed) by an? (?!fall)|in its jaws/,'jaws'],[/on sharp stakes/,'wound'],[/^Killed by a fall|hard landing/,'fall'],[/^Crushed/,'crushed'],[/^Burnt|burning|^The embers/,'flame'],[/^Starved/,'hungry'],[/^Died of thirst/,'thirst'],
  [/^Bled|bleeding/i,'blood'],[/maggots/,'bug'],[/^Died of a wound|torn your|closed|healed over/,'wound'],[/^Died of a bite/,'fangs'],[/knife$|It’s off/,'cut'],[/^Their story/,'end'],
  [/lightning/,'bolt'],[/ankle| leg /,'leg'],[/stomach|chest is tight|Bitter/,'ill'],[/shivering|^Your fingers won|^You feel warm|^Froze/,'cold'],[/smelt the meat|still after you|is after you/,'jaws'],[/gone quiet/,'quiet'],[/close to you/,'near'],[/^The ice|through the ice/,'ice'],[/^Bones|old body/,'bones'],[/in your book|lives round here/,'book'],[/one to keep/,'skull'],[/^The ground is hard/,'lie'],[/^Your fire is out|^An ember|^It smoked/,'flame'],[/Somebody new/,'person'],
  [/^Look round|haven’t seen one|No room to stand/,'eye'],[/out of breath/,'ill'],[/You killed/,'yes'],[/got away/,'no'],[/can’t carry|were carrying/,'bag'],[/mark stone|painting/,'paint'],[/smells of animal|long was here/,'near'],[/calling out|can’t get up/,'shout'],[/cleaned it and bound|on your wound|shows you/,'wound'],[/your weight again|hand again/,'yes'],[/^(Drag to look|W A S D or)| was .* to the | was here/,'eye'],[/as a friend|[Ff]riend|[Tt]eam|online|offline|Connected|can’t right now|on the way|is here|has gone/,'people'],[/hisses|won’t catch|too wet/,'thirst'],[/mud|riverbank/,'mud'],[/have gone green|The pot has burst/,'flame']];
// what he is busy with, while he does it. What he makes or fetches is added from its name
export const BUSY=[[/^Beating it thin/,'make'],[/^Getting rocks/,'down','stone'],[/^Smoking the beetles/,'flame','bug'],[/^Raking ash over/,'hand','flame'],[/beetle/,'hand','bug'],[/soup|broth/,'soup'],[/^Fetching/,'hand'],[/meat|^Roast|^Turning it in the/,'flame','meat'],[/^(Eating)/,'eat'],[/^Drinking/,'drink'],[/^(Clean|Gut|Skin)/,'cut','meat'],[/^(Spinning|Setting fire|Burning|Shutting it in|Lighting|Holding something to)/,'flame'],[/wood/,'build','stick'],[/^(Paint)/,'paint'],[/^(Wash|Scrub)/,'wash'],[/bug|grubs|Threading/i,'hand','bug'],[/bait|^Fishing|line in/,'hand','line'],[/wound|straight/,'wound'],[/^(Cut|Scrap|Split|Chop|Peel|Snap|Break|Pulling out|Grind)/,'cut'],[/^(Build|Lay|Cover|Prop|Push)/,'build'],[/^Dig/,'down'],[/^(Climb)/,'climb'],[/^Hanging the log/,'build'],[/^(Mak|Lash|Bind|Patch|Mend|Tying|Sew|Twist|Weav|Rubbing it|Work)/,'make'],[/^(Putting|Packing|Tak)/,'pack_'],[/./,'hand']];
// what a button does. The thing it does it to is added from its name, so "Pick up 2 sticks" is a hand and a stick
export const DEEDS=[[/^Beat the heavy/,'make','star'],[/^Get rocks/,'down','stone'],[/^Prise out clay/,'down','clay'],[/^(Bring everything from|Carry on moving camp|Leave the rest at)/,'home'],[/^(Other corner here|Walk to the other corner|Put the door here|Work on the hut|Carry on with the hut|Mark out a hut)/,'build'],[/^(Fell (it|a tree) for|Strip (a trunk|fibre) for|Peel bark for|Cut logs for)/,'cut'],[/^Smoke the beetles/,'flame','bug'],[/^Rake ash over/,'hand','flame'],[/beetles/,'hand','bug'],[/soup|broth/,'soup'],[/^Pour water in the bowl/,'drink','bowl'],[/^Take the .* skull$/,'skull'],[/^(Set out|Put something on show)/,'home'],[/^Turn it$/,'hand'],[/^Lay hides/,'lie'],[/^Roll up/,'hand'],[/through the ice/,'ice'],[/^(Grab the fish|Feel |Slam|Scoop|Lift the trap|Pull!)/,'hand'],[/^Throw the line/,'throw','line'],[/^Pull the line/,'hand','line'],[/^Bait/,'make','line'],[/^Jab/,'throw','spear'],[/^(Leave the line|Sink the trap)/,'down','stone'],[/^(Pile (a tide|it higher)|Push stakes|Line the pool)/,'build'],[/^(Tie (a new|on|the bone hook)|Plait|Bind the (rod|trap)|Fit a|Widen|Wax the line|Bake a clay)/,'make'],[/^(Twist|Weave|Knot|Tie the (line|splinter))/,'make'],[/^Split the bone/,'cut','bone'],[/^Fill the pool/,'down'],[/^(Eat|Feed)\b/,'eat'],[/^Rub the fat/,'hand'],[/^Catch/,'hand'],[/^(Drink|Give .* a drink)/,'drink'],[/^Fill the bowl/,'drink','bowl'],[/hide clean|^Wash|^Clean/,'wash'],[/mud/,'mud'],[/^Dig/,'down'],[/dancing|^Dance/,'dance'],[/^Sing|singing/,'sing'],[/^(Drum|Knock out|Keep that beat|Stop (drumming|the beat))/,'drum'],[/^(Bury the meat|Open the earth oven)/,'flame'],[/^(Play the flute|Stop playing)/,'flute'],[/^(Paint|Show)/,'paint'],[/^Scrub/,'wash'],
  [/(the|a) sled/,'sled'],[/^(Drag the|Put the load away)/,'sled'],[/^(Climb on|Get in with|Climb out)/,'raft'],[/^(Push it out|Carry the (boat|float))/,'raft'],[/^(Lash the logs|Tie the stems)/,'raft'],[/^Weave a wicker/,'coracle'],[/^(Start a dugout|Hollow it out)/,'dugout'],[/^Burn it out/,'flame'],[/paddle/,'paddle'],[/^(Turn it over|Let go of it|Put it down)/,'hand'],[/^Seal it/,'hand'],[/^Tie .*(float|weight|prong|hook|splinter)/,'make'],  [/^Dive/,'down'],[/^Come up$/,'climb'],[/^Climb down/,'down'],[/^Finish it off/,'cut'],[/^Let it go/,'hand'],[/^(Tie|Open|Prop) .*(loop|up)|^Twist|^Bend the sapling/,'make'],[/^(Haul the log|Hang a spiked|Build clay)/,'build'],[/^(Stand the raw pot|Lay the green stone|Fill the pot|Work the bellows|Boil the water)/,'flame'],[/^(Take the pot|Break the crust|Take it out of the fire)/,'hand'],[/^(Shape a pot|Beat copper)/,'make'],[/^(Cover|Fill it in)/,'down'],[/^Stand sharp/,'build'],[/^(Climb|Step onto|Loop the rope|Get up)/,'climb'],[/^Lie down/,'lie'],[/^Sit down/,'sit'],[/marrow/,'eat'],[/water skin/,'drink'],[/^(Raise the rest|Stretch hides|Take the (hides|top bones))/,'home'],[/^Stand up/,'climb'],[/^Put the lamp out/,'no'],[/^Look/,'eye'],[/^Throw/,'throw'],[/^Take the .*(meat|food|grubs|bugs?|beetle|cockroach|cricket|spider|crayfish|shrimp|mussels|clams|oysters|fan shell) off$|^Heat |fire\b|torch|embers|^Char |the ash off|glowing|burning|^(Light|Cook|Roast|Rub up|Burn)/i,'flame'],[/^(Not yet|Never mind|Let go|Done|It won’t)/,'no'],[/^(Yes|Put it here|OK$)/,'yes'],
  [/maggots/,'bug'],[/^(Tie|Press|Bind .*wound)/,'wound'],[/^(Cut|Split|Go on splitting|Strip|Chop|Keep chopping|Carve|Peel|Take .* off$|Hold out)/,'cut'],[/^(Fence|Stand the net|Sink a)/,'build'],[/^(Throw (the lure|some bait)|Crush them)/,'throw'],[/^Dig at/,'down'],[/^(Blow up|Knot|Make|Stretch|Patch|Mend|Bind|Sew|String)/,'make'],[/^(Build|Lay|Put stones)/,'build'],[/^(Put|Store|Drop|Tip|Let the food)/,'down'],[/^Start again|new start/,'person'],[/^Back to my desk/,'home'],[/door/,'hand'],[/^(Pick|Clear|Top up|Take|Gather|Break|Pull|Soak|Wrap|Add|Drag|Turn|Hold|An empty)/,'hand']];
const NAMES=Object.entries(THINGS).flatMap(([k,t])=>[[t.many,k],[t.n,k]]).sort((a,b)=>b[0].length-a[0].length);
const CRAWLS=new RegExp('\\b('+[...new Set(Object.values(CRITTERS).map(c=>c.n))].join('|')+')$');
const thing=t=>{const l=t.toLowerCase();if(CRAWLS.test(l)&&!l.includes('dark beetle'))return'bug';const f=NAMES.find(([n])=>l.includes(n));return f?f[1]:/\bmeat\b|food|carcass/.test(l)?'meat':/bone/.test(l)?'bone':/stick|poles/.test(l)?'stick':/stones/.test(l)?'stone':''};
export const signOf=t=>SIGNS.find(q=>q[0].test(t))?.[1]||'';
export function deedOf(t){const d=DEEDS.find(q=>q[0].test(t)),o=d?.[2]||thing(t),L=d?[d[1]]:[];if(o&&(DRAW[o]||pics[o])&&(DRAW[o]||pics[o])!==DRAW[L[0]])L.push(o);return L}
export function busyOf(t){if(t==='Cutting it thin')return['cut','meat'];if(t==='Getting the meat out')return['hand','meat'];const d=BUSY.find(q=>q[0].test(t)),o=d[2]||thing(t),a=d[1]==='pack_'?'hand':d[1],L=[a];if(o&&o!==a&&(DRAW[o]||pics[o])&&(DRAW[o]||pics[o])!==(DRAW[a]||pics[a]))L.push(o);return L}
const COUNT=(n,w)=>n+' '+w+(n===1?'':'s');
// as you'd say it, not as it's written: 4 min 31 s, or 2.5 m
export const spoken=t=>t.replace(/(\d+) min\b/g,(_,n)=>COUNT(+n,'minute')).replace(/(\d+) s\b/g,(_,n)=>COUNT(+n,'second')).replace(/✓\s*/g,'').replace(/(\d) cm\b/g,'$1 centimetres').replace(/(\d) mm\b/g,'$1 millimetres').replace(/(\d) m\b/g,'$1 metres').replace(/\s+/g,' ').trim();
// in short pieces, as some browsers fall silent part way through a long one
export const bits=t=>spoken(t).match(/[^.!?]+(?:[.!?]+(?=\s|$)|\.(?=\S)[^.!?]*)*[.!?]*/g)?.map(s=>s.trim()).filter(Boolean)||[];

/* The queue. CARD and ASKED cut in on whatever is being said. A message waits its turn, and only the newest one waits. Small talk is dropped if anything else is being said.
   Every piece has a time by which it must have ended, as some browsers forget to say so */
export const SMALL=0,NEWS=1,ASKED=2,CARD=3;
export function teller({synth,Say,voice=()=>null,dumb=()=>{}}){let left=[],now=-1,next=null,cur=null,gen=0,dog=0,heard=0;
  const done=g=>{if(g!==gen)return;clearTimeout(dog);cur=null;step()};
  function step(){if(!left.length){now=-1;if(next){const n=next;next=null;begin(...n)}return}const g=++gen,s=left.shift(),u=cur=new Say(s),v=voice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';
    u.onstart=()=>{heard=1};u.onend=()=>{heard=1;done(g)};u.onerror=e=>{if(/unavailable|failed|unsupported/.test(e?.error||''))dumb();done(g)};
    dog=setTimeout(()=>{if(g!==gen)return;if(!heard){stop();dumb();return}synth.cancel();done(g)},heard?3000+s.length*160:6000+s.length*160);synth.resume?.();synth.speak(u)}
  function begin(t,p){left=bits(t);now=p;step()}
  function stop(){gen++;clearTimeout(dog);left=[];next=cur=null;now=-1;synth.cancel()}
  return{stop,get now(){return now},say(t,p=NEWS){if(!bits(t).length)return;if(now<0)return begin(t,p);if(p>=ASKED){stop();return begin(t,p)}if(p===NEWS)next=[t,p]}}}

function start(){const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg',card=$('say'),B=$('aloud'),synth=window.speechSynthesis;
  const draw=k=>{const s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('class','sign s-'+k);p.setAttribute('d',DRAW[k]||pics[k]);s.append(p);return s};
  const watch=(e,f,o)=>new MutationObserver(f).observe(e,o),kids={childList:true};
  let on=false,T=null;try{on=!!synth&&localStorage.getItem('aloud')==='1'}catch{}
  const lab=t=>{B.lastElementChild.textContent=t},show=()=>{B.setAttribute('aria-pressed',on);lab(on?'Reading aloud':'Read aloud')};
  if(synth&&window.SpeechSynthesisUtterance){const best=()=>{const L=synth.getVoices().filter(v=>/^en/i.test(v.lang)),me=navigator.language;return L.find(v=>v.lang===me&&v.localService)||L.find(v=>v.lang===me)||L.find(v=>/^en[-_]GB/i.test(v.lang))||L.find(v=>v.default)||L[0]};
    synth.getVoices();T=teller({synth,Say:window.SpeechSynthesisUtterance,voice:best,dumb(){on=false;B.setAttribute('aria-pressed',false);lab('No voice here');read.hidden=true}});B.hidden=false;show()}
  const set=v=>{on=v;try{localStorage.setItem('aloud',v?1:0)}catch{}show();if(!v)T.stop()};
  B.onclick=()=>{set(!on);if(on)T.say('Reading aloud. Hold a button to hear what it does.',ASKED)};
  const tell=(t,p)=>{if(on&&T&&!document.hidden)T.say(t,p)};

  // the card in the middle, which is where you find out what killed you
  const [head,text,ok]=card.children,read=document.createElement('button'),whole=()=>[head,text].map(e=>e.textContent.trim()).filter(Boolean).map(t=>/[.!?]$/.test(t)?t:t+'.').join(' ');
  read.id='readit';read.hidden=!T;read.setAttribute('aria-label','Read this aloud');read.append(draw('read'));card.append(read);read.onclick=()=>{read.hidden=false;if(!on)set(true);T.say(whole(),CARD)};
  function dress(){if(card.hidden){if(T?.now===CARD)T.stop();return}const s=signOf(head.textContent);if(s&&!head.querySelector('.sign'))head.prepend(draw(s));const d=deedOf(ok.textContent)[0];if(d&&!ok.querySelector('.sign'))ok.prepend(draw(d))}
  let was='';watch(card,()=>{dress();if(card.hidden){was='';return}const t=whole();if(t!==was){was=t;tell(t,CARD)}},{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});

  // warnings and small notes
  const last={};const line=(id,p,quiet)=>{const e=$(id),f=()=>{if(e.hidden||e.querySelector('.sign'))return;const t=e.textContent.trim();if(!t)return;const s=signOf(t)||(/^\+ /.test(t)?thing(t):'');if(DRAW[s]||pics[s])e.prepend(draw(s));if(quiet?.test(t))return;const n=performance.now();if(last[id]?.t===t&&n-last[id].n<4000)return;last[id]={t,n};tell(t,p)};
    watch(e,f,{childList:true,attributes:true,attributeFilter:['hidden']})};
  line('msg',NEWS);line('got',SMALL,/^\+ /); // picking things up is a picture only, or it would never stop talking

  // the job he is on
  {const e=$('prog').querySelector('span');watch(e,()=>{if(e.querySelector('.deed'))return;const t=e.textContent.trim();if(!t)return;const s=document.createElement('i');s.className='deed';s.append(...busyOf(t).map(draw));e.prepend(s)},kids)}

  // the things to do, on the right and in the round menu
  const deck=()=>{for(const b of document.querySelectorAll('#acts .do,#ring.list button'))if(!b.querySelector('svg')){const t=b.querySelector('span')?.textContent||'',L=deedOf(t).slice(0,t.length>20?1:2);if(L.length){const s=document.createElement('i');s.className='deed';s.append(...L.map(draw));(b.querySelector('kbd')||b).insertAdjacentElement(b.querySelector('kbd')?'afterend':'afterbegin',s)}}};
  const words=b=>{const c=b.cloneNode(true);for(const e of c.querySelectorAll('kbd,svg'))e.remove();return[...c.childNodes].map(n=>n.textContent.trim()).filter(Boolean).join('. ')||b.getAttribute('aria-label')||''};
  watch($('acts'),deck,kids);
  watch($('ring'),L=>{deck();const b=$('ring').querySelector('.on');if(b&&L.some(m=>m.target===b&&m.type==='attributes'))tell(words(b),ASKED)},{childList:true,subtree:true,attributes:true,attributeFilter:['class']});

  // hold any button, or rest the mouse on it, to hear it. Letting go after that doesn't press it. The round button keeps its own hold
  let timer=0,told=null;const button=e=>e.target.closest?.('button:not(#held):not(#readit)');
  const hear=(b,mark)=>{clearTimeout(timer);timer=setTimeout(()=>{if(!b.isConnected)return;if(mark)told=b;tell(words(b),ASKED)},500)};
  addEventListener('pointerdown',e=>{told=null;clearTimeout(timer);const b=button(e);if(on&&b)hear(b,1)},true);
  for(const k of['pointerup','pointercancel','scroll'])addEventListener(k,()=>clearTimeout(timer),true);
  addEventListener('pointerover',e=>{if(!on||e.pointerType!=='mouse'||e.buttons)return;const b=button(e);if(b&&!b.contains(e.relatedTarget))hear(b,0)},true);
  addEventListener('pointerout',e=>{const b=button(e);if(b&&e.pointerType==='mouse'&&!b.contains(e.relatedTarget))clearTimeout(timer)},true);
  addEventListener('click',e=>{const b=button(e);if(told&&b===told){told=null;e.preventDefault();e.stopImmediatePropagation();return}told=null;
    // in a bag, a book or any other card, touch words to hear them
    if(on&&!b){const w=e.target.closest?.('.dlg :is(p,h2,h3,li,label,.chips span,.row)');if(w&&!e.target.closest('input,textarea,summary,a'))tell(words(w),ASKED)}},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)T?.stop()});
  dress();deck()}
if(typeof document!=='undefined')start();
