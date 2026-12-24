// L'ANOMALIA — creature: bestia quadrupede (mostro della città, mostro della piazza col cristallo, lupi d'ombra, la bestia madre)
// e il guardiano di pietra del tempio. Stesso stile cel + contorno dei personaggi.
import { THREE, clamp, lerp, seeded } from './vx_engine.js';
import { toon, glowMat, mesh, limbGeo, latheGeo, lockGeo, rbox, canvasTex, ol } from './ano_rig.js';

function blob(r, sx, sy, sz, seed = 1, amt = 0.08) {
  const g = new THREE.IcosahedronGeometry(r, 4); const P = g.attributes.position, v = new THREE.Vector3(), rnd = seeded(seed);
  const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = 1 + amt * (Math.sin(v.x * 7 + ph[0]) * Math.sin(v.y * 6 + ph[1]) + 0.5 * Math.sin(v.z * 9 + ph[2])); v.multiplyScalar(n); v.x *= sx; v.y *= sy; v.z *= sz; P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
// ---------------------------------------------------------------- bestia
// o = { body, belly, horn, eye, glow, crystal (bool), spikes, scale, seed, shadow (lupo d'ombra) }
export function beast(o = {}) {
  const B = { o: Object.assign({ scale: 1, seed: 1 }, o) }; const root = new THREE.Group(); B.root = root;
  const mB = toon(o.body ?? '#3a2a4a'), mBe = toon(o.belly ?? '#5a4a6a'), mH = toon(o.horn ?? '#e8e0d0'), mE = glowMat(o.eye ?? '#ff3a2a');
  const OW = 0.02;
  const body = new THREE.Group(); body.position.y = 0.95; root.add(body); B.body = body;
  mesh(blob(0.5, 0.95, 0.85, 1.55, o.seed), mB, body, [0, 0, 0], null, OW);
  mesh(blob(0.42, 1.05, 0.95, 1.0, o.seed + 3), mB, body, [0, 0.12, 0.45], null, OW);      // spalle possenti
  mesh(blob(0.3, 1.0, 0.7, 1.4, o.seed + 5), mBe, body, [0, -0.22, 0.1], null, 0);
  // spine dorsali
  for (let i = 0; i < (o.spikes ?? 6); i++) { const z = 0.6 - i * 0.22; mesh(new THREE.ConeGeometry(0.07 + 0.03 * Math.sin(i), 0.32 - i * 0.02, 6), o.shadow ? toon('#140a1e', { e: o.glow ?? 0x8a2aff, ei: 0.25 }) : mH, body, [0, 0.5 - Math.abs(z - 0.2) * 0.25, z], [-0.5, 0, 0], 0.01); }
  // cristallo sul petto (punto debole)
  if (o.crystal) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0).scale(0.8, 1.2, 0.6), glowMat(o.crystal === true ? '#ff4a6a' : o.crystal)); c.position.set(0, -0.08, 0.98); body.add(c); B.crystal = c; ol(c, 0.012); }
  // collo e testa
  const neck = new THREE.Group(); neck.position.set(0, 0.18, 0.78); body.add(neck); B.neck = neck;
  mesh(blob(0.22, 1, 1, 1.3, o.seed + 7), mB, neck, [0, 0.05, 0.12], null, OW);
  const head = new THREE.Group(); head.position.set(0, 0.12, 0.35); neck.add(head); B.head = head;
  mesh(blob(0.26, 1.0, 0.85, 1.05, o.seed + 9, 0.05), mB, head, [0, 0.04, 0], null, OW);
  mesh(blob(0.17, 0.9, 0.6, 1.5, o.seed + 11, 0.04), mB, head, [0, -0.03, 0.27], null, OW);           // muso
  const jaw = new THREE.Group(); jaw.position.set(0, -0.1, 0.05); head.add(jaw); B.jaw = jaw;
  mesh(blob(0.14, 0.95, 0.4, 1.6, o.seed + 13, 0.03), mBe, jaw, [0, -0.04, 0.22], null, OW);
  const mT = toon('#f4efe6');
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    mesh(new THREE.ConeGeometry(0.022, 0.08, 5), mT, head, [s * (0.05 + i * 0.012), -0.1, 0.42 - i * 0.05], [Math.PI, 0, 0], 0.004);
    mesh(new THREE.ConeGeometry(0.02, 0.07, 5), mT, jaw, [s * (0.05 + i * 0.012), 0.0, 0.36 - i * 0.05], [0, 0, 0], 0.004);
  }
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8).scale(1.4, 0.7, 0.6), mE); e.position.set(s * 0.14, 0.1, 0.2); e.rotation.z = s * -0.35; head.add(e);
    mesh(lockGeo([[s * 0.16, 0.18, 0.0], [s * 0.3, 0.34, -0.12], [s * 0.36, 0.52, -0.32], [s * 0.3, 0.62, -0.52]], 0.065, { seg: 12 }), mH, head, null, null, 0.008);
  }
  // zampe (diagonali opposte per il passo)
  B.legs = [];
  for (const [x, z, front] of [[0.38, 0.55, 1], [-0.38, 0.55, 1], [0.36, -0.55, 0], [-0.36, -0.55, 0]]) {
    const hp = new THREE.Group(); hp.position.set(x, -0.1, z); body.add(hp);
    mesh(limbGeo(0.45, front ? 0.17 : 0.19, 0.11), mB, hp, [0, 0.05, 0], null, OW);
    const kn = new THREE.Group(); kn.position.y = -0.45; hp.add(kn);
    mesh(limbGeo(0.4, 0.1, 0.08), mB, kn, null, null, OW);
    const paw = mesh(blob(0.11, 1.1, 0.55, 1.4, o.seed + x * 10), mB, kn, [0, -0.45, 0.06], null, OW);
    for (const s of [-1, 0, 1]) mesh(new THREE.ConeGeometry(0.022, 0.08, 5), mH, kn, [s * 0.05, -0.47, 0.2], [Math.PI / 2, 0, 0], 0.003);
    B.legs.push({ hp, kn, front, x });
  }
  // coda
  let par = body, zz = -0.75; B.tail = [];
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(0, i === 0 ? 0.15 : 0, i === 0 ? zz : -0.2); par.add(g); mesh(limbGeo(0.22, 0.09 - i * 0.014, 0.075 - i * 0.014).rotateX(-Math.PI / 2 - 0.0), mB, g, null, null, 0.012); B.tail.push(g); par = g; }
  // simbolo rosso (emerge dal corpo nell'ep. 2)
  B.sigil = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: sigilTex('#ff2a3a'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  B.sigil.visible = false; root.add(B.sigil);
  root.traverse(m => { if (m.isMesh && !m.userData.outline) m.castShadow = true; });
  return B;
}
let SIG = {};
export function sigilTex(col) {
  if (SIG[col]) return SIG[col];
  SIG[col] = canvasTex(256, 256, (x) => {
    x.translate(128, 128); x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 12; x.lineWidth = 7;
    x.beginPath(); x.arc(0, 0, 100, 0, 7); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 84, 0, 7); x.stroke();
    x.lineWidth = 8; x.beginPath(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094; x.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); } x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(-40, -20); x.lineTo(40, 30); x.moveTo(40, -20); x.lineTo(-40, 30); x.stroke();
    x.fillStyle = col; x.beginPath(); x.arc(0, 8, 12, 0, 7); x.fill();
  });
  return SIG[col];
}
// p = { x,y,z, ry, walk (fase), run, lunge 0..1, roar 0..1, jaw, pitch, roll, headY, headP, dead 0..1, size, t, crystal (intensità), hit }
export function poseBeast(B, p) {
  const r = B.root; r.visible = p.visible ?? true; if (!r.visible) return;
  const S = B.o.scale * (p.size ?? 1), t = p.t ?? 0;
  const lunge = p.lunge ?? 0, roar = p.roar ?? 0, dead = p.dead ?? 0, hit = p.hit ?? 0;
  let bob = 0;
  r.position.set(p.x ?? 0, (p.y ?? 0), p.z ?? 0); r.rotation.set(0, p.ry ?? 0, 0); r.scale.setScalar(S);
  const breathe = Math.sin(t * 2.2) * 0.02;
  B.body.position.y = 0.95 - dead * 0.6 + (p.jump ?? 0); B.body.rotation.set((p.pitch ?? 0) - roar * 0.25 + lunge * 0.18 - hit * 0.25 + dead * 0.2, 0, (p.roll ?? 0) + dead * 0.9 + hit * 0.1);
  B.body.scale.set(1, 1 + breathe, 1);
  if (p.walk != null) {
    const a = 0.45 + (p.run ?? 0) * 0.35;
    B.legs.forEach((L, i) => { const ph = p.walk + (i === 0 || i === 3 ? 0 : Math.PI); const s = Math.sin(ph), c = Math.cos(ph); L.hp.rotation.set(-s * a, 0, 0); L.kn.rotation.set(Math.max(0, c) * 0.8 * (L.front ? -1 : 1), 0, 0); });
    bob = Math.abs(Math.cos(p.walk)) * 0.05 * (1 + (p.run ?? 0)); B.body.position.y += bob;
  } else B.legs.forEach((L) => { L.hp.rotation.set(L.front ? -lunge * 0.7 + roar * 0.3 : lunge * 0.5, 0, dead * (L.x > 0 ? 0.6 : -0.6)); L.kn.rotation.set((L.front ? -1 : 1) * (0.1 + lunge * 0.5 + dead * 0.6), 0, 0); });
  B.neck.rotation.set(-roar * 0.6 + lunge * 0.3 + (p.headP ?? 0) + dead * 0.4, (p.headY ?? 0), 0);
  B.head.rotation.set(-roar * 0.3, 0, Math.sin(t * 1.3) * 0.04);
  B.jaw.rotation.x = clamp((p.jaw ?? 0) + roar * 0.7 + lunge * 0.45 + 0.04 * Math.sin(t * 3));
  B.tail.forEach((g, i) => { g.rotation.set(0.2 - i * 0.05 + 0.1 * Math.sin(t * 2 + i), 0.25 * Math.sin(t * 1.6 + i * 0.6) * (1 + (p.run ?? 0)), 0); });
  if (B.crystal) { const k = p.crystal ?? 1; B.crystal.material.color.setRGB(1 * k + 0.2, 0.25 * k + 0.1, 0.4 * k + 0.1); B.crystal.rotation.y = t * 1.5; B.crystal.visible = k > 0.02; }
}

