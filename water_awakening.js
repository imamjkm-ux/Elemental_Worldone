/* water_awakening.js - V2.15.0: SIX AWAKENINGS, BAB 2: WATER (NERYSSA, THE WEEPING GUARDIAN).
   Quest water_00..water_08 + water_s01 mengikuti JKM_ELEMENTAL_CHAPTERS.md. Hanya pemain BARU yang sudah AWAKENED Fire.
   Memakai sistem Bab 1 / utama: tracker & jurnal misi, banner, toast, S.bark, cutscene, boss bar, Arsip Memori, J.Pre.grant.
   Save: hanya S.st.q dan S.st.flags (ws_*). Muat SETELAH fire32.js. */
(function boot(n) {
'use strict';
const J = window.JKM, T = window.THREE, S = J && J.Story;
if (!(S && S.addQuest && S.K && S.defCut && S.spawnBoss && S.BOSSES && J.Pre && J.Fire32 && J.Game && J.Game.scene && S.C && S.C.UI && J.rpg)) { if ((n||0) < 900) setTimeout(() => boot((n||0)+1), 100); return; }
if (J.Water2) return;
const C = S.C, G = J.Game, St = J.rpg.Stats, TAU = Math.PI*2, hyp = Math.hypot, K = S.K;
const CFG = { x: -72, z: 422, fireFlag: 'guardian_fire_done', lvl: 12 };
const W = J.Water2 = { v: '2.15.0', cfg: CFG, atk: null, panel: null, illusion: null, log: [] };
const fl = k => !!S.st.flags[k], setf = k => { S.st.flags[k] = true; try { S.save(); } catch (e) {} };
const say = (w,t,s) => S.bark(w, t, s || 4.2), toast = (t,k) => C.UI.toast(t, k || 'good');
const gy = (x,z) => G.heightAt(x, z);

/* ---------- lokasi (diukur di peta Pulau Karang: bebas situs cerita/kolider besar) ---------- */
const SITES = { ws_gate:[0,-20], ws_r1:[-16,0], ws_r2:[0,8], ws_r3:[16,0], ws_trial:[0,20], ws_arena:[0,42],
  ws_n1:[-6,-44], ws_n2:[3,-33], ws_wall:[-19,0], ws_s1:[-3,9], ws_s2:[3,11], ws_s3:[1,5], ws_k1:[-12,-34], ws_k2:[10,-38], ws_k3:[16,-24] };
const sp0 = S.sitePos;
S.sitePos = function (id) { const s = SITES[id]; if (!s) return sp0.apply(this, arguments);
  const x = CFG.x+s[0], z = CFG.z+s[1]; return { id, name: 'Abyssal Memory Temple', x, z, y: gy(x,z), realm: null }; };

/* ---------- dekor ---------- */
const mat = (c,o) => new T.MeshLambertMaterial({ color:c, transparent:o!=null, opacity:o==null?1:o });
const glow = (c,o) => new T.MeshBasicMaterial({ color:c, transparent:o!=null, opacity:o==null?1:o, depthWrite:o==null, side:T.DoubleSide });
const add = (p,g,m,x,y,z) => { const o = new T.Mesh(g,m); o.position.set(x||0,y||0,z||0); p.add(o); return o; };
const temple = W.root = new T.Group(); temple.name = 'water'; G.scene.add(temple);
const stone = mat(0x31505c), coral = mat(0xb9677a), crystal = glow(0x55d8ff);
['ws_gate','ws_r1','ws_r2','ws_r3','ws_trial','ws_arena'].forEach(id => { const p = S.sitePos(id), r = id === 'ws_arena' ? 13 : 4.5;
  add(temple, new T.RingGeometry(r-.6, r, 32), glow(0x2c8fb0), p.x, p.y+.12, p.z).rotation.x = -Math.PI/2;
  for (let i=0;i<6;i++) { const a = (i+.5)/6*TAU, x = p.x+Math.cos(a)*r, z = p.z+Math.sin(a)*r;
    add(temple, new T.CylinderGeometry(.35,.55,3+(i%3),7), stone, x, gy(x,z)+1.6, z);
    add(temple, new T.OctahedronGeometry(.3), i%2 ? crystal : coral, x, gy(x,z)+3.6+(i%3)/2, z); } });
/* pintu tenggelam: tirai air di depan Ruang tengah, terbuka setelah simbol ombak disentuh */
const DZ = CFG.z + 2, door = add(temple, new T.BoxGeometry(5.4, 3.2, .5), glow(0x2f9fe0, .55), CFG.x, gy(CFG.x, DZ) + 1.6, DZ);
let doorCols = [-1.8, 0, 1.8].map(dx => { const c = { x: CFG.x+dx, z: DZ, r: 1.0 }; G.colliders.push(c); return c; });
function openDoor() { doorCols.forEach(c => { const i = G.colliders.indexOf(c); if (i >= 0) G.colliders.splice(i, 1); }); doorCols = []; door.visible = false; }
/* dinding air ruang 1, retakan lantai ruang 2, lingkaran gema ruang 3 */
{ const p = S.sitePos('ws_wall'); add(temple, new T.BoxGeometry(.4, 3.4, 5), glow(0x55d8ff, .45), p.x, p.y+1.8, p.z); }
const CRACKS = [[-2.2,6.5],[2.4,7.2],[0,10.6],[-1,8]].map(c => { const x = CFG.x+c[0], z = CFG.z+c[1]; const m = add(temple, new T.CircleGeometry(1.2, 18), glow(0x0b2a3a, .85), x, gy(x,z)+.14, z); m.rotation.x = -Math.PI/2; return { x, z, m }; });
const ECHO = [0,1,2,3].map(i => { const p = S.sitePos('ws_r3'), a = i*TAU/4 + .6, x = p.x+Math.cos(a)*3.4, z = p.z+Math.sin(a)*3.4; const m = add(temple, new T.TorusGeometry(1, .09, 6, 28), glow(0x9fefff, .9), x, gy(x,z)+.25, z); m.rotation.x = Math.PI/2; m.visible = false; return { x, z, m }; });
/* model Neryssa (~3 m pada skala 1) */
W.buildModel = function (core) {
  const g = new T.Group(), u = g.userData;
  const blue = mat(0x1d5f8f), silver = mat(0xc6d6de), pearl = mat(0xf1f3ea), skin = mat(0xaad7df), water = mat(0x59c8f0,.55), eye = glow(0x6ff4ff);
  add(g, new T.CylinderGeometry(.28,.8,1.5,10,1), blue, 0,.75,0);
  for (let i=0;i<8;i++) { const a=i/8*TAU, s=add(g,new T.ConeGeometry(.2,.8,4), i%2?pearl:silver, Math.sin(a)*.6,.55,Math.cos(a)*.6); s.rotation.set(Math.cos(a)*.35,0,-Math.sin(a)*.35); }
  add(g, new T.CylinderGeometry(.42,.28,.75,8), silver, 0,1.87,0);
  add(g, new T.TorusGeometry(.32,.05,6,18), pearl, 0,1.55,0).rotation.x = Math.PI/2;
  u.core = add(g, new T.OctahedronGeometry(.15), eye, 0,1.98,.4); u.core.visible = core !== false;
  add(g, new T.SphereGeometry(.25,12,10), skin, 0,2.55,0);
  [-1,1].forEach(s => { add(g,new T.SphereGeometry(.035,6,5),eye,s*.09,2.58,.23);
    add(g,new T.SphereGeometry(.24,8,6),blue,s*.55,2.15,0).scale.y=.65;
    add(g,new T.TorusGeometry(.24,.045,5,12,Math.PI),pearl,s*.57,2.24,0); });
  u.arms = [-1,1].map(s => { const a = new T.Group(); a.position.set(s*.56,2.1,0); g.add(a);
    add(a,new T.CylinderGeometry(.1,.07,.95,6),skin,0,-.48,0); add(a,new T.CylinderGeometry(.13,.11,.35,6),silver,0,-.72,0);
    add(a,new T.OctahedronGeometry(.1),eye,0,-1.02,0); a.rotation.z = s*.18; return a; });
  for (let i=0;i<7;i++) { const h = .34 - Math.abs(i-3)*.06, a=(i-3)*.38; add(g,new T.ConeGeometry(.05,h+.1,4), i%2?crystal:silver, Math.sin(a)*.23, 2.8+h/2, Math.cos(a)*.23); }
  u.hair = []; for (let i=0;i<7;i++) { const x=(i-3)*.09, l=1.5-Math.abs(i-3)*.12;
    const h=new T.Group(); h.position.set(x,2.7,-.2); g.add(h); add(h,new T.ConeGeometry(.11,l,5),water,0,-l/2,-.08).rotation.x=Math.PI; u.hair.push(h); }
  u.cape = add(g, new T.CylinderGeometry(.45,1.05,2,14,4,true,Math.PI*.6,Math.PI*.8), glow(0x3fb4e8,.4), 0,1.15,-.1);
  u.rings = [1,1.9].map((y,i) => { const r=add(g,new T.TorusGeometry(.95-i*.15,.04,5,32,TAU*.72),water,0,y,0); r.rotation.x=Math.PI/2+.2*(i?-1:1); return r; });
  return g;
};
W.animate = function (g,t,cast) { const u=g.userData;
  u.hair.forEach((h,i) => { h.rotation.x=.12+Math.sin(t*1.3+i*.6)*.08; h.rotation.z=Math.sin(t+i)*.05; });
  u.rings.forEach((r,i) => r.rotation.z = t*(i?-1.1:.8));
  u.arms.forEach((a,i) => a.rotation.x = -cast*2.2 + Math.sin(t*1.5+i)*.05);
  u.cape.scale.x = 1+Math.sin(t*2)*.05; };

/* serangan: zona {c:lingkaran|r:cincin|b:jalur|s:kerucut}, wind=persiapan, rec=recovery */
const fw = (o,a,d) => [o.x+Math.sin(a)*d, o.z+Math.cos(a)*d];
const ATK = W.ATK = {
  crescent:{ wind:1,    rec:.75, dmg:1,   waves:2, z:(b,p) => [{t:'s',x:b.x,z:b.z,a:Math.atan2(p.x-b.x,p.z-b.z),r:12,h:.85}] },
  spear:   { wind:.95,  rec:.7,  dmg:1.15, waves:2, z:(b,p) => [{t:'b',x:b.x,z:b.z,a:Math.atan2(p.x-b.x,p.z-b.z),len:24,w:1.5}] },
  undertow:{ wind:1.8,  rec:1,   dmg:1.1, pull:3.8, z:(b,p,o) => [{t:'c',x:o.x,z:o.z,r:4.5}] },
  mirror:  { wind:1.4,  rec:.9,  dmg:.85, clones:3, waves:2, z:(b,p) => [{t:'c',x:p.x,z:p.z,r:3.2}] },
  rain:    { wind:1.1,  rec:.8,  dmg:.75, waves:4, z:(b,p) => [{t:'c',x:p.x,z:p.z,r:2.4},{t:'c',x:p.x+4.5,z:p.z+3,r:2},{t:'c',x:p.x-4.5,z:p.z-3,r:2}] },
  echo:    { wind:1.15, rec:.9,  dmg:.95, waves:4, z:(b,p,o,i) => [0,1].map(k => { const q=fw(o,(i+k*3)/6*TAU,7); return {t:'c',x:q[0],z:q[1],r:4.8}; }) },
  phantom: { wind:1.9,  rec:1.2, dmg:1.1, clones:3, swap:true, z:(b,p) => [{t:'r',x:b.x,z:b.z,r0:2.5,r:7}] },
  tsunami: { wind:2.1,  rec:1.2, dmg:1.45, z:(b,p,o) => { const gap=(Math.random()-.5)*12; return [-1,1].map(s => { const e=s*13, c=gap+s*2; return {t:'b',x:o.x+(c+e)/2,z:o.z-13,a:0,len:26,w:Math.abs(e-c)/2}; }); } },
  gema:    { wind:2.3,  rec:1.1, dmg:1.35, z:(b,p) => [{t:'r',x:b.x,z:b.z,r0:5,r:30}] },
  deluge:  { wind:2.7,  rec:1.8, dmg:1.7, z:(b,p,o) => [{t:'r',x:o.x,z:o.z,r0:4,r:15}] }
};
W.inZone = (z,p) => { const dx=p.x-z.x, dz=p.z-z.z, d=hyp(dx,dz);
  if (z.t==='c') return d<=z.r; if (z.t==='r') return d>=z.r0 && d<=z.r;
  if (z.t==='s') { let a=Math.atan2(dx,dz)-z.a; a=Math.atan2(Math.sin(a),Math.cos(a)); return d<=z.r && Math.abs(a)<=z.h; }
  const f=dx*Math.sin(z.a)+dz*Math.cos(z.a), s=dx*Math.cos(z.a)-dz*Math.sin(z.a); return f>=0 && f<=z.len && Math.abs(s)<=z.w; };
function mark(z) { let m;
  if (z.t==='b') { const q=fw(z,z.a,z.len/2); m=add(G.scene,new T.PlaneGeometry(z.w*2,z.len),glow(0xff5a6a,.3),q[0],gy(q[0],q[1])+.2,q[1]); m.rotation.set(-Math.PI/2,0,z.a); }
  else { const geo = z.t==='c' ? new T.CircleGeometry(z.r,28) : z.t==='r' ? new T.RingGeometry(z.r0,z.r,36) : new T.CircleGeometry(z.r,20,z.a-Math.PI/2-z.h,z.h*2);
    m=add(G.scene,geo,glow(0xff5a6a,.3),z.x,gy(z.x,z.z)+.2,z.z); m.rotation.x=-Math.PI/2; }
  return m; }
const drop = m => { if (m && m.userData.fx) W.fx.drop(m); if (!m) return; if (m.parent) m.parent.remove(m); m.traverse && m.traverse(o => o.geometry && o.geometry.dispose()); };


/* ---------- boss: kerangka S.BOSSES / spawnBoss Bab 1 ---------- */
S.BOSSES.neryssa = { name:'NERYSSA', title:'GUARDIAN · THE WEEPING GUARDIAN', base:'golem', hp:2900, dmg:40, guard:.08, scale:1, tint:0x3fa8d8, range:4, kit:[['slam'],['slam'],['slam']], phases:[.66,.33], bar:0x3fc8ff, exp:0, gold:[0,0], custom:true };
const NL = { spawn:'Pergilah. Biarkan mereka tetap di sini bersamaku.', p2:'Lihat mereka. Mereka masih di sini. Bagaimana kau bisa menyuruhku melepaskan?', p3:'Aku... lelah mengulang hari yang sama.' };
const bl0 = S.bossLine; S.bossLine = function (id, evt) { if (id === 'neryssa') { if (evt === 'spawn') say('NERYSSA', NL.spawn); return; } return bl0 && bl0.apply(this, arguments); };
let cur=null, clock=0, seq=0, cool=2.5;
const spG = S.spawnBoss; S.spawnBoss = function (id) { const m = spG.apply(this, arguments); if (m && m.def && m.def.sb && m.def.sb.guard) m.def.def = m.def.sb.guard; return m; };   // V2.17.0: ketahanan boss Neryssa/Tharok
const bp0 = S.bossPhase; S.bossPhase = function (m, ph) { const r = bp0 && bp0.apply(this, arguments);
  if (m && m.bossId === 'neryssa') {
    clearAtk(); cool = 3; seq = 0; say('NERYSSA', ph === 2 ? NL.p2 : NL.p3, 4.5);
    if (!St.dead) { St.hp = ph >= 3 ? St.maxHp : Math.min(St.maxHp, St.hp + St.maxHp*.4); toast(ph >= 3 ? 'Aliran tenang memulihkanmu sepenuhnya.' : 'Kau menarik napas: HP pulih sebagian.'); if (C.UI.refresh) C.UI.refresh(); }
    if (ph === 2) startIllusion(m); else { endIllusion(); note('Neryssa membekukan waktu dalam gema. Saat lingkaran merah muncul, MAJU mendekatinya, jangan mundur!', 7); }
  }
  return r; };
/* clamp: tahap ilusi harus diselesaikan sebelum Neryssa bisa dilukai lagi */
const M = C.Monsters, hurt0 = M.hurt;
M.hurt = function (m) { if (m && m.bossId === 'neryssa' && W.illusion) { if (clock - (W.illusion.warn||0) > 2) { W.illusion.warn = clock; toast('Seranganmu hanya menembus air. Temukan Neryssa yang asli.', 'warn'); } return; } return hurt0.apply(this, arguments); };

function clearAtk() { const A=W.atk; if (!A) return; W.fx && W.fx.end(A); A.marks.forEach(drop); A.clones.forEach(drop); W.atk=null; }
function dress(m) { if (m.w2) return; m.group.children.forEach(c => c.visible=false); m.w2=W.buildModel(); m.group.add(m.w2); cur=m; seq=0; cool=2.5; }
W.start = function (name, m) { const d=ATK[name], P=C.Player.pos, o=S.sitePos('ws_arena');
  if (d.swap) { const q=fw(o,Math.random()*TAU,7); m.pos.set(q[0],gy(q[0],q[1]),q[1]); }
  const A=W.atk={ name, d, t:0, wave:0, hit:false, rec:false, clones:[], zones:d.z(m.pos,P,o,0) }; A.marks=A.zones.map(mark);
  for (let i=0;i<(d.clones||0);i++) { const g=W.buildModel(false), q=fw(o,(i+.5)/d.clones*TAU,8); g.position.set(q[0],gy(q[0],q[1]),q[1]); G.scene.add(g); A.clones.push(g); }
  W.fx && W.fx.start(A, m); };

/* fase 2: bedakan yang nyata dari ilusi (yang asli menyimpan cahaya di dada) */
function startIllusion(m) {
  endIllusion(); const o = S.sitePos('ws_arena'), real = Math.floor(Math.random()*3);
  const I = W.illusion = { real, figs:[], spots:[], warn:0 };
  for (let i=0;i<3;i++) { const q = fw(o, i*TAU/3 + Math.PI, 8); I.spots.push(q);
    if (i !== real) { const g = W.buildModel(false); g.position.set(q[0], gy(q[0],q[1]), q[1]); G.scene.add(g); I.figs[i] = g; }
    S.addInter({ id:'ws_il'+i, x:q[0], z:q[1], realm:null, r:3.2, label:'SENTUH SOSOK', fn:() => pick(i) }); }
  note('Bedakan kenangan dari ilusi: tiga sosok muncul. Yang ASLI menyimpan cahaya di dadanya. Dekati lalu sentuh.', 8);
  ui('Temukan Neryssa yang asli');
}
function pick(i) { const I = W.illusion; if (!I) return;
  if (i !== I.real) { drop(I.figs[i]); I.figs[i] = null; S.removeInter('ws_il'+i); toast('Sosok itu hanya kenangan. Ia mengalir pergi.', 'warn'); return; }
  const m = S.bossM; endIllusion(); if (m) { m.stunT = 4; } toast('Itu Neryssa yang asli! Pertahanannya terbuka.'); if (J.VFX && m) J.VFX.ringWave(m.pos.x, m.pos.z, 1, 8, 0x9fefff, .8); }
function endIllusion() { const I = W.illusion; if (!I) return; W.illusion = null; I.figs.forEach(g => g && drop(g)); if (I.mk) drop(I.mk); [0,1,2].forEach(i => S.removeInter('ws_il'+i)); ui(null); }
W.pick = pick;

function fight(dt) {
  const m=S.bossM; if (!m || m.bossId!=='neryssa' || m.dead || St.dead) { clearAtk(); endIllusion(); if (cur && (!m || m.dead)) cur=null; return; }
  dress(m); m.sb.t=99; m.sb.cast=null; if (S.busy()) return;
  if (W.illusion) { const I = W.illusion, q = I.spots[I.real]; m.pos.set(q[0], gy(q[0],q[1]), q[1]); m.stunT = .5; I.figs.forEach(g => g && W.animate(g, clock, 0)); W.animate(m.w2, clock, 0);
    I.drop = (I.drop == null ? 3 : I.drop) - dt; if (I.drop <= 0) { I.drop = 2.6; const P = C.Player.pos, z = {t:'c',x:P.x,z:P.z,r:2.2}; I.z = z; I.mk = mark(z); I.wait = 1.1; }
    if (I.mk) { I.wait -= dt; if (I.wait <= 0) { if (W.inZone(I.z, C.Player.pos)) St.hurt(Math.round(m.def.dmg*.6)); J.VFX && J.VFX.ringWave(I.z.x, I.z.z, 1, 3.5, 0x55d8ff, .6); drop(I.mk); I.mk = null; } }
    return; }
  const P=C.Player.pos, ph=m.sb.phase; W.animate(m.w2, clock, W.atk && !W.atk.rec ? Math.min(1,W.atk.t/W.atk.d.wind) : 0);
  let A=W.atk;
  if (!A) { cool-=dt; if (cool<=0) { const L = ph>=3 ? ['gema','rain','tsunami','spear','gema','deluge'] : ph===2 ? ['echo','phantom','rain','tsunami','mirror'] : ['crescent','spear','undertow','rain','mirror']; W.start(L[seq++%L.length], m); } return; }
  A.t+=dt; const d=A.d;
  W.fx && W.fx.tick(A, m, dt);
  A.clones.forEach(g => W.animate(g, clock, A.rec?0:Math.min(1,A.t/d.wind)));
  if (A.rec) { if (A.t>=d.rec) { clearAtk(); cool=ph>=3?.25:ph===2?.3:.4; } return; }
  A.marks.forEach(k => k.material.opacity=.2+.45*Math.min(1,A.t/d.wind));
  if (d.pull) { const z=A.zones[0], dx=z.x-P.x, dz=z.z-P.z, r=hyp(dx,dz); if (r>.3 && r<13) { P.x+=dx/r*d.pull*dt; P.z+=dz/r*d.pull*dt; } }
  if (A.t<d.wind) return;
  if (A.zones.some(z => W.inZone(z,P)) && !A.hit) { A.hit=true; W.log.push('hit:'+A.name); St.hurt(Math.round(m.def.dmg*d.dmg)); }
  A.zones.forEach(z => { const q = z.t==='b' ? fw(z,z.a,z.len/2) : z.t==='s' ? fw(z,z.a,z.r/2) : [z.x,z.z]; J.VFX && J.VFX.ringWave(q[0],q[1],1,Math.min(14, z.r||z.len/3),0x55d8ff,.8); });
  W.fx && W.fx.strike(A, m);
  A.marks.forEach(drop); A.marks=[];
  if (++A.wave < (d.waves||1)) { A.t=0; A.hit=false; A.zones=d.z(m.pos,P,S.sitePos('ws_arena'),A.wave); A.marks=A.zones.map(mark); }
  else { A.rec=true; A.t=0; }
}

/* ---------- UI: gaya sama dengan Bab 1 (objektif/pesan Ignar, panel Chamber), warna air ---------- */
function css() {
  if (document.getElementById('ws33css')) return; const s = document.createElement('style'); s.id = 'ws33css';
  s.textContent = '#ws33{position:fixed;top:calc(env(safe-area-inset-top,0px) + 92px);left:50%;transform:translateX(-50%);z-index:60;width:max-content;max-width:min(70vw,300px);pointer-events:none;font:800 14px system-ui,sans-serif;color:#fff;text-align:center;background:rgba(8,40,66,.9);border:2px solid #6fd3ff;border-radius:10px;padding:4px 12px;text-shadow:0 1px 3px #000}'
  + '#ws33msg{position:fixed;top:calc(env(safe-area-inset-top,0px) + 130px);left:50%;transform:translateX(-50%);z-index:61;width:max-content;max-width:min(76vw,360px);box-sizing:border-box;pointer-events:none;text-align:center;font:700 13px/1.4 system-ui,sans-serif;color:#fff;background:rgba(4,18,30,.88);border:1px solid #6fd3ff;border-radius:10px;padding:8px 12px}'
  + '@media (orientation:portrait){#ws33{top:calc(env(safe-area-inset-top,0px) + 300px)}#ws33msg{top:calc(env(safe-area-inset-top,0px) + 340px)}}'
  + '#wp33{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;width:min(94vw,500px);max-height:94vh;overflow:auto;box-sizing:border-box;background:linear-gradient(#12232af2,#0a141af2);border:2px solid #3a9ac9;border-radius:14px;padding:12px 14px;color:#dff4ff;font:12px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 8px 40px #000a}'
  + '#wp33 h3{margin:0 0 4px;font:900 15px system-ui;letter-spacing:.1em;color:#6fd3ff}#wp33 p{margin:3px 0 8px}#wp33 button{font:800 12px system-ui;color:#fff;background:#18405a;border:1px solid #5ab0e0;border-radius:9px;padding:8px 12px;margin:3px;min-height:44px;touch-action:none;user-select:none;-webkit-user-select:none}#wp33 button.lit{background:#2a6a5a;border-color:#6dffd0}#wp33 .msg{min-height:18px;font:700 12px system-ui;color:#9fefff}#wp33 .grid{display:grid;grid-template-columns:repeat(3,64px);gap:2px;justify-content:center}#wp33 .grid button{font-size:22px;margin:0;min-height:52px}';
  document.head.appendChild(s);
}
let obj = null, msg = null, msgT = 0;
function ui(text) { css(); if (!text) { if (obj) obj.style.display = 'none'; return; } if (!obj) { obj = document.createElement('div'); obj.id = 'ws33'; document.body.appendChild(obj); } obj.textContent = text; obj.style.display = 'block'; }
function note(text, secs) { css(); if (!msg) { msg = document.createElement('div'); msg.id = 'ws33msg'; document.body.appendChild(msg); } msg.textContent = text; msg.style.display = 'block'; msgT = secs; }
function panel(title, text) { css(); W.close(); const el = W.panel = document.createElement('div'); el.id = 'wp33';
  el.innerHTML = '<h3></h3><p></p><div class="body"></div><div class="msg"></div><div class="foot"></div>';
  el.querySelector('h3').textContent = title; el.querySelector('p').textContent = text;
  el.addEventListener('pointerdown', e => e.stopPropagation()); document.body.appendChild(el); C.UI.setModal('water33'); btn('TUTUP', W.close, el.querySelector('.foot')); return el; }
W.close = function () { if (W.panel) W.panel.remove(); W.panel=null; if (C.UI.modal === 'water33') C.UI.setModal(null); };
function btn(t, fn, p) { const b=document.createElement('button'); b.type='button'; b.textContent=t; if (fn) b.onclick=fn; p.appendChild(b); return b; }
const body = () => W.panel.querySelector('.body'), pmsg = t => { W.panel.querySelector('.msg').textContent = t; };

/* The Flow of Memories: (1) putar batu kanal, (2) buka katup sesuai urutan kenangan lalu "alirkan" */
const PATH = W.PATH = {0:'─',1:'┐',4:'└',5:'┐',8:'└'};
const TURN = { '─':['─','│'], '│':['│','─'], '┐':['┐','┘','└','┌'], '└':['└','┌','┐','┘'] };
W.flowOk = rot => Object.keys(PATH).every(i => TURN[PATH[i]][rot[i]%TURN[PATH[i]].length] === PATH[i]);
function trial(done) {
  if (fl('ws_pipe')) return valves(done);
  const rot={0:1,1:2,4:1,5:3,8:2}; panel('THE FLOW OF MEMORIES (1/2)','Sambungkan kanal: putar batu sampai air mengalir dari kiri atas ke kanan bawah.');
  const box=document.createElement('div'); box.className='grid'; body().appendChild(box);
  for (let i=0;i<9;i++) { const face=() => PATH[i] ? TURN[PATH[i]][rot[i]%TURN[PATH[i]].length] : '·';
    const b=btn(face(), () => { if (!PATH[i]) return; rot[i]++; b.textContent=face(); if (W.flowOk(rot)) { setf('ws_pipe'); valves(done); } }, box); }
}
const VALVES = [['bulan','🌙 Bulan'],['ombak','🌊 Ombak'],['cincin','◯ Cincin'],['batu','⬟ Batu'],['matahari','☀ Matahari'],['alir','➜ Mengalir']], ORDER = ['matahari','ombak','cincin','alir'];
let miss = 0;
function valves(done) {
  let k = 0; panel('THE FLOW OF MEMORIES (2/2)','Buka katup sesuai urutan kenangan: kehidupan, kehilangan, pengulangan, lalu keluarlah dari pengulangan.');
  const bs = VALVES.map(v => btn(v[1], () => { if (k >= 4) return;
    if (v[0] === ORDER[k]) { k++; bs[VALVES.indexOf(v)].classList.add('lit'); pmsg('Wadah terisi ' + Math.min(k,3) + '/3' + (k >= 3 ? ' · satu kanal lagi' : '')); if (k === 4) { W.close(); done(); } }
    else { k = 0; miss++; bs.forEach(b => b.classList.remove('lit')); pmsg(miss >= 3 ? 'Petunjuk: buka Arsip Memori (📜). Matahari = pagi, Ombak = kehilangan, Cincin = pengulangan, lalu Mengalir.' : 'Gema ilusi... wadah kosong kembali.'); } }, body()));
  say('???', 'Air tidak memaksa jalannya. Ia mengikuti apa yang sudah terjadi.', 5);
}

/* Acceptance: tiap kenangan harus DIAKUI lalu DILEPAS (tahan tombol 3 dtk) */
const ACC = [['Kehidupan Sebelum Kehancuran','Hari-hari itu nyata.','TAHAN: AKU MEMBAWANYA'],['Kehilangan','Tidak semua yang hilang dapat ditemukan kembali.','TAHAN: AKU BOLEH BERDUKA'],['Terjebak dalam Kenangan','Air selalu mengalir ke depan.','TAHAN: AKU MELANGKAH MAJU']];
W.HOLD=3000;
function accept(done, i) { if (i===undefined) i=S.st.flags.ws_acc2?2:S.st.flags.ws_acc1?1:0; if (i>=ACC.length) { W.close(); return done(); }
  const a=ACC[i]; let tm=0; panel(a[0], a[1]+' Tahan tombol sampai kenangan mengalir pergi ('+(i+1)+'/3).');
  const b=btn(a[2], null, body()); const stop=() => { clearTimeout(tm); b.classList.remove('lit'); };
  b.onpointerdown=() => { stop(); b.classList.add('lit'); tm=setTimeout(() => { if (W.panel && W.panel.contains(b)) { setf('ws_acc'+(i+1)); accept(done,i+1); } }, W.HOLD); };
  b.onpointerup=b.onpointerleave=b.onpointercancel=stop; }

/* ---------- sinematik ---------- */
const sc = (a, b, la, lb) => ({ a, b, la, lb });
const orb = a => ({orb:{a0:a,a1:a+1.3,r:5,h:2,lh:1.6}});
const L = (w,t) => [w,t];
const talkCut = (id, lines) => S.defCut(id, { mood:'calm', aura:true, shots: lines.map((l,i) => ({ d:5, o:'p', cam:orb(i*1.4), sub:l })), fin:() => { S.st.cuts[id]=true; } });
talkCut('water_whisper', [L('???','Api itu kini tetap menyala dalam dirimu. Sekarang... dengarkan ombaknya.'), L('???','Tidak semua yang hilang dapat ditemukan kembali.'), L('???','Namun, tidak semua kenangan harus dilupakan.')]);
talkCut('water_m1', [L('W-MF1 · KEHIDUPAN SEBELUM KEHANCURAN','Neryssa muda menuntun anak-anak menyentuh dinding air yang menyimpan cerita.'), L('NERYSSA','"Dulu kenangan adalah hadiah yang kami bagikan."')]);
talkCut('water_m2', [L('W-MF2 · KEHILANGAN','Gelombang menyapu aula. Neryssa menggenggam serpihan kenangan yang pecah.'), L('NERYSSA','"Satu per satu mereka hilang. Aku tak sempat menahan semuanya."')]);
talkCut('water_m3', [L('W-MF3 · TERJEBAK DALAM KENANGAN','Neryssa mengulang satu hari yang sama berkali-kali.'), L('NERYSSA','"Kalau aku berhenti mengingat, siapa lagi yang akan ingat?"')]);
let pup = null, kneel = false;
function puppet(on, down) { if (!pup && on) { pup = W.buildModel(); G.scene.add(pup); } if (!pup) return; kneel = !!down; const p = S.sitePos('ws_arena'); pup.visible = on; pup.position.set(p.x, p.y - (down ? .7 : 0), p.z); pup.rotation.set(down ? .35 : 0, Math.PI, 0); }
W.puppet = () => !!(pup && pup.visible);
S.defCut('water_meet', { mood:'tense', shots:[
  { d:5, o:'sp:ws_arena', cam:sc([0,2.4,-12],[0,3,-9],[0,2,0],[0,2.4,0]), sub:L('NERYSSA','Mengapa kau mengganggu tempat ini?'), on:() => puppet(true) },
  { d:5, o:'sp:ws_arena', cam:sc([4,2.2,-8],[-3,2.8,-7],[0,2.2,0],[0,2.6,0]), sub:L('NERYSSA','Semua yang pernah ada masih hidup dalam kenanganku.') },
  { d:5, o:'sp:ws_arena', cam:sc([-2,1.8,-6],[1,2.4,-5],[0,2.4,0],[0,2.8,0]), sub:L('NERYSSA','Jika aku membiarkan semuanya menghilang... apa yang tersisa dariku?') }
], fin:() => { puppet(false); S.st.cuts.water_meet = true; } });
const TITLE = W.TITLE = 'Penjaga Kenangan yang Mengalir';
function give() { const own = St.pre && St.pre.own && St.pre.own.water;
  if (fl('guardian_water_done') && own) return;
  if (!own && J.Pre.grant('water') === false) return;
  if (!fl('title_water_memory')) S.st.title = TITLE;
  setf('water_given'); setf('title_water_memory'); setf('guardian_water_done');
  C.UI.banner('WATER AWAKENING · Elemen 2 dari 6'); toast('Gelar: ' + TITLE + ' · Pilih Air lewat bar elemen.'); }
W.give = give;
S.defCut('water_awaken', { mood:'light', aura:true, shots:[
  { d:5, o:'sp:ws_arena', cam:sc([0,2.4,-11],[2,2.8,-8],[0,1.8,0],[0,1.6,0]), sub:L('NERYSSA','Mungkin... aku terlalu lama mencoba mengembalikan masa lalu.'), on:() => puppet(true, true) },
  { d:4, o:'sp:ws_arena', cam:sc([4,2.2,-8],[-3,2.6,-8],[0,1.8,0],[0,2,0]), sub:L('NERYSSA','Air selalu mengalir ke depan.') },
  { d:5, o:'sp:ws_arena', cam:sc([0,5,-13],[0,3,-9],[0,1.6,0],[0,2,0]), sub:L('NERYSSA','Biarkan masa lalu menjadi bagian dari dirimu. Namun, jangan biarkan ia menghentikan langkahmu.'), on:() => { if (J.VFX) { const P = C.Player.pos; J.VFX.ringWave(P.x, P.z, 1, 12, 0x55d8ff, 1.4); J.VFX.burst(P.x, P.y+.8, P.z, { n:40, speed:7, life:1.2, s0:1, s1:.05, c0:0x9fefff, c1:0xffffff }); } } },
  { d:4, o:'sp:ws_arena', cam:sc([1,2.6,-6],[0,3,-5],[0,2,0],[0,2.2,0]), sub:L('NERYSSA','Eternal Nexus...') }
], fin:() => { puppet(false); give(); S.st.cuts.water_awaken = true; } });

/* ---------- jenis objektif tambahan ---------- */
K.wlevel = { enter(q, o) { if (St.level < o.lv) toast('Capai Lv ' + o.lv + ' (kalahkan monster atau selesaikan misi tambahan).', 'warn'); },
  tick(q, o) { if (St.level >= o.lv) return S.addProg(q, 1); o.text = 'Capai Lv ' + o.lv + ' untuk menyeberang (kini Lv ' + St.level + ')'; } };
K.wecho = { enter(q, o, r) { r.i = q.p[q.i] || 0; }, exit() { ECHO.forEach(e => e.m.visible = false); },
  tick(q, o, r) { const i = q.p[q.i] || 0, e = ECHO[i]; ECHO.forEach((x,j) => x.m.visible = j === i); if (e) { e.m.scale.setScalar(1 + .15*Math.sin(clock*5)); if (hyp(C.Player.pos.x-e.x, C.Player.pos.z-e.z) < 1.3) { if (J.VFX) J.VFX.ringWave(e.x, e.z, .5, 4, 0x9fefff, .7); S.addProg(q, 1); } } } };
K.wgate = { enter(q, o, r) { const p=S.sitePos(o.at); r.id=q.id+':g'; const finish=() => { setf(o.flag); S.removeInter(r.id); S.advance(q.id); };
    if (fl(o.flag)) return setTimeout(() => S.advance(q.id),30);
    S.addInter({id:r.id,x:p.x,z:p.z,realm:null,r:5,label:o.label,fn:() => o.open(finish)}); },
  exit(q,o,r) { S.removeInter(r.id); W.close(); } };

/* ---------- quest ---------- */
const fireDone = () => !!St.pre && fl(CFG.fireFlag) && !(St.pre.own && St.pre.own.water);
let prev = null;
const Q = (id, name, loc, desc, obj, extra) => { S.addQuest(Object.assign({ id, name, loc, desc, obj, ch:0, type:'main', auto:true, lvl:CFG.lvl, req: prev ? [prev] : [], cond: prev ? undefined : fireDone, reward:{ exp:60 } }, extra)); prev = id; };
const act = (at, text, label, fn) => ({ k:'activate', at, text, label, color:0x55d8ff, act:fn });
Q('water_00', 'The Whisper of Tides', 'Pulau Karang', 'Bisikan memanggil ke Reef.', [
  { k:'cut', id:'water_whisper', text:'Dengarkan bisikan ombak' },
  { k:'wlevel', lv:CFG.lvl, text:'Capai Lv 12 untuk menyeberang' },
  { k:'goto', at:'ws_n1', r:12, text:'Pergi ke Pulau Karang (PETA → Pulau Karang), ikuti penanda' },
  { k:'goto', at:'ws_n2', r:8, text:'Ikuti gema menuju reruntuhan pantai' }], { reward:{ exp:80, pass:'reef' } });
Q('water_01', 'The Sunken Gate', 'Abyssal Memory Temple', 'Pintu kuil tertutup tirai air.', [
  { k:'goto', at:'ws_gate', r:8, text:'Temukan pintu Abyssal Memory Temple' },
  act('ws_gate', 'Sentuh simbol ombak', 'SENTUH SIMBOL OMBAK', () => { setf('ws_door'); openDoor(); toast('Tirai air terbelah. Pintu terbuka.'); })]);
Q('water_02', 'The Room of Living Days', 'Ruang Kehidupan (barat)', 'Ruang pertama menyimpan hari-hari yang hangat.', [
  { k:'goto', at:'ws_r1', r:5, text:'Masuk ke Ruang Kehidupan di sisi barat' },
  act('ws_wall', 'Sentuh dinding air (Memory Fragment 1)', 'SENTUH DINDING AIR', () => { setf('ws_mf1'); S.cutscene('water_m1'); })]);
Q('water_03', 'The Room of Lost Things', 'Ruang Kehilangan (tengah)', 'Lantai retak; airnya naik dan surut.', [
  { k:'collect', pts:['ws_s1','ws_s2','ws_s3'], n:3, color:0x9fefff, text:'Hindari retakan yang menyala, kumpulkan pecahan cermin air' },
  act('ws_r2', 'Satukan pecahan di altar (Memory Fragment 2)', 'SATUKAN PECAHAN', () => { setf('ws_mf2'); S.cutscene('water_m2'); })]);
Q('water_04', 'The Room of Echoes', 'Ruang Pengulangan (timur)', 'Gema terus berulang di ruang ini.', [
  { k:'goto', at:'ws_r3', r:6, text:'Masuk ke ruang gema di sisi timur' },
  { k:'wecho', n:4, text:'Ikuti lingkaran gema yang menyala' },
  act('ws_r3', 'Sentuh pusat gema (Memory Fragment 3)', 'SENTUH GEMA', () => { setf('ws_mf3'); S.cutscene('water_m3'); })]);
Q('water_05', 'The Flow of Memories', 'Aula Aliran (utara)', 'Satukan aliran menurut urutan kenangan.', [
  { k:'wgate', at:'ws_trial', label:'ATUR ALIRAN', open:trial, flag:'ws_trial_ok', text:'Atur kanal di Aula Aliran (petunjuk: Arsip Memori)' }], { type:'trial', reward:{ exp:150 } });
Q('water_06', 'The Weeping Chamber', 'Aula Terdalam', 'Air menetes tanpa henti di aula terdalam.', [
  { k:'goto', at:'ws_arena', r:14, text:'Masuki Aula Terdalam (lurus ke utara)' },
  { k:'cut', id:'water_meet', text:'Berbicara dengan Neryssa' }]);
Q('water_07', 'The Weeping Guardian', 'Aula Terdalam', 'Neryssa tidak mau melepaskan kenangannya.', [
  { k:'boss', boss:'neryssa', at:'ws_arena', trigger:20, leave:60, lv:CFG.lvl, text:'Hadapi Neryssa: hindari lingkaran merah' }], { reward:{ exp:300 } });
Q('water_08', 'The Second Awakening', 'Aula Terdalam', 'Kenangan tidak dikalahkan, melainkan diterima.', [
  { k:'wgate', at:'ws_arena', label:'TERIMA KENANGAN', open:accept, flag:'ws_accept_ok', text:'Terima kenangan Neryssa' },
  { k:'cut', id:'water_awaken', text:'Terima warisan Water' }], { reward:{ exp:700, gold:300 } });
prev = null;
Q('water_s01', 'Gema Pantai (Opsional)', 'Pantai Pulau Karang', 'Warga Reef hanya mengenalnya sebagai bisikan laut.', [
  { k:'talk', npc:'sandi', text:'Berbicara dengan Sandi (nelayan)', say:[{ w:'Sandi', t:'Malam-malam begini laut suka berbisik. Kami sudah biasa, tapi tak ada yang berani mencari asalnya.' }] },
  { k:'talk', npc:'nara', text:'Berbicara dengan Nara', say:[{ w:'Nara', t:'Aku pernah menemukan kerang yang mengulang suara tawa. Ada beberapa di sekitar pantai sini.' }] },
  { k:'collect', pts:['ws_k1','ws_k2','ws_k3'], n:3, color:0xffd9e6, text:'Kumpulkan 3 kerang bergema' }],
  { type:'side', req:['water_00'], cond:() => !!St.pre, reward:{ exp:90, gold:60 } });

/* ---------- Arsip Memori (menambah entri ke panel Bab 1) ---------- */
J.Fire32.archive.extra.push(
  ['ws_mf1', 'W-MF1 · Kehidupan Sebelum Kehancuran (☀ Matahari / Pagi)', 'Neryssa muda menuntun anak-anak menyentuh dinding air yang menyimpan cerita.\n"Dulu kenangan adalah hadiah yang kami bagikan."'],
  ['ws_mf2', 'W-MF2 · Kehilangan (🌊 Ombak)', 'Gelombang menyapu aula; Neryssa menggenggam serpihan kenangan yang pecah.\n"Satu per satu mereka hilang. Aku tak sempat menahan semuanya."'],
  ['ws_mf3', 'W-MF3 · Terjebak dalam Kenangan (◯ Cincin / Pengulangan)', 'Neryssa mengulang satu hari yang sama berkali-kali.\n"Kalau aku berhenti mengingat, siapa lagi yang akan ingat?"']);

/* ---------- kalah dari Neryssa: kembali ke depan aula, progres ruang tidak disentuh ---------- */
const resp0 = St.respawn; W.deaths = 0;
St.respawn = function () { const P = C.Player.pos, here = hyp(P.x-CFG.x, P.z-CFG.z) < 110 && S.isActive('water_07');
  const r = resp0.apply(this, arguments);
  if (here) { const d = S.sitePos('ws_trial'); P.set(d.x, d.y, d.z); if (S.hideBar) S.hideBar(); W.deaths++; toast('Kau terbangun di depan Aula Terdalam. Coba lagi.', 'warn'); }
  return r; };

/* ---------- tick ---------- */
let hurtCd = 0;
G.register({ name:'water33', update(dt) { if (!S.st) return; try {
  clock+=dt; if (msgT > 0) { msgT -= dt; if (msgT <= 0 && msg) msg.style.display = 'none'; }
  const P=C.Player.pos; temple.visible = hyp(P.x-CFG.x,P.z-CFG.z-8)<170;
  if (fl('ws_door') && door.visible) openDoor();
  fight(dt);
  if (S.bossM && S.bossM.bossId === 'neryssa' && St.dead) { if (msg) msg.style.display = 'none'; }
  hurtCd -= dt; const haz = S.isActive('water_03');
  CRACKS.forEach((c,i) => { const on = haz && ((clock + i*1.7) % 6) < 2.4; c.m.material.color.setHex(on ? 0x66e0ff : 0x0b2a3a);
    if (on && hurtCd <= 0 && !St.dead && !S.busy() && hyp(P.x-c.x, P.z-c.z) < 1.2) { hurtCd = .9; St.hurt(Math.round(St.maxHp*.06)); toast('Arus dari retakan! Tunggu sampai surut.', 'warn'); } });
} catch (e) { if (!W.err) { W.err = e; console.warn('water33', e); } } } });
W.accept=accept; W.trial=trial; W.fight=fight; W.startIllusion=startIllusion;
console.log('[water] V2.15.0 aktif');
})();
