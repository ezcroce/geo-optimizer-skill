// L'OMBRA DI LEO — PARTE 2 · se vince A: "L'Ombra legata". Verticale 1080x1920, 24 fps.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeInOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow } from './draw.js';
import { drawLeo, drawOmbra, drawNonna, lantern, SHADOW } from './characters.js';
import { room, kitchen, garden, kidDrawing, X0, X1, Y0, Y1, vgrad } from './backgrounds.js';
import { classroom, schoolDesk, schoolyard } from './backgrounds2.js';
import { cup, lightThread } from './props.js';
import { schoolNote, polaroid, bulb, tripodCamera, whisper } from './props2.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL, BLU } from './engine.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 91.6;
export const meta = { DUR, FPS };
const E = createVideo({
  DUR, timeline: 'data/timeline_p2a.json', splitAt: 80.2, titleUntil: 2.4,
  title: [['AVETE SCELTO', 92, '#fff'], ['A: LA LUCE', 124, YEL]],
  scenes: [
    { t: 0, label: 'HAI SCELTO A', time: '00:00', labelCol: YEL },
    { t: 8.9, label: 'AMICA', time: '07:30', icon: 'sun' },
    { t: 15.2, label: 'IDEE', time: '09:00' },
    { t: 26.3, label: 'RICREAZIONE', time: '10:30', icon: 'sun' },
    { t: 30.8, label: 'NON SI GIRA', time: '10:45', icon: 'sun' },
    { t: 38.5, label: 'TUTTI GUARDANO', time: '11:00', icon: 'sun' },
    { t: 48.2, label: 'LA NONNA', time: '16:30' },
    { t: 58.6, label: 'LA FOTO', time: '20:00', icon: 'moon' },
    { t: 65.8, label: '09:59', time: '09:59', red: true, pulse: true, sub: 'FOTO ALLE 10:00', subCol: '#ffd0d6' },
    { t: 72.9, label: 'SCEGLI', time: '09:59', red: true, pulse: true, noChime: true },
  ],
});
export const CHIMES = E.CHIMES;
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, mouthAt, blinkAt, txt, tint, screen, blackSparks, mark } = E;

// ------------------------------------------------------------------ helper
/** ombra proiettata a terra. sq<0 verso lo spettatore, sq>0 dietro; con sq<0, sk>0 = verso destra */
const gShadow = (ctx, x, y, sc, pose, sq, sk, o = {}) => drawOmbra(ctx, x, y, sc, pose, { squashY: sq, skewX: sk, eyes: 0, alpha: 0.85, ...o });
/** gocciolina di sudore */
function sweat(ctx, x, y, s, t, a = 1) {
  if (a <= 0) return; const dy = (t * 0.8 % 1) * 30;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y + dy); ctx.scale(s, s);
  const d = new Path2D(); d.moveTo(0, -30); d.quadraticCurveTo(22, 4, 0, 18); d.quadraticCurveTo(-22, 4, 0, -30); flat(ctx, d, '#9fdcff', 4, '#4a8fc0');
  ctx.fillStyle = '#fff'; ctx.fill(ellipse(-5, 0, 4, 7)); ctx.restore();
}
function kitchenTable(ctx, y = 1540) {
  tone(ctx, rrect(-200, y, 1480, 60, 18), '#c9874f', '#a86a38', 0, -10, 6);
  tone(ctx, rrect(-160, y + 60, 1400, 500, 0), '#b8773f', '#9a5f2f', 0, 0, 6);
}
/** filo di luce che lega l'ombra ai piedi di Leo (anellino luminoso attorno alle scarpe) */
function footThread(ctx, x, y, sc, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  glow(ctx, x, y - 10 * sc, 150 * sc, 'rgba(255,220,120,0.7)', 0.6);
  ctx.lineWidth = 6 * sc; ctx.strokeStyle = 'rgba(255,236,160,0.95)'; ctx.beginPath(); ctx.ellipse(x, y - 8 * sc, 120 * sc, 22 * sc, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < 4; i++) { const a2 = t * 2 + i / 4 * TAU; sparkle(ctx, x + Math.cos(a2) * 120 * sc, y - 8 * sc + Math.sin(a2) * 22 * sc, 12 * sc, '#fff3b0', 0.8); }
  ctx.restore();
}
const KIDP = (kid, t, seed, o = {}) => ({ kid, t, blink: blinkAt(t, seed), ...o });

