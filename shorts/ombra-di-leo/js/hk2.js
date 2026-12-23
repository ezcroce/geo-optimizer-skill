// IL PAESE HACKERATO — EP. 2 «IL VUOTO» (stile Roblox, 9:16, 30 fps, 90 s)
// Leo si risveglia nel Vuoto (il baseplate grigio dove finisce ciò che è cancellato): c'è la torre dell'orologio, storta.
// Il telefono (schermo crepato nella caduta) ha una tacca: chiama Mia. Nel paese il Glitch scrive /il pavimento è lava:
// tutti saltano su casse, fontana, panchina. Mia prova i comandi: /teletrasporta Leo → ACCESSO NEGATO… «per favore?» → funziona!
// Leo piomba sulla fontana. «Lava spenta». Abbraccio. Ma sul tetto c'è una figura incappucciata con un tablet… A/B, PARTE 3
import * as K from './hk_core.js';
const { THREE, pose, faceTo, clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, W, H, VOID } = K;
export { W, H }; export const meta = K.meta;
let S;

// ---------------------------------------------------------------- posizioni
const VL = [VOID[0] + 0.4, VOID[2] + 1.0];                 // dove Leo è caduto nel Vuoto
const VT = [VOID[0] - 7, VOID[2] - 9];                     // la torre cancellata
const MIA0 = [-1.15, 6.7], NON0 = [-7.2, 5.4], SIN0 = [6.5, 6.0];
const ROOF = [-13, 11.05, 22.6];                           // colmo del tetto della casa a nord-ovest
const LAVA0 = 30.0, LAVA1 = 62.2, TP0 = 50.2, TP1 = 52.0, LAND = 53.0;
// dove si rifugiano (x, z, altezza)
const SAFE = { mia: [0.9, 2.3, 0.8], sin: [4.2, 3.5, 0.95], non: [-9.6, 6.0, 0.73], leo: [0, 0, 2.75] };
const VP = [[-6, -3.5], [5.5, -5], [7.2, 3.6], [-4.8, 11], [4.5, 11.5], [-11, -6], [10, -8.5], [-12, 1.5], [12, 6.5], [-7, -10]];
const VS = [[-2.3, -1.2, 0.8], [2.3, -1.0, 0.8], [3.5, 9.0, 0.95], [-4.2, 3.2, 0.95], [-3.5, -2.8, 1.1], [-9, -10, 1.15], [10, -11, 1.15], [-14.5, -3, 1.1], [14, -2, 1.1], [-4.5, -12.5, 1.1]];
const jumpTo = (t, t0, d = 0.55) => clamp((t - t0) / d);

// ---------------------------------------------------------------- tracce
const trLeoV = K.track([[0, ...VL, 0.35], [8.0, ...VL, 0.35], [10.8, VL[0] - 1.2, VL[1] - 2.6], [12.4, VL[0] - 1.2, VL[1] - 2.6, faceTo([VL[0] - 1.2, VL[1] - 2.6], VT)], [17.2, VL[0] - 1.2, VL[1] - 2.6, faceTo([VL[0] - 1.2, VL[1] - 2.6], VT)], [17.6, VL[0] - 1.2, VL[1] - 2.6, 0.4]]);
const trLeoP = K.track([[0, 0, 0, 0.4, { y: 2.75 }], [58.4, 0, 0, 0.4, { y: 2.75 }], [62.6, 0, 0, 0.4, { y: 2.75 }], [63.3, -0.5, 3.4, null, { y: 0, hop: 1.0 }], [64.6, -0.5, 3.4, faceTo([-0.5, 3.4], [0.5, 3.4])]]);
const trMia = K.track([[0, ...MIA0, faceTo(MIA0, [-1.5, 14])], [20.0, ...MIA0, faceTo(MIA0, [-1.5, 14])], [30.0, ...MIA0, faceTo(MIA0, [-1.5, 14])], [31.1, 0.9, 3.4, null, { run: 1 }], [31.6, 0.9, 2.3, null, { y: 0.8, hop: 0.9 }],
  [32.0, 0.9, 2.3, 0.2, { y: 0.8 }], [53.4, 0.9, 2.3, 0.2, { y: 0.8 }], [54.0, 0.9, 2.3, faceTo([0.9, 2.3], [0, 0]), { y: 0.8 }], [62.6, 0.9, 2.3, faceTo([0.9, 2.3], [0, 0]), { y: 0.8 }], [63.3, 0.5, 3.4, null, { y: 0, hop: 0.5 }], [64.6, 0.5, 3.4, faceTo([0.5, 3.4], [-0.5, 3.4])]]);
