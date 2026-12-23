// IL GATTO DELL'OROLOGIO — Episodio 2/5 «Il bambino con gli occhiali». Verticale 1080×1920, 24 fps, 90 s (86.6 di storia + schermata finale).
// Gancio: Leo esce dalla torre ed è nel 1975. Colpo di scena: il bambino che cerca Fuffi è il nonno a 8 anni; il Cuore d'Oro dell'orologio
// è appeso al collare di Fuffi. Cliffhanger: Bruno scappa con il gatto — «chi ha fermato il tempo? Mio nonno».
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, glow, sparkle, flat, rrect, circle, ellipse, line, tone } from './draw.js';
import { drawLeo, drawCat, drawNonno } from './characters.js';
import { vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { custode, townsfolk, fountain } from './giorno_bg.js';
import { fuffiP, CHARM, goldHeart, oldPhoto, photoScene, town75, car500, towerFace, nonnoRoom, makeSeriesHUD, endCard } from './fz_bg.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const END = 86.6;
const CLUES = [21.01, 70.45];

const E = createVideo({
  DUR, timeline: 'data/timeline_fz2.json', splitAt: 999, titleUntil: 2.3, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO', 96, '#fff'], ["DELL'OROLOGIO", 84, YEL], ['EPISODIO 2', 54, '#9fe0ff']],
  hud: { clockX: 856 },
  clock: (t) => ({ time: `18:0${Math.min(9, Math.floor(t / 15))}` }),
  scenes: [
    { t: 0, label: '1975', labelCol: '#ffe08a' },
    { t: 12.6, label: 'IL BAMBINO' },
    { t: 45.9, label: 'IL CUSTODE' },
    { t: 66.7, label: "IL CUORE D'ORO", labelCol: YEL },
    { t: 76.9, label: 'IN FUGA', labelCol: '#ff9aa8' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark, screen } = E;
const txtS = (ctx, ...a) => screen(ctx, () => txt(ctx, ...a));
const markS = (ctx, ...a) => screen(ctx, () => mark(ctx, ...a));
const HUD = makeSeriesHUD(E, { ep: 2, clues: CLUES, base: 5 });

const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const bruno = (t, o = {}) => ({ t, kid: 'bruno', mouth: talk('bruno', t), blink: blinkAt(t, 17), ...o });
const cust = (t, o = {}) => ({ t, mouth: talk('custode', t), blink: blinkAt(t, 23), ...o });
const fuffi = (t, o = {}) => fuffiP(t, blinkAt(t, 41), { charm: CHARM, ...o });
const T75 = (ctx, gt, o = {}) => town75(ctx, gt, { hh: 6, mm: Math.floor(gt / 15), ...o });
const BR = photoScene('bruno', { charm: true });

/** telefono in mano: niente rete */
function phone(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.1);
  tone(c, rrect(-70, -130, 140, 260, 22), '#2a2a3a', '#1a1a28', 0, 0, 6); flat(c, rrect(-58, -112, 116, 214, 12), '#bfe6ff', 0);
  for (let i = 0; i < 4; i++) flat(c, rrect(-34 + i * 18, -20 - i * 14, 12, 20 + i * 14, 3), 'rgba(40,40,70,0.35)', 0);
  line(c, [[-44, -70], [40, 10]], 9, '#e0484a'); line(c, [[40, -70], [-44, 10]], 9, '#e0484a');
  c.restore();
}

// ======================= SCENA 1 · 1975 (0 – 12.6) · gancio
shot(0, 2.3, 'cut', (ctx, gt, lt) => {
  // la porta della torre si apre: luce, poi la città seppiata
  cam(ctx, push(lt, 2.3, 1.6, 0.15), 540, 1180, 0, 0, gt);
  T75(ctx, gt, { noFountain: true, cars: [] });
  const op = easeOut(seg(gt, 0.1, 0.9));
  ctx.save(); ctx.translate(540, 1420); glow(ctx, 0, -100, 300 * op + 40, 'rgba(255,230,160,0.9)', op);
  flat(ctx, rrect(-60, -200, 120, 200, 50), '#fff2c0', 6); ctx.restore();
  drawLeo(ctx, 540, 1440 + op * 10, 0.22 * (1 + op * 0.2), leo(gt, { expr: 'shock', mouth: 0, look: [0, 0.3] }));
});
shot(2.3, 5.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.0, 0.06), 540, 1150, 0, 0, gt);
  const cx = lerp(1500, -500, seg(gt, 2.5, 5.0));
  T75(ctx, gt, { cars: [] });
  drawLeo(ctx, 540, 1660, 0.6, leo(gt, { expr: 'shock', mouth: 0, look: [lerp(-0.8, 0.8, seg(gt, 2.5, 4.5)), 0], turn: lerp(-0.3, 0.3, seg(gt, 2.5, 4.5)) }));
  car500(ctx, cx, 1880, 1.1, '#7fc8e8', { flip: true, drive: gt * 8 });
  const k = easeBack(seg(gt, 3.76, 4.1));
  if (k > 0) txtS(ctx, '-50 ANNI', 540, 640, { size: 120, fill: YEL, sc: k, rot: -0.06 });
});
shot(5.2, 7.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.4, 540 + lt * 30, 1300, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  car500(ctx, lerp(-400, 1500, seg(gt, 5.2, 7.0)), 1760, 1.0, '#e8a03a', { drive: -gt * 8 });
  car500(ctx, 300, 1560, 0.6, '#f2e6c8', {});
});
shot(7.0, 9.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.15, 0.06), 540, 1250, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  townsfolk(ctx, lerp(150, 330, seg(gt, 7, 9.9)), 1700, 0.95, 'lady', gt, { slow: 2 });
  townsfolk(ctx, lerp(980, 780, seg(gt, 7, 9.9)), 1720, 1.0, 'man', gt, { slow: 2, flip: true });
  drawLeo(ctx, 540, 1700, 0.6, leo(gt, { expr: 'shock', mouth: 0, look: [gt < 8.4 ? -0.8 : 0.8, 0], turn: gt < 8.4 ? -0.3 : 0.3 }));
});
shot(9.9, 12.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.6, 0.06), 560, 1050, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 560, 1640, 0.9, leo(gt, { expr: gt > 11.4 ? 'neutral' : 'worry', look: [0.4, 0.6], armsFront: true, hands: [[-60, -330], [110, -380]], headTilt: gt > 11.4 ? 0.1 : 0, extra: (c) => phone(c, 120, -470, 0.9, gt) }));
});

