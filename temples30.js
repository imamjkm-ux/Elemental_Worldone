/* temples30.js - V2.11.0: SISTEM PEDESTAL & KUIL.
   Setiap kuil punya pengalaman sendiri, TANPA syarat elemen (pemain tanpa elemen / Pre-Awakening tidak pernah terkunci):
     sh_home  Kuil Elemental Kuno  -> PENGAKUAN GUARDIAN (sinematik, gerbang kuno terbuka; tanpa teka-teki)
     sh_forest Kuil Hutan          -> Roda Batu Berantai (mekanisme gigi)
     sh_snow  Kuil Salju           -> Cermin Cahaya (pantulan sinar)
     sh_vol   Kuil Vulkanik        -> Katup Tekanan (urutan panas -> sejuk)
     sh_reef  Kuil Karang          -> Gema Resonansi (urutan bunyi/cahaya) - OPSIONAL, tidak terikat quest manapun
     ped1..4  Pedestal Reruntuhan  -> Pencocokan Lambang (satu lambang per pedestal)
   Cara kerja (tidak mengubah story.js / story_data.js / akun / Firebase):
   - K.activate.enter dibungkus: hanya untuk situs di atas; situs lain 100% memakai kode lama.
   - Hasil akhir sama dengan versi lama (o.act -> S.shrineOn / activateFx / S.addProg), jadi urutan quest, flag 'sh_*' dan save lama tetap sama.
   - needEl pada objektif c4_puzzle & c4_shrines dibuang saat runtime (data di berkas tidak diubah) dan teksnya disesuaikan.
   - Progres di tengah teka-teki TIDAK disimpan (muat ulang / tutup panel = mulai ulang = pemulihan). Yang tersimpan hanya flag selesai yang sudah ada. */
