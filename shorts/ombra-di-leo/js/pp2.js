// PIP E IL PAESE DEI DIMENTICATI — Episodio 2/5 "Pioggia in classe" (GIORNO 2/5 · GOCCE 0→1)
// Indizio (mai commentato): tra le foglie del Vento Smemorato vola un aquilone con una nuvoletta disegnata (→ ep.3).
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, line, curve, rng } from './draw.js';
import { drawLeo } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { classroom } from './backgrounds2.js';
import { makeGdHUD, sunsetClock } from './gd_bg.js';
import { memBubble } from './giorno_bg.js';
import { drawPip } from './gd_bg2.js';
import { dropIcon, silverDrop, skyBg, windSpirit, kite, kiteHill, rain, dropPath, DROP, DROPS } from './pp_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, W: Wd, n: NL } = await loadLines('pp2');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const G1 = T(12) + 1.9;   // prima goccia

const E = createVideo({
  DUR, timeline: 'data/timeline_pp2.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['PIP E IL PAESE', 80, '#fff'], ['DEI DIMENTICATI', 80, '#9fe0ff'], ['EPISODIO 2', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, END),
  scenes: [
    { t: 0, label: 'A SCUOLA', labelCol: '#ffe08a' },
    { t: c(7), label: "L'IDEA", labelCol: '#bfe8ff' },
    { t: c(13), label: 'IL VENTO', labelCol: '#b8f0c8' },
    { t: c(18), label: 'TRAMONTO', labelCol: '#ffb38a' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen } = E;
const HUD = makeGdHUD(E, { day: 2, base: 0, lit: [G1], label: 'GOCCE', icon: dropIcon, col: '#bfe8ff' });
const K = makeKit(E);
const { leo, nar, mia, tom, pip } = K;
const room = (ctx, gt, o = {}) => classroom(ctx, gt, o);
/** Pip "mangiato" dal vento: trasparenza e briciole di nuvola che volano via */
const ghostPip = (ctx, x, y, s, gt, a, o = {}) => { ctx.save(); ctx.globalAlpha = a; drawPip(ctx, x, y, s, gt, pip(gt, o)); ctx.restore(); };
function crumbs(ctx, x, y, s, gt, k) {
  if (k <= 0 || k >= 1) return; const R = rng(12);
  for (let i = 0; i < 9; i++) { const a = -0.6 + R() * 1.2, d = k * (300 + R() * 300); ctx.save(); ctx.globalAlpha = 1 - k; flat(ctx, circle(x + Math.cos(a) * d * s, y + Math.sin(a) * d * s - k * 80, (18 + R() * 16) * s), '#dfe8f6', 3, '#93a8cc'); ctx.restore(); }
}

// ======================= A SCUOLA
shot(0, c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, {});
  drawPip(ctx, 540, 1150, 1.7, gt, pip(gt, { look: [0, 0.3], tear: 0.3 }));
  for (let i = 0; i < 2; i++) { const x = 290 + i * 500, k = easeBack(seg(gt, 0.6 + i * 0.4, 1.1 + i * 0.4)); if (k > 0) memBubble(ctx, x, 620, 150, k, gt, (c2) => { c2.fillStyle = '#eaf7ff'; c2.fillRect(-200, -200, 400, 400); drawLeo(c2, 0, 330, 0.62, i ? mia(gt, { expr: 'happy', mouth: 0 }) : nar(gt, { expr: 'happy' })); }, '#bfe8ff'); }
});
shot(c(1), c(2), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.0, 0.06), 540, 1000, 0, 0, gt);
  room(ctx, gt);
  const k = easeInOut(seg(gt, c(1), c(2)));
  drawLeo(ctx, lerp(1100, 380, k), 2000, 1.05, nar(gt, { expr: 'happy', look: [-0.6, 0], turn: -0.3, walk: gt * 1.5 }));
  drawLeo(ctx, lerp(1350, 650, k), 2000, 1.02, mia(gt, { expr: 'happy', look: [-0.6, 0], turn: -0.3, walk: gt * 1.5 + 1, mouth: 0 }));
  drawPip(ctx, lerp(1200, 520, k), 1000, 0.55, gt, pip(gt, { look: [-0.6, 0] }));
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 960, 0, 0, gt);
  room(ctx, gt);
  drawLeo(ctx, 540, 2060, 1.5, tom(gt, { expr: 'neutral', look: [0.2, -0.6], headTilt: -0.08, hands: [[-150, -172], [220, -470]] }));
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.0, 0.08), 540, 1000, 0, 0, gt);
  room(ctx, gt);
  drawLeo(ctx, 380, 2040, 1.35, leo(gt, { expr: 'happy', look: [0.5, -0.4], turn: 0.25, hands: [[-150, -172], [250, -560]] }));
  drawPip(ctx, 790, 920, 0.65, gt, pip(gt, { look: [-0.5, 0.3] }));
});
shot(c(4), c(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.0, 0.06), 540, 1000, 0, 0, gt);
  room(ctx, gt);
  drawLeo(ctx, 540, 2040, 1.3, tom(gt, { expr: 'neutral', look: [-0.3, 0], mouth: 0 }));
  const k = seg(gt, T(4) + 0.6, T1(4));
  ghostPip(ctx, lerp(1000, 80, k), 1220, 0.75, gt, 0.75, { look: [-1, 0], flip: true });
});
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  const sh = Math.sin(clamp(seg(gt, T(5), T(5) + 0.5)) * Math.PI) * 18;
  cam(ctx, push(lt, 2.8, 1.0, 0.1), 540, 960, 0, sh * 0.5, gt);
  room(ctx, gt);
  drawLeo(ctx, 540, 2060, 1.5, tom(gt, { expr: gt < T(5) + 0.7 ? 'shock' : 'neutral', look: [0, 0], hands: [[-120, -360], [120, -360]], armsFront: true }));
  for (let i = 0; i < 6; i++) { const a = gt * 2 + i; sparkle(ctx, 540 + Math.cos(a) * 320, 960 + Math.sin(a) * 200, 12, '#dff4ff', 0.7); }
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.0, 0.08), 540, 1000, 0, 0, gt);
  room(ctx, gt);
  drawLeo(ctx, 400, 2040, 1.35, mia(gt, { expr: 'happy', look: [0.5, -0.4], turn: 0.25, hands: [[-150, -172], [250, -540]] }));
  ghostPip(ctx, 800, 960, 0.65, gt, 0.85, { look: [-0.5, 0.2] });
});

