// IL PAESE HACKERATO — EP. 3 «TROVA IL VERO LEO» (stile Roblox, 9:16, 30 fps, 90 s)
// /clona Leo 50: la piazza si riempie di Leo identici. Sfida allo spettatore: 3 secondi per trovare quello vero
// (indizio: il telefono con lo schermo crepato dall'episodio 2). Il nonno «sistema» i cloni a bastonate (contando i nipoti).
// /sindaco gigante: il sindaco alto come una casa barcolla verso i tetti. Il telefono crepato aggancia il segnale del Glitch:
// viene dal castello. «Sindaco normale, per favore!» — e il cappello gigante gli cade addosso. Corsa al castello:
// nella sala del trono la figura incappucciata, di spalle, sta ancora scrivendo… A/B, PARTE 4
import * as K from './hk_core.js';
const { THREE, pose, faceTo, clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, W, H, HALL } = K;
export { W, H }; export const meta = K.meta;
let S;

// ---------------------------------------------------------------- posizioni
const NC = 49;                                      // cloni (+ il vero Leo = 50 Leo in piazza)
const GRID = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) GRID.push([-7.2 + c * 1.6 + (r % 2) * 0.4, 4.2 + r * 1.9]);
const REAL = 46;                                     // cella del vero Leo (prima fila, colonna 6)
const LEO0 = GRID[REAL], MIA0 = [0.5, 14.5], SIN0 = [11, 2], NON0 = [-11, 13];
const CL0 = 0.3, BONK0 = 28.6, BONK1 = 34.2, GROW0 = 38.4, SHR0 = 59.0, HAT0 = 62.2, RUN0 = 63.6, HALLT = 74.8;
const HX = (x, z) => [HALL[0] + x, HALL[2] + z];
const CHAIR = HX(0, -11.4);
const rnd = seeded(303); const ORDER = Array.from({ length: NC }, (_, i) => i).sort(() => rnd() - 0.5);
const CELL = []; { let k = 0; for (let i = 0; i < GRID.length; i++) if (i !== REAL && k < NC) CELL.push(i), k++; }
const tAppear = (i) => CL0 + (ORDER[i] / NC) * 2.0;
const tPoof = (i) => BONK0 + (ORDER[i] / NC) * (BONK1 - BONK0);

// ---------------------------------------------------------------- tracce
const trLeo = K.track([[0, ...LEO0, 0], [BONK1 + 0.6, ...LEO0, 0], [36.2, 1.6, 13.0], [37.0, 1.6, 13.0, faceTo([1.6, 13], SIN0)], [49, 1.6, 13.0, faceTo([1.6, 13], [0.5, 14.5])],
  [53.4, 1.6, 13.0, faceTo([1.6, 13], [0.5, 14.5])], [54.2, 1.6, 13.0, Math.PI], [56.6, 1.6, 13.0, faceTo([1.6, 13], SIN0)],
  [RUN0, 1.6, 13.0, Math.PI], [66.2, 0.8, -6, null, { run: 1 }], [68.0, 0.8, -36.4, null, { run: 1 }], [68.6, 0.8, -36.4, faceTo([0.8, -36.4], [-0.7, -36.4])]]);
const trMia = K.track([[0, ...MIA0, Math.PI], [49, ...MIA0, Math.PI], [49.4, ...MIA0, faceTo(MIA0, [1.6, 13])], [56.4, ...MIA0, faceTo(MIA0, [1.6, 13])], [56.8, ...MIA0, faceTo(MIA0, SIN0)],
  [RUN0, ...MIA0, Math.PI], [66.2, -0.7, -6, null, { run: 1 }], [68.0, -0.7, -36.4, null, { run: 1 }], [68.6, -0.7, -36.4, faceTo([-0.7, -36.4], [0.8, -36.4])]]);
