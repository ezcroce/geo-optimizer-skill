// NON RISPONDERE AL BUIO — Episodio 4 «LA STANZA 03:17»
// Riprende dalla prova dei polsi: il vero Alex ha l'orologio sul sinistro. L'altro è sparito. E Leo non c'è più.
// Il berretto di Leo accanto a una botola: PROGETTO ECO. Sotto il bosco, un laboratorio abbandonato.
// Documenti: «Le copie sono SPECULARI» · «CREATO QUI». Le cassette del dottore (la stessa voce del bosco): giorno 41.
// Una registrazione di Leo prigioniero nella STANZA 03:17, datata 12 ottobre: un mese prima. Il Leo che era con loro... non era Leo.
// Salta la corrente. Dall'altoparlante, la voce di Leo: «Ragazzi... sono ancora qui sotto. Ma non fidatevi di Alex».
import { THREE, boot, T, T1, say, cam, render, post, subs, titleCard, endCard, glitch, vhs, pose, flashlight, torch, faceTo, put, imitatore, poseImit,
  shot, lerp, lerp3, ramp, ease, clamp, noise, rr, W, H } from './nrb_engine.js';
import { makeAlex, makeMia, makeLeo, makeDoc } from './nrb_cast.js';
import { setForest, setLab } from './nrb_sets.js';
export { W, H };
export const meta = { DUR: 90, cues: [], mus: [] };
let FO, LB, A, Mi, LR, D, I, FA, FM, FD, TR, TL2, SHOTS; const V = new THREE.Vector3();
const hide = () => [A, Mi, LR, D].forEach(c => { c.root.visible = false; }); 

export async function init() {
  await boot('nrb4');
  FO = setForest(); LB = setLab();
  A = makeAlex(); Mi = makeMia(); LR = makeLeo({ real: true }); D = makeDoc(); I = imitatore(); LB.scene.add(I.root);
  FA = flashlight(A, 'R', { shadow: true, int: 150 });
  FM = flashlight(Mi, 'R', { phone: true, int: 55, angle: 0.5, beamOp: 0.035, beamR: 4, beamL: 12 });
  FD = flashlight(D, 'R', { int: 0 }); FD.set(0); FD.g.visible = false;
  TR = torch(FO.scene, { int: 170, angle: 0.3, shadow: true });
  TL2 = torch(LB.scene, { int: 120, angle: 0.35 });
  SHOTS = mkShots(); buildCues();
}