// ======================= SCENA 0 · HAI SCELTO A (0 – 8.9) · giardino a mezzanotte
shot(0, 2.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.5, 0.1), 540, 1080, 0, 0, gt);
  garden(ctx, gt, { moonX: 820, moonY: 420 });
  const lit = easeOut(seg(gt, 0.3, 0.9));
  tint(ctx, `rgba(8,4,30,${0.3 * (1 - lit)})`);
  lantern(ctx, 540, 900, 1.5, lit, gt);
  // il filo di luce scende verso terra a spirale
  const k = smooth(seg(gt, 0.8, 2.4));
  if (k > 0) { ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,236,160,0.95)'; ctx.lineCap = 'round'; glow(ctx, 540, 1500, 300, 'rgba(255,220,120,0.6)', k);
    ctx.beginPath(); for (let i = 0; i <= 60 * k; i++) { const u = i / 60; ctx.lineTo(540 + Math.sin(u * 12 + gt * 3) * 90 * (1 - u * 0.5), 1230 + u * 560); } ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 8; i++) sparkle(ctx, 540 + Math.cos(i + gt) * 260, 1160 + Math.sin(i * 1.7 + gt) * 220, 18, '#ffe9a0', lit);
});
// l'ombra si sdraia ai piedi di Leo e il filo di luce la lega
shot(2.6, 5.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.12), 600, 1300, 0, 0, gt);
  const k = easeInOut(seg(gt, 2.9, 4.3));
  const leoP = { t: gt, expr: 'happy', mouth: talk('leo', gt), blink: blinkAt(gt, 2), look: [0.6, 0.5], turn: 0.3, hands: [[-150, -172], [150, -172]] };
  garden(ctx, gt, { moonX: 860, moonY: 380, floorShadow: (c) => {
    const ax = lerp(800, 470, k), sq = lerp(1, -0.45, k), sk = lerp(0, -1.3, k);
    drawOmbra(c, ax, 1700, 0.8, { t: gt, turn: 0.4, flip: true, hands: [[-150, -172], [150, -172]] }, { squashY: Math.abs(sq) < 0.04 ? 0.04 : sq, skewX: sk, eyes: 1, smile: 1 - k * 0.3 });
  } });
  drawLeo(ctx, 470, 1700, 0.8, { ...leoP, noGroundShadow: true });
  footThread(ctx, 470, 1700, 0.8, gt, smooth(seg(gt, 4.0, 4.6)));
  if (k > 0.1 && k < 0.95) blackSparks(ctx, 600, 1500, 200, 8, gt, 4, Math.sin(k * Math.PI) * 0.6, '#ffe9a0');
});
shot(5.3, 8.9, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.75, 0.12), 520, 1020, 0, 0, gt);
  garden(ctx, gt, { moonX: 860, moonY: 520, floorShadow: (c) => drawOmbra(c, 520, 1760, 1.0, { t: gt, flip: true }, { squashY: -0.45, skewX: -1.3, eyes: 1 }) });
  const worry = smooth(seg(gt, 5.0, 5.5));
  drawLeo(ctx, 520, 1760, 1.0, { t: gt, expr: worry > 0.5 ? 'worry' : 'happy', mouth: talk('leo', gt), blink: blinkAt(gt, 3), look: [0, 0], headTilt: 0.03 * Math.sin(gt * 1.3), noGroundShadow: true });
  mark(ctx, '!', 820, 760, seg(gt, 7.6, 7.9), 0.15, '#ff8a96');
});

// ======================= SCENA 1 · AMICA (8.9 – 15.2) · cameretta di mattina
shot(8.9, 11.9, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.12), 560, 1240, 0, 0, gt);
  const up = Math.sin(clamp((gt - 9.2) / 2.4) * Math.PI);
  const pose = { t: gt, expr: 'happy', blink: blinkAt(gt, 4), look: [0.5, -0.3], mouth: up > 0.5 ? 0.3 : 0, hands: [[lerp(-150, -170, up), lerp(-172, -660, up)], [lerp(150, 170, up), lerp(-172, -660, up)]], headTilt: up * 0.08 };
  room(ctx, gt, { day: true, night: 0, noBed: true, wallShadow: (c) => drawOmbra(c, 780, 1420, 1.08, { ...pose, mouth: 0 }, { skewX: -0.06, eyes: 1, smile: up }) });
  drawLeo(ctx, 430, 1760, 0.95, pose);
  lightThread(ctx, 430, 1752, 780, 1418, gt, 0.6, 5);
});
shot(11.9, 15.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.65, 0.1), 600, 1010, 0, 0, gt);
  const idea = seg(gt, 13.95, 14.3);
  const sp = { t: gt, turn: -0.2, hands: [[-150, -172], [idea > 0 ? 70 : 150, idea > 0 ? -680 : -172]], headTilt: -0.05 };
  room(ctx, gt, { day: true, night: 0, noBed: true, wallShadow: (c) => drawOmbra(c, 800, 1420, 1.12, sp, { skewX: -0.06, eyes: 1, smile: 0.4 + 0.6 * idea }) });
  bulb(ctx, 640, 700, 0.8, idea, gt);
  drawLeo(ctx, 420, 1760, 1.0, { t: gt, expr: idea > 0.5 ? 'happy' : 'neutral', mouth: idea > 0.5 ? 0.35 : 0, blink: blinkAt(gt, 5), look: [0.8, -0.4], turn: 0.35, hands: [[-150, -172], [140, -330]], armsFront: true });
});

