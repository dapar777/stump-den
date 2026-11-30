// Library of household objects. Builders take a world position (x, y = height of the surface they stand on, z)
// and a rotation about the vertical axis; the front of every object is its local +Z.
import { THREE, D, M, TX, G, B, C, S, L, R, TB, DK, PL, TR, std, paint, flat, lit, glowMat, art, rnd, rr, pick, world, lamps, mirrors, contact, collide, pointIn, FACE } from './kit.js';

const PI = Math.PI;

// ================================================================ plants (leaves are instanced)
const leaves = { broad: [], strap: [], petal: [] };
function leafGeo(len, wid, bend, fold) {
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(wid, len * 0.2, wid * 0.85, len * 0.75, 0, len); sh.bezierCurveTo(-wid * 0.85, len * 0.75, -wid, len * 0.2, 0, 0);
  const g = new THREE.ShapeGeometry(sh, 7), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.abs(x) * fold - (y / len) ** 2 * len * bend); }
  g.computeVertexNormals(); return g;
}
const _x = new THREE.Vector3(), _z = new THREE.Vector3(), _d = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _yq = new THREE.Quaternion(), UPV = new THREE.Vector3(0, 1, 0);
// leaves of an indoor plant must stay inside its room, otherwise they poke through the wall into the next one
let clipPoly = null;
function clipTo(x, z) { const r = D.rooms.find((q) => pointIn(q.poly, x, z)); clipPoly = r ? r.poly : null; }
function leaf(kind, px, py, pz, dx, dy, dz, size, color) {
  _d.set(dx, dy, dz).normalize();
  if (clipPoly && !(pointIn(clipPoly, px, pz) && pointIn(clipPoly, px + _d.x * (size + 0.04), pz + _d.z * (size + 0.04)))) return; _x.crossVectors(_d, UPV); if (_x.lengthSq() < 1e-4) _x.set(1, 0, 0); _x.normalize(); _z.crossVectors(_x, _d);
  _m.makeBasis(_x, _d, _z); _q.setFromRotationMatrix(_m).multiply(_yq.setFromAxisAngle(UPV, rr(-0.5, 0.5)));
  leaves[kind].push({ p: [px, py, pz], q: _q.clone(), s: size, c: color });
}
const green = () => new THREE.Color().setHSL(rr(0.27, 0.36), rr(0.35, 0.55), rr(0.2, 0.34), THREE.SRGBColorSpace);
export function finishPlants() {
  const geos = { broad: leafGeo(1, 0.36, 0.3, 0.3), strap: leafGeo(1, 0.07, 0.55, 0.5), petal: leafGeo(1, 0.42, 0.1, 0.2) };
  const mat = std({ color: 0xffffff, roughness: 0.62, side: THREE.DoubleSide }), o = new THREE.Object3D();
  for (const k of Object.keys(leaves)) {
    const list = leaves[k]; if (!list.length) continue;
    const im = new THREE.InstancedMesh(geos[k], mat, list.length);
    list.forEach((l, i) => { o.position.set(l.p[0], l.p[1], l.p[2]); o.quaternion.copy(l.q); o.scale.setScalar(l.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, l.c); });
    im.castShadow = true; im.receiveShadow = true; world.add(im);
  }
}
function planter(x, y, z, r, h, mat) {
  L(null, [[0, 0], [r * 0.72, 0], [r, h], [r * 0.9, h], [r * 0.87, h - 0.03], [0, h - 0.03]], x, y, z, mat, { seg: 24 });
  DK(null, r * 0.88, x, y + h - 0.028, z, M.soil);
}
// small tree with a woody trunk and a crown of leaves (ficus)
export function plantTree(x, z, h, r = 0.17, potMat = M.terracotta) {
  const ph = r * 1.7; planter(x, 0, z, r, ph, potMat); clipTo(x, z);
  const lean = [rr(-0.06, 0.06), rr(-0.06, 0.06)], th = h * 0.5;
  TB(null, [[x, ph - 0.03, z], [x + lean[0], ph + th * 0.5, z + lean[1]], [x + lean[0] * 0.4, ph + th, z + lean[1] * 0.4]], 0.016, M.stem, { seg: 6 });
  const cy = ph + h * 0.68, rad = h * 0.3;
  for (let b = 0; b < 5; b++) { const a = rr(0, 6.28), e = rr(0.2, 1.1); R(null, [x + lean[0] * 0.4, ph + th, z + lean[1] * 0.4], [x + Math.cos(a) * rad * 0.6, ph + th + Math.sin(e) * rad * 0.9, z + Math.sin(a) * rad * 0.6], 0.007, M.stem, { seg: 5 }); }
  for (let i = 0; i < Math.round(60 * h); i++) {
    const a = rr(0, 6.28), e = rr(-0.5, 1.4), d = rad * rr(0.35, 1), px = x + Math.cos(a) * Math.cos(e) * d, py = cy + Math.sin(e) * d * 0.9, pz = z + Math.sin(a) * Math.cos(e) * d;
    leaf('broad', px, py, pz, Math.cos(a), rr(-0.5, 0.5), Math.sin(a), rr(0.11, 0.17), green());
  }
  contact(x - r, z - r, x + r, z + r, 0.16); collide(x - r, z - r, x + r, z + r);
}
// big leaves on long stalks straight from the pot (monstera-like)
export function plantLeafy(x, z, h, r = 0.16, potMat = M.white) {
  const ph = r * 1.6; planter(x, 0, z, r, ph, potMat); clipTo(x, z);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4 + rr(-0.3, 0.3), reach = rr(0.25, 0.6) * h * 0.55, top = ph + rr(0.45, 1) * (h - ph), tx = x + Math.cos(a) * reach, tz = z + Math.sin(a) * reach;
    TB(null, [[x + Math.cos(a) * 0.03, ph - 0.03, z + Math.sin(a) * 0.03], [x + Math.cos(a) * reach * 0.45, ph + (top - ph) * 0.65, z + Math.sin(a) * reach * 0.45], [tx, top, tz]], 0.006, paint(0x3f6a35, 0.7), { seg: 5 });
    leaf('broad', tx, top, tz, Math.cos(a), rr(-0.1, 0.5), Math.sin(a), rr(0.2, 0.3), green());
  }
  contact(x - r, z - r, x + r, z + r, 0.16); collide(x - r, z - r, x + r, z + r);
}
// cane with a tuft of long narrow leaves (dracaena, yucca)
export function plantPalm(x, z, h, r = 0.15, potMat = paint(0x44474b, 0.7)) {
  const ph = r * 1.7; planter(x, 0, z, r, ph, potMat); clipTo(x, z);
  const top = ph + h * 0.55; R(null, [x, ph - 0.03, z], [x + 0.02, top, z - 0.01], 0.022, M.stem, { seg: 8, rt: 0.017 });
  for (let i = 0; i < 34; i++) { const a = rr(0, 6.28), e = rr(-0.1, 1.35); leaf('strap', x + 0.02, top - rr(0, 0.08), z - 0.01, Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e), rr(0.35, 0.55), green()); }
  contact(x - r, z - r, x + r, z + r, 0.16); collide(x - r, z - r, x + r, z + r);
}
// small pot plant for shelves and tables
export function plantSmall(x, y, z, size = 0.2, potMat = M.white) {
  const r = size * 0.3, ph = size * 0.45; planter(x, y, z, r, ph, potMat); clipTo(x, z);
  for (let i = 0; i < 14; i++) { const a = rr(0, 6.28), e = rr(0.25, 1.4); leaf('broad', x + Math.cos(a) * r * 0.4, y + ph - 0.02, z + Math.sin(a) * r * 0.4, Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e), size * rr(0.45, 0.75), green()); }
}
function blossom(x, y, z, color, size = 0.03) { S(null, size * 0.45, x, y, z, paint(0xf2c84b, 0.7), { seg: 8 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; leaf('petal', x, y, z, Math.cos(a), 0.35, Math.sin(a), size, color); } }
// flowers in a vase or planter: stems from (x, y, z) fanning out
export function flowers(x, y, z, n, hgt, colors, spread = 0.1) {
  clipTo(x, z);
  for (let i = 0; i < n; i++) {
    const a = rr(0, 6.28), d = rr(0.2, 1) * spread, tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d, ty = y + hgt * rr(0.75, 1);
    R(null, [x + Math.cos(a) * 0.01, y, z + Math.sin(a) * 0.01], [tx, ty, tz], 0.003, paint(0x4c7a3a, 0.8), { seg: 4, cast: false });
    blossom(tx, ty, tz, new THREE.Color(pick(colors)), rr(0.028, 0.04));
    leaf('broad', (x + tx) / 2, (y + ty) / 2, (z + tz) / 2, Math.cos(a + 1), 0.6, Math.sin(a + 1), 0.06, green());
  }
}

// ================================================================ books (instanced)
const books = [];
export function shelfBooks(axis, back, lo, hi, y, dir, hMax, fill = 0.88) {
  let t = lo + 0.008;
  while (t < hi - 0.03) {
    if (rnd() > fill) { t += rr(0.04, 0.16); continue; }
    const w = rr(0.016, 0.045), h = hMax * rr(0.62, 0.97), d = rr(0.13, 0.2); if (t + w > hi) break;
    books.push({ axis, t: t + w / 2, w, h, d, y: y + h / 2, c: back + dir * (d / 2 + 0.035), col: new THREE.Color().setHSL(rnd(), rr(0.3, 0.75), rnd() < 0.2 ? rr(0.6, 0.8) : rr(0.16, 0.5), THREE.SRGBColorSpace) });
    t += w + 0.0015;
  }
}
export function finishBooks() {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std({ roughness: 0.82 }), books.length), o = new THREE.Object3D();
  books.forEach((b, i) => { if (b.axis === 'z') { o.position.set(b.c, b.y, b.t); o.scale.set(b.d, b.h, b.w); } else { o.position.set(b.t, b.y, b.c); o.scale.set(b.w, b.h, b.d); } o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, b.col); });
  im.receiveShadow = true; world.add(im);
}
export function bookStack(x, y, z, n = 3, ry = 0) {
  const g = G(x, y, z, ry); let h = 0;
  for (let i = 0; i < n; i++) { const t = rr(0.02, 0.04), w = rr(0.15, 0.2), d = rr(0.21, 0.26); B(g, w, t, d, rr(-0.01, 0.01), h, rr(-0.01, 0.01), paint(new THREE.Color().setHSL(rnd(), 0.45, rr(0.3, 0.6), THREE.SRGBColorSpace), 0.7), { rot: [0, rr(-0.25, 0.25), 0] }); B(g, w - 0.008, t - 0.008, d - 0.004, 0.003, h + 0.004, 0, M.paper, { cast: false }); h += t; }
  return h;
}

