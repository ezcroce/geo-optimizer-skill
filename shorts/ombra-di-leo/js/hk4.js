// IL PAESE HACKERATO — EP. 4 «IL VOLTO DEL GLITCH» (stile Roblox, 9:16, 30 fps, 90 s)
// La figura li vede e scrive /velocità 100: inseguimento attorno alla fontana. /imposta notte: buio, ma gli occhi della
// maschera brillano. Mia: «/glitch fermo, per favore» → si blocca a mezz'aria e rotola davanti a loro. Leo gli toglie il
// cappuccio: è TOMMI. «Nessuno mi ascoltava…». Il nonno lo sgrida, Tommi prova a spegnere tutto — ma la console scrive da
// sola: /cancella paese. Le case si sgretolano in pixel e dietro il paese si alza il vero Glitch, un gigante di pixel. PARTE 5
import * as K from './hk_core.js';
const { THREE, pose, faceTo, clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, W, H, HALL } = K;
export { W, H }; export const meta = K.meta;
let S;

// ---------------------------------------------------------------- posizioni
const HX = (x, z) => [HALL[0] + x, HALL[2] + z];
const CHAIR = HX(0, -11.4);
const LEO0 = [-0.8, 11.2], MIA0 = [0.6, 11.4], LAND = [-0.1, 9.2], NON0 = [-9, 13], SIN0 = [8, 14];
const RUN0 = 3.6, NIGHT = 11.9, FREEZE = 24.4, FALL1 = 26.6, HOOD = 31.8, TAB = 53.8, ERR = 57.0, DEL0 = 67.4, MON0 = 76.4;
const R = 7, OM = 12 * Math.PI / (FREEZE - RUN0);
const figXZ = (t) => { const a = OM * (t - RUN0); return [Math.sin(a) * R, Math.cos(a) * R, Math.atan2(Math.cos(a), -Math.sin(a))]; };
const DEL = [3, 9, 1, 4, 12, 5, 7, 10, 2, 13, 0, 6, 11, 8, 14, 15, 16];   // ordine di cancellazione delle case

// ---------------------------------------------------------------- tracce
const trLeoH = K.track([[0, ...HX(0.6, 9.5), Math.PI]]), trMiaH = K.track([[0, ...HX(-0.6, 10), Math.PI]]);
const trLeo = K.track([[0, ...LEO0, Math.PI], [FALL1, ...LEO0, Math.PI], [28.8, -1.25, 10.5], [29.2, -1.25, 10.5, Math.PI - 0.35]]);
const trMia = K.track([[0, ...MIA0, Math.PI], [FALL1, ...MIA0, Math.PI], [29.0, 1.15, 10.6], [29.4, 1.15, 10.6, faceTo([1.15, 10.6], LAND)]]);
const trNon = K.track([[0, ...NON0, faceTo(NON0, LAND)], [48.2, ...NON0, faceTo(NON0, LAND)], [50.4, -2.4, 10.4], [50.8, -2.4, 10.4, faceTo([-2.4, 10.4], LAND)]]);
const trSin = K.track([[0, ...SIN0, faceTo(SIN0, LAND)], [69.6, ...SIN0, faceTo(SIN0, LAND)], [71.6, 2.6, 11.4, null, { run: 1 }], [72.0, 2.6, 11.4, Math.PI]]);
const trTomS = K.track([[0, ...LAND, 0], [34.4, ...LAND, 0], [35.4, ...LAND, 0]]);

