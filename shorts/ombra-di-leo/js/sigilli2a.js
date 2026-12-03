// SIGILLI DI TEMPESTA · PARTE 2A "Il frammento" (segue la scelta A della parte 1: Leo copia la magia della Regina).
// 16:9 (1920x1080), 24 fps "on twos", 92,5 s, stile anime come il pilota. Voci e tempi: data/timeline_sig2a.json (tools/build_p2.py sig2a).
// Leo rimanda il fulmine viola nel portale e lo chiude, ma un frammento della Regina gli resta dentro: occhi viola, vene nere,
// la Regina che lo chiama nella notte. Orfeo può sigillare il frammento, ma il Sigillo Vuoto si spegnerebbe. Finale: nuova scelta A/B.
import { TAU, clamp, lerp, smooth, easeOut, easeBack, rng, flat, tone, circle, rrect, blob, line, curve, glow, sparkle, ellipse } from './draw.js';
import { createWide, W, H, FPS, q2 } from './wide.js';
import * as EP from './sigilli.js';
import { sky, farFlash, cloudSea, towerCity, sigil, zap, orfeo, malvia, arenaWide, arenaGround, inkMotes, inkSplash, nib, queenTower, queenBalcony, guildRoof } from './sigilli_bg.js';
import { makeKit, add, glowA, crack, mirror, thread, choiceShot } from './sig2kit.js';
export { W, H, FPS };
export const DUR = 92.5;
export const meta = { DUR, FPS };
export const S0 = 75.7, S1 = 76.7, T_A = 77.0, T_B = 82.82, T_COSA = 88.6, T_SCRIVI = 89.6;

let PORTRAIT = false;
export function setPortrait(v) { PORTRAIT = !!v; }
export function setBase(m) { E.base = m; }
const E = createWide({ DUR, timeline: 'data/timeline_sig2a.json', maxChars: 46, noSubs: () => PORTRAIT, post: (ctx) => { if (!PORTRAIT) K.vignette(ctx); } });
const { cam, push, seg, pulse, talk, txt, screen, blinkAt, shakeAt } = E;
const K = makeKit(E);
const { leo, selene, dorian, blackSigil, grade, speed, hLines, sfx, flash, placeCard, battleBg, sunsetArena } = K;
export async function init(ctx) { await EP.init(ctx); await E.init(ctx); }
export const SHOTS = E.SHOTS;
export const draw = (ctx, t) => E.draw(ctx, t);
/** reinquadratura del 9:16 per ogni inquadratura: [inizio, centro x, zoom, ('pan' = movimento dal precedente)] */
export const VKF = [];
const shot = (t0, t1, tr, v, fn) => { E.shot(t0, t1, tr, fn); VKF.push([t0, v[0], v[1]]); if (v[2]) VKF.push([v[2][0], v[2][1], v[2][2], 'pan']); };
const ORF = (gt, o = {}) => ({ t: q2(gt), mouth: talk('orfeo', gt), blink: blinkAt(gt, 41), ...o });

