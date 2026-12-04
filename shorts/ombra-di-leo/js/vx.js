// IL PAESE DOVE I COMMENTI DIVENTANO REALTÀ — cortometraggio voxel 3D, 9:16, 30 fps, 90 s
// SCENA 1 0-9 la scoperta (drago) · 2 9-21 il primo esperimento (100 pecore) · 3 21-36 il paese impazzisce (piscina, castello, cavalieri, sindaco)
// SCENA 4 36-52 il commento terribile (gigante) · 5 52-70 il colpo di scena (gigante buono) · 6 70-90 mille draghi, nero, "PARTE 2?"
import { THREE, boot, T, T1, say, shot, cam, render, post, subs, bigCap, comment, phoneScreen, burst, updateFX, KEY, envLerp, raw, pose, faceTo,
  clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, fmtN, wrapText, W, H } from './vx_engine.js';
import { buildWorld, poseDragon } from './vx_world.js';
import { rr } from './nrb_engine.js';
export { W, H };
export const meta = { DUR: 90, cues: [], mus: [] };
let S, SHOTS, BOLT; const V = new THREE.Vector3();

export async function init() {
  await boot(); S = buildWorld(); setupSheep(); setupBursts(); BOLT = makeBolt(); SHOTS = mkShots(); buildCues();
  ['DRAGO', 'REALTÀ', 'NONNO', 'COMMENTA', 'SCIOCCHEZZE', 'COMBINATO', 'TUTTI', 'FERMA', 'TUTTO', 'PAESE', 'ROBA', 'MILIONE', 'VISUALIZZAZIONI', 'FAMOSO', 'COMMENTI',
    'COMMENTO', 'GIGANTE', 'BUONO', 'EVVIVA', 'FATTA', 'TELEFONO', 'VIBRARE', 'LEO', 'BUTTA', 'ALTRO'].forEach(w => KEY.add(w));
}

// ---------------------------------------------------------------- atmosfera nel tempo
const ENV = {
  sunset: { top: '#3550a8', mid: '#ff9c55', bot: '#5d4a3c', sunCol: '#ffd08a', sunI: 3.0, sunC: '#ffb070', hs: '#a9c4ff', hg: '#7a5a3a', hi: 1.15, fog: '#f2a878', fn: 90, ff: 380, torch: 0.5, cloud: '#ffc4a2', exp: 1.0 },
  storm: { top: '#06050b', mid: '#2b1631', bot: '#0b0a0f', sunCol: '#000000', sunI: 0.45, sunC: '#9a7aff', hs: '#6a70a8', hg: '#2a2028', hi: 0.75, fog: '#2a1a30', fn: 60, ff: 300, torch: 1.8, cloud: '#2c2438', exp: 1.2 },
  gold: { top: '#5a4aa0', mid: '#ffd070', bot: '#6b5a3a', sunCol: '#fff0b0', sunI: 3.3, sunC: '#ffd890', hs: '#ffe6a8', hg: '#7a603a', hi: 1.3, fog: '#ffd890', fn: 90, ff: 380, torch: 0.5, cloud: '#ffe2a6', exp: 1.0 },
  dusk: { top: '#13133a', mid: '#e0502c', bot: '#3a2026', sunCol: '#ff7a40', sunI: 1.8, sunC: '#ff8a5a', hs: '#8a8ac8', hg: '#4a2a2a', hi: 0.95, fog: '#b04a3a', fn: 70, ff: 340, torch: 1.4, cloud: '#a84c4c', exp: 1.08 },
};
const EK = [[0, 'sunset'], [41.0, 'sunset'], [42.8, 'storm'], [56.8, 'storm'], [58.6, 'gold'], [64, 'gold'], [68, 'sunset'], [71, 'sunset'], [75, 'dusk'], [90, 'dusk']];
const FLASH = [[42.4, -60, -140], [45.3, 80, -160], [48.7, -30, -120], [51.2, 40, -110], [54.1, -80, -90]];
const SUN = new THREE.Vector3(-0.72, 0.3, 0.62).normalize();
function envAt(t) { let i = 0; while (i < EK.length - 2 && EK[i + 1][0] <= t) i++; const [t0, a] = EK[i], [t1, b] = EK[i + 1]; return envLerp(ENV[a], ENV[b], ease((t - t0) / (t1 - t0))); }
function stormFlash(t) { let f = 0; for (const [ft] of FLASH) { const d = t - ft; if (d >= 0 && d < 0.35) f = Math.max(f, (d < 0.06 ? 1 : 0.55 * (1 - d / 0.35)) * (Math.sin(d * 70) > -0.3 ? 1 : 0.3)); } return f; }
let EXPO = 1;
function applyEnv(t, tgt = [0, 0, 4]) {
  const e = envAt(t), lf = stormFlash(t);
  S.sky.u.top.value.copy(raw(e.top)).lerp(raw('#8a80c0'), lf * 0.5); S.sky.u.mid.value.copy(raw(e.mid)).lerp(raw('#d8d0ff'), lf * 0.6); S.sky.u.bot.value.copy(raw(e.bot)); S.sky.u.sunCol.value.copy(raw(e.sunCol)); S.sky.u.sunDir.value.copy(SUN);
  S.sun.color.set(e.sunC); S.sun.intensity = e.sunI; S.sun.target.position.set(...tgt); S.sun.position.set(tgt[0], tgt[1], tgt[2]).addScaledVector(SUN, 160); S.sun.target.updateMatrixWorld();
  S.hemi.color.set(e.hs); S.hemi.groundColor.set(e.hg); S.hemi.intensity = e.hi + lf * 2.4;
  S.scene.fog.color.set(e.fog); S.scene.fog.near = e.fn; S.scene.fog.far = e.ff;
  S.torchL.forEach((l, i) => { l.intensity = e.torch * 40 * (0.85 + 0.15 * noise(t * 7, i)); });
  S.flames.forEach(m => { m.material.emissiveIntensity = 1.6 + e.torch * 0.8 + 0.3 * noise(t * 8); });
  S.cloudMat.color.set(e.cloud); S.clouds.rotation.y = t * 0.004 + (t > 41 ? (t - 41) * 0.01 : 0);
  S.sky.mesh.position.copy(window.__camPos || new THREE.Vector3());
  S.waterTex.offset.set(t * 0.06, Math.sin(t * 0.8) * 0.05);
  // lampo verde (il primo commento si avvera) e luce dorata (il gigante diventa buono)
  S.flashL.position.set(0, 4, 6.3); S.flashL.intensity = t > 6.15 && t < 6.9 ? 600 * (1 - (t - 6.15) / 0.75) * (Math.sin(t * 90) > -0.5 ? 1 : 0.4) : 0;
  const gk = ramp(t, 56.9, 57.6) * (1 - ramp(t, 60.0, 61.2)); S.goldL.position.set(G2[0] - 4, 14, G2[1] + 6); S.goldL.intensity = gk * 2500;
  S.aura.position.set(G2[0], 26, G2[1]); S.aura.material.opacity = gk * 0.32; S.aura.rotation.y = t * 0.6; S.aura.scale.set(1 + 0.05 * Math.sin(t * 6), 1, 1 + 0.05 * Math.sin(t * 6));
  EXPO = e.exp;
}
// fulmine (verde all'inizio, bianco-viola durante la tempesta)
function makeBolt() {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x9dff8a, toneMapped: false, fog: false }); const segs = [];
  for (let k = 0; k < 16; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m); g.add(b); segs.push(b); }
  S.scene.add(g); return { g, m, segs };
}
function setBolt(t) {
  let on = null;
  if (t > 6.12 && t < 6.5) on = { seed: 3, to: [0, 0, 6.3], top: 70, w: 0.35, col: 0x9dff8a, k: 1 - (t - 6.12) / 0.38 };
  for (const [ft, x, z] of FLASH) if (t > ft && t < ft + 0.22) on = { seed: Math.floor(ft * 10), to: [x, 0, z], top: 140, w: 1.6, col: 0xe8dcff, k: 1 };
  BOLT.g.visible = !!on; if (!on) return;
  BOLT.m.color.setHex(on.col); const r = seeded(on.seed + Math.floor(t * 20)); let p = [on.to[0] + (r() - 0.5) * 8, on.top, on.to[2] + (r() - 0.5) * 8];
  BOLT.segs.forEach((b, k) => {
    const y = on.top * (1 - (k + 1) / 16); const q = k === 15 ? on.to.slice() : [lerp(p[0], on.to[0], 0.25) + (r() - 0.5) * on.top * 0.05, y, lerp(p[2], on.to[2], 0.25) + (r() - 0.5) * on.top * 0.05];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, mz = (p[2] + q[2]) / 2, L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    b.position.set(mx, my, mz); b.scale.set(on.w, L, on.w); b.lookAt(q[0], q[1], q[2]); b.rotateX(Math.PI / 2); p = q;
  });
}

