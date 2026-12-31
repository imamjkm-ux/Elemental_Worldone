/* earth_world.js - V2.16.0: kuil luar di Pulau Hutan, ruang dalam (realm 'sanctuary'), rintangan, labirin, puzzle, 4 monster.
   Muat setelah water_visual.js, earth_map.js, earth_models.js. Quest & boss ada di earth_quest.js. */
(function boot(n) {
'use strict';
const J = window.JKM, T = window.THREE, S = J && J.Story, M = J && J.EarthMap, EM = J && J.EarthM;
if (!(S && S.K && S.addInter && S.REALMS && S.sitePos && S.think && S.animate && S.spawnBoss && J.Water2 && M && EM && J.Game && J.Game.scene && S.C && S.C.Player && S.C.Monsters && J.rpg)) { if ((n || 0) < 900) setTimeout(() => boot((n || 0) + 1), 100); return; }
if (J.Earth) return;
const C = S.C, G = J.Game, P = C.Player, St = J.rpg.Stats, TAU = Math.PI * 2, hyp = Math.hypot;
const E = J.Earth = { v: '2.16.0', map: M, mons: [], err: null, ext: { x: -395, z: -78 } };
const fl = E.fl = k => !!S.st.flags[k];
const setf = E.setf = (k, v) => { if (v === false) delete S.st.flags[k]; else S.st.flags[k] = true; try { S.save(); } catch (e) {} };
const toast = E.toast = (t, k) => C.UI.toast(t, k || 'good');
const snd = E.snd = (name, sfx) => { try { if (name && S.snd) S.snd(name); if (sfx && C.Audio) C.Audio.sfx(sfx, .7); } catch (e) {} };
const vfx = () => J.VFX;

/* ---------- realm ---------- */
S.REALMS.sanctuary = { name: 'The Forgotten Sanctuary', cx: M.CX, cz: M.CZ, R: M.R, floor: M.FLOOR, bg: 0x0d1612, fog: 0x14231b, fogN: 30, fogF: 120, floorCol: 0x35443a, ret: 'es_door' };
const inside = E.inside = (p) => hyp((p || P.pos).x - M.CX, (p || P.pos).z - M.CZ) < M.R + 10;
const at = (x, z) => { const c = M.cell(x, z); return M.at(c[0], c[1]); };
E.rowOf = () => M.cell(P.pos.x, P.pos.z)[1];
E.section = () => { const r = E.rowOf(); const s = M.sections.find(s => r >= s.r[0] && r <= s.r[1]); return s ? s.id : null; };

/* situs cerita */
const EXT = E.ext, spos = S.sitePos;
S.sitePos = function (id) {
  if (M.pt[id]) { const p = M.pos(M.pt[id][0], M.pt[id][1]); return { id, name: 'The Forgotten Sanctuary', x: p.x, z: p.z, y: M.FLOOR, realm: 'sanctuary' }; }
  if (id === 'es_door') return { id, name: 'Kuil Terlupakan', x: EXT.x + 22, z: EXT.z, y: G.heightAt(EXT.x + 22, EXT.z), realm: null };
  if (id === 'es_trail') return { id, name: 'Jejak Bisikan', x: EXT.x + 40, z: EXT.z + 2, y: G.heightAt(EXT.x + 40, EXT.z + 2), realm: null };
  return spos.apply(this, arguments);
};

/* ---------- keadaan dinamis (dipakai tinggi tanah & dinding) ---------- */
let clock = 0;
const crumble = {};                           // 'c,r' -> {t}
const plat = [];                              // platform bergerak
const tmpC = () => M.cell(P.pos.x, P.pos.z);
const OPEN = { A: () => fl('es_seals'), B: () => fl('es_b'), C: () => fl('es_c'), D: () => fl('es_d'), r: () => fl('es_dead'), k: () => fl('es_plate') };
const PERIOD = { p: [6, 0], q: [6, 3], s: [10, 0], t: [10, 5], u: [8, 0], v: [8, 4] };   // tertutup setengah periode
const closedNow = {};
function wantClosed(ch) { if (OPEN[ch]) return !OPEN[ch](); const d = PERIOD[ch]; if (d) return ((clock + d[1]) % d[0]) < d[0] / 2; return false; }
const dyn = [];                               // sel dinamis {c,r,ch,mesh,closed}
function solid(c, r) { const ch = M.at(c, r); if (ch === '#') return true; if (OPEN[ch] || PERIOD[ch]) return closedNow[c + ',' + r] !== false; return false; }
E.solid = solid;

function platAt(x, z) { for (const p of plat) if (Math.abs(x - p.x) <= p.hw && Math.abs(z - p.z) <= 2.05) return p; return null; }
function groundAt(x, z) {
  const c = M.cell(x, z), ch = M.at(c[0], c[1]);
  if (ch === '~' || ch === 'w') return M.PIT;
  if (ch === 'm') return platAt(x, z) ? M.FLOOR : M.PIT;
  if (ch === 'c') { const k = crumble[c[0] + ',' + c[1]]; if (k && k.t > 1) return M.PIT; }
  return M.FLOOR;
}
{ const orig = G.heightAt; G.heightAt = function (x, z) { const dx = x - M.CX, dz = z - M.CZ; if (dx * dx + dz * dz < (M.R + 6) * (M.R + 6)) return groundAt(x, z); return orig.call(G, x, z); }; }

/* dinding: tabrakan kotak per sel + anti-tembus untuk dash */
const HALF = M.CELL / 2, PR = .55;
let last = null;
function pushOut(pos, rad) {
  const c = M.cell(pos.x, pos.z);
  for (let it = 0; it < 2; it++) for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
    const cc = c[0] + dc, rr = c[1] + dr; if (!solid(cc, rr)) continue;
    const q = M.pos(cc, rr), dx = pos.x - q.x, dz = pos.z - q.z, ox = HALF + rad - Math.abs(dx), oz = HALF + rad - Math.abs(dz);
    if (ox > 0 && oz > 0) { if (ox < oz) pos.x += dx < 0 ? -ox : ox; else pos.z += dz < 0 ? -oz : oz; }
  }
}
const props = E.props = [];                    // collider lingkaran dalam realm {x,z,r,on()}
E.addCol = (x, z, r, on) => { const c = { x, z, r, on }; props.push(c); return c; };
function pushProps(pos, rad) { for (const c of props) { if (c.on && !c.on()) continue; const dx = pos.x - c.x, dz = pos.z - c.z, m = rad + c.r, d2 = dx * dx + dz * dz; if (d2 < m * m) { const d = Math.sqrt(d2) || .001; pos.x = c.x + dx / d * m; pos.z = c.z + dz / d * m; } } }
const rc0 = P.resolveCollisions;
P.resolveCollisions = function (game) {
  rc0.apply(this, arguments);
  if (!inside(this.pos)) { last = null; solidTemple(this.pos); return; }
  if (last && hyp(this.pos.x - last.x, this.pos.z - last.z) < 14) {   // cegah menembus dinding saat bergerak cepat
    const dx = this.pos.x - last.x, dz = this.pos.z - last.z, n = Math.ceil(hyp(dx, dz) / 1.5);
    for (let i = 1; i <= n; i++) { const x = last.x + dx * i / n, z = last.z + dz * i / n, c = M.cell(x, z); if (solid(c[0], c[1])) { this.pos.x = last.x + dx * (i - 1) / n; this.pos.z = last.z + dz * (i - 1) / n; break; } }
  }
  pushOut(this.pos, PR); pushProps(this.pos, PR);
  last = { x: this.pos.x, z: this.pos.z };
};

/* V2.16.1: badan kuil di Pulau Hutan padat (kotak penuh, termasuk sisi pintu) - tidak bisa ditembus */
const TEMPLE_HALF = 15, PORCH = 17.6, PORCH_W = 7.6, PILLARS = [[20, -4.6], [20, 4.6], [20, -10], [20, 10]];
const templeUp = () => !fl('es_collapse') && !fl('earth_done');
function solidTemple(p) {
  if (!templeUp()) return;
  const m = TEMPLE_HALF + PR; let dx = p.x - EXT.x, dz = p.z - EXT.z;
  if (Math.abs(dx) < m && Math.abs(dz) < m) { if (Math.abs(dx) >= Math.abs(dz)) p.x = EXT.x + (dx < 0 ? -m : m); else p.z = EXT.z + (dz < 0 ? -m : m); }
  /* serambi gerbang + pilar */
  dx = p.x - EXT.x; dz = p.z - EXT.z; const px = PORCH + PR, pz = PORCH_W + PR;
  if (dx > 0 && dx < px && Math.abs(dz) < pz) { if (px - dx <= pz - Math.abs(dz)) p.x = EXT.x + px; else p.z = EXT.z + (dz < 0 ? -pz : pz); }
  PILLARS.forEach(q => { const ax = p.x - EXT.x - q[0], az = p.z - EXT.z - q[1], d = hyp(ax, az), r = 1.4 + PR; if (d < r) { p.x = EXT.x + q[0] + ax / (d || 1) * r; p.z = EXT.z + q[1] + az / (d || 1) * r; } });
}
/* pintu kuil: tombol MASUK KUIL atau berjalan menabrak pintu */
E.tryDoor = function () {
  if (S.busy() || St.dead || inside() || !templeUp()) return;
  if (!E.quest) return toast('Bab 3 belum termuat. Pastikan earth_quest.js ikut terunggah, lalu muat ulang.', 'warn');
  if (E.canEnter()) return E.enter();
  const why = E.sealReason(); if (why) toast(why, 'warn');
};
let doorCd = 0;
function doorBump(dt) {
  if (doorCd > 0) { doorCd -= dt; return; }
  const dx = P.pos.x - EXT.x, dz = P.pos.z - EXT.z;
  if (dx > 17.4 && dx < 19 && Math.abs(dz) < 3 && P.speed > 0 && Math.sin(P.heading) < -.6 && !C.UI.modal) { doorCd = 5; E.tryDoor(); }
}

/* ---------- membangun ruang dalam ---------- */
const root = E.root = new T.Group(); root.name = 'sanctuary'; root.position.set(0, 0, 0);
S.realmG.sanctuary = root; root.visible = false; G.scene.add(root);
const mats = {};
const lam = (c, e, o) => { const k = c + '_' + (e || 0) + (o || ''); return mats[k] || (mats[k] = new T.MeshLambertMaterial({ color: c, emissive: e || 0, flatShading: true, transparent: o != null, opacity: o == null ? 1 : o })); };
const glow = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o == null ? .8 : o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
const add = (p, g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.userData.noOccl = true; p.add(o); return o; };
E.lam = lam; E.glow = glow; E.add = add;
const boxG = new T.BoxGeometry(1, 1, 1), cylG = new T.CylinderGeometry(1, 1, 1, 8), octG = new T.OctahedronGeometry(1, 0), torG = new T.TorusGeometry(1, .08, 5, 24), sphG = new T.SphereGeometry(1, 8, 6);
E.geo = { box: boxG, cyl: cylG, oct: octG, tor: torG, sph: sphG };
const box = (p, m, x, y, z, sx, sy, sz) => { const o = add(p, boxG, m, x, y, z); o.scale.set(sx, sy, sz); return o; };
E.box = box;
/* tinggi dinding per bagian; ruang inti tinggi (kamera tetap di dalam) */
const stoneTex = EM.stoneTexture();
const wallMat = c => new T.MeshLambertMaterial({ color: c, map: stoneTex, flatShading: true });
const SEC_STYLE = { hall: [0x8b908c, 3.6], broken: [0x7d827f, 3.2], roots: [0x7f8a70, 3.2], seals: [0x9a9684, 3.4], lab1: [0x6f8a5a, 3.3], lab2: [0x9a8f7c, 3.3], lab3: [0x6c8c92, 3.3], heart: [0x8a918c, 16] };
/* jarak sel dinding ke lantai terdekat: 1 = dinding bermain, 2 = dinding tengah, 3 = tembok luar tinggi */
function ringOf(c, r) { for (let d = 1; d <= 2; d++) for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (M.at(c + a, r + b) !== '#') return d; return 3; }
const CEIL = 15.5, CEIL_H = 19;
/* selubung kuil: tembok keliling, atap batu (bukaan hanya di Ruang Inti), pilar tinggi, lumut, akar gantung, obor */
function enclosure() {
  const F = M.FLOOR, dm = new T.Object3D(), x0 = M.pos(0, 0).x - 2, x1 = M.pos(M.W - 1, 0).x + 2, zS = M.pos(0, 0).z + 2, zN = M.pos(0, M.H - 1).z - 2, zH = M.pos(0, 70).z + 2;
  const tex = (rx, ry) => { const t = stoneTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const em = (c, rx, ry) => new T.MeshLambertMaterial({ color: c, map: tex(rx, ry), flatShading: true, emissive: 0x171d18, side: T.DoubleSide });
  const shell = E.shell = new T.Group(); root.add(shell);
  const wm = em(0x626a63, 16, 4), wide = x1 - x0, len = zS - zN, cz = (zS + zN) / 2;
  [[x0 - 1, cz, 2, len + 4], [x1 + 1, cz, 2, len + 4], [M.CX, zS + 1, wide + 4, 2], [M.CX, zN - 1, wide + 4, 2]].forEach((w, i) => { const g = new T.BoxGeometry(w[2], 30, w[3]); add(shell, g, i < 2 ? em(0x626a63, 50, 4) : wm, w[0], F + 7, w[1]); });
  /* dasar kuil: tidak ada celah ke langit dari jurang */
  { const o = add(shell, new T.PlaneGeometry(wide + 6, len + 6), new T.MeshBasicMaterial({ color: 0x060a08 }), M.CX, F - 7.5, cz); o.rotation.x = -Math.PI / 2; }
  /* atap rendah: lorong-lorong (z di selatan Ruang Inti) */
  const flat = (w, l, x, y, z) => { const o = add(shell, new T.PlaneGeometry(w, l), em(0x4e544f, w / 8, l / 8), x, y, z); o.rotation.x = Math.PI / 2; return o; };
  flat(wide, zS - zH, M.CX, F + CEIL, (zS + zH) / 2);
  add(shell, new T.BoxGeometry(wide, CEIL_H - CEIL + 1, 1), wm, M.CX, F + (CEIL + CEIL_H) / 2, zH);
  /* atap Ruang Inti dengan satu bukaan bundar di atas pohon: langit hanya terlihat dari sini */
  const hl = zH - zN, hz = (zH + zN) / 2, sh = new T.Shape(); sh.moveTo(-wide / 2, -hl / 2); sh.lineTo(wide / 2, -hl / 2); sh.lineTo(wide / 2, hl / 2); sh.lineTo(-wide / 2, hl / 2); sh.lineTo(-wide / 2, -hl / 2);
  const tr = S.sitePos('es_center'), OR = 17, hole = new T.Path(); hole.absarc(0, tr.z - 6 - hz, OR, 0, TAU, true); sh.holes.push(hole);
  const hm = em(0x4e544f, 1 / 8, 1 / 8), roof = add(shell, new T.ShapeGeometry(sh, 32), hm, M.CX, F + CEIL_H, hz); roof.rotation.x = Math.PI / 2;
  const rim = add(shell, new T.CylinderGeometry(OR, OR, 3, 32, 1, true), em(0x6f7a6c, 20, 1), M.CX, F + CEIL_H + 1.4, tr.z - 6); void rim;
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = M.CX + Math.cos(a) * OR, z = tr.z - 6 + Math.sin(a) * OR, L = 2 + rnd2(i) * 5;
    rootLine(shell, [[x, F + CEIL_H + .5, z], [x * 1 - Math.cos(a) * 1.2, F + CEIL_H - 1, z - Math.sin(a) * 1.2], [x - Math.cos(a) * 1.5, F + CEIL_H - L, z - Math.sin(a) * 1.5]], .24, i % 3 ? 0x4a6a2a : 0x5b4028, { seg: 8, branches: 1 }); }
  /* pilar batu dari dinding sampai atap */
  const cols = [];
  for (let r = 1; r < M.H - 1; r++) for (let c = 0; c < M.W; c++) { if (M.at(c, r) !== '#' || (r * 5 + c) % 4) continue; const e = M.at(c + 1, r) !== '#', w = M.at(c - 1, r) !== '#'; if (e || w) { const q = M.pos(c, r); cols.push([q.x + (e ? 1.2 : -1.2), q.z, r >= 70 ? CEIL_H : CEIL]); } }
  const pm = em(0x8a918a, 1, 6), shaft = new T.InstancedMesh(new T.CylinderGeometry(.72, .86, 1, 8), pm, cols.length), cap = new T.InstancedMesh(boxG, em(0x7c837c, 1, 1), cols.length * 2);
  cols.forEach((p, i) => { dm.rotation.set(0, 0, 0); dm.position.set(p[0], F + p[2] / 2, p[1]); dm.scale.set(1, p[2], 1); dm.updateMatrix(); shaft.setMatrixAt(i, dm.matrix);
    dm.scale.set(2.1, .8, 2.1); dm.position.y = F + 4.7; dm.updateMatrix(); cap.setMatrixAt(i * 2, dm.matrix); dm.position.y = F + p[2] - .4; dm.updateMatrix(); cap.setMatrixAt(i * 2 + 1, dm.matrix); });
  shaft.frustumCulled = cap.frustumCulled = false; shell.add(shaft, cap);
  /* lumut, retakan, akar menjuntai, obor di dinding samping */
  const moss = [], vines = []; let n = 0;
  for (let r = 1; r < 69; r++) for (let c = 1; c < M.W - 1; c++) { if (M.at(c, r) !== '#') continue; const e = M.at(c + 1, r) === '.', w = M.at(c - 1, r) === '.'; if (!e && !w) continue; const q = M.pos(c, r), s = e ? 1 : -1; n++;
    if (n % 3 === 0) moss.push([q.x + s * 2.04, q.z + (rnd2(n) - .5) * 2, .6 + rnd2(n + 2) * 1.6]);
    if (n % 7 === 0) vines.push([q.x + s * 2.1, q.z, s]);
    if (n % 9 === 4) { add(shell, boxG, lam(0x4b5052), q.x + s * 2.15, F + 2.5, q.z).scale.set(.35, .25, .35); if (J.Flame) { const t = new T.Mesh(new T.ConeGeometry(.24, .7, 6), lam(0xff8a14)); t.position.set(q.x + s * 2.3, F + 2.95, q.z); t.userData.noOccl = true; shell.add(t); J.Flame.apply(t, { embers: false }); } } }
  const mm = new T.InstancedMesh(boxG, lam(0x4a7a36, 0x0a1606), moss.length);
  moss.forEach((a, i) => { dm.rotation.set(0, 0, 0); dm.position.set(a[0], F + 4.4 - a[2] / 2, a[1]); dm.scale.set(.1, a[2], 1 + rnd2(i + 5)); dm.updateMatrix(); mm.setMatrixAt(i, dm.matrix); }); mm.frustumCulled = false; shell.add(mm);
  vines.forEach((a, i) => rootLine(shell, [[a[0], F + 5, a[1] - .6], [a[0] + a[2] * .15, F + 3.2, a[1]], [a[0] + a[2] * .1, F + 1.4 + rnd2(i), a[1] + .5], [a[0] + a[2] * .3, F + .1, a[1] + 1]], .14, i % 2 ? 0x4a6a2a : 0x5b4028, { seg: 9, branches: 2 }));
}
const rnd2 = i => { const v = Math.sin(i * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v); };
/* kamera tidak boleh menembus dinding/atap kuil */
(J.CamBlock = J.CamBlock || []).push((x, y, z) => { if (!inside()) return false; const c = M.cell(x, z), r = c[1];
  if (c[0] < 0 || c[0] >= M.W || r < 0 || r >= M.H) return true;
  if (y > M.FLOOR + (r >= 70 ? CEIL_H : CEIL) - .6) return r < 70;
  if (M.at(c[0], r) !== '#') return false; const d = ringOf(c[0], r); return y < M.FLOOR + (r >= 70 ? 17 : d === 1 ? 4.7 : d === 2 ? 7.3 : 14); });
function build() {
  const dummy = new T.Object3D();
  M.sections.forEach(sec => {
    const walls = [], floors = [], mid = [], deep = [];
    for (let r = sec.r[0]; r <= sec.r[1]; r++) for (let c = 0; c < M.W; c++) {
      const ch = M.at(c, r);
      if (ch === '#') { const d = ringOf(c, r); (d === 1 ? walls : d === 2 ? mid : deep).push([c, r]); }
      else if (ch !== '~' && ch !== 'w' && ch !== 'm' && ch !== 'c') floors.push([c, r]);
    }
    const st = SEC_STYLE[sec.id];
    const inst = (list, mat, sx, sy, sz, y, jit) => { if (!list.length) return; const im = new T.InstancedMesh(boxG, mat, list.length);
      list.forEach((a, i) => { const q = M.pos(a[0], a[1]), h = sy + (jit ? ((a[0] * 7 + a[1] * 13) % 5) * jit : 0); const dn = y == null ? 7 : 0; dummy.position.set(q.x, y == null ? M.FLOOR + (h - dn) / 2 : y, q.z); dummy.scale.set(sx, h + dn, sz); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
      im.frustumCulled = false; im.userData.sec = sec.id; root.add(im); return im; };
    const hv = sec.id === 'heart';
    inst(walls, wallMat(st[0]), 4, hv ? st[1] : 4.4, 4, null, hv ? .8 : .12);
    inst(mid, wallMat(st[0]), 4.02, hv ? 17 : 7, 4.02, null, .3);
    inst(deep, wallMat(0x6d726d), 4.02, hv ? 19 : 13.5, 4.02, null, .3);
    inst(floors, wallMat(sec.id === 'lab1' ? 0x4d5a3c : sec.id === 'lab3' ? 0x45615c : sec.id === 'heart' ? 0x5c6a52 : 0x5a5f58), 4, 1, 4, M.FLOOR - .5);
    /* sel dinamis */
    for (let r = sec.r[0]; r <= sec.r[1]; r++) for (let c = 0; c < M.W; c++) {
      const ch = M.at(c, r), q = M.pos(c, r), g = new T.Group(); g.position.set(q.x, M.FLOOR, q.z);
      if (ch === 'A' || ch === 'B' || ch === 'C' || ch === 'D') { box(g, lam(0x6a6f6a, 0x0a1a10), 0, 1.8, 0, 4, 3.6, 1.2); add(g, torG, glow(0x35e08a, .9), 0, 2.1, .68).scale.setScalar(.8); add(g, octG, glow(0x35e08a, .9), 0, 2.1, .68).scale.set(.3, .5, .1); }
      else if (ch === 'r' || ch === 'p' || ch === 'q' || ch === 's' || ch === 't') {
        const dead = ch === 'r', m1 = lam(dead ? 0x8a6a48 : 0x4a6a2a, dead ? 0x140a04 : 0x0a1a06);
        for (let i = 0; i < 5; i++) { const x = -1.6 + i * .8, k = ((i % 2) - .5) * 1.1, lean = (i % 2 ? -1 : 1) * .5; rootLine(g, [[x, -.2, k], [x + lean, 1, -k * .4], [x - lean * .6, 2.2, k * .3], [x + lean * .9, 3.5, -k * .2]], .27, dead ? 0x8a6a48 : 0x4a5a28, { seed: i * 7 + c + r, seg: 9, branches: 2 }); } void m1;
        if (!dead) for (let i = 0; i < 4; i++) add(g, octG, lam(0x6fcf4a, 0x17401a), -1.4 + i * .95, 2.2 + (i % 2) * .5, .5).scale.set(.32, .14, .32); }
      else if (ch === 'u' || ch === 'v' || ch === 'k') { box(g, lam(ch === 'k' ? 0xb09a60 : 0x8a7f6c), 0, 1.6, 0, 3.9, 3.2, 3.9); box(g, lam(0x4a7a3a), 0, 3.25, 0, 3.6, .14, 3.6); }
      else if (ch === 'c') { box(g, lam(0xb09a78), 0, -.35, 0, 3.7, .7, 3.7); box(g, lam(0x3a302a), 0, .02, 0, .16, .02, 3.2).rotation.y = .7; root.add(g); crumble[c + ',' + r] = { t: 0, mesh: g, c, r }; continue; }
      else continue;
      root.add(g); closedNow[c + ',' + r] = true; dyn.push({ c, r, ch, mesh: g, y: 0 });
    }
  });
  /* dasar jurang & air */
  const sheet = (r0, r1, col, y, op) => { const a = M.pos(11, r0), b = M.pos(11, r1), m = box(root, lam(col, 0, op), M.CX, y, (a.z + b.z) / 2, 76, .2, Math.abs(a.z - b.z) + 4); return m; };
  sheet(4, 11, 0x05080a, M.PIT - 1); sheet(57, 63, 0x1d6d8a, M.FLOOR - 1.1, .8);
  /* platform bergerak */
  const mkPlat = (c0, c1, r, hw, period, phase) => { const a = M.pos(c0, r), b = M.pos(c1, r), g = new T.Group(); box(g, lam(0xb0a488), 0, -.3, 0, hw * 2, .6, 3.9); box(g, lam(0x35e08a, 0x115a30), 0, .03, 0, 1.2, .05, 1.2); root.add(g); plat.push({ x: a.x, z: a.z, x0: a.x, x1: b.x, hw, period, phase, mesh: g }); };
  mkPlat(13.3, 9.3, 8, 3.2, 9, 0);             // The Broken Path
  mkPlat(8.25, 9.75, 59, 3, 8, 0);             // lab3 kiri
  mkPlat(12.25, 13.75, 59, 3, 8, 4);           // lab3 kanan
  mkPlat(8.35, 13.65, 63, 3.4, 10, 0);         // lab3 penyeberangan
  decor();
  enclosure();
}
const PLATFORM = plat;

/* ---------- dekorasi per bagian ---------- */
function tree(p, x, z, s) { add(p, cylG, lam(0x4a3522), x, M.FLOOR + 3 * s, z).scale.set(1.3 * s, 6 * s, 1.3 * s);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, o = add(p, sphG, lam(i % 2 ? 0x2f7a35 : 0x3f9440, 0x07180a), x + Math.cos(a) * 2.6 * s, M.FLOOR + 6.4 * s + (i % 3) * s, z + Math.sin(a) * 2 * s); o.scale.set(2.4 * s, 1.5 * s, 2.4 * s); } }
const rootMats = {};
function rootMat(col) { return rootMats[col] || (rootMats[col] = new T.MeshLambertMaterial({ color: col, vertexColors: true, map: EM.barkTexture(), emissive: 0x0c0703 })); }
function rootLine(p, pts, r, col, o) { const m = new T.Mesh(EM.rootGeo(pts, r, o), rootMat(col || 0x5b4028)); m.userData.noOccl = true; p.add(m); return m; }
E.rootLine = rootLine;
function decor() {
  const F = M.FLOOR, W = (id) => { const p = S.sitePos(id); return p; };
  /* obor hijau di lorong */
  [[5, 1], [9, 1], [5, 3], [13, 3], [4, 12], [18, 12], [4, 18], [18, 18], [9, 24], [13, 24], [10, 41], [12, 41], [10, 56], [12, 56], [10, 70], [12, 70]].forEach(c => { const q = M.pos(c[0], c[1]); add(root, cylG, lam(0x4b5052), q.x, F + .9, q.z - 1.6).scale.set(.18, 1.8, .18); add(root, octG, glow(0x7dffb0, .9), q.x, F + 2.1, q.z - 1.6).scale.set(.28, .42, .28); });
  /* prasasti urutan segel */
  const tab = W('es_tab'); box(root, lam(0x77705c, 0x1a160a), tab.x, F + 1.3, tab.z, 2.2, 2.2, .5); [0, 1, 2].forEach(i => add(root, octG, glow([0xffd27a, 0xc89a5a, 0x7dff8a][i], .9), tab.x - .65 + i * .65, F + 1.4, tab.z + .32).scale.set(.18, .18 + i * .1, .08));
  /* jamur biru: jejak menuju sumber energi akar */
  [['src1', [[11, 26], [6, 27], [5, 29], [6, 31], [5, 34], [5, 37]]], ['src2', [[13, 27], [15, 29], [16, 31], [17, 34], [17, 37]]], ['src3', [[11, 28], [11, 30], [11, 32]]]].forEach(t => t[1].forEach((c, i) => { const q = M.pos(c[0], c[1]); add(root, sphG, lam(0x5fc8ff, 0x1a5a88), q.x + 1.2, F + .28, q.z + 1.1).scale.set(.3, .2, .3); add(root, sphG, lam(0x5fc8ff, 0x1a5a88), q.x + 1.5, F + .18, q.z + .7).scale.set(.18, .12, .18); }));
  /* mural lambang Guardian di lab2 */
  const mu = W('es_mural'); box(root, lam(0x70767a), mu.x, F + 1.5, mu.z - .2, 2.6, 2.6, .4); add(root, torG, glow(0x35e08a, .9), mu.x, F + 1.6, mu.z + .05).scale.setScalar(.85); [[0, .5], [-.5, -.3], [.5, -.3]].forEach(a => add(root, octG, glow(0x35e08a, .9), mu.x + a[0], F + 1.6 + a[1], mu.z + .05).scale.set(.14, .28, .06));
  const al = W('es_altar'); add(root, cylG, lam(0xa8914a, 0x221a06), al.x, F + .15, al.z).scale.set(1.5, .3, 1.5);
  /* RUANG INTI: pohon kuno, kristal Emerald raksasa, akar besar, sinar dari langit */
  const tr = W('es_tree'), heart = E.heartGroup = new T.Group(); root.add(heart);
  tree(heart, tr.x, tr.z, 2.0); E.addCol(tr.x, tr.z, 3);
  const cy = E.crystal = add(heart, octG, new T.MeshLambertMaterial({ color: 0x35e08a, emissive: 0x1c8a50, flatShading: true }), tr.x, F + 3.2, tr.z + 3.6); cy.scale.set(1.3, 2.4, 1.3);
  E.halo = add(heart, sphG, glow(0x35e08a, .22), tr.x, F + 3.2, tr.z + 3.6); E.halo.scale.setScalar(3.2);
  E.roots = [];
  const c = W('es_center');
  [[-26, 16], [26, 16], [-18, -10], [18, -10], [-10, -24], [10, -24], [-32, 24], [32, 24]].forEach((a, i) => { E.roots.push(rootLine(heart, [[c.x + a[0], F + 13 - (i % 3), c.z + a[1]], [c.x + a[0] * .75, F + 4, c.z + a[1] * .7], [c.x + a[0] * .4, F + .4, c.z + a[1] * .4 - 4], [tr.x + (i % 2 ? 1 : -1), F + .5, tr.z + 2]], .55 - (i % 3) * .08)); });
  [[-6, 0], [5, 8], [-2, -12]].forEach(a => { const o = add(heart, new T.CylinderGeometry(1.2, 2.6, 24, 10, 1, true), glow(0xfff1c0, .09), c.x + a[0], F + 12, c.z + a[1]); o.rotation.z = a[0] * .02; });
  /* lambang pada dinding utara */
  add(heart, torG, glow(0x35e08a, .7), tr.x, F + 11, tr.z - 5).scale.setScalar(3);
}

/* ---------- eksterior: piramida tua di Pulau Hutan ---------- */
const ext = E.exterior = new T.Group(), ruin = new T.Group();
/* V2.17.0: kuil kuno besar - fondasi, piramida bertingkat, gerbang agung berpilar, lambang Guardian, lumut & akar */
function buildExterior() {
  const h = G.heightAt(EXT.x, EXT.z), x = EXT.x, z = EXT.z;
  G.scene.add(ext); G.scene.add(ruin);
  const tex = (rx, ry) => { const t = stoneTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const st = (c, rx, ry) => new T.MeshLambertMaterial({ color: c, map: tex(rx, ry), flatShading: true, emissive: 0x0b0d0b });
  const bm = st(0x7b807a, 12, 2), trim = st(0x9a988a, 8, 1), pm = st(0x93968d, 2, 6), moss = lam(0x3f6b33, 0x07120a), dark = lam(0x050807);
  const bx = (m, px, py, pz, sx, sy, sz) => box(ext, m, x + px, h + py, z + pz, sx, sy, sz);
  /* fondasi (menutup tanah tidak rata) + 6 tingkat piramida + puncak segitiga */
  bx(bm, 0, -2.4, 0, 30, 5.6, 30);
  const TIER = 3.3; let y = .4;
  for (let i = 0; i < 6; i++) { const s = 14 - i * 2.05;
    add(ext, new T.CylinderGeometry((s - 1.2) * 1.414, s * 1.414, TIER, 4, 1), bm, x, h + y + TIER / 2, z).rotation.y = Math.PI / 4;
    const e = s - 1.1; y += TIER;
    [[e, 0, .6, e * 2 + .6], [-e, 0, .6, e * 2 + .6], [0, e, e * 2 + .6, .6], [0, -e, e * 2 + .6, .6]].forEach(q => bx(trim, q[0], y + .12, q[1], q[2], .34, q[3]));
    for (let k = 0; k < 5; k++) { const a = rnd2(i * 7 + k) * TAU, along = (rnd2(i * 11 + k) - .5) * e * 1.6, side = k % 4; const mx = side < 2 ? (side ? -e : e) : along, mz = side < 2 ? along : (side === 2 ? e : -e); bx(moss, mx, y + .3 - (k % 3) * .35, mz, side < 2 ? .75 : 1.4 + a % 2, .3 + (k % 3) * .5, side < 2 ? 1.4 + a % 2 : .75); } }
  add(ext, new T.CylinderGeometry(0, 2.6, 4.4, 4, 1), trim, x, h + y + 2.2, z).rotation.y = Math.PI / 4;
  const top = add(ext, octG, glow(0x35e08a, .95), x, h + y + 5.4, z); top.scale.set(.9, 1.6, .9);
  add(ext, new T.CylinderGeometry(.5, 1.3, 34, 10, 1, true), glow(0x35e08a, .16), x, h + y + 22, z);
  /* gerbang agung (menghadap timur) */
  [-1, 1].forEach(d => { bx(bm, 14.5, 5, d * 5.6, 6, 10, 3.6); bx(trim, 14.5, 10.2, d * 5.6, 6.6, .6, 4.2); });
  bx(bm, 14.5, 9.6, 0, 6, 2.8, 7.8); bx(trim, 16.8, 8.1, 0, 1.6, .7, 8.4); bx(trim, 14.5, 11.3, 0, 6.8, .7, 15.8);
  const ped = add(ext, new T.CylinderGeometry(0, 1, 1, 3, 1), bm, x + 14.5, h + 14.2, z); ped.scale.set(6.6, 5.2, 9); ped.rotation.y = Math.PI / 2;
  bx(dark, 12.9, 4.1, 0, 3, 7.8, 7.4); bx(glow(0x35e08a, .16), 14.6, 3.9, 0, .1, 7.4, 6.8);
  [-1.85, 1.85].forEach(d => { bx(st(0x5a5f58, 1, 2), 15.3, 3.8, d, .5, 7.4, 3.4); for (let k = 0; k < 3; k++) bx(trim, 15.62, 1.4 + k * 2.4, d, .14, .3, 3.2); });
  for (let k = 0; k < 3; k++) bx(trim, 18.4 + k * .9, .55 - k * .34, 0, 1.1, .34, 12 + k * 1.4);
  /* pilar raksasa di depan pintu */
  PILLARS.forEach((p, i) => { add(ext, new T.CylinderGeometry(.95, 1.15, 10.5, 10), pm, x + p[0], h + 5.2, z + p[1]); bx(trim, p[0], .5, p[1], 2.8, 1.1, 2.8); bx(trim, p[0], 10.7, p[1], 2.6, .8, 2.6);
    [3.4, 7].forEach(v => { const t = add(ext, torG, lam(0x6d716a), x + p[0], h + v, z + p[1]); t.rotation.x = Math.PI / 2; t.scale.setScalar(1.08); });
    add(ext, octG, glow(0x35e08a, .9), x + p[0], h + 11.7, z + p[1]).scale.set(.45, .75, .45);
    rootLine(ext, [[x + p[0] + 1.1, h, z + p[1]], [x + p[0], h + 2.5, z + p[1] + 1.2], [x + p[0] - 1.1, h + 5, z + p[1]], [x + p[0], h + 7.5, z + p[1] - 1.05], [x + p[0] + 1, h + 9.5, z + p[1]]], .2, i % 2 ? 0x4a6a2a : 0x5b4028, { seg: 18, branches: 3 }); });
  /* lambang Guardian besar di atas gerbang: cincin, tiga kristal, permata */
  const ex = x + 18.05, ey = h + 13.6;
  const disc = add(ext, new T.CylinderGeometry(2.3, 2.3, .4, 20), st(0x4c524a, 2, 2), ex - .45, ey, z); disc.rotation.z = Math.PI / 2;
  [2.3, 1.55].forEach(r => { const t = add(ext, torG, glow(0x35e08a, .95), ex, ey, z); t.rotation.y = Math.PI / 2; t.scale.set(r, r, r); });
  [[0, .72], [-.68, -.45], [.68, -.45]].forEach(a => add(ext, octG, glow(0x8affb8, .95), ex + .1, ey + a[1], z + a[0]).scale.set(.14, .6, .26));
  add(ext, octG, glow(0xfff1a0, .95), ex + .15, ey, z).scale.set(.14, .3, .3);
  /* akar besar merambat dari lereng piramida */
  for (let i = 0; i < 10; i++) { const sd = i % 2 ? 1 : -1, sz = sd * (8 + (i >> 1) * 1.7), top2 = 15 - (i % 3) * 2.5;
    rootLine(ext, [[x + 6, h + top2, z + sz * .35], [x + 10, h + top2 * .62, z + sz * .65], [x + 13.2, h + 3.2, z + sz * .92], [x + 15.5, h + .3, z + sz * 1.05]], .42 - (i % 3) * .07, i % 3 ? 0x5b4028 : 0x4a6a2a); }
  [[0, 1], [0, -1], [-1, 0]].forEach((d, n) => { for (let i = -1; i <= 1; i++) { const px = d[0] * 9 + (d[1] ? i * 6 : 0), pz = d[1] * 9 + (d[0] ? i * 6 : 0); rootLine(ext, [[x + px, h + 11, z + pz], [x + px + d[0] * 3 + i, h + 6, z + pz + d[1] * 3], [x + px + d[0] * 5.6, h + .2, z + pz + d[1] * 5.6 + i]], .34, (n + i) % 2 ? 0x4a6a2a : 0x5b4028); } });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, o = add(ruin, new T.DodecahedronGeometry(1, 0), bm, x + Math.cos(a) * (3 + i % 5 * 2), h + .8 + (i % 3) * .8, z + Math.sin(a) * (3 + i % 5 * 2)); o.scale.set(3.2, 1.6 + i % 3, 3); o.rotation.set(i, i * 2, i * 3); }
  add(ruin, torG, glow(0x35e08a, .5), x, h + .3, z).scale.setScalar(10); ruin.children[ruin.children.length - 1].rotation.x = Math.PI / 2;
}

/* bersihkan pohon/batu yang menutupi kuil (hanya di sekitar pintu); data jarak-pandang (J.RD) ikut diperbarui */
function clearSite() {
  const near = (x, z) => hyp(x - EXT.x, z - EXT.z) < 29 || (x > EXT.x && x < EXT.x + 64 && Math.abs(z - EXT.z) < 12);
  G.scene.traverse(o => { if (!o.isInstancedMesh) return; let q = root; for (let n = o; n; n = n.parent) if (n === q) return;
    const e = J.RD && J.RD.inst && J.RD.inst.find(k => k.o === o);
    [[e && e.src, e && e.n], [o.instanceMatrix.array, o.count]].forEach(v => { const arr = v[0]; if (!arr) return; let hit = false; for (let i = 0; i < v[1]; i++) { const b = i * 16, x = arr[b + 12] + o.position.x, z = arr[b + 14] + o.position.z; if (near(x, z) && (arr[b] || arr[b + 5])) { for (let k = 0; k < 11; k++) arr[b + k] = 0; hit = true; } } if (hit) o.instanceMatrix.needsUpdate = true; }); });
  for (let i = G.colliders.length - 1; i >= 0; i--) { const c = G.colliders[i]; if (!c.es && near(c.x, c.z)) G.colliders.splice(i, 1); }
}
let clearT = 0, clearN = 0;

/* ---------- monster ---------- */
const KIND = {
  crawler: { name: 'Stone Crawler', hp: 190, dmg: 14, speed: 2.9, radius: 1.1, label: 2.4, exp: 75, gold: [8, 16], loot: [{ id: 'stone', chance: .8, min: 1, max: 2 }, { id: 'core', chance: .5, min: 1, max: 1 }], skills: ['Stone Bite', 'Ground Roll', 'Rock Shard'], weak: 'water' },
  stalker: { name: 'Root Stalker', hp: 160, dmg: 13, speed: 3.1, radius: .8, label: 3.4, exp: 70, gold: [8, 15], loot: [{ id: 'forestBloom', chance: .6, min: 1, max: 1 }, { id: 'core', chance: .5, min: 1, max: 1 }], skills: ['Root Snare', 'Vine Whip', 'Burrow'], weak: 'fire' },
  sentinel: { name: 'Ancient Sentinel', hp: 520, dmg: 20, speed: 1.7, radius: 1.5, label: 4.2, exp: 190, gold: [30, 45], loot: [{ id: 'stone', chance: 1, min: 2, max: 3 }, { id: 'core', chance: 1, min: 1, max: 2 }], skills: ['Heavy Fist', 'Stone Wall', 'Earthquake'], weak: 'water', def: .25 },
  warden: { name: 'Verdant Warden', hp: 700, dmg: 19, speed: 2.4, radius: 1.3, label: 4.2, exp: 260, gold: [50, 70], loot: [{ id: 'forestBloom', chance: 1, min: 2, max: 3 }, { id: 'core', chance: 1, min: 2, max: 2 }], skills: ['Nature Pulse', 'Thorn Barrage', 'Regeneration'], weak: 'fire' }
};
E.KIND = KIND;
const tele = [];
function telegraph(z, secs, fn, tint) {
  let m;
  if (z.t === 'b') { m = add(G.scene, new T.PlaneGeometry(z.w * 2, z.len), glow(tint || 0xff6a3a, .25), z.x + Math.sin(z.a) * z.len / 2, G.heightAt(z.x, z.z) + .15, z.z + Math.cos(z.a) * z.len / 2); m.rotation.set(-Math.PI / 2, 0, z.a); }
  else { m = add(G.scene, z.t === 'r' ? new T.RingGeometry(z.r0, z.r, 40) : new T.CircleGeometry(z.r, 28), glow(tint || 0xff6a3a, .25), z.x, G.heightAt(z.x, z.z) + .15, z.z); m.rotation.x = -Math.PI / 2; }
  const o = { z, t: 0, secs, fn, m }; tele.push(o); return o;
}
E.telegraph = telegraph;
E.inZone = J.Water2.inZone;
E.clearTele = () => { tele.forEach(o => { G.scene.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); }); tele.length = 0; };
E.hit = (z, dmg) => { if (!St.dead && E.inZone(z, P.pos) && P.pos.y < G.heightAt(P.pos.x, P.pos.z) + 2.5) { St.hurt(Math.round(dmg)); return true; } return false; };
E.root_ = (secs, f) => { P.slowT = Math.max(P.slowT || 0, secs); P.slowF = f; };
const flying = [];
function shot(from, speed, dmg, col, scale) {
  const dx = P.pos.x - from.x, dz = P.pos.z - from.z, d = hyp(dx, dz) || 1, m = add(G.scene, octG, lam(col, col & 0x303030), from.x, from.y + 1.4, from.z); m.scale.setScalar(scale || .35);
  flying.push({ m, dx: dx / d, dz: dz / d, speed, life: 2.2, dmg });
}
E.shot = shot;

function spawnMon(kind, c, r, tag) {
  const k = KIND[kind], q = typeof c === 'string' ? S.sitePos(c) : M.pos(c, r), lv = Math.max(1, St.level), s = 1 + .16 * (lv - 1);
  const def = Object.assign({}, C.MONSTER_TYPES.golem, { id: 'es_' + kind, base: 'golem', es: kind, story: true, name: k.name, build: EM[kind], hp: Math.round(k.hp * s * .7), dmg: Math.round(k.dmg * (.8 + lv * .04)), def: k.def || 0, speed: k.speed, chaseSpeed: k.speed, detect: 0, range: 0, windup: 9, atkCd: 9, leash: 999, patrol: 2, hover: 0, radius: k.radius, labelY: k.label, exp: k.exp, gold: k.gold, loot: k.loot, respawn: 1e9, weak: k.weak, resist: 'none' });
  const m = C.Monsters.spawn(def, q.x, q.z);
  m.es = { kind, tag, home: { x: q.x, z: q.z }, row: M.cell(q.x, q.z)[1], cd: 1.5 + Math.random(), i: 0, act: null, t: 0, strike: 0, hidden: kind === 'stalker' ? 1 : 0, regen: 0, roll: null };
  S.mons.push(m); E.mons.push(m); return m;
}
E.spawnMon = spawnMon;
E.removeMons = tag => { E.mons.slice().forEach(m => { if (!tag || m.es.tag === tag) { S.removeMon(m); E.mons.splice(E.mons.indexOf(m), 1); } }); };
function moveMon(m, x, z) { const p = { x, z }; const c = M.cell(x, z), ch = M.at(c[0], c[1]); if (ch === '~' || ch === 'w' || ch === 'm' || solid(c[0], c[1])) return; pushOut(p, m.radius * .6); m.pos.x = p.x; m.pos.z = p.z; }
function los(a, b) { const n = Math.ceil(hyp(b.x - a.x, b.z - a.z) / 1.5); for (let i = 1; i < n; i++) { const c = M.cell(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n); if (solid(c[0], c[1])) return false; } return true; }
const WIND = { 'Stone Bite': .6, 'Ground Roll': .9, 'Rock Shard': .7, 'Root Snare': .9, 'Vine Whip': .7, 'Burrow': 1.0, 'Heavy Fist': .9, 'Stone Wall': 1.2, 'Earthquake': 1.5, 'Nature Pulse': 1.2, 'Thorn Barrage': .9, 'Regeneration': 1.4 };
function pick(m, d) {
  const k = m.es.kind, i = m.es.i++;
  if (k === 'crawler') return d < 3.6 ? (i % 3 === 2 ? 'Ground Roll' : 'Stone Bite') : d < 9 ? (i % 2 ? 'Ground Roll' : 'Rock Shard') : null;
  if (k === 'stalker') return d < 5 ? (i % 4 === 3 ? 'Burrow' : 'Vine Whip') : d < 11 ? (i % 2 ? 'Root Snare' : 'Burrow') : null;
  if (k === 'sentinel') return d < 4.5 ? (i % 3 === 2 ? 'Earthquake' : 'Heavy Fist') : d < 12 ? (i % 2 ? 'Stone Wall' : 'Earthquake') : null;
  if (m.hp < m.maxHp * .6 && !m.es.regen) { m.es.regen = 1; return 'Regeneration'; }
  return d < 6 ? (i % 2 ? 'Nature Pulse' : 'Thorn Barrage') : d < 14 ? 'Thorn Barrage' : null;
}
function begin(m, name) {
  const s = m.es, p = P.pos, a = Math.atan2(p.x - m.pos.x, p.z - m.pos.z), D = m.def.dmg, x = m.pos.x, z = m.pos.z, w = WIND[name];
  s.act = name; s.t = 0; s.w = w; s.strike = 0; m.heading = a;
  const zone = (zz, mul, after, col) => telegraph(zz, w, () => { if (m.dead) return; if (E.hit(zz, D * mul) && after) after(); s.strike = 1; }, col);
  if (name === 'Stone Bite') zone({ t: 'c', x: x + Math.sin(a) * 2, z: z + Math.cos(a) * 2, r: 1.9 }, 1);
  else if (name === 'Ground Roll') { s.roll = { a, t: -w }; zone({ t: 'b', x, z, a, len: 9, w: 1.3 }, 1.3); }
  else if (name === 'Rock Shard') telegraph({ t: 'b', x, z, a, len: 12, w: .5 }, w, () => { if (m.dead) return; shot(m.pos, 14, D * .9, 0x9a9d9a); s.strike = 1; snd(null, 'hit'); });
  else if (name === 'Root Snare') zone({ t: 'c', x: p.x, z: p.z, r: 2.2 }, .6, () => { E.root_(1.8, .25); toast('Akar menjeratmu!', 'warn'); }, 0x7aff4a);
  else if (name === 'Vine Whip') zone({ t: 'b', x, z, a, len: 6, w: 1.1 }, 1);
  else if (name === 'Burrow') { const q = { x: p.x, z: p.z }; telegraph({ t: 'c', x: q.x, z: q.z, r: 2.4 }, w + .5, () => { if (m.dead) return; moveMon(m, q.x, q.z); E.hit({ t: 'c', x: q.x, z: q.z, r: 2.4 }, D * 1.1); s.strike = 1; if (vfx()) vfx().ringWave(q.x, q.z, .5, 3.5, 0x8a6a48, .5); }); s.w = w + .5; }
  else if (name === 'Heavy Fist') zone({ t: 'c', x: x + Math.sin(a) * 2.6, z: z + Math.cos(a) * 2.6, r: 2.8 }, 1.2);
  else if (name === 'Stone Wall') [-1, 0, 1].forEach(j => { const q = { t: 'c', x: p.x + Math.cos(a) * j * 2.2, z: p.z - Math.sin(a) * j * 2.2, r: 1.2 }; telegraph(q, w, () => { if (m.dead) return; E.hit(q, D * .8); const o = add(G.scene, boxG, lam(0x70767a), q.x, G.heightAt(q.x, q.z) + 1.1, q.z); o.scale.set(1.9, 2.2, 1.9); setTimeout(() => G.scene.remove(o), 1600); s.strike = 1; snd(null, 'boom'); }); });
  else if (name === 'Earthquake') zone({ t: 'c', x, z, r: 6 }, 1.1, () => E.root_(1.2, .5), 0xc9a468);
  else if (name === 'Nature Pulse') zone({ t: 'r', x, z, r0: 2.2, r: 8 }, 1.1, null, 0x4affa0);
  else if (name === 'Thorn Barrage') telegraph({ t: 'b', x, z, a, len: 14, w: 1.6 }, w, () => { if (m.dead) return; [-.22, 0, .22].forEach((off, i) => setTimeout(() => { if (m.dead) return; const q = { x: m.pos.x, y: m.pos.y, z: m.pos.z }; shot(q, 13, D * .55, 0x9fe060, .25); const f = flying[flying.length - 1], aa = Math.atan2(f.dx, f.dz) + off; f.dx = Math.sin(aa); f.dz = Math.cos(aa); }, i * 80)); s.strike = 1; }, 0x9fe060);
  else if (name === 'Regeneration') telegraph({ t: 'c', x, z, r: 1.8 }, w, () => { if (m.dead) return; m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .18); if (m.bar) m.bar.style.width = (m.hp / m.maxHp * 100) + '%'; s.strike = 1; toast('Verdant Warden memulihkan diri.', 'warn'); }, 0x4affa0);
}
function monThink(m, d, dt) {
  const s = m.es; if (!s || S.busy() || St.dead) return;
  const cc = m.stunT > .35 || m.freezeT > 0; m.stunT = Math.max(m.stunT, .12); m.moving = false; m.state = 'chase';
  if (cc) { s.act = null; return; }
  const near = d < 16 && inside() && Math.abs(E.rowOf() - s.row) < 8 && los(m.pos, P.pos);
  if (s.hidden > 0) { if (near && d < 9) { s.hidden = Math.max(0, s.hidden - dt * 1.6); if (s.hidden === 0) snd(null, 'boom'); } return; }
  if (s.act) {
    s.t += dt;
    if (s.act === 'Ground Roll' && s.t > s.w && s.t < s.w + .55) moveMon(m, m.pos.x + Math.sin(m.heading) * 15 * dt, m.pos.z + Math.cos(m.heading) * 15 * dt);
    if (s.t > s.w + .2) s.strike = Math.max(0, s.strike - dt * 2.2);
    if (s.t > s.w + .75) { s.act = null; s.cd = s.kind === 'sentinel' ? 2.2 : 1.6; }
    return;
  }
  s.cd -= dt * (m.status && m.status.slow ? m.status.slow.f : 1);
  if (!near) { const hx = s.home.x - m.pos.x, hz = s.home.z - m.pos.z, hd = hyp(hx, hz); if (hd > 1) { moveMon(m, m.pos.x + hx / hd * m.def.speed * dt, m.pos.z + hz / hd * m.def.speed * dt); m.heading = Math.atan2(hx, hz); m.moving = true; } return; }
  m.heading = Math.atan2(P.pos.x - m.pos.x, P.pos.z - m.pos.z);
  if (s.cd <= 0) { const name = pick(m, d); if (name) { begin(m, name); return; } }
  if (d > m.radius + 1.6) { const v = m.def.speed * dt * (m.status && m.status.slow ? m.status.slow.f : 1); moveMon(m, m.pos.x + Math.sin(m.heading) * v, m.pos.z + Math.cos(m.heading) * v); m.moving = true; }
}
const th0 = S.think; S.think = function (m) { if (m.def.es) return monThink.apply(null, arguments); return th0.apply(this, arguments); };
const an0 = S.animate; S.animate = function (m) { if (m.def.es) { const s = m.es; if (!s) return; EM.animate(s.kind, m.parts, clock + m.phase * .05, { moving: m.moving, act: s.act, k: s.act ? Math.min(1, s.t / s.w) : 0, strike: s.strike, hidden: s.hidden, hit: m.flash, dead: 0 }); if (m.label) m.label.style.opacity = s.hidden > .5 ? 0 : 1; return; } return an0.apply(this, arguments); };
const sk0 = S.strike; S.strike = function (m) { if (m.def.es) return; return sk0.apply(this, arguments); };
/* Stalker yang masih bersembunyi tidak bisa dilukai */
const hu0 = C.Monsters.hurt; C.Monsters.hurt = function (m) { if (m && m.es && m.es.hidden > .5) return; return hu0.apply(this, arguments); };

