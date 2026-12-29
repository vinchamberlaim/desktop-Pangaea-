// Makes sure the game always opens at its newest version. Without this, a phone may use its own copy of a file for up to ten minutes after an update.
// It asks the site whether each file has changed, and downloads only those that have. It keeps no copies itself, so there is nothing here that can go stale.
const ROOT=new URL('./',self.location).pathname,KINDS=['document','script','worker','manifest'];
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(ROOT)||u.pathname.startsWith(ROOT+'covers/')||!KINDS.includes(q.destination))return;
  // with no signal, let the browser do whatever it would have done
  e.respondWith(fetch(q,{cache:'no-cache'}).catch(()=>fetch(q)))});