// ======================= SCENA 2 · IDEE (15.2 – 26.3) · in classe
shot(15.2, 19.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.4, 1.45, 0.08), 640, 1260, 0, 0, gt);
  classroom(ctx, gt, { clockH: 9, clockM: 5 });
  const m = mouthAt('ombra', gt);
  drawOmbra(ctx, 870, 1880, 0.95, { t: gt, turn: -0.5, headTilt: -0.18, hands: [[-80, -540], [150, -172]] }, { eyes: 1, smile: 0.5 });
  whisper(ctx, 760, 1310, gt, m * 1.6, -1);
  const fun = seg(gt, 18.4, 18.8);
  drawLeo(ctx, 540, 1900, 1.0, { t: gt, expr: fun > 0.5 ? 'happy' : 'neutral', mouth: fun * 0.5, blink: blinkAt(gt, 6), look: [0.9, -0.1], turn: 0.25, headTilt: 0.06, hands: [[-150, -330], [130, -330]], armsFront: true });
  schoolDesk(ctx, 540, 1600, 1.25);
  kidDrawing(ctx, 470, 1570, 1.2, -0.05, 'rocket', gt);
  if (fun > 0) sparkle(ctx, 300, 1180, 30 * Math.sin(fun * Math.PI), '#ffe27a');
});
shot(19.6, 22.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.1), 540, 960, 0.02, 0, gt);
  ctx.fillStyle = vgrad(ctx, 0, 1920, [[0, '#f2c48a'], [1, '#d8a46a']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  for (let i = 0; i < 14; i++) line(ctx, [[X0, 100 + i * 150 + Math.sin(i) * 20], [X1, 120 + i * 150]], 4, 'rgba(160,100,50,0.25)');
  kidDrawing(ctx, 540, 960, 4.2, -0.03, 'rocket', gt);
  // ali di farfalla che compaiono attorno al razzo
  const wk = [easeBack(seg(gt, 20.0, 20.6)), easeBack(seg(gt, 20.7, 21.3))];
  for (const [q, k] of [[-1, wk[0]], [1, wk[1]]]) {
    if (k <= 0) continue;
    ctx.save(); ctx.translate(540 + q * 90, 960); ctx.scale(q * k, k);
    tone(ctx, blob([[0, -20], [170, -230], [250, -120], [190, 10], [0, 20]], 0.6), '#ff9ac0', '#e06a96', 0, 0, 6);
    tone(ctx, blob([[0, 20], [170, 60], [190, 190], [80, 210], [0, 60]], 0.6), '#b28cff', '#8f6add', 0, 0, 6);
    for (const [x, y, r] of [[140, -120, 26], [190, -60, 16], [120, 120, 20]]) flat(ctx, circle(x, y, r), '#fff3a0', 4);
    ctx.restore();
  }
  const pk = seg(gt, 19.8, 21.4), px = 540 + Math.cos(pk * 9) * 260, py = 900 + Math.sin(pk * 7) * 180;
  ctx.save(); ctx.translate(px, py); tone(ctx, circle(40, 40, 70), '#ffd9bd', '#efb08f', 6, 6, 6); ctx.restore();
  ctx.save(); ctx.translate(px, py); ctx.rotate(-0.6); tone(ctx, rrect(-16, -260, 32, 250, 12), '#ffcf3a', '#e0a020', 6, 0, 5); tone(ctx, blob([[-16, -12], [16, -12], [0, 22]], 0.2), '#ffd9a0', '#e8b880', 0, 0, 5); ctx.restore();
  // la mano-ombra indica dall'alto
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 90; ctx.strokeStyle = SHADOW; ctx.beginPath(); ctx.moveTo(1300, -200); ctx.quadraticCurveTo(1000, 300, lerp(1000, 860, smooth(seg(gt, 19.8, 20.4))), 560); ctx.stroke(); ctx.restore();
  if (gt > 21.5) for (let i = 0; i < 7; i++) sparkle(ctx, 540 + Math.cos(i * 0.9 + gt) * 380, 960 + Math.sin(i * 1.3) * 420, 30, '#ffe27a', Math.sin(seg(gt, 21.5 + i * 0.1, 22.5 + i * 0.1) * Math.PI));
});
shot(22.8, 26.3, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 1.15, 0.08), 540, 1250, 0, 0, gt);
  classroom(ctx, gt, { clockH: 9, clockM: 40, noDesks: true });
  drawOmbra(ctx, 790, 1640, 0.9, { t: gt, turn: -0.3, hands: [[-150, -172], [120, -620]] }, { eyes: 1, smile: 1, alpha: 0.9 });
  drawLeo(ctx, 520, 1680, 0.9, { t: gt, expr: 'happy', mouth: 0.3, blink: blinkAt(gt, 7), look: [0, -0.1], turn: 0, hands: [[-190, -300], [190, -300]], armsFront: true, extra: (c) => kidDrawing(c, 0, -290, 1.7, 0.03, 'rocket', gt) });
  // ali sul disegno tenuto in mano
  ctx.save(); ctx.translate(520, 1680 - 290 * 0.9); for (const q of [-1, 1]) { ctx.save(); ctx.scale(q * 0.38, 0.38); tone(ctx, blob([[30, -20], [170, -230], [250, -120], [190, 10], [30, 20]], 0.6), '#ff9ac0', '#e06a96', 0, 0, 6); ctx.restore(); } ctx.restore();
  drawLeo(ctx, 170, 2050, 0.95, KIDP('sofia', gt, 31, { back: true, hands: [[-150, -172], [150, -172]] }));
  drawLeo(ctx, 920, 2060, 0.95, KIDP('gio', gt, 32, { back: true, hands: [[-150, -172], [150, -560 + Math.sin(gt * 9) * 30]] }));
  for (let i = 0; i < 6; i++) sparkle(ctx, 520 + Math.cos(i + gt * 1.2) * 330, 1100 + Math.sin(i * 1.7 + gt) * 200, 26, '#ffe27a', 0.5 + 0.5 * Math.sin(gt * 4 + i));
});

