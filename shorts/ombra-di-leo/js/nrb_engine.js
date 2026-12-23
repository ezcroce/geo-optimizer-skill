// NON RISPONDERE AL BUIO — motore 3D (three.js, WebGL) + sovrimpressioni 2D
// Il 3D viene renderizzato a 720x1280 su una canvas WebGL e copiato sulla canvas 1080x1920 del video;
// sopra si disegnano in 2D sottotitoli, schermi del telefono, effetto VHS, grana e vignettatura.
import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
export { THREE };
export const W = 1080, H = 1920;
const RW = 540, RH = 960;
export let R = null, CAM = null, GL = null;
export const TL = { lines: [], dur: 90 };

// ---------------------------------------------------------------- avvio
export async function boot(ep) {
  const fonts = [['Bebas', 'bebas-neue-latin-400-normal', '400'], ['Mont', 'montserrat-latin-800-normal', '800'], ['Mont', 'montserrat-latin-900-normal', '900'],
                 ['Typer', 'special-elite-latin-400-normal', '400'], ['VT', 'vt323-latin-400-normal', '400']];
  for (const [fam, f, w] of fonts) { const ff = new FontFace(fam, `url(fonts/${f}.woff2)`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  if (ep) Object.assign(TL, await (await fetch(`data/timeline_${ep}.json`)).json());
  GL = document.createElement('canvas'); GL.width = RW; GL.height = RH;
  R = new THREE.WebGLRenderer({ canvas: GL, antialias: false, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(RW, RH, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = THREE.SRGBColorSpace;
  CAM = new THREE.PerspectiveCamera(50, RW / RH, 0.1, 500);
  makeGrain();
}

// ---------------------------------------------------------------- tempo / battute
export const T = i => TL.lines[i].t0, T1 = i => TL.lines[i].t1, M = (i, f = 0.5) => T(i) + (T1(i) - T(i)) * f;
export function say(t, ...idx) {           // apertura bocca (0..1) per le battute indicate
  let m = 0;
  for (const i of idx) { const l = TL.lines[i]; if (!l) continue; const k = Math.floor((t - l.a0) * 30); if (k >= 0 && k < l.env.length) m = Math.max(m, l.env[k]); }
  return m;
}
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const ramp = (t, a, b) => ease((t - a) / (b - a));
export const noise = (t, s = 0) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 3.1 + s * 2.3) * 0.3 + Math.sin(t * 7.3 + s * 5.1) * 0.2;
export function seeded(seed) { let s = seed % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
// sfarfallio "a scatti" di una luce: 1 acceso, valori bassi = buio (deterministico)
export function flicker(t, rate = 1, seed = 0) {
  const k = Math.floor(t * 18 * rate + seed * 13.7); const r = Math.abs(Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453) % 1;
  return r < 0.12 ? 0.08 : r < 0.2 ? 0.45 : 1;
}

// ---------------------------------------------------------------- materiali e geometrie
export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.userData.canvas = c; return t;
}
export const mat = (c, o = {}) => new THREE.MeshStandardMaterial({
  color: c, roughness: o.r ?? 0.85, metalness: o.m ?? 0, map: o.map || null, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1,
  emissiveMap: o.emap || null, transparent: o.op != null || !!o.transparent, opacity: o.op ?? 1, side: o.side ?? THREE.FrontSide,
  alphaTest: o.at ?? 0, depthWrite: o.dw ?? true });
export const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, map: o.map || null, transparent: o.op != null, opacity: o.op ?? 1,
  blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !o.add && o.dw !== false, side: o.side ?? THREE.FrontSide, fog: o.fog ?? true });
const GEO = new Map();
function geo(key, make) { if (!GEO.has(key)) GEO.set(key, make()); return GEO.get(key); }
export function box(w, h, d, m, x = 0, y = 0, z = 0, parent = null, o = {}) {
  const g = o.round ? geo(`r${w},${h},${d},${o.round}`, () => new RoundedBoxGeometry(w, h, d, 3, o.round)) : geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
  const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.recv ?? true;
  if (o.rot) mesh.rotation.set(...o.rot); if (parent) parent.add(mesh); return mesh;
}
export function cyl(rt, rb, h, m, x = 0, y = 0, z = 0, parent = null, o = {}) {
  const g = geo(`c${rt},${rb},${h},${o.seg || 14},${!!o.open}`, () => new THREE.CylinderGeometry(rt, rb, h, o.seg || 14, 1, !!o.open));
  const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.recv ?? true;
  if (o.rot) mesh.rotation.set(...o.rot); if (parent) parent.add(mesh); return mesh;
}
export function plane(w, h, m, x = 0, y = 0, z = 0, parent = null, o = {}) {
  const mesh = new THREE.Mesh(geo(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)), m); mesh.position.set(x, y, z);
  mesh.receiveShadow = o.recv ?? true; mesh.castShadow = o.cast ?? false; if (o.rot) mesh.rotation.set(...o.rot); if (parent) parent.add(mesh); return mesh;
}
// alone luminoso (sprite additivo) — "bloom" economico per lampade e schermi
let _glowTex = null;
export function glowSprite(color, size, parent, x = 0, y = 0, z = 0, op = 0.6) {
  if (!_glowTex) _glowTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: _glowTex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
  s.scale.set(size, size, 1); s.position.set(x, y, z); if (parent) parent.add(s); return s;
}
// cono di luce volumetrico (finto) — punta nell'origine, si apre lungo -y
let _beamTex = null;
export function beamCone(radius, len, color = 0xfff0d0, op = 0.07) {
  if (!_beamTex) _beamTex = canvasTex(4, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#777'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 4, 128); });
  const g = new THREE.ConeGeometry(radius, len, 28, 1, true); g.translate(0, -len / 2, 0); g.rotateX(Math.PI); g.translate(0, -len, 0);   // punta in 0, base a -len
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, alphaMap: _beamTex, fog: false });
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = false; mesh.receiveShadow = false; return mesh;
}

