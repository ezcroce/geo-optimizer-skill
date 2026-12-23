// CHI È DAVVERO IL CUSTODE? — Episodio 3/5 "La scatola di Rosa" (GIORNO 3/5 · RICORDI 2→3)
// Indizio (mai commentato): nella scatola di latta, accanto alla ciotolina, c'è un bottone grigio come quelli del cappotto del Custode.
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, line } from './draw.js';
import { drawLeo, drawCat, drawNonna } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { fuffiG, bell, custodeL, blueLantern, makeGdHUD, sunsetClock } from './gd_bg.js';
import { goldLantern } from './gd_bg2.js';
import { attic, tinBox, crayonDrawing, bwPhoto, snow } from './cu_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('cu3');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const R3 = T(13) + 0.3;

const E = createVideo({
  DUR, timeline: 'data/timeline_cu3.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['CHI È DAVVERO', 84, '#fff'], ['IL CUSTODE?', 96, '#9fe0ff'], ['EPISODIO 3', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, END),
  scenes: [
    { t: 0, label: 'IERI', labelCol: '#ffe08a' },
    { t: c(1), label: 'LA SOFFITTA', labelCol: '#ffd27a' },
    { t: c(3), label: 'LA SCATOLA', labelCol: '#ff9a8a' },
    { t: c(8), label: 'LA NONNA', labelCol: '#d8b8ff' },
    { t: c(14), label: 'LA FINESTRA', labelCol: '#9fe0ff' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, screen } = E;
const HUD = makeGdHUD(E, { day: 3, base: 2, lit: [R3], label: 'RICORDI' });
const K = makeKit(E);
const { leo, nar, mia, rosa, recap } = K;
const cus = (gt) => K.custode(gt);
const at = (ctx, gt, o = {}) => attic(ctx, gt, o);
const torch = (ctx, x, y, ang, k = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const g = ctx.createLinearGradient(0, 0, 700, 0); g.addColorStop(0, `rgba(255,240,180,${0.45 * k})`); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(700, -200); ctx.lineTo(700, 200); ctx.lineTo(0, 20); ctx.fill(); ctx.restore(); };
const shoulderCat = (ctx, x, y, s, gt, o = {}) => drawCat(ctx, x + 150 * s, y - 470 * s + 40, 0.42 * s, fuffiG(gt, 0, o));
// il Custode visto attraverso la finestrella tonda della soffitta (una lacrima sotto il cappello)
const windowCustode = (ctx, gt, a, tear = 0) => {
  if (a <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.arc(540, 420, 124, 0, Math.PI * 2); ctx.clip(); ctx.globalAlpha = a;
  custodeL(ctx, 612, 900, 0.42, gt, { lk: 0.2, lantern: [170, -640], mouth: cus(gt) });
  if (tear > 0) { ctx.globalAlpha = a * clamp(tear * 3); flat(ctx, ellipse(646, 900 - 0.42 * 1045 + tear * 36, 4, 6.5), '#cff4ff', 1.5, '#3f86b8'); }
  ctx.globalAlpha = 0.18; ctx.fillStyle = '#cfe8ff'; ctx.beginPath(); ctx.moveTo(440, 330); ctx.lineTo(500, 300); ctx.lineTo(420, 480); ctx.lineTo(400, 440); ctx.fill();   // riflesso sul vetro
  ctx.restore();
  // il vetro e la croce della finestra davanti a lui
  ctx.lineWidth = 16; ctx.strokeStyle = '#6a4430'; ctx.beginPath(); ctx.arc(540, 420, 130, 0, Math.PI * 2); ctx.stroke();
  line(ctx, [[410, 420], [670, 420]], 10, '#6a4430'); line(ctx, [[540, 290], [540, 550]], 10, '#6a4430');
};

// ======================= IERI
shot(0, c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 1000, 0, 0, gt);
  ctx.fillStyle = '#2a2050'; ctx.fillRect(-600, -600, 2300, 3200);
  glow(ctx, 540, 900, 600, 'rgba(255,214,90,0.5)', 1);
  bell(ctx, 540, 900, 2.4, gt, 0.5, { glow: 0.7 });
  recap(ctx, gt);
});

// ======================= LA SOFFITTA
shot(c(1), c(2), 'whoosh', (ctx, gt, lt) => {
  const k = seg(gt, c(1), c(2));
  cam(ctx, push(lt, 4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  at(ctx, gt, {});
  ctx.fillStyle = 'rgba(10,6,20,0.35)'; ctx.fillRect(-600, -600, 2300, 3200);
  const xs = [lerp(200, 560, easeOut(k)), lerp(-20, 260, easeOut(k))];
  drawLeo(ctx, xs[1], 2100, 0.95, mia(gt, { mouth: 0, expr: 'worry', look: [1, -0.2], turn: 0.3, walk: k < 0.9 ? gt * 1.6 : undefined }));
  drawLeo(ctx, xs[0], 2100, 0.95, nar(gt, { expr: 'worry', look: [1, -0.3], turn: 0.3, walk: k < 0.9 ? gt * 1.6 : undefined, hands: [[-150, -172], [200, -350]] }));
  shoulderCat(ctx, xs[0], 2100, 0.95, gt, { look: [1, 0] });
  torch(ctx, xs[0] + 190, 2100 - 335, -0.15, 1);
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  at(ctx, gt, {});
  drawLeo(ctx, 540, 2080, 1.45, mia(gt, { expr: 'determined', look: [-0.6, 0], turn: -0.15, hands: [[-150, -172], [-260, -420]] }));
});

// ======================= LA SCATOLA
shot(c(3), M(3, 0.5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 1100, 0, 0, gt);
  at(ctx, gt, {});
  tinBox(ctx, 540, 1520, 1.3, gt, { open: 0 });
  torch(ctx, -40, 1200, 0.4, 0.8);
});
shot(M(3, 0.5), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.12), 540, 960, 0, 0, gt);
  at(ctx, gt, {});
  tinBox(ctx, 540, 1250, 2.4, gt, { open: 0 });
});
shot(c(4), c(5), 'cut', (ctx, gt, lt) => {
  const k = easeOut(seg(gt, T(4), T(4) + 1.0));
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 1000, 0, 0, gt);
  at(ctx, gt, {});
  tinBox(ctx, 540, 1400, 1.9, gt, { open: k, button: true });
});
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  at(ctx, gt, {});
  drawLeo(ctx, 400, 2080, 1.35, leo(gt, { expr: 'shock', look: [0.6, 0.3], turn: 0.2, hands: [[-150, -172], [250, -360]] }));
  memBubble2(ctx, 830, 1050, gt, smooth(seg(gt, T(5) + 0.6, T(5) + 1.1)));
});
function memBubble2(ctx, x, y, gt, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); glow(ctx, 0, 0, 340, 'rgba(255,214,90,0.5)', 1);
  bwPhoto(ctx, 0, 0, 0.42, 0.06, gt, { rosa: true, name: 0.8 }); ctx.restore();
}
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  const k = easeOut(seg(gt, T(6), T(6) + 1.2));
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 1000, 0, 0, gt);
  at(ctx, gt, {});
  tinBox(ctx, 540, 1700, 1.4, gt, { open: 1, button: true });
  crayonDrawing(ctx, 540, lerp(1600, 950, k), lerp(0.4, 1.05, k), -0.04, gt, { sign: false });
});
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.14), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#3a2a30'; ctx.fillRect(-600, -600, 2300, 3200);
  crayonDrawing(ctx, 300, 600, 2.2, -0.04, gt, { sign: true });
});

