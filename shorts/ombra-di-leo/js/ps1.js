// IL PLAYER SBAGLIATO — EP. 1 «IL GIOCATORE SBAGLIATO» (PLAYWORLD, 9:16, 30 fps, 90 s)
// Un drago sorvola la città, tutti scappano, Nico mangia una mela: il drago non lo «vede» (ERRORE: IMPOSSIBILE RILEVARE IL GIOCATORE).
// Statistiche: guerriero 87, maga 64, arciere 103 · Nico livello 1, forza 0, bug non identificato · Pixel: «inferiore a una patata».
// Brutus arriva nella luce: MISSIONE · Luna · due mele e un pesce · un passo e Nico vola via di 20 metri · teletrasporto al campo:
// il boss viola si ferma davanti a Nico («Aspetta... tu?»), l'inventario blocca tutto, ERRORE 404, il cielo diventa nero,
// il boss trema e sparisce · interfaccia nera: PLAYER NON REGISTRATO / FINALMENTE TI ABBIAMO TROVATO · un occhio digitale.
import * as K from './ps_core.js';
import * as U from './ps_ui.js';
const { THREE, pose, faceTo, clamp, ease, lerp, noise, seeded, outlined, W, H, BATTLE } = K;
export { W, H }; export const meta = K.meta;
let S;

// ---------------------------------------------------------------- tempi
const STEP = 46.1, LAND = 50.6, LOAD0 = 54.3, BT = 55.4, BOSS_IN = 55.4, INV = 64.4, FRZ = 65.4, BLACK = 66.3, BGONE = 67.95, SYS0 = 71.2, EYE0 = 76.9, BACK = 78.55, ENDT = 84.6;
const B = (x, z) => [BATTLE[0] + x, BATTLE[2] + z];
// ---------------------------------------------------------------- posizioni (città)
const N0 = [0, 6], BR0 = [-3.4, 3.2], LU0 = [2.9, 4.0], NL = [0.3, 26];
const FRONT = [-45, 25, 65, -25, -65, 45, -85, 85], BACKR = [-15, 35, -35, 55, -55, 15], VR = [-10, 28, -28, 46, -46, 64, -64, 82, -82, 10];
const SLOT = [...FRONT.map(a => [a, 8.2]), ...BACKR.map(a => [a, 11]), ...VR.map(a => [a, 14])].map(([a, r]) => { const q = a * Math.PI / 180; return [Math.sin(q) * r, 4 + Math.cos(q) * r]; });
const PN = ['DragoBlu56', 'Mago_Ale9', 'Ghost93', 'SpadaLesta', 'Kira779', 'Fenrir49', 'Tuono4', 'Sole29', 'Lupo32', 'NoobMaster', 'Ari8', 'Zeta27', 'Elfo59', 'Dario_X82'];
const PL = [87, 64, 103, 45, 72, 38, 91, 12, 55, 99, 27, 66, 80, 33];
// fuga dal drago: corsie da -z verso +z (lontano da Nico)
const LANE = (i) => { const k = i % 12, sd = k % 2 ? 1 : -1; return sd * (3.6 + Math.floor(k / 2) * 1.5 + (i >= 12 ? 0.7 : 0)); };
const kf = (keys, t) => { let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1]; if (!b || t <= a[0]) return a.slice(1); if (t >= b[0]) return b.slice(1); const k = ease((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k); };

// ---------------------------------------------------------------- tracce
let trN, trBr, trLu, trP;
function mkTracks() {
  trN = K.track([[0, ...N0, 0], [STEP, ...N0, 0]]);
  trBr = K.track([[0, ...BR0, faceTo(BR0, [0, 12])], [52.9, ...BR0, faceTo(BR0, [0, 12])], [54.3, -2.4, 10, null, { run: 1 }]]);
  trLu = K.track([[0, ...LU0, faceTo(LU0, N0)]]);
  trP = S.players.map((A, i) => { const x = LANE(i), z0 = -16 - (i % 5) * 2.6 - Math.floor(i / 12) * 1.3, s = SLOT[i];
    return K.track([[0, x, z0, 0], [0.4 + (i % 4) * 0.15, x, z0, 0], [9.9, x + (i % 3 - 1) * 0.6, 34, null, { run: 1 }], [9.9001, s[0], s[1], faceTo(s, [0, 4.5])]]); });
}

