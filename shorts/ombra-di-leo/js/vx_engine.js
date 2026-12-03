// IL PAESE DOVE I COMMENTI DIVENTANO REALTÀ — motore voxel (three.js) + sovrimpressioni 2D in stile video virale
// Il 3D (stile Minecraft: blocchi, texture pixel-art 16x16, personaggi cubettosi) è renderizzato a 720x1280 e copiato
// sulla canvas 1080x1920; sopra: sottotitoli a blocchi gialli/bianchi, commenti, telefono, cartelli.
// Tutto è funzione del tempo t (nessuno stato tra un fotogramma e l'altro): si può renderizzare a pezzi in parallelo.
import * as THREE from './vendor/three.module.js';
import { clamp, ease, lerp, lerp3, ramp, noise, seeded, rr } from './nrb_engine.js';
export { THREE, clamp, ease, lerp, lerp3, ramp, noise, seeded };
export const W = 1080, H = 1920;
const RW = 720, RH = 1280;
export let R = null, CAM = null, GL = null;
export const TL = { lines: [], dur: 90 };

export async function boot() {
  const fonts = [['Mont', 'montserrat-latin-800-normal', '800'], ['Mont', 'montserrat-latin-900-normal', '900'], ['Bebas', 'bebas-neue-latin-400-normal', '400']];
  for (const [fam, f, w] of fonts) { const ff = new FontFace(fam, `url(fonts/${f}.woff2)`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  await document.fonts.load('20px Luckiest');
  Object.assign(TL, await (await fetch('data/timeline_vx.json')).json());
  GL = document.createElement('canvas'); GL.width = RW; GL.height = RH;
  R = new THREE.WebGLRenderer({ canvas: GL, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(RW, RH, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  R.toneMapping = THREE.NeutralToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
  CAM = new THREE.PerspectiveCamera(50, RW / RH, 0.1, 900);
}
export const T = i => TL.lines[i].t0, T1 = i => TL.lines[i].t1;
export function say(t, ...idx) {
  let m = 0;
  for (const i of idx) { const l = TL.lines[i]; if (!l) continue; const k = Math.floor((t - l.a0) * 30); if (k >= 0 && k < l.env.length) m = Math.max(m, l.env[k]); }
  return m;
}
export function shot(t, list) { let i = list.length - 1; while (i > 0 && list[i][0] > t) i--; const s = list[i]; const end = list[i + 1]?.[0] ?? TL.dur; return { i, f: s[1], u: t - s[0], d: end - s[0] }; }

// ---------------------------------------------------------------- colori e texture pixel-art
export const hex = (h) => typeof h === 'number' ? '#' + h.toString(16).padStart(6, '0') : h;
export function shade(h, k) {
  const n = parseInt(hex(h).slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
export function mix(a, b, k) {
  const A = parseInt(hex(a).slice(1), 16), B = parseInt(hex(b).slice(1), 16);
  const c = [16, 8, 0].map(s => Math.round(lerp((A >> s) & 255, (B >> s) & 255, k)));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
const TEX = {};
export function pxTex(key, w, h, draw) {
  if (TEX[key]) return TEX[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.userData.canvas = c; return (TEX[key] = t);
}
export const P = (x, X, Y, col, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
export function speckle(x, w, h, base, v, seed, X0 = 0, Y0 = 0) {
  const r = seeded(seed); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x, X0 + i, Y0 + j, shade(base, 1 + (r() - 0.5) * v));
}
// texture dei blocchi (16x16)
const BLOCKS = {
  grass: (x) => { speckle(x, 16, 16, '#62b443', 0.32, 11); const r = seeded(5); for (let k = 0; k < 14; k++) P(x, r() * 16 | 0, r() * 16 | 0, '#4e9a35'); },
  dirt: (x) => speckle(x, 16, 16, '#8a5f3c', 0.35, 12),
  path: (x) => { speckle(x, 16, 16, '#b08a55', 0.28, 13); },
  cobble: (x) => {
    P(x, 0, 0, '#5a5a5e', 16, 16); const r = seeded(21);
    const st = [[0, 0, 6, 5], [6, 0, 5, 4], [11, 0, 5, 6], [0, 5, 4, 6], [4, 4, 7, 5], [11, 6, 5, 4], [0, 11, 6, 5], [6, 9, 5, 7], [11, 10, 5, 6]];
    for (const [a, b, w, h] of st) { const g = 0.85 + r() * 0.35; speckle(x, w - 1, h - 1, shade('#8d8d92', g), 0.18, a * 7 + b, a, b); P(x, a, b, shade('#a8a8ad', g), w - 1, 1); }
  },
  stonebrick: (x) => {
    P(x, 0, 0, '#5d5d61', 16, 16);
    for (let row = 0; row < 2; row++) for (let k = -1; k < 2; k++) { const X = k * 8 + (row ? 4 : 0); speckle(x, 7, 7, '#9a9a9e', 0.16, 30 + row * 3 + k, Math.max(0, X), row * 8); }
    for (let row = 0; row < 2; row++) P(x, 0, row * 8 + 7, '#56565a', 16, 1);
  },
  mossbrick: (x) => { BLOCKS.stonebrick(x); const r = seeded(44); for (let k = 0; k < 22; k++) P(x, r() * 16 | 0, r() * 16 | 0, r() > 0.5 ? '#5b7f3a' : '#47692d'); },
  castle: (x) => {
    P(x, 0, 0, '#5a5c63', 16, 16);
    for (let row = 0; row < 4; row++) for (let k = -1; k < 3; k++) { const X = k * 8 + (row % 2 ? 4 : 0); speckle(x, 7, 3, '#8e9099', 0.2, 50 + row * 5 + k, Math.max(0, X), row * 4); }
  },
  bricks: (x) => {
    P(x, 0, 0, '#9b8e86', 16, 16);
    for (let row = 0; row < 4; row++) for (let k = -1; k < 3; k++) { const X = k * 8 + (row % 2 ? 4 : 0); speckle(x, 7, 3, '#a4513c', 0.22, 70 + row * 5 + k, Math.max(0, X), row * 4); }
  },
  planks: (x) => {
    for (let row = 0; row < 4; row++) { speckle(x, 16, 4, '#b4874f', 0.14, 80 + row, 0, row * 4); P(x, 0, row * 4 + 3, '#7d5a32', 16, 1); P(x, (row * 7 + 3) % 16, row * 4, '#7d5a32', 1, 3); }
  },
  darkplanks: (x) => {
    for (let row = 0; row < 4; row++) { speckle(x, 16, 4, '#5e4128', 0.16, 90 + row, 0, row * 4); P(x, 0, row * 4 + 3, '#3c2a19', 16, 1); P(x, (row * 5 + 9) % 16, row * 4, '#3c2a19', 1, 3); }
  },
  log: (x) => { speckle(x, 16, 16, '#6b4a2b', 0.22, 101); for (let i = 0; i < 16; i += 3) P(x, i, 0, '#4f351e', 1, 16); },
  leaves: (x) => { speckle(x, 16, 16, '#3f8f2c', 0.45, 111); const r = seeded(7); for (let k = 0; k < 18; k++) P(x, r() * 16 | 0, r() * 16 | 0, '#2b6a1d'); },
  roofred: (x) => { for (let row = 0; row < 4; row++) { speckle(x, 16, 4, '#b5432f', 0.16, 120 + row, 0, row * 4); P(x, 0, row * 4 + 3, '#7a2618', 16, 1); } },
  roofblue: (x) => { for (let row = 0; row < 4; row++) { speckle(x, 16, 4, '#3a57b0', 0.16, 130 + row, 0, row * 4); P(x, 0, row * 4 + 3, '#24357a', 16, 1); } },
  stone: (x) => speckle(x, 16, 16, '#7f8086', 0.22, 141),
  darkstone: (x) => speckle(x, 16, 16, '#5d5f68', 0.25, 142),
  snow: (x) => speckle(x, 16, 16, '#f2f6fb', 0.06, 143),
  sand: (x) => speckle(x, 16, 16, '#e8d9a8', 0.12, 144),
  quartz: (x) => { speckle(x, 16, 16, '#efeae2', 0.06, 145); P(x, 0, 15, '#cfc8bc', 16, 1); P(x, 15, 0, '#cfc8bc', 1, 16); },
  water: (x) => { speckle(x, 16, 16, '#2f8ee6', 0.22, 146); const r = seeded(9); for (let k = 0; k < 10; k++) P(x, r() * 16 | 0, r() * 16 | 0, '#8fd0ff', 2, 1); },
  window: (x) => { P(x, 0, 0, '#5e4128', 16, 16); P(x, 2, 2, '#ffd27a', 12, 12); P(x, 2, 2, '#fff1b8', 5, 5); P(x, 7, 2, '#5e4128', 2, 12); P(x, 2, 7, '#5e4128', 12, 2); },
  door: (x) => { BLOCKS.darkplanks(x); P(x, 3, 3, '#3c2a19', 4, 4); P(x, 9, 3, '#3c2a19', 4, 4); P(x, 12, 9, '#d6b25a', 2, 2); },
  hay: (x) => { speckle(x, 16, 16, '#d9b443', 0.25, 147); P(x, 0, 5, '#8a6a1f', 16, 1); P(x, 0, 11, '#8a6a1f', 16, 1); },
  wool: (x) => speckle(x, 16, 16, '#f4f2ec', 0.1, 148),
  red: (x) => speckle(x, 16, 16, '#c6382c', 0.16, 149),
  blue: (x) => speckle(x, 16, 16, '#2f5fc8', 0.16, 150),
  yellow: (x) => speckle(x, 16, 16, '#f2c230', 0.16, 151),
  flowerbed: (x) => { BLOCKS.grass(x); const r = seeded(31); for (let k = 0; k < 9; k++) P(x, r() * 15 | 0, r() * 15 | 0, ['#ff5a6e', '#ffe14a', '#ffffff', '#b06cff'][k % 4], 2, 2); },
  torch: (x) => { P(x, 0, 0, '#6b4a2b', 16, 16); },
  flame: (x) => { P(x, 0, 0, '#ffb43a', 16, 16); P(x, 4, 4, '#fff2a0', 8, 8); },
  gold: (x) => speckle(x, 16, 16, '#f5c84a', 0.16, 152),
};
const MATS = {};
export function M(key, o = {}) {
  const k = key + JSON.stringify(o); if (MATS[k]) return MATS[k];
  const map = pxTex(key, 16, 16, BLOCKS[key]);
  return (MATS[k] = new THREE.MeshStandardMaterial({ map, roughness: o.r ?? 0.95, metalness: 0, emissive: o.e ?? 0x000000, emissiveMap: o.e ? map : null, emissiveIntensity: o.ei ?? 1,
    transparent: o.op != null, opacity: o.op ?? 1, color: o.color ?? 0xffffff }));
}
// geometria di un blocco w x h x d con UV "una texture per metro" (i blocchi restano quadrati qualunque sia la misura)
const VG = new Map();
export function vgeo(w, h, d, s = 1) {
  const key = `${w},${h},${d},${s}`; if (VG.has(key)) return VG.get(key);
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / s, uv.getY(i) * dims[f][1] / s); }
  VG.set(key, g); return g;
}
export function vbox(w, h, d, m, x = 0, y = 0, z = 0, parent = null, o = {}) {
  const mesh = new THREE.Mesh(o.plain ? new THREE.BoxGeometry(w, h, d) : vgeo(w, h, d, o.s ?? 1), m); mesh.position.set(x, y, z);
  mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.recv ?? true; if (o.ry) mesh.rotation.y = o.ry; if (parent) parent.add(mesh); return mesh;
}
// unisce molti blocchi statici (stesso materiale) in una sola mesh: pochissime chiamate di disegno
export class Merger {
  constructor() { this.m = new Map(); this.M4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); }
  add(key, w, h, d, x, y, z, b = null, o = {}) {
    let X = x, Z = z, ry = o.ry || 0;
    if (b) { const c = Math.cos(b.ry || 0), s = Math.sin(b.ry || 0); X = b.x + x * c + z * s; Z = b.z - x * s + z * c; ry += b.ry || 0; }
    const g = vgeo(w, h, d, o.s ?? 1).clone(); this.e.set(0, ry, 0); this.q.setFromEuler(this.e);
    this.M4.compose(new THREE.Vector3(X, y + (b?.y || 0), Z), this.q, new THREE.Vector3(1, 1, 1)); g.applyMatrix4(this.M4);
    const k = key + JSON.stringify(o.mo || {}); if (!this.m.has(k)) this.m.set(k, { key, mo: o.mo || {}, list: [], shadow: o.shadow ?? true }); this.m.get(k).list.push(g);
  }
  build(parent) {
    const out = [];
    for (const { key, mo, list, shadow } of this.m.values()) {
      let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni); let ov = 0, oi = 0;
      for (const g of list) {
        pos.set(g.attributes.position.array, ov * 3); nor.set(g.attributes.normal.array, ov * 3); uv.set(g.attributes.uv.array, ov * 2);
        const I = g.index.array; for (let k = 0; k < I.length; k++) idx[oi + k] = I[k] + ov; ov += g.attributes.position.count; oi += I.length;
      }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); G.setIndex(new THREE.BufferAttribute(idx, 1)); G.computeBoundingSphere();
      const mesh = new THREE.Mesh(G, M(key, mo)); mesh.castShadow = shadow; mesh.receiveShadow = true; parent.add(mesh); out.push(mesh);
    }
    return out;
  }
}

// ---------------------------------------------------------------- personaggi cubettosi
// stile: 'leo' | 'nonno' | 'sindaco' | 'vill' | 'giant' — faccia 16x16 ridisegnata solo quando cambia espressione/bocca
function texCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
function canvasToTex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; }
function partMat(c, o = {}) { return new THREE.MeshStandardMaterial({ map: canvasToTex(c), roughness: 0.9, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1 }); }

export function drawFace(A, st) {
  const F = A.o, m = st.mouth || 0, lv = m < 0.15 ? 0 : m < 0.45 ? 1 : m < 0.75 ? 2 : 3;
  const ex = st.expr || 'neutral', bl = st.blink ? 1 : 0, lx = st.look ? Math.round(clamp(st.look, -1, 1)) : 0;
  const key = `${ex}|${lv}|${bl}|${lx}|${(st.pale || 0).toFixed(1)}|${(st.glow || 0).toFixed(2)}`;
  if (A.faceKey === key) return; A.faceKey = key;
  const x = A.faceX, g = A.glowX; const skin = st.pale ? mix(F.skin, '#d8ead2', st.pale * 0.75) : F.skin;
  speckle(x, 16, 16, skin, F.style === 'giant' ? 0.28 : 0.06, 401);
  if (g) P(g, 0, 0, '#000', 16, 16);
  const dk = F.style === 'giant' ? '#1a1012' : '#4a1c1c', brow = F.brow || F.hair, eye = F.eye || '#3b5fd6';
  const s = F.style;
  // capelli / dettagli della fronte
  if (s === 'leo' || s === 'vill') {
    P(x, 0, 0, F.hair, 16, 4); const fr = s === 'leo' ? [[0, 4, 3, 1], [4, 4, 5, 1], [11, 4, 5, 1], [0, 5, 1, 3], [15, 5, 1, 3], [13, 5, 2, 1], [5, 5, 2, 1]] : [[0, 4, 16, 1], [0, 5, 2, 2], [14, 5, 2, 2]];
    for (const r of fr) P(x, ...r.slice(0, 2), F.hair, r[2], r[3]); speckle(x, 16, 2, F.hair, 0.25, 402);
  } else if (s === 'nonno') {
    P(x, 0, 0, '#e9e9e9', 16, 1); P(x, 0, 1, '#e9e9e9', 2, 7); P(x, 14, 1, '#e9e9e9', 2, 7); P(x, 2, 1, shade(skin, 0.94), 12, 1);
  } else if (s === 'sindaco') {
    P(x, 0, 0, F.hair, 16, 3); P(x, 0, 3, F.hair, 2, 4); P(x, 14, 3, F.hair, 2, 4);
  } else if (s === 'giant') {
    const r = seeded(9); for (let k = 0; k < 16; k++) P(x, r() * 16 | 0, r() * 5 | 0, r() > 0.5 ? '#4f7a33' : '#3d5f27'); P(x, 4, 13, '#2d2f36', 1, 3); P(x, 12, 1, '#2d2f36', 1, 4);
  }
  // occhi e sopracciglia
  const browRow = (ex === 'shock' || ex === 'pale' || ex === 'worry') ? 5 : 6;
  const eyes = (wh, pup) => { P(x, 3, 7, wh, 3, 2); P(x, 10, 7, wh, 3, 2); P(x, 4 + lx + (lx < 0 ? 0 : 0), 7, pup, 1, 2); P(x, 11 + lx, 7, pup, 1, 2); };
  if (s === 'giant') {
    const gold = (st.glow || 0) > 0.5;
    if (ex === 'angry') { P(x, 2, 6, '#2c3038', 12, 1); P(x, 3, 7, '#ff4a1c', 3, 1); P(x, 10, 7, '#ff4a1c', 3, 1); P(x, 5, 6, '#2c3038', 1, 2); P(x, 10, 6, '#2c3038', 1, 2);
      if (g) { P(g, 3, 7, '#ff4a1c', 3, 1); P(g, 10, 7, '#ff4a1c', 3, 1); } }
    else { const c = gold ? '#ffd84a' : '#ffffff'; P(x, 2, 5, '#2c3038', 4, 1); P(x, 10, 5, '#2c3038', 4, 1); P(x, 3, 7, c, 3, 2); P(x, 10, 7, c, 3, 2); P(x, 4, 7, '#2a1a08', 1, 2); P(x, 11, 7, '#2a1a08', 1, 2);
      if (g) { P(g, 3, 7, c, 3, 2); P(g, 10, 7, c, 3, 2); } }
  } else if (bl && !['laugh', 'happy'].includes(ex)) { P(x, 3, 8, dk, 3, 1); P(x, 10, 8, dk, 3, 1); P(x, 3, browRow, brow, 3, 1); P(x, 10, browRow, brow, 3, 1); }
  else if (ex === 'laugh' || ex === 'happy') {
    for (const X of [3, 10]) { P(x, X, 8, dk); P(x, X + 1, 7, dk); P(x, X + 2, 8, dk); }
    P(x, 3, 5, brow, 3, 1); P(x, 10, 5, brow, 3, 1); P(x, 2, 10, '#ff8f8f', 2, 1); P(x, 12, 10, '#ff8f8f', 2, 1);
  } else if (ex === 'shock' || ex === 'pale') {
    P(x, 3, 6, '#ffffff', 3, 3); P(x, 10, 6, '#ffffff', 3, 3); P(x, 4, 7, ex === 'pale' ? '#222' : eye, 1, 1); P(x, 11, 7, ex === 'pale' ? '#222' : eye, 1, 1);
    P(x, 3, 4, brow, 3, 1); P(x, 10, 4, brow, 3, 1);
  } else if (ex === 'angry') {
    eyes('#ffffff', eye); P(x, 3, 7, skin, 1, 1); P(x, 12, 7, skin, 1, 1);
    P(x, 3, 5, brow, 1, 1); P(x, 4, 6, brow, 2, 1); P(x, 12, 5, brow, 1, 1); P(x, 10, 6, brow, 2, 1); if (s === 'nonno') { P(x, 2, 5, brow, 2, 1); P(x, 12, 5, brow, 2, 1); }
  } else if (ex === 'worry') {
    eyes('#ffffff', eye); P(x, 3, 6, brow, 1, 1); P(x, 4, 5, brow, 2, 1); P(x, 12, 6, brow, 1, 1); P(x, 10, 5, brow, 2, 1);
  } else {
    eyes('#ffffff', eye); P(x, 3, browRow, brow, 3, 1); P(x, 10, browRow, brow, 3, 1); if (s === 'nonno') { P(x, 2, browRow - 1, brow, 4, 1); P(x, 10, browRow - 1, brow, 4, 1); }
    if (ex === 'smile' || ex === 'grin') { P(x, 2, 10, '#ff9d8f', 2, 1); P(x, 12, 10, '#ff9d8f', 2, 1); }
  }
  // naso
  if (s !== 'giant') P(x, 7, 9, shade(skin, 0.86), 2, 2); else P(x, 7, 8, '#3a3e47', 2, 3);
  // barba / baffi
  if (s === 'nonno') { P(x, 1, 11, '#e6e6e6', 14, 5); P(x, 0, 9, '#e6e6e6', 2, 7); P(x, 14, 9, '#e6e6e6', 2, 7); speckle(x, 12, 4, '#ececec', 0.08, 403, 2, 12); P(x, 4, 10, '#f7f7f7', 8, 1); }
  // bocca
  const my = s === 'nonno' ? 12 : 12;
  if (s === 'giant') {
    if (ex === 'angry') { P(x, 4, 11, dk, 8, 3); for (let i = 4; i < 12; i += 2) { P(x, i, 11, '#e8e2d0'); P(x, i + 1, 13, '#e8e2d0'); } }
    else { P(x, 3, 10, dk); P(x, 12, 10, dk); P(x, 4, 11, dk, 8, 2); P(x, 4, 11, '#f2efe6', 8, 1); P(x, 6, 12, '#d04848', 4, 1); }
  } else if (ex === 'laugh' || (ex === 'shock' && lv === 0) || lv > 0 || ex === 'pale') {
    let w = [4, 4, 4, 6][lv], h = [1, 1, 2, 3][lv], X = 8 - w / 2;
    if (ex === 'laugh') { w = 6; h = 3; X = 5; } else if (ex === 'shock' || ex === 'pale') { w = lv >= 2 ? 3 : 2; h = lv >= 2 ? 3 : 2; X = lv >= 2 ? 6.5 | 0 : 7; if (ex === 'pale' && lv === 0) { w = 2; h = 1; } }
    P(x, X, my - (h > 2 ? 1 : 0), dk, w, h);
    if (h >= 3 && ex !== 'shock') { P(x, X, my - 1, '#ffffff', w, 1); P(x, X + 1, my + 1, '#d65a5a', w - 2, 1); }
    if (ex === 'laugh' || ex === 'smile' || ex === 'grin' || ex === 'happy') { P(x, X - 1, my - 1 - (h > 2 ? 1 : 0), dk); P(x, X + w, my - 1 - (h > 2 ? 1 : 0), dk); }
  } else if (ex === 'smile' || ex === 'happy' || ex === 'grin') { P(x, 5, my - 1, dk); P(x, 6, my, dk, 4, 1); P(x, 10, my - 1, dk); if (ex === 'grin') P(x, 6, my - 1, '#ffffff', 4, 1); }
  else if (ex === 'angry' || ex === 'worry' || ex === 'sad') { P(x, 5, my + 1, dk); P(x, 6, my, dk, 4, 1); P(x, 10, my + 1, dk); }
  else P(x, 6, my, dk, 4, 1);
  if (s === 'sindaco') { P(x, 3, 11, '#1c140e', 10, 1); P(x, 2, 10, '#1c140e', 2, 1); P(x, 12, 10, '#1c140e', 2, 1); P(x, 1, 9, '#1c140e'); P(x, 14, 9, '#1c140e'); P(x, 5, 10, '#1c140e', 6, 1); }
  A.faceTex.needsUpdate = true; if (A.glowTex) A.glowTex.needsUpdate = true;
}

// abiti: funzioni che disegnano il busto (16x24 davanti) e le maniche
const OUTFIT = {
  leo: (x, o) => { speckle(x, 16, 24, o.shirt, 0.08, 501); P(x, 5, 0, o.skin, 6, 2); P(x, 6, 2, o.skin, 4, 1); P(x, 4, 0, shade(o.shirt, 0.75), 1, 3); P(x, 11, 0, shade(o.shirt, 0.75), 1, 3); P(x, 0, 21, shade(o.shirt, 0.8), 16, 3); P(x, 3, 8, '#f2e7c9', 3, 3); P(x, 4, 9, shade(o.shirt, 0.7)); },
  nonno: (x, o) => { speckle(x, 16, 24, o.shirt, 0.1, 502); P(x, 0, 0, '#e6e6e6', 16, 6); P(x, 3, 6, '#e6e6e6', 10, 2); P(x, 6, 8, '#e6e6e6', 4, 2); P(x, 0, 16, '#3a2716', 16, 2); P(x, 7, 16, '#d6b25a', 2, 2); P(x, 7, 9, shade(o.shirt, 0.7), 1, 7); },
  sindaco: (x, o) => { speckle(x, 16, 24, o.shirt, 0.08, 503); P(x, 5, 0, '#f4f4f4', 6, 9); P(x, 7, 1, '#c8262c', 2, 8); P(x, 4, 0, shade(o.shirt, 0.7), 1, 10); P(x, 11, 0, shade(o.shirt, 0.7), 1, 10);
    for (const y of [11, 15, 19]) { P(x, 6, y, '#f2c230'); P(x, 9, y, '#f2c230'); } P(x, 1, 12, '#f2c230', 3, 1); P(x, 0, 0, '#c9a227', 2, 2); P(x, 14, 0, '#c9a227', 2, 2); },
  vill: (x, o) => { speckle(x, 16, 24, o.shirt, 0.12, 504 + (o.seed || 0)); P(x, 5, 0, o.skin, 6, 2); P(x, 0, 14, o.belt || '#4a3020', 16, 2); P(x, 7, 14, '#c9a227', 2, 2); if (o.apron) P(x, 3, 10, '#efe7d6', 10, 14); },
  giant: (x, o) => { speckle(x, 16, 24, o.shirt, 0.3, 505); const r = seeded(17); for (let k = 0; k < 40; k++) P(x, r() * 16 | 0, r() * 24 | 0, r() > 0.4 ? '#4f7a33' : '#2d2f36'); P(x, 5, 8, '#7a3df0', 6, 6); P(x, 6, 9, '#c8a2ff', 4, 4); },
};
export function avatar(o) {
  o = Object.assign({ skin: '#e2ae80', hair: '#5a3a22', shirt: '#3aa34a', pants: '#2b2f3a', shoes: '#3a2a1e', sleeve: null, style: 'leo', scale: 1,
    bw: 0.5, bd: 0.25, body: 0.75, leg: 0.75, arm: 0.75, limb: 0.25, head: 0.5 }, o);
  const A = { o, root: new THREE.Group() }; const S = o.scale; A.root.scale.setScalar(S);
  const sleeve = o.sleeve || o.shirt;
  // testa
  const [fc, fx] = texCanvas(16, 16); A.faceX = fx; A.faceTex = canvasToTex(fc);
  let glowTex = null; if (o.glow) { const [gc, gx] = texCanvas(16, 16); A.glowX = gx; glowTex = A.glowTex = canvasToTex(gc); }
  const side = texCanvas(16, 16), top = texCanvas(16, 16), back = texCanvas(16, 16), bot = texCanvas(16, 16);
  const hairC = o.style === 'nonno' ? '#e9e9e9' : o.style === 'giant' ? o.skin : o.hair;
  speckle(top[1], 16, 16, o.style === 'nonno' ? o.skin : hairC, 0.15, 601); if (o.style === 'nonno') { P(top[1], 0, 0, '#e9e9e9', 16, 3); P(top[1], 0, 13, '#e9e9e9', 16, 3); }
  speckle(side[1], 16, 16, o.skin, 0.06, 602); P(side[1], 0, 0, hairC, 16, o.style === 'nonno' ? 2 : 6); if (o.style !== 'giant') { P(side[1], 0, 0, hairC, 6, 9); P(side[1], 7, 8, shade(o.skin, 0.85), 2, 3); }
  if (o.style === 'nonno') { P(side[1], 0, 2, '#e9e9e9', 7, 6); P(side[1], 10, 10, '#e6e6e6', 6, 6); }
  speckle(back[1], 16, 16, hairC, 0.15, 603); if (o.style === 'leo' || o.style === 'vill' || o.style === 'sindaco') P(back[1], 0, 12, o.skin, 16, 4);
  if (o.style === 'nonno') { speckle(back[1], 16, 16, '#e9e9e9', 0.08, 604); }
  speckle(bot[1], 16, 16, o.skin, 0.06, 605);
  if (o.style === 'giant') { for (const c of [side, top, back]) { speckle(c[1], 16, 16, o.skin, 0.28, 606); const r = seeded(3); for (let k = 0; k < 18; k++) P(c[1], r() * 16 | 0, r() * 16 | 0, r() > 0.5 ? '#4f7a33' : '#3d5f27'); } }
  const faceMat = new THREE.MeshStandardMaterial({ map: A.faceTex, roughness: 0.9, emissive: glowTex ? 0xffffff : 0, emissiveMap: glowTex, emissiveIntensity: glowTex ? 2.2 : 1 });
  const hm = [partMat(side[0]), partMat(side[0]), partMat(top[0]), partMat(bot[0]), faceMat, partMat(back[0])];
  // busto
  const bf = texCanvas(16, 24), bs = texCanvas(8, 24); OUTFIT[o.outfit || o.style](bf[1], o); speckle(bs[1], 8, 24, o.shirt, 0.1, 607);
  const btop = texCanvas(16, 8); speckle(btop[1], 16, 8, o.shirt, 0.1, 608);
  const bback = texCanvas(16, 24); speckle(bback[1], 16, 24, o.shirt, 0.1, 609); if (o.style === 'nonno') P(bback[1], 0, 16, '#3a2716', 16, 2);
  const bm = [partMat(bs[0]), partMat(bs[0]), partMat(btop[0]), partMat(btop[0]), partMat(bf[0]), partMat(bback[0])];
  // braccia: manica + mano
  const ac = texCanvas(8, 24); speckle(ac[1], 8, 24, sleeve, 0.1, 610); P(ac[1], 0, o.style === 'giant' ? 18 : 17, o.skin, 8, 7); if (o.style === 'giant') { const r = seeded(4); for (let k = 0; k < 14; k++) P(ac[1], r() * 8 | 0, r() * 24 | 0, '#4f7a33'); }
  const am = partMat(ac[0]); const ahand = texCanvas(8, 8); speckle(ahand[1], 8, 8, o.skin, 0.08, 611); const amb = partMat(ahand[0]); const ash = texCanvas(8, 8); speckle(ash[1], 8, 8, sleeve, 0.1, 612);
  const amArr = [am, am, partMat(ash[0]), amb, am, am];
  // gambe: pantaloni + scarpe
  const lc = texCanvas(8, 24); speckle(lc[1], 8, 24, o.pants, 0.1, 613); P(lc[1], 0, 19, o.shoes, 8, 5); const lm = partMat(lc[0]);
  const lb = texCanvas(8, 8); speckle(lb[1], 8, 8, o.shoes, 0.1, 614); const lt = texCanvas(8, 8); speckle(lt[1], 8, 8, o.pants, 0.1, 615);
  const lmArr = [lm, lm, partMat(lt[0]), partMat(lb[0]), lm, lm];
  const mk = (w, h, d, mats, parent, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.y = y; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  A.hips = new THREE.Group(); A.hips.position.y = o.leg; A.root.add(A.hips);
  for (const sd of [1, -1]) {
    const lg = new THREE.Group(); lg.position.x = sd * o.bw / 4; A.hips.add(lg); mk(o.limb, o.leg, o.limb, lmArr, lg, -o.leg / 2); A[sd === 1 ? 'legL' : 'legR'] = lg;
  }
  A.torso = new THREE.Group(); A.hips.add(A.torso); A.bodyMesh = mk(o.bw, o.body, o.bd, bm, A.torso, o.body / 2);
  for (const sd of [1, -1]) {
    const ar = new THREE.Group(); ar.position.set(sd * (o.bw / 2 + o.limb / 2), o.body - o.limb / 2, 0); A.torso.add(ar);
    mk(o.limb, o.arm, o.limb, amArr, ar, -(o.arm / 2 - o.limb / 2)); const hand = new THREE.Group(); hand.position.y = -(o.arm - o.limb / 2); ar.add(hand);
    A[sd === 1 ? 'armL' : 'armR'] = ar; A[sd === 1 ? 'handL' : 'handR'] = hand;
  }
  A.neck = new THREE.Group(); A.neck.position.y = o.body; A.torso.add(A.neck); A.headMesh = mk(o.head, o.head, o.head, hm, A.neck, o.head / 2);
  if (o.style === 'sindaco') {     // cappello elegante: cilindro blu notte con fascia dorata
    const hc = texCanvas(16, 16); speckle(hc[1], 16, 16, '#1d2547', 0.12, 616); P(hc[1], 0, 11, '#f2c230', 16, 3);
    const hmat = partMat(hc[0]); const ht = texCanvas(8, 8); speckle(ht[1], 8, 8, '#1d2547', 0.12, 617);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.66), partMat(ht[0])); brim.position.y = o.head + 0.02; A.neck.add(brim); brim.castShadow = true;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.44), [hmat, hmat, partMat(ht[0]), hmat, hmat, hmat]); crown.position.y = o.head + 0.25; A.neck.add(crown); crown.castShadow = true;
  }
  if (o.hood) { const hc = texCanvas(8, 8); speckle(hc[1], 8, 8, o.hood, 0.12, 618); const hm2 = partMat(hc[0]); const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.56), hm2); h2.position.y = o.head + 0.04; A.neck.add(h2); }
  if (o.strawhat) { const hc = texCanvas(8, 8); speckle(hc[1], 8, 8, '#e0c060', 0.18, 619); const hm2 = partMat(hc[0]); const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.8), hm2); b1.position.y = o.head; A.neck.add(b1); const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.46), hm2); b2.position.y = o.head + 0.09; A.neck.add(b2); }
  if (o.staff) {                 // bastone di legno del nonno (nella mano sinistra)
    const st = new THREE.Mesh(vgeo(0.09, 1.55, 0.09, 0.25), M('log')); st.position.set(0, -0.15, 0.05); A.handL.add(st); st.castShadow = true; A.staff = st;
  }
  if (o.phone) {                 // telefono nella mano destra, schermo acceso
    const ph = new THREE.Group(); ph.position.set(0, -0.06, 0.12); A.handR.add(ph);
    const pm = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.4 }), sm = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x9fd4ff, emissiveIntensity: 1.6 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.3, 0.035), [pm, pm, pm, pm, sm, sm]); body.rotation.x = -0.25; ph.add(body); A.phone = ph; A.phoneScreen = sm;
  }
  A.root.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  drawFace(A, { expr: 'neutral' });
  return A;
}
// posa: p = {x,y,z,ry, walk (fase), run, amp, jump, lean, roll, aL,aR [x,y,z], lL,lR, head [pitch,yaw,roll], expr, mouth, look, pale, sit, kneel, squash}
export function pose(A, p) {
  const o = A.o, r = A.root; r.visible = p.visible ?? true; if (!r.visible) return;
  let aL = 0, aR = 0, lL = 0, lR = 0, bob = 0, lean = p.lean ?? 0;
  if (p.walk != null) {
    const a = (p.amp ?? 0.6) * (1 + (p.run ?? 0) * 0.7), s = Math.sin(p.walk);
    lL = s * a; lR = -s * a; aL = -s * a * 0.9; aR = s * a * 0.9; bob = Math.abs(Math.cos(p.walk)) * 0.08 * (1 + (p.run ?? 0)); lean += (p.run ?? 0) * 0.22;
  }
  const t = p.t ?? 0, breathe = Math.sin(t * 2.4 + (o.seed || 0)) * 0.012;
  r.position.set(p.x ?? 0, (p.y ?? 0) + (p.jump ?? 0) + bob * o.scale, p.z ?? 0); r.rotation.set(0, p.ry ?? 0, p.roll ?? 0);
  const sq = p.squash ?? 0; r.scale.set(o.scale * (1 + sq * 0.5), o.scale * (1 - sq), o.scale * (1 + sq * 0.5));
  A.hips.position.y = o.leg - (p.sitDrop ?? 0) - (p.kneel ? o.leg * 0.5 * p.kneel : 0) - (p.crouch ?? 0);
  A.torso.rotation.set(lean + breathe, p.twist ?? 0, 0);
  const hd = p.head || [0, 0, 0]; A.neck.rotation.set(hd[0] || 0, hd[1] || 0, hd[2] || 0);
  const L = p.aL || [0, 0, 0], Rr = p.aR || [0, 0, 0];
  A.armL.rotation.set(aL + (L[0] || 0), L[1] || 0, (L[2] || 0) + 0.03);
  A.armR.rotation.set(aR + (Rr[0] || 0), Rr[1] || 0, -(Rr[2] || 0) - 0.03);
  const kn = p.kneel || 0;
  A.legL.rotation.set(lL + (p.lL || 0) - (p.sit ? 1.5 : 0) - kn * 1.5, 0, 0.0);
  A.legR.rotation.set(lR + (p.lR || 0) - (p.sit ? 1.5 : 0) + kn * 0.0, 0, 0.0);
  const per = 3.3 + (o.seed || 0) * 0.41, ph = (t + (o.seed || 0) * 1.7) % per;
  drawFace(A, { expr: p.expr || 'neutral', mouth: p.mouth || 0, look: p.look || 0, blink: ph < 0.12, pale: p.pale || 0, glow: p.glow || 0 });
}
export const faceTo = (q, p) => Math.atan2(p[0] - q[0], p[1] - q[1]);