const trSin = K.track([[0, ...SIN0, faceTo(SIN0, [0, 14])], [LAVA0 + 0.3, ...SIN0, faceTo(SIN0, [0, 14])], [LAVA0 + 1.2, SAFE.sin[0], SAFE.sin[1] + 0.6, null, { run: 1 }], [LAVA0 + 1.7, SAFE.sin[0], SAFE.sin[1], 0.3, { y: SAFE.sin[2], hop: 0.9 }], [LAVA1 + 0.6, SAFE.sin[0], SAFE.sin[1], 0.3, { y: SAFE.sin[2] }], [LAVA1 + 1.2, SAFE.sin[0] + 0.2, SAFE.sin[1] + 1.2, null, { y: 0, hop: 0.5 }]]);
const trNon = K.track([[0, ...NON0, faceTo(NON0, [-3, 12])], [LAVA0 + 0.5, ...NON0, faceTo(NON0, [-3, 12])], [LAVA0 + 5.4, -9.2, 6.0, null, { run: 0 }], [LAVA0 + 6.0, -9.6, 6.0, Math.PI / 2 - 0.4, { y: 0.73, hop: 0.6 }], [LAVA1 + 0.6, -9.6, 6.0, Math.PI / 2 - 0.4, { y: 0.73 }], [LAVA1 + 1.2, -8.8, 6.0, null, { y: 0, hop: 0.3 }], [70, -8.8, 6.0, faceTo([-8.8, 6], [0, 3.4])]]);
const trTom = K.track([[0, ROOF[0], ROOF[2], Math.PI]]);
const trV = VP.map(([x, z], i) => { const [sx, sz, sy] = VS[i]; const t1 = LAVA0 + 0.4 + (i % 5) * 0.18; const dur = Math.max(0.5, Math.hypot(sx - x, sz - z) / 5.5);
  return K.track([[0, x, z, faceTo([x, z], [0, 3])], [t1, x, z, faceTo([x, z], [0, 3])], [t1 + dur, sx, sz, null, { y: sy, hop: 0.8, run: 1 }], [LAVA1 + 0.6 + (i % 3) * 0.2, sx, sz, faceTo([sx, sz], [0, 3]), { y: sy }], [LAVA1 + 1.2 + (i % 3) * 0.2, sx * 1.15, sz * 1.15, null, { y: 0, hop: 0.4 }]]); });

