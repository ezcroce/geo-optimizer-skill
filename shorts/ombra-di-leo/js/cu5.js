// CHI È DAVVERO IL CUSTODE? — Episodio 5/5 "Ettore" (GIORNO 5/5 · RICORDI 4→5) · FINALE
// Indizio (mai commentato): sulla neve, accanto alle impronte di Leo, quelle di Ettore sono dorate (come quelle di Fuffi nella serie madre).
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, line, rng } from './draw.js';
import { drawLeo, drawCat, drawNonna } from './characters.js';
import { vignette, kitchen } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { piazza } from './giorno_bg.js';
import { fuffiG, bell, custodeL, blueLantern, makeGdHUD, sunsetClock, shoePrint } from './gd_bg.js';
import { goldLantern, teaTable, confettiLights, lanternTower } from './gd_bg2.js';
import { oldLamp, snow, snowGround, prints } from './cu_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('cu5');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const R5 = T(13) + 0.2;
const NAME = T(9) + 0.6;          // "Ettore. Tu sei Ettore."
const GOLD_T = M(10, 0.72);       // la lanterna diventa d'oro

const E = createVideo({
  DUR, timeline: 'data/timeline_cu5.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['CHI È DAVVERO', 84, '#fff'], ['IL CUSTODE?', 96, '#9fe0ff'], ['EPISODIO 5', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, T(10), 17 * 60, 17 * 60 + 59),
  scenes: [
    { t: 0, label: 'IERI', labelCol: '#ffe08a' },
    { t: c(1), label: 'LA NEVE', labelCol: '#ffffff' },
    { t: c(9), label: 'IL NOME', labelCol: '#ffd84a' },
    { t: c(14), label: 'ETTORE', labelCol: '#ffd84a' },
    { t: c(17), label: 'DOMENICA', labelCol: '#ffb38a' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, screen } = E;
const HUD = makeGdHUD(E, { day: 5, base: 4, lit: [R5], label: 'RICORDI' });
const K = makeKit(E);
const { leo, nar, mia, tom, rosa, recap } = K;
const cus = (gt) => K.custode(gt);
const gold = (gt) => smooth(seg(gt, GOLD_T - 0.3, GOLD_T + 0.8));
// il Custode/Ettore: semitrasparente finché non sente il suo nome, poi pieno; dopo il nome la lanterna è d'oro
function C(ctx, x, y, s, gt, o = {}) {
  const a = lerp(0.6, 1, smooth(seg(gt, NAME, NAME + 1.2))), g = gold(gt);
  ctx.save(); ctx.globalAlpha = a;
  custodeL(ctx, x, y, s, gt, { mouth: cus(gt), lk: 0.2, lanternOn: g < 0.5, ...o });
  ctx.restore();
  if (g > 0) { const L = o.lantern || [150, -560], f = o.flip ? -1 : 1; goldLantern(ctx, x + L[0] * s * f, y + L[1] * s - 20 * s, 1.0 * s, gt, { k: g }); }
}
const sq = (ctx, gt, o = {}) => { piazza(ctx, gt, { n: 0.8, ...o }); snowGround(ctx, 1760, 0.95); };
const lampsOn = (gt) => smooth(seg(gt, T(11) + 0.2, T1(11)));
const shoulderCat = (ctx, x, y, s, gt, o = {}) => drawCat(ctx, x + 150 * s, y - 470 * s + 40, 0.42 * s, fuffiG(gt, 0, o));

// ======================= IERI
shot(0, c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 1000, 0, 0, gt);
  ctx.fillStyle = '#24305a'; ctx.fillRect(-600, -600, 2300, 3200);
  ctx.save(); ctx.globalAlpha = 0.6; custodeL(ctx, 540, 1960, 1.0, gt, { lantern: [150, -560], lk: 0.3 }); ctx.restore();
  snow(ctx, gt, 0.7, 3, 40);
  recap(ctx, gt);
});

// ======================= LA NEVE
shot(c(1), c(2), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.08), 600, 1100, 0, 0, gt);
  sq(ctx, gt, {});
  snow(ctx, gt, 1, 6, 80);
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.06), 540, 1000, 0, 0, gt);
  sq(ctx, gt, {});
  drawNonna(ctx, 360, 2080, 1.25, rosa(gt, { expr: 'worry', look: [0.7, -0.2], turn: 0.2 }));
  drawLeo(ctx, 830, 2120, 1.0, nar(gt, { expr: 'happy', look: [-0.8, -0.2], turn: -0.25 }));
  snow(ctx, gt, 1, 7, 60);
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  sq(ctx, gt, {});
  drawLeo(ctx, 540, 2060, 1.5, leo(gt, { expr: 'happy', look: [-0.3, -0.4], hands: [[-150, -172], [250, -420]] }));
  shoulderCat(ctx, 540, 2060, 1.5, gt, { look: [-0.3, 0] });
  snow(ctx, gt, 0.9, 8, 50);
});
shot(c(4), c(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  sq(ctx, gt, {});
  C(ctx, 620, 1900, 0.9, gt, { lk: 0.15 + 0.05 * Math.sin(gt * 10), flip: true });
  snow(ctx, gt, 1, 9, 60);
});
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.14), 540, 900, 0, 0, gt);
  sq(ctx, gt, {}); vignette(ctx, 'rgba(20,30,70,0.35)', 1);
  C(ctx, 540, 2300, 1.6, gt, { lantern: [170, -640], hatOff: smooth(seg(gt, T(5) + 0.5, T1(5) + 0.3)) });
  snow(ctx, gt, 0.8, 10, 50);
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.12), 540, 960, 0, 0, gt);
  sq(ctx, gt, {});
  drawNonna(ctx, 540, 2160, 1.6, rosa(gt, { expr: 'shock', look: [0.3, -0.4] }));
  snow(ctx, gt, 0.8, 11, 50);
});
shot(c(7), M(7, 0.55), 'cut', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, T(7) + 0.2, M(7, 0.5)));
  cam(ctx, push(lt, 2.4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  sq(ctx, gt, {});
  C(ctx, 780, 1900, 0.85, gt, { hatOff: 1, flip: true });
  drawCat(ctx, lerp(150, 600, k), 1940, 0.75, fuffiG(gt, 0, { look: [1, -0.3], walk: k < 1 ? gt * 3.4 : undefined }));
  snow(ctx, gt, 1, 12, 60);
});
shot(M(7, 0.55), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#24305a'; ctx.fillRect(-600, -600, 2300, 3200); glow(ctx, 540, 900, 600, 'rgba(255,214,90,0.55)', 1);
  bell(ctx, 540, 900, 3.0, gt, 0.6 * Math.max(0, Math.sin((gt - M(7, 0.55)) * 5)), { glow: 0.9, star: true });
  snow(ctx, gt, 0.6, 13, 40);
});
shot(c(8), c(9), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  sq(ctx, gt, {});
  drawNonna(ctx, 420, 2160, 1.5, rosa(gt, { expr: 'happy', look: [0.6, 0.2], turn: 0.15, hands: [[-150, -172], [240, -560]] }));
  bell(ctx, 420 + 240 * 1.5, 2160 - 560 * 1.5 - 40, 0.8, gt, 0, { glow: 0.6, star: true });
  snow(ctx, gt, 0.8, 14, 50);
});

