// IL PAESE HACKERATO — EP. 1 «IL PRIMO COMANDO» (stile Roblox, 9:16, 30 fps, 90 s)
// Un messaggio compare nel cielo: «CIAO PAESE :)». Poi i comandi: /gravità 0 (tutti fluttuano) · /gravità normale (tutti giù)
// · Tommi vuole mostrare a Leo «il suo nuovo gioco», Leo lo liquida · /cancella torre · /nonno piccolo · il nome: GLITCH
// · /cancella Leo: Leo si sgretola in pixel tra le mani di Mia · «1 CANCELLATO» · lampo: Leo cade in un posto grigio... · A/B, PARTE 2
import * as K from './hk_core.js';
const { THREE, pose, faceTo, clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, W, H, VOID } = K;
export { W, H }; export const meta = K.meta;
let S;

// ---------------------------------------------------------------- posizioni
const LEO0 = [-2.2, 6.6], MIA0 = [-0.9, 7.25], NON0 = [-7.2, 5.4], SIN0 = [12.6, -3.2], TOWER = [21.6, -6];
const VP = [[-6, -3.5], [5.5, -5], [7.2, 3.6], [-4.8, 11], [4.5, 11.5], [-11, -6], [10, -8.5], [-12, 1.5], [12, 6.5], [-7, -10]];
const F0 = 9.4, F1 = 21.4;               // gravità zero: da F0 a F1
const FH = { leo: 3.0, mia: 2.3, nonno: 2.7, sindaco: 3.4, tommi: 0 }, VH = [2.2, 3.8, 1.6, 2.9, 4.2, 3.1, 1.8, 3.6, 2.5, 4.4];
function floatY(t, h, i) {
  if (t < F0 || h === 0) return 0; const up = ease(clamp((t - F0 - i * 0.05) / 1.7));
  if (t < F1) return h * up + Math.sin(t * 1.7 + i) * 0.22 * up;
  const y0 = h + Math.sin(F1 * 1.7 + i) * 0.22, d = t - F1 - (i % 4) * 0.03; return d < 0 ? y0 : Math.max(0, y0 - 0.5 * 34 * d * d);
}
const landSq = (t, i) => { const d = t - (F1 + 0.42 + (i % 4) * 0.03); return d > 0 && d < 0.5 ? 0.28 * Math.exp(-d * 8) * Math.cos(d * 26) : 0; };
const TWR0 = 30.0, LEOX0 = 57.6, LEOX1 = 64.6, LEOGONE = 66.4, SHR0 = 40.4, SHR1 = 48.6, VFALL = 80.6;

// ---------------------------------------------------------------- tracce
const trLeo = K.track([[0, ...LEO0, faceTo(LEO0, [-0.5, 14])], [61.2, ...LEO0, faceTo(LEO0, MIA0)]]);
const trMia = K.track([[0, ...MIA0, faceTo(MIA0, [-1.5, 14])], [59.8, ...MIA0, faceTo(MIA0, LEO0)], [61.4, -1.15, 6.7, null, { run: 1 }], [64, -1.15, 6.7, faceTo([-1.15, 6.7], LEO0)]]);
const trNon = K.track([[0, ...NON0, faceTo(NON0, [-3, 12])], [49.5, ...NON0, faceTo(NON0, [-3, 12])], [52, ...NON0, faceTo(NON0, LEO0)], [70.5, ...NON0, faceTo(NON0, [-1.1, 7])], [73.5, -3.6, 6.3, faceTo([-3.6, 6.3], [-1.1, 7])]]);
const trSin = K.track([[0, ...SIN0, faceTo(SIN0, [0, 6])], [28.6, ...SIN0, faceTo(SIN0, [0, 6])], [29.2, ...SIN0, faceTo(SIN0, TOWER)], [33.6, ...SIN0, faceTo(SIN0, TOWER)], [34.2, ...SIN0, faceTo(SIN0, [0, 6])],
  [70.0, ...SIN0, faceTo(SIN0, [0, 6])], [74.5, 1.2, 4.3, faceTo([1.2, 4.3], [-1.1, 7])]]);
const trTom = K.track([[0, 15, 13.5, -2.3], [23.6, 15, 13.5, -2.3], [25.0, 0.5, 8.6, null, { run: 1 }], [25.3, 0.5, 8.6, faceTo([0.5, 8.6], LEO0)], [28.5, 0.5, 8.6, faceTo([0.5, 8.6], LEO0)], [29.0, 0.5, 8.6, faceTo([0.5, 8.6], [9, 15])], [34, 9, 15]]);
const trV = VP.map(([x, z], i) => K.track([[0, x, z, faceTo([x, z], [0, 2])]]));

