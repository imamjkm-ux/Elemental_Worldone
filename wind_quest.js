/* wind_quest.js - V2.18.0: SIX AWAKENINGS, BAB 4: WIND AWAKENING. Quest wind_00..wind_10, boss Tempest Warden,
   Wind Awakening (J.Pre.grant), Orang Bertopeng, pertanda petir, penutup bab.
   Save: hanya S.st.q, S.st.flags (sk_*, ch4_*, wind_given) dan S.st.cuts (wind_*). Muat setelah wind_world.js. */
(function boot(n) {
'use strict';
const J = window.JKM, T = window.THREE, S = J && J.Story, W = J && J.Wind, E = J && J.Earth;
if (!(W && W.at && E && E.quest && E.telegraph && S.addQuest && S.defCut && S.spawnBoss && S.BOSSES && J.Pre && J.Fire32 && J.VFX && J.WindM)) { if ((n || 0) < 900) setTimeout(() => boot((n || 0) + 1), 100); return; }
if (W.quest) return; W.quest = true;
const C = S.C, G = J.Game, P = C.Player, St = J.rpg.Stats, M = J.WindM, K = S.K, TAU = Math.PI * 2, hyp = Math.hypot;
const { fl, setf, toast, sfx, at, glow, add, lam } = W, CX = W.CX, CZ = W.CZ, V = () => J.VFX;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
const inside = () => W.inside();
const v3 = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- UI ---------- */
let cssDone = false, objEl = null, backEl = null, blackEl = null;
function css() { if (cssDone) return; cssDone = true; const s = document.createElement('style');
  s.textContent = '#sk4{position:fixed;top:calc(env(safe-area-inset-top,0px) + 92px);left:50%;transform:translateX(-50%);z-index:61;width:max-content;max-width:min(70vw,340px);box-sizing:border-box;pointer-events:none;text-align:center;white-space:pre-line;font:800 12.5px/1.45 system-ui,sans-serif;color:#eafcff;background:rgba(8,22,30,.62);border:1px solid rgba(127,228,255,.45);border-radius:10px;padding:6px 12px}'
    + '#skBack{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 140px);z-index:62;padding:10px 16px;border-radius:12px;border:1px solid #7fe4ff;background:rgba(10,40,56,.92);color:#fff;font:800 13px system-ui,sans-serif}'
    + '@media (orientation:portrait){#sk4{top:calc(env(safe-area-inset-top,0px) + 300px)}#skBack{top:calc(env(safe-area-inset-top,0px) + 348px)}}'
    + '#skBlack{position:fixed;inset:0;z-index:49;background:#000;pointer-events:none;opacity:0;display:none}'
    + 'body.cutscene #sk4,body.cutscene #skBack{display:none!important}';
  document.head.appendChild(s);
  objEl = document.createElement('div'); objEl.id = 'sk4'; objEl.style.display = 'none'; document.body.appendChild(objEl);
  backEl = document.createElement('button'); backEl.id = 'skBack'; backEl.type = 'button'; backEl.style.display = 'none'; document.body.appendChild(backEl);
  backEl.addEventListener('pointerdown', e => e.stopPropagation()); backEl.addEventListener('click', () => W.goBack());
  blackEl = document.createElement('div'); blackEl.id = 'skBlack'; document.body.appendChild(blackEl); }
const black = o => { css(); blackEl.style.display = o > .01 ? 'block' : 'none'; blackEl.style.opacity = clamp(o, 0, 1); };
const note = (t, s) => E.note(t, s);
css();

/* ---------- Arsip Memori ---------- */
J.Fire32.archive.extra.push(
  ['sk_up', 'W-1 · Jembatan yang Patah', 'Di Shattered Skies, angin menjadi jalan bagi yang mau mengikuti arusnya.'],
  ['sk_bridge2', 'W-2 · Tiga Mekanisme', 'Tiga mekanisme kuno menyala berurutan dan membuka jalan menuju kerajaan.'],
  ['wind_given', 'W-3 · Wind Awakening', 'Tempest Warden mempercayakan kekuatan angin yang telah dijaganya.']);

/* ---------- aktor sinematik ---------- */
let clock = 0;
let headPiv = null;
function headPivot() { if (headPiv) return headPiv; const b = P.parts.body; const list = b.children.filter(c => c.isMesh && c.position.y > 1.6); if (!list.length) return null;
  headPiv = new T.Group(); headPiv.position.y = 1.6; b.add(headPiv); list.forEach(o => { b.remove(o); o.position.y -= 1.6; headPiv.add(o); }); return headPiv; }
/* pose pemain: {al:[x,z], ar:[x,z], ll, rl, b:[x,y], h:[x,y], lean, y, walk} */
const POSE = {
  idle: {}, wary: { ar: [-.55, .25], al: [-.25, -.28], ll: .22, rl: -.28, b: [.06, 0] },
  ready: { ar: [-.85, .2], al: [-.6, -.22], ll: .34, rl: -.34, b: [.12, 0] },
  raise: { ar: [-1.9, .2], al: [-.1, -.1], ll: .12, rl: -.15 },
  explain: { ar: [-1.15, .4], al: [-.35, -.3], b: [0, .08], talk: 1 },
  both: { ar: [-1.05, .55], al: [-1.05, -.55], ll: .1, rl: -.1, talk: 1 },
  gesture: { al: [-1.25, -.95], ar: [-.25, .12], h: [0, .55], b: [0, .18] },
  down: { h: [.42, 0], ar: [-.1, .08], al: [-.1, -.08] },
  shield: { ar: [-1.65, -.15], al: [-1.35, .35], ll: .45, rl: -.45, b: [.16, 0], y: -.08 },
  fallen: { lean: -1.32, y: .42, ar: [-.4, 1.25], al: [-.5, -1.15], ll: -.25, rl: -.55, h: [.35, 0] },
  getup: { lean: .42, y: -.35, ar: [-.75, .15], al: [-.55, -.3], ll: -1.25, rl: .5, h: [.1, 0] },
  reflex: { ar: [-1.72, .02], al: [-.3, -.35], ll: .25, rl: -.25, b: [-.08, 0] },
  absorb: { ar: [-1.72, .02], al: [-1.0, -.7], h: [-.3, 0], b: [-.14, 0] },
  lookhand: { al: [-1.3, -.12], ar: [-.1, .1], h: [.45, -.15] },
  clench: { ar: [-.95, .28], al: [-.05, -.12], ll: .16, rl: -.16, h: [.08, 0] },
  walk: { walk: 1 }
};
let pose = null, actorOn = false, leanNow = 0, yNow = 0;
function setPose(n) { pose = POSE[n] || {}; actorOn = true; }
function dropPose() { pose = null; actorOn = false; leanNow = yNow = 0; if (P.model) { P.model.rotation.order = 'XYZ'; P.model.rotation.x = 0; P.model.rotation.z = 0; } if (headPiv) headPiv.rotation.set(0, 0, 0); P.parts.body.rotation.y = 0; P.parts.armL.rotation.z = 0; P.parts.armR.rotation.z = 0; }
function applyPose(dt) {
  if (!actorOn || !pose) return; const p = pose, pr = P.parts, k = Math.min(1, dt * 9), h = headPivot();
  const sw = p.walk ? Math.sin(clock * 7.5) * .55 : 0, tk = p.talk ? Math.sin(clock * 5) * .12 : 0;
  const to = (o, key, v) => { o.userData['a' + key] = lerp(o.userData['a' + key] || 0, v, k); o.rotation[key] = o.userData['a' + key]; };
  const al = p.al || [-sw * .8, 0], ar = p.ar || [sw * .8, 0];
  to(pr.armL, 'x', al[0] - tk * .5); to(pr.armL, 'z', al[1]); to(pr.armR, 'x', ar[0] + tk); to(pr.armR, 'z', ar[1]);
  to(pr.legL, 'x', p.walk ? sw : (p.ll || 0)); to(pr.legR, 'x', p.walk ? -sw : (p.rl || 0));
  const b = p.b || [0, 0]; to(pr.body, 'x', b[0]); to(pr.body, 'y', b[1]);
  if (h) { const hh = p.h || [p.talk ? Math.sin(clock * 3.3) * .1 : 0, 0]; to(h, 'x', hh[0]); to(h, 'y', hh[1]); }
  leanNow = lerp(leanNow, p.lean || 0, Math.min(1, dt * 6)); yNow = lerp(yNow, p.y || 0, Math.min(1, dt * 7));
  if (P.model) { P.model.rotation.order = 'YXZ'; P.model.rotation.y = P.heading; P.model.rotation.x = leanNow; P.model.position.set(P.pos.x, P.pos.y + yNow, P.pos.z); }
}
/* letakkan pemain (koordinat lokal realm) */
function stand(x, z, heading) { const wx = CX + x, wz = CZ + z, h = W.groundAt(wx, wz); P.pos.set(wx, h < 0 ? 46 : h, wz); P.vy = 0; P.grounded = true; if (heading != null) P.heading = heading; if (P.model) { P.model.position.copy(P.pos); P.model.rotation.y = P.heading; } }
const turnTo = (h, dt, sp) => { let d = h - P.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); P.heading += d * Math.min(1, dt * (sp || 4)); };

let pup = null, pa = 'idle', pk = 0, pdim = 0, headProp = null, stranger = null, sa = 'idle', sk = 0, shieldM = null, shieldOn = 0, waveM = null, orbM = null, stones = null, dome = null;
function puppet(x, z, h) { if (!pup) { pup = M.warden(); G.scene.add(pup); } pup.visible = true; pup.position.set(CX + x, 46, CZ + z); pup.rotation.set(0, h || 0, 0); M.assemble(pup, 5); return pup; }
function dropPuppet() { if (pup) { G.scene.remove(pup); pup = null; } pdim = 0; pa = 'idle'; }
function getStranger() { if (!stranger) { stranger = M.stranger(); stranger.scale.setScalar(1.06); G.scene.add(stranger); stranger.visible = false; } return stranger; }
function dropStranger() { if (stranger) { G.scene.remove(stranger); stranger = null; } sa = 'idle'; }
function throneHead() { if (!headProp) { headProp = M.wardenHead(); G.scene.add(headProp); headProp.position.set(CX, 48.55, CZ - 247.6); headProp.scale.setScalar(1.05); headProp.userData.eyes.forEach(e => e.visible = false); } return headProp; }
const hi = () => { const h = throneHead(); h.position.set(CX, 48.55, CZ - 247.6); h.rotation.set(0, 0, 0); h.visible = true; h.userData.eyes.forEach(e => e.visible = false); return h; };
function makeStones() { if (stones) return stones; stones = new T.Group(); G.scene.add(stones); for (let i = 0; i < 20; i++) { const o = add(stones, J.EarthM.rockGeo(1 + i % 5), lam(i % 3 ? 0x767c80 : 0x59616b), 0, 0, 0); o.userData.s = .22 + (i % 4) * .16; o.scale.setScalar(o.userData.s); o.userData.a = i / 20 * TAU; } stones.visible = false; return stones; }
/* batu mengorbit: pusat (lokal), radius, tinggi, kecepatan */
function orbitStones(x, z, r, hgt, sp, dt) { makeStones().visible = true; stones.children.forEach((o, i) => { const a = o.userData.a + clock * sp * (i % 2 ? 1 : .75); const rr = r * (.75 + (i % 5) * .11); o.position.set(CX + x + Math.cos(a) * rr, 46 + .15 + hgt * (.25 + (i % 4) * .25) + Math.sin(clock * 2 + i) * .12 * (hgt > .2 ? 1 : 0), CZ + z + Math.sin(a) * rr); o.rotation.x += dt * sp; o.rotation.y += dt * sp * .7; }); }
function dust(x, y, z, n, spread) { for (let i = 0; i < 3; i++) V().burst(CX + x + (Math.random() - .5) * spread, y, CZ + z + (Math.random() - .5) * spread, { n: Math.ceil(n / 3), speed: 1.6, life: 1.5, s0: .7, s1: 1.8, c0: 0xc9c4b4, c1: 0x77736a, add: false, g: 1.5 }); }
function ceilingDust(dt, cx, cz) { if (Math.random() < dt * 9) V().burst(CX + cx + (Math.random() - .5) * 34, 56 + Math.random() * 3, CZ + cz + (Math.random() - .5) * 34, { n: 3, speed: .4, life: 1.8, s0: .35, s1: .06, c0: 0xd6d0c0, c1: 0x8a8578, add: false, g: 7 }); }
const windFx = (x, y, z, r, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, rr = r * (.4 + Math.random() * .6); V().emit ? V().emit({ x: x + Math.cos(a) * rr, y: y + Math.random() * 1.6, z: z + Math.sin(a) * rr, vx: -Math.sin(a) * 6, vy: 1.2, vz: Math.cos(a) * 6, life: .55, s0: .42, s1: .05, c0: 0xeaffff, c1: 0x7fd8ec }) : V().burst(x + Math.cos(a) * rr, y + Math.random() * 1.6, z + Math.sin(a) * rr, { n: 1, speed: 2, life: .5, s0: .4, s1: .05, c0: 0xeaffff, c1: 0x7fd8ec }); } };
function resetFx() { W.jit = 0; black(0); W.fogBoost = 0; W.windLevel = null; if (stones) stones.visible = false; shieldOn = 0; if (shieldM) shieldM.visible = false; if (waveM) waveM.visible = false; if (orbM) orbM.visible = false; if (dome) dome.visible = false; }