// ================================================================ wall things
export function picture(f, x, y, z, w, h, kind, frame = M.black) {
  const g = G(x, y, z, FACE[f]); B(g, w + 0.05, h + 0.05, 0.022, 0, -(h + 0.05) / 2, 0.011, frame, { r: 0.003 });
  PL(g, w, h, 0, 0, 0.0225, std({ map: art(kind), roughness: 0.55 })); return g;
}
export function clock(f, x, y, z, r = 0.15) { const g = G(x, y, z, FACE[f]); C(g, r + 0.012, 0.03, 0, -0.015, 0.015, M.black, { rot: [PI / 2, 0, 0], seg: 32 }); DK(g, r, 0, 0, 0.031, std({ map: TX.clock, roughness: 0.5 }), { rot: [0, 0, 0], seg: 32 }); }
export function socket(f, x, y, z, n = 1) { const g = G(x, y, z, FACE[f]); for (let i = 0; i < n; i++) { B(g, 0.08, 0.08, 0.01, i * 0.082, -0.04, 0.005, M.white, { r: 0.004, cast: false }); C(g, 0.021, 0.004, i * 0.082, -0.002, 0.011, paint(0xdedcd6, 0.5), { rot: [PI / 2, 0, 0], seg: 14, cast: false }); } }
export function mirror(f, x, y, z, w, h, frame = M.black) { const g = G(x, y, z, FACE[f]); B(g, w + 0.04, h + 0.04, 0.02, 0, -(h + 0.04) / 2, 0.01, frame, { r: 0.004 }); const p = g.localToWorld(new THREE.Vector3(0, 0, 0.0215)); mirrors.push({ w, h, x: p.x, y: p.y, z: p.z, ry: FACE[f] }); }
export function shelf(f, x, y, z, w, d = 0.2, mat = M.white) { const g = G(x, y, z, FACE[f]); B(g, w, 0.025, d, 0, 0, d / 2, mat); for (const s of [-1, 1]) B(g, 0.02, 0.1, d * 0.8, s * (w / 2 - 0.08), -0.1, d * 0.4, M.steel, { cast: false }); return g; }
export function rug(x0, z0, x1, z1, mat, h = 0.012) { const m = B(null, x1 - x0, h, z1 - z0, (x0 + x1) / 2, 0.002, (z0 + z1) / 2, mat, { cast: false }); return m; }

// ================================================================ lamps
function shade(g, x, y, z, r0, r1, h, mat) { const m = L(g, [[r0, 0], [r1, h]], x, y, z, mat, { seg: 28 }); m.material.side = THREE.DoubleSide; return m; }
export function pendantDome(x, z, r, drop, light = 4.2) {
  const y = 2.6 - drop;
  R(null, [x, y + 0.14, z], [x, 2.6, z], 0.004, M.black, { seg: 5, cast: false }); C(null, 0.045, 0.02, x, 2.58, z, M.black);
  L(null, [[r, 0], [r * 0.82, 0.05], [r * 0.3, 0.12], [0.03, 0.15], [0.03, 0.19], [0, 0.19]], x, y, z, M.black, { seg: 28 });
  L(null, [[0.028, 0.145], [r * 0.29, 0.115], [r * 0.8, 0.047], [r * 0.98, 0.002]], x, y, z, M.brass, { seg: 28 });
  const glow = flat(0xfff3dc); S(null, 0.03, x, y + 0.07, z, glow, { seg: 10, cast: false });
  const l = new THREE.PointLight(0xffdcae, light, 8, 1.7); l.position.set(x, y - 0.05, z); world.add(l); lamps.push({ l, base: light, day: 0, glow });
}
export function floorLamp(x, z, light = 0) {
  C(null, 0.15, 0.02, x, 0, z, M.darkMetal, { seg: 24 }); R(null, [x, 0.02, z], [x, 1.42, z], 0.011, M.darkMetal);
  const sm = glowMat(0xffd9a0, 0xe8e2d2, 1.3); shade(null, x, 1.36, z, 0.2, 0.17, 0.3, sm); contact(x - 0.13, z - 0.13, x + 0.13, z + 0.13, 0.08); collide(x - 0.1, z - 0.1, x + 0.1, z + 0.1);
  if (light) { const l = new THREE.PointLight(0xffdcae, light, 6, 1.8); l.position.set(x, 1.5, z); world.add(l); lamps.push({ l, base: light, day: 0, glow: null }); }
}
// arc lamp: heavy base at (x, z), shade hanging over (tx, tz)
export function arcLamp(x, z, tx, tz, light = 0) {
  C(null, 0.17, 0.05, x, 0, z, paint(0xe9e7e2, 0.25), { seg: 28 }); const mx = (x + tx) / 2, mz = (z + tz) / 2;
  TB(null, [[x, 0.05, z], [x, 1.2, z], [x + (mx - x) * 0.5, 1.92, z + (mz - z) * 0.5], [mx + (tx - mx) * 0.4, 2.05, mz + (tz - mz) * 0.4], [tx, 1.86, tz]], 0.012, M.steel, { n: 40, seg: 8 });
  const sm = glowMat(0xffd9a0, 0x55514b, 1.2); shade(null, tx, 1.58, tz, 0.21, 0.21, 0.26, sm); DK(null, 0.2, tx, 1.83, tz, sm); R(null, [tx, 1.84, tz], [tx, 1.88, tz], 0.008, M.steel);
  contact(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 0.08); collide(x - 0.14, z - 0.14, x + 0.14, z + 0.14);
  if (light) { const l = new THREE.PointLight(0xffdcae, light, 7, 1.8); l.position.set(tx, 1.5, tz); world.add(l); lamps.push({ l, base: light, day: 0, glow: null }); }
}
export function tableLamp(x, y, z, light = 0, baseMat = M.ceramic) {
  L(null, [[0, 0], [0.05, 0], [0.065, 0.06], [0.03, 0.17], [0.015, 0.22], [0, 0.22]], x, y, z, baseMat, { seg: 18 });
  const sm = glowMat(0xffd9a0, 0xece6d6, 1.4); shade(null, x, y + 0.2, z, 0.11, 0.075, 0.16, sm);
  if (light) { const l = new THREE.PointLight(0xffdcae, light, 5, 1.8); l.position.set(x, y + 0.3, z); world.add(l); lamps.push({ l, base: light, day: 0, glow: null }); }
}
export function deskLamp(x, y, z, ry = 0) {
  const g = G(x, y, z, ry); C(g, 0.075, 0.015, 0, 0, 0, M.black, { seg: 20 }); R(g, [0, 0.015, 0], [-0.07, 0.3, 0], 0.007, M.black); R(g, [-0.07, 0.3, 0], [0.12, 0.44, 0], 0.007, M.black); S(g, 0.013, -0.07, 0.3, 0, M.black, { seg: 8 });
  const h = G(0.14, 0.43, 0, 0, g); h.rotation.z = -0.9; L(h, [[0.075, 0], [0.03, 0.09], [0.02, 0.12], [0, 0.12]], 0, -0.05, 0, M.black, { seg: 18 }); const gm = glowMat(0xffe6b8, 0xf2efe6, 2); DK(h, 0.07, 0, -0.047, 0, gm, { down: true });
}

