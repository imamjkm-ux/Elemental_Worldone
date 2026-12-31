/* earth_models.js - V2.16.0: model prosedural Bab 3 (Tharok + 4 monster). Tanpa aset eksternal / .glb.
   Muat SEBELUM earth_world.js. */
(function () {
'use strict';
const J = window.JKM = window.JKM || {}, T = window.THREE, TAU = Math.PI * 2;
const E = J.EarthM = {};
const rnd = (i) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };

let stoneTex = null;
E.stoneTexture = function () {
  if (stoneTex) return stoneTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#9a9d9a'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) { const v = 90 + rnd(i) * 110 | 0; x.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.5)'; x.fillRect(rnd(i + 1) * 128, rnd(i + 2) * 128, 2 + rnd(i + 3) * 5, 2 + rnd(i + 4) * 4); }
  for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(70,120,55,' + (.25 + rnd(i + 9) * .35) + ')'; x.beginPath(); x.arc(rnd(i + 5) * 128, rnd(i + 6) * 128, 1 + rnd(i + 7) * 6, 0, TAU); x.fill(); }
  x.strokeStyle = 'rgba(45,48,44,.75)'; x.lineWidth = 2;
  for (let y = 0; y <= 128; y += 32) { x.beginPath(); x.moveTo(0, y); x.lineTo(128, y); x.stroke(); for (let bx = (y / 32 % 2) * 24; bx <= 128; bx += 48) { x.beginPath(); x.moveTo(bx, y); x.lineTo(bx, y + 32); x.stroke(); } }
  x.lineWidth = 1; for (let i = 0; i < 9; i++) { let px = rnd(i + 40) * 128, py = rnd(i + 51) * 128; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (rnd(i * 7 + k) - .5) * 16; py += rnd(i * 9 + k + 3) * 9; x.lineTo(px, py); } x.stroke(); }
  stoneTex = new T.CanvasTexture(c); stoneTex.wrapS = stoneTex.wrapT = T.RepeatWrapping; return stoneTex;
};

