/* wind_models.js - V2.18.0: model prosedural Bab 4 (Tempest Warden + Masked Stranger). Tanpa aset eksternal.
   Dimuat sebelum wind_world.js / wind_quest.js. */
(function boot(n) {
'use strict';
const J = window.JKM, T = window.THREE;
if (!(J && J.EarthM && J.EarthM.rockGeo)) { if ((n || 0) < 900) setTimeout(() => boot((n || 0) + 1), 100); return; }
if (J.WindM) return;
const TAU = Math.PI * 2, W = J.WindM = {};
const rnd = i => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };

/* ---------- tekstur ---------- */
function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); return t; }
let stoneT = null;
W.stoneTexture = () => stoneT || (stoneT = canvas(128, 128, x => {
  x.fillStyle = '#b4b8bc'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) { const v = 90 + rnd(i) * 130 | 0; x.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 6) + ',.45)'; x.fillRect(rnd(i + 1) * 128, rnd(i + 2) * 128, 1 + rnd(i + 3) * 5, 1 + rnd(i + 4) * 4); }
  x.strokeStyle = 'rgba(30,34,40,.7)'; x.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) { let px = rnd(i + 40) * 128, py = rnd(i + 51) * 128; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (rnd(i * 7 + k) - .5) * 20; py += (rnd(i * 11 + k) - .3) * 14; x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(74,104,70,' + (.18 + rnd(i + 9) * .25) + ')'; x.beginPath(); x.arc(rnd(i + 5) * 128, rnd(i + 6) * 128, 1 + rnd(i + 7) * 5, 0, TAU); x.fill(); }
}));

/* =====================================================================
   TEMPEST WARDEN
   ===================================================================== */
const CYAN = 0x54e8ff;
function wardenKit() {
  const st = new T.MeshStandardMaterial({ color: 0x6e747d, map: W.stoneTexture(), roughness: .96, metalness: .02, flatShading: true });
  const st2 = new T.MeshStandardMaterial({ color: 0x5c6c82, map: W.stoneTexture(), roughness: .92, metalness: .04, flatShading: true });
  const dk = new T.MeshStandardMaterial({ color: 0x343a42, roughness: 1, flatShading: true });
  const core = new T.MeshBasicMaterial({ color: CYAN });
  const halo = new T.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false });
  const oct = new T.OctahedronGeometry(1, 0), box = new T.BoxGeometry(1, 1, 1);
  const add = (p, g, m, x, y, z, sx, sy, sz) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (sx != null) o.scale.set(sx, sy, sz); o.userData.noOccl = true; o.castShadow = false; p.add(o); return o; };
  const grp = (p, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if (p) p.add(g); return g; };
  const rock = (p, x, y, z, sx, sy, sz, seed, m) => { const o = add(p, J.EarthM.rockGeo(1 + seed % 5), m || st, x, y, z, sx, sy, sz); o.rotation.set((rnd(seed) - .5) * .35, (rnd(seed + 1) - .5) * .9, (rnd(seed + 2) - .5) * .25); return o; };
  const slab = (p, x, y, z, sx, sy, sz, rz, m) => { const o = add(p, box, m || st, x, y, z, sx, sy, sz); o.rotation.z = rz || 0; return o; };
  const glow = (p, x, y, z, sx, sy, sz, g) => add(p, g || box, core, x, y, z, sx, sy, sz);
  return { st, st2, dk, core, halo, oct, box, add, grp, rock, slab, glow };
}
/* emblem pusaran angin (spiral) */
function swirl(K, p, x, y, z, r, turns) {
  const pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = u * TAU * (turns || 1.6); pts.push(new T.Vector3(Math.cos(a) * r * u, Math.sin(a) * r * u, 0)); }
  const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 30, r * .09, 4, false), K.core); m.position.set(x, y, z); m.userData.noOccl = true; p.add(m); return m;
}
/* kepala: dipakai juga sebagai "kepala batu di singgasana" */
function buildHead(K, parent) {
  const h = K.grp(parent);
  K.rock(h, 0, .08, -.02, .46, .46, .44, 3);
  K.slab(h, 0, .34, .2, .78, .2, .36, 0, K.st2);                        // dahi helm
  K.slab(h, -.33, .02, .26, .18, .5, .3, -.08); K.slab(h, .33, .02, .26, .18, .5, .3, .08);
  K.slab(h, 0, -.27, .22, .5, .2, .34, 0, K.st2);                       // dagu helm (tanpa wajah)
  K.slab(h, 0, .06, .39, .52, .2, .08, 0, K.dk);                        // celah mata gelap
  const eyes = [-1, 1].map(s => { const e = K.glow(h, s * .13, .065, .44, .15, .055, .04); e.rotation.z = s * .14; return e; });
  swirl(K, h, 0, .36, .39, .12);
  [-1, 1].forEach(s => { const c = new T.Mesh(new T.ConeGeometry(.12, .52, 5), K.st2); c.position.set(s * .46, .26, -.14); c.rotation.set(-1.15, 0, -s * .55); c.userData.noOccl = true; h.add(c); });
  K.glow(h, -.24, .2, .4, .025, .2, .02).rotation.z = .5; K.glow(h, .2, -.14, .4, .025, .16, .02).rotation.z = -.7; K.glow(h, .42, .04, .02, .02, .22, .04);
  h.userData.eyes = eyes; return h;
}
W.wardenHead = function () { const K = wardenKit(), g = new T.Group(); const h = buildHead(K, g); g.userData.eyes = h.userData.eyes; g.userData.head = h; return g; };

