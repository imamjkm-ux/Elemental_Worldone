/* flame.js - V2.17.0: api prosedural bersama (lidah api bergerigi, gradasi kuning-oranye-merah, inti terang, bara).
   Satu quad per api yang selalu menghadap kamera (murah untuk HP). J.Flame.apply(mesh) mengganti kerucut lama;
   J.Flame.burst/column/line untuk ledakan dan skill. Lava TIDAK memakai ini. */
(function () {
'use strict';
const J = window.JKM = window.JKM || {}, T = window.THREE;
if (J.Flame) return;
const F = J.Flame = { count: 0 }, time = { value: 0 };
const now = () => performance.now() / 1000;
const NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'
  + 'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
const VS = 'varying vec2 vUv;varying float vSeed;void main(){vUv=uv;vec3 c=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 up=modelMatrix[1].xyz;float w=length(modelMatrix[0].xyz);'
  + 'vec3 r=normalize(cross(up,cameraPosition-c)+vec3(1e-4,0.,0.));vSeed=fract(c.x*.373+c.z*.711+c.y*.131);vec3 p=c+r*position.x*w+up*position.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
const FS = 'uniform float time;uniform vec3 core,mid,edge;varying vec2 vUv;varying float vSeed;' + NOISE
  + 'void main(){float t=time+vSeed*17.;float y=vUv.y;'
  + 'float bend=(ns(vec2(y*2.6-t*2.3,vSeed*9.))-.5)*.34*y+(ns(vec2(y*6.-t*4.6,vSeed*5.))-.5)*.16*y;'
  + 'float x=vUv.x-.5+bend;float wd=.43*sqrt(clamp(y*5.5,0.,1.))*(1.-y*.82);'
  + 'float body=1.-abs(x)/max(wd,.001);'
  + 'float n=ns(vec2(vUv.x*5.+vSeed*7.,y*4.-t*3.4))*.65+ns(vec2(vUv.x*11.,y*9.-t*6.))*.35;'
  + 'float a=body*1.15+(n-.55)*1.25*(.35+y)-y*y*.75;'
  + 'if(a<.04||y>.985)discard;'
  + 'float heat=clamp(a*1.05-y*.45,0.,1.);vec3 col=mix(edge,mid,smoothstep(.08,.42,heat));col=mix(col,core,smoothstep(.45,.85,heat));'
  + 'gl_FragColor=vec4(col,smoothstep(.04,.34,a)*(1.-smoothstep(.8,.985,y)));}';
const mats = {};
function palette(tint) {
  const c = new T.Color(tint == null ? 0xff7a1a : tint);
  if (tint == null || (c.r > .85 && c.g < .92 && c.b < .6)) return { key: 'fire', core: new T.Color(0xfff3b0), mid: new T.Color(0xff8a14), edge: new T.Color(0xd11e04) };
  return { key: 'c' + c.getHex(), core: c.clone().lerp(new T.Color(0xffffff), .75), mid: c.clone(), edge: c.clone().multiplyScalar(.5) };
}
function material(tint) {
  const p = palette(tint);
  return mats[p.key] || (mats[p.key] = new T.ShaderMaterial({ uniforms: { time, core: { value: p.core }, mid: { value: p.mid }, edge: { value: p.edge } },
    vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
}
const geos = {};
function quad(w, h, y0) { const k = w.toFixed(2) + '_' + h.toFixed(2) + '_' + y0.toFixed(2); if (!geos[k]) { geos[k] = new T.PlaneGeometry(w, h); geos[k].translate(0, y0 + h / 2, 0); geos[k].userData.shared = true; } return geos[k]; }
/* bara kecil naik */
let emberGeo = null, emberMat = null;
function embers(y0, w, h) {
  if (!emberGeo) { const n = 7, p = new Float32Array(n * 3), s = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = Math.sin(i * 7.3) * .5; p[i * 3 + 2] = Math.cos(i * 4.1) * .5; s[i] = (i + .5) / n; }
    emberGeo = new T.BufferGeometry(); emberGeo.setAttribute('position', new T.BufferAttribute(p, 3)); emberGeo.setAttribute('seed', new T.BufferAttribute(s, 1)); emberGeo.userData.shared = true;
    emberMat = new T.ShaderMaterial({ uniforms: { time }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'attribute float seed;uniform float time;varying float vA;void main(){float k=fract(time*(.55+seed*.5)+seed*3.7);vec3 p=position;p.x+=sin(time*3.+seed*20.)*.18*k;p.z+=cos(time*2.3+seed*9.)*.18*k;p.y=k;vec4 mv=modelViewMatrix*vec4(p,1.);vA=1.-k;gl_PointSize=clamp(38./-mv.z,1.,5.);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(1.,.55+vA*.35,.15,vA);}' });
  }
  const e = new T.Points(emberGeo, emberMat); e.position.y = y0 + h * .45; e.scale.set(w, h * 1.7, w); e.frustumCulled = false; e.userData.ember = true; return e;
}
const tick = function () { time.value = now(); };
/* ganti kerucut lama: ukuran diambil dari geometri asal, skala/posisi/animasi lama tetap berlaku */
F.apply = function (m, o) {
  o = o || {};
  const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox, w = Math.max(.01, b.max.x - b.min.x), h = Math.max(.01, b.max.y - b.min.y);
  m.geometry = quad(w * 1.75, h * 1.55, b.min.y - h * .06); m.material = material(o.tint); m.rotation.x = o.keepTilt ? m.rotation.x : 0; m.rotation.y = 0;
  m.userData.isFlame = true; m.userData.noOccl = true; m.onBeforeRender = tick; m.castShadow = false;
  if (o.embers !== false && !m.userData.emb) { m.userData.emb = true; m.add(embers(b.min.y, w, h)); }
  F.count++; return m;
};
F.tint = function (m, tint) { m.material = material(tint); };
F.make = function (w, h, tint, ember) { const m = new T.Mesh(quad(w, h, -h * .08), material(tint)); m.userData.isFlame = true; m.userData.noOccl = true; m.onBeforeRender = tick; if (ember) m.add(embers(0, w * .5, h * .6)); return m; };
/* ---------- api sesaat (ledakan, skill) dari pool ---------- */
const pool = []; let next = 0; const MAX = 46;
F.active = () => pool.filter(e => e.m.visible).length;
function spawn(x, y, z, w, h, life, o) {
  const G = J.Game; if (!G || !G.scene) return null;
  let e = pool[next]; if (!e) { e = pool[next] = { m: new T.Mesh(quad(1, 1, -.06), material()) }; e.m.userData.noOccl = true; e.m.userData.isFlame = true; e.m.frustumCulled = false; }
  next = (next + 1) % MAX;
  if (e.m.parent !== G.scene) G.scene.add(e.m);
  Object.assign(e, { t0: now() + (o && o.delay || 0), life, x, y, z, w, h, vx: o && o.vx || 0, vy: o && o.vy || 0, vz: o && o.vz || 0 });
  e.m.material = material(o && o.tint); e.m.position.set(x, y, z); e.m.scale.setScalar(.001); e.m.visible = true; return e;
}
F.spawn = spawn;
let last = 0;
F.update = function () {
  const t = now(); time.value = t; if (t === last) return; last = t;
  for (const e of pool) { if (!e.m.visible) continue; const a = (t - e.t0) / e.life; if (a >= 1) { e.m.visible = false; continue; } if (a < 0) { e.m.scale.setScalar(.001); continue; }
    const grow = Math.min(1, a * 5), fade = a > .55 ? 1 - (a - .55) / .45 : 1;
    e.m.position.set(e.x + e.vx * (t - e.t0), e.y + e.vy * (t - e.t0), e.z + e.vz * (t - e.t0));
    e.m.scale.set(e.w * (.5 + .5 * grow) * (.6 + .4 * fade), Math.max(.001, e.h * grow * fade), 1); }
};
const gy = (x, z) => J.Game.heightAt(x, z);
const smoke = (x, y, z, s) => { const v = J.VFX; if (v && v.ready) v.emit({ x, y, z, vx: (Math.random() - .5), vy: 1.6 + Math.random(), vz: (Math.random() - .5), life: 1.1, s0: s * .5, s1: s * 1.5, c0: 0x3a302a, tex: 'smoke', add: false, a0: .4 }); };
/* semburan api melingkar */
F.burst = function (x, z, R, n, o) {
  n = n || Math.min(14, 5 + Math.round(R));
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * .6, r = i === 0 ? 0 : R * (.25 + Math.random() * .7), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, s = (i === 0 ? 1.9 : 1) * (.9 + Math.random() * .8) * Math.min(2, .6 + R * .16);
    spawn(px, gy(px, pz), pz, s * 1.5, s * 2.3, .5 + Math.random() * .45, { delay: i ? r / Math.max(1, R) * .14 : 0, vx: Math.cos(a) * 1.2, vz: Math.sin(a) * 1.2, tint: o && o.tint });
    if (i % 4 === 0) smoke(px, gy(px, pz) + 1.4, pz, 1.6); }
};
/* pilar api tinggi */
F.column = function (x, z, height, radius) {
  const y = gy(x, z);
  spawn(x, y, z, radius * 2.3, height, .85); spawn(x + .25, y, z - .2, radius * 1.6, height * .72, .7, { delay: .05 });
  for (let i = 0; i < 3; i++) { const a = i * 2.1; spawn(x + Math.cos(a) * radius * .7, y, z + Math.sin(a) * radius * .7, radius * 1.2, height * .4, .6, { delay: .06 * i }); }
  smoke(x, y + height * .8, z, 2);
};
/* deretan api sepanjang garis / busur / kerucut */
F.line = function (x, z, ang, len, w, o) {
  const n = Math.min(14, Math.round(len / 1.6));
  for (let i = 1; i <= n; i++) { const d = len * i / n, j = (Math.random() - .5) * w, px = x + Math.sin(ang) * d + Math.cos(ang) * j, pz = z + Math.cos(ang) * d - Math.sin(ang) * j, s = 1 + Math.random() * .7;
    spawn(px, gy(px, pz), pz, s * 1.4, s * 2.2, .55, { delay: (o && o.delay || 0) + i * .028 }); }
};
F.arc = function (x, z, ang, half, R, rows) {
  for (let k = 1; k <= (rows || 2); k++) { const r = R * k / (rows || 2), n = Math.max(3, Math.round(r * half / 1.1));
    for (let i = 0; i <= n; i++) { const a = ang - half + 2 * half * i / n, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r, s = .9 + Math.random() * .7;
      spawn(px, gy(px, pz), pz, s * 1.5, s * 2.2, .6, { delay: k * .07 + i * .012, vx: Math.sin(a) * 2, vz: Math.cos(a) * 2 }); } }
};
/* pasang: semua ledakan/gelombang berwarna api ikut menyemburkan lidah api */
const fiery = c => { if (c == null) return false; const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255; return r > 225 && g > 40 && g < 175 && b < 90; };
F.fiery = fiery;
(function hook(n) {
  const v = J.VFX, G = J.Game;
  if (!(v && v.ringWave && G && G.register && v.ready)) { if (n < 900) setTimeout(() => hook(n + 1), 100); return; }
  const rw = v.ringWave; let lastB = 0;
  v.ringWave = function (x, z, r0, r1, color) { const r = rw.apply(this, arguments); if (fiery(color) && r1 >= 2 && now() - lastB > .05) { lastB = now(); F.burst(x, z, Math.min(8, r1 * .75)); } return r; };
  G.register({ name: 'flame217', update: F.update });
})(0);
})();
