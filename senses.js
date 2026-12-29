// What each kind can see, hear and smell. 0 is useless, 1 is the best there was.
// Skull casts show the size of the parts of the brain that handled smell and the shape of the inner ear, but only for a few kinds here.
// Everything else goes by build and by the nearest living relatives. "from" says which: fossil, living, or guess.
// track: follows a scent to where it leads. active: when it is up and about, day, night or both; nobody can be sure for most of them.
//   Read for this: phytosaur brains, Lautenschlager and Butler 2016, peerj.com/articles/2251. Early dinosaur Buriolestes and its relative Macrocollum, PMC7930773.
//   The Triassic croc relatives Prestosuchus, app.pan.pl app005272018, and Saurosuchus, PubMed 38133536. Morganucodon, Rowe and others 2011.
const S=(see,hear,smell,track,active,from,note)=>({see,hear,smell,track:!!track,active,from,note});
const BUILD={
thero:S(.9,.6,.45,0,'both','living','Big eyes. Close relatives of the first dinosaurs had small smell centres and hunted by sight.'),
sauro:S(.6,.45,.7,0,'both','fossil','Its line had larger smell centres than the earliest dinosaurs did.'),
saurq:S(.5,.4,.7,0,'both','fossil','A good nose for its line, a head too high to miss much, and in no hurry to look.'),
raui:S(.65,.5,.85,1,'both','fossil','Skull casts of relatives look much like a crocodile’s, with a better nose than expected. It can follow a trail.'),
rauiq:S(.6,.5,.85,1,'both','fossil','Skull casts of relatives look much like a crocodile’s, with a better nose than expected. It can follow a trail.'),
popo:S(.9,.55,.35,0,'day','living','Huge eyes set high on a long neck, like an ostrich. It sees you first.'),
aeto:S(.4,.45,.7,0,'both','guess','Small eyes and a digging snout suggest it found food by nose.'),
phyto:S(.6,.55,.7,1,'both','fossil','A brain much like a crocodile’s. Eyes and nostrils on top, so it can watch and sniff with the rest under water.'),
cursor:S(.75,.6,.65,1,'both','living','Early crocodile line: quick eyes, and probably the family nose.'),
lizard:S(.7,.3,.55,0,'day','living','Like a lizard or a tuatara: quick to see movement, poor at hearing.'),
drep:S(.8,.3,.3,0,'day','living','Eyes that face forward, for judging a grab. Like a chameleon, it hunts by looking.'),
glider:S(.8,.3,.3,0,'day','living','You can’t glide between trees without good eyes.'),
turtle:S(.45,.2,.6,0,'day','living','Living tortoises hear little and find food largely by smell.'),
ptero:S(.95,.5,.15,0,'day','fossil','Pterosaur skull casts show large sight areas and small smell ones.'),
dicyno:S(.45,.35,.55,0,'both','living','An early relative’s inner ear suggests it heard only low sounds.'),
cyno:S(.4,.7,.9,1,'night','fossil','Skull scans of Morganucodon show enlarged smell areas. Nose, whiskers and ears, probably at night.'),
amph:S(.35,.3,.4,0,'both','living','Eyes on top of a flat head. It notices movement and ripples: stand still and it may not see you at all.'),
ichthy:S(.95,.4,.3,0,'both','living','Among the largest eyes for their size of any animal.'),
plesio:S(.7,.3,.5,0,'both','guess','Hunted by sight under water, most likely.'),
placod:S(.5,.3,.5,0,'day','guess','It looked for things that don’t run away.'),
fish:S(.6,.5,.5,0,'both','living','Sees well close up, and feels your movements in the water along its sides.')};
const SAME={
'Liliensternus Gojirasaurus Zupaysaurus':S(.85,.6,.6,1,'both','guess','Bigger meat-eaters of its line had better noses later on. Here it gets some of that, and can follow a trail.'),
'Dromomeron Saltopus Scleromochlus':S(.85,.55,.3,0,'both','living','Big-eyed and jumpy, and close kin of the pterosaurs.'),
'Silesaurus Eucoelophysis Kwanasaurus Sacisaurus Technosaurus Soumyasaurus':S(.8,.55,.45,0,'day','living','Side-facing eyes for spotting trouble early.'),
'Trucidocynodon':S(.6,.6,.85,1,'both','living','A dog-like hunter from a line with good noses. It can follow a trail.'),
'Scalenodontoides Siriusgnathus Oligokyphus Boreogomphodon':S(.5,.55,.75,0,'both','living','A plant-eater from a line with good noses.'),
'Hyperodapedon Spinosuchus Trilophosaurus Acaenasuchus Revueltosaurus Doswellia':S(.5,.35,.55,0,'day','guess','Nothing in its skull stands out, so it is rated as a middling reptile.'),
'Skybalonyx Unguinychus':S(.5,.4,.5,0,'both','guess','Known only from claws. Rated as something that dug for its food.'),
'Chinlestegophis Funcusvermis':S(.1,.4,.8,0,'night','living','A burrower close to the caecilians, which are nearly blind and live by smell.'),
'Hybodus Acrodus Polyacrodus Nemacanthus Synechodus Pseudodalatias Lissodus Lonchidion Reticulodus Mooreodontus':S(.55,.6,.95,1,'both','living','A shark. It can follow a trace of blood through the water.'),
'Ceratodus Ptychoceratodus Arganodus':S(.25,.4,.8,0,'both','living','Living lungfish have poor eyes and find food by smell and touch.')};
const BUG={dragon:S(1,.2,.1,0,'day','living','Eyes that wrap right round its head.'),roach:S(.3,.9,.9,1,'night','living','Feels the air you push ahead of you, and finds food by smell.'),fly:S(.8,.3,.9,1,'day','living','Fast eyes, and a nose for food.'),hopper:S(.45,.9,.5,0,'night','living','Hears through its legs, and goes quiet at a footstep.'),spider:S(.4,.9,.3,0,'both','living','Feels your steps through the ground.'),beetle:S(.3,.3,.8,1,'both','living','Finds its way by smell.'),cray:S(.4,.5,.8,1,'night','living','Tastes and smells the water with its feelers.')},BUG0=S(.35,.3,.6,0,'both','living','Simple eyes, and a sense of smell for finding food and mates.');
const EXTRA={Triassonepa:S(.6,.5,.3,0,'both','living','An ambusher: sees and feels ripples.'),Phragmoteuthis:S(.95,.3,.4,0,'both','living','Eyes as good as a fish’s, or better.'),Prosechamyia:BUG.fly};
// How wide each kind sees, in degrees round its head. all: everything either eye covers; the rest is blind, behind it. ov: the middle part that both eyes cover.
// That follows from where the eyes sit. Only a few animals here have skulls whose eyes have been studied for it. "from" says what each rests on: fossil, relatives, or guess.
//   Stevens 2006, Binocular vision in theropod dinosaurs: about 20 degrees of overlap in the big meat-eaters measured, much like a crocodile, and up to 60 in the later raptors.
//   Avicranium's eye sockets face forwards (Pritchard and Nesbitt 2017, PMC5666248), so the drepanosaurs get the most overlap here.
//   Living lizards: eyes at the sides, with a small overlap in front (Lizard visual ecology, 2024, doi 10.3389/famrs.2024.1426675).
// So plant-eaters do see a little further round than hunters, but no big hunter of the time is known to have looked straight ahead the way a cat or an owl does.
const V=(ov,all,from)=>({ov,all,from});
const FIELD={thero:V(26,285,'relatives'),sauro:V(15,315,'guess'),saurq:V(10,320,'guess'),raui:V(20,280,'relatives'),rauiq:V(20,280,'relatives'),popo:V(16,320,'guess'),aeto:V(10,310,'guess'),phyto:V(22,290,'relatives'),
  cursor:V(22,295,'relatives'),lizard:V(18,310,'relatives'),drep:V(60,230,'fossil'),glider:V(24,300,'relatives'),turtle:V(28,280,'guess'),ptero:V(24,295,'guess'),dicyno:V(12,310,'guess'),cyno:V(30,275,'guess'),
  amph:V(28,300,'guess'),ichthy:V(14,315,'guess'),plesio:V(30,285,'guess'),placod:V(24,290,'guess'),fish:V(20,325,'relatives')};
