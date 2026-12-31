/* wind_world.js - V2.18.0: BAB 4, realm 'skies' (The Shattered Skies): Broken Skybridge, Stormbound Ruins,
   The Fallen Kingdom. Medan, tabrakan, arus angin, pusaran, mekanisme, penjaga, langit & badai, audio angin.
   Muat setelah earth_quest.js dan wind_models.js. Quest, boss, dan sinematik ada di wind_quest.js. */
(function boot(n) {
'use strict';
const J = window.JKM, T = window.THREE, S = J && J.Story, WM = J && J.WindM, EM = J && J.EarthM;
if (!(S && S.K && S.addInter && S.REALMS && S.sitePos && S.spawnMon && S.setEnv && WM && EM && J.Game && J.Game.scene && J.VFX && S.C && S.C.Player && S.C.Player.parts && S.C.Monsters && J.rpg && J.Earth)) { if ((n || 0) < 900) setTimeout(() => boot((n || 0) + 1), 100); return; }
if (J.Wind) return;
const C = S.C, G = J.Game, P = C.Player, St = J.rpg.Stats, TAU = Math.PI * 2, hyp = Math.hypot, V = () => J.VFX;
const CX = 4600, CZ = -4600, RAD = 330;
const W = J.Wind = { v: '2.18.0', CX, CZ, mons: [], clock: 0, storm: 0, jit: 0, err: null };
const fl = W.fl = k => !!S.st.flags[k];
const setf = W.setf = (k, v) => { if (v === false) delete S.st.flags[k]; else S.st.flags[k] = true; try { S.save(); } catch (e) {} };
const toast = W.toast = (t, k) => C.UI.toast(t, k || 'good');
const sfx = W.sfx = (name, v) => { try { if (C.Audio) C.Audio.sfx(name, v == null ? .7 : v); } catch (e) {} };
const rnd = i => { const v = Math.sin(i * 57.31 + 4.7) * 24634.6345; return v - Math.floor(v); };

S.REALMS.skies = { name: 'The Shattered Skies', cx: CX, cz: CZ, R: RAD - 10, floor: 40, bg: 0x8fb4cf, fog: 0x9fbdd1, fogN: 110, fogF: 620, floorCol: 0x8d948f, ret: 'es_door' };
const inside = W.inside = p => hyp((p || P.pos).x - CX, (p || P.pos).z - CZ) < RAD;

/* ---------- medan (koordinat lokal) ---------- */
const DISC = {
  A1: [0, 150, 18, 40, 1], S1: [0, 116, 8, 40, 2], A2: [-26, 108, 11, 40, 3], DEAD: [22, 120, 7, 40, 4], A3: [0, 94, 11, 40, 5], B1: [29, 84, 10, 48, 6], B2: [0, 64, 15, 52, 7],
  C: [0, 0, 34, 44, 8], M1: [-60, 8, 13, 44, 9], M2: [62, 6, 13, 44, 10], M3: [44, -40, 12, 52, 11],
  D: [0, 170 * -1, 93, 46, 12]
};
const edgeR = (d, a) => d[2] * (1 + (d[2] > 40 ? .012 : .035) * Math.sin(3 * a + d[4]) + (d[2] > 40 ? .008 : .025) * Math.sin(7 * a + d[4] * 2));
const RAMP = [];
function ramp(x1, z1, x2, z2, w, h1, h2, on, kind) { const r = { x1, z1, x2, z2, w, h1, h2, on, kind: kind || 'stone', L: hyp(x2 - x1, z2 - z1) }; RAMP.push(r); return r; }
function link(a, b, w, on, kind) { const A = DISC[a], B = DISC[b], dx = B[0] - A[0], dz = B[1] - A[1], d = hyp(dx, dz), ux = dx / d, uz = dz / d;
  return ramp(A[0] + ux * (A[2] - 1.4), A[1] + uz * (A[2] - 1.4), B[0] - ux * (B[2] - 1.4), B[1] - uz * (B[2] - 1.4), w, A[3], B[3], on, kind); }
link('A1', 'S1', 5.5); link('S1', 'DEAD', 3.6); link('S1', 'A2', 4); link('A2', 'A3', 3.4); link('B2', 'B1', 4.6);
const BR1 = ramp(0, 50.4, 0, 32.2, 6, 52, 44, () => fl('sk_bridge1'), 'wind');
link('C', 'M1', 5); link('C', 'M2', 5.4);
const BR2 = ramp(0, -32, 0, -79, 7.5, 44, 46, () => fl('sk_bridge2'), 'wind');

function groundAt(x, z) {
  const lx = x - CX, lz = z - CZ; let h = -50;
  for (const k in DISC) { const d = DISC[k], dx = lx - d[0], dz = lz - d[1], q = dx * dx + dz * dz; if (q > d[2] * d[2] * 1.15) continue;
    if (Math.sqrt(q) <= edgeR(d, Math.atan2(dx, dz)) && d[3] > h) h = d[3]; }
  for (const r of RAMP) { if (r.on && !r.on()) continue; const vx = (r.x2 - r.x1) / r.L, vz = (r.z2 - r.z1) / r.L, t = (lx - r.x1) * vx + (lz - r.z1) * vz; if (t < -.3 || t > r.L + .3) continue;
    if (Math.abs((lx - r.x1) * vz - (lz - r.z1) * vx) > r.w / 2) continue; const y = r.h1 + (r.h2 - r.h1) * Math.max(0, Math.min(1, t / r.L)); if (y > h) h = y; }
  return h;
}
W.groundAt = groundAt;
let flight = null;
{ const orig = G.heightAt; G.heightAt = function (x, z) { const dx = x - CX, dz = z - CZ; if (dx * dx + dz * dz > RAD * RAD) return orig.call(G, x, z);
    if (flight && Math.abs(x - flight.x) < 1.5 && Math.abs(z - flight.z) < 1.5) return flight.y; return groundAt(x, z); }; }

/* ---------- situs ---------- */
const PT = {
  sk_arrive: [0, 156], sk_s1: [0, 116], sk_a3: [-4, 94], sk_up: [27, 83], sk_mech1: [0, 58], sk_b2: [0, 68],
  sk_ruin: [0, 24], sk_c: [0, 0], sk_m1: [-64, 8], sk_m2: [66, 6], sk_m3: [46, -42], sk_main: [0, -6],
  sk_court: [0, -88], sk_gate: [0, -122], sk_hall: [0, -170], sk_door: [0, -192], sk_stage: [0, -228], sk_throne: [0, -243], sk_far: [0, -90]
};
const spos = S.sitePos;
S.sitePos = function (id) { const p = PT[id]; if (p) { const x = CX + p[0], z = CZ + p[1], h = groundAt(x, z); return { id, name: 'The Shattered Skies', x, z, y: h < 0 ? (id === 'sk_far' ? 46 : 44) : h, realm: 'skies' }; } return spos.apply(this, arguments); };
const at = W.at = id => S.sitePos(id);

/* ---------- tabrakan ---------- */
const CIRC = [], BOXES = [];
const addCol = (x, z, r, h) => CIRC.push({ x: CX + x, z: CZ + z, r, h: h == null ? 99 : h });
const addBox = (x, z, w, d, h) => BOXES.push({ x: CX + x, z: CZ + z, w: w / 2, d: d / 2, h });
function push(pos, rad) {
  for (const c of CIRC) { const dx = pos.x - c.x, dz = pos.z - c.z, m = rad + c.r, q = dx * dx + dz * dz; if (q < m * m) { const d = Math.sqrt(q) || .001; pos.x = c.x + dx / d * m; pos.z = c.z + dz / d * m; } }
  for (const b of BOXES) { const dx = pos.x - b.x, dz = pos.z - b.z, ox = b.w + rad - Math.abs(dx), oz = b.d + rad - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) pos.x += dx < 0 ? -ox : ox; else pos.z += dz < 0 ? -oz : oz; } }
}
let safe = null;
const remember = () => { safe = { x: P.pos.x, z: P.pos.z, h: groundAt(P.pos.x, P.pos.z) }; };
const rc0 = P.resolveCollisions;
P.resolveCollisions = function (game) {
  rc0.apply(this, arguments);
  if (!inside(this.pos)) { safe = null; return; }
  if (flight) return;
  if (safe) {   // tidak bisa memanjat tebing, jatuh ke jurang, atau menembus dinding saat bergerak cepat
    const dx = this.pos.x - safe.x, dz = this.pos.z - safe.z, L = hyp(dx, dz);
    if (L < 16) { let h = safe.h, gx = safe.x, gz = safe.z; const n = Math.max(1, Math.ceil(L / .9));
      for (let i = 1; i <= n; i++) { const x = safe.x + dx * i / n, z = safe.z + dz * i / n, g = groundAt(x, z); if (g < 0 || Math.abs(g - h) > 1.7 || BOXES.some(b => Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d)) { this.pos.x = gx; this.pos.z = gz; break; } h = g; gx = x; gz = z; } }
  }
  push(this.pos, .55);
  const g = groundAt(this.pos.x, this.pos.z); if (g > 0 && (!safe || Math.abs(g - safe.h) <= 1.9)) remember();
};
J.CamBlock = J.CamBlock || [];
J.CamBlock.push((x, y, z) => { if (!inside({ x, z })) return false; return BOXES.some(b => y < b.h && Math.abs(x - b.x) < b.w + .4 && Math.abs(z - b.z) < b.d + .4); });
const put = W.put = id => { const p = at(id); flight = null; P.pos.set(p.x, p.y, p.z); P.vy = 0; P.grounded = true; if (P.model) P.model.position.copy(P.pos); remember(); };

