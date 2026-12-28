import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Dug, packOps, unpackOps, packShapes, unpackShapes, tidy, ENC, CLAMP } from './voxel.js';
import { SIZE, GN, STEP, makeGrid, heightFn, starterMine, fbm } from './land.js';
const $ = i => document.getElementById(i), { sin, cos, min, max, abs, floor, PI, hypot, random } = Math, clamp = (v, a, b) => min(b, max(a, v)), now = () => performance.now(), VS = .25;
await new Promise(r => setTimeout(r, 30));

/* ================= ground, exactly one height per spot, never edited ================= */
const G = makeGrid(), ht = heightFn(G), MINE = starterMine(ht);
const live = new URLSearchParams(location.search).get('server');   // ?server=ws://… uses the real test server
let store = null; try { store = localStorage.getItem('pangaea-dig-1'); } catch { }
const unb = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
let ops = []; if (!live) try { ops = store !== null ? unpackOps(unb(store)) : MINE.ops.map(tidy); } catch { ops = MINE.ops.map(tidy); }

/* ================= drawing ================= */
const R = new T.WebGLRenderer({ antialias: true }); document.body.prepend(R.domElement); R.domElement.setAttribute('aria-label', 'The hillside. Drag to look around.');
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .72;
const scene = new T.Scene, cam = new T.PerspectiveCamera(72, 1, .06, 220), SKY = new T.Color('#b9c6c4'); scene.background = SKY;
const tex = (d, w, h, f, t) => { const x = new T.DataTexture(d, w, h, f, t); x.minFilter = x.magFilter = T.LinearFilter; x.needsUpdate = true; return x; };
const half = new Uint16Array(GN * GN); for (let i = 0; i < half.length; i++) half[i] = T.DataUtils.toHalfFloat(G[i]); const hTex = tex(half, GN, GN, T.RedFormat, T.HalfFloatType);
const NS = 256, nd = new Uint8Array(NS * NS * 4); for (let j = 0; j < NS; j++) for (let i = 0; i < NS; i++) { const p = (j * NS + i) * 4, w = (f, o, s) => { const u = i / NS, v = j / NS, a = (x, y) => fbm(x * f + s, y * f + s, o); return (a(u, v) * (1 - u) * (1 - v) + a(u - 1, v) * u * (1 - v) + a(u, v - 1) * (1 - u) * v + a(u - 1, v - 1) * u * v) * 255; }; nd[p] = w(8, 4, 40); nd[p + 1] = w(30, 3, 90); nd[p + 2] = w(4, 3, 150); nd[p + 3] = 255; }
const nTex = tex(nd, NS, NS, T.RGBAFormat, T.UnsignedByteType); nTex.wrapS = nTex.wrapT = T.RepeatWrapping; nTex.generateMipmaps = true; nTex.minFilter = T.LinearMipmapLinearFilter;
// How dug each spot of the ground's surface is. This is what punches the hole in the normal ground.
const MN = 512, MS = SIZE / MN, mask = new Uint8Array(MN * MN), mTex = tex(mask, MN, MN, T.RedFormat, T.UnsignedByteType);
const X = { hT: { value: hTex }, nT: { value: nTex }, mT: { value: mTex }, torch: { value: new T.Vector3 }, torchP: { value: 1 }, fire: { value: new T.Vector4(...MINE.room, 0) }, cut: { value: 1e6 }, fine: { value: 1 }, xT: { value: null } };
const COMMON = `
uniform sampler2D hT,nT,mT;uniform vec3 torch;uniform vec4 fire;uniform float cut,torchP,fine;varying vec3 vW;varying vec3 vN;varying float vS;
float hAt(vec2 p){return texture2D(hT,(p/${STEP}+.5)/${GN}.).r;}float dugAt(vec2 p){return texture2D(mT,p/${SIZE}.).r*255./254.-.5;}
vec3 rock(vec3 p,float dp){vec4 a=texture2D(nT,vec2(p.x+p.z*.71,p.y*1.6-p.z*.2)*.11),b=texture2D(nT,vec2(p.x-p.z,p.y*1.4+p.x*.3)*.43);
 float ly=p.y*1.15+a.r*1.7+sin((p.x+p.z)*.09),f=fract(ly);vec3 c=mix(vec3(.30,.115,.065),vec3(.44,.235,.13),step(.5,fract(ly*.5)));c=mix(c,vec3(.32,.27,.215),step(.74,fract(ly*.31)));
 c*=mix(.7,1.1,smoothstep(0.,.2,f))*mix(.6,1.35,b.g)*mix(.75,1.25,a.b);return mix(vec3(.13,.075,.045)*mix(.6,1.4,b.g),c,smoothstep(.15,.75,dp-a.r*.3));}
vec3 light(vec3 c,vec3 n,float s){vec3 L=normalize(vec3(-.55,.62,.42));float o=s*s;vec3 e=vec3(2.1,1.8,1.4)*max(dot(n,L),0.)*smoothstep(.72,1.,s)+mix(vec3(.34,.24,.18),vec3(.62,.72,.80),n.y*.5+.5)*(o*.95+.018);
 vec3 t=torch-vW;float d=dot(t,t);e+=vec3(1.5,.92,.48)*torchP*1.25*(.25+.75*max(dot(n,normalize(t)),0.))/(1.+d*.22)*(1.-.8*o);
 t=fire.xyz+vec3(0.,.6,0.)-vW;d=dot(t,t);e+=vec3(2.6,1.15,.4)*fire.w*(.2+.8*max(dot(n,normalize(t)),0.))/(1.+d*.2)*smoothstep(110.,40.,d)*step(vW.y,hAt(vW.xz)-.2);return c*e;}
void done(vec3 c){float f=1.-exp(-pow(length(vW-cameraPosition)*.0085,2.));gl_FragColor=vec4(mix(c,vec3(${SKY.r},${SKY.g},${SKY.b}),f),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const VERT = `varying vec3 vW,vN;varying float vS;
#ifdef SHAPE
attribute vec4 pk;
#endif
#ifdef TINT
attribute vec3 tint;varying vec3 vT;
#endif
void main(){vec3 p=position,n=normal;vS=1.;
#ifdef SHAPE
p=pk.xyz;vS=pk.w/65535.;
#endif
vec4 w=vec4(p,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
#endif
#ifdef TINT
vT=tint;
#endif
w=modelMatrix*w;vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
const mat = (main, o = {}) => new T.ShaderMaterial({ uniforms: { ...X, ...o.uniforms }, vertexShader: VERT, fragmentShader: COMMON + (o.head || '') + 'void main(){if(vW.z>cut)discard;' + main + '}', side: o.side ?? T.FrontSide, defines: o.defines || {} });
// normal ground: same look everywhere, with holes where the surface has been dug
{ const g = new T.PlaneGeometry(SIZE, SIZE, 256, 256).rotateX(-PI / 2).translate(SIZE / 2, 0, SIZE / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ht(p.getX(i), p.getZ(i)));
  const m = new T.Mesh(g, mat(`if(dugAt(vW.xz)>.02)discard;vec2 p=vW.xz;float e=.18;vec2 q=vec2(hAt(p-vec2(e,0.))-hAt(p+vec2(e,0.)),hAt(p-vec2(0.,e))-hAt(p+vec2(0.,e)))/(2.*e);float sl=length(q);
   vec4 a=texture2D(nT,p*.06),b=texture2D(nT,p*.37),c=texture2D(nT,p*1.3);if(fine>.5)q+=(vec2(texture2D(nT,p*.37-vec2(.004,0.)).r-texture2D(nT,p*.37+vec2(.004,0.)).r,texture2D(nT,p*.37-vec2(0.,.004)).r-texture2D(nT,p*.37+vec2(0.,.004)).r))*2.2;
   vec3 g=mix(vec3(.36,.155,.085),vec3(.27,.12,.072),smoothstep(.35,.65,a.r));float gr=smoothstep(.42,.62,a.b*.7+b.r*.35)*(1.-smoothstep(.45,.8,sl));g=mix(g,vec3(.115,.15,.045)*(.7+.8*c.g),gr*.8);g=mix(g,rock(vW,1.),smoothstep(.55,1.,sl));g*=mix(.65,1.35,c.g)*mix(.8,1.2,b.g);g*=mix(.45,1.,smoothstep(-.1,.7,vW.y));
   float rim=smoothstep(-.42,0.,dugAt(p));g=mix(g,vec3(.17,.085,.048)*mix(.6,1.4,c.g),rim*.8);done(light(g,normalize(vec3(q.x,1.,q.y)),1.));`)); m.name = 'ground'; scene.add(m); }
const cave = mat(`float h=hAt(vW.xz);if(vW.y>h+.05)discard;vec3 n=normalize(vN);if(fine>.5){vec3 q=vW*1.1;n=normalize(n+.55*(vec3(texture2D(nT,q.zy).r,texture2D(nT,q.xz).r,texture2D(nT,q.xy).r)-.5));}done(light(rock(vW,h-vW.y),n,vS));`, { defines: { SHAPE: 1 } });
const water = new T.Mesh(new T.PlaneGeometry(SIZE, SIZE).rotateX(-PI / 2).translate(SIZE / 2, 0, SIZE / 2), mat(`float d=-hAt(vW.xz);if(d<0.)discard;vec3 v=normalize(cameraPosition-vW);float k=pow(1.-max(v.y,0.),4.);done(mix(mix(vec3(.13,.14,.08),vec3(.03,.075,.07),smoothstep(0.,1.2,d)),vec3(.55,.62,.62),.15+.75*k));`)); scene.add(water);
// the sliced face: solid earth where it is solid, open where it is dug
const CW = 512, CH = 208, CY = -14, cd = new Uint8Array(CW * CH), cTex = tex(cd, CW, CH, T.RedFormat, T.UnsignedByteType); X.xT.value = cTex;
const face = new T.Mesh(new T.PlaneGeometry(SIZE, CH * .125).translate(SIZE / 2, CY + CH * .0625, 0), mat(`float h=hAt(vW.xz);if(vW.y>h||texture2D(xT,vec2(vW.x/${SIZE}.,(vW.y-(${CY}.))/${(CH * .125).toFixed(1)})).r*255./254.-.5>0.)discard;done(light(rock(vW,h-vW.y)*1.1,vec3(-.3,.75,.6),.93));`, { head: 'uniform sampler2D xT;' })); face.visible = false; scene.add(face);
function drawFace() { const z = +$('cut').value; X.cut.value = z + .002; face.position.z = z; for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) cd[j * CW + i] = (world.field((i + .5) * .125, CY + (j + .5) * .125, z) + .5) * 254; cTex.needsUpdate = true; }

/* plants: a few conifers and ferns, dropped when their ground is dug away */
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(91), merge = parts => { const P = [], N = [], C = [], I = []; for (const [g, c] of parts) { const o = P.length / 3, col = new T.Color(c); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(col.r, col.g, col.b); I.push(...[...g.index.array].map(i => i + o)); } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('tint', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; };
const plantM = mat('vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;done(light(vT*mix(.7,1.3,texture2D(nT,vW.xy*.8+vW.z).g),n,uS));', { head: 'varying vec3 vT;uniform float uS;', defines: { TINT: 1 }, side: T.DoubleSide, uniforms: { uS: { value: 1 } } });
const plants = []; function sow(geo, n, near, s0, s1, ok) { const m = new T.InstancedMesh(geo, plantM, n), o = new T.Object3D; let k = 0; for (let t = 0; t < n * 40 && k < n; t++) { const x = 1 + rnd() * 62, z = 1 + rnd() * 62, h = ht(x, z); if (h < .35 || !ok(x, z) || (abs(z - 20) < near && x < 30)) continue; o.position.set(x, h - .06, z); o.rotation.set((rnd() - .5) * .12, rnd() * 7, (rnd() - .5) * .12); o.scale.setScalar(s0 + (s1 - s0) * rnd()); o.updateMatrix(); m.setMatrixAt(k, o.matrix); plants.push({ m, k, x, z, h, up: o.matrix.clone(), gone: false }); k++; } m.count = k; m.frustumCulled = false; scene.add(m); return m; }
{ const tr = [[new T.CylinderGeometry(.1, .26, 9, 7).translate(0, 4.5, 0), '#5a3b28']]; for (let i = 0; i < 8; i++) tr.push([new T.ConeGeometry(2.3 - i * .24, .95, 8, 1, true).translate(0, 3.2 + i * .85, 0), i % 2 ? '#37431f' : '#2c391b']);
  sow(merge(tr), 26, 5, .7, 1.25, (x, z) => fbm(x * .09, z * .09, 2) > .47);
  const fr = []; for (let i = 0; i < 9; i++) { const g = new T.PlaneGeometry(.17, .95, 1, 4).translate(0, .475, 0), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const y = p.getY(q); p.setX(q, p.getX(q) * (1.25 - y * 1.1)); p.setZ(q, y * y * .75); } g.rotateX(.35).rotateY(i * .698); g.computeVertexNormals(); fr.push([g, i % 2 ? '#5b6b2a' : '#495a22']); }
  sow(merge(fr), 420, 2, .5, 1.25, (x, z) => fbm(x * .16 + 7, z * .16, 3) > .45); }
function checkPlants() { const Z = new T.Matrix4().makeScale(0, 0, 0); for (const p of plants) { const gone = world.field(p.x, p.h - .1, p.z) > -.1; if (gone !== p.gone) { p.gone = gone; p.m.setMatrixAt(p.k, gone ? Z : p.up); p.m.instanceMatrix.needsUpdate = true; } } }

/* ================= the dug space ================= */
let world = new Dug(ht, { vs: VS, light: false }); const shapes = new Map; let tris = 0;
function putShape(m) { // swap one chunk's shape
  const old = shapes.get(m.k); if (old) { scene.remove(old); old.geometry.dispose(); tris -= old.userData.t; shapes.delete(m.k); } if (!m.nv) return;
  const g = new T.BufferGeometry, pk = new T.BufferAttribute(m.pos, 4), S = VS / ENC; g.setAttribute('pk', pk); g.setAttribute('position', pk); g.setAttribute('normal', new T.BufferAttribute(m.nor, 4)); g.setIndex(new T.BufferAttribute(m.idx, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(9 * ENC, 9 * ENC, 9 * ENC), 15 * ENC);
  const o = new T.Mesh(g, cave); o.scale.setScalar(S); o.position.set((m.cx * 16 - 1) * VS, (m.cy * 16 - 1) * VS, (m.cz * 16 - 1) * VS); o.userData.t = m.ni / 3; tris += m.ni / 3; shapes.set(m.k, o); scene.add(o);
}
function holeFor(o) { const r = o.r + .8, x0 = max(0, floor((o.x - r) / MS)), x1 = min(MN - 1, floor((o.x + r) / MS)), z0 = max(0, floor((o.z - r) / MS)), z1 = min(MN - 1, floor((o.z + r) / MS)), w = x1 - x0 + 1, a = new Uint8Array(max(0, w * (z1 - z0 + 1))); for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const x = (i + .5) * MS, z = (j + .5) * MS; a[(j - z0) * w + i - x0] = (world.field(x, ht(x, z), z) + CLAMP) * 254; } return { x0, z0, w, a }; }
function punch(p) { for (let j = 0; j * p.w < p.a.length; j++) mask.set(p.a.subarray(j * p.w, (j + 1) * p.w), (p.z0 + j) * MN + p.x0); mTex.needsUpdate = true; }
const rebuild = o => { const w = new Dug(ht, { vs: VS, light: o.light }); for (const q of ops) w.dig(q); return w; };

/* ---- three places to make shapes, one behaviour ---- */
let mode = live ? 'server' : 'worker', W = null, sock = null, seq = 0, joined = false; const pend = new Map, last = {};
try { W = new Worker('worker.js', { type: 'module' }); W.onmessage = e => got(e.data.b, e.data.ms); W.onerror = e => { e.preventDefault?.(); W = null; if (mode !== 'main') { mode = 'main'; reload(); say('Background work isn’t available here, so the main program is making the shapes.'); } }; } catch { mode = 'main'; }
const PING = 80;
function reload() { // rebuild everything from the list of digs
  world = rebuild({ light: mode === 'main' }); mask.fill(0); for (const o of ops) punch(holeFor(o)); for (const k of [...shapes.keys()]) putShape({ k, nv: 0 }); pend.clear(); seq++;
  if (mode === 'main') for (const m of world.flush()) putShape(m); else { W?.postMessage({ grid: G, reset: 1, vs: VS }); if (ops.length) { pend.set(seq, { t: 0, holes: [] }); W?.postMessage({ id: seq, ops }); } }
  if (mode === 'worker') { const q = seq; setTimeout(() => { if (mode === 'worker' && pend.has(q)) { W = null; mode = 'main'; reload(); say('Background work didn’t start here, so the main program is making the shapes.'); } }, 8000); }
  checkPlants(); if (view) drawFace(); save(); paint();
}
function dig(o) {
  o = tidy(o); if (ht(o.x, o.z) < .1 || ht(o.x + o.r, o.z) < 0 || ht(o.x - o.r, o.z) < 0 || ht(o.x, o.z + o.r) < 0 || ht(o.x, o.z - o.r) < 0) return say('Too close to the water to dig here.');
  if (o.x < 3 || o.z < 3 || o.x > SIZE - 3 || o.z > SIZE - 3) return say('That’s the edge of the test patch.'); if (o.y < -11) return say('Solid bedrock. That’s as deep as this test goes.');
  if (sock) { last.sent = now(); sock.send(packOps([o])); return; } apply(o);
}
function apply(o) { // everyone's copy of the digging changes at once; the picture follows when its shape is ready
  const t = now(); ops.push(o); world.dig(o); const holes = [holeFor(o)]; seq++;
  if (mode === 'main') { const ms = world.flush(); for (const m of ms) putShape(m); punch(holes[0]); const d = now() - t; note({ main: d, wait: d, bytes: 0, n: ms.length }); }
  else { world.dirty.clear(); const id = seq, go = () => W?.postMessage({ id, ops: [o] }); pend.set(id, { t, holes, main: now() - t }); mode === 'server' ? setTimeout(go, PING / 2) : go(); }
  after(o);
}
function after(o) { checkPlants(); if (view) drawFace(); save(); dust(o); }
function got(b, ms) { if (mode === 'server' && !sock) setTimeout(show, PING / 2, b, ms); else show(b, ms); }
function show(b, ms) { const t = now(), m = unpackShapes(b), p = pend.get(m.id); if (!p) return; pend.delete(m.id); for (const s of m.ms) putShape(s); for (const h of p.holes) punch(h); if (p.t) note({ main: p.main + now() - t, away: ms, wait: now() - p.t, bytes: b.byteLength, n: m.ms.length }); else paint(); }
function note(o) { Object.assign(last, { away: 0 }, o); paint(); }
const save = () => { if (!live) try { localStorage.setItem('pangaea-dig-1', b64(packOps(ops))); } catch { } };
if (live) { sock = new WebSocket(live); sock.binaryType = 'arraybuffer'; sock.onclose = () => say('Lost the server.'); sock.onmessage = e => { // real server: it sends the digs and the finished shapes
  const t = now(), m = unpackShapes(e.data); for (const o of m.ops) { ops.push(o); world.dig(o); } world.dirty.clear(); for (const s of m.ms) putShape(s); for (const o of m.ops) punch(holeFor(o)); checkPlants(); if (view) drawFace(); note({ main: now() - t, wait: last.sent ? now() - last.sent : 0, bytes: e.data.byteLength, n: m.ms.length }); last.sent = 0; joined = true; }; }

/* ================= you ================= */
const me = { x: MINE.door[0], y: 0, z: MINE.door[1], vy: 0, yaw: -PI / 2, pit: -.08, ground: false }, EYE = 1.62, RAD = .32; me.y = ht(me.x, me.z) + .1;
const solid = (x, y, z) => world.solid(x, y, z);
function push(p, up, dt) { // keep a ball at height up out of the earth
  for (let n = 0; n < 3; n++) { const y = p.y + up, s = solid(p.x, y, p.z) + RAD; if (s <= .002) return; const e = .1, gx = solid(p.x + e, y, p.z) - solid(p.x - e, y, p.z), gy = solid(p.x, y + e, p.z) - solid(p.x, y - e, p.z), gz = solid(p.x, y, p.z + e) - solid(p.x, y, p.z - e), l = hypot(gx, gy, gz); if (l < 1e-4) { p.y += .1; continue; }
    const g = l / (2 * e), k = min(s / max(g, 1), .12) / l, ny = -gy / l; const u = hypot(gx, gz) || 1; // knee-high step: climb it, but never a wall
    if (up < .5 && ny <= .62 && ny > -.2 && p.vy <= .5 && solid(p.x, y + .42, p.z) < -RAD + .03 && solid(p.x + gx / u * .55, p.y + .45, p.z + gz / u * .55) < -.02) { p.y += .035; p.vy = max(p.vy, 0); p.ground = true; return; }
    if (up < .5 && ny > .62) { p.y += min(s / max(g, 1) / ny, .14); p.vy = max(p.vy, 0); p.ground = true; } else { p.x -= gx * k; p.y -= gy * k; p.z -= gz * k; if (gy > 0 && p.vy > 0) p.vy = 0; if (ny > .3) p.vy *= .8; } }
}
const keys = new Set, mv = { x: 0, y: 0 }; let digging = false, digT = 0, tool = 'T', jumpQ = false, view = false;
const look = () => new T.Vector3(-sin(me.yaw) * cos(me.pit), sin(me.pit), -cos(me.yaw) * cos(me.pit));
function walk(dt) {
  let f = -mv.y + (keys.has('KeyW') || keys.has('ArrowUp')) - (keys.has('KeyS') || keys.has('ArrowDown')), s = mv.x + keys.has('KeyD') - keys.has('KeyA'); me.yaw += ((keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0)) * dt * 1.9; const l = max(1, hypot(f, s)), v = (keys.has('ShiftLeft') ? 5.5 : 3) * (ht(me.x, me.z) < -.3 && me.y < 0 ? .5 : 1); f *= v / l; s *= v / l;
  if (jumpQ && me.ground) me.vy = 4.6; jumpQ = false; const n = Math.ceil(dt / .012), d = dt / n;
  for (let i = 0; i < n; i++) { me.x = clamp(me.x + (-sin(me.yaw) * f + cos(me.yaw) * s) * d, 1, SIZE - 1); me.z = clamp(me.z + (-cos(me.yaw) * f - sin(me.yaw) * s) * d, 1, SIZE - 1); me.vy -= 12 * d; me.y += me.vy * d; me.ground = false; push(me, RAD, d); push(me, .95, d); push(me, 1.5, d); if (me.y < -16) { me.y = ht(me.x, me.z) + 1; me.vy = 0; } }
}
function swing() { const o = [me.x, me.y + EYE, me.z], d = look();
  if (tool === 'T') { // passage: always from your feet, so you can walk into what you dig
    const f = hypot(d.x, d.z) || 1, dx = d.x / f, dz = d.z / f, up = abs(me.pit) < .3 ? 0 : clamp(Math.tan(me.pit) * .7, -.55, .45), R = 1.05; for (let t = .5; t < (up > 0 ? 1.4 : 2.9); t += .1) { const x = o[0] + dx * t, z = o[2] + dz * t, y = me.y + clamp(up * t, -.5, .32); if (max(solid(x, y + .55, z), solid(x, y + 1.1, z), solid(x, y + 1.7, z)) > -.25) return dig({ x: x + dx * .15, y: y + R * .5, z: z + dz * .15, r: R, h: 1.15 }); } if (me.pit < -.7) return dig({ x: o[0] + dx * .9, y: me.y - .25, z: o[2] + dz * .9, r: .95, h: 0 });
    return say('Nothing in reach. Walk up to a slope, or look down.'); }
  for (let t = .3; t < 3.6; t += .06) if (solid(o[0] + d.x * t, o[1] + d.y * t, o[2] + d.z * t) > 0) return dig({ x: o[0] + d.x * (t + .15), y: o[1] + d.y * (t + .15), z: o[2] + d.z * (t + .15), r: .9, h: 0 }); say('Nothing in reach.'); }

/* ---- stand-in animals: they ask the same solid/air question you do ---- */
const beasts = []; { const b = (g, c) => [g, c], ball = (r, sx, sy, sz, x, y, z) => new T.SphereGeometry(r, 10, 8).scale(sx, sy, sz).translate(x, y, z), body = merge([b(ball(.17, 2.1, 1, .85, 0, .62, 0), '#7a5a34'), b(new T.ConeGeometry(.1, .95, 8).rotateZ(PI / 2).translate(-.72, .66, 0), '#6c4f2e'), b(new T.CylinderGeometry(.05, .085, .42, 8).rotateZ(-.75).translate(.42, .82, 0), '#7a5a34'), b(ball(.075, 1.9, .9, .8, .63, .98, 0), '#8a6538')]), leg = merge([b(new T.CylinderGeometry(.05, .026, .36, 6).rotateZ(.3).translate(-.03, -.16, 0), '#6c4f2e'), b(new T.CylinderGeometry(.024, .02, .32, 6).rotateZ(-.25).translate(-.04, -.44, 0), '#5c4327'), b(ball(.045, 2, .45, 1, .04, -.6, 0), '#5c4327')]);
  for (const [x, z] of [[9, 22], [10, 17.5], [26, 20]]) { const m = plantM.clone(); Object.assign(m.uniforms, X, { uS: { value: 1 } }); const g = new T.Group, B = new T.Mesh(body, m), l = [-1, 1].map(s => { const q = new T.Mesh(leg, m); q.position.set(-.02, .62, s * .09); g.add(q); return q; }); g.add(B); scene.add(g); beasts.push({ x, z, y: ht(x, z), a: rnd() * 6, ta: 0, t: 0, g, l, m, ph: 0, s: 1 }); } }
// The floor under a point, looking down from a little above foot height. Returns null when there isn't room to stand.
function floorAt(x, z, y, tall = .95) { let p = y + .5; if (solid(x, p, z) > -.05 || solid(x, y + tall, z) > -.08) return null; for (; p > y - 1; p -= .12) if (solid(x, p - .12, z) > 0) { let a = p - .12, b = p; for (let i = 0; i < 5; i++) { const m = (a + b) / 2; solid(x, m, z) > 0 ? a = m : b = m; } return b; } return -99; }
function roam(b, dt) {
  const f0 = floorAt(b.x, b.z, b.y); if (f0 === -99) { b.vy = (b.vy || 0) - 10 * dt; b.y += b.vy * dt; } else if (f0 !== null) { b.y += (f0 - b.y) * min(1, dt * 14); b.vy = 0; } else b.y += dt;
  b.t -= dt; if (b.t < 0) { b.t = 1 + random() * 4; b.go = random() < .75; b.ta = b.a + (random() - .5) * 1.6; }
  let d = b.ta - b.a; b.a += clamp(d, -dt * 3, dt * 3); if (b.go) { const c = cos(b.a), s = -sin(b.a), A = floorAt(b.x + c * .55, b.z + s * .55, b.y), ok = A !== null && abs(A - b.y) < .42 && ht(b.x + c, b.z + s) > .1 && hypot(b.x + c * .5 - me.x, b.z + s * .5 - me.z) > .9 && floorAt(b.x + c * .4 - s * .22, b.z + s * .4 + c * .22, b.y) !== null && floorAt(b.x + c * .4 + s * .22, b.z + s * .4 - c * .22, b.y) !== null && b.x > 2 && b.x < SIZE - 2 && b.z > 2 && b.z < SIZE - 2; if (ok) { b.x += c * dt * 1.1; b.z += s * dt * 1.1; b.ph += dt * 9; } else { b.a += dt * 2.6 * (b.sd ||= random() < .5 ? 1 : -1); b.ta = b.a; b.t = max(b.t, .4); } if (ok && random() < dt) b.sd = 0; }
  const h = ht(b.x, b.z); let sk = 1; if (b.y < h - .5) { sk = 0; for (const o of [[0, 1, 0], [.6, .8, 0], [-.6, .8, 0], [0, .8, .6], [0, .8, -.6]]) { let t = .6; while (t < 9 && solid(b.x + o[0] * t, b.y + .5 + o[1] * t, b.z + o[2] * t) < 0 && b.y + .5 + o[1] * t < h + .5) t += .4; if (b.y + .5 + o[1] * t >= ht(b.x + o[0] * t, b.z + o[2] * t)) sk += .25; } sk = min(1, sk); } b.s += (sk - b.s) * min(1, dt * 4); b.m.uniforms.uS.value = b.s;
  b.g.position.set(b.x, b.y, b.z); b.g.rotation.y = b.a; b.l.forEach((l, i) => l.rotation.z = b.go ? sin(b.ph + i * PI) * .5 : 0);
}
/* ---- campfire and dust ---- */
const flames = new T.Group; { const fm = new T.ShaderMaterial({ vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(mix(vec3(1.,.75,.25),vec3(1.,.25,.04),clamp(y*1.6,0.,1.)),1.);}' }); for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.ConeGeometry(.13, .6, 6).translate(0, .3, 0), fm); f.position.set(cos(i * 1.6) * .11, .05, sin(i * 1.6) * .11); f.name = 'f'; flames.add(f); } const lm = merge([0, 1, 2, 3].map(i => [new T.CylinderGeometry(.055, .065, .8, 7).rotateZ(PI / 2).rotateY(i * .8).translate(0, .06 + i * .02, 0), '#3a2618'])); const L = new T.Mesh(lm, plantM.clone()); Object.assign(L.material.uniforms, X, { uS: { value: .5 } }); flames.add(L); flames.position.set(...MINE.room); scene.add(flames); }
const DN = 40, dg = new T.BufferGeometry, dp = new Float32Array(DN * 3).fill(-99), dv = new Float32Array(DN * 3); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); const dustM = new T.PointsMaterial({ color: '#8d5a3e', size: .13, transparent: true, opacity: 0, depthWrite: false }), dustO = new T.Points(dg, dustM); dustO.frustumCulled = false; scene.add(dustO);
function dust(o) { for (let i = 0; i < DN; i++) { dp[i * 3] = o.x + (random() - .5) * o.r; dp[i * 3 + 1] = o.y + random() * (o.h + .4); dp[i * 3 + 2] = o.z + (random() - .5) * o.r; for (let k = 0; k < 3; k++) dv[i * 3 + k] = (random() - .5) * 2.2; } dustM.opacity = .8; }

/* ================= controls: touch, or keys and mouse ================= */
const orb = new OrbitControls(cam, R.domElement); orb.enabled = false; orb.maxPolarAngle = 1.5; orb.minDistance = 5; orb.maxDistance = 70; orb.enableDamping = true;
const cv = R.domElement; let mPid = null, lPid = null, m0 = null, l0 = null;
cv.addEventListener('pointerdown', e => { if (view) return; cv.setPointerCapture(e.pointerId); $('panel').hidden = true; $('menu').ariaExpanded = 'false'; if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .45 && mPid === null) { mPid = e.pointerId; m0 = [e.clientX, e.clientY]; const s = $('stick'); s.hidden = false; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.firstChild.style.transform = ''; } else if (lPid === null) { lPid = e.pointerId; l0 = [e.clientX, e.clientY]; } });
cv.addEventListener('pointermove', e => { if (e.pointerId === mPid) { const x = clamp((e.clientX - m0[0]) / 48, -1, 1), y = clamp((e.clientY - m0[1]) / 48, -1, 1); mv.x = x; mv.y = y; $('stick').firstChild.style.transform = `translate(${x * 40}px,${y * 40}px)`; } else if (e.pointerId === lPid) { const k = e.pointerType === 'mouse' ? .0042 : .0062; me.yaw -= (e.clientX - l0[0]) * k; me.pit = clamp(me.pit - (e.clientY - l0[1]) * k, -1.45, 1.45); l0 = [e.clientX, e.clientY]; } });
const up = e => { if (e.pointerId === mPid) { mPid = null; mv.x = mv.y = 0; $('stick').hidden = true; } if (e.pointerId === lPid) lPid = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code === 'KeyE') digging = true; else if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { jumpQ = true; e.preventDefault(); } else if (e.code === 'KeyQ') setTool(tool === 'T' ? 'S' : 'T'); else keys.add(e.code); }); addEventListener('keyup', e => { if (e.code === 'KeyE') digging = false; keys.delete(e.code); }); addEventListener('blur', () => { keys.clear(); digging = false; });
$('dig').addEventListener('pointerdown', e => { $('dig').setPointerCapture(e.pointerId); digging = true; l0 = [e.clientX, e.clientY]; if (lPid === null) lPid = e.pointerId; }); $('dig').addEventListener('pointermove', e => { if (e.pointerId === lPid && digging) { me.yaw -= (e.clientX - l0[0]) * .0062; me.pit = clamp(me.pit - (e.clientY - l0[1]) * .0062, -1.45, 1.45); l0 = [e.clientX, e.clientY]; } }); for (const t of ['pointerup', 'pointercancel']) $('dig').addEventListener(t, e => { digging = false; if (e.pointerId === lPid) lPid = null; }); $('dig').addEventListener('click', e => { if (!e.pointerType && e.detail === 0) swing(); }); $('dig').addEventListener('contextmenu', e => e.preventDefault());
$('jump').addEventListener('click', () => jumpQ = true);
const setTool = t => { tool = t; $('tT').ariaPressed = t === 'T'; $('tS').ariaPressed = t === 'S'; }; $('tT').onclick = () => setTool('T'); $('tS').onclick = () => setTool('S');
$('menu').onclick = () => { const h = $('panel').hidden = !$('panel').hidden; $('menu').ariaExpanded = String(!h); };
$('view').onclick = () => { view = !view; $('view').ariaPressed = view; $('view').textContent = view ? 'Back to walking' : 'Slice the hill'; for (const i of ['tools', 'dot']) $(i).hidden = view; $('slice').hidden = !view; face.visible = view; orb.enabled = view; X.torchP.value = view ? 0 : 1; if (view) { $('cut').value = 20; drawFace(); orb.target.set(26, 1, 18); cam.position.set(20, 9, innerWidth < innerHeight ? 64 : 44); } else { X.cut.value = 1e6; } };
$('cut').oninput = drawFace;
let msgT = 0; function say(s, t = 3.5) { $('msg').textContent = s; $('msg').hidden = false; msgT = t; }
const NOTE = { main: 'The program that draws the picture also makes the shape. Simplest, but the picture waits for it.', worker: 'A second program on this device makes the shape while the picture keeps moving.', server: live ? 'Connected to the real test server.' : `Pretend server: made in the background, with ${PING} ms of travel time added. A page on claude.ai can’t reach a real one.` };
function setMode(m) { if (m !== 'main' && !W && !sock) return say('Background work isn’t available here.'); mode = m; reload(); }
for (const b of $('modes').children) b.onclick = () => live ? say('This page is tied to the test server.') : setMode(b.dataset.m);
let looks = 'full'; function setLooks(l) { looks = l; X.fine.value = l === 'full' ? 1 : 0; for (const b of $('looks').children) b.ariaPressed = b.dataset.l === l; size(); } for (const b of $('looks').children) b.onclick = () => setLooks(b.dataset.l);
$('mine').onclick = () => { if (live) return say('This page is tied to the test server.'); ops = MINE.ops.map(tidy); home(); reload(); }; $('fresh').onclick = () => { if (live) return say('This page is tied to the test server.'); ops = []; home(); reload(); }; const home = () => Object.assign(me, { x: MINE.door[0], z: MINE.door[1], y: ht(...MINE.door) + .1, vy: 0, yaw: -PI / 2, pit: -.08 });
const dl = (e, r) => { e.replaceChildren(...r.flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; })); }, ms = v => v === undefined ? '–' : v.toFixed(1) + ' ms', kb = b => b < 1000 ? b + ' bytes' : (b / 1024).toFixed(1) + ' KB';
let fps = 0; function paint() { for (const b of $('modes').children) b.ariaPressed = b.dataset.m === mode; $('modeNote').textContent = NOTE[mode]; if ($('panel').hidden) return; dl($('stats'), [['Picture held up for', ms(last.main)], ['Made elsewhere in', last.away ? ms(last.away) : '–'], ['Tap to seeing it', ms(last.wait)], ['Shape size', last.bytes ? kb(last.bytes) : '–'], ['Same dig as an instruction', '8 bytes'], ['Digs in this world', ops.length], ['Whole save', kb(ops.length * 8)], ['Triangles in the dug space', tris.toLocaleString('en-GB')], ['Pictures a second', fps]]); }

