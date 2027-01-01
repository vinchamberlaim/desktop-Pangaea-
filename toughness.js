// How tough each kind is and where it is weak. Used by camp.js. The weak spots are not used yet.
// Weight: worked out from length and build, so it is rough: read it as "about". Hit points come from the weight, with a person of 70 kg as 100.
// Hide: 0 soft, a blunt stick hurts it. 1 thin skin. 2 tough skin: needs a sharp point. 3 thick hide or heavy scales: a sharp stick only scratches it, stone gets in.
//       4 bony plates: stone glances off too, so go for a weak spot. 5 shell: nothing you can make by hand gets through.
export const HIDES=['Soft','Thin skin','Tough skin','Thick hide','Bony plates','Shell'];
const KG={thero:.75,sauro:4,saurq:9,raui:3,rauiq:3.5,popo:1.4,aeto:4,phyto:2.5,cursor:1.5,lizard:4,drep:2,glider:1,turtle:80,ptero:.4,dicyno:37,cyno:12,amph:9,ichthy:6,plesio:7,placod:15,fish:10};
// where the length misleads: long necks and tails weigh little, and the biggest dicynodont was heavier than its length suggests
const HEAVY={Tanystropheus:60,Hyperodapedon:40,Malerisaurus:3,Langobardisaurus:.2,Tanytrachelos:.05,Lisowicia:6000,Doswellia:18,Trilophosaurus:35,Spinosuchus:22,Mecistotrachelos:.01,Trucidocynodon:16};
// weak spots by build, best one first
const SPOTS={thero:['throat','belly','eyes'],sauro:['neck','belly','eyes'],saurq:['neck, if you can reach it','belly','eyes'],raui:['throat','belly','back of the legs'],rauiq:['throat','belly','eyes'],popo:['neck','belly','shins'],aeto:['throat','back of the legs','eyes'],
  phyto:['throat','belly','eyes'],cursor:['neck','belly'],lizard:['neck','belly'],drep:['anywhere'],glider:['anywhere'],turtle:['neck','the soft skin where the legs go in'],ptero:['wings','neck'],dicyno:['throat','behind the front leg','belly'],cyno:['throat','belly'],amph:['gills and throat','belly','eyes'],ichthy:['blowholes','eyes','belly'],plesio:['neck','belly'],placod:['neck','flippers'],fish:['gills','eyes']};
const OWN={Desmatosuchus:['throat','belly, if it ever rolls over','back of the legs'],Tanystropheus:['neck: one bite was enough, by the fossils'],Saurichthys:['gills','the long thin jaws'],Gerrothorax:['the feathery gills on the outside of its neck','belly'],Proganochelys:['throat, under the spikes','the soft skin where the legs go in']};
const HIDE={turtle:5,placod:4,aeto:4,phyto:3,raui:3,rauiq:3,saurq:3,dicyno:3,ichthy:2,plesio:2,amph:2,popo:2,ptero:1,glider:0,drep:1},OWNHIDE={Vancleavea:4,Doswellia:4,Acaenasuchus:4,Revueltosaurus:4,Hyperodapedon:3,Trilophosaurus:2,Spinosuchus:2,Tanystropheus:2,Chinlestegophis:0,Rileymillerus:0,Funcusvermis:0,Dapedium:3,Semionotus:3,Paralepidotus:3,Hemicalypterus:3,Lophionotus:3,Hybodus:2,Birgeria:2,Lisowicia:3,Trucidocynodon:2,Scalenodontoides:2,Riojasuchus:3,Ornithosuchus:3,Hemiprotosuchus:3,Coloradisuchus:3,Redondavenator:3,Dromicosuchus:2,Hesperosuchus:2};
const BUGWEAK={shell:5,ammo:5,horse:3,cray:3,beetle:2};
// row: a line of the cast, BIG or BUGS
export function toughness(row){const n=row[0],k=row[1];if(row.length===7)return{kg:0,hp:1,hide:BUGWEAK[k]||0,weak:['a good stamp']};
  const L=row[2],kg=HEAVY[n]||KG[k]*L**3*(row[6].bk||1)**2,hp=Math.max(1,Math.round(100*(kg/70)**.6)),big=kg>400?3:kg>12?2:1;
  return{kg,hp,hide:OWNHIDE[n]??Math.max(HIDE[k]??big,kg>400&&k!=='fish'&&k!=='ichthy'?3:0)*1,weak:OWN[n]||(kg<.5&&k!=='turtle'&&k!=='fish'?['anywhere: one hit would do it']:SPOTS[k])}}
// What a fish that is L metres long weighs, in kilos. A small one is drawn bigger than life so that it can be seen, and it weighs, and feeds you, as the one you see: sizeOf in life.js
export const seenLong=L=>L>2?L:2*Math.sqrt(L/2);
export const heft=(row,L=row[2])=>toughness(row).kg*(seenLong(row[6].draw?row[6].draw*L/row[2]:L)/row[2])**3;
