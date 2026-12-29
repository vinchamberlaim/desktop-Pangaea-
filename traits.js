// One sheet of traits, the same for every kind in the cast. FIELDS is the form: what each trait means, its unit and what it may be.
// sheets() fills it in for all 322 kinds and faults() finds any that leave a field empty or out of range (run "node check.mjs").
// The code that makes animals live, foodweb.js, reads only the sheet and never asks what an animal is called.
// Senses come from senses.js, how it takes to people from humans.js, and weight, hit points and hide from toughness.js. They are read in here, not copied.
//
// How sure: "sure" has a line each for food, life (hunger, births, growth, lifespan), territory, mating and country.
//   Country is mostly judged from build and food. Bones get buried where mud and sand settle, so nearly every kind was found by a river, a lake or the sea, and hills leave next to none: scores for upland and alpine are guesses throughout.
//   fossil: something found in the rocks says so. living: worked out from living relatives, or animals of the same build. guess: from size and build alone.
// Read for this:
//   Limestone islands with caves, round Bristol and south Wales: bristol.ac.uk/news/2021/february/prehistoric-landscape-reconstruction.html
//   Several hundred Tanytrachelos from one old lake bed: en.wikipedia.org/wiki/Tanytrachelos
//   Mystriosuchus from a sea basin near land: dipbsf.uninsubria.it/paleo/mystriosuchus1.htm
//   Coelophysis had eaten a small croc relative, not its own young: Nesbitt and others 2006, PMC1834007
//   Smok's droppings hold dicynodont, amphibian, small archosaur and fish: Qvarnström and others 2019, PMC6353991
//   Silesaurus and beetles, and a lungfish (Ptychoceratodus) that ate fish and shellfish: Qvarnström and others 2019, PMC6458417
//   Postosuchus alisonae had eaten a small aetosaur, a plant-eating mammal cousin, a big dicynodont and perhaps an amphibian: Peyer and others 2008
//   Placerias comes in two forms, long-tusked and short, best explained by rivals fighting over mates: 2024, PMC11142433
//   Crested and crestless phytosaurs may be the two sexes. It is argued over: Zeigler and others 2003, Hungerbühler and others 2013
//   Coelophysis does not come in two sexes by size. The differences are from growing at different rates: Griffin and Nesbitt 2016
// Births, lifespans and home ranges go by size, as they do in living animals: small ones breed fast and die young, and hunters need more room than plant-eaters.
// The times are squeezed. A real Plateosaurus took years to grow up; here it takes days of play, or nobody would ever see it happen. Every number for time is a guess in that sense.
import {HUMANS} from './humans.js?v=1820300000';
import {SENSES} from './senses.js?v=1820300000';
import {toughness} from './toughness.js?v=1820300000';
const {min,max,sqrt,round}=Math,r2=v=>+v.toPrecision(3),clamp=(v,a,b)=>min(b,max(a,v));
export const SURE=['fossil','living','guess'],REALM=['land','shore','lake','sea','air','tree'];
// kinds of country. Nowhere is only one of them: country(x,z) gives a blend, and fits() says how well a blend suits an animal
export const COUNTRY=['wetland','fern','forest','dry','upland','alpine','coast','river','lake','sea'];
const n=(group,min,max,unit,what)=>({t:'number',group,min,max,unit,what}),y=(group,what)=>({t:'bool',group,what}),o=(group,of,what)=>({t:'choice',group,of,what});
export const FIELDS={
  realm:o('body',REALM,'Where it lives'),
  suits:{t:'scores',group:'country',of:COUNTRY,min:0,max:1,what:'How well each kind of country suits it. 0 is never there, 1 is at its best'},
  length:n('body',.0004,30,'m','Length, or wingspan'),
  weight:n('body',0,150000,'kg','Weight'),
  hp:n('body',1,20000,'','Hit points. A person has 100'),
  hide:n('body',0,5,'','Hide, from 0 soft to 5 shell'),
  swims:y('body','Swims'),climbs:y('body','Climbs'),flies:y('body','Flies or glides'),burrows:y('body','Digs burrows'),
  // food. The four shares add up to 1
  eatsPlants:y('food','Eats plants'),eatsInsects:y('food','Eats insects'),eatsFish:y('food','Eats fish and other water life'),eatsMeat:y('food','Eats land animals'),eatsCarrion:y('food','Eats the dead'),
  plants:n('food',0,1,'share','Share of its food from plants, roots and rotting leaves'),
  insects:n('food',0,1,'share','Share from insects and grubs'),
  waterlife:n('food',0,1,'share','Share from fry, shrimps, shellfish and squid'),
  prey:n('food',0,1,'share','Share from animals it has to catch'),
  preyMin:n('food',0,1.5,'x own length','Smallest animal worth chasing'),
  preyMax:n('food',0,1.5,'x own length','Largest animal it takes on'),
  // life
  hungry:n('life',.1,12,'days','From full to hungry'),
  starve:n('life',.2,40,'days','From hungry to dead, with nothing to eat'),
  young:n('life',.1,150,'per 100 days','Young that live, for each well-fed adult'),
  grown:n('life',.2,40,'days','From birth to adult'),
  life:n('life',1,400,'days','Adult life, if nothing eats it'),
  most:n('life',1,40,'','Most of this kind the map holds. For bugs, times the usual number'),
  // where it lives
  range:n('territory',.01,60,'m','How far from its home spot it ranges when well fed'),
  roams:n('territory',1,2,'x','How much that stretches when starving'),
  caves:n('territory',0,1,'','How readily it shelters or lives in a cave. 0 is never'),
  apart:n('territory',0,1,'','How hard it keeps rivals away from its home spot'),
  territorial:y('territory','Holds a territory'),
  groups:y('territory','Lives in groups'),
  social:n('territory',0,1,'','How well it gets on with its own kind: 0 is a loner, 1 is a herd'),
  migrates:y('territory','Moves with the seasons'),
  // the yearly round
  season:n('mating',0,1,'','How far births bunch into one season. 0 is all year round'),
  fights:n('mating',0,1,'','How hard rivals fight over mates'),
  fightsMates:y('mating','Fights over mates'),
  bigger:o('mating',['male','female','neither'],'Which sex is larger or better armed'),
  rivals:o('mating',['males','females','none'],'Which sex does the fighting'),
  guards:n('mating',0,1,'','How closely it guards its young'),
  // senses, 0 to 1, and when it is up
  see:n('senses',0,1,'','Sight'),hear:n('senses',0,1,'','Hearing'),smell:n('senses',0,1,'','Smell'),tracks:y('senses','Follows scent trails'),nocturnal:y('senses','Active at night'),daytime:y('senses','Active by day'),
  // you. Out of 100 meetings
  runs:n('people',0,100,'in 100','Runs from a person'),ignores:n('people',0,100,'in 100','Takes no notice'),warns:n('people',0,100,'in 100','Warns a person off'),attacks:n('people',0,100,'in 100','Attacks a person'),notices:n('people',0,40,'m','How near a person gets before it decides')};
