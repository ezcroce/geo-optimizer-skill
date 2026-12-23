// IL PLAYER SBAGLIATO — il mondo di PLAYWORLD (stile Roblox): la città fantasy (il villaggio + castello già esistente, ripopolato
// di giocatori), il campo di battaglia viola, la foresta, l'arena, il vuoto nero pieno di frammenti di mappe, la città sotterranea
// (muro dei profili cancellati, porta metallica) e la stanza bianca. Personaggi: Nico, Pixel, Brutus, Luna, i boss, il drago,
// i giocatori con armi e cappelli, la figura misteriosa (di spalle, cappuccio arancione).
import { THREE, M, Merger, avatar, shade, seeded, SHIRT, mix } from './vx_engine.js';
import { RoundedBoxGeometry as RBGeo } from './vendor/RoundedBoxGeometry.js';
import { buildWorld as buildHK } from './hk_world.js';
import { tree, house } from './vx_world.js';

export const CITY = [0, 0, 0], BATTLE = [0, 0, 1500], FOREST = [0, 0, -1500], ARENA = [0, 0, 2500], ABYSS = [0, 0, -2500], UNDER = [0, 0, 3500];
export const setOf = (z) => z > 3000 ? 'under' : z > 2000 ? 'arena' : z > 1000 ? 'battle' : z < -2000 ? 'abyss' : z < -1000 ? 'forest' : 'city';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const plastic = (col, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: o.r ?? 0.5, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1, map: o.map || null, transparent: !!o.op, opacity: o.op ?? 1 });
const glowM = (col, ei = 2) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(col), emissiveIntensity: ei, roughness: 0.4 });
const basic = (col, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col), toneMapped: o.tm ?? true, fog: o.fog ?? true, transparent: !!o.op, opacity: o.op ?? 1, side: o.side ?? THREE.FrontSide, map: o.map || null, depthWrite: o.dw ?? true, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending });
function mesh(geo, mat, parent, x = 0, y = 0, z = 0, o = {}) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; m.castShadow = o.cast ?? true; m.receiveShadow = true; if (parent) parent.add(m); return m; }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const rbox = (w, h, d, r = 0.05) => new RBGeo(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2));

// ---------------------------------------------------------------- magliette nuove (davanti del busto 128x192)
SHIRT.nico = (x, w, h, o) => {          // felpa arancione: tasca a marsupio, lacci, cappuccio abbassato dietro il collo
  x.fillStyle = o.shirt; x.fillRect(0, 0, w, h);
  x.fillStyle = shade(o.shirt, 0.8); x.beginPath(); x.moveTo(w * 0.3, 0); x.quadraticCurveTo(w / 2, h * 0.2, w * 0.7, 0); x.fill();
  x.fillStyle = o.skin; x.beginPath(); x.moveTo(w * 0.38, 0); x.quadraticCurveTo(w / 2, h * 0.11, w * 0.62, 0); x.fill();
  x.strokeStyle = '#fff4e6'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(w * 0.43, h * 0.1); x.lineTo(w * 0.42, h * 0.33); x.moveTo(w * 0.57, h * 0.1); x.lineTo(w * 0.58, h * 0.33); x.stroke();
  x.fillStyle = shade(o.shirt, 0.86); x.beginPath(); x.moveTo(w * 0.2, h * 0.86); x.lineTo(w * 0.26, h * 0.6); x.lineTo(w * 0.74, h * 0.6); x.lineTo(w * 0.8, h * 0.86); x.fill();
  x.strokeStyle = shade(o.shirt, 0.68); x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.26, h * 0.6); x.lineTo(w * 0.74, h * 0.6); x.stroke();
  x.fillStyle = '#ffffff'; x.font = `900 ${w * 0.15}px Mont`; x.textAlign = 'center'; x.fillText('N', w * 0.5, h * 0.5);
  x.fillStyle = shade(o.shirt, 0.75); x.fillRect(0, h * 0.9, w, h * 0.1);
};
SHIRT.armor = (x, w, h, o) => {          // corazza dorata di Brutus
  const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#b07a18'); g.addColorStop(0.5, '#ffd968'); g.addColorStop(1, '#b07a18'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#8a5a10'; x.lineWidth = 4; x.beginPath(); x.moveTo(w / 2, h * 0.08); x.lineTo(w / 2, h * 0.62); x.stroke();
  for (const y of [0.3, 0.45]) { x.beginPath(); x.moveTo(w * 0.12, h * y); x.quadraticCurveTo(w / 2, h * (y + 0.08), w * 0.88, h * y); x.stroke(); }
  x.fillStyle = '#c62828'; x.beginPath(); x.moveTo(w / 2, h * 0.12); x.lineTo(w * 0.6, h * 0.22); x.lineTo(w / 2, h * 0.32); x.lineTo(w * 0.4, h * 0.22); x.fill();
  x.fillStyle = '#5a3a1a'; x.fillRect(0, h * 0.66, w, h * 0.1); x.fillStyle = '#ffe48a'; x.fillRect(w * 0.42, h * 0.65, w * 0.16, h * 0.12);
  x.fillStyle = '#9a6a1a'; for (let k = 0; k < 4; k++) x.fillRect(w * (0.08 + k * 0.23), h * 0.78, w * 0.18, h * 0.22);
};
SHIRT.luna = (x, w, h, o) => {           // veste da maga viola con stelle e fusciacca
  x.fillStyle = o.shirt; x.fillRect(0, 0, w, h);
  x.fillStyle = shade(o.shirt, 0.75); x.beginPath(); x.moveTo(w * 0.28, 0); x.lineTo(w * 0.5, h * 0.3); x.lineTo(w * 0.72, 0); x.fill();
  x.fillStyle = o.skin; x.beginPath(); x.moveTo(w * 0.36, 0); x.lineTo(w * 0.5, h * 0.18); x.lineTo(w * 0.64, 0); x.fill();
  x.fillStyle = '#ffd84a'; x.fillRect(0, h * 0.55, w, h * 0.08); x.beginPath(); x.arc(w * 0.5, h * 0.59, 9, 0, 6.283); x.fill();
  const star = (cx, cy, r) => { x.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 1.2566, b = a + 0.628; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx + Math.cos(b) * r * 0.45, cy + Math.sin(b) * r * 0.45); } x.fill(); };
  x.fillStyle = '#ffe9a8'; star(w * 0.25, h * 0.38, 7); star(w * 0.76, h * 0.42, 6); star(w * 0.3, h * 0.8, 6); star(w * 0.72, h * 0.83, 8);
};
SHIRT.warrior = (x, w, h, o) => { x.fillStyle = '#8d939e'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < h; y += 8) for (let X = (y / 8 % 2) * 4; X < w; X += 8) x.fillRect(X, y, 4, 4);
  x.fillStyle = o.shirt; x.fillRect(w * 0.24, h * 0.06, w * 0.52, h * 0.9); x.fillStyle = '#ffd84a'; x.beginPath(); x.moveTo(w / 2, h * 0.25); x.lineTo(w * 0.62, h * 0.4); x.lineTo(w / 2, h * 0.55); x.lineTo(w * 0.38, h * 0.4); x.fill();
  x.fillStyle = '#3a2716'; x.fillRect(0, h * 0.66, w, h * 0.08); };
SHIRT.mage = (x, w, h, o) => { x.fillStyle = o.shirt; x.fillRect(0, 0, w, h); x.fillStyle = shade(o.shirt, 0.7); x.fillRect(w * 0.46, 0, w * 0.08, h); x.fillStyle = '#e8e0ff'; x.fillRect(w * 0.47, 0, w * 0.06, h * 0.5);
  x.fillStyle = '#c0a0ff'; x.fillRect(0, h * 0.6, w, h * 0.06); for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(w * (0.15 + k * 0.18), h * 0.85, 4, 0, 6.283); x.fill(); } };
SHIRT.archer = (x, w, h, o) => { x.fillStyle = o.shirt; x.fillRect(0, 0, w, h); x.fillStyle = '#6a4424'; x.save(); x.translate(w / 2, h / 2); x.rotate(-0.7); x.fillRect(-w, -6, w * 2, 12); x.restore();
  x.fillStyle = shade(o.shirt, 0.75); x.beginPath(); x.moveTo(w * 0.34, 0); x.lineTo(w * 0.5, h * 0.2); x.lineTo(w * 0.66, 0); x.fill(); x.fillStyle = '#4a3020'; x.fillRect(0, h * 0.64, w, h * 0.08); };

