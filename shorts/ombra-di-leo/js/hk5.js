// IL PAESE HACKERATO — EP. 5 «RIPRISTINA» (stile Roblox, 9:16, 30 fps, 90 s) — FINALE
// Il vero Glitch cancella il paese pezzo dopo pezzo. Serve /ripristina, ma ci vuole la password dell'admin: Leo ricorda il
// primo messaggio nel cielo, «CIAO PAESE». Il nonno lancia il bastone in testa al mostro, il Sindaco guida i paesani a
// distrarlo, e Leo, Mia e Tommi corrono nel castello. «Ciao paese» → PASSWORD ERRATA. Mia: «metteva sempre la faccina!»
// «Ciao paese :)» → OK → /ripristina paese: il mostro si sgretola, case e torre tornano. Tommi chiede scusa e diventa amico
// del gruppo. Ma qualcun altro… aveva appena scritto. STAGIONE DUE?
import * as K from './hk_core.js';
const { THREE, pose, faceTo, clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, W, H, HALL } = K;
export { W, H }; export const meta = K.meta;
let S, CANE;

// ---------------------------------------------------------------- posizioni e tempi
const HX = (x, z) => [HALL[0] + x, HALL[2] + z];
const MONP = [0, -34];
const P_LEO = [-1.2, 8.0], P_MIA = [0.1, 8.6], P_TOM = [1.4, 8.1], P_NON = [-3.8, 9.2], P_SIN = [3.8, 9.6], NON_T = [-3.0, 6.6];
const F_LEO = [-1.0, 9.0], F_TOM = [0.2, 9.1], F_MIA = [1.4, 9.0], F_NON = [-2.6, 9.5], F_SIN = [3.0, 9.6];
const H_LEO = HX(0, -11.9), H_MIA = HX(-1.8, -10.6), H_TOM = HX(1.8, -10.6);
const THROW = 34.0, BONK = 35.0, RUN0 = 40.6, HALL0 = 44.8, DENY = 51.0, OKT = 58.4, RIP = 59.2, MONOUT = 60.4, REST0 = 62.4, TWR = 65.9, FIN = 66.0, SUS = 82.4, ENDT = 85.3;
const fm = (p) => faceTo(p, MONP);
const START_DEL = [[7, 1.9], [14, 2.3], [15, 2.7], [11, 3.1], [8, 6.8], [13, 7.4]];   // case ancora in piedi all'inizio
const REST_ORDER = [16, 0, 3, 1, 4, 5, 6, 2, 7, 8, 9, 10, 11, 12, 13, 14, 15];        // ordine del ripristino
const restT = (i) => REST0 + REST_ORDER.indexOf(i) * 0.2;

// ---------------------------------------------------------------- tracce
const hallIn = (p, z0) => [[HALL0, ...HX(p[0] - HALL[0] > 0 ? 0.5 : -0.5, z0)], [HALL0 + 1.1, ...p, null, { run: 1 }]];
const trLeo = K.track([[0, ...P_LEO, fm(P_LEO)], [RUN0, ...P_LEO, fm(P_LEO)], [42.8, -7.0, -30, null, { run: 1 }], [44.6, -1.6, -39.6, null, { run: 1 }],
  ...hallIn(H_LEO, 3), [HALL0 + 1.3, ...H_LEO, Math.PI], [FIN - 0.05, ...H_LEO, Math.PI], [FIN, ...F_LEO, 0]]);
const trMia = K.track([[0, ...P_MIA, fm(P_MIA)], [RUN0 + 0.1, ...P_MIA, fm(P_MIA)], [42.9, -5.9, -30.6, null, { run: 1 }], [44.7, -0.6, -39.6, null, { run: 1 }],
  ...hallIn(H_MIA, 4), [HALL0 + 1.3, ...H_MIA, faceTo(H_MIA, H_LEO)], [FIN - 0.05, ...H_MIA, faceTo(H_MIA, H_LEO)], [FIN, ...F_MIA, 0]]);
const trTom = K.track([[0, ...P_TOM, fm(P_TOM)], [RUN0 + 0.2, ...P_TOM, fm(P_TOM)], [43.0, -7.4, -31.4, null, { run: 1 }], [44.8, 0.4, -39.6, null, { run: 1 }],
  ...hallIn(H_TOM, 4.6), [HALL0 + 1.3, ...H_TOM, Math.PI], [FIN - 0.05, ...H_TOM, Math.PI], [FIN, ...F_TOM, 0]]);
const trNon = K.track([[0, ...P_NON, fm(P_NON)], [31.4, ...P_NON, fm(P_NON)], [32.6, ...NON_T, fm(NON_T)], [FIN - 0.05, ...NON_T, fm(NON_T)], [FIN, ...F_NON, 0]]);
const trSin = K.track([[0, ...P_SIN, fm(P_SIN)], [FIN - 0.05, ...P_SIN, fm(P_SIN)], [FIN, ...F_SIN, 0]]);

