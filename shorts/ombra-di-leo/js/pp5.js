// PIP E IL PAESE DEI DIMENTICATI — Episodio 5/5 "Cento aquiloni" (GIORNO 5/5 · GOCCE 4→5) · FINALE
// Indizio ripagato: il buco a forma di Pip nella Mamma Nuvola (ep.1) — Pip ci entra perfetto. Mai commentato.
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, line, curve, rng } from './draw.js';
import { drawLeo, drawNonna } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { townView } from './giorno_bg.js';
import { makeGdHUD, sunsetClock, custodeL } from './gd_bg.js';
import { drawPip, confettiLights } from './gd_bg2.js';
import { dropIcon, silverDrop, skyBg, mammaCloud, windSpirit, kite, kiteHill, rain, rainbow, garden, dropPath, DROP, DROPS } from './pp_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('pp5');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const G5 = T(12) + 0.3;

const E = createVideo({
  DUR, timeline: 'data/timeline_pp5.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['PIP E IL PAESE', 80, '#fff'], ['DEI DIMENTICATI', 80, '#9fe0ff'], ['EPISODIO 5', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, T(12), 17 * 60 + 30, 18 * 60),
  scenes: [
    { t: 0, label: 'GLI AQUILONI', labelCol: '#ffd27a' },
    { t: c(4), label: 'IL CIELO', labelCol: '#bfe8ff' },
    { t: c(8), label: 'LA MAMMA', labelCol: '#ffc0e0' },
    { t: c(14), label: "L'ARCOBALENO", labelCol: '#b8f0c8' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen, talk } = E;
const HUD = makeGdHUD(E, { day: 5, base: 4, lit: [G5], label: 'GOCCE', icon: dropIcon, col: '#bfe8ff' });
const K = makeKit(E);
const { leo, nar, mia, rosa, tom, pip } = K;
const mamma = (gt, o = {}) => ({ mouth: talk('mamma', gt), blink: E.blinkAt(gt, 11), ...o });
const KC = [['#ff6a6a', '#d84848'], ['#ffd84a', '#e0a820'], ['#6ac8ff', '#3a9ad8'], ['#9a7aff', '#6a50d0'], ['#7ae07a', '#4ab04a']];
/** Pip nel suo posticino dentro la Mamma Nuvola */
const inHole = (ctx, x, y, s, gt, o = {}) => drawPip(ctx, x + 230 * s, y + Math.sin(gt * 1.2) * 8 - 96 * s - Math.sin(gt * 2.2) * 10 * 0.42 * s, 0.42 * s, gt, pip(gt, o));
/** aquiloni che salgono: n = quanti, k = salita */
function kitesUp(ctx, gt, n, k, seed = 50) {
  for (let i = 0; i < n; i++) { const R = rng(seed + i), x = 60 + R() * 960, y0 = 1500 + R() * 200, y1 = 120 + R() * 900, d = R() * 0.4, kk = easeOut(clamp((k - d) / (1 - d))); if (kk <= 0) continue; kite(ctx, x + Math.sin(gt + i) * 20, lerp(y0, y1, kk), 0.18 + R() * 0.2, -0.3 + R() * 0.6, KC[i % 5], gt); }
}
function crowd(ctx, gt, o = {}) {
  const lk = o.look || [0, -0.6], up = o.up ? [[-150, -172], [200, -600]] : [[-150, -172], [150, -172]];
  drawLeo(ctx, 150, 2080, 0.8, tom(gt, { expr: 'happy', look: lk, turn: 0.2, hands: up }));
  drawNonna(ctx, 400, 2060, 0.82, rosa(gt, { expr: 'happy', look: lk, hands: o.up ? [[-150, -210], [180, -560]] : [[-150, -210], [150, -210]] }));
  drawLeo(ctx, 660, 2080, 0.84, nar(gt, { expr: 'happy', look: lk, hands: up }));
  drawLeo(ctx, 920, 2080, 0.82, mia(gt, { expr: 'happy', look: lk, turn: -0.2, hands: o.up ? [[-200, -600], [150, -172]] : [[-150, -172], [150, -172]] }));
}

// ======================= GLI AQUILONI
shot(0, c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.5 }); glow(ctx, 540, 1100, 520, 'rgba(255,230,150,0.7)', 0.8);
  drawPip(ctx, 540, 1150, 1.7, gt, pip(gt, { look: [0, -0.3] }));
});
shot(c(1), c(2), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.6, 1.0, 0.06), 540, 1050, 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.8 });
  const R = rng(77); for (let i = 0; i < 18; i++) { const x = R() * 1080, y = 1500 + R() * 120; kite(ctx, x, y, 0.13, -0.6 + R() * 1.2, KC[i % 5], 0); }   // aquiloni pronti sull'erba
  crowd(ctx, gt, { look: [0, -0.4] });
  drawPip(ctx, 540, 1000, 0.5, gt, pip(gt, { look: [0, 0.6] }));
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.08), 540, 1000, 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.8 });
  drawLeo(ctx, 400, 2040, 1.35, tom(gt, { expr: 'happy', look: [0.4, -0.4], turn: 0.25, hands: [[-150, -172], [260, -600]] }));
  kite(ctx, 790, 900, 0.6, 0.2, KC[0], gt);
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  const k = seg(gt, T(3) + 0.2, T1(3) + 0.6);
  cam(ctx, push(lt, 4.6, 1.05, 0.0), 540, lerp(1100, 900, k), 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.85 });
  kitesUp(ctx, gt, 34, k);
  drawPip(ctx, 540, lerp(1400, 650, easeInOut(seg(gt, M(3, 0.75), T1(3) + 0.5))), 0.55, gt, pip(gt, { look: [0, -0.8] }));
});

