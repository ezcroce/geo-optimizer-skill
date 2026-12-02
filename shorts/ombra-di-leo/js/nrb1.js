// NON RISPONDERE AL BUIO — Episodio 1 «LA VOCE NELLA CASA»
// Gancio: Alex riceve una chiamata da Mia, che è accanto a lui con il telefono spento. La voce lo chiama alla casa abbandonata.
// Dentro: il muro delle persone scomparse (tutte alle 03:17) e una foto dei tre ragazzi scattata stanotte, con la faccia di Leo cancellata.
// Dal piano di sopra, la voce di Alex. Il vero Alex è con loro. In cima alle scale c'è un altro Alex (orologio sul polso DESTRO).
// Dettagli che torneranno: 03:17 · l'orologio sul polso sbagliato · la faccia di Leo cancellata · la toppa del berretto di Leo (a destra: è una copia).
import { THREE, boot, TL, T, T1, M, say, cam, render, post, subs, titleCard, endCard, phoneUI, glitch, pose, flashlight, torch, faceTo, put,
  shot, lerp, lerp3, ramp, ease, clamp, noise, W, H } from './nrb_engine.js';
import { makeAlex, makeMia, makeLeo } from './nrb_cast.js';
import { setStreet, setHall } from './nrb_sets.js';
export { W, H };
export const meta = { DUR: 90, cues: [], mus: [] };
let ST, HA, A, Mi, L, EA, FA, FM, PH, TH, TS, phoneL;
const ALL = () => [A, Mi, L, EA];
const hide = () => ALL().forEach(c => { c.root.visible = false; });

export async function init() {
  await boot('nrb1');
  ST = setStreet(); HA = setHall();
  A = makeAlex(); Mi = makeMia(); L = makeLeo({ echo: true }); EA = makeAlex(true);
  FA = flashlight(A, 'R', { shadow: true, int: 130 });
  FM = flashlight(Mi, 'R', { phone: true, int: 55, angle: 0.5, beamOp: 0.035, beamR: 4, beamL: 12 });
  PH = flashlight(A, 'L', { phone: true, int: 0 }); PH.set(0);
  phoneL = new THREE.PointLight(0xbcd6ff, 0, 5, 1.6); phoneL.position.set(0, 0.6, 0.5); PH.g.add(phoneL);
  TH = torch(HA.scene, { shadow: true, int: 150, angle: 0.3 });
  TS = torch(ST.scene, { int: 260, angle: 0.55, dist: 90, color: 0x9db4e0, beamOp: 0 });
  SHOTS = mkShots(); buildCues();
}

// ------------------------------------------------------------------ inquadrature
// strada: Alex (5,12) · Mia (7.3,12.3) · Leo (2.9,12.7) sotto il lampione
const KA = [5, 12], KM = [7.3, 12.3], KL = [2.9, 12.7];
function streetKids(t, o = {}) {
  TS.set([0, 30, 0], [0, 0, 0], 0);
  ST.upWin.material.emissiveIntensity = 0;
  put(ST, A, Mi, L);
  pose(A, { x: KA[0], z: KA[1], ry: o.ryA ?? 0.15, t, expr: o.eA || 'worry', mouth: say(t, 0, 4), head: o.hA || [0, 0, 0], aL: o.aLA ?? [-1.0, 0, 0.25] });
  pose(Mi, { x: KM[0], z: KM[1], ry: o.ryM ?? -0.35, t, expr: o.eM || 'worry', mouth: say(t, 1), head: o.hM || [0, 0, 0], aR: o.aRM ?? [-0.9, 0, 0.2] });
  pose(L, { x: KL[0], z: KL[1], ry: o.ryL ?? 0.45, t, expr: o.eL || 'neutral', mouth: say(t, 3), head: o.hL || [0, 0, 0] });
  FA.g.visible = false; PH.g.visible = true; FA.set(0); FM.set(0); FM.screen.material.emissiveIntensity = 0; PH.set(0); PH.screen.material.emissiveIntensity = 0.9; phoneL.intensity = o.phone ?? 4;
}
function hallSetup(t) { HA.update(t); FA.g.visible = true; FA.set(1); FM.set(1); FM.screen.material.emissiveIntensity = 0.5; PH.g.visible = false; phoneL.intensity = 0; HA.moonSpot.intensity = 120; TH.set([0, 0, 0], [0, -1, 0], 0); }