// ==================================================================== 1 · Riassunto: il Sigillo Vuoto copia il fulmine viola (0–5,6)
shot(0, 5.6, 'cut', [660, 1.0], (ctx, gt, lt) => {
  const conv = smooth(seg(gt, 1.0, 3.5));
  ctx.save(); cam(ctx, push(lt, 5.6, 1.0, 0.1), 960, 540, -0.06, shakeAt(gt, 0.4, 1.4, 0.6), gt);
  battleBg(ctx, gt, 1500, 860); blackSigil(ctx, 1460, 60, 620, 1, gt, 1, { tilt: 0.5 });
  const C = [880, 520];
  sigil(ctx, C[0], C[1], 240, 1, 'vuoto', gt, { on: 1, lw: 1.5, rot: -0.3 });
  add(ctx, () => { zap(ctx, 1460, 120, C[0] + 60, C[1] - 40, gt, 41, 1.3, 1 - conv * 0.5, 'vio'); zap(ctx, 1500, 140, C[0] + 80, C[1], gt, 43, 0.8, 0.8 - conv * 0.5, 'vio'); });
  // il cerchio si riempie di viola
  ctx.save(); ctx.globalAlpha = conv * 0.85; flat(ctx, circle(C[0], C[1], 170 * conv), '#2a0646', 0); ctx.restore();
  glowA(ctx, C[0], C[1], 520, 'rgba(170,80,255,0.9)', 0.5 + conv * 0.5);
  inkMotes(ctx, C[0], C[1], gt, '#c08aff', 20, 220, 7);
  leo(ctx, 420, 1200, 0.95, gt, { expr: 'determined', voidEyes: 1 - conv * 0.4, finger: true, hands: [[-150, -172], [330, -520]], turn: 0.3, look: [1, -0.4], mouth: 0, veins: conv * 0.6 });
  ctx.restore();
  grade(ctx, 'rgba(120,70,190,1)', 0.25); hLines(ctx, gt, 0.25, 'rgba(220,200,255,0.5)');
  txt(ctx, 'PARTE 2 · SCELTA A', 960, 120, { size: 64, fill: '#d6a8ff', a: clamp(Math.min(seg(gt, 0.2, 0.6), 1 - seg(gt, 4.6, 5.2))) });
});
// ==================================================================== 2 · Leo rimanda il fulmine nel portale (5,6–8)
shot(5.6, 8.0, 'flash', [640, 1.0], (ctx, gt, lt) => {
  const k = seg(gt, 5.65, 6.0);
  ctx.save(); cam(ctx, push(lt, 2.4, 1.08, 0.06), 960, 540, 0.08, shakeAt(gt, 5.7, 1.4, 1.4), gt);
  sky(ctx, gt, 'violet', { seed: 9 }); blackSigil(ctx, 1500, 60, 660, 1, gt * 3, 1, { tilt: 0.5 });
  tone(ctx, rrect(-300, 940, 2520, 400, 0), '#6a5a7a', '#4a3a5a', 0, 0, 6);
  add(ctx, () => { zap(ctx, 640, 600, lerp(640, 1500, k), lerp(600, 90, k), gt, 51, 2.4, 1, 'vio'); zap(ctx, 640, 600, lerp(640, 1460, k), lerp(600, 140, k), gt, 52, 1.4, 0.8, 'yel'); });
  glowA(ctx, 640, 600, 700, 'rgba(200,120,255,0.9)', 0.9);
  sigil(ctx, 640, 600, 220, 1, 'vuoto', gt, { on: 1, lw: 1.6 });
  speed(ctx, gt, 0.5, 'rgba(230,200,255,0.9)', 1500, 90, 70, 600);
  leo(ctx, 360, 1240, 0.95, gt, { back: true, hands: [[-150, -172], [200, -560]], mouth: 0 });
  ctx.restore();
  sfx(ctx, 'KRAAAK!', 1250, 700, seg(gt, 5.75, 7.0), 150, '#e2b8ff', -0.1);
});
// ==================================================================== 3 · il portale si chiude, il cielo torna azzurro (8–11)
shot(8.0, 11.0, 'cut', [960, 1.0], (ctx, gt, lt) => {
  const close = smooth(seg(gt, 8.2, 10.0)), clear = smooth(seg(gt, 9.4, 11.0));
  ctx.save(); cam(ctx, push(lt, 3.0, 1.0, 0.08), 960, 520, 0, shakeAt(gt, 8.1, 1.6, 0.8), gt);
  sky(ctx, gt, 'violet', { seed: 4 }); if (clear > 0) { ctx.save(); ctx.globalAlpha = clear; sky(ctx, gt, 'storm', { seed: 4 }); ctx.restore(); }
  if (close < 1) { ctx.save(); ctx.translate(960, 300); ctx.scale(1 - close, 1 - close); ctx.translate(-960, -300); blackSigil(ctx, 960, 300, 760, 1, gt * (3 + close * 12), 1, { tilt: 0.45 }); ctx.restore(); }
  if (close > 0.8) { add(ctx, () => glow(ctx, 960, 300, 900 * (close - 0.8) * 5, 'rgba(255,255,255,0.9)', 1 - clear)); }
  malvia(ctx, 960, 620, 0.42, q2(gt), { dissolve: lerp(0.3, 1, close), smile: 0, look: [0, -1], wings: 0.6 * (1 - close) });
  arenaWide(ctx, 960, 1080, 0.85, gt, clear > 0.5 ? 'storm' : 'violet', { sigils: false });
  ctx.restore();
  sfx(ctx, 'ZOOOM!', 1500, 360, seg(gt, 9.6, 10.8), 120, '#ffffff', 0.08);
});
// ==================================================================== 4 · la folla esulta, Leo sorride sfinito (11–14,5)
shot(11.0, 14.5, 'cut', [960, 1.15], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.5, 1.0, 0.06), 960, 560, 0, 0, gt);
  sky(ctx, gt, 'storm', { seed: 23 }); arenaGround(ctx, gt, 'storm', { hy: 620, px: 600, ruin: 0.7, crowd: 1 });
  leo(ctx, 960, 1180, 0.95, gt, { expr: 'happy', soot: 1, slump: 0.3, look: [0, -0.2], mouth: 0.3 + 0.2 * Math.sin(gt * 10), calamo: false, hands: [[-150, -172], [160, -720]] });
  for (let i = 0; i < 14; i++) { const R = rng(i + 30), ph = (gt * 0.6 + R()) % 1; sparkle(ctx, 300 + R() * 1320, 700 - ph * 500, 10 + R() * 12, '#fff3c0', Math.sin(ph * Math.PI)); }
  ctx.restore();
  sfx(ctx, 'EVVIVA!', 520, 300, seg(gt, 11.3, 12.6), 100, '#ffe23d', -0.1); sfx(ctx, 'LEO! LEO!', 1440, 260, seg(gt, 12.4, 13.8), 90, '#ffffff', 0.08);
});
// ==================================================================== 5 · la mano: vene nere che salgono dal dito (14,5–18)
shot(14.5, 18.0, 'cut', [1000, 1.2], (ctx, gt, lt) => {
  const v = smooth(seg(gt, 15.0, 17.6));
  ctx.save(); cam(ctx, push(lt, 3.5, 1.0, 0.12), 1000, 520, 0.04, 0, gt);
  sky(ctx, gt, 'storm', { seed: 23, px: 300 }); arenaGround(ctx, gt, 'storm', { hy: 780, px: 900, ruin: 0.7 });
  grade(ctx, 'rgba(60,30,100,1)', v * 0.35);
  leo(ctx, 900, 540 + 564 * 1.8, 1.8, gt, { expr: 'worry', soot: 1, look: [0.7, 0.5], mouth: 0, calamo: false, finger: true, hands: [[-150, -172], [240, -470]], handVeins: v, sweat: v });
  ctx.restore();
  sfx(ctx, '…?!', 1500, 300, seg(gt, 16.6, 17.8), 120, '#d6a8ff', 0.1);
});
// ==================================================================== 6 · primissimo piano: gli occhi diventano viola (18–21,8)
shot(18.0, 21.8, 'cut', [960, 1.2], (ctx, gt, lt) => {
  const e = smooth(seg(gt, 18.6, 19.4)) * (gt > 20.6 ? 1 - smooth(seg(gt, 20.6, 21.4)) : 1);
  ctx.fillStyle = '#140a24'; ctx.fillRect(0, 0, W, H);
  ctx.save(); cam(ctx, push(lt, 3.8, 1.0, 0.1), 960, 540, 0, e * 0.15, gt);
  add(ctx, () => glow(ctx, 960, 400, 1100, 'rgba(150,60,255,0.6)', 0.5 * e));
  leo(ctx, 960, 470 + 564 * 4.2, 4.2, gt, { expr: 'shock', blink: 0, mouth: 0, look: [0, 0], calamo: false, vEyes: e, veins: e * 0.8, soot: 0.6 });
  ctx.restore();
  speed(ctx, gt, e * 0.4, 'rgba(210,170,255,0.8)', 960, 420, 70, 520);
});
// ==================================================================== 7 · Selene: "Leo… i tuoi occhi sono viola." (21,8–24,6)
shot(21.8, 24.6, 'cut', [1000, 1.15], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 2.8, 1.0, 0.06), 960, 540, 0, 0, gt); sunsetArena(ctx, gt, { hy: 760, px: 900 });
  selene(ctx, 1000, 1530, 1.8, gt, { expr: 'worry', look: [-0.8, 0.1], turn: -0.35, hands: [[-120, -150], [120, -150]], calamo: false, sweat: 0.6 });
  ctx.restore();
});
// ==================================================================== 8 · Leo: "Sto bene! Davvero… credo." (24,6–28,6)
shot(24.6, 28.6, 'cut', [1110, 1.0], (ctx, gt, lt) => {
  const flick = (gt > 26.6 && gt < 27.6) ? (Math.sin(gt * 30) > 0 ? 1 : 0) : 0;
  ctx.save(); cam(ctx, push(lt, 4.0, 1.0, 0.06), 960, 540, 0, 0, gt); sunsetArena(ctx, gt, { hy: 700, px: 300 });
  leo(ctx, 760, 1260, 1.2, gt, { expr: gt < 26.6 ? 'happy' : 'worry', soot: 0.6, turn: 0.35, look: [0.8, 0], calamo: false, hands: [[-150, -172], [120, -760]], sweat: 1, vEyes: flick * 0.9, veins: 0.4 });
  selene(ctx, 1500, 1260, 1.2, gt, { expr: 'worry', crossed: true, turn: -0.4, look: [-1, 0], mouth: 0 });
  ctx.restore();
});
// ==================================================================== 9 · Orfeo esamina il dito di Leo con un Sigillo d'Acqua (28,6–32,4)
shot(28.6, 32.4, 'cut', [980, 1.0], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.8, 1.0, 0.07), 960, 560, 0, 0, gt); sunsetArena(ctx, gt, { hy: 600 });
  leo(ctx, 640, 1300, 1.1, gt, { expr: 'worry', soot: 0.6, look: [0.8, -0.3], turn: 0.35, mouth: 0, calamo: false, finger: true, hands: [[-150, -172], [300, -420]], handVeins: 0.9 });
  orfeo(ctx, 1300, 1300, 1.2, ORF(gt, { kneel: 1, look: [-0.7, 0.3], hands: [[-180, -300], [-300, -460]], calamo: 'rgba(90,200,255,0.9)' }));
  sigil(ctx, 1000, 760, 150, seg(gt, 28.8, 29.8), 'acqua', gt, { on: smooth(seg(gt, 29.8, 30.1)), tilt: 0.3 });
  ctx.restore();
});
// ==================================================================== 10 · dentro il Sigillo Vuoto: una scheggia viola che cresce (32,4–36,2)
shot(32.4, 36.2, 'cut', [960, 1.1], (ctx, gt, lt) => {
  const g = smooth(seg(gt, 33.4, 35.6));
  ctx.fillStyle = '#0c0818'; ctx.fillRect(0, 0, W, H);
  ctx.save(); cam(ctx, push(lt, 3.8, 1.0, 0.12), 960, 540, 0, 0, gt);
  glowA(ctx, 960, 540, 900, 'rgba(120,210,255,0.5)', 0.6 * (1 - g * 0.5));
  sigil(ctx, 960, 540, 380, 1, 'vuoto', gt, { on: 1, lw: 1.8, spin: 0.1 });
  // la scheggia: cristallo viola con crepe che si allungano dentro il cerchio
  ctx.save(); ctx.translate(960, 540); ctx.rotate(gt * 0.6);
  glowA(ctx, 0, 0, 260 + g * 200, 'rgba(170,70,255,0.9)', 0.8);
  flat(ctx, blob([[0, -110], [50, -20], [20, 100], [-40, 40], [-46, -40]], 0.1), '#7a2ad0', 7, '#1a0430'); flat(ctx, blob([[0, -96], [30, -20], [0, 40], [-20, -30]], 0.1), '#c48aff', 0);
  ctx.restore();
  const R = rng(8); ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = R() * TAU, L = (120 + R() * 220) * g; ctx.beginPath(); ctx.moveTo(960 + Math.cos(a) * 80, 540 + Math.sin(a) * 80); ctx.quadraticCurveTo(960 + Math.cos(a + 0.4) * (80 + L * 0.6), 540 + Math.sin(a + 0.4) * (80 + L * 0.6), 960 + Math.cos(a) * (80 + L), 540 + Math.sin(a) * (80 + L)); ctx.strokeStyle = '#2a0646'; ctx.lineWidth = 12; ctx.stroke(); add(ctx, () => { ctx.strokeStyle = 'rgba(190,110,255,0.8)'; ctx.lineWidth = 4; ctx.stroke(); }); }
  ctx.restore();
  ctx.restore();
  txt(ctx, 'FRAMMENTO DELLA REGINA', 960, 140, { size: 58, fill: '#d6a8ff', sc: easeBack(seg(gt, 33.0, 33.4)), a: seg(gt, 33.0, 33.2) });
});
// ==================================================================== 11 · la torre della Regina nella notte (36,2–38,4)
shot(36.2, 38.4, 'ink', [960, 1.0], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 2.2, 1.0, 0.1), 960, 520, 0, 0, gt);
  sky(ctx, gt, 'night', { seed: 19 }); farFlash(ctx, gt, 500, 260, 2.6, 3, 'rgba(200,140,255,0.9)'); farFlash(ctx, gt, 1500, 200, 3.4, 6, 'rgba(200,140,255,0.9)');
  queenTower(ctx, 960, 960, 0.8, gt); cloudSea(ctx, 880, gt, 'night');
  ctx.restore();
});
// ==================================================================== 12 · la Regina: "Adesso una parte di me vive in te, ragazzo." (38,4–43,6)
shot(38.4, 43.6, 'cut', [900, 1.0], (ctx, gt, lt) => {
  const k = seg(gt, 38.6, 39.6);
  ctx.save(); cam(ctx, push(lt, 5.2, 1.0, 0.07), 960, 540, 0, 0, gt);
  queenBalcony(ctx, gt);
  malvia(ctx, 620, 1240, 0.95, q2(gt), { mouth: talk('malvia', gt), blink: blinkAt(gt, 29), look: [0.8, -0.2], smile: 0.7, arm: 0.55, cast: 'rgba(170,80,255,0.7)', wings: 0.7 });
  mirror(ctx, 1260, 430, 230, k, gt, (c) => { leo(c, 0, 30 + 585, 1, gt, { expr: 'worry', blink: 0, mouth: 0, vEyes: 1, veins: 1, calamo: false }); });
  ctx.restore();
});
// ==================================================================== 13 · notte sul tetto della Gilda: Leo non riesce a dormire (43,6–48,2)
shot(43.6, 48.2, 'fade', [800, 1.05], (ctx, gt, lt) => {
  const pulseV = 0.5 + 0.5 * Math.sin(gt * 2.4);
  ctx.save(); cam(ctx, push(lt, 4.6, 1.0, 0.06), 960, 560, 0, 0, gt);
  sky(ctx, gt, 'night', { seed: 31 }); towerCity(ctx, gt, 'night', { y: 760, lit: 0.9 }); guildRoof(ctx, gt, { y: 800 });
  leo(ctx, 820, 1120, 0.8, gt, { expr: 'worry', mouth: 0, look: [-0.3, -0.5], calamo: false, hands: [[-120, -150], [120, -150]], slump: 0.4, handVeins: 0.6 + 0.4 * pulseV, veins: 0.5 * pulseV, nib: true, nibO: { blink: 1 } });
  glowA(ctx, 1500, 260, 300, 'rgba(255,250,220,0.7)', 0.5); flat(ctx, circle(1500, 260, 70), '#fff8e0', 0);
  ctx.restore();
  K.sfx(ctx, 'z z z', 1110, 640, seg(gt, 44.6, 46.4) * 0.7, 54, '#c8d6ff', 0.1);
});
// ==================================================================== 14 · Leo: "Posso controllarlo. Devo controllarlo." (48,2–52,2)
shot(48.2, 52.2, 'cut', [1000, 1.15], (ctx, gt, lt) => {
  const k = seg(gt, 49.4, 50.6), bad = smooth(seg(gt, 50.2, 51.2));
  ctx.save(); cam(ctx, push(lt, 4.0, 1.0, 0.08), 960, 540, 0.03, bad * 0.2, gt);
  sky(ctx, gt, 'night', { seed: 31, px: 300 }); guildRoof(ctx, gt, { y: 880 });
  const tip = leo(ctx, 760, 540 + 564 * 1.6, 1.6, gt, { expr: 'determined', look: [0.6, -0.3], turn: 0.3, calamo: true, penAng: -0.6, hands: [[-150, -172], [260, -420]], penGlow: bad > 0 ? 'rgba(200,120,255,0.9)' : 'rgba(220,245,255,0.9)', veins: 0.4 + bad * 0.5, vEyes: bad * 0.8 });
  // il piccolo Sigillo esce a metà viola
  sigil(ctx, 1380, 420, 170, k, 'vuoto', gt, { on: smooth(seg(gt, 50.6, 50.9)) });
  if (bad > 0) { ctx.save(); ctx.globalAlpha = bad; sigil(ctx, 1380, 420, 170, k, 'regina', gt, { on: 1 }); ctx.restore(); }
  ctx.restore();
});
// ==================================================================== 15 · Dorian: "Oppure… lo usiamo contro di lei." (52,2–57,6)
shot(52.2, 57.6, 'cut', [900, 1.0], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 5.4, 1.0, 0.05), 960, 560, 0, 0, gt);
  sky(ctx, gt, 'night', { seed: 31, px: 600 }); towerCity(ctx, gt, 'night', { y: 760, lit: 0.9, px: 400 }); guildRoof(ctx, gt, { y: 800 });
  leo(ctx, 560, 1140, 0.85, gt, { expr: 'shock', mouth: 0, look: [1, -0.1], turn: 0.4, calamo: false, handVeins: 0.6 });
  dorian(ctx, 1260, 1140, 0.9, gt, { flip: true, turn: -0.4, look: [-1, 0], hands: [[-150, -172], [200, -500]] });
  sigil(ctx, 1500, 560, 110, seg(gt, 54.4, 55.4), 'vento', gt, { on: smooth(seg(gt, 55.4, 55.7)), tilt: 0.2 });
  ctx.restore();
});
// ==================================================================== 16 · il cielo si fa viola: la voce chiama (57,6–61,2)
shot(57.6, 61.2, 'cut', [960, 1.15], (ctx, gt, lt) => {
  const v = smooth(seg(gt, 57.8, 59.6));
  ctx.save(); cam(ctx, push(lt, 3.6, 1.0, 0.1), 960, 520, -0.06, v * 0.3, gt);
  sky(ctx, gt, 'night', { seed: 31 }); if (v > 0) { ctx.save(); ctx.globalAlpha = v; sky(ctx, gt, 'violet', { seed: 31 }); ctx.restore(); }
  guildRoof(ctx, gt, { y: 900 });
  leo(ctx, 960, 540 + 564 * 1.5, 1.5, gt, { expr: 'shock', mouth: 0.3, look: [0, -0.8], calamo: false, hands: [[-150, -640], [150, -640]], vEyes: v, veins: v, sweat: 1 });
  for (let i = 0; i < 6; i++) { const R = rng(i + 70), a = R() * TAU, r0 = 380 + ((gt * 120 + R() * 300) % 300); ctx.save(); ctx.globalAlpha = v * 0.8; txt(ctx, ['VIENI', 'LEO…', 'VIENI…'][i % 3], 960 + Math.cos(a) * r0 * 1.4, 400 + Math.sin(a) * r0 * 0.6, { size: 44, fill: '#d6a8ff', lw: 8, rot: a * 0.1 }); ctx.restore(); }
  ctx.restore();
});
// ==================================================================== 17 · il volto della Regina tra le nuvole: "Vieni da me… Sigillo Vuoto." (61,2–65)
shot(61.2, 65.0, 'cut', [960, 1.0], (ctx, gt, lt) => {
  const lift = smooth(seg(gt, 61.6, 64.6));
  ctx.save(); cam(ctx, push(lt, 3.8, 1.0, 0.08), 960, 520, 0, 0, gt);
  sky(ctx, gt, 'violet', { seed: 33 }); queenTower(ctx, 960, 900, 0.36, gt);
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 2800, 1180); ctx.clip(); ctx.globalAlpha = 0.5 * smooth(seg(gt, 61.2, 61.9)); malvia(ctx, 960, 380 + 926 * 2.3, 2.3, q2(gt), { mouth: talk('malvia', gt), blink: blinkAt(gt, 29), look: [0, 0.3], smile: 0.8, eyesGlow: 1, wings: 0 }); ctx.restore(); cloudSea(ctx, 700, gt, 'violet');
  thread(ctx, 960, 900 - lift * 60, 960, 420, gt, 0.9);
  leo(ctx, 960, 1290 - lift * 60, 0.75, gt, { back: true, mouth: 0, hands: [[-200, -260], [200, -260]] });
  guildRoof(ctx, gt, { y: 1220 });
  ctx.restore();
});
// ==================================================================== 18 · Orfeo: "Leo! Resisti!" · cerchio d'acqua attorno a Leo (65–68,4)
shot(65.0, 68.4, 'whoosh', [880, 1.0], (ctx, gt, lt) => {
  const k = seg(gt, 65.6, 66.6);
  ctx.save(); cam(ctx, push(lt, 3.4, 1.0, 0.06), 960, 560, 0.05, 0.2, gt);
  sky(ctx, gt, 'violet', { seed: 33, px: 400 }); guildRoof(ctx, gt, { y: 860 });
  sigil(ctx, 1240, 980, 340, k, 'acqua', gt, { tilt: 0.75, on: smooth(seg(gt, 66.6, 66.9)), lw: 1.4 });
  leo(ctx, 1240, 1060, 0.85, gt, { expr: 'shock', mouth: 0, look: [0, -1], calamo: false, hands: [[-150, -640], [150, -640]], vEyes: 1, veins: 1 });
  thread(ctx, 1240, 560, 1700, -100, gt, 0.9);
  orfeo(ctx, 520, 1180, 1.0, ORF(gt, { look: [0.8, -0.2], hands: [[-180, -300], [240, -620]], calamo: 'rgba(90,200,255,0.9)' }));
  ctx.restore();
  speed(ctx, gt, 0.3, 'rgba(160,230,255,0.7)', 1240, 700);
});
// ==================================================================== 19 · Orfeo da vicino: "…ma il tuo Sigillo Vuoto si spegnerà!" (68,4–71,6)
shot(68.4, 71.6, 'cut', [900, 1.15], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.2, 1.0, 0.08), 900, 520, -0.04, 0.1, gt);
  sky(ctx, gt, 'violet', { seed: 35 }); grade(ctx, 'rgba(60,140,220,1)', 0.15, 'screen');
  orfeo(ctx, 860, 540 + 640 * 1.5, 1.5, ORF(gt, { look: [0.4, -0.1], expr: 'shock', hands: [[-200, -300], [260, -640]], calamo: 'rgba(90,200,255,0.9)' }));
  ctx.restore();
});
// ==================================================================== 20 · Leo tirato da due parti: luce azzurra e filo viola (71,6–75,7)
shot(71.6, S0, 'cut', [960, 1.2], (ctx, gt, lt) => {
  const sw = Math.sin(gt * 9) > 0;
  ctx.save(); cam(ctx, push(lt, 4.1, 1.0, 0.1), 960, 540, 0, 0.15, gt);
  // metà sinistra viola, metà destra azzurra
  sky(ctx, gt, 'violet', { seed: 37 });
  ctx.save(); ctx.beginPath(); ctx.rect(960, -400, 1600, 1900); ctx.clip(); ctx.fillStyle = 'rgba(40,120,200,0.55)'; ctx.fillRect(-400, -400, 2800, 1900); ctx.restore();
  thread(ctx, 860, 460, -200, 100, gt, 1, 2); sigil(ctx, 1500, 500, 260, 1, 'acqua', gt, { on: 1, tilt: 0.25 });
  leo(ctx, 960, 540 + 564 * 2.2, 2.2, gt, { expr: 'determined', mouth: 0, look: [sw ? -0.6 : 0.6, 0], calamo: false, sweat: 1, vEyes: sw ? 1 : 0, voidEyes: sw ? 0 : 1, veins: 0.8 });
  ctx.restore();
  const k = seg(gt, 73.0, 73.4); if (k > 0) txt(ctx, 'QUALE STRADA?', 960, 160, { size: 72, fill: '#ffe23d', sc: easeBack(k), lw: 12 });
});
// ==================================================================== 21 · 1 secondo di silenzio (75,7–76,7)
shot(S0, S1, 'cut', [960, 1.0], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, 1.0 + lt * 0.04, 960, 540, 0, 0, gt);
  ctx.fillStyle = '#140c24'; ctx.fillRect(0, 0, W, H);
  leo(ctx, 960, 560 + 564 * 4.4, 4.4, S0, { expr: 'determined', blink: 0, mouth: 0, look: [0, -0.1], calamo: false, vEyes: 0.6, veins: 0.6 });
  ctx.restore();
  grade(ctx, '#808080', 0.75, 'saturation');
});
// ==================================================================== 22 · la scelta A / B (76,7–92,5)
shot(S1, DUR, 'flash', [960, 1.0], choiceShot({
  E, K, T: { S1, T_A, T_B, T_COSA, T_SCRIVI }, portrait: () => PORTRAIT, medal: { veins: 0.5 },
  A: { title: 'SEGUO LA VOCE', sub: 'Scopro il piano della Regina… ma rischio di perdermi', col: 'rgb(150,70,255)', dark: '#5a1a9a',
    draw: (ctx, gt) => {
      sky(ctx, gt, 'violet', { seed: 4 }); queenTower(ctx, 560, 720, 0.55, gt); cloudSea(ctx, 820, gt, 'violet');
      ctx.save(); ctx.globalAlpha = 0.35; malvia(ctx, 600, 330 + 926 * 0.55, 0.55, q2(gt), { blink: 0, look: [0, 0.3], smile: 0.8, eyesGlow: 1, wings: 0 }); ctx.restore();
      thread(ctx, 330, 700, 560, 360, gt, 1);
      leo(ctx, 330, 1150, 0.82, gt, { expr: 'determined', vEyes: 1, veins: 1, look: [0.5, -0.6], turn: 0.3, mouth: 0, calamo: false, hands: [[-150, -172], [260, -560]] });
    } },
  B: { title: 'SIGILLO IL BUIO', sub: 'Resto me stesso… ma perdo il Sigillo Vuoto', col: 'rgb(255,200,40)', dark: '#b07a00', pulse: 'rgba(120,210,255,',
    draw: (ctx, gt) => {
      const kb = seg(gt, T_B + 0.05, T_B + 1.05), on = gt < T_B ? 1 : smooth(seg(gt, T_B + 1.05, T_B + 1.35)), k2 = gt < T_B ? 1 : kb;
      sky(ctx, gt, 'night', { seed: 23 }); guildRoof(ctx, gt, { y: 820 });
      sigil(ctx, 1380, 1000, 300, k2, 'acqua', gt, { tilt: 0.75, on, lw: 1.3 });
      glowA(ctx, 1380, 800, 500, 'rgba(90,200,255,0.8)', 0.6 * on);
      leo(ctx, 1380, 1080, 0.74, gt, { expr: 'worry', look: [0.3, -0.4], mouth: 0, calamo: false, hands: [[-150, -172], [150, -172]], voidEyes: 0.25 * (1 - on) });
      orfeo(ctx, 1760, 1160, 0.8, { t: q2(gt), mouth: 0, blink: blinkAt(gt, 41), look: [-0.7, -0.1], flip: true, hands: [[-180, -300], [240, -600]], calamo: 'rgba(90,200,255,0.9)' });
      // il Sigillo Vuoto che si spegne, sopra Leo
      sigil(ctx, 1160, 380, 110, 1, 'vuoto', gt, { on: 1, a: 0.4 + 0.6 * (1 - on * 0.7) * (0.6 + 0.4 * Math.sin(gt * 3)) });
    } },
}));
