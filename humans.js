// How every kind takes to a person on foot. One line per group of animals that would act alike, then a few words on why.
// Nobody has ever seen one of these meet a human, so all of it is worked out. "from" says what from:
//   fossil: the fossils show something that bears on it, such as weapons, stomach contents or animals that died together
//   living: from living animals of the same size, build and way of life
//   guess:  so little of the animal is known that it is rated like its nearest relatives
// awake: out of 100 meetings, how many times it [runs or hides, takes no notice, stands and warns you off, attacks]
// at:    how close you get before it decides, in metres
// how:   the way it gets away or stands its ground (see meets() in life.js)
// pack:  how much likelier an attack gets for each of its own kind close by
// night: Out of 100 nights near your camp, how often it [comes for your food, goes for you]. The first is used now, for food left in a basket (camp.js); the second waits for sleeping
// food:  what it would take
const RATED=[
{of:'Uatchitodon',awake:[30,25,45,0],at:3,how:'fang',pack:0,night:[30,0],food:'meat and eggs',from:'guess',why:'Rated like the living beaded lizards: slow, sure of itself, and best left alone.'},
{of:'Microzemiotes',awake:[85,15,0,0],at:1.5,how:'bolt',pack:0,night:[25,0],food:'grubs',from:'living',why:'It fits in your palm, and hides from you unless you put a hand or a foot on it.'},
/* ---------------- hunters on land ---------------- */
{of:'Postosuchus Teratosaurus Polonosuchus Smok Vivaron Rauisuchus',awake:[2,23,20,55],at:17,how:'stalk',pack:0,night:[60,45],food:'meat',from:'fossil',why:'Top hunters, and you are the size of their usual prey. Stomach contents and droppings show big animals eaten bones and all.'},
{of:'Fasolasuchus',awake:[0,35,5,60],at:19,how:'stalk',pack:0,night:[45,45],food:'meat',from:'living',why:'Nothing on land frightens it. You might be too small to bother with, as a rabbit is to a lion.'},
{of:'Liliensternus Gojirasaurus Zupaysaurus',awake:[8,27,20,45],at:17,how:'stalk',pack:12,night:[70,35],food:'meat',from:'living',why:'Longer than you are tall and about your weight or more. Big enough to try, light enough to be careful.'},
{of:'Coelophysis',awake:[45,35,8,12],at:13,how:'stalk',pack:20,night:[90,20],food:'meat and fish',from:'fossil',why:'Only about 20 kg, so one alone keeps its distance. Hundreds died together, but whether they hunted together is a guess. Here, numbers make them bold.'},
{of:'Tawa Notatesseraeraptor Lophostropheus Camposaurus Chindesaurus Lucianovenator',awake:[48,34,8,10],at:13,how:'stalk',pack:16,night:[85,18],food:'meat and fish',from:'living',why:'About the weight of a medium dog. Wary of something as tall as you, less so in company.'},
{of:'Lepidus Caseosaurus',awake:[52,34,6,8],at:12,how:'stalk',pack:14,night:[80,14],food:'meat and fish',from:'guess',why:'Known from scraps, so rated like Coelophysis.'},
{of:'Daemonosaurus Powellvenator',awake:[62,28,6,4],at:11,how:'bolt',pack:10,night:[85,8],food:'meat and eggs',from:'living',why:'A fox-sized hunter. It would rather have your dinner than you.'},
{of:'Procompsognathus Pendraig',awake:[80,18,2,0],at:9,how:'bolt',pack:3,night:[90,3],food:'meat, eggs and scraps',from:'living',why:'Chicken-sized. Runs from you by day and picks over your camp by night.'},
{of:'Ornithosuchus',awake:[22,33,20,25],at:13,how:'stalk',pack:0,night:[75,25],food:'meat',from:'living',why:'A strong-jawed hunter lighter than you. It might chance it if hungry.'},
{of:'Riojasuchus',awake:[55,30,10,5],at:10,how:'bolt',pack:0,night:[80,8],food:'meat',from:'living',why:'Too small to take you on, quick to take a carcass.'},
{of:'Redondavenator',awake:[18,34,14,34],at:14,how:'stalk',pack:0,night:[70,28],food:'meat',from:'guess',why:'A big, fast member of the crocodile line. Only a snout and shoulder are known.'},
{of:'Trucidocynodon',awake:[45,27,22,6],at:11,how:'bolt',pack:8,night:[90,10],food:'meat',from:'living',why:'Built and sized like a dog. Shows its teeth before it uses them.'},
{of:'Hesperosuchus Saltoposuchus Pseudhesperosuchus Dromicosuchus',awake:[78,20,2,0],at:12,how:'bolt',pack:3,night:[85,3],food:'meat and eggs',from:'living',why:'Slim and fast, like a small fox. Its answer to anything large is to run.'},
{of:'Hemiprotosuchus Coloradisuchus Erpetosuchus',awake:[86,14,0,0],at:8,how:'bolt',pack:0,night:[75,1],food:'meat scraps and grubs',from:'living',why:'Cat-sized or smaller, and you are a giant to it.'},
{of:'Dromomeron Saltopus',awake:[93,7,0,0],at:9,how:'bolt',pack:0,night:[55,0],food:'grubs and scraps',from:'living',why:'All legs and no weapons. It runs.'},
{of:'Scleromochlus',awake:[97,3,0,0],at:5,how:'bolt',pack:0,night:[35,0],food:'grubs',from:'living',why:'Small enough to sit in your hand. Gone before you see it.'},
/* ---------------- in and beside the water ---------------- */
{of:'Smilosuchus Redondasaurus Brachysuchus',awake:[2,43,13,42],at:9,how:'ambush',pack:0,night:[50,40],food:'meat and fish',from:'living',why:'Longer than most crocodiles that kill people today, with a skull made for large prey. Stay back from the water’s edge.'},
{of:'Machaeroprosopus Leptosuchus Angistorhinus',awake:[5,48,14,33],at:8,how:'ambush',pack:0,night:[50,32],food:'meat and fish',from:'fossil',why:'Croc-sized and croc-shaped. A phytosaur tooth was found broken off in the leg of a much bigger hunter.'},
{of:'Nicrosaurus',awake:[4,38,20,38],at:11,how:'ambush',pack:0,night:[60,38],food:'meat',from:'fossil',why:'Its deep snout and longer legs suggest it hunted on land more than its relatives did.'},
{of:'Protome Pravusuchus',awake:[15,50,13,22],at:7,how:'ambush',pack:0,night:[45,22],food:'meat and fish',from:'guess',why:'Little is known beyond the skull, so rated like a middling crocodile.'},
{of:'Rutiodon Mystriosuchus',awake:[38,50,8,4],at:7,how:'slip',pack:0,night:[55,6],food:'fish',from:'living',why:'A thin snout for catching fish, like a gharial’s. Those rarely trouble people.'},
{of:'Parasuchus Wannia',awake:[45,43,8,4],at:7,how:'slip',pack:0,night:[50,8],food:'fish and meat',from:'living',why:'Small for a phytosaur. Slides into the water as small crocodiles do.'},
{of:'Cyclotosaurus',awake:[14,62,6,18],at:5,how:'ambush',pack:0,night:[25,14],food:'fish',from:'living',why:'It lies still and snaps at what comes close. Step on the wrong bit of river bed and that is you.'},
{of:'Anaschisma Metoposaurus Panthasaurus',awake:[24,68,2,6],at:4,how:'ambush',pack:0,night:[15,4],food:'fish',from:'living',why:'Huge, flat and slow. It lies still and hopes you walk past.'},
{of:'Gerrothorax Apachesaurus Plagiosaurus Pelorocephalus Compsocerops Kuttycephalus',awake:[52,47,0,1],at:4,how:'slip',pack:0,night:[15,0],food:'fish',from:'living',why:'Sits tight, then slides off into deeper water, like a giant salamander.'},
{of:'Chinlestegophis Rileymillerus Funcusvermis',awake:[92,8,0,0],at:3,how:'slip',pack:0,night:[8,0],food:'grubs',from:'living',why:'A small, soft burrower. It hides.'},
{of:'Vancleavea',awake:[72,22,6,0],at:5,how:'slip',pack:0,night:[45,1],food:'fish',from:'living',why:'Armoured, but otter-sized, and safer in the water.'},
{of:'Tanystropheus',awake:[48,46,6,0],at:9,how:'slip',pack:0,night:[40,1],food:'fish',from:'fossil',why:'It has seen you coming from up there. That long neck is easily bitten through, as fossils show, so it backs off.'},
{of:'Tanytrachelos Pachystropheus Endennasaurus',awake:[90,10,0,0],at:5,how:'slip',pack:0,night:[30,0],food:'fish and shellfish',from:'living',why:'Small swimmers. In they go.'},
/* ---------------- plant-eaters, large to small ---------------- */
{of:'Camelotia Lessemsaurus Ingentia Schleitheimia Melanorosaurus Riojasaurus',awake:[4,72,24,0],at:9,how:'charge',pack:0,night:[20,0],food:'plants and seeds',from:'living',why:'Weighs tonnes and hardly cares about you, much like an elephant. Crowd it and it will move you out of the way.'},
{of:'Plateosaurus Ruehleia Plateosauravus Eucnemesaurus Tuebingosaurus Kholumolumo',awake:[10,65,25,0],at:10,how:'charge',pack:0,night:[25,0],food:'plants and seeds',from:'fossil',why:'Big, with a heavy thumb claw. Not very scared of a human, and not one to be pushed.'},
{of:'Blikanasaurus Meroktenos',awake:[18,60,22,0],at:10,how:'charge',pack:0,night:[20,0],food:'plants and seeds',from:'guess',why:'Known mostly from thick leg bones. Too heavy to run far, so it holds its ground.'},
{of:'Efraasia Coloradisaurus Macrocollum Issi Sefapanosaurus Musankwa Jaklapallisaurus',awake:[55,35,10,0],at:12,how:'bolt',pack:0,night:[35,0],food:'plants and seeds',from:'living',why:'Cow to pony sized, and hunted. Keeps well away, as deer do.'},
{of:'Unaysaurus Nambalia Thecodontosaurus Pantydraco Asylosaurus',awake:[82,18,0,0],at:13,how:'bolt',pack:0,night:[45,0],food:'plants, seeds and grubs',from:'living',why:'Small, light and on everyone’s menu. Runs early.'},
{of:'Guaibasaurus',awake:[70,28,2,0],at:12,how:'bolt',pack:0,night:[55,2],food:'plants, seeds and scraps',from:'guess',why:'Nobody is sure what it ate. Rated as a wary eater of most things.'},
{of:'Silesaurus Eucoelophysis Kwanasaurus Sacisaurus Technosaurus Soumyasaurus',awake:[86,14,0,0],at:13,how:'bolt',pack:0,night:[55,0],food:'seeds and grubs',from:'living',why:'As slender as a small antelope, and as nervous.'},
{of:'Poposaurus',awake:[34,46,16,4],at:13,how:'charge',pack:0,night:[50,6],food:'meat and plants',from:'living',why:'Tall, quick and strong. What it ate is argued over, so it is rated between the two.'},
{of:'Shuvosaurus Effigia',awake:[64,26,10,0],at:14,how:'charge',pack:0,night:[50,0],food:'seeds, plants and eggs',from:'living',why:'Built like an ostrich. Ostriches run first, but a cornered one kicks.'},
{of:'Lisowicia',awake:[2,78,18,2],at:9,how:'charge',pack:0,night:[15,0],food:'plants',from:'living',why:'Elephant heavy. You are not worth looking up for, until you get too close.'},
{of:'Placerias Pentasaurus Moghreberia',awake:[10,42,38,10],at:10,how:'charge',pack:0,night:[30,3],food:'plants and roots',from:'fossil',why:'Tusks, a tonne or so of weight, and probably a hippo’s patience. Give it room.'},
{of:'Jachaleria',awake:[24,56,20,0],at:10,how:'charge',pack:0,night:[30,0],food:'plants and roots',from:'living',why:'No tusks, but still the weight of a cow.'},
{of:'Scalenodontoides',awake:[42,34,24,0],at:9,how:'charge',pack:0,night:[60,1],food:'plants, roots and seeds',from:'living',why:'A heavy badger of an animal. Grumbles, bluffs, then leaves.'},
{of:'Hyperodapedon',awake:[32,40,28,0],at:7,how:'charge',pack:0,night:[40,0],food:'plants and roots',from:'living',why:'Slow and barrel-shaped with a beak like shears. It can’t outrun you, so it faces you.'},
{of:'Trilophosaurus Spinosuchus',awake:[55,27,18,0],at:9,how:'charge',pack:0,night:[35,0],food:'plants and seeds',from:'living',why:'Like a big iguana: away if it can, and a lashing tail if it can’t.'},
{of:'Malerisaurus',awake:[84,16,0,0],at:9,how:'bolt',pack:0,night:[40,0],food:'grubs and eggs',from:'living',why:'A slim, long-necked runner with nothing to fight with.'},
/* ---------------- armour ---------------- */
{of:'Desmatosuchus',awake:[4,46,50,0],at:7,how:'swing',pack:0,night:[40,0],food:'roots and grubs',from:'fossil',why:'Shoulder spikes as long as your forearm. It has no need to run, and will swing them if you crowd it.'},
{of:'Longosuchus Lucasuchus Rioarribasuchus Garzapelta Tecovasuchus Sierritasuchus Venkatasuchus Paratypothorax',awake:[8,46,46,0],at:7,how:'swing',pack:0,night:[40,0],food:'roots and grubs',from:'fossil',why:'Plated and spiked. It hunkers down and turns its spikes towards you.'},
{of:'Typothorax Calyptosuchus Scutarx Stagonolepis Adamanasuchus Aetosauroides Apachesuchus Kocurypelta',awake:[14,48,38,0],at:7,how:'swing',pack:0,night:[45,0],food:'roots and grubs',from:'fossil',why:'Armoured like a tank, so it mostly carries on digging. Pressed, it drops flat and sits it out.'},
{of:'Neoaetosauroides Redondasuchus Aetobarbakinoides Chilenosuchus',awake:[34,32,34,0],at:7,how:'hunker',pack:0,night:[45,0],food:'grubs and roots',from:'living',why:'Pig-sized armour. Might trot off, might clamp down like an armadillo.'},
{of:'Aetosaurus',awake:[40,26,34,0],at:7,how:'hunker',pack:0,night:[45,0],food:'grubs and roots',from:'fossil',why:'Small and plated. Over twenty died in one heap, so they may have huddled together.'},
{of:'Coahomasuchus Stenomyti Stegomus',awake:[44,22,34,0],at:7,how:'hunker',pack:0,night:[45,0],food:'grubs and roots',from:'fossil',why:'Small enough that big hunters swallowed them: one was found inside a Postosuchus. Runs, or clamps down.'},
{of:'Doswellia',awake:[40,40,20,0],at:6,how:'hunker',pack:0,night:[40,1],food:'fish and grubs',from:'living',why:'Long, low and boxed in armour. Not fast, not fussed.'},
{of:'Acaenasuchus Revueltosaurus',awake:[66,16,18,0],at:7,how:'hunker',pack:0,night:[45,0],food:'plants, roots and grubs',from:'living',why:'Dog-sized with bony plates. Dashes for cover, and hunkers down if there is none.'},
{of:'Proganochelys',awake:[0,20,80,0],at:4,how:'shell',pack:0,night:[20,0],food:'plants',from:'fossil',why:'It can’t run and can’t pull its head in, so it tucks its spiky neck down and waits.'},
{of:'Proterochersis Palaeochersis Waluchelys Thaichelys',awake:[0,18,82,0],at:4,how:'shell',pack:0,night:[20,0],food:'plants',from:'living',why:'A tortoise. It stops, tucks in and waits for you to get bored.'},
/* ---------------- small reptiles ---------------- */
{of:'Hypsognathus Leptopleuron Scoloparia',awake:[62,14,24,0],at:4,how:'hunker',pack:0,night:[40,0],food:'plants and seeds',from:'fossil',why:'Runs for its hole. Caught in the open, it flattens and shows its cheek spikes, as horned lizards do.'},
{of:'Libognathus Soturnia',awake:[90,10,0,0],at:4,how:'bolt',pack:0,night:[40,0],food:'plants and seeds',from:'living',why:'Small, tubby and tasty. Straight down a hole.'},
{of:'Sphenotitan',awake:[60,22,18,0],at:5,how:'hunker',pack:0,night:[40,0],food:'plants and seeds',from:'living',why:'A big, slow relative of the tuatara with a hard bite. Scuttles off or gapes at you.'},
{of:'Clevosaurus Planocephalosaurus Brachyrhinodon Polysphenodon Whitakersaurus Tricuspisaurus Variodens Langobardisaurus',awake:[92,8,0,0],at:4,how:'bolt',pack:0,night:[40,0],food:'grubs and seeds',from:'living',why:'Lizard-sized, with a lizard’s nerves. A dash, a stop, and out of sight.'},
{of:'Deltadectes Parvosaurus Colobops Microsphenodon Cargninia',awake:[92,8,0,0],at:4,how:'bolt',pack:0,night:[35,0],food:'grubs and seeds',from:'guess',why:'Known from bits of skull or jaw. Rated like any small lizard.'},
{of:'Diphydontosaurus',awake:[95,5,0,0],at:3,how:'bolt',pack:0,night:[35,0],food:'grubs',from:'living',why:'Finger-length. Your shadow is enough.'},
/* ---------------- in the trees and the air ---------------- */
{of:'Drepanosaurus Megalancosaurus Vallesaurus Hypuronector Avicranium Dolabrosaurus Ancistronychus',awake:[78,22,0,0],at:4,how:'climb',pack:0,night:[15,0],food:'grubs',from:'living',why:'Slow, like a chameleon. It creeps round the far side of the trunk and up.'},
{of:'Skybalonyx Unguinychus',awake:[80,20,0,0],at:4,how:'climb',pack:0,night:[20,0],food:'grubs',from:'guess',why:'Known only from claws. Rated like the other climbers.'},
{of:'Kuehneosaurus Kuehneosuchus Icarosaurus Mecistotrachelos',awake:[90,10,0,0],at:6,how:'climb',pack:0,night:[15,0],food:'grubs',from:'living',why:'Up the trunk, and off to the next tree if you keep coming, like a flying lizard.'},
{of:'Eudimorphodon Austriadactylus Raeticodactylus Caviramus Seazzadactylus Austriadraco Caelestiventus Pachagnathus Yelaphomte Eotephradactylus',awake:[70,30,0,0],at:9,how:'fly',pack:0,night:[60,0],food:'fish and scraps',from:'living',why:'No heavier than a gull. Keeps out of reach, and keeps an eye on your catch.'},
{of:'Peteinosaurus Preondactylus Arcticodactylus Bergamodactylus',awake:[85,15,0,0],at:8,how:'fly',pack:0,night:[30,0],food:'grubs and small fish',from:'living',why:'Small and light. Off at the first sudden move.'},
/* ---------------- the mammal line, small ---------------- */
{of:'Oligokyphus Siriusgnathus',awake:[80,12,8,0],at:8,how:'bolt',pack:0,night:[75,0],food:'seeds, roots and plants',from:'living',why:'Like a large rodent. Runs by day, gnaws through your bag by night.'},
{of:'Boreogomphodon Chaliminia Prozostrodon Riograndia',awake:[92,8,0,0],at:6,how:'bolt',pack:0,night:[80,0],food:'seeds, grubs and scraps',from:'living',why:'Rat-sized, and as good as a rat at finding food you have left out.'},
{of:'Morganucodon Kuehneotherium Eozostrodon Haramiyavia Brasilodon Brasilitherium Irajatherium Therioherpeton Minicynodon Alemoatherium Botucaraitherium Adelobasileus Kataigidodon Dromatherium',awake:[97,3,0,0],at:4,how:'bolt',pack:0,night:[80,0],food:'grubs, seeds and scraps',from:'living',why:'The mouse of its day. Runs from you awake, and is into your supplies once you’re asleep.'},
{of:'Charruodon Thomasia Theroteinus Woutersia Brachyzostrodon Helvetiodon Hallautherium Pseudotriconodon Tricuspes Gaumia Lepagia Rosieria Microscalenodon Meurthodon Microconodon Rewaconodon',awake:[97,3,0,0],at:4,how:'bolt',pack:0,night:[75,0],food:'grubs, seeds and scraps',from:'guess',why:'Known from teeth or scraps of jaw. Rated like Morganucodon: a mouse, more or less.'},
/* ---------------- the sea ---------------- */
{of:'Shonisaurus Ichthyotitan',awake:[3,95,2,0],at:12,how:'dash',pack:0,night:[0,0],food:'',from:'living',why:'As long as a big whale. It may not notice you at all.'},
{of:'Himalayasaurus',awake:[3,57,5,35],at:14,how:'dash',pack:0,night:[0,0],food:'',from:'fossil',why:'Fifteen metres, with cutting teeth for large prey. Don’t swim with it.'},
{of:'Leptonectes Macgowania Callawayia Hudsonelpidia Rhaeticosaurus',awake:[48,52,0,0],at:9,how:'dash',pack:0,night:[5,0],food:'fish',from:'living',why:'A fish and squid eater, like a dolphin or a seal. It might look you over before it leaves.'},
{of:'Psephoderma Placochelys Macroplacus',awake:[55,45,0,0],at:5,how:'dash',pack:0,night:[5,0],food:'shellfish',from:'living',why:'Slow and armoured. Paddles off like a sea turtle.'},
{of:'Hybodus',awake:[38,54,3,5],at:7,how:'dash',pack:0,night:[15,0],food:'fish',from:'living',why:'A shark about as long as you are tall. Those hardly ever bite people, but it isn’t never.'},
{of:'Acrodus Polyacrodus Nemacanthus Synechodus Pseudodalatias Agkistracanthus',awake:[72,28,0,0],at:5,how:'dash',pack:0,night:[15,0],food:'fish and shellfish',from:'living',why:'A small shark or ratfish. It leaves.'},
{of:'Birgeria',awake:[60,40,0,0],at:6,how:'dash',pack:0,night:[15,0],food:'fish',from:'living',why:'A big hunter of fish. You aren’t one.'},
{of:'Saurichthys Gyrolepis Gabanellia Heterolepidotus Ptycholepis Semiolepis Colobodus Sargodon Paralepidotus Endennia',awake:[90,10,0,0],at:4,how:'dash',pack:0,night:[5,0],food:'bait',from:'living',why:'A fish. Nearly everything eats it, so it doesn’t wait to see what you want.'},
{of:'Pholidophorus Pholidoctenus Legnonotus Italopterus',awake:[97,3,0,0],at:4,how:'dash',pack:0,night:[3,0],food:'bait',from:'living',why:'Small and shoaling. They all go at once.'},
{of:'Dapedium Dandya Eomesodon Brembodus Gibbodon',awake:[84,16,0,0],at:3,how:'dash',pack:0,night:[3,0],food:'bait',from:'living',why:'A reef fish. Ducks behind the nearest rock.'},
/* ---------------- lakes and rivers ---------------- */
{of:'Mooreodontus Lissodus Lonchidion Reticulodus',awake:[74,26,0,0],at:4,how:'dash',pack:0,night:[15,0],food:'fish and shellfish',from:'living',why:'A freshwater shark no danger to anything your size.'},
{of:'Ceratodus Ptychoceratodus Arganodus',awake:[52,48,0,0],at:3,how:'dash',pack:0,night:[8,0],food:'bait',from:'living',why:'Living lungfish are placid. It drifts off without much fuss.'},
{of:'Chinlea Diplurus',awake:[72,28,0,0],at:4,how:'dash',pack:0,night:[8,0],food:'bait',from:'living',why:'A coelacanth. Hangs in the water until you get close, then goes.'},
{of:'Semionotus Turseodus Lasalichthys Cionichthys Synorichthys Tanaocrossus Hemicalypterus Lophionotus',awake:[94,6,0,0],at:4,how:'dash',pack:0,night:[3,0],food:'bait',from:'living',why:'A fish in water you’re wading through. Gone in a flick.'},
/* ---------------- bugs and other small life ---------------- */
{of:'Triassoblatta',awake:[95,5,0,0],at:3,how:'scuttle',pack:0,night:[95,0],food:'anything',from:'living',why:'It’s a cockroach. Out of sight by day, in your food by night.'},
{of:'Notocupes Ademosyne Obrienia Leehermania',awake:[45,55,0,0],at:1.5,how:'scuttle',pack:0,night:[25,0],food:'seeds and plants',from:'living',why:'A beetle. It mostly doesn’t know you are there.'},
{of:'Protogryllus Cascadelcana',awake:[96,4,0,0],at:2.5,how:'scuttle',pack:0,night:[40,0],food:'plants and seeds',from:'living',why:'Goes quiet, then jumps, the way crickets do.'},
{of:'Hylicella Triassoaphis Triassothrips',awake:[50,50,0,0],at:1,how:'scuttle',pack:0,night:[10,0],food:'plants',from:'living',why:'Sap-suckers. Too busy feeding to care until you brush the stem.'},
{of:'Triassaraneus Argyrarachne Friularachne',awake:[85,14,1,0],at:1.5,how:'scuttle',pack:0,night:[2,1],food:'',from:'living',why:'A spider. Feels your footsteps and hides.'},
{of:'Triasacarus',awake:[0,100,0,0],at:0,how:'scuttle',pack:0,night:[0,0],food:'',from:'living',why:'A mite half a millimetre long, living in a leaf. You are weather.'},
{of:'Architipula Metarchilimonia Triassopsychoda Mesochorista Lithosmylidia Prorhyacophila Archexyela',awake:[75,25,0,0],at:1.5,how:'scatter',pack:0,night:[10,0],food:'',from:'living',why:'Flutters up and away when you brush past. None of these are known to bite.'},
{of:'Prosechamyia Alinka Virginiptera',awake:[65,35,0,0],at:1.5,how:'scatter',pack:0,night:[60,0],food:'meat and scraps',from:'living',why:'Flies. They dodge your hand and come straight back, above all to meat.'},
{of:'Triassolestes Italophlebia',awake:[92,8,0,0],at:3,how:'scatter',pack:0,night:[0,0],food:'',from:'living',why:'It sees all round it and is off well before you reach it.'},
{of:'Holcoptera Triassonepa Triops Euestheria',awake:[85,15,0,0],at:2,how:'scuttle',pack:0,night:[5,0],food:'bait',from:'living',why:'Dives for the bottom when your shadow falls on the water.'},
{of:'Enoploclytia',awake:[78,6,16,0],at:2.5,how:'scuttle',pack:0,night:[35,0],food:'fish and scraps',from:'living',why:'A crayfish. Shoots backwards, or puts its claws up at you.'},
{of:'Limulitella Antediplodon Choristoceras',awake:[30,70,0,0],at:1,how:'scuttle',pack:0,night:[2,0],food:'',from:'living',why:'Slow, shelled and hardly aware of you.'},
{of:'Phragmoteuthis',awake:[92,8,0,0],at:4,how:'scuttle',pack:0,night:[2,0],food:'fish',from:'living',why:'Squid jet away backwards, and this one had ink.'}];
export const HUMANS={};for(const{of,...r}of RATED)for(const n of of.split(' '))HUMANS[n]=r;
// one plain sentence for the readout
const FROM={fossil:'from its fossils and from living animals',living:'from living animals like it',guess:'a guess from its nearest relatives'};
export function humanLine(n){const r=HUMANS[n];if(!r)return'';const[a,b,c,d]=r.awake,flee={slip:'slip into the water',climb:'climb out of reach',fly:'fly off',dash:'swim off'}[r.how]||'run from you',top=Math.max(a,b,c,d),main=top===a?flee:top===b?'take little notice of you':top===c?'stand and warn you off':'attack you';
  return'Meeting you on foot, it would most likely '+main+(d&&d<top?', and attack about '+d+' times in 100':'')+(r.pack>9?', more often in a group':'')+' ('+FROM[r.from]+'). '+r.why}