// ======================= SCENA 3 · RICREAZIONE (26.3 – 30.8) · cortile, sole a sinistra
const SK = 1.5, SQ = -0.33;    // sole a sinistra: ombre lunghe verso destra (e verso lo spettatore)
shot(26.3, 28.5, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.02), 540, 1260, 0, 0, gt);
  schoolyard(ctx, gt, { sunX: 160, sunY: 300 });
  const kids = [
    ['gio', 150, 1640, { bounce: -Math.abs(Math.sin(gt * 6)) * 60, hands: [[-170, -560], [170, -560]], expr: 'happy', mouth: 0.4 }],
    ['marta', 820, 1610, { walk: gt * 1.4, turn: -0.5, expr: 'happy' }],
    ['tommaso', 1010, 1700, { turn: -0.3, expr: 'happy', mouth: 0.25 }],
    ['sofia', 560, 1760, { turn: 0.4, look: [0.6, 0], expr: 'neutral' }],
  ];
  for (const [kid, x, y, o] of kids) gShadow(ctx, x, y, 0.55, KIDP(kid, gt, x, o), SQ, SK);
  gShadow(ctx, 370, 1730, 0.55, { t: gt }, SQ, SK, { eyes: 0.8, alpha: 1 });
  drawLeo(ctx, 370, 1730, 0.55, { t: gt, expr: 'happy', blink: blinkAt(gt, 8), turn: 0.3, noGroundShadow: true });
  for (const [kid, x, y, o] of kids.sort((a, b) => a[2] - b[2])) drawLeo(ctx, x, y, 0.55, { ...KIDP(kid, gt, x, o), noGroundShadow: true });
});
shot(28.5, 30.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.75, 0.1), 540, 1150, 0, 0, gt);
  schoolyard(ctx, gt, { sunX: -200, sunY: 300 });
  const q = seg(gt, 29.5, 29.8);
  drawLeo(ctx, 540, 1860, 1.0, KIDP('sofia', gt, 33, { expr: q > 0 ? 'worry' : 'neutral', look: [0.4, 0.9], headTilt: 0.12 * q, hands: [[-150, -172], [60, -540]] }));
  mark(ctx, '?', 830, 800, q);
});

// ======================= SCENA 4 · NON SI GIRA (30.8 – 38.5) · il sole si muove, l'ombra di Leo no
shot(30.8, 34.0, 'whoosh', (ctx, gt, lt) => {
  const k = smooth(seg(gt, 31.2, 33.8));
  cam(ctx, push(lt, 3.2, 1.0, 0.05), 540, 1300, 0, 0, gt);
  schoolyard(ctx, gt, { sunX: lerp(-60, 1140, k), sunY: 330 - Math.sin(k * Math.PI) * 140 });
  const sk = lerp(1.7, -1.7, k), sq = -0.42 + Math.sin(k * Math.PI) * 0.14;
  const row = [['sofia', 150], ['gio', 390], [null, 640], ['marta', 900]];
  for (const [kid, x] of row) gShadow(ctx, x, 1720, 0.6, kid ? KIDP(kid, gt, x) : { t: gt }, kid ? sq : -0.42, kid ? sk : 1.7, kid ? {} : { eyes: 1, alpha: 1 });
  for (const [kid, x] of row) drawLeo(ctx, x, 1720, 0.6, kid ? { ...KIDP(kid, gt, x, { look: [0, -0.6] }), noGroundShadow: true } : { t: gt, expr: 'worry', blink: blinkAt(gt, 9), look: [0, 0.6], noGroundShadow: true });
});
shot(34.0, 36.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.6, 0.08), 650, 1830, 0, 0, gt);
  schoolyard(ctx, gt, { sunX: 1100, sunY: 300 });
  const sw = Math.sin((gt - 34) * 2.2);
  gShadow(ctx, 330, 1720, 0.6, KIDP('sofia', gt, 34), -0.4, sw * 1.6);
  gShadow(ctx, 700, 1720, 0.6, { t: gt }, -0.4, 1.6, { eyes: 1, alpha: 1 });
  drawLeo(ctx, 330, 1720, 0.6, { ...KIDP('sofia', gt, 34), noGroundShadow: true });
  drawLeo(ctx, 700, 1720, 0.6, { t: gt, blink: blinkAt(gt, 10), expr: 'worry', noGroundShadow: true });
  footThread(ctx, 700, 1720, 0.6, gt, 0.5 + 0.5 * pulse(gt, 35.3, 0.6));
});
shot(36.3, 38.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.4, 0.08), 560, 1250, 0, 0, gt);
  schoolyard(ctx, gt, { sunX: 1100, sunY: 300 });
  const pt = easeOut(seg(gt, 36.5, 36.9));
  gShadow(ctx, 330, 1760, 0.75, KIDP('sofia', gt, 35), -0.33, -1.5);
  gShadow(ctx, 760, 1760, 0.75, { t: gt }, -0.33, 1.5, { eyes: 1, alpha: 1 });
  drawLeo(ctx, 330, 1760, 0.75, { ...KIDP('sofia', gt, 35, { expr: 'shock', mouth: 0.3, look: [0.7, 0.8], turn: 0.4, hands: [[-150, -172], [lerp(150, 260, pt), lerp(-172, -250, pt)]] }), noGroundShadow: true });
  drawLeo(ctx, 760, 1760, 0.75, { t: gt, expr: 'worry', blink: blinkAt(gt, 11), look: [-0.8, 0.3], turn: -0.35, hands: [[-60, -330], [60, -330]], armsFront: true, noGroundShadow: true });
  sweat(ctx, 900, 1230, 1, gt, seg(gt, 37.0, 37.3));
});