/* ---------- material & geometri ---------- */
const root = W.root = new T.Group(); root.name = 'skies'; root.visible = false; S.realmG.skies = root; G.scene.add(root);
const stoneTex = WM.stoneTexture();
const tex = (rx, ry) => { const t = stoneTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const MC = {};
const lam = W.lam = (c, o) => { const k = c + JSON.stringify(o || 0); return MC[k] || (MC[k] = new T.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o || {}))); };
const glow = W.glow = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o == null ? .8 : o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
const add = W.add = (p, g, m, x, y, z, sx, sy, sz) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (sx != null) o.scale.set(sx, sy, sz); o.userData.noOccl = true; p.add(o); return o; };
const boxG = new T.BoxGeometry(1, 1, 1), cylG = new T.CylinderGeometry(1, 1, 1, 9), octG = new T.OctahedronGeometry(1, 0), torG = new T.TorusGeometry(1, .06, 5, 28), coneG = new T.ConeGeometry(1, 1, 7);
W.geo = { box: boxG, cyl: cylG, oct: octG, tor: torG };
const rockG = i => EM.rockGeo(1 + (i % 5));
const TOP = { A: 0x99a096, ruin: 0x9aa4ab, king: 0xaeaca2 };
const stoneA = lam(0x8a8f8d, { map: stoneTex }), stoneW = lam(0xc4c2b6, { map: tex(2, 2) }), stoneW2 = lam(0xaaa89d, { map: tex(1, 2) }), stoneG = lam(0x7b858d, { map: stoneTex });
const moss = lam(0x5d7a45), wood = lam(0x57432e), dark = lam(0x4d5358);

/* daratan: permukaan tak beraturan + tebing + dasar batu meruncing */
const far = W.farGroup = new T.Group(); root.add(far);
function island(d, col, i) {
  const g = new T.Group(); g.position.set(CX + d[0], d[3], CZ + d[1]); root.add(g);
  const N = d[2] > 40 ? 72 : 30, sh = new T.Shape(), edge = [];
  for (let k = 0; k <= N; k++) { const a = k / N * TAU, r = edgeR(d, a) + .25, x = Math.sin(a) * r, z = Math.cos(a) * r; edge.push([x, z, a, r]); sh[k ? 'lineTo' : 'moveTo'](x, -z); }
  const top = add(g, new T.ShapeGeometry(sh), new T.MeshLambertMaterial({ color: col, map: tex(.14, .14) }), 0, .02, 0); top.rotation.x = -Math.PI / 2;
  const depth = d[2] > 40 ? 20 : d[2] * .55 + 3;
  const P_ = [], I = [], rings = [[1, 0], [.94, -depth * .22], [.66, -depth * .55], [.3, -depth * .85], [.02, -depth * 1.25]];
  rings.forEach((rg, j) => edge.forEach((e, k) => { const jit = j ? 1 + (rnd(i * 91 + (k % N) * 7 + j) - .5) * .28 : 1; P_.push(e[0] * rg[0] * jit, rg[1] - (j && j < 4 ? rnd(k % N + j * 13) * depth * .08 : 0), e[1] * rg[0] * jit); }));
  for (let j = 0; j < rings.length - 1; j++) for (let k = 0; k < N; k++) { const a = j * (N + 1) + k, b = a + 1, c = a + N + 1, e = c + 1; I.push(a, c, b, b, c, e); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P_, 3)); geo.setIndex(I); geo.computeVertexNormals();
  add(g, geo, new T.MeshLambertMaterial({ color: 0x67625c, flatShading: true, side: T.DoubleSide }), 0, 0, 0);
  for (let k = 0; k < (d[2] > 40 ? 40 : 9); k++) { const e = edge[Math.floor(rnd(k + i * 31) * N)], s = .5 + rnd(k * 3 + i) * 1.5; add(g, rockG(k), stoneG, e[0] * .985, -s * .65, e[1] * .985, s, s * 1.2, s); }
  return g;
}
Object.keys(DISC).forEach((k, i) => island(DISC[k], k === 'D' ? TOP.king : (k === 'C' || k[0] === 'M') ? TOP.ruin : TOP.A, i + 1));
/* serpihan batu melayang di antara pulau */
const floaters = [];
for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = side * (34 + rnd(i) * 130) + (i % 7) * 3, z = 190 - rnd(i + 5) * 430; if (groundAt(CX + x, CZ + z) > 0 || Math.abs(x) < 100 && z < -75 && z > -268) continue;
  const s = .8 + rnd(i + 9) * 3.6, o = add(far, rockG(i), stoneG, CX + x, 26 + rnd(i + 3) * 40, CZ + z, s, s * (.6 + rnd(i + 2)), s); o.userData.y = o.position.y; floaters.push(o); }