const WIDE={Silesaurus:1,Eucoelophysis:1,Kwanasaurus:1,Sacisaurus:1,Technosaurus:1,Soumyasaurus:1}; // side-facing eyes
export const SENSES={};
// rows: the cast, BIG and BUGS together. Fills SENSES by name
export function rate(rows){const own={...EXTRA};for(const k in SAME)for(const n of k.split(' '))own[n]=SAME[k];for(const r of rows){const s=own[r[0]]||(r.length===7?BUG[r[1]==='weevil'?'beetle':r[1]]||BUG0:BUILD[r[1]]),f=WIDE[r[0]]?V(10,322,'guess'):FIELD[r[1]];SENSES[r[0]]=f&&s?{...s,field:f}:s}return SENSES}
const how=v=>v>.8?'superb':v>.6?'good':v>.4?'fair':v>.2?'poor':'very poor';
export function senseLine(n){const s=SENSES[n];return s?'Sight '+how(s.see)+', hearing '+how(s.hear)+', smell '+how(s.smell)+(s.from==='guess'?' (a guess)':'')+'. '+(s.field?'Sees about '+s.field.all+'° round its head, with both eyes on the middle '+s.field.ov+'°'+(s.field.from==='fossil'?'':s.field.from==='guess'?' (a guess)':' (going by its relatives)')+'. ':'')+s.note:''}