let SHOTS;
const mkShots = () => [
  // 0 — GANCIO: il telefono squilla. È Mia. Ma Mia è accanto a lui.
  [0, (ctx, t, u) => {
    hide(); ST.update(t); streetKids(t, { eA: 'worry', eM: 'fear', hA: [0, 0.35, 0], hM: [-0.5, 0.15, 0] });
    cam([6.2, 4.4, lerp(19.0, 20.0, u / 1.6)], [6.1, 3.9, 12], 50, { t, shake: 0.03 }); render(ctx, ST.scene, { exposure: 1.25 });
    const k = 1 - ramp(u, 0.55, 1.35);
    ctx.fillStyle = `rgba(0,0,0,${0.75 * k})`; ctx.fillRect(0, 0, W, H);
    phoneUI(ctx, t, { mode: 'call', name: 'MIA', k: clamp(k * 1.2), scale: lerp(0.38, 1.0, k), y: lerp(1150, 900, k), shake: 4 * k });
  }],
  // 1 — Alex si gira verso Mia
  [1.6, (ctx, t, u) => {
    hide(); ST.update(t); streetKids(t, { eA: 'fear', eM: 'worry', hA: [0.65, 0.05, 0], hM: [-0.55, 0, 0] });
    cam([5.0, 5.2, 16.4], [5.6, 4.7, 12], 44, { t, shake: 0.02 }); render(ctx, ST.scene, { exposure: 1.3 });
  }],
  // 2 — Mia mostra il suo telefono: spento
  [3.85, (ctx, t, u) => {
    hide(); ST.update(t); streetKids(t, { eA: 'fear', eM: 'fear', hA: [0.6, 0, 0], hM: [-0.15, 0.1, 0], aRM: [-1.45 + ramp(u, 0, 0.6) * -0.05, 0.2, 0.05] });
    cam([7.7, 5.1, 16.6], [7.2, 4.4, 12], 44, { t, shake: 0.02 }); render(ctx, ST.scene, { exposure: 1.3 });
    titleCard(ctx, t, 4.3, 1, 'LA VOCE NELLA CASA', { y: 330 });
  }],
  // 3 — risponde: «In chiamata»
  [7.35, (ctx, t, u) => {
    hide(); ST.update(t); streetKids(t, { eA: 'fear', eM: 'fear', hA: [0, 0.4, 0], hM: [-0.5, 0.2, 0] });
    cam([5.8, 5.0, 15.0], [5.6, 4.2, 12], 40, { t, shake: 0.02 }); render(ctx, ST.scene, { exposure: 1.2 });
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
    phoneUI(ctx, t, { mode: u < 0.7 ? 'call' : 'active', name: 'MIA', scale: 0.82, y: 880, shake: u < 0.7 ? 4 : 0, sub: 'In chiamata', under: u > 0.7 ? 'Posizione: casa in fondo alla strada' : null });
  }],
  // 4 — la voce di "Mia" dal telefono; in fondo alla strada, la casa abbandonata
  [T(2) - 0.45, (ctx, t, u, d) => {
    hide(); ST.update(t); streetKids(t, { ryA: Math.PI, ryM: Math.PI - 0.1, ryL: Math.PI + 0.15, eA: 'fear', phone: 2 });
    const k = ease(u / d);
    cam(lerp3([5.6, 6.4, 22.5], [5.0, 5.8, 17.5], k), [0.5, 7.5, -66], 46, { t, shake: 0.02 }); render(ctx, ST.scene, { exposure: 1.35 });
  }],
  // 5 — Leo: «Scherzo bellissimo»
  [T(3) - 0.3, (ctx, t, u) => {
    hide(); ST.update(t); streetKids(t, { eL: u < 1.6 ? 'smirk' : 'worry', hL: [-0.4, 0, 0], ryL: 0.6, eA: 'fear' });
    cam([3.0, 5.0, 16.9], [3.4, 4.5, 12.6], 42, { t, shake: 0.02 }); render(ctx, ST.scene, { exposure: 1.3 });
  }],
  // 6 — Alex: «Era la sua voce» e si incammina
  [T(4) - 0.2, (ctx, t, u) => {
    hide(); ST.update(t); const turn = ramp(u, 2.4, 3.0);
    streetKids(t, { eA: 'determined', hA: [-0.5 * (1 - turn), 0, 0], ryA: lerp(0.4, Math.PI, turn), eL: 'worry', ryL: 0.9 });
    cam([5.4, 5.1, 16.8], [4.9, 4.6, 12], 42, { t, shake: 0.02 }); render(ctx, ST.scene, { exposure: 1.3 });
  }],
  // 7 — camminano verso la casa (camera dietro di loro)
  [21.2, (ctx, t, u) => {
    hide(); ST.update(t); put(ST, A, Mi, L); const z = 7 - u * 4.2, ph = u * 7.5;
    pose(A, { x: 4.2, z, ry: Math.PI, t, walk: ph, expr: 'determined', aL: [-0.6, 0, 0.1] });
    pose(Mi, { x: 6.4, z: z + 0.8, ry: Math.PI - 0.08, t, walk: ph + 1.4, expr: 'worry' });
    pose(L, { x: 2.2, z: z + 1.7, ry: Math.PI + 0.1, t, walk: ph + 2.6, expr: 'worry', head: [Math.sin(u * 2) * 0.5, 0, 0] });
    FA.set(0); FM.set(0); PH.set(0); PH.g.visible = false; FA.g.visible = false; phoneL.intensity = 0;
    cam([4.8, 5.8, z + 10], [2, 6, z - 50], 50, { t, shake: 0.06 }); render(ctx, ST.scene, { exposure: 1.3 });
  }],
  // 8 — al cancello: si apre da solo. Poi la porta.
  [25.0, (ctx, t, u) => {
    hide(); TS.set([14, 26, -40], [0, 5, -62], 1, false); ST.update(t, { gate: lerp(0, 1.25, ramp(u, 0.2, 1.6)), door: lerp(0.05, 1.15, ramp(u, 1.8, 4.6)) }); put(ST, A, Mi, L);
    pose(A, { x: 0.6, z: -46.5, ry: Math.PI, t, expr: 'fear' }); pose(Mi, { x: 2.6, z: -46, ry: Math.PI - 0.1, t, expr: 'fear' }); pose(L, { x: -1.6, z: -45.5, ry: Math.PI + 0.15, t, expr: 'fear', mouth: say(t, 5) });
    FA.set(0); FM.set(0); phoneL.intensity = 0;
    cam(lerp3([10.5, 6.2, -35], [8.5, 6.0, -38.5], ease(u / 3.4)), [0.5, 5.0, -60], 48, { t, shake: 0.02 }); render(ctx, ST.scene, { exposure: 1.4 });
  }],
  [28.4, (ctx, t, u) => {
    hide(); TS.set([14, 26, -40], [0, 5, -62], 1, false); ST.update(t, { gate: 1.25, door: 1.15 }); put(ST, A, Mi, L);
    pose(A, { x: 0.6, z: -46.5, ry: Math.PI, t, expr: 'fear' }); pose(Mi, { x: 2.6, z: -46, ry: Math.PI - 0.1, t, expr: 'fear' });
    pose(L, { x: -1.6, z: -45.5, ry: Math.PI + 0.15, t, expr: u < 1.0 ? 'worry' : 'smirk', mouth: say(t, 5), head: [0, -0.1, 0] });
    cam([-1.2, 4.9, -50.5], [-1.6, 4.6, -45.5], 40, { t, shake: 0.02 }); render(ctx, ST.scene, { exposure: 1.45 });
  }],
  // 9 — dentro: le torce si accendono nel buio
  [31.6, (ctx, t, u) => {
    hide(); hallSetup(t); put(HA, A, Mi, L); const z = 15.5 - ease(u / 3.5) * 5.5, ph = u * 4;
    const sweep = Math.sin(u * 1.3) * 0.5;
    pose(A, { x: 3.0, z, ry: Math.PI - 0.25, t, walk: ph, amp: 0.3, expr: 'fear', aR: [-1.45, sweep, 0] });
    pose(Mi, { x: 4.8, z: z + 1.6, ry: Math.PI + 0.3, t, walk: ph + 1, amp: 0.3, expr: 'fear', aR: [-1.35, -sweep * 0.6, 0] });
    pose(L, { x: 1.6, z: z + 2.8, ry: Math.PI, t, walk: ph + 2, amp: 0.3, expr: 'fear' });
    FA.set(u < 0.3 ? 0 : 1); FM.set(u < 0.8 ? 0 : 1);
    cam([-1.5, 4.6, 1.5], [3, 4.8, 12], 52, { t, shake: 0.03 }); render(ctx, HA.scene, { exposure: 1.5 });
  }],
  // 10 — il muro delle foto
  [T(6) - 0.4, (ctx, t, u) => {
    hide(); hallSetup(t); put(HA, A, Mi, L);
    pose(A, { x: 6.2, z: -1.6, ry: Math.PI / 2 + 0.2, t, expr: 'fear', aR: [-1.5, 0.15, 0] });
    pose(Mi, { x: 6.6, z: 1.5, ry: Math.PI / 2 - 0.1, t, expr: 'worry', mouth: say(t, 6), aR: [-1.45, -0.1, 0], head: [0, -0.05, 0] });
    pose(L, { x: 4.2, z: 3.2, ry: Math.PI / 2 - 0.4, t, expr: 'fear' });
    cam(lerp3([2.5, 5.6, 6.5], [3.4, 5.6, 5.6], ease(u / 3.6)), [10.8, 5.6, -0.5], 52, { t, shake: 0.03 }); render(ctx, HA.scene, { exposure: 1.5 });
  }],
  // 11 — da vicino: nomi, croci rosse, «ore 03:17»
  [T(7) - 0.2, (ctx, t, u, d) => {
    hide(); hallSetup(t); FA.set(0); FM.set(0); const k = ease(u / d), z = lerp(-6.2, -2.4, k);
    TH.set([7.6, 5.4, z + 0.6], [10.85, 5.8, z - 0.4], 1);
    cam([8.0, 5.8, z + 1.2], [10.85, 5.7, z - 0.6], 46, { t, shake: 0.025 }); render(ctx, HA.scene, { exposure: 1.4 });
  }],
  // 12 — la torcia trova la foto dei tre ragazzi
  [44.6, (ctx, t, u) => {
    hide(); hallSetup(t); FA.set(0); FM.set(0);
    const k = ease((u - 0.3) / 3.4), tz = lerp(-2.2, 0.2, ease(u / 1.2)), ty = lerp(5.3, 6.1, ease(u / 1.2));
    TH.set([7.0, 5.5, 1.2], [10.85, ty, tz], 1);
    cam(lerp3([6.4, 6.0, 0.4], [8.55, 6.1, 0.25], k), [10.85, 6.1, 0.2], 42, { t, shake: 0.02 }); render(ctx, HA.scene, { exposure: 1.35 });
  }],
  // 13 — Mia: «L'hanno scattata stasera. Da quella finestra.»
  [T(9) - 0.2, (ctx, t, u) => {
    hide(); hallSetup(t); put(HA, A, Mi, L);
    pose(Mi, { x: 6.6, z: 1.5, ry: Math.PI / 2 - 0.5, t, expr: 'fear', mouth: say(t, 9), aR: [-1.3, -0.2, 0], head: [-0.5, -0.05, 0], look: [0.3, 0] });
    pose(A, { x: 6.2, z: -1.6, ry: Math.PI / 2 + 0.2, t, expr: 'fear', aR: [-1.5, 0.15, 0] });
    cam([8.6, 5.3, 4.6], [6.4, 4.7, 1.2], 42, { t, shake: 0.02 }); render(ctx, HA.scene, { exposure: 1.5 });
  }],
  [51.0, (ctx, t, u) => {           // la finestra del primo piano, vista dalla strada
    hide(); ST.update(t, { gate: 1.25, door: 1.15 }); FA.set(0); FM.set(0); phoneL.intensity = 0;
    TS.set([14, 26, -40], [0, 5, -62], 1, false); ST.upWin.material.emissive.setHex(0x30445e); ST.upWin.material.emissiveIntensity = 0.5 + 0.2 * Math.sin(t * 9) * Math.sin(t * 3.7);
    cam(lerp3([1.5, 4, -40], [1.0, 6.0, -45], ease(u / 1.8)), [0, 13.5, -60.4], 30, { t, shake: 0.02 }); render(ctx, ST.scene, { exposure: 1.7 });
  }],
  // 14 — Leo: «Perché la mia faccia è cancellata?»
  [T(10) - 0.35, (ctx, t, u) => {
    hide(); hallSetup(t); put(HA, A, Mi, L);
    pose(L, { x: 7.0, z: 2.6, ry: Math.PI / 2 - 0.25, t, expr: u < 0.8 ? 'smirk' : 'worry', mouth: say(t, 10), head: [0, -0.05, 0] });
    pose(Mi, { x: 6.6, z: 0.4, ry: Math.PI / 2, t, expr: 'fear', aR: [-1.4, 0, 0] });
    cam([9.8, 5.2, 5.6], [7.0, 4.6, 2.6], 40, { t, shake: 0.02 }); render(ctx, HA.scene, { exposure: 1.55 });
  }],
  [T1(10) + 0.15, (ctx, t, u) => {   // la faccia di Leo cancellata, nella foto
    hide(); hallSetup(t); FA.set(0); FM.set(0); TH.set([6.0, 5.6, 2.6], [10.85, 6.35, 0.8], 0.35);
    cam(lerp3([8.4, 6.36, 0.8], [8.9, 6.36, 0.8], ease(u / 1.3)), [10.85, 6.36, 0.8], 36, { t, shake: 0.015 }); render(ctx, HA.scene, { exposure: 1.3 });
  }],
  // 15 — uno scricchiolio al piano di sopra: alzano lo sguardo
  [57.4, (ctx, t, u) => {
    hide(); hallSetup(t); put(HA, A, Mi, L); const up = ramp(u, 0.6, 1.6);
    pose(A, { x: 6.2, z: -1.6, ry: lerp(Math.PI / 2, -0.4, ramp(u, 0.4, 1.8)), t, expr: 'fear', aR: [-1.5 - up * 0.5, 0, 0], head: [0, -0.5 * up, 0] });
    pose(Mi, { x: 6.6, z: 1.5, ry: lerp(Math.PI / 2, -0.8, ramp(u, 0.5, 2.0)), t, expr: 'fear', head: [0, -0.45 * up, 0] });
    pose(L, { x: 7.0, z: 3.4, ry: lerp(Math.PI / 2, -0.7, ramp(u, 0.7, 2.1)), t, expr: 'fear', head: [0, -0.4 * up, 0] });
    cam([2.5, 2.6, 8.5], [6.4, 6.0, 0.8], 50, { t, shake: 0.02 }); render(ctx, HA.scene, { exposure: 1.5 });
  }],
  // 16 — «Ragazzi! Salite!» — la voce viene dal buio in cima alle scale
  [T(11) - 0.1, (ctx, t, u) => {
    hide(); hallSetup(t); FA.set(0); FM.set(0); HA.moonSpot.intensity = 30;
    const sw = Math.sin(u * 1.4) * 1.6;
    TH.set([-4.5, 4.6, 11], [-8.2 + sw, 6 + u * 0.6, -1 - u], 1);
    cam(lerp3([-3.6, 4.2, 12.2], [-4.0, 4.6, 11.6], ease(u / 5)), [-8.2, 9.5, -6], 52, { t, shake: 0.03 }); render(ctx, HA.scene, { exposure: 1.35 });
  }],
  // 17 — Leo e Mia guardano Alex: «Alex... quello eri tu?»
  [T(12) - 0.3, (ctx, t, u) => {
    hide(); hallSetup(t); put(HA, A, Mi, L); HA.moonSpot.intensity = 40;
    pose(A, { x: -2.5, z: 9.6, ry: faceTo([-2.5, 9.6], [-1.0, 12.5]), t, expr: 'fear', aR: [-1.0, 0, 0] });
    pose(Mi, { x: 0.2, z: 12.0, ry: faceTo([0.2, 12], [-2.5, 9.6]), t, expr: 'fear', aR: [-0.9, 0, 0] });
    pose(L, { x: -2.6, z: 12.9, ry: faceTo([-2.6, 12.9], [-2.5, 9.6]), t, expr: 'fear', mouth: say(t, 12) });
    cam([-0.6, 5.6, 7.2], [-1.4, 4.4, 12.6], 46, { t, shake: 0.03 }); render(ctx, HA.scene, { exposure: 1.6 });
  }],
  // 18 — Alex: «Io sono qui. Con voi.»
  [T(13) - 0.15, (ctx, t, u) => {
    hide(); hallSetup(t); put(HA, A, Mi, L); HA.moonSpot.intensity = 40;
    pose(A, { x: -2.5, z: 9.6, ry: faceTo([-2.5, 9.6], [-1.0, 12.5]), t, expr: 'fear', mouth: say(t, 13), aR: [-1.0, 0, 0], look: [0.2, 0] });
    pose(Mi, { x: 0.2, z: 12.0, ry: faceTo([0.2, 12], [-2.5, 9.6]), t, expr: 'fear' });
    cam([-1.2, 5.2, 11.9], [-2.5, 4.7, 9.6], 46, { t, shake: 0.025 }); render(ctx, HA.scene, { exposure: 1.6 });
  }],
  // 19 — la torcia sale lentamente i gradini...
  [71.3, (ctx, t, u, d) => {
    hide(); hallSetup(t); FA.set(0); FM.set(0); HA.moonSpot.intensity = 12; put(HA, A, Mi, L, EA);
    pose(A, { x: -3.2, z: 9.8, ry: faceTo([-3.2, 9.8], [-8, -4]), t, expr: 'fear', aR: [-1.8, 0, 0] });
    pose(Mi, { x: -1.0, z: 10.6, ry: faceTo([-1, 10.6], [-8, -4]), t, expr: 'fear' });
    pose(L, { x: -2.0, z: 12.0, ry: faceTo([-2, 12], [-8, -4]), t, expr: 'fear' });
    pose(EA, { x: -8.2, y: 10, z: -9.2, ry: 0, t, expr: 'stare', head: [0, 0.08, 0.16], aL: [0.05, 0, 0.05], aR: [0.05, 0, 0.05] });
    const s = ease(clamp(u / (d - 0.6)));                       // da gradino 1 al volto
    const ty = lerp(0.8, 15.0, s), tz = lerp(6.0, -9.0, Math.min(1, s * 1.15));
    TH.set([-4.4, 5.4, 9.2], [-8.2 + Math.sin(u * 3) * 0.15, ty, tz], 1);
    cam(lerp3([-0.4, 7.4, 16.0], [-2.6, 7.2, 12.4], ease(u / d)), [-8.2, lerp(5, 13, s), lerp(2, -9, s)], 46, { t, shake: 0.025 }); render(ctx, HA.scene, { exposure: 1.35 });
  }],
  // 20 — è lui. Un altro Alex. (l'orologio è sul polso destro)
  [80.4, (ctx, t, u) => {
    hide(); hallSetup(t); FA.set(0); FM.set(0); HA.moonSpot.intensity = 12; put(HA, EA);
    pose(EA, { x: -8.2, y: 10, z: -9.2, ry: 0, t, expr: 'stare', head: [0, 0.08, 0.16], aL: [0.05, 0, 0.05], aR: [0.05, 0, 0.05] });
    TH.set([-5, 6, 8], [-8.2, 13.6, -9.2], 1);
    cam(lerp3([-6.6, 12.6, 0.6], [-7.0, 12.8, -0.6], ease(u / 1.3)), [-8.2, 12.9, -9.2], 44, { t, shake: 0.01 }); render(ctx, HA.scene, { exposure: 1.35 });
  }],
  [81.6, (ctx, t, u) => {
    hide(); hallSetup(t); FA.set(0); FM.set(0); HA.moonSpot.intensity = 12; put(HA, EA);
    const grin = t > T1(14) + 0.1;
    pose(EA, { x: -8.2, y: 10, z: -9.2, ry: 0, t, expr: grin ? 'creepy' : 'stare', mouth: say(t, 14) * 0.8, head: [0, 0.06, lerp(0.16, 0.3, ramp(t, T1(14), T1(14) + 0.6))] });
    TH.set([-6, 8, 4], [-8.2, 15.2, -9.2], 1);
    cam(lerp3([-8.0, 14.7, -3.6], [-8.1, 14.7, -4.6], ease(u / 3.5)), [-8.2, 14.6, -9.2], 34, { t, shake: 0.008 }); render(ctx, HA.scene, { exposure: 1.3 });
    glitch(ctx, t, t > T1(14) + 0.35 ? 0.6 : 0);
  }],
  // 21 — reazione, e buio
  [T1(14) + 0.75, (ctx, t, u) => {
    hide(); hallSetup(t); HA.moonSpot.intensity = 12; put(HA, A, Mi, L);
    pose(A, { x: -3.2, z: 9.8, ry: faceTo([-3.2, 9.8], [-8, -4]), t, expr: 'scream', aR: [-1.8, 0, 0], lean: -0.15 });
    pose(Mi, { x: -1.0, z: 10.6, ry: faceTo([-1, 10.6], [-8, -4]), t, expr: 'shock' });
    pose(L, { x: -2.0, z: 12.0, ry: faceTo([-2, 12], [-8, -4]), t, expr: 'scream' });
    cam([-6.0, 6.6, 3.5], [-2.2, 4.6, 10.6], 40, { t, shake: 0.06 }); render(ctx, HA.scene, { exposure: 1.6 });
  }],
  [86.0, (ctx, t) => { endCard(ctx, t, 86.5, 'PROSSIMO EPISODIO', 'NON È ALEX'); }],
];

