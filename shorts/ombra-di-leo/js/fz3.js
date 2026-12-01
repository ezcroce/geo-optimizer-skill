// IL GATTO DELL'OROLOGIO — Episodio 3/5 «Sei ore». Verticale 1080×1920, 24 fps, 90 s (83.9 di storia + schermata finale).
// Gancio: 6 ore per far ripartire il tempo. Colpo di scena: Fuffi è «il gatto dell'orologio» e Leo comincia a sparire.
// Cliffhanger: arrivati alla torre, per terra c'è solo il collare di Fuffi… vuoto. Qualcuno ha rubato il Cuore.
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, glow, sparkle, flat, rrect, circle, ellipse, line, tone, fluffy, rng } from './draw.js';
import { drawLeo, drawCat } from './characters.js';
import { vignette } from './backgrounds.js';
import { schoolyard } from './backgrounds2.js';
import { createVideo, YEL } from './engine.js';
import { custode, memBubble, gear } from './giorno_bg.js';
import { bulb } from './props2.js';
import { fuffiP, CHARM, goldHeart, oldPhoto, photoScene, town75, garden75, alley, towerFace, towerInside, fadingHand, makeSeriesHUD, endCard } from './fz_bg.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const END = 83.9;
const CLUES = [34.38, 48.48];

