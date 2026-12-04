// IL PAESE DOVE I COMMENTI DIVENTANO REALTÀ — il mondo voxel: villaggio, castello, piscina, montagne, personaggi e creature
import { THREE, M, Merger, vbox, vgeo, avatar, instRig, pxTex, speckle, P, shade, seeded, makeSky, initFX, raw, mix, STYLE, wedgeGeo } from './vx_engine.js';
const RB = () => STYLE === 'rbx';
const PYR = new Map(); function pyrGeo(r, h, seg = 4) { const k = `${r},${h},${seg}`; if (!PYR.has(k)) { const g = new THREE.ConeGeometry(r, h, seg, 1); if (seg === 4) g.rotateY(Math.PI / 4); PYR.set(k, g); } return PYR.get(k); }
const SPH = new Map(); function sphGeo(r, sx = 1, sy = 1) { const k = `${r},${sx},${sy}`; if (!SPH.has(k)) { const g = new THREE.SphereGeometry(r, 14, 10); g.scale(sx, sy, sx); SPH.set(k, g); } return SPH.get(k); }
const CYL = new Map(); function cylGeo(r, h, seg = 12) { const k = `${r},${h},${seg}`; if (!CYL.has(k)) CYL.set(k, new THREE.CylinderGeometry(r, r, h, seg)); return CYL.get(k); }

// ---------------------------------------------------------------- edifici
export function house(mg, b, o = {}) {
  const w = o.w ?? 8, d = o.d ?? 7, h1 = o.h1 ?? 3.5, h2 = o.h2 ?? 3, wall = o.wall ?? 'stonebrick', up = o.upper ?? 'planks', roof = o.roof ?? 'roofred';
  mg.add('cobble', w + 0.6, 0.5, d + 0.6, 0, 0.25, 0, b);
  mg.add(wall, w, h1, d, 0, 0.5 + h1 / 2, 0, b);
  mg.add(up, w + 0.4, h2, d + 0.4, 0, 0.5 + h1 + h2 / 2, 0, b);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mg.add('log', 0.6, h1 + h2, 0.6, sx * (w / 2 + 0.05), 0.5 + (h1 + h2) / 2, sz * (d / 2 + 0.05), b);
  mg.add('log', w + 0.8, 0.45, 0.5, 0, 0.5 + h1, d / 2 + 0.2, b); mg.add('log', w + 0.8, 0.45, 0.5, 0, 0.5 + h1, -d / 2 - 0.2, b);
  const n = Math.ceil(w + 1.4);
  if (RB()) { const WW = w + 1.6; mg.add(roof, 0, 0, 0, 0, 0.5 + h1 + h2, 0, b, { geo: wedgeGeo(WW, WW * 0.42, d + 1.4) }); }
  else for (let k = 0; k < n; k++) { const ww = w + 1.6 - k; if (ww < 0.8) break; mg.add(roof, ww, 0.5, d + 1.4, 0, 0.5 + h1 + h2 + 0.25 + k * 0.5, 0, b); }
  mg.add('door', 1.4, 2.4, 0.15, 0, 0.5 + 1.2, d / 2 + 0.06, b, { mo: {} });
  for (const sx of [-1, 1]) {
    mg.add('window', 1.2, 1.2, 0.14, sx * w / 4 - (sx * 0.2), 0.5 + 1.9, d / 2 + 0.06, b, { mo: { e: 0xffffff, ei: 0.9 } });
    mg.add('window', 1.2, 1.2, 0.14, sx * w / 4, 0.5 + h1 + h2 / 2, d / 2 + 0.26, b, { mo: { e: 0xffffff, ei: 0.9 } });
    mg.add('flowerbed', 1.6, 0.4, 0.5, sx * w / 4 - (sx * 0.2), 0.5 + 1.1, d / 2 + 0.3, b);
    mg.add('window', 0.14, 1.2, 1.2, sx * (w / 2 + 0.26), 0.5 + h1 + h2 / 2, 0, b, { mo: { e: 0xffffff, ei: 0.9 } });
  }
  if (o.chimney) mg.add('cobble', 0.9, 3, 0.9, w / 4, 0.5 + h1 + h2 + 2.0, -d / 4, b);
}
export function tree(mg, x, z, s, r) {
  const h = 4 + s;
  if (RB()) { mg.add('log', 0, 0, 0, x, h / 2, z, null, { geo: cylGeo(0.45, h) }); mg.add('leaves', 0, 0, 0, x, h + 0.6, z, null, { geo: sphGeo(2.6, 1, 0.9) }); if (r() > 0.35) mg.add('leaves', 0, 0, 0, x + 1.4, h - 0.4, z + 0.8, null, { geo: sphGeo(1.7) }); mg.add('leaves', 0, 0, 0, x - 0.6, h + 2.0, z - 0.5, null, { geo: sphGeo(1.6) }); return; } mg.add('log', 1, h, 1, x, h / 2, z);
  mg.add('leaves', 5, 2.4, 5, x, h, z); mg.add('leaves', 3.4, 1.6, 3.4, x, h + 1.9, z); mg.add('leaves', 1.6, 1, 1.6, x, h + 3.1, z);
  if (r() > 0.4) mg.add('leaves', 2, 1.4, 2, x + 2.4, h - 0.6, z + 0.4);
}
export function stall(mg, b, cloth) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mg.add('log', 0.3, 3.2, 0.3, sx * 1.6, 1.6, sz * 1.0, b);
  mg.add('planks', 3.6, 0.9, 1.4, 0, 0.45, 0.3, b);
  for (let k = 0; k < 6; k++) mg.add(k % 2 ? 'wool' : cloth, 0.62, 0.25, 2.8, -1.55 + k * 0.62, 3.25, 0, b);
  const cols = ['red', 'yellow', 'red', 'hay']; for (let k = 0; k < 4; k++) mg.add(cols[k], 0.6, 0.4, 0.6, -1.2 + k * 0.8, 1.1, 0.4, b);
}
export function torchPost(mg, flames, x, z, h = 2.6) { mg.add('log', 0.3, h, 0.3, x, h / 2, z); mg.add('planks', 0.7, 0.2, 0.7, x, h, z); flames.add('flame', 0.4, 0.5, 0.4, x, h + 0.35, z, null, { mo: { e: 0xffffff, ei: 2.2 }, shadow: false }); }
export function clockTex() {
  return pxTex('clock', 32, 32, (x) => { P(x, 0, 0, '#3c2a19', 32, 32); P(x, 3, 3, '#f2ead6', 26, 26); P(x, 15, 6, '#222', 2, 10); P(x, 15, 15, '#222', 8, 2); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; P(x, 15 + Math.round(Math.sin(a) * 11), 15 - Math.round(Math.cos(a) * 11), '#222', 2, 2); } });
}
export function bannerTex(c1, c2) {
  return pxTex('ban' + c1 + c2, 8, 16, (x) => { speckle(x, 8, 16, c1, 0.12, 900); P(x, 2, 4, c2, 4, 4); P(x, 3, 9, c2, 2, 3); P(x, 0, 14, shade(c1, 0.7), 8, 2); });
}

