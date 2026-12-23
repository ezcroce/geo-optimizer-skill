// IL GATTO DELL'OROLOGIO — Episodio 4/5 «Il ladro». Verticale 1080×1920, 24 fps, 90 s (86.4 di storia + schermata finale).
// Gancio: 10 minuti a mezzanotte, un'ombra sui tetti con il Cuore in bocca. Colpo di scena: il ladro è Fuffi (era stato lui a fermare il tempo).
// Climax: 100 gradini, il Cuore rimesso, dodici rintocchi, Fuffi diventa luce. Cliffhanger: buio e la voce di Bruno «Leo! Ricordati di me!».
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, glow, sparkle, flat, rrect, circle, ellipse, line, tone, rng } from './draw.js';
import { drawLeo, drawCat } from './characters.js';
import { createVideo, YEL } from './engine.js';
import { custode } from './giorno_bg.js';
import { fuffiP, CHARM, goldHeart, oldPhoto, photoScene, town75, rooftops, alley, towerFace, towerInside, towerStairs, lightCat, shadowRunner, makeSeriesHUD, endCard } from './fz_bg.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const END = 86.4;
const CLUES = [11.67, 38.96];

// ora della storia: 23:50 → 23:59 (55.3) → 00:00 (66.8)
const MIN = (t) => t < 55.3 ? 1430 + 9 * t / 55.3 : t < 66.8 ? 1439 + 0.9 * (t - 55.3) / 11.5 : 1440;
const E = createVideo({
  DUR, timeline: 'data/timeline_fz4.json', splitAt: 999, titleUntil: 2.0, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO', 96, '#fff'], ["DELL'OROLOGIO", 84, YEL], ['EPISODIO 4', 54, '#9fe0ff']],
  hud: { clockX: 856 },
  clock: (t) => { const m = Math.floor(MIN(t)) % 1440; return { time: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, red: true, pulse: t > 55.3 && t < 66.8 }; },
  scenes: [
    { t: 0, label: '-10 MINUTI', labelCol: '#ff9aa8' },
    { t: 7.4, label: "L'OMBRA" },
    { t: 21.5, label: 'IL LADRO', labelCol: YEL },
    { t: 51.4, label: '100 GRADINI', labelCol: '#9fe0ff' },
    { t: 64.3, label: 'MEZZANOTTE', labelCol: '#ff9aa8' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark, screen } = E;
const txtS = (ctx, ...a) => screen(ctx, () => txt(ctx, ...a));
const markS = (ctx, ...a) => screen(ctx, () => mark(ctx, ...a));
const HUD = makeSeriesHUD(E, { ep: 4, clues: CLUES, base: 9 });

const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const bruno = (t, o = {}) => ({ t, kid: 'bruno', mouth: talk('bruno', t), blink: blinkAt(t, 17), ...o });
const cust = (t, o = {}) => ({ t, mouth: talk('custode', t), blink: blinkAt(t, 23), ...o });
const fuffi = (t, o = {}) => fuffiP(t, blinkAt(t, 41), o);
const NIGHT = 'rgba(20,20,70,0.3)';
const T = (ctx, gt, o = {}) => { const m = Math.floor(MIN(gt)) % 1440; town75(ctx, gt, { n: 0.95, hh: m < 60 ? 0 : 23, mm: m % 60, noFountain: true, ...o }); tint(ctx, NIGHT); };
/** Fuffi seduto con il Cuore d'Oro in bocca */
function catHeart(ctx, x, y, s, gt, o = {}) {
  drawCat(ctx, x, y, s, fuffi(gt, o));
  glow(ctx, x, y - 150 * s, 120 * s, 'rgba(255,214,90,0.8)', 0.7 + 0.3 * Math.sin(gt * 5));
  goldHeart(ctx, x, y - 146 * s, 0.42 * s, gt, {});
}
/** collare vuoto per terra */
function collar(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  flat(ctx, ellipse(0, 0, 90, 38), '#8a4a2a', 6); flat(ctx, ellipse(0, -2, 66, 22), 'rgba(40,30,60,0.9)', 0);
  line(ctx, [[0, 30], [0, 48]], 4, '#e0a020'); ctx.lineWidth = 4; ctx.strokeStyle = '#e0a020'; ctx.beginPath(); ctx.arc(0, 56, 8, 0, TAU); ctx.stroke();
  ctx.restore();
}
/** primo piano del gatto sotto il lampione (in coordinate schermo) */
function catClose(ctx, gt, lt, d, o = {}, k = 1) {
  cam(ctx, push(lt, d, 1.5, 0.05), 540, 1000, 0, 0, gt);
  alley(ctx, gt, { lamp: 1 });
  screen(ctx, () => {
    ctx.fillStyle = 'rgba(10,6,30,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.moveTo(470, 0); ctx.lineTo(610, 0); ctx.lineTo(940, 1360); ctx.lineTo(140, 1360); ctx.closePath(); ctx.fill(); ctx.restore();
    glow(ctx, 540, 1150, 520, 'rgba(255,220,140,0.6)', k);
    ctx.fillStyle = 'rgba(20,10,40,0.3)'; ctx.fill(ellipse(540, 1340, 300, 40));
    const sc = 1.0 * (1 + 0.03 * lt / d);
    catHeart(ctx, 540, 1340, sc * 1.15, gt, o);
  });
}
const white = (ctx, a) => { if (a > 0) screen(ctx, () => { ctx.fillStyle = `rgba(255,252,236,${clamp(a)})`; ctx.fillRect(0, 0, W, H); }); };
const black = (ctx, a) => { if (a > 0) screen(ctx, () => { ctx.fillStyle = `rgba(6,4,14,${clamp(a)})`; ctx.fillRect(0, 0, W, H); }); };

// ======================= SCENA 1 · -10 MINUTI (0 – 7.4) · gancio
shot(0, 2.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#b89f7e'; ctx.fillRect(-500, -500, 2100, 2900);
  towerFace(ctx, 540, 1080, 330, gt, { hh: 23, mm: 50 + lt * 0.3 });
  tint(ctx, 'rgba(20,20,70,0.25)');
});
shot(2.1, 5.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.15, 0.08), 540, 1300, 0, 0, gt);
  T(ctx, gt);
  collar(ctx, 560, 1640, 0.6);
  drawLeo(ctx, 300, 1820, 0.62, leo(gt, { mouth: 0, expr: 'worry', look: [0.5, 0.6], turn: 0.3 }));
  drawLeo(ctx, 800, 1820, 0.56, bruno(gt, { mouth: 0, expr: 'worry', look: [-0.5, 0.6], turn: -0.3 }));
  custode(ctx, 560, 1830, 0.42, cust(gt, { mouth: 0, look: [0, 0.5] }));
});
shot(5.2, 6.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.1, 2.0, 0.06), 600, 1470, 0, 0, gt);
  T(ctx, gt);
  custode(ctx, 600, 1800, 1.0, cust(gt, { look: [0.8, -0.8], hands: [[-110, -300], [190, -560]] }));
});
shot(6.3, 7.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.1, 1.0, 0.1), 540, 1100, 0, 0, gt);
  rooftops(ctx, gt, { hh: 23, mm: 50, px: lt * 0.2 });
  shadowRunner(ctx, lerp(900, 640, seg(gt, 6.3, 7.4)), 1350, 0.4, gt, { flip: true });
});