const LEG = .72;
W.warden = function () {
  const K = wardenKit(), g = new T.Group();
  const body = K.grp(g);                                                 // ikut bobot langkah
  const hips = K.grp(body, 0, 1.62, 0);
  K.rock(hips, 0, 0, 0, .56, .3, .42, 8, K.st2); K.slab(hips, 0, -.12, .34, .3, .42, .14, 0); K.glow(hips, 0, .05, .43, .12, .03, .02);
  const torso = K.grp(hips, 0, .18, 0);                                   // pinggang + dada
  [[.0, .42], [.24, .48]].forEach((a, i) => K.rock(torso, 0, a[0], -.02, a[1], .17, .38, 12 + i));
  const chest = K.grp(torso, 0, .86, 0);
  K.rock(chest, -.5, .02, -.04, .55, .58, .5, 31); K.rock(chest, .5, .02, -.04, .55, .58, .5, 32); K.rock(chest, 0, .14, -.24, .7, .6, .4, 33, K.dk);
  K.slab(chest, -.42, .24, .42, .62, .3, .16, .22, K.st2); K.slab(chest, .42, .24, .42, .62, .3, .16, -.22, K.st2);        // lempeng pelindung berlapis
  K.slab(chest, -.34, -.24, .4, .42, .26, .16, -.38); K.slab(chest, .34, -.24, .4, .42, .26, .16, .38);
  K.slab(chest, 0, -.46, .34, .42, .18, .2, 0, K.st2); K.slab(chest, 0, .48, .3, .5, .16, .24, 0);
  const core = K.glow(chest, 0, .0, .44, .2, .28, .12, K.oct), coreHalo = K.add(chest, K.oct, K.halo, 0, 0, .46, .36, .46, .2);
  const sym = []; [-1, 1].forEach(s => { sym.push(swirl(K, chest, s * .56, .2, .52, .12, 1.3)); });
  const back = []; [[-.34, .28], [.34, .28], [0, -.1], [0, .5]].forEach((q, i) => back.push(K.rock(chest, q[0], q[1], -.52, .36, .3, .2, 40 + i, i % 2 ? K.st2 : K.st)));
  const neck = K.grp(chest, 0, .6, .02);
  [0, .11].forEach((y, i) => K.rock(neck, 0, y, 0, .27 - i * .03, .08, .26, 50 + i, K.st2)); K.glow(neck, 0, .055, .19, .3, .02, .03);
  const headJ = K.grp(neck, 0, .42, .04), head = buildHead(K, headJ);
  /* bahu + lengan */
  const arms = [], elbows = [], hands = [], fists = [], shoulders = [];
  [-1, 1].forEach((s, i) => {
    const arm = K.grp(chest, s * 1.06, .26, 0);
    const sh = K.grp(arm); shoulders.push(sh);
    K.rock(sh, s * .1, .14, 0, i ? .52 : .6, i ? .38 : .46, .52, 60 + i, K.st2); K.slab(sh, s * .14, .46, 0, .6, .14, .56, -s * .28); if (!i) K.rock(sh, s * .34, .52, -.08, .2, .3, .22, 62);
    K.rock(arm, s * .12, -.36, 0, .26, .42, .28, 64 + i);
    const elbow = K.grp(arm, s * .16, -.74, 0);
    K.glow(elbow, 0, .02, 0, .3, .07, .3);
    K.rock(elbow, 0, -.36, .02, .36, .44, .36, 66 + i); K.slab(elbow, s * .26, -.34, 0, .16, .6, .44, s * .06, K.st2); K.glow(elbow, 0, -.3, .35, .03, .34, .02).rotation.z = s * .3;
    const hand = K.grp(elbow, 0, -.9, .02);
    K.rock(hand, 0, .02, 0, .27, .2, .25, 68 + i, K.st2);
    const fingers = [];
    for (let f = 0; f < 4; f++) { const fg = K.grp(hand, (f - 1.5) * .12, -.14, .06); K.add(fg, K.box, K.st, 0, -.09, 0, .095, .17, .11); K.add(fg, K.box, K.st2, 0, -.26, .015, .085, .13, .1); fingers.push(fg); }
    const th = K.grp(hand, -s * .24, -.02, .1); K.add(th, K.box, K.st, -s * .02, -.1, 0, .11, .22, .11); th.rotation.z = -s * .5; fingers.push(th);
    arms.push(arm); elbows.push(elbow); hands.push(hand); fists.push(fingers);
  });
  /* kaki */
  const legs = [], knees = [], ankles = [];
  [-1, 1].forEach((s, i) => {
    const leg = K.grp(hips, s * .42, -.12, 0);
    K.rock(leg, s * .02, -.34, 0, .32, .42, .34, 70 + i); K.slab(leg, s * .2, -.3, .1, .22, .52, .34, s * .08, K.st2);
    const knee = K.grp(leg, s * .04, -LEG, 0);
    const kn = K.add(knee, K.oct, K.st2, 0, 0, .28, .22, .26, .16); kn.rotation.z = 0;
    K.glow(knee, 0, .1, .02, .26, .04, .26);
    K.rock(knee, 0, -.36, -.02, .34, .42, .36, 72 + i); K.slab(knee, 0, -.34, .26, .34, .46, .14, 0); K.slab(knee, 0, -.6, .02, .56, .14, .56, 0, K.st2);
    const ankle = K.grp(knee, 0, -.66, 0);
    K.rock(ankle, 0, -.04, .14, .44, .2, .58, 74 + i, K.st2); K.slab(ankle, 0, -.13, .2, .7, .1, .9, 0, K.st);
    legs.push(leg); knees.push(knee); ankles.push(ankle);
  });
  /* serpihan melayang: punggung (besar) + orbit bahu */
  const shards = K.grp(body, 0, 2.9, -.75), bigS = [], orbit = K.grp(body, 0, 2.9, 0), smallS = [];
  for (let i = 0; i < 5; i++) { const h = K.grp(shards); const o = K.add(h, K.oct, i % 2 ? K.st2 : K.st, 0, 0, 0, .18 + (i % 3) * .05, .46 + (i % 2) * .16, .12); o.rotation.z = (i - 2) * .2; K.glow(h, 0, 0, .1, .025, .3, .02); bigS.push(h); }
  for (let i = 0; i < 12; i++) { const o = K.add(orbit, J.EarthM.rockGeo(1 + i % 5), i % 3 ? K.st : K.st2, 0, 0, 0, .08 + rnd(i) * .09, .08 + rnd(i + 2) * .12, .08 + rnd(i + 4) * .07); smallS.push(o); }
  /* cincin angin */
  const ringM = new T.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  const rings = [0, 1, 2].map(i => { const r = new T.Mesh(new T.TorusGeometry(1.5 + i * .25, .022, 4, 40, TAU * .7), ringM); r.userData.noOccl = true; r.position.y = .7 + i * 1.15; r.rotation.x = Math.PI / 2; body.add(r); return r; });
  g.userData = { body, hips, torso, chest, neck, head: headJ, headMesh: head, eyes: head.userData.eyes, core, coreHalo, arms, elbows, hands, fists, shoulders, legs, knees, ankles,
    shards, bigS, orbit, smallS, rings, ringM, coreMat: K.core, haloMat: K.halo, mats: [K.st, K.st2, K.dk], back, oa: 0, ba: 0 };
  /* bagian rakitan transformasi: kepala → dada & inti → bahu & lengan → punggung & serpihan → pinggang & kaki */
  const own = n => n.children.filter(c => c.isMesh);
  g.userData.stages = [[headJ], own(chest).concat([neck.children[0], neck.children[1], neck.children[2]].filter(Boolean)), arms.slice(), back.concat([shards, orbit]), own(hips).concat(own(torso), legs)];
  g.userData.stages[1] = g.userData.stages[1].filter(o => back.indexOf(o) < 0);
  g.userData.stages.forEach((list, s) => list.forEach((o, i) => { o.userData.rest = o.position.clone(); const a = rnd(s * 17 + i) * TAU; o.userData.from = new T.Vector3(Math.cos(a) * (2.5 + rnd(i) * 2), -1.5 - rnd(i + s) * 2, Math.sin(a) * (2.5 + rnd(i + 3) * 2)); }));
  return g;
};
/* p = 0..5 : tahap perakitan (bilangan pecahan = bagian yang sedang menyatu) */
W.assemble = function (g, p) {
  const st = g.userData.stages;
  st.forEach((list, s) => list.forEach(o => { const k = Math.max(0, Math.min(1, p - s)), e = 1 - Math.pow(1 - k, 3); o.visible = k > 0; o.position.copy(o.userData.rest); if (k < 1) o.position.addScaledVector(o.userData.from, 1 - e); }));
  g.userData.rings.forEach(r => r.visible = p >= 5);
};

