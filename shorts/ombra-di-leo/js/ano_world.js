// L'ANOMALIA — ambientazioni: città fantasy con la piazza del rituale (origine), Foresta Nera e zona infestata, ingresso del dungeon,
// tempio sotterraneo (statue, iscrizioni, muro dei nomi, arena del guardiano, porta gigante), sala dell'amministratore.
// Luci: sole/luna con ombre, emisferica, luci puntiformi per magia, fuochi, tempio e porta. Raggi di luce volumetrici (coni additivi).
import { THREE, clamp, lerp, seeded, noise, makeSky, initFX } from './vx_engine.js';
import { toon, glowMat, mesh, rbox, latheGeo, limbGeo, lockGeo, canvasTex, ol, character, pose, npcPal, PAL, sword } from './ano_rig.js';
import { beast, golem, sigilTex } from './ano_mon.js';

export const CITY = [0, 0, 0], FOREST = [0, 0, -700], INFEST = [0, 0, -780], DUNGEON = [0, 0, 700], TEMPLE = [0, 0, 820], ADMIN = [700, 0, 0];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------------------------------------------------------- texture
function cobbleTex(base = '#7a7470', dark = '#4a4442', seed = 3, n = 512) {
  const t = canvasTex(n, n, (x) => { x.fillStyle = dark; x.fillRect(0, 0, n, n); const r = seeded(seed);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const cx = (i + (j % 2) * 0.5) * n / 16, cy = j * n / 16, w = n / 16 * (0.8 + r() * 0.12);
      const l = 0.85 + r() * 0.3; x.fillStyle = shadeHex(base, l); x.beginPath(); x.ellipse(cx + n / 32, cy + n / 32, w / 2, w / 2.3, r(), 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.08)'; x.beginPath(); x.ellipse(cx + n / 32 - 3, cy + n / 32 - 4, w / 3.5, w / 5, 0, 0, 7); x.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function tileTex(base, line, seed = 5, n = 512, k = 8) {
  const t = canvasTex(n, n, (x) => { const r = seeded(seed); for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { x.fillStyle = shadeHex(base, 0.85 + r() * 0.25); x.fillRect(i * n / k, j * n / k, n / k, n / k); }
    x.strokeStyle = line; x.lineWidth = 4; for (let i = 0; i <= k; i++) { x.beginPath(); x.moveTo(i * n / k, 0); x.lineTo(i * n / k, n); x.moveTo(0, i * n / k); x.lineTo(n, i * n / k); x.stroke(); }
    x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 2; for (let i = 0; i < 30; i++) { let px = r() * n, py = r() * n; x.beginPath(); x.moveTo(px, py); for (let q = 0; q < 4; q++) { px += (r() - 0.5) * 40; py += (r() - 0.5) * 40; x.lineTo(px, py); } x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function shadeHex(h, k) { const c = new THREE.Color(h); c.multiplyScalar(k); return '#' + c.getHexString(); }
function wallTex(plaster, timber) {
  return canvasTex(256, 256, (x) => { x.fillStyle = plaster; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 60; i++) x.fillRect(Math.random() * 256, Math.random() * 256, 8, 3);
    x.fillStyle = timber; x.fillRect(0, 0, 256, 16); x.fillRect(0, 120, 256, 14); x.fillRect(0, 240, 256, 16); x.fillRect(0, 0, 16, 256); x.fillRect(240, 0, 16, 256);
    x.save(); x.translate(128, 64); x.rotate(0.6); x.fillRect(-90, -6, 180, 12); x.restore(); x.save(); x.translate(128, 64); x.rotate(-0.6); x.fillRect(-90, -6, 180, 12); x.restore();
    x.fillStyle = '#2a3a5a'; x.fillRect(70, 150, 40, 56); x.fillRect(146, 150, 40, 56); x.fillStyle = '#ffd890'; x.fillRect(74, 154, 32, 48); x.fillRect(150, 154, 32, 48);
    x.fillStyle = timber; x.fillRect(88, 150, 4, 56); x.fillRect(164, 150, 4, 56); x.fillRect(70, 176, 40, 4); x.fillRect(146, 176, 40, 4); });
}
export function runeTexture(col = '#7ae8ff', seed = 7, w = 512, h = 128, rows = 2) {
  return canvasTex(w, h, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 3; const r = seeded(seed);
    for (let row = 0; row < rows; row++) for (let i = 0; i < w / 28; i++) { const cx = 14 + i * 28, cy = (row + 0.5) * h / rows; x.beginPath();
      for (let k = 0; k < 3; k++) { const a = r() * 6.28, b = r() * 6.28; x.moveTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 12); x.lineTo(cx + Math.cos(b) * 9, cy + Math.sin(b) * 12); }
      x.stroke(); if (r() < 0.3) { x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); } } });
}
// simbolo di ASSIMILAZIONE: anello, frammenti che convergono verso un nucleo, mano aperta stilizzata
export function assimTex(col = '#6ad8ff') {
  return canvasTex(512, 512, (x) => {
    x.translate(256, 256); x.strokeStyle = col; x.fillStyle = col; x.lineCap = 'round';
    x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 220, 0, 7); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 196, 0, 7); x.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, -192); x.lineTo(10, -170); x.lineTo(0, -150); x.lineTo(-10, -170); x.closePath(); x.fill(); x.restore(); }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.26; x.save(); x.rotate(a); x.lineWidth = 7; x.beginPath(); x.moveTo(0, -140); x.quadraticCurveTo(40, -90, 0, -50); x.stroke(); x.beginPath(); x.moveTo(0, -60); x.lineTo(12, -76); x.moveTo(0, -60); x.lineTo(-12, -76); x.stroke(); x.restore(); }
    x.lineWidth = 9; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; x.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); } x.closePath(); x.stroke();
    x.beginPath(); x.arc(0, 0, 18, 0, 7); x.fill();
  });
}
function gradTex(stops) { return canvasTex(8, 128, (x) => { const g = x.createLinearGradient(0, 0, 0, 128); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 8, 128); }); }
function softSpriteTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') { return canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); }
function flameTex() { return canvasTex(128, 256, (x) => { const g = x.createRadialGradient(64, 180, 4, 64, 160, 110); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(0.3, 'rgba(255,190,60,0.95)'); g.addColorStop(0.65, 'rgba(255,80,20,0.6)'); g.addColorStop(1, 'rgba(120,20,0,0)');
  x.fillStyle = g; x.beginPath(); x.moveTo(64, 10); x.bezierCurveTo(120, 110, 124, 200, 64, 250); x.bezierCurveTo(4, 200, 8, 110, 64, 10); x.fill(); }); }