/* jembatan */
const windMat = glow(0x8ff2ff, .34), windRail = glow(0xe6ffff, .7);
RAMP.forEach((r, ri) => {
  const g = new T.Group(); g.position.set(CX + r.x1, 0, CZ + r.z1); g.rotation.y = Math.atan2(r.x2 - r.x1, r.z2 - r.z1); root.add(g); r.g = g; r.planks = [];
  const n = Math.max(3, Math.round(r.L / 1.5)), tilt = -Math.atan2(r.h2 - r.h1, r.L);
  for (let k = 0; k < n; k++) { const t = (k + .5) / n, y = r.h1 + (r.h2 - r.h1) * t;
    if (r.kind === 'wind') { const p = add(g, boxG, windMat, 0, y - .1, t * r.L, r.w, .12, r.L / n * .86); p.rotation.x = tilt; r.planks.push(p); }
    else { const p = add(g, boxG, k % 4 === 3 ? stoneG : stoneA, (rnd(ri * 40 + k) - .5) * .18, y - .3 - rnd(k + ri) * .05, t * r.L, r.w + (rnd(k * 2 + ri) - .5) * .25, .56, r.L / n * 1.03); p.rotation.x = tilt; } }
  if (r.kind === 'wind') { [-1, 1].forEach(s => { const o = add(g, boxG, windRail, s * r.w / 2, (r.h1 + r.h2) / 2 + .02, r.L / 2, .09, .09, hyp(r.L, r.h2 - r.h1)); o.rotation.x = tilt; }); }
  else for (let k = 0; k <= 2; k++) { const t = k / 2 * .84 + .08, y = r.h1 + (r.h2 - r.h1) * t; [-1, 1].forEach(s => { if (rnd(ri * 9 + k + s) < .3) return; const hh = .5 + rnd(ri + k * 3 + s) * 1.3; add(g, boxG, stoneG, s * (r.w / 2 + .12), y + hh / 2 - .3, t * r.L, .42, hh, .42); });
    add(g, coneG, stoneG, 0, y - 2, t * r.L, .7, 2.8, .7).rotation.x = Math.PI; }
});

/* ---------- properti pulau ---------- */
const detail = W.detail = {};
const grp = name => { const g = new T.Group(); root.add(g); detail[name] = g; return g; };
const g1 = grp('i1'), g2 = grp('i2'), g3 = grp('i3');
function column(g, x, z, h, r, y, m, broken, col) {
  y = y == null ? groundAt(CX + x, CZ + z) : y; const q = new T.Group(); q.position.set(CX + x, y, CZ + z); g.add(q);
  add(q, boxG, m, 0, .25, 0, r * 2.7, .5, r * 2.7); add(q, cylG, m, 0, h / 2 + .4, 0, r, h, r);
  if (broken) add(q, rockG(x | 0), m, .1, h + .45, 0, r * 1.15, r * .9, r * 1.15); else { add(q, boxG, m, 0, h + .65, 0, r * 2.5, .5, r * 2.5); add(q, boxG, m, 0, h + .35, 0, r * 2.1, .2, r * 2.1); }
  if (rnd(x * 7 + z) > .45) add(q, rockG(z | 0), moss, r * .75, .5 + rnd(x + z * 3) * h * .5, r * .3, r * .5, r * .9, r * .35);
  if (col !== false) addCol(x, z, r + .25, h);
  return q;
}
function fallen(g, x, z, len, r, ang, m) { const y = groundAt(CX + x, CZ + z); const o = add(g, cylG, m, CX + x, y + r * .8, CZ + z, r, len, r); o.rotation.set(0, ang, Math.PI / 2); for (let k = -1; k <= 1; k++) addCol(x + Math.cos(ang) * k * len * .33, z - Math.sin(ang) * k * len * .33, r, r * 2); return o; }
function rubble(g, x, z, n, spread, size, seed) { for (let i = 0; i < n; i++) { const lx = x + (rnd(seed + i) - .5) * spread * 2, lz = z + (rnd(seed + i + 50) - .5) * spread * 2, y = groundAt(CX + lx, CZ + lz); if (y < 0) continue; const s = size * (.4 + rnd(seed + i + 9)); add(g, rockG(i), i % 4 ? stoneG : stoneA, CX + lx, y + s * .35, CZ + lz, s, s * .7, s).rotation.y = i; } }
/* pulau 1: pilar tua, lengkung runtuh */
[[-9, 162, 5, 1], [9, 162, 3, 1], [-12, 144, 4, 0], [12, 145, 6, 0], [-31, 113, 4, 1], [-22, 101, 3, 1], [-7, 100, 4.5, 0], [-9, 68, 6, 0], [9, 68, 6, 1], [-11, 55, 3.5, 1], [32, 80, 3, 1], [25, 122, 2.5, 1]].forEach(a => column(g1, a[0], a[1], a[2], .75, null, stoneA, a[3]));
rubble(g1, 0, 150, 16, 15, .55, 1); rubble(g1, 0, 66, 14, 12, .5, 2); rubble(g1, -26, 108, 8, 8, .45, 3);
/* pulau 2: bangunan hancur */
function wallRuin(g, x, z, w, ang, h, m, seed, col) { const y = groundAt(CX + x, CZ + z); const q = new T.Group(); q.position.set(CX + x, y, CZ + z); q.rotation.y = ang; g.add(q); const n = Math.round(w / 2);
  for (let i = 0; i < n; i++) { const hh = h * (.35 + rnd(seed + i) * .75), lx = -w / 2 + (i + .5) * w / n; add(q, boxG, m, lx, hh / 2, 0, w / n * .97, hh, .9); if (rnd(seed + i + 20) > .5) add(q, boxG, moss, lx, hh + .06, 0, w / n * .9, .14, .96);
    if (col !== false) addCol(x + Math.cos(ang) * lx, z - Math.sin(ang) * lx, .95, hh); } }
