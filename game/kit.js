// Shared building kit for the walkthrough. Units: metres. X = east, Z = south, Y = up.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import D from './scene-data.js';

export { THREE, D };
export const { H, DOOR_H, SILL, HEAD, T, P } = D;
export const { XW, XE, YN, YS, YD, E } = D.consts;

let seed = 20261123;
export function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
export const rr = (a, b) => a + rnd() * (b - a);
export const pick = (a) => a[Math.floor(rnd() * a.length)];

export const world = new THREE.Group();
export const colliders = [];
export function collide(x0, z0, x1, z1) { colliders.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]); }
export const lamps = [];   // { l, base, day, glow }: point lights with their evening strength and daytime share
export const glows = [];   // { m, on, off }: materials that light up in the evening
export const mirrors = []; // { w, h, x, y, z, ry }: real mirrors, created by main.js

// ---------------------------------------------------------------- textures
export function makeTex(size, draw, o = {}) {
  const [w, h] = Array.isArray(size) ? size : [size, size];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (o.repeat) t.repeat.set(o.repeat[0], o.repeat[1]);
  if (!o.data) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function grainLines(ctx, x, y, w, h, n, alpha, vertical) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const len = vertical ? h : w, span = vertical ? w : h;
  for (let i = 0; i < n; i++) {
    const c0 = rnd() * span, a = 0.04 + rnd() * alpha, amp = rnd() * 4, f = 0.004 + rnd() * 0.012, ph = rnd() * 6.3;
    ctx.strokeStyle = rnd() < 0.7 ? `rgba(34,17,6,${a})` : `rgba(255,236,205,${a * 0.6})`; ctx.lineWidth = 0.6 + rnd() * 1.5; ctx.beginPath();
    for (let k = 0; k <= len; k += 16) { const c = c0 + Math.sin(ph + k * f) * amp; if (vertical) { if (k) ctx.lineTo(x + c, y + k); else ctx.moveTo(x + c, y + k); } else if (k) ctx.lineTo(x + k, y + c); else ctx.moveTo(x + k, y + c); }
    ctx.stroke();
  }
  ctx.restore();
}
// furniture veneer with the grain running up the texture
function veneer(h, s, l, grain = 0.16, band = 5) {
  return makeTex(512, (ctx, S) => {
    ctx.fillStyle = `hsl(${h} ${s}% ${l}%)`; ctx.fillRect(0, 0, S, S);
    for (let x = 0; x < S;) { const w = 14 + rnd() * 60; ctx.fillStyle = `hsla(${h + rr(-3, 3)} ${s}% ${l + rr(-1, 1) * band}% / 0.6)`; ctx.fillRect(x, 0, w, S); x += w; }
    grainLines(ctx, 0, 0, S, S, 230, grain, true);
    for (let i = 0; i < 3; i++) { const cx = rnd() * S, cy = rnd() * S; for (let k = 1; k < 7; k++) { ctx.strokeStyle = `rgba(34,17,6,${0.04 + rnd() * 0.05})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(cx, cy, k * 5, k * 34, 0, 0, 6.3); ctx.stroke(); } }
  });
}
function planks(S, rows, h, s, l, vary) {
  const lay = [], ph = S / rows;
  for (let r = 0; r < rows; r++) { const split = rnd() * S, len1 = S * (0.4 + rnd() * 0.2); for (const [sx, sl] of [[split, len1], [split + len1, S - len1]]) lay.push({ r, sx: sx % S, sl, h: h + rr(-2.5, 2.5), s: s + rr(-5, 5), l: l + rr(-0.5, 0.5) * vary }); }
  const map = makeTex(S, (ctx) => {
    for (const p of lay) for (const off of [0, -S]) {
      const x = p.sx + off, y = p.r * ph;
      ctx.fillStyle = `hsl(${p.h} ${p.s}% ${p.l}%)`; ctx.fillRect(x, y, p.sl, ph);
      grainLines(ctx, x, y, p.sl, ph, 16, 0.13, false);
      ctx.fillStyle = 'rgba(30,18,8,0.6)'; ctx.fillRect(x, y, 1.6, ph);
    }
    ctx.fillStyle = 'rgba(30,18,8,0.55)'; for (let r = 0; r < rows; r++) ctx.fillRect(0, r * ph, S, 1.4);
  });
  const bump = makeTex(S, (ctx) => { ctx.fillStyle = '#909090'; ctx.fillRect(0, 0, S, S); ctx.fillStyle = '#303030'; for (let r = 0; r < rows; r++) ctx.fillRect(0, r * ph, S, 2.4); for (const p of lay) for (const off of [0, -S]) ctx.fillRect(p.sx + off, p.r * ph, 2.4, ph); }, { data: true });
  return { map, bump };
}
function tiles(S, n, base, grout, mottle, spots = 26) {
  const t = S / n;
  const map = makeTex(S, (ctx) => {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const d = (rnd() - 0.5) * mottle; ctx.fillStyle = `rgb(${base[0] + d},${base[1] + d},${base[2] + d})`; ctx.fillRect(i * t, j * t, t, t);
      for (let k = 0; k < spots; k++) { ctx.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '90,90,90'},${0.02 + rnd() * 0.03})`; ctx.beginPath(); ctx.arc(i * t + rnd() * t, j * t + rnd() * t, 6 + rnd() * 26, 0, 6.3); ctx.fill(); }
    }
    ctx.fillStyle = grout; for (let i = 0; i <= n; i++) { ctx.fillRect(i * t - 2, 0, 4, S); ctx.fillRect(0, i * t - 2, S, 4); }
  });
  const bump = makeTex(S, (ctx) => { ctx.fillStyle = '#a0a0a0'; ctx.fillRect(0, 0, S, S); ctx.fillStyle = '#404040'; for (let i = 0; i <= n; i++) { ctx.fillRect(i * t - 2.5, 0, 5, S); ctx.fillRect(0, i * t - 2.5, S, 5); } }, { data: true });
  return { map, bump };
}
function mottle(S, base, spots, a) {
  return makeTex(S, (ctx) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, S, S);
    for (let k = 0; k < spots; k++) { ctx.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},${rnd() * a})`; const x = rnd() * S, y = rnd() * S, r = 8 + rnd() * 70; for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) { ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, 6.3); ctx.fill(); } }
  });
}
function noiseBump(S, n, lo, hi, size) {
  return makeTex(S, (ctx) => { ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, S, S); for (let i = 0; i < n; i++) { const v = lo + rnd() * (hi - lo); ctx.fillStyle = `rgba(${v},${v},${v},0.55)`; ctx.beginPath(); ctx.arc(rnd() * S, rnd() * S, 0.6 + rnd() * size, 0, 6.3); ctx.fill(); } }, { data: true });
}
const TEX_M = 2.4;
const floorW = planks(1024, 12, 27, 41, 43, 9); for (const t of [floorW.map, floorW.bump]) t.repeat.set(1 / TEX_M, 1 / TEX_M);
const floorT = tiles(1024, 4, [158, 153, 146], '#7d7a74', 12); for (const t of [floorT.map, floorT.bump]) t.repeat.set(1 / 1.2, 1 / 1.2);
const wallT = tiles(1024, 2, [236, 234, 230], '#c6c4bf', 3, 5); for (const t of [wallT.map, wallT.bump]) t.repeat.set(1 / 1.2, 1 / 1.2);
const paverT = tiles(1024, 4, [176, 176, 172], '#77766f', 16); for (const t of [paverT.map, paverT.bump]) t.repeat.set(1 / 2, 1 / 2);
const plaster = noiseBump(256, 5000, 96, 160, 1.6); plaster.repeat.set(1 / 0.7, 1 / 0.7);
const weave = makeTex(64, (ctx, S) => { ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, S, S); for (let i = 0; i < S; i += 4) { ctx.fillStyle = '#5c5c5c'; ctx.fillRect(i, 0, 1, S); ctx.fillStyle = '#a4a4a4'; ctx.fillRect(0, i + 2, S, 1); } }, { data: true });
const leatherB = noiseBump(256, 9000, 90, 170, 1.4); leatherB.repeat.set(3, 3);
function fabricBump(rep) { const t = weave.clone(); t.needsUpdate = true; t.repeat.set(rep, rep); return t; }

export const TX = {
  curtain: makeTex(256, (ctx, S) => { for (let x = 0; x < S; x++) { const v = 178 + Math.round(40 * Math.sin(x / S * Math.PI * 2 * 9) + 30 * Math.sin(x / S * Math.PI * 2 * 23)); ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, 0, 1, S); } }),
  pattern: makeTex(256, (ctx, S) => {
    ctx.fillStyle = '#eceae0'; ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = i * S / 6 + (j % 2) * S / 12 + 10, y = j * S / 6 + 12; ctx.fillStyle = ['#2f8f96', '#7fbfc0', '#1f6d77'][(i + j) % 3]; ctx.beginPath(); ctx.ellipse(x, y, 13, 8, 0.6, 0, 6.3); ctx.fill(); ctx.fillStyle = '#eceae0'; ctx.beginPath(); ctx.ellipse(x, y, 6, 3.5, 0.6, 0, 6.3); ctx.fill(); }
  }, { repeat: [2, 5] }),
  wallpaper: makeTex(512, (ctx, S) => {
    ctx.fillStyle = '#2b2d30'; ctx.fillRect(0, 0, S, S);
    for (let k = 0; k < 70; k++) { const x = rnd() * S, y = rnd() * S, a = rnd() * 6.28, l = 26 + rnd() * 30; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = ['#c9cbc6', '#8f948e', '#e6e4dc', '#6d7470'][k % 4]; ctx.beginPath(); ctx.ellipse(0, 0, l, l * 0.36, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#2b2d30'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-l, 0); ctx.lineTo(l, 0); ctx.stroke(); ctx.restore(); }
  }, { repeat: [2.2, 3.1] }),
  blind: makeTex(128, (ctx, S) => { ctx.clearRect(0, 0, S, S); ctx.fillStyle = 'rgba(236,236,232,0.97)'; for (let y = 0; y < S; y += 32) ctx.fillRect(0, y, S, 17); ctx.fillStyle = 'rgba(236,236,232,0.22)'; for (let y = 17; y < S; y += 32) ctx.fillRect(0, y, S, 15); }, { repeat: [1, 7] }),
  wicker: makeTex(128, (ctx, S) => { ctx.fillStyle = '#b08a54'; ctx.fillRect(0, 0, S, S); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { ctx.fillStyle = (i + j) % 2 ? '#c9a36a' : '#8e6c3d'; ctx.fillRect(i * 8 + 1, j * 8 + 1, 6, 6); } }, { repeat: [3, 2] }),
  ribs: makeTex(128, (ctx, S) => { ctx.fillStyle = '#909090'; ctx.fillRect(0, 0, S, S); for (let x = 0; x < S; x += 8) { ctx.fillStyle = '#3a3a3a'; ctx.fillRect(x, 0, 2, S); ctx.fillStyle = '#c8c8c8'; ctx.fillRect(x + 3, 0, 3, S); } }, { data: true }),
  mat: makeTex(256, (ctx, S) => { ctx.fillStyle = '#7a5a36'; ctx.fillRect(0, 0, S, S); for (let i = 0; i < 9000; i++) { ctx.fillStyle = `rgba(${rnd() < 0.5 ? '40,26,12' : '190,150,100'},0.35)`; ctx.fillRect(rnd() * S, rnd() * S, 2, 2); } ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, S - 14, S - 14); }, { clamp: true }),
  keys: makeTex([256, 96], (ctx, w, h) => { ctx.fillStyle = '#1b1c1f'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#34363b'; for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) { if (r === 4 && c > 3 && c < 10) continue; ctx.fillRect(6 + c * 16.4, 6 + r * 17.5, 13, 14); } ctx.fillRect(6 + 4 * 16.4, 6 + 4 * 17.5, 6 * 16.4 - 3.4, 14); }, { clamp: true }),
  code: makeTex([512, 288], (ctx, w, h) => {
    ctx.fillStyle = '#1e1f24'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#2a2c33'; ctx.fillRect(0, 0, 92, h); ctx.fillStyle = '#15161a'; ctx.fillRect(0, h - 14, w, 14);
    for (let i = 0; i < 14; i++) { ctx.fillStyle = '#5c6370'; ctx.fillRect(10 + (i % 3) * 6, 14 + i * 17, 40 + rnd() * 30, 5); }
    for (let i = 0; i < 15; i++) { let x = 108 + Math.floor(rnd() * 3) * 18; for (let k = 0; k < 2 + rnd() * 4; k++) { const l = 18 + rnd() * 70; ctx.fillStyle = pick(['#61afef', '#c678dd', '#98c379', '#e5c07b', '#abb2bf', '#abb2bf']); ctx.fillRect(x, 14 + i * 17, l, 6); x += l + 8; } }
  }, { clamp: true }),
  pixels: makeTex([256, 160], (ctx, w, h) => {
    const s = 16; for (let j = 0; j < h / s; j++) for (let i = 0; i < w / s; i++) {
      const ground = 6 + Math.round(Math.sin(i * 0.7) * 1.2);
      ctx.fillStyle = j < ground ? (j === 2 && (i === 3 || i === 4 || i === 11) ? '#ffffff' : '#8ec5ff') : j === ground ? pick(['#5fa83a', '#69b343']) : pick(['#8a5a34', '#7d5230', '#94643c']);
      ctx.fillRect(i * s, j * s, s, s);
    }
    ctx.fillStyle = '#6b4526'; ctx.fillRect(9 * s, 3 * s, s, 3 * s); ctx.fillStyle = '#2f7d32'; ctx.fillRect(8 * s, 1 * s, 3 * s, 2 * s);
  }, { clamp: true }),
  clock: makeTex(256, (ctx, S) => {
    ctx.fillStyle = '#f6f5f0'; ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2, 0, 6.3); ctx.fill(); ctx.fillStyle = '#1c1c1e';
    for (let i = 0; i < 12; i++) { ctx.save(); ctx.translate(S / 2, S / 2); ctx.rotate(i * Math.PI / 6); ctx.fillRect(-3, -S / 2 + 12, 6, i % 3 ? 14 : 26); ctx.restore(); }
    for (const [a, l, w] of [[1.0, 62, 9], [4.4, 92, 6]]) { ctx.save(); ctx.translate(S / 2, S / 2); ctx.rotate(a); ctx.fillRect(-w / 2, -l, w, l + 10); ctx.restore(); }
  }, { clamp: true }),
  globe: makeTex([256, 128], (ctx, w, h) => { ctx.fillStyle = '#3f7fc4'; ctx.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { ctx.fillStyle = pick(['#6aa84f', '#8fbf5f', '#c9b36a']); ctx.beginPath(); ctx.ellipse(rnd() * w, 20 + rnd() * (h - 40), 10 + rnd() * 30, 6 + rnd() * 18, rnd() * 3, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#f2f4f5'; ctx.fillRect(0, 0, w, 8); ctx.fillRect(0, h - 8, w, 8); }),
  ants: makeTex([256, 128], (ctx, w, h) => {
    ctx.fillStyle = '#d9c08a'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 1200; i++) { ctx.fillStyle = `rgba(${rnd() < 0.5 ? '120,90,50' : '240,225,180'},0.4)`; ctx.fillRect(rnd() * w, rnd() * h, 2, 2); }
    ctx.strokeStyle = '#5b4426'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(20, 8); ctx.bezierCurveTo(40, 60, 90, 30, 110, 80); ctx.bezierCurveTo(130, 120, 190, 70, 236, 100); ctx.moveTo(110, 80); ctx.bezierCurveTo(90, 100, 60, 96, 30, 110); ctx.moveTo(150, 92); ctx.bezierCurveTo(160, 50, 200, 40, 230, 30); ctx.stroke();
    for (const [x, y] of [[30, 110], [236, 100], [230, 30], [70, 50]]) { ctx.fillStyle = '#5b4426'; ctx.beginPath(); ctx.ellipse(x, y, 16, 10, 0, 0, 6.3); ctx.fill(); }
  }, { clamp: true }),
  panelRad: makeTex(64, (ctx, S) => { ctx.fillStyle = '#909090'; ctx.fillRect(0, 0, S, S); ctx.fillStyle = '#4a4a4a'; ctx.fillRect(0, 0, 3, S); ctx.fillStyle = '#b8b8b8'; ctx.fillRect(6, 0, 8, S); }, { data: true }),
};
// pictures, posters and book covers
export function art(kind) {
  return makeTex([320, 400], (ctx, w, h) => {
    if (kind === 'hills') {
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f3d9b1'); g.addColorStop(0.6, '#f6ebd8'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#e9a15b'; ctx.beginPath(); ctx.arc(w * 0.68, h * 0.3, 34, 0, 6.3); ctx.fill();
      ['#9fb4a3', '#6f8f86', '#44675f', '#284840'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h * (0.5 + i * 0.11) + Math.sin(x * 0.02 + i * 2) * 26 + Math.sin(x * 0.05 + i) * 9); ctx.lineTo(w, h); ctx.fill(); });
    } else if (kind === 'abstract') {
      ctx.fillStyle = '#efe9dc'; ctx.fillRect(0, 0, w, h);
      for (const [x, y, r, c] of [[110, 150, 90, '#c8553d'], [210, 230, 70, '#28536b'], [150, 300, 55, '#e3b23c']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); }
      ctx.strokeStyle = '#1c1c1e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, 60); ctx.lineTo(280, 340); ctx.moveTo(60, 340); ctx.lineTo(260, 90); ctx.stroke();
    } else if (kind === 'leaf') {
      ctx.fillStyle = '#f4f2ea'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#2f5d43'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w / 2, h - 40); ctx.quadraticCurveTo(w / 2 - 20, h / 2, w / 2 + 10, 50); ctx.stroke();
      for (let i = 0; i < 9; i++) { const y = h - 80 - i * 32, s = i % 2 ? 1 : -1; ctx.save(); ctx.translate(w / 2 - 6 + i, y); ctx.rotate(s * 0.9); ctx.fillStyle = i % 3 ? '#3f7d57' : '#69a17a'; ctx.beginPath(); ctx.ellipse(s * 4, -34, 15, 38, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
    } else if (kind === 'space') {
      ctx.fillStyle = '#14213d'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`; ctx.fillRect(rnd() * w, rnd() * h, 2, 2); }
      ctx.fillStyle = '#e07a5f'; ctx.beginPath(); ctx.arc(90, 110, 46, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#f2cc8f'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(90, 110, 74, 16, -0.4, 0, 6.3); ctx.stroke();
      ctx.save(); ctx.translate(215, 265); ctx.rotate(0.5); ctx.fillStyle = '#f4f1de'; ctx.beginPath(); ctx.moveTo(0, -78); ctx.quadraticCurveTo(30, -40, 24, 44); ctx.lineTo(-24, 44); ctx.quadraticCurveTo(-30, -40, 0, -78); ctx.fill(); ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(-24, 20); ctx.lineTo(-46, 58); ctx.lineTo(-24, 46); ctx.moveTo(24, 20); ctx.lineTo(46, 58); ctx.lineTo(24, 46); ctx.fill(); ctx.fillStyle = '#3d9be9'; ctx.beginPath(); ctx.arc(0, -22, 12, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.moveTo(-14, 46); ctx.lineTo(0, 86); ctx.lineTo(14, 46); ctx.fill(); ctx.restore();
    } else if (kind === 'blocks') {
      const s = 40; for (let j = 0; j < 10; j++) for (let i = 0; i < 8; i++) { const top = 5 + Math.round(Math.sin(i * 0.9) * 1.3); ctx.fillStyle = j < top ? '#8ec5ff' : j === top ? pick(['#5fa83a', '#69b343']) : j > 8 ? pick(['#7d7d7d', '#8a8a8a']) : pick(['#8a5a34', '#7d5230', '#94643c']); ctx.fillRect(i * s, j * s, s, s); }
      ctx.fillStyle = '#ffe066'; ctx.fillRect(6 * s, s, s, s); ctx.fillStyle = '#ffffff'; ctx.fillRect(s, s, 2 * s, s);
    } else if (kind === 'animals') {
      ctx.fillStyle = '#fdf0d5'; ctx.fillRect(0, 0, w, h);
      for (const [x, y, c] of [[90, 120, '#f4a261'], [230, 150, '#2a9d8f'], [150, 290, '#e76f51']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 54, 40, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.arc(x + 44, y - 34, 24, 0, 6.3); ctx.fill(); ctx.fillRect(x - 34, y + 26, 12, 34); ctx.fillRect(x + 20, y + 26, 12, 34); ctx.fillStyle = '#1c1c1e'; ctx.beginPath(); ctx.arc(x + 52, y - 38, 3.5, 0, 6.3); ctx.fill(); }
    } else if (kind === 'calendar') {
      ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#c8553d'; ctx.fillRect(0, 0, w, 86); ctx.fillStyle = '#b9b6ad';
      for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) ctx.fillRect(22 + i * 41, 112 + j * 54, 30, 34);
    } else {
      ctx.fillStyle = kind; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(40, 60, w - 80, 26); ctx.fillRect(40, 100, w - 160, 12); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(40, 200, w - 80, 150);
    }
  }, { clamp: true });
}
export function facadeTex(wall, band) {
  return makeTex(256, (ctx, S) => {
    ctx.fillStyle = wall; ctx.fillRect(0, 0, S, S);
    for (let j = 0; j < 4; j++) {
      const y = j * 64; ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(0, y, S, 2);
      for (let i = 0; i < 4; i++) {
        const x = i * 64; ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x, y, 2, 64);
        if (i % 2) { ctx.fillStyle = band; ctx.fillRect(x + 4, y + 30, 56, 24); ctx.fillStyle = '#39464f'; ctx.fillRect(x + 8, y + 10, 48, 22); }
        else { ctx.fillStyle = rnd() < 0.2 ? '#e8d59c' : '#46545e'; ctx.fillRect(x + 12, y + 14, 40, 30); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x + 31, y + 14, 2, 30); }
      }
    }
  });
}

