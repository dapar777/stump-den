// Interaction and missions. Mission 1: make a coffee (wash the mug, fill the portafilter, lock it in, press the button).
import { THREE } from './kit.js';

export function setupGame({ scene, camera, world, K, audio, inKitchen }) {
  const $ = (id) => document.getElementById(id);
  const el = { toast: $('toast'), prompt: $('prompt'), list: $('steps'), panel: $('mission'), done: $('done'), doneText: $('doneText'), again: $('again'), free: $('free'), cross: $('cross') };
  const mug = K.mug, mc = K.machine, gr = K.grinder, sink = K.sink, pf = mc.pf;
  const S = { held: null, busy: false, active: false, finished: false, t0: 0, mug: { at: 'home', clean: false, full: false }, pf: { at: 'machine', coffee: false } };
  for (const g of [mug.group, pf]) g.traverse((o) => { o.castShadow = false; });
  const mugHomeRot = mug.group.rotation.y;

  // ---------------------------------------------------------------- sounds (tiny synth, no files)
  const sfx = (() => {
    let noiseBuf = null;
    const ctx = () => audio();
    const noise = (c) => { if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; };
    const env = (c, g, t, a, hold, r, peak) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.linearRampToValueAtTime(0.0001, t + a + hold + r); };
    const tone = (f, d, type = 'sine', peak = 0.15, when = 0) => { const c = ctx(); if (!c) return; const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); env(c, g, t, 0.005, d * 0.4, d * 0.6, peak); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.05); };
    const hiss = (d, freq, q, peak, type = 'bandpass') => { const c = ctx(); if (!c) return; const t = c.currentTime, s = noise(c), f = c.createBiquadFilter(), g = c.createGain(); f.type = type; f.frequency.value = freq; f.Q.value = q; env(c, g, t, 0.08, d - 0.3, 0.22, peak); s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + d + 0.1); };
    return {
      click: () => tone(900, 0.06, 'square', 0.06), pick: () => tone(520, 0.08, 'triangle', 0.1), place: () => { tone(180, 0.09, 'sine', 0.2); tone(1400, 0.03, 'square', 0.03); },
      error: () => { tone(160, 0.16, 'sawtooth', 0.09); tone(120, 0.2, 'sawtooth', 0.09, 0.12); },
      water: (d) => { hiss(d, 2400, 0.6, 0.16); hiss(d, 700, 0.8, 0.08); },
      grind: (d) => { hiss(d, 1300, 2.5, 0.2); const c = ctx(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(140, t); o.frequency.linearRampToValueAtTime(190, t + 0.3); env(c, g, t, 0.1, d - 0.3, 0.2, 0.07); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.1); },
      pump: (d) => { hiss(d, 500, 1.2, 0.09, 'lowpass'); const c = ctx(); if (!c) return; const t = c.currentTime; for (const f of [50, 100, 151]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; env(c, g, t, 0.25, d - 0.6, 0.3, 0.05); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.1); } },
      win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, i * 0.13)),
    };
  })();

  // ---------------------------------------------------------------- small tween helper
  const tweens = [];
  const ease = (k) => k * k * (3 - 2 * k);
  function move(obj, pos, rot, dur) {                       // local position (Vector3) and rotation ([x,y,z]) of obj
    return new Promise((res) => { tweens.push({ obj, p0: obj.position.clone(), p1: pos.clone(), q0: obj.quaternion.clone(), q1: new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])), t: 0, dur, res }); });
  }
  const wait = (s) => new Promise((res) => { tweens.push({ t: 0, dur: s, res }); });
  const touch = document.body.classList.contains('touch');   // on a tablet the hand sits clear of the big button
  const HAND = { mug: [new THREE.Vector3(touch ? 0.06 : 0.2, touch ? -0.17 : -0.2, -0.46), [0.35, -0.5, 0]], pf: [new THREE.Vector3(touch ? 0.05 : 0.17, touch ? -0.17 : -0.2, -0.44), [0.55, 0.25, 0]] };
  async function toHand(what) { const g = what === 'mug' ? mug.group : pf; camera.attach(g); S.held = what; await move(g, HAND[what][0], HAND[what][1], 0.32); }
  async function toWorld(g, parent, pos, rot, dur = 0.35) { parent.attach(g); await move(g, pos, rot, dur); }
  const local = (parent, v) => parent.worldToLocal(v.clone());

  // ---------------------------------------------------------------- messages and the task list
  let toastT = 0;
  function say(text, bad) { el.toast.textContent = text; el.toast.hidden = false; el.toast.classList.toggle('bad', !!bad); toastT = bad ? 3.4 : 2.8; }
  const STEPS = [
    ['kitchen', 'Dojdi do kuchyně', () => S.seenKitchen],
    ['wash', 'Umyj špinavý hrnek ve dřezu', () => S.mug.clean],
    ['grind', 'Nandej kafe do páky', () => S.pf.coffee || S.mug.full],
    ['lock', 'Nasaď páku do kávovaru', () => (S.pf.coffee && S.pf.at === 'machine') || S.mug.full],
    ['cup', 'Postav hrnek pod kávovar', () => S.mug.clean && (S.mug.at === 'tray' || S.mug.full)],
    ['brew', 'Stiskni knoflík', () => S.mug.full],
    ['take', 'Vezmi si hotové kafe', () => S.finished],
  ];
  const items = STEPS.map(([id, text]) => { const li = document.createElement('li'); li.textContent = text; li.dataset.id = id; el.list.appendChild(li); return li; });
  function refreshList() { let cur = false; STEPS.forEach(([, , ok], i) => { const d = !!ok(); items[i].classList.toggle('ok', d); items[i].classList.toggle('now', !d && !cur); if (!d) cur = true; }); }

  // ---------------------------------------------------------------- things you can use
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const proxies = [];
  function proxy(id, size, at, follow) { const m = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), hitMat); m.userData = { id, follow, on: true, dynamic: true }; m.layers.set(3); if (at) m.position.copy(at); scene.add(m); proxies.push(m); return m; }
  const V = (a) => (a.isVector3 ? a : new THREE.Vector3(a[0], a[1], a[2]));
  const P = {
    mug: proxy('mug', [0.15, 0.14, 0.15], null, () => mug.group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.05, 0))),
    sink: proxy('sink', sink.size, V(sink.center).add(new THREE.Vector3(0, 0.2, 0))),
    tray: proxy('tray', [0.3, 0.16, 0.2], mc.tray.clone().add(new THREE.Vector3(0, 0.06, 0.02))),
    pf: proxy('pf', [0.1, 0.09, 0.26], null, () => pf.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -0.03, 0.09))),
    head: proxy('head', [0.2, 0.12, 0.22], mc.head.clone().add(new THREE.Vector3(0, -0.02, 0.03))),
    button: proxy('button', [0.075, 0.075, 0.06], mc.buttonPos.clone()),
    grinder: proxy('grinder', [0.2, 0.44, 0.34], gr.center.clone().add(new THREE.Vector3(0, 0, 0.04))),
    home: proxy('home', [0.24, 0.1, 0.24], mug.home.clone().add(new THREE.Vector3(0, 0.03, 0))),
  };
  function label(id) {
    const h = S.held;
    if (id === 'mug') return h ? 'Máš plné ruce' : S.mug.full ? 'Vzít hotové kafe' : S.mug.clean ? 'Vzít čistý hrnek' : 'Vzít špinavý hrnek';
    if (id === 'sink') return h === 'mug' ? (S.mug.clean ? 'Hrnek už je čistý' : 'Umýt hrnek') : 'Dřez';
    if (id === 'tray') return h === 'mug' ? (S.mug.clean ? 'Postavit hrnek pod kávovar' : 'Postavit hrnek (je špinavý)') : 'Kávovar';
    if (id === 'pf') return h ? 'Máš plné ruce' : 'Vyndat páku';
    if (id === 'head') return 'Nasadit páku';
    if (id === 'button') return 'Stisknout knoflík';
    if (id === 'grinder') return h === 'pf' ? (S.pf.coffee ? 'V páce už kafe je' : 'Nandat kafe do páky') : 'Mlýnek na kávu';
    if (id === 'home') return 'Odložit hrnek';
    return '';
  }
  function enabled(id) {
    if (S.busy) return false;
    if (id === 'mug') return S.mug.at !== 'hand';
    if (id === 'pf') return S.pf.at === 'machine';
    if (id === 'head') return S.held === 'pf';
    if (id === 'home') return S.held === 'mug';
    if (id === 'tray') return S.mug.at !== 'tray';
    return true;
  }
  async function use(id) {
    if (S.busy || !enabled(id)) return;
    const h = S.held;
    S.busy = true;
    try {
      if (id === 'mug') {
        if (h) { say('Máš plné ruce. Nejdřív odlož, co držíš.', true); sfx.error(); return; }
        if (S.mug.at === 'tray' && mcBrewing) return;
        sfx.pick(); S.mug.at = 'hand'; await toHand('mug');
        if (S.mug.full && S.active && !S.finished) finish();
        else if (!S.mug.clean) say('Fuj, ten hrnek je špinavý. Umyj ho ve dřezu.');
      } else if (id === 'home') {
        sfx.place(); await toWorld(mug.group, world, mug.home, [0, mugHomeRot, 0]); S.held = null; S.mug.at = 'home';
      } else if (id === 'sink') {
        if (h !== 'mug') { say(h === 'pf' ? 'Páku mýt nemusíš. Umýt potřebuje hrnek.' : 'Nejdřív si vezmi hrnek.'); sfx.click(); return; }
        if (S.mug.clean) { say('Hrnek už je čistý.'); return; }
        const sp = V(sink.spout), under = new THREE.Vector3(sp.x, sink.bottom + 0.1, sp.z);
        await toWorld(mug.group, world, under, [0.5, 0, 0.3], 0.4);
        sink.stream.visible = true; const top = sp.y, bot = under.y + 0.03; sink.stream.scale.set(1, top - bot, 1); sink.stream.position.set(sp.x, (top + bot) / 2, sp.z);
        sfx.water(2.6); S.washing = 0;
        await wait(1.5); mug.body.material = mug.clean; mug.handle.material = mug.clean; mug.dregs.visible = false;
        await wait(1.0); sink.stream.visible = false; S.washing = null; S.mug.clean = true;
        await toHand('mug'); say('Hrnek je čistý.'); sfx.pick();
      } else if (id === 'tray') {
        if (h !== 'mug') { say(h === 'pf' ? 'Páka patří nahoru do hlavy kávovaru.' : 'Sem patří hrnek.'); sfx.click(); return; }
        if (!S.mug.clean) { say('Do špinavého hrnku to nejde! Nejdřív ho umyj ve dřezu.', true); sfx.error(); return; }
        sfx.place(); await toWorld(mug.group, world, mc.tray, [0, -0.6, 0]); S.held = null; S.mug.at = 'tray';
      } else if (id === 'pf') {
        if (h) { say('Máš plné ruce. Nejdřív odlož hrnek.', true); sfx.error(); return; }
        if (mcBrewing) return;
        sfx.click(); S.pf.at = 'hand'; pf.position.y -= 0.0; await move(pf, pf.position.clone().add(new THREE.Vector3(0, -0.03, 0)), [0, 0.7, 0], 0.18); await toHand('pf');
        if (!S.pf.coffee) say('Páka je prázdná. Nandej do ní kafe u mlýnku.');
      } else if (id === 'grinder') {
        if (h !== 'pf') { say(h === 'mug' ? 'Kafe se mele do páky, ne do hrnku.' : 'Nejdřív vyndej páku z kávovaru.'); sfx.click(); return; }
        if (S.pf.coffee) { say('V páce už kafe je.'); return; }
        await toWorld(pf, world, gr.fill, [0, 0, 0], 0.4);
        sfx.grind(1.7); gr.ground.visible = true; const y1 = gr.chuteY, y0 = gr.fill.y; gr.ground.scale.set(1, y1 - y0, 1); gr.ground.position.set(gr.fill.x, (y0 + y1) / 2, gr.fill.z);
        await wait(0.9); mc.puck.visible = true; await wait(0.8); gr.ground.visible = false; S.pf.coffee = true;
        await toHand('pf'); say('Kafe je v páce. Nasaď ji do kávovaru.');
      } else if (id === 'head') {
        const g = mc.group, target = local(g, mc.head);
        g.attach(pf); await move(pf, target.clone().add(new THREE.Vector3(0, -0.03, 0)), [0, 0.7, 0], 0.35); sfx.click(); await move(pf, target, [0, 0, 0], 0.2); sfx.place();
        S.held = null; S.pf.at = 'machine';
        if (!S.pf.coffee) say('Páka je nasazená, ale je prázdná.');
      } else if (id === 'button') {
        sfx.click(); mc.button.position.z -= 0.004; setTimeout(() => { mc.button.position.z += 0.004; }, 160);
        if (S.pf.at !== 'machine') { say('V kávovaru chybí páka.', true); sfx.error(); return; }
        if (!S.pf.coffee) { say('V páce není kafe. Nandej ho u mlýnku.', true); sfx.error(); return; }
        if (S.mug.at !== 'tray') { say('Pod kávovarem není hrnek.', true); sfx.error(); return; }
        if (S.mug.full) { say('Hrnek už je plný.'); return; }
        mcBrewing = true; sfx.pump(5.2); await wait(0.9);
        for (const s of mc.streams) s.visible = true; mug.coffee.visible = true; S.pour = 0;
        await wait(4.0); for (const s of mc.streams) s.visible = false; S.pour = null; S.mug.full = true; S.pf.coffee = false; mc.puck.visible = false; mcBrewing = false;
        say('Kafe je hotové! Vezmi si hrnek.'); sfx.pick();
      }
    } finally { S.busy = false; refreshList(); }
  }
  let mcBrewing = false;
  function finish() {
    S.finished = true; sfx.win(); refreshList();
    const s = Math.round((performance.now() - S.t0) / 1000);
    el.doneText.textContent = `Kafe sis uvařil za ${Math.floor(s / 60)} min ${s % 60} s. Dobrou chuť!`;
    setTimeout(() => { el.done.hidden = false; if (document.exitPointerLock) try { document.exitPointerLock(); } catch (e) { /* not locked */ } }, 900);
  }
  function reset() {
    tweens.length = 0; S.held = null; S.busy = false; S.finished = false; S.seenKitchen = false; mcBrewing = false; S.washing = null; S.pour = null;
    S.mug = { at: 'home', clean: false, full: false }; S.pf = { at: 'machine', coffee: false };
    world.attach(mug.group); mug.group.position.copy(mug.home); mug.group.rotation.set(0, mugHomeRot, 0);
    mug.body.material = mug.dirty; mug.handle.material = mug.dirty; mug.dregs.visible = true; mug.coffee.visible = false; mug.coffee.position.y = 0.016;
    mc.group.attach(pf); pf.position.copy(local(mc.group, mc.head)); pf.rotation.set(0, 0, 0); mc.puck.visible = false;
    sink.stream.visible = false; gr.ground.visible = false; for (const s of mc.streams) s.visible = false;
    S.t0 = performance.now(); el.done.hidden = true; refreshList();
  }
  el.again.addEventListener('click', () => { reset(); S.active = true; el.panel.hidden = false; });
  el.free.addEventListener('click', () => { el.done.hidden = true; S.active = false; el.panel.hidden = true; });

  // ---------------------------------------------------------------- aiming
  const ray = new THREE.Raycaster(); ray.far = 1.9; ray.layers.set(3);
  const centre = new THREE.Vector2(0, 0);
  function pickAt(ndc) {
    for (const p of proxies) { if (p.userData.follow) p.position.copy(p.userData.follow()); p.updateMatrixWorld(); }
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(proxies.filter((p) => enabled(p.userData.id)), false);
    return hits.length ? hits[0].object.userData.id : null;
  }
  function useCentre() { const id = pickAt(centre); if (id) { use(id); return true; } return false; }
  function useAt(x, y) { const id = pickAt(new THREE.Vector2(x / window.innerWidth * 2 - 1, -(y / window.innerHeight) * 2 + 1)); if (id) { use(id); return true; } return false; }

  // marker above the next thing to do
  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.035), new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0.9, depthTest: false })); marker.renderOrder = 10; marker.userData.dynamic = true; marker.layers.set(1); scene.add(marker);
  function nextTarget() {
    if (!S.active || S.finished || S.busy) return null;
    const h = S.held, wp = (g, dy) => g.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, dy, 0));
    if (!S.seenKitchen) return new THREE.Vector3(-1.6, 1.25, -2.2);
    if (!S.mug.clean) return h === 'mug' ? V(sink.spout).add(new THREE.Vector3(0, 0.12, 0)) : h === 'pf' ? mc.head.clone().add(new THREE.Vector3(0, 0.26, 0)) : wp(mug.group, 0.2);
    if (h === 'mug' && !S.mug.full) return mc.tray.clone().add(new THREE.Vector3(0, 0.22, 0.02));
    if (S.mug.full) return wp(mug.group, 0.2);
    if (!S.pf.coffee) return h === 'pf' ? gr.center.clone().add(new THREE.Vector3(0, 0.3, 0)) : wp(pf, 0.12).add(new THREE.Vector3(0, 0, 0.12));
    if (S.pf.at !== 'machine') return mc.head.clone().add(new THREE.Vector3(0, 0.26, 0));
    if (S.mug.at !== 'tray') return wp(mug.group, 0.2);
    return mc.buttonPos.clone().add(new THREE.Vector3(0, 0.07, 0.03));
  }

  let clock = 0;
  function update(dt) {
    clock += dt;
    for (let i = tweens.length - 1; i >= 0; i--) {
      const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.dur);
      if (w.obj) { w.obj.position.lerpVectors(w.p0, w.p1, ease(k)); w.obj.quaternion.slerpQuaternions(w.q0, w.q1, ease(k)); }
      if (k >= 1) { tweens.splice(i, 1); w.res(); }
    }
    if (S.held && !S.busy) { const g = S.held === 'mug' ? mug.group : pf; g.position.y = HAND[S.held][0].y + Math.sin(clock * 2.2) * 0.004; }
    if (S.washing != null) { S.washing += dt; mug.group.rotation.y += dt * 4; sink.stream.material.opacity = 0.45 + Math.sin(clock * 40) * 0.1; }
    if (S.pour != null) { S.pour += dt; const lvl = 0.016 + Math.min(1, S.pour / 4) * 0.064; mug.coffee.position.y = lvl; const topL = mc.spoutY, botL = mc.tray.y - mc.group.position.y + lvl; for (const s of mc.streams) { s.scale.set(1, Math.max(0.01, topL - botL), 1); s.position.y = (topL + botL) / 2; } }
    mc.btnMat.emissiveIntensity = mcBrewing ? 1.6 + Math.sin(clock * 14) * 0.6 : (S.pf.at === 'machine' && S.pf.coffee && S.mug.at === 'tray' && !S.mug.full ? 1.2 + Math.sin(clock * 5) * 0.7 : 0.5);
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) el.toast.hidden = true; }
    if (S.active && !S.seenKitchen && inKitchen()) { S.seenKitchen = true; refreshList(); say('Na lince u dřezu stojí špinavý hrnek.'); }
    const id = pickAt(centre);
    if (id) { el.prompt.textContent = label(id); el.prompt.hidden = false; el.cross.classList.add('hot'); } else { el.prompt.hidden = true; el.cross.classList.remove('hot'); }
    const t = nextTarget(); marker.visible = !!t;
    if (t) { marker.position.copy(t); marker.position.y += Math.sin(clock * 3) * 0.02; marker.rotation.y = clock * 2; const d = camera.position.distanceTo(t); marker.scale.setScalar(Math.max(1, d * 0.8)); }
  }
  function start() { reset(); S.active = true; el.panel.hidden = false; }
  refreshList();
  return { update, useCentre, useAt, start, reset, state: S, use };
}
