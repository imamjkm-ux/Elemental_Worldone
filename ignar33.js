/* ignar33.js - V2.14.0: BOSS IGNAR (model 3D prosedural + 8 serangan + Fase 3 "Flame of Restraint").
   Memakai kerangka boss yang ada (S.BOSSES / S.ATT / S.think / S.animate / S.bossPhase); TIDAK mengganti sistem boss.
   - Model: dibangun dari primitif THREE (tanpa aset eksternal; tidak ada model glTF di proyek ini). ~150 mesh, material Lambert/Basic, tanpa lampu dinamis.
   - Serangan Fase 1: magma_slam, infernal_sweep, flame_roar, eruption_mark. Fase 2: molten_meteor, inferno_charge, core_explosion, flame_pillars.
     Fase 3: pulsa amarah (ig_restraint) + Ledakan Amarah (ig_burst) + 4 Perapian Ketenangan. Fase 3 TIDAK bisa diselesaikan dengan damage.
   - Tidak ada properti save baru. */
(function bootIgnar(n) {
  'use strict';
  const J = window.JKM, T = window.THREE, S = J && J.Story;
  if (!(S && S.ATT && S.BOSSES && S.BOSSES.ignar && S.think && S.animate && S.spawnBoss && J.Fire32 && J.Game && J.Game.register && J.Game.scene && S.C && S.C.Monsters && S.C.Stats && J.VFX)) { if ((n || 0) < 900) setTimeout(function () { bootIgnar((n || 0) + 1); }, 100); return; }
  if (J.Ignar) return;
  const C = S.C, G = J.Game, M = C.Monsters, St = C.Stats, ATT = S.ATT, hyp = Math.hypot, TAU = Math.PI * 2, scene = G.scene;
  const VF = function () { return J.VFX; };
  const Ig = J.Ignar = { v: '2.14.1', fx: [], log: [], stats: { casts: {}, hits: 0, rageHits: 0 }, p3: null };
  const rnd = function (a, b) { return a + Math.random() * (b - a); };
  const CEN = function () { const p = S.sitePos('fs_aula'); return { x: p.x, z: p.z }; };
  const toast = function (t, k) { try { C.UI.toast(t, k || 'good'); } catch (e) { } };

  /* =============== MODEL 3D (prosedural) =============== */
  const geos = {};
  const gg = function (k) {
    if (geos[k]) return geos[k];
    const f = { box: function () { return new T.BoxGeometry(1, 1, 1); }, cyl: function () { return new T.CylinderGeometry(1, 1, 1, 8); }, cone: function () { return new T.ConeGeometry(1, 1, 6); }, dodeca: function () { return new T.DodecahedronGeometry(1, 0); }, icosa: function () { return new T.IcosahedronGeometry(1, 0); }, octa: function () { return new T.OctahedronGeometry(1, 0); }, sph: function () { return new T.SphereGeometry(1, 10, 8); }, torus: function () { return new T.TorusGeometry(1, 0.12, 6, 16); } };
    return (geos[k] = f[k]());
  };
  const mk = function (k, mat, sx, sy, sz, x, y, z, parent, rx, ry, rz) { const o = new T.Mesh(gg(k), mat); o.scale.set(sx, sy, sz); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); if (parent) parent.add(o); return o; };
  function buildIgnar() {
    const g = new T.Group(), mats = [], parts = { cracks: [], crackMats: [], eyes: [], embers: [] };
    const L = function (c, e) { const m = new T.MeshLambertMaterial({ color: c, emissive: e || 0, flatShading: true }); m.userData.be = e || 0; mats.push(m); return m; };
    const OB = L(0x08070a, 0x0a0204), OB2 = L(0x130f12, 0x100403), RK = L(0x1d1613, 0x120503), GD = L(0x6a4a1a, 0x2a1604);
    const cA = new T.MeshBasicMaterial({ color: 0xff4a0a }), cB = new T.MeshBasicMaterial({ color: 0xffa23a }), cE = new T.MeshBasicMaterial({ color: 0xffc04a }), coreM = new T.MeshBasicMaterial({ color: 0xff7a12 });
    parts.crackMats.push(cA, cB); parts.eyeMat = cE; parts.coreMat = coreM;
    const glowM = new T.MeshBasicMaterial({ color: 0xff6a12, transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false }); parts.glowMat = glowM;
    const body = new T.Group(); g.add(body); parts.body = body;
    const crack = function (parent, x, y, z, sx, sy, sz, rz, m) { const c = mk('box', m || cA, sx, sy, sz, x, y, z, parent, 0, 0, rz || 0); parts.cracks.push(c); return c; };
    /* kaki */
    [-1, 1].forEach(function (s) {
      const hip = new T.Group(); hip.position.set(s * 0.34, 1.0, 0); body.add(hip); parts[s < 0 ? 'legL' : 'legR'] = hip;
      mk('cyl', OB2, 0.21, 0.5, 0.21, 0, -0.26, 0, hip); mk('dodeca', OB, 0.24, 0.22, 0.26, 0, -0.52, 0.06, hip); mk('cone', OB, 0.07, 0.3, 0.07, 0, -0.5, 0.26, hip, Math.PI / 2);
      mk('cyl', OB2, 0.17, 0.55, 0.17, 0, -0.82, 0, hip); mk('box', OB, 0.3, 0.5, 0.2, 0, -0.82, 0.12, hip, 0.15); mk('box', RK, 0.46, 0.16, 0.62, 0, -1.05, 0.12, hip);
      for (let i = -1; i <= 1; i++) mk('cone', OB, 0.055, 0.28, 0.055, i * 0.13, -1.05, 0.5, hip, Math.PI / 2);
      crack(hip, s * 0.12, -0.3, 0.2, 0.04, 0.34, 0.02, 0.2 * s); crack(hip, 0, -0.85, 0.23, 0.035, 0.3, 0.02, -0.2 * s, cB); crack(hip, 0.02, -1.0, 0.3, 0.05, 0.02, 0.28);
    });
    /* pinggul + tasset */
    mk('box', OB2, 0.86, 0.3, 0.52, 0, 1.02, 0, body); mk('box', OB, 0.3, 0.55, 0.06, 0, 0.75, 0.3, body, 0.1); mk('box', OB, 0.24, 0.45, 0.05, -0.34, 0.8, 0.28, body, 0.1, 0, 0.12); mk('box', OB, 0.24, 0.45, 0.05, 0.34, 0.8, 0.28, body, 0.1, 0, -0.12);
    mk('cone', GD, 0.08, 0.2, 0.08, 0, 1.2, 0.3, body); crack(body, 0, 0.78, 0.34, 0.03, 0.34, 0.02, 0);
    /* torso */
    const chest = new T.Group(); chest.position.set(0, 1.3, 0); body.add(chest); parts.chest = chest;
    mk('box', OB2, 0.62, 0.22, 0.4, 0, -0.04, 0, chest); mk('box', OB, 0.7, 0.2, 0.44, 0, 0.14, 0, chest); mk('box', OB2, 0.84, 0.28, 0.5, 0, 0.36, 0, chest);
    mk('box', OB, 1.16, 0.56, 0.62, 0, 0.78, 0, chest); mk('box', OB2, 0.54, 0.5, 0.3, -0.34, 0.8, 0.3, chest, 0, -0.18, 0.06); mk('box', OB2, 0.54, 0.5, 0.3, 0.34, 0.8, 0.3, chest, 0, 0.18, -0.06);
    mk('icosa', coreM, 0.22, 0.22, 0.22, 0, 0.76, 0.42, chest); parts.core = mk('sph', glowM, 0.34, 0.34, 0.34, 0, 0.76, 0.44, chest); parts.coreRing = mk('torus', cE, 0.3, 0.3, 0.3, 0, 0.76, 0.46, chest);
    crack(chest, -0.2, 0.96, 0.46, 0.34, 0.03, 0.02, -0.5); crack(chest, 0.2, 0.96, 0.46, 0.34, 0.03, 0.02, 0.5); crack(chest, 0, 0.5, 0.45, 0.03, 0.3, 0.02, 0); crack(chest, -0.28, 0.56, 0.4, 0.22, 0.03, 0.02, 0.6, cB); crack(chest, 0.28, 0.56, 0.4, 0.22, 0.03, 0.02, -0.6, cB);
    crack(chest, 0, 0.14, 0.23, 0.4, 0.03, 0.02, 0); crack(chest, 0, 0.36, 0.26, 0.03, 0.2, 0.02, 0);
    /* punggung */
    for (let i = 0; i < 5; i++) mk('cone', OB, 0.09, 0.38 - i * 0.03, 0.09, 0, 0.2 + i * 0.2, -0.38, chest, -0.6);
    /* retakan magma punggung (siluet konsisten dari belakang) */
    [-1, 1].forEach(function (s) { mk('box', OB2, 0.46, 0.46, 0.14, s * 0.33, 0.82, -0.32, chest, 0, s * 0.14, s * 0.05); crack(chest, s * 0.3, 0.86, -0.41, 0.3, 0.035, 0.02, s * 0.7); crack(chest, s * 0.36, 0.7, -0.41, 0.035, 0.22, 0.02, s * 0.25, cB); crack(chest, s * 0.2, 0.36, -0.26, 0.18, 0.03, 0.02, -s * 0.5); });
    crack(chest, 0, 0.62, -0.33, 0.035, 0.62, 0.02, 0, cB); crack(body, 0, 1.02, -0.27, 0.5, 0.03, 0.02, 0);
    [-1, 1].forEach(function (s) { const v = mk('cyl', cB, 0.07, 0.1, 0.07, s * 0.3, 1.06, -0.32, chest); parts.embers.push(v); });
    /* bahu + lengan */
    [-1, 1].forEach(function (s) {
      const sh = new T.Group(); sh.position.set(s * 0.8, 2.08, 0); body.add(sh); parts[s < 0 ? 'armL' : 'armR'] = sh;
      mk('dodeca', OB, 0.4, 0.3, 0.44, s * 0.06, 0.12, 0, sh); mk('cone', OB, 0.09, 0.5, 0.09, s * 0.2, 0.42, 0, sh, 0, 0, -s * 0.5); mk('cone', OB, 0.08, 0.42, 0.08, s * 0.05, 0.4, -0.2, sh, -0.5); mk('cone', OB, 0.08, 0.4, 0.08, s * 0.05, 0.38, 0.2, sh, 0.5);
      mk('box', GD, 0.44, 0.05, 0.46, s * 0.06, -0.05, 0, sh); mk('cyl', OB2, 0.17, 0.55, 0.17, 0, -0.38, 0, sh); mk('dodeca', OB, 0.22, 0.2, 0.22, 0, -0.68, 0, sh); mk('cone', OB, 0.06, 0.28, 0.06, s * 0.14, -0.7, -0.1, sh, 0.3, 0, -s * 1.1);
      mk('box', OB, 0.34, 0.62, 0.38, 0, -1.05, 0.02, sh); mk('box', RK, 0.4, 0.14, 0.42, 0, -0.78, 0.02, sh); mk('box', OB2, 0.38, 0.34, 0.34, 0, -1.48, 0.06, sh);
      for (let i = -1; i <= 1; i += 0.67) mk('cone', GD, 0.045, 0.34, 0.045, i * 0.12, -1.74, 0.16, sh, 0.5);
      crack(sh, 0.0, -1.02, 0.2, 0.04, 0.4, 0.02, 0.15 * s); crack(sh, s * 0.1, -0.4, 0.17, 0.03, 0.34, 0.02, 0.1, cB); crack(sh, s * 0.05, 0.12, 0.3, 0.3, 0.03, 0.02, 0.3 * s);
    });
    /* kepala */
    const head = new T.Group(); head.position.set(0, 2.5, 0.06); body.add(head); parts.head = head;
    mk('cyl', OB2, 0.18, 0.2, 0.18, 0, -0.22, 0, head); mk('dodeca', OB, 0.36, 0.32, 0.38, 0, 0.05, 0, head); mk('box', OB2, 0.56, 0.09, 0.22, 0, 0.1, 0.28, head); mk('box', OB, 0.32, 0.15, 0.3, 0, -0.17, 0.18, head);
    [-1, 1].forEach(function (s) {
      const e = mk('box', cE, 0.12, 0.05, 0.04, s * 0.13, 0.04, 0.35, head, 0, 0, -s * 0.2); parts.eyes.push(e);
      mk('cyl', OB, 0.09, 0.38, 0.09, s * 0.35, 0.29, -0.02, head, 0, 0, -s * 1.03); mk('dodeca', OB, 0.1, 0.1, 0.1, s * 0.49, 0.37, -0.02, head); mk('cone', OB, 0.09, 0.56, 0.09, s * 0.54, 0.64, -0.02, head, 0, 0, -s * 0.18); mk('cone', GD, 0.035, 0.12, 0.035, s * 0.592, 0.93, -0.02, head, 0, 0, -s * 0.18);
      crack(head, s * 0.2, 0.2, 0.28, 0.03, 0.14, 0.02, 0.3 * s);
    });
    for (let i = -1; i <= 1; i++) mk('cone', OB, 0.05, 0.22 - Math.abs(i) * 0.05, 0.05, i * 0.1, 0.4, 0.0, head);
    crack(head, 0, 0.26, 0.31, 0.03, 0.14, 0.02, 0, cB);
    parts.aura = glowM;
    return { group: g, mats: mats, parts: parts };
  }
  Ig.build = buildIgnar;

  /* =============== ANIMASI (dipakai boss dan boneka sinematik) =============== */
  const lerp = function (a, b, k) { return a + (b - a) * k; };
  const damp = function (o, key, target, dt, rate) { o[key] += (target - o[key]) * Math.min(1, dt * (rate || 10)); };
  const state = function (p) { return p.__st || (p.__st = { t: Math.random() * 6, ph: 0, em: 0, sm: 0 }); };
  /* pose: idle|walk|slam|sweep|roar|mark|meteor|charge|core|pillars|stagger|phase|kneel|calm|defeat ; k = 0..1 progres serangan; k0 = batas persiapan -> serangan */
  Ig.animate = function (p, dt, o) {
    const s = state(p), t = (s.t += dt), pose = o.pose || 'idle', k = o.k || 0, k0 = o.k0 || 0.6, ph = o.phase || 1;
    const strike = k >= k0, w = k0 > 0 ? Math.min(1, k / k0) : 1;
    let aL = 0, aR = 0, aLz = 0, aRz = 0, lean = 0, twist = 0, hx = 0, by = 0, lgL = 0, lgR = 0, ch = 1, core = 1;
    const idle = Math.sin(t * 1.6);
    if (o.moving && pose === 'idle') { s.ph += dt * 5; lgL = Math.sin(s.ph) * 0.5; lgR = -lgL; aL = -lgL * 0.5; aR = lgL * 0.5; by = Math.abs(Math.sin(s.ph)) * 0.04; }
    else { aL = idle * 0.05; aR = -idle * 0.05; ch = 1 + idle * 0.015; }
    switch (pose) {
      case 'slam': if (!strike) { aL = aR = -2.7 * w; lean = -0.2 * w; by = 0.08 * w; } else { aL = aR = 0.9; lean = 0.4; by = -0.12; } break;
      case 'sweep': if (!strike) { twist = 0.95 * w; aR = -1.2; aRz = -1.0; aL = -0.4; } else { twist = 0.95 - 1.9 * Math.min(1, (k - k0) / 0.2); aR = -1.0; aRz = -1.2; } break;
      case 'roar': hx = strike ? -0.5 : -0.1 - 0.4 * w; aLz = 1.1 * Math.min(1, w + 0.2); aRz = -aLz; aL = aR = -0.3; ch = 1.12; lean = -0.12; core = 1.5; break;
      case 'mark': aR = -1.0; aL = 0.3; lean = 0.2; hx = 0.2; break;
      case 'meteor': if (!strike) { aL = aR = -3.0; lean = -0.15; core = 1.3; } else { aL = aR = 0.2; lean = 0.25; } break;
      case 'charge': lean = 0.5; aL = aR = 0.8; lgL = -0.6; lgR = 0.5; hx = 0.3; break;
      case 'core': aL = aR = -0.9; aLz = 0.7; aRz = -0.7; by = -0.12 - 0.05 * k; ch = 1 + 0.12 * k; core = 1 + 2.2 * k; lean = 0.15; break;
      case 'pillars': aL = -1.6 + Math.sin(t * 6) * 0.5; aR = -1.6 - Math.sin(t * 6) * 0.5; hx = -0.3; core = 1.4; break;
      case 'stagger': lean = 0.38; hx = 0.45; aL = aR = 0.5; by = -0.12; twist = Math.sin(t * 22) * 0.06; core = 0.6; break;
      case 'phase': aLz = 0.9; aRz = -0.9; aL = aR = -0.5; hx = -0.5; ch = 1.15 + Math.sin(t * 20) * 0.04; core = 2.2; lean = -0.1; break;
      case 'kneel': by = -0.5; lgL = -1.15; lgR = 0.2; lean = 0.18; hx = 0.45; aL = 0.25; aR = 0.25; core = 0.8; break;
      case 'calm': by = -0.5; lgL = -1.15; lgR = 0.2; lean = 0.1; hx = 0.55; aL = 0.4; aR = 0.4; core = 0.55; ch = 1 + idle * 0.02; break;
      case 'defeat': by = -0.62 - 0.1 * Math.min(1, k); lgL = -1.2; lgR = -0.4; lean = 0.55 + 0.4 * Math.min(1, k); hx = 0.8; aL = aR = 0.8; core = 0.25; break;
    }
    const b = p.body, R = 9;
    damp(b.rotation, 'x', lean, dt, R); damp(b.rotation, 'y', twist, dt, R * 1.2); damp(b.position, 'y', by, dt, R);
    damp(p.head.rotation, 'x', hx, dt, R); damp(p.armL.rotation, 'x', aL, dt, R * 1.4); damp(p.armR.rotation, 'x', aR, dt, R * 1.4);
    damp(p.armL.rotation, 'z', -aLz, dt, R); damp(p.armR.rotation, 'z', -aRz, dt, R);
    damp(p.legL.rotation, 'x', lgL, dt, R); damp(p.legR.rotation, 'x', lgR, dt, R); damp(p.chest.scale, 'x', ch, dt, R); damp(p.chest.scale, 'z', ch, dt, R);
    /* inti & retakan magma: denyut; Fase 2 tidak stabil (cepat), Fase 3/tenang meredup keemasan */
    const calm = pose === 'calm' || pose === 'kneel' || pose === 'defeat' || o.calmGlow, sp = calm ? 1.2 : 2.4 + ph * 1.8, pulse = 0.5 + 0.5 * Math.sin(t * sp);
    s.core = (s.core == null ? 1 : s.core); damp(s, 'core', core, dt, 6);
    p.core.scale.setScalar(0.34 * (s.core * (0.88 + 0.16 * pulse))); p.coreRing.rotation.z += dt * (calm ? 0.6 : 2.4); p.coreRing.rotation.x = 0.3;
    p.crackMats[0].color.setHex(calm ? 0xffb347 : (pulse > 0.5 ? 0xff5a12 : 0xcc2a06)); p.crackMats[1].color.setHex(calm ? 0xffe08a : 0xffa23a);
    p.eyeMat.color.setHex(calm ? 0xffe9b0 : (ph >= 2 ? 0xff7a1a : 0xffc04a)); p.glowMat.opacity = (calm ? 0.25 : 0.4) + 0.2 * pulse * (o.dead ? 0 : 1);
    p.eyes.forEach(function (e) { e.visible = !(o.dead && k > 0.8); });
    /* partikel bara/asap (hemat: ~7/detik) */
    if (o.fxOn !== false) {
      s.em -= dt; if (s.em <= 0) { s.em = calm ? 0.26 : 0.13 - ph * 0.015; const v = VF(), q = o.worldPos; if (v && q) { const a = Math.random() * TAU, r = rnd(0.2, 1.1) * (o.scale || 1.6); v.emit({ x: q.x + Math.cos(a) * r, y: q.y + rnd(0.8, 3.8) * (o.scale || 1.6) / 1.6, z: q.z + Math.sin(a) * r, vx: rnd(-0.4, 0.4), vy: rnd(1.4, 2.8), vz: rnd(-0.4, 0.4), life: rnd(0.9, 1.5), s0: rnd(0.14, 0.26), s1: 0.02, c0: calm ? 0xffd27a : 0xff7a1a, c1: 0x442210 }); } }
      s.sm -= dt; if (s.sm <= 0) { s.sm = 0.45; const v = VF(), q = o.worldPos; if (v && q) v.emit({ x: q.x + rnd(-0.6, 0.6), y: q.y + (o.scale || 1.6) * 2.1, z: q.z + rnd(-0.6, 0.6), vx: rnd(-0.2, 0.2), vy: rnd(0.8, 1.4), vz: rnd(-0.2, 0.2), life: 1.8, s0: 0.3, s1: 0.9, c0: 0x2a2220, c1: 0x0c0a09 }); }
    }
  };

  /* =============== boss: pasang model & animasi pada kerangka yang ada =============== */
  Object.assign(S.BOSSES.ignar, { build: buildIgnar, custom: true, scale: 1.6, hp: 1700, tint: 0xff6a1a, kit: [['magma_slam', 'infernal_sweep', 'flame_roar', 'eruption_mark'], ['molten_meteor', 'inferno_charge', 'core_explosion', 'flame_pillars'], ['ig_restraint']] });
  const an0 = S.animate;
  S.animate = function (m, dt) {
    if (m.def && m.def.id === 'sb_ignar') {
      const c = m.sb && m.sb.cast, a = c && c.a; let pose = 'idle', k = 0, k0 = 0.6;
      if (m.ig && m.ig.pose) pose = m.ig.pose; else if (m.stunT > 0) pose = 'stagger'; else if (a && a.pose) { pose = a.pose; k = c.t / a.dur; k0 = a.k0 || 0.6; } else if (m.ig && m.ig.p3) pose = 'kneel';
      Ig.animate(m.parts, dt, { pose: pose, k: k, k0: k0, phase: m.sb ? m.sb.phase : 1, moving: m.moving, worldPos: m.pos, scale: 1.6, calmGlow: !!(m.ig && m.ig.p3), dead: m.dead });
      return;
    }
    return an0.apply(this, arguments);
  };

  /* =============== efek berwaktu & helper serangan =============== */
  const addFx = function (dur, fn) { Ig.fx.push({ t: 0, dur: dur, fn: fn }); };
  const gy = function (x, z) { return G.heightAt(x, z); };
  const grounded = function () { return C.Player.grounded !== false && C.Player.pos.y < gy(C.Player.pos.x, C.Player.pos.z) + 0.9; };
  const dmgP = function (m, mult) { if (!St.dead) { Ig.stats.hits++; S.dmgPlayer(Math.round(m.def.dmg * mult)); } };
  const inCircle = function (x, z, r) { const P = C.Player.pos; return hyp(P.x - x, P.z - z) < r; };
  const colA = function (B) { return B.tint; };
  const FX = () => J.Flame;
  const boom = function (x, z, R, c, n) { const v = VF(); if (J.Flame && R >= 5) J.Flame.column(x, z, R * .9, R * .22); v.ringWave(x, z, 1, R, c, 0.7); v.burst(x, gy(x, z) + 0.6, z, { n: n || 18, speed: 8, life: 0.7, s0: 0.9, s1: 0.05, c0: c, c1: 0xffe08a }); try { C.Audio.sfx('boom', 0.5); } catch (e) { } S.shake(0.12, 0.25); };
  const faceP = function (m) { return Math.atan2(C.Player.pos.x - m.pos.x, C.Player.pos.z - m.pos.z); };
  /* gelombang cincin: kena bila pemain di darat dan di pita radius (menghindar: melompat / menjauh) */
  const ringWave = function (m, x, z, r0, r1, dur, w, mult, color) {
    VF().ringWave(x, z, r0, r1, color, dur); let hit = false;
    addFx(dur, function (k) { const r = lerp(r0, r1, k); if (!hit && grounded() && Math.abs(hyp(C.Player.pos.x - x, C.Player.pos.z - z) - r) < w) { hit = true; dmgP(m, mult); } });
  };
  const rock = function () { return new T.Mesh(gg('dodeca'), new T.MeshLambertMaterial({ color: 0x3a1a10, emissive: 0xff4a0a, flatShading: true })); };

  /* ----- Fase 1 ----- */
  ATT.magma_slam = function (m, B) {
    const a0 = faceP(m), R = 6.5, x = m.pos.x + Math.sin(a0) * 3.2, z = m.pos.z + Math.cos(a0) * 3.2; m.heading = a0;
    VF().telegraph('circle', x, z, R, 0, 1.15);
    return { name: 'magma_slam', pose: 'slam', k0: 0.55, dur: 2.1, start: function () { try { C.Audio.sfx('charge', 0.4); } catch (e) { } }, end: function () { boom(x, z, R, colA(B), 24); if (FX()) { FX().burst(x, z, R, 16); FX().column(x, z, 6, 1.6); } S.shake(.35, .5); if (inCircle(x, z, R) && grounded()) dmgP(m, 1.15); ringWave(m, x, z, R, R + 11, 1.0, 1.6, 0.85, 0xff4a0a); } };
  };
  ATT.infernal_sweep = function (m, B) {
    const a0 = faceP(m), size = 10.5, half = 1.0; m.heading = a0;
    VF().telegraph('cone', m.pos.x, m.pos.z, size, a0, 1.25, { half: half });
    return { name: 'infernal_sweep', pose: 'sweep', k0: 0.7, dur: 1.9, end: function () { if (FX()) FX().arc(m.pos.x, m.pos.z, a0, half, size, 3); VF().flash('#ff8a2a', .18, .25); const P = C.Player.pos, d = hyp(P.x - m.pos.x, P.z - m.pos.z), a = Math.atan2(P.x - m.pos.x, P.z - m.pos.z); let df = Math.abs(a - a0); if (df > Math.PI) df = TAU - df; for (let i = 0; i < 9; i++) { const aa = a0 + (i / 8 - 0.5) * half * 2, x = m.pos.x + Math.sin(aa) * size * 0.75, z = m.pos.z + Math.cos(aa) * size * 0.75; VF().burst(x, gy(x, z) + 1, z, { n: 5, speed: 4, life: 0.5, s0: 0.8, s1: 0.05, c0: B.tint, c1: 0xffe08a }); } S.shake(0.14, 0.25); if (d < size && df < half) dmgP(m, 1.25); } };
  };
  ATT.flame_roar = function (m, B) {
    const a0 = faceP(m), size = 15, half = 0.5; m.heading = a0;
    VF().telegraph('cone', m.pos.x, m.pos.z, size, a0, 1.45, { half: half });
    return { name: 'flame_roar', pose: 'roar', k0: 0.7, dur: 2.2, start: function () { try { C.Audio.sfx('roar', 0.7); } catch (e) { } }, end: function () { if (FX()) for (let w = 0; w < 3; w++) { FX().line(m.pos.x, m.pos.z, a0 - half * .6 + w * half * .6, size, 1.6, { delay: w * .04 }); } VF().flash('#ffae3a', .22, .3); const P = C.Player.pos, d = hyp(P.x - m.pos.x, P.z - m.pos.z), a = Math.atan2(P.x - m.pos.x, P.z - m.pos.z); let df = Math.abs(a - a0); if (df > Math.PI) df = TAU - df; for (let i = 1; i <= 6; i++) { const x = m.pos.x + Math.sin(a0) * i * 2.5, z = m.pos.z + Math.cos(a0) * i * 2.5; VF().burst(x, gy(x, z) + 1.2, z, { n: 7, speed: 5, life: 0.6, s0: 1.0, s1: 0.1, c0: 0xff7a1a, c1: 0xffe08a }); } S.shake(0.2, 0.4); if (d < size && df < half) dmgP(m, 1.1); } };
  };
  ATT.eruption_mark = function (m, B) {
    const P = C.Player.pos, pts = [{ x: P.x, z: P.z }]; for (let i = 0; i < 4; i++) { const a = rnd(0, TAU), r = rnd(3, 9); pts.push({ x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r }); }
    pts.forEach(function (p) { VF().telegraph('circle', p.x, p.z, 2.8, 0, 1.5); });
    return { name: 'eruption_mark', pose: 'mark', k0: 0.65, dur: 2.5, end: function () { pts.forEach(function (p, i) { setTimeout(function () { boom(p.x, p.z, 2.8, 0xff5a12, 14); if (FX()) FX().column(p.x, p.z, 5, 1.2); const v = VF(); for (let j = 0; j < 4; j++) v.emit({ x: p.x, y: gy(p.x, p.z) + 0.5 + j * 0.6, z: p.z, vx: 0, vy: 7, vz: 0, life: 0.8, s0: 1.0, s1: 0.1, c0: 0xff7a1a, c1: 0xffe08a }); if (inCircle(p.x, p.z, 2.8) && grounded()) dmgP(m, 1.0); }, i * 90); }); } };
  };

  /* ----- Fase 2 ----- */
  ATT.molten_meteor = function (m, B) {
    const P = C.Player.pos, done = [];
    return { name: 'molten_meteor', pose: 'meteor', k0: 0.3, dur: 3.5, tick: function (k, dt, tt) {
      for (let i = 0; i < 3; i++) if (!done[i] && tt >= 0.5 + i * 0.6) {
        done[i] = true; const tx = C.Player.pos.x + (i ? rnd(-3, 3) : 0), tz = C.Player.pos.z + (i ? rnd(-3, 3) : 0), ty = gy(tx, tz);
        VF().telegraph('circle', tx, tz, 3.6, 0, 1.35); const r = rock(); r.scale.set(1.1, 1.1, 1.1); r.position.set(tx - 6, ty + 16, tz - 6); scene.add(r);
        let trail = 0; addFx(1.35, function (k2) { r.position.set(lerp(tx - 6, tx, k2), lerp(ty + 16, ty + 0.6, k2 * k2), lerp(tz - 6, tz, k2)); if (FX() && k2 - trail > .07) { trail = k2; FX().spawn(r.position.x, r.position.y - .8, r.position.z, 2.4, 3.2, .35); } r.rotation.x += 0.2; r.rotation.y += 0.17; if (k2 >= 0.98) { scene.remove(r); boom(tx, tz, 3.6, 0xff4a0a, 22); if (FX()) { FX().burst(tx, tz, 3.6, 10); FX().column(tx, tz, 4.5, 1.4); } if (inCircle(tx, tz, 3.6)) dmgP(m, 1.15); } else if (k2 >= 0.999) scene.remove(r); });
      }
    } };
  };
  ATT.inferno_charge = function (m, B) {
    const a0 = faceP(m), L = 22; m.heading = a0; const dx = Math.sin(a0), dz = Math.cos(a0); let hit = false, moved = 0; const cen = CEN();
    VF().telegraph('rect', m.pos.x, m.pos.z, L, a0, 1.3, { width: 3.8 });
    return { name: 'inferno_charge', pose: 'charge', k0: 0.5, dur: 2.5, tick: function (k, dt, tt) {
      if (tt >= 1.3 && tt < 1.85 && moved < L) { if (FX()) { FX().spawn(m.pos.x, gy(m.pos.x, m.pos.z), m.pos.z, 3.6, 5, .7); FX().spawn(m.pos.x + dz * 1.4, gy(m.pos.x, m.pos.z), m.pos.z - dx * 1.4, 2, 2.6, .9); FX().spawn(m.pos.x - dz * 1.4, gy(m.pos.x, m.pos.z), m.pos.z + dx * 1.4, 2, 2.6, .9); } const st = Math.min(L - moved, 40 * dt), nx = m.pos.x + dx * st, nz = m.pos.z + dz * st; if (hyp(nx - cen.x, nz - cen.z) < 26) { m.pos.x = nx; m.pos.z = nz; moved += st; } const v = VF(); v.burst(m.pos.x, gy(m.pos.x, m.pos.z) + 0.5, m.pos.z, { n: 3, speed: 3, life: 0.5, s0: 0.8, s1: 0.05, c0: 0xff5a12, c1: 0x442210 }); if (!hit && hyp(C.Player.pos.x - m.pos.x, C.Player.pos.z - m.pos.z) < 3.0) { hit = true; dmgP(m, 1.4); } }
    }, end: function () { m.stunT = 1.6; S.shake(0.2, 0.3); S.bark && S.bark('IGNAR', 'Grrraaah!', 1.6); } };
  };
  ATT.core_explosion = function (m, B) {
    const R = 13, x = m.pos.x, z = m.pos.z; VF().telegraph('circle', x, z, R, 0, 2.1); let ex = false, ct = 0;
    return { name: 'core_explosion', pose: 'core', k0: 0.7, dur: 3.0, start: function () { try { C.Audio.sfx('charge', 0.7); } catch (e) { } }, tick: function (k, dt, tt) { if (FX() && tt > 0.3 && tt < 2.0 && tt - ct > .14) { ct = tt; const a = tt * 9; FX().spawn(x + Math.cos(a) * 2.4, gy(x, z) + .2, z + Math.sin(a) * 2.4, 1.3, 1.6 + tt, .45, { vx: -Math.cos(a) * 3, vz: -Math.sin(a) * 3, vy: 1.5 }); } if (FX() && !ex && tt >= 2.1) { ex = true; FX().burst(x, z, R * .9, 22); FX().column(x, z, 12, 3); VF().flash('#ffb04a', .3, .4); S.shake(.6, .7); } if (tt > 0.3 && tt < 2.0 && Math.random() < 0.5) { const v = VF(); v.emit({ x: x + rnd(-1, 1), y: gy(x, z) + 3.4, z: z + rnd(-1, 1), vx: 0, vy: 0, vz: 0, life: 0.5, s0: 0.5, s1: 0.05, c0: 0xffc04a, c1: 0xff4a0a }); } }, end: function () { boom(x, z, R, 0xff5a12, 40); VF().flash('#ff8a3a', 0.2, 0.3); if (inCircle(x, z, R)) dmgP(m, 1.6); } };
  };
  ATT.flame_pillars = function (m, B) {
    const pts = [], P = C.Player.pos; for (let i = 0; i < 7; i++) { const a = rnd(0, TAU), r = i < 2 ? rnd(0, 3) : rnd(3, 10); pts.push({ x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r, t: 0.3 + i * 0.5, s: false, d: false }); }
    return { name: 'flame_pillars', pose: 'pillars', k0: 1, dur: 4.5, tick: function (k, dt, tt) {
      pts.forEach(function (p) {
        if (!p.s && tt >= p.t) { p.s = true; VF().telegraph('circle', p.x, p.z, 2.4, 0, 0.95); }
        if (p.s && !p.d && tt >= p.t + 0.95) { p.d = true; boom(p.x, p.z, 2.4, 0xff5a12, 12); if (FX()) FX().column(p.x, p.z, 8, 1.35); const v = VF(); for (let j = 0; j < 6; j++) v.emit({ x: p.x + rnd(-0.5, 0.5), y: gy(p.x, p.z) + j * 0.8, z: p.z + rnd(-0.5, 0.5), vx: 0, vy: 6, vz: 0, life: 0.9, s0: 0.9, s1: 0.1, c0: 0xff7a1a, c1: 0xffe08a }); if (inCircle(p.x, p.z, 2.4) && grounded()) dmgP(m, 0.95); }
      });
    } };
  };

  /* ----- Fase 3: Flame of Restraint (menenangkan, bukan damage) ----- */
  ATT.ig_restraint = function (m, B) {
    const x = m.pos.x, z = m.pos.z, n = m.ig && m.ig.p3 && m.ig.p3.rage > 70 ? 4 : 3; VF().telegraph('circle', x, z, 17, 0, 0.9); let fired = 0;
    return { name: 'ig_restraint', pose: 'roar', k0: 0.3, dur: 1.3 + n * 1.0, tick: function (k, dt, tt) { if (fired < n && tt >= 0.9 + fired * 1.0) { fired++; try { C.Audio.sfx('whoosh', 0.5); } catch (e) { } ringWave(m, x, z, 2, 17, 1.5, 1.5, 0.75, 0xff6a1a); } }, end: function () { if (m.ig && m.ig.p3) { m.ig.p3.rage = Math.min(100, m.ig.p3.rage + 10); } } };
  };
  ATT.ig_burst = function (m, B) {
    const R = 14, x = m.pos.x, z = m.pos.z; VF().telegraph('circle', x, z, R, 0, 1.7);
    return { name: 'ig_burst', pose: 'phase', k0: 0.8, dur: 2.0, start: function () { S.bark && S.bark('IGNAR', 'AARGH! Aku... tak bisa... menahannya!', 2.4); }, end: function () { boom(x, z, R, 0xff3a0a, 40); if (inCircle(x, z, R)) dmgP(m, 1.8); if (m.ig && m.ig.p3) m.ig.p3.rage = 45; } };
  };

  /* hentikan perulangan agar serangan Fase 3 tidak tertumpuk */
  const bp0 = S.bossPhase;
  S.bossPhase = function (m, ph) {
    const r = bp0 && bp0.apply(this, arguments);
    if (m && m.bossId === 'ignar') { if (ph === 2) { try { S.bark('IGNAR', 'Rasakan! Inti apiku... bergolak!', 3); } catch (e) { } m.stunT = 0; } if (ph === 3) startPhase3(m);
      /* napas antar fase: tanpa ini Lv10 mati walau menghindar (pukulan biasa golem terus menggerus HP) */
      try { const St = C.Stats; if (!St.dead) { St.hp = ph >= 3 ? St.maxHp : Math.min(St.maxHp, St.hp + St.maxHp * 0.4); C.UI.toast(ph >= 3 ? 'Kehangatan perapian memulihkanmu sepenuhnya.' : 'Kau menarik napas: HP pulih sebagian.', 'ok'); if (C.UI.refresh) C.UI.refresh(); } } catch (e) { }
    }
    return r;
  };

  /* =============== Fase 3: mekanik ketenangan =============== */
  function startPhase3(m) {
    if (m.ig && m.ig.p3) return; const cen = CEN();
    const p3 = { m: m, rage: 55, lit: [false, false, false, false], items: [], inters: [], calmed: false, burstCd: 0 };
    m.ig = m.ig || {}; m.ig.p3 = p3; Ig.p3 = p3; m.def.dmg = Math.round(m.def.dmg * 1.0); m.def.range = 1; m.def.atkCd = 99;
    m.hp = Math.max(m.hp, m.maxHp * 0.27);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2, x = cen.x + Math.cos(a) * 8, z = cen.z + Math.sin(a) * 8, y = gy(x, z), g = new T.Group(); g.position.set(x, y, z);
      const stoneM = new T.MeshLambertMaterial({ color: 0x2a2018, flatShading: true }), flm = new T.MeshBasicMaterial({ color: 0x5a6a8a, transparent: true, opacity: 0.7 });
      const bowl = new T.Mesh(gg('cyl'), stoneM); bowl.scale.set(0.9, 0.9, 0.9); bowl.position.y = 0.45; g.add(bowl); const rim = new T.Mesh(gg('cyl'), stoneM); rim.scale.set(1.2, 0.18, 1.2); rim.position.y = 0.95; g.add(rim);
      const fl = new T.Mesh(gg('cone'), flm); fl.scale.set(0.5, 1.0, 0.5); fl.position.y = 1.5; if (J.Flame) J.Flame.apply(fl, { tint: 0x5a6a8a, embers: false }); g.add(fl);
      const beamM = new T.MeshBasicMaterial({ color: 0xff8a1a, transparent: true, opacity: 0.7, depthWrite: false, depthTest: false }), beam = new T.Mesh(gg('cyl'), beamM); beam.scale.set(0.24, 6, 0.24); beam.position.y = 4.6; beam.renderOrder = 20; g.add(beam); scene.add(g);
      const it = { g: g, fl: fl, flm: flm, beam: beam, x: x, z: z, id: 'ig32_br' + i }; p3.items.push(it);
      S.addInter({ id: it.id, x: x, z: z, realm: null, r: 3.4, label: 'NYALAKAN OBOR', fn: function () { lightBrazier(p3, i); } });
    }
    ui(true); whisperHint();
  }
  function whisperHint() { try { note(P3_MSG, 9, false); whisperAt = 9.3; } catch (e) { } }
  function lightBrazier(p3, i) {
    if (p3.lit[i] || p3.calmed) return; p3.lit[i] = true; const it = p3.items[i]; it.flm.color.setHex(0xffd27a); it.flm.opacity = 0.95; if (J.Flame) { J.Flame.tint(it.fl); it.fl.scale.set(1.2, 1.9, 1.2); } it.fl.scale.set(0.6, 1.5, 0.6); p3.rage = Math.max(0, p3.rage - 30);
    try { S.removeInter(it.id); S.activateFx({ x: it.x, z: it.z, y: gy(it.x, it.z) }, 0xffd27a); } catch (e) { }
    const n = p3.lit.filter(Boolean).length; objective(n);
    /* efek visual + notifikasi per obor (tanpa damage/collider) */
    it.beam.visible = false;
    try { const y = gy(it.x, it.z); VF().burst(it.x, y + 1.6, it.z, { n: 18, speed: 5, life: 0.9, s0: 0.8, s1: 0.05, c0: 0xffd27a, c1: 0xff5a12 }); VF().ringWave(it.x, it.z, 0.6, 4.5, 0xffd27a, 0.8); C.Audio.sfx('charge', 0.5); } catch (e) { }
    note(n < 4 ? '🔥 Obor ' + n + '/4 menyala! Amarah Ignar mereda.' : '🔥 Semua obor menyala! Ignar mulai tenang.', 2.6, true);
    if (n >= 4) calm(p3);
  }
  function calm(p3) {
    if (p3.calmed) return; p3.calmed = true; p3.rage = 0; const m = p3.m; if (m.sb) { m.sb.cast = null; m.sb.t = 1e9; } m.ig.pose = 'calm';
    try { S.bark('IGNAR', 'Api ini... akhirnya... tenang.', 3.4); } catch (e) { }
    setTimeout(function () { if (!m.dead && S.bossM === m) { m.hp = 1; try { M.kill(m); } catch (e) { console.warn(e); } } }, 1800);
  }
  /* kerusakan di Fase 3 tidak melukai; setiap pukulan menaikkan Amarah (api tidak boleh dilawan) */
  const h0 = M.hurt;
  M.hurt = function (m, amount) {
    if (m && m.bossId === 'ignar' && !m.dead) {
      const floor = m.maxHp * 0.27, p3 = m.ig && m.ig.p3;
      if (p3) { if (!p3.calmed) { Ig.stats.rageHits++; p3.rage = Math.min(100, p3.rage + 6); try { VF().burst(m.pos.x, m.pos.y + 3, m.pos.z, { n: 6, speed: 4, life: 0.4, s0: 0.6, s1: 0.05, c0: 0xff5a12, c1: 0xffe08a }); } catch (e) { } } return; }
      const amt = typeof amount === 'number' ? amount : (amount && amount.amount) || 0, room = m.hp - floor; if (room <= 0) { return; } if (amt > room) arguments[1] = typeof amount === 'number' ? room + 0.0001 : Object.assign({}, amount, { amount: room + 0.0001 });
    }
    return h0.apply(this, arguments);
  };

  /* =============== UI Fase 3: objektif obor + amarah + petunjuk (pointer-events none) =============== */
  const P3_MSG = 'Ignar terlalu diliputi amarah! Seranganmu tidak akan menghentikannya. Cari dan nyalakan empat obor di sekitar aula untuk menenangkan sang Guardian.';
  let bar = null, msg = null, msgT = 0, whisperAt = 0;
  function css() {
    if (document.getElementById('ig33css')) return; const c = document.createElement('style'); c.id = 'ig33css';
    c.textContent = '#ig33{position:fixed;top:calc(env(safe-area-inset-top,0px) + 92px);left:50%;transform:translateX(-50%);z-index:60;width:min(62vw,270px);pointer-events:none;font:800 11px system-ui,sans-serif;color:#ffe0b0;text-align:center;text-shadow:0 1px 3px #000}' +
      '#ig33 .o{display:inline-block;font-size:15px;line-height:1.2;color:#fff;background:rgba(70,28,8,.88);border:2px solid #ffb347;border-radius:10px;padding:4px 12px;margin-bottom:4px}' +
      '#ig33 .g{height:8px;background:#0009;border:1px solid #c9783a;border-radius:6px;overflow:hidden}#ig33 .g i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd27a,#ff7a1a,#ff2a0a)}' +
      '#ig33msg{position:fixed;top:calc(env(safe-area-inset-top,0px) + 152px);left:50%;transform:translateX(-50%);z-index:61;width:max-content;max-width:min(76vw,360px);box-sizing:border-box;pointer-events:none;text-align:center;font:700 13px/1.4 system-ui,sans-serif;color:#fff;background:rgba(24,10,4,.86);border:1px solid #ffb347;border-radius:10px;padding:8px 12px;transition:opacity .5s}' +
      '@media (orientation:portrait){#ig33{top:calc(env(safe-area-inset-top,0px) + 300px)}#ig33msg{top:calc(env(safe-area-inset-top,0px) + 362px)}}' +
      '@media (orientation:landscape){body.ig33note #storyBark{top:240px!important;bottom:auto!important}}';
    document.head.appendChild(c);
  }
  function objective(n) { if (bar) bar.querySelector('.o').textContent = 'Nyalakan Obor (' + n + '/4)'; }
  function note(text, secs, short) {
    try { css(); if (!msg) { msg = document.createElement('div'); msg.id = 'ig33msg'; document.body.appendChild(msg); } msg.textContent = text; document.body.classList.toggle('ig33note', !short); msg.style.opacity = '1'; msg.style.display = 'block'; msg.dataset.short = short ? '1' : ''; msgT = secs; } catch (e) { }
  }
  function noteTick(dt) { if (whisperAt > 0) { whisperAt -= dt; const p = Ig.p3; if (whisperAt <= 0 && p && !p.calmed && !p.lit.some(Boolean)) S.bark('???', 'Jangan melawan api yang sedang menderita. Redakan, jangan padamkan.', 5); } if (!msg || msgT <= 0) return; msgT -= dt; if (msgT <= 0) { msg.style.display = 'none'; document.body.classList.remove('ig33note'); } else if (msgT < 0.5) msg.style.opacity = '0'; }
  function ui(on) {
    try {
      if (on && !bar) { css(); bar = document.createElement('div'); bar.id = 'ig33'; bar.innerHTML = '<div class="o"></div><div class="t">AMARAH IGNAR · jangan menyerang</div><div class="g"><i></i></div>'; document.body.appendChild(bar); }
      if (bar) bar.style.display = on ? 'block' : 'none';
      if (on) objective(0); else if (msg && !(Ig.p3 && Ig.p3.calmed)) { msg.style.display = 'none'; msgT = 0; document.body.classList.remove('ig33note'); }
    } catch (e) { }
  }

  /* =============== sinematik: boneka Ignar (model yang sama, tanpa AI) =============== */
  const pup = Ig.puppet = { g: null, parts: null, pose: 'idle', k: 0, show: false };
  Ig.showPuppet = function (pose, x, z) {
    if (!pup.g) { const b = buildIgnar(); pup.g = b.group; pup.parts = b.parts; pup.g.scale.setScalar(1.6); scene.add(pup.g); }
    const cen = CEN(); const px = x == null ? cen.x : x, pz = z == null ? cen.z : z; pup.g.position.set(px, gy(px, pz), pz); pup.g.rotation.y = Math.PI; pup.g.visible = true; pup.show = true; pup.pose = pose || 'idle'; pup.k = 0;
  };
  Ig.hidePuppet = function () { pup.show = false; if (pup.g) pup.g.visible = false; };
  Ig.setPose = function (pose) { pup.pose = pose; pup.k = 0; };

  /* =============== boss selesai: ditenangkan, bukan "dikalahkan" =============== */
  const bd0 = S.bossDefeated;
  S.bossDefeated = function (m, q, o) {
    if (m && m.bossId === 'ignar') {
      if (S.bossM === m) S.bossM = null; S.hideBar(); ui(false);
      try { C.UI.banner('🔥 IGNAR TELAH TENANG'); const p = m.pos; VF().burst(p.x, p.y + 3, p.z, { n: 40, speed: 8, life: 1.3, s0: 1.2, s1: 0.1, c0: 0xffd27a, c1: 0xffffff }); VF().ringWave(p.x, p.z, 2, 16, 0xffd27a, 1.2); S.shake(0.2, 0.6); } catch (e) { }
      const px = m.pos.x, pz = m.pos.z; S.removeMon(m); Ig.showPuppet('calm', px, pz); cleanup3(); try { if (S.music) S.music(null); } catch (e) { }
      return;
    }
    return bd0.apply(this, arguments);
  };
  function cleanup3() { const p3 = Ig.p3; if (!p3) return; p3.items.forEach(function (it) { scene.remove(it.g); try { S.removeInter(it.id); } catch (e) { } }); Ig.p3 = null; ui(false); }

  /* =============== tick =============== */
  let acc = 0;
  G.register({ name: 'ignar33', update: function (dt) {
    try {
      noteTick(dt);
      for (let i = Ig.fx.length - 1; i >= 0; i--) { const f = Ig.fx[i]; f.t += dt; const k = Math.min(1, f.t / f.dur); try { f.fn(k, dt); } catch (e) { } if (f.t >= f.dur) Ig.fx.splice(i, 1); }
      if (pup.show && pup.parts) { pup.k += dt * 0.5; Ig.animate(pup.parts, dt, { pose: pup.pose, k: pup.k, phase: 1, worldPos: pup.g.position, scale: 1.6, calmGlow: pup.pose === 'calm' || pup.pose === 'kneel' }); }
      const m = S.bossM;
      if (m && m.bossId === 'ignar' && !m.dead) {
        const p3 = m.ig && m.ig.p3;
        if (!m.sb.cast && m.stunT > 0) { /* stagger */ }
        if (p3 && !p3.calmed) {
          const cen = CEN(); m.pos.x = cen.x; m.pos.z = cen.z; m.moving = false; m.hp = Math.max(m.hp, m.maxHp * 0.27);
          p3.burstCd -= dt; if (p3.rage >= 100 && !m.sb.cast && p3.burstCd <= 0) { m.sb.cast = { a: ATT.ig_burst(m, m.def.sb), t: 0 }; if (m.sb.cast.a.start) m.sb.cast.a.start(); p3.burstCd = 3; }
          if (bar) bar.querySelector('i').style.width = p3.rage + '%';
          p3.items.forEach(function (it, i) { if (!p3.lit[i]) it.fl.scale.y = 0.8 + 0.15 * Math.sin(performance.now() / 300 + i); });
        } else if (!p3) { m.hp = Math.max(m.hp, m.maxHp * 0.27); }
        Ig.stats.casts.last = m.sb.cast ? m.sb.cast.a.name : null;
        if (m.sb.cast && m.sb.cast.a.name) { const nm = m.sb.cast.a.name; if (m.sb.cast.t < dt * 1.5) Ig.stats.casts[nm] = (Ig.stats.casts[nm] || 0) + 1; }
      } else if (Ig.p3 && (!m || m.bossId !== 'ignar' || St.dead)) { cleanup3(); }
    } catch (e) { if (!Ig.err) { Ig.err = 1; console.warn('ignar33', e); } }
  } });
  console.log('[ignar33] V2.14.0 aktif');
})();