// ======================= IL NOME
shot(c(9), M(9, 0.5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.12), 540, 960, 0, 0, gt);
  sq(ctx, gt, {}); vignette(ctx, 'rgba(20,20,60,0.35)', 1);
  drawNonna(ctx, 540, 2160, 1.6, rosa(gt, { expr: 'happy', look: [0.3, -0.3], headTilt: 0.05 }));
  snow(ctx, gt, 0.6, 15, 40);
});
shot(M(9, 0.5), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.1), 540, 900, 0, 0, gt);
  sq(ctx, gt, {});
  C(ctx, 540, 2300, 1.6, gt, { lantern: [170, -640], hatOff: 1 });
  const k = smooth(seg(gt, NAME, NAME + 1.0));
  if (k > 0) glow(ctx, 540, 900, 700, 'rgba(255,214,90,0.45)', k);
  snow(ctx, gt, 0.6, 16, 40);
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.14), 540, 900, 0, 0, gt);
  ctx.fillStyle = '#24305a'; ctx.fillRect(-600, -600, 2300, 3200);
  const g = gold(gt);
  if (g < 1) { ctx.save(); ctx.globalAlpha = 1 - g; blueLantern(ctx, 540, 380, 3.4, gt, { k: 0.25 }); ctx.restore(); }
  if (g > 0) { ctx.save(); ctx.globalAlpha = g; goldLantern(ctx, 540, 380, 3.4, gt, { k: g }); ctx.restore(); }
  if (g > 0) for (let i = 0; i < 10; i++) { const a = gt * 1.5 + i * 0.63; sparkle(ctx, 540 + Math.cos(a) * 380, 900 + Math.sin(a) * 320, 22, '#fff3b0', g); }
  snow(ctx, gt, 0.5, 17, 40);
});
shot(c(11), c(12), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  const L = lampsOn(gt);
  piazza(ctx, gt, { n: 0.8 - 0.3 * L, lamps: false }); snowGround(ctx, 1760, 0.95);
  const xs = [120, 340, 740, 960];
  xs.forEach((x, i) => oldLamp(ctx, x, 1800 + (i % 2) * 40, 0.75, gt, { lit: clamp(L * 4 - i), snow: true }));
  if (L > 0) confettiLights(ctx, gt, L, 5);
  snow(ctx, gt, 0.8, 18, 60);
});
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  piazza(ctx, gt, { n: 0.5 }); snowGround(ctx, 1760, 0.95);
  drawLeo(ctx, 540, 2080, 1.45, tom(gt, { expr: 'happy', look: [0.3, -0.5], hands: [[-220, -520], [220, -520]] }));
  snow(ctx, gt, 0.6, 19, 40);
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  piazza(ctx, gt, { n: 0.5 }); snowGround(ctx, 1760, 0.95);
  const k = smooth(seg(gt, R5 - 0.3, R5 + 0.5));
  drawLeo(ctx, 330, 2080, 1.25, mia(gt, { expr: 'happy', look: [0.6, -0.4], turn: 0.2, hands: [[-200, -560], [200, -560]] }));
  drawLeo(ctx, 800, 2080, 1.15, nar(gt, { expr: 'happy', look: [-0.4, -0.7], hands: [[-150, -172], [200, -640]] }));
  goldLantern(ctx, 800 + 200 * 1.15, 2080 - 640 * 1.15 - 40, 0.9, gt, { k: 0.5 + 0.5 * k });
  if (k > 0) for (let i = 0; i < 6; i++) { const a = gt * 2 + i; sparkle(ctx, 1000 + Math.cos(a) * 160, 1260 + Math.sin(a) * 140, 18, '#fff3b0', k); }
});