// ---------------------------------------------------------------- accessori
const H0 = (A) => A.o.head * 1.0 + 0.04, HW = (A) => A.o.head * 1.16;
export function sword(hand, o = {}) {
  const g = new THREE.Group(); g.position.set(0, -0.02, 0.08); g.rotation.x = Math.PI / 2; hand.add(g); const L = o.len ?? 1.1, s = o.s ?? 1;
  mesh(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.26 * s, 8), plastic('#5a3a1e', { r: 0.7 }), g, 0, -0.02, 0);
  mesh(rbox(0.34 * s, 0.06 * s, 0.08 * s, 0.02), plastic('#f2c230', { r: 0.3, m: 0.3 }), g, 0, 0.13 * s, 0);
  const bl = mesh(rbox(0.09 * s, L, 0.03 * s, 0.012), o.glow ? glowM(o.glow, o.ei ?? 2.2) : plastic('#dfe6ee', { r: 0.2, m: 0.6 }), g, 0, 0.16 * s + L / 2, 0);
  g.userData.blade = bl; return g;
}
function staff(hand, orb = '#7a5cff') { const g = new THREE.Group(); g.position.set(0, -0.05, 0.06); hand.add(g);
  mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.7, 8), plastic('#6a4424', { r: 0.7 }), g, 0, 0.2, 0); mesh(new THREE.IcosahedronGeometry(0.12, 0), glowM(orb, 2.4), g, 0, 1.12, 0); return g; }
function bow(hand) { const g = new THREE.Group(); g.position.set(0, -0.05, 0.08); hand.add(g); const tm = new THREE.TorusGeometry(0.55, 0.035, 6, 20, Math.PI * 0.9); const b = mesh(tm, plastic('#7a4a22', { r: 0.6 }), g, 0, 0.2, 0, { rz: Math.PI / 2 + Math.PI * 0.05 }); b.rotation.y = Math.PI / 2;
  mesh(box(0.01, 1.05, 0.01), plastic('#eeeeee'), g, 0, 0.2, -0.05); return g; }
function witchHat(A, col = '#5b2a9a', band = '#ffd84a') { const h0 = H0(A), hw = HW(A); const g = new THREE.Group(); g.position.set(0, h0 - 0.04, 0); g.rotation.set(-0.08, 0, 0.06); A.neck.add(g);
  mesh(new THREE.CylinderGeometry(hw * 1.05, hw * 1.08, 0.04, 28), plastic(col, { r: 0.75 }), g, 0, 0.0, 0);
  mesh(new THREE.CylinderGeometry(hw * 0.5, hw * 0.55, 0.1, 24), plastic(band, { r: 0.4 }), g, 0, 0.06, 0);
  const tip = new THREE.Group(); tip.position.y = 0.06; g.add(tip); mesh(new THREE.ConeGeometry(hw * 0.52, hw * 1.35, 24), plastic(col, { r: 0.75 }), tip, 0, hw * 0.67, 0);
  const t2 = mesh(new THREE.ConeGeometry(hw * 0.2, hw * 0.55, 16), plastic(col, { r: 0.75 }), tip, 0.08, hw * 1.42, -0.05, { rz: -0.7 }); A.hat = g; return g; }
function mageHat(A, col) { const h0 = H0(A), hw = HW(A); mesh(new THREE.CylinderGeometry(hw * 0.85, hw * 0.88, 0.04, 20), plastic(col), A.neck, 0, h0 - 0.02, 0); mesh(new THREE.ConeGeometry(hw * 0.5, hw * 1.1, 20), plastic(col), A.neck, 0, h0 + hw * 0.55, 0); }
function helmet(A, col = '#9aa1ab', plume) { const h0 = H0(A), hw = HW(A), m = plastic(col, { r: 0.3, m: 0.35 });
  mesh(rbox(hw * 1.1, A.o.head * 0.42, hw * 1.08, 0.08), m, A.neck, 0, h0 - A.o.head * 0.12, 0);
  mesh(rbox(hw * 1.1, A.o.head * 0.8, hw * 0.2, 0.05), m, A.neck, 0, h0 - A.o.head * 0.45, -hw * 0.47);
  for (const sd of [-1, 1]) mesh(rbox(hw * 0.12, A.o.head * 0.6, hw * 0.7, 0.03), m, A.neck, sd * hw * 0.52, h0 - A.o.head * 0.4, -hw * 0.1);
  if (plume) mesh(rbox(0.1, 0.3, hw * 0.9, 0.04), plastic(plume, { r: 0.8 }), A.neck, 0, h0 + 0.18, -0.05); }
function hoodDown(A, col) { const hw = HW(A), h0 = H0(A); const m = plastic(col, { r: 0.6 }); mesh(rbox(hw * 1.0, A.o.head * 0.36, A.o.bd * 1.1, 0.08), m, A.torso, 0, A.o.body - 0.02, -A.o.bd * 0.62); }
function hoodUp(A, col) { const hw = HW(A), h0 = H0(A), hh = A.o.head; const m = plastic(col, { r: 0.6 });
  mesh(rbox(hw * 1.16, hh * 0.3, hw * 1.12, 0.12), m, A.neck, 0, h0 - hh * 0.04, -0.01);
  mesh(rbox(hw * 1.16, hh * 1.02, hw * 0.34, 0.1), m, A.neck, 0, h0 - hh * 0.5, -hw * 0.43);
  for (const sd of [-1, 1]) mesh(rbox(hw * 0.14, hh * 1.0, hw * 1.0, 0.05), m, A.neck, sd * hw * 0.57, h0 - hh * 0.5, 0.0); }
function pauldrons(A) { const m = plastic('#f0b830', { r: 0.25, m: 0.45 }), r2 = plastic('#c62828', { r: 0.6 });
  for (const nm of ['armL', 'armR']) { const sh = mesh(rbox(A.o.limb * 1.7, A.o.limb * 0.75, A.o.limb * 1.6, 0.08), m, A[nm], 0, 0.06, 0); mesh(rbox(A.o.limb * 1.75, A.o.limb * 0.14, A.o.limb * 1.65, 0.03), r2, A[nm], 0, -0.12, 0); } }
function brutusHelm(A) { const h0 = H0(A), hw = HW(A), m = plastic('#f0b830', { r: 0.25, m: 0.45 });
  mesh(rbox(hw * 1.12, A.o.head * 0.26, hw * 1.1, 0.08), m, A.neck, 0, h0 - A.o.head * 0.06, 0);
  mesh(rbox(hw * 1.12, A.o.head * 0.7, hw * 0.22, 0.05), m, A.neck, 0, h0 - A.o.head * 0.4, -hw * 0.46);
  mesh(rbox(0.12, 0.36, hw * 1.0, 0.05), plastic('#c62828', { r: 0.8 }), A.neck, 0, h0 + 0.2, -0.04); }

