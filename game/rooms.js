// Furniture and all the small things, room by room. Positions follow the approved plan of the flat.
import { THREE, H, T, P, XW, XE, YN, YS, YD, E, M, TX, world, collide, contact, box, solid, quad, G, B, C, S, L, R, TB, DK, PL, TR, std, paint, flat, lit, glowMat, makeTex, rr, rnd, pick, ceilingLamp, FACE, art } from './kit.js';
import * as pr from './props.js';
import { SINK } from './coffee.js';

const PI = Math.PI;
const seamMat = paint(0x121214, 0.6);
// box standing proud of the plane c (which faces f) by `depth`
function wb(f, a0, a1, y0, y1, c, depth, mat, o) { return f === 's' ? box(a0, y0, c, a1, y1, c + depth, mat, o) : f === 'n' ? box(a0, y0, c - depth, a1, y1, c, mat, o) : f === 'e' ? box(c, y0, a0, c + depth, y1, a1, mat, o) : box(c - depth, y0, a0, c, y1, a1, mat, o); }
const pt = (f, a, y, c, off) => (f === 's' ? [a, y, c + off] : f === 'n' ? [a, y, c - off] : f === 'e' ? [c + off, y, a] : [c - off, y, a]);
const seamV = (f, a, y0, y1, c) => wb(f, a - 0.0025, a + 0.0025, y0, y1, c, 0.0015, seamMat, { cast: false });
const seamH = (f, a0, a1, y, c) => wb(f, a0, a1, y - 0.0025, y + 0.0025, c, 0.0015, seamMat, { cast: false });
function barV(f, a, y0, y1, c, mat = M.steel) { R(null, pt(f, a, y0, c, 0.028), pt(f, a, y1, c, 0.028), 0.006, mat, { seg: 8 }); for (const y of [y0 + 0.03, y1 - 0.03]) R(null, pt(f, a, y, c, 0), pt(f, a, y, c, 0.028), 0.004, mat, { seg: 6, cast: false }); }
function barH(f, a0, a1, y, c, mat = M.steel) { R(null, pt(f, a0, y, c, 0.028), pt(f, a1, y, c, 0.028), 0.006, mat, { seg: 8 }); for (const a of [a0 + 0.03, a1 - 0.03]) R(null, pt(f, a, y, c, 0), pt(f, a, y, c, 0.028), 0.004, mat, { seg: 6, cast: false }); }
const knob = (f, a, y, c, mat = M.steel) => { const p = pt(f, a, y, c, 0.012); S(null, 0.013, p[0], p[1], p[2], mat, { seg: 10 }); };
// the same veneer with the grain turned along the long side of a table top
function turned(m) { const t = m.map.clone(); t.center.set(0.5, 0.5); t.rotation = PI / 2; t.needsUpdate = true; return std({ map: t, roughness: m.roughness }); }
const walnutH = turned(M.walnut), oakH = turned(M.oak), lightOakH = turned(M.lightOak);
function tableLegs(x0, z0, x1, z1, h, mat, lw = 0.06, ins = 0.05) { for (const [x, z] of [[x0 + ins, z0 + ins], [x1 - ins - lw, z0 + ins], [x0 + ins, z1 - ins - lw], [x1 - ins - lw, z1 - ins - lw]]) box(x, 0, z, x + lw, h, z + lw, mat); }