/* V2.17.0: akar organik - tebal tidak seragam, serat/retakan kulit kayu, lumut, cabang kecil (satu geometri per akar) */
let barkTex = null;
E.barkTexture = function () {
  if (barkTex) return barkTex;
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#d8d0c4'; x.fillRect(0, 0, 64, 128);
  for (let i = 0; i < 90; i++) { let px = rnd(i + 2) * 64, py = rnd(i + 3) * 128; const v = 70 + rnd(i + 4) * 90 | 0; x.strokeStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.lineWidth = 1 + rnd(i + 5) * 2; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (rnd(i * 5 + k) - .5) * 7; py += 6 + rnd(i * 3 + k) * 8; x.lineTo(px, py); } x.stroke(); }
  barkTex = new T.CanvasTexture(c); barkTex.wrapS = barkTex.wrapT = T.RepeatWrapping; return barkTex;
};
E.rootGeo = function (pts, r, o) {
  o = o || {};
  const P = [], C = [], UV = [], I = [];
  const tube = (points, rad, seg, seed, branches) => {
    const cv = new T.CatmullRomCurve3(points), fr = cv.computeFrenetFrames(seg, false), len = cv.getLength(), R = 7, base = P.length / 3, q = new T.Vector3();
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, p = cv.getPointAt(t), N = fr.normals[i], B = fr.binormals[i];
      const w = rad * (1.25 - .8 * t) * (1 + .2 * Math.sin(t * len * 3.1 + seed) + (rnd(seed + i * 3) - .5) * .3) * (i === seg ? .25 : 1);
      for (let j = 0; j <= R; j++) {
        const a = j / R * TAU, ridge = Math.sin(a * 3 + t * len * 2.2 + seed), rr = w * (1 + .2 * ridge);
        q.set(0, 0, 0).addScaledVector(N, Math.cos(a)).addScaledVector(B, Math.sin(a));
        P.push(p.x + q.x * rr, p.y + q.y * rr, p.z + q.z * rr); UV.push(j / R * 2, t * len * .6);
        const sh = .78 + .3 * (ridge * .5 + .5) + (rnd(seed + i * 11 + (j % R)) - .5) * .25;
        if (q.y > .35 && Math.sin(t * len * 1.7 + seed * 2 + a) > .1) C.push(.75 * sh, 1.7 * sh, .95 * sh); else C.push(sh, sh, sh);
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < R; j++) { const a = base + i * (R + 1) + j, b = a + R + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    for (let k = 0; k < branches; k++) {
      const t = .22 + .6 * (k + .5) / branches, p = cv.getPointAt(t), tg = cv.getTangentAt(t), s = seed + k * 13;
      const side = new T.Vector3(rnd(s + 1) - .5, rnd(s + 2) * .7, rnd(s + 3) - .5).normalize(), L = Math.min(len * .24, rad * 6) * (.7 + rnd(s + 4) * .6);
      const m = p.clone().addScaledVector(side, L * .6).addScaledVector(tg, L * .2), e = m.clone().addScaledVector(side, L * .35).addScaledVector(tg, L * .35); e.y += (rnd(s + 5) - .3) * L * .6;
      tube([p, m, e], rad * .34, 5, s, 0);
    }
  };
  const v = pts.map((a, i) => { const p = new T.Vector3(a[0], a[1], a[2]); if (i && i < pts.length - 1) { p.x += (rnd(i * 17 + r * 100) - .5) * r * 1.6; p.z += (rnd(i * 29 + r * 90) - .5) * r * 1.6; } return p; });
  const seg = o.seg || 16;
  tube(v, r, seg, o.seed != null ? o.seed : Math.abs(pts[0][0] * 7 + pts[pts.length - 1][2] * 3 + r * 50) % 97, o.branches != null ? o.branches : 3);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
};

/* kit per-model: material sendiri (agar kilatan saat terkena serangan tidak menular), geometri dibagi */
const G = {};
const geo = (k, f) => G[k] || (G[k] = f());
function rockGeo(seed) {
  return geo('rock' + seed, () => { const g = new T.DodecahedronGeometry(1, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .82 + rnd(seed * 31 + Math.round(x * 7) * 3 + Math.round(y * 7) * 11 + Math.round(z * 7) * 17) * .34; p.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals(); return g; });
}
function kit() {
  const mats = [], cache = {};
  const lam = (c, e, tex) => { const k = c + '_' + (e || 0) + (tex ? 't' : ''); if (cache[k]) return cache[k];
    const m = new T.MeshLambertMaterial({ color: c, emissive: e || 0, flatShading: true }); if (tex) m.map = E.stoneTexture(); m.userData.be = e || 0; mats.push(m); return cache[k] = m; };
  const add = (p, g, m, x, y, z, sx, sy, sz) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (sx != null) o.scale.set(sx, sy, sz); p.add(o); return o; };
  const rock = (p, x, y, z, sx, sy, sz, s, c) => { const o = add(p, rockGeo(s || 1), lam(c || 0x70767a, 0, true), x, y, z, sx, sy, sz); o.rotation.set(rnd(s + x) * .5, rnd(s + y) * 3, rnd(s + z) * .5); return o; };
  const glow = (p, g, c, x, y, z, sx, sy, sz) => add(p, g, lam(c, c), x, y, z, sx, sy, sz);
  const root = (p, pts, r, c) => { const col = c || 0x5b4028, k = 'root_' + col; let m = cache[k]; if (!m) { m = new T.MeshLambertMaterial({ color: col, vertexColors: true, map: E.barkTexture() }); m.userData.be = 0; mats.push(m); cache[k] = m; }
    return add(p, E.rootGeo(pts, r * 1.15, { seg: 12, branches: r > .07 ? 2 : 0 }), m, 0, 0, 0); };
  const grp = (p, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); p.add(g); return g; };
  return { mats, lam, add, rock, glow, root, grp };
}
E.rockGeo = seed => rockGeo(seed);
/* pilar batu runcing (duri bumi): badan bersegi tidak rata, ujung pecah */
E.spikeGeo = function (seed) {
  return geo('spike' + seed, () => { const g = new T.CylinderGeometry(.22, 1, 1, 7, 5), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .72 + rnd(seed * 13 + Math.round(x * 9) * 5 + Math.round(y * 9) * 19 + Math.round(z * 9) * 23) * .6; p.setXYZ(i, x * k, y + (y > .45 ? (rnd(seed + Math.round(x * 20) + Math.round(z * 30)) - .4) * .16 : 0), z * k); }
    g.translate(0, .5, 0); g.computeVertexNormals(); return g; });
};
const box = () => geo('box', () => new T.BoxGeometry(1, 1, 1));
const oct = () => geo('oct', () => new T.OctahedronGeometry(1, 0));
const sph = () => geo('sph', () => new T.SphereGeometry(1, 8, 6));
const cone = () => geo('cone', () => new T.ConeGeometry(1, 1, 6));
const EMERALD = 0x35e08a;

