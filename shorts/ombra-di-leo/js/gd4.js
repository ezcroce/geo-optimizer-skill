// IL GATTO CHE TUTTI HANNO DIMENTICATO — Episodio 4/5 "Il Custode" (GIORNO 4/5 · LANTERNE 3/5 → 4/5)
// Apertura A (Leo prende Mia per mano). Flashback desaturato. Indizio: nel flashback il campanellino oscilla da solo sul comodino.
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, blob, line, curve } from './draw.js';
import { drawLeo, drawCat } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { memBubble, piazza } from './giorno_bg.js';
import { fuffiG, bell, custodeL, makeGdHUD, sunsetClock } from './gd_bg.js';
import { goldLantern, upsideCity, drawPip, lanternTower, teaTable, desat, tornDrawing } from './gd_bg2.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('gd4');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const LIT4 = T(16) + 0.3;
const FB0 = c(7) + 0.6, FB1 = c(11);          // flashback (colori spenti)

const E = createVideo({
  DUR, timeline: 'data/timeline_gd4.json', titleUntil: 1.9, titleY: 640, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO CHE TUTTI', 74, '#fff'], ['HANNO DIMENTICATO', 80, YEL], ['EPISODIO 4', 50, '#9fe0ff']],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0, T(18) + 0.6, 15 * 60, 17 * 60 + 50),
  scenes: [
    { t: 0, label: 'IERI', labelCol: '#ffe08a' },
    { t: c(3), label: 'LA TORRE', labelCol: '#9fe0ff' },
    { t: c(8), label: 'TRE NOTTI FA', labelCol: '#d8d8e8' },
    { t: c(11), label: 'LA VERITÀ', labelCol: '#ffb38a' },
    { t: c(14), label: 'LA LANTERNA', labelCol: '#ffe08a' },
    { t: c(17), label: 'TRAMONTO', labelCol: '#ffb38a' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen } = E;
const HUD = makeGdHUD(E, { day: 4, base: 3, lit: [LIT4], pulses: [T(18) + 0.4] });
const K = makeKit(E);
const { leo, nar, mia, pip, leoHand, recap } = K;
const tower = (ctx, gt) => lanternTower(ctx, gt);
/** Custode seduto al tavolino del tè (il tavolo copre le gambe) */
function custodeTea(ctx, gt, x, y, s, o = {}) {
  custodeL(ctx, x, y, s, gt, { front: 1, mouth: K.custode(gt), lantern: [170, -470], ...o });
  teaTable(ctx, x - 40 * s, y + 40 * s, s * 1.3, gt, { pour: o.pour || 0 });
}

// ======================= IERI + per mano
shot(0, M(0), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.07), 540, 960, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.2 });
  drawLeo(ctx, 540, 2040, 1.6, mia(gt, { expr: 'worry', mouth: 0, look: [0, 0], hands: [[-150, -172], [-60, -380]] }));
  desat(ctx, 0.75); recap(ctx, gt);
});
shot(M(0), c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.07), 540, 960, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.2 });
  drawLeo(ctx, 540, 2040, 1.6, nar(gt, { expr: 'worry', look: [0.5, 0], headTilt: 0.06 }));
  recap(ctx, gt);
});
shot(c(1), c(2), 'whoosh', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2e78'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.5, 1.0, 0.07), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.3, path: false });
  const k = easeInOut(seg(gt, M(1), M(1) + 0.8));
  leoHand(ctx, lerp(200, 470, k), 1150, 1.3, -1.3, { fist: k > 0.9 });
  leoHand(ctx, 900, 1100, 1.3, 1.5, { sleeve: ['#4cc27a', '#33a061'], skin: ['#ffdcc2', '#f0b494'] });
  if (k > 0.9) sparkle(ctx, 640, 1080, 30, '#fff4c0', 0.8);
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.3 });
  drawLeo(ctx, 330, 1960, 1.1, nar(gt, { expr: 'determined', look: [0.6, 0], turn: 0.3, hands: [[-150, -172], [190, -200]] }));
  drawLeo(ctx, 740, 1960, 1.08, mia(gt, { expr: 'happy', look: [-0.6, 0], turn: -0.3, hands: [[-190, -200], [150, -172]] }));
  drawPip(ctx, 540, 1020, 0.7, gt, pip(gt, { look: [0, 0.3] }));
});