wallRuin(g2, -20, 16, 12, .5, 6, stoneG, 4); wallRuin(g2, 20, 18, 10, -.6, 5, stoneG, 14); wallRuin(g2, -20, -18, 12, -.5, 7, stoneG, 24); wallRuin(g2, 14, -20, 9, .7, 4, stoneG, 34);
[[-11, 12, 7, 0], [11, 12, 3.5, 1], [-27, -4, 5, 1], [27, -2, 6, 0], [-9, -24, 4, 1], [9, -24, 7.5, 0], [-64, 18, 4, 1], [-68, 2, 5.5, 0], [70, 14, 5, 1], [68, -3, 3, 1], [50, -47, 4.5, 0], [36, -47, 3, 1]].forEach(a => column(g2, a[0], a[1], a[2], .85, null, stoneG, a[3]));
fallen(g2, 16, -2, 9, .9, .5, stoneG); fallen(g2, -17, -2, 8, .8, -.9, stoneG); fallen(g2, -12, 26, 6, .7, .2, stoneG);
rubble(g2, 0, 0, 40, 30, .65, 5); rubble(g2, -60, 8, 10, 10, .5, 6); rubble(g2, 62, 6, 10, 10, .5, 7); rubble(g2, 44, -40, 9, 9, .5, 8);
for (let i = 0; i < 9; i++) { const o = add(g2, boxG, dark, CX + (rnd(i + 70) - .5) * 70, 44.06, CZ + (rnd(i + 80) - .5) * 60, 3 + rnd(i) * 3, .06, .5); o.rotation.y = rnd(i + 90) * 6; }
/* pilar pelindung di jalur angin timur */
W.shelters = [[35.5, 5.7], [42.5, 6.2]].map(a => { const q = new T.Group(); q.position.set(CX + a[0], 44, CZ + a[1]); g2.add(q); add(q, boxG, stoneW2, 0, 1.6, 0, 1.1, 3.6, 1.3); add(q, rockG(3), stoneG, 0, 3.6, 0, .9, .6, .9); addBox(a[0], a[1], 1.1, 1.3, 48); return { x: CX + a[0], z: CZ + a[1] - 1.8 }; });
/* ---------- The Fallen Kingdom ---------- */
function wall(x, z, w, d, h, seed) {
  const y = 46, along = w > d, len = along ? w : d, n = Math.max(1, Math.round(len / 4)), th = along ? d : w;
  for (let i = 0; i < n; i++) { const off = -len / 2 + (i + .5) * len / n, hh = h * (.78 + rnd(seed + i) * .3), bx = along ? x + off : x, bz = along ? z : z + off;
    add(g3, boxG, (i + seed) % 3 ? stoneW : stoneW2, CX + bx, y + hh / 2, CZ + bz, along ? len / n * .995 : th, hh, along ? th : len / n * .995);
    add(g3, boxG, stoneW2, CX + bx, y + .5, CZ + bz, along ? len / n : th + .5, 1, along ? th + .5 : len / n);
    if (rnd(seed + i + 40) > .55) add(g3, rockG(i), moss, CX + bx + (along ? 0 : th / 2 * (x < 0 ? 1 : -1)), y + rnd(seed + i + 3) * hh * .8, CZ + bz + (along ? th / 2 : 0), along ? 1.3 : .25, 1.6, along ? .25 : 1.3);
    if (rnd(seed + i + 60) > .5) add(g3, rockG(i + 2), stoneW2, CX + bx, y + hh, CZ + bz, along ? len / n * .4 : th * .5, .7, along ? th * .5 : len / n * .4); }
  addBox(x, z, w, d, y + h);
}
wall(-43.5, -122, 77, 3, 11, 1); wall(43.5, -122, 77, 3, 11, 9);                                   // gerbang depan (bukaan 10)
[-6.4, 6.4].forEach((x, i) => column(g3, x, -120, 12, 1.3, 46, stoneW, i));
add(g3, boxG, stoneW2, CX - 2.6, 59.4, CZ - 120, 9.4, 1.6, 2.4).rotation.z = .03;                  // ambang patah
wall(-11, -136, 3, 25, 10, 17); wall(11, -136, 3, 25, 10, 23);                                     // koridor
wall(-18, -150, 17, 3, 10, 29); wall(18, -150, 17, 3, 10, 31);
wall(-26, -202, 3, 106, 14, 37); wall(26, -202, 3, 106, 14, 41);                                   // aula + ruang singgasana
wall(-15, -200, 19, 3, 14, 43); wall(15, -200, 19, 3, 14, 47);
wall(0, -255, 52, 3, 17, 53);
[[-14, -160], [14, -160], [-14, -172], [14, -172], [-14, -184], [14, -184]].forEach((a, i) => column(g3, a[0], a[1], i === 3 ? 5 : 12, 1.35, 46, stoneW, i === 3 || i === 4));
[[-18, -210], [18, -210], [-18, -224], [18, -224], [-18, -238], [18, -238]].forEach((a, i) => column(g3, a[0], a[1], i === 1 ? 7 : 14, 1.5, 46, stoneW, i === 1));
fallen(g3, 19, -178, 9, 1.1, 1.3, stoneW2); fallen(g3, -20, -216, 7, 1, -1.2, stoneW2); fallen(g3, -17, -102, 9, 1.1, .4, stoneW2);
/* atap runtuh: hanya sebagian balok, tinggi di atas kamera */
[[-160, .02], [-184, -.05], [-212, .04], [-240, -.02]].forEach((a, i) => { add(g3, boxG, stoneW2, CX + (i % 2 ? 8 : -8), 60.5, CZ + a[0], i % 2 ? 34 : 30, 1.2, 1.8).rotation.z = a[1]; });
[[-19, -206], [20, -232], [-18, -246], [17, -168]].forEach((a, i) => { const o = add(g3, boxG, stoneW2, CX + a[0], 60.6, CZ + a[1], 13, .6, 10); o.rotation.set(.05 * (i - 1), i, .09 * (i % 2 ? 1 : -1)); });
/* patung kerajaan rusak */
function statue(x, z, ry, head) { const y = groundAt(CX + x, CZ + z); const q = new T.Group(); q.position.set(CX + x, y, CZ + z); q.rotation.y = ry; g3.add(q);
  add(q, boxG, stoneW2, 0, .8, 0, 3, 1.6, 3); add(q, coneG, stoneW, 0, 3.6, 0, 1.3, 4, 1.1); add(q, boxG, stoneW, 0, 4.9, 0, 2, 1.3, 1); add(q, boxG, stoneW, -1.25, 4.4, .3, .5, 2.2, .5).rotation.z = -.2;
  if (head) add(q, octG, stoneW, 0, 6.3, 0, .65, .8, .65); else add(q, octG, stoneW, 1.9, .5, 1.7, .65, .7, .65).rotation.z = 1.2;
  add(q, rockG(x | 0), moss, .9, 1.7, .9, .9, .4, .9); addCol(x, z, 1.8, 8); }