/* ---------- THAROK: tinggi ~5,5 m (skala 1) ---------- */
E.tharok = function () {
  const K = kit(), g = new T.Group(), u = g.userData, body = K.grp(g);
  u.body = body; u.pieces = [];
  const piece = (o) => { u.pieces.push(o); return o; };
  /* kaki */
  /* kaki V2.17.0: pinggul -> lutut -> pergelangan, agar bisa melangkah */
  u.knees = []; u.ankles = [];
  u.legs = [-1, 1].map(s => { const L = K.grp(body, s * .85, 2.0, 0); K.rock(L, 0, -.42, 0, .56, .66, .62, 2); K.rock(L, 0, -.1, .1, .42, .3, .42, 41, 0x5d6366);
    const knee = K.grp(L, s * .04, -.9, 0); u.knees.push(knee); K.rock(knee, 0, .02, .2, .36, .3, .3, 42, 0x656b6e); K.rock(knee, s * .02, -.45, .02, .5, .62, .55, 3);
    const ankle = K.grp(knee, s * .04, -.88, 0); u.ankles.push(ankle); K.rock(ankle, 0, -.02, .22, .72, .3, .95, 4, 0x5d6366);
    for (let t = -1; t <= 1; t++) K.rock(ankle, t * .3, -.1, 1.0, .16, .14, .22, 43 + t, 0x4b5052);
    K.glow(L, box(), EMERALD, s * .1, -.5, .6, .05, .5, .04).rotation.z = s * .25; K.glow(knee, box(), EMERALD, s * .06, -.4, .56, .04, .42, .04).rotation.z = -s * .3; K.glow(knee, sph(), 0x3f7a35, s * .2, .2, .1, .3, .12, .3); return L; });
  const hips = piece(K.grp(body, 0, 2.15, 0)); K.rock(hips, 0, 0, 0, 1.15, .55, .8, 5, 0x5d6366);
  const torso = u.torso = piece(K.grp(body, 0, 3.15, 0));
  K.rock(torso, 0, -.25, 0, 1.1, .8, .8, 6); K.rock(torso, 0, .55, -.05, 1.6, .95, 1.0, 7); K.rock(torso, -.75, .55, .35, .65, .55, .55, 8); K.rock(torso, .75, .55, .35, .65, .55, .55, 9);
  u.chest = K.glow(torso, oct(), EMERALD, 0, .42, 1.06, .36, .52, .24);
  u.plates = [-1, 1].map(s => K.rock(torso, s * .34, .42, 1.14, .34, .6, .16, 10 + s, 0x656b6e));   // menutup kristal; membuka saat tenang
  [[-.6, .1, .86, .5], [.62, .05, .86, -.6], [-.35, .95, .86, -.4], [.4, .98, .86, .5], [0, -.45, .78, .1]].forEach(c => { const m = K.glow(torso, box(), EMERALD, c[0], c[1], c[2], .07, .55, .05); m.rotation.z = c[3]; });
  /* bahu + tangan */
  u.arms = [-1, 1].map(s => { const A = K.grp(body, s * 1.85, 3.95, 0); K.rock(A, s * .05, .05, 0, .8, .7, .75, 11); K.rock(A, s * .2, -.75, 0, .42, .65, .45, 12);
    K.rock(A, s * .3, -1.65, .05, .55, .75, .55, 13); K.rock(A, s * .34, -2.55, .12, .72, .6, .72, 14, 0x5d6366);
    for (let i = -1; i <= 1; i++) K.rock(A, s * .34 + i * .3, -3.05, .35, .14, .28, .18, 15 + i);
    K.glow(A, box(), EMERALD, s * .62, -1.6, .32, .05, .6, .05).rotation.z = s * .3;
    K.glow(A, sph(), 0x3f7a35, s * .1, .62, 0, .55, .16, .5); return piece(A); });
  /* kepala helm, rahang, mata, tanduk cabang membatu */
  const head = u.head = piece(K.grp(body, 0, 4.55, .25));
  K.rock(head, 0, .15, 0, .58, .52, .56, 16); K.add(head, box(), K.lam(0x5d6366, 0, true), 0, .42, .18, .95, .16, .72); K.add(head, box(), K.lam(0x5d6366, 0, true), 0, .1, .52, .12, .48, .1);
  u.eyes = [-1, 1].map(s => K.glow(head, sph(), EMERALD, s * .22, .2, .53, .09, .065, .05));
  u.jaw = K.add(head, box(), K.lam(0x4b5052, 0, true), 0, -.25, .34, .62, .18, .38);
  K.add(head, box(), K.lam(0x0a0f0c), 0, -.11, .52, .42, .05, .04);
  [-1, 1].forEach(s => { K.root(head, [[s * .4, .4, 0], [s * .75, .8, -.05], [s * .82, 1.2, 0], [s * 1.05, 1.45, .05]], .11, 0x8b8f86);
    K.root(head, [[s * .75, .8, -.05], [s * 1.15, .9, .05], [s * 1.35, 1.12, 0]], .07, 0x8b8f86); K.root(head, [[s * .82, 1.2, 0], [s * .68, 1.55, -.05]], .06, 0x8b8f86); });
  /* akar: punggung seperti sayap, bahu, pinggang */
  const roots = u.roots = piece(K.grp(body));
  u.wings = [-1, 1].map(s => { const w = K.grp(roots, s * .5, 3.7, -.8);
    K.root(w, [[0, 0, 0], [s * 1.0, .8, -.4], [s * 2.1, 1.35, -.45], [s * 3.0, 1.0, -.35]], .14); K.root(w, [[s * 1.0, .8, -.4], [s * 1.7, .2, -.5], [s * 2.6, -.2, -.4]], .09);
    K.root(w, [[s * 2.1, 1.35, -.45], [s * 2.5, 2.0, -.4]], .07); K.root(w, [[0, -.2, 0], [s * .9, -.6, -.3], [s * 1.5, -1.4, -.2]], .08);
    for (let i = 0; i < 6; i++) K.glow(w, oct(), 0x4f9b3c, s * (1.2 + rnd(i) * 1.7), .2 + rnd(i + 3) * 1.6, -.45, .16, .07, .16);
    return w; });
  [-1, 1].forEach(s => K.root(roots, [[s * 1.2, 4.6, .2], [s * 2.0, 4.55, .6], [s * 2.35, 3.6, .55], [s * 1.9, 3.0, .2]], .09));
  K.root(roots, [[-1.2, 2.3, .3], [-.4, 2.0, .9], [.5, 2.35, .85], [1.2, 2.15, .2]], .11); K.root(roots, [[1.15, 2.4, -.3], [0, 2.55, -.95], [-1.15, 2.2, -.3]], .11);
  [[-1.4, 4.7, -.2], [1.6, 4.62, 0], [.2, 4.15, -.85], [-.6, 2.5, .72]].forEach(p => K.glow(body, sph(), 0x3c6e30, p[0], p[1], p[2], .34, .13, .3));
  u.pieces.forEach(o => o.userData.rest = o.position.clone());
  u.mats = K.mats; return g;
};
/* pose: t=waktu, act: idle|walk|slam|fist|spikes|throw|grasp|whirl|prison|roar|break|calm|talk; k = 0..1 (persiapan); hit = sedang kena pukul.
   V2.17.0: langkah dihitung dari jarak tempuh (kaki tidak meluncur), lutut menekuk saat mengayun, transisi antar pose dihaluskan. */
