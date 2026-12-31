// The one round button in Walk, and the round menu behind it. A tap uses whatever is in your hand. Holding it opens the menu: slide towards something and let go, or let go in the middle and tap.
// Everything else that used to stand on the screen is reached from here, so the world stays in view. To add something, give it a place in spots() or in a sub-menu.
// The old buttons are still in the page, unseen in Walk, and the menu presses them: what they do is decided where it always was.
const $=i=>document.getElementById(i),{PI,cos,sin,hypot,atan2,round}=Math,NS='http://www.w3.org/2000/svg';
const I={exit:'M13 4H5v16h8M10 12h11M17 8l4 4-4 4',hand:'M8 12V5.500a1.500 1.500 0 0 1 3 0V11M11 10.500V4a1.500 1.500 0 0 1 3 0v6.500M14 11V5.500a1.500 1.500 0 0 1 3 0V14c0 4-2 6.500-5.500 6.500-3 0-4.300-1.500-5.700-4.300L4 12.800c-.6-1.500 1.300-2.500 2.300-1.200L8 14',
  stick:'M5 20L18 4M11.500 12l5 1',stone:'M4 15l2.500-6L12 6l6 2.500 2 6-4 4H7z',knife:'M12 3l3.500 5-2 7h-3l-2-7zM10.500 15v6h3v-6',axe:'M7 21L15 5M10.500 5.500c3-3 7-2 9 1.500l-4.500 4.500z',spear:'M4 20L16.500 7.500M20.500 3.500l-1.500 6-4.500-4.500z',
  torch:'M8 21l4-9M13 12c-3-1-3.500-4-1-6.500 0 1.500 1 2 1.500 1 .5-1.500 0-3 0-4 3 2 5 5 3.500 7.500-.8 1.500-2.300 2.300-4 2z',food:'M14.500 3.500a6 6 0 0 1 5 9.500c-2 2.800-5.500 3-8 2l-3 3a1.900 1.900 0 1 1-2.700 1.200A1.900 1.900 0 1 1 7 16.500l2.600-2.900c-1-2.600-.8-6 2-8.500a5.800 5.800 0 0 1 2.900-1.600z',
  bag:'M5 9h14l-1.500 11h-11zM8.500 9a3.500 3.500 0 0 1 7 0',sneak:'M4 18h16M6 14c2-4 5-6 8-6l3 2M14 8a2 2 0 1 1 3.500-1.500',walk:'M8 21l3-6.500L10 9l4 1 3 2.500M10 9l-3 1.500-1 3M11 14.500l3.500 2L16 21M13 2.500a2 2 0 1 0 .1 0',loud:'M4 10v4h3l5 4V6L7 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
  sky:'M2 9c3.500-2.500 7-2 10 2.500C15 7 18.500 6.500 22 9M12 11.500c-.8 2-.8 4 0 6 .8-2 .8-4 0-6',menu:'M5 7h14M5 12h14M5 17h14',up:'M12 20V5M6 11l6-6 6 6',here:'M6 12h.1M12 12h.1M18 12h.1'};
