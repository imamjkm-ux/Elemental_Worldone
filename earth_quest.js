/* earth_quest.js - V2.16.0: SIX AWAKENINGS, BAB 3: EARTH (THAROK). Quest earth_00..earth_09, boss 3 fase,
   Three Heartroots, Earth Awakening (J.Pre.grant), keruntuhan kuil, portal hitam, transisi Bab 4.
   Save: hanya S.st.q, S.st.flags (es_*) dan S.st.cuts. Muat setelah earth_world.js. */
(function boot(n) {
'use strict';
const J = window.JKM, T = window.THREE, S = J && J.Story, E = J && J.Earth;
if (!(E && E.spawnMon && S.addQuest && S.defCut && S.spawnBoss && S.BOSSES && J.Pre && J.Fire32 && J.VFX)) { if ((n || 0) < 900) setTimeout(() => boot((n || 0) + 1), 100); return; }
if (E.quest) return; E.quest = true;
const C = S.C, G = J.Game, P = C.Player, St = J.rpg.Stats, M = E.map, EM = J.EarthM, K = S.K, TAU = Math.PI * 2, hyp = Math.hypot;
const { fl, setf, toast, snd, lam, glow, add, geo, box } = E;
const F = M.FLOOR, at = id => S.sitePos(id), vfx = () => J.VFX;

/* ---------- UI: gaya sama dengan objektif/pesan Bab 1-2, warna bumi ---------- */
let cssDone = false, obj = null, msg = null, msgT = 0;
function css() { if (cssDone) return; cssDone = true; const s = document.createElement('style');
  s.textContent = '#es34{position:fixed;top:calc(env(safe-area-inset-top,0px) + 92px);left:50%;transform:translateX(-50%);z-index:61;width:max-content;max-width:min(76vw,360px);box-sizing:border-box;pointer-events:none;text-align:center;white-space:pre-line;font:800 13px/1.45 system-ui,sans-serif;color:#eafff2;background:rgba(8,22,14,.86);border:1px solid #4fdc90;border-radius:10px;padding:6px 12px}'
    + '#es34msg{position:fixed;top:calc(env(safe-area-inset-top,0px) + 188px);left:50%;transform:translateX(-50%);z-index:61;width:max-content;max-width:min(76vw,360px);box-sizing:border-box;pointer-events:none;text-align:center;font:700 13px/1.4 system-ui,sans-serif;color:#fff;background:rgba(8,22,14,.9);border:1px solid #4fdc90;border-radius:10px;padding:8px 12px}'
    + '@media (orientation:portrait){#es34{top:calc(env(safe-area-inset-top,0px) + 300px)}#es34msg{top:calc(env(safe-area-inset-top,0px) + 392px)}}'
    + 'body.cutscene #es34,body.cutscene #es34msg{display:none!important}'
    + '#es34card{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:24px;box-sizing:border-box;background:rgba(3,10,6,.86);color:#eafff2;font:600 15px/1.5 system-ui,sans-serif}'
    + '#es34card.dark{background:#000}#es34card h2{margin:0;font:900 26px/1.2 system-ui,sans-serif;letter-spacing:2px;color:#8dffc0}#es34card h3{margin:0;font:800 16px system-ui,sans-serif;color:#ffe29a}'
    + '#es34card button{margin-top:10px;min-width:170px;padding:12px 22px;border-radius:12px;border:1px solid #4fdc90;background:#12402a;color:#fff;font:800 14px system-ui,sans-serif}';
  document.head.appendChild(s); }
function ui(text) { css(); if (!obj) { obj = document.createElement('div'); obj.id = 'es34'; document.body.appendChild(obj); } if (!text) { obj.style.display = 'none'; return; } if (obj.textContent !== text) obj.textContent = text; obj.style.display = 'block'; }
E.note = function (text, secs) { css(); if (!msg) { msg = document.createElement('div'); msg.id = 'es34msg'; document.body.appendChild(msg); } msg.textContent = text; msg.style.display = 'block'; msgT = secs || 5; };
const note = E.note;
function card(html, cls, done) { css(); const old = document.getElementById('es34card'); if (old) old.remove(); const d = document.createElement('div'); d.id = 'es34card'; if (cls) d.className = cls; d.innerHTML = html; const b = document.createElement('button'); b.textContent = 'LANJUT'; d.appendChild(b); document.body.appendChild(d); C.UI.setModal('earth34'); b.onclick = () => { d.remove(); if (C.UI.modal === 'earth34') C.UI.setModal(null); if (done) done(); }; }
E.card = card;

/* ---------- Arsip Memori ---------- */
J.Fire32.archive.extra.push(
  ['es_tabread', 'E-1 · Prasasti Tiga Segel', 'Yang tertanam lebih dulu (Benih), lalu yang mencengkeram tanah (Akar), terakhir yang bernapas (Daun).'],
  ['es_c', 'E-2 · Lambang Penjaga', 'Tiga penjaga memandang satu hati. Selama mereka saling memandang, kuil tetap berdiri.'],
  ['es_cr', 'E-3 · Keseimbangan', 'Keseimbangan bukan diam, tetapi mengalir: air ke tanah, tanah ke akar, akar kembali ke air.']);

/* ---------- boss Tharok ---------- */
S.BOSSES.tharok = { name: 'THAROK', title: 'GUARDIAN OF EARTH', base: 'golem', hp: 4600, dmg: 58, guard: .14, scale: .95, tint: 0x35e08a, range: 4.5, kit: [['slam'], ['slam'], ['slam']], phases: [.66, .33], bar: 0x35e08a, exp: 0, gold: [0, 0], custom: true,
  build: () => { const g = EM.tharok(); return { group: g, mats: g.userData.mats, parts: {} }; } };
const bl0 = S.bossLine; S.bossLine = function (id) { if (id === 'tharok') return; return bl0 && bl0.apply(this, arguments); };
const boss = () => S.bossM && S.bossM.bossId === 'tharok' ? S.bossM : null;
let atk = null, cool = 2, seq = 0, clock = 0, pressure = 4;
const fx = [];                                   // efek sementara {o, t, life, tick}
function effect(o, life, tick) { G.scene.add(o); fx.push({ o, t: 0, life, tick }); return o; }
/* V2.17.0: efek batu & akar */
let stoneM = null;
const stoneMat = () => stoneM || (stoneM = new T.MeshLambertMaterial({ color: 0x84898a, map: EM.stoneTexture(), flatShading: true, emissive: 0x0e0f0e }));
const rock = (x, y, z, s, seed) => { const o = new T.Mesh(EM.rockGeo(1 + (seed || 0) % 5), stoneMat()); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set(seed, seed * 2.3, seed * .7); o.userData.noOccl = true; return o; };
function debris(x, z, n, spread, size) { const g = new T.Group(), list = [];
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = spread * (.4 + Math.random() * .6), o = rock(x, F + .4, z, size * (.5 + Math.random() * .7), i + 1); g.add(o); list.push({ o, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 5 + Math.random() * 6 }); }
  effect(g, 1.1, k => { const t = k * 1.1; list.forEach(d => { d.o.position.set(x + d.vx * t, Math.max(F + .15, F + .4 + d.vy * t - 9 * t * t), z + d.vz * t); d.o.rotation.x += .12; }); }); }
function pillar(x, z, h) { const g = new T.Group(); g.position.set(x, F, z);
  [[0, 0, .72, h], [.55, .25, .34, h * .55], [-.45, -.35, .28, h * .42]].forEach((a, i) => { const m = new T.Mesh(EM.spikeGeo(1 + i), stoneMat()); m.position.set(a[0], 0, a[1]); m.scale.set(a[2], a[3], a[2]); m.rotation.set(a[1] * .25, i * 2 + x, -a[0] * .25); m.userData.noOccl = true; g.add(m); });
  g.scale.y = .01; effect(g, 1.4, k => { g.scale.y = Math.max(.01, Math.min(1, k * 7) - Math.max(0, k - .72) * 3.4); });
  debris(x, z, 4, 3, .18); }
/* akar besar menyembur dari tanah lalu melengkung mencengkeram */
let rootM = null;
const rootMat = () => rootM || (rootM = new T.MeshLambertMaterial({ color: 0x5b4028, vertexColors: true, map: EM.barkTexture(), emissive: 0x100a04 }));
let graspGeos = null;
function erupt(x, z, rad) {
  if (!graspGeos) graspGeos = [3, 11, 29].map(s => EM.rootGeo([[0, -.4, 0], [.3, 1.3, .1], [-.15, 2.5, -.1], [-1.1, 3.1, 0], [-1.7, 2.4, .1]], .42, { seed: s, seg: 14, branches: 3 }));
  const g = new T.Group(); g.position.set(x, F, z);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + x, m = new T.Mesh(graspGeos[i % 3], rootMat()); m.position.set(Math.cos(a) * rad * .75, 0, Math.sin(a) * rad * .75); m.rotation.y = -a; m.scale.setScalar(.8 + (i % 3) * .18); m.userData.noOccl = true; g.add(m); }
  g.scale.y = .02; effect(g, 1.9, k => { g.scale.y = Math.max(.02, Math.min(1, k * 6) - Math.max(0, k - .75) * 4); g.rotation.y = Math.sin(k * 9) * .07; });
  debris(x, z, 8, 4, .2); }