function kitchen() {
  const zs = -0.7, top = 0.9, xw = XW + 0.58;
  // base units with a recessed plinth, oak worktop
  const K = SINK;                                                                                                                 // the sink is a real hole in the worktop
  box(XW, 0.1, YN, xw, 0.86, K.z0, M.anth); box(XW, 0.1, K.z1, xw, 0.86, -P, M.anth); box(XW, 0.1, K.z0, xw - 0.02, 0.64, K.z1, M.anth); box(xw - 0.02, 0.1, K.z0, xw, 0.86, K.z1, M.anth);
  box(XW, 0, YN, xw - 0.05, 0.1, -P, M.black, { cast: false }); collide(XW, YN, xw + 0.02, -P);
  box(XW, 0.86, YN, xw + 0.03, top, K.z0, oakH); box(XW, 0.86, K.z1, xw + 0.03, top, -P, oakH); box(XW, 0.86, K.z0, K.x0, top, K.z1, oakH); box(K.x1, 0.86, K.z0, xw + 0.03, top, K.z1, oakH);
  box(xw, 0.1, zs, -1.75, 0.86, -P, M.anth); box(xw, 0, zs + 0.05, -1.75, 0.1, -P, M.black, { cast: false }); box(xw + 0.03, 0.86, zs - 0.03, -1.75, top, -P, M.oak); collide(xw, zs - 0.02, -1.75, -P);
  box(xw, 0.1, YN, -2.2, 0.86, YN + 0.58, M.anth); box(xw, 0, YN, -2.2, 0.1, YN + 0.53, M.black, { cast: false }); box(xw + 0.03, 0.86, YN, -2.2, top, YN + 0.61, M.oak); collide(xw, YN, -2.2, YN + 0.6);
  contact(XW, YN, xw, -P, 0.14); contact(xw, zs, -0.55, -P, 0.14);
  // fronts: west run (faces east), from the south corner to the north corner
  const fw = xw; for (const z of [-1.32, -1.72, -2.12, -2.72]) seamV('e', z, 0.11, 0.85, fw);
  barV('e', -1.38, 0.5, 0.76, fw); barV('e', -1.66, 0.5, 0.76, fw); barV('e', -2.06, 0.5, 0.76, fw);
  wb('e', -2.7, -2.14, 0.76, 0.85, fw, 0.004, M.steel, { cast: false }); barH('e', -2.64, -2.2, 0.7, fw);                    // dishwasher
  for (const y of [0.36, 0.62]) seamH('e', -3.3, -2.72, y, fw); for (const y of [0.24, 0.5, 0.75]) barH('e', -3.16, -2.86, y, fw);   // drawers
  // south run (faces north): hob drawers, door
  for (const x of [-2.3]) seamV('n', x, 0.11, 0.85, zs); for (const y of [0.36, 0.62]) seamH('n', xw, -2.3, y, zs); for (const y of [0.24, 0.5, 0.75]) barH('n', -2.9, -2.5, y, zs); barV('n', -2.24, 0.5, 0.76, zs);
  // north run (faces south)
  seamV('s', -2.65, 0.11, 0.85, YN + 0.58); barV('s', -2.71, 0.5, 0.76, YN + 0.58); barV('s', -2.59, 0.5, 0.76, YN + 0.58);
  // splashback, wall units with a light strip underneath
  wb('e', YN, -P, top, 1.42, XW, 0.012, M.anth, { cast: false }); wb('n', XW, -1.75, top, 1.42, -P, 0.012, M.anth, { cast: false }); wb('s', XW, -2.2, top, 1.42, YN, 0.012, M.anth, { cast: false });
  box(XW, 1.42, YN + 0.04, XW + 0.34, 2.2, -P, M.oak); box(XW + 0.34, 1.42, -P - 0.34, -1.75, 2.2, -P, M.oak);
  for (let z = YN + 0.64; z < -0.5; z += 0.6) { seamV('e', z, 1.43, 2.19, XW + 0.34); barV('e', z + 0.06, 1.47, 1.68, XW + 0.34); }
  for (let x = XW + 0.94; x < -1.8; x += 0.6) { seamV('n', x, 1.43, 2.19, -P - 0.34); barV('n', x + 0.06, 1.47, 1.68, -P - 0.34); }
  const led = glowMat(0xfff0cf, 0xf2efe6, 2.2); box(XW + 0.05, 1.412, YN + 0.3, XW + 0.3, 1.42, -0.5, led, { cast: false }); box(XW + 0.5, 1.412, -P - 0.3, -1.8, 1.42, -P - 0.05, led, { cast: false });
  box(-3.0, 1.37, -0.52, -2.4, 1.42, -0.14, M.steel);                                                                              // extractor
  pr.socket('e', XW + 0.013, 1.18, -2.45, 2); pr.socket('n', -1.98, 1.18, -P - 0.013, 2); pr.socket('s', -2.9, 1.18, YN + 0.013, 2);
  // hob, sink and tap
  box(-3.0, top, -0.62, -2.4, top + 0.006, -0.2, M.blackGloss, { cast: false });
  for (const [x, z, r] of [[-2.85, -0.5, 0.075], [-2.55, -0.5, 0.095], [-2.85, -0.3, 0.095], [-2.55, -0.3, 0.075]]) DK(null, r, x, top + 0.0075, z, paint(0x55585e, 0.4), { inner: r - 0.006, seg: 32 });
  pr.pot(-2.55, top + 0.007, -0.5, 0.1, 0.1); pr.pan(-2.85, top + 0.007, -0.3, 2.4);
  pr.pumpBottle(XW + 0.07, top, -1.42, 0x3fa46a, 0.17); B(null, 0.09, 0.03, 0.06, XW + 0.08, top, -2.06, paint(0xf2c84b, 0.95), { r: 0.008 });
  // things on the worktop
  pr.paperTowel(XW + 0.2, top, -3.55); pr.kettle(XW + 0.3, top, -2.95, 2.2); pr.utensilJar(XW + 0.14, top, -2.62); pr.bottle(XW + 0.12, top, -2.36, 'oil', 0.3); pr.bottle(XW + 0.13, top, -2.24, 'vinegar', 0.24, 0.028);
  pr.cuttingBoard('e', XW + 0.014, top, -1.05); pr.toaster(XW + 0.3, top, -0.42, PI / 2); pr.jars(XW + 0.12, top, -0.9, 3, 0, 0.06);
  pr.knifeBlock(-2.1, top, -0.26, PI); pr.fruitBowl(-2.0, top, -0.5); pr.jars(-2.3, top, -0.19, 4, 0.06, 0); pr.bottle(-1.86, top, -0.2, 'wine', 0.31);
  // tall units: oven tower and fridge
  solid(-1.75, zs, -1.15, -P, 2.2, M.anth); solid(-1.15, zs, -0.55, -P, 2.2, M.anth); seamV('n', -1.15, 0.02, 2.19, zs);
  for (const y of [0.5, 1.12, 1.52]) seamH('n', -1.75, -1.15, y, zs);
  wb('n', -1.73, -1.17, 0.52, 1.1, zs, 0.012, M.blackGloss, { cast: false }); wb('n', -1.71, -1.19, 0.56, 0.98, zs - 0.012, 0.002, M.screen, { cast: false }); barH('n', -1.69, -1.21, 1.03, zs - 0.012);
  for (const x of [-1.66, -1.24]) { const p = pt('n', x, 1.075, zs, 0.018); C(null, 0.014, 0.014, p[0], p[1] - 0.007, p[2], M.steel, { rot: [PI / 2, 0, 0], seg: 12 }); }
  wb('n', -1.52, -1.38, 1.062, 1.09, zs, 0.014, flat(0x0d2a1c), { cast: false });
  wb('n', -1.73, -1.17, 1.14, 1.5, zs, 0.012, M.blackGloss, { cast: false }); wb('n', -1.71, -1.34, 1.18, 1.46, zs - 0.012, 0.002, M.screen, { cast: false }); barV('n', -1.29, 1.2, 1.44, zs - 0.012);
  barH('n', -1.65, -1.25, 0.42, zs); barV('n', -1.22, 1.6, 1.95, zs);
  seamH('n', -1.15, -0.55, 0.78, zs); barV('n', -1.09, 0.85, 1.35, zs); barV('n', -1.09, 0.35, 0.7, zs);
  B(null, 0.16, 0.34, 0.012, -1.6, 0.66, zs - 0.045, std({ color: 0xc9b44a, roughness: 1 }), { r: 0.005 });                              // tea towel on the oven handle
  // chest freezer under the window, with things parked on it
  box(-2.1, 0.02, YN + 0.05, -0.6, 0.79, YN + 0.72, M.whiteGloss, { round: 0.03 }); box(-2.11, 0.79, YN + 0.04, -0.59, 0.86, YN + 0.74, M.whiteGloss, { round: 0.025 }); box(-2.08, 0, YN + 0.08, -0.62, 0.03, YN + 0.7, M.black, { cast: false });
  box(-1.5, 0.8, YN + 0.745, -1.2, 0.83, YN + 0.76, paint(0xd0d0cc, 0.4), { cast: false }); contact(-2.1, YN + 0.05, -0.6, YN + 0.72, 0.16); collide(-2.1, YN, -0.6, YN + 0.74);
  pr.basket(-1.0, 0.86, YN + 0.36, 0.3, 0.14, 0.22, 0.15); pr.bottle(-1.9, 0.86, YN + 0.3, 'water', 0.3, 0.04); pr.bookStack(-1.5, 0.86, YN + 0.4, 2, 0.4); pr.plantSmall(-0.78, 0.86, YN + 0.22, 0.2);
  pr.pedalBin(-0.28, YN + 0.36);
  pr.pendantDome(-2.35, -2.3, 0.3, 0.72); pr.pendantDome(-1.1, -2.3, 0.21, 0.72);
  pr.rug(XW + 0.72, -2.5, XW + 1.3, -1.0, std({ color: 0x6f7780, roughness: 1 }));
  pr.clock('w', 1.05, 1.95, -1.15, 0.16); pr.picture('w', 1.05, 1.5, -1.85, 0.3, 0.38, 'calendar', M.white);
}

