// IL PLAYER SBAGLIATO — EP. 3 «IL LIVELLO CHE NON ESISTE» (PLAYWORLD, 9:16, 30 fps, 90 s)
// Nico precipita in un vuoto nero pieno di frammenti di mappe («Quello con scritto NON PREMERE») e attraversa una porta gigante ·
// LIVELLO SCONOSCIUTO: città sotterranea abbandonata, case sospese, statue, schermi rotti · Luna arriva da un portale ·
// il muro dei profili cancellati: NICO – PLAYER ORIGINALE / STATO: ELIMINATO / DATA DI ELIMINAZIONE: NON DISPONIBILE ·
// la porta di metallo: ACCESSO CONSENTITO SOLO AL PLAYER ORIGINALE · mostro? tesoro? pizza? · la mano sulla porta, i simboli
// si accendono, la porta si apre · stanza bianca: una figura seduta davanti a un monitor, con la voce di Nico · si gira... nero ·
// DUE SESSIONI ATTIVE / PLAYER 1: NICO / PLAYER 2: NICO · «Nico... abbiamo un problema.» «Solo uno?»
import * as K from './ps_core.js';
import * as U from './ps_ui.js';
const { pose, faceTo, clamp, ease, lerp, noise, seeded, outlined, W, H, ABYSS, UNDER } = K;
export { W, H }; export const meta = K.meta;
let S;

const Uz = (x, z) => [UNDER[0] + x, UNDER[2] + z];
// ---------------------------------------------------------------- tempi
const DOOR = 9.45, LANDT = 10.0, PORT = 23.2, WALL = 31.5, LIGHT = 51.6, DOORS = 52.6, WALK = 67.6, HAND = 69.0, SHAKE = 70.0, OPEN = 71.5, WROOM = 74.9, TURN = 80.2, CUT = 81.3, BACKW = 84.7, ENDT = 88.0;
// ---------------------------------------------------------------- posizioni
const L0 = [0, 6], LU_A = [-2.6, 3.6];                         // atterraggio, Luna dal portale
const WN = [-20.5, -43.5], WL = [-23.5, -45.0];               // davanti al muro dei nomi (Nico, Luna)
const DN = [18, -41], DL = [15.2, -40.2], DH = [18, -50.4];   // davanti alla porta; DH = dove Nico appoggia la mano
const RN = [17.0, -55.8], RL = [14.8, -54.6];                 // ingresso della stanza bianca (sedia a z ≈ -66.4)
const fallY = (t) => 30 - (t / DOOR) * 125;

