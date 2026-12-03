// PIP E IL PAESE DEI DIMENTICATI — Episodio 4/5 "La nuvola più piccola" (GIORNO 4/5 · GOCCE 3→4)
// Indizio (mai commentato): nell'ultima inquadratura, dietro la collina spunta il cappellino rosso di Tommaso con un aquilone (→ ep.5).
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, line, curve, rng } from './draw.js';
import { drawLeo, drawNonna } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { memBubble, townView } from './giorno_bg.js';
import { makeGdHUD, sunsetClock } from './gd_bg.js';
import { drawPip } from './gd_bg2.js';
import { dropIcon, silverDrop, skyBg, mammaCloud, windSpirit, kite, kiteHill, garden, rain, leafWords, stormCloud, dropPath, DROP, DROPS } from './pp_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('pp4');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const G4 = T(15) + 0.3;
const BACK = [T(11) + 1.2, T1(11)];   // il vento restituisce il pezzetto

const E = createVideo({
  DUR, timeline: 'data/timeline_pp4.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['PIP E IL PAESE', 80, '#fff'], ['DEI DIMENTICATI', 80, '#9fe0ff'], ['EPISODIO 4', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, END),
  scenes: [
    { t: 0, label: 'LA VERITÀ', labelCol: '#ffd27a' },
    { t: c(2), label: 'IL RICORDO', labelCol: '#c8b8ff' },
    { t: c(8), label: 'LE LACRIME', labelCol: '#bfe8ff' },
    { t: c(12), label: 'IL MIO NOME', labelCol: '#ffe08a' },
    { t: c(16), label: 'TRAMONTO', labelCol: '#ffb38a' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen } = E;
const HUD = makeGdHUD(E, { day: 4, base: 3, lit: [G4], label: 'GOCCE', icon: dropIcon, col: '#bfe8ff' });
const K = makeKit(E);
const { leo, nar, mia, rosa, pip } = K;
const pipA = (gt) => lerp(0.72, 1, smooth(seg(gt, BACK[0], BACK[1])));
const gPip = (ctx, x, y, s, gt, o = {}, a) => { ctx.save(); ctx.globalAlpha = a ?? pipA(gt); drawPip(ctx, x, y, s, gt, pip(gt, o)); ctx.restore(); };
const night = (ctx, gt) => { skyBg(ctx, gt, { n: 1 }); };

// ======================= LA VERITÀ
shot(0, c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: true }); vignette(ctx, 'rgba(20,40,30,0.45)', 1);
  ["PIP SE N'È", 'ANDATO', 'DA SOLO'].forEach((m, i) => leafWords(ctx, 540, 640 + i * 160, m, 110, gt, smooth(seg(gt, 2.2, 2.5))));
  gPip(ctx, 540, 1300, 0.8, gt, { look: [0, -0.8], tear: 0.4 });
});
shot(c(1), c(2), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.05), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: true });
  drawLeo(ctx, 190, 2080, 0.95, nar(gt, { expr: 'neutral', look: [0.7, -0.5], turn: 0.3 }));
  drawNonna(ctx, 900, 2060, 0.95, rosa(gt, { expr: 'neutral', look: [-0.6, -0.5], turn: -0.3, mouth: 0 }));
  drawLeo(ctx, 690, 2100, 0.9, mia(gt, { expr: 'neutral', look: [-0.4, -0.6], turn: -0.2, mouth: 0 }));
  gPip(ctx, 450, 1130, 0.8, gt, { look: [0, 0.3] });
});