// ======================= SCENA 2 · L'OMBRA (7.4 – 21.5)
shot(7.4, 10.1, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, 1.2, 540, 1150, 0, 0.1, gt);
  rooftops(ctx, gt, { hh: 23, mm: 51, px: lt * 0.4 });
  shadowRunner(ctx, lerp(1050, 150, seg(gt, 7.4, 10.1)), 1345, 0.72, gt, { flip: true });
});
shot(10.1, 13.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 2.6, 0.1), 540, 1240, 0, 0, gt);
  rooftops(ctx, gt, { hh: 23, mm: 51, px: 0.8 + lt * 0.05 });
  shadowRunner(ctx, 450, 1345, 0.55, gt * 0.35, { flip: false });
});
shot(13.1, 14.9, 'cut', (ctx, gt, lt) => {
  const k = seg(gt, 13.1, 14.9);
  cam(ctx, 1.05, 540, 1150, 0, 0.15, gt);
  alley(ctx, gt, {});
  shadowRunner(ctx, lerp(540, 520, k), lerp(1300, 1160, k), lerp(0.28, 0.16, k), gt, {});
  drawLeo(ctx, lerp(440, 470, k), lerp(2200, 1640, k), lerp(0.9, 0.48, k), leo(gt, { back: true, walk: gt * 2.8, mouth: 0 }));
  drawLeo(ctx, lerp(700, 640, k), lerp(2150, 1620, k), lerp(0.82, 0.44, k), bruno(gt, { back: true, walk: gt * 2.8 + 0.3, mouth: 0 }));
});
shot(14.9, 16.5, 'cut', (ctx, gt, lt) => {
  const k = seg(gt, 14.9, 16.5);
  // giù per le scale: da destra in alto verso sinistra in basso, la camera li segue
  const P = (u) => { const x = lerp(900, 250, u); return [x, 2050 - (x + 70) * 1.5 + 25]; };
  const [lx, ly] = P(k), [bx, by] = P(clamp(k - 0.22));
  cam(ctx, 1.1, lx + 60, ly - 120, 0, 0.12, gt);
  towerStairs(ctx, gt, { up: 0, light: 0.5 });
  tint(ctx, NIGHT);
  drawLeo(ctx, bx, by, 0.5, bruno(gt, { walk: gt * 3, mouth: 0, flip: true, turn: -0.4 }));
  drawLeo(ctx, lx, ly, 0.52, leo(gt, { walk: gt * 3, mouth: 0, flip: true, turn: -0.4 }));
});
shot(16.5, 17.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.25, 540, 1300, 0, 0.12, gt);
  alley(ctx, gt, {});
  const k = seg(gt, 16.5, 17.9), hop = Math.sin(clamp(k * 1.3) * Math.PI) * 300;
  drawLeo(ctx, lerp(60, 1000, k), 1700 - hop, 0.6, leo(gt, { walk: gt * 3, mouth: 0, turn: 0.5, expr: 'determined' }));
});
shot(17.9, 21.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.8, 0.05), 520, 1340, 0, 0.05, gt);
  alley(ctx, gt, {});
  const bob = Math.abs(Math.sin(gt * 9)) * 16;
  drawLeo(ctx, 520, 1800 - bob, 0.85, bruno(gt, { expr: 'determined', look: [0.8, -0.1], turn: 0.4, hands: [[-170, -300], [150, -120]], walk: gt * 3 }));
});

