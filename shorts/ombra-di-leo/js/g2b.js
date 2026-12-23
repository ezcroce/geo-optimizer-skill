// IL GIORNO CHE NON VOLEVA ARRIVARE — PARTE 2 · se vince B: "La campanella magica". Verticale 1080x1920, 24 fps.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeInOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow } from './draw.js';
import { drawLeo, drawCat, drawNonna, FUFFI } from './characters.js';
import { X0, X1, Y0, Y1, vgrad } from './backgrounds.js';
import { evenSky, clockTower, piazza, gearPanel, gear, magicBell, fountain, custode, memBubble, hourglass, golScene } from './giorno_bg.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL, BLU } from './engine.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 82.8;
export const meta = { DUR, FPS };
const SPLIT = 72.1;

const E = createVideo({
  DUR, timeline: 'data/timeline_g2b.json', splitAt: SPLIT, titleUntil: 2.5,
  title: [['AVETE SCELTO', 92, '#fff'], ['B: LA CAMPANELLA', 96, BLU]],
  hud: { clockX: 860 },
  clock: (t) => ({ time: '20:59', red: true, pulse: t >= 60.3 }),
  scenes: [
    { t: 0, label: 'HAI SCELTO B', time: '20:59', labelCol: BLU },
    { t: 7.0, label: 'TRE RINTOCCHI', time: '20:59' },
    { t: 17.4, label: 'IL CUSTODE', time: '20:59', labelCol: BLU },
    { t: 29.0, label: 'UN MINUTO', time: '20:59', labelCol: YEL },
    { t: 43.6, label: 'I RICORDI', time: '20:59', labelCol: YEL },
    { t: 52.7, label: 'COL CUORE', time: '20:59', labelCol: '#ff9ac0' },
    { t: 60.3, label: 'MANCA UN MINUTO', time: '20:59', labelCol: '#ff8a96' },
    { t: 64.6, label: 'SCEGLI', time: '20:59' },
  ],
});
export const CHIMES = E.CHIMES;
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark } = E;

const tw = (t, o = {}) => ({ hh: 8, mm: 59, light: 0.5, tremble: t > 60.3 ? 1 : 0.3, ...o });
const fuffi = (t, o = {}) => ({ ...FUFFI, t, mouth: talk('fuffi', t, 1.1), blink: blinkAt(t, 41), ...o });
const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const cus = (t, o = {}) => ({ t, mouth: talk('custode', t, 1.0), blink: blinkAt(t, 63), ...o });
const RIM = 1750;
/** cielo notturno + prato scuro sotto (niente bande nere con lo zoom) */
function skyG(ctx, gt) {
  evenSky(ctx, gt, 0.95, 1900);
  ctx.fillStyle = vgrad(ctx, 1840, Y1 + 400, [[0, '#4a3f86'], [1, '#2a2058']]); ctx.fill(blob([[X0 - 200, Y1 + 600], [X0 - 200, 1880], [300, 1830], [800, 1860], [X1 + 200, 1820], [X1 + 200, Y1 + 600]], 0.3));
}
const HATCH = 9.8;                       // lo sportellino si apre
const hatchK = (gt) => smooth(seg(gt, HATCH, HATCH + 0.7));
function fountainClose(ctx, gt, o = {}) {
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: 1 }), noFountain: true, lamps: true, px: o.px || 0 });
  ctx.save(); ctx.translate(540, RIM + 60); ctx.scale(1.9, 1.9); ctx.translate(-540, -1700); fountain(ctx, 540, 1700, 1, gt); ctx.restore();
}
const bellHand = (gt, ring = 0) => (c) => magicBell(c, 250, -800, 0.7, 0.2, gt, 1, ring);
function blueRings(ctx, x, y, gt, ats, r0 = 60, grow = 500) {
  for (const a of ats) { const k = (gt - a) / 1.3; if (k < 0 || k > 1) continue; ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineWidth = 14 * (1 - k) + 3; ctx.strokeStyle = '#bfefff'; ctx.beginPath(); ctx.arc(x, y, r0 + k * grow, 0, TAU); ctx.stroke(); ctx.restore(); }
}
/** l'ingranaggio d'oro nella mano del Custode */
const gearHand = (gt, k = 1) => (c) => { if (k > 0) { glow(c, 100, -300, 120, 'rgba(255,214,90,0.9)', k); gear(c, 100, -300, 46 * k, 10, gt * 0.8); } };