// ======================= LA NONNA
shot(c(8), c(9), 'cut', (ctx, gt, lt) => {
  const k = easeOut(seg(gt, c(8), T(8) + 0.8));
  cam(ctx, push(lt, 2.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  at(ctx, gt, {});
  glow(ctx, 540, 1300, 500, 'rgba(255,214,140,0.5)', k);
  drawNonna(ctx, 540, lerp(2300, 2080, k), 1.3, rosa(gt, { expr: 'worry', look: [0, 0], hands: [[-200, -500], [200, -500]] }));
});
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  at(ctx, gt, {});
  drawLeo(ctx, 380, 2080, 1.3, leo(gt, { expr: 'worry', look: [0.8, -0.3], turn: 0.25, hands: [[-150, -172], [260, -560]] }));
  crayonDrawing(ctx, 380 + 330, 2080 - 760, 0.55, 0.05, gt);
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.12), 540, 960, 0, 0, gt);
  at(ctx, gt, {});
  drawNonna(ctx, 540, 2160, 1.6, rosa(gt, { expr: 'happy', look: [0.2, 0.3], headTilt: 0.06 }));
});
shot(c(11), M(11, 0.5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  at(ctx, gt, {});
  drawNonna(ctx, 320, 2100, 1.2, rosa(gt, { expr: 'happy', look: [0.7, -0.3], turn: 0.2 }));
  crayonDrawing(ctx, 760, 1200, 0.65, 0.05, gt);
});
shot(M(11, 0.5), c(12), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  at(ctx, gt, { snow: 1 });
  snow(ctx, gt, 0.8, 5, 60);
  drawNonna(ctx, 540, 2160, 1.6, rosa(gt, { expr: 'worry', look: [0.4, -0.5], headTilt: -0.05 }));
});
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.12), 540, 960, 0, 0, gt);
  at(ctx, gt, {});
  drawNonna(ctx, 540, 2160, 1.6, rosa(gt, { expr: 'worry', look: [0, 0.4], headTilt: 0.08 }));
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.1), 540, 960, 0, 0, gt);
  at(ctx, gt, {});
  const k = smooth(seg(gt, R3 - 0.3, R3 + 0.5));
  drawLeo(ctx, 540, 2060, 1.4, nar(gt, { expr: k > 0.5 ? 'happy' : 'shock', look: [0.3, -0.7], hands: [[-150, -172], [230, -640]] }));
  goldLantern(ctx, 540 + 230 * 1.4, 2060 - 640 * 1.4 - 40, 1.0, gt, { k: 0.5 + 0.5 * k });
  if (k > 0) for (let i = 0; i < 6; i++) { const a = gt * 2 + i; sparkle(ctx, 860 + Math.cos(a) * 220, 1100 + Math.sin(a) * 180, 18, '#fff3b0', k); }
});

