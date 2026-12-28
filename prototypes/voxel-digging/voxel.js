// The digging core. No three.js and no DOM, so the same file runs on the page, in a background worker and in Node.
//
// Idea: the ordinary height-grid ground is never changed. This stores only the AIR that has been dug, as a smooth
// distance field in 16x16x16 chunks that exist only where someone dug. A spot is solid when it is below the ground
// height AND not dug. The mesh is the wall of the dug space; the ground itself just gets a hole punched in it.
//
// Units are metres. D > 0 means dug-out air, D <= 0 means untouched.
export const CS = 16, CLAMP = .5, ENC = 3640;
const { floor, min, max, sqrt, abs, imul } = Math, Q = 127 / CLAMP;
export const key = (x, y, z) => ((x + 512) * 1024 + (y + 512)) * 1024 + (z + 512);

// Whole-number hash noise, so every phone and server gets exactly the same rough walls.
const hsh = (x, y, z) => { let h = imul(x, 374761393) ^ imul(y, 668265263) ^ imul(z, 1440662683); h = imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function rough(x, y, z) {
  const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const L = (a, b, t) => a + (b - a) * t, r = (a, b) => L(hsh(i, a, b), hsh(i + 1, a, b), u);
  return L(L(r(j, k), r(j + 1, k), v), L(r(j, k + 1), r(j + 1, k + 1), v), w) - .5;
}

/* ---- a dig is 8 bytes: x,y,z to 2 cm, radius and height to 5 cm. h>0 is a walk-in passage with a flat floor. ---- */
export const OPB = 8;
export function packOps(ops) { const d = new DataView(new ArrayBuffer(ops.length * OPB)); ops.forEach((o, i) => { const p = i * OPB; d.setInt16(p, Math.round(o.x * 50), true); d.setInt16(p + 2, Math.round(o.y * 50), true); d.setInt16(p + 4, Math.round(o.z * 50), true); d.setUint8(p + 6, Math.round(o.r * 20)); d.setUint8(p + 7, Math.round(o.h * 20)); }); return d.buffer; }
export function unpackOps(b, at = 0, n = (b.byteLength - at) / OPB) { const d = new DataView(b, at), r = []; for (let i = 0; i < n; i++) { const p = i * OPB; r.push({ x: d.getInt16(p, true) / 50, y: d.getInt16(p + 2, true) / 50, z: d.getInt16(p + 4, true) / 50, r: d.getUint8(p + 6) / 20, h: d.getUint8(p + 7) / 20 }); } return r; }
export const tidy = o => unpackOps(packOps([o]))[0];   // what everyone else will receive; always dig with this

export class Dug {
  // height(x,z) in metres; vs = voxel size; light = also work out how far daylight reaches (only needed where shapes are made)
  constructor(height, { vs = .25, light = true } = {}) { this.height = height; this.vs = vs; this.light = light; this.chunks = new Map; this.dirty = new Set; this.top = new Map; }
  chunk(cx, cy, cz, make) { const k = key(cx, cy, cz); let c = this.chunks.get(k); if (!c && make) { c = { cx, cy, cz, d: new Int8Array(4096).fill(-127), l: this.light ? new Uint8Array(4096) : null }; this.chunks.set(k, c); } return c; }
  raw(x, y, z) { const c = this.chunks.get(key(x >> 4, y >> 4, z >> 4)); return c ? c.d[((y & 15) << 8) | ((z & 15) << 4) | (x & 15)] : -127; }
  lit(x, y, z) { const c = this.chunks.get(key(x >> 4, y >> 4, z >> 4)); return c ? c.l[((y & 15) << 8) | ((z & 15) << 4) | (x & 15)] : 0; }
  ground(ix, iz) { const k = ix * 65536 + iz; let h = this.top.get(k); if (h === undefined) { h = this.height(ix * this.vs, iz * this.vs); this.top.set(k, h); } return h; }

  // smooth value anywhere, clamped to +-CLAMP metres
  field(x, y, z) {
    const s = 1 / this.vs; x *= s; y *= s; z *= s; const i = floor(x), j = floor(y), k = floor(z), u = x - i, v = y - j, w = z - k;
    const c = this.chunks, a = c.get(key(i >> 4, j >> 4, k >> 4));
    if ((i & 15) < 15 && (j & 15) < 15 && (k & 15) < 15) { // all eight corners in one chunk
      if (!a) return -CLAMP; const d = a.d, n = ((j & 15) << 8) | ((k & 15) << 4) | (i & 15), p = d[n] + (d[n + 1] - d[n]) * u, q = d[n + 16] + (d[n + 17] - d[n + 16]) * u, r = d[n + 256] + (d[n + 257] - d[n + 256]) * u, t = d[n + 272] + (d[n + 273] - d[n + 272]) * u, e = p + (q - p) * w, f = r + (t - r) * w; return (e + (f - e) * v) / Q;
    }
    const R = (a, b) => { const p = this.raw(i, a, b), q = this.raw(i + 1, a, b); return p + (q - p) * u; }, e0 = R(j, k), e1 = R(j, k + 1), f0 = R(j + 1, k), f1 = R(j + 1, k + 1), e = e0 + (e1 - e0) * w, f = f0 + (f1 - f0) * w; return (e + (f - e) * v) / Q;
  }
  // > 0 inside solid ground, < 0 in air. The one question that walking, animals and digging all ask.
  solid(x, y, z) { return min(this.height(x, z) - y, -this.field(x, y, z)); }

  touch(x, y, z) { // mark every chunk whose mesh uses this sample
    const cx = x >> 4, cy = y >> 4, cz = z >> 4, a = x & 15, b = y & 15, c = z & 15, D = this.dirty;
    D.add(key(cx, cy, cz)); if (a > 0 && a < 15 && b > 0 && b < 15 && c > 0 && c < 15) return;
    for (let i = a === 0 ? -1 : 0; i <= (a === 15 ? 1 : 0); i++) for (let j = b === 0 ? -1 : 0; j <= (b === 15 ? 1 : 0); j++) for (let k = c === 0 ? -1 : 0; k <= (c === 15 ? 1 : 0); k++) D.add(key(cx + i, cy + j, cz + k));
  }
  // Digging only ever adds air, so digs can arrive in any order and every copy still ends up identical.
  dig(o) {
    const vs = this.vs, R = o.r + .12 + CLAMP, x0 = floor((o.x - R) / vs), x1 = floor((o.x + R) / vs) + 1, y0 = floor((o.y - R) / vs), y1 = floor((o.y + o.h + R) / vs) + 1, z0 = floor((o.z - R) / vs), z1 = floor((o.z + R) / vs) + 1, seeds = [];
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const px = x * vs, pz = z * vs, dx = px - o.x, dz = pz - o.z, q = dx * dx + dz * dz; if (q > R * R) continue;
      for (let y = y0; y <= y1; y++) {
        const py = y * vs, dy = py < o.y ? py - o.y : py > o.y + o.h ? py - o.y - o.h : 0; let d = o.r - sqrt(q + dy * dy);
        if (d < -CLAMP - .12) continue; if (d < CLAMP + .12) d += .24 * rough(px * 1.3, py * 1.3, pz * 1.3);
        if (o.h > 0) d = min(d, py - (o.y - o.r * .5));                      // flat floor for passages
        const e = Math.round(max(-CLAMP, min(CLAMP, d)) * Q); if (e <= -127) continue;
        const c = this.chunk(x >> 4, y >> 4, z >> 4, true), n = ((y & 15) << 8) | ((z & 15) << 4) | (x & 15);
        if (e > c.d[n]) { c.d[n] = e; this.touch(x, y, z); if (this.light && e > 0) seeds.push(x, y, z); }
      }
    }
    if (this.light) this.spread(seeds);
  }
  // Daylight: falls straight down open shafts at full strength, fades over about 8 m around corners.
  spread(s) {
    const fade = Math.round(32 * this.vs), vs = this.vs; let Qx = [];
    const get = (x, y, z) => y * vs > this.ground(x, z) - vs * .5 ? 255 : this.lit(x, y, z);
    const set = (x, y, z, v) => { const c = this.chunk(x >> 4, y >> 4, z >> 4), n = ((y & 15) << 8) | ((z & 15) << 4) | (x & 15); if (!c || c.d[n] <= 0 || c.l[n] >= v) return; c.l[n] = v; this.touch(x, y, z); Qx.push(x, y, z); };
    for (let i = 0; i < s.length; i += 3) { const x = s[i], y = s[i + 1], z = s[i + 2]; if (y * vs > this.ground(x, z) - vs * .5) { set(x, y, z, 255); continue; } const up = get(x, y + 1, z); set(x, y, z, max(0, up === 255 ? 255 : up - fade, get(x + 1, y, z) - fade, get(x - 1, y, z) - fade, get(x, y - 1, z) - fade, get(x, y, z + 1) - fade, get(x, y, z - 1) - fade)); }
    while (Qx.length) { const q = Qx; Qx = []; for (let i = 0; i < q.length; i += 3) { const x = q[i], y = q[i + 1], z = q[i + 2], v = this.lit(x, y, z), w = v - fade; set(x, y - 1, z, v === 255 ? 255 : w); if (w > 0) { set(x + 1, y, z, w); set(x - 1, y, z, w); set(x, y + 1, z, w); set(x, y, z + 1, w); set(x, y, z - 1, w); } } }
  }

  // Smooth mesh of one chunk ("surface nets"). 12 bytes a corner: 3 x uint16 place, uint16 daylight, 3 x int8 direction + pad.
  mesh(k) {
    const cx = floor(k / 1048576) - 512, cy = (floor(k / 1024) & 1023) - 512, cz = (k & 1023) - 512, F = Dug.F, L = Dug.L, P = 18, vs = this.vs; let any = false, all = true;
    for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) for (let a = 0; a < 3; a++) { // copy in the neighbours' edges
      const h = this.chunks.get(key(cx + a - 1, cy + b - 1, cz + c - 1)), X0 = a ? a === 1 ? 0 : 16 : -1, X1 = a ? a === 1 ? 16 : 17 : 0, Y0 = b ? b === 1 ? 0 : 16 : -1, Y1 = b ? b === 1 ? 16 : 17 : 0, Z0 = c ? c === 1 ? 0 : 16 : -1, Z1 = c ? c === 1 ? 16 : 17 : 0;
      for (let y = Y0; y < Y1; y++) for (let z = Z0; z < Z1; z++) for (let x = X0; x < X1; x++) { const n = ((y + 1) * P + z + 1) * P + x + 1, m = ((y & 15) << 8) | ((z & 15) << 4) | (x & 15), v = h ? h.d[m] : -127; F[n] = v; L[n] = h && h.l ? h.l[m] : 0; if (v > 0) any = true; else all = false; }
    }
    const out = { k, cx, cy, cz, nv: 0, ni: 0 }; if (!any || all) return out;
    const id = Dug.id.fill(-1), pos = [], nor = [], idx = [], S = [1, P * P, P], C = Dug.C; let nv = 0; // S = step along x, y, z
    const vert = (x, y, z) => { // the corner point inside cell x,y,z (-1..15)
      const n = ((y + 1) * P + z + 1) * P + x + 1; if (id[n] >= 0) return id[n]; let sx = 0, sy = 0, sz = 0, m = 0, l = 0;
      for (let i = 0; i < 8; i++) { C[i] = F[n + (i & 1) + (i & 2 ? P * P : 0) + (i & 4 ? P : 0)]; l = max(l, L[n + (i & 1) + (i & 2 ? P * P : 0) + (i & 4 ? P : 0)]); }
      for (let i = 0; i < 8; i++) for (let a = 1; a < 8; a <<= 1) if (!(i & a)) { const p = C[i], q = C[i | a]; if (p > 0 === q > 0) continue; const t = p / (p - q); sx += a === 1 ? t : i & 1; sy += a === 2 ? t : i >> 1 & 1; sz += a === 4 ? t : i >> 2; m++; }
      const gx = C[1] + C[3] + C[5] + C[7] - C[0] - C[2] - C[4] - C[6], gy = C[2] + C[3] + C[6] + C[7] - C[0] - C[1] - C[4] - C[5], gz = C[4] + C[5] + C[6] + C[7] - C[0] - C[1] - C[2] - C[3], g = 127 / (sqrt(gx * gx + gy * gy + gz * gz) || 1);
      pos.push(Math.round((x + 1 + sx / m) * ENC), Math.round((y + 1 + sy / m) * ENC), Math.round((z + 1 + sz / m) * ENC), l * 257); nor.push(gx * g, gy * g, gz * g, 0); return id[n] = nv++;
    };
    for (let y = 0; y < 16; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const n = ((y + 1) * P + z + 1) * P + x + 1, air = F[n] > 0; let hidden = -1;
      for (let a = 0; a < 3; a++) { const air2 = F[n + S[a]] > 0; if (air === air2) continue;
        if (hidden < 0) hidden = (cy * 16 + y) * vs > this.ground(cx * 16 + x, cz * 16 + z) + 3 * vs ? 1 : 0; if (hidden) break; // wall above ground is never seen
        const c = a === 0 ? [vert(x, y - 1, z - 1), vert(x, y, z - 1), vert(x, y, z), vert(x, y - 1, z)] : a === 1 ? [vert(x - 1, y, z - 1), vert(x - 1, y, z), vert(x, y, z), vert(x, y, z - 1)] : [vert(x - 1, y - 1, z), vert(x, y - 1, z), vert(x, y, z), vert(x - 1, y, z)];
        if (air2) idx.push(c[0], c[1], c[2], c[0], c[2], c[3]); else idx.push(c[0], c[2], c[1], c[0], c[3], c[2]);
      }
    }
    out.nv = nv; out.ni = idx.length; out.pos = new Uint16Array(pos); out.nor = new Int8Array(nor); out.idx = new Uint16Array(idx); return out;
  }
  flush() { const r = []; for (const k of this.dirty) r.push(this.mesh(k)); this.dirty.clear(); return r; }
  // a number that is the same only if two copies of the world hold exactly the same digging
  sum() { let s = 0; for (const [k, c] of this.chunks) { let h = k | 0, used = 0; for (const v of c.d) { h = imul(h ^ v, 16777619); if (v !== -127) used = 1; } if (used) s = s + (h >>> 0) >>> 0; } return s; }
}
Dug.F = new Int8Array(5832); Dug.L = new Uint8Array(5832); Dug.id = new Int32Array(5832); Dug.C = new Int16Array(8);