// ======================= L'IDEA (la pioggia gentile)
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.12), 540, 960, 0, 0, gt);
  room(ctx, gt); vignette(ctx, 'rgba(20,30,70,0.4)', 1);
  drawPip(ctx, 540, 1080, 1.9, gt, pip(gt, { look: [0.4, -0.5] }));
  const k = easeBack(seg(gt, T(7) + 1.2, T(7) + 1.7));
  if (k > 0) { ctx.save(); ctx.translate(780, 640); ctx.scale(k, k); glow(ctx, 0, 0, 160, 'rgba(255,240,150,0.9)', 1); flat(ctx, circle(0, 0, 50), '#ffe27a', 5, '#3b2530'); flat(ctx, rrect(-24, 46, 48, 30, 8), '#c9d8ef', 5, '#3b2530'); ctx.restore(); }
});
shot(c(8), c(9), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.8, 1.0, 0.06), 540, 960, 0, 0, gt);
  room(ctx, gt);
  const k = smooth(seg(gt, T(8) + 0.8, T(8) + 2.0));
  drawLeo(ctx, 540, 2060, 1.3, tom(gt, { expr: 'neutral', look: [0, -0.2], mouth: 0 }));
  ctx.save(); ctx.beginPath(); ctx.rect(380, 820, 320, 600); ctx.clip(); rain(ctx, 540, 820, 340, 600, gt, k, true); ctx.restore();
  ghostPip(ctx, 540, 680, 0.75, gt, 0.9, { look: [0, 0.8] });
});
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.1), 540, 960, 0, 0, gt);
  room(ctx, gt);
  drawLeo(ctx, 540, 2080, 1.6, tom(gt, { expr: 'shock', look: [0, -0.8], hands: [[-180, -560], [180, -560]] }));
  ctx.save(); ctx.beginPath(); ctx.rect(300, 300, 480, 1100); ctx.clip(); rain(ctx, 540, 300, 480, 1100, gt, 1, true); ctx.restore();
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.06), 540, 1000, 0, 0, gt);
  room(ctx, gt);
  const lau = Math.abs(Math.sin(gt * 9)) * 0.7;
  drawLeo(ctx, 540, 2040, 1.3, tom(gt, { expr: 'happy', look: [0, -0.4], mouth: lau, headTilt: Math.sin(gt * 6) * 0.06, hands: [[-200, -400], [200, -400]] }));
  ctx.save(); ctx.beginPath(); ctx.rect(380, 720, 320, 600); ctx.clip(); rain(ctx, 540, 720, 340, 600, gt, 0.8, true); ctx.restore();
  drawPip(ctx, 540, 600, 0.7, gt, pip(gt, { look: [0, 0.8], mouth: 0.5 }));
  drawLeo(ctx, 140, 2120, 0.9, nar(gt, { expr: 'happy', look: [0.8, -0.2], turn: 0.3 }));
  drawLeo(ctx, 950, 2120, 0.88, mia(gt, { expr: 'happy', look: [-0.8, -0.2], turn: -0.3, mouth: 0 }));
});
shot(c(11), c(12), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.08), 540, 1000, 0, 0, gt);
  room(ctx, gt);
  drawLeo(ctx, 380, 2040, 1.35, tom(gt, { expr: gt < M(11, 0.35) ? 'neutral' : 'happy', look: [0.5, -0.4], turn: 0.25, hands: gt > M(11, 0.5) ? [[-150, -172], [250, -540]] : [[-150, -172], [150, -172]] }));
  drawPip(ctx, 800, 960, 0.7, gt, pip(gt, { look: [-0.5, 0.2], mouth: 0.3 }));
});
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.2, 1.0, 0.12), 540, 1000, 0, 0, gt);
  room(ctx, gt); vignette(ctx, 'rgba(20,30,70,0.35)', 1);
  drawLeo(ctx, 540, 2160, 1.9, tom(gt, { expr: 'happy', look: [0, -0.3], mouth: 0 }));
  const k = smooth(seg(gt, T(12) + 0.4, T(12) + 1.6));
  if (k > 0) { glow(ctx, 548, 1060, 120 * k, 'rgba(200,235,255,0.95)', k); flat(ctx, dropPath(548, 1050, 16 * k), DROP, 4, DROPS); sparkle(ctx, 570, 1020, 18 * k, '#fff', k); }
  silverDrop(ctx, 540, 520, 1.1, gt, smooth(seg(gt, G1 - 0.4, G1 + 0.2)));
});