// ======================= SCENA 5 · TUTTI GUARDANO (38.5 – 48.2)
shot(38.5, 42.1, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.05, 0.14), 540, 1300, lerp(0, 0.03, lt / 3.6), 0, gt);
  schoolyard(ctx, gt, { sunX: 1100, sunY: 280 });
  const ring = [['sofia', 160, 1580, 0.5], ['tommaso', 900, 1570, -0.5], ['gio', 80, 1880, 0.6], ['marta', 1000, 1890, -0.6]];
  for (const [kid, x, y, tn] of ring) gShadow(ctx, x, y, 0.55, KIDP(kid, gt, x), -0.3, -1.4);
  gShadow(ctx, 540, 1730, 0.6, { t: gt }, -0.33, 1.4, { eyes: 1, alpha: 1 });
  const all = [...ring.map(r => ['k', ...r]), ['leo', null, 540, 1730, 0]].sort((a, b) => a[3] - b[3]);
  for (const [w, kid, x, y, tn] of all) {
    if (w === 'leo') { drawLeo(ctx, 540, 1730, 0.6, { t: gt, expr: 'worry', blink: blinkAt(gt, 12), look: [Math.sin(gt * 2), 0.2], hands: [[-60, -330], [60, -330]], armsFront: true, noGroundShadow: true }); continue; }
    const pt = smooth(seg(gt, 38.9 + Math.abs(x - 540) / 2000, 39.4 + Math.abs(x - 540) / 2000));
    drawLeo(ctx, x, y, 0.55, { ...KIDP(kid, gt, x, { expr: 'shock', mouth: 0.3, turn: tn, look: [Math.sign(-tn) * -0.8, 0.5], hands: [[-150, -172], [lerp(150, (540 - x) * 0.6, pt), lerp(-172, -330, pt)]] }), flip: tn < 0, noGroundShadow: true });
  }
  mark(ctx, '!', 250, 1080, seg(gt, 39.2, 39.5), -0.15); mark(ctx, '?', 860, 1060, seg(gt, 39.6, 39.9)); mark(ctx, '!', 980, 1500, seg(gt, 40.4, 40.7), 0.2, '#ff8a96');
});
shot(42.1, 45.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 2.2, 0.1), 560, 1160, 0, 0, gt);
  schoolyard(ctx, gt, { sunX: 1100, sunY: 280 });
  tint(ctx, 'rgba(30,15,60,0.35)');
  const sad = smooth(seg(gt, 42.4, 43.4)), fade = smooth(seg(gt, 44.6, 45.4));
  drawOmbra(ctx, 560, 1760, 1.0, { t: gt, turn: -0.15, headTilt: 0.1 * sad, slump: sad * 0.6, blink: blinkAt(gt, 13) }, { eyes: 1, sad, alpha: 1 - fade * 0.5 });
  whisper(ctx, 560, 1300, gt, mouthAt('ombra', gt) * 1.2, 1);
});
shot(45.7, 48.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.5, 0.08), 600, 1160, 0, pulse(gt, 45.9, 0.3) * 0.4, gt);
  schoolyard(ctx, gt, { sunX: 1100, sunY: 280 });
  const back = smooth(seg(gt, 46.2, 46.9));
  drawOmbra(ctx, 790, 1760, 0.95, { t: gt, turn: -0.4, flip: true, hands: [[-150, -172], [150, -172]] }, { eyes: 1, sad: 0.8 * (1 - back), smile: back, alpha: 0.35 + 0.65 * back });
  drawLeo(ctx, 400, 1760, 0.95, { t: gt, expr: 'determined', mouth: talk('leo', gt), blink: blinkAt(gt, 14), look: [0.9, 0], turn: 0.45, hands: [[-150, -172], [lerp(150, 300, smooth(seg(gt, 45.8, 46.2))), -380]] });
  if (back > 0) for (let i = 0; i < 6; i++) sparkle(ctx, 600 + Math.cos(i + gt) * 300, 1200 + Math.sin(i * 1.7) * 260, 22, '#fff3b0', back * (0.5 + 0.5 * Math.sin(gt * 5 + i)));
});

