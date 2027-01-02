// The rules of staying alive: what you can carry and make, what food does to you, and what lies about on the ground.
// Nothing in here draws anything, so it can be run and changed on its own. Distances are in the game's units (1 unit = 22 m), times in seconds.
// A day in this world is about 288 seconds.

import {SEEDS,isNut,kernelOf} from './grove.js?v=1921300000';
import {SMOKE} from './winter.js?v=1921300000';
/* ---------------- things ---------------- */
// cap: 1 is a tool or something to wear, and one is all he makes. How much you can carry goes by weight alone (room_). reach in metres. power: hit points a good hit takes off (a person has 100). point: the toughest hide it gets through (see toughness.js)
export const THINGS={
  stick:{n:'stick',many:'sticks',cap:20,back:860,reach:1.7,power:7,point:1,verb:'Hit'},
  stone:{n:'stone',many:'stones',cap:20,back:2880,power:25,point:1,verb:'Throw'},
  flint:{n:'piece of flint',many:'pieces of flint',cap:6,back:2880},
  fibre:{n:'bunch of plant fibre',many:'bunches of plant fibre',cap:20,back:860},
  knife:{n:'stone knife',many:'stone knives',cap:1,reach:1.2,power:15,point:2,verb:'Stab'},
  axe:{n:'stone axe',many:'stone axes',cap:1,reach:1.5,power:19,point:2,verb:'Hit'},
  // a point of bone goes through thick hide where a stone edge won't, but you have to be right up against it. In something's jaws that is where you are
  dagger:{n:'bone dagger',many:'bone daggers',cap:1,reach:1.15,power:17,point:3,slow:.42,light:1,verb:'Stab'},
  // tears thin hide open, skids off anything thicker, and is tiring to swing
  toothclub:{n:'club edged with teeth',many:'clubs edged with teeth',cap:1,reach:1.75,power:45,point:1,slow:1.1,verb:'Hit'},
  bolas:{n:'set of throwing cords',many:'sets of throwing cords',cap:1,verb:'Throw'},
  spear:{n:'sharp spear',many:'sharp spears',cap:1,reach:2.4,power:24,point:2,verb:'Stab'},
  hardspear:{n:'hardened spear',many:'hardened spears',cap:1,reach:2.4,power:27,point:2,snap:.05,verb:'Stab'},
  // all of it the hard middle of a trunk, so heavier, and it needs no fire to harden it. The numbers are guesses
  heartspear:{n:'heartwood spear',many:'heartwood spears',cap:1,reach:2.4,power:28,point:2,verb:'Stab'},
  bonespear:{n:'bone-tipped spear',many:'bone-tipped spears',cap:1,reach:2.4,power:29,point:3,verb:'Stab'},
  tuskspear:{n:'tusk-tipped spear',many:'tusk-tipped spears',cap:1,reach:2.4,power:35,point:3,verb:'Stab'},
  // Short, thin and tipped with flint: made to leave the hand. The edge opens thin hide wide, and does no better than wood on thick. Flint is brittle, so now and then it breaks
  javelin:{n:'flint-tipped throwing spear',many:'flint-tipped throwing spears',cap:1,reach:2,power:34,point:2,snap:.07,verb:'Stab'},
  // a stick with a hook at the end that the butt of a spear sits in. It makes your arm longer
  thrower:{n:'spear thrower',many:'spear throwers',cap:1},
  // copper bends where stone would break
  copperspear:{n:'copper-tipped spear',many:'copper-tipped spears',cap:1,reach:2.5,power:44,point:3,verb:'Stab'},
  // slow: seconds between blows. It takes breath as well
  bigspear:{n:'heavy spear',many:'heavy spears',cap:1,reach:2.9,power:54,point:3,slow:1.3,verb:'Stab'},
  // fresh and dried hide, thin and thick, and what you can wear. How they come about is in clothes.js. on: where it is worn
  hide:{n:'fresh hide',many:'fresh hides',cap:5},bighide:{n:'fresh thick hide',many:'fresh thick hides',cap:3},rawhide:{n:'dried hide',many:'dried hides',cap:6},bigrawhide:{n:'dried thick hide',many:'dried thick hides',cap:4},
  cape:{n:'fibre cape',many:'fibre capes',cap:1,on:'body'},cloak:{n:'hide cloak',many:'hide cloaks',cap:1,on:'body'},coat:{n:'set of thick hides',many:'sets of thick hides',cap:1,on:'body'},
  // sewn, with a bone needle and sinew. pl: said without an 'a'
  sinew:{n:'strand of sinew',many:'strands of sinew',cap:12},needle:{n:'bone needle',many:'bone needles',cap:1},shirt:{n:'hide shirt',many:'hide shirts',cap:1,on:'body'},plated:{n:'thick hides with bony plates',many:'sets of thick hides with bony plates',cap:1,on:'body',pl:1},leggings:{n:'hide leggings',many:'pairs of hide leggings',cap:1,on:'legs',pl:1},shoes:{n:'hide shoes',many:'pairs of hide shoes',cap:1,on:'feet',pl:1},hood:{n:'hide hood',many:'hide hoods',cap:1,on:'head'},
  toothband:{n:'headband of claws and teeth',many:'headbands of claws and teeth',cap:1,on:'head'},skullhat:{n:'skull headdress',many:'skull headdresses',cap:1,on:'head'},clawneck:{n:'claw necklace',many:'claw necklaces',cap:1,on:'neck'},beadneck:{n:'shell necklace',many:'shell necklaces',cap:1,on:'neck'},
  bone:{n:'bone',many:'bones',cap:8},bigbone:{n:'big bone',many:'big bones',cap:6},tusk:{n:'tusk',many:'tusks',cap:4},
  beetle:{n:'dark beetle',many:'dark beetles',cap:9},seed:{n:'fleshy seed',many:'fleshy seeds',cap:9,back:860,verb:'Eat'},shoot:{n:'young fern shoot',many:'young fern shoots',cap:9,back:860},
  // what each of these is, and what has to be done to it before it's safe, is for people to find out
  redseed:{n:'big red seed',many:'big red seeds',cap:9,verb:'Eat'},yellowseed:{n:'smelly yellow seed',many:'smelly yellow seeds',cap:9,verb:'Eat'},nut:{n:'long brown seed',many:'long brown seeds',cap:12,verb:'Eat'},soakseed:{n:'pale soaked seed',many:'pale soaked seeds',cap:9,verb:'Eat'},
  charcoal:{n:'lump of charcoal',many:'lumps of charcoal',cap:12},red:{n:'lump of red clay',many:'lumps of red clay',cap:8,back:860},yellow:{n:'lump of yellow clay',many:'lumps of yellow clay',cap:8,back:860},grey:{n:'lump of grey clay',many:'lumps of grey clay',cap:8,back:860},white:{n:'lump of white clay',many:'lumps of white clay',cap:8,back:860},
  blood:{n:'wad of blood',many:'wads of blood',cap:4,verb:'Hold'},green:{n:'dab of leaf green',many:'dabs of leaf green',cap:4},orange:{n:'lump of burnt orange',many:'lumps of burnt orange',cap:4},bone_black:{n:'lump of bone black',many:'lumps of bone black',cap:4},crimson:{n:'dab of beetle red',many:'dabs of beetle red',cap:4},plum:{n:'dab of seed purple',many:'dabs of seed purple',cap:4},
  firesticks:{n:'pair of fire sticks',many:'pairs of fire sticks',cap:1},bowdrill:{n:'bow drill',many:'bow drills',cap:1},tinder:{n:'bundle of tinder',many:'bundles of tinder',cap:3},kindling:{n:'handful of kindling',many:'handfuls of kindling',cap:3},
  twigs:{n:'handful of twigs',many:'handfuls of twigs',cap:8},bark:{n:'strip of dry bark',many:'strips of dry bark',cap:6},log:{n:'log',many:'logs',cap:4},split:{n:'split log',many:'split logs',cap:12},core:{n:'length of heartwood',many:'lengths of heartwood',cap:6},slab:{n:'long flat stone',many:'long flat stones',cap:1},punk:{n:'lump of crumbly rotten wood',many:'lumps of crumbly rotten wood',cap:4},
  crust:{n:'piece of pale leathery fungus',many:'pieces of pale leathery fungus',cap:4},knob:{n:'lump of hard black fungus',many:'lumps of hard black fungus',cap:3},jelly:{n:'handful of soft orange fungus',many:'handfuls of soft orange fungus',cap:4},
  cup:{n:'blue-rimmed cup fungus',many:'blue-rimmed cup fungi',cap:6,verb:'Eat'},badcup:{n:'brown-rimmed cup fungus',many:'brown-rimmed cup fungi',cap:6,verb:'Eat'},mask:{n:'bark mask',many:'bark masks',cap:2,verb:'Put on',on:'head'},
  resin:{n:'lump of pale resin',many:'lumps of pale resin',cap:4},gum:{n:'lump of dark resin',many:'lumps of dark resin',cap:4},tallow:{n:'lump of hard white fat',many:'lumps of hard white fat',cap:4},grease:{n:'lump of soft yellow fat',many:'lumps of soft yellow fat',cap:4},oil:{n:'lump of oily fat',many:'lumps of oily fat',cap:4},
  // for fishing. The numbers are in fishing.js
  cord:{n:'length of cord',many:'lengths of cord',cap:6},gorge:{n:'bone splinter',many:'bone splinters',cap:6},hook:{n:'bone hook',many:'bone hooks',cap:2},
  line:{n:'fishing line',many:'fishing lines',cap:1,verb:'Throw in'},rod:{n:'fishing rod',many:'fishing rods',cap:1,verb:'Throw in'},net:{n:'hand net',many:'hand nets',cap:1,verb:'Scoop'},fishtrap:{n:'fish trap',many:'fish traps',cap:2},
  leister:{n:'pronged spear',many:'pronged spears',cap:1,reach:2.6,power:23,point:2,verb:'Stab'},
  harpoon:{n:'harpoon',many:'harpoons',cap:1,reach:2.5,power:46,point:3,slow:1,verb:'Throw'},castnet:{n:'throwing net',many:'throwing nets',cap:1,verb:'Throw'},gillnet:{n:'standing net',many:'standing nets',cap:1},noose:{n:'loop on a stick',many:'loops on sticks',cap:1,verb:'Slip over'},lure:{n:'carved lure',many:'carved lures',cap:1,verb:'Throw in'},
  drum:{n:'drum',many:'drums',cap:1,verb:'Hit'},
  rope:{n:'rope',many:'ropes',cap:1},
  // clay, and what comes out of the fire (forge.js). A copper blade sits in the handle of the knife he has, and a copper head on the shaft of his axe
  greenstone:{n:'green stone',many:'green stones',cap:9,back:2880},rawpot:{n:'raw clay pot',many:'raw clay pots',cap:2},pot:{n:'clay pot',many:'clay pots',cap:3},bellows:{n:'pair of bellows',many:'pairs of bellows',cap:1},copper:{n:'lump of copper',many:'lumps of copper',cap:6},copperblade:{n:'copper blade',many:'copper blades',cap:1},copperhead:{n:'copper axe head',many:'copper axe heads',cap:1},
  // what comes up when you dig: see SOIL
  earth:{n:'armful of earth',many:'armfuls of earth',cap:6},
  paddle:{n:'paddle',many:'paddles',cap:1},
  bowl:{n:'bark bowl',many:'bark bowls',cap:1,verb:'Drink'},waterskin:{n:'water skin',many:'water skins',cap:1},hidepack:{n:'hide pack',many:'hide packs',cap:1},sling:{n:'sling',many:'slings',cap:1},whistle:{n:'bone whistle',many:'bone whistles',cap:1,verb:'Blow'},flute:{n:'bone flute',many:'bone flutes',cap:1,verb:'Play'},
  made:{n:'torch',many:'torches',cap:3},
  torch:{n:'something burning',many:'burning things',cap:1,verb:'Wave'},
  embers:{n:'bundle of embers',many:'bundles of embers',cap:1,verb:'Blow'}};
export const HOLD=['bigspear','copperspear','harpoon','leister','rod','line','lure','net','castnet','gillnet','noose','fishtrap','tuskspear','bonespear','heartspear','hardspear','spear','torch','embers','axe','knife','core','stick','stone','made','bowdrill','firesticks','tinder','kindling','fibre','twigs','bark','log','split','punk','crust','knob','jelly','resin','gum','tallow','grease','oil',...Object.keys(SEEDS),'soakseed','blood','bowl','hide','bighide','rawhide','bigrawhide','cape','cloak','coat','cup','badcup','mask','bone','bigbone','drum','cord','gorge','hook','sinew','shirt','plated','leggings','shoes','hood','toothband','skullhat','clawneck','beadneck','waterskin','hidepack','sling','whistle','flute','dagger','toothclub','bolas','javelin','thrower'];
export const some=(k,n)=>n===1?(THINGS[k].pl?'':/^[aeiou]/i.test(THINGS[k].n)?'an ':'a ')+THINGS[k].n:n+' '+THINGS[k].many;

