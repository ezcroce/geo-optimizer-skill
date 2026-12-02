// CHI È DAVVERO IL CUSTODE? — Episodio 2/5 "La foto in bianco e nero" (GIORNO 2/5 · RICORDI 1→2)
// Indizio (mai commentato): nella foto, dietro al lampionaio, una bambina con i codini guarda il bambino (Rosa da piccola).
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, line, rng } from './draw.js';
import { drawLeo, drawCat } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { piazza } from './giorno_bg.js';
import { fuffiG, bell, custodeL, blueLantern, makeGdHUD, sunsetClock } from './gd_bg.js';
import { goldLantern, libraryIn } from './gd_bg2.js';
import { oldLamp, archive, folder, bwPhoto, prints } from './cu_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('cu2');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const R2 = T(11) + 0.3;

const E = createVideo({
  DUR, timeline: 'data/timeline_cu2.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['CHI È DAVVERO', 84, '#fff'], ['IL CUSTODE?', 96, '#9fe0ff'], ['EPISODIO 2', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, END),
  scenes: [
    { t: 0, label: 'IERI', labelCol: '#ffe08a' },
    { t: c(1), label: "L'ARCHIVIO", labelCol: '#ffd27a' },
    { t: c(5), label: 'LA FOTO', labelCol: '#e8e0d0' },
    { t: c(12), label: 'IL CUSTODE', labelCol: '#9fe0ff' },
    { t: c(18), label: 'TIN TIN TIN', labelCol: '#ffe08a' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, screen } = E;
const HUD = makeGdHUD(E, { day: 2, base: 1, lit: [R2], label: 'RICORDI' });
const K = makeKit(E);
const { leo, nar, mia, tom, recap } = K;
const cus = (gt) => K.custode(gt);
const C = (ctx, x, y, s, gt, o = {}, a = 0.5) => { ctx.save(); ctx.globalAlpha = a; custodeL(ctx, x, y, s, gt, { mouth: cus(gt), lk: 0.3, ...o }); ctx.restore(); };
const arc = (ctx, gt, o = {}) => archive(ctx, gt, o);
const shoulderCat = (ctx, x, y, s, gt, o = {}) => drawCat(ctx, x + 150 * s, y - 470 * s + 40, 0.42 * s, fuffiG(gt, 0, o));
const torchBeam = (ctx, x, y, ang, k = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const g = ctx.createLinearGradient(0, 0, 700, 0); g.addColorStop(0, `rgba(255,240,180,${0.45 * k})`); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(700, -200); ctx.lineTo(700, 200); ctx.lineTo(0, 20); ctx.fill(); ctx.restore(); };

// ======================= IERI
shot(0, c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.08), 540, 1000, 0, 0, gt);
  piazza(ctx, gt, { n: 0.6 });
  const k = seg(gt, 0.3, T1(0));
  C(ctx, 540, 1960, 1.0, gt, { lantern: [150, -560], lk: 0.4 }, lerp(0.75, 0.25, k));
  recap(ctx, gt);
});

// ======================= L'ARCHIVIO
shot(c(1), c(2), 'whoosh', (ctx, gt, lt) => {
  const k = seg(gt, c(1), c(2));
  cam(ctx, push(lt, 4.6, 1.0, 0.06), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  ctx.fillStyle = 'rgba(20,10,10,0.35)'; ctx.fillRect(-600, -600, 2300, 3200);
  // scendono le scale, uno dopo l'altro
  const xs = [lerp(300, 420, k), lerp(60, 700, k), lerp(-180, 960, k)];
  drawLeo(ctx, xs[2], 2080, 0.95, tom(gt, { expr: 'happy', look: [1, 0], turn: 0.35, walk: gt * 2.6 }));
  drawLeo(ctx, xs[1], 2080, 0.95, mia(gt, { expr: 'happy', look: [1, 0], turn: 0.35, walk: gt * 2.6 }));
  drawLeo(ctx, xs[0], 2080, 0.95, nar(gt, { expr: 'worry', look: [1, 0], turn: 0.35, walk: gt * 2.6, hands: [[-150, -172], [200, -350]] }));
  torchBeam(ctx, xs[0] + 200, 2080 - 350, -0.1, 1);
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.08), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  drawLeo(ctx, 540, 2080, 1.45, tom(gt, { expr: 'happy', look: [0.2, -0.3], hands: [[-200, -500], [200, -500]] }));
  const p = smooth(seg(gt, T(2) + 0.6, T1(2)));
  if (p > 0) for (let i = 0; i < 12; i++) { const a = i * 0.52 + gt; ctx.fillStyle = `rgba(230,210,180,${0.6 * p})`; ctx.fill(circle(540 + Math.cos(a) * 320 * p, 1300 + Math.sin(a) * 240 * p, 18)); }
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  drawLeo(ctx, 540, 2080, 1.45, mia(gt, { expr: 'happy', look: [0.4, -0.2], hands: [[-150, -172], [220, -560]] }));
});
shot(c(4), M(4, 0.55), 'cut', (ctx, gt, lt) => {
  const k = seg(gt, c(4), M(4, 0.55));
  cam(ctx, push(lt, 3, 1.0, 0.05), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  // scatole e giornali che volano sul tavolo
  const R = rng(4);
  for (let i = 0; i < 5; i++) { const a = clamp(k * 5 - i), x = 260 + i * 130, y = lerp(900, 1380, easeOut(a)); if (a > 0) tone(ctx, rrect(x - 60, y - 60 - i * 6, 120, 80, 8), i % 2 ? '#f2ead6' : '#c8a070', '#a07a50', 0, 0, 5); }
  drawLeo(ctx, 140, 2120, 0.95, nar(gt, { expr: 'happy', look: [1, -0.3], turn: 0.3 }));
  drawLeo(ctx, 950, 2120, 0.95, tom(gt, { expr: 'happy', look: [-1, -0.3], turn: -0.3 }));
});
shot(M(4, 0.55), c(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 1100, 0, 0, gt);
  arc(ctx, gt, {});
  folder(ctx, 540, 1150, 1.6, -0.04, gt);
  K.leoHand(ctx, 860, 1080, 1.0, 0.7);
});