// ---------------------------------------------------------------- pose
const UP = [-0.55, 0, 0];
const lookAt = (from, to) => faceTo(from, to);
function stage(t) {
  S.crackPhone(true); S.tower.visible = false;
  const inHall = t < RUN0;
  // case cancellate
  S.houses.forEach((g, i) => { const k = DEL.indexOf(i), t0 = DEL0 + 1.0 + k * 0.55; if (k < 0) { g.visible = true; return; } K.glitchVis(g, t, t0, 0.9, 'out', null); });
  // TOMMI / la figura
  const fig = S.tommi; fig.setHood(t < HOOD);
  if (inHall) {
    K.poseChar(fig, null, K.track([[0, ...CHAIR, Math.PI]]), t, { sit: 1, y: 0.95, aR: [-1.2, 0, 0.15], aL: [-1.1, 0, -0.3], expr: 'angry' }, K.acts([
      [0, 1.0, (t, u) => ({ ry: Math.PI + ease(clamp(u / 0.6)) * Math.PI, head: [0, 0, 0] })], [1.0, 3.0, { ry: 0, head: [0, 0, 0] }],
      [3.0, RUN0, (t, u) => ({ ry: 0, sit: 1 - clamp(u / 0.3), y: 0.95, lean: 0.4 })]], t));
    S.chair.rotation.y = fig.root.rotation.y - Math.PI; if (t > 3.3) fig.root.visible = false;
  } else if (t < FREEZE) {
    const [x, z, ry] = figXZ(t);
    pose(fig, { t, x, z, ry, run: 1, walk: (t - RUN0) * OM * R * 0.9, lean: 0.35, aR: [-1.0 + 0.6 * Math.sin(t * 30), 0, 0.15], aL: [0.6 * Math.sin(t * 30 + 3), 0, -0.3], expr: 'angry', mouth: 0 });
  } else if (t < FALL1) {
    const [x0, z0, ry0] = figXZ(FREEZE), u = clamp((t - 25.6) / (FALL1 - 25.6)), jit = t < 25.6 ? (noise(t * 40, 3) - 0.5) * 0.12 : 0;
    pose(fig, { t, x: lerp(x0, LAND[0], u) + jit, z: lerp(z0, LAND[1], u), y: t < 25.6 ? 0.6 : 0.6 + Math.sin(u * Math.PI) * 1.2 - u * 0.4, ry: lerp(ry0, 0, u), walk: 1.1, run: 1, lean: 0.35, pitch: u * 1.45,
      aR: [-1.6, 0, 0.3], aL: [0.6, 0, -0.3], expr: 'shock', mouth: 0 });
  } else {
    K.poseChar(fig, 'tommi', trTomS, t, { expr: 'sad', aR: [-1.1, 0, 0.15], aL: [-1.0, 0, -0.35] }, K.acts([
      [FALL1, 29.0, (t) => ({ pitch: 1.42, y: 0.22 + (t < FALL1 + 0.3 ? 0.15 * Math.exp(-(t - FALL1) * 10) : 0), aR: [-2.8, 0, 0.3], aL: [-2.8, 0, -0.3], expr: 'shock' })],
      [29.0, 34.4, (t, u) => ({ pitch: 1.42 * (1 - ease(clamp(u / 0.5))), kneel: 0.8, head: [0.2, 0, 0], expr: t < HOOD ? 'angry' : 'shock' })],
      [34.4, 35.6, (t, u) => ({ kneel: 0.8 * (1 - ease(u / 1.2)), expr: 'sad' })],
      [36.4, 39.8, (t) => ({ expr: t < 38 ? 'sad' : 'angry', aL: [-1.4, 0, -0.5], head: [0.15, 0, 0] })], [39.8, 44, { expr: 'sad', head: [0.35, 0, 0] }],
      [44, 48.4, (t) => ({ expr: 'sad', aR: [-1.5, 0, 0.1], head: [0, 0.3 * Math.sin(t * 1.4), 0] })], [48.4, 53.4, { expr: 'sad', head: [0.4, 0, 0] }],
      [53.4, ERR, (t) => ({ expr: 'sad', aR: [-1.5, 0, 0.1], aL: [-1.4 + 0.1 * Math.sin(t * 20), 0, -0.4], head: [0.45, 0, 0] })],
      [ERR, 63.2, (t) => ({ expr: 'shock', aR: [-1.6, 0, 0.1], aL: [-1.5 + 0.12 * Math.sin(t * 26), 0, -0.4], head: [0.4, 0, 0] })],
      [63.2, 67.0, (t) => ({ expr: 'shock', aR: [-1.6, 0, 0.1], aL: [-1.5, 0, -0.4], jump: Math.abs(Math.sin(t * 5)) * 0.15 })],
      [67.0, MON0, { expr: 'shock', head: [-0.2, 0, 0] }], [MON0, 90, { expr: 'shock', head: [-0.5, 0, 0], aR: [-1.0, 0, 0.3] }],
    ], t));
  }
  if (fig.tablet) fig.tablet.rotation.x = t > 53.4 && t < 59.0 ? Math.PI : 0;
  if (fig.tabletScreen) { const red = t > ERR; fig.tabletScreen.emissive.set(red ? (Math.floor(t * 4) % 2 ? 0xff2a2a : 0xff6a3a) : 0x7dffb0); fig.tabletScreen.emissiveIntensity = red ? 2.2 : 1.5; }
  if (fig.maskM) fig.maskM.emissiveIntensity = t > NIGHT ? 4.0 : 2.2;
  // LEO e MIA
  const F = fig.root.position, fp = [F.x, F.z];
  if (inHall) {
    K.poseChar(S.leo, 'leo', trLeoH, t, { expr: 'shock' }); K.poseChar(S.mia, 'mia', trMiaH, t, { expr: 'shock' });
  } else {
    K.poseChar(S.leo, 'leo', trLeo, t, { expr: 'worry' }, K.acts([
      [RUN0, FREEZE, (t) => ({ expr: t < 8 ? 'angry' : t < NIGHT ? 'worry' : t < 19 ? 'shock' : 'angry', ry: lookAt(LEO0, fp), aR: t > 4.8 && t < 6.4 ? [-2.4, 0, -0.3] : undefined })],
      [FREEZE, 29.4, { expr: 'shock' }], [29.4, HOOD, (t, u) => ({ expr: 'angry', aR: [-1.4 - u, 0, -0.1], lean: 0.25 })], [HOOD, 32.4, { expr: 'shock', aR: [-2.4, 0, -0.1] }],
      [32.4, 36, { expr: 'shock' }], [36, 41, { expr: 'worry' }], [41, 43.6, { expr: 'sad', head: [0.1, 0, 0] }], [43.6, 50, { expr: 'worry' }],
      [ERR, 67, { expr: 'worry' }], [67, 76, (t) => ({ expr: 'shock', head: [-0.2, Math.sin(t * 1.5) * 0.6, 0] })], [MON0, 90, { expr: 'shock', head: [-0.55, 0, 0], ry: Math.PI }],
    ], t));
    K.poseChar(S.mia, 'mia', trMia, t, { expr: 'worry' }, K.acts([
      [RUN0, FREEZE, (t) => ({ expr: t < NIGHT ? 'shock' : t < 22 ? 'worry' : 'angry', ry: lookAt(MIA0, fp), aR: t > 15.6 && t < 18.2 ? [-2.3, 0, 0.2] : t > 22 && t < 24.4 ? [-2.9, 0, 0.1] : undefined })],
      [FREEZE, 29.4, { expr: 'shock' }], [32.4, 34, { expr: 'shock', aL: [-1.4, 0, 0.4], aR: [-1.4, 0, -0.4] }], [34, 50, { expr: 'sad' }],
      [ERR, 67, { expr: 'worry' }], [67, MON0, { expr: 'shock' }], [MON0, 90, { expr: 'shock', head: [-0.55, 0, 0], ry: Math.PI, aL: [-1.2, 0, 0.3] }],
    ], t));
  }
  // NONNO e SINDACO
  K.poseChar(S.nonno, 'nonno', trNon, t, { expr: 'angry' }, K.acts([[50.2, 52.9, { expr: 'angry', aR: [-2.6, 0, -0.2] }], [67, 90, { expr: 'shock', head: [-0.3, 0, 0] }], [MON0, 90, { expr: 'shock', head: [-0.55, 0, 0], ry: Math.PI }]], t));
  S.nonno.root.visible = !inHall && t > 47;
  K.poseChar(S.sindaco, 'sindaco', trSin, t, { expr: 'shock' }, K.acts([[73.6, 75.4, { expr: 'shock', aL: [-2.8, 0, 0.3], aR: [-2.8, 0, -0.3] }], [MON0, 90, { expr: 'shock', head: [-0.55, 0, 0], ry: Math.PI }]], t));
  S.sindaco.root.visible = !inHall && t > 69;
  // paesani: nel buio, poi in fuga quando le case spariscono
  S.vill.forEach((A, i) => { const a = i / 10 * Math.PI * 2, x = Math.cos(a) * 14, z = 2 + Math.sin(a) * 12; const run = t > 69 ? (t - 69) * 3 : 0; const dx = -Math.cos(a), dz = -Math.sin(a);
    pose(A, Object.assign({ t, x: x + dx * Math.min(run, 6), z: z + dz * Math.min(run, 6), ry: t > 69 && run < 6 ? Math.atan2(dx, dz) : faceTo([x, z], [0, 9]), run: t > 69 && run < 6 ? 1 : 0, walk: run * 2.2, expr: t > 67 ? 'shock' : 'worry', visible: !inHall && t > 40 },
      t > MON0 ? { head: [-0.5, 0, 0], ry: Math.PI } : {})); });
  // il vero Glitch: gigante di pixel che si alza dietro il paese
  const M = S.monster, mu = clamp((t - MON0) / 3.2);
  M.root.visible = t > MON0 - 0.2;
  if (M.root.visible) pose(M, { t, x: 0, z: -34, y: -26 * (1 - ease(mu)), ry: 0, expr: t > 81.0 ? 'angry' : 'neutral', glow: t > 81.0 ? 1 : 0, aL: [-0.4 - 0.6 * mu, 0, 0.5], aR: [-0.4 - 0.6 * mu, 0, -0.5], mouth: t > 81.0 && t < 83 ? 0.8 : 0, head: [0.25, 0, 0] });
  // luci
  S.fxL.color.set(0x3af0ff); S.fxL.position.set(0, 12, -30); S.fxL.intensity = t > MON0 ? 80 * mu : 0;
  S.fxL2.color.set(0xff3aa8); S.fxL2.position.set(fp[0], 1.8, fp[1]); S.fxL2.intensity = t > NIGHT && t < FALL1 ? 6 : 0;
  S.screenL.intensity = inHall ? 30 : 0;
}