/* ---------------- making things ---------------- */
// need: used up. have: only has to be with you. without, with: only offered when you don't, or do, have that. dry: can't be done in the rain. tend: how good a fire keeper you must be. t: how long it takes. put: you set it down in front of you
export const MAKE=[
  {k:'knife',n:'Stone knife',need:{flint:1},have:{stone:1},t:4,how:'knap',say:'Strike flint with a stone until it has an edge. Cuts meat, and sharpens sticks quickly.'},
  {k:'spear',n:'Sharp spear',need:{stick:1},have:{knife:1},t:4,how:'whittle',say:'Whittle a stick to a point.'},
  {k:'spear',n:'Sharp spear, the slow way',need:{stick:1},have:{stone:1},without:'knife',t:22,how:'whittle',say:'No knife? Rub the end of a stick on a stone. It takes ages. Charring it in a fire is quicker.'},
  {k:'heartspear',n:'Heartwood spear',need:{core:1},have:{knife:1},t:9,how:'whittle',say:'The hard middle of a trunk, worked down until it fits your hand.'},
  {k:'bonespear',n:'Bone-tipped spear',need:{stick:1,bone:1,fibre:1},have:{knife:1},t:6,how:'whittle',say:'A splinter of bone, worked to a point and lashed on. Gets through thick hide.'},
  {k:'tuskspear',n:'Tusk-tipped spear',need:{stick:1,tusk:1,fibre:2},have:{knife:1},t:7,how:'whittle',say:'Heavier and harder than bone. The best point you can make for now.'},
  {k:'javelin',n:'Flint-tipped spear',do:'Bind a flint point to a thin stick',skill:{craft:1},need:{stick:1,flint:1,sinew:1},have:{knife:1,stone:1},t:7,how:'whittle',say:'Thin and light, for throwing.'},
  {k:'javelin',n:'Flint-tipped spear',do:'Bind a flint point to a thin stick',without:'sinew',skill:{craft:1},need:{stick:1,flint:1,fibre:2},have:{knife:1,stone:1},t:8,how:'whittle',say:'Thin and light, for throwing.'},
  {k:'thrower',n:'Spear thrower',do:'Carve a hooked stick to throw with',skill:{throw:1},need:{stick:1,bone:1,fibre:2},have:{knife:1},t:12,how:'whittle',say:'The butt of a spear sits against the hook, and your arm is suddenly longer.'},
  {k:'bigspear',n:'Heavy spear',need:{core:1,tusk:1,fibre:3},have:{knife:1},t:10,how:'whittle',say:'Heartwood, thinned to a shaft as thick as your wrist, with a whole tusk for a point.'},
  {k:'bigspear',n:'Heavy spear',without:'core',need:{log:1,tusk:1,fibre:3},have:{axe:1,knife:1},t:16,how:'whittle',say:'A split trunk, thinned to a shaft as thick as your wrist, with a whole tusk for a point.'},
  // do: what the option says, when it isn't "Make a ..."
  {k:'rack0',n:'Stretch a hide out to dry',do:'Stretch the hide out on sticks',need:{hide:1,stick:4,fibre:2},have:{},t:6,how:'whittle',put:1,say:'Laced into a frame, off the ground.'},
  {k:'rack1',n:'Stretch a thick hide out to dry',do:'Stretch the thick hide out on sticks',need:{bighide:1,stick:4,fibre:2},have:{},t:8,how:'whittle',put:1,say:'Laced into a frame, off the ground.'},
  {k:'cape',n:'Fibre cape',need:{fibre:12},have:{},t:12,how:'whittle',say:'Bunches of fibre, tied side by side and hung from the shoulders.'},
  {k:'cloak',n:'Hide cloak',need:{rawhide:2,fibre:2},have:{knife:1},t:10,how:'whittle',say:'Two hides, tied at the neck.'},
  {k:'coat',n:'Thick hides to wear',do:'Tie the thick hides on in layers',skill:{clothes:1},need:{bigrawhide:3,fibre:5},have:{knife:1},t:18,how:'whittle',say:'Thick hide, laid over itself and tied down.'},
  // sewn. The needle only comes to mind once there is a hide to sew. claws, plates, beads, skulls: any of that sort will do (GROUPS)
  {k:'needle',n:'Bone needle',need:{bone:1},have:{knife:1,rawhide:1},t:7,how:'whittle',say:'A splinter of bone, ground thin, with a hole through one end.'},
  {k:'needle',n:'Bone needle',do:'Make a needle from a fine bone',without:'bone',need:{gorge:1},have:{knife:1,rawhide:1},t:4,how:'whittle',say:'A fine bone, sharp already. All it wants is a hole through the thick end.'},
  {k:'shoes',n:'Hide shoes',do:'Sew hide shoes',need:{rawhide:1,sinew:1},have:{knife:1,needle:1},t:9,how:'whittle',say:'A piece of hide drawn up round each foot.'},
  {k:'hood',n:'Hide hood',do:'Sew a hide hood',need:{rawhide:1,sinew:1},have:{knife:1,needle:1},t:8,how:'whittle',say:'Over the ears, and down the back of the neck.'},
  {k:'leggings',n:'Hide leggings',do:'Sew hide leggings',need:{rawhide:2,sinew:2},have:{knife:1,needle:1},t:12,how:'whittle',say:'A tube of hide for each leg.'},
  {k:'shirt',n:'Hide shirt',do:'Sew a hide shirt',skill:{clothes:1},need:{rawhide:3,sinew:3},have:{knife:1,needle:1},t:16,how:'whittle',say:'Closed all the way round, and laced up the front.'},
  {k:'plated',n:'Hides with plates',do:'Sew bony plates onto the thick hides',skill:{clothes:2},need:{coat:1,plates:8,sinew:4},have:{knife:1,needle:1},t:22,how:'whittle',say:'Rows of plates off an animal’s back, on top of the hide.'},
  {k:'clawneck',n:'Claw necklace',do:'String the claws together',need:{claws:4,sinew:1},have:{knife:1},t:7,how:'whittle',say:'They knock together as you walk.'},
  // beads like this, beaten out of meteorites, were made in Egypt over 5,000 years ago, long before anybody smelted iron
  {k:'skybead',n:'Bright bead',do:'Beat the heavy black stone thin',txt:'Beating it thin',need:{skyiron:1},have:{stone:2},t:18,how:'hit',say:'It doesn’t break like a stone. It flattens, and under the black it shines. Rolled up, it makes a bead.'},
  {k:'beadneck',n:'Shell necklace',do:'String the shells together',need:{beads:5,sinew:1},have:{flint:1},t:8,how:'whittle',say:'Shells, and any pearls you have.'},
  {k:'toothband',n:'Toothed headband',do:'Make a headband of claws and teeth',skill:{clothes:1},need:{claws:3,rawhide:1,sinew:1},have:{knife:1,needle:1},t:10,how:'whittle',say:'A strip of hide, with the points standing up.'},
  {k:'skullhat',n:'Skull headdress',do:'Make a skull into a headdress',skill:{clothes:2},need:{skulls:1,rawhide:1,sinew:2},have:{knife:1,needle:1},t:16,how:'whittle',say:'An animal’s face above your own, with its hide down your back.'},
  {k:'axe',n:'Stone axe',need:{stick:1,stone:1,fibre:2},have:{},t:5,how:'knap',say:'Gets three sticks off a tree at a time instead of one.'},
  {k:'fire',n:'Campfire',need:{stick:3,stone:3},have:{},t:4,how:'knap',put:1,say:'Sticks inside a ring of stones, which keeps some of the wind off. It isn’t lit.'},
  {k:'heap',n:'Small pile of firewood',need:{stick:1,twigs:1},have:{},t:2.5,how:'knap',put:1,say:'A little heap on the bare ground, with nothing round it. It isn’t lit.'},
  // makes: how many come of it. txt: what it says while you do it
  {k:'split',n:'Split logs',do:'Split a log for the fire',txt:'Splitting a log',makes:3,need:{log:1},have:{axe:1},t:5,how:'hit',say:'Short lengths, split down the middle. They catch sooner than a whole log.'},
  {k:'stick',n:'Sticks',do:'Split wood into sticks',txt:'Splitting it thin',makes:3,need:{split:1},have:{axe:1},t:4,how:'hit',say:'Split down and down again. Good enough to burn, or to spin in a notch.'},
  {k:'twigs',n:'Twigs',need:{stick:1},have:{},t:2,how:'whittle',say:'A stick, snapped up small.'},
  {k:'firesticks',n:'Fire sticks',tend:1,need:{stick:2},have:{stone:1},t:12,how:'whittle',say:'A flat piece with a notch, and a straight one to spin in it. You can use them again and again.'},
  // the cord wears out long before the wood does, but that is left out. tend: between the first idea about fire and the second
  {k:'bowdrill',n:'Bow drill',do:'Make a bow drill',tend:1.5,need:{stick:3,stone:1,sinew:2},have:{knife:1},t:16,how:'whittle',say:'A bent stick with a cord that spins the drill, and a stone to press it down with. Far quicker than your palms.'},
  {k:'bowdrill',n:'Bow drill',do:'Make a bow drill',without:'sinew',tend:1.5,need:{stick:3,stone:1,fibre:3},have:{knife:1},t:20,how:'whittle',say:'A bent stick with a cord that spins the drill, and a stone to press it down with. Far quicker than your palms.'},
  // Inner bark: under the rough outside of a tree lies a layer of long fibres. The oldest string known, 41 to 52 thousand years old and Neanderthal, is twisted out of a conifer's (Abri du Maras, Hardy et al 2020). That the trees here have as much of it is a guess
  // Half the weight of the strip is fibre, and it is slow work: ferns and low plants give it far quicker
  {k:'fibre',n:'Fibre out of bark',do:'Strip fibre out of the bark',txt:'Stripping the inner bark',need:{bark:1},have:{},t:6,how:'whittle',say:'The stringy layer on the inside of the bark, pulled off in ribbons.'},
  {k:'tinder',n:'Tinder',tend:1,need:{fibre:4},have:{},t:7,dry:1,how:'whittle',say:'Dry fibre, teased out fine enough to catch from one tiny ember. Can’t be made in the rain.'},
  {k:'rope',n:'Rope',need:{fibre:8},have:{},t:12,how:'whittle',say:'Plant fibre, twisted and doubled back on itself until it holds your weight.'},
  {k:'bowl',n:'Bark bowl',need:{bark:2,fibre:1},have:{},t:9,how:'whittle',say:'Bark, folded up at the corners and tied. It holds water.'},
  {k:'hidepack',n:'Hide pack',need:{rawhide:2,fibre:4},have:{knife:1},t:12,how:'whittle',say:'Hides laced into a bag with straps for both shoulders. You can carry more, and it drags on you less.'},
  {k:'dagger',n:'Bone dagger',need:{bone:1,sinew:1},have:{knife:1,stone:1},t:8,how:'whittle',say:'A long bone ground to a point, with a grip of sinew. It goes through thick hide, if you dare get that close.'},
  {k:'toothclub',n:'Toothed club',do:'Make a club edged with teeth',need:{core:1,claws:4,sinew:2},have:{knife:1},t:12,how:'whittle',say:'Heartwood, with a row of claws and teeth bound down each side.'},
  {k:'toothclub',n:'Toothed club',do:'Make a club edged with teeth',without:'core',need:{split:1,claws:4,sinew:2},have:{knife:1},t:14,how:'whittle',say:'A split log cut down to a club, with a row of claws and teeth bound down each side.'},
  {k:'bolas',n:'Throwing cords',do:'Tie stones to cords for throwing',need:{stone:3,sinew:3},have:{knife:1},t:8,how:'whittle',say:'Three stones on strands of sinew, tied at the middle. They wrap round an animal’s legs.'},
  {k:'whistle',n:'Bone whistle',need:{bone:1},have:{knife:1},t:8,how:'whittle',say:'A hollow bone with a notch cut in it. Your friends hear it a long way off, and so does everything else.'},
  {k:'flute',n:'Bone flute',need:{bone:1},have:{knife:1},t:16,how:'whittle',say:'A long hollow bone with five holes, to play by the fire.'},
  {k:'sling',n:'Sling',need:{rawhide:1,fibre:2},have:{knife:1},t:7,how:'whittle',say:'A hide cup on two cords. A stone let go from it flies much faster than one from your hand.'},
  {k:'waterskin',n:'Water skin',need:{rawhide:1,fibre:3},have:{knife:1},t:9,how:'whittle',say:'A hide sewn up into a bag, with a neck to tie. It holds three bowls of water and doesn’t spill.'},
  {k:'mask',n:'Bark mask',need:{bark:2,bone:1,fibre:3},have:{knife:1},t:14,how:'whittle',say:'A face of bark, with teeth of splintered bone and a crest of fern.'},
  {k:'drum',n:'Drum',skill:{clothes:1},need:{log:1,rawhide:1,fibre:3},have:{axe:1,knife:1},t:16,how:'whittle',say:'A log, hollowed out, with dried hide pulled tight over the end.'},
  {k:'kindling',n:'Kindling',tend:1,need:{stick:1},have:{knife:1},t:6,how:'whittle',say:'A stick shaved into thin curls.'},
  {k:'basket',n:'Food basket',need:{stick:2,fibre:5},have:{},t:5,how:'whittle',put:1,say:'Woven, for storing food at camp. In the shade it keeps longer, and it isn’t on you, smelling.'},
  {k:'stash',n:'Stash',do:'Lay sticks out for a stash',need:{stick:6},have:{},t:5,how:'knap',put:1,say:'A frame of sticks to keep your things in and off the wet ground.'},
  {k:'stonepile',n:'Stone pile',do:'Set out a place for stones',need:{stone:3},have:{},t:2.5,how:'knap',put:1,say:'Your stones go here whenever you come by with some.'},
  {k:'logpile',n:'Log pile',do:'Set out a place for logs',need:{stick:4},have:{},t:4,how:'knap',put:1,say:'Poles to keep logs off the wet ground. Your logs go here whenever you come by with some.'},
  // meat: how many pieces of raw meat go on it, at the least
  {k:'strips',n:'Curing rack',do:'Put up a curing rack',need:{stick:3},have:{knife:1},t:5,how:'whittle',put:1,say:'For thin strips of meat, where the sun, the wind and the smoke get at them.'},
  // things for a home: see home.js
  {k:'seat',n:'Log seat',need:{log:1},have:{axe:1},t:5,how:'hit',put:1,say:'A short length of trunk, cut level.'},
  {k:'bench',n:'Bench',need:{split:2,stick:4,fibre:2},have:{axe:1},t:9,how:'hit',put:1,say:'Two rough boards on crossed legs, with room for two.'},
  {k:'chair',n:'Hide chair',need:{stick:6,rawhide:1,fibre:3},have:{},t:11,how:'whittle',put:1,say:'A frame of sticks with a hide slung in it.'},
  {k:'bonechair',n:'Bone chair',need:{bigbone:4,rawhide:1,fibre:3},have:{},t:11,how:'whittle',put:1,say:'Leg bones and ribs, with a hide slung between them.'},
  {k:'mat',n:'Woven mat',need:{fibre:8},have:{},t:9,how:'whittle',put:1,say:'Drier than the ground, and softer.'},
  {k:'rug',n:'Hide rug',need:{rawhide:1},have:{},t:2,how:'whittle',put:1,say:'A dried hide, spread on the floor.'},
  {k:'bigrug',n:'Thick hide rug',need:{bigrawhide:1},have:{},t:2,how:'whittle',put:1,say:'A dried hide from something big, spread on the floor.'},
  {k:'table',n:'Table',need:{split:3,stick:4,fibre:2},have:{axe:1},t:12,how:'hit',put:1,say:'Three rough boards on four legs. Work goes quicker beside it.'},
  {k:'bonetable',n:'Bone table',need:{bigbone:6,fibre:4},have:{},t:12,how:'whittle',put:1,say:'Flat bones laced together, on legs of long ones. Work goes quicker beside it.'},
  {k:'stonetable',n:'Stone table',need:{slab:1,stone:4},have:{},t:6,how:'knap',put:1,say:'A long flat stone on two piles of others. Work goes quicker beside it, and it is the place to clean a catch.'},
  {k:'rattle',n:'Rattle line',need:{bone:4,stick:2,fibre:3},have:{knife:1},t:9,how:'whittle',put:1,say:'Bones hung close together on a line. Anything that walks into it lets you know.'},
  {k:'lamp',n:'Fat lamp',need:{stone:1,fibre:1},have:{flint:1},t:10,how:'knap',put:1,say:'A stone hollowed out to hold fat, with a twist of fibre in it to burn.'},
  {k:'shelf',n:'Shelf',need:{split:2,stick:4,fibre:2},have:{axe:1},t:9,how:'hit',put:1,say:'Two rough boards on four sticks.'},
  // to sleep in. BEDS in home.js says which is which
  {k:'bed',n:'Fern bed',need:{fibre:5},have:{},t:6,how:'whittle',put:1,say:'Fern and soft leaves, heaped up as long as you are.'},
  {k:'hammock',n:'Hammock',need:{cord:4,log:2},have:{},t:14,how:'whittle',put:1,say:'A net of cord, slung between crossed poles. High and dry, but the cold gets under it.'},
  {k:'logbed',n:'Log bed',need:{log:2,split:4,fibre:5},have:{axe:1},t:16,how:'hit',put:1,say:'Boards on two logs, off the ground, with fern on top.'},
  {k:'bonebed',n:'Bone bed',need:{bigbone:6,rawhide:2,fibre:4},have:{},t:16,how:'whittle',put:1,say:'Two hides laced into a frame of big bones.'},
  // fishing. You have to have caught a few by hand or with a spear before any of it comes to mind
  {k:'cord',n:'Cord',do:'Twist some cord',need:{fibre:3},have:{},t:5,how:'whittle',say:'Thin, and stronger than it looks.'},
  {k:'cord',n:'Sinew cord',do:'Twist sinew into cord',without:'fibre',need:{sinew:2},have:{},t:5,how:'whittle',say:'Thin, and stronger than it looks.'},
  {k:'gorge',n:'Bone splinters',do:'Split the bone',skill:{fish:1},makes:3,need:{bone:1},have:{stone:1},t:4,how:'knap',say:'Sharp at both ends.'},
  {k:'line',n:'Fishing line',do:'Make a fishing line',skill:{fish:1},need:{cord:1,gorge:1},have:{},t:4,how:'whittle',say:'A splinter tied by its middle, to turn sideways when it is swallowed.'},
  {k:'leister',n:'Pronged spear',do:'Make a pronged spear',skill:{fish:1},need:{stick:1,gorge:3,cord:1},have:{},t:7,how:'whittle',say:'Three points instead of one.'},
  {k:'fishtrap',n:'Fish trap',do:'Weave a fish trap',skill:{fish:1},need:{stick:3,fibre:6},have:{},t:9,how:'whittle',say:'Easy to swim into, and hard to find the way out of.'},
  {k:'rod',n:'Fishing rod',do:'Make a fishing rod',skill:{fish:2},need:{stick:1,line:1},have:{},t:6,how:'whittle',say:'Reaches out to deeper water.'},
  {k:'net',n:'Hand net',do:'Knot a hand net',skill:{fish:2},need:{cord:4,stick:1},have:{},t:16,how:'whittle',say:'Hung on a bent stick.'},
  {k:'noose',n:'Loop on a stick',do:'Tie a loop to a stick',skill:{fish:1},need:{stick:1,cord:1},have:{},t:5,how:'whittle',say:'For something big that is lying still.'},
  {k:'lure',n:'Carved lure',do:'Carve a lure',skill:{fish:2},need:{bone:1,gorge:1},have:{knife:1},t:8,how:'whittle',say:'From a little way off it could be a small fish.'},
  {k:'gillnet',n:'Standing net',do:'Knot a standing net',skill:{fish:2},need:{cord:5,stone:3},have:{},t:18,how:'whittle',say:'Bark floats along the top, and stones along the foot.'},
  // boats. What each is like on the water is in boats.js, and he only thinks of one where there is water by. The dugout isn't here: it starts from a tree you have felled
  {k:'raft',n:'Log raft',do:'Lash the logs into a raft',need:{log:4,stick:3,fibre:10},have:{},t:20,how:'mud',put:1,say:'Four logs, tied at every crossing. It isn’t going anywhere fast.'},
  {k:'float',n:'Stem float',do:'Tie the stems into a float',need:{fibre:14},have:{},t:14,how:'mud',put:1,say:'Tight bundles, turned up at the ends. It’ll drink up water in the end.'},
  // a sled is pulled over land, but everything else about it is in boats.js
  {k:'sled',n:'Sled',do:'Lash a sled together',need:{bigbone:2,stick:6,rawhide:1,fibre:2},have:{knife:1},t:16,how:'whittle',put:1,say:'Two big bones for runners, sticks across them, and a strap of hide to pull it by. It takes what is too heavy to carry.'},
  {k:'coracle',n:'Wicker boat',do:'Weave a wicker boat',need:{stick:8,fibre:8,bigrawhide:1},have:{knife:1},t:26,how:'mud',put:1,say:'A big basket with a hide stretched over it. The seams want something rubbed into them.'},
  {k:'coracle',n:'Wicker boat',do:'Weave a wicker boat',without:'bigrawhide',need:{stick:8,fibre:8,rawhide:3},have:{knife:1},t:28,how:'mud',put:1,say:'A big basket with hides sewn over it. The seams want something rubbed into them.'},
  {k:'paddle',n:'Paddle',do:'Carve a paddle',need:{split:1},have:{knife:1},t:6,how:'whittle',say:'Flat at one end. Better than your hands.'},
  {k:'paddle',n:'Paddle',do:'Tie a paddle together',without:'split',need:{stick:1,bark:1,fibre:2},have:{},t:4,how:'whittle',say:'Stiff bark on a stick. Better than your hands.'},
  {k:'castnet',n:'Throwing net',do:'Knot a throwing net',skill:{fish:2},need:{cord:6,stone:5},have:{},t:20,how:'whittle',say:'Round, with stones tied about the edge.'},
  {k:'harpoon',n:'Harpoon',do:'Make a harpoon',skill:{fish:3},need:{stick:1,tusk:2,cord:4},have:{knife:1},t:18,how:'whittle',say:'A barbed tusk on a long line. For the big ones.'},
  // Better gear, a part at a time. up: which part, to: which step it gets to, for: what you need to have one of. fits() in fishing.js says which is next, and he sees to these himself at camp. Hooks come first, best first
  ...[['hook',3,'Carve a tusk hook',3,{tusk:1},{knife:1},9],['hook',2,'Carve a barbed hook',2,{bone:2},{knife:1},8],['hook',1,'Tie the bone hook on',1,{hook:1},{},3],['hook',1,'Carve a bone hook',2,{bone:1},{knife:1},8],['hook',0,'Tie a new splinter on',1,{gorge:1},{},3],
    ['float',1,'Tie on a bark float',1,{bark:1,fibre:1},{},4],['weight',1,'Tie on a weight',1,{stone:1,fibre:1},{},4],['cord',1,'Plait the line double',2,{cord:2},{},8],['rod',1,'Bind the rod with cord',2,{cord:1},{},6],
    ['prong',1,'Cut barbed prongs',2,{gorge:1},{knife:1},6],['trap',1,'Weave a tighter trap',2,{stick:1,fibre:4},{},8],['net',1,'Knot a finer net',2,{cord:2},{},10],
    ['float',2,'Carve a better float',2,{stick:1,resin:1},{knife:1},7],['weight',2,'Bake a clay weight',2,{grey:1},{},9],['cord',2,'Wax the line',3,{tallow:1,resin:1},{},7],['rod',2,'Fit a springier rod',3,{stick:2,cord:1},{knife:1},9],
    ['prong',2,'Tie on more prongs',3,{gorge:2,cord:1},{},7],['trap',2,'Bind the trap tighter',3,{stick:2,cord:2},{},8],['net',2,'Widen the net',3,{stick:1,cord:3},{},12],['buoy',1,'Tie bark floats to the line',3,{bark:3,cord:1},{},8],['buoy',2,'Blow up a hide for a float',3,{rawhide:1,cord:1,resin:1},{},12]]
    .map(([up,to,n,fish,need,have,t])=>({k:up+to,n,do:n,txt:'Mending your gear',up,to,for:{hook:['line','rod'],float:['line','rod'],weight:['line','rod'],cord:['line','rod'],rod:['rod'],net:['net'],trap:['fishtrap'],prong:['leister'],buoy:['harpoon']}[up],skill:{fish},need,have,t,how:'whittle',...(need.grey?{fire:1}:{})})),
  // skill is empty as it can come from fishing or from hunting: fit() in fishing.js says when
  {k:'barb1',n:'Cut a barbed point',do:'Cut a barbed point',txt:'Mending your gear',up:'barb',to:1,for:['bonespear','tuskspear'],skill:{},need:{fibre:1},have:{knife:1},t:7,how:'whittle'},
  // traps: see traps.js
  {k:'snare',n:'Snare',do:'Tie a loop across the path',need:{cord:1,stick:1},have:{},t:6,how:'whittle',put:1,say:'A loop of cord held open on a stick, at the height of a small animal’s head.'},
  {k:'rawpot',n:'Clay pot',do:'Shape a pot out of clay',need:{clay:3},have:{},t:12,how:'mud',say:'Soft and damp. It won’t hold water like this.'},
  {k:'bellows',n:'Bellows',do:'Sew a hide into a bag that blows',skill:{clay:2},need:{rawhide:1,stick:2,fibre:3},have:{knife:1},t:18,how:'whittle',say:'Press it, and it breathes.'},
  {k:'copperspear',n:'Copper-tipped spear',do:'Beat copper to a point and bind it on',fire:1,need:{copper:1,stick:1,fibre:2},have:{stone:1},t:18,how:'knap',say:'It bends before it breaks.'},
  {k:'copperblade',n:'Copper blade',do:'Beat copper into a blade for your knife',fire:1,need:{copper:1,fibre:1},have:{stone:1,knife:1},t:16,how:'knap',say:'It takes an edge, and can be given it again.'},
  {k:'copperhead',n:'Copper axe head',do:'Beat copper into a head for your axe',fire:1,need:{copper:2,fibre:1},have:{stone:1,axe:1},t:22,how:'knap',say:'Thinner than the stone was, and it goes in deeper.'},
  {k:'snare1',n:'Spring snare',do:'Tie a loop to a bent sapling',skill:{trap:2},need:{cord:2,stick:3},have:{knife:1},t:10,how:'whittle',put:1,say:'A sapling bent down and held by a notch. When it is let go, whatever is in the loop leaves the ground.'},
  {k:'deadfall2',n:'Swinging log',do:'Hang a spiked log over the path',skill:{trap:2},need:{log:1,stick:8,rope:1},have:{axe:1,knife:1},t:20,how:'whittle',put:1,say:'A log set with points, hauled back on a rope, and a cord across the path at the height of a knee. Keep clear of it.'},
  {k:'deadfall0',n:'Log deadfall',do:'Prop the log up on sticks',w:'log',skill:{trap:1},need:{log:1,stick:3},have:{knife:1},t:9,how:'whittle',put:1,say:'A log held up by three notched sticks.'},
  {k:'deadfall1',n:'Stone deadfall',do:'Prop the flat stone up on sticks',w:'slab',skill:{trap:1},need:{slab:1,stick:3},have:{knife:1},t:9,how:'whittle',put:1,say:'A flat stone held up by three notched sticks.'},
  {k:'pit',n:'Pit',do:'Dig a hole',w:'stick',need:{},have:{stick:1},t:1,how:'dig',put:1,say:'A stick, a lot of earth, and a long time.'},
  {k:'pitstore',n:'Storage pit',do:'Dig a big storage pit',w:'stick',need:{},have:{stick:1},skill:{keep:2},t:1,how:'dig',put:1,say:'Wide and deep, to keep all your food and everything else in. It takes a lot of digging.'},
  {k:'trench',n:'Trench',do:'Dig a trench',w:'stick',need:{},have:{stick:1},t:1,how:'dig',put:1,say:'Narrow, and as long as you care to make it.'},
  // paints. art: how good an artist you must be. fire: only beside a lit fire
  {k:'green',n:'Leaf green',art:1,need:{fibre:3},have:{stone:1},t:4,how:'knap',say:'Leaves, pounded to a wet mush.'},
  {k:'orange',n:'Burnt orange',art:2,fire:1,need:{yellow:1},have:{},t:6,how:'whittle',say:'Yellow clay turns red as it bakes. Take it out halfway.'},
  {k:'bone_black',n:'Bone black',art:2,fire:1,need:{bone:1},have:{stone:1},t:6,how:'knap',say:'Bone burnt through and ground up. Far blacker than charcoal.'},
  {k:'crimson',n:'Beetle red',art:3,need:{beetle:3},have:{stone:1},t:4,how:'knap',say:'Beetles, crushed.'},
  {k:'plum',n:'Seed purple',art:3,need:{seed:3},have:{stone:1},t:4,how:'knap',say:'The flesh of the seeds, squeezed out.'}];

