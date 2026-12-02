// PIP E IL PAESE DEI DIMENTICATI — Episodio 3/5 "La collina degli aquiloni" (GIORNO 3/5 · GOCCE 1→3)
// Indizio (mai commentato): tra le cose dimenticate vola una busta con un sigillo a goccia (le lettere della Mamma → ep.4).
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, line, curve, rng, fluffy } from './draw.js';
import { drawLeo, drawNonna } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { memBubble } from './giorno_bg.js';
import { makeGdHUD, sunsetClock } from './gd_bg.js';
import { drawPip } from './gd_bg2.js';
import { dropIcon, silverDrop, skyBg, mammaCloud, windSpirit, kite, kiteHill, garden, rain, leafWords, dropPath, DROP, DROPS } from './pp_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('pp3');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const G2 = T(7) + 0.35, G3 = T(12) + 0.25;

const E = createVideo({
  DUR, timeline: 'data/timeline_pp3.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['PIP E IL PAESE', 80, '#fff'], ['DEI DIMENTICATI', 80, '#9fe0ff'], ['EPISODIO 3', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, END),
  scenes: [
    { t: 0, label: 'LA COLLINA', labelCol: '#b8f0c8' },
    { t: c(8), label: 'IL GIARDINO', labelCol: '#ffb0c0' },
    { t: c(13), label: 'IL SEGRETO', labelCol: '#ffd27a' },
    { t: c(18), label: 'TRAMONTO', labelCol: '#ffb38a' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen } = E;
const HUD = makeGdHUD(E, { day: 3, base: 1, lit: [G2, G3], label: 'GOCCE', icon: dropIcon, col: '#bfe8ff' });
const K = makeKit(E);
const { leo, nar, mia, rosa, pip } = K;
const PIPA = 0.72;   // Pip è ancora un po' trasparente (il pezzetto è nel vento)
const gPip = (ctx, x, y, s, gt, o = {}, a = PIPA) => { ctx.save(); ctx.globalAlpha = a; drawPip(ctx, x, y, s, gt, pip(gt, o)); ctx.restore(); };
const KC = ['#9a7aff', '#6a50d0'];
/** le cose dimenticate che girano nel vento: guanto, palloncino, lettera, busta col sigillo a goccia */
function forgotten(ctx, cx, cy, r, gt, k = 1, o = {}) {
  const items = o.items ?? 6;
  for (let i = 0; i < items; i++) {
    const a = gt * 0.9 + i * (Math.PI * 2 / items), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.7;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(gt * 2 + i) * 0.4); ctx.globalAlpha = k; ctx.scale(o.s || 1, o.s || 1);
    if (i % 6 === 0) { tone(ctx, rrect(-34, -30, 68, 70, 24), '#ff7a7a', '#d85050', 0, 6, 5); tone(ctx, rrect(24, -10, 24, 40, 12), '#ff7a7a', '#d85050', 0, 0, 5); }   // guanto
    else if (i % 6 === 1) { line(ctx, [[0, 40], [Math.sin(gt * 3) * 12, 110]], 3); tone(ctx, ellipse(0, 0, 40, 48), '#ffd84a', '#e0a820', 10, 6, 5); }   // palloncino
    else if (i % 6 === 2) { tone(ctx, rrect(-44, -30, 88, 60, 6), '#fff6e0', '#e8dcc0', 0, 0, 5); for (let j = 0; j < 3; j++) line(ctx, [[-30, -14 + j * 14], [30, -14 + j * 14]], 3, '#a89a80'); }   // lettera
    else if (i % 6 === 3) { line(ctx, [[0, 40], [Math.sin(gt * 3 + 1) * 12, 110]], 3); tone(ctx, ellipse(0, 0, 40, 48), '#7ad0ff', '#4aa0d8', 10, 6, 5); }   // palloncino
    else if (i % 6 === 4) { tone(ctx, rrect(-48, -32, 96, 64, 6), '#f2ecff', '#d4cbef', 0, 0, 5); line(ctx, [[-48, -32], [0, 4], [48, -32]], 4); flat(ctx, dropPath(0, 8, 12), DROP, 4, DROPS); }   // busta col sigillo a goccia
    else { tone(ctx, rrect(-26, -40, 52, 80, 10), '#8fd36a', '#62aa4a', 0, 0, 5); }   // un calzino
    ctx.restore();
  }
}

// ======================= LA COLLINA
shot(0, c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, {});
  gPip(ctx, 540, 1150, 1.7, gt, { look: [0.3, 0.3], tear: 0.3 });
  for (let i = 0; i < 6; i++) { const a = gt * 0.6 + i; ctx.save(); ctx.globalAlpha = 0.6; flat(ctx, circle(840 + Math.cos(a) * 60 + gt * 30, 900 + Math.sin(a) * 60, 22), '#dfe8f6', 3, '#93a8cc'); ctx.restore(); }
});
shot(c(1), c(2), 'cut', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, c(1), c(2)));
  cam(ctx, push(lt, 2.6, 1.0, 0.04), 540, 960, 0, 0, gt);
  kiteHill(ctx, gt, { kites: 2 });
  windSpirit(ctx, 840, 600, 0.45, gt, { k: 0.85, look: [-0.5, 0.3] });
  drawLeo(ctx, lerp(150, 430, k), 2020, 0.95, nar(gt, { expr: 'happy', look: [0.7, -0.3], turn: 0.3, walk: gt * 1.5 }));
  drawLeo(ctx, lerp(-60, 220, k), 2060, 0.93, mia(gt, { expr: 'happy', look: [0.7, -0.3], turn: 0.3, walk: gt * 1.5 + 1, mouth: 0 }));
  gPip(ctx, lerp(300, 600, k), 1050, 0.5, gt, { look: [0.7, -0.2] });
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.08), 540, 900, 0, 0, gt);
  kiteHill(ctx, gt, {});
  windSpirit(ctx, 540, 860, 1.0, gt, { k: 1, look: [0, 0.3], blink: E.blinkAt(gt, 31) });
  forgotten(ctx, 540, 860, 400, gt, 1, { s: 1.2 });
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.5, 1.0, 0.06), 540, 1000, 0, 0, gt);
  kiteHill(ctx, gt, {});
  forgotten(ctx, 600, 560, 300, gt, 1, { s: 0.9 });
  const k = easeOut(seg(gt, M(3, 0.75), T1(3) + 0.4));
  kite(ctx, lerp(1000, 760, k), lerp(300, 820, k), 0.6, -0.3 + k * 0.4, KC, gt, { pip: true });
  drawLeo(ctx, 360, 2060, 1.3, mia(gt, { expr: gt > M(3, 0.75) ? 'shock' : 'happy', look: [0.6, -0.6], turn: 0.25, hands: [[-150, -172], [260, -580]] }));
});
shot(c(4), c(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.12), 540, 960, 0, 0, gt);
  kiteHill(ctx, gt, {}); vignette(ctx, 'rgba(30,30,70,0.35)', 1);
  kite(ctx, 540, 820, 2.2, 0.05, KC, gt, { pip: true });
});
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.08), 540, 1000, 0, 0, gt);
  kiteHill(ctx, gt, {});
  drawLeo(ctx, 390, 2040, 1.35, mia(gt, { expr: 'shock', look: [0.6, -0.3], turn: 0.25, hands: [[-150, -172], [300, -470]] }));
  kite(ctx, 840, 1020, 0.75, 0.25, KC, gt, { pip: true });
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  kiteHill(ctx, gt, {});
  drawLeo(ctx, 330, 2040, 1.25, mia(gt, { expr: 'happy', look: [0.6, -0.4], turn: 0.25, headTilt: 0.06 }));
  const k = easeBack(seg(gt, T(6) + 0.3, T(6) + 0.9));
  if (k > 0) memBubble(ctx, 740, 760, 250, k, gt, (c2) => {
    c2.translate(-740, -800); skyBg(c2, gt, { clouds: false }); flat(c2, rrect(620, 820, 240, 200, 10), '#f6c890', 5, '#3b2530'); flat(c2, ([[600, 830], [740, 700], [880, 830]].reduce((p, q, i) => (i ? p.lineTo(...q) : p.moveTo(...q), p), new Path2D())), '#e06a4a', 5, '#3b2530');
    flat(c2, rrect(710, 900, 60, 120, 6), '#8a5a3a', 4, '#3b2530');
    drawPip(c2, 750, 600, 0.4, gt, { look: [0, 0.6] });
  }, '#bfe8ff');
  if (gt > M(6, 0.8)) gPip(ctx, 820, 1250, 0.6, gt, { look: [-0.6, -0.2], tear: 0.5 }, 0.85);
});
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  kiteHill(ctx, gt, {}); vignette(ctx, 'rgba(20,30,70,0.4)', 1);
  silverDrop(ctx, 540, 820, 1.5, gt, smooth(seg(gt, G2 - 0.4, G2 + 0.3)));
  gPip(ctx, 540, 1400, 0.8, gt, { look: [0, -0.8] }, 0.8);
});