// ---------------------------------------------------------------- atmosfera
const EK = [[0, 'sunset'], [NIGHT - 0.1, 'sunset'], [NIGHT + 0.1, 'night'], [DEL0, 'night'], [DEL0 + 2, 'glitch'], [90, 'glitch']];
const env = (t, c) => c.pos[0] > 500 ? K.ENV.hall : K.envAt(EK, t);

// ---------------------------------------------------------------- inquadrature
const handOf = (A) => { const v = new THREE.Vector3(); A.root.updateMatrixWorld(true); A.handR.getWorldPosition(v); return [v.x, v.y, v.z]; };
const mkShots = () => {
  const L = S.leo, M = S.mia, N = S.nonno, SI = S.sindaco, T = S.tommi, MO = S.monster;
  const hx = (x, y, z) => [HALL[0] + x, y, HALL[2] + z];
  const figCam = (t, d, h, side) => { const F = T.root.position; return { pos: [F.x + side * d * 0.6, h, F.z + d], look: [F.x, 1.2, F.z], fov: 50 }; };
  return [
    // la figura si gira: li ha visti
    [0, (t, u) => { const h = K.headOf(T); return { pos: [h[0] - 0.9, h[1] + 0.05, h[2] + 2.0], look: h, fov: K.zoom(u, 42, 34, 0.5) }; }],
    [1.2, (t, u) => ({ pos: hx(0.4, 1.8, 6.0), look: hx(0, 1.5, 10.5), fov: 42 })],
    [2.6, (t, u) => ({ pos: hx(-3.2, 2.0, -6.0), look: hx(0, 1.6, -11.2), fov: 44 })],
    // inseguimento
    [RUN0, (t, u) => ({ pos: [-5, 0.6, 10], look: [0, 1.0, 5], fov: 56 })],
    [4.8, (t, u) => K.CU(L, { ang: 0.3, d: 2.2, fov: K.zoom(u, 42, 36, 0.2) })],
    [6.4, (t, u) => { const F = T.root.position; return { pos: [F.x * 1.6, 2.4, F.z * 1.6], look: [F.x, 1.0, F.z], fov: 54 }; }],
    [8.2, (t, u) => K.CU(M, { ang: -0.3, d: 2.2, fov: 38 })],
    [10.7, (t, u) => ({ pos: [0.1, 22, 2], look: [0, 0, 0], fov: 50, roll: u * 0.4 })],
    // imposta notte
    [11.6, (t, u) => ({ pos: [0, 1.6, 17], look: [0, 8, -6], fov: 56, shake: t > NIGHT && t < NIGHT + 0.4 ? 0.2 : 0 })],
    [13.4, (t, u) => K.CU(L, { ang: -0.2, d: 2.2, fov: 38 })],
    [15.4, (t, u) => K.CU(M, { ang: 0.4, d: 2.2, fov: 38 })],
    [17.0, (t, u) => K.CU(T, { ang: 0.15, d: 2.4, fov: 40 })],
    [19.4, (t, u) => K.CU(L, { ang: 0.35, d: 2.2, fov: 38 })],
    [22.0, (t, u) => K.CU(M, { ang: -0.4, d: K.zoom(u, 2.6, 2.1, 0.3), fov: 38 })],
    // fermo! e cade
    [FREEZE, (t, u) => { const F = T.root.position; return { pos: [F.x + 2.6, 1.6, F.z + 3.2], look: [F.x, 1.4, F.z], fov: 42 }; }],
    [26.0, (t, u) => ({ pos: [3.6, 1.7, 12.8], look: [-1.4, 1.1, 8.6], fov: 54, shake: t > FALL1 && t < FALL1 + 0.3 ? 0.25 : 0 })],
    [27.4, (t, u) => ({ pos: [-0.3, 0.35, 6.4], look: [-0.2, 0.9, 10.4], fov: 48 })],
    // il cappuccio
    [29.4, (t, u) => { const h = K.headOf(L); return { pos: [LAND[0] + 0.9, 0.9, LAND[1] - 1.8], look: [h[0], h[1] - 0.3, h[2]], fov: 46 }; }],
    [31.4, (t, u) => K.CU(T, { ang: 0.08, d: K.zoom(u, 1.9, 1.5, 0.5), fov: 40, dy: -0.05 })],
    [33.8, (t, u) => K.CU(L, { ang: -0.3, d: 2.1, fov: 38 })],
    [36.2, (t, u) => K.CU(T, { ang: 0.1, d: 1.6, fov: 40 })],
    [40.8, (t, u) => K.CU(L, { ang: 0.3, d: 2.2, fov: 38 })],
    [43.8, (t, u) => K.MS(T, { ang: 0.05, d: 1.7, fov: 50 })],
    [46.2, (t, u) => ({ pos: [-0.2, 2.0, 3.6], look: [-0.1, 1.2, 10.4], fov: 46 })],
    [48.4, (t, u) => K.MS(N, { ang: 0.4, d: 3.6, fov: 44 })],
    [50.2, (t, u) => K.CU(N, { ang: 0.2, d: 2.2, fov: 38 })],
    [53.4, (t, u) => { const h = handOf(T); return { pos: [0.2, 1.75, 10.7], look: [h[0], h[1] + 0.25, h[2]], fov: 46 }; }],
    [55.2, (t, u) => K.CU(T, { ang: -0.1, d: 1.6, fov: 40 })],
    [ERR, (t, u) => { const h = handOf(T); return { pos: [-0.45, 1.7, 10.55], look: [h[0], h[1] + 0.3, h[2]], fov: K.zoom(u, 50, 40, 0.3) }; }],
    [59.0, (t, u) => ({ pos: lerp3([1, 1.2, 13], [1, 1.0, 14], ease(u / 4.2)), look: [0, 18, -10], fov: 56 })],
    [63.2, (t, u) => K.CU(T, { ang: 0.1, d: K.zoom(u, 1.8, 1.5, 0.3), fov: 40 })],
    // cancella paese
    [66.6, (t, u) => ({ pos: [0, 1.0, 15], look: [0, 16, -8], fov: 58, shake: t > 67 && t < 67.5 ? 0.2 : 0 })],
    [68.6, (t, u) => ({ pos: lerp3([-30, 22, 36], [-26, 18, 32], ease(u / 2.4)), look: [0, 2, 0], fov: 52 })],
    [71.0, (t, u) => ({ pos: [4, 1.6, 17], look: [0, 1.6, 8], fov: 50 })],
    [73.6, (t, u) => K.CU(SI, { ang: 0.1, d: 2.6, fov: K.zoom(u, 42, 36, 0.2) })],
    [75.4, (t, u) => ({ pos: lerp3([18, 22, 30], [16, 20, 27], ease(u / 1.2)), look: [0, 2, 0], fov: 52 })],
    // il vero Glitch
    [MON0 + 0.2, (t, u) => ({ pos: [2, 1.4, 18], look: [0, 10 + 8 * ease(clamp(u / 1.6)), -34], fov: 58, shake: 0.12 })],
    [78.2, (t, u) => K.CU(L, { ang: 0.3, d: 2.2, fov: K.zoom(u, 42, 34, 0.2) })],
    [79.6, (t, u) => ({ pos: lerp3([1, 0.5, 9], [1, 0.5, 7], ease(u / 1.6)), look: [0, 20, -34], fov: 60 })],
    [81.2, (t, u) => { const h = K.headOf(MO); return { pos: [h[0] + 2, h[1] - 2, h[2] + 15], look: h, fov: K.zoom(u, 50, 34, 1.4), shake: t > 81.4 && t < 83 ? 0.1 : 0 }; }],
    [83.3, () => ({ pos: [0, 2, 12], look: [0, 2, 0], fov: 40 })],
  ];
};