// ---------------------------------------------------------------- pose
const UP = [-0.45, 0, 0];
const handOf = (A, side = 'R') => { const v = new THREE.Vector3(); A.root.updateMatrixWorld(true); A['hand' + side].getWorldPosition(v); return [v.x, v.y, v.z]; };
function stage(t) {
  S.crackPhone(true); S.chair.visible = false;
  const restored = t > REST0;
  // case: le ultime rimaste spariscono all'inizio; con /ripristina tornano tutte
  S.houses.forEach((g, i) => {
    if (t > REST0 - 0.1) { K.glitchVis(g, t, restT(i), 0.6, 'in', null); return; }
    const sd = START_DEL.find(([j]) => j === i); if (!sd) { g.visible = false; return; } K.glitchVis(g, t, sd[1], 0.8, 'out', null);
  });
  if (t > TWR - 0.1) K.glitchVis(S.tower, t, TWR, 0.8, 'in', null); else S.tower.visible = false;
  // schermi del castello
  const scr = t > RIP ? 0xffd060 : t > OKT ? 0x7dff9a : t > DENY && t < 53.6 ? 0xff4a4a : 0xffffff;
  S.screenMat.emissive.set(scr); S.codeTex.offset.y = -t * 0.08;
  S.screenL.color.set(t > RIP ? 0xffc040 : t > OKT ? 0x5aff7a : t > DENY && t < 53.6 ? 0xff3030 : 0x3af0ff);
  S.screenL.intensity = 30 + (t > RIP && t < RIP + 0.6 ? 40 * (1 - (t - RIP) / 0.6) : 0);
  // TOMMI (senza cappuccio da qui in poi)
  const T = S.tommi; T.setHood(false);
  const inHall = t > HALL0 && t < FIN;
  K.poseChar(T, 'tommi', trTom, t, { expr: 'worry', aR: [-1.4, 0, 0.1], aL: [-1.3, 0, -0.4] }, K.acts([
    [0, 8, { expr: 'shock', head: UP }], [8, 11.6, (t) => ({ expr: 'worry', aR: [-1.5, 0, 0.1], aL: [-1.2 + 0.1 * Math.sin(t * 9), 0, -0.4] })],
    [11.6, 15, (t) => ({ expr: t < 13.4 ? 'worry' : 'sad', head: [0.1, 0, 0] })], [15, 24.6, { expr: 'worry' }],
    [24.6, RUN0, { expr: 'shock', head: UP }],
    [HALL0 + 1.1, 47.4, { expr: 'shock', aR: [-2.9, 0, -0.25], aL: [-0.2, 0, -0.1] }], [47.4, DENY, { expr: 'worry' }], [DENY, 56.4, { expr: 'shock' }], [56.4, OKT, { expr: 'worry' }],
    [OKT, FIN, { expr: 'laugh', jump: 0 }],
    [FIN, 70, { expr: 'happy' }], [70, 74, (t) => ({ expr: 'sad', head: [0.3, 0, 0], aR: [-0.3, 0, 0.1], aL: [-0.3, 0, -0.1] })],
    [74, 76, (t, u) => ({ expr: u < 0.4 ? 'sad' : 'smile', head: [0.1, -0.4, 0], aR: [-0.3, 0, 0.1], aL: [-0.3, 0, -0.1] })], [76, 82.4, (t) => ({ expr: t < 79.8 ? 'happy' : 'laugh', jump: t > 79.8 ? Math.abs(Math.sin(t * 6)) * 0.25 : 0 })],
    [SUS, 90, (t, u) => ({ expr: t < 84 ? 'worry' : 'shock', ry: t > 83.0 ? Math.PI : 0, head: t > 83.0 ? [-0.4, 0, 0] : [0, 0, 0] })],
  ], t));
  if (T.tablet) T.tablet.rotation.x = (t > 11.0 && t < 13.6) ? Math.PI : 0;
  if (T.tabletScreen) { const red = t < OKT; T.tabletScreen.emissive.set(red ? (Math.floor(t * 4) % 2 ? 0xff2a2a : 0xff6a3a) : t > RIP ? 0xffd060 : 0x7dffb0); T.tabletScreen.emissiveIntensity = red ? 2.0 : 1.6; }
  // LEO
  K.poseChar(S.leo, 'leo', trLeo, t, { expr: 'worry' }, K.acts([
    [0, 16.4, { expr: 'shock', head: UP }], [16.4, 20.4, (t) => ({ expr: 'worry', head: [0.15, 0.25 * Math.sin(t * 1.6), 0] })],
    [20.4, 22.0, { expr: 'worry', head: [-0.5, 0, 0] }], [22.0, 24.6, (t) => ({ expr: 'laugh', aR: [-2.6, 0, -0.2], jump: Math.abs(Math.sin(t * 7)) * 0.15 })],
    [24.6, RUN0, { expr: 'angry', head: UP }],
    [HALL0 + 1.3, 59.2, (t) => ({ expr: t < DENY ? 'angry' : t < 53.4 ? 'shock' : t < 56.4 ? 'worry' : 'happy', lean: 0.15, aR: [-1.3 + 0.12 * Math.sin(t * 22), 0, 0.15], aL: [-1.3 + 0.12 * Math.sin(t * 22 + 2), 0, -0.15] })],
    [59.2, FIN, (t) => ({ expr: 'laugh', aR: [-2.8, 0, -0.2], aL: [-2.8, 0, 0.2] })],
    [FIN, 72.6, { expr: 'happy' }], [72.6, 74, { expr: 'smile' }],
    [74, 77.6, (t, u) => ({ expr: 'smile', ry: faceTo(F_LEO, F_TOM), aR: [-1.45, 0, 0.1] })], [77.6, 79.8, { expr: 'smile' }], [79.8, SUS, (t) => ({ expr: 'laugh', jump: Math.abs(Math.sin(t * 6 + 1)) * 0.25 })],
    [SUS, 90, (t) => ({ expr: t < 83.9 ? 'worry' : 'shock', ry: t > 83.0 ? Math.PI : 0, head: t > 83.0 && t < 83.9 ? [-0.45, 0, 0] : [0, 0, 0] })],
  ], t));
  // MIA
  K.poseChar(S.mia, 'mia', trMia, t, { expr: 'worry' }, K.acts([
    [0, 14.9, { expr: 'shock', head: UP }], [14.9, 20.4, (t) => ({ expr: t < 16.4 ? 'worry' : 'angry', ry: faceTo(P_MIA, P_LEO), aR: t > 16.4 && t < 18 ? [-1.8, 0, 0.3] : undefined })],
    [20.4, 24.6, { expr: 'smile', ry: faceTo(P_MIA, P_LEO) }], [24.6, RUN0, { expr: 'angry', head: UP }],
    [HALL0 + 1.3, 53.0, (t) => ({ expr: t < DENY ? 'worry' : 'shock' })], [53.0, 56.4, (t) => ({ expr: 'shock', aR: [-2.7, 0, 0.1] })], [56.4, OKT, { expr: 'worry' }],
    [OKT, FIN, { expr: 'laugh', aR: [-2.8, 0, -0.2], aL: [-2.8, 0, 0.2] }],
    [FIN, 79.8, { expr: 'smile' }], [79.8, SUS, (t) => ({ expr: 'laugh', jump: Math.abs(Math.sin(t * 6 + 2)) * 0.25 })],
    [SUS, 90, (t) => ({ expr: 'worry', ry: t > 83.0 ? Math.PI : 0, head: t > 83.0 ? [-0.4, 0, 0] : [0, 0, 0] })],
  ], t));
  // NONNO: lancia il bastone in testa al mostro
  const N = S.nonno;
  K.poseChar(N, 'nonno', trNon, t, { expr: 'angry' }, K.acts([
    [0, 29.8, { expr: 'shock', head: UP }], [29.8, 32.6, { expr: 'angry' }],
    [32.6, THROW, (t, u) => ({ expr: 'angry', aL: t < 33.4 ? [-2.6, 0, 0.2] : [lerp(-2.6, 1.3, clamp((t - 33.4) / 0.4)), 0, 0.2], lean: 0.1 })],
    [THROW, THROW + 0.25, (t, u) => ({ expr: 'angry', aL: [lerp(1.3, -2.6, ease(u)), 0, 0.2], lean: 0.35 })],
    [THROW + 0.25, 36.4, (t) => ({ expr: t > BONK + 0.2 ? 'laugh' : 'angry', aL: [-2.4, 0, 0.2], aR: t > BONK + 0.2 ? [-2.6, 0, -0.2] : undefined, jump: t > BONK + 0.2 ? Math.abs(Math.sin(t * 7)) * 0.2 : 0 })],
    [36.4, FIN, { expr: 'angry', head: UP }],
    [FIN, 77.6, { expr: 'smile' }], [77.6, 79.8, (t) => ({ expr: 'angry', aR: [-2.0 + 0.35 * Math.sin(t * 14), 0, -0.15] })], [79.8, SUS, { expr: 'laugh' }],
    [SUS, 90, { expr: 'worry', ry: Math.PI }],
  ], t));
  if (N.staff) N.staff.visible = !(t > THROW && t < REST0);
  // bastone in volo
  CANE.visible = t > THROW && t < BONK + 0.6;
  if (CANE.visible) {
    const p0 = [NON_T[0] + 0.3, 2.4, NON_T[1] - 0.4], p1 = K.headOf(S.monster);
    if (t < BONK) { const u = (t - THROW) / (BONK - THROW); CANE.position.set(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) + Math.sin(u * Math.PI) * 5, lerp(p0[2], p1[2] + 3, u)); CANE.rotation.set(u * 18, 0, u * 7); CANE.scale.setScalar(1.6 + u * 1.4); }
    else { const u = (t - BONK) / 0.6; CANE.position.set(p1[0] + 3 * u, p1[1] + 2 * u - 9 * u * u, p1[2] + 3); CANE.rotation.set(18 + u * 12, 0, 7 + u * 4); }
  }
  // SINDACO
  K.poseChar(S.sindaco, 'sindaco', trSin, t, { expr: 'shock' }, K.acts([
    [0, 4.4, { expr: 'shock', head: UP }], [4.4, 7.8, (t) => ({ expr: 'shock', aL: [-2.8, 0, 0.3], aR: [-2.8, 0, -0.3], jump: Math.abs(Math.sin(t * 6)) * 0.12 })],
    [36.4, 40.2, (t) => ({ expr: 'angry', aR: [-2.9 + 0.25 * Math.sin(t * 10), 0, -0.2] })],
    [FIN, 70, (t) => ({ expr: 'laugh', aL: [-2.8, 0, 0.3], aR: [-2.8, 0, -0.3], jump: Math.abs(Math.sin(t * 6)) * 0.3 })],
    [70, 79.8, { expr: 'smile' }], [79.8, SUS, (t) => ({ expr: 'laugh', jump: Math.abs(Math.sin(t * 6 + 3)) * 0.2 })], [SUS, 90, { expr: 'worry', ry: Math.PI }],
  ], t));
  S.leo.root.visible = S.mia.root.visible = T.root.visible = !(t > 44.55 && t < HALL0);
  N.root.visible = S.sindaco.root.visible = !inHall;
  // paesani: prima guardano il mostro, poi lo distraggono girandogli attorno, alla fine festeggiano
  S.vill.forEach((A, i) => {
    const side = i % 2 ? 1 : -1, x0 = side * (7 + (i % 5) * 1.3), z0 = 3 + ((i * 1.7) % 8);
    let p;
    if (t >= FIN) { const fx = -6 + i * 1.35, fz = 4.6 + (i % 2) * 1.2; p = { x: fx, z: fz, ry: 0, expr: t > SUS ? 'worry' : 'laugh', jump: t < SUS ? Math.abs(Math.sin(t * 6 + i)) * 0.3 : 0, aR: t < SUS && i % 3 === 0 ? [-2.8, 0, -0.2] : undefined }; if (t > 83.0) { p.ry = Math.PI; p.head = UP; } }
    else if (t < 36.6) p = { x: x0, z: z0, ry: fm([x0, z0]), expr: 'shock', head: UP };
    else {
      const a = i / 10 * Math.PI * 2 + Math.max(0, t - 39) * 0.7, cx = Math.sin(a) * 9, cz = -31 + Math.cos(a) * 9, u = clamp((t - 36.6) / 2.4);
      if (u < 1) p = { x: lerp(x0, cx, u), z: lerp(z0, cz, u), ry: Math.atan2(cx - x0, cz - z0), run: 1, walk: t * 9 + i, expr: 'angry' };
      else p = { x: cx, z: cz, ry: a + Math.PI / 2, run: t < MONOUT ? 1 : 0, walk: t * 9 + i, expr: t < MONOUT ? 'angry' : 'shock', aR: [-2.8 + 0.3 * Math.sin(t * 9 + i), 0, -0.2], jump: t < MONOUT ? Math.abs(Math.sin(t * 7 + i)) * 0.3 : 0 };
    }
    pose(A, Object.assign({ t, mouth: 0 }, p)); A.root.visible = !inHall;
  });
  // il vero Glitch
  const M = S.monster; const swat = t > 38.4 && t < MONOUT ? Math.sin(t * 2.2) : 0, hit = t > BONK && t < BONK + 0.8 ? Math.sin((t - BONK) / 0.8 * Math.PI) : 0;
  M.root.visible = t < MONOUT + 2.2 && !inHall;
  if (t > MONOUT) K.glitchVis(M.root, t, MONOUT, 2.0, 'out', null);
  if (M.root.visible) pose(M, { t, x: MONP[0] + (t > MONOUT ? (noise(t * 30, 2) - 0.5) * 0.8 : 0), z: MONP[1], y: 0, ry: t > 38.4 && t < MONOUT ? 0.35 * Math.sin(t * 0.9) : 0,
    expr: hit > 0.1 ? 'shock' : 'angry', glow: hit > 0.1 ? 0 : 1, mouth: (t > 13.6 && t < 15) || (t > 27 && t < 29) ? 0.7 : 0,
    aL: [-0.9 - 0.7 * Math.max(0, swat), 0, 0.5], aR: [-0.9 - 0.7 * Math.max(0, -swat), 0, -0.5], head: [0.28 - 0.5 * hit, 0.3 * swat, 0.25 * hit] });
  // luci
  S.fxL.color.set(0x3af0ff); S.fxL.position.set(0, 12, -28); S.fxL.intensity = M.root.visible && !inHall ? 70 : 0;
  S.fxL2.color.set(t > FIN ? 0xffd060 : 0xd8c8ff); S.fxL2.position.set(0, 3.5, t > FIN ? 13 : 4); S.fxL2.intensity = inHall ? 0 : t > FIN ? (t < SUS ? 6 : 0) : 10;
}