// ---------------------------------------------------------------- mondo
export function buildWorld() {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#8aa0c8', 40, 260);
  const S = { scene, lights: {}, upd: [], fires: [], rays: [], npcs: [] };
  S.sky = makeSky(scene);
  S.hemi = new THREE.HemisphereLight('#c8d8ff', '#3a3040', 1.0); scene.add(S.hemi);
  const sun = new THREE.DirectionalLight('#fff0d8', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 400; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target); S.sun = sun;
  const PL = (name, col, d = 30) => { const l = new THREE.PointLight(col, 0, d, 1.6); l.visible = false; scene.add(l); S.lights[name] = l; return l; };
  PL('magic', '#4ab8ff', 14); PL('magic2', '#4ab8ff', 10); PL('fire', '#ff8a3a', 40); PL('fire2', '#ff6a2a', 40); PL('ritual', '#6ae0ff', 26); PL('red', '#ff2a3a', 16);
  PL('temple', '#5ad8ff', 30); PL('temple2', '#5ad8ff', 30); PL('gold', '#ffc040', 26); PL('screen', '#ff3a4a', 22); PL('moon', '#9ab8ff', 30);
  initFX(scene);
  S.flameTex = flameTex(); S.soft = softSpriteTex(); S.smokeTex = softSpriteTex('rgba(40,36,44,0.75)', 'rgba(40,36,44,0)');
  buildCity(S); buildForest(S); buildDungeon(S); buildTemple(S); buildAdmin(S); buildCast(S);
  return S;
}