/* ================= speed test ================= */
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1], big = a => max(...a);
async function speed(prog = () => { }) {
  const list = MINE.ops.map(tidy), out = {}, up = (m, S) => { for (const s of m) { const o = S.get(s.k); if (o) o.dispose(); if (!s.nv) continue; const g = new T.BufferGeometry; g.setAttribute('pk', new T.BufferAttribute(s.pos, 4)); g.setAttribute('position', g.attributes.pk); g.setAttribute('normal', new T.BufferAttribute(s.nor, 4)); g.setIndex(new T.BufferAttribute(s.idx, 1)); S.set(s.k, g); } };
  const rest = () => new Promise(r => setTimeout(r, 12));
  { const w = new Dug(ht, { vs: VS }), S = new Map, a = []; for (const o of list) { const t = now(); w.dig(o); up(w.flush(), S); a.push(now() - t); if (a.length % 6 === 0) { prog('main program', a.length / list.length); await rest(); } } out.main = a; for (const g of S.values()) g.dispose(); }
  if (W) { const w2 = new Worker('worker.js', { type: 'module' }), w = new Dug(ht, { vs: VS, light: false }), S = new Map, a = [], b = [], c = [], sz = []; w2.postMessage({ grid: G, reset: 1, vs: VS });
    for (const o of list) { const t = now(); w.dig(o); w.dirty.clear(); const t1 = now(), r = await new Promise((y, n) => { w2.onmessage = e => y(e.data); w2.onerror = n; w2.postMessage({ id: 1, ops: [o] }); }), t2 = now(); up(unpackShapes(r.b).ms, S); a.push(t1 - t + now() - t2); b.push(r.ms); c.push(now() - t); sz.push(r.b.byteLength); if (a.length % 6 === 0) { prog('background', a.length / list.length); await rest(); } } w2.terminate(); Object.assign(out, { bg: a, away: b, wait: c, size: sz }); for (const g of S.values()) g.dispose(); }
  { const t = now(); let s = 0; for (let i = 0; i < 1e5; i++) s += world.solid(12 + i % 200 * .1, 2 + i % 7 * .3, 19 + i % 11 * .2); out.ask = (now() - t) * 10; const t2 = now(); for (let i = 0; i < 1e5; i++) s += ht(12 + i % 200 * .1, 19 + i % 11 * .2); out.askH = (now() - t2) * 10; out.sink = s; } // ns each
  return out;
}
$('test').onclick = async () => { $('test').disabled = true; let r; try { r = await speed((w, p) => $('test').textContent = `Testing ${w} ${Math.round(p * 100)}%`); } catch { say('The speed test stopped early.'); } $('test').disabled = false; $('test').textContent = 'Run speed test'; if (!r) return; const p = a => a ? `${med(a).toFixed(1)}, worst ${big(a).toFixed(1)} ms` : 'not available';
  const rows = [['Main program: held up', p(r.main)], ['Background: held up', p(r.bg)], ['Background: making the shape', p(r.away)], ['Background: total wait', p(r.wait)], ['One shape', r.size ? `${kb(med(r.size))}, worst ${kb(big(r.size))}` : '–'], ['“Is this solid?” asked 1,000 times', (r.ask / 1000).toFixed(2) + ' ms'], ['Pictures a second just now', fps], ['Screen', `${R.domElement.width}×${R.domElement.height}`]]; dl($('res'), rows); $('copy').hidden = false; $('copy').onclick = async () => { const t = 'Pangaea digging test\n' + rows.map(x => x.join(': ')).join('\n') + '\n' + navigator.userAgent; try { await navigator.clipboard.writeText(t); $('copy').textContent = 'Copied'; } catch { say('Copy was blocked. Take a screenshot instead.'); } }; };