const trLeoH = K.track([[0, ...HX(0.6, 12), Math.PI], [77.6, ...HX(0.6, 12), Math.PI], [79.0, ...HX(0.6, 9.5)]]);
const trMiaH = K.track([[0, ...HX(-0.6, 12.4), Math.PI], [77.8, ...HX(-0.6, 12.4), Math.PI], [79.2, ...HX(-0.6, 10)]]);
const trNon = K.track([[0, ...NON0, faceTo(NON0, LEO0)], [26.6, ...NON0, faceTo(NON0, LEO0)], [28.4, -7.6, 11.6, null, { run: 1 }], [BONK1, 7.6, 11.6, null, { run: 0 }], [BONK1 + 1.2, 6.8, 12.6, faceTo([6.8, 12.6], [1.6, 13])]]);
const trSin = K.track([[0, ...SIN0, faceTo(SIN0, [0, 9])], [45.4, ...SIN0, faceTo(SIN0, [0, 9])], [48.6, 14.4, 5.4, null, { run: 0 }], [49.4, 14.4, 5.4, faceTo([14.4, 5.4], [0, 9])],
  [56.6, 14.4, 5.4, faceTo([14.4, 5.4], [0, 9])], [58.4, 11.2, 3.6], [59.0, 11.2, 3.6, faceTo([11.2, 3.6], [1.6, 13])]]);
const trTom = K.track([[0, ...CHAIR, Math.PI]]);