/* ---------- alat sinematik ---------- */
const sc = (a, b, la, lb) => ({ a, b, la, lb });
const shot = (d, site, cam, sub, extra) => Object.assign({ d, o: 'sp:' + site, cam, sub }, extra || {});
const say = (w, t) => [w, t];
const NOSUB = ['', ''];

/* ---- kedatangan: tiga pulau ---- */
const PW = 'sk_far';
S.defCut('wind_arrive', { mood: 'calm', shots: [
  shot(3, PW, sc([60, 170, 400], [55, 160, 380], [0, -5, -10], [0, -5, -10]), NOSUB, { title: 'BAB 4<small>WIND AWAKENING</small>', on: () => { black(1); stand(0, 156, Math.PI); S.syncEnv(true); W.fogBoost = 520; W.windLevel = .15; sfx('whoosh', .7); }, each: k => { W.windLevel = .15 + k * .75; } }),
  shot(7, PW, sc([60, 170, 400], [38, 128, 350], [0, -5, -10], [0, -8, -30]), say('', 'The Shattered Skies. Pulau-pulau melayang di atas jurang awan.'), { each: k => black(1 - k * 2.6) }),
  shot(4.5, PW, sc([95, 45, 150], [70, 32, 100], [0, 0, 20], [-5, 0, -40]), say('', 'Di kejauhan, sebuah kerajaan kuno berdiri di pulau terbesar.'), { on: () => { black(0); W.fogBoost = 300; } }),
  shot(4.5, 'sk_arrive', sc([3, 5.5, 12], [1.2, 3.4, 7], [0, 2, -14], [0, 1.8, -16]), say('KAU', 'Angin di sini... terasa seperti sedang mengawasi.'), { on: () => { W.fogBoost = 0; setPose('wary'); W.windLevel = .55; } })
], fin: () => { resetFx(); dropPose(); stand(0, 156, Math.PI); if (G.camState) { G.camState.yaw = P.heading + Math.PI; G.camState.pitch = .26; } setf('sk_arrived'); S.st.cuts.wind_arrive = true; S.syncEnv(true); } });

/* ---- jembatan angin ke pulau 2 ---- */
S.defCut('wind_bridge1', { mood: 'calm', shots: [
  shot(3.5, 'sk_mech1', sc([7, 5, 10], [5, 4, 8], [0, 2.8, 0], [0, 3, 0]), say('', 'Mekanisme kuno menyala.'), { on: () => { stand(0, 68, Math.PI); setPose('wary'); W.MECH.mech1.forced = true; sfx('charge', .8); } }),
  shot(4, 'sk_mech1', sc([15, 9, 6], [12, 8, 0], [0, 0, -18], [0, 0, -20]), say('', 'Angin berkumpul di antara kedua pulau.'), { on: () => sfx('whoosh', .9), each: () => windFx(CX, 49, CZ + 42 - Math.random() * 10, 5, 4) }),
  shot(4, 'sk_mech1', sc([20, 14, 8], [17, 13, 2], [0, -6, -22], [0, -6, -24]), say('', 'Jembatan energi angin terbentuk.'), { on: () => { W.show0 = true; V().flash('#dff', .3, .5); sfx('boom', .5); } }),
  shot(5, 'sk_ruin', sc([28, 30, 34], [14, 18, 20], [0, 0, -24], [0, 0, -30]), say('', 'Objective: menyeberang ke Stormbound Ruins.'))
], fin: () => { W.show0 = false; delete W.MECH.mech1.forced; setf('sk_bridge1'); resetFx(); dropPose(); stand(0, 68, Math.PI); S.st.cuts.wind_bridge1 = true; } });

/* ---- tiga mekanisme -> jalan ke kerajaan ---- */
const mOff = v => ['m1', 'm2', 'm3'].forEach(i => W.MECH[i].off = v);
S.defCut('wind_bridge2', { mood: 'tense', shots: [
  shot(2.2, 'sk_c', sc([0, 62, 74], [0, 58, 70], [0, -4, -10], [0, -4, -10]), say('', 'Ketiga mekanisme terhubung.'), { on: () => { stand(0, 8, Math.PI); setPose('wary'); mOff(true); } }),
  shot(1.8, 'sk_c', sc([0, 58, 70], [-8, 52, 62], [-20, -2, 4], [-32, -2, 6]), NOSUB, { on: () => { W.MECH.m1.off = false; sfx('charge', .8); } }),
  shot(1.8, 'sk_c', sc([-8, 52, 62], [10, 52, 62], [24, -2, 4], [34, -2, 4]), NOSUB, { on: () => { W.MECH.m2.off = false; sfx('charge', .9); } }),
  shot(1.8, 'sk_c', sc([10, 52, 62], [6, 54, 44], [30, 4, -30], [30, 4, -34]), NOSUB, { on: () => { W.MECH.m3.off = false; sfx('charge', 1); } }),
  shot(3, 'sk_main', sc([12, 9, 14], [9, 8, 11], [0, 3, 0], [0, 4, 0]), say('', 'Angin berkumpul di pusat reruntuhan.'), { on: () => { W.MECH.main.forced = true; sfx('boom', .6); }, each: () => windFx(CX, 45, CZ - 6, 6, 5) }),
  shot(3.5, 'sk_main', sc([18, 16, 10], [12, 13, -6], [0, -2, -40], [0, -2, -60]), say('', 'Jalan menuju pulau utama terbuka.'), { on: () => { W.show1 = true; V().flash('#dff', .3, .5); sfx('whoosh', 1); } }),
  shot(6, 'sk_far', sc([8, 30, 50], [4, 24, 6], [0, 2, -90], [0, 4, -100]), say('', 'Temukan sumber kekuatan di kerajaan kuno.'), { on: () => { W.fogBoost = 120; } })
], fin: () => { mOff(false); W.show1 = false; delete W.MECH.main.forced; setf('sk_bridge2'); resetFx(); dropPose(); stand(0, 8, Math.PI); S.st.cuts.wind_bridge2 = true; } });

