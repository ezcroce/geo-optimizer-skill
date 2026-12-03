// PIP E IL PAESE DEI DIMENTICATI — Episodio 1/5 "La nuvola che nessuno vede" (GIORNO 1/5 · GOCCE 0/5)
// Narratore = Pip. Indizio (mai commentato): nella Mamma Nuvola c'è un buco a forma di Pip.
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, blob, line, curve } from './draw.js';
import { drawLeo, drawNonna, drawCat } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { classroom } from './backgrounds2.js';
import { memBubble } from './giorno_bg.js';
import { fuffiG, bell, makeGdHUD, sunsetClock } from './gd_bg.js';
import { goldLantern, spiralStair, upsideCity, drawPip, wordBridge } from './gd_bg2.js';
import { dropIcon, silverDrop, skyBg, mammaCloud, windSpirit, garden, rainWindow, leafWords, dropPath, DROP, DROPS } from './pp_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('pp1');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;

const E = createVideo({
  DUR, timeline: 'data/timeline_pp1.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['PIP E IL PAESE', 80, '#fff'], ['DEI DIMENTICATI', 80, '#9fe0ff'], ['EPISODIO 1', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, END),
  scenes: [
    { t: 0, label: 'IL PAESE', labelCol: '#9fe0ff' },
    { t: c(5), label: 'LA PIOGGIA', labelCol: '#bfe8ff' },
    { t: c(8), label: 'AURORA', labelCol: '#ffd27a' },
    { t: c(12), label: 'AMICI', labelCol: '#ffe08a' },
    { t: c(21), label: 'TRAMONTO', labelCol: '#ffb38a' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen } = E;
const HUD = makeGdHUD(E, { day: 1, base: 0, lit: [], pulses: [T(6) + 3.2], label: 'GOCCE', icon: dropIcon, col: '#bfe8ff' });
const K = makeKit(E);
const { leo, nar, mia, rosa, pip } = K;
const city = (ctx, gt, o = {}) => upsideCity(ctx, gt, { things: 0.8, path: false, ...o });
/** il buco nel cielo del paese capovolto: si vede il cielo vero con la Mamma Nuvola */
function skyHole(ctx, gt, x, y, r, mx, ms, o = {}) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x - 540, y - 960); skyBg(ctx, gt, { sunset: o.sunset || 0 });
  mammaCloud(ctx, mx, ms[1], ms[0], gt, { hole: true, look: [0, 0.5], blink: E.blinkAt(gt, 11) });
  ctx.restore();
  ctx.lineWidth = 16; ctx.strokeStyle = '#3b2530'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  glow(ctx, x, y, r * 1.4, 'rgba(160,220,255,0.5)', 0.6);
}

// ======================= IL PAESE
shot(0, c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5, 1.0, 0.12), 540, 960, 0, 0, gt);
  city(ctx, gt);
  vignette(ctx, 'rgba(10,8,40,0.5)', 1);
  drawPip(ctx, 540, 1180, 1.6, gt, pip(gt, { look: [0, 0.2], tear: seg(gt, T(0) + 3.0, T(0) + 3.6) * 0.6 }));
});
shot(c(1), M(1, 0.55), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 960, 0, 0, gt);
  city(ctx, gt, { things: 0.5 });
  skyHole(ctx, gt, 540, 620, 340, 540, [0.8, 900]);
  drawPip(ctx, 540, 1500, 0.8, gt, pip(gt, { look: [0, -1], flip: false }));
});
shot(M(1, 0.55), c(2), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.05, 0.08), 540, 900, 0, 0, gt);
  skyBg(ctx, gt, {});
  mammaCloud(ctx, 540, 900, 1.1, gt, { hole: true, look: [0, 0.6], blink: E.blinkAt(gt, 11) });
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, c(2), c(3)));
  cam(ctx, 1.0, 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.3 });
  mammaCloud(ctx, lerp(540, 820, k), lerp(900, 640, k), lerp(0.9, 0.45, k), gt, { hole: true, look: [-0.4, 0.6], blink: E.blinkAt(gt, 11) });
  for (let i = 0; i < 3; i++) line(ctx, [[120 + i * 40, 1200 + i * 90], [420 + i * 60, 1160 + i * 90]], 6, 'rgba(255,255,255,0.6)');
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.1), 540, 960, 0, 0, gt);
  city(ctx, gt, { things: 0.4 });
  drawPip(ctx, 540, 1150, 1.7, gt, pip(gt, { look: [0, -0.8] }));
});
shot(c(4), c(5), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 960, 0, 0, gt);
  city(ctx, gt, { things: 0.4 });
  drawPip(ctx, 300, 1400, 0.9, gt, pip(gt, { look: [0.8, -0.4], mouth: 0.6 }));
  const k = seg(gt, c(4), c(5));
  windSpirit(ctx, lerp(560, 900, k), lerp(1000, 760, k), 0.8, gt, { k: 0.85, look: [0.6, -0.2] });
  ctx.save(); ctx.globalAlpha = 1 - k * 0.8; leafWords(ctx, lerp(560, 860, k), lerp(1040, 800, k), 'MAMMA!', 110, gt, 1); ctx.restore();
});

