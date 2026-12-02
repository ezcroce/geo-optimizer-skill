// NON RISPONDERE AL BUIO — Episodio 3 «IL BOSCO DEGLI SCOMPARSI»
// Il bosco di Valnera (quello della cassetta). Nella radura: i telefoni degli scomparsi appesi ai rami, che squillano.
// Gli oggetti degli scomparsi (lo zaino rosso, l'impermeabile giallo). Voci da direzioni diverse: la mamma di Leo, Alex.
// Una Mia tra gli alberi (la spilla è sul lato sbagliato) mentre la vera Mia è accanto ad Alex. Poi un secondo Alex alle loro spalle.
// La prova dei polsi: l'orologio. Mia urla «NON È ALEX!».
import { THREE, boot, T, T1, say, cam, render, post, subs, titleCard, endCard, glitch, pose, flashlight, torch, faceTo, put,
  shot, lerp, lerp3, ramp, ease, clamp, noise, W, H } from './nrb_engine.js';
import { makeAlex, makeMia, makeLeo } from './nrb_cast.js';
import { setForest } from './nrb_sets.js';
export { W, H };
export const meta = { DUR: 90, cues: [], mus: [] };
let FO, A, Mi, L, EA, EM, FA, FM, FL, FE, TR, SHOTS; const V = new THREE.Vector3();
const hide = () => [A, Mi, L, EA, EM].forEach(c => { c.root.visible = false; });

export async function init() {
  await boot('nrb3');
  FO = setForest();
  A = makeAlex(); Mi = makeMia(); L = makeLeo({ echo: true }); EA = makeAlex(true); EM = makeMia(true);
  FA = flashlight(A, 'R', { shadow: true, int: 150 });
  FM = flashlight(Mi, 'R', { phone: true, int: 55, angle: 0.5, beamOp: 0.035, beamR: 4, beamL: 12 });
  FL = flashlight(L, 'R', { phone: true, int: 45, angle: 0.5, beamOp: 0.03, beamR: 4, beamL: 12 });
  FE = flashlight(EA, 'R', { int: 0 }); FE.set(0); FE.g.visible = false;
  TR = torch(FO.scene, { int: 160, angle: 0.3, shadow: true });
  SHOTS = mkShots(); buildCues();
}

// telefoni: squillano dall'inizio, tacciono tutti insieme a 22.3
const RING_OFF = 22.3;
function wood(t, o = {}) {
  const ring = t < RING_OFF ? 1 : 0;
  FO.update(t, { ring, ring0: -0.6, things: true, hatch: false, beanie: false, ...o });
  FO.hemi.intensity = 0.62;
  FA.set(o.fa ?? 1); FM.set(o.fm ?? 1); FL.set(o.fl ?? 1); FM.screen.material.emissiveIntensity = 0.5; FL.screen.material.emissiveIntensity = 0.5;
  TR.set([0, 30, 0], [0, 0, 0], 0);
}
// posizioni nella radura: Alex (-0.4,-8.6) · Mia (1.6,-8.0) · Leo (-2.2,-7.4), rivolti verso -z
const PA = [-0.4, -8.6], PM = [1.6, -8.0], PL = [-2.2, -7.4];
function trio(t, o = {}) {
  put(FO, A, Mi, L);
  pose(A, { x: PA[0], z: PA[1], ry: o.ryA ?? Math.PI, t, expr: o.eA || 'fear', mouth: say(t, 3, 5, 8, 12), head: o.hA || [0, 0, 0], aR: o.aRA ?? [-1.4, 0, 0] });
  pose(Mi, { x: PM[0], z: PM[1], ry: o.ryM ?? Math.PI, t, expr: o.eM || 'worry', mouth: say(t, 1, 6, 9, 13, 14), head: o.hM || [0, 0, 0], aR: o.aRM ?? [-1.0, 0, 0.1], aL: o.aLM });
  pose(L, { x: PL[0], z: PL[1], ry: o.ryL ?? Math.PI, t, expr: o.eL || 'fear', mouth: say(t, 0, 2, 10), head: o.hL || [0, 0, 0], aR: [-1.0, 0, 0.1] });
}
// la prova dei polsi: Mia al centro, i due Alex di fronte a lei
const QM = [0.2, -10.6], QA = [-2.6, -5.6], QE = [3.0, -5.6], QL = [3.4, -13.4];
function standoff(t, o = {}) {
  put(FO, A, Mi, L, EA);
  pose(Mi, { x: QM[0], z: QM[1], ry: 0, t, expr: o.eM || 'fear', mouth: say(t, 13, 14), head: o.hM || [0, 0, 0], aR: o.aRM ?? [-1.0, 0, 0.1], aL: o.aLM });
  pose(A, { x: QA[0], z: QA[1], ry: faceTo(QA, QM), t, expr: o.eA || 'fear', mouth: say(t, 12), aL: o.aLA, aR: o.aRA ?? [-1.0, 0, 0] });
  pose(EA, { x: QE[0], z: QE[1], ry: faceTo(QE, QM), t, expr: o.eE || 'stare', mouth: say(t, 11) * 0.6, head: o.hE || [0, 0, 0.06], aL: o.aLE ?? [0.05, 0, 0.05], aR: o.aRE ?? [0.05, 0, 0.05] });
  pose(L, { x: QL[0], z: QL[1], ry: faceTo(QL, QM) + 0.5, t, expr: 'fear', aR: [-1.0, 0, 0.1] });
}