// ======================= SCENA 2 · IL BAMBINO (12.6 – 45.9)
shot(12.6, 15.3, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.05, 0.08), 600, 1250, 0, 0, gt);
  T75(ctx, gt, { fountainX: 860 });
  drawLeo(ctx, 220, 1800, 0.62, leo(gt, { mouth: 0, look: [0.9, 0], turn: 0.4 }));
  drawLeo(ctx, 760, 1640, 0.46, bruno(gt, { mouth: 0, look: [-0.4, -0.4], hands: [[-140, -560], [140, -560]] }));
});
shot(15.3, 17.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.5, 0.08), 700, 1180, 0, 0, gt);
  T75(ctx, gt, { fountainX: 1000 });
  drawLeo(ctx, 700, 1640, 0.75, bruno(gt, { expr: 'worry', look: [-0.7, -0.3], turn: -0.3, hands: [[-110, -500], [110, -500]] }));
});
shot(17.8, 20.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 2.1, 0.06), 640, 950, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 640, 1600, 0.85, bruno(gt, { expr: 'worry', look: [0.6, -0.4], turn: 0.25, hands: [[-100, -470], [100, -470]] }));
});
shot(20.4, 21.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.5, 3.8, 0.1), 640, 1100, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 640, 1600, 0.85, bruno(gt, { expr: 'neutral', mouth: 0, look: [0, 0.1] }));
});
shot(21.9, 23.9, 'cut', (ctx, gt, lt) => {
  // stessi occhiali, stesso naso: sopra Bruno, sotto il nonno
  ctx.fillStyle = '#1a1030'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 430, 1080, 500); ctx.clip(); ctx.translate(0, -280); cam(ctx, 2.2, 640, 1110, 0, 0, gt); T75(ctx, gt, { noFountain: true }); drawLeo(ctx, 640, 1600, 0.85, bruno(gt, { mouth: 0, look: [0, 0.1] })); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 950, 1080, 500); ctx.clip(); ctx.translate(0, 240); cam(ctx, 2.2, 200, 1010, 0, 0, gt); nonnoRoom(ctx, gt, {}); drawNonno(ctx, 200, 1520, 0.8, { t: gt, mouth: 0, blink: blinkAt(gt, 13), look: [0, 0.1] }); ctx.restore();
  flat(ctx, rrect(0, 930, 1080, 20, 0), '#ffffff', 0);
  txt(ctx, '1975', 110, 510, { size: 54, fill: '#ffe08a', lw: 10 }); txt(ctx, 'OGGI', 110, 1030, { size: 54, fill: '#9fe0ff', lw: 10 });
});
shot(23.9, 25.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.3, 2.3, 0.06), 400, 960, 0, pulse(gt, 23.95, 0.3) * 0.5, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 400, 1600, 0.85, leo(gt, { expr: 'shock', look: [0.8, 0], turn: 0.3, hands: [[-200, -560], [200, -560]] }));
  markS(ctx, '!?', 650, 520, seg(gt, 24.0, 24.3));
});
shot(25.2, 27.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.3, 0.06), 540, 1200, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 300, 1720, 0.8, leo(gt, { expr: 'shock', mouth: 0, look: [0.8, 0], turn: 0.3 }));
  drawLeo(ctx, 780, 1720, 0.7, bruno(gt, { expr: 'determined', look: [-0.8, 0], turn: -0.3, hands: [[-150, -172], [110, -330]], headTilt: -0.06 }));
});
shot(27.8, 31.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.1, 1.5, 0.1), 600, 1080, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 760, 1640, 0.8, bruno(gt, { expr: 'neutral', mouth: 0, look: [-0.6, 0], turn: -0.2, hands: [[-150, -172], [150, -172]] }));
  const k = easeOut(seg(gt, 28.4, 29.0));
  oldPhoto(ctx, lerp(-200, 320, k), 980, 330, 400, -0.08, BR, { cap: '1975' });
});
shot(31.9, 35.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 2.0, 0.08), 820, 1450, 0, 0, gt);
  T75(ctx, gt, { fountainX: 860 });
  drawCat(ctx, 830, 1590, 0.42, fuffi(gt, { look: [-0.3, 0.2], tilt: 0.06, halfEye: 0.5 }));
});
shot(35.4, 38.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.06), 540, 1300, 0, 0, gt);
  T75(ctx, gt, { fountainX: 540 });
  drawCat(ctx, 540, 1590, 0.34, fuffi(gt, { look: [0, 0.2] }));
  const k = seg(gt, 35.5, 37.6);
  drawLeo(ctx, lerp(-100, 270, k), 1820, 0.62, leo(gt, { walk: k < 1 ? gt * 2.4 : NaN, mouth: 0, look: [0.8, 0], turn: 0.4 }));
  drawLeo(ctx, lerp(1180, 820, k), 1820, 0.56, bruno(gt, { walk: k < 1 ? gt * 2.4 : NaN, mouth: 0, look: [-0.8, 0], turn: -0.4 }));
});
shot(38.0, 39.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.2, 2.1, 0.06), 700, 1000, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 700, 1640, 0.85, bruno(gt, { expr: 'determined', look: [-0.8, 0.1], turn: -0.3, hands: [[-150, -172], [-60, -380]] }));
});
shot(39.2, 40.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.7, 2.1, 0.06), 380, 1000, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 380, 1640, 0.85, leo(gt, { expr: 'determined', look: [0.8, 0.1], turn: 0.3, hands: [[60, -380], [150, -172]] }));
});
shot(40.9, 42.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 2.6, 0.05), 540, 1490, 0, 0, gt);
  T75(ctx, gt, { fountainX: 540 });
  drawCat(ctx, 540, 1590, 0.6, fuffi(gt, { look: [gt > 41.6 ? -0.9 : 0, 0.1], tilt: gt > 41.6 ? -0.1 : 0 }));
});
shot(42.9, 44.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.1, 2.7, 0.05), 540, 1490, 0, 0, gt);
  T75(ctx, gt, { fountainX: 540 });
  drawCat(ctx, 540, 1590, 0.6, fuffi(gt, { look: [0.9, 0.1], tilt: 0.1 }));
});
shot(44.0, 45.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 2.8, 0.05), 540, 1490, 0, 0, gt);
  T75(ctx, gt, { fountainX: 540 });
  const y = pulse(gt, 44.2, 1.2);
  drawCat(ctx, 540, 1590, 0.6, fuffi(gt, { look: [0, -0.2], mouth: y, blink: y > 0.3 ? 1 : 0, tilt: -y * 0.15 }));
});

