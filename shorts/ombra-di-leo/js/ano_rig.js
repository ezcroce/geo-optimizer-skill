// L'ANOMALIA — personaggi 3D in STILE ANIME (three.js): proporzioni ~7 teste, shading cel a 3 toni (MeshToonMaterial + gradientMap),
// contorno "inchiostro" (scafo invertito spinto lungo le normali), volto anime disegnato su una calotta della testa (occhi grandi con riflessi),
// capelli fatti di ciocche coniche curve. Scheletro: anche → busto → collo → testa; spalle → gomiti; anche → ginocchia.
// I personaggi guardano verso +z con ry = 0; piedi in y = 0. Altezza ≈ 1,72 unità × scala.
//  LEO   capelli neri spettinati, occhi scuri (blu luminosi con i poteri), avventuriero nero e grigio, fisico atletico ma esile
//  ARIA  capelli argentati lunghi, occhi azzurri, armatura elegante argento e blu, mantello blu, spada lunga
//  KAEL  cappuccio scuro, occhi dorati, abiti da mago: il volto resta in ombra (si vedono solo occhi, mento e bocca)
import { THREE, clamp, lerp, seeded } from './vx_engine.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

// ---------------------------------------------------------------- materiali
let GRAD = null, GRADS = null;
function gradSkin() {
  if (GRADS) return GRADS; const d = new Uint8Array([175, 175, 175, 255, 222, 222, 222, 255, 255, 255, 255, 255]);
  GRADS = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); GRADS.magFilter = GRADS.minFilter = THREE.NearestFilter; GRADS.needsUpdate = true; return GRADS;
}
function grad() {
  if (GRAD) return GRAD; const d = new Uint8Array([105, 105, 105, 255, 178, 178, 178, 255, 255, 255, 255, 255]);
  GRAD = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); GRAD.magFilter = GRAD.minFilter = THREE.NearestFilter; GRAD.needsUpdate = true; return GRAD;
}
const MC = new Map();
export function toon(col, o = {}) {
  const nc = o.map || o.emap, k = nc ? '' : col + JSON.stringify(o); if (!nc && MC.has(k)) return MC.get(k);
  const m = new THREE.MeshToonMaterial({ color: new THREE.Color(col), gradientMap: o.soft ? gradSkin() : grad(), map: o.map || null, transparent: !!o.transparent, alphaTest: o.alphaTest ?? 0,
    emissive: new THREE.Color(o.e ?? 0x000000), emissiveIntensity: o.ei ?? 1, emissiveMap: o.emap || null, side: o.side ?? THREE.FrontSide });
  if (!nc) MC.set(k, m); return m;
}
export function glowMat(col, op = 1) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(col), transparent: op < 1, opacity: op, toneMapped: false }); }
const OLM = new Map();
export function outlineMat(w = 0.012, col = 0x15101e) {
  const k = w + '_' + col; if (OLM.has(k)) return OLM.get(k);
  const m = new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ol' + k; OLM.set(k, m); return m;
}
export function ol(mesh, w = 0.012, col) { const o = new THREE.Mesh(mesh.geometry, outlineMat(w, col)); o.castShadow = false; o.userData.outline = true; mesh.add(o); return mesh; }
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.c = c; t.userData.x = x; return t;
}
// ---------------------------------------------------------------- geometrie
// arto rastremato con estremità arrotondate (dal perno verso il basso), seam dietro (phiStart = π)
export function limbGeo(L, r0, r1, seg = 12) {
  const p = [new THREE.Vector2(0, r0 * 0.55), new THREE.Vector2(r0 * 0.72, r0 * 0.4), new THREE.Vector2(r0, 0)];
  for (let i = 1; i <= 6; i++) { const u = i / 6; p.push(new THREE.Vector2(lerp(r0, r1, u) * (1 + 0.06 * Math.sin(u * Math.PI)), -L * u)); }
  p.push(new THREE.Vector2(r1 * 0.72, -L - r1 * 0.4), new THREE.Vector2(0.0001, -L - r1 * 0.55));
  return new THREE.LatheGeometry(p, seg, Math.PI, Math.PI * 2);
}
// profilo generico (lista [r, y]) ruotato attorno a y
export function latheGeo(prof, seg = 16, sz = 1) {
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)), seg, Math.PI, Math.PI * 2);
  if (sz !== 1) g.scale(1, 1, sz); g.computeVertexNormals(); return g;
}
// deformazione della testa anime: cranio largo, mascella stretta, mento appuntito
function headDeform(v) {
  const k = v.y < 0 ? Math.pow(-v.y, 1.5) : 0;
  v.x *= 1 - 0.3 * k; v.z = v.z > 0 ? v.z * (1 + 0.04 * k) : v.z * (1 - 0.18 * k); v.y *= v.y < 0 ? 1.08 : 1; return v;
}
function headGeo(r, a = {}) {
  const g = new THREE.SphereGeometry(1, 32, 24, a.ps ?? 0, a.pl ?? Math.PI * 2, a.ts ?? 0, a.tl ?? Math.PI); const P = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); headDeform(v); v.multiplyScalar(r * (a.k ?? 1)); v.y *= 1.08; P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
// ciocca di capelli: tubo lungo una curva, rastremato fino alla punta, leggermente schiacciato
export function lockGeo(pts, r0, o = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const seg = o.seg ?? 10, rad = o.rad ?? 6;
  const g = new THREE.TubeGeometry(curve, seg, 1, rad, false); const P = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const u = i / seg; curve.getPointAt(u, c); const r = r0 * (o.tip ?? 0.06 + (1 - (o.tip ?? 0.06)) * Math.pow(1 - u, o.pow ?? 0.9)) * (u < 0.12 ? 0.75 + 0.25 * u / 0.12 : 1);
    for (let j = 0; j <= rad; j++) { const idx = i * (rad + 1) + j; v.fromBufferAttribute(P, idx).sub(c); v.multiplyScalar(r); if (o.flat) v.z *= o.flat; v.add(c); P.setXYZ(idx, v.x, v.y, v.z); }
  }
  g.computeVertexNormals(); return g;
}
export function rbox(w, h, d, r = 0.02) { return new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)); }
export function mesh(geo, mat, parent, pos, rot, olw = 0.012) {
  const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = false;
  if (olw) ol(m, olw); if (parent) parent.add(m); return m;
}

