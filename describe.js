// A person from a few words, spoken or typed (Vin): "old bloke, white hair, big and slow". It gives a rough one, made only of what can be picked by hand anyway, to put right afterwards.
// It is a list of words and what they mean, so it works with no signal and nothing leaves the phone. The microphone is the one on the phone's own keyboard.
import {move} from './who.js?v=1889300000';
const W=s=>s.split(' '),map=o=>{const m=new Map;for(const k in o)for(const w of W(o[k]))m.set(w,+k);return m};
// what a word means beside one of these: hair, beard, skin, face and so on. The numbers are places in the lists in looks.js
const TINT=map({0:'black jet raven',1:'dark',2:'brown brunette chestnut',3:'red ginger auburn copper',4:'fair blond blonde yellow golden gold sandy',5:'grey gray silver greying graying',6:'white snowy'}),
  CUT=map({0:'short neat tidy',1:'shaved shaven cropped buzzed buzzcut stubbly',2:'no none',3:'thin thinning receding balding wispy',4:'shaggy messy wild scruffy curly bushy big thick matted afro frizzy',5:'long flowing',6:'tied ponytail plaited braided',7:'knot knotted bun topknot'}),
  BEARD=map({0:'no none',1:'stubbly light',2:'short neat trimmed small',3:'full big thick bushy shaggy scruffy wild',4:'long huge massive'}),
  SKIN=map({0:'darkest ebony',1:'black',2:'dark',3:'brown',5:'tan tanned olive',6:'light fair',7:'pale white pasty'}),
  NOSE=map({5:'hooked hook crooked roman long pointy pointed big huge large',6:'broad flat wide'}),FACE=map({1:'long thin narrow',2:'round chubby fat',3:'square wide',4:'fine pretty delicate soft',7:'heavy',8:'bony'}),
  JAW=map({3:'square strong big wide heavy'}),BROW=map({7:'heavy big thick strong large'}),CHEEK=map({8:'high sharp big strong'});
const max0=v=>Math.max(0,v),NOUN=Object.create(null);for(const[k,ws]of Object.entries({hair:'hair haired air heir hare',beard:'beard bearded beards beardy',skin:'skin skinned complexion',nose:'nose nosed',face:'face faced head headed',jaw:'jaw jawed chin',brow:'brow brows browed forehead eyebrows',cheek:'cheek cheeks cheekbones cheekboned'}))for(const w of W(ws))NOUN[w]=k;
const LOOK={hair:[[3,CUT],[4,TINT]],beard:[[5,BEARD],[4,TINT]],skin:[[2,SKIN]],nose:[[1,NOSE]],face:[[1,FACE]],jaw:[[1,JAW]],brow:[[1,BROW]],cheek:[[1,CHEEK]]};
// words that stand by themselves. sex: 0 a man, 3 a woman. size: 0 ordinary, 1 lean, 2 broad. h, c, b, s, f: hair, its colour, beard, skin, head. Any other name is a stat, up or down. A ~ in front: only if nothing else says
const ALONE=[['man bloke guy lad boy male he him his grandad grandpa dad father brother chap dude caveman fella geezer king',{sex:0}],['woman girl lady female she her grandma granny gran nan mum mother sister lass cavewoman queen',{sex:3}],
  ['big broad huge stocky massive large burly wide chunky giant beefy thickset',{size:2}],['lean thin skinny slim small little wiry slight tiny petite lanky slender scrawny',{size:1}],['ordinary average normal medium',{size:0}],
  ['fat heavy overweight chubby plump podgy tubby obese',{flesh:-1,'~size':2}],['bald baldy hairless',{h:2}],['balding receding',{h:3}],['ponytail',{h:6}],['bun topknot',{h:7}],['shaggy scruffy hairy',{h:4}],
  ['ginger redhead',{c:3}],['blond blonde',{c:4}],['brunette',{c:2}],['stubble unshaven',{b:1}],['goatee moustache mustache',{b:2}],['shaven cleanshaven',{b:0}],
  ['pale white pasty',{s:7}],['tanned tan olive',{s:5}],['brown',{s:3}],['black',{s:1}],['dark',{s:2}],['old elderly ancient aged',{'~c':5}],['caveman neanderthal cavewoman',{'~f':7,'~h':4}],['pretty delicate beautiful',{f:4}],
  ['fit fast quick runner running run stamina endurance energetic athletic sprinter',{fit:1}],['slow unfit lazy tired wheezy sluggish exhausted plodding',{fit:-1}],['strong strength muscular muscly muscles powerful ripped hench',{strong:1}],['weak feeble weakling puny',{strong:-1}],
  ['tough sturdy hardy solid bones boned',{bone:1}],['fragile brittle frail limp limping limps lame',{bone:-1}],['climb climber climbing climbs climbed',{climb:1}],['jump jumper jumping jumps leaping agile nimble',{jump:1}],['swim swimmer swimming swims',{swim:1}],
  ['fire fires firestarter',{fire:1}],['sneak sneaky sneaking stealth stealthy quiet silent stalker',{stalk:1}],['loud noisy clumsy',{stalk:-1}],['hunter hunting hunt hunts',{stalk:1,throw:1}],['fight fighter fighting fights warrior brawler fierce angry violent',{fight:1}],['gentle peaceful harmless',{fight:-1}],
  ['throw thrower throwing throws spears spear spearman aim',{throw:1}],['craft crafter crafting crafty tool tools toolmaker toolmaking maker handy',{craft:1}],['fish fishing fisher fisherman fisherwoman angler',{fish:1}],['trap trapper trapping traps snares',{trap:1}],
  ['heal healer healing medic doctor nurse healthy shaman',{mend:1}],['build builder building builds carpenter',{build:1}],['sew sewing clothes clothing tailor hides',{clothes:1}],['cook cooking chef cooks',{cook:1}],['plant plants farmer farming gardener gardening grow growing grower',{grow:1}]];
