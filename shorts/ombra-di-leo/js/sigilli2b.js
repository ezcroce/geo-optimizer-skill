// SIGILLI DI TEMPESTA · PARTE 2B "Insieme" (segue la scelta B della parte 1: un fulmine disegnato insieme a Selene).
// 16:9 (1920x1080), 24 fps "on twos", 92,5 s, stile anime come il pilota. Voci e tempi: data/timeline_sig2b.json (tools/build_p2.py sig2b).
// Il fulmine in due apre solo una crepa nel Sigillo nero; Dorian aggiunge il suo tratto e in tre lo spezzano. Orfeo li iscrive al Torneo
// come squadra, ma la Regina trucca il sorteggio: primo turno Leo contro Selene. Finale: nuova scelta A/B.
import { TAU, clamp, lerp, smooth, easeOut, easeBack, rng, flat, tone, circle, rrect, blob, line, curve, glow, sparkle, ellipse } from './draw.js';
import { createWide, W, H, FPS, q2 } from './wide.js';
import * as EP from './sigilli.js';
import { sky, farFlash, cloudSea, towerCity, sigil, zap, calamo, orfeo, malvia, arenaWide, arenaGround, inkMotes, inkSplash, nib, queenTower, queenBalcony, judge, judgeTable } from './sigilli_bg.js';
import { makeKit, add, glowA, crack, mirror, board, choiceShot } from './sig2kit.js';
export { W, H, FPS };
export const DUR = 92.5;
export const meta = { DUR, FPS };
export const S0 = 75.7, S1 = 76.7, T_A = 77.0, T_B = 81.84, T_COSA = 87.2, T_SCRIVI = 88.2;

let PORTRAIT = false;
export function setPortrait(v) { PORTRAIT = !!v; }
export function setBase(m) { E.base = m; }
const E = createWide({ DUR, timeline: 'data/timeline_sig2b.json', maxChars: 46, noSubs: () => PORTRAIT, post: (ctx) => { if (!PORTRAIT) K.vignette(ctx); } });
const { cam, push, seg, pulse, talk, txt, screen, blinkAt, shakeAt } = E;
const K = makeKit(E);
const { leo, selene, dorian, blackSigil, grade, speed, hLines, sfx, flash, placeCard, battleBg, sunsetArena } = K;
export async function init(ctx) { await EP.init(ctx); await E.init(ctx); }
export const SHOTS = E.SHOTS;
export const draw = (ctx, t) => E.draw(ctx, t);
export const VKF = [];
const shot = (t0, t1, tr, v, fn) => { E.shot(t0, t1, tr, fn); VKF.push([t0, v[0], v[1]]); if (v[2]) VKF.push([v[2][0], v[2][1], v[2][2], 'pan']); };
const ORF = (gt, o = {}) => ({ t: q2(gt), mouth: talk('orfeo', gt), blink: blinkAt(gt, 41), ...o });
const PEN_L = 'rgba(230,245,255,0.95)', PEN_S = 'rgba(255,226,61,0.95)';
/** panchina di pietra delle gradinate */
const bench = (ctx, x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); tone(ctx, rrect(-260, 0, 520, 50, 12), '#9a8aaa', '#74668a', 0, 10, 6); tone(ctx, rrect(-230, 50, 50, 90, 6), '#8a7a9a', '#5e5272', 0, 0, 5); tone(ctx, rrect(180, 50, 50, 90, 6), '#8a7a9a', '#5e5272', 0, 0, 5); ctx.restore(); };