/* ---- one message: id, the digs, then the changed chunk shapes ---- */
export function packShapes(id, ops, ms) {
  let n = 12 + ops.length * OPB; for (const m of ms) n += 12 + m.nv * 12 + (m.ni * 2 + 3 & ~3); const b = new ArrayBuffer(n), d = new DataView(b); d.setUint32(0, id, true); d.setUint32(4, ops.length, true); d.setUint32(8, ms.length, true);
  new Uint8Array(b, 12, ops.length * OPB).set(new Uint8Array(packOps(ops))); let p = 12 + ops.length * OPB;
  for (const m of ms) { d.setInt16(p, m.cx, true); d.setInt16(p + 2, m.cy, true); d.setInt16(p + 4, m.cz, true); d.setUint16(p + 6, m.nv, true); d.setUint32(p + 8, m.ni, true); p += 12; if (!m.nv) continue; new Uint16Array(b, p, m.nv * 4).set(m.pos); p += m.nv * 8; new Int8Array(b, p, m.nv * 4).set(m.nor); p += m.nv * 4; new Uint16Array(b, p, m.ni).set(m.idx); p += m.ni * 2 + 3 & ~3; }
  return b;
}
export function unpackShapes(b) {
  const d = new DataView(b), id = d.getUint32(0, true), no = d.getUint32(4, true), nm = d.getUint32(8, true), ops = unpackOps(b, 12, no), ms = []; let p = 12 + no * OPB;
  for (let i = 0; i < nm; i++) { const m = { cx: d.getInt16(p, true), cy: d.getInt16(p + 2, true), cz: d.getInt16(p + 4, true), nv: d.getUint16(p + 6, true), ni: d.getUint32(p + 8, true) }; m.k = key(m.cx, m.cy, m.cz); p += 12; if (m.nv) { m.pos = new Uint16Array(b, p, m.nv * 4); p += m.nv * 8; m.nor = new Int8Array(b, p, m.nv * 4); p += m.nv * 4; m.idx = new Uint16Array(b, p, m.ni); p += m.ni * 2 + 3 & ~3; } ms.push(m); }
  return { id, ops, ms };
}
