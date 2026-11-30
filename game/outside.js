// What you see from the windows and balconies: sky, clouds, the housing estate, trees, cars and hills.
import { THREE, D, H, M, makeTex, facadeTex, std, paint, rnd, rr, pick, box } from './kit.js';

export const GROUND = -8.6;
export const sky = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true, fog: false }));
export function paintSky(top, horizon) {
  const g = sky.geometry, p = g.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(horizon), b = new THREE.Color(top), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const t = Math.max(0, Math.min(1, p.getY(i) / 320)); c.copy(a).lerp(b, Math.pow(t, 0.6)); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
}
export const clouds = new THREE.Group();

export function buildOutside(scene) {
  scene.add(sky);
  // clouds
  const cloudTex = makeTex(256, (ctx, S) => { ctx.clearRect(0, 0, S, S); for (let i = 0; i < 26; i++) { const x = 50 + rnd() * 156, y = 110 + rnd() * 50, r = 26 + rnd() * 40, g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, S, S); } }, { clamp: true });
  const cloudMat = new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false });
  for (let i = 0; i < 16; i++) { const a = rr(0, 6.28), d = rr(200, 420), s = rr(90, 190), m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 0.5), cloudMat); m.position.set(Math.cos(a) * d, rr(70, 190), Math.sin(a) * d); m.lookAt(0, 20, 0); clouds.add(m); }
  scene.add(clouds);
  // ground with roads, parking and a playground (drawn in metres: x east, y south)
  const SIZE = 520, U = SIZE / 1024, ROADS_X = [42, -40], ROADS_Z = [-60, 70];
  const lots = [[45.5, -40, 51.5, -10], [-49.5, -15, -43.5, 15]];
  const groundTex = makeTex(1024, (ctx, S) => {
    ctx.fillStyle = '#5c8747'; ctx.fillRect(0, 0, S, S); for (let i = 0; i < 9000; i++) { ctx.fillStyle = `rgba(${rnd() < 0.5 ? '40,70,30' : '120,160,80'},0.25)`; ctx.fillRect(rnd() * S, rnd() * S, 3, 3); }
    ctx.translate(S / 2, S / 2); ctx.scale(1 / U, 1 / U);
    ctx.strokeStyle = '#d6cfbc'; ctx.lineWidth = 1.8; ctx.beginPath(); for (const [x0, z0, x1, z1] of [[8, 3, 39, 3], [-5, 3, -37, 3], [3, -5, 3, -57], [20, 3, 20, 67], [-20, 3, -20, -30]]) { ctx.moveTo(x0, z0); ctx.lineTo(x1, z1); } ctx.stroke();
    ctx.strokeStyle = '#66676a'; ctx.lineWidth = 6.5; ctx.beginPath(); for (const x of ROADS_X) { ctx.moveTo(x, -260); ctx.lineTo(x, 260); } for (const z of ROADS_Z) { ctx.moveTo(-260, z); ctx.lineTo(260, z); } ctx.stroke();
    ctx.strokeStyle = '#e8e6de'; ctx.lineWidth = 0.18; ctx.setLineDash([3, 4]); ctx.beginPath(); for (const x of ROADS_X) { ctx.moveTo(x, -260); ctx.lineTo(x, 260); } for (const z of ROADS_Z) { ctx.moveTo(-260, z); ctx.lineTo(260, z); } ctx.stroke(); ctx.setLineDash([]);
    for (const [x0, z0, x1, z1] of lots) { ctx.fillStyle = '#737477'; ctx.fillRect(x0, z0, x1 - x0, z1 - z0); ctx.strokeStyle = '#e8e6de'; ctx.lineWidth = 0.15; ctx.beginPath(); for (let z = z0; z <= z1 + 0.01; z += 2.727) { ctx.moveTo(x0, z); ctx.lineTo(x1, z); } ctx.stroke(); }
    ctx.fillStyle = '#d9c79a'; ctx.fillRect(-32, -30, 13, 11); ctx.fillStyle = '#c8553d'; ctx.fillRect(-30, -28, 3, 3); ctx.fillStyle = '#3d7ea6'; ctx.fillRect(-25, -25, 4, 1.2); ctx.fillStyle = '#e9b44c'; ctx.beginPath(); ctx.arc(-22, -28, 1.4, 0, 6.3); ctx.fill();
  }, { clamp: true });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), std({ map: groundTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND; scene.add(ground);
  const far = new THREE.Mesh(new THREE.CircleGeometry(700, 48), M.grass); far.rotation.x = -Math.PI / 2; far.position.y = GROUND - 0.05; scene.add(far);
  // cars in the parking bays and on the roads
  const cars = [], o = new THREE.Object3D();
  for (const [x0, z0, x1] of lots) for (let i = 0; i < 11; i++) if (rnd() < 0.78) cars.push([(x0 + x1) / 2 + rr(-0.3, 0.3), z0 + (i + 0.5) * 2.727, Math.PI / 2]);
  cars.push([40.4, -95, 0], [43.6, 18, 0], [-38.4, 44, 0], [-90, -58.4, Math.PI / 2], [120, 71.6, Math.PI / 2], [10, -61.6, Math.PI / 2]);
  const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 0.75, 4.3), std({ roughness: 0.3, metalness: 0.4 }), cars.length), cm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.62, 0.6, 2.3), paint(0x1c2228, 0.15), cars.length), wm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.33, 0.33, 1.84, 12), paint(0x15161a, 0.9), cars.length * 2);
  cars.forEach(([x, z, ry], i) => {
    o.scale.set(1, 1, 1); o.rotation.set(0, ry, 0); o.position.set(x, GROUND + 0.68, z); o.updateMatrix(); bm.setMatrixAt(i, o.matrix); bm.setColorAt(i, new THREE.Color(pick([0xb9bcc0, 0x24344d, 0xc8402f, 0xf1efe9, 0x2b2b2e, 0x2f6fb5, 0x6b7a3a, 0x9a9da1])));
    o.position.set(x - Math.sin(ry) * 0.2, GROUND + 1.3, z - Math.cos(ry) * 0.2); o.updateMatrix(); cm.setMatrixAt(i, o.matrix);
    for (const k of [-1, 1]) { o.rotation.set(0, ry, Math.PI / 2); o.position.set(x + Math.sin(ry) * k * 1.35, GROUND + 0.33, z + Math.cos(ry) * k * 1.35); o.updateMatrix(); wm.setMatrixAt(i * 2 + (k > 0 ? 1 : 0), o.matrix); }
  });
  scene.add(bm, cm, wm);
  // prefab blocks of flats around
  const kinds = [facadeTex('#d8d2c4', '#b65c3a'), facadeTex('#cfd4d6', '#3f7ea6'), facadeTex('#e3d6b8', '#6d8f5a'), facadeTex('#d9cfc8', '#8a6f9c')];
  const blocks = [[62, -18, 14, 44, 27, 0], [78, 48, 44, 14, 21, 1], [-72, 8, 14, 50, 24, 2], [-76, -78, 48, 14, 18, 3], [0, -92, 54, 14, 30, 1], [2, 96, 44, 14, 21, 0], [118, -86, 18, 18, 42, 2], [-118, 92, 44, 16, 15, 3], [150, 30, 16, 60, 24, 0], [-150, -30, 16, 54, 27, 1]];
  for (const [x, z, w, d, h, k] of blocks) {
    const mk = (len) => { const t = kinds[k].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(len / 12)), Math.max(1, Math.round(h / 11.2))); return std({ map: t, roughness: 0.9 }); };
    const roof = paint(0x55585c, 0.9), mx = mk(d), mz = mk(w), m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mx, mx, roof, roof, mz, mz]); m.position.set(x, GROUND + h / 2, z); scene.add(m);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w * 0.3, 2.4, d * 0.3), roof); top.position.set(x, GROUND + h + 1.2, z); scene.add(top);
  }
  // trees, kept off the roads, car parks and buildings
  const spots = [];
  for (let tries = 0; spots.length < 110 && tries < 3000; tries++) {
    const a = rr(0, 6.28), r = rr(16, 190), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (ROADS_X.some((v) => Math.abs(x - v) < 6) || ROADS_Z.some((v) => Math.abs(z - v) < 6)) continue;
    if (lots.some((l) => x > l[0] - 3 && x < l[2] + 3 && z > l[1] - 3 && z < l[3] + 3) || (x > -34 && x < -17 && z > -32 && z < -17)) continue;
    if (blocks.some((b) => Math.abs(x - b[0]) < b[2] / 2 + 4 && Math.abs(z - b[1]) < b[3] / 2 + 4)) continue;
    spots.push([x, z]);
  }
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.3, 1, 6), paint(0x5a4632, 1), spots.length), crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), std({ roughness: 1 }), spots.length * 3);
  spots.forEach(([x, z], i) => {
    const s = rr(2.2, 4.2), th = s * 1.4;
    o.rotation.set(0, 0, 0); o.scale.set(1, th, 1); o.position.set(x, GROUND + th / 2, z); o.updateMatrix(); trunks.setMatrixAt(i, o.matrix);
    for (let k = 0; k < 3; k++) { o.scale.set(s * rr(0.7, 1), s * rr(0.7, 1), s * rr(0.7, 1)); o.position.set(x + rr(-0.6, 0.6) * s * 0.5, GROUND + th + s * (0.3 + k * 0.35), z + rr(-0.6, 0.6) * s * 0.5); o.updateMatrix(); crowns.setMatrixAt(i * 3 + k, o.matrix); crowns.setColorAt(i * 3 + k, new THREE.Color().setHSL(rr(0.24, 0.33), rr(0.35, 0.5), rr(0.22, 0.34), THREE.SRGBColorSpace)); }
  });
  scene.add(trunks, crowns);
  // wooded hills on the horizon
  const hillMat = std({ color: 0x3f6a45, roughness: 1 });
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28 + rr(-0.15, 0.15), d = rr(330, 430), m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), hillMat); m.scale.set(rr(120, 210), rr(40, 95), rr(120, 210)); m.position.set(Math.cos(a) * d, GROUND - 2, Math.sin(a) * d); scene.add(m); }
  // the rest of our own building, below and above the flat
  const m0 = D.mass[0], m1 = D.mass[1], o2 = { cast: false, parent: scene };
  box(m0[0], GROUND, m0[1], m0[2], -0.2, m0[3], M.wall, o2); box(m1[0], GROUND, m0[3], m1[2], -0.2, m1[3], M.wall, o2);
  box(m0[0], H + 0.22, m0[1], m0[2], H + 6, m0[3], M.wall, o2); box(m1[0], H + 0.22, m0[3], m1[2], H + 6, m1[3], M.wall, o2);
}