// ---------------------------------------------------------------- materials
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
const paints = new Map();
export function paint(color, roughness = 0.6, o = {}) {
  const key = `${new THREE.Color(color).getHexString()}|${roughness}|${JSON.stringify(o)}`;
  if (!paints.has(key)) paints.set(key, std({ color, roughness, ...o }));
  return paints.get(key);
}
export function lit(tex, o = {}) { return new THREE.MeshBasicMaterial({ map: tex, ...o }); }
const walnutT = veneer(22, 42, 25, 0.2, 6), oakT = veneer(36, 42, 63, 0.1, 4), wengeT = veneer(18, 22, 13, 0.1, 3), lightOakT = veneer(38, 38, 70, 0.08, 3);
const concreteT = mottle(512, '#5d5f62', 420, 0.03);
export const M = {
  wall: std({ color: 0xf1eee8, roughness: 0.94, bumpMap: plaster, bumpScale: 0.35 }),
  ceil: std({ color: 0xf7f6f2, roughness: 0.96 }),
  floor: std({ map: floorW.map, bumpMap: floorW.bump, bumpScale: 0.5, roughness: 0.42 }),
  tile: std({ map: floorT.map, bumpMap: floorT.bump, bumpScale: 0.8, roughness: 0.28 }),
  tileWall: std({ map: wallT.map, bumpMap: wallT.bump, bumpScale: 0.8, roughness: 0.25, side: THREE.DoubleSide }),
  paver: std({ map: paverT.map, bumpMap: paverT.bump, bumpScale: 1, roughness: 0.9 }),
  base: std({ color: 0x7a5231, roughness: 0.55 }),
  walnut: std({ map: walnutT, roughness: 0.5 }),
  oak: std({ map: oakT, roughness: 0.55 }),
  lightOak: std({ map: lightOakT, roughness: 0.55 }),
  wenge: std({ map: wengeT, roughness: 0.5 }),
  white: paint(0xf3f2ee, 0.42),
  whiteGloss: paint(0xf7f7f5, 0.18),
  ceramic: paint(0xfbfbf9, 0.12),
  anth: std({ map: concreteT, roughness: 0.66 }),
  black: paint(0x17171a, 0.45),
  blackGloss: paint(0x0b0b0d, 0.12, { metalness: 0.3 }),
  screen: paint(0x040506, 0.08, { metalness: 0.4 }),
  rubber: paint(0x202124, 0.9),
  leather: std({ color: 0x1b1b1e, roughness: 0.36, bumpMap: leatherB, bumpScale: 0.25 }),
  steel: paint(0xb9bcc0, 0.3, { metalness: 0.95 }),
  chrome: paint(0xe6e8ea, 0.08, { metalness: 1 }),
  darkMetal: paint(0x232427, 0.42, { metalness: 0.75 }),
  brass: paint(0xc9a45a, 0.3, { metalness: 0.9 }),
  frame: paint(0xf5f5f3, 0.35),
  glass: std({ color: 0xcfe4ee, roughness: 0.04, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 2 }),
  clear: std({ color: 0xffffff, roughness: 0.03, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 2.5 }),
  mirror: paint(0xffffff, 0.03, { metalness: 1, envMapIntensity: 1.4 }),
  greyFabric: std({ color: 0x70757c, roughness: 0.96, bumpMap: fabricBump(24), bumpScale: 0.5 }),
  darkFabric: std({ color: 0x2c2e33, roughness: 0.96, bumpMap: fabricBump(18), bumpScale: 0.5 }),
  bedding: std({ color: 0x484c54, roughness: 0.97, bumpMap: fabricBump(40), bumpScale: 0.3, side: THREE.DoubleSide }),
  linen: std({ color: 0xebe8e1, roughness: 0.96, bumpMap: fabricBump(30), bumpScale: 0.3, side: THREE.DoubleSide }),
  yellow: std({ color: 0xe6b73b, roughness: 0.96, bumpMap: fabricBump(30), bumpScale: 0.3, side: THREE.DoubleSide }),
  teal: paint(0x1f7480, 0.9),
  beige: std({ color: 0xbfb19b, roughness: 0.96, bumpMap: fabricBump(22), bumpScale: 0.5 }),
  blush: std({ color: 0xd9a79a, roughness: 0.97, side: THREE.DoubleSide }),
  terracotta: paint(0xa6603c, 0.85),
  soil: paint(0x3b2a1e, 1),
  stem: paint(0x5a4a32, 0.9),
  rail: paint(0x9da3a8, 0.4, { metalness: 0.85 }),
  cardboard: paint(0xb58d5c, 0.9),
  paper: paint(0xf4f1e8, 0.9),
  red: paint(0xc8402f, 0.6), blue: paint(0x2f6fb5, 0.6), green: paint(0x4b9a4b, 0.6), orange: paint(0xe8892c, 0.6), pink: paint(0xe08aa5, 0.7), navy: paint(0x24344d, 0.85),
  wicker: std({ map: TX.wicker, roughness: 0.9 }),
  grass: paint(0x5f8a4a, 1),
};
export function curtainMat(color, opacity = 1, map = TX.curtain) { return std({ color, map, roughness: 0.95, side: THREE.DoubleSide, transparent: opacity < 1, opacity, depthWrite: opacity === 1 }); }
// a material that glows in the evening (lamp shades, LED strips)
export function glowMat(on = 0xffe2b0, off = 0xe9e4d8, strength = 1.6) { const m = std({ color: off, roughness: 0.8, emissive: on, emissiveIntensity: 0 }); glows.push({ m, strength }); return m; }