// ---------------------------------------------------------------- volto anime (canvas 256×256 sulla calotta frontale)
const FACE_PL = 1.95, FACE_TS = 0.92, FACE_TL = 1.34;
function eyeShape(x, cx, cy, w, h, side, o) {
  // forma dell'occhio anime: palpebra superiore spessa e inclinata, angolo esterno appuntito
  const s = side;  // -1 sinistra dello schermo, +1 destra
  x.beginPath(); x.moveTo(cx - w * 0.5 * s, cy + h * 0.1);
  x.bezierCurveTo(cx - w * 0.42 * s, cy - h * 0.55, cx + w * 0.3 * s, cy - h * 0.62 - (o.sharp || 0) * h * 0.2, cx + w * 0.58 * s, cy - h * 0.32);
  x.bezierCurveTo(cx + w * 0.5 * s, cy + h * 0.35, cx + w * 0.1 * s, cy + h * 0.55, cx - w * 0.2 * s, cy + h * 0.45);
  x.closePath();
}
export function drawAnimeFace(A, st) {
  const P = A.pal, key = [st.expr, Math.round((st.mouth || 0) * 4), st.blink ? 1 : 0, Math.round((st.glow || 0) * 6), (st.look || 0).toFixed(1), Math.round((st.lookY || 0) * 4)].join('|');
  if (A.faceKey === key) return; A.faceKey = key;
  const x = A.faceTex.userData.x, ex = A.faceE.userData.x; x.clearRect(0, 0, 256, 256); ex.fillStyle = '#000'; ex.fillRect(0, 0, 256, 256);
  const e = st.expr || 'neutral', gl = st.glow || 0, look = (st.look || 0) * 6, lookY = (st.lookY || 0) * 5;
  const iris = gl > 0.05 ? P.irisGlow : P.iris, ink = '#1a1420';
  const EY = 140, EX = 45, EW = 47, EH = 48;
  const sh = { neutral: 0, determined: 0.5, angry: 1, shock: -0.2, worry: -0.3, pain: 0.6, sad: -0.4, smirk: 0.3, calm: 0.1, focus: 0.7 }[e] ?? 0;
  for (const s of [-1, 1]) {
    const cx = 128 + s * EX; let h = EH * ({ shock: 1.12, angry: 0.82, focus: 0.78, determined: 0.88, calm: 0.7, pain: 0.55, sad: 0.85 }[e] ?? 1);
    const closed = st.blink || (e === 'pain' && s === 1);
    if (closed) {
      x.strokeStyle = ink; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - EW * 0.5, EY + 2); x.quadraticCurveTo(cx, EY + (e === 'pain' ? -6 : 8), cx + EW * 0.5, EY + 2); x.stroke();
    } else {
      // bianco dell'occhio
      eyeShape(x, cx, EY, EW, h, s, { sharp: sh }); x.fillStyle = '#fbfbff'; x.fill();
      x.save(); eyeShape(x, cx, EY, EW, h, s, { sharp: sh }); x.clip();
      const ir = e === 'shock' ? 0.62 : 0.86, irx = cx + look + s * 1.5, iry = EY + 2 + lookY;
      const g = x.createLinearGradient(0, iry - h * 0.5, 0, iry + h * 0.5); g.addColorStop(0, P.irisD); g.addColorStop(0.55, iris); g.addColorStop(1, gl > 0.05 ? '#e8fbff' : P.irisL);
      x.fillStyle = g; x.beginPath(); x.ellipse(irx, iry, EW * 0.34 * ir, h * 0.5 * ir, 0, 0, 7); x.fill();
      x.fillStyle = gl > 0.05 ? '#0a3a8a' : '#0d0a14'; x.beginPath(); x.ellipse(irx, iry + 1, EW * 0.13 * ir, h * 0.2 * ir, 0, 0, 7); x.fill();
      x.strokeStyle = 'rgba(10,8,20,0.6)'; x.lineWidth = 2; x.beginPath(); x.ellipse(irx, iry, EW * 0.34 * ir, h * 0.5 * ir, 0, 0, 7); x.stroke();
      // riflessi
      x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(irx - 5 + s * 1, iry - h * 0.2, 5.2, 6.5, -0.4, 0, 7); x.fill();
      x.beginPath(); x.arc(irx + 5, iry + h * 0.18, 2.4, 0, 7); x.fill();
      // ombra della palpebra
      x.fillStyle = 'rgba(40,30,60,0.28)'; x.fillRect(cx - EW, EY - h, EW * 2, h * 0.38);
      x.restore();
      // palpebra superiore spessa + ciglia esterne
      x.strokeStyle = ink; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 6.5;
      x.beginPath(); x.moveTo(cx - EW * 0.52 * s, EY + h * 0.06); x.bezierCurveTo(cx - EW * 0.42 * s, EY - h * 0.55, cx + EW * 0.3 * s, EY - h * 0.62 - sh * h * 0.2, cx + EW * 0.62 * s, EY - h * 0.3); x.stroke();
      x.lineWidth = 4; x.beginPath(); x.moveTo(cx + EW * 0.56 * s, EY - h * 0.33); x.lineTo(cx + EW * 0.75 * s, EY - h * 0.42); x.stroke();
      x.lineWidth = 2.2; x.beginPath(); x.moveTo(cx - EW * 0.15 * s, EY + h * 0.47); x.quadraticCurveTo(cx + EW * 0.25 * s, EY + h * 0.47, cx + EW * 0.48 * s, EY + h * 0.22); x.stroke();
      // bagliore (canvas emissivo): solo l'iride
      if (gl > 0.05) { ex.fillStyle = `rgb(${Math.round(90 * gl)},${Math.round(200 * gl)},${Math.round(255 * gl)})`; ex.beginPath(); ex.ellipse(irx, iry, EW * 0.36, h * 0.5, 0, 0, 7); ex.fill(); }
      if (P.eyeE) { ex.fillStyle = P.eyeE; ex.beginPath(); ex.ellipse(irx, iry, EW * 0.36, h * 0.5, 0, 0, 7); ex.fill(); }
    }
    // sopracciglia
    const by = EY - 40 - ({ shock: 9, worry: 4, sad: 3 }[e] ?? 0), inner = { angry: 11, determined: 7, focus: 8, pain: 8, worry: -7, sad: -8, shock: -2, smirk: 3, calm: 1 }[e] ?? 0;
    x.strokeStyle = P.brow; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx - s * 20, by + inner); x.quadraticCurveTo(cx + s * 2, by - 6 + (e === 'smirk' && s > 0 ? -5 : 0), cx + s * 22, by + 2); x.stroke();
  }
  // naso (piccolo tratto) e bocca
  x.strokeStyle = 'rgba(150,80,70,0.7)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(130, 178); x.lineTo(127, 186); x.stroke();
  const m = clamp(st.mouth || 0), my = 210; x.strokeStyle = '#4a1a1e'; x.fillStyle = '#5a1a24'; x.lineWidth = 3.2; x.lineCap = 'round';
  if (e === 'shock' || m > 0.15 || e === 'angry') {
    const mw = e === 'shock' ? 10 : 9 + m * 6, mh = (e === 'shock' ? 12 : 2 + m * 12);
    x.beginPath(); x.ellipse(128, my + mh * 0.3, mw, Math.max(2, mh * 0.6), 0, 0, 7); x.fill(); x.stroke();
    if (e === 'angry') { x.fillStyle = '#fff'; x.fillRect(119, my - 3, 18, 4); }
  } else if (e === 'smirk') { x.beginPath(); x.moveTo(118, my + 1); x.quadraticCurveTo(130, my + 4, 140, my - 4); x.stroke(); }
  else if (e === 'worry' || e === 'sad' || e === 'pain') { x.beginPath(); x.moveTo(119, my + 3); x.quadraticCurveTo(128, my - 3, 137, my + 3); x.stroke(); }
  else { x.beginPath(); x.moveTo(121, my); x.quadraticCurveTo(128, my + 2, 135, my); x.stroke(); }
  // ombra del cappuccio (Kael): metà superiore del volto nell'oscurità, restano gli occhi dorati
  if (A.hoodShade) {
    const g = x.createLinearGradient(0, 60, 0, 200); g.addColorStop(0, 'rgba(6,4,12,1)'); g.addColorStop(0.72, 'rgba(6,4,12,0.97)'); g.addColorStop(1, 'rgba(6,4,12,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 205);
    for (const s of [-1, 1]) { const cx = 128 + s * 40; x.fillStyle = '#ffd45a'; x.beginPath(); x.ellipse(cx, EY, 15, 6, s * 0.18, 0, 7); x.fill(); x.fillStyle = '#fff6c8'; x.beginPath(); x.ellipse(cx, EY, 7, 3, 0, 0, 7); x.fill();
      ex.fillStyle = '#ffc840'; ex.beginPath(); ex.ellipse(cx, EY, 17, 7, s * 0.18, 0, 7); ex.fill(); }
  }
  A.faceTex.needsUpdate = true; A.faceE.needsUpdate = true;
}

