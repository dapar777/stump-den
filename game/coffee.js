// The coffee corner: a sink you can really reach into, a lever espresso machine, a grinder and the mug.
// Everything the coffee mission touches is built here and handed to game.js.
import { THREE, XW, M, world, G, B, C, S, L, R, TB, DK, PL, TR, box, makeTex, std, paint, flat, rnd } from './kit.js';

const PI = Math.PI, TOP = 0.9;
export const SINK = { x0: XW + 0.13, x1: XW + 0.5, z0: -1.98, z1: -1.5 };   // opening in the worktop (rooms.js cuts it)

function mugTex(dirty) {
  return makeTex(256, (ctx, W, Hh) => {
    const R2 = (a, b) => a + rnd() * (b - a);
    ctx.fillStyle = '#f6f5f1'; ctx.fillRect(0, 0, W, Hh); ctx.fillStyle = '#2f6f8f'; ctx.fillRect(0, Hh * 0.66, W, 10); ctx.fillRect(0, Hh * 0.66 + 16, W, 4);
    if (!dirty) return;
    for (let i = 0; i < 26; i++) { const x = R2(0, W), w = R2(5, 16), l = R2(40, 190), g = ctx.createLinearGradient(0, 0, 0, l); g.addColorStop(0, 'rgba(72,40,14,0.88)'); g.addColorStop(1, 'rgba(72,40,14,0)'); ctx.fillStyle = g; ctx.fillRect(x, 0, w, l); }
    for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(80,48,20,${R2(0.15, 0.5)})`; ctx.beginPath(); ctx.ellipse(R2(0, W), R2(0, Hh), R2(4, 22), R2(3, 12), R2(0, 3), 0, 6.3); ctx.fill(); }
    ctx.fillStyle = 'rgba(60,34,12,0.75)'; ctx.fillRect(0, 0, W, 14);
  });
}
const gaugeTex = () => makeTex(128, (ctx, W) => {
  const c = W / 2; ctx.clearRect(0, 0, W, W); ctx.fillStyle = '#f4f3ee'; ctx.beginPath(); ctx.arc(c, c, c, 0, 6.3); ctx.fill();
  ctx.lineWidth = 9; ctx.strokeStyle = '#2c9b4b'; ctx.beginPath(); ctx.arc(c, c, W * 0.36, 3.6, 5.2); ctx.stroke(); ctx.strokeStyle = '#d13b2e'; ctx.beginPath(); ctx.arc(c, c, W * 0.36, 5.2, 6.0); ctx.stroke();
  ctx.fillStyle = '#222'; for (let i = 0; i < 9; i++) { ctx.save(); ctx.translate(c, c); ctx.rotate(-2.2 + i * 0.55); ctx.fillRect(-1.5, -W * 0.46, 3, 10); ctx.restore(); }
  ctx.save(); ctx.translate(c, c); ctx.rotate(-1.4); ctx.fillStyle = '#c22'; ctx.fillRect(-2, -W * 0.36, 4, W * 0.42); ctx.restore(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(c, c, 7, 0, 6.3); ctx.fill();
}, { clamp: true });
const grateTex = () => makeTex(128, (ctx, W) => { ctx.fillStyle = '#b9bcc0'; ctx.fillRect(0, 0, W, W); ctx.fillStyle = '#17181a'; for (let y = 8; y < W; y += 20) for (let x = 8; x < W - 20; x += 40) ctx.fillRect(x, y, 30, 8); }, { clamp: true });

export function buildCoffee() {
  const out = {}, plastic = paint(0x232326, 0.55), grounds = paint(0x3a2313, 1), beans = paint(0x3b2314, 0.6), coffeeMat = paint(0x2a1508, 0.22);
  const dyn = (o) => { o.userData.dynamic = true; return o; };

  // ---- sink bowl set into the worktop, drainer grooves, tall mixer tap
  const { x0, x1, z0, z1 } = SINK, sinkMat = paint(0x161618, 0.5);
  box(x0, 0.68, z0, x1, 0.7, z1, sinkMat); box(x0 - 0.012, 0.7, z0 - 0.012, x0, TOP + 0.006, z1 + 0.012, sinkMat); box(x1, 0.7, z0 - 0.012, x1 + 0.012, TOP + 0.006, z1 + 0.012, sinkMat);
  box(x0, 0.7, z0 - 0.012, x1, TOP + 0.006, z0, sinkMat); box(x0, 0.7, z1, x1, TOP + 0.006, z1 + 0.012, sinkMat);
  C(null, 0.03, 0.004, (x0 + x1) / 2, 0.7, (z0 + z1) / 2, M.chrome, { cast: false, seg: 20 }); C(null, 0.016, 0.002, (x0 + x1) / 2, 0.7035, (z0 + z1) / 2, paint(0x050505, 0.4), { cast: false, seg: 12 });
  for (let i = 0; i < 6; i++) box(x0 + 0.02, TOP, z1 + 0.05 + i * 0.035, x1 - 0.02, TOP + 0.003, z1 + 0.062 + i * 0.035, paint(0x26272a, 0.4), { cast: false });
  const fx = XW + 0.07, fz = (z0 + z1) / 2;
  C(null, 0.026, 0.05, fx, TOP, fz, M.chrome, { seg: 16 });
  TB(null, [[fx, TOP + 0.04, fz], [fx, TOP + 0.3, fz], [fx + 0.05, TOP + 0.4, fz], [fx + 0.17, TOP + 0.4, fz], [fx + 0.235, TOP + 0.34, fz], [fx + 0.24, TOP + 0.27, fz]], 0.013, M.chrome, { n: 48, seg: 10 });
  R(null, [fx, TOP + 0.045, fz], [fx + 0.02, TOP + 0.09, fz + 0.09], 0.008, M.chrome, { seg: 8 }); C(null, 0.015, 0.012, fx + 0.24, TOP + 0.258, fz, M.chrome, { seg: 12 });
  const waterMat = std({ color: 0xbfe3f2, roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false });
  const stream = dyn(new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 1, 8), waterMat)); stream.visible = false; world.add(stream);
  out.sink = { spout: [fx + 0.24, TOP + 0.258, fz], bottom: 0.7, stream, center: [(x0 + x1) / 2, 0.82, (z0 + z1) / 2], size: [0.52, 0.8, 0.62] };

  // ---- lever espresso machine; its front faces south (+Z)
  const mg = G(-2.8, TOP, -3.6);
  for (const [x, z] of [[-0.13, -0.16], [0.13, -0.16], [-0.13, 0.17], [0.13, 0.17]]) C(mg, 0.016, 0.012, x, 0, z, M.rubber, { cast: false, seg: 10 });
  B(mg, 0.31, 0.048, 0.39, 0, 0.012, 0.005, plastic, { r: 0.01 }); PL(mg, 0.27, 0.19, 0, 0.0606, 0.095, std({ map: grateTex(), roughness: 0.3, metalness: 0.8 }), { rot: [-PI / 2, 0, 0] });
  B(mg, 0.31, 0.3, 0.19, 0, 0.06, -0.095, M.steel, { r: 0.012 }); B(mg, 0.31, 0.13, 0.36, 0, 0.29, -0.01, M.steel, { r: 0.016 });
  B(mg, 0.28, 0.09, 0.004, 0, 0.31, 0.172, M.blackGloss, { cast: false });
  for (const [a, b] of [[[-0.15, -0.18], [-0.15, 0.16]], [[0.15, -0.18], [0.15, 0.16]], [[-0.15, 0.16], [0.15, 0.16]], [[-0.15, -0.18], [0.15, -0.18]]]) R(mg, [a[0], 0.445, a[1]], [b[0], 0.445, b[1]], 0.004, M.chrome, { seg: 6, cast: false });
  for (const [x, z] of [[-0.15, -0.18], [0.15, -0.18], [-0.15, 0.16], [0.15, 0.16]]) R(mg, [x, 0.42, z], [x, 0.445, z], 0.004, M.chrome, { seg: 6, cast: false });
  DK(mg, 0.03, -0.085, 0.355, 0.1755, std({ map: gaugeTex(), roughness: 0.3 }), { rot: [0, 0, 0], seg: 28 }); TR(mg, 0.031, 0.004, -0.085, 0.355, 0.176, M.chrome, { rot: [0, 0, 0], seg: 8, n: 28 });
  B(mg, 0.03, 0.024, 0.004, 0.015, 0.343, 0.176, paint(0xc23b2e, 0.4), { cast: false });
  C(mg, 0.047, 0.04, 0, 0.25, 0.085, M.darkMetal, { seg: 24 }); C(mg, 0.05, 0.012, 0, 0.248, 0.085, M.chrome, { seg: 24 });
  R(mg, [0.12, 0.31, 0.12], [0.165, 0.13, 0.17], 0.005, M.chrome, { seg: 8 }); R(mg, [0.165, 0.13, 0.17], [0.168, 0.11, 0.172], 0.007, M.chrome, { seg: 8 });
  for (const s of [-1, 1]) C(mg, 0.022, 0.03, s * 0.17, 0.335, 0.06, plastic, { rot: [0, 0, PI / 2], seg: 16 });
  for (const [x, z] of [[-0.07, -0.08], [0.06, -0.05]]) L(mg, [[0, 0], [0.02, 0], [0.03, 0.045], [0.027, 0.045], [0.019, 0.006], [0, 0.006]], x, 0.42, z, M.ceramic, { seg: 16 });
  B(mg, 0.1, 0.03, 0.004, 0, 0.14, 0.0, M.brass, { cast: false });
  TR(mg, 0.021, 0.005, 0.085, 0.355, 0.177, M.chrome, { rot: [0, 0, 0], seg: 8, n: 28 });
  const btnMat = std({ color: 0x2a2a2e, roughness: 0.4, emissive: 0xff8a2a, emissiveIntensity: 0.9 });
  const button = dyn(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 24), btnMat)); button.rotation.x = PI / 2; button.position.set(0.085, 0.355, 0.18); mg.add(button);
  // portafilter
  const pf = dyn(G(0, 0.25, 0.085, 0, mg));
  C(pf, 0.044, 0.03, 0, -0.03, 0, M.chrome, { seg: 24 }); C(pf, 0.03, 0.008, 0, -0.038, 0, M.chrome, { seg: 16 });
  R(pf, [0, -0.016, 0.04], [0, -0.03, 0.2], 0.011, plastic, { rt: 0.016, seg: 12 }); S(pf, 0.016, 0, -0.03, 0.2, plastic, { seg: 10 });
  B(pf, 0.04, 0.014, 0.024, 0, -0.052, 0, M.chrome, { r: 0.004 }); for (const s of [-1, 1]) C(pf, 0.005, 0.014, s * 0.013, -0.066, 0, M.chrome, { seg: 8 });
  DK(pf, 0.04, 0, 0.0002, 0, paint(0x2b2b2e, 0.5, { metalness: 0.6 }));
  const puck = DK(pf, 0.039, 0, 0.0006, 0, grounds); puck.visible = false;
  const streamMat = paint(0x3a1c08, 0.2);
  const streams = [-1, 1].map((s) => { const m = dyn(new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.002, 1, 6), streamMat)); m.visible = false; m.position.set(s * 0.013, 0.1, 0.085); mg.add(m); return m; });
  mg.updateMatrixWorld(true);
  const W = (x, y, z) => mg.localToWorld(new THREE.Vector3(x, y, z));
  out.machine = { group: mg, pf, puck, button, btnMat, streams, head: W(0, 0.25, 0.085), tray: W(0, 0.0606, 0.085), spoutY: 0.25 - 0.066, buttonPos: W(0.085, 0.355, 0.18), center: W(0, 0.22, 0) };

  // ---- grinder with a bean hopper
  const gg = G(-2.44, TOP, -3.63);
  B(gg, 0.15, 0.24, 0.18, 0, 0, -0.01, plastic, { r: 0.014 }); B(gg, 0.14, 0.012, 0.11, 0, 0, 0.135, M.steel, { r: 0.003 });
  B(gg, 0.06, 0.06, 0.045, 0, 0.15, 0.1, M.steel, { r: 0.006 }); for (const s of [-1, 1]) R(gg, [s * 0.045, 0.1, 0.08], [s * 0.045, 0.1, 0.16], 0.004, M.steel, { seg: 6 });
  C(gg, 0.06, 0.14, 0, 0.24, -0.01, std({ color: 0xcfd8dc, roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }), { rt: 0.078, open: true, cast: false, seg: 24 });
  C(gg, 0.058, 0.075, 0, 0.245, -0.01, beans, { rt: 0.068, seg: 20 }); for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = rnd() * 0.058; S(gg, 0.008, Math.cos(a) * r, 0.322, -0.01 + Math.sin(a) * r, beans, { seg: 5, s: [1, 0.6, 1.4], cast: false }); }
  C(gg, 0.08, 0.012, 0, 0.38, -0.01, plastic, { seg: 24 }); S(gg, 0.009, 0, 0.2, 0.081, flat(0x6fd0ff), { seg: 6, cast: false });
  const ground = dyn(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 1, 6), grounds)); ground.visible = false; world.add(ground);
  gg.updateMatrixWorld(true);
  out.grinder = { group: gg, fill: gg.localToWorld(new THREE.Vector3(0, 0.125, 0.115)), chuteY: TOP + 0.15, ground, center: gg.localToWorld(new THREE.Vector3(0, 0.2, 0)) };
  // tamper and a tin of coffee beside it
  C(null, 0.028, 0.012, -2.28, TOP, -3.55, M.steel, { seg: 16 }); C(null, 0.012, 0.03, -2.28, TOP + 0.012, -3.55, M.steel, { seg: 10 }); S(null, 0.02, -2.28, TOP + 0.055, -3.55, M.walnut, { seg: 10 });
  C(null, 0.05, 0.13, -2.28, TOP, -3.74, paint(0x8a2f24, 0.4, { metalness: 0.4 }), { seg: 20 }); C(null, 0.052, 0.012, -2.28, TOP + 0.13, -3.74, M.steel, { seg: 20 });

  // ---- the mug: dirty at the start, waiting on a saucer beside the sink
  const home = new THREE.Vector3(XW + 0.36, TOP + 0.018, -2.22);
  L(null, [[0, 0], [0.05, 0], [0.075, 0.012], [0.073, 0.016], [0.045, 0.006], [0, 0.006]], home.x, TOP, home.z, M.ceramic, { seg: 24, cast: false });
  const mug = dyn(G(home.x, home.y, home.z, 0.8));
  const clean = std({ map: mugTex(false), roughness: 0.18, side: THREE.DoubleSide }), dirty = std({ map: mugTex(true), roughness: 0.6, side: THREE.DoubleSide });
  const body = L(mug, [[0, 0], [0.036, 0], [0.041, 0.008], [0.041, 0.095], [0.037, 0.095], [0.037, 0.012], [0, 0.012]], 0, 0, 0, dirty, { seg: 32, cast: false });
  const handle = TR(mug, 0.026, 0.0065, 0.041, 0.05, 0, dirty, { rot: [0, 0, -PI / 2], arc: PI, seg: 8, n: 16, cast: false });
  const coffee = DK(mug, 0.0365, 0, 0.016, 0, coffeeMat); coffee.visible = false;
  const dregs = DK(mug, 0.035, 0, 0.0135, 0, paint(0x3a2110, 0.9));
  out.mug = { group: mug, home, body, handle, coffee, dregs, clean, dirty };
  return out;
}