// ---------------------------------------------------------------- primitives
const UP = new THREE.Vector3(0, 1, 0);
function fin(m, g, o) {
  if (o.rot) m.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
  if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (o.order) m.renderOrder = o.order;
  (g || world).add(m); return m;
}
export function G(x = 0, y = 0, z = 0, ry = 0, parent = world) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; }
export const FACE = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
// box with its bottom centre at (x, y, z)
export function B(g, w, h, d, x, y, z, mat, o = {}) {
  const geo = o.r ? new RoundedBoxGeometry(w, h, d, o.rs || 2, Math.min(o.r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y + h / 2, z); return fin(m, g, o);
}
export function C(g, r, h, x, y, z, mat, o = {}) { const m = new THREE.Mesh(new THREE.CylinderGeometry(o.rt ?? r, r, h, o.seg || 16, 1, !!o.open), mat); m.position.set(x, y + h / 2, z); return fin(m, g, o); }
export function S(g, r, x, y, z, mat, o = {}) { const n = o.seg || 14; const m = new THREE.Mesh(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), mat); m.position.set(x, y, z); return fin(m, g, o); }
export function L(g, prof, x, y, z, mat, o = {}) { const m = new THREE.Mesh(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p[0], p[1])), o.seg || 20), mat); m.position.set(x, y, z); return fin(m, g, o); }
export function R(g, a, b, r, mat, o = {}) {
  const va = new THREE.Vector3(a[0], a[1], a[2]), d = new THREE.Vector3(b[0], b[1], b[2]).sub(va), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(o.rt ?? r, r, len, o.seg || 8), mat);
  m.position.copy(va).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize());
  m.castShadow = o.cast !== false; m.receiveShadow = true; (g || world).add(m); return m;
}
export function TB(g, pts, r, mat, o = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return fin(new THREE.Mesh(new THREE.TubeGeometry(curve, o.n || pts.length * 6, r, o.seg || 8, false), mat), g, o);
}
// flat disc (or ring) facing up
export function DK(g, r, x, y, z, mat, o = {}) {
  const m = new THREE.Mesh(o.inner ? new THREE.RingGeometry(o.inner, r, o.seg || 24) : new THREE.CircleGeometry(r, o.seg || 24), mat);
  m.position.set(x, y, z); if (!o.rot) m.rotation.x = o.down ? Math.PI / 2 : -Math.PI / 2; return fin(m, g, { cast: false, ...o });
}
// upright plane facing +Z, centred at (x, y, z)
export function PL(g, w, h, x, y, z, mat, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); return fin(m, g, { cast: false, ...o }); }
// torus lying flat unless rotated
export function TR(g, R0, r, x, y, z, mat, o = {}) { const m = new THREE.Mesh(new THREE.TorusGeometry(R0, r, o.seg || 8, o.n || 20, o.arc || Math.PI * 2), mat); m.position.set(x, y, z); if (!o.rot) m.rotation.x = Math.PI / 2; return fin(m, g, o); }

