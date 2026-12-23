// CHI È DAVVERO IL CUSTODE? — Episodio 1/5 "L'uomo senza nome" (GIORNO 1/5 · RICORDI 0→1)
// Indizio (mai commentato): il nastro del cappello e la sciarpa del Custode sono dello stesso azzurro del berretto di Ettore bambino (ep. 4).
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, line, curve, rng } from './draw.js';
import { drawLeo, drawCat } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { piazza, townsfolk } from './giorno_bg.js';
import { fuffiG, bell, custodeL, makeGdHUD, sunsetClock, lanternIcon } from './gd_bg.js';
import { goldLantern } from './gd_bg2.js';
import { oldLamp, glassNote, prints } from './cu_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('cu1');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const R1 = T(14) + 0.3;

const E = createVideo({
  DUR, timeline: 'data/timeline_cu1.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['CHI È DAVVERO', 84, '#fff'], ['IL CUSTODE?', 96, '#9fe0ff'], ['EPISODIO 1', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, END),
  scenes: [
    { t: 0, label: 'IL CUSTODE', labelCol: '#9fe0ff' },
    { t: c(1), label: 'NOTTE', labelCol: '#c8b8ff' },
    { t: c(4), label: 'LA PIAZZA', labelCol: '#ffd27a' },
    { t: c(11), label: 'IL LAMPIONE', labelCol: '#ffe08a' },
    { t: c(18), label: 'TRAMONTO', labelCol: '#ffb38a' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen } = E;
const HUD = makeGdHUD(E, { day: 1, base: 0, lit: [R1], label: 'RICORDI' });
const K = makeKit(E);
const { leo, nar } = K;
const cus = (gt) => K.custode(gt);
const fade = 0.55;   // il Custode è quasi trasparente
const C = (ctx, x, y, s, gt, o = {}, a = fade) => { ctx.save(); ctx.globalAlpha = a; custodeL(ctx, x, y, s, gt, { mouth: cus(gt), lk: 0.35, ...o }); ctx.restore(); };
const sq = (ctx, gt, o = {}) => piazza(ctx, gt, { n: 0.55, noTower: false, ...o });
const shoulderCat = (ctx, x, y, s, gt, o = {}) => drawCat(ctx, x + 150 * s, y - 470 * s + 40, 0.42 * s, fuffiG(gt, 0, o));

// ======================= IL CUSTODE (gancio)
shot(0, M(0, 0.45), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.08), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { n: 0.3 });
  drawLeo(ctx, 540, 2060, 1.4, nar(gt, { expr: 'happy', look: [0.3, -0.2], hands: [[-150, -172], [150, -420]], armsFront: true }));
  shoulderCat(ctx, 540, 2060, 1.4, gt, { look: [-0.3, 0] });
});
shot(M(0, 0.45), c(1), 'cut', (ctx, gt, lt) => {
  const k = seg(gt, M(0, 0.45), c(1));
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { n: 0.45 }); vignette(ctx, 'rgba(20,30,70,0.4)', 1);
  C(ctx, 540, 1950, 1.05, gt, { lk: 0.5 - 0.3 * k }, lerp(0.9, 0.45, k));
});

// ======================= NOTTE (la scritta sulla lanterna)
shot(c(1), c(2), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.08), 540, 1000, 0, 0, gt);
  K.leoRoom(gt, { night: 1 })(ctx);
  ctx.fillStyle = 'rgba(10,10,40,0.35)'; ctx.fillRect(-600, -600, 2300, 3200);
  const tr = Math.sin(gt * 30) * 0.06 * smooth(seg(gt, T(1) + 2.0, T(1) + 2.6));
  goldLantern(ctx, 540, 1000, 1.3, gt, { k: 0.5 + 0.3 * Math.sin(gt * 9), rot: tr });
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.12), 540, 900, 0, 0, gt);
  ctx.fillStyle = '#140e2a'; ctx.fillRect(-600, -600, 2300, 3200);
  goldLantern(ctx, 540, 400, 3.4, gt, { k: 0.6 });
  glassNote(ctx, 540, 820, ['La sua luce', 'si spegne.', 'Ricorda chi era.'], seg(gt, T(2) + 1.2, T1(3)) * 0.3, gt);
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.8, 1.0, 0.06), 540, 900, 0, 0, gt);
  ctx.fillStyle = '#140e2a'; ctx.fillRect(-600, -600, 2300, 3200);
  goldLantern(ctx, 540, 400, 3.4, gt, { k: 0.6 });
  glassNote(ctx, 540, 820, ['La sua luce', 'si spegne.', 'Ricorda chi era.'], 0.3 + 0.7 * seg(gt, T(3), T1(3) - 0.3), gt);
});