// ---------------------------------------------------------------- Pixel, il robottino volante
function pixelFace(P, st) {
  const ex = st.expr || 'neutral', m = st.mouth || 0, lv = m < 0.12 ? 0 : Math.min(4, 1 + Math.floor(m * 4)), bl = st.blink ? 1 : 0, lk = st.look || 0;
  const key = `${ex}|${lv}|${bl}|${lk.toFixed(1)}|${Math.floor((st.t || 0) * 12) % 4}`; if (P.faceKey === key) return; P.faceKey = key;
  const x = P.fx, w = 256, h = 160; x.fillStyle = '#06121c'; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(80,220,255,0.06)'; for (let y = 0; y < h; y += 6) x.fillRect(0, y, w, 2);
  const c = ex === 'alarm' ? '#ff4a5a' : '#5ff0ff'; x.fillStyle = c; x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = 12; const E = [82 + lk * 14, 174 + lk * 14], EY = 62;
  if (bl && ex !== 'happy') { for (const cx of E) x.fillRect(cx - 22, EY - 3, 44, 7); }
  else if (ex === 'happy') { for (const cx of E) { x.beginPath(); x.arc(cx, EY + 12, 20, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke(); } }
  else if (ex === 'shock' || ex === 'alarm') { for (const cx of E) { x.beginPath(); x.arc(cx, EY, 24, 0, 6.283); x.stroke(); x.beginPath(); x.arc(cx, EY, 7, 0, 6.283); x.fill(); } }
  else if (ex === 'worry') { for (const [i, cx] of E.entries()) { x.beginPath(); x.moveTo(cx - 22, EY + (i ? -10 : 8)); x.lineTo(cx + 22, EY + (i ? 8 : -10)); x.lineTo(cx + 22, EY + 18); x.lineTo(cx - 22, EY + 18); x.fill(); } }
  else if (ex === 'flat') { for (const cx of E) x.fillRect(cx - 24, EY - 2, 48, 14); }
  else if (ex === 'scan') { const k = ((st.t || 0) * 1.6) % 1; for (const cx of E) x.fillRect(cx - 24, EY - 8, 48, 16); x.fillStyle = 'rgba(95,240,255,0.5)'; x.fillRect(20, 20 + k * 100, w - 40, 6); }
  else { for (const cx of E) { x.beginPath(); x.roundRect(cx - 18, EY - 24, 36, 48, 14); x.fill(); } }
  if (lv > 0) { x.fillStyle = c; const n = 9; for (let k = 0; k < n; k++) { const hh = 6 + lv * 6 * (0.5 + 0.5 * Math.sin(k * 1.9 + (st.t || 0) * 31)); x.fillRect(w / 2 - n * 8 + k * 16, 124 - hh / 2, 10, hh); } }
  else if (ex === 'happy') { x.lineWidth = 8; x.beginPath(); x.arc(w / 2, 104, 22, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); }
  else { x.fillRect(w / 2 - 26, 122, 52, 6); }
  P.faceTex.needsUpdate = true;
}
function makePixel() {
  const P = { root: new THREE.Group(), body: new THREE.Group() }; P.root.add(P.body);
  const wh = plastic('#f4f7fb', { r: 0.35 }), bl = plastic('#3fb6e8', { r: 0.4 });
  mesh(rbox(0.66, 0.52, 0.52, 0.16), wh, P.body, 0, 0, 0);
  mesh(rbox(0.68, 0.08, 0.54, 0.03), bl, P.body, 0, -0.17, 0);
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 160; P.fx = fc.getContext('2d'); P.faceTex = new THREE.CanvasTexture(fc); P.faceTex.colorSpace = THREE.SRGBColorSpace;
  const scr = mesh(new THREE.PlaneGeometry(0.54, 0.34), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: P.faceTex, emissiveIntensity: 1.5, roughness: 0.2 }), P.body, 0, 0.04, 0.262, { cast: false });
  mesh(rbox(0.6, 0.4, 0.02, 0.01), plastic('#0a1520', { r: 0.2 }), P.body, 0, 0.04, 0.255, { cast: false });
  mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6), plastic('#9aa4b0'), P.body, 0.12, 0.36, 0);
  P.tip = mesh(new THREE.SphereGeometry(0.045, 10, 8), glowM('#5ff0ff', 3), P.body, 0.12, 0.47, 0, { cast: false });
  for (const sd of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), bl, P.body, sd * 0.35, 0.02, 0, { rz: Math.PI / 2 }); mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 12), glowM('#5ff0ff', 2.5), P.body, sd * 0.37, 0.02, 0, { rz: Math.PI / 2, cast: false }); }
  P.jet = mesh(new THREE.ConeGeometry(0.1, 0.22, 12), basic('#7ff6ff', { tm: false, op: 0.75, add: true, dw: false }), P.body, 0, -0.36, 0, { rx: Math.PI, cast: false });
  P.arms = [-1, 1].map(sd => { const a = new THREE.Group(); a.position.set(sd * 0.36, -0.08, 0.05); P.body.add(a); mesh(rbox(0.07, 0.22, 0.07, 0.03), wh, a, 0, -0.1, 0); return a; });
  P.root.traverse(m => { if (m.isMesh && m !== scr) m.castShadow = true; });
  pixelFace(P, {}); return P;
}
export function posePixel(P, p) {
  const t = p.t || 0; P.root.visible = p.visible ?? true; if (!P.root.visible) return;
  const bob = (p.bob ?? 1) * (Math.sin(t * 3.1) * 0.06 + Math.sin(t * 5.3) * 0.015);
  P.root.position.set(p.x, (p.y ?? 1.9) + bob, p.z); P.root.rotation.set(0, p.ry ?? 0, 0); const sc = p.size ?? 1; P.root.scale.setScalar(sc);
  P.body.rotation.set((p.tilt ?? 0) + Math.sin(t * 2.2) * 0.04, 0, (p.roll ?? 0) + Math.sin(t * 1.7) * 0.05);
  P.arms.forEach((a, i) => { const v = (i ? p.aR : p.aL) || [0, 0, 0]; a.rotation.set(v[0] + Math.sin(t * 4 + i) * 0.1, v[1], (i ? -1 : 1) * (0.25 + (v[2] || 0))); });
  P.jet.scale.set(1, 0.8 + 0.4 * Math.abs(Math.sin(t * 23)), 1);
  const per = 3.7, ph = t % per; pixelFace(P, { expr: p.expr, mouth: p.mouth, blink: ph < 0.1, look: p.look, t });
}