// ======================= LA FOTO
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  const k = easeOut(seg(gt, T(5), T(5) + 1.2));
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  folder(ctx, 540, 1350, 1.3, -0.04, gt);
  bwPhoto(ctx, 540, lerp(1350, 900, k), lerp(0.6, 0.95, k), 0.04, gt, { rosa: true, name: 0.7 });
});
shot(c(6), M(6, 0.4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#3a281e'; ctx.fillRect(-600, -600, 2300, 3200);
  bwPhoto(ctx, 640, 1250, 2.4, 0.04, gt, { rosa: true, name: 0.7 });   // il lampionaio
});
shot(M(6, 0.4), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#3a281e'; ctx.fillRect(-600, -600, 2300, 3200);
  bwPhoto(ctx, 980, 220, 2.6, 0.04, gt, { rosa: true, name: 0.7 });    // il bambino con la lanterna e il gatto
});
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  drawLeo(ctx, 540, 2080, 1.45, mia(gt, { expr: 'shock', look: [0, 0.4], hands: [[-200, -360], [200, -360]] }));
});
shot(c(8), c(9), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  drawLeo(ctx, 360, 2080, 1.3, tom(gt, { expr: 'shock', look: [0.8, 0], turn: 0.25, hands: [[-150, -172], [260, -480]] }));
  drawCat(ctx, 820, 1900, 1.0, fuffiG(gt, 0, { look: [-0.6, -0.2] }));
  glow(ctx, 820, 1900 - 160, 120, 'rgba(255,214,90,0.8)', 0.5 + 0.5 * Math.sin(gt * 6));
});
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.12), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#3a281e'; ctx.fillRect(-600, -600, 2300, 3200);
  bwPhoto(ctx, 680, 200, 2.2, 0.04, gt, { rosa: true, name: 0.7 });
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.4, 1.0, 0.14), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#3a281e'; ctx.fillRect(-600, -600, 2300, 3200);
  bwPhoto(ctx, 290, -100, 2.6, 0.04, gt, { rosa: true, name: lerp(0.7, 1, seg(gt, T(10), T1(10))) });
});
shot(c(11), c(12), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.1), 540, 960, 0, 0, gt);
  arc(ctx, gt, {});
  const k = smooth(seg(gt, R2 - 0.3, R2 + 0.5));
  drawLeo(ctx, 540, 2060, 1.4, nar(gt, { expr: k > 0.5 ? 'happy' : 'shock', look: [0.3, -0.7], hands: [[-150, -172], [230, -640]] }));
  goldLantern(ctx, 540 + 230 * 1.4, 2060 - 640 * 1.4 - 40, 1.0, gt, { k: 0.45 + 0.55 * k });
  if (k > 0) for (let i = 0; i < 6; i++) { const a = gt * 2 + i; sparkle(ctx, 860 + Math.cos(a) * 220, 1100 + Math.sin(a) * 180, 18, '#fff3b0', k); }
});