// Things that count as one sort when something is made of them: any claw or tooth will do for a necklace
export const GROUPS={clay:k=>['grey','red','yellow','white'].includes(k),claws:k=>/^(claw_|sharktooth$|curvedtooth$)/.test(k),plates:k=>k.startsWith('plate_'),beads:k=>/^(snailshell|clamshell|wingcase|pearl|darkpearl|skybead)$/.test(k),skulls:k=>k.startsWith('skull_')&&KILOS[k]>=.1&&KILOS[k]<=3};
// how many there are of each sort in a bag, put in with the rest
export function grouped(A){const G={};for(const k in A)if(A[k]>0)for(const g in GROUPS)if(GROUPS[g](k))G[g]=(G[g]||0)+A[k];return Object.assign(A,G)}
// which of them get used: those there are most of first
export const picks=(A,g,n)=>{const L=[];for(const[k,m]of Object.entries(A).filter(([k,m])=>m>0&&GROUPS[g](k)).sort((a,b)=>b[1]-a[1])){if(n<=0)break;const a=Math.min(n,m);L.push([k,a]);n-=a}return L};

/* ---------------- colours ---------------- */
// Every colour is shown from the start, with where to get it. art: the artist level that teaches you to make it, 0 if you can use it as you find it.
// Clay, charcoal, blood, burnt bone and baked yellow ochre are all known from real rock art or old pigments. Leaf green would soon fade.
// Guesses: that some beetle of the time gave a red (the insects people use for it today came much later), and that the flesh of some conifer seeds gave a purple, as a few do now
export const PAINTS={
  charcoal:{n:'Charcoal',col:'#2e2824',art:0,where:'Any lit campfire, or a smouldering tree.'},
  red:{n:'Red clay',col:'#8f2f1a',art:0,where:'Riverbanks away from the sea. Each stretch has its own colour, so follow the water.'},
  yellow:{n:'Yellow clay',col:'#c08a2c',art:0,where:'Riverbanks away from the sea, on different stretches from the red.'},
  grey:{n:'Grey clay',col:'#7d7a72',art:0,where:'The muddy edge of almost any fresh water.'},
  white:{n:'White clay',col:'#ece4d2',art:0,where:'Riverbanks and pools close to the sea.'},
  blood:{n:'Blood',col:'#5a1712',art:0,where:'A fresh carcass. Soak it up with plant fibre.'},
  green:{n:'Leaf green',col:'#5f7031',art:1,where:'Pound plant fibre with a stone.'},
  orange:{n:'Burnt orange',col:'#b8561f',art:2,where:'Bake yellow clay at a fire.'},
  bone_black:{n:'Bone black',col:'#0d0b0c',art:2,where:'Burn a bone at a fire. Bone yards are full of them.'},
  crimson:{n:'Beetle red',col:'#a3162c',art:3,where:'Crush the dark beetles you find under logs.'},
  plum:{n:'Seed purple',col:'#5b2a4d',art:3,where:'Squeeze the fleshy seeds that drop in thick woodland.'}};
// how much painting is in one lump, counted in thousandths of a painting's width, finger-wide, and how fast each tool goes through it
export const LUMP=6000,DAB={finger:1,palm:2.2,stick:.5,point:.25,hand:500,print:250,thumb:0};

// Paint on your own skin. For show only, and your friends see it. use: how much of a lump it takes. lasts: seconds in the dry. wash, rain: how much faster it goes in the water, as a share a second, and in heavy rain. marks: how many patterns there are, and he goes on to the next one each time
export const DYED={use:1500,lasts:1500,wash:.04,rain:5,marks:3};
export const dye=s=>{const m=typeof s==='string'&&/^([a-z_]+)([0-9])$/.exec(s);return m&&Object.hasOwn(PAINTS,m[1])&&+m[2]<DYED.marks?{c:m[1],p:+m[2]}:null};
// A whistle carries further than a shout. Small animals run from it, less each time they've heard it. far: how far off they still mind, in metres. shy: how long the biggest of them is. ear: how far off the rest look up, in 22 metres
// A dagger in something that has hold of you. held: how much harder it goes in
export const DAGGER={held:1.7};
// Three stones on cords, thrown to tangle legs. legs: the heaviest it holds fast, and the heaviest that so much as stumbles, in kilos. secs: how long each of those is held. hard: how hard the stones hit, beside one thrown by hand. fast, drop: its flight beside a stone's. wide: how much wider it catches than a stone does, in metres
export const BOLAS={legs:[30,320],secs:[15,3.5],hard:.07,fast:.8,slow:1.1,wide:.22};
export const tangled=(kg,luck=.5)=>{const[a,b]=BOLAS.legs,[s,t]=BOLAS.secs;if(!(kg>0)||kg>b)return 0;const k=kg<=a?0:Math.log(kg/a)/Math.log(b/a);return(s+(t-s)*k)*(.75+.5*luck)};
// An earth oven: meat shut in under the ash with hot stones. stones: how many, hot: how hot they must be. most: pieces. secs: until it is done. It never burns and nothing smells it
export const OVEN={stones:3,hot:.6,from:3,most:12,secs:110};
export const WHISTLE={far:38,shy:2.2,k:.8,times:4,ear:4,slow:.9};

/* ---------------- skills ---------------- */
// Skills grow by doing the thing, on the curve from Tibia, as Vin asked: the first level takes A of practice and each one after a tenth more. None has a top, so you never stop getting better, only slower at it.
// learn: what you notice at that level. Those levels are also where new ideas come, so a recipe that asks for fish:2 asks for the second of them. Add others here as they come
// What is saved is the practice, not the level. A and the levels were picked so that what somebody had already learnt before there was a curve is still learnt
export const SKILLS={
  boat:{n:'Boats',A:8,learn:{1:'You’ve started to feel how a thing sits in the water. A whole trunk, hollowed out, would run straight.',5:'You lean with it now, and it lies steadier under you.',15:'You hardly think about the paddle any more.'}},
  throw:{n:'Throwing',A:6,learn:{2:'Your arm has begun to know the weight of it.',6:'It goes where you look, more often than not.',15:'You can pick out the small ones now.'}},
  dive:{n:'Diver',A:9,learn:{1:'You kept calm down there, and your breath lasted longer.',5:'Your ears don’t trouble you the way they did.',15:'You go down as easily as you walk.'}},
  fish:{n:'Fishing',A:5.8,learn:{1:'You’ve started to see how fish think. There must be easier ways than this.',4:'You know where they lie, and when to wait.',9:'You feel them on the line before they know it themselves.'}},
  clothes:{n:'Clothing',A:3.7,learn:{2:'You’ve handled enough hide to see how it could lie in layers.',6:'You waste less of a hide, and it dries flat.',12:'What you tie together stays together.'}},
  build:{n:'Builder',A:0.84,learn:{4:'You can see now how sticks could carry a floor, and how to leave a way in.',12:'Your joints are tighter. What you put up stands more. You’ve started to notice which stones would sit well on each other.',20:'People could live in what you build.'}},
  stalk:{n:'Stalker',A:26,learn:{3:'Your feet have started to find the quiet places by themselves.',9:'You keep lower now, and it doesn’t slow you down as much.',17:'You can move through a wood like something that lives there.'}},
  grow:{n:'Plant growing',A:2.1,learn:{4:'You’ve started to notice where things come up, and where they don’t.',11:'Things come up best where something has died. You could help that along.',19:'You know which seeds are worth stooping for.'}},
  fire:{n:'Fire keeper',A:4.2,learn:{2:'You’ve been round fire long enough to think you could make it yourself. It’ll be hard work.',7:'You can feel when an ember is about to catch, and you have ideas about how to make a stick burn for longer.',12:'Damp doesn’t beat you as often now.'}},
  jump:{n:'Jumper',A:12,learn:{3:'You land softer than you did.',10:'Logs hardly slow you down now.',25:'You look at a gap and know.'}},
  climb:{n:'Climber',A:8,learn:{2:'Your fingers find the cracks by themselves.',5:'You’ve started to see a way up most things.',15:'You trust your feet on rock you’d once have walked away from.'}},
  strong:{n:'Strength',A:50,learn:{5:'Your arms don’t shake the way they did.',20:'You lift things without thinking about it now.'}},
  fit:{n:'Fitness',A:50,learn:{5:'You get your breath back sooner than you did.',20:'You could keep this pace up all day.'}},
  mend:{n:'Healer',A:12,learn:{1:'You keep looking from the sticks to your leg.',5:'Your knots hold.',6:'You know now where you would cut, if you had to.'}},
  keep:{n:'Food keeping',A:0.86,learn:{4:'What you put by doesn’t all last, and you’ve started to see why. It might do better up off the ground, or dried in the sun.',11:'You cut your strips thinner now, and they dry sooner. And you’ve noticed that what lies deepest keeps the longest. A really big pit would hold the lot.',16:'It’s always cool at the bottom of that pit. If you dug on down under the roof, you’d have a cellar you could stand up in.'}},
  trap:{n:'Trapper',A:0.86,learn:{4:'You’ve started to see how little it takes to hold a heavy thing up.',11:'Your loops hang where heads go.',19:'You look at a bit of ground and know what walks there.'}},
  music:{n:'Music',A:5.7,learn:{2:'Your hands have stopped arguing with each other.',6:'You can hear where the beat is going before it gets there.',12:'People’s feet move when you play.'}},
  dance:{n:'Dancing',A:5.7,learn:{2:'You’ve stopped watching your feet.',6:'You know what your body will do next, and so do the people round you.',12:'When you dance, it’s hard to look anywhere else.'}},
  art:{n:'Artist',A:500,learn:{4:'You’ve worked out how to make green from leaves.',10:'You’ve worked out how to make orange and a deep black, with fire.',16:'You’ve worked out how to make paint from beetles and seeds.'}},
  fight:{n:'Fighting',A:6,learn:{3:'You’ve stopped shutting your eyes as you strike.',10:'You put your whole weight behind it now.',25:'You see the place to hit before you’ve lifted your arm.'}},
  craft:{n:'Toolmaking',A:3,learn:{3:'The stone has begun to break where you mean it to.',10:'Your hands get on with it while you look about.',25:'What you make holds when it has to.'}},
  clay:{n:'Pottery',A:1.5,learn:{1:'You’ve seen what fire does to clay. It might do for more than pots.',4:'The fire wants air. You could feed it some.',12:'You can tell by the sound of a pot whether it will last.'}},
  knife:{n:'Knife work',A:3,learn:{3:'You’ve started to feel where a joint comes apart.',10:'The blade finds its own way now.'}},
  wood:{n:'Woodcutting',A:3,learn:{3:'You let the axe do the work.',10:'You can tell from the sound when a trunk is about to go.'}},
  dig:{n:'Digging',A:3,learn:{3:'You lift with your legs now.',10:'You can tell soft ground by the look of it.'}},
  cook:{n:'Cooking',A:4,learn:{3:'You can smell when it’s done.',10:'You don’t lose much to the fire any more.'}},
  swim:{n:'Swimming',A:5,learn:{3:'You’ve stopped fighting the water.',10:'You slip through it now.'}}};
// skilled() is the level with its fraction, which is what everything that gets better bit by bit goes by
// Somebody who starts out worse than most (who.js) has practice below 0 to make up first
export const skilled=(k,done=0)=>Math.log(Math.max(.4,1+(done||0)*.1/SKILLS[k].A))/Math.log(1.1);
export const level=(k,done=0)=>Math.floor(skilled(k,done)+1e-9);
// how much practice it takes to be at a level
export const practiceFor=(k,l)=>SKILLS[k].A*(1.1**l-1)/.1;
const marks=Object.fromEntries(Object.entries(SKILLS).map(([k,S])=>[k,Object.keys(S.learn).map(Number).sort((a,b)=>a-b)]));
// how many of its ideas have come to you, for what you can and can't do yet
export const learnt=(k,done=0)=>{const l=level(k,done);return marks[k].filter(m=>m<=l).length};
// the same with everything in between, for how well you do it: 1 at the first idea, 2 at the second, and on past the last without end
export const mastery=(k,done=0)=>{const l=skilled(k,done)+1e-9,L=marks[k],i=L.findIndex(m=>m>l),a=i>0?L[i-1]:0;return i<0?L.length+(l-L.at(-1))/L.at(-1):i+(l-a)/(L[i]-a)};
// Three rules for what a level is worth, for every skill that has no better one of its own. In Tibia everyone begins at 10 and harm goes up in a straight line with skill, so ten levels are worth as much again as you began with: that is able(), for throwing
// deft: how much faster a job goes, and how much harder a blow lands. Twice as much at 25
export const able=l=>1+l/10,deft=l=>1+l/25,brawn=strong=>1+strong/50;
// What your hands learn from what they are doing, whatever it is for: by the movement, from deeds.js. Ten seconds of it is one of practice, and the better you are, the less time it takes
export const HANDS={mould:'clay',knap:'craft',whittle:'craft',twist:'craft',weave:'craft',grind:'craft',pound:'craft',tie:'craft',chop:'wood',hew:'wood',hollow:'wood',cut:'knife',peel:'knife',scrape:'knife',sew:'clothes',dig:'dig',delve:'dig',scoop:'dig',pry:'dig'},HANDSECS=10;
// metal in the handle: quicker at what that tool does, and a harder blow
export const COPPER={knife:'copperblade',axe:'copperhead',quick:1.35,hit:1.25},edged=(k,bag)=>COPPER[k]&&bag[COPPER[k]]>0?COPPER[k]:'';
// A throw. speed: metres a second for a beginner, far: metres. Speed and reach go up with the root of able(), as harm does with the square of speed. soft: how much of its power it lands with at first, which for a spear is what a stab does. stray: how far off it goes for each metre
export const THROW={speed:13,far:9,soft:.4,stray:.14},throwing=l=>({speed:THROW.speed*Math.sqrt(able(l)),far:THROW.far*Math.sqrt(able(l)),harm:THROW.soft*able(l),stray:THROW.stray/able(l)});
// A lighter spear leaves the same arm faster, and so goes further, but hits no harder for it: what your arm puts into it is the same. kg: the weight THROW.speed is for. A spear thrower does put more in: fast is how much quicker the spear goes, and harm goes with the square of that, as it does with skill
export const HURL={kg:1.2,thrower:1.4,least:.75,most:1.3};
export const hurled=(k,hooked)=>{const light=Math.min(HURL.most,Math.max(HURL.least,Math.sqrt(HURL.kg/(KILOS[k]||HURL.kg)))),q=hooked?HURL.thrower:1;return{fast:light*q,far:light*q,harm:q*q}};
// for chances: 0 for a beginner, half way at level 25, and never quite 1
export const knack=l=>l/(l+25);
// What your body can do, in metres, going by your jumping level: how high a thing you clear at a run, how wide a gap, and how far you can drop before it hurts, may sprain an ankle, may break a leg, surely breaks one, or kills. All guesses
// bone: how strong your bones are, 1 for most people. It moves the heights where a leg breaks. You choose it when you start: see who.js
export const spring=(l,bone=1)=>({hop:.35*(1+l/25),gap:1.6*(1+l/25),safe:2.2*(1+l/60),sprain:2.6*(1+l/60),leg:6*(1+l/60)*bone,sure:11*(1+l/80)*bone,dead:16*(1+l/200)});
// Climbing. need: how hard the next handhold is. steep: metres up for each metre along. hold: 0 for smooth rock, 1 for cracks everywhere. bare trunks are like smooth rock, branches like a ladder, and a loop of rope does most of the work on a bare one
export const HANDHOLD=.7;
export const rockNeed=(steep,hold)=>.5*Math.min(1,Math.max(0,(steep-1.7)/4))+.5*(1-hold);
// up is how many metres you are off the ground: branches get thin, and somebody new to it is soon out of their depth
export const trunkNeed=(bare,loop,up=0,l=0)=>bare?loop?.14:.45:Math.min(.9,.09+Math.max(0,up-2)*.12/(1+l/6));
export const slips=(need,l,tired,wet)=>Math.min(.9,.5*(need+.22*wet+.35*tired)**1.5*(1-knack(l))**2);
export const catches=(l,tired)=>(.55+.35*knack(l))*(1-.5*tired);
// how high the first branches start, as a share of the tree, and the tallest bare trunk you'd try without a rope, in metres. ROPE_AT is the climbing level at which a rope and a trunk give you the idea
// Felling a tree with a stone axe, in seconds: a start, and then by how much wood there is to get through. a: how strong you are. snag: dead wood goes faster. chip: seconds of chopping at a time. loud, crash: how far off the blows and the fall are heard
export const FELL={base:15,wood:1900,snag:.5,chip:6,loud:3,crash:9,harm:.55},fellSecs=(h,k,a)=>(FELL.base+FELL.wood*(h*22*.03)**2)*(k==='snag'?FELL.snag:1)/(1+a/25);
export const LIMBS={conifer:.34,araucaria:.55,ginkgo:.5,snag:.3},shin=l=>1.8*(1+l/20),ROPE_AT=5;
// what a treetop has on it. Seed-bearing conifers and ginkgo kin are known from the Late Triassic. That these seeds were good to eat is a guess. The names go with the food plants
export const TREETOP={conifer:'seed',ginkgo:'yellowseed',araucaria:'nut'};
// A sprained ankle: seconds until it stops hurting, how fast you limp, and how much slower it mends while you walk on it. rough: the chance that a hard bite or knock gives you one, for each whole life's worth of harm. All guesses
export const SPRAIN={secs:1.2*288,pace:.8,walking:.7,rough:.6};
/* ---------------- your body ---------------- */
// Weight is flesh: 1 is ordinary, 0 is skin and bone, 2 is stout, and most is as far as it goes. It moves by what you eat against what you burn, over days. The game never says any of this. All the numbers here are guesses.
// per: bellyfuls of food in one step of flesh. day: the most of a bellyful your body can lay down in a day. spare: how much more than a full belly it keeps hold of; the rest is wasted
// lean: with less than this in your belly you live partly off yourself, and with none, wholly. run: the share of what running burns that comes straight off you. fed: with more than the first in your belly you fill out a little, at most by the second as a share of what you burn
export const FLESH={most:2.5,per:4,day:.5,spare:1,lean:.5,run:.12,fed:[.6,.3]};
const over=w=>Math.max(0,w-1),thin=w=>Math.max(0,1-w);
// one moment of it. w: flesh, extra: food past a full belly still to be laid down, used: how much of a bellyful you burnt just now. Gives [flesh, extra]
export function fleshStep(w,extra,belly,used,dt,run){const e=Math.min(extra,FLESH.day*dt/DAY),off=used*(Math.max(0,1-belly/FLESH.lean)+(run?FLESH.run:0))*Math.min(1.5,w)-used*FLESH.fed[1]*Math.max(0,(belly-FLESH.fed[0])/(1-FLESH.fed[0]))*Math.max(0,1.2-w);
  return[Math.min(FLESH.most,Math.max(0,w+(e-off)/FLESH.per)),extra-e]}