// ---------------------------------------------------------------- coreografia
const BENCH = [-9.3, 6.0], LEO2 = [-7.4, 7.8], LEO3 = [-3, 8], LEO4 = [-1, 9], NON3 = [-8.4, 7.4], NON4 = [-3.2, 9.6], SIN_END = [-1.3, 8.5], SIN5 = [1.5, 10.3];
const G0 = [100, -100], G1 = [60, -60], G2 = [40, -40];
function leoState(t) {
  if (t < 9.0) return { x: 0, z: 9, ry: 0 };
  if (t < 10.8) { const k = (t - 9.0) / 1.8; return { x: lerp(0, LEO2[0], k), z: lerp(9, LEO2[1], k), ry: faceTo([0, 9], LEO2), walk: (t - 9) * 13, run: 1 }; }
  if (t < 21.0) return { x: LEO2[0], z: LEO2[1], ry: faceTo(LEO2, BENCH) };
  if (t < 36.0) return { x: LEO3[0], z: LEO3[1], ry: 0 };
  return { x: LEO4[0], z: LEO4[1], ry: 0 };
}
const PH = [-1.25, 0.32, 0.12];        // braccio destro che regge il telefono davanti al viso
function poseLeo(t, ov = {}) {
  const s = leoState(t); const p = { t, x: s.x, z: s.z, ry: s.ry, walk: s.walk, run: s.run, expr: 'smile', mouth: say(t, 1, 3, 8, 13, 16, 17, 19), aR: PH, head: [0.32, 0, 0] };
  if (t < 3.2) { p.expr = 'smile'; }
  else if (t < 6.15) { p.expr = 'laugh'; p.head = [0.02, 0, Math.sin(t * 7) * 0.06]; p.jump = Math.abs(Math.sin(t * 9)) * 0.05; p.aL = [-0.5, 0, 0.35]; p.lean = -0.06; }
  else if (t < 9.0) { p.expr = 'shock'; p.head = [-0.05, 0, 0]; p.aL = [-0.7, 0, 0.6]; p.aR = [-1.0, 0.2, 0.45]; p.lean = -0.16; if (t > 8.25 && t < 8.75) { p.jump = Math.sin((t - 8.25) / 0.5 * Math.PI) * 0.7; p.aL = [-2.8, 0, 0.4]; p.aR = [-2.8, 0, 0.4]; } if (t > 8.25) p.expr = 'shock'; }
  else if (t < 10.8) { p.expr = 'laugh'; p.aR = [-1.4, 0, 0]; p.head = [0, 0, 0]; }
  else if (t < 12.5) { p.expr = 'smile'; p.aR = [-1.6, -0.25, 0]; p.head = [0.05, 0, 0]; }
  else if (t < 14.6) { p.expr = 'grin'; p.aR = [-1.0, 0.2, 0.1]; p.head = [0.0, 0.1, 0]; }
  else if (t < 16.0) { p.expr = 'smile'; }
  else if (t < 17.3) { p.expr = 'shock'; p.head = [-0.05, -0.3, 0]; p.aL = [-0.6, 0, 0.5]; }
  else if (t < 19.2) { p.expr = 'laugh'; p.head = [0, -0.4, 0.08 * Math.sin(t * 8)]; p.aL = [-0.4, 0, 0.3]; p.jump = Math.abs(Math.sin(t * 8)) * 0.04; }
  else if (t < 21.0) { p.expr = 'grin'; p.ry = ov.ry ?? 0.5; p.head = [0, 0, 0]; p.aR = [-0.3, 0, 0.1]; p.aL = [-0.2, 0, 0.1]; }
  else if (t < 23.4) { p.expr = 'laugh'; p.aR = [-2.25, 0.15, 0.25]; p.head = [-0.2, 0, 0.05 * Math.sin(t * 5)]; }
  else if (t < 26.0) { p.expr = t < 24.4 ? 'smile' : 'shock'; p.head = [0, 0, 0]; }
  else if (t < 28.3) { p.expr = 'laugh'; p.head = [-0.35, 0, 0]; p.aL = [-2.6, 0, 0.3]; }
  else if (t < 31.0) { p.expr = 'shock'; p.head = [-0.1, 0, 0]; }
  else if (t < 36.0) { p.expr = 'worry'; p.ry = faceTo(LEO3, SIN_END); p.aL = [-1.2, 0, 0.5]; p.aR = [-1.0, 0.2, 0.5]; p.lean = -0.12; p.head = [0.1, 0, 0]; }
  else if (t < 38.7) { p.expr = 'laugh'; p.jump = Math.abs(Math.sin((t - 36) * 6.5)) * 0.5; p.aL = [-2.9, 0, 0.3]; p.aR = [-2.7, 0, 0.2]; p.head = [-0.2, 0, 0]; }
  else if (t < 41.3) { p.expr = 'worry'; p.head = [0.38, 0, 0]; }
  else if (t < 44.4) { p.expr = 'worry'; p.head = [-0.55, 0, 0]; p.ry = -0.4; }
  else if (t < 47.0) { p.expr = 'shock'; p.head = [-0.35, 0, 0]; p.ry = faceTo(LEO4, G0); p.lean = -0.1; }
  else if (t < 49.5) { p.expr = 'worry'; p.pale = 0.3; p.ry = faceTo(LEO4, NON4); p.head = [0.1, 0, 0]; }
  else if (t < 52.5) { p.expr = 'shock'; p.ry = faceTo(LEO4, G1); p.head = [-0.3, 0, 0]; p.lean = -0.15; }
  else if (t < 55.0) { p.expr = 'worry'; p.aR = [-1.45, 0.35, 0.2]; p.head = [0.25, 0, 0]; p.ry = 0.3; }
  else if (t < 56.9) { p.expr = 'angry'; p.aR = [-2.6, 0, 0.1]; p.head = [-0.3, 0, 0]; p.ry = faceTo(LEO4, G2); }
  else if (t < 60.4) { p.expr = 'shock'; p.ry = faceTo(LEO4, G2); p.head = [-0.4, 0, 0]; p.aR = [-1.8, 0, 0.1]; }
  else if (t < 62.4) { p.expr = 'happy'; p.ry = faceTo(LEO4, G2); p.head = [-0.4, 0, 0]; p.aR = [-0.6, 0, 0.1]; }
  else if (t < 64.6) { p.expr = 'laugh'; p.ry = 0.2; p.aL = [-2.8, 0, 0.3]; p.aR = [-2.5, 0, 0.3]; p.jump = Math.abs(Math.sin(t * 7)) * 0.3; p.head = [0, 0, 0]; }
  else if (t < 66.8) { p.expr = 'laugh'; p.ry = 0.1; p.jump = Math.abs(Math.sin((t - 64.6) * 5.5)) * 0.6; p.aL = [-2.9, 0, 0.1]; p.aR = [-1.4, 0, 0.1]; p.head = [-0.1, 0, 0]; }
  else if (t < 70.0) { p.expr = t < 68.6 ? 'smile' : 'worry'; p.ry = 0.1; p.head = [0.35, 0, 0]; }
  else if (t < 73.0) { p.expr = 'worry'; p.ry = 0.1; p.head = [0.35, 0, 0]; }
  else { p.expr = 'pale'; p.pale = ramp(t, 73, 74.2); p.ry = 0.1; p.head = t < 79.5 ? [0.1, 0, 0] : [0.05, -0.5, 0]; p.aR = [-0.9, 0.2, 0.1]; }
  Object.assign(p, ov.p || {});
  pose(S.leo, p);
  // il telefono vibra
  const buzz = (t > 67.2 && t < 70.6 && (t * 3 % 1) < 0.45) ? 1 : 0; S.leo.phone.position.x = buzz ? Math.sin(t * 120) * 0.025 : 0;
  S.leo.phoneScreen.emissiveIntensity = 1.6 + (buzz ? 1.2 : 0) + (t > 38.8 && t < 41.3 ? -1.0 : 0);
  S.leo.phoneScreen.emissive.setHex(t > 38.8 && t < 41.3 ? 0xff3030 : t > 54.5 && t < 57 ? 0xffd060 : 0x9fd4ff);
}
function poseNonno(t) {
  const N = S.nonno;
  if (t < 16.6) { const ang = t > 12.4 && t < 14.8; pose(N, { t, x: BENCH[0], z: BENCH[1], ry: Math.PI / 2, sit: true, expr: ang ? 'angry' : t > 10.8 ? 'neutral' : 'neutral', mouth: say(t, 4),
    aL: ang ? [-1.7 + 0.6 * Math.sin(t * 11), 0, 0.1] : [-0.5, 0, 0.05], aR: [-0.4, 0, 0.1], head: t > 9.6 ? [0, 0.35, 0] : [0.3, 0, 0], lean: ang ? 0.08 : 0 }); return; }
  if (t < 17.7) { pose(N, { t, x: BENCH[0], z: BENCH[1], ry: Math.PI / 2 - 0.4, expr: 'shock', aL: [-0.9, 0, 0.3], aR: [-1.2, 0, 0.5], head: [-0.1, -0.2, 0], lean: -0.1 }); return; }
  if (t < 18.7) { const k = (t - 17.7) / 1.0; pose(N, { t, x: lerp(BENCH[0], -14.8, k), y: 0.75 + Math.abs(Math.sin(t * 14)) * 0.12, z: BENCH[1] - 0.2, ry: Math.PI / 2 + (t - 17.7) * 7, roll: -1.25,
    expr: 'shock', mouth: say(t, 6), aL: [-2.6 + Math.sin(t * 20) * 0.6, 0, 0.6], aR: [-2.6 + Math.cos(t * 20) * 0.6, 0, 0.6], lL: Math.sin(t * 18) * 0.5, lR: -Math.sin(t * 18) * 0.5 }); return; }
  if (t < 21.0) { pose(N, { t, x: -14.8, y: -0.62, z: 5.8, ry: Math.PI / 2 + 0.5, sit: true, expr: t < 19.25 ? 'angry' : 'worry', mouth: say(t, 6), head: [0, 0, Math.sin(t * 4) * 0.25],
    aL: [-0.4, 0, 0.5], aR: [-2.0 + Math.sin(t * 9) * 0.4, 0, 0.3] }); return; }
  if (t < 36.0) { pose(N, { t, x: NON3[0], z: NON3[1], ry: faceTo(NON3, [0, -10]) * 0.5 + 0.9, expr: t > 25.9 && t < 28.3 ? 'shock' : t > 28.3 ? 'angry' : 'worry', aL: [-0.35, 0, 0.08], aR: [-0.2, 0, 0.1], head: t > 25.9 && t < 28.3 ? [-0.4, 0, 0] : [0, 0, 0] }); return; }
  const p = { t, x: NON4[0], z: NON4[1], ry: faceTo(NON4, LEO4), expr: 'neutral', mouth: say(t, 15, 22), aL: [-0.4, 0, 0.08], aR: [-0.2, 0, 0.1], head: [0, 0, 0] };
  if (t < 41.3) { p.expr = 'angry'; p.ry = 0.4; }
  else if (t < 47.0) { p.expr = 'shock'; p.head = [-0.5, 0, 0]; p.ry = faceTo(NON4, G0); }
  else if (t < 49.5) { p.expr = 'angry'; p.aL = [-2.2 + 0.7 * Math.sin(t * 12), 0, 0.15]; p.lean = 0.12; p.ry = faceTo(NON4, [0.2, 11.4]); }
  else if (t < 57.0) { p.expr = 'worry'; p.ry = faceTo(NON4, G1); p.head = [-0.3, 0, 0]; }
  else if (t < 62.0) { p.expr = 'shock'; p.ry = faceTo(NON4, G2); p.head = [-0.4, 0, 0]; }
  else if (t < 70.0) { p.expr = t > 64.5 ? 'grin' : 'smile'; p.ry = faceTo(NON4, LEO4) + 0.4; }
  else if (t < 75.0) { p.expr = 'worry'; }
  if (t >= 75.0 && t < 85.5) p.ry = faceTo(NON4, [-0.8, 11.6]);
  else if (t < 76.3) { p.expr = 'worry'; p.head = [0.4, 0.2, 0]; p.lean = 0.12; }
  else if (t < 79.5) { p.expr = 'shock'; p.head = [lerp(0.4, -0.85, ramp(t, 76.3, 77.6)), 0, 0]; p.lean = -0.08; }
  else if (t < 81.7) { p.expr = 'angry'; p.aL = [-2.4 + 0.6 * Math.sin(t * 13), 0, 0.15]; p.aR = [-1.4, 0, 0.3]; p.lean = 0.15; p.head = [0, 0, 0]; }
  else { p.expr = 'shock'; p.head = [-0.6, 0, 0]; }
  pose(S.nonno, p);
}
function poseSindaco(t) {
  const A = S.sindaco;
  if (t < 31.0 || (t > 36 && t < 61.6)) { A.root.visible = false; return; }
  if (t < 32.7) { const k = (t - 31.0) / 1.7; const a = [19, -6]; pose(A, { t, x: lerp(a[0], SIN_END[0], k), z: lerp(a[1], SIN_END[1], k), ry: faceTo(a, SIN_END), walk: (t - 31) * 14, run: 1, expr: 'angry', mouth: say(t, 12), aL: [-2.5, 0, 0.3], aR: [-2.5, 0, 0.3] }); return; }
  if (t < 36.0) { pose(A, { t, x: SIN_END[0], z: SIN_END[1], ry: faceTo(SIN_END, LEO3), expr: 'angry', mouth: say(t, 12), jump: Math.abs(Math.sin(t * 9)) * 0.08,
    aL: [-2.6 + 0.5 * Math.sin(t * 12), 0, 0.35], aR: [-2.3 + 0.5 * Math.cos(t * 12), 0, 0.35], lean: 0.12 }); return; }
  if (t < 70.5) { pose(A, { t, x: SIN5[0], z: SIN5[1], ry: -0.2, expr: 'laugh', mouth: say(t, 18), jump: Math.abs(Math.sin(t * 7)) * 0.35, aL: [-2.9, 0, 0.3], aR: [-2.7 + 0.3 * Math.sin(t * 9), 0, 0.3] }); return; }
  pose(A, { t, x: SIN5[0], z: SIN5[1], ry: -0.2, expr: t > 77 ? 'pale' : 'worry', pale: ramp(t, 77, 78) * 0.6, head: t > 77 ? [-0.6, 0, 0] : [0, 0, 0], aL: [-0.5, 0, 0.3], aR: [-0.5, 0, 0.3] });
}
const VP = [[6, 13], [8.5, 9], [-12, 10.5], [-5, 13.5], [11, 3], [-12, -4], [4, -12], [-6, -12], [13, -8], [2.5, 14.5]];
const VC = [[3.4, 12.4], [4.6, 9.8], [-5.8, 11.8], [-1.6, 13.2], [5.6, 7.4], [-6.4, 8.0], [3.6, 6.2], [-4.4, 6.6], [6.8, 11.6], [0.6, 14.0]];
function poseVill(t) {
  S.vill.forEach((A, i) => {
    const P0 = VP[i], r = seeded(i * 31 + 5); const ph = r() * 6;
    if (t < 43.6) {
      const look = t > 25.9 ? [0, -10] : t > 21 ? LEO3 : t > 16 ? [0, 2] : LEO2;
      const ex = t > 16 && t < 21 ? (i % 3 ? 'laugh' : 'shock') : t > 24.4 && t < 31 ? (i % 2 ? 'shock' : 'laugh') : t > 31 ? 'worry' : 'neutral';
      pose(A, { t, x: P0[0], z: P0[1], ry: faceTo(P0, look), expr: ex, head: t > 25.9 && t < 31 ? [-0.45, 0, 0] : [0, Math.sin(t * 0.7 + ph) * 0.3, 0],
        aL: t > 24.4 && t < 31 && i % 2 ? [-2.6, 0, 0.2] : [Math.sin(t * 1.3 + ph) * 0.1, 0, 0.05], aR: [0, 0, 0.05], mouth: ex === 'laugh' ? 0.6 + 0.4 * Math.sin(t * 14 + i) : 0 });
    } else if (t < 52.6) {
      const dir = [P0[0] * 0.6 + (i % 2 ? 3 : -3), Math.abs(P0[1]) + 8]; const k = Math.max(0, t - 44.2 - r() * 0.8) * 5.5; const L = Math.hypot(dir[0], dir[1]);
      pose(A, { t, x: P0[0] + dir[0] / L * k, z: P0[1] + dir[1] / L * k, ry: Math.atan2(dir[0], dir[1]), walk: t * 14 + ph, run: k > 0 ? 1 : 0, expr: 'shock', mouth: 0.8, aL: k > 0 ? [-2.7, 0, 0.3] : [-0.5, 0, 0.4], aR: k > 0 ? [-2.7, 0, 0.3] : [-0.5, 0, 0.4] });
    } else if (t < 61.4) { A.root.visible = false; }
    else {
      const C = VC[i]; const up = t > 76.5;
      pose(A, { t, x: C[0], z: C[1], ry: faceTo(C, [-0.5, 9]) + (up ? 0 : 0), expr: up ? (i % 2 ? 'pale' : 'shock') : 'laugh', pale: up ? 0.5 : 0, mouth: up ? 0.6 : 0.5 + 0.5 * Math.sin(t * 13 + i),
        jump: up ? 0 : Math.abs(Math.sin(t * 7 + ph)) * 0.4, aL: up ? (i % 3 === 0 ? [-2.6, 0, 0.1] : [-0.6, 0, 0.5]) : [-2.9, 0, 0.3], aR: up ? [-0.6, 0, 0.5] : [-2.6 + 0.3 * Math.sin(t * 9 + i), 0, 0.3], head: up ? [-0.7, 0, 0] : [0, 0, 0] });
    }
  });
}
function dragonState(t) {
  if (t < 6.25) return { visible: false, x: 0, y: -50, z: 0, t };
  const pop = t < 6.6 ? 1 + 0.3 * Math.sin(ramp(t, 6.25, 6.6) * Math.PI) : 1;
  if (t < 9.0) return { t, x: Math.sin(t * 1.3) * 0.15, y: 1.75, z: 6.3, ry: 0, scale: ramp(t, 6.25, 6.45) * pop, headP: t > 8.15 && t < 8.45 ? 0.45 : t > 8.45 && t < 8.7 ? -0.3 : 0 };
  if (t < 10.8) { const s = leoState(t - 0.35); return { t, x: s.x + 0.8, y: 2.0, z: s.z - 0.6, ry: faceTo([0, 9], LEO2), rate: 1.4 }; }
  if (t < 19.2) { const lp = LEO2; return { t, x: lp[0] - 0.3, y: 3.0 + Math.sin(t * 2) * 0.1, z: lp[1] + 1.2, ry: t > 16 ? -1.2 + Math.sin(t * 3) * 0.4 : faceTo([lp[0] - 0.3, lp[1] + 1.2], BENCH), headP: t > 16 ? 0.2 : 0 }; }
  if (t < 21.0) { S.leo.root.updateMatrixWorld(true); S.leo.armL.getWorldPosition(V); return { t, x: V.x, y: V.y + 0.22, z: V.z, ry: S.leo.root.rotation.y, scale: 0.5, flap: 0.12 }; }
  if (t < 36.0) { const a = (t - 21) * 1.15; return { t, x: -1 + Math.cos(a) * 6.5, y: 4.2 + Math.sin(a * 2) * 0.8, z: 1 + Math.sin(a) * 6.5, ry: -a, roll: 0.45, rate: 1.2 }; }
  if (t < 57.0) { const sh = t > 44 ? Math.sin(t * 40) * 0.04 : 0; return { t, x: LEO4[0] - 1.6 + sh, y: 2.9, z: LEO4[1] - 1.2, ry: t > 44 ? faceTo([LEO4[0] - 0.7, LEO4[1] - 0.9], G1) : 0.4, headP: t > 44 ? -0.3 : 0, rate: t > 44 ? 1.6 : 1 }; }
  if (t < 70.0) { const a = (t - 57) * 2.2; return { t, x: LEO4[0] + Math.cos(a) * 2.4, y: 3.0 + Math.sin(a * 2) * 0.5, z: LEO4[1] - 1 + Math.sin(a) * 2.4, ry: -a, roll: 0.5, pitch: Math.sin(a) * 0.2, rate: 1.3 }; }
  return { t, x: LEO4[0] + 0.9, y: 2.3, z: LEO4[1] - 0.5, ry: Math.PI + 0.3, headP: -0.7, neckP: -0.3, rate: 1.6 };
}
function giantState(t) {
  if (t < 43.4) return null;
  const fz = (p) => faceTo(p, [0, 8]);
  if (t < 46.6) { const k = ease((t - 43.4) / 3.2); return { x: G0[0], y: lerp(-30, 0, k), z: G0[1], ry: fz(G0), expr: 'angry', aL: [-2.4 + k * 1.6, 0, 0.3], aR: [-2.6 + k * 1.8, 0, 0.3], head: [0.1, 0, Math.sin(t * 2) * 0.05], dist: 0 };
  }
  const d1 = Math.hypot(G1[0] - G0[0], G1[1] - G0[1]), d2 = Math.hypot(G2[0] - G1[0], G2[1] - G1[1]);
  if (t < 52.5) { const k = (t - 46.6) / 5.9; const x = lerp(G0[0], G1[0], k), z = lerp(G0[1], G1[1], k); return { x, y: 0, z, ry: fz([x, z]), expr: 'angry', walk: k * d1 * 0.32, amp: 0.42, dist: k * d1, head: [0.15, 0, 0] }; }
  if (t < 57.0) { const k = (t - 52.5) / 4.5; const e = 1 - (1 - k) * (1 - k); const x = lerp(G1[0], G2[0], e), z = lerp(G1[1], G2[1], e);
    return { x, y: 0, z, ry: fz([x, z]), expr: 'angry', walk: (d1 + e * d2) * 0.32, amp: 0.42 * (1 - k * 0.6), dist: d1 + e * d2, aR: [-2.7 * ramp(t, 53.6, 56.2), 0, 0.25], aL: [-0.6 * ramp(t, 53.6, 56.2), 0, 0.2], head: [0.2, 0, 0] }; }
  const base = { x: G2[0], y: 0, z: G2[1], ry: fz(G2) };
  if (t < 59.5) { const k = ramp(t, 57.0, 59.4); return { ...base, expr: t < 58.5 ? 'angry' : 'calm', glow: ramp(t, 57.6, 58.6), aR: [lerp(-2.7, -0.4, k), 0, 0.25], aL: [-0.4, 0, 0.2], head: [lerp(0.2, -0.1, k), 0, 0] }; }
  const kn = ramp(t, 59.5, 61.0);
  const wave = t > 62 && t < 67;
  return { ...base, expr: t < 60.6 ? 'calm' : 'smile', glow: 1 - 0.75 * ramp(t, 60.6, 62.5), kneel: kn, lean: 0.28 * kn, aR: [-0.5 * kn, 0, 0.2], aL: wave ? [-2.6 + 0.35 * Math.sin(t * 6), 0, 0.5 + 0.3 * Math.sin(t * 6)] : [-0.9 * kn, 0, 0.2],
    head: t > 73 ? [-0.55, 0, 0] : [0.15, 0, 0.12 * Math.sin(t * 1.5)] };
}
function poseGiant(t) {
  const g = giantState(t); if (!g) { S.giant.root.visible = false; return; }
  pose(S.giant, { t, ...g, mouth: 0 });
}
// pecore: posizione integrata a passi (stateless), rimbalzano sui bordi della piazza
const SHP = [];
function setupSheep() {
  const r = seeded(4242); const CC = [[-2, 2], [3, -2], [-5, -5], [6, 4], [1, 10], [-10, -1], [9, -9], [-6, 11], [11, 11], [-11, -11]];
  for (let i = 0; i < 100; i++) {
    const c = i % 10, tr = i < 12;
    const ts = 16.0 + c * 0.08 + r() * 0.05;
    const x0 = tr ? -1.6 + r() * 3 : CC[c][0] + (r() - 0.5) * 3, z0 = tr ? 4.9 + r() * 1.6 : CC[c][1] + (r() - 0.5) * 3;
    SHP.push({ ts: tr ? 16.0 + r() * 0.12 : ts, x0, z0, h0: tr ? -Math.PI / 2 : r() * 6.283, tr, sp: 0.85 + r() * 0.3, seed: r() * 10 });
  }
}
function sheepAt(i, t) {
  const s = SHP[i]; if (t < s.ts) return null;
  let x = s.x0, z = s.z0, h = s.h0, dist = 0; const dt = 0.1;
  for (let tg = s.ts; tg < t; tg += dt) {
    const step = Math.min(dt, t - tg), tau = tg - s.ts;
    let v = tau < 0.35 ? 0 : tg < 19.5 ? 6.0 : tg < 23 ? lerp(6.0, 0.9, (tg - 19.5) / 3.5) : 0.9;
    if (s.tr && tg < 18.8) v = tau < 0.35 ? 0 : 7.2;
    if (tg > 42.6 && tg < 53) v = 4.2; if (tg > 57 && tg < 61.5) v = 0.5; if (tg > 61.5 && tg < 70) v = 0.9; if (tg > 74.5) v = 3.6;
    v *= s.sp;
    if (!(s.tr && tg < 18.8)) h += (Math.sin(tg * 1.3 + s.seed * 1.7) * 0.9 + Math.sin(tg * 0.47 + s.seed)) * step * 0.9;
    x += Math.sin(h) * v * step; z += Math.cos(h) * v * step; dist += v * step;
    if (x > 15.5) { x = 15.5; h = -h; } if (x < -15.5) { x = -15.5; h = -h; } if (z > 16) { z = 16; h = Math.PI - h; } if (z < -15.5) { z = -15.5; h = Math.PI - h; }
  }
  const tau = t - s.ts, pop = tau < 0.35 ? Math.min(1.15, ease(tau / 0.25) * 1.15) : 1 + 0.15 * Math.max(0, 1 - (tau - 0.35) / 0.2);
  return { x, z, h, dist, pop };
}
function poseSheep(t) {
  for (let i = 0; i < 100; i++) {
    const s = sheepAt(i, t); if (!s) { S.sheep.hide(i); continue; }
    const ph = s.dist * 4.2, a = Math.sin(ph) * 0.75, hop = t > 61.5 && t < 70 ? Math.abs(Math.sin(t * 6 + i)) * 0.4 : 0;
    S.sheep.set(i, [s.x, hop, s.z], s.h, { leg0: [a, 0, 0], leg1: [-a, 0, 0], leg2: [-a, 0, 0], leg3: [a, 0, 0], head: [t > 76.5 ? -0.6 : Math.sin(t * 2 + i) * 0.1, 0, 0] }, s.pop);
  }
  S.sheep.done();
}
function poseKnights(t) {
  for (let i = 0; i < 40; i++) {
    const row = Math.floor(i / 5), col = i % 5, r = seeded(i * 13 + 1)();
    const ts = 28.6 + row * 0.08; if (t < ts || (t > 52.6 && t < 61.4)) { S.knights.hide(i); continue; }
    const x = -2.4 + col * 1.2; let z, ry = Math.PI, ph = 0, rots = {}, y = 0;
    const pop = t - ts < 0.3 ? ease((t - ts) / 0.25) * 1.12 : 1;
    if (t < 44.6) { z = Math.max(46 + row * 1.6 - 2.1 * Math.max(0, t - 28.9 - row * 0.05), 19 + row * 1.6); const moving = z > 19 + row * 1.6 + 0.01; ph = moving ? (t - ts) * 7 : 0;
      const a = Math.sin(ph) * 0.5; rots = { legL: [a, 0, 0], legR: [-a, 0, 0], armL: [-a * 0.6, 0, 0], armR: [-0.3, 0, 0], spear: [-0.3, 0, 0], tip: [-0.3, 0, 0], head: [t > 25.9 && t < 31 ? -0.3 : 0, 0, 0] }; }
    else if (t < 52.6) { const k = Math.max(0, t - 44.8 - r * 0.6); z = 19 + row * 1.6 + k * 6.5; ry = k > 0 ? 0 : Math.PI; ph = t * 14; const a = Math.sin(ph) * 0.9;
      rots = { legL: [a, 0, 0], legR: [-a, 0, 0], armL: [-2.6, 0, 0.3], armR: [-2.4, 0, -0.3], spear: [-2.4, 0, 0], tip: [-2.4, 0, 0], head: [0.2, 0, 0] }; }
    else { z = 22 + row * 1.6; const up = t > 76.5; y = up ? 0 : Math.abs(Math.sin(t * 6 + i)) * 0.3;
      rots = { armR: up ? [-0.4, 0, 0] : [-2.9, 0, 0], spear: up ? [-0.4, 0, 0] : [-2.9, 0, 0], tip: up ? [-0.4, 0, 0] : [-2.9, 0, 0], armL: up ? [-0.3, 0, 0] : [-1.6, 0, 0.2], head: [up ? -0.7 : 0, 0, 0] }; }
    S.knights.set(i, [x, y, z], ry, rots, pop);
  }
  S.knights.done();
}
// sciame: centinaia di draghi che arrivano da lontano e circondano il villaggio
const SW = [];
function poseSwarm(t) {
  if (!SW.length) { const r = seeded(999); for (let i = 0; i < 420; i++) SW.push({ a: (r() < 0.55 ? -Math.PI / 2 + (r() - 0.5) * 2.2 : r() * 6.283), R0: 140 + r() * 130, Rm: 34 + r() * 70, y: 16 + r() * 55, w: (0.25 + r() * 0.35) * (r() < 0.5 ? 1 : -1), ph: r() * 6, sp: 30 + r() * 22, d: r() * 1.8 }); }
  for (let i = 0; i < 420; i++) {
    const s = SW[i], tt2 = t - 76.3 - s.d; if (tt2 < 0) { S.swarm.hide(i); continue; }
    const R = Math.max(s.Rm, s.R0 - s.sp * tt2), circ = Math.max(0, tt2 - (s.R0 - s.Rm) / s.sp); const a = s.a + circ * s.w * 0.6 + tt2 * 0.02;
    const x = Math.cos(a) * R, z = Math.sin(a) * R, y = s.y + Math.sin(t * 1.3 + s.ph) * 3;
    const approaching = R > s.Rm + 0.1; const ry = approaching ? Math.atan2(-x, -z) : Math.atan2(-Math.sin(a) * s.w, Math.cos(a) * s.w);
    const f = Math.sin(t * 7 + s.ph) * 0.7; S.swarm.set(i, [x, y, z], ry, { wingL: [0, 0, f], wingR: [0, 0, -f], tail: [0, Math.sin(t * 3 + s.ph) * 0.3, 0] }, 1.6, { roll: approaching ? 0 : -s.w * 0.6 });
  }
  S.swarm.done();
}
function stage(t, o = {}) {
  applyEnv(t, o.tgt || [0, 0, 4]); setBolt(t);
  poseLeo(t, o.leo || {}); poseNonno(t); poseSindaco(t); poseVill(t); poseGiant(t); poseSheep(t); poseKnights(t); poseSwarm(t);
  poseDragon(S.dragon, dragonState(t));
  // castello che emerge dal terreno, piscina che compare
  const ck = ease((t - 26.1) / 1.9); S.castle.position.y = t < 26.1 ? -60 : lerp(-46, 0, ck) + (ck < 1 ? Math.sin(t * 50) * 0.25 : 0); S.castle.visible = t > 26.0;
  const pk = t - 24.45; S.pool.visible = pk > 0; S.pool.scale.setScalar(pk < 0 ? 0.001 : pk < 0.3 ? ease(pk / 0.25) * 1.12 : 1 + 0.12 * Math.max(0, 1 - (pk - 0.3) / 0.25));
  S.floatRing.position.y = 0.85 + Math.sin(t * 2) * 0.05; S.floatRing.rotation.y = t * 0.3;
  updateFX(t);
}
function R3(ctx, t, pos, look, fov, o = {}) {
  cam(pos, look, fov, { t, shake: o.shake || 0, roll: o.roll || 0 }); window.__camPos = new THREE.Vector3(...pos);
  S.sky.mesh.position.set(...pos); render(ctx, S.scene, { exposure: EXPO * (o.exp ?? 1) });
}
const headOf = (A, dy = 0) => { A.root.updateMatrixWorld(true); A.headMesh.getWorldPosition(V); return [V.x, V.y + dy, V.z]; };
const zoom = (u, a, b, d = 0.18) => lerp(a, b, ease(u / d));