// fuochi (sprite fiamma + fumo) aggiornati nel tempo
function fire(S, pos, s = 1, on = () => 1) {
  const g = new THREE.Group(); g.position.set(...pos); S.scene.add(g);
  const fl = []; for (let i = 0; i < 5; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.flameTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sp.center.set(0.5, 0.05); g.add(sp); fl.push(sp); }
  const sm = []; for (let i = 0; i < 6; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.smokeTex, color: 0xffffff, transparent: true, depthWrite: false })); g.add(sp); sm.push(sp); }
  S.fires.push({ g, fl, sm, s, on, seed: S.fires.length * 3.1 });
}
export function updateFires(S, t, camPos) {
  for (const F of S.fires) {
    const k = F.on(t); F.g.visible = k > 0.01; if (!F.g.visible) continue;
    if (camPos && Math.hypot(F.g.position.x - camPos[0], F.g.position.z - camPos[2]) > 220) { F.g.visible = false; continue; }
    F.fl.forEach((sp, i) => { const ph = t * (5 + i) + F.seed + i * 1.7; sp.position.set(Math.sin(ph * 0.7 + i) * 0.25 * F.s, 0, Math.cos(ph * 0.6 + i * 2) * 0.25 * F.s);
      const h = F.s * (1.6 + 0.5 * Math.sin(ph) + 0.3 * noise(ph, i)) * k; sp.scale.set(F.s * (1.1 - i * 0.12) * k, h * (1 - i * 0.1), 1); sp.material.opacity = 0.85; });
    F.sm.forEach((sp, i) => { const u = ((t * 0.25 + i / F.sm.length + F.seed) % 1); sp.position.set(Math.sin(i * 2.3 + t * 0.3) * u * 1.2 * F.s, (1.2 + u * 7) * F.s, Math.cos(i * 1.7) * u * F.s); const sc = F.s * (1.2 + u * 3.5); sp.scale.set(sc, sc, 1); sp.material.opacity = (1 - u) * 0.55 * k; });
  }
}
// raggio di luce volumetrico (cono additivo sfumato)
function ray(S, pos, rot, len, r0, r1, col, op = 0.18) {
  const g = new THREE.CylinderGeometry(r0, r1, len, 24, 1, true); g.translate(0, -len / 2, 0);
  const m = new THREE.MeshBasicMaterial({ color: col, map: gradTex([[0, 'rgba(255,255,255,1)'], [0.6, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
  const me = new THREE.Mesh(g, m); me.position.set(...pos); me.rotation.set(...rot); S.scene.add(me); S.rays.push(me); me.userData.op = op; return me;
}
function plane(S, w, h, mat, pos, rot, parent) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); (parent || S.scene).add(m); return m; }
function addGlow(mat) { mat.blending = THREE.AdditiveBlending; mat.transparent = true; mat.depthWrite = false; mat.toneMapped = false; return mat; }

// ---------------------------------------------------------------- città + piazza del rituale
function house(S, x, z, ry, w, h, d, roofCol, seed, burnt = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.scene.add(g);
  const plaster = burnt ? '#6a5a50' : ['#f2e8d6', '#e8dcc4', '#f4eee2', '#e6d6c0'][seed % 4], timber = burnt ? '#2a1e18' : '#5a3a26';
  const wt = wallTex(plaster, timber); wt.wrapS = THREE.RepeatWrapping; wt.repeat.set(Math.max(1, Math.round(w / 3)), 1);
  mesh(rbox(w, h, d, 0.08), toon('#ffffff', { map: wt }), g, [0, h / 2, 0], null, 0.04);
  mesh(rbox(w + 0.3, 0.5, d + 0.3, 0.06), toon('#8a8478'), g, [0, 0.25, 0], null, 0.03);
  const rh = Math.min(w, d) * 0.55; const roof = new THREE.CylinderGeometry(0.01, (d + 0.9) / Math.SQRT2 * 1.0, rh, 4, 1); roof.rotateY(Math.PI / 4); roof.scale((w + 0.9) / (d + 0.9), 1, 1);
  mesh(roof, toon(burnt ? '#2a2422' : roofCol), g, [0, h + rh / 2, 0], null, 0.04);
  mesh(rbox(0.6, 1.4, 0.6, 0.05), toon('#8a7a6a'), g, [w * 0.25, h + rh * 0.6, d * 0.1], null, 0.02);
  return g;
}
function tower(S, x, z, r, h, roofCol) {
  const g = new THREE.Group(); g.position.set(x, 0, z); S.scene.add(g);
  const st = tileTex('#a8a49a', '#6a665e', 9, 256, 6); st.repeat.set(3, h / 3);
  mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 20), toon('#ffffff', { map: st }), g, [0, h / 2, 0], null, 0.05);
  mesh(new THREE.ConeGeometry(r * 1.35, r * 2.6, 20), toon(roofCol), g, [0, h + r * 1.3, 0], null, 0.05);
  mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.15, 0.5, 20), toon('#8a867c'), g, [0, h, 0], null, 0.03);
  const fl = mesh(rbox(1.4, 0.9, 0.04, 0.02), toon('#2448a8'), g, [0.7, h + r * 2.4, 0], null, 0.01);
  return g;
}
function buildCity(S) {
  // piazza
  const ct = cobbleTex('#8a847a', '#4a4440', 3); ct.repeat.set(14, 14);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(150, 48), toon('#ffffff', { map: ct })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.scene.add(ground);
  // gradini e cerchio rituale
  mesh(new THREE.CylinderGeometry(7.5, 8, 0.3, 48), toon('#b8b0a4'), S.scene, [0, 0.15, 0], null, 0.03).receiveShadow = true;
  mesh(new THREE.CylinderGeometry(6.2, 6.5, 0.6, 48), toon('#cfc8bc'), S.scene, [0, 0.3, 0], null, 0.03).receiveShadow = true;
  const ringT = canvasTex(1024, 1024, (x) => { x.translate(512, 512); x.strokeStyle = '#ffffff'; x.fillStyle = '#ffffff'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 480, 0, 7); x.stroke(); x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 440, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 260, 0, 7); x.stroke();
    x.font = '700 44px Mont'; x.textAlign = 'center'; for (let i = 0; i < 28; i++) { x.save(); x.rotate(i * Math.PI * 2 / 28); x.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾ'[i % 10], 0, -452 + 30); x.restore(); }
    x.lineWidth = 6; x.beginPath(); for (let i = 0; i < 7; i++) { const a = i * 4 * Math.PI / 7 - Math.PI / 2; x.lineTo(Math.cos(a) * 420, Math.sin(a) * 420); } x.closePath(); x.stroke();
    for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); x.beginPath(); x.arc(0, -340, 40, 0, 7); x.stroke(); x.restore(); } });
  S.ritualMat = addGlow(new THREE.MeshBasicMaterial({ map: ringT, color: '#6ae0ff', opacity: 0.85 }));
  S.ritual = plane(S, 12, 12, S.ritualMat, [0, 0.62, 0], [-Math.PI / 2, 0, 0]);
  S.ritualCol = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 14, 32, 1, true).translate(0, 7, 0), addGlow(new THREE.MeshBasicMaterial({ color: '#6ae0ff', map: gradTex([[0, 'rgba(255,255,255,0)'], [0.6, 'rgba(255,255,255,0.4)'], [1, 'rgba(255,255,255,1)']]), opacity: 0.0, side: THREE.DoubleSide })));
  S.ritualCol.position.set(0, 0.6, 0); S.scene.add(S.ritualCol);
  // obelisco con il cristallo del Sistema
  mesh(new THREE.CylinderGeometry(0.5, 0.8, 2.2, 6), toon('#d8d2c8'), S.scene, [0, 1.7, -9.5], null, 0.03);
  S.sysCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.0, 0).scale(0.7, 1.4, 0.7), toon('#8ae8ff', { e: 0x2ab8ff, ei: 0.9 })); S.sysCrystal.position.set(0, 4.4, -9.5); ol(S.sysCrystal, 0.03); S.scene.add(S.sysCrystal);
  // case attorno alla piazza
  const roofs = ['#3a5ab8', '#b83a32', '#2f8a8a', '#5a3a8a', '#c86a2a'];
  let k = 0;
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, R = 24 + (i % 3) * 1.5; if (Math.abs(Math.sin(a)) < 0.3 && Math.cos(a) < 0) continue;
    house(S, Math.sin(a) * R, Math.cos(a) * R, a + Math.PI, 6 + (i % 2) * 2, 5 + (i % 3) * 1.6, 6, roofs[i % 5], i); k++; }
  for (let i = 0; i < 26; i++) { const a = (i + 0.5) / 26 * Math.PI * 2, R = 38 + (i % 2) * 3; if (Math.abs(a - Math.PI) < 0.45) continue; house(S, Math.sin(a) * R, Math.cos(a) * R, a + Math.PI, 7, 7 + (i % 4) * 1.5, 7, roofs[(i + 2) % 5], i + 30); }
  for (const [x, z, h] of [[-30, -32, 16], [32, -30, 18], [-36, 26, 14], [34, 30, 15]]) tower(S, x, z, 2.6, h, '#3a5ab8');
  // castello sullo sfondo
  const cast = new THREE.Group(); cast.position.set(0, 0, -110); S.scene.add(cast);
  mesh(new THREE.CylinderGeometry(30, 40, 14, 10), toon('#5a6a5a'), cast, [0, 7, 0], null, 0);
  const ct2 = tileTex('#bcb8ae', '#7a766e', 12, 256, 6); ct2.repeat.set(4, 3);
  mesh(rbox(30, 18, 14, 0.4), toon('#ffffff', { map: ct2 }), cast, [0, 23, 0], null, 0.08);
  for (const [x, h] of [[-15, 30], [15, 30], [0, 42], [-7, 34], [7, 34]]) { mesh(new THREE.CylinderGeometry(3, 3.3, h, 16), toon('#ffffff', { map: ct2 }), cast, [x, 14 + h / 2, -2], null, 0.08); mesh(new THREE.ConeGeometry(4, 9, 16), toon('#3a5ab8'), cast, [x, 14 + h + 4.5, -2], null, 0.08); }
  // stendardi e lanterne della piazza
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, R = 13.5;
    mesh(new THREE.CylinderGeometry(0.1, 0.12, 6, 8), toon('#3a3430'), S.scene, [Math.sin(a) * R, 3, Math.cos(a) * R], null, 0.01);
    mesh(rbox(1.2, 2.4, 0.04, 0.02), toon(i % 2 ? '#2448a8' : '#c8a040'), S.scene, [Math.sin(a) * R + Math.cos(a) * 0.62, 4.6, Math.cos(a) * R - Math.sin(a) * 0.62], [0, a + Math.PI / 2, 0], 0.01);
    const ln = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), glowMat('#ffd890')); ln.position.set(Math.sin(a) * R, 6.2, Math.cos(a) * R); S.scene.add(ln); }
  // zona dell'attacco (porta nord, z ≈ -46): case in fiamme, macerie
  for (const [x, z, s] of [[-9, -44, 1.6], [8, -47, 2.0], [-18, -40, 1.3], [17, -41, 1.5], [2, -55, 2.4], [-4, -36, 1.0]]) fire(S, [x, 0.3, z], s, (t) => S.fireOn ? S.fireOn(t) : 1);
  for (let i = 0; i < 18; i++) { const r = seeded(i + 40); mesh(rbox(0.6 + r() * 1.2, 0.4 + r() * 0.8, 0.6 + r() * 1.2, 0.1), toon('#7a7068'), S.scene, [(r() < 0.5 ? -1 : 1) * (8 + r() * 12), 0.3, -36 - r() * 16], [r(), r() * 3, r()], 0.02); }
  // mura con la porta
  const mt = tileTex('#a8a49a', '#6a665e', 21, 256, 6); mt.repeat.set(8, 2);
  for (const s of [-1, 1]) mesh(rbox(40, 10, 3, 0.2), toon('#ffffff', { map: mt }), S.scene, [s * 28, 5, -62], null, 0.06);
  mesh(rbox(16, 4, 3, 0.2), toon('#ffffff', { map: mt }), S.scene, [0, 12, -62], null, 0.06);
}

