/* reward_feed.js - V2.17.0: hadiah (EXP, Gold, item) dan pesan sistem tampil kecil di sisi kanan, tidak di tengah layar.
   Semua EXP lewat Stats.addExp dan semua item lewat Inventory.add, jadi tidak ada hadiah yang hilang dari daftar. */
(function boot(n) {
'use strict';
const J = window.JKM, R = J && J.rpg;
if (!(R && R.UI && R.UI.ready && R.Stats && R.Inventory && R.Labels && J.Game && J.Game.register)) { if ((n || 0) < 900) setTimeout(() => boot((n || 0) + 1), 100); return; }
if (J.Feed) return;
const st = document.createElement('style');
st.textContent = '#sideFeed{position:absolute;z-index:30;right:calc(env(safe-area-inset-right,0px) + 6px);top:calc(env(safe-area-inset-top,0px) + 112px);width:min(40vw,190px);display:flex;flex-direction:column;align-items:flex-end;gap:3px;pointer-events:none}'
  + '@media(max-height:430px) and (orientation:landscape){#sideFeed{top:calc(env(safe-area-inset-top,0px) + 212px);width:min(26vw,200px)}}'
  + '#sideFeed #toasts{position:static;transform:none;left:auto;top:auto;align-items:flex-end;gap:3px}'
  + '#sideFeed .toast{font:600 10.5px/1.3 system-ui,sans-serif;padding:3px 7px;border-radius:7px;text-align:right;max-width:100%;background:rgba(6,14,24,.56)!important;border:0!important;box-shadow:none;text-shadow:0 1px 2px #000;animation:none}'
  + '#rwList{display:flex;flex-direction:column;align-items:flex-end;gap:3px}'
  + '.rw{font:800 11px/1.25 system-ui,sans-serif;padding:2px 8px;border-radius:7px;background:rgba(6,14,24,.5);text-shadow:0 1px 2px #000;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;border-right:3px solid currentColor;transition:opacity .35s}'
  + '.rw.out{opacity:0}.rw.exp{color:#c9a6ff}.rw.gold{color:#ffd75a}.rw.item{color:#8ff0b4}'
  + '#banner{top:calc(env(safe-area-inset-top,0px) + 64px)!important;font-size:13px;padding:6px 14px!important;background:rgba(10,22,34,.6)!important}';
document.head.appendChild(st);
const toasts = document.getElementById('toasts');
const side = document.createElement('div'); side.id = 'sideFeed';
toasts.parentNode.insertBefore(side, toasts);
const list = document.createElement('div'); list.id = 'rwList'; side.appendChild(list); side.appendChild(toasts);
const live = {}, F = J.Feed = { log: [] };
F.push = function (kind, key, label, n) {
  let e = live[key];
  if (!e) { e = live[key] = { n: 0, el: document.createElement('div') }; e.el.className = 'rw ' + kind; list.appendChild(e.el); while (list.children.length > 5) { const f = list.firstChild; list.removeChild(f); for (const k in live) if (live[k].el === f) { clearTimeout(live[k].t); delete live[k]; } } }
  e.n += n; e.el.classList.remove('out');
  e.el.textContent = (kind === 'exp' ? '✦ +' + e.n + ' EXP' : kind === 'gold' ? '● +' + e.n + ' Gold' : '◆ +' + e.n + ' ' + label);
  clearTimeout(e.t); e.t = setTimeout(function () { e.el.classList.add('out'); e.t = setTimeout(function () { if (e.el.parentNode) e.el.parentNode.removeChild(e.el); if (live[key] === e) delete live[key]; }, 380); }, 2800);
  F.log.push(key + ':' + n); if (F.log.length > 40) F.log.shift();
};
const ae = R.Stats.addExp; R.Stats.addExp = function (n) { const full = this.level >= 30; const r = ae.apply(this, arguments); if (n > 0 && !full) F.push('exp', 'exp', 'EXP', Math.round(n)); return r; };
const ad = R.Inventory.add; R.Inventory.add = function (id, n) {
  const r = ad.apply(this, arguments);
  if (n > 0 && r !== false) { const defs = J.Story && J.Story.C && J.Story.C.ITEM_DEFS; F.push(id === 'gold' ? 'gold' : 'item', id, defs && defs[id] ? defs[id].name : id, Math.round(n)); }
  return r;
};
/* pesan yang hanya mengulang angka hadiah tidak ditampilkan dua kali; keterangan lain (gelar, akses, kosmetik) tetap tampil */
const NUM = /^\+\d+ /;
const tt = R.UI.toast; R.UI.toast = function (text, cls) {
  let s = String(text);
  if (/ kalah: \+\d+ Gold/.test(s)) return;                    // monster biasa: isi sudah ada di daftar hadiah
  if (s.indexOf('Hadiah: ') === 0) { const keep = s.slice(8).split(' · ').filter(function (p) { return !NUM.test(p); }); if (!keep.length) return; s = keep.join(' · '); }
  return tt.call(this, s, cls);
};
const fl = R.Labels.floater; R.Labels.floater = function (pos, y, text, cls) { if (cls === 'exp' && /EXP$/.test(String(text))) return; return fl.apply(this, arguments); };
console.log('[reward_feed] V2.17.0 aktif');
})();
