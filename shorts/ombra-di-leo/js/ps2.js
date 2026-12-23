// IL PLAYER SBAGLIATO — EP. 2 «IL BOSS CHE AVEVA PAURA» (PLAYWORLD, 9:16, 30 fps, 90 s)
// Foresta: Nico chiede al drago dove sia un supermercato, il drago scappa urlando · NUOVA MISSIONE: CATTURARE IL BOSS LEGGENDARIO
// (Nico è l'esca) · piazza: Brutus non lo vuole, Luna: livello 999, abilità sconosciute · 3% di sopravvivenza, 97% «Nico fa
// qualcosa di stupido» · arena con fumo e luci rosse: il boss vede Nico... e scappa · nella foresta Nico rimbalza su un albero
// e gli finisce in groppa · il boss si ferma, «Ti avevano cancellato», si dissolve · elenco dei giocatori: Nico non c'è ·
// il viso del boss diventa pixel neri: ACCESSO NEGATO / MEMORIA NON DISPONIBILE / IDENTITÀ SCONOSCIUTA · coordinata nascosta ·
// un sussurro: «Torna al livello zero.»
import * as K from './ps_core.js';
import * as U from './ps_ui.js';
const { pose, faceTo, clamp, ease, lerp, noise, seeded, outlined, W, H, CITY, FOREST, ARENA } = K;
export { W, H }; export const meta = K.meta;
let S;

const F = (x, z) => [FOREST[0] + x, FOREST[2] + z], A_ = (x, z) => [ARENA[0] + x, ARENA[2] + z];
const pathX = (z) => Math.sin((60 - z) / 2.3 * 0.25) * 2.2;
const kf = (keys, t) => { let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1]; if (!b || t <= a[0]) return a.slice(1); if (t >= b[0]) return b.slice(1); const k = ease((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k); };
// ---------------------------------------------------------------- tempi
const SQ = 14.1, AR = 39.4, RUN = 44.9, CH = 54.2, HIT = 54.65, RIDE = 55.1, STOP = 59.2, OFF = 60.8, DIS = 63.9, TEAM = 64.4, BACKB = 74.4, BLK = 79.15, BGONE = 80.0, WH = 86.3, ENDT = 88.0;
// ---------------------------------------------------------------- posizioni
const NF0 = [0.3, -41.5];                  // Nico nella radura (inizio)
const DR = [0, 2.2, -68];                  // drago seduto in fondo alla radura (la testa arriva a z ≈ -52)
const N0 = [0, 6], BR0 = [-2.4, 7.6], LU0 = [2.5, 7.8];          // piazza
const AN = [0, 6], ABR = [-3, 7.5], ALU = [3.1, 7.8], ABOSS0 = [0, -46];   // arena
// boss in fuga nella foresta: corre lungo il sentiero verso -z
const bossZ = (t) => t < CH ? 30 : t < STOP ? lerp(18, -50, clamp((t - CH) / (STOP - CH)) ** 0.92) : -50;

