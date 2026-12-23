// NON RISPONDERE AL BUIO — ambientazioni 3D: strada, casa abbandonata, camera di Leo, bosco di Valnera, laboratorio
import { THREE, box, cyl, plane, mat, basic, canvasTex, noiseFill, stains, glowSprite, beamCone, seeded, flicker, clamp } from './nrb_engine.js';

function moon(S, int, pos, target, size = 40, map = 1024) {
  const d = new THREE.DirectionalLight(0x8aa6dc, int); d.position.set(...pos); d.target.position.set(...target); S.add(d, d.target);
  d.castShadow = true; d.shadow.mapSize.set(map, map); const c = d.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = 200; d.shadow.bias = -0.0008;
  return d;
}
const T = {};
function textures() {
  if (T.done) return T; T.done = true;
  T.asphalt = canvasTex(256, 256, (c, w, h) => { noiseFill(c, w, h, '#25272b', 0.25, 5000, 3, 1); stains(c, w, h, 14, 4, '0,0,0', 0.25); }, [2, 18]);
  T.grass = canvasTex(256, 256, (c, w, h) => { noiseFill(c, w, h, '#1b2418', 0.3, 6000, 5, 1); }, [10, 30]);
  T.wood = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#3b3029'; c.fillRect(0, 0, w, h); const r = seeded(9); for (let y = 0; y < h; y += 32) { c.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.2})`; c.fillRect(0, y, w, 3); for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(255,255,255,${r() * 0.04})`; c.fillRect(r() * w, y + r() * 30, 20 + r() * 60, 1); } } stains(c, w, h, 10, 2, '10,8,6', 0.35); }, [3, 3]);
  T.floor = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a3a2c'; c.fillRect(0, 0, w, h); const r = seeded(19); for (let x = 0; x < w; x += 36) { c.fillStyle = `rgba(0,0,0,0.35)`; c.fillRect(x, 0, 2, h); for (let y = (r() * 100) | 0; y < h; y += 120 + r() * 80) c.fillRect(x, y, 36, 2); } stains(c, w, h, 12, 6, '20,14,8', 0.3); noiseFill; }, [5, 5]);
  T.paper = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5b5446'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(30,24,18,0.25)'; c.fillRect(x, 0, 12, h); c.fillStyle = 'rgba(160,140,100,0.08)'; for (let y = 8; y < h; y += 28) { c.beginPath(); c.arc(x + 22, y, 4, 0, 7); c.fill(); } } stains(c, w, h, 16, 8, '25,18,10', 0.45); }, [4, 3]);
  T.leaves = canvasTex(512, 512, (c, w, h) => { noiseFill(c, w, h, '#1d1812', 0.35, 9000, 21, 2); const r = seeded(22); for (let i = 0; i < 500; i++) { c.fillStyle = ['#3a2a18', '#2c2414', '#47321a', '#22301a'][i % 4]; c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 7); c.beginPath(); c.ellipse(0, 0, 6 + r() * 6, 3 + r() * 2, 0, 0, 7); c.fill(); c.restore(); } }, [24, 24]);
  T.bark = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#211b16'; c.fillRect(0, 0, w, h); const r = seeded(31); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.4})`; c.fillRect(r() * w, 0, 1 + r() * 3, h); } for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(120,110,90,${r() * 0.12})`; c.fillRect(r() * w, r() * h, 2 + r() * 8, 10 + r() * 30); } }, [2, 6]);
  T.tiles = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8f9a94'; c.fillRect(0, 0, w, h); const r = seeded(41); for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) { c.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.08})`; c.fillRect(x + 1, y + 1, 30, 30); } c.fillStyle = 'rgba(30,40,35,0.6)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 2, h); for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2); stains(c, w, h, 18, 42, '40,30,10', 0.35); }, [3, 20]);
  T.panel = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6f7d76'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a6660'; c.fillRect(0, 150, w, 106); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 148, w, 4); for (let x = 0; x < w; x += 128) c.fillRect(x, 0, 3, h); stains(c, w, h, 20, 51, '30,25,15', 0.4); stains(c, w, h, 6, 52, '60,10,10', 0.12); }, [10, 1]);
  T.concrete = canvasTex(256, 256, (c, w, h) => { noiseFill(c, w, h, '#4a4a48', 0.2, 5000, 61, 1); stains(c, w, h, 16, 62, '20,20,15', 0.35); }, [4, 2]);
  T.bedwall = canvasTex(256, 256, (c, w, h) => { noiseFill(c, w, h, '#3c4656', 0.08, 2000, 71, 1); }, [3, 2]);
  return T;
}
function sign(text, w, h, o = {}) {
  return canvasTex(w, h, (c) => { c.fillStyle = o.bg || '#d9d4c4'; c.fillRect(0, 0, w, h); if (o.stripes) { for (let x = -h; x < w; x += 40) { c.fillStyle = '#e6b800'; c.beginPath(); c.moveTo(x, h); c.lineTo(x + 20, h); c.lineTo(x + 20 + h * 0.6, 0); c.lineTo(x + h * 0.6, 0); c.fill(); } }
    c.fillStyle = o.fg || '#1a1a1a'; c.font = o.font || `${Math.floor(h * 0.55)}px Bebas`; c.textAlign = 'center'; c.textBaseline = 'middle';
    (Array.isArray(text) ? text : [text]).forEach((tx, i, arr) => c.fillText(tx, w / 2, h / 2 + (i - (arr.length - 1) / 2) * h * (o.lh || 0.42)));
    if (o.dirty) stains(c, w, h, 10, 77, '30,20,10', 0.45); });
}
// ---------------------------------------------------------------- foto (muro degli scomparsi)
const PEOPLE = [
  ['GIULIA, 9', '#f2c21b', 0xd9a07a, '#5a3a1a', 'raincoat'], ['MARCO, 12', '#b82020', 0xe8b48a, '#2a1a10', 'backpack'], ['ELENA, 34', '#6a5a8a', 0xf0c8a0, '#c9a45c'],
  ['TOMMASO, 15', '#2a6a8a', 0xc68e5e, '#141216'], ['SARA, 11', '#8a3a6a', 0xe9bf9a, '#7a3a1a'], ['DAVIDE, 41', '#4a5a3a', 0xd8a27a, '#3a3a3a'],
  ['ANNA, 67', '#7a6a5a', 0xf0d0b0, '#e0e0e0'], ['LUCA, 13', '#3a3a6a', 0xe2b896, '#1a1a1a'], ['NINA, 8', '#c86a2a', 0xf0c6a0, '#2a1a10'],
  ['PAOLO, 29', '#5a2a2a', 0xc08a60, '#2a2a2a'], ['MARTA, 16', '#2a7a5a', 0xe9bf9a, '#4a2a1a'], ['IGOR, 52', '#6a6a6a', 0xd8b090, '#8a8a8a'],
];
function personPhoto(p, i) {
  return canvasTex(160, 200, (c) => {
    c.fillStyle = '#ecebe4'; c.fillRect(0, 0, 160, 200); c.fillStyle = '#3c4048'; c.fillRect(10, 10, 140, 140);
    const r = seeded(100 + i); const g = c.createLinearGradient(0, 10, 0, 150); g.addColorStop(0, '#59606a'); g.addColorStop(1, '#2a2e34'); c.fillStyle = g; c.fillRect(10, 10, 140, 140);
    c.fillStyle = p[1]; c.fillRect(35, 105, 90, 45);
    c.fillStyle = '#' + p[2].toString(16).padStart(6, '0'); c.fillRect(52, 40, 56, 58);
    c.fillStyle = p[3]; c.fillRect(48, 32, 64, 18);
    c.fillStyle = '#111'; c.fillRect(64, 62, 7, 9); c.fillRect(89, 62, 7, 9); c.fillRect(70, 84, 20, 3);
    c.fillStyle = 'rgba(255,240,200,0.12)'; c.fillRect(10, 10, 140, 140);
    c.fillStyle = '#2a2a2a'; c.font = '26px Typer'; c.textAlign = 'center'; c.fillText(p[0], 80, 178);
    c.fillStyle = '#7a1010'; c.font = '16px Typer'; c.fillText('ore 03:17', 80, 196);
    if (r() < 0.6) { c.strokeStyle = 'rgba(190,20,20,0.85)'; c.lineWidth = 7; c.beginPath(); c.moveTo(22, 22); c.lineTo(138, 138); c.moveTo(138, 22); c.lineTo(22, 138); c.stroke(); }
  });
}
// la foto dei tre ragazzi, scattata dall'alto (dalla finestra del primo piano) — la faccia di Leo è cancellata
function ourPhoto() {
  return canvasTex(400, 480, (c) => {
    c.fillStyle = '#efeee6'; c.fillRect(0, 0, 400, 480);
    const g = c.createLinearGradient(0, 20, 0, 400); g.addColorStop(0, '#1a2030'); g.addColorStop(1, '#2c3038'); c.fillStyle = g; c.fillRect(20, 20, 360, 360);
    c.fillStyle = '#3a3c40'; c.fillRect(20, 250, 360, 130); c.fillStyle = '#d8d0b0'; for (let x = 30; x < 380; x += 60) c.fillRect(x, 312, 30, 6);
    const lamp = c.createRadialGradient(330, 60, 0, 330, 60, 160); lamp.addColorStop(0, 'rgba(255,200,130,0.45)'); lamp.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = lamp; c.fillRect(20, 20, 360, 360);
    const kid = (x, shirt, skin, hair, scale) => { c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(x + 30, 330, 40, 12, 0, 0, 7); c.fill(); c.fillStyle = shirt; c.fillRect(x, 230, 60, 70); c.fillStyle = skin; c.fillRect(x + 10, 180, 40, 44); c.fillStyle = hair; c.fillRect(x + 6, 172, 48, 16); c.fillStyle = '#25272e'; c.fillRect(x + 4, 300, 24, 30); c.fillRect(x + 32, 300, 24, 30); };
    kid(70, '#b3262e', '#f0c6a0', '#4a2c1a'); kid(170, '#2f5d3a', '#d8a27a', '#141216'); kid(270, '#6b7078', '#e8b48a', '#e0731c');
    c.fillStyle = '#111'; for (const x of [70, 170]) { c.fillRect(x + 20, 196, 5, 6); c.fillRect(x + 36, 196, 5, 6); }
    c.strokeStyle = 'rgba(200,15,15,0.95)'; c.lineWidth = 12; c.beginPath(); c.moveTo(268, 160); c.lineTo(332, 236); c.moveTo(332, 160); c.lineTo(268, 236); c.stroke();
    c.fillStyle = 'rgba(255,240,200,0.1)'; c.fillRect(20, 20, 360, 360);
    c.fillStyle = '#7a1010'; c.font = '44px Typer'; c.textAlign = 'center'; c.fillText('STANOTTE  03:17', 200, 445);
  });
}