/* ---------- objek puzzle ---------- */
const obj = E.obj = {};
function inter(id, site, label, on, fn, r) { const p = typeof site === 'string' ? S.sitePos(site) : site; S.addInter({ id, x: p.x, z: p.z, r: r || 3.6, realm: 'sanctuary', label, on, fn }); return p; }
E.note = () => {};
const note = (t, s) => E.note(t, s);
function puzzles() {
  const F = M.FLOOR;
  /* pintu masuk kuil & keluar */
  const door = S.sitePos('es_door');
  S.addInter({ id: 'es_enter', x: door.x - 1, z: door.z, r: 4.5, realm: null, label: 'MASUK KUIL', on: templeUp, fn: () => E.tryDoor() });
  inter('es_leave', 'es_exit', 'KELUAR KUIL', () => !fl('es_collapse'), () => E.leave());
  /* akar mati */
  inter('es_cut', 'es_deadroot', 'TEBAS AKAR MATI', () => !fl('es_dead'), () => { setf('es_dead'); snd(null, 'boom'); toast('Akar kering runtuh. Akar yang masih hijau tetap hidup: lewati saat ia menarik diri.'); if (vfx()) { const p = S.sitePos('es_deadroot'); vfx().burst(p.x, F + 1.5, p.z - 2, { n: 24, speed: 5, life: .9, s0: .8, s1: .05, c0: 0xa88a60, c1: 0x5a4028 }); } }, 5);
  /* tiga segel kuno */
  const SEAL = [['seal_benih', 'BENIH', 0xffd27a, 1], ['seal_akar', 'AKAR', 0xc89a5a, 2], ['seal_daun', 'DAUN', 0x7dff8a, 3]];
  SEAL.forEach(s => { const p = S.sitePos(s[0]); box(root, lam(0x70767a), p.x, F + .6, p.z, 1.3, 1.2, 1.3); const o = add(root, octG, glow(s[2], .45), p.x, F + 1.8, p.z); o.scale.set(.45, .2 + s[3] * .2, .45); obj[s[0]] = o;
    inter('es_' + s[0], p, 'AKTIFKAN SEGEL ' + s[1], () => !fl('es_seals') && !fl('es_seal' + s[3]), () => {
      const want = fl('es_seal2') ? 3 : fl('es_seal1') ? 2 : 1;
      if (s[3] !== want) { setf('es_seal1', false); setf('es_seal2', false); E.sealMiss = (E.sealMiss || 0) + 1; snd(null, 'hit'); note(E.sealMiss >= 2 ? 'Prasasti: nyalakan BENIH dahulu, lalu AKAR, terakhir DAUN.' : 'Segel padam. Baca prasasti di tengah ruang.', 6); return; }
      snd('li_charge'); if (want < 3) { setf('es_seal' + want); note('Segel ' + s[1] + ' menyala (' + want + '/3).', 3); } else { setf('es_seals'); snd(null, 'boom'); note('Tiga segel menyala. Pintu labirin terbuka.', 4); } }); });
  inter('es_read', 'es_tab', 'BACA PRASASTI', () => !fl('es_seals'), () => { note('Prasasti kuno: "Yang tertanam lebih dulu (BENIH), lalu yang mencengkeram tanah (AKAR), terakhir yang bernapas (DAUN)." Tiga segel tersembunyi di ceruk barat, timur, dan utara.', 10); setf('es_tabread'); });
  /* lab 1: sumber energi akar */
  [1, 2, 3].forEach(i => { const p = S.sitePos('src' + i); add(root, cylG, lam(0x5b4028), p.x, F + .5, p.z - .9).scale.set(.6, 1, .6); const o = add(root, octG, glow(0x7aff4a, .3), p.x, F + 1.7, p.z - .9); o.scale.set(.4, .7, .4); obj['src' + i] = o;
    inter('es_s' + i, p, 'AKTIFKAN SUMBER AKAR', () => fl('es_seals') && !fl('es_src' + i), () => { setf('es_src' + i); snd('li_charge'); const n = [1, 2, 3].filter(k => fl('es_src' + k)).length; if (n === 3) { setf('es_b'); snd(null, 'boom'); } note('Sumber energi akar ' + n + '/3' + (n === 3 ? '. Pintu utara terbuka.' : '.'), 4); }); });
  /* lab 2: pelat tekanan + tiga pilar */
  const pl = S.sitePos('plate'); obj.plate = add(root, cylG, lam(0xa8914a, 0x221a06), pl.x, F + .1, pl.z); obj.plate.scale.set(1.3, .22, 1.3);
  const al = S.sitePos('es_altar'); obj.pil = [];
  [['pil_w', 'es_pw'], ['pil_e', 'es_pe'], ['pil_n', 'es_pn']].forEach((a, i) => { const p = S.sitePos(a[0]), g = new T.Group(); g.position.set(p.x, F, p.z); root.add(g);
    add(g, cylG, lam(0x8a8f86), 0, 1.6, 0).scale.set(.8, 3.2, .8); box(g, lam(0xa8914a), 0, 3.35, 0, 1.6, .3, 1.6); add(g, octG, glow(0x35e08a, .95), 0, 2.4, .88).scale.set(.3, .42, .14); box(g, lam(0x35e08a, 0x1c8a50), 0, 3.55, .55, .25, .1, 1.1);
    const need = Math.round(Math.atan2(al.x - p.x, al.z - p.z) / (Math.PI / 2) + 4) % 4; const o = { g, need, f: a[1], rot: fl(a[1]) ? need : (need + 1 + i) % 4 }; if (o.rot === need && !fl(a[1])) o.rot = (need + 2) % 4; obj.pil.push(o);
    E.addCol(p.x, p.z, 1);
    inter('es_' + a[0], p, 'PUTAR PILAR', () => !fl('es_c'), () => { o.rot = (o.rot + 1) % 4; setf(o.f, o.rot === o.need); snd(null, 'hit'); const n = obj.pil.filter(q => q.rot === q.need).length; if (n === 3) { setf('es_c'); snd(null, 'boom'); note('Lambang Guardian tersusun. Pintu utara terbuka.', 5); } else note('Pilar menghadap altar: ' + n + '/3', 3); }, 3.4); });
  inter('es_read2', 'es_mural', 'LIHAT MURAL', () => !fl('es_c'), () => note('Mural: "Tiga penjaga memandang satu hati." Putar tiap pilar sampai MATA HIJAU-nya menghadap altar emas di tengah. Pilar barat ada di balik gerbang emas: injak pelat emas.', 10));
  /* lab 3: tiga kristal (memindahkan energi A->B->C->A) */
  obj.cry = [];
  ['cryA', 'cryB', 'cryC'].forEach((id, i) => { const p = S.sitePos(id); add(root, cylG, lam(0x70767a), p.x, F + .35, p.z - .8).scale.set(.9, .7, .9); const o = add(root, octG, glow([0x55d8ff, 0xc9a468, 0x7aff4a][i], .7), p.x, F + 2, p.z - .8); const bars = [0, 1, 2, 3].map(k => add(root, torG, glow(0xffffff, .7), p.x, F + .8 + k * .22, p.z - .8)); bars.forEach(b => { b.rotation.x = Math.PI / 2; b.scale.setScalar(1.1); }); obj.cry.push({ o, bars });
    inter('es_' + id, p, 'ALIRKAN ENERGI', () => fl('es_c') && !fl('es_cr'), () => { const v = E.cry(); if (!v[i]) { note('Kristal ini kosong. Alirkan dari kristal lain.', 3); return; } const j = (i + 1) % 3; if (v[j] >= 4) { note('Kristal tujuan penuh.', 3); return; } v[i]--; v[j]++; E.setCry(v); snd('li_charge');
      if (v[0] === 2 && v[1] === 2 && v[2] === 2) { setf('es_cr'); E.checkD(); note('Ketiga kristal seimbang.' + (fl('es_war') ? ' Jalan ke inti kuil terbuka.' : ' Kalahkan Verdant Warden.'), 5); } else note('Energi  Air ' + v[0] + ' · Tanah ' + v[1] + ' · Akar ' + v[2] + '  (target 2 · 2 · 2)', 4); }, 3.4); });
  inter('es_read3', 'es_tab3', 'BACA PRASASTI', () => !fl('es_cr'), () => note('Prasasti: "Keseimbangan bukan diam, tetapi mengalir." Setiap sentuhan memindahkan 1 energi: Air → Tanah → Akar → Air. Buat ketiganya berisi 2.', 10));
}
E.cry = () => { for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) { const c = 6 - a - b; if (c >= 0 && c <= 4 && fl('es_cry_' + a + b + c)) return [a, b, c]; } return [4, 1, 1]; };
E.setCry = v => { Object.keys(S.st.flags).forEach(k => { if (k.indexOf('es_cry_') === 0) delete S.st.flags[k]; }); setf('es_cry_' + v.join('')); };
E.checkD = () => { if (fl('es_cr') && fl('es_war') && !fl('es_d')) { setf('es_d'); snd(null, 'boom'); note('Pintu inti kuil terbuka.', 4); } };