// ---------------------------------------------------------------- Foresta Nera + zona infestata
function tree(S, x, z, s, seed, dead = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = seed; g.scale.setScalar(s); S.scene.add(g);
  mesh(latheGeo([[0.55, 0], [0.38, 0.6], [0.3, 3], [0.22, 6.5], [0.12, 9]], 10), toon(dead ? '#2a2228' : '#2e2420'), g, null, null, 0.03);
  if (dead) { for (let i = 0; i < 4; i++) mesh(lockGeo([[0, 5 + i, 0], [Math.cos(i * 1.7) * 1.2, 6 + i, Math.sin(i * 1.7) * 1.2], [Math.cos(i * 1.7) * 2.4, 6.6 + i, Math.sin(i * 1.7) * 2.2]], 0.14), toon('#2a2228'), g, null, null, 0.02); return g; }
  const cols = ['#173a3a', '#1c4440', '#22504a'];
  for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(2.6 - i * 0.5, 3.2, 9), toon(cols[i % 3]), g, [0, 4 + i * 1.9, 0], [0, i * 0.7, 0], 0.035);
  return g;
}
function buildForest(S) {
  const F = FOREST;
  const gt = canvasTex(256, 256, (x) => { x.fillStyle = '#1e2a26'; x.fillRect(0, 0, 256, 256); const r = seeded(8); for (let i = 0; i < 500; i++) { x.fillStyle = r() < 0.5 ? '#26362e' : '#18221e'; x.fillRect(r() * 256, r() * 256, 3 + r() * 6, 2 + r() * 4); } }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(30, 30);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), toon('#ffffff', { map: gt })); g.rotation.x = -Math.PI / 2; g.position.set(F[0], 0.01, F[2] - 40); g.receiveShadow = true; S.scene.add(g);
  // sentiero
  const pt = canvasTex(64, 256, (x) => { x.fillStyle = '#3a3428'; x.fillRect(0, 0, 64, 256); const r = seeded(2); for (let i = 0; i < 200; i++) { x.fillStyle = r() < 0.5 ? '#4a4232' : '#2a2620'; x.fillRect(r() * 64, r() * 256, 3, 3); } }); pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(1, 8);
  plane(S, 5, 160, toon('#ffffff', { map: pt }), [F[0], 0.03, F[2] - 40], [-Math.PI / 2, 0, 0]).receiveShadow = true;
  const r = seeded(11);
  for (let i = 0; i < 90; i++) { const z = F[2] + 40 - r() * 170, side = r() < 0.5 ? -1 : 1, x = F[0] + side * (5 + r() * 40); if (Math.hypot(x - INFEST[0], z - INFEST[2]) < 19) continue; tree(S, x, z, 0.9 + r() * 0.8, r() * 6, z < INFEST[2] + 25 && r() < 0.6); }
  // funghi luminosi e lucciole
  for (let i = 0; i < 40; i++) { const z = F[2] + 30 - r() * 140, x = F[0] + (r() < 0.5 ? -1 : 1) * (3 + r() * 9); if (Math.hypot(x - INFEST[0], z - INFEST[2]) < 12) continue;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.18 + r() * 0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), glowMat(r() < 0.5 ? '#3af0d0' : '#5ab8ff')); m.position.set(x, 0.15, z); S.scene.add(m);
    mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.2, 6), toon('#c8d8d0'), S.scene, [x, 0.08, z], null, 0); }
  S.flies = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4), glowMat('#c8ff9a'), 120); S.flies.frustumCulled = false; S.scene.add(S.flies);
  S.fliesBase = Array.from({ length: 120 }, () => [F[0] + (r() - 0.5) * 30, 0.5 + r() * 4, F[2] + 30 - r() * 150, r() * 6]);
  // raggi di luna
  for (let i = 0; i < 6; i++) ray(S, [F[0] + (r() - 0.5) * 16, 26, F[2] - i * 22 + 10], [0.18, 0, 0.1 * (r() - 0.5)], 30, 0.8, 3.6, '#8ab8ff', 0.1);
  // rovine della zona infestata
  const I = INFEST; const st = tileTex('#5a5660', '#3a3640', 15, 256, 4);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, R = 13 + (i % 2) * 3, h = 2 + (i * 37 % 5);
    mesh(new THREE.CylinderGeometry(0.7, 0.8, h, 10), toon('#ffffff', { map: st }), S.scene, [I[0] + Math.sin(a) * R, h / 2, I[2] + Math.cos(a) * R], [0, 0, (i % 3 - 1) * 0.08], 0.04); }
  mesh(rbox(8, 0.8, 1.4, 0.1), toon('#ffffff', { map: st }), S.scene, [I[0], 6.2, I[2] - 14], null, 0.04);
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.8, 0.9, 6, 10), toon('#ffffff', { map: st }), S.scene, [I[0] + s * 3.4, 3, I[2] - 14], null, 0.04);
  const ig = new THREE.Mesh(new THREE.CircleGeometry(16, 40), addGlow(new THREE.MeshBasicMaterial({ map: softSpriteTex('rgba(150,40,255,0.55)', 'rgba(60,0,120,0)'), color: '#ffffff' }))); ig.rotation.x = -Math.PI / 2; ig.position.set(I[0], 0.06, I[2]); S.scene.add(ig); S.miasmaGround = ig;
  S.miasma = []; for (let i = 0; i < 26; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSpriteTex('rgba(120,40,200,0.5)', 'rgba(40,0,80,0)'), transparent: true, depthWrite: false, toneMapped: false })); sp.userData.b = [I[0] + (r() - 0.5) * 34, 0.6 + r() * 2.5, I[2] + (r() - 0.5) * 34, r() * 6]; S.scene.add(sp); S.miasma.push(sp); }
}