function dining() {
  // table with chairs
  box(3.95, 0.705, -3.35, 5.95, 0.75, -2.35, walnutH, { round: 0.008 }); box(4.03, 0.62, -3.27, 5.87, 0.705, -2.43, M.walnut); tableLegs(3.95, -3.35, 5.95, -2.35, 0.705, M.walnut, 0.08, 0.04);
  contact(3.95, -3.35, 5.95, -2.35, 0.14); collide(3.95, -3.35, 5.95, -2.35);
  pr.diningChair(4.45, -3.6, 0.06); pr.diningChair(5.45, -3.62, -0.05); pr.diningChair(4.45, -2.1, PI + 0.04); pr.diningChair(5.5, -2.06, PI - 0.12);
  B(null, 1.5, 0.003, 0.34, 4.95, 0.75, -2.85, M.linen, { cast: false }); pr.vase(4.95, 0.753, -2.85, 0.24); pr.flowers(4.95, 0.96, -2.85, 9, 0.32, [0xe9b44c, 0xd95d39, 0xf0e2c0], 0.14);
  for (const [x, z] of [[4.45, -3.1], [5.45, -2.6]]) { B(null, 0.4, 0.003, 0.3, x, 0.75, z, std({ color: 0x55606a, roughness: 1 }), { cast: false }); pr.plate(x, 0.753, z); pr.glass(x + 0.24, 0.75, z - 0.08); }
  pr.bottle(5.55, 0.75, -3.05, M.steel, 0.27, 0.036);
  pr.arcLamp(6.34, -2.28, 5.0, -2.85, 4.6);
  // work desk along the south wall
  box(2.45, 0.71, -2.05, 4.05, 0.74, -1.42, M.black, { round: 0.004 }); for (const x of [2.52, 3.94]) { box(x, 0, -2.0, x + 0.04, 0.71, -1.96, M.darkMetal); box(x, 0, -1.5, x + 0.04, 0.71, -1.46, M.darkMetal); box(x, 0.66, -2.0, x + 0.04, 0.71, -1.46, M.darkMetal); }
  contact(2.45, -2.05, 4.05, -1.42, 0.12); collide(2.45, -2.05, 4.05, -1.42);
  pr.laptop(3.25, 0.74, -1.74, PI); pr.deskLamp(2.66, 0.74, -1.56, -0.5); pr.mug(null, 3.62, 0.74, -1.62, paint(0xc8553d, 0.3), 2); pr.bookStack(3.82, 0.74, -1.62, 3, 0.3); B(null, 0.21, 0.004, 0.3, 2.95, 0.74, -1.75, M.paper, { rot: [0, 0.2, 0], cast: false });
  pr.diningChair(3.25, -2.42, 0.1);
  pr.picture('n', 2.95, 1.55, YD, 0.36, 0.46, 'leaf'); pr.picture('n', 3.5, 1.55, YD, 0.36, 0.46, 'abstract'); pr.socket('n', 3.9, 0.3, YD, 2);
  // side table in the corner
  box(5.7, 0.68, -2.05, XE - 0.02, 0.72, -1.42, oakH); tableLegs(5.7, -2.05, XE - 0.02, -1.42, 0.68, M.oak, 0.05, 0.03); contact(5.7, -2.05, XE, -1.42, 0.1); collide(5.7, -2.05, XE, -1.42);
  pr.bookStack(6.2, 0.72, -1.7, 4, 0.2); pr.plantSmall(5.95, 0.72, -1.68, 0.3, M.terracotta);
  // plants and pictures
  pr.plantTree(0.72, YN + 0.36, 1.75); pr.plantLeafy(1.5, YN + 0.4, 1.15); pr.plantTree(6.0, YN + 0.6, 1.95, 0.2, paint(0x44474b, 0.7)); pr.plantPalm(4.85, YD - 0.42, 1.25);
  pr.picture('n', 1.7, 1.55, -2.3, 0.6, 0.75, 'hills'); pr.picture('s', 2.3, 1.6, YN, 0.42, 0.52, 'abstract', M.lightOak);
  ceilingLamp(2.6, -3.15, 4.4, 0.2);
}

function wc() {
  pr.toilet(1.17, -0.72, PI / 2);
  const n = YD + P; B(null, 0.42, 0.13, 0.3, 2.26, 0.74, n + 0.15, M.ceramic, { r: 0.04, rs: 3 }); B(null, 0.32, 0.002, 0.2, 2.26, 0.87, n + 0.16, paint(0xdfe4e6, 0.1), { r: 0.0, cast: false });
  pr.faucet(2.26, 0.87, n + 0.045, 0, M.chrome, 0.13); R(null, [2.26, 0.74, n + 0.1], [2.26, 0.45, n + 0.1], 0.016, M.chrome); R(null, [2.26, 0.45, n + 0.1], [2.26, 0.45, n], 0.016, M.chrome);
  collide(2.05, n, 2.47, n + 0.3); pr.mirror('s', 2.26, 1.42, n + 0.005, 0.36, 0.5, M.white); pr.pumpBottle(2.42, 0.87, n + 0.06, 0xd9a25f, 0.13);
  TR(null, 0.07, 0.006, XE - 3.65 - 0.035, 1.12, -1.02, M.chrome, { rot: [0, PI / 2, 0], seg: 6, n: 20 }); pr.hangingTowel('w', 2.97 - 0.035, 1.05, -1.02, 0.2, 0.3, 0x4f8a8b);
  pr.toiletPaper('n', 1.6, 0.72, -P - 0.005); pr.toiletBrush(1.3, -0.26); pr.pedalBin(1.3, -1.14, 0.085, 0.22);
  pr.shelf('e', 1.175, 1.3, -0.72, 0.42, 0.14); for (const z of [-0.84, -0.73]) C(null, 0.052, 0.1, 1.25, 1.325, z, M.paper, { seg: 16 }); pr.plantSmall(1.25, 1.325, -0.57, 0.14);
  ceilingLamp(2.07, -0.7, 2.4, 0.13, 0.65);
}

function bedroom() {
  const n = YD + P, bx0 = 3.87, bx1 = 5.67, bz1 = n + 2.1;
  // black metal bed
  for (const x of [bx0, bx1]) { R(null, [x, 0, n + 0.035], [x, 1.2, n + 0.035], 0.018, M.black); S(null, 0.026, x, 1.21, n + 0.035, M.black, { seg: 10 }); R(null, [x, 0, bz1], [x, 0.78, bz1], 0.018, M.black); S(null, 0.026, x, 0.79, bz1, M.black, { seg: 10 }); box(x - 0.015, 0.24, n + 0.035, x + 0.015, 0.3, bz1, M.black); }
  for (const [z, ys] of [[n + 0.035, [1.14, 0.42]], [bz1, [0.74, 0.36]]]) { for (const y of ys) R(null, [bx0, y, z], [bx1, y, z], 0.012, M.black); for (let x = bx0 + 0.15; x < bx1 - 0.05; x += 0.15) R(null, [x, ys[1], z], [x, ys[0], z], 0.007, M.black, { seg: 6 }); }
  box(bx0 + 0.03, 0.3, n + 0.07, bx1 - 0.03, 0.52, bz1 - 0.04, M.linen, { round: 0.06 }); contact(bx0, n, bx1, bz1, 0.22); collide(bx0, n, bx1, bz1);
  pr.drape(bx0 - 0.03, n + 0.62, bx1 + 0.03, bz1 + 0.01, 0.545, M.bedding, { edges: 'esw', drop: 0.24, wrinkle: 0.016 }); B(null, bx1 - bx0 + 0.02, 0.07, 0.16, (bx0 + bx1) / 2, 0.52, n + 0.64, M.bedding, { r: 0.034, rs: 3 });
  pr.cushion(4.32, 0.52, n + 0.3, 0.72, 0.17, 0.42, M.linen, [0.25, 0.04, 0]); pr.cushion(5.22, 0.52, n + 0.3, 0.72, 0.17, 0.42, M.linen, [0.25, -0.05, 0]); pr.cushion(4.77, 0.56, n + 0.47, 0.4, 0.13, 0.4, std({ color: 0x2f4a3a, roughness: 1 }), [0.5, 0.2, 0]);
  pr.drape(bx0 - 0.03, bz1 - 0.6, bx1 + 0.03, bz1 - 0.12, 0.575, M.blush, { edges: 'ew', drop: 0.2, margin: 0.12, wrinkle: 0.01, n: 20 });
  // bedside tables
  for (const [x0, lampOn] of [[3.38, true], [5.72, false]]) {
    solid(x0, n, x0 + 0.44, n + 0.43, 0.5, M.wenge); seamH('s', x0 + 0.01, x0 + 0.43, 0.27, n + 0.43); knob('s', x0 + 0.22, 0.38, n + 0.43); knob('s', x0 + 0.22, 0.15, n + 0.43);
    pr.tableLamp(x0 + 0.13, 0.5, n + 0.16, 0);
    if (lampOn) { pr.bookStack(x0 + 0.31, 0.5, n + 0.26, 2, 0.2); pr.glass(x0 + 0.36, 0.5, n + 0.1, 0.1, 0.028); } else { B(null, 0.075, 0.008, 0.15, x0 + 0.3, 0.5, n + 0.28, M.blackGloss, { rot: [0, 0.3, 0], r: 0.003 }); B(null, 0.1, 0.06, 0.05, x0 + 0.3, 0.5, n + 0.1, M.black, { r: 0.012 }); PL(null, 0.07, 0.03, x0 + 0.3, 0.532, n + 0.1255, flat(0x7dffb0)); }
  }
  // chest of drawers
  solid(4.25, 1.12, 5.05, 1.6, 0.85, M.wenge); for (const y of [0.3, 0.57]) seamH('n', 4.26, 5.04, y, 1.12); for (const y of [0.17, 0.44, 0.72]) barH('n', 4.5, 4.8, y, 1.12);
  pr.plantSmall(4.42, 0.85, 1.38, 0.22); B(null, 0.14, 0.18, 0.012, 4.75, 0.85, 1.42, M.brass, { rot: [-0.2, 0, 0] }); PL(null, 0.11, 0.15, 4.75, 0.94, 1.412, std({ map: art('hills'), roughness: 0.5 }), { rot: [-0.2, PI, 0] }); B(null, 0.16, 0.07, 0.11, 4.95, 0.85, 1.35, M.walnut, { r: 0.008 });
  pr.picture('s', 4.77, 1.78, n, 0.9, 0.55, 'hills', M.black);
  pr.mirror('e', 3.12, 1.25, -0.52, 0.45, 1.4, M.black);
  pr.rug(3.2, -0.75, 3.82, 0.22, std({ color: 0xb9b3a6, roughness: 1 })); pr.rug(5.72, -0.75, 6.34, 0.22, std({ color: 0xb9b3a6, roughness: 1 }));
  pr.laundryBasket(3.4, 1.38, 0.16, 0.48); pr.socket('s', 3.3, 0.3, n, 1);
  ceilingLamp(4.85, 0.25, 4.2);
}