// ======================= LA TORRE DELLE LANTERNE
shot(c(3), M(3), 'whoosh', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, c(3), M(3)));
  cam(ctx, lerp(1.0, 1.08, k), 540, lerp(700, 1000, k), 0, 0, gt);
  tower(ctx, gt);
  drawLeo(ctx, 400, 1800, 0.62, nar(gt, { back: true }));
  drawLeo(ctx, 600, 1800, 0.6, mia(gt, { back: true, mouth: 0 }));
  drawPip(ctx, 500, 1250, 0.35, gt, pip(gt, {}));
});
shot(M(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.9, 0.1), 300, 800, 0, 0, gt);
  tower(ctx, gt);
});
shot(c(4), c(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.05), 540, 1000, 0, 0, gt);
  tower(ctx, gt);
  custodeTea(ctx, gt, 560, 1660, 0.72, { pour: smooth(seg(gt, T(4) + 0.5, T(4) + 1.2)) * (1 - seg(gt, T1(4), T1(4) + 0.4)) });
});
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.07), 540, 900, 0, 0, gt);
  tower(ctx, gt); vignette(ctx, 'rgba(10,10,40,0.4)', 1);
  custodeL(ctx, 540, 2500, 1.45, gt, { front: 1, mouth: K.custode(gt), lantern: [200, -640] });
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.07), 540, 960, 0, pulse(gt, T(6) + 0.2, 0.3) * 0.3, gt);
  tower(ctx, gt);
  drawLeo(ctx, 540, 2040, 1.6, leo(gt, { expr: 'determined', look: [0.3, 0], hands: [[-200, -260], [200, -260]] }));
});
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.3), 540, 760, 0, 0, gt);
  tower(ctx, gt);
  const k = smooth(seg(gt, T(7), T1(7)));
  goldLantern(ctx, 540, 520, 1.6 + k * 0.6, gt, { k: 0.4 + k * 0.6 });
  screen(ctx, () => { ctx.globalAlpha = smooth(seg(gt, T1(7) - 0.3, c(8))); ctx.fillStyle = '#fff6e0'; ctx.fillRect(0, 0, 1080, 1920); });
});

// ======================= TRE NOTTI FA (flashback desaturato)
const fbRoom = (ctx, gt) => K.leoRoom(gt, { night: 1, full: true, lamp: 0.2 })(ctx);
shot(c(8), M(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  fbRoom(ctx, gt);
  drawLeo(ctx, 540, 2000, 1.45, nar(gt, { expr: 'worry', look: [0, 0.5], slump: 1, hands: [[-200, -260], [200, -260]] }));
  tone(ctx, rrect(310, 1520, 460, 300, 26), '#3a3a5a', '#2a2a40', 0, 0, 7);
  flat(ctx, rrect(335, 1545, 410, 250, 14), '#2a1a2a', 0);
  txt(ctx, 'HAI PERSO', 540, 1700, { size: 72, fill: '#ff6a6a', lw: 10 });
  desat(ctx, 0.85);
});
shot(M(8), c(9), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#5a4a5a'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  tornDrawing(ctx, 540, 1000, 1.3, -0.04, easeOut(seg(gt, M(8) + 0.4, M(8) + 0.9)), gt);
  desat(ctx, 0.85);
});
shot(c(9), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.08), 540, 960, 0, Math.sin(gt * 40) * 0.25 * seg(gt, T(9), T(9) + 0.3) * (1 - seg(gt, T1(9) - 0.2, T1(9))), gt);
  fbRoom(ctx, gt);
  drawCat(ctx, 900, 1560, 0.55, fuffiG(gt, 0, { look: [-0.7, -0.2], earsDown: smooth(seg(gt, T(9) + 0.6, T(9) + 1.2)) }));
  drawLeo(ctx, 420, 2000, 1.4, leo(gt, { expr: 'determined', look: [0.4, 0], turn: 0.2, headTilt: -0.05, hands: [[-260, -520], [260, -520]] }));
  // segno di rabbia (quattro archetti) e linee di urlo
  const ak = 1 + 0.15 * Math.sin(gt * 18);
  ctx.save(); ctx.translate(690, 900); ctx.scale(ak, ak);
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); curve(ctx, 14, -60, 22, -22, 60, -14, 14); ctx.restore(); }
  ctx.restore();
  for (let i = 0; i < 3; i++) line(ctx, [[640 + i * 10, 1180 - i * 70], [760 + i * 30, 1140 - i * 110]], 10);
  desat(ctx, 0.85);
});
shot(c(10), M(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.08), 540, 1100, 0, 0, gt);
  fbRoom(ctx, gt);
  drawCat(ctx, 540, 1900, 1.6, fuffiG(gt, 0, { look: [0, -0.3], earsDown: 1, halfEye: 0.4 }));
  desat(ctx, 0.85);
});
shot(M(10), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.0, 540, 960, 0, 0, gt);
  fbRoom(ctx, gt);
  // la finestra si accende di azzurro
  glow(ctx, 230, 420, 500, 'rgba(120,220,255,0.9)', smooth(seg(gt, M(10) + 0.3, M(10) + 1.0)));
  const k = easeInOut(seg(gt, M(10), M(10) + 1.2));
  if (k < 1) { ctx.save(); ctx.globalAlpha = 1 - smooth(seg(gt, M(10) + 0.9, M(10) + 1.2)); drawCat(ctx, lerp(560, 260, k), lerp(1500, 600, k), lerp(0.6, 0.3, k), fuffiG(gt, 0, { look: [-0.6, -0.3], earsDown: 1, flip: true })); ctx.restore(); }
  // sul comodino il campanellino oscilla da solo
  tone(ctx, rrect(700, 1360, 300, 60, 14), '#8a6a5a', '#6a4e40', 0, -8, 6);
  bell(ctx, 850, 1290, 0.6, gt, 0, { rot: Math.sin(gt * 3) * 0.35 });
  desat(ctx, 0.85);
});