// ======================= SCENA 0 · HAI SCELTO B (0 – 7.0)
shot(0, 2.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.55, 0.08), 540, 1520, 0, 0, gt);
  fountainClose(ctx, gt);
  drawLeo(ctx, 540, 2150, 0.95, leo(gt, { expr: 'happy', look: [0.5, -0.6], hands: [[-150, -172], [235, -760]], extra: bellHand(gt, 1) }));
});
shot(2.0, 4.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.15, 0.06), 540, 1330, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { light: 0.5 + 0.5 * pulse(gt, 3.2, 1.2) }), noFountain: true, lamps: false, px: 0.1 });
  blueRings(ctx, 540, 1040, gt, [3.1, 3.7], 40, 300);
  drawLeo(ctx, 400, 1960, 0.72, leo(gt, { expr: gt > 3.1 ? 'shock' : 'happy', look: [0.3, -0.9], headTilt: -0.05, hands: [[-150, -172], [235, -760]], extra: bellHand(gt, gt < 2.8 ? 1 : 0) }));
  drawCat(ctx, 700, 1960, 0.42, fuffi(gt, { look: [-0.2, -0.9], wag: gt > 3.1 ? 1 : 0.3 }));
  mark(ctx, '?', 560, 1180, seg(gt, 3.3, 3.6), 0.12, BLU);
});
shot(4.6, 7.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 3.2, 0.1), 540, 960, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt), noFountain: true, lamps: false });
  const g = 0.5 + 0.5 * Math.sin(gt * 6);
  glow(ctx, 540, 1040, 160, 'rgba(160,230,255,0.9)', 0.6 + 0.4 * g);
  blueRings(ctx, 540, 1040, gt, [5.0, 5.9], 50, 160);
  for (let i = 0; i < 6; i++) sparkle(ctx, 540 + Math.cos(i + gt * 2) * 110, 1040 + Math.sin(i * 1.7 + gt) * 80, 12, '#cff4ff', 0.5 + 0.5 * Math.sin(gt * 5 + i));
});

// ======================= SCENA 1 · TRE RINTOCCHI (7.0 – 17.4)
shot(7.0, 9.6, 'whoosh', (ctx, gt, lt) => {
  const sh = pulse(gt, 7.5, 0.3) + pulse(gt, 8.0, 0.3) + pulse(gt, 8.5, 0.4) * 1.5;
  cam(ctx, push(lt, 2.6, 1.0, 0.08), 540, 1350, 0, sh * 0.25, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt), noFountain: true });
  blueRings(ctx, 540, 1040, gt, [7.5, 8.0, 8.5], 60, 700);
  drawLeo(ctx, 400, 1880, 0.6, leo(gt, { back: true, headTilt: -0.05, hands: [[-150, -172], [235, -760]], extra: bellHand(gt, 1) }));
  drawCat(ctx, 640, 1880, 0.4, fuffi(gt, { look: [-0.2, -0.9], wag: 0.5 }));
  if (gt > 8.5) txt(ctx, '3', 760, 760, { size: 160, fill: BLU, sc: easeBack(seg(gt, 8.5, 8.8)), rot: 0.1 });
});
shot(9.6, 11.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 4.0, 0.1), 540, 1040, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: hatchK(gt) }), noFountain: true, lamps: false });
  const k = hatchK(gt);
  if (k > 0) { glow(ctx, 540, 1040, 200, 'rgba(255,240,190,0.95)', k); for (let i = 0; i < 8; i++) sparkle(ctx, 540 + Math.cos(i * 0.8 + gt) * 120 * k, 1040 + Math.sin(i * 0.8 + gt) * 90 * k, 12, '#fff3a0', k); }
});
shot(11.5, 13.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 3.6, 0.08), 540, 1000, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: 1 }), noFountain: true, lamps: false });
  glow(ctx, 540, 1040, 160, 'rgba(255,240,190,0.7)');
  const out = easeOut(seg(gt, 11.6, 12.4));
  ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, X1 - X0, 1082 - Y0); ctx.clip();
  custode(ctx, 540, lerp(1150, 1082, out), 0.19, cus(gt, { look: [0, 0.2], hands: [[-90, -170], [90, -170]] }));
  ctx.restore();
  mark(ctx, '!', 640, 900, seg(gt, 12.8, 13.1), 0.12, BLU);
});
shot(13.5, 17.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.9, 5.0, 0.06), 540, 990, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: 1 }), noFountain: true, lamps: false });
  glow(ctx, 540, 1040, 160, 'rgba(255,240,190,0.6)');
  custode(ctx, 540, 1082, 0.19, cus(gt, { look: [Math.sin(gt * 1.3) * 0.5, 0.3], tilt: Math.sin(gt) * 0.05, hands: [[-90, -170], [70, -330]] }));
  // la lente scintilla
  sparkle(ctx, 540 + 0.19 * 32, 1082 + 0.19 * (-360 - 14), 10, '#ffffff', pulse(gt, 15.6, 0.6));
});