// ---------------------------------------------------------------- world-space helpers
export function box(x0, y0, z0, x1, y1, z1, mat, o = {}) {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  const g = o.round ? new RoundedBoxGeometry(w, h, d, 2, Math.min(o.round, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (o.wuv) { // texture coordinates in metres, so that wall textures keep one scale everywhere
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i) + m.position.x, Y = p.getY(i) + m.position.y, Z = p.getZ(i) + m.position.z; if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, Z, Y); else if (Math.abs(n.getZ(i)) > 0.5) uv.setXY(i, X, Y); else uv.setXY(i, X, Z); }
  }
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; (o.parent || world).add(m);
  if (o.solid) collide(x0, z0, x1, z1);
  return m;
}
export function quad(pts, uvs, mat, o = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs.flat(), 2));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = !!o.recv; m.castShadow = false; if (o.order) m.renderOrder = o.order; (o.parent || world).add(m); return m;
}
export function pointIn(poly, x, z) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
  return c;
}
export function floorShape(poly, mat, y = 0) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(poly.map((p) => new THREE.Vector2(p[0], -p[1])))); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.position.y = y; m.receiveShadow = true; world.add(m); return m;
}
export const floorRect = (x0, z0, x1, z1, mat, y = 0) => floorShape([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], mat, y);