// ======================= SCENA 3 · IL LADRO (21.5 – 51.4)
shot(21.5, 24.5, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.2, 0.08), 540, 1250, 0, 0, gt);
  alley(ctx, gt, { lamp: 1 });
  const k = easeOut(seg(gt, 21.6, 23.0));
  shadowRunner(ctx, lerp(900, 560, k), 1250, 0.3, gt * (1 - k * 0.97) + k * 22.5, { flip: true });
  black(ctx, 0);
});
shot(24.5, 27.4, 'cut', (ctx, gt, lt) => {
  // la luce del lampione rivela il gatto
  const k = smooth(seg(gt, 24.6, 26.0));
  catClose(ctx, gt, lt, 2.9, { look: [0, 0.3], pal: k < 1 ? { fur: k < 0.5 ? '#16122a' : '#8a8fa2', furS: k < 0.5 ? '#0e0a1e' : '#6f7488' } : undefined }, k);
});
shot(27.4, 30.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.9, 0.06), 460, 1360, 0, pulse(gt, 27.58, 0.3) * 0.4, gt);
  alley(ctx, gt, { lamp: 1 });
  drawLeo(ctx, 460, 1800, 0.85, leo(gt, { expr: 'shock', look: [0.6, 0.6], hands: gt > 28.5 ? [[-150, -172], [180, -330]] : [[-120, -560], [120, -560]] }));
  markS(ctx, '?!', 830, 520, seg(gt, 27.6, 27.9));
});
shot(30.8, 33.4, 'cut', (ctx, gt, lt) => {
  catClose(ctx, gt, lt, 2.6, { look: [0, 0.6], earsDown: smooth(seg(gt, 31.2, 31.8)), halfEye: 0.4 });
});
shot(33.4, 36.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.25, 0.06), 540, 1350, 0, 0, gt);
  alley(ctx, gt, { lamp: 1 });
  drawLeo(ctx, 300, 1860, 0.62, leo(gt, { mouth: 0, expr: 'worry', look: [0.6, 0.6], turn: 0.3 }));
  drawLeo(ctx, 790, 1860, 0.56, bruno(gt, { mouth: 0, expr: 'worry', look: [-0.6, 0.6], turn: -0.3 }));
  catHeart(ctx, 540 + Math.sin(gt * 1.6) * 40, 1870, 0.55, gt, { look: [Math.sin(gt * 1.6), -0.6], earsDown: 0.6, tilt: Math.sin(gt * 1.6) * 0.15 });
});
shot(36.3, 38.6, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1a1030'; ctx.fillRect(0, 0, W, H);
  cam(ctx, push(lt, 2.3, 1.0, 0.06), 540, 960, 0, 0, gt);
  oldPhoto(ctx, 540, 860, 520, 620, -0.04, photoScene('bruno', { cat: false }), { cap: '1975' });
  const k = smooth(seg(gt, 37.2, 37.7));
  if (k > 0) { ctx.save(); ctx.globalAlpha = k; line(ctx, [[330, 600], [750, 1120]], 26, '#ff6a7a'); line(ctx, [[750, 600], [330, 1120]], 26, '#ff6a7a'); ctx.restore(); }
});
shot(38.6, 40.3, 'cut', (ctx, gt, lt) => {
  catClose(ctx, gt, lt, 1.7, { look: [0, 0.2], earsDown: 0.5 });
  const a = easeBack(seg(gt, 38.96, 39.3)); if (a > 0) txtS(ctx, 'ERA LUI!', 540, 560, { size: 130, fill: YEL, sc: a, rot: -0.05 });
});
shot(40.3, 43.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.7, 0.06), 600, 1420, 0, 0, gt);
  alley(ctx, gt, { lamp: 1 });
  drawLeo(ctx, 660, 1960, 0.85, bruno(gt, { expr: 'worry', look: [-0.6, 0.7], headTilt: 0.1, tears: smooth(seg(gt, 41.0, 42.0)), hands: [[-200, -180], [-60, -200]] }));
  catHeart(ctx, 470, 1800, 0.5, gt, { look: [0.8, -0.6], earsDown: 0.5 });
});
shot(43.5, 45.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.25, 0.05), 540, 1350, 0, 0, gt);
  alley(ctx, gt, { lamp: 1 });
  drawLeo(ctx, 300, 1860, 0.62, leo(gt, { mouth: 0, expr: 'worry', look: [0.7, 0.3], turn: 0.3 }));
  drawLeo(ctx, 790, 1860, 0.56, bruno(gt, { expr: 'worry', look: [-0.8, 0], turn: -0.4, tears: 0.6 }));
  catHeart(ctx, 540, 1870, 0.55, gt, { look: [0.6, -0.6], earsDown: 0.4 });
});
shot(45.4, 48.6, 'cut', (ctx, gt, lt) => {
  const lk = gt < 47.3 ? -1 : gt < 47.6 ? lerp(-1, 1, seg(gt, 47.3, 47.6)) : 1;
  catClose(ctx, gt, lt, 3.2, { look: [lk, -0.4], tilt: lk * 0.12 });
});
shot(48.6, 51.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.5, 0.05), 540, 1560, 0, 0, gt);
  alley(ctx, gt, { lamp: 1 });
  // Leo guarda giù: il Cuore cade dalla bocca di Fuffi ai suoi piedi
  drawLeo(ctx, 330, 2000, 0.9, leo(gt, { mouth: 0, look: [0.5, 0.9], turn: 0.25, expr: gt > 49.9 ? 'shock' : 'worry' }));
  const drop = easeIn(seg(gt, 48.9, 49.85)), bounce = Math.sin(seg(gt, 49.85, 50.3) * Math.PI) * 30;
  drawCat(ctx, 780, 1900, 0.65, fuffi(gt, { look: [-0.6, 0.6], earsDown: 0.3, mouth: drop > 0 ? 0.5 : 0 }));
  const hx = lerp(780, 610, drop), hy = drop < 1 ? lerp(1805, 1900, drop) - Math.sin(drop * Math.PI) * 60 : 1900 - bounce;
  glow(ctx, hx, hy, 140, 'rgba(255,214,90,0.9)', 0.8);
  goldHeart(ctx, hx, hy - 20, drop > 0 ? 0.3 : 0.27, gt, {});
});

