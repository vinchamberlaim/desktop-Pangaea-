// Small test server: holds the one true list of digs, and sends every player the finished shapes (default) or, with
// ?want=digs, only the 8-byte digs. Run: npm install && node server.mjs   then open the page with ?server=ws://localhost:8787
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { WebSocketServer } from 'ws';
import { Dug, packShapes, packOps, unpackOps, OPB } from './voxel.js'; import { makeGrid, heightFn, starterMine } from './land.js';
const DIR = path.dirname(fileURLToPath(import.meta.url)), PORT = +process.env.PORT || 8787, FILES = { '/': 'index.html', '/index.html': 'index.html', '/main.js': 'main.js', '/voxel.js': 'voxel.js', '/land.js': 'land.js', '/worker.js': 'worker.js' };
const ht = heightFn(makeGrid()), world = new Dug(ht), ops = [], stats = { digs: 0, ms: 0, out: 0 };
const add = o => { world.dig(o); ops.push(o); }; for (const o of unpackOps(packOps(starterMine(ht).ops))) add(o); world.dirty.clear();
const web = http.createServer((q, r) => { const u = new URL(q.url, 'http://x').pathname; if (u === '/stats') return r.end(JSON.stringify({ ...stats, players: wss.clients.size, sum: world.sum(), list: ops.length })); const f = FILES[u]; if (!f) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('js') ? 'text/javascript' : 'text/html'); fs.createReadStream(path.join(DIR, f)).pipe(r); });
const wss = new WebSocketServer({ server: web, maxPayload: 256 }); let id = 0;
wss.on('connection', (s, q) => {
  s.digs = new URL(q.url, 'http://x').searchParams.get('want') === 'digs'; let all = []; if (!s.digs) { world.dirty = new Set(world.chunks.keys()); all = world.flush(); } s.send(packShapes(0, ops, all)); // everything so far
  s.on('message', b => { if (b.length !== OPB) return; const [o] = unpackOps(b.buffer.slice(b.byteOffset, b.byteOffset + OPB)); // check it before believing it
    if (!(o.r >= .3 && o.r <= 1.6 && o.h <= 1.7 && o.x > 2 && o.z > 2 && o.x < 62 && o.z < 62 && o.y > -12 && ht(o.x, o.z) > 0)) return;
    const t = performance.now(); add(o); const m = world.flush(), full = packShapes(++id, [o], m), small = packShapes(id, [o], []); stats.digs++; stats.ms += performance.now() - t;
    for (const c of wss.clients) if (c.readyState === 1) { const x = c.digs ? small : full; stats.out += x.byteLength; c.send(x); } });
});
web.listen(PORT, () => console.log('http://localhost:' + PORT + '/?server=ws://localhost:' + PORT));
