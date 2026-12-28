// The ground of the test patch: the same land formula as life.js, cut down to one 64 m square, in metres.
export const SIZE = 64, GN = 385, STEP = SIZE / (GN - 1), U = 22;
const { floor, sqrt, hypot, min, max, abs, exp } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const LAT = new Float32Array(65536); { let s = 7; for (let i = 0; i < 65536; i++) { s = (s * 16807) % 2147483647; LAT[i] = s / 2147483647; } }
export function noise(x, y) { const i = floor(x), j = floor(y), u = smooth(x - i), v = smooth(y - j), g = (a, b) => LAT[((b & 255) << 8) | (a & 255)]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }
export const fbm = (x, y, o = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); t += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / t; };
const RIV = [[[-.2, -.3], [-.7, .05], [-1.25, .3], [-1.8, .2], [-3.1, .5]], [[.1, -.4], [.6, -.95], [1.05, -1.3], [1.4, -1.9], [1.7, -3.1]], [[-.3, .3], [-.7, 1], [-.85, 1.55], [-1.2, 2.1], [-1.3, 3.1]], [[.2, .2], [.8, .75], [1.15, 1.3], [1.9, 1.6], [3.1, 2.2]]];
const LAK = [[-1.25, .3, .33], [1.05, -1.3, .3], [-.85, 1.55, .26], [1.15, 1.3, .27], [-1.5, -1.35, .2], [.1, -1.9, .17]];
const seg = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy)); return hypot(px - a[0] - dx * t, py - a[1] - dy * t); };
const coast = (x, z) => min(2.62 - hypot(x, z * .98), hypot(x - 2.35, z + .15) - .72) + (fbm(x * 1.1 + 5, z * 1.1, 4) - .5) * .95;
function fresh(x, z) { const wx = x + (noise(x * 3 + 4, z * 3) - .5) * .3, wz = z + (noise(x * 3, z * 3 + 8) - .5) * .3; let d = 9; for (const r of RIV) for (let i = 0; i < r.length - 1; i++) d = min(d, seg(wx, wz, r[i], r[i + 1]) - .075); for (const [a, b, r] of LAK) d = min(d, hypot(wx - a, wz - b) - r); return d < .2 ? d + (fbm(x * 10 + 3, z * 10, 3) - .5) * .075 * smooth((.2 - d) / .1) : d; }
export function gameHeight(x, z) {
  const d = coast(x, z), fr = fresh(x, z); if (d < 0) return -.006 - .4 * smooth(-d / .75) ** 1.3 - .02 * fbm(x * 5, z * 5, 3);
  let h = .012 + .17 * fbm(x * 1.2 + 3, z * 1.2, 3) ** 1.6 + .05 * fbm(x * 3.7, z * 3.7, 3) + .014 * fbm(x * 13, z * 13, 3);
  const ridge = 1 - abs(2 * fbm(x * 2.6 + 2, z * 2.6, 4) - 1), pk = exp(-((hypot(x + .42, z + .38) / .52) ** 2)) + .75 * exp(-((hypot(x - .35, z - .05) / .42) ** 2)) + .6 * exp(-((hypot(x + 1.55, z + .75) / .34) ** 2));
  h += pk * (.12 + .62 * ridge ** 2.6) + .05 * pk * fbm(x * 14, z * 14, 3);
  h *= smooth(d / .3) * .9 + .1 * smooth(d / .04); h = lerp(.007 + .014 * fbm(x * 7, z * 7, 3), h, smooth(fr / .42));
  return lerp(-.052 - .03 * fbm(x * 6, z * 6, 2), h, smooth((fr + .03) / .055));
}

/* ---- the patch: a hillside by a river, west of Chinle country. Heights sampled at the game's own 17 cm spacing. ---- */
export const AT = [-2.8, -1.68];
export function makeGrid() { const G = new Float32Array(GN * GN); for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) G[j * GN + i] = gameHeight(AT[0] + i * STEP / U, AT[1] + j * STEP / U) * U; return G; }
export const heightFn = G => (x, z) => { const u = min(max(x / STEP, 0), GN - 1.001), v = min(max(z / STEP, 0), GN - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GN + i, p = G[k] + (G[k + 1] - G[k]) * a, q = G[k + GN] + (G[k + GN + 1] - G[k + GN]) * a; return p + (q - p) * b; };

// A ready-made mine to start from: way in, passage, living room, side room and a daylight shaft.
export function starterMine(h) {
  const z = 20, r = [], x0 = 12, y0 = h(x0, z) + .55, run = (ax, ay, az, bx, by, bz, R = 1.05, H = 1.15) => { const L = hypot(bx - ax, by - ay, bz - az), n = Math.ceil(L / .7); for (let i = 0; i <= n; i++) r.push({ x: lerp(ax, bx, i / n), y: lerp(ay, by, i / n), z: lerp(az, bz, i / n), r: R, h: H }); };
  run(x0, y0, z, x0 + 9, y0 - .5, z); run(x0 + 9, y0 - .5, z, x0 + 17, y0 - 2.6, z);
  const X = x0 + 20, Y = y0 - 2.6; run(X - 2, Y, z, X + 2.4, Y, z, 1.6, 1.6); run(X, Y, z - 1.8, X, Y, z + 1.8, 1.6, 1.7);        // living room
  run(X, Y, z - 2, X - 2, Y - .2, z - 6.5); run(X - 2, Y - .2, z - 6.5, X - 2.6, Y - .2, z - 7.2, 1.4, 1.2);                        // store room
  for (let y = Y + 2; y < h(X + 1.2, z) + 1; y += .6) r.push({ x: X + 1.2, y, z, r: .55, h: 0 });                                      // smoke hole
  return { ops: r, room: [X, Y - .5, z], door: [x0 - 5, z] };
}