// ---------------------------------------------------------------- pose
const UP = [-0.5, 0, 0];
function bossPose(t) {
  const B2 = S.boss2; if (t < AR || (t > DIS + 0.8 && t < BACKB - 0.6) || t > BGONE + 0.6) { B2.root.visible = false; return null; }
  let x, z, ry, walk, run = 0, crouch = 0, expr = 'angry', aL, aR, head = [0, 0, 0], tremble = 0, glitch = 0;
  if (t < CH) {          // arena
    const p = kf([[AR, 0, -46, 0], [40.4, 0, -24, 0], [41.0, 0, -12, 0], [RUN, 0, -12, 0], [RUN + 0.4, 0, -12, Math.PI], [CH, 0, -60, Math.PI]], t);
    x = ARENA[0] + p[0]; z = ARENA[2] + p[1]; ry = p[2]; const mv = (t > AR && t < 41.0) || t > RUN + 0.3; if (mv) { walk = t * (t > RUN ? 9 : 6); run = t > RUN ? 1 : 0.4; }
    expr = t < 41.0 ? 'roar' : t < 42.6 ? 'shock' : 'scared'; tremble = t > 41.0 && t < RUN ? 0.8 : 0;
    if (t > RUN) { aL = [-2.6 + 0.6 * Math.sin(t * 12), 0, 0.5]; aR = [-2.6 + 0.6 * Math.cos(t * 12), 0, 0.5]; }
    if (t > 41.0 && t < RUN) { aL = [-1.2, 0, 0.3]; aR = [-1.2, 0, 0.3]; head = [0.35, 0, 0]; }
  } else {               // foresta
    const zz = bossZ(t); x = FOREST[0] + pathX(zz); z = FOREST[2] + zz; ry = Math.PI;
    if (t < STOP) { walk = t * 10; run = 1; expr = t < 56.2 ? 'angry' : 'scared'; aL = [-2.2 + 0.6 * Math.sin(t * 12), 0, 0.4]; aR = [-2.2 + 0.6 * Math.cos(t * 12), 0, 0.4]; }
    else { crouch = 0.45 * ease(clamp((t - STOP) / 0.6)); expr = t < 62.6 ? 'scared' : 'serious'; head = [0.45, 0, 0]; glitch = clamp((t - STOP) / 4.6) * 0.3; tremble = 0.4; aL = [-0.4, 0, 0.3]; aR = [-0.4, 0, 0.3]; }
    if (t > BACKB - 0.6) { expr = 'serious'; glitch = t < BLK ? 0.3 : 1; tremble = 0.6; }
  }
  let vis = true;
  if (t > DIS - 0.1 && t < DIS + 0.8) vis = K.glitchVis(B2.root, t, DIS, 0.6, 'out');
  else if (t > BACKB - 0.6 && t < BACKB + 0.5) vis = K.glitchVis(B2.root, t, BACKB - 0.4, 0.7, 'in');
  else if (t > BGONE - 0.2) vis = K.glitchVis(B2.root, t, BGONE - 0.1, 0.5, 'out');
  if (!vis) return null;
  K.poseMonster(B2, { t, x, z, ry, walk, run, crouch, expr, mouth: K.mouth(t, 'boss'), aL, aR, head, tremble, glitch });
  return { x, z, ry };
}
function stage(t) {
  const bp = bossPose(t);
  const forest1 = t < SQ, city = t >= SQ && t < AR, arena = t >= AR && t < CH, chase = t >= CH;
  // ---------------- NICO
  if (forest1) {
    const p = F(...NF0); const ov = K.acts([
      [0, 0.4, (t) => ({ walk: t * 4.5, z: p[1] - t * 1.2 })],
      [0.4, 2.7, (t) => ({ expr: 'smile', aL: [-2.5 + 0.3 * Math.sin(t * 9), 0, 0.4], head: [-0.25, 0, 0], z: p[1] - 0.5 })],
      [2.7, 4.5, (t, u) => ({ expr: 'shock', squash: u < 0.3 ? 0.15 : 0, z: p[1] - 0.5, head: [-0.4, 0, 0], aR: [-0.8, 0, -0.2] })],
      [4.5, 6.5, { expr: 'sad', z: p[1] - 0.5, ry: 0.5, aR: [-0.8, 0, -0.1] }],
      [6.5, 11.2, { expr: 'neutral', z: p[1] - 0.5, ry: 0.6 }],
      [11.2, 12.4, (t, u) => ({ expr: 'happy', z: p[1] - 0.5, ry: 0.5, y: Math.max(0, Math.sin(clamp(u / 0.5) * Math.PI) * 0.6), aL: [-2.8, 0, 0.3], aR: [-2.8, 0, 0.3] })],
      [12.4, 13.9, { expr: 'smile', z: p[1] - 0.5, ry: 0.5 }],
      [13.9, SQ, { expr: 'shock', z: p[1] - 0.5, ry: 0.5 }],
    ], t);
    pose(S.nico, Object.assign({ t, x: p[0], y: 0, z: p[1], ry: Math.PI, expr: 'neutral', mouth: K.mouth(t, 'nico') }, ov));
    S.apple.visible = t > 4.4 && t < 11.2; S.bite.visible = true;
  } else if (city) {
    pose(S.nico, Object.assign({ t, x: N0[0], y: 0, z: N0[1], ry: 0, expr: 'neutral', mouth: K.mouth(t, 'nico') }, K.acts([
      [SQ, 18.4, { expr: 'worry', ry: -0.5, head: [0, -0.2, 0] }],
      [18.4, 20.9, (t) => ({ expr: 'grin', ry: -0.3, aL: [-0.5, 0, 0.9], aR: [-0.5, 0, 0.9], head: [0, 0, 0.12 * Math.sin(t * 2)] })],
      [20.9, 29.5, { expr: 'neutral', ry: 0.45 }],
      [29.5, 34.1, { expr: 'pale', ry: 0.4 }],
      [34.1, 36.3, { expr: 'smile', ry: 0.2, aR: [-1.4, 0, -0.3] }],
      [36.3, AR, { expr: 'angry', ry: 0.4 }],
    ], t))); S.apple.visible = false;
  } else if (arena) {
    const runK = clamp((t - 51.6) / 2.6); const z = AN[1] - runK * 30;
    pose(S.nico, Object.assign({ t, x: AN[0], y: 0, z, ry: Math.PI, expr: 'neutral', mouth: K.mouth(t, 'nico') }, K.acts([
      [AR, 41.0, { expr: 'smile' }], [41.0, 42.8, { expr: 'neutral', head: [-0.4, 0, 0] }],
      [42.8, RUN, (t) => ({ expr: 'smile', head: [-0.35, 0, 0], aR: [-2.2, 0.3 * Math.sin(t * 9), -0.6] })],
      [RUN, 51.6, { expr: 'shock', head: [-0.2, 0, 0] }],
      [51.6, CH, (t) => ({ expr: 'laugh', walk: t * 9, run: 1, aL: [-2.8, 0, 0.3] })],
    ], t))); S.apple.visible = false;
  } else {
    if (t < HIT) { const k = clamp((t - CH) / (HIT - CH)); pose(S.nico, { t, x: FOREST[0] + 3.0, z: FOREST[2] + lerp(26, 15.2, k), ry: Math.PI, walk: t * 12, run: 1, expr: 'laugh', mouth: 0 }); }
    else if (t < RIDE) { const k = clamp((t - HIT) / (RIDE - HIT)); const bz = bossZ(RIDE), tx = FOREST[0] + pathX(bz), tz = FOREST[2] + bz - 1.2;
      pose(S.nico, { t, x: lerp(FOREST[0] + 3.0, tx, k), y: Math.sin(k * Math.PI) * 4 + k * 6.3, z: lerp(FOREST[2] + 15.2, tz, k), ry: Math.PI, expr: 'shock', pitch: -k * 6.28, aL: [-2.8, 0, 0.6], aR: [-2.8, 0, 0.6], squash: k < 0.15 ? 0.3 : 0 }); }
    else if (t < OFF && bp) { const off = Math.sin(t * 18) * 0.12; const k = t > STOP ? ease(clamp((t - STOP) / 0.6)) : 0;
      pose(S.nico, { t, x: bp.x + off * 0.3, y: 6.3 - k * 2.0 + Math.abs(Math.sin(t * 10)) * (t < STOP ? 0.35 : 0), z: bp.z - 1.2 * Math.cos(bp.ry) + 0.4, ry: bp.ry, sit: 1, sitDrop: 0.5, expr: t < 56.2 ? 'laugh' : t < STOP ? 'angry' : 'shock', mouth: K.mouth(t, 'nico'), aL: t < STOP ? [-2.6, 0, 0.5 + off] : [-1.0, 0, 0.3], aR: t < STOP ? [-2.6, 0, 0.5 - off] : [-1.0, 0, 0.3], roll: off }); }
    else { const k = clamp((t - OFF) / 0.5); const g = F(1.2, -56.8);
      const base = t < OFF + 0.5 ? { x: lerp(FOREST[0] + pathX(-50), g[0], k), y: Math.max(0, 4.3 * (1 - k) + Math.sin(k * Math.PI) * 1.5), z: lerp(FOREST[2] - 50 + 0.4, g[1], k), ry: 0, expr: 'shock' } : { x: g[0], y: 0, z: g[1], ry: 0 };
      pose(S.nico, Object.assign({ t, expr: 'worry', mouth: K.mouth(t, 'nico') }, base, K.acts([
        [OFF + 0.5, DIS, { expr: 'worry', head: [-0.45, 0, 0] }],
        [DIS, TEAM + 0.3, (t, u) => ({ expr: 'shock', head: [-0.3, 0, 0], squash: u < 0.3 ? 0.15 : 0 })],
        [TEAM + 0.3, 68.6, { expr: 'worry', ry: -0.6 }],
        [68.6, 70.2, { expr: 'angry', ry: -0.5, aL: [-1.2, 0, 0.4], aR: [-1.2, 0, 0.4] }],
        [70.2, BACKB, { expr: 'sad', ry: -0.3 }],
        [BACKB, BGONE + 0.3, { expr: 'shock', head: [-0.45, 0, 0], ry: 0 }],
        [BGONE + 0.3, 90, { expr: 'worry', ry: 0.6, head: [0, 0.2, 0] }],
      ], t))); }
    S.apple.visible = false;
  }
  // ---------------- PIXEL
  {
    let vis = true, x, y = 2.15, z, ry = 0, size = 1;
    if (forest1) { vis = t > 6.5; const p = F(...NF0); const k = ease(clamp((t - 6.5) / 0.8)); x = p[0] + 1.25; y = lerp(8, 2.3, k); z = p[1] - 0.2; ry = -0.5; }
    else if (city) { x = N0[0] + 1.0; y = 2.45; z = N0[1] - 0.5; ry = 0.2; }
    else if (arena) { const runK = clamp((t - 51.6) / 2.6); x = AN[0] + 1.3; z = AN[1] + 0.3 - runK * 26; ry = Math.PI + (t > 46.8 && t < 51.6 ? 0.6 : 0); }
    else { vis = t > TEAM; const g = F(1.2, -56.8); x = g[0] + 1.3; z = g[1] + 0.3; ry = t > 80 ? 0.5 : -0.5; size = t < TEAM + 0.3 ? ease(clamp((t - TEAM) / 0.3)) : 1; }
    K.posePixel(S.pixel, { t, x, y, z, ry, visible: vis, size, expr: t < 8.2 ? 'happy' : t < 12.4 ? 'neutral' : t < 14.1 ? 'flat' : t < 29.5 ? 'neutral' : t < 39.4 ? 'flat' : t < 51.6 ? 'scan' : t < 74.5 ? 'scan' : t < 80 ? 'shock' : 'alarm', mouth: K.mouth(t, 'pixel') });
  }
  // ---------------- BRUTUS e LUNA
  if (city) {
    pose(S.brutus, Object.assign({ t, x: BR0[0], z: BR0[1], ry: faceTo(BR0, N0), expr: 'angry', mouth: K.mouth(t, 'brutus'), aL: [-1.3, 0.9, 0.2], aR: [-1.3, -0.9, 0.2] }, K.acts([[16.4, 18.4, { aR: [-1.6, 0.4, -0.2], aL: [-1.3, 0.9, 0.2] }], [20.9, AR, { expr: 'neutral', ry: faceTo(BR0, LU0) }]], t)));
    pose(S.luna, Object.assign({ t, x: LU0[0], z: LU0[1], ry: faceTo(LU0, N0), expr: 'neutral', mouth: K.mouth(t, 'luna'), aL: [-0.5, 0, 0.1] }, K.acts([[20.9, 29.5, (t) => ({ expr: 'worry', aR: [-2.0, 0, -0.5], head: [0.1, 0, 0.1] })], [36.3, AR, { expr: 'smile', head: [0, 0, 0.15] }]], t)));
    S.brutus.root.visible = S.luna.root.visible = true; S.bigSword.visible = false; S.bSword.visible = true;
  } else if (arena) {
    const runK = clamp((t - 51.6) / 2.6);
    pose(S.brutus, Object.assign({ t, x: ABR[0], z: ABR[1] - runK * 20, ry: Math.PI, expr: 'angry', mouth: K.mouth(t, 'brutus'), aR: [-2.4, 0, -0.3] }, K.acts([[44.7, CH, { expr: 'shock', aR: [-0.6, 0, -0.2] }], [51.6, CH, (t) => ({ walk: t * 8, run: 1 })]], t)));
    pose(S.luna, Object.assign({ t, x: ALU[0], z: ALU[1] - runK * 20, ry: Math.PI, expr: 'angry', mouth: K.mouth(t, 'luna'), aL: [-2.3, 0, 0.2] }, K.acts([[44.7, CH, { expr: 'shock', aL: [-0.6, 0, 0.1] }], [51.6, CH, (t) => ({ walk: t * 8, run: 1 })]], t)));
    S.brutus.root.visible = S.luna.root.visible = true; S.bigSword.visible = t < 44.7; S.bSword.visible = !S.bigSword.visible;
  } else if (chase && t > TEAM) {
    const b = F(-2.4, -54.0), l = F(-3.4, -57.6), g = F(1.2, -56.8);
    pose(S.brutus, Object.assign({ t, x: b[0], z: b[1], ry: faceTo(b, g), expr: 'worry', mouth: K.mouth(t, 'brutus') }, K.acts([[BACKB, BGONE + 0.4, { expr: 'shock', ry: Math.PI * 0.75 }]], t)));
    pose(S.luna, Object.assign({ t, x: l[0], z: l[1], ry: faceTo(l, g), expr: 'worry', mouth: K.mouth(t, 'luna'), aL: [-0.6, 0, 0.1] }, K.acts([[TEAM + 0.3, 68.6, { aR: [-1.9, 0, -0.4], expr: 'worry' }], [BACKB, BGONE + 0.4, { expr: 'shock', ry: Math.PI * 0.6 }]], t)));
    S.brutus.root.visible = S.luna.root.visible = true; S.bigSword.visible = false; S.bSword.visible = true;
  } else S.brutus.root.visible = S.luna.root.visible = false;
  // ---------------- DRAGO (scappa dalla radura)
  if (forest1 && t < 6.5) { const lift = clamp((t - 3.7) / 2.8); const D = [DR[0] + lift * 6, DR[1] + lift * lift * 40, DR[2] - lift * 30];
    K.poseDragon2(S.dragon, { t, x: FOREST[0] + D[0], y: D[1], z: FOREST[2] + D[2], ry: 0 + lift * 0.4, pitch: -lift * 0.5, flap: t > 3.7 ? 7 : 0.6, jaw: t > 2.86 && t < 3.8 ? 0.25 + 0.4 * K.mouth(t, 'boss') : 0.04, neckUp: t < 2.8 ? -1.2 : 1, headPitch: t < 2.8 ? 0.35 : -0.2 }); }
  else S.dragon.root.visible = false;
  S.dragon2.root.visible = false; S.boss1.root.visible = false; S.twin.root.visible = false;
  S.players.forEach((A, i) => { if (!city || i >= 14) { A.root.visible = false; return; } const a = i / 14 * Math.PI * 2, r = 11 + (i % 3) * 1.5, x = Math.sin(a) * r, z = 6 + Math.cos(a) * r; pose(A, { t, x, z, ry: faceTo([x, z], [0, 6]), expr: i % 3 ? 'smile' : 'neutral' }); });
  // ---------------- luci
  for (const L of ['redL', 'goldL', 'purL', 'whiteL', 'cyanL']) S[L].intensity = 0;
  if (arena) { S.redL.position.set(ARENA[0], 6, ARENA[2] - 8); S.redL.intensity = 24 * (0.75 + 0.25 * noise(t * 6)); }
  if (chase && t > DIS) { const g = F(1.2, -56.8); S.purL.position.set(g[0], 4, g[1] - 4); S.purL.intensity = 22; if (t > BACKB - 0.6 && t < BGONE + 0.4) { S.redL.position.set(g[0] - 1, 5, g[1] - 6); S.redL.intensity = 35 * (0.6 + 0.4 * noise(t * 9)); } S.whiteL.position.set(g[0] + 1, 3, g[1] + 4); S.whiteL.intensity = t > BGONE ? 18 : 6; }
}