// ---------------------------------------------------------------- figure istanziate (pecore, cavalieri, sciame di draghi)
export function instRig(parts, n, parent) {
  const meshes = parts.map(p => {
    const g = new THREE.BoxGeometry(...p.geo); g.translate(...(p.off || [0, 0, 0]));
    const m = new THREE.InstancedMesh(g, p.mat, n * (p.mult || 1)); m.castShadow = p.cast ?? true; m.receiveShadow = true; m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); parent.add(m); return m;
  });
  const root = new THREE.Object3D(), q = new THREE.Object3D(), MM = new THREE.Matrix4();
  return {
    n, meshes,
    set(i, pos, ry, rots = {}, scale = 1, extra = {}) {
      root.position.set(pos[0], pos[1], pos[2]); root.rotation.set(extra.pitch || 0, ry, extra.roll || 0, 'YXZ'); root.scale.setScalar(scale); root.updateMatrix();
      parts.forEach((p, k) => {
        const reps = p.mult || 1;
        for (let j = 0; j < reps; j++) {
          const pv = p.pivots ? p.pivots[j] : p.pivot; q.position.set(pv[0], pv[1], pv[2]);
          const rr2 = (rots[p.name + (reps > 1 ? j : '')] || rots[p.name] || [0, 0, 0]); q.rotation.set(rr2[0], rr2[1], rr2[2]); q.updateMatrix();
          MM.multiplyMatrices(root.matrix, q.matrix); meshes[k].setMatrixAt(i * reps + j, MM);
        }
      });
    },
    hide(i) { this.set(i, [0, -500, 0], 0, {}, 0.0001); },
    done() { meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; }); },
  };
}