// ---------------------------------------------------------------- pose
const UP = [-0.55, 0, 0];
const lavaHop = (t, i) => (t > LAVA0 + 2 && t < LAVA1 ? Math.abs(Math.sin(t * 7 + i)) * 0.18 : 0);
function stage(t) {
  // casse e barili spostati in piazza: le "isole" sopra la lava
  const MOVE = { 6: [-3.5, 0.55, -2.8], 10: [4.2, 0.48, 3.5], 11: [-4.2, 0.48, 3.2], 12: [3.5, 0.48, 9.0] };
  S.props.forEach((p, i) => { const b = MOVE[i] || p.base; p.m.position.set(b[0], b[1], b[2]); p.m.rotation.set(0, p.ry, 0); });
  S.crackPhone(true); S.tower.visible = false;
  // lava
  if (t < LAVA1) K.glitchVis(S.lava, t, LAVA0, 0.7, 'in'); else K.glitchVis(S.lava, t, LAVA1, 0.7, 'out');
  S.lavaL.intensity = S.lava.visible ? 60 * (0.85 + 0.15 * noise(t * 3)) : 0;
  // LEO: nel Vuoto fino al teletrasporto, poi in cima alla fontana
  const inVoid = t < TP1;
  if (inVoid) {
    K.poseChar(S.leo, 'leo', trLeoV, t, { expr: 'worry' }, K.acts([
      [0, 4.0, (t) => ({ pitch: -1.42 * (1 - ease(clamp((t - 3.3) / 0.6))), expr: t < 3.3 ? 'pale' : 'shock', aL: [0, 0, 0.3], aR: [0, 0, 0.3] })],
      [4.0, 6.2, { expr: 'worry', head: [0, 0.4, 0], sit: 0.0 }], [6.2, 8.0, (t) => ({ expr: 'shock', head: [-0.1, Math.sin(t * 1.6) * 0.7, 0] })],
      [12.4, 16.4, { expr: 'shock', aR: [-1.6, 0, -0.2], head: [-0.15, 0, 0] }], [16.4, 17.4, { expr: 'worry' }],
      [17.4, 26.0, (t) => ({ expr: t < 19.6 ? 'laugh' : t < 23 ? 'smile' : 'angry', aR: [-1.5, 0.2, -0.5], aL: t > 23 ? [-1.3, 0, 0.4] : [0, 0, 0.1], head: [0.15, 0, 0], jump: t > 17.4 && t < 18.4 ? Math.abs(Math.sin((t - 17.4) * 6)) * 0.25 : 0 })],
      [26.0, TP0, { expr: 'worry', aR: [-1.0, 0, 0.1] }], [TP0, TP1, { expr: 'shock', aL: [-2.6, 0, 0.3], aR: [-2.6, 0, 0.3] }],
    ], t));
    if (t > TP0) K.glitchVis(S.leo.root, t, TP0, 1.4, 'out');
  } else {
    const fall = t < LAND ? 1 - clamp((t - TP1) / (LAND - TP1)) : 0;
    K.poseChar(S.leo, 'leo', trLeoP, t, { expr: 'shock' }, K.acts([
      [TP1, LAND + 0.1, { y: 2.75 + 4 * fall * fall, aL: [-2.7, 0, 0.5], aR: [-2.7, 0, 0.5], expr: 'shock' }],
      [LAND + 0.1, 54.4, (t) => ({ squash: 0.3 * Math.exp(-(t - LAND - 0.1) * 7) })],
      [54.4, 58.4, (t) => ({ expr: t < 56.2 ? 'laugh' : 'shock', aL: [-2.8, 0, 0.3], aR: t < 56.2 ? [-2.8, 0, -0.3] : [-0.5, 0, 0.6], jump: t > 56.2 ? Math.abs(Math.sin(t * 8)) * 0.3 : 0, head: t > 56.2 ? [0.5, 0, 0] : [0, 0, 0] })],
      [58.4, 62.6, (t) => ({ expr: 'shock', jump: Math.abs(Math.sin(t * 9)) * 0.45, aL: [-2.6 + 0.4 * Math.sin(t * 18), 0, 0.5], aR: [-2.6 + 0.4 * Math.cos(t * 18), 0, 0.5] })],
      [62.6, 64.6, { expr: 'laugh' }], [64.6, 68.4, { expr: 'smile', aL: [-1.4, 0, -0.6], aR: [-1.4, 0, 0.6] }],
      [68.4, 76.4, { expr: 'smile' }], [76.4, 79.4, { expr: 'shock', aR: [-2.6, 0, -0.2], head: [-0.35, 0, 0], ry: faceTo([-0.5, 3.4], [ROOF[0], ROOF[2]]) }],
      [79.4, 90, { expr: 'worry', head: [-0.35, 0, 0], ry: faceTo([-0.5, 3.4], [ROOF[0], ROOF[2]]) }],
    ], t));
  }
  // MIA
  K.poseChar(S.mia, 'mia', trMia, t, { expr: 'worry' }, K.acts([
    [0, 20.0, { expr: 'sad', kneel: 0.6, head: [0.3, 0, 0] }], [20.0, 20.6, (t, u) => ({ expr: 'shock', kneel: 0.6 * (1 - u / 0.6) })],
    [20.6, 26.4, (t) => ({ expr: t < 23 ? 'laugh' : 'worry', aR: [-2.5, 0.4, -0.9], head: [0, 0.25, 0] })], [26.4, LAVA0, { expr: 'worry', head: UP }],
    [LAVA0, 32.0, { expr: 'shock', aL: [-2.4, 0, 0.4], aR: [-2.4, 0, 0.4] }], [32, 40, (t) => ({ expr: 'shock', jump: lavaHop(t, 1) })],
    [40.0, 44.0, { expr: 'angry', head: [-0.2, 0, 0], aR: [-1.4, 0.3, 0.2] }], [44.0, 46.0, { expr: 'angry', aR: [-2.9, 0, -0.2], head: UP }],
    [46.0, 48.4, { expr: 'shock', head: [0.2, 0, 0] }], [48.4, 50.0, { expr: 'smile', head: [-0.3, 0.3, 0.2], aL: [-1.2, 0, -0.5], aR: [-1.2, 0, 0.5] }],
    [50.0, 53.4, { expr: 'shock', head: UP }], [53.4, 62.6, (t) => ({ expr: t < 56 ? 'laugh' : 'shock', head: [-0.35, 0, 0], jump: lavaHop(t, 2) })],
    [64.6, 68.4, { expr: 'laugh', aL: [-1.4, 0, -0.6], aR: [-1.4, 0, 0.6] }], [68.4, 76.4, { expr: 'smile' }],
    [76.4, 90, { expr: 'shock', head: [-0.35, 0, 0], ry: faceTo([0.5, 3.4], [ROOF[0], ROOF[2]]) }],
  ], t));
  // NONNO (salta sulla panchina col bastone)
  K.poseChar(S.nonno, 'nonno', trNon, t, { expr: 'worry' }, K.acts([
    [0, LAVA0, { expr: 'sad' }], [LAVA0, LAVA0 + 5.4, (t) => ({ expr: 'angry', jump: Math.abs(Math.sin(t * 6)) * 0.12 })],
    [36.0, 40.0, (t) => ({ expr: 'angry', aR: [-2.4 + 0.3 * Math.sin(t * 10), 0, -0.2], jump: lavaHop(t, 3) })],
    [40, LAVA1, (t) => ({ expr: 'worry', jump: lavaHop(t, 4) * 0.6 })], [58.2, 61.4, { expr: 'laugh', aR: [-2.6, 0, -0.2] }],
    [76.4, 90, { expr: 'shock', head: [-0.35, 0, 0], ry: faceTo([-8.8, 6], [ROOF[0], ROOF[2]]) }],
  ], t));
  // SINDACO
  K.poseChar(S.sindaco, 'sindaco', trSin, t, { expr: 'worry' }, K.acts([
    [LAVA0, 32.0, { expr: 'shock' }], [32.0, 35.6, (t) => ({ expr: 'angry', aR: [-2.8, 0, -0.2], aL: [-2.8 + 0.4 * Math.sin(t * 12), 0, 0.2], jump: lavaHop(t, 5) })],
    [35.6, LAVA1, (t) => ({ expr: 'shock', jump: lavaHop(t, 6) })], [76.4, 90, { expr: 'shock', head: [-0.35, 0, 0], ry: faceTo([4.4, 4.7], [ROOF[0], ROOF[2]]) }],
  ], t));
  // la figura incappucciata sul tetto (si vede bene solo il tablet e le scarpe rosse)
  S.tommi.setHood(true);
  K.poseChar(S.tommi, null, trTom, t, { y: ROOF[1], expr: 'neutral', aR: [-1.2, 0, 0.15], aL: [-1.0, 0, -0.35], kneel: 0.5, head: [0.35, 0, 0] }, K.acts([
    [78.0, 79.6, (t, u) => ({ kneel: 0.5 * (1 - ease(clamp(u / 0.4))), head: [0.1, 0, 0], ry: Math.PI + ease(clamp(u / 0.5)) * 0.25 })], [79.6, 90, { kneel: 0, head: [0.05, 0, 0], ry: Math.PI + 0.25 }],
  ], t));
  if (t > 80.2) K.glitchVis(S.tommi.root, t, 80.2, 0.9, 'out'); if (t < 66 || t > 81.2) S.tommi.root.visible = false;
  S.fxL.color.set(0x8a6aff); S.fxL.position.set(ROOF[0] + 0.5, ROOF[1] + 1.5, ROOF[2] - 3.5); S.fxL.intensity = t > 66 && t < 81.5 ? 40 : 0;
  if (S.tommi.tabletScreen) S.tommi.tabletScreen.emissiveIntensity = 1.6 + 0.4 * noise(t * 9);
  // paesani
  S.vill.forEach((A, i) => K.poseChar(A, null, trV[i], t, { expr: 'worry' }, K.acts([
    [LAVA0, LAVA0 + 1.4, { expr: 'shock', aL: [-2.6, 0, 0.4], aR: [-2.6, 0, 0.4] }], [LAVA0 + 1.4, LAVA1, (t) => ({ expr: i % 3 ? 'shock' : 'laugh', jump: lavaHop(t, i + 7) })],
    [LAVA1 + 1.4, 76.4, { expr: 'smile' }], [76.4, 90, { expr: 'shock', head: [-0.3, 0, 0] }],
  ], t)));
}