// ======================= LA PIOGGIA (il messaggio sul vetro)
const MSG = ['Cinque gocce di ricordo.', 'Cinque tramonti.', 'Poi il vento', 'la porterà via.'];
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.08), 540, 900, 0, 0, gt);
  rainWindow(ctx, gt, MSG, seg(gt, T(5) + 1.6, T1(6) + 3.0) * 0.25);
  drawPip(ctx, 540, 1720, 0.85, gt, pip(gt, { look: [0, -0.8] }));
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5, 1.0, 0.05), 540, 900, 0, 0, gt);
  rainWindow(ctx, gt, MSG, 0.25 + 0.75 * seg(gt, T(6), T1(6) - 0.4));
});
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1a2050'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.7, 1.0, 0.08), 540, 960, 0, 0, gt);
  glow(ctx, 540, 800, 600, 'rgba(120,180,255,0.4)', 1);
  for (let i = 0; i < 5; i++) { const x = 540 + (i - 2) * 170; ctx.save(); ctx.translate(x, 1350); ctx.scale(3, 3); dropIcon(ctx, 0, 0, 1, 0, gt); ctx.restore(); }
  const k = Math.sin(clamp(seg(gt, T(7) + 0.4, T1(7))) * Math.PI);
  silverDrop(ctx, 540, 700, 1.4, gt, k * 0.8);
});

// ======================= AURORA
shot(c(8), c(9), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#0e0a2a'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 960, 0, 0, gt);
  glow(ctx, 540, 200, 500, 'rgba(255,230,160,0.7)', 0.8);
  spiralStair(ctx, 540, 1000, 1.0, gt, 1);
  const k = seg(gt, c(8), c(9));
  drawPip(ctx, 540 + Math.sin(k * 7) * 180, lerp(1500, 520, k), 0.55, gt, pip(gt, { look: [0, -1] }));
});
shot(c(9), M(9, 0.6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { wet: false, can: false });
  drawNonna(ctx, 440, 2000, 1.25, rosa(gt, { expr: 'happy', look: [0.3, -0.6], hands: [[-150, -210], [200, -480]] }));
  drawPip(ctx, 820, 950, 0.6, gt, pip(gt, { look: [-0.7, 0.2] }));
});
shot(M(9, 0.6), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.04), 540, 900, 0, 0, gt);
  skyBg(ctx, gt, {});
  glow(ctx, 860, 260, 260, 'rgba(255,240,180,0.9)', 1); flat(ctx, circle(860, 260, 90), '#ffe27a', 0);
  drawPip(ctx, 540, 1100, 0.7, gt, pip(gt, { look: [0, 0.4] }));
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.08), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: false });
  drawNonna(ctx, 300, 2200, 1.45, rosa(gt, { expr: 'happy', look: [-0.2, -0.5], mouth: 0, hands: [[-150, -210], [150, -210]] }));
  const wv = Math.sin(gt * 14) * 0.3;
  drawPip(ctx, 720, 1000, 1.0, gt, pip(gt, { look: [-0.8, 0.2] }));
  for (const q of [-1, 1]) { ctx.save(); ctx.translate(720 + q * 170, 980); ctx.rotate(q * (0.4 + wv)); tone(ctx, circle(0, 0, 34), '#c9d8ef', '#a3b6d6', 0, 0, 5); ctx.restore(); }
});
shot(c(11), c(12), 'cut', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, T(11), T1(11) + 0.3));
  cam(ctx, push(lt, 2.5, 1.0, 0.04), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: false });
  ctx.save(); ctx.globalAlpha = 0.45; drawPip(ctx, 560, 1260, 0.75, gt, pip(gt, { look: [0, 0.4], tear: 0.5 })); ctx.restore();
  drawNonna(ctx, lerp(150, 900, k), 2000, 1.15, rosa(gt, { expr: 'happy', look: [1, 0], turn: 0.3, mouth: 0, walk: gt * 1.4, hands: [[-150, -210], [150, -210]] }));
});