// ---------------------------------------------------------------- bursts (scoppi magici, polvere, coriandoli)
const GREEN = ['#7dff6a', '#d6ffc9', '#3bdc4a', '#ffffff'], GOLD = ['#ffd84a', '#fff2a8', '#ffb020', '#ffffff'], DUST = ['#8a7a6a', '#a89a88', '#6a5a4a', '#b8a890'];
const STEPS = [];
function setupBursts() {
  burst(6.25, [0, 1.6, 6.3], { n: 110, spd: 8, col: GREEN, ringY: 0.1, gs: 9, ringR: 7 });
  burst(8.25, [0, 1.8, 7.6], { n: 50, col: ['#ff8a1a', '#ffd23a', '#ff3a10', '#ffb347'], spd: 3.2, up: 1, grav: -1.5, life: 0.75, size: 0.18, ring: false, glow: 0.8, gs: 2.5 });
  burst(8.55, [0, 2.15, 9], { n: 22, col: ['#3a3a3a', '#5a5a5a', '#7a7a7a'], spd: 0.7, shape: 'up', rad: 0.25, h0: 0.05, life: 1.8, size: 0.13, ring: false, glow: 0 });
  const CC = [[-2, 2], [3, -2], [-5, -5], [6, 4], [1, 10], [-10, -1], [9, -9], [-6, 11], [11, 11], [-11, -11]];
  CC.forEach(([x, z], c) => burst(16.0 + c * 0.08, [x, 0.8, z], { n: 34, spd: 5, col: GREEN, ringY: 0.1, gs: 5, ringR: 4 }));
  burst(16.02, [0, 0.8, 5.6], { n: 40, spd: 5, col: GREEN, ringY: 0.1, gs: 5, ringR: 4 });
  burst(24.45, [0, 0.8, -4], { n: 180, col: ['#bfe6ff', '#ffffff', '#4aa8ff', '#7dff6a'], spd: 9, up: 3, grav: 9, life: 1.5, size: 0.2, ringR: 9, gs: 12, ringY: 0.1 });
  burst(26.1, [0, 3, -38], { n: 120, spd: 13, col: GREEN, gs: 22, ringR: 22, ringY: 0.2, life: 1.3 });
  const r = seeded(31);
  for (const w of [26.15, 26.8, 27.4]) for (let x = -20; x <= 20; x += 8) burst(w + r() * 0.2, [x + r() * 3, 0.5, -38.5 + r() * 2], { n: 46, col: DUST, spd: 7, up: 2.4, grav: 4, life: 2.2, size: 0.5, ring: false, glow: 0 });
  for (let row = 0; row < 8; row++) burst(28.6 + row * 0.08, [0, 1, 46 + row * 1.6], { n: 30, spd: 4.5, col: GREEN, gs: 5, ringR: 4, ringY: 0.1 });
  // passi del gigante (polvere quando è vicino) — calcolati dalla stessa camminata di giantState
  let last = null;
  for (let t = 46.6; t < 57.0; t += 1 / 30) {
    const g = giantState(t); if (!g || g.walk == null) continue; const n = Math.floor(g.walk / Math.PI);
    if (last != null && n !== last) { STEPS.push([t, g.x, g.z]); if (Math.hypot(g.x, g.z) < 115) burst(t, [g.x + Math.cos(g.ry) * (n % 2 ? 2 : -2), 0.5, g.z - Math.sin(g.ry) * (n % 2 ? 2 : -2)], { n: 50, col: DUST, spd: 8, up: 2, grav: 4, life: 2.0, size: 0.8, ringR: 10, ringY: 0.15, glow: 0, gs: 1 }); }
    last = n;
  }
  burst(57.0, [G2[0], 13, G2[1]], { n: 200, col: GOLD, spd: 15, gs: 34, ringR: 28, ringY: 0.2, life: 1.6, size: 0.3 });
  for (let k = 0; k < 7; k++) burst(57.2 + k * 0.42, [G2[0], 0.5, G2[1]], { shape: 'up', rad: 8, h0: 4, n: 70, spd: 6, col: GOLD, life: 2.2, size: 0.35, ring: false, glow: 0 });
  burst(61.0, [G2[0] - 2, 0.6, G2[1] + 3], { n: 90, col: DUST, spd: 9, up: 1.5, grav: 4, life: 2.2, size: 0.8, ringR: 16, ringY: 0.15, glow: 0 });
  const r2 = seeded(62);
  for (let k = 0; k < 9; k++) burst(62.6 + k * 0.5, [(r2() - 0.5) * 12, 9 + r2() * 2, 3 + r2() * 10], { n: 80, col: ['#ff4d6d', '#ffd60a', '#4dd0ff', '#7dff6a', '#c77dff', '#ffffff'], spd: 6, up: 2, grav: 5, life: 2.4, size: 0.16, ring: false, glow: 0.4, gs: 4 });
}