// soft dark gradients that stand in for ambient occlusion
const gradTex = makeTex(64, (ctx, S) => { const g = ctx.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(0,0,0,0.36)'); g.addColorStop(0.3, 'rgba(0,0,0,0.15)'); g.addColorStop(0.65, 'rgba(0,0,0,0.04)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.clearRect(0, 0, S, S); ctx.fillStyle = g; ctx.fillRect(0, 0, S, S); }, { clamp: true });
const blobTex = makeTex(128, (ctx, S) => { ctx.clearRect(0, 0, S, S); for (let i = 0; i < 28; i++) { const m = i / 28 * S * 0.32; ctx.fillStyle = 'rgba(0,0,0,0.045)'; ctx.beginPath(); ctx.roundRect(m, m, S - 2 * m, S - 2 * m, S * 0.18); ctx.fill(); } }, { clamp: true });
export const aoMat = new THREE.MeshBasicMaterial({ map: gradTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });
export function contact(x0, z0, x1, z1, s = 0.2, y = 0.004) {
  quad([[x0 - s, y, z1 + s], [x1 + s, y, z1 + s], [x1 + s, y, z0 - s], [x0 - s, y, z0 - s]], [[0, 0], [1, 0], [1, 1], [0, 1]], blobMat, { order: 2 });
}
// big furniture: a box that stands on the floor, blocks the way and gets a contact shadow
export function solid(x0, z0, x1, z1, h, mat, o = {}) { const m = box(x0, o.y0 || 0, z0, x1, h, z1, mat, o); if (!o.y0) contact(x0, z0, x1, z1, o.shadow ?? 0.18); collide(x0, z0, x1, z1); return m; }

// ---------------------------------------------------------------- lights that belong to objects
export function ceilingLamp(x, z, intensity = 5, r = 0.2, day = 0, rim = M.white) {
  C(null, r, 0.07, x, H - 0.07, z, rim, { cast: false, seg: 28 });
  const glow = flat(0xfff3dc); DK(null, r * 0.92, x, H - 0.072, z, glow, { down: true });
  const l = new THREE.PointLight(0xffe2bd, intensity, 9, 1.7); l.position.set(x, H - 0.3, z); world.add(l); lamps.push({ l, base: intensity, day, glow });
}
export function lampLight(x, y, z, intensity, glow = null, range = 6) { const l = new THREE.PointLight(0xffdcae, intensity, range, 1.8); l.position.set(x, y, z); world.add(l); lamps.push({ l, base: intensity, day: 0, glow }); }