// ---------------------------------------------------------------- dungeon: ingresso nella roccia
function rock(S, pos, s, seed, col = '#5a5250') {
  const g = new THREE.IcosahedronGeometry(1, 2); const P = g.attributes.position, v = new THREE.Vector3(), r = seeded(seed);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); v.multiplyScalar(0.8 + 0.35 * Math.sin(v.x * 3 + seed) * Math.cos(v.y * 2.4 + seed * 2)); P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = mesh(g, toon(col), S.scene, pos, [r(), r(), r()], 0.04); m.scale.set(...s); m.receiveShadow = true; return m;
}
function buildDungeon(S) {
  const D = DUNGEON;
  const gt = canvasTex(256, 256, (x) => { x.fillStyle = '#3a3a34'; x.fillRect(0, 0, 256, 256); const r = seeded(5); for (let i = 0; i < 400; i++) { x.fillStyle = r() < 0.5 ? '#4a4a40' : '#2a2a26'; x.fillRect(r() * 256, r() * 256, 4 + r() * 8, 3 + r() * 5); } }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(16, 16);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), toon('#ffffff', { map: gt })); g.rotation.x = -Math.PI / 2; g.position.set(D[0], 0.01, D[2]); g.receiveShadow = true; S.scene.add(g);
  // parete di roccia (la porta guarda verso +z... l'ingresso è a z = D-12, si entra verso -z)
  for (let i = 0; i < 16; i++) { const r = seeded(i + 3); rock(S, [D[0] - 30 + i * 4 + r() * 2, 4 + r() * 8, D[2] - 14 - r() * 4], [4 + r() * 3, 6 + r() * 6, 4], i); }
  for (let i = 0; i < 10; i++) { const r = seeded(i + 60); rock(S, [D[0] - 26 + i * 5.5, 16 + r() * 6, D[2] - 18], [5, 6, 5], i + 40); }
  // facciata scolpita con l'arco
  const wt = tileTex('#6a665e', '#3a3832', 33, 256, 5); wt.repeat.set(3, 3);
  mesh(rbox(12, 12, 1.2, 0.2), toon('#ffffff', { map: wt }), S.scene, [D[0], 6, D[2] - 11.5], null, 0.05);
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.7, 0.8, 9, 12), toon('#7a766c'), S.scene, [D[0] + s * 3.6, 4.5, D[2] - 10.6], null, 0.04); mesh(rbox(1.8, 0.8, 1.8, 0.1), toon('#7a766c'), S.scene, [D[0] + s * 3.6, 9.2, D[2] - 10.6], null, 0.03); }
  mesh(rbox(9, 1.2, 1.6, 0.15), toon('#7a766c'), S.scene, [D[0], 10, D[2] - 10.6], null, 0.04);
  // porta segreta: due battenti di pietra con rune che si aprono scorrendo
  S.dDoor = []; const dt = runeTexture('#7ae8ff', 44, 256, 512, 8);
  for (const s of [-1, 1]) { const m = mesh(rbox(2.9, 7.6, 0.6, 0.06), toon('#4a4844', { e: 0x5ae0ff, ei: 0, emap: dt }), S.scene, [D[0] + s * 1.45, 3.8, D[2] - 10.8], null, 0.03); m.userData.s = s; m.userData.x0 = D[0] + s * 1.45; S.dDoor.push(m); }
  S.dDark = plane(S, 5.8, 7.6, new THREE.MeshBasicMaterial({ color: '#000000' }), [D[0], 3.8, D[2] - 11.2], null);
  // nebbia bassa e torce
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 6), toon('#3a2a20'), S.scene, [D[0] + s * 5.2, 3.2, D[2] - 10.4], null, 0.01); fire(S, [D[0] + s * 5.2, 4.0, D[2] - 10.4], 0.35, () => 1); }
}

