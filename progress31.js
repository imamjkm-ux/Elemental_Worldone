/* progress31.js - V2.12.0: FINAL PROGRESSION + LAVA BURN.
   (1) Gerbang progression untuk pemain BARU (Stats.pre != null):
       - Bab 7 (c7_*) baru terbuka setelah enam elemen dasar dimiliki (sixDone).
       - Shadow (c6_*), Duality (c8_*), Avoltra (Zeus), Blizzard (Ice) baru terbuka setelah Bab 7 selesai (c7_light) DAN sixDone (special).
       - Pemain LAMA (Stats.pre == null) TIDAK terkena gerbang apa pun (grandfathered). Save tidak diubah/di-reset.
       - Quest yang sudah berjalan tidak dibatalkan: gerbang hanya menahan MULAI baru, grant elemen, masuk realm.
       - Tidak ada properti save baru. Hanya memakai S.st.flags (pend_<id>) yang sudah di-whitelist oleh S.sanitize.
   (2) Lava tidak lagi membunuh instan: Burn 5 tick x 30 damage (true damage, tembus defense, bisa mematikan),
       kontak berulang me-reset durasi (tidak menumpuk). Pemain Fire tetap kebal (J.Immune.fire). Damage panas kawah lama dihapus (world2.js).
   (3) Admin tunduk pada gerbang; bypass hanya lewat perintah uji Owner "progBypass" (tidak disimpan, hilang saat reload).
   Tidak menyentuh: login, JKM ID, Cloud Save, role Owner, firebase-config.js, firestore-free.rules. */