// tough: how much harm you can take. wane: how fast you starve once your belly is empty
export const tough=w=>1+.25*over(w)-.2*thin(w),wane=w=>(1+.8*thin(w))/(1+1.5*over(w));
// padded: how much longer you take to get cold. stifled: how much faster work wears you out in the heat, heat being 0 to 1. Fat keeps warmth in, which is good at night and bad at noon
export const padded=w=>1+.5*over(w)-.3*thin(w),stifled=(w,heat)=>1+.4*over(w)*heat;
// What you carry, in kilos each. Anything not named here is .15, a piece of food .8
// Bones big enough to build with come off animals built heavily enough. from: how long each kind of animal has to be, in metres, before a leg bone is about as long as your arm. Two then, and each: how many more for every metre beyond that. Guesses
export const BIGBONE={from:{sauro:3.5,saurq:4,rauiq:4,raui:4.2,thero:4.5,dicyno:2.4,phyto:5,aeto:3.5},each:1.2,most:10};
// Marrow: only in the bones of something not long dead. food: what one bone is worth to you, want: how hungry he is before he cracks one by himself
// A hide pack on your back: how much of the load you still feel, as it sits close and leaves your hands free
export const PACK={feels:.75};
// A stone from a sling: how much faster and harder than from the hand, the seconds until the next, and how much wider it goes
export const SLING={fast:1.6,hard:1.8,slow:1.6,wide:1.6};
// What goes in boiled water while it's hot makes soup (soup.js): how hot it has to be, what a bone in it is worth, and how hungry he is when he does it by himself
export const BROTH={hot:.6,food:.14,want:.75};
export const MARROW={food:.16,want:.6,secs:3};
export const bigBones=(plan,long)=>{const f=BIGBONE.from[plan];return!f||!(long>=f)?0:Math.min(BIGBONE.most,2+Math.floor((long-f)*BIGBONE.each))};
export const KILOS={earth:10,greenstone:.6,rawpot:1.6,pot:1.2,bellows:2,copper:.5,copperblade:.25,copperhead:1,copperspear:1.7,javelin:.8,thrower:.4,dagger:.15,toothclub:1.9,bolas:2.2,whistle:.03,flute:.08,hidepack:1.5,sling:.15,waterskin:.5,stick:.6,paddle:1.2,stone:1.1,flint:.4,fibre:.1,knife:.3,axe:1.4,spear:1.2,hardspear:1.2,heartspear:1.9,bonespear:1.3,tuskspear:1.6,bigspear:4.2,hide:3.5,bighide:8,rawhide:1.3,bigrawhide:3.6,cape:1.6,cloak:3.2,coat:13,sinew:.05,needle:.02,shirt:4,plated:19,leggings:2.6,shoes:.9,hood:1,toothband:.4,skullhat:1.6,clawneck:.3,beadneck:.2,bone:.8,bigbone:3.5,tusk:1.5,log:9,slab:24,split:3,core:5,rope:1.5,made:.9,torch:.7,red:.7,yellow:.7,grey:.7,white:.7,kindling:.4,twigs:.3,firesticks:.6,bowdrill:1.8,nut:.1,bowl:.2,cord:.1,gorge:.02,hook:.02,line:.15,rod:.8,net:.7,harpoon:2.4,castnet:2.6,gillnet:1.8,noose:.6,lure:.05,fishtrap:1.6,leister:1.3,mask:.5,drum:3.4,cup:.02,badcup:.02,beetle:.01,seed:.03,shoot:.03,redseed:.05,yellowseed:.04,soakseed:.04,charcoal:.1,blood:.2,green:.05,orange:.2,bone_black:.1,crimson:.05,plum:.05,tinder:.1,bark:.2,punk:.15,crust:.05,knob:.1,jelly:.1,resin:.15,gum:.15,tallow:.4,grease:.4,oil:.4,embers:.5};
// a piece of food by what it is: a bug, a seed, something in a shell, or meat, which loses water as it cooks and most of it as it dries
export const foodKg=p=>p.from===undefined?KILOS[p.k]??.15:isBug(p)?.03:isNut(p)?.1:isGuts(p)?.3:p.diet==='bug'?.15:p.s===2?.3:p.c?.65:.8;
/* What is in a tree comes from its own size, h being its height in the game's units, and everything cut from it is taken off that. thick: radius at the foot for its height. taper: how much of that is gone at the top. wet, dry: kilos in a cubic metre
   of a live one and a dead one. notch: how much wood the axe turns to chips, as a share of the radius. boughs: what the branches weigh beside the trunk. goes: how many it takes to strip them all. log: seconds for each log. bark: how far in the bark goes. snap: how often a branch comes down while he chops. hull: metres a trunk must be across for a boat */
export const TREE={thick:.03,taper:.72,wet:730,dry:480,notch:.8,boughs:.2,goes:16,log:4.5,bark:.2,snap:.12,hull:.28};
const girth=h=>h*22*TREE.thick,upTo=(h,x)=>{const t=TREE.taper,H=h*22;return Math.PI*girth(h)**2*H/(3*t)*(1-(1-t*Math.min(x,H)/H)**3)},heavy=k=>k?TREE.dry:TREE.wet;
export const trunkKg=(h,k)=>heavy(k)*upTo(h,h*22),boughKg=(h,k)=>+(trunkKg(h,k)*TREE.boughs*(k?.4:1)).toFixed(1);
export const logsIn=(h,k)=>Math.max(1,Math.floor((trunkKg(h,k)-heavy(k)*Math.PI*girth(h)**3*TREE.notch)/KILOS.log));
/* The trunk of a felled tree is one piece, as long and as thick as the tree was. o.u: metres used already from the thick end. o.n: logs left in it, which come off the thin end. span() is what lies there now, in metres and kilos.
   takeOff() is what is left of it, as {n,u}, once a piece so long is cut from the thick end, or null if it is too short, or too thin half way along that piece */
// what one log takes out of the trunk, with its share of what is lost in the cutting
const perLog=o=>trunkKg(o.h,o.k)/logsIn(o.h,o.k);
const thickAt=(o,x)=>2*girth(o.h)*(1-TREE.taper*x/(o.h*22));
export function span(o){const t=TREE.taper,H=o.h*22,from=o.u||0,left=(1-t*from/H)**3-3*t*o.n*perLog(o)/heavy(o.k)/(Math.PI*girth(o.h)**2*H),to=Math.max(from,H/t*(1-Math.cbrt(Math.max((1-t)**3,left))));return{from,to,long:to-from,thick:thickAt(o,from),thin:thickAt(o,to),kg:o.n*perLog(o)}}
export function takeOff(o,long,least=0){const s=span(o),u=s.from+long;if(long>s.long||thickAt(o,s.from+long/2)<least)return null;return{n:Math.floor(heavy(o.k)*(upTo(o.h,s.to)-upTo(o.h,u))/perLog(o)+1e-6),u,kg:heavy(o.k)*(upTo(o.h,u)-upTo(o.h,s.from))}}
// a loose trunk, or a length of one: metres long and r metres to the middle. cross: seconds to cut across one, from its thickness as in felling
export const barKg=(long,r)=>TREE.wet*Math.PI*r*r*long,cross=r=>5+FELL.wood/2*r*r;
// a piece so long off the thin end, and how many logs are left in the rest
export function takeTip(o,long){const s=span(o);if(long>s.long+.01)return null;const from=Math.max(s.from,s.to-long),kg=heavy(o.k)*(upTo(o.h,s.to)-upTo(o.h,from));return{n:from-s.from<.3?0:Math.floor((s.kg-kg)/perLog(o)+1e-6),kg,mid:(from+s.to)/2,long:s.to-from,r:Math.sqrt(kg/(TREE.wet*Math.PI*(s.to-from)))}}
// what he makes of a felled trunk that has to go home: all of it if he can drag that much, and otherwise the longest piece off the thin end that he can. The lengths are what one to four squares of a hut need, with the ends sticking out.
// The thick end of a big one is more than anybody can shift, so null: that has to be worked where it fell (Vin)
export const LENGTHS=[9.3,7.1,4.9,2.7];
export function sized(o,most){const s=span(o);if(s.kg<=most)return takeTip(o,s.long);return LENGTHS.filter(l=>l<s.long-.3).map(l=>takeTip(o,l)).find(q=>q.kg<=most)||null}
/* Heartwood: the dead middle of a trunk, inside a ring of living sapwood about as thick in a small tree as in a big one, so a thin tree has next to none and a fat one a lot. ring: how thick that is, in metres.
   For the trees of the time all of this is a guess, as no Triassic trunk was found that shows it. Conifers here are given what a pine of today has. Araucarias now have up to 15 cm of sapwood round a middle that is hardly darker and rots as fast (PROSEA), and ginkgo is soft right through, so neither has a core worth the work.
   long: metres of trunk opened up at a time, from the thick end, enough for a spear. kg: one length of it. lost: how much of the middle splits badly and is only firewood. secs, go: seconds for each go, and split logs it brings off */
export const HEART={ring:{conifer:.06,snag:.06},long:2.1,kg:KILOS.core,lost:.4,secs:4.5,go:3};
// what the next piece of a felled trunk o holds: n lengths of heartwood, everything else as split logs, and what is left of the trunk. null: too thin, too short, or not that kind of tree
export function coreIn(o,kind){const w=HEART.ring[kind],c=w&&takeOff(o,HEART.long);if(!c)return null;const r=Math.max(0,thickAt(o,(o.u||0)+HEART.long/2)/2-w),n=Math.floor(heavy(o.k)*Math.PI*r*r*HEART.long*(1-HEART.lost)/HEART.kg);return n>0?{n,split:Math.floor((c.kg-n*HEART.kg)/KILOS.split),left:{n:c.n,u:c.u}}:null}
// one go at stripping the branches: the kilos that come off, and what they are
// a trunk's bark: a strip for every log that is still whole. What is cut up takes its bark with it. r: strips left on it
export const barkOn=o=>o.k?0:Math.max(0,Math.min(o.r??o.n,o.n));
export const limbing=(o,b=o.b)=>{const kg=Math.min(b,Math.max(.9,boughKg(o.h,o.k)/TREE.goes+.05));return{kg,secs:1.2+kg/8,stick:Math.max(1,Math.round(kg*.7/KILOS.stick)),twigs:Math.round(kg*.3/KILOS.twigs)}};
// trees felled before their size counted held six logs at most: the same share of them is left
export const resize=o=>{if(o.dn&&o.b===undefined){o.n=o.n>0?Math.max(1,Math.min(logsIn(o.h,o.k),Math.round(o.n/Math.max(1,Math.min(6,Math.round(o.h*22*.55)))*logsIn(o.h,o.k)))):0;o.b=0}return o};
// food: the pieces, or how many
export const laden=(bag,food)=>{let k=typeof food==='number'?food*.8:food.reduce((s,p)=>s+foodKg(p),0);for(const q in bag)k+=(bag[q]||0)*(KILOS[q]??.15);return k};
// Strength and fitness have no top level. strain is the one sum behind it all: your weight and your load against your strength, 1 for an ordinary beginner with empty hands. Twice the weight at the same strength is twice the strain
// bones: how much harder all of that comes down on your legs in a fall
export const PERSON=60,total=(w,load)=>.7+.3*w+load/PERSON,strain=(w,load,strong)=>total(w,load)/(1+strong/50),bones=(w,load)=>Math.max(1,total(w,load));
// Fitness is how much breath you have in all, and the more you have the sooner it comes back. What the game keeps is the share of it that's left, so a bigger tank empties more slowly
export const tank=fit=>1+fit/50,
// how much faster running and jumping wear you out
  winded=(s,w,fit)=>s*(1+.25*over(w)+.15*thin(w))/tank(fit);
// how fast you run, against somebody ordinary with empty hands. Being weak for your weight slows you a good deal; being strong for it helps less and less, and so does being fit. The quickest hunters, at about 3.3 metres a second to your 2.8, stay ahead of all but the very best
// What you can hold up at all is where strain reaches LIFT: 120 kilos for a beginner, and about 200 (Vin) for somebody fit, at Strength 22. There is no other limit.
// burden: how far along the way there you are, 0 with nothing on you and 1 when you can only just stagger. Everything below comes from it: 20 kilos you hardly notice, 45 is a soldier's march, 80 across the camp is hard work
export const LIFT=3,burden=s=>Math.min(1.3,Math.max(0,(s-1)/(LIFT-1))),spareKg=(w,strong,feels=1)=>PERSON*(LIFT*(1+strong/50)-total(w,0))/feels,
  swift=(s,fit)=>s**(s>1?-.35:-.1)*(1-.82*Math.min(1,burden(s)**1.2))*(1+fit/50)**.05,
// the same at a walk, and how much of your breath comes back as you walk (Vin: the more you carry, the faster you get knackered). Below 0 it runs out, and you have to stop, or drag it
  tread=s=>Math.max(.12,1-.75*burden(s)**1.6),easeOf=s=>1-2.4*burden(s)**2;
// Dragging: how much of what lies behind you comes on you, on the flat: over bare ground, and on a sled. A slope adds as much as it rises, and takes off as much as it falls. of: what is worth a drag. least: kilos
// steady: how far along the way to LIFT he still gets back as much breath as he spends at a walk. What a sled holds goes by that, so by his strength
export const steadyKg=(w,strong,feels=1)=>PERSON*((1+.6*(LIFT-1))*(1+strong/50)-total(w,0))/feels;
export const DRAG={bare:.6,sled:.35,of:['log','split','slab','bigbone','stone'],least:20,/* what he has on him besides, as he pulls */kit:10},tugOf=(kg,mu,rise=0)=>Math.max(0,kg*(mu+Math.min(.7,Math.max(-.7,rise))));
// Climbing costs you all the time, and you get some of it back all the time, so somebody strong, light and practised enough can go on for as long as they like. need is how hard the handhold is
// BREATH: what comes back each second, of 1. grips: how much of the cost goes on when you're only hanging there, from smooth rock to cracks, on a bare trunk, and with a rope round it
export const BREATH=.03;
export const pull=(need,s,l)=>{const q=1-knack(l);return(.035+.07*need)*s**1.2*(.35+.65*q+.8*q**6)};
export const hang={rock:h=>.9-.7*h,bare:.85,loop:.1,limb:need=>Math.max(0,need-.09)*.9};
// A broken leg, in seconds spent on foot. A guess, and far quicker than a real one. Without a splint you can only drag yourself along. walking: how much slower it knits while you move. tied: how fast you hobble in a splint. bent: how long you go on feeling one that knit crooked
// alone and helped: how good a splint is when you tie it yourself, and when a friend does
// A bad leg in the water, which carries your weight. k: how fast it lets you go on land, deep: how far up you the water comes, 0 to 1. What it costs you shrinks with the depth, down to half of it with your feet still on the bottom, and to a quarter when you swim. Guesses
export const FLOAT={wading:.5,swimming:.25},buoyed=(k,deep=0,swim=false)=>1-(1-k)*(swim?FLOAT.swimming:1-(1-FLOAT.wading)*Math.min(1,Math.max(0,deep)));
export const BREAK={secs:6*288,walking:.6,tied:.65,bent:20*288,crooked:.6,learn:60,stick:2,fibre:2,alone:.4,helped:.9};
// what is still missing, as [thing, how many more], or null if it can be made
export function lacking(r,bag){const L=[];for(const k in r.need){const w=r.need[k]+(r.have[k]||0);if((bag[k]||0)<w)L.push([k,w-(bag[k]||0)])}for(const k in r.have)if(!r.need[k]&&(bag[k]||0)<r.have[k])L.push([k,r.have[k]-(bag[k]||0)]);return L.length?L:null}