// ---------------------------------------------------------------- texture procedurali
export function noiseFill(c, w, h, base, var_, n, seed = 1, size = 2) {
  c.fillStyle = base; c.fillRect(0, 0, w, h); const r = seeded(seed);
  for (let i = 0; i < n; i++) { const v = (r() - 0.5) * var_; c.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; c.fillRect(r() * w, r() * h, size + r() * size * 2, size + r() * size * 2); }
}
export function stains(c, w, h, n, seed = 3, col = '40,30,20', a = 0.18) {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, rr = 10 + r() * w * 0.12; const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(${col},${a * r()})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
}

// ---------------------------------------------------------------- AVATAR (stile Roblox)
// o: { skin, shirt, pants, shoes, eye, brow, hair(headGroup, A), torsoExtra(torso, A), watch:'L'|'R', glasses, lashes, mouthCol }
// convenzione: l'avatar guarda verso +z; la sua sinistra è +x
export function avatar(o) {
  const A = { o, root: new THREE.Group(), face: null, st: {} };
  const sm = mat(o.skin, { r: 0.55 }), shm = mat(o.shirt, { r: 0.9 }), pm = mat(o.pants, { r: 0.92 }), shoe = mat(o.shoes, { r: 0.7 });
  A.mats = { sm, shm, pm };
  const hips = new THREE.Group(); hips.position.y = 2; A.root.add(hips); A.hips = hips;
  const torso = new THREE.Group(); hips.add(torso); A.torso = torso;
  box(2, 2, 1, shm, 0, 1, 0, torso, { round: 0.09 });
  o.torsoExtra?.(torso, A);
  const neck = new THREE.Group(); neck.position.y = 2.02; torso.add(neck); A.neck = neck;
  const head = new THREE.Group(); neck.add(head); A.head = head;
  box(1.26, 1.26, 1.16, sm, 0, 0.66, 0, head, { round: 0.3 });
  // faccia: decal su canvas, ridisegnata solo quando cambia
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 256;
  const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 4;
  A.faceCanvas = fc; A.faceTex = ft;
  const fm = new THREE.MeshStandardMaterial({ map: ft, transparent: true, alphaTest: 0.25, roughness: 0.6 });
  A.faceMesh = plane(0.98, 0.98, fm, 0, 0.66, 0.585, head, { recv: true });
  o.hair?.(head, A);
  for (const side of [1, -1]) {               // 1 = sinistra (+x)
    const sh = new THREE.Group(); sh.position.set(side * 1.5, 1.92, 0); torso.add(sh);
    box(1, 1.55, 1, shm, 0, -0.72, 0, sh, { round: 0.08 });
    box(0.92, 0.5, 0.92, sm, 0, -1.75, 0, sh, { round: 0.12 });
    const hand = new THREE.Group(); hand.position.set(0, -2.0, 0); sh.add(hand);
    if (o.watch === (side === 1 ? 'L' : 'R')) {
      box(1.03, 0.2, 1.03, mat(0x15161a, { r: 0.35, m: 0.3 }), 0, -1.45, 0, sh);
      box(0.4, 0.17, 0.05, mat(0x0b1a10, { e: 0x3cff8a, ei: 0.9 }), 0, -1.45, 0.53, sh, { cast: false });
    }
    if (side === 1) { A.shL = sh; A.handL = hand; } else { A.shR = sh; A.handR = hand; }
  }
  for (const side of [1, -1]) {
    const lg = new THREE.Group(); lg.position.set(side * 0.5, 0.02, 0); hips.add(lg);
    box(0.98, 1.6, 1, pm, 0, -0.8, 0, lg, { round: 0.07 });
    box(1.0, 0.42, 1.12, shoe, 0, -1.79, 0.05, lg, { round: 0.1 });
    if (side === 1) A.legL = lg; else A.legR = lg;
  }
  A.root.traverse(m => { if (m.isMesh && m !== A.faceMesh) m.castShadow = true; });
  return A;
}

