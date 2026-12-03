// IL GATTO CHE TUTTI HANNO DIMENTICATO — Episodio 3/5 "Il paese dei dimenticati" (GIORNO 3/5 · LANTERNE 1/5 → 3/5)
// Apertura B (tornano con Tommaso, che resta di guardia alla scala). Arriva PIP. Indizio: la scritta nel quaderno è blu come la penna dell'ep. 1.
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, blob, line, curve } from './draw.js';
import { drawLeo } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { bell, custodeL, catSil, makeGdHUD, sunsetClock } from './gd_bg.js';
import { libraryIn, goldLantern, spiralStair, upsideCity, floatThing, drawPip, wordBridge, nameStall, desat } from './gd_bg2.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('gd3');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const LIT2 = T(11) + 0.3, LIT3 = T(16) + 0.3;

const E = createVideo({
  DUR, timeline: 'data/timeline_gd3.json', titleUntil: 1.9, titleY: 640, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO CHE TUTTI', 74, '#fff'], ['HANNO DIMENTICATO', 80, YEL], ['EPISODIO 3', 50, '#9fe0ff']],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0, END - 0.9),
  scenes: [
    { t: 0, label: 'IERI', labelCol: '#ffe08a' },
    { t: c(1), label: 'LA SCALA', labelCol: '#c9b8ff' },
    { t: c(4), label: 'SOTTO LA CITTÀ', labelCol: '#9fe0ff' },
    { t: c(8), label: 'IL PONTE', labelCol: '#ffe08a' },
    { t: c(12), label: 'IL MERCATO', labelCol: '#ffb38a' },
    { t: c(17), label: 'IL DUBBIO', labelCol: '#c9b8ff' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen } = E;
const HUD = makeGdHUD(E, { day: 3, base: 1, lit: [LIT2, LIT3], pulses: [] });
const K = makeKit(E);
const { leo, nar, mia, tom, pip, leoHand, speedLines, recap } = K;

/** il quaderno rosso aperto: a sinistra i disegni vuoti, a destra la scritta blu che compare (k) */
function redNotebook(ctx, x, y, s, gt, k, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.03);
  tone(ctx, rrect(-450, -330, 900, 660, 26), '#d8403a', '#b02e2a', 0, 10, 7);
  for (const q of [-1, 1]) tone(ctx, rrect(q < 0 ? -425 : 5, -305, 420, 610, 12), '#fffaf0', '#efe6d4', 0, 6, 4);
  for (let i = 0; i < 11; i++) { line(ctx, [[-405, -240 + i * 52], [-30, -240 + i * 52]], 2, 'rgba(120,150,200,0.35)'); line(ctx, [[30, -240 + i * 52], [405, -240 + i * 52]], 2, 'rgba(120,150,200,0.35)'); }
  ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(90,80,120,0.6)'; ctx.stroke(catSil(-215, 40, 220)); ctx.setLineDash([]);
  line(ctx, [[0, -305], [0, 305]], 5, 'rgba(120,60,50,0.5)');
  const lines = ['Fidati di Mia.', 'Ti ha aiutato.'];
  ctx.font = '700 76px Caveat'; ctx.textAlign = 'center'; ctx.fillStyle = '#2a52a8';   // stesso blu della penna di Leo (ep. 1)
  const tot = lines.join('').length; let sh = Math.floor(tot * clamp(k));
  lines.forEach((l, i) => { const st = l.slice(0, Math.max(0, sh)); sh -= l.length; if (st) ctx.fillText(st, 215, -70 + i * 110); });
  if (o.pen) { ctx.save(); ctx.translate(230, 230); ctx.rotate(-0.4); tone(ctx, rrect(-150, -14, 300, 28, 12), '#3d6fd1', '#2a52a8', 0, 0, 4); flat(ctx, blob([[150, -14], [190, 0], [150, 14]], 0.1), '#f0e0c0', 3); ctx.restore(); }
  ctx.restore();
}

// ======================= IERI + LA SCALA (con Tommaso)
shot(0, M(0), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#7a4e32'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.08), 540, 1000, 0, 0, gt);
  spiralStair(ctx, 540, 1100, 2.0, gt, 1);
  recap(ctx, gt);
});
shot(M(0), c(1), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1e1636'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  goldLantern(ctx, 540, 560, 2.0, gt, { k: 1, content: 'meow' });
  recap(ctx, gt);
});
shot(c(1), c(2), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.05), 540, 1000, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.6, n: 0.3 });
  spiralStair(ctx, 540, 1720, 1.1, gt, 1);
  const k = easeOut(seg(gt, c(1), c(1) + 0.9));
  drawLeo(ctx, 210, 1760, 0.72, nar(gt, { expr: 'determined', look: [0.6, 0], turn: 0.3 }));
  drawLeo(ctx, 400, 1760, 0.7, mia(gt, { expr: 'happy', look: [0.6, 0], turn: 0.3, mouth: 0 }));
  drawLeo(ctx, lerp(1200, 860, k), 1760, 0.74, tom(gt, { expr: 'worry', look: [-0.6, 0], turn: -0.3, flip: true, walk: k < 1 ? gt * 2.4 : undefined }));
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.07), 540, 960, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.6, n: 0.3 });
  drawLeo(ctx, 540, 2020, 1.55, tom(gt, { expr: 'worry', look: [0, 0.3], hands: [[-200, -360], [200, -360]] }));
});
shot(c(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.6, n: 0.3 });
  drawLeo(ctx, 300, 1960, 1.1, leo(gt, { expr: 'determined', look: [0.6, 0], turn: 0.3, hands: [[-150, -172], [330, -420]] }));
  const sal = easeBack(seg(gt, T1(3) - 0.2, T1(3) + 0.3));
  drawLeo(ctx, 790, 1960, 1.12, tom(gt, { expr: sal > 0.5 ? 'determined' : 'worry', look: [-0.5, 0], turn: -0.3, mouth: 0, hands: [[-150, -172], [lerp(150, 60, sal), lerp(-172, -640, sal)]] }));
});