// ======================= LA VERITÀ
shot(c(11), c(12), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#14183a'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.5, 1.0, 0.1), 540, 900, 0, 0, gt);
  tower(ctx, gt); vignette(ctx, 'rgba(10,10,40,0.55)', 1);
  const kn = smooth(seg(gt, T(11) + 0.4, T(11) + 1.2));
  drawLeo(ctx, 540, 2040 + kn * 220, 1.55, nar(gt, { expr: 'worry', look: [0, 0.6], slump: kn, tears: 0.7 * kn, hands: [[-150, -172], [150, -172]] }));
  desat(ctx, 0.85 * (1 - smooth(seg(gt, c(11), c(11) + 0.6))));
});
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.05), 540, 1000, 0, 0, gt);
  tower(ctx, gt);
  drawLeo(ctx, 360, 2120, 1.15, nar(gt, { expr: 'worry', look: [0.6, -0.3], turn: 0.3, slump: 1, tears: 0.5 }));
  drawLeo(ctx, 760, 1980, 1.12, mia(gt, { expr: 'happy', look: [-0.6, 0.2], turn: -0.3, hands: [[-330, -420], [150, -172]] }));
  drawPip(ctx, 560, 1100, 0.55, gt, pip(gt, { look: [-0.4, 0.4], tear: 0.5 }));
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.07), 540, 900, 0, 0, gt);
  tower(ctx, gt); vignette(ctx, 'rgba(10,10,40,0.4)', 1);
  custodeL(ctx, 540, 2500, 1.45, gt, { front: 1, mouth: K.custode(gt), lantern: [200, -640] });
});

// ======================= LA QUARTA LANTERNA
shot(c(14), M(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.05), 540, 1000, 0, 0, gt);
  tower(ctx, gt);
  custodeTea(ctx, gt, 620, 1660, 0.72, {});
  goldLantern(ctx, 420, 1100, 0.6, gt, { k: 0 });
});
shot(M(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  tower(ctx, gt);
  goldLantern(ctx, 540, 560, 1.9, gt, { k: 0 });
  drawLeo(ctx, 540, 2200, 1.3, nar(gt, { back: true }));
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.1), 540, 900, 0, 0, gt);
  tower(ctx, gt); vignette(ctx, 'rgba(10,10,40,0.5)', 1);
  drawLeo(ctx, 380, 2060, 1.6, leo(gt, { expr: 'worry', look: [0.4, -0.2], turn: 0.2, tears: 0.8, hands: [[-150, -172], [150, -172]] }));
  memBubble(ctx, 800, 640, 200, easeBack(seg(gt, T(15) + 0.3, T(15) + 0.8)), gt, (cx) => {
    cx.fillStyle = '#ffd9a0'; cx.fillRect(-220, -220, 440, 440); cx.fillStyle = '#c08a5a'; cx.fillRect(-220, 60, 440, 200);
    drawLeo(cx, -40, 260, 0.42, { t: gt, expr: 'happy', look: [0.4, 0.4], hands: [[-150, -172], [150, -230]] });
    drawCat(cx, 80, 150, 0.35, fuffiG(gt, 0, { look: [-0.5, -0.3] }));
  });
});
shot(c(16), c(17), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#14183a'; ctx.fillRect(0, 0, 1080, 1920);
  const k = smooth(seg(gt, T(16) + 0.1, T(16) + 0.8));
  cam(ctx, push(lt, 2.2, 1.0, 0.06), 540, 960, 0, 0, gt);
  goldLantern(ctx, 540, 480, 2.1, gt, { k, content: 'name', ck: k });
  txt(ctx, '4/5', 540, 1400, { size: 150, fill: YEL, sc: easeBack(seg(gt, LIT4, LIT4 + 0.4)), lw: 18 });
});