const GROUPS=['food','life','territory','mating','country'];

/* ---------------- food, by body plan ---------------- */
// [plants, insects, waterlife, prey], smallest and largest prey against its own length, how sure, and why
const F=(p,i,w,a,lo,hi,sure,why)=>({p,i,w,a,lo,hi,sure,why});
const FOOD={
thero:F(0,.15,0,.85,.06,.65,'living','Blade teeth and quick legs. Takes animals smaller than itself.'),
sauro:F(1,0,0,0,0,0,'fossil','Leaf-shaped teeth. It stripped plants at every height it could reach.'),
saurq:F(1,0,0,0,0,0,'living','Too big and slow to do anything but eat plants all day.'),
raui:F(0,0,0,1,.12,1.1,'living','Tall skull and great curved teeth, for animals up to its own size.'),
rauiq:F(0,0,0,1,.15,.95,'living','The biggest jaws on land. Small prey is hardly worth its while.'),
popo:F(.75,.2,0,.05,.05,.15,'living','A beak and no teeth. Plants, with whatever small thing turned up.'),
aeto:F(.75,.25,0,0,0,0,'living','Peg teeth and a shovel snout. Roots, tubers and the grubs among them.'),
phyto:F(0,0,.45,.55,.05,.7,'living','Long toothed jaws like a crocodile’s. Fish, and anything that came to drink.'),
cursor:F(0,.35,0,.65,.06,.5,'living','Small, fast and light-jawed. Little animals and insects.'),
lizard:F(.1,.85,0,.05,.06,.35,'living','Small sharp teeth like a living lizard’s. Insects, mostly.'),
drep:F(0,1,0,0,0,0,'living','Picked insects off bark, as chameleons do.'),
glider:F(0,1,0,0,0,0,'living','Small pointed teeth, and a life among the trees. Insects.'),
turtle:F(.9,.05,.05,0,0,0,'living','A beak and small teeth on the roof of its mouth. Low plants.'),
ptero:F(0,.4,.45,.15,.04,.35,'living','Spiky teeth at the front, many-pointed ones behind. Fish and insects.'),
dicyno:F(1,0,0,0,0,0,'living','A horny beak that sheared plants, and a belly to brew them in.'),
cyno:F(0,1,0,0,0,0,'living','Shrew-sized with sharp cheek teeth. Insects and other small crawlers.'),
amph:F(0,0,.45,.55,.06,.6,'living','Lay on the bottom with its mouth ready. Fish, and small things at the water’s edge.'),
ichthy:F(0,0,.75,.25,.02,.35,'living','Squid and fish, by its teeth and by what later ones had eaten.'),
plesio:F(0,0,.7,.3,.05,.35,'living','A long neck and needle teeth, for fish and squid.'),
placod:F(0,0,1,0,0,0,'living','Flat crushing teeth. It broke open shellfish.'),
fish:F(.2,0,.8,0,0,0,'guess','Little is known of how it fed. Taken to pick small life out of the water.')};
// kinds that eat something else, with why
const OWN={
'Coelophysis':F(0,.05,.1,.85,.06,.65,'fossil','One had a small croc relative inside it.'),
'Notatesseraeraptor':F(0,.1,0,.9,.06,.65,'fossil','Bones of a small lizard-like reptile were in its stomach.'),
'Liliensternus Gojirasaurus Zupaysaurus Lophostropheus':F(0,0,0,1,.07,.8,'living','One of the bigger hunters of its line. Blade teeth for animals nearly its own size.'),
'Dromomeron Saltopus':F(.1,.75,0,.15,.05,.3,'guess','No teeth are known for sure. Its size and long legs suggest insects and small animals.'),
'Scleromochlus':F(0,1,0,0,0,0,'living','The size of a gecko. Insects.'),
'Guaibasaurus':F(.4,.3,0,.3,.05,.35,'guess','Its head isn’t known and nobody is sure which side of the dinosaur line it was on. Taken as a bit of everything.'),
'Thecodontosaurus Pantydraco Asylosaurus':F(.85,.15,0,0,0,0,'living','Small leaf-shaped teeth. Plants, with some insects.'),
'Postosuchus':F(0,0,0,1,.12,1.1,'fossil','One had eaten a small aetosaur, a mammal cousin, a big dicynodont and perhaps an amphibian.'),
'Smok':F(0,0,.05,.95,.12,1.1,'fossil','Its droppings hold crunched bone from dicynodonts, amphibians and small reptiles, and some fish.'),
'Ornithosuchus Riojasuchus':F(0,0,0,1,.1,.8,'living','A hooked snout and strong jaws. It may have been as much a scavenger as a hunter.'),
'Poposaurus':F(0,0,0,1,.08,.6,'living','Unlike its beaked cousins it had blade teeth. A fast hunter.'),
'Neoaetosauroides':F(.5,.5,0,0,0,0,'fossil','Its jaws were weak at the tip, which suits grubs better than roots.'),
'Silesaurus':F(.45,.55,0,0,0,0,'fossil','Droppings thought to be its own are full of beetles.'),
'Eucoelophysis Kwanasaurus Sacisaurus Technosaurus Soumyasaurus':F(.8,.2,0,0,0,0,'living','A beak and leaf-shaped teeth. Mostly plants.'),
'Hesperosuchus Dromicosuchus Pseudhesperosuchus Saltoposuchus':F(0,.3,0,.7,.06,.5,'living','A quick, slim croc relative with sharp teeth. Anything it could run down and swallow.'),
'Redondavenator':F(0,0,0,1,.07,.6,'living','The biggest of the running croc relatives, with a snout to match.'),
'Erpetosuchus Hemiprotosuchus Coloradisuchus':F(0,.6,0,.4,.06,.4,'living','Cat-sized or less. Insects and small reptiles.'),
'Revueltosaurus Acaenasuchus':F(.8,.2,0,0,0,0,'living','Leaf-shaped teeth in an armoured body. Low plants.'),
'Trilophosaurus Spinosuchus Tricuspisaurus Variodens':F(.95,.05,0,0,0,0,'living','Broad teeth with three points for slicing tough leaves.'),
'Hyperodapedon':F(1,0,0,0,0,0,'living','A beak and rows of grinding teeth. Ferns, seeds and tubers.'),
'Sphenotitan':F(1,0,0,0,0,0,'fossil','Wide grinding teeth, rare in its family.'),
'Libognathus Hypsognathus Leptopleuron Scoloparia Soturnia':F(.95,.05,0,0,0,0,'living','Wide cheek teeth for tough plants.'),
'Clevosaurus':F(.1,.75,0,.15,.05,.4,'living','A strong shearing bite. Insects, and small animals.'),
'Uatchitodon':F(0,.1,0,.9,.05,.5,'fossil','Curved teeth with saw edges and a channel for venom. Small animals.'),
'Microzemiotes':F(0,.9,0,.1,.03,.3,'living','Tiny hooked teeth. Insects, and whatever else that size it could hold.'),
'Vancleavea':F(0,0,.35,.65,.04,.4,'living','Fangs and a tail fin. It hunted fish in ponds.'),
'Doswellia':F(.05,.45,.3,.2,.05,.3,'guess','Sharp teeth in a flat, armoured body. Whatever it found at the water’s edge.'),
'Malerisaurus':F(0,.6,0,.4,.05,.3,'living','A long neck and sharp teeth. Small animals and insects.'),
'Langobardisaurus':F(.1,.7,.2,0,0,0,'living','Broad back teeth, for beetles and other hard things.'),
'Tanystropheus':F(0,0,.4,.6,.02,.2,'fossil','Fish scales and squid hooks were found where its stomach had been.'),
'Tanytrachelos':F(0,.6,.4,0,0,0,'living','A tiny paddler. Insects and shrimps at the lake edge.'),
'Pachystropheus':F(0,0,.6,.4,.05,.3,'living','A slim swimmer with small sharp teeth. Fish and shrimps.'),
'Endennasaurus':F(0,0,1,0,0,0,'living','No teeth and a narrow snout. Shrimps and fry.'),
'Skybalonyx Unguinychus Ancistronychus Drepanosaurus':F(0,1,0,0,0,0,'living','Great claws for tearing bark or soil open to get at grubs.'),
'Eudimorphodon':F(0,.1,.7,.2,.04,.35,'fossil','Fish scales were found inside it.'),
'Caviramus Raeticodactylus':F(.15,.35,.35,.15,.04,.3,'fossil','Heavily worn, ridged teeth. Something tough and gritty.'),
'Peteinosaurus Preondactylus Arcticodactylus Bergamodactylus':F(0,.7,.3,0,0,0,'living','Small and light. Insects on the wing, with a few fry.'),
'Scalenodontoides Siriusgnathus Boreogomphodon':F(1,0,0,0,0,0,'living','Wide grinding cheek teeth. Plants and roots.'),
'Oligokyphus':F(1,0,0,0,0,0,'living','Chewed plants like a rodent.'),
'Riograndia':F(.5,.5,0,0,0,0,'living','Leaf-shaped cheek teeth. Plants and insects.'),
'Haramiyavia Thomasia Theroteinus':F(.7,.3,0,0,0,0,'living','Many-cusped grinding teeth. Plants and seeds, with insects.'),
'Morganucodon':F(0,1,0,0,0,0,'fossil','Tooth wear shows it crunched beetles.'),
'Kuehneotherium':F(0,1,0,0,0,0,'fossil','Tooth wear shows it ate soft insects.'),
'Trucidocynodon':F(0,.05,0,.95,.06,.75,'living','Saw-edged canines in a dog-like body. A hunter.'),
'Gerrothorax Plagiosaurus':F(0,0,.6,.4,.05,.4,'living','A wide mouth that snapped open. It sucked in whatever swam past.'),
'Chinlestegophis Funcusvermis':F(0,1,0,0,0,0,'living','A burrower. Worms and grubs.'),
'Rileymillerus':F(0,.7,.3,0,0,0,'living','Tiny. Insects and shrimps.'),
'Himalayasaurus':F(0,0,.2,.8,.05,.5,'fossil','Teeth with cutting edges. It took large animals.'),
'Shonisaurus Ichthyotitan':F(0,0,.75,.25,.01,.25,'guess','What it ate is argued over. Squid and fish in huge amounts.'),
'Birgeria Saurichthys Gyrolepis Gabanellia Hybodus Pseudodalatias Synechodus Nemacanthus Polyacrodus Heterolepidotus':F(0,0,.7,.3,.05,.6,'living','Pointed teeth and a wide gape, or a shark’s jaws. Other fish.'),
'Chinlea Diplurus Mooreodontus Turseodus Lonchidion':F(0,0,.55,.45,.05,.5,'living','Pointed teeth. Smaller fish, and whatever moved.'),
'Sargodon Paralepidotus Colobodus Dapedium Acrodus Lissodus Reticulodus Agkistracanthus Endennia Brembodus Eomesodon Gibbodon Dandya':F(0,0,1,0,0,0,'living','Pebble-like crushing teeth, for shells.'),
'Ptychoceratodus':F(.1,0,.6,.3,.05,.3,'fossil','Droppings thought to be from this lungfish hold fish and shells.'),
'Ceratodus Arganodus':F(.3,0,.7,0,0,0,'living','Ridged tooth plates, like living lungfish. Shells, shrimps and weed.'),
'Hemicalypterus':F(.9,0,.1,0,0,0,'fossil','Fork-tipped teeth like those of fish that scrape algae today.'),
'Semionotus Lophionotus':F(.3,0,.7,0,0,0,'living','Small peg teeth. Shrimps, snails and weed.')};
const food={};for(const k in OWN)for(const m of k.split(' '))food[m]=OWN[k];