/* Worldbreaker: retakan tanah + bongkahan terlempar + debu */
let crackG = null, crackM = null;
function impact(x, z, rad) {
  crackM = crackM || new T.MeshBasicMaterial({ color: 0x120c06, transparent: true, opacity: .9, depthWrite: false });
  const g = new T.Group(); g.position.set(x, F + .07, z); const m = crackM.clone();
  for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + Math.random() * .4, px = 0, pz = 0;
    for (let k = 0; k < 4; k++) { const L = rad / 4 * (.8 + Math.random() * .4), s = new T.Mesh(geo.box, m); a += (Math.random() - .5) * .8; s.position.set(px + Math.sin(a) * L / 2, 0, pz + Math.cos(a) * L / 2); s.scale.set(.5 - k * .1, .04, L * 1.08); s.rotation.y = a; px += Math.sin(a) * L; pz += Math.cos(a) * L; g.add(s); } }
  effect(g, 2.6, k => { m.opacity = .9 * (1 - Math.max(0, k - .6) * 2.5); });
  debris(x, z, 20, rad * .9, .55);
  vfx().burst(x, F + .5, z, { n: 40, speed: 9, life: 1.2, s0: 2.2, s1: .3, c0: 0xb8a888, c1: 0x4a4236 }); S.shake(.8, .9); }
let prison = null;
function freePrison() { if (!prison) return; prison.cols.forEach(c => { const i = E.map && E.props ? E.props.indexOf(c) : -1; if (i >= 0) E.props.splice(i, 1); }); G.scene.remove(prison.g); S.removeInter('es_prison'); prison = null; }
function makePrison() { if (prison) return; const g = new T.Group(), p = { x: P.pos.x, z: P.pos.z }, cols = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = p.x + Math.cos(a) * 2.1, z = p.z + Math.sin(a) * 2.1; [[.55, .95], [1.55, .8], [2.35, .6]].forEach((q, k) => g.add(rock(x, F + q[0], z, q[1], i * 3 + k + 1))); cols.push(E.addCol(x, z, .75)); }
  g.position.y = -2.6; const born = effect(new T.Group(), .25, k => { g.position.y = -2.6 * (1 - k); }); void born; debris(p.x, p.z, 8, 4, .25);
  G.scene.add(g); prison = { g, cols, hp: 3, t: 6 };
  S.addInter({ id: 'es_prison', x: p.x, z: p.z, r: 3, realm: 'sanctuary', label: 'HANTAM DINDING BATU', fn: () => { if (!prison) return; prison.hp--; snd(null, 'hit'); if (prison.hp <= 0) { freePrison(); toast('Kurungan batu hancur!'); } else note('Kurungan retak (' + (3 - prison.hp) + '/3).', 2); } });
  note('Stone Prison! Hantam dinding batu 3 kali (atau tunggu runtuh).', 3); }