// ======================= SOTTO LA CITTÀ
shot(c(4), M(4), 'whoosh', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, c(4), M(4)));
  cam(ctx, lerp(1.5, 1.0, k), 540, 960, lerp(Math.PI * 0.35, 0, k), 0, gt);
  upsideCity(ctx, gt, { things: 0.6 });
});
shot(M(4), c(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.8 });
  drawLeo(ctx, 400, 1760, 0.7, nar(gt, { back: true }));
  drawLeo(ctx, 600, 1760, 0.68, mia(gt, { back: true, mouth: 0 }));
});
shot(c(5), M(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.25, 0.08), 420, 900, 0, 0, gt);
  upsideCity(ctx, gt, { things: 1 });
});
shot(M(5), c(6), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2e78'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0, path: false }); ctx.fillStyle = 'rgba(30,20,70,0.4)'; ctx.fillRect(-600, -600, 2300, 3200);
  floatThing(ctx, 300, 760, 1.6, 'nameL', gt, { name: 'LUCA', col: '#ffb27a' });
  floatThing(ctx, 780, 1060, 1.4, 'nameL', gt, { name: 'GIGIO', col: '#9fe0a0' });
  floatThing(ctx, 360, 1400, 1.3, 'nameL', gt, { name: 'ROSY', col: '#ff8fb8' });
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.07), 540, 960, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.5 }); vignette(ctx, 'rgba(20,10,60,0.4)', 1);
  const k = easeBack(seg(gt, c(6), c(6) + 0.6));
  drawPip(ctx, 540, 1180, 2.0 * k, gt, pip(gt, { tear: 0.8, look: [0, 0.2] }));
});
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.04), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.7 });
  const k = seg(gt, c(7), c(8));
  drawPip(ctx, lerp(560, 760, k), 1300, 0.9, gt, pip(gt, { look: [-0.6, 0], flip: true }));
  drawLeo(ctx, 260, 1780, 0.78, nar(gt, { expr: 'happy', look: [0.6, -0.2], turn: 0.3, walk: gt * 2.2 }));
  drawLeo(ctx, 450, 1790, 0.76, mia(gt, { expr: 'happy', look: [0.6, -0.2], turn: 0.3, walk: gt * 2.2 + 0.5, mouth: 0 }));
});