// ---------------------------------------------------------------- pose
const UP = [-0.55, 0, 0];
const PHONE_UP = { aR: [-2.2, 0, -0.3] };
function stage(t) {
  S.crackPhone(true); S.tower.visible = false;
  const inHall = t >= HALLT;
  // cloni
  S.clones.forEach((A, i) => {
    const [x, z] = GRID[CELL[i]], ta = tAppear(i), tp = tPoof(i);
    if (t < ta - 0.05 || t > tp + 0.25 || inHall) { A.root.visible = false; return; }
    const ph = (i * 0.37) % 1;
    pose(A, Object.assign({ t, x, z, ry: (ph - 0.5) * 0.3, expr: 'neutral', mouth: K.mouth(t, 'leo') }, K.acts([
      [0, 6.2, { expr: 'smile' }], [6.2, 7.4, { expr: 'grin', head: [0, (ph - 0.5) * 0.8, 0] }],
      [7.4, 9.0, (t) => ({ expr: 'laugh', aL: [-2.9, 0, -0.2], jump: Math.abs(Math.sin(t * 7 + i)) * 0.15 })],
      [9.0, 12.4, { expr: 'grin', head: [0, (ph - 0.5) * 1.2, 0] }], [12.4, 19.4, Object.assign({ expr: 'smile' }, PHONE_UP)],
      [19.4, 26.6, { expr: 'worry' }], [26.6, 40, (t) => ({ expr: t > tp - 0.6 ? 'shock' : 'worry', squash: t > tp - 0.1 ? 0.4 : 0 })],
    ], t)));
    if (t < ta + 0.3) K.glitchVis(A.root, t, ta, 0.3, 'in'); else if (t > tp) A.root.visible = false;
  });
  // LEO (quello vero)
  if (!inHall) K.poseChar(S.leo, 'leo', trLeo, t, { expr: 'worry' }, K.acts([
    [0, 3.8, { expr: 'shock', head: [0, 0.5, 0] }], [3.8, 7.4, (t) => ({ expr: 'worry', head: [0, Math.sin(t * 2) * 0.6, 0] })],
    [7.4, 9.0, { expr: 'angry', aL: [-2.9, 0, -0.2] }], [12.4, 19.4, Object.assign({ expr: 'worry' }, PHONE_UP)],
    [19.4, 21.2, { expr: 'laugh', aL: [-2.8, 0, -0.3], ...PHONE_UP }], [21.2, 23.6, { expr: 'laugh', aL: [-2.8, 0, -0.3] }], [23.6, 26.6, { expr: 'smile' }], [26.6, BONK1, { expr: 'shock' }],
    [BONK1, 38, { expr: 'laugh' }], [38, 45.4, { expr: 'shock', head: [-0.5, 0, 0] }], [45.4, 47.8, { expr: 'shock', aR: [-2.4, 0, -0.4], aL: [-2.4, 0, 0.4], head: [-0.5, 0, 0] }],
    [47.8, 53.2, { expr: 'worry', aR: [-1.7, 0, -0.3] }], [53.2, 56.6, { expr: 'angry', aR: [-1.6, 0, -0.1] }], [56.6, RUN0, { expr: 'smile' }],
    [68.4, 71.0, { expr: 'worry' }], [71.0, 74.8, { expr: 'angry' }],
  ], t));
  else K.poseChar(S.leo, 'leo', trLeoH, t, { expr: 'worry' }, K.acts([[78.6, 90, { expr: 'shock' }]], t));
  // MIA
  if (!inHall) K.poseChar(S.mia, 'mia', trMia, t, { expr: 'worry' }, K.acts([
    [0, 3.8, { expr: 'shock', aL: [-1.2, 0, 0.3], aR: [-1.2, 0, -0.3] }], [10.0, 12.4, (t) => ({ expr: 'worry', head: [0, Math.sin(t * 2.4) * 0.6, 0], aL: [-0.8, 0, 0.6], aR: [-0.8, 0, -0.6] })],
    [19.4, 23.0, { expr: 'laugh', aR: [-1.6, 0, 0.1] }], [26.6, 38, { expr: 'shock' }], [38, 48.6, { expr: 'shock', head: [-0.5, 0, 0] }],
    [48.6, 53.2, { expr: 'angry', aL: [-1.3, 0, -0.3] }], [56.6, 58.6, { expr: 'smile', aL: [-1.2, 0, -0.5], aR: [-1.2, 0, 0.5], head: [-0.3, 0, 0.15] }],
    [58.6, RUN0, { expr: 'laugh' }], [68.0, 71.0, { expr: 'worry', aL: [-1.0, 0, 0.3] }], [71.0, 74.8, { expr: 'worry' }],
  ], t));
  else K.poseChar(S.mia, 'mia', trMiaH, t, { expr: 'worry' }, K.acts([[78.6, 90, { expr: 'shock', aL: [-1.4, 0, 0.3] }]], t));
  // NONNO (bastonate ai cloni)
  K.poseChar(S.nonno, 'nonno', trNon, t, { expr: 'angry' }, K.acts([
    [0, 26.6, { expr: 'shock' }], [26.6, 28.4, { expr: 'angry', aR: [-2.8, 0, -0.2] }],
    [28.4, BONK1, (t) => { const s = Math.sin(t * 9); return { expr: 'angry', aR: [-2.6 + 2.0 * Math.max(0, s), 0, -0.3], head: [0, -0.5, 0] }; }],
    [BONK1, 40, (t) => ({ expr: 'shock', head: [0.1, Math.sin(t * 3) * 0.6, 0.2 * Math.sin(t * 5)] })], [40, 90, { expr: 'shock', head: [-0.4, 0, 0] }],
  ], t));
  S.nonno.root.visible = !inHall && t < RUN0 + 2;
  // SINDACO (gigante)
  const sz = t < GROW0 ? 1 : t < SHR0 ? lerp(1, 7, ease(clamp((t - GROW0) / 1.2))) : lerp(7, 1, ease(clamp((t - SHR0) / 0.8)));
  K.poseChar(S.sindaco, 'sindaco', trSin, t, { expr: 'worry', size: sz }, K.acts([
    [0, 7.4, { expr: 'shock' }], [7.4, 38, { expr: 'worry' }], [GROW0, 41.2, { expr: 'shock', aL: [-1.0, 0, 0.8], aR: [-1.0, 0, -0.8] }],
    [41.2, 43.4, { expr: 'laugh', aR: [-1.4, 0, -0.6], head: [-0.2, 0.4, 0] }], [43.4, 45.4, { expr: 'worry', head: [0.3, 0, 0] }],
    [45.4, 49.4, (t) => ({ expr: 'shock', lean: 0.25 * Math.sin(t * 2.2), aL: [-2.0, 0, 1.0], aR: [-2.0, 0, -1.0] })],
    [49.4, SHR0, { expr: 'worry', aL: [-0.4, 0, 0.3] }], [SHR0 + 0.8, HAT0, { expr: 'laugh' }], [HAT0 - 1.8, HAT0, { expr: 'shock', head: [-0.5, 0, 0], aL: [-2.8, 0, 0.3] }],
  ], t));
  S.sindaco.root.visible = !inHall && t < HAT0 + 0.75;
  S.hatParts.forEach(m => { m.visible = t < SHR0 + 0.4; });
  // cappello gigante che gli cade addosso
  const hd = t - (HAT0 - 0.4); S.bigHat.visible = !inHall && t > HAT0 - 1.4 && t < RUN0 + 6;
  if (S.bigHat.visible) { const y = Math.max(0, 24 - 0.5 * 40 * Math.max(0, t - (HAT0 - 1.4)) ** 2); S.bigHat.position.set(11.2, y + (y === 0 ? Math.abs(Math.sin(hd * 14)) * 0.25 * Math.exp(-hd * 3) : 0), 3.6); S.bigHat.rotation.set(0, 0, y > 0 ? 0.3 * Math.sin(t * 6) : (t > HAT0 + 1.6 ? 0.08 * Math.sin(t * 9) : 0)); }
  // la figura nella sala del trono, di spalle, che scrive
  S.tommi.setHood(true);
  K.poseChar(S.tommi, null, trTom, t, { expr: 'neutral', sit: 1, y: 0.95, aR: [-1.2, 0, 0.15], aL: [-1.1, 0, -0.3], head: [0.25, 0, 0] }, K.acts([
    [75, 82, (t) => ({ aR: [-1.2 + 0.08 * Math.sin(t * 22), 0, 0.15], aL: [-1.1 + 0.08 * Math.cos(t * 19), 0, -0.3] })],
    [82.0, 90, (t, u) => ({ head: [0.1, ease(clamp(u / 1.0)) * 0.6, 0], expr: 'angry' })],
  ], t));
  S.tommi.root.visible = inHall;
  S.screenL.intensity = inHall ? 30 * (0.85 + 0.15 * noise(t * 6)) : 0;
  S.beam.visible = t > 53.8 && t < HALLT; S.beam.material.opacity = 0.35 + 0.15 * Math.sin(t * 8);
  S.fxL.color.set(0x3af0ff); S.fxL.position.set(SIN0[0], 3, SIN0[1] + 3); S.fxL.intensity = t > GROW0 - 0.2 && t < GROW0 + 1.6 ? 60 * (1 - (t - GROW0 + 0.2) / 1.8) : 0;
  if (inHall) { S.fxL.color.set(0xff3aa8); S.fxL.position.set(HALL[0] + 2.5, 3.2, CHAIR[1] + 2.5); S.fxL.intensity = 18; }
  // paesani: si allontanano dalla folla di cloni, poi guardano il gigante
  S.vill.forEach((A, i) => { const a = i / 10 * Math.PI * 2, x = Math.cos(a) * 15, z = 2 + Math.sin(a) * 13;
    pose(A, Object.assign({ t, x, z, ry: faceTo([x, z], t < GROW0 ? [0, 8] : SIN0), expr: 'shock', visible: !inHall }, K.acts([[GROW0, SHR0, { head: [-0.5, 0, 0], aL: [-2.4, 0, 0.4] }], [SHR0, 90, { expr: 'laugh' }]], t))); });
}