// ---------------------------------------------------------------- atmosfera
const EK = [[0, 'forest'], [SQ - 0.01, 'forest'], [SQ, 'playday'], [AR - 0.01, 'playday'], [AR, 'arena'], [CH - 0.01, 'arena'], [CH, 'forest'], [DIS, 'forest'], [DIS + 1.5, 'battle'], [BLK, 'battle'], [BLK + 0.7, 'blackout'], [90, 'blackout']];
const env = (t, c) => K.envAt(EK, t);

// ---------------------------------------------------------------- inquadrature
const dHead = () => { S.dragon.root.updateMatrixWorld(true); return S.dragon.head.getWorldPosition(new K.THREE.Vector3()); };
const PH = () => { const p = S.pixel.root.position; return [p.x, p.y + 0.05, p.z]; };
const pixCU = (o = {}) => { const h = PH(), ry = S.pixel.root.rotation.y + (o.ang ?? 0), d = o.d ?? 1.7; return { pos: [h[0] + Math.sin(ry) * d, h[1] + (o.up ?? 0.05), h[2] + Math.cos(ry) * d], look: [h[0], h[1] + (o.ly ?? 0), h[2]], fov: o.fov ?? 36 }; };
const bossCU = (o = {}) => { const h = K.headOf(S.boss2, 0.3), ry = S.boss2.root.rotation.y + (o.ang ?? 0), d = o.d ?? 7; return { pos: [h[0] + Math.sin(ry) * d, h[1] + (o.up ?? -0.6), h[2] + Math.cos(ry) * d], look: [h[0], h[1] + (o.ly ?? 0), h[2]], fov: o.fov ?? 36 }; };
const mkShots = () => {
  const N = S.nico, BRU = S.brutus, LU = S.luna;
  const duo = (d, ang = 0) => { const a = K.headOf(N), b = PH(), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.3, (a[2] + b[2]) / 2]; const ry = N.root.rotation.y + ang; return { pos: [m[0] + Math.sin(ry) * d, m[1] + 0.15, m[2] + Math.cos(ry) * d], look: m, fov: 44 }; };
  const f = (x, y, z) => [FOREST[0] + x, y, FOREST[2] + z], ar = (x, y, z) => [ARENA[0] + x, y, ARENA[2] + z];
  return [
    // radura: il drago e il supermercato
    [0, (t, u) => ({ pos: f(1.6, 0.9, -36.5 + u * 0.6), look: f(0, 10.5, -60), fov: 62 })],
    [1.2, (t, u) => ({ ...K.CU(N, { d: 2.5, fov: 38, ang: 0.25 }) })],
    [2.7, (t, u) => { const h = dHead(); return { pos: [h.x + 2.0, h.y - 0.6, h.z + 9], look: [h.x, h.y, h.z], fov: K.zoom(u, 46, 36, 0.2), shake: 0.25 }; }],
    [3.9, (t, u) => ({ pos: f(-4, 1.2, -36), look: f(2, 10 + u * 8, -66), fov: 62, shake: 0.2 })],
    [4.5, (t, u) => ({ ...K.CU(N, { d: 2.4, fov: 38, ang: 0.35 }) })],
    [6.5, (t, u) => duo(3.8, 0.3)],
    [8.2, (t, u) => ({ ...pixCU({ d: 1.8, ang: 0.15 }) })],
    [11.2, (t, u) => ({ ...K.CU(N, { d: 2.6, fov: 40, ang: 0.2 }) })],
    [12.4, (t, u) => ({ ...pixCU({ d: 1.7, ang: -0.1 }) })],
    [13.85, (t, u) => ({ ...K.CU(N, { d: 2.3, fov: K.zoom(u, 40, 30, 0.12), ang: 0.3 }) })],
    // piazza
    [SQ, (t, u) => ({ ...K.CU(BRU, { d: 3.6, dy: -0.25, up: -0.4, ly: 0.2, fov: 40, ang: 0.75 }) })],
    [16.4, (t, u) => ({ pos: [-0.2, 2.0, 11.8], look: [-1.1, 1.6, 6.8], fov: 42 })],
    [18.4, (t, u) => ({ ...K.CU(N, { d: 2.5, fov: 38, ang: 0.1 }) })],
    [20.9, (t, u) => ({ ...K.CU(LU, { d: 2.6, fov: 38, ang: -0.55 }) })],
    [24.0, (t, u) => ({ pos: [0.6, 2.4, 16 - u * 0.4], look: [0, 1.6, 7], fov: 40 })],
    [29.4, (t, u) => ({ ...pixCU({ d: 2.0, ang: 0.2, ly: 0.3 }) })],
    [34.1, (t, u) => ({ ...K.CU(N, { d: 2.4, fov: 38, ang: 0.4 }) })],
    [36.3, (t, u) => ({ ...pixCU({ d: 2.0 - u * 0.1, ang: 0.3, ly: 0.3 }) })],
    [38.7, (t, u) => ({ ...K.CU(N, { d: 2.2, fov: K.zoom(u, 40, 32, 0.15), ang: 0.4 }) })],
    // arena
    [AR, (t, u) => ({ ...K.CU(BRU, { d: 3.0, dy: -0.15, fov: 42 }), shake: 0.1 })],
    [40.3, (t, u) => ({ pos: ar(2.5, 1.2, 14), look: ar(0, 6, -20), fov: 54, shake: 0.35 })],
    [41.0, (t, u) => ({ ...bossCU({ d: 10, fov: K.zoom(u, 42, 34, 0.25) }) })],
    [42.8, (t, u) => ({ ...K.CU(N, { d: 2.4, up: 0.2, fov: 38 }) })],
    [44.7, (t, u) => ({ ...K.CU(BRU, { d: 3.4, dy: -0.15, fov: 42, ang: 0.35 }) })],
    [46.8, (t, u) => ({ pos: ar(-2, 2.0, 12), look: ar(0, 4, -24 - u * 6), fov: 50 })],
    [49.0, (t, u) => ({ ...pixCU({ d: 1.8, ang: 0.1 }) })],
    [51.6, (t, u) => { const p = N.root.position; return { pos: [p.x + 1.4, 1.6, p.z - 3.2], look: [p.x, 1.4, p.z], fov: 46, shake: 0.12 }; }],
    // foresta: il rimbalzo e la cavalcata
    [CH, (t, u) => ({ pos: f(12, 2.5, 3), look: f(2, 3.2, 15), fov: 60 })],
    [55.3, (t, u) => ({ ...bossCU({ d: 8.5, fov: 40 }), shake: 0.25 })],
    [56.2, (t, u) => { const p = N.root.position; return { pos: [p.x + 2.0, p.y + 1.6, p.z - 2.6], look: [p.x, p.y + 0.6, p.z], fov: 44, shake: 0.2 }; }],
    [58.2, (t, u) => ({ pos: f(9, 2.2, -64), look: f(0, 3.5, -52), fov: 50 })],
    [59.4, (t, u) => ({ ...bossCU({ d: 11, up: -1.2, ly: -0.4, fov: 38 }) })],
    [61.4, (t, u) => ({ ...K.CU(N, { d: 2.4, up: 0.15, fov: 38 }) })],
    [62.6, (t, u) => ({ ...bossCU({ d: 10.5 - u * 0.6, up: -1.2, ly: -0.4, fov: 36 }) })],
    [DIS, (t, u) => ({ pos: f(6, 2.0, -64), look: f(0, 3.5, -51), fov: 54 })],
    [TEAM + 0.2, (t, u) => ({ ...K.CU(LU, { d: 3.0, dy: -0.1, fov: 40 }) })],
    [68.6, (t, u) => ({ ...K.CU(N, { d: 2.4, fov: 38, ang: -0.3 }) })],
    [70.2, (t, u) => ({ ...pixCU({ d: 1.8 }) })],
    [BACKB, (t, u) => ({ pos: f(5, 1.6, -64), look: f(0, 4, -51), fov: 54, shake: 0.1 })],
    [74.85, (t, u) => ({ ...bossCU({ d: 11, up: -1.2, ly: -0.4, fov: 36 }) })],
    [76.5, (t, u) => ({ ...K.CU(N, { d: 2.4, up: 0.15, fov: 36 }) })],
    [76.9, (t, u) => ({ ...bossCU({ d: 10.5 - u * 0.6, up: -1.2, ly: -0.4, fov: 34 }) })],
    [BGONE, (t, u) => ({ ...pixCU({ d: 1.8, ang: 0.2 }) })],
    [83.35, (t, u) => ({ ...K.CU(N, { d: 2.3, fov: 34, ang: -0.6 }) })],
    [83.8, (t, u) => ({ ...pixCU({ d: 1.7, ang: 0.2 }) })],
    [WH, (t, u) => ({ ...K.CU(N, { d: 2.2 - u * 0.2, fov: 34, ang: -0.6 }) })],
  ];
};