// ======================= SCENA 2 · IL CUSTODE (17.4 – 29.0)
// ora il Custode è sceso sul bordo della fontana
shot(17.4, 19.2, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 2.2, 0.08), 540, 1520, 0, 0, gt);
  fountainClose(ctx, gt);
  const tip = pulse(gt, 17.6, 1.2);
  custode(ctx, 540, RIM - 10, 0.8, cus(gt, { hatTip: tip, bow: tip * 0.5, look: [0, 0.3], hands: [[-90, -160], [lerp(90, 60, tip), lerp(-170, -460, tip)]] }));
});
shot(19.2, 22.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.3, 0.05), 560, 1680, 0, 0, gt);
  fountainClose(ctx, gt, { px: 0.1 });
  custode(ctx, 380, RIM - 10, 0.6, cus(gt, { look: [0.6, 0.3], hands: [[-90, -160], [40, -230]] }));
  drawLeo(ctx, 760, 2140, 0.8, leo(gt, { expr: 'shock', mouth: 0.25, look: [-0.8, 0.2], turn: -0.3, headTilt: 0.05 }));
});
shot(22.2, 24.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 2.4, 0.08), 540, 1500, 0, 0, gt);
  fountainClose(ctx, gt);
  custode(ctx, 540, RIM - 10, 0.8, cus(gt, { look: [Math.sin(gt * 2.2) * 0.9, 0], tilt: Math.sin(gt * 2.2) * 0.08, hands: [[-150, -330], [150, -330]] }));
  mark(ctx, '?', 680, 1300, seg(gt, 23.4, 23.7), 0.12, BLU);
});
shot(24.8, 29.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.2, 2.0, 0.06), 600, 1560, 0, 0, gt);
  fountainClose(ctx, gt, { px: 0.05 });
  custode(ctx, 400, RIM - 10, 0.6, cus(gt, { look: [0.8, 0], hands: [[-90, -160], [90, -160]] }));
  drawCat(ctx, 720, RIM - 20, 0.45, fuffi(gt, { look: [gt < 26.2 ? 0.8 : -0.6, 0], tilt: gt > 26.2 ? -0.12 : 0.05, wag: 0.6, halfEye: gt > 26.3 && gt < 27.6 ? 0.6 : 0 }));
});