// ======================= LA PIAZZA
shot(c(4), c(5), 'whoosh', (ctx, gt, lt) => {
  const k = seg(gt, c(4), c(5));
  cam(ctx, push(lt, 2.5, 1.0, 0.04), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { px: k * 0.3 });
  const x = lerp(-100, 700, k);
  drawLeo(ctx, x, 2040, 1.1, nar(gt, { expr: 'worry', look: [1, 0], turn: 0.35, walk: gt * 2.6 }));
  shoulderCat(ctx, x, 2040, 1.1, gt, { look: [0.6, 0] });
  K.speedLines(ctx, 0.6, 1);
});
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.08), 600, 1000, 0, 0, gt);
  sq(ctx, gt, { fountainX: 600 });
  C(ctx, 700, 1820, 0.8, gt, { flip: true, lantern: [150, -480] }, 0.4 + 0.08 * Math.sin(gt * 3));
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  sq(ctx, gt);
  drawLeo(ctx, 400, 2040, 1.35, leo(gt, { expr: 'worry', look: [0.6, -0.4], turn: 0.25, hands: [[-150, -172], [250, -480]] }));
  shoulderCat(ctx, 400, 2040, 1.35, gt, { look: [0.6, -0.2] });
});
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5, 1.0, 0.12), 540, 900, 0, 0, gt);
  sq(ctx, gt); vignette(ctx, 'rgba(20,30,70,0.45)', 1);
  C(ctx, 540, 2300, 1.6, gt, { lk: 0.25 + 0.1 * Math.sin(gt * 6), lantern: [170, -640] }, 0.6);
});
shot(c(8), c(9), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.1), 540, 960, 0, 0, gt);
  sq(ctx, gt);
  drawLeo(ctx, 540, 2060, 1.5, leo(gt, { expr: 'worry', look: [0.2, -0.6], headTilt: 0.06 }));
});
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.5, 1.0, 0.1), 540, 900, 0, 0, gt);
  sq(ctx, gt); vignette(ctx, 'rgba(20,30,70,0.5)', 1);
  C(ctx, 540, 2300, 1.6, gt, { lk: 0.25, hatTip: 0.5 * smooth(seg(gt, M(9, 0.5), T1(9))), lantern: [170, -640] }, 0.55);
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.8, 1.0, 0.04), 540, 1000, 0, 0, gt);
  sq(ctx, gt);
  const k = seg(gt, c(10), c(11));
  townsfolk(ctx, lerp(-100, 500, k), 1880, 0.9, 'lady', gt, { walk: gt * 1.3 });
  townsfolk(ctx, lerp(1200, 650, k), 1900, 0.95, 'man', gt, { walk: gt * 1.2, flip: true });
  C(ctx, 860, 1780, 0.65, gt, { lantern: [150, -480] }, 0.35);
});