// ---------------------------------------------------------------- pose
const UP = [-0.55, 0, 0];
function stage(t) {
  // gravità zero: oggetti sciolti
  S.props.forEach((p, i) => { const y = floatY(t, 1.5 + (i % 5) * 0.7, i + 3); p.m.position.set(p.base[0], p.base[1] + y, p.base[2]); const sp = y > 0.05 && t < F1 + 0.4 ? (t - F0) * (0.4 + (i % 3) * 0.25) : 0; p.m.rotation.set(sp * 0.7, p.ry + sp, sp * 0.4); });
  // torre che si sgretola
  K.glitchVis(S.tower, t, TWR0, 1.4, 'out', [TOWER[0], 0, TOWER[1]]);
  // LEO
  const lv = t < LEOX0 ? true : t < LEOX1 ? noise(t * 30, 2) > -0.72 : t < LEOGONE ? noise(t * 45, 5) > -0.72 + 1.5 * (t - LEOX1) / (LEOGONE - LEOX1) : false;
  if (t >= VFALL) {          // nel Vuoto: cade dal cielo sul baseplate grigio
    const d = t - VFALL, y = Math.max(0, 9 - 0.5 * 30 * d * d), landed = y <= 0;
    pose(S.leo, { t, x: VOID[0] + 0.4, y, z: VOID[2] + 1.0, ry: 0.35, expr: t < 82.0 ? 'shock' : 'shock', aL: landed ? [0, 0, 0.3] : [-2.6, 0, 0.6], aR: landed ? [0, 0, 0.3] : [-2.6, 0, 0.6], squash: landed ? 0.3 * Math.exp(-(d - 0.77) * 7) : 0,
      pitch: landed && t < 82.0 ? -1.42 * (1 - ease(clamp((t - 81.5) / 0.4))) : 0, head: [t > 82.0 ? -0.2 : 0, 0, 0], look: 0 });
  } else {
    const ov = K.acts([
      [0, 3.9, { expr: 'shock', head: UP }], [3.9, 6.2, { expr: 'shock', aL: [-2.7, 0, 0.2], head: UP }], [6.2, 8.8, { expr: 'worry', head: [-0.3, 0.3, 0] }],
      [8.8, F0, { expr: 'shock', head: UP }],
      [F0, F1, (t) => ({ expr: t < 14.6 ? 'shock' : 'laugh', aL: [-0.3, 0, 1.3 + 0.2 * Math.sin(t * 3)], aR: [-0.3, 0, 1.3 + 0.2 * Math.cos(t * 3)], lL: 0.4 * Math.sin(t * 2), lR: -0.4 * Math.sin(t * 2), roll: 0.18 * Math.sin(t * 0.9), head: [-0.2, 0, 0] })],
      [F1, 25.0, (t) => ({ expr: t < 22.3 ? 'shock' : 'grin', squash: landSq(t, 0) })],
      [25.0, 27.4, { expr: 'neutral', head: [0, 0.5, 0], look: 0.6 }], [27.4, 28.6, { expr: 'angry', aL: [-1.4, 0.6, 0.4], head: [0, 0.4, 0] }], [28.6, 31, { expr: 'shock', head: [-0.2, -0.8, 0] }],
      [31, 39.4, { expr: 'worry' }], [39.4, 42, { expr: 'shock', head: [0, -0.6, 0] }], [42, 46, { expr: 'laugh', head: [0.1, -0.6, 0] }],
      [46, 51.4, { expr: 'shock', head: UP }], [51.4, 54.2, { expr: 'angry', aR: [-3.0, 0, -0.45], aL: [-0.4, 0, 0.3], head: [-0.45, 0, 0], lean: -0.1 }], [54.2, 56.2, { expr: 'angry', head: UP }],
      [56.2, LEOX0, { expr: 'shock', head: UP }], [LEOX0, 59, { expr: 'shock', aL: [-1.5, 0, 0.1], aR: [-1.5, 0, -0.1], head: [0.35, 0, 0] }],
      [59, 62, { expr: 'pale', aL: [-1.2, 0, 0.2], head: [0.1, 0, 0] }], [62, 70, { expr: 'pale', aL: [-1.35, 0, -0.15] }],
    ], t);
    const jit = t > LEOX0 && noise(t * 28, 9) > 0.62 ? (noise(t * 60, 4) - 0.5) * 0.35 : 0;
    const p = K.poseChar(S.leo, 'leo', trLeo, t, { expr: 'smile', y: floatY(t, FH.leo, 0) }, ov); S.leo.root.position.x += jit; if (!lv) S.leo.root.visible = false;
  }
  // MIA
  K.poseChar(S.mia, 'mia', trMia, t, { expr: 'neutral', y: floatY(t, FH.mia, 1) }, K.acts([
    [0, 6.1, { expr: 'shock', head: UP }], [6.1, 8.8, { expr: 'shock', head: [-0.4, 0, 0], aR: [-2.6, 0, 0.3] }], [8.8, F0, { expr: 'shock', head: UP }],
    [F0, F1, (t) => ({ expr: 'worry', aL: [-2.2 + 0.5 * Math.sin(t * 7), 0, 0.5], aR: [-2.2 + 0.5 * Math.cos(t * 7), 0, 0.5], roll: -0.15 * Math.sin(t * 1.1), lL: 0.3 * Math.sin(t * 5), lR: -0.3 * Math.sin(t * 5) })],
    [F1, 24, (t) => ({ expr: 'shock', squash: landSq(t, 1) })], [24, 35, { expr: 'worry' }], [35, 38.4, { expr: 'angry', aR: [-1.3, 0.3, 0.2] }],
    [42, 46, { expr: 'laugh', head: [0.1, -0.5, 0] }], [46, 51.4, { expr: 'shock', head: UP }], [51.4, 59.8, { expr: 'worry', head: [0, 0.3, 0] }],
    [59.8, 61.4, { expr: 'shock' }], [61.4, 64, { expr: 'worry', aL: [-1.4, 0.3, 0], aR: [-1.4, -0.3, 0] }], [64, LEOGONE, { expr: 'shock', aL: [-1.4, 0.3, 0], aR: [-1.4, -0.3, 0] }],
    [LEOGONE, 69.2, { expr: 'shock', aL: [-1.2, 0.3, 0], aR: [-1.2, -0.3, 0], head: [0.1, 0, 0] }], [69.2, 70, { expr: 'sad', aL: [-0.5, 0, 0.2], head: [-0.3, 0, 0], kneel: 0.6 }],
    [70, 90, { expr: 'sad', kneel: 0.6, head: [0.25, 0, 0] }],
  ], t));
  // NONNO (fluttua a testa in giù, cade di schiena, si rimpicciolisce)
  const sz = t < SHR0 ? 1 : t < SHR1 ? lerp(1, 0.3, ease(clamp((t - SHR0) / 0.3))) * (1 + 0.15 * Math.exp(-(t - SHR0 - 0.3) * 6) * Math.sin((t - SHR0) * 30)) : lerp(0.3, 1, ease(clamp((t - SHR1) / 0.35)));
  K.poseChar(S.nonno, 'nonno', trNon, t, { expr: 'angry', y: floatY(t, FH.nonno, 2), size: sz }, K.acts([
    [0, F0, { expr: 'shock', head: UP }],
    [F0, F1, (t) => ({ expr: t < 10.6 ? 'shock' : 'angry', pitch: Math.PI * ease(clamp((t - 9.9) / 1.4)) + 0.15 * Math.sin(t * 1.3), ry: faceTo(NON0, [-3, 12]) + Math.PI * ease(clamp((t - 9.9) / 1.4)), aL: [-2.6 + 0.5 * Math.sin(t * 9), 0, 0.4], aR: [-2.6 + 0.5 * Math.cos(t * 9), 0, 0.4], lL: 0.5 * Math.sin(t * 8), lR: -0.5 * Math.sin(t * 8) })],
    [F1, 25.2, (t) => ({ expr: t < 22.5 ? 'shock' : 'worry', pitch: -1.47, y: t < F1 + 0.42 ? floatY(t, FH.nonno, 2) : 0.28, aL: [-0.4, 0, 0.6], aR: [-0.4, 0, 0.6], head: [0.2, 0, 0] })],
    [25.2, 26.2, (t, u) => ({ pitch: -1.47 * (1 - ease(u)), expr: 'angry' })],
    [26.2, 40.2, { expr: 'angry' }], [40.2, 41.8, { expr: 'shock' }], [41.8, 46, (t) => ({ expr: 'angry', jump: Math.abs(Math.sin(t * 7)) * 0.35, aL: [-2.6 + 0.4 * Math.sin(t * 14), 0, 0.3], aR: [-2.2, 0, 0.3] })],
    [46, 52, { expr: 'shock', head: UP }], [52, 90, { expr: 'worry' }],
  ], t));
  // SINDACO
  K.poseChar(S.sindaco, 'sindaco', trSin, t, { expr: 'smile', y: floatY(t, FH.sindaco, 3) }, K.acts([
    [0, F0, { expr: 'shock', head: UP }], [F0, F1, (t) => ({ expr: 'shock', aL: [-2.8, 0, 0.2], aR: [-2.8, 0, 0.2], roll: 0.4 * Math.sin(t * 0.8), pitch: 0.3 * Math.sin(t * 0.6) })],
    [F1, 26, (t) => ({ expr: 'shock', squash: landSq(t, 3) })], [29.2, 31, { expr: 'shock', head: [-0.3, 0, 0] }], [31, 34, (t) => ({ expr: 'angry', aL: [-2.6, 0, 0.3], aR: [-2.6 + 0.4 * Math.sin(t * 10), 0, 0.3], jump: Math.abs(Math.sin(t * 6)) * 0.15 })],
    [46, 52, { expr: 'shock', head: UP }], [52, 90, { expr: 'worry' }],
  ], t));
  // TOMMI (compare con il tablet: «il mio nuovo gioco»)
  K.poseChar(S.tommi, 'tommi', trTom, t, { expr: 'smile', aR: [-1.1, 0, 0.15], aL: [-1.0, 0, -0.35] }, K.acts([
    [24.9, 27.4, { expr: 'grin', aR: [-1.5, 0, 0.1] }], [27.4, 34, { expr: 'sad', head: [0.35, 0, 0], aR: [-0.5, 0, 0.1], aL: [-0.3, 0, 0] }],
  ], t));
  S.tommi.root.visible = t > 23.5 && t < 34;
  // paesani
  S.vill.forEach((A, i) => K.poseChar(A, null, trV[i], t, { expr: 'neutral', y: floatY(t, VH[i], i + 5) }, K.acts([
    [0, F0, { expr: 'shock', head: UP }], [F0, F1, (t) => ({ expr: i % 2 ? 'laugh' : 'shock', aL: [-2.4 + 0.6 * Math.sin(t * 6 + i), 0, 0.4], aR: [-2.4 + 0.6 * Math.cos(t * 6 + i), 0, 0.4], roll: 0.5 * Math.sin(t * 0.7 + i), pitch: 0.4 * Math.sin(t * 0.5 + i * 2) })],
    [F1, 24, (t) => ({ expr: 'shock', squash: landSq(t, i + 5) })], [29.2, 34, { expr: 'shock', head: [-0.2, 0, 0], ry: faceTo(VP[i], TOWER) }],
    [46, 56, (t) => ({ expr: 'shock', head: UP, aL: [-2.9, 0, 0.5], aR: [-2.9, 0, 0.5] })], [56, 90, { expr: 'worry' }],
  ], t)));
}

