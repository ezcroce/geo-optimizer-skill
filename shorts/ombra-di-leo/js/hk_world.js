// IL PAESE HACKERATO — il mondo (stile Roblox): il villaggio di «Il paese dei commenti» con gli edifici separati
// (così il Glitch può cancellarli uno per uno), il Vuoto (baseplate grigio infinito), la sala del trono con la console admin,
// gli oggetti che fluttuano, la lava, i personaggi (Leo, Mia, Tommi/il Glitch, Nonno, Sindaco, paesani), i cloni e il Glitch gigante.
import { THREE, M, Merger, avatar, makeSky, initFX, shade, seeded, wedgeGeo } from './vx_engine.js';
import { house, tree, stall, torchPost, clockTex, bannerTex } from './vx_world.js';

export const VOID = [-1000, 0, 0], HALL = [1000, 0, 0];
const PYR = new Map(); function pyrGeo(r, h, seg = 4) { const k = `${r},${h},${seg}`; if (!PYR.has(k)) { const g = new THREE.ConeGeometry(r, h, seg, 1); if (seg === 4) g.rotateY(Math.PI / 4); PYR.set(k, g); } return PYR.get(k); }
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// torre dell'orologio (origine alla base del corpo della torre; full = con il basamento fino a terra, per il Vuoto)
function makeTower(full) {
  const g = new THREE.Group(), m = new Merger();
  if (full) m.add('stonebrick', 3.4, 9, 3.4, 0, 4.5, 0);
  m.add('stonebrick', 3.4, 7, 3.4, 0, 12.5, 0); m.add('roofblue', 0, 0, 0, 0, 16 + 1.8, 0, null, { geo: pyrGeo(3.0, 3.6, 4) });
  m.add('log', 3.7, 0.35, 3.7, 0, 9.2, 0); m.add('log', 3.7, 0.35, 3.7, 0, 15.9, 0);
  m.build(g);
  const ck = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ map: clockTex(), emissive: 0xffffff, emissiveMap: clockTex(), emissiveIntensity: 0.25 }));
  ck.position.set(0, 13.2, 1.72); g.add(ck); g.userData.clock = ck;
  return g;
}