// ---------------------------------------------------------------- tempio sotterraneo (sala lungo -z)
export const T_WALL = add3(TEMPLE, [-6.4, 0, -22]), T_ARENA = add3(TEMPLE, [0, 0, -42]), T_DOOR = add3(TEMPLE, [0, 0, -60]);
function statue(S, pos, ry, kind, seed) {
  const A = character({ kind, seed, lod: 0, pal: kind === 'npc' ? npcPal(seed, ['guerriero', 'maga', 'arciere', 'assassino'][seed % 4]) : undefined });
  const stone = toon('#8a8680'); A.root.traverse(m => { if (m.isMesh && !m.userData.outline) m.material = stone; }); A.faceMat.visible = false; A.face.visible = false;
  pose(A, { x: pos[0], y: pos[1], z: pos[2], ry, size: 1.9, aR: [1.2 + (seed % 3) * 0.4, 0, 0.2, 0.4], aL: [0.2, 0, 0.1, 1.2], head: [-0.15, 0, 0], expr: 'calm', blink: false });
  const sw = sword({ len: 1.1, col: '#8a8680', col2: '#7a7670', guard: '#8a8680', grip: '#7a7670' }); A.hand.R.add(sw); sw.rotation.x = -Math.PI / 2; sw.traverse(m => { if (m.isMesh && !m.userData.outline) m.material = stone; });
  S.scene.add(A.root);
}
function buildTemple(S) {
  const T = TEMPLE;
  const ft = tileTex('#4a4c58', '#2a2a34', 17, 512, 8); ft.repeat.set(4, 16);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 80), toon('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(T[0], 0.01, T[2] - 30); fl.receiveShadow = true; S.scene.add(fl);
  const wt = tileTex('#3a3c48', '#22222c', 19, 512, 6); wt.repeat.set(10, 2);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(1, 14, 80), toon('#ffffff', { map: wt }), S.scene, [T[0] + s * 8, 7, T[2] - 30], null, 0);
  mesh(new THREE.BoxGeometry(16, 1, 80), toon('#1a1a22'), S.scene, [T[0], 14, T[2] - 30], null, 0);
  mesh(new THREE.BoxGeometry(16, 14, 1), toon('#2a2a34'), S.scene, [T[0], 7, T[2] + 9], null, 0);
  // colonne con fasce di iscrizioni luminose
  S.inscr = [];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = T[2] - 2 - i * 6;
    mesh(new THREE.CylinderGeometry(0.7, 0.8, 13, 12), toon('#5a5c68'), S.scene, [T[0] + s * 5.6, 6.5, z], null, 0.04);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.8, 16, 1, true), addGlow(new THREE.MeshBasicMaterial({ map: runeTexture('#7ae8ff', i * 2 + s + 9, 512, 64, 1), color: '#ffffff', opacity: 0.9 })));
    m.position.set(T[0] + s * 5.6, 3.2, z); S.scene.add(m); S.inscr.push(m); }
  // iscrizioni sulle pareti
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { if (s < 0 && i >= 1) continue; const m = plane(S, 9, 1.4, addGlow(new THREE.MeshBasicMaterial({ map: runeTexture('#7ae8ff', 70 + i + s * 5, 1024, 128, 2), color: '#ffffff', opacity: 0.8 })), [T[0] + s * 7.45, 8.5, T[2] - 6 - i * 11], [0, -s * Math.PI / 2, 0]); S.inscr.push(m); }
  // statue di antichi eroi
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) if (!(s < 0 && i === 2)) statue(S, [T[0] + s * 6.6, 0.8, T[2] - 5 - i * 9.5], -s * Math.PI / 2, 'npc', 10 + i * 2 + (s > 0 ? 1 : 0));
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) if (!(s < 0 && i === 2)) mesh(rbox(1.6, 0.8, 1.6, 0.08), toon('#4a4c58'), S.scene, [T[0] + s * 6.6, 0.4, T[2] - 5 - i * 9.5], null, 0.02);
  // muro dei nomi (parete sinistra, a metà sala) — texture disegnata dall'episodio
  S.nameTex = canvasTex(1024, 1024, () => {});
  S.nameWall = plane(S, 9, 9, new THREE.MeshBasicMaterial({ map: S.nameTex, toneMapped: false }), [T_WALL[0] - 1.0, 5, T_WALL[2]], [0, Math.PI / 2, 0]);
  mesh(rbox(0.6, 10, 10, 0.1), toon('#2a2a34'), S.scene, [T_WALL[0] - 1.4, 5, T_WALL[2]], null, 0.03);
  // arena del guardiano: pavimento circolare con crepe
  const ar = canvasTex(512, 512, (x) => { x.fillStyle = '#3a3c48'; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#5ad8ff'; x.lineWidth = 6; x.beginPath(); x.arc(256, 256, 240, 0, 7); x.stroke(); x.beginPath(); x.arc(256, 256, 120, 0, 7); x.stroke(); });
  plane(S, 15.8, 15.8, toon('#ffffff', { map: ar }), [T_ARENA[0], 0.02, T_ARENA[2]], [-Math.PI / 2, 0, 0]).receiveShadow = true;
  // porta gigante con il simbolo di Assimilazione
  const dw = tileTex('#2a2c38', '#15151c', 23, 256, 4); dw.repeat.set(2, 2);
  S.bigDoor = [];
  S.assimTex = assimTex('#ffffff');
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(T_DOOR[0] + s * 7.4, 0, T_DOOR[2]); S.scene.add(g);
    mesh(rbox(7.2, 13.5, 1.0, 0.1), toon('#3a3c4a'), g, [-s * 3.6, 6.75, 0], null, 0.05);
    const half = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), addGlow(new THREE.MeshBasicMaterial({ map: S.assimTex, color: '#5ad8ff', opacity: 0.0 })));
    half.material.map = S.assimTex.clone(); half.material.map.needsUpdate = true; half.material.map.repeat.set(0.5, 1); half.material.map.offset.set(s < 0 ? 0 : 0.5, 0);
    half.position.set(-s * 3.6, 7, 0.52); g.add(half); g.userData.sym = half; S.bigDoor.push(g); }
  S.doorDark = plane(S, 14.4, 13.5, new THREE.MeshBasicMaterial({ color: '#000000' }), [T_DOOR[0], 6.75, T_DOOR[2] - 0.8], null);
  // raggi di luce dall'alto (crepe nel soffitto)
  ray(S, [T[0] - 2, 13.8, T[2] - 12], [0.15, 0, 0.1], 15, 0.6, 2.6, '#8ad8ff', 0.12);
  ray(S, [T[0] + 2.5, 13.8, T[2] - 28], [-0.1, 0, -0.12], 15, 0.5, 2.4, '#8ad8ff', 0.12);
  S.doorRay = ray(S, [T_DOOR[0], 13.5, T_DOOR[2] + 1.5], [0.25, 0, 0], 16, 1.0, 5.0, '#ffd890', 0.0);
}