// ---------------------------------------------------------------- inquadrature (una ogni 2-4 s; tagli rapidi nei primi 3 s)
const mkShots = () => [
  // ===== SCENA 1 — L'INCREDIBILE SCOPERTA
  [0, (ctx, t, u) => { stage(t); const k = ease(u / 1.05); R3(ctx, t, lerp3([-70, 80, 110], [-12, 14, 30], k), lerp3([0, 0, -10], [0, 2, 6], k), 50, { roll: lerp(-0.12, 0, k) }); }],
  [1.05, (ctx, t, u) => { stage(t); R3(ctx, t, lerp3([2.2, 2.1, 13.6], [1.1, 1.95, 11.7], ease(u / 0.75)), [0, 1.6, 9], 40); }],
  [1.8, (ctx, t, u) => { stage(t); R3(ctx, t, [0.7, 2.4, 7.5], [-0.1, 1.5, 9.6], 46); }],
  [3.2, (ctx, t, u) => { stage(t); R3(ctx, t, lerp3([0.5, 1.85, 11.3], [0.35, 1.82, 10.9], ease(u / 1.5)), [0, 1.78, 9], 38); }],
  [4.7, (ctx, t, u) => { stage(t); R3(ctx, t, lerp3([2.4, 1.1, 13.4], [2.0, 1.15, 12.8], ease(u / 1.45)), [0, 2.0, 8.5], 46); }],
  [6.15, (ctx, t, u) => { stage(t, { tgt: [0, 0, 6] }); R3(ctx, t, [9.5, 3.2, 15], [0, 2.4, 6.5], 48, { shake: u < 0.3 ? 0.25 : 0.05 }); }],
  [6.6, (ctx, t, u) => { stage(t); R3(ctx, t, lerp3([3.2, 2.3, 12.6], [2.9, 2.25, 12.1], ease(u / 1.5)), [-0.3, 1.8, 7.6], 44); }],
  [8.1, (ctx, t, u) => { stage(t); const h = headOf(S.leo); R3(ctx, t, [h[0] + 0.15, h[1] + 0.05, h[2] + 1.9], h, zoom(u, 40, 30, 0.12), { shake: t > 8.25 && t < 8.6 ? 0.08 : 0 }); }],
  // ===== SCENA 2 — IL PRIMO ESPERIMENTO
  [9.0, (ctx, t, u) => { stage(t); const s = leoState(t); R3(ctx, t, [s.x + 2.2, 1.9, s.z + 5.0], [s.x - 1.2, 1.4, s.z - 0.6], 46, { shake: 0.03 }); }],
  [10.8, (ctx, t, u) => { stage(t); R3(ctx, t, lerp3([-5.0, 2.0, 8.6], [-5.3, 1.95, 8.3], ease(u / 1.7)), [-8.8, 1.3, 6.3], 50); }],
  [12.5, (ctx, t, u) => { stage(t); R3(ctx, t, [-6.6, 1.7, 7.5], [-9.3, 1.5, 6.0], zoom(u, 48, 42, 0.15)); }],
  [14.6, (ctx, t, u) => { stage(t); R3(ctx, t, [-8.6, 2.0, 6.4], [-7.4, 1.6, 7.8], 44); }],
  [16.0, (ctx, t, u) => { stage(t, { tgt: [-2, 0, 3] }); R3(ctx, t, lerp3([7, 10, 23], [6, 9, 21], ease(u / 1.3)), [-2, 0, 3], 50); }],
  [17.3, (ctx, t, u) => { stage(t, { tgt: [-10, 0, 6] }); R3(ctx, t, lerp3([-6.6, 4.4, 0.6], [-7.4, 4.2, 0.9], ease(u / 1.9)), [-12.4, 0.6, 6.0], 50, { shake: 0.06 }); }],
  [19.2, (ctx, t, u) => { stage(t, { leo: { ry: 0.55 } }); R3(ctx, t, lerp3([-5.7, 2.0, 10.6], [-6.0, 1.95, 10.1], ease(u / 1.8)), [-7.4, 1.85, 7.8], 42); }],
  // ===== SCENA 3 — IL PAESE IMPAZZISCE
  [21.0, (ctx, t, u) => { stage(t); R3(ctx, t, [-3.15, 2.35, 9.45], [-3, 1.8, 8], 54, { roll: 0.06 }); }],
  [23.4, (ctx, t, u) => { stage(t, { tgt: [0, 0, -2] }); R3(ctx, t, lerp3([-7.5, 8.5, 12.5], [-6.6, 7.6, 11.2], ease(u / 2.4)), [0, 0.4, -4], 46, { shake: t > 24.45 && t < 24.9 ? 0.15 : 0 }); }],
  [25.85, (ctx, t, u) => { stage(t, { tgt: [0, 0, -20] }); R3(ctx, t, [3.0, 3.6, 15], lerp3([0, 6, -40], [0, 15, -50], ramp(t, 26.1, 28.0)), 58, { shake: t > 26.1 && t < 28.1 ? 0.12 : 0 }); }],
  [28.25, (ctx, t, u) => { stage(t, { tgt: [0, 0, 30] }); const kz = Math.max(46 - 2.1 * Math.max(0, t - 28.9), 19); R3(ctx, t, [3.4 - u * 0.3, 1.0, kz - 6.8], [0, 1.9, kz + 2.5], 50); }],
  [31.0, (ctx, t, u) => { stage(t, { tgt: [8, 0, 2] }); const k = clamp((t - 31.0) / 1.7); const x = lerp(19, SIN_END[0], k), z = lerp(-6, SIN_END[1], k); R3(ctx, t, [x + 3.0, 2.5, z + 4.4], [x - 0.4, 1.4, z], 46, { shake: 0.04 }); }],
  [32.7, (ctx, t, u) => { stage(t); R3(ctx, t, [-3.2, 1.9, 8.9], [-1.3, 1.95, 8.5], zoom(u, 48, 42, 0.15), { shake: 0.025 }); }],
  [34.4, (ctx, t, u) => { stage(t, { tgt: [0, 0, 0] }); const k = ease(u / 1.6); R3(ctx, t, lerp3([-6, 4, 24], [-16, 26, 44], k), [0, 3, -12], 50); }],
  // ===== SCENA 4 — IL COMMENTO TERRIBILE
  [36.0, (ctx, t, u) => { stage(t); R3(ctx, t, [0.4, 1.9, 12.8], [-1, 2.0, 9], 42); }],
  [38.7, (ctx, t, u) => { stage(t); R3(ctx, t, [-0.6, 1.9, 10.6], [-1, 1.8, 9], 38); }],
  [41.3, (ctx, t, u) => { stage(t); R3(ctx, t, lerp3([0, 2.5, 24], [0, 3, 22], ease(u / 1.7)), [0, 12, -40], 56); }],
  [43.0, (ctx, t, u) => { stage(t, { tgt: [0, 0, 4] }); R3(ctx, t, [6.5, 1.5, 15.5], [-1.5, 1.7, 8], 44, { shake: 0.06 + 0.04 * Math.sin(t * 9) }); }],
  [44.4, (ctx, t, u) => { stage(t); R3(ctx, t, lerp3([-14, 14.5, 10.5], [-13.6, 14.2, 9.9], ease(u / 2.6)), [100, 13, -100], 22, { shake: 0.03 }); }],
  [47.0, (ctx, t, u) => { stage(t); R3(ctx, t, [-0.6, 1.9, 10.7], [-3.2, 1.7, 9.6], zoom(u, 44, 38, 0.15), { shake: 0.035 }); }],
  [49.5, (ctx, t, u) => { stage(t, { tgt: [4, 0, -6] }); R3(ctx, t, [-10, 7, 9], [62, 14, -62], 50, { shake: 0.08 }); }],
  // ===== SCENA 5 — IL COLPO DI SCENA
  [52.5, (ctx, t, u) => { stage(t); R3(ctx, t, [-0.45, 1.9, 10.8], [-1.0, 1.75, 9], 36, { shake: 0.03 }); }],
  [54.5, (ctx, t, u) => { stage(t); R3(ctx, t, [-0.45, 1.9, 10.8], [-1.0, 1.75, 9], 36, { shake: 0.02 }); }],
  [55.0, (ctx, t, u) => { stage(t); R3(ctx, t, lerp3([-2.4, 1.5, 11.2], [-2.1, 1.55, 10.8], ease(u / 1.9)), [40, 17, -40], 50); }],
  [56.9, (ctx, t, u) => { stage(t, { tgt: [20, 0, -16] }); R3(ctx, t, lerp3([-8, 7.5, 13], [-6, 8, 10.5], ease(u / 2.5)), [40, 14, -40], 46, { shake: u < 0.4 ? 0.1 : 0 }); }],
  [59.4, (ctx, t, u) => { stage(t, { tgt: [28, 0, -28] }); R3(ctx, t, [19, 3.5, -16], [40, 10, -40], 56, { exp: 0.85, shake: t > 60.8 && t < 61.4 ? 0.2 : 0.02 }); }],
  [61.3, (ctx, t, u) => { stage(t); const h = headOf(S.giant); const d = [0 - G2[0], 8 - G2[1]]; const L = Math.hypot(d[0], d[1]); R3(ctx, t, [h[0] + d[0] / L * 19 + 2, h[1] - 1.5, h[2] + d[1] / L * 19], h, 36); }],
  [62.5, (ctx, t, u) => { stage(t); R3(ctx, t, lerp3([3.2, 2.0, 14.2], [2.9, 2.1, 13.6], ease(u / 2)), [1.2, 2.2, 9.6], 44); }],
  [64.6, (ctx, t, u) => { stage(t); R3(ctx, t, [-0.6, 1.4, 13], [-1.8, 2.0, 9.2], 46); }],
  [66.8, (ctx, t, u) => { stage(t); S.leo.root.updateMatrixWorld(true); S.leo.phone.getWorldPosition(V); const p = [V.x, V.y, V.z]; R3(ctx, t, lerp3([p[0] + 0.5, p[1] + 0.35, p[2] + 1.1], [p[0] + 0.35, p[1] + 0.3, p[2] + 0.8], ease(u / 3.2)), p, 42); }],
  // ===== SCENA 6 — IL FINALE
  [70.0, (ctx, t, u) => { stage(t); S.leo.root.updateMatrixWorld(true); S.leo.phone.getWorldPosition(V); R3(ctx, t, [V.x + 0.35, V.y + 0.3, V.z + 0.8], [V.x, V.y, V.z], 42); }],
  [73.0, (ctx, t, u) => { stage(t); R3(ctx, t, [-0.95, 1.8, 10.5], [-1, 1.78, 9], zoom(u, 36, 24, 0.14)); }],
  [75.0, (ctx, t, u) => { stage(t); R3(ctx, t, [-0.4, 1.9, 11.6], lerp3([-3.2, 1.6, 9.6], [-3.6, 3.4, 8.4], ramp(t, 76.3, 77.4)), 40); }],
  [77.0, (ctx, t, u) => { stage(t, { tgt: [0, 0, -20] }); R3(ctx, t, lerp3([-5.6, 1.3, 13.6], [-5.6, 1.15, 14.2], ease(u / 2.5)), [10, 40, -90], 58); }],
  [79.5, (ctx, t, u) => { stage(t); R3(ctx, t, [-1.4, 1.75, 10.6], [-3.2, 1.65, 9.6], zoom(u, 42, 32, 0.12), { shake: 0.05 }); }],
  [81.6, (ctx, t, u) => { stage(t, { tgt: [0, 0, 0] }); const k = ease(u / 3.9); R3(ctx, t, lerp3([0, 5, 20], [10, 150, 230], k), lerp3([0, 3, 4], [0, 10, -10], k), lerp(46, 52, k)); }],
  [85.5, (ctx, t) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }],
];

