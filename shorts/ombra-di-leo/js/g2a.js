// IL GIORNO CHE NON VOLEVA ARRIVARE — PARTE 2 · se vince A: "La chiave d'oro". Verticale 1080x1920, 24 fps.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeInOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow } from './draw.js';
import { drawLeo, drawCat, FUFFI } from './characters.js';
import { X0, X1, Y0, Y1, vgrad } from './backgrounds.js';
import { evenSky, clockTower, piazza, gearPanel, gear, townsfolk, goldKey, fountain, rewindFx } from './giorno_bg.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL, BLU } from './engine.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 81.8;
export const meta = { DUR, FPS };
const SPLIT = 70.85;

// orologio: 20:59 → 21:00 (dong) → 21:01 → poi all'indietro (rosso) verso le 20:00
const KF = [[0, 59], [15.3, 60], [29, 61], [36.2, 61], [40, 58], [47.8, 54], [55.2, 51], [61.2, 49], [SPLIT, 47]];
const minAt = (t) => { if (t >= KF[KF.length - 1][0]) return KF[KF.length - 1][1]; for (let i = 1; i < KF.length; i++) if (t < KF[i][0]) { const [a, ma] = KF[i - 1], [b, mb] = KF[i]; return ma + (mb - ma) * (t - a) / (b - a); } return 47; };
const REV = 36.2;
const fmt = (m) => `${20 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

const E = createVideo({
  DUR, timeline: 'data/timeline_g2a.json', splitAt: SPLIT, titleUntil: 2.5,
  title: [['AVETE SCELTO', 92, '#fff'], ['A: LA CHIAVE', 120, YEL]],
  hud: { clockX: 860 },
  clock: (t) => { const m = t < REV ? Math.floor(minAt(t)) : Math.ceil(minAt(t)); return { time: fmt(m), red: t >= REV || m === 59, pulse: t >= REV }; },
  scenes: [
    { t: 0, label: 'HAI SCELTO A', time: '20:59', labelCol: YEL },
    { t: 6.3, label: 'LA CHIAVE', time: '20:59' },
    { t: 13.4, label: 'DONG!', time: '21:00', labelCol: YEL },
    { t: 26.8, label: 'TUTTI SVEGLI', time: '21:01' },
    { t: 32.8, label: 'AL CONTRARIO', time: '21:01', labelCol: '#ff8a96' },
    { t: 39.4, label: 'RIAVVOLGI', time: '20:58', labelCol: BLU },
    { t: 47.8, label: 'DA CAPO?', time: '20:54', labelCol: '#ff8a96' },
    { t: 55.2, label: 'BLOCCATA', time: '20:51' },
    { t: 60.0, label: 'SCEGLI', time: '20:49' },
  ],
});
export const CHIMES = E.CHIMES;
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark } = E;

// lancette della torre: avanti fino a 21:01, poi girano all'indietro (veloci durante il riavvolgimento)
// (la lancetta dei minuti fa giri interi all'indietro durante il riavvolgimento; l'ora resta sulle 8)
const spinAt = (t) => t < REV ? 0 : (Math.min(t, 47.8) - REV) * 7 + Math.max(0, t - 47.8) * 2.5;
const tw = (t, o = {}) => { const b = minAt(t), sp = spinAt(t); return { hh: b >= 60 && sp === 0 ? 9 : 8, mm: (((b - sp) % 60) + 60) % 60, light: t < 6.3 ? 0.15 : 1, ...o }; };
const fuffi = (t, o = {}) => ({ ...FUFFI, t, mouth: talk('fuffi', t, 1.1), blink: blinkAt(t, 41), ...o });
const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const RIM = 1750;
function fountainClose(ctx, gt, o = {}) {
  piazza(ctx, gt, { n: 0.85, ...tw(gt), noFountain: true, lamps: true, px: o.px || 0 });
  ctx.save(); ctx.translate(540, RIM + 60); ctx.scale(1.9, 1.9); ctx.translate(-540, -1700); fountain(ctx, 540, 1700, 1, gt, { frozen: gt > 20.9 && gt < REV ? 0 : 1 }); ctx.restore();
}
const keyHand = (gt, g = 1) => (c) => goldKey(c, 250, -830, 0.7, -1.1, gt, g);
/** gelato/piccione/signora: 0 = fermi, poi si muovono; "rev" = all'indietro */
const WAKE = 20.9;

// ======================= SCENA 0 · HAI SCELTO A (0 – 6.3)
shot(0, 2.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.55, 0.08), 540, 1520, 0, 0, gt);
  fountainClose(ctx, gt);
  drawLeo(ctx, 540, 2150, 0.95, leo(gt, { expr: 'determined', look: [0.5, -0.6], hands: [[-150, -172], [235, -760]], extra: keyHand(gt) }));
});
shot(2.6, 4.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 3.0, 0.08), 540, 780, 0, 0, gt);
  piazza(ctx, gt, { n: 0.8, ...tw(gt, { light: 0.4 + smooth(seg(gt, 2.8, 3.6)) * 0.6 }), noFountain: true, lamps: false });
  for (let i = 0; i < 6; i++) sparkle(ctx, 540 + Math.cos(i + gt * 2) * 170, 780 + Math.sin(i * 1.7 + gt) * 170, 20, '#ffd27a', 0.5 + 0.5 * Math.sin(gt * 5 + i));
});
shot(4.4, 6.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.7, 0.1), 540, 1380, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { mm: 59 - (gt - 4.4) * 30 }), noFountain: true, px: 0.1 });
  drawLeo(ctx, 540, 1960, 0.9, leo(gt, { expr: 'shock', mouth: 0.3, look: [0, -0.9], headTilt: -0.06 }));
  rewindFx(ctx, gt, smooth(seg(gt, 4.7, 5.0)) * 0.7);
});

// ======================= SCENA 1 · LA CHIAVE (6.3 – 13.4)
shot(6.3, 9.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.9, 0.08), 470, 1080, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: 1 }), noFountain: true, lamps: false });
  const k = easeInOut(seg(gt, 7.0, 8.4));
  goldKey(ctx, lerp(380, 520, k), lerp(1150, 1040, k), 0.45, -0.2 + k * 0.2, gt, 1 - k * 0.5);
  drawLeo(ctx, 330, 1480, 0.62, leo(gt, { back: true, headTilt: 0.1, hands: [[-150, -172], [lerp(150, 260, k), lerp(-400, -560, k)]] }));
  drawCat(ctx, 330 + 62, 1480 - 0.62 * 400, 0.3, fuffi(gt, { look: [0.4, -0.4] }));
});
shot(9.0, 13.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.4, 1.0, 0.1), 600, 960, 0, 0.3 * pulse(gt, 10.7, 0.4), gt);
  const turn = smooth(seg(gt, 11.2, 12.2));
  gearPanel(ctx, gt, { speed: 0.04 + turn * 0.6, missingGlow: 1 - smooth(seg(gt, 10.3, 10.8)) });
  const kin = easeOut(seg(gt, 9.0, 9.6)), tr = smooth(seg(gt, 10.3, 11.0));
  if (tr < 1) { ctx.save(); ctx.globalAlpha = 1 - tr; goldKey(ctx, 620 + lerp(-40, 0, kin), lerp(1700, 1000, kin), 0.9 * (1 - tr * 0.5), -1.57 + gt * 0.3 * tr, gt, 1); ctx.restore(); }
  if (tr > 0) { ctx.save(); ctx.translate(620, 1000); ctx.scale(tr, tr); ctx.translate(-620, -1000); gear(ctx, 620, 1000, 128, 11, gt * (0.04 + turn * 0.6) * -1.3); ctx.restore(); }
  const fl = pulse(gt, 9.3, 0.6) + pulse(gt, 10.4, 0.6);
  if (fl > 0) { glow(ctx, 620, 1000, 500, 'rgba(255,240,170,0.95)', fl); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; sparkle(ctx, 620 + Math.cos(a) * 240 * (1 + fl * 0.3), 1000 + Math.sin(a) * 240, 26, '#fff3a0', fl); } }
});

// ======================= SCENA 2 · DONG! (13.4 – 26.8)
function dongRings(ctx, x, y, gt, ats) {
  for (const a of ats) { const k = (gt - a) / 1.4; if (k < 0 || k > 1) continue; ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineWidth = 16 * (1 - k) + 4; ctx.strokeStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(x, y, 120 + k * 700, 0, TAU); ctx.stroke(); ctx.restore(); }
}
shot(13.4, 17.0, 'whoosh', (ctx, gt, lt) => {
  const sh = pulse(gt, 14.6, 0.4) + pulse(gt, 15.3, 0.4);
  cam(ctx, push(lt, 3.6, 0.95, 0.06), 540, 1500, 0, sh * 0.35, gt);
  evenSky(ctx, gt, 0.75, 2300, { moonX: 1000, moonY: 0 });
  clockTower(ctx, 540, 2200, 2.0, gt, tw(gt));
  ctx.fillStyle = vgrad(ctx, 2150, 2700, [[0, '#6a5a8a'], [1, '#3e3460']]); ctx.fillRect(X0 - 400, 2150, X1 - X0 + 800, 700);
  dongRings(ctx, 540, 920, gt, [14.6, 15.3, 16.0]);
  drawLeo(ctx, 430, 2260, 0.55, leo(gt, { back: true, headTilt: -0.05 }));
  drawCat(ctx, 640, 2260, 0.42, fuffi(gt, { look: [-0.3, -0.8], wag: 0.6 }));
});
shot(17.0, 19.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 3.0, 0.08), 540, 780, 0, 0.2 * pulse(gt, 18.6, 0.4), gt);
  piazza(ctx, gt, { n: 0.75, ...tw(gt), noFountain: true, lamps: false });
  dongRings(ctx, 540, 780, gt, [16.8, 18.6]);
  for (let i = 0; i < 8; i++) sparkle(ctx, 540 + Math.cos(i * 0.8 + gt) * 180, 780 + Math.sin(i * 0.8 + gt) * 180, 22, '#fff3a0', 0.5 + 0.5 * Math.sin(gt * 6 + i));
});
const wakeK = (gt) => smooth(seg(gt, WAKE - 0.4, WAKE + 0.6));
function wideFolk(ctx, gt, dir = 1, k = 1) {
  // dir 1 = avanti, -1 = all'indietro
  const lt = gt - WAKE, z = 1 - k;
  townsfolk(ctx, 250 + dir * Math.max(0, lt) * 40 * k, 1660, 0.5, 'lady', gt, { zzz: z, walk: k > 0 ? gt * 0.8 * dir : undefined, flip: dir < 0 });
  townsfolk(ctx, 1000, 1620, 0.42, 'man', gt, { zzz: z });
  townsfolk(ctx, 620, 1700, 1.0, 'kid', gt, { zzz: z, scoop: dir > 0 ? 0 : -40 });
  townsfolk(ctx, 820 + Math.max(0, lt) * 160 * k * dir, 1050 - Math.max(0, lt) * 60 * k * dir, 0.55, 'pigeon', gt, { zzz: z, flap: k, flip: dir < 0 });
}
shot(19.9, 22.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 0.95, 0.06), 560, 1250, 0, 0, gt);
  piazza(ctx, gt, { n: 0.6, ...tw(gt), noFountain: true });
  wideFolk(ctx, gt, 1, wakeK(gt));
  drawLeo(ctx, 420, 1860, 0.5, leo(gt, { expr: 'happy', look: [0.5, -0.4] }));
  drawCat(ctx, 260, 1870, 0.38, fuffi(gt, { look: [0.6, -0.3], wag: 0.5 }));
});
shot(22.0, 24.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 2.2, 0.08), 560, 1640, 0, 0, gt);
  fountainClose(ctx, gt, { px: 0.05 });
  drawCat(ctx, 560, RIM - 20, 0.5, fuffi(gt, { look: [-0.5, 0], wag: 1, tilt: Math.sin(gt * 3) * 0.06 }));
  for (let i = 0; i < 6; i++) sparkle(ctx, 560 + Math.cos(i * 1.1 + gt) * 200, 1500 + Math.sin(i * 1.9 + gt) * 120, 18, '#fff3a0', 0.5 + 0.5 * Math.sin(gt * 5 + i));
});
shot(24.9, 26.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.5, 0.06), 540, 1330, 0, 0, gt);
  piazza(ctx, gt, { n: 0.6, ...tw(gt), noFountain: true, px: 0.15 });
  const b = -Math.abs(Math.sin(gt * 6)) * 80;
  drawLeo(ctx, 540, 1900, 0.85, leo(gt, { expr: 'happy', bounce: b, hands: [[-200, -640], [200, -640]], tuftKick: Math.sin(gt * 12) * 0.2 }));
  const R = rng(4); for (let i = 0; i < 26; i++) { const x = R() * 1080, y = ((R() * 1400 + gt * 400) % 1600) + 300, c = ['#ffd84a', '#ff8fb1', '#7fd8ff', '#8fe38f'][i % 4]; ctx.save(); ctx.translate(x, y); ctx.rotate(gt * 4 + i); flat(ctx, rrect(-10, -5, 20, 10, 3), c, 0); ctx.restore(); }
});

// ======================= SCENA 3 · TUTTI SVEGLI (26.8 – 32.8)
shot(26.8, 29.2, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.7, 0.08), 620, 1300, 0, 0, gt);
  piazza(ctx, gt, { n: 0.6, ...tw(gt), noFountain: true, px: 0.3 });
  townsfolk(ctx, 620, 1700, 1.0, 'kid', gt, { zzz: 0, scoop: 60 * easeOut(seg(gt, 27.5, 28.0)) });
  if (gt > 28.0) for (let i = 0; i < 6; i++) sparkle(ctx, 620 + 82 + Math.cos(i + gt * 3) * 90, 1700 - 400 + Math.sin(i * 1.7 + gt * 3) * 60, 18, '#fff3a0', pulse(gt, 28.0, 0.8));
  mark(ctx, '!', 860, 1060, seg(gt, 28.7, 29.0), 0.12, '#ff8fb1');
});
shot(29.2, 32.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.1, 0.05), 540, 1380, 0, 0, gt);
  piazza(ctx, gt, { n: 0.62, ...tw(gt), noFountain: true });
  const k = (gt - 29.2) / 3.6;
  townsfolk(ctx, lerp(300, 1250, k), lerp(1150, 500, k) + Math.sin(gt * 6) * 20, 0.75, 'pigeon', gt, { flap: 1 });
  drawLeo(ctx, 420, 1900, 0.62, leo(gt, { expr: 'happy', look: [lerp(-0.2, 0.9, k), -0.9], headTilt: -0.08, hands: [[-150, -172], [200, -640]] }));
  drawCat(ctx, 660, 1900, 0.45, fuffi(gt, { look: [lerp(-0.2, 0.9, k), -1], wag: 0.4 }));
});

// ======================= SCENA 4 · AL CONTRARIO (32.8 – 39.4)
shot(32.8, 35.8, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 2.4, 0.1), 560, 1610, 0, 0, gt);
  fountainClose(ctx, gt, { px: 0.05 });
  const sus = smooth(seg(gt, 34.0, 34.6));
  drawCat(ctx, 560, RIM - 20, 0.5, fuffi(gt, { look: [0.3, -1], tilt: sus * 0.15, halfEye: 0, wag: sus }));
  mark(ctx, '?', 760, 1280, seg(gt, 35.2, 35.5), 0.12);
});
shot(35.8, 39.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 3.1, 0.08), 540, 780, 0, 0, gt);
  piazza(ctx, gt, { n: 0.8, ...tw(gt), noFountain: true, lamps: false });
  tint(ctx, `rgba(120,10,40,${0.12 * smooth(seg(gt, 37.6, 38.4))})`);
  // freccia rossa che gira al contrario attorno al quadrante
  const k = smooth(seg(gt, 37.4, 37.9));
  if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.lineWidth = 16; ctx.strokeStyle = '#ff5a6e'; ctx.lineCap = 'round'; const a0 = -gt * 1.5; ctx.beginPath(); ctx.arc(540, 780, 190, a0, a0 - 1.8, true); ctx.stroke(); const ax = 540 + Math.cos(a0 - 1.8) * 190, ay = 780 + Math.sin(a0 - 1.8) * 190, ta = a0 - 1.8 - Math.PI / 2; ctx.fillStyle = '#ff5a6e'; ctx.beginPath(); ctx.moveTo(ax + Math.cos(ta) * 34, ay + Math.sin(ta) * 34); ctx.lineTo(ax + Math.cos(ta + 2.3) * 30, ay + Math.sin(ta + 2.3) * 30); ctx.lineTo(ax + Math.cos(ta - 2.3) * 30, ay + Math.sin(ta - 2.3) * 30); ctx.fill(); ctx.restore(); }
});

// ======================= SCENA 5 · RIAVVOLGI (39.4 – 47.8)
shot(39.4, 41.2, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.7, 0.08), 620, 1300, 0, 0, gt);
  piazza(ctx, gt, { n: 0.65, ...tw(gt), noFountain: true, px: 0.3 });
  townsfolk(ctx, 620, 1700, 1.0, 'kid', gt, { zzz: 0, scoop: lerp(60, -70, easeInOut(seg(gt, 39.9, 40.9))) });
  rewindFx(ctx, gt, 1);
});
shot(41.2, 42.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.7, 1.2, 0.05), 540, 1150, 0, 0, gt);
  piazza(ctx, gt, { n: 0.65, ...tw(gt), noFountain: true, px: 0.2 });
  const k = (gt - 41.2) / 1.7;
  townsfolk(ctx, lerp(1100, 300, k), lerp(600, 1100, k), 0.8, 'pigeon', gt, { flap: 1 });   // vola all'indietro (coda in avanti)
  rewindFx(ctx, gt, 1);
});
shot(42.9, 44.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.6, 0.06), 400, 1420, 0, 0, gt);
  piazza(ctx, gt, { n: 0.65, ...tw(gt), noFountain: true, px: 0.1 });
  townsfolk(ctx, lerp(560, 260, (gt - 42.9) / 1.9), 1700, 0.62, 'lady', gt, { zzz: 0, walk: -gt * 0.9 });
  rewindFx(ctx, gt, 1);
});
shot(44.8, 47.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 0.95, 0.04), 560, 1250, 0, 0, gt);
  piazza(ctx, gt, { n: 0.7, ...tw(gt), noFountain: true });
  wideFolk(ctx, gt, -1, 1);
  drawLeo(ctx, 420, 1860, 0.5, leo(gt, { expr: 'worry', look: [0.3, -0.6] }));
  drawCat(ctx, 260, 1870, 0.38, fuffi(gt, { look: [0.5, -0.5], wag: 1 }));
  rewindFx(ctx, gt, 1);
});

// ======================= SCENA 6 · DA CAPO? (47.8 – 55.2)
shot(47.8, 51.5, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.7, 1.55, 0.08), 560, 1420, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: 1 }), noFountain: true, lamps: false, px: 0.15 });
  tint(ctx, 'rgba(20,10,60,0.2)');
  drawLeo(ctx, 450, 1900, 0.9, leo(gt, { expr: 'worry', look: [0.8, -0.4], turn: 0.35 }));
  drawCat(ctx, 730, 1900, 0.45, fuffi(gt, { look: [-0.6, -0.3], wag: 0.6, tilt: -0.08 }));
});
function calendar(ctx, x, y, s, gt, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(gt * 1.3) * 0.03);
  tone(ctx, rrect(-260, -300, 520, 600, 30), '#ffffff', '#e8e2f0', 0, -10, 8);
  tone(ctx, rrect(-260, -300, 520, 140, 30), '#ff6b6b', '#d84f50', 0, 0, 8);
  for (const q of [-1, 1]) { flat(ctx, circle(q * 140, -300, 26), '#8a8aa0', 6); }
  const a = 1 - k;
  txt(ctx, 'DOMANI', 0, -200, { size: 90, lw: 10, a: a, shadow: false });
  txt(ctx, 'OGGI', 0, -200, { size: 100, lw: 10, a: k, shadow: false });
  ctx.save(); ctx.globalAlpha = a; txt(ctx, '?', 0, 150, { size: 300, fill: '#c8c0d8', lw: 0, shadow: false }); ctx.restore();
  if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.translate(0, 120); ctx.rotate(-gt * 2); ctx.lineCap = 'round'; ctx.lineWidth = 34; ctx.strokeStyle = '#ff6b6b'; ctx.beginPath(); ctx.arc(0, 0, 110, -0.3, -0.3 - 4.6, true); ctx.stroke();
    const a = -0.3 - 4.6, ax = Math.cos(a) * 110, ay = Math.sin(a) * 110, ta = a - Math.PI / 2; ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.moveTo(ax + Math.cos(ta) * 60, ay + Math.sin(ta) * 60); ctx.lineTo(ax + Math.cos(ta + 2.2) * 50, ay + Math.sin(ta + 2.2) * 50); ctx.lineTo(ax + Math.cos(ta - 2.2) * 50, ay + Math.sin(ta - 2.2) * 50); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
shot(51.5, 55.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.7, 1.0, 0.06), 540, 980, 0, 0, gt);
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#2a1a55'], [1, '#120a26']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  glow(ctx, 540, 980, 700, 'rgba(255,120,140,0.35)');
  calendar(ctx, 540, 1000, 1.25, gt, smooth(seg(gt, 52.6, 53.6)));
});

// ======================= SCENA 7 · BLOCCATA (55.2 – 61.2)
shot(55.2, 58.2, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.0, 0.1), 600, 960, 0, 0, gt);
  gearPanel(ctx, gt, { speed: -0.5, missingGlow: 0 });
  gear(ctx, 620, 1000, 128, 11, gt * 0.65);
  goldKey(ctx, 620, 1000, 0.35, gt * 0.65, gt, 0.6);          // la chiave è diventata l'ingranaggio
  mark(ctx, '!', 860, 600, seg(gt, 57.3, 57.6), 0.12, '#ff8a96');
});
shot(58.2, 60.0, 'cut', (ctx, gt, lt) => {
  const pull = Math.sin(gt * 14) * (gt < 60.0 ? 1 : 0);
  cam(ctx, push(lt, 1.8, 1.9, 0.06), 470, 1080, 0, 0.15, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: 1 }), noFountain: true, lamps: false });
  drawLeo(ctx, 330 - pull * 6, 1480, 0.62, leo(gt, { back: gt < 60.2, expr: 'worry', lean: gt < 60 ? -0.08 + pull * 0.03 : 0, headTilt: 0.1, hands: [[-150, -172], [260, -560]] }));
  drawCat(ctx, 330 + 62, 1480 - 0.62 * 400, 0.3, fuffi(gt, { look: [0.4, -0.4], wag: 0.8 }));
});

// ======================= SCENA 8 · SCEGLI (61.2 – 70.6)
shot(60.0, 63.2, 'cut', (ctx, gt, lt) => {
  // 1 s di silenzio: Leo pensa
  cam(ctx, push(lt, 3.2, 2.2, 0.1), 540, 1080, 0, 0, gt);
  evenSky(ctx, gt, 0.9, 1800);
  glow(ctx, 540, 1250, 600, 'rgba(255,214,90,0.6)');
  drawLeo(ctx, 540, 1700, 0.85, leo(gt, { expr: 'determined', look: [0, 0], hands: [[-150, -172], [235, -760]], extra: keyHand(gt) }));
});
function thought(ctx, x, y, k, fn) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k * 0.62, k * 0.62);
  for (const [dx, dy, r] of [[-170, 270, 18], [-130, 220, 28]]) flat(ctx, circle(dx, dy, r), '#ffffff', 5);
  const b = new Path2D(); for (const [dx, dy, r] of [[-120, 0, 120], [0, -60, 150], [130, 0, 120], [0, 70, 130], [-60, 40, 110], [80, 50, 110]]) b.addPath(circle(dx, dy, r));
  flat(ctx, b, '#ffffff', 0); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(b); flat(ctx, b, '#ffffff', 0);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 220, 170, 0, 0, TAU); ctx.clip(); fn(ctx); ctx.restore();
  ctx.restore();
}
shot(63.2, 66.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.6, 0.06), 540, 1300, 0, 0, gt);
  piazza(ctx, gt, { n: 0.9, ...tw(gt), noFountain: true, lamps: false, px: 0.2 }); tint(ctx, 'rgba(30,15,70,0.35)');
  drawLeo(ctx, 540, 1960, 0.85, leo(gt, { expr: 'worry', look: [-0.5, -0.6], headTilt: -0.05 }));
  thought(ctx, 430, 1090, easeBack(seg(gt, 63.3, 63.8)), (c) => {
    c.fillStyle = '#ffe9a8'; c.fillRect(-250, -200, 500, 400);
    goldKey(c, 0, 0, 0.9, gt * -2.2, gt, 0.8);
    if (gt > 65.1) txt(c, '?', 150, -40, { size: 110, fill: '#ff8a96', lw: 8, shadow: false, sc: easeBack(seg(gt, 65.1, 65.4)) * (1 + 0.08 * Math.sin(gt * 5)) });
  });
});
shot(66.8, SPLIT, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 2.0, 0.06), 540, 760, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt), noFountain: true, lamps: false });
  // Leo in cima alla torre che spinge la lancetta
  const push2 = Math.sin(gt * 6) * 0.04;
  drawLeo(ctx, 650, 900, 0.3, leo(gt, { expr: 'determined', lean: -0.25 + push2, turn: -0.5, flip: true, hands: [[-230, -560], [-180, -600]] }));
});

// ---------------------------------------------------------------- schermata finale A / B
function panelTurn(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe38a'); g.addColorStop(1, '#ffb347'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const cx = x + w / 2, cy = y + 560;
  gear(ctx, cx, cy, 150, 12, -gt * 0.8);
  goldKey(ctx, cx, cy, 0.42, -gt * 0.8, gt, 0.8);
  ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = '#d84f50'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, 220, -0.4 - gt, -2.6 - gt, true); ctx.stroke(); ctx.restore();
  drawLeo(ctx, cx - 120, y + h - 60, 0.4, { t: gt, expr: 'determined', blink: blinkAt(gt, 21), turn: 0.5, look: [0.8, -0.4], hands: [[-150, -172], [190, -420]] });
}
function panelClimb(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2f7a'); g.addColorStop(0.55, '#4f8fe0'); g.addColorStop(1, '#9fe0ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const cx = x + w / 2;
  const bY = y + h + 330, ts = 0.95;
  ctx.save(); ctx.translate(cx - 40, bY); ctx.scale(ts, ts); clockTower(ctx, 0, 0, 1, gt, { hh: 8, mm: 50 + Math.sin(gt) * 2, light: 1 }); ctx.restore();
  drawLeo(ctx, cx + 70, bY - 520 * ts, 0.3, { t: gt, expr: 'determined', blink: blinkAt(gt, 22), lean: -0.25 + Math.sin(gt * 6) * 0.04, flip: true, turn: -0.5, hands: [[-230, -560], [-180, -600]] });
}
E.choiceShot(SPLIT, { A: { label: 'GIRA LA CHIAVE', panel: panelTurn }, B: { label: 'SALI IN CIMA', panel: panelClimb }, abAt: 71.0, commentsAt: 72.05, finalAt: 74.4 });