/* ---------------- lighting a fire with nothing but sticks ---------------- */
// Slow for everyone. Skill mostly means fewer failed tries, above all in the damp, and it never gets quick.
// from: the skill level you must reach before you can do it at all. 1 means a beginner has to find fire first, carry it home and tend it; 0 would let anyone try from the start
// seen: how much less often it fails once you have stood in front of the old painting of somebody doing it
export const RUB={from:1,seen:.25,secs:[45,40,35,30],odds:[.35,.5,.62,.72],kindling:.15,bow:{secs:.45,fails:.45}};
// bow: what a bow drill does to the time a try takes, and to how often a dry one fails. The cord spins the drill without stopping, and the stone lets him lean on it. Damp wood and wind are as bad for it as for bare hands. Both are guesses
// how long one try takes and how likely it is to catch. damp and wind go from 0 to 1. Each try uses up a bundle of tinder, and the kindling if you have any and the skill to use it
export function rubbing(lv,damp,wind,kindling,bow){const k=kindling&&lv>=1?RUB.kindling:0,top=RUB.secs.length-1,i=Math.min(top-1,Math.floor(lv)),u=Math.min(1,lv-i),on=L=>L[i]+(L[i+1]-L[i])*u,past=Math.max(0,lv-top),B=bow?RUB.bow:{secs:1,fails:1};return{secs:on(RUB.secs)*B.secs/(1+.1*past)*(1+.5*damp),odds:Math.min(.95,Math.max(.04,(1-(1-on(RUB.odds))*B.fails/(1+.3*past)+k)*(1-damp*Math.max(0,.75-.12*lv-k))*(1-.35*wind)))}}
// Would a fire laid like this go on burning, if an ember took in it now? bed: what wood is on it. It is burnt through to see, by the same rules as a real one, so damp sticks with nothing small under them don't
export const takes=(bed,air)=>{const f={bed:{},coal:0,src:.22,srcT:5};for(const k in bed)f.bed[k]=[bed[k],0];f.bed.tinder=[f.bed.tinder?.[0]||0,1];for(let t=0;t<60;t+=.25)if(burnStep(f,.25,air)<.02&&t>6)return false;return true};
// What to put on a dead fire so that it will take: [kind, how many] for each, nothing if it is ready as it lies, or null if nothing here would do. K: what there is to hand
export const LAYS=[{twigs:1,stick:2},{bark:1,stick:2},{twigs:2,stick:2},{kindling:1,stick:2},{kindling:1,twigs:2,stick:2},{kindling:2,twigs:2,stick:2},{twigs:1,stick:1}];
export function kindled(bed,K,air){const old={};for(const k in bed){const n=bed[k][0]+bed[k][1];if(n>.02)old[k]=n}if(takes(old,air))return[];for(const q of LAYS){if(Object.keys(q).some(k=>(K[k]||0)<q[k]))continue;const b={...old};for(const k in q)b[k]=(b[k]||0)+q[k];if(takes(b,air))return Object.entries(q)}return null}
// how fast everything outdoors gets soaked in full rain, and how long it takes to dry out again
export const SOAK=20,DRY=170;
// practice in keeping fire
// What stands round a fire. 0 bare ground, 1 a ring of stones, 2 a hearth, then a chimney in three courses, 5 when it is finished. 6 is a kiln (forge.js).
// wind: how much of it gets in. slow: how much longer the same wood lasts. cook: how fast food cooks. stones, tend: what the next step up takes, and how good a fire keeper you must be
export const GRATE=[{wind:1,slow:1,cook:1,stones:3,tend:0},{wind:.6,slow:1,cook:1,stones:10,tend:2},{wind:.2,slow:.72,cook:1.25,stones:10,tend:3},{wind:.18,slow:.7,cook:1.25,stones:10,tend:3},{wind:.16,slow:.68,cook:1.3,stones:10,tend:3},{wind:.1,slow:.6,cook:1.45},
  // clay walls round it, open at the front and at the top. Built from a ring or a hearth, and not from a chimney
  {wind:.1,slow:.6,cook:1.35}];
export const TEND={stick:1,cook:1,light:2,fail:3,rub:6};
// Fire comes from lightning. The first one turns up on a random day of your first week, and after that it's rare, so losing your fire hurts. Times are in play seconds: nothing burns down or comes round while the game is shut.
// smoulder: how long a struck tree goes on burning. again: the average wait for another. retry: days until the next one if you missed the first
export const DAY=288,LIGHTNING={first:[1,6],smoulder:5*DAY,again:14*DAY,retry:[1,3]};

/* ---------------- lying down ---------------- */
// A bed is a heap of fern, or the same laid thick over poles to keep it off the ground. Beds of leaves on the ground are known from very early people; hides would come next, once there are any.
// Lying in one mends you faster than standing or sitting about. good: how much faster at best, added to 1. top: how high you lie, in metres. warm: how much of the cold it keeps off
// The rest is where the bed is and what state you're in: bare is what a bed in the open is worth, and a roof, walls and a fire make it up to 1. settle: seconds until it does its full work
// mending burns food and dries you out: food and water are how much more, against an ordinary hour of standing about. All guesses
// In order: fern, fern over poles, hides over that, a hammock, a log bed, hides over that, a bone bed
export const BED={good:[0,1.2,2.2,2.7,2,2.4,3,2.9],top:[0,.16,.36,.39,.56,.56,.6,.42],warm:[0,.15,.3,.5,.05,.35,.55,.5],hides:[{rawhide:2},{bigrawhide:1}],bare:.45,roof:.25,walls:.1,fire:.2,settle:6,food:.7,water:.5,poles:{stick:5,fibre:5},wounds:.35,venom:.2};
// how many times faster than ordinary rest. g: which bed. Everything else goes from 0 to 1. Never below 1
export const restful=({g,roof=0,walls=0,fire=0,cold=0,wet=0,fed=1,watered=1})=>1+BED.good[g]*(BED.bare+BED.roof*roof+BED.walls*walls+BED.fire*fire)*(1-.6*Math.min(1,cold))*(1-.4*wet)*(.25+.75*Math.min(fed,watered));

/* ---------------- a night without fire ---------------- */
// A guess: it was a warm world, but clear nights far inland can still turn chilly. It wears you down and never kills you by itself.
// after: seconds of night without fire until you are fully chilled, warm: seconds by a fire to lose it. hunger, heal and pace are how much it changes each. bold: how much likelier hunters are to go for you in the dark with no fire near
export const CHILL={after:80,warm:20,hunger:.35,heal:.8,pace:.1,bold:1.4};

/* ---------------- fire you carry, and mud ---------------- */
// Everything that burns goes by the same few numbers, and everything else about fire comes out of them: working up from fluff to logs, a stick that goes out on the way home, a line of small fires.
// light: the heat it takes to catch. slow: seconds to catch once it's hot enough. secs: how long one piece flames. hot: the heat it gives. glow: seconds of embers it leaves behind. damp, wind: how much each gets to it, 0 to 1
// The order is real. The numbers are guesses, and seconds here are a good deal shorter than they would be outdoors.
// Resin: Late Triassic conifers bled it, and at one site in the Dolomites the old soil is up to a twentieth amber (Seyfullah and others 2022). Two kinds with different burns is a guess, and so is every animal's fat.
// Rotten wood holds an ember for hours, as bracket fungus does. No bracket fungus is known from before the Cretaceous (Kiecksee and others 2012), but fungus was already rotting Triassic conifer wood to crumbs (Harper and others 2016).
// Three kinds of fungus on trunks, none of them a shelf. By the family tree most early ones grew as flat crusts (Varga and others 2019), so the pale crust is the safest guess. The hard black lump and the soft one are bigger guesses: soft things hardly ever turn to stone.
// A big dense lump smoulders for hours, a thin one doesn't, and a wet one hardly at all
export const BURNS={
  tinder:{light:.08,slow:.6,secs:7,hot:.32,glow:0,damp:1,wind:1},
  fibre:{light:.14,slow:1,secs:10,hot:.42,glow:0,damp:1,wind:.9},
  kindling:{light:.2,slow:1.5,secs:24,hot:.6,glow:4,damp:.35,wind:.6},
  bark:{light:.24,slow:1.8,secs:26,hot:.5,glow:4,damp:.4,wind:.6},
  twigs:{light:.3,slow:2.5,secs:35,hot:.62,glow:10,damp:.7,wind:.6},
  stick:{light:.5,slow:8,secs:130,hot:.72,glow:60,damp:.6,wind:.4},
  log:{light:1.35,slow:26,secs:560,hot:1.1,glow:260,damp:.5,wind:.2},
  // three of these are one log, short and split. They catch far sooner, and burn away sooner
  split:{light:.75,slow:12,secs:205,hot:1,glow:86,damp:.5,wind:.3},
  // five kilos to a log's nine, dense and full of resin: slow to catch and slow to burn. A guess
  core:{light:1.2,slow:24,secs:370,hot:1.1,glow:200,damp:.35,wind:.2},
  // burnt once already: no flame to speak of, and hotter than any wood (forge.js). What he rakes out of the embers is taken from them: lump, in seconds of embers
  charcoal:{light:.5,slow:5,secs:75,hot:1,glow:0,damp:.2,wind:.3,lump:60},
  punk:{light:.1,slow:4,secs:0,hot:0,glow:180,damp:.9,wind:.3},
  crust:{light:.16,slow:3,secs:0,hot:0,glow:50,damp:1,wind:.4},
  knob:{light:.34,slow:9,secs:0,hot:0,glow:240,damp:.35,wind:.15},
  jelly:{light:.7,slow:12,secs:0,hot:0,glow:3,damp:1,wind:.3},
  resin:{light:.26,slow:2,secs:38,hot:1,glow:0,damp:.1,wind:.35},
  gum:{light:.36,slow:3,secs:62,hot:.8,glow:0,damp:.1,wind:.25},
  tallow:{light:.55,slow:4,secs:60,hot:.7,glow:0,damp:.15,wind:.5},
  grease:{light:.45,slow:3,secs:42,hot:.8,glow:0,damp:.15,wind:.5},
  oil:{light:.4,slow:2,secs:27,hot:.95,glow:0,damp:.15,wind:.6}};
export const FUELS=Object.keys(BURNS);
// A fire takes only as much as it needs to keep going, and the rest of the heap waits its turn. So more wood makes it last longer, and not just burn bigger.
// at: the heat at which nothing more catches. over: how far past what the hardest piece needs it may go, so that a log still catches on a wet day. dries: how much of the damp a good bed of embers takes out of the wood lying by it
// bed: how much less heat from outside a piece needs when it lies in deep embers
// grow, from: past the first few pieces, how much hotter each bit of wood on the heap makes it. A big heap gets through its wood faster, so twice the wood lasts longer but never twice as long
export const HEAP={at:2.1,over:1.2,dries:.6,most:500,grow:.2,from:3,bed:1.4};
const heft=f=>{let w=0;for(const k in f.bed)w+=(f.bed[k][0]+f.bed[k][1])*BURNS[k].hot;return w};
// Embers covered over with their own ash. No flames: what wood is left goes slowly to embers, smallest first, and nothing is kept off by it. People come to it by keeping fires for long enough
// from: the skill level. need: how deep the embers have to be, which a few sticks never manage. coal: the embers it keeps up while there is wood. rain: how much rain gets through the ash
// slow: how much longer it all lasts, at the least, and what is added by practice and by embers of the best kind. full: the practice at which you can do it no better
// keep: how good the embers of each fuel are for it, 0 to 1. Dense wood and fungus hold, thin stuff falls to ash. The order is real, the numbers are guesses, and the game never says which is best
export const BANK={from:2,need:200,coal:150,rain:2,slow:1.5,skill:1.5,fuel:1.5,full:2,keep:{log:.8,split:.8,core:.9,stick:.35,twigs:.1,bark:.15,kindling:.1,punk:.75,knob:1,crust:.5,jelly:0}};
const worth=k=>BURNS[k].secs?BURNS[k].secs*BURNS[k].hot/(HEAP.at-.5):BURNS[k].glow;
export const bankable=f=>!f.bank&&f.coal>BANK.need;
// bank on a fire is how many times longer than usual it lasts under the ash. done: your practice with fire
export const holding=(f,done)=>{return BANK.slow+BANK.skill*Math.max(0,mastery('fire',done)-BANK.from)/BANK.full+BANK.fuel*(f.hold??BANK.keep.stick)};
export function bank(f,done=0){f.bank=holding(f,done);f.srcT=f.blow=0;for(const k in f.bed)f.bed[k]=[f.bed[k][0]+f.bed[k][1],0]}
// raked open again, what was smouldering soon flames
export function unbank(f){if(!f.bank)return;f.bank=0;if(f.coal>8)for(const k in f.bed){const q=f.bed[k],n=BURNS[k].secs?Math.min(q[0],1):0;q[0]-=n;q[1]+=n}}
// A fire is {bed:{stick:[not yet lit, burning]}, coal: seconds of embers, src, srcT: heat held to it from outside, and for how much longer}
export const coalHeat=c=>c>0?.5*Math.sqrt(Math.min(1,c/150)):0;
export const flame=f=>{let h=0;for(const k in f.bed)h+=f.bed[k][1]*BURNS[k].hot;return h};
export const unlit=f=>Object.values(f.bed).some(q=>q[0]>.02);
// about how many seconds are left in it, in still, dry air
export const lasts=f=>{let s=0,g=0;for(const k in f.bed){const n=f.bed[k][0]+f.bed[k][1];if(BURNS[k].secs)s+=n*worth(k);else g+=n*worth(k)}if(f.bank)return(s+g+(f.coal||0))*f.bank;
  const w=heft(f),lo=HEAP.at-.5,x=Math.max(0,w-HEAP.from);return(x?s/w*(HEAP.from+Math.log(1+HEAP.grow*x/lo)*lo/HEAP.grow):s)+Math.min(HEAP.most,g+(f.coal||0))};
// one moment of a fire. air: {rain, damp, wind} from 0 to 1. There's no luck in it, so every phone that shows the same fire sees it burn the same way
export function burnStep(f,dt,air){if(f.bank){if(f.coal>0){let t=dt*(1+BANK.rain*air.rain);for(const k of Object.keys(f.bed).sort((a,b)=>BURNS[a].light-BURNS[b].light)){const q=f.bed[k],n=q[0]+q[1],each=worth(k)*f.bank,gone=Math.min(n,t/each);t-=gone*each;if(n-gone<.004)delete f.bed[k];else{f.bed[k]=[n-gone,0];break}}
      f.coal=Math.max(Object.keys(f.bed).length?Math.min(f.coal,BANK.coal):0,f.coal-dt/f.bank*(1+BANK.rain*air.rain))}if(!(f.coal>0))f.bank=0;return 0}
  const big=flame(f);f.srcT=Math.max(0,(f.srcT||0)-dt);const h=(big+coalHeat(f.coal)*(f.blow>0?1.7:1)+(f.srcT>0?f.src:0))*(1-.3*air.wind*(big<1?1:0))*(1-.35*air.rain);if(f.blow>0)f.blow-=dt;
  /* wood lying right in deep embers takes heat straight from them, so a log put on a good bed catches by itself */const bedded=HEAP.bed*Math.min(1,Math.max(0,((f.coal||0)-60)/100));
  const damp=air.damp*(1-HEAP.dries*Math.min(1,(f.coal||0)/150)),needs=B=>B.light*(1+1.5*damp*B.damp);let full=HEAP.at+HEAP.grow*Math.max(0,heft(f)-HEAP.from);for(const k in f.bed)if(f.bed[k][0]>.02&&BURNS[k].secs)full=Math.max(full,needs(BURNS[k])*HEAP.over);
  for(const k in f.bed){const q=f.bed[k],B=BURNS[k],need=needs(B)-(B.secs?bedded*(1-.35*air.rain):0);
    if(q[1]>0){const n=Math.max(1,q[1]),gone=Math.min(q[1],B.secs?dt*n/B.secs*(1+.8*air.wind*B.wind+1.4*air.rain*(big>1.5?.4:1)):q[1]);q[1]-=gone;const add=gone*B.glow;/* hold: how good the embers are, going by everything they came from */if(add>0)f.hold=((f.hold??BANK.keep.stick)*(f.coal||0)+(BANK.keep[k]||0)*add)/((f.coal||0)+add);f.coal=Math.min(HEAP.most,(f.coal||0)+gone*B.glow)}
    // what only smoulders waits until there is room for its embers
    if(q[0]>0&&h>=need&&(B.secs?h<full:(f.coal||0)<=HEAP.most-B.glow)){const c=Math.min(q[0],dt/B.slow*Math.min(1,.25+2*(h/Math.max(.1,need)-1))*Math.max(1,q[0]));q[0]-=c;q[1]+=c}
    if(q[0]<.02&&q[1]<.004){delete f.bed[k]}}
  // embers last under a fire that is still burning, and fade once they're on their own
  f.coal=Math.max(0,(f.coal||0)-dt*(big>.25?.25:1)*(1+3*air.rain)*(1+.5*air.wind));return flame(f)}

// Fire in your hand is one piece by itself, with nothing to keep it going, so it doesn't last like it does on a pile. flame, then glow, in seconds
export const HAND={fibre:[6,0],bark:[12,3],stick:[17,24]};
// Something hot wrapped up to carry. How long it glows depends on what is round it
export const EMBERS={fibre:70,punk:330,crust:120,knob:620,jelly:9};
// what you wrapped them in on a damp day holds them for less time. damp: how damp the days have been, 0 to 1
export const emberSecs=(k,damp)=>EMBERS[k]*(1-.6*damp*BURNS[k].damp);
// a number from 0 to 1 that belongs to a spot, and a name for it
export const spotLuck=(x,z,n)=>{const v=Math.sin(Math.round(x*2e3)%7919*n+Math.round(z*2e3)%7907*37.719)*43758.5;return v-Math.floor(v)},spotId=(x,z)=>Math.round(x*2e3)+'_'+Math.round(z*2e3);
// which trees have fungus on them, and which kind. It goes by where the tree stands, so every phone agrees. Dead trunks nearly always have some
export function fungusAt(x,z,dead){const h=n=>spotLuck(x,z,n);if(h(91.7)>(dead?.9:.16))return'';const k=h(39.346);return k<.42?'crust':k<.72?'jelly':'knob'}
// Torches. What burns: secs for one lump, and how hot. What holds it: how long it makes a lump of resin or of fat last. Nothing in the game shows any of this: people find out by trying
export const OILS={resin:{secs:46,hot:.95,wind:.3,damp:.1,res:1},gum:{secs:72,hot:.75,wind:.2,damp:.1,res:1},tallow:{secs:64,hot:.55,wind:.5,damp:.25},grease:{secs:44,hot:.65,wind:.5,damp:.25},oil:{secs:30,hot:.9,wind:.6,damp:.25}};
export const WICKS={fibre:[.9,1.35],bark:[1.35,.7],tinder:[.55,.8],punk:[.8,.6]};
// on: one or two lumps. Resin and fat worked together burn better than either. Rotten wood only smoulders
export function torchOf(on,wick){const L=on.map(k=>OILS[k]),n=L.length,avg=q=>L.reduce((s,o)=>s+(o[q]||0),0)/n,res=avg('res'),w=WICKS[wick];
  return{flame:L.reduce((s,o)=>s+o.secs*w[o.res?0:1],0)*(res>0&&res<1?1.15:1),glow:wick==='punk'?60:14,hot:avg('hot')*(wick==='punk'?.35:wick==='tinder'?1.1:1),wind:avg('wind'),damp:avg('damp')}}
