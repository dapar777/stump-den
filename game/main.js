// "Náš byt" – first-person game in the flat. Entry point: jingle on the loading screen, world build, player, interface.
// Units: metres. X = east, Z = south, Y = up.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { createJingle } from './jingle.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view'), splash = $('splash'), startEl = $('start');
const query = new URLSearchParams(location.search);
const mobile = window.matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent) || query.has('lite');
const pause = (ms = 16) => new Promise((r) => setTimeout(r, ms));
if (mobile) document.body.classList.add('touch');

// ---------------------------------------------------------------- sound
let ac = null;
function audio() { return ac && ac.state === 'running' ? ac : null; }
function wakeAudio() {
  try { if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ac = new AC(); } if (ac && ac.state === 'suspended') { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); } } catch (e) { ac = null; }
  return ac;
}

// ---------------------------------------------------------------- renderer and scene
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('loadText').textContent = 'Tohle zařízení neumí 3D grafiku (WebGL), hra se nespustí.'; throw e; }
let pixelRatio = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
renderer.setPixelRatio(pixelRatio);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(66, 1, 0.05, 900); camera.rotation.order = 'YXZ';
scene.add(camera);

let kit, outside, game, hemi, sun, evening = false, merged = [0, 0], mirrorCount = 0;
let D, colliders = [], pointIn = () => false;
const sources = [], pool = [];

// One mesh per material instead of thousands of small ones: the flat never changes, so this only saves draw calls.
function mergeGeometries(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  for (const g of list) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return out;
}
function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const groups = new Map(), gone = [];
  root.traverse((m) => {
    if (!m.isMesh || m.isInstancedMesh || Array.isArray(m.material)) return;
    for (let p = m; p; p = p.parent) if (p.userData && p.userData.dynamic) return;   // things the player can move stay separate
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(m.matrixWorld);
    const key = `${m.material.uuid}|${m.castShadow ? 1 : 0}${m.receiveShadow ? 1 : 0}|${m.renderOrder}`;
    if (!groups.has(key)) groups.set(key, { m, list: [] });
    groups.get(key).list.push(g); gone.push(m);
  });
  for (const m of gone) { m.parent.remove(m); m.geometry.dispose(); }
  let count = 0;
  for (const { m, list } of groups.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(list), m.material); mesh.castShadow = m.castShadow; mesh.receiveShadow = m.receiveShadow; mesh.renderOrder = m.renderOrder; root.add(mesh); count++;
    for (const g of list) g.dispose();
  }
  return [gone.length, count];
}

// Depth pre-pass: solid things write depth first, so the costly lighting runs once per pixel.
// Layer 0 = solid single-sided, layer 2 = solid double-sided, layer 1 = see-through things and mirrors, layer 3 = invisible helpers.
function sortLayers(root) {
  root.traverse((o) => {
    if (!o.isMesh || o.layers.mask !== 1) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (o.isReflector || m.transparent || m.alphaTest > 0 || m.depthWrite === false) o.layers.set(1);
    else if (m.side === THREE.DoubleSide) o.layers.set(2);
  });
}
const preFront = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const preDouble = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
function renderFrame() {
  renderer.autoClear = true; camera.layers.set(0); scene.overrideMaterial = preFront; renderer.render(scene, camera);
  renderer.autoClear = false; camera.layers.set(2); scene.overrideMaterial = preDouble; renderer.render(scene, camera);
  camera.layers.set(0); camera.layers.enable(1); camera.layers.enable(2); scene.overrideMaterial = null; renderer.render(scene, camera);
  renderer.autoClear = true;
}

function applyLight() {
  sun.visible = !evening; outside.clouds.visible = !evening;
  for (const s of sources) { s.now = evening ? s.night : s.day; if (s.glow) s.glow.color.set(s.now > 0 ? 0xfff3dc : 0xcfcdc6); }
  for (const g of kit.glows) g.m.emissiveIntensity = evening ? g.strength : 0;
  if (evening) { outside.paintSky(0x0b1226, 0x2a3350); hemi.intensity = 0.06; hemi.color.set(0x7f93c8); scene.environmentIntensity = 0.1; renderer.toneMappingExposure = 1.15; scene.fog = new THREE.Fog(0x1a2238, 60, 480); }
  else { outside.paintSky(0x5f9be0, 0xdfeaf5); hemi.intensity = mobile ? 0.75 : 0.5; hemi.color.set(0xdbe7ff); scene.environmentIntensity = 0.4; renderer.toneMappingExposure = 1.12; scene.fog = new THREE.Fog(0xdfeaf5, 120, 560); }
  renderer.shadowMap.needsUpdate = true; lightClock = 1;
}
let lightClock = 1;
function assignLights(dt) {                                // a fixed pool of lights follows the nearest lamps and windows
  lightClock += dt; if (lightClock < 0.25) return; lightClock = 0;
  for (const s of sources) s.d = s.now > 0 ? (s.pos.x - pos.x) ** 2 + (s.pos.z - pos.z) ** 2 : Infinity;
  const near = sources.filter((s) => s.d < Infinity).sort((a, b) => a.d - b.d);
  pool.forEach((l, i) => { const s = near[i]; if (s) { l.position.copy(s.pos); l.color.set(s.color); l.intensity = s.now; l.distance = s.range; } else l.intensity = 0; });
}