const STEP = 1.5, AMP = .42, LEG = 1.85;
E.poseTharok = function (g, t, act, k, hit) {
  const u = g.userData, a = u.arms, B = u.body;
  const dt = Math.min(.1, Math.max(0, t - (u.t == null ? t : u.t))); u.t = t;
  const moved = u.px == null ? 0 : Math.hypot(g.position.x - u.px, g.position.z - u.pz); u.px = g.position.x; u.pz = g.position.z;
  const nodes = [B, u.torso, u.head].concat(a, u.legs, u.knees, u.ankles);
  const prev = nodes.map(n => [n.rotation.x, n.rotation.y, n.rotation.z]); const prevY = B.position.y;
  B.position.y = 0; B.rotation.set(0, 0, 0); u.torso.rotation.set(Math.sin(t * 1.4) * .02, 0, 0); u.head.rotation.set(0, Math.sin(t * .6) * .12, 0);
  a.forEach((o, i) => o.rotation.set(Math.sin(t * 1.4 + i) * .05, 0, (i ? 1 : -1) * (.06 + Math.sin(t * 1.4) * .02)));
  u.legs.concat(u.knees, u.ankles).forEach(o => o.rotation.set(0, 0, 0));
  u.chest.scale.set(.36, .52, .24).multiplyScalar(1 + .12 * Math.sin(t * 3));
  u.wings.forEach((w, i) => w.rotation.z = Math.sin(t * .9 + i) * .05 * (i ? 1 : -1));
  u.jaw.position.y = -.25 - (act === 'talk' || act === 'roar' ? Math.abs(Math.sin(t * 9)) * .12 : 0);
  if (act === 'walk') {
    const before = u.gait || 0; u.gait = before + (moved < 2 ? moved : 0) * Math.PI / STEP + (moved < .001 ? dt * 1.5 : 0);
    u.stepped = Math.floor(u.gait / Math.PI) !== Math.floor(before / Math.PI);
    let low = 0;
    u.legs.forEach((leg, i) => { const p = u.gait + i * Math.PI, sw = Math.sin(p) < 0, hip = -AMP * Math.cos(p), knee = sw ? -Math.sin(p) * .95 : .06;
      leg.rotation.x = hip - (sw ? knee * .35 : 0); u.knees[i].rotation.x = knee; u.ankles[i].rotation.x = -(leg.rotation.x + knee); if (!sw) low = LEG * (1 - Math.cos(hip)); });
    const s = Math.sin(u.gait);
    B.position.y = -low; B.rotation.z = s * .055; B.rotation.x = .05;
    u.torso.rotation.y = Math.cos(u.gait) * .14; u.torso.rotation.z = -s * .04; u.head.rotation.y = -u.torso.rotation.y * .8;
    a.forEach((o, i) => { o.rotation.x = (i ? 1 : -1) * Math.cos(u.gait) * -.34 - .05; o.rotation.z = (i ? 1 : -1) * .14; });
  } else u.stepped = false;
  const crouch = c => { u.legs.forEach((o, i) => { o.rotation.x = -.45 * c; u.knees[i].rotation.x = .85 * c; u.ankles[i].rotation.x = -.4 * c; }); B.position.y -= .34 * c; };
  if (act === 'slam' || act === 'break') { a.forEach(o => o.rotation.x = -2.7 * k); u.torso.rotation.x = -.25 * k; crouch(act === 'break' ? (1 - k) * .8 : k * .5); if (act === 'break') B.position.y += k * 1.2; }
  if (act === 'fist') { a[1].rotation.x = -2.6 * k; u.torso.rotation.y = -.45 * k; u.legs[0].rotation.x = -.3 * k; u.knees[0].rotation.x = .4 * k; u.legs[1].rotation.x = .25 * k; }
  if (act === 'spikes' || act === 'grasp') { a.forEach((o, i) => { o.rotation.x = -1.2 * k; o.rotation.z = (i ? 1 : -1) * .5 * k; }); crouch(k * .7); u.torso.rotation.x = .2 * k; }
  if (act === 'throw') { a.forEach(o => o.rotation.x = -3.0 * k); u.torso.rotation.x = -.35 * k; crouch(k * .4); }
  if (act === 'whirl') { a.forEach((o, i) => o.rotation.z = (i ? 1 : -1) * 1.45 * k); u.torso.rotation.y = k * Math.sin(t * 10) * .7; u.wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * .5 * k); crouch(.4 * k); }
  if (act === 'prison') { a.forEach((o, i) => { o.rotation.x = -1.7 * k; o.rotation.z = (i ? -1 : 1) * .35 * k; }); crouch(.3 * k); }
  if (act === 'roar') { u.head.rotation.x = -.45 * k; a.forEach((o, i) => o.rotation.z = (i ? 1 : -1) * .9 * k); u.chest.scale.multiplyScalar(1 + .5 * k); u.torso.rotation.x = -.2 * k; }
  if (act === 'calm') { u.head.rotation.x = .35 * k; u.torso.rotation.x = .18 * k; a.forEach(o => o.rotation.x = .1); crouch(k);
    u.plates.forEach((p, i) => p.position.x = (i ? 1 : -1) * (.34 + .42 * k)); }
  else u.plates.forEach((p, i) => p.position.x = (i ? 1 : -1) * .34);
  if (hit) { u.torso.rotation.x -= .16; u.head.rotation.x -= .22; u.torso.rotation.z += Math.sin(t * 40) * .05; }
  const al = u.init ? Math.min(1, dt * (act === 'walk' ? 18 : 11)) : 1; u.init = true;
  nodes.forEach((n, i) => { const p = prev[i]; n.rotation.x = p[0] + (n.rotation.x - p[0]) * al; n.rotation.y = p[1] + (n.rotation.y - p[1]) * al; n.rotation.z = p[2] + (n.rotation.z - p[2]) * al; });
  B.position.y = prevY + (B.position.y - prevY) * al;
};