/* ---------- masuk / keluar / titik pulih ---------- */
E.checkpoint = () => fl('es_d') ? 'es_heart' : fl('es_c') ? 'es_lab3' : fl('es_b') ? 'es_lab2' : fl('es_seals') ? 'es_lab1' : fl('es_c2') ? 'es_c2' : fl('es_c1') ? 'es_c1' : 'es_in';
const put = E.put = id => { const p = S.sitePos(id); last = null; P.pos.set(p.x, M.FLOOR, p.z); P.vy = 0; P.grounded = true; if (P.model) P.model.position.copy(P.pos); };
E.enter = () => { const p = S.sitePos(E.checkpoint()); last = null; S.teleport(p.x, p.z, Math.PI, () => { C.UI.banner('THE FORGOTTEN SANCTUARY'); snd('portal_enter'); }); };
E.leave = () => { const d = S.sitePos('es_door'); E.removeMons(); E.clearTele(); last = null; S.teleport(d.x + 2, d.z, Math.PI / 2); };
const resp0 = St.respawn;
St.respawn = function () {
  const was = inside(), id = was ? E.checkpoint() : null; const r = resp0.apply(this, arguments);
  if (was) { E.clearTele(); E.removeMons(); put(id); S.syncEnv(true); if (E.onDeath) E.onDeath(); toast('Kau terbangun di titik aman terakhir. Progres tersimpan.', 'warn'); }
  return r;
};