// ---------------------------------------------------------------- pose
function stage(t) {
  S.abyssBits.forEach((m) => { m.rotation.x = t * m.userData.spin[0]; m.rotation.y = t * m.userData.spin[1]; });
  S.glitchTex.offset.set((Math.floor(t * 8) * 0.37) % 1, (Math.floor(t * 5) * 0.21) % 1);
  S.tiles[0].emissiveIntensity = 0.7 + 0.25 * Math.sin(t * 2.3); S.tiles[1].emissiveIntensity = 0.45 + 0.15 * Math.sin(t * 2.3 + 1);
  const sym = t < HAND ? 0.25 : t < HAND + 1.2 ? lerp(0.25, 3.2, ease((t - HAND) / 1.2)) : 3.2 + 0.4 * Math.sin(t * 9); S.symMat.emissiveIntensity = sym;
  const op = ease(clamp((t - OPEN) / 3.2)); S.leaves.forEach((g, i) => { g.position.x = (i ? 1 : -1) * (3 + op * 6.2); });
  const quake = t > SHAKE && t < OPEN + 3.2 ? 0.035 * Math.sin(t * 47) : 0;
  const fall = t < LANDT;
  // ---------------- NICO
  if (fall) {
    const y = fallY(Math.min(t, DOOR + 0.5)) ; const sp = t * 1.3;
    if (t < DOOR + 0.02) pose(S.nico, { t, x: ABYSS[0], y, z: ABYSS[2], ry: sp, pitch: 0.5 + 0.4 * Math.sin(t * 1.7), roll: 0.3 * Math.sin(t * 2.1), expr: t > 8.4 ? 'angry' : 'shock', mouth: K.mouth(t, 'nico'), aL: [-2.6 + 0.6 * Math.sin(t * 10), 0, 0.9], aR: [-2.6 + 0.6 * Math.cos(t * 10), 0, 0.9], lL: 0.6 * Math.sin(t * 8), lR: -0.6 * Math.sin(t * 8) });
    else { const d = t - DOOR, yy = Math.max(0, 6 - 0.5 * 40 * d * d * 4); pose(S.nico, { t, x: UNDER[0] + L0[0], y: yy, z: UNDER[2] + L0[1], ry: Math.PI, expr: 'shock', aL: [-2.8, 0, 0.6], aR: [-2.8, 0, 0.6] }); }
  } else {
    let p = L0, ry = Math.PI, base = {};
    if (t >= WALL - 0.1 && t < LIGHT + 1.0) { p = WN; ry = faceTo(WN, [-21, -50]); }
    if (t >= LIGHT + 1.0) { p = DN; ry = Math.PI; }
    if (t >= WALK) { const k = clamp((t - WALK) / (HAND - WALK - 0.2)); p = [lerp(DN[0], DH[0], k), lerp(DN[1], DH[1] + 1.3, k)]; ry = Math.PI; if (k < 1) base = { walk: t * 6 }; }
    if (t >= WROOM) { p = RN; ry = Math.PI; }
    const ov = K.acts([
      [LANDT, 11.6, (t, u) => ({ squash: u < 0.5 ? 0.3 * Math.exp(-u * 7) : 0, expr: 'pale', kneel: u < 0.9 ? 0.6 : 0 })],
      [11.6, 13.0, { expr: 'shock', head: [-0.2, 0.3, 0] }],
      [13.0, 15.7, { expr: 'worry', ry: Math.PI - 0.5 }],
      [15.7, 17.6, { expr: 'smile', ry: Math.PI - 0.5 }],
      [17.6, 19.1, { expr: 'pale', ry: Math.PI - 0.5 }],
      [19.1, 22.6, (t) => ({ expr: 'grin', ry: Math.PI - 0.4, aL: [-0.4, 0, 0.9], aR: [-0.4, 0, 0.9] })],
      [22.6, 25.7, { expr: 'shock', ry: faceTo(L0, LU_A) }],
      [25.7, 29.8, (t) => ({ expr: 'smile', ry: faceTo(L0, LU_A), aR: [-1.4, 0, -0.4] })],
      [29.8, WALL - 0.1, { expr: 'neutral', ry: Math.PI + 0.6 }],
      [WALL, 36.0, { expr: 'neutral', head: [-0.25, 0, 0] }],
      [36.0, 40.2, { expr: 'pale', head: [-0.3, 0, 0] }],
      [40.2, 43.4, { expr: 'shock', aL: [-1.4, 0, 0.3], aR: [-1.4, 0, 0.3] }],
      [43.4, 46.6, { expr: 'worry', ry: faceTo(WN, [-19.2, -43.0]) + Math.PI * 0.1 }],
      [46.6, 49.2, { expr: 'grin', aR: [-1.6, 0, -0.5], ry: faceTo(WN, [-19.2, -43.0]) }],
      [49.2, LIGHT, { expr: 'sad', ry: faceTo(WN, [-19.2, -43.0]) }],
      [LIGHT, LIGHT + 1.0, { expr: 'shock', ry: faceTo(WN, [18, -50]) }],
      [DOORS, 55.0, { expr: 'shock', head: [-0.35, 0, 0] }],
      [55.0, 56.5, { expr: 'worry', ry: Math.PI + 0.6 }],
      [56.5, 58.5, { expr: 'worry', ry: Math.PI - 0.5 }],
      [58.5, 60.3, { expr: 'pale', ry: Math.PI - 0.5 }],
      [60.3, 61.8, { expr: 'smile', ry: Math.PI - 0.5 }],
      [61.8, 63.8, { expr: 'sad', ry: Math.PI - 0.5 }],
      [63.8, 65.4, (t) => ({ expr: 'happy', ry: Math.PI - 0.5, aL: [-1.8, 0, 0.6], aR: [-1.8, 0, 0.6] })],
      [65.4, WALK, { expr: 'neutral', ry: Math.PI - 0.5 }],
      [HAND - 0.25, WROOM, (t, u) => ({ expr: t < SHAKE ? 'worry' : 'shock', aR: [-1.65, 0, 0.0], head: [t > OPEN ? -0.2 : 0, 0, 0], roll: quake * 3 })],
      [WROOM, 78.0, { expr: 'shock' }],
      [78.0, 80.2, { expr: 'worry', aL: [-0.4, 0, 0.3] }],
      [80.2, CUT, { expr: 'pale' }],
      [BACKW, 87.0, { expr: 'pale', ry: Math.PI + 0.6 }],
      [87.0, 90, { expr: 'neutral', ry: Math.PI + 0.6 }],
    ], t);
    pose(S.nico, Object.assign({ t, x: UNDER[0] + p[0], y: 0, z: UNDER[2] + p[1], ry, expr: 'neutral', mouth: K.mouth(t, 'nico') }, base, ov));
  }
  S.apple.visible = false;
  // ---------------- PIXEL
  { let x, y = 2.3, z, ry = Math.PI;
    if (fall && t < DOOR) { x = ABYSS[0] + 1.6 + Math.sin(t * 0.8) * 0.3; y = fallY(t) + 0.8 + Math.sin(t * 1.3) * 0.4; z = ABYSS[2] + 0.6; ry = -0.7; }
    else if (fall) { x = UNDER[0] + 1.4; y = 2.3 + Math.max(0, (LANDT - t) * 8); z = UNDER[2] + 6.4; ry = -2.6; }
    else { let p = [L0[0] + 1.4, L0[1] + 0.3]; ry = -2.6;
      if (t >= 13.0 && t < WALL) ry = -0.5;
      if (t >= WALL - 0.1) { p = [WN[0] + 1.4, WN[1] + 0.6]; ry = -0.6; }
      if (t >= LIGHT + 1.0) { p = [DN[0] + 1.5, DN[1] + 0.5]; ry = -0.5; }
      if (t >= WALK) { p = [DN[0] + 1.6, DN[1] - 4]; ry = Math.PI; }
      if (t >= WROOM) { p = [RN[0] + 1.4, RN[1] + 0.4]; ry = t > BACKW ? -0.6 : Math.PI; }
      x = UNDER[0] + p[0]; z = UNDER[2] + p[1]; }
    K.posePixel(S.pixel, { t, x, y, z, ry, expr: t < 10 ? 'flat' : t < 13 ? 'shock' : t < 17.6 ? 'scan' : t < 19.1 ? 'flat' : t < 43.4 ? 'neutral' : t < 49.2 ? 'scan' : t < 52 ? 'flat' : t < WALK ? 'flat' : t < BACKW ? 'shock' : 'alarm', mouth: K.mouth(t, 'pixel') }); }
  // ---------------- LUNA
  if (t > PORT + 0.1) { let p = LU_A, ry = faceTo(LU_A, L0);
    if (t >= 29.8) { const k = clamp((t - 29.8) / 1.7); p = [lerp(LU_A[0], LU_A[0] - 3, k), lerp(LU_A[1], LU_A[1] - 3, k)]; ry = Math.PI + 0.6; }
    if (t >= WALL - 0.1) { p = WL; ry = t < 33.6 ? faceTo(WL, [WN[0] + 4, WN[1] + 5]) : faceTo(WL, [-23, -50]); }
    if (t >= LIGHT + 1.0) { p = DL; ry = faceTo(DL, DN); }
    if (t >= WALK) { p = DL; ry = Math.PI; }
    if (t >= WROOM) { p = RL; ry = Math.PI; }
    pose(S.luna, Object.assign({ t, x: UNDER[0] + p[0], z: UNDER[2] + p[1], ry, expr: 'neutral', mouth: K.mouth(t, 'luna'), aL: [-0.5, 0, 0.1], walk: t >= 29.8 && t < 31.5 ? t * 6 : undefined }, K.acts([
      [PORT, 25.7, (t, u) => ({ expr: 'shock', y: Math.max(0, 1.2 * (1 - u / 0.4)), aL: [-2.6, 0, 0.3] })],
      [25.7, 29.8, { expr: 'smile', head: [0, 0, 0.12] }],
      [WALL, 33.6, { expr: 'worry', aR: [-1.6, 0.4, -0.3] }],
      [33.6, LIGHT, { expr: 'worry' }],
      [LIGHT, LIGHT + 1.0, { expr: 'shock', ry: faceTo(WL, [18, -50]) }],
      [55.0, 56.5, { expr: 'neutral', aR: [-1.5, 0.3, -0.3] }],
      [SHAKE, WROOM, { expr: 'shock', roll: quake * 3 }],
      [WROOM, 90, { expr: 'shock' }],
    ], t))); S.luna.root.visible = true;
  } else S.luna.root.visible = false;
  // ---------------- la figura (seduta, di spalle — il viso non si vede mai)
  if (t > OPEN && t < CUT + 0.05 || t > BACKW) { const turn = t > TURN && t < CUT + 0.05 ? 0.55 * ease(clamp((t - TURN) / (CUT - TURN))) : 0;
    S.chair2.rotation.y = turn; const c = Uz(18, -66.4); pose(S.twin, { t, x: c[0], y: 0.18, z: c[1] - 0.1, ry: Math.PI + turn, sit: 1, sitDrop: 0.35, expr: 'neutral', mouth: 0, aL: [-1.2, 0, 0.1], aR: [-1.2, 0, -0.1], head: [0.1, 0, 0] });
    S.twin.root.visible = true; } else { S.twin.root.visible = false; S.chair2.rotation.y = 0; }
  S.brutus.root.visible = false; S.boss1.root.visible = false; S.boss2.root.visible = false; S.dragon.root.visible = false; S.dragon2.root.visible = false; S.players.forEach(A => A.root.visible = false);
  // ---------------- luci
  for (const L of ['redL', 'goldL', 'purL', 'whiteL', 'cyanL']) S[L].intensity = 0;
  if (fall && t < DOOR) { S.cyanL.position.set(ABYSS[0] + 1, fallY(t) - 4, ABYSS[2] + 2); S.cyanL.intensity = 18 + 40 * clamp((t - 7.5) / 2); S.whiteL.position.set(ABYSS[0] + 2, fallY(t) + 3, ABYSS[2] + 4); S.whiteL.intensity = 10; }
  else { S.cyanL.position.set(UNDER[0], 3, UNDER[2] + 6); S.cyanL.intensity = 14;
    if (t > PORT - 0.3 && t < PORT + 1.6) { S.purL.position.set(UNDER[0] + LU_A[0], 2, UNDER[2] + LU_A[1]); S.purL.intensity = 30 * (1 - clamp((t - PORT - 0.2) / 1.4)); }
    if (t > WALL - 0.2 && t < LIGHT + 1.0) { S.redL.position.set(UNDER[0] - 21, 6, UNDER[2] - 44); S.redL.intensity = 10; S.cyanL.position.set(UNDER[0] - 22, 4, UNDER[2] - 42); }
    if (t > LIGHT) { const k = ease(clamp((t - LIGHT) / 0.3)); S.whiteL.position.set(UNDER[0] + 18, 9, UNDER[2] - 46); S.whiteL.intensity = k * (t < OPEN ? 24 : 24 + 60 * ease(clamp((t - OPEN) / 3))); S.cyanL.position.set(UNDER[0] + 18, 6, UNDER[2] - 47); S.cyanL.intensity = t > HAND ? 10 + 40 * clamp((t - HAND) / 1.2) : 8; }
    if (t > WROOM) { S.whiteL.position.set(UNDER[0] + 18, 10, UNDER[2] - 58); S.whiteL.intensity = 30; S.cyanL.intensity = 0; } }
  S.quake = quake;
}