// ======================= IL CIELO
shot(c(4), c(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 960, 0, 6 * seg(gt, T(4), T1(4)), gt);
  skyBg(ctx, gt, { sunset: 0.85 });
  kitesUp(ctx, gt, 14, 1, 90);
  const R = rng(3); for (let i = 0; i < 12; i++) { const y = R() * 1700 + 100, x = ((R() * 1300 - gt * 1100) % 1400 + 1400) % 1400 - 150; line(ctx, [[x, y], [x + 200, y + 10]], 6, 'rgba(255,255,255,0.65)'); }
  drawPip(ctx, 540 + Math.sin(gt * 9) * 14, 1000, 1.1, gt, pip(gt, { look: [0.6, 0.2] }));
});
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.1), 540, 960, 0, 8, gt);
  skyBg(ctx, gt, { sunset: 0.85, clouds: false }); vignette(ctx, 'rgba(60,20,40,0.35)', 1);
  const R = rng(5); for (let i = 0; i < 10; i++) { const y = R() * 1700 + 100, x = ((R() * 1300 - gt * 1300) % 1400 + 1400) % 1400 - 150; line(ctx, [[x, y], [x + 220, y + 10]], 7, 'rgba(255,255,255,0.7)'); }
  drawPip(ctx, 540 + Math.sin(gt * 11) * 18, 1080, 1.9, gt, pip(gt, { look: [0.8, 0.2], tear: 0.5 }));
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.08), 540, 1000, 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.85 });
  kitesUp(ctx, gt, 16, 1, 120);
  drawLeo(ctx, 540, 2060, 1.4, leo(gt, { expr: 'happy', look: [0, -0.9], hands: [[-200, -560], [200, -560]] }));
});
shot(c(7), c(8), 'whoosh', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, T(7) + 0.6, T1(7)));
  cam(ctx, push(lt, 6.4, 1.0, 0.06), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: lerp(0.85, 0.5, k) });
  kitesUp(ctx, gt, 10, 1, 140);
  windSpirit(ctx, 540, lerp(1350, 900, k), 1.0, gt, { k: 0.9, look: [0, -0.4], blink: E.blinkAt(gt, 31) });
  drawPip(ctx, 540, lerp(1250, 800, k), 0.7, gt, pip(gt, { look: [0, -0.6] }));
});

// ======================= LA MAMMA
shot(c(8), c(9), 'cut', (ctx, gt, lt) => {
  const k = easeOut(seg(gt, c(8), c(9)));
  cam(ctx, 1.0, 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.5 }); glow(ctx, 540, 700, 700, 'rgba(255,230,250,0.7)', k);
  mammaCloud(ctx, 540, lerp(260, 700, k), lerp(0.5, 1.0, k), gt, { hole: true, look: [0, 0.8], blink: E.blinkAt(gt, 11) });
  drawPip(ctx, 540, 1480, 0.7, gt, pip(gt, { look: [0, -1] }));
});
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.1), 540, 900, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.5 });
  mammaCloud(ctx, 540, 860, 1.25, gt, mamma(gt, { hole: true, look: [0, 0.7], tear: 0.6 }));
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.1), 540, 1000, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.5 });
  mammaCloud(ctx, 540, 500, 0.9, gt, { hole: true, look: [0, 0.9], blink: E.blinkAt(gt, 11) });
  drawPip(ctx, 540, 1250, 1.5, gt, pip(gt, { look: [0, -0.8], tear: 0.7 }));
});
shot(c(11), c(12), 'cut', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, T(11) - 0.2, T(11) + 1.6));
  cam(ctx, push(lt, 4, 1.0, 0.08), 540, 900, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.5 }); glow(ctx, 540, 860, 700, 'rgba(255,220,240,0.6)', 1);
  const s = 1.15, mx = 460, my = 900;
  mammaCloud(ctx, mx, my, s, gt, mamma(gt, { hole: k < 0.98, look: [0.5, -0.2], blink: 0.6 }));
  if (k < 0.98) drawPip(ctx, lerp(900, mx + 230 * s, k), lerp(1500, my - 96 * s, k), lerp(0.7, 0.42 * s, k), gt, pip(gt, { look: [-0.5, -0.4], hug: 1 }));
  else inHole(ctx, mx, my, s, gt, { look: [-0.3, 0.2], blink: 1, hug: 1 });
});
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.1), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.4 }); vignette(ctx, 'rgba(40,30,80,0.35)', 1);
  silverDrop(ctx, 540, 860, 1.6, gt, smooth(seg(gt, G5 - 0.4, G5 + 0.3)));
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.6, 1.0, 0.06), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.3 });
  const s = 1.0, mx = 500, my = 760;
  mammaCloud(ctx, mx, my, s, gt, { look: [0.4, 0.4], blink: 1, mouth: 0.3 });
  inHole(ctx, mx, my, s, gt, { look: [0, 0.4], blink: 1, tear: 0.8 });
  rain(ctx, 540, 1000, 700, 800, gt, 0.9);
});