// ---------------------------------------------------------------- sovrimpressioni
const CHAT = [
  { t: 2.4, name: 'GLITCH', text: '/velocità 100', hold: 2.4 },
  { t: 11.2, name: 'GLITCH', text: '/imposta notte', hold: 2.6 },
  { t: 22.0, name: 'MIA', text: '/glitch fermo per favore', hold: 3.4 },
  { t: 24.3, name: 'SISTEMA', text: 'OK :)', hold: 1.6, ok: true },
  { t: 53.8, name: 'TOMMI', text: '/spegni tutto', hold: 3.2 },
  { t: ERR, name: 'SISTEMA', text: 'COMANDO RIFIUTATO', hold: 2.4, err: true },
  { t: 59.4, name: '???', text: 'io non mi spengo :)', hold: 4.0 },
  { t: 63.6, name: '???', text: '/cancella paese', hold: 5.0 },
  { t: 71.0, name: '???', text: 'CIAO PAESE :)', hold: 5.6 },
];
const SKIP = new Set([1, 4, 20]);
function overlays(ctx, t) {
  if (t >= 83.3) return;
  K.badge(ctx, t, 4, 2.6);
  K.chat(ctx, t, CHAT);
  K.bigCmd(ctx, t, 2.7, 3.8, '/VELOCITÀ 100', { fs: 104 });
  K.bigCmd(ctx, t, 11.7, 13.0, '/IMPOSTA NOTTE', { fs: 100 });
  K.bigCmd(ctx, t, 22.3, 24.2, '/GLITCH FERMO', { fs: 100, col: '#c79bff' });
  K.bigCmd(ctx, t, 67.0, 68.8, '/CANCELLA PAESE', { fs: 100, col: '#ff3a5a' });
  // linee di velocità
  if ((t > RUN0 && t < 4.8) || (t > 6.4 && t < 8.2) || (t > 10.7 && t < 11.6)) { ctx.save(); const r = seeded(Math.floor(t * 30)); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; for (let i = 0; i < 14; i++) { const a = r() * 6.283, r0 = 380 + r() * 200; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0 * 1.6); ctx.lineTo(W / 2 + Math.cos(a) * (r0 + 260), H / 2 + Math.sin(a) * (r0 + 260) * 1.6); ctx.stroke(); } ctx.restore(); }
  // nome rivelato
  if (t > 32.4 && t < 34.6) { const k = ease(clamp((t - 32.4) / 0.2)), a = clamp((34.6 - t) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 560); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); outlined(ctx, 'IL GLITCH È...', 0, -60, '74px Luckiest', '#ffffff', 16); outlined(ctx, 'TOMMI?!', 0, 90, '170px Luckiest', '#7dffb0', 28); ctx.restore(); }
}
function end(ctx, t) { K.endAB(ctx, t, 83.3, { q: ['COME SI FERMA', 'IL VERO GLITCH?'], A: 'CON LA PASSWORD', B: "CON L'AIUTO DI TUTTI", tNext: 87.5, next: 'FINALE →', nextFs: 170 }); }
const postFX = (t) => ({
  vig: t > NIGHT && t < FALL1 ? 0.5 : t > 66 && t < 83 ? 0.4 : 0.24,
  flash: t > NIGHT && t < NIGHT + 0.25 ? 0.6 * (1 - (t - NIGHT) / 0.25) : t > HOOD && t < HOOD + 0.3 ? 0.5 * (1 - (t - HOOD) / 0.3) : t > 81.0 && t < 81.4 ? 0.4 : 0,
  flashCol: t > 80 ? '#3af0ff' : '#ffffff',
  glitch: t < 0.4 ? 1 - t / 0.4 : (t > 3.3 && t < 3.7) || (t > 11.7 && t < 12.1) || (t > FREEZE && t < 25.6 && Math.floor(t * 6) % 2 === 0) ? 0.5 : t > ERR && t < 57.6 ? 0.7 : t > 63.6 && t < 66.6 ? 0.25 : t > 67 && t < 68 ? 0.8 : t > MON0 ? 0.25 + 0.3 * ramp(t, 80.5, 83.2) : 0,
  black: t > 83.0 ? (t - 83.0) / 0.3 : 0,
});