const EXPR = {
  neutral: { eh: 1, pu: 1, bt: 0, br: 0, cv: 0.05, mo: 0 },
  worry: { eh: 1.05, pu: 0.95, bt: 0.55, br: 3, cv: -0.35, mo: 0 },
  fear: { eh: 1.32, pu: 0.62, bt: 0.85, br: 9, cv: -0.55, mo: 0.18 },
  scream: { eh: 1.4, pu: 0.5, bt: 0.95, br: 11, cv: -0.6, mo: 0.75 },
  smirk: { eh: 0.92, pu: 1, bt: 0, br: 0, cv: 0.55, mo: 0, asym: 1 },
  determined: { eh: 0.86, pu: 1, bt: -0.6, br: -2, cv: -0.12, mo: 0 },
  relief: { eh: 0.78, pu: 1, bt: 0.35, br: 2, cv: 0.35, mo: 0 },
  sad: { eh: 0.72, pu: 1, bt: 0.95, br: 4, cv: -0.7, mo: 0 },
  shock: { eh: 1.38, pu: 0.55, bt: 0.6, br: 12, cv: -0.2, mo: 0.45 },
  creepy: { eh: 1.12, pu: 0.34, bt: 0, br: 0, cv: 1.0, mo: 0, grin: 1, noblink: 1 },
  stare: { eh: 1.08, pu: 0.45, bt: 0, br: 0, cv: 0.0, mo: 0, noblink: 1 },
};
export function drawFace(A, st) {
  const key = `${st.expr}|${st.mouth.toFixed(2)}|${st.look[0].toFixed(2)},${st.look[1].toFixed(2)}|${st.blink.toFixed(2)}|${st.dirt || 0}`;
  if (A.faceKey === key) return; A.faceKey = key;
  const c = A.faceCanvas.getContext('2d'), o = A.o, e = EXPR[st.expr] || EXPR.neutral;
  c.clearRect(0, 0, 256, 256);
  if (st.dirt) { c.fillStyle = 'rgba(60,45,35,0.25)'; c.beginPath(); c.ellipse(70, 170, 30, 18, 0.4, 0, 7); c.fill(); c.beginPath(); c.ellipse(80, 150, 22, 30, 0, 0, 7); c.fillStyle = 'rgba(70,50,60,0.18)'; c.fill(); }
  const blink = e.noblink ? 0 : st.blink;
  const eh = 24 * e.eh * (1 - blink * 0.92);
  for (const s of [-1, 1]) {
    const x = 128 + s * 47, y = 112;
    // occhio
    c.fillStyle = '#fbfbf7'; c.beginPath(); c.ellipse(x, y, 21, Math.max(1.5, eh), 0, 0, 7); c.fill();
    if (eh > 4) {
      c.save(); c.beginPath(); c.ellipse(x, y, 21, eh, 0, 0, 7); c.clip();
      const ix = x + st.look[0] * 9, iy = y + st.look[1] * 7;
      c.fillStyle = o.eye || '#4a3020'; c.beginPath(); c.arc(ix, iy, 13 * Math.min(1, 0.65 + e.pu * 0.35), 0, 7); c.fill();
      c.fillStyle = '#0a0a0c'; c.beginPath(); c.arc(ix, iy, 7.5 * e.pu, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(ix - 4, iy - 5, 3.2, 0, 7); c.fill();
      c.restore();
    }
    c.strokeStyle = 'rgba(30,20,15,0.85)'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, 21, Math.max(1.5, eh), 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    if (o.lashes) { c.lineWidth = 3; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + s * 14 + k * 3, y - eh + 2); c.lineTo(x + s * 22 + k * 3, y - eh - 6); c.stroke(); } }
    // sopracciglio
    const by = y - 34 - e.br - (st.expr === 'smirk' && s === 1 ? 7 : 0);
    const tilt = e.bt * 9;
    c.strokeStyle = o.brow || '#2a1a10'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - s * 18, by - tilt); c.lineTo(x + s * 18, by + tilt * 0.3); c.stroke();
    if (o.glasses) { c.strokeStyle = '#141414'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 31, 0, 7); c.stroke(); }
  }
  if (o.glasses) { c.strokeStyle = '#141414'; c.lineWidth = 6; c.beginPath(); c.moveTo(112, 108); c.quadraticCurveTo(128, 100, 144, 108); c.stroke(); }
  // bocca
  const my = 186, open = clamp(Math.max(e.mo, st.mouth));
  c.lineCap = 'round';
  if (e.grin) {                      // sorriso innaturale: troppo largo, denti
    c.fillStyle = '#1a0606'; c.beginPath(); c.moveTo(60, my - 14); c.quadraticCurveTo(128, my + 44, 196, my - 14); c.quadraticCurveTo(128, my + 14, 60, my - 14); c.fill();
    c.fillStyle = '#f4efe4'; c.beginPath(); c.moveTo(66, my - 11); c.quadraticCurveTo(128, my + 30, 190, my - 11); c.quadraticCurveTo(128, my + 13, 66, my - 11); c.fill();
    c.strokeStyle = '#1a0606'; c.lineWidth = 2; for (let k = 76; k < 186; k += 12) { c.beginPath(); c.moveTo(k, my - 6 + Math.abs(k - 128) * -0.05); c.lineTo(k, my + 14 - Math.abs(k - 128) * 0.17); c.stroke(); }
  } else if (open > 0.08) {
    const w = 18 + open * 10, h = 5 + open * 26;
    c.fillStyle = o.mouthCol || '#3a1214'; c.beginPath(); c.ellipse(128, my + h * 0.2, w, h, 0, 0, 7); c.fill();
    if (h > 14) { c.fillStyle = '#c85a5a'; c.beginPath(); c.ellipse(128, my + h * 0.8, w * 0.6, h * 0.3, 0, 0, Math.PI); c.fill(); }
    c.fillStyle = '#f2ece2'; c.fillRect(128 - w * 0.6, my + h * 0.2 - h + 2, w * 1.2, Math.min(6, h * 0.3));
  } else {
    const cv = e.cv * 14;
    c.strokeStyle = '#3a1a14'; c.lineWidth = 6; c.beginPath();
    if (e.asym) { c.moveTo(106, my + 2); c.quadraticCurveTo(130, my + 8, 152, my - 8); }
    else { c.moveTo(108, my - cv * 0.3); c.quadraticCurveTo(128, my + cv, 148, my - cv * 0.3); }
    c.stroke();
  }
  A.faceTex.needsUpdate = true;
}