/* ---- G + H: kepala batu dan kebangkitan ---- */
const SG = 'sk_stage';   // asal (0,-228); pemain +8, Warden -6, singgasana -19.6
let hHome = v3(CX, 48.55, CZ - 247.6);
function headTo(x, y, z) { const h = throneHead(); h.position.set(CX + x, y, CZ + z); return h; }
S.defCut('warden_rise', { mood: 'dark', shots: [
  shot(5, SG, sc([2.4, 4.2, 15], [1, 3.6, 9], [0, 2.6, -19.6], [0, 2.6, -19.6]), say('', 'Hanya sebuah kepala batu di atas singgasana kuno.'), { on: () => { dropPuppet(); hi(); stand(0, -220, Math.PI); setPose('wary'); W.windLevel = 0; } }),
  shot(5, SG, sc([.8, 3.2, -10], [0, 2.9, -16], [0, 2.5, -19.6], [0, 2.5, -19.6]), NOSUB, { each: k => { const s = k > .45 ? (k - .45) * .09 : 0; headTo((Math.random() - .5) * s, 48.55 + (Math.random() - .5) * s, -247.6); if (s && Math.random() < .12) { sfx('hit', .35); dust(0, 48.2, -247.4, 4, 2); } } }),
  shot(3, SG, sc([9, 5, 13], [9, 5, 13], [0, 3, -10], [0, 3, -10]), say('', 'Seluruh kerajaan bergetar hebat.'), { on: () => { sfx('rumble', 1); }, each: (k, dt) => { W.jit = .35; ceilingDust(dt * 3, 0, -225); setPose('ready'); } }),
  shot(4, SG, sc([12, 6.5, 15], [10, 5.5, 13], [0, 1.6, -7], [0, 1.6, -9]), say('', 'Debu jatuh. Batu-batu kecil berguncang di lantai.'), { each: (k, dt) => { W.jit = .08; ceilingDust(dt * 2, 0, -228); orbitStones(0, -236, 7, .12, .3, dt); setPose('wary'); } }),
  shot(4.5, SG, sc([4.5, 2.6, -11], [3.2, 3.4, -12], [0, 3.4, -19], [0, 4.6, -18]), say('', 'Kepala batu itu terangkat dari singgasana.'), { on: () => { W.jit = 0; sfx('rumble', .8); }, each: (k, dt) => { const e = ease(k); const h = headTo(0, 48.55 + e * 3.1, -247.6 + e * 1.5); h.rotation.y = Math.sin(e * 5) * .4; h.rotation.z = Math.sin(e * 3) * .12; if (Math.random() < .5) V().burst(h.position.x, h.position.y, h.position.z, { n: 1, speed: 1.5, life: .7, s0: .35, s1: .03, c0: 0x8ff6ff, c1: 0x2a8aa0 }); orbitStones(0, -245, 2.4, e * 2.5, 1.2, dt); } }),
  shot(5.5, SG, sc([-11, 4.5, 7], [-9, 4, 5], [0, 3, -9], [0, 3.4, -7]), say('', 'Bongkahan batu melayang. Pusaran angin terbentuk di aula.'), { on: () => { sfx('whoosh', 1); W.windLevel = .9; }, each: (k, dt) => { const e = ease(k); const h = headTo(0, 51.65 - e * 1.35, -246.1 + e * 12.1); h.rotation.set(0, Math.sin(e * 6) * .25, 0); orbitStones(0, -234, 6 - e * 2.4, 1 + e * 3, 1.4 + e * 2, dt); windFx(CX, 46.3, CZ - 234, 6, 3); setPose('ready'); W.jit = .05; } }),
  shot(9, SG, sc([6.5, 3.4, 4.5], [-5.5, 3.8, 4], [0, 2.4, -6], [0, 2.8, -6]), say('', 'Dada dan inti energi... bahu dan lengan... punggung... lalu kaki.'), { on: () => { throneHead().visible = false; const g = puppet(0, -234, 0); M.assemble(g, 1); g.userData.eyes.forEach(e => e.visible = false); pa = 'guard'; pdim = .85; S.cut.stage.st = 1; },
    each: (k, dt) => { const p = 1 + Math.min(4, k * 4.3); M.assemble(pup, p); if (Math.floor(p) > S.cut.stage.st) { S.cut.stage.st = Math.floor(p); sfx(S.cut.stage.st % 2 ? 'boom' : 'crack', .8); W.jit = .25; dust(0, 46.3, -234, 12, 4); } W.jit *= .9; orbitStones(0, -234, 3.8, 3.2 * (1 - k * .7), 3, dt); windFx(CX, 46.3, CZ - 234, 4.5, 2); } }),
  shot(5, SG, sc([2.2, .8, -.4], [1.3, 1.1, -1.6], [0, 3.2, -6], [0, 4, -6]), say('', 'Inti di dadanya menyala cyan. Matanya terbuka.'), { on: () => { stones.visible = false; M.assemble(pup, 5); sfx('charge', 1); }, each: k => { pdim = .85 * (1 - clamp(k * 2.2, 0, 1)); pup.userData.eyes.forEach(e => e.visible = k > .4); if (k > .55) pa = 'idle'; windFx(CX, 47, CZ - 234, 3, 2); } }),
  shot(4, SG, sc([15, 3.2, 1], [13.5, 3.2, 1], [0, 2.3, 1], [0, 2.3, 1]), say('', 'Tempest Warden berdiri.'), { on: () => { pa = 'idle'; setPose('ready'); W.jit = 0; } })
], fin: () => { if (headProp) headProp.visible = false; if (!pup) puppet(0, -234, 0); M.assemble(pup, 5); pup.userData.eyes.forEach(e => e.visible = true); pa = 'idle'; pdim = 0; resetFx(); dropPose(); stand(0, -220, Math.PI); setf('sk_risen'); S.st.cuts.warden_rise = true; } });

/* ---- I: dialog ---- */
let slamDone = false;
const slamFx = (x, z, r, big) => { V().ringWave(CX + x, CZ + z, 1, r, 0x9fefff, .8); dust(x, 46.4, z, big ? 30 : 16, r); W.jit = big ? .5 : .28; sfx('boom', big ? 1 : .8); };
S.defCut('warden_talk', { mood: 'tense', shots: [
  shot(6, SG, sc([1.7, 3.1, 12.2], [1.3, 3.5, 6.5], [0, 2.9, -6], [0, 3.6, -6]), say('TEMPEST WARDEN', 'Siapa yang berani menginjakkan kaki di kerajaan ini?'), { on: () => { puppet(0, -234, 0); stand(0, -220, Math.PI); setPose('wary'); pa = 'menace'; pk = 0; }, each: (k, dt) => { pk = clamp(k * 1.5, 0, 1); if (k < .35) { stand(0, -220 + ease(k / .35) * 1.3, Math.PI); setPose('walk'); } else setPose('raise'); orbitStones(0, -232.5, 2.6, .1 + (Math.random() * .06), .25, dt); } }),
  shot(5.5, SG, sc([2.6, 2.2, 4.4], [2.1, 2.2, 4.9], [0, 1.7, 9.3], [0, 1.7, 9.3]), say('PLAYER', 'Aku datang untuk mencari kekuatan yang tersembunyi di tempat ini.'), { on: () => { stand(0, -218.7, Math.PI); setPose('explain'); pa = 'idle'; if (stones) stones.visible = false; }, each: k => { setPose(k > .55 && k < .8 ? 'gesture' : 'explain'); } }),
  shot(2.4, SG, sc([2.6, .8, -.4], [2.2, .8, -.8], [0, 4, -6], [0, 4.1, -6]), say('TEMPEST WARDEN', 'Kekuatan?'), { on: () => { pa = 'raise'; pk = 0; setPose('wary'); }, each: (k, dt) => { pk = clamp(k * 2, 0, 1); orbitStones(0, -234, 3.6, k * 3, 2, dt); } }),
  shot(6.5, SG, sc([7.5, 2.6, 1.5], [6, 2.9, 0], [0, 2.8, -5], [0, 2.8, -5]), say('TEMPEST WARDEN', 'Manusia sepertimu tidak memahami apa yang telah terjadi di kerajaan ini!'), { on: () => { pa = 'swing'; S.cut.stage.n = 0; sfx('roar', .9); }, each: (k, dt) => { orbitStones(0, -234, 4.4, 3 * (1 - (k * 3 % 1)), 3.5, dt); const i = Math.floor(k * 3.2); if (i > S.cut.stage.n && i <= 3) { S.cut.stage.n = i; slamFx(i % 2 ? 4 : -4, -231 + i, 5); } W.jit *= .92; windFx(CX - 1.6, 47.5, CZ - 233, 1, 2); windFx(CX + 1.6, 47.5, CZ - 233, 1, 2); setPose('ready'); } }),
  shot(7.5, SG, sc([-2.7, 2.3, 4.6], [-1.9, 2.1, 5.4], [0, 1.8, 9.3], [0, 1.75, 9.3]), say('PLAYER', 'Aku tidak datang untuk menghancurkan tempat ini. Aku hanya ingin mengetahui kebenarannya.'), { on: () => { pa = 'idle'; if (stones) stones.visible = false; W.jit = 0; }, each: k => setPose(k < .3 ? 'both' : k < .52 ? 'gesture' : k < .7 ? 'ready' : k < .85 ? 'down' : 'ready') }),
  shot(6.5, SG, sc([3.4, 2, -.4], [2.6, 2.4, -.2], [0, 3.4, -6], [0, 3.5, -6]), say('TEMPEST WARDEN', 'Kalau begitu... buktikan bahwa kau pantas mendapatkan kekuatan yang telah kujaga!'), { on: () => { pa = 'defy'; pk = 0; slamDone = false; }, each: k => { pk = clamp((k - .15) * 1.4, 0, 1); if (k > .5) windFx(CX, 46.5, CZ - 230, 6, 4); setPose('ready'); } }),
  shot(3.6, SG, sc([6, 3.2, 5], [11, 5.5, 13], [0, 2.8, -5], [0, 2.2, -3]), say('TEMPEST WARDEN', ''), { keepSub: true, on: () => { pa = 'slam'; pk = 0; sfx('whoosh', 1); }, each: k => { pk = clamp(k / .65, 0, 1); if (k > .62 && !slamDone) { slamDone = true; slamFx(0, -231, 16, true); V().flash('#dff', .3, .4); setPose('shield'); } W.jit *= .94; } })
], fin: () => { resetFx(); dropPose(); dropPuppet(); stand(0, -219, Math.PI); if (G.camState) { G.camState.yaw = P.heading + Math.PI; G.camState.pitch = .3; } setf('sk_talked'); S.st.cuts.warden_talk = true; } });

/* ---- K: kekalahan & Wind Awakening ---- */
const down = () => W.PT.sk_down || (W.PT.sk_down = [0, -230]);
let stream = 0;
function energyStream(k) { const d = down(), a = v3(CX + d[0], 47.6, CZ + d[1] + .9), b = v3(P.pos.x, P.pos.y + 1.5, P.pos.z - .2);
  for (let i = 0; i < 6; i++) { const u = (clock * 1.3 + i / 6) % 1; if (u > k) continue; const q = a.clone().lerp(b, u); q.y += Math.sin(u * Math.PI) * 1.4; q.x += Math.sin(u * 9 + clock * 6) * .45; V().burst(q.x, q.y, q.z, { n: 3, speed: .5, life: .35, s0: .6, s1: .04, c0: 0xffffff, c1: 0x63e6ff }); } }