// ======================= SCENA 3 · IL CUSTODE (45.9 – 66.7)
shot(45.9, 47.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.5, 1.1, 0.06), 540, 1300, 0, 0, gt);
  T75(ctx, gt, { fountainX: 860 });
  const k = easeOut(seg(gt, 45.9, 47.2));
  custode(ctx, lerp(1250, 700, k), 1800 - Math.abs(Math.sin(gt * 14)) * 20 * (1 - k), 0.75, cust(gt, { hands: [[-110, -420], [110, -420]], look: [-0.6, 0] }));
  drawLeo(ctx, 260, 1820, 0.6, leo(gt, { mouth: 0, look: [0.8, 0], turn: 0.3, expr: 'shock' }));
});
shot(47.4, 50.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 2.0, 0.06), 600, 1495, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  custode(ctx, 600, 1800, 1.0, cust(gt, { hands: [[-130, -360 + Math.sin(gt * 9) * 30], [130, -360 - Math.sin(gt * 9) * 30]], look: [-0.3, 0.1] }));
});
shot(50.4, 53.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 3.6, 0.1), 650, 1440, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  custode(ctx, 620, 1800, 1.0, cust(gt, { mouth: 0, look: [0.4, 0] }));
});
shot(53.1, 57.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.9, 1.15, 0.06), 540, 1350, 0, 0, gt);
  T75(ctx, gt, { fountainX: 900 });
  const b = -Math.abs(Math.sin(gt * 9)) * 50;
  custode(ctx, 560, 1820 + b, 0.7, cust(gt, { mouth: 0, hands: [[-120, -470], [120, -470]], look: [Math.sin(gt * 3), 0] }));
  drawLeo(ctx, 230, 1820, 0.62, leo(gt, { mouth: 0, look: [0.8, 0.3], turn: 0.3 }));
  drawLeo(ctx, 870, 1820, 0.55, bruno(gt, { mouth: 0, look: [-0.8, 0.3], turn: -0.3 }));
});
shot(57.0, 60.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.7, 1.0, 0.12), 540, 900, 0, 0, gt);
  towerFace(ctx, 540, 900, 380, gt, { hh: 6, mm: 4, slot: 'empty' });
  vignette(ctx, 'rgba(20,8,30,0.5)', 1);
  const k = easeBack(seg(gt, 58.36, 58.7));
  if (k > 0) txtS(ctx, '00:00', 540, 1770, { size: 120, fill: '#ff8a96', sc: k, lw: 16 });
});
shot(60.7, 63.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.8, 0.08), 540, 1250, 0, pulse(gt, 62.3, 0.4) * 0.4, gt);
  T75(ctx, gt, { noFountain: true });
  const d = 1 - smooth(seg(gt, 61.0, 62.3));
  ctx.save(); ctx.translate(540, 1420); glow(ctx, 0, -100, 260, 'rgba(255,220,140,0.9)', d); flat(ctx, rrect(-60, -200, 120, 200, 50), d > 0.05 ? '#fff2c0' : '#4a2a20', 6); ctx.restore();
  if (d < 0.05) { const k = easeBack(seg(gt, 62.3, 62.6)); ctx.save(); ctx.translate(540, 1330); ctx.scale(k, k); line(ctx, [[-70, -70], [70, 70]], 22, '#e0484a'); line(ctx, [[70, -70], [-70, 70]], 22, '#e0484a'); ctx.restore(); }
});
shot(63.3, 66.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 2.0, 0.08), 520, 1000, 0, 0.1, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 520, 1640, 0.85, leo(gt, { expr: 'worry', look: [0.3, -0.2], hands: [[-200, -600], [200, -600]], tears: 0 }));
});