// ---------------------------------------------------------------- atmosfera
const EK = [[0, 'glitch'], [27, 'glitch'], [29.6, 'sunset'], [90, 'sunset']];
const env = (t, c) => c.pos[0] < -500 ? K.ENV.void : K.envAt(EK, t);

// ---------------------------------------------------------------- inquadrature
const handOf = (A) => { const v = new THREE.Vector3(); A.root.updateMatrixWorld(true); A.handR.getWorldPosition(v); return [v.x, v.y, v.z]; };
const mkShots = () => {
  const L = S.leo, M = S.mia, N = S.nonno, SI = S.sindaco, T = S.tommi;
  const vx = (x, y, z) => [VOID[0] + x, y, VOID[2] + z];
  return [
    // gancio: riassunto lampo (Mia in ginocchio nel paese viola → Leo a terra nel grigio)
    [0, (t, u) => ({ pos: lerp3([-1.4, 1.2, 9.8], [-1.3, 1.0, 9.0], ease(u)), look: [-1.15, 0.8, 6.7], fov: 44 })],
    [0.9, (t, u) => ({ pos: lerp3(vx(0.4, 9, 1.2), vx(0.4, 6.5, 1.2), ease(u / 1.2)), look: vx(0.4, 0, 1.0), fov: 50, roll: 0.4 })],
    [2.1, (t, u) => ({ pos: vx(3.6, 1.4, 3.8), look: vx(0.4, 0.3, 1.0), fov: 40 })],
    [3.3, (t, u) => K.CU(L, { ang: 0.4, d: K.zoom(u, 2.6, 2.1, 0.3), fov: 38 })],
    // il Vuoto
    [6.4, (t, u) => ({ pos: lerp3(vx(10, 2.5, 14), vx(16, 7, 22), ease(u / 4.8)), look: vx(-2, 1.5, -2), fov: 52 })],
    [11.2, (t, u) => ({ pos: vx(5, 1.3, 7), look: vx(-6, 6, -9), fov: 46 })],
    [12.6, (t, u) => K.CU(L, { ang: 0.5, d: 2.3, fov: K.zoom(u, 42, 36, 0.2) })],
    [14.4, (t, u) => ({ pos: lerp3(vx(-1.2, 0.6, -1.2), vx(-2.6, 0.9, -3.4), ease(u / 3)), look: vx(-7, 9, -9), fov: 50, roll: 0.06 })],
    [17.4, (t, u) => { const h = handOf(L); return { pos: [h[0] + 0.5, h[1] + 1.3, h[2] + 1.6], look: [h[0], h[1] + 0.1, h[2] + 0.08], fov: 30 }; }],
    [18.6, (t, u) => K.CU(L, { ang: 0.15, d: 2.2, fov: 38 })],
    // Mia al telefono, poi Leo
    [20.2, (t, u) => K.CU(M, { ang: 0.25, d: K.zoom(u, 2.6, 2.1, 0.3), fov: 40 })],
    [23.0, (t, u) => K.CU(L, { ang: -0.3, d: 2.1, fov: 38 })],
    [25.4, (t, u) => ({ pos: vx(0.4, lerp(3, 40, ease(u / 1.0)), 1.1), look: vx(0.4, 0, 1.0), fov: 50 })],
    // il pavimento è lava
    [26.4, (t, u) => ({ pos: lerp3([0, 9, 24], [0, 11, 26], ease(u / 3.4)), look: [0, 1, 2], fov: 50 })],
    [29.8, (t, u) => ({ pos: lerp3([2, 1.2, 10], [2.5, 1.6, 11], ease(u / 2.4)), look: [-1, 0.4, 3], fov: 54, shake: t < 31 ? 0.15 : 0.03 })],
    [31.2, (t, u) => ({ pos: [-1.2, 0.9, 7.2], look: [0.9, 1.3, 2.3], fov: 48 })],
    [32.2, (t, u) => K.CU(SI, { ang: -0.2, d: 2.4, fov: K.zoom(u, 42, 36, 0.2) })],
    [34.2, (t, u) => ({ pos: lerp3([-14, 9, 20], [-10, 8, 18], ease(u / 2)), look: [0, 0.5, 2], fov: 50 })],
    [36.2, (t, u) => K.MS(N, { ang: 0.1, d: 3.2, fov: 42 })],
    [38.0, (t, u) => K.CU(N, { ang: -0.15, d: 2.2, fov: 38 })],
    // Mia prova i comandi
    [40.0, (t, u) => K.CU(M, { ang: -0.2, d: K.zoom(u, 2.8, 2.2, 0.3), fov: 40 })],
    [43.8, (t, u) => ({ pos: [M.root.position.x + 0.6, 1.3, M.root.position.z + 1.6], look: [M.root.position.x, 6, M.root.position.z - 6], fov: 52 })],
    [46.2, (t, u) => K.CU(M, { ang: 0.3, d: 2.0, fov: 36 })],
    [48.4, (t, u) => K.CU(M, { ang: -0.1, d: K.zoom(u, 2.4, 1.9, 0.4), fov: 36 })],
    [50.0, (t, u) => ({ pos: vx(3.0, 1.4, 3.6), look: vx(-0.8, 1.2, -1.6), fov: 44 })],
    [51.6, (t, u) => ({ pos: [2.5, 2.0, 9.5], look: [0, 4.2, 0], fov: 52 })],
    [53.0, (t, u) => ({ pos: [-3.6, 2.8, 5.6], look: [0, 3.8, 0], fov: 46, shake: t < 53.4 ? 0.2 : 0 })],
    [54.6, (t, u) => K.CU(L, { ang: 0.3, d: 2.4, fov: K.zoom(u, 42, 36, 0.2) })],
    [56.2, (t, u) => ({ pos: [-1.8, 6.4, 2.8], look: [0, 3.0, 0], fov: 50 })],
    [58.4, (t, u) => K.CU(N, { ang: 0.2, d: 2.3, fov: 40 })],
    [60.2, (t, u) => ({ pos: lerp3([-6, 2.5, 13], [-5, 2.2, 12], ease(u / 2)), look: [0, 2.6, 0], fov: 46 })],
    [62.2, (t, u) => ({ pos: [0, 12, 10], look: [0, 0, 1], fov: 50 })],
    // abbraccio
    [63.6, (t, u) => K.TWOF(L, M, { d: K.zoom(u, 4.6, 3.8, 1.2), dx: 0.1, fov: 40 })],
    [65.0, (t, u) => K.CU(M, { ang: 1.0, d: 2.2, fov: 38 })],
    [67.2, (t, u) => ({ pos: lerp3([0, 1.5, 7.5], [0, 2.6, 10], ease(u / 1.6)), look: [0, 1.4, 3.4], fov: 44 })],
    // qualcuno li guarda
    [68.8, (t, u) => ({ pos: lerp3([-8, 4, 12], [-10, 7, 15.5], ease(u / 3.6)), look: [ROOF[0], ROOF[1] + 0.6, ROOF[2]], fov: lerp(46, 32, ease(u / 3.6)) })],
    [72.4, (t, u) => { const h = K.headOf(T); return { pos: [h[0] + 1.6, h[1] + 0.2, h[2] - 2.0], look: [h[0], h[1] - 0.6, h[2]], fov: 40 }; }],
    [74.4, (t, u) => { const h = handOf(T); return { pos: [h[0] - 0.7, h[1] + 0.5, h[2] - 0.7], look: h, fov: 40 }; }],
    [76.4, (t, u) => K.CU(L, { ang: -0.2, d: 2.4, fov: K.zoom(u, 42, 34, 0.15) })],
    [77.8, (t, u) => ({ pos: [ROOF[0] + 1.2, ROOF[1] - 1.5, ROOF[2] - 7.5], look: [ROOF[0], ROOF[1] + 1.0, ROOF[2]], fov: 42 })],
    [79.6, (t, u) => { const h = K.headOf(T); return { pos: [h[0] + 0.5, h[1] - 0.2, h[2] - 2.0], look: h, fov: K.zoom(u, 40, 32, 0.15) }; }],
    [80.6, (t, u) => ({ pos: [ROOF[0] + 1.2, ROOF[1] - 1.5, ROOF[2] - 7.5], look: [ROOF[0], ROOF[1] + 1.0, ROOF[2]], fov: 42 })],
    [81.8, (t, u) => ({ pos: lerp3([ROOF[0] + 0.6, ROOF[1] + 0.8, ROOF[2] - 3.4], [ROOF[0] + 0.4, ROOF[1] + 0.9, ROOF[2] - 2.6], ease(u / 1.5)), look: [ROOF[0], ROOF[1] + 0.4, ROOF[2]], fov: 40 })],
    [83.3, () => ({ pos: [0, 2, 12], look: [0, 2, 0], fov: 40 })],
  ];
};