/* Bones in fish. Out of one he eats whole come fine ones, sharp as they are, which do for anything a splinter of bone does: a gorge, a prong, a needle. One that has to be cut up where it lies has bones as good as any animal's.
   Fine bones are for whatever is taken home whole (p.w is how long it is, in metres, until it is cleaned), fish or not. A mouthful goes down bones and all. Sharks and their kin are gristle inside (GRISTLE), with nothing but the spines in front of their fins, and how many of those: two in the hybodonts and Nemacanthus, one in Mooreodontus and the ratfish's relative, and for the other two none are counted. All the numbers are guesses. L: length of a grown one, in metres */
export const GRISTLE={Hybodus:2,Acrodus:2,Polyacrodus:2,Nemacanthus:2,Lissodus:2,Lonchidion:2,Reticulodus:2,Mooreodontus:1,Agkistracanthus:1,Synechodus:0,Pseudodalatias:0};
// fine: how many come out of one that was taken home whole. stout: how many proper ones can be cut out of one that wasn't, by length for a fish and by weight for the rest, whose skeleton gives more once it is bare
export const fineBones=(id,L)=>!(L>=.2)?0:Object.hasOwn(GRISTLE,id)?GRISTLE[id]:L<.4?1:L<.7?2:3;
export const stoutBones=(id,L,kg,fish)=>fish?L<1?0:Object.hasOwn(GRISTLE,id)?GRISTLE[id]:Math.min(5,Math.round(L*1.6)):Math.min(3,Math.max(1,Math.round(Math.sqrt(kg/20))));
/* Cleaning what he catches (Vin): bones, meat, and the guts for bait. Guts are food to everything that eats meat, so they go under the hook or the log before good meat does. They go off in half the time meat does, and smell like it. What still has its guts in goes off sooner as well.
   secs: a start, and then so many for each metre of it. from: the shortest that is worth gutting. lasts: as for LASTS. quick: how much faster it spoils uncleaned */
export const GUTTING={secs:[1.2,2.4],from:.12,lasts:300,quick:1.5,cut:2.6},isGuts=p=>p.from==='guts',gutsOf=kg=>Math.min(4,Math.max(1,Math.round(Math.sqrt(kg/4))));
// which fat an animal gives, by the broad kind of animal: guesses, from how fats differ today
export const fatOf=(swims,diet)=>swims?'oil':diet==='meat'?'grease':'tallow';
// how likely waving a burning branch is to send an animal off. attack: how often its kind goes for people, out of 100 (humans.js)
export const daunt=(attack,hunger,size,night)=>Math.min(.95,Math.max(.12,1.02-attack*.0045-.25*Math.min(1,Math.max(0,hunger))-(size>.2?.08:0)+.12*night));
// a coat of mud (1 fresh, 0 gone) lasts most of a day and hides up to five sixths of your smell. Rain washes it off, wading does it in seconds
export const MUD=240,masked=m=>1-.83*Math.sqrt(m);

/* ---------------- food ---------------- */
// a piece of food: {from: which animal, diet: what that animal ate, f: 1 fresh to 0 rotten, c: 0 raw, 1 cooked, 2 burnt}
// HUNGER: seconds a full stomach lasts, doing nothing much. STARVE: share of your hit points a second once it is empty. Going without food must always take clearly longer to kill than going without water, as it does in life, even running all day
export const HUNGER=2400,STARVE=.0005,/* what he takes by himself, and no limit on you */FOODCAP=12,BASKETCAP=24,COOK=26,BURN=62;
const LASTS=[600,1500,3000];
/* ---------------- keeping food ----------------
   Three ways round what gets at it: hung in a tree, dried, or in a hole with the beetles burnt out. None of them beats rot, bugs, thieves and wet all at once, and the game never says so.
   All the numbers are guesses. That dried meat keeps for months is well known; here it is some two weeks of the game, as everything in it goes faster */
// HOIST. from: the lowest tree with a branch that will do, in metres. high: how far up the food ends up. keeps: how much slower it spoils up in the wind. sniff, swoop: how often, each time it is asked, something on the ground comes to look up at it, and something that flies takes a piece
export const HOIST={from:5,high:[2.6,4],keeps:1.2,holds:12,sniff:.05,swoop:.07};
// STRIPS. secs: in full sun on a dry day. night: how fast it goes in the dark. fire: how much faster beside a fire. damp: how much a damp spell takes off. wet: how fast rain undoes it. raw: how fast the meat spoils meanwhile, and rained: in the rain. thin: how much sooner for somebody who has done a lot of it. rows: how many rows of rails it can have. top and meat: how high the rails are and how low the meat hangs, in metres
export const STRIPS={secs:130,night:.15,fire:2.2,damp:.6,wet:1.6,raw:.5,rained:1.5,keeps:6,holds:4,rows:3,thin:1.35,sticks:3,top:1,meat:.5};
// how many pieces there is room for. One rack to a camp (Vin), and it gets another row of rails when there is more meat than that
export const curesAt=g=>STRIPS.holds*(g.n||1);
// two of them made into one. Nothing is lost by it, and how dry it all is comes out in between
export const joinRacks=(a,b)=>{const n=a.food.length+b.food.length;if((a.n||1)+(b.n||1)>STRIPS.rows)return false;a.d=n?((a.d||0)*a.food.length+(b.d||0)*b.food.length)/n:0;a.n=(a.n||1)+(b.n||1);a.food.push(...b.food);return true};
// what high water does to one: over the rails it is carried off, and up to the meat that gets wet. up: metres of water over the foot of it
export const swept=up=>up>STRIPS.top?2:up>STRIPS.meat?1:0;
// and to a store: once it is over the top the food floats away, and before that what is in there is wet and goes off sooner. What isn't food stays. tops: how high a basket, a heaped stash and the stone over a hole keep it out, in metres. soaked: how much sooner
export const STOREWET={tops:[.35,.6,.45,.45],soaked:3},flooded=(q,up)=>up>STOREWET.tops[q.g||0]?2:up>0?1:0;
// what he says of it when he comes back to where it happened
export const waterTook=L=>'High water has been here. It took '+(L.length>1?L.slice(0,-1).join(', ')+' and ':'')+L.at(-1)+'.';
// one moment of a frame of meat. o.d: how dry, 0 to 1. sun, rain, damp and fire: 0 to 1
export function airing(o,dt,{sun=1,rain=0,damp=0,fire=0}){const wet=rain>.1&&!fire;o.d=Math.min(1,Math.max(0,(o.d||0)+dt/STRIPS.secs*(wet?-rain*STRIPS.wet:(STRIPS.night+(1-STRIPS.night)*sun)*(1-STRIPS.damp*damp)*(1+(STRIPS.fire-1)*fire)*(o.c?STRIPS.thin:1))));for(const p of o.food)age(p,dt,o.d>=1?1/STRIPS.keeps:wet?STRIPS.rained:STRIPS.raw)}
export const thinned=p=>!p.c&&!p.s&&p.f>0&&!isBug(p)&&!isNut(p)&&!isGuts(p);
// PEST: beetles whose grubs live in stored food. True weevils came later, in the Jurassic, so these are Ademosyne, a beetle of the right age. That it ate stores is a guess: nobody knows what it ate. w on a basket or stash is how bad it is, 0 to 1. Nothing says it is there: you see them on the ground round it, and there is less than you left.
// start: the chance in a day that they find a store with food in it. old: how much more they like it once it is going off. near: how much sooner if another store within so many metres has them. first: how many come. fills: days until it is as bad as it gets. eats: seconds for each piece at the worst. dies: days without any food until the last of them is gone
// Whatever comes out of such a store has some in it (b on the piece), and takes them wherever it goes next. Cooking, smoking and drying kills those
export const PEST={kind:'Ademosyne',start:.16,old:2,near:[12,6],first:.08,fills:3,eats:110,dies:4,least:.05,each:.05,shown:12,fuel:['twigs','fibre','bark','kindling','tinder'],burn:2,secs:9,
  // What keeps them down (Vin: "he needs methods for reducing them"). Each is how much of it there is on a store, 0 to 1, and it wears off.
  // u: smoke, which drives them out but never does for all of them. h: wood ash over the food, which dries them up. Both are what farmers still do (FAO, grain storage), and so is that neither gets at the grubs inside. The numbers are guesses
  smoke:{rids:1,bars:.8,lasts:.3,fire:.5,burn:1},ash:{rids:.6,bars:.7,lasts:4,low:.25},
  // picking them out by hand: how many at a go, when it is worth it, and how long until more have come out to where he can get at them, in days
  pick:{n:4,from:.15,again:.25},
  // flesh lying about within so many metres brings them in: each piece adds this much to the chance
  mess:{near:6,each:.5,most:3},bite:2};
const SEEDY=[...Object.keys(SEEDS),'soakseed'];
export const storedSeeds=q=>q.bag?SEEDY.filter(k=>q.bag[k]>0):[];
export const edible=q=>q.food.length>0||storedSeeds(q).length>0;
// one moment of it. True once there is nothing left alive in there
export function crawl(q,dt){if(!(q.w>0))return false;q.w=Math.min(1,q.w+((edible(q)?1/PEST.fills:-1/PEST.dies)-PEST.smoke.rids*(q.u||0)-PEST.ash.rids*(q.h||0))*dt/DAY);if(q.w>0)return false;q.w=0;/* and none are left in the food either */for(const p of q.food)delete p.b;return true}
// smoke clears, and ash blows away, sooner in the damp. fire: whether a fire is smoking right by it
export function fades(q,dt,{fire=0,damp=0}={}){const S=PEST.smoke,d=dt/DAY;if(q.u>0)q.u=Math.max(0,q.u-d/S.lasts);if(fire)q.u=Math.max(q.u||0,S.fire);if(q.h>0)q.h=Math.max(0,q.h-d/PEST.ash.lasts*(1+2*damp))}
// the chance in a day that they turn up. close: whether a store that has them stands near. damp: 0 to 1, winter: 0 to 1. mess: pieces of flesh lying about it
export function found(q,{close=0,damp=0,winter=0,mess=0}={}){if(q.w>0||!edible(q))return 0;const n=q.food.length,old=n?q.food.reduce((s,p)=>s+1-p.f,0)/n:0;return PEST.start*(1+PEST.old*old)*(close?PEST.near[0]:1)*(.7+.8*damp)*(1-.85*winter)*(1+PEST.mess.each*Math.min(PEST.mess.most,mess))*(1-PEST.smoke.bars*(q.u||0))*(1-PEST.ash.bars*(q.h||0))}
export const isGrub=p=>p.from==='grub';
// Small things you can catch with your bare hands. n: what you call it. fill: how much of a stomach it is, where a handful of grubs is .16. bad: the chance that eating it raw makes you ill. quick: how often you get it once it's running
// All guesses, from their living relatives. Crayfish carry lung flukes and cockroaches live in muck, so those are the risky ones raw. Anything under four millimetres isn't here: you couldn't pick it up. Flying ones aren't either
const cr=(n,fill,bad,quick)=>({n,fill,bad,quick});
export const CRITTERS={Notocupes:cr('beetle',.05,.02,.85),Ademosyne:cr('beetle',.03,.02,.85),Holcoptera:cr('water beetle',.03,.03,.5),Triassonepa:cr('water bug',.06,.03,.5),Triassoblatta:cr('cockroach',.08,.08,.35),
  Protogryllus:cr('cricket',.07,.02,.3),Cascadelcana:cr('cricket',.06,.02,.3),Hylicella:cr('leaf bug',.03,.02,.4),Triassaraneus:cr('spider',.02,.02,.5),Argyrarachne:cr('spider',.02,.02,.5),Friularachne:cr('spider',.04,.02,.5),Enoploclytia:cr('crayfish',.18,.2,.4),Triops:cr('tadpole shrimp',.07,.1,.6),
  // shells, by the handful. They don't run. River mussels are from the cast. Rhaetavicula was a small sea clam of the very end of the Triassic, common round Britain
  Antediplodon:cr('mussels',.17,.12,1),Rhaetavicula:cr('clams',.15,.12,1),
  // from deeper water: see dive.js
  Gryphaea:cr('oysters',.2,.12,1),Pinna:cr('fan shell',.3,.12,1)};
// fish too small to make much of a meal
export const FRY=['Legnonotus','Dandya','Eomesodon','Brembodus','Italopterus','Pholidoctenus','Lasalichthys','Cionichthys','Synorichthys','Tanaocrossus','Gibbodon'];
// CATCH: reach and slip are how far off you can go for one, and how far it may get while your hand is on its way, in metres. most: the longest animal, in metres, you could hold on to with your hands. The rest are the chances: still for one that hasn't run, quick for a small animal that has, asleep, and what sneaking and each level of Stalker add
export const CATCH={reach:1.5,slip:1.9,secs:.35,most:.25,still:.92,quick:.25,awake:.45,asleep:.95,sneak:.2,skill:.015,back:70};
// food kept from before a small animal was taken out of the game turns into the nearest thing to it
export const OUT={Obrienia:'Ademosyne'},brought=p=>{if(p&&Object.hasOwn(OUT,p.from||''))p.from=OUT[p.from];return p};
export const critter=p=>Object.hasOwn(CRITTERS,p.from||'')?CRITTERS[p.from]:null,isBug=p=>isGrub(p)||!!critter(p);
// Bugs on a stick (Vin: "one of the first recipes"). He threads what he has on a stick and props it over the fire. holds: how many go on one stick. sticks: how many sticks or pieces of meat there is room for round a fire. secs: how long he takes to put one on. hook: how many he keeps back for bait when he has something to fish with
// Shells don't go on: they are the ones that never run. Ten to a stick (Vin), and he waits until he has ten to spare, unless he is starving, or there are a few of them and they are going off. One or two that are going off are no reason to light into a stick: they go on the bait pile
export const SPIT={holds:10,sticks:3,secs:.5,hook:2,off:.2,few:3},threads=p=>isGrub(p)||!!critter(p)&&critter(p).quick<1;
// the ones that are roasted and go together on one stick with this one, as far as there are any in L
export const stickOf=(p,L)=>p.c===1&&threads(p)?[p,...L.filter(q=>q!==p&&q.c===1&&threads(q)).slice(0,SPIT.holds-1)]:[p];
// whether it is time to roast them. n: how many he can spare, oldest: how fresh the worst of them is
export const skewers=(n,oldest,starving)=>n>=SPIT.holds||n>0&&starving||n>=SPIT.few&&oldest<SPIT.off;
// what hangs on each stick over a fire. Meat has one to itself
export function spits(food){const L=[];let s=null;for(const p of food){if(!threads(p)){L.push([p]);continue}if(!s||s.length>=SPIT.holds)L.push(s=[]);s.push(p)}return L}
// which of these there is still room for
// how likely a piece is to be burnt by somebody still learning to cook: one in eight at first, a quarter of that at level 10, and hardly ever after. l: level at Cooking. savour: how good he makes a piece that had begun to go off
export const scorch=(l=0)=>.12/able(l)**2,savour=(l=0)=>.75+.25*knack(l);
export const fits=(food,raw)=>{const on=[];for(const p of raw)if(spits([...food,...on,p]).length<=SPIT.sticks)on.push(p);return on};
// Some beetles have wing cases that shine, and he keeps one now and then. Real ones shine in the same way from layers in the shell, and still do as fossils, though the oldest known are later than this. Which of ours shone is a guess
export const SHINY={of:['Notocupes','Holcoptera'],odds:.35};
// meat with maggots in it
export const maggoted=p=>!p.k&&!p.c&&!p.s&&p.f<=0&&!isNut(p)&&!isBug(p);
export const catchOdds=(base,sneaking,skill)=>Math.min(.97,base+(sneaking?CATCH.sneak:0)+CATCH.skill*skill);
const keeping=p=>(isGuts(p)?GUTTING.lasts:isBug(p)&&!p.c?500:isNut(p)?6000:LASTS[p.c]*(p.s===2?STRIPS.keeps:p.s?SMOKE.keeps:1))/(p.w&&!p.c&&!p.s?GUTTING.quick:1);
export function age(p,dt,k=1){p.f=Math.max(0,p.f-dt*k/keeping(p))}
// seconds until it has gone off, if it is left as it is
export const lastsFor=p=>Math.max(0,p.f)*keeping(p);
// what goes off first comes first
export const soonest=L=>[...L].sort((a,b)=>lastsFor(a)-lastsFor(b));
// RESCUE: raw meat can wait for room to dry only as long as there is still time to cook it all. batch: seconds for one lot over the fire, with taking it off and the next one on. lot: pieces in a lot. slack: seconds to spare, and soon: the same, for when saving it comes even before more wood on a fire that burns well
export const RESCUE={batch:40,lot:3,slack:80,soon:200},inTime=(L,slack=RESCUE.slack)=>soonest(L).every((p,i)=>lastsFor(p)>(Math.floor(i/RESCUE.lot)+1)*RESCUE.batch+slack);
export const fill=p=>isNut(p)?kernelOf(p.from).kernel*(p.f>0?1:.5):isGrub(p)?.16*[1,1.15,.5][p.c||0]:critter(p)?critter(p).fill*[1,1.15,.5][p.c]*(p.f>0?1:.5):isGuts(p)?.08:[.28,.42,.16][p.c]*(FRY.includes(p.from)?.55:1)*(p.f>0?1:.5);
// the chance it makes you ill. Animals that eat other animals pick up their parasites; cooking right through kills most of them, but does little for rotten meat. Fresh grubs are always safe, because you may go days without a fire
const RISK={plant:.1,root:.12,bug:.12,any:.25,meat:.5};
export function risk(p){if(isNut(p))return p.f>0?kernelOf(p.from).kbad:.6;if(isGrub(p))return p.f>0?0:.4;if(critter(p))return p.f>0?critter(p).bad*[1,.05,.02][p.c]:.4;if(p.f<=0)return p.c?.75:.95;if(isGuts(p))return .9;return Math.min(.95,(RISK[p.diet]??.25)*(1+1.6*(1-p.f))*[1,.05,.02][p.c]*(p.s===2?.5:1))}
export const stateOf=p=>p.f<=0?'rotten':p.f<.3?'going off':p.f<.7?'a day or two old':'fresh';
export const foodName=p=>isGuts(p)?'Guts':isNut(p)?'Roasted '+THINGS[p.from].n:isGrub(p)?['Grubs','Roasted grubs','Burnt grubs'][p.c||0]:critter(p)?['','Cooked ','Burnt '][p.c]+(p.c?critter(p).n:critter(p).n[0].toUpperCase()+critter(p).n.slice(1)):(p.s===2?'Dried ':p.s?'Smoked ':['Raw ','Cooked ','Burnt '][p.c])+p.from+' meat';
// how many pieces a carcass has in it when nobody has eaten any
/* ---------------- food lying on the ground ---------------- */
// What each kind eats is in humans.js. Seeds and shoots are found by eye from close by. Meat is found by smell, further off the older it is and the better the nose.
// The distances are guesses, in metres. Living scavengers find a carcass from far further, but the smell of a piece this size soon thins out
export const GREENS=[...Object.keys(SEEDS),'soakseed','shoot','fibre','cup','badcup'];
// a stash. It is a basket with a g: 1 is a frame of sticks, 2 a hole in the ground under a big stone, 3 a storage pit, big enough to get down into (Vin). holds: how many things, and food: how many pieces of food besides. dig: what it takes to make the one into the other, out of your bag or the stash itself. The numbers are guesses
// toHand: what stays on you when you put everything in
export const STASH={holds:[0,400,1500,4000],food:[0,60,150,400],/* how fast food goes off in each, next to lying in the open. Deep under a roof it stays cool. shut: a storage pit with its logs on */rots:[.65,.65,.65,.55],shut:.3,/* metres down that is for. Deeper is cooler */cool:1.4,dig:{stone:10,stick:2},secs:24,toHand:['copperspear','copperblade','copperhead','knife','axe','spear','hardspear','heartspear','bonespear','tuskspear','bigspear','leister','harpoon','rod','line','lure','net','castnet','gillnet','noose','javelin','thrower','torch','embers','bowl','rope','firesticks','bowdrill','made','mask','drum','paddle','needle','cape','cloak','coat','shirt','plated','leggings','shoes','hood','toothband','skullhat','clawneck','beadneck']};
// how many of a thing are enough, on him and in the stash, so that he makes no more: two paddles (Vin), and one of whatever else you have one of
export const plenty=k=>k==='paddle'?2:THINGS[k]?.cap===1?1:Infinity;
// takes a camp's things of one kind down to so many, and gives back what each was made of: in the stash it lay in, or in the first there is, or on him. Those on him are kept first. Returns how many went
export function unmake(D,k,keep,from){const bags=[D.bag,...D.baskets.filter(q=>q.g).map(q=>q.bag),...D.boats.filter(q=>q.bag).map(q=>q.bag)],home=bags[1]||D.bag;let gone=0;
  const back=(to,n)=>{gone+=n;for(const q in from)to[q]=(to[q]||0)+from[q]*n};
  for(const b of bags){const n=b[k]||0,over=Math.max(0,n-keep);keep=Math.max(0,keep-n);if(!over)continue;if((b[k]=n-over)<=0)delete b[k];back(b===D.bag?home:b,over)}
  D.ground=D.ground.filter(g=>{if(g.food[0]?.k!==k)return true;const n=g.n||1,over=Math.max(0,n-keep);keep=Math.max(0,keep-n);if(!over)return true;back(home,over);if(n>over){g.n=n-over;return true}return false});return gone}
