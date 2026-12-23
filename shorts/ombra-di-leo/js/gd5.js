// IL GATTO CHE TUTTI HANNO DIMENTICATO — Episodio 5/5 "L'ultimo tramonto" (GIORNO 5/5 · LANTERNE 4/5 → 5/5)
// Apertura A (la piazza piena di gente). Indizio finale (mai commentato): dalla lanterna azzurra del Custode spunta un campanellino uguale a quello di Fuffi.
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, blob, line } from './draw.js';
import { drawLeo, drawNonna, drawCat } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { piazza, townsfolk } from './giorno_bg.js';
import { fuffiG, ROSA, bell, custodeL, blueLantern, makeGdHUD } from './gd_bg.js';
import { goldLantern, upsideCity, drawPip, lanternTower, desat, skyCat, confettiLights } from './gd_bg2.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('gd5');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const LIT5 = T(9) + 0.35;
// sveglia: 17:45 → 17:55 (quando il sole tocca i tetti) → 18:00 (quinta lanterna)
const clock = (t) => {
  const m = t < T(6) ? lerp(17 * 60 + 45, 17 * 60 + 55, clamp(t / T(6))) : lerp(17 * 60 + 55, 18 * 60, clamp((t - T(6)) / (LIT5 - T(6))));
  const mm = Math.round(m), s = `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
  return { time: s, red: t < LIT5 + 0.5, pulse: t < LIT5 + 0.5 };
};

const E = createVideo({
  DUR, timeline: 'data/timeline_gd5.json', titleUntil: 1.9, titleY: 640, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO CHE TUTTI', 74, '#fff'], ['HANNO DIMENTICATO', 80, YEL], ['EPISODIO 5 · FINALE', 50, '#9fe0ff']],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock,
  scenes: [
    { t: 0, label: 'IERI', labelCol: '#ffe08a' },
    { t: c(1), label: 'LA PIAZZA', labelCol: '#ffb38a' },
    { t: c(6), label: 'TRAMONTO', labelCol: '#ffb38a' },
    { t: c(9), label: 'LA LUCE', labelCol: '#ffe08a' },
    { t: c(12), label: 'AURORA RICORDA', labelCol: '#ffe08a' },
    { t: c(15), label: 'IL CUSTODE', labelCol: '#9fe0ff' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen } = E;
const HUD = makeGdHUD(E, { day: 5, base: 4, lit: [LIT5], pulses: [] });
const K = makeKit(E);
const { leo, nar, mia, tom, rosa, pip, leoHand, recap } = K;
const sq = (ctx, gt, o = {}) => piazza(ctx, gt, { n: o.n ?? 0.28, noFountain: o.noFountain ?? false, ...o });
/** la folla della piazza (davanti, in basso). shift = spostamento laterale */
function crowd(ctx, gt, y = 1900, s = 0.9, look = 0) {
  const P = [['lady', -40], ['man', 150], ['kid', 330], ['man', 760], ['lady', 950], ['kid', 1110]];
  P.forEach(([k, x], i) => townsfolk(ctx, x, y + (i % 2) * 30, s, k, gt, { flip: x > 540, slow: 0.6 }));
}

// ======================= IERI + LA PIAZZA
shot(0, M(0), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.08), 540, 960, 0, 0, gt);
  K.leoRoom(gt, { night: 1, full: true, lamp: 0.2 })(ctx);
  drawLeo(ctx, 540, 2000, 1.4, nar(gt, { expr: 'determined', look: [0.4, 0], hands: [[-260, -520], [260, -520]] }));
  desat(ctx, 0.85); recap(ctx, gt);
});
shot(M(0), c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.08), 540, 900, 0, 0, gt);
  lanternTower(ctx, gt); vignette(ctx, 'rgba(10,10,40,0.55)', 1);
  drawLeo(ctx, 540, 2260, 1.55, nar(gt, { expr: 'worry', look: [0, 0.6], slump: 1, tears: 0.7 }));
  recap(ctx, gt);
});
shot(c(1), M(1), 'whoosh', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, c(1), M(1)));
  cam(ctx, lerp(1.0, 1.06, k), 540, lerp(900, 1000, k), 0, 0, gt);
  sq(ctx, gt);
  crowd(ctx, gt, 1780, 0.62);
  drawLeo(ctx, 540, 1700, 0.62, nar(gt, { expr: 'worry', look: [0, 0.2] }));
  crowd(ctx, gt, 2000, 0.85);
});
shot(M(1), c(2), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { px: 0.4 });
  crowd(ctx, gt, 1960, 1.0);
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.06), 540, 960, 0, 0, gt);
  sq(ctx, gt, { px: 0.2 });
  drawNonna(ctx, 540, 2020, 1.5, rosa(gt, { expr: 'neutral', look: [0.2, -0.1], hands: [[-150, -210], [190, -420]] }));
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 900, 0, 0, gt);
  sq(ctx, gt); vignette(ctx, 'rgba(30,10,40,0.5)', 1);
  const tryM = Math.max(0, Math.sin((gt - T(3)) * 5)) * 0.35 * seg(gt, T(3) + 0.8, T(3) + 1.2);
  drawLeo(ctx, 540, 2040, 1.6, nar(gt, { expr: 'worry', look: [0, 0.1], mouth: tryM, hands: [[-150, -172], [150, -390]], armsFront: true }));
});
shot(c(4), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.05), 540, 1000, 0, 0, gt);
  sq(ctx, gt);
  drawLeo(ctx, 300, 1980, 1.08, nar(gt, { expr: 'worry', look: [0.5, -0.1], turn: 0.3, hands: [[-150, -172], [150, -390]], armsFront: true }));
  drawLeo(ctx, 760, 1980, 1.05, mia(gt, { expr: 'happy', look: [-0.6, 0], turn: -0.3, hands: [[-320, -420], [150, -172]] }));
  drawPip(ctx, 560, 1060, 0.7, gt, pip(gt, { look: [-0.3, 0.3] }));
});

// ======================= TRAMONTO
shot(c(6), M(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.3, 0.06), 540, 1150, 0, 0, gt);
  sq(ctx, gt, { n: 0.4, lamps: false });
  glow(ctx, 900, 1250, 500, 'rgba(255,150,80,0.9)', 1);
  ctx.save(); ctx.beginPath(); ctx.rect(-600, -600, 2300, 1850); ctx.clip(); flat(ctx, circle(900, 1290, 120), '#ffb347', 0); ctx.restore();
});
shot(M(6), c(7), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#2a1430'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.08) * (1 + 0.05 * Math.max(0, Math.sin(gt * 7))), 540, 960, 0, 0, gt);
  glow(ctx, 540, 960, 800, 'rgba(255,90,90,0.4)', 1);
  for (const q of [-1, 1]) flat(ctx, circle(540 + q * 250, 620, 90), '#e8423a', 7);
  tone(ctx, circle(540, 1000, 420), '#e8423a', '#b82e28', 0, 20, 9);
  flat(ctx, circle(540, 1000, 340), '#fff6ea', 7);
  txt(ctx, '17:55', 540, 1070, { size: 200, fill: '#e8423a', lw: 0 });
});
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 900, 0, 0, gt);
  sq(ctx, gt, { n: 0.4 }); vignette(ctx, 'rgba(30,10,40,0.5)', 1);
  drawLeo(ctx, 540, 2040, 1.6, leo(gt, { expr: 'worry', look: [0, -0.1], tears: 0.6, hands: [[-150, -172], [150, -390]], armsFront: true }));
});
shot(c(8), c(9), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.12), 540, 900, 0, 0, gt);
  sq(ctx, gt, { n: 0.45 }); vignette(ctx, 'rgba(30,10,40,0.6)', 1);
  drawLeo(ctx, 540, 2140, 1.75, leo(gt, { expr: 'worry', look: [0, -0.3], tears: 0.9, hands: [[-60, -560], [60, -560]], armsFront: true }));
  bell(ctx, 540, 2140 - 560 * 1.75 - 40, 0.8, gt, 0.2, { glow: 0.5 });
});

// ======================= LA LUCE (quinta lanterna · le lanterne disegnano Fuffi)
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#2a1840'; ctx.fillRect(0, 0, 1080, 1920);
  const k = smooth(seg(gt, T(9) + 0.2, T(9) + 1.0));
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 960, 0, pulse(gt, T(9) + 0.2, 0.4) * 0.3, gt);
  glow(ctx, 540, 700, 900 * k, 'rgba(255,214,90,0.8)', k);
  goldLantern(ctx, 540, 450, 2.2, gt, { k, content: 'memory', ck: k });
  txt(ctx, '5/5', 540, 1420, { size: 160, fill: YEL, sc: easeBack(seg(gt, LIT5, LIT5 + 0.4)), lw: 18 });
});
shot(c(10), c(11), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.04), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { n: 0.5 });
  skyCat(ctx, 540, 820, 0.85, gt, smooth(seg(gt, M(10), T1(10) + 0.3)), seg(gt, T(10), M(10) + 0.3));
  crowd(ctx, gt, 1980, 0.95);
});
shot(c(11), M(11, 0.75), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.15, 0.08), 540, 760, 0, 0, gt);
  sq(ctx, gt, { n: 0.55 });
  skyCat(ctx, 540, 820, 0.85, gt, 1, 1);
  const w = Math.floor(clamp((gt - T(11)) / (T1(11) - T(11) + 0.01)) * 5);
  glow(ctx, 540, 820, 600, 'rgba(255,240,180,0.9)', 0.25 + 0.15 * w);
});
shot(M(11, 0.75), c(12), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { n: 0.4 });
  const k = easeOut(seg(gt, M(11, 0.75), c(12)));
  glow(ctx, 540, lerp(500, 1500, k), 600, 'rgba(255,230,150,0.9)', 1 - k * 0.5);
  drawCat(ctx, 540, lerp(900, 1820, k), 1.2, fuffiG(gt, 0, { look: [0, 0.3] }));
  confettiLights(ctx, gt, 1);
});

// ======================= AURORA RICORDA
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  sq(ctx, gt, { n: 0.35 });
  drawNonna(ctx, 540, 2020, 1.5, rosa(gt, { expr: 'happy', look: [0.2, 0.1], hands: [[-260, -460], [260, -460]] }));
  confettiLights(ctx, gt, 0.6, 5);
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  sq(ctx, gt, { n: 0.35 });
  drawLeo(ctx, 540, 2020, 1.5, tom(gt, { expr: 'shock', look: [0.3, 0.2], hands: [[-200, -420], [280, -560]] }));
});
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 900, 0, 0, gt);
  sq(ctx, gt, { n: 0.35 }); confettiLights(ctx, gt, 0.7, 9);
  drawLeo(ctx, 540, 2060, 1.6, nar(gt, { expr: 'happy', look: [0, 0.3], tears: 0.9, hands: [[-170, -330], [170, -330]], armsFront: true }));
  drawCat(ctx, 560, 2060 - 160 * 1.6, 0.8, fuffiG(gt, smooth(seg(gt, T(14), T(14) + 0.3)) * 0.9, { look: [0, -0.4] }));
});

// ======================= IL CUSTODE (si toglie il cappello)
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 900, 0, 0, gt);
  sq(ctx, gt, { n: 0.45 });
  custodeL(ctx, 540, 2350, 1.3, gt, { front: 1, lantern: [200, -600], hatOff: easeInOut(seg(gt, T(15) + 0.2, M(15))) });
});
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.4, 0.06), 540, 1230, 0, 0, gt);
  sq(ctx, gt, { n: 0.45 });
  custodeL(ctx, 540, 2350, 1.3, gt, { front: 1, lantern: [200, -600], hatOff: 1, mouth: K.custode(gt) });
});
shot(c(17), M(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  sq(ctx, gt, { n: 0.5 });
  drawLeo(ctx, 440, 2040, 1.5, nar(gt, { expr: 'happy', look: [0.6, -0.1], turn: 0.25, hands: [[-150, -172], [250, -520]] }));
  goldLantern(ctx, 820, 1060, 0.85, gt, { k: 1 });
});
shot(M(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.05), 540, 1000, 0, 0, gt);
  sq(ctx, gt, { n: 0.5 }); confettiLights(ctx, gt, 0.4, 2);
  const k = easeOut(seg(gt, M(17) - 0.3, M(17) + 0.5));
  drawLeo(ctx, 540, 2020, 1.3, nar(gt, { expr: 'happy', look: [0.5, -0.2], turn: 0.2, hands: [[-150, -172], [-60, -420]] }));
  drawCat(ctx, lerp(980, 760, k), lerp(2020, 2020 - 385 * 1.3, k) - Math.sin(k * Math.PI) * 200, 0.62, fuffiG(gt, 0, { look: [-0.5, 0.2], flip: true }));
});
shot(c(18), M(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.0, 540, 960, 0, 0, gt);
  sq(ctx, gt, { n: 0.6 });
  const k = seg(gt, c(18), M(18));
  ctx.save(); ctx.globalAlpha = 1 - k * 0.4; custodeL(ctx, lerp(600, 760, k), 1650 - k * 80, lerp(0.6, 0.45, k), gt, { front: 0, walk: gt * 1.1, lantern: [150, -560], hatOff: 1 }); ctx.restore();
});
shot(M(18), END, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#2a1840'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 960, 0, 0, gt);
  blueLantern(ctx, 540, 480, 2.4, gt, { bellIn: easeOut(seg(gt, M(18) + 0.3, M(18) + 1.2)) });
  const f = easeBack(seg(gt, T1(18) + 0.5, T1(18) + 0.9));
  if (f > 0) { txt(ctx, 'FINE DELLA', 540, 1350, { size: 110, fill: '#ffffff', sc: f, lw: 16 }); txt(ctx, 'STAGIONE 1', 540, 1480, { size: 130, fill: YEL, sc: f, lw: 18 }); }
});

// ======================= SCELTA A / B (la prossima serie)
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Scegli la prossima storia.',
  center: (ctx, gt, k) => { if (k > 0) bell(ctx, 540, 430, 0.85 * k * (1 + 0.08 * Math.max(0, Math.sin(gt * 5))), gt, 0.4 + 0.3 * Math.sin(gt * 3), { glow: 0.7 }); },
  A: {
    label: 'PIP E IL PAESE\nDEI DIMENTICATI', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffd84a'); g.addColorStop(1, '#f0a020'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      glow(ctx, x + w / 2, y + h - 240, 260, 'rgba(255,255,255,0.7)', 0.8);
      drawPip(ctx, x + w / 2, y + h - 220, 0.9, gt, { look: [0, 0.2], blink: 0 });
    },
  },
  B: {
    label: 'CHI È DAVVERO\nIL CUSTODE?', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fe6ff'); g.addColorStop(1, '#6a7ad8'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      custodeL(ctx, x + w / 2, y + h - 20, 0.42, gt, { front: 1, lantern: [150, -560] });
      ctx.font = '120px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.lineWidth = 12; ctx.strokeStyle = '#2a2050'; ctx.strokeText('?', x + w / 2 + 170, y + h - 420); ctx.fillText('?', x + w / 2 + 170, y + h - 420);
    },
  },
});