// ---------------------------------------------------------------- atmosfera
const EK = [[0, 'glitch'], [MONOUT + 0.6, 'glitch'], [64.6, 'sunset'], [90, 'sunset']];
const env = (t, c) => c.pos[0] > 500 ? K.ENV.hall : K.envAt(EK, t);

// ---------------------------------------------------------------- inquadrature
const mkShots = () => {
  const L = S.leo, M = S.mia, N = S.nonno, SI = S.sindaco, T = S.tommi, MO = S.monster;
  const hx = (x, y, z) => [HALL[0] + x, y, HALL[2] + z];
  return [
    // 1 · il mostro e le case che spariscono
    [0, (t, u) => ({ pos: [2.2, 0.7, 5.6], look: [0, 15, -34], fov: 62, shake: 0.04 })],
    [1.6, (t, u) => ({ pos: lerp3([0, 30, 74], [0, 27, 68], ease(u / 1.6)), look: [0, 0, 24], fov: 56 })],
    [3.2, (t, u) => ({ pos: [0.1, 1.5, 2.0], look: [0.1, 1.9, 8.4], fov: 56 })],
    [4.4, (t, u) => K.CU(SI, { ang: 0, d: K.zoom(u, 2.8, 2.3, 0.2), fov: 40 })],
    [6.2, (t, u) => ({ pos: [7, 2.2, 17], look: [13, 3.5, 25], fov: 52 })],
    // 2 · Tommi: serve la password
    [8.0, (t, u) => K.CU(T, { ang: 0.1, d: 2.2, fov: 38 })],
    [11.0, (t, u) => K.MS(T, { ang: -0.3, d: 2.6, fov: 44 })],
    [13.6, (t, u) => { const h = K.headOf(MO); return { pos: [h[0] + 3, h[1] - 4, h[2] + 15], look: h, fov: K.zoom(u, 46, 38, 1.2), shake: 0.06 }; }],
    [14.9, (t, u) => K.CU(M, { ang: 0.9, d: 2.2, fov: 38 })],
    [18.6, (t, u) => K.CU(L, { ang: -0.2, d: K.zoom(u, 2.4, 2.0, 1.4), fov: 38 })],
    [20.4, (t, u) => ({ pos: [0, 1.0, 5.4], look: lerp3([0, 9, -6], [0, 14, -6], ease(u / 1.6)), fov: 60 })],
    [22.0, (t, u) => K.CU(L, { ang: 0.3, d: 2.4, fov: 40 })],
    // 3 · il castello protetto dal mostro
    [24.6, (t, u) => ({ pos: lerp3([14, 7, 4], [12, 6, 2], ease(u / 2.4)), look: [0, 13, -40], fov: 56 })],
    [27.0, (t, u) => { const h = K.headOf(MO); return { pos: [4, 6, -12], look: h, fov: 48, shake: 0.05 }; }],
    // 4 · il nonno
    [29.8, (t, u) => K.CU(N, { ang: 0.2, d: 2.2, fov: 38 })],
    [31.4, (t, u) => K.MS(N, { ang: 0.5, d: 3.6, fov: 44 })],
    [32.4, (t, u) => K.CU(N, { ang: -0.25, d: 2.1, fov: 40, up: -0.45, ly: 0.1 })],
    [33.6, (t, u) => { const h = K.headOf(N); return { pos: [h[0] + 3.4, 1.6, h[2] + 1.4], look: [h[0] - 0.2, h[1] - 0.2, h[2] - 0.2], fov: 50 }; }],
    [34.3, (t, u) => { const c = CANE.position; return { pos: [c.x + 3.0, c.y - 0.6, c.z + 5.5], look: [c.x, c.y, c.z - 2], fov: 50 }; }],
    [BONK - 0.1, (t, u) => { const h = K.headOf(MO); return { pos: [h[0] + 3, h[1] - 2, h[2] + 13], look: h, fov: 42, shake: t > BONK && t < BONK + 0.4 ? 0.3 : 0 }; }],
    // 5 · il paese distrae il mostro
    [36.4, (t, u) => K.CU(SI, { ang: -0.2, d: 2.4, fov: 40 })],
    [38.4, (t, u) => ({ pos: lerp3([13, 3, -12], [11, 3.4, -14], ease(u / 2)), look: [0, 5, -31], fov: 60 })],
    [RUN0 - 0.2, (t, u) => { const p = L.root.position; return { pos: [p.x + 1.6, 2.3, p.z + 5.6], look: [p.x, 1.6, p.z - 6], fov: 56 }; }],
    [42.2, (t, u) => ({ pos: [-10.5, 0.6, -39.2], look: [-6, 3.2, -28], fov: 62 })],
    [43.6, (t, u) => ({ pos: [-12, 2.6, -31], look: [-2, 3, -40.5], fov: 52 })],
    // 6 · il castello: la console
    [HALL0, (t, u) => ({ pos: hx(2.6, 2.4, -9.5), look: hx(0, 1.4, 2), fov: 56 })],
    [46.0, (t, u) => K.CU(T, { ang: -1.2, d: 2.2, fov: 40 })],
    [47.4, (t, u) => ({ pos: hx(0.8, 2.5, -9.0), look: hx(0, 3.4, -16.6), fov: 50 })],
    [50.8, (t, u) => ({ pos: hx(0, 2.3, -7.0), look: hx(0, 4.0, -16.6), fov: 60, shake: t > DENY && t < DENY + 0.3 ? 0.12 : 0 })],
    [53.0, (t, u) => K.CU(M, { ang: -0.4, d: 2.2, fov: 40 })],
    [56.2, (t, u) => ({ pos: hx(-2.0, 2.05, -13.7), look: K.headOf(L), fov: 42 })],
    [OKT, (t, u) => ({ pos: lerp3(hx(0, 2.3, -7.0), hx(0, 3.3, -5.4), ease(clamp((t - RIP) / 1.2))), look: hx(0, 4.0, -16.6), fov: 60, shake: t > RIP && t < RIP + 0.4 ? 0.2 : 0 })],
    // 7 · ripristino
    [MONOUT, (t, u) => ({ pos: [5, 2.5, 6], look: [0, 14, -34], fov: 62, shake: 0.08 })],
    [REST0, (t, u) => ({ pos: lerp3([0, 30, 68], [0, 25, 58], ease(u / 2)), look: [0, 0, 8], fov: 58 })],
    [64.4, (t, u) => ({ pos: [-6, 1.8, 14], look: [-23, 3.5, 6], fov: 54 })],
    [TWR - 0.3, (t, u) => ({ pos: [4, 1.6, 12], look: [21.6, 12, -6], fov: 58 })],
    [67.6, (t, u) => K.CU(SI, { ang: -0.5, d: 2.5, fov: 42 })],
    [68.8, (t, u) => ({ pos: [0, 5, 22], look: [3, 3, 0], fov: 54 })],
    // 8 · scuse e amicizia
    [70.0, (t, u) => K.CU(T, { ang: 0.15, d: K.zoom(u, 2.6, 2.1, 1.0), fov: 38 })],
    [72.6, (t, u) => ({ pos: [0.2, 1.7, 13.4], look: [0.2, 1.4, 9], fov: 44 })],
    [74.0, (t, u) => ({ pos: [-0.4, 1.6, 11.6], look: [-0.4, 1.45, 9.05], fov: 44 })],
    [76.0, (t, u) => K.CU(T, { ang: 0.1, d: 2.2, fov: 38 })],
    [77.6, (t, u) => K.CU(N, { ang: 0.2, d: 2.2, fov: 38 })],
    [79.8, (t, u) => ({ pos: lerp3([0, 1.9, 15], [0, 2.2, 16.6], ease(u / 2.6)), look: [0.2, 1.5, 8], fov: 50 })],
    // 9 · qualcun altro ha scritto
    [SUS, (t, u) => ({ pos: lerp3([0, 1.5, 15], [0, 1.7, 13.8], ease(u / 1.6)), look: [0, 7, -20], fov: 56 })],
    [84.0, (t, u) => K.CU(L, { ang: 0, d: K.zoom(u, 2.4, 1.9, 0.2), fov: 38 })],
    [ENDT, () => ({ pos: [0, 2, 12], look: [0, 2, 0], fov: 40 })],
  ];
};