// ---------------------------------------------------------------- sovrimpressioni
const CHAT = [
  { t: 0.1, name: 'GLITCH', text: '1 CANCELLATO. MANCATE VOI :)', hold: 1.0 },
  { t: 26.6, name: 'GLITCH', text: 'GIOCHIAMO? :)', hold: 2.6 },
  { t: 29.2, name: 'GLITCH', text: '/il pavimento è lava', hold: 3.0 },
  { t: 43.6, name: 'MIA', text: '/teletrasporta Leo', hold: 6.6 },
  { t: 46.1, name: 'SISTEMA', text: 'ACCESSO NEGATO', hold: 4.1, err: true },
  { t: 48.6, name: 'MIA', text: 'per favore?', hold: 3.6 },
  { t: 50.0, name: 'SISTEMA', text: 'OK :)', hold: 2.2, ok: true },
  { t: 61.0, name: 'GLITCH', text: '/lava spenta', hold: 2.4 },
  { t: 61.9, name: 'GLITCH', text: 'PER ORA :)', hold: 1.6 },
];
const SKIP = new Set([8, 12, 13, 17]);
function overlays(ctx, t) {
  if (t >= 83.3) return;
  K.badge(ctx, t, 2, 3.2);
  K.chat(ctx, t, CHAT);
  K.bigCmd(ctx, t, 29.8, 31.6, '/IL PAVIMENTO È LAVA', { fs: 84, col: '#ff7a1a' });
  K.bigCmd(ctx, t, 44.1, 45.6, '/TELETRASPORTA LEO', { fs: 86, col: '#c79bff' });
  K.bigCmd(ctx, t, 46.2, 48.2, 'ACCESSO NEGATO', { fs: 110, col: '#ff3a3a', rot: 0.03 });
  K.bigCmd(ctx, t, 61.6, 62.9, '/LAVA SPENTA', { fs: 100 });
  // il telefono crepato: una tacca, chiamata a Mia
  if (t > 17.6 && t < 20.2) { const a = clamp((t - 17.6) / 0.2) * clamp((20.2 - t) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 1180);
    ctx.fillStyle = 'rgba(8,10,18,0.82)'; K.rr(ctx, -300, -120, 600, 240, 40); ctx.fill(); ctx.strokeStyle = '#7dffb0'; ctx.lineWidth = 6; K.rr(ctx, -300, -120, 600, 240, 40); ctx.stroke();
    for (let k = 0; k < 4; k++) { ctx.fillStyle = k === 0 ? '#7dffb0' : 'rgba(255,255,255,0.18)'; ctx.fillRect(-250 + k * 34, 40 - k * 24 - 24, 24, 24 + k * 24); }
    outlined(ctx, t < 19.0 ? '1 TACCA!' : 'CHIAMO MIA...', 60, 20, '72px Luckiest', '#ffffff', 14); ctx.restore(); }
}
function end(ctx, t) { K.endAB(ctx, t, 83.3, { q: ['CHI SI NASCONDE', 'SOTTO IL CAPPUCCIO?'], A: 'UN HACKER STRANIERO', B: 'QUALCUNO DEL PAESE', tNext: 87.5, next: 'PARTE 3 →' }); }
const postFX = (t) => ({
  vig: t > 68.8 && t < 83 ? 0.36 : 0.22,
  flash: t > TP0 + 1.6 && t < TP1 + 0.4 ? 0.7 * (1 - (t - TP0 - 1.6) / 0.6) : t > LAVA0 && t < LAVA0 + 0.3 ? 0.4 * (1 - (t - LAVA0) / 0.3) : 0,
  flashCol: t > 40 && t < 55 ? '#e8d8ff' : '#ffcc88',
  glitch: t < 0.4 ? 1 - t / 0.4 : (t > 0.85 && t < 1.1) || (t > 29.8 && t < 30.3) || (t > 46.2 && t < 46.7) || (t > 61.6 && t < 62.0) ? 0.7 : t > 80.2 && t < 81.1 ? 0.5 : 0,
  black: t > 83.0 ? (t - 83.0) / 0.3 : 0,
});