// ======================= LA FINESTRA
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  const b = smooth(seg(gt, T(14) + 1.0, T(14) + 2.0));
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  at(ctx, gt, { blue: b });
  drawLeo(ctx, 300, 2120, 1.0, nar(gt, { back: true, look: [0, -1] }));
  drawLeo(ctx, 760, 2120, 1.0, mia(gt, { back: true, look: [0, -1] }));
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 3.1, 0.08), 540, 450, 0, 0, gt);
  at(ctx, gt, { blue: 0.5 });
  windowCustode(ctx, gt, 0.75, smooth(seg(gt, M(15, 0.6), T1(15))));
});
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 3.4, 0.08), 540, 440, 0, 0, gt);
  at(ctx, gt, { blue: 0.5 });
  windowCustode(ctx, gt, 0.75, 1);
});
shot(c(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  const k = smooth(seg(gt, M(17, 0.4), T1(17)));
  at(ctx, gt, { blue: 0.6 * (1 - k) });
  windowCustode(ctx, gt, 0.6 * (1 - k), 0);
  drawNonna(ctx, 280, 2120, 1.0, rosa(gt, { mouth: 0, expr: 'happy', look: [0.5, 0.4], turn: 0.2 }));
  crayonDrawing(ctx, 280 + 200, 2120 - 560, 0.38, 0.05, gt);
  drawLeo(ctx, 800, 2120, 1.0, nar(gt, { expr: 'shock', look: [-0.4, -0.8], turn: -0.2 }));
});
shot(c(18), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.08), 540, 1000, 0, 0, gt);
  at(ctx, gt, {});
  drawLeo(ctx, 360, 2080, 1.3, mia(gt, { expr: 'worry', look: [0.7, -0.6], turn: 0.25, hands: [[-150, -172], [260, -620]] }));
  blueLantern(ctx, 820, 1080, 1.4, gt, { k: 0.18 + 0.08 * Math.sin(gt * 12) });
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio...',
  center: (ctx, gt, k) => { if (k > 0) goldLantern(ctx, 540, 380, 0.75 * k, gt, { k: 0.8 }); },
  A: {
    label: 'PORTO IL DISEGNO\nAL CUSTODE', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#14183a'); g.addColorStop(1, '#3a3060'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      custodeL(ctx, x + w / 2 - 60, y + h - 20, 0.42, gt, { lantern: [150, -560], lk: 0.4 });
      crayonDrawing(ctx, x + w / 2 + 140, y + h - 300, 0.3, 0.08, gt);
    },
  },
  B: {
    label: 'DICO TUTTO\nALLA NONNA', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fe6ff'); g.addColorStop(1, '#6a7ad8'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      K.nonnaPh(ctx, x + w / 2, y + h - 10, 0.5);
    },
  },
});