// ======================= AMICI
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#ffe9b8'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.1), 540, 960, 0, 0, gt);
  glow(ctx, 540, 900, 600, 'rgba(255,214,90,0.6)', 1);
  bell(ctx, 540, 900, 2.6, gt, 0.6 * Math.max(0, Math.sin((gt - T(12)) * 4)), { glow: 0.9 });
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: false });
  drawLeo(ctx, 540, 2080, 1.55, leo(gt, { expr: 'shock', look: [0.3, -0.3], hands: [[-150, -172], [150, -172]] }));
  drawCat(ctx, 760, 2080 - 470 * 1.55 + 60, 0.62, fuffiG(gt, 0, { look: [-0.4, 0] }));
});
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: false }); vignette(ctx, 'rgba(40,20,10,0.35)', 1);
  drawLeo(ctx, 360, 2000, 1.2, nar(gt, { expr: 'happy', look: [0.6, -0.3], turn: 0.25, hands: [[-150, -172], [250, -520]] }));
  const k = smooth(seg(gt, T(14) + 0.8, T(14) + 2.0));
  goldLantern(ctx, 360 + 250 * 1.2 + 10, 1300, 0.75, gt, { k: 1 });
  glow(ctx, 760, 1080, 380, 'rgba(255,214,90,0.6)', 0.7);
  ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * k; drawPip(ctx, 790, 1000, 0.75, gt, pip(gt, { look: [-0.6, 0.2] })); ctx.restore();
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.05), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: false });
  const k = easeOut(seg(gt, c(15), c(15) + 0.9));
  drawLeo(ctx, 300, 2000, 1.05, nar(gt, { expr: 'happy', look: [0.5, -0.1], turn: 0.3 }));
  drawLeo(ctx, lerp(1100, 780, k), 2000, 1.05, mia(gt, { expr: gt > M(15, 0.6) ? 'happy' : 'neutral', look: [-0.6, gt > M(15, 0.6) ? -0.4 : 0], turn: -0.3, walk: k < 1 ? gt * 1.4 : 0, hands: gt > M(15, 0.6) ? [[-200, -560], [150, -172]] : [[-150, -172], [150, -172]] }));
  drawPip(ctx, 560, 1000, 0.65, gt, pip(gt, { look: [0.5, 0.2] }));
});
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.1), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: false }); vignette(ctx, 'rgba(30,20,60,0.35)', 1);
  drawPip(ctx, 540, 1100, 1.7, gt, pip(gt, { look: [0, 0.3], tear: 0.7 }));
});
shot(c(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: false });
  drawLeo(ctx, 360, 2040, 1.3, leo(gt, { expr: 'happy', look: [0.5, -0.3], turn: 0.25, hands: [[-150, -172], [260, -560]] }));
  drawPip(ctx, 790, 1300, 0.7, gt, pip(gt, { look: [-0.5, 0] }));
  const k = easeBack(seg(gt, M(17, 0.4), M(17, 0.4) + 0.5));
  if (k > 0) memBubble(ctx, 700, 760, 230, k, gt, (c2) => { skyBg(c2, gt, { n: 1 }); wordBridge(c2, -230, 230, 10, gt, { n: 6 }); drawPip(c2, 0, -90, 0.35, gt, { look: [0, 0.3] }); }, '#ffd84a');
});
shot(c(18), c(19), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.14), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: false }); vignette(ctx, 'rgba(20,20,60,0.4)', 1);
  drawPip(ctx, 540, 1080, 2.0, gt, pip(gt, { look: [0.4, 0.3], blink: 0 }));
  const k = smooth(seg(gt, T(18) + 0.8, T1(18)));
  if (k > 0) { glow(ctx, 720, 1160, 140 * k, 'rgba(180,230,255,0.9)', k); flat(ctx, dropPath(720, 1150, 22 * k), DROP, 4, DROPS); sparkle(ctx, 740, 1110, 16 * k, '#ffffff', k); }
});
shot(c(19), c(20), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.06), 540, 1000, 0, 0, gt);
  garden(ctx, gt, { can: false }); vignette(ctx, 'rgba(20,20,60,0.45)', 1);
  drawPip(ctx, 540, 1080, 1.6, gt, pip(gt, { look: [0.4, 0.5], tear: 0.5 }));
  const k = 1 - smooth(seg(gt, T(19) + 0.3, T(19) + 1.4));
  if (k > 0) { ctx.save(); ctx.globalAlpha = k; flat(ctx, dropPath(690, 1140 + (1 - k) * 60, 18), DROP, 4, DROPS); ctx.restore(); }
});
shot(c(20), c(21), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.08), 540, 960, 0, 0, gt);
  garden(ctx, gt, { can: false, sunset: 0.3 });
  drawLeo(ctx, 540, 2060, 1.5, mia(gt, { expr: 'neutral', look: [0.4, -0.3], headTilt: 0.06, hands: [[-150, -172], [40, -500]], armsFront: true }));
});