// ---------------------------------------------------------------- sala dell'amministratore
function buildAdmin(S) {
  const A = ADMIN;
  plane(S, 40, 40, toon('#0a0a10'), [A[0], 0.01, A[2]], [-Math.PI / 2, 0, 0]).receiveShadow = true;
  S.adminTex = canvasTex(1024, 512, () => {}); S.adminTex.wrapS = THREE.RepeatWrapping; S.adminTex.repeat.x = -1; S.adminTex.offset.x = 1;
  const scr = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 6, 40, 1, true, -0.9, 1.8), new THREE.MeshBasicMaterial({ map: S.adminTex, side: THREE.BackSide, toneMapped: false }));
  scr.position.set(A[0], 4, A[2] + 2); S.scene.add(scr); S.adminScr = scr;
  // poltrona e figura di spalle
  const ch = new THREE.Group(); ch.position.set(A[0], 0, A[2] - 3); S.scene.add(ch); S.chair = ch;
  mesh(rbox(1.2, 0.9, 0.25, 0.1), toon('#15131c'), ch, [0, 1.05, -0.5], null, 0.02); mesh(rbox(1.2, 0.3, 1.0, 0.08), toon('#15131c'), ch, [0, 0.75, 0], null, 0.02);
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8), toon('#2a2a30'), ch, [0, 0.3, 0], null, 0.01);
  const fig = character({ kind: 'kael', seed: 9, lod: 0, pal: Object.assign({}, PAL.kael, { robe: '#0c0a12', hood: '#08070c', trim: '#6a1a22' }) }); S.admin = fig; ch.add(fig.root);
  pose(fig, { x: 0, y: 0.3, z: 0.1, ry: 0, lL: [1.5, 0.1, 1.5], lR: [1.5, 0.1, 1.5], aL: [0.6, 0, 0.2, 0.8], aR: [0.6, 0, 0.2, 0.8] });
}