// ======================= L'ARCOBALENO
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.25 });
  rainbow(ctx, 540, 1250, 620, smooth(seg(gt, T(14) + 0.5, T1(14) + 0.3)), 40);
  mammaCloud(ctx, 260, 420, 0.32, gt, { look: [0.4, 0.6] }); inHole(ctx, 260, 420, 0.32, gt, { look: [0.4, 0.6] });
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 1000, 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.3 });
  rainbow(ctx, 800, 1100, 520, 1, 34);
  drawLeo(ctx, 340, 2040, 1.3, mia(gt, { expr: 'happy', look: [0.6, -0.6], turn: 0.25, hands: [[-150, -172], [270, -620]] }));
});
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.0, 0.08), 540, 1000, 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.3 });
  rainbow(ctx, 540, 1100, 560, 1, 34);
  mammaCloud(ctx, 760, 520, 0.36, gt, { look: [-0.4, 0.6] }); inHole(ctx, 760, 520, 0.36, gt, { look: [-0.4, 0.6] });
  drawNonna(ctx, 380, 2040, 1.3, rosa(gt, { expr: 'happy', look: [0.6, -0.7], turn: 0.25, hands: [[-150, -210], [200, -560]] }));
});
shot(c(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.04), 540, 1000, 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.6 });
  rainbow(ctx, 540, 1100, 560, 1, 34);
  kitesUp(ctx, gt, 10, 1, 160);
  mammaCloud(ctx, 540, 500, 0.4, gt, { look: [0, 0.6] }); inHole(ctx, 540, 500, 0.4, gt, { look: [0, 0.6] });
  crowd(ctx, gt, { up: true, look: [0, -0.8] });
});
shot(c(18), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.1), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: true, sunset: 0.5 });
  rain(ctx, 540, 300, 1000, 1400, gt, 0.6);
  drawLeo(ctx, 540, 2080, 1.4, nar(gt, { expr: 'happy', look: [0.3, -0.9], hands: [[-150, -172], [220, -620]] }));
  drawPip(ctx, 850, 640, 0.42, gt, pip(gt, { look: [-0.6, 0.6] }));
  const f = easeBack(seg(gt, T1(18) + 0.2, T1(18) + 0.8));
  if (f > 0) screen(ctx, () => { ctx.save(); ctx.translate(540, 760); ctx.scale(f, f); txt(ctx, 'FINE', 0, 0, { size: 170, fill: '#bfe8ff' }); ctx.restore(); });
});

// ======================= SCELTA: LA PROSSIMA STORIA
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Scegli la prossima storia.',
  center: (ctx, gt, k) => { if (k > 0) { ctx.save(); ctx.translate(540, 430); ctx.scale(3 * k, 3 * k); dropIcon(ctx, 0, 0, 1, 1, gt); ctx.restore(); } },
  A: {
    label: 'CHI È DAVVERO\nIL CUSTODE?', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fe6ff'); g.addColorStop(1, '#6a7ad8'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      custodeL(ctx, x + w / 2, y + h - 20, 0.42, gt, { front: 1, lantern: [150, -560] });
      ctx.font = '120px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.lineWidth = 12; ctx.strokeStyle = '#2a2050'; ctx.strokeText('?', x + w / 2 + 170, y + h - 420); ctx.fillText('?', x + w / 2 + 170, y + h - 420);
    },
  },
  B: {
    label: 'PIP E MAMMA\nNUVOLA IN VIAGGIO', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5);
      skyBg(ctx, gt, {}); rainbow(ctx, 540, 1500, 620, 1, 40); mammaCloud(ctx, 540, 1100, 0.9, gt, { look: [0, 0.5] }); inHole(ctx, 540, 1100, 0.9, gt, {}); ctx.restore();
    },
  },
});