// ======================= SCENA 3 · UN MINUTO (29.0 – 43.6)
shot(29.0, 31.9, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 2.4, 0.08), 560, 1500, 0, 0, gt);
  fountainClose(ctx, gt);
  const up = easeBack(seg(gt, 29.4, 30.1));
  custode(ctx, 540, RIM - 10, 0.8, cus(gt, { look: [0.4, -0.6], hands: [[-90, -160], [lerp(60, 100, up), lerp(-150, -260, up)]], extra: gearHand(gt, up) }));
  for (let i = 0; i < 6; i++) sparkle(ctx, 540 + 0.8 * 100 + Math.cos(i + gt * 2) * 90, RIM - 0.8 * 300 + Math.sin(i * 1.7 + gt * 2) * 90, 16, '#fff3a0', up * (0.5 + 0.5 * Math.sin(gt * 6 + i)));
});
shot(31.9, 34.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 1.0, 0.08), 600, 960, 0, 0, gt);
  gearPanel(ctx, gt, { speed: 0.02, missingGlow: 1 });
  ctx.save(); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(gt * 5); gear(ctx, 620, 1000, 128, 11, 0); ctx.restore();
  mark(ctx, '!', 840, 700, seg(gt, 32.3, 32.6), 0.12);
});
shot(34.0, 36.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.3, 0.05), 560, 1680, 0, 0, gt);
  fountainClose(ctx, gt, { px: 0.1 });
  custode(ctx, 380, RIM - 10, 0.6, cus(gt, { look: [0.6, 0.2], hands: [[-90, -160], [150, -260]], extra: (c) => { glow(c, 160, -280, 120, 'rgba(255,214,90,0.9)'); gear(c, 160, -290, 46, 10, gt * 0.8); } }));
  drawLeo(ctx, 760, 2140, 0.8, leo(gt, { expr: 'happy', look: [-0.8, 0.2], turn: -0.3 }));
});
shot(36.0, 39.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.8, 2.4, 0.08), 600, 1480, 0, 0, gt);
  fountainClose(ctx, gt);
  custode(ctx, 480, RIM - 10, 0.8, cus(gt, { look: [0.5, 0], tilt: 0.05, hands: [[-90, -160], [150, -300]] }));
  hourglass(ctx, 740, 1420, 0.9, gt, easeBack(seg(gt, 36.9, 37.5)));
});
shot(39.8, 43.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.8, 1.7, 0.06), 540, 1450, 0, 0, gt);
  piazza(ctx, gt, { n: 0.9, ...tw(gt, { hatch: 1 }), noFountain: true, lamps: false, px: 0.2 }); tint(ctx, 'rgba(30,15,70,0.3)');
  drawLeo(ctx, 540, 1960, 0.85, leo(gt, { expr: 'worry', look: [0.4, -0.5], headTilt: 0.05 }));
  hourglass(ctx, 770, 1180, 0.6, gt, 1);
});