I.redseed=I.soakseed=I.yellowseed=I.seed='M12 6a6 5.500 0 1 0 .1 0M12 6l2-3';I.nut='M5 18c0-6 6-13 13-14 1 7-6 13-13 14z';I.blood='M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z';
I.bonespear=I.tuskspear=I.hardspear=I.spear;I.bigspear='M3 20.500L14.500 9M4.500 21.500L15.500 10.500M21 3l-2 7.500-5.500-5.500z';
// hides, and what you wear
I.hide=I.bighide=I.rawhide=I.bigrawhide='M6 3l3 2.500h6L18 3l2 3-2.500 3v6l2.500 3-2 3-3-2.500H9L6 21l-2-3 2.500-3V9L4 6z';I.cape=I.cloak='M9 4a3 3 0 0 1 6 0c3 1 4 3 4.500 6L21 20c-6 1.500-12 1.500-18 0l1.500-10C5 7 6 5 9 4zM12 6v14.500';I.coat='M9 4a3 3 0 0 1 6 0l5 2.500 1 5-3.500.5V20h-11v-8L3 11.500l1-5zM6.500 13h11M12 6v14';
Object.assign(I,{plated:I.coat+'M8 15h2.500M13.500 15H16M8 18h2.500M13.500 18H16',sinew:'M7 3c3 5-3 9 1 18M12 3c2 6-2 10 0 18M17 3c-3 5 3 9-1 18M5 6h14',needle:'M4 20L17 7M20.500 3.500a2.200 2.200 0 0 1-1 4l-2.500-.5-.5-2.500a2.200 2.200 0 0 1 4-1zM8 21c4 1 8-2 12-6',shirt:'M8 4l4 2.500L16 4l5 3.500-2.500 4L17 10.500V21H7V10.500l-1.500 1L3 7.500zM12 6.500V13',leggings:'M6 3h12l1 18h-5l-2-11-2 11H5zM6 6.500h12',shoes:'M3 7h5v5c2 1 4 1.500 4 4.500H3zM12 12.500h4v4c2.500.7 5 1.500 5 4.500h-9zM3 9.500h5',hood:'M12 3c5 0 7.500 4 7.500 9 0 4 1 6 2 8H2.500c1-2 2-4 2-8 0-5 2.500-9 7.500-9zM12 7.500c-3 0-4 2.500-4 5S9.500 17 12 17s4-2 4-4.500-1-5-4-5z',
  toothband:'M3 14c4 3 14 3 18 0v4c-4 3-14 3-18 0zM5 14.500L6 8l2.500 7.500M10 16l2-9 2 9M15.500 15.500L18 8l1 6.500',skullhat:'M5 9c-1-7 15-7 14 0l-1.500 4h-11zM9 8.500h.1M15 8.500h.1M10 13v-2M14 13v-2M7 13l-2 8M17 13l2 8M9 16.500a3.500 3.500 0 0 0 6 0',clawneck:'M4 4c0 9 4 11 8 11s8-2 8-11M7 12.500l-1 5 3-3.500M11 15l1 6 1.500-6M17 12.500l1.500 5-4-3.500',beadneck:'M4 4c0 9 4 12 8 12s8-3 8-12M6 10.500a1.500 1.500 0 1 0 .1 0M9 14a1.500 1.500 0 1 0 .1 0M12.500 15a2 2 0 1 0 .1 0M16 13.500a1.500 1.500 0 1 0 .1 0M18.500 9.500a1.500 1.500 0 1 0 .1 0'});