// ---------------------------------------------------------------- pose
const UP = [-0.5, 0, 0];
const MOUTHA = [-2.05, 0, -0.55];      // mano destra alla bocca (mangia la mela)
function nicoCity(t) {
  if (t >= STEP) {           // il passo: catapultato a 20 metri
    const d = t - STEP, k = clamp(d / (LAND - STEP));
    if (t < LAND) { const z = lerp(N0[1], NL[1], k), y = Math.sin(k * Math.PI) * 13 + (d < 0.15 ? 0 : 0);
      pose(S.nico, { t, x: lerp(N0[0], NL[0], k), y, z, ry: 0, expr: t < 46.4 ? 'shock' : t < 48.3 ? 'laugh' : 'shock', mouth: K.mouth(t, 'nico'), aL: [-2.6 + 0.5 * Math.sin(t * 11), 0, 0.7], aR: [-2.6 + 0.5 * Math.cos(t * 11), 0, 0.7], lL: 0.5 * Math.sin(t * 9), lR: -0.5 * Math.sin(t * 9), pitch: 0.25 + 0.15 * Math.sin(t * 3), roll: 0.25 * Math.sin(t * 2.3), head: [-0.2, 0, 0] });
    } else { const g = t - LAND, up = ease(clamp((t - 52.6) / 0.6));
      pose(S.nico, { t, x: NL[0], y: 0, z: NL[1], ry: 0, expr: t < 52.6 ? 'pale' : 'worry', mouth: 0, pitch: -1.45 * (1 - up), squash: g < 0.5 ? 0.3 * Math.exp(-g * 7) : 0, aL: up < 1 ? [-2.8, 0, 0.5] : [0, 0, 0.2], aR: up < 1 ? [-2.8, 0, 0.5] : [0, 0, 0.2], head: [up < 1 ? -0.5 : 0.1, 0, 0] }); }
    S.apple.visible = false; return;
  }
  const bite = (t > 0.0 && t < 2.3) ? Math.max(0, Math.sin((t - 0.1) * 2.6)) : (t > 4.8 && t < 5.4) ? 0.8 : 0;
  const ov = K.acts([
    [0, 2.4, (t) => ({ expr: 'neutral', aR: [lerp(-0.9, MOUTHA[0], bite), 0, lerp(0, MOUTHA[2], bite)], head: [0, 0.15, 0] })],
    [2.4, 4.8, { expr: 'smile', aR: [-0.9, 0, -0.1], head: [0, 0, 0.05] }],
    [4.8, 5.4, (t) => ({ expr: 'neutral', aR: [lerp(-0.9, MOUTHA[0], bite), 0, MOUTHA[2] * bite] })],
    [5.4, 7.1, { expr: 'neutral', aR: [-0.9, 0, -0.1], head: [-0.45, 0, 0] }],
    [7.1, 9.9, { expr: 'neutral', aR: [-0.7, 0, -0.1], head: UP, look: 0 }],
    [9.9, 12.4, { expr: 'smile' }],
    [12.4, 15.6, { expr: 'shock', head: [0, 0, 0.1] }],
    [15.6, 19.8, (t) => ({ expr: 'smile', aL: [-0.9, 0.3, 0.3], aR: [-0.9, -0.3, -0.3 + 0.2 * Math.sin(t * 4)], head: [0, 0.1 * Math.sin(t * 2), 0] })],
    [19.8, 20.5, (t, u) => ({ expr: 'shock', y: Math.sin(clamp(u / 0.4) * Math.PI) * 0.6, aL: [-2.6, 0, 0.5], aR: [-2.6, 0, 0.5] })],
    [20.5, 26.1, { expr: 'worry', ry: 0.5, head: [0, 0.4, 0] }],
    [26.1, 27.9, { expr: 'grin', ry: 0.3, aR: [-1.2, 0, -0.4] }],
    [27.9, 34.0, { expr: 'shock', ry: -0.5, head: [-0.1, -0.2, 0] }],
    [34.0, 35.8, { expr: 'smile', ry: 0.6 }],
    [35.8, 38.0, { expr: 'grin', ry: 0.4, aR: [-2.0, 0, -0.6], aL: [0, 0, 0.3] }],
    [38.0, 44.5, { expr: 'worry', ry: 0.4 }],
    [44.5, STEP, { expr: 'grin', ry: 0.1, aR: [-1.4, 0.3, -0.4] }],
  ], t);
  K.poseChar(S.nico, 'nico', trN, t, { expr: 'neutral' }, ov); S.bite.visible = t > 0.9; S.apple.visible = t < 9.9;
}
function nicoBattle(t) {
  const p = B(0, 4); const ov = K.acts([
    [BT, 58.2, { expr: 'smile', ry: Math.PI, head: [0, 0, 0] }],
    [58.2, 60.5, { expr: 'neutral', ry: Math.PI, head: [-0.45, 0, 0] }],
    [60.5, 62.4, { expr: 'shock', ry: Math.PI, head: [-0.45, 0, 0] }],
    [62.4, INV, (t) => ({ expr: 'smile', ry: Math.PI, head: [-0.4, 0.15 * Math.sin(t * 3), 0], aR: [-1.0, 0, -0.3] })],
    [INV, BLACK, { expr: 'neutral', ry: Math.PI, aR: [-1.3, 0, -0.1], aL: [-1.3, 0, 0.1], head: [0.3, 0, 0] }],
    [BLACK, 68.8, { expr: 'shock', ry: Math.PI, head: [-0.45, 0, 0] }],
    [68.8, 71.2, (t) => ({ expr: 'grin', ry: Math.PI - 0.4, aL: [-0.5, 0, 1.0], aR: [-0.5, 0, 1.0], head: [0, 0, 0.15 * Math.sin(t * 2)] })],
    [BACK, 90, { expr: 'worry', ry: Math.PI - 0.6, head: [0, -0.3, 0] }],
  ], t);
  pose(S.nico, Object.assign({ t, x: p[0], y: 0, z: p[1], ry: Math.PI, expr: 'neutral', mouth: K.mouth(t, 'nico') }, ov)); S.apple.visible = false;
}
function stage(t) {
  const city = t < LOAD0 + 0.6;
  // NICO
  if (city) nicoCity(t); else nicoBattle(t);
  // PIXEL
  if (city) {
    const vis = t > 19.8 && t < LOAD0;
    let x = N0[0] + 1.3, y = 2.5, z = N0[1] - 0.6, ry = 0;
    if (t > 20.4) { x = N0[0] + 1.05; z = N0[1] + 0.4; ry = -0.6; }
    if (t > STEP) { const k = ease(clamp((t - 48.6) / 2.4)); x = lerp(N0[0] + 1.05, NL[0] + 1.1, k); z = lerp(N0[1] + 0.4, NL[1] + 1.6, k); y = 2.15 + Math.sin(k * Math.PI) * 4; ry = Math.PI * 0.0 - 0.6 * (1 - k) + (t > 51 ? -0.5 : 0); }
    K.posePixel(S.pixel, { t, x, y, z, ry, visible: vis, size: t < 20.15 ? ease(clamp((t - 19.8) / 0.3)) : 1,
      expr: t < 20.4 ? 'happy' : t < 24.4 ? 'scan' : t < 26.1 ? 'flat' : t < 38 ? 'neutral' : t < 44.4 ? 'scan' : t < 48.6 ? 'flat' : 'flat', mouth: K.mouth(t, 'pixel'), look: t > 20.4 && t < 46 ? -0.4 : 0 });
  } else { const p = B(1.15, 4.6), dark = t > BACK; K.posePixel(S.pixel, { t, x: p[0], y: 2.1, z: p[1], ry: dark ? -2.6 : Math.PI, expr: t < BLACK ? 'neutral' : t < BACK ? 'shock' : t < 82.3 ? 'flat' : 'worry', mouth: K.mouth(t, 'pixel'), look: dark ? 0.3 : 0 }); }
  // BRUTUS
  const brVis = city ? t > 27.85 : true;
  if (city) { K.poseChar(S.brutus, 'brutus', trBr, t, { expr: 'smile' }, K.acts([
      [27.8, 29.4, (t, u) => ({ expr: 'grin', y: Math.max(0, 5 * (1 - u / 0.6)), aL: [-0.3, 0, 0.6], aR: [-0.3, 0, 0.6] })],
      [29.4, 32.4, (t) => ({ expr: 'grin', aL: [0, 0, 0.35], aR: [-2.6 + 0.2 * Math.sin(t * 4), 0, -0.4], head: [-0.1, 0, 0] })],
      [32.4, 34.2, { expr: 'angry', aR: [-3.0, 0, -0.2], aL: [0, 0, 0.3], head: [-0.25, 0, 0] }],
      [34.2, 52.8, { expr: 'smile', aL: [0, 0, 0.3], ry: faceTo(BR0, N0) }],
      [52.8, 54.3, { expr: 'angry', aR: [-2.8, 0, -0.3] }],
    ], t)); S.bigSword.visible = t > 32.4 && t < 34.2; S.bSword.visible = !S.bigSword.visible; }
  else { const p = B(-3, 5.8); pose(S.brutus, Object.assign({ t, x: p[0], z: p[1], ry: Math.PI + 0.3, expr: 'angry', mouth: K.mouth(t, 'brutus'), aR: [-2.2, 0, -0.3] }, K.acts([
      [BLACK, 68.8, { expr: 'shock', aR: [-0.6, 0, -0.2], ry: Math.PI + 0.6 }], [68.8, 90, { expr: 'worry', aR: [-0.4, 0, -0.2], ry: Math.PI + 0.9 }]], t))); S.bigSword.visible = t < BLACK; S.bSword.visible = !S.bigSword.visible; }
  S.brutus.root.visible = brVis;
  // LUNA
  if (city) { K.poseChar(S.luna, 'luna', trLu, t, { expr: 'smile', aL: [-0.4, 0, 0.1] }, K.acts([
      [33.4, 34.4, (t, u) => ({ expr: 'happy', aL: [-2.6, 0, 0.3], y: Math.max(0, 0.6 * Math.sin(clamp(u / 0.5) * Math.PI)) })],
      [34.4, 35.6, { expr: 'smile', aL: [-0.6, 0, 0.1], head: [0, 0, -0.12] }], [38, 46, { expr: 'smile', head: [0, 0, 0.1] }],
      [STEP, LOAD0, { expr: 'shock', head: [-0.4, 0, 0], ry: 0 }]], t)); S.luna.root.visible = t > 33.45; }
  else { const p = B(3.2, 6.2); pose(S.luna, Object.assign({ t, x: p[0], z: p[1], ry: Math.PI - 0.35, expr: 'angry', mouth: K.mouth(t, 'luna'), aL: [-2.3, 0, 0.2] }, K.acts([[BLACK, 90, { expr: 'shock', aL: [-0.5, 0, 0.1], ry: Math.PI - 0.8 }]], t))); S.luna.root.visible = true; }
  // GIOCATORI
  S.players.forEach((A, i) => {
    if (!city) { A.root.visible = false; return; } A.root.visible = true;
    const scream = i === 0 && t < 2.3;
    K.poseChar(A, scream ? 'gioc' : null, trP[i], t, { expr: t < 9.9 ? (i % 3 ? 'shock' : 'pale') : 'smile' }, K.acts([
      [0, 9.9, (t) => ({ aL: [-2.4 + 0.4 * Math.sin(t * 9 + i), 0, 0.5], aR: [-2.4 + 0.4 * Math.cos(t * 9 + i), 0, 0.5], head: [-0.25, 0, 0] })],
      [9.9, 12.4, i === 0 ? (t) => ({ expr: 'grin', aL: [-0.3, 0, 1.4 + 0.2 * Math.sin(t * 6)], aR: [-0.3, 0, 1.4 + 0.2 * Math.sin(t * 6)] }) : i === 1 ? { expr: 'smile', aR: [-2.2, 0, -0.2] } : i === 2 ? { expr: 'grin', aL: [-1.6, 0.6, 0.2], aR: [-1.4, -0.5, -0.2] } : {}],
      [27.8, 32.4, (t) => (i % 2 ? { expr: 'happy', aR: [-2.8 + 0.2 * Math.sin(t * 7 + i), 0, -0.2] } : { expr: 'smile' })],
      [STEP, LOAD0, (t) => ({ expr: 'shock', head: [-0.5, 0, 0], ry: Math.PI + (i % 5 - 2) * 0.1 })],
    ], t));
  });
  // DRAGO (gancio)
  if (t < 10.5) { const D = kf([[0, -4, 15, -30, 0, 0.12, 0], [2.6, 2, 10, 14, 0, 0.05, -0.2], [3.8, 12, 13, 34, Math.PI * 0.55, 0, -0.5], [4.6, 6, 11, 34, Math.PI, 0.15, 0.3], [5.4, 0.5, 6.2, 27, Math.PI, 0, 0], [6.8, 0.4, 6.4, 26.8, Math.PI, 0, 0], [7.7, -4, 16, 4, Math.PI, -0.35, 0.2], [8.5, -14, 16, -34, Math.PI, 0, 0], [8.55, -14, 16, -34, 0, 0, 0], [10.5, -2, 11, 6, 0.0, 0.1, 0]], t);
    const hover = t > 5.0 && t < 7.0; K.poseDragon2(S.dragon, { t, x: D[0], y: D[1], z: D[2], ry: D[3], pitch: D[4], roll: D[5], flap: hover ? 6 : 4.2, jaw: t > 5.3 && t < 5.9 ? 0.6 : undefined, neckYaw: t > 6.0 && t < 6.8 ? 0.6 * Math.sin((t - 6) * 6) : 0, headPitch: t > 5.9 && t < 6.8 ? 0.25 : 0 }); }
  else S.dragon.root.visible = false;
  S.dragon2.root.visible = false; S.boss2.root.visible = false;
  // BOSS VIOLA
  if (!city && t < BGONE + 0.9) { const p = kf([[BOSS_IN, 0, -14], [56.4, 0, -14], [59.4, 0, -2.2]], t); const walking = t > 56.4 && t < 59.4;
    const tr = t > FRZ ? clamp((t - FRZ) / 0.6) * 1.6 : 0;
    const vis = K.glitchVis(S.boss1.root, t, BGONE - 0.1, 0.75, 'out'); if (vis) K.poseMonster(S.boss1, { t, x: BATTLE[0] + p[0], z: BATTLE[2] + p[1], ry: 0, walk: walking ? (t - 56.4) * 5 : undefined,
      expr: t < 56.4 ? 'roar' : t < 59.8 ? 'angry' : t < 62.4 ? 'shock' : t < FRZ ? 'serious' : 'scared', mouth: K.mouth(t, 'boss'), tremble: tr, glitch: t > BLACK ? clamp((t - BLACK) / 1.4) : 0,
      aL: t < 56.4 ? [-1.2, 0, 0.6] : [0, 0, 0], aR: t > 58.4 && t < 60.4 ? [-2.9, 0, 0] : t < 56.4 ? [-1.2, 0, 0.6] : [0, 0, 0], head: [t > 58.6 && t < FRZ ? 0.45 : 0, 0, 0] });
  } else S.boss1.root.visible = false;
  // luci
  S.redL.intensity = 0; S.goldL.intensity = 0; S.purL.intensity = 0; S.whiteL.intensity = 0; S.cyanL.intensity = 0;
  if (t > 27.8 && t < 30) { S.goldL.position.set(BR0[0], 3, BR0[1] + 1); S.goldL.intensity = 22 * (1 - clamp((t - 28.4) / 1.6)); }
  if (t > 32.4 && t < 34.3) { S.goldL.position.set(BR0[0], 5, BR0[1] + 1.5); S.goldL.intensity = 20; }
  if (t > 33.35 && t < 35) { S.purL.position.set(LU0[0], 2, LU0[1] + 1); S.purL.intensity = 22 * (1 - clamp((t - 33.6) / 1.4)); }
  if (!city) { S.purL.position.set(BATTLE[0], 6, BATTLE[2] - 2); S.purL.intensity = t < BLACK ? 30 : 0;
    if (t > BLACK) { S.whiteL.position.set(BATTLE[0] + 0.5, 4, BATTLE[2] + 7); S.whiteL.intensity = 26; S.redL.position.set(BATTLE[0], 5, BATTLE[2] - 4); S.redL.intensity = t < BGONE + 0.4 ? 40 * (0.6 + 0.4 * noise(t * 9)) : 0; S.cyanL.position.set(BATTLE[0] + 1.2, 2.6, BATTLE[2] + 5.4); S.cyanL.intensity = 8; } }
  S.legSword.visible = true;
}