// ======================= IL CUSTODE
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  arc(ctx, gt, { flicker: true });
  drawLeo(ctx, 200, 2120, 0.95, nar(gt, { expr: 'worry', look: [0.3, -0.7] }));
  drawLeo(ctx, 540, 2120, 0.95, mia(gt, { expr: 'worry', look: [0, -0.7] }));
  drawLeo(ctx, 880, 2120, 0.95, tom(gt, { expr: 'shock', look: [-0.3, -0.7] }));
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  const a = smooth(seg(gt, T(13), T(13) + 1.2));
  C(ctx, 760, 1720, 0.8, gt, { lantern: [150, -480], flip: true }, 0.5 * a);
  drawLeo(ctx, 300, 2160, 1.15, nar(gt, { expr: 'shock', look: [1, -0.3], turn: 0.3 }));
  shoulderCat(ctx, 300, 2160, 1.15, gt, { look: [0.6, -0.2] });
});
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.12), 540, 900, 0, 0, gt);
  arc(ctx, gt, {}); vignette(ctx, 'rgba(20,30,70,0.4)', 1);
  C(ctx, 540, 2300, 1.6, gt, { lk: 0.28, lantern: [170, -640] }, 0.55);
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  drawLeo(ctx, 540, 2060, 1.5, leo(gt, { expr: 'worry', look: [0.3, -0.6], headTilt: 0.06, hands: [[-150, -172], [200, -360]] }));
});
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.1), 540, 900, 0, 0, gt);
  arc(ctx, gt, {}); vignette(ctx, 'rgba(20,30,70,0.45)', 1);
  C(ctx, 540, 2300, 1.6, gt, { lk: 0.26, lantern: [170, -640], hatTip: 0.4 * smooth(seg(gt, T(16), T(16) + 0.8)) }, 0.5);
});
shot(c(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.12), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#2a1e1a'; ctx.fillRect(-600, -600, 2300, 3200);
  const fl = 0.35 + 0.15 * Math.sin(gt * 11) + 0.1 * Math.sin(gt * 3.7);
  blueLantern(ctx, 540, 520, 3.2, gt, { k: fl });
});

// ======================= TIN TIN TIN
shot(c(18), c(19), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.08), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#2a2050'; ctx.fillRect(-600, -600, 2300, 3200);
  // tre rintocchi da solo, poi la luce del campanellino indica la strada
  const rings = [T(18) + 2.2, T(18) + 2.9, T(18) + 3.6];
  const r = Math.max(...rings.map(a => pulse(gt, a, 0.5)));
  glow(ctx, 540, 900, 600, 'rgba(255,214,90,0.5)', 0.5 + r * 0.5);
  bell(ctx, 540, 900, 2.6, gt, r, { glow: 0.5 + r * 0.5 });
  rings.forEach((a, i) => { if (gt > a) { const q = clamp((gt - a) / 0.8); ctx.save(); ctx.globalAlpha = 1 - q; ctx.lineWidth = 8; ctx.strokeStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(540, 900, 150 + q * 300, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } });
});
shot(c(19), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  arc(ctx, gt, {});
  drawLeo(ctx, 330, 2080, 1.25, mia(gt, { expr: 'happy', look: [1, -0.2], turn: 0.3, hands: [[-150, -172], [300, -600]] }));
  drawCat(ctx, 830, 1960, 0.9, fuffiG(gt, 0, { look: [1, -0.4] }));
  const k = smooth(seg(gt, T(19) + 0.6, T1(19)));
  for (let i = 0; i < 6; i++) { const a = clamp(k * 6 - i); if (a > 0) sparkle(ctx, 880 + i * 40, 1700 - i * 110, 20, '#ffe08a', a); }
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio...',
  center: (ctx, gt, k) => { if (k > 0) goldLantern(ctx, 540, 380, 0.75 * k, gt, { k: 0.8 }); },
  A: {
    label: 'SÌ, STANOTTE!\nIN SOFFITTA', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3a2a5a'); g.addColorStop(1, '#6a4632'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      flat(ctx, rrect(x + 20, y + 330, w - 40, 30, 8), '#6a4430', 0); line(ctx, [[x + 20, y + 760], [x + w / 2, y + 330], [x + w - 20, y + 760]], 26, '#6a4430');
      flat(ctx, circle(x + w / 2, y + 560, 80), '#1a2050', 10, '#6a4430'); flat(ctx, circle(x + w / 2 + 26, y + 540, 22), '#fff4c8', 0);
      goldLantern(ctx, x + w / 2, y + h - 300, 1.0, gt, { k: 0.8 });
    },
  },
  B: {
    label: 'DOMANI,\nCON LA NONNA', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fe6ff'); g.addColorStop(1, '#6a7ad8'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      K.nonnaPh(ctx, x + w / 2, y + h - 10, 0.5);
    },
  },
});