// ======================= IL PONTE DELLE PAROLE
const bridgeBg = (ctx, gt) => { upsideCity(ctx, gt, { things: 0.3, path: false }); };
shot(c(8), M(8), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.04), 540, 1000, 0, 0, gt);
  bridgeBg(ctx, gt); wordBridge(ctx, -40, 1120, 1380, gt, { n: 9 });
  drawPip(ctx, 160, 1150, 0.6, gt, pip(gt, { look: [0.6, 0.3] }));
});
shot(M(8), c(9), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.4, 0.06), 540, 1250, 0, 0, gt);
  bridgeBg(ctx, gt);
  wordBridge(ctx, -40, 1120, 1380, gt, { n: 9, crack: { i: 4, k: easeInOut(seg(gt, M(8) + 0.3, c(9))) } });
});
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  bridgeBg(ctx, gt);
  const g = smooth(seg(gt, T(9) + 0.4, T(9) + 0.9));
  wordBridge(ctx, -40, 1120, 1520, gt, { n: 9, gk: [1, 1, g] });
  drawLeo(ctx, 330, 1530, 0.9, leo(gt, { expr: 'worry', look: [0.3, -0.1], hands: [[-200, -340], [200, -340]] }));
});
shot(c(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  bridgeBg(ctx, gt);
  const g = smooth(seg(gt, T(10) + 0.6, T(10) + 1.1));
  wordBridge(ctx, -40, 1120, 1520, gt, { n: 9, gk: [1, 1, 1, 1, g, g] });
  drawLeo(ctx, 640, 1580, 0.9, mia(gt, { expr: 'happy', look: [-0.2, -0.2], hands: [[-200, -360], [200, -360]] }));
  drawLeo(ctx, 360, 1560, 0.88, nar(gt, { expr: 'happy', look: [0.5, 0], turn: 0.3 }));
});
shot(c(11), c(12), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#241c4a'; ctx.fillRect(0, 0, 1080, 1920);
  const k = smooth(seg(gt, T(11) + 0.3, T(11) + 1.0));
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 960, 0, 0, gt);
  goldLantern(ctx, 540, 480, 2.1, gt, { k, content: 'purr', ck: k });
  txt(ctx, '2/5', 540, 1400, { size: 150, fill: YEL, sc: easeBack(seg(gt, LIT2, LIT2 + 0.4)), lw: 18 });
});

// ======================= IL MERCATO DEI NOMI
shot(c(12), c(13), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.3 });
  nameStall(ctx, 250, 1640, 0.62, gt, { names: ['LUNA', 'ROCCO', 'BOBI', 'NINA'], col: '#e8604a' });
  nameStall(ctx, 830, 1640, 0.62, gt, { names: ['TEO', 'FUFFI', 'ADA', 'PIO'], col: '#4a8ae8' });
  drawLeo(ctx, 540, 1880, 0.62, nar(gt, { back: true }));
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.08), 600, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0, path: false });
  nameStall(ctx, 540, 1700, 1.5, gt, { names: ['TEO', 'FUFFI', 'ADA', 'PIO'], hi: 1, hk: smooth(seg(gt, T(13), T(13) + 0.5)), col: '#4a8ae8' });
});
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.07), 540, 960, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.3 }); vignette(ctx, 'rgba(20,10,60,0.4)', 1);
  drawPip(ctx, 540, 1150, 1.9, gt, pip(gt, { look: [0, 0.1] }));
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.09), 540, 900, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.3 }); vignette(ctx, 'rgba(20,10,60,0.45)', 1);
  glow(ctx, 540, 1000, 700, 'rgba(255,214,90,0.25)', smooth(seg(gt, T1(15) - 0.6, T1(15))));
  drawLeo(ctx, 540, 2060, 1.6, leo(gt, { expr: 'determined', look: [0, 0], hands: [[-150, -172], [-40, -360]], armsFront: true, tears: 0.2 }));
});
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#241c4a'; ctx.fillRect(0, 0, 1080, 1920);
  const k = smooth(seg(gt, T(16) + 0.2, T(16) + 0.9));
  cam(ctx, push(lt, 2.2, 1.0, 0.06), 540, 960, 0, 0, gt);
  goldLantern(ctx, 540, 480, 2.1, gt, { k, content: 'shadow', ck: k });
  txt(ctx, '3/5', 540, 1400, { size: 150, fill: YEL, sc: easeBack(seg(gt, LIT3, LIT3 + 0.4)), lw: 18 });
});