// ======================= IL RICORDO (la famiglia delle nuvole)
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.06), 540, 900, 0, 0, gt);
  skyBg(ctx, gt, { clouds: false });
  mammaCloud(ctx, 540, 640, 0.8, gt, { look: [0.4, 0.6], blink: E.blinkAt(gt, 11) });
  stormCloud(ctx, 160, 1150, 0.9, gt); stormCloud(ctx, 920, 1100, 0.85, gt);
  drawPip(ctx, 600, 1300, 0.38, gt, pip(gt, { look: [-0.2, -0.6] }));
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.4, 1.0, 0.06), 540, 900, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0, clouds: false }); vignette(ctx, 'rgba(30,30,70,0.45)', 1);
  stormCloud(ctx, 260, 640, 1.1, gt, { bolt: gt > M(3, 0.45), rain: true });
  stormCloud(ctx, 820, 760, 1.05, gt, { bolt: gt > M(3, 0.55), rain: gt > M(3, 0.65) });
});
shot(c(4), c(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.12), 540, 1000, 0, 0, gt);
  skyBg(ctx, gt, {});
  drawPip(ctx, 540, 1000, 1.4, gt, pip(gt, { look: [0, 0.7] }));
  const R = rng(4); for (let i = 0; i < 4; i++) { const ph = (gt * 0.5 + R()) % 1; flat(ctx, dropPath(470 + R() * 140, 1250 + ph * 400, 7), DROP, 2.5, DROPS); }
});
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.1), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { clouds: false }); vignette(ctx, 'rgba(20,20,60,0.5)', 1);
  drawPip(ctx, 540, 1080, 2.0, gt, pip(gt, { look: [0.3, 0.7], tear: 0.8 }));
});
shot(c(6), M(6, 0.55), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 960, 0, 0, gt);
  night(ctx, gt);
  windSpirit(ctx, 700, 760, 0.85, gt, { k: 0.9, look: [-0.6, 0.4] });
  drawPip(ctx, 300, 1200, 0.75, gt, pip(gt, { look: [0.7, -0.5] }));
});
shot(M(6, 0.55), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 960, 0, 0, gt);
  night(ctx, gt);
  mammaCloud(ctx, 760, 520, 0.45, gt, { look: [-0.5, 0.6], blink: 1, hole: true });
  drawPip(ctx, 360, 1200, 0.9, gt, pip(gt, { look: [0.6, -0.5], tear: 0.5 }));
});
shot(c(7), c(8), 'whoosh', (ctx, gt, lt) => {
  const k = smooth(seg(gt, T(7) + 0.2, T1(7) + 0.2));
  cam(ctx, push(lt, 2.6, 1.0, 0.08), 540, 960, 0, 0, gt);
  night(ctx, gt);
  windSpirit(ctx, 540, 1080, 1.1, gt, { k: 0.9, look: [0, 0], blink: E.blinkAt(gt, 31) });
  ctx.save(); ctx.globalAlpha = 1 - k * 0.85; drawPip(ctx, 540, 1080, 0.7, gt, pip(gt, { look: [0, 0], blink: 1 })); ctx.restore();
});

// ======================= LE LACRIME
shot(c(8), c(9), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.1), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: true });
  drawLeo(ctx, 540, 2060, 1.5, mia(gt, { expr: 'shock', look: [0.3, -0.6], hands: [[-150, -172], [220, -560]] }));
});
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.6, 1.0, 0.06), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: true });
  drawLeo(ctx, 330, 2040, 1.25, leo(gt, { expr: gt > M(9, 0.6) ? 'sad' : 'neutral', look: [0.6, -0.4], turn: 0.25 }));
  const k = easeBack(seg(gt, T(9) + 0.6, T(9) + 1.2));
  if (k > 0) memBubble(ctx, 740, 820, 250, k, gt, (c2) => {
    c2.translate(-540, -900); townView(c2, gt, { cloudy: true }); c2.fillStyle = 'rgba(60,70,110,0.35)'; c2.fillRect(-600, -600, 2300, 3200);
    rain(c2, 540, 880, 520, 560, gt, 1, true);
    mammaCloud(c2, 540, 830, 0.36, gt, { look: [0, 0.8], tear: 1, blink: 0.7 });
  }, '#bfe8ff');
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5, 1.0, 0.14), 540, 1000, 0, 0, gt);
  skyBg(ctx, gt, { clouds: false }); vignette(ctx, 'rgba(20,30,70,0.4)', 1);
  gPip(ctx, 540, 1080, 1.9, gt, { look: [0, 0.4], tear: 0.8 });
  const R = rng(6); for (let i = 0; i < 10; i++) { const ph = (gt * (0.2 + R() * 0.2) + R()) % 1; flat(ctx, dropPath(80 + R() * 920, 300 + ph * 1400, 9), DROP, 2.5, DROPS); }
});
shot(c(11), c(12), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.06), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: true });
  const a = easeInOut(seg(gt, T(11), T(11) + 1.4));
  windSpirit(ctx, lerp(1000, 760, a), lerp(500, 820, a), 0.7, gt, { k: 0.9, look: [-0.8, 0.3] });
  gPip(ctx, 380, 1150, 1.1, gt, { look: [0.6, -0.3] });
  const k = seg(gt, BACK[0], BACK[1]);
  if (k > 0 && k < 1) { const R = rng(12); for (let i = 0; i < 9; i++) { const sx = 760 + (R() - 0.5) * 200, sy = 820 + (R() - 0.5) * 200; flat(ctx, circle(lerp(sx, 380, k), lerp(sy, 1150, k), 20 * (1 - k * 0.5)), '#dfe8f6', 3, '#93a8cc'); } }
  if (k >= 1) for (let i = 0; i < 5; i++) { const an = gt * 2 + i * 1.3; sparkle(ctx, 380 + Math.cos(an) * 200, 1150 + Math.sin(an) * 150, 14, '#fff', 0.8); }
});