// ---------------------------------------------------------------- atmosfera
const EK = [[0, 'playday'], [LOAD0, 'playday'], [LOAD0 + 0.01, 'battle'], [BLACK, 'battle'], [BLACK + 0.5, 'blackout'], [90, 'blackout']];
const env = (t, c) => K.envAt(EK, t);

// ---------------------------------------------------------------- inquadrature
const PH = () => { const p = S.pixel.root.position; return [p.x, p.y + 0.05, p.z]; };
const pixCU = (o = {}) => { const h = PH(), ry = S.pixel.root.rotation.y + (o.ang ?? 0), d = o.d ?? 1.7; return { pos: [h[0] + Math.sin(ry) * d, h[1] + (o.up ?? 0.05), h[2] + Math.cos(ry) * d], look: [h[0], h[1] + (o.ly ?? 0), h[2]], fov: o.fov ?? 36 }; };
const mkShots = () => {
  const N = S.nico, BRU = S.brutus, LU = S.luna, P0 = S.players[0], P1 = S.players[1], P2 = S.players[2], BO = S.boss1;
  const at = (x, y, z) => [x, y, z];
  const duo = (d) => { const a = K.headOf(N), b = PH(), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.3, (a[2] + b[2]) / 2]; return { pos: [m[0] + 0.4, m[1] + 0.15, m[2] + d], look: m, fov: 44 }; };
  return [
    // gancio: il drago sulla città, tutti scappano
    [0, (t, u) => ({ pos: at(-1.5, 1.0, 16 - u * 1.2), look: at(1, 6.5, 0), fov: 62, shake: 0.35, roll: -0.06 })],
    [1.3, (t, u) => ({ ...K.CU(P0, { d: 2.6, dy: -0.15, fov: 44 }), shake: 0.25 })],
    [2.35, (t, u) => ({ ...K.MS(N, { d: 4.4 - u * 0.25, fov: 40 }), shake: 0.05 })],
    [4.75, (t, u) => ({ pos: at(-1.3, 1.3, 1.4), look: at(0.5, 6.5, 18), fov: 56, shake: u < 0.5 ? 0.3 : 0.05 })],
    [5.55, (t, u) => ({ pos: at(3.4, 4.4, 9.6), look: at(0.1, 1.6, 6), fov: K.zoom(u, 46, 38, 0.25) })],
    [6.4, (t, u) => ({ pos: at(13, 2.6, 4), look: at(0.3, 4.6, 11), fov: 56 })],
    [7.2, (t, u) => ({ ...K.CU(N, { d: 2.4, up: -0.35, ly: 0.2, fov: K.zoom(u, 40, 34, 0.2) }) })],
    [8.85, (t, u) => ({ pos: at(-3, 1.4, 12), look: at(-6, 9, -10), fov: 60, shake: 0.2 })],
    // statistiche
    [9.9, (t, u) => ({ ...K.CU(P0, { d: 2.5 - u * 0.2, dy: -0.25, ang: 0.3, fov: 40 }) })],
    [10.8, (t, u) => ({ ...K.CU(P1, { d: 2.5 - u * 0.2, dy: -0.25, ang: -0.3, fov: 40 }) })],
    [11.6, (t, u) => ({ ...K.CU(P2, { d: 2.5 - u * 0.2, dy: -0.25, ang: 0.3, fov: 40 }) })],
    [12.4, (t, u) => ({ ...K.MS(N, { d: 5.2, dy: -0.2, fov: 40, ang: -0.35 }) })],
    [15.55, (t, u) => ({ ...K.CU(N, { d: 2.5, ang: 0.2, fov: 38 }) })],
    [19.75, (t, u) => ({ ...K.MS(N, { d: 4.2, dy: 0.05, fov: 42, ang: 0.15 }), shake: u < 0.5 ? 0.15 : 0 })],
    [20.4, (t, u) => ({ ...pixCU({ d: 1.9 - u * 0.05, ang: 0.15 }) })],
    [24.4, (t, u) => duo(3.6)],
    [26.1, (t, u) => ({ ...K.CU(N, { d: 2.4, ang: 0.4, fov: K.zoom(u, 38, 33, 0.2) }) })],
    // Brutus e la missione
    [27.85, (t, u) => ({ pos: at(-1.0, 1.0, 12.5), look: at(BR0[0], 3.2, BR0[1]), fov: 46, shake: u < 0.5 ? 0.35 : 0.05 })],
    [29.4, (t, u) => ({ ...K.CU(BRU, { d: 3.8, dy: -0.3, up: -0.6, ly: 0.35, fov: 42 }) })],
    [32.4, (t, u) => ({ ...K.CU(BRU, { d: 5.6, dy: -0.4, up: -1.4, ly: 1.2, fov: 50, ang: 0.3 }), shake: u < 0.4 ? 0.2 : 0 })],
    [33.4, (t, u) => ({ ...K.MS(LU, { d: 4.4, fov: 42, ang: -0.2 }) })],
    [34.35, (t, u) => ({ ...K.CU(LU, { d: 2.4, fov: 38 }) })],
    [35.7, (t, u) => ({ ...K.CU(N, { d: 2.4, ang: 0.0, fov: 38 }) })],
    [38.0, (t, u) => ({ ...pixCU({ d: 1.9, ang: 0.3 }) })],
    [40.4, (t, u) => duo(4.0)],
    [44.45, (t, u) => ({ ...K.CU(N, { d: 2.4, ang: 0.15, fov: K.zoom(u, 40, 34, 0.25) }) })],
    // un passo... e vola
    [STEP, (t, u) => ({ pos: at(4.5, 1.1, 14), look: at(0, 2.2 + u * 7, 9 + u * 4), fov: 50 })],
    [46.45, (t, u) => { const p = N.root.position; return { pos: [p.x + 3.0, p.y + 1.3, p.z + 3.2], look: [p.x, p.y + 1.1, p.z], fov: 46, shake: 0.12, roll: 0.1 }; }],
    [48.25, (t, u) => { const p = N.root.position; return { pos: [14, 2.0, 16], look: [p.x, p.y + 1, p.z], fov: 50 }; }],
    [49.7, (t, u) => ({ ...pixCU({ d: 1.8, ang: 0.6 }) })],
    [50.9, (t, u) => ({ pos: at(NL[0] + 2.8, 1.4, NL[1] + 3.2), look: at(NL[0], 0.6, NL[1]), fov: 44 })],
    [52.8, (t, u) => { const c = K.CU(BRU, { d: 2.9, dy: -0.2, fov: 42 }); return { ...c, shake: 0.12 }; }],
    // campo di battaglia: il boss viola
    [BT, (t, u) => ({ pos: [BATTLE[0] + 1.5, 0.8, BATTLE[2] + 10], look: [BATTLE[0], 4.5, BATTLE[2] - 10], fov: 56, shake: u < 1.2 ? 0.3 : 0.1 })],
    [57.0, (t, u) => ({ pos: [BATTLE[0] + 0.3, 1.5, BATTLE[2] - 1.6 - u * 0.4], look: [BATTLE[0], 2.1, BATTLE[2] + 6], fov: 60 })],
    [58.2, (t, u) => ({ ...K.OTS(N, BO, { back: 2.0, sh: 0.9, up: -0.2, ly: 0.8, fov: 46 }), shake: 0.08 })],
    [60.5, (t, u) => { const h = K.headOf(BO); return { pos: [h[0] + 0.3, h[1] - 0.3, h[2] + 5.2], look: h, fov: K.zoom(u, 40, 32, 0.25) }; }],
    [61.8, (t, u) => ({ ...K.CU(N, { d: 2.5, up: 0.25, fov: 38 }) })],
    [FRZ, (t, u) => ({ ...K.CU(N, { d: 2.5, up: 0.25, fov: 38 }) })],
    [BLACK + 0.1, (t, u) => ({ pos: [BATTLE[0] - 4, 1.2, BATTLE[2] + 11], look: [BATTLE[0], 3.5, BATTLE[2] - 2], fov: 50, shake: 0.15 })],
    [67.0, (t, u) => ({ ...K.CU(BRU, { d: 3.0, dy: -0.2, fov: 40 }) })],
    [BGONE - 0.05, (t, u) => ({ pos: [BATTLE[0] + 2, 1.5, BATTLE[2] + 9], look: [BATTLE[0], 3.2, BATTLE[2] - 2], fov: 48 })],
    [68.8, (t, u) => ({ ...K.MS(N, { d: 4.0, fov: 40, ang: 0.3 }) })],
    [SYS0, (t, u) => ({ ...K.MS(N, { d: 4.0, fov: 40 }) })],
    [BACK, (t, u) => ({ ...K.CU(N, { d: 2.4, ang: 0.0, fov: 38 }) })],
    [80.5, (t, u) => ({ ...pixCU({ d: 1.7 }) })],
    [81.3, (t, u) => ({ ...K.CU(N, { d: 2.3, fov: K.zoom(u, 38, 32, 0.2) }) })],
    [82.3, (t, u) => ({ ...pixCU({ d: 1.9 - u * 0.25 }) })],
    [ENDT, (t, u) => ({ ...pixCU({ d: 1.7 }) })],
  ];
};