/* ---------- kemunculan monster per bagian ---------- */
const GROUPS = {
  lab1: { rows: [26, 40], done: () => fl('es_b'), list: [['stalker', 'st1'], ['stalker', 'st2'], ['stalker', 'st3']] },
  lab2: { rows: [41, 55], done: () => fl('es_c'), list: [['crawler', 'cr1'], ['crawler', 'cr2'], ['crawler', 'cr3'], ['sentinel', 'sen']] },
  lab3: { rows: [56, 69], done: () => fl('es_war'), list: [['warden', 'war']] }
};
const spawned = {};
function monsters() {
  const row = inside() ? E.rowOf() : -999;
  Object.keys(GROUPS).forEach(k => { const g = GROUPS[k], here = row >= g.rows[0] - 1 && row <= g.rows[1];
    if (here && !spawned[k] && !g.done() && !St.dead) { spawned[k] = g.list.map(a => spawnMon(a[0], a[1], 0, k)); }
    else if (spawned[k] && (!here || St.dead)) { E.removeMons(k); spawned[k] = null; }
    else if (spawned[k] && k === 'lab3' && !fl('es_war') && spawned[k][0] && spawned[k][0].dead) { setf('es_war'); E.checkD(); } });
}
const rm0 = E.removeMons; E.removeMons = tag => { rm0(tag); if (tag) spawned[tag] = null; else Object.keys(spawned).forEach(k => spawned[k] = null); };