/* ---------------- bugs ---------------- */
// share of [plants and rotting leaves, insects, waterlife], young per 100 days, how sure, and why. "most" is how many times the usual number they can reach
const G=(p,i,w,young,why,sure='living')=>({p,i,w,young,why,sure});
const CRAWL={beetle:G(1,0,0,55,'Rotting wood, fungus and dung.'),weevil:G(1,0,0,55,'Seeds and stems.'),fly:G(1,0,0,95,'Its grubs live in muck and rot.'),lace:G(.2,.8,0,50,'Hunts smaller insects.'),moth:G(.5,0,.5,55,'Its young grow up in streams.'),wasp:G(1,0,0,50,'A sawfly. Its grubs chew leaves.'),dragon:G(0,1,0,30,'Catches flies on the wing.'),hopper:G(1,0,0,50,'Leaves and stems.'),roach:G(1,0,0,70,'Leaf litter, and anything left lying about.'),leafbug:G(1,0,0,95,'Sucks sap.'),spider:G(0,1,0,45,'Ambushes insects.'),cray:G(.4,0,.6,16,'Clears up the bottom of ponds.'),shell:G(1,0,0,14,'Filters food from the water.'),horse:G(.4,0,.6,25,'Ploughs through mud for worms and scraps.'),ammo:G(.2,0,.8,20,'Small swimming things, by its size.','guess'),squid:G(0,0,1,30,'Hunted small fish and shrimps with hooked arms.')};
const CRAWLOWN={Holcoptera:G(.5,0,.5,50,'A water beetle.','guess'),Triassothrips:G(1,0,0,110,'Pierces plant cells. Living thrips breed very fast.'),Triasacarus:G(1,0,0,100,'Lives inside leaves and makes galls.','fossil'),Triassonepa:G(0,.1,.9,30,'Ambushes small prey under water.'),Euestheria:G(1,0,0,110,'Hatches in thousands when ponds fill, and is gone in weeks.'),Triops:G(.5,0,.5,80,'Eats whatever is on the bottom, and lives fast.'),Mesochorista:G(.6,.4,0,50,'Scavenged and picked at plants.','guess')};