// ======================= SCENA 6 · LA NONNA (48.2 – 58.6) · cucina, pomeriggio
shot(48.2, 51.3, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.2), 540, 1240, 0, 0, gt);
  kitchen(ctx, gt, { clockH: 16, clockM: 30, sky: 'day' });
  drawNonna(ctx, 770, 1800, 0.95, { t: gt, expr: 'happy', mouth: talk('nonna', gt), blink: blinkAt(gt, 15), look: [-0.6, 0.1], turn: -0.3, armsFront: true, hands: [[-110, -470], [150, -320]], extra: (c) => lantern(c, -110, -480, 0.55, 0, gt) });
  drawLeo(ctx, 300, 1790, 0.85, { t: gt, expr: 'worry', blink: blinkAt(gt, 16), look: [0.7, 0], turn: 0.35, hands: [[-10, -300], [130, -300]], armsFront: true, noGroundShadow: true });
  kitchenTable(ctx, 1540);
  cup(ctx, 360, 1550, 0.75, gt);
});
// disegno sul tavolo: spostando la lanterna, l'ombra cambia lato
shot(51.3, 54.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.0, 0.06), 540, 960, 0, 0, gt);
  ctx.fillStyle = vgrad(ctx, 0, 1920, [[0, '#c9874f'], [1, '#a86a38']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.save(); ctx.translate(540, 960); ctx.rotate(-0.03);
  ctx.fillStyle = 'rgba(40,20,10,0.3)'; ctx.fill(rrect(-372, -452, 760, 920, 16));
  tone(ctx, rrect(-380, -460, 760, 920, 16), '#fffaf0', '#efe6d4', 0, -8, 6);
  const k = smooth(seg(gt, 51.7, 53.6)), lx = lerp(-260, 260, k);
  // omino
  const fx = 0, fy = 250;
  ctx.save(); ctx.translate(0, 330); ctx.scale(1.7, 1.7); ctx.translate(0, -250);
  const ang = Math.atan2(fy - (-150), fx - lx);       // l'ombra punta lontano dalla lanterna
  ctx.save(); ctx.translate(fx, fy); ctx.globalAlpha = 0.85; ctx.fillStyle = SHADOW; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(26 + Math.cos(ang - 1.5708) * 0 + (fx - lx) * 0.5, 120); ctx.lineTo(-26 + (fx - lx) * 0.5, 120); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.globalAlpha = 1; ctx.fill(ellipse(-8 + (fx - lx) * 0.42, 100, 8, 5)); ctx.fill(ellipse(14 + (fx - lx) * 0.42, 100, 8, 5)); ctx.restore();
  ctx.lineCap = 'round'; ctx.strokeStyle = '#2a3a8a'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(0, 60, 40, 0, TAU); ctx.moveTo(0, 100); ctx.lineTo(0, 190); ctx.moveTo(-50, 140); ctx.lineTo(50, 140); ctx.moveTo(0, 190); ctx.lineTo(-30, 250); ctx.moveTo(0, 190); ctx.lineTo(30, 250); ctx.stroke();
  line(ctx, [[-30, 25], [-12, 5], [6, 25], [24, 5]], 8, '#26222e');
  ctx.restore();
  lantern(ctx, lx, -300, 0.9, 0.55, gt);
  // freccia del movimento
  ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#e8303f'; ctx.lineWidth = 8; ctx.setLineDash([22, 18]); ctx.beginPath(); ctx.moveTo(-260, -360); ctx.quadraticCurveTo(0, -430, 260, -360); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#e8303f'; ctx.fill(blob([[262, -390], [300, -352], [250, -340]], 0.1)); ctx.restore();
  ctx.restore();
  // mano della Nonna sulla lanterna
  ctx.save(); ctx.translate(540 + lx, 960 - 300 - 60); tone(ctx, rrect(-60, -700, 120, 660, 50), '#79b394', '#5a9176', 8, 0, 6); tone(ctx, circle(0, -20, 52), '#f6cfb2', '#e0a989', 5, 5, 6); ctx.restore();
});
shot(54.6, 58.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.8, 0.1), 700, 1150, 0, 0, gt);
  kitchen(ctx, gt, { clockH: 16, clockM: 35, sky: 'day' });
  const up = easeBack(seg(gt, 56.6, 57.0));
  drawNonna(ctx, 720, 1800, 0.95, { t: gt, expr: 'neutral', mouth: talk('nonna', gt), blink: blinkAt(gt, 15), look: [-0.2, 0], turn: -0.15, armsFront: true, hands: [[-150, -460], [lerp(150, 170, up), lerp(-320, -640, up)]], extra: (c) => lantern(c, -150, -470, 0.55, 0, gt) });
  kitchenTable(ctx, 1540);
  const b = easeBack(seg(gt, 57.4, 57.75));
  if (b > 0) { ctx.save(); ctx.translate(860, 900); ctx.scale(b, b); ctx.rotate(0.12); flat(ctx, rrect(-120, -60, 240, 120, 40), YEL, 7); txt(ctx, '×1', 0, 30, { size: 90, lw: 10 }); ctx.restore(); }
});