/* act: idle walk talk point swing angry raise ground slam gust barrier quake ultimate stagger kneel defend; k 0..1 */
W.poseWarden = function (g, t, act, k, o) {
  o = o || {};
  const u = g.userData, B = u.body, A = u.arms, E = u.elbows;
  const dt = Math.min(.1, Math.max(0, t - (u.t == null ? t : u.t))); u.t = t;
  const moved = u.px == null ? 0 : Math.hypot(g.position.x - u.px, g.position.z - u.pz); u.px = g.position.x; u.pz = g.position.z;
  const nodes = [B, u.torso, u.chest, u.head, u.neck].concat(A, E, u.hands, u.legs, u.knees, u.ankles);
  const prev = nodes.map(n => [n.rotation.x, n.rotation.y, n.rotation.z]); const py = B.position.y;
  nodes.forEach(n => n.rotation.set(0, 0, 0)); B.position.y = 0;
  const br = Math.sin(t * 1.3);
  u.torso.rotation.x = br * .018; u.head.rotation.y = Math.sin(t * .45) * .14;
  A.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(Math.sin(t * 1.3 + i) * .04, 0, s * (.1 + br * .015)); E[i].rotation.x = -.18; });
  let curl = .25, power = 0, speed = 1;
  const stance = c => { u.legs.forEach((l, i) => { const s = i ? 1 : -1; l.rotation.x = -.42 * c; l.rotation.z = s * .08 * c; u.knees[i].rotation.x = .8 * c; u.ankles[i].rotation.x = -.38 * c; }); B.position.y -= .2 * c; };
  if (act === 'walk') {
    const before = u.gait || 0; u.gait = before + (moved < 2 ? moved : 0) * Math.PI / 1.25 + (moved < .002 ? dt * 2.2 : 0);
    u.stepped = Math.floor(u.gait / Math.PI) !== Math.floor(before / Math.PI);
    let low = 0;
    u.legs.forEach((leg, i) => { const p = u.gait + i * Math.PI, sw = Math.sin(p) < 0, hip = -.46 * Math.cos(p), knee = sw ? -Math.sin(p) * .95 : .05;
      leg.rotation.x = hip - (sw ? knee * .35 : 0); u.knees[i].rotation.x = knee; u.ankles[i].rotation.x = -(leg.rotation.x + knee); if (!sw) low = 1.38 * (1 - Math.cos(hip)); });
    const s = Math.sin(u.gait); B.position.y = -low; B.rotation.z = s * .05; u.torso.rotation.x = .08; u.torso.rotation.y = Math.cos(u.gait) * .16; u.torso.rotation.z = -s * .04; u.head.rotation.y = -u.torso.rotation.y * .8;
    A.forEach((a, i) => { const d = i ? 1 : -1; a.rotation.x = d * Math.cos(u.gait) * -.38; a.rotation.z = d * .16; E[i].rotation.x = -.35; });
  } else u.stepped = false;
  if (act === 'talk') { u.head.rotation.set(.1 + Math.sin(t * 5) * .08, Math.sin(t * 2.1) * .1, 0); A[1].rotation.x = -.35 + Math.sin(t * 2.6) * .15; E[1].rotation.x = -.7; u.torso.rotation.x = .08; curl = .4; }
  else if (act === 'menace') { u.head.rotation.x = .34 * k; u.torso.rotation.x = .12 * k; A[1].rotation.x = -.4 * k; E[1].rotation.x = -1.15 * k; curl = .25 + .9 * k; power = .2 * k; }
  else if (act === 'raise') { A[1].rotation.x = -2.0 * k; A[1].rotation.z = .25; E[1].rotation.x = -.45; u.head.rotation.x = -.1; u.head.rotation.y = Math.sin(t * 11) * .2 * k; curl = .1; power = .4 * k; speed = 2.4; }
  else if (act === 'swing') { const sw = Math.sin(t * 5.2); A[1].rotation.x = -1.4 + sw * .9; A[1].rotation.z = .35; E[1].rotation.x = -.6; A[0].rotation.x = -.9 - sw * .7; A[0].rotation.z = -.35; u.torso.rotation.y = sw * .25; u.torso.rotation.x = .22; u.head.rotation.x = .28; u.head.rotation.y = Math.sin(t * 7) * .12; curl = 1; power = .8; speed = 2.6; stance(.35); }
  else if (act === 'defy') { u.head.rotation.x = .3 * (1 - k); A.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.x = -1.35 * k; a.rotation.z = s * (.12 + .5 * k); E[i].rotation.x = -.6; }); curl = .25 + .8 * Math.max(0, k - .6) * 2.5; power = k; speed = 1 + 2 * k; }
  else if (act === 'slam' || act === 'ground') { const up = Math.min(1, k / .75), dn = Math.max(0, (k - .75) / .25); A.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.x = -2.9 * up + 2.2 * dn; a.rotation.z = s * .18; E[i].rotation.x = -.35; }); u.torso.rotation.x = -.3 * up + .85 * dn; u.head.rotation.x = -.15 * up; curl = 1.1; power = up * .7; stance(.25 * up + .75 * dn); }
  else if (act === 'gust') { const up = Math.min(1, k / .65), th = Math.max(0, (k - .65) / .35); A[1].rotation.x = -2.5 * up + 1.1 * th; A[1].rotation.z = .2; E[1].rotation.x = -1.1 * up + .9 * th; u.torso.rotation.y = -.4 * up + .7 * th; u.head.rotation.y = .3 * up - .5 * th; curl = .05; power = .5 * up; stance(.3 * up); }
  else if (act === 'barrier') { A.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.x = -1.25 * k; a.rotation.z = -s * .4 * k; E[i].rotation.x = -1.6 * k; }); u.head.rotation.x = .25 * k; curl = 1.1; power = .7; speed = 3.5; stance(.55 * k); }
  else if (act === 'quake') { const up = Math.min(1, k / .7), dn = Math.max(0, (k - .7) / .3); A[1].rotation.x = -2.7 * up + 1.9 * dn; E[1].rotation.x = -.3; A[0].rotation.x = .5 * up; u.torso.rotation.x = -.15 * up + .8 * dn; u.torso.rotation.y = -.35 * up + .45 * dn; curl = 1.1; power = .6 * up; stance(.2 * up + .8 * dn); }
  else if (act === 'ultimate') { const up = Math.min(1, k / .3), rel = Math.max(0, (k - .86) / .14); A.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.x = -2.75 * up + 1.7 * rel; a.rotation.z = s * (.55 * up - .4 * rel); E[i].rotation.x = -.35; }); u.torso.rotation.x = -.3 * up + .65 * rel; u.head.rotation.x = -.35 * up + .5 * rel; curl = .1 + rel; power = up; speed = 2 + 4 * k; stance(.2 + .5 * rel); }
  else if (act === 'recover') { u.torso.rotation.x = .38 * k; u.head.rotation.x = .3 * k; A.forEach(a => a.rotation.x = -.25 * k); stance(.5 * k); speed = .5; }
  else if (act === 'stagger') { u.torso.rotation.x = -.3; u.torso.rotation.z = Math.sin(t * 8) * .12; u.head.rotation.set(-.3, 0, Math.sin(t * 9) * .2); A.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .7; }); stance(.35); }
  else if (act === 'guard') { u.head.rotation.x = .06; }
  else if (act === 'kneel') { const d = k; B.position.y = -.78 * d; u.legs[0].rotation.x = -1.45 * d; u.knees[0].rotation.x = 1.55 * d; u.ankles[0].rotation.x = -.1 * d; u.legs[1].rotation.x = .12 * d; u.knees[1].rotation.x = 1.75 * d; u.ankles[1].rotation.x = -.6 * d;
    u.torso.rotation.x = .36 * d; u.head.rotation.x = .55 * d; u.head.rotation.y = 0; A.forEach((a, i) => { a.rotation.x = -.35 * d; a.rotation.z = (i ? 1 : -1) * .16; E[i].rotation.x = -.3; }); curl = .1; speed = Math.max(0, 1 - k * 1.3); }
  if (o.hit) { u.torso.rotation.x -= .12; u.head.rotation.x -= .18; u.torso.rotation.z += Math.sin(t * 45) * .04; }
  const al = u.init ? Math.min(1, dt * (act === 'walk' ? 16 : 10)) : 1; u.init = true;
  nodes.forEach((n, i) => { const p = prev[i]; n.rotation.x = p[0] + (n.rotation.x - p[0]) * al; n.rotation.y = p[1] + (n.rotation.y - p[1]) * al; n.rotation.z = p[2] + (n.rotation.z - p[2]) * al; });
  B.position.y = py + (B.position.y - py) * al;
  u.fists.forEach((f, i) => f.forEach((fg, j) => { if (j < 4) fg.rotation.x = -curl * 1.1; }));
  /* inti & serpihan */
  const dim = o.dim || 0;
  const pulse = 1 + .1 * Math.sin(t * 3) + power * .6;
  u.core.scale.set(.2, .28, .12).multiplyScalar(Math.max(.25, (1 - dim * .7) * pulse));
  u.coreHalo.scale.set(.27, .36, .2).multiplyScalar(pulse * (1 + power * .25));
  u.haloMat.opacity = (.16 + .08 * Math.sin(t * 3) + power * .2) * (1 - dim);
  u.coreMat.color.setHex(CYAN).multiplyScalar(1 - dim * .75);
  u.ba += dt * (.5 + power * 4) * speed * (1 - dim); u.oa += dt * .9 * speed * (1 - dim * .95);
  u.bigS.forEach((s, i) => { const a = i / u.bigS.length * TAU + u.ba, r = 1.35 + power * .3; s.position.set(Math.cos(a) * r, Math.sin(a) * r * .75 - dim * (2.2 + Math.sin(a) * r * .75) * 1, Math.sin(t * 2 + i) * .08); s.rotation.z = a - Math.PI / 2; });
  u.smallS.forEach((s, i) => { const a = i / u.smallS.length * TAU * 2 + u.oa * (i % 2 ? 1 : .7), r = 1.35 + (i % 3) * .28 + power * .5; const y = (i % 2 ? .55 : -.75) + Math.sin(t * 1.7 + i) * .14; s.position.set(Math.cos(a) * r, y - dim * (2.75 + y), Math.sin(a) * r); s.rotation.x += dt * speed * (1 - dim); s.rotation.y += dt * .7 * speed * (1 - dim); });
  u.rings.forEach((r, i) => { r.rotation.z += dt * (1.2 + i * .5 + power * 6) * (i % 2 ? -1 : 1) * (1 - dim); r.scale.setScalar(1 + power * .25 + Math.sin(t * 2 + i) * .04); });
  u.ringM.opacity = (.12 + power * .3) * (1 - dim);
};