// ================================================================ kitchen
export function mug(g, x, y, z, mat = M.ceramic, ry = 0) {
  const m = G(x, y, z, ry, g || world); L(m, [[0, 0], [0.033, 0], [0.038, 0.085], [0.033, 0.085], [0.03, 0.008], [0, 0.008]], 0, 0, 0, mat, { seg: 16 });
  TR(m, 0.022, 0.0055, 0.04, 0.045, 0, mat, { rot: [0, 0, -PI / 2], arc: PI, seg: 6, n: 10 }); return m;
}
export function coffeeMachine(x, y, z, ry = 0) {
  const g = G(x, y, z, ry);
  B(g, 0.26, 0.05, 0.34, 0, 0, 0, M.black, { r: 0.012 }); B(g, 0.2, 0.006, 0.15, 0, 0.05, 0.085, M.steel, { cast: false });
  for (let i = 0; i < 7; i++) B(g, 0.17, 0.002, 0.007, 0, 0.056, 0.025 + i * 0.02, M.black, { cast: false });
  B(g, 0.26, 0.3, 0.15, 0, 0.05, -0.095, M.black, { r: 0.015 }); B(g, 0.26, 0.09, 0.3, 0, 0.3, -0.02, M.black, { r: 0.02 }); B(g, 0.23, 0.012, 0.26, 0, 0.388, -0.02, M.steel, { r: 0.004 });
  B(g, 0.22, 0.04, 0.008, 0, 0.325, 0.131, M.steel, { cast: false });
  C(g, 0.034, 0.04, 0, 0.262, 0.06, M.steel, { seg: 18 }); C(g, 0.039, 0.028, 0, 0.234, 0.06, M.steel, { seg: 18 }); R(g, [0, 0.25, 0.095], [0, 0.238, 0.225], 0.011, M.black, { rt: 0.014 });
  R(g, [-0.012, 0.234, 0.06], [-0.012, 0.212, 0.06], 0.006, M.steel); R(g, [0.012, 0.234, 0.06], [0.012, 0.212, 0.06], 0.006, M.steel);
  R(g, [0.105, 0.31, 0.07], [0.118, 0.15, 0.12], 0.005, M.steel); R(g, [0.118, 0.15, 0.12], [0.112, 0.13, 0.13], 0.007, M.black);
  C(g, 0.022, 0.01, -0.07, 0.34, 0.136, M.white, { rot: [PI / 2, 0, 0], seg: 18 }); TR(g, 0.023, 0.003, -0.07, 0.345, 0.14, M.steel, { rot: [0, 0, 0], seg: 6, n: 18 });
  for (let i = 0; i < 3; i++) C(g, 0.011, 0.008, 0.005 + i * 0.035, 0.341, 0.137, M.chrome, { rot: [PI / 2, 0, 0], seg: 12 });
  B(g, 0.2, 0.2, 0.05, 0, 0.14, -0.19, std({ color: 0x9fc4d8, transparent: true, opacity: 0.35, roughness: 0.1 }), { r: 0.01 });
  mug(g, 0, 0.057, 0.085); return g;
}
export function kettle(x, y, z, ry = 0) {
  const g = G(x, y, z, ry); C(g, 0.085, 0.018, 0, 0, 0, M.black, { seg: 24 });
  L(g, [[0, 0.018], [0.078, 0.018], [0.082, 0.04], [0.07, 0.18], [0.055, 0.205], [0, 0.21]], 0, 0, 0, M.steel, { seg: 24 }); S(g, 0.014, 0, 0.218, 0, M.black, { seg: 10 });
  R(g, [0.055, 0.16, 0], [0.105, 0.195, 0], 0.016, M.steel, { rt: 0.009 }); TB(g, [[-0.05, 0.2, 0], [-0.115, 0.185, 0], [-0.13, 0.1, 0], [-0.078, 0.05, 0]], 0.01, M.black, { seg: 8 }); return g;
}
export function toaster(x, y, z, ry = 0) {
  const g = G(x, y, z, ry); B(g, 0.29, 0.17, 0.16, 0, 0.012, 0, M.steel, { r: 0.03, rs: 3 }); B(g, 0.27, 0.012, 0.14, 0, 0, 0, M.black);
  for (const s of [-1, 1]) { B(g, 0.2, 0.004, 0.026, 0, 0.1805, s * 0.036, M.black, { cast: false }); B(g, 0.12, 0.05, 0.014, s * 0.02, 0.15, s * 0.036, paint(0xc68f4a, 0.9), { r: 0.006 }); }
  B(g, 0.02, 0.03, 0.035, 0.153, 0.11, 0, M.black, { r: 0.006 }); C(g, 0.014, 0.012, 0.148, 0.05, 0.03, M.black, { rot: [0, 0, PI / 2], seg: 12 }); return g;
}
export function paperTowel(x, y, z) { C(null, 0.07, 0.012, x, y, z, M.steel, { seg: 20 }); R(null, [x, y, z], [x, y + 0.31, z], 0.008, M.steel); C(null, 0.055, 0.24, x, y + 0.014, z, M.paper, { seg: 20 }); S(null, 0.013, x, y + 0.315, z, M.steel, { seg: 8 }); }
const glassMats = { oil: std({ color: 0x5b6b1e, roughness: 0.1, transparent: true, opacity: 0.8 }), wine: paint(0x1c2a1c, 0.12), vinegar: std({ color: 0x5a2416, roughness: 0.1, transparent: true, opacity: 0.85 }), water: std({ color: 0xbfe0ee, roughness: 0.05, transparent: true, opacity: 0.4 }) };
export function bottle(x, y, z, kind = 'oil', h = 0.28, r = 0.032) {
  L(null, [[0, 0], [r, 0], [r, h * 0.58], [r * 0.38, h * 0.8], [r * 0.38, h * 0.96], [0, h * 0.96]], x, y, z, glassMats[kind] || kind, { seg: 14 });
  C(null, r * 0.42, h * 0.05, x, y + h * 0.95, z, kind === 'oil' ? M.black : M.brass, { seg: 10 });
  if (typeof kind === 'string' && kind !== 'water') B(null, r * 1.5, h * 0.22, r * 2.02, x, y + h * 0.18, z, M.paper, { cast: false, r: r * 0.7 });
}
// plastic bottle with a pump or a flip cap (soap, shampoo)
export function pumpBottle(x, y, z, color, h = 0.17, pump = true) {
  const m = paint(color, 0.35); B(null, 0.065, h * 0.78, 0.045, x, y, z, m, { r: 0.018 }); C(null, 0.014, h * 0.1, x, y + h * 0.78, z, M.white, { seg: 10 });
  if (pump) { R(null, [x, y + h * 0.86, z], [x, y + h, z], 0.004, M.white); B(null, 0.045, 0.012, 0.016, x + 0.012, y + h, z, M.white, { r: 0.004 }); } else B(null, 0.04, h * 0.1, 0.03, x, y + h * 0.86, z, M.white, { r: 0.008 });
}
export function knifeBlock(x, y, z, ry = 0) {
  const g = G(x, y, z, ry); B(g, 0.1, 0.22, 0.13, 0, 0, 0, M.walnut, { rot: [-0.3, 0, 0], r: 0.008 });
  for (let i = 0; i < 5; i++) B(g, 0.014, 0.09, 0.022, -0.03 + (i % 3) * 0.03, 0.2 + (i > 2 ? -0.03 : 0), 0.035 - (i > 2 ? 0.03 : 0) + 0.02, M.black, { rot: [-0.3, 0, 0], r: 0.004 }); return g;
}
export function pot(x, y, z, r = 0.11, h = 0.11) {
  C(null, r, h, x, y, z, M.steel, { seg: 24 }); L(null, [[r + 0.004, 0], [r * 0.6, 0.016], [0.02, 0.022], [0, 0.022]], x, y + h, z, M.steel, { seg: 24 }); C(null, 0.016, 0.022, x, y + h + 0.02, z, M.black, { seg: 12 });
  for (const s of [-1, 1]) B(null, 0.045, 0.012, 0.05, x + s * (r + 0.02), y + h * 0.72, z, M.black, { r: 0.005 });
}
export function pan(x, y, z, ry = 0) { const g = G(x, y, z, ry); L(g, [[0, 0], [0.11, 0], [0.13, 0.04], [0.124, 0.04], [0.106, 0.006], [0, 0.006]], 0, 0, 0, M.black, { seg: 24 }); R(g, [0.125, 0.03, 0], [0.31, 0.05, 0], 0.011, M.black); }
export function fruitBowl(x, y, z) {
  L(null, [[0, 0], [0.06, 0], [0.15, 0.075], [0.14, 0.075], [0.055, 0.012], [0, 0.012]], x, y, z, M.ceramic, { seg: 28 });
  const fr = [[0.05, 0, M.orange], [-0.05, 0.03, M.orange], [0, -0.06, M.red], [-0.03, -0.02, paint(0x8fb53a, 0.5)], [0.04, 0.06, M.red]];
  fr.forEach(([dx, dz, m], i) => S(null, 0.037, x + dx, y + 0.055 + (i > 2 ? 0.035 : 0), z + dz, m, { seg: 12 }));
  TB(null, [[x - 0.09, y + 0.1, z + 0.05], [x - 0.02, y + 0.085, z + 0.085], [x + 0.06, y + 0.1, z + 0.07]], 0.016, paint(0xe9c93a, 0.6), { seg: 6 });
}
export function utensilJar(x, y, z) {
  L(null, [[0, 0], [0.045, 0], [0.05, 0.13], [0.044, 0.13], [0.04, 0.01], [0, 0.01]], x, y, z, paint(0xd9d4c8, 0.5), { seg: 18 });
  for (let i = 0; i < 4; i++) { const a = i * 1.7, tx = x + Math.cos(a) * 0.05, tz = z + Math.sin(a) * 0.05; R(null, [x + Math.cos(a) * 0.015, y + 0.02, z + Math.sin(a) * 0.015], [tx, y + 0.3, tz], 0.006, M.lightOak, { seg: 6 }); S(null, 0.022, tx, y + 0.31, tz, i % 2 ? M.lightOak : M.black, { s: [1, 1.5, 0.4], seg: 8 }); }
}
export function jars(x, y, z, n, dx, dz) { for (let i = 0; i < n; i++) { const px = x + dx * i, pz = z + dz * i; C(null, 0.024, 0.075, px, y, pz, std({ color: pick([0xb5562a, 0x6d7a2f, 0xd8b23c, 0x7a3b1e, 0xe8e0d0]), roughness: 0.3, transparent: true, opacity: 0.9 }), { seg: 12 }); C(null, 0.026, 0.018, px, y + 0.075, pz, M.steel, { seg: 12 }); } }
export function cuttingBoard(f, x, y, z, w = 0.28, h = 0.4) { const g = G(x, y, z, FACE[f]); B(g, w, h, 0.018, 0, 0, 0.05, M.lightOak, { rot: [-0.17, 0, 0], r: 0.006 }); }
export function faucet(x, y, z, ry = 0, mat = M.chrome, tall = 0.3) {
  const g = G(x, y, z, ry); C(g, 0.024, 0.05, 0, 0, 0, mat, { seg: 14 });
  TB(g, [[0, 0.05, 0], [0, tall * 0.8, 0], [0, tall, 0.04], [0, tall, 0.12], [0, tall - 0.06, 0.16]], 0.011, mat, { n: 28, seg: 8 }); R(g, [0.022, 0.03, 0], [0.075, 0.06, 0], 0.007, mat); return g;
}
export function pedalBin(x, z, r = 0.14, h = 0.38) {
  C(null, r, h, x, 0.01, z, M.steel, { seg: 26 }); C(null, r + 0.004, 0.02, x, 0, z, M.black, { seg: 26 }); L(null, [[r + 0.004, 0], [r * 0.9, 0.035], [r * 0.4, 0.05], [0, 0.052]], x, h + 0.01, z, M.black, { seg: 26 });
  B(null, 0.07, 0.012, 0.05, x, 0.012, z + r + 0.02, M.black, { r: 0.004 }); contact(x - r, z - r, x + r, z + r, 0.1); collide(x - r, z - r, x + r, z + r);
}
export function basket(x, y, z, w = 0.28, h = 0.14, d = 0.2, ry = 0) { const g = G(x, y, z, ry); B(g, w, h, d, 0, 0, 0, M.wicker, { r: 0.02 }); B(g, w - 0.03, 0.02, d - 0.03, 0, h - 0.012, 0, M.linen, { r: 0.008, cast: false }); return g; }
export function plate(x, y, z, r = 0.12, mat = M.ceramic) { L(null, [[0, 0], [r * 0.55, 0], [r, 0.014], [r * 0.98, 0.018], [r * 0.5, 0.006], [0, 0.006]], x, y, z, mat, { seg: 26, cast: false }); }
export function glass(x, y, z, h = 0.11, r = 0.03) { const m = L(null, [[0, 0], [r * 0.82, 0], [r, h], [r * 0.93, h], [r * 0.78, 0.008], [0, 0.008]], x, y, z, M.clear, { seg: 14, cast: false }); return m; }
export function vase(x, y, z, h = 0.24, mat = paint(0x3c5a6b, 0.3)) { L(null, [[0, 0], [h * 0.2, 0], [h * 0.3, h * 0.35], [h * 0.14, h * 0.85], [h * 0.19, h], [h * 0.15, h], [h * 0.1, h * 0.85], [0, h * 0.8]], x, y, z, mat, { seg: 20 }); }