function hall() {
  // dark wardrobe with a shirt on the door, two stools beside it
  solid(2.45, 1.4, 3.0, 2.4, 2.1, M.wenge); seamV('w', 1.9, 0.03, 2.08, 2.45); barV('w', 1.84, 0.95, 1.25, 2.45); barV('w', 1.96, 0.95, 1.25, 2.45);
  pr.shirtOnHanger('w', 2.449, 2.08, 2.16);
  for (const z of [2.68, 3.1]) { box(2.58, 0.1, z - 0.19, 2.96, 0.46, z + 0.19, M.darkFabric, { round: 0.05 }); for (const [dx, dz] of [[0.04, 0.04], [0.31, 0.04], [0.04, 0.31], [0.31, 0.31]]) C(null, 0.015, 0.1, 2.58 + dx + 0.015, 0, z - 0.19 + dz + 0.015, M.lightOak, { seg: 8 }); contact(2.58, z - 0.19, 2.96, z + 0.19, 0.08); collide(2.58, z - 0.19, 2.96, z + 0.19); }
  // white built-in wardrobe in the niche
  solid(-0.65, 3.45, -0.02, 5.75, H, M.white); for (const z of [3.45, 4.6, 5.75]) wb('e', z - 0.015, z + 0.015, 0, H, -0.02, 0.012, M.darkMetal, { cast: false });
  wb('e', 3.45, 5.75, 0, 0.03, -0.02, 0.012, M.darkMetal, { cast: false }); for (const z of [4.45, 4.75]) wb('e', z - 0.012, z + 0.012, 0.9, 1.3, -0.02, 0.014, M.steel, { cast: false });
  // coats and shoes in the rest of the niche, mat at the entrance
  pr.hookRail('e', -0.65, 1.72, 5.975, 0.4, 3); pr.coat(-0.63, 1.71, 5.975, PI / 2, 0x24344d, 0.95);
  box(-0.63, 0.19, 5.78, -0.06, 0.21, 6.18, M.lightOak); for (const z of [5.78, 6.16]) box(-0.63, 0, z, -0.06, 0.19, z + 0.02, M.lightOak);
  pr.shoePair(-0.46, 0.0, 5.98, PI / 2, paint(0x2b2b2e, 0.6), M.black); pr.shoePair(-0.2, 0.21, 5.98, PI / 2, paint(0xd9d9d6, 0.6)); pr.shoePair(-0.47, 0.21, 5.98, PI / 2, paint(0xc8402f, 0.6));
  collide(-0.65, 5.76, -0.04, T); pr.rug(0.13, 5.58, 0.93, 6.13, std({ map: TX.mat, roughness: 1 }), 0.014);
  pr.intercom('n', -0.14, 1.52, T); wb('n', 0.3, 0.76, 2.22, 2.46, T, 0.05, M.white, { round: 0.006 }); seamV('n', 0.53, 2.24, 2.44, T - 0.05);
  pr.umbrellaStand(0.15, 3.3);
  // round mirrors and a tall vase between the kitchen and WC doors
  for (const [x, y, r] of [[1.25, 1.75, 0.13], [1.55, 1.55, 0.17], [1.85, 1.8, 0.11], [1.72, 1.32, 0.12], [1.38, 1.3, 0.09], [2.03, 1.5, 0.08]]) { C(null, r, 0.012, x, y - 0.006, 0.006, M.black, { rot: [PI / 2, 0, 0], seg: 32, cast: false }); DK(null, r - 0.008, x, y, 0.0125, M.mirror, { rot: [0, 0, 0], seg: 32 }); }
  pr.tallVase(1.62, 0.2);
  // the block between the entrance and the living-room door: mirror, wallpaper, closet doors
  pr.mirror('n', 1.435, 1.14, 4.4, 0.56, 1.78, M.black);
  quad([[1.046, 0, 4.4], [1.046, 0, T], [1.046, H, T], [1.046, H, 4.4]], [[0, 0], [1, 0], [1, 1], [0, 1]], std({ map: TX.wallpaper, roughness: 0.9 }), { recv: true });
  wb('e', 5.27, 6.18, 0.02, 2.3, 1.82, 0.018, M.white); seamV('e', 5.725, 0.03, 2.29, 1.838); barV('e', 5.67, 0.95, 1.2, 1.838); barV('e', 5.78, 0.95, 1.2, 1.838);
  // pictures
  pr.picture('w', 3.0, 1.55, 4.72, 0.4, 0.5, 'abstract'); pr.picture('w', 3.0, 1.55, 5.42, 0.4, 0.5, 'leaf'); pr.picture('e', 0, 1.6, 1.98, 0.28, 0.36, 'hills', M.lightOak);
  ceilingLamp(1.5, 1.4, 4.6, 0.2, 0.5); ceilingLamp(1.3, 3.5, 4.2, 0.16, 0.5); ceilingLamp(1.43, 5.35, 4.4, 0.001, 0.5);
  for (const x of [2.42, 0.3]) { C(null, 0.13, 0.06, x, H - 0.06, 5.35, M.white, { cast: false, seg: 24 }); DK(null, 0.12, x, H - 0.062, 5.35, flat(0xfff3dc), { down: true }); }
}

