// Background worker: keeps its own copy of the digging and turns digs into shapes.
import { Dug, packShapes } from './voxel.js';
import { heightFn } from './land.js';
let W, h;
onmessage = ({ data: m }) => {
  if (m.grid) h = heightFn(m.grid);
  if (m.reset) { W = new Dug(h, { vs: m.vs || .25 }); return; }
  if (!m.ops) return; const t = performance.now(); for (const o of m.ops) W.dig(o);
  if (m.quiet) { W.dirty.clear(); return; }
  const b = packShapes(m.id, m.ops, W.flush()); postMessage({ b, ms: performance.now() - t }, [b]);
};