// ---------------------------------------------------------------- palette
export const PAL = {
  leo: { skin: '#f6d2b8', hair: '#17161f', brow: '#17161f', iris: '#3a2c2a', irisD: '#120c0c', irisL: '#7a5a4a', irisGlow: '#39b8ff',
    jacket: '#1c1d24', jacketL: '#33353f', shirt: '#6e727e', pants: '#17181e', boot: '#2a2622', bootL: '#4a4038', belt: '#3a2e26', metal: '#b8bcc8', wrap: '#8a8e98' },
  aria: { skin: '#f8dccb', hair: '#d9dde8', hairS: '#9aa4bc', brow: '#a8b0c4', iris: '#3aa0ff', irisD: '#0a3a8a', irisL: '#b8ecff', irisGlow: '#8ae0ff',
    plate: '#dfe4ee', plateD: '#9aa6bc', trim: '#2f5fd0', cloth: '#1d2e6a', cape: '#2448a8', capeIn: '#14204a', boot: '#c8d0e0', gold: '#e2b44a' },
  kael: { skin: '#e8c8b0', hair: '#0a0810', brow: '#0a0810', iris: '#ffc840', irisD: '#8a5a00', irisL: '#fff0a0', irisGlow: '#ffc840',
    robe: '#15121f', robeL: '#2a2440', trim: '#c8963a', hood: '#100d18' },
  guer: { skin: '#f2c8a8', hair: '#c8362a', brow: '#8a2018', iris: '#5a3020', irisD: '#200c08', irisL: '#a87050', irisGlow: '#ff7a3a',
    jacket: '#8a5a2a', jacketL: '#c8913a', shirt: '#5a2018', pants: '#2a2220', boot: '#3a2a20', bootL: '#5a4030', belt: '#2a1a12', metal: '#c89a4a', wrap: '#6a5040' },
};
export function npcPal(seed, cls) {
  const r = seeded(seed * 31 + 7); const hairs = ['#3a2418', '#e0b45a', '#5a3a8a', '#2a5a9a', '#8a2a2a', '#d8d0c0', '#1a1a1a', '#c86a3a', '#4a8a5a'];
  const skins = ['#f6d2b8', '#f2c8a8', '#e0b090', '#c89070', '#fadcc6'];
  const cl = { guerriero: ['#7a3a2a', '#b8683a', '#a8a8b0'], maga: ['#4a2a8a', '#8a5ad8', '#e8d080'], assassino: ['#1e2028', '#3a3e4a', '#8a1a2a'], arciere: ['#2a5a32', '#6a9a4a', '#c8a060'], cittadino: ['#5a6a8a', '#a8b8d0', '#8a6a4a'] }[cls] || ['#5a5a6a', '#8a8a9a', '#aaa'];
  const h = hairs[Math.floor(r() * hairs.length)];
  return { skin: skins[Math.floor(r() * skins.length)], hair: h, brow: h, iris: ['#3a6aa8', '#5a3a20', '#3a8a5a', '#8a3a8a'][Math.floor(r() * 4)], irisD: '#100a14', irisL: '#c8d8e8', irisGlow: '#fff',
    jacket: cl[0], jacketL: cl[1], shirt: cl[1], pants: '#26242c', boot: '#3a2a22', bootL: '#5a4030', belt: '#2a1e18', metal: cl[2], wrap: cl[2] };
}