statue(-14, -108, .25, true); statue(14, -108, -.25, false); statue(-14, -94, .25, false); statue(14, -94, -.25, true); statue(-21, -192, 1.2, false); statue(21, -192, -1.2, true);
/* jalan utama, halaman, tangga singgasana */
for (let z = -82; z > -246; z -= 3.2) { if (rnd(z) > .12) add(g3, boxG, stoneW2, CX + (rnd(z + 3) - .5) * .5, 46.04, CZ + z, 7.4 - rnd(z + 1), .08, 2.9); }
[[0, 1.1, 14, 8], [1.1, .45, 10, 5]].forEach((a, i) => add(g3, boxG, stoneW, CX, 46.12 + i * .2, CZ - 247 + i * -1.5, a[2], .22 + i * .02, a[3]));
const thA = lam(0x4a5260, { map: stoneTex }), thB = lam(0x6a7482, { map: stoneTex });
const throne = new T.Group(); throne.position.set(CX, 46.3, CZ - 248); g3.add(throne);
add(throne, boxG, thA, 0, .7, 0, 5, 1.4, 3.4); add(throne, boxG, thB, 0, 1.55, .2, 3.6, .35, 2.6); add(throne, boxG, thB, 0, 4.6, -1.3, 4.4, 6.4, .9); add(throne, coneG, thA, 0, 8.6, -1.3, 1.3, 1.8, .6);
[-1, 1].forEach(s => { add(throne, boxG, thA, s * 2.3, 2.3, .1, .8, 1.3, 3); add(throne, coneG, thA, s * 2.3, 6.4, -1.3, .7, 2.6, .7); add(throne, rockG(2), moss, s * 2.1, 5, -.9, .5, 1.4, .25); });
[[0, 7.2], [-1.5, 6], [1.5, 6]].forEach(a => add(throne, octG, glow(0x54e8ff, .75), a[0], a[1], -.8, .28, .5, .14));
add(throne, boxG, glow(0x54e8ff, .35), 0, 4.4, -.82, .14, 4, .05);
addBox(0, -249, 6, 4.4, 56);
/* lumut, akar, tanaman liar, puing */
for (let i = 0; i < 70; i++) { const x = (rnd(i + 200) - .5) * 100, z = -84 - rnd(i + 300) * 160; if (z < -122 && Math.abs(x) > 23 || Math.abs(x) < 5) continue; const y = 46;
  if (i % 3) { for (let k = 0; k < 4; k++) add(g3, coneG, moss, CX + x + (rnd(i + k) - .5) * .9, y + .35, CZ + z + (rnd(i + k + 5) - .5) * .9, .14, .7 + rnd(k + i) * .5, .14).rotation.z = (rnd(i * 3 + k) - .5) * .6; }
  else add(g3, cylG, moss, CX + x, y + .03, CZ + z, 1 + rnd(i) * 1.8, .05, 1 + rnd(i + 1) * 1.6); }
for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, z = -154 - rnd(i + 400) * 96; const o = add(g3, cylG, wood, CX + side * 24.3, 48 + rnd(i + 2) * 5, CZ + z, .16, 4 + rnd(i) * 5, .16); o.rotation.set((rnd(i + 8) - .5) * 1.1, 0, side * .12); }
rubble(g3, 0, -100, 26, 30, .7, 9); rubble(g3, -19, -215, 14, 4, .7, 10); rubble(g3, 19, -215, 14, 4, .7, 11); rubble(g3, 18, -170, 12, 5, .7, 12); rubble(g3, 0, -136, 7, 6, .35, 13);
/* menara jauh di tepi pulau utama (siluet kerajaan) */
[[-52, -205, 20], [52, -200, 26], [-60, -150, 14], [62, -160, 17], [0, -261, 24]].forEach((a, i) => { column(g3, a[0], a[1], a[2], 2.6, 46, stoneW, i !== 1 && i !== 4, true); if (i === 1 || i === 4) add(g3, coneG, stoneW2, CX + a[0], 46 + a[2] + 3.4, CZ + a[1], 3.6, 5, 3.6); });

/* ---------- arus angin (lift) ---------- */
const streakG = new T.BoxGeometry(.07, .9, .07), streakM = glow(0xd8fbff, .55);
const LIFTS = [
  { id: 'l1', from: [6.5, 96], to: [26.5, 83], dur: 1.6, arc: 6, on: () => true },
  { id: 'l1b', from: [33, 89], to: [-3, 96], dur: 1.6, arc: 6, on: () => true },
  { id: 'l3', from: [25, -19], to: [41, -37], dur: 1.5, arc: 5, on: () => fl('sk_bridge1') },
  { id: 'l3b', from: [49, -35], to: [19, -12], dur: 1.6, arc: 5, on: () => fl('sk_bridge1') }
];
W.LIFTS = LIFTS;
LIFTS.forEach(l => { const y = groundAt(CX + l.from[0], CZ + l.from[1]); const g = new T.Group(); g.position.set(CX + l.from[0], y, CZ + l.from[1]); root.add(g); l.g = g; l.y = y;
  const r1 = add(g, torG, glow(0x8ff2ff, .9), 0, .15, 0, 1.8, 1.8, 1.8); r1.rotation.x = Math.PI / 2; const r2 = add(g, torG, glow(0x8ff2ff, .5), 0, .2, 0, 1.2, 1.2, 1.2); r2.rotation.x = Math.PI / 2;
  l.st = []; for (let i = 0; i < 9; i++) l.st.push(add(g, streakG, streakM, 0, 0, 0)); });
function launch(l) { const x0 = P.pos.x, z0 = P.pos.z, y0 = P.pos.y, x1 = CX + l.to[0], z1 = CZ + l.to[1], y1 = groundAt(x1, z1);
  flight = { t: 0, dur: l.dur, x0, z0, y0, x1, z1, y1, arc: l.arc, x: x0, z: z0, y: y0 }; sfx('whoosh', .8); }
W.flying = () => !!flight;

/* ---------- embusan angin & pusaran ---------- */
const GUST = { x0: 32, x1: 50, z0: 2.5, z1: 10.5, period: 5.2, on: 2.6 };
const gustOn = () => (W.clock % GUST.period) < GUST.on;
W.gustOn = gustOn;
const gustFx = []; for (let i = 0; i < 16; i++) { const o = add(g2, streakG, streakM, 0, 0, 0, 1, 3, 1); o.rotation.z = Math.PI / 2; o.visible = false; gustFx.push(o); }
function whirl(path, speed, r, on) { const g = new T.Group(); root.add(g); const rings = [];
  for (let i = 0; i < 6; i++) { const m = add(g, torG, glow(i % 2 ? 0xbfeaf2 : 0x8fb8c8, .42), 0, .5 + i * .85, 0, .8 + i * .36, .8 + i * .36, 3); m.rotation.x = Math.PI / 2; rings.push(m); }
  const bits = []; for (let i = 0; i < 6; i++) bits.push(add(g, rockG(i), stoneG, 0, 0, 0, .18, .14, .18));
  return { g, rings, bits, path, speed, r, on, u: rnd(path[0][0]) * 2, x: 0, z: 0 }; }
const WHIRLS = [
  whirl([[-41, -3], [-41, 12]], .16, 2.4, () => fl('sk_bridge1') && !fl('sk_m1')),
  whirl([[-47, 0], [-47, 10]], .23, 2.0, () => fl('sk_bridge1') && !fl('sk_m1')),
  whirl([[-14, 2], [14, 2]], .09, 2.2, () => fl('sk_bridge1') && !fl('sk_bridge2')),
  whirl([[52, -2], [70, 16]], .11, 2.0, () => fl('sk_bridge1') && !fl('sk_m2'))
];
let whirlCd = 0;

