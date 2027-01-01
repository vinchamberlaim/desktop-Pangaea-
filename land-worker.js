// Works out tiles of land in the background, so that walking never has to wait for them
import {tile} from './land.js?v=1902300000';
onmessage=e=>{const{a,b,beach}=e.data,t=tile(a,b,beach);postMessage(t,[t.h.buffer,t.fr.buffer,t.co.buffer,t.tm.buffer,t.tm8.buffer,t.half.buffer,t.cd.buffer,t.veg.buffer])};
