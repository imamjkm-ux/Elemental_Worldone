/* fire32.js - V2.13.0: SIX AWAKENINGS, BAB 1: FIRE (IGNAR, THE FALLEN FLAME).
   Quest: fire_pro2 (PRO-02), fire_00..fire_07 (FIRE-00..07), fire_s01 (opsional). Hanya untuk pemain BARU (Stats.pre ada) yang belum punya Fire.
   Pemain lama (pre == null) tidak menerima quest ini. Tidak ada properti save baru:
   quest -> S.st.q, progres ruangan/fragmen -> S.st.flags (fs_*), elemen -> J.Pre.grant('fire') (Stats.pre.own).
   Lokasi: Ancient Flame Sanctuary di Pulau Vulkanik, area datar BEBAS (diukur: >=30 m dari lava, jauh dari desa/kamp). Penempatan = USULAN (K-13).
   Nilai reward = dokumen Fase 1 (K-14 usulan). Alat ujian = Ember Vessel (K-16 usulan). Tidak mengubah story.js/story_data.js/akun/Firebase. */
(function bootFire(n) {
  'use strict';
  const J = window.JKM, T = window.THREE, S = J && J.Story;
  if (!(S && S.addQuest && S.K && S.sitePos && S.sitePos('shrine_home') && S.BOSSES && S.defCut && J.Pre && J.Prog && J.Game && J.Game.register && J.Game.scene && S.C && S.C.UI && J.rpg)) { if ((n || 0) < 900) setTimeout(function () { bootFire((n || 0) + 1); }, 100); return; }
  if (J.Fire32) return;
  const C = S.C, G = J.Game, K = S.K, St = J.rpg.Stats, scene = G.scene, hyp = Math.hypot, TAU = Math.PI * 2;
  const F = J.Fire32 = { v: '2.13.0', log: [], panel: null, hold: false, hazard: { hits: 0, rescues: 0 } };
  const flags = function () { return S.st.flags; };
  const fl = function (k) { return !!flags()[k]; };
  const setf = function (k) { flags()[k] = true; };
  const toast = function (t, k) { try { C.UI.toast(t, k || 'good'); } catch (e) { } };
  const whisper = function (t) { try { S.bark('???', t, 4.2); } catch (e) { } };
  const VF = function () { return J.VFX; };

  /* ---------- lokasi (diukur di peta: area datar bebas lava/kolider) ---------- */
  const FS = {
    fs_gate: ['Gerbang Sanctuary', 352, 105], fs_furnace: ['Tungku Utama', 343, 106], fs_altar1: ['Altar Memori', 350, 97],
    fs_cor_a: ['Koridor Retakan', 358, 105], fs_cor_b: ['Ujung Koridor', 381, 105], fs_mural: ['Mural Retak', 383, 99],
    fs_altar3: ['Altar Terakhir', 389, 111], fs_door: ['Pintu Chamber', 390, 105], fs_chamber: ['Chamber of Restraint', 397, 105],
    fs_aula: ['Aula Perapian Utama', 385, 122], fs_aula_door: ['Pintu Aula', 386, 108], fs_n1: ['', 346, 112], fs_n2: ['', 370, 112], fs_n3: ['', 378, 98]
  };
  const sp0 = S.sitePos;
  const mine = {};
  Object.keys(FS).forEach(function (id) { const s = FS[id]; mine[id] = { id: id, name: s[0], x: s[1], z: s[2], y: 0, realm: null }; });
  S.sitePos = function (id) { const m = mine[id]; if (m) { m.y = G.heightAt(m.x, m.z); return m; } return sp0.call(this, id); };
  const STRIPS = [364, 370, 376], PHASE = [0, 5.3, 10.7], CYC = 16, ON = 8;

  /* ---------- helper dekor ---------- */
  const stone = new T.MeshLambertMaterial({ color: 0x4a3c36 }), dark = new T.MeshLambertMaterial({ color: 0x2c2420 });
  const emb = function (c, o) { return new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o == null ? 0.95 : o }); };
  const root = new T.Group(); root.name = 'fire32'; scene.add(root);
  const add = function (geo, mat, x, y, z, parent) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); (parent || root).add(m); return m; };
  const cols = [];
  const col = function (x, z, r) { const c = { x: x, z: z, r: r }; G.colliders.push(c); cols.push(c); return c; };
  const gy = function (x, z) { return G.heightAt(x, z); };
  const dec = { strips: [], door: null, doorCols: [], embers: [], furn: [], murals: [], flames: [] };
  function pillar(x, z, h, r) { const y = gy(x, z); add(new T.CylinderGeometry(r, r * 1.12, h, 8), stone, x, y + h / 2, z); add(new T.CylinderGeometry(r * 1.3, r * 1.3, 0.35, 8), dark, x, y + h + 0.15, z); }
  function brazier(x, z, c) { const y = gy(x, z); add(new T.CylinderGeometry(0.5, 0.35, 1.0, 8), dark, x, y + 0.5, z); const f = add(new T.ConeGeometry(0.42, 0.9, 7), emb(c || 0xff7a1a, 0.9), x, y + 1.4, z); if (J.Flame) J.Flame.apply(f, { tint: c }); dec.flames.push(f); }
  function altar(x, z, lit) { const y = gy(x, z); add(new T.BoxGeometry(1.8, 0.9, 1.1), stone, x, y + 0.45, z); const g = add(new T.SphereGeometry(0.28, 10, 8), emb(lit ? 0xffb347 : 0x6a3a1a, 0.9), x, y + 1.25, z); return g; }
  function build() {
    const O = S.sitePos('fs_gate');
    /* Beranda: gerbang runtuh + dua tiang + tungku besar */
    pillar(352, 100.5, 5.5, 0.8); col(352, 100.5, 1.0); pillar(352, 109.5, 4.2, 0.8); col(352, 109.5, 1.0);
    add(new T.BoxGeometry(1.4, 0.8, 11), stone, 352, gy(352, 105) + 5.9, 105).rotation.z = 0.08;
    const fy = gy(343, 106); add(new T.CylinderGeometry(2.4, 2.9, 2.6, 10), stone, 343, fy + 1.3, 106); col(343, 106, 2.9);
    dec.furn.push(add(new T.CylinderGeometry(1.5, 1.5, 0.3, 10), emb(0x5a2a1a, 0.9), 343, fy + 2.75, 106));
    add(new T.BoxGeometry(2.4, 5, 2.4), stone, 343, fy + 2.5, 112).rotation.y = 0.3;
    dec.altar1 = altar(350, 97, fl('fs_mf1')); brazier(347, 101, 0xff9a3a); brazier(347, 109, 0xff9a3a);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = 343 + Math.cos(a) * 9, z = 105 + Math.sin(a) * 9; if (x > 350) continue; pillar(x, z, 2.2 + (i % 3), 0.55); col(x, z, 0.7); }
    /* Koridor Retakan: dinding + 3 aliran magma */
    for (let x = 358; x <= 386; x += 4) { [98.5, 111.5].forEach(function (z) { const y = gy(x, z); add(new T.BoxGeometry(3.6, 2.6 + ((x * 7) % 3), 1.2), stone, x, y + 1.4, z); col(x, z, 1.9); }); }
    STRIPS.forEach(function (sx, i) {
      const y = gy(sx, 105); const m = add(new T.PlaneGeometry(3.2, 9), emb(0xff4a0a, 0.95), sx, y + 0.12, 105); m.rotation.x = -Math.PI / 2; dec.strips.push(m);
      add(new T.PlaneGeometry(3.6, 9.4), new T.MeshBasicMaterial({ color: 0x1a0c08 }), sx, y + 0.07, 105).rotation.x = -Math.PI / 2;
    });
    const my = gy(383, 97.2); dec.mural = add(new T.BoxGeometry(0.4, 3.4, 4.2), emb(0x7a4a2a, 0.95), 383, my + 1.9, 97.2); dec.mural.rotation.y = Math.PI / 2;
    /* Gerbang Chamber + altar ke-3 + Chamber */
    pillar(390, 99.5, 5, 0.9); pillar(390, 110.5, 5, 0.9); col(390, 99.5, 1.1); col(390, 110.5, 1.1);
    dec.door = new T.Group(); dec.door.position.set(390, gy(390, 105), 105); root.add(dec.door);
    add(new T.BoxGeometry(1.2, 4.6, 9.6), new T.MeshLambertMaterial({ color: 0x5a2a1a }), 0, 2.3, 0, dec.door); add(new T.BoxGeometry(0.3, 3.2, 6.4), emb(0xff6a1a, 0.6), -0.7, 2.3, 0, dec.door);
    if (!fl('fs_door')) { dec.doorCols.push(col(390, 102.2, 2.8), col(390, 107.8, 2.8)); } else dec.door.visible = false;
    dec.altar3 = altar(389, 111, fl('fs_mf3'));
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = 397 + Math.cos(a) * 7, z = 105 + Math.sin(a) * 7; if (x < 392) continue; pillar(x, z, 3.4, 0.7); col(x, z, 0.85); }
    const cy = gy(397, 105); add(new T.CylinderGeometry(2.6, 3, 0.5, 12), stone, 397, cy + 0.25, 105); dec.ember = add(new T.SphereGeometry(0.55, 10, 8), emb(0xffa23a, 0.95), 397, cy + 1.2, 105); brazier(393, 100, 0xffb347); brazier(393, 110, 0xffb347);
    /* Aula Perapian Utama (arena Ignar) */
    const ay = gy(385, 122); const ring = add(new T.RingGeometry(10.5, 11.6, 40), dark, 385, ay + 0.1, 122); ring.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; brazier(385 + Math.cos(a) * 11.2, 122 + Math.sin(a) * 11.2, 0xff6a1a); }
    const rune = add(new T.CircleGeometry(4, 24), emb(0x8a3a12, 0.5), 385, ay + 0.08, 122); rune.rotation.x = -Math.PI / 2;
    F.built = true;
  }
  const shown = function (v) { root.visible = v; };

  /* ---------- aliran magma berwaktu + checkpoint ---------- */
  let clock = 0, hurtCd = 0;
  const stripOn = function (i) { if (fl('fs_mf2')) return false; return ((clock + PHASE[i]) % CYC) < ON; };
  F.stripOn = stripOn;
  function hazard(dt) {
    clock += dt; hurtCd -= dt;
    dec.strips.forEach(function (m, i) { const on = stripOn(i); m.material.color.setHex(on ? 0xff4a0a : 0x3a1a10); m.material.opacity = on ? 0.9 + 0.1 * Math.sin(clock * 6 + i) : 0.85; });
    const P = C.Player.pos; if (P.x < 355 || P.x > 387 || Math.abs(P.z - 105) > 5.5 || St.dead || S.busy()) return;
    if (hurtCd > 0) return;
    for (let i = 0; i < 3; i++) if (stripOn(i) && Math.abs(P.x - STRIPS[i]) < 1.7 && P.y < gy(P.x, P.z) + 1.4) {
      hurtCd = 0.8; F.hazard.hits++; St.hurt(Math.round(St.maxHp * 0.07)); try { VF().burst(P.x, P.y + 0.5, P.z, { n: 14, speed: 5, life: 0.6, s0: 0.6, s1: 0.05, c0: 0xff7a1a, c1: 0xffffff }); } catch (e) { }
      toast('Aliran magma! Tunggu sampai surut.', 'warn');
      if (St.hp < St.maxHp * 0.3) { F.hazard.rescues++; const a = S.sitePos('fs_cor_a'); St.hp = Math.max(St.hp, Math.round(St.maxHp * 0.6)); P.set(a.x, gy(a.x, a.z) + 0.5, a.z); toast('Segel api lama membawamu kembali ke awal koridor. (Fragmen tetap tersimpan)', 'good'); whisper('Sabar. Api pun ada pasang dan surutnya.'); }
      return;
    }
  }

  /* ---------- efek / sinematik ---------- */
  const spiral = function (color, up, r, n) { const P = C.Player.pos, v = VF(); if (!v) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU; v.emit({ x: P.x + Math.cos(a) * r, y: P.y + 0.2, z: P.z + Math.sin(a) * r, vx: -Math.sin(a) * 2, vy: up * 3, vz: Math.cos(a) * 2, life: 1.2, s0: 0.5, s1: 0.05, c0: color, c1: 0xffffff }); } };
  const pill = function (color) { const P = C.Player.pos, v = VF(); if (!v) return; v.burst(P.x, P.y + 0.5, P.z, { n: 50, speed: 9, life: 1.2, s0: 1.2, s1: 0.05, c0: color, c1: 0xffffff }); v.ringWave(P.x, P.z, 1, 14, color, 1.2); };
  const L = function (w, t) { return [w, t]; };
  const orb = function (a0, a1, r, h) { return { orb: { a0: a0, a1: a1, r: r, h: h, lh: 1.5 } }; };
  S.defCut('fire_whisper', { mood: 'calm', aura: true, shots: [
    { d: 4, o: 'p', cam: orb(0, 1.6, 5, 1.8), sub: L('???', 'Hangat itu... ikuti. Ada yang masih menyala di timur.'), each: function () { spiral(0xff9a3a, 1, 1.5, 2); } },
    { d: 4, o: 'p', cam: orb(1.6, 3.2, 5, 2), sub: L('???', 'Jangan takut pada panas. Takutlah pada api yang tak punya penjaga.') },
    { d: 4, o: 'p', cam: orb(3.2, 4.4, 4, 1.6), sub: L('???', 'Pulau yang membara menunggumu. Tumbuhlah lebih kuat, lalu datanglah.'), each: function () { spiral(0xff7a1a, 1.4, 1.2, 3); } }
  ], fin: function () { S.st.cuts.fire_whisper = true; } });
  const vision = function (id, title, lines, color) {
    S.defCut(id, { mood: 'calm', aura: true, shots: lines.map(function (t, i) { return { d: 5, o: 'p', cam: orb(i * 1.5, i * 1.5 + 1.6, 5, 2.2), sub: L(i === 0 ? title : '', t), each: function () { spiral(color, 1.2, 1.6, 2); } }; }), fin: function () { S.st.cuts[id] = true; } });
  };
  vision('fire_mf1', 'F-MF1 · SANG PELINDUNG', ['Seorang penjaga berjubah merah menyalakan perapian besar, anak-anak desa menghangatkan diri di sekitarnya.', '"Api pertama bukan untuk dibawa berperang. Ia dijaga agar tak seorang pun kedinginan."'], 0xffb347);
  vision('fire_mf2', 'F-MF2 · KEHANCURAN DAN PENDERITAAN', ['Langit retak, tanah terbelah. Penjaga itu berlutut di tengah api yang tak lagi menurut.', '"Aku sudah menahan semuanya. Tapi yang kupegang justru yang menghancurkanku."'], 0xff5a2a);
  vision('fire_mf3', 'F-MF3 · API TERAKHIR', ['Sang penjaga mempertahankan satu nyala kecil di telapak tangannya, sendirian di ruang kosong.', '"Kalau semuanya padam, setidaknya satu ini akan tetap kujaga."'], 0xffd27a);
  const IG = function (f) { return function () { try { const I = J.Ignar; if (I) f(I); } catch (e) { } }; };
  const sc = function (a, b, la, lb) { return { a: a, b: b, la: la, lb: lb }; };
  S.defCut('fire_ignar_meet', { mood: 'tense', shots: [
    { d: 5, o: 'sp:fs_aula', cam: sc([0, 2.2, -13], [0, 3.4, -10], [0, 2.6, 0], [0, 3.2, 0]), sub: L('IGNAR', 'Pergilah. Kau tidak memahami apa yang sedang kau cari.'), sfx: 'rumble', shake: 0.12, on: IG(function (I) { I.showPuppet('idle', S.sitePos('fs_aula').x, S.sitePos('fs_aula').z); }), each: function () { spiral(0xff5a1a, 1.4, 2, 3); } },
    { d: 5, o: 'sp:fs_aula', cam: sc([5, 2.4, -9], [-4, 3, -8], [0, 3, 0], [0, 3.4, 0]), sub: L('IGNAR', 'Aku pernah menjaga api ini dengan seluruh kekuatanku.') },
    { d: 5, o: 'sp:fs_aula', cam: sc([-2, 1.6, -8], [1, 2.6, -6.5], [0, 3.4, 0], [0, 4.2, 0]), sub: L('IGNAR', 'Dan pada akhirnya... api yang sama mengambil segalanya dariku.'), flash: '#ff7a1a', sfx: 'roar', on: IG(function (I) { I.setPose('roar'); }) }
  ], fin: function () { try { if (J.Ignar) J.Ignar.hidePuppet(); } catch (e) { } S.st.cuts.fire_ignar_meet = true; } });
  S.defCut('fire_awaken', { mood: 'light', aura: true, shots: [
    { d: 5, o: 'sp:fs_aula', cam: sc([0, 2.4, -12], [2, 3, -9], [0, 2.4, 0], [0, 3, 0]), sub: L('IGNAR', 'Kau berbeda... Kau tidak datang untuk menguasai api.'), on: IG(function (I) { const q = S.sitePos('fs_aula'); I.showPuppet('calm', q.x, q.z); }) },
    { d: 5, o: 'sp:fs_aula', cam: sc([4, 2, -8], [-3, 2.6, -7], [0, 2.6, 0], [0, 3, 0]), sub: L('IGNAR', 'Kau datang untuk memahami apa yang membuatnya tetap menyala.'), each: function () { spiral(0xff9a3a, 1.2, 1.6, 4); } },
    { d: 4, o: 'sp:fs_aula', cam: sc([0, 6, -14], [0, 3, -8], [0, 2.5, 0], [0, 3, 0]), sub: L('', ''), sfx: 'charge,boom', on: function () { pill(0xff7a1a); S.chime && S.chime(294); if (!S.st.flags.fire_given) { setf('fire_given'); J.Pre.grant('fire'); } }, each: function () { spiral(0xff7a1a, 3, 1.0, 5); } },
    { d: 4, o: 'sp:fs_aula', cam: sc([1.5, 3.4, -6], [0, 3.6, -5], [0, 3.6, 0], [0, 3.8, 0]), sub: L('IGNAR', 'Simbol itu... Tidak mungkin...'), each: function () { spiral(0xffe08a, 1.5, 1.2, 3); } },
    { d: 5, o: 'sp:fs_aula', cam: sc([-5, 2.2, -9], [4, 2.8, -9], [0, 3, 0], [0, 3.2, 0]), sub: L('IGNAR', 'Api yang paling kuat bukanlah api yang mampu membakar segalanya. Melainkan api yang tetap menyala tanpa kehilangan kendali.') },
    { d: 4, o: 'sp:fs_aula', cam: sc([0, 3, -10], [0, 3.4, -8], [0, 3, 0], [0, 3.4, 0]), sub: L('SISTEM', 'Elemen API telah bangkit! Pilih lewat bar elemen.'), each: function () { spiral(0xff7a1a, 2, 0.9, 2); } }
  ], fin: function () { try { if (J.Ignar) J.Ignar.hidePuppet(); } catch (e) { } if (!S.st.flags.fire_given) { setf('fire_given'); J.Pre.grant('fire'); } S.st.cuts.fire_awaken = true; S.st.flags.guardian_fire_done = true; } });

  /* ---------- boss Ignar (memakai kerangka S.BOSSES yang ada) ---------- */
  S.BOSSES.ignar = { name: 'IGNAR', title: 'GUARDIAN · THE FALLEN FLAME', base: 'golem', hp: 1700, dmg: 24, scale: 1.9, tint: 0xff6a1a, range: 4.8, kit: [['slam', 'shot'], ['slam', 'rain', 'nova'], ['nova', 'rain', 'beam']], phases: [0.6, 0.3], bar: 0xff7a2a, exp: 0, gold: [0, 0] };
  const IL = { spawn: 'Buktikan bahwa kau bukan salah satu dari mereka yang datang untuk mengambil.', p2: 'Rasakan! Inilah yang terjadi ketika api tak lagi mendengar!', p3: 'Hentikan... jangan biarkan aku membakar semuanya lagi...' };
  const bl0 = S.bossLine; S.bossLine = function (id, evt) { if (id === 'ignar') { if (IL[evt]) S.bark('IGNAR', IL[evt], 3.8); return; } return bl0 && bl0.apply(this, arguments); };
  const bp0 = S.bossPhase; S.bossPhase = function (m, ph) { const r = bp0 && bp0.apply(this, arguments); if (m && m.bossId === 'ignar') S.bark('IGNAR', ph === 2 ? IL.p2 : IL.p3, 3.8); return r; };

  /* ---------- panel Chamber of Restraint (Ember Vessel) ---------- */
  function css() {
    if (document.getElementById('fr32css')) return; const s = document.createElement('style'); s.id = 'fr32css';
    s.textContent = '#fr32{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;width:min(94vw,500px);max-height:94vh;overflow:auto;background:linear-gradient(#2a1612f2,#170c0af2);border:2px solid #c9783a;border-radius:14px;padding:12px 14px;color:#ffe9d0;font-family:system-ui,sans-serif;box-shadow:0 8px 40px #000a}'
      + '#fr32 h3{margin:0;font:900 15px system-ui;letter-spacing:.1em;color:#ffb347}#fr32 .s{font-size:12px;opacity:.85;margin:3px 0 8px;line-height:1.35;min-height:30px}'
      + '#fr32 .bar{position:relative;height:16px;background:#0008;border:1px solid #8a5a3a;border-radius:8px;overflow:hidden;margin:4px 0}#fr32 .bar>i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4ae0a0,#ffb52e,#ff4a1a)}'
      + '#fr32 .bar.in>i{background:linear-gradient(90deg,#ff8a3a,#ff3a1a)}#fr32 .band{position:absolute;top:0;bottom:0;left:60%;width:20%;border-left:2px solid #6dffb0;border-right:2px solid #6dffb0;background:#3aff8a22}'
      + '#fr32 .lb{font:700 11px system-ui;opacity:.8;display:flex;justify-content:space-between}#fr32 .row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0}'
      + '#fr32 button{font:800 12px system-ui;color:#fff;background:#5a2a18;border:1px solid #e0a05a;border-radius:9px;padding:8px 12px;touch-action:manipulation}#fr32 button.sel{background:#a8501c;border-color:#ffd27a}#fr32 button.lit{background:#2a6a3a;border-color:#6dffb0}'
      + '#fr32 .hold{width:100%;padding:16px 0;font-size:15px;background:linear-gradient(#c25a1a,#7a2a0a);user-select:none;-webkit-user-select:none}#fr32 .hold.on{filter:brightness(1.4)}'
      + '#fr32 .msg{min-height:18px;text-align:center;font:700 12px system-ui;color:#ffd27a;margin-top:4px}';
    document.head.appendChild(s);
  }
  function closePanel() { const p = F.panel; if (!p) return; F.panel = null; F.hold = false; clearInterval(p.iv); if (p.el.parentNode) p.el.parentNode.removeChild(p.el); window.removeEventListener('keydown', p.kd); window.removeEventListener('keyup', p.ku); if (C.UI.modal === 'fire32') C.UI.setModal(null); }
  F.closePanel = closePanel;
  function openChamber(onAllDone) {
    css(); closePanel();
    const el = document.createElement('div'); el.id = 'fr32';
    el.innerHTML = '<h3></h3><div class="s"></div><div class="lb"><span>PANAS (Ember Vessel)</span><span class="hv"></span></div><div class="bar" id="fr32h"><div class="band"></div><i></i></div><div class="lb"><span>KETIDAKSTABILAN</span><span class="iv"></span></div><div class="bar in" id="fr32i"><i></i></div><div class="room"></div><button class="hold">TAHAN: ALIRKAN PANAS</button><div class="msg"></div><div class="row"><button data-a="hint">PETUNJUK</button><button data-a="close">TUTUP</button></div>';
    document.body.appendChild(el); C.UI.setModal('fire32');
    const q = function (s) { return el.querySelector(s); }, hB = q('#fr32h i'), iB = q('#fr32i i'), room = q('.room'), msg = q('.msg'), hold = q('.hold');
    const p = F.panel = { el: el, room: 0, heat: 0, inst: 0, t: 0, ps: {} };
    const rooms = ['fs_r1', 'fs_r2', 'fs_r3'];
    p.room = fl('fs_r1') ? (fl('fs_r2') ? (fl('fs_r3') ? 3 : 2) : 1) : 0;
    const HINTS = ['Kendali bukan menahan semuanya. Kendali adalah tahu kapan harus berhenti.', 'Jaga meter panas di dalam garis hijau (60-80). Lepaskan tombol agar panas turun.', 'Panas merah menambah Ketidakstabilan. Jika penuh, ruangan diulang (ruang lain tetap selesai).'];
    let hintN = 0, st = null;
    el.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    const setHold = function (b) { F.hold = !!b; hold.classList.toggle('on', !!b); };
    hold.addEventListener('pointerdown', function () { setHold(true); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { hold.addEventListener(ev, function () { setHold(false); }); });
    p.kd = function (e) { if (e.code === 'Space') { setHold(true); e.preventDefault(); } if (e.code === 'Escape') closePanel(); }; p.ku = function (e) { if (e.code === 'Space') setHold(false); };
    window.addEventListener('keydown', p.kd); window.addEventListener('keyup', p.ku);
    el.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('button[data-a]'); if (!b) return; const a = b.getAttribute('data-a'); if (a === 'close') closePanel(); if (a === 'hint') { msg.textContent = '💡 ' + HINTS[Math.min(hintN, 2)]; hintN++; } });
    function setup() {
      p.heat = 0; p.inst = 0; room.innerHTML = ''; const r = p.room;
      if (r >= 3) { done(); return; }
      q('h3').textContent = 'RUANG ' + (r + 1) + ': ' + ['TUNGKU KECIL', 'MURAL HIDUP', 'NYALA TERAKHIR'][r];
      q('.s').textContent = ['Nyalakan 3 tungku. Pilih satu tungku, lalu tahan panas di zona hijau selama 2 detik. Terlalu panas membuat tungku meledak kecil.', 'Putar tuas untuk mengarahkan saluran ke sebuah sumbu, lalu alirkan panas hijau 1,5 detik. Panas merah merusak mural. Nyalakan keempat sumbu.', 'Jaga nyala kecil tetap hidup saat hembusan panas datang sambil berjalan ke altar. Tidak ada serangan monster.'][r];
      st = { tgt: 0, prog: [0, 0, 0], lit: [false, false, false], lev: [0, 0, 0], wick: [0, 0, 0, 0], wlit: [false, false, false, false], flame: 50, walk: 0, gust: 0, gustIn: 3.5, cool: 0 };
      p.ps = st;
      if (r === 0) { for (let i = 0; i < 3; i++) { const b = document.createElement('button'); b.textContent = 'TUNGKU ' + (i + 1); b.dataset.f = i; b.addEventListener('click', function () { st.tgt = i; render(); }); room.appendChild(b); } }
      if (r === 1) { ['A', 'B', 'C'].forEach(function (n2, i) { const b = document.createElement('button'); b.dataset.l = i; b.addEventListener('click', function () { st.lev[i] ^= 1; render(); }); room.appendChild(b); }); const w = document.createElement('div'); w.className = 'row wk'; for (let i = 0; i < 4; i++) { const b = document.createElement('button'); b.disabled = true; b.textContent = 'SUMBU ' + (i + 1); w.appendChild(b); } room.appendChild(w); }
      if (r === 2) { room.innerHTML = '<div class="lb"><span>NYALA</span><span class="fv"></span></div><div class="bar" id="fr32f"><div class="band" style="left:20%;width:70%"></div><i></i></div><div class="lb"><span>JARAK KE ALTAR</span><span class="wv"></span></div><div class="bar" id="fr32w"><i></i></div><div class="gs msg"></div>'; }
      render();
    }
    const route = function () { const a = st.lev[0], b = st.lev[1 + a]; return a * 2 + b; };
    function render() {
      const r = p.room; if (r === 0) room.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('sel', st.tgt === i); b.classList.toggle('lit', st.lit[i]); b.textContent = 'TUNGKU ' + (i + 1) + (st.lit[i] ? ' ✔' : ' ' + Math.floor(st.prog[i] / 2 * 100) + '%'); });
      if (r === 1) { room.querySelectorAll('button[data-l]').forEach(function (b, i) { b.textContent = 'TUAS ' + 'ABC'[i] + ': ' + (st.lev[i] ? 'KANAN' : 'KIRI'); }); const t = route(); room.querySelectorAll('.wk button').forEach(function (b, i) { b.classList.toggle('sel', t === i); b.classList.toggle('lit', st.wlit[i]); b.textContent = 'SUMBU ' + (i + 1) + (st.wlit[i] ? ' ✔' : ' ' + Math.floor(st.wick[i] / 1.5 * 100) + '%'); }); }
    }
    function fail(why) { p.inst = 0; p.heat = 0; msg.textContent = why + ' Ruang diulang.'; F.log.push('fail:' + p.room); const r = p.room; p.room = r; setup(); msg.textContent = why + ' Ruang diulang.'; }
    function win() { const r = p.room; setf(rooms[r]); try { S.save(); } catch (e) { } toast('Ruang ' + (r + 1) + ' selesai.', 'good'); p.room++; F.log.push('room:' + r); if (p.room >= 3) done(); else setup(); }
    function done() { closePanel(); whisper('Api itu tetap menyala... tanpa membakar. Pintu menuju Ignar terbuka.'); try { onAllDone(); } catch (e) { console.warn(e); } }
    function tick(dt) {
      if (St.dead || C.Cine && C.Cine.on) { closePanel(); return; }
      const r = p.room; if (r >= 3) return;
      p.heat = Math.max(0, Math.min(100, p.heat + (F.hold ? 38 : -25) * dt)); const inBand = p.heat >= 60 && p.heat <= 80, red = p.heat > 80;
      if (red) p.inst += (p.heat - 80) * 0.9 * dt; else p.inst = Math.max(0, p.inst - 1.5 * dt);
      if (r === 0) { const t = st.tgt; if (!st.lit[t]) { if (inBand) { st.prog[t] += dt; if (st.prog[t] >= 2) { st.lit[t] = true; if (st.lit.every(Boolean)) { render(); win(); return; } } } else if (p.heat > 95) { p.inst += 25; st.prog[t] = 0; p.heat = 40; msg.textContent = 'Tungku meledak kecil!'; } else st.prog[t] = Math.max(0, st.prog[t] - dt * 0.5); } }
      if (r === 1) { const t = route(); if (!st.wlit[t]) { if (inBand) { st.wick[t] += dt; if (st.wick[t] >= 1.5) { st.wlit[t] = true; if (st.wlit.every(Boolean)) { render(); win(); return; } } } else if (red && F.hold) { st.cool -= dt; if (st.cool <= 0) { p.inst += 15; st.cool = 1.5; msg.textContent = 'Mural retak terkena panas merah!'; } } } }
      if (r === 2) {
        st.gustIn -= dt; if (st.gustIn <= 0 && st.gust <= 0) { st.gust = 1.5; st.gustIn = 4.5 + Math.random() * 2; msg.textContent = ''; } if (st.gust > 0) { st.gust -= dt; st.flame -= 22 * dt; room.querySelector('.gs').textContent = 'HEMBUSAN PANAS! Tahan tombol agar nyala bertahan.'; } else room.querySelector('.gs').textContent = st.gustIn < 1 ? 'Hembusan datang...' : '';
        st.flame += (F.hold ? 30 : 0) * dt - 8 * dt; if (st.flame > 90) p.inst += 12 * dt; st.flame = Math.min(100, st.flame);
        if (st.flame <= 0) { st.flame = 30; p.inst += 50; msg.textContent = 'Nyala hampir padam!'; }
        if (st.flame >= 20 && st.flame <= 90) st.walk += 5 * dt; if (st.walk >= 100) { win(); return; }
        const fb = room.querySelector('#fr32f i'), wb = room.querySelector('#fr32w i'); fb.style.width = st.flame + '%'; wb.style.width = st.walk + '%'; room.querySelector('.fv').textContent = Math.round(st.flame); room.querySelector('.wv').textContent = Math.round(st.walk) + '%';
      }
      if (p.inst >= 100) { fail('Ketidakstabilan penuh!'); return; }
      hB.style.width = p.heat + '%'; iB.style.width = Math.min(100, p.inst) + '%'; q('.hv').textContent = Math.round(p.heat); q('.iv').textContent = Math.round(p.inst);
      if (r < 2) render();
    }
    let last = performance.now(); p.iv = setInterval(function () { const n2 = performance.now(), dt = Math.min(0.1, (n2 - last) / 1000); last = n2; if (F.panel === p) tick(dt); }, 50);
    p.fx = { setHold: setHold, st: function () { return st; }, room: function () { return p.room; }, heat: function () { return p.heat; }, inst: function () { return p.inst; }, select: function (i) { st.tgt = i; render(); }, lever: function (i, v) { st.lev[i] = v; render(); } };
    setup(); return p;
  }
  F.openChamber = openChamber;

  /* ---------- jenis objektif baru: ujian Chamber ---------- */
  K.fchamber = {
    enter: function (q, o, r) {
      const p = S.sitePos('fs_chamber'); r.id = q.id + ':' + q.i;
      S.addInter({ id: r.id, x: p.x, z: p.z, realm: null, r: 5, label: 'MASUKI UJIAN', fn: function () { openChamber(function () { S.addProg(q, 1); }); } });
    },
    exit: function (q, o, r) { S.removeInter(r.id); closePanel(); }
  };

  /* ---------- quest (alur dokumen JKM_MAIN_QUEST_FLOW.md, FIRE-00..07) ---------- */
  const isNewFire = function () { return !!St.pre && !(St.pre.own && St.pre.own.fire) && !(S.st.el && S.st.el.fire); };
  const mk = S.addQuest;
  const act = function (at, text, o) { return Object.assign({ k: 'activate', at: at, text: text, color: 0xff9a3a }, o); };
  mk({ id: 'fire_pro2', ch: 0, type: 'main', auto: true, name: 'Bisikan Pertama', giver: null, lvl: 1, loc: 'Pulau Awal', desc: 'Sebuah suara tanpa wajah memanggilmu. Dengarkan.', cond: function () { return isNewFire() && !!S.st.prologue; },
    obj: [{ k: 'cut', id: 'fire_whisper', text: 'Dengarkan bisikan' }], reward: { exp: 50 }, onDone: function () { toast(St.level >= 10 ? 'Bisikan menunjuk ke Pulau Vulkanik di timur.' : 'Bisikan menunjuk ke timur. Capai Lv 10 dulu.', 'good'); } });
  /* V2.17.0: Fire Awakening baru terbuka pada Lv 10. EXP utama dari misi yang sudah ada (hadiah dinaikkan untuk pemain baru di bawah Lv 10). */
  const PREP = { s_flowers: 320, s_ore: 350, s_herbs: 350, s_slime: 380 }, PREP_OLD = { talk: 150, slime: 250, fire: 350 };
  const rookie = function () { return !!St.pre && !(St.pre.own && St.pre.own.fire) && St.level < 10; };
  const gr = S.giveReward; S.giveReward = function (r, d) { if (d && PREP[d.id] && rookie()) r = Object.assign({}, r, { exp: PREP[d.id] }); return gr.call(this, r, d); };
  const Qs = J.rpg.Quests, qc = Qs.complete; Qs.complete = function (id) { const q = this.get(id); let keep = null; if (q && q.def && PREP_OLD[id] && rookie()) { keep = q.def.exp; q.def.exp = PREP_OLD[id]; } try { return qc.apply(this, arguments); } finally { if (keep != null) q.def.exp = keep; } };
  K.flevel = {
    tick: function (q, o) {
      if (St.level >= 10) return S.addProg(q, 1);
      const left = [['s_flowers', 'Mira'], ['s_ore', 'Gorm'], ['s_herbs', 'Elna'], ['s_slime', 'Dago']].filter(function (e) { return !S.isDone(e[0]); }).map(function (e) { return e[1]; });
      o.text = 'Capai Lv 10 (kini Lv ' + St.level + '). ' + (left.length ? 'Ambil misi ❗ dari ' + left.join(', ') + ' di desa Pulau Awal' : 'Lawan monster di sekitar desa');
    }
  };
  mk({ id: 'fire_prep', ch: 0, type: 'main', auto: true, name: 'Bekal Sebelum Kebangkitan', lvl: 1, loc: 'Pulau Awal', desc: 'Api belum mau menjawab. Kumpulkan pengalaman dengan membantu warga hingga Lv 10.', req: ['fire_pro2'], cond: function () { return isNewFire() && St.level < 10 && !S.st.q.fire_00; },
    obj: [{ k: 'flevel', text: 'Capai Lv 10' }], reward: {}, onDone: function () { toast('Lv 10 tercapai! Fire Awakening terbuka: ikuti penanda ke Pulau Vulkanik.', 'good'); } });
  mk({ id: 'fire_00', ch: 0, type: 'main', auto: true, name: 'Bara yang Memanggil', lvl: 10, loc: 'Pulau Vulkanik', desc: 'Rasa hangat menarikmu ke timur, ke Pulau Vulkanik.', req: ['fire_pro2'], cond: function () { return isNewFire() && St.level >= 10; },
    obj: [{ k: 'goto', at: 'fs_gate', r: 12, text: 'Ikuti penanda hangat sampai gerbang reruntuhan di Pulau Vulkanik' }], reward: { exp: 60, pass: 'volcano' }, onStart: function () { whisper('Hangat itu... ikuti. Ada yang masih menyala di timur.'); } });
  mk({ id: 'fire_01', ch: 0, type: 'main', auto: true, name: 'The Ancient Sanctuary', lvl: 10, loc: 'Beranda Perapian', desc: 'Tungku-tungku besar sudah dingin, namun masih hangat disentuh.', req: ['fire_00'], cond: isNewFire,
    obj: [act('fs_furnace', 'Periksa tungku utama', { label: 'PERIKSA TUNGKU', act: function () { setf('fs_furnace'); S.bark('SISTEM', 'Tempat ini pernah dijaga seseorang.', 4); toast('Jurnal: "Perapian yang Padam"', 'good'); } })], reward: { exp: 80 } });
  mk({ id: 'fire_02', ch: 0, type: 'main', auto: true, name: 'Embers of the Past', lvl: 10, loc: 'Beranda Perapian', desc: 'Cahaya jingga redup berpendar di balik tiang kiri gerbang.', req: ['fire_01'], cond: isNewFire,
    obj: [act('fs_altar1', 'Temukan dan sentuh altar memori di balik tiang kiri gerbang', { label: 'SENTUH ALTAR', act: function () { setf('fs_mf1'); if (dec.altar1) dec.altar1.material.color.setHex(0xffb347); S.cutscene('fire_mf1'); } })], reward: { exp: 100 } });
  mk({ id: 'fire_03', ch: 0, type: 'main', auto: true, name: 'The Fallen Memory', lvl: 10, loc: 'Koridor Retakan', desc: 'Aliran magma bergantian surut dan pasang tiap ±8 detik.', req: ['fire_02'], cond: isNewFire,
    obj: [{ k: 'goto', at: 'fs_cor_b', r: 4, text: 'Lewati aliran magma saat surut' }, act('fs_mural', 'Sentuh mural retak', { label: 'SENTUH MURAL', act: function () { setf('fs_mf2'); S.cutscene('fire_mf2'); toast('Aliran magma mendingin. Rute kembali terbuka.', 'good'); } })], reward: { exp: 120 } });
  mk({ id: 'fire_04', ch: 0, type: 'main', auto: true, name: 'The Last Flame', lvl: 10, loc: 'Gerbang Chamber of Restraint', desc: 'Altar terakhir hanya menyala setelah dua fragmen terkumpul.', req: ['fire_03'], cond: isNewFire,
    obj: [act('fs_altar3', 'Sentuh altar terakhir', { label: 'SENTUH ALTAR', act: function () { if (!fl('fs_mf1') || !fl('fs_mf2')) { toast('Altar belum menyala.', 'warn'); return; } setf('fs_mf3'); setf('fs_door'); if (dec.altar3) dec.altar3.material.color.setHex(0xffd27a); openDoor(); S.cutscene('fire_mf3'); } })], reward: { exp: 140 } });
  mk({ id: 'fire_05', ch: 0, type: 'trial', auto: true, name: 'Chamber of Restraint', lvl: 10, loc: 'Chamber of Restraint', desc: 'Ujian pengendalian api: menyalakan tanpa menghancurkan.', req: ['fire_04'], cond: isNewFire,
    obj: [{ k: 'fchamber', text: 'Selesaikan tiga ruang ujian di Chamber of Restraint (Ember Vessel)', n: 1 }], reward: { exp: 200 }, onStart: function () { whisper('Kendali bukan menahan semuanya. Kendali adalah tahu kapan harus berhenti.'); } });
  mk({ id: 'fire_06', ch: 0, type: 'main', auto: true, name: 'The Fallen Guardian', lvl: 10, loc: 'Aula Perapian Utama', desc: 'Ignar menolak mempercayaimu dan akan menguji kemampuanmu.', req: ['fire_05'], cond: isNewFire,
    obj: [{ k: 'goto', at: 'fs_aula', r: 8, text: 'Masuki Aula Perapian Utama' }, { k: 'cut', id: 'fire_ignar_meet', text: 'Berbicara dengan Ignar' }, { k: 'boss', boss: 'ignar', at: 'fs_aula', text: 'Hadapi Ignar', trigger: 60, leave: 120 }], reward: { exp: 500, gold: 150 } });
  mk({ id: 'fire_07', ch: 0, type: 'main', auto: true, name: 'The First Awakening', lvl: 10, loc: 'Aula Perapian Utama', desc: 'Ignar menyerahkan warisan Fire.', req: ['fire_06'], cond: isNewFire,
    obj: [{ k: 'cut', id: 'fire_awaken', text: 'Terima warisan Fire' }], reward: { exp: 300, gold: 100, title: 'Penjaga Bara' }, onDone: function () { toast('FIRE AWAKENED. Elemen pertama dari enam.', 'good'); } });
  mk({ id: 'fire_s01', ch: 0, type: 'side', auto: true, name: 'Jejak Bara (Opsional)', lvl: 10, loc: 'Beranda Perapian dan Koridor Retakan', desc: 'Peti-peti peninggalan penjaga bawahan Ignar menyimpan catatan harian.', req: ['fire_01'], cond: isNewFire,
    obj: [{ k: 'collect', pts: ['fs_n1', 'fs_n2', 'fs_n3'], text: 'Temukan 3 catatan penjaga', n: 3 }], reward: { exp: 90, gold: 60 } });

  function openDoor() { dec.doorCols.forEach(function (c) { const i = G.colliders.indexOf(c); if (i >= 0) G.colliders.splice(i, 1); }); dec.doorCols.length = 0; F.doorT = 0; F.doorOpening = true; try { C.Audio.sfx('rumble', 0.7); S.shake(0.15, 1.2); } catch (e) { } }


  /* ---------- Arsip Memori (data = flag fs_mf1..3 + fs_furnace; tidak ada state baru) ---------- */
  const ARC = [
    ['fs_furnace', 'Jurnal Tungku · Perapian yang Padam', 'Tempat ini pernah dijaga seseorang. Tungku-tungkunya padam bukan karena kehabisan kayu, melainkan karena penjaganya berhenti percaya api bisa dikendalikan.'],
    ['fs_mf1', 'F-MF1 · Sang Pelindung', 'Seorang penjaga berjubah merah menyalakan perapian besar, anak-anak desa menghangatkan diri di sekitarnya.\n"Api pertama bukan untuk dibawa berperang. Ia dijaga agar tak seorang pun kedinginan."'],
    ['fs_mf2', 'F-MF2 · Kehancuran dan Penderitaan', 'Langit retak, tanah terbelah. Penjaga itu berlutut di tengah api yang tak lagi menurut.\n"Aku sudah menahan semuanya. Tapi yang kupegang justru yang menghancurkanku."'],
    ['fs_mf3', 'F-MF3 · Api Terakhir', 'Sang penjaga mempertahankan satu nyala kecil di telapak tangannya, sendirian di ruang kosong.\n"Kalau semuanya padam, setidaknya satu ini akan tetap kujaga."']
  ];
  /* Bab 2+: elemen lain menambah entri lewat F.archive.extra; yang belum dimulai tidak ditampilkan */
  const arcAll = function () { const x = F.archive.extra, grp = function (k) { return k.slice(0, 3); }; return ARC.concat(x.filter(function (a) { return x.some(function (b) { return grp(b[0]) === grp(a[0]) && fl(b[0]); }); })); };
  F.archive = { extra: [], count: function () { return ARC.concat(F.archive.extra).filter(function (a) { return fl(a[0]); }).length; }, open: openArchive, close: closeArchive };
  function closeArchive() { const e = document.getElementById('ar32'); if (e) e.parentNode.removeChild(e); if (C.UI.modal === 'arsip32') C.UI.setModal(null); }
  function openArchive() {
    closeArchive();
    if (!document.getElementById('ar32css')) { const s = document.createElement('style'); s.id = 'ar32css'; s.textContent = '#ar32{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,420px);max-height:78vh;overflow:auto;z-index:60;background:linear-gradient(160deg,#2a1208f2,#120805f7);border:1px solid #e0a05a;border-radius:14px;padding:14px;color:#ffe9cf;font:13px/1.45 system-ui;box-shadow:0 0 30px #ff7a1a55}#ar32 h3{margin:0 0 2px;color:#ffd27a;font-size:16px}#ar32 .c{opacity:.7;font-size:11px;margin-bottom:8px}#ar32 .it{border:1px solid #ffffff22;border-radius:10px;padding:8px 10px;margin:6px 0;background:#ffffff0a;white-space:pre-line}#ar32 .it b{display:block;color:#ffb347;font-size:12px;margin-bottom:3px}#ar32 .it.no{opacity:.45}#ar32 button{width:100%;margin-top:8px;font:800 12px system-ui;color:#fff;background:#5a2a18;border:1px solid #e0a05a;border-radius:9px;padding:10px}'; document.head.appendChild(s); }
    const el = document.createElement('div'); el.id = 'ar32';
    el.innerHTML = '<h3>📜 Arsip Memori</h3><div class="c">Fragmen yang kau temukan: ' + F.archive.count() + ' / ' + arcAll().length + '</div>' + arcAll().map(function (a) { return fl(a[0]) ? '<div class="it"><b></b></div>' : '<div class="it no"><b>???</b>Belum ditemukan.</div>'; }).join('') + '<button>TUTUP</button>';
    const its = el.querySelectorAll('.it:not(.no)'); let n = 0; arcAll().forEach(function (a) { if (!fl(a[0])) return; const it = its[n++]; it.querySelector('b').textContent = a[1]; it.appendChild(document.createTextNode(a[2])); });
    el.querySelector('button').onclick = closeArchive;
    document.body.appendChild(el); C.UI.setModal('arsip32');
  }
  let arBtn = null;
  function arSync() {
    const has = arcAll().some(function (a) { return fl(a[0]); });
    if (has && !arBtn) { arBtn = document.createElement('button'); arBtn.id = 'ar32btn'; arBtn.type = 'button'; arBtn.textContent = '📜'; arBtn.setAttribute('aria-label', 'Arsip Memori'); arBtn.style.cssText = 'position:fixed;right:calc(env(safe-area-inset-right,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 196px);width:40px;height:40px;z-index:24;font-size:20px;border-radius:50%;border:1px solid #e0a05a;background:rgba(60,26,12,.85);color:#fff;touch-action:manipulation'; arBtn.onclick = function () { if (document.getElementById('ar32')) closeArchive(); else openArchive(); }; document.body.appendChild(arBtn); }
    if (arBtn) arBtn.style.display = has && !(S.busy && S.busy()) ? '' : 'none';
  }

  /* ---------- kalah dari Ignar: kembali ke pintu Aula, progres Chamber (fs_r*) tidak disentuh ---------- */
  const resp0 = St.respawn;
  F.deaths = 0;
  St.respawn = function () {
    const P = C.Player.pos, inAula = hyp(P.x - 385, P.z - 122) < 140 && S.isActive("fire_06");
    const r = resp0.apply(this, arguments);
    if (inAula) {
      try {
        const d = S.sitePos('fs_aula_door'); P.set(d.x, G.heightAt ? G.heightAt(d.x, d.z) : 0, d.z);
        if (S.hideBar) S.hideBar(); F.deaths++;
        toast('Kau terjatuh di hadapan Ignar... dan terbangun di depan Aula. Coba lagi.', 'warn');
      } catch (e) { console.warn('fire32 respawn', e); }
    }
    return r;
  };

  /* ---------- tick ---------- */
  let acc = 0;
  J.Game.register({ name: 'fire32', update: function (dt) {
    try {
      if (!F.built) { build(); }
      acc += dt; if (acc > 0.5) { acc = 0; arSync(); }
      const P = C.Player.pos, near = hyp(P.x - 370, P.z - 108) < 120; shown(near);
      if (!near) return;
      hazard(dt);
      dec.flames.forEach(function (f, i) { f.scale.y = 0.85 + 0.25 * Math.sin(clock * 7 + i * 1.7); });
      if (dec.ember) dec.ember.scale.setScalar(1 + 0.12 * Math.sin(clock * 4));
      if (F.doorOpening && dec.door) { F.doorT += dt; dec.door.position.y -= dt * 1.8; if (F.doorT > 2.6) { dec.door.visible = false; F.doorOpening = false; } }
    } catch (e) { if (!F.err) { F.err = 1; console.warn('fire32', e); } }
  } });
  console.log('[fire32] V2.14.0 aktif (arsip + respawn pintu)');
})();