// ======================= SCENA 4 · IL CUORE D'ORO (66.7 – 76.9)
shot(66.7, 70.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 2.5, 0.12), 540, 1490, 0, 0, gt);
  T75(ctx, gt, { fountainX: 540 });
  drawCat(ctx, 540, 1590, 0.6, fuffi(gt, { look: [0, 0.4] }));
  const g = smooth(seg(gt, 67.4, 68.6)); glow(ctx, 540, 1590 - 0.6 * 80, 150, 'rgba(255,214,90,0.9)', g); sparkle(ctx, 560, 1520, 30, '#fff6c0', g * (0.6 + 0.4 * Math.sin(gt * 9)));
});
shot(70.0, 72.7, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#2a1a22'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.7, 1.0, 0.1), 540, 960, 0, 0, gt);
  drawCat(ctx, 540, 1900, 3.2, fuffi(gt, { look: [0, 0.6] }));
  glow(ctx, 540, 1900 - 3.2 * 82, 300, 'rgba(255,214,90,0.6)', 0.7);
});
shot(72.7, 76.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.2, 1.7, 0.06), 600, 1200, 0, 0.12, gt);
  T75(ctx, gt, { noFountain: true });
  // Bruno stringe Fuffi
  drawLeo(ctx, 600, 1640, 0.85, bruno(gt, { expr: 'determined', look: [-0.6, 0], turn: -0.2, armsFront: true, hands: [[-110, -340], [110, -340]], extra: (c) => drawCat(c, 0, -300, 0.7, fuffi(gt, { look: [0.6, -0.3], earsDown: 0.4 })) }));
});