// ======================= SCENA 4 · I RICORDI (43.6 – 52.7)
const golMem = (gt) => (c) => golScene(c, gt, (cc, x, y, s, k) => drawLeo(cc, x, y, s, { t: gt, expr: 'happy', blink: 0, look: [0.8, -0.2], turn: 0.4, hands: [[-150, -172], [180, -600]], lean: 0.08 }));
const nonnaMem = (gt) => (c) => {
  c.fillStyle = vgrad(c, -300, 300, [[0, '#ffd9a8'], [1, '#ffb88a']]); c.fillRect(-320, -320, 640, 640);
  glow(c, 0, -60, 300, 'rgba(255,240,200,0.8)');
  drawNonna(c, 50, 300, 0.42, { t: gt, expr: 'happy', blink: 0, look: [-0.5, 0.2], turn: -0.25, armsFront: true, hands: [[-150, -330], [60, -330]] });
  drawLeo(c, -60, 300, 0.36, { t: gt, expr: 'happy', blink: 1, turn: 0.35, look: [0.5, 0], hands: [[160, -400], [140, -360]] });
  for (let i = 0; i < 3; i++) { const k = (gt * 0.5 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(k * Math.PI); c.translate(-80 + i * 80, -120 - k * 120); c.scale(0.6, 0.6); flat(c, blob([[0, 30], [-40, -10], [-30, -40], [0, -24], [30, -40], [40, -10]], 0.6), '#ff6b8a', 4); c.restore(); }
};
const fuffiMem = (gt) => (c) => {
  c.fillStyle = vgrad(c, -300, 300, [[0, '#ffcf9a'], [1, '#c76fa8']]); c.fillRect(-320, -320, 640, 640);
  drawCat(c, 0, 240, 0.62, { ...FUFFI, t: gt, mouth: 0.5 + 0.4 * Math.sin(gt * 9), blink: 0, look: [0, 0], wag: 1 });
  for (let i = 0; i < 6; i++) sparkle(c, Math.cos(i + gt) * 200, -40 + Math.sin(i * 2 + gt) * 160, 16, '#fff3a0', 0.5 + 0.5 * Math.sin(gt * 5 + i));
  c.save(); c.translate(150, -170); flat(c, rrect(-70, -40, 140, 80, 36), '#fff', 5); flat(c, blob([[-30, 36], [-6, 36], [-40, 64]], 0.1), '#fff', 0); txt(c, 'CIAO!', 0, 16, { size: 40, fill: '#2a1640', lw: 0, shadow: false }); c.restore();
};
shot(43.6, 46.1, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.5, 0.06), 540, 1430, 0, 0, gt);
  skyG(ctx, gt);
  drawLeo(ctx, 540, 1950, 0.85, leo(gt, { expr: 'neutral', look: [0.3, -0.7], headTilt: -0.06, hands: [[-150, -172], [120, -520]] }));
  for (let i = 0; i < 12; i++) sparkle(ctx, 540 + Math.cos(i * 0.6 + gt * 0.6) * 380, 900 + Math.sin(i * 1.3 + gt) * 220, 16, '#fff3a0', 0.4 + 0.4 * Math.sin(gt * 4 + i));
});
shot(46.1, 47.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.5, 1.0, 0.04), 540, 960, 0, 0, gt);
  skyG(ctx, gt);
  memBubble(ctx, 540, 880, 330, easeBack(seg(gt, 46.1, 46.5)), gt, golMem(gt));
});
shot(47.6, 49.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 1.0, 0.04), 540, 960, 0, 0, gt);
  skyG(ctx, gt);
  memBubble(ctx, 540, 880, 330, easeBack(seg(gt, 47.6, 48.0)), gt, nonnaMem(gt), '#ff9ac0');
});
shot(49.0, 52.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.7, 1.0, 0.04), 540, 960, 0, 0, gt);
  skyG(ctx, gt);
  const sm = smooth(seg(gt, 50.8, 51.6));
  memBubble(ctx, 540, lerp(880, 1000, sm), lerp(330, 190, sm), easeBack(seg(gt, 49.0, 49.4)), gt, fuffiMem(gt), BLU);
  // alla fine i tre ricordi galleggiano insieme
  memBubble(ctx, 260, 760, 170, easeBack(seg(gt, 51.0, 51.4)), gt, golMem(gt));
  memBubble(ctx, 820, 760, 170, easeBack(seg(gt, 51.2, 51.6)), gt, nonnaMem(gt), '#ff9ac0');
});

// ======================= SCENA 5 · COL CUORE (52.7 – 60.3)
shot(52.7, 57.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.3, 2.3, 0.08), 560, 1480, 0, 0, gt);
  fountainClose(ctx, gt);
  custode(ctx, 450, RIM - 10, 0.8, cus(gt, { look: [0.6, -0.3], hands: [[-90, -160], [150, -330]] }));
  // un ricordo che svanisce in brillantini
  const f = smooth(seg(gt, 54.8, 56.2));
  ctx.save(); ctx.globalAlpha = 1 - f; memBubble(ctx, 640, 1300, 85, 1, gt, golMem(gt)); ctx.restore();
  if (f > 0 && f < 1) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; sparkle(ctx, 640 + Math.cos(a) * 100 * (1 + f), 1300 + Math.sin(a) * 100 * (1 + f) - f * 80, 16, '#fff3a0', 1 - f); }
});
shot(57.0, 60.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.3, 0.05), 560, 1680, 0, 0, gt);
  fountainClose(ctx, gt, { px: 0.1 });
  const hk = smooth(seg(gt, 57.1, 57.6));
  custode(ctx, 380, RIM - 10, 0.6, cus(gt, { look: [0.6, 0.2], hands: [[-90, -160], [lerp(90, 10, hk), lerp(-160, -230, hk)]] }));
  if (hk > 0) { glow(ctx, 380 + 6, RIM - 10 - 0.6 * 230, 90, 'rgba(255,120,150,0.9)', hk); ctx.save(); ctx.translate(386, RIM - 10 - 0.6 * 240); ctx.scale(0.5 * hk, 0.5 * hk); flat(ctx, blob([[0, 30], [-40, -10], [-30, -40], [0, -24], [30, -40], [40, -10]], 0.6), '#ff6b8a', 4); ctx.restore(); }
  drawLeo(ctx, 760, 2140, 0.8, leo(gt, { expr: 'neutral', look: [-0.8, 0.2], turn: -0.3, headTilt: 0.05 }));
});