// ---------------------------------------------------------------- sovrimpressioni
const PLAYERS = ['DragoBlu56', 'Mago_Ale9', 'Ghost93', 'SpadaLesta', 'Kira779', 'BRUTUS', 'LUNA', 'Fenrir49', 'Tuono4', 'Sole29', 'Lupo32', 'NoobMaster'];
function playerList(ctx, t, t0, t1) {
  if (t < t0 || t > t1) return; const k = ease(clamp((t - t0) / 0.2)), a = clamp((t1 - t) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 760); ctx.scale(k, k);
  const w = 760, h = 900; ctx.fillStyle = 'rgba(6,8,16,0.9)'; K.rr(ctx, -w / 2, -h / 2, w, h, 30); ctx.fill(); ctx.strokeStyle = '#5ff0ff'; ctx.lineWidth = 6; K.rr(ctx, -w / 2, -h / 2, w, h, 30); ctx.stroke();
  outlined(ctx, 'GIOCATORI ONLINE', 0, -h / 2 + 84, '64px Luckiest', '#5ff0ff', 10);
  const u = t - t0; PLAYERS.forEach((n, i) => { if (u < 0.2 + i * 0.12) return; const y = -h / 2 + 160 + i * 52; ctx.textAlign = 'left'; ctx.font = '800 38px Mont'; ctx.fillStyle = '#5ee05a'; ctx.beginPath(); ctx.arc(-w / 2 + 60, y - 12, 9, 0, 6.283); ctx.fill(); ctx.fillStyle = n === 'BRUTUS' ? '#ffd84a' : n === 'LUNA' ? '#c79bff' : '#ffffff'; ctx.fillText(n, -w / 2 + 86, y); });
  if (u > 2.0) { const kk = ease(clamp((u - 2.0) / 0.2)); ctx.save(); ctx.globalAlpha = kk; ctx.fillStyle = 'rgba(255,40,60,0.18)'; K.rr(ctx, -w / 2 + 30, h / 2 - 120, w - 60, 90, 18); ctx.fill(); ctx.font = '900 42px Mont'; ctx.textAlign = 'center'; ctx.fillStyle = '#ff4a4a'; ctx.fillText('CERCA «NICO»: 0 RISULTATI', 0, h / 2 - 62); ctx.restore(); }
  ctx.restore();
}
function bigPct(ctx, t, t0, t1, txt, col, sub) {
  if (t < t0 || t > t1) return; const k = ease(clamp((t - t0) / 0.15)), pul = 1 + 0.03 * Math.sin((t - t0) * 10);
  ctx.save(); ctx.translate(W / 2, 520); ctx.rotate(-0.05); ctx.scale(k * pul, k * pul); outlined(ctx, txt, 0, 0, '260px Luckiest', col, 28); if (sub) { sub.forEach((s, i) => outlined(ctx, s, 0, 110 + i * 78, '66px Luckiest', '#ffffff', 14)); } ctx.restore();
}
function overlays(ctx, t) {
  if (t >= ENDT) return;
  const dark = t > WH;
  if (!dark) {
    if (S.brutus.root.visible) U.tag(ctx, U.headTop(S.brutus, 0.9), 'BRUTUS', 99, { col: '#ffd84a', hp: 1 });
    if (S.luna.root.visible) U.tag(ctx, U.headTop(S.luna, 1.25), 'LUNA', 72, { col: '#c79bff', hp: 1 });
    U.tag(ctx, U.headTop(S.nico, 0.75), 'NICO', t > DIS ? '???' : 1, { col: '#ff9a3a', hp: 1, size: 1.1 });
    if (S.boss2.root.visible) U.tag(ctx, U.headTop(S.boss2, 2.6), 'BOSS LEGGENDARIO', t > BLK ? 'ERR' : 999, { col: '#ff6a4a', hp: t > STOP ? 0.15 : 1, size: 3.0, lvCol: '#ff4a4a' });
    if (S.dragon.root.visible) { const h = dHead(); U.tag(ctx, [h.x, h.y + 3.5, h.z], 'DRAGO ROSSO', 120, { col: '#ff6a4a', hp: 1, size: 2.4 }); }
    U.hud(ctx, t, { lv: t > DIS ? '???' : '1', goal: t < 8.3 ? 'Trova un supermercato' : t < BACKB ? 'Cattura il boss leggendario' : '???', glitch: t > BLK && t < BGONE + 0.3 ? 1 : 0, items: ['apple', 'fish', '', '', '', ''], xp: 0.03,
      dots: t > AR && t < CH ? [[0, -50, '#ff4a4a'], [-30, 20, '#ffd60a'], [30, 22, '#c79bff']] : undefined });
  }
  K.badge(ctx, t, 2);
  // radura
  U.notif(ctx, t, 3.75, 5.2, { type: 'sys', head: 'DRAGO ROSSO', text: 'HA ABBANDONATO\nLA PARTITA', y: 600, fs: 70 });
  U.notif(ctx, t, 8.25, 11.0, { type: 'mission', head: 'NUOVA MISSIONE', text: 'CATTURARE IL BOSS\nLEGGENDARIO', y: 600, fs: 72 });
  U.toast(ctx, t, 12.9, 14.05, 'RUOLO ASSEGNATO: ESCA', { icon: '!', col: '#ff9a3a' });
  // piazza
  U.statCard(ctx, t, 24.1, 29.4, { title: 'BOSS LEGGENDARIO', col: '#ff4a4a', y: 700, tfs: 62, rows: [['LIVELLO', '999', '#ff4a4a'], ['ABILITÀ', '???', '#ffd60a'], ['DEBOLEZZE', '???', '#ffd60a'], ['ORIGINE', 'DATI MANCANTI', '#ff4a4a']], d0: 0.6, dt: 0.9, fs: 54 });
  bigPct(ctx, t, 31.6, 34.1, '3%', '#ff4a4a', ['SOPRAVVIVENZA']);
  bigPct(ctx, t, 35.0, 39.3, '97%', '#ffd60a', t > 37.2 ? ['NICO FA QUALCOSA', 'DI STUPIDO'] : ['???']);
  // arena
  U.notif(ctx, t, 40.4, 41.0, { type: 'error', head: 'ATTENZIONE', text: 'BOSS IN ARRIVO', y: 560, fs: 84 });
  U.notif(ctx, t, 46.9, 49.0, { type: 'error', head: 'EVENTO RARO', text: 'IL BOSS STA\nSCAPPANDO', y: 600, fs: 80 });
  U.toast(ctx, t, 49.2, 51.5, 'LV 999 IN FUGA DA LV 1', { icon: '!', col: '#ffd60a' });
  U.toast(ctx, t, 52.2, 54.1, 'REPUTAZIONE +1', { icon: '★', col: '#5ee05a' });
  if (t > HIT && t < RIDE + 0.3) { const k = ease(clamp((t - HIT) / 0.12)); ctx.save(); ctx.translate(W / 2, 620); ctx.rotate(0.08); ctx.scale(k, k); outlined(ctx, 'BOING!', 0, 0, '170px Luckiest', '#ffd60a', 24); ctx.restore(); }
  U.toast(ctx, t, 55.3, 58.1, 'NUOVA CAVALCATURA?', { icon: '?', col: '#5ff0ff' });
  // dissoluzione, elenco, viso nero
  playerList(ctx, t, 65.0, 68.6);
  U.toast(ctx, t, 71.6, 74.4, 'DATI DI NICO: 0 RISULTATI', { icon: '!', col: '#ff4a4a' });
  U.errStack(ctx, t, [{ t: BLK + 0.05, text: 'ACCESSO NEGATO' }, { t: BLK + 0.3, text: 'MEMORIA NON DISPONIBILE', fs: 52 }, { t: BLK + 0.55, text: 'IDENTITÀ SCONOSCIUTA', fs: 56 }], BGONE + 0.9, { y: 560 });
  U.worldMap(ctx, t, 81.0, WH, { y: 760, reveal: 1.4 });
  // il sussurro
  if (dark) { ctx.save(); ctx.globalAlpha = clamp((t - WH) / 0.25) * 0.86; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
    if (t > 86.6) { const n = Math.floor(clamp((t - 86.6) / 1.1) * 21), s = 'TORNA AL LIVELLO ZERO'.slice(0, n); const j = (seeded(Math.floor(t * 24))() - 0.5) * 8; ctx.save(); ctx.globalCompositeOperation = 'lighter'; outlined(ctx, s, W / 2 + j + 4, 760, '92px Luckiest', '#7a0000', 1); ctx.restore(); outlined(ctx, s, W / 2 + j, 760, '92px Luckiest', '#ff2a2a', 6); } }
}
function end(ctx, t) {
  if (t < ENDT) return; ctx.fillStyle = '#05050a'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp((t - ENDT - 0.05) / 0.3)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + (t - ENDT < 0.4 ? (seeded(Math.floor(t * 30))() - 0.5) * 14 : 0), 700); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
  outlined(ctx, 'IL PROSSIMO', 0, -110, '118px Luckiest', '#ffffff', 20); outlined(ctx, 'LIVELLO', 0, 30, '170px Luckiest', '#ff3a3a', 24); outlined(ctx, 'NON DOVREBBE', 0, 170, '110px Luckiest', '#ffffff', 20); outlined(ctx, 'ESISTERE.', 0, 290, '110px Luckiest', '#ffffff', 20); ctx.restore();
  if (t > 89.0) { const kk = ease(clamp((t - 89) / 0.2)); ctx.save(); ctx.translate(W / 2, 1480); ctx.rotate(-0.05); ctx.scale(0.4 + 0.6 * kk, 0.4 + 0.6 * kk); ctx.fillStyle = '#ff7a1a'; K.rr(ctx, -330, -90, 660, 150, 40); ctx.fill(); outlined(ctx, 'EPISODIO 3 →', 0, 20, '90px Luckiest', '#ffffff', 10); ctx.restore(); }
  K.glitch2D(ctx, t, t - ENDT < 0.35 ? 0.8 : 0);
}
const postFX = (t) => ({
  vig: t > AR && t < CH ? 0.36 : t > DIS ? 0.38 : 0.2,
  flash: t > DIS && t < DIS + 0.3 ? 0.6 * (1 - (t - DIS) / 0.3) : t > TEAM && t < TEAM + 0.2 ? 0.4 : t > 8.25 && t < 8.45 ? 0.3 : t > HIT && t < HIT + 0.1 ? 0.3 : 0,
  flashCol: t > DIS - 1 && t < TEAM + 1 ? '#e0b0ff' : '#ffffff',
  glitch: t < 0.3 ? 0.6 * (1 - t / 0.3) : (t > BLK && t < BGONE + 0.4) ? 0.9 : (t > DIS - 0.1 && t < DIS + 0.5) ? 0.6 : (t > BACKB - 0.5 && t < BACKB + 0.3) ? 0.6 : t > 81.0 && t < 81.2 ? 0.5 : t > WH && t < WH + 0.2 ? 0.8 : 0,
  black: 0,
});
// ---------------------------------------------------------------- bursts e suoni
function fx() {
  K.burst(3.8, [FOREST[0], 0.3, FOREST[2] - 66], { n: 90, col: ['#5a8a3a', '#7ab04a', '#3a6a2a'], spd: 9, up: 3, grav: 3, life: 1.6, size: 0.3, ring: false, glow: 0 });
  K.burst(6.6, [FOREST[0] + 1.5, 3.0, FOREST[2] - 41.7], { n: 36, col: ['#5ff0ff', '#ffffff'], spd: 3, up: 1, grav: 1, life: 0.7, size: 0.1, ring: false });
  K.burst(11.25, [FOREST[0] + 0.3, 2.2, FOREST[2] - 42], { n: 70, col: ['#ffd60a', '#ff4ab0', '#5ff0ff', '#7dff6a'], spd: 5, up: 4, grav: 4, life: 1.3, size: 0.14, ring: false, glow: 0 });
  K.burst(40.2, [ARENA[0], 1, ARENA[2] - 28], { n: 120, col: ['#4a4048', '#6a5a60', '#2a2028'], spd: 6, up: 2, grav: -0.5, life: 2.2, size: 0.6, ring: false, glow: 0 });
  K.burst(40.4, [ARENA[0], 0.2, ARENA[2] - 24], { n: 60, col: ['#ff4a2a', '#ffd84a'], spd: 7, up: 2, grav: 4, life: 1.0, size: 0.25, ringY: 0.1, ringR: 6 });
  K.burst(HIT, [FOREST[0] + 3.0, 2.0, FOREST[2] + 14.8], { n: 50, col: ['#5a8a3a', '#7ab04a'], spd: 5, up: 2, grav: 4, life: 1.0, size: 0.2, ring: false, glow: 0 });
  K.burst(STOP, [FOREST[0], 0.2, FOREST[2] - 50], { n: 80, col: ['#a89a88', '#8a7a6a'], spd: 7, up: 1.5, grav: 4, life: 1.2, size: 0.35, ringY: 0.05, ringR: 5, glow: 0 });
  K.pix(DIS, 0.6, [FOREST[0] + pathX(-50), 4.2, FOREST[2] - 50, 4.4, 8.4, 3.2], { n: 1100, size: 0.3, spd: 5, life: 1.6, cols: ['#2a1a24', '#7a1a1a', '#ff4a2a', '#f2c230'] });
  K.pix(BACKB - 0.4, 0.7, [FOREST[0] + pathX(-50), 4.2, FOREST[2] - 50, 4.4, 8.4, 3.2], { n: 600, size: 0.25, spd: 3, life: 1.0, mode: 'in', cols: ['#2a1a24', '#7a1a1a', '#000000'] });
  K.pix(BGONE - 0.1, 0.5, [FOREST[0] + pathX(-50), 4.2, FOREST[2] - 50, 4.4, 8.4, 3.2], { n: 900, size: 0.3, spd: 4, life: 1.4, cols: ['#000000', '#1a0a10', '#ff2a3a'] });
  K.burst(TEAM, [FOREST[0] - 2.9, 1, FOREST[2] - 55.8], { n: 70, col: ['#c79bff', '#ffd84a', '#ffffff'], spd: 4, up: 2, grav: 1, life: 1.0, size: 0.16, ringY: 0.1, ringR: 3 });
}
function cues() {
  const { C, Mu } = K;
  C(0, 'amb_forest', 0.4, 0, 14); C(0.1, 'steps_leaves', 0.3, 0, 0.5); C(0.2, 'pop_small', 0.3); C(1.2, 'swish', 0.3); C(2.7, 'zoom', 0.3); C(2.85, 'roar', 0.55); C(3.7, 'wings', 0.7, 0, 2.5); C(3.75, 'whoosh_big', 0.7); C(3.8, 'notif_dark', 0.5);
  C(4.5, 'swish', 0.25); C(6.5, 'teleport', 0.6); C(8.25, 'notif_gold', 0.8); C(8.3, 'levelup', 0.4); C(11.2, 'confetti', 0.5); C(11.25, 'coin', 0.4); C(12.4, 'swish', 0.25); C(12.9, 'err', 0.6); C(13.85, 'zoom_hit', 0.5);
  C(SQ, 'whoosh', 0.4); C(SQ, 'amb_village', 0.3, 0, AR - SQ); C(16.4, 'swish', 0.25); C(18.4, 'swish', 0.25); C(20.9, 'swish', 0.25); C(24.1, 'ui_open', 0.6); for (let i = 0; i < 4; i++) C(24.7 + i * 0.9, 'ui', 0.5); C(27.4, 'err', 0.5);
  C(29.4, 'swish', 0.25); C(29.6, 'loading', 0.35, 0, 1.8); C(31.6, 'err_big', 0.7); C(34.1, 'swish', 0.25); C(35.0, 'ding_big', 0.5); C(37.2, 'boing', 0.5); C(38.7, 'zoom_hit', 0.45);
  C(AR, 'horn', 0.5); C(AR, 'cheer', 0.35, 0, 2); C(40.2, 'gate', 0.6); C(40.3, 'roar', 1.0); C(40.4, 'quake', 0.5, 0, 1.2); C(40.4, 'alarm', 0.3, 0, 0.6); C(41.0, 'zoom_hit', 0.4); C(42.8, 'swish', 0.25); C(44.7, 'swish', 0.25);
  for (let k = 0; k < 7; k++) C(RUN + 0.3 + k * 0.33, 'monster_step', 0.4); C(46.9, 'err', 0.6); C(47.0, 'crowd_panic', 0.3, 0, 2.5); C(49.0, 'swish', 0.25); C(49.2, 'notif', 0.4); C(51.6, 'steps_run', 0.4, 0, 2.6); C(52.2, 'coin', 0.4);
  C(CH, 'whoosh', 0.5); for (let k = 0; k < 12; k++) C(CH + k * 0.42, 'monster_step', 0.35); C(HIT, 'boing', 0.9); C(HIT + 0.02, 'bonk', 0.5); C(HIT + 0.05, 'jump', 0.5); C(RIDE, 'thud', 0.6); C(55.3, 'swish', 0.25); C(56.2, 'wind', 0.4, 0, 2);
  C(STOP, 'thud_big', 0.8); C(STOP + 0.1, 'rumble', 0.4, 0, 1.0); C(59.4, 'glitch_loop', 0.3, 0, 4.4); C(DIS, 'dissolve', 1.0); C(TEAM, 'teleport', 0.6); C(65.0, 'ui_open', 0.6); for (let i = 0; i < 12; i++) C(65.2 + i * 0.12, 'ui', 0.3); C(67.0, 'err', 0.7);
  C(68.6, 'swish', 0.25); C(71.6, 'err', 0.5); C(BACKB - 0.4, 'glitch', 0.8); C(BACKB, 'hum', 0.35, 0, 5); C(76.5, 'zoom', 0.25); C(BLK, 'err_big', 1.0); C(BLK + 0.3, 'err', 0.7); C(BLK + 0.55, 'err', 0.7); C(BGONE - 0.1, 'dissolve', 0.8);
  C(80.1, 'notif_dark', 0.6); C(81.0, 'ui_open', 0.6); C(82.4, 'sting', 0.5); C(83.35, 'zoom', 0.25); C(WH, 'power_down', 0.6); C(86.6, 'whisper', 0.5, 0, 1.4); C(ENDT, 'hit', 0.9); C(ENDT + 0.05, 'glitch', 0.7); C(89.0, 'pop', 0.6);
  Mu(0, 'chip'); Mu(2.7, 'silence'); Mu(4.5, 'chip'); Mu(13.85, 'silence'); Mu(SQ, 'chip'); Mu(31.6, 'silence'); Mu(34.1, 'chip'); Mu(AR, 'boss'); Mu(40.9, 'silence'); Mu(42.8, 'tension_soft'); Mu(RUN, 'chaos'); Mu(STOP, 'silence'); Mu(59.4, 'tension_soft'); Mu(DIS, 'silence'); Mu(TEAM, 'tension_soft'); Mu(BACKB, 'epic_dark'); Mu(BLK, 'silence'); Mu(BGONE, 'tension'); Mu(WH, 'silence'); Mu(ENDT, 'tag');
}

export async function init() {
  await K.start(2); S = K.S; fx();
  K.setEpisode({ stage, shots: mkShots(), env, overlays, end, post: postFX, cues, endT: ENDT });
}
export function draw(ctx, t) { K.draw(ctx, t); }