/* ---------------- life, by body plan ---------------- */
// burn: how fast it uses food, 1 for an ordinary reptile. Fast growers and furry animals burn more, amphibians and tortoises less.
// brood: young against the average for its size. long: lifespan against the average for its size
const L=(burn,brood,long,sure)=>({burn,brood,long,sure});
const LIFE={thero:L(1.5,1.1,.9,'fossil'),sauro:L(1.2,1.1,1,'fossil'),saurq:L(1.2,1,1.1,'fossil'),raui:L(1.1,1.1,1,'fossil'),rauiq:L(1.1,1,1.1,'fossil'),popo:L(1.2,1.1,1,'living'),aeto:L(.9,1,1.2,'fossil'),phyto:L(.7,1.1,1.5,'living'),cursor:L(1.4,1.1,.9,'living'),lizard:L(.8,1,1.1,'living'),drep:L(.8,.9,1,'guess'),glider:L(.9,.9,1,'guess'),turtle:L(.5,.7,2.5,'living'),ptero:L(1.7,.9,1.1,'living'),dicyno:L(1.1,.9,1.1,'fossil'),cyno:L(1.6,1.2,.8,'fossil'),amph:L(.6,1.2,1.3,'living'),ichthy:L(1.3,.7,1.3,'fossil'),plesio:L(1.3,.7,1.2,'fossil'),placod:L(.7,.9,1.3,'living'),fish:L(.8,1.4,.9,'living')};
const LIFEWHY={fossil:'Growth rings in the bones of its group say how fast it lived',living:'From its size and its living relatives',guess:'From its size alone'};