// ---------------------------------------------------------------- atmosfera
const EK = [[0, 'abyss'], [DOOR + 0.05, 'abyss'], [DOOR + 0.1, 'under'], [90, 'under']];
const env = (t, c) => (c.pos[2] < UNDER[2] - 51.2 && c.pos[0] > UNDER[0] + 7.2 && t > OPEN) ? K.ENV.white : K.envAt(EK, t);

// ---------------------------------------------------------------- inquadrature
const PH = () => { const p = S.pixel.root.position; return [p.x, p.y + 0.05, p.z]; };
const pixCU = (o = {}) => { const h = PH(), ry = S.pixel.root.rotation.y + (o.ang ?? 0), d = o.d ?? 1.7; return { pos: [h[0] + Math.sin(ry) * d, h[1] + (o.up ?? 0.05), h[2] + Math.cos(ry) * d], look: [h[0], h[1] + (o.ly ?? 0), h[2]], fov: o.fov ?? 36 }; };
const mkShots = () => {
  const N = S.nico, LU = S.luna;
  const u3 = (x, y, z) => [UNDER[0] + x, y, UNDER[2] + z];
  const nf = () => S.nico.root.position;
  return [
    // la caduta
    [0, (t, u) => { const p = nf(), h = K.headOf(N); return { pos: [h[0] + 1.8, h[1] - 3.4, h[2] + 2.6], look: h, fov: 52, shake: 0.2, roll: 0.15 * Math.sin(t) }; }],
    [2.2, (t, u) => ({ ...pixCU({ d: 1.9, ang: 0.2, ly: 0.2 }), shake: 0.1 })],
    [4.5, (t, u) => { const h = K.headOf(N); return { pos: [h[0] - 1.3, h[1] - 0.7, h[2] + 1.9], look: h, fov: 48, shake: 0.2, roll: -0.1 }; }],
    [5.8, (t, u) => ({ ...pixCU({ d: 1.9, ang: -0.2, ly: 0.35 }), shake: 0.1 })],
    [8.3, (t, u) => { const h = K.headOf(N); return { pos: [h[0] + 1.9, h[1] - 0.9, h[2] + 1.6], look: h, fov: 46, shake: 0.25 }; }],
    [DOOR - 0.25, (t, u) => ({ pos: [ABYSS[0] + 3, -101, ABYSS[2] + 9], look: [ABYSS[0], -94, ABYSS[2]], fov: 62, shake: 0.2 })],
    // LIVELLO SCONOSCIUTO
    [LANDT - 0.02, (t, u) => ({ pos: u3(1.6, 0.6, 10.5), look: u3(0, 1.2, 5.5), fov: 48, shake: u < 0.4 ? 0.35 : 0 })],
    [11.6, (t, u) => ({ pos: u3(2.5, 1.6 + u * 2.4, 12.5), look: u3(-2, 5 + u * 1.5, -30), fov: 58 })],
    [13.0, (t, u) => ({ ...pixCU({ d: 1.8 }) })],
    [15.7, (t, u) => ({ ...K.CU(N, { d: 2.5, fov: 38, ang: 0.1 }) })],
    [17.6, (t, u) => ({ ...pixCU({ d: 1.7, ang: 0.15 }) })],
    [19.1, (t, u) => ({ ...K.CU(N, { d: 2.5, fov: 38, ang: 0.2 }) })],
    [22.6, (t, u) => ({ pos: u3(4.5, 1.8, 9.5), look: u3(-2.2, 1.6, 3.4), fov: 46 })],
    [23.6, (t, u) => ({ ...K.CU(LU, { d: 2.6, fov: 38 }) })],
    [25.7, (t, u) => ({ ...K.CU(N, { d: 2.5, fov: 38, ang: 0.2 }) })],
    [29.8, (t, u) => ({ pos: u3(-6 - u * 1.5, 4.5, 2), look: u3(-16, 6, -40), fov: 54 })],
    // il muro dei nomi
    [WALL, (t, u) => ({ ...K.MS(LU, { d: 4.6, fov: 44, ang: -0.55 }) })],
    [33.6, (t, u) => ({ pos: u3(-14 - u * 1.2, 2.2 + u * 0.8, -28 - u * 3), look: u3(-23, 9, -50), fov: 56 })],
    [36.0, (t, u) => ({ pos: u3(-22.0, 8.4, -42.8 + u * 0.15), look: u3(-22.0, 8.4, -50), fov: K.zoom(u, 46, 30, 0.6) })],
    [40.2, (t, u) => ({ ...K.CU(N, { d: 2.5, fov: 38 }) })],
    [43.4, (t, u) => ({ ...pixCU({ d: 1.8 }) })],
    [46.6, (t, u) => ({ ...K.CU(N, { d: 2.4, fov: 38, ang: -0.2 }) })],
    [49.2, (t, u) => ({ ...pixCU({ d: 1.7, ang: 0.1 }) })],
    [LIGHT, (t, u) => ({ pos: u3(-24, 2.0, -38), look: u3(18, 5, -50), fov: 50 })],
    // la porta
    [DOORS, (t, u) => ({ pos: u3(19.5, 0.8, -30 - u * 1.2), look: u3(18, 9, -50), fov: 56 })],
    [55.0, (t, u) => ({ ...K.CU(LU, { d: 2.6, fov: 38, ang: 0.3 }) })],
    [56.5, (t, u) => ({ ...K.CU(N, { d: 2.5, fov: 38, ang: 0.2 }) })],
    [58.5, (t, u) => ({ ...pixCU({ d: 1.8, ang: -0.3 }) })],
    [60.3, (t, u) => ({ ...K.CU(N, { d: 2.4, fov: 36, ang: 0.2 }) })],
    [61.8, (t, u) => ({ ...pixCU({ d: 1.7, ang: -0.3 }) })],
    [63.8, (t, u) => ({ ...K.CU(N, { d: 2.4, fov: K.zoom(u, 38, 32, 0.2), ang: 0.2 }) })],
    [65.4, (t, u) => ({ ...pixCU({ d: 1.8, ang: -0.3 }) })],
    [WALK, (t, u) => { const p = nf(); return { pos: [p.x + 1.2, 2.2, p.z + 4.2], look: [UNDER[0] + 18, 3.5, UNDER[2] - 50], fov: 50 }; }],
    [HAND, (t, u) => ({ pos: u3(19.6, 1.9, -46.6), look: u3(18.2, 1.8, -49.4), fov: 46 })],
    [SHAKE, (t, u) => ({ pos: u3(23, 1.2, -36), look: u3(18, 6.5, -50), fov: 54, shake: 0.35 })],
    [OPEN, (t, u) => ({ pos: u3(17.4, 1.5, -33 + u * 0.8), look: u3(18, 4, -55), fov: 50, shake: u < 1.5 ? 0.15 : 0 })],
    // la stanza bianca
    [WROOM, (t, u) => ({ pos: u3(16.4, 2.6, -52.5 - u * 0.25), look: u3(18, 2.2, -68), fov: 46 })],
    [78.0, (t, u) => ({ ...K.CU(N, { d: 2.4, fov: 38, ang: 0.15 }) })],
    [TURN, (t, u) => ({ pos: u3(18.6, 2.3, -61.2), look: u3(18, 1.9, -66.6), fov: K.zoom(u, 40, 34, 1.0) })],
    [CUT, (t, u) => ({ pos: u3(18.6, 2.3, -61.2), look: u3(18, 1.9, -66.6), fov: 34 })],
    [BACKW, (t, u) => ({ ...pixCU({ d: 1.8, ang: 0.1 }) })],
    [87.0, (t, u) => ({ ...K.CU(N, { d: 2.4, fov: 36, ang: 0.4 }) })],
  ];
};