// ---------------------------------------------------------------- costruzione del personaggio
// o = { kind: 'leo'|'aria'|'kael'|'npc', pal, scale, seed, cls, lod }
export function character(o) {
  const P = o.pal || PAL[o.kind] || PAL.leo, kind = o.kind || 'npc', lod = o.lod ?? 1, fem = kind === 'aria' || o.fem;
  const A = { o: Object.assign({ scale: 1, seed: 0 }, o), pal: P, kind };
  const root = new THREE.Group(); A.root = root;
  const W0 = fem ? 0.92 : 1;                     // larghezza spalle
  // tessuti come texture di lathe (u attorno, u = 0.5 davanti; v dal basso all'alto)
  const torsoTex = canvasTex(256, 256, (x) => drawTorso(x, kind, P));
  const mSkin = toon(P.skin, { soft: 1 }), mHair = toon(P.hair), mPants = toon(P.pants || P.robe || '#222'), mBoot = toon(P.boot || '#333');
  // anche
  const hips = new THREE.Group(); hips.position.y = 0.9; root.add(hips); A.hips = hips;
  const pelvis = mesh(latheGeo([[0.0, -0.1], [0.12, -0.08], [0.155 * W0 + (fem ? 0.012 : 0), 0.0], [0.15 * W0, 0.09]], 14, 0.7), kind === 'aria' ? toon(P.cloth) : kind === 'kael' ? toon(P.robe) : toon(P.pants), hips);
  // busto
  const spine = new THREE.Group(); spine.position.y = 0.08; hips.add(spine); A.spine = spine;
  const chestProf = fem ? [[0.13, 0], [0.12, 0.08], [0.145, 0.2], [0.16, 0.29], [0.155, 0.36], [0.1, 0.42], [0.05, 0.44]] : [[0.145, 0], [0.14, 0.08], [0.16, 0.2], [0.18 * W0, 0.31], [0.175, 0.37], [0.11, 0.43], [0.05, 0.45]];
  const chest = mesh(latheGeo(chestProf, 18, 0.66), toon('#ffffff', { map: torsoTex }), spine); A.chest = chest;
  const neck = new THREE.Group(); neck.position.y = 0.43; spine.add(neck); A.neck = neck;
  mesh(limbGeo(0.07, 0.045, 0.05, 10), mSkin, neck, [0, 0.07, 0], null, 0.008);
  const head = new THREE.Group(); head.position.y = 0.09; neck.add(head); A.head = head;
  const HR = 0.118; A.HR = HR;
  const skull = mesh(headGeo(HR), mSkin, head, [0, 0.105, 0.005], null, 0.01); A.skull = skull;
  // volto
  A.faceTex = canvasTex(256, 256, () => {}); A.faceE = canvasTex(256, 256, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); });
  A.faceMat = new THREE.MeshToonMaterial({ map: A.faceTex, transparent: true, gradientMap: gradSkin(), emissive: new THREE.Color(0xffffff), emissiveMap: A.faceE, emissiveIntensity: 1.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = new THREE.Mesh(headGeo(HR, { ps: Math.PI / 2 - FACE_PL / 2, pl: FACE_PL, ts: FACE_TS, tl: FACE_TL, k: 1.006 }), A.faceMat); face.position.copy(skull.position); face.renderOrder = 2; head.add(face); A.face = face;
  // orecchie
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.026, 10, 8).scale(0.5, 1, 0.8), mSkin, head, [s * HR * 0.93, 0.1, -0.005], null, 0.006);
  // capelli
  A.hair = new THREE.Group(); A.hair.position.copy(skull.position); head.add(A.hair);
  if (kind === 'kael') buildHood(A, P); else buildHair(A, P, kind, lod, o.seed || 0);
  // braccia
  A.arm = {}; A.fore = {}; A.hand = {};
  for (const s of [-1, 1]) {
    const side = s > 0 ? 'L' : 'R';        // L = +x (sinistra del personaggio)
    const sh = new THREE.Group(); sh.position.set(s * 0.185 * W0, 0.375, 0); spine.add(sh); A.arm[side] = sh;
    const sleeve = kind === 'aria' ? toon(P.cloth) : kind === 'kael' ? toon(P.robe) : toon(P.jacket);
    mesh(limbGeo(0.27, fem ? 0.047 : 0.054, fem ? 0.04 : 0.046), sleeve, sh);
    const el = new THREE.Group(); el.position.y = -0.28; sh.add(el); A.fore[side] = el;
    const foreM = kind === 'aria' ? toon(P.plate) : kind === 'kael' ? toon(P.robe) : toon(P.wrap);
    mesh(limbGeo(0.24, fem ? 0.04 : 0.046, fem ? 0.032 : 0.036), foreM, el);
    if (kind === 'kael') mesh(latheGeo([[0.05, 0.02], [0.075, -0.12], [0.1, -0.26]], 12), toon(P.robeL, { side: THREE.DoubleSide }), el, [0, -0.02, 0], null, 0.008);
    const hand = new THREE.Group(); hand.position.y = -0.27; el.add(hand); A.hand[side] = hand;
    mesh(rbox(0.052, 0.075, 0.035, 0.016), kind === 'leo' || kind === 'guer' ? toon('#1e1e24') : kind === 'aria' ? toon(P.plateD) : mSkin, hand, [0, -0.02, 0.005], null, 0.007);
    mesh(rbox(0.018, 0.04, 0.02, 0.008), mSkin, hand, [s * -0.028, -0.01, 0.018], [0, 0, s * 0.4], 0.005);
    if (kind === 'aria') { mesh(new THREE.SphereGeometry(0.085, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(1, 0.8, 1), toon(P.plate), sh, [s * 0.015, 0.02, 0], [0, 0, s * 0.35], 0.01); }
    if (kind === 'leo' && s > 0) mesh(new THREE.SphereGeometry(0.075, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.7, 1), toon(P.jacketL), sh, [0.012, 0.02, 0], [0, 0, 0.35], 0.01);
  }
  // gambe
  A.leg = {}; A.shin = {};
  for (const s of [-1, 1]) {
    const side = s > 0 ? 'L' : 'R';
    const hp = new THREE.Group(); hp.position.set(s * 0.085 * W0, -0.02, 0); hips.add(hp); A.leg[side] = hp;
    mesh(limbGeo(0.4, fem ? 0.066 : 0.07, 0.05), kind === 'aria' ? toon('#1a1e2e') : mPants, hp);
    const kn = new THREE.Group(); kn.position.y = -0.42; hp.add(kn); A.shin[side] = kn;
    const bootM = kind === 'aria' ? toon(P.boot) : mBoot;
    mesh(limbGeo(0.38, 0.055, 0.04), bootM, kn);
    mesh(rbox(0.085, 0.06, 0.2, 0.03), bootM, kn, [0, -0.43, 0.04], null, 0.008);
    if (kind === 'leo' || kind === 'guer') { mesh(latheGeo([[0.062, -0.02], [0.064, 0.03]], 12), toon(P.bootL), kn, [0, -0.1, 0], null, 0.006); mesh(latheGeo([[0.058, -0.02], [0.06, 0.02]], 12), toon(P.bootL), kn, [0, -0.24, 0], null, 0.006); }
    if (kind === 'aria') mesh(new THREE.SphereGeometry(0.06, 12, 8).scale(1, 0.8, 0.9), toon(P.plate), kn, [0, 0, 0.03], null, 0.008);
  }
  // vestiti specifici
  if (kind === 'leo' || kind === 'guer' || kind === 'npc') buildAdventurer(A, P, kind);
  if (kind === 'aria') buildArmor(A, P);
  if (kind === 'kael') buildRobe(A, P);
  root.traverse(m => { if (m.isMesh && !m.userData.outline) m.castShadow = true; });
  drawAnimeFace(A, { expr: 'neutral' });
  return A;
}