// ---------------------------------------------------------------- guardiano di pietra
export function golem(o = {}) {
  const G = { o: Object.assign({ scale: 1 }, o) }; const root = new THREE.Group(); G.root = root;
  const runeTex = canvasTex(256, 256, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#fff'; x.lineWidth = 5; const r = seeded(4);
    for (let i = 0; i < 14; i++) { let px = r() * 256, py = r() * 256; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { if (r() < 0.5) px += (r() - 0.5) * 90; else py += (r() - 0.5) * 90; x.lineTo(px, py); } x.stroke(); x.beginPath(); x.arc(px, py, 6, 0, 7); x.stroke(); } });
  const mS = toon(o.stone ?? '#6a6a78', { e: o.rune ?? 0x3af0ff, ei: 0, emap: runeTex }); G.mat = mS; const mD = toon('#4a4a58');
  const hips = new THREE.Group(); hips.position.y = 1.4; root.add(hips); G.hips = hips;
  mesh(rbox(1.1, 0.5, 0.7, 0.15), mS, hips, [0, 0, 0], null, 0.03);
  const torso = new THREE.Group(); torso.position.y = 0.25; hips.add(torso); G.torso = torso;
  mesh(rbox(1.7, 1.2, 1.0, 0.25), mS, torso, [0, 0.75, 0], null, 0.035);
  mesh(rbox(1.2, 0.5, 0.9, 0.15), mD, torso, [0, 0.15, 0.05], null, 0.03);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), glowMat(o.core ?? '#3af0ff')); core.position.set(0, 0.8, 0.52); torso.add(core); G.core = core;
  const head = new THREE.Group(); head.position.set(0, 1.45, 0.15); torso.add(head); G.head = head; G.skull = head;
  mesh(rbox(0.55, 0.45, 0.5, 0.12), mS, head, [0, 0.15, 0], null, 0.025);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8).scale(1.8, 0.7, 0.5), glowMat(o.eye ?? '#3af0ff')); eye.position.set(0, 0.17, 0.25); head.add(eye); G.eye = eye;
  G.arm = {}; G.fore = {};
  for (const s of [-1, 1]) {
    const side = s > 0 ? 'L' : 'R';
    const sh = new THREE.Group(); sh.position.set(s * 1.05, 1.15, 0); torso.add(sh); G.arm[side] = sh;
    mesh(blob(0.42, 1, 0.9, 1, 7 + s), mS, sh, [s * 0.1, 0.1, 0], null, 0.03);
    mesh(rbox(0.42, 0.9, 0.42, 0.12).translate(0, -0.5, 0), mS, sh, null, null, 0.028);
    const el = new THREE.Group(); el.position.y = -1.0; sh.add(el); G.fore[side] = el;
    mesh(rbox(0.5, 0.95, 0.5, 0.14).translate(0, -0.45, 0), mS, el, null, null, 0.03);
    mesh(rbox(0.62, 0.55, 0.62, 0.16), mD, el, [0, -1.05, 0.02], null, 0.03);
  }
  G.leg = {};
  for (const s of [-1, 1]) { const hp = new THREE.Group(); hp.position.set(s * 0.42, -0.2, 0); hips.add(hp); G.leg[s > 0 ? 'L' : 'R'] = hp;
    mesh(rbox(0.5, 0.75, 0.55, 0.14).translate(0, -0.35, 0), mS, hp, null, null, 0.03); mesh(rbox(0.62, 0.4, 0.8, 0.14), mD, hp, [0, -0.95, 0.08], null, 0.03); }
  root.traverse(m => { if (m.isMesh && !m.userData.outline) m.castShadow = true; });
  return G;
}
// p = { x,y,z, ry, rise (0 = sotto il pavimento, 1 = in piedi), slamL/slamR 0..1 (alza e schiaccia), punch, stagger, dead, rune, t, walk }
export function poseGolem(G, p) {
  const r = G.root, t = p.t ?? 0, S = G.o.scale * (p.size ?? 1); r.visible = p.visible ?? true; if (!r.visible) return;
  const rise = p.rise ?? 1, dead = p.dead ?? 0;
  r.position.set(p.x ?? 0, (p.y ?? 0) - (1 - rise) * 4.2 * S - dead * 0.6 * S, p.z ?? 0); r.rotation.set(0, p.ry ?? 0, 0); r.scale.setScalar(S);
  const st = p.stagger ?? 0;
  G.torso.rotation.set(-st * 0.35 + dead * 0.5 + (p.lean ?? 0), Math.sin(t * 0.7) * 0.04 + (p.twist ?? 0), st * 0.15 + dead * 0.3);
  G.head.rotation.set(-(p.look ?? 0), (p.headY ?? 0) + Math.sin(t * 0.9) * 0.05, 0);
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const sl = side === 'L' ? (p.slamL ?? 0) : (p.slamR ?? 0), up = sl < 0.6 ? sl / 0.6 : 1 - (sl - 0.6) / 0.4 * 1.15;
    const pu = side === 'R' ? (p.punch ?? 0) : 0;
    G.arm[side].rotation.set(-up * 2.6 - pu * 1.4 + 0.1 * Math.sin(t + s), 0, s * (0.15 + dead * 0.5));
    G.fore[side].rotation.set(-up * 0.6 - (1 - pu) * 0.15, 0, 0);
  }
  if (p.walk != null) { const w = Math.sin(p.walk) * 0.35; G.leg.L.rotation.x = -w; G.leg.R.rotation.x = w; } else { G.leg.L.rotation.x = 0; G.leg.R.rotation.x = 0; }
  const rk = p.rune ?? 1; G.mat.emissiveIntensity = rk * (1.4 + 0.3 * Math.sin(t * 4)); G.eye.visible = rk > 0.05; G.core.visible = rk > 0.05; G.core.rotation.set(t, t * 1.3, 0);
}