// Tools and clothes: you make one of each, but can pick up spares, off a body for one (the numbers are for a kit, and no limit). In the stash the spares go in and one stays on you
export const SPARE={copperspear:2,copperblade:2,copperhead:2,bellows:2,javelin:5,thrower:2,paddle:2,dagger:3,toothclub:2,bolas:3,whistle:2,flute:2,hidepack:2,sling:2,waterskin:2,knife:3,axe:3,spear:5,hardspear:5,heartspear:5,bonespear:3,tuskspear:3,bigspear:2,leister:3,harpoon:2,castnet:2,gillnet:3,noose:2,lure:3,rod:2,line:3,net:2,firesticks:2,bowdrill:2,rope:3,bowl:2,mask:2,drum:2,cape:2,cloak:2,coat:2,shirt:2,plated:2,leggings:2,shoes:2,hood:2,toothband:2,skullhat:2,clawneck:2,beadneck:2};
// the things there can only be one of, as they burn while he has them
export const ONLY=['torch','embers'];
// Spears are the one thing he carries spares of (Vin: at least five), so that a throw that misses doesn't leave him without. of: the ones that are thrown, best first: plain wood. Those with a point of bone or tusk lashed on, the heavy one and the pronged one stay in his hands (Vin: some are for throwing and some aren't, and the bone one isn't), and he has one of each
export const ARMS={most:5,of:['javelin','heartspear','hardspear','spear']};
export const arms=bag=>ARMS.of.reduce((n,k)=>n+(bag[k]||0),0),
  // the one to hand after a throw: the plainest, so that the best aren't the first to be lost
  nextSpear=bag=>[...ARMS.of].reverse().find(k=>bag[k]>0)||'';
// how many of one kind he would leave behind, keeping the best five of them all
export function armsOver(bag,k){let left=ARMS.most;for(const q of ARMS.of){const n=bag[q]||0;if(q===k)return Math.max(0,n-left);left=Math.max(0,left-n)}return 0}
// A bug takes up hardly any room: a stick of ten is as much as one piece of meat
export const bulky=L=>{const n=L.filter(p=>p&&threads(p)).length;return L.length-n+Math.ceil(n/SPIT.holds)},foodRoom=q=>(q.g?STASH.food[q.g]:BASKETCAP)+(q.food?q.food.length-bulky(q.food):0);
export const roomIn=q=>STASH.holds[q.g]-Object.values(q.bag).reduce((a,n)=>a+n,0);
// what you can put down besides that. Nobody eats it, and it lies there until somebody picks it up
// STOKE: when you come back to a fire that is still alive, you build it up from the wood lying by it until it should last this many seconds, or there are this many pieces on it.
// keep: sticks and long logs left on the pile for building. They are only burnt if the fire wouldn't last low seconds without them
export const STOKE={secs:1200,most:14,keep:{stick:6,log:4},low:300};
// Places for stones and logs that you put where you want them (Vin). of: what each is for. most: how many it holds. near: how close you come, in metres, before what you carry goes on it. keep: how many stay on you, as in his kit. The numbers are guesses
export const HOARD={of:{stonepile:'stone',logpile:'log'},most:300,near:3,keep:{stone:3,log:0}};
export const STUFF=['stick','log','split','core','stone','slab','flint','bone','bigbone','tusk','twigs','bark','kindling','earth','red','yellow','grey','white','greenstone'];
const seedy=k=>k in SEEDS||k==='soakseed';
const fungal=k=>k==='cup'||k==='badcup';
export const eats=(food='',p)=>fungal(p.k)||STUFF.includes(p.k)?false:isNut(p)?/seed|anything/.test(food):p.k?seedy(p.k)?/seed|anything/.test(food):/plant|anything/.test(food):isBug(p)?/grub|insect|bug|anything/.test(food):/meat|scrap|anything|carr/.test(food);
export const reach=(p,nose=.3)=>isNut(p)?9:p.k?seedy(p.k)?9:7:isBug(p)?5:(8+30*nose*nose)*(1+1.2*(1-p.f))*(p.c?.8:1)*(p.s===2?.5:1);
export const pieces=kg=>Math.round(Math.min(30,Math.max(1,kg*.35)));

/* ---------------- weapons ---------------- */
// hit points taken off. A point that can't get through the hide only scratches it
export const wound=(thing,hide,luck=.5)=>THINGS[thing].power*(.75+.5*luck)*(hide<=THINGS[thing].point?1:hide===THINGS[thing].point+1?.3:.08);

/* ---------------- bone yards ---------------- */
// Places where animals crowded round the last of the water in the dry season and died there. The Placerias quarry in Arizona is a real one: about 41 of them in one bed, from about this time.
// Picked from the lie of the land alone, so they are in the same places for everybody. fit(x,z) says how good a spot is, 0 for no good. Gives [{x,z,bits:[{x,z,a,s,k}]}], k 0 a skeleton, 1 a tusked skull
export const YARDS=4,YARDR=.17,BONEBACK=2880;
export function boneYards(fit){const Y=[];for(let n=0;n<YARDS;n++){let b=null,bs=.2;for(let i=0;i<900;i++){const x=(h1(i,n,11)*2-1)*1.85,z=(h1(i,n,12)*2-1)*1.85;if(Y.some(y=>Math.hypot(y.x-x,y.z-z)<1))continue;const s=fit(x,z);if(s>bs){bs=s;b={x,z}}}if(!b)continue;
    b.bits=[];for(let i=0;i<60&&b.bits.length<16;i++){const a=h1(i,n,13)*6.283,r=YARDR*Math.sqrt(h1(i,n,14)),x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r;if(fit(x,z)<=0||b.bits.some(q=>Math.hypot(q.x-x,q.z-z)<.028))continue;b.bits.push({x,z,a:h1(i,n,15)*6.283,s:.6+.8*h1(i,n,16),k:b.bits.length%4===1?1:0,key:'y'+n+'.'+b.bits.length})}Y.push(b)}return Y}

/* ---------------- what lies about ---------------- */
// Worked out from the place alone, so every phone finds the same things in the same spots. One chance in each square of CELL
export const CELL=2.6/22;
const h1=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
// which clay a bank has: white near the sea, elsewhere red or yellow by the stretch, and plain grey mixed in everywhere
const clay=(x,z,sea,r)=>r<.35?'grey':sea?'white':h1(Math.floor(x/.42),Math.floor(z/.42),21)<.5?'red':'yellow';
// Copper stains rock in patches, with a long way between them: one stretch of some 18 m in SEAM.one, and only where the ground is dry. In a patch a good part of what lies loose is green
export const SEAM={size:.8,one:9,share:.4},seam=(x,z)=>{const i=Math.floor(x/SEAM.size),j=Math.floor(z/SEAM.size);return h1(i,j,77)*SEAM.one<1&&Math.hypot(x/SEAM.size-i-.5,z/SEAM.size-j-.5)<.48?SEAM.share:0};
// here(x,z) gives {wood, wet, bank} from 0 to 1 (bank reaches further from the water than wet) and sea, whether the sea is close, or null where nothing can lie
export function looseAt(i,j,here){const x=(i+.15+.7*h1(i,j,1))*CELL,z=(j+.15+.7*h1(i,j,2))*CELL,e=here(x,z);if(!e)return null;
  const w={stick:.05+.42*e.wood,stone:.1+.22*e.wet,flint:.035+.09*e.wet,fibre:.1+.12*e.wood+.12*e.wet,seed:.035*e.wood,clay:e.bank>0?.08+.17*e.bank:0,shoot:.025+.05*e.wood+.05*e.wet,greenstone:seam(x,z)*(1-e.wet)*(1-.8*e.wood)*(e.bank>.4?0:1)};let r=h1(i,j,3);
  for(const k in w)if((r-=w[k])<0)return{k:k==='clay'?clay(x,z,e.sea,h1(i,j,6)):k,x,z,a:h1(i,j,4)*6.283,s:.8+.4*h1(i,j,5),key:i+','+j};return null}
// What is in the ground where you dig, so that every scoop is something (Vin). The same rule for a pit, a trench, a storage pit or a hole out in the hills.
// kg: what comes out of each quarter of an ordinary pit. Far less than a real one, as the digging is far quicker too, but the same hole always holds the same weight however it is dug.
// at: x, z, slope, wet and bank as for looseAt, dry 0 to 1 away from fresh water, sea. deep: 0 at the top, 1 at the bottom. Gives the share of each by weight. The numbers are guesses: clay by the water, stones on slopes and dry ground, in some stretches more than in others, and more of them the deeper you go. Green stone only in its seams
export const SOIL={kg:200,patch:1.1};
// Where clay lies bare, and where stones do. One rule for both, by how the water runs (Vin: "abundant", "in the sort of places you'd expect to find it").
// Still water lets the finest mud settle, so there is clay all round lakes and pools, and on the flat ground a slow river floods. Water that runs, and steep ground, carry it off and leave the stones.
// size: how far across a bed is, in map units of 22 m. lake, river: how much of the bank is clay, where it is flat, beside each. steep: the slope at which hardly any stays
export const CLAY={size:.34,lake:.78,river:.54,steep:.5,kg:2};
const vary=(x,z,k)=>{const i=Math.floor(x),j=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-i),v=s(z-j),a=h1(i,j,k),b=h1(i,j+1,k);return(a+(h1(i+1,j,k)-a)*u)*(1-v)+(b+(h1(i+1,j+1,k)-b)*u)*v};
// at: as for inGround, and still: 1 by a lake, 0 by a river. Gives 0 to 1, how much of the ground is bare clay
export function clayBed(at){if(!(at.bank>0))return 0;const flat=1-.85*Math.min(1,at.slope/CLAY.steep),share=(at.still?CLAY.lake:CLAY.river)*flat*Math.min(1,at.bank*2.2),n=.7*vary(at.x/CLAY.size,at.z/CLAY.size,91)+.3*vary(at.x/CLAY.size*2.7,at.z/CLAY.size*2.7,92),t=Math.max(0,Math.min(1,(n-.78+.56*share)/.1));return t*t*(3-2*t)}
// which clay a bed is made of: one kind to a stretch, and grey in every third
export const clayOf=(x,z,sea)=>clay(x,z,sea,h1(Math.floor(x/.42),Math.floor(z/.42),93));
export function inGround(at,deep){const rocky=Math.min(1,.1+.35*h1(Math.floor(at.x/SOIL.patch),Math.floor(at.z/SOIL.patch),88)+.9*at.slope+.25*at.dry),w={stone:(.07+.45*rocky)*(.5+deep),clay:(.07+.5*at.bank)*(.7+.5*deep)+CLAY.kg*(at.clay||0),flint:(.006+.02*rocky)*(.5+deep),greenstone:seam(at.x,at.z)*(1-at.wet)*(.4+deep)*.25};
  const all=w.stone+w.clay+w.flint+w.greenstone,k=Math.min(1,.85/all);for(const q in w)w[q]*=k;w.earth=1-all*k;return w}
// one scoop of it. r, r2: two numbers from 0 to 1
export function scoopOf(at,deep,r,r2){const w=inGround(at,deep);for(const k in w)if((r-=w[k])<0)return k==='clay'?at.clay>.5?clayOf(at.x,at.z,at.sea):clay(at.x,at.z,at.sea,r2):k;return'earth'}
// Stones that running water and waves have washed out, on top of what looseAt finds. tries: how many more there can be in each square. odds: the chance of each right at the water
export const WASHED={tries:2,odds:.75};
// edge(x,z) is 1 at the water, falling to 0 where the bank ends
export function washedAt(i,j,here,edge){const L=[];for(let n=0;n<WASHED.tries;n++){const q=40+n*6,x=(i+.05+.9*h1(i,j,q))*CELL,z=(j+.05+.9*h1(i,j,q+1))*CELL;if(h1(i,j,q+2)<WASHED.odds*edge(x,z)&&here(x,z))L.push({k:'stone',x,z,a:h1(i,j,q+3)*6.283,s:.7+.6*h1(i,j,q+4),key:i+','+j+'w'+n})}return L}
// And more of them where you would look for stones (Vin: "rocks down by streams easily"): beside water that runs, and on and under steep ground, where they have rolled down. Their own keys, so nothing that was there before has moved.
// tries: how many more there can be in each square. river, steep: the chance of each right at the water, and under ground as steep as slope[1]; none under slope[0]. reach: how far down from it they roll, in metres
export const STONY={tries:7,river:.9,steep:.8,slope:[.32,.7],reach:4};
// runs(x,z): 1 at running water, falling to 0 where the bank ends. steep(x,z): the steepest slope within reach uphill. bare(x,z): how much of it is clay, as that buries them
export function stonyAt(i,j,here,runs,steep,bare){const L=[],S=STONY;let most=0;for(let n=0;n<S.tries;n++){const q=100+n*6,x=(i+.05+.9*h1(i,j,q))*CELL,z=(j+.05+.9*h1(i,j,q+1))*CELL,r=h1(i,j,q+2);if(!n)most=Math.max(0,Math.min(1,(steep(x,z)-S.slope[0])/(S.slope[1]-S.slope[0])));const k=Math.max(S.river*runs(x,z),S.steep*most);if(r<k&&r<k*(1-bare(x,z))&&here(x,z))L.push({k:'stone',x,z,a:h1(i,j,q+3)*6.283,s:.7+.7*h1(i,j,q+4),key:i+','+j+'r'+n})}return L}

/* ---------------- a spear held in the fire ---------------- */
// Seconds over the flames until the point is hard, and until it is only a burnt stick. Fire makes wood a little harder but about a third easier to break (Ennos and Chan 2016), so it hits better and now and then it snaps (snap in THINGS)
export const HARDEN=[6,13];

/* ---------------- dying ----------------
   A character dies for good. The world goes on without them: their camp, their body and what was on it stay where they are */
// camp: nobody new starts within this of an old camp or body. people: nor of another player. table: coming down from the table is kept off an old camp too, until it has been found on foot.
// found: how near you have to walk to know it again. out: how far off the next one is offered a start, at first. All in the game's units (22 m)
/* ---------------- breathing space ----------------
   Vin's rule: a hunter that catches you eats you, but there mustn't be one round every corner, and there has to be some respite. So all of this is about how many there are and how often they try, never about how hard they bite.
   few: how many of the animals that would take on a person there are, as a share of the numbers in cast.js, on land and in or beside fresh water. Every kind of hunter ever found was put in, so between them they filled the rivers.
        A piece of country feeds few big hunters: in living parks they are a small part of the weight of what they eat (Hatton and others 2015). Crocodiles can be thick on a river, so that one is for the sake of the game
   counts: an animal that attacks this many times out of 100 meetings (humans.js) is one of the lesser ones, which go by some, or one of the big ones, which go by few
   strange: something new and upright is not on any hunter's menu yet. For so many seconds none sets out after somebody new, then they do so more and more, from a share of the usual to all of it. Living hunters are wary of what they have never seen; how long for is a guess
   gap: seconds after one gives up on you before another starts, and before the same one does. again: seconds a plant eater leaves you be once it has knocked you away. warned: seconds you have to back off in
   water: everybody starts with water they can drink this near, in map units (22 metres each), if there is any to be had, and looking at it */
/* ---------------- fight, or get away ----------------
   Vin's rule: not everything needs to be dangerous, and what is hunted should mostly run. An animal that can leave, leaves: being hurt worse is a bad bargain for anything that has to live on afterwards.
   There is no list of fighters. It comes from how each kind takes to a person (humans.js), what it weighs, and how it is placed:
   angry(): the chance that one you have hurt turns on you. mood: how often its kind warns or attacks, 0 to 1. kg: its weight. heavy: one of this weight or more thinks nothing of a person, and lighter ones think twice. far: a blow from further off than this, in metres, has nobody beside it to turn on, so it runs from it.
            young: added for young beside it, or in the mating season. stuck: added for one with no way out. spent: what is left of the chance in one that is nearly done for
   bluff: most charges by living plant eaters that want to be left alone stop short. hungry: below this a hunter isn't hunting, as a fed lion lies among its prey. peckish: how hungry a small one has to be to join the others in mobbing you (mob.js).
   doubt(): a hunter that has crept up weighs you once before it commits, and mostly knows nothing about you. Its chance of thinking better of it: base, with its weight against yours, and more if you have turned to face it, hold a weapon or fire, or have company. Less if you run or are hurt, and less the hungrier it is.
            People who live among lions, tigers and bears are told to face them and not to run, for this reason. The numbers are all guesses */