/* ---------------- room, and the yearly round ---------------- */
// range: against other plant-eaters or hunters of its size. apart, groups, season, fights, bigger, rivals, guards, how sure of the territory and of the mating
const W=(range,apart,groups,season,fights,bigger,rivals,guards,st,sm,why)=>({range,apart,groups,season,fights,bigger,rivals,guards,st,sm,why});
const WAYS={
thero:W(1,.35,0,.6,.35,'neither','males',.4,'living','guess','Birds and crocodiles both court, squabble and guard nests, so early dinosaurs probably did.'),
sauro:W(1,0,1,.7,.2,'neither','males',.2,'living','guess','No difference between the sexes has been shown. Rivals probably shoved and postured.'),
saurq:W(1,0,1,.7,.2,'neither','males',.1,'living','guess','No difference between the sexes has been shown. Rivals probably shoved and postured.'),
raui:W(1,.9,0,.6,.6,'neither','males',.5,'living','living','Rated like crocodiles, whose males fight over good stretches and whose mothers guard the nest.'),
rauiq:W(1,1,0,.6,.6,'neither','males',.5,'living','living','Rated like crocodiles, whose males fight over good stretches and whose mothers guard the nest.'),
popo:W(1,0,1,.6,.3,'neither','males',.4,'living','guess','Built like an ostrich, and rated a little like one.'),
aeto:W(.8,.2,0,.6,.3,'neither','males',.4,'guess','guess','No sure difference between the sexes. Heavy armour would make a shoving match safe.'),
phyto:W(.9,.6,0,.7,.55,'neither','males',.5,'living','living','Rated like crocodiles: males hold a stretch of water and roar and fight over it.'),
cursor:W(1,.4,0,.6,.3,'neither','males',.4,'living','guess','Small early croc relatives. Living crocs are fierce about nests at any size.'),
lizard:W(.8,.4,0,.6,.35,'male','males',.05,'living','living','Male tuataras and lizards are larger, hold a patch and see off other males.'),
drep:W(.7,.5,0,.5,.3,'male','males',0,'living','guess','Rated like chameleons, which can’t stand company.'),
glider:W(1,.4,0,.5,.3,'male','males',0,'living','guess','Rated like the living flying lizards, whose males guard a few trees.'),
turtle:W(.6,0,0,.6,.3,'male','males',0,'living','living','Male tortoises ram each other. Nobody guards the eggs.'),
ptero:W(2,0,1,.7,.2,'neither','males',.3,'living','guess','Probably nested in company, like seabirds. Crested later ones differ between the sexes.'),
dicyno:W(1,0,1,.7,.35,'neither','males',.4,'living','guess','Its relatives with tusks fought. This one had less to fight with.'),
cyno:W(.8,.3,0,.4,.15,'neither','males',.7,'living','living','Close to the first mammals. Small ones raise young in a nest.'),
amph:W(.8,.2,0,.9,.25,'female','none',.1,'living','guess','Living amphibians gather at the water to breed after rain. Bigger females just carry more eggs.'),
ichthy:W(2,0,1,.6,.1,'neither','none',.1,'living','guess','Gave birth to live young at sea. Nothing suggests fights.'),
plesio:W(2,0,0,.6,.1,'neither','none',.4,'living','guess','Later ones had one large baby at a time, which suggests care.'),
placod:W(.7,.1,0,.6,.1,'neither','none',0,'guess','guess','Nothing is known. Rated like a quiet reef-dweller.'),
fish:W(1,0,1,.8,0,'female','none',0,'living','living','Most fish spawn in company. Larger females carry more eggs, and nobody fights over them.')};
const WAYSOWN={
'Placerias':W(1,0,1,.7,.9,'male','males',.5,'fossil','fossil','Comes in two forms, long-tusked and short. The long ones look like weapons for fighting rivals.'),
'Pentasaurus Moghreberia':W(1,0,1,.7,.75,'male','males',.5,'living','living','A tusked relative of Placerias, so rated like it.'),
'Machaeroprosopus Nicrosaurus Redondasaurus':W(.9,.6,0,.7,.65,'male','males',.5,'living','fossil','Some have a tall snout crest and some don’t. Those may be males and females, though it is argued over.'),
'Coelophysis':W(1,.1,1,.6,.35,'neither','males',.4,'fossil','guess','The sexes were the same size: a study of many skeletons found only different speeds of growing up. Many died together.'),
'Plateosaurus':W(1,0,1,.7,.2,'neither','males',.2,'fossil','fossil','Great numbers are known, and no two sizes for the sexes. It grew at the pace its food allowed.'),
'Macrocollum':W(1,0,1,.7,.2,'neither','males',.2,'fossil','guess','Three were found together.'),
'Aetosaurus':W(.8,0,1,.6,.25,'neither','males',.4,'fossil','guess','More than twenty young ones were found heaped together.'),
'Desmatosuchus Longosuchus Lucasuchus Garzapelta Rioarribasuchus':W(.8,.3,0,.6,.5,'neither','males',.4,'guess','guess','Those shoulder spikes may have been for rivals as much as for hunters.'),
'Riojasaurus Lessemsaurus':W(1,0,1,.7,.2,'neither','males',.1,'fossil','guess','Found several together.'),
'Lisowicia Jachaleria':W(1,0,1,.7,.35,'neither','males',.4,'living','guess','No tusks. Rivals probably pushed with their heads.'),
'Fasolasuchus':W(1.1,1,0,.6,.6,'neither','males',.5,'living','living','Nothing else could hold ground against it but another one.'),
'Anaschisma Metoposaurus Panthasaurus':W(.8,0,1,.9,.2,'female','none',.1,'fossil','guess','Whole crowds died in drying ponds. Living amphibians breed in such crowds.'),
'Hyperodapedon':W(.9,0,1,.7,.35,'neither','males',.3,'fossil','guess','Found in great numbers. A beak like that would do for fights.'),
'Hybodus Acrodus Polyacrodus Nemacanthus Synechodus Pseudodalatias Lissodus Lonchidion Reticulodus Mooreodontus Agkistracanthus':W(1.6,.1,0,.6,.1,'female','none',0,'living','living','Female sharks are usually the larger, because they carry the young. They don’t fight over males.'),
'Tanytrachelos':W(.8,.2,1,.8,.3,'neither','males',0,'fossil','fossil','Some skeletons have a pair of extra bones by the tail and some don’t. Those are probably males and females.')};
const ways={};for(const k in WAYSOWN)for(const m of k.split(' '))ways[m]=WAYSOWN[k];
const BUGWAYS={spider:['female','males',.4,.3],dragon:['neither','males',0,.6],hopper:['female','males',0,.5],cray:['male','males',.4,.4],beetle:['neither','males',0,.1],horse:['female','none',0,0]};
const DIGS='Skybalonyx Unguinychus Chinlestegophis Funcusvermis Ancistronychus Enoploclytia Friularachne Protogryllus Morganucodon Trucidocynodon Hypsognathus',GOES=/^(sauro|saurq|dicyno)$/,FOLLOWS=/^(raui|rauiq|thero)$/;
/* ---------------- country ---------------- */
// scores for wetland, fern, forest, dry, upland, alpine, coast, river, lake, sea, in that order, then how sure, and why
const C=(v,sure,why)=>({v,sure,why});
const LANDS={
thero:C([.7,.9,.6,.6,.4,.05,.3,0,0,0],'guess','Follows its prey, most of which feeds in open country and near water.'),
sauro:C([.6,.9,.6,.5,.5,.05,.2,0,0,0],'guess','Long neck for browsing, so ferns and the lower trees. Needs a lot of plants close together.'),
saurq:C([.6,.9,.45,.5,.25,0,.2,0,0,0],'guess','Too heavy for steep ground or thick trees, and needs a lot of plants.'),
raui:C([.8,.8,.7,.5,.4,0,.2,0,0,0],'guess','A short-burst hunter, best with cover near the places where animals drink.'),
rauiq:C([.8,.9,.5,.5,.3,0,.2,0,0,0],'guess','A heavy hunter of big prey, best where the big plant-eaters are.'),
popo:C([.5,1,.45,.6,.35,0,.1,0,0,0],'guess','Long running legs are for open ground.'),
aeto:C([.8,.9,.5,.45,.2,0,.1,0,0,0],'guess','A rooting snout wants soft ground, and armour is heavy on a slope.'),
cursor:C([.5,.8,.8,.6,.55,.1,.1,0,0,0],'guess','Light and quick, and small enough to live almost anywhere with cover.'),
lizard:C([.35,.7,.6,.8,.7,.3,.3,0,0,0],'living','Small reptiles do well in warm, dry, broken ground.'),
shore:C([.9,.2,.2,.1,.1,0,.5,.7,.9,.1],'living','Lives in and beside water.'),
drep:C([.4,.1,1,.05,.4,0,.1,0,0,0],'living','Built for climbing, so it needs trees.'),
glider:C([.3,.1,1,.1,.5,0,.1,0,0,0],'living','Glides from trunk to trunk, so it needs trees.'),
turtle:C([.6,.8,.5,.6,.3,0,.2,0,0,0],'living','Rated like land tortoises.'),
ptero:C([.5,.4,.3,.4,.5,.3,1,.4,.6,.3],'living','Flies out to feed, most of all over water. Many early ones come from sea rocks.'),
dicyno:C([.8,1,.5,.4,.3,0,.1,0,0,0],'guess','A low feeder that wants a lot of ferns and horsetails.'),
cyno:C([.5,.7,.9,.4,.6,.2,.1,0,0,0],'living','Small and furry or nearly so. Leaf litter and cover, and able to stand cooler hills.'),
phyto:C([1,.1,.1,0,0,0,.3,1,.9,.05],'living','Lived like a crocodile, in slow rivers and lakes.'),
amph:C([1,.05,.1,0,0,0,.05,.8,1,0],'living','Its skin and eggs need fresh water.'),
sea:C([0,0,0,0,0,0,.1,0,0,1],'living','Lives in the sea.'),
lake:C([.3,0,0,0,0,0,0,.7,1,0],'living','Lives in fresh water.')};
const BUGLANDS={
beetle:C([.7,.8,1,.4,.5,.2,.2,0,0,0],'living','Beetles live nearly everywhere, most of all where wood rots.'),
weevil:C([.4,.8,1,.4,.5,.2,.1,0,0,0],'living','Wherever its food plants grow.'),
fly:C([1,.6,.7,.15,.4,.3,.4,.6,.9,0],'living','Its young grow up in wet places.'),
lace:C([.6,.8,1,.3,.6,.2,.1,.1,.1,0],'living','Hunts among leaves.'),
moth:C([.8,.4,.7,.05,.7,.4,0,1,.6,0],'living','Its young grow up in clean streams.'),
wasp:C([.4,.7,1,.3,.6,.3,.1,0,0,0],'living','Its young feed on trees.'),
dragon:C([1,.5,.4,.15,.3,.1,.2,.8,1,0],'living','Its young grow up under water.'),
hopper:C([.5,1,.6,.7,.7,.4,.3,0,0,0],'living','Low plants and open ground.'),
roach:C([.7,.7,1,.3,.4,.1,.2,0,0,0],'living','Leaf litter and rotting wood.'),
leafbug:C([.6,1,.9,.3,.5,.2,.1,0,0,0],'living','Sits on the plants it drinks from.'),
spider:C([.7,.8,1,.7,.7,.4,.4,0,0,0],'living','Spiders live wherever there are insects.'),
lake:C([.6,0,0,0,0,0,0,.6,1,0],'living','Lives in fresh water.'),
sea:C([0,0,0,0,0,0,.3,0,0,1],'living','Lives in the sea.'),
shore:C([1,.2,.2,.1,.1,0,.6,.5,.7,0],'living','Lives on wet ground at the water’s edge.')};
const caves=[.3,.7,.6,1,.7,.1,.6,0,0,0],OWNLANDS={
'Clevosaurus Diphydontosaurus Planocephalosaurus Tricuspisaurus Variodens Kuehneotherium':C(caves,'fossil','Found in old caves in limestone hills that stood as islands in a warm sea.'),
'Morganucodon Eozostrodon':C([.4,.7,.8,.8,.7,.2,.5,0,0,0],'fossil','Found in old caves in limestone hills that stood as islands. Small enough to live in most places.'),
'Pendraig Thecodontosaurus Pantydraco Asylosaurus':C([.4,.9,.6,.8,.7,.1,.6,0,0,0],'fossil','Found where limestone islands stood in a warm sea.'),
'Caelestiventus':C([.4,.3,.1,1,.4,.1,.3,.1,.7,0],'fossil','Found at an oasis among desert dunes.'),
'Pachagnathus Yelaphomte':C([.5,.4,.3,.9,.5,.2,.2,.5,.6,0],'fossil','Found inland, far from the nearest coast. How dry it was there is taken from the red rocks.'),
'Plateosaurus':C([.85,1,.6,.5,.4,.05,.2,0,0,0],'fossil','Many died stuck in mud on wet plains.'),
'Mystriosuchus':C([.7,.05,.05,0,0,0,.9,.7,.8,.7],'fossil','Found in sea rocks near old coasts. It may have lived in fresh water, the shallow sea, or both.'),
'Vancleavea':C([1,.05,.1,0,0,0,0,.6,1,0],'living','A fin on its tail and short legs. A pond swimmer.'),
'Tanystropheus':C([.1,0,0,0,0,0,1,0,.1,.8],'living','Its long neck suits fishing from the shallows or the shore.'),
'Pachystropheus':C([.1,0,0,0,0,0,1,.1,.1,.9],'living','A slim swimmer from the old coasts round Bristol.'),
'Endennasaurus':C([.1,0,0,0,0,0,1,0,.1,.7],'living','Toothless, with a swimmer’s tail. A shore animal of lagoon coasts.'),
'Tanytrachelos':C([.7,0,.05,0,0,0,0,.3,1,0],'fossil','Hundreds come from the beds of old lakes.'),
'Chinlestegophis Rileymillerus Funcusvermis':C([1,.5,.5,.1,.1,0,0,.4,.6,0],'guess','Small, with a build for digging in damp ground.'),
'Drepanosaurus Ancistronychus Skybalonyx Unguinychus':C([.5,.4,1,.2,.4,0,.1,0,0,0],'guess','Big claws for tearing into wood or soil. Mostly trees, though some may have dug.'),
'Semionotus Turseodus Lasalichthys Cionichthys Synorichthys Tanaocrossus Hemicalypterus Lophionotus Diplurus':C([.3,0,0,0,0,0,0,.6,1,0],'fossil','Found in the beds of old lakes and slow rivers.'),
'Ceratodus Arganodus Ptychoceratodus':C([.8,0,0,0,0,0,0,.9,.9,0],'living','Living lungfish stand still, muddy water that others can’t.'),
'Psephoderma Placochelys Macroplacus Dandya Eomesodon Brembodus Gibbodon Sargodon Paralepidotus':C([0,0,0,0,0,0,.4,0,0,1],'living','A sea animal of shallow water, such as reefs and lagoons.'),
'Triops Euestheria':C([1,.1,0,.4,.1,0,0,.1,.8,0],'living','Its eggs wait in dry mud for ponds to fill, so it even does well where water comes and goes.'),
'Antediplodon':C([.3,0,0,0,0,0,0,1,.6,0],'living','A river mussel.'),
'Limulitella':C([.1,0,0,0,0,0,1,.1,.1,.7],'living','Living horseshoe crabs keep to shallow water and come ashore to breed.')};
const lands=(()=>{const r={};for(const k in OWNLANDS)for(const id of k.split(' '))r[id]=OWNLANDS[k];return r})();
export const fits=(id,blend)=>{let a=0,w=0;for(const k in blend){a+=blend[k]*(TRAITS[id].suits[k]||0);w+=blend[k]}return w?a/w:0};