// ---------------------------------------------------------------- atmosfera
const EK = [[0, 'sunset'], [46.6, 'sunset'], [48.4, 'glitch'], [90, 'glitch']];
const env = (t, c) => c.pos[0] < -500 ? K.ENV.void : K.envAt(EK, t);

// ---------------------------------------------------------------- inquadrature
const sky = (t, u, a = 0) => ({ pos: [-3 + a, 1.8, 13], look: [4 + a, 26, -24], fov: 58, roll: 0.05 });
const mkShots = () => {
  const L = S.leo, M = S.mia, N = S.nonno, SI = S.sindaco, T = S.tommi;
  return [
    // gancio: il messaggio nel cielo, stacchi rapidi
    [0, (t, u) => ({ pos: lerp3([-6, 1.2, 15], [-5, 1.6, 13.5], ease(u)), look: lerp3([2, 24, -30], [3, 28, -28], ease(u)), fov: 60, roll: 0.06 })],
    [1.0, (t, u) => ({ pos: [VP[3][0] + 1.6, 1.4, VP[3][1] + 2.4], look: [VP[3][0], 2.4, VP[3][1] - 1], fov: 46 })],
    [1.9, (t, u) => ({ ...K.CU(L, { d: 1.9, ang: 0.25, fov: K.zoom(u, 40, 32, 0.25), ly: 0.1 }) })],
    [3.0, (t, u) => ({ pos: lerp3([-34, 30, 40], [-26, 22, 32], ease(u)), look: [0, 4, 0], fov: 50 })],
    [4.1, (t, u) => K.MS(L, { ang: 0.3, d: 3.4 })],
    [6.1, (t, u) => K.CU(M, { ang: -0.25, d: 2.4, fov: K.zoom(u, 40, 35, 0.3) })],
    [8.6, (t, u) => ({ ...sky(t, u), pos: [-1, 1.4, 12.5], look: [2, 24, -22] })],
    // gravità zero
    [9.4, (t, u) => ({ pos: lerp3([1.5, 1.0, 17], [1.0, 2.2, 15.5], ease(u / 1.3)), look: [-2, 2.6, 5], fov: 52 })],
    [10.7, (t, u) => { const h = K.headOf(N); return { pos: [h[0] + 1.0, h[1] - 0.2, h[2] + 2.3], look: [h[0], h[1] + 0.25, h[2]], fov: 42, roll: Math.PI * 0.92 }; }],
    [12.6, (t, u) => ({ pos: lerp3([-1.5, 0.7, 15.5], [-2.2, 0.9, 14.2], ease(u / 2)), look: [-4, 3.6, 4], fov: 54 })],
    [14.7, (t, u) => { const h = K.headOf(L); return { pos: [h[0] + 1.2 - u * 0.3, h[1] - 0.6, h[2] + 2.4], look: [h[0], h[1] - 0.1, h[2]], fov: 40 }; }],
    [17.0, (t, u) => { const a = K.headOf(L), b = K.headOf(M), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.3, (a[2] + b[2]) / 2]; return { pos: [m[0] + 0.8 - u * 0.2, m[1] - 0.9, m[2] + 4.6], look: m, fov: 44 }; }],
    [20.4, (t, u) => ({ pos: [-3.5, 0.6, 13], look: [-1, 5.5, 4], fov: 56 })],
    [21.4, (t, u) => ({ pos: [2, 2.4, 18], look: [-2, 1.4, 5], fov: 50, shake: t > 21.75 && t < 22.3 ? 0.35 : 0.02 })],
    [22.6, (t, u) => { const h = K.headOf(N); return { pos: [h[0] + 0.25, h[1] + 2.0, h[2] + 0.5], look: h, fov: 42 }; }],
    // Tommi e il suo «nuovo gioco»
    [24.9, (t, u) => K.MS(T, { ang: 0.35, d: K.zoom(u, 3.4, 3.0, 0.3), fov: 40 })],
    [27.3, (t, u) => K.CU(L, { ang: 0.45, d: 2.3, fov: K.zoom(u, 40, 34, 0.15) })],
    [28.4, (t, u) => K.CU(T, { ang: 0.1, d: 1.7, fov: 36, dy: -0.05 })],
    // /cancella torre
    [29.3, (t, u) => ({ pos: [7, 9.5, 5], look: [21.6, 14, -6], fov: 40, shake: t > TWR0 && t < 31 ? 0.06 : 0 })],
    [31.0, (t, u) => K.CU(SI, { ang: -0.2, d: 2.0, fov: K.zoom(u, 40, 33, 0.2) })],
    [33.6, (t, u) => ({ pos: [SIN0[0] - 4.5, 1.9, SIN0[1] + 4.8], look: [19, 5.5, -6], fov: 48 })],
    [35.0, (t, u) => K.TWOF(L, M, { d: 4.8 })],
    [38.2, (t, u) => K.CU(L, { ang: -0.2, d: 1.9 })],
    // /nonno piccolo
    [39.4, (t, u) => ({ pos: [NON0[0] + 2.2, 1.3, NON0[1] + 3.0], look: [NON0[0], 0.9, NON0[1]], fov: 44, shake: t > SHR0 && t < SHR0 + 0.3 ? 0.1 : 0 })],
    [42.0, (t, u) => { const h = K.headOf(N); return { pos: [h[0] + 0.5, 0.35, h[2] + 1.15], look: [h[0], h[1], h[2]], fov: 46 }; }],
    [44.4, (t, u) => K.TWOF(L, M, { d: 4.6, dx: -0.4 })],
    // il nome: GLITCH
    [46.0, (t, u) => ({ pos: lerp3([-30, 18, 36], [-24, 14, 30], ease(u / 2)), look: [6, 10, -10], fov: 52 })],
    [48.0, (t, u) => ({ pos: [2.6, 0.8, 14], look: [-2.5, 3.2, 6], fov: 52 })],
    [49.6, (t, u) => ({ pos: lerp3([0, 3, 26], [0, 2.6, 23], ease(u / 1.9)), look: [0, 6, 0], fov: 56 })],
    [51.5, (t, u) => { const h = K.headOf(L); return { pos: [h[0] + 1.0, h[1] - 0.6, h[2] + 2.4], look: [h[0], h[1] + 0.2, h[2]], fov: K.zoom(u, 44, 38, 0.2) }; }],
    [54.0, (t, u) => K.CU(M, { ang: -0.15 })],
    // /cancella Leo
    [56.0, (t, u) => { const h = K.headOf(L); return { pos: [h[0] + 0.2, h[1] + 2.4, h[2] + 1.6], look: h, fov: 46 }; }],
    [57.6, (t, u) => K.MS(L, { ang: -0.45, d: 2.7, dy: -0.5 })],
    [59.0, (t, u) => K.CU(L, { ang: -0.35, d: 2.3, fov: 36 })],
    [61.6, (t, u) => K.TWOF(L, M, { d: 4.4, dx: 0.1, fov: 42 })],
    [64.0, (t, u) => K.CU(L, { ang: -0.55, d: K.zoom(u, 2.8, 2.3, 0.4), fov: 40 })],
    [65.6, (t, u) => ({ pos: [-1.0, 2.0, 12.5], look: [-1.5, 1.2, 6.8], fov: 44, shake: t > LEOX1 + 1.2 && t < LEOGONE + 0.3 ? 0.12 : 0 })],
    [67.7, (t, u) => K.CU(M, { ang: 0.0, d: 2.0, fov: K.zoom(u, 42, 30, 0.2), dy: -0.05 })],
    [69.2, (t, u) => ({ pos: lerp3([-1, 3, 10], [-1, 12, 13], ease(u / 2.3)), look: [-1.1, 0.6, 7.0], fov: 46 })],
    [71.5, (t, u) => ({ pos: lerp3([2.5, 1.9, 14.5], [1.6, 1.8, 12.5], ease(u / 4)), look: [-1.2, 1.1, 6.5], fov: 46 })],
    [75.5, (t, u) => ({ pos: [0.5, 0.9, 11.5], look: [3, 22, -14], fov: 56 })],
    // ...o forse no: il Vuoto
    [80.6, (t, u) => ({ pos: [VOID[0] + 6.5, 2.6, VOID[2] + 9], look: [VOID[0] + 0.4, Math.max(0.8, 9 - 0.5 * 30 * u * u) * 0.8 + 0.4, VOID[2] + 1], fov: 50, shake: t > 81.35 && t < 81.7 ? 0.25 : 0 })],
    [82.0, (t, u) => { const h = K.headOf(L); return { pos: [h[0] + Math.sin(0.35) * 1.5, h[1] + 0.05, h[2] + Math.cos(0.35) * 1.5], look: h, fov: K.zoom(u, 40, 30, 0.15) }; }],
    [83.3, () => ({ pos: [0, 2, 12], look: [0, 2, 0], fov: 40 })],
  ];
};

