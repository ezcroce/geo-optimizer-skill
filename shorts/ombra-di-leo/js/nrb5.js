// NON RISPONDERE AL BUIO — Episodio 5 «NON SIAMO MAI STATI SOLI»
// Riprende dall'altoparlante: «non fidatevi di Alex». Alex mostra il polso sinistro. Codice: tre, uno, sette.
// Nella STANZA 03:17 c'è il vero Leo (toppa del berretto a sinistra, niente zaino, sporco): chiuso lì dal 12 ottobre.
// I ricordi non tornano: il Leo che era con loro era una copia. «Non siamo mai stati soli.»
// L'Imitatore nella sua forma completa: le voci di tutti. Inseguimento. Alex lo attira nella camera di contenimento, Mia chiude la serranda.
// "Alex" riemerge dal buio accanto alla serranda… con l'orologio sul polso DESTRO (la copia è speculare).
// All'alba, fuori: un messaggio dal numero di Alex. «Mia, sono ancora dentro. Quello che è uscito con te non sono io.» Alex sorride. NERO.
import { THREE, boot, T, T1, say, cam, render, post, subs, titleCard, glitch, pose, flashlight, torch, faceTo, put, imitatore, poseImit, phoneUI,
  shot, lerp, lerp3, ramp, ease, clamp, noise, W, H } from './nrb_engine.js';
import { makeAlex, makeMia, makeLeo } from './nrb_cast.js';
import { setForest, setLab } from './nrb_sets.js';
export { W, H };
export const meta = { DUR: 90, cues: [], mus: [] };
let FO, LB, A, EA, Mi, LR, I, FA, FE, FM, TL2, TF, SHOTS; const V = new THREE.Vector3();
const hide = () => [A, EA, Mi, LR].forEach(c => { c.root.visible = false; });

export async function init() {
  await boot('nrb5');
  FO = setForest(); LB = setLab();
  A = makeAlex(); EA = makeAlex(true); Mi = makeMia(); LR = makeLeo({ real: true }); I = imitatore(); LB.scene.add(I.root);
  FA = flashlight(A, 'R', { shadow: true, int: 150 }); FE = flashlight(EA, 'L', { int: 150 });
  FM = flashlight(Mi, 'R', { phone: true, int: 55, angle: 0.5, beamOp: 0.035, beamR: 4, beamL: 12 });
  TL2 = torch(LB.scene, { int: 140, angle: 0.4 }); TF = torch(FO.scene, { int: 0, beamOp: 0 });
  SHOTS = mkShots(); buildCues();
}

const SHUT0 = 65.0, SLAM = 65.55;
function lab(t, o = {}) {
  LB.update(t, { flick: o.flick ?? 0.5, power: o.power ?? 0.0, camZ: o.camZ ?? -58, red: o.red ?? 1.3, bulb: o.bulb ?? 1, door: o.door ?? 1, alarm: o.alarm ?? 0, shutter: o.shutter ?? 0, btn: o.btn ?? 0, hole: o.hole ?? 0 });
  LB.hemi.intensity = o.hemi ?? 0.3; FA.set(o.fa ?? 1); FE.set(o.fe ?? 0); FM.set(o.fm ?? 1); FM.screen.material.emissiveIntensity = 0.5; FM.g.visible = true;
  TL2.set([0, 30, 0], [0, 0, 0], 0); I.root.visible = false; LB.contGlass.visible = false;
}
function dawn(t, o = {}) {
  FO.update(t, { ring: 0, things: false, hatch: true, beanie: false, lid: 1, dawn: o.dawn ?? 1 });
  FO.phones.forEach(P => { P.g.visible = false; }); FO.hemi.intensity = 0.95; FA.set(0); FE.set(0); FM.set(0); FM.screen.material.emissiveIntensity = o.phone ?? 0; I.root.visible = false;
}
const sitL = (t, o = {}) => pose(LR, { x: 0, y: 0.15, z: -72.2, ry: o.ry ?? 0, t, expr: o.expr || 'sad', mouth: say(t, 3, 5, 7, 9), dirt: true, lL: -1.5, lR: -1.5, aL: o.aL ?? [0.25, 0, -0.2], aR: o.aR ?? [0.25, 0, -0.2], head: o.head || [0, 0, 0], look: o.look });
// stanza: Mia inginocchiata vicino a Leo (1.6, -70.6) · Alex sulla porta (-1.2, -66.6)
const PMI = [1.7, -70.4], PA = [-2.8, -66.6];