function drawTorso(x, kind, P) {
  // u: 0..256 attorno (128 = davanti), v: 0 = alto (collo), 256 = basso (vita)
  if (kind === 'aria') {
    x.fillStyle = P.cloth; x.fillRect(0, 0, 256, 256);
    // corazza: piastra pettorale argento con bordi blu e un fregio oro
    x.fillStyle = P.plate; x.beginPath(); x.moveTo(60, 40); x.quadraticCurveTo(128, 20, 196, 40); x.lineTo(190, 190); x.quadraticCurveTo(128, 215, 66, 190); x.closePath(); x.fill();
    x.fillStyle = P.plateD; x.fillRect(124, 40, 8, 160);
    x.strokeStyle = P.trim; x.lineWidth = 9; x.beginPath(); x.moveTo(60, 40); x.quadraticCurveTo(128, 20, 196, 40); x.lineTo(190, 190); x.quadraticCurveTo(128, 215, 66, 190); x.closePath(); x.stroke();
    x.fillStyle = P.gold; x.beginPath(); x.moveTo(128, 70); x.lineTo(142, 92); x.lineTo(128, 114); x.lineTo(114, 92); x.closePath(); x.fill();
    x.fillStyle = '#7ad8ff'; x.beginPath(); x.arc(128, 92, 6, 0, 7); x.fill();
    x.fillStyle = P.plate; x.fillRect(0, 222, 256, 34); x.fillStyle = P.trim; x.fillRect(0, 222, 256, 6);
    return;
  }
  if (kind === 'kael') {
    x.fillStyle = P.robe; x.fillRect(0, 0, 256, 256);
    x.fillStyle = P.robeL; x.fillRect(110, 0, 36, 256);
    x.strokeStyle = P.trim; x.lineWidth = 5; x.beginPath(); x.moveTo(110, 0); x.lineTo(110, 256); x.moveTo(146, 0); x.lineTo(146, 256); x.stroke();
    x.fillStyle = P.trim; for (let y = 30; y < 256; y += 50) { x.beginPath(); x.arc(128, y, 6, 0, 7); x.fill(); }
    x.fillStyle = '#2a1e14'; x.fillRect(0, 200, 256, 22); x.fillStyle = P.trim; x.fillRect(118, 198, 20, 26);
    return;
  }
  // avventuriero: giacca scura aperta su maglia grigia, cintura con fibbia, cuciture
  x.fillStyle = P.jacket; x.fillRect(0, 0, 256, 256);
  x.fillStyle = P.shirt; x.beginPath(); x.moveTo(104, 0); x.lineTo(152, 0); x.lineTo(146, 200); x.lineTo(110, 200); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(128, 20); x.lineTo(128, 200); x.stroke();
  x.strokeStyle = P.jacketL; x.lineWidth = 6; x.beginPath(); x.moveTo(104, 0); x.lineTo(110, 200); x.moveTo(152, 0); x.lineTo(146, 200); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 2; for (const u of [40, 216]) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, 256); x.stroke(); }
  // cinghia a tracolla
  x.strokeStyle = P.belt; x.lineWidth = 12; x.beginPath(); x.moveTo(160, 0); x.lineTo(90, 210); x.stroke(); x.fillStyle = P.metal; x.fillRect(118, 104, 14, 12);
  x.fillStyle = P.belt; x.fillRect(0, 200, 256, 30); x.fillStyle = P.metal; x.fillRect(116, 200, 24, 30); x.fillStyle = P.belt; x.fillRect(122, 207, 12, 16);
  x.fillStyle = P.jacket; x.fillRect(0, 230, 256, 26);
}
function buildAdventurer(A, P, kind) {
  // colletto alto, falde della giacca dietro, borsello, spallina
  mesh(latheGeo([[0.07, 0.0], [0.075, 0.035], [0.068, 0.06]], 14, 0.9), toon(P.jacket), A.neck, [0, -0.005, 0], null, 0.008);
  const tails = new THREE.Group(); tails.position.set(0, 0.02, -0.06); A.hips.add(tails); A.tails = tails;
  for (const s of [-1, 1]) { const t = mesh(rbox(0.12, 0.42, 0.018, 0.008).translate(0, -0.2, 0), toon(P.jacket), tails, [s * 0.07, 0, 0], [0.12, 0, s * 0.08], 0.008); }
  mesh(rbox(0.06, 0.07, 0.04, 0.012), toon(P.belt), A.hips, [0.13, 0.02, 0.06], null, 0.007);
  mesh(rbox(0.05, 0.06, 0.035, 0.012), toon(P.belt), A.hips, [-0.12, 0.02, -0.06], null, 0.007);
  if (kind === 'guer') { // spadone sulla schiena + pettorale in bronzo
    const sw = new THREE.Group(); sw.position.set(0, 0.25, -0.13); sw.rotation.z = 0.6; A.spine.add(sw);
    mesh(rbox(0.07, 0.9, 0.015, 0.006), toon('#c8ccd8'), sw, [0, 0.25, 0], null, 0.008); mesh(rbox(0.22, 0.04, 0.04, 0.01), toon(P.metal), sw, [0, -0.22, 0], null, 0.007);
    mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.9, 0.62), toon(P.metal), A.spine, [0, 0.27, 0.005], null, 0.01);
  }
}
function buildArmor(A, P) {
  // gonna d'armatura, mantello, cintura
  mesh(latheGeo([[0.155, 0.04], [0.175, -0.06], [0.2, -0.2], [0.21, -0.24]], 16, 0.8), toon(P.cloth, { side: THREE.DoubleSide }), A.hips, [0, 0, 0], null, 0.01);
  for (const s of [-1, 1]) mesh(rbox(0.13, 0.17, 0.02, 0.01), toon(P.plate), A.hips, [s * 0.11, -0.1, 0.12], [0.18, s * 0.35, 0], 0.008);
  mesh(latheGeo([[0.152, -0.02], [0.155, 0.03]], 16, 0.72), toon(P.gold), A.hips, [0, 0.06, 0], null, 0.007);
  const cape = new THREE.Group(); cape.position.set(0, 0.4, -0.08); A.spine.add(cape); A.cape = cape;
  const g = new THREE.CylinderGeometry(0.2, 0.34, 1.05, 16, 6, true, Math.PI * 0.62, Math.PI * 0.76); g.translate(0, -0.52, 0.04);
  const m = mesh(g, toon(P.cape, { side: THREE.DoubleSide }), cape, null, null, 0.01);
  mesh(latheGeo([[0.075, 0.0], [0.08, 0.04]], 14), toon(P.plate), A.neck, [0, 0, 0], null, 0.007);
}
function buildRobe(A, P) {
  // tunica lunga fino ai piedi (si apre un po' camminando), mantello con bordo dorato
  const robe = mesh(latheGeo([[0.16, 0.06], [0.2, -0.2], [0.27, -0.55], [0.33, -0.88]], 18, 0.85), toon(P.robe, { side: THREE.DoubleSide }), A.hips, [0, 0, 0], null, 0.012); A.robe = robe;
  mesh(latheGeo([[0.33, -0.86], [0.335, -0.9]], 18, 0.85), toon(P.trim), A.hips, null, null, 0.006);
  const cloak = new THREE.Group(); cloak.position.set(0, 0.41, -0.02); A.spine.add(cloak);
  const g = new THREE.CylinderGeometry(0.22, 0.42, 1.32, 18, 6, true, Math.PI * 0.55, Math.PI * 0.9); g.translate(0, -0.64, 0);
  mesh(g, toon(P.hood, { side: THREE.DoubleSide }), cloak, null, null, 0.012);
}
function buildHood(A, P) {
  A.hoodShade = true;
  const g = new THREE.SphereGeometry(A.HR * 1.42, 24, 18, Math.PI * 0.5 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.78);
  const hood = mesh(g, toon(P.hood, { side: THREE.DoubleSide }), A.hair, [0, 0.01, -0.01], null, 0.012); hood.scale.set(1, 1.05, 1.08);
  mesh(lockGeo([[0, 0.14, -0.1], [0, 0.22, -0.2], [0, 0.1, -0.3]], 0.05), toon(P.hood), A.hair, null, null, 0.008);
}
function buildHair(A, P, kind, lod, seed) {
  const R = A.HR, mH = toon(P.hair), r = seeded(seed * 13 + 5);
  // calotta
  mesh(headGeo(R, { tl: Math.PI * 0.31, k: 1.07 }), mH, A.hair, [0, 0.008, -0.006], null, 0.01);
  mesh(headGeo(R, { ps: Math.PI * 0.85, pl: Math.PI * 1.3, ts: 0.3, tl: Math.PI * 0.62, k: 1.06 }), mH, A.hair, [0, -0.01, -0.01], null, 0.01);
  const L = (pts, rad, o) => mesh(lockGeo(pts.map(p => [p[0] * R, p[1] * R, p[2] * R]), rad * R, o), mH, A.hair, null, null, 0.007);
  if (kind === 'leo') {
    // ciuffo spettinato sulla fronte (non copre gli occhi), ciocche laterali, punte dietro
    L([[-0.1, 0.95, 0.55], [-0.28, 0.6, 1.0], [-0.42, 0.18, 1.08]], 0.34); L([[0.15, 0.98, 0.5], [0.12, 0.62, 1.02], [0.02, 0.26, 1.1]], 0.32);
    L([[0.4, 0.88, 0.5], [0.55, 0.5, 0.92], [0.7, 0.15, 0.92]], 0.3); L([[-0.45, 0.85, 0.45], [-0.66, 0.45, 0.82], [-0.82, 0.08, 0.72]], 0.3);
    L([[0.0, 1.0, 0.35], [0.1, 1.18, 0.7], [0.3, 1.05, 1.0]], 0.26); L([[-0.3, 0.98, 0.3], [-0.42, 1.15, 0.62], [-0.62, 1.0, 0.9]], 0.24);
    for (const s of [-1, 1]) { L([[s * 0.8, 0.5, 0.25], [s * 1.0, 0.0, 0.45], [s * 0.98, -0.42, 0.42]], 0.28); L([[s * 0.85, 0.6, -0.3], [s * 1.1, 0.2, -0.45], [s * 1.25, -0.15, -0.55]], 0.26); }
    const back = [[0, 0.9, -0.6], [0.45, 0.75, -0.7], [-0.45, 0.75, -0.7], [0.25, 0.3, -0.9], [-0.25, 0.3, -0.9], [0, -0.1, -0.92]];
    for (const [x, y, z] of back) L([[x * 0.8, y, z * 0.8], [x * 1.2, y - 0.15, z * 1.3], [x * 1.45 + (r() - 0.5) * 0.2, y - 0.38, z * 1.6]], 0.3);
    L([[0.1, 1.0, -0.2], [0.25, 1.22, -0.5], [0.4, 1.18, -0.95]], 0.26); L([[-0.15, 1.0, -0.15], [-0.3, 1.25, -0.42], [-0.5, 1.2, -0.85]], 0.26); L([[0.0, 1.02, 0.0], [0.02, 1.3, -0.25], [-0.05, 1.32, -0.65]], 0.26);
  } else if (kind === 'aria') {
    // frangia elegante, ciocche che incorniciano il viso fino al petto, chioma lunga argentata sulla schiena
    L([[-0.05, 0.98, 0.5], [-0.25, 0.6, 1.02], [-0.32, 0.28, 1.08]], 0.32); L([[0.2, 0.95, 0.5], [0.22, 0.6, 1.02], [0.12, 0.3, 1.09]], 0.3); L([[0.45, 0.85, 0.5], [0.6, 0.45, 0.92], [0.66, 0.12, 0.92]], 0.28);
    for (const s of [-1, 1]) { L([[s * 0.8, 0.6, 0.45], [s * 1.02, -0.1, 0.55], [s * 0.98, -0.9, 0.42], [s * 0.9, -1.9, 0.5]], 0.3, { seg: 14 }); L([[s * 0.92, 0.5, 0.0], [s * 1.12, -0.3, -0.1], [s * 1.12, -1.4, -0.15], [s * 1.0, -2.3, -0.2]], 0.34, { seg: 14 }); }
    for (let i = 0; i < (lod > 0 ? 9 : 5); i++) { const a = (i / 8 - 0.5) * 2.1, x = Math.sin(a), z = -Math.cos(a); L([[x * 0.7, 0.6, z * 0.75], [x * 1.0, -0.2, z * 1.05], [x * 0.95, -1.6, z * 1.12], [x * 0.85, -3.0 - 0.3 * Math.cos(a * 2), z * 0.95]], 0.38, { seg: 16 }); }
    for (const s of [-1, 1]) mesh(new THREE.OctahedronGeometry(R * 0.12, 0).scale(0.6, 1, 0.4), toon(P.trim, { e: 0x1a3a8a }), A.hair, [s * R * 0.98, R * 0.35, R * 0.25], [0, 0, s * 0.3], 0.005);
  } else {
    // PNG: capigliatura semplice con punte casuali
    for (let i = 0; i < (lod > 0 ? 7 : 4); i++) { const a = (i / 6 - 0.5) * 2.6; L([[Math.sin(a) * 0.4, 0.95, Math.cos(a) * 0.45], [Math.sin(a) * 0.75, 0.6, Math.cos(a) * 0.85], [Math.sin(a) * 0.95, 0.25 + r() * 0.2, Math.cos(a) * 0.95]], 0.32); }
    for (let i = 0; i < (lod > 0 ? 5 : 3); i++) { const a = Math.PI + (i / 4 - 0.5) * 2.2; L([[Math.sin(a) * 0.5, 0.8, Math.cos(a) * 0.6], [Math.sin(a) * 0.95, 0.3, Math.cos(a) * 1.0], [Math.sin(a) * 1.1, -0.15, Math.cos(a) * 1.15]], 0.3); }
    if (kind === 'guer') for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 2.4; L([[Math.sin(a) * 0.3, 1.0, Math.cos(a) * 0.1], [Math.sin(a) * 0.55, 1.4, Math.cos(a) * 0.1 - 0.2], [Math.sin(a) * 0.8, 1.6, -0.5]], 0.28); }
  }
}