// ---------------------------------------------------------------- bursts e suoni
function fx() {
  K.burst(1.7, [VL[0], 0.2, VL[1]], { n: 50, col: ['#c8c8cc', '#a3a3a7', '#ffffff'], spd: 5, up: 1.2, grav: 5, life: 1.0, size: 0.25, ringY: 0.05, gs: 0, glow: 0, ringR: 4 });
  K.pix(LAVA0, 0.8, [0, 0.3, 0, 30, 0.6, 30], { n: 500, size: 0.22, spd: 2, life: 0.8, mode: 'up', cols: ['#ff5a10', '#ffb030', '#ffe080', '#ff2a10'] });
  K.pix(TP0, 1.4, [VL[0] - 1.2, 1.1, VL[1] - 2.6, 0.8, 2.2, 0.6], { n: 420, size: 0.16, spd: 2.4, life: 1.2, mode: 'up', cols: ['#c79bff', '#ffffff', '#3af0ff'] });
  K.pix(TP1 - 0.3, 0.6, [0, 6.8, 0, 0.9, 2.2, 0.7], { n: 380, size: 0.16, spd: 2.4, life: 0.8, mode: 'in', cols: ['#c79bff', '#ffffff', '#3af0ff'] });
  K.burst(LAND + 0.05, [0, 2.8, 0], { n: 60, col: ['#ffffff', '#c79bff', '#ffd60a'], spd: 4, ringY: 2.8, ringR: 2, gs: 2 });
  for (let k = 0; k < 9; k++) K.burst(LAVA0 + 3 + k * 3.2, [(k % 3 - 1) * 6, 0.3, (Math.floor(k / 3) - 1) * 5], { n: 18, col: ['#ff7a1a', '#ffd040', '#ff3a10'], spd: 3, up: 1.6, grav: 6, life: 0.9, size: 0.22, ring: false, glow: 1 });
  K.pix(LAVA1, 0.8, [0, 0.3, 0, 30, 0.6, 30], { n: 600, size: 0.4, spd: 3, life: 0.8, cols: ['#ff5a10', '#ffb030', '#3af0ff', '#ffffff'] });
  K.burst(63.3, [0, 0.2, 3.4], { n: 40, col: ['#8a7a6a', '#a89a88'], spd: 3, up: 1, grav: 4, life: 0.8, size: 0.2, ring: false, glow: 0 });
  K.pix(80.2, 0.9, [ROOF[0], ROOF[1] + 1.1, ROOF[2], 0.8, 2.0, 0.6], { n: 420, size: 0.15, spd: 3, life: 1.3 });
}
function cues() {
  const { C, Mu } = K;
  C(0, 'glitch', 0.8); C(0.9, 'whoosh_big', 0.6); C(1.7, 'thud_big', 0.8); C(1.75, 'phone_crack', 0.7, 0.4); C(2.1, 'swish', 0.3); C(3.3, 'zoom', 0.35);
  C(3.3, 'void', 0.5, 0, 22.4); C(6.4, 'whoosh', 0.4); C(11.2, 'swish', 0.3); C(12.6, 'zoom', 0.35); C(14.4, 'sting', 0.4); C(17.4, 'pop', 0.5); C(17.6, 'ding_big', 0.4); C(18.8, 'beep', 0.5);
  C(20.2, 'swish', 0.35); C(23.0, 'swish', 0.3); C(25.4, 'whoosh', 0.5);
  C(26.4, 'amb_village', 0.35, 0, 3.4); C(26.6, 'type', 0.55, 0, 0.6); C(29.2, 'type', 0.6, 0, 0.7); C(29.8, 'cmd', 1.0); C(LAVA0, 'lava_on', 1.0); C(LAVA0 + 0.5, 'lava', 0.5, 0, LAVA1 - LAVA0); C(31.2, 'steps_run', 0.4, 0, 1.0);
  C(31.6, 'boing', 0.35); C(LAVA0 + 1.7, 'boing', 0.3, 0.3); C(32.2, 'zoom', 0.3); C(34.2, 'whoosh', 0.4); C(35.9, 'sizzle', 0.5, -0.3); C(36.1, 'boing', 0.35, -0.3); C(38.0, 'sizzle', 0.4, 0.3);
  C(40.0, 'zoom', 0.3); C(43.6, 'type', 0.6, 0, 0.8); C(44.1, 'cmd', 0.9); C(46.2, 'denied', 0.9); C(48.4, 'zoom', 0.4); C(48.6, 'type', 0.5, 0, 0.5);
  C(50.0, 'ding_big', 0.6); C(TP0 + 0.1, 'teleport', 0.9); C(51.6, 'whoosh_big', 0.6); C(TP1 - 0.2, 'teleport', 0.7); C(LAND, 'thud_big', 0.7); C(LAND + 0.05, 'boing', 0.4);
  C(54.6, 'zoom', 0.3); C(56.2, 'sizzle', 0.5); C(58.6, 'sizzle', 0.4, 0.3); C(60.0, 'sizzle', 0.4, -0.3); C(61.0, 'type', 0.55, 0, 0.6); C(61.6, 'cmd', 0.9); C(LAVA1, 'delete_big', 0.8);
  C(63.3, 'thud', 0.6); C(63.6, 'swish', 0.3); C(65.0, 'swish', 0.3); C(68.8, 'wind', 0.4, 0, 14.5); C(69.0, 'sting', 0.6); C(72.4, 'heartbeat', 0.5, 0, 4); C(74.4, 'beep', 0.4);
  C(76.4, 'zoom_hit', 0.6); C(78.0, 'swish', 0.3); C(79.6, 'zoom', 0.4); C(80.2, 'delete', 0.8); C(80.4, 'teleport', 0.6); C(81.8, 'thunder_far', 0.4);
  C(83.3, 'hit', 0.9); C(83.6, 'pop', 0.6); C(84.0, 'pop', 0.5, -0.3); C(84.3, 'pop', 0.5, 0.3); C(87.5, 'ding_big', 0.8);
  Mu(0, 'epic_dark'); Mu(3.3, 'tension_soft'); Mu(17.4, 'hope'); Mu(25.4, 'silence'); Mu(26.4, 'tension'); Mu(29.8, 'hack'); Mu(40.0, 'tension_soft'); Mu(46.2, 'silence'); Mu(48.4, 'tension_soft');
  Mu(50.0, 'wonder'); Mu(53.0, 'fun'); Mu(62.2, 'silence'); Mu(63.4, 'hope'); Mu(68.8, 'tension'); Mu(76.4, 'epic_dark'); Mu(80.6, 'tension_soft'); Mu(83.3, 'tag');
}

export async function init() {
  await K.start(2); S = K.S;
  ['VUOTO', 'CANCELLATO', 'TORRE', 'TELEFONO', 'TACCA', 'VIVO', 'GRIGIO', 'LAVA', 'TETTI', 'COMANDI', 'TELETRASPORTA', 'NEGATO', 'FAVORE', 'TORNATO', 'SALTA', 'SPENTA', 'SPARIRE', 'GUARDANDO', 'TETTO', 'CAPPUCCIO', 'GLITCH', 'LEO', 'MIA'].forEach(w => K.KEY.add(w));
  fx();
  K.setEpisode({ stage, shots: mkShots(), env, overlays, end, post: postFX, cues, endT: 83.3, skipSub: (i) => SKIP.has(i) });
}
export function draw(ctx, t) { K.draw(ctx, t); }