async function build() {
  const say = (t) => { $('loadText').textContent = t; };
  say('Načítám byt…'); await pause(30);
  kit = await import('./kit.js'); ({ D, colliders, pointIn } = kit); scene.add(kit.world); await pause();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  (await import('./shell.js')).buildShell(); await pause();
  say('Stěhuju nábytek…'); (await import('./rooms.js')).furnish(); await pause();
  const K = (await import('./coffee.js')).buildCoffee(); await pause();
  say('Rozsvěcím…'); outside = await import('./outside.js'); outside.buildOutside(scene); await pause();
  merged = mergeStatic(kit.world); await pause();
  // real mirrors on a computer; on a tablet a plain shiny surface, because every mirror draws the flat once more
  for (const mi of kit.mirrors) {
    const r = mobile ? new THREE.Mesh(new THREE.PlaneGeometry(mi.w, mi.h), kit.M.mirror)
      : new Reflector(new THREE.PlaneGeometry(mi.w, mi.h), { textureWidth: Math.round(512 * Math.min(1.6, Math.max(0.6, mi.w))), textureHeight: Math.round(512 * Math.min(2, Math.max(0.6, mi.h))), color: 0xf2f4f4, multisample: 4, clipBias: 0.002 });
    r.position.set(mi.x, mi.y, mi.z); r.rotation.y = mi.ry; scene.add(r); mirrorCount++;
  }
  hemi = new THREE.HemisphereLight(0xdbe7ff, 0xb89f80, 0.5); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xfff0d8, 4.6);
  const centre = new THREE.Vector3(1.5, 0, 3.6);
  sun.position.copy(centre).add(new THREE.Vector3(0.72, 0.5, 0.36).normalize().multiplyScalar(45)); sun.target.position.copy(centre);
  sun.castShadow = true; sun.shadow.mapSize.set(mobile ? 2048 : 4096, mobile ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 5, far: 90 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);
  // lamps become entries for the light pool; daylight spilling in through the windows is added on computers
  kit.world.updateMatrixWorld(true);
  for (const o of kit.lamps) { sources.push({ pos: o.l.getWorldPosition(new THREE.Vector3()), color: o.l.color.getHex(), range: o.l.distance || 8, day: o.base * o.day, night: o.base * 1.5, glow: o.glow }); if (o.l.parent) o.l.parent.remove(o.l); }
  if (!mobile) for (const [x, z, i] of [[-1.45, -3.0, 5], [3.9, -3.0, 5], [5.7, -2.7, 6], [5.7, 0.35, 6], [5.7, 3.8, 7], [5.7, 9.3, 8], [-2.8, 3.9, 6]]) sources.push({ pos: new THREE.Vector3(x, 1.55, z), color: 0xe8f0ff, range: 7.5, day: i, night: 0 });
  for (let i = 0; i < (mobile ? 4 : 10); i++) { const l = new THREE.PointLight(0xffe2bd, 0, 8.5, 1.75); scene.add(l); pool.push(l); }
  pos.set(0.53, EYE, kit.T - 1.0);
  game = (await import('./game.js')).setupGame({ scene, camera, world: kit.world, K, audio, inKitchen: () => current && current.id === 'kuchyn' && pos.x < 1.05 });
  sortLayers(scene);
  applyLight(); resize(); step(0); assignLights(1); await pause();
  renderer.compile(scene, camera); await pause();
  renderFrame();
}

// ---------------------------------------------------------------- player
const EYE = 1.62, R = 0.2;
const pos = new THREE.Vector3(0.53, EYE, 5.2);
let yaw = 0, pitch = 0, bob = 0;
const keys = new Set(), stick = { x: 0, y: 0 };
function blocked(x, z) {
  for (const c of colliders) { const nx = Math.max(c[0], Math.min(x, c[2])), nz = Math.max(c[1], Math.min(z, c[3])); if ((x - nx) ** 2 + (z - nz) ** 2 < R * R) return true; }
  return false;
}
function step(dt) {
  let f = -stick.y, s = stick.x;
  if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) s += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) s -= 1;
  const len = Math.hypot(f, s);
  if (len > 0.05) {
    const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 3.4 : 1.7) * Math.min(1, len) * dt;
    const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) / len * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) / len * sp;
    if (!blocked(pos.x + dx, pos.z)) pos.x += dx;
    if (!blocked(pos.x, pos.z + dz)) pos.z += dz;
    bob += sp * 5.5;
  }
  camera.position.set(pos.x, EYE + Math.sin(bob) * 0.012, pos.z); camera.rotation.set(pitch, yaw, 0);
}
function look(dx, dy, k = 0.0023) { yaw -= dx * k; pitch = Math.max(-1.35, Math.min(1.35, pitch - dy * k)); }