const fwd = (o, a, d) => ({ x: o.x + Math.sin(a) * d, z: o.z + Math.cos(a) * d });
const A = (o, p) => Math.atan2(p.x - o.x, p.z - o.z);
const circle = (p, r) => ({ t: 'c', x: p.x, z: p.z, r });
const ATK = E.ATK = {
  titan: { name: 'Titan Slam', pose: 'slam', wind: 1.1, rec: .9, dmg: 1.1, waves: 2, zones: (b, p, i) => [i ? { t: 'r', x: b.x, z: b.z, r0: 8, r: 14 } : circle(fwd(b, A(b, p), 3.5), 7.5)] },
  fist: { name: 'Seismic Fist', pose: 'fist', wind: .95, rec: .8, dmg: 1, waves: 2, zones: (b, p, i) => (i ? [-.45, 0, .45] : [0]).map(o => ({ t: 'b', x: b.x, z: b.z, a: A(b, p) + o, len: 28, w: 1.9 })) },
  spikes: { name: 'Earth Spikes', pose: 'spikes', wind: .95, rec: .7, dmg: .8, waves: 5, zones: (b, p) => [circle(p, 2.5), circle({ x: p.x + 4.5, z: p.z - 2.5 }, 2), circle({ x: p.x - 4.5, z: p.z + 2.5 }, 2)] },
  boulder: { name: 'Boulder Throw', pose: 'throw', wind: 1.1, rec: .9, dmg: 1.3, boulder: true, waves: 3, zones: (b, p) => [circle(p, 3.4)] },
  grasp: { name: "Nature's Grasp", pose: 'grasp', wind: 1.1, rec: .7, dmg: .7, col: 0x7aff4a, waves: 2, zones: (b, p) => [circle(p, 3)], hit: () => { E.root_(1.1, .45); note('Akar menangkapmu!', 2); } },
  whirl: { name: 'Root Whirlwind', pose: 'whirl', wind: 1.2, rec: 1, dmg: 1.15, col: 0x7aff4a, whirl: true, zones: b => [circle(b, 9.5)] },
  prison: { name: 'Stone Prison', pose: 'prison', wind: 1.3, rec: .9, dmg: .5, zones: (b, p) => [circle(p, 2.6)], hit: makePrison },
  roar: { name: 'Ancient Roar', pose: 'roar', wind: 1.5, rec: .9, dmg: 1.1, col: 0x4affa0, zones: b => [circle(b, 12)] },
  breaker: { name: 'Worldbreaker', pose: 'break', wind: 1.7, rec: 1.6, dmg: 1.4, waves: 3, col: 0xffb03a, zones: (b, p, i) => [i === 0 ? circle(b, 8) : { t: 'r', x: b.x, z: b.z, r0: i === 1 ? 8 : 14, r: i === 1 ? 14 : 24 }] }
};
const ROT = { 1: ['titan', 'fist', 'spikes', 'boulder', 'grasp'], 2: ['grasp', 'whirl', 'spikes', 'prison', 'roar', 'fist', 'breaker', 'boulder'] };
function endAtk() { if (atk && atk.extra) atk.extra.forEach(o => G.scene.remove(o)); atk = null; }
function mkZones(def, b, i) { return def.zones(b.pos, P.pos, i).map(z => Object.assign({}, z)); }
function volley(b) { const a = atk, d = a.def, zones = mkZones(d, b, a.wave);
  zones.forEach((z, i) => E.telegraph(z, a.wave ? Math.max(.75, d.wind * .55) : d.wind, () => {
    if (atk !== a || b.dead) return;
    const dmg = b.def.dmg * d.dmg; if (E.hit(z, dmg) && d.hit) d.hit();
    if (z.t === 'b') { for (let k = 2; k < z.len; k += 3) pillar(z.x + Math.sin(z.a) * k, z.z + Math.cos(z.a) * k, 1.8); }
    else if (d === ATK.spikes) pillar(z.x, z.z, 3.4);
    else if (d === ATK.grasp) erupt(z.x, z.z, z.r);
    else if (d === ATK.breaker && z.t === 'c') impact(z.x, z.z, z.r + 3);
    else if (d === ATK.breaker) { for (let k = 0; k < 14; k++) { const q = k / 14 * TAU + a.wave, rr = (z.r0 + z.r) / 2; pillar(z.x + Math.cos(q) * rr, z.z + Math.sin(q) * rr, 2.4); } S.shake(.5, .6); }
    else if (d === ATK.titan || d === ATK.boulder) { if (z.t === 'c') { debris(z.x, z.z, 12, z.r, .42); vfx().ringWave(z.x, z.z, 1, Math.min(22, z.r), 0xc9a468, .7); } else for (let k = 0; k < 12; k++) { const q = k / 12 * TAU, rr = (z.r0 + z.r) / 2; debris(z.x + Math.cos(q) * rr, z.z + Math.sin(q) * rr, 1, 1.5, .4); } }
    else vfx().ringWave(z.x, z.z, 1, Math.min(22, z.r), d.col || 0xc9a468, .7);
    if (i === 0) { vfx().burst(z.x, F + .6, z.z, { n: 18, speed: 5, life: .8, s0: .9, s1: .05, c0: 0xa89878, c1: 0x5a5040 }); S.shake(.2, .4); snd(null, 'boom');
      if (++a.wave < (d.waves || 1)) volley(b); else { a.done = true; a.t = 0; } }
  }, d.col));
}
function startAtk(name, b) {
  const d = ATK[name]; atk = { name, def: d, wave: 0, t: 0, done: false, extra: [] }; b.heading = A(b.pos, P.pos); E.last = name;
  note(d.name + '!', 1.6); snd(name === 'roar' ? 'vo_hum' : null, name === 'roar' ? 'roar' : null);
  if (d.boulder) { const r = rock(0, 0, 0, 1.5, 2); const from = { x: b.pos.x, z: b.pos.z }, to = { x: P.pos.x, z: P.pos.z }; effect(r, d.wind, k => { r.position.set(from.x + (to.x - from.x) * k * k, F + 6 + Math.sin(k * Math.PI) * 4 - k * k * 5.6, from.z + (to.z - from.z) * k * k); r.rotation.x += .1; }); }
  if (d.whirl) { const g = new T.Group(); g.position.set(b.pos.x, F + .7, b.pos.z);
    const arm = E.whirlGeo || (E.whirlGeo = EM.rootGeo([[1.2, 0, 0], [3.6, .5, 1.4], [6, -.1, 2.1], [8, .4, 1.5], [9.4, 0, -.2]], .6, { seed: 7, seg: 22, branches: 4 }));
    for (let i = 0; i < 5; i++) { const o = new T.Mesh(arm, rootMat()); o.rotation.y = i / 5 * TAU; o.userData.noOccl = true; g.add(o); }
    let spin = .05; effect(g, d.wind + .9, k => { spin = Math.min(.28, spin + .004); g.rotation.y += spin; g.scale.setScalar(Math.min(1, .25 + k * 3)); g.children.forEach((o, i) => { o.rotation.x = Math.sin(k * 30 + i) * .08; }); }); atk.extra.push(g); }
  volley(b);
}
E.startAtk = n => { const b = boss(); if (b) { endAtk(); E.clearTele(); startAtk(n, b); } };

/* Three Heartroots */
const HR = [['hr_life', 'es_hl', 'Heartroot of Life', 0xffd27a], ['hr_nature', 'es_hn', 'Heartroot of Nature', 0x7aff4a], ['hr_balance', 'es_hb', 'Heartroot of Balance', 0x55d8ff]];
const hearts = E.hearts = new T.Group(); hearts.visible = false; E.root.add(hearts);
const H = {};
HR.forEach(h => { const p = at(h[0]), g = new T.Group(); g.position.set(p.x, F, p.z); hearts.add(g);
  E.rootLine(g, [[-1.8, 0, .6], [-.6, 1.2, 0], [0, 2.2, -.4], [.7, 1.2, 0], [1.9, 0, .7]], .28, 0x5b4028);
  const core = add(g, geo.oct, glow(h[3], .5), 0, 2.6, -.4); core.scale.set(.7, 1, .7); const beam = add(g, geo.cyl, glow(h[3], .14), 0, 7, -.4); beam.scale.set(.5, 9, .5); H[h[1]] = { core, beam }; });
const LIFE = [['life_benih', 'BENIH', 0xffd27a, 1], ['life_akar', 'AKAR', 0xc89a5a, 2], ['life_daun', 'DAUN', 0x7dff8a, 3]];
const lifeObj = LIFE.map(l => { const p = at(l[0]); const o = add(hearts, geo.oct, glow(l[2], .45), p.x, F + 1.4, p.z); o.scale.set(.45, .2 + l[3] * .2, .45); return o; });
const sprObj = [1, 2, 3].map(i => { const p = at('spr' + i), good = i === 3; const pool = add(hearts, geo.cyl, glow(good ? 0x6fdcff : 0x9a4aff, .7), p.x, F + .12, p.z); pool.scale.set(1.2, .08, 1.2);
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; add(hearts, geo.sph, lam(good ? 0xffe9f4 : 0x3a2a30, good ? 0x403038 : 0), p.x + Math.cos(a) * 1.35, F + .25, p.z + Math.sin(a) * 1.35).scale.set(.22, good ? .22 : .08, .22); } return pool; });
const balObj = [1, 2, 3].map(i => { const p = at('bal' + i); add(hearts, geo.cyl, lam(0x8a8f86), p.x, F + 1.1, p.z - .9).scale.set(.45, 2.2, .45);
  const mark = add(hearts, geo.tor, glow(0xffd27a, .9), p.x, F + 1.7, p.z - .9); mark.rotation.x = Math.PI / 2; mark.scale.setScalar(.95);   // tanda level seimbang
  const orb = add(hearts, geo.oct, glow(0x55d8ff, .9), p.x, F + 1.7, p.z - .9); orb.scale.setScalar(.6); return orb; });