/* =====================================================================
   MASKED STRANGER
   ===================================================================== */
function maskTexture() {
  return canvas(256, 256, x => {
    const gr = x.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#2b2b33'); gr.addColorStop(.45, '#0b0b0f'); gr.addColorStop(.62, '#1c1c24'); gr.addColorStop(1, '#08080b'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 220; i++) { x.fillStyle = 'rgba(190,195,205,' + (.03 + rnd(i) * .09) + ')'; x.fillRect(rnd(i + 1) * 256, rnd(i + 2) * 256, 1 + rnd(i + 3) * 7, 1); }
    x.strokeStyle = 'rgba(176,180,190,.85)'; x.lineWidth = 2.4; x.lineCap = 'round';
    const line = pts => [1, -1].forEach(m => { x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](128 + p[0] * m, p[1])); x.stroke(); });
    line([[10, 60], [34, 72], [58, 100], [86, 122]]); line([[78, 140], [52, 166], [42, 198], [22, 220]]); line([[14, 84], [16, 118], [30, 150], [26, 182]]); line([[4, 140], [4, 196], [12, 214]]);
    x.lineWidth = 2; x.beginPath(); x.moveTo(128, 30); x.lineTo(146, 56); x.lineTo(128, 82); x.lineTo(110, 56); x.closePath(); x.stroke();
    x.beginPath(); x.arc(128, 56, 8, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(128, 82); x.lineTo(128, 112); x.stroke();
    x.strokeStyle = 'rgba(132,70,190,.55)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(204, 92); x.lineTo(192, 108); x.lineTo(199, 122); x.lineTo(185, 142); x.lineTo(188, 156); x.stroke();
  });
}
function maskGeometry() {
  const g = new T.SphereGeometry(1, 36, 30, Math.PI * .08, Math.PI * .84, Math.PI * .07, Math.PI * .86);   // setengah depan (+z)
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const taper = y < -.1 ? 1 - Math.pow((-.1 - y) / .9, 1.6) * .55 : 1;                 // rahang meruncing halus
    x *= .215 * taper; z *= .17 * (y > .25 ? 1.06 : 1); y *= .32;
    z += Math.exp(-Math.pow((y - .11) / .045, 2)) * .022 * Math.max(0, 1 - Math.abs(x) * 3.5);   // dahi menonjol
    z += Math.exp(-Math.pow((y + .03) / .04, 2)) * Math.exp(-Math.pow((Math.abs(x) - .11) / .045, 2)) * .02; // tulang pipi
    z += Math.exp(-Math.pow(x / .022, 2)) * (y < .1 && y > -.11 ? .018 : 0);
    p.setXYZ(i, x, y, z); uv.setXY(i, x / .43 + .5, y / .64 + .5);
  }
  g.computeVertexNormals(); return g;
}
W.stranger = function () {
  const std = (c, r, m, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m || 0 }, o || {}));
  const cloth = std(0x17171c, .92, 0, { side: T.DoubleSide }), cloth2 = std(0x25252c, .88, 0, { side: T.DoubleSide }), inner = std(0x050507, 1, 0, { side: T.BackSide });
  const leather = std(0x101013, .6, .15), metal = std(0x2a2b31, .45, .75), silver = std(0x8a8d96, .4, .85), gloveM = std(0x0c0c0f, .55, .2);
  const maskM = std(0xffffff, .22, .55, { map: maskTexture() }), black = new T.MeshBasicMaterial({ color: 0x000000 });
  const eyeM = new T.MeshBasicMaterial({ color: 0x3a1a5a }), lineM = new T.MeshBasicMaterial({ color: 0x4a2a70, transparent: true, opacity: .0 });
  const box = new T.BoxGeometry(1, 1, 1);
  const add = (p, g, m, x, y, z, sx, sy, sz) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (sx != null) o.scale.set(sx, sy, sz); o.userData.noOccl = true; p.add(o); return o; };
  const grp = (p, x, y, z) => { const q = new T.Group(); q.position.set(x || 0, y || 0, z || 0); if (p) p.add(q); return q; };
  const cyl = (rt, rb, h, n, open) => new T.CylinderGeometry(rt, rb, h, n || 12, 1, !!open);
  const bx = (p, m, x, y, z, sx, sy, sz, rz) => { const o = add(p, box, m, x, y, z, sx, sy, sz); o.rotation.z = rz || 0; return o; };
  const g = new T.Group(), body = grp(g), hips = grp(body, 0, 1.18, 0);
  const torso = grp(hips, 0, .06, 0);
  add(torso, cyl(.27, .22, .42), cloth, 0, .2, 0).scale.z = .66;
  add(torso, cyl(.4, .27, .42), cloth2, 0, .6, 0).scale.z = .6;
  [[.3, .5, .02], [.24, .34, -.02]].forEach(a => { bx(torso, cloth, -.09, a[1] + .12, .2, .3, a[0], .06, .55); bx(torso, cloth, .09, a[1] + .12, .21, .3, a[0], .06, -.55); });
  /* lambang misterius (bukan simbol elemen) */
  const emb = grp(torso, 0, .63, .255); add(emb, new T.TorusGeometry(.075, .009, 4, 3), silver); const e2 = add(emb, new T.TorusGeometry(.075, .009, 4, 3), silver); e2.rotation.z = Math.PI; e2.position.y = -.035; bx(emb, silver, 0, -.015, 0, .012, .2, .01);
  /* ikat pinggang berlapis + ornamen kecil */
  [[0, .02], [-.07, .12]].forEach((a, i) => { const b = add(hips, cyl(.255, .262, .07, 16, true), i ? cloth2 : leather, 0, a[0], 0); b.scale.z = .7; b.rotation.z = a[1]; });
  bx(hips, silver, 0, .02, .19, .09, .07, .03, Math.PI / 4); [-.16, .15].forEach(x => bx(hips, silver, x, -.02, .16, .03, .09, .025));
  /* kepala: masker + tudung */
  const neck = grp(torso, 0, .86, 0); add(neck, cyl(.09, .11, .14), black, 0, .03, 0);
  const head = grp(neck, 0, .3, .02);
  add(head, new T.SphereGeometry(.2, 14, 12), black, 0, 0, -.04);
  const mask = grp(head, 0, -.015, .045); add(mask, maskGeometry(), maskM);
  const eyes = [-1, 1].map(s => { bx(mask, black, s * .075, .045, .163, .098, .026, .01, s * .16); return bx(mask, eyeM, s * .072, .045, .17, .066, .007, .004, s * .16); });
  [-1, 1].forEach(s => { const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 - i / 12 * Math.PI, y = Math.sin(a) * .29; pts.push(new T.Vector3(s * Math.cos(a) * .2 * (y < 0 ? 1 - Math.pow(-y / .29, 1.6) * .5 : 1), y, .035)); }
    add(mask, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .012, 5, false), metal); });
  const hoodG = new T.SphereGeometry(1, 28, 22, Math.PI * .86, Math.PI * 1.28, 0, Math.PI * .8);        // bukaan menghadap +z
  { const p = hoodG.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const fold = 1 + .045 * Math.sin(x * 11 + y * 5) + .03 * Math.sin(y * 13); z += z > 0 ? Math.max(0, y) * .34 : 0;
      p.setXYZ(i, x * .335 * fold, y * .39 * (y > .75 ? 1.07 : 1), (z * .37 - (z < 0 ? Math.max(0, y) * .09 : 0)) * fold); } hoodG.computeVertexNormals(); }
  add(head, hoodG, cloth, 0, .02, 0); add(head, hoodG, inner, 0, .02, -.005, .93, .94, .93);
  [-1, 1].forEach(s => { const pts = [[0, .43, .2], [s * .2, .33, .22], [s * .28, .06, .2], [s * .27, -.2, .17], [s * .16, -.34, .2]].map(a => new T.Vector3(a[0], a[1], a[2])); add(head, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, .03, 6, false), cloth2); });
  add(head, new T.ConeGeometry(.19, .42, 10, 1, true), cloth, 0, -.02, -.34).rotation.x = -2.35;
  /* mantel bahu berlapis + pelindung tipis */
  const mant = add(torso, cyl(.2, .56, .34, 18, true), cloth, 0, .75, -.01); mant.scale.z = .62;
  const mant2 = add(torso, cyl(.18, .47, .22, 18, true), cloth2, 0, .84, -.01); mant2.scale.z = .66;
  /* lengan */
  const arms = [], elbows = [], hands = [], fingersAll = [], palmLines = [];
  [-1, 1].forEach((s, i) => {
    const arm = grp(torso, s * .41, .72, 0);
    const pd = add(arm, new T.ConeGeometry(.17, .34, 4), metal, s * .06, .06, 0); pd.rotation.set(0, Math.PI / 4, -s * 2.0); pd.scale.z = .75; bx(arm, silver, s * .08, .08, .1, .16, .012, .01, -s * .42);
    add(arm, cyl(.11, .095, .44), cloth, 0, -.2, 0);
    const elbow = grp(arm, 0, -.43, 0);
    add(elbow, cyl(.1, .085, .42), cloth, 0, -.19, 0); add(elbow, cyl(.09, .075, .2), leather, 0, -.31, 0); [-.24, -.38].forEach(y => add(elbow, new T.TorusGeometry(.085, .007, 4, 14), silver, 0, y, 0).rotation.x = Math.PI / 2);
    const hand = grp(elbow, 0, -.46, 0);
    bx(hand, gloveM, 0, -.04, 0, .1, .11, .055); bx(hand, silver, 0, -.035, -.031, .05, .006, .002, .5); bx(hand, silver, 0, -.05, -.031, .05, .006, .002, -.5);
    const fg = [];
    for (let f = 0; f < 4; f++) { const q = grp(hand, (f - 1.5) * .026, -.095, 0); bx(q, gloveM, 0, -.032, 0, .021, .066, .024); const q2 = grp(q, 0, -.064, 0); bx(q2, gloveM, 0, -.022, 0, .019, .046, .022); fg.push(q, q2); }
    const th = grp(hand, -s * .058, -.03, .012); bx(th, gloveM, 0, -.04, 0, .026, .078, .028); th.rotation.z = -s * .6;
    const pl = [-1, 1].map(j => bx(hand, lineM, j * .018, -.05, .03, .005, .12, .002, j * .2));
    arms.push(arm); elbows.push(elbow); hands.push(hand); fingersAll.push(fg); palmLines.push.apply(palmLines, pl);
  });
  /* kaki + sepatu bot */
  const legs = [], knees = [], ankles = [];
  [-1, 1].forEach(s => {
    const leg = grp(hips, s * .14, -.06, 0); add(leg, cyl(.11, .085, .52), cloth, 0, -.26, 0);
    const knee = grp(leg, 0, -.53, 0); bx(knee, metal, 0, -.01, .09, .11, .13, .04, Math.PI / 4);
    add(knee, cyl(.092, .08, .5), leather, 0, -.25, 0); [-.16, -.36].forEach(y => add(knee, new T.TorusGeometry(.09, .01, 4, 14), metal, 0, y, 0).rotation.x = Math.PI / 2); bx(knee, silver, 0, -.27, .088, .012, .11, .004);
    const ankle = grp(knee, 0, -.52, 0); bx(ankle, leather, 0, -.04, .06, .16, .11, .3); bx(ankle, metal, 0, -.085, .07, .175, .035, .33);
    legs.push(leg); knees.push(knee); ankles.push(ankle);
  });
  /* jubah panjang: panel berantai (2 segmen), depan terbuka, belakang lebih panjang, tepi asimetris */
  const panels = [];
  const panel = (ang, rad, w, len, m, seed) => {
    const root = grp(hips, Math.sin(ang) * rad, .0, Math.cos(ang) * rad * .72); root.rotation.y = ang;
    const seg = (p, y, h, wt, wb, torn) => { const q = grp(p, 0, y, 0); const pg = new T.PlaneGeometry(1, h, 5, 2); pg.translate(0, -h / 2, 0); const a = pg.attributes.position;
      for (let i = 0; i < a.count; i++) { const u = a.getX(i), v = -a.getY(i) / h; a.setX(i, u * (wt + (wb - wt) * v)); a.setZ(i, Math.sin(u * 17 + seed) * .022 * (.4 + v)); if (torn && v > .99) a.setY(i, a.getY(i) + rnd(seed * 3 + i) * .13); }
      pg.computeVertexNormals(); add(q, pg, m); return q; };
    const s1 = seg(root, 0, len * .5, w * .8, w, false), s2 = seg(s1, -len * .5, len * .5, w, w * 1.18, true);
    panels.push({ s1, s2, ang, seed, out: .11 + (Math.abs(Math.cos(ang)) < .3 ? .03 : 0) });
  };
  [[.62, .9], [-.62, .84], [1.35, .9], [-1.35, .96], [2.05, 1.02], [-2.05, .98], [2.72, 1.1], [-2.72, 1.04], [Math.PI, 1.16]].forEach((a, i) => panel(a[0], .24, .26, a[1], i % 3 === 1 ? cloth2 : cloth, i + 2));
  [[1.0, .55], [-1.0, .62], [2.4, .7], [-2.4, .66]].forEach((a, i) => panel(a[0], .285, .2, a[1], cloth2, i + 20));
  /* asap hitam tipis */
  const mist = [], mistG = new T.SphereGeometry(1, 7, 5);
  for (let i = 0; i < 12; i++) { const m = new T.MeshBasicMaterial({ color: i % 5 === 0 ? 0x2a1040 : 0x07060a, transparent: true, opacity: .2, depthWrite: false }); mist.push(add(g, mistG, m, 0, 0, 0, .12, .09, .12)); }
  g.userData = { body, hips, torso, neck, head, mask, arms, elbows, hands, fingers: fingersAll, legs, knees, ankles, panels, mist, eyeM, lineM, eyes };
  return g;
};
/* act: idle walk raise charge release */
W.poseStranger = function (g, t, act, k) {
  const u = g.userData, A = u.arms, E = u.elbows;
  const dt = Math.min(.1, Math.max(0, t - (u.t == null ? t : u.t))); u.t = t;
  const moved = u.px == null ? 0 : Math.hypot(g.position.x - u.px, g.position.z - u.pz); u.px = g.position.x; u.pz = g.position.z;
  const nodes = [u.body, u.torso, u.head].concat(A, E, u.hands, u.legs, u.knees, u.ankles);
  const prev = nodes.map(n => [n.rotation.x, n.rotation.y, n.rotation.z]); const py = u.body.position.y;
  nodes.forEach(n => n.rotation.set(0, 0, 0)); u.body.position.y = Math.sin(t * 1.2) * .008;
  u.head.rotation.set(.05 + Math.sin(t * .7) * .025, Math.sin(t * .42) * .07, 0); u.torso.rotation.x = Math.sin(t * 1.2) * .012;
  A.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * .09; a.rotation.x = .03; E[i].rotation.x = -.12; });
  let curl = .2, pw = 0, drag = 0;
  if (act === 'walk') {
    u.gait = (u.gait || 0) + (moved < 1 ? moved : 0) * Math.PI / .72; let low = 0;
    u.legs.forEach((leg, i) => { const p = u.gait + i * Math.PI, sw = Math.sin(p) < 0, hip = -.36 * Math.cos(p), knee = sw ? -Math.sin(p) * .75 : .04; leg.rotation.x = hip - (sw ? knee * .3 : 0); u.knees[i].rotation.x = knee; u.ankles[i].rotation.x = -(leg.rotation.x + knee); if (!sw) low = 1.05 * (1 - Math.cos(hip)); });
    u.body.position.y = -low; u.torso.rotation.y = Math.cos(u.gait) * .06; A.forEach((a, i) => a.rotation.x = (i ? 1 : -1) * -Math.cos(u.gait) * .16); drag = 1;
  }
  if (act === 'raise' || act === 'charge' || act === 'release') {
    const up = act === 'raise' ? k : 1;
    A[1].rotation.x = -1.5 * up; A[1].rotation.z = .12; E[1].rotation.x = -.12; u.hands[1].rotation.x = -.45 * up; u.torso.rotation.y = -.16 * up; curl = act === 'release' ? 0 : .5 - .3 * k; pw = act === 'raise' ? k * .4 : 1;
    if (act === 'charge') { A[1].rotation.x += Math.sin(t * 26) * .012 * k; u.head.rotation.x = .12; }
    if (act === 'release') { u.torso.rotation.y = -.16 + .34 * k; A[1].rotation.x = -1.5 - .1 * k; u.torso.rotation.x = .1 * k; u.legs[1].rotation.x = -.22 * k; u.knees[1].rotation.x = .28 * k; u.legs[0].rotation.x = .16 * k; }
  }
  const al = u.init ? Math.min(1, dt * 8) : 1; u.init = true;
  nodes.forEach((n, i) => { const p = prev[i]; n.rotation.x = p[0] + (n.rotation.x - p[0]) * al; n.rotation.y = p[1] + (n.rotation.y - p[1]) * al; n.rotation.z = p[2] + (n.rotation.z - p[2]) * al; });
  u.body.position.y = py + (u.body.position.y - py) * al;
  u.fingers.forEach(f => f.forEach(q => q.rotation.x = -curl * .9));
  u.drag = (u.drag || 0) + (drag - (u.drag || 0)) * Math.min(1, dt * 4);
  u.panels.forEach(p => { const back = -Math.cos(p.ang), wind = Math.sin(t * 1.6 + p.seed) * .04 + Math.sin(t * 2.9 + p.seed * 2) * .02;
    p.s1.rotation.x = -(p.out + wind + u.drag * Math.max(0, back) * .22 + pw * .14);
    p.s2.rotation.x = -(wind * 1.6 + u.drag * back * .16 + pw * .18 + .02);
    p.s2.rotation.z = Math.sin(t * 2.2 + p.seed) * .025; });
  u.lineM.opacity = pw * (.7 + .3 * Math.sin(t * 20));
  u.eyeM.color.setHex(0x3a1a5a).multiplyScalar(.6 + pw * 1.4 + Math.max(0, Math.sin(t * .9)) * .5);
  u.mist.forEach((m, i) => { const a = i * 2.4 + t * (.35 + (i % 3) * .1), h = (t * .18 + i / u.mist.length) % 1; m.position.set(Math.cos(a) * (.45 + h * .25), .1 + h * 1.1, Math.sin(a) * (.4 + h * .2)); m.material.opacity = .24 * Math.sin(h * Math.PI) * (1 + pw); });
};
})(0);