// ---------------------------------------------------------------- i boss (mostri di blocchi): stessa struttura, colori e corna diversi
function monsterFace(Mn, st) {
  const ex = st.expr || 'angry', m = st.mouth || 0, lv = m < 0.15 ? 0 : m < 0.5 ? 1 : 2, gl = st.glitch || 0;
  const key = `${ex}|${lv}|${gl > 0 ? Math.floor((st.t || 0) * 15) : 0}|${(gl).toFixed(1)}`; if (Mn.faceKey === key) return; Mn.faceKey = key;
  const x = Mn.fx, g = Mn.gx, n = 256, o = Mn.o; x.clearRect(0, 0, n, n); g.fillStyle = '#000'; g.fillRect(0, 0, n, n);
  const eye = o.eye, E = [78, 178], EY = 96;
  const both = (f) => { f(x, false); f(g, true); };
  if (ex === 'angry' || ex === 'roar') both((c, isG) => { c.fillStyle = eye; for (const [i, cx] of E.entries()) { const s = i ? -1 : 1; c.beginPath(); c.moveTo(cx - 34, EY - 18 * s); c.lineTo(cx + 34, EY + 18 * s); c.lineTo(cx + 30, EY + 26); c.lineTo(cx - 30, EY + 26); c.fill(); } });
  else if (ex === 'shock' || ex === 'scared') both((c) => { for (const cx of E) { c.fillStyle = eye; c.beginPath(); c.arc(cx, EY, 30, 0, 6.283); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(cx + (ex === 'scared' ? Math.sin((st.t || 0) * 40) * 4 : 0), EY + 2, 9, 0, 6.283); c.fill(); } });
  else if (ex === 'serious') both((c) => { c.fillStyle = eye; for (const cx of E) c.fillRect(cx - 32, EY - 4, 64, 18); });
  else both((c) => { c.fillStyle = eye; for (const cx of E) { c.beginPath(); c.ellipse(cx, EY, 26, 20, 0, 0, 6.283); c.fill(); } });
  // bocca
  x.fillStyle = '#12060c';
  if (ex === 'roar' || (ex === 'angry' && lv > 0) || ex === 'shock') { const hgt = ex === 'roar' ? 70 : ex === 'shock' ? 50 : 28 + lv * 18; x.beginPath(); x.roundRect(60, 160, 136, hgt, 14); x.fill(); x.fillStyle = '#f4efe0'; for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(64 + k * 19, 160); x.lineTo(73 + k * 19, 178); x.lineTo(82 + k * 19, 160); x.fill(); x.beginPath(); x.moveTo(64 + k * 19, 160 + hgt); x.lineTo(73 + k * 19, 160 + hgt - 16); x.lineTo(82 + k * 19, 160 + hgt); x.fill(); } }
  else if (ex === 'scared') { x.lineWidth = 12; x.strokeStyle = '#12060c'; x.beginPath(); for (let k = 0; k <= 8; k++) x.lineTo(62 + k * 16.5, 182 + (k % 2 ? -10 : 10) + lv * 4); x.stroke(); }
  else if (lv > 0) { x.beginPath(); x.roundRect(78, 168, 100, 18 + lv * 16, 10); x.fill(); }
  else { x.fillRect(70, 176, 116, 12); x.fillStyle = '#f4efe0'; for (const cx of [86, 168]) { x.beginPath(); x.moveTo(cx - 8, 176); x.lineTo(cx, 196); x.lineTo(cx + 8, 176); x.fill(); } }
  if (gl > 0) { const r = seeded(Math.floor((st.t || 0) * 15) + 3); const N = Math.floor(gl * 90); for (let k = 0; k < N; k++) { const s = 16 * (1 + (r() * 2 | 0)); const X = (r() * 16 | 0) * 16, Y = (r() * 16 | 0) * 16; x.fillStyle = r() < 0.9 ? '#000000' : '#ff2a4a'; x.fillRect(X, Y, s, s); g.fillStyle = '#000'; g.fillRect(X, Y, s, s); }
    if (gl > 0.6) { g.fillStyle = '#ff2a3a'; x.fillStyle = '#ff2a3a'; for (const cx of E) { x.fillRect(cx - 14, EY - 6, 28, 14); g.fillRect(cx - 14, EY - 6, 28, 14); } } }
  Mn.faceTex.needsUpdate = true; Mn.glowTex.needsUpdate = true;
}
function makeMonster(o) {
  o = Object.assign({ col: '#6a2fb0', dark: '#3a1670', belly: '#9a6ad8', eye: '#ffd84a', horn: '#f0e6d0', scale: 1.6, spikes: '#2a0f50' }, o);
  const Mn = { o, root: new THREE.Group() }; const sk = plastic(o.col, { r: 0.55 }), dk = plastic(o.dark, { r: 0.6 }), be = plastic(o.belly, { r: 0.6 }), hn = plastic(o.horn, { r: 0.4 });
  Mn.root.scale.setScalar(o.scale);
  Mn.hips = new THREE.Group(); Mn.hips.position.y = 1.0; Mn.root.add(Mn.hips);
  for (const sd of [1, -1]) { const lg = new THREE.Group(); lg.position.x = sd * 0.55; Mn.hips.add(lg); mesh(rbox(0.7, 1.05, 0.75, 0.12), dk, lg, 0, -0.5, 0); mesh(rbox(0.82, 0.22, 0.95, 0.06), dk, lg, 0, -0.92, 0.08); for (const cx of [-0.22, 0, 0.22]) mesh(new THREE.ConeGeometry(0.07, 0.2, 6), hn, lg, cx, -0.95, 0.58, { rx: Math.PI / 2 }); Mn[sd === 1 ? 'legL' : 'legR'] = lg; }
  Mn.torso = new THREE.Group(); Mn.hips.add(Mn.torso);
  mesh(rbox(2.1, 1.9, 1.35, 0.25), sk, Mn.torso, 0, 0.95, 0); mesh(rbox(1.3, 1.3, 0.1, 0.05), be, Mn.torso, 0, 0.8, 0.68);
  for (let k = 0; k < 5; k++) mesh(new THREE.ConeGeometry(0.16, 0.45 - Math.abs(k - 2) * 0.06, 5), plastic(o.spikes, { r: 0.5 }), Mn.torso, 0, 0.5 + k * 0.33, -0.72, { rx: -Math.PI / 2 - 0.3 });
  for (const sd of [1, -1]) {
    const ar = new THREE.Group(); ar.position.set(sd * 1.32, 1.6, 0); Mn.torso.add(ar);
    mesh(rbox(0.62, 0.62, 0.66, 0.12), dk, ar, 0, 0, 0); mesh(rbox(0.55, 1.75, 0.6, 0.12), sk, ar, 0, -1.05, 0);
    const hand = new THREE.Group(); hand.position.y = -1.95; ar.add(hand); mesh(rbox(0.65, 0.45, 0.7, 0.12), dk, hand, 0, 0, 0);
    for (const cx of [-0.2, 0, 0.2]) mesh(new THREE.ConeGeometry(0.07, 0.34, 6), hn, hand, cx, -0.36, 0.18, { rx: Math.PI * 0.9 });
    Mn[sd === 1 ? 'armL' : 'armR'] = ar;
  }
  Mn.neck = new THREE.Group(); Mn.neck.position.y = 1.9; Mn.torso.add(Mn.neck);
  Mn.headMesh = mesh(rbox(1.5, 1.25, 1.3, 0.22), sk, Mn.neck, 0, 0.62, 0.05);
  const fc = document.createElement('canvas'); fc.width = fc.height = 256; Mn.fx = fc.getContext('2d'); Mn.faceTex = new THREE.CanvasTexture(fc); Mn.faceTex.colorSpace = THREE.SRGBColorSpace;
  const gc = document.createElement('canvas'); gc.width = gc.height = 256; Mn.gx = gc.getContext('2d'); Mn.glowTex = new THREE.CanvasTexture(gc); Mn.glowTex.colorSpace = THREE.SRGBColorSpace;
  Mn.decal = mesh(new THREE.PlaneGeometry(1.38, 1.15), new THREE.MeshStandardMaterial({ map: Mn.faceTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, emissive: 0xffffff, emissiveMap: Mn.glowTex, emissiveIntensity: 2.6, roughness: 0.5 }), Mn.headMesh, 0, 0, 0.656, { cast: false });
  for (const sd of [1, -1]) { const h = mesh(new THREE.ConeGeometry(0.17, o.hornL ?? 0.85, 7), hn, Mn.neck, sd * 0.55, 1.42, 0, { rz: -sd * 0.45 }); if (o.crown) mesh(new THREE.ConeGeometry(0.1, 0.5, 6), plastic('#f2c230', { r: 0.3, m: 0.4 }), Mn.neck, sd * 0.25, 1.4, 0.2, { rz: -sd * 0.15 }); }
  if (o.wings) { Mn.wings = [1, -1].map(sd => { const w = new THREE.Group(); w.position.set(sd * 0.6, 1.6, -0.7); Mn.torso.add(w); const wm = plastic(o.dark, { r: 0.7 }); wm.side = THREE.DoubleSide; mesh(box(2.4, 1.6, 0.06), wm, w, sd * 1.2, 0.2, -0.1, { rz: -sd * 0.3 }); return w; }); }
  Mn.root.traverse(m => { if (m.isMesh && m !== Mn.decal) m.castShadow = true; });
  monsterFace(Mn, {}); return Mn;
}
export function poseMonster(Mn, p) {
  const r = Mn.root; r.visible = p.visible ?? true; if (!r.visible) return; const t = p.t || 0;
  let aL = 0, aR = 0, lL = 0, lR = 0, bob = 0, lean = p.lean ?? 0;
  if (p.walk != null) { const a = 0.55 * (1 + (p.run ?? 0) * 0.6), s = Math.sin(p.walk); lL = s * a; lR = -s * a; aL = -s * a * 0.8; aR = s * a * 0.8; bob = Math.abs(Math.cos(p.walk)) * 0.12 * (1 + (p.run ?? 0)); lean += (p.run ?? 0) * 0.25; }
  const tr = p.tremble ? (Math.sin(t * 61) * 0.04 + Math.sin(t * 47) * 0.03) * p.tremble : 0;
  const breathe = Math.sin(t * 1.8) * 0.03;
  r.position.set((p.x ?? 0) + tr, (p.y ?? 0) + bob * Mn.o.scale, p.z ?? 0); r.rotation.set(p.pitch ?? 0, p.ry ?? 0, p.roll ?? 0, 'YXZ'); r.scale.setScalar(Mn.o.scale * (p.size ?? 1));
  Mn.hips.position.y = 1.0 - (p.crouch ?? 0);
  Mn.torso.rotation.set(lean + breathe + (p.tremble ? Math.sin(t * 53) * 0.02 * p.tremble : 0), p.twist ?? 0, 0);
  const hd = p.head || [0, 0, 0]; Mn.neck.rotation.set(hd[0], hd[1], hd[2] + tr);
  const L = p.aL || [0, 0, 0], R = p.aR || [0, 0, 0]; Mn.armL.rotation.set(aL + L[0], L[1], L[2] + 0.12); Mn.armR.rotation.set(aR + R[0], R[1], -R[2] - 0.12);
  Mn.legL.rotation.set(lL + (p.lL || 0), 0, 0); Mn.legR.rotation.set(lR + (p.lR || 0), 0, 0);
  if (Mn.wings) Mn.wings.forEach((w, i) => { w.rotation.set(0, (i ? -1 : 1) * (0.5 + 0.25 * Math.sin(t * 3)), 0); });
  monsterFace(Mn, { expr: p.expr, mouth: p.mouth, glitch: p.glitch || 0, t });
}