/* ---------- mekanisme kuno ---------- */
const MECH = W.MECH = {};
function mech(id, site, big) { const p = at(site); const g = new T.Group(); g.position.set(p.x, p.y, p.z); root.add(g); const s = big ? 1.5 : 1;
  add(g, cylG, stoneW2, 0, .25, 0, 1.7 * s, .5, 1.7 * s); add(g, cylG, stoneG, 0, 1.0 * s, 0, .75 * s, 1.4 * s, .75 * s); add(g, boxG, stoneW2, 0, 1.8 * s, 0, 1.5 * s, .25, 1.5 * s);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; add(g, boxG, stoneG, Math.cos(a) * 1.9 * s, .7 * s, Math.sin(a) * 1.9 * s, .35, 1.4 * s, .35); }
  const cm = new T.MeshLambertMaterial({ color: 0x4a6a74, emissive: 0x08161a, flatShading: true });
  const core = add(g, octG, cm, 0, 2.9 * s, 0, .5 * s, .75 * s, .5 * s), ring = add(g, torG, glow(0x8ff2ff, .25), 0, 2.9 * s, 0, 1.05 * s, 1.05 * s, 1.05 * s);
  const beam = add(g, cylG, glow(0x8ff2ff, .22), 0, 12, 0, .35 * s, 20, .35 * s); beam.visible = false;
  addCol(PT[site][0], PT[site][1], 1.6 * s, p.y + 3);
  MECH[id] = { g, core, ring, beam, cm, s, lit: null }; }
mech('mech1', 'sk_mech1'); mech('m1', 'sk_m1'); mech('m2', 'sk_m2'); mech('m3', 'sk_m3'); mech('main', 'sk_main', true);
W.PT = PT;

/* ---------- penjaga ---------- */
const GROUPS = W.GROUPS = {
  g1: { c: [6, 70], r: 34, y: 50, flag: 'sk_g1', when: () => true, list: [['golem', 2, 64, 'Penjaga Jembatan'], ['imp', -7, 60, 'Roh Angin'], ['imp', 28, 82, 'Roh Angin']] },
  w1: { c: [-60, 8], r: 16, y: 44, flag: 'sk_w1', when: () => fl('sk_bridge1'), list: [['imp', -60, 14, 'Roh Pusaran'], ['imp', -56, 3, 'Roh Pusaran']] },
  w2: { c: [62, 6], r: 16, y: 44, flag: 'sk_w2', when: () => fl('sk_bridge1'), list: [['golem', 60, 9, 'Penjaga Reruntuhan']] },
  w3: { c: [44, -40], r: 16, y: 52, flag: 'sk_w3', when: () => fl('sk_bridge1'), list: [['golem', 41, -43, 'Penjaga Badai'], ['imp', 49, -44, 'Roh Pusaran'], ['imp', 40, -33, 'Roh Pusaran']] }
};
const live = {};
function removeMons(key) { (key ? [key] : Object.keys(live)).forEach(k => { (live[k] || []).forEach(m => S.removeMon(m)); delete live[k]; }); }
W.removeMons = removeMons;
function monsters() {
  Object.keys(GROUPS).forEach(k => { const g = GROUPS[k]; if (fl(g.flag)) return;
    const d = hyp(P.pos.x - CX - g.c[0], P.pos.z - CZ - g.c[1]), here = d < g.r && Math.abs(P.pos.y - g.y) < 3.5 && g.when() && !St.dead && !flight;
    if (!live[k]) { if (here && !S.busy()) live[k] = g.list.map((a, i) => { const m = S.spawnMon(a[0], CX + a[1], CZ + a[2], { name: a[3], tint: a[0] === 'imp' ? 0x8fe8ff : 0x9ab4c4, lv: 13, hpMul: a[0] === 'imp' ? .8 : .75, scale: a[0] === 'golem' ? 1.15 : 1, tag: 'sky4', id: 'sky_' + k + i }); m.sky = { x: CX + a[1], z: CZ + a[2], h: groundAt(CX + a[1], CZ + a[2]) }; W.mons.push(m); return m; }); return; }
    if (St.dead || d > g.r + 45) { removeMons(k); return; }
    let alive = 0; live[k].forEach(m => { if (m.dead) return; alive++; const h = groundAt(m.pos.x, m.pos.z); if (h < 0 || Math.abs(h - m.sky.h) > 1.7) { m.pos.x = m.sky.x; m.pos.z = m.sky.z; } else { push(m.pos, m.radius * .5); m.sky.x = m.pos.x; m.sky.z = m.pos.z; m.sky.h = h; } m.pos.y = groundAt(m.pos.x, m.pos.z); });
    if (!alive) { setf(g.flag); delete live[k]; toast('Para penjaga tumbang.', 'good'); } });
}

/* ---------- langit, awan, badai ---------- */
const skyU = { top: { value: new T.Color(0x3f74b4) }, mid: { value: new T.Color(0x9fc4dc) }, low: { value: new T.Color(0xdfe9ee) } };
const sky = new T.Mesh(new T.SphereGeometry(520, 28, 18), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 v; void main(){ float h = v.y; vec3 c = h > 0.0 ? mix(mid, top, pow(clamp(h, 0.0, 1.0), 0.6)) : mix(mid, low, clamp(-h * 3.0, 0.0, 1.0)); gl_FragColor = vec4(c, 1.0); }' }));
sky.renderOrder = -1; sky.frustumCulled = false; root.add(sky);
const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  for (let i = 0; i < 22; i++) { const px = 30 + rnd(i) * 68, py = 45 + rnd(i + 30) * 40, r = 14 + rnd(i + 60) * 26, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  return new T.CanvasTexture(c); })();
const cloudLow = new T.SpriteMaterial({ map: puffTex, color: 0xf2f7fa, transparent: true, opacity: .96, depthWrite: false });
const cloudHi = new T.SpriteMaterial({ map: puffTex, color: 0xffffff, transparent: true, opacity: .42, depthWrite: false });
const clouds = [];
function cloud(m, x, y, z, s, v) { const o = new T.Sprite(m); o.position.set(CX + x, y, CZ + z); o.scale.set(s, s * .55, 1); root.add(o); clouds.push({ o, v }); }
for (let i = 0; i < 70; i++) cloud(cloudLow, (rnd(i + 500) - .5) * 520, 6 + rnd(i + 501) * 12, 220 - rnd(i + 502) * 520, 55 + rnd(i + 503) * 60, .6 + rnd(i) * 1.2);
for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; cloud(cloudHi, Math.cos(a) * (210 + rnd(i) * 70), 30 + rnd(i + 600) * 60, -60 + Math.sin(a) * (250 + rnd(i + 1) * 60), 60 + rnd(i + 2) * 55, 1 + rnd(i + 3)); }
const deck = add(root, new T.CircleGeometry(520, 32), new T.MeshBasicMaterial({ color: 0x9dbbd3, fog: true }), CX, -8, CZ - 50); deck.rotation.x = -Math.PI / 2;
/* pulau-pulau baru yang muncul di balik awan (pertanda) */
const newIsles = W.newIsles = new T.Group(); newIsles.visible = false; root.add(newIsles);
[[-190, 46, -240, 22], [200, 58, -300, 30], [-120, 70, -360, 18], [130, 40, -90, 16], [-230, 30, -40, 24], [40, 84, -390, 20]].forEach((a, i) => { const g = new T.Group(); g.position.set(CX + a[0], a[1], CZ + a[2]); g.userData.y = a[1]; newIsles.add(g);
  add(g, coneG, stoneG, 0, -a[3] * .55, 0, a[3], a[3] * 1.1, a[3]).rotation.x = Math.PI; add(g, cylG, lam(0x55604e), 0, .3, 0, a[3] * .99, 1.2, a[3] * .99); for (let k = 0; k < 3; k++) add(g, boxG, stoneW2, (k - 1) * a[3] * .4, 2 + rnd(i + k) * 4, rnd(k) * 4, 2, 4 + rnd(i * 3 + k) * 8, 2); });