// ---------------------------------------------------------------- sovrimpressioni
const CHAT = [
  { t: 0.2, name: '???', text: '/cancella paese', hold: 3.2 },
  { t: 48.1, name: 'LEO', text: 'password: ciao paese', hold: 3.6 },
  { t: DENY, name: 'SISTEMA', text: 'PASSWORD ERRATA', hold: 2.4, err: true },
  { t: 56.5, name: 'LEO', text: 'password: ciao paese :)', hold: 3.6 },
  { t: OKT, name: 'SISTEMA', text: 'PASSWORD OK :)', hold: 2.0, ok: true },
  { t: 58.9, name: 'LEO', text: '/ripristina paese', hold: 1.8 },
  { t: 83.0, name: '???', text: 'ciao Leo ;)', hold: 2.3 },
];
const SKIP = new Set([13, 16]);
function overlays(ctx, t) {
  if (t >= ENDT) return;
  K.badge(ctx, t, 5, 2.6);
  K.chat(ctx, t, CHAT);
  K.bigCmd(ctx, t, DENY, 52.6, 'PASSWORD ERRATA', { fs: 96, col: '#ff3a5a' });
  K.bigCmd(ctx, t, OKT, RIP - 0.05, 'PASSWORD OK :)', { fs: 100, col: '#7dff9a' });
  K.bigCmd(ctx, t, RIP, 60.9, '/RIPRISTINA PAESE', { fs: 92, col: '#ffd060' });
  // ricordo dell'episodio 1: il primo messaggio nel cielo
  if (t > 20.4 && t < 22.0) { const a = clamp((t - 20.4) / 0.15) * clamp((22.0 - t) / 0.15); ctx.save(); ctx.globalAlpha = 0.28 * a; ctx.fillStyle = '#ffb86a'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
    outlined(ctx, 'EPISODIO 1', W / 2, 330, '58px Luckiest', '#ffd060', 14); const k = ease(clamp((t - 20.5) / 0.3)); ctx.translate(W / 2, 640); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); outlined(ctx, 'CIAO PAESE', 0, 0, '150px Luckiest', '#ffffff', 26);
    ctx.restore(); }
  // la faccina che fa la differenza
  if (t > 55.2 && t < 56.3) { const k = ease(clamp((t - 55.2) / 0.2)), a = clamp((56.3 - t) / 0.15); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 640); ctx.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); ctx.rotate(-0.06); outlined(ctx, ':)', 0, 60, '260px Luckiest', '#ffd60a', 30); ctx.restore(); }
  // BONK
  if (t > BONK && t < BONK + 0.9) { const k = ease(clamp((t - BONK) / 0.12)), a = clamp((BONK + 0.9 - t) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 520); ctx.rotate(-0.08); ctx.scale(0.5 + 0.6 * k, 0.5 + 0.6 * k); outlined(ctx, 'BONK!', 0, 0, '190px Luckiest', '#ffd60a', 30); ctx.restore(); }
  // il mostro si sgretola
  if (t > 66.8 && t < 69.0) {}
}
function end(ctx, t) { K.endAB(ctx, t, ENDT, { q: ['CHI HA SCRITTO', "L'ULTIMO MESSAGGIO?"], A: 'UN NUOVO HACKER', B: 'IL VERO ADMIN', tNext: 87.0, next: 'STAGIONE 2?', nextFs: 150 }); }
const postFX = (t) => ({
  vig: t < MONOUT ? 0.38 : t > SUS ? 0.42 : 0.22,
  flash: t > RIP && t < RIP + 0.4 ? 0.7 * (1 - (t - RIP) / 0.4) : t > BONK && t < BONK + 0.15 ? 0.5 : t > DENY && t < DENY + 0.2 ? 0.4 : t > 20.4 && t < 20.6 ? 0.6 * (1 - (t - 20.4) / 0.2) : 0,
  flashCol: t > RIP && t < RIP + 0.5 ? '#ffe28a' : t > DENY && t < DENY + 0.3 ? '#ff3a3a' : '#ffffff',
  glitch: t < 0.4 ? 1 - t / 0.4 : t < 8 && START_DEL.some(([, s]) => t > s && t < s + 0.4) ? 0.4 : t > DENY && t < DENY + 0.5 ? 0.6 : t > MONOUT && t < MONOUT + 1.8 ? 0.6 * (1 - (t - MONOUT) / 1.8) : t > 83.0 && t < 83.4 ? 0.5 : t > 84.0 && t < 84.3 ? 0.35 : t < MONOUT ? 0.08 : 0,
  black: t > ENDT - 0.3 ? (t - ENDT + 0.3) / 0.3 : 0,
});