// ================================================================= STRADA DI NOTTE + CASA ABBANDONATA
export function setStreet() {
  const t = textures();
  const S = new THREE.Scene(); S.background = new THREE.Color(0x04060b); S.fog = new THREE.FogExp2(0x0b111c, 0.018);
  S.add(new THREE.HemisphereLight(0x33405e, 0x060606, 0.8));
  const mn = moon(S, 0.5, [-30, 60, 10], [0, 0, -30], 45);
  plane(16, 160, mat(0xffffff, { map: t.asphalt, r: 0.95 }), 0, 0, -50, S, { rot: [-Math.PI / 2, 0, 0] });
  for (const s of [1, -1]) { box(4, 0.3, 160, mat(0x55565a, { map: t.concrete }), s * 10, 0.15, -50, S, { cast: false }); plane(60, 160, mat(0xffffff, { map: t.grass }), s * 42, 0.01, -50, S, { rot: [-Math.PI / 2, 0, 0] }); }
  for (let z = 20; z > -60; z -= 6) box(0.3, 0.02, 2.6, basic(0x9a9688), 0, 0.02, z, S, { cast: false });
  const wallCols = [0x5b5246, 0x4d5560, 0x6a5b4c, 0x51584a, 0x5e4a48];
  const r = seeded(5); const lit = [];
  for (const s of [1, -1]) for (const [k, z] of [[0, 8], [1, -12], [2, -32]].map(([k, z]) => [k + (s > 0 ? 0 : 3), z])) {
    const g = new THREE.Group(); g.position.set(s * 23, 0, z); S.add(g);
    box(14, 9, 12, mat(wallCols[k % 5], { r: 0.95, map: t.concrete }), 0, 4.5, 0, g);
    const roof = cyl(0, 10.5, 5, mat(0x2a2422, { r: 0.9 }), 0, 11.5, 0, g, { seg: 4 }); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.85);
    for (const [wx, wy] of [[-3.5, 6], [3.5, 6], [-3.5, 2.6], [3.5, 2.6]]) {
      const on = r() < 0.35; const wm = on ? mat(0x000000, { e: 0xffb866, ei: 0.9 }) : mat(0x0a0d14, { r: 0.2 });
      box(2.2, 2.2, 0.1, wm, wx, wy, -s * 6.05, g, { cast: false }); if (on) lit.push(glowSprite(0xffb060, 5, g, wx, wy, -s * 6.4, 0.25));
    }
    box(2, 4, 0.12, mat(0x2a1a14), 0, 2, -s * 6.06, g);
  }
  // lampioni
  const lamps = [];
  for (const [x, z] of [[9, 14], [-9, -6], [9, -26], [-9, -46]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
    cyl(0.18, 0.25, 12, mat(0x1e2024, { m: 0.6, r: 0.5 }), 0, 6, 0, g);
    box(2.6, 0.18, 0.18, mat(0x1e2024, { m: 0.6 }), -Math.sign(x) * 1.2, 12, 0, g);
    const head = box(1.2, 0.35, 0.7, mat(0x111, { e: 0xffcf8a, ei: 1.4 }), -Math.sign(x) * 2.3, 11.8, 0, g, { cast: false });
    const sp = new THREE.SpotLight(0xffc98a, 150, 34, 0.78, 0.6, 1.4); sp.position.set(-Math.sign(x) * 2.3, 11.6, 0); g.add(sp);
    const tg = new THREE.Object3D(); tg.position.set(-Math.sign(x) * 2.3, 0, 0); g.add(tg); sp.target = tg;
    const gl = glowSprite(0xffc078, 7, g, -Math.sign(x) * 2.3, 11.5, 0, 0.55);
    const cone = beamCone(5.5, 11.5, 0xffd8a0, 0.05); cone.position.set(-Math.sign(x) * 2.3, 11.6, 0); g.add(cone);
    lamps.push({ sp, gl, head, cone, base: 150 });
  }
  // la casa abbandonata in fondo alla strada
  const house = new THREE.Group(); house.position.set(0, 0, -68); S.add(house);
  const wm = mat(0xffffff, { map: t.wood, r: 0.95 }), dk = mat(0x15110e, { r: 1 });
  box(22, 10, 14, wm, 0, 5, 0, house); box(23, 8, 15, wm, 0, 14, 0, house);
  const roof = cyl(0, 17.5, 7, mat(0x1c1816, { r: 0.95 }), 0, 21.5, 0, house, { seg: 4 }); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.62);
  box(14, 0.5, 5, wm, 0, 1.0, 9.4, house); for (const x of [-6.5, 6.5]) box(0.5, 6, 0.5, wm, x, 4, 11.5, house);
  box(15, 0.4, 5.6, mat(0x1c1816), 0, 7.2, 9.6, house, { rot: [0.08, 0, 0] });
  for (let k = 0; k < 3; k++) box(5, 0.33, 0.9, wm, 0, 0.17 + k * 0.33, 12.4 - k * 0.8, house);
  box(4, 6.6, 0.3, dk, 0, 4.3, 7.05, house);
  const door = new THREE.Group(); door.position.set(-1.8, 4.3, 7.25); house.add(door);
  box(3.6, 6.4, 0.25, mat(0x2a1e16, { map: t.wood }), 1.8, 0, 0, door);
  box(0.25, 0.25, 0.25, mat(0x8a7a4a, { m: 0.8 }), 3.2, 0, 0.2, door);
  for (const x of [-7, 7]) { box(3.4, 3.6, 0.2, dk, x, 4.6, 7.05, house); for (let k = 0; k < 3; k++) box(4, 0.45, 0.2, wm, x, 3.6 + k * 1.1, 7.2, house, { rot: [0, 0, (k - 1) * 0.15] }); }
  // finestra del primo piano (da lì è stata scattata la foto)
  const upWin = box(3.4, 3.8, 0.2, mat(0x05070a, { r: 0.1 }), 0, 14.5, 7.55, house, { cast: false });
  box(3.8, 0.3, 0.3, wm, 0, 12.5, 7.6, house); box(3.8, 0.3, 0.3, wm, 0, 16.5, 7.6, house); box(0.25, 3.8, 0.3, wm, 0, 14.5, 7.62, house);
  for (const x of [-7.5, 7.5]) box(3, 3.4, 0.2, mat(0x07090c, { r: 0.2 }), x, 14.3, 7.55, house, { cast: false });
  box(1.5, 1.0, 0.3, wm, 7.0, 15.8, 7.7, house, { rot: [0, 0, 0.5] });
  // staccionata e cancello
  for (let x = -16; x <= 16; x += 1.1) { if (Math.abs(x) < 2.4) continue; box(0.35, 2.6 - (Math.abs(Math.sin(x * 3.1)) * 0.6), 0.2, wm, x, 1.2, 17, house, { rot: [0, 0, Math.sin(x * 7.7) * 0.12] }); }
  box(32, 0.25, 0.15, wm, 0, 1.9, 17, house, { cast: false });
  const gate = new THREE.Group(); gate.position.set(-2.3, 0, 17); house.add(gate);
  for (let k = 0; k < 4; k++) box(0.35, 2.4, 0.2, wm, 0.5 + k * 1.1, 1.2, 0, gate); box(4.4, 0.25, 0.15, wm, 2.1, 1.8, 0, gate);
  // albero secco
  const tree = new THREE.Group(); tree.position.set(14, 0, -54); S.add(tree);
  const bm = mat(0xffffff, { map: t.bark }); cyl(0.6, 1.0, 14, bm, 0, 7, 0, tree);
  for (const [y, ry, rz, l] of [[9, 0.3, 0.9, 6], [11, 2.4, -0.8, 5], [12.5, 4.0, 0.7, 4], [7, 1.2, -1.0, 4.5]]) { const b = new THREE.Group(); b.position.y = y; b.rotation.set(0, ry, rz); tree.add(b); cyl(0.12, 0.3, l, bm, 0, l / 2, 0, b); }
  return { scene: S, door, gate, lamps, upWin, moon: mn, lit,
    update(tt, o = {}) {
      lamps.forEach((L, i) => { const k = i === 3 ? flicker(tt, 0.6, 3) : 1; L.sp.intensity = L.base * k; L.gl.material.opacity = 0.55 * k; L.head.material.emissiveIntensity = 1.4 * k; L.cone.material.opacity = 0.05 * k; });
      door.rotation.y = -(o.door ?? 0.12); gate.rotation.y = o.gate ?? 0.5;
    } };
}