function fallBase() { const d = down(); puppet(d[0], d[1], 0); stand(d[0], d[1] + 7.5, Math.PI); }
S.defCut('warden_fall', { mood: 'calm', shots: [
  shot(4, 'sk_down', sc([5, 3, 9], [4, 3, 8], [0, 2.6, 0], [0, 2.4, 0]), say('', 'Tempest Warden berhenti menyerang. Angin di aula melambat.'), { on: () => { fallBase(); setPose('ready'); pa = 'stagger'; W.windLevel = .5; }, each: k => { pdim = k * .35; W.windLevel = .5 - k * .4; if (k > .6) pa = 'idle'; } }),
  shot(4.5, 'sk_down', sc([-5.5, 2.4, 7], [-4.5, 2.2, 6], [0, 2, 0], [0, 1.6, 0]), say('', 'Cahaya intinya meredup. Ia berlutut.'), { on: () => { pa = 'kneel'; pk = 0; }, each: k => { pk = ease(clamp(k * 1.25, 0, 1)); pdim = .35 + k * .35; if (k > .75 && !S.cut.stage.a) { S.cut.stage.a = 1; const d = down(); slamFx(d[0], d[1], 4); } W.jit *= .9; } }),
  shot(3.5, 'sk_down', sc([3, 1.4, 5], [2.4, 1.4, 4.6], [0, 1.8, 0], [0, 1.8, 0]), say('', 'Sebagian tubuhnya retak menjadi serpihan batu.'), { on: () => { const d = down(); sfx('crack', 1); for (let i = 0; i < 4; i++) V().burst(CX + d[0] + (i % 2 ? 1.5 : -1.5), 48.2, CZ + d[1], { n: 10, speed: 3, life: 1.1, s0: .45, s1: .1, c0: 0x8c939a, c1: 0x3a3f46, add: false, g: 9 }); }, each: (k, dt) => { const d = down(); orbitStones(d[0], d[1], 2.8, .06, .02, dt); } }),
  shot(3, 'sk_down', sc([7, 3, 12], [6, 3, 11], [0, 1.6, 3.6], [0, 1.6, 3.6]), say('', 'Kau berdiri di hadapannya.'), { on: () => setPose('idle') }),
  shot(3.5, 'sk_down', sc([4.5, 3, 5], [4, 2.8, 5], [0, 1.8, 2], [0, 1.8, 3]), say('TEMPEST WARDEN', 'Kau bertarung bukan untuk menguasai... Terimalah. Angin tidak bisa dipaksa.'), { on: () => { sfx('charge', .9); } }),
  shot(5.5, 'sk_down', sc([8, 3.2, 4], [6.5, 3, 6], [0, 1.9, 3.5], [0, 1.9, 5]), say('', 'Energi angin mengalir dari inti dadanya menuju dirimu.'), { on: () => { sfx('whoosh', 1); }, each: k => { energyStream(k * 1.8); setPose(k > .28 ? (k > .72 ? 'absorb' : 'reflex') : 'wary'); if (k > .72 && !S.cut.stage.f) { S.cut.stage.f = 1; V().flash('#dff', .45, .7); sfx('boom', .5); } } })
], fin: () => { pa = 'kneel'; pk = 1; pdim = .7; if (!pup) fallBase(); resetFx(); dropPose(); setf('sk_fallen'); S.st.cuts.warden_fall = true; } });

function give() {
  if (!(St.pre && St.pre.own && St.pre.own.wind)) { if (J.Pre.grant('wind') === false) return false; }
  if (!fl('wind_given')) { setf('wind_given'); setf('guardian_wind_done'); }
  return true;
}
W.give = give;
S.defCut('wind_awaken', { mood: 'light', aura: true, shots: [
  { d: 7, o: 'p', cam: { orb: { a0: 0, a1: TAU, r: 6, h: 2.2, lh: 1.4 } }, sub: say('', 'Angin menyelimuti tubuhmu.'), on: () => { if (!pup) fallBase(); setPose('absorb'); W.windLevel = .9; sfx('whoosh', 1); }, each: () => windFx(P.pos.x, P.pos.y + .2, P.pos.z, 1.9, 4) },
  { d: 3.2, o: 'p', cam: { a: [3, 1.6, -4.5], b: [3.4, 2, -5], la: [0, 1.5, 0], lb: [0, 1.5, 0] }, sub: say('', 'Cahaya menyebar, lalu perlahan memudar.'), on: () => { V().flash('#e8ffff', .5, 1); V().ringWave(P.pos.x, P.pos.z, 1, 14, 0x9ff4ff, 1.4); setPose('both'); sfx('boom', .4); } },
  { d: 3.5, o: 'p', cam: { a: [1.5, 2.1, -3.2], b: [1.1, 2, -2.6], la: [-.2, 1.6, 0], lb: [-.2, 1.6, 0] }, sub: say('', 'Kau menurunkan tangan dan memandanginya.'), on: () => { setPose('lookhand'); W.windLevel = .2; }, each: () => { if (Math.random() < .3) windFx(P.pos.x, P.pos.y + 1.2, P.pos.z, .5, 1); } },
  { d: 4.5, o: 'p', cam: { a: [0, 2.6, -7], b: [0, 2.8, -8], la: [0, 1.8, 0], lb: [0, 1.8, 0] }, sub: NOSUB, title: 'WIND AWAKENED<small>Element 4/6</small>', on: () => { give(); setPose('clench'); if (S.chime) S.chime(392); } }
], fin: () => { resetFx(); dropPose(); give(); S.st.cuts.wind_awaken = true; } });

/* ---- L: Orang Bertopeng ---- */
const rel = (dx, dz) => { const d = down(); return [d[0] + dx, d[1] + dz]; };
function placeStranger(dx, dz, h) { const g = getStranger(), p = rel(dx, dz); g.visible = true; g.scale.setScalar(1.06); g.position.set(CX + p[0], 46, CZ + p[1]); if (h != null) g.rotation.y = h; return g; }
const hand = () => { const g = getStranger(); g.updateMatrixWorld(true); return g.userData.hands[1].getWorldPosition(v3(0, 0, 0)); };
function orb(pos, s, op) { if (!orbM) { orbM = new T.Group(); G.scene.add(orbM); add(orbM, new T.SphereGeometry(1, 14, 10), new T.MeshBasicMaterial({ color: 0x030206 })); add(orbM, new T.SphereGeometry(1.45, 14, 10), new T.MeshBasicMaterial({ color: 0x241038, transparent: true, opacity: .55, depthWrite: false })); for (let i = 0; i < 3; i++) add(orbM, new T.TorusGeometry(1.7 + i * .25, .04, 4, 24, TAU * .75), new T.MeshBasicMaterial({ color: 0x120a1e, transparent: true, opacity: .8 })); }
  orbM.visible = true; orbM.position.copy(pos); orbM.scale.setScalar(s); orbM.children.forEach((o, i) => { if (i > 1) o.rotation.set(clock * (3 + i), clock * (2 + i), 0); }); }
const darkBits = (p, n, r) => { for (let i = 0; i < n; i++) V().burst(p.x + (Math.random() - .5) * r, p.y + (Math.random() - .5) * r, p.z + (Math.random() - .5) * r, { n: 1, speed: .6, life: .7, s0: .35, s1: .03, c0: 0x2a1438, c1: 0x030206, add: false }); };
function shield(on, k) { if (!shieldM) { shieldM = new T.Group(); G.scene.add(shieldM); add(shieldM, new T.SphereGeometry(1.45, 26, 16, Math.PI * .18, Math.PI * .64, Math.PI * .2, Math.PI * .6), new T.MeshBasicMaterial({ color: 0x2f9dff, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false })); add(shieldM, new T.SphereGeometry(1.5, 14, 9, Math.PI * .18, Math.PI * .64, Math.PI * .2, Math.PI * .6), new T.MeshBasicMaterial({ color: 0xbfeaff, wireframe: true, transparent: true, opacity: .45 })); }
  shieldM.visible = on; if (!on) return; const h = P.heading; shieldM.position.set(P.pos.x, P.pos.y + 1.3, P.pos.z); shieldM.rotation.set(0, h, 0); const s = .25 + .75 * k; shieldM.scale.set(s * (1 + Math.sin(clock * 30) * .02), s, s); }