// about half of the big hunters go after the herds. Which half is a toss-up, settled by the name so that it is always the same
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>15,2246822507);return((h^h>>>13)>>>0)/4294967296};

function sheet(r,bug){const id=r[0],k=r[1],H=HUMANS[id],S=SENSES[id],t=toughness(r),L0=bug?r[2]/100:r[2],s={};
  const extra=r[6]||{},realm=bug?({land:'land',shore:'shore',water:'lake',sea:'sea',air:'air'})[r[3]]:extra.dom==='amph'||k==='phyto'||k==='amph'?'shore':/^(fish|ichthy|plesio|placod)$/.test(k)?r[3]==='W'?'sea':'lake':k==='ptero'?'air':k==='drep'||k==='glider'?'tree':'land';
  Object.assign(s,{realm,length:L0,weight:bug?r2(300*L0**3):r2(t.kg),hp:t.hp,hide:t.hide,swims:/shore|lake|sea/.test(realm),climbs:realm==='tree'||id==='Trilophosaurus'||id==='Vallesaurus',flies:realm==='air'||k==='glider',burrows:DIGS.split(' ').includes(id)});
  const f=bug?{...(CRAWLOWN[id]||CRAWL[k]),a:0,lo:0,hi:0}:food[id]||FOOD[k];
  Object.assign(s,{eatsPlants:f.p>0,eatsInsects:f.i>0,eatsFish:f.w>0,eatsMeat:!bug&&f.a>0&&/land|shore/.test(realm),eatsCarrion:!bug&&f.a>=.5&&/land|shore/.test(realm)||bug&&/^(fly|roach|cray)$/.test(k)&&realm!=='lake'||id==='Enoploclytia',plants:f.p,insects:f.i,waterlife:f.w,prey:f.a,preyMin:f.lo,preyMax:f.hi});
  const B=LIFE[k],hunts=f.a+(f.w+f.i)*.3>.4;
  if(bug)Object.assign(s,{hungry:.5,starve:clamp(r2(20*L0**.5),.5,8),young:f.young,grown:r2(clamp(60/f.young,.5,6)),life:r2(clamp(300/f.young,2,40)),most:8});
  else Object.assign(s,{hungry:r2(clamp(1.9*L0**.35/B.burn,.3,12)),starve:r2(clamp(3.4*L0**.5/B.burn**.7,.5,40)),young:r2(clamp(14*L0**-.5*B.brood,.8,60)),grown:r2(clamp(4.5*L0**.5/B.brood,.8,30)),life:r2(clamp(26*L0**.4*B.long,5,400)),most:id==='Coelophysis'?12:L0<.6?r[4]*3:L0<2?r[4]*2+1:L0<5?r[4]*2:r[4]+1});
  if(bug){const[bigger,rivals,guards,fights]=id!=='Triasacarus'&&BUGWAYS[k]||['female','none',0,0];Object.assign(s,{social:/^(fly|leafbug|roach|shell|ammo)$/.test(k)?.6:.1,range:5,roams:1.2,apart:(k==='spider'&&id!=='Triasacarus')||k==='dragon'?.5:0,territorial:(k==='spider'&&id!=='Triasacarus')||k==='dragon',groups:/^(fly|leafbug|roach|shell|ammo)$/.test(k)||id==='Triassothrips',migrates:false,season:.6,fights,fightsMates:fights>=.3,bigger,rivals,guards})}
  else{const w=ways[id]||WAYS[k];Object.assign(s,{range:r2(clamp((hunts?9.5:6.5)*L0**.35*w.range,1.6,40)),roams:hunts?1.7:1.35,apart:w.apart,territorial:w.apart>=.4,groups:!!w.groups,social:r2(w.groups?.95-.4*w.apart:clamp(.35-.3*w.apart+.2*w.guards,0,1)),migrates:realm==='land'&&(GOES.test(k)&&L0>=2.5||FOLLOWS.test(k)&&L0>=4&&hash(id)<.5),season:w.season,fights:w.fights,fightsMates:w.fights>=.3,bigger:w.bigger,rivals:w.fights>=.1?w.rivals:'none',guards:w.guards})}
  Object.assign(s,{see:S?.see,hear:S?.hear,smell:S?.smell,tracks:S?.track,nocturnal:S?S.active!=='day':undefined,daytime:S?S.active!=='night':undefined,runs:H?.awake[0],ignores:H?.awake[1],warns:H?.awake[2],attacks:H?.awake[3],notices:H?.at});
  const w=bug?null:ways[id]||WAYS[k];s.sure={food:f.sure,life:bug?'living':B.sure,territory:bug?'living':w.st,mating:bug?'living':w.sm};
  s.caves=caveUse(id,k,s,bug);
  const land=lands[id]||(bug?BUGLANDS[/^(lake|sea|shore)$/.test(realm)?realm:k]:LANDS[/^(lake|sea)$/.test(realm)?realm:k==='lizard'&&realm==='shore'?'shore':k]);s.suits=Object.fromEntries(COUNTRY.map((c,i)=>[c,land?.v[i]]));s.sure.country=land?.sure;
  s.why={country:land?.why,food:f.why,life:LIFEWHY[s.sure.life]+'.',mating:bug?'Rated like its living relatives.':w.why};return s}