// ---------------------------------------------------------------- atmosfera
const EK = [[0, 'sunset'], [37.0, 'sunset'], [38.6, 'glitch'], [58.8, 'glitch'], [60.0, 'sunset'], [90, 'sunset']];
const env = (t, c) => c.pos[0] > 500 ? K.ENV.hall : K.envAt(EK, t);

// ---------------------------------------------------------------- inquadrature
const handOf = (A) => { const v = new THREE.Vector3(); A.root.updateMatrixWorld(true); A.handR.getWorldPosition(v); return [v.x, v.y, v.z]; };
const mkShots = () => {
  const L = S.leo, M = S.mia, N = S.nonno, SI = S.sindaco, T = S.tommi;
  const hx = (x, y, z) => [HALL[0] + x, y, HALL[2] + z];
  return [
    // gancio: i cloni spuntano
    [0, (t, u) => K.CU(L, { ang: 0, d: K.zoom(u, 2.6, 2.0, 0.3), fov: 38 })],
    [0.9, (t, u) => ({ pos: lerp3([0, 7, 22], [0, 9, 24], ease(u / 1.1)), look: [0, 0.6, 7.6], fov: 50 })],
    [2.0, (t, u) => ({ pos: lerp3([-8.6, 0.6, 15], [-7.6, 0.8, 14], ease(u / 1.8)), look: [2, 1.8, 6], fov: 52 })],
    [3.8, (t, u) => ({ pos: lerp3([0.8, 1.9, 17.6], [0.8, 4.2, 19.5], ease(u / 2.6)), look: [0, 1.2, 7.5], fov: 48 })],
    [6.4, (t, u) => ({ pos: lerp3([3, 2.2, 15.2], [2, 2.0, 14.0], ease(u / 2.2)), look: [0, 1.8, 7], fov: 50 })],
    [8.6, (t, u) => K.CU(S.clones[42], { ang: 0.2, d: 2.0, fov: 38 })],
    [10.0, (t, u) => K.CU(M, { ang: 0.5, d: 2.2, fov: 38 })],
    // la sfida: 3 secondi
    [12.4, (t, u) => ({ pos: lerp3([3.2, 2.6, 17.6], [3.0, 2.4, 16.8], ease(u / 7)), look: [1.8, 1.4, 10.5], fov: 46 })],
    // la soluzione: lo schermo crepato
    [19.4, (t, u) => { const h = handOf(L); return { pos: [h[0] + 0.3, h[1] + 0.6, h[2] + 1.4], look: [h[0], h[1] + 0.1, h[2]], fov: K.zoom(u, 44, 30, 0.4) }; }],
    [21.2, (t, u) => K.CU(M, { ang: -0.3, d: 2.2, fov: 38 })],
    [23.8, (t, u) => K.CU(L, { ang: 0.25, d: 2.2, fov: 38 })],
    // il nonno ci pensa lui
    [26.6, (t, u) => K.CU(N, { ang: 0.3, d: K.zoom(u, 2.8, 2.2, 0.25), fov: 40 })],
    [28.2, (t, u) => ({ pos: lerp3([-9, 2.0, 17], [6, 2.0, 17], ease(u / 3.0)), look: lerp3([-6, 1.2, 10], [7, 1.2, 10], ease(u / 3.0)), fov: 48 })],
    [31.2, (t, u) => K.MS(N, { ang: 0.4, d: 3.4, fov: 42 })],
    [32.8, (t, u) => K.CU(N, { ang: 0.1, d: 2.2, fov: 38 })],
    [34.6, (t, u) => ({ pos: lerp3([0, 10, 24], [0, 12, 27], ease(u / 2.8)), look: [3, 1, 6], fov: 50 })],
    // /sindaco gigante
    [37.4, (t, u) => ({ pos: [4, 1.0, 12], look: [9, 12, -4], fov: 56 })],
    [38.3, (t, u) => ({ pos: lerp3([-3, 0.8, 21], [-5, 0.8, 24], ease(u / 3.1)), look: [11, lerp(2, 9, ease(clamp(u / 1.4))), 2], fov: 52, shake: t > 38.4 && t < 40 ? 0.15 : 0 })],
    [41.4, (t, u) => { const h = K.headOf(SI); return { pos: [h[0] - 9, h[1] - 2, h[2] + 6], look: h, fov: 40 }; }],
    [43.4, (t, u) => ({ pos: [1.6, 1.4, 16.5], look: [11, 10, 2], fov: 54 })],
    [45.6, (t, u) => K.CU(L, { ang: -0.4, d: 2.2, fov: 38 })],
    [47.4, (t, u) => ({ pos: lerp3([-6, 3, 27], [-4, 4, 28], ease(u / 1.6)), look: [15, 10, 4], fov: 52, shake: 0.06 })],
    // il segnale del Glitch
    [49.0, (t, u) => K.TWOF(L, M, { d: 3.8, fov: 40 })],
    [51.6, (t, u) => { const h = handOf(L); return { pos: [h[0] + 0.3, h[1] + 0.7, h[2] + 1.5], look: [h[0], h[1] + 0.1, h[2]], fov: 34 }; }],
    [53.2, (t, u) => K.CU(L, { ang: 0.2, d: 2.2, fov: 38 })],
    [54.6, (t, u) => ({ pos: lerp3([1.6, 2.2, 10], [1.6, 2.6, 8], ease(u / 2.2)), look: [0, 30, -50], fov: 50 })],
    [56.8, (t, u) => K.CU(M, { ang: 0.6, d: 2.2, fov: 38 })],
    [58.6, (t, u) => ({ pos: [2, 3.0, 17], look: [11, lerp(9, 2, ease(clamp(u / 1.0))), 3], fov: 54 })],
    [60.4, (t, u) => ({ pos: lerp3([4.6, 2.2, 9.6], [3.8, 3.0, 10.8], ease(u / 3.2)), look: [11, lerp(1.6, 3.0, ease(clamp((u - 1.4) / 1.0))), 3.6], fov: 44, shake: t > HAT0 && t < HAT0 + 0.4 ? 0.25 : 0 })],
    // corsa al castello
    [63.8, (t, u) => ({ pos: [0.05, 1.7, L.root.position.z - 5.6], look: [0.05, 1.2, L.root.position.z], fov: 54 })],
    [66.2, (t, u) => ({ pos: [L.root.position.x + 7, 8, L.root.position.z + 7], look: [0, 1, L.root.position.z - 5], fov: 50 })],
    [68.0, (t, u) => K.CU(M, { ang: -0.4, d: 2.2, fov: 38 })],
    [71.2, (t, u) => K.CU(L, { ang: 0.4, d: 2.2, fov: 38 })],
    [73.0, (t, u) => ({ pos: [0, 1.6, -30], look: [0, 3.5, -41], fov: 50 })],
    // la sala del trono
    [HALLT, (t, u) => ({ pos: lerp3(hx(4.2, 2.0, -7.6), hx(3.0, 1.9, -9.0), ease(u / 3.9)), look: hx(0, 1.7, -11.8), fov: 46 })],
    [78.7, (t, u) => ({ pos: hx(1.4, 1.9, 6.0), look: hx(0, 1.6, 11), fov: 42 })],
    [80.4, (t, u) => ({ pos: lerp3(hx(-2.8, 2.6, -8.4), hx(-2.4, 2.5, -9.4), ease(u / 1.6)), look: hx(0.2, 2.2, -16), fov: 46 })],
    [82.0, (t, u) => { const h = K.headOf(T); return { pos: [h[0] - 1.2, h[1] + 0.0, h[2] - 1.6], look: h, fov: K.zoom(u, 42, 32, 1.0) }; }],
    [83.3, () => ({ pos: [0, 2, 12], look: [0, 2, 0], fov: 40 })],
  ];
};