// ---------------------------------------------------------------- spade e oggetti
export function sword(o = {}) {
  const g = new THREE.Group(); const L = o.len ?? 0.95;
  const blade = mesh(rbox(o.w ?? 0.05, L, 0.012, 0.005).translate(0, L / 2 + 0.1, 0), toon(o.col ?? '#d8dde8', { e: o.e ?? 0x000000, ei: o.ei ?? 1 }), g, null, null, 0.006);
  mesh(rbox(0.012, L * 0.9, 0.014, 0.004).translate(0, L / 2 + 0.08, 0), toon(o.col2 ?? '#9aa2b4'), g, null, null, 0);
  mesh(rbox(o.guardW ?? 0.2, 0.03, 0.04, 0.01), toon(o.guard ?? '#c8a050'), g, [0, 0.09, 0], null, 0.006);
  mesh(limbGeo(0.14, 0.018, 0.018, 8), toon(o.grip ?? '#3a2a22'), g, [0, 0.08, 0], null, 0.005);
  mesh(new THREE.SphereGeometry(0.024, 10, 8), toon(o.guard ?? '#c8a050'), g, [0, -0.08, 0], null, 0.005);
  g.userData.blade = blade; return g;
}
// lama di energia blu (Taglio dell'Anomalia)
export function energyBlade() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(rbox(0.05, 1.25, 0.02, 0.01).translate(0, 0.72, 0), glowMat('#e8fbff')); g.add(core);
  const hal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.35, 10, 1, true).translate(0, 0.74, 0), new THREE.MeshBasicMaterial({ color: 0x2a9aff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); g.add(hal);
  g.userData.hal = hal; return g;
}