// posa completa di un avatar. Angoli in radianti.
//  x,y,z, ry (direzione), walk (fase) + amp, run (0..1), lean, crouch, head [yaw,pitch,roll], aL/aR [x,y,z] (z positivo = verso l'esterno),
//  lL/lR [x], expr, mouth, look [x,y], t (per il battito delle palpebre)
export function pose(A, p) {
  const r = A.root; r.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); r.rotation.set(0, p.ry ?? 0, 0); r.visible = p.visible ?? true;
  let aL = 0, aR = 0, lL = 0, lR = 0, bob = 0, lean = p.lean ?? 0;
  if (p.walk != null) {
    const a = (p.amp ?? 0.55) * (1 + (p.run ?? 0) * 0.8), s = Math.sin(p.walk);
    lL = -s * a; lR = s * a; aL = s * a * 0.85; aR = -s * a * 0.85; bob = Math.abs(Math.cos(p.walk)) * 0.12 * (1 + (p.run ?? 0));
    lean += (p.run ?? 0) * 0.28;
  }
  const breathe = Math.sin((p.t ?? 0) * 2.2 + (A.o.seed || 0)) * 0.015;
  A.hips.position.y = 2 + bob - (p.crouch ?? 0);
  A.torso.rotation.set(lean + breathe, 0, p.roll ?? 0);
  const hd = p.head || [0, 0, 0]; A.neck.rotation.set(hd[1] || 0, hd[0] || 0, hd[2] || 0);
  const L = p.aL || [0, 0, 0], Rr = p.aR || [0, 0, 0];
  A.shL.rotation.set(aL + (L[0] || 0), L[1] || 0, (L[2] || 0) + 0.04);
  A.shR.rotation.set(aR + (Rr[0] || 0), Rr[1] || 0, -(Rr[2] || 0) - 0.04);
  A.legL.rotation.set(lL + (p.lL || 0) + (p.crouch ? p.crouch * -0.5 : 0), 0, 0.01);
  A.legR.rotation.set(lR + (p.lR || 0) + (p.crouch ? p.crouch * -0.5 : 0), 0, -0.01);
  const t = p.t ?? 0, per = 3.1 + (A.o.seed || 0) * 0.37, ph = (t + (A.o.seed || 0)) % per;
  const blink = ph < 0.13 ? Math.sin(ph / 0.13 * Math.PI) : 0;
  drawFace(A, { expr: p.expr || 'neutral', mouth: p.mouth || 0, look: p.look || [0, 0], blink, dirt: p.dirt });
}

// torcia in mano (o telefono con la luce): cono volumetrico + faretto, opzionale ombra
export function flashlight(A, side = 'R', o = {}) {
  const hand = side === 'R' ? A.handR : A.handL;
  const g = new THREE.Group(); g.position.set(0, -0.05, 0.25); hand.add(g);
  if (o.phone) {
    box(0.55, 0.06, 0.95, mat(0x111216, { r: 0.3 }), 0, -0.05, 0.1, g).rotation.x = 0.0;
    g.userData.screen = box(0.5, 0.02, 0.85, mat(0x000000, { e: 0xbcd6ff, ei: 0.5 }), 0, 0.0, 0.1, g, { cast: false });
  } else {
    cyl(0.17, 0.2, 0.95, mat(0x202226, { r: 0.4, m: 0.5 }), 0, -0.35, 0, g);
    cyl(0.24, 0.2, 0.22, mat(0x2a2c30, { r: 0.4, m: 0.6 }), 0, -0.9, 0, g);
    cyl(0.2, 0.2, 0.02, mat(0xffffff, { e: 0xfff4dc, ei: 2 }), 0, -1.02, 0, g, { cast: false });
  }
  const spot = new THREE.SpotLight(o.color ?? 0xfff0d8, o.int ?? 110, o.dist ?? 60, o.angle ?? 0.4, 0.5, 1.5);
  spot.position.set(0, -1.05, 0); g.add(spot);
  const tgt = new THREE.Object3D(); tgt.position.set(0, -12, 0); g.add(tgt); spot.target = tgt;
  if (o.shadow) { spot.castShadow = true; spot.shadow.mapSize.set(o.smap || 1024, o.smap || 1024); spot.shadow.bias = -0.0015; spot.shadow.camera.near = 0.6; spot.shadow.camera.far = 60; }
  const beam = beamCone(o.beamR ?? 4.2, o.beamL ?? 17, o.color ?? 0xfff0d8, o.beamOp ?? 0.075); beam.position.set(0, -1.05, 0); g.add(beam);
  const glow = glowSprite(o.color ?? 0xfff0d8, 1.4, g, 0, -1.1, 0, 0.7);
  const F = { g, spot, beam, glow, screen: g.userData.screen, base: o.int ?? 110, beamOp: o.beamOp ?? 0.075,
    set(k) { spot.intensity = F.base * k; beam.material.opacity = F.beamOp * k; glow.material.opacity = 0.7 * k; spot.visible = k > 0.01; beam.visible = glow.visible = k > 0.01; } };
  return F;
}

// torcia "libera" (fuori campo, inquadrature soggettive): posizione e bersaglio in coordinate del mondo
export function torch(scene, o = {}) {
  const col = o.color ?? 0xfff0d8, base = o.int ?? 120, op = o.beamOp ?? 0.07;
  const spot = new THREE.SpotLight(col, base, o.dist ?? 60, o.angle ?? 0.36, 0.5, 1.5); scene.add(spot, spot.target);
  if (o.shadow) { spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0015; spot.shadow.camera.near = 0.5; }
  const cone = beamCone(o.beamR ?? 3.6, o.beamL ?? 20, col, op); scene.add(cone);
  return { spot, cone, set(pos, tgt, k = 1, beam = true) {
    spot.position.set(...pos); spot.target.position.set(...tgt); cone.position.set(...pos); cone.lookAt(...tgt); cone.rotateX(-Math.PI / 2);
    spot.intensity = base * k; cone.material.opacity = op * k; spot.visible = k > 0.01; cone.visible = beam && k > 0.01; } };
}
export const faceTo = (q, p) => Math.atan2(p[0] - q[0], p[1] - q[1]);   // direzione (ry) per guardare dal punto q=[x,z] al punto p=[x,z]
export function put(set, ...cs) { for (const c of cs) if (c.root.parent !== set.scene) set.scene.add(c.root); }