// ======================= IL GIARDINO
shot(c(8), c(9), 'whoosh', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, c(8), c(9)));
  cam(ctx, push(lt, 3.4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { wet: true, can: true });
  windSpirit(ctx, lerp(-100, 700, k), lerp(600, 760, k), 0.55, gt, { k: 0.85, look: [1, 0] });
  gPip(ctx, lerp(-260, 460, k), 900, 0.5, gt, { look: [1, 0] });
});
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 6, 1.0, 0.08), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { wet: true, can: true });
  drawNonna(ctx, 400, 2000, 1.25, rosa(gt, { expr: 'happy', look: [0.6, 0.1], turn: 0.25, headTilt: 0.06, hands: [[-150, -210], [260, -330]] }));
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.08), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { wet: true, can: true });
  drawLeo(ctx, 360, 2040, 1.3, leo(gt, { expr: 'happy', look: [0.6, -0.4], turn: 0.25, hands: [[-150, -172], [260, -560]] }));
  gPip(ctx, 770, 1050, 0.6, gt, { look: [0, 0.6] });
});
shot(c(11), c(12), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.6, 1.0, 0.06), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { wet: true, can: true });
  drawNonna(ctx, 350, 2000, 1.2, rosa(gt, { expr: 'happy', look: [0.5, -0.5], turn: 0.25, hands: [[-150, -210], [150, -330]], armsFront: true }));
  const k = easeBack(seg(gt, T(11) + 0.5, T(11) + 1.1));
  if (k > 0) memBubble(ctx, 740, 720, 240, k, gt, (c2) => {
    c2.translate(-740, -820); garden(c2, 3, { wet: true, can: false, gx: 740, gy: 1060 });
    drawPip(c2, 740, 660, 0.42, gt, { look: [0, 0.8], tear: 0.8 });
    rain(c2, 740, 730, 140, 200, gt, 1, true);
  }, '#bfe8ff');
});
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.1), 540, 960, 0, 0, gt);
  garden(ctx, gt, { wet: true, can: true }); vignette(ctx, 'rgba(20,30,70,0.4)', 1);
  silverDrop(ctx, 540, 820, 1.5, gt, smooth(seg(gt, G3 - 0.4, G3 + 0.3)));
});