// ---------------------------------------------------------------- particelle magiche (stateless: ogni "scoppio" è una funzione del tempo)
let PART = null, RINGS = [], GLOWS = [], GLOWTEX = null;
export const BURSTS = [];
export function burst(t0, pos, o = {}) { BURSTS.push(Object.assign({ t0, pos, n: 40, col: ['#7dff6a', '#d6ffc9', '#3bdc4a'], spd: 6, up: 2, grav: 6, life: 1.1, size: 0.18, seed: BURSTS.length * 97 + 13, ring: true, glow: 1, gs: 6 }, o)); }
function glowTex() {
  if (GLOWTEX) return GLOWTEX; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); GLOWTEX = new THREE.CanvasTexture(c); return GLOWTEX;
}
export function initFX(scene) {
  PART = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 2400);
  PART.frustumCulled = false; PART.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(PART);
  for (let k = 0; k < 2400; k++) PART.setColorAt(k, new THREE.Color(1, 1, 1));
  for (let k = 0; k < 8; k++) {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    r.rotation.x = -Math.PI / 2; r.visible = false; scene.add(r); RINGS.push(r);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    s.visible = false; scene.add(s); GLOWS.push(s);
  }
}
export function moveFX(scene) { for (const o of [PART, ...RINGS, ...GLOWS]) if (o.parent !== scene) scene.add(o); }
const _q = new THREE.Object3D(), _c = new THREE.Color();
export function updateFX(t) {
  let k = 0, ri = 0;
  RINGS.forEach(r => { r.visible = false; }); GLOWS.forEach(g => { g.visible = false; });
  for (const b of BURSTS) {
    const dt = t - b.t0; if (dt < 0 || dt > b.life * 1.3) continue;
    const rnd = seeded(b.seed);
    for (let i = 0; i < b.n && k < 2400; i++) {
      const u = rnd(), v = rnd(), w = rnd(), lf = b.life * (0.55 + 0.45 * rnd()), sp = b.spd * (0.4 + 0.6 * rnd()), ci = rnd(), rot = rnd();
      if (dt > lf) continue;
      let dx, dy, dz;
      if (b.shape === 'up') { const a = u * 6.283, rr2 = Math.sqrt(v) * (b.rad ?? 1.5); dx = Math.cos(a) * rr2; dz = Math.sin(a) * rr2; dy = 0; }
      else { const th = u * 6.283, ph = Math.acos(2 * v - 1); dx = Math.sin(ph) * Math.cos(th); dy = Math.abs(Math.cos(ph)) * 0.8 + 0.2; dz = Math.sin(ph) * Math.sin(th); }
      const e = dt * (1 - 0.4 * dt / lf);
      let X, Y, Z;
      if (b.shape === 'up') { X = b.pos[0] + dx * (1 + dt * 0.3); Z = b.pos[2] + dz * (1 + dt * 0.3); Y = b.pos[1] + w * (b.h0 ?? 0.5) + dt * sp * (0.5 + w); }
      else { X = b.pos[0] + dx * sp * e; Y = b.pos[1] + dy * sp * e * (b.up / 2 + 0.5) - 0.5 * b.grav * dt * dt; Z = b.pos[2] + dz * sp * e; }
      const s = b.size * Math.pow(1 - dt / lf, 0.6) * (0.6 + 0.8 * w);
      _q.position.set(X, Math.max(b.floor ?? -99, Y), Z); _q.rotation.set(rot * 6 + dt * 4, rot * 3 + dt * 3, 0); _q.scale.setScalar(Math.max(0.0001, s)); _q.updateMatrix();
      PART.setMatrixAt(k, _q.matrix); _c.set(b.col[Math.floor(ci * b.col.length)]); PART.setColorAt(k, _c); k++;
    }
    if (b.ring && ri < RINGS.length && dt < 0.7) {
      const r = RINGS[ri], g = GLOWS[ri]; ri++; const kk = dt / 0.7;
      r.visible = true; r.position.set(b.pos[0], (b.ringY ?? b.pos[1]) + 0.05, b.pos[2]); r.scale.setScalar(0.5 + kk * (b.ringR ?? 5)); r.material.color.set(b.col[0]); r.material.opacity = (1 - kk) * 0.9;
      if (b.glow) { g.visible = true; g.position.set(b.pos[0], b.pos[1] + 0.6, b.pos[2]); g.scale.setScalar(b.gs * (0.6 + kk)); g.material.color.set(b.col[0]); g.material.opacity = (1 - kk) * b.glow; }
    }
  }
  for (let j = k; j < 2400; j++) { _q.position.set(0, -999, 0); _q.scale.setScalar(0.0001); _q.updateMatrix(); PART.setMatrixAt(j, _q.matrix); }
  PART.instanceMatrix.needsUpdate = true; if (PART.instanceColor) PART.instanceColor.needsUpdate = true;
}

