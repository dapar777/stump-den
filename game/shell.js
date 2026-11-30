// The flat itself: walls, floors, ceilings, doors, windows, radiators, curtains and balconies.
import { THREE, D, H, DOOR_H, SILL, HEAD, T, P, XW, XE, YN, YS, E, M, TX, world, collide, box, quad, floorShape, floorRect, pointIn, aoMat, std, paint, curtainMat, G, B, C, R, S, PL, DK, FACE } from './kit.js';

export function buildShell() {
  // ---- walls, floors, ceiling
  const wo = { wuv: true };
  for (const c of D.cells) {
    if (c.k === 'wall') { box(c.x0, 0, c.z0, c.x1, H, c.z1, M.wall, wo); collide(c.x0, c.z0, c.x1, c.z1); }
    else if (c.k === 'door') box(c.x0, DOOR_H, c.z0, c.x1, H, c.z1, M.wall, wo);
    else if (c.k === 'window') { box(c.x0, 0, c.z0, c.x1, SILL, c.z1, M.wall, wo); box(c.x0, HEAD, c.z0, c.x1, H, c.z1, M.wall, wo); collide(c.x0, c.z0, c.x1, c.z1); }
    else if (c.k === 'bdoor') box(c.x0, HEAD, c.z0, c.x1, H, c.z1, M.wall, wo);
  }
  for (const r of D.rooms) floorShape(r.poly, r.floor === 'tile' ? M.tile : M.floor);
  for (const d of D.doors) floorRect(d.gap[0], d.gap[1], d.gap[2], d.gap[3], M.floor);
  for (const o of D.openings) if (o.kind === 'bdoor') floorRect(o.rect[0], o.rect[1], o.rect[2], o.rect[3], M.white, 0.001);
  const m0 = D.mass[0], m1 = D.mass[1];
  box(m0[0], H, m0[1], m0[2], H + 0.22, m0[3], M.ceil);
  box(m1[0], H, m0[3], m1[2], H + 0.22, m1[3], M.ceil);

  // ---- skirting boards, corner shading and wall tiles along every room edge
  const cuts = [...D.doors.map((d) => d.gap), ...D.openings.filter((o) => o.kind === 'bdoor').map((o) => o.rect)];
  const P3 = (alongX, t, c, y) => (alongX ? [t, y, c] : [c, y, t]);
  for (const r of D.rooms) {
    const tiled = r.floor === 'tile', poly = r.poly;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], alongX = Math.abs(a[1] - b[1]) < 1e-6;
      const lo = alongX ? Math.min(a[0], b[0]) : Math.min(a[1], b[1]), hi = alongX ? Math.max(a[0], b[0]) : Math.max(a[1], b[1]);
      const c = alongX ? a[1] : a[0], mid = (lo + hi) / 2, n = pointIn(poly, alongX ? mid : c + 0.03, alongX ? c + 0.03 : mid) ? 1 : -1;
      let runs = [[lo, hi]]; const gaps = [];
      for (const g of cuts) {
        const touch = alongX ? (Math.abs(g[1] - c) < 0.03 || Math.abs(g[3] - c) < 0.03) : (Math.abs(g[0] - c) < 0.03 || Math.abs(g[2] - c) < 0.03);
        const g0 = alongX ? g[0] : g[1], g1 = alongX ? g[2] : g[3];
        if (!touch || g1 <= lo || g0 >= hi) continue;
        gaps.push([Math.max(g0, lo), Math.min(g1, hi)]);
        runs = runs.flatMap(([s, e]) => ((g1 <= s || g0 >= e) ? [[s, e]] : [[s, g0], [g1, e]].filter((q) => q[1] - q[0] > 0.01)));
      }
      { const d2 = c + n * 0.3, y = H - 0.003; quad([P3(alongX, lo, c, y), P3(alongX, hi, c, y), P3(alongX, hi, d2, y), P3(alongX, lo, d2, y)], [[0, 1], [1, 1], [1, 0], [0, 0]], aoMat, { order: 1 }); }
      for (const [s, t] of runs) {
        const d1 = c + n * 0.014, d2 = c + n * 0.34;
        if (!tiled) { if (alongX) box(s, 0, c, t, 0.07, d1, M.base, { cast: false }); else box(c, 0, s, d1, 0.07, t, M.base, { cast: false }); }
        quad([P3(alongX, s, c, 0.003), P3(alongX, t, c, 0.003), P3(alongX, t, d2, 0.003), P3(alongX, s, d2, 0.003)], [[0, 1], [1, 1], [1, 0], [0, 0]], aoMat, { order: 1 });
        if (tiled) { const cc = c + n * 0.004; quad([P3(alongX, s, cc, 0), P3(alongX, t, cc, 0), P3(alongX, t, cc, H), P3(alongX, s, cc, H)], [[s, 0], [t, 0], [t, H], [s, H]], M.tileWall, { recv: true }); }
      }
      if (tiled) for (const [s, t] of gaps) { const cc = c + n * 0.004; quad([P3(alongX, s, cc, DOOR_H), P3(alongX, t, cc, DOOR_H), P3(alongX, t, cc, H), P3(alongX, s, cc, H)], [[s, DOOR_H], [t, DOOR_H], [t, H], [s, H]], M.tileWall, { recv: true }); }
    }
  }
  const holes = [...cuts, ...D.openings.map((o) => o.rect)];
  for (const r of D.rooms) {
    const n = r.poly.length;
    for (let i = 0; i < n; i++) {
      const b = r.poly[i];
      const dirs = [r.poly[(i + n - 1) % n], r.poly[(i + 1) % n]].map((q) => { const l = Math.hypot(q[0] - b[0], q[1] - b[1]); return [(q[0] - b[0]) / l, (q[1] - b[1]) / l, l]; });
      if (!pointIn(r.poly, b[0] + (dirs[0][0] + dirs[1][0]) * 0.05, b[1] + (dirs[0][1] + dirs[1][1]) * 0.05)) continue;
      for (let k = 0; k < 2; k++) {
        const d = dirs[k], o = dirs[1 - k], w = Math.min(0.32, d[2] * 0.5), mx = b[0] + d[0] * w * 0.5, mz = b[1] + d[1] * w * 0.5;
        if (holes.some((g) => mx > g[0] - 0.2 && mx < g[2] + 0.2 && mz > g[1] - 0.2 && mz < g[3] + 0.2)) continue;
        const x0 = b[0] + o[0] * 0.007, z0 = b[1] + o[1] * 0.007, x1 = x0 + d[0] * w, z1 = z0 + d[1] * w;
        quad([[x0, 0, z0], [x1, 0, z1], [x1, H, z1], [x0, H, z0]], [[0, 1], [0, 0], [1, 0], [1, 1]], aoMat, { order: 1 });
      }
    }
  }

  // ---- interior doors: lining, architraves, leaf with handle and hinges, light switch beside
  const switchMat = paint(0xfafaf8, 0.35);
  for (const d of D.doors) {
    const g = d.gap, horiz = (g[2] - g[0]) > (g[3] - g[1]), f = 0.03, cw = 0.07, ct = 0.012;
    const a0 = horiz ? g[0] : g[1], a1 = horiz ? g[2] : g[3], t0 = horiz ? g[1] : g[0], t1 = horiz ? g[3] : g[2];
    const bx = (u0, y0, v0, u1, y1, v1, mat, o) => (horiz ? box(u0, y0, v0, u1, y1, v1, mat, o) : box(v0, y0, u0, v1, y1, u1, mat, o));
    bx(a0, 0, t0, a0 + f, DOOR_H, t1, M.walnut); bx(a1 - f, 0, t0, a1, DOOR_H, t1, M.walnut); bx(a0, DOOR_H - f, t0, a1, DOOR_H, t1, M.walnut);
    for (const [tA, tB] of [[t0 - ct, t0], [t1, t1 + ct]]) {
      bx(a0 - cw + f, 0, tA, a0 + f, DOOR_H + cw - f, tB, M.walnut, { cast: false }); bx(a1 - f, 0, tA, a1 + cw - f, DOOR_H + cw - f, tB, M.walnut, { cast: false });
      bx(a0 - cw + f, DOOR_H - f, tA, a1 + cw - f, DOOR_H + cw - f, tB, M.walnut, { cast: false });
    }
    // threshold strip
    bx(a0 + f, 0, (t0 + t1) / 2 - 0.02, a1 - f, 0.006, (t0 + t1) / 2 + 0.02, d.id === 'wc' || d.id === 'koupelna' ? M.steel : M.walnut, { cast: false });
    const entrance = d.id === 'vchod', tgt = entrance ? d.closed : d.open;
    const hx = d.hinge[0], hz = d.hinge[1], dx = tgt[0] - hx, dz = tgt[1] - hz, len = Math.hypot(dx, dz) - 0.035;
    const leaf = G(hx, 0, hz, -Math.atan2(dz, dx));
    B(leaf, len, DOOR_H - 0.045, 0.04, 0.012 + len / 2, 0.008, 0, entrance ? M.wenge : M.walnut);
    for (const s of [-1, 1]) {
      C(leaf, 0.026, 0.008, len - 0.07, 1.03, s * 0.024, M.steel, { rot: [Math.PI / 2, 0, 0], seg: 16 });
      R(leaf, [len - 0.07, 1.034, s * 0.02], [len - 0.07, 1.034, s * 0.06], 0.009, M.steel);
      R(leaf, [len - 0.07, 1.034, s * 0.058], [len - 0.2, 1.034, s * 0.058], 0.009, M.steel);
      C(leaf, 0.022, 0.006, len - 0.07, 0.93, s * 0.023, M.steel, { rot: [Math.PI / 2, 0, 0], seg: 14 });
    }
    for (const y of [0.25, 1.0, 1.75]) C(leaf, 0.008, 0.09, 0.004, y, 0.026, M.steel, { seg: 8 });
    if (entrance) { C(leaf, 0.012, 0.05, len / 2, 1.5, 0, M.brass, { rot: [Math.PI / 2, 0, 0], seg: 12 }); B(leaf, 0.035, 0.11, 0.05, len - 0.07, 1.2, 0, M.steel, { r: 0.004 }); }
    const ex = hx + dx, ez = hz + dz;
    collide(Math.min(hx, ex) - 0.03, Math.min(hz, ez) - 0.03, Math.max(hx, ex) + 0.03, Math.max(hz, ez) + 0.03);
    // light switches on both wall faces, on the handle side of the opening
    const hingeAt = horiz ? d.hinge[0] : d.hinge[1], sa = Math.abs(hingeAt - a0) < 0.05 ? a1 + cw + 0.1 : a0 - cw - 0.1;
    for (const [tt, dir] of [[t0, -1], [t1, 1]]) {
      const u0 = sa - 0.04, u1 = sa + 0.04, v0 = dir < 0 ? tt - 0.011 : tt, v1 = dir < 0 ? tt : tt + 0.011;
      bx(u0, 1.06, v0, u1, 1.14, v1, switchMat, { cast: false, round: 0.004 });
      const w0 = dir < 0 ? tt - 0.014 : tt, w1 = dir < 0 ? tt : tt + 0.014; bx(sa - 0.026, 1.074, w0, sa + 0.026, 1.126, w1, M.white, { cast: false });
    }
  }

  // ---- windows, balcony doors, radiators and curtains
  // every entry: [colour, 'pattern' or null, has a sheer curtain, side of the opening the gathered curtain hangs on]
  const CURTAIN = { 1: [0x8a8f96, 0, 1], 2: [0x8a8f96, 1, 1], 3: [0x2f4a3a, 0, -1], 4: [0x1f6f7a, 0, 1], 5: [0x1f6f7a, 1, -1], 6: ['pattern', 0, 1], 7: [null, 1, 0], 8: [0x4f7358, 0, 1], 9: [0x4f7358, 1, -1] };
  const FAR_HINGE = new Set([6]);      // balcony doors hinged on the window side
  const sheer = curtainMat(0xffffff, 0.5), radMat = std({ color: 0xf6f6f3, roughness: 0.4, bumpMap: TX.panelRad, bumpScale: 1.4 });
  const blindMat = std({ map: TX.blind, transparent: true, side: THREE.DoubleSide, roughness: 0.9, alphaTest: 0.05 });
  function gathered(g, x, zc, width, mat, cast) {
    const ch = H - 0.13, geo = new THREE.PlaneGeometry(width, ch, Math.round(width * 44), 8), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const k = 0.6 + 0.4 * (0.5 - pos.getY(i) / ch); pos.setZ(i, Math.sin(pos.getX(i) * 40) * 0.035 * k + Math.sin(pos.getX(i) * 13) * 0.012); }
    geo.computeVertexNormals();
    const c = new THREE.Mesh(geo, mat); c.position.set(x, 0.025 + ch / 2, zc); c.castShadow = cast; c.receiveShadow = true; g.add(c);
  }
  function radiator(g, w, sIn) {
    const z = sIn * (E / 2 + 0.085), zf = sIn * (E / 2 + 0.135);
    B(g, w, 0.56, 0.09, 0, 0.14, z, M.white, { r: 0.008 });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, 0.54), radMat); radMat.bumpMap.repeat.set(1, 1);
    front.geometry.attributes.uv.array.forEach((v, i, arr) => { if (i % 2 === 0) arr[i] = v * w * 24; });
    front.position.set(0, 0.42, zf - sIn * 0.004); if (sIn < 0) front.rotation.y = Math.PI; front.receiveShadow = true; g.add(front);
    B(g, w - 0.02, 0.008, 0.07, 0, 0.7, z, M.frame, { cast: false });
    C(g, 0.022, 0.07, w / 2 + 0.035, 0.6, z, M.white, { rot: [0, 0, Math.PI / 2], seg: 12 });
    R(g, [w / 2 - 0.05, 0, z], [w / 2 - 0.05, 0.14, z], 0.009, M.steel); R(g, [w / 2 - 0.11, 0, z], [w / 2 - 0.11, 0.14, z], 0.009, M.steel);
  }
  D.openings.forEach((o, idx) => {
    const [x0, z0, x1, z1] = o.rect, horiz = (x1 - x0) > (z1 - z0);
    const w = horiz ? x1 - x0 : z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const sIn = horiz ? 1 : (cx > 2 ? -1 : 1);                      // local +Z or -Z points into the room
    const g = G(cx, 0, cz, horiz ? 0 : Math.PI / 2);
    const y0 = o.kind === 'window' ? SILL : 0, y1 = HEAD, pf = 0.055, fd = 0.04;
    B(g, pf, y1 - y0, 2 * fd, -w / 2 + pf / 2, y0, 0, M.frame); B(g, pf, y1 - y0, 2 * fd, w / 2 - pf / 2, y0, 0, M.frame); B(g, w, pf, 2 * fd, 0, y1 - pf, 0, M.frame);
    const sash = (parent, sw, sh, sx, sy, handleSide, inSign = sIn) => {       // one glazed sash, origin at its bottom-left corner
      const lp = 0.06, d = 0.05;
      B(parent, lp, sh, d, sx + lp / 2, sy, 0, M.frame); B(parent, lp, sh, d, sx + sw - lp / 2, sy, 0, M.frame); B(parent, sw, lp, d, sx + sw / 2, sy, 0, M.frame); B(parent, sw, lp, d, sx + sw / 2, sy + sh - lp, 0, M.frame);
      B(parent, sw - 2 * lp, sh - 2 * lp, 0.008, sx + sw / 2, sy + lp, 0, M.glass, { cast: false, recv: false });
      const hxp = handleSide > 0 ? sx + sw - lp / 2 : sx + lp / 2;
      B(parent, 0.028, 0.07, 0.012, hxp, sy + sh / 2 - 0.035, inSign * 0.031, M.frame, { cast: false }); B(parent, 0.022, 0.13, 0.02, hxp, sy + sh / 2 - 0.12, inSign * 0.05, M.frame, { r: 0.006, cast: false });
    };
    if (o.kind === 'window') {
      B(g, w, pf, 2 * fd, 0, y0, 0, M.frame);
      const n = w > 1.3 ? 2 : 1, iw = (w - 2 * pf) / n;
      for (let i = 0; i < n; i++) sash(g, iw, y1 - y0 - 2 * pf, -w / 2 + pf + i * iw, y0 + pf, i === 0 && n > 1 ? 1 : -1);
      B(g, w + 0.1, 0.03, 0.22, 0, y0 - 0.03, sIn * (E / 2 + 0.06), M.white, { r: 0.006 });                 // inner sill
      B(g, w + 0.06, 0.012, 0.2, 0, y0 - 0.012, -sIn * (E / 2 + 0.03), M.steel, { cast: false });            // outer sill
      if (idx !== 0) radiator(g, Math.min(w - 0.2, 1.2), sIn);
      if (idx === 0) { const b = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, 1.0), blindMat); b.position.set(0, y1 - 0.05 - 0.5, sIn * 0.07); g.add(b); B(g, w - 0.1, 0.05, 0.05, 0, y1 - 0.06, sIn * 0.07, M.white, { cast: false }); B(g, w - 0.12, 0.02, 0.02, 0, y1 - 1.07, sIn * 0.07, M.white, { cast: false }); }
    } else {
      const lw = w - 2 * pf, OPEN = 1.5, far = horiz || FAR_HINGE.has(idx);
      const leaf = G(far ? -w / 2 + pf : w / 2 - pf, 0, 0, far ? -sIn * OPEN : Math.PI + sIn * OPEN, g);
      sash(leaf, lw, y1 - pf - 0.02, 0, 0.02, 1, far ? sIn : -sIn);
      leaf.updateWorldMatrix(true, false);
      const a = leaf.localToWorld(new THREE.Vector3(0, 0, 0)), b = leaf.localToWorld(new THREE.Vector3(lw, 0, 0));
      collide(Math.min(a.x, b.x) - 0.03, Math.min(a.z, b.z) - 0.03, Math.max(a.x, b.x) + 0.03, Math.max(a.z, b.z) + 0.03);
      B(g, w, 0.02, 0.1, 0, 0, 0, M.steel, { cast: false });
    }
    const cur = CURTAIN[idx];
    if (cur) {
      const zc = sIn * (E / 2 + 0.2);
      if (cur[0]) gathered(g, cur[2] * (w / 2 + 0.2), zc, 0.44, cur[0] === 'pattern' ? curtainMat(0xffffff, 1, TX.pattern) : curtainMat(cur[0]), true);
      if (cur[1]) gathered(g, 0, zc - sIn * 0.05, w + 0.1, sheer, false);
      B(g, w + 1.0, 0.022, 0.022, 0, H - 0.1, zc, M.darkMetal, { cast: false });
    }
  });
  // radiator in the bedroom, which has only a balcony door
  { const g = G(XE + E / 2, 0, -0.72, Math.PI / 2); radiator(g, 0.8, -1); }

  // ---- balconies: slab, pavers and railings
  const bars = [];
  for (const b of D.balconies) {
    const [x0, z0, x1, z1] = b;
    box(x0, -0.2, z0, x1, -0.02, z1, M.wall); floorRect(x0, z0, x1, z1, M.paver, -0.018);
    const sides = Math.abs(z1 - (YN - E)) < 0.01 ? ['w', 'n', 'e'] : Math.abs(x1 - (XW - E)) < 0.01 ? ['n', 'w', 's'] : ['n', 'e', 's'];
    for (const s of sides) {
      const along = s === 'n' || s === 's', c = s === 'n' ? z0 + 0.04 : s === 's' ? z1 - 0.04 : s === 'w' ? x0 + 0.04 : x1 - 0.04, lo = along ? x0 : z0, hi = along ? x1 : z1;
      if (along) { box(lo, 1.02, c - 0.025, hi, 1.07, c + 0.025, M.rail); box(lo, 0.06, c - 0.015, hi, 0.09, c + 0.015, M.rail); collide(lo, c - 0.05, hi, c + 0.05); }
      else { box(c - 0.025, 1.02, lo, c + 0.025, 1.07, hi, M.rail); box(c - 0.015, 0.06, lo, c + 0.015, 0.09, hi, M.rail); collide(c - 0.05, lo, c + 0.05, hi); }
      for (let t = lo + 0.06; t < hi; t += 0.11) bars.push(along ? [t, c] : [c, t]);
    }
  }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.96, 0.014), M.rail, bars.length), mtx = new THREE.Matrix4();
  bars.forEach(([x, z], i) => { mtx.makeTranslation(x, 0.55, z); im.setMatrixAt(i, mtx); });
  im.castShadow = true; world.add(im);
}