// things that burn, and things to burn them with
Object.assign(I,{made:'M7 21l5-10M9.500 9.500l5.500 2.700 2-4.500-5.300-2.500zM13 4c.5-1 .3-1.800 0-2.500 1.500.5 2.500 1.700 2.200 3',firesticks:'M12 3v13M4 18.500h16M9.500 18.500a2.500 2.500 0 0 1 5 0',tinder:'M12 5a7 7 0 1 0 7 7 5 5 0 1 0-5 5 3 3 0 1 0-3-3',kindling:'M5 18c0-6 6-6 6-1s-5 3-3-2 8-7 10-10M13 14c3-3 6-1 4 2',fibre:'M12 21V8M12 21C11 14 8 9 5 7M12 21c1-7 4-12 7-14M12 21C10 17 6 14 3.500 13.500M12 21c2-4 6-7 8.500-7.500',twigs:'M8 21l4-18M12 21L9 4M16 21L13 4M10 12l-4-4M13.500 10L18 6',bark:'M8 3c-2 6-2 12 0 18h8c-2-6-2-12 0-18zM11 7v4M12 13v5',log:'M4 9h12a3 4 0 0 1 0 8H4a3 4 0 0 1 0-8zM16 9a3 4 0 0 0 0 8',punk:'M5 16c-1-5 2-9 6-9 5-2 9 2 8 6 0 4-4 6-7 5-3 1-6 1-7-2zM10 12h.1M14 11h.1M13 15h.1',crust:'M3 9c4-3 14-3 18 0-2 3-5 2-7 3-4 1-9 0-11-3zM6 16c3-2 9-2 12 0-3 3-9 3-12 0z',knob:'M5 18c-2-5 1-11 6-12 6-1 9 5 8 12zM9 11h.1M13 9h.1M15 14h.1',jelly:'M6 18a3 3 0 1 1 1-6 3.500 3.500 0 0 1 6-3 3.500 3.500 0 0 1 5 4 2.800 2.800 0 0 1 0 5z',resin:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',tallow:'M5 15c0-5 3-8 7-8s7 3 7 7-3 4-7 4-7 0-7-3zM9 12c1-1.500 2.500-2 4-2',embers:'M4 14a8 6 0 0 0 16 0zM9 11c0-2 2-2 2-4M14 11c0-2 2-2 2-4'});
// what you can build, seen from the front or a corner. The filled-in feel comes from the ground line under the ones that stand
Object.assign(I,{p_base:'M3 11l9-4 9 4-9 4zM3 11v5M21 11v5M12 15v5M3 13.500l9 4 9-4',p_wall:'M4 20V5M8 20V4M12 20V5M16 20V4M20 20V5M3 9h18M3 15h18',p_corner:'M12 20V5M3 17V4M7.500 18.500V4.500M21 17V4M16.500 18.500V4.500M3 8l9 2.500L21 8M3 13l9 2.500 9-2.500',p_lean:'M4 20h16M6 20L14 4M10 20l7-14M8.500 14.500l5 1M11 9.500l5 1M17 20l-3-7',p_floor:'M2 12l10-5 10 5-10 5zM6 10l10 5M9 8.500l10 5M2 12v2l10 5 10-5v-2',p_roof:'M2 15L12 5l10 10M5 12v3M8.500 8.500V13M12 5v7M15.500 8.500V13M19 12v3',p_door:'M4 20V4h16v16M9 20V9h6v11M4 8h16',p_stone:'M3 20h18v-5H3zM9 15v5M16 15v5M5 15v-5h14v5M12 10v5M7 10V5h10v5M11 5v5',p_stakes:'M2 20h20M4 20L9 6M8.500 20l5-14M13 20l5-14M17.500 20L21 10M4 14.500h16',p_logwall:'M2 5h20v5H2zM2 10h20v5H2zM2 15h20v5H2zM6 3v18M18 3v18',p_logdoor:'M2 4h20v4H2zM2 8h6v4H2zM2 12h6v4H2zM2 16h6v4H2zM16 8h6v4h-6zM16 12h6v4h-6zM16 16h6v4h-6z',p_cabin:'M1 6h22M1 10h22M1 14h22M1 18h22M5 4v16M19 4v16M5 8h2M5 12h2M5 16h2M17 8h2M17 12h2M17 16h2',p_cabindoor:'M1 5h22M1 8.500h22M1 12h8M15 12h8M1 15.500h8M15 15.500h8M1 19h8M15 19h8M5 3v17M19 3v17M9 8.500V21M15 8.500V21',p_stonedoor:'M2 4h20v4H2zM3 8v13h5V8M16 8v13h5V8M3 12.500h5M3 17h5M16 12.500h5M16 17h5',p_ladder:'M9 21l5-18M7 17l5 1M8.500 12.500l5 1M10 8l5 1'});
I.bowl='M3 10h18c0 5-3.500 9-9 9s-9-4-9-9zM7 6.500c1.500-1.500 3 1.500 4.500 0s3 1.500 4.500 0';
I.cup=I.badcup='M4 9c0-2 16-2 16 0 0 5-3 7-6 8v4h-4v-4c-3-1-6-3-6-8zM4 9c0 2 16 2 16 0';
I.mask='M5 4c4-2 10-2 14 0 1 8-2 15-7 17-5-2-8-9-7-17zM8 9.500l3 1M16 9.500l-3 1M12 10v4M9 16.500h6M9 3L8 0M12 2.500V0M15 3l1-3';
I.ear='M7 10a5.500 5.500 0 0 1 11 0c0 4-3.500 4.500-4 8a3 3 0 0 1-5.500 1M10 10a2.500 2.500 0 0 1 5 0c0 1.800-2 2-2 4';
I.dance='M12 2.500a2 2 0 1 0 .1 0M12 7l1 7M12 8.500L7 8 5 3M12 8.500l5-1 2-5M13 14l-4 3 1 4M13 14l4 2 3-1';
I.drum='M5 7c0-4 14-4 14 0s-14 4-14 0zM5 7l1.500 12c2 2.500 9 2.500 11 0L19 7M8 10l2.500 10.500M12 10.300l-2 10M16 10l-2.500 10.500';
I.slab='M2 13l4-4h15l1 3-4 4H3zM2 13l16 0 4-1';I.split='M4 8h11l4 3v6H4zM4 8l4 3h11M8 11v6';I.gum=I.resin;I.grease=I.oil=I.tallow;
// to put up at a camp
Object.assign(I,{build:'M4 20V9l8-5 8 5v11M4 20h16M9 20v-7h6v7M4 9h16',walls:I.p_wall,fire:'M4 20l16-4M4 16l16 4M12 15c-4 0-5-4-3-6.500 0 1 1 1.500 1.500 1C10 7 11 5 12.500 3c0 3 4 4.500 3.500 8-.3 2.500-2 4-4 4z',rope:'M7 5c0-3 10-3 10 0v14c0 3-10 3-10 0zM7 9l10-4M7 13l10-4M7 17l10-4',basket:'M4 10h16l-2 10H6zM7 10c0-8 10-8 10 0M4.500 14h15M9 10l1 10M15 10l-1 10',stash:'M3 9l9-4 9 4v9l-9 3-9-3zM3 9l9 3 9-3M12 12v9',stonepile:'M3 19a3 3 0 0 1 6 0zM9 19a3 3 0 0 1 6 0zM15 19a3 3 0 0 1 6 0zM6 15a3 3 0 0 1 6 0zM12 15a3 3 0 0 1 6 0zM9 11a3 3 0 0 1 6 0z',logpile:'M3 5v15M21 5v15M4 17a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0M9.500 17a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0M15 17a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0M7 12a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0M12.500 12a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0',bed:'M3 19v-5h18v5M3 16h18M5 14c0-5 4-3 6 0 1-4 6-5 8 0',strips:'M4 21V5M20 21V5M3 7h18M8 7v8M12 7v10M16 7v7',rack0:'M4 21L6 3M20 21L18 3M3 5h18M3 18h18M8 7h8l1 9H7z',snare:'M5 21V8M5 9c4-7 9-4 9-1M14 8v2M14 10a5 5 0 1 0 .1 0',deadfall0:'M3 9L20 4l1 4L4 13zM12 10v5l3 5M3 20h18',deadfall1:'M3 13L18 4l3 4L6 17zM15 12l1 8M3 20h18',trench:'M2 7h20M2 11h4l1 8M22 11h-4l-1 8M7 19h10M9 7v4M15 7v4',pit:'M2 8h5l2 11h6l2-11h5M10 5l2 3 2-3M12 8V2'});I.heap=I.fire;I.rack1=I.rack0;
// for fishing
Object.assign(I,{harpoon:'M4 20L16 8M13 5l7-1-1 7M10 10l-1 4 4-1M4 20c4 2 9 2 11-1s5-1 6 1',castnet:'M12 4C6 6 3 12 3 18M12 4c6 2 9 8 9 14M12 4v15M3 18c5 3 13 3 18 0M6 10c4 2 8 2 12 0M3 18v2M12 20v2M21 18v2',gillnet:'M4 3v18M20 3v18M4 6h16M4 11h16M4 16h16M9 6v10M14.500 6v10',noose:'M3 21L13 11M13 11a4.500 4.500 0 1 1 3 1z',lure:'M3 12c4-6 10-6 14 0-4 6-10 6-14 0zM17 12l4-3v6zM7 11h.01',leister:'M4 20L15 9M12.500 6.500l5 5M12.500 6.500L15 2.500M15 9l5.500-5.500M17.500 11.500l4-2.500',line:'M5 4c6 0 8 3 8 8v3a3.500 3.500 0 0 1-7 0M13 12v3M4.500 16.500L6 14.500l2 1.500',rod:'M3 21L19 4M19 4v10a2.500 2.500 0 0 1-5 0',hook:'M15 3v11a4.500 4.500 0 0 1-9 0v-2l3 2.500M13 3h4',gorge:'M4 18L20 6M9 12l6 0',cord:'M12 5c5 0 8 2 8 4s-3 4-8 4-8-2-8-4 3-4 8-4zM4 9v5c0 2 3 4 8 4s8-2 8-4V9M18 17l3 3',net:'M3 21l8-8M9 9a5.500 5.500 0 1 0 11-1 5.500 5.500 0 1 0-11 1zM10 6l9 6M12.500 13.500L18 4M9.500 10L16 3M13 14l7-5',fishtrap:'M3 12c4-6 10-7 18-6v12c-8 1-14 0-18-6zM9 7.500v9M15 6v12M21 9l-6 3 6 3'});
// to furnish a home with
Object.assign(I,{skull:'M4 13c-2-9 18-12 17-1l1 3-6 1-2 3H7l-1-4zM9 9.500a2 2 0 1 0 .1 0M16 10h.1M10 19v-2M13 19v-2',shelf:'M5 3v18M19 3v18M3 9h18M3 16h18M9 9a2 2 0 1 1 4 0',seat:'M6 8c0-4 12-4 12 0s-12 4-12 0zM6 8v10c0 4 12 4 12 0V8M10 8h4',rug:'M3 6l4 2h10l4-2-2 6 2 6-4-2H7l-4 2 2-6z'});I.bigrug=I.rug;
export const pics=I;
export const icon=k=>{const s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',I[k]||I.here);s.append(p);return s};
// how long a press is a hold, and how far to slide before it points at something, in pixels
const HOLD=240,FAR=30;

import {within,page,sorted,BUILD} from './rules.js?v=1867300000';
export function wheel({me,camp,stance,ears}){
  const B=$('held'),R=$('ring'),btn=(k,n,f,sub,c)=>({k,n,f,sub,c});let open=null,on=-1,press=null,skip=0;
  // listening for one sort of creature. The colour is the one its sounds show in
  const listening=()=>[...(ears.want?[btn('ear','Stop listening',()=>ears.stop())]:[]),btn('ear','Listen to everything',()=>ears.start('all')),...Object.entries(ears.sorts).map(([k,o])=>btn('ear',o.n,()=>ears.start(k),0,o.c)),btn('loud',me().st==='loud'?'Calm down':'Be loud',()=>stance(me().st==='loud'?'walk':'loud'))];
  const hold=h=>btn(h.k,h.n,()=>camp().takeUp(h.k)),things=()=>{const L=camp().holds();return[btn('hand','Empty hands',()=>camp().takeUp('')),...(L.length<6?L.map(hold):sorted(L).map(([n,q])=>q.length<2?hold(q[0]):btn(q[0].k,n,0,()=>q.map(hold))))]};
  // things to do. One that stands for several opens the list of them
  const deeds=L=>L.map(o=>btn('hand',o.n,()=>camp().pick(o.n),o.of&&(()=>o.n===BUILD?build():inside(o)))),inside=o=>o.of.map(q=>btn('hand',within(q.n),()=>camp().pick(q.n)));
  // eight places, always in the same spot so that your thumb can learn them. null leaves a gap. The first is straight up, then clockwise
  const build=()=>Object.assign(camp().buildable().map(r=>btn(r.k,r.n,r.f)),{tiles:1});
  const spots=()=>{const st=me().lie||['limp','held'].includes(me().st)?'crawl':me().st,more=camp().acts;return[
    /* what else there is to do here is behind the dots over the round button */camp().buildable().length?btn('build','Build',0,build):more.length?btn('here','Do here',0,()=>deeds(camp().acts)):null,
    camp().holds().length?btn(camp().data.held||'hand','Hold',0,things):null,
    btn('bag','Bag',()=>$('pack').click()),
    st==='crawl'?null:btn('ear','Listen, or be loud',0,listening),
    btn('menu','Menu',()=>$('menu').click()),
    btn('exit','Exit',()=>$('up').click()),
    $('sky')&&!$('sky').hidden?btn('sky','Look from above',()=>$('sky').click()):null,
    st==='crawl'?null:btn('sneak',st==='sneak'?'Stand up':'Sneak',()=>stance(st==='sneak'?'walk':'sneak'))]};
  function point(i){if(i===on)return;on=i;[...R.children].forEach(b=>b.classList.toggle('on',+b.dataset.i===i));if(i>=0)try{navigator.vibrate?.(8)}catch{}}
  function draw(L,list){const tiles=list&&L.tiles;if(list)L=page(L,q=>btn(L.every(o=>o.k==='hand')?'hand':'here','More',0,()=>Object.assign(q,{tiles})),tiles?8:undefined);open=L;on=-1;R.className=tiles?'list tiles':list?'list':'';
    R.replaceChildren(...L.map((o,i)=>{if(!o)return'';const b=document.createElement('button'),s=document.createElement('span');b.dataset.i=i;s.textContent=o.n;if(!list||o.k!=='hand'||L.some(q=>q&&q.k!=='hand')){const q=icon(o.k);if(o.c)q.style.color=o.c;b.append(q)}b.append(s);if(!list){const a=i/L.length*2*PI;b.style.left=50+42*sin(a)+'%';b.style.top=50-42*cos(a)+'%'}b.onclick=()=>choose(i);return b}).filter(Boolean));
    R.hidden=$('ringback').hidden=false;document.body.classList.add('ring');B.setAttribute('aria-expanded','true')}
  function shut(){if(!open)return;open=null;on=-1;R.hidden=$('ringback').hidden=true;document.body.classList.remove('ring');B.setAttribute('aria-expanded','false')}
  function choose(i){const o=open?.[i];if(!o)return shut();if(o.sub){const L=o.sub();if(!L.length)return shut();return draw(L,true)}shut();o.f()}
  const show=()=>{if(!me()||me().dead||document.body.classList.contains('sky')||camp().busy())return false;draw(spots());try{navigator.vibrate?.(14)}catch{}return true};
  const more=()=>{if(me()&&!me().dead)draw(deeds(camp().rest),true)},choices=o=>{if(me()&&!me().dead)draw(o.n===BUILD?build():inside(o),true)};

  B.setAttribute('aria-haspopup','true');B.setAttribute('aria-expanded','false');
  B.addEventListener('contextmenu',e=>{e.preventDefault();if(!press&&!open)show()});
  B.addEventListener('pointerdown',e=>{if(e.button)return;skip=0;if(open){shut();skip=1;return}try{B.setPointerCapture(e.pointerId)}catch{}press={id:e.pointerId,at:e.timeStamp,x:e.clientX,y:e.clientY,t:setTimeout(()=>{if(press&&show()){press.open=1;skip=1;aim()}},HOLD)}});
  // which way the thumb has slid since it went down. It may already have moved before a slow frame let the menu open
  // In a short, wide window the ring is an oval, so the slide is judged by where things look to be
  const aim=()=>{const dx=press.dx||0,dy=press.dy||0;if(hypot(dx,dy)<FAR)return point(-1);const n=open.length,k=R.offsetWidth/R.offsetHeight||1,i=(round(atan2(dx,-dy*k)/(2*PI)*n)+n)%n;point(open[i]?i:-1)};
  B.addEventListener('pointermove',e=>{if(!press||press.id!==e.pointerId)return;press.dx=e.clientX-press.x;press.dy=e.clientY-press.y;if(press.open&&open)aim()});
  B.addEventListener('pointerup',e=>{if(!press||press.id!==e.pointerId)return;const p=press;press=null;clearTimeout(p.t);if(p.open){if(open&&on>=0)choose(on)}else if(e.timeStamp-p.at>HOLD&&show())skip=1}); // a slow frame can hold the timer up
  B.addEventListener('pointercancel',()=>{if(press){clearTimeout(press.t);if(press.open)shut();press=null}});
  // the click that ends a hold is not a tap
  B.addEventListener('click',e=>{if(skip){skip=0;e.stopImmediatePropagation()}},true);
  $('mood').onclick=()=>stance('walk');$('more').onclick=more;
  $('ringback').addEventListener('pointerdown',shut);
  addEventListener('keydown',e=>{if(!me()||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('.dlg:not([hidden])')||camp().easel.isOpen)return;if(e.key.toLowerCase()==='r'){if(open)shut();else if(show())R.querySelector('button')?.focus()}else if(e.key==='Escape'&&open){e.stopImmediatePropagation();shut()}},true);
  return{shut,show,more,choices,get open(){return open}}}