// ================================================================ seating and desks
export function diningChair(x, z, ry, seat = M.darkFabric, wood = M.oak) {
  const g = G(x, 0, z, ry);
  for (const s of [-1, 1]) {
    R(g, [s * 0.185, 0, 0.18], [s * 0.18, 0.43, 0.17], 0.017, wood, { rt: 0.021, seg: 8 });
    R(g, [s * 0.18, 0, -0.2], [s * 0.175, 0.43, -0.18], 0.017, wood, { rt: 0.021, seg: 8 }); R(g, [s * 0.175, 0.43, -0.18], [s * 0.165, 0.92, -0.25], 0.021, wood, { rt: 0.016, seg: 8 });
    R(g, [s * 0.18, 0.2, 0.17], [s * 0.178, 0.2, -0.19], 0.01, wood, { seg: 6 });
  }
  B(g, 0.4, 0.035, 0.4, 0, 0.42, -0.005, wood, { r: 0.008 }); B(g, 0.39, 0.04, 0.38, 0, 0.45, 0, seat, { r: 0.018 });
  B(g, 0.34, 0.08, 0.018, 0, 0.8, -0.236, wood, { rot: [-0.14, 0, 0], r: 0.006 }); B(g, 0.34, 0.06, 0.018, 0, 0.64, -0.213, wood, { rot: [-0.14, 0, 0], r: 0.006 });
  contact(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 0.1); collide(x - 0.2, z - 0.2, x + 0.2, z + 0.2); return g;
}
export function officeChair(x, z, ry, fabric = M.greyFabric) {
  const g = G(x, 0, z, ry);
  for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.3; R(g, [0, 0.085, 0], [Math.cos(a) * 0.3, 0.05, Math.sin(a) * 0.3], 0.016, M.black, { seg: 6 }); S(g, 0.028, Math.cos(a) * 0.3, 0.028, Math.sin(a) * 0.3, M.rubber, { seg: 8 }); }
  C(g, 0.03, 0.1, 0, 0.07, 0, M.black, { seg: 10 }); C(g, 0.018, 0.22, 0, 0.17, 0, M.chrome, { seg: 10 });
  B(g, 0.48, 0.075, 0.46, 0, 0.42, 0.01, fabric, { r: 0.035, rs: 3 }); B(g, 0.3, 0.03, 0.3, 0, 0.39, 0, M.black);
  R(g, [0, 0.4, -0.2], [0, 0.62, -0.27], 0.02, M.black); B(g, 0.44, 0.56, 0.035, 0, 0.56, -0.265, fabric, { rot: [-0.13, 0, 0], r: 0.016, rs: 3 });
  B(g, 0.27, 0.13, 0.05, 0, 1.17, -0.33, fabric, { rot: [-0.1, 0, 0], r: 0.022 }); R(g, [0, 1.1, -0.31], [0, 1.18, -0.33], 0.012, M.black);
  for (const s of [-1, 1]) { R(g, [s * 0.24, 0.42, -0.05], [s * 0.27, 0.64, -0.03], 0.012, M.black); B(g, 0.06, 0.025, 0.24, s * 0.27, 0.64, 0.02, M.black, { r: 0.01 }); }
  contact(x - 0.28, z - 0.28, x + 0.28, z + 0.28, 0.1); collide(x - 0.24, z - 0.24, x + 0.24, z + 0.24); return g;
}
export function monitor(x, y, z, ry, w = 0.56, h = 0.33, tex = TX.code) {
  const g = G(x, y, z, ry); B(g, 0.2, 0.012, 0.16, 0, 0, -0.04, M.black, { r: 0.005 }); R(g, [0, 0.012, -0.06], [0, 0.22, -0.035], 0.014, M.black);
  B(g, w, h, 0.022, 0, 0.11, 0, M.black, { r: 0.006 }); PL(g, w - 0.022, h - 0.026, 0, 0.11 + h / 2 + 0.002, 0.0116, lit(tex)); return g;
}
export function keyboard(x, y, z, ry = 0) { const g = G(x, y, z, ry); B(g, 0.38, 0.014, 0.13, 0, 0, 0, M.black, { r: 0.005 }); PL(g, 0.36, 0.11, 0, 0.0145, 0, std({ map: TX.keys, roughness: 0.6 }), { rot: [-PI / 2, 0, 0] }); }
export function mouse(x, y, z, ry = 0) { const g = G(x, y, z, ry); S(g, 0.03, 0, 0.004, 0, M.black, { s: [1, 0.62, 1.75], seg: 12 }); }
export function laptop(x, y, z, ry = 0, tex = TX.code) {
  const g = G(x, y, z, ry); B(g, 0.33, 0.014, 0.225, 0, 0, 0, M.steel, { r: 0.006 }); PL(g, 0.29, 0.1, 0, 0.0145, -0.04, std({ map: TX.keys, roughness: 0.6 }), { rot: [-PI / 2, 0, 0] }); B(g, 0.1, 0.001, 0.06, 0, 0.014, 0.065, paint(0x9a9da1, 0.4), { cast: false });
  const lid = G(0, 0.014, -0.112, 0, g); lid.rotation.x = -0.28; B(lid, 0.33, 0.215, 0.008, 0, 0, 0, M.steel, { r: 0.004 }); PL(lid, 0.31, 0.195, 0, 0.1075, 0.0045, lit(tex)); return g;
}
export function headphones(x, y, z, ry = 0) { const g = G(x, y, z, ry); TR(g, 0.085, 0.009, 0, 0.09, 0, M.black, { rot: [0, 0, 0], arc: PI, seg: 6, n: 16 }); for (const s of [-1, 1]) C(g, 0.042, 0.035, s * 0.085, 0.045, 0, M.black, { rot: [0, 0, PI / 2], seg: 16 }); }
export function pcTower(x, z, ry = 0) { const g = G(x, 0, z, ry); B(g, 0.21, 0.44, 0.45, 0, 0.012, 0, M.black, { r: 0.008 }); B(g, 0.19, 0.4, 0.004, 0, 0.03, 0.2265, paint(0x26272b, 0.3), { cast: false }); C(g, 0.008, 0.004, 0.06, 0.4, 0.23, flat(0x7fd4ff), { rot: [PI / 2, 0, 0], seg: 10, cast: false }); }
export function cardboardBox(x, y, z, w, h, d, ry = 0) { const g = G(x, y, z, ry); B(g, w, h, d, 0, 0, 0, M.cardboard); B(g, w + 0.002, 0.004, 0.05, 0, h, 0, paint(0xc9b089, 0.6), { cast: false }); return g; }
export function cushion(x, y, z, w, h, d, mat, rot = [0, 0, 0]) { return B(null, w, h, d, x, y, z, mat, { r: h * 0.48, rs: 3, rot }); }
// cloth lying over a bed or sofa: wrinkled on top, hanging over the listed edges ('n', 'e', 's', 'w')
export function drape(x0, z0, x1, z1, y, mat, o = {}) {
  const w = x1 - x0, d = z1 - z0, n = o.n || 30, g = new THREE.PlaneGeometry(w, d, n, n); g.rotateX(-PI / 2);
  const p = g.attributes.position, drop = o.drop ?? 0.2, mg = o.margin ?? 0.16, wr = o.wrinkle ?? 0.012, edges = o.edges || 'nesw', ph = [rr(0, 6), rr(0, 6), rr(0, 6)];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); let h = Math.sin(x * 9 + ph[0]) * Math.sin(z * 7 + ph[1]) * wr + Math.sin((x + z) * 15 + ph[2]) * wr * 0.5, ox = 0, oz = 0;
    const de = { w: x + w / 2, e: w / 2 - x, n: z + d / 2, s: d / 2 - z };
    for (const k of edges) if (de[k] < mg) { const t = 1 - de[k] / mg, f = t * t; h -= drop * f; if (k === 'w') ox -= 0.03 * f; if (k === 'e') ox += 0.03 * f; if (k === 'n') oz -= 0.03 * f; if (k === 's') oz += 0.03 * f; }
    p.setXYZ(i, x + ox, h, z + oz);
  }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.castShadow = true; m.receiveShadow = true; world.add(m); return m;
}