// ======================= IL SEGRETO (il vento scrive con le foglie)
const MSG = ["PIP SE N'È", 'ANDATO', 'DA SOLO'];
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.2, 1.0, 0.06), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: true }); vignette(ctx, 'rgba(20,40,30,0.3)', 1);
  const st = smooth(seg(gt, T(13) + 0.6, T(13) + 1.6));
  windSpirit(ctx, 540, 1180, lerp(1.0, 0.55, st), gt, { k: 1, look: [0, -0.6] });
  MSG.forEach((m, i) => leafWords(ctx, 540, 600 + i * 150, m, 105, gt, smooth(seg(gt, M(13, 0.75) + i * 0.4, M(13, 0.75) + i * 0.4 + 0.8))));
});
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.08), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: true }); vignette(ctx, 'rgba(20,40,30,0.45)', 1);
  MSG.forEach((m, i) => leafWords(ctx, 540, 680 + i * 170, m, 120, gt, 1));
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: true });
  const turn = smooth(seg(gt, T(15) + 0.2, T(15) + 0.9));
  drawLeo(ctx, 230, 2060, 0.98, nar(gt, { expr: 'sad', look: [lerp(0, 0.7, turn), -0.3], turn: 0.3 * turn }));
  drawNonna(ctx, 520, 2040, 0.98, rosa(gt, { expr: 'neutral', look: [lerp(0, 0.6, turn), -0.4], turn: 0.2 * turn, mouth: 0 }));
  drawLeo(ctx, 870, 2060, 0.96, mia(gt, { expr: 'sad', look: [lerp(0, -0.4, turn), -0.5], turn: -0.2 * turn, mouth: 0 }));
  gPip(ctx, 720, 980, 0.55, gt, { look: [0, 0.6], tear: 0.4 });
});
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.1), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: true });
  drawLeo(ctx, 540, 2060, 1.55, mia(gt, { expr: 'sad', look: [0.2, -0.6], headTilt: 0.08 }));
});
shot(c(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.14), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: true }); vignette(ctx, 'rgba(20,20,60,0.5)', 1);
  gPip(ctx, 540, 1080, 2.0, gt, { look: [0, 0.7], tear: 0.9, mouth: 0 }, 0.85);
});

// ======================= TRAMONTO
shot(c(18), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.1), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.9 }); glow(ctx, 540, 1500, 700, 'rgba(255,170,90,0.7)', 1);
  mammaCloud(ctx, 280, 560, 0.2, gt, { hole: true, look: [-0.5, 0.6] });
  gPip(ctx, 420, 1250, 1.2, gt, { look: [0.8, -0.8], tear: 0.5 });
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio...',
  center: (ctx, gt, k) => { if (k > 0) { ctx.save(); ctx.translate(540, 430); ctx.scale(3 * k, 3 * k); dropIcon(ctx, 0, 0, 1, 1, gt); ctx.restore(); } },
  A: {
    label: 'SÌ, DIRE\nLA VERITÀ', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5);
      garden(ctx, gt, { can: false }); ctx.restore();
      drawPip(ctx, x + w / 2, y + h - 150, 0.55, gt, { look: [0, 0.2], mouth: 0.4 });
    },
  },
  B: {
    label: 'NO, TENERE\nIL SEGRETO', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5);
      skyBg(ctx, gt, { n: 1 }); ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.7; drawPip(ctx, x + w / 2, y + h - 150, 0.55, gt, { look: [0.4, 0.4], tear: 0.6 }); ctx.restore();
    },
  },
});