function bathroom() {
  const tileM = paint(0xe9e7e2, 0.25), x0 = XW, x1 = XW + 0.75, z0 = 0.12, z1 = 1.83;
  // bathtub: a real hollow, ledges at both ends
  for (const [a, b, c, d] of [[x0, z0, x1, z0 + 0.06], [x0, z1 - 0.06, x1, z1], [x0, z0, x0 + 0.06, z1], [x1 - 0.06, z0, x1, z1]]) box(a, 0, b, c, 0.57, d, M.ceramic, { round: 0.02 });
  box(x0, 0.1, z0, x1, 0.16, z1, M.ceramic, { cast: false }); box(x0, 0, 0, x1, 0.57, z0, tileM); box(x0, 0, z1, x1, 0.57, 1.95, tileM); collide(x0, 0, x1, 1.95); contact(x0, 0, x1, 1.95, 0.12);
  DK(null, 0.025, x0 + 0.38, 0.162, 0.4, M.chrome); pr.showerSet('e', XW + 0.004, 0.78, 0.62); pr.duck(x1 - 0.045, 0.57, 1.86, 2.2);
  pr.pumpBottle(x0 + 0.15, 0.57, 0.06, 0x2f6fb5, 0.2, false); pr.pumpBottle(x0 + 0.27, 0.57, 0.06, 0xe9e2cf, 0.18, true); pr.pumpBottle(x0 + 0.39, 0.57, 0.055, 0xd95d39, 0.15, false);
  box(x1 - 0.012, 0.57, z0, x1 - 0.004, 2.0, 0.98, M.glass, { cast: false }); R(null, [x1 - 0.008, 0.57, z0 + 0.008], [x1 - 0.008, 2.0, z0 + 0.008], 0.008, M.chrome);
  pr.rug(x1 + 0.1, 0.72, x1 + 0.68, 1.42, std({ color: 0x5f8fa8, roughness: 1 }), 0.02);
  // washbasin with a mirror
  box(-2.9, 0.3, 0, -2.36, 0.78, 0.42, M.white); seamH('s', -2.89, -2.37, 0.54, 0.42); barH('s', -2.75, -2.51, 0.66, 0.42); barH('s', -2.75, -2.51, 0.42, 0.42); box(-2.92, 0.78, 0, -2.34, 0.81, 0.44, M.ceramic, { round: 0.01 }); collide(-2.9, 0, -2.36, 0.42);
  L(null, [[0, 0], [0.09, 0], [0.19, 0.11], [0.178, 0.11], [0.085, 0.014], [0, 0.014]], -2.63, 0.81, 0.24, M.ceramic, { s: [1.25, 1, 0.92], seg: 30 }); DK(null, 0.012, -2.63, 0.826, 0.24, M.chrome);
  pr.faucet(-2.63, 0.81, 0.045, 0, M.chrome, 0.2); pr.mirror('s', -2.63, 1.5, 0.004, 0.62, 0.7, M.white); wb('s', -2.9, -2.36, 1.9, 1.94, 0.004, 0.05, glowMat(0xfff4dc, 0xf4f2ec, 2.2), { cast: false });
  pr.shelf('s', -2.63, 1.03, 0.004, 0.5, 0.1, M.clear); pr.toothbrushCup(-2.8, 1.055, 0.055); pr.pumpBottle(-2.5, 1.055, 0.055, 0xf2efe6, 0.13);
  // heated rail on the shaft, toilet, washing machine
  pr.ladderRail('s', -1.85, 0.75, 0.754, 0.5, 1.1); pr.hangingTowel('s', -1.85, 1.79, 0.754 + 0.06, 0.42, 0.55, 0x1f7480);
  pr.toilet(-1.09, 0.004, 0); pr.toiletPaper('e', -1.396, 0.72, 0.42); pr.toiletBrush(-0.8, 0.1);
  pr.washer(-0.42, 0.34, 0); collide(-0.72, 0.04, -P, 0.64); contact(-0.72, 0.04, -P, 0.64, 0.1); pr.basket(-0.5, 0.85, 0.3, 0.3, 0.16, 0.24, 0.1); pr.pumpBottle(-0.24, 0.85, 0.3, 0x2a9d8f, 0.26, false);
  pr.hookRail('w', -P - 0.004, 1.78, 0.36, 0.3, 2, M.white); pr.coat(-P - 0.03, 1.77, 0.36, -PI / 2, 0xf1efe9, 0.82);
  // cupboards along the south wall
  solid(-2.75, 1.52, -0.95, 1.95, 0.85, M.white); box(-2.77, 0.85, 1.5, -0.93, 0.88, 1.95, M.whiteGloss); for (const x of [-2.3, -1.85, -1.4]) seamV('n', x, 0.03, 0.84, 1.52); for (const x of [-2.36, -2.24, -1.46, -1.34]) barV('n', x, 0.5, 0.7, 1.52);
  pr.towelStack(-2.5, 0.88, 1.72, [0xf1efe9, 0x1f7480, 0xf1efe9], 0.1); pr.plantSmall(-1.2, 0.88, 1.75, 0.22); pr.basket(-1.85, 0.88, 1.74, 0.3, 0.13, 0.2, -0.1);
  ceilingLamp(-1.9, 1.0, 4.4, 0.2, 0.65);
}

function study() {
  const xf = -1.17, xb = -0.77;
  // bookcase: cupboards below, open shelves above, wall units running on over the desk
  box(xb - 0.02, 0, 3.3, xb, 2.2, 5.0, M.walnut); collide(xf, 3.3, xb, 5.0); contact(xf, 3.3, xb, 5.0);
  for (const z of [3.3, 3.725, 4.15, 4.575, 4.98]) box(xf, 0, z, xb, 2.2, z + 0.02, M.walnut);
  for (const y of [0.74, 1.09, 1.44, 1.79, 2.18]) box(xf, y, 3.3, xb, y + 0.02, 5.0, M.walnut);
  box(xf, 0.06, 3.32, xf + 0.02, 0.74, 4.98, M.walnut); box(xf + 0.03, 0, 3.3, xb, 0.06, 5.0, M.black, { cast: false });
  for (const z of [3.725, 4.15, 4.575]) seamV('w', z, 0.07, 0.73, xf); for (const z of [3.67, 3.78, 4.52, 4.63]) barV('w', z, 0.4, 0.62, xf, M.black);
  const fill = [[0.92, 0.9, 0.7, 0.95], [0.9, 0, 0.92, 0.6], [0.95, 0.9, 0, 0.9], [0, 0.9, 0.9, 0]];
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) if (fill[r][c]) pr.shelfBooks('z', xb - 0.02, 3.325 + c * 0.425, 3.72 + c * 0.425, 0.76 + r * 0.35, -1, 0.3, fill[r][c]);
  pr.plantSmall(-0.97, 1.81, 4.78, 0.2); pr.globe(-0.98, 1.46, 4.36); B(null, 0.16, 0.2, 0.22, -0.97, 1.11, 3.86, M.cardboard); pr.bookStack(-0.98, 1.81, 3.5, 3, 1.5);
  box(xf + 0.03, 2.2, 3.3, xb, H, T - 0.05, M.walnut); for (const z of [3.9, 4.5, 5.1, 5.6]) seamV('w', z, 2.22, H - 0.02, xf + 0.03); for (const z of [3.84, 3.96, 5.04, 5.16]) barV('w', z, 2.26, 2.42, xf + 0.03, M.black);
  // desk with two monitors
  box(-1.55, 0.7, 5.05, xb, 0.74, T - 0.05, M.walnut, { round: 0.004 }); collide(-1.55, 5.05, xb, T - 0.05); contact(-1.55, 5.05, xb, T - 0.05, 0.1);
  for (const z of [5.15, 6.03]) { box(-1.22, 0.02, z, -1.14, 0.7, z + 0.05, M.black); box(-1.5, 0, z - 0.01, -0.86, 0.025, z + 0.06, M.black); }
  pr.monitor(-0.93, 0.74, 5.33, -PI / 2 + 0.14); pr.monitor(-0.93, 0.74, 5.89, -PI / 2 - 0.14); pr.keyboard(-1.3, 0.74, 5.58, -PI / 2); B(null, 0.22, 0.003, 0.26, -1.3, 0.74, 5.94, M.rubber, { cast: false }); pr.mouse(-1.3, 0.743, 5.93, -PI / 2);
  pr.mug(null, -1.42, 0.74, 5.2, paint(0x24344d, 0.3), 2.5); pr.deskLamp(-0.92, 0.74, 5.12, 2.0); pr.headphones(-1.02, 0.74, 6.08, 0.4); pr.pcTower(-1.0, 5.86, -PI / 2); B(null, 0.21, 0.004, 0.3, -1.38, 0.74, 5.28, M.paper, { rot: [0, 0.5, 0], cast: false });
  pr.officeChair(-1.98, 5.6, PI / 2 - 0.35);
  pr.picture('n', -1.22, 1.5, T, 0.24, 0.3, 'calendar', M.white); pr.socket('n', -1.4, 0.3, T, 2);
  L(null, [[0, 0], [0.1, 0], [0.13, 0.28], [0.122, 0.28], [0.095, 0.01], [0, 0.01]], -1.72, 0, 6.02, M.darkMetal, { seg: 18 }); S(null, 0.05, -1.72, 0.1, 6.02, M.paper, { seg: 6 });
  // wardrobe with boxes on top
  solid(-2.9, 2.07, -1.4, 2.67, 2.0, M.wenge); for (const x of [-2.4, -1.9]) seamV('s', x, 0.03, 1.98, 2.67); for (const x of [-2.45, -2.35, -1.85]) barV('s', x, 0.95, 1.15, 2.67);
  pr.cardboardBox(-2.5, 2.0, 2.36, 0.5, 0.26, 0.38, 0.06); pr.cardboardBox(-1.85, 2.0, 2.38, 0.4, 0.2, 0.34, -0.1); pr.cardboardBox(-2.48, 2.26, 2.36, 0.36, 0.18, 0.3, 0.25);
  // armchair, side table and reading lamp
  const ax0 = XW + 0.3, ax1 = XW + 1.16, az0 = T - 0.97, az1 = T - 0.1;
  box(ax0, 0.08, az0, ax1, 0.36, az1, M.beige, { round: 0.06 }); box(ax0, 0.3, az1 - 0.22, ax1, 0.86, az1, M.beige, { round: 0.09 }); for (const x of [ax0, ax1 - 0.17]) box(x, 0.3, az0, x + 0.17, 0.6, az1, M.beige, { round: 0.07 });
  pr.cushion((ax0 + ax1) / 2, 0.35, az0 + 0.34, 0.5, 0.12, 0.56, M.beige); pr.cushion((ax0 + ax1) / 2, 0.47, az1 - 0.33, 0.4, 0.12, 0.4, std({ color: 0x4f7358, roughness: 1 }), [1.1, 0, 0]);
  for (const [x, z] of [[ax0 + 0.05, az0 + 0.05], [ax1 - 0.09, az0 + 0.05], [ax0 + 0.05, az1 - 0.09], [ax1 - 0.09, az1 - 0.09]]) C(null, 0.02, 0.08, x + 0.02, 0, z + 0.02, M.walnut, { seg: 8 });
  contact(ax0, az0, ax1, az1, 0.14); collide(ax0, az0, ax1, az1);
  C(null, 0.26, 0.025, XW + 1.28, 0.5, 4.83, M.white, { seg: 30 }); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; R(null, [XW + 1.28 + Math.cos(a) * 0.2, 0, 4.83 + Math.sin(a) * 0.2], [XW + 1.28 + Math.cos(a) * 0.1, 0.5, 4.83 + Math.sin(a) * 0.1], 0.013, M.lightOak); }
  collide(XW + 1.06, 4.61, XW + 1.5, 5.05); contact(XW + 1.06, 4.61, XW + 1.5, 5.05, 0.08); pr.bookStack(XW + 1.22, 0.525, 4.86, 2, 0.6); pr.mug(null, XW + 1.4, 0.525, 4.72, M.ceramic, 1);
  pr.floorLamp(XW + 1.38, T - 0.3);
  pr.picture('n', -3.1, 1.6, T, 0.34, 0.44, 'leaf', M.lightOak); pr.picture('n', -2.6, 1.6, T, 0.34, 0.44, 'abstract', M.lightOak);
  ceilingLamp(-2.2, 4.0, 5.2);
}