// ---------------------------------------------------------------- sovrimpressioni
const SKIP = new Set([]);
function overlays(ctx, t) {
  if (t >= ENDT) return;
  const sys = t > SYS0 && t < BACK;
  if (!sys && !(t > LOAD0 && t < BT)) {
    // cartellini sopra le teste
    if (t < LOAD0) { S.players.slice(0, 14).forEach((A, i) => { if (A.root.visible) U.tag(ctx, U.headTop(A, 0.75), PN[i], PL[i], { hp: t < 9.9 ? 0.4 + 0.5 * ((i * 37) % 10) / 10 : 1, size: t > 9.9 && t < 12.4 && i < 3 ? 1.6 : 0.85 }); }); }
    if (S.brutus.root.visible) U.tag(ctx, U.headTop(S.brutus, 0.9), 'BRUTUS', 99, { col: '#ffd84a', hp: 1 });
    if (S.luna.root.visible) U.tag(ctx, U.headTop(S.luna, 1.25), 'LUNA', 72, { col: '#c79bff', hp: 1 });
    if (t < BACK) U.tag(ctx, U.headTop(S.nico, 0.75), 'NICO', t > BLACK ? '???' : 1, { col: '#ff9a3a', hp: 1, size: 1.1 });
    if (S.boss1.root.visible) U.tag(ctx, U.headTop(S.boss1, 1.6), 'GOLEM OSCURO', t > FRZ ? 'ERR' : 150, { col: '#c79bff', hp: t > FRZ ? 0.0 : 1, size: 2.2, lvCol: '#ff4a4a' });
    U.hud(ctx, t, { lv: t > BLACK ? '???' : '1', goal: t < 32.4 ? 'Esplora la città' : t < BLACK ? 'Difendi il villaggio' : '???', glitch: t > FRZ && t < 68 ? 1 : 0, sel: 0, items: t > 9.9 ? ['apple', 'apple', 'fish', '', '', ''] : ['apple', 'apple', 'fish', '', '', ''], xp: 0.03, xpTxt: t > 69.9 ? 'XP 3/100  (+0)' : 'XP 3/100' });
  }
  K.badge(ctx, t, 1);
  // gancio
  U.notif(ctx, t, 5.6, 7.15, { type: 'error', text: 'IMPOSSIBILE RILEVARE\nIL GIOCATORE', y: 640, fs: 74 });
  U.toast(ctx, t, 8.9, 9.9, 'IL DRAGO È TORNATO', { icon: '!', col: '#ff4a4a', y: 420 });
  // statistiche
  const ST = (i, cls, col) => { if (t > 9.9 + i * 0.8 && t < 10.7 + i * 0.8) { const k = ease(clamp((t - 9.9 - i * 0.8) / 0.15)); ctx.save(); ctx.translate(W / 2, 1080); ctx.rotate(-0.04); ctx.scale(k, k); outlined(ctx, cls, 0, -90, '78px Luckiest', '#ffffff', 16); outlined(ctx, `LIVELLO ${PL[i]}`, 0, 40, '128px Luckiest', col, 20); ctx.restore(); } };
  ST(0, 'GUERRIERO', '#ffd60a'); ST(1, 'MAGA', '#5ff0ff'); ST(2, 'ARCIERE', '#7dff6a');
  U.statCard(ctx, t, 12.6, 15.6, { title: 'NICO', col: '#ff9a3a', y: 740, rows: [['LIVELLO', '1', '#9aff8a'], ['FORZA', '0', '#ff4a4a'], ['VELOCITÀ', '2', '#ffd60a'], ['INTELLIGENZA', 'IN CALCOLO...', '#5ff0ff'], ['BUG', 'NON IDENTIFICATO', '#ff4a4a']], d0: 0.3, dt: 0.45, fs: 52 });
  if (t > 19.8 && t < 20.4) U.toast(ctx, t, 19.8, 20.4, 'PIXEL SI È UNITO', { icon: '●', col: '#5ff0ff' });
  if (t > 24.4 && t < 26.1) potato(ctx, t, 24.4);
  // Brutus, missione, Luna
  U.toast(ctx, t, 28.0, 29.6, 'BRUTUS È ENTRATO NEL SERVER', { icon: '★', col: '#ffd84a' });
  U.notif(ctx, t, 32.45, 35.2, { type: 'mission', head: 'NUOVA MISSIONE', text: 'DIFENDERE IL VILLAGGIO\nDALLE CREATURE OSCURE', y: 600, fs: 66 });
  U.statCard(ctx, t, 40.4, 44.4, { title: 'ULTIMA MISSIONE', col: '#ffd60a', y: 700, rows: [['OBIETTIVO', '3 MELE', '#ffffff'], ['MELE', '2/3', '#ff4a4a'], ['PESCI', '1 ???', '#5ab8ff'], ['ESITO', 'FALLITA', '#ff4a4a']], d0: 0.25, dt: 0.6, fs: 56, tfs: 64 });
  // il volo
  if (t > 46.45 && t < 48.25) { const k = ease(clamp((t - 46.45) / 0.15)); ctx.save(); ctx.translate(W / 2, 640); ctx.rotate(-0.06); ctx.scale(k, k); outlined(ctx, '+20 METRI', 0, 0, '150px Luckiest', '#ffd60a', 22); ctx.restore(); }
  U.notif(ctx, t, 49.0, 50.85, { type: 'sys', head: 'STATO', text: 'CONTROLLO DEL\nPERSONAGGIO: PERSO', y: 600, fs: 66 });
  U.toast(ctx, t, 51.0, 52.7, '-1 DIGNITÀ', { icon: '♥', col: '#ff4a4a', y: 420 });
  // caricamento
  if (t > LOAD0 && t < BT) loading(ctx, t);
  // boss
  U.notif(ctx, t, 55.7, 57.0, { type: 'error', head: 'ATTENZIONE', text: 'BOSS IN ARRIVO', y: 560, fs: 84 });
  U.inventory(ctx, t, INV, BLACK, { freeze: FRZ, y: 800 });
  U.errStack(ctx, t, [{ t: 65.55, text: 'ERRORE 404' }, { t: 65.8, text: 'PLAYER NON IDENTIFICATO', fs: 52 }, { t: 66.05, text: 'ACCESSO NEGATO' }, { t: 66.3, text: 'ERRORE NEL SISTEMA CENTRALE', fs: 46 }], 67.0, { y: 520 });
  U.toast(ctx, t, 69.9, 71.2, 'VITTORIA? +0 XP', { icon: '?', col: '#ffd60a', y: 420 });
  // l'interfaccia nera
  if (sys && t < EYE0) U.sysUI(ctx, t, SYS0, EYE0, { found: 1.0, voice: K.mouth(t, 'voce'), lines: [{ t: 0.25, text: 'PLAYER', y: 1260, fs: 110 }, { t: 0.6, text: 'NON REGISTRATO', y: 1380, fs: 100 }, { t: 3.4, text: 'FINALMENTE TI', y: 1560, fs: 92, col: '#ffffff' }, { t: 3.9, text: 'ABBIAMO TROVATO.', y: 1670, fs: 92, col: '#ffffff' }] });
  if (t >= EYE0 && t < BACK) U.digitalEye(ctx, t, EYE0, { y: 820 });
}
function potato(ctx, t, t0) {     // NICO vs PATATA: barre di «potenziale»
  const k = ease(clamp((t - t0) / 0.2)); ctx.save(); ctx.translate(W / 2, 700); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(6,8,16,0.88)'; K.rr(ctx, -430, -250, 860, 500, 30); ctx.fill(); ctx.strokeStyle = '#5ff0ff'; ctx.lineWidth = 6; K.rr(ctx, -430, -250, 860, 500, 30); ctx.stroke();
  outlined(ctx, 'POTENZIALE', 0, -160, '72px Luckiest', '#5ff0ff', 12);
  const g = clamp((t - t0 - 0.3) / 0.8);
  ctx.textAlign = 'left'; ctx.font = '60px Luckiest'; ctx.fillStyle = '#c8a060'; ctx.fillText('PATATA', -390, -40); ctx.fillStyle = '#ff9a3a'; ctx.fillText('NICO', -390, 120);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; K.rr(ctx, -120, -90, 500, 60, 30); ctx.fill(); K.rr(ctx, -120, 70, 500, 60, 30); ctx.fill();
  ctx.fillStyle = '#c8a060'; K.rr(ctx, -120, -90, Math.max(60, 500 * 0.34 * g), 60, 30); ctx.fill(); ctx.fillStyle = '#ff4a4a'; K.rr(ctx, -120, 70, Math.max(40, 500 * 0.02 * g + 40), 60, 30); ctx.fill();
  // la patata
  ctx.save(); ctx.translate(250, -60); ctx.rotate(0.2); ctx.fillStyle = '#b8864a'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 46, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#8a5e2a'; for (const [x, y] of [[-30, -10], [10, 14], [34, -18]]) { ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.283); ctx.fill(); } ctx.restore();
  ctx.restore();
}
function loading(ctx, t) {
  const u = t - LOAD0; ctx.fillStyle = '#0a0614'; ctx.fillRect(0, 0, W, H);
  const r = seeded(4); for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(160,120,255,${0.2 + r() * 0.5})`; ctx.fillRect(r() * W, (r() * H + u * 200 * (0.3 + r())) % H, 4, 4); }
  outlined(ctx, 'TELETRASPORTO', W / 2, 760, '104px Luckiest', '#c79bff', 18); outlined(ctx, 'CAMPO DELLE CREATURE OSCURE', W / 2, 860, '52px Luckiest', '#ffffff', 12);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; K.rr(ctx, 140, 960, 800, 44, 22); ctx.fill(); ctx.fillStyle = '#c79bff'; K.rr(ctx, 144, 964, 792 * clamp(u / 0.95), 36, 18); ctx.fill();
  ctx.font = '800 40px Mont'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd60a'; ctx.fillText('CONSIGLIO: NON SEGUIRE NICO', W / 2, 1110);
}
function end(ctx, t) {
  if (t < ENDT) return; ctx.fillStyle = '#05050a'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp((t - ENDT - 0.1) / 0.35)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + (t - ENDT < 0.4 ? (seeded(Math.floor(t * 30))() - 0.5) * 14 : 0), 760); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
  outlined(ctx, 'MA CHI È', 0, -80, '130px Luckiest', '#ffffff', 22); outlined(ctx, 'NICO', 0, 90, '220px Luckiest', '#ff9a3a', 26); outlined(ctx, 'DAVVERO?', 0, 250, '130px Luckiest', '#ffffff', 22); ctx.restore();
  if (t > ENDT + 1.4) { const a = clamp((t - ENDT - 1.4) / 0.3); ctx.save(); ctx.globalAlpha = a; outlined(ctx, 'SCRIVILO NEI COMMENTI', W / 2, 1250, '60px Luckiest', '#5ff0ff', 14); ctx.restore(); }
  if (t > 87.0) { const kk = ease(clamp((t - 87) / 0.2)), pul = 1 + 0.04 * Math.sin((t - 87) * 9); ctx.save(); ctx.translate(W / 2, 1520); ctx.rotate(-0.05); ctx.scale((0.4 + 0.6 * kk) * pul, (0.4 + 0.6 * kk) * pul);
    ctx.fillStyle = '#ff7a1a'; K.rr(ctx, -330, -90, 660, 150, 40); ctx.fill(); outlined(ctx, 'EPISODIO 2 →', 0, 20, '90px Luckiest', '#ffffff', 10); ctx.restore(); }
  K.glitch2D(ctx, t, t - ENDT < 0.35 ? 0.8 : 0);
}
const postFX = (t) => ({
  vig: t > BT ? 0.34 : 0.2,
  flash: t > 27.85 && t < 28.3 ? 0.8 * (1 - (t - 27.85) / 0.45) : t > 32.4 && t < 32.7 ? 0.5 : t > 33.4 && t < 33.7 ? 0.45 : t > 19.8 && t < 20.0 ? 0.5 : t > LAND && t < LAND + 0.15 ? 0.3 : t > BLACK && t < BLACK + 0.2 ? 0.7 : 0,
  flashCol: t > 33 && t < 34 ? '#e0b0ff' : t > 27 && t < 33 ? '#fff0b0' : t > BLACK && t < 67 ? '#ff2a2a' : '#ffffff',
  glitch: (t > 5.6 && t < 5.9) ? 0.6 : (t > FRZ && t < BLACK + 0.6) ? 0.9 : (t > BGONE - 0.1 && t < BGONE + 0.6) ? 0.7 : t > SYS0 - 0.15 && t < SYS0 + 0.1 ? 1 : t > 82.3 && t < 82.5 ? 0.4 : 0,
  black: 0,
});
// ---------------------------------------------------------------- bursts e suoni
function fx() {
  K.burst(27.85, [BR0[0], 0.3, BR0[1]], { n: 90, col: ['#ffd84a', '#fff4c0', '#ffb020'], spd: 7, up: 3, grav: 3, life: 1.3, size: 0.22, ringY: 0.1, ringR: 4 });
  K.burst(32.45, [BR0[0] + 0.4, 4.5, BR0[1] + 0.3], { n: 60, col: ['#ffd84a', '#ffffff'], spd: 4, up: 2, grav: 1, life: 1.0, size: 0.14, ring: false });
  K.burst(33.4, [LU0[0], 1.0, LU0[1]], { n: 90, col: ['#c79bff', '#ff6ad8', '#ffffff'], spd: 5, up: 2.5, grav: 1.5, life: 1.2, size: 0.18, ringY: 0.1, ringR: 3 });
  K.burst(19.8, [N0[0] + 0.9, 2.1, N0[1] - 1.2], { n: 40, col: ['#5ff0ff', '#ffffff'], spd: 3, up: 1, grav: 1, life: 0.7, size: 0.1, ring: false });
  K.burst(STEP + 0.05, [N0[0], 0.1, N0[1]], { n: 50, col: ['#a89a88', '#8a7a6a'], spd: 5, up: 2, grav: 5, life: 0.9, size: 0.25, ring: false, glow: 0 });
  K.burst(LAND, [NL[0], 0.2, NL[1]], { n: 70, col: ['#a89a88', '#8a7a6a', '#c8b8a0'], spd: 6, up: 1.5, grav: 5, life: 1.1, size: 0.3, ringY: 0.05, ringR: 4, glow: 0 });
  K.burst(BT + 0.3, [BATTLE[0], 0.2, BATTLE[2] - 14], { n: 80, col: ['#a040ff', '#5a1a8a', '#ffffff'], spd: 7, up: 2, grav: 3, life: 1.3, size: 0.3, ringY: 0.1, ringR: 6 });
  K.pix(BGONE - 0.1, 0.8, [BATTLE[0], 3.2, BATTLE[2] - 2.2, 3.6, 6.2, 2.4], { n: 900, size: 0.28, spd: 5, life: 1.5, cols: ['#6a2fb0', '#a77ae0', '#000000', '#ff2a4a'] });
}
function cues() {
  const { C, Mu } = K;
  C(0, 'roar', 0.55); C(0, 'crowd_panic', 0.35, 0, 9.5); C(0, 'wings', 0.6, 0, 9); C(0.2, 'whoosh_big', 0.7); C(1.3, 'swish', 0.4); C(2.35, 'swish', 0.3); C(1.0, 'steps_run', 0.4, 0, 8);
  C(3.2, 'pop_small', 0.25); C(4.75, 'whoosh_big', 0.6); C(5.35, 'roar', 0.8); C(5.6, 'err', 0.9); C(6.0, 'zoom', 0.3); C(6.8, 'whoosh', 0.5); C(7.2, 'zoom', 0.25); C(8.85, 'roar_far', 0.7); C(8.9, 'notif_dark', 0.5);
  C(9.9, 'ui', 0.7); C(9.95, 'levelup', 0.45); C(10.8, 'ui', 0.7); C(10.85, 'spell', 0.35); C(11.6, 'ui', 0.7); C(11.65, 'coin', 0.4); C(12.4, 'swish', 0.3); C(12.6, 'ui_open', 0.7);
  for (let i = 0; i < 5; i++) C(12.9 + i * 0.45, 'ui', 0.5); C(14.7, 'err', 0.6); C(15.55, 'zoom', 0.25);
  C(19.8, 'teleport', 0.8); C(19.85, 'jump', 0.5); C(20.4, 'loading', 0.35, 0, 3.6); C(24.0, 'ding_big', 0.35); C(24.4, 'ui_open', 0.6); C(25.2, 'err', 0.5); C(26.1, 'zoom', 0.3);
  C(27.85, 'magic_gold', 0.9); C(27.9, 'thud_big', 0.7); C(28.0, 'notif_gold', 0.5); C(29.5, 'cheer', 0.4, 0, 2.8); C(32.4, 'sword', 0.9); C(32.45, 'notif_gold', 0.7); C(32.5, 'horn', 0.4);
  C(33.4, 'portal', 0.8); C(33.45, 'spell', 0.6); C(35.7, 'swish', 0.3); C(38.0, 'ui', 0.5); C(40.4, 'ui_open', 0.6); for (let i = 0; i < 4; i++) C(40.65 + i * 0.6, 'ui', 0.45); C(42.5, 'err', 0.5); C(44.45, 'zoom', 0.25);
  C(STEP, 'catapult', 0.9); C(STEP + 0.05, 'jump', 0.6); C(46.45, 'whoosh_big', 0.6); C(46.5, 'wind', 0.5, 0, 4); C(48.25, 'swish', 0.3); C(49.0, 'err', 0.5); C(49.7, 'swish', 0.25);
  C(LAND, 'thud_big', 0.9); C(LAND + 0.05, 'bonk', 0.6); C(LAND + 0.4, 'tweet', 0.35); C(51.0, 'err', 0.4); C(52.8, 'swish', 0.3); C(53.2, 'steps_run', 0.5, 0, 1.0);
  C(LOAD0, 'teleport', 0.9); C(LOAD0 + 0.1, 'loading', 0.4, 0, 1.0); C(BT, 'whoosh_big', 0.6); C(BT + 0.3, 'roar', 1.0); C(BT + 0.3, 'quake', 0.5, 0, 1.6); C(55.7, 'alarm', 0.35, 0, 1.2);
  for (let k = 0; k < 4; k++) C(56.5 + k * 0.75, 'monster_step', 0.55); C(57.0, 'sword', 0.4); C(58.2, 'swish', 0.3);
  C(60.5, 'zoom_hit', 0.5); C(61.8, 'swish', 0.25); C(INV, 'ui_open', 0.8); C(FRZ, 'freeze', 0.9); C(65.55, 'err', 0.8); C(65.8, 'err', 0.8); C(66.05, 'err', 0.8); C(66.3, 'err_big', 1.0);
  C(BLACK, 'power_down', 0.8); C(BLACK + 0.1, 'glitch_loop', 0.5, 0, 1.7); C(67.0, 'zoom', 0.3); C(BGONE - 0.1, 'dissolve', 1.0); C(68.8, 'swish', 0.25); C(69.9, 'coin', 0.35);
  C(SYS0, 'glitch', 0.9); C(SYS0 + 0.1, 'hum', 0.5, 0, 5.6); C(SYS0 + 0.3, 'type', 0.55, 0, 1.4); C(74.6, 'type', 0.55, 0, 1.6); C(74.6, 'sting', 0.5); C(EYE0, 'eye', 0.9); C(EYE0 + 0.4, 'heartbeat', 0.5, 0, 1.6);
  C(BACK, 'glitch', 0.4); C(80.5, 'swish', 0.2); C(81.3, 'swish', 0.2); C(82.3, 'zoom', 0.25); C(ENDT, 'hit', 0.9); C(ENDT + 0.05, 'glitch', 0.7); C(87.0, 'pop', 0.6);
  Mu(0, 'boss'); Mu(2.35, 'silence'); Mu(4.75, 'boss'); Mu(7.2, 'silence'); Mu(8.85, 'chip'); Mu(19.8, 'silence'); Mu(20.4, 'chip'); Mu(27.85, 'adventure'); Mu(35.7, 'chip');
  Mu(STEP, 'chaos'); Mu(LOAD0, 'silence'); Mu(BT, 'boss'); Mu(59.8, 'silence'); Mu(61.8, 'tension_soft'); Mu(FRZ, 'silence'); Mu(BGONE, 'tension_soft'); Mu(SYS0, 'silence'); Mu(EYE0, 'epic_dark'); Mu(BACK, 'tension_soft'); Mu(ENDT, 'tag');
}

export async function init() {
  await K.start(1); S = K.S; mkTracks(); fx();
  K.setEpisode({ stage, shots: mkShots(), env, overlays, end, post: postFX, cues, endT: ENDT, skipSub: (i) => SKIP.has(i) });
}
export function draw(ctx, t) { K.draw(ctx, t); }