// ---------------------------------------------------------------- sovrimpressioni
const CHAT = [
  { t: 0.1, name: 'GLITCH', text: '/clona Leo 50', hold: 3.4 },
  { t: 4.0, name: 'GLITCH', text: 'TROVATE QUELLO VERO :)', hold: 3.2 },
  { t: 37.2, name: 'GLITCH', text: '/sindaco gigante', hold: 2.6 },
  { t: 56.8, name: 'MIA', text: '/sindaco normale per favore', hold: 3.4 },
  { t: 58.6, name: 'SISTEMA', text: 'OK :)', hold: 1.6, ok: true },
];
const SKIP = new Set([0, 10]);
function overlays(ctx, t) {
  if (t >= 83.3) return;
  K.badge(ctx, t, 3, 3.4);
  K.chat(ctx, t, CHAT);
  K.bigCmd(ctx, t, 0.3, 2.6, '/CLONA LEO X50', { fs: 100 });
  K.bigCmd(ctx, t, 38.0, 39.8, '/SINDACO GIGANTE', { fs: 96 });
  // la sfida allo spettatore
  if (t > 12.6 && t < 19.3) {
    const a = clamp((t - 12.6) / 0.2) * clamp((19.3 - t) / 0.2);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 360); ctx.rotate(-0.03);
    ctx.fillStyle = '#ffd60a'; K.rr(ctx, -470, -80, 940, 160, 40); ctx.fill(); outlined(ctx, 'TROVA IL VERO LEO!', 0, 30, '92px Luckiest', '#1a1a1a', 0); ctx.restore();
    if (t > 14.0 && t < 17.0) { const k = Math.floor(t - 14.0), f = (t - 14.0) % 1, s = 1.6 - 0.6 * ease(clamp(f / 0.25));
      ctx.save(); ctx.globalAlpha = clamp((1 - f) / 0.25); ctx.translate(W / 2, 760); ctx.scale(s, s); outlined(ctx, String(3 - k), 0, 90, '300px Luckiest', k === 2 ? '#ff3a5a' : '#ffffff', 36); ctx.restore(); }
    if (t > 17.0) { ctx.save(); ctx.globalAlpha = clamp((t - 17) / 0.2); outlined(ctx, 'TEMPO SCADUTO!', W / 2, 780, '110px Luckiest', '#ff3a5a', 24); ctx.restore(); }
  }
  // segnale del Glitch sul telefono crepato
  if (t > 51.8 && t < 56.6) { const a = clamp((t - 51.8) / 0.2) * clamp((56.6 - t) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 1150);
    ctx.fillStyle = 'rgba(8,10,18,0.84)'; K.rr(ctx, -380, -120, 760, 240, 40); ctx.fill(); ctx.strokeStyle = '#3af0ff'; ctx.lineWidth = 6; K.rr(ctx, -380, -120, 760, 240, 40); ctx.stroke();
    outlined(ctx, 'SEGNALE GLITCH', 0, -30, '64px Luckiest', '#3af0ff', 12); const p = (t * 2) % 1; outlined(ctx, t < 53.4 ? 'RICERCA' + '.'.repeat(1 + Math.floor(t * 3) % 3) : '↑ CASTELLO', 0, 70, '80px Luckiest', t < 53.4 ? '#ffffff' : '#ffd60a', 14);
    if (t < 53.4) { ctx.strokeStyle = '#3af0ff'; ctx.lineWidth = 5; ctx.globalAlpha = a * (1 - p); ctx.beginPath(); ctx.arc(-290, 20, 20 + p * 60, 0, 6.283); ctx.stroke(); }
    ctx.restore(); }
}
function end(ctx, t) { K.endAB(ctx, t, 83.3, { q: ['CHI È', 'IL GLITCH?'], A: 'UN AMICO DI LEO', B: 'UN NEMICO SEGRETO', tNext: 87.5, next: 'PARTE 4 →' }); }
const postFX = (t) => ({
  vig: t > 66 && t < 83 ? 0.38 : 0.22,
  flash: t > GROW0 && t < GROW0 + 0.3 ? 0.5 * (1 - (t - GROW0) / 0.3) : t > SHR0 && t < SHR0 + 0.3 ? 0.4 * (1 - (t - SHR0) / 0.3) : 0,
  flashCol: '#bff8ff',
  glitch: t < 0.45 ? 1 - t / 0.45 : (t > 0.3 && t < 0.7) || (t > 38.0 && t < 38.5) || (t > 17.0 && t < 17.3) ? 0.6 : t > 82.6 && t < 83.3 ? 0.4 + (t - 82.6) : 0,
  black: t > 83.0 ? (t - 83.0) / 0.3 : 0,
});