// ======================= IL VENTO SMEMORATO
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  const k = smooth(seg(gt, T(13) + 0.3, T(13) + 1.2));
  cam(ctx, push(lt, 2.6, 1.0, 0.06), 540, 960, 0, 4 * k, gt);
  room(ctx, gt);
  glow(ctx, 540, 760, 500 * k, 'rgba(210,255,220,0.6)', k);
  const R = rng(3); for (let i = 0; i < 10; i++) { const y = R() * 1400 + 300, x = ((R() * 1200 + gt * 900 * k) % 1400) - 150; line(ctx, [[x, y], [x + 160, y - 20]], 5, `rgba(255,255,255,${0.6 * k})`); }
});
shot(c(14), c(15), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.08), 540, 960, 0, 0, gt);
  room(ctx, gt); vignette(ctx, 'rgba(20,60,40,0.3)', 1);
  const k = easeOut(seg(gt, c(14), c(14) + 1.4));
  windSpirit(ctx, 540, 900, lerp(0.5, 1.6, k), gt, { k, look: [0, 0.2], blink: E.blinkAt(gt, 31) });
  // l'aquilone tra le foglie (indizio)
  const a = gt * 1.7; kite(ctx, 540 + Math.cos(a) * 330, 900 + Math.sin(a) * 240, 0.26 * k, a, ['#9a7aff', '#6a50d0'], gt, { pip: true });
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.08), 540, 1000, 0, 0, gt);
  room(ctx, gt);
  drawLeo(ctx, 540, 2060, 1.45, mia(gt, { expr: 'shock', look: [0.3, -0.7], hands: [[-150, -172], [220, -600]] }));
  windSpirit(ctx, 900, 600, 0.5, gt, { k: 0.8, look: [-0.6, 0.3] });
});
shot(c(16), M(16, 0.45), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.08), 540, 960, 0, 0, gt);
  room(ctx, gt); vignette(ctx, 'rgba(20,60,40,0.35)', 1);
  windSpirit(ctx, 540, 960, 1.6, gt, { k: 1, look: [0, 0.1], blink: E.blinkAt(gt, 31) });
});
shot(M(16, 0.45), c(17), 'whoosh', (ctx, gt, lt) => {
  const k = seg(gt, M(16, 0.6), T1(16));
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  room(ctx, gt);
  windSpirit(ctx, 160, 800, 0.6, gt, { k: 0.9, look: [1, 0] });
  ghostPip(ctx, 620, 1050, 1.3, gt, 1 - 0.35 * smooth(k), { look: [-0.6, 0], tear: 0.4 });
  crumbs(ctx, 620, 1080, 1.3, gt, k);
});
shot(c(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.0, 0.08), 540, 1000, 0, 0, gt);
  room(ctx, gt);
  drawLeo(ctx, 360, 2040, 1.3, leo(gt, { expr: 'shock', look: [0.6, -0.4], turn: 0.25, hands: [[-200, -500], [200, -500]] }));
  ghostPip(ctx, 790, 1060, 0.85, gt, 0.6 + 0.1 * Math.sin(gt * 8), { look: [-0.4, 0.3], tear: 0.5 });
});