// ---------------------------------------------------------------- sovrimpressioni
const OLD = [{ user: '@mattoncino_7', text: 'che bel paese!', seed: 11 }, { user: '@sara.cubo', text: 'ciao Leo!!', seed: 12 }, { user: '@nonno_fan', text: 'saluta il nonno', seed: 13 }];
const RAIN = (() => { const r = seeded(77), out = [], txt = ['WOW!!', 'È VERO?!', 'FAKE!', 'VOGLIO UNA PIZZA', 'SEGUITO!', 'INCREDIBILE', 'LEO SEI UN MITO', 'ANCORA!!', 'COME HAI FATTO?', 'VOGLIO UN TRENO', 'PAZZESCO', 'ALTRO!!', 'VOGLIO UN UNICORNO', 'HAHAHA', 'IO CI CREDO']; let t = 22.95, g = 0.5;
  for (let k = 0; t < 31.5; k++) { out.push({ t0: t, text: txt[k % txt.length], side: k % 2, y: 1180 - r() * 380, seed: k + 20 }); t += g; g = Math.max(0.24, g * 0.9); } return out; })();
function rain(ctx, t) {
  for (const b of RAIN) {
    const k = t - b.t0; if (k < 0 || k > 1.6) continue; const a = clamp(k / 0.12) * clamp((1.6 - k) / 0.3);
    ctx.save(); ctx.globalAlpha = a * 0.95; ctx.font = '900 44px Mont'; const w = ctx.measureText(b.text).width + 110; const x = b.side ? W - w - 40 : 40, y = b.y - k * 160;
    ctx.fillStyle = '#ffffff'; rr(ctx, x, y, w, 76, 38); ctx.fill(); ctx.fillStyle = ['#ff7a59', '#5ac8fa', '#a78bfa', '#34d399'][b.seed % 4]; ctx.beginPath(); ctx.arc(x + 40, y + 38, 24, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.fillText(b.text, x + 78, y + 54); ctx.restore();
  }
}
function viewsCounter(ctx, t) {
  if (t < 36.0 || t > 38.75) return; const k = ease((t - 36.0) / 1.6), n = lerp(48000, 1000000, k), a = clamp((t - 36) / 0.15) * clamp((38.75 - t) / 0.2);
  ctx.save(); ctx.globalAlpha = a; const pop = 1 + 0.1 * Math.max(0, 1 - Math.abs(t - 37.6) / 0.2);
  ctx.translate(W / 2, 400); ctx.scale(pop, pop); ctx.rotate(-0.03);
  outlined(ctx, Math.round(n).toLocaleString('it-IT'), 0, 0, '150px Luckiest', '#ffd60a', 24);
  outlined(ctx, 'VISUALIZZAZIONI', 0, 110, '74px Luckiest', '#ffffff', 18);
  ctx.restore();
}
function endCard(ctx, t) {
  if (t < 85.5) return; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t > 86.0) { const k = ease((t - 86.0) / 0.25); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 700); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
    outlined(ctx, 'QUAL È IL', 0, 0, '112px Luckiest', '#ffffff', 22); outlined(ctx, 'PROSSIMO', 0, 125, '112px Luckiest', '#ffffff', 22); outlined(ctx, 'COMMENTO?', 0, 250, '124px Luckiest', '#ffd60a', 24); ctx.restore(); }
  if (t > 88.2) { const k = ease((t - 88.2) / 0.2), pul = 1 + 0.04 * Math.sin((t - 88.2) * 9); ctx.save(); ctx.translate(W / 2, 1230); ctx.rotate(-0.05); ctx.scale((0.4 + 0.6 * k) * pul, (0.4 + 0.6 * k) * pul); outlined(ctx, 'PARTE 2?', 0, 0, '230px Luckiest', '#ffd60a', 34); ctx.restore(); }
  if (t > 86.6) { const a = clamp((t - 86.6) / 0.3); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; rr(ctx, 110, 1480, 860, 120, 60); ctx.fill();
    ctx.fillStyle = '#8a8a92'; ctx.font = '800 46px Mont'; ctx.textAlign = 'left'; ctx.fillText('Scrivi il tuo commento...', 180, 1556); if ((t * 2) % 1 < 0.55) { ctx.fillStyle = '#111'; ctx.fillRect(178, 1508, 5, 64); }
    ctx.fillStyle = '#ff3355'; ctx.beginPath(); ctx.moveTo(880, 1510); ctx.lineTo(940, 1540); ctx.lineTo(880, 1570); ctx.lineTo(892, 1540); ctx.fill(); ctx.restore(); }
}
function overlays(ctx, t) {
  // telefono a tutto quadro
  if (t > 1.8 && t < 3.2) phoneScreen(ctx, t, { k: ramp(t, 1.8, 2.0), old: OLD, views: 4200, ncomm: 37, nw: { t0: 1.95, user: '@drago_fan_99', text: 'VOGLIO UN DRAGO!', likes: 230, seed: 7 } });
  if (t > 14.6 && t < 16.0) phoneScreen(ctx, t, { k: ramp(t, 14.6, 14.78), old: [...OLD, { user: '@drago_fan_99', text: 'VOGLIO UN DRAGO!', seed: 7 }], views: 18400, ncomm: 212, scroll: 60, nw: { t0: 14.8, user: '@pecora_pazza', text: 'VOGLIO 100 PECORE!', likes: 1800, seed: 8 } });
  if (t > 38.7 && t < 41.3) phoneScreen(ctx, t, { k: ramp(t, 38.7, 38.9), dark: true, old: [{ user: '@re_del_cubo', text: 'VOGLIO UN CASTELLO!', seed: 9 }, { user: '@cavaliere_x', text: 'VOGLIO UN ESERCITO...', seed: 10 }], views: 1000000, ncomm: 48200, clock: '19:59',
    nw: { t0: 38.95, user: '@utente_sconosciuto', text: 'VOGLIO CHE ARRIVI UN GIGANTE!', likes: 66600, grow: 3, seed: 666 } });
  if (t > 54.5 && t < 55.05) phoneScreen(ctx, t, { k: ramp(t, 54.5, 54.62), old: OLD, views: 2400000, ncomm: 91000, nw: { t0: 54.55, user: '@gentilezza_100', text: 'VOGLIO CHE IL GIGANTE DIVENTI BUONO!', likes: 120000, kind: 'gold', seed: 14 } });
  if (t > 70.0 && t < 73.0) phoneScreen(ctx, t, { k: ramp(t, 70.0, 70.2), buzz: t < 70.6 ? 1 : 0, old: [{ user: '@festa_paese', text: 'EVVIVA IL GIGANTE!!', seed: 15 }, { user: '@sara.cubo', text: 'Leo sei un eroe', seed: 12 }], views: 9800000, ncomm: 260000, clock: '20:31',
    nw: { t0: 70.6, user: '@drago_king', text: 'VOGLIO CHE ARRIVINO 1.000 DRAGHI!', likes: 500000, grow: 4, seed: 16 } });
  // commenti sopra l'azione
  comment(ctx, t, 23.45, 25.7, { user: '@tuffo_estremo', text: 'VOGLIO UNA PISCINA!', likes: 3400, seed: 21 });
  comment(ctx, t, 25.85, 28.2, { user: '@re_del_cubo', text: 'VOGLIO UN CASTELLO!', likes: 8800, seed: 22 });
  comment(ctx, t, 28.3, 31.0, { user: '@cavaliere_x', text: 'VOGLIO UN ESERCITO DI CAVALIERI!', likes: 12500, seed: 23 });
  comment(ctx, t, 55.05, 57.0, { user: '@gentilezza_100', text: 'VOGLIO CHE IL GIGANTE DIVENTI BUONO!', likes: 140000, kind: 'gold', seed: 14 });
  rain(ctx, t);
  viewsCounter(ctx, t);
  // grandi scritte del copione
  bigCap(ctx, t, 7.0, 8.95, [{ t: 'ASPETTA...', c: '#ffffff', fs: 104 }, { t: 'È SUCCESSO', fs: 120 }, { t: 'DAVVERO?!', fs: 132 }], { y: 430 });
  bigCap(ctx, t, 19.4, 21.0, [{ t: 'IL POTERE DEI', c: '#ffffff', fs: 104 }, { t: 'COMMENTI', fs: 140 }, { t: 'È REALE!', fs: 124 }], { y: 430, rot: 0.03 });
  // sottotitoli (le battute "lette" come commento o come grande scritta non si ripetono)
  const SKIP = new Set([0, 2, 5, 7, 9, 10, 11, 14, 17, 21, 23, 24]);
  if (t < 85.5) subs(ctx, t, { skip: (i) => SKIP.has(i), y: 1460 });
  endCard(ctx, t);
}