// ---------------------------------------------------------------- sovrimpressioni
const CHAT = [
  { t: 0.15, name: '???', text: 'CIAO PAESE :)', hold: 8.2 },
  { t: 8.5, name: '???', text: '/gravità 0', hold: 3.2 },
  { t: 20.4, name: '???', text: '/gravità normale', hold: 2.2 },
  { t: 28.4, name: '???', text: '/cancella torre', hold: 2.6 },
  { t: 39.3, name: '???', text: '/nonno piccolo', hold: 2.6 },
  { t: 47.7, name: 'GLITCH', text: 'IL PAESE ORA È MIO :)', hold: 4.0 },
  { t: 56.0, name: 'GLITCH', text: '/cancella Leo', hold: 2.4 },
  { t: 75.8, name: 'GLITCH', text: '1 CANCELLATO. MANCATE VOI :)', hold: 4.8 },
];
const SKIP = new Set([3, 7, 11, 14, 18, 23, 24]);
function overlays(ctx, t) {
  if (t >= 83.3) return;
  K.badge(ctx, t, 1);
  K.chat(ctx, t, CHAT);
  K.bigCmd(ctx, t, 8.8, 10.5, '/GRAVITÀ 0');
  K.bigCmd(ctx, t, 20.6, 22.3, '/GRAVITÀ NORMALE', { fs: 92 });
  K.bigCmd(ctx, t, 28.66, 30.4, '/CANCELLA TORRE', { fs: 96 });
  K.bigCmd(ctx, t, 39.6, 41.2, '/NONNO PICCOLO', { fs: 96 });
  K.bigCmd(ctx, t, 56.5, 58.2, '/CANCELLA LEO', { fs: 104, col: '#ff3a5a' });
  // il nome dell'hacker
  if (t > 48.2 && t < 51.4) { const k = ease(clamp((t - 48.2) / 0.2)), a = clamp((51.4 - t) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 + (seeded(Math.floor(t * 20))() - 0.5) * 12, 640); ctx.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k);
    outlined(ctx, 'IL SUO NOME:', 0, -40, '80px Luckiest', '#ffffff', 18); ctx.globalCompositeOperation = 'lighter'; outlined(ctx, 'GLITCH', -6, 120, '200px Luckiest', '#ff2a8a', 1); outlined(ctx, 'GLITCH', 6, 120, '200px Luckiest', '#2affff', 1); ctx.globalCompositeOperation = 'source-over'; outlined(ctx, 'GLITCH', 0, 120, '200px Luckiest', '#ffffff', 28); ctx.restore(); }
}
function end(ctx, t) { K.endAB(ctx, t, 83.3, { q: ["DOV'È", 'FINITO LEO?'], A: 'CANCELLATO PER SEMPRE', B: 'IN UN ALTRO MONDO', tNext: 87.5, next: 'PARTE 2 →' }); }
const postFX = (t) => ({
  vig: t > 47 && t < 80 ? 0.36 : 0.22,
  flash: t > 80.5 && t < 81.0 ? (1 - (t - 80.5) / 0.5) : t > TWR0 && t < TWR0 + 0.3 ? 0.4 * (1 - (t - TWR0) / 0.3) : t > LEOGONE - 0.4 && t < LEOGONE + 0.2 ? 0.6 : 0,
  flashCol: t > 80 ? '#ffffff' : '#bff8ff',
  glitch: t < 0.45 ? 1 - t / 0.45 : (t > 8.8 && t < 9.2) || (t > 20.6 && t < 20.9) || (t > 28.66 && t < 29.0) || (t > 39.6 && t < 39.9) ? 0.7 : t > 47.7 && t < 48.6 ? 0.9 : t > 56.5 && t < 57.0 ? 0.8 : t > LEOX0 && t < LEOGONE ? 0.25 + 0.5 * ramp(t, LEOX1, LEOGONE) : t > 75.8 && t < 76.3 ? 0.6 : 0,
  black: t > 83.0 ? (t - 83.0) / 0.3 : 0,
});