const p3 = () => S.isActive('earth_07') && fl('es_p3') && !fl('es_hearts') && inside3();
const inside3 = () => E.inside() && E.rowOf() >= 70;
let lifeStep = 0, lifeMiss = 0, bal = [1, 3, 3];
function heartDone(flag, text) { setf(flag); snd('li_charge'); note(text, 4); const p = at(HR.find(h => h[1] === flag)[0]); vfx().ringWave(p.x, p.z, 1, 9, 0x35e08a, 1); if (fl('es_hl') && fl('es_hn') && fl('es_hb')) { setf('es_hearts'); } }
const act = (id, site, label, on, fn) => { const p = at(site); S.addInter({ id, x: p.x, z: p.z, r: 2.4, realm: 'sanctuary', label, on: () => p3() && on(), fn }); };
LIFE.forEach((l, i) => act('es_' + l[0], l[0], 'AKTIFKAN KRISTAL ' + l[1], () => !fl('es_hl') && lifeStep <= i, () => {
  if (i !== lifeStep) { lifeStep = 0; lifeMiss++; snd(null, 'hit'); note('Urutan salah, kristal padam. Ikuti urutan segel kuil: BENIH → AKAR → DAUN.', 5); return; }
  lifeStep++; snd('li_charge'); if (lifeStep >= 3) heartDone('es_hl', 'Heartroot of Life menyala.'); else note('Kristal ' + l[1] + ' menyala (' + lifeStep + '/3).', 2.5); }));
[1, 2, 3].forEach(i => act('es_spr' + i, 'spr' + i, 'AMBIL AIR SUMBER', () => !fl('es_hn') && !fl('es_water'), () => {
  if (i !== 3) { snd(null, 'hit'); St.hurt(Math.round(St.maxHp * .06)); note('Sumber ini mati! Cari air jernih yang dikelilingi bunga hidup.', 4); return; }
  setf('es_water'); snd('li_charge'); note('Air Kehidupan terambil. Siramkan ke Heartroot of Nature (timur).', 5); }));
act('es_hrn', 'hr_nature', 'SIRAM JALUR AKAR', () => !fl('es_hn') && fl('es_water'), () => heartDone('es_hn', 'Jalur akar terbuka. Heartroot of Nature menyala.'));
[1, 2, 3].forEach(i => act('es_bal' + i, 'bal' + i, 'ATUR PILAR ENERGI', () => !fl('es_hb'), () => {
  bal[i - 1] = bal[i - 1] % 3 + 1; bal[i % 3] = bal[i % 3] % 3 + 1; snd(null, 'hit'); if (bal.every(v => v === 2)) heartDone('es_hb', 'Ketiga pilar seimbang. Heartroot of Balance menyala.'); else note('Pilar ' + i + ': level ' + bal[i - 1] + ' · pilar berikutnya ikut naik. Samakan ketiganya di cincin emas (level 2).', 3); }));

/* boss: tahap 3 tidak bisa dilukai; HP tidak boleh habis sebelum Heartroots */
const hu0 = C.Monsters.hurt; C.Monsters.hurt = function (m, d) {
  if (m && m.bossId === 'tharok') {
    if (m.sb.phase >= 3) { if (clock - (m.warn || 0) > 2.5) { m.warn = clock; note('Tharok terlindungi akar. Nyalakan ketiga Heartroot!', 2.5); } return; }
    const floor = m.maxHp * .28; if (d && d.amount && m.hp - d.amount * 2 < floor) arguments[1] = Object.assign({}, d, { amount: Math.max(1, Math.floor((m.hp - floor) / 2)) });
  }
  return hu0.apply(this, arguments); };
const bp0 = S.bossPhase; S.bossPhase = function (m, ph) { const r = bp0 && bp0.apply(this, arguments);
  if (m && m.bossId === 'tharok') {
    endAtk(); E.clearTele(); freePrison(); cool = 3; seq = 0;
    if (!St.dead) { St.hp = ph >= 3 ? St.maxHp : Math.min(St.maxHp, St.hp + St.maxHp * .4); if (C.UI.refresh) C.UI.refresh(); }
    if (ph === 2) { S.bark('THAROK', 'Alam kehilangan keseimbangannya. Rasakan amarahnya!', 4); note("FASE 2 · Nature's Wrath. HP-mu pulih sebagian.", 4); }
    else { startP3(m); }
    snd('vo_rift', 'roar'); }
  return r; };
function startP3(m) { setf('es_p3'); lifeStep = 0; bal = [1, 3, 3]; pressure = 5; m.status = {}; S.bark('THAROK', 'Aku... tidak bisa menghentikannya sendiri. Akar-akarnya mengamuk!', 5); note('FASE 3 · The Final Balance. Tharok tidak bisa dilukai: nyalakan tiga Heartroot.', 7); }

function spawnTharok() {
  const p = at('es_boss'), m = S.spawnBoss('tharok', p, 'earth34', { lv: 14 }); m.radius = 2.2; m.heading = 0; m.sb.t = 999; atk = null; cool = 2.5; seq = 0;
  if (fl('es_p3')) { m.sb.phase = 3; m.hp = m.maxHp * .3; startP3(m); }
  return m;
}
function removeTharok() { const m = boss(); if (m) S.removeBoss(m); endAtk(); E.clearTele(); freePrison(); }
E.onDeath = () => { removeTharok(); lifeStep = 0; setf('es_water', false); };

const an0 = S.animate; S.animate = function (m) {
  if (m.bossId !== 'tharok') return an0.apply(this, arguments);
  const d = atk && atk.def, g = m.group;
  EM.poseTharok(g, clock, m.moving ? 'walk' : (atk && !atk.done ? d.pose : 'idle'), atk ? Math.min(1, atk.t / d.wind) : 0, m.flash > 0);
  if (g.userData.stepped) { S.shake(.13, .22); vfx().burst(m.pos.x, F + .3, m.pos.z, { n: 9, speed: 3.5, life: .6, s0: .9, s1: .1, c0: 0xb8a888, c1: 0x6a6050 }); snd(null, 'hit'); }
};

function fight(dt) {
  const m = boss(); const wantBoss = (S.isActive('earth_06') || (S.isActive('earth_07') && !fl('es_hearts'))) && inside3() && S.st.cuts.tharok_meet;
  if (!m) { if (wantBoss && !St.dead && !S.busy()) spawnTharok(); return; }
  if (m.dead) return;
  if (!inside3() || St.dead) { removeTharok(); return; }
  m.sb.t = 99; m.sb.cast = null; m.stunT = Math.max(m.stunT, .2); m.moving = false;
  if (m.sb.phase >= 3) { m.status = {}; if (m.hp < m.maxHp * .25) m.hp = m.maxHp * .28; }
  if (S.busy() || m.riseT > 0) return;
  if (m.sb.phase >= 3) {   // tekanan ringan selama Heartroots
    m.heading = A(m.pos, P.pos); pressure -= dt;
    if (pressure <= 0) { pressure = 2.8; [circle(P.pos, 2.2), circle({ x: P.pos.x + Math.sin(clock * 2.3) * 4.5, z: P.pos.z + Math.cos(clock * 2.3) * 4.5 }, 2.2)].forEach(z => E.telegraph(z, 1.25, () => { if (!boss()) return; if (E.hit(z, m.def.dmg * .6) && fl('es_water') && !fl('es_hn')) { setf('es_water', false); note('Air Kehidupan tumpah! Ambil lagi dari sumber jernih.', 4); } pillar(z.x, z.z, 2.6, 0x5b4028); }, 0x7aff4a)); }
    return;
  }
  const dx = P.pos.x - m.pos.x, dz = P.pos.z - m.pos.z, d = hyp(dx, dz);
  if (atk) { atk.t += dt; if (atk.done && atk.t > atk.def.rec) { endAtk(); cool = m.sb.phase === 2 ? .25 : .4; } return; }
  m.heading = Math.atan2(dx, dz);
  cool -= dt;
  if (m.sb.phase <= 2) { pressure -= dt; if (pressure <= 0) { pressure = m.sb.phase === 2 ? 2.6 : 4.2; const z = circle(P.pos, 2.4); E.telegraph(z, 1.15, () => { if (!boss()) return; E.hit(z, m.def.dmg * .6); pillar(z.x, z.z, 2.8); }, 0xc9a468); } }
  if (d > 7 && cool > .1) { const v = 3.1 * dt, nx = m.pos.x + dx / d * v, nz = m.pos.z + dz / d * v, c = M.cell(nx, nz); if (!E.solid(c[0], c[1])) { m.pos.x = nx; m.pos.z = nz; m.moving = true; } }
  if (cool <= 0) { const L = ROT[m.sb.phase] || ROT[1]; startAtk(L[seq++ % L.length], m); }
}