// ======================= IL DUBBIO (Mia svanisce dalla memoria di Leo)
shot(c(17), M(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.2, path: false }); ctx.fillStyle = 'rgba(20,14,50,0.5)'; ctx.fillRect(-600, -600, 2300, 3200);
  goldLantern(ctx, 540, 650, 1.7, gt, { k: 0 });
  leoHand(ctx, 860, 1500, 1.0, 2.2, { sleeve: ['#4cc27a', '#33a061'], skin: ['#ffdcc2', '#f0b494'] });
});
shot(M(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.0, 540, 960, 0, pulse(gt, M(17) + 0.2, 0.5) * 0.4, gt);
  upsideCity(ctx, gt, { things: 0.2 });
  const k = smooth(seg(gt, M(17), c(18)));
  for (let i = 0; i < 3; i++) { const r = ((gt - M(17)) * 600 + i * 200) % 900; ctx.save(); ctx.globalAlpha = (1 - r / 900) * 0.6; ctx.lineWidth = 10; ctx.strokeStyle = '#c8c8e0'; ctx.beginPath(); ctx.arc(700, 1300, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  drawLeo(ctx, 320, 1820, 0.85, nar(gt, { expr: 'shock', look: [0.6, 0], turn: 0.3 }));
  drawLeo(ctx, 720, 1820, 0.83, mia(gt, { expr: 'shock', look: [-0.6, -0.3], turn: -0.3, mouth: 0, hands: [[-150, -172], [150, -500]] }));
});
shot(c(18), c(19), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.07), 540, 960, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.2 }); vignette(ctx, 'rgba(20,10,60,0.4)', 1);
  drawLeo(ctx, 540, 2040, 1.6, leo(gt, { expr: 'worry', look: [0.4, 0], headTilt: 0.08 }));
});
shot(c(19), c(20), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.07), 540, 960, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.2 });
  // Mia vista da Leo: sbiadita, come un ricordo che non c'è
  drawLeo(ctx, 540, 2040, 1.6, mia(gt, { expr: 'worry', look: [0, 0], hands: [[-150, -172], [-60, -380]] }));
  desat(ctx, 0.75);
  txt(ctx, '?', 840, 600, { size: 180, fill: '#ffffff', sc: easeBack(seg(gt, c(19), c(19) + 0.4)), lw: 16 });
});
shot(c(20), c(21), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2e5a'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.4, 1.0, 0.06), 540, 980, 0, 0, gt);
  glow(ctx, 760, 900, 500, 'rgba(120,170,255,0.4)', smooth(seg(gt, T(20), T(20) + 1)));
  redNotebook(ctx, 540, 1000, 1.08, gt, seg(gt, T(20) + 0.5, T1(20) + 0.3), { pen: true });
});
shot(c(21), c(22), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2e5a'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.2, 1.0, 0.06), 540, 980, 0, 0, gt);
  redNotebook(ctx, 280, 1000, 1.9, gt, 1);
});
shot(c(22), M(22), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 980, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.4 }); vignette(ctx, 'rgba(20,10,60,0.4)', 1);
  drawLeo(ctx, 540, 2040, 1.45, nar(gt, { expr: 'worry', look: [0, 0.4], hands: [[-120, -420], [120, -420]], armsFront: true }));
  drawPip(ctx, 540, 2040 - 480 * 1.45, 0.75, gt, pip(gt, { hug: 1, look: [0, 0.4], tear: 0.4 }));
});
shot(M(22), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.05), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.3, path: false });
  tone(ctx, blob([[560, 1200], [1100, 1150], [1200, 1300], [600, 1320]], 0.4), '#54467e', '#44386a', 0, 10, 6);
  custodeL(ctx, 880, 1220, 0.32, gt, { front: 1, lantern: [150, -560] });
  drawLeo(ctx, 260, 1900, 0.95, nar(gt, { back: true }));
  drawLeo(ctx, 520, 1910, 0.92, mia(gt, { back: true, mouth: 0 }));
  drawPip(ctx, 400, 960, 0.42, gt, pip(gt, { look: [0.6, -0.3] }));
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio…',
  center: (ctx, gt, k) => { if (k > 0) bell(ctx, 540, 430, 0.85 * k * (1 + 0.08 * Math.max(0, Math.sin(gt * 5))), gt, 0.4 + 0.3 * Math.sin(gt * 3), { glow: 0.7 }); },
  A: {
    label: 'LEO SI FIDA\nDEL QUADERNO', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffd84a'); g.addColorStop(1, '#f0a020'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      redNotebook(ctx, x + w / 2, y + h - 520, 0.5, gt, 1);
      drawLeo(ctx, x + w / 2 - 100, y + h - 30, 0.38, { t: gt, expr: 'happy', look: [0.6, 0], hands: [[-150, -172], [210, -200]] });
      drawLeo(ctx, x + w / 2 + 100, y + h - 30, 0.37, { t: gt, kid: 'mia', expr: 'happy', flip: true, look: [-0.6, 0], hands: [[-150, -172], [210, -200]] });
    },
  },
  B: {
    label: 'LEO SI FIDA\nDEL SUO ISTINTO', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fe6ff'); g.addColorStop(1, '#c8b8ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      glow(ctx, x + w / 2 - 70, y + h - 330, 200, 'rgba(255,150,170,0.8)', 0.6 + 0.3 * Math.sin(gt * 4));
      drawLeo(ctx, x + w / 2 - 70, y + h - 30, 0.42, { t: gt, expr: 'determined', look: [0.5, -0.2], hands: [[-150, -172], [-20, -340]], armsFront: true });
      ctx.save(); ctx.globalAlpha = 0.5; drawLeo(ctx, x + w / 2 + 140, y + h - 30, 0.36, { t: gt, kid: 'mia', expr: 'worry', flip: true, look: [-0.6, 0] }); ctx.restore();
      ctx.font = '90px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.lineWidth = 10; ctx.strokeStyle = '#2a2050'; ctx.strokeText('?', x + w / 2 + 140, y + h - 380); ctx.fillText('?', x + w / 2 + 140, y + h - 380);
    },
  },
});