// ---------------------------------------------------------------- il drago (sorvola la città nel gancio; piccoli draghi cavalcati)
function makeDragon(o) {
  o = Object.assign({ col: '#b8282a', dark: '#6a1014', belly: '#f0b860', horn: '#f4ead8', eye: '#ffe04a', scale: 1 }, o);
  const D = { o, root: new THREE.Group(), segs: [], tail: [] }; D.root.scale.setScalar(o.scale);
  const sk = plastic(o.col, { r: 0.5 }), dk = plastic(o.dark, { r: 0.6 }), be = plastic(o.belly, { r: 0.6 }), hn = plastic(o.horn, { r: 0.4 });
  D.body = new THREE.Group(); D.root.add(D.body);
  mesh(rbox(2.4, 2.0, 5.2, 0.4), sk, D.body, 0, 0, 0); mesh(rbox(1.8, 0.4, 4.4, 0.15), be, D.body, 0, -0.95, 0.1);
  for (let k = 0; k < 6; k++) mesh(new THREE.ConeGeometry(0.22, 0.6, 5), dk, D.body, 0, 1.1, -2.0 + k * 0.8);
  // collo e testa (in avanti, +z)
  let par = D.body, z0 = 2.4;
  for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.set(0, k ? 0.1 : 0.5, k ? 1.0 : z0); par.add(g); mesh(rbox(1.2 - k * 0.12, 1.1 - k * 0.1, 1.2, 0.25), sk, g, 0, 0, 0.5); D.segs.push(g); par = g; }
  D.head = new THREE.Group(); D.head.position.set(0, 0.2, 1.1); par.add(D.head);
  mesh(rbox(1.5, 1.1, 1.8, 0.3), sk, D.head, 0, 0.1, 0.6); mesh(rbox(1.1, 0.5, 1.2, 0.15), sk, D.head, 0, -0.05, 1.7);
  D.jaw = new THREE.Group(); D.jaw.position.set(0, -0.35, 0.3); D.head.add(D.jaw); mesh(rbox(1.2, 0.3, 2.0, 0.1), be, D.jaw, 0, -0.08, 1.0);
  for (const sd of [1, -1]) { mesh(new THREE.ConeGeometry(0.16, 1.0, 6), hn, D.head, sd * 0.5, 0.85, -0.1, { rx: -0.9 }); mesh(rbox(0.22, 0.16, 0.06, 0.03), glowM(o.eye, 3), D.head, sd * 0.56, 0.32, 1.05, { cast: false, ry: sd * 0.4 }); }
  for (let k = 0; k < 5; k++) mesh(new THREE.ConeGeometry(0.06, 0.18, 4), hn, D.head, -0.4 + k * 0.2, -0.32, 2.2, { rx: Math.PI });
  // coda
  par = D.body;
  for (let k = 0; k < 6; k++) { const g = new THREE.Group(); g.position.set(0, k ? 0 : 0.1, k ? -1.0 : -2.5); par.add(g); const s = 1 - k * 0.14; mesh(rbox(1.3 * s, 1.1 * s, 1.2, 0.2 * s), sk, g, 0, 0, -0.5); D.tail.push(g); par = g; }
  mesh(new THREE.ConeGeometry(0.4, 0.9, 4), dk, par, 0, 0, -1.3, { rx: -Math.PI / 2 });
  // ali
  const wm = plastic(o.dark, { r: 0.75 }); wm.side = THREE.DoubleSide; const wm2 = plastic(shade(o.col, 0.8), { r: 0.6 });
  D.wings = [1, -1].map(sd => { const w = new THREE.Group(); w.position.set(sd * 1.1, 0.8, 0.8); D.body.add(w);
    mesh(rbox(3.6, 0.3, 0.35, 0.1), wm2, w, sd * 1.8, 0, 0); const w2 = new THREE.Group(); w2.position.set(sd * 3.5, 0, 0); w.add(w2); mesh(rbox(3.2, 0.25, 0.3, 0.1), wm2, w2, sd * 1.5, 0, -0.2);
    const mem = mesh(box(3.6, 0.06, 3.4), wm, w, sd * 1.8, -0.02, -1.6); const mem2 = mesh(box(3.2, 0.06, 3.0), wm, w2, sd * 1.5, -0.02, -1.5); return { w, w2, sd }; });
  // zampe
  for (const [sx, sz] of [[1, 1.6], [-1, 1.6], [1, -1.6], [-1, -1.6]]) mesh(rbox(0.5, 1.2, 0.6, 0.12), dk, D.body, sx * 0.95, -1.3, sz);
  D.root.traverse(m => { if (m.isMesh) m.castShadow = true; }); return D;
}
export function poseDragon2(D, p) {
  const r = D.root; r.visible = p.visible ?? true; if (!r.visible) return; const t = p.t || 0, f = p.flap ?? 4.2;
  r.position.set(p.x, p.y, p.z); r.rotation.set(p.pitch ?? 0, p.ry ?? 0, p.roll ?? 0, 'YXZ');
  const fl = Math.sin(t * f); D.body.position.y = -fl * 0.35;
  D.wings.forEach(({ w, w2, sd }) => { w.rotation.set(0, 0, sd * (0.15 + fl * 0.75)); w2.rotation.set(0, 0, sd * (0.1 + Math.sin(t * f - 0.7) * 0.45)); });
  D.segs.forEach((g, k) => { g.rotation.set(-0.12 + Math.sin(t * 1.6 + k) * 0.06 + (p.neckUp ?? 0) * 0.2, Math.sin(t * 1.1 + k * 0.5) * 0.12 + (p.neckYaw ?? 0) / 3, 0); });
  D.head.rotation.set(0.1 + (p.headPitch ?? 0), 0, 0); D.jaw.rotation.x = p.jaw ?? (0.05 + 0.05 * Math.sin(t * 2));
  D.tail.forEach((g, k) => { g.rotation.set(0.05 + Math.sin(t * 2.2 - k * 0.6) * 0.06, Math.sin(t * 1.8 - k * 0.7) * 0.2, 0); });
}