// ---------------------------------------------------------------- sovrimpressioni
function button(ctx, t, t0, t1) {     // il pulsante «NON PREMERE» (ricordo)
  if (t < t0 || t > t1) return; const k = ease(clamp((t - t0) / 0.18)), a = clamp((t1 - t) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 700); ctx.rotate(0.05); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(6,8,16,0.86)'; K.rr(ctx, -360, -300, 720, 600, 40); ctx.fill(); ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 8; K.rr(ctx, -360, -300, 720, 600, 40); ctx.stroke();
  ctx.fillStyle = '#5a5a60'; ctx.beginPath(); ctx.ellipse(0, 90, 220, 70, 0, 0, 6.283); ctx.fill(); const pr = t > t0 + 1.2 ? 18 : 0;
  ctx.fillStyle = '#a01010'; ctx.beginPath(); ctx.ellipse(0, 50 + pr, 160, 50, 0, 0, 6.283); ctx.fill(); ctx.fillRect(-160, -20 + pr, 320, 70); ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.ellipse(0, -20 + pr, 160, 50, 0, 0, 6.283); ctx.fill();
  outlined(ctx, 'NON PREMERE', 0, -170, '92px Luckiest', '#ffffff', 16);
  if (t > t0 + 1.2) { ctx.save(); ctx.rotate(-0.15); outlined(ctx, 'CLICK!', 150, 230, '80px Luckiest', '#ffd60a', 14); ctx.restore(); }
  ctx.restore();
}
function pizza(ctx, t, t0, t1) {
  if (t < t0 || t > t1) return; const k = ease(clamp((t - t0) / 0.2)), a = clamp((t1 - t) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W - 250, 560); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.ellipse(0, 0, 170, 140, 0, 0, 6.283); ctx.fill(); for (const [x, y, r] of [[-120, 150, 26], [-170, 210, 16]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); }
  ctx.save(); ctx.rotate(-0.3); ctx.fillStyle = '#e8b050'; ctx.beginPath(); ctx.moveTo(0, -95); ctx.lineTo(80, 80); ctx.lineTo(-80, 80); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d23a2a'; ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(64, 66); ctx.lineTo(-64, 66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f8e8a0'; for (const [x, y] of [[-10, 0], [20, 40], [-30, 45], [5, -35]]) { ctx.beginPath(); ctx.arc(x, y, 13, 0, 6.283); ctx.fill(); } ctx.fillStyle = '#c8823a'; ctx.fillRect(-84, 72, 168, 22); ctx.restore(); ctx.restore();
}
function wallText(ctx, t) {
  if (t < 36.2 || t > 40.2) return; const a = clamp((40.2 - t) / 0.2);
  const rows = [['NICO – PLAYER ORIGINALE', '#ff9a3a', 36.2, 72], ['STATO: ELIMINATO', '#ff3a3a', 37.2, 84], ['DATA DI ELIMINAZIONE:', '#ffffff', 38.2, 60], ['NON DISPONIBILE', '#ff3a3a', 38.5, 72]];
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.55)'; K.rr(ctx, 60, 1060, W - 120, 470, 30); ctx.fill(); ctx.strokeStyle = '#ff3a3a'; ctx.lineWidth = 5; K.rr(ctx, 60, 1060, W - 120, 470, 30); ctx.stroke();
  rows.forEach(([s, c, t0, fs], i) => { if (t < t0) return; const n = Math.floor(clamp((t - t0) / Math.max(0.3, s.length * 0.03)) * s.length); const j = t - t0 < 0.25 ? (seeded(Math.floor(t * 30) + i)() - 0.5) * 10 : 0; outlined(ctx, s.slice(0, n), W / 2 + j, 1160 + i * 110 - (i === 3 ? 30 : 0), `${fs}px Luckiest`, c, 12); });
  ctx.restore();
}
function overlays(ctx, t) {
  if (t >= ENDT) return;
  const black = t > CUT && t < BACKW;
  if (!black) {
    if (S.luna.root.visible) U.tag(ctx, U.headTop(S.luna, 1.25), 'LUNA', 72, { col: '#c79bff', hp: 1 });
    if (t > LANDT) U.tag(ctx, U.headTop(S.nico, 0.75), 'NICO', t > 40.2 ? '???' : 1, { col: '#ff9a3a', hp: 1, size: 1.1 });
    if (S.twin.root.visible && t > WROOM) U.tag(ctx, U.headTop(S.twin, 0.9), 'NICO', '???', { col: '#ff3a3a', size: 1.2 });
    U.hud(ctx, t, { lv: t > 40.2 ? '???' : '1', goal: t < LANDT ? 'NON PREMERE' : t < DOORS ? 'Zona: ???' : t < OPEN ? 'Apri la porta' : '???', glitch: t < 0.4 ? 1 : (t > OPEN && t < OPEN + 0.3) ? 0.6 : 0, items: ['apple', 'fish', '', '', '', ''], xp: 0.03, map: t > LANDT,
      dots: [], hp: t < LANDT ? 1 : t < LANDT + 0.4 ? 0.6 : 0.6 });
  }
  K.badge(ctx, t, 3);
  button(ctx, t, 6.4, 8.25);
  U.notif(ctx, t, 8.5, 9.4, { type: 'sys', head: 'SFIDA', text: 'ACCETTATA?', y: 560, fs: 80 });
  if (t > 10.3 && t < 12.9) { const k = ease(clamp((t - 10.3) / 0.2)), a = clamp((12.9 - t) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 + (t < 10.7 ? (seeded(Math.floor(t * 30))() - 0.5) * 16 : 0), 600); ctx.scale(k, k); outlined(ctx, 'LIVELLO', 0, -40, '120px Luckiest', '#ffffff', 20); outlined(ctx, 'SCONOSCIUTO', 0, 100, '130px Luckiest', '#5ff0ff', 22); ctx.restore(); }
  U.toast(ctx, t, 13.4, 15.6, 'MAPPA: ZONA NON TROVATA', { icon: '!', col: '#ff4a4a' });
  U.toast(ctx, t, 18.0, 19.1, 'STATO: VIVO (FORSE)', { icon: '?', col: '#ffd60a' });
  U.toast(ctx, t, PORT, 25.0, 'LUNA SI È UNITA', { icon: '★', col: '#c79bff' });
  U.toast(ctx, t, 27.6, 29.7, 'SERVIZIO CLIENTI: OFFLINE', { icon: '!', col: '#ff4a4a' });
  wallText(ctx, t);
  U.toast(ctx, t, 49.6, 51.6, 'PROBLEMA INFORMATICO RILEVATO', { icon: '!', col: '#ff4a4a' });
  U.notif(ctx, t, DOORS + 0.3, 55.0, { type: 'dark', head: 'ACCESSO', text: 'CONSENTITO SOLO AL\nPLAYER ORIGINALE', y: 600, fs: 72 });
  pizza(ctx, t, 63.9, 65.4);
  U.toast(ctx, t, 65.6, 67.5, 'DATI PIZZA: INSUFFICIENTI', { icon: '?', col: '#ffd60a' });
  U.toast(ctx, t, HAND + 0.3, SHAKE + 1.2, 'PLAYER ORIGINALE RICONOSCIUTO', { icon: '●', col: '#5ff0ff' });
  if (black) U.sessions(ctx, t, CUT + 0.25, { y: 620 });
  if (black && t < CUT + 0.25) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
}
function end(ctx, t) {
  if (t < ENDT) return; ctx.fillStyle = '#05050a'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = clamp((t - ENDT) / 0.2); ctx.font = '900 40px Mont'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillText('FINE EPISODIO', W / 2, 420); ctx.restore();
  const k = ease(clamp((t - ENDT - 0.25) / 0.3)); ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 760); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
  outlined(ctx, 'CHI STA', 0, -110, '140px Luckiest', '#ffffff', 22); outlined(ctx, 'GIOCANDO', 0, 40, '150px Luckiest', '#ff3a3a', 24); outlined(ctx, 'AL POSTO TUO?', 0, 190, '120px Luckiest', '#ffffff', 20); ctx.restore();
  if (t > 89.0) { const kk = ease(clamp((t - 89) / 0.2)); ctx.save(); ctx.translate(W / 2, 1460); ctx.rotate(-0.05); ctx.scale(0.4 + 0.6 * kk, 0.4 + 0.6 * kk); ctx.fillStyle = '#ff7a1a'; K.rr(ctx, -330, -90, 660, 150, 40); ctx.fill(); outlined(ctx, 'EPISODIO 4 →', 0, 20, '90px Luckiest', '#ffffff', 10); ctx.restore(); }
  K.glitch2D(ctx, t, t - ENDT < 0.3 ? 0.7 : 0);
}
const postFX = (t) => ({
  vig: t < LANDT ? 0.42 : 0.32,
  flash: t > DOOR - 0.05 && t < DOOR + 0.35 ? 1 - (t - DOOR + 0.05) / 0.4 : t > PORT && t < PORT + 0.25 ? 0.5 : t > LIGHT && t < LIGHT + 0.2 ? 0.4 : t > HAND && t < HAND + 0.25 ? 0.4 : t > OPEN + 2.2 && t < WROOM ? 0.8 * clamp((t - OPEN - 2.2) / 1.2) : t > WROOM && t < WROOM + 0.3 ? 0.8 * (1 - (t - WROOM) / 0.3) : 0,
  flashCol: t > PORT - 1 && t < PORT + 1 ? '#e0b0ff' : t < 11 ? '#c8f8ff' : '#ffffff',
  glitch: t < 0.35 ? 0.7 : (t > 36.2 && t < 36.5) || (t > 37.2 && t < 37.4) ? 0.5 : t > CUT - 0.1 && t < CUT + 0.25 ? 1 : t > CUT + 1.7 && t < CUT + 2.1 ? 0.6 : 0,
  black: 0,
});
// ---------------------------------------------------------------- bursts e suoni
function fx() {
  K.burst(LANDT, [UNDER[0] + L0[0], 0.2, UNDER[2] + L0[1]], { n: 70, col: ['#5ff0ff', '#ffffff', '#3ad8ff'], spd: 6, up: 1.5, grav: 4, life: 1.0, size: 0.2, ringY: 0.15, ringR: 5 });
  K.burst(PORT, [UNDER[0] + LU_A[0], 1.2, UNDER[2] + LU_A[1]], { n: 110, col: ['#c79bff', '#ff6ad8', '#ffffff'], spd: 5, up: 2, grav: 1.5, life: 1.3, size: 0.18, ringY: 0.1, ringR: 3.5 });
  K.burst(HAND + 0.05, [UNDER[0] + 18, 1.8, UNDER[2] - 49.2], { n: 60, col: ['#5ff0ff', '#ffffff'], spd: 4, up: 1, grav: 0.5, life: 1.0, size: 0.12, ring: false });
  for (let k = 0; k < 3; k++) K.burst(SHAKE + 0.3 + k * 0.5, [UNDER[0] + 18 + (k - 1) * 5, 15, UNDER[2] - 49], { n: 40, col: ['#4a4a50', '#2e333c', '#6a6a70'], spd: 2, up: 0, grav: 8, life: 1.6, size: 0.25, ring: false, glow: 0 });
}
function cues() {
  const { C, Mu } = K;
  C(0, 'fall', 0.55, 0, DOOR); C(0, 'whoosh_big', 0.6); C(2.2, 'swish', 0.25); C(4.5, 'swish', 0.25); C(5.8, 'swish', 0.25); C(6.4, 'ui_open', 0.6); C(7.6, 'click', 0.9); C(7.62, 'err', 0.5); C(8.3, 'swish', 0.25); C(8.5, 'notif', 0.4);
  C(DOOR - 0.25, 'whoosh_big', 0.7); C(DOOR, 'teleport', 0.9); C(LANDT, 'thud_big', 0.9); C(LANDT + 0.05, 'land', 0.6); C(10.3, 'sting', 0.7); C(10.5, 'void', 0.35, 0, 20); C(11.6, 'hum', 0.3, 0, 40);
  C(13.4, 'err', 0.5); C(15.7, 'swish', 0.2); C(17.6, 'swish', 0.2); C(18.0, 'notif', 0.35); C(19.1, 'swish', 0.2); C(PORT - 0.3, 'portal', 0.8); C(PORT, 'spell', 0.6); C(PORT + 0.1, 'notif_gold', 0.4); C(25.7, 'swish', 0.2); C(27.6, 'err', 0.4);
  C(WALL, 'whoosh', 0.3); C(33.6, 'heartbeat', 0.45, 0, 6.4); C(36.2, 'type', 0.5, 0, 0.8); C(36.25, 'glitch', 0.5); C(37.2, 'err', 0.7); C(37.25, 'type', 0.5, 0, 0.6); C(38.2, 'type', 0.5, 0, 1.2); C(40.2, 'zoom_hit', 0.5);
  C(43.4, 'swish', 0.2); C(43.6, 'loading', 0.3, 0, 2.6); C(46.6, 'swish', 0.2); C(49.2, 'swish', 0.2); C(49.6, 'err_big', 0.6); C(LIGHT, 'neon', 0.6); C(LIGHT + 0.05, 'power_down', 0.3);
  C(DOORS, 'whoosh', 0.4); C(DOORS + 0.3, 'notif_dark', 0.7); C(55.0, 'swish', 0.2); C(56.5, 'swish', 0.2); C(58.5, 'ui', 0.4); C(60.3, 'swish', 0.2); C(61.8, 'ui', 0.4); C(63.8, 'pop', 0.5); C(65.4, 'ui', 0.4); C(65.6, 'err', 0.4);
  C(WALK, 'steps_road', 0.4, 0, 1.3); C(HAND, 'magic_rise', 0.8); C(HAND + 0.05, 'zap', 0.4); C(HAND + 0.3, 'levelup', 0.4); C(SHAKE, 'quake', 0.8, 0, 4.6); C(SHAKE, 'rumble', 0.6, 0, 4); C(OPEN, 'door_big', 1.0); C(OPEN + 0.2, 'choir', 0.35);
  C(WROOM, 'whoosh', 0.3); C(78.0, 'swish', 0.2); C(TURN, 'creak_above', 0.6); C(TURN, 'heartbeat', 0.5, 0, 1.1); C(CUT, 'impact', 0.9); C(CUT + 0.25, 'ui', 0.6); C(CUT + 1.15, 'ui', 0.7); C(CUT + 1.95, 'err_big', 1.0); C(BACKW, 'alarm', 0.3, 0, 2.2); C(87.0, 'zoom', 0.25);
  C(ENDT, 'hit', 0.9); C(ENDT + 0.05, 'glitch', 0.6); C(89.0, 'pop', 0.6);
  Mu(0, 'chaos'); Mu(DOOR, 'silence'); Mu(LANDT + 0.2, 'wonder'); Mu(19.1, 'chip'); Mu(29.8, 'tension_soft'); Mu(36.0, 'silence'); Mu(40.2, 'tension_soft'); Mu(LIGHT, 'tension'); Mu(55.0, 'chip'); Mu(WALK, 'silence'); Mu(HAND, 'epic_dark'); Mu(WROOM, 'silence'); Mu(77.2, 'tension_soft'); Mu(CUT, 'silence'); Mu(BACKW, 'tension'); Mu(ENDT, 'tag');
}

export async function init() {
  await K.start(3); S = K.S; fx();
  K.setEpisode({ stage, shots: mkShots(), env, overlays, end, post: postFX, cues, endT: ENDT });
}
export function draw(ctx, t) { K.draw(ctx, t); }