// ======================= ETTORE
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  piazza(ctx, gt, { n: 0.5 }); snowGround(ctx, 1760, 0.95);
  drawNonna(ctx, 300, 2100, 1.15, rosa(gt, { mouth: 0, expr: 'happy', look: [0.8, -0.4], turn: 0.2 }));
  C(ctx, 760, 2060, 0.95, gt, { hatOff: 1, flip: true });
  snow(ctx, gt, 0.5, 20, 40);
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.1), 540, 900, 0, 0, gt);
  piazza(ctx, gt, { n: 0.5 }); snowGround(ctx, 1760, 0.95);
  C(ctx, 540, 2300, 1.6, gt, { lantern: [170, -640], hatOff: 1 });
});
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  piazza(ctx, gt, { n: 0.5 }); snowGround(ctx, 1760, 0.95);
  drawNonna(ctx, 540, 2160, 1.6, rosa(gt, { expr: 'happy', look: [0.4, -0.3], headTilt: 0.06 }));
});

// ======================= DOMENICA
shot(c(17), c(18), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  kitchen(ctx, gt, {});
  ctx.fillStyle = 'rgba(255,190,120,0.12)'; ctx.fillRect(-600, -600, 2300, 3200);
  teaTable(ctx, 540, 2000, 1.3, gt, {});
  drawNonna(ctx, 200, 2120, 1.0, rosa(gt, { mouth: 0, expr: 'happy', look: [1, -0.2], turn: 0.3 }));
  custodeL(ctx, 900, 2140, 0.82, gt, { hatOff: 1, flip: true, lanternOn: false, mouth: 0 });
  drawCat(ctx, 560, 1930, 0.6, fuffiG(gt, 0, { look: [-0.4, -0.5] }));
});
shot(c(18), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5, 1.0, 0.08), 540, 1000, 0, 0, gt);
  piazza(ctx, gt, { n: 0.45 }); snowGround(ctx, 1500, 1);
  const k = smooth(seg(gt, T(18) + 0.4, T1(18)));
  // le impronte di Leo (normali) e, accanto, quelle di Ettore: dorate
  for (let i = 0; i < 7; i++) { const a = (i + 1) / 7; if (a > k + 0.15) break; shoePrint(ctx, 300 + a * 280 + (i % 2 ? 22 : -22), 1780 - a * 300, 1.3 - a * 0.5, -0.3, '#b8c6de', 1, 0); }
  prints(ctx, 580, 1800, 880, 1480, 7, 'gold', k);
  const f = smooth(seg(gt, T1(18) - 0.4, END));
  if (f > 0) screen(ctx, () => { ctx.save(); ctx.globalAlpha = f; glow(ctx, 540, 1060, 420, 'rgba(255,214,90,0.6)', 1); flat(ctx, rrect(250, 930, 580, 190, 95), 'rgba(25,12,50,0.9)', 8, '#ffd84a'); ctx.font = '170px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd84a'; ctx.fillText('FINE', 540, 1090); ctx.restore(); });
  snow(ctx, gt, 0.5, 21, 40);
});

// ======================= SCELTA A / B (prossima storia)
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Scegli la prossima storia.',
  center: (ctx, gt, k) => { if (k > 0) goldLantern(ctx, 540, 380, 0.75 * k, gt, { k: 1 }); },
  A: {
    label: 'IL NUOVO\nCUSTODE', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#14183a'); g.addColorStop(1, '#3a3060'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      drawLeo(ctx, x + w / 2, y + h - 10, 0.42, { t: gt, expr: 'happy', look: [0.3, -0.3], mouth: 0, hands: [[-150, -172], [230, -560]] });
      goldLantern(ctx, x + w / 2 + 230 * 0.42, y + h - 10 - 560 * 0.42 - 20, 0.4, gt, { k: 1 });
      ctx.font = '120px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.lineWidth = 12; ctx.strokeStyle = '#2a2050'; ctx.strokeText('?', x + w / 2 - 170, y + h - 420); ctx.fillText('?', x + w / 2 - 170, y + h - 420);
    },
  },
  B: {
    label: 'I SEGRETI DELLA\nTORRE DELLE LANTERNE', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5); lanternTower(ctx, gt); ctx.restore();
      drawCat(ctx, x + w / 2, y + h - 60, 0.7, fuffiG(gt, 0, { look: [0, -0.4] }));
    },
  },
});