/* ---------- boneka Tharok untuk sinematik ---------- */
let pup = null, pupAct = 'idle', pupK = 0;
function puppet(on) { if (on && !pup) { pup = EM.tharok(); pup.scale.setScalar(.95); G.scene.add(pup); } if (!pup) return pup; const p = at('es_boss'); pup.visible = on; pup.position.set(p.x, F, p.z); pup.rotation.set(0, 0, 0); if (on) { pup.userData.pieces.forEach(o => o.position.copy(o.userData.rest)); pup.userData.eyes.forEach(e => e.visible = true); pup.userData.plates.forEach((pl, i) => pl.position.x = (i ? 1 : -1) * .34); } return pup; }
function dropPuppet() { if (pup) { G.scene.remove(pup); pup = null; } }
const rocks = new T.Group(); rocks.visible = false; G.scene.add(rocks);
for (let i = 0; i < 22; i++) { const o = add(rocks, geo.oct, lam(i % 3 ? 0x767c74 : 0x5b4028), 0, 0, 0); o.userData.s = .5 + (i % 4) * .28; o.scale.setScalar(o.userData.s); }
let asm = null, grab = null, collapse = null, dissolve = null;

/* ---------- sinematik ---------- */
const sc = (a, b, la, lb) => ({ a, b, la, lb });
const L = (w, t) => [w, t];
const shot = (d, o, cam, sub, extra) => Object.assign({ d, o, cam, sub }, extra || {});
S.defCut('earth_whisper', { mood: 'calm', aura: true, shots: [
  shot(5, 'p', { orb: { a0: 0, a1: 1.2, r: 6, h: 2.4, lh: 1.6 } }, L('???', 'Air telah mengalir bersamamu. Kini... dengarkan akar-akar di barat.')),
  shot(5, 'p', { orb: { a0: 1.4, a1: 2.6, r: 6, h: 2.6, lh: 1.6 } }, L('???', 'Di Pulau Hutan ada tempat yang lupa bagaimana caranya tumbuh.'))
], fin: () => { S.st.cuts.earth_whisper = true; E.introCard = true; } });

function grabFx(on) { if (on) { const g = new T.Group(); G.scene.add(g); const p = { x: P.pos.x, z: P.pos.z }; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; E.rootLine(g, [[Math.cos(a) * 5, -.5, Math.sin(a) * 5], [Math.cos(a) * 3, 1.5, Math.sin(a) * 3], [Math.cos(a + 1) * 1.2, 2.6, Math.sin(a + 1) * 1.2], [Math.cos(a + 2) * .5, 3.6, Math.sin(a + 2) * .5]], .2, 0x5b4028); } g.position.set(p.x, F - 4, p.z); grab = { g, t: 0, x: p.x, z: p.z }; snd(null, 'boom'); }
  else if (grab) { G.scene.remove(grab.g); if (P.model) P.model.position.set(P.pos.x, P.pos.y, P.pos.z); grab = null; } }
S.defCut('tharok_meet', { mood: 'tense', shots: [
  shot(3.5, 'sp:es_center', sc([7, 3, 11], [6, 4, 9], [0, 1.5, 0], [0, 3, 0]), L('', 'Akar-akar besar tiba-tiba bergerak...'), { on: () => grabFx(true), shake: .25 }),
  shot(4, 'sp:es_tree', sc([10, 4, 18], [4, 5, 14], [0, 4, 0], [0, 5, 0]), L('', 'Pohon kuno bergetar. Batu-batu terangkat dari tanah.'), { on: () => { asm = { t: 0 }; rocks.visible = true; }, shake: .3 }),
  shot(4.5, 'sp:es_boss', sc([9, 3, 12], [5, 4, 10], [0, 3, 0], [0, 4, 0]), L('', 'Akar dan batu menyatu menjadi satu tubuh raksasa.'), { on: () => { const g = puppet(true); g.userData.eyes.forEach(e => e.visible = false); asm = { t: 0, build: true }; g.userData.pieces.forEach((o, i) => { o.position.set(o.userData.rest.x + Math.sin(i * 2.4) * 6, -3 - (i % 3), o.userData.rest.z + Math.cos(i * 1.7) * 6); }); } }),
  shot(3.5, 'sp:es_boss', sc([1.5, 5, 7], [.5, 5, 5.5], [0, 4.4, 0], [0, 4.5, 0]), L('', 'Dadanya menyala. Mata Emerald terbuka.'), { on: () => { asm = null; rocks.visible = false; const g = puppet(true); if (g) g.userData.eyes.forEach(e => e.visible = true); vfx().flash('#7dffb0', .3, .5); snd('li_charge'); } }),
  shot(3, 'sp:es_boss', sc([8, 2, 13], [8, 3, 13], [0, 3, 0], [0, 2.5, 0]), L('', 'THAROK turun dengan hentakan besar!'), { on: () => { grabFx(false); pupAct = 'break'; dissolve = null; const p = at('es_boss'); vfx().ringWave(p.x, p.z, 2, 18, 0x35e08a, 1.2); S.shake(.45, 1); snd('meteor_hit', 'boom'); } }),
  ...['Siapa yang berani memasuki tempat suci ini?', 'Sudah begitu lama... kehidupan di tempat ini kehilangan keseimbangannya.', 'Aku telah menjaga tempat ini melewati zaman demi zaman.', 'Namun, mengapa energi Eternal Nexus kembali terasa?', 'Tunggu... energi itu...', 'Keturunan Guardian?', 'Jika kau benar-benar pewaris mereka, buktikan bahwa kau mampu memahami arti keseimbangan!']
    .map((t, i) => shot(i === 6 ? 5.5 : 4, 'sp:es_boss', i % 2 ? sc([3, 4.6, 8], [2, 4.8, 7], [0, 4.2, 0], [0, 4.4, 0]) : sc([-5, 3, 11], [-3, 3.5, 10], [0, 3.6, 0], [0, 4, 0]), L('THAROK', t), { on: () => { pupAct = 'talk'; } }))
], fin: () => { asm = null; rocks.visible = false; grabFx(false); dropPuppet(); S.st.cuts.tharok_meet = true; } });