const mkShots = () => [
  // 0 — GANCIO: decine di telefoni appesi ai rami. Squillano tutti.
  [0, (ctx, t, u) => {
    hide(); wood(t, { fa: 0.8 }); put(FO, A, Mi, L); const z = 3.5 - u * 1.3, ph = u * 5;
    pose(A, { x: -0.3, z, ry: Math.PI, t, walk: ph, amp: 0.3, expr: 'fear', aR: [-1.3, 0, 0] });
    pose(Mi, { x: 1.9, z: z + 0.6, ry: Math.PI, t, walk: ph + 1, amp: 0.3, expr: 'fear' }); pose(L, { x: -2.4, z: z + 1.1, ry: Math.PI, t, walk: ph + 2, amp: 0.3, expr: 'fear', mouth: say(t, 0) });
    const k = ease(u / 4.3);
    cam(lerp3([0.3, 2.4, 9.5], [0.3, 4.4, 8.6], k), lerp3([0, 4.0, -4], [0, 10.0, -16], k), 52, { t, shake: 0.03 }); render(ctx, FO.scene, { exposure: 1.35 });
  }],
  // 1 — Mia: «Sono i telefoni degli scomparsi.»
  [4.3, (ctx, t, u) => {
    hide(); wood(t); trio(t, { eM: 'fear', hM: [0, -0.3, 0] });
    cam([1.9, 4.2, -11.4], [1.6, 4.9, -8.0], 42, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 2 — Leo: «E nell'armadio non c'era nessuno. Lo giuro.»
  [6.95, (ctx, t, u) => {
    hide(); wood(t); trio(t, { eL: u < 1.5 ? 'worry' : 'smirk', ryL: Math.PI - 0.5, hL: [-0.3, 0, 0] });
    cam([-4.0, 5.0, -11.8], [-2.2, 4.8, -7.4], 42, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 3 — dall'alto: i tre in mezzo alla radura. Titolo.
  [10.2, (ctx, t, u) => {
    hide(); wood(t); trio(t, { hA: [Math.sin(t) * 0.4, -0.2, 0], hM: [0, -0.3, 0], hL: [-0.3, -0.2, 0] });
    cam(lerp3([5, 17, 2], [3.5, 15.5, -0.5], ease(u / 3.6)), [0, 3, -10], 50, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.4 });
    titleCard(ctx, t, 10.4, 3, 'IL BOSCO DEGLI SCOMPARSI', { y: 330 });
  }],
  // 4 — un telefono da vicino: lo schermo, 03:17
  [13.8, (ctx, t, u) => {
    hide(); wood(t); const P = FO.phones[4]; FO.scene.updateMatrixWorld(); P.ph.getWorldPosition(V);
    cam([V.x + 0.6, V.y - 0.2, V.z + 2.6], [V.x, V.y - 0.45, V.z], 30, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.3 });
  }],
  // 5 — Alex: lo zaino del ragazzo della foto…
  [T(3) - 0.3, (ctx, t, u) => {
    hide(); wood(t); put(FO, A, Mi, L);
    pose(A, { x: -1.0, z: -9.0, ry: faceTo([-1.0, -9.0], [-2.5, -12]), t, expr: 'fear', mouth: say(t, 3), aR: [-1.0, 0, 0], head: [0, 0.3, 0] });
    pose(Mi, { x: 1.2, z: -8.4, ry: faceTo([1.2, -8.4], [-2.5, -12]), t, expr: 'worry' });
    cam([2.0, 9.0, -5.6], [-2.3, 0.8, -12], 46, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  [19.6, (ctx, t, u) => {             // …e l'impermeabile giallo della bambina, appeso a un ramo
    hide(); wood(t, { fa: 0 }); TR.set([1.2, 4.4, -9.0], [3.3, 5.0, -15.5], 1);
    cam(lerp3([1.6, 2.6, -10.2], [1.9, 2.9, -11.0], ease(u / 2.7)), [3.3, 5.6, -15.5], 44, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.35 });
  }],
  // 6 — i telefoni tacciono tutti insieme. Silenzio.
  [RING_OFF, (ctx, t, u) => {
    hide(); wood(t); trio(t, { hA: [0, -0.35 + ramp(u, 0.3, 1.5) * 0.35, 0], hM: [0.3 * ramp(u, 0.5, 1.6), -0.3, 0], hL: [-0.4, -0.2, 0] });
    cam(lerp3([0.2, 4.6, -16.5], [0.2, 4.7, -15.6], ease(u / 4.8)), [0.0, 4.4, -8.0], 46, { t, shake: 0.015 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 7 — «Leo? Dove sei, tesoro?» — da sinistra, nel buio
  [T(4) - 0.2, (ctx, t, u) => {
    hide(); wood(t); trio(t, { eL: 'shock', ryL: lerp(Math.PI, Math.PI + 1.3, ramp(u, 0.1, 0.9)), hL: [-0.3, 0, 0] });
    cam([-3.0, 4.9, -10.8], [-2.2, 4.7, -7.4], 40, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  [29.2, (ctx, t, u) => {             // dove guarda Leo: solo alberi
    hide(); wood(t, { fa: 0 }); TR.set([-2.6, 4.4, -7.6], [-16 + Math.sin(u * 2) * 2, 4, -12], 1);
    cam([-2.6, 5.0, -7.6], [-18, 4.8, -12], 44, { t, shake: 0.05 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 8 — «Di qua! Venite di qua!» — è la voce di Alex. Da destra. Ma Alex è qui.
  [T(5) - 0.2, (ctx, t, u) => {
    hide(); wood(t); trio(t, { eA: 'shock', ryA: lerp(Math.PI, Math.PI - 1.1, ramp(u, 0.1, 0.8)), eM: 'fear', ryM: Math.PI - 1.1, eL: 'fear', ryL: Math.PI - 0.8 });
    cam([1.6, 4.9, -12.2], [-0.4, 4.7, -8.6], 40, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 9 — Mia: «Non rispondete. Qualunque cosa sentiate.»
  [T(6) - 0.25, (ctx, t, u) => {
    hide(); wood(t); trio(t, { eM: 'determined', ryM: Math.PI + 0.35, aLM: [-1.3, 0.5, 0], eA: 'fear', ryA: Math.PI - 0.5 });
    cam([2.4, 5.0, -12.2], [1.4, 4.8, -8.0], 44, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 10 — avanzano piano. La torcia cerca tra gli alberi.
  [37.0, (ctx, t, u) => {
    hide(); wood(t); put(FO, A, Mi, L); const z = -12.5 - u * 2.6, ph = u * 4.2, sw = Math.sin(u * 1.6) * 0.6;
    pose(A, { x: -0.4, z, ry: Math.PI, t, walk: ph, amp: 0.25, expr: 'fear', aR: [-1.4, sw, 0] });
    pose(Mi, { x: 1.5, z: z + 0.9, ry: Math.PI, t, walk: ph + 1, amp: 0.25, expr: 'fear' }); pose(L, { x: -2.0, z: z + 1.6, ry: Math.PI + 0.3, t, walk: ph + 2, amp: 0.25, expr: 'fear', head: [0.6, 0, 0] });
    cam([0.0, 4.2, z - 6.5], [0.0, 4.3, z], 48, { t, shake: 0.03 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  [41.0, (ctx, t, u) => {             // soggettiva: tronchi. Un ramo si spezza. La torcia scatta.
    hide(); wood(t, { fa: 0 }); const jerk = ramp(u, 1.5, 1.75), sw = lerp(Math.sin(u * 1.2) * 4, 9, jerk);
    TR.set([-0.4, 4.4, -15], [sw, 4, -30], 1);
    cam([-0.4, 4.8, -15], [sw * 0.8, 4.6, -30], 46, { t, shake: 0.04 + jerk * 0.08 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 11 — «Alex! Di qua! Presto!» — tra gli alberi, Mia. Ma Mia è accanto a lui.
  [T(7) - 0.25, (ctx, t, u) => {
    hide(); wood(t, { fa: 0 }); put(FO, EM);
    pose(EM, { x: -8.3, z: -22.5, ry: faceTo([-8.3, -22.5], [-0.4, -15]), t, expr: 'stare', aR: [-1.4 - 0.4 * Math.sin(u * 2.4), 0, 0.3], head: [0, 0, 0.08] });
    TR.set([-0.4, 4.4, -15], [-7.5, 4.4, -22.5], 0.9);
    cam(lerp3([-0.6, 4.4, -15.4], [-2.4, 4.5, -17.2], ease(u / 4)), [-7.5, 4.6, -22.5], lerp(40, 30, ease(u / 4)), { t, shake: 0.03 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 12 — Alex: «Mia...?»
  [T(8) - 0.25, (ctx, t, u) => {
    hide(); wood(t); put(FO, A); pose(A, { x: -0.4, z: -15.1, ry: Math.PI + 0.6, t, expr: 'shock', mouth: say(t, 8), aR: [-1.4, 0, 0] });
    cam([-3.0, 5.0, -18.4], [-0.4, 4.8, -15.1], 44, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 13 — la vera Mia gli tocca la spalla: «Io sono qui, Alex.» — sullo sfondo, l'altra è ancora lì
  [T(9) - 0.2, (ctx, t, u) => {
    hide(); wood(t); put(FO, A, Mi, EM);
    pose(A, { x: -0.4, z: -15.1, ry: Math.PI + 0.6 - ramp(u, 0.6, 1.4) * 1.6, t, expr: 'fear', aR: [-1.4, 0, 0] });
    pose(Mi, { x: 1.3, z: -14.4, ry: faceTo([1.3, -14.4], [-0.4, -15.1]), t, expr: 'fear', mouth: say(t, 9), aL: [-1.5, -0.3, 0] });
    pose(EM, { x: -7.5, z: -22.5, ry: faceTo([-7.5, -22.5], [-0.4, -15]), t, expr: 'stare', head: [0, 0, 0.08] });
    cam([3.4, 6.0, -10.4], [-3.0, 4.6, -18.5], 48, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 14 — tornano a guardare: tra gli alberi non c'è più nessuno
  [52.5, (ctx, t, u) => {
    hide(); wood(t, { fa: 0 }); TR.set([-0.4, 4.4, -15], [-7.5, 4.4, -22.5], 0.9);
    cam([-2.4, 4.5, -17.2], [-7.5, 4.6, -22.5], 30, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 15 — silenzio. Leo si gira piano.
  [54.8, (ctx, t, u) => {
    hide(); wood(t); put(FO, A, Mi, L);
    pose(A, { x: -0.4, z: -15.1, ry: Math.PI + 0.3, t, expr: 'fear', aR: [-1.4, 0, 0] }); pose(Mi, { x: 1.3, z: -14.4, ry: Math.PI + 0.4, t, expr: 'fear' });
    pose(L, { x: -2.2, z: -13.6, ry: lerp(Math.PI, 0.3, ramp(u, 1.2, 3.0)), t, expr: 'fear' });
    cam([-0.4, 6.5, -21.5], [-0.6, 4.2, -14], 46, { t, shake: 0.015 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 16 — Leo: «Ragazzi... dietro di noi.»
  [T(10) - 0.2, (ctx, t, u) => {
    hide(); wood(t); put(FO, L); pose(L, { x: -2.2, z: -13.6, ry: 0.3, t, expr: 'fear', mouth: say(t, 10), look: [0, 0] });
    cam([-1.4, 5.0, -10.0], [-2.2, 4.8, -13.6], 44, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 17 — alle loro spalle, sul sentiero: un altro Alex. Immobile.
  [60.2, (ctx, t, u) => {
    hide(); wood(t, { fa: ramp(u, 1.2, 1.6) }); put(FO, A, Mi, L, EA);
    pose(A, { x: -0.4, z: -15.1, ry: lerp(Math.PI, 0.1, ramp(u, 0.3, 1.3)), t, expr: 'shock', aR: [-1.45, 0, 0] });
    pose(Mi, { x: 1.3, z: -14.4, ry: lerp(Math.PI, -0.1, ramp(u, 0.4, 1.4)), t, expr: 'shock' }); pose(L, { x: -2.2, z: -13.6, ry: 0.3, t, expr: 'fear' });
    pose(EA, { x: 0.2, z: -3.0, ry: Math.PI, t, expr: 'stare', aL: [0.05, 0, 0.05], aR: [0.05, 0, 0.05] });
    cam(lerp3([0.4, 9.2, -21.5], [0.3, 8.8, -20.4], ease(u / 3)), [0.2, 4.4, -3], 40, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 18 — l'altro Alex, da vicino. Calmo. «Mia. Vieni via da lui. Sono io quello vero.»
  [63.2, (ctx, t, u) => {
    hide(); wood(t); put(FO, EA); TR.set([0, 4.4, -12], [0.2, 4.6, -3], 0.6);
    pose(EA, { x: 0.2, z: -3.0, ry: Math.PI, t, expr: t > T(11) ? 'neutral' : 'stare', mouth: say(t, 11), head: [0, 0, lerp(0.0, 0.1, ramp(u, 0, 3))], aL: [0.05, 0, 0.05], aR: [0.05, 0, 0.05] });
    cam(lerp3([0.3, 4.9, -7.6], [0.3, 4.85, -6.8], ease(u / 6)), [0.2, 4.7, -3], 40, { t, shake: 0.01 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 19 — il vero Alex: «No! Mia, sono io!»
  [T(12) - 0.2, (ctx, t, u) => {
    hide(); wood(t); put(FO, A, Mi); pose(A, { x: -0.4, z: -15.1, ry: 0.4, t, expr: 'scream', mouth: say(t, 12), aR: [-1.45, 0, 0], aL: [-0.8, 0, 0.3] });
    pose(Mi, { x: 1.3, z: -14.4, ry: -0.1, t, expr: 'shock' });
    cam([-1.2, 4.9, -11.6], [-0.4, 4.7, -15.1], 40, { t, shake: 0.03 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 20 — Mia tra i due. Identici.
  [71.65, (ctx, t, u) => {
    hide(); wood(t); standoff(t, { hM: [Math.sin(u * 2.2) * 0.45, 0, 0] });
    cam(lerp3([0.2, 8.8, -16.2], [0.2, 8.6, -15.4], ease(u / 2.5)), [0.2, 4.2, -5.6], 62, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 21 — «Fatemi vedere i polsi!»
  [T(13) - 0.2, (ctx, t, u) => {
    hide(); wood(t); standoff(t, { eM: 'scream', aRM: [-1.5, 0, 0.2] });
    cam([0.6, 4.9, -6.8], [0.2, 4.6, -10.6], 42, { t, shake: 0.04 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 22 — alzano i polsi, piano
  [76.0, (ctx, t, u) => {
    hide(); wood(t); const k = ramp(u, 0.3, 2.4);
    standoff(t, { aLA: [-1.25 * k, 0, 0], aRA: [-0.5, 0, 0], aRE: [-1.25 * k, 0, 0], eA: 'fear', eE: 'neutral' });
    cam([-0.6, 8.6, -15.4], [0.2, 4.2, -5.6], 60, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 23 — Alex: l'orologio è sul polso sinistro
  [79.0, (ctx, t, u) => {
    hide(); wood(t); standoff(t, { aLA: [-1.25, 0, 0], aRA: [-0.5, 0, 0], aRE: [-1.25, 0, 0] }); A.root.updateMatrixWorld(); A.handL.getWorldPosition(V);
    TR.set([V.x + 1.5, V.y + 3, V.z - 3], [V.x, V.y, V.z], 0.5);
    cam([V.x + 1.2, V.y + 1.0, V.z - 4.6], [V.x - 0.3, V.y + 0.5, V.z + 0.4], 44, { t, shake: 0.01 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 24 — l'altro: l'orologio è sul destro
  [80.6, (ctx, t, u) => {
    hide(); wood(t); standoff(t, { aLA: [-1.25, 0, 0], aRA: [-0.5, 0, 0], aRE: [-1.25, 0, 0] }); EA.root.updateMatrixWorld(); EA.handR.getWorldPosition(V);
    TR.set([V.x - 1.5, V.y + 3, V.z - 3], [V.x, V.y, V.z], 0.5);
    cam([V.x - 1.2, V.y + 1.0, V.z - 4.6], [V.x + 0.3, V.y + 0.5, V.z + 0.4], 44, { t, shake: 0.01 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 25 — il volto dell'altro: la testa si piega, il sorriso si allarga
  [82.2, (ctx, t, u) => {
    hide(); wood(t); standoff(t, { aLA: [-1.25, 0, 0], aRE: [-1.25, 0, 0], eE: u > 0.9 ? 'creepy' : 'stare', hE: [0, 0, lerp(0.06, 0.42, ramp(u, 0.3, 1.8))] });
    cam(lerp3([2.4, 4.9, -8.6], [2.6, 4.85, -7.9], ease(u / 2.2)), [3.0, 4.75, -5.6], 36, { t, shake: 0.01 }); render(ctx, FO.scene, { exposure: 1.4 });
    glitch(ctx, t, u > 1.3 ? 0.5 : 0);
  }],
  // 26 — Mia: «NON È ALEX!»
  [T(14) - 0.2, (ctx, t, u) => {
    hide(); wood(t); standoff(t, { eM: 'scream', aLM: [-1.6, -0.5, 0], aRM: [-0.4, 0, 0.2] });
    cam([-0.2, 4.8, -7.4], [0.2, 4.6, -10.6], 40, { t, shake: 0.06 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  [86.0, (ctx, t) => { endCard(ctx, t, 86.5, 'PROSSIMO EPISODIO', 'LA STANZA 03:17'); }],
];

export function draw(ctx, t) {
  const s = shot(t, SHOTS); s.f(ctx, t, s.u, s.d);
  if (t < 86.0) { subs(ctx, t); post(ctx, t, { black: t > 85.65 ? 1 : 0 }); }
}

function buildCues() {
  const C = (t, s, v = 1, p = 0, d) => meta.cues.push({ t: +t.toFixed(3), s, v, p, ...(d ? { d } : {}) });
  const Mu = (t, m) => meta.mus.push({ t: +t.toFixed(3), m });
  C(0, 'amb_forest', 0.6, 0, 86); C(0, 'ring_far', 0.8, -0.4, RING_OFF); C(0.4, 'ring_far', 0.7, 0.4, RING_OFF - 0.4); C(0.9, 'ring_far', 0.6, 0, RING_OFF - 0.9);
  C(0, 'steps_leaves', 0.4, 0, 4.3); C(10.2, 'whoosh', 0.3); C(13.8, 'ringtone', 0.25, 0.1, 3); C(19.6, 'leaves', 0.3, 0.3);
  C(RING_OFF, 'click', 0.3); C(23.0, 'breath', 0.35, 0, 4);
  C(T(4) - 0.4, 'whisper', 0.2, -0.8, 2); C(29.2, 'whoosh', 0.25, -0.5); C(T(5) - 0.4, 'whisper', 0.2, 0.8, 2);
  C(37.0, 'steps_leaves', 0.5, 0, 4); C(42.5, 'snap', 0.9, 0.6); C(42.6, 'sting', 0.4);
  C(44.6, 'distant_voices', 0.4, -0.6, 4); C(T(9) + 1.5, 'wind_gust', 0.35); C(55.0, 'heartbeat', 0.5, 0, 5);
  C(60.3, 'snap', 0.6, 0); C(61.2, 'hit', 0.8); C(61.4, 'click', 0.5); C(63.2, 'distant_voices', 0.25, 0, 5);
  C(71.65, 'heartbeat', 0.55, 0, 4.2); C(76.0, 'riser', 0.35, 0, 6); C(79.0, 'sting', 0.35); C(80.6, 'hit', 0.6); C(80.7, 'sting', 0.4); C(83.5, 'glitch', 0.45); C(83.6, 'screech', 0.3);
  C(85.65, 'impact', 0.8);
  Mu(0, 'pulse'); Mu(10.0, 'tense'); Mu(RING_OFF, 'silence'); Mu(27.0, 'dread'); Mu(37.0, 'tense'); Mu(42.4, 'silence'); Mu(44.5, 'dread');
  Mu(52.3, 'silence'); Mu(61.1, 'reveal'); Mu(63.0, 'dread'); Mu(71.5, 'tense'); Mu(76.0, 'dread'); Mu(84.3, 'silence'); Mu(T(14) + 0.1, 'reveal'); Mu(85.65, 'silence'); Mu(86.4, 'end');
}