let knock = null;
S.defCut('wind_stranger', { mood: 'dark', shots: [
  shot(4.5, 'sk_down', sc([.9, 2.9, 11.6], [.7, 2.6, 10.6], [0, 2, 0], [0, 1.8, 0]), say('', 'Angin berhenti. Cahaya meredup. Terdengar distorsi halus di belakangmu.'), { on: () => { if (!pup) fallBase(); pa = 'kneel'; pk = 1; pdim = .7; const p = rel(0, 7.5); stand(p[0], p[1], Math.PI); setPose('idle'); W.windLevel = 0; getStranger().visible = false; W.distort(3.5, .12); }, each: k => { W.storm = k * .32; } }),
  shot(5, 'sk_down', sc([-3.2, 1.6, 9], [-1.4, 2, 11.5], [2.4, .9, 17], [2.8, 1.9, 17]), say('', 'Seseorang berjubah hitam telah berdiri di sana.'), { on: () => { const g = placeStranger(3, 17, 0); g.rotation.y = Math.atan2(-3, -9.5); sa = 'idle'; W.distort(2.5, .18); } , each: () => darkBits(v3(stranger.position.x, 46.4, stranger.position.z), 1, 1.6) }),
  shot(4.2, 'sk_down', sc([3.6, 2.2, 8.6], [2.8, 2.15, 8.2], [0, 1.9, 7.5], [0, 1.9, 7.5]), NOSUB, { on: () => { W.storm = .32; }, each: (k, dt) => { turnTo(Math.atan2(3, 9.5), dt, 2.2); setPose(k < .45 ? 'idle' : 'ready'); } }),
  shot(6, 'sk_down', sc([.2, 2.5, 12.4], [1.3, 2.4, 13.5], [3, 2.1, 16.7], [3, 2.2, 16.7]), NOSUB, { on: () => { sa = 'raise'; sk = 0; W.distort(6, .22); P.heading = Math.atan2(3, 9.5); }, each: k => { if (k < .3) { sa = 'raise'; sk = k / .3; return; } sa = k < .86 ? 'charge' : 'release'; sk = k < .86 ? (k - .3) / .56 : (k - .86) / .14; const h = hand(); h.z -= .45; const s = k < .86 ? .05 + (k - .3) * .42 : .3; orb(h, s, 1); darkBits(h, 3, 2.4 - k); if (k > .7) W.jit = .06; } }),
  shot(5, 'sk_down', sc([9.5, 2.8, 12.5], [8.2, 2.5, 10], [1, 1.4, 10], [.5, 1.2, 7]), say('', 'Perisai Air menahan sebagian gelombang gelap... lalu pecah.'), { on: () => { const p = rel(0, 7.5); stand(p[0], p[1], Math.atan2(3, 9.5)); setPose('shield'); sa = 'release'; sk = 1; knock = { x: p[0], z: p[1], hit: false, from: hand() }; sfx('splash', .9); },
    each: (k, dt) => { if (!knock) return; const s = P.heading, f = Math.min(1, k / .3);
      if (k < .5) { shield(true, Math.min(1, k / .18)); const front = v3(P.pos.x + Math.sin(s) * 1.5, P.pos.y + 1.4, P.pos.z + Math.cos(s) * 1.5), a = knock.from; const q = a.clone().lerp(front, Math.min(1, Math.max(0, k - .08) / .22)); orb(q, .34 + f * .3, 1); darkBits(q, 3, 1.2); }
      if (k > .3 && k < .5) { if (!knock.hit) { knock.hit = true; sfx('boom', 1); W.distort(1.2, .25); V().flash('#9fd8ff', .35, .3); } W.jit = .3; if (Math.random() < .6) V().burst(P.pos.x + Math.sin(s) * 1.4, P.pos.y + 1.4, P.pos.z + Math.cos(s) * 1.4, { n: 5, speed: 6, life: .5, s0: .4, s1: .05, c0: 0xbfeaff, c1: 0x2f7fe0, add: false, g: 8 }); }
      if (k >= .5) { if (shieldM.visible) { shield(false); orbM.visible = false; V().burst(P.pos.x + Math.sin(s) * 1.3, P.pos.y + 1.4, P.pos.z + Math.cos(s) * 1.3, { n: 46, speed: 9, life: .9, s0: .5, s1: .06, c0: 0xdff4ff, c1: 0x2f7fe0, add: false, g: 12 }); sfx('splash', 1); W.jit = .4; setPose('fallen'); }
        const u = ease(Math.min(1, (k - .5) / .25)); stand(knock.x - Math.sin(s) * 3.2 * u, knock.z - Math.cos(s) * 3.2 * u); yNow = Math.max(yNow, Math.sin(u * Math.PI) * .8); W.jit *= .9; if (u >= 1 && !knock.land) { knock.land = true; sfx('hit', .9); dust(knock.x - Math.sin(s) * 3.2 - W.CX * 0, 46.2, knock.z - Math.cos(s) * 3.2, 12, 1.4); } } } }),
  shot(6.5, 'sk_down', sc([-6, 1.4, 9.5], [-5.2, 1.6, 8], [.8, 1.2, 6], [1.2, 1.4, 3]), say('', 'Ia berjalan pelan melewatimu, menuju Warden yang telah kalah.'), { on: () => { orbM && (orbM.visible = false); shield(false); W.jit = 0; const p = rel(-1, 4.6); stand(p[0], p[1], .3); setPose('fallen'); sa = 'walk'; placeStranger(3, 17); },
    each: (k, dt) => { setPose(k < .45 ? 'fallen' : 'getup'); const u = Math.min(1, k / .92); const g = placeStranger(lerp(3.2, 2.5, u), lerp(17, 1.8, u)); g.rotation.y = u < .97 ? Math.atan2(-.7, -15.2) : -1.9; sa = u < 1 ? 'walk' : 'idle'; if (Math.random() < .25) darkBits(v3(g.position.x, 46.2, g.position.z), 1, 1); } }),
  shot(6, 'sk_down', sc([-7, 3.2, 8], [-8.2, 3.6, 9.4], [.8, 2.6, .6], [.8, 3, .6]), say('', 'Kabut hitam menyelimuti keduanya... lalu mereka lenyap.'), { on: () => { placeStranger(2.5, 1.8, -1.9); sa = 'raise'; sk = 0; W.distort(5.5, .25); setPose('getup'); if (!dome) { dome = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: 0x040208, transparent: true, opacity: .9, depthWrite: false })); G.scene.add(dome); } },
    each: (k, dt) => { const d = down(); sk = clamp(k * 3, 0, 1); if (k > .3) sa = 'charge'; const lift = ease(clamp((k - .1) / .5, 0, 1)); if (pup) pup.position.y = 46 + lift * 1.5; orbitStones(d[0], d[1], 2.8, lift * 3.2, .5 + k * 2, dt); darkBits(v3(CX + d[0] + 1.2, 48, CZ + d[1] + .8), 3, 4.4);
      const grow = clamp((k - .45) / .38, 0, 1), shrink = clamp((k - .86) / .14, 0, 1); dome.visible = grow > 0; dome.position.set(CX + d[0] + 1.2, 47.8, CZ + d[1] + .8); dome.scale.setScalar(Math.max(.01, grow * 4.4 * (1 - shrink)) * (1 + Math.sin(clock * 24) * .03));
      if (k > .84) { if (pup) pup.visible = false; stranger.visible = false; stones.visible = false; } if (k > .9 && !S.cut.stage.gone) { S.cut.stage.gone = 1; V().flash('#1a0a2a', .5, .5); sfx('whoosh', .8); } } }),
  shot(5.5, 'sk_down', sc([.6, 3, 13], [.3, 3.2, 14.2], [0, 1.8, 0], [0, 1.8, 0]), say('', 'Aula kosong. Kau mengepalkan tangan.'), { on: () => { if (dome) dome.visible = false; dropPuppet(); dropStranger(); if (stones) stones.visible = false; const p = rel(-1, 4.6); stand(p[0], p[1], Math.PI); setPose('getup'); W.windLevel = .1; }, each: k => setPose(k < .3 ? 'getup' : k < .65 ? 'idle' : 'clench') })
], fin: () => { knock = null; dropPuppet(); dropStranger(); resetFx(); dropPose(); W.storm = 0; const p = rel(-1, 4.6); stand(p[0], p[1], 0); setf('sk_stranger'); S.st.cuts.wind_stranger = true; } });

/* ---- M: pertanda petir ---- */
const bolt = (a, b, w) => V().bolt(a, b, { color: 0xa9c4ff, width: w || (G.camera.position.y > 150 ? 2.6 : 1.2), life: .5, branches: 4 });
function strike(near) { const x = CX + (Math.random() - .5) * 220, z = CZ + (near ? -20 - Math.random() * 100 : 100 - Math.random() * 380); bolt(v3(x + (Math.random() - .5) * 30, 130, z), v3(x, 20 + Math.random() * 20, z)); V().flash('#c8d8ff', near ? .34 : .2, .22); sfx('thunder', near ? 1 : .7); }
let zap = 0;
const zaps = (dt, rate, near) => { zap -= dt; if (zap <= 0) { zap = rate * (.6 + Math.random() * .8); strike(near); } };
S.defCut('wind_omen', { mood: 'dark', shots: [
  shot(4.5, 'sk_down', sc([1.5, 3.2, -1], [1, 3, 1], [0, 2.2, 20], [0, 2.6, 22]), say('', 'Tiba-tiba kerajaan berguncang.'), { on: () => { const p = rel(-1, 4.6); stand(p[0], p[1], Math.PI); setPose('wary'); W.windLevel = .4; sfx('rumble', 1); zap = 2; }, each: (k, dt) => { W.jit = .25; const d = down(); ceilingDust(dt * 3, d[0], d[1] + 6); turnTo(0, dt, 2.5); } }),
  shot(6, 'sk_gate', sc([34, 42, -20], [58, 62, 16], [0, -4, 110], [0, 4, 130]), say('', 'Awan bergerak cepat. Di balik awan, pulau-pulau baru muncul.'), { on: () => { W.jit = 0; W.newIsles.visible = true; W.windLevel = .85; W.fogBoost = 340; sfx('whoosh', 1); }, each: k => { W.storm = .15 + k * .3; } }),
  shot(7, 'sk_c', sc([90, 58, 100], [66, 50, 122], [-40, 14, -70], [-30, 18, -90]), say('', 'Awan gelap berkumpul. Kilat menyambar di antara pulau-pulau melayang.'), { on: () => { dropPose(); W.fogBoost = 380; zap = .4; }, each: (k, dt) => { W.storm = .45 + k * .45; zaps(dt, 1.1 - k * .5, k > .6); } }),
  shot(9, 'sk_hall', sc([30, 190, -230], [50, 265, -320], [0, -30, 60], [0, -30, 80]), say('', 'Badai petir memenuhi langit The Shattered Skies.'), { on: () => { W.fogBoost = 950; sfx('thunder', 1); }, each: (k, dt) => { W.storm = .9 + k * .1; zaps(dt, .55, false); black((k - .66) * 3); } }),
  shot(5, 'sk_hall', sc([50, 265, -320], [50, 265, -320], [0, -30, 80], [0, -30, 80]), NOSUB, { title: 'CHAPTER 4 COMPLETED<small>WIND AWAKENING</small>', on: () => { black(1); W.windLevel = .25; if (S.chime) S.chime(262); } }),
  shot(5.5, 'sk_hall', sc([50, 265, -320], [50, 265, -320], [0, -30, 80], [0, -30, 80]), NOSUB, { title: 'THE JOURNEY CONTINUES...<small>NEXT: LIGHTNING AWAKENING</small>', on: () => { black(1); sfx('thunder', .5); } })
], fin: () => { resetFx(); dropPose(); W.storm = 0; W.newIsles.visible = false; const p = rel(-1, 4.6); stand(p[0], p[1], 0); if (G.camState) { G.camState.yaw = P.heading + Math.PI; G.camState.pitch = .28; } setf('sk_omen'); setf('ch4_done'); S.st.cuts.wind_omen = true; W.endCard = true; S.syncEnv(true); } });

/* ---------- boss: Tempest Warden ---------- */
S.BOSSES.tempest = { name: 'TEMPEST WARDEN', title: 'ELITE · PENJAGA ANGIN', base: 'golem', hp: 5000, dmg: 58, guard: .14, scale: 1, tint: 0x54e8ff, range: 4.5, kit: [['slam'], ['slam'], ['slam']], phases: [.66, .33], bar: 0x54e8ff, exp: 0, gold: [0, 0], custom: true,
  build: () => { const g = M.warden(); M.assemble(g, 5); return { group: g, mats: g.userData.mats, parts: {} }; } };