export function draw(ctx, t) {
  const s = shot(t, SHOTS); s.f(ctx, t, s.u, s.d);
  if (t < 86.0) { subs(ctx, t); post(ctx, t, { black: t > T1(14) + 1.6 ? 1 : 0 }); }
}

// ------------------------------------------------------------------ suoni e musica (letti da nrb_audio.py)
function buildCues() {
  const C = (t, s, v = 1, p = 0, d) => meta.cues.push({ t: +t.toFixed(3), s, v, p, ...(d ? { d } : {}) });
  const Mu = (t, m) => meta.mus.push({ t: +t.toFixed(3), m });
  for (let k = 0; k < 7; k++) C(k * 1.05, 'vibrate', 0.5, -0.1);
  C(0, 'ringtone', 0.4, -0.1, 7.3); C(7.35 + 0.7, 'click', 0.6);
  C(0, 'amb_street', 0.55, 0, 31.6); C(9.8, 'static', 0.18, 0, 4);
  C(21.2, 'steps_road', 0.5, 0, 3.8); C(25.3, 'gate', 0.7, 0.2); C(26.8, 'door_long', 0.75, 0.1);
  C(31.6, 'amb_house', 0.6, 0, 54.4); C(31.9, 'click', 0.6, 0.1); C(32.4, 'click', 0.35, 0.3); C(31.8, 'steps_wood', 0.5, 0, 3.4);
  C(44.9, 'whoosh', 0.3); C(T(8) - 0.2, 'sting', 0.55); C(51.0, 'wind_gust', 0.4); C(T1(10) + 0.15, 'sting', 0.4);
  C(57.5, 'creak_above', 0.75, -0.3); C(58.4, 'step_above', 0.6, -0.4); C(59.2, 'step_above', 0.55, -0.4);
  C(71.4, 'heartbeat', 0.65, 0, 9.4); C(72.5, 'stairs_creak', 0.4, -0.3); C(75.8, 'riser', 0.5, 0, 4.6);
  C(80.4, 'hit', 0.9); C(80.45, 'screech', 0.35); C(T1(14) + 0.35, 'glitch', 0.5); C(T1(14) + 0.75, 'hit', 0.7); C(T1(14) + 1.6, 'impact', 0.75);
  Mu(0, 'pulse'); Mu(7.3, 'calm'); Mu(20.8, 'tense'); Mu(31.6, 'calm'); Mu(T(8) - 0.3, 'tense'); Mu(57.2, 'silence');
  Mu(T(11) + 3.2, 'dread'); Mu(80.3, 'reveal'); Mu(T(14) - 1.05, 'silence'); Mu(T1(14) + 0.35, 'reveal'); Mu(T1(14) + 1.6, 'silence'); Mu(86.3, 'end');
}