// ======================= IL LAMPIONE
shot(c(11), c(12), 'whoosh', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, T(11) + 0.6, T1(11)));
  cam(ctx, push(lt, 5.4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { lamps: false });
  oldLamp(ctx, 840, 1960, 1.0, gt, {});
  drawLeo(ctx, 220, 2080, 1.05, nar(gt, { expr: 'shock', look: [1, 0], turn: 0.3 }));
  const j = easeOut(seg(gt, T(11) + 0.1, T(11) + 0.6));   // salta giù dalla spalla
  if (j < 1) drawCat(ctx, lerp(220 + 157, 400, j), lerp(2080 - 493 + 40, 1960, j) - Math.sin(j * Math.PI) * 140, 0.6, fuffiG(gt, 0, { look: [1, 0] }));
  else drawCat(ctx, lerp(400, 730, k), 1960, 0.7, fuffiG(gt, 0, { look: [1, 0], walk: k < 1 ? gt * 3 : undefined }));
});
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.5, 1.0, 0.12), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#5a4a6a'; ctx.fillRect(-600, -600, 2300, 3200); glow(ctx, 540, 900, 700, 'rgba(255,200,140,0.35)', 1);
  oldLamp(ctx, 540, 2500, 3.0, gt, { e: 0 });
  drawCat(ctx, 860, 1900, 0.9, fuffiG(gt, 0, { look: [-0.7, -0.3] }));
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { lamps: false });
  oldLamp(ctx, 840, 1960, 1.05, gt, { e: smooth(seg(gt, T(13) + 0.2, T(13) + 1.0)) });
  drawLeo(ctx, 330, 2060, 1.35, leo(gt, { expr: 'shock', look: [0.7, -0.3], turn: 0.25, hands: [[-150, -172], [200, -250]] }));
});
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.1), 540, 960, 0, 0, gt);
  sq(ctx, gt, { n: 0.65 }); vignette(ctx, 'rgba(20,20,60,0.45)', 1);
  const k = smooth(seg(gt, R1 - 0.3, R1 + 0.5));
  drawLeo(ctx, 540, 2060, 1.4, nar(gt, { expr: k > 0.5 ? 'happy' : 'shock', look: [0.3, -0.7], hands: [[-150, -172], [230, -640]] }));
  goldLantern(ctx, 540 + 230 * 1.4, 2060 - 640 * 1.4 - 40, 1.0, gt, { k });
  if (k > 0) for (let i = 0; i < 6; i++) { const a = gt * 2 + i; sparkle(ctx, 860 + Math.cos(a) * 220, 1100 + Math.sin(a) * 180, 18, '#fff3b0', k); }
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.08), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { lamps: false, n: 0.65 });
  const lit = smooth(seg(gt, T(15) + 0.4, T(15) + 1.4));
  oldLamp(ctx, 760, 1960, 1.05, gt, { lit, e: 1 });
  C(ctx, 420, 1960, 0.9, gt, { lantern: [150, -560], lk: 0.4 + 0.3 * lit }, 0.6);
});
shot(c(16), M(16, 0.55), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { n: 0.65 });
  C(ctx, 640, 2000, 0.95, gt, { flip: true, lantern: [150, -560] }, 0.6);
  drawCat(ctx, 300, 1960, 0.85, fuffiG(gt, 0, { look: [0.7, -0.6] }));
});
shot(M(16, 0.55), c(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#2a2050'; ctx.fillRect(-600, -600, 2300, 3200); glow(ctx, 540, 900, 600, 'rgba(255,214,90,0.5)', 1);
  bell(ctx, 540, 900, 2.6, gt, 0.6 * Math.max(0, Math.sin((gt - M(16, 0.55)) * 5)), { glow: 0.9 });
});
shot(c(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.12), 540, 900, 0, 0, gt);
  sq(ctx, gt, { n: 0.7 }); vignette(ctx, 'rgba(20,30,70,0.5)', 1);
  C(ctx, 540, 2300, 1.6, gt, { lk: 0.3, lantern: [170, -640], bellIn: 0 }, 0.55);
});

// ======================= TRAMONTO
shot(c(18), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5, 1.0, 0.08), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { n: 0.75 });
  const k = seg(gt, c(18), T1(18));
  C(ctx, 700, 1840, 0.7, gt, { lantern: [150, -480] }, 0.5 * (1 - smooth(seg(gt, T(18) + 0.5, T(18) + 2.0))));
  prints(ctx, 700, 1840, 1100, 1700, 7, 'blue', smooth(seg(gt, T(18) + 0.8, T1(18) + 0.5)));
  drawLeo(ctx, 260, 2120, 1.0, nar(gt, { expr: 'worry', look: [0.7, -0.2], turn: 0.3 }));
  shoulderCat(ctx, 260, 2120, 1.0, gt, { look: [0.6, 0] });
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio...',
  center: (ctx, gt, k) => { if (k > 0) goldLantern(ctx, 540, 360, 0.7 * k, gt, { k: 0.8 }); },
  A: {
    label: "NELL'ARCHIVIO\nDELLA BIBLIOTECA", panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffd84a'); g.addColorStop(1, '#c08a40'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) tone(ctx, rrect(x + 30 + i * (w - 60) / 4, y + 60 + r * 120, (w - 60) / 4 - 10, 90, 6), '#c8a070', '#a07a50', 0, 0, 4);
    },
  },
  B: {
    label: 'CHIEDO A\nNONNA ROSA', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fe6ff'); g.addColorStop(1, '#6a7ad8'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      K.nonnaPh(ctx, x + w / 2, y + h - 10, 0.5);
    },
  },
});