// ======================= SCENA 7 · LA FOTO (58.6 – 65.8) · sera, l'avviso della scuola
shot(58.6, 62.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.0, 0.1), 540, 960, 0, 0, gt);
  room(ctx, gt, { night: 0.6 });
  tint(ctx, 'rgba(15,8,40,0.5)');
  schoolNote(ctx, 540, 980, 1.35, -0.04, gt, seg(gt, 60.7, 61.5));
});
shot(62.0, 64.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.55, 0.1), 560, 1080, 0, 0, gt);
  room(ctx, gt, { night: 0.65, noBed: true, wallShadow: (c) => drawOmbra(c, 800, 1420, 1.1, { t: gt, turn: -0.2, headTilt: 0.06, slump: 0.6 }, { skewX: -0.06, eyes: 1, sad: 0.7 }) });
  drawLeo(ctx, 430, 1760, 1.0, { t: gt, expr: 'worry', blink: blinkAt(gt, 17), look: [0, 0.7], hands: [[-120, -360], [120, -360]], armsFront: true, slump: 0.4, extra: (c) => schoolNote(c, 0, -400, 0.42, 0.05, gt, 1) });
});
shot(64.3, 65.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.5, 1.0, 0.1), 540, 960, 0, 0, gt);
  room(ctx, gt, { night: 0.7 }); tint(ctx, 'rgba(15,8,40,0.55)');
  polaroid(ctx, 540, 900, 1.6, 0.04 + Math.sin(gt * 20) * 0.01 * pulse(gt, 65.0, 0.4), (c) => {
    c.fillStyle = vgrad(c, -200, 200, [[0, '#7fc8ff'], [0.55, '#d8f0ff'], [0.56, '#f0d8b8'], [1, '#e0b890']]); c.fillRect(-200, -200, 400, 400);
    const xs = [-150, -75, 0, 75, 150];
    xs.forEach((x, i) => { gShadow(c, x, 120, 0.13, i === 4 ? { t: gt } : KIDP(['sofia', 'tommaso', 'gio', 'marta'][i], gt, i), i === 4 ? -0.4 : 0.25, i === 4 ? -0.1 : 0.6, i === 4 ? { eyes: 1, alpha: 1 } : {}); });
    xs.forEach((x, i) => drawLeo(c, x, 120, 0.13, i === 4 ? { t: gt, expr: 'happy', noGroundShadow: true } : { ...KIDP(['sofia', 'tommaso', 'gio', 'marta'][i], gt, i, { expr: 'happy' }), noGroundShadow: true }));
    c.lineWidth = 6; c.strokeStyle = '#e8303f'; c.beginPath(); c.ellipse(150, 160, 50, 34, 0, 0, TAU * smooth(seg(gt, 64.6, 65.2))); c.stroke();
  }, 'Foto di classe');
});

// ======================= SCENA 8 · 09:59 (65.8 – 72.9) · tutti in fila per la foto
const ROW = [['sofia', 170], ['tommaso', 360], ['gio', 550], ['marta', 740], [null, 930]];
function photoRow(ctx, gt, sc = 0.55, y = 1640) {
  for (const [kid, x] of ROW) gShadow(ctx, x, y, sc, kid ? KIDP(kid, gt, x) : { t: gt }, kid ? 0.3 : -0.42, kid ? 0.6 : -0.15, kid ? {} : { eyes: 1, alpha: 1 });
  for (const [kid, x] of ROW) drawLeo(ctx, x, y, sc, kid ? { ...KIDP(kid, gt, x, { expr: 'happy', mouth: 0.15 }), noGroundShadow: true } : { t: gt, expr: 'worry', blink: blinkAt(gt, 18), look: [0, 0.6], hands: [[-60, -330], [60, -330]], armsFront: true, noGroundShadow: true });
}
shot(65.8, 68.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.05, 0.06), 560, 1320, 0, 0, gt);
  schoolyard(ctx, gt, { sunX: 540, sunY: 2600 });
  glow(ctx, 540, 2200, 1400, 'rgba(255,240,180,0.35)');
  photoRow(ctx, gt);
  tripodCamera(ctx, 940, 2250, 1.1, pulse(gt, 67.0, 0.25) * 0.4);
});
shot(68.6, 71.0, 'cut', (ctx, gt, lt) => {
  const z = lerp(1.7, 2.6, easeInOut(seg(gt, 69.6, 70.9)));
  cam(ctx, z, lerp(560, 900, easeInOut(seg(gt, 69.6, 70.9))), 1640, 0, 0, gt);
  schoolyard(ctx, gt, { sunX: 540, sunY: 2600 });
  photoRow(ctx, gt);
});
shot(71.0, 72.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.9, 0.14), 540, 1020, 0, 0.05, gt);
  schoolyard(ctx, gt, { sunX: 540, sunY: 2600 });
  drawLeo(ctx, 540, 1780, 1.0, { t: gt, expr: 'worry', blink: blinkAt(gt, 19), look: [-0.4, 0.5], backpack: true, hands: [[-190, -330], [150, -172]], armsFront: true, extra: (c) => lantern(c, -190, -330, 0.5, 0, gt) });
  sweat(ctx, 780, 1080, 1.1, gt, 1);
});