(function bootProg(n) {
  'use strict';
  const J = window.JKM;
  if (!(J && J.Story && J.Story.QUESTS && J.Story.QUESTS.length && J.Pre && J.rpg && J.rpg.Stats && J.Game && J.Game.register && J.World2 && J.Immune)) { if ((n || 0) < 900) setTimeout(function () { bootProg((n || 0) + 1); }, 100); return; }
  if (J.Prog) return;
  const S = J.Story, R = J.rpg, St = R.Stats, W2 = J.World2, BASE = ['fire', 'water', 'earth', 'wind', 'lightning', 'ice'];
  const B = J.Prog = { v: '2.12.0', bypass: false, burn: { n: 0, tick: 0 }, stats: { blocked: 0, deferred: 0, burnTicks: 0, burnStarts: 0 }, log: [] };
  const log = function (m) { B.log.push(m); if (B.log.length > 40) B.log.shift(); };

  /* ---------- predikat: SATU sumber kebenaran ---------- */
  B.isNew = function () { return !!St.pre; };                                  // Stats.pre null = save lama
  B.sixDone = function () {
    if (!B.isNew()) return true;
    const own = St.pre.own || {}, el = S.st.el || {};
    for (const k of BASE) if (!own[k] && !el[k]) return false;
    return true;
  };
  B.ch7Done = function () { return S.isDone('c7_light'); };                    // c7_light = penutup Bab 7 (keputusan Owner)
  B.special = function () { return B.sixDone() && B.ch7Done(); };
  const started = function (id) { return !!S.st.q[id]; };                      // rantai yang sudah dimulai tidak dibatalkan

  /* chapter -> aturan; true = boleh */
  B.chainOK = function (g) {
    if (B.bypass || !B.isNew()) return true;
    if (g === '7') return B.sixDone() || started('c7_way');
    if (g === '6') return B.special() || started('c6_way');
    if (g === '8') return B.special() || started('c8_eldric');
    return true;
  };
  B.blocked = function (kind) {                                                // 'ice' | 'zeus'
    if (B.bypass || !B.isNew()) return false;
    return !B.special();
  };
  const ELG = { shadow: '6', light: '7', duality: '8', avoltra: 'x', blizzard: 'x' };
  const elOK = function (id) { return ELG[id] === 'x' ? !B.blocked() : B.chainOK(ELG[id]); };
  const realmG = { moon: '6', light: '7', eclipse: '8' };
  const realmOK = function (id) { return !realmG[id] || B.chainOK(realmG[id]); };

  /* ---------- petunjuk (toast ber-rate-limit; bukan sistem bisikan penuh) ---------- */
  let hT = 0;
  const HINTS = {
    '7': 'Sebuah bisikan: "Enam kebangkitan elemen harus kau selesaikan lebih dulu, sebelum Menara Cahaya terbuka."',
    '6': 'Sebuah bisikan: "Bayangan menunggu... selesaikan dahulu perjalanan Bab 7."',
    '8': 'Sebuah bisikan: "Jalan terakhir belum terbuka. Selesaikan Bab 7 dan enam kebangkitan."',
    x: 'Sebuah bisikan: "Kekuatan ini belum waktunya. Selesaikan enam kebangkitan dan Bab 7."'
  };
  const hint = function (g) { B.stats.blocked++; const t = performance.now(); if (t - hT < 5000) return; hT = t; try { R.UI.toast(HINTS[g] || HINTS.x, 'warn'); } catch (e) { } };
  B.hint = hint;

  /* ---------- S.avail & S.start ---------- */
  const grpOf = function (id) { const m = /^c([678])_/.exec(id || ''); return m ? m[1] : null; };
  const av0 = S.avail;
  S.avail = function (d) {
    const g = d && grpOf(d.id);
    if (g && !B.chainOK(g)) return false;
    if (d && d.id === 'c7_way' && B.isNew()) d = Object.assign({}, d, { req: ['c5_gate'] });   // pemain baru: Bab 7 tidak lagi menunggu Shadow
    return av0.call(this, d);
  };
  const st0 = S.start;
  S.start = function (id) {
    const g = grpOf(id);
    if (g && !B.chainOK(g)) { hint(g); log('start blocked ' + id); return false; }
    return st0.apply(this, arguments);
  };

  /* ---------- V2.17.0: MAIN STORY (c1..c8) baru terbuka setelah Six Awakenings; progres lama tidak dihapus, hanya ditahan ---------- */
  const MAIN = /^c[1-8]_/;
  B.mainLocked = function () { return !B.bypass && B.isNew() && !B.sixDone(); };
  B.MSG = 'Complete all Six Awakenings to unlock the Main Story.';
  const held = function (id) { return MAIN.test(id || '') && B.mainLocked(); };
  const av1 = S.avail; S.avail = function (d) { return d && held(d.id) ? false : av1.apply(this, arguments); };
  const st1 = S.start; S.start = function (id) { if (held(id)) { log('main held ' + id); return false; } return st1.apply(this, arguments); };
  const ac1 = S.actives; S.actives = function () { return ac1.apply(this, arguments).filter(function (q) { return !held(q.id); }); };
  const er1 = S.eldricReady; if (er1) S.eldricReady = function () { return B.mainLocked() ? false : er1.apply(this, arguments); };
  const tk1 = S.tracker; S.tracker = function () { if (S.st && held(S.st.track)) { S.st.track = null; S.pickTrack(); } return tk1.apply(this, arguments); };
  const NAMES = { fire: '🔥 Fire', water: '💧 Water', earth: '🪨 Earth', wind: '🌪 Wind', lightning: '⚡ Lightning', ice: '❄ Ice' };
  B.progress = function () { const own = BASE.filter(function (k) { return J.Pre.has(k); }); return { n: B.isNew() ? own.length : 6, list: BASE.map(function (k) { return { id: k, name: NAMES[k], have: !B.isNew() || own.indexOf(k) >= 0 }; }) }; };
  const rl1 = S.refreshLog; S.refreshLog = function () {
    rl1.apply(this, arguments);
    try {
      if (!B.isNew()) return; const list = document.getElementById('slList'); if (!list || !list.offsetParent) return;
      const p = B.progress(), box = document.createElement('div'); box.id = 'sixBox';
      box.style.cssText = 'border:1px solid #eac35a88;border-radius:10px;padding:8px 10px;margin-bottom:8px;background:#141c2ccc;font:600 11px/1.5 system-ui,sans-serif';
      box.innerHTML = '<b>SIX AWAKENINGS ' + p.n + '/6</b><br>' + p.list.map(function (e) { return '<span style="opacity:' + (e.have ? 1 : .4) + '">' + (e.have ? '✔ ' : '◻ ') + e.name + '</span>'; }).join(' · ') + (B.mainLocked() ? '<br><i>🔒 ' + B.MSG + '</i>' : '');
      list.insertBefore(box, list.firstChild);
    } catch (e) { }
  };
  let chip = null, chipKey = '';
  const sixChip = function () {
    const hud = document.getElementById('hud'); if (!hud) return;
    if (!chip) {
      chip = document.createElement('button'); chip.id = 'sixChip'; chip.type = 'button';
      chip.style.cssText = 'position:absolute;z-index:14;pointer-events:auto;left:calc(env(safe-area-inset-left,0px) + 12px);border:1px solid #eac35a88;border-radius:999px;background:rgba(8,16,28,.7);color:#ffe29a;font:800 11px system-ui,sans-serif;padding:5px 10px;white-space:nowrap';
      chip.addEventListener('pointerdown', function (ev) { ev.preventDefault(); const p = B.progress(); R.UI.toast(p.list.filter(function (e) { return e.have; }).map(function (e) { return e.name; }).join(' · ') || 'Belum ada elemen.', 'good'); if (B.mainLocked()) R.UI.toast(B.MSG, 'warn'); });
      const css = document.createElement('style'); css.textContent = '#sixChip{bottom:calc(env(safe-area-inset-bottom,0px) + 188px)}@media(max-height:430px) and (orientation:landscape){#sixChip{bottom:calc(env(safe-area-inset-bottom,0px) + 158px)}}@media(orientation:portrait){#sixChip{bottom:calc(env(safe-area-inset-bottom,0px) + 262px)}}body.cutscene #sixChip{display:none!important}';
      document.head.appendChild(css); hud.appendChild(chip);
    }
    const p = B.progress(), key = B.isNew() + '|' + p.n; if (key === chipKey) return; chipKey = key;
    chip.style.display = B.isNew() && p.n < 6 ? '' : 'none';
    chip.textContent = 'SIX AWAKENINGS ' + p.n + '/6 · Main Story 🔒';
  };

  /* ---------- realm / portal / teleport ---------- */
  const er0 = S.enterRealm;
  S.enterRealm = function (id) { if (!realmOK(id)) { hint(realmG[id]); log('realm blocked ' + id); return; } return er0.apply(this, arguments); };
  const op0 = S.openPortal;
  S.openPortal = function (id) { if (!realmOK(id)) { hint(realmG[id]); log('portal blocked ' + id); return; } return op0.apply(this, arguments); };
  const tp0 = S.teleport;
  S.teleport = function (x, z) {
    let r = null; try { r = S.realmOf({ x: x, z: z }); } catch (e) { }
    if (r && !realmOK(r)) { hint(realmG[r]); log('teleport blocked ' + r); return; }
    B.burn.n = 0;                                                               // berpindah tempat memadamkan Burn
    return tp0.apply(this, arguments);
  };

  /* ---------- grant elemen (dengan grant tertunda) ---------- */
  const ge0 = S.grantElement;
  S.grantElement = function (id) {
    if (B.isNew() && ELG[id] && !elOK(id)) {
      S.st.flags['pend_' + id] = true; B.stats.deferred++; log('grant deferred ' + id); hint(ELG[id]);
      try { S.save(); } catch (e) { }
      return;
    }
    return ge0.apply(this, arguments);
  };

  /* ---------- Zeus / Avoltra ---------- */
  const gk0 = W2.giveKey, og0 = W2.openGate;
  W2.giveKey = function () { if (!W2.state.key && !W2.state.gate && B.blocked()) { hint('x'); return false; } return gk0.apply(this, arguments); };
  W2.openGate = function () { if (!W2.state.key && !W2.state.gate && B.blocked()) { hint('x'); return false; } return og0.apply(this, arguments); };
  if (J.Zeus && J.Zeus.start) { const zs0 = J.Zeus.start; J.Zeus.start = function () { if (!W2.state.gate && B.blocked()) return; return zs0.apply(this, arguments); }; }

  /* ---------- tick: bump chapter, grant tertunda ---------- */
  let acc = 0;
  const sys = {
    name: 'progress31', update: function (dt) {
      try {
        burnTick(dt);
        acc += dt; if (acc < 0.5) return; acc = 0;
        sixChip();
        if (B.isNew() && B.sixDone() && (S.st.ch | 0) < 6) { S.st.ch = 6; try { S.save(); } catch (e) { } log('ch bump 6'); }   // agar d.ch > st.ch+1 tidak diam-diam memblokir c7_way
        if (S.busy && S.busy()) return;
        for (const id in ELG) if (S.st.flags['pend_' + id] && (!B.isNew() || elOK(id))) { delete S.st.flags['pend_' + id]; ge0.call(S, id); log('grant released ' + id); }
      } catch (e) { if (!sys.err) { sys.err = 1; console.warn('progress31', e); } }
    }
  };
  J.Game.register(sys);

  /* ---------- LAVA -> BURN ---------- */
  const BURN_TICKS = 5, BURN_DMG = 30;
  let badge = null, bT = 0;
  const showBadge = function (on) {
    try {
      if (on && !badge) { badge = document.createElement('div'); badge.id = 'burn31'; badge.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:9000;padding:3px 12px;border-radius:12px;background:#7a1a05dd;color:#ffd9a0;font:700 13px system-ui,sans-serif;pointer-events:none;letter-spacing:1px'; badge.textContent = 'TERBAKAR'; document.body.appendChild(badge); }
      if (badge) badge.style.display = on ? 'block' : 'none';
    } catch (e) { }
  };
  B.burnStart = function () {
    if (St.dead || J.Immune.fire()) return;
    if (J.Pre.manual && J.Pre.manual() && J.Pre.has('fire') && performance.now() - (B.noelT || 0) > 6000) { B.noelT = performance.now(); try { R.UI.toast('Mode Tanpa Elemen: kekebalan lava nonaktif. Aktifkan Elemen Fire.', 'warn'); } catch (e) { } }
    if (B.burn.n <= 0) { B.burn.tick = 0; B.stats.burnStarts++; const t = performance.now(); if (t - bT > 4000) { bT = t; try { R.UI.toast('Kamu terbakar lava! Burn 5 detik. Menjauhlah dari lahar.', 'warn'); } catch (e) { } } }
    B.burn.n = BURN_TICKS;                                                      // reset durasi, TIDAK menumpuk
  };
  const burnTick = function (dt) {
    const b = B.burn;
    if (b.n <= 0) { showBadge(false); return; }
    if (St.dead || J.Immune.fire()) { b.n = 0; showBadge(false); return; }      // mati / berganti ke Fire = padam
    showBadge(true);
    if (S.busy && S.busy()) return;                                             // cutscene: Burn menunggu (tidak membunuh di cutscene)
    b.tick -= dt; if (b.tick > 0) return;
    b.tick += 1; b.n--; B.stats.burnTicks++;
    St.hp -= BURN_DMG;                                                          // true damage: tembus defense
    try { St.lastHurt = J.Game.time; R.UI.flash(); } catch (e) { }
    if (St.hp <= 0) { St.hp = 0; b.n = 0; St.die(); }                           // jalur kematian normal (termasuk cabang Arena)
  };
  J.Immune.lavaKill = function () { B.burnStart(); };                           // menggantikan mati instan

  console.log('[progress31] V2.12.0 aktif');

  /* ---------- Admin: tunduk gerbang; bypass hanya lewat perintah uji Owner ---------- */
  (function hookAdmin(m) {
    const D = J.Admin; if (!D || !D.FX) { if (m < 300) setTimeout(function () { hookAdmin(m + 1); }, 200); return; }
    const FX = D.FX, say = function (t, k) { try { R.UI.toast(t, k || 'warn'); } catch (e) { } };
    const ge = FX.grantElement, sc = FX.storyChapter, iq = FX.iceQuestPhase;
    FX.grantElement = function (a) {
      if (a.on && B.isNew()) {
        if (BASE.indexOf(a.id) >= 0) { J.Pre.grant(a.id); say('Elemen ' + a.id + ' diberikan (lewat J.Pre.grant)', 'good'); return; }   // satu sumber kebenaran
        if (ELG[a.id] && !elOK(a.id)) throw new Error('Terkunci progression: selesaikan enam elemen dan Bab 7 dahulu (atau pakai Bypass Uji).');
      }
      return ge(a);
    };
    FX.storyChapter = function (a) {
      if (!B.bypass && B.isNew() && ((a.ch >= 7 && !B.sixDone()) || (a.ch >= 8 && !B.special()))) throw new Error('Terkunci progression: syarat Bab ' + a.ch + ' belum terpenuhi (atau pakai Bypass Uji).');
      return sc(a);
    };
    FX.iceQuestPhase = function (a) { if (a.ph > 0 && B.blocked()) throw new Error('Terkunci progression: Ice Kingdom baru terbuka setelah Bab 7 (atau pakai Bypass Uji).'); return iq(a); };
    FX.progBypass = function (a) { B.bypass = !!a.on; if (D.state) D.state.progBypass = B.bypass; say('Bypass Progression (uji) ' + (B.bypass ? 'AKTIF — hanya sesi ini' : 'mati'), B.bypass ? 'warn' : 'good'); };
    D.progBypassOn = function () { return B.bypass; };
  })(0);
})();