const MEANS=new Map;for(const[ws,o]of ALONE)for(const w of W(ws))MEANS.set(w,{...MEANS.get(w),...o});
const NOT=new Set(W('no not isnt isn\'t cant can\'t cannot without never bad rubbish crap shit terrible useless poor awful hopeless doesnt doesn\'t dont don\'t hates')),
  QUIET=new Set(W('a an the and or but with who whos who\'s is are was has have having got gets at in on of to for from my me i i\'m im want wants like likes looks look looking sort kind bit bits quite very really pretty-much proper fairly rather some lot lots good great brilliant excellent decent best can could does do it its it\'s that this other you know just then so also his hers their them they maybe kinda sorta please make give person character someone somebody one young ish old-ish super too much more than sat hair\'s he\'s she\'s well er um uh yeah skill skilled skills'));
/* text: the words. L: how they look now, which stays wherever nothing is said. Gives {P: stats, which always balance, L: a look, got: how many words meant something, lost: words that meant nothing here, over: stats there weren't points for} */
export function describe(text,L){
  L=[...L];const said={},P0=[],lost=[],set=(i,v,soft)=>{if(soft&&i in said)return;if(!soft||!(i in said))L[i]=v;if(!soft)said[i]=1};let sex=null,size=null,got=0;const soft=[];
  for(const part of String(text).slice(0,400).toLowerCase().replace(/[’‘]/g,"'").replace(/clean[ -]shaven/g,'cleanshaven').replace(/\b(isn|can|doesn|don)'?t\b/g,'not').split(/[^a-z' -]+|\bbut\b|\bwith\b/)){
    const T=part.split(/[ -]+/).filter(Boolean),used=T.map(()=>false);
    // things with words beside them first, or "white hair" would make him pale
    T.forEach((w,i)=>{const n=NOUN[w];if(!n)return;const rules=LOOK[n],take=(j,far)=>{let hit=0;if(used[j])return 0;for(const[at,m]of rules)if(m.has(T[j])){let v=m.get(T[j]);if(at===2&&v===3&&T[j-1]==='light'){v=4;used[j-1]=true}if(at===2&&v===2&&T[j-1]==='very')v=1;if(at===4&&v===2&&T[j-1]==='dark'){v=1;used[j-1]=true}if(at===4&&n==='beard')soft.push([4,v]);else set(at,v);hit=1}if(hit)used[j]=true;return hit};
      let any=0;for(let j=i-1;j>=max0(i-5)&&!NOUN[T[j]];j--)any+=take(j);if(!any)for(let j=i+1;j<Math.min(T.length,i+5)&&!NOUN[T[j]];j++)any+=take(j);
      used[i]=true;if(n==='beard'&&!said[5]){set(5,3);any=1}if(any)got++;else if(n!=='face')lost.push(w)});
    // the rest. "Bad at" goes for everything after it, and "no" or "not" for the next thing only
    let no=0;T.forEach((w,i)=>{if(used[i])return;if(NOT.has(w)){no=T.indexOf('at',i)===i+1||T[i+2]==='at'?2:1;return}
      const o=MEANS.get(w)||(w.length>4&&w.endsWith('s')?MEANS.get(w.slice(0,-1)):null);if(!o){if(!QUIET.has(w))lost.push(w);return}got++;const neg=no;if(no===1)no=0;
      for(const k in o){const s=k[0]==='~',q=s?k.slice(1):k,v=o[k];if(q==='sex')sex??=v;else if(q==='size'){if(!neg&&(!s||size===null))size=v}else if(q.length===1){if(neg)continue;const at={h:3,c:4,b:5,s:2,f:1}[q];if(s)soft.push([at,v]);else set(at,v)}else P0.push([q,neg?-v:v])}})}
  for(const[at,v]of soft)set(at,v,1);
  const was=L[0]>2?3:0;if(sex!==null||size!==null)L[0]=(sex??was)+(size??L[0]%3);if((sex??was)===3&&sex!==null&&!said[5])L[5]=0;
  // what is down first, as it pays for the rest. What there is nothing left for is left out, and said
  let P={};const over=[];for(const d of[-1,1])for(const[k,v]of P0)if(v===d&&!P[k]){const q=move(P,k,d);if(q)P=q;else if(d>0)over.push(k)}
  return{P,L,got,lost:[...new Set(lost)],over:[...new Set(over)].filter(k=>!P[k])}}