// ---------------------------------------------------------------- cielo, luci, atmosfera
export function makeSky(scene) {
  const u = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(-1, 0.2, -0.3) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, mid, bot, sunCol; uniform vec3 sunDir; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(mid, top, pow(clamp(h * 1.7, 0.0, 1.0), 0.6)) : mix(mid, bot, clamp(-h * 5.0, 0.0, 1.0));
        float s = max(dot(normalize(vP), normalize(sunDir)), 0.0); c += sunCol * (smoothstep(0.9975, 0.9985, s) * 1.2 + pow(s, 10.0) * 0.45);
        gl_FragColor = vec4(c, 1.0); }` });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), m); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  return { mesh: sky, u };
}
export const raw = (h) => new THREE.Color().setHex(typeof h === 'number' ? h : parseInt(h.slice(1), 16), THREE.LinearSRGBColorSpace);
// keyframe d'atmosfera: interpolati nel tempo
export function envLerp(a, b, k) {
  const o = {};
  for (const key in a) {
    if (typeof a[key] === 'number') o[key] = lerp(a[key], b[key], k);
    else if (typeof a[key] === 'string') o[key] = mix(a[key], b[key], k);
    else o[key] = a[key].map((v, i) => lerp(v, b[key][i], k));
  }
  return o;
}

// ---------------------------------------------------------------- camera e render
export function cam(pos, look, fov = 50, o = {}) {
  const sh = o.shake || 0, t = o.t || 0;
  CAM.fov = fov; CAM.updateProjectionMatrix();
  CAM.position.set(pos[0] + noise(t * 9.1, 1) * sh, pos[1] + noise(t * 8.3, 2) * sh, pos[2] + noise(t * 7.7, 3) * sh * 0.6);
  CAM.up.set(0, 1, 0); CAM.lookAt(look[0] + noise(t * 6.8, 4) * sh * 0.5, look[1] + noise(t * 7.2, 5) * sh * 0.5, look[2]);
  if (o.roll) CAM.rotateZ(o.roll);
}
export function render(ctx, scene, o = {}) {
  R.toneMappingExposure = o.exposure ?? 1;
  if (!window.NO3D) R.render(scene, CAM);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(GL, 0, 0, W, H);
}

// ---------------------------------------------------------------- sovrimpressioni 2D
export function outlined(ctx, txt, x, y, font, fill = '#fff', lw = 16, align = 'center') {
  ctx.save(); ctx.font = font; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.lineWidth = lw + 8; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.strokeText(txt, x + 4, y + 6);
  ctx.lineWidth = lw; ctx.strokeStyle = '#000'; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); ctx.restore();
}
export function wrapText(ctx, txt, maxW) {
  const words = txt.split(' '), out = []; let cur = '';
  for (const w of words) { const tst = cur ? cur + ' ' + w : w; if (ctx.measureText(tst).width > maxW && cur) { out.push(cur); cur = w; } else cur = tst; }
  if (cur) out.push(cur); return out;
}
// sottotitoli "a blocchi" sincronizzati: 1-3 parole alla volta, parole chiave in giallo, effetto pop
export const KEY = new Set();
export function subs(ctx, t, o = {}) {
  const skip = o.skip || (() => false);
  for (let i = 0; i < TL.lines.length; i++) {
    const l = TL.lines[i]; if (skip(i, l) || t < l.t0 - 0.05 || t > l.t1 + 0.3) continue;
    const ws = l.text.toUpperCase().split(' '); const chunks = []; let cur = [];
    for (const w of ws) { cur.push(w); if (cur.join(' ').length >= 11 || /[!?.,]$/.test(w)) { chunks.push(cur); cur = []; } }
    if (cur.length) chunks.push(cur);
    const tot = chunks.reduce((s, c) => s + c.join(' ').length + 3, 0); let acc = 0, ci = chunks.length - 1, c0 = l.t0;
    for (let k = 0; k < chunks.length; k++) { const a = l.t0 + (l.t1 - l.t0) * acc / tot; acc += chunks[k].join(' ').length + 3; const b = l.t0 + (l.t1 - l.t0) * acc / tot; if (t < b) { ci = k; c0 = a; break; } }
    const words = chunks[ci], age = t - Math.max(c0, l.t0 - 0.05), pop = 1 + 0.22 * (1 - ease(age / 0.12));
    const big = l.fx === 'urlo'; const fs = big ? 112 : 96;
    ctx.save(); ctx.translate(W / 2, o.y ?? 1450); ctx.scale(pop, pop); ctx.rotate(big ? Math.sin(t * 30) * 0.01 : 0);
    ctx.font = `${fs}px Luckiest`; ctx.lineJoin = 'round';
    const rows = []; let row = []; for (const w of words) { row.push(w); if (ctx.measureText(row.join(' ')).width > 900 && row.length > 1) { row.pop(); rows.push(row); row = [w]; } } rows.push(row);
    rows.forEach((rw, j) => {
      const line = rw.join(' '); let x = -ctx.measureText(line).width / 2; const y = (j - (rows.length - 1) / 2) * fs * 1.05 + fs * 0.35;
      for (const w of rw) {
        const clean = w.replace(/[^A-ZÀÈÉÌÒÙ0-9]/g, ''); const yel = KEY.has(clean) || (o.yellowWho && o.yellowWho(l));
        ctx.lineWidth = 22; ctx.strokeStyle = '#000'; ctx.strokeText(w, x, y); ctx.fillStyle = yel ? '#ffd60a' : '#ffffff'; ctx.fillText(w, x, y);
        x += ctx.measureText(w + ' ').width;
      }
    });
    ctx.restore();
  }
}
// grande scritta (i "SOTTOTITOLI" del copione): gialla e bianca, contorno nero, pop
export function bigCap(ctx, t, t0, t1, lines, o = {}) {
  if (t < t0 || t > t1) return;
  const k = ease((t - t0) / 0.16), out = clamp((t1 - t) / 0.2), sc = (o.sc ?? 1) * (k < 1 ? 0.4 + 0.75 * k + 0.12 * Math.sin(k * Math.PI) : 1 + 0.02 * Math.sin(t * 8));
  ctx.save(); ctx.globalAlpha = out; ctx.translate(W / 2, o.y ?? 470); ctx.rotate((o.rot ?? -0.03) + Math.sin(t * 5) * 0.01); ctx.scale(sc, sc);
  lines.forEach((ln, j) => {
    const fs = ln.fs ?? 116; const y = (j - (lines.length - 1) / 2) * fs * 1.08 + fs * 0.35;
    ctx.font = `${fs}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.strokeText(ln.t, 6, y + 9);
    ctx.lineWidth = 24; ctx.strokeStyle = '#000'; ctx.strokeText(ln.t, 0, y); ctx.fillStyle = ln.c ?? '#ffd60a'; ctx.fillText(ln.t, 0, y);
  });
  ctx.restore();
}
// avatar pixel dell'utente che commenta
function pixAvatar(ctx, x, y, s, seed, kind) {
  const r = seeded(seed); const cols = ['#ff7a59', '#5ac8fa', '#a78bfa', '#34d399', '#fbbf24', '#f472b6'];
  ctx.save(); ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2, 0, 6.283); ctx.clip();
  ctx.fillStyle = kind === 'dark' ? '#120406' : cols[Math.floor(r() * cols.length)]; ctx.fillRect(x, y, s, s);
  const u = s / 8; ctx.fillStyle = kind === 'dark' ? '#000' : '#e2ae80'; ctx.fillRect(x + 2 * u, y + 2 * u, 4 * u, 4 * u);
  ctx.fillStyle = kind === 'dark' ? '#ff2020' : '#222'; ctx.fillRect(x + 3 * u, y + 3.4 * u, u * 0.8, u * 0.8); ctx.fillRect(x + 4.6 * u, y + 3.4 * u, u * 0.8, u * 0.8);
  if (kind !== 'dark') { ctx.fillStyle = ['#5a3a22', '#222', '#c98a3a', '#7a2a2a'][Math.floor(r() * 4)]; ctx.fillRect(x + 2 * u, y + 1.4 * u, 4 * u, 1.2 * u); }
  ctx.restore();
}
function heart(ctx, x, y, s, col) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * 0.3); ctx.bezierCurveTo(x, y - s * 0.1, x - s * 0.55, y - s * 0.1, x - s * 0.55, y + s * 0.3); ctx.bezierCurveTo(x - s * 0.55, y + s * 0.6, x - s * 0.1, y + s * 0.8, x, y + s); ctx.bezierCurveTo(x + s * 0.1, y + s * 0.8, x + s * 0.55, y + s * 0.6, x + s * 0.55, y + s * 0.3); ctx.bezierCurveTo(x + s * 0.55, y - s * 0.1, x, y - s * 0.1, x, y + s * 0.3); ctx.fill(); ctx.restore(); }
export const fmtN = (n) => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',') + ' Mln' : n >= 1e3 ? Math.floor(n / 1e3) + 'k' : String(Math.floor(n));
// commento che entra in scena (notifica sopra l'azione)
export function comment(ctx, t, t0, t1, c) {
  if (t < t0 || t > t1) return;
  const k = t - t0, inK = ease(k / 0.22), over = Math.sin(clamp(k / 0.35) * Math.PI) * 0.06, out = clamp((t1 - t) / 0.18);
  const x0 = 60 + (1 - inK) * 900, y0 = c.y ?? 250, w = 960, dark = c.kind === 'dark', gold = c.kind === 'gold';
  ctx.save(); ctx.globalAlpha = out; ctx.translate(x0 + w / 2, y0); ctx.scale(1 + over, 1 + over); ctx.rotate(dark ? Math.sin(t * 40) * 0.006 : -0.01); ctx.translate(-w / 2, 0);
  ctx.font = '900 70px Mont'; const lines = wrapText(ctx, c.text, w - 210); const h = 150 + lines.length * 80;
  ctx.shadowColor = gold ? 'rgba(255,200,40,0.9)' : dark ? 'rgba(255,0,0,0.6)' : 'rgba(0,0,0,0.45)'; ctx.shadowBlur = gold ? 50 : 30; ctx.shadowOffsetY = 10;
  ctx.fillStyle = dark ? '#0b0b0f' : '#ffffff'; rr(ctx, 0, 0, w, h, 44); ctx.fill(); ctx.shadowColor = 'transparent';
  if (gold) { ctx.lineWidth = 10; ctx.strokeStyle = '#ffc72c'; rr(ctx, 0, 0, w, h, 44); ctx.stroke(); }
  if (dark) { ctx.lineWidth = 6; ctx.strokeStyle = '#d01818'; rr(ctx, 0, 0, w, h, 44); ctx.stroke(); }
  pixAvatar(ctx, 34, 34, 104, c.seed ?? 3, c.kind);
  ctx.font = '800 40px Mont'; ctx.textAlign = 'left'; ctx.fillStyle = dark ? '#ff4040' : '#8a8a92'; ctx.fillText(c.user, 162, 78);
  ctx.fillStyle = dark ? '#ff4040' : '#b0b0b8'; ctx.font = '800 32px Mont'; ctx.fillText(c.when || 'ora', 162 + ctx.measureText(c.user).width + 64, 78);
  ctx.font = '900 70px Mont';
  lines.forEach((ln, j) => { const jx = dark ? Math.sin(t * 50 + j) * 4 : 0; if (dark) { ctx.fillStyle = 'rgba(0,255,255,0.5)'; ctx.fillText(ln, 162 + jx + 4, 160 + j * 80); } ctx.fillStyle = dark ? '#ff2a2a' : gold ? '#1a1a1a' : '#111'; ctx.fillText(ln, 162 + jx, 160 + j * 80); });
  const likes = (c.likes ?? 1200) * (1 + k * (c.grow ?? 0.8)); heart(ctx, w - 70, h - 92, 40, dark ? '#ff2a2a' : '#ff3355');
  ctx.font = '800 32px Mont'; ctx.textAlign = 'center'; ctx.fillStyle = dark ? '#ff6060' : '#555'; ctx.fillText(fmtN(likes), w - 70, h - 18);
  ctx.restore();
}
// schermo del telefono a tutto quadro (mano cubettosa che lo tiene): app con i commenti
export function phoneScreen(ctx, t, o) {
  const k = o.k ?? 1; if (k <= 0) return;
  const pw = 760, ph = 1380, x = (W - pw) / 2, y = 330 + (1 - ease(k)) * 1300 + (o.buzz ? Math.sin(t * 90) * 8 * o.buzz : 0), bx = (o.buzz ? Math.sin(t * 70) * 7 * o.buzz : 0);
  ctx.save(); ctx.translate(bx, 0); ctx.fillStyle = `rgba(0,0,0,${0.45 * ease(k)})`; ctx.fillRect(-20, 0, W + 40, H);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50; ctx.fillStyle = '#16171c'; rr(ctx, x, y, pw, ph, 80); ctx.fill(); ctx.shadowColor = 'transparent';
  const sx = x + 26, sy = y + 26, sw = pw - 52, sh = ph - 52; ctx.save(); rr(ctx, sx, sy, sw, sh, 58); ctx.clip();
  const dark = o.dark; ctx.fillStyle = dark ? '#09090c' : '#f4f5f8'; ctx.fillRect(sx, sy, sw, sh);
  // barra in alto + video
  ctx.fillStyle = dark ? '#ff3030' : '#111'; ctx.font = '800 30px Mont'; ctx.textAlign = 'left'; ctx.fillText(o.clock || '19:42', sx + 50, sy + 56);
  const vg = ctx.createLinearGradient(0, sy + 80, 0, sy + 470); vg.addColorStop(0, dark ? '#200508' : '#ff9a5a'); vg.addColorStop(1, dark ? '#050102' : '#7b4cc2'); ctx.fillStyle = vg; ctx.fillRect(sx, sy + 80, sw, 390);
  // villaggio in pixel sul video
  ctx.fillStyle = dark ? '#1a0c0e' : '#3c2f5c'; for (let i = 0; i < 12; i++) { const hh = 60 + ((i * 37) % 70); ctx.fillRect(sx + i * 60, sy + 470 - hh, 54, hh); }
  ctx.fillStyle = dark ? '#ff2a2a' : '#ffd27a'; for (let i = 0; i < 12; i++) ctx.fillRect(sx + i * 60 + 20, sy + 440 - ((i * 37) % 50), 14, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(sx + sw / 2 - 30, sy + 230); ctx.lineTo(sx + sw / 2 + 40, sy + 275); ctx.lineTo(sx + sw / 2 - 30, sy + 320); ctx.fill();
  ctx.fillStyle = dark ? '#f2f2f2' : '#111'; ctx.font = '900 40px Mont'; ctx.fillText(o.title || '@leo_del_villaggio', sx + 40, sy + 530);
  ctx.font = '800 32px Mont'; ctx.fillStyle = dark ? '#ff5050' : '#666';
  const views = o.views ?? 4200; ctx.fillText(`${fmtN(views)} visualizzazioni`, sx + 40, sy + 578);
  ctx.fillStyle = dark ? '#2a0a0c' : '#e4e5ea'; ctx.fillRect(sx, sy + 610, sw, 3);
  ctx.fillStyle = dark ? '#f2f2f2' : '#111'; ctx.font = '900 38px Mont'; ctx.fillText(`Commenti  ${fmtN(o.ncomm ?? 128)}`, sx + 40, sy + 670);
  // commenti: i vecchi scorrono, il nuovo entra grande
  const list = o.old || []; let yy = sy + 720 - (o.scroll || 0);
  for (const c of list) { pixAvatar(ctx, sx + 36, yy, 64, c.seed || 1); ctx.fillStyle = '#9a9aa2'; ctx.font = '800 26px Mont'; ctx.fillText(c.user, sx + 120, yy + 24); ctx.fillStyle = dark ? '#ddd' : '#333'; ctx.font = '800 32px Mont'; ctx.fillText(c.text, sx + 120, yy + 64); yy += 104; }
  if (o.nw) {
    const kk = ease(clamp((t - o.nw.t0) / 0.25)); const ny = sy + sh - 340 + (1 - kk) * 360;
    ctx.fillStyle = dark ? '#16060a' : (o.nw.kind === 'gold' ? '#fff6d6' : '#ffffff'); ctx.shadowColor = dark ? 'rgba(255,0,0,0.5)' : 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 30;
    rr(ctx, sx + 20, ny, sw - 40, 310, 36); ctx.fill(); ctx.shadowColor = 'transparent';
    if (o.nw.kind === 'gold') { ctx.lineWidth = 8; ctx.strokeStyle = '#ffc72c'; rr(ctx, sx + 20, ny, sw - 40, 310, 36); ctx.stroke(); }
    if (dark) { ctx.lineWidth = 5; ctx.strokeStyle = '#d01818'; rr(ctx, sx + 20, ny, sw - 40, 310, 36); ctx.stroke(); }
    pixAvatar(ctx, sx + 46, ny + 30, 84, o.nw.seed || 5, dark ? 'dark' : null);
    ctx.font = '800 32px Mont'; ctx.fillStyle = dark ? '#ff4040' : '#8a8a92'; ctx.fillText(o.nw.user, sx + 150, ny + 66);
    ctx.font = '900 56px Mont'; const ls = wrapText(ctx, o.nw.text, sw - 190);
    ls.forEach((ln, j) => { const jx = dark ? Math.sin(t * 50 + j) * 3 : 0; ctx.fillStyle = dark ? '#ff2a2a' : '#111'; ctx.fillText(ln, sx + 150 + jx, ny + 140 + j * 64); });
    heart(ctx, sx + sw - 80, ny + 230, 36, '#ff3355'); ctx.font = '800 28px Mont'; ctx.textAlign = 'center'; ctx.fillStyle = dark ? '#ff6060' : '#666';
    ctx.fillText(fmtN((o.nw.likes || 900) * (1 + (t - o.nw.t0) * (o.nw.grow ?? 1.5))), sx + sw - 80, ny + 296); ctx.textAlign = 'left';
  }
  if (o.banner) {                 // banner "VIDEO PUBBLICATO"
    const kk = ease(clamp((t - o.banner.t0) / 0.2)); ctx.fillStyle = '#22c55e'; rr(ctx, sx + 40, sy + 100 + (1 - kk) * -200, sw - 80, 110, 30); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 46px Mont'; ctx.textAlign = 'center'; ctx.fillText(o.banner.text, sx + sw / 2, sy + 172 + (1 - kk) * -200); ctx.textAlign = 'left';
  }
  ctx.restore();
  // mano cubettosa che regge il telefono
  const sk = o.skin || '#e2ae80'; ctx.fillStyle = shade(sk, 0.9); ctx.fillRect(x + pw - 70, y + ph - 420, 120, 300); ctx.fillStyle = sk; ctx.fillRect(x + pw - 60, y + ph - 410, 100, 280);
  ctx.fillStyle = shade(sk, 0.9); ctx.fillRect(x - 60, y + ph - 300, 110, 90); ctx.fillStyle = sk; ctx.fillRect(x - 52, y + ph - 292, 94, 74);
  ctx.fillStyle = o.sleeve || '#3aa34a'; ctx.fillRect(x + pw - 90, y + ph - 130, 180, 400);
  ctx.restore();
}
// vignettatura leggera + lampo a schermo
export function post(ctx, t, o = {}) {
  const v = o.vig ?? 0.28; if (v > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${v})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (o.flash) { ctx.fillStyle = o.flashCol || `rgba(200,255,190,${clamp(o.flash)})`; ctx.globalAlpha = clamp(o.flash); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (o.black) { ctx.fillStyle = `rgba(0,0,0,${clamp(o.black)})`; ctx.fillRect(0, 0, W, H); }
}