/* awan badai */
const stormMat = new T.SpriteMaterial({ map: puffTex, color: 0x2a3140, transparent: true, opacity: 0, depthWrite: false });
for (let i = 0; i < 44; i++) cloud(stormMat, (rnd(i + 700) - .5) * 520, 96 + rnd(i + 701) * 40, 120 - rnd(i + 702) * 520, 90 + rnd(i + 703) * 90, 2 + rnd(i) * 3);

const SKYSET = [[0x3f74b4, 0x9fc4dc, 0xdfe9ee, 0x9fbdd1], [0x2f4a63, 0x7b919c, 0xa9b6bd, 0x7e929d], [0x141a2a, 0x3a4256, 0x565f70, 0x343c4e]];   // cerah, reruntuhan, badai
const cA = new T.Color(), cB = new T.Color();
const mix = (i, j, k, n) => cA.setHex(SKYSET[i][n]).lerp(cB.setHex(SKYSET[j][n]), k);
let ruinK = 0, lights = null, lightK = 0;
function dimLights(k) { if (!lights) { lights = []; G.scene.traverse(o => { if (o.isHemisphereLight || o.isDirectionalLight || o.isAmbientLight) lights.push({ o, i: o.intensity }); }); } lightK = k; lights.forEach(l => l.o.intensity = l.i * (1 - k * .42)); }
function atmosphere(dt) {
  const lz = P.pos.z - CZ, wantRuin = lz < 34 && lz > -60 ? 1 : lz <= -205 ? .55 : lz <= -60 ? .3 : 0;
  ruinK += (wantRuin - ruinK) * Math.min(1, dt * .8);
  const s = W.storm, col = n => mix(0, 1, ruinK, n).lerp(cB.setHex(SKYSET[2][n]), s);
  skyU.top.value.copy(col(0)); skyU.mid.value.copy(col(1)); skyU.low.value.copy(col(2));
  if (G.scene.fog) { G.scene.fog.color.copy(col(3)); G.scene.fog.near = 110 - s * 40 + (W.fogBoost || 0) * .5; G.scene.fog.far = 620 - s * 80 + (W.fogBoost || 0); }
  if (G.scene.background && G.scene.background.copy) G.scene.background.copy(col(3));
  const gray = 1 - ruinK * .2 - s * .62; cloudLow.color.setHex(0xf2f7fa).multiplyScalar(gray); cloudHi.color.setHex(0xffffff).multiplyScalar(gray); deck.material.color.setHex(0x9dbbd3).multiplyScalar(gray);
  stormMat.opacity = s * .9;
  dimLights(Math.max(s, ruinK * .25));
  sky.position.copy(G.camera.position);
}

/* ---------- audio angin (sintesis sederhana) ---------- */
let amb = null;
function ambient(level) {
  const A = C.Audio; if (!A || !A.ctx) return;
  if (!amb) { if (level <= 0) return; try { const c = A.ctx, b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { last = last * .96 + (Math.random() * 2 - 1) * .04; d[i] = last * 6; }
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.value = 420; const g = c.createGain(); g.gain.value = 0.0001; s.connect(f); f.connect(g); g.connect(A.musicGain || c.destination); s.start(); amb = { s, f, g }; } catch (e) { return; } }
  const t = A.ctx.currentTime;
  if (level <= 0) { try { amb.g.gain.setTargetAtTime(0.0001, t, .3); const a = amb; amb = null; setTimeout(() => { try { a.s.stop(); a.g.disconnect(); } catch (e) {} }, 1500); } catch (e) {} return; }
  amb.g.gain.setTargetAtTime(level * .22, t, .6); amb.f.frequency.setTargetAtTime(340 + level * 280 + Math.sin(W.clock * .7) * 90, t, .5);
}
W.windLevel = null;
/* distorsi gelap (Orang Bertopeng) */
W.distort = (dur, v) => { const A = C.Audio; try { if (!A || !A.unlock()) return; const c = A.ctx, t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime((v || .2), t + dur * .4); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(A.sfxGain || A.musicGain || c.destination);
  [47, 49.5, 93].forEach((f, i) => { const o = c.createOscillator(); o.type = i === 2 ? 'sine' : 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * .55, t + dur); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; o.connect(lp); lp.connect(g); o.start(t); o.stop(t + dur + .1); }); } catch (e) {} };

/* ---------- guncangan kamera saat sinematik ---------- */
const co0 = S.camOverride;
S.camOverride = function (dt) { const r = co0.apply(this, arguments); if (r && W.jit > .001) { const c = G.camera.position; c.x += (Math.random() - .5) * W.jit; c.y += (Math.random() - .5) * W.jit; c.z += (Math.random() - .5) * W.jit; } return r; };

/* ---------- respawn ---------- */
W.checkpoint = () => fl('sk_near') ? 'sk_door' : fl('sk_court') ? 'sk_court' : fl('sk_ruin') ? 'sk_ruin' : fl('sk_up') ? 'sk_up' : 'sk_arrive';
const resp0 = St.respawn;
St.respawn = function () {
  const was = inside(), id = was ? W.checkpoint() : null; const r = resp0.apply(this, arguments);
  if (was) { removeMons(); if (W.onDeath) W.onDeath(); put(id); S.syncEnv(true); toast('Kau terbangun di titik aman terakhir. Progres tersimpan.', 'warn'); }
  return r;
};

/* ---------- tick pengaman: berjalan sebelum gerak pemain ---------- */
let wasIn = false;
const guard = { name: 'wind_guard', update() { if (!S.st || flight || S.busy()) return;
  if (!inside()) return;
  const h = groundAt(P.pos.x, P.pos.z);
  if (h < 0) { if (safe) { P.pos.set(safe.x, safe.h, safe.z); P.vy = 0; P.grounded = true; } else put(W.checkpoint()); }
  else if (!safe || (P.grounded && Math.abs(h - safe.h) <= 1.9) || hyp(P.pos.x - safe.x, P.pos.z - safe.z) > 16) remember(); } };
G.register(guard); G.systems.splice(G.systems.indexOf(guard), 1); G.systems.unshift(guard);