export function buildWorld(o = {}) {
  const scene = new THREE.Scene(); const S = { o }; S.scene = scene;
  S.sky = makeSky(scene);
  scene.fog = new THREE.Fog(0xf0a070, 70, 330);
  S.sun = new THREE.DirectionalLight(0xffb070, 3); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  const sc = S.sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 1; sc.far = 400; S.sun.shadow.bias = -0.0006; S.sun.shadow.normalBias = 0.04;
  scene.add(S.sun, S.sun.target);
  S.hemi = new THREE.HemisphereLight(0xa9c4ff, 0x7a5a3a, 1.1); scene.add(S.hemi);
  S.amb = new THREE.AmbientLight(0xffffff, 0.15); scene.add(S.amb);
  S.torchL = [[-15, -15], [15, -15], [-15, 15], [15, 15]].map(([x, z]) => { const l = new THREE.PointLight(0xffa040, 0, 22, 1.3); l.position.set(x, 3.4, z); scene.add(l); return l; });
  S.fxL = new THREE.PointLight(0x3af0ff, 0, 60, 1.2); scene.add(S.fxL);       // luce degli effetti (comandi, cancellazioni)
  S.fxL2 = new THREE.PointLight(0xff3aa8, 0, 60, 1.2); scene.add(S.fxL2);
  S.lavaL = new THREE.PointLight(0xff5a1a, 0, 40, 1.1); S.lavaL.position.set(0, 3, 0); scene.add(S.lavaL);

  // ------------------------------------------------ villaggio (parti fisse)
  const mg = new Merger(), fl = new Merger();
  mg.add('grass', 600, 1, 600, 0, -0.5, 0);
  mg.add('cobble', 34, 0.12, 34, 0, 0.06, 0);
  mg.add('bricks', 6, 0.1, 70, 0, 0.05, 50); mg.add('bricks', 6, 0.1, 22, 0, 0.05, -27); mg.add('path', 30, 0.08, 5, 32, 0.04, 2); mg.add('path', 30, 0.08, 5, -32, 0.04, 2);
  for (let k = -17; k <= 17; k += 2) { mg.add('stonebrick', 1, 0.3, 1, k, 0.15, 17.5); mg.add('stonebrick', 1, 0.3, 1, k, 0.15, -17.5); mg.add('stonebrick', 1, 0.3, 1, 17.5, 0.15, k); mg.add('stonebrick', 1, 0.3, 1, -17.5, 0.15, k); }
  // panchina del nonno, bancarelle, aiuole, torce
  mg.add('planks', 0.9, 0.22, 2.6, -9.6, 0.62, 6); for (const dz of [-1.1, 1.1]) mg.add('log', 0.6, 0.55, 0.3, -9.6, 0.28, 6 + dz); mg.add('planks', 0.18, 0.8, 2.6, -10.0, 1.1, 6);
  stall(mg, { x: 9, z: 11, ry: -0.4 }, 'red'); stall(mg, { x: -9, z: -10, ry: 0.5 }, 'blue'); stall(mg, { x: 10, z: -11, ry: -0.6 }, 'yellow');
  for (const [x, z] of [[-17.8, -5], [-17.8, 9], [17.8, 4], [-6, -17.8], [6, -17.8]]) mg.add('flowerbed', 2.4, 0.5, 1, x, 0.25, z);
  for (const [x, z] of [[-15, -15], [15, -15], [-15, 15], [15, 15], [-3.6, 24], [3.6, 24], [-3.6, 36], [3.6, 36], [-3.6, -20], [3.6, -20]]) torchPost(mg, fl, x, z);
  // fontana al centro della piazza (riferimento visivo costante)
  mg.add('stonebrick', 5, 0.8, 5, 0, 0.4, 0); mg.add('water', 4.2, 0.1, 4.2, 0, 0.78, 0, null, { mo: { e: 0x1a5aa0, ei: 0.4 } }); mg.add('stonebrick', 0.9, 2.2, 0.9, 0, 1.5, 0); mg.add('quartz', 1.6, 0.3, 1.6, 0, 2.6, 0);
  const r = seeded(77);
  for (let k = 0; k < 70; k++) { const a = r() * 6.283, d = 48 + r() * 50; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 6 && z > 0) continue; if (Math.abs(x) < 26 && z < -30 && z > -66) continue; tree(mg, x, z, r() * 2, r); }
  for (let k = 0; k < 16; k++) { const a = r() * 6.283, d = 30 + r() * 12; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 6 && z > 0 || z < -28) continue; tree(mg, x, z, 1, r); }
  const mr = seeded(5);
  for (const [rad, nseg, base] of [[118, 54, 0], [160, 46, 8], [200, 40, 16]]) for (let k = 0; k < nseg; k++) {
    const a = k / nseg * 6.283 + rad * 0.01, gx = Math.cos(a) * (rad + mr() * 10), gz = Math.sin(a) * (rad + mr() * 10);
    let h = 14 + base + (rad - 100) * 0.3 + 9 * Math.sin(a * 5 + 1) + 6 * Math.sin(a * 11 + 2) + mr() * 6; h = Math.max(5, h);
    const R0 = h * 1.25 + 10; mg.add(h > 24 ? 'stone' : 'grass', 0, 0, 0, gx, h / 2 - 1, gz, null, { geo: pyrGeo(R0, h, 7), shadow: false });
    if (h > 30) mg.add('snow', 0, 0, 0, gx, h - (h * 0.22) / 2 - 1 + 0.05, gz, null, { geo: pyrGeo(R0 * 0.22 + 0.4, h * 0.22 + 0.1, 7), shadow: false });
  }
  mg.build(scene); S.flames = fl.build(scene);
  // nuvole
  S.clouds = new THREE.Group(); scene.add(S.clouds); S.cloudMat = new THREE.MeshBasicMaterial({ color: 0xffc1a0, fog: false });
  const cr = seeded(19);
  for (let k = 0; k < 22; k++) { const g = new THREE.Group(); const a = cr() * 6.283, d = 140 + cr() * 260; g.position.set(Math.cos(a) * d, 80 + cr() * 50, Math.sin(a) * d); for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), S.cloudMat); m.scale.set(14 + cr() * 10, 5 + cr() * 3, 9 + cr() * 6); m.position.set((j - 1.5) * 12, cr() * 3, cr() * 8); g.add(m); } S.clouds.add(g); }

  // ------------------------------------------------ case (ognuna nel suo gruppo: si possono cancellare e ripristinare)
  const HS = [
    [-23, -10, Math.PI / 2, { roof: 'roofred', chimney: true }], [-23, 3, Math.PI / 2, { roof: 'darkplanks', wall: 'cobble' }], [-23, 16, Math.PI / 2, { roof: 'roofred', wall: 'bricks' }],
    [23, 9, -Math.PI / 2, { roof: 'roofred', chimney: true }], [23, 21, -Math.PI / 2, { roof: 'darkplanks', wall: 'mossbrick' }],
    [-12, -23, 0, { roof: 'darkplanks', wall: 'mossbrick' }], [12, -23, 0, { roof: 'roofred', wall: 'bricks', chimney: true }],
    [-13, 25, Math.PI, { roof: 'roofblue' }], [13, 25, Math.PI, { roof: 'roofred', wall: 'cobble' }],
    [-36, -6, Math.PI / 2, { roof: 'darkplanks' }], [36, 30, -Math.PI / 2, { roof: 'roofblue', wall: 'cobble' }], [-30, 32, Math.PI * 0.75, { roof: 'roofred' }],
    [-40, 18, Math.PI / 2, { roof: 'darkplanks', wall: 'mossbrick' }], [-28, -27, Math.PI / 4, { roof: 'roofred' }], [-12, 45, Math.PI / 2, { roof: 'roofblue' }], [12, 45, -Math.PI / 2, { roof: 'darkplanks' }],
    [24, -6, -Math.PI / 2, { w: 11, d: 8, h1: 4.2, h2: 3.4, wall: 'stonebrick', upper: 'stonebrick', roof: 'roofblue', mb: true }],
  ];
  S.houses = HS.map(([x, z, ry, oo]) => {
    const g = new THREE.Group(), m = new Merger(); house(m, { x: 0, z: 0, ry: 0 }, oo); m.build(g); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    if (oo.mb) for (const dz of [-3.2, 3.2]) { const bn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 3), new THREE.MeshStandardMaterial({ map: bannerTex('#2f5fc8', '#f2c230'), side: THREE.DoubleSide })); bn.position.set(dz, 6.4, 4.35); g.add(bn); }
    g.userData = { x, z, ry, w: oo.w ?? 8, d: oo.d ?? 7, h: (oo.h1 ?? 3.5) + (oo.h2 ?? 3) + 4 }; return g;
  });
  S.mb = S.houses[S.houses.length - 1];
  // torre dell'orologio sopra il municipio
  S.tower = makeTower(false); S.tower.position.set(21.6, 0, -6); S.tower.rotation.y = -Math.PI / 2; scene.add(S.tower);

  // ------------------------------------------------ castello sulla collina a nord (sempre presente)
  S.castle = new THREE.Group(); S.castle.position.set(0, 0, -50); scene.add(S.castle);
  const cm = new Merger(), cf = new Merger();
  const wallSeg = (x, z, w, d, h) => { cm.add('castle', w, h, d, x, h / 2, z); for (let k = 0; k < Math.max(w, d) / 2; k++) { const px = w > d ? x - w / 2 + 1 + k * 2 : x, pz = w > d ? z : z - d / 2 + 1 + k * 2; cm.add('castle', 1.2, 1.2, 1.2, px, h + 0.6, pz); } };
  wallSeg(-10, 9, 14, 2, 10); wallSeg(10, 9, 14, 2, 10); cm.add('castle', 6, 3, 2, 0, 8.5, 9); cm.add('darkplanks', 6, 7, 0.4, 0, 3.5, 9.6);
  wallSeg(-17, 0, 2, 18, 10); wallSeg(17, 0, 2, 18, 10); wallSeg(0, -9, 34, 2, 10);
  for (const [x, z] of [[-17, 9], [17, 9], [-17, -9], [17, -9]]) {
    cm.add('castle', 6.4, 22, 6.4, x, 11, z); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; cm.add('castle', 1.4, 1.4, 1.4, x + Math.cos(a) * 2.7, 22.7, z + Math.sin(a) * 2.7); }
    cm.add('roofblue', 0, 0, 0, x, 23.2 + 4.5, z, null, { geo: pyrGeo(5.4, 9, 4) });
    cm.add('log', 0.25, 4, 0.25, x, 31.5, z); cf.add('red', 2.4, 1.4, 0.12, x + 1.3, 32.6, z, null, { mo: {} });
    for (const yy of [8, 15]) cm.add('window', 1.2, 1.8, 0.2, x, yy, z + 3.25, null, { mo: { e: 0xffffff, ei: 1.1 } });
  }
  cm.add('castle', 16, 28, 11, 0, 14, -2); for (let k = 0; k < 8; k++) { cm.add('castle', 1.4, 1.4, 1.4, -7 + k * 2, 28.7, 3.5); cm.add('castle', 1.4, 1.4, 1.4, -7 + k * 2, 28.7, -7.5); }
  cm.add('castle', 7, 14, 7, 0, 35, -2); cm.add('roofblue', 0, 0, 0, 0, 42 + 5.5, -2, null, { geo: pyrGeo(6.2, 11, 4) });
  cm.add('log', 0.3, 6, 0.3, 0, 54, -2); cf.add('yellow', 3.4, 2, 0.14, 1.8, 55.6, -2, null, { mo: {} });
  for (const x of [-5, 0, 5]) for (const y of [12, 19, 25]) cm.add('window', 1.4, 2, 0.2, x, y, 3.55, null, { mo: { e: 0xffffff, ei: 1.1 } });
  for (const x of [-9, 9]) cf.add('red', 2.2, 6, 0.14, x, 6.5, 10.1, null, { mo: {} });
  cm.build(S.castle); cf.build(S.castle);

  // ------------------------------------------------ oggetti sciolti (fluttuano con la gravità zero)
  S.props = [];
  const addProp = (mesh, x, y, z, ry = 0) => { mesh.position.set(x, y, z); mesh.rotation.y = ry; mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); S.props.push({ m: mesh, base: [x, y, z], ry, seed: S.props.length * 1.7 + 0.3 }); };
  const barrelG = new THREE.CylinderGeometry(0.48, 0.48, 1.1, 16), crateG = new THREE.BoxGeometry(0.95, 0.95, 0.95), hayG = new THREE.BoxGeometry(1.1, 1.0, 1.1), pumpG = new THREE.SphereGeometry(0.42, 14, 10);
  for (const [x, z] of [[-14, 11], [-13.1, 11.7], [14, -2], [-14.5, -3], [6, 15], [-4.5, -12.5]]) addProp(new THREE.Mesh(barrelG, M('planks')), x, 0.55, z);
  for (const [x, z, ry] of [[15, 13, 0.2], [15.2, 14.3, 0.5], [-15, -13, 0.1], [16.3, 13.6, 0.9]]) addProp(new THREE.Mesh(hayG, M('hay')), x, 0.5, z, ry);
  for (const [x, z, ry] of [[8.2, 12.6, 0.3], [11.2, -12.6, 0.6], [-7.8, -11.8, 0.2], [4.5, 13.8, 0.8]]) addProp(new THREE.Mesh(crateG, M('darkplanks')), x, 0.48, z, ry);
  for (const [x, z] of [[9.4, 10.6], [10.2, 10.9], [-9.2, -9.6]]) { const p = new THREE.Mesh(pumpG, new THREE.MeshStandardMaterial({ color: 0xff8a1a, roughness: 0.5 })); p.scale.y = 0.8; addProp(p, x, 1.25, z); }

  // ------------------------------------------------ la lava (copre la piazza)
  S.lavaTex = cv(256, 256, (x, w, h) => { x.fillStyle = '#ff5a10'; x.fillRect(0, 0, w, h); const rr = seeded(33);
    for (let k = 0; k < 70; k++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); x.save(); x.translate(rr() * w, rr() * h); x.scale(10 + rr() * 30, 8 + rr() * 22); g.addColorStop(0, rr() < 0.5 ? '#ffe14a' : '#ffb020'); g.addColorStop(1, 'rgba(255,90,16,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 6.283); x.fill(); x.restore(); }
    for (let k = 0; k < 40; k++) { x.fillStyle = 'rgba(90,20,10,0.55)'; x.beginPath(); x.ellipse(rr() * w, rr() * h, 6 + rr() * 16, 4 + rr() * 9, rr() * 3, 0, 6.283); x.fill(); } });
  S.lavaTex.wrapS = S.lavaTex.wrapT = THREE.RepeatWrapping; S.lavaTex.repeat.set(4, 4);
  S.lavaMat = new THREE.MeshStandardMaterial({ map: S.lavaTex, emissive: 0xffffff, emissiveMap: S.lavaTex, emissiveIntensity: 1.6, roughness: 0.4 });
  S.lava = new THREE.Mesh(new THREE.BoxGeometry(34, 0.2, 34), S.lavaMat); S.lava.position.set(0, 0.1, 0); S.lava.receiveShadow = true; S.lava.visible = false; scene.add(S.lava);

  // ------------------------------------------------ il Vuoto: baseplate grigio di Roblox, infinito, con le cose cancellate
  S.void = new THREE.Group(); S.void.position.set(...VOID); scene.add(S.void);
  const bp = cv(128, 128, (x, w) => { x.fillStyle = '#a3a3a7'; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(0,0,0,0.07)'; x.fillRect(0, 0, w, 3); x.fillRect(0, 0, 3, w);
    for (const [cx, cy] of [[32, 32], [96, 32], [32, 96], [96, 96]]) { x.fillStyle = 'rgba(0,0,0,0.10)'; x.beginPath(); x.arc(cx + 2, cy + 3, 17, 0, 6.283); x.fill(); x.fillStyle = '#b4b4b8'; x.beginPath(); x.arc(cx, cy, 17, 0, 6.283); x.fill(); x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.arc(cx - 4, cy - 4, 9, 0, 6.283); x.fill(); } });
  bp.wrapS = bp.wrapT = THREE.RepeatWrapping; bp.repeat.set(200, 200);
  const base = new THREE.Mesh(new THREE.BoxGeometry(800, 1, 800), new THREE.MeshStandardMaterial({ map: bp, roughness: 0.6 })); base.position.y = -0.5; base.receiveShadow = true; S.void.add(base);
  S.voidTower = makeTower(true); S.voidTower.position.set(-7, 0, -9); S.voidTower.rotation.set(0, 0.5, -0.09); S.void.add(S.voidTower);
  const vm = new Merger(); tree(vm, 9, -14, 1, seeded(3)); stall(vm, { x: 8, z: -4, ry: 0.9 }, 'yellow'); vm.add('planks', 1.0, 1.0, 1.0, 3.2, 0.5, -6.5, null, { ry: 0.4 }); vm.add('hay', 1.1, 1.0, 1.1, -2.5, 0.5, 5.5, null, { ry: 0.3 }); vm.build(S.void);
  const vc = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }); S.voidClouds = new THREE.Group(); S.void.add(S.voidClouds); const vr = seeded(23);
  for (let k = 0; k < 12; k++) { const g = new THREE.Group(); const a = vr() * 6.283, d = 120 + vr() * 200; g.position.set(Math.cos(a) * d, 50 + vr() * 40, Math.sin(a) * d); for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), vc); m.scale.set(12 + vr() * 8, 4 + vr() * 3, 8 + vr() * 5); m.position.set((j - 1.5) * 10, vr() * 3, vr() * 6); g.add(m); } S.voidClouds.add(g); }

  // ------------------------------------------------ sala del trono nel castello: la console admin
  S.hall = new THREE.Group(); S.hall.position.set(...HALL); scene.add(S.hall);
  const hm = new Merger(), hf = new Merger();
  hm.add('stonebrick', 22, 0.4, 36, 0, -0.2, 0); hm.add('red', 3.4, 0.05, 30, 0, 0.03, 2, null, { mo: {} });
  hm.add('castle', 22, 14, 1, 0, 7, -18); hm.add('castle', 22, 14, 1, 0, 7, 18); hm.add('castle', 1, 14, 36, -11, 7, 0); hm.add('castle', 1, 14, 36, 11, 7, 0); hm.add('darkplanks', 22, 0.6, 36, 0, 14, 0);
  for (const z of [-12, -4, 4, 12]) for (const x of [-7, 7]) { hm.add('stonebrick', 1.6, 14, 1.6, x, 7, z); hf.add('flame', 0.35, 0.45, 0.35, x + (x < 0 ? 0.95 : -0.95), 4.3, z, null, { mo: { e: 0xffffff, ei: 2.2 }, shadow: false }); hm.add('log', 0.3, 0.7, 0.3, x + (x < 0 ? 0.95 : -0.95), 3.8, z); }
  for (const z of [-8, 0, 8]) for (const x of [-10.4, 10.4]) hf.add(x < 0 ? 'red' : 'blue', 0.1, 4.5, 2.0, x, 8, z, null, { mo: {} });
  hm.add('stonebrick', 8, 0.6, 5, 0, 0.3, -14); hm.add('darkplanks', 6, 1.1, 1.6, 0, 1.15, -13.2);            // pedana e scrivania della console
  hm.build(S.hall); S.hallFlames = hf.build(S.hall);
  // parete di schermi con il codice che scorre
  S.codeTex = cv(512, 512, (x, w, h) => { x.fillStyle = '#04110a'; x.fillRect(0, 0, w, h); x.font = 'bold 18px monospace'; const rr = seeded(71); const toks = ['/cancella', '/gravita 0', 'admin=true', 'if(glitch)', '/clona', 'paese.exe', '0101', 'ciao paese :)', '/lava', 'while(1)', 'ERR'];
    for (let y = 16; y < h; y += 22) { let X = 6; while (X < w - 40) { const tk = toks[rr() * toks.length | 0]; x.fillStyle = rr() < 0.15 ? '#ff3aa8' : rr() < 0.4 ? '#3af0ff' : '#7dff8a'; x.fillText(tk, X, y); X += x.measureText(tk).width + 14; } } });
  S.codeTex.wrapS = S.codeTex.wrapT = THREE.RepeatWrapping;
  S.screenMat = new THREE.MeshStandardMaterial({ map: S.codeTex, emissive: 0xffffff, emissiveMap: S.codeTex, emissiveIntensity: 1.4, roughness: 0.3 });
  S.screens = [];
  for (const [x, y, w, h, ry] of [[0, 5.2, 7, 4, 0], [-5.6, 4.6, 4, 3.2, 0.45], [5.6, 4.6, 4, 3.2, -0.45], [0, 8.6, 5, 2.4, 0]]) {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, h + 0.4, 0.3), new THREE.MeshStandardMaterial({ color: 0x15161c, roughness: 0.4 })); fr.position.set(x, y, -16.6); fr.rotation.y = ry; S.hall.add(fr);
    const sc2 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), S.screenMat); sc2.position.set(0, 0, 0.16); fr.add(sc2); S.screens.push(sc2);
  }
  S.hallL = [[-6, 4, -8], [6, 4, -8], [-6, 4, 8], [6, 4, 8]].map(([x, y, z]) => { const l = new THREE.PointLight(0xffa040, 0, 18, 1.4); l.position.set(HALL[0] + x, y, z); scene.add(l); return l; });
  S.screenL = new THREE.PointLight(0x3af0ff, 0, 26, 1.2); S.screenL.position.set(HALL[0], 5, -12); scene.add(S.screenL);
  S.chair = new THREE.Group(); const chm = new THREE.MeshStandardMaterial({ color: 0x2a1a3a, roughness: 0.6 });
  for (const [w, h, d, x, y, z] of [[1.2, 0.2, 1.2, 0, 0.75, 0], [1.2, 1.6, 0.2, 0, 1.6, 0.55], [0.15, 0.75, 0.15, 0, 0.37, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), chm); m.position.set(x, y, z); m.castShadow = true; S.chair.add(m); }
  S.chair.position.set(HALL[0], 0.6, -11.4); scene.add(S.chair);

  // ------------------------------------------------ personaggi
  S.leo = avatar({ style: 'leo', skin: '#e2ae80', hair: '#6b4426', shirt: '#3aa34a', pants: '#262a35', shoes: '#3a2a1e', phone: true, seed: 1 });
  S.mia = avatar({ style: 'mia', skin: '#f0c8a0', hair: '#1e1a22', shirt: '#8a4fd8', pants: '#3a5a9a', shoes: '#f0f0f0', seed: 5, scale: 0.97 });
  S.tommi = avatar({ style: 'tommi', skin: '#f2c8a8', hair: '#d8742a', shirt: '#2fa6a0', pants: '#7a5a3a', shoes: '#d23a3a', tablet: true, hooded: true, seed: 6, scale: 0.86 });
  S.nonno = avatar({ style: 'nonno', skin: '#d9a27a', hair: '#e9e9e9', brow: '#f4f4f4', shirt: '#7a5232', sleeve: '#6a4628', pants: '#4a3424', shoes: '#2e2016', staff: true, seed: 2, scale: 0.96 });
  S.sindaco = avatar({ style: 'sindaco', skin: '#e8b48c', hair: '#2a1d14', shirt: '#2b56c9', pants: '#1d2f6e', shoes: '#141414', seed: 3, bw: 0.56, bd: 0.32 });
  const VC = [['#c6382c', '#e2ae80', '#4a3020', { apron: true }], ['#f2c230', '#c98e66', '#222'], ['#8a4fc8', '#f0c8a0', '#c98a3a', { strawhat: true }], ['#2fa6a0', '#8a5a3c', '#1a1a1a'],
    ['#e8702a', '#e2ae80', '#7a2a2a', { hood: '#5a3a22' }], ['#d04a8a', '#f0c8a0', '#e0c060'], ['#4a7a2a', '#c98e66', '#3a2a1a', { strawhat: true }], ['#2f5fc8', '#e2ae80', '#a0522d'],
    ['#9a2a2a', '#8a5a3c', '#111', { hood: '#3a2a4a' }], ['#c8a040', '#f0c8a0', '#5a3a22', { apron: true }]];
  S.vill = VC.map(([shirt, skin, hair, extra], i) => avatar(Object.assign({ style: 'vill', outfit: 'vill', shirt, skin, hair, pants: shade(shirt, 0.45), shoes: '#2e2016', seed: 10 + i }, extra || {})));
  for (const A of [S.leo, S.mia, S.tommi, S.nonno, S.sindaco, ...S.vill]) scene.add(A.root);
  // schermo crepato del telefono di Leo (dall'episodio 2 in poi: è così che Mia lo riconosce tra i cloni)
  S.crackTex = cv(64, 112, (x, w, h) => { x.fillStyle = '#9fd4ff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 2.5; const rr = seeded(5);
    for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(w * 0.62, h * 0.3); let X = w * 0.62, Y = h * 0.3; const a = k / 7 * 6.283; for (let j = 0; j < 4; j++) { X += Math.cos(a + (rr() - 0.5)) * 9; Y += Math.sin(a + (rr() - 0.5)) * 12; x.lineTo(X, Y); } x.stroke(); }
    x.strokeStyle = '#2a4a6a'; x.lineWidth = 1.2; x.stroke(); });
  S.crackPhone = (on) => { const m = S.leo.phoneScreen; if (!!m.emissiveMap === on) return; m.emissiveMap = on ? S.crackTex : null; m.needsUpdate = true; };

  if (o.clones) {                    // cloni di Leo (episodio 3): stessi vestiti, telefono intatto
    S.clones = []; for (let i = 0; i < o.clones; i++) { const A = avatar({ style: 'leo', skin: '#e2ae80', hair: '#6b4426', shirt: '#3aa34a', pants: '#262a35', shoes: '#3a2a1e', phone: true, seed: 40 + i }); A.root.visible = false; scene.add(A.root); S.clones.push(A); }
  }
  if (o.monster) {                   // il vero Glitch: gigante di pixel (episodi 4-5)
    S.monster = avatar({ style: 'giant', glitchy: true, skin: '#17121f', hair: '#17121f', shirt: '#17121f', sleeve: '#17121f', pants: '#17121f', shoes: '#17121f', scale: 13, bw: 0.64, bd: 0.38, arm: 0.95, limb: 0.28, head: 0.52, glow: true, seed: 4 });
    S.monster.root.visible = false; scene.add(S.monster.root);
  }
  initFX(scene);
  return S;
}