/* ---------- monster ---------- */
E.crawler = function () {
  const K = kit(), g = new T.Group(), b = K.grp(g), head = K.grp(b, 0, .75, .95);
  K.rock(b, 0, .85, 0, .8, .5, 1.05, 21); K.rock(b, 0, 1.25, -.15, .55, .3, .7, 22, 0x5d6366); K.glow(b, sph(), 0x3f7a35, .1, 1.5, -.2, .4, .12, .5);
  [-.5, 0, .45].forEach((z, i) => K.rock(b, 0, 1.45, z, .16, .3, .16, 23 + i));
  K.rock(head, 0, 0, .1, .42, .32, .42, 26); K.add(head, box(), K.lam(0x4b5052), 0, -.22, .32, .5, .12, .3);
  [-1, 1].forEach(s => K.glow(head, sph(), EMERALD, s * .18, .08, .46, .08, .07, .05));
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(p => { const L = K.grp(b, p[0] * .7, .75, p[1] * .6); K.rock(L, p[0] * .12, -.22, 0, .22, .3, .22, 27); K.rock(L, p[0] * .18, -.6, .06, .2, .2, .28, 28); return L; });
  return { group: g, mats: K.mats, parts: { body: b, head, legs } };
};
E.stalker = function () {
  const K = kit(), g = new T.Group(), b = K.grp(g);
  const legs = [-1, 1].map(s => { const L = K.grp(b, s * .25, 1.0, 0); K.root(L, [[0, 0, 0], [s * .22, -.4, .12], [s * .12, -.75, -.1], [s * .3, -1.0, .2]], .1); return L; });
  K.root(b, [[0, .9, 0], [.18, 1.3, .05], [-.15, 1.7, -.05], [.05, 2.15, .05]], .2, 0x4a321f); K.root(b, [[.2, 1.0, .1], [-.22, 1.45, .2], [.22, 1.85, .12]], .07, 0x2f5a24);
  const head = K.grp(b, .05, 2.3, .08); K.add(head, oct(), K.lam(0x4a321f), 0, 0, 0, .3, .34, .28);
  [-1, 1].forEach(s => { K.glow(head, sph(), 0xc8ff4a, s * .11, .02, .22, .05, .08, .04); K.root(head, [[s * .15, .15, 0], [s * .4, .5, -.05], [s * .3, .75, 0]], .04); });
  const arms = [-1, 1].map(s => { const A = K.grp(b, s * .25, 1.9, 0); K.root(A, [[0, 0, 0], [s * .45, -.2, .1], [s * .55, -.8, .25], [s * .4, -1.3, .45]], .08); K.root(A, [[s * .55, -.8, .25], [s * .8, -1.15, .3]], .04);
    K.glow(A, cone(), 0x4f9b3c, s * .42, -1.38, .48, .07, .25, .07).rotation.x = 2.4; return A; });
  return { group: g, mats: K.mats, parts: { body: b, head, legs, arms } };
};
E.sentinel = function () {
  const K = kit(), g = new T.Group(), b = K.grp(g);
  const legs = [-1, 1].map(s => { const L = K.grp(b, s * .55, 1.1, 0); K.add(L, box(), K.lam(0x62676a, 0, true), 0, -.55, 0, .55, 1.1, .6); K.add(L, box(), K.lam(0x4b5052, 0, true), 0, -1.0, .12, .7, .22, .85); return L; });
  K.add(b, box(), K.lam(0x70767a, 0, true), 0, 1.95, 0, 1.7, 1.5, 1.0); K.add(b, box(), K.lam(0x4b5052, 0, true), 0, 1.2, 0, 1.2, .3, .8);
  K.add(b, box(), K.lam(0xa8914a), 0, 2.72, 0, 1.8, .14, 1.08);
  const core = K.glow(b, oct(), EMERALD, 0, 2.0, .58, .3, .38, .16);
  const head = K.grp(b, 0, 3.05, .05); K.add(head, box(), K.lam(0x62676a, 0, true), 0, 0, 0, .7, .55, .65); K.glow(head, box(), EMERALD, 0, .03, .34, .46, .09, .03); K.add(head, cone(), K.lam(0xa8914a), 0, .48, 0, .2, .45, .2);
  const arms = [-1, 1].map(s => { const A = K.grp(b, s * 1.15, 2.55, 0); K.add(A, box(), K.lam(0x62676a, 0, true), 0, 0, 0, .65, .6, .75); K.add(A, box(), K.lam(0x70767a, 0, true), s * .08, -.75, 0, .4, .95, .45); K.add(A, box(), K.lam(0x4b5052, 0, true), s * .1, -1.45, .08, .65, .55, .65); return A; });
  return { group: g, mats: K.mats, parts: { body: b, head, legs, arms, core } };
};
E.warden = function () {
  const K = kit(), g = new T.Group(), b = K.grp(g);
  const legs = [-1, 1].map(s => { const L = K.grp(b, s * .4, 1.45, 0); K.root(L, [[0, 0, 0], [s * .12, -.7, .15], [s * .05, -1.35, 0]], .2, 0x2f6b34); K.rock(L, s * .06, -1.35, .12, .26, .18, .36, 31); return L; });
  K.rock(b, 0, 2.1, 0, .65, .75, .48, 32, 0x8a8f7a); K.rock(b, 0, 1.55, 0, .42, .35, .34, 33);
  const core = K.glow(b, oct(), 0x7dffb0, 0, 2.2, .48, .18, .28, .12);
  [-1, 1].forEach(s => { K.root(b, [[s * .1, 1.4, .3], [s * .55, 1.9, .45], [s * .3, 2.55, .45], [s * .7, 2.75, .1]], .055, 0x25c06a); K.rock(b, s * .78, 2.65, 0, .36, .3, .38, 34);
    for (let i = 0; i < 4; i++) K.glow(b, cone(), 0x9fe060, s * (.62 + i * .14), 2.95 + (i % 2) * .15, -.1, .07, .42, .07).rotation.z = -s * (.3 + i * .15); });
  const head = K.grp(b, 0, 3.05, .05); K.rock(head, 0, 0, 0, .34, .36, .32, 35, 0x8a8f7a); [-1, 1].forEach(s => K.glow(head, sph(), 0x7dffb0, s * .12, .04, .29, .06, .05, .03));
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; K.glow(head, cone(), 0x2f9b4a, Math.cos(a) * .3, .36, Math.sin(a) * .3, .08, .4, .08).rotation.set(Math.sin(a) * .6, 0, -Math.cos(a) * .6); }
  const arms = [-1, 1].map(s => { const A = K.grp(b, s * .82, 2.55, 0); K.root(A, [[0, 0, 0], [s * .28, -.6, .05], [s * .2, -1.35, .3]], .15, 0x2f6b34); K.rock(A, s * .2, -1.45, .32, .26, .28, .26, 36); K.root(A, [[0, -.1, .1], [s * .5, -.9, .25], [s * .25, -1.5, .5]], .04, 0x25c06a); return A; });
  return { group: g, mats: K.mats, parts: { body: b, head, legs, arms, core } };
};
/* animasi monster: idle, gerak, serang (k: persiapan 0..1, strike), terkena (hit), kalah (dead 0..1) */
E.animate = function (kind, parts, t, st) {
  const p = parts, b = p.body, walk = st.moving ? Math.sin(t * 9) : 0;
  b.rotation.set(0, 0, 0); b.position.set(0, Math.sin(t * 2.2) * .03, 0);
  p.head.rotation.set(Math.sin(t * 1.3) * .06, Math.sin(t * .7) * .25, 0);
  if (kind === 'crawler') {
    p.legs.forEach((l, i) => l.rotation.x = walk * .6 * ((i === 0 || i === 3) ? 1 : -1));
    if (st.act === 'Stone Bite') { p.head.position.z = .95 + st.k * .25 - st.strike * .1; p.head.rotation.x = -st.k * .7 + st.strike * 1.4; } else p.head.position.z = .95;
    if (st.act === 'Ground Roll') { b.rotation.x = st.strike > 0 ? t * 14 : -st.k * .5; b.position.y += st.strike > 0 ? .5 : 0; }
    if (st.act === 'Rock Shard') b.rotation.x = -st.k * .35 + st.strike * .3;
  } else {
    p.legs.forEach((l, i) => l.rotation.x = walk * .5 * (i ? 1 : -1));
    p.arms.forEach((a, i) => { a.rotation.set(walk * .35 * (i ? -1 : 1), 0, (i ? 1 : -1) * Math.sin(t * 2 + i) * .05); });
    if (st.act) {
      const up = st.strike > 0 ? -1.2 + (1 - st.strike) * .4 : -2.6 * st.k;
      if (st.act === 'Vine Whip') { p.arms[1].rotation.x = up; b.rotation.y = st.strike > 0 ? .6 : -.5 * st.k; }
      else if (st.act === 'Regeneration' || st.act === 'Nature Pulse') p.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 1.6 * Math.max(st.k, st.strike); });
      else if (st.act === 'Stone Wall' || st.act === 'Thorn Barrage' || st.act === 'Root Snare') p.arms.forEach(a => a.rotation.x = -1.7 * Math.max(st.k, st.strike));
      else p.arms.forEach(a => a.rotation.x = up);
      if (st.act === 'Burrow') b.position.y -= 2.4 * Math.max(st.k, st.strike);
    }
    if (p.core) p.core.rotation.y = t * 2;
  }
  if (st.hidden) b.position.y -= 2.6 * st.hidden;
  if (st.hit > 0) { b.rotation.z = Math.sin(t * 40) * .12; b.position.z -= .18 * (st.hit / .12); }
  if (st.dead > 0) { b.rotation.z = st.dead * 1.4; b.position.y -= st.dead * .8; }
};
})();