// ======================= SCENA 4 · 100 GRADINI (51.4 – 64.3)
shot(51.4, 55.3, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, 1.1, 540, 1150, 0, 0.1, gt);
  towerStairs(ctx, gt, { up: gt * 360, light: 1 });
  // salgono lungo la diagonale delle scale
  const B = (x) => 2050 - (x + 70) * 1.5 + 25 + ((gt * 360) % 120);
  const lx = 520 + Math.sin(gt) * 10, bx = 340, cx = 720;
  drawLeo(ctx, bx, B(bx) + 30, 0.42, bruno(gt, { walk: gt * 3.2, mouth: 0, turn: 0.5 }));
  drawLeo(ctx, lx, B(lx) + 30, 0.44, leo(gt, { walk: gt * 3.2 + 0.4, mouth: 0, turn: 0.5, hands: [[-150, -172], [150, -260]] }));
  drawCat(ctx, cx, B(cx) + 34, 0.26, { ...fuffiP(gt, 0), run: gt * 2.6 });
  const k = easeBack(seg(gt, 53.95, 54.3)); if (k > 0) txtS(ctx, '100 GRADINI', 540, 600, { size: 110, fill: '#9fe0ff', sc: k, rot: -0.05 });
});
shot(55.3, 57.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 1.0, 0.12), 540, 960, 0, 0, gt);
  towerInside(ctx, gt, { speed: 0.9 });
  towerFace(ctx, 540, 900, 300, gt, { hh: 23, mm: 59, shake: 0.6 });
  const k = easeBack(seg(gt, 55.9, 56.3)); if (k > 0) txtS(ctx, '23:59', 540, 1750, { size: 140, fill: '#ff8a96', sc: k, lw: 18 });
});
shot(57.4, 60.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 2.0, 0.06), 560, 1470, 0, 0, gt);
  towerInside(ctx, gt, { speed: 0.9, dark: 0.3 });
  custode(ctx, 560, 1800, 1.0, cust(gt, { look: [-0.4, 0.1], hands: [[-110, -300], [120, -300]] }));
});
shot(60.9, 64.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.8, 0.06), 600, 1300, 0, 0, gt);
  towerInside(ctx, gt, { speed: 0.9, dark: 0.3 });
  drawLeo(ctx, 640, 1700, 0.85, bruno(gt, { expr: 'worry', look: [-0.8, 0.2], turn: -0.3, tears: 1, hands: [[-200, -260], [150, -172]] }));
  glow(ctx, 470, 1460, 110, 'rgba(255,214,90,0.9)', 0.8);
  goldHeart(ctx, 470, 1450, 0.26, gt, {});
});