// ---------------------------------------------------------------- mondo
export function buildWorld(o = {}) {
  const S = buildHK({}); const scene = S.scene; S.ps = true;
  for (const A of [S.leo, S.mia, S.tommi, S.nonno, S.sindaco]) A.root.visible = false;
  S.extraL = [];
  const PL = (col, dist = 40, dec = 1.2) => { const l = new THREE.PointLight(col, 0, dist, dec); scene.add(l); S.extraL.push(l); return l; };
  S.redL = PL(0xff2a2a, 70, 1.0); S.goldL = PL(0xffc850, 40, 1.2); S.purL = PL(0xa040ff, 60, 1.1); S.whiteL = PL(0xffffff, 50, 1.0); S.cyanL = PL(0x40e0ff, 45, 1.1);

  // ------------------------------------------------ PLAYWORLD: insegna olografica sopra la città
  S.logoTex = cv(1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '170px Luckiest'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 26; x.strokeStyle = '#1a0a3a'; x.strokeText('PLAYWORLD', w / 2, 190);
    const g = x.createLinearGradient(0, 40, 0, 210); g.addColorStop(0, '#ffe86a'); g.addColorStop(1, '#ff7a1a'); x.fillStyle = g; x.fillText('PLAYWORLD', w / 2, 190); });
  S.logo = mesh(new THREE.PlaneGeometry(40, 10), new THREE.MeshBasicMaterial({ map: S.logoTex, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }), scene, 0, 70, -62, { cast: false });
  // cartello dell'oggetto leggendario al mercato
  S.legSword = sword(new THREE.Group(), { glow: '#5ff0ff', len: 1.2 }); S.legSword.parent.position.set(9.0, 1.55, 11.4); S.legSword.parent.rotation.set(0, -0.4, 0); scene.add(S.legSword.parent); S.legSword.rotation.set(0, 0, 0.0);

  // ------------------------------------------------ CAMPO DI BATTAGLIA (ep. 1): terra scura, cristalli viola, rovine, alberi morti
  { const G = new THREE.Group(); G.position.set(...BATTLE); scene.add(G); S.battle = G; const mg = new Merger(), r = seeded(51);
    mg.add('dirt', 400, 1, 400, 0, -0.5, 0); mg.add('stone', 30, 0.1, 30, 0, 0.05, 0);
    for (let k = 0; k < 70; k++) { const a = r() * 6.283, d = 18 + r() * 80, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 7 && z > 0 && z < 40) continue; const s = 0.6 + r() * 2.4; mg.add(r() < 0.5 ? 'stone' : 'darkstone', s * 1.4, s, s * 1.2, x, s / 2 - 0.1, z, null, { ry: r() * 3 }); }
    for (let k = 0; k < 16; k++) { const a = r() * 6.283, d = 20 + r() * 40, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 7 && z > 0) continue; const h = 3 + r() * 5; mg.add('stonebrick', 1.6, h, 1.6, x, h / 2, z, null, { ry: r() }); if (r() < 0.6) mg.add('stonebrick', 1.6, 0.8, 3.4, x + 0.6, 0.4, z + 1.4, null, { ry: r() }); }
    for (let k = 0; k < 18; k++) { const a = r() * 6.283, d = 24 + r() * 60, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 8 && z > 0) continue; const h = 3 + r() * 3; mg.add('log', 0.5, h, 0.5, x, h / 2, z); mg.add('log', 0.3, 2.2, 0.3, x + 0.7, h - 0.6, z, null, { ry: r() * 3 }); }
    mg.add('stonebrick', 2.0, 0.55, 4.0, 0, 0.27, 22);        // il gradino del "volo"
    for (let k = 0; k < 30; k++) mg.add('cobble', 3.6, 0.08, 1.8, (r() - 0.5) * 2, 0.04, 20 + k * 2.2);
    for (let k = 0; k < 120; k++) { const a = r() * 6.283, d = 110 + r() * 90; const h = 18 + r() * 30; mg.add(r() < 0.5 ? 'darkstone' : 'stone', 0, 0, 0, Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d, null, { geo: new THREE.ConeGeometry(h * 0.8, h, 6), shadow: false }); }
    mg.build(G);
    const cr = glowM('#b04aff', 1.8); const cr2 = glowM('#ff4ad8', 1.4);
    for (let k = 0; k < 40; k++) { const a = r() * 6.283, d = 10 + r() * 55, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 6 && z > 0) continue; const h = 0.8 + r() * 2.4; mesh(new THREE.OctahedronGeometry(h * 0.45, 0), r() < 0.7 ? cr : cr2, G, x, h * 0.35, z, { rx: (r() - 0.5) * 0.6, rz: (r() - 0.5) * 0.6 }).scale.set(0.7, 1.6, 0.7); }
  }

  // ------------------------------------------------ FORESTA (ep. 2): sentiero tra alberi fitti, radura
  { const G = new THREE.Group(); G.position.set(...FOREST); scene.add(G); S.forest = G; const mg = new Merger(), r = seeded(61);
    mg.add('grass', 400, 1, 400, 0, -0.5, 0); for (let k = 0; k < 60; k++) mg.add('path', 3.4 + r() * 1.2, 0.06, 2.4, Math.sin(k * 0.25) * 2.2, 0.03, 60 - k * 2.3);
    mg.add('path', 18, 0.05, 18, 0, 0.025, -50);
    for (let k = 0; k < 220; k++) { const x = (r() - 0.5) * 160, z = (r() - 0.5) * 220; if (Math.abs(x - Math.sin((60 - z) / 2.3 * 0.25) * 2.2) < 5.5 && z > -45) continue; if (Math.hypot(x, z + 50) < 12) continue; tree(mg, x, z, r() * 3, r); }
    for (let k = 0; k < 40; k++) mg.add('flowerbed', 1.2, 0.2, 1.2, (r() - 0.5) * 40, 0.1, (r() - 0.5) * 120);
    mg.build(G);
    // l'albero contro cui Nico rimbalza
    S.bounceTree = new THREE.Group(); S.bounceTree.position.set(FOREST[0] + 3.2, 0, FOREST[2] + 14); scene.add(S.bounceTree); const tm = new Merger(); tree(tm, 0, 0, 1.5, seeded(4)); tm.build(S.bounceTree);
  }

  // ------------------------------------------------ ARENA (ep. 2): sabbia, mura circolari, gradinate, stendardi, bracieri rossi
  { const G = new THREE.Group(); G.position.set(...ARENA); scene.add(G); S.arena = G; const mg = new Merger(), fl = new Merger(), r = seeded(71);
    mg.add('grass', 400, 1, 400, 0, -0.5, 0); mg.add('sand', 0, 0, 0, 0, 0.05, 0, null, { geo: new THREE.CylinderGeometry(30, 30, 0.1, 48) });
    const N = 56; for (let k = 0; k < N; k++) { const a = k / N * 6.283; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) + Math.PI / 2) < 0.16) continue; const x = Math.cos(a) * 31, z = Math.sin(a) * 31; mg.add('castle', 3.6, 6, 1.4, x, 3, z, null, { ry: -a + Math.PI / 2 });
      for (let s = 0; s < 5; s++) mg.add(s % 2 ? 'stonebrick' : 'castle', 3.9 + s * 0.4, 1.2, 2.2, Math.cos(a) * (33 + s * 2.2), 6 + s * 1.2 + 0.6, Math.sin(a) * (33 + s * 2.2), null, { ry: -a + Math.PI / 2 }); }
    // portone (a nord, -z) da cui entra il boss
    mg.add('castle', 3, 14, 3, -6, 7, -31); mg.add('castle', 3, 14, 3, 6, 7, -31); mg.add('castle', 15, 3, 3, 0, 15.5, -31); mg.add('darkplanks', 9, 0.4, 0.4, 0, 12.8, -31);
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + 0.3; const x = Math.cos(a) * 29, z = Math.sin(a) * 29; mg.add('darkstone', 1.2, 2.4, 1.2, x, 1.2, z); fl.add('flame', 1.0, 1.0, 1.0, x, 2.9, z, null, { mo: { e: 0xffffff, ei: 2.6 }, shadow: false }); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; mg.add(k % 2 ? 'red' : 'yellow', 0.1, 4, 2, Math.cos(a) * 30.2, 3.6, Math.sin(a) * 30.2, null, { ry: -a, mo: {} }); }
    for (let k = 0; k < 90; k++) { const a = r() * 6.283, d = 130 + r() * 80, h = 20 + r() * 30; mg.add('stone', 0, 0, 0, Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d, null, { geo: new THREE.ConeGeometry(h, h, 7), shadow: false }); }
    mg.build(G); S.arenaFlames = fl.build(G);
    // spettatori (cubetti istanziati sulle gradinate)
    const sp = new THREE.InstancedMesh(box(0.6, 1.1, 0.5), new THREE.MeshStandardMaterial({ roughness: 0.8 }), 420); const hd = new THREE.InstancedMesh(box(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: 0xf2c79b, roughness: 0.6 }), 420); const o3 = new THREE.Object3D(); const cols = ['#c6382c', '#2f5fc8', '#f2c230', '#3aa34a', '#8a4fd8', '#e8702a', '#2fa6a0', '#eeeeee'];
    for (let k = 0; k < 420; k++) { const s = k % 5, a = r() * 6.283; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) + Math.PI / 2) < 0.25) { o3.position.set(0, -50, 0); } else o3.position.set(Math.cos(a) * (33 + s * 2.2), 7.3 + s * 1.2 + 0.55, Math.sin(a) * (33 + s * 2.2)); o3.rotation.y = -a - Math.PI / 2; o3.updateMatrix(); sp.setMatrixAt(k, o3.matrix); sp.setColorAt(k, new THREE.Color(cols[k % cols.length])); o3.position.y += 0.8; o3.updateMatrix(); hd.setMatrixAt(k, o3.matrix); }
    G.add(sp, hd); S.crowd = [sp, hd];
  }

  // ------------------------------------------------ IL VUOTO (ep. 3): nero, frammenti di mappe e oggetti sospesi, la porta gigante
  { const G = new THREE.Group(); G.position.set(...ABYSS); scene.add(G); S.abyss = G; const mg = new Merger(), r = seeded(81);
    for (let k = 0; k < 46; k++) { const x = (r() - 0.5) * 70, z = (r() - 0.5) * 70, y = -110 + r() * 150; if (Math.hypot(x, z) < 5) continue; const w = 2 + r() * 7, d = 2 + r() * 7;
      mg.add('grass', w, 0.8, d, x, y, z, null, { ry: r() * 3 }); mg.add('dirt', w * 0.8, 1.6, d * 0.8, x, y - 1.2, z, null, { ry: r() * 3 }); mg.add('stone', w * 0.5, 1.4, d * 0.5, x, y - 2.6, z);
      if (r() < 0.35) { mg.add('log', 0.5, 3, 0.5, x, y + 1.9, z); mg.add('leaves', 2.6, 2.2, 2.6, x, y + 4.2, z); } }
    for (let k = 0; k < 14; k++) { const x = (r() - 0.5) * 60, z = (r() - 0.5) * 60, y = -100 + r() * 130; if (Math.hypot(x, z) < 6) continue; house(mg, { x, z, y, ry: r() * 6 }, { roof: r() < 0.5 ? 'roofred' : 'roofblue' }); }
    mg.build(G);
    S.abyssBits = []; const mats = [plastic('#8a5a2a'), glowM('#5ff0ff', 1.6), plastic('#f2c230', { m: 0.4, r: 0.3 }), glowM('#ff3aa8', 1.4), plastic('#dfe6ee', { m: 0.5, r: 0.3 })];
    for (let k = 0; k < 90; k++) { const s = 0.4 + r() * 1.4; const m = mesh(k % 3 === 1 ? new THREE.BoxGeometry(s, s, s) : rbox(s * 1.4, s * 0.9, s, 0.08), mats[k % mats.length], G, (r() - 0.5) * 50, -110 + r() * 150, (r() - 0.5) * 50); if (Math.hypot(m.position.x, m.position.z) < 3) m.position.x += 6; m.userData.spin = [(r() - 0.5) * 2, (r() - 0.5) * 2]; S.abyssBits.push(m); }
    // frammenti di mappa (piani con la mappa disegnata)
    const mapT = cv(256, 256, (x, w) => { x.fillStyle = '#e8d8a8'; x.fillRect(0, 0, w, w); const rr = seeded(5); for (let k = 0; k < 40; k++) { x.fillStyle = rr() < 0.5 ? '#7ab060' : '#5a90d0'; x.beginPath(); x.arc(rr() * w, rr() * w, 10 + rr() * 30, 0, 6.283); x.fill(); } x.strokeStyle = '#a03020'; x.setLineDash([8, 6]); x.lineWidth = 4; x.beginPath(); x.moveTo(20, 200); x.bezierCurveTo(80, 80, 160, 220, 230, 40); x.stroke(); });
    for (let k = 0; k < 18; k++) { const m = mesh(new THREE.PlaneGeometry(3 + r() * 3, 3 + r() * 3), new THREE.MeshStandardMaterial({ map: mapT, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: mapT, emissiveIntensity: 0.25 }), G, (r() - 0.5) * 40, -100 + r() * 130, (r() - 0.5) * 40, { rx: r() * 3, ry: r() * 3 }); if (Math.hypot(m.position.x, m.position.z) < 4) m.position.z += 7; m.userData.spin = [(r() - 0.5), (r() - 0.5)]; S.abyssBits.push(m); }
    // la porta gigante luminosa (Nico ci cade attraverso)
    S.bigDoor = new THREE.Group(); S.bigDoor.position.set(0, -95, 0); G.add(S.bigDoor); const fr = glowM('#5ff0ff', 2.6);
    for (const [w, h, x, z] of [[2, 0.8, -9, 0], [2, 0.8, 9, 0], [20, 0.8, 0, -9], [20, 0.8, 0, 9]]) mesh(box(x ? w : 20, h, x ? 20 : w), fr, S.bigDoor, x, 0, z, { cast: false });
    mesh(new THREE.PlaneGeometry(16, 16), basic('#c8f8ff', { op: 0.35, add: true, dw: false, tm: false, side: THREE.DoubleSide }), S.bigDoor, 0, 0, 0, { rx: -Math.PI / 2, cast: false });
  }

  // ------------------------------------------------ CITTÀ SOTTERRANEA (ep. 3): pavimento luminoso, case sospese, statue, schermi rotti, muro dei nomi, porta, stanza bianca
  { const G = new THREE.Group(); G.position.set(...UNDER); scene.add(G); S.under = G; const mg = new Merger(), r = seeded(91);
    mg.add('darkstone', 300, 1, 300, 0, -0.5, 0);
    for (let k = 0; k < 40; k++) { const a = r() * 6.283, d = 70 + r() * 40, h = 30 + r() * 40; mg.add('darkstone', 0, 0, 0, Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d, null, { geo: new THREE.ConeGeometry(h * 0.5, h, 6), shadow: false }); }
    mg.add('darkstone', 120, 1, 120, 0, 40, -20);       // volta
    for (let k = 0; k < 40; k++) { mg.add('darkstone', 0, 0, 0, (r() - 0.5) * 110, 36, -20 + (r() - 0.5) * 100, null, { geo: new THREE.ConeGeometry(0.8 + r() * 1.6, 3 + r() * 6, 5), rx: Math.PI, shadow: false }); }
    for (let k = 0; k < 9; k++) { const x = -34 + (k % 3) * 34 + (r() - 0.5) * 6, z = -8 - Math.floor(k / 3) * 13 - r() * 4; if (Math.abs(x) < 9 && z > -20) continue; const y = k % 2 ? 2 + r() * 6 : 0; house(mg, { x, z, y, ry: (r() - 0.5) * 0.8 }, { roof: 'darkplanks', wall: 'mossbrick', upper: 'darkplanks' }); if (y > 0.5) mg.add('darkstone', 5, y, 4, x, y / 2, z); }
    // il muro di fondo (z = -50): a sinistra i nomi, a destra la porta
    mg.add('darkstone', 100, 30, 4, 0, 15, -52);
    // colonne con statue di personaggi (blocchi di pietra a forma di avatar)
    for (const [x, z, ry] of [[-14, -18, 0.4], [14, -20, -0.4], [-26, -34, 0.3], [26, -36, -0.2], [-6, -38, 0], [5, -10, -0.2]]) {
      mg.add('stonebrick', 3, 2, 3, x, 1, z); const b = { x, z, ry, y: 2 }; mg.add('stone', 1.4, 2.2, 0.8, 0, 2.2 + 1.1 - 2, 0, b); mg.add('stone', 1.2, 1.1, 1.2, 0, 3.3 + 0.55 + 0.1 - 2 + 0.1, 0, b); mg.add('stone', 0.5, 2.0, 0.5, 1.0, 2.2 + 1.1 - 2, 0.4, b, { rx: -0.6 }); mg.add('stone', 0.5, 2.0, 0.5, -1.0, 2.2 + 1.1 - 2, 0, b); mg.add('stone', 0.6, 2.2, 0.6, 0.35, 1.1 - 2 + 0.1, 0, b); mg.add('stone', 0.6, 2.2, 0.6, -0.35, 1.1 - 2 + 0.1, 0, b); }
    mg.build(G);
    // pavimento luminoso (dove atterra Nico)
    const tiles = new THREE.Group(); G.add(tiles); const tm1 = new THREE.MeshStandardMaterial({ color: 0x0a1a24, emissive: 0x3ad8ff, emissiveIntensity: 0.9, roughness: 0.3 }), tm2 = new THREE.MeshStandardMaterial({ color: 0x0a1a24, emissive: 0x1a5a8a, emissiveIntensity: 0.6, roughness: 0.3 });
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { if (Math.hypot(i, j) > 6.4) continue; mesh(box(1.9, 0.12, 1.9), (i + j) % 2 ? tm1 : tm2, tiles, i * 2, 0.06, 6 + j * 2, { cast: false }); }
    S.tiles = [tm1, tm2];
    // schermi danneggiati
    S.glitchTex = cv(256, 160, (x, w, h) => { x.fillStyle = '#0a0f14'; x.fillRect(0, 0, w, h); const rr = seeded(7); for (let k = 0; k < 50; k++) { x.fillStyle = ['#3af0ff', '#ff3aa8', '#ffffff', '#7a5cff', '#1a2a3a'][k % 5]; x.fillRect(rr() * w, rr() * h, 10 + rr() * 90, 2 + rr() * 8); }
      x.font = 'bold 30px monospace'; x.fillStyle = '#ff4a4a'; x.fillText('ERR_0x00', 20, 90); });
    S.glitchTex.wrapS = S.glitchTex.wrapT = THREE.RepeatWrapping;
    const gm = new THREE.MeshStandardMaterial({ map: S.glitchTex, emissive: 0xffffff, emissiveMap: S.glitchTex, emissiveIntensity: 1.3, roughness: 0.3 });
    S.screensU = [];
    for (const [x, y, z, ry, s] of [[-18, 6, -26, 0.5, 1.4], [20, 9, -28, -0.5, 1.8], [-30, 12, -40, 0.3, 2.2], [8, 14, -44, 0, 1.6], [-8, 4, -14, 0.8, 1]]) { const fr = mesh(box(4.4 * s, 2.8 * s, 0.3), plastic('#111318'), G, x, y, z, { ry }); const sc = mesh(new THREE.PlaneGeometry(4 * s, 2.4 * s), gm, fr, 0, 0, 0.16, { cast: false }); sc.rotation.z = (r() - 0.5) * 0.08; S.screensU.push(fr); }
    // il muro dei nomi (x da -42 a -4, z = -49.9)
    const names = ['xX_Shadow_Xx', 'Kira77', 'DragoBlu', 'Luce_99', 'MarcoPro', 'NoobMaster', 'Pippo2009', 'GiadaGG', 'Fenrir', 'SpadaLesta', 'TopoGamer', 'Zeta', 'Ombra_42', 'Rocco', 'Bea_Star', 'Lupo', 'Tizio', 'PixelKid', 'Mago_Ale', 'Viola', 'K4t', 'Ghost', 'Nina_08', 'Dario_X', 'Elfo', 'Sole', 'Tuono', 'Ari', 'Fede', 'Leo_77'];
    S.wallTex = cv(2048, 1024, (x, w, h) => { x.fillStyle = '#0d1418'; x.fillRect(0, 0, w, h); const rr = seeded(13); x.font = '600 26px Mont';
      for (let row = 0; row < 34; row++) for (let col = 0; col < 9; col++) { const nm = names[(rr() * names.length) | 0] + ((rr() * 99) | 0); const X = 24 + col * 225, Y = 40 + row * 29; x.fillStyle = rr() < 0.08 ? 'rgba(255,70,70,0.75)' : 'rgba(150,200,210,0.55)'; x.fillText(nm, X, Y); if (rr() < 0.3) { x.fillStyle = 'rgba(255,60,60,0.8)'; x.fillText('✕', X + 180, Y); } }
      const X = 1000, Y = 600; x.fillStyle = 'rgba(255,40,40,0.25)'; x.fillRect(X - 30, Y - 50, 470, 74); x.font = '900 52px Mont'; x.fillStyle = '#ff5a5a'; x.fillText('NICO', X, Y); x.font = '900 52px Mont'; x.fillText('●', X + 170, Y); });
    S.wallMat = new THREE.MeshStandardMaterial({ map: S.wallTex, emissive: 0xffffff, emissiveMap: S.wallTex, emissiveIntensity: 1.1, roughness: 0.6 });
    S.nameWall = mesh(new THREE.PlaneGeometry(38, 19), S.wallMat, G, -23, 10.5, -49.95, { cast: false });
    // la porta metallica (centro x = 18) con i simboli luminosi; due battenti che scorrono
    S.symTex = cv(512, 768, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const rr = seeded(21); x.strokeStyle = '#ffffff'; x.lineWidth = 7; x.lineCap = 'round';
      for (let k = 0; k < 26; k++) { const cx = 60 + rr() * (w - 120), cy = 60 + rr() * (h - 120), s = 18 + rr() * 26; x.beginPath(); const tp = k % 4; if (tp === 0) x.arc(cx, cy, s, 0, 6.283); else if (tp === 1) { x.moveTo(cx - s, cy + s); x.lineTo(cx, cy - s); x.lineTo(cx + s, cy + s); x.closePath(); } else if (tp === 2) { x.rect(cx - s, cy - s, 2 * s, 2 * s); x.moveTo(cx - s, cy); x.lineTo(cx + s, cy); } else { x.moveTo(cx - s, cy); x.lineTo(cx + s, cy); x.moveTo(cx, cy - s); x.lineTo(cx, cy + s); x.moveTo(cx - s * 0.7, cy - s * 0.7); x.lineTo(cx + s * 0.7, cy + s * 0.7); } x.stroke(); }
      x.lineWidth = 10; x.strokeRect(20, 20, w - 40, h - 40); x.beginPath(); x.arc(w / 2, h / 2, 90, 0, 6.283); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 60, 0, 6.283); x.stroke(); });
    S.doorG = new THREE.Group(); S.doorG.position.set(18, 0, -49.6); G.add(S.doorG);
    const met = plastic('#5a6270', { r: 0.35, m: 0.6 }), metD = plastic('#2e333c', { r: 0.4, m: 0.6 });
    mesh(box(16, 2, 2), metD, S.doorG, 0, 16.5, 0); mesh(box(2, 17, 2), metD, S.doorG, -7, 8.5, 0); mesh(box(2, 17, 2), metD, S.doorG, 7, 8.5, 0);
    S.symMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x5ff0ff, emissiveMap: S.symTex, emissiveIntensity: 0.25, transparent: true, alphaMap: S.symTex, depthWrite: false });
    S.leaves = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * 3, 0, 0.4); S.doorG.add(g); mesh(box(6, 15.4, 0.8), met, g, 0, 7.7, 0); for (let k = 0; k < 4; k++) mesh(box(6.02, 0.3, 0.84), metD, g, 0, 2 + k * 3.8, 0);
      const sy = mesh(new THREE.PlaneGeometry(5.6, 15), S.symMat, g, 0, 7.7, 0.42, { cast: false }); sy.material = S.symMat; sy.geometry = sy.geometry.clone(); const uv = sy.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + (sd > 0 ? 0.5 : 0)); return g; });
    // la stanza bianca dietro la porta
    S.white = new THREE.Group(); S.white.position.set(18, 0, -62); G.add(S.white); const wb = basic('#ffffff', { fog: false }), wf = basic('#eceef2', { fog: false });
    mesh(box(22, 0.2, 22), wf, S.white, 0, 0, 0, { cast: false }); mesh(box(22, 16, 0.4), wb, S.white, 0, 8, -11, { cast: false }); mesh(box(0.4, 16, 22), wb, S.white, -11, 8, 0, { cast: false }); mesh(box(0.4, 16, 22), wb, S.white, 11, 8, 0, { cast: false }); mesh(box(22, 0.4, 22), wb, S.white, 0, 16, 0, { cast: false });
    S.monTex = cv(512, 288, (x, w, h) => { x.fillStyle = '#0d1a2a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff9a3a'; x.font = '900 40px Mont'; x.fillText('PLAYER 1: NICO', 30, 70); x.fillStyle = '#5ff0ff'; x.font = '600 22px monospace'; for (let k = 0; k < 7; k++) x.fillText('> session.sync(' + (k * 37 % 91) + ') ...ok', 30, 120 + k * 24); });
    const mon = mesh(box(9, 5, 0.4), plastic('#15161c'), S.white, 0, 4.6, -8.4); mesh(new THREE.PlaneGeometry(8.6, 4.6), new THREE.MeshBasicMaterial({ map: S.monTex, toneMapped: false }), mon, 0, 0, 0.21, { cast: false });
    mesh(box(0.4, 2.2, 0.4), plastic('#15161c'), S.white, 0, 1.1, -8.4); mesh(box(5, 0.2, 2), plastic('#d8dade'), S.white, 0, 1.6, -6.2); for (const sx of [-2.3, 2.3]) mesh(box(0.2, 1.6, 1.8), plastic('#d8dade'), S.white, sx, 0.8, -6.2);
    S.chair2 = new THREE.Group(); S.chair2.position.set(0, 0, -4.4); S.white.add(S.chair2); const chm = plastic('#2a2a30');
    mesh(box(1.2, 0.2, 1.2), chm, S.chair2, 0, 0.95, 0); mesh(box(1.2, 1.5, 0.2), chm, S.chair2, 0, 1.8, 0.6); mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8), chm, S.chair2, 0, 0.45, 0);
  }

  // ------------------------------------------------ personaggi
  S.nico = avatar({ style: 'leo', outfit: 'nico', skin: '#e8b48c', hair: '#6b4426', shirt: '#f07a1e', pants: '#262a35', shoes: '#f4f4f4', split: 0.82, seed: 1 }); hoodDown(S.nico, '#e06a12');
  const ap = new THREE.Group(); ap.position.set(0, -0.04, 0.12); S.nico.handR.add(ap); S.apple = ap;
  mesh(new THREE.SphereGeometry(0.1, 14, 10), plastic('#d82a2a', { r: 0.35 }), ap, 0, 0, 0); mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 5), plastic('#5a3a1a'), ap, 0, 0.11, 0); mesh(new THREE.BoxGeometry(0.06, 0.01, 0.035), plastic('#3aa34a'), ap, 0.03, 0.12, 0);
  S.bite = mesh(new THREE.SphereGeometry(0.05, 8, 6), plastic('#fff4d8', { r: 0.8 }), ap, 0.0, 0.03, 0.085); S.bite.scale.set(1, 1, 0.4);
  S.twin = avatar({ style: 'leo', outfit: 'nico', skin: '#e8b48c', hair: '#6b4426', shirt: '#f07a1e', pants: '#262a35', shoes: '#f4f4f4', split: 0.82, seed: 7 }); hoodUp(S.twin, '#e06a12');
  S.luna = avatar({ style: 'mia', outfit: 'luna', skin: '#f0c8a0', hair: '#9a5ae8', shirt: '#6a2fb0', pants: '#4a1f80', shoes: '#2a1a3a', split: 0.85, seed: 5, scale: 0.97 }); witchHat(S.luna); S.lunaStaff = staff(S.luna.handL, '#c08aff');
  S.brutus = avatar({ style: 'vill', outfit: 'armor', skin: '#e2ae80', hair: '#3a2414', shirt: '#e0a82a', sleeve: '#c8922a', pants: '#7a5a22', shoes: '#4a3018', bw: 0.7, bd: 0.38, limb: 0.3, seed: 3, scale: 1.3 }); pauldrons(S.brutus); brutusHelm(S.brutus);
  S.bSword = sword(S.brutus.handR, { len: 1.3 }); S.bigSword = sword(S.brutus.handR, { len: 3.4, s: 1.6, glow: '#ffd84a', ei: 2.6 }); S.bigSword.visible = false;
  S.pixel = makePixel();
  S.boss1 = makeMonster({ col: '#6a2fb0', dark: '#3a1670', belly: '#a77ae0', eye: '#ffd84a', scale: 1.7 });
  S.boss2 = makeMonster({ col: '#2a1a24', dark: '#14080e', belly: '#7a1a1a', eye: '#ff4a2a', horn: '#f2c230', spikes: '#ff5a1a', scale: 2.3, hornL: 1.2, crown: true, wings: true });
  S.dragon = makeDragon({ scale: 2.2 }); S.dragon2 = makeDragon({ col: '#2f8a4a', dark: '#14502a', belly: '#d8e08a', scale: 0.62 });
  // giocatori di PLAYWORLD: guerrieri, maghi, arcieri, mercanti (+ i 10 paesani della serie precedente vestiti da giocatori)
  const PV = [['warrior', '#c62828', { helm: '#9aa1ab', sword: 1 }], ['mage', '#2f5fc8', { mhat: '#2a3f9a', staff: '#5ff0ff' }], ['archer', '#3a7a3a', { hood: '#2a5a2a', bow: 1 }], ['warrior', '#2f5fc8', { helm: '#c8ccd2', plume: '#2f5fc8', sword: 1 }],
    ['mage', '#8a2fb0', { mhat: '#5a1a7a', staff: '#ff6ad8' }], ['archer', '#7a5a2a', { hood: '#5a3a1a', bow: 1 }], ['warrior', '#2a8a6a', { helm: '#9aa1ab', sword: 1 }], ['vill', '#d04a8a', {}], ['mage', '#c86a1a', { mhat: '#8a3a0a', staff: '#ffd84a' }],
    ['warrior', '#5a5a5a', { helm: '#6a7078', plume: '#c62828', sword: 1 }], ['archer', '#2fa6a0', { hood: '#1a6a66', bow: 1 }], ['vill', '#f2c230', { apron: true }], ['mage', '#1a1a2a', { mhat: '#0a0a14', staff: '#7a5cff' }], ['warrior', '#e8702a', { helm: '#b0b6be', sword: 1 }]];
  const skins = ['#e2ae80', '#c98e66', '#f0c8a0', '#8a5a3c', '#f2c79b'], hairs = ['#2a1d14', '#c98a3a', '#7a2a2a', '#111111', '#e0c060'];
  S.players = PV.map(([out, col, x], i) => { const A = avatar(Object.assign({ style: 'vill', outfit: out, shirt: col, skin: skins[i % 5], hair: hairs[(i * 3) % 5], pants: shade(col, 0.4), shoes: '#2e2016', seed: 60 + i, split: out === 'mage' ? 0.9 : 0.8 }, x.hood ? { hood: x.hood } : {}, x.apron ? { apron: true } : {}));
    if (x.helm) helmet(A, x.helm, x.plume); if (x.mhat) mageHat(A, x.mhat); if (x.sword) A.sword = sword(A.handR); if (x.staff) A.staff2 = staff(A.handR, x.staff); if (x.bow) A.bow = bow(A.handL); scene.add(A.root); return A; });
  S.players.push(...S.vill);
  for (const A of [S.nico, S.twin, S.luna, S.brutus]) scene.add(A.root);
  for (const X of [S.pixel, S.boss1, S.boss2, S.dragon, S.dragon2]) scene.add(X.root);
  S.twin.root.visible = false;
  return S;
}