const bl0 = S.bossLine; S.bossLine = function (id) { if (id === 'tempest') return; return bl0 && bl0.apply(this, arguments); };
const boss = () => S.bossM && S.bossM.bossId === 'tempest' ? S.bossM : null;
let atk = null, cool = 2.5, barrierCd = 6, hits = [], seq = 0, sinceUlt = 3;
const fx = [], shots = [];
function effect(o, life, tick) { G.scene.add(o); fx.push({ o, t: 0, life, tick }); return o; }
const kc = C.Monsters.kill; C.Monsters.kill = function (m) { if (m && m.bossId === 'tempest') { m.hp = 1; m.downed = true; return; } return kc.apply(this, arguments); };
const hu0 = C.Monsters.hurt; C.Monsters.hurt = function (m, d) {
  if (m && m.bossId === 'tempest') { if (m.downed) return; const before = m.hp, r = hu0.apply(this, arguments); if (m.hp < before) hits.push(clock); return r; }
  return hu0.apply(this, arguments); };
const bp0 = S.bossPhase; S.bossPhase = function (m, ph) { const r = bp0 && bp0.apply(this, arguments);
  if (m && m.bossId === 'tempest') { endAtk(); E.clearTele(); cool = 2.2; seq = 0; sinceUlt = ph >= 3 ? 9 : sinceUlt;
    if (!St.dead) { St.hp = Math.min(St.maxHp, St.hp + St.maxHp * .3); if (C.UI.refresh) C.UI.refresh(); }
    S.bark('TEMPEST WARDEN', ph === 2 ? 'Kekuatan yang dipaksa hanya akan berbalik melukaimu!' : 'Kalau begitu, hadapi seluruh badai yang kujaga!', 4);
    note('FASE ' + ph + ' · HP-mu pulih sebagian.', 3); sfx('roar', .8); V().ringWave(m.pos.x, m.pos.z, 1, 18, 0x9ff4ff, .9); }
  return r; };
const circle = (p, r) => ({ t: 'c', x: p.x, z: p.z, r });
/* lantai kerajaan terang: telegraf memakai warna pekat (bukan additive) agar terlihat */
const solid = m => { m.material.blending = T.NormalBlending; m.material.needsUpdate = true; return m; };
const warnZone = (z, secs, fn) => { const o = E.telegraph(z, secs, fn, 0x0099cc); if (o && o.m) solid(o.m); return o; };
const A = (o, p) => Math.atan2(p.x - o.x, p.z - o.z);
const ringFx = (x, z, r) => { V().ringWave(x, z, 1, r, 0xbff6ff, .65); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; V().burst(x + Math.cos(a) * r * .8, 46.3, z + Math.sin(a) * r * .8, { n: 4, speed: 4, life: .7, s0: .6, s1: .1, c0: 0xc9c4b4, c1: 0x5a6068, add: false, g: 7 }); } };
function knockback(m, dist) { if (St.dead) return; const a = A(m.pos, P.pos); for (let d = dist; d > .3; d -= .6) { const x = P.pos.x + Math.sin(a) * d, z = P.pos.z + Math.cos(a) * d; if (Math.abs(x - CX) < 23 && z - CZ > -245 && z - CZ < -203) { P.pos.x = x; P.pos.z = z; break; } } }
const ATK = W.ATK = { cyclone: { name: 'Cyclone Slam', pose: 'slam', wind: 1.35, rec: 1.3 }, gust: { name: 'Stone Gust', pose: 'gust', wind: 1.0, rec: .9 }, barrier: { name: 'Tornado Barrier', pose: 'barrier', wind: .8, rec: 1.3, hold: 4.2 }, quake: { name: 'Windquake', pose: 'quake', wind: 1.2, rec: 1.1 }, ultimate: { name: 'Ancient Tempest', pose: 'ultimate', wind: 3.4, rec: 2.4 } };
function endAtk() { W.ultZone = null; if (atk) { atk.extra.forEach(o => G.scene.remove(o)); if (atk.name === 'barrier') { const b = boss(); if (b) b.aiShield = 0; } } atk = null; }
function startAtk(name, b) {
  const d = ATK[name]; const a = atk = { name, def: d, t: 0, fired: false, extra: [], tick: 0 }; b.heading = A(b.pos, P.pos); W.lastAtk = name;
  note(d.name + '!', 1.5); sfx(name === 'ultimate' ? 'charge' : 'whoosh', .8);
  if (name === 'cyclone') warnZone(circle(b.pos, 8.5), d.wind, () => { if (atk !== a) return; ringFx(b.pos.x, b.pos.z, 8.5); S.shake(.55, .6); sfx('boom', .9); if (E.hit(circle(b.pos, 8.5), b.def.dmg * 1.15)) knockback(b, 5); });
  if (name === 'quake') { const z = { t: 'b', x: b.pos.x, z: b.pos.z, a: b.heading, len: 30, w: b.sb.phase >= 3 ? 2.8 : 2.3 };
    const lines = b.sb.phase >= 2 ? [z, Object.assign({}, z, { a: z.a + .6 }), Object.assign({}, z, { a: z.a - .6 })] : [z];
    lines.forEach((q, li) => { const g = new T.Group(); g.position.set(q.x, 46.14, q.z); let px = 0, pz = 0, dir = q.a; for (let i = 0; i < 10; i++) { const L = 3, m = add(g, W.geo.box, glow(0x8ff6ff, .85)); dir = q.a + (Math.random() - .5) * .7; m.position.set(px + Math.sin(dir) * L / 2, 0, pz + Math.cos(dir) * L / 2); m.scale.set(.22, .05, L); m.rotation.y = dir; px += Math.sin(dir) * L; pz += Math.cos(dir) * L; }
      G.scene.add(g); a.extra.push(g);
      warnZone(q, d.wind, () => { if (atk !== a) return; for (let k = 3; k < q.len; k += 3) { const x = q.x + Math.sin(q.a) * k, zz = q.z + Math.cos(q.a) * k; V().burst(x, 46.3, zz, { n: 7, speed: 5, life: .7, s0: .55, s1: .1, c0: 0xdffcff, c1: 0x4a5a66, add: false, g: 11 }); } sfx('crack', .9); S.shake(.35, .5); E.hit(q, b.def.dmg); }); }); }
  if (name === 'gust') { const n = 3 + Math.min(2, b.sb.phase - 1); for (let i = 0; i < n; i++) { const o = new T.Group(); const s = .34 + (i % 3) * .14; add(o, J.EarthM.rockGeo(1 + i % 5), lam(0x6b747e), 0, 0, 0, s, s, s); add(o, W.geo.oct, glow(0x54e8ff, .5), 0, 0, -.5, s * .5, s * .5, s * 2.2);
      o.visible = false; G.scene.add(o); shots.push({ o, b, wait: d.wind + i * .28, i, n, v: null, t: 0 }); } }
  if (name === 'barrier') { const g = new T.Group(); for (let i = 0; i < 7; i++) { const m = add(g, W.geo.tor, glow(i % 2 ? 0xbff6ff : 0x54c8e8, .4), 0, .4 + i * .75, 0, 2.2 + i * .14, 2.2 + i * .14, 2); m.rotation.x = Math.PI / 2; } for (let i = 0; i < 10; i++) add(g, J.EarthM.rockGeo(1 + i % 5), lam(0x6b747e), Math.cos(i) * 3, .6 + i * .5, Math.sin(i) * 3, .26, .3, .22); g.scale.setScalar(.1); G.scene.add(g); a.extra.push(g); b.aiShield = d.wind + d.hold; barrierCd = 16; }
  if (name === 'ultimate') { sinceUlt = 0; const g = new T.Group(); for (let i = 0; i < 22; i++) add(g, J.EarthM.rockGeo(1 + i % 5), lam(0x707a86), 0, 0, 0, .55, .7, .45); G.scene.add(g); a.extra.push(g);
    /* celah aman: sektor di sisi pemain, digeser agar harus bergerak */
    const gapA = A(b.pos, P.pos) + (Math.random() < .5 ? -1 : 1) * (.9 + Math.random() * .5), half = .62; a.gap = gapA;
    const zone = { t: 's', x: b.pos.x, z: b.pos.z, a: gapA + Math.PI, h: Math.PI - half, r: 30 };
    const mk = (start, len, col, op) => { const m = new T.Mesh(new T.CircleGeometry(zone.r, 48, start - Math.PI / 2, len), glow(col, op)); solid(m); m.rotation.x = -Math.PI / 2; m.position.set(zone.x, 46.17, zone.z); G.scene.add(m); a.extra.push(m); return m; };
    W.ultZone = zone; a.warn = mk(zone.a - zone.h, zone.h * 2, 0x1c6fa8, .3); a.safeM = mk(gapA - half, half * 2, 0x22c55e, .55); a.zone = zone;
    S.bark('TEMPEST WARDEN', 'ANCIENT TEMPEST!', 2.5); note('Lari ke CELAH HIJAU!', 3); }
}
W.startAtk = n => { const b = boss(); if (b) { endAtk(); E.clearTele(); startAtk(n, b); } };
function shotTick(dt) {
  for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i], b = s.b; let gone = false;
    if (b.dead || !boss() || b.downed) gone = true;
    else if (s.wait > 0) { s.wait -= dt; const side = (s.i - (s.n - 1) / 2) * 1.5; s.o.visible = true; s.o.position.set(b.pos.x + Math.cos(b.heading) * side, 49.6 + Math.sin(clock * 4 + s.i) * .2 + (s.i % 2) * .6, b.pos.z - Math.sin(b.heading) * side); s.o.rotation.y = A(s.o.position, P.pos);
      if (s.wait <= 0) { const tx = P.pos.x, ty = P.pos.y + 1, tz = P.pos.z, p = s.o.position, d = Math.hypot(tx - p.x, ty - p.y, tz - p.z) || 1; s.v = v3((tx - p.x) / d * 23, (ty - p.y) / d * 23, (tz - p.z) / d * 23); s.o.lookAt(tx, ty, tz); sfx('whoosh', .5); } }
    else { s.t += dt; s.o.position.addScaledVector(s.v, dt); const p = s.o.position;
      if (!St.dead && hyp(p.x - P.pos.x, p.z - P.pos.z) < 1.25 && Math.abs(p.y - P.pos.y - 1) < 1.6) { St.hurt(Math.round(b.def.dmg * .65)); gone = true; }
      else if (p.y < 46.1 || s.t > 2 || Math.abs(p.x - CX) > 24.5) gone = true;
      if (gone) { V().burst(p.x, p.y, p.z, { n: 9, speed: 5, life: .5, s0: .5, s1: .08, c0: 0xdffcff, c1: 0x5a6872, add: false, g: 9 }); sfx('hit', .4); } }
    if (gone) { G.scene.remove(s.o); shots.splice(i, 1); } }
}
function clearFight() { endAtk(); E.clearTele(); shots.forEach(s => G.scene.remove(s.o)); shots.length = 0; hits.length = 0; }
function atkTick(dt, m) {
  const a = atk, d = a.def; a.t += dt;
  if (a.name === 'barrier') { const g = a.extra[0]; if (g) { g.position.set(m.pos.x, 46, m.pos.z); g.rotation.y += dt * 7; g.scale.setScalar(Math.min(1, a.t / d.wind) * (a.t > d.wind + d.hold ? Math.max(.05, 1 - (a.t - d.wind - d.hold) * 3) : 1)); }
    if (a.t > d.wind && a.t < d.wind + d.hold) { a.tick -= dt; if (!St.dead && hyp(P.pos.x - m.pos.x, P.pos.z - m.pos.z) < 3.9 && a.tick <= 0) { a.tick = 1.1; St.hurt(Math.round(m.def.dmg * .35)); knockback(m, 4.5); sfx('whoosh', .7); } }
    if (a.t > d.wind + d.hold) m.aiShield = 0;
    if (a.t > d.wind + d.hold + d.rec) { endAtk(); cool = .8; } return; }
  if (a.name === 'ultimate') { const g = a.extra[0], k = Math.min(1, a.t / d.wind); const R = k < .7 ? 7 : 7 + (k - .7) * 30;
    if (g) { g.position.set(m.pos.x, 46, m.pos.z); g.children.forEach((o, i) => { const q = i / 22 * TAU + a.t * (1 + k * 4); o.position.set(Math.cos(q) * R, 1 + k * 6 + Math.sin(a.t * 3 + i) * .4, Math.sin(q) * R); o.rotation.x += dt * 5; }); }
    if (!a.fired) { windFx(m.pos.x, 46.2, m.pos.z, 4 + k * 12, 2 + Math.round(k * 4)); if (a.safeM) a.safeM.material.opacity = .5 + .15 * Math.sin(a.t * 9); if (a.warn) a.warn.material.opacity = .22 + k * .3;
      if (a.t >= d.wind) { a.fired = true; W.ultZone = null; if (a.warn) a.warn.visible = false; if (a.safeM) a.safeM.visible = false; if (g) g.visible = false; ringFx(m.pos.x, m.pos.z, 24); V().flash('#e8ffff', .4, .4); S.shake(.9, 1); sfx('boom', 1); sfx('thunder', .5); E.hit(a.zone, m.def.dmg * 1.9); } }
    if (a.t > d.wind + d.rec) { endAtk(); cool = 1.2; } return; }
  if (a.t > d.wind + d.rec) { endAtk(); cool = m.sb.phase >= 3 ? .35 : m.sb.phase === 2 ? .7 : 1.1; }
}
function choose(m, dist) {
  hits = hits.filter(t => clock - t < 3);
  if (m.sb.phase >= 2 && sinceUlt >= (m.sb.phase >= 3 ? 5 : 7)) return 'ultimate';
  if (hits.length >= 6 && dist < 6 && barrierCd <= 0) return 'barrier';
  if (dist < 7.5) return seq++ % 3 === 2 ? 'quake' : 'cyclone';
  if (dist < 17) return seq++ % 3 === 2 ? 'quake' : 'gust';
  return seq++ % 2 ? 'quake' : 'gust';
}
function spawnWarden() {
  const p = { x: CX, z: CZ - 234 }, m = S.spawnBoss('tempest', p, 'sky4', { lv: 16 }); m.radius = 1.9; m.heading = 0; m.sb.t = 999; m.group.position.y = m.pos.y = 46; atk = null; cool = 2.6; seq = 0; sinceUlt = 2; barrierCd = 4;
  return m;
}
function removeWarden() { const m = boss(); if (m) S.removeBoss(m); clearFight(); }
W.onDeath = () => removeWarden();
W.onLeave = () => { removeWarden(); dropPuppet(); };
const an0 = S.animate; S.animate = function (m, dt) {
  if (m.bossId !== 'tempest') return an0.apply(this, arguments);
  const d = atk && atk.def; let act = m.moving ? 'walk' : 'idle', k = 0;
  if (atk) { const rec = atk.name === 'barrier' ? atk.t > d.wind + d.hold : atk.t > d.wind + .25; if (rec) { act = 'recover'; k = 1; } else { act = d.pose; k = Math.min(1, atk.t / d.wind); } }
  M.poseWarden(m.group, clock, act, k, { hit: m.flash > 0 });
  if (m.group.userData.stepped) { S.shake(.16, .22); V().burst(m.pos.x, 46.2, m.pos.z, { n: 9, speed: 3.5, life: .6, s0: .9, s1: .1, c0: 0xc9c4b4, c1: 0x6a665c, add: false }); V().ringWave(m.pos.x, m.pos.z, .5, 3.2, 0x9ff4ff, .35); sfx('hit', .5); }
};
const inArena = () => inside() && Math.abs(P.pos.x - CX) < 25 && P.pos.z - CZ < -201 && P.pos.z - CZ > -255;
function fight(dt) {
  const m = boss(), want = S.isActive('wind_07') && !fl('sk_beaten') && inArena();
  if (!m) { if (want && !St.dead && !S.busy()) spawnWarden(); return; }
  if (!inArena() || St.dead) { removeWarden(); return; }
  barrierCd -= dt;
  m.sb.t = 99; m.sb.cast = null; m.stunT = Math.max(m.stunT, .2); m.moving = false; m.kb.set(0, 0, 0);
  m.pos.x = clamp(m.pos.x, CX - 20, CX + 20); m.pos.z = clamp(m.pos.z, CZ - 244, CZ - 206); m.pos.y = 46;
  if (m.downed) { W.PT.sk_down = [clamp(m.pos.x - CX, -10, 10), clamp(m.pos.z - CZ, -236, -221)]; clearFight(); S.removeBoss(m); setf('sk_beaten'); const d = down(); puppet(d[0], d[1], 0); pa = 'stagger'; return; }
  if (S.busy() || m.riseT > 0) return;
  shotTick(dt);
  if (atk) { atkTick(dt, m); return; }
  const dx = P.pos.x - m.pos.x, dz = P.pos.z - m.pos.z, d = hyp(dx, dz);
  let diff = Math.atan2(dx, dz) - m.heading; diff = Math.atan2(Math.sin(diff), Math.cos(diff)); m.heading += diff * Math.min(1, dt * 3.5);
  cool -= dt;
  if (d > 6 && cool > .05) { const v = 3.3 * dt; m.pos.x += dx / d * v; m.pos.z += dz / d * v; m.moving = true; }
  if (cool <= 0) { sinceUlt++; startAtk(choose(m, d), m); }
}

