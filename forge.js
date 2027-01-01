// How hot a fire gets, and what heat does to clay and to green stone. No picture and no page in here, so tools/test-forge.mjs can run it.
// One sum for every fire: what burns in it, how much of that is alight, what keeps the heat in, and how much air it gets. Nothing in here asks what sort of fire it is for.
// What rests on something real: clay turns to pot for good at some 600 °C, which an open wood fire reaches and not by much. Copper melts at 1085 °C, which takes charcoal, walls and blown air, and its green ore gives up the metal when charcoal burns shut in with it.
// People fired clay long before they smelted anything, and the first smelting was done in pots hardly bigger than a hand. Copper does stain the Late Triassic red beds of Arizona and New Mexico green. The flames over it are green too.
// The game never says how hot it is. The colour of the embers does
import {BURNS,flame,coalHeat} from './rules.js?v=1905300000';
// wood, charcoal: how hot each can get, in °C. full: how much has to burn for most of that. keep: what it loses to the open air, by what stands round it (GRATE): bare ground, a ring, a hearth, a chimney in three courses, and a kiln of clay. air: how much hotter with a bellows. hard: how much faster it then burns
export const FORGE={wood:780,charcoal:950,full:.6,keep:[.88,.91,.95,.95,.95,.95,1.15],air:1.2,hard:1.6,blowing:1.5,
  // What can be in the fire, by number, as that is what goes over the air. need: the heat at which it starts to change. secs: how long it takes at that
  pot:1,ore:2,stone:3,bad:4,need:[0,600,1085,480,600],secs:[0,40,45,14,16],
  // crack: how likely raw clay is to burst in a fire, and in one that is fierce already when it goes in. sherds: how often a pot is broken getting the metal out of it
  crack:[.1,.6],fierce:450,sherds:.4,
  load:{greenstone:3,charcoal:2},kiln:{clay:6,stone:6},tell:3};
export const KILN=6;
export const degrees=(f,grade=0,blown=0)=>{let h=0,c=0;for(const k in f.bed){const q=f.bed[k][1]*BURNS[k].hot;h+=q;if(k==='charcoal')c+=q}const e=coalHeat(f.coal),H=h+e;if(!(H>0)||f.bank)return 20+200*(f.bank?1:0);
  const top=(h*FORGE.wood+c*(FORGE.charcoal-FORGE.wood)+e*FORGE.wood)/H;return 20+(top-20)*(1-Math.exp(-H/FORGE.full))*FORGE.keep[grade]*(blown>0?FORGE.air:1)};
// one moment of whatever is in it. Gives 'done' the moment it is, 'burst' when a pot goes, and nothing otherwise
export function bake(f,deg,dt){const k=f.in;if(!k)return'';if(deg>=FORGE.need[k]&&f.it<FORGE.secs[k]){f.it=Math.min(FORGE.secs[k],(f.it||0)+dt);if(f.it>=FORGE.secs[k]){if(k===FORGE.bad||k===FORGE.stone)f.in=f.it=0;return k===FORGE.bad?'burst':'done'}}return''}
export const baked=f=>f.in>0&&f.it>=FORGE.secs[f.in];
// how strongly the flames are coloured, 0 to 1. Shut in a pot, less of it gets out
export const greened=(f,deg)=>(f.in===FORGE.stone?1:f.in===FORGE.ore&&!baked(f)?.45:0)*Math.min(1,Math.max(0,(deg-430)/120));