const POWER_OFF = 72.6;
function wood(t, o = {}) { FO.update(t, { ring: 0, things: true, hatch: true, beanie: o.beanie ?? true, lid: o.lid ?? 0 }); FO.hemi.intensity = 0.62; FA.set(o.fa ?? 1); FM.set(1); FM.screen.material.emissiveIntensity = 0.5; TR.set([0, 30, 0], [0, 0, 0], 0); I.root.visible = false; }
function lab(t, o = {}) {
  const off = t > POWER_OFF;
  LB.update(t, { flick: o.flick ?? 0.25, power: off ? 0.0 : (o.power ?? 1), camZ: o.camZ ?? -28, red: o.red ?? (off ? 1.4 : 0.6), bulb: o.bulb ?? 1, shutter: o.shutter ?? 1, alarm: o.alarm ?? 0 });
  LB.hemi.intensity = off ? 0.25 : 0.55; FA.set(o.fa ?? (off ? 1 : 0.6)); FM.set(o.fm ?? 1); FM.screen.material.emissiveIntensity = 0.5;
  TL2.set([0, 30, 0], [0, 0, 0], 0); I.root.visible = false; LB.contGlass.visible = false;
}
function paintMon(mode, t) {          // i monitor della scrivania (in 3D): statico, poi la cassetta
  const c = LB.monTex.image.getContext('2d');
  if (mode === 'off') { c.fillStyle = '#050806'; c.fillRect(0, 0, 256, 192); }
  else { const r = Math.floor(t * 30); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${150 + (i * r) % 100},${180 + (i * 7 * r) % 70},${160},0.5)`; c.fillRect(0, (i * 37 + r * 13) % 192, 256, 3); }
    c.fillStyle = mode === 'leo' ? 'rgba(60,40,20,0.55)' : 'rgba(20,60,50,0.55)'; c.fillRect(0, 0, 256, 192); c.fillStyle = '#e8e8e8'; c.font = '26px VT'; c.fillText(mode === 'leo' ? '12 OTT 03:17' : 'GIORNO 41', 12, 180); }
  LB.monTex.needsUpdate = true;
}
function docUI(ctx, k) {              // il documento a tutto quadro (grande, leggibile)
  if (k <= 0) return; const img = LB.docTex.image;
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, 800); ctx.rotate(0.02); const w = 860, h = w * img.height / img.width;
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 30; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
}

// laboratorio: alla scrivania (-4.4, -29) · Mia (-1.4, -27.6) · Alex (-1.2, -30.6)
const mkShots = () => [
  // 0 — GANCIO: Mia afferra il polso di Alex. Sinistro.
  [0, (ctx, t, u) => {
    hide(); wood(t, { beanie: false }); put(FO, A, Mi);
    pose(A, { x: -2.6, z: -5.6, ry: faceTo([-2.6, -5.6], [0.2, -8.4]), t, expr: 'fear', aL: [-1.3, 0.3, 0], aR: [-0.8, 0, 0] });
    pose(Mi, { x: -0.6, z: -8.2, ry: faceTo([-0.6, -8.2], [-2.6, -5.6]), t, expr: u < 1.2 ? 'scream' : 'relief', mouth: say(t, 0), aR: [-1.3, -0.3, 0], aL: [-1.2, 0.2, 0] });
    cam(lerp3([3.0, 6.2, -2.6], [2.6, 6.0, -3.2], ease(u / 3.5)), [-1.4, 4.0, -7.0], 50, { t, shake: 0.04 }); render(ctx, FO.scene, { exposure: 1.45 });
    glitch(ctx, t, u < 0.2 ? 0.9 : 0);
  }],
  // 1 — «Dov'è Leo? Leo!» — dove c'era Leo, non c'è nessuno
  [3.55, (ctx, t, u) => {
    hide(); wood(t, { beanie: false }); put(FO, A, Mi);
    pose(A, { x: -2.6, z: -5.6, ry: lerp(faceTo([-2.6, -5.6], [0.2, -8.4]), Math.PI - 0.3, ramp(u, 0, 0.6)), t, expr: 'scream', mouth: say(t, 1), aR: [-1.4, 0, 0] });
    pose(Mi, { x: -0.6, z: -8.2, ry: Math.PI - 0.2, t, expr: 'fear' });
    cam([-0.4, 6.6, -1.2], [1.6, 3.6, -14], 50, { t, shake: 0.04 }); render(ctx, FO.scene, { exposure: 1.45 });
  }],
  // 2 — lo cercano tra gli alberi. Titolo.
  [6.0, (ctx, t, u) => {
    hide(); wood(t, { beanie: true }); put(FO, A, Mi); const z = -16 - u * 3.2, ph = u * 5;
    pose(A, { x: 1.2, z, ry: Math.PI + Math.sin(u * 1.5) * 0.4, t, walk: ph, amp: 0.3, expr: 'fear', aR: [-1.4, 0, 0] }); pose(Mi, { x: 3.4, z: z + 0.8, ry: Math.PI, t, walk: ph + 1, amp: 0.3, expr: 'fear' });
    cam([-5.0, 4.4, z + 3.5], [2.4, 4.6, z - 2], 46, { t, shake: 0.03 }); render(ctx, FO.scene, { exposure: 1.4 });
    titleCard(ctx, t, 6.2, 4, 'LA STANZA 03:17', { y: 330 });
  }],
  // 3 — la torcia trova il berretto di Leo… e una botola
  [9.85, (ctx, t, u) => {
    hide(); wood(t, { fa: 0 }); const k = ramp(u, 1.2, 2.4);
    TR.set([2.0, 4.6, -21.5], lerp3([2.4, 0.3, -27.6], [5, 0.3, -30], k), 1);
    cam(lerp3([2.2, 4.4, -22.0], [2.6, 4.6, -22.6], ease(u / 3.2)), lerp3([2.4, 0.4, -27.6], [4.6, 0.4, -30], k), 40, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.35 });
  }],
  // 4 — «È sceso lì sotto. Andiamo.» — Alex apre la botola
  [13.05, (ctx, t, u) => {
    hide(); wood(t, { lid: ramp(u, 0.9, 2.3) }); put(FO, A, Mi);
    pose(A, { x: 5.0, z: -26.4, ry: Math.PI, t, expr: 'determined', mouth: say(t, 3), crouch: 0.5 * ramp(u, 0.5, 1.0), aL: [-0.9, 0, 0], aR: [-1.3, 0, 0] });
    pose(Mi, { x: 2.0, z: -26.0, ry: Math.PI - 0.6, t, expr: 'fear' });
    cam([10.5, 7.0, -22.0], [4.6, 2.4, -29], 48, { t, shake: 0.02 }); render(ctx, FO.scene, { exposure: 1.4 });
  }],
  // 5 — giù per la scala, nel buio
  [15.6, (ctx, t, u) => {
    hide(); lab(t, { power: 0, red: 0.3, fa: 1, fm: 0, camZ: 6 }); put(LB, A); const y = lerp(7.0, 0, ease(u / 3.6));
    pose(A, { x: 0, y, z: 6.9, ry: 0, t, expr: 'fear', aL: [-2.6 + Math.sin(u * 6) * 0.3, 0, 0], aR: [-1.6, 0, 0], lL: Math.sin(u * 6) * 0.4, lR: -Math.sin(u * 6) * 0.4 });
    cam([1.8, 2.4, -0.2], [0, y + 3.4, 7.2], 56, { t, shake: 0.02 }); render(ctx, LB.scene, { exposure: 1.3 });
  }],
  // 6 — i neon si accendono uno dopo l'altro
  [19.4, (ctx, t, u) => {
    hide(); lab(t, { power: clamp(u / 2.5) * (Math.sin(u * 37) > -0.3 ? 1 : 0.2), flick: 1 - ramp(u, 1.5, 3.4) * 0.7, camZ: 0 }); put(LB, A, Mi);
    pose(A, { x: -1.0, z: 4.6, ry: Math.PI, t, expr: 'fear', aR: [-1.3, 0, 0] }); pose(Mi, { x: 1.6, z: 5.0, ry: Math.PI + 0.2, t, expr: 'fear' });
    cam([0.6, 5.0, 7.4], [0, 4.2, -40], 50, { t, shake: 0.02 }); render(ctx, LB.scene, { exposure: 1.35 });
  }],
  // 7 — Mia: «Un laboratorio. Sotto il bosco.»
  [T(4) - 0.25, (ctx, t, u) => {
    hide(); lab(t, { camZ: 0 }); put(LB, A, Mi); pose(Mi, { x: 1.6, z: 5.0, ry: Math.PI + 0.2, t, expr: 'fear', mouth: say(t, 4), head: [0.3, -0.1, 0] });
    pose(A, { x: -1.0, z: 4.6, ry: Math.PI, t, expr: 'fear', aR: [-1.3, 0, 0] });
    cam([2.2, 5.0, 1.4], [1.6, 4.8, 5.0], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.35 });
  }],
  // 8 — lungo il corridoio: le celle di vetro. Vuote.
  [26.0, (ctx, t, u) => {
    hide(); lab(t, { camZ: -14 }); put(LB, A, Mi); const z = -6 - u * 4.6, ph = u * 6;
    pose(A, { x: -1.0, z, ry: Math.PI, t, walk: ph, amp: 0.3, expr: 'fear', aR: [-1.3, 0.4, 0], head: [0.6, 0, 0] }); pose(Mi, { x: 1.6, z: z + 1, ry: Math.PI, t, walk: ph + 1, amp: 0.3, expr: 'worry', head: [-0.5, 0, 0] });
    cam([4.4, 5.4, z - 5], [-1.0, 4.4, z + 2], 50, { t, shake: 0.02 }); render(ctx, LB.scene, { exposure: 1.35 });
  }],
  // 9 — la scrivania: il documento
  [29.0, (ctx, t, u) => {
    hide(); lab(t); put(LB, A, Mi); paintMon('off', t);
    pose(Mi, { x: -1.6, z: -29.4, ry: -Math.PI / 2, t, expr: 'worry', lean: 0.2, aL: [-1.0, 0, 0], aR: [-1.0, 0, 0] });
    cam([1.6, 7.0, -27.6], [-3.8, 3.4, -29.4], 44, { t }); render(ctx, LB.scene, { exposure: 1.35 });
    docUI(ctx, ramp(u, 0.6, 1.0) * (1 - ramp(u, 4.3, 4.6)));
  }],
  [33.7, (ctx, t, u) => {               // Mia: «Le copie sono speculari. Ecco perché l'orologio.»
    hide(); lab(t); put(LB, A, Mi); paintMon('off', t);
    pose(Mi, { x: -1.6, z: -29.4, ry: -Math.PI / 2 + 0.5, t, expr: 'determined', mouth: say(t, 5), head: [0.4, 0, 0] });
    pose(A, { x: 1.0, z: -31.0, ry: -1.0, t, expr: 'fear', aR: [-1.0, 0, 0] });
    cam([-3.8, 5.0, -27.0], [-1.6, 4.8, -29.4], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 10 — Alex: «Non l'hanno trovato. L'hanno creato. Qui.»
  [T(6) - 0.2, (ctx, t, u) => {
    hide(); lab(t); put(LB, A, Mi); paintMon('off', t);
    pose(A, { x: 1.0, z: -31.0, ry: -1.9, t, expr: 'determined', mouth: say(t, 6), aR: [-1.0, 0, 0], head: [0, -0.1, 0] });
    pose(Mi, { x: -1.6, z: -29.4, ry: -Math.PI / 2 + 0.5, t, expr: 'worry' });
    cam([-2.6, 5.1, -32.6], [1.0, 4.8, -31.0], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 11 — i monitor si accendono da soli
  [40.6, (ctx, t, u) => {
    hide(); lab(t); put(LB, A, Mi); paintMon(u > 0.4 ? 'doc' : 'off', t);
    pose(Mi, { x: -1.6, z: -29.4, ry: lerp(-Math.PI / 2 + 0.5, -Math.PI / 2, ramp(u, 0.5, 1.2)), t, expr: 'shock' }); pose(A, { x: 1.0, z: -31.0, ry: lerp(-1.0, -Math.PI / 2 - 0.2, ramp(u, 0.6, 1.3)), t, expr: 'shock', aR: [-1.0, 0, 0] });
    cam(lerp3([0.6, 5.8, -25.6], [0.2, 5.6, -26.4], ease(u / 3.8)), [-4.6, 4.4, -29.2], 46, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 12 — la cassetta: il dottore, giorno 41. Dietro il vetro, qualcosa di altissimo.
  [44.4, (ctx, t, u) => {
    hide(); lab(t, { camZ: -46, red: 0, shutter: 0, alarm: 0.3, flick: 0.1, fa: 0, fm: 0 }); put(LB, D); LB.contGlass.visible = true;
    pose(D, { x: 0.7, z: -52.4, ry: faceTo([0.7, -52.4], [-4.6, -47.0]), t, expr: u > 4.3 ? 'fear' : 'worry', mouth: say(t, 7, 8), head: [0, 0.08, 0] });
    I.root.visible = true; poseImit(I, { x: 8.6, z: -53.0, ry: -Math.PI / 2, t, reach: 0.55, tw: 0.2 });
    cam([-4.8 + noise(t, 1) * 0.06, 6.4, -46.2], [6, 6.4, -53.0], 62, { t, shake: 0.02 }); render(ctx, LB.scene, { exposure: 1.1 });
    vhs(ctx, t, 'GIORNO 41  -  1987', { cam: 'LAB 2' });
  }],
  // 13 — Mia: «È la voce dell'audio. Quello del bosco.»
  [T(9) - 0.25, (ctx, t, u) => {
    hide(); lab(t); put(LB, A, Mi); paintMon('doc', t);
    pose(Mi, { x: -1.6, z: -29.4, ry: -Math.PI / 2, t, expr: 'fear', mouth: say(t, 9), head: [0.3, 0, 0] });
    pose(A, { x: 1.0, z: -31.0, ry: -Math.PI / 2 - 0.2, t, expr: 'fear', aR: [-1.0, 0, 0] });
    cam([-4.4, 5.1, -26.6], [-1.6, 4.8, -29.4], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 14 — la cassetta cambia da sola. STANZA 03:17. Leo, legato alla sedia. 12 OTTOBRE.
  [56.6, (ctx, t, u) => {
    hide(); lab(t, { camZ: -70, red: 0, fa: 0, fm: 0, bulb: 1.2 }); put(LB, LR);
    pose(LR, { x: 0, y: 0.15, z: -72.2, ry: 0, t, expr: u > 4.6 ? 'scream' : 'sad', mouth: say(t, 10), dirt: true, lL: -1.5, lR: -1.5, aL: [0.25, 0, -0.2], aR: [0.25, 0, -0.2], head: [0, lerp(0.35, -0.25, ramp(u, 3.6, 4.6)), 0] });
    cam([4.6, 8.3, -65.0], [0, 3.6, -72], 54, { t, shake: 0.01 }); render(ctx, LB.scene, { exposure: 1.25 });
    vhs(ctx, t, '12 OTT   03:17', { cam: 'CAM 03' }); glitch(ctx, t, u < 0.3 ? 1 : 0);
  }],
  // 15 — Alex: «Dodici ottobre? Ma è un mese fa.»
  [T(11) - 0.2, (ctx, t, u) => {
    hide(); lab(t); put(LB, A, Mi); paintMon('leo', t);
    pose(A, { x: 1.0, z: -31.0, ry: -Math.PI / 2 - 0.2, t, expr: 'shock', mouth: say(t, 11), aR: [-1.0, 0, 0] });
    cam([-2.9, 5.1, -31.8], [1.0, 4.8, -31.0], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 16 — Mia: «Un mese fa Leo era con noi. Tutti i giorni.»
  [T(12) - 0.2, (ctx, t, u) => {
    hide(); lab(t); put(LB, A, Mi); paintMon('leo', t);
    pose(Mi, { x: -1.6, z: -29.4, ry: -Math.PI / 2 + 0.7, t, expr: 'fear', mouth: say(t, 12), head: [0.2, 0.1, 0] });
    cam([-4.5, 5.1, -26.6], [-1.6, 4.8, -29.4], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 17 — salta la corrente. Solo la luce rossa, in fondo: STANZA 03:17.
  [72.0, (ctx, t, u) => {
    hide(); lab(t, { camZ: -32 }); put(LB, A, Mi); paintMon(t > POWER_OFF ? 'off' : 'leo', t);
    pose(A, { x: 1.0, z: -31.0, ry: lerp(-Math.PI / 2 - 0.2, Math.PI, ramp(u, 1.2, 2.2)), t, expr: 'fear', aR: [-1.45, 0, 0] });
    pose(Mi, { x: -1.6, z: -29.4, ry: lerp(-1.0, Math.PI + 0.2, ramp(u, 1.4, 2.4)), t, expr: 'fear' });
    cam([-3.4, 6.6, -24.6], [0, 4.2, -64], 46, { t, shake: 0.02 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 18 — l'altoparlante gracchia
  [76.0, (ctx, t, u) => {
    hide(); lab(t, { camZ: -46 }); TL2.set([0, 4.5, -38], [5.6, 7.2, -46], 0.5);
    cam(lerp3([2.4, 5.2, -42.0], [3.2, 5.8, -43.0], ease(u / 2.6)), [5.6, 7.0, -46], 40, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  // 19 — «Ragazzi... sono ancora qui sotto.»
  [78.6, (ctx, t, u) => {
    hide(); lab(t, { camZ: -38 }); put(LB, A, Mi);
    pose(A, { x: 0.6, z: -36.0, ry: Math.PI - 0.4, t, expr: 'fear', aR: [-1.45, 0, 0], head: [0, -0.3, 0] }); pose(Mi, { x: -1.8, z: -35.2, ry: Math.PI - 0.3, t, expr: 'fear', head: [0, -0.3, 0] });
    cam([-0.6, 3.2, -41.5], [-0.6, 5.0, -35.6], 50, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  // 20 — «Ma non fidatevi di Alex.» — Mia si volta piano verso Alex
  [T(14) - 0.15, (ctx, t, u) => {
    hide(); lab(t, { camZ: -38 }); put(LB, A, Mi);
    pose(Mi, { x: -1.8, z: -35.2, ry: lerp(Math.PI - 0.3, Math.PI / 2 + 0.6, ramp(u, 0.6, 1.6)), t, expr: 'fear', head: [lerp(0, 0.3, ramp(u, 0.6, 1.6)), -0.1, 0] });
    pose(A, { x: 0.6, z: -36.0, ry: Math.PI - 0.4, t, expr: 'fear', aR: [-1.45, 0, 0] });
    cam([-2.6, 5.0, -38.8], [-1.8, 4.8, -35.2], 42, { t, shake: 0.015 }); render(ctx, LB.scene, { exposure: 1.45 });
  }],
  [84.0, (ctx, t, u) => {               // Alex, nella luce rossa
    hide(); lab(t, { camZ: -38, fa: 0.35 }); put(LB, A);
    pose(A, { x: 0.6, z: -36.0, ry: lerp(Math.PI - 0.4, -1.2, ramp(u, 0.2, 1.0)), t, expr: 'fear', aR: [-0.6, 0, 0] });
    cam(lerp3([-2.8, 5.0, -38.8], [-2.4, 4.95, -38.4], ease(u / 1.6)), [0.6, 4.8, -36.0], 40, { t, shake: 0.01 }); render(ctx, LB.scene, { exposure: 1.4 });
  }],
  [86.0, (ctx, t) => { endCard(ctx, t, 86.5, 'ULTIMO EPISODIO', 'NON SIAMO MAI STATI SOLI'); }],
];

export function draw(ctx, t) {
  const s = shot(t, SHOTS); s.f(ctx, t, s.u, s.d);
  if (t < 86.0) { subs(ctx, t); post(ctx, t, { black: t > 85.4 ? (t - 85.4) / 0.5 : 0, tint: t > POWER_OFF && t < 86 ? 'rgba(140,10,10,0.35)' : null }); }
}

function buildCues() {
  const C = (t, s, v = 1, p = 0, d) => meta.cues.push({ t: +t.toFixed(3), s, v, p, ...(d ? { d } : {}) });
  const Mu = (t, m) => meta.mus.push({ t: +t.toFixed(3), m });
  C(0, 'amb_forest', 0.55, 0, 15.6); C(0, 'glitch', 0.4); C(0.1, 'hit', 0.5); C(3.6, 'wind_gust', 0.35);
  C(6.0, 'steps_leaves', 0.45, 0, 3.8); C(9.9, 'whoosh', 0.25); C(11.0, 'sting', 0.3);
  C(13.9, 'hatch', 0.8, 0.2); C(15.6, 'ladder', 0.5, 0, 3.6); C(15.6, 'amb_lab', 0.55, 0, 56.8);
  C(19.4, 'neon', 0.55, 0, 3.4); C(19.5, 'click', 0.5); C(20.6, 'click', 0.4, 0.2); C(21.8, 'click', 0.3, -0.2);
  C(26.0, 'steps_metal', 0.4, 0, 3); C(29.6, 'sting', 0.25);
  C(40.9, 'click', 0.6, -0.3); C(41.0, 'static', 0.35, -0.3, 3.4); C(44.4, 'vhs', 0.6, 0, 8.2); C(49.0, 'riser', 0.2, 0, 3); C(52.2, 'glitch', 0.4);
  C(56.6, 'glitch', 0.6); C(56.6, 'vhs', 0.6, 0, 8.2); C(56.7, 'chain', 0.5, 0, 1.4); C(60.0, 'chain', 0.35, 0, 1.4); C(64.2, 'sting', 0.45);
  C(POWER_OFF, 'power_down', 0.9); C(POWER_OFF + 0.05, 'thud', 0.8); C(POWER_OFF + 0.1, 'amb_room', 0.5, 0, 13); C(73.4, 'heartbeat', 0.5, 0, 5);
  C(76.4, 'pa_on', 0.7, 0.5); C(78.6, 'static', 0.2, 0.5, 5); C(83.4, 'hit', 0.6); C(85.4, 'impact', 0.7);
  Mu(0, 'pulse'); Mu(6.0, 'tense'); Mu(15.5, 'silence'); Mu(19.4, 'calm'); Mu(26.0, 'tense'); Mu(44.3, 'silence'); Mu(52.4, 'tense'); Mu(56.5, 'silence');
  Mu(64.3, 'dread'); Mu(POWER_OFF, 'silence'); Mu(78.5, 'dread'); Mu(83.3, 'reveal'); Mu(85.4, 'silence'); Mu(86.4, 'end');
}