// ======================= TRAMONTO
shot(c(18), c(19), 'whoosh', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, c(18), c(19)));
  cam(ctx, push(lt, 3.2, 1.0, 0.04), 540, 960, 0, 0, gt);
  kiteHill(ctx, gt, { sunset: 0.6, kites: 0 });
  windSpirit(ctx, lerp(200, 760, k), lerp(1100, 700, k), lerp(0.7, 0.35, k), gt, { k: 0.9, look: [1, -0.3] });
});
shot(c(19), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.1), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.8 }); glow(ctx, 540, 1500, 700, 'rgba(255,170,90,0.7)', 1);
  ghostPip(ctx, 540, 1100, 1.6, gt, 0.62, { look: [0.3, -0.5] });
  for (let i = 0; i < 5; i++) { const p = i ? 1 + 0.12 * pulse(gt, T(19) + 0.3 + i * 0.3, 0.5) : 1; ctx.save(); ctx.translate(540 + (i - 2) * 150, 560); ctx.scale(2.6 * p, 2.6 * p); dropIcon(ctx, 0, 0, 1, i === 0 ? 1 : 0, gt); ctx.restore(); }
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio...',
  center: (ctx, gt, k) => { if (k > 0) { ctx.save(); ctx.translate(540, 430); ctx.scale(3 * k, 3 * k); dropIcon(ctx, 0, 0, 1, 1, gt); ctx.restore(); } },
  A: {
    label: 'SÌ, SEGUIAMO\nIL VENTO', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5);
      kiteHill(ctx, gt, { kites: 3 }); windSpirit(ctx, 540, 700, 0.8, gt, { k: 1 }); ctx.restore();
    },
  },
  B: {
    label: 'NO, PRIMA\nPIP DEVE GUARIRE', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5);
      classroom(ctx, gt, {}); ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.6; drawPip(ctx, x + w / 2, y + h - 160, 0.55, gt, { look: [0, 0.2], tear: 0.4 }); ctx.restore();
    },
  },
});