function kids() {
  const rugT = makeTex(512, (ctx, S0) => {
    ctx.fillStyle = '#bfd8c8'; ctx.fillRect(0, 0, S0, S0); ctx.strokeStyle = '#6d7a80'; ctx.lineWidth = 46; ctx.lineJoin = 'round'; ctx.strokeRect(70, 80, S0 - 140, S0 - 160); ctx.beginPath(); ctx.moveTo(S0 / 2, 80); ctx.lineTo(S0 / 2, S0 - 80); ctx.stroke();
    ctx.strokeStyle = '#f4f1e8'; ctx.lineWidth = 4; ctx.setLineDash([18, 16]); ctx.strokeRect(70, 80, S0 - 140, S0 - 160); ctx.beginPath(); ctx.moveTo(S0 / 2, 80); ctx.lineTo(S0 / 2, S0 - 80); ctx.stroke(); ctx.setLineDash([]);
    for (const [x, y, c] of [[160, 190, '#d95d39'], [160, 330, '#e9b44c'], [352, 190, '#3d7ea6'], [352, 330, '#7b5ea7']]) { ctx.fillStyle = c; ctx.fillRect(x - 34, y - 26, 68, 52); ctx.fillStyle = '#f4f1e8'; ctx.fillRect(x - 10, y - 4, 20, 30); ctx.beginPath(); ctx.moveTo(x - 44, y - 26); ctx.lineTo(x, y - 60); ctx.lineTo(x + 44, y - 26); ctx.fillStyle = '#7a3b1e'; ctx.fill(); }
    ctx.strokeStyle = '#e8e4d8'; ctx.lineWidth = 16; ctx.strokeRect(8, 8, S0 - 16, S0 - 16);
  }, { clamp: true });
  pr.rug(4.05, 3.45, 6.05, 4.85, std({ map: rugT, roughness: 1 }));
  // bed along the south wall
  solid(4.55, T - 0.95, 6.55, T - 0.02, 0.3, M.white); seamV('n', 5.55, 0.04, 0.28, T - 0.95); barH('n', 4.9, 5.2, 0.17, T - 0.95, M.white); barH('n', 5.9, 6.2, 0.17, T - 0.95, M.white);
  box(4.57, 0.3, T - 0.93, 6.53, 0.46, T - 0.04, M.linen, { round: 0.05 }); box(6.55, 0, T - 0.97, 6.6, 0.9, T - 0.02, M.white, { round: 0.01 }); box(4.53, 0, T - 0.97, 4.56, 0.55, T - 0.02, M.white, { round: 0.01 });
  pr.drape(4.56, T - 0.98, 6.0, T - 0.03, 0.485, M.yellow, { edges: 'n', drop: 0.16, margin: 0.12, wrinkle: 0.014 }); pr.cushion(6.25, 0.46, T - 0.48, 0.42, 0.14, 0.62, M.linen, [0, 0, -0.2]);
  pr.teddy(5.95, 0.5, T - 0.2, PI + 0.5); pr.teddy(6.18, 0.56, T - 0.75, PI - 0.6, 0xc9c2b4);
  pr.picture('n', 5.0, 1.5, T, 0.5, 0.62, 'blocks', M.white); pr.picture('n', 5.72, 1.55, T, 0.4, 0.5, 'space', M.white); pr.picture('n', 6.24, 1.42, T, 0.28, 0.35, 'animals', M.white);
  // toy box and chest of drawers
  for (const [a, b, c, d] of [[3.96, T - 0.44, 4.52, T - 0.42], [3.96, T - 0.04, 4.52, T - 0.02], [3.96, T - 0.44, 3.98, T - 0.02], [4.5, T - 0.44, 4.52, T - 0.02]]) box(a, 0, b, c, 0.4, d, M.teal);
  box(3.97, 0, T - 0.43, 4.51, 0.03, T - 0.03, M.teal); collide(3.96, T - 0.44, 4.52, T); contact(3.96, T - 0.44, 4.52, T, 0.1);
  S(null, 0.11, 4.12, 0.3, T - 0.18, paint(0xd62828, 0.4), { seg: 16 }); pr.teddy(4.36, 0.2, T - 0.2, PI + 0.3, 0x7a5a3c); B(null, 0.2, 0.14, 0.1, 4.2, 0.26, T - 0.34, paint(0xf2c20f, 0.5), { rot: [0.3, 0.4, 0.2], r: 0.01 });
  solid(3.14, T - 0.5, 3.93, T - 0.02, 0.85, M.white); for (const y of [0.3, 0.57]) seamH('n', 3.15, 3.92, y, T - 0.5); [0.17, 0.44, 0.72].forEach((y, i) => { knob('n', 3.38, y, T - 0.5, [M.red, M.blue, M.orange][i]); knob('n', 3.7, y, T - 0.5, [M.red, M.blue, M.orange][i]); });
  pr.globe(3.36, 0.85, T - 0.26); pr.tableLamp(3.76, 0.85, T - 0.24, 0, paint(0xf2c20f, 0.4)); pr.bookStack(3.56, 0.85, T - 0.3, 3, 0.3);
  // desk by the west wall
  box(3.12, 0.69, 1.84, 3.82, 0.72, 3.2, M.white, { round: 0.005 }); for (const z of [1.88, 3.11]) { box(3.16, 0, z, 3.21, 0.69, z + 0.05, M.white); box(3.73, 0, z, 3.78, 0.69, z + 0.05, M.white); }
  box(3.14, 0.4, 2.7, 3.6, 0.69, 3.1, M.white); seamH('e', 2.71, 3.09, 0.55, 3.6); knob('e', 2.9, 0.62, 3.6, M.blue); knob('e', 2.9, 0.47, 3.6, M.blue); collide(3.12, 1.84, 3.82, 3.2); contact(3.12, 1.84, 3.82, 3.2, 0.1);
  pr.formicarium(3.27, 0.72, 2.3, PI / 2); pr.pencilCup(3.66, 0.72, 1.96); pr.tablet(3.55, 0.72, 2.72, -PI / 2 + 0.25); pr.deskLamp(3.25, 0.72, 3.05, PI / 2);
  B(null, 0.21, 0.012, 0.29, 3.56, 0.72, 2.34, paint(0x3d7ea6, 0.7), { rot: [0, -0.2, 0] }); B(null, 0.2, 0.003, 0.28, 3.6, 0.72, 3.02, M.paper, { rot: [0, 0.35, 0], cast: false }); pr.toyCar(3.4, 0.72, 2.92, 1.0, 0xd62828);
  pr.diningChair(4.13, 2.5, -PI / 2 + 0.15, M.teal, M.white);
  pr.shelf('e', 3.12, 1.32, 2.52, 1.1, 0.2); pr.shelfBooks('z', 3.12, 2.05, 2.6, 1.345, 1, 0.24, 0.95); pr.toyCar(3.22, 1.345, 2.82, 0.2, 0x1d70b8); pr.plantSmall(3.22, 1.345, 3.0, 0.16);
  pr.picture('e', 3.12, 1.85, 2.52, 0.42, 0.52, 'animals', M.white); pr.backpack(3.98, 3.04, PI / 2 + 0.3);
  // cube shelf on the north wall
  box(4.1, 0, 1.722, 5.3, 1.8, 1.74, M.white); collide(4.1, 1.72, 5.3, 2.12); contact(4.1, 1.72, 5.3, 2.12);
  for (const x of [4.1, 4.493, 4.887, 5.28]) box(x, 0, 1.74, x + 0.02, 1.8, 2.12, M.white); for (const y of [0, 0.445, 0.89, 1.335, 1.78]) box(4.1, y, 1.74, 5.3, y + 0.02, 2.12, M.white);
  const cube = [[0, 'bin', 'books'], ['books', 'toy', 'bin'], ['bin', 'books', 'books'], ['books', 'books', 'toy']];
  cube.forEach((row, r) => row.forEach((k, c) => {
    const cx0 = 4.12 + c * 0.3935, y = 0.02 + r * 0.445;
    if (k === 'bin') { B(null, 0.33, 0.33, 0.34, cx0 + 0.187, y, 1.93, std({ color: [0x1f7480, 0xe6b73b, 0xd95d39][(r + c) % 3], roughness: 1 }), { r: 0.02 }); const p = [cx0 + 0.187, y + 0.24, 2.105]; B(null, 0.1, 0.03, 0.006, p[0], p[1], p[2], M.white, { cast: false }); }
    else if (k === 'books') pr.shelfBooks('x', 1.74, cx0 + 0.005, cx0 + 0.37, y, 1, 0.34, 0.9);
    else if (k === 'toy') { pr.teddy(cx0 + 0.12, y, 1.92, 0.2, 0xb98b5a); pr.toyCar(cx0 + 0.28, y, 2.0, 0.5, 0xf47c20); }
  }));
  pr.ballToy(5.72, 4.62, 0.1); pr.plantSmall(4.3, 1.8, 1.93, 0.22); B(null, 0.3, 0.22, 0.2, 4.95, 1.8, 1.92, paint(0x7b5ea7, 0.8), { r: 0.012 });
  // toys on the rug
  pr.scatterBricks(5.0, 4.2, 44, 0.55); pr.brickTower(5.42, 0.014, 3.86, 7); pr.brickTower(4.55, 0.014, 4.5, 4); pr.toyCar(4.5, 0.014, 3.8, 0.7, 0x1d70b8); pr.toyCar(5.5, 0.014, 4.45, 2.2, 0x3a9d3a); pr.toyCar(4.9, 0.014, 4.62, 4.0, 0xf2c20f);
  ceilingLamp(4.85, 3.7, 5.4);
}