// ---------------------------------------------------------------- interface
const hintEl = $('hint'), roomEl = $('room'), mapEl = $('map'), stickEl = $('stick'), knobEl = $('knob');
let started = false, locked = false;
function tryLock() { if (mobile) return; try { const p = canvas.requestPointerLock && canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* the viewer may refuse: dragging still works */ } }
function begin(withMission) {
  wakeAudio(); started = true; startEl.hidden = true; document.body.classList.add('playing'); canvas.focus(); tryLock();
  if (withMission) game.start(); else { game.reset(); game.state.active = false; $('mission').hidden = true; }
  if (!mobile) { hintEl.hidden = false; setTimeout(() => { hintEl.hidden = true; }, 6000); }
}
$('go').addEventListener('click', () => begin(true));
$('walk').addEventListener('click', () => begin(false));
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === canvas; if (locked) hintEl.hidden = true; });
let down = null;
canvas.addEventListener('mousedown', () => { if (!started) return; if (locked) { game.useCentre(); return; } down = { moved: 0 }; });
window.addEventListener('mouseup', (e) => { if (down && down.moved < 6 && started && !locked) { if (!game.useAt(e.clientX, e.clientY)) tryLock(); } down = null; });
window.addEventListener('mousemove', (e) => { if (!started) return; if (locked) look(e.movementX, e.movementY); else if (down) { down.moved += Math.abs(e.movementX) + Math.abs(e.movementY); look(-e.movementX, -e.movementY, 0.004); } });
window.addEventListener('keydown', (e) => {
  if (!started) return; keys.add(e.code);
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if ((e.code === 'KeyE' || e.code === 'KeyF' || e.code === 'Space' || e.code === 'Enter') && !e.repeat) game.useCentre();
  if (e.code === 'KeyM') toggleMap(); if (e.code === 'KeyL') toggleLight();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());
function toggleMap() { mapEl.hidden = !mapEl.hidden; }
function toggleLight() { evening = !evening; applyLight(); $('btnLight').textContent = evening ? 'Den' : 'Večer'; }
$('btnMap').addEventListener('click', toggleMap);
$('btnLight').addEventListener('click', toggleLight);
$('btnFull').addEventListener('click', () => { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* not allowed here */ } });
$('use').addEventListener('click', () => { if (started) game.useCentre(); });
// touch: drag to look, tap a thing to use it, stick to walk
let lookId = null, lastT = null, tap = null, stickId = null;
canvas.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; lookId = t.identifier; lastT = [t.clientX, t.clientY]; tap = { t: performance.now(), moved: 0 }; }, { passive: true });
canvas.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) if (t.identifier === lookId) { const dx = t.clientX - lastT[0], dy = t.clientY - lastT[1]; if (tap) tap.moved += Math.abs(dx) + Math.abs(dy); look(-dx, -dy, 0.005); lastT = [t.clientX, t.clientY]; } e.preventDefault(); }, { passive: false });
canvas.addEventListener('touchend', (e) => { for (const t of e.changedTouches) if (t.identifier === lookId) { lookId = null; if (started && tap && tap.moved < 14 && performance.now() - tap.t < 350) game.useAt(t.clientX, t.clientY); tap = null; } }, { passive: true });
function stickMove(t) { const r = stickEl.getBoundingClientRect(), half = r.width / 2; let x = (t.clientX - r.left - half) / (half * 0.7), y = (t.clientY - r.top - half) / (half * 0.7); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; knobEl.style.transform = `translate(${x * half * 0.6}px, ${y * half * 0.6}px)`; }
stickEl.addEventListener('touchstart', (e) => { stickId = e.changedTouches[0].identifier; stickMove(e.changedTouches[0]); e.preventDefault(); }, { passive: false });
stickEl.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) if (t.identifier === stickId) stickMove(t); e.preventDefault(); }, { passive: false });
const stickEnd = (e) => { for (const t of e.changedTouches) if (t.identifier === stickId) { stickId = null; stick.x = stick.y = 0; knobEl.style.transform = ''; } };
stickEl.addEventListener('touchend', stickEnd); stickEl.addEventListener('touchcancel', stickEnd);