// ora della storia (minuti dalla mezzanotte) con i salti del montaggio
const CK = [[0, 1090], [7, 1090], [13.5, 1230], [53, 1240], [58.5, 1410], [71, 1425], [75.5, 1430], [99, 1430]];
const MIN = (t) => { for (let i = 1; i < CK.length; i++) if (t < CK[i][0]) { const [a, x] = CK[i - 1], [b, y] = CK[i]; return x + (y - x) * (t - a) / (b - a); } return 1430; };
const E = createVideo({
  DUR, timeline: 'data/timeline_fz3.json', splitAt: 999, titleUntil: 2.3, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO', 96, '#fff'], ["DELL'OROLOGIO", 84, YEL], ['EPISODIO 3', 54, '#9fe0ff']],
  hud: { clockX: 856 },
  clock: (t) => { const m = Math.floor(MIN(t)); return { time: `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, red: m >= 1410, pulse: m >= 1425 }; },
  scenes: [
    { t: 0, label: '6 ORE', labelCol: '#ff9aa8' },
    { t: 13.8, label: 'IL GIARDINO' },
    { t: 41.6, label: 'HO CAPITO', labelCol: YEL },
    { t: 53.6, label: 'STO SPARENDO', labelCol: '#9fe0ff' },
    { t: 69.3, label: 'ALLA TORRE!', labelCol: '#ff9aa8' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark, screen } = E;
const txtS = (ctx, ...a) => screen(ctx, () => txt(ctx, ...a));
const markS = (ctx, ...a) => screen(ctx, () => mark(ctx, ...a));
const HUD = makeSeriesHUD(E, { ep: 3, clues: CLUES, base: 7 });

const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const bruno = (t, o = {}) => ({ t, kid: 'bruno', mouth: talk('bruno', t), blink: blinkAt(t, 17), ...o });
const cust = (t, o = {}) => ({ t, mouth: talk('custode', t), blink: blinkAt(t, 23), ...o });
const fuffi = (t, o = {}) => fuffiP(t, blinkAt(t, 41), { charm: CHARM, ...o });
const G = (ctx, gt, n = 0.45) => { garden75(ctx, gt, { n }); if (n > 0.8) tint(ctx, 'rgba(20,20,70,0.32)'); };
/** erba alta in primo piano (copre le gambe: i bambini sembrano seduti) */
function grassFront(ctx, y, n = 0.5) {
  ctx.fillStyle = n > 0.5 ? '#2f5a44' : '#4a8a4a'; ctx.fillRect(-600, y, 2400, 1400);
  for (let i = 0; i < 30; i++) tone(ctx, fluffy(-500 + i * 100, y, 70, 46, 7, 0.2, i), n > 0.5 ? '#3a6a50' : '#57a057', n > 0.5 ? '#2a5040' : '#3f7f40', 0, -6, 4);
}
/** cuoricini delle fusa */
function purr(ctx, x, y, t, a = 1) {
  for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = a * Math.sin(k * Math.PI); ctx.font = '60px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ff8fb1'; ctx.fillText('♥', x + Math.sin(k * 6 + i) * 30, y - k * 160); ctx.restore(); }
}

// ======================= SCENA 1 · 6 ORE (0 – 13.8) · gancio
shot(0, 2.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.05, 540 - lt * 60, 1250, 0, 0.12, gt);
  town75(ctx, gt, { n: 0.35, hh: 6, mm: 10, px: lt * 0.12, noFountain: true });
  const k = seg(gt, 0, 2.6);
  drawLeo(ctx, lerp(820, 120, k), 1780, 0.6, bruno(gt, { walk: gt * 2.6, mouth: 0, flip: true, turn: -0.4, armsFront: true, hands: [[-100, -320], [100, -320]], extra: (c) => drawCat(c, 0, -280, 0.6, fuffi(gt, { look: [0.8, -0.3] })) }));
});
shot(2.6, 5.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 2.0, 0.08), 540, 1080, 0, 0, gt);
  town75(ctx, gt, { n: 0.35, hh: 6, mm: 10, noFountain: true });
  drawLeo(ctx, 540, 1640, 0.85, leo(gt, { mouth: 0, expr: 'determined', look: [0, 0.1], hands: [[-150, -172], [120, -400]] }));
  const k = easeBack(seg(gt, 4.06, 4.4));
  if (k > 0) txtS(ctx, '6 ORE', 540, 560, { size: 150, fill: '#ff8a96', sc: k, rot: -0.05, lw: 18 });
});
shot(5.9, 8.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.1, 540, 1250, 0, 0.1, gt);
  town75(ctx, gt, { n: 0.4, hh: 6, mm: 30, px: lt * 0.25, noFountain: true });
  drawLeo(ctx, 540, 1780, 0.62, leo(gt, { walk: gt * 2.5, mouth: 0, look: [0.8, -0.2], turn: 0.4, hands: [[-150, -172], [150, -520]] }));
});
shot(8.6, 9.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.2, 1.2, 0.06), 700, 1300, 0, 0, gt);
  G(ctx, gt, 0.4);
  drawLeo(ctx, 760, 1780, 0.62, leo(gt, { mouth: 0, look: [-0.8, -0.2], turn: -0.4, expr: 'worry' }));
});
shot(9.8, 10.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.1, 540, 1250, 0, 0, gt);
  schoolyard(ctx, gt, { cloudy: true });
  tint(ctx, 'rgba(120,60,90,0.3)');
  drawLeo(ctx, 400, 1760, 0.62, leo(gt, { mouth: 0, look: [0.8, -0.2], turn: 0.4, expr: 'worry' }));
});
shot(10.5, 13.8, 'cut', (ctx, gt, lt) => {
  // timelapse: il cielo si scurisce, l'orologio della torre corre
  cam(ctx, push(lt, 3.3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  const n = lerp(0.4, 0.75, seg(gt, 10.5, 13.8)), m = Math.floor(MIN(gt));
  town75(ctx, gt, { n, hh: Math.floor(m / 60), mm: m % 60, noFountain: true });
  drawLeo(ctx, 540, 1720, 0.62, leo(gt, { mouth: 0, expr: 'worry', look: [0, 0.5], slump: 1, hands: [[-90, -60], [90, -60]] }));
});

// ======================= SCENA 2 · IL GIARDINO (13.8 – 41.6)
shot(13.8, 17.3, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 1.05, 0.06), 540, 1250, 0, 0, gt);
  G(ctx, gt, 0.55);
  const sh = pulse(gt, 16.3, 0.6) * Math.sin(gt * 40) * 10;
  ctx.save(); ctx.translate(sh, 0); tone(ctx, fluffy(860, 1300, 160, 110, 10, 0.12, 2), '#357a46', '#2a5a3a', 0, -10, 5); ctx.restore();
  drawLeo(ctx, lerp(150, 420, seg(gt, 13.8, 16.0)), 1800, 0.62, leo(gt, { walk: gt < 16 ? gt * 1.6 : undefined, mouth: 0, look: [0.8, 0], turn: 0.4, expr: gt > 16.4 ? 'shock' : 'neutral' }));
  markS(ctx, '?', 860, 980, seg(gt, 16.5, 16.8));
});
shot(17.3, 20.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.8, 0.06), 460, 1260, 0, 0, gt);
  G(ctx, gt, 0.55);
  drawLeo(ctx, 420, 1700, 0.85, leo(gt, { expr: 'worry', look: [0.8, 0.1], turn: 0.3 }));
  tone(ctx, fluffy(900, 1340, 220, 160, 10, 0.12, 2), '#357a46', '#2a5a3a', 0, -10, 5);
});
shot(20.6, 23.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.8, 0.06), 640, 1290, 0, 0, gt);
  G(ctx, gt, 0.55);
  drawLeo(ctx, 640, 1720, 0.85, bruno(gt, { expr: 'worry', look: [-0.8, 0.1], turn: -0.3, armsFront: true, hands: [[-110, -340], [110, -340]], extra: (c) => drawCat(c, 0, -300, 0.7, fuffi(gt, { look: [-0.6, -0.3] })) }));
  grassFront(ctx, 1560, 0.55);
});
shot(23.7, 27.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.8, 0.06), 440, 1260, 0, 0, gt);
  G(ctx, gt, 0.55);
  drawLeo(ctx, 440, 1700 + smooth(seg(gt, 26.0, 26.9)) * 120, 0.85, leo(gt, { expr: 'happy', look: [0.8, 0.2], turn: 0.3, headTilt: 0.06 }));
  grassFront(ctx, 1600, 0.55);
});
shot(27.0, 31.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.6, 1.15, 0.06), 540, 1200, 0, 0, gt);
  G(ctx, gt, 0.72);
  drawLeo(ctx, 300, 1900, 0.75, leo(gt, { mouth: 0, look: [0.7, 0.4], turn: 0.3, expr: 'happy' }));
  drawLeo(ctx, 790, 1900, 0.7, bruno(gt, { mouth: 0, look: [-0.7, 0.4], turn: -0.3, expr: 'happy' }));
  drawCat(ctx, 540, 1640, 0.5, fuffi(gt, { look: [0, 0], halfEye: 0.6, blink: 0.7, wag: 0.2 }));
  purr(ctx, 600, 1240, gt, smooth(seg(gt, 29.4, 30.0)));
  grassFront(ctx, 1640, 0.6);
});
shot(31.6, 37.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.6, 1.9, 0.06), 640, 1360, 0, 0, gt);
  G(ctx, gt, 0.72);
  drawLeo(ctx, 640, 1800, 0.85, bruno(gt, { expr: 'worry', look: [-0.5, -0.2], turn: -0.2 }));
  grassFront(ctx, 1640, 0.6);
  screen(ctx, () => memBubble(ctx, 300, 540, 230, easeBack(seg(gt, 33.4, 33.9)), gt, (c) => { c.save(); c.translate(-540, -800); c.scale(1, 1); towerInside(c, gt, { speed: 0.8 }); drawCat(c, 540, 1010, 0.8, fuffiP(gt, 0, { look: [0, 0.2] })); c.restore(); }));
});
shot(37.2, 41.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.4, 2.0, 0.06), 600, 1360, 0, 0, gt);
  G(ctx, gt, 0.72);
  drawLeo(ctx, 600, 1800, 0.85, bruno(gt, { expr: 'worry', look: [0.3, 0.6], headTilt: 0.08, tears: smooth(seg(gt, 40.0, 40.8)) }));
  grassFront(ctx, 1640, 0.6);
});

// ======================= SCENA 3 · HO CAPITO (41.6 – 53.6)
shot(41.6, 44.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.9, 0.06), 460, 1360, 0, 0, gt);
  G(ctx, gt, 0.72);
  drawLeo(ctx, 460, 1800, 0.85, leo(gt, { mouth: 0, expr: 'shock', look: [-0.3, -0.6], turn: -0.1 }));
  grassFront(ctx, 1640, 0.6);
  screen(ctx, () => bulb(ctx, 800, 560, 1.1, seg(gt, 43.0, 43.4), gt));
});
// la linea del tempo: Fuffi corre da 1975 a oggi
shot(44.0, 49.4, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1a1030'; ctx.fillRect(0, 0, 1080, 1920);
  const R = rng(5); for (let i = 0; i < 50; i++) { ctx.fillStyle = 'rgba(255,250,230,0.5)'; ctx.fill(circle(R() * 1080, R() * 1920, 2)); }
  ctx.save(); ctx.setLineDash([24, 18]); line(ctx, [[120, 1080], [960, 1080]], 10, '#ffd84a'); ctx.restore();
  const years = ['1975', '1985', '1995', '2005', '2015', 'OGGI'];
  years.forEach((y, i) => { const x = 120 + i * 168; flat(ctx, circle(x, 1080, 16), '#ffd84a', 5); txtS(ctx, y, x, 1170, { size: 44, fill: i === 5 ? '#9fe0ff' : '#ffffff', lw: 9 }); });
  oldPhoto(ctx, 180, 760, 240, 290, -0.06, photoScene('bruno'), { cap: '1975' });
  const k = seg(gt, 44.6, 48.4);
  oldPhoto(ctx, 900, 760, 240, 290, 0.06, photoScene('leo'), { cap: 'OGGI', sepia: 0 });
  if (k < 1) drawCat(ctx, lerp(150, 880, k), 1066, 0.36, { ...fuffiP(gt, 0), run: gt * 2.4 });
  else drawCat(ctx, 880, 1066, 0.36, fuffiP(gt, 0, { look: [0, 0.2] }));
  const a = easeBack(seg(gt, 47.06, 47.4)); if (a > 0) txtS(ctx, '50 ANNI', 540, 560, { size: 110, fill: YEL, sc: a, rot: -0.05 });
});
shot(49.4, 53.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.2, 1.5, 0.06), 520, 1400, 0, 0, gt);
  G(ctx, gt, 0.72);
  drawLeo(ctx, 400, 1800, 0.85, leo(gt, { expr: 'happy', look: [0.7, 0.4], turn: 0.3 }));
  drawCat(ctx, 760, 1680, 0.62, fuffi(gt, { look: [-0.8, -0.4], tilt: pulse(gt, 52.4, 0.8) * 0.25 }));
  grassFront(ctx, 1640, 0.6);
});

// ======================= SCENA 4 · STO SPARENDO (53.6 – 69.3)
shot(53.6, 55.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.9, 0.06), 460, 1360, 0, 0, gt);
  G(ctx, gt, 0.85);
  drawLeo(ctx, 460, 1800, 0.85, leo(gt, { mouth: 0, expr: 'neutral', look: [0.2, 0.9], headTilt: 0.1 }));
  grassFront(ctx, 1640, 0.65);
});
shot(55.4, 58.8, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#2a3a4a'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 3.4, 1.0, 0.08), 540, 980, 0, 0, gt);
  G(ctx, gt, 0.85); tint(ctx, 'rgba(20,20,60,0.35)');
  fadingHand(ctx, 540, 1000, 1.5, gt, smooth(seg(gt, 55.6, 57.6)) * 0.85);
});
shot(58.8, 60.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.3, 1.5, 0.06), 640, 1300, 0, 0, gt);
  G(ctx, gt, 0.85);
  const up = easeBack(seg(gt, 58.9, 59.4));
  custode(ctx, 760, 1900 - up * 240, 0.9, cust(gt, { mouth: 0, look: [-0.6, 0], hands: [[-110, -360], [110, -360]] }));
  tone(ctx, fluffy(760, 1700, 260, 140, 10, 0.12, 4), '#357a46', '#2a5a3a', 0, -10, 5);
  grassFront(ctx, 1760, 0.65);
});
shot(60.1, 62.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 2.2, 0.06), 680, 1420, 0, 0, gt);
  G(ctx, gt, 0.85);
  custode(ctx, 700, 1800, 1.0, cust(gt, { look: [-0.6, 0.1], hands: [[-110, -300], [140, -420]] }));
});
shot(62.6, 65.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.25, 0.06), 540, 1250, 0, 0, gt);
  G(ctx, gt, 0.9);
  const fl = 0.45 + 0.4 * Math.abs(Math.sin(gt * 9)) * (gt > 64.1 ? 1 : 0.4);
  ctx.save(); ctx.globalAlpha = gt > 63.5 ? fl : 1; drawLeo(ctx, 300, 1820, 0.7, leo(gt, { mouth: 0, expr: 'worry', look: [0.3, 0.6] })); ctx.restore();
  drawLeo(ctx, 760, 1820, 0.62, bruno(gt, { mouth: 0, expr: 'shock', look: [-0.8, 0], turn: -0.3 }));
  grassFront(ctx, 1700, 0.7);
});
shot(65.5, 69.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.8, 1.6, 0.06), 600, 1300, 0, 0, gt);
  G(ctx, gt, 0.9);
  const up = gt > 68.1;
  drawLeo(ctx, 640, 1700, 0.85, bruno(gt, { expr: 'determined', look: [-0.6, 0], turn: -0.2, hands: up ? [[-150, -172], [160, -700]] : [[-150, -172], [150, -172]], armsFront: false }));
  drawCat(ctx, 300, 1720, 0.45, fuffi(gt, { look: [0.8, -0.4] }));
  grassFront(ctx, 1640, 0.7);
});

// ======================= SCENA 5 · ALLA TORRE! (69.3 – 83.9)
shot(69.3, 72.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.0, 0.1), 540, 1200, 0, 0.12, gt);
  alley(ctx, gt, { lamp: 1 });
  const k = seg(gt, 69.3, 72.0);
  drawCat(ctx, lerp(500, 560, k), lerp(1500, 1250, k), lerp(0.4, 0.2, k), { ...fuffiP(gt, 0), run: gt * 2.6 });
  drawLeo(ctx, lerp(380, 470, k), lerp(2050, 1500, k), lerp(0.8, 0.35, k), leo(gt, { back: true, walk: gt * 2.6, mouth: 0 }));
  drawLeo(ctx, lerp(720, 620, k), lerp(2000, 1480, k), lerp(0.72, 0.32, k), bruno(gt, { back: true, walk: gt * 2.6 + 0.3, mouth: 0 }));
});
shot(72.0, 75.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.12), 540, 1000, 0, 0, gt);
  const m = Math.floor(MIN(gt));
  town75(ctx, gt, { n: 0.95, hh: 23, mm: m % 60, noFountain: true });
  // (indizio nascosto: un'ombra sul tetto con un luccichio)
  ctx.save(); ctx.translate(900, 1010); ctx.fillStyle = '#16122a'; ctx.fill(ellipse(0, 0, 34, 22)); ctx.fill(circle(28, -18, 18)); flat(ctx, circle(40, -12, 4), '#ffd84a', 0); ctx.restore();
  tint(ctx, 'rgba(20,20,70,0.3)');
  const k = easeBack(seg(gt, 74.0, 74.4));
  if (k > 0) txtS(ctx, '-10 MINUTI', 540, 560, { size: 100, fill: '#ff8a96', sc: k, rot: -0.05 });
});
shot(75.6, 79.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.9, 1.4, 0.06), 540, 1250, 0, 0, gt);
  town75(ctx, gt, { n: 0.95, hh: 23, mm: 50, noFountain: true });
  tint(ctx, 'rgba(20,20,70,0.3)');
  const k = easeOut(seg(gt, 75.6, 76.8)), pant = Math.sin(gt * 8) * 6;
  drawLeo(ctx, lerp(-80, 330, k), 1800 + pant, 0.62, leo(gt, { mouth: 0, expr: 'worry', look: [0.6, -0.2], turn: 0.3, slump: 0.6 }));
  drawLeo(ctx, lerp(1160, 760, k), 1800 - pant, 0.56, bruno(gt, { mouth: 0, expr: 'worry', look: [-0.6, 0.2], turn: -0.3, slump: 0.6 }));
  // il collare per terra, davanti alla porta
  if (gt > 77.6) { const g = pulse(gt, 77.6, 1.4); ctx.save(); ctx.translate(560, 1600); ctx.scale(0.5, 0.5); flat(ctx, ellipse(0, 0, 70, 30), '#8a4a2a', 6); flat(ctx, ellipse(0, 0, 50, 18), '#3a2a3a', 0); ctx.restore(); glow(ctx, 560, 1600, 120, 'rgba(255,240,200,0.5)', g); }
  markS(ctx, '!', 540, 1100, seg(gt, 78.6, 78.9));
});
shot(79.5, 81.6, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a3050'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.1, 1.0, 0.15), 540, 1050, 0, pulse(gt, 80.85, 0.3) * 0.3, gt);
  town75(ctx, gt, { n: 1, noTower: true, noFountain: true, poster: false });
  ctx.save(); ctx.translate(540, 1200); ctx.scale(3.2, 3.2);
  flat(ctx, ellipse(0, 0, 90, 38), '#8a4a2a', 6); flat(ctx, ellipse(0, -2, 66, 22), '#5a4a6a', 0);
  line(ctx, [[0, 30], [0, 48]], 4, '#e0a020'); ctx.lineWidth = 4; ctx.strokeStyle = '#e0a020'; ctx.beginPath(); ctx.arc(0, 56, 8, 0, TAU); ctx.stroke();
  ctx.restore();
  tint(ctx, 'rgba(20,20,70,0.35)');
  const k = easeBack(seg(gt, 80.85, 81.2)); if (k > 0) txtS(ctx, 'VUOTO!', 540, 760, { size: 130, fill: '#ff8a96', sc: k, rot: -0.06 });
});
shot(81.6, END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.5, 0.08), 540, 1100, 0, pulse(gt, 82.95, 0.3) * 0.4, gt);
  town75(ctx, gt, { n: 0.95, hh: 23, mm: 50, noFountain: true });
  tint(ctx, 'rgba(20,20,70,0.3)');
  drawLeo(ctx, 330, 1740, 0.75, leo(gt, { mouth: 0, expr: 'shock', look: [0.5, 0.4], turn: 0.2 }));
  drawLeo(ctx, 760, 1740, 0.68, bruno(gt, { mouth: 0, expr: 'shock', look: [-0.5, 0.4], turn: -0.2 }));
});
shot(END, DUR, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.6 + lt * 0.01, 540, 1100, 0, 0, gt);
  town75(ctx, gt, { n: 0.95, hh: 23, mm: 51, noFountain: true });
  tint(ctx, 'rgba(20,20,70,0.3)');
  drawLeo(ctx, 330, 1740, 0.75, leo(gt, { mouth: 0, expr: 'shock', look: [0.5, 0.4], turn: 0.2 }));
  drawLeo(ctx, 760, 1740, 0.68, bruno(gt, { mouth: 0, expr: 'shock', look: [-0.5, 0.4], turn: -0.2 }));
  endCard(ctx, gt, E, { t0: END, ep: 3, next: 'Mancano 10 minuti a mezzanotte…', q: 'Secondo te chi è il ladro?' });
});