// ======================= SCENA 5 · IN FUGA (76.9 – 86.6)
shot(76.9, 79.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, 1.05, 540 - lt * 40, 1250, 0, 0.1, gt);
  T75(ctx, gt, { fountainX: 900, px: lt * 0.1 });
  const k = seg(gt, 77.0, 79.4);
  drawLeo(ctx, lerp(700, -150, k), 1780, 0.6, bruno(gt, { walk: gt * 2.6, mouth: 0, flip: true, turn: -0.4, armsFront: true, hands: [[-90, -300], [90, -300]], extra: (c) => drawCat(c, 0, -230, 0.45, fuffi(gt, { look: [0.8, -0.3] })) }));
  drawLeo(ctx, 900, 1820, 0.62, leo(gt, { mouth: 0, expr: 'shock', look: [-0.9, 0], turn: -0.4, hands: [[-260, -420], [150, -172]] }));
});
shot(79.4, 81.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.2, 0.06), 540, 1300, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 400, 1820, 0.62, leo(gt, { mouth: 0, back: true }));
  custode(ctx, 700, 1820, 0.5, cust(gt, { mouth: 0, look: [-0.8, 0], hands: [[-80, -150], [80, -150]] }));
  const k = seg(gt, 79.4, 81.6); if (k < 1) drawLeo(ctx, lerp(260, 60, k), 1500, 0.25, bruno(gt, { walk: gt * 2.6, mouth: 0, flip: true }));
});
shot(81.9, END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.7, 1.6, 0.25), 540, 1000, 0, pulse(gt, 85.6, 0.4) * 0.4, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 540, 1640, 0.85, leo(gt, { mouth: 0, expr: gt > 85.5 ? 'shock' : 'worry', look: [0, 0.1] }));
  tint(ctx, `rgba(120,20,60,${0.25 * smooth(seg(gt, 85.5, 86.0))})`);
});
shot(END, DUR, 'cut', (ctx, gt, lt) => {
  cam(ctx, 2.2 + lt * 0.01, 540, 1000, 0, 0, gt);
  T75(ctx, gt, { noFountain: true });
  drawLeo(ctx, 540, 1640, 0.85, leo(gt, { mouth: 0, expr: 'shock', look: [0, 0.1] }));
  tint(ctx, 'rgba(120,20,60,0.25)');
  endCard(ctx, gt, E, { t0: END, ep: 2, next: 'Leo ha solo 6 ore per tornare a casa', q: 'Bruno ha fatto bene a scappare?' });
});