// ==================================================================== 1 · Leo e Selene disegnano un solo fulmine in due (0–4,4)
shot(0, 4.4, 'cut', [960, 1.05], (ctx, gt, lt) => {
  const k = seg(gt, 1.2, 3.6);
  ctx.save(); cam(ctx, push(lt, 4.4, 1.0, 0.08), 960, 540, 0.04, 0, gt);
  battleBg(ctx, gt, 1200, 860); blackSigil(ctx, 960, -60, 700, 1, gt, 1, { tilt: 0.5 });
  sigil(ctx, 960, 460, 210, k, 'fulmine', gt, { on: smooth(seg(gt, 3.6, 3.9)), lw: 1.4 });
  leo(ctx, 560, 1220, 0.9, gt, { expr: 'determined', turn: 0.35, look: [0.8, -0.4], mouth: 0, hands: [[-150, -172], [300, -520]], penAng: -0.5, penGlow: PEN_L, soot: 1 });
  selene(ctx, 1360, 1220, 0.88, gt, { expr: 'determined', flip: true, turn: -0.35, look: [-0.8, -0.4], mouth: 0, calamo: true, hands: [[-150, -172], [300, -520]], penAng: -0.5, penGlow: PEN_S });
  ctx.restore();
  grade(ctx, 'rgba(255,220,120,1)', 0.12, 'screen');
  txt(ctx, 'PARTE 2 · SCELTA B', 960, 120, { size: 64, fill: '#ffe23d', a: clamp(Math.min(seg(gt, 0.2, 0.6), 1 - seg(gt, 3.6, 4.2))) });
});
// ==================================================================== 2 · le due punte si toccano: due colori in un solo tratto (4,4–7,6)
shot(4.4, 7.6, 'cut', [960, 1.2], (ctx, gt, lt) => {
  ctx.fillStyle = '#1a0c2e'; ctx.fillRect(0, 0, W, H);
  ctx.save(); cam(ctx, push(lt, 3.2, 1.0, 0.12), 960, 540, 0, 0, gt);
  const meet = easeOut(seg(gt, 4.5, 5.6));
  glowA(ctx, 960, 540, 800, 'rgba(255,226,61,0.6)', 0.4 + meet * 0.5);
  calamo(ctx, lerp(200, 560, meet), 760, -0.55, 2.6, { glow: PEN_L });
  calamo(ctx, lerp(1720, 1360, meet), 760, Math.PI + 0.55, 2.6, { arrow: true, glow: PEN_S });
  if (meet >= 1) { sigil(ctx, 960, 470, 300, seg(gt, 5.6, 6.8), 'fulmine', gt, { on: smooth(seg(gt, 6.8, 7.1)), lw: 1.8 }); inkMotes(ctx, 960, 520, gt, '#fff3a0', 18, 200, 3); inkMotes(ctx, 960, 520, gt, '#e6f6ff', 14, 200, 9); }
  ctx.restore();
});
// ==================================================================== 3 · Selene: "Al mio tre. Uno, due… tre!" (7,6–11,2)
shot(7.6, 11.2, 'cut', [1000, 1.15], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.6, 1.0, 0.06), 960, 540, -0.05, 0, gt); battleBg(ctx, gt, 500, 820);
  selene(ctx, 1000, 540 + 564 * 1.7, 1.7, gt, { expr: 'determined', look: [-0.4, -0.2], turn: -0.2, calamo: true, hands: [[-150, -172], [240, -440]], penAng: -1.3, penGlow: PEN_S, spark: 0.7 });
  ctx.restore();
  for (const [s1, a, x] of [['1', 8.9, 420], ['2', 9.5, 620], ['3!', 10.2, 1520]]) sfx(ctx, s1, x, 360, seg(gt, a, a + 1.0), s1 === '3!' ? 220 : 160, '#ffe23d', 0.1);
});
// ==================================================================== 4 · da dietro: il fulmine parte verso il Sigillo nero (11,2–13,6)
shot(11.2, 13.6, 'flash', [960, 1.0], (ctx, gt, lt) => {
  const k = seg(gt, 11.25, 11.7);
  ctx.save(); cam(ctx, push(lt, 2.4, 1.08, 0.06), 960, 540, 0, shakeAt(gt, 11.3, 1.2, 1.2), gt);
  sky(ctx, gt, 'violet', { seed: 9 }); blackSigil(ctx, 960, 60, 760, 1, gt * 3, 1, { tilt: 0.5 });
  tone(ctx, rrect(-300, 940, 2520, 400, 0), '#6a5a7a', '#4a3a5a', 0, 0, 6);
  sigil(ctx, 960, 560, 200, 1, 'fulmine', gt, { on: 1, lw: 1.5 });
  add(ctx, () => { zap(ctx, 960, 560, 960, lerp(560, 120, k), gt, 61, 2.6, 1, 'yel'); zap(ctx, 960, 560, lerp(960, 900, k), lerp(560, 140, k), gt, 62, 1.2, 0.8, 'yel'); glow(ctx, 960, 560, 600, 'rgba(255,226,61,0.8)', 0.8); });
  speed(ctx, gt, 0.45, 'rgba(255,240,180,0.9)', 960, 120, 80, 600);
  leo(ctx, 700, 1280, 0.9, gt, { back: true, mouth: 0, hands: [[-150, -172], [200, -560]] });
  selene(ctx, 1220, 1280, 0.88, gt, { back: true, mouth: 0, hands: [[-200, -560], [150, -172]] });
  ctx.restore();
  sfx(ctx, 'ZZRAAK!', 1450, 700, seg(gt, 11.4, 12.6), 140, '#ffe23d', -0.1);
});
// ==================================================================== 5 · il fulmine apre una crepa nel Sigillo nero (13,6–16,3)
shot(13.6, 16.3, 'cut', [960, 1.1], (ctx, gt, lt) => {
  const c = easeOut(seg(gt, 13.7, 14.4)) * (1 - 0.6 * smooth(seg(gt, 15.0, 16.3)));
  ctx.save(); cam(ctx, push(lt, 2.7, 1.0, 0.08), 960, 480, 0.06, shakeAt(gt, 13.7, 1.0, 0.8), gt);
  sky(ctx, gt, 'violet', { seed: 11 }); blackSigil(ctx, 960, 480, 900, 1, gt * 2, 1, { tilt: 0.55 });
  crack(ctx, 960, 480, 700, c, gt);
  ctx.restore();
  sfx(ctx, 'KRRRAK!', 1500, 900, seg(gt, 13.7, 14.9), 120, '#ffffff', 0.06);
});
// ==================================================================== 6 · Leo: "Non basta! Si sta richiudendo!" (16,3–19,6)
shot(16.3, 19.6, 'cut', [800, 1.15], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.3, 1.0, 0.07), 960, 540, -0.05, 0.12, gt); battleBg(ctx, gt, 900, 860);
  blackSigil(ctx, 1500, 120, 520, 1, gt * 2, 1, { tilt: 0.5 }); crack(ctx, 1500, 120, 400, 0.4 * (1 - seg(gt, 16.3, 19.6) * 0.8), gt);
  leo(ctx, 760, 540 + 564 * 1.7, 1.7, gt, { expr: 'shock', look: [0.7, -0.6], turn: 0.3, hands: [[-150, -172], [260, -420]], penAng: -0.7, penGlow: PEN_L, sweat: 1, soot: 1 });
  ctx.restore();
});
// ==================================================================== 7 · Dorian arriva col Vento: "Tre tratti sono meglio di due." (19,6–22,6)
shot(19.6, 22.6, 'whoosh', [1000, 1.05], (ctx, gt, lt) => {
  const k = seg(gt, 20.2, 21.2);
  ctx.save(); cam(ctx, push(lt, 3.0, 1.0, 0.06), 960, 560, 0.04, 0, gt); battleBg(ctx, gt, 300, 820);
  sigil(ctx, 1380, 520, 190, k, 'vento', gt, { on: smooth(seg(gt, 21.2, 21.5)), lw: 1.4 });
  dorian(ctx, 960, 1200, 1.0, gt, { turn: 0.25, look: [0.6, -0.3], wind: 1, hands: [[-150, -172], [260, -520]] });
  calamo(ctx, 960 + 260 * 0.92, 1200 - 520 * 1.08, -0.7, 0.85, { glow: 'rgba(120,230,220,0.95)' });
  for (let i = 0; i < 10; i++) { const R = rng(i + 40), ph = (gt * 0.9 + R()) % 1; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.7; curve(ctx, 200 + ph * 1600, 300 + R() * 600, 300 + ph * 1600, 260 + R() * 600, 420 + ph * 1600, 300 + R() * 600, 5, '#bff4ee'); ctx.restore(); }
  ctx.restore();
  hLines(ctx, gt, 0.25, 'rgba(200,250,245,0.6)');
});
// ==================================================================== 8 · tre Sigilli, un solo colpo (22,6–25)
shot(22.6, 25.0, 'flash', [960, 1.0], (ctx, gt, lt) => {
  const k = seg(gt, 22.7, 23.2), fly = seg(gt, 23.2, 23.8);
  ctx.save(); cam(ctx, push(lt, 2.4, 1.05, 0.08), 960, 540, 0, shakeAt(gt, 23.2, 1.6, 1.4), gt);
  sky(ctx, gt, 'violet', { seed: 9 }); blackSigil(ctx, 960, 20, 800, 1, gt * 3, 1, { tilt: 0.5 });
  tone(ctx, rrect(-300, 960, 2520, 400, 0), '#6a5a7a', '#4a3a5a', 0, 0, 6);
  sigil(ctx, 520, 600, 150, 1, 'vuoto', gt, { on: 1 }); sigil(ctx, 960, 560, 170, 1, 'fulmine', gt, { on: 1 }); sigil(ctx, 1400, 600, 150, 1, 'vento', gt, { on: 1 });
  add(ctx, () => {
    for (const [x, y, col, sd] of [[520, 600, 'cyan', 71], [960, 560, 'yel', 72], [1400, 600, 'cyan', 73]]) zap(ctx, x, y, lerp(x, 960, k), lerp(y, 300, k), gt, sd, 1.2, 1, col === 'yel' ? 'yel' : 'blue');
    if (fly > 0) { zap(ctx, 960, 300, 960, lerp(300, 30, fly), gt, 75, 3.2, 1, 'yel'); glow(ctx, 960, 300, 700, 'rgba(255,250,220,0.9)', 0.9); }
  });
  leo(ctx, 520, 1300, 0.7, gt, { back: true, mouth: 0, hands: [[-150, -172], [120, -560]] });
  selene(ctx, 960, 1300, 0.7, gt, { back: true, mouth: 0, hands: [[-150, -560], [150, -560]] });
  dorian(ctx, 1400, 1300, 0.74, gt, { back: true, mouth: 0, wind: 1 });
  ctx.restore();
  speed(ctx, gt, fly * 0.6, 'rgba(255,250,220,0.9)', 960, 120, 80, 500);
  sfx(ctx, 'TRIPLO TRATTO!', 960, 860, seg(gt, 23.3, 24.8), 120, '#ffe23d', -0.05);
});
// ==================================================================== 9 · il Sigillo nero va in pezzi, il cielo si apre (25–28)
shot(25.0, 28.0, 'cut', [960, 1.0], (ctx, gt, lt) => {
  const b = easeOut(seg(gt, 25.0, 26.6)), clear = smooth(seg(gt, 26.0, 28.0));
  ctx.save(); cam(ctx, push(lt, 3.0, 1.0, 0.06), 960, 520, 0, shakeAt(gt, 25.0, 1.2, 0.8), gt);
  sky(ctx, gt, 'violet', { seed: 4 }); if (clear > 0) { ctx.save(); ctx.globalAlpha = clear; sky(ctx, gt, 'sunset', { seed: 17, sun: [1500, 600] }); ctx.restore(); }
  // schegge del Sigillo nero
  const R = rng(19);
  for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 80 + R() * 900 * b, x = 960 + Math.cos(a) * d * 1.3, y = 300 + Math.sin(a) * d * 0.6 + b * b * 300 * R(), r = (30 + R() * 60) * (1 - b * 0.4);
    ctx.save(); ctx.globalAlpha = 1 - clear * 0.9; ctx.translate(x, y); ctx.rotate(a + gt * 2 * (R() - 0.5)); flat(ctx, blob([[-r, -r * 0.3], [r * 0.3, -r], [r, 0], [0, r * 0.6]], 0.1), '#140820', 5, '#8a3ad0'); ctx.restore(); }
  add(ctx, () => glow(ctx, 960, 300, 900, 'rgba(255,250,230,0.9)', (1 - b) * 0.9));
  malvia(ctx, 960, 640, 0.36, q2(gt), { dissolve: lerp(0.5, 1, b), look: [0, -1], wings: 0.4 * (1 - b) });
  arenaWide(ctx, 960, 1080, 0.85, gt, clear > 0.5 ? 'sunset' : 'violet', { sigils: false });
  ctx.restore();
});
// ==================================================================== 10 · Selene: "Non pensare che questo ci renda amici." (28–32,2)
shot(28.0, 32.2, 'cut', [1000, 1.15], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 4.2, 1.0, 0.06), 960, 540, 0, 0, gt); sunsetArena(ctx, gt, { hy: 760, px: 900 });
  selene(ctx, 1000, 1530, 1.8, gt, { expr: 'determined', crossed: true, look: [-0.8, 0.2], turn: -0.35, headTilt: 0.06, blush: 1 });
  ctx.restore();
});
// ==================================================================== 11 · Leo: "Troppo tardi!" (32,2–34,6)
shot(32.2, 34.6, 'cut', [900, 1.15], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 2.4, 1.0, 0.06), 960, 540, 0, 0, gt); sunsetArena(ctx, gt, { hy: 700, px: 300 });
  leo(ctx, 900, 540 + 564 * 1.6, 1.6, gt, { expr: 'happy', soot: 0.6, turn: 0.3, look: [0.7, 0], calamo: false, hands: [[-150, -172], [120, -760]], nib: true, nibO: { happy: true } });
  ctx.restore();
  sfx(ctx, 'HEH!', 1500, 300, seg(gt, 33.0, 34.2), 110, '#ffe23d', 0.1);
});
// ==================================================================== 12 · Orfeo guarda l'anello di tre colori che svanisce nel cielo (34,6–38,6)
shot(34.6, 38.6, 'cut', [960, 1.0], (ctx, gt, lt) => {
  const fade = 1 - seg(gt, 34.6, 38.6) * 0.6;
  ctx.save(); cam(ctx, push(lt, 4.0, 1.0, 0.06), 960, 560, 0, 0, gt); sunsetArena(ctx, gt, { hy: 820 });
  ctx.save(); ctx.globalAlpha = fade; sigil(ctx, 960, 280, 230, 1, 'vuoto', gt, { on: 1, tilt: 0.3 }); sigil(ctx, 960, 280, 180, 1, 'fulmine', gt, { on: 1, tilt: 0.3 }); sigil(ctx, 960, 280, 130, 1, 'vento', gt, { on: 1, tilt: 0.3 }); ctx.restore();
  orfeo(ctx, 1480, 1260, 1.0, ORF(gt, { look: [-0.4, -0.7], hands: [[-180, -300], [-120, -420]] }));
  leo(ctx, 520, 1220, 0.72, gt, { expr: 'happy', mouth: 0, look: [0.3, -0.7], calamo: false, soot: 0.6 });
  selene(ctx, 800, 1220, 0.7, gt, { expr: 'determined', mouth: 0, look: [0.2, -0.7], crossed: true, blush: 0.5 });
  dorian(ctx, 1080, 1220, 0.74, gt, { mouth: 0, look: [0, -0.7] });
  ctx.restore();
});
// ==================================================================== 13 · Orfeo: "Domani vi iscrivo al Torneo. Come squadra." (38,6–42,4)
shot(38.6, 42.4, 'cut', [1000, 1.15], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.8, 1.0, 0.07), 960, 540, 0, 0, gt); sunsetArena(ctx, gt, { hy: 700, px: 500 });
  orfeo(ctx, 1000, 540 + 640 * 1.45, 1.45, ORF(gt, { look: [-0.2, 0.1], hands: [[-200, -300], [220, -520]] }));
  ctx.restore();
  const k = seg(gt, 41.0, 41.4); if (k > 0) txt(ctx, 'SQUADRA!', 1560, 260, { size: 96, fill: '#ffe23d', sc: easeBack(k), rot: 0.08 });
});
// ==================================================================== 14 · la torre della Regina (42,4–44,8)
shot(42.4, 44.8, 'ink', [960, 1.0], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 2.4, 1.0, 0.1), 960, 520, 0, 0, gt);
  sky(ctx, gt, 'night', { seed: 19 }); farFlash(ctx, gt, 500, 260, 2.6, 3, 'rgba(200,140,255,0.9)'); farFlash(ctx, gt, 1500, 200, 3.4, 6, 'rgba(200,140,255,0.9)');
  queenTower(ctx, 960, 960, 0.8, gt); cloudSea(ctx, 880, gt, 'night');
  ctx.restore();
});
// ==================================================================== 15 · la Regina: "…Allora li dividerò." · lo specchio si spacca in due (44,8–50,4)
shot(44.8, 50.4, 'cut', [990, 1.0], (ctx, gt, lt) => {
  const k = seg(gt, 45.0, 46.0), cut = smooth(seg(gt, 48.6, 49.4));
  ctx.save(); cam(ctx, push(lt, 5.6, 1.0, 0.07), 960, 540, 0, 0, gt);
  queenBalcony(ctx, gt);
  malvia(ctx, 620, 1240, 0.95, q2(gt), { mouth: talk('malvia', gt), blink: blinkAt(gt, 29), look: [0.8, -0.2], smile: 0.7, arm: 0.55 + cut * 0.4, cast: 'rgba(170,80,255,0.7)', wings: 0.7 });
  const scene = (c, side) => { const dx = side * cut * 40; leo(c, -90 + dx, 190, 0.5, gt, { expr: 'happy', blink: 0, mouth: 0, calamo: false }); selene(c, 90 + dx, 190, 0.5, gt, { expr: 'determined', blink: 0, mouth: 0, crossed: true }); };
  if (cut <= 0) mirror(ctx, 1260, 430, 230, k, gt, (c) => scene(c, 0));
  else for (const side of [-1, 1]) { ctx.save(); ctx.beginPath(); side < 0 ? ctx.rect(0, 0, 1260, 1080) : ctx.rect(1260, 0, 660, 1080); ctx.clip(); ctx.translate(side * cut * 60, side * cut * 20); mirror(ctx, 1260, 430, 230, 1, gt, (c) => { c.save(); c.beginPath(); side < 0 ? c.rect(-300, -300, 300, 600) : c.rect(0, -300, 300, 600); c.clip(); scene(c, 0); c.restore(); }); ctx.restore(); }
  if (cut > 0) add(ctx, () => { ctx.globalAlpha = 1 - cut * 0.6; line(ctx, [[1260, 130], [1260, 730]], 10, 'rgba(220,170,255,0.9)'); });
  ctx.restore();
  sfx(ctx, 'CRACK!', 1580, 860, seg(gt, 48.6, 49.8), 110, '#d6a8ff', 0.08);
});
// ==================================================================== 16 · il giorno del Torneo: l'arena piena (50,4–53,6)
shot(50.4, 53.6, 'fade', [960, 1.0], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.2, 1.0, 0.1), 960, lerp(500, 560, lt / 3.2), 0, 0, gt);
  sky(ctx, gt, 'day', { seed: 3, sun: [1500, 160] }); towerCity(ctx, gt, 'day', { y: 820, lit: 0.25 }); cloudSea(ctx, 860, gt, 'day');
  arenaWide(ctx, 960, 650, 0.62, gt, 'day');
  for (let i = 0; i < 8; i++) { const R = rng(i + 50), ph = (gt * 0.35 + R()) % 1; sigil(ctx, 500 + R() * 920, 560 - ph * 380, 22 + R() * 14, 1, ['fulmine', 'fiamma', 'acqua', 'vento', 'terra'][i % 5], gt, { on: 1, a: Math.sin(ph * Math.PI), runes: false }); }
  ctx.restore();
  placeCard(ctx, 'TORNEO DEL TRATTO', 'il giorno dopo', smooth(seg(gt, 50.8, 51.3)) * (1 - seg(gt, 53.0, 53.5)));
});
// ==================================================================== 17 · il giudice annuncia il primo turno (53,6–56,4)
shot(53.6, 56.4, 'cut', [960, 1.15], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 2.8, 1.0, 0.07), 960, 520, -0.04, 0, gt);
  sky(ctx, gt, 'day', { seed: 15 }); arenaGround(ctx, gt, 'day', { hy: 820, px: 300, crowd: 1 });
  judge(ctx, 960, 1450, 1.6, { t: q2(gt), robe: '#7a2a5a', mouth: talk('giudice', gt), blink: blinkAt(gt, 19), look: [0, 0.2], stern: true });
  judgeTable(ctx, 960, 900, 1400, 1);
  ctx.restore();
});
// ==================================================================== 18 · il tabellone: LEO contro SELENE ARK (56,4–59,4)
shot(56.4, 59.4, 'cut', [960, 1.1], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.0, 1.0, 0.06), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'day', { seed: 15, px: 600 }); arenaGround(ctx, gt, 'day', { hy: 900, px: 900, crowd: 1 });
  board(ctx, 960, 520, 1.0, gt, { lit: smooth(seg(gt, 57.0, 57.6)), sym: 0 });
  ctx.restore();
  sfx(ctx, '!!', 1640, 260, seg(gt, 57.6, 58.8), 150, '#ff6a7a', 0.1);
});
// ==================================================================== 19 · Selene nell'arena: "Il sorteggio è truccato. Ma se combatti…" (59,4–65,4)
shot(59.4, 65.4, 'cut', [890, 1.0], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 6.0, 1.0, 0.07), 1000, 540, 0, 0, gt);
  sky(ctx, gt, 'day', { seed: 21 }); arenaGround(ctx, gt, 'day', { hy: 640, px: 500, crowd: 1 });
  leo(ctx, 460, 1300, 1.05, gt, { expr: 'worry', mouth: 0, look: [0.8, 0], turn: 0.4, hands: [[-150, -172], [150, -172]], calamo: false });
  selene(ctx, 1320, 1240, 1.2, gt, { expr: 'determined', flip: true, look: [-0.8, 0], turn: -0.4, calamo: true, hands: [[-150, -172], [240, -440]], penAng: -1.3, penGlow: PEN_S, spark: gt > 63 ? 0.8 : 0.3 });
  ctx.restore();
});
// ==================================================================== 20 · Dorian sulle gradinate apre un occhio (65,4–68,6)
shot(65.4, 68.6, 'cut', [900, 1.1], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.2, 1.0, 0.06), 960, 560, 0, 0, gt);
  sky(ctx, gt, 'day', { seed: 21, px: 300 }); arenaGround(ctx, gt, 'day', { hy: 1000, px: 1300, crowd: 1 });
  const ly = gt < 66.6;
  if (ly) bench(ctx, 860, 1000, 1.4);
  dorian(ctx, 860, ly ? 1000 - 130 * 0.8 : 1080, 0.8, gt, { lying: ly, look: [0.6, -0.2] });
  if (!ly) bench(ctx, 860, 1000, 1.4);
  ctx.restore();
});
// ==================================================================== 21 · nell'angolo del tabellone: il simbolo viola della Regina (68,6–72,4)
shot(68.6, 72.4, 'cut', [960, 1.1], (ctx, gt, lt) => {
  const z = lerp(1.0, 1.9, smooth(seg(gt, 68.8, 70.6)));
  ctx.save(); cam(ctx, z, lerp(960, 1360, smooth(seg(gt, 68.8, 70.6))), lerp(520, 700, smooth(seg(gt, 68.8, 70.6))), 0, 0, gt);
  sky(ctx, gt, 'day', { seed: 15, px: 600 }); arenaGround(ctx, gt, 'day', { hy: 900, px: 900, crowd: 1 });
  board(ctx, 960, 520, 1.0, gt, { lit: 1, sym: smooth(seg(gt, 69.4, 70.4)) });
  ctx.restore();
  grade(ctx, 'rgba(110,60,170,1)', 0.25 * seg(gt, 69.4, 71));
});
// ==================================================================== 22 · Leo tra Selene e il tabellone (72,4–75,7)
shot(72.4, S0, 'cut', [960, 1.2], (ctx, gt, lt) => {
  const sw = Math.sin(gt * 6) > 0;
  ctx.save(); cam(ctx, push(lt, 3.3, 1.0, 0.1), 960, 540, 0, 0.1, gt);
  sky(ctx, gt, 'day', { seed: 21 });
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1360, 1900); ctx.clip(); sigil(ctx, 380, 460, 240, 1, 'fulmine', gt, { on: 1, tilt: 0.25 }); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(960, -400, 1600, 1900); ctx.clip(); ctx.fillStyle = 'rgba(90,40,150,0.45)'; ctx.fillRect(-400, -400, 2800, 1900); sigil(ctx, 1540, 460, 200, 1, 'regina', gt, { on: 1, tilt: 0.25 }); ctx.restore();
  leo(ctx, 960, 540 + 564 * 2.2, 2.2, gt, { expr: 'worry', mouth: 0, look: [sw ? -0.7 : 0.7, 0], calamo: false, sweat: 1 });
  ctx.restore();
  const k = seg(gt, 73.6, 74.0); if (k > 0) txt(ctx, 'COSA FAI, LEO?', 960, 160, { size: 72, fill: '#ffe23d', sc: easeBack(k), lw: 12 });
});
// ==================================================================== 23 · 1 secondo di silenzio (75,7–76,7)
shot(S0, S1, 'cut', [960, 1.0], (ctx, gt, lt) => {
  ctx.save(); cam(ctx, 1.0 + lt * 0.04, 960, 540, 0, 0, gt);
  ctx.fillStyle = '#140c24'; ctx.fillRect(0, 0, W, H);
  leo(ctx, 960, 560 + 564 * 4.4, 4.4, S0, { expr: 'determined', blink: 0, mouth: 0, look: [0, -0.1], calamo: false });
  ctx.restore();
  grade(ctx, '#808080', 0.75, 'saturation');
});
// ==================================================================== 24 · la scelta A / B (76,7–92,5)
shot(S1, DUR, 'flash', [960, 1.0], choiceShot({
  E, K, T: { S1, T_A, T_B, T_COSA, T_SCRIVI }, portrait: () => PORTRAIT,
  A: { title: 'COMBATTO SUL SERIO', sub: 'Rispetto Selene… ma la Regina ottiene ciò che vuole', col: 'rgb(255,200,40)', dark: '#b07a00', pulse: 'rgba(255,226,61,',
    draw: (ctx, gt) => {
      sky(ctx, gt, 'storm', { seed: 23 }); arenaGround(ctx, gt, 'storm', { hy: 820, px: 300, crowd: 1 });
      add(ctx, () => { zap(ctx, 300, 560, 480, 520, gt, 81, 1.4, 1, 'yel'); zap(ctx, 640, 520, 480, 520, gt, 82, 1.4, 1, 'yel'); glow(ctx, 480, 520, 300, 'rgba(255,240,170,0.9)', 0.8); });
      leo(ctx, 250, 1150, 0.78, gt, { expr: 'determined', turn: 0.4, look: [0.8, -0.2], mouth: 0, hands: [[-150, -172], [300, -480]], penAng: -0.3, penGlow: PEN_L });
      selene(ctx, 720, 1150, 0.76, gt, { expr: 'determined', flip: true, turn: -0.4, look: [-0.8, -0.2], mouth: 0, calamo: true, hands: [[-150, -172], [300, -480]], penAng: -0.3, penGlow: PEN_S });
      ctx.save(); ctx.globalAlpha = 0.3; malvia(ctx, 480, 260 + 926 * 0.4, 0.4, q2(gt), { blink: 0, smile: 1, eyesGlow: 1, wings: 0, look: [0, 0.5] }); ctx.restore();
    } },
  B: { title: 'SVELO IL TRUCCO', sub: 'Dico la verità… ma senza prove rischio la squalifica', col: 'rgb(150,70,255)', dark: '#5a1a9a', pulse: 'rgba(150,70,255,',
    draw: (ctx, gt) => {
      sky(ctx, gt, 'day', { seed: 15 }); arenaGround(ctx, gt, 'day', { hy: 900, px: 900, crowd: 1 });
      board(ctx, 1560, 520, 0.62, gt, { lit: 1, sym: 1 });
      leo(ctx, 1250, 1150, 0.78, gt, { expr: 'determined', finger: true, turn: 0.3, look: [0.6, -0.4], mouth: 0, hands: [[-150, -172], [320, -560]] });
      judge(ctx, 1800, 1260, 0.7, { t: q2(gt), robe: '#7a2a5a', mouth: 0, blink: blinkAt(gt, 19), look: [-0.6, 0], stern: true });
    } },
}));