// ======================= TRAMONTO
shot(c(17), M(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.05), 540, 1000, 0, 0, gt);
  tower(ctx, gt);
  // finestra tonda sul tramonto
  ctx.save(); const win = circle(540, 650, 300); ctx.clip(win); piazza(ctx, gt, { n: 0.25, noFountain: true, lamps: false }); ctx.restore();
  ctx.lineWidth = 26; ctx.strokeStyle = '#5a4060'; ctx.stroke(circle(540, 650, 300));
  custodeL(ctx, 540, 1820, 0.78, gt, { front: 1, mouth: K.custode(gt), lantern: [160, -560] });
});
shot(M(17), c(18), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.08), 540, 960, 0, 0, gt);
  tower(ctx, gt); vignette(ctx, 'rgba(10,10,40,0.4)', 1);
  drawLeo(ctx, 330, 2040, 1.3, nar(gt, { expr: 'determined', look: [0.4, -0.3], turn: 0.25, tears: 0.3 }));
  drawLeo(ctx, 790, 2060, 1.2, mia(gt, { expr: 'worry', look: [-0.4, -0.3], turn: -0.25, mouth: 0 }));
});
shot(c(18), END, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#2a1430'; ctx.fillRect(0, 0, 1080, 1920);
  const pu = 1 + 0.05 * Math.max(0, Math.sin(gt * 7));
  cam(ctx, push(lt, 2.5, 1.0, 0.08) * pu, 540, 960, 0, 0, gt);
  glow(ctx, 540, 960, 800, 'rgba(255,90,90,0.4)', 1);
  for (const q of [-1, 1]) flat(ctx, circle(540 + q * 250, 620, 90), '#e8423a', 7);
  tone(ctx, circle(540, 1000, 420), '#e8423a', '#b82e28', 0, 20, 9);
  flat(ctx, circle(540, 1000, 340), '#fff6ea', 7);
  txt(ctx, '17:50', 540, 1070, { size: 200, fill: '#e8423a', lw: 0 });
  for (const q of [-1, 1]) line(ctx, [[540 + q * 260, 1380], [540 + q * 330, 1500]], 22);
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio…',
  center: (ctx, gt, k) => { if (k > 0) bell(ctx, 540, 430, 0.85 * k * (1 + 0.08 * Math.max(0, Math.sin(gt * 5))), gt, 0.4 + 0.3 * Math.sin(gt * 3), { glow: 0.7 }); },
  A: {
    label: 'DIRLO DAVANTI\nA TUTTA\nLA PIAZZA', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffd84a'); g.addColorStop(1, '#f0a020'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 7; i++) { ctx.fillStyle = ['#e8837a', '#7ab8e8', '#8fd47a', '#c49ae8'][i % 4]; ctx.fill(circle(x + 40 + i * 76, y + h - 60, 56)); ctx.fillStyle = '#ffdcc2'; ctx.fill(circle(x + 40 + i * 76, y + h - 130, 34)); }
      drawLeo(ctx, x + w / 2, y + h - 150, 0.4, { t: gt, expr: 'determined', look: [0, 0.3], hands: [[-150, -172], [200, -420]] });
    },
  },
  B: {
    label: 'DIRLO SOLO\nA FUFFI,\nDA SOLO', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fe6ff'); g.addColorStop(1, '#c8b8ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#6a4a8a'; ctx.fillRect(x, y + h - 170, w, 170);
      drawLeo(ctx, x + w / 2 - 60, y + h - 40, 0.42, { t: gt, expr: 'worry', look: [0.6, 0.2], hands: [[-150, -172], [180, -300]] });
      bell(ctx, x + w / 2 + 20, y + h - 40 - 300 * 0.42 - 20, 0.3, gt, 0.3, { glow: 0.5 });
    },
  },
});