// ---------------------------------------------------------------- bursts e suoni
function fx() {
  K.pix(TWR0, 1.4, [TOWER[0], 12.5, TOWER[1], 3.6, 10, 3.6], { n: 520, size: 0.5, spd: 6 });
  K.burst(F1 + 0.42, [-2, 0.2, 6], { n: 70, col: ['#8a7a6a', '#a89a88', '#6a5a4a'], spd: 5, up: 1.2, grav: 4, life: 1.2, size: 0.3, ring: false, glow: 0 });
  K.burst(SHR0, [NON0[0], 1.0, NON0[1]], { n: 50, col: ['#3af0ff', '#ffffff', '#ff3aa8'], spd: 4, ringY: 0.1, gs: 3, ringR: 2.5 });
  K.burst(SHR1, [NON0[0], 1.0, NON0[1]], { n: 50, col: ['#3af0ff', '#ffffff', '#ff3aa8'], spd: 4, ringY: 0.1, gs: 3, ringR: 2.5 });
  for (let k = 0; k < 7; k++) K.pix(LEOX0 + k, 1.0, [LEO0[0], 1.1, LEO0[1], 0.7, 2.1, 0.5], { n: 26, size: 0.12, spd: 1.6, life: 0.9 });
  K.pix(LEOX1 + 0.6, 1.2, [LEO0[0], 1.1, LEO0[1], 0.8, 2.2, 0.6], { n: 520, size: 0.16, spd: 3.2, life: 1.4 });
  K.burst(VFALL + 0.77, [VOID[0] + 0.4, 0.2, VOID[2] + 1], { n: 60, col: ['#c8c8cc', '#a3a3a7', '#ffffff'], spd: 5, up: 1.2, grav: 5, life: 1.0, size: 0.25, ringY: 0.05, gs: 0, glow: 0, ringR: 4 });
}
function cues() {
  const { C, Mu } = K;
  C(0, 'glitch', 0.8); C(0.15, 'type', 0.6, 0, 0.9); C(0, 'amb_village', 0.45, 0, 46); C(1.0, 'swish', 0.35); C(1.9, 'swish', 0.35); C(3.0, 'whoosh', 0.5); C(4.1, 'swish', 0.3);
  C(8.5, 'type', 0.55, 0, 0.6); C(8.8, 'cmd', 0.9); C(9.4, 'float', 0.8); C(10.7, 'swish', 0.3); C(12.6, 'boing', 0.35); C(14.7, 'whoosh', 0.4);
  C(20.4, 'type', 0.55, 0, 0.7); C(20.6, 'cmd', 0.9); C(21.4, 'whoosh', 0.5); C(21.82, 'thud_big', 0.9); C(21.9, 'bonk', 0.6, -0.4); C(22.0, 'thud', 0.6, 0.4); C(22.3, 'tweet', 0.4);
  C(24.0, 'steps_run', 0.5, 0.3, 1.0); C(27.3, 'zoom', 0.35); C(28.4, 'type', 0.55, 0, 0.6); C(28.66, 'cmd', 0.9); C(TWR0, 'delete_big', 1.0); C(TWR0 + 0.2, 'rumble', 0.6, 0.4, 1.6);
  C(31.0, 'zoom', 0.3); C(39.3, 'type', 0.55, 0, 0.6); C(39.6, 'cmd', 0.9); C(SHR0, 'shrink', 0.9); C(42.0, 'boing', 0.4);
  C(46.0, 'wind', 0.5, 0, 36); C(47.7, 'type', 0.6, 0, 0.9); C(47.8, 'sting', 0.8); C(48.2, 'glitch', 0.7); C(SHR1, 'grow', 0.6); C(48.4, 'thunder_far', 0.5);
  C(51.5, 'zoom', 0.3); C(56.0, 'type', 0.6, 0, 0.6); C(56.5, 'cmd', 1.0); C(LEOX0, 'glitch_loop', 0.55, 0, LEOGONE - LEOX0); C(59.0, 'heartbeat', 0.5, 0, 7); C(61.6, 'steps_run', 0.4, 0, 0.8);
  C(LEOX1 + 0.6, 'delete', 0.9); C(LEOGONE - 0.3, 'delete_big', 0.9); C(67.7, 'zoom_hit', 0.6); C(75.8, 'type', 0.6, 0, 1.2); C(76.2, 'sting', 0.5);
  C(VFALL - 0.1, 'teleport', 0.9); C(VFALL, 'whoosh_big', 0.7); C(VFALL + 0.77, 'thud_big', 0.8); C(82.0, 'zoom_hit', 0.5); C(83.3, 'hit', 0.9); C(83.6, 'pop', 0.6); C(84.0, 'pop', 0.5, -0.3); C(84.3, 'pop', 0.5, 0.3); C(87.5, 'ding_big', 0.8);
  Mu(0, 'tension_soft'); Mu(F0, 'wonder'); Mu(14.7, 'fun'); Mu(20.5, 'silence'); Mu(21.5, 'fun'); Mu(28.5, 'tension'); Mu(39.5, 'fun'); Mu(46.0, 'tension'); Mu(47.8, 'epic_dark'); Mu(56.4, 'tension');
  Mu(64.6, 'epic_dark'); Mu(67.7, 'silence'); Mu(68.6, 'tension_soft'); Mu(80.5, 'silence'); Mu(83.3, 'tag');
}

export async function init() {
  await K.start(1); S = K.S;
  ['CIELO', 'CHAT', 'GRAVITÀ', 'VOLANDO', 'FORTISSIMO', 'GIOCO', 'TORRE', 'ADMIN', 'HACKERATO', 'NONNO', 'GLITCH', 'NOME', 'CORAGGIO', 'MANO', 'LEO', 'SPARITO', 'CANCELLATO', 'SCHIENA', 'TOMMI'].forEach(w => K.KEY.add(w));
  fx();
  K.setEpisode({ stage, shots: mkShots(), env, overlays, end, post: postFX, cues, endT: 83.3, skipSub: (i) => SKIP.has(i) });
}
export function draw(ctx, t) { K.draw(ctx, t); }
