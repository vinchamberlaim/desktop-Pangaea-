// The rules of a room, shared by the Cloudflare version (worker.js) and the one for testing at home (local.mjs).
// The relay knows nothing about the game and keeps nothing: it hands each message on to the others in the same room.
export const MOST=8,           // players in one room
  KEEPERS=8,                   // and how many servers can run animals in it: see keeper. They have the seats after the players'
  BIGGEST=200000,              // bytes in one message
  FLOW=400000,FULLEST=6000000, // bytes a second from one player on average, and how much of that can be saved up, for the whole world in one go
  RATE=60,                     // messages a second from one player before they are cut off
  ROOM=/^\/r\/([a-z0-9-]{12,48})$/,ID=/^[a-z0-9]{8,32}$/;
// the lowest free number, from 1 up. 0 means everyone
export const seat=(taken,keep)=>{for(let n=keep?MOST+1:1;n<=(keep?MOST+KEEPERS:MOST);n++)if(!taken.includes(n))return n;return 0};
// call with each message's size: false once somebody has sent more than they may. o keeps the count
export const flow=(o,size,t=Date.now()/1000)=>{o.left=Math.min(FULLEST,(o.left??FULLEST)+(t-(o.at??t))*FLOW)-size;o.at=t;return o.left>=0};
// ORIGINS: the web addresses the game may be played from, with commas between. Empty lets any page in
export const allowed=(origin,list)=>!list||list.split(',').map(s=>s.trim()).includes(origin||'');