const mkShots = () => [
  // 0 — GANCIO: luce rossa. Alex alza il polso. «Mia, guardami! Polso sinistro! Sono io!»
  [0, (ctx, t, u) => {
    hide(); lab(t, { camZ: -38 }); put(LB, A, Mi);
    pose(A, { x: 0.6, z: -36.0, ry: faceTo([0.6, -36.0], [-1.8, -35.2]), t, expr: 'scream', mouth: say(t, 0), aL: [-1.55, 0.5, 0], aR: [-0.5, 0, 0] });
    pose(Mi, { x: -2.4, z: -34.8, ry: faceTo([-2.4, -34.8], [0.6, -36.0]), t, expr: 'fear', aR: [-1.0, 0, 0.2], lean: -0.1 });
    cam(lerp3([-4.4, 5.6, -31.4], [-4.0, 5.4, -32.0], ease(u / 3)), [0.4, 4.6, -35.8], 46, { t, shake: 0.04 }); render(ctx, LB.scene, { exposure: 1.45 });
    glitch(ctx, t, u < 0.2 ? 0.8 : 0);
  }],
  [3.0, (ctx, t, u) => {                 // il polso sinistro: l'orologio
    hide(); lab(t, { camZ: -38 }); put(LB, A, Mi);
    pose(A, { x: 0.6, z: -36.0, ry: faceTo([0.6, -36.0], [-1.8, -35.2]), t, expr: 'scream', mouth: say(t, 0), aL: [-1.55, 0.5, 0], aR: [-0.5, 0, 0] });
    A.root.updateMatrixWorld(); A.handL.getWorldPosition(V); TL2.set([V.x - 2, V.y + 3, V.z + 1], [V.x, V.y, V.z], 0.4);
    cam([V.x - 3.4, V.y + 0.7, V.z + 2.4], [V.x + 0.6, V.y + 0.6, V.z - 0.8], 44, { t, shake: 0.02 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 1 — Mia: «Allora perché Leo ha detto così?»
  [T(1) - 0.3, (ctx, t, u) => {
    hide(); lab(t, { camZ: -38 }); put(LB, A, Mi);
    pose(Mi, { x: -2.4, z: -34.8, ry: faceTo([-2.4, -34.8], [0.6, -36.0]), t, expr: 'worry', mouth: say(t, 1) });
    cam([0.6, 5.1, -37.4], [-2.4, 4.8, -34.8], 44, { t, shake: 0.02 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  // 2 — verso la porta rossa. Titolo.
  [8.6, (ctx, t, u) => {
    hide(); lab(t, { camZ: -52, door: 0 }); put(LB, A, Mi); const z = -46 - u * 7, ph = u * 7;
    pose(A, { x: 1.4, z, ry: Math.PI, t, walk: ph, amp: 0.35, expr: 'determined', aR: [-1.4, 0, 0] }); pose(Mi, { x: -1.6, z: z + 1.2, ry: Math.PI, t, walk: ph + 1, amp: 0.35, expr: 'fear' });
    cam([3.6, 6.6, z + 7.5], [0, 4.6, -64], 48, { t, shake: 0.03 }); render(ctx, LB.scene, { exposure: 1.4 });
    titleCard(ctx, t, 8.8, 5, 'NON SIAMO MAI STATI SOLI', { y: 330 });
  }],
  // 3 — il tastierino: «Tre, uno, sette. Come l'ora.»
  [10.6, (ctx, t, u) => {
    hide(); lab(t, { camZ: -60, door: 0 }); put(LB, A); paintKp(Math.min(3, Math.floor((t - 11.2) / 0.55) + 1), t > 13.0);
    pose(A, { x: 1.4, z: -62.5, ry: Math.PI + 0.35, t, expr: 'determined', mouth: say(t, 2), aL: [-1.45 - 0.1 * Math.sin(t * 9), 0.2, 0], aR: [-0.9, 0, 0] });
    TL2.set([1.6, 6.0, -58.0], [3.2, 4.2, -63.7], 0.35);
    cam([4.2, 5.4, -59.6], [2.6, 4.4, -63.7], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  [13.4, (ctx, t, u) => {               // la porta si apre: la lampadina che oscilla, la sedia, Leo
    hide(); lab(t, { camZ: -64, door: ramp(u, 0.0, 1.8) * 0.85 }); put(LB, A, Mi, LR); paintKp(3, true);
    pose(A, { x: 2.8, z: -61.0, ry: Math.PI, t, expr: 'fear', aR: [-1.45, 0, 0] }); pose(Mi, { x: -2.8, z: -60.4, ry: Math.PI, t, expr: 'fear' });
    sitL(t, { head: [0, 0.35, 0] });
    cam([-1.4, 6.0, -56.6], [0.2, 4.2, -72], 44, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 4 — Leo, quello vero: «Siete venuti... siete venuti davvero.»
  [T(3) - 0.3, (ctx, t, u) => {
    hide(); lab(t, { camZ: -68 }); put(LB, LR); sitL(t, { expr: 'relief', head: [0, lerp(0.35, -0.1, ramp(u, 0, 1.2)), 0] });
    cam([0.8, 5.4, -68.4], [0, 4.9, -72.2], 40, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 5 — Mia lo libera: «Leo! Come sei finito qui? Eri con noi nel bosco!»
  [T(4) - 0.2, (ctx, t, u) => {
    hide(); lab(t, { camZ: -68 }); put(LB, Mi, LR, A); sitL(t, { expr: 'sad', head: [0.4, 0, 0] });
    pose(Mi, { x: PMI[0], z: PMI[1], ry: faceTo(PMI, [0, -72.2]), t, expr: 'worry', mouth: say(t, 4), crouch: 0.8, aL: [-1.2, 0, 0], aR: [-1.3, 0, 0] });
    pose(A, { x: PA[0], z: PA[1], ry: faceTo(PA, [0, -72.2]), t, expr: 'fear', aR: [-1.0, 0, 0] });
    cam([-1.0, 6.4, -67.4], [1.0, 3.9, -71.6], 50, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 6 — Leo: «Nel bosco? Mia, io sono chiuso qui dal dodici ottobre.» — dietro di lui, i segni sul muro
  [T(5) - 0.2, (ctx, t, u) => {
    hide(); lab(t, { camZ: -68 }); put(LB, Mi, LR); sitL(t, { ry: 0.5, expr: 'worry', head: [0.3, 0, 0], aL: [-0.4, 0, 0.2] });
    pose(Mi, { x: PMI[0], z: PMI[1], ry: faceTo(PMI, [0, -72.2]), t, expr: 'worry', crouch: 0.8 });
    cam(lerp3([-1.8, 5.4, -67.8], [-1.5, 5.3, -68.5], ease(u / 5)), [0.1, 4.8, -72.6], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 7 — Mia: «No... la scuola, il mio compleanno, la casa... tu c'eri.»
  [T(6) - 0.2, (ctx, t, u) => {
    hide(); lab(t, { camZ: -68 }); put(LB, Mi, LR); sitL(t, { ry: 0.5, expr: 'sad' });
    pose(Mi, { x: PMI[0], z: PMI[1], ry: lerp(faceTo(PMI, [0, -72.2]), faceTo(PMI, [-0.6, -67.4]), ramp(u, 0.3, 1.2)), t, expr: u > 3 ? 'shock' : 'worry', mouth: say(t, 6), crouch: 0.8, look: [Math.sin(u * 1.7) * 0.4, 0.1] });
    cam([-0.6, 4.8, -67.4], [1.7, 4.2, -70.4], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  // 8 — Leo: «Non ero io. Lui impara. Ha imparato me. E adesso sta imparando Alex.»
  [T(7) - 0.25, (ctx, t, u) => {
    hide(); lab(t, { camZ: -68 }); put(LB, Mi, LR, A);
    sitL(t, { ry: lerp(0.5, faceTo([0, -72.2], PA), ramp(u, 2.6, 3.4)), expr: 'fear', head: [0, 0, 0] });
    pose(Mi, { x: PMI[0], z: PMI[1], ry: faceTo(PMI, [0, -72.2]), t, expr: 'shock', crouch: 0.8 });
    cam([-0.6, 5.4, -68.0], [0, 4.9, -72.2], 40, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  [39.0, (ctx, t, u) => {               // Alex, mentre lo dicono
    hide(); lab(t, { camZ: -68 }); put(LB, A); pose(A, { x: PA[0], z: PA[1], ry: faceTo(PA, [0, -72.2]), t, expr: 'fear', mouth: say(t, 8), aR: [-1.0, 0, 0] });
    cam([-0.4, 5.0, -70.6], [-1.6, 4.8, -67.2], 40, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  // 9 — Leo: «Non siamo mai stati soli.»
  [T(9) - 0.2, (ctx, t, u) => {
    hide(); lab(t, { camZ: -68 }); put(LB, LR); sitL(t, { ry: 0.2, expr: 'fear', look: [0, 0.2] });
    cam(lerp3([0.4, 5.1, -68.8], [0.3, 5.05, -69.5], ease(u / 2)), [0, 4.95, -72.2], 40, { t, shake: 0.01 }); render(ctx, LB.scene, { exposure: 1.35 });
  }],
  // 10 — silenzio. La lampadina trema. Sulla porta, un dito lunghissimo si aggrappa allo stipite.
  [45.4, (ctx, t, u) => {
    hide(); lab(t, { camZ: -64, bulb: 0.5 + 0.5 * Math.abs(Math.sin(t * 13) * Math.sin(t * 4)) }); put(LB, Mi, LR, A);
    sitL(t, { ry: 0.2, expr: 'fear' }); pose(Mi, { x: PMI[0], z: PMI[1], ry: lerp(faceTo(PMI, [0, -72.2]), 0, ramp(u, 1.6, 2.6)), t, expr: 'fear', crouch: 0.8 * (1 - ramp(u, 1.4, 2.4)) });
    pose(A, { x: PA[0], z: PA[1], ry: lerp(faceTo(PA, [0, -72.2]), 0.3, ramp(u, 1.5, 2.4)), t, expr: 'fear', aR: [-1.3, 0, 0] });
    I.root.visible = true; poseImit(I, { x: 1.6, z: -62.6, ry: Math.PI, t, crouch: 1.7, hunch: 0.7, reach: 0.3 * ramp(u, 0.8, 2.8), tw: 0.5 });
    cam([-2.6, 4.6, -71.6], [1.0, 5.0, -63.4], 50, { t, shake: 0.01 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 11 — l'Imitatore, intero, sulla soglia. «Restate. Ho imparato tutte le vostre voci.»
  [48.6, (ctx, t, u) => {
    hide(); lab(t, { camZ: -64 }); I.root.visible = true;
    poseImit(I, { x: 0.2, z: -65.6, ry: Math.PI, t, crouch: lerp(1.7, 1.1, ramp(u, 0, 1.6)), hunch: 0.55, head: [0, 0.05, 0.3 * Math.sin(t * 1.3)], fingers: 0.6, tw: 1 });
    TL2.set([0.4, 8.6, -69.0], [0.2, 5.0, -65.6], 0.3); cam(lerp3([0.6, 3.6, -73.2], [0.5, 3.7, -72.4], ease(u / 2.6)), [0.2, 5.6, -65.6], 62, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  [51.2, (ctx, t, u) => {               // il volto: le facce che ha copiato
    hide(); lab(t, { camZ: -64 }); I.root.visible = true;
    poseImit(I, { x: 0.2, z: -65.6, ry: Math.PI, t, crouch: 1.1, hunch: 0.55, head: [0, 0.05, 0.25], faces: 0.9, faceAvatars: [A, Mi, LR], tw: 1 });
    I.root.updateMatrixWorld(); I.head.getWorldPosition(V); TL2.set([V.x + 1.5, V.y - 2, V.z - 4], [V.x, V.y + 0.6, V.z], 0.35);
    cam(lerp3([V.x + 0.3, V.y + 0.5, V.z - 3.6], [V.x + 0.2, V.y + 0.55, V.z - 2.8], ease(u / 2)), [V.x, V.y + 0.6, V.z], 42, { t, shake: 0.01 }); render(ctx, LB.scene, { exposure: 1.35 });
    glitch(ctx, t, 0.35);
  }],
  [53.2, (ctx, t, u) => {               // reazione
    hide(); lab(t, { camZ: -64 }); put(LB, Mi, LR, A);
    pose(LR, { x: 0.6, z: -71.6, ry: 0, t, expr: 'scream', dirt: true }); pose(Mi, { x: 2.0, z: -70.2, ry: -0.2, t, expr: 'scream' }); pose(A, { x: -1.8, z: -68.4, ry: 0.4, t, expr: 'scream', aR: [-1.5, 0, 0] });
    cam([0.2, 5.6, -64.6], [0.2, 4.4, -70.4], 52, { t, shake: 0.05 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 12 — fuga nel corridoio. Dietro, l'Imitatore, a quattro zampe.
  [55.0, (ctx, t, u) => {
    hide(); lab(t, { camZ: -56, flick: 1 }); put(LB, A, Mi, LR); const z = -61.5 + u * 5.2, ph = u * 15;
    pose(Mi, { x: -1.4, z: z + 0.8, ry: 0, t, walk: ph, run: 1, expr: 'scream' }); pose(LR, { x: 1.6, z: z - 0.6, ry: 0, t, walk: ph + 1.3, run: 1, expr: 'fear', dirt: true });
    pose(A, { x: 0.2, z: z - 1.8, ry: 0, t, walk: ph + 2.4, run: 1, expr: 'fear', aR: [-0.6, 0, 0] });
    I.root.visible = true; poseImit(I, { x: 0.0, z: lerp(-66, -60.5, ease(u / 3.5)), ry: 0, t, crawl: true, walk: t * 9 });
    cam([1.6, 3.6, z + 5.0], [-0.2, 4.4, z - 6], 58, { t, shake: 0.2 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  [58.5, (ctx, t, u) => {               // Alex: «Nella camera di contenimento! Fidatevi di me!»
    hide(); lab(t, { camZ: -54, flick: 1 }); put(LB, A); const z = -56.4 + u * 1.6;
    pose(A, { x: 0.2, z, ry: 0.35, t, walk: u * 15, run: 1, expr: 'scream', mouth: say(t, 11), head: [-0.5, 0, 0], aR: [-0.6, 0, 0] });
    cam([-1.4, 5.2, z + 4.2], [0.2, 4.7, z], 44, { t, shake: 0.15 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  [61.0, (ctx, t, u) => {               // Alex entra nella camera; la creatura lo segue
    hide(); lab(t, { camZ: -52, flick: 0.6 }); put(LB, A, Mi, LR); const k = ease(u / 1.8);
    pose(A, { x: lerp(1.0, 10.0, k), z: lerp(-53.4, -53.8, k), ry: Math.PI / 2, t, walk: u * 15, run: 1, expr: 'scream', aR: [-0.6, 0, 0] });
    pose(Mi, { x: -0.6, z: lerp(-52.0, -48.6, k), ry: 0, t, walk: u * 15 + 1, run: 1, expr: 'scream' }); pose(LR, { x: 1.4, z: lerp(-52.6, -47.2, k), ry: 0, t, walk: u * 15 + 2, run: 1, expr: 'fear', dirt: true });
    TL2.set([2.0, 7.0, -50.4], [7.0, 3.0, -53.4], 0.9); I.root.visible = true; const ki = ease((u - 0.7) / 2.0); poseImit(I, { x: lerp(-0.4, 8.6, ki), z: lerp(-58.5, -53.4, ki), ry: lerp(0.4, Math.PI / 2, ki), t, crawl: true, walk: t * 9 });
    cam([-4.6, 7.0, -44.0], [5.4, 3.8, -54.0], 54, { t, shake: 0.06 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  [64.0, (ctx, t, u) => {               // Mia sbatte la mano sul pulsante
    hide(); lab(t, { camZ: -50, btn: ramp(u, 0.35, 0.5) }); put(LB, Mi);
    pose(Mi, { x: 3.2, z: -48.6, ry: Math.PI / 2, t, expr: 'scream', aL: [-1.6 * ramp(u, 0, 0.35), 0.1, 0] });
    cam([4.6, 5.4, -45.4], [3.4, 4.5, -48.6], 46, { t, shake: 0.06 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  [SHUT0, (ctx, t, u) => {             // la serranda crolla giù. Allarme.
    hide(); lab(t, { camZ: -52, shutter: ramp(t, SHUT0 + 0.05, SLAM), alarm: 1, btn: 1, flick: 0.3 }); I.root.visible = true;
    TL2.set([2.0, 7.0, -50.4], [7.0, 3.0, -53.4], 1.0); poseImit(I, { x: 9.0, z: -53.0, ry: -Math.PI / 2 + 0.3, t, crouch: 0.6, hunch: 0.6, reach: 0.8, tw: 1 });
    cam([-3.6, 4.6, -50.2], [6, 4.0, -53.4], 50, { t, shake: t > SLAM ? 0.25 * (1 - ramp(t, SLAM, SLAM + 0.8)) : 0.04 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 13 — silenzio. Accanto alla serranda, nel buio, qualcuno si rialza. Alex?
  [67.2, (ctx, t, u) => {
    hide(); lab(t, { camZ: -52, shutter: 1, alarm: 0.4, btn: 1, fe: 0.6, fa: 0 }); put(LB, Mi, LR, EA);
    pose(Mi, { x: 0.4, z: -48.0, ry: Math.PI - 0.6, t, expr: 'fear' }); pose(LR, { x: -2.6, z: -47.6, ry: Math.PI - 0.4, t, expr: 'fear', dirt: true });
    TL2.set([0.6, 8.0, -46.6], [4.0, 3.4, -52.6], 0.35);
    pose(EA, { x: 4.0, z: -52.6, ry: faceTo([4.0, -52.6], [0.4, -48.0]), t, expr: 'neutral', crouch: 1.2 * (1 - ramp(u, 0.4, 1.6)), lean: 0.4 * (1 - ramp(u, 0.4, 1.6)), aL: [-0.6, 0, 0] });
    cam([-0.8, 5.8, -41.2], [2.4, 3.8, -51.0], 46, { t, shake: 0.02 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  // 14 — Mia: «Alex! Ce l'hai fatta!» — lo abbraccia. Di lui non vediamo il volto.
  [T(12) - 0.2, (ctx, t, u) => {
    hide(); lab(t, { camZ: -50, shutter: 1, alarm: 0.3, btn: 1, fe: 0.6, fa: 0 }); put(LB, Mi, EA); const k = ease(u / 1.2);
    pose(EA, { x: 1.0, z: -50.6, ry: faceTo([1.0, -50.6], [0.0, -48.8]), t, expr: 'neutral', aL: [-0.6 - 0.6 * k, 0, 0.3], aR: [-0.6 * k, 0, 0.3] });
    pose(Mi, { x: lerp(-1.2, 0.0, k), z: lerp(-47.0, -48.9, k), ry: faceTo([0.0, -48.9], [1.0, -50.6]), t, expr: u < 1.4 ? 'relief' : 'sad', mouth: say(t, 12), aL: [-1.5 * k, 0, 0.5], aR: [-1.5 * k, 0, 0.5] });
    cam([-4.4, 5.8, -52.6], [0.5, 4.6, -49.7], 46, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  // 15 — fuori. L'alba. Escono dalla botola uno dopo l'altro.
  [72.0, (ctx, t, u) => {
    hide(); dawn(t); put(FO, Mi, LR, EA); FO.scene.add(Mi.root);
    const up = (k0) => clamp((u - k0) / 1.2);
    pose(Mi, { x: lerp(5.0, 2.6, ramp(u, 1.2, 2.4)), y: lerp(-5, 0, ease(up(0))), z: lerp(-30, -26.8, ramp(u, 1.2, 2.4)), ry: 0.4, t, expr: 'relief' });
    pose(LR, { x: lerp(5.0, 7.2, ramp(u, 2.4, 3.4)), y: lerp(-5, 0, ease(up(1.1))), z: lerp(-30, -27.6, ramp(u, 2.4, 3.4)), ry: -0.3, t, expr: 'sad', dirt: true });
    pose(EA, { x: 5.0, y: lerp(-5.5, 0, ease(up(2.4))), z: -30.0, ry: 0.1, t, expr: 'neutral' });
    cam([4.8, 4.4, -16.0], [5.0, 3.2, -30], 44, { t, shake: 0.015 }); render(ctx, FO.scene, { exposure: 1.2 });
  }],
  // 16 — Leo: «È... finita?»
  [T(13) - 0.3, (ctx, t, u) => {
    hide(); dawn(t); put(FO, Mi, LR, EA);
    pose(Mi, { x: 2.6, z: -26.8, ry: 0.4, t, expr: 'sad' }); pose(LR, { x: 7.2, z: -27.6, ry: -0.3, t, expr: 'worry', mouth: say(t, 13), dirt: true }); pose(EA, { x: 5.0, z: -28.4, ry: 0.1, t, expr: 'neutral' });
    cam(lerp3([5.6, 4.6, -18.6], [5.4, 4.6, -19.6], ease(u / 2)), [5.0, 4.0, -28], 46, { t, shake: 0.01 }); render(ctx, FO.scene, { exposure: 1.2 });
  }],
  // 17 — il telefono di Mia vibra. Un messaggio. Dal numero di Alex.
  [78.0, (ctx, t, u) => {
    hide(); dawn(t, { phone: 0.9 }); put(FO, Mi, EA);
    pose(Mi, { x: 2.6, z: -26.8, ry: 0.4, t, expr: u > 3.2 ? 'shock' : 'worry', aR: [-1.3 * ramp(u, 0.3, 0.8), 0, 0.2], head: [0, 0.35 * ramp(u, 0.5, 1.0), 0] });
    pose(EA, { x: 5.0, z: -28.4, ry: 0.1, t, expr: 'neutral' });
    cam([2.0, 5.4, -21.8], [3.4, 4.4, -27.2], 48, { t, shake: 0.01 }); render(ctx, FO.scene, { exposure: 1.2 });
    const k = ramp(u, 0.9, 1.3);
    if (k > 0) { ctx.fillStyle = `rgba(0,0,0,${0.55 * k})`; ctx.fillRect(0, 0, W, H);
      phoneUI(ctx, t, { mode: 'msg', k, scale: 0.92, y: 880, clock: '05:58', from: 'ALEX', text: 'Mia, sono ancora dentro. Quello che è uscito con te non sono io.', reveal: ramp(u, 1.4, 4.4) }); }
  }],
  // 18 — la macchina da presa si gira piano verso Alex. Sorride. (L'orologio è sul polso destro.)
  [83.4, (ctx, t, u) => {
    hide(); dawn(t); put(FO, Mi, EA); const k = ease(u / 4.6);
    pose(Mi, { x: 2.6, z: -26.8, ry: lerp(0.4, faceTo([2.6, -26.8], [5.0, -28.4]), ramp(u, 0.4, 2.0)), t, expr: 'shock', aR: [-1.3, 0, 0.2] });
    pose(EA, { x: 5.0, z: -28.4, ry: lerp(0.5, -0.12, ramp(u, 1.4, 3.0)), t, expr: u > 3.0 ? 'creepy' : 'neutral', head: [0, 0, lerp(0, 0.22, ramp(u, 3.0, 4.4))] });
    cam(lerp3([2.0, 4.95, -22.6], [4.6, 4.85, -24.8], k), lerp3([2.6, 4.75, -26.8], [5.0, 4.85, -28.4], ease(ramp(u, 0.6, 3.4))), lerp(44, 40, k), { t, shake: 0.006 }); render(ctx, FO.scene, { exposure: lerp(1.2, 1.05, k) });
  }],
  [88.6, (ctx, t) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }],
];
function paintKp(n, ok) {
  const c = LB.kp.image.getContext('2d'); c.fillStyle = ok ? '#0a3a14' : '#0a2a14'; c.fillRect(12, 12, 104, 34);
  c.fillStyle = '#3cff8a'; c.font = '34px VT'; c.textAlign = 'center'; c.fillText(ok ? 'APERTO' : ['3', '1', '7', ''].slice(0, Math.max(0, n)).join(' ').padEnd(5, '_'), 64, 40); LB.kp.needsUpdate = true;
}

export function draw(ctx, t) {
  const s = shot(t, SHOTS); s.f(ctx, t, s.u, s.d);
  if (t < 88.6) { subs(ctx, t); post(ctx, t, { black: t > 88.0 ? (t - 88.0) / 0.6 : 0, tint: t < 72 ? 'rgba(120,10,10,0.25)' : null, vig: t > 72 ? 0.6 : 0.75 }); }
}

function buildCues() {
  const C = (t, s, v = 1, p = 0, d) => meta.cues.push({ t: +t.toFixed(3), s, v, p, ...(d ? { d } : {}) });
  const Mu = (t, m) => meta.mus.push({ t: +t.toFixed(3), m });
  C(0, 'amb_room', 0.5, 0, 72); C(0, 'glitch', 0.35); C(0.05, 'hit', 0.45); C(0, 'breath', 0.35, 0, 6); C(3.0, 'whoosh', 0.2);
  C(8.6, 'steps_metal', 0.45, 0, 2); C(11.2, 'beep', 0.6, 0.3); C(11.75, 'beep', 0.6, 0.3); C(12.3, 'beep', 0.6, 0.3); C(13.0, 'click', 0.6, 0.3);
  C(13.5, 'door_long', 0.7); C(15.0, 'chain', 0.4, 0, 1.4); C(19.4, 'chain', 0.6, 0.3, 1.4); C(21.0, 'chain', 0.5, 0.3, 1.4); C(22.4, 'thud', 0.4, 0.3);
  C(45.4, 'neon', 0.5, 0, 3); C(46.4, 'creak_above', 0.5, 0); C(47.6, 'sting', 0.4); C(48.6, 'hit', 0.95); C(48.7, 'screech', 0.45); C(51.2, 'glitch', 0.45); C(53.2, 'screech', 0.35);
  C(55.0, 'steps_run_metal', 0.75, 0, 7.4); C(55.0, 'breath', 0.45, 0, 7); C(55.3, 'distant_voices', 0.3, 0, 6); C(61.0, 'whoosh', 0.4);
  C(64.35, 'click', 0.8, 0.4); C(64.4, 'alarm', 0.5, 0.3, 5.5); C(SHUT0, 'shutter', 0.9, 0.4); C(SLAM + 0.3, 'thud', 0.6, 0.5); C(66.4, 'thud', 0.5, 0.5); C(67.0, 'thud', 0.4, 0.5);
  C(67.6, 'breath', 0.3, 0, 3); C(72.0, 'amb_forest', 0.4, 0, 16.6); C(72.0, 'birds', 0.5, 0, 16.6); C(72.0, 'ladder', 0.4, 0, 3);
  for (let k = 0; k < 2; k++) C(78.3 + k * 0.5, 'vibrate', 0.6, -0.2); C(79.0, 'msg_ping', 0.5);
  C(83.4, 'riser', 0.25, 0, 5); C(86.2, 'whisper', 0.3, 0.3, 2.4); C(88.55, 'hit', 0.7);
  Mu(0, 'tense'); Mu(10.5, 'silence'); Mu(13.4, 'dread'); Mu(15.6, 'calm'); Mu(34.8, 'tense'); Mu(43.6, 'silence'); Mu(46.2, 'dread'); Mu(48.6, 'reveal');
  Mu(55.0, 'chase'); Mu(SLAM, 'silence'); Mu(67.6, 'dread'); Mu(69.2, 'calm'); Mu(72.0, 'hope'); Mu(78.0, 'silence'); Mu(83.2, 'dread'); Mu(88.55, 'silence');
}