// ---------------------------------------------------------------- L'IMITATORE
// umanoide altissimo e magrissimo, arti sproporzionati, pelle scura lucida, volto quasi senza lineamenti.
// Al polso sinistro: un braccialetto da laboratorio con la scritta 03:17.
export function imitatore() {
  const I = { root: new THREE.Group() };
  const skin = mat(0x121216, { r: 0.32, m: 0.05 }), skin2 = mat(0x0c0c0f, { r: 0.4 });
  I.mats = { skin };
  const hips = new THREE.Group(); hips.position.y = 4.7; I.root.add(hips); I.hips = hips;
  const torso = new THREE.Group(); hips.add(torso); I.torso = torso;
  box(0.75, 0.9, 0.45, skin, 0, 0.45, 0, torso, { round: 0.18 });            // vita sottilissima
  box(1.25, 1.5, 0.52, skin, 0, 1.55, 0, torso, { round: 0.22 });            // gabbia toracica
  for (let k = 0; k < 4; k++) box(1.0 - k * 0.08, 0.06, 0.05, skin2, 0, 1.15 + k * 0.28, 0.27, torso, { cast: false });  // costole
  const neck = new THREE.Group(); neck.position.y = 2.3; torso.add(neck); I.neck = neck;
  cyl(0.14, 0.18, 0.7, skin, 0, 0.3, 0, neck);
  const head = new THREE.Group(); head.position.y = 0.6; neck.add(head); I.head = head;
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 20), skin); hm.scale.set(0.95, 1.55, 0.9); hm.position.y = 0.62; hm.castShadow = true; head.add(hm);
  // volto: texture quasi vuota (solo un'ombra dove dovrebbero esserci occhi e bocca) — in rivelazione mostra le facce copiate
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 256; I.faceCanvas = fc;
  const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; I.faceTex = ft;
  const fm = new THREE.MeshStandardMaterial({ map: ft, transparent: true, roughness: 0.35, alphaTest: 0.02, depthWrite: false });
  const fg = new THREE.SphereGeometry(0.505, 28, 20, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.18, Math.PI * 0.6);
  const face = new THREE.Mesh(fg, fm); face.scale.copy(hm.scale); face.position.copy(hm.position); face.rotation.y = -Math.PI / 2 + Math.PI / 2; head.add(face); I.faceMesh = face;
  // braccia lunghissime a due segmenti + dita
  for (const side of [1, -1]) {
    const sh = new THREE.Group(); sh.position.set(side * 0.72, 2.15, 0); torso.add(sh);
    cyl(0.13, 0.11, 2.5, skin, 0, -1.25, 0, sh);
    const el = new THREE.Group(); el.position.y = -2.5; sh.add(el);
    cyl(0.11, 0.08, 2.5, skin, 0, -1.25, 0, el);
    const hand = new THREE.Group(); hand.position.y = -2.55; el.add(hand);
    box(0.28, 0.32, 0.12, skin, 0, -0.1, 0, hand, { round: 0.05 });
    const fingers = [];
    for (let f = 0; f < 4; f++) { const fg2 = new THREE.Group(); fg2.position.set((f - 1.5) * 0.075, -0.25, 0); hand.add(fg2); cyl(0.025, 0.015, 0.95, skin, 0, -0.47, 0, fg2); fingers.push(fg2); }
    if (side === 1) {   // braccialetto 03:17
      const band = canvasTex(256, 64, (c) => { c.fillStyle = '#e8e6dc'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#b02020'; c.fillRect(0, 0, 256, 8); c.fillStyle = '#222'; c.font = 'bold 40px VT'; c.textAlign = 'center'; c.fillText('ECO  03:17', 128, 48); });
      cyl(0.13, 0.13, 0.22, mat(0xffffff, { map: band, r: 0.6 }), 0, -2.2, 0, el, { seg: 18 });
    }
    I[side === 1 ? 'shL' : 'shR'] = sh; I[side === 1 ? 'elL' : 'elR'] = el; I[side === 1 ? 'fL' : 'fR'] = fingers;
  }
  for (const side of [1, -1]) {
    const lg = new THREE.Group(); lg.position.set(side * 0.3, 0, 0); hips.add(lg);
    cyl(0.16, 0.12, 2.4, skin, 0, -1.2, 0, lg);
    const kn = new THREE.Group(); kn.position.y = -2.4; lg.add(kn);
    cyl(0.12, 0.09, 2.3, skin, 0, -1.15, 0, kn);
    box(0.24, 0.12, 0.6, skin, 0, -2.33, 0.18, kn, { round: 0.05 });
    I[side === 1 ? 'lgL' : 'lgR'] = lg; I[side === 1 ? 'knL' : 'knR'] = kn;
  }
  I.root.traverse(m => { if (m.isMesh && m !== face) m.castShadow = true; });
  drawImitFace(I, 0, 0);
  return I;
}
// faces: 0 = vuoto; k>0 = sovrapposizione fantasma dei volti copiati (A[]) con intensità k
export function drawImitFace(I, k, t, avatars = []) {
  const key = k < 0.01 ? 'blank' : `${k.toFixed(2)}|${(t * 6 | 0)}`;
  if (I.faceKey === key) return; I.faceKey = key;
  const c = I.faceCanvas.getContext('2d'); c.clearRect(0, 0, 256, 256);
  // impronta appena accennata di occhi e bocca, come sotto una pellicola
  c.fillStyle = 'rgba(0,0,0,0.55)';
  for (const s of [-1, 1]) { const g = c.createRadialGradient(128 + s * 40, 110, 2, 128 + s * 40, 110, 26); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(128 + s * 40 - 30, 80, 60, 60); }
  c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(104, 182); c.quadraticCurveTo(128, 186, 152, 182); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.06)'; c.lineWidth = 2; c.beginPath(); c.moveTo(128, 40); c.lineTo(128, 220); c.stroke();
  if (k > 0.01 && avatars.length) {
    const i = Math.floor(t * 3) % avatars.length, j = (i + 1) % avatars.length, f = (t * 3) % 1;
    for (const [A, a] of [[avatars[i], 1 - f], [avatars[j], f]]) {
      c.globalAlpha = k * a * 0.85; c.drawImage(A.faceCanvas, 8 + Math.sin(t * 9) * 4, 0, 240, 256);
    }
    c.globalAlpha = 1;
  }
  I.faceTex.needsUpdate = true;
}
// posa dell'Imitatore. hunch: gobba in avanti; tw: scatti; reach: braccio destro proteso; crawl: a quattro zampe; ceil: a testa in giù sul soffitto
export function poseImit(I, p) {
  const r = I.root; r.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); r.rotation.set(p.ceil ? Math.PI : 0, p.ry ?? 0, 0); r.visible = p.visible ?? true;
  const t = p.t ?? 0, tw = p.tw ?? 1;
  const jerk = tw * (Math.sin(t * 0.9) > 0.93 ? Math.sin(t * 40) * 0.12 : 0);
  const hunch = p.hunch ?? 0.25;
  let lL = 0, lR = 0, kL = 0.05, kR = 0.05, aL = 0, aR = 0;
  if (p.walk != null) { const s = Math.sin(p.walk), a = p.amp ?? 0.4; lL = -s * a; lR = s * a; kL = 0.1 + Math.max(0, s) * 0.6; kR = 0.1 + Math.max(0, -s) * 0.6; aL = s * 0.25; aR = -s * 0.25; }
  if (p.crawl) {                      // corsa a quattro zampe, innaturale
    const s = Math.sin(p.walk ?? t * 8);
    I.hips.position.y = 3.2; I.torso.rotation.set(1.25, 0, s * 0.08);
    I.neck.rotation.set(-1.15 + jerk, 0, Math.sin(t * 3) * 0.2);
    I.shL.rotation.set(-1.0 + s * 0.6, 0, 0.15); I.shR.rotation.set(-1.0 - s * 0.6, 0, -0.15);
    I.elL.rotation.set(-0.3, 0, 0); I.elR.rotation.set(-0.3, 0, 0);
    I.lgL.rotation.set(-1.0 - s * 0.5, 0, 0.1); I.lgR.rotation.set(-1.0 + s * 0.5, 0, -0.1);
    I.knL.rotation.set(1.6, 0, 0); I.knR.rotation.set(1.6, 0, 0);
  } else {
    I.hips.position.y = 4.7 - (p.crouch ?? 0);
    I.torso.rotation.set(hunch + Math.sin(t * 1.3) * 0.02, 0, (p.roll ?? 0));
    const hd = p.head || [0, 0, 0];
    I.neck.rotation.set(-hunch * 0.6 + (hd[1] || 0) + jerk, (hd[0] || 0), (hd[2] ?? 0.18) + jerk * 0.5);
    const rch = p.reach ?? 0, rchL = p.reachL ?? 0;
    I.shL.rotation.set(aL - rchL * 1.3 + Math.sin(t * 1.1) * 0.03, 0, 0.09 + rchL * -0.05);
    I.shR.rotation.set(aR - rch * 1.35 + Math.sin(t * 1.2 + 1) * 0.03, 0, -0.09);
    I.elL.rotation.set(-0.25 - rchL * -0.15, 0, 0); I.elR.rotation.set(-0.25 + rch * 0.2, 0, 0);
    I.lgL.rotation.set(lL - (p.crouch ?? 0) * 0.5, 0, 0.04); I.lgR.rotation.set(lR - (p.crouch ?? 0) * 0.5, 0, -0.04);
    I.knL.rotation.set(kL + (p.crouch ?? 0) * 0.9, 0, 0); I.knR.rotation.set(kR + (p.crouch ?? 0) * 0.9, 0, 0);
  }
  const spread = p.fingers ?? 0.3;
  [...I.fL, ...I.fR].forEach((f, k) => f.rotation.set(-0.15 + Math.sin(t * 2 + k) * 0.05, 0, ((k % 4) - 1.5) * 0.12 * spread));
  drawImitFace(I, p.faces ?? 0, t, p.faceAvatars || []);
}