// ======================= SCENA 9 · SCEGLI (72.9 – 91.6)
shot(72.9, 80.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 7.3, 1.85, 0.12), 540, 1000, 0, 0, gt);
  schoolyard(ctx, gt, { sunX: 540, sunY: 2600 });
  drawOmbra(ctx, 540, 1780, 1.0, { t: gt, flip: true }, { squashY: -0.42, skewX: -0.15, eyes: 1, alpha: 1 });
  drawLeo(ctx, 540, 1780, 1.0, { t: gt, expr: 'determined', mouth: talk('leo', gt), blink: blinkAt(gt, 20), look: [0, 0], hands: [[-190, -330], [150, -172]], armsFront: true, noGroundShadow: true, extra: (c) => lantern(c, -190, -330, 0.5, 0, gt) });
});
function panelTruth(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe38a'); g.addColorStop(1, '#ffb347'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.translate(x + w / 2, y + h * 0.62); ctx.rotate(gt * 0.15); for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -90); ctx.lineTo(900, 90); ctx.fill(); } ctx.restore();
  const fx = x + w / 2, fy = y + h - 120;
  ctx.fillStyle = 'rgba(160,90,20,0.25)'; ctx.fill(ellipse(fx, fy, 230, 30));
  drawOmbra(ctx, fx + 95, fy, 0.5, { t: gt, turn: -0.3, flip: true, hands: [[-150, -172], [170, -560 + Math.sin(gt * 9) * 40]] }, { eyes: 1, smile: 1 });
  drawLeo(ctx, fx - 80, fy, 0.5, { t: gt, expr: 'happy', mouth: 0.3, blink: blinkAt(gt, 21), turn: 0.2, hands: [[-170, -560 + Math.sin(gt * 9 + 1) * 40], [150, -172]], noGroundShadow: true });
  lightThread(ctx, fx - 80, fy - 6, fx + 95, fy - 6, gt, 1, 6);
  // compagni di spalle, stupiti
  drawLeo(ctx, x + 90, y + h + 170, 0.5, KIDP('sofia', gt, 41, { back: true, hands: [[-150, -172], [170, -560]] }));
  drawLeo(ctx, x + w - 80, y + h + 180, 0.5, KIDP('gio', gt, 42, { back: true }));
  for (let i = 0; i < 5; i++) sparkle(ctx, x + 60 + i * 100, y + 420 + Math.sin(gt * 3 + i) * 30, 20, '#fff', 0.6 + 0.4 * Math.sin(gt * 5 + i));
  txt(ctx, '!', x + 150, y + 470, { size: 90, fill: '#ff8a96', rot: -0.2, sc: 0.8 + 0.1 * Math.sin(gt * 6) });
}
function panelLantern(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2f7a'); g.addColorStop(0.55, '#4f8fe0'); g.addColorStop(1, '#9fe0ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const fx = x + w / 2 - 40, fy = y + h - 120;
  const ph = (Math.sin(gt * 1.4) + 1) / 2;     // la lanterna passa da un lato all'altro: l'ombra la segue al contrario
  const lx = lerp(-150, 150, ph);
  ctx.fillStyle = 'rgba(20,40,90,0.25)'; ctx.fill(ellipse(fx, fy, 200, 28));
  drawOmbra(ctx, fx, fy, 0.55, { t: gt, flip: true }, { squashY: -0.35, skewX: lerp(1.6, -1.6, ph) * 0.8, eyes: 1, smile: 1, alpha: 1 });
  drawLeo(ctx, fx, fy, 0.55, { t: gt, expr: 'happy', mouth: 0.2, blink: blinkAt(gt, 22), look: [lx / 150, -0.6], noGroundShadow: true, hands: [[-150, -172], [lx + 20, -640]], extra: (c) => lantern(c, lx + 20, -650, 0.75, 1, gt) });
  ctx.save(); ctx.translate(x + w - 90, y + 440); ctx.rotate(0.12); flat(ctx, rrect(-70, -40, 140, 80, 30), YEL, 6); txt(ctx, '×1', 0, 24, { size: 60, lw: 8 }); ctx.restore();
}
E.choiceShot(80.2, { A: { label: 'LA VERITÀ', panel: panelTruth }, B: { label: 'LA LANTERNA', panel: panelLantern }, abAt: 80.8, commentsAt: 81.8, finalAt: 84.6 });