// ================================================================= INTERNO DELLA CASA: ingresso, scala, muro delle foto
export function setHall() {
  const t = textures();
  const S = new THREE.Scene(); S.background = new THREE.Color(0x020203); S.fog = new THREE.FogExp2(0x060709, 0.04);
  const hemi = new THREE.HemisphereLight(0x2a3448, 0x080808, 0.6); S.add(hemi);
  plane(22, 28, mat(0xffffff, { map: t.floor, r: 0.9 }), 0, 0, 0, S, { rot: [-Math.PI / 2, 0, 0] });
  const wp = mat(0xffffff, { map: t.paper, r: 0.95 });
  plane(28, 22, wp, -11, 11, 0, S, { rot: [0, Math.PI / 2, 0] }); plane(28, 22, wp, 11, 11, 0, S, { rot: [0, -Math.PI / 2, 0] });
  plane(22, 22, wp, 0, 11, -14, S); plane(22, 22, wp, 0, 11, 14, S, { rot: [0, Math.PI, 0] });
  plane(22, 28, mat(0x1a1612), 0, 21, 0, S, { rot: [Math.PI / 2, 0, 0] });
  box(22, 0.6, 1, mat(0x2a1e16), 0, 0.3, -13.6, S); box(1, 0.6, 28, mat(0x2a1e16), 10.6, 0.3, 0, S);
  // scala lungo la parete sinistra: dal basso (z=+7) al pianerottolo (z=-8, y=10)
  const st = mat(0x3a2c22, { map: t.wood }), N = 14, rise = 10 / N;
  for (let i = 0; i < N; i++) {
    const z = 7 - i * 1.07, y = rise * (i + 1);
    box(5.2, 0.28, 1.12, st, -8.2, y - 0.14, z - 0.53, S); box(5.2, rise, 0.12, mat(0x2a2018), -8.2, y - rise / 2, z, S);
    if (i % 2 === 0) box(0.22, 3.2, 0.22, st, -5.5, y + 1.5, z - 0.5, S);
  }
  const rail = box(0.3, 0.3, 15.8, st, -5.5, 6.6, -0.4, S); rail.rotation.x = Math.atan2(10, 15) * 0.98; rail.position.y = 7.2;
  box(5.2, 0.6, 17.4, mat(0x241c16), -8.2, 4.55, -0.1, S, { rot: [Math.atan2(10, 15), 0, 0] });
  // porta d'ingresso (parete davanti): fuori la luce della luna
  box(4.2, 7.2, 0.2, basic(0x1a2438), 3, 3.6, 13.9, S, { cast: false });
  box(0.4, 7.6, 0.5, mat(0x241c16), 0.9, 3.8, 13.8, S); box(0.4, 7.6, 0.5, mat(0x241c16), 5.1, 3.8, 13.8, S); box(4.6, 0.4, 0.5, mat(0x241c16), 3, 7.4, 13.8, S);
  const ds = new THREE.SpotLight(0x8aa6dc, 70, 40, 0.42, 0.6, 1.2); ds.position.set(4, 9, 22); ds.target.position.set(2, 0, 4); S.add(ds, ds.target); ds.castShadow = true; ds.shadow.mapSize.set(512, 512);
  box(22, 0.7, 6, st, 0, 9.65, -11, S); box(22, 0.3, 0.3, st, 0, 12.6, -8.1, S);
  for (let x = -4.5; x <= 10; x += 1.6) box(0.2, 3, 0.2, st, x, 11.4, -8.1, S);
  // porta buia in cima
  box(4, 7, 0.2, mat(0x000000), -1, 13.5, -13.9, S, { cast: false });
  // finestra in alto: luce della luna
  box(4, 5, 0.2, basic(0x8aa6dc, { op: 0.35 }), 6, 15, -13.9, S, { cast: false });
  box(0.3, 5, 0.3, mat(0x241c16), 6, 15, -13.8, S); box(4, 0.3, 0.3, mat(0x241c16), 6, 15, -13.8, S);
  const ms = new THREE.SpotLight(0x8aa6dc, 120, 50, 0.38, 0.6, 1.2); ms.position.set(6, 16, -18); ms.target.position.set(-2, 0, 4); S.add(ms, ms.target);
  ms.castShadow = true; ms.shadow.mapSize.set(1024, 1024); ms.shadow.bias = -0.001;
  const mcone = beamCone(5.5, 26, 0x9ab4e6, 0.04); mcone.position.set(6, 15.5, -14); mcone.lookAt(-2, 0, 4); mcone.rotateX(-Math.PI / 2); S.add(mcone);
  // orologio fermo alle 3:17
  const clk = canvasTex(256, 256, (c) => { c.fillStyle = '#d8d0b8'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#2a2018'; c.stroke(); c.fillStyle = '#2a2018';
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
    const hand = (a, l, w) => { c.save(); c.translate(128, 128); c.rotate(a); c.fillRect(-w / 2, -l, w, l + 10); c.restore(); };
    hand((3 + 17 / 60) / 12 * Math.PI * 2, 58, 12); hand(17 / 60 * Math.PI * 2, 88, 8); stains(c, 256, 256, 6, 5, '60,40,20', 0.4); });
  const clock = plane(2.4, 2.4, mat(0xffffff, { map: clk, r: 0.7 }), 10.9, 7.5, -10, S, { rot: [0, -Math.PI / 2, 0] });
  // poltrona coperta da un lenzuolo, attaccapanni
  box(3.4, 3, 3, mat(0xb8b4a8, { r: 1 }), 6.5, 1.5, -9.5, S, { round: 0.6 }); box(3.6, 1.6, 1.2, mat(0xb0ac9f, { r: 1 }), 6.5, 3.6, -10.6, S, { round: 0.5 });
  cyl(0.12, 0.12, 6, mat(0x2a1e16), 3.5, 3, 10, S);
  // muro delle foto (parete destra)
  const photos = []; const wall = new THREE.Group(); wall.position.set(10.85, 0, 0); wall.rotation.y = -Math.PI / 2; S.add(wall);
  const r = seeded(17); let pi = 0;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 6; col++) {
    const x = -6.5 + col * 2.6 + (r() - 0.5) * 0.5, y = 3.6 + row * 2.4 + (r() - 0.5) * 0.4;
    if (row === 1 && (col === 2 || col === 3)) continue;
    const m = plane(1.5, 1.9, mat(0xffffff, { map: personPhoto(PEOPLE[pi % PEOPLE.length], pi), r: 0.8 }), x, y, 0.02, wall); m.rotation.z = (r() - 0.5) * 0.18; photos.push(m); pi++;
    box(0.12, 0.12, 0.08, mat(0xb01818), x, y + 0.8, 0.06, wall, { cast: false });
  }
  const ours = plane(2.4, 2.9, mat(0xffffff, { map: ourPhoto(), r: 0.75 }), 0.2, 6.1, 0.04, wall); ours.rotation.z = 0.03;
  box(0.16, 0.16, 0.1, mat(0xb01818), 0.2, 7.45, 0.08, wall, { cast: false });
  const rs = mat(0xa01010, { r: 0.7 });
  for (const [a, b] of [[[-6.4, 8.6], [0.2, 7.45]], [[0.2, 7.45], [5.4, 4.4]], [[-3.8, 4.4], [0.2, 7.45]], [[2.6, 8.5], [0.2, 7.45]]]) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); const s = box(L, 0.05, 0.03, rs, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.1, wall, { cast: false }); s.rotation.z = Math.atan2(dy, dx);
  }
  // polvere nell'aria
  const N2 = 500, pos = new Float32Array(N2 * 3), r2 = seeded(23);
  for (let i = 0; i < N2; i++) { pos[i * 3] = (r2() - 0.5) * 20; pos[i * 3 + 1] = r2() * 16; pos[i * 3 + 2] = (r2() - 0.5) * 24; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xcfd6e6, size: 0.07, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); S.add(dust);
  return { scene: S, ours, photos, clock, moonSpot: ms, hemi,
    update(tt) { dust.position.set(Math.sin(tt * 0.1) * 0.6, -((tt * 0.12) % 2), Math.cos(tt * 0.13) * 0.5); } };
}