// ---------------------------------------------------------------- bursts e suoni
function fx() {
  START_DEL.forEach(([i, s]) => { const u = S.houses[i].userData; K.pix(s, 0.8, [u.x, u.h / 2, u.z, u.w, u.h, u.d], { n: 220, size: 0.5, spd: 5, life: 1.2 }); });
  K.burst(BONK, [0, 27, -31], { n: 40, col: ['#ffd60a', '#ffffff', '#ffe28a'], spd: 9, up: 3, grav: 4, life: 0.9, size: 0.5, ring: true, ringR: 6, glow: 1 });
  K.pix(MONOUT, 2.0, [0, 14, -34, 10, 26, 6], { n: 700, size: 0.6, spd: 6, life: 1.4, cols: ['#17121f', '#3af0ff', '#ff3aa8', '#ffd060'] });
  S.houses.forEach((g, i) => { const u = g.userData; K.pix(restT(i), 0.6, [u.x, u.h / 2, u.z, u.w, u.h, u.d], { n: 200, size: 0.45, spd: 4, life: 0.9, mode: 'in', cols: ['#ffd060', '#ffffff', '#7dff9a', '#3af0ff'] }); });
  const tp = S.tower.position; K.pix(TWR, 0.8, [tp.x, 9, tp.z, 4, 18, 4], { n: 260, size: 0.45, spd: 4, life: 1.0, mode: 'in', cols: ['#ffd060', '#ffffff', '#7dff9a'] });
  K.burst(79.9, [0.2, 3.2, 9], { n: 70, col: ['#ff3aa8', '#3af0ff', '#ffd60a', '#7dff6a', '#ffffff'], spd: 6, up: 6, grav: 5, life: 1.8, size: 0.16, ring: false, glow: 0 });
  K.burst(66.9, [3.0, 3.0, 9.6], { n: 50, col: ['#ffd60a', '#ffffff', '#ff3aa8'], spd: 5, up: 5, grav: 5, life: 1.5, size: 0.14, ring: false, glow: 0 });
}
function cues() {
  const { C, Mu } = K;
  C(0, 'zoom_hit', 0.6); C(0.2, 'type', 0.5, 0, 0.6); C(0.4, 'rumble', 0.5, 0, 3); C(0, 'monster_step', 0.6);
  START_DEL.forEach(([, s], k) => C(s, k % 2 ? 'delete' : 'delete_big', 0.55, ((k % 3) - 1) * 0.4));
  C(1.6, 'whoosh', 0.35); C(3.2, 'swish', 0.3); C(4.4, 'zoom', 0.3); C(4.6, 'crowd_panic', 0.2, 0, 3.4);
  C(8.0, 'swish', 0.25); C(11.0, 'alarm', 0.25, 0, 2.4); C(13.6, 'monster', 0.8); C(13.7, 'monster_step', 0.6);
  C(14.9, 'swish', 0.25); C(18.6, 'heartbeat', 0.25, 0, 1.8); C(20.4, 'sparkle', 0.6); C(20.45, 'ding_big', 0.35); C(22.0, 'zoom_hit', 0.6);
  C(24.6, 'whoosh', 0.4); C(25.4, 'monster_step', 0.7); C(27.0, 'monster', 0.9); C(27.2, 'thunder_far', 0.4);
  C(29.8, 'swish', 0.25); C(31.4, 'steps_run', 0.3, -0.3, 1.2); C(32.4, 'zoom', 0.35); C(THROW, 'whoosh', 0.7); C(34.3, 'swish', 0.4);
  C(BONK, 'bonk', 1.0); C(BONK + 0.02, 'hit', 0.6); C(BONK + 0.3, 'monster', 0.6); C(BONK + 0.6, 'cheer_small', 0.4);
  C(36.4, 'zoom', 0.3); C(37.0, 'crowd_panic', 0.22, 0, 3.4); C(38.4, 'steps_run', 0.45, 0, 2); C(39.0, 'monster_step', 0.7); C(40.6, 'monster_step', 0.5);
  C(RUN0, 'steps_run', 0.55, 0, 4.2); C(42.2, 'whoosh', 0.5); C(43.0, 'monster_step', 0.8); C(43.6, 'swish', 0.3);
  C(HALL0, 'thud_big', 0.35); C(HALL0 + 0.1, 'hum', 0.35, 0, 14); C(46.0, 'swish', 0.25); C(47.4, 'beep', 0.4); C(48.1, 'type', 0.55, 0, 1.0);
  C(DENY, 'denied', 0.9); C(DENY + 0.05, 'error', 0.5); C(53.0, 'zoom', 0.3); C(55.2, 'pop', 0.7); C(56.5, 'type', 0.55, 0, 1.1);
  C(OKT, 'ding_big', 0.6); C(58.9, 'type', 0.5, 0, 0.4); C(RIP, 'cmd', 1.0); C(RIP + 0.1, 'restore', 1.0);
  C(MONOUT, 'monster', 0.7); C(MONOUT + 0.1, 'delete_big', 0.9); C(MONOUT + 0.6, 'glitch', 0.6); C(61.2, 'delete_big', 0.6);
  for (let k = 0; k < 17; k += 2) C(REST0 + k * 0.2, 'pop', 0.4, ((k % 5) - 2) * 0.25); C(REST0, 'day', 0.7); C(TWR, 'sparkle', 0.8); C(TWR + 0.2, 'ding_big', 0.6);
  C(66.8, 'cheer', 0.6); C(68.8, 'cheer', 0.5); C(70.0, 'swish', 0.2); C(74.0, 'swish', 0.2); C(76.0, 'sparkle', 0.3); C(77.6, 'zoom', 0.25); C(79.8, 'cheer', 0.7); C(79.9, 'pop', 0.6);
  C(SUS, 'whoosh', 0.3); C(83.0, 'type', 0.55, 0, 0.5); C(83.4, 'glitch', 0.4); C(84.0, 'zoom_hit', 0.5); C(84.1, 'sting', 0.35);
  C(ENDT, 'hit', 0.9); C(ENDT + 0.3, 'pop', 0.6); C(ENDT + 0.7, 'pop', 0.5, -0.3); C(ENDT + 1.0, 'pop', 0.5, 0.3); C(87.0, 'ding_big', 0.8);
  Mu(0, 'epic_dark'); Mu(8.0, 'tension'); Mu(18.6, 'tension_soft'); Mu(20.4, 'wonder'); Mu(22.0, 'hack'); Mu(24.6, 'epic_dark'); Mu(29.8, 'fun'); Mu(36.4, 'adventure');
  Mu(RUN0, 'hack'); Mu(HALL0, 'tension'); Mu(DENY, 'silence'); Mu(52.2, 'tension_soft'); Mu(56.4, 'tension'); Mu(RIP, 'triumph'); Mu(70.0, 'hope'); Mu(79.8, 'finale'); Mu(SUS, 'silence'); Mu(83.4, 'tension_soft'); Mu(ENDT, 'tag');
}

export async function init() {
  await K.start(5, { monster: true }); S = K.S;
  CANE = S.nonno.staff.clone(); CANE.visible = false; S.scene.add(CANE);
  ['GLITCH', 'PAESE', 'CASE', 'MERCATO', 'RIPRISTINA', 'PASSWORD', 'ADMIN', 'PENSA', 'CIAO', 'CASTELLO', 'NONNO', 'MOSTRO', 'PIXEL', 'CITTADINI', 'DISTRAIAMOLO', 'CONSOLE', 'FACCINA', 'TORRE', 'TORNATA', 'AMICO', 'TOMMI', 'COMANDI', 'SCRITTO', 'LEO', 'MIA'].forEach(w => K.KEY.add(w));
  fx();
  K.setEpisode({ stage, shots: mkShots(), env, overlays, end, post: postFX, cues, endT: ENDT, skipSub: (i) => SKIP.has(i) });
}
export function draw(ctx, t) { K.draw(ctx, t); }