// ======================= SCENA 6 · MANCA UN MINUTO (60.3 – 64.6)
shot(60.3, 62.1, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.0, 0.06), 540, 1300, 0, 0.15, gt);
  piazza(ctx, gt, { n: 0.9, ...tw(gt, { hatch: 1 }), noFountain: true, px: 0.1 });
  tint(ctx, 'rgba(120,10,40,0.12)');
});
shot(62.1, 64.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 3.6, 0.1), 540, 780, 0, 0.1, gt);
  piazza(ctx, gt, { n: 0.9, ...tw(gt, { hatch: 1, mm: 59 + Math.sin(gt * 30) * 0.25 }), noFountain: true, lamps: false });
  tint(ctx, `rgba(140,10,40,${0.1 + 0.08 * Math.sin(gt * 6)})`);
});

// ======================= SCENA 7 · SCEGLI (64.6 – 72.1)
shot(64.6, 66.4, 'cut', (ctx, gt, lt) => {
  // 1 s di silenzio: Leo decide
  cam(ctx, push(lt, 1.8, 1.6, 0.08), 540, 1460, 0, 0, gt);
  skyG(ctx, gt);
  drawLeo(ctx, 540, 1960, 0.85, leo(gt, { expr: 'determined', look: [Math.sin(gt * 3) * 0.6, -0.4] }));
  memBubble(ctx, 360, 1200, 130, 1, gt, golMem(gt));
  memBubble(ctx, 720, 1200, 130, 1, gt, fuffiMem(gt), BLU);
});
shot(66.4, 68.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 1.6, 0.06), 540, 1460, 0, 0, gt);
  skyG(ctx, gt);
  drawLeo(ctx, 540, 1960, 0.85, leo(gt, { expr: 'neutral', look: [-0.7, -0.5], turn: -0.2 }));
  ctx.save(); ctx.globalAlpha = 0.45; memBubble(ctx, 740, 1220, 110, 1, gt, fuffiMem(gt), BLU); ctx.restore();
  memBubble(ctx, 370, 1200, lerp(130, 170, easeOut(seg(gt, 66.5, 67.0))), 1, gt, golMem(gt));
});
shot(68.5, SPLIT, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.6, 0.06), 540, 1460, 0, 0, gt);
  skyG(ctx, gt);
  drawLeo(ctx, 480, 1960, 0.85, leo(gt, { expr: 'worry', look: [0.7, -0.4], turn: 0.2 }));
  drawCat(ctx, 780, 1960, 0.45, fuffi(gt, { look: [-0.7, -0.4], wag: 0.6, tilt: -0.1 }));
  ctx.save(); ctx.globalAlpha = 0.45; memBubble(ctx, 340, 1220, 110, 1, gt, golMem(gt)); ctx.restore();
  memBubble(ctx, 710, 1200, lerp(130, 170, easeOut(seg(gt, 68.6, 69.1))), 1, gt, fuffiMem(gt), BLU);
});

// ---------------------------------------------------------------- schermata finale A / B
function panelGol(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe38a'); g.addColorStop(1, '#ffb347'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  memBubble(ctx, x + w / 2, y + 560, 200, 1, gt, golMem(gt));
  hourglass(ctx, x + w / 2 + 170, y + 790, 0.45, gt, 1);
}
function panelFuffi(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2f7a'); g.addColorStop(0.55, '#4f8fe0'); g.addColorStop(1, '#9fe0ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  memBubble(ctx, x + w / 2, y + 560, 200, 1, gt, fuffiMem(gt), BLU);
  hourglass(ctx, x + w / 2 - 170, y + 790, 0.45, gt, 1);
}
E.choiceShot(SPLIT, { A: { label: 'IL GOL', panel: panelGol }, B: { label: 'FUFFI CHE PARLA', panel: panelFuffi }, abAt: 72.2, commentsAt: 73.2, finalAt: 75.4 });
