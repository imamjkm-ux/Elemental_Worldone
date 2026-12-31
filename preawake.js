/* preawake.js - V2.10.0: PRE-AWAKENING COMBAT (Tahap implementasi 1: Basic Physical Attack + Dodge).
   Pemain BARU mulai tanpa elemen: bertarung dengan pukulan fisik (combo 3 hit) dan Dodge. Pemain LAMA tidak berubah sama sekali.
   Cara kerja (tanpa mengubah rpg.js / game.js / akun / Firebase):
   - Penanda "pemain baru" = Stats.pre = {v:1,noEl:true,own:{}} ikut tersimpan di JSON save yang sama (Cloud Save membawanya apa adanya).
     Save lama tanpa penanda -> Stats.pre = null -> tidak ada perubahan perilaku.
   - Elemen: ELEMENTS.none ("Tanpa Elemen") dipakai sebagai elemen aktif selama mode ini. Keenam elemen TIDAK diberikan otomatis;
     satu-satunya pintu masuk adalah J.Pre.grant(id) (nanti dipanggil oleh cerita Six Awakenings).
   - Heavy Strike dan Defensive Stance BELUM dibuat (menunggu persetujuan Owner setelah dua fitur ini diuji). */
(function bootPre(n) {
  'use strict';
  const J = window.JKM;
  if (!(J && J.rpg && J.rpg.Combat && J.rpg.Stats && J.Game && J.Game.register && J.Player)) { if ((n || 0) < 600) setTimeout(function () { bootPre((n || 0) + 1); }, 100); return; }
  if (J.Pre) return;
  const R = J.rpg, St = R.Stats, Co = R.Combat, E = R.ELEMENTS, Game = J.Game, Player = J.Player, In = J.Game.input || J.Input;
  const SAVE_KEY = 'jkm_elemental_profile_v1', BASE = ['fire', 'water', 'earth', 'wind', 'lightning', 'ice'];
  const P = J.Pre = { v: '2.10.0', on: false, clock: 0, log: [], stats: { swings: 0, hits: 0, dodges: 0, blocked: 0 } };

  /* ---------- elemen "none" (hanya data; tidak menyentuh elemen lain) ---------- */
  if (!E.none) {
    const dead = { name: '-', type: 'melee', mul: 0, range: 0, cd: 1, mana: 0 };
    E.none = { id: 'none', name: 'Tanpa Elemen', color: 0xd9d0bd, css: '#d9d0bd',
      basic: { name: 'Pukulan', type: 'melee', mul: 0.85, range: 2.3, cd: 0.36, mana: 0 }, s1: dead, s2: dead, ult: dead };
  }

  /* ---------- status mode ---------- */
  function storyHas() { try { const el = J.Story && J.Story.st && J.Story.st.el; if (el) for (const k in el) if (el[k]) return k; } catch (e) { } return null; }
  function ownedBase() { const o = St.pre && St.pre.own; if (o) for (const k of BASE) if (o[k]) return k; return null; }
  P.owned = function () { return ownedBase() || storyHas(); };
  /* V2.17.0: kepemilikan per elemen. Pemain baru hanya memiliki elemen yang benar-benar diberikan cerita; save lama (pre=null) tetap memiliki semua seperti dulu. */
  P.has = function (id) {
    if (!St.pre) return true;
    if (String(id).indexOf('fusion_') === 0) { const c = { fireblaze: 'fire', tidalheart: 'water', terracore: 'earth', windcrest: 'wind', lightning: 'lightning', frostheart: 'ice' }; return String(id).slice(7).split('_').every(function (k) { return P.has(c[k] || k); }); }
    if (!isBase(id)) return true;
    let el = null; try { el = J.Story.st.el; } catch (e) { }
    return !!((St.pre.own && St.pre.own[id]) || (el && el[id]));
  };
  /* V2.17.0: MODE TANPA ELEMEN (pilihan pemain, disimpan sebagai flag cerita; elemen tidak dihapus) */
  P.manual = function () { try { return !!J.Story.st.flags.noel_mode; } catch (e) { return false; } };
  P.setManual = function (on) {
    if (!J.Story || !J.Story.st || !!on === P.manual()) return false;
    if (on && P.on) return false;
    if (on) { if (J.Lock29 && J.Lock29.on) { toast('Tunggu gerakan selesai.'); return false; } P.last = Co.element; }
    J.Story.flag('noel_mode', !!on); P.sync();
    try { J.Story.save(); St.saveLocal(); } catch (e) { }
    try { R.UI.renderPicker(); } catch (e) { }
    toast(on ? 'Mode Tanpa Elemen: pukulan + Dodge. Elemenmu tetap tersimpan.' : 'Mode Elemen aktif kembali.', 'good');
    return true;
  };
  P.active = function () { return P.manual() || (!!(St.pre && St.pre.noEl) && !P.owned()); };
  const isBase = function (id) { return BASE.indexOf(id) >= 0; };
  P.grant = function (id) {   // pintu resmi pemberian elemen (idempoten). Dipakai cerita Six Awakenings (tahap berikutnya).
    if (!isBase(id)) return false;
    if (St.pre && St.pre.noEl) { St.pre.own = St.pre.own || {}; St.pre.own[id] = true; }
    P.last = id; P.sync(); try { Co.setElement(id, false); } catch (e) { }
    try { if (R.UI.ready) R.UI.renderPicker(); } catch (e) { }
    try { St.saveLocal(); } catch (e) { }
    return true;
  };

  /* ---------- save: penanda ikut JSON save lama (tanpa menyentuh akun/cloud) ---------- */
  const bp = St.buildPayload, sd = St.sanitizeData, ac = St.applyClean, ll = St.loadLocal;
  St.buildPayload = function () {
    const p = bp.apply(this, arguments);
    if (P.on && P.manual()) p.element = P.last && P.last !== 'none' ? P.last : p.element === 'none' ? 'fire' : p.element;
    if (St.pre && St.pre.noEl) { p.pre = { v: 1, noEl: true, own: Object.assign({}, St.pre.own || {}) }; if (P.on && !P.manual()) p.element = 'none'; }   // 'none' = belum awakening (profil publik menampilkan "Belum Awakening", bukan Fire)
    return p;
  };
  St.sanitizeData = function (d) {
    const out = sd.apply(this, arguments);
    const q = d && d.pre; out.pre = null;
    if (q && typeof q === 'object' && q.noEl === true) { const own = {}; if (q.own && typeof q.own === 'object') BASE.forEach(function (k) { if (q.own[k] === true) own[k] = true; }); out.pre = { v: 1, noEl: true, own: own }; }
    return out;
  };
  St.applyClean = function (c) { const r = ac.apply(this, arguments); St.pre = c && c.pre ? { v: 1, noEl: true, own: Object.assign({}, c.pre.own || {}) } : null; return r; };
  St.loadLocal = function () {
    let raw = null; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { }
    const ok = ll.apply(this, arguments);
    if (!ok) St.pre = raw === null ? { v: 1, noEl: true, own: {} } : null;   // tidak ada save = pemain baru; save rusak = jangan ubah perilaku
    return ok;
  };
  // jika Stats.init sudah terlanjur memuat sebelum file ini terpasang (urutan tak terduga): tentukan ulang tanpa menimpa data
  if (St.pre === undefined) { let raw = null; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { } if (raw === null) St.pre = { v: 1, noEl: true, own: {} }; else { try { const d = JSON.parse(raw); St.pre = d && d.pre && d.pre.noEl === true ? { v: 1, noEl: true, own: Object.assign({}, d.pre.own || {}) } : null; } catch (e) { St.pre = null; } } }

  /* ---------- penjaga elemen & skill ---------- */
  let tToast = 0;
  const toast = function (m, k) { const t = performance.now(); if (t - tToast < 1800) return; tToast = t; try { R.UI.toast(m, k || 'warn'); } catch (e) { } };
  const se = Co.setElement;
  Co.setElement = function (id, fromUser) {
    if (id === 'none' && !(P.on || P.active())) id = P.owned() || 'fire';   // 'none' bukan elemen sungguhan di luar mode ini (mis. save lama dari mode ini setelah awakening)
    if (id !== 'none' && St.pre && !P.has(id)) {   // V2.17.0: elemen yang belum diperoleh SELALU terkunci, bukan hanya sebelum awakening pertama
      P.stats.blocked++; if (fromUser) toast(P.owned() ? 'Elemen itu belum kamu peroleh. Selesaikan bab Guardian-nya.' : 'Kamu belum memiliki elemen. Elemen diperoleh lewat perjalanan cerita.');
      const o = P.owned(); if (!fromUser && o && !P.on && !P.active() && !P.has(this.element)) return se.call(this, o, false);
      return;
    }
    if (P.on || P.active()) {   // P.active() juga menutup panggilan Combat.init (sebelum mode sempat dinyalakan)
      if (id !== 'none') P.last = id;
      return;
    }
    return se.apply(this, arguments);
  };
  const c0 = Co.cast;
  Co.cast = function (slot) {
    if (!P.on) return c0.apply(this, arguments);
    if (slot === 'basic') return P.attack();
    P.stats.blocked++; toast(P.manual() ? 'Mode Tanpa Elemen aktif. Gunakan pukulan dan Dodge.' : 'Kamu belum memiliki elemen. Gunakan pukulan dan Dodge.'); return false;
  };

  /* ---------- UI: tombol Dodge menempati kluster tombol yang sudah ada (tanpa tombol menumpuk) ---------- */
  const $ = function (id) { return document.getElementById(id); };
  function setupUI() {
    if (!$('btnDodge') && $('combatControls')) {
      const st = document.createElement('style');
      st.textContent = '#btnDodge{display:none}body.pre-awake #btnDodge{display:flex}body.pre-awake #btnSkill1,body.pre-awake #btnSkill2,body.pre-awake #btnSkill3,body.pre-awake #btnUlt,body.pre-awake #btnUlt2,body.pre-awake #elemBar{display:none!important}#btnDodge.dim{opacity:.55}';
      document.head.appendChild(st);
      const b = document.createElement('button'); b.id = 'btnDodge'; b.type = 'button'; b.className = 'action-btn';
      b.innerHTML = '<span class="cd"></span><span class="ct"></span><b>DG</b><small>Dodge</small>';
      const cc = $('combatControls'); cc.insertBefore(b, $('btnSkill1') || null);
      const up = function () { b.classList.remove('pressed'); };
      b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); b.classList.add('pressed'); P.dodge(); });
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
    }
    if (!P._kb) { P._kb = true; window.addEventListener('keydown', function (ev) { if (!P.on || ev.repeat) return; if (ev.code === 'KeyK' || ev.code === 'ShiftLeft') { ev.preventDefault(); P.dodge(); } }); }
  }

  /* ---------- Basic Physical Attack: combo 3 pukulan ---------- */
  const HITS = [
    { name: 'Jab Kanan', arm: 'R', mul: 0.85, range: 2.3, wind: 0.07, dur: 0.30, lock: 0.34, knock: 0 },
    { name: 'Jab Kiri', arm: 'L', mul: 0.85, range: 2.3, wind: 0.07, dur: 0.30, lock: 0.34, knock: 0 },
    { name: 'Cross Penutup', arm: 'R', mul: 1.35, range: 2.5, wind: 0.11, dur: 0.46, lock: 0.52, knock: 0.35 }
  ];
  const A = { idx: 0, last: -9, lockUntil: 0, sw: null, twist: 0 };
  const COMBO_GAP = 0.75, MAXT = 3;
  const dirOf = function (h) { return { x: Math.sin(h), z: Math.cos(h) }; };
  function busy() { return !!(J.Lock29 && J.Lock29.on) || !Co.canAct(); }
  P.attack = function () {
    if (!P.on) return false;
    if (busy() || P.clock < A.lockUntil || D.t > 0) return false;
    if (P.clock - A.last > COMBO_GAP) A.idx = 0;
    const def = HITS[A.idx];
    let dir = dirOf(Player.heading);
    try { const aim = Co.aim(); if (Co.useCamAim()) dir = { x: aim.dir.x, z: aim.dir.z }; else if (aim.target) { const d = Math.hypot(aim.target.pos.x - Player.pos.x, aim.target.pos.z - Player.pos.z); if (d <= 5.5) dir = { x: aim.dir.x, z: aim.dir.z }; } } catch (e) { }
    Player.heading = Math.atan2(dir.x, dir.z); if (Player.model) Player.model.rotation.y = Player.heading;
    A.sw = { t: 0, def: def, dir: dir, hit: false, idx: A.idx };
    A.lockUntil = P.clock + def.lock; A.last = P.clock; A.idx = (A.idx + 1) % HITS.length;
    Co.cd['none:basic'] = def.lock;   // dipakai HUD dan quest "serang dengan ATK" lama (K.cast membaca cd ini)
    P.stats.swings++;
    try { R.Audio.effect('basic', 'earth', 'basic'); } catch (e) { }
    return true;
  };
  function strike(sw) {
    const def = sw.def, pp = Player.pos; let hits = 0;
    const cx = pp.x + sw.dir.x * 1.0, cz = pp.z + sw.dir.z * 1.0;
    for (const m of R.Monsters.list) {
      if (hits >= MAXT) break;
      if (m.dead || m.released || (R.Arena.active && !m.arenaEnemy)) continue;
      const dx = m.pos.x - pp.x, dz = m.pos.z - pp.z, d = Math.hypot(dx, dz), rad = m.radius || 0.6;
      if (d > def.range + rad) continue;
      const facing = (dx * sw.dir.x + dz * sw.dir.z) / Math.max(0.001, d);
      if (d > rad + 0.7 && facing < 0.4) continue;       // kerucut ±66° kecuali sudah menempel
      const sk = (def.knock && !(m.def && m.def.boss)) ? { knock: def.knock } : null;
      R.Monsters.hurt(m, Co.dmg(def.mul), 'physical', sk, { x: pp.x, z: pp.z });
      hits++;
      try { R.FX.burst({ x: m.pos.x, y: (m.pos.y || 0) + 1.0, z: m.pos.z }, 0xe8dcc0, def.knock ? 9 : 5, 3, 0.25); } catch (e) { }
    }
    if (hits) { P.stats.hits += hits; try { R.Audio.effect('hit'); } catch (e) { } }
    else { try { R.FX.burst({ x: cx, y: pp.y + 0.9, z: cz }, 0xcfc6b0, 2, 1.2, 0.18); } catch (e) { } }
    sw.hits = hits;
  }
  const ease = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  function pose(dt) {
    const pr = Player.parts; if (!pr || !pr.armR) return;
    const sw = A.sw;
    if (sw) {
      const def = sw.def, t = sw.t, hitT = def.wind;
      let arm, back;     // arm = sudut lengan pemukul; back = lengan satunya
      if (t < hitT) { const k = ease(t / hitT); arm = 0.55 * k; back = -0.2 * k; A.twist = 0.12 * k; }                         // tarik ke belakang (antisipasi)
      else if (t < hitT + 0.08) { const k = ease((t - hitT) / 0.08); arm = 0.55 + (-1.6 - 0.55) * k; back = -0.2 + 0.5 * k; A.twist = 0.12 - 0.38 * k; }   // hantaman cepat
      else { const k = ease((t - hitT - 0.08) / Math.max(0.05, def.dur - hitT - 0.08)); arm = -1.6 * (1 - k); back = 0.3 * (1 - k); A.twist = -0.26 * (1 - k); }
      const mine = def.arm === 'R' ? pr.armR : pr.armL, other = def.arm === 'R' ? pr.armL : pr.armR, sgn = def.arm === 'R' ? 1 : -1;
      mine.rotation.x = arm; other.rotation.x = back;
      if (pr.body) { pr.body.rotation.y = A.twist * sgn; if (sw.idx === 2) pr.body.rotation.x = 0.16 * Math.sin(Math.min(1, t / def.dur) * Math.PI); }
      if (sw.idx === 2 && pr.legL && pr.legR) { const k = Math.sin(Math.min(1, t / def.dur) * Math.PI); pr.legL.rotation.x = -0.35 * k; pr.legR.rotation.x = 0.35 * k; }
    } else if (pr.body && (Math.abs(pr.body.rotation.y) > 0.002 || Math.abs(pr.body.rotation.x) > 0.002)) {
      const f = Math.min(1, dt * 14); pr.body.rotation.y -= pr.body.rotation.y * f; pr.body.rotation.x -= pr.body.rotation.x * f;
    }
  }

  /* ---------- Dodge ---------- */
  const D = { t: 0, dur: 0.28, dist: 3.4, dir: { x: 0, z: 1 }, back: false, cdUntil: 0, cdTotal: 1.1, mx: 0, mz: 0, lx: NaN, lz: NaN, moved: 0, ended: '' };
  function moveDir() {
    // arah gerak sesuai analog (rumus yang sama dengan Player.update); bila diam: loncat ke belakang
    try {
      if (In && In.moveMag > 0.1 && !(J.Lock29 && J.Lock29.on)) {
        const yaw = Game.camState.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
        let x = fx * In.move.y + rx * In.move.x, z = fz * In.move.y + rz * In.move.x; const l = Math.hypot(x, z) || 1; return { x: x / l, z: z / l, back: false };
      }
    } catch (e) { }
    const f = dirOf(Player.heading); return { x: -f.x, z: -f.z, back: true };
  }
  P.dodge = function () {
    if (!P.on) return false;
    if (busy()) { P.fail = 'busy'; return false; }
    if (D.t > 0) { P.fail = 'dodging'; return false; }
    if (P.clock < D.cdUntil) { P.fail = 'cooldown'; return false; }
    if (!Player.grounded || Player.swimming) { P.fail = 'air/swim g=' + Player.grounded; return false; }
    P.fail = '';
    const d = moveDir();
    D.dir = { x: d.x, z: d.z }; D.back = d.back; D.t = D.dur; D.moved = 0; D.ended = '';
    D.cdUntil = P.clock + D.cdTotal; A.sw = null; A.lockUntil = Math.min(A.lockUntil, P.clock);
    if (!d.back) { Player.heading = Math.atan2(d.x, d.z); if (Player.model) Player.model.rotation.y = Player.heading; }
    St.iframe = Math.max(St.iframe, 0.26);
    P.stats.dodges++;
    try { R.FX.burst({ x: Player.pos.x, y: Player.pos.y + 0.15, z: Player.pos.z }, 0xb8a98a, 7, 2.2, 0.45); } catch (e) { }
    try { R.Audio.effect('basic', 'wind', 'basic'); } catch (e) { }
    return true;
  };
  function dodgeTick(dt) {
    const m = Player.model, pr = Player.parts;
    if (D.t <= 0) return;
    const k = 1 - D.t / D.dur, k1 = Math.min(1, k + dt / D.dur);   // 0..1
    const F = function (x) { return 2 * x - x * x; };               // integral profil kecepatan menurun: total jarak tepat = dist, tidak bergantung dt
    const step = D.dist * (F(k1) - F(k)), nsub = Math.max(1, Math.ceil(step / 0.3)), sx = D.dir.x * step / nsub, sz = D.dir.z * step / nsub;
    const wmin = (J.Config && J.Config.walkableMin != null) ? J.Config.walkableMin : 0.2;
    for (let q = 0; q < nsub; q++) {
      const nx = Player.pos.x + sx, nz = Player.pos.z + sz, hh = Game.heightAt(nx, nz), h0 = Game.heightAt(Player.pos.x, Player.pos.z);
      if (!(hh > wmin) || Math.abs(hh - h0) > 0.9) { D.t = Math.min(D.t, 0.0001); D.ended = 'edge'; break; }   // tepi/air/tebing: berhenti, tidak menembus
      const bx = Player.pos.x, bz = Player.pos.z;
      Player.pos.x = nx; Player.pos.z = nz;
      Player.resolveCollisions(Game);
      D.moved += Math.hypot(Player.pos.x - bx, Player.pos.z - bz);
      if (Math.hypot(Player.pos.x - bx, Player.pos.z - bz) < Math.hypot(sx, sz) * 0.35) { D.t = Math.min(D.t, 0.0001); D.ended = 'wall'; break; }   // tertahan tembok/objek
    }
    Player.pos.y = Game.heightAt(Player.pos.x, Player.pos.z);
    if (m) m.position.copy(Player.pos);
    D.t -= dt;
    St.iframe = Math.max(St.iframe, D.t > 0.06 ? 0.1 : 0);   // kebal singkat selama sebagian besar gerakan
    // pose: condong ke depan (atau ke belakang) + merunduk
    const s = Math.sin(Math.min(1, k) * Math.PI);
    if (m) { m.rotation.order = 'YXZ'; m.rotation.x = (D.back ? -0.45 : 0.8) * s; }
    if (pr && pr.legL && pr.legR) { pr.legL.rotation.x = (D.back ? 0.6 : -0.7) * s; pr.legR.rotation.x = (D.back ? -0.3 : 0.5) * s; }
    if (pr && pr.armL && pr.armR) { pr.armL.rotation.x = (D.back ? 0.5 : -0.9) * s; pr.armR.rotation.x = (D.back ? 0.5 : -0.9) * s; }
    if (m) m.scale.y = 1 - 0.1 * s;
    if (k > 0.45 && !D.dust2) { D.dust2 = true; try { R.FX.burst({ x: Player.pos.x, y: Player.pos.y + 0.15, z: Player.pos.z }, 0xb8a98a, 4, 1.6, 0.35); } catch (e) { } }
    if (D.t <= 0) endDodge();
  }
  function endDodge() { D.t = 0; D.dust2 = false; const m = Player.model; if (m) { m.rotation.x = 0; m.rotation.order = 'XYZ'; m.scale.y = 1; } }

  /* ---------- sinkron mode & HUD ---------- */
  function stripArmor() { const A0 = J.Armor; if (A0 && A0.cur) { try { A0.destroy(A0.cur); } catch (e) { } A0.cur = null; A0.queue = null; } }   // tanpa aura/armor elemental sebelum awakening
  function enter() {
    P.on = true; document.body.classList.add('pre-awake');
    Co.element = 'none'; stripArmor();
    if (Co.orb) Co.orb.visible = false;
    try { document.documentElement.style.setProperty('--ec', '#d9d0bd'); if (R.UI.ready) R.UI.refreshSkills(); } catch (e) { }
    P.log.push('enter');
  }
  function exit() {
    P.on = false; document.body.classList.remove('pre-awake'); endDodge(); A.sw = null;
    if (Co.orb) Co.orb.visible = true;
    const sv = St.savedElement; const el = P.last && P.last !== 'none' && P.has(P.last) ? P.last : (sv && sv !== 'none' && P.has(sv) ? sv : P.owned() || 'fire');
    if (Co.element === 'none') { try { Co.setElement(el, false); } catch (e) { } }
    try { if (R.UI.ready) R.UI.refreshSkills(); } catch (e) { }
    P.log.push('exit:' + el);
  }
  P.sync = function () {
    const want = P.active(); if (want && !P.on) enter(); else if (!want && P.on) exit();
    if (!P.on && St.pre && Co.element && Co.element !== 'none' && !P.has(Co.element)) { const o = P.owned(); if (o) se.call(Co, o, false); }   // save V2.16 bisa menyimpan elemen yang belum dimiliki
    modeUI();
  };
  /* tombol pilihan mode + elemen terkunci di bar */
  let mBtn = null, mKey = '';
  function modeUI() {
    if (!mBtn) {
      if (!document.getElementById('hud')) return;
      const st = document.createElement('style');
      st.textContent = '#modeBtn{position:absolute;z-index:14;left:calc(env(safe-area-inset-left,0px) + 12px);bottom:calc(env(safe-area-inset-bottom,0px) + 158px);pointer-events:auto;border:1px solid #ffffff55;border-radius:999px;background:rgba(8,16,28,.7);color:#fff;font:800 11px system-ui,sans-serif;padding:6px 11px;white-space:nowrap}'
        + '@media(max-height:430px) and (orientation:landscape){#modeBtn{bottom:calc(env(safe-area-inset-bottom,0px) + 128px)}}@media(orientation:portrait){#modeBtn{bottom:calc(env(safe-area-inset-bottom,0px) + 228px)}}body.cutscene #modeBtn{display:none!important}';
      document.head.appendChild(st);
      mBtn = document.createElement('button'); mBtn.id = 'modeBtn'; mBtn.type = 'button';
      mBtn.addEventListener('pointerdown', function (ev) { ev.preventDefault(); ev.stopPropagation(); if (R.UI.modal || St.dead) return; P.setManual(!P.manual()); });
      document.getElementById('hud').appendChild(mBtn);
      if (R.UI.renderPicker) { const rp = R.UI.renderPicker; R.UI.renderPicker = function () { rp.apply(this, arguments); lockPicker(); }; }
      try { R.UI.renderPicker(); } catch (e) { }
    }
    const man = P.manual(), own = !!P.owned() || !St.pre, el = E[man ? P.last : Co.element];
    const key = man + '|' + own + '|' + Co.element + '|' + JSON.stringify(St.pre && St.pre.own);
    if (key === mKey) return; mKey = key;
    mBtn.style.display = own ? '' : 'none';
    mBtn.textContent = man ? '✊ TANPA ELEMEN · ketuk untuk Elemen' : '✨ ELEMEN: ' + (el ? el.name : '-') + ' · ketuk: Tanpa';
    mBtn.style.borderColor = man ? '#d9d0bd' : (el ? el.css : '#fff');
    try { R.UI.renderPicker(); } catch (e) { }
  }
  function lockPicker() {
    const bar = document.getElementById('elemBar'); if (!bar || !St.pre) return;
    const BY = R.UI.ebtns || {};
    for (const id in BY) if (isBase(id) && !P.has(id)) { const b = BY[id]; b.classList.add('locked'); if (b.textContent.indexOf('🔒') !== 0) b.textContent = '🔒 ' + b.textContent; }
  }
  P.state = function () { return { on: P.on, pre: St.pre ? JSON.parse(JSON.stringify(St.pre)) : null, element: Co.element, idx: A.idx, dodging: D.t > 0, stats: P.stats, log: P.log.slice(-6) }; };

  Game.register({ name: 'pre30', init: function () { setupUI(); P.sync(); }, update: function (dt) {
    P.clock += dt; setupUI(); P.sync();
    if (!P.on) return;
    if (Co.orb && Co.orb.visible) Co.orb.visible = false;
    if (Co.element !== 'none') Co.element = 'none';
    if (J.Armor && (J.Armor.cur || J.Armor.queue)) stripArmor();
    const sw = A.sw;
    if (sw) { sw.t += dt; if (!sw.hit && sw.t >= sw.def.wind + 0.04) { sw.hit = true; strike(sw); } if (sw.t >= sw.def.dur) A.sw = null; }
    if (D.t > 0) dodgeTick(dt);
    else if (!A.sw && Player.parts && Player.parts.armR) { /* animasi biasa mengembalikan pose */ }
    pose(dt);
    const b = $('btnDodge');
    if (b) { const r = Math.max(0, D.cdUntil - P.clock), cd = b.querySelector('.cd'), ct = b.querySelector('.ct'); if (cd) cd.style.height = (r > 0 ? r / D.cdTotal * 100 : 0).toFixed(0) + '%'; if (ct) ct.textContent = r > 0.05 ? String(Math.ceil(r)) : ''; }
    if (Co.cd['none:basic'] == null) Co.cd['none:basic'] = 0;
  } });

  /* ---------- Kompatibilitas quest cerita lama (TANPA mengubah story.js / story_data.js) ----------
     Quest lama c1_elem meminta "ganti elemen" dan "Skill 1". Untuk pemain tanpa elemen (P.on) objektif itu berstatus NOT APPLICABLE:
     otomatis dilewati dengan toast + penanda flag 'pre_na_*'. Pemain lama (P.on = false) -> perilaku asli 100%. */
  (function compat(n) {
    const S = J.Story;
    if (!(S && S.K && S.K.switchel && S.K.cast && S.advance)) { if ((n || 0) < 600) setTimeout(function () { compat((n || 0) + 1); }, 100); return; }
    if (S._pre30) return; S._pre30 = true;
    P.na = [];
    const na = function (q, o, r) {
      if (r.na) return; r.na = true;
      const id = q.id, idx = q.i;
      P.na.push(id + '#' + idx);
      try { S.st.flags['pre_na_' + id] = true; } catch (e) { }
      toast('Tidak berlaku: kamu belum memiliki elemen. Langkah dilewati.', 'good');
      setTimeout(function () { const cq = S.st.q[id]; if (cq && cq.s === 'active' && cq.i === idx) S.advance(id); }, 80);
    };
    const sw = S.K.switchel, swE = sw.enter, swT = sw.tick;
    sw.enter = function (q, o, r) { if (P.on) { na(q, o, r); return; } return swE.apply(this, arguments); };
    sw.tick = function (q, o, r) { if (r && r.na) return; if (P.on) { na(q, o, r); return; } return swT.apply(this, arguments); };
    const ca = S.K.cast, caE = ca.enter, caT = ca.tick;
    ca.enter = function (q, o, r) { if (P.on && o.slot !== 'basic') { na(q, o, r); return; } return caE.apply(this, arguments); };
    ca.tick = function (q, o, r) { if (r && r.na) return; if (P.on && o.slot !== 'basic') { na(q, o, r); return; } return caT.apply(this, arguments); };
  })();
  setupUI();
})();