// ---------------------------------------------------------------- bursts e suoni
function fx() {
  K.pix(3.3, 0.3, [CHAIR[0], 1.6, CHAIR[1], 0.8, 2, 0.6], { n: 200, size: 0.14, spd: 4, life: 0.6 });
  for (let k = 0; k < 40; k++) { const tt = RUN0 + 0.2 + k * 0.5; if (tt > FREEZE) break; const [x, z] = figXZ(tt); K.pix(tt, 0.1, [x, 1.1, z, 0.7, 2.0, 0.5], { n: 14, size: 0.12, spd: 0.6, life: 0.5, cols: ['#3af0ff', '#ff3aa8', '#ffffff'] }); }
  K.burst(FALL1, [LAND[0], 0.2, LAND[1]], { n: 50, col: ['#8a7a6a', '#a89a88'], spd: 4, up: 1, grav: 4, life: 0.9, size: 0.25, ring: true, ringR: 3, glow: 0 });
  K.pix(HOOD, 0.4, [LAND[0], 1.9, LAND[1], 0.8, 0.8, 0.8], { n: 80, size: 0.05, spd: 2.0, life: 0.6 });
  S.houses.forEach((g, i) => { const k = DEL.indexOf(i); if (k < 0) return; const u = g.userData; K.pix(DEL0 + 1.0 + k * 0.55, 0.9, [u.x, u.h / 2, u.z, u.w, u.h, u.d], { n: 240, size: 0.5, spd: 5, life: 1.2 }); });
  K.pix(MON0, 3.0, [0, 14, -34, 10, 26, 6], { n: 500, size: 0.6, spd: 3, life: 1.2, mode: 'in', cols: ['#17121f', '#3af0ff', '#ff3aa8', '#2a1a3a'] });
}
function cues() {
  const { C, Mu } = K;
  C(0, 'hum', 0.4, 0, RUN0); C(0, 'zoom_hit', 0.6); C(1.2, 'swish', 0.3); C(2.4, 'type', 0.55, 0, 0.4); C(2.7, 'cmd', 1.0); C(3.3, 'speed', 0.9);
  for (let k = 0; k < 9; k++) C(RUN0 + 0.4 + k * (FREEZE - RUN0 - 1) / 9, 'speed', 0.45, k % 2 ? 0.5 : -0.5);
  C(4.8, 'zoom', 0.3); C(6.4, 'whoosh', 0.4); C(8.2, 'swish', 0.3); C(10.7, 'whoosh', 0.4); C(11.2, 'type', 0.55, 0, 0.6); C(11.7, 'cmd', 0.9); C(NIGHT, 'night', 1.0); C(NIGHT + 0.5, 'amb_night', 0.5, 0, FALL1 - NIGHT);
  C(13.4, 'heartbeat', 0.5, 0, 6); C(17.0, 'sting', 0.4); C(22.0, 'type', 0.55, 0, 0.9); C(22.6, 'cmd', 0.8); C(FREEZE, 'glitch', 0.9); C(FREEZE + 0.2, 'glitch_loop', 0.4, 0, 1.2);
  C(25.6, 'whoosh', 0.5); C(FALL1, 'thud_big', 0.8); C(FALL1 + 0.05, 'bonk', 0.5); C(29.4, 'swish', 0.3); C(HOOD, 'whoosh', 0.5); C(HOOD + 0.05, 'pop', 0.5); C(32.4, 'zoom_hit', 0.8); C(32.6, 'sting', 0.6);
  C(36.2, 'swish', 0.25); C(43.8, 'swish', 0.25); C(48.4, 'steps_run', 0.35, -0.3, 1.8); C(53.4, 'beep', 0.4); C(53.8, 'type', 0.5, 0, 0.8); C(ERR, 'error', 0.9); C(ERR + 0.1, 'alarm', 0.4, 0, 6);
  C(59.4, 'type', 0.5, 0, 0.9); C(63.6, 'type', 0.6, 0, 1.4); C(66.6, 'rumble', 0.5, 0, 1.0); C(67.0, 'cmd', 1.0); C(67.2, 'thunder_far', 0.6);
  for (let k = 0; k < 13; k++) C(DEL0 + 1.0 + k * 0.55, k % 3 ? 'delete' : 'delete_big', 0.55, ((k % 5) - 2) * 0.25);
  C(69.2, 'crowd_panic', 0.5, 0, 6); C(69.6, 'quake', 0.5, 0, 6.8); C(73.6, 'zoom', 0.35);
  C(MON0, 'rumble', 0.9, 0, 3.4); C(MON0 + 0.2, 'monster_step', 0.7); C(78.2, 'zoom_hit', 0.6); C(79.6, 'monster_step', 0.8); C(80.6, 'monster', 0.6); C(81.2, 'thunder', 0.3);
  C(83.3, 'hit', 0.9); C(83.6, 'pop', 0.6); C(84.0, 'pop', 0.5, -0.3); C(84.3, 'pop', 0.5, 0.3); C(87.5, 'ding_big', 0.8);
  Mu(0, 'tension'); Mu(RUN0, 'hack'); Mu(NIGHT, 'tension'); Mu(19.4, 'hack'); Mu(FREEZE, 'silence'); Mu(FALL1, 'tension_soft'); Mu(32.4, 'silence'); Mu(33.6, 'tension_soft');
  Mu(36.2, 'hope'); Mu(50.2, 'tension_soft'); Mu(ERR, 'tension'); Mu(66.6, 'silence'); Mu(67.0, 'epic_dark'); Mu(MON0, 'tension'); Mu(80.8, 'epic_dark'); Mu(83.3, 'tag');
}

export async function init() {
  await K.start(4, { monster: true }); S = K.S;
  ['GLITCH', 'VELOCITÀ', 'SCAPPANDO', 'VELOCE', 'NOTTE', 'NIENTE', 'OCCHI', 'BUIO', 'COMANDO', 'FERMO', 'TOMMI', 'ASCOLTAVA', 'GIOCO', 'CONSOLE', 'ADMIN', 'AMICO', 'SPENGO', 'OBBEDIVA', 'SOLA', 'PAESE', 'SPARENDO', 'COSA', 'SVEGLIATO', 'LEO', 'MIA'].forEach(w => K.KEY.add(w));
  fx();
  K.setEpisode({ stage, shots: mkShots(), env, overlays, end, post: postFX, cues, endT: 83.3, skipSub: (i) => SKIP.has(i) });
}
export function draw(ctx, t) { K.draw(ctx, t); }