/* ---------- jenis objektif & quest ---------- */
K.wflag = { tick(q, o) { const n = o.flags.filter(fl).length, t = o.label + (o.flags.length > 1 ? ' (' + n + '/' + o.flags.length + ')' : ''); if (o.text !== t) o.text = t; if (n === o.flags.length) S.addProg(q, 1); } };
K.wcut = { tick(q, o) { if (fl(o.flag)) return S.advance(q.id); if (S.st.cuts[o.id]) { setf(o.flag); return S.advance(q.id); } if (S.busy() || S.cut.active || St.dead || !inside() || W.flying()) return; if (o.ready && !o.ready()) return; S.cutscene(o.id); } };
const hasWind = () => !!(St.pre && St.pre.own && St.pre.own.wind);
const bab3 = () => fl('ch4_ready') || fl('earth_done');
const eligible = () => !!St.pre && bab3() && !hasWind();   // save lama (pre=null) tidak terkena
let prev = null;
const Q = (id, name, loc, desc, o, extra) => { S.addQuest(Object.assign({ id, name, loc, desc, obj: o, ch: 0, type: 'main', auto: true, lvl: 14, req: prev ? [prev] : [], cond: prev ? undefined : eligible, reward: { exp: 140 } }, extra)); prev = id; };
const flags = (label, list) => ({ k: 'wflag', label, flags: list, text: label });
const cut = (id, flag, text, ready) => ({ k: 'wcut', id, flag, text, ready });
const zz = () => P.pos.z - CZ, xx = () => P.pos.x - CX;
Q('wind_00', 'The Shattered Skies', 'The Shattered Skies', 'Portal hitam membawamu ke langit yang pecah.', [cut('wind_arrive', 'sk_arrived', 'Tiba di Shattered Skies')]);
Q('wind_01', 'Broken Skybridge', 'Broken Skybridge', 'Cari jalan menuju bagian atas pulau.', [
  flags('Seberangi jembatan yang runtuh ke arah barat', ['sk_path']),
  flags('Gunakan arus angin (lingkaran cyan) untuk naik', ['sk_up'])], { reward: { exp: 220 } });
Q('wind_02', 'The Bridge Guardians', 'Broken Skybridge', 'Kalahkan penjaga dan aktifkan mekanisme kuno.', [
  flags('Kalahkan penjaga jembatan', ['sk_g1']),
  flags('Aktifkan mekanisme kuno', ['sk_mech1']),
  cut('wind_bridge1', 'sk_bridge1', 'Saksikan jalan angin terbentuk')], { reward: { exp: 320, gold: 120 } });
Q('wind_03', 'Stormbound Ruins', 'Stormbound Ruins', 'Seberangi jembatan angin.', [flags('Menyeberang ke Stormbound Ruins', ['sk_ruin'])]);
Q('wind_04', 'Three Ancient Seals', 'Stormbound Ruins', 'Tiga mekanisme kuno mengunci jalan ke kerajaan.', [
  flags('Aktifkan mekanisme: barat (pusaran), timur (embusan), timur laut (penjaga)', ['sk_m1', 'sk_m2', 'sk_m3']),
  flags('Aktifkan mekanisme utama di pusat reruntuhan', ['sk_main']),
  cut('wind_bridge2', 'sk_bridge2', 'Saksikan jalan ke pulau utama')], { reward: { exp: 450, gold: 200 } });
Q('wind_05', 'The Fallen Kingdom', 'The Fallen Kingdom', 'Temukan sumber kekuatan di kerajaan kuno.', [
  flags('Masuki halaman kerajaan', ['sk_court']),
  flags('Jelajahi: gerbang, koridor, aula pilar', ['sk_hall']),
  flags('Temukan ruang singgasana', ['sk_throne'])], { reward: { exp: 350 } });
Q('wind_06', 'The Stone Head', 'Ruang Singgasana', 'Sesuatu menunggu di singgasana.', [
  cut('warden_rise', 'sk_risen', 'Dekati singgasana', () => inArena() && zz() < -213),
  cut('warden_talk', 'sk_talked', 'Hadapi penjaga', () => inArena())]);