export function draw(ctx, t) {
  const s = shot(t, SHOTS); s.f(ctx, t, s.u, s.d);
  if (t < 85.5) {
    const fl = t > 6.15 && t < 6.7 ? (1 - (t - 6.15) / 0.55) * 0.9 : t > 56.95 && t < 57.6 ? (1 - (t - 56.95) / 0.65) * 0.7 : stormFlash(t) * 0.35;
    post(ctx, t, { vig: t > 41 && t < 57 ? 0.4 : 0.22, flash: fl, flashCol: t > 56 && t < 58 ? '#fff0b0' : t < 7 ? '#d8ffd0' : '#e8e0ff', black: t > 85.0 ? (t - 85.0) / 0.5 : 0 });
  }
  overlays(ctx, t);
}

// ---------------------------------------------------------------- suoni e musica (esportati per vx_audio.py)
function buildCues() {
  const C = (t, s, v = 1, p = 0, d) => meta.cues.push({ t: +t.toFixed(3), s, v, p, ...(d ? { d } : {}) });
  const Mu = (t, m) => meta.mus.push({ t: +t.toFixed(3), m });
  C(0, 'whoosh', 0.7); C(0, 'amb_village', 0.5, 0, 41); C(1.05, 'swish', 0.4); C(1.8, 'swish', 0.4); C(1.95, 'notif', 0.8);
  C(6.12, 'zap', 1.0); C(6.25, 'poof_big', 0.9); C(6.3, 'thunder_crack', 0.6); C(6.7, 'chirp', 0.7, 0.2); C(6.4, 'wings', 0.35, 0.1, 14.4); C(8.25, 'fire_puff', 0.8); C(8.3, 'boing', 0.6); C(8.1, 'zoom', 0.5);
  C(9.0, 'steps_run', 0.6, 0, 1.8); C(12.5, 'zoom', 0.35); C(14.6, 'swish', 0.4); C(14.8, 'notif', 0.8);
  for (let c = 0; c < 11; c++) C(16.0 + c * 0.08, 'poof', 0.45, (c % 3 - 1) * 0.4);
  C(16.3, 'stampede', 0.7, 0, 3.6); [16.45, 16.7, 16.95, 17.25, 17.6, 18.0, 18.35, 18.9, 19.6, 20.3, 21.4, 22.6, 24.0].forEach((t, k) => C(t, 'baa', 0.55, (k % 3 - 1) * 0.5));
  C(17.72, 'bonk', 0.9); C(18.72, 'thud', 0.7); C(19.25, 'tweet', 0.4);
  C(21.0, 'rec', 0.5); C(22.95, 'posted', 0.7); RAIN.forEach((b, k) => C(b.t0, 'pop_small', 0.18 + 0.02 * (k % 3), b.side ? 0.5 : -0.5));
  C(23.45, 'notif', 0.7); C(24.45, 'poof_big', 0.6); C(24.47, 'splash', 0.9); C(24.6, 'water', 0.25, 0, 17);
  C(25.85, 'notif', 0.7); C(26.1, 'magic_rise', 0.7); C(26.1, 'rumble', 0.9, 0, 2.4); C(27.95, 'impact', 0.7); C(28.3, 'notif', 0.7);
  for (let r = 0; r < 8; r++) C(28.6 + r * 0.08, 'poof', 0.35, (r % 2 ? 0.3 : -0.3)); C(28.9, 'march', 0.6, 0, 15.6); C(29.2, 'horn', 0.5);
  C(31.0, 'steps_run', 0.55, 0, 1.7); C(32.7, 'zoom', 0.4); C(34.4, 'whoosh', 0.5);
  C(36.0, 'counter', 0.25, 0, 1.6); C(37.6, 'ding_big', 0.4); C(36.0, 'cheer_small', 0.12, 0, 2.6);
  C(38.7, 'swish', 0.4); C(38.95, 'notif_dark', 0.9); C(39.0, 'glitch', 0.5);
  C(41.3, 'wind', 0.55, 0, 16); C(41.4, 'thunder_far', 0.6); FLASH.forEach(([ft], k) => C(ft + 0.15, 'thunder', 0.65 - k * 0.04, (k % 2 ? 0.4 : -0.4)));
  C(43.0, 'quake', 0.8, 0, 9.5); C(44.4, 'giant_rise', 0.9); C(45.6, 'roar', 1.0); C(44.6, 'crowd_panic', 0.55, 0, 5.5); C(50.6, 'roar', 0.8);
  STEPS.forEach(([t, x, z]) => C(t, 'giant_step', clamp(1.25 - Math.hypot(x, z) / 160, 0.3, 1.0)));
  C(52.5, 'zoom', 0.3); C(54.55, 'notif_gold', 0.9); C(56.9, 'magic_gold', 1.0); C(57.0, 'choir', 0.6, 0, 4.5); C(58.4, 'sparkle', 0.5, 0, 3); C(61.0, 'thud_big', 0.8); C(61.4, 'giant_happy', 0.6);
  C(62.4, 'cheer', 0.5, 0, 5.5); for (let k = 0; k < 9; k++) C(62.6 + k * 0.5, 'confetti', 0.35, (k % 3 - 1) * 0.5); C(64.7, 'boing', 0.4);
  C(66.9, 'vibrate', 0.6); [67.9, 68.9].forEach(t => C(t, 'vibrate', 0.25)); [69.75, 70.3].forEach(t => C(t, 'vibrate', 0.7)); C(70.0, 'swish', 0.4); C(70.6, 'notif', 0.9); C(70.65, 'sting', 0.8);
  C(73.0, 'zoom_hit', 0.8); C(73.4, 'heartbeat', 0.6, 0, 6); C(75.6, 'swish', 0.3); C(76.4, 'wings_far', 0.7, 0, 9); C(77.3, 'roar_far', 0.6, -0.4); C(78.6, 'roar_far', 0.55, 0.5); C(79.5, 'zoom', 0.5);
  C(81.6, 'whoosh_big', 0.8); C(82.4, 'roar_far', 0.7, 0.2); C(84.2, 'roar_far', 0.6, -0.5); C(85.5, 'hit', 0.9); C(86.0, 'pop', 0.7); C(88.2, 'ding_big', 0.8);
  Mu(0, 'fun'); Mu(6.12, 'wonder'); Mu(9.0, 'fun'); Mu(16.0, 'chaos'); Mu(21.0, 'adventure'); Mu(36.0, 'triumph'); Mu(38.75, 'silence'); Mu(39.4, 'tension');
  Mu(44.4, 'epic_dark'); Mu(52.5, 'tension'); Mu(56.9, 'hope'); Mu(62.4, 'party'); Mu(67.0, 'tension_soft'); Mu(70.55, 'silence'); Mu(70.7, 'tension'); Mu(76.4, 'epic_dark'); Mu(85.5, 'silence'); Mu(86.0, 'tag');
}