/* ---------- tick ---------- */
let fallCd = 0, ambT = 4, wasIn = false, wasSky = false;
G.register({ name: 'earth_world', update(dt) { if (!S.st) return; try {
  clock += dt;
  if (clearN < 6) { clearT -= dt; if (clearT <= 0) { clearT = 3; clearN++; clearSite(); } }
  const out = !inside(), dExt = hyp(P.pos.x - EXT.x, P.pos.z - EXT.z);
  ext.visible = out && dExt < 420 && !fl('es_collapse'); ruin.visible = out && dExt < 260 && fl('es_collapse');
  if (out) { doorBump(dt); if (wasIn) { wasIn = false; E.removeMons(); E.clearTele(); }
    if (dExt < 45 && !S.busy()) { ambT -= dt; if (ambT <= 0) { ambT = 7 + Math.random() * 5; snd('vo_hum'); } }
    monsters(); return; }
  if (!wasIn) { wasIn = true; S.syncEnv(true); }
  const row = E.rowOf();
  root.visible = true;
  root.children.forEach(o => { if (o.userData.sec) { const s = M.sections.find(a => a.id === o.userData.sec); o.visible = row >= s.r[0] - 14 && row <= s.r[1] + 14; } });
  E.heartGroup.visible = row > 56;
  /* suasana: inti kuil terbuka ke langit */
  const sc = G.scene, sky = row >= 70 && !fl('es_collapse');
  if (sc.fog && sc.background && sc.background.setHex && !S.busy()) { sc.background.setHex(sky ? 0x8fc8e8 : fl('es_collapse') ? 0x1a1410 : 0x0d1612); sc.fog.color.setHex(sky ? 0x53695a : 0x14231b); sc.fog.near = sky ? 45 : 26; sc.fog.far = sky ? 190 : 100; }
  if (G.camState && !S.busy()) { if (row >= 70 && !wasSky) G.camState.pitch = .36; wasSky = row >= 70; G.camState.pitch = Math.max(G.camState.pitch, row >= 70 ? .26 : .72); }
  /* dinding dinamis: tidak menutup saat pemain berada di selnya */
  const pc = tmpC();
  dyn.forEach(d => { const k = d.c + ',' + d.r; let want = wantClosed(d.ch); if (want && !closedNow[k] && Math.abs(pc[0] - d.c) <= 0 && Math.abs(pc[1] - d.r) <= 0) want = false;
    if (want && !closedNow[k]) { const q = M.pos(d.c, d.r); if (Math.abs(P.pos.x - q.x) < HALF + PR && Math.abs(P.pos.z - q.z) < HALF + PR) want = false; }
    if (want !== closedNow[k]) { closedNow[k] = want; if (hyp(M.pos(d.c, d.r).x - P.pos.x, M.pos(d.c, d.r).z - P.pos.z) < 14) snd(null, 'hit'); }
    const ty = want ? 0 : -3.9; d.y += (ty - d.y) * Math.min(1, dt * 5); d.mesh.position.y = M.FLOOR + d.y; d.mesh.visible = d.y > -3.7 && Math.abs(d.r - row) < 24; });
  /* platform */
  PLATFORM.forEach(p => { const u = ((clock + p.phase) % p.period) / p.period, k = u < .2 ? 0 : u < .5 ? (u - .2) / .3 : u < .7 ? 1 : 1 - (u - .7) / .3; const nx = p.x0 + (p.x1 - p.x0) * k, on = platAt(P.pos.x, P.pos.z) === p && P.pos.y < M.FLOOR + .6 && /m/.test(at(P.pos.x, P.pos.z)); if (on) P.pos.x += nx - p.x; p.x = nx; p.mesh.position.set(p.x, M.FLOOR, p.z); });
  /* batu runtuh */
  Object.keys(crumble).forEach(key => { const c = crumble[key]; if (c.t > 0) c.t += dt; else if (pc[0] === c.c && pc[1] === c.r && P.pos.y < M.FLOOR + .3) { c.t = .01; snd(null, 'hit'); }
    if (c.t > 5) c.t = 0; const fall = c.t > 1 ? Math.min(6, (c.t - 1) * 9) : 0; c.mesh.position.set(M.pos(c.c, c.r).x + (c.t > 0 && c.t < 1 ? Math.sin(c.t * 60) * .08 : 0), M.FLOOR - fall, M.pos(c.c, c.r).z); c.mesh.visible = fall < 5.9; });
  /* jatuh */
  fallCd -= dt;
  if (P.pos.y < M.FLOOR - 2.2 && fallCd <= 0 && !St.dead) { fallCd = 1; const id = row <= 11 ? (fl('es_c1') ? 'es_c1' : 'es_in') : E.checkpoint(); put(id); St.iframe = 0; St.hurt(Math.round(St.maxHp * .08)); toast('Kau terjatuh! Kembali ke pijakan aman.', 'warn'); }
  /* pelat tekanan */
  const pl = S.sitePos('plate'); if (!fl('es_plate') && hyp(P.pos.x - pl.x, P.pos.z - pl.z) < 2.6) { setf('es_plate'); snd(null, 'boom'); note('Pelat tertekan. Gerbang emas terbuka.', 4); } obj.plate.position.y = M.FLOOR + (fl('es_plate') ? .02 : .1);
  /* visual puzzle */
  ['seal_benih', 'seal_akar', 'seal_daun'].forEach((id, i) => { obj[id].material.opacity = fl('es_seals') || fl('es_seal' + (i + 1)) ? .95 : .35; obj[id].rotation.y = clock; });
  [1, 2, 3].forEach(i => { const o = obj['src' + i]; o.material.opacity = fl('es_src' + i) ? .95 : .3; o.rotation.y = clock * (fl('es_src' + i) ? 2 : .5); });
  obj.pil.forEach(p => { if (fl('es_c')) p.rot = p.need; let d = p.rot * Math.PI / 2 - p.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.g.rotation.y += d * Math.min(1, dt * 8); });
  { const v = fl('es_cr') ? [2, 2, 2] : E.cry(); obj.cry.forEach((c, i) => { c.bars.forEach((b, k) => b.visible = k < v[i]); c.o.scale.set(.4, .5 + v[i] * .2, .4); c.o.rotation.y = clock * (1 + Math.abs(v[i] - 2)); c.o.position.x = S.sitePos(['cryA', 'cryB', 'cryC'][i]).x + (v[i] !== 2 ? Math.sin(clock * 20) * .05 * Math.abs(v[i] - 2) : 0); }); }
  E.crystal.visible = E.halo.visible = !fl('earth_given'); E.crystal.rotation.y = clock * .4; E.halo.material.opacity = .18 + .07 * Math.sin(clock * 2);
  /* peringatan serangan & proyektil */
  for (let i = tele.length - 1; i >= 0; i--) { const o = tele[i]; if (S.busy()) break; o.t += dt; o.m.material.opacity = .18 + .42 * Math.min(1, o.t / o.secs); if (o.t >= o.secs) { tele.splice(i, 1); G.scene.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); o.fn(); } }
  for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.life -= dt; f.m.position.x += f.dx * f.speed * dt; f.m.position.z += f.dz * f.speed * dt; f.m.rotation.x += dt * 8; let done = f.life <= 0; const c = M.cell(f.m.position.x, f.m.position.z); if (solid(c[0], c[1])) done = true; if (!done && hyp(f.m.position.x - P.pos.x, f.m.position.z - P.pos.z) < 1) { St.hurt(Math.round(f.dmg)); done = true; } if (done) { G.scene.remove(f.m); flying.splice(i, 1); } }
  E.mons.forEach(m => { if (m.dead && m.deathT > 0) EM.animate(m.es.kind, m.parts, clock, { moving: false, k: 0, strike: 0, hit: 0, dead: 1 - m.deathT / .6 }); });
  monsters();
} catch (e) { if (!E.err) { E.err = e; console.warn('earth_world', e); } } } });

build(); buildExterior(); puzzles();
console.log('[earth] dunia V2.16.1 siap');
})();