// ================================================================ electronics
export function tv(f, x, y, z, w = 1.4, h = 0.8) { const g = G(x, y, z, FACE[f]); B(g, 0.3, 0.2, 0.04, 0, -0.1, 0.02, M.black); B(g, w, h, 0.03, 0, -h / 2, 0.055, M.black, { r: 0.006 }); PL(g, w - 0.024, h - 0.024, 0, 0, 0.0705, M.screen); C(g, 0.004, 0.002, w / 2 - 0.05, -h / 2 + 0.008, 0.071, flat(0xff3b30), { rot: [PI / 2, 0, 0], seg: 8, cast: false }); }
export function soundbar(x, y, z, ry = 0, w = 0.9) { const g = G(x, y, z, ry); B(g, w, 0.06, 0.09, 0, 0, 0, M.darkFabric, { r: 0.028, rs: 3 }); }
export function gameConsole(x, y, z, ry = 0) { const g = G(x, y, z, ry); B(g, 0.27, 0.055, 0.21, 0, 0, 0, M.white, { r: 0.012 }); B(g, 0.272, 0.012, 0.212, 0, 0.022, 0, M.black, { cast: false }); B(g, 0.15, 0.03, 0.1, 0.25, 0, 0.02, M.black, { r: 0.014 }); }
export function router(x, y, z, ry = 0) { const g = G(x, y, z, ry); B(g, 0.2, 0.03, 0.13, 0, 0, 0, M.white, { r: 0.01 }); for (const s of [-1, 1]) R(g, [s * 0.08, 0.02, -0.055], [s * 0.095, 0.17, -0.07], 0.005, M.white); for (let i = 0; i < 4; i++) B(g, 0.006, 0.002, 0.006, -0.05 + i * 0.02, 0.03, 0.05, flat(0x63e06c), { cast: false }); }
export function remote(x, y, z, ry = 0) { const g = G(x, y, z, ry); B(g, 0.045, 0.014, 0.17, 0, 0, 0, M.black, { r: 0.006 }); C(g, 0.012, 0.003, 0, 0.014, 0.05, paint(0x3a3c41, 0.5), { seg: 12, cast: false }); for (let i = 0; i < 6; i++) B(g, 0.008, 0.002, 0.008, -0.01 + (i % 2) * 0.02, 0.014, -0.02 - Math.floor(i / 2) * 0.02, paint(0x50535a, 0.5), { cast: false }); }
export function tablet(x, y, z, ry = 0, tex = TX.pixels) { const g = G(x, y, z, ry); B(g, 0.25, 0.008, 0.17, 0, 0, 0, M.black, { r: 0.004 }); PL(g, 0.23, 0.15, 0, 0.0085, 0, lit(tex), { rot: [-PI / 2, 0, 0] }); }