// ---------------------------------------------------------------- camera e render
export function cam(pos, look, fov = 50, o = {}) {
  const sh = o.shake || 0, t = o.t || 0;
  CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.position.set(pos[0] + noise(t * 1.3, 1) * sh, pos[1] + noise(t * 1.1, 2) * sh, pos[2] + noise(t * 0.9, 3) * sh * 0.5);
  CAM.up.set(0, 1, 0); CAM.lookAt(look[0] + noise(t * 0.8, 4) * sh * 0.6, look[1] + noise(t * 1.2, 5) * sh * 0.6, look[2]);
  if (o.roll) CAM.rotateZ(o.roll);
}
// luce di riempimento morbida che segue la macchina da presa: i volti restano leggibili anche nel buio
let FILL = null;
export function render(ctx, scene, o = {}) {
  if (!FILL) { FILL = new THREE.PointLight(0xa8b8d8, 1, 26, 1.1); }
  if (FILL.parent !== scene) scene.add(FILL);
  FILL.position.copy(CAM.position); FILL.position.y += 0.6; FILL.intensity = 16 * (o.fill ?? 1);
  R.toneMappingExposure = (o.exposure ?? 1) * 1.2;
  if (!window.NO3D) R.render(scene, CAM);
  ctx.drawImage(GL, 0, 0, W, H);
}

