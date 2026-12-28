// The rules of a room, shared by the Cloudflare version (worker.js) and the one for testing at home (local.mjs).
// The relay knows nothing about the game and keeps nothing: it hands each message on to the others in the same room.
export const MOST=8,           // players in one room
  BIGGEST=200000,              // bytes in one message
  RATE=60,                     // messages a second from one player before they are cut off
  ROOM=/^\/r\/([a-z0-9-]{12,48})$/,ID=/^[a-z0-9]{8,32}$/;
// the lowest free number, from 1 up. 0 means everyone
export const seat=taken=>{for(let n=1;n<=MOST;n++)if(!taken.includes(n))return n;return 0};
// ORIGINS: the web addresses the game may be played from, with commas between. Empty lets any page in
export const allowed=(origin,list)=>!list||list.split(',').map(s=>s.trim()).includes(origin||'');