// Who uses caves. The small kinds found in old cave fills in limestone probably lived in or round them, though the bones could have been washed in.
// For anything bigger it is a guess from living animals: leopards, hyenas and wolves den in caves, and grazers and giants don't. Bugs: cockroaches, spiders and beetles take to caves today.
const CAVED=/^(Clevosaurus|Diphydontosaurus|Planocephalosaurus|Tricuspisaurus|Variodens|Kuehneotherium|Morganucodon|Eozostrodon)$/,CAVEISH=/^(Pendraig|Thecodontosaurus|Pantydraco|Asylosaurus|Terrestrisuchus)$/;
const caveUse=(id,k,s,bug)=>bug?({roach:.9,spider:.6,beetle:.5,fly:.4,hopper:.3})[k]&&s.realm==='land'?({roach:.9,spider:.6,beetle:.5,fly:.4,hopper:.3})[k]:0:s.realm!=='land'||k==='man'?0:CAVED.test(id)?.9:CAVEISH.test(id)?.5:s.burrows?.4:s.length<.7&&s.hide<4?.45:s.length<1.1?.2:s.prey>=.4&&s.length<=5&&s.weight<450?.45:0;
export const TRAITS={};
// fills in the sheet for everybody. senses.js must have been filled first, with rate()
export function sheets(BIG,BUGS){for(const r of BIG)TRAITS[r[0]]=sheet(r,0);for(const r of BUGS)TRAITS[r[0]]=sheet(r,1);return TRAITS}
// meat-eater, plant-eater and so on, from the flags
export function dietWord(s){const a=s.prey+s.waterlife+s.insects;if(s.plants>=.9)return'plant-eater';if(s.plants>=.15&&a>=.15)return'omnivore';return s.insects>=.6?'insect-eater':s.waterlife>=.6?'fish and shellfish eater':'meat-eater'}
export function faults(){const bad=[];for(const id in TRAITS){const s=TRAITS[id];for(const k in FIELDS){const f=FIELDS[k],v=s[k];
      if(f.t==='scores'){let top=0;for(const c of f.of){const q=v?.[c];if(typeof q!=='number'||!(q>=0&&q<=1))bad.push(id+': '+k+' '+c+' is '+q);top=max(top,q)}if(!(top>=.8))bad.push(id+': no country really suits it');continue}
      if(f.t==='number'?typeof v!=='number'||!isFinite(v)||v<f.min||v>f.max:f.t==='bool'?typeof v!=='boolean':!f.of.includes(v))bad.push(id+': '+k+' is '+v)}
    for(const k in s)if(!FIELDS[k]&&k!=='sure'&&k!=='why')bad.push(id+': '+k+' is not on the form');for(const g of GROUPS)if(!SURE.includes(s.sure[g]))bad.push(id+': how sure of its '+g+'?');
    if(Math.abs(s.plants+s.insects+s.waterlife+s.prey-1)>.011)bad.push(id+': its food adds up to '+(s.plants+s.insects+s.waterlife+s.prey));if(s.prey>0&&!(s.preyMax>s.preyMin))bad.push(id+': hunts, but no size of prey');if(!s.nocturnal&&!s.daytime)bad.push(id+': never awake');if(s.fightsMates&&s.rivals==='none')bad.push(id+': fights, but who?')}return bad}
// names in the tables above that aren't in the cast
export const strays=()=>[...Object.keys(food),...Object.keys(ways),...Object.keys(CRAWLOWN),...DIGS.split(' '),...Object.keys(lands)].filter(id=>!TRAITS[id]);