function living() {
  const n = T + P, wz = YS - 0.65, dw = (XE - 1.94) / 4;
  // built-in wardrobes with sliding doors
  box(1.94, 0, wz + 0.04, XE, H, YS, M.white); collide(1.94, wz, XE, YS);
  for (let i = 0; i < 4; i++) { const x0 = 1.94 + i * dw, zf = wz + (i % 2 ? 0.02 : 0); box(x0 + 0.012, 0.03, zf, x0 + dw - 0.012, H - 0.03, zf + 0.018, M.white, { cast: false }); for (const x of [x0, x0 + dw - 0.024]) box(x, 0.03, zf - 0.004, x + 0.024, H - 0.03, zf + 0.02, M.darkMetal, { cast: false }); box(x0 + (i % 2 ? 0.03 : dw - 0.05), 0.95, zf - 0.012, x0 + (i % 2 ? 0.05 : dw - 0.03), 1.3, zf, M.steel, { cast: false }); }
  box(1.94, 0, wz - 0.004, XE, 0.03, wz + 0.04, M.darkMetal, { cast: false }); box(1.94, H - 0.03, wz - 0.004, XE, H, wz + 0.04, M.darkMetal, { cast: false });
  const wx = 2.27, z0 = n + 1.05, dz = (wz - z0) / 3; box(1.94, 0, z0, wx - 0.04, H, wz, M.white); collide(1.94, z0, wx, wz); box(wx - 0.04, 0, z0 - 0.02, wx, H, z0, M.white);
  for (let i = 0; i < 3; i++) { const a = z0 + i * dz, xf = wx - (i % 2 ? 0.02 : 0); box(xf - 0.018, 0.03, a + 0.012, xf, H - 0.03, a + dz - 0.012, M.white, { cast: false }); for (const z of [a, a + dz - 0.024]) box(xf - 0.02, 0.03, z, xf + 0.004, H - 0.03, z + 0.024, M.darkMetal, { cast: false }); }
  box(wx - 0.04, 0, z0, wx + 0.004, 0.03, wz, M.darkMetal, { cast: false }); box(wx - 0.04, H - 0.03, z0, wx + 0.004, H, wz, M.darkMetal, { cast: false });
  // leather corner sofa: back to the wardrobe, chaise by the window
  const sx0 = 3.0, sx1 = 6.0, sz0 = YS - 2.1, sz1 = YS - 1.15, cz0 = YS - 2.85;
  box(sx0, 0.07, sz0, sx1, 0.3, sz1, M.leather, { round: 0.05 }); box(sx0, 0.22, sz1 - 0.24, sx1, 0.76, sz1, M.leather, { round: 0.09 }); box(sx0, 0.22, sz0, sx0 + 0.24, 0.6, sz1, M.leather, { round: 0.09 }); box(5.0, 0.07, cz0, sx1, 0.3, sz0 + 0.06, M.leather, { round: 0.05 });
  for (let i = 0; i < 3; i++) { const a = sx0 + 0.26 + i * 0.905; box(a, 0.28, sz0 + 0.02, a + 0.89, 0.46, sz1 - 0.22, M.leather, { round: 0.06 }); box(a + 0.02, 0.42, sz1 - 0.42, a + 0.87, 0.8, sz1 - 0.2, M.leather, { round: 0.08 }); if (i !== 1) box(a + 0.08, 0.76, sz1 - 0.32, a + 0.81, 0.99, sz1 - 0.19, M.leather, { round: 0.06 }); }
  box(5.02, 0.28, cz0 + 0.02, sx1 - 0.02, 0.46, sz0 + 0.02, M.leather, { round: 0.06 });
  for (const [x, z] of [[sx0 + 0.08, sz0 + 0.08], [sx0 + 0.08, sz1 - 0.08], [sx1 - 0.08, sz1 - 0.08], [5.08, cz0 + 0.08], [sx1 - 0.08, cz0 + 0.08]]) C(null, 0.025, 0.07, x, 0, z, M.chrome, { seg: 10 });
  contact(sx0, sz0, sx1, sz1, 0.2); contact(5.0, cz0, sx1, sz0, 0.2); collide(sx0, sz0, sx1, sz1); collide(5.0, cz0, sx1, sz0);
  pr.cushion(3.55, 0.47, sz1 - 0.5, 0.42, 0.13, 0.42, M.greyFabric, [1.0, 0.25, 0]); pr.cushion(4.72, 0.47, sz1 - 0.5, 0.4, 0.13, 0.4, std({ color: 0x2f8f96, roughness: 1 }), [1.05, -0.2, 0]);
  pr.drape(5.08, cz0 + 0.1, 5.9, cz0 + 0.72, 0.475, M.blush, { edges: 'e', drop: 0.1, margin: 0.1, wrinkle: 0.02, n: 22 }); pr.teddy(4.25, 0.46, sz1 - 0.42, 0.3, 0xa8774a);
  // coffee table
  box(4.0, 0.39, YS - 2.85, 4.65, 0.42, YS - 2.25, lightOakH, { round: 0.004 }); box(4.04, 0.14, YS - 2.81, 4.61, 0.16, YS - 2.29, M.lightOak); tableLegs(4.0, YS - 2.85, 4.65, YS - 2.25, 0.39, M.lightOak, 0.055, 0.0);
  contact(4.0, YS - 2.85, 4.65, YS - 2.25, 0.1); collide(4.0, YS - 2.85, 4.65, YS - 2.25);
  pr.remote(4.2, 0.42, YS - 2.45, 0.5); pr.remote(4.3, 0.42, YS - 2.38, 0.2); pr.bookStack(4.48, 0.42, YS - 2.6, 2, 0.15); pr.glass(4.14, 0.42, YS - 2.68); pr.plantSmall(4.4, 0.42, YS - 2.38, 0.14); pr.bookStack(4.3, 0.16, YS - 2.55, 3, 1.4);
  // TV wall
  pr.tv('s', 4.3, 1.32, n, 1.45, 0.83);
  box(3.4, 0.12, n + 0.02, 5.2, 0.45, n + 0.42, M.white); for (const x of [3.44, 5.12]) for (const z of [n + 0.06, n + 0.34]) box(x, 0, z, x + 0.04, 0.12, z + 0.04, M.lightOak); collide(3.4, n, 5.2, n + 0.42); contact(3.4, n, 5.2, n + 0.42, 0.1);
  for (const x of [4.0, 4.6]) seamV('s', x, 0.13, 0.44, n + 0.42); for (const x of [3.7, 4.3, 4.9]) barH('s', x - 0.12, x + 0.12, 0.4, n + 0.42, M.black);
  pr.soundbar(4.3, 0.45, n + 0.3, 0); pr.gameConsole(3.62, 0.45, n + 0.24, 0.1); pr.router(5.02, 0.45, n + 0.2, -0.2); pr.plantSmall(4.82, 0.45, n + 0.14, 0.18); pr.socket('s', 3.3, 0.3, n, 2);
  pr.picture('s', 3.12, 1.55, n, 0.3, 0.38, 'leaf', M.lightOak); pr.picture('s', 5.7, 1.6, n, 0.44, 0.55, 'abstract');
  pr.plantTree(6.05, n + 0.55, 1.75, 0.18, M.white); pr.floorLamp(2.72, YS - 1.38);
  ceilingLamp(4.4, 8.3, 6.0, 0.26, 0, M.black);
}