// ---------------------------------------------------------------- sovrimpressioni 2D
let GRAIN = [];
function makeGrain() {
  const r = seeded(7);
  GRAIN = [0, 1, 2, 3, 4, 5].map(() => { const c = document.createElement('canvas'); c.width = 270; c.height = 480; const x = c.getContext('2d'); const d = x.createImageData(270, 480);
    for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; });
}
export function post(ctx, t, o = {}) {
  // grana
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = o.grain ?? 0.16; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(GRAIN[Math.floor(t * 24) % GRAIN.length], 0, 0, W, H); ctx.restore();
  // vignettatura
  const v = o.vig ?? 0.75;
  const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.22, W / 2, H * 0.48, H * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${v})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (o.tint) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = o.tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (o.black) { ctx.fillStyle = `rgba(0,0,0,${clamp(o.black)})`; ctx.fillRect(0, 0, W, H); }
}
// disturbo / glitch digitale (rivelazioni)
export function glitch(ctx, t, k) {
  if (k <= 0) return;
  const r = seeded(Math.floor(t * 30) + 11);
  for (let i = 0; i < 6 * k; i++) {
    const y = r() * H, h = 10 + r() * 70, dx = (r() - 0.5) * 80 * k;
    ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h);
  }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.25 * k; ctx.fillStyle = '#ff0030'; ctx.fillRect(0, r() * H, W, 4 + r() * 10); ctx.fillStyle = '#00e5ff'; ctx.fillRect(0, r() * H, W, 3 + r() * 8); ctx.restore();
}
// effetto videocassetta: righe, rumore, timestamp
export function vhs(ctx, t, stamp, o = {}) {
  ctx.save();
  ctx.globalAlpha = 0.22; ctx.fillStyle = '#000'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.45; ctx.drawImage(GRAIN[Math.floor(t * 30) % GRAIN.length], 0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const yb = (t * 260) % (H + 200) - 100; const g = ctx.createLinearGradient(0, yb - 60, 0, yb + 60); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, yb - 60, W, 120);
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(80,140,120,0.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.font = '86px VT'; ctx.textAlign = 'left'; ctx.fillStyle = '#f2f2f2'; ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8;
  if (Math.floor(t * 1.6) % 2 === 0) { ctx.fillStyle = '#ff2b2b'; ctx.beginPath(); ctx.arc(110, 300, 20, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#f2f2f2'; ctx.fillText('REC', 145, 328);
  ctx.textAlign = 'right'; ctx.fillText(o.cam || 'CAM 03', W - 80, 328);
  ctx.textAlign = 'left'; ctx.font = '92px VT'; ctx.fillText(stamp, 90, 1270);
  ctx.restore();
}
// testo con contorno (titoli, cartelli)
export function outlined(ctx, txt, x, y, font, fill = '#fff', stroke = '#000', lw = 12, align = 'center') {
  ctx.save(); ctx.font = font; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); ctx.restore();
}
function wrap(ctx, txt, maxW) {
  const words = txt.split(' '), out = []; let cur = '';
  for (const w of words) { const tst = cur ? cur + ' ' + w : w; if (ctx.measureText(tst).width > maxW && cur) { out.push(cur); cur = w; } else cur = tst; }
  if (cur) out.push(cur); return out;
}
// sottotitoli: sempre presenti durante i dialoghi, grandi, sincronizzati sulle battute
export function subs(ctx, t, o = {}) {
  const ls = TL.lines.filter(l => t >= l.t0 - 0.06 && t <= l.t1 + 0.32);
  if (!ls.length) return;
  const l = ls[ls.length - 1];
  const a = clamp((t - l.t0 + 0.06) / 0.1) * clamp((l.t1 + 0.32 - t) / 0.12);
  const big = l.fx === 'urlo';
  let txt = l.text; if (big) txt = txt.toUpperCase();
  if (['tel', 'telimit', 'vhs', 'pa'].includes(l.fx)) txt = `«${txt}»`;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = `900 ${big ? 78 : 66}px Mont`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const rows = wrap(ctx, txt, 900), lh = big ? 90 : 80, y0 = (o.y ?? 1452) - (rows.length - 1) * lh / 2;
  const col = l.fx === 'imit' ? '#ffffff' : ['tel', 'telimit'].includes(l.fx) ? '#d6ecff' : ['vhs', 'pa'].includes(l.fx) ? '#dfffe0' : '#ffffff';
  rows.forEach((row, k) => {
    const y = y0 + k * lh;
    ctx.lineWidth = 15; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(row, W / 2, y);
    if (l.fx === 'imit' || l.fx === 'telimit') {          // voce "sbagliata": leggero sdoppiamento rosso/ciano
      const j = Math.sin(t * 37) * 3;
      ctx.globalAlpha = a * 0.7; ctx.fillStyle = '#ff2a3a'; ctx.fillText(row, W / 2 - 4 + j, y); ctx.fillStyle = '#21e6ff'; ctx.fillText(row, W / 2 + 4 - j, y); ctx.globalAlpha = a;
    }
    ctx.fillStyle = col; ctx.fillText(row, W / 2, y);
  });
  ctx.restore();
}
// titolo della serie + episodio (dopo il gancio iniziale) e cartello finale
export function titleCard(ctx, t, t0, ep, title, o = {}) {
  const d = o.dur ?? 2.6, k = clamp((t - t0) / 0.35) * clamp((t0 + d - t) / 0.45);
  if (k <= 0) return;
  const y = o.y ?? 360;
  ctx.save(); ctx.globalAlpha = k;
  const jx = (Math.floor(t * 20) % 7 === 0) ? 6 : 0;
  ctx.font = '132px Bebas'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,30,50,0.75)'; ctx.fillText('NON RISPONDERE AL BUIO', W / 2 - 4 - jx, y);
  ctx.fillStyle = 'rgba(30,220,255,0.6)'; ctx.fillText('NON RISPONDERE AL BUIO', W / 2 + 4 + jx, y);
  ctx.fillStyle = '#f4f1ea'; ctx.fillText('NON RISPONDERE AL BUIO', W / 2, y);
  ctx.font = '900 46px Mont'; ctx.fillStyle = '#e8e2d6'; ctx.fillText(`EPISODIO ${ep}  ·  ${title}`, W / 2, y + 74);
  ctx.restore();
}
export function endCard(ctx, t, t0, line1, line2) {
  const k = clamp((t - t0) / 0.6);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center';
  ctx.font = '150px Bebas'; ctx.fillStyle = '#f4f1ea'; ctx.fillText('NON RISPONDERE', W / 2, 880); ctx.fillText('AL BUIO', W / 2, 1020);
  ctx.fillStyle = '#b3141f'; ctx.fillRect(W / 2 - 180, 1060, 360, 8);
  ctx.font = '900 50px Mont'; ctx.fillStyle = '#cfc8bb'; if (line1) ctx.fillText(line1, W / 2, 1160); ctx.font = '900 58px Mont'; ctx.fillStyle = '#ffffff'; if (line2) ctx.fillText(line2, W / 2, 1240);
  ctx.restore();
}
// schermo del telefono a tutto quadro: chiamata in arrivo / in corso / messaggio
export function phoneUI(ctx, t, o) {
  const k = o.k ?? 1; if (k <= 0) return;
  const x = W / 2, y = o.y ?? 860, w = 600, h = 1080, sc = o.scale ?? 1;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(o.rot ?? 0);
  if (o.shake) ctx.translate(Math.sin(t * 60) * o.shake, Math.cos(t * 53) * o.shake);
  ctx.fillStyle = '#0b0c10'; rr(ctx, -w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 70); ctx.fill();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, o.bg0 || '#1d2a44'); g.addColorStop(1, o.bg1 || '#0a0f1c'); ctx.fillStyle = g; rr(ctx, -w / 2, -h / 2, w, h, 52); ctx.fill();
  ctx.fillStyle = '#e9eef8'; ctx.textAlign = 'center';
  ctx.font = '900 40px Mont'; ctx.fillText(o.clock || '03:17', 0, -h / 2 + 70);
  if (o.mode === 'call' || o.mode === 'active') {
    ctx.font = '900 44px Mont'; ctx.fillStyle = '#9fb0cc'; ctx.fillText(o.mode === 'call' ? 'Chiamata in arrivo' : (o.sub || 'In chiamata 00:0' + Math.floor(t % 10)), 0, -250);
    ctx.fillStyle = '#3a4a6a'; ctx.beginPath(); ctx.arc(0, -90, 110, 0, 7); ctx.fill();
    ctx.fillStyle = '#e9eef8'; ctx.font = '900 120px Mont'; ctx.fillText(o.name[0], 0, -48);
    ctx.font = '900 96px Mont'; ctx.fillText(o.name, 0, 130);
    if (o.under) { ctx.font = '900 40px Mont'; ctx.fillStyle = '#ff5c6c'; ctx.fillText(o.under, 0, 200); }
    if (o.mode === 'call') {
      const p = 1 + Math.sin(t * 9) * 0.06;
      ctx.fillStyle = '#e5384a'; ctx.beginPath(); ctx.arc(-150, 390, 70, 0, 7); ctx.fill();
      ctx.fillStyle = '#2ecc71'; ctx.beginPath(); ctx.arc(150, 390, 70 * p, 0, 7); ctx.fill();
    } else { ctx.fillStyle = '#e5384a'; ctx.beginPath(); ctx.arc(0, 390, 70, 0, 7); ctx.fill(); }
  } else if (o.mode === 'msg') {
    ctx.font = '900 44px Mont'; ctx.fillStyle = '#9fb0cc'; ctx.fillText(o.from, 0, -h / 2 + 150);
    const typed = o.text.slice(0, Math.floor(o.text.length * clamp(o.reveal ?? 1)));
    ctx.font = '800 50px Mont'; const rows = wrap(ctx, o.text, 440); let shown = 0;
    const bh = rows.length * 64 + 60; ctx.fillStyle = '#2b3a58'; rr(ctx, -250, -h / 2 + 210, 500, bh, 36); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
    rows.forEach((row, i) => { const n = Math.max(0, Math.min(row.length, typed.length - shown)); ctx.fillText(row.slice(0, n), -220, -h / 2 + 280 + i * 64); shown += row.length + 1; });
  }
  ctx.restore();
}
export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
// scelta dell'inquadratura attiva
export function shot(t, list) { let i = list.length - 1; while (i > 0 && list[i][0] > t) i--; const s = list[i]; const end = list[i + 1]?.[0] ?? TL.dur; return { i, f: s[1], u: t - s[0], d: end - s[0] }; }