S.defCut('earth_calm', { mood: 'light', shots: [
  shot(4, 'sp:es_center', sc([0, 12, 22], [0, 10, 18], [0, 2, 0], [0, 2, -4]), L('', 'Ketiga Heartroot menyala. Akar yang mengamuk mulai tenang.'), { on: () => { removeTharok(); puppet(true); pupAct = 'idle'; hearts.visible = true; } }),
  shot(4, 'sp:es_boss', sc([5, 3, 11], [3, 3.5, 9], [0, 3, 0], [0, 3, 0]), L('', 'Energi Emerald kembali stabil. Tharok berhenti menyerang, kristal di dadanya terbuka.'), { on: () => { pupAct = 'calm'; pupK = 0; snd('li_charge'); } }),
  shot(3.5, 'sp:es_boss', sc([-3, 3.5, 8], [-2, 3.5, 7], [0, 3.2, 0], [0, 3.2, 0]), L('THAROK', 'Aku... mulai mengerti...')),
  shot(3.5, 'sp:es_boss', sc([2, 3.5, 8], [1, 3.6, 7], [0, 3.2, 0], [0, 3.2, 0]), L('THAROK', 'Kau tidak datang untuk mengambil kehidupan...')),
  shot(4.5, 'sp:es_boss', sc([0, 4, 10], [0, 4, 9], [0, 3, 0], [0, 3, 0]), L('THAROK', 'Kau datang untuk mengembalikan keseimbangan.'))
], fin: () => { removeTharok(); setf('es_calm'); S.st.cuts.earth_calm = true; } });

function give() {
  const own = St.pre && St.pre.own && St.pre.own.earth;
  if (!own && J.Pre.grant('earth') === false) return false;
  if (!fl('earth_given')) { setf('earth_given'); setf('guardian_earth_done'); if (!S.st.title) S.st.title = 'Penjaga Keseimbangan'; E.awakenCard = true; }
  return true;
}
E.give = give;
const awakenCard = () => card('<h2>EARTH AWAKENED</h2><h3>Element Unlocked — 3/6</h3><h3>EARTH ELEMENT</h3><div>The Power of Life and Balance</div><div style="opacity:.75;font-size:13px">Pilih Tanah lewat bar elemen.</div>');
S.defCut('earth_awaken', { mood: 'light', aura: true, shots: [
  shot(4, 'sp:es_boss', sc([4, 3, 10], [2, 3, 9], [0, 2.8, 0], [0, 3, 0]), L('', 'Tharok mengakui kemampuanmu. Energi Earth muncul dari tubuhnya.'), { on: () => { puppet(true); pupAct = 'calm'; pupK = 1; } }),
  shot(4, 'sp:es_boss', sc([-3, 3.5, 9], [-2, 3.5, 8], [0, 3, 0], [0, 3, 0]), L('THAROK', 'Kini... aku mempercayakan kekuatan ini kepadamu.')),
  shot(5, 'sp:es_boss', sc([0, 4, 10], [0, 4, 9], [0, 3, 0], [0, 3, 0]), L('THAROK', 'Lindungilah kehidupan. Jangan biarkan keseimbangan dunia kembali hancur.')),
  shot(6, 'p', { orb: { a0: 0, a1: 3.2, r: 6, h: 2.4, lh: 1.4 } }, L('', 'Tubuh Tharok menjadi energi hijau, berputar mengelilingimu, lalu masuk ke dalam dirimu.'), { on: () => { dissolve = { t: 0 }; snd('li_charge'); vfx().flash('#7dffb0', .25, .6); } })
], fin: () => { dissolve = null; dropPuppet(); give(); S.st.cuts.earth_awaken = true; } });

S.defCut('earth_collapse', { mood: 'dark', shots: [
  shot(3, 'p', sc([5, 3, 8], [5, 3, 8], [0, 1.4, 0], [0, 1.4, 0]), L('', 'DUUM!! Suara hentakan besar. Kuil bergetar hebat.'), { on: () => { collapse = { t: 0 }; snd('meteor_hit', 'boom'); }, shake: .5 }),
  shot(4, 'sp:es_center', sc([10, 8, 16], [8, 7, 13], [0, 4, -4], [0, 2, -4]), L('', 'Batu berjatuhan. Akar-akar mengering. Kristal mulai padam.'), { shake: .4 }),
  shot(3, 'p', sc([1.5, 2.4, 5], [1, 2.2, 4.4], [0, 1.6, 0], [0, 1.6, 0]), L('KAU', 'Apa yang terjadi?!')),
  shot(4.5, 'sp:es_tree', sc([4, 5, 13], [1, 4, 9], [0, 3, 3], [0, 3, 3]), L('', 'Tempat kristal Emerald kini kosong. Tulisan kuno retak, lantai mulai runtuh.'), { shake: .5, on: () => snd(null, 'boom') }),
  shot(4, 'p', sc([0, 6, 11], [0, 5, 10], [0, 1, -4], [0, 1, -4]), L('', 'Inti energi kuil telah berpindah ke dalam tubuhmu.'))
], fin: () => { setf('es_collapse'); S.st.cuts.earth_collapse = true; } });

/* V2.18.0: kamera mengikuti dari belakang, ruang menggelap, distorsi, pemain menghilang */
let pw = null;
const pwReset = () => { if (P.model) P.model.scale.set(1, 1, 1); P.parts.legL.rotation.x = P.parts.legR.rotation.x = 0; pw = null; };
S.defCut('earth_portal', { mood: 'dark', shots: [
  shot(5, 'sp:es_portal', sc([1.2, 3, 10], [.6, 2.8, 5.5], [0, 2, 0], [0, 2.2, 0]), L('???', 'Perjalananmu belum berakhir...'), { on: () => { const p = at('es_portal'); P.pos.set(p.x, F, p.z + 5.2); P.heading = Math.PI; pw = { p }; }, each: k => { if (!pw) return; P.pos.set(pw.p.x, F, pw.p.z + 5.2 - k * 4.4); P.heading = Math.PI; const w = Math.sin(k * 26) * .55; P.parts.legL.rotation.x = w; P.parts.legR.rotation.x = -w; const sc2 = G.scene.fog; if (sc2) { sc2.near = 26 * (1 - k); sc2.far = 120 - k * 100; } } }),
  shot(3, 'sp:es_portal', sc([0, 2.8, 5.5], [0, 2.4, 3.4], [0, 2.2, 0], [0, 2.4, 0]), L('', 'Ruang di sekitarmu terpelintir. Kau melangkah masuk.'), { on: () => { snd('vo_rift', 'whoosh'); }, each: k => { if (!pw) return; P.pos.set(pw.p.x, F + k * .9, pw.p.z + .8 - k * .8); if (P.model) { P.model.position.copy(P.pos); P.model.scale.set(Math.max(.02, 1 - k), 1 + Math.sin(k * 30) * .2 * k + k * .4, Math.max(.02, 1 - k)); P.model.rotation.y = P.heading + k * 7; } if (k > .7) vfx().flash('#000', Math.min(1, (k - .7) * 4), .5); } })
], fin: () => { pwReset(); S.st.cuts.earth_portal = true; } });

/* ---------- portal hitam ---------- */
const portal = new T.Group(); portal.visible = false; G.scene.add(portal);
{ const p = at('es_portal'); portal.position.set(p.x, F + 2.6, p.z);
  add(portal, new T.CircleGeometry(2.3, 40), new T.MeshBasicMaterial({ color: 0x000000, side: T.DoubleSide, fog: false }), 0, 0, 0);
  [[2.4, 0x5a1a8a], [2.75, 0x2a0a50], [3.15, 0x8a2a5a]].forEach((r, i) => { const o = add(portal, new T.TorusGeometry(r[0], .12 + i * .03, 6, 40, TAU * (.92 - i * .12)), glow(r[1], .9), 0, 0, .05 * i); o.userData.spin = (i % 2 ? -1 : 1) * (1.4 - i * .3); });
  for (let i = 0; i < 14; i++) { const o = add(portal, geo.box, glow(0x7a3aaa, .7), 0, 0, .15); o.scale.set(.9, .06, .06); o.userData.a = i / 14 * TAU; o.userData.orb = true; } }