// ---------------------------------------------------------------- bursts e suoni
function fx() {
  for (let i = 0; i < NC; i++) { const [x, z] = GRID[CELL[i]]; K.pix(tAppear(i) - 0.2, 0.3, [x, 1.1, z, 0.8, 2.2, 0.6], { n: 22, size: 0.14, spd: 2, life: 0.4, mode: 'in' }); K.pix(tPoof(i), 0.2, [x, 1.1, z, 0.8, 2.2, 0.6], { n: 26, size: 0.16, spd: 3, life: 0.7 }); }
  K.pix(GROW0, 1.2, [SIN0[0], 4, SIN0[1], 3, 8, 3], { n: 300, size: 0.3, spd: 4, life: 1.0, mode: 'up' });
  K.burst(GROW0 + 1.2, [SIN0[0], 0.3, SIN0[1]], { n: 60, col: ['#8a7a6a', '#a89a88', '#6a5a4a'], spd: 7, up: 1.2, grav: 5, life: 1.2, size: 0.4, ring: true, ringR: 9, glow: 0 });
  K.pix(SHR0, 0.8, [11.2, 6, 3.6, 3, 10, 3], { n: 300, size: 0.3, spd: 3, life: 0.8 });
  K.burst(HAT0, [11.2, 0.3, 3.6], { n: 50, col: ['#8a7a6a', '#a89a88'], spd: 6, up: 0.6, grav: 4, life: 1.0, size: 0.3, ring: true, ringR: 6, glow: 0 });
}
function cues() {
  const { C, Mu } = K;
  C(0, 'type', 0.5, 0, 0.4); C(0.3, 'cmd', 1.0); C(0.4, 'clones', 0.5, 0, 2.2); C(0.9, 'whoosh', 0.4); C(2.0, 'swish', 0.35); C(3.8, 'whoosh', 0.35); C(4.0, 'type', 0.5, 0, 0.8);
  C(0, 'amb_village', 0.35, 0, 37); C(7.5, 'cheer_small', 0.4, 0, 1.2); C(8.6, 'swish', 0.3); C(10.0, 'swish', 0.3); C(12.4, 'sting', 0.5);
  C(14.0, 'beep', 0.35); C(15.0, 'beep', 0.35); C(16.0, 'beep', 0.35); C(17.0, 'error', 0.8); C(19.4, 'zoom_hit', 0.6); C(19.6, 'phone_crack', 0.5); C(21.2, 'ding_big', 0.5);
  C(26.6, 'zoom', 0.35); C(28.2, 'steps_run', 0.4, 0, 1.0);
  for (let i = 0; i < NC; i += 3) { C(tPoof(ORDER.indexOf(i)), 'bonk', 0.28, ((i % 5) - 2) * 0.2); C(tPoof(ORDER.indexOf(i)) + 0.02, 'clone', 0.28, ((i % 5) - 2) * 0.2); }
  C(34.6, 'tweet', 0.4); C(37.2, 'type', 0.55, 0, 0.6); C(38.0, 'cmd', 1.0); C(GROW0, 'grow', 0.5); C(GROW0 + 0.4, 'rumble', 0.35, 0.4, 2.0); C(GROW0 + 1.2, 'giant_step', 0.8, 0.4);
  C(41.4, 'swish', 0.3); C(45.6, 'zoom', 0.4); C(46.6, 'giant_step', 0.7, 0.5); C(47.8, 'giant_step', 0.8, 0.6); C(48.6, 'crowd_panic', 0.35, 0, 1.6);
  C(51.6, 'beep', 0.5); C(52.2, 'beep', 0.4); C(52.8, 'beep', 0.4); C(53.4, 'ding_big', 0.6); C(54.6, 'whoosh', 0.4); C(54.8, 'teleport', 0.5);
  C(56.8, 'type', 0.5, 0, 0.8); C(58.6, 'ding_big', 0.5); C(SHR0, 'shrink', 0.9); C(HAT0 - 1.4, 'whoosh', 0.5); C(HAT0, 'thud_big', 0.6); C(HAT0 + 0.1, 'bonk', 0.6); C(HAT0 + 1.6, 'boing', 0.4);
  C(RUN0, 'steps_run', 0.5, 0, 4.4); C(66.2, 'whoosh', 0.4); C(66.4, 'amb_night', 0.5, 0, 8.4); C(73.0, 'thunder_far', 0.4);
  C(HALLT, 'hum', 0.32, 0, 8.6); C(HALLT, 'type', 0.28, 0, 7.0); C(HALLT + 0.2, 'sting', 0.4); C(78.7, 'heartbeat', 0.5, 0, 4.5); C(82.0, 'zoom_hit', 0.6); C(82.4, 'glitch', 0.6);
  C(83.3, 'hit', 0.9); C(83.6, 'pop', 0.6); C(84.0, 'pop', 0.5, -0.3); C(84.3, 'pop', 0.5, 0.3); C(87.5, 'ding_big', 0.8);
  Mu(0, 'hack'); Mu(7.4, 'fun'); Mu(12.4, 'tension'); Mu(17.0, 'silence'); Mu(19.4, 'triumph'); Mu(23.6, 'fun'); Mu(37.2, 'silence'); Mu(38.0, 'epic_dark'); Mu(41.4, 'adventure');
  Mu(49.0, 'tension_soft'); Mu(53.4, 'adventure'); Mu(58.6, 'fun'); Mu(RUN0, 'hack'); Mu(68.0, 'tension_soft'); Mu(HALLT, 'tension'); Mu(82.0, 'silence'); Mu(83.3, 'tag');
}

