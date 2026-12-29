// Draws a link as a QR code on a canvas. The code is worked out here on the device; the link is not sent anywhere.
const LIB='https://cdn.jsdelivr.net/npm/qrcode-generator@2.0.4/dist/qrcode.mjs';
export async function drawQR(c,u){try{const{default:make}=await import(LIB),k=make(0,'M');k.addData(u);k.make();const n=k.getModuleCount(),s=6,g=c.getContext('2d');c.width=c.height=(n+8)*s;g.fillStyle='#fff';g.fillRect(0,0,c.width,c.width);g.fillStyle='#000';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(k.isDark(y,x))g.fillRect((x+4)*s,(y+4)*s,s,s);c.hidden=false}
  catch(e){console.error(e);const p=document.createElement('p');p.textContent='The code couldn’t be drawn. Send the link instead.';c.replaceWith(p)}}