G.register({ name: 'wind_world', update(dt) { if (!S.st) return; try {
  W.clock += dt;
  if (!inside()) { if (wasIn) { wasIn = false; flight = null; removeMons(); ambient(0); dimLights(0); if (W.onLeave) W.onLeave(); } return; }
  if (!wasIn) { wasIn = true; S.syncEnv(true); if (groundAt(P.pos.x, P.pos.z) < 0) put(W.checkpoint()); else remember(); }
  root.visible = true;
  const cine = S.cut.active;
  if (flight && !cine) { const f = flight; f.t += dt; const k = Math.min(1, f.t / f.dur); f.x = f.x0 + (f.x1 - f.x0) * k; f.z = f.z0 + (f.z1 - f.z0) * k; f.y = f.y0 + (f.y1 - f.y0) * k + Math.sin(k * Math.PI) * f.arc;
    P.pos.set(f.x, f.y, f.z); P.vy = 0; P.grounded = true; P.heading = Math.atan2(f.x1 - f.x0, f.z1 - f.z0); if (P.model) { P.model.position.copy(P.pos); P.model.rotation.y = P.heading; }
    P.parts.armL.rotation.x = P.parts.armR.rotation.x = -2.2; P.parts.legL.rotation.x = .5; P.parts.legR.rotation.x = -.25;
    if (Math.random() < .7) V().burst(f.x, f.y + .6, f.z, { n: 2, speed: 2, life: .5, s0: .5, s1: .05, c0: 0xe6ffff, c1: 0x8fd8e8 });
    if (k >= 1) { P.pos.set(f.x1, f.y1, f.z1); flight = null; remember(); sfx('hit', .4); } }
  /* lift */
  LIFTS.forEach(l => { l.g.visible = l.on(); if (!l.g.visible) return; l.st.forEach((o, i) => { const u = (W.clock * .9 + i / l.st.length) % 1, a = i * 2.4 + W.clock * 2.2; o.position.set(Math.cos(a) * 1.4, u * 6, Math.sin(a) * 1.4); o.scale.y = .4 + Math.sin(u * Math.PI); });
    if (!flight && !cine && !St.dead && P.grounded && Math.abs(P.pos.y - l.y) < 1.2 && hyp(P.pos.x - CX - l.from[0], P.pos.z - CZ - l.from[1]) < 1.9) launch(l); });
  /* embusan */
  const gOn = fl('sk_bridge1') && !fl('sk_m2') && gustOn(), warn = fl('sk_bridge1') && !fl('sk_m2') && (W.clock % GUST.period) > GUST.period - .8;
  gustFx.forEach((o, i) => { o.visible = gOn || (warn && i < 5); if (!o.visible) return; const u = (W.clock * (gOn ? 1.6 : .6) + i * .137) % 1; o.position.set(CX + GUST.x1 + 3 - u * (GUST.x1 - GUST.x0 + 6), 44.4 + (i % 5) * .6, CZ + GUST.z0 + rnd(i) * (GUST.z1 - GUST.z0)); });
  if (gOn && !cine && !flight && !St.dead) { const lx = P.pos.x - CX, lz = P.pos.z - CZ;
    if (lx > GUST.x0 && lx < GUST.x1 && lz > GUST.z0 && lz < GUST.z1 && !W.shelters.some(s => s.x - P.pos.x > 0 && s.x - P.pos.x < 3.8 && Math.abs(P.pos.z - s.z) < 2.4)) { const nx = P.pos.x - 9.5 * dt; if (groundAt(nx, P.pos.z) > 0) P.pos.x = nx; } }
  /* pusaran */
  whirlCd -= dt;
  WHIRLS.forEach(w => { w.g.visible = w.on(); if (!w.g.visible) return; w.u += dt * w.speed; const k = .5 - .5 * Math.cos(w.u * TAU), a = w.path[0], b = w.path[1]; w.x = CX + a[0] + (b[0] - a[0]) * k; w.z = CZ + a[1] + (b[1] - a[1]) * k; w.g.position.set(w.x, 44, w.z);
    w.rings.forEach((r, i) => { r.rotation.z += dt * (6 - i * .6); r.position.x = Math.sin(W.clock * 3 + i) * .14 * i; }); w.bits.forEach((o, i) => { const q = W.clock * 3 + i; o.position.set(Math.cos(q) * (1 + i * .2), .8 + i * .7, Math.sin(q) * (1 + i * .2)); });
    const dx = P.pos.x - w.x, dz = P.pos.z - w.z, d = hyp(dx, dz);
    if (!cine && !St.dead && d < w.r && Math.abs(P.pos.y - 44) < 3) { const ux = dx / (d || 1), uz = dz / (d || 1); for (let s = 3.4; s > .4; s -= .5) { const nx = P.pos.x + ux * s, nz = P.pos.z + uz * s; if (Math.abs(groundAt(nx, nz) - 44) < 1) { P.pos.x = nx; P.pos.z = nz; break; } }
      if (whirlCd <= 0) { whirlCd = 1.4; St.hurt(Math.round(St.maxHp * .06)); P.applySlow(.8, .5); sfx('whoosh', .8); toast('Terhempas pusaran! Tunggu ia menjauh.', 'warn'); } } });
  /* mekanisme */
  Object.keys(MECH).forEach(id => { const m = MECH[id], lit = m.forced || !m.off && fl(id === 'mech1' ? 'sk_bridge1' : id === 'main' ? 'sk_bridge2' : 'sk_' + id);
    if (lit !== m.lit) { m.lit = lit; m.cm.color.setHex(lit ? 0xbffaff : 0x4a6a74); m.cm.emissive.setHex(lit ? 0x2fb8d0 : 0x08161a); m.ring.material.opacity = lit ? .85 : .25; m.beam.visible = lit; }
    m.core.rotation.y += dt * (lit ? 2.4 : .5); m.ring.rotation.x = Math.PI / 2 + Math.sin(W.clock) * .3; m.ring.rotation.y += dt * (lit ? 1.6 : .3); });
  [BR1, BR2].forEach((r, i) => { r.g.visible = fl('sk_bridge' + (i + 1)) || W['show' + i]; if (r.g.visible) r.planks.forEach((p, k) => p.position.x = Math.sin(W.clock * 2.2 + k * .7) * .07); });
  /* lingkungan */
  clouds.forEach(c => { c.o.position.x += c.v * dt * (1 + W.storm * 4); if (c.o.position.x > CX + 280) c.o.position.x -= 560; });
  floaters.forEach((o, i) => { o.position.y = o.userData.y + Math.sin(W.clock * .5 + i) * (.7 + W.storm * 1.6); o.rotation.y += dt * .06 * (i % 3 - 1); });
  if (newIsles.visible) newIsles.children.forEach((g, i) => g.position.y = g.userData.y + Math.sin(W.clock * .35 + i) * 2);
  /* detail hanya digambar dekat pemain (hemat di HP) */
  const lz = P.pos.z - CZ; g1.visible = cine || lz > -10; g2.visible = cine || lz > -110; g3.visible = cine || lz < 80;
  atmosphere(dt);
  ambient(W.windLevel != null ? W.windLevel : (lz < 34 && lz > -60 ? .85 : lz < -150 ? .16 : .4));
  monsters();
} catch (e) { if (!W.err) { W.err = e; console.warn('wind_world', e); } } } });
console.log('[wind] dunia Shattered Skies V2.18.0 aktif');
})(0);