// ======================= SCENA 5 · MEZZANOTTE (64.3 – 86.4)
shot(64.3, 66.8, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.15), 540, 900, 0, 0, gt);
  towerInside(ctx, gt, { speed: 0.3, dark: 0.3 });
  const done = gt > 65.81;
  towerFace(ctx, 540, 900, 380, gt, { hh: 23, mm: 59.9, slot: done ? 'heart' : 'empty', glow: done ? pulse(gt, 65.81, 1.0) : 0 });
  if (!done) {
    const k = easeInOut(seg(gt, 64.4, 65.8)), hx = lerp(820, 560, k), hy = lerp(1500, 940, k);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.5);
    tone(ctx, rrect(-60, 0, 120, 700, 50), '#ffd23f', '#f5b800', 0, 0, 6);
    tone(ctx, ellipse(0, -10, 58, 70), '#ffdcc0', '#f2c0a0', 0, 0, 5);
    ctx.restore();
    goldHeart(ctx, hx - 20, hy - 60, 0.5, gt, { glow: 0.6 });
  }
});
shot(66.8, 70.6, 'cut', (ctx, gt, lt) => {
  // l'orologio della torre suona: dong ogni ~0.33 s fino al 12°
  cam(ctx, push(lt, 3.8, 1.0, 0.1), 540, 1100, 0, 0, gt);
  rooftops(ctx, gt, { hh: 0, mm: 0, px: 0.2 });
  const n = Math.floor((gt - 66.85) / 0.33) + 1, ph = ((gt - 66.85) % 0.33) / 0.33;
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.5 * (1 - ph); ctx.lineWidth = 8; ctx.strokeStyle = '#ffe8a0'; ctx.beginPath(); ctx.arc(300, 820, 120 + ph * 300 + i * 60, 0, TAU); ctx.stroke(); ctx.restore(); }
  const c = clamp(n, 1, 11);
  txtS(ctx, `${c}`, 540, 1650, { size: 180, fill: '#ffe08a', sc: 1 + (1 - ph) * 0.2, lw: 18 });
});
shot(70.6, 74.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.2, 0.08), 540, 1300, 0, 0, gt);
  towerInside(ctx, gt, { speed: 0.2, dark: 0.3 });
  drawLeo(ctx, 300, 1860, 0.62, leo(gt, { mouth: 0, expr: 'shock', look: [0.6, -0.4], turn: 0.3 }));
  drawLeo(ctx, 790, 1860, 0.56, bruno(gt, { mouth: 0, expr: 'shock', look: [-0.6, -0.4], turn: -0.3 }));
  drawCat(ctx, 540, 1900, 0.55, fuffi(gt, { look: [0, -0.3] }));
  if (gt > 71.47) txtS(ctx, '12', 540, 600, { size: 180, fill: '#fff', sc: 1 + (1 - seg(gt, 71.47, 71.8)) * 0.4, lw: 18, a: 1 - seg(gt, 72.4, 72.8) });
  const w = smooth(seg(gt, 72.5, 74.2));
  glow(ctx, 540, 1100, 900 * w + 50, 'rgba(255,252,230,0.9)', w);
  white(ctx, w * 0.85);
});
shot(74.6, 77.6, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#fffaea'; ctx.fillRect(0, 0, W, H);
  cam(ctx, push(lt, 3.0, 1.0, 0.1), 540, 1200, 0, 0, gt);
  const k = smooth(seg(gt, 74.8, 75.9));
  if (k < 1) { ctx.save(); ctx.globalAlpha = 1 - k; drawCat(ctx, 540, 1560, 1.4, fuffi(gt, { look: [0, 0.2] })); ctx.restore(); }
  lightCat(ctx, 540, 1560, 1.4, gt, k, { look: [0, 0.2] });
  black(ctx, seg(gt, 77.4, 77.6));
});
shot(77.6, 83.6, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#06040e'; ctx.fillRect(0, 0, W, H);
  const R = rng(9); for (let i = 0; i < 30; i++) { const x = R() * W, y = 300 + R() * 1400, tw = 0.5 + 0.5 * Math.sin(gt * (1 + R() * 2) + i); sparkle(ctx, x, y, 10 + R() * 10, '#fff6c0', 0.25 * tw * smooth(seg(gt, 79.0, 81.0))); }
  // l'eco della voce: cerchi lontanissimi
  if (gt > 79.2) for (let i = 0; i < 3; i++) { const ph = ((gt - 79.2) * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.25 * (1 - ph); ctx.lineWidth = 4; ctx.strokeStyle = '#9fe0ff'; ctx.beginPath(); ctx.arc(540, 960, 40 + ph * 500, 0, TAU); ctx.stroke(); ctx.restore(); }
});
shot(83.6, END, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#06040e'; ctx.fillRect(0, 0, W, H);
  // il volto di Bruno in una bolla di luce che si allontana
  const k = smooth(seg(gt, 83.6, 84.2)), far = seg(gt, 84.4, 86.4);
  const r = 330 * (1 - far * 0.45);
  ctx.save(); ctx.globalAlpha = k;
  glow(ctx, 540, 900, r * 1.7, 'rgba(160,220,255,0.55)');
  ctx.beginPath(); ctx.arc(540, 900, r, 0, TAU); ctx.clip();
  ctx.fillStyle = '#2a2a5a'; ctx.fillRect(0, 0, W, H);
  ctx.translate(540, 900); ctx.scale(r / 330, r / 330); ctx.translate(-540, -900);
  drawLeo(ctx, 540, 1560, 1.2, bruno(gt, { expr: 'worry', look: [0, 0], hands: [[-140, -540], [140, -540]], tears: 1 }));
  ctx.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.lineWidth = 8; ctx.strokeStyle = '#9fe0ff'; ctx.beginPath(); ctx.arc(540, 900, r, 0, TAU); ctx.stroke(); ctx.restore();
});
shot(END, DUR, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#06040e'; ctx.fillRect(0, 0, W, H);
  const r = 330 * 0.55;
  glow(ctx, 540, 900, r * 1.7, 'rgba(160,220,255,0.45)');
  ctx.save(); ctx.beginPath(); ctx.arc(540, 900, r, 0, TAU); ctx.clip(); ctx.fillStyle = '#2a2a5a'; ctx.fillRect(0, 0, W, H);
  ctx.translate(540, 900); ctx.scale(r / 330, r / 330); ctx.translate(-540, -900);
  drawLeo(ctx, 540, 1560, 1.2, bruno(gt, { mouth: 0, expr: 'worry', look: [0, 0], tears: 1 })); ctx.restore();
  endCard(ctx, gt, E, { t0: END, ep: 4, next: 'Leo si sveglia… e tutto è diverso', q: 'Secondo te Fuffi tornerà?' });
});