(function bootTemples(n) {
  'use strict';
  const J = window.JKM, T = window.THREE;
  const S = J && J.Story;
  if (!(S && S.K && S.K.activate && S.qdef && S.qdef.c4_puzzle && S.props && S.props.sh_home && S.sitePos && S.sitePos('shrine_home') && J.Game && J.Game.register && J.Game.scene && S.C && S.C.UI)) { if ((n || 0) < 900) setTimeout(function () { bootTemples((n || 0) + 1); }, 100); return; }
  if (J.Temples) return;
  const C = S.C, G = J.Game, K = S.K, scene = G.scene, TAU = Math.PI * 2, hyp = Math.hypot;
  const VF = function () { return J.VFX; };
  const Tm = J.Temples = { v: '2.11.0', list: {}, panel: null, log: [], built: false, recog: { running: false, done: 0 } };
  const F = function () { return S.st.flags; };
  const flag = function (id) { return !!F()['sh_' + id]; };
  const toast = function (t, k) { try { C.UI.toast(t, k || 'good'); } catch (e) { } };

  /* ---------- audio sederhana (WebAudio) ---------- */
  function tone(f, dur, type, vol, when) {
    const A = C.Audio; if (!A || !A.unlock || !A.unlock() || !A.ctx || !A.sfxGain) return;
    try { const c = A.ctx, t0 = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.4)); o.connect(g); g.connect(A.sfxGain); o.start(t0); o.stop(t0 + (dur || 0.4) + 0.05); } catch (e) { }
  }
  const sfx = function (n, v) { try { if (C.Audio) C.Audio.sfx(n, v || 0.6); } catch (e) { } };

  /* ---------- panel teka-teki (DOM) ---------- */
  function css() {
    if (document.getElementById('tp30css')) return;
    const s = document.createElement('style'); s.id = 'tp30css';
    s.textContent = '#tp30{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;width:min(94vw,520px);max-height:94vh;overflow:auto;background:linear-gradient(#1b1a24f2,#12111af2);border:2px solid #b9a36a;border-radius:14px;box-shadow:0 0 0 3px #0008,0 0 40px var(--tc,#ffd37a55);color:#efe6cf;font:600 13px system-ui;padding:10px 12px;touch-action:manipulation;-webkit-user-select:none;user-select:none}'
      + '#tp30 h3{margin:0 0 2px;font:900 15px system-ui;letter-spacing:.12em;color:var(--tc,#ffd37a)}#tp30 .tpS{opacity:.85;font-size:12px;line-height:1.35;margin-bottom:6px;min-height:32px}'
      + '#tp30 .tpB{display:flex;gap:8px;justify-content:center;margin-top:8px;flex-wrap:wrap}#tp30 button{font:800 12px system-ui;color:#fff;background:#3a3550;border:1px solid #b9a36a;border-radius:9px;padding:9px 14px;min-height:40px}'
      + '#tp30 button:active{filter:brightness(1.4)}#tp30 .tpA{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;min-height:120px}'
      + '#tp30 .tpW{position:relative;width:84px;height:84px;border-radius:50%;border:3px solid #8a7a52;background:radial-gradient(#3a3a32,#22221c);transition:transform .35s}'
      + '#tp30 .tpW i{position:absolute;left:50%;top:50%;font:900 17px serif;font-style:normal;color:#c9d8a0;width:20px;margin-left:-10px;margin-top:-11px;text-align:center}'
      + '#tp30 .tpWc{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px}#tp30 .tpWc b{position:absolute;top:-9px;left:50%;margin-left:-6px;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:10px solid #ffd37a;z-index:2}'
      + '#tp30 .tpV{width:64px;height:84px;border-radius:12px 12px 8px 8px;border:2px solid #6a4a3a;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:6px;font:900 12px system-ui;transition:background .2s,transform .15s}'
      + '#tp30 .tpV.cool{background:#2a3a4a!important;border-color:#6aa7d8;color:#9fd}#tp30 .tpV.shake{animation:tpsh .4s}@keyframes tpsh{20%{transform:translateX(-6px)}60%{transform:translateX(6px)}}'
      + '#tp30 .tpP{width:70px;height:70px;border-radius:14px;border:2px solid #fff6;font:900 22px system-ui;display:flex;align-items:center;justify-content:center;opacity:.78;transition:filter .12s,opacity .12s,transform .12s}#tp30 .tpP.lit{opacity:1;filter:brightness(1.9);transform:scale(1.08)}'
      + '#tp30 .tpS2{width:92px;height:92px;border-radius:14px;border:2px solid #b9a36a;background:#23222c;font:900 36px system-ui;display:flex;align-items:center;justify-content:center}#tp30 canvas{border:2px solid #7ab8d8;border-radius:8px;background:#0c1620;touch-action:manipulation}'
      + '#tp30 .tpBar{height:6px;background:#0007;border-radius:4px;overflow:hidden;margin:4px 0}#tp30 .tpBar>div{height:100%;background:linear-gradient(90deg,#4ae0a0,#ffb52e,#ff5a2a)}#tp30 .tpOk{color:#9dffb0;font-weight:900;text-align:center;margin-top:6px}';
    document.head.appendChild(s);
  }
  function closePanel() {
    const p = Tm.panel; if (!p) return; Tm.panel = null;
    try { if (p.dispose) p.dispose(); } catch (e) { }
    if (p.el && p.el.parentNode) p.el.parentNode.removeChild(p.el);
    if (C.UI.modal === 'temple') C.UI.setModal(null);
  }
  Tm.close = closePanel;
  /* build(host, api) -> { reset(), hint:[...], dispose() }.  api.win() dipanggil saat berhasil. */
  function openPanel(def, onWin) {
    css(); closePanel();
    const el = document.createElement('div'); el.id = 'tp30'; el.style.setProperty('--tc', def.css || '#ffd37a');
    el.innerHTML = '<h3></h3><div class="tpS"></div><div class="tpA"></div><div class="tpMsg"></div><div class="tpB"><button data-a="hint">PETUNJUK</button><button data-a="reset">ULANGI</button><button data-a="close">TUTUP</button></div>';
    el.querySelector('h3').textContent = def.title; const sub = el.querySelector('.tpS'); sub.textContent = def.sub;
    document.body.appendChild(el); C.UI.setModal('temple');
    const host = el.querySelector('.tpA'), msg = el.querySelector('.tpMsg');
    const p = Tm.panel = { el: el, id: def.id, won: false, hintN: 0, host: host };
    const api = { win: function () { if (p.won) return; p.won = true; msg.innerHTML = '<div class="tpOk">✔ ' + (def.okText || 'Terpecahkan') + '</div>'; sfx('levelup', 0.6); [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.5, 'sine', 0.16, i * 0.1); });
        setTimeout(function () { if (Tm.panel === p) { closePanel(); try { onWin(); } catch (e) { console.warn(e); } } }, 1100); },
      say: function (t) { msg.innerHTML = t ? '<div style="text-align:center;opacity:.9;margin-top:4px">' + t + '</div>' : ''; }, sub: function (t) { sub.textContent = t; } };
    const inst = def.build(host, api); p.inst = inst; p.dispose = inst && inst.dispose;
    el.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('button[data-a]') : null; if (!b) return; const a = b.getAttribute('data-a');
      if (a === 'close') { closePanel(); return; }
      if (a === 'reset' && !p.won) { api.say(''); if (inst && inst.reset) inst.reset(); return; }
      if (a === 'hint' && !p.won) { const h = def.hints || []; if (h.length) { api.say('💡 ' + h[Math.min(p.hintN, h.length - 1)]); p.hintN++; } }
    });
    el.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    Tm.log.push('open:' + def.id); return p;
  }
  window.addEventListener('keydown', function (e) { if (e.code === 'Escape' && Tm.panel) closePanel(); });

  /* ================= TEKA-TEKI ================= */
  const rint = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  const shuffle = function (a) { for (let i = a.length - 1; i > 0; i--) { const j = rint(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  /* --- Kuil Hutan: Roda Batu Berantai --- */
  const RUNE = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ'];
  const P_FOREST = {
    id: 'forest', title: 'RODA BATU BERANTAI', css: '#7ce8b0', okText: 'Ketiga roda sejajar. Batu bergemuruh!',
    sub: 'Ukiran: "Akar, batang, dan daun harus menunjuk satu rune yang sama." Putar sebuah roda — roda di sebelahnya ikut berputar (lebih jauh).',
    hints: ['Tujuan: rune ᚠ berada di atas (di bawah penunjuk emas) pada ketiga roda.', 'Menekan roda ke-1 memutar roda ke-1 satu langkah dan roda ke-2 dua langkah. Roda ke-3 mempengaruhi roda ke-1.', 'Salah putar? Tekan "Arah" untuk memutar mundur, atau ULANGI untuk kembali ke posisi awal.'],
    build: function (host, api) {
      const N = 6; let pos = [0, 0, 0], start = [0, 0, 0], dir = 1, rot = [0, 0, 0], moves = 0;
      const wheels = [], cells = [];
      const mv = function (i, d) { pos[i] = (pos[i] + d + 60) % N; pos[(i + 1) % 3] = (pos[(i + 1) % 3] + 2 * d + 60) % N; rot[i] += d * 60; rot[(i + 1) % 3] += 2 * d * 60; };
      for (let i = 0; i < 3; i++) {
        const c = document.createElement('div'); c.className = 'tpWc'; const w = document.createElement('div'); w.className = 'tpW';
        for (let k = 0; k < N; k++) { const r = document.createElement('i'); r.textContent = RUNE[k]; r.style.transform = 'rotate(' + (k * 60) + 'deg) translateY(-30px) rotate(' + (-k * 60) + 'deg)'; w.appendChild(r); }
        const ptr = document.createElement('b'); c.appendChild(ptr); c.appendChild(w); host.appendChild(c); wheels.push(w); cells.push(c);
        w.addEventListener('click', function () { if (api.done) return; mv(i, dir); moves++; render(); tone(180 + i * 40, 0.25, 'triangle', 0.18); sfx('rumble', 0.25); check(); });
      }
      const db = document.createElement('button'); db.textContent = 'ARAH: ↻'; db.style.alignSelf = 'center'; host.appendChild(db);
      db.addEventListener('click', function () { dir = -dir; db.textContent = 'ARAH: ' + (dir > 0 ? '↻' : '↺'); });
      function render() { for (let i = 0; i < 3; i++) wheels[i].style.transform = 'rotate(' + (-rot[i]) + 'deg)'; Tm.state = { forest: pos.slice() }; for (let i = 0; i < 3; i++) cells[i].style.filter = pos[i] === 0 ? 'drop-shadow(0 0 6px #7ce8b0)' : ''; }
      function solved() { return pos[0] === 0 && pos[1] === 0 && pos[2] === 0; }
      function check() { if (solved()) { api.done = true; api.win(); decor('forest', 1); } }
      function scramble() {
        do { pos = [0, 0, 0]; rot = [0, 0, 0]; const m = rint(3, 5); for (let k = 0; k < m; k++) mv(rint(0, 2), Math.random() < 0.5 ? 1 : -1); } while (solved());
        start = pos.slice(); const r0 = rot.slice(); rot = pos.map(function (p) { return p * 60; }); r0.length = 0;
      }
      scramble(); render();
      return { reset: function () { pos = start.slice(); rot = pos.map(function (p) { return p * 60; }); render(); }, solved: solved, press: function (i, d) { const o = dir; dir = d || 1; wheels[i].click(); dir = o; }, get pos() { return pos; } };
    }
  };

  /* --- Kuil Salju: Cermin Cahaya --- */
  const P_SNOW = {
    id: 'snow', title: 'CERMIN CAHAYA', css: '#9fe8ff', okText: 'Cahaya fajar menyentuh kristal. Es retak!',
    sub: 'Cahaya fajar masuk dari kiri bawah. Arahkan sinar ke kristal di sudut kanan atas dengan memutar cermin (sentuh cermin).',
    hints: ['Sinar berjalan lurus sampai menabrak cermin lalu memantul 90°.', 'Naikkan sinar dari baris bawah lewat kolom ke-2, lalu belokkan ke kanan di baris atas.', 'Cermin "/" membelokkan sinar yang datang dari kiri ke ATAS. Tidak semua cermin dibutuhkan.'],
    build: function (host, api) {
      const W = 5, H = 5, CS = 40, cv = document.createElement('canvas'); cv.width = W * CS; cv.height = H * CS; host.appendChild(cv); const g = cv.getContext('2d');
      const SRC = { x: 0, y: 4 }, TGT = { x: 4, y: 0 };
      const M = { '1,4': 0, '1,0': 0, '3,3': 0, '2,2': 0, '4,2': 0 };  // 0 = '\', 1 = '/'
      const need = { '1,4': 1, '1,0': 1 };
      let init = {}, path = [], hit = false;
      function trace() {
        path = []; hit = false; let x = SRC.x, y = SRC.y, dx = 1, dy = 0;
        for (let s = 0; s < 40; s++) {
          if (x < 0 || y < 0 || x >= W || y >= H) break; path.push([x, y]);
          if (x === TGT.x && y === TGT.y) { hit = true; break; }
          const k = x + ',' + y;
          if (k in M) { if (M[k]) { const t = dx; dx = -dy; dy = -t; } else { const t = dx; dx = dy; dy = t; } }  // '/' : (1,0)->(0,-1) ; '\' : (1,0)->(0,1)
          x += dx; y += dy;
        }
      }
      function draw() {
        trace(); g.clearRect(0, 0, cv.width, cv.height); g.strokeStyle = '#2a4a5a'; g.lineWidth = 1;
        for (let i = 0; i <= W; i++) { g.beginPath(); g.moveTo(i * CS, 0); g.lineTo(i * CS, H * CS); g.stroke(); g.beginPath(); g.moveTo(0, i * CS); g.lineTo(W * CS, i * CS); g.stroke(); }
        g.strokeStyle = '#ffe9a0'; g.lineWidth = 4; g.shadowColor = '#ffd060'; g.shadowBlur = 10; g.beginPath();
        g.moveTo(-4, SRC.y * CS + CS / 2); path.forEach(function (p) { g.lineTo(p[0] * CS + CS / 2, p[1] * CS + CS / 2); }); g.stroke(); g.shadowBlur = 0;
        g.fillStyle = '#ffd060'; g.beginPath(); g.arc(8, SRC.y * CS + CS / 2, 8, 0, TAU); g.fill();
        g.fillStyle = hit ? '#fff' : '#6ad0ff'; g.beginPath(); const cx = TGT.x * CS + CS / 2, cy = TGT.y * CS + CS / 2; g.moveTo(cx, cy - 16); g.lineTo(cx + 12, cy); g.lineTo(cx, cy + 16); g.lineTo(cx - 12, cy); g.closePath(); g.fill();
        for (const k in M) { const a = k.split(','), cx2 = a[0] * CS + CS / 2, cy2 = a[1] * CS + CS / 2; g.strokeStyle = '#bfefff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); if (M[k]) { g.moveTo(cx2 - 15, cy2 + 15); g.lineTo(cx2 + 15, cy2 - 15); } else { g.moveTo(cx2 - 15, cy2 - 15); g.lineTo(cx2 + 15, cy2 + 15); } g.stroke(); }
        Tm.state = { snow: { M: Object.assign({}, M), hit: hit } };
      }
      cv.addEventListener('click', function (e) {
        if (api.done) return; const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * W), y = Math.floor((e.clientY - r.top) / r.height * H), k = x + ',' + y;
        if (!(k in M)) return; M[k] = M[k] ? 0 : 1; tone(700 + (M[k] ? 120 : 0), 0.18, 'triangle', 0.15); draw();
        if (hit) { api.done = true; api.win(); decor('snow', 1); }
      });
      function scramble() { do { for (const k in M) M[k] = Math.random() < 0.5 ? 1 : 0; trace(); } while (hit); init = Object.assign({}, M); }
      scramble(); draw();
      return { reset: function () { for (const k in init) M[k] = init[k]; draw(); }, toggle: function (x, y) { const k = x + ',' + y; if (k in M) { M[k] = M[k] ? 0 : 1; draw(); if (hit && !api.done) { api.done = true; api.win(); decor('snow', 1); } } }, get hit() { return hit; }, need: need };
    }
  };

  /* --- Kuil Vulkanik: Katup Tekanan --- */
  const P_VOL = {
    id: 'vol', title: 'KATUP TEKANAN', css: '#ff9a5a', okText: 'Tekanan stabil. Kawah menjadi tenang!',
    sub: 'Plakat: "Dinginkan dari yang paling membara hingga yang paling sejuk." Sentuh katup menurut panasnya sebelum tekanan penuh. Salah urutan = uap membuang tekanan, ulangi tanpa luka.',
    hints: ['Angka derajat di setiap katup menunjukkan panasnya. Mulai dari angka TERBESAR.', 'Warna katup juga petunjuk: merah tua = paling panas, jingga = sedang, kuning = lebih sejuk.', 'Tekanan penuh atau salah urutan hanya mengacak ulang panas katup. Tidak ada kerusakan.'],
    build: function (host, api) {
      const NV = 5, LIM = 22; let heat = [], order = [], step = 0, t = 0, timer = null, started = false;
      const bar = document.createElement('div'); bar.className = 'tpBar'; bar.style.width = '100%'; const fill = document.createElement('div'); bar.appendChild(fill);
      const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:7px;justify-content:center;flex-wrap:wrap;width:100%'; host.style.flexDirection = 'column'; host.appendChild(row); host.appendChild(bar);
      const vs = [];
      for (let i = 0; i < NV; i++) { const v = document.createElement('div'); v.className = 'tpV'; v.addEventListener('click', function () { press(i); }); row.appendChild(v); vs.push(v); }
      function col(h) { const k = (h - 200) / 600; return 'linear-gradient(#' + (k > 0.66 ? 'ff3a1a' : k > 0.33 ? 'ff8a2a' : 'ffd23a') + ',#3a1a10)'; }
      function roll() {
        const pool = [260, 340, 430, 520, 610, 700, 780]; heat = shuffle(pool).slice(0, NV); order = heat.map(function (h, i) { return i; }).sort(function (a, b) { return heat[b] - heat[a]; }); step = 0; t = 0; started = false;
        vs.forEach(function (v, i) { v.classList.remove('cool', 'shake'); v.style.background = col(heat[i]); v.innerHTML = '<span style="font-size:20px">♨</span>' + heat[i] + '°'; }); fill.style.width = '0%'; Tm.state = { vol: { heat: heat.slice(), order: order.slice(), step: 0 } };
      }
      function start() { if (started) return; started = true; clearInterval(timer); timer = setInterval(function () { if (api.done) return; t += 0.2; fill.style.width = Math.min(100, t / LIM * 100) + '%'; if (t >= LIM) fail('Tekanan penuh! Uap dilepas. Panas katup berubah.'); }, 200); }
      function fail(m) { clearInterval(timer); started = false; vs.forEach(function (v) { v.classList.add('shake'); }); api.say(m); sfx('boom', 0.35); tone(110, 0.5, 'sawtooth', 0.15); const p = S.sitePos('v_shrine'); if (p) VF().burst(p.x, p.y + 2, p.z, { n: 18, speed: 4, life: 0.8, s0: 0.8, s1: 0.1, c0: 0xdddddd, c1: 0x888888 }); setTimeout(function () { if (!api.done) roll(); }, 650); }
      function press(i) {
        if (api.done || vs[i].classList.contains('cool')) return; start();
        if (i !== order[step]) { fail('Salah urutan! Katup yang lebih panas harus didinginkan dulu.'); return; }
        vs[i].classList.add('cool'); vs[i].style.background = ''; tone(300 + step * 90, 0.3, 'triangle', 0.18); sfx('zap', 0.25); step++; Tm.state.vol.step = step; decorStep('vol', step);
        if (step >= NV) { api.done = true; clearInterval(timer); api.win(); decor('vol', 1); }
      }
      roll();
      return { reset: function () { clearInterval(timer); started = false; roll(); decorStep('vol', 0); }, dispose: function () { clearInterval(timer); }, press: press, get order() { return order; } };
    }
  };

  /* --- Kuil Karang: Gema Resonansi --- */
  const NOTES = [{ f: 330, c: '#ff7a7a', s: '◆' }, { f: 392, c: '#ffd35a', s: '●' }, { f: 440, c: '#5ad8ff', s: '▲' }, { f: 523, c: '#9a7aff', s: '■' }];
  const P_REEF = {
    id: 'reef', title: 'GEMA RESONANSI', css: '#5ad0ff', okText: 'Karang bergema. Kuil menyala kembali!',
    sub: 'Karang kuno menyanyikan urutan nada. Dengarkan (dan lihat cahayanya), lalu ulangi. Tiga lagu, makin panjang.',
    hints: ['Tombol DENGARKAN memutar urutan lagi kapan saja.', 'Cahaya di setiap pad juga menunjukkan urutan, jadi suara tidak wajib.', 'Salah nada? Lagu yang sama diulang. Tidak ada hukuman.'],
    build: function (host, api) {
      const LENS = [3, 4, 5]; let round = 0, seq = [], idx = 0, busy = false, alive = true; const pads = []; const timers = [];
      host.style.flexDirection = 'column'; const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;justify-content:center'; host.appendChild(row);
      const lbl = document.createElement('div'); lbl.style.cssText = 'text-align:center;font-size:12px;opacity:.85'; host.appendChild(lbl); const lb = document.createElement('button'); lb.textContent = '🔊 DENGARKAN'; host.appendChild(lb);
      NOTES.forEach(function (n, i) { const p = document.createElement('div'); p.className = 'tpP'; p.style.background = n.c; p.textContent = n.s; p.addEventListener('click', function () { tap(i); }); row.appendChild(p); pads.push(p); });
      lb.addEventListener('click', function () { play(); });
      const later = function (fn, ms) { const id = setTimeout(function () { if (alive) fn(); }, ms); timers.push(id); };
      function flash(i, ms) { pads[i].classList.add('lit'); tone(NOTES[i].f, 0.45, 'sine', 0.22); decorPad(i); later(function () { pads[i].classList.remove('lit'); }, ms || 380); }
      function newRound() { seq = []; for (let k = 0; k < LENS[round]; k++) seq.push(rint(0, 3)); idx = 0; lbl.textContent = 'Lagu ' + (round + 1) + ' dari ' + LENS.length + ' (' + seq.length + ' nada)'; Tm.state = { reef: { round: round, seq: seq.slice() } }; later(play, 500); }
      function play() { if (api.done) return; busy = true; idx = 0; seq.forEach(function (n, k) { later(function () { flash(n, 380); }, 300 + k * 650); }); later(function () { busy = false; }, 300 + seq.length * 650); }
      function tap(i) {
        if (api.done || busy) return; flash(i, 220);
        if (i !== seq[idx]) { api.say('Nada sumbang. Dengarkan lagi...'); sfx('hurt', 0.2); idx = 0; later(play, 700); return; }
        idx++; if (idx >= seq.length) { round++; if (round >= LENS.length) { api.done = true; api.win(); decor('reef', 1); } else { api.say('Benar! Lagu berikutnya.'); busy = true; later(function () { api.say(''); newRound(); }, 900); } }
      }
      newRound();
      return { reset: function () { timers.forEach(clearTimeout); timers.length = 0; round = 0; busy = false; newRound(); }, dispose: function () { alive = false; timers.forEach(clearTimeout); }, tap: tap, get seq() { return seq; }, get busy() { return busy; } };
    }
  };

  /* --- Pedestal: Pencocokan Lambang --- */
  const SYM = [{ id: 'api', n: 'API', e: '🔥', c: '#ff5a2a' }, { id: 'air', n: 'AIR', e: '💧', c: '#3ba7ff' }, { id: 'tanah', n: 'TANAH', e: '⛰️', c: '#b08a4a' }, { id: 'angin', n: 'ANGIN', e: '🌀', c: '#8fe3b8' }];
  const PED_DESC = ['merah membara', 'biru jernih', 'cokelat tanah', 'hijau berembus'];
  function pedPanel(k) {
    return {
      id: 'ped' + (k + 1), title: 'LAMBANG PEDESTAL ' + (k + 1), css: SYM[k].c, okText: 'Pedestal bergema selaras!',
      sub: 'Setiap pedestal mengenali satu lambang: yang warnanya sama dengan kristalnya (' + PED_DESC[k] + '). Pilih lambang yang tepat.',
      hints: ['Lihat kristal di atas pedestal ini: warnanya adalah ' + PED_DESC[k] + '.', 'Urutan ukiran: API, AIR, TANAH, ANGIN. Pedestal ini adalah yang ke-' + (k + 1) + ' → ' + SYM[k].n + '.'],
      build: function (host, api) {
        const tiles = shuffle(SYM.map(function (s, i) { return i; }));
        tiles.forEach(function (i) { const s = SYM[i], b = document.createElement('div'); b.className = 'tpS2'; b.style.borderColor = s.c; b.innerHTML = '<div style="text-align:center">' + s.e + '<div style="font:800 11px system-ui;color:' + s.c + '">' + s.n + '</div></div>';
          b.addEventListener('click', function () { if (api.done) return; if (i === k) { api.done = true; api.win(); decor('ped' + (k + 1), 1); } else { api.say('Pedestal bergetar sumbang... lambang itu bukan miliknya.'); tone(120, 0.5, 'sawtooth', 0.16); b.style.opacity = 0.35; } }); host.appendChild(b); });
        Tm.state = { ped: k };
        return { reset: function () { Array.prototype.forEach.call(host.children, function (c) { c.style.opacity = 1; }); }, pick: function (i) { const el = host.children[tiles.indexOf(i)]; if (el) el.click(); } };
      }
    };
  }

  /* ================= PENGAKUAN GUARDIAN (kuil pertama) ================= */
  const home = { gate: null, pend: null, shown: false };
  function buildGate() {
    const p = S.sitePos('shrine_home'); if (!p) return;
    let dx = -p.x, dz = -p.z, l = hyp(dx, dz) || 1; dx /= l; dz /= l;                    // arah gerbang: menuju pusat dunia
    const gx = p.x + dx * 6.2, gz = p.z + dz * 6.2, gy = G.heightAt(gx, gz);
    const H = S.H, grp = new T.Group(); grp.position.set(gx, gy, gz); grp.rotation.y = Math.atan2(dx, dz);   // sumbu +z lokal = menjauhi kuil
    const stone = H.mat(0x7c766a), dark = H.mat(0x5a554c), gold = H.mat(0xb89a4a, 0x2a2008);
    [-2.2, 2.2].forEach(function (x) { H.mesh('box', stone, 1.0, 5.4, 1.0, x, 2.2, 0, grp); H.mesh('box', dark, 1.3, 0.5, 1.3, x, -0.1, 0, grp); H.mesh('box', gold, 1.15, 0.22, 1.15, x, 4.9, 0, grp); H.mesh('octa', H.mat(0x9a948a), 0.4, 0.4, 0.4, x, 5.4, 0, grp); });
    H.mesh('box', stone, 5.9, 0.8, 1.2, 0, 5.0, 0, grp); H.mesh('box', gold, 5.9, 0.16, 1.25, 0, 4.58, 0, grp);
    const embMat = H.glow(0xffd37a, 0.25), emb = H.mesh('torus', embMat, 0.95, 0.95, 0.95, 0, 3.7, -0.62, grp); const core = H.mesh('octa', H.glow(0xfff1c0, 0.3), 0.36, 0.5, 0.36, 0, 3.7, -0.62, grp);
    const rays = []; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; const r = H.mesh('box', H.glow(0xffd37a, 0.2), 0.06, 0.7, 0.06, Math.sin(a) * 0.85, 3.7 + Math.cos(a) * 0.85, -0.62, grp); r.rotation.z = -a; rays.push(r); }
    const lm = H.mat(0x6e685c), L = new T.Group(), R = new T.Group(); L.position.set(-2.2 + 0.5, 0, 0.05); R.position.set(2.2 - 0.5, 0, 0.05); grp.add(L); grp.add(R);
    H.mesh('box', lm, 1.7, 3.3, 0.35, 0.85, 1.65, 0, L); H.mesh('box', gold, 1.5, 0.12, 0.38, 0.85, 3.0, 0, L); H.mesh('box', gold, 0.12, 2.4, 0.38, 0.85, 1.65, 0, L);
    H.mesh('box', lm, 1.7, 3.3, 0.35, -0.85, 1.65, 0, R); H.mesh('box', gold, 1.5, 0.12, 0.38, -0.85, 3.0, 0, R); H.mesh('box', gold, 0.12, 2.4, 0.38, -0.85, 1.65, 0, R);
    scene.add(grp);
    const cols = []; // dua pilar + dua daun pintu; daun pintu menutup celah
    const wx = function (lx, lz) { const c = Math.cos(grp.rotation.y), s = Math.sin(grp.rotation.y); return [gx + lx * c + lz * s, gz - lx * s + lz * c]; };
    [-2.2, 2.2].forEach(function (x) { const w = wx(x, 0); cols.push(H.addCol(w[0], w[1], 0.8)); });
    const doorCols = [-1.1, 1.1].map(function (x) { const w = wx(x, 0); return H.addCol(w[0], w[1], 1.1); });
    const gt = home.gate = { g: grp, L: L, R: R, emb: emb, core: core, rays: rays, embMat: embMat, open: 0, target: 0, doorCols: doorCols, glow: 0.25, p: { x: gx, z: gz, y: gy }, dir: { x: dx, z: dz }, wx: wx };
    gt.set = function (open, instant) { gt.target = open ? 1 : 0; if (instant) { gt.open = gt.target; gt.apply(); } };
    gt.apply = function () { const a = gt.open * 1.7; L.rotation.y = -a; R.rotation.y = a; const blocked = gt.open < 0.85; doorCols.forEach(function (c) { const i = G.colliders.indexOf(c); if (blocked && i < 0) G.colliders.push(c); else if (!blocked && i >= 0) G.colliders.splice(i, 1); }); };
    gt.apply();
  }
  function gateTick(dt, t) {
    const gt = home.gate; if (!gt) return;
    const want = flag('sh_home') ? 1 : 0;
    if (!Tm.recog.running && gt.target !== want) gt.set(want === 1, true);
    if (gt.open !== gt.target) { const d = gt.target - gt.open; gt.open += Math.sign(d) * Math.min(Math.abs(d), dt * 0.45); gt.apply(); }
    const glowT = Tm.recog.running ? Tm.recog.glow : (want ? 0.55 : 0.18 + 0.1 * Math.sin(t * 2));
    gt.glow += (glowT - gt.glow) * Math.min(1, dt * 4); gt.embMat.opacity = gt.glow; gt.core.material.opacity = gt.glow * 0.9; gt.emb.rotation.z += dt * (0.3 + gt.glow * 2); gt.rays.forEach(function (r) { r.material.opacity = gt.glow * 0.8; });
  }
  function recogDef() {
    const gt = home.gate, p = S.sitePos('shrine_home'); if (!gt || !p) return null;
    const dx = gt.dir.x, dz = gt.dir.z, sx = -dz, sz = dx, gX = dx * 6.2, gZ = dz * 6.2;
    const v = function (a, b, c) { return [gX + dx * a + sx * b, c, gZ + dz * a + sz * b]; };
    const emblemFx = function (n) { const w = gt.wx(0, -0.6), v2 = VF(); if (!v2) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU; v2.emit({ x: w[0] + Math.cos(a) * 0.9, y: gt.p.y + 3.7 + Math.sin(a) * 0.9, z: w[1] + Math.sin(a * 0.0) * 0, vx: 0, vy: 0.5, vz: 0, life: 1.1, s0: 0.4, s1: 0.04, c0: 0xffd37a, c1: 0xffffff }); } };
    const nexusStream = function (k) { const P = C.Player.pos, v2 = VF(); if (!v2) return; for (let i = 0; i < 3; i++) { const a = Math.random() * TAU, r = 1.2 + Math.random() * 0.6; v2.emit({ x: P.x + Math.cos(a) * r, y: P.y + 0.3 + Math.random() * 1.6, z: P.z + Math.sin(a) * r, vx: -Math.cos(a) * 1.4 + dx * 3.2, vy: 0.9, vz: -Math.sin(a) * 1.4 + dz * 3.2, life: 1.1, s0: 0.45, s1: 0.04, c0: 0x8fe0ff, c1: 0xffe9b0 }); } };
    return { mood: 'calm', aura: true, shots: [
      { d: 4.2, o: 'sp:shrine_home', cam: { a: v(15, 4, 3.4), b: v(10, 2, 3.2), la: v(0, 0, 3.6), lb: v(0, 0, 3.7) }, sub: ['NARATOR', 'Lambang Guardian di gerbang kuno bergetar saat kau mendekat...'], sfx: 'charge', on: function () { Tm.recog.glow = 0.5; S.chime(294); }, each: function (k) { Tm.recog.glow = 0.5 + k * 0.4; if (Math.random() < 0.5) emblemFx(1); } },
      { d: 4.6, o: 'p', cam: { orb: { a0: 0.4, a1: 2.6, r: 4.4, h: 2.1, lh: 1.3 } }, sub: ['NARATOR', 'Energi Nexus di dalam tubuhmu terdeteksi. Cahaya purba mengalir mengikuti denyutnya.'], on: function () { S.chime(392); const P = C.Player.pos; VF().ringWave(P.x, P.z, 1, 8, 0x8fe0ff, 1.4); }, each: function (k) { Tm.recog.glow = 0.9; nexusStream(k); } },
      { d: 5.2, o: 'sp:shrine_home', cam: { a: v(8, 3, 4.6), b: v(5.6, 1, 4.1), la: v(0, 0, 3.8), lb: v(0, 0, 3.9) }, sub: ['GERBANG KUNO', 'Garis keturunan Guardian... dikenali. Selamat datang kembali, Penjaga.'], sfx: 'rumble', shake: 0.2, on: function () { Tm.recog.glow = 1; sfx('crack', 0.5); }, each: function (k) { Tm.recog.glow = 1; if (k > 0.35) gt.target = 1; if (Math.random() < 0.6) emblemFx(2); } },
      { d: 3.8, o: 'sp:shrine_home', cam: { a: v(9, 12, 7), b: v(7, 9, 5), la: v(-2, 0, 2.8), lb: v(-2, 0, 2.2) }, sub: ['NARATOR', 'Mekanisme kuno terbangun. Gerbang terbuka, dan kuil menyambutmu.'], on: function () { VF().flash('#fff', 0.2, 0.4); S.shake(0.2, 0.6); S.chime(523); gt.target = 1; const w = gt.wx(0, 0); VF().ringWave(w[0], w[1], 1, 10, 0xffd37a, 1.2); VF().burst(w[0], gt.p.y + 3, w[1], { n: 40, speed: 6, life: 1.2, s0: 0.9, s1: 0.05, c0: 0xffd37a, c1: 0xffffff }); }, each: function () { Tm.recog.glow = 1; } }
    ], fin: function () { gt.set(true, true); Tm.recog.glow = 0.55; } };
  }
  function runRecognition(done) {
    if (Tm.recog.running || S.busy() || !home.gate) return false;
    const def = recogDef(); if (!def) return false;
    Tm.recog.running = true; Tm.recog.glow = 0.4; Tm.recog.started = (Tm.recog.started || 0) + 1;
    S.defCut('guardian_recog', def);
    S.cutscene('guardian_recog', function () { Tm.recog.running = false; Tm.recog.done++; home.gate.set(true, true); try { done(); } catch (e) { console.warn(e); } });
    return true;
  }

  /* ================= DEKORASI TEMA PER KUIL ================= */
  const dec = {};
  function buildDecor() {
    const H = S.H;
    const mk = function (site, fn) { const p = S.sitePos(site); if (!p) return null; const g = new T.Group(); g.position.set(p.x, p.y, p.z); fn(g, p); scene.add(g); return g; };
    // Hutan: tiga roda batu bertulis rune + sulur
    dec.forest = { k: 0,  }; dec.forest.g = mk('f_shrine', function (g) { dec.forest.wh = []; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5, x = Math.cos(a) * 5.4, z = Math.sin(a) * 5.4; const w = new T.Group(); w.position.set(x, 1.6, z); w.rotation.y = -a + Math.PI / 2; const d = H.mesh('torus', H.mat(0x6a7a58, 0x0a1a08), 1.5, 1.5, 1.5, 0, 0, 0, w); H.mesh('cyl', H.mat(0x5a6a48), 0.9, 0.35, 0.9, 0, 0, 0, w).rotation.x = Math.PI / 2; const gl = H.mesh('torus', H.glow(0x7ce8b0, 0.1), 1.2, 1.2, 1.2, 0, 0, 0.1, w); g.add(w); H.mesh('box', H.mat(0x4a4a40), 0.6, 1.6, 0.6, x, 0.8, z, g); dec.forest.wh.push({ w: w, gl: gl, d: d }); } for (let i = 0; i < 6; i++) { const a = i * TAU / 6, m = H.mesh('box', H.mat(0x3f7a3a), 0.5, 0.2, 0.5, Math.cos(a) * 3.3, 0.15, Math.sin(a) * 3.3, g); m.rotation.y = a; } });
    // Salju: tiga cermin es berdiri + pilar kristal
    dec.snow = { k: 0,  }; dec.snow.g = mk('s_shrine', function (g) { dec.snow.mi = []; for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 1.1, x = Math.cos(a) * 5.2, z = Math.sin(a) * 5.2; const m = H.mesh('box', H.glow(0x6fc4ff, 0.3), 1.7, 2.4, 0.12, x, 1.9, z, g); m.rotation.y = -a + Math.PI / 2 + 0.6; H.mesh('box', H.mat(0xcfe8f5, 0x203040), 0.3, 1.0, 0.3, x, 0.5, z, g); dec.snow.mi.push(m); } for (let i = 0; i < 5; i++) { const a = i * TAU / 5, c = H.mesh('cone', H.mat(0xbfe6ff, 0x1a3a50), 0.4, 1.4 + (i % 2), 0.4, Math.cos(a) * 3.6, 0.7, Math.sin(a) * 3.6, g); c.rotation.z = 0.15 * (i % 2 ? 1 : -1); } dec.snow.beam = H.mesh('cyl', H.glow(0xfff0b0, 0), 0.07, 6, 0.07, 2.6, 2.2, 0, g); dec.snow.beam.rotation.z = Math.PI / 2; });
    // Vulkanik: lima katup uap
    dec.vol = { k: 0, steam:0 }; dec.vol.g = mk('v_shrine', function (g) { dec.vol.vt = []; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3, x = Math.cos(a) * 5.0, z = Math.sin(a) * 5.0; H.mesh('cyl', H.mat(0x3a2a26), 0.55, 0.9, 0.55, x, 0.45, z, g); const gl = H.mesh('cyl', H.glow(0xff5a2a, 0.6), 0.42, 0.16, 0.42, x, 0.95, z, g); dec.vol.vt.push({ gl: gl, x: x, z: z, on: true }); } });
    // Karang: empat tiang karang berpendar
    dec.reef = { k: 0,  }; dec.reef.g = mk('r_shrine', function (g) { dec.reef.pd = []; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4, x = Math.cos(a) * 4.8, z = Math.sin(a) * 4.8; H.mesh('cone', H.mat(0xd86a8a, 0x2a0a18), 0.55, 2.0 + i * 0.4, 0.55, x, 1.0 + i * 0.2, z, g); const o = H.mesh('sph', H.glow(parseInt(NOTES[i].c.slice(1), 16), 0.45), 0.34, 0.34, 0.34, x, 2.3 + i * 0.4, z, g); dec.reef.pd.push(o); } });
    // Pedestal: cincin tanah bercahaya + lambang di alas
    [['ped1', 'f_ped1', 0xff5a2a], ['ped2', 'f_ped2', 0x3ba7ff], ['ped3', 'f_ped3', 0xb08a4a], ['ped4', 'f_ped4', 0x8fe3b8]].forEach(function (a) { dec[a[0]] = { k: 0 }; dec[a[0]].g = mk(a[1], function (g) { dec[a[0]].r = H.mesh('torus', H.glow(a[2], 0.15), 1.2, 1.2, 1.2, 0, 0.12, 0, g); dec[a[0]].r.rotation.x = Math.PI / 2; H.mesh('box', H.glow(a[2], 0.5), 0.5, 0.05, 0.5, 0, 1.22, 0.47, g); }); });
    Object.keys(dec).forEach(function (id) { if (dec[id].g) dec[id].k = (id.indexOf('ped') === 0 ? flag(id) : flag('sh_' + id)) ? 1 : 0; });
  }
  function decor(id, v) { const d = dec[id]; if (d) d.k = v; }
  function decorStep(id, st) { const d = dec[id]; if (!d || !d.vt) return; }
  function decorPad(i) { const d = dec.reef; if (!d || !d.pd[i]) return; d.pd[i].material.opacity = 1; d.pd[i].scale.setScalar(0.55); d.flash = i; d.ft = 0.4; }
  function decorTick(dt, t) {
    const pp = C.Player.pos;
    for (const id in dec) { const d = dec[id]; if (!d.g) continue; const near = hyp(pp.x - d.g.position.x, pp.z - d.g.position.z) < 160; d.g.visible = near; if (!near) continue;
      if (id === 'forest') d.wh.forEach(function (w, i) { w.w.rotation.z += dt * (d.k ? 0.5 : 0.05) * (i % 2 ? 1 : -1); w.gl.material.opacity = d.k ? 0.55 : 0.1; });
      else if (id === 'snow') { d.mi.forEach(function (m, i) { m.material.opacity = d.k ? 0.4 + 0.15 * Math.sin(t * 2 + i) : 0.22; }); d.beam.material.opacity = d.k ? 0.5 : 0; }
      else if (id === 'vol') { d.vt.forEach(function (v, i) { v.gl.material.opacity = d.k ? 0.15 : 0.5 + 0.3 * Math.sin(t * 3 + i); v.gl.material.color.setHex(d.k ? 0x6aa7d8 : 0xff5a2a); }); d.steam -= dt; if (!d.k && d.steam <= 0 && VF()) { d.steam = 0.5; const v = d.vt[(Math.random() * 5) | 0], p = d.g.position; VF().emit({ x: p.x + v.x, y: p.y + 1.2, z: p.z + v.z, vx: 0, vy: 2.2, vz: 0, life: 1.4, s0: 0.5, s1: 0.1, c0: 0xcccccc, c1: 0x777777 }); } }
      else if (id === 'reef') d.pd.forEach(function (o, i) { const f = d.ft > 0 && d.flash === i; o.material.opacity = f ? 1 : (d.k ? 0.75 : 0.35 + 0.15 * Math.sin(t * 2 + i)); o.scale.setScalar(f ? 0.55 : 0.34); if (i === 3 && d.ft > 0) d.ft -= dt; });
      else if (d.r) d.r.material.opacity = d.k ? 0.7 : 0.12 + 0.06 * Math.sin(t * 2);
    }
  }

  /* ================= TEMA & PEMASANGAN KE QUEST ================= */
  const KUIL = {
    f_shrine: { panel: P_FOREST, label: 'PUTAR RODA BATU', decor: 'forest' },
    s_shrine: { panel: P_SNOW, label: 'ARAHKAN CERMIN', decor: 'snow' },
    v_shrine: { panel: P_VOL, label: 'BUKA KATUP', decor: 'vol' },
    f_ped1: { ped: 0, label: 'SENTUH LAMBANG' }, f_ped2: { ped: 1, label: 'SENTUH LAMBANG' }, f_ped3: { ped: 2, label: 'SENTUH LAMBANG' }, f_ped4: { ped: 3, label: 'SENTUH LAMBANG' }
  };
  Tm.KUIL = KUIL;
  const origEnter = K.activate.enter;
  K.activate.enter = function (q, o, r) {
    if (o.at === 'shrine_home') {
      const p = S.sitePos(o.at); if (!p) return origEnter.apply(this, arguments);
      r.id = q.id + ':' + q.i; home.pend = { q: q, o: o, p: p, id: r.id };
      const fin = function () { if (o.act) o.act(q); S.activateFx(p, o.color || 0xffd37a); S.addProg(q, 1); };
      S.addInter({ id: r.id, x: p.x, z: p.z, realm: p.realm || null, r: o.ir || 6, label: 'PERLIHATKAN LAMBANG', fn: function () { runRecognition(fin); } });
      home.pend.fin = fin; return;
    }
    const kd = KUIL[o.at]; if (!kd) return origEnter.apply(this, arguments);
    const p = S.sitePos(o.at); if (!p) return;
    r.id = q.id + ':' + q.i;
    S.addInter({ id: r.id, x: p.x, z: p.z, realm: p.realm || null, r: o.ir || 5, label: kd.label, fn: function () {
      const def = kd.panel || pedPanel(kd.ped);
      openPanel(def, function () { if (o.act) o.act(q); S.activateFx(p, o.color || 0xffe08a); S.addProg(q, 1); });
    } });
  };
  const origExit = K.activate.exit;
  K.activate.exit = function (q, o, r) { if (o.at === 'shrine_home') home.pend = null; return origExit.apply(this, arguments); };

  /* teks quest: buang syarat elemen (data berkas tidak diubah, hanya objek di memori) */
  function patchQuests() {
    const pd = S.qdef.c4_puzzle, ps = S.qdef.c4_shrines, pr = S.qdef.c4_ruins, hm = S.qdef.c2_shrine;
    if (pd) { pd.desc = 'Setiap pedestal di reruntuhan mengenali satu lambang. Cocokkan lambang yang tepat pada keempat pedestal, sesuai urutan ukiran: Api, Air, Tanah, Angin.';
      const tx = ['Sentuh pedestal pertama dan pilih lambang API', 'Sentuh pedestal kedua dan pilih lambang AIR', 'Sentuh pedestal ketiga dan pilih lambang TANAH', 'Sentuh pedestal keempat dan pilih lambang ANGIN'];
      pd.obj.forEach(function (o, i) { delete o.needEl; delete o.hint; o.text = tx[i]; o.label = 'SENTUH LAMBANG'; }); }
    if (ps) { ps.desc = 'Tiap kuil menyimpan teka-teki sendiri: Kuil Hutan (roda batu), Kuil Salju (cermin cahaya), dan Kuil Vulkanik (katup tekanan). Tidak butuh elemen tertentu.';
      const tx = ['Pecahkan teka-teki Roda Batu di Kuil Hutan', 'Pecahkan teka-teki Cermin Cahaya di Kuil Salju', 'Pecahkan teka-teki Katup Tekanan di Kuil Vulkanik'];
      ps.obj.forEach(function (o, i) { delete o.needEl; delete o.hint; o.text = tx[i]; }); }
    if (pr && pr.obj[1] && pr.obj[1].note && pr.obj[1].note.f_note1) pr.obj[1].note.f_note1.t = 'Urutan pembuka: API, AIR, TANAH, ANGIN. Setiap pedestal hanya mengenali satu lambang: yang warnanya sama dengan kristalnya.';
    if (hm) { hm.desc = 'Dekati gerbang Kuil Elemental Kuno. Lambang Guardian akan mengenali garis keturunanmu, lalu hadapi Guardian yang kehilangan kendali.'; if (hm.obj[1]) { hm.obj[1].text = 'Biarkan gerbang kuil mengenalimu'; } }
  }
  patchQuests();

  /* ---------- Kuil Karang (opsional, tidak terikat quest) ---------- */
  let reefInter = false;
  function reefTick() {
    const p = S.sitePos('r_shrine'); if (!p) return;
    S.removeInter('tp_reef');
    if (flag('sh_reef')) return;
    S.addInter({ id: 'tp_reef', x: p.x, z: p.z, realm: null, r: 5, label: 'BUNYIKAN GEMA', fn: function () {
      openPanel(P_REEF, function () { S.shrineOn('sh_reef', true); S.activateFx(p, 0x3ba7ff); toast('Kuil Karang menyala kembali. (Teka-teki opsional selesai)'); S.save(); S.removeInter('tp_reef'); });
    } });
    reefInter = true;
  }

  /* ---------- loop ---------- */
  let clk = 0, acc = 0;
  G.register({ name: 'temples30', update: function (dt) {
    clk += dt; acc += dt;
    if (!Tm.built) { Tm.built = true; try { buildGate(); buildDecor(); } catch (e) { console.warn('temples30 build', e); } }
    try { gateTick(dt, clk); decorTick(dt, clk); } catch (e) { console.warn(e); }
    if (Tm.panel && (C.Stats.dead || (S.cut && S.cut.active))) closePanel();
    if (acc > 0.4) { acc = 0;
      if (!C.Arena.active) { const want = !flag('sh_reef'); if (want && !S.inter.some(function (x) { return x.id === 'tp_reef'; })) reefTick(); }
      // PENGAKUAN OTOMATIS: dekati gerbang saat objektif 'aktifkan kuil' aktif
      const h = home.pend;
      if (h && !Tm.recog.running && !C.UI.modal && !C.Stats.dead && !S.busy() && !C.Arena.active && !S.realmOf(C.Player.pos)) {
        const pp = C.Player.pos; if (hyp(pp.x - h.p.x, pp.z - h.p.z) < 9.5) runRecognition(h.fin);
      }
    }
  } });
  Tm.run = { recognition: function () { if (home.pend) return runRecognition(home.pend.fin); return false; }, open: function (id, cb) { const d = id === 'forest' ? P_FOREST : id === 'snow' ? P_SNOW : id === 'vol' ? P_VOL : id === 'reef' ? P_REEF : pedPanel(+id.slice(3) - 1); return openPanel(d, cb || function () { }); } };
  Tm.home = home; Tm.dec = dec;
})();