export const TEMPER={heavy:400,far:5,thrown:.35,young:.35,stuck:.3,spent:.3,bluff:.65,hungry:.3,peckish:.55,base:.15,light:.25,faced:.28,armed:.15,fire:.3,mates:.15,ran:.3,hurt:.2,starved:.35};
export const angry=({mood,kg,d=0,touchy=0,stuck=0,left=1})=>{const T=TEMPER,k=Math.min(1,Math.sqrt(Math.max(0,kg)/T.heavy));return mood<=0&&!stuck?0:Math.min(.9,Math.max(0,(mood*k*(d>T.far&&!stuck?T.thrown:1)+(mood>0?T.young*touchy*k:0)+(stuck?T.stuck*k:0))*(left<.45&&!stuck?T.spent:1)))};
export const wants=hunger=>Math.max(0,Math.min(1,(hunger-TEMPER.hungry)/(1-TEMPER.hungry)));
export const doubt=({kg,hunger=.6,faced=0,armed=0,fire=0,mates=0,ran=0,hp=1})=>{const T=TEMPER;return Math.min(.85,Math.max(.03,T.base+T.light*(1-Math.min(1,kg/T.heavy))+T.faced*faced+T.armed*armed+T.fire*fire+T.mates*Math.min(2,mates)-T.ran*ran-T.hurt*(1-hp)-T.starved*Math.max(0,hunger-.6)))};
export const RESPITE={few:{land:.11,shore:.08},some:{land:.35,shore:.3},apart:1,counts:[4,15],strange:{none:90,from:.15,all:3*DAY},gap:[45,90],same:[120,220],again:90,warned:4,water:.5};
export const daring=alive=>{const s=RESPITE.strange;return alive<s.none?0:s.from+(1-s.from)*Math.min(1,(alive-s.none)/(s.all-s.none))};
export const LIVES={camp:10,people:6,hunter:1.6,table:4,found:.7,out:[12,24],home:[1.8,5],
  flesh:2.5*DAY,  // seconds until a body nothing has been at is down to bones. About right for a small body in the heat, with insects at it; a guess
  bodies:40,      // how many are kept
  marks:40,       // how many old fires, and how many of your bodies, there can be to find again
  wild:6,smoke:6, // how many wild fires are remembered, and how far off you notice one, in map units of 22 m
  stars:4,star:10*DAY, // how many stones you saw come down are pointed out, and for how long
  plume:20,       // the same for one with a tall column of smoke over it
  reach:5};       // metres you have to get to a body of yours before it counts as found
// what doesn't last on a body: soft food, fat and anything wet. Stone, bone, clay and wood are still there when the rest has gone
export const SOFT=['beetle','seed','shoot','redseed','yellowseed','nut','soakseed','blood','green','crimson','plum','tallow','grease','oil','jelly','cup','badcup','embers','torch','hide','bighide'];
export const remains=p=>p.meat>.6?'fallen':p.meat>.02?'gnawed':'bones';
/* Being picked up. A hunter heavy enough, with a jaw broad enough, held high enough, lifts you off your feet with the killing bite and shakes you, as crocodiles and big dogs do.
   That these animals shook what they caught is a guess from how they are built. The rest pull you down where you stand */
export const GRAB={
  kg:2.4,         // how many times your weight it has to be
  jaw:.19,        // metres across the back of its jaws
  head:1.1,       // metres up it carries its head
  odds:.25,       // how often one that could lift you does. The rest of the time it pulls you down where you stand
  room:3,         // metres of clear height it needs over you
  you:64,         // kilograms of you with nothing on you, for an ordinary build
  rise:.5,shake:.75,toss:2.3,land:3.05, // seconds from the bite until you are off the ground, being shaken, let go of, and down
  beats:1.9,      // shakes a second
  dark:[2.6,3.05],end:3.5, // when it goes dark, and when you rise into the sky view
  calm:{dark:[1.1,2],end:2.5}}; // the same with motion turned down on the phone, or in AR: a slow lift and no shaking
export const heave=(kg,jaw,head,you)=>kg>=you*GRAB.kg&&jaw>=GRAB.jaw&&head>=GRAB.head;
// Which of the things you could do comes first, lowest first. first: a fire that wants wood, and at 2 what gets you back on your feet. top: can't wait. now: what this place is for, such as cooking at a fire. low: there to do at any time, so it never crowds out anything rarer. idea: something you could make. w: what it's done with, '*' for whatever suits the moment
export const rank=(o,held)=>o.first?-1-o.first:o.top?-1:o.now?-.5:o.low?4:o.idea?3:o.w==='*'||o.w&&o.w===held?0:o.w?2:1;
// Things there is no call to make when you have, or have beside you, one of these: the same or better at the same job
const SPEARS=['spear','hardspear','heartspear','bonespear','tuskspear','copperspear','bigspear'];
export const OUTDOES={...Object.fromEntries(SPEARS.map((k,i)=>[k,SPEARS.slice(i)])),mask:['mask'],line:['line'],rod:['rod'],leister:['leister'],net:['net'],harpoon:['harpoon'],castnet:['castnet'],noose:['noose'],lure:['lure'],firesticks:['bowdrill'],/* metal is worth having whatever else there is */copperspear:['copperspear'],bellows:['bellows']};
// Camp jobs he does without being told. camp, near: how close a live fire has to be, and how far off he'll see to things, in metres. tidy: the same for clearing up meat. laid: seconds he leaves be what was only just put down. wait: seconds you've stood still with your hands off before he starts. soon: the same at a carcass. next: between one job and the next. eat, starving: how empty he is when he eats, and when eating comes before all else. cooks: pieces he has done, or on the fire, before he dries the rest, if there is a frame to dry it on. keeps: how many he holds on to when he puts food by. low: how long a fire has left, in seconds, when he'll burn the last of the wood on it. swift: he stops loading himself up when it would cut his pace to this much
// splits: how many split logs he keeps ready. carry: his kit, besides one of each tool (kitTools), which stays on him and is topped up from the stash: enough for a splint, a bandage and a fire. again: seconds before he looks to his kit again. scoop: how many of each he picks up by himself as he walks by, so that he always has some and is never weighed down. arm: how far he reaches for them, in metres
// Vin's rule: he does more or less everything himself, unless it uses up a lot or it is part of the game to do it: finding things out, going places, hunting, painting, what to build and where, and anything that can't be undone. So a new option gets self() in camp.js unless it is one of those.
// guts: how many lots he keeps for bait. gather: up to how many of each he takes himself when you stand still beside it. aside: what must be left after making something small for the fire. bait: how many pieces of food he keeps before he baits a trap. chilly: how cold he is when he puts on what he has to wear. ember: how low what he carries burns before he feeds it
// When friends stand at one camp they take turns at what they do by themselves, turn seconds each, or both would use the same sticks before either heard of the other. at: the time in seconds, n: your number, all: everyone's there
export const myTurn=(at,n,all,turn=CHORES.turn)=>{const L=[...new Set([n,...all])].sort((a,b)=>a-b),w=at/turn;return L.length<2||Math.floor(w)%L.length===L.indexOf(n)&&w%1<.6};
// Two people have changed the same store. was: how it stood before the other one's change, now: how they left it, mine: how it stands here. Both changes count
export function both_(was,now,mine){const out={};for(const k of new Set([...Object.keys(was),...Object.keys(now),...Object.keys(mine)])){const n=Math.max(0,(mine[k]||0)+(now[k]||0)-(was[k]||0));if(n>0)out[k]=n}return out}
export const sameBag=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>(a[k]||0)===(b[k]||0));
// the same for food, which goes by what each piece is. was: the names of what was there
export const foodKey=p=>typeof p==='string'?p:(p.from||p.k)+'.'+(p.c||0)+(p.s||'');
export function bothFood(was,now,mine){const left=[...was],add=[],out=[...mine];for(const p of now){const i=left.indexOf(foodKey(p));i<0?add.push(p):left.splice(i,1)}for(const k of left){const i=out.findIndex(p=>foodKey(p)===k);if(i>=0)out.splice(i,1)}return[...out,...add]}
export const kitTools=['knife','axe','copperblade','copperhead','thrower','bowdrill','firesticks','bowl','waterskin','needle',/* his fishing things weigh next to nothing (Vin: "the lure I should keep on me") */'rod','line','lure'];
/* bugs (Vin: there were many round the camp and he ignored them). far: how near one has to be, to him and to the fire, for him to see it and go after it by himself, in metres, and dark: how much less at night. every: seconds between two hunts, so that there is time to press something. pile: how many he keeps lying by the fire for bait, and roasted: how many cooked ones are enough to have about */
export const HUNT={far:9,dark:.6,every:3,miss:2,pile:6,roasted:30,ring:[2,2.5,3,3.6]};
export const CHORES={guts:2,turn:2,gather:{stick:3,stone:4,flint:2,fibre:6,bone:1,tusk:1},aside:{stick:3,fibre:5},bait:3,chilly:.25,/* how hot before he sheds clothes, how cool before they go back on, and what counts as warm */hot:.8,cooler:.55,sultry:.1,ember:.35,scoop:{stick:6,stone:4,flint:2,fibre:6},arm:1,again:90,splits:6,carry:{stick:3,stone:3,fibre:5,flint:1,tinder:1,kindling:1,hook:1,gorge:2},camp:6,near:4,tidy:6,laid:20,wait:2.5,soon:1.2,next:.7,/* pace: seconds longer he waits for each metre to a job. rest: how long he is left alone, after you took him off them, before he starts again. pause: how soon after the last one that still counts as taking him off */pace:.4,rest:60,pause:4,eat:.5,starving:.25,cooks:3,gets:6,passing:2,late:44,putby:20,reach:15,plenty:30,keeps:3,low:120,swift:.76,hides:2,sinew:6,racks:3};
// the tools he makes for himself at camp when he has what they take, best first
export const TOOLS=['knife','axe','bowl','tuskspear','bonespear','spear','needle','rod','line','waterskin'];
// The clothes he sews for himself, one for each part of him that has nothing on it. What slows you down, takes a lot of hide or is only to look at is up to you, and comes up at your fire once you have what it takes
export const SEWS=['cloak','shoes','hood','leggings'],TAILOR=['shirt','coat','plated','clawneck','beadneck','toothband','skullhat'];
/* ---------------- meat at the fire ----------------
   Meat lying round a fire brings in what eats it, though it is afraid of the fire (Vin). Meat cooking does too, but far less, as you can't help cooking. The smoke draws nobody: animals keep away from that.
   every: seconds between sniffs. odds: the chance each time that a starving one right by it sets out. cook: how much meat on the fire counts for, beside the same lying about. warm: how much further meat by a fire can be smelt than a piece lying cold. most: how much further a heap of it can be smelt. hunger: how empty it has to be
   dare: how many of them a fire burning well still keeps off. nerve: how many seconds one stands the heat before the fear of it wins. gap: seconds of peace afterwards. All guesses. Somebody new is let off as with any hunter (daring) */
export const DRAWN={every:4,odds:.4,cook:.35,warm:2.5,most:2,hunger:.35,dare:.6,nerve:45,gap:[150,300]};
// what: how many pieces of meat lie about, on: how many are on the fire. far: how much further they can be smelt than one cold piece. pull: how much they tempt
export const temptation=(what,on)=>{const n=what+on*DRAWN.cook;return n?{far:DRAWN.warm*Math.min(DRAWN.most,Math.sqrt(Math.max(1,what+on))),pull:Math.min(1,n)}:null};
// the chance that one smells it and comes. d: how far off it is, as a share of how far it carries. fuel: seconds the fire has left
export const drawnBy=(t,hunger,d,fuel,alive)=>!t||d>=1||hunger<DRAWN.hunger?0:DRAWN.odds*t.pull*Math.min(1,hunger)*(1.1-d)*(1-DRAWN.dare*Math.min(1,fuel/45))*daring(alive);

/* ---------------- short lists ----------------
   Vin: the menus were too long, and three at a time is good. Things of one sort are folded into one entry, which opens a short list of them. What goes with the thing in your hand stays out of the fold, and so does anything he is about to do himself. Nothing is lost by it: it is all one press further in.
   FOLDS: what the entry says, and what goes in it */
// The build menu (Vin): everything you could make or put up this minute, as pictures, always in the same place in the round menu. What belongs at a camp comes first, then gear, then odds and ends. names: a word or two under each picture
// What furnishes a home has a page of its own in the build menu, or it would crowd out the rest
export const FURNISH='Furniture',ROOM={beds:['bed','logbed','bonebed','hammock'],items:['seat','bench','chair','bonechair','table','bonetable','stonetable','lamp','mat','rug','bigrug','shelf','rattle']};
export const BUILD='Build or make',BUILDS={order:['plan','move','walls','tent','hut','fire','heap',...ROOM.beds,'basket','sled','raft','coracle','float','stash','pitstore',...ROOM.items,'stonepile','logpile','strips','rack0','rack1','snare','snare1','deadfall0','deadfall1','deadfall2','pit','trench'],last:['split','fibre','stick','twigs','kindling','tinder','cord','gorge'],names:{plan:'Mark out a hut',move:'Move things',walls:'Walls and floors',heap:'Small fire',rack0:'Dry a hide',rack1:'Dry a thick hide',strips:'Curing rack',coat:'Thick hides',plated:'Hides with plates',spear:'Sharp spear',javelin:'Flint spear'}};
export const builds=L=>{const at=k=>{const i=BUILDS.order.indexOf(k),j=BUILDS.last.indexOf(k);return i>=0?i:j>=0?200+j:100};return[...L].sort((a,b)=>at(a.k)-at(b.k)).map(r=>({...r,n:BUILDS.names[r.k]||r.n}))};
export const FOLDS=[[BUILD,o=>o.idea||o.mk],['Add to the fire',o=>/^(Put|Add) .* (on the (fire|embers)|to the cold pile)$/.test(o.n)],['Take some fire',o=>/^(Light (a stick|the (bark|fibre))$|Lay the .* in the embers|Wrap some embers|Char a )/.test(o.n)],['Put something on show',o=>/^Set out /.test(o.n)],['Dance or make music',o=>/^(Dance|Sing$|Knock out|Play the flute$)/.test(o.n)],['Paint yourself',o=>/^Paint yourself /.test(o.n)]];
// what is said of one of them inside the list, where the heading has said the rest
export const within=n=>{const t=n.replace(/^(?:Put|Add) (.*) (?:on the (?:fire|embers)|to the cold pile)$/,'$1').replace(/^(Make|Set out the|Paint yourself with) /,'');return t[0].toUpperCase()+t.slice(1)};
const LOGS=/ (stick|split log|log|handful of twigs) /;
export function fold(L,held){const out=[],G=new Map;for(const o of L){const i=o.first||o.top||o.auto||held&&o.w===held?-1:FOLDS.findIndex(f=>f[1](o));if(i<0){out.push(o);continue}if(!G.has(i)){const g={n:FOLDS[i][0],of:[]};G.set(i,g);out.push(g)}G.get(i).of.push(o)}
  return out.map(g=>!g.of?g:g.of.length<2?g.of[0]:{...g,of:[...g.of].sort((a,b)=>LOGS.test(b.n)-LOGS.test(a.n))}).sort((a,b)=>best(a,held)-best(b,held))}
const best=(o,held)=>o.of?Math.min(...o.of.map(q=>rank(q,held))):rank(o,held);
// The first few go on the screen. He does one job at a time, so only the next one has a place there, and it always has one. Seeing to a broken leg (first: 2) never gives up its place
// Vin: "the menu should disappear while you're moving". t is how long you have been walking, or below 0 how long you haven't. A step or two leaves the list alone, and so does a pause of a moment. v is the speed below which you aren't getting anywhere
export const ROAM={v:.004,go:.3,back:.25},away=(was,t)=>was?t>-ROAM.back:t>=ROAM.go;
export function front(L,n){const i=L.findIndex(o=>o.auto),top=[],rest=[];L.forEach((o,j)=>(top.length<n-(i>j?1:0)&&(!o.auto||j===i||o.first>1)?top:rest).push(o));return[top,rest]}
// Longer lists come a page at a time
export const PAGE=6,page=(L,more,n=PAGE)=>L.length<=n?L:[...L.slice(0,n-1),more(L.slice(n-1))];
// What you could hold, by sort. Anything not named is for making things with
export const SORTED=[['Tools and weapons',['bigspear','copperspear','copperblade','copperhead','harpoon','leister','rod','line','lure','net','castnet','gillnet','noose','fishtrap','tuskspear','bonespear','javelin','heartspear','hardspear','spear','thrower','axe','knife','bowl','waterskin','hidepack','dagger','toothclub','bolas','sling','whistle','flute','drum','mask']],['For the fire',['torch','embers','made','bowdrill','firesticks','tinder','kindling','stick','twigs','bark','log','split','core','punk','crust','knob','jelly','resin','gum','tallow','grease','oil','charcoal','bellows']],['Food and seeds',['food',...Object.keys(SEEDS),'soakseed','cup','badcup']],['Hides and clothes',['hide','bighide','rawhide','bigrawhide','cape','cloak','coat','shirt','plated','leggings','shoes','hood','toothband','skullhat','clawneck','beadneck']]],REST='Things to make with';
export function sorted(L){const G=[...SORTED.map(q=>[q[0],[]]),[REST,[]]];for(const h of L){const i=SORTED.findIndex(q=>q[1].includes(h.k));G[i<0?G.length-1:i][1].push(h)}return G.filter(q=>q[1].length)}
// What his kit is short of that the stash has, as [thing, how many]. One spear for stabbing is enough, and the best there is. Those for throwing are made up to five (ARMS). own: how many of each he keeps
export function kitWants(bag,box,own=CHORES.carry){const L=[];for(const k of kitTools)if(!bag[k]&&box[k]>0&&!(k==='line'&&(bag.rod||box.rod>0))&&!OUTDOES[k]?.some(q=>q!==k&&(bag[q]||box[q]>0)))L.push([k,1]);if(!SPEARS.some(k=>bag[k]&&!ARMS.of.includes(k))){const k=SPEARS.slice(0,-1).reverse().find(k=>box[k]>0&&!ARMS.of.includes(k));if(k)L.push([k,1])}let left=ARMS.most-arms(bag);for(const k of ARMS.of){const n=Math.min(left,box[k]||0);if(n>0){L.push([k,n]);left-=n}}for(const k in own){const n=Math.min(own[k]-(bag[k]||0),box[k]||0);if(n>0)L.push([k,n])}return L}