// ---------------------------------------------------------------- cast
function buildCast(S) {
  S.leo = character({ kind: 'leo', seed: 1 }); S.aria = character({ kind: 'aria', seed: 2 }); S.kael = character({ kind: 'kael', seed: 3 }); S.guer = character({ kind: 'guer', seed: 5 });
  for (const c of [S.leo, S.aria, S.kael, S.guer]) S.scene.add(c.root);
  // spade
  S.leoSword = sword({ len: 0.85, col: '#b8bcc8', guard: '#6a6a72', grip: '#2a2a30', guardW: 0.16 }); S.leo.hand.R.add(S.leoSword); S.leoSword.position.set(0, -0.03, 0.01); S.leoSword.rotation.x = -Math.PI / 2; S.leoSword.visible = false;
  S.ariaSword = sword({ len: 1.05, col: '#eef2fa', guard: '#e2b44a', grip: '#1d2e6a', w: 0.055, e: 0x0a1a3a }); S.aria.hand.R.add(S.ariaSword); S.ariaSword.position.set(0, -0.03, 0.01); S.ariaSword.rotation.x = -Math.PI / 2;
  // candidati e folla
  const classes = ['guerriero', 'maga', 'assassino', 'arciere'];
  for (let i = 0; i < 16; i++) { const cls = i < 4 ? classes[i] : ['cittadino', 'guerriero', 'maga', 'cittadino', 'arciere'][i % 5]; const A = character({ kind: 'npc', pal: npcPal(i + 20, cls), seed: i + 20, lod: i < 4 ? 1 : 0, fem: i % 3 === 1 }); A.cls = cls; S.scene.add(A.root); S.npcs.push(A); }
  // mostri
  S.cityMon = beast({ scale: 5.2, body: '#3a2a3a', belly: '#6a4a4a', horn: '#d8ccb8', eye: '#ff7a2a', seed: 2 });
  S.plazaMon = beast({ scale: 2.1, body: '#2a3a3a', belly: '#4a5a5a', horn: '#e8e0d0', eye: '#ff3a4a', crystal: '#ff4a6a', seed: 4 });
  S.wolves = [0, 1, 2].map(i => beast({ scale: 0.95, body: '#16121e', belly: '#2a2238', horn: '#3a2a4a', eye: '#c06aff', seed: 6 + i, shadow: true, glow: 0x8a2aff }));
  S.shades = [0, 1, 2, 3, 4].map(i => beast({ scale: 0.85, body: '#120e18', belly: '#221a2a', horn: '#2a1e34', eye: '#c06aff', seed: 20 + i, shadow: true, glow: 0x8a2aff }));
  S.mother = beast({ scale: 2.6, body: '#1a1022', belly: '#2e1e3a', horn: '#4a2a5a', eye: '#ff3a6a', seed: 30, shadow: true, glow: 0xff2a6a, spikes: 8 });
  S.golem = golem({ scale: 1.6 });
  for (const m of [S.cityMon, S.plazaMon, ...S.wolves, ...S.shades, S.mother, S.golem]) S.scene.add(m.root);
}

// aggiornamenti animati del mondo
export function updateWorld(S, t, camPos) {
  updateFires(S, t, camPos);
  if (S.flies) { const q = new THREE.Object3D(); S.fliesBase.forEach((b, i) => { q.position.set(b[0] + Math.sin(t * 0.7 + b[3]) * 0.8, b[1] + Math.sin(t * 1.3 + b[3] * 2) * 0.4, b[2] + Math.cos(t * 0.6 + b[3]) * 0.8); const s = 0.6 + 0.6 * Math.max(0, Math.sin(t * 3 + b[3] * 5)); q.scale.setScalar(s); q.updateMatrix(); S.flies.setMatrixAt(i, q.matrix); }); S.flies.instanceMatrix.needsUpdate = true; }
  S.miasma.forEach((sp, i) => { const b = sp.userData.b; sp.position.set(b[0] + Math.sin(t * 0.3 + b[3]) * 2, b[1] + Math.sin(t * 0.5 + b[3]) * 0.4, b[2] + Math.cos(t * 0.25 + b[3]) * 2); const s = 5 + 2 * Math.sin(t * 0.4 + b[3]); sp.scale.set(s, s * 0.6, 1); sp.material.opacity = 0.5; });
  S.sysCrystal.rotation.y = t * 0.6; S.sysCrystal.position.y = 4.4 + Math.sin(t * 1.4) * 0.15;
  S.ritual.rotation.z = t * 0.15;
  S.inscr.forEach((m, i) => { m.material.opacity = (S.inscrK ?? 0.85) * (0.75 + 0.25 * Math.sin(t * 2 + i)); });
}