Q('wind_07', 'Tempest Warden', 'Ruang Singgasana', 'Buktikan bahwa kau pantas.', [flags('Kalahkan Tempest Warden: hindari area cyan', ['sk_beaten'])], { reward: { exp: 600, gold: 400 } });
Q('wind_08', 'Wind Awakening', 'Ruang Singgasana', 'Terima kekuatan angin.', [
  cut('warden_fall', 'sk_fallen', 'Tempest Warden tumbang', () => inArena()),
  cut('wind_awaken', 'wind_given', 'Terima Wind Awakening', () => inArena())], { reward: { exp: 900, gold: 500 } });
Q('wind_09', 'The Masked Stranger', 'Ruang Singgasana', 'Kau tidak sendirian.', [cut('wind_stranger', 'sk_stranger', 'Orang Bertopeng', () => inArena())]);
Q('wind_10', 'Omen of Lightning', 'The Fallen Kingdom', 'Langit berubah.', [cut('wind_omen', 'sk_omen', 'Lihat apa yang terjadi di langit', () => inArena())], { reward: { exp: 300 } });
prev = null;

/* ---------- interaksi mekanisme ---------- */
const act = (id, site, label, on, fn, r) => { const p = at(site); S.addInter({ id, x: p.x, z: p.z, r: r || 3.6, realm: 'skies', label, on: () => on() && !S.cut.active, fn }); };
const lit = (flag, text) => { setf(flag); sfx('charge', 1); const i = flag === 'sk_mech1' ? 'mech1' : flag === 'sk_main' ? 'main' : flag.slice(3), g = W.MECH[i].g.position; V().ringWave(g.x, g.z, 1, 10, 0x9ff4ff, 1); note(text, 4); };
act('sk_mech1', 'sk_mech1', 'AKTIFKAN MEKANISME', () => S.isActive('wind_02') && !fl('sk_mech1'), () => { if (!fl('sk_g1')) return note('Mekanisme tidak bereaksi selama para penjaga masih berdiri.', 3.5); lit('sk_mech1', 'Mekanisme kuno menyala.'); });
const seal = (i, g, name) => act('sk_' + i, 'sk_' + i, 'AKTIFKAN MEKANISME', () => S.isActive('wind_04') && !fl('sk_' + i), () => { if (!fl(g)) return note('Penjaga masih mengganggu aliran angin. Kalahkan dulu.', 3.5); lit('sk_' + i, name + ' menyala.'); });
seal('m1', 'sk_w1', 'Mekanisme barat'); seal('m2', 'sk_w2', 'Mekanisme timur'); seal('m3', 'sk_w3', 'Mekanisme timur laut');
act('sk_main', 'sk_main', 'AKTIFKAN MEKANISME UTAMA', () => S.isActive('wind_04') && !fl('sk_main'), () => { const n = ['sk_m1', 'sk_m2', 'sk_m3'].filter(fl).length; if (n < 3) return note('Mekanisme utama butuh ketiga mekanisme (' + n + '/3).', 3.5); lit('sk_main', 'Mekanisme utama menyala.'); });
act('sk_exit', 'sk_arrive', 'KEMBALI KE NEXUS', () => true, () => { removeWarden(); W.removeMons(); S.teleport(3, 3, 0); }, 3);

/* ---------- masuk kembali ke Bab 4 ---------- */
const started = () => !!(S.st.q.wind_00);
W.begin = function () {   // dipanggil di akhir Bab 3 (portal) atau dari tombol
  if (!eligible() && !started()) return false;
  if (!started()) S.start('wind_00');
  if (!inside()) { const id = fl('sk_arrived') ? W.checkpoint() : 'sk_arrive'; const p = at(id); P.pos.set(p.x, p.y, p.z); P.vy = 0; P.grounded = true; if (P.model) P.model.position.copy(P.pos); S.syncEnv(true); if (J.CameraRig) J.CameraRig.first = true; }
  return true;
};
W.goBack = function () {
  if (S.busy() || St.dead || inside()) return;
  if (!started()) { if (!eligible()) return; S.start('wind_00'); }
  S.fade(true); setTimeout(() => { W.begin(); S.fade(false); }, 450);
};
W.eligible = eligible;

/* ---------- objektif di layar ---------- */
function objective() {
  if (!inside() || S.busy()) return '';
  if (S.isActive('wind_01')) return fl('sk_path') ? 'Naik lewat arus angin (lingkaran cyan)' : 'Cari jalan ke barat: jembatan utama sudah runtuh';
  if (S.isActive('wind_02')) return !fl('sk_g1') ? 'Kalahkan penjaga jembatan' : 'Aktifkan mekanisme kuno';
  if (S.isActive('wind_03')) return 'Menyeberang ke Stormbound Ruins (utara)';
  if (S.isActive('wind_04')) { const n = ['sk_m1', 'sk_m2', 'sk_m3'].filter(fl).length; if (n < 3) return 'Mekanisme ' + n + '/3' + (fl('sk_m1') ? '' : '\nBarat: tunggu pusaran menjauh') + (fl('sk_m2') ? '' : '\nTimur: berlindung di balik pilar') + (fl('sk_m3') ? '' : '\nTimur laut: arus angin naik'); return 'Aktifkan mekanisme utama di pusat'; }
  if (S.isActive('wind_05')) return fl('sk_hall') ? 'Temukan ruang singgasana (utara)' : 'Temukan sumber kekuatan di kerajaan kuno';
  if (S.isActive('wind_06')) return 'Dekati singgasana';
  if (S.isActive('wind_07')) return inArena() ? '' : 'Kembali ke ruang singgasana';
  return '';
}

/* ---------- tick ---------- */
let prep = 3, barkT = 0;
G.register({ name: 'wind_quest', update(dt) { if (!S.st) return; try {
  clock += dt;
  const q = S.st.q.wind_00;
  /* pemain yang sudah menamatkan Bab 3 sebelum V2.18 */
  if (inside()) {
    const z = zz(), x = xx(), y = P.pos.y;
    if (!W.flying() && !S.cut.active) {
      if (!fl('sk_path') && x < -14 && z < 112 && y < 44) setf('sk_path');
      if (!fl('sk_up') && y > 46 && z < 92 && z > 45) { setf('sk_path'); setf('sk_up'); note('Titik aman tersimpan.', 2.5); }
      if (fl('sk_bridge1') && !fl('sk_ruin') && z < 30 && z > -40) setf('sk_ruin');
      if (fl('sk_bridge2') && z < -82 && !fl('sk_court')) { setf('sk_court'); note('The Fallen Kingdom.', 3); if (C.UI.banner) C.UI.banner('THE FALLEN KINGDOM'); }
      if (fl('sk_court') && z < -154 && Math.abs(x) < 26 && !fl('sk_hall')) setf('sk_hall');
      if (fl('sk_court') && z < -203 && Math.abs(x) < 26) { if (!fl('sk_throne')) setf('sk_throne'); if (!fl('sk_near')) setf('sk_near'); }
      /* suasana makin misterius */
      barkT -= dt; if (S.isActive('wind_05') && z < -125 && barkT <= 0) { barkT = 14; if (z > -203) { sfx('rumble', .25); ceilingDust(3, x, z); } }
    }
    ceilingDust(S.isActive('wind_05') && zz() < -150 ? dt * .25 : 0, x, z);
  }
  if (headProp || (inside() && zz() < -90)) { const show = !fl('sk_risen') && inside(); if (show) throneHead(); if (headProp && !S.cut.active) { headProp.visible = show; if (show) headProp.position.copy(hHome); } }
  fight(dt);
  /* boneka Warden: berlutut di aula sampai dibawa Orang Bertopeng; juga dipulihkan setelah muat ulang */
  if (inside() && !S.cut.active) {
    const wait = fl('sk_beaten') && !fl('sk_stranger') && !boss(), talkWait = fl('sk_risen') && !fl('sk_talked');
    if (wait && !pup) { const d = down(); puppet(d[0], d[1], 0); pa = fl('sk_fallen') ? 'kneel' : 'stagger'; pk = 1; pdim = fl('sk_fallen') ? .7 : 0; }
    else if (talkWait && !pup) { puppet(0, -234, 0); pa = 'idle'; pdim = 0; }
    else if (!wait && !talkWait && pup) dropPuppet();
    if (!fl('sk_stranger') && stranger) dropStranger();
  }
  if (pup && pup.visible) M.poseWarden(pup, clock, pa, pk, { dim: pdim });
  if (stranger && stranger.visible) M.poseStranger(stranger, clock, sa, sk);
  applyPose(dt);
  if (actorOn && !S.cut.active) dropPose();
  for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.t += dt; if (e.tick) e.tick(Math.min(1, e.t / e.life)); if (e.t >= e.life) { G.scene.remove(e.o); fx.splice(i, 1); } }
  /* HUD */
  const t = objective(); objEl.style.display = t ? 'block' : 'none'; if (objEl.textContent !== t) objEl.textContent = t;
  /* tombol kembali */
  prep -= dt;
  const pending = !inside() && !S.busy() && !C.UI.modal && !St.dead && !(C.Arena && C.Arena.active) && !S.realmOf(P.pos) && prep <= 0 && !document.getElementById('es34card') && ((q && !S.isDone('wind_10')) || (!q && eligible() && S.isDone('earth_09')));
  if (pending) { const txt = q ? '🌪 KEMBALI KE SHATTERED SKIES' : '🌪 MULAI BAB 4: WIND AWAKENING'; if (backEl.textContent !== txt) backEl.textContent = txt; } backEl.style.display = pending ? 'block' : 'none';
  if (W.endCard && !S.busy() && !C.UI.modal) { W.endCard = false; E.card('<h3>BAB 4 · WIND AWAKENING</h3><h2>SELESAI</h2><h3>Element 4/6</h3><div style="opacity:.8;font-size:13px;max-width:320px">Pilih Angin lewat bar elemen. Kisah berikutnya: Lightning Awakening (belum tersedia).<br>Untuk pulang, gunakan tombol KEMBALI KE NEXUS di titik kedatangan, atau tombol di bawah.</div>', 'dark', () => { S.teleport(3, 3, 0); }); }
} catch (e) { if (!W.qerr) { W.qerr = e; console.warn('wind_quest', e); } } } });
console.log('[wind] quest, boss & sinematik Bab 4 V2.18.0 aktif');
})(0);