// minimap and room name
const mctx = mapEl.getContext('2d');
let current = null, lastRoom = '';
function drawMap() {
  const MS = mapEl.width / 17, MX = 6 - (kit.XW - kit.E - 2) * MS, MZ = 6 - (kit.YN - kit.E - 2) * MS;
  mctx.clearRect(0, 0, mapEl.width, mapEl.height);
  mctx.fillStyle = 'rgba(247,245,240,0.16)'; for (const b of D.balconies) mctx.fillRect(MX + b[0] * MS, MZ + b[1] * MS, (b[2] - b[0]) * MS, (b[3] - b[1]) * MS);
  for (const r of D.rooms) { mctx.beginPath(); r.poly.forEach((p, i) => (i ? mctx.lineTo(MX + p[0] * MS, MZ + p[1] * MS) : mctx.moveTo(MX + p[0] * MS, MZ + p[1] * MS))); mctx.closePath(); mctx.fillStyle = r === current ? 'rgba(127,182,238,0.75)' : 'rgba(247,245,240,0.5)'; mctx.fill(); }
  const px = MX + pos.x * MS, pz = MZ + pos.z * MS;
  mctx.fillStyle = '#F2A33A'; mctx.beginPath(); mctx.moveTo(px - Math.sin(yaw) * 9, pz - Math.cos(yaw) * 9); mctx.lineTo(px + Math.cos(yaw) * 4.5, pz - Math.sin(yaw) * 4.5); mctx.lineTo(px - Math.cos(yaw) * 4.5, pz + Math.sin(yaw) * 4.5); mctx.closePath(); mctx.fill();
}
function whereAmI() {
  current = D.rooms.find((r) => pointIn(r.poly, pos.x, pos.z)) || null;
  let name = current ? current.name : (D.balconies.some((b) => pos.x > b[0] && pos.x < b[2] && pos.z > b[1] && pos.z < b[3]) ? 'Balkon' : '');
  if (current && current.id === 'kuchyn') name = pos.x > 1.05 ? 'Jídelna' : 'Kuchyň';
  if (name && name !== lastRoom) { roomEl.textContent = name; lastRoom = name; }
}

// ---------------------------------------------------------------- loop
function resize() { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize);
let lastTime = performance.now(), frames = 0, slow = 0, sampled = 0;
function tick() {
  const now = performance.now(), raw = (now - lastTime) / 1000, dt = Math.min(0.05, raw) * (window.__warp || 1); lastTime = now;
  step(started ? dt : 0); whereAmI(); assignLights(dt); game.update(dt); outside.clouds.position.x += dt * 0.4;
  renderFrame();
  if (!mapEl.hidden && frames % 3 === 0) drawMap();
  frames++;
  // slow device: render fewer pixels rather than stutter
  if (started && !window.__fixed && frames > 30) { sampled++; if (raw > 0.034) slow++; if (sampled === 90) { if (slow > 55 && pixelRatio > 0.7) { pixelRatio = Math.max(0.7, pixelRatio - 0.25); renderer.setPixelRatio(pixelRatio); resize(); } sampled = 0; slow = 0; } }
  requestAnimationFrame(tick);
}

// ---------------------------------------------------------------- start-up: the jingle plays while the flat is being built
const jingle = createJingle($('splashArt'));
let introStarted = false;
async function intro() {
  if (introStarted) return; introStarted = true;
  $('begin').hidden = true;
  const skip = new Promise((r) => { $('skip').addEventListener('click', r); });
  const played = jingle.play(ac);
  await pause(450);
  try { await build(); } catch (e) { $('loadText').textContent = 'Hru se nepodařilo načíst: ' + (e && e.message ? e.message : e); throw e; }
  $('loadText').hidden = true; $('skip').hidden = false; window.__built = true;
  await Promise.race([played, skip]);
  jingle.stop();
  splash.classList.add('out'); setTimeout(() => { splash.hidden = true; }, 600);
  startEl.hidden = false; lastTime = performance.now(); tick(); window.__ready = true;
}
wakeAudio();
if (audio() || query.has('auto')) intro();
else {
  $('begin').hidden = false;
  $('begin').addEventListener('click', () => { wakeAudio(); setTimeout(intro, 60); });
  if (ac) ac.addEventListener('statechange', () => { if (ac.state === 'running' && !introStarted) intro(); });
}

// test hooks
window.__view = (x, z, yawDeg, pitchDeg = 0) => { pos.x = x; pos.z = z; yaw = yawDeg * Math.PI / 180; pitch = pitchDeg * Math.PI / 180; started = true; window.__fixed = true; startEl.hidden = true; document.body.classList.add('playing'); };
window.__evening = (v) => { evening = v; applyLight(); };
window.__blocked = blocked;
window.__game = () => game;
window.__stats = () => ({ merged, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, lights: sources.length, colliders: colliders.length, mirrors: mirrorCount });