/* ================= run ================= */
function size() { R.setPixelRatio(looks === 'full' ? min(devicePixelRatio, 2) : min(devicePixelRatio, 1)); R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 78 : 66; cam.updateProjectionMatrix(); } addEventListener('resize', size); setLooks('full');
if (live) { paint(); } else reload();
let tp = now(), fc = 0, ft = tp, stop = false; const coarse = matchMedia('(pointer:coarse)').matches;
function step(dt, t) {
  if (!view) { walk(dt); digT -= dt; if (digging && digT <= 0) { digT = .28; swing(); } cam.position.set(me.x, me.y + EYE, me.z); cam.lookAt(cam.position.clone().add(look())); } else orb.update();
  X.torch.value.set(me.x, me.y + 1.3, me.z); for (const b of beasts) roam(b, dt);
  const lit = world.field(MINE.room[0], MINE.room[1] + .4, MINE.room[2]) > 0; flames.visible = lit; X.fire.value.w = lit ? .85 + .1 * sin(t * 11) + .07 * sin(t * 23.7) : 0; flames.children.forEach((f, i) => { if (f.name) f.scale.set(1, .75 + .35 * sin(t * (9 + i * 2.3) + i), 1); });
  if (dustM.opacity > 0) { for (let i = 0; i < DN * 3; i++) { if (i % 3 === 1) dv[i] -= 6 * dt; dp[i] += dv[i] * dt; } dg.attributes.position.needsUpdate = true; dustM.opacity = max(0, dustM.opacity - dt * 1.3); }
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').hidden = true;
}
function loop() { if (stop) return; requestAnimationFrame(loop); const t = now(), dt = min(.05, (t - tp) / 1000); tp = t; fc++; if (t - ft > 1000) { fps = Math.round(fc * 1000 / (t - ft)); fc = 0; ft = t; paint(); } step(dt, t / 1000); R.render(scene, cam); }
$('load').remove(); say(coarse ? 'Left thumb walks, right thumb looks. Hold Dig to dig. The mine is straight ahead.' : 'W A S D to walk, drag to look, hold E to dig, Q swaps tool, Space jumps.', 9);
window.D = { T, me, cam, R, scene, X, beasts, step, speed, swing, setMode, solid, floorAt, ht, MINE, last, shapes, roam, get world() { return world; }, get ops() { return ops; }, get pend() { return pend.size; }, get tris() { return tris; }, get mode() { return mode; }, halt() { stop = true; }, draw() { R.render(scene, cam); } };
loop();