// ======================= TRAMONTO
shot(c(21), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 1.0, 0.06), 540, 960, 0, 0, gt);
  skyBg(ctx, gt, { sunset: 0.8 });
  glow(ctx, 540, 1500, 700, 'rgba(255,170,90,0.7)', 1);
  const k = seg(gt, c(21), END);
  mammaCloud(ctx, lerp(760, 880, k), 520, lerp(0.42, 0.32, k), gt, { hole: true, look: [-0.5, 0.6], blink: E.blinkAt(gt, 11), tear: 0.5 });
  drawLeo(ctx, 330, 2100, 0.9, nar(gt, { back: true }));
  drawLeo(ctx, 640, 2100, 0.88, mia(gt, { back: true, mouth: 0 }));
  drawPip(ctx, 480, 1420, 0.5, gt, pip(gt, { look: [0.6, -0.8] }));
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio...',
  center: (ctx, gt, k) => { if (k > 0) { ctx.save(); ctx.translate(540, 430); ctx.scale(3 * k, 3 * k); dropIcon(ctx, 0, 0, 1, 1, gt); ctx.restore(); } },
  A: {
    label: 'A SCUOLA,\nCON TOMMASO', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5);
      classroom(ctx, gt, {}); ctx.restore();
      drawLeo(ctx, x + w / 2, y + h - 10, 0.36, { t: gt, kid: 'tom', expr: 'happy', look: [0, 0], mouth: 0 });
    },
  },
  B: {
    label: 'NEL PAESE DEI\nDIMENTICATI', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5);
      upsideCity(ctx, gt, { things: 0.6, path: false }); ctx.restore();
      drawPip(ctx, x + w / 2, y + h - 140, 0.55, gt, { look: [0, 0.2] });
    },
  },
});