// ================================================================ children's room
export function teddy(x, y, z, ry = 0, color = 0x9a6a3c) {
  const g = G(x, y, z, ry), m = std({ color, roughness: 1 }), light = std({ color: 0xd9b88a, roughness: 1 });
  S(g, 0.075, 0, 0.085, 0, m, { s: [1, 1.1, 0.9] }); S(g, 0.058, 0, 0.215, 0.005, m); S(g, 0.024, 0, 0.2, 0.052, light, { s: [1, 0.8, 1] }); S(g, 0.007, 0, 0.207, 0.074, M.black, { seg: 6 });
  for (const s of [-1, 1]) { S(g, 0.022, s * 0.045, 0.262, 0, m); S(g, 0.006, s * 0.022, 0.232, 0.052, M.black, { seg: 6 }); S(g, 0.03, s * 0.085, 0.12, 0.02, m, { s: [0.9, 1.5, 0.9], rot: [0, 0, s * 0.7] }); S(g, 0.034, s * 0.05, 0.03, 0.07, m, { s: [0.9, 0.9, 1.5] }); }
  S(g, 0.04, 0, 0.085, 0.045, light, { s: [1, 1.1, 0.6] }); return g;
}
export function toyCar(x, y, z, ry, color) { const g = G(x, y, z, ry), m = paint(color, 0.35); B(g, 0.06, 0.03, 0.13, 0, 0.012, 0, m, { r: 0.01 }); B(g, 0.052, 0.026, 0.065, 0, 0.04, -0.008, paint(0x9fc4d8, 0.15), { r: 0.01 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) C(g, 0.015, 0.012, sx * 0.032, 0.003, sz * 0.04, M.rubber, { rot: [0, 0, PI / 2], seg: 10 }); }
const bricks = [];
export function scatterBricks(cx, cz, n, rad, y = 0.014) { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), d = Math.sqrt(rnd()) * rad; bricks.push({ x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, y, ry: rr(0, 3.14), l: pick([2, 2, 4, 4, 6]), c: new THREE.Color(pick([0xd62828, 0x1d70b8, 0xf2c20f, 0x3a9d3a, 0xf47c20, 0xffffff])) }); } }
export function brickTower(x, y, z, n) { for (let i = 0; i < n; i++) bricks.push({ x: x + rr(-0.004, 0.004), z: z + rr(-0.004, 0.004), y: y + 0.011 + i * 0.022, ry: i % 2 ? 0 : PI / 2 * (i % 4 === 0 ? 1 : 0), l: 4, c: new THREE.Color(pick([0xd62828, 0x1d70b8, 0xf2c20f, 0x3a9d3a])) }); }
export function finishBricks() {
  if (!bricks.length) return;
  const mat = std({ roughness: 0.3 }), body = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, bricks.length), studs = [], o = new THREE.Object3D();
  bricks.forEach((b, i) => {
    o.position.set(b.x, b.y, b.z); o.rotation.set(0, b.ry, 0); o.scale.set(0.032, 0.022, 0.016 * b.l); o.updateMatrix(); body.setMatrixAt(i, o.matrix); body.setColorAt(i, b.c);
    for (let k = 0; k < b.l; k++) for (const s of [-1, 1]) { const lz = (k - (b.l - 1) / 2) * 0.016, lx = s * 0.008; studs.push({ x: b.x + lx * Math.cos(b.ry) + lz * Math.sin(b.ry), z: b.z - lx * Math.sin(b.ry) + lz * Math.cos(b.ry), y: b.y + 0.0125, c: b.c }); }
  });
  const sm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.004, 8), mat, studs.length); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
  studs.forEach((s, i) => { o.position.set(s.x, s.y, s.z); o.updateMatrix(); sm.setMatrixAt(i, o.matrix); sm.setColorAt(i, s.c); });
  for (const m of [body, sm]) { m.castShadow = true; m.receiveShadow = true; world.add(m); }
}
export function globe(x, y, z) { C(null, 0.07, 0.015, x, y, z, M.walnut, { seg: 20 }); R(null, [x, y + 0.015, z], [x, y + 0.05, z], 0.008, M.brass); const g = G(x, y + 0.17, z); g.rotation.z = 0.4; TR(g, 0.125, 0.005, 0, 0, 0, M.brass, { rot: [0, 0, PI / 2], arc: PI, seg: 6, n: 20 }); S(g, 0.115, 0, 0, 0, std({ map: TX.globe, roughness: 0.5 }), { seg: 24 }); }
export function pencilCup(x, y, z, mat = M.teal) { L(null, [[0, 0], [0.036, 0], [0.038, 0.095], [0.033, 0.095], [0.031, 0.008], [0, 0.008]], x, y, z, mat, { seg: 16 }); for (let i = 0; i < 7; i++) { const a = i * 0.9; R(null, [x + Math.cos(a) * 0.012, y + 0.01, z + Math.sin(a) * 0.012], [x + Math.cos(a) * 0.03, y + rr(0.15, 0.19), z + Math.sin(a) * 0.03], 0.0035, paint(pick([0xd62828, 0x1d70b8, 0xf2c20f, 0x3a9d3a, 0xf47c20, 0x7b3fa0]), 0.6), { seg: 6, cast: false }); } }
// ant farm: a flat glass nest joined by a tube to a small arena
export function formicarium(x, y, z, ry = 0) {
  const g = G(x, y, z, ry), gm = paint(0x3d8b40, 0.5);
  B(g, 0.38, 0.025, 0.1, 0, 0, 0, gm, { r: 0.006 }); B(g, 0.36, 0.2, 0.05, 0, 0.025, 0, M.clear, { cast: false }); B(g, 0.38, 0.02, 0.07, 0, 0.225, 0, gm, { r: 0.006 });
  const sand = std({ map: TX.ants, roughness: 0.9, side: THREE.DoubleSide }); PL(g, 0.34, 0.17, 0, 0.115, 0.012, sand); PL(g, 0.34, 0.17, 0, 0.115, -0.012, sand, { rot: [0, PI, 0] });
  B(g, 0.16, 0.09, 0.16, 0.32, 0, 0.02, M.clear, { cast: false }); B(g, 0.17, 0.012, 0.17, 0.32, 0.09, 0.02, gm, { r: 0.004 }); B(g, 0.15, 0.012, 0.15, 0.32, 0.002, 0.02, paint(0xd9c08a, 0.95), { cast: false });
  TB(g, [[0.18, 0.18, 0], [0.24, 0.2, 0.01], [0.27, 0.12, 0.02], [0.3, 0.06, 0.02]], 0.008, M.clear, { seg: 6, cast: false }); return g;
}
export function backpack(x, z, ry, color = 0x2f6fb5) { const g = G(x, 0, z, ry), m = paint(color, 0.85); B(g, 0.3, 0.4, 0.16, 0, 0, 0, m, { r: 0.07, rs: 3 }); B(g, 0.22, 0.17, 0.06, 0, 0.04, 0.09, paint(0x24528a, 0.85), { r: 0.025 }); TR(g, 0.04, 0.008, 0, 0.4, 0, M.black, { rot: [0, 0, 0], arc: PI, seg: 6, n: 10 }); for (const s of [-1, 1]) TB(g, [[s * 0.08, 0.36, -0.08], [s * 0.1, 0.22, -0.12], [s * 0.1, 0.06, -0.085]], 0.012, M.black, { seg: 6 }); }
export function ballToy(x, z, r = 0.1, color = 0xd62828) { S(null, r, x, r, z, paint(color, 0.35), { seg: 20 }); TR(null, r * 0.995, r * 0.06, x, r, z, paint(0xffffff, 0.35), { seg: 6, n: 24 }); }