// ======================= IL MIO NOME
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.08), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: true });
  drawLeo(ctx, 380, 2040, 1.35, leo(gt, { expr: 'happy', look: [0.5, -0.4], turn: 0.25, hands: [[-150, -172], [250, -480]] }));
  gPip(ctx, 800, 1000, 0.65, gt, { look: [-0.5, 0.2] });
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.9, 1.0, 0.14), 540, 1000, 0, 0, gt);
  skyBg(ctx, gt, { clouds: false }); vignette(ctx, 'rgba(30,30,80,0.45)', 1);
  const g = smooth(seg(gt, M(13, 0.6), T1(13)));
  glow(ctx, 540, 1080, 500, 'rgba(255,230,150,0.8)', 0.3 + 0.5 * g);
  drawPip(ctx, 540, 1080, 2.0, gt, pip(gt, { look: [0, 0], blink: gt > M(13, 0.3) ? 1 : 0 }));
});
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.0, 0.1), 540, 1000, 0, 0, gt);
  skyBg(ctx, gt, { clouds: false });
  glow(ctx, 540, 1080, 560, 'rgba(255,230,150,0.9)', 0.8);
  drawPip(ctx, 540, 1080, 2.0, gt, pip(gt, { look: [0, -0.2] }));
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.1), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: true }); vignette(ctx, 'rgba(60,30,20,0.3)', 1);
  glow(ctx, 540, 1000, 600, 'rgba(255,200,120,0.5)', 1);
  silverDrop(ctx, 540, 700, 1.4, gt, smooth(seg(gt, G4 - 0.4, G4 + 0.3)));
  drawPip(ctx, 540, 1300, 0.9, gt, pip(gt, { look: [0, -0.7], hug: 1 }));
});

// ======================= TRAMONTO
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, c(16), c(17)));
  cam(ctx, 1.0, 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.5 });
  ctx.save(); ctx.translate(0, lerp(0, 700, k)); mammaCloud(ctx, 540, -60, 0.5, gt, { hole: true, look: [0, 0.8], blink: E.blinkAt(gt, 11) }); ctx.restore();
  drawPip(ctx, 540, lerp(1500, 2200, k), 0.7, gt, pip(gt, { look: [0, -1] }));
});
shot(c(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.1), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: true, sunset: 0.6 });
  drawLeo(ctx, 540, 2060, 1.5, mia(gt, { expr: 'shock', look: [0.2, -0.7], hands: [[-200, -470], [200, -470]], armsFront: true }));
});
shot(c(18), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5, 1.0, 0.1), 540, 1100, 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.8 });
  // l'indizio: il cappellino rosso di Tommaso spunta dietro la collina, con un aquilone
  ctx.save(); ctx.translate(930, 1395); flat(ctx, ellipse(0, 0, 54, 34), '#e8463a', 5, '#3b2530'); flat(ctx, ellipse(30, 14, 40, 10), '#c03028', 4, '#3b2530'); ctx.restore();
  kite(ctx, 1000, 1240, 0.22, 0.4, ['#ffd84a', '#e0a820'], gt);
  drawLeo(ctx, 330, 2080, 0.85, nar(gt, { back: true }));
  drawLeo(ctx, 600, 2080, 0.83, mia(gt, { back: true, mouth: 0 }));
  drawPip(ctx, 470, 1380, 0.5, gt, pip(gt, { look: [0.3, -1] }));
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio...',
  center: (ctx, gt, k) => { if (k > 0) { ctx.save(); ctx.translate(540, 430); ctx.scale(3 * k, 3 * k); dropIcon(ctx, 0, 0, 1, 1, gt); ctx.restore(); } },
  A: {
    label: 'CON CENTO\nAQUILONI', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5);
      kiteHill(ctx, gt, { kites: 7, sunset: 0.6 }); ctx.restore();
    },
  },
  B: {
    label: 'IN CIMA ALLA\nTORRE DELLA PIAZZA', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5);
      townView(ctx, gt, {}); ctx.restore();
      drawPip(ctx, x + w / 2, y + h * 0.35, 0.4, gt, { look: [0, -0.6] });
    },
  },
});