// ---------------------------------------------------------------- posa
// p = { x,y,z, ry, pitch, roll, walk (fase), run 0..1, amp, lean, twist, crouch, jump,
//       head [pitch,yaw,roll], aL/aR [alzata in avanti, rotazione, apertura laterale, gomito], lL/lR [avanti, apertura, ginocchio],
//       expr, mouth, glow, look, lookY, size, t, cape }
export function pose(A, p) {
  const o = A.o, r = A.root; r.visible = p.visible ?? true; if (!r.visible) return;
  let aL = [0, 0, 0, 0], aR = [0, 0, 0, 0], lL = [0, 0, 0], lR = [0, 0, 0], bob = 0, lean = p.lean ?? 0;
  const t = p.t ?? 0;
  if (p.walk != null) {
    const run = p.run ?? 0, a = (p.amp ?? 0.5) * (1 + run * 0.8), s = Math.sin(p.walk), c = Math.cos(p.walk);
    lL = [s * a, 0, Math.max(0, -c) * (0.5 + run * 1.1) + 0.1]; lR = [-s * a, 0, Math.max(0, c) * (0.5 + run * 1.1) + 0.1];
    aL = [-s * a * 0.8, 0, 0.08, 0.3 + run * 1.1]; aR = [s * a * 0.8, 0, 0.08, 0.3 + run * 1.1];
    bob = Math.abs(c) * 0.03 * (1 + run * 1.5); lean += run * 0.32;
  }
  const add = (b, v) => v ? b.map((q, i) => q + (v[i] || 0)) : b;
  aL = add(aL, p.aL); aR = add(aR, p.aR); lL = add(lL, p.lL); lR = add(lR, p.lR);
  const breathe = Math.sin(t * 2.2 + (o.seed || 0)) * 0.012, SZ = o.scale * (p.size ?? 1);
  r.position.set(p.x ?? 0, (p.y ?? 0) + (p.jump ?? 0) + bob * SZ - (p.crouch ?? 0) * 0.3 * SZ, p.z ?? 0);
  r.rotation.set(p.pitch ?? 0, p.ry ?? 0, p.roll ?? 0, 'YXZ'); r.scale.setScalar(SZ);
  const cr = p.crouch ?? 0;
  A.hips.position.y = 0.9; A.spine.rotation.set(lean + breathe + cr * 0.25, p.twist ?? 0, p.side ?? 0);
  const hd = p.head || [0, 0, 0]; A.neck.rotation.set((hd[0] || 0) * 0.4 - cr * 0.15, (hd[1] || 0) * 0.4, (hd[2] || 0) * 0.4); A.head.rotation.set((hd[0] || 0) * 0.6, (hd[1] || 0) * 0.6, (hd[2] || 0) * 0.6);
  for (const [side, a, s] of [['L', aL, 1], ['R', aR, -1]]) {
    A.arm[side].rotation.set(-a[0], a[1] * s, s * (a[2] + 0.06)); A.fore[side].rotation.set(-a[3], 0, 0);
  }
  for (const [side, l, s] of [['L', lL, 1], ['R', lR, -1]]) {
    A.leg[side].rotation.set(-l[0] - cr * 0.9, 0, s * (l[1] + 0.02)); A.shin[side].rotation.set(l[2] + cr * 1.6, 0, 0);
  }
  if (A.tails) A.tails.rotation.x = 0.1 + (p.run ?? 0) * 0.7 + Math.max(0, lL[0], lR[0]) * 0.5 + Math.sin(t * 3) * 0.03 + (p.cape ?? 0);
  if (A.cape) A.cape.rotation.x = 0.12 + (p.run ?? 0) * 0.6 + Math.sin(t * 2.6) * 0.04 + (p.cape ?? 0);
  const per = 3.6 + (o.seed || 0) * 0.37, ph = (t + (o.seed || 0) * 1.3) % per;
  drawAnimeFace(A, { expr: p.expr || 'neutral', mouth: p.mouth || 0, blink: p.blink ?? (ph < 0.11 && !['shock', 'pain'].includes(p.expr)), glow: p.glow || 0, look: p.look || 0, lookY: p.lookY || 0 });
}
// posizione mondiale di una parte (per camere e effetti)
const _v = new THREE.Vector3();
export function partPos(obj, off = [0, 0, 0]) { obj.updateWorldMatrix(true, false); _v.set(...off); obj.localToWorld(_v); return [_v.x, _v.y, _v.z]; }
export function headPos(A) { return partPos(A.skull || A.head, [0, 0.01, 0.02]); }