/* ---------- jenis objektif ---------- */
K.eflag = { tick(q, o) { const n = o.flags.filter(fl).length, t = o.label + (o.flags.length > 1 ? ' (' + n + '/' + o.flags.length + ')' : ''); if (o.text !== t) o.text = t; if (n === o.flags.length) S.addProg(q, 1); } };
K.ecut = { tick(q, o) { if (fl(o.flag) || S.st.cuts[o.id]) return S.advance(q.id); if (S.busy() || S.cut.active || St.dead) return; if (o.inside && !(inside3())) return; if (o.near) { const p = at(o.near); if (hyp(P.pos.x - p.x, P.pos.z - p.z) > o.r) return; } S.cutscene(o.id); } };
let w1 = false, w2 = false;
K.eportal = { tick(q) { if (fl('es_portal_done')) return S.addProg(q, 1); if (!inside3() || S.busy()) return; const p = at('es_portal'), d = hyp(P.pos.x - p.x, P.pos.z - p.z);
  if (d < 14 && !w1) { w1 = true; S.bark('???', 'Masuklah ke dalam portal.', 4); }
  if (d < 6 && !w2) { w2 = true; S.bark('???', 'Perjalananmu belum berakhir...', 4); }
  if (d < 2.4) { setf('es_portal_done'); S.cutscene('earth_portal'); S.addProg(q, 1); } } };

/* ---------- quest ---------- */
const hasEarth = () => !!(St.pre && St.pre.own && St.pre.own.earth);
const waterDone = () => fl('guardian_water_done') || fl('water_given') || S.isDone('water_08') || !!(St.pre && St.pre.own && St.pre.own.water);
const eligible = () => !!St.pre && waterDone() && !hasEarth();   // save lama (pre=null) tidak terkena
let prev = null;
const Q = (id, name, loc, desc, o, extra) => { S.addQuest(Object.assign({ id, name, loc, desc, obj: o, ch: 0, type: 'main', auto: true, lvl: 12, req: prev ? [prev] : [], cond: prev ? undefined : eligible, reward: { exp: 90 } }, extra)); prev = id; };
const flags = (label, list) => ({ k: 'eflag', label, flags: list, text: label });
Q('earth_00', 'The Forgotten Whisper', 'Pulau Hutan', 'Bisikan memanggil ke kuil yang terlupakan.', [
  { k: 'ecut', id: 'earth_whisper', flag: 'es_w', text: 'Dengarkan bisikan' },
  { k: 'goto', at: 'es_trail', r: 14, text: 'Pergi ke Pulau Hutan (PETA → Pulau Hutan), ikuti penanda' },
  flags('Masuki kuil berbentuk segitiga (tombol MASUK KUIL)', ['es_entered'])]);
Q('earth_01', 'The Forgotten Passage', 'The Forgotten Sanctuary', 'Tiga rintangan menjaga jalan menuju labirin.', [
  flags('Lewati The Broken Path: cari pijakan aman', ['es_c1']),
  flags('Lewati The Living Roots: tebas akar kering, tunggu akar hijau', ['es_c2']),
  flags('Aktifkan Tiga Segel Kuno sesuai prasasti', ['es_seal1', 'es_seal2', 'es_seals'])], { reward: { exp: 160 } });
Q('earth_02', 'Path of Roots', 'Labirin Akar', 'Ikuti jamur biru menuju sumber energi akar.', [
  flags('Aktifkan sumber energi akar (ikuti jamur biru)', ['es_src1', 'es_src2', 'es_src3']),
  flags('Lewati pintu utara menuju Path of Stone', ['es_l2'])], { reward: { exp: 220 } });
Q('earth_03', 'Path of Stone', 'Labirin Batu', 'Putar pilar agar matanya menghadap altar.', [
  flags('Susun tiga pilar (injak pelat untuk pilar barat)', ['es_c']),
  flags('Lewati pintu utara menuju Path of Balance', ['es_l3'])], { reward: { exp: 260 } });
Q('earth_04', 'Path of Balance', 'Labirin Keseimbangan', 'Seimbangkan energi dan hadapi penjaga.', [
  flags('Seimbangkan tiga kristal (2 · 2 · 2)', ['es_cr']),
  flags('Kalahkan Verdant Warden', ['es_war'])], { reward: { exp: 300 } });
Q('earth_05', 'The Heart of the Sanctuary', 'Inti Kuil', 'Ruang inti yang terbuka ke langit.', [
  { k: 'goto', at: 'es_heart', r: 12, text: 'Masuki ruang inti kuil' },
  flags('Dekati pohon kuno di pusat ruangan', ['es_near']),
  { k: 'ecut', id: 'tharok_meet', inside: true, near: 'es_center', r: 14, text: 'Saksikan kebangkitan penjaga' }]);
Q('earth_06', 'The Ancient Guardian', 'Inti Kuil', 'Tharok menguji pemahamanmu.', [
  flags('Hadapi Tharok: hindari area merah', ['es_p3'])], { reward: { exp: 300 } });
Q('earth_07', 'Three Heartroots', 'Inti Kuil', 'Tharok tidak bisa dilukai. Tenangkan tiga Heartroot.', [
  flags('Nyalakan tiga Heartroot', ['es_hl', 'es_hn', 'es_hb']),
  { k: 'ecut', id: 'earth_calm', flag: 'es_calm', inside: true, text: 'Tenangkan Tharok' }], { reward: { exp: 300 } });
Q('earth_08', 'Earth Awakening', 'Inti Kuil', 'Terima kekuatan bumi.', [
  { k: 'ecut', id: 'earth_awaken', flag: 'earth_given', inside: true, text: 'Terima warisan Earth' }], { reward: { exp: 800, gold: 400 } });
Q('earth_09', 'The Black Portal', 'Inti Kuil', 'Kuil runtuh. Satu jalan terbuka.', [
  { k: 'ecut', id: 'earth_collapse', flag: 'es_collapse', inside: true, text: 'Kuil mulai runtuh!' },
  { k: 'eportal', text: 'Masuki portal hitam' }], { reward: { exp: 200 } });
prev = null;
E.canEnter = () => !!S.st.q.earth_00 && !S.isDone('earth_09');
E.sealReason = () => {
  if (S.st.q.earth_00) return '';
  if (eligible()) { S.start('earth_00'); return 'Bisikan memanggilmu... sentuh pintu sekali lagi.'; }
  return waterDone() ? 'Kuil ini sudah tenang.' : 'Pintu kuil tersegel. Selesaikan Bab 2: Water terlebih dahulu (ambil elemen Air).';
};
function finishChapter() {
  setf('earth_done'); setf('ch4_ready'); portal.visible = false; E.removeMons(); E.clearTele();
  const d = at('es_door'); P.pos.set(d.x + 4, G.heightAt(d.x + 4, d.z), d.z); P.vy = 0; if (J.CameraRig) J.CameraRig.first = true; S.syncEnv(true);
  /* V2.18.0: portal langsung berlanjut ke Bab 4 */
  if (J.Wind && J.Wind.quest && J.Wind.begin()) return;
  card('<h3>BAB 3 · EARTH AWAKENING</h3><h2>SELESAI</h2>', 'dark');
}