export async function init() {
  await K.start(3, { clones: NC }); S = K.S;
  S.clones.forEach(A => A.root.traverse(m => { m.castShadow = false; }));
  // il cappello del sindaco (pezzi da nascondere) e il cappello gigante che gli cade addosso
  S.hatParts = []; S.sindaco.root.traverse(m => { if (m.isMesh && m.material && m.material.color && ['1d2547', 'f2c230'].includes(m.material.color.getHexString())) S.hatParts.push(m); });
  const hm = new THREE.MeshStandardMaterial({ color: 0x1d2547, roughness: 0.35 }), bm = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.3 });
  S.bigHat = new THREE.Group(); const br = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.18, 36), hm); br.position.y = 0.09; S.bigHat.add(br);
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.62, 3.2, 36), hm); cr.position.y = 1.7; S.bigHat.add(cr); const bd = new THREE.Mesh(new THREE.CylinderGeometry(1.64, 1.64, 0.45, 36), bm); bd.position.y = 0.45; S.bigHat.add(bd);
  S.bigHat.traverse(m => { m.castShadow = true; }); S.bigHat.visible = false; S.scene.add(S.bigHat);
  S.beam = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 160, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0x3af0ff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  S.beam.position.set(0, 80, -52); S.beam.visible = false; S.scene.add(S.beam);
  ['CLONA', 'VERO', 'UGUALI', 'TRE', 'SECONDI', 'TELEFONO', 'ROTTO', 'NIPOTI', 'GIGANTE', 'CASE', 'SEGNALE', 'CASTELLO', 'NORMALE', 'CAPPELLO', 'TRAPPOLA', 'GLITCH', 'SPALLE', 'SCRIVENDO', 'LEO', 'MIA'].forEach(w => K.KEY.add(w));
  fx();
  K.setEpisode({ stage, shots: mkShots(), env, overlays, end, post: postFX, cues, endT: 83.3, skipSub: (i) => SKIP.has(i) });
}
export function draw(ctx, t) { K.draw(ctx, t); }