function balconies() {
  const fl = [0xd62828, 0xe76fa0, 0xf2c20f, 0xffffff, 0x7b5ea7];
  // east balcony in front of the bedroom and the children's room
  pr.bistroSet(8.05, 1.9); pr.mug(null, 8.12, 0.718, 1.82, M.ceramic, 1); pr.planterBox(8.8, 0.86, 0.6, 0.9, false, fl); pr.planterBox(8.8, 0.86, 3.4, 0.9, false, fl); pr.planterBox(8.8, 0.86, 5.2, 0.9, false, fl);
  pr.plantPalm(7.3, 5.82, 1.3, 0.17, M.terracotta); box(7.05, 0, -1.2, 7.55, 0.5, -0.3, M.wicker, { round: 0.02 }); box(7.04, 0.5, -1.21, 7.56, 0.54, -0.29, M.wicker, { round: 0.01 }); collide(7.05, -1.2, 7.55, -0.3);
  // living-room balcony
  pr.dryingRack(8.05, 10.2, 0); pr.plantLeafy(8.62, 7.52, 1.0, 0.17, M.terracotta); pr.planterBox(8.8, 0.86, 8.7, 1.0, false, fl);
  // kitchen balcony: herbs and a bench
  pr.planterBox(3.9, 0.86, -6.09, 1.3, true, [0xffffff, 0xb8a7e0]); pr.planterBox(2.7, 0.86, -6.09, 0.8, true, [0xf2c20f, 0xffffff]);
  box(4.75, 0.4, -4.75, 5.8, 0.45, -4.3, M.lightOak); for (const x of [4.78, 5.7]) box(x, 0, -4.72, x + 0.07, 0.4, -4.33, M.lightOak); collide(4.75, -4.75, 5.8, -4.3); pr.cushion(5.05, 0.45, -4.52, 0.4, 0.1, 0.36, std({ color: 0x2f6f73, roughness: 1 }));
  pr.plantTree(2.2, -5.85, 1.3, 0.18, paint(0x44474b, 0.7));
  // study balcony
  pr.plantPalm(-5.72, 2.55, 1.2, 0.17, M.terracotta); pr.planterBox(-5.88, 0.86, 4.3, 1.1, false, fl); pr.bistroSet(-5.0, 5.0, paint(0x3a3c40, 0.5));
}

export function furnish() {
  kitchen(); dining(); wc(); bedroom(); hall(); bathroom(); study(); kids(); living(); balconies();
  pr.finishPlants(); pr.finishBooks(); pr.finishBricks();
}