// ---------------------------------------------------------------- mondo
export function buildWorld() {
  const scene = new THREE.Scene(); const S = {}; S.scene = scene;
  S.sky = makeSky(scene);
  scene.fog = new THREE.Fog(0xf0a070, 70, 330);
  S.sun = new THREE.DirectionalLight(0xffb070, 3); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  const sc = S.sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 1; sc.far = 400; S.sun.shadow.bias = -0.0006; S.sun.shadow.normalBias = 0.04;
  scene.add(S.sun, S.sun.target);
  S.hemi = new THREE.HemisphereLight(0xa9c4ff, 0x7a5a3a, 1.1); scene.add(S.hemi);
  S.amb = new THREE.AmbientLight(0xffffff, 0.15); scene.add(S.amb);
  S.torchL = [[-15, -15], [15, -15], [-15, 15], [15, 15]].map(([x, z]) => { const l = new THREE.PointLight(0xffa040, 0, 22, 1.3); l.position.set(x, 3.4, z); scene.add(l); return l; });
  S.flashL = new THREE.PointLight(0x7dff6a, 0, 60, 1.2); scene.add(S.flashL);
  S.goldL = new THREE.PointLight(0xffd060, 0, 120, 1.0); scene.add(S.goldL);

  // terreno, piazza, strade
  const mg = new Merger(), fl = new Merger();
  mg.add('grass', 600, 1, 600, 0, -0.5, 0);
  mg.add('cobble', 34, 0.12, 34, 0, 0.06, 0);
  mg.add('bricks', 6, 0.1, 70, 0, 0.05, 50); mg.add('bricks', 6, 0.1, 22, 0, 0.05, -27); mg.add('path', 30, 0.08, 5, 32, 0.04, 2); mg.add('path', 30, 0.08, 5, -32, 0.04, 2);
  for (let k = -17; k <= 17; k += 2) { mg.add('stonebrick', 1, 0.3, 1, k, 0.15, 17.5); mg.add('stonebrick', 1, 0.3, 1, k, 0.15, -17.5); mg.add('stonebrick', 1, 0.3, 1, 17.5, 0.15, k); mg.add('stonebrick', 1, 0.3, 1, -17.5, 0.15, k); }
  // case intorno alla piazza (tutte rivolte verso il centro)
  const HS = [
    [-23, -10, Math.PI / 2, { roof: 'roofred', chimney: true }], [-23, 3, Math.PI / 2, { roof: 'darkplanks', wall: 'cobble' }], [-23, 16, Math.PI / 2, { roof: 'roofred', wall: 'bricks' }],
    [23, 9, -Math.PI / 2, { roof: 'roofred', chimney: true }], [23, 21, -Math.PI / 2, { roof: 'darkplanks', wall: 'mossbrick' }],
    [-12, -23, 0, { roof: 'darkplanks', wall: 'mossbrick' }], [12, -23, 0, { roof: 'roofred', wall: 'bricks', chimney: true }],
    [-13, 25, Math.PI, { roof: 'roofblue' }], [13, 25, Math.PI, { roof: 'roofred', wall: 'cobble' }],
    [-36, -6, Math.PI / 2, { roof: 'darkplanks' }], [36, 30, -Math.PI / 2, { roof: 'roofblue', wall: 'cobble' }], [-30, 32, Math.PI * 0.75, { roof: 'roofred' }],
    [-40, 18, Math.PI / 2, { roof: 'darkplanks', wall: 'mossbrick' }], [-28, -27, Math.PI / 4, { roof: 'roofred' }], [-12, 45, Math.PI / 2, { roof: 'roofblue' }], [12, 45, -Math.PI / 2, { roof: 'darkplanks' }],
  ];
  for (const [x, z, ry, o] of HS) house(mg, { x, z, ry }, o);
  // municipio con torre dell'orologio
  const MB = { x: 24, z: -6, ry: -Math.PI / 2 }; house(mg, MB, { w: 11, d: 8, h1: 4.2, h2: 3.4, wall: 'stonebrick', upper: 'stonebrick', roof: 'roofblue' });
  mg.add('stonebrick', 3.4, 7, 3.4, 0, 12.5, 2.4, MB); if (RB()) mg.add('roofblue', 0, 0, 0, 0, 16 + 1.8, 2.4, MB, { geo: pyrGeo(3.0, 3.6, 4) }); else for (let k = 0; k < 5; k++) mg.add('roofblue', 4 - k * 0.8, 0.6, 4 - k * 0.8, 0, 16.3 + k * 0.6, 2.4, MB);
  S.clock = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ map: clockTex(), emissive: 0xffffff, emissiveMap: clockTex(), emissiveIntensity: 0.25 }));
  S.clock.position.set(MB.x - 4.12, 13.2, MB.z); S.clock.rotation.y = -Math.PI / 2; scene.add(S.clock);
  for (const dz of [-3.2, 3.2]) { const bn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 3), new THREE.MeshStandardMaterial({ map: bannerTex('#2f5fc8', '#f2c230'), side: THREE.DoubleSide })); bn.position.set(MB.x - 4.35, 6.4, MB.z + dz); bn.rotation.y = -Math.PI / 2; scene.add(bn); }
  // panchina del nonno, bancarelle, botti, fieno, aiuole
  mg.add('planks', 0.9, 0.22, 2.6, -9.6, 0.62, 6); for (const dz of [-1.1, 1.1]) mg.add('log', 0.6, 0.55, 0.3, -9.6, 0.28, 6 + dz); mg.add('planks', 0.18, 0.8, 2.6, -10.0, 1.1, 6);
  stall(mg, { x: 9, z: 11, ry: -0.4 }, 'red'); stall(mg, { x: -9, z: -10, ry: 0.5 }, 'blue'); stall(mg, { x: 10, z: -11, ry: -0.6 }, 'yellow');
  for (const [x, z] of [[-14, 11], [-13.2, 11.6], [14, -2], [-14.5, -3], [6, 15]]) mg.add('log', 0.9, 1.1, 0.9, x, 0.55, z);
  for (const [x, z] of [[15, 13], [15, 14.2], [-15, -13], [16.2, 13.6]]) mg.add('hay', 1.1, 1.1, 1.1, x, 0.55, z);
  for (const [x, z] of [[-17.8, -5], [-17.8, 9], [17.8, 4], [-6, -17.8], [6, -17.8]]) mg.add('flowerbed', 2.4, 0.5, 1, x, 0.25, z);
  // torce
  for (const [x, z] of [[-15, -15], [15, -15], [-15, 15], [15, 15], [-3.6, 24], [3.6, 24], [-3.6, 36], [3.6, 36], [-3.6, -20], [3.6, -20]]) torchPost(mg, fl, x, z);
  // recinti e alberi
  const r = seeded(77);
  for (let k = 0; k < 70; k++) { const a = r() * 6.283, d = 48 + r() * 50; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 6 && z > 0) continue; if (Math.abs(x) < 20 && z < -30 && z > -62) continue; if (x > 18 && z < -18 && Math.abs(x + z) < 26) continue; tree(mg, x, z, r() * 3 | 0, r); }
  for (let k = 0; k < 16; k++) { const a = r() * 6.283, d = 30 + r() * 12; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 6 && z > 0 || z < -30) continue; if (x > 10 && z < 0 && Math.abs(x + z) < 22) continue; tree(mg, x, z, 1, r); }
  // montagne voxel ad anello (più basse a nord: il gigante comparirà da dietro la cresta)
  const mr = seeded(5);
  if (RB()) {      // colline lisce stile terreno Roblox: coni a pochi lati, roccia in alto, neve sulle cime più alte
    for (const [rad, nseg, base] of [[118, 54, 0], [160, 46, 8], [200, 40, 16]]) for (let k = 0; k < nseg; k++) {
      const a = k / nseg * 6.283 + rad * 0.01, gx = Math.cos(a) * (rad + mr() * 10), gz = Math.sin(a) * (rad + mr() * 10); const north = gz < 0 ? Math.max(0, -Math.sin(a)) : 0;
      let h = 14 + base + (rad - 100) * 0.3 + 9 * Math.sin(a * 5 + 1) + 6 * Math.sin(a * 11 + 2) + mr() * 6 - north * 10 - 26 * Math.exp(-(((Math.atan2(gz, gx) + 0.785) / 0.32) ** 2)); h = Math.max(5, h);
      const R0 = h * 1.25 + 10; mg.add(h > 24 ? 'stone' : 'grass', 0, 0, 0, gx, h / 2 - 1, gz, null, { geo: pyrGeo(R0, h, 7), shadow: false });
      if (h > 30) mg.add('snow', 0, 0, 0, gx, h - (h * 0.22) / 2 - 1 + 0.05, gz, null, { geo: pyrGeo(R0 * 0.22 + 0.4, h * 0.22 + 0.1, 7), shadow: false });
    }
  } else
  for (let gx = -200; gx <= 200; gx += 8) for (let gz = -200; gz <= 200; gz += 8) {
    const d = Math.hypot(gx, gz); if (d < 100 || d > 205) continue;
    const a = Math.atan2(gz, gx); const north = gz < 0 ? Math.max(0, -Math.sin(a)) : 0;
    let h = 10 + (d - 100) * 0.35 + 9 * Math.sin(a * 5 + 1) + 6 * Math.sin(a * 11 + 2) + mr() * 5 - north * 10 - 24 * Math.exp(-(((a + 0.785) / 0.32) ** 2)); h = Math.max(4, Math.round(h / 2) * 2);
    mg.add('stone', 8, h, 8, gx, h / 2 - 1, gz, null, { shadow: false });
    mg.add(h > 30 ? 'snow' : h > 18 ? 'stone' : 'grass', 8.02, 1, 8.02, gx, h - 0.5, gz, null, { shadow: false });
  }
  mg.build(scene); S.flames = fl.build(scene);
  // nuvole voxel
  S.clouds = new THREE.Group(); scene.add(S.clouds); S.cloudMat = new THREE.MeshBasicMaterial({ color: 0xffc1a0, fog: false });
  const cr = seeded(19);
  for (let k = 0; k < 22; k++) { const g = new THREE.Group(); const a = cr() * 6.283, d = 140 + cr() * 260; g.position.set(Math.cos(a) * d, 80 + cr() * 50, Math.sin(a) * d); for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(RB() ? new THREE.SphereGeometry(1, 12, 8).scale(8 + cr() * 10, 3.2, 6 + cr() * 7) : new THREE.BoxGeometry(14 + cr() * 22, 4, 10 + cr() * 14), S.cloudMat); m.position.set(cr() * 20 - 10, 0, cr() * 14 - 7); g.add(m); } S.clouds.add(g); }

  // ------------------------------------------------ castello (emerge dal terreno)
  S.castle = new THREE.Group(); S.castle.position.set(0, -60, -50); scene.add(S.castle);
  const cm = new Merger(), cf = new Merger();
  const wallSeg = (x, z, w, d, h) => { cm.add('castle', w, h, d, x, h / 2, z); for (let k = 0; k < Math.max(w, d) / 2; k++) { const px = w > d ? x - w / 2 + 1 + k * 2 : x, pz = w > d ? z : z - d / 2 + 1 + k * 2; cm.add('castle', 1.2, 1.2, 1.2, px, h + 0.6, pz); } };
  wallSeg(-10, 9, 14, 2, 10); wallSeg(10, 9, 14, 2, 10); cm.add('castle', 6, 3, 2, 0, 8.5, 9); cm.add('darkplanks', 6, 7, 0.4, 0, 3.5, 9.6);
  wallSeg(-17, 0, 2, 18, 10); wallSeg(17, 0, 2, 18, 10); wallSeg(0, -9, 34, 2, 10);
  for (const [x, z] of [[-17, 9], [17, 9], [-17, -9], [17, -9]]) {
    cm.add('castle', 6.4, 22, 6.4, x, 11, z); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; cm.add('castle', 1.4, 1.4, 1.4, x + Math.cos(a) * 2.7, 22.7, z + Math.sin(a) * 2.7); }
    if (RB()) cm.add('roofblue', 0, 0, 0, x, 23.2 + 4.5, z, null, { geo: pyrGeo(5.4, 9, 4) }); else for (let k = 0; k < 6; k++) cm.add('roofblue', 7.2 - k * 1.2, 1.1, 7.2 - k * 1.2, x, 23.6 + k * 1.1, z);
    cm.add('log', 0.25, 4, 0.25, x, 31.5, z); cf.add('red', 2.4, 1.4, 0.12, x + 1.3, 32.6, z, null, { mo: {} });
    for (const yy of [8, 15]) cm.add('window', 1.2, 1.8, 0.2, x, yy, z + 3.25, null, { mo: { e: 0xffffff, ei: 1.1 } });
  }
  cm.add('castle', 16, 28, 11, 0, 14, -2); for (let k = 0; k < 8; k++) { cm.add('castle', 1.4, 1.4, 1.4, -7 + k * 2, 28.7, 3.5); cm.add('castle', 1.4, 1.4, 1.4, -7 + k * 2, 28.7, -7.5); }
  cm.add('castle', 7, 14, 7, 0, 35, -2); if (RB()) cm.add('roofblue', 0, 0, 0, 0, 42 + 5.5, -2, null, { geo: pyrGeo(6.2, 11, 4) }); else for (let k = 0; k < 7; k++) cm.add('roofblue', 8 - k * 1.25, 1.3, 8 - k * 1.25, 0, 42.6 + k * 1.3, -2);
  cm.add('log', 0.3, 6, 0.3, 0, 54, -2); cf.add('yellow', 3.4, 2, 0.14, 1.8, 55.6, -2, null, { mo: {} });
  for (const x of [-5, 0, 5]) for (const y of [12, 19, 25]) cm.add('window', 1.4, 2, 0.2, x, y, 3.55, null, { mo: { e: 0xffffff, ei: 1.1 } });
  for (const x of [-9, 9]) cf.add('red', 2.2, 6, 0.14, x, 6.5, 10.1, null, { mo: {} });
  cm.build(S.castle); cf.build(S.castle);

  // ------------------------------------------------ piscina (compare al centro della piazza)
  S.pool = new THREE.Group(); S.pool.position.set(0, 0, -4); scene.add(S.pool);
  for (const [x, z, w, d] of [[0, 4, 11, 1], [0, -4, 11, 1], [-5, 0, 1, 7], [5, 0, 1, 7]]) vbox(w, 0.9, d, M('quartz'), x, 0.45, z, S.pool);
  S.waterTex = pxTex('water', 16, 16, (x) => { speckle(x, 16, 16, '#2f8ee6', 0.22, 146); const r2 = seeded(9); for (let k = 0; k < 10; k++) P(x, r2() * 16 | 0, r2() * 16 | 0, '#8fd0ff', 2, 1); });
  S.water = new THREE.Mesh(vgeo(9, 0.6, 7), new THREE.MeshStandardMaterial({ map: S.waterTex, roughness: 0.15, metalness: 0.1, emissive: 0x1a5aa0, emissiveIntensity: 0.4, transparent: true, opacity: 0.92 }));
  S.water.position.y = 0.45; S.pool.add(S.water);
  vbox(0.8, 0.25, 3, M('planks'), 3.6, 1.0, 4.6, S.pool); for (const [x, z] of [[-1.4, -1.2]]) { const ring = new THREE.Group(); ring.position.set(x, 0.85, z); S.pool.add(ring); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; vbox(k % 2 ? 0.3 : 1.2, 0.25, k % 2 ? 1.2 : 0.3, M(k % 2 ? 'wool' : 'red'), Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45, ring); } S.floatRing = ring; }

  // ------------------------------------------------ personaggi
  S.leo = avatar({ style: 'leo', skin: '#e2ae80', hair: '#6b4426', shirt: '#3aa34a', pants: '#262a35', shoes: '#3a2a1e', eye: '#3b7a3b', phone: true, seed: 1 });
  S.nonno = avatar({ style: 'nonno', skin: '#d9a27a', hair: '#e9e9e9', brow: '#f4f4f4', shirt: '#7a5232', sleeve: '#6a4628', pants: '#4a3424', shoes: '#2e2016', eye: '#5a3a22', staff: true, seed: 2, scale: 0.96 });
  S.sindaco = avatar({ style: 'sindaco', skin: '#e8b48c', hair: '#2a1d14', shirt: '#2b56c9', pants: '#1d2f6e', shoes: '#141414', eye: '#3a2a1a', seed: 3, bw: 0.56, bd: 0.32 });
  const VC = [['#c6382c', '#e2ae80', '#4a3020', { apron: true }], ['#f2c230', '#c98e66', '#222'], ['#8a4fc8', '#f0c8a0', '#c98a3a', { strawhat: true }], ['#2fa6a0', '#8a5a3c', '#1a1a1a'],
    ['#e8702a', '#e2ae80', '#7a2a2a', { hood: '#5a3a22' }], ['#d04a8a', '#f0c8a0', '#e0c060'], ['#4a7a2a', '#c98e66', '#3a2a1a', { strawhat: true }], ['#2f5fc8', '#e2ae80', '#a0522d'],
    ['#9a2a2a', '#8a5a3c', '#111', { hood: '#3a2a4a' }], ['#c8a040', '#f0c8a0', '#5a3a22', { apron: true }]];
  S.vill = VC.map(([shirt, skin, hair, extra], i) => avatar(Object.assign({ style: 'vill', outfit: 'vill', shirt, skin, hair, pants: shade(shirt, 0.45), shoes: '#2e2016', eye: '#3a2a1a', seed: 10 + i }, extra || {})));
  for (const A of [S.leo, S.nonno, S.sindaco, ...S.vill]) scene.add(A.root);

  // il gigante: alto quanto le torri del castello
  S.giant = avatar({ style: 'giant', skin: '#5b616d', hair: '#5b616d', shirt: '#4d535e', sleeve: '#4d535e', pants: '#3b3f48', shoes: '#2b2e35', scale: 12.5, bw: 0.64, bd: 0.38, arm: 0.95, limb: 0.28, head: 0.52, glow: true, seed: 4 });
  scene.add(S.giant.root);
  S.aura = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 60, 32, 1, true), new THREE.MeshBasicMaterial({ map: pxTex('aura', 4, 64, (x) => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,200,60,0)'); g.addColorStop(0.45, 'rgba(255,200,80,0.55)'); g.addColorStop(0.9, 'rgba(255,215,110,0.8)'); g.addColorStop(1, 'rgba(255,215,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); }),
    transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  scene.add(S.aura);

  // draghetto rosso
  S.dragon = makeDragon(); scene.add(S.dragon.root);

  // pecore (100)
  const wool = M('wool'), face = new THREE.MeshStandardMaterial({ map: pxTex('sheepface', 8, 8, (x) => { speckle(x, 8, 8, '#e8d6c0', 0.08, 700); P(x, 1, 3, '#fff', 2, 1); P(x, 5, 3, '#fff', 2, 1); P(x, 2, 3, '#222'); P(x, 5, 3, '#222'); P(x, 3, 5, '#e89a9a', 2, 1); P(x, 0, 0, '#f4f2ec', 8, 2); }), roughness: 0.9 });
  const sheepHead = [wool, wool, wool, wool, face, wool], legM = new THREE.MeshStandardMaterial({ color: 0xd8c4ae, roughness: 0.9 });
  S.sheep = instRig([
    { name: 'body', geo: [0.95, 0.75, 1.3], mat: wool, pivot: [0, 0.88, 0] },
    { name: 'head', geo: [0.52, 0.52, 0.5], off: [0, 0.05, 0.2], mat: sheepHead, pivot: [0, 1.08, 0.62] },
    { name: 'leg', geo: [0.22, 0.55, 0.22], off: [0, -0.27, 0], mat: legM, mult: 4, pivots: [[0.28, 0.55, 0.42], [-0.28, 0.55, 0.42], [0.28, 0.55, -0.42], [-0.28, 0.55, -0.42]] },
  ], 100, scene);

  // cavalieri (40)
  const armor = pxTex('armor', 16, 24, (x) => { speckle(x, 16, 24, '#b8bcc6', 0.12, 710); P(x, 3, 2, '#b3241f', 10, 20); P(x, 7, 5, '#f4f4f4', 2, 11); P(x, 4, 8, '#f4f4f4', 8, 2); P(x, 0, 14, '#5a4a3a', 16, 2); });
  const helm = pxTex('helm', 16, 16, (x) => { speckle(x, 16, 16, '#c3c7d1', 0.1, 711); P(x, 2, 7, '#1a1a1e', 12, 2); P(x, 7, 9, '#1a1a1e', 2, 4); P(x, 0, 15, '#8a8e98', 16, 1); });
  const helmSide = pxTex('helms', 8, 8, (x) => speckle(x, 8, 8, '#c3c7d1', 0.1, 712));
  const metal = new THREE.MeshStandardMaterial({ map: helmSide, roughness: 0.45, metalness: 0.5 });
  const helmM = [metal, metal, metal, metal, new THREE.MeshStandardMaterial({ map: helm, roughness: 0.45, metalness: 0.5 }), metal];
  const armorM = new THREE.MeshStandardMaterial({ map: armor, roughness: 0.6, metalness: 0.3 });
  S.knights = instRig([
    { name: 'legL', geo: [0.25, 0.75, 0.25], off: [0, -0.375, 0], mat: metal, pivot: [0.125, 0.75, 0] },
    { name: 'legR', geo: [0.25, 0.75, 0.25], off: [0, -0.375, 0], mat: metal, pivot: [-0.125, 0.75, 0] },
    { name: 'body', geo: [0.52, 0.75, 0.3], off: [0, 0.375, 0], mat: armorM, pivot: [0, 0.75, 0] },
    { name: 'armL', geo: [0.25, 0.75, 0.25], off: [0, -0.25, 0], mat: metal, pivot: [0.385, 1.375, 0] },
    { name: 'armR', geo: [0.25, 0.75, 0.25], off: [0, -0.25, 0], mat: metal, pivot: [-0.385, 1.375, 0] },
    { name: 'head', geo: [0.54, 0.54, 0.54], off: [0, 0.27, 0], mat: helmM, pivot: [0, 1.5, 0] },
    { name: 'plume', geo: [0.12, 0.35, 0.5], off: [0, 0.7, -0.05], mat: new THREE.MeshStandardMaterial({ color: 0xc8262c, roughness: 0.8 }), pivot: [0, 1.5, 0] },
    { name: 'spear', geo: [0.08, 2.8, 0.08], off: [0, 0.6, 0.2], mat: M('log'), pivot: [-0.385, 0.95, 0] },
    { name: 'tip', geo: [0.16, 0.4, 0.06], off: [0, 2.15, 0.2], mat: metal, pivot: [-0.385, 0.95, 0] },
    { name: 'shield', geo: [0.6, 0.75, 0.08], off: [0, -0.3, 0.2], mat: new THREE.MeshStandardMaterial({ map: pxTex('shield', 8, 10, (x) => { speckle(x, 8, 10, '#2f5fc8', 0.12, 713); P(x, 3, 1, '#f2c230', 2, 8); P(x, 1, 4, '#f2c230', 6, 2); P(x, 0, 0, '#9aa0aa', 8, 1); }), roughness: 0.6 }), pivot: [0.52, 1.375, 0] },
  ], 40, scene);

  // sciame di draghi lontani (sagome alate)
  const silM = new THREE.MeshLambertMaterial({ color: 0x2a0f14, emissive: 0x1a0306 });
  S.swarm = instRig([
    { name: 'body', geo: [1.3, 0.8, 2.6], mat: silM, pivot: [0, 0, 0], cast: false },
    { name: 'head', geo: [0.7, 0.6, 1.0], off: [0, 0.2, 0.5], mat: silM, pivot: [0, 0.2, 1.4], cast: false },
    { name: 'tail', geo: [0.4, 0.35, 2.2], off: [0, 0, -1.1], mat: silM, pivot: [0, 0, -1.3], cast: false },
    { name: 'wingL', geo: [3.2, 0.12, 1.6], off: [1.6, 0, 0], mat: silM, pivot: [0.6, 0.3, 0.2], cast: false },
    { name: 'wingR', geo: [3.2, 0.12, 1.6], off: [-1.6, 0, 0], mat: silM, pivot: [-0.6, 0.3, 0.2], cast: false },
  ], 420, scene);
  initFX(scene);
  return S;
}