// ================================================================= CAMERA DI LEO (primo piano) — dalla finestra si vede la strada
export function setBedroom() {
  const t = textures();
  const S = new THREE.Scene(); S.background = new THREE.Color(0x03050a); S.fog = new THREE.FogExp2(0x0a0f1a, 0.018);
  const hemi = new THREE.HemisphereLight(0x3a4560, 0x0a0806, 0.6); S.add(hemi);
  plane(18, 16, mat(0xffffff, { map: t.floor, r: 0.85 }), 0, 0, 0, S, { rot: [-Math.PI / 2, 0, 0] });
  const wm = mat(0xffffff, { map: t.bedwall, r: 0.95 });
  // parete di fondo con l'apertura della finestra (x -6..-1, y 3..8)
  box(3, 10, 0.4, wm, -7.5, 5, -8, S); box(10, 10, 0.4, wm, 4, 5, -8, S); box(5, 3, 0.4, wm, -3.5, 1.5, -8, S); box(5, 2, 0.4, wm, -3.5, 9, -8, S);
  plane(16, 10, wm, -9, 5, 0, S, { rot: [0, Math.PI / 2, 0] }); plane(16, 10, wm, 9, 5, 0, S, { rot: [0, -Math.PI / 2, 0] }); plane(18, 10, wm, 0, 5, 8, S, { rot: [0, Math.PI, 0] });
  plane(18, 16, mat(0x1c2028), 0, 10, 0, S, { rot: [Math.PI / 2, 0, 0] });
  const fr = mat(0xd8d8d0, { r: 0.6 });
  box(5.4, 0.3, 0.6, fr, -3.5, 3, -8, S); box(5.4, 0.3, 0.6, fr, -3.5, 8, -8, S); box(0.3, 5.3, 0.6, fr, -6.1, 5.5, -8, S); box(0.3, 5.3, 0.6, fr, -0.9, 5.5, -8, S); box(0.2, 5, 0.3, fr, -3.5, 5.5, -8, S);
  box(5.4, 0.25, 1.2, fr, -3.5, 2.9, -7.6, S);
  plane(5, 5, basic(0x88a0c8, { op: 0.07 }), -3.5, 5.5, -7.9, S, { recv: false });
  // tende
  for (const s of [-1, 1]) box(1.2, 7.2, 0.15, mat(0x5a3a3a, { r: 1 }), -3.5 + s * 3.3, 6, -7.5, S, { round: 0.05 });
  // fuori: la strada sotto, un lampione e la casa di fronte
  const out = new THREE.Group(); out.position.set(0, -9, 0); S.add(out);
  plane(60, 60, mat(0xffffff, { map: t.asphalt, r: 0.95 }), 0, 0, -38, out, { rot: [-Math.PI / 2, 0, 0] });
  for (const z of [-50, -52]) box(30, 14, 1, mat(0x3a3c44, { map: t.concrete }), z === -50 ? -6 : 22, 7, z, out);
  box(2.2, 2.2, 0.1, mat(0x000000, { e: 0xffb866, ei: 0.7 }), -10, 10, -49.4, out, { cast: false });
  const lp = new THREE.Group(); lp.position.set(2, 0, -24); out.add(lp);
  cyl(0.18, 0.25, 12, mat(0x1e2024, { m: 0.6 }), 0, 6, 0, lp); box(2.6, 0.18, 0.18, mat(0x1e2024), -1.2, 12, 0, lp);
  const lh = box(1.2, 0.35, 0.7, mat(0x111, { e: 0xffcf8a, ei: 1.5 }), -2.3, 11.8, 0, lp, { cast: false });
  const lsp = new THREE.SpotLight(0xffc98a, 200, 30, 0.6, 0.5, 1.3); lsp.position.set(-2.3, 11.6, 0); lp.add(lsp); const lt = new THREE.Object3D(); lt.position.set(-2.6, 0, 1.5); lp.add(lt); lsp.target = lt;
  lsp.castShadow = true; lsp.shadow.mapSize.set(512, 512);
  glowSprite(0xffc078, 6, lp, -2.3, 11.5, 0, 0.6); const lc = beamCone(4.6, 11.5, 0xffd8a0, 0.06); lc.position.set(-2.3, 11.6, 0); lp.add(lc);
  // letto
  box(5, 1.3, 9, mat(0x3a2a20, { map: t.wood }), -6.4, 0.65, 2.5, S); box(4.8, 0.8, 8.6, mat(0xd8d4cc, { r: 1 }), -6.4, 1.7, 2.5, S, { round: 0.3 });
  box(4.9, 0.6, 5.5, mat(0x2a4a7a, { r: 1 }), -6.3, 2.2, 4.0, S, { round: 0.25, rot: [0, 0, 0.03] }); box(3, 0.7, 1.6, mat(0xeeeeea, { r: 1 }), -6.4, 2.3, -1.0, S, { round: 0.3 });
  box(5, 3.6, 0.4, mat(0x3a2a20, { map: t.wood }), -6.4, 1.8, -2.1, S);
  // scrivania + portatile + lampada
  box(6, 0.3, 3, mat(0x6a5440, { map: t.wood }), 4.5, 3.4, -6.3, S); for (const [x, z] of [[1.8, -5.1], [7.2, -5.1], [1.8, -7.5], [7.2, -7.5]]) box(0.25, 3.3, 0.25, mat(0x4a3a2c), x, 1.65, z, S);
  box(2.6, 0.12, 1.7, mat(0x2a2c30, { m: 0.4, r: 0.4 }), 4, 3.62, -5.9, S);
  const lap = canvasTex(512, 320, () => {});
  const scrG = new THREE.Group(); scrG.position.set(4, 3.66, -6.75); scrG.rotation.x = -0.25; S.add(scrG);
  box(2.6, 1.7, 0.08, mat(0x2a2c30, { m: 0.4, r: 0.4 }), 0, 0.85, 0, scrG);
  const screen = plane(2.4, 1.5, new THREE.MeshBasicMaterial({ map: lap, fog: false }), 0, 0.85, 0.05, scrG, { recv: false });
  const lapLight = new THREE.PointLight(0x9ab8ff, 8, 9, 1.5); lapLight.position.set(4, 4.6, -5.4); S.add(lapLight);
  cyl(0.5, 0.6, 0.15, mat(0x222), 6.6, 3.62, -7.0, S); const arm = cyl(0.07, 0.07, 2, mat(0x222), 6.6, 4.6, -7.0, S); arm.rotation.z = 0.3;
  const lampHead = cyl(0.2, 0.55, 0.6, mat(0x1a1a1a, { e: 0xffb060, ei: 0.4 }), 6.1, 5.5, -6.8, S); lampHead.rotation.z = -0.6;
  const deskL = new THREE.PointLight(0xffa860, 14, 12, 1.4); deskL.position.set(5.9, 5.1, -6.4); S.add(deskL);
  // armadio sulla parete destra, ante incernierate
  const war = new THREE.Group(); war.position.set(7.4, 0, 2.6); S.add(war);
  const wwood = mat(0x4a3628, { map: t.wood, r: 0.8 });
  box(0.2, 8.6, 5.2, mat(0x0a0806, { r: 1 }), 1.45, 4.3, 0, war); box(3, 0.2, 5.2, mat(0x0a0806, { r: 1 }), 0, 0.45, 0, war); box(3.2, 0.3, 5.4, wwood, 0, 8.7, 0, war); box(3.2, 0.4, 5.4, wwood, 0, 0.2, 0, war);
  for (const s of [-1, 1]) box(3.2, 8.6, 0.2, wwood, 0, 4.3, s * 2.6, war);
  const doorL = new THREE.Group(); doorL.position.set(-1.5, 4.4, 2.5); war.add(doorL); box(0.15, 8.1, 2.45, wwood, 0, 0, -1.22, doorL); box(0.15, 0.6, 0.12, mat(0x8a7a5a, { m: 0.7 }), -0.12, 0, -2.2, doorL);
  const doorR = new THREE.Group(); doorR.position.set(-1.5, 4.4, -2.5); war.add(doorR); box(0.15, 8.1, 2.45, wwood, 0, 0, 1.22, doorR); box(0.15, 0.6, 0.12, mat(0x8a7a5a, { m: 0.7 }), -0.12, 0, 2.2, doorR);
  // poster e tappeto
  const post1 = canvasTex(256, 360, (c) => { const g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#2a0a3a'); g.addColorStop(1, '#0a2a4a'); c.fillStyle = g; c.fillRect(0, 0, 256, 360); c.fillStyle = '#ffde3a'; c.font = '64px Bebas'; c.textAlign = 'center'; c.fillText('PIXEL', 128, 80); c.fillText('QUEST', 128, 140); c.fillStyle = '#3aff9a'; c.fillRect(88, 180, 80, 80); c.fillStyle = '#111'; c.fillRect(104, 205, 14, 14); c.fillRect(138, 205, 14, 14); });
  plane(2.6, 3.6, mat(0xffffff, { map: post1 }), -8.95, 6.2, 5.2, S, { rot: [0, Math.PI / 2, 0] });
  const post2 = canvasTex(256, 256, (c) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#e04030'; c.font = '70px Bebas'; c.textAlign = 'center'; c.fillText('THE', 128, 90); c.fillText('ECHOES', 128, 160); c.fillStyle = '#ddd'; c.font = '30px Bebas'; c.fillText('WORLD TOUR', 128, 210); });
  plane(2.4, 2.4, mat(0xffffff, { map: post2 }), 2.0, 7.0, -7.78, S);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), mat(0x6a3a2a, { r: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.5, 0.02, 1.5); rug.receiveShadow = true; S.add(rug);
  // luce della luna dalla finestra
  const ms = new THREE.SpotLight(0x8aa6dc, 60, 40, 0.3, 0.6, 1.1); ms.position.set(-4.5, 13, -20); ms.target.position.set(-2, 0, 2); S.add(ms, ms.target); ms.castShadow = true; ms.shadow.mapSize.set(1024, 1024);
  return { scene: S, doorL, doorR, lap, screen, deskL, lapLight, out, lampSpot: lsp, hemi,
    update(tt, o = {}) { doorL.rotation.y = (o.closet ?? 0) * 1.6; doorR.rotation.y = -(o.closet2 ?? 0) * 1.6; lapLight.intensity = 8 * (o.lap ?? 1); } };
}

// ================================================================= BOSCO DI VALNERA
export function setForest() {
  const t = textures();
  const S = new THREE.Scene(); const bg = new THREE.Color(0x03050a); S.background = bg; S.fog = new THREE.FogExp2(0x0b1018, 0.042);
  const hemi = new THREE.HemisphereLight(0x2c3a58, 0x050403, 0.65); S.add(hemi);
  const mn = moon(S, 0.75, [-25, 70, -10], [0, 0, -15], 45, 2048);
  plane(220, 220, mat(0xffffff, { map: t.leaves, r: 1 }), 0, 0, -20, S, { rot: [-Math.PI / 2, 0, 0] });
  const path = plane(5, 90, mat(0x2a2218, { r: 1, op: 0.6 }), 0, 0.02, -15, S, { rot: [-Math.PI / 2, 0, 0.05] });
  const bm = mat(0xffffff, { map: t.bark, r: 0.95 }), r = seeded(77), trees = [];
  for (let i = 0; i < 95; i++) {
    let x = (r() - 0.5) * 90, z = 20 - r() * 100; if (Math.abs(x) < 4.5 + (z < -8 && z > -24 ? 5 : 0)) x += Math.sign(x || 1) * 8;
    const rad = 0.5 + r() * 0.6, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r() * 6; S.add(g);
    cyl(rad * 0.75, rad * 1.15, 40, bm, 0, 20, 0, g, { seg: 9 });
    for (let k = 0; k < 3; k++) { const b = new THREE.Group(); b.position.y = 6 + r() * 12; b.rotation.set(0, r() * 6, 0.8 + r() * 0.7); g.add(b); cyl(0.08, rad * 0.32, 4 + r() * 4, bm, 0, 2.5, 0, b, { seg: 6 }); }
    trees.push(g);
  }
  const rays = [];
  for (const [x, z, a] of [[-6, -14, 0.25], [7, -22, -0.2], [2, -4, 0.1]]) { const c = beamCone(4.5, 40, 0x9ab4e6, 0.03); c.position.set(x - 8, 38, z + 3); c.rotation.set(-0.15, 0, a); S.add(c); rays.push(c); }
  // telefoni appesi ai rami (radura tra z -6 e -24)
  const names = ['MAMMA', 'PAPÀ', 'SCONOSCIUTO', 'GIULIA', 'MARCO', 'CASA', 'NONNA', 'ELENA', 'SARA', 'LUCA', 'NINA', 'SCONOSCIUTO', 'DAVIDE', 'ANNA'];
  const scrTex = names.map(n => canvasTex(96, 180, (c) => { const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#2a3e66'); g.addColorStop(1, '#0c1426'); c.fillStyle = g; c.fillRect(0, 0, 96, 180); c.fillStyle = '#fff'; c.font = '20px Bebas'; c.textAlign = 'center'; c.fillText('03:17', 48, 24); c.fillStyle = '#3a4a6a'; c.beginPath(); c.arc(48, 70, 22, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '22px Bebas'; c.fillText(n, 48, 118); c.fillStyle = '#2ecc71'; c.beginPath(); c.arc(70, 156, 10, 0, 7); c.fill(); c.fillStyle = '#e5384a'; c.beginPath(); c.arc(26, 156, 10, 0, 7); c.fill(); }));
  const phones = [], r3 = seeded(88);
  for (let i = 0; i < 28; i++) {
    const x = (r3() - 0.5) * 18, z = -6 - r3() * 20, top = 12 + r3() * 5, y = 3.5 + r3() * 6;
    const g = new THREE.Group(); g.position.set(x, top, z); S.add(g);
    cyl(0.015, 0.015, top - y, basic(0x8a8a80, { op: 0.5 }), 0, -(top - y) / 2, 0, g, { cast: false, seg: 4 });
    const ph = new THREE.Group(); ph.position.y = -(top - y); g.add(ph);
    box(0.44, 0.86, 0.07, mat(0x0d0e12, { r: 0.3 }), 0, -0.43, 0, ph);
    const sm = new THREE.MeshStandardMaterial({ color: 0x050608, emissive: 0xffffff, emissiveMap: scrTex[i % scrTex.length], emissiveIntensity: 0 });
    const sc = plane(0.38, 0.76, sm, 0, -0.43, 0.04, ph, { recv: false }); const sc2 = plane(0.38, 0.76, sm, 0, -0.43, -0.04, ph, { rot: [0, Math.PI, 0], recv: false });
    const gl = glowSprite(0x9ab8ff, 2.2, ph, 0, -0.43, 0.1, 0);
    phones.push({ g, ph, sm, gl, ph0: r3() * 6, on: 0.4 + r3() * 1.6 });
  }
  // oggetti degli scomparsi
  const things = new THREE.Group(); S.add(things);
  const bp = new THREE.Group(); bp.position.set(-2.5, 0.6, -12); bp.rotation.set(0.2, 0.7, 1.35); things.add(bp);
  box(1.5, 1.7, 0.7, mat(0xb82020, { r: 0.85 }), 0, 0, 0, bp, { round: 0.2 }); box(1.1, 0.6, 0.3, mat(0x8a1818), 0, -0.4, 0.45, bp, { round: 0.1 });
  const coat = new THREE.Group(); coat.position.set(3.3, 5.6, -15.5); things.add(coat);
  cyl(0.03, 0.03, 1.2, basic(0x777), 0, 1.2, 0, coat);
  const ym = mat(0xf2c21b, { r: 0.55 }); box(1.7, 2.2, 0.6, ym, 0, -0.5, 0, coat, { round: 0.15 }); box(2.1, 1.0, 0.65, ym, 0, -2.0, 0, coat, { round: 0.15 });
  for (const s of [1, -1]) box(0.55, 1.9, 0.55, ym, s * 1.05, -0.6, 0, coat, { round: 0.12, rot: [0, 0, s * 0.12] }); box(1.1, 0.9, 0.9, ym, 0, 0.75, -0.2, coat, { round: 0.35 });
  const bike = new THREE.Group(); bike.position.set(4.5, 0.25, -9); bike.rotation.set(Math.PI / 2, 0, 0.4); things.add(bike);
  for (const x of [-1.4, 1.4]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.08, 8, 24), mat(0x111, { r: 0.6 })); w.position.x = x; w.castShadow = true; bike.add(w); }
  box(2.8, 0.12, 0.12, mat(0x2a6aaa, { m: 0.5, r: 0.4 }), 0, 0.5, 0, bike); box(0.12, 1.2, 0.12, mat(0x2a6aaa, { m: 0.5 }), 0.4, 0.2, 0, bike, { rot: [0, 0, 0.5] });
  const stump = cyl(0.9, 1.1, 1.4, bm, -4.5, 0.7, -17, things);
  const gl2 = new THREE.Group(); gl2.position.set(-4.5, 1.45, -17); things.add(gl2);
  for (const s of [1, -1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 16), mat(0x111, { m: 0.5 })); ring.rotation.x = Math.PI / 2 - 0.2; ring.position.x = s * 0.24; gl2.add(ring); }
  box(1.0, 0.45, 1.4, mat(0x3a2a1a), 1.2, 0.22, -19.5, things, { round: 0.15, rot: [0, 0.6, 0] });
  // botola del laboratorio (episodio 4) + berretto di Leo
  const hatch = new THREE.Group(); hatch.position.set(5, 0, -30); S.add(hatch);
  box(3.6, 0.3, 3.6, mat(0x2a2c2e, { m: 0.7, r: 0.5 }), 0, 0.12, 0, hatch);
  const lidTex = sign(['PROGETTO ECO', 'ACCESSO 3'], 256, 256, { bg: '#4a4f52', fg: '#d8c060', dirty: true, lh: 0.32, font: '58px Bebas' });
  const lid = new THREE.Group(); lid.position.set(0, 0.3, -1.6); hatch.add(lid);
  box(3.2, 0.18, 3.2, mat(0xffffff, { map: lidTex, m: 0.6, r: 0.5 }), 0, 0, 1.6, lid);
  cyl(0.08, 0.08, 1.2, mat(0x888, { m: 0.8 }), 0, 0.2, 2.8, lid, { rot: [0, 0, Math.PI / 2] });
  const hole = box(3.0, 0.05, 3.0, basic(0x000000), 0, 0.29, 0, hatch, { cast: false });
  const beanie = new THREE.Group(); beanie.position.set(2.4, 0.3, -27.6); beanie.rotation.set(0.3, 0.9, 0.2); S.add(beanie);
  box(1.42, 0.66, 1.32, mat(0xe0731c, { r: 0.95 }), 0, 0, 0, beanie, { round: 0.28 }); box(1.46, 0.3, 1.36, mat(0xc4611a, { r: 0.95 }), 0, -0.25, 0, beanie, { round: 0.1 });
  const dawnFog = new THREE.Color(0x5a6478), nightFog = new THREE.Color(0x0b1018), dawnBg = new THREE.Color(0x48506a), nightBg = new THREE.Color(0x03050a);
  return { scene: S, phones, things, coat, hatch, lid, beanie, hemi, moon: mn, rays, trees,
    update(tt, o = {}) {
      const ring = o.ring ?? 0;
      phones.forEach((P, i) => {
        P.g.rotation.z = Math.sin(tt * 0.7 + P.ph0) * 0.06; P.ph.rotation.y = Math.sin(tt * 0.5 + P.ph0) * 0.8;
        const k = ring * clamp((tt - (o.ring0 ?? 0) - P.on * 0.4) * 3) * (0.75 + 0.25 * Math.sin(tt * 9 + i));
        P.sm.emissiveIntensity = k * 1.2; P.gl.material.opacity = k * 0.5;
      });
      lid.rotation.x = -(o.lid ?? 0) * 1.9; hole.visible = (o.lid ?? 0) > 0.05;
      beanie.visible = o.beanie ?? false; hatch.visible = o.hatch ?? false;
      const d = o.dawn ?? 0;
      S.fog.color.copy(nightFog).lerp(dawnFog, d); S.fog.density = 0.042 - d * 0.02; bg.copy(nightBg).lerp(dawnBg, d);
      hemi.intensity = 0.42 + d * 1.1; hemi.color.set(d > 0 ? 0x8a90b0 : 0x2c3a58);
      mn.color.set(d > 0.3 ? 0xffb8a0 : 0x8aa6dc); mn.intensity = 0.75 + d * 0.6;
      rays.forEach(c => { c.material.opacity = 0.03 + d * 0.05; c.material.color.set(d > 0.3 ? 0xffd0b0 : 0x9ab4e6); });
      things.visible = o.things ?? true;
    } };
}

// ================================================================= LABORATORIO SOTTERRANEO (PROGETTO ECO)
export function setLab() {
  const t = textures();
  const S = new THREE.Scene(); S.background = new THREE.Color(0x010202); S.fog = new THREE.FogExp2(0x040706, 0.028);
  const hemi = new THREE.HemisphereLight(0x2a3a34, 0x080808, 0.5); S.add(hemi);
  const Z0 = 8, Z1 = -64;
  plane(12, Z0 - Z1, mat(0xffffff, { map: t.tiles, r: 0.55 }), 0, 0, (Z0 + Z1) / 2, S, { rot: [-Math.PI / 2, 0, 0] });
  const pm = mat(0xffffff, { map: t.panel, r: 0.8 });
  // pareti laterali a segmenti: aperture per le celle di vetro e per la camera di contenimento
  const wallSeg = (x, za, zb) => { const len = za - zb; if (len < 0.05) return; const tx = t.panel.clone(); tx.repeat.set(len / 4, 1.2); tx.needsUpdate = true;
    plane(len, 9, mat(0xffffff, { map: tx, r: 0.8 }), x, 4.5, (za + zb) / 2, S, { rot: [0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0] }); };
  const gapsL = [[-5, -11], [-19, -25], [-37, -43]], gapsR = [[-11, -17], [-33, -39], [-49.6, -56.4]];
  for (const [x, gaps] of [[-6, gapsL], [6, gapsR]]) { let z = Z0; for (const [ga, gb] of gaps) { wallSeg(x, z, ga); z = gb; } wallSeg(x, z, Z1); }
  plane(12, Z0 - Z1, mat(0x2a302c, { r: 0.9 }), 0, 9, (Z0 + Z1) / 2, S, { rot: [Math.PI / 2, 0, 0] });
  plane(12, 9, pm, 0, 4.5, Z0, S, { rot: [0, Math.PI, 0] });
  // tubi al neon
  const tubes = [], lights = [];
  for (let z = 4, i = 0; z > Z1 + 2; z -= 7, i++) {
    box(0.7, 0.2, 3.8, mat(0x3a3e3c, { m: 0.5 }), 0, 8.85, z, S, { cast: false });
    const tm = mat(0x000000, { e: 0xd8ffee, ei: 1.6 }); box(0.3, 0.14, 3.4, tm, 0, 8.7, z, S, { cast: false });
    tubes.push({ tm, z, seed: i * 1.7 + 0.3, gl: glowSprite(0xc8ffe8, 4, S, 0, 8.5, z, 0.35) });
  }
  for (let k = 0; k < 5; k++) { const L = new THREE.PointLight(0xc8ffe8, 34, 20, 1.4); L.position.set(0, 8.2, 0); S.add(L); lights.push(L); }
  // celle di vetro lungo il corridoio
  const glassM = new THREE.MeshStandardMaterial({ color: 0x9ad8c8, transparent: true, opacity: 0.12, roughness: 0.08, metalness: 0.1, depthWrite: false });
  const cells = [];
  for (const [s, z] of [[-1, -8], [1, -14], [-1, -22], [1, -36], [-1, -40]]) {
    const g = new THREE.Group(); g.position.set(s * 6, 0, z); S.add(g);
    box(0.4, 9, 0.5, mat(0x2a2e2c, { m: 0.6 }), 0, 4.5, 3, g); box(0.4, 9, 0.5, mat(0x2a2e2c, { m: 0.6 }), 0, 4.5, -3, g); box(0.4, 0.5, 6.4, mat(0x2a2e2c, { m: 0.6 }), 0, 7.2, 0, g);
    plane(6, 7, glassM, 0, 3.5, 0, g, { rot: [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0], recv: false });
    plane(6, 9, mat(0x1e2422, { map: t.concrete }), s * 6, 4.5, 0, g, { rot: [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0] });
    plane(6, 7, mat(0x1a1e1c), s * 3, 3.5, 3, g, { rot: [0, Math.PI, 0] }); plane(6, 7, mat(0x1a1e1c), s * 3, 3.5, -3, g);
    box(2.5, 0.8, 4.5, mat(0x3a3e3a), s * 4, 0.4, 0, g); cells.push(g);
  }
  // cartelli
  const eco = sign(['PROGETTO ECO'], 512, 128, { bg: '#c9c2a8', fg: '#2a2a2a', dirty: true, font: '96px Bebas' });
  plane(7, 1.75, mat(0xffffff, { map: eco }), -5.97, 6.3, -2, S, { rot: [0, Math.PI / 2, 0] });
  const sett = sign(['SETTORE 3  ►'], 512, 96, { bg: '#2a2a2a', fg: '#e6c040', font: '72px Bebas' });
  plane(4, 0.75, mat(0xffffff, { map: sett }), 5.97, 6.6, -26, S, { rot: [0, -Math.PI / 2, 0] });
  // scrivania con monitor e documenti (parete sinistra, z -28)
  const desk = new THREE.Group(); desk.position.set(-4.4, 0, -29); S.add(desk);
  box(3, 0.25, 6, mat(0x5a5e5c, { m: 0.4, r: 0.6 }), 0, 3.3, 0, desk); for (const z of [-2.7, 2.7]) box(2.8, 3.2, 0.2, mat(0x4a4e4c, { m: 0.4 }), 0, 1.6, z, desk);
  const monTex = canvasTex(256, 192, () => {}); const mons = [];
  for (const z of [-1.4, 1.4]) {
    const m = new THREE.Group(); m.position.set(-0.3, 3.45, z); m.rotation.y = Math.PI / 2; desk.add(m);
    box(2.2, 1.9, 1.9, mat(0xc8c2b0, { r: 0.7 }), 0, 0.95, -0.4, m, { round: 0.15 });
    const sc = plane(1.7, 1.3, new THREE.MeshBasicMaterial({ map: monTex, fog: false }), 0, 1.0, 0.57, m, { recv: false }); mons.push(sc);
  }
  const monLight = new THREE.PointLight(0x9affd8, 10, 10, 1.5); monLight.position.set(-2.2, 4.6, -29); S.add(monLight);
  const docTex = canvasTex(512, 680, (c) => { c.fillStyle = '#e6e0cc'; c.fillRect(0, 0, 512, 680); stains(c, 512, 680, 10, 91, '120,90,40', 0.3); c.fillStyle = '#1a1a1a'; c.textAlign = 'left';
    c.font = '40px Typer'; c.fillText('PROGETTO ECO', 40, 80); c.font = '26px Typer'; c.fillText('RISERVATO — SETTORE 3', 40, 120); c.fillRect(40, 140, 432, 3);
    c.font = '30px Typer'; c.fillText('SOGGETTO: "L\'IMITATORE"', 40, 200);
    ['Ascolta.', 'Impara.', 'Copia.'].forEach((s, i) => { c.font = '50px Typer'; c.fillText(s, 60, 290 + i * 66); });
    c.font = '28px Typer'; c.fillText('Le copie sono SPECULARI.', 40, 500); c.fillText('Non rispondere mai', 40, 560); c.fillText('a una voce nel buio.', 40, 600);
    c.strokeStyle = '#a01010'; c.lineWidth = 6; c.strokeRect(300, 20, 180, 70); c.fillStyle = '#a01010'; c.font = '40px Bebas'; c.textAlign = 'center'; c.fillText('CREATO QUI', 390, 70); });
  const doc = plane(1.5, 2.0, mat(0xffffff, { map: docTex, r: 0.9 }), -3.9, 3.44, -29.5, S, { rot: [-Math.PI / 2, 0, Math.PI / 2 + 0.15] });
  for (let k = 0; k < 5; k++) plane(1.3, 1.7, mat(0xd8d2c0, { r: 1 }), -3.8 + k * 0.05, 0.02 + k * 0.003, -25 - k * 1.3, S, { rot: [-Math.PI / 2, 0, k * 0.9] });
  // altoparlante
  const spk = new THREE.Group(); spk.position.set(5.6, 7.2, -46); S.add(spk);
  box(0.6, 1.2, 1.6, mat(0x3a3e3c, { m: 0.4 }), 0, 0, 0, spk, { round: 0.1 }); for (let k = 0; k < 5; k++) box(0.05, 0.08, 1.2, mat(0x111), -0.31, -0.4 + k * 0.2, 0, spk);
  // camera di contenimento (lato destro, z -50..-58)
  const cont = new THREE.Group(); cont.position.set(6, 0, -53); S.add(cont);
  const hz = sign([''], 256, 64, { bg: '#1a1a1a', stripes: true });
  box(0.5, 9, 0.6, mat(0xffffff, { map: hz }), 0, 4.5, 3.4, cont); box(0.5, 9, 0.6, mat(0xffffff, { map: hz }), 0, 4.5, -3.4, cont); box(0.5, 1.6, 7.4, mat(0x2a2e2c, { m: 0.6 }), 0, 8.2, 0, cont);
  plane(10, 9, mat(0x161a18, { map: t.concrete }), 10, 4.5, 0, cont, { rot: [0, -Math.PI / 2, 0] }); plane(10, 9, mat(0x161a18), 5, 4.5, 4, cont, { rot: [0, Math.PI, 0] }); plane(10, 9, mat(0x161a18), 5, 4.5, -4, cont);
  plane(10, 8, mat(0x202422), 5, 0.01, 0, cont, { rot: [-Math.PI / 2, 0, 0] });
  const contGlass = plane(6.4, 7.4, glassM, -0.05, 3.7, 0, cont, { rot: [0, -Math.PI / 2, 0], recv: false }); contGlass.visible = false;
  const shutter = box(0.3, 7.4, 6.4, mat(0x4a4e4c, { m: 0.7, r: 0.45, map: t.panel }), -0.1, 3.7 + 7.4, 0, cont);
  const contL = new THREE.PointLight(0xff3020, 0, 14, 1.4); contL.position.set(5, 7, -53); S.add(contL);
  const cs = sign(['CONTENIMENTO'], 512, 96, { bg: '#b01818', fg: '#f4f0e0', font: '76px Bebas' });
  plane(4.5, 0.85, mat(0xffffff, { map: cs }), 5.97, 8.2, -48.4, S, { rot: [0, -Math.PI / 2, 0] });
  const panel = new THREE.Group(); panel.position.set(5.8, 3.6, -48.8); S.add(panel);
  box(0.3, 1.4, 1.1, mat(0x2a2a2a, { m: 0.5 }), 0, 0, 0, panel); const btnM = mat(0x400000, { e: 0xff1010, ei: 0.6 }); cyl(0.32, 0.32, 0.25, btnM, -0.2, 0, 0, panel, { rot: [0, 0, Math.PI / 2] });
  // porta in fondo: STANZA 03:17, tastierino, luce rossa
  box(3.8, 9, 0.6, pm, -4.1, 4.5, Z1, S); box(3.8, 9, 0.6, pm, 4.1, 4.5, Z1, S); box(4.4, 1.8, 0.6, pm, 0, 8.1, Z1, S);   // vano porta 4.4 x 7.2
  const endDoor = new THREE.Group(); endDoor.position.set(-2.2, 3.6, Z1 + 0.35); S.add(endDoor);
  box(4.4, 7.2, 0.4, mat(0x5a605c, { m: 0.75, r: 0.4, map: t.panel }), 2.2, 0, 0, endDoor); box(0.5, 1.6, 0.2, mat(0x2a2a2a, { m: 0.8 }), 3.8, 0, 0.3, endDoor);
  const win = box(1.4, 0.9, 0.1, mat(0x050505, { r: 0.1 }), 2.2, 2, 0.22, endDoor, { cast: false });
  const st = sign(['STANZA 03:17'], 512, 110, { bg: '#d8d2bc', fg: '#9a1010', dirty: true, font: '96px Bebas' });
  plane(4.6, 1.0, mat(0xffffff, { map: st }), 0, 8.0, Z1 + 0.32, S);
  const red = new THREE.PointLight(0xff2010, 18, 14, 1.4); red.position.set(0, 8.6, Z1 + 1.2); S.add(red);
  const redBulb = box(0.6, 0.35, 0.35, mat(0x300000, { e: 0xff2010, ei: 1.5 }), 0, 8.85, Z1 + 0.5, S, { cast: false }); const redGl = glowSprite(0xff3020, 3, S, 0, 8.8, Z1 + 0.8, 0.6);
  const kp = canvasTex(128, 192, (c) => { c.fillStyle = '#151515'; c.fillRect(0, 0, 128, 192); c.fillStyle = '#0a2a14'; c.fillRect(12, 12, 104, 34); c.fillStyle = '#3cff8a'; c.font = '34px VT'; c.textAlign = 'center'; c.fillText('_ _ _ _', 64, 40);
    for (let i = 0; i < 9; i++) { c.fillStyle = '#3a3a3a'; c.fillRect(14 + (i % 3) * 36, 58 + Math.floor(i / 3) * 40, 28, 30); c.fillStyle = '#ddd'; c.font = '22px VT'; c.fillText(String(i + 1), 28 + (i % 3) * 36, 80 + Math.floor(i / 3) * 40); } });
  const keypad = plane(0.7, 1.05, mat(0xffffff, { map: kp, emap: kp, e: 0xffffff, ei: 0.4 }), 3.2, 4.2, Z1 + 0.32, S);
  // stanza 03:17 (dietro la porta): sedia, catene, segni sul muro, lampadina che oscilla
  const room = new THREE.Group(); room.position.set(0, 0, Z1 - 6); S.add(room);
  plane(12, 12, mat(0x2a2a28, { map: t.concrete }), 0, 0.01, 0, room, { rot: [-Math.PI / 2, 0, 0] });
  const tally = canvasTex(512, 256, (c) => { noiseFill(c, 512, 256, '#3c3c38', 0.2, 3000, 93, 1); c.strokeStyle = 'rgba(230,225,210,0.8)'; c.lineWidth = 5; let x = 30; for (let g = 0; g < 8; g++) { for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + k * 12, 60); c.lineTo(x + k * 12 + 3, 130); c.stroke(); } c.beginPath(); c.moveTo(x - 6, 120); c.lineTo(x + 46, 70); c.stroke(); x += 60; } c.font = '44px Typer'; c.fillStyle = 'rgba(230,225,210,0.8)'; c.fillText('12/10', 40, 210); });
  plane(12, 9, mat(0xffffff, { map: tally, r: 0.95 }), 0, 4.5, -6, room); for (const s of [-1, 1]) plane(12, 9, mat(0x2e2e2a, { map: t.concrete }), s * 6, 4.5, 0, room, { rot: [0, -s * Math.PI / 2, 0] });
  plane(12, 12, mat(0x1a1a18), 0, 9, 0, room, { rot: [Math.PI / 2, 0, 0] });
  const chair = new THREE.Group(); chair.position.set(0, 0, -2); room.add(chair); const cm = mat(0x3a3a3a, { m: 0.6, r: 0.5 });
  box(2, 0.2, 2, cm, 0, 2, 0, chair); box(2, 2.4, 0.2, cm, 0, 3.2, -0.9, chair); for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) box(0.15, 2, 0.15, cm, x, 1, z, chair);
  for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 6, 12), mat(0x6a6a66, { m: 0.8, r: 0.4 })); l.position.set(-2.4 + k * 0.32, 4.6 - Math.sin(k / 6 * Math.PI) * 0.8, -5.8); l.rotation.y = k % 2 ? Math.PI / 2 : 0; l.castShadow = true; room.add(l); }
  const bulbG = new THREE.Group(); bulbG.position.set(0, 9, -1); room.add(bulbG);
  cyl(0.02, 0.02, 2.4, mat(0x111), 0, -1.2, 0, bulbG, { cast: false }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), mat(0x000, { e: 0xffc070, ei: 2 })); bulb.position.y = -2.5; bulbG.add(bulb);
  const bulbL = new THREE.PointLight(0xffb060, 26, 16, 1.4); bulbL.position.y = -2.6; bulbG.add(bulbL); glowSprite(0xffb060, 2.5, bulbG, 0, -2.5, 0, 0.6);
  // scala a pioli verso la botola (inizio corridoio)
  for (let y = 1; y < 9; y += 0.9) box(2.2, 0.15, 0.15, mat(0x5a5a58, { m: 0.8 }), 0, y, Z0 - 0.3, S);
  for (const x of [-1.1, 1.1]) box(0.15, 9, 0.15, mat(0x5a5a58, { m: 0.8 }), x, 4.5, Z0 - 0.3, S);
  box(3.4, 0.1, 3.4, basic(0x000000), 0, 8.98, Z0 - 1.6, S, { cast: false });
  const dawnHole = new THREE.SpotLight(0xa8b8e0, 0, 20, 0.5, 0.6, 1.2); dawnHole.position.set(0, 12, Z0 - 1.6); dawnHole.target.position.set(0, 0, Z0 - 2); S.add(dawnHole, dawnHole.target);
  return { scene: S, tubes, lights, cells, mons, monTex, doc, docTex, endDoor, keypad, kp, red, redBulb, redGl, shutter, contL, contGlass, btnM, room, bulbG, bulbL, spk, panel, hemi, desk, chair, dawnHole, Z1,
    update(tt, o = {}) {
      const fl = o.flick ?? 0.3, power = o.power ?? 1, camZ = o.camZ ?? 0;
      tubes.forEach(tb => { const f = power * (fl > 0 ? (Math.abs(tb.z - camZ) < 30 ? lerpF(1, flicker(tt, 0.7 + fl, tb.seed), fl) : 1) : 1); tb.f = f; tb.tm.emissiveIntensity = 1.6 * f; tb.gl.material.opacity = 0.35 * f; });
      const near = [...tubes].sort((a, b) => Math.abs(a.z - camZ) - Math.abs(b.z - camZ)).slice(0, lights.length);
      lights.forEach((L, k) => { const tb = near[k]; L.position.z = tb.z; L.intensity = 34 * tb.f; });
      const rp = 0.6 + 0.4 * Math.sin(tt * 5); red.intensity = 18 * rp * (o.red ?? 1); redBulb.material.emissiveIntensity = 1.5 * rp; redGl.material.opacity = 0.6 * rp * (o.red ?? 1);
      endDoor.rotation.y = -(o.door ?? 0) * 1.7;
      shutter.position.y = 3.7 + 7.4 * (1 - (o.shutter ?? 0)); contL.intensity = (o.alarm ?? 0) * (0.5 + 0.5 * Math.sin(tt * 10)) * 30;
      bulbG.rotation.z = Math.sin(tt * 1.3) * 0.12; bulbG.rotation.x = Math.cos(tt * 1.1) * 0.08; bulbL.intensity = 26 * (o.bulb ?? 1);
      btnM.emissiveIntensity = 0.6 + (o.btn ?? 0) * 2;
      dawnHole.intensity = (o.hole ?? 0) * 80;
    } };
}
const lerpF = (a, b, k) => a + (b - a) * k;