/* ---------- tick ---------- */
G.register({ name: 'earth_quest', update(dt) { if (!S.st) return; try {
  clock += dt;
  if (msgT > 0) { msgT -= dt; if (msgT <= 0 && msg) msg.style.display = 'none'; }
  const inH = inside3(), row = E.inside() ? E.rowOf() : -1;
  if (row >= 0 && !fl('es_entered')) setf('es_entered');
  if (row >= 12 && !fl('es_c1')) { setf('es_c1'); note('The Broken Path terlewati. Titik aman tersimpan.', 3); }
  if (row >= 19 && !fl('es_c2')) setf('es_c2');
  if (row >= 41 && !fl('es_l2')) setf('es_l2');
  if (row >= 56 && !fl('es_l3')) setf('es_l3');
  if (inH && !fl('es_near')) { const p = at('es_center'); if (hyp(P.pos.x - p.x, P.pos.z - p.z) < 14) setf('es_near'); }
  if (fl('es_war')) E.checkD();
  if (!fl('earth_done') && fl('es_portal_done') && S.isDone('earth_09') && !S.busy() && !document.getElementById('es34card')) finishChapter();
  if (E.introCard && !S.busy() && !C.UI.modal && !document.getElementById('es34card')) { E.introCard = false; card('<h3>BAB 3</h3><h2>EARTH AWAKENING</h2><div style="opacity:.85;font-size:13px;max-width:320px">Buka PETA → Pulau Hutan, lalu masuki kuil berbentuk segitiga.</div>'); }
  if (E.awakenCard && !S.busy() && !C.UI.modal) { E.awakenCard = false; awakenCard(); }
  fight(dt);
  /* objektif di layar */
  let text = '';
  if (inH && !S.busy()) {
    if (S.isActive('earth_07') && fl('es_p3') && !fl('es_hearts')) text = 'Heartroot of Life: ' + (fl('es_hl') ? '1/1' : '0/1') + (fl('es_hl') ? '' : '  (barat: BENIH→AKAR→DAUN)') + '\nHeartroot of Nature: ' + (fl('es_hn') ? '1/1' : '0/1') + (fl('es_hn') ? '' : fl('es_water') ? '  (siram akarnya)' : '  (timur: ambil air jernih)') + '\nHeartroot of Balance: ' + (fl('es_hb') ? '1/1' : '0/1') + (fl('es_hb') ? '' : '  (utara: pilar ke cincin emas)');
    else if (S.isActive('earth_09') && fl('es_collapse')) text = 'Masuki portal hitam';
  }
  ui(text);
  if (!E.inside() && msg && msgT <= 0) msg.style.display = 'none';
  /* heartroots */
  hearts.visible = inH && (fl('es_p3') && !fl('earth_given'));
  if (hearts.visible) { Object.keys(H).forEach(k => { H[k].core.material.opacity = fl(k) ? .95 : .3 + .12 * Math.sin(clock * 4); H[k].core.rotation.y = clock * (fl(k) ? 2 : .6); H[k].beam.visible = !fl(k) || true; H[k].beam.material.opacity = fl(k) ? .25 : .1; });
    lifeObj.forEach((o, i) => { o.material.opacity = fl('es_hl') || lifeStep > i ? .95 : (lifeMiss > 0 && i === lifeStep ? .4 + .4 * Math.abs(Math.sin(clock * 5)) : .35); o.rotation.y = clock; });
    balObj.forEach((o, i) => o.position.y = F + .9 + (fl('es_hb') ? 2 : bal[i]) * .4); }
  /* warna akar besar: kering saat runtuh */
  if (fl('es_collapse') && !E.dried) { E.dried = true; const dry = lam(0x8a7458); E.roots.forEach(r => r.material = dry); }
  portal.visible = (inH && fl('es_collapse') && S.isActive('earth_09') && !S.st.cuts.earth_portal) || (S.cut.active && S.cut.id === 'earth_portal');
  if (portal.visible) portal.children.forEach(o => { if (o.userData.spin) o.rotation.z += o.userData.spin * dt; else if (o.userData.orb) { const a = o.userData.a + clock * 1.8, r = 1 + ((clock * .7 + o.userData.a) % 1.6); o.position.x = Math.cos(a) * r; o.position.y = Math.sin(a) * r; o.rotation.z = a + 1.2; } });
  /* batu runtuh di sekitar pemain (hanya visual) */
  const collapsing = inH && fl('es_collapse') !== false && (collapse || fl('es_collapse'));
  if (asm) { asm.t += dt; const p = at('es_boss'); rocks.visible = true; rocks.children.forEach((o, i) => { const a = i / 22 * TAU + asm.t * .8, r = 7 - Math.min(5, asm.build ? asm.t * 2 : 0); o.position.set(p.x + Math.cos(a) * r, F + Math.min(6, asm.t * 2) * (.4 + (i % 4) * .2), p.z + Math.sin(a) * r); o.rotation.x += dt * 2; });
    if (asm.build && pup) pup.userData.pieces.forEach(o => o.position.lerp(o.userData.rest, Math.min(1, dt * 1.3))); }
  else if (collapsing) { rocks.visible = true; rocks.children.forEach((o, i) => { const u = (clock * (.5 + (i % 3) * .2) + i * .37) % 1; if (u < .03 || !o.userData.x) { o.userData.x = P.pos.x + Math.sin(i * 7.1) * (3 + i % 9); o.userData.z = P.pos.z + Math.cos(i * 3.3) * (3 + i % 7); } o.position.set(o.userData.x, F + 15 * (1 - u), o.userData.z); o.rotation.x += dt * 3; }); if (!S.busy() && Math.random() < dt * .6) { S.shake(.15, .3); snd(null, 'boom'); } }
  else rocks.visible = false;
  if (grab) { grab.t += dt; const k = Math.min(1, grab.t / 1.6); grab.g.position.y = F - 4 + 4 * k; if (P.model) P.model.position.set(grab.x, F + Math.max(0, grab.t - .9) * 2.4 > F + 3 ? F + 3 : F + Math.min(3, Math.max(0, grab.t - .9) * 2.4), grab.z); if (!S.busy()) grabFx(false); }
  if (pup && pup.visible) { if (pupAct === 'calm') pupK = Math.min(1, pupK + dt * .8); if (!(asm && asm.build)) EM.poseTharok(pup, clock, pupAct, pupAct === 'calm' ? pupK : pupAct === 'break' ? Math.max(0, 1 - (S.cut.st || 0)) : 1); }
  if (dissolve) { dissolve.t += dt; const k = Math.min(1, dissolve.t / 4); if (pup) { pup.scale.setScalar(.95 * Math.max(.02, 1 - k)); pup.position.y = F + k * 3; } if (dissolve.t % .25 < dt) { const a = dissolve.t * 4, r = 2.4 * (1 - k * .6); vfx().burst(P.pos.x + Math.cos(a) * r, P.pos.y + 1 + k, P.pos.z + Math.sin(a) * r, { n: 8, speed: 1.5, life: .7, s0: .7, s1: .05, c0: 0x35e08a, c1: 0xd6ffe6 }); } }
  for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.t += dt; if (e.tick) e.tick(Math.min(1, e.t / e.life)); if (e.t >= e.life) { G.scene.remove(e.o); fx.splice(i, 1); } }
  if (prison) { prison.t -= dt; if (prison.t <= 0 || !boss()) freePrison(); }
} catch (e) { if (!E.qerr) { E.qerr = e; console.warn('earth_quest', e); } } } });
G.register({ name: 'earth_modal34', update() {} });
console.log('[earth] quest & boss V2.16.1 aktif');
})();