// ---------------------------------------------------------------- draghetto rosso (simpatico, occhi grandi)
function makeDragon() {
  const D = { root: new THREE.Group() }; D.root.scale.setScalar(1.25);
  const scale = pxTex('dscale', 16, 16, (x) => { speckle(x, 16, 16, '#d63a2c', 0.14, 720); for (let j = 0; j < 16; j += 4) for (let i = (j / 4 % 2) * 2; i < 16; i += 4) P(x, i, j + 3, '#a8261c', 3, 1); });
  const belly = pxTex('dbelly', 16, 16, (x) => { speckle(x, 16, 16, '#f2c84a', 0.12, 721); for (let j = 2; j < 16; j += 4) P(x, 0, j, '#d8a830', 16, 1); });
  const faceT = pxTex('dface', 16, 16, (x) => { speckle(x, 16, 16, '#d63a2c', 0.12, 722); P(x, 1, 4, '#ffffff', 5, 5); P(x, 10, 4, '#ffffff', 5, 5); P(x, 3, 5, '#1a1a1a', 3, 4); P(x, 11, 5, '#1a1a1a', 3, 4); P(x, 4, 5, '#ffffff'); P(x, 12, 5, '#ffffff'); P(x, 1, 2, '#8a1a12', 5, 1); P(x, 10, 2, '#8a1a12', 5, 1); });
  const snoutT = pxTex('dsnout', 16, 16, (x) => { speckle(x, 16, 16, '#d63a2c', 0.12, 723); P(x, 3, 4, '#3a0a08', 2, 2); P(x, 11, 4, '#3a0a08', 2, 2); P(x, 2, 12, '#3a0a08', 12, 1); P(x, 4, 13, '#ffffff', 1, 2); P(x, 11, 13, '#ffffff', 1, 2); });
  const sm = new THREE.MeshStandardMaterial({ map: scale, roughness: 0.7 }), bm = new THREE.MeshStandardMaterial({ map: belly, roughness: 0.7 });
  const fm = new THREE.MeshStandardMaterial({ map: faceT, roughness: 0.7 }), snm = new THREE.MeshStandardMaterial({ map: snoutT, roughness: 0.7 });
  const wing = new THREE.MeshStandardMaterial({ color: 0xff8a3a, roughness: 0.8, side: THREE.DoubleSide }), horn = new THREE.MeshStandardMaterial({ color: 0xf2e6c8, roughness: 0.7 });
  const add = (g, w, h, d, m, x, y, z) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; g.add(me); return me; };
  D.body = new THREE.Group(); D.root.add(D.body);
  add(D.body, 0.7, 0.62, 1.0, [sm, sm, sm, bm, bm, sm], 0, 0, 0);
  D.neck = new THREE.Group(); D.neck.position.set(0, 0.2, 0.45); D.body.add(D.neck); add(D.neck, 0.34, 0.34, 0.5, sm, 0, 0.12, 0.15).rotation.x = -0.5;
  D.head = new THREE.Group(); D.head.position.set(0, 0.4, 0.42); D.neck.add(D.head);
  add(D.head, 0.6, 0.52, 0.56, [sm, sm, sm, sm, fm, sm], 0, 0.06, 0); D.snout = add(D.head, 0.4, 0.28, 0.36, [sm, sm, sm, sm, snm, sm], 0, -0.06, 0.42);
  for (const s of [-1, 1]) { const h = add(D.head, 0.09, 0.26, 0.09, horn, s * 0.18, 0.42, -0.12); h.rotation.x = -0.4; }
  for (let k = 0; k < 4; k++) add(D.body, 0.1, 0.16, 0.12, horn, 0, 0.38, 0.3 - k * 0.24);
  D.wings = [];
  for (const s of [1, -1]) {
    const w1 = new THREE.Group(); w1.position.set(s * 0.33, 0.22, 0.05); D.body.add(w1); add(w1, 0.8, 0.04, 0.62, wing, s * 0.4, 0, 0); add(w1, 0.8, 0.08, 0.08, sm, s * 0.4, 0.02, 0.3);
    const w2 = new THREE.Group(); w2.position.set(s * 0.8, 0, 0); w1.add(w2); add(w2, 0.65, 0.035, 0.5, wing, s * 0.32, 0, -0.04); add(w2, 0.65, 0.07, 0.07, sm, s * 0.32, 0.02, 0.24);
    D.wings.push([w1, w2, s]);
  }
  D.tail = []; let par = D.body, z0 = -0.5;
  for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.set(0, k ? 0 : -0.05, z0); par.add(g); add(g, 0.3 - k * 0.07, 0.28 - k * 0.06, 0.5, sm, 0, 0, -0.25); D.tail.push(g); par = g; z0 = -0.5; }
  add(par, 0.34, 0.08, 0.3, horn, 0, 0, -0.62);
  for (const [x, z] of [[0.22, 0.32], [-0.22, 0.32], [0.22, -0.32], [-0.22, -0.32]]) add(D.body, 0.16, 0.32, 0.16, sm, x, -0.42, z);
  return D;
}
export function poseDragon(D, p) {
  const t = p.t; D.root.visible = p.visible ?? true; D.root.position.set(p.x, p.y + Math.sin(t * 3.1) * 0.12, p.z); D.root.rotation.set(p.pitch ?? 0, p.ry ?? 0, p.roll ?? 0);
  if (p.scale) D.root.scale.setScalar(1.25 * p.scale); else D.root.scale.setScalar(1.25);
  const fl = p.flap ?? 1, a = Math.sin(t * 13 * (p.rate ?? 1)) * 0.75 * fl;
  for (const [w1, w2, s] of D.wings) { w1.rotation.z = s * (a + 0.15); w2.rotation.z = s * (a * 0.6 + 0.1); }
  D.tail.forEach((g, k) => { g.rotation.y = Math.sin(t * 2.4 - k * 0.7) * 0.35; g.rotation.x = -0.12; });
  D.head.rotation.set(p.headP ?? 0, p.headY ?? 0, 0); D.neck.rotation.x = p.neckP ?? 0;
}