// ================================================================ hall
export function coat(x, y, z, ry, color, len = 0.9) {
  const g = G(x, y, z, ry), m = std({ color, roughness: 0.95 });
  L(g, [[0, -len], [0.2, -len], [0.22, -len * 0.7], [0.21, -0.2], [0.17, -0.07], [0.06, -0.01], [0, 0]], 0, 0, 0.07, m, { s: [1, 1, 0.32], seg: 18 });
  for (const s of [-1, 1]) R(g, [s * 0.18, -0.09, 0.07], [s * 0.245, -len * 0.72, 0.075], 0.05, m, { rt: 0.058, seg: 10 });
  B(g, 0.012, len * 0.82, 0.005, 0, -len * 0.92, 0.136, paint(0x2a2a2a, 0.6), { cast: false }); return g;
}
export function hookRail(f, x, y, z, w, n = 4, mat = M.walnut) { const g = G(x, y, z, FACE[f]); B(g, w, 0.09, 0.018, 0, -0.045, 0.009, mat, { r: 0.004 }); for (let i = 0; i < n; i++) { const px = -w / 2 + (i + 0.5) * w / n; R(g, [px, 0, 0.018], [px, 0.012, 0.075], 0.006, M.steel); S(g, 0.011, px, 0.014, 0.078, M.steel, { seg: 8 }); } return g; }
export function shoe(g, x, y, z, ry, mat, sole = M.white) {
  const s = G(x, y, z, ry, g || world); B(s, 0.095, 0.022, 0.27, 0, 0, 0, sole, { r: 0.01 }); B(s, 0.085, 0.085, 0.14, 0, 0.02, -0.06, mat, { r: 0.035, rs: 3 }); S(s, 0.044, 0, 0.05, 0.055, mat, { s: [1, 0.72, 1.75], seg: 12 });
  for (let i = 0; i < 3; i++) B(s, 0.04, 0.004, 0.008, 0, 0.078 - i * 0.008, 0.015 + i * 0.022, M.white, { rot: [-0.5, 0, 0], cast: false }); return s;
}
export function shoePair(x, y, z, ry, mat, sole) { const g = G(x, y, z, ry); shoe(g, -0.06, 0, 0, rr(-0.08, 0.08), mat, sole); shoe(g, 0.06, 0, rr(-0.02, 0.02), rr(-0.08, 0.08), mat, sole); }
export function umbrellaStand(x, z) {
  L(null, [[0, 0], [0.1, 0], [0.11, 0.45], [0.1, 0.45], [0.09, 0.012], [0, 0.012]], x, 0, z, M.darkMetal, { seg: 20 });
  [[0.03, 0.02, 0x24344d], [-0.03, -0.02, 0xc8402f]].forEach(([dx, dz, c]) => { R(null, [x + dx, 0.03, z + dz], [x + dx * 1.6, 0.75, z + dz * 1.6], 0.012, paint(c, 0.8), { rt: 0.03, seg: 10 }); TB(null, [[x + dx * 1.6, 0.75, z + dz * 1.6], [x + dx * 1.7, 0.9, z + dz * 1.7], [x + dx * 1.7 + 0.03, 0.93, z + dz * 1.7], [x + dx * 1.7 + 0.05, 0.88, z + dz * 1.7]], 0.008, M.walnut, { seg: 6 }); });
  contact(x - 0.1, z - 0.1, x + 0.1, z + 0.1, 0.08); collide(x - 0.1, z - 0.1, x + 0.1, z + 0.1);
}
export function intercom(f, x, y, z) { const g = G(x, y, z, FACE[f]); B(g, 0.1, 0.24, 0.03, 0, -0.12, 0.015, M.white, { r: 0.012 }); B(g, 0.046, 0.21, 0.035, -0.022, -0.105, 0.045, paint(0xe6e4de, 0.4), { r: 0.016 }); for (let i = 0; i < 3; i++) C(g, 0.007, 0.004, 0.03, -0.06 + i * 0.03, 0.031, paint(0x9a9da1, 0.4), { rot: [PI / 2, 0, 0], seg: 8, cast: false }); TB(g, [[-0.022, -0.1, 0.05], [-0.03, -0.2, 0.06], [0, -0.26, 0.05], [0.02, -0.14, 0.03]], 0.004, M.white, { seg: 5, cast: false }); }
export function shirtOnHanger(f, x, y, z, color = 0x9db7d6) {
  const g = G(x, y, z, FACE[f]); TR(g, 0.02, 0.003, 0, 0.02, 0.03, M.steel, { rot: [0, 0, 0], arc: PI * 1.5, seg: 5, n: 12 });
  R(g, [0, 0, 0.03], [-0.21, -0.07, 0.03], 0.005, M.lightOak); R(g, [0, 0, 0.03], [0.21, -0.07, 0.03], 0.005, M.lightOak);
  const sh = new THREE.Shape(); [[-0.06, -0.01], [-0.22, -0.07], [-0.32, -0.42], [-0.25, -0.45], [-0.19, -0.22], [-0.19, -0.74], [0.19, -0.74], [0.19, -0.22], [0.25, -0.45], [0.32, -0.42], [0.22, -0.07], [0.06, -0.01], [0, -0.08]].forEach((p, i) => (i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false }), std({ color, roughness: 0.95 })); m.position.set(0, 0, 0.014); m.castShadow = true; m.receiveShadow = true; g.add(m);
  for (let i = 0; i < 5; i++) C(g, 0.005, 0.002, 0, -0.17 - i * 0.12, 0.05, M.white, { rot: [PI / 2, 0, 0], seg: 8, cast: false });
}
export function tallVase(x, z) {
  L(null, [[0, 0], [0.055, 0], [0.07, 0.2], [0.04, 0.55], [0.03, 0.78], [0.045, 0.82], [0.036, 0.82], [0.022, 0.76], [0, 0.74]], x, 0, z, M.darkMetal, { seg: 20 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7, d = rr(0.05, 0.2), tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d, ty = rr(1.15, 1.5); R(null, [x, 0.78, z], [tx, ty, tz], 0.003, M.stem, { seg: 4, cast: false }); for (let k = 0; k < 4; k++) S(null, rr(0.012, 0.02), tx + rr(-0.03, 0.03), ty - k * 0.05, tz + rr(-0.03, 0.03), paint(pick([0xe7b8b0, 0xd98f8a, 0xf2ddd0]), 0.9), { seg: 6 }); }
  contact(x - 0.07, z - 0.07, x + 0.07, z + 0.07, 0.07); collide(x - 0.07, z - 0.07, x + 0.07, z + 0.07);
}

// ================================================================ bathroom
// toilet with its back against a wall at local z = 0
export function toilet(x, z, ry) {
  const g = G(x, 0, z, ry);
  B(g, 0.38, 0.4, 0.17, 0, 0.4, 0.09, M.ceramic, { r: 0.03, rs: 3 }); B(g, 0.39, 0.03, 0.18, 0, 0.79, 0.09, M.ceramic, { r: 0.012 }); C(g, 0.022, 0.006, 0, 0.82, 0.09, M.chrome, { seg: 14 });
  L(g, [[0, 0], [0.13, 0], [0.14, 0.04], [0.125, 0.2], [0.18, 0.34], [0.195, 0.4], [0.165, 0.4], [0.135, 0.3], [0.06, 0.2], [0, 0.19]], 0, 0, 0.36, M.ceramic, { s: [1, 1, 1.28], seg: 26 });
  B(g, 0.24, 0.36, 0.14, 0, 0.02, 0.17, M.ceramic, { r: 0.04 });
  TR(g, 0.16, 0.024, 0, 0.412, 0.36, M.white, { s: [1, 1.28, 0.45], seg: 8, n: 26 });
  C(g, 0.185, 0.016, 0, 0.6, 0.185, M.white, { rot: [PI / 2 - 0.1, 0, 0], s: [1, 1, 1.22], seg: 26 });
  const p = g.localToWorld(new THREE.Vector3(0, 0, 0.3)), ex = 0.22 * Math.abs(Math.cos(ry)) + 0.3 * Math.abs(Math.sin(ry)), ez = 0.3 * Math.abs(Math.cos(ry)) + 0.22 * Math.abs(Math.sin(ry));
  contact(p.x - ex, p.z - ez, p.x + ex, p.z + ez, 0.1); collide(p.x - ex, p.z - ez, p.x + ex, p.z + ez); return g;
}
export function toiletPaper(f, x, y, z) { const g = G(x, y, z, FACE[f]); B(g, 0.03, 0.03, 0.06, -0.07, -0.015, 0.03, M.chrome, { cast: false }); R(g, [-0.07, 0, 0.055], [0.06, 0, 0.055], 0.006, M.chrome); C(g, 0.052, 0.1, 0, -0.05, 0.055, M.paper, { rot: [0, 0, PI / 2], seg: 18 }); PL(g, 0.1, 0.09, 0, -0.095, 0.105, std({ color: 0xf4f1e8, roughness: 0.9, side: THREE.DoubleSide })); }
export function toiletBrush(x, z) { L(null, [[0, 0], [0.05, 0], [0.045, 0.14], [0.04, 0.14], [0.04, 0.01], [0, 0.01]], x, 0, z, M.white, { seg: 16 }); R(null, [x, 0.02, z], [x, 0.42, z], 0.008, M.chrome); }
export function towelStack(x, y, z, colors, ry = 0) { const g = G(x, y, z, ry); colors.forEach((c, i) => B(g, 0.3, 0.05, 0.2, rr(-0.008, 0.008), i * 0.05, 0, std({ color: c, roughness: 1 }), { r: 0.022, rs: 3 })); }
// towel hanging over a rail at (x, y, z); f = direction it faces
export function hangingTowel(f, x, y, z, w, len, color) { const g = G(x, y, z, FACE[f]), m = std({ color, roughness: 1 }); B(g, w, len, 0.014, 0, -len, 0.022, m, { r: 0.006 }); B(g, w, len * 0.55, 0.014, 0, -len * 0.55, -0.014, m, { r: 0.006 }); C(g, 0.02, w, 0, -w / 2 + 0.002, 0.004, m, { rot: [0, 0, PI / 2], seg: 10 }); }
export function ladderRail(f, x, y, z, w = 0.5, h = 1.1) { const g = G(x, y, z, FACE[f]); for (const s of [-1, 1]) R(g, [s * w / 2, 0, 0.06], [s * w / 2, h, 0.06], 0.014, M.chrome); for (let i = 0; i < 9; i++) R(g, [-w / 2, 0.06 + i * (h - 0.12) / 8, 0.06], [w / 2, 0.06 + i * (h - 0.12) / 8, 0.06], 0.009, M.chrome, { seg: 6 }); for (const s of [-1, 1]) for (const yy of [0.1, h - 0.1]) R(g, [s * w / 2, yy, 0], [s * w / 2, yy, 0.06], 0.008, M.chrome); return g; }
export function toothbrushCup(x, y, z) { L(null, [[0, 0], [0.03, 0], [0.034, 0.095], [0.03, 0.095], [0.028, 0.008], [0, 0.008]], x, y, z, M.ceramic, { seg: 14 }); [[0.012, 0x2f6fb5], [-0.012, 0xe08aa5]].forEach(([d, c]) => { R(null, [x + d, y + 0.01, z], [x + d * 2.4, y + 0.19, z + d], 0.004, paint(c, 0.4), { seg: 6 }); B(null, 0.01, 0.025, 0.008, x + d * 2.5, y + 0.185, z + d, M.white, { cast: false }); }); }
export function duck(x, y, z, ry = 0) { const g = G(x, y, z, ry), m = paint(0xf6c915, 0.35); S(g, 0.04, 0, 0.032, 0, m, { s: [1, 0.8, 1.3] }); S(g, 0.027, 0, 0.075, 0.03, m); S(g, 0.012, 0, 0.07, 0.058, M.orange, { s: [1.2, 0.5, 1.3], seg: 8 }); S(g, 0.02, 0, 0.045, -0.05, m, { s: [0.8, 0.7, 1], seg: 8 }); for (const s of [-1, 1]) S(g, 0.004, s * 0.012, 0.083, 0.05, M.black, { seg: 6 }); }
export function laundryBasket(x, z, r = 0.2, h = 0.5) {
  const m = L(null, [[0, 0], [r * 0.85, 0], [r, h], [r * 0.94, h], [r * 0.8, 0.02], [0, 0.02]], x, 0, z, M.wicker, { seg: 24 }); S(null, r * 0.8, x, h * 0.78, z, M.linen, { s: [1, 0.45, 1], seg: 12 }); S(null, r * 0.5, x + 0.04, h * 0.9, z - 0.03, M.navy, { s: [1, 0.4, 1.2], seg: 10 });
  contact(x - r, z - r, x + r, z + r, 0.1); collide(x - r, z - r, x + r, z + r); return m;
}
export function showerSet(f, x, y, z) {
  const g = G(x, y, z, FACE[f]); R(g, [0.12, 0.25, 0.035], [0.12, 0.95, 0.035], 0.009, M.chrome); for (const yy of [0.25, 0.95]) R(g, [0.12, yy, 0], [0.12, yy, 0.035], 0.008, M.chrome);
  B(g, 0.2, 0.05, 0.06, 0, 0, 0.03, M.chrome, { r: 0.02 }); R(g, [0, 0.01, 0.05], [0, -0.01, 0.15], 0.012, M.chrome); for (const s of [-1, 1]) C(g, 0.022, 0.03, s * 0.1, 0.01, 0.03, M.chrome, { rot: [0, 0, PI / 2], seg: 12 });
  R(g, [0.12, 0.8, 0.035], [0.12, 0.9, 0.11], 0.01, M.chrome); C(g, 0.055, 0.016, 0.12, 0.9, 0.12, M.chrome, { rot: [1.0, 0, 0], seg: 18 });
  TB(g, [[0.06, 0, 0.06], [0.22, -0.1, 0.07], [0.26, 0.4, 0.06], [0.14, 0.78, 0.05]], 0.007, M.chrome, { n: 30, seg: 6 }); return g;
}
export function washer(x, z, ry) {
  const g = G(x, 0, z, ry); B(g, 0.6, 0.85, 0.58, 0, 0, 0, M.white, { r: 0.02 }); B(g, 0.6, 0.11, 0.004, 0, 0.72, 0.291, paint(0xe2e2df, 0.35), { cast: false });
  TR(g, 0.2, 0.028, 0, 0.42, 0.292, M.chrome, { rot: [0, 0, 0], seg: 10, n: 30 }); S(g, 0.185, 0, 0.42, 0.26, std({ color: 0x1a1d22, roughness: 0.05, metalness: 0.5 }), { s: [1, 1, 0.35], seg: 22 });
  C(g, 0.035, 0.02, 0.06, 0.775, 0.3, M.chrome, { rot: [PI / 2, 0, 0], seg: 18 }); B(g, 0.1, 0.045, 0.004, 0.2, 0.752, 0.293, flat(0x10261c), { cast: false }); B(g, 0.06, 0.02, 0.002, 0.2, 0.765, 0.2955, flat(0x7dffb0), { cast: false });
  B(g, 0.17, 0.07, 0.006, -0.19, 0.74, 0.292, paint(0xf7f7f5, 0.3), { r: 0.004, cast: false }); B(g, 0.56, 0.06, 0.004, 0, 0.02, 0.291, paint(0xe2e2df, 0.35), { cast: false }); return g;
}

// ================================================================ balcony
export function bistroSet(x, z, mat = paint(0x2f6f73, 0.5)) {
  C(null, 0.3, 0.018, x, 0.7, z, mat, { seg: 28 }); C(null, 0.02, 0.7, x, 0, z, mat, { seg: 10 }); C(null, 0.2, 0.015, x, 0, z, mat, { seg: 20 }); collide(x - 0.26, z - 0.26, x + 0.26, z + 0.26);
  for (const [dz, ry] of [[-0.62, 0], [0.62, PI]]) {
    const g = G(x, 0, z + dz, ry); for (let i = 0; i < 5; i++) B(g, 0.36, 0.014, 0.05, 0, 0.44, -0.14 + i * 0.07, mat, { r: 0.004 }); for (let i = 0; i < 3; i++) B(g, 0.36, 0.05, 0.014, 0, 0.62 + i * 0.075, -0.19, mat, { r: 0.004 });
    for (const s of [-1, 1]) { R(g, [s * 0.17, 0, 0.16], [s * 0.17, 0.44, -0.16], 0.01, mat); R(g, [s * 0.17, 0, -0.16], [s * 0.17, 0.44, 0.16], 0.01, mat); R(g, [s * 0.17, 0.44, -0.18], [s * 0.17, 0.85, -0.2], 0.01, mat); }
    collide(x - 0.2, z + dz - 0.2, x + 0.2, z + dz + 0.2);
  }
}
export function planterBox(x, y, z, w, alongX, colors) {
  B(null, alongX ? w : 0.18, 0.16, alongX ? 0.18 : w, x, y, z, paint(0x4a4d51, 0.7), { r: 0.012 }); B(null, alongX ? w - 0.03 : 0.15, 0.01, alongX ? 0.15 : w - 0.03, x, y + 0.15, z, M.soil, { cast: false });
  for (let i = 0; i < Math.round(w * 6); i++) { const t = (i + 0.5) / Math.round(w * 6) - 0.5; flowers(x + (alongX ? t * w * 0.9 : 0), y + 0.15, z + (alongX ? 0 : t * w * 0.9), 3, rr(0.14, 0.24), colors, 0.07); }
}
export function dryingRack(x, z, ry) {
  const g = G(x, 0, z, ry), m = paint(0xe9e9e6, 0.4);
  for (const s of [-1, 1]) { R(g, [s * 0.27, 0, -0.3], [s * 0.27, 0.95, 0.25], 0.009, m); R(g, [s * 0.27, 0, 0.3], [s * 0.27, 0.95, -0.25], 0.009, m); R(g, [s * 0.27, 0.93, -0.55], [s * 0.27, 0.93, 0.55], 0.008, m); }
  for (let i = 0; i < 9; i++) R(g, [-0.27, 0.93, -0.52 + i * 0.13], [0.27, 0.93, -0.52 + i * 0.13], 0.004, m, { seg: 5 });
  [[-0.39, 0xd9d2c4, 0.4], [-0.13, 0x2f6fb5, 0.3], [0.13, 0xc8402f, 0.26], [0.39, 0xf1efe9, 0.45]].forEach(([dz, c, len]) => { const cm = std({ color: c, roughness: 1 }); B(g, 0.4, len, 0.012, rr(-0.04, 0.04), 0.93 - len, dz + 0.012, cm, { r: 0.005 }); B(g, 0.4, len * 0.7, 0.012, 0, 0.93 - len * 0.7, dz - 0.012, cm, { r: 0.005 }); });
  const p = g.localToWorld(new THREE.Vector3(0, 0, 0)); collide(p.x - 0.4, p.z - 0.4, p.x + 0.4, p.z + 0.4);
}
