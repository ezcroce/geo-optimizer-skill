// IL GIORNO CHE NON VOLEVA ARRIVARE — serie di Leo, storia con scelta A/B. Verticale 1080x1920, 24 fps, 90 s.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeInOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow } from './draw.js';
import { drawLeo, drawCat, FUFFI } from './characters.js';
import { room, street, X0, X1, Y0, Y1, vgrad } from './backgrounds.js';
import { evenSky, clockTower, piazza, townView, gearPanel, townsfolk, goldKey, magicBell, fountain, leaves, streetLamp } from './giorno_bg.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL, BLU } from './engine.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 90.0;
export const meta = { DUR, FPS };

// orologio in alto a destra: 20:00 → 20:59, rosso e pulsante da 20:50
const KF = [[0, 0], [5, 5], [17.4, 15], [24.9, 25], [36.6, 40], [48.2, 48], [59.8, 55], [73.4, 56], [77.6, 59]];
const minAt = (t) => { if (t >= KF[KF.length - 1][0]) return 59; for (let i = 1; i < KF.length; i++) if (t < KF[i][0]) { const [a, ma] = KF[i - 1], [b, mb] = KF[i]; return ma + (mb - ma) * (t - a) / (b - a); } return 59; };
const changedAt = (t) => { const m = Math.floor(minAt(t)); for (let i = 1; i < KF.length; i++) { const [a, ma] = KF[i - 1], [b, mb] = KF[i]; if (m >= ma && m < mb + 1e-9 && mb > ma) return a + (b - a) * (m - ma) / (mb - ma); } return 0; };
const SPLIT = 77.9;

const E = createVideo({
  DUR, timeline: 'data/timeline_giorno.json', splitAt: SPLIT, titleUntil: 2.5,
  title: [['IL GIORNO CHE', 80, '#fff'], ['NON VOLEVA ARRIVARE', 74, YEL]],
  hud: { clockX: 860 },
  clock: (t) => { const m = Math.floor(minAt(t)); return { time: `20:${String(m).padStart(2, '0')}`, red: m >= 50, pulse: m >= 50, flipAt: changedAt(t) }; },
  scenes: [
    { t: 0, label: 'SERA', time: '20:00' },
    { t: 17.4, label: 'IN PIAZZA', time: '20:15' },
    { t: 36.6, label: 'SI STA FERMANDO', time: '20:40' },
    { t: 48.2, label: 'MANCA UN PEZZO', time: '20:48' },
    { t: 59.8, label: 'SCEGLI', time: '20:55', noChime: false },
  ],
});
export const CHIMES = E.CHIMES;
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, mouthAt, blinkAt, txt, tint, screen, mark } = E;

const MM = (t) => minAt(t);
/** lancette e luce dell'Orologio nel tempo: la luce si indebolisce, si spegne a 40.9 s */
const tw = (t, o = {}) => ({ hh: 8, mm: MM(t), light: t < 36.6 ? 0.75 : t < 40.9 ? 0.45 : 0, flicker: t < 40.9, tremble: t > 36 ? 1 : 0.4, ...o });
const fuffi = (t, o = {}) => ({ ...FUFFI, t, mouth: talk('fuffi', t, 1.1), blink: blinkAt(t, 41), ...o });
const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });

// ---------------------------------------------------------------- cameretta al tramonto
const sunsetWindow = (c, wx, wy, ww, wh, t) => { c.save(); c.translate(wx - ww / 2 + 10, wy - 120); c.scale(0.3, 0.3); c.translate(400, 0); townView(c, t, tw(t, { n: 0.1 })); c.restore(); };
function bedBack(ctx) {
  tone(ctx, rrect(560, 1060, 560, 380, 40), '#5aa0e0', '#3f80c0', 0, -14, 6);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(circle(660 + i * 180, 1150, 18)); }
  tone(ctx, rrect(880, 1230, 230, 100, 44), '#fffaf0', '#eadfce', 0, -10, 6);
}
function bedFront(ctx, t) {
  tone(ctx, rrect(520, 1380, 640, 250, 46), '#ff8f6e', '#e06f50', 0, -18, 6);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(circle(590 + i * 120, 1470 + (i % 2) * 50, 16)); }
}
const myRoom = (ctx, t, o = {}) => room(ctx, t, { noBed: true, windowFn: sunsetWindow, lamp: 0.1, ...o });

// ======================= SCENA 1 · SERA (0 – 5.0) · gancio
shot(0, 2.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 0.92, 0.06), 600, 1080, 0, 0, gt);
  myRoom(ctx, gt); bedBack(ctx);
  drawCat(ctx, 990, 1300, 0.55, fuffi(gt, { look: [-0.5, 0], tilt: 0.05 }));
  drawLeo(ctx, 760, 1560, 0.78, leo(gt, { expr: 'neutral', look: [0.6, -0.2], turn: 0.25, noGroundShadow: true, hands: [[-150, -230], [150, -230]] }));
  bedFront(ctx, gt);
});
shot(2.6, 5.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.85, 0.14), 840, 1180, 0, 0, gt);
  myRoom(ctx, gt); bedBack(ctx);
  const turn = smooth(seg(gt, 3.4, 3.9)), open = pulse(gt, 4.3, 0.7);
  drawCat(ctx, 990, 1300, 0.6, fuffi(gt, { look: [lerp(0.4, -0.9, turn), 0], tilt: lerp(0.15, -0.12, turn), mouth: open * 0.9 }));
  drawLeo(ctx, 760, 1560, 0.78, leo(gt, { expr: gt > 4.3 ? 'shock' : 'neutral', look: [0.7, -0.3], turn: 0.3, noGroundShadow: true, hands: [[-150, -230], [150, -230]] }));
  bedFront(ctx, gt);
  if (open > 0) for (let i = 0; i < 5; i++) sparkle(ctx, 990 + Math.cos(i * 1.3) * 130, 1100 + Math.sin(i * 1.9) * 70, 18, '#fff3a0', open);
});

// ======================= SCENA 2 · SERA (5.0 – 17.4)
shot(5.0, 6.6, 'cut', (ctx, gt, lt) => {
  const k = easeBack(seg(gt, 5.0, 5.35));
  cam(ctx, lerp(2.6, 2.9, k), 760, 1110, 0, 0.25 * pulse(gt, 5.0, 0.3), gt);
  myRoom(ctx, gt); bedBack(ctx);
  drawLeo(ctx, 760, 1560, 0.78, leo(gt, { expr: 'shock', look: [0.9, -0.2], turn: 0.3, noGroundShadow: true, hands: [[-150, -230], [150, -230]], tuftKick: pulse(gt, 5.05, 0.4) * 0.5 }));
  bedFront(ctx, gt);
  mark(ctx, '!', 1010, 820, seg(gt, 5.1, 5.4), 0.15);
});
shot(6.6, 9.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 2.5, 0.08), 990, 1130, 0, 0, gt);
  myRoom(ctx, gt); bedBack(ctx);
  drawCat(ctx, 990, 1300, 0.6, fuffi(gt, { look: [-0.4, 0], tilt: -0.08 + Math.sin(gt * 1.5) * 0.04 }));
  bedFront(ctx, gt);
});
// muro con la finestra grande: Fuffi salta sul davanzale
function bigWindow(ctx, t, view) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#ff9f6e'], [1, '#ffc48a']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = '#fff'; for (let x = X0; x < X1; x += 120) ctx.fillRect(x, Y0, 44, Y1 - Y0); ctx.restore();
  const wx = 140, wy = 260, ww = 800, wh = 1040;
  glow(ctx, 540, 800, 900, 'rgba(255,170,100,0.5)');
  ctx.save(); ctx.clip(rrect(wx, wy, ww, wh, 50)); ctx.translate(wx, wy); ctx.scale(ww / 1080, ww / 1080); ctx.translate(0, -100); view(ctx); ctx.restore();
  ctx.lineWidth = 34; ctx.strokeStyle = '#fff3e0'; ctx.stroke(rrect(wx, wy, ww, wh, 50)); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(rrect(wx - 17, wy - 17, ww + 34, wh + 34, 60));
  line(ctx, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 18, '#fff3e0'); line(ctx, [[wx, wy + wh * 0.45], [wx + ww, wy + wh * 0.45]], 18, '#fff3e0');
  for (const s of [-1, 1]) { const cx = 540 + s * 470, sw = Math.sin(t * 0.9 + s) * 10; tone(ctx, blob([[cx - 90, wy - 80], [cx + 90, wy - 80], [cx + 80 + sw, wy + wh + 120], [cx - 100 + sw, wy + wh + 120]], 0.3), '#ff6f91', '#d84f73', s * 10, 0, 6); }
  tone(ctx, rrect(60, 1300, 960, 70, 20), '#e8a860', '#c88840', 0, -12, 6);
  ctx.fillStyle = vgrad(ctx, 1370, Y1, [[0, '#f0b080'], [1, '#d9825a']]); ctx.fillRect(X0, 1370, X1 - X0, Y1 - 1370);
}
shot(9.0, 11.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.05, 0.05), 540, 1120, 0, 0, gt);
  bigWindow(ctx, gt, (c) => townView(c, gt, tw(gt, { n: 0.15 })));
  const k = easeInOut(seg(gt, 9.1, 9.75)), x = lerp(1250, 700, k), y = lerp(1900, 1300, k) - Math.sin(k * Math.PI) * 420;
  drawCat(ctx, x, y, 0.75, fuffi(gt, { look: [-0.6, 0], tilt: (1 - k) * 0.4, wag: 0.3 }));
});
shot(11.6, 14.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, lerp(1.0, 1.55, easeInOut(lt / 3.0)), 540, lerp(1000, 820, easeInOut(lt / 3.0)), 0, 0, gt);
  bigWindow(ctx, gt, (c) => townView(c, gt, tw(gt, { n: 0.2 })));
  drawCat(ctx, 700, 1300, 0.75, fuffi(gt, { look: [-0.7, -0.4], flip: true, wag: 0.2 }));
});
shot(14.6, 17.4, 'cut', (ctx, gt, lt) => {
  // la torre lontana: lancette quasi ferme
  cam(ctx, push(lt, 2.8, 3.3, 0.1), 560, 990, 0, 0, gt);
  townView(ctx, gt, tw(gt, { n: 0.3, tremble: 1 }));
  tint(ctx, 'rgba(40,10,70,0.12)');
});

// ======================= SCENA 3 · IN PIAZZA (17.4 – 24.9) · scarpe e corsa
shot(17.4, 19.9, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 560, 1220, 0, 0, gt);
  myRoom(ctx, gt); bedBack(ctx); bedFront(ctx, gt);
  const hop = -Math.abs(Math.sin(gt * 8)) * 50;
  drawCat(ctx, 200, 1780, 0.65, fuffi(gt, { look: [0.8, 0], wag: 0.8 }));
  drawLeo(ctx, 620, 1780, 0.82, leo(gt, { expr: 'determined', bounce: hop, lean: 0.14 + Math.sin(gt * 8) * 0.05, look: [0, 0.6], headTilt: 0.12, hands: [[-60, -140], [70, -130]] }));
  for (let i = 0; i < 3; i++) sparkle(ctx, 620 + (i - 1) * 90, 1790 + hop * 0.2, 16, '#fff', 0.5 + 0.5 * Math.sin(gt * 9 + i));
});
const eveTint = (ctx) => tint(ctx, 'rgba(90,40,130,0.22)');
shot(19.9, 22.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, 1.0, 540, 1220, 0, 0.12, gt);
  street(ctx, gt, { sunset: 1, px: gt * 1.3 });
  eveTint(ctx);
  leaves(ctx, gt, 16, 3, 2.2);
  drawCat(ctx, 820, 1720, 0.6, fuffi(gt, { run: gt * 2.8 }));
  drawLeo(ctx, 470, 1740, 0.8, leo(gt, { expr: 'determined', walk: gt * 2.6, turn: 0.6, lean: 0.12, look: [0.8, 0], hands: [[-200, -260 + Math.sin(gt * 16) * 60], [200, -260 - Math.sin(gt * 16) * 60]] }));
  // linee di velocità
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; const R = rng(9); for (let i = 0; i < 9; i++) { const y = 700 + R() * 1100, w = 160 + R() * 300, x = X1 - ((gt * 2400 + R() * 2000) % (X1 - X0 + 600)); ctx.fillRect(x, y, w, 6); } ctx.restore();
});
shot(22.4, 24.9, 'cut', (ctx, gt, lt) => {
  const k = easeInOut(lt / 2.5);
  cam(ctx, lerp(1.0, 1.25, k), 540, 1180, 0, 0.1, gt);
  piazza(ctx, gt, { n: 0.45, ...tw(gt), px: 0, noFountain: true });
  leaves(ctx, gt, 10, 5, 1.6);
  const s = lerp(0.42, 0.9, k), y = lerp(1560, 1900, k);
  drawLeo(ctx, 520, y, s, leo(gt, { expr: 'determined', walk: gt * 2.6, look: [0, 0], hands: [[-180, -260 + Math.sin(gt * 16) * 60], [180, -260 - Math.sin(gt * 16) * 60]], noGroundShadow: false }));
  drawCat(ctx, 520 + 330 * s, y + 10, s * 0.75, fuffi(gt, { run: gt * 2.8, flip: false }));
});

// ======================= SCENA 4 · IN PIAZZA (24.9 – 36.6) · tutti fermi
const folkSet = (ctx, gt, o = {}) => {
  townsfolk(ctx, 250, 1660, 0.5, 'lady', gt, { zzz: o.zzz ?? 0.8, seed: 0.1 });
  townsfolk(ctx, 1000, 1620, 0.42, 'man', gt, { zzz: o.zzz ?? 0.8, seed: 0.5 });
  townsfolk(ctx, 620, 1700, 1.0, 'kid', gt, { zzz: o.zzz ?? 0.8, seed: 0.8 });
  townsfolk(ctx, 820, 1050, 0.55, 'pigeon', gt, { zzz: o.zzz ?? 0.8, seed: 0.3 });
};
shot(24.9, 27.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 0.95, 0.06), 560, 1250, 0, 0, gt);
  piazza(ctx, gt, { n: 0.55, ...tw(gt), noFountain: true });
  folkSet(ctx, gt);
  const k = easeOut(seg(gt, 24.9, 27.4));
  drawLeo(ctx, lerp(-60, 400, k), 1840, 0.5, leo(gt, { expr: 'shock', mouth: 0.35, walk: k < 0.98 ? gt * 1.2 : NaN, turn: 0.5, look: [0.5, -0.3] }));
  drawCat(ctx, lerp(-200, 250, k), 1860, 0.38, fuffi(gt, { run: k < 0.98 ? gt * 1.2 : NaN, look: [0.6, 0] }));
});
shot(27.6, 30.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.75, 0.08), 330, 1420, 0, 0, gt);
  piazza(ctx, gt, { n: 0.55, ...tw(gt), noFountain: true, px: 0.1 });
  townsfolk(ctx, 280, 1660, 0.6, 'lady', gt, { zzz: 1, seed: 0.1 });
  const k = easeInOut(seg(gt, 27.6, 30.0));
  drawLeo(ctx, lerp(720, 460, k), 1900, 0.62, leo(gt, { expr: 'shock', mouth: 0.4, walk: gt * 0.9, turn: -0.4, flip: true, look: [-0.8, -0.3] }));
});
shot(30.0, 32.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.45, 0.06), 540, 1330, 0, 0, gt);
  piazza(ctx, gt, { n: 0.55, ...tw(gt), noFountain: true, px: 0.15 });
  townsfolk(ctx, 300, 1760, 0.68, 'lady', gt, { zzz: 1, seed: 0.1 });
  const wave = Math.sin(gt * 9);
  drawLeo(ctx, 790, 1800, 0.74, leo(gt, { expr: 'worry', look: [-0.9, -0.2], turn: -0.35, hands: [[-200 + wave * 30, -640], [150, -172]] }));
  drawCat(ctx, 1000, 1820, 0.4, fuffi(gt, { look: [-0.7, 0], wag: 0.5 }));
});
shot(32.4, 34.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.7, 0.08), 620, 1300, 0, 0, gt);
  piazza(ctx, gt, { n: 0.6, ...tw(gt), noFountain: true, px: 0.3 });
  townsfolk(ctx, 620, 1700, 1.0, 'kid', gt, { zzz: 1, seed: 0.8 });
});
shot(34.6, 36.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.25, 0.06), 600, 1400, 0, 0, gt);
  piazza(ctx, gt, { n: 0.6, ...tw(gt), noFountain: true, px: 0.25 });
  townsfolk(ctx, 640, 1000, 0.85, 'pigeon', gt, { zzz: 1, seed: 0.3 });
  drawLeo(ctx, 430, 1900, 0.62, leo(gt, { expr: 'shock', mouth: 0.3, look: [0.4, -1], headTilt: -0.1, turn: 0.2 }));
  drawCat(ctx, 760, 1900, 0.45, fuffi(gt, { look: [-0.2, -1], wag: 1 }));
});

// ======================= SCENA 5 · SI STA FERMANDO (36.6 – 48.2)
shot(36.6, 40.0, 'whoosh', (ctx, gt, lt) => {
  // dal basso: l'orologio sembra gigantesco
  cam(ctx, push(lt, 3.4, 0.95, 0.06), 540, 1290, 0, 0, gt);
  evenSky(ctx, gt, 0.75, 2300, { moonX: 1000, moonY: 0 });
  clockTower(ctx, 540, 2200, 2.0, gt, tw(gt));
  ctx.fillStyle = vgrad(ctx, 2150, 2700, [[0, '#6a5a8a'], [1, '#3e3460']]); ctx.fillRect(X0 - 400, 2150, X1 - X0 + 800, 700);
  drawLeo(ctx, 430, 2260, 0.55, leo(gt, { back: true, headTilt: -0.05 }));
  drawCat(ctx, 640, 2260, 0.42, fuffi(gt, { look: [-0.3, -0.8] }));
});
shot(40.0, 42.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 3.0, 0.08), 540, 780, 0, 0, gt);
  piazza(ctx, gt, { n: 0.7, ...tw(gt), noFountain: true, lamps: false });
  const out = pulse(gt, 40.9, 0.5);
  if (out > 0) for (let i = 0; i < 6; i++) sparkle(ctx, 540 + Math.cos(i) * 60 * (1 + out), 780 + Math.sin(i * 2) * 60 * (1 + out), 14, '#ffd27a', out);
});
shot(42.6, 45.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.75, 0.06), 560, 1330, 0, 0, gt);
  piazza(ctx, gt, { n: 0.75, ...tw(gt), noFountain: true, px: 0.2 });
  tint(ctx, 'rgba(20,10,60,0.15)');
  drawLeo(ctx, 500, 1900, 0.82, leo(gt, { expr: 'worry', look: [0.3, -0.9], headTilt: 0.06, turn: 0.15, hands: [[-150, -172], [120, -320]], armsFront: true }));
  const k = easeInOut(seg(gt, 43.1, 44.0)), fx = lerp(820, 600, k), fy = lerp(1900, 1900 - 0.82 * 400, k) - Math.sin(k * Math.PI) * 220;
  drawCat(ctx, fx, fy, 0.42, fuffi(gt, { look: [-0.4, -0.6], wag: 0.6 }));
});
shot(45.4, 48.2, 'cut', (ctx, gt, lt) => {
  const th = pulse(gt, 46.0, 0.5);
  cam(ctx, push(lt, 2.8, 1.0, 0.04) + th * 0.04, 540, 1250, 0, th * 0.5, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt), noFountain: true });
  folkSet(ctx, gt, { zzz: 0.4 });
  drawLeo(ctx, 430, 1880, 0.46, leo(gt, { back: true }));
  drawCat(ctx, 430 + 46, 1880 - 0.46 * 400, 0.24, fuffi(gt));
  tint(ctx, `rgba(10,5,40,${0.15 + th * 0.2})`);
});

// ======================= SCENA 6 · MANCA UN PEZZO (48.2 – 59.8)
shot(48.2, 51.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.9, 0.08), 470, 1080, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: smooth(seg(gt, 48.5, 49.3)) }), noFountain: true, lamps: false });
  drawLeo(ctx, 330, 1480, 0.62, leo(gt, { back: true, headTilt: 0.12 }));
  drawCat(ctx, 330 + 62, 1480 - 0.62 * 400, 0.3, fuffi(gt, { look: [0.4, -0.4] }));
});
shot(51.0, 53.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.12), 600, 960, 0, 0, gt);
  gearPanel(ctx, gt, { speed: 0.04 });
});
shot(53.4, 56.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 2.0, 0.06), 600, 1390, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: 1 }), noFountain: true, lamps: false, px: 0.15 });
  tint(ctx, 'rgba(20,10,60,0.15)');
  drawLeo(ctx, 450, 1900, 0.9, leo(gt, { expr: 'worry', look: [0.8, -0.3], turn: 0.35 }));
  drawCat(ctx, 450 + 0.9 * 110, 1900 - 0.9 * 400, 0.5, fuffi(gt, { halfEye: 0.7, look: [0, 0], tilt: -0.05 }));
});
shot(56.4, 59.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 3.6, 0.08), 600, 1470, 0, 0, gt);
  piazza(ctx, gt, { n: 0.85, ...tw(gt, { hatch: 1 }), noFountain: true, lamps: false, px: 0.15 });
  tint(ctx, 'rgba(20,10,60,0.2)');
  glow(ctx, 550, 1420, 300, 'rgba(255,220,120,0.5)', 0.5 + 0.2 * Math.sin(gt * 3));
  drawLeo(ctx, 450, 1900, 0.9, leo(gt, { expr: 'worry', look: [0.8, -0.4], turn: 0.35 }));
  drawCat(ctx, 450 + 0.9 * 110, 1900 - 0.9 * 400, 0.5, fuffi(gt, { halfEye: 1, look: [0, 0], wag: 0.4 }));
});

// ======================= SCENA 7 · SCEGLI (59.8 – 77.9)
const RIM = 1750;   // oggetti appoggiati sul bordo della fontana
function fountainClose(ctx, gt, o = {}) {
  piazza(ctx, gt, { n: 0.85, ...tw(gt), noFountain: true, lamps: true, px: o.px || 0 });
  ctx.save(); ctx.translate(540, RIM + 60); ctx.scale(1.9, 1.9); ctx.translate(-540, -1700); fountain(ctx, 540, 1700, 1, gt); ctx.restore();
}
const appear = (gt, a) => easeBack(seg(gt, a, a + 0.6));
shot(59.8, 62.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.1, 0.06), 540, 1350, 0, 0, gt);
  fountainClose(ctx, gt);
  const ka = appear(gt, 60.5), kb = appear(gt, 61.1);
  if (ka > 0) goldKey(ctx, 300, RIM - 60, 0.85 * ka, -0.3, gt, ka);
  if (kb > 0) magicBell(ctx, 790, RIM - 30, 0.85 * kb, 0.1, gt, kb);
});
shot(62.6, 63.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.2, 2.6, 0.1), 300, RIM - 120, 0, 0, gt);
  fountainClose(ctx, gt);
  goldKey(ctx, 300, RIM - 60, 0.85, -0.3 + Math.sin(gt * 2) * 0.03, gt, 1);
});
shot(63.8, 65.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 2.6, 0.1), 790, RIM - 120, 0, 0, gt);
  fountainClose(ctx, gt);
  magicBell(ctx, 790, RIM - 30, 0.85, 0.1, gt, 1, pulse(gt, 64.0, 0.9));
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
shot(65.8, 68.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.45, 0.06), 540, 1560, 0, 0, gt);
  fountainClose(ctx, gt, { px: 0.1 });
  goldKey(ctx, 300, RIM - 60, 0.85, -0.3, gt, 1);
  magicBell(ctx, 790, RIM - 30, 0.85, 0.1, gt, 0.5);
  drawLeo(ctx, 560, 2120, 0.8, leo(gt, { expr: 'neutral', look: [-0.9, 0.3], turn: -0.35, headTilt: -0.05 }));
  // pensiero: l'orologio riparte, Leo da solo
  thought(ctx, 420, 1250, easeBack(seg(gt, 66.4, 66.9)), (c) => {
    c.fillStyle = '#ffe9a8'; c.fillRect(-250, -200, 500, 400);
    c.save(); c.translate(0, 150); c.scale(0.32, 0.32); clockTower(c, 0, 0, 1, gt, { hh: 9, mm: 0, light: 1 }); c.restore();
    for (let i = 0; i < 6; i++) sparkle(c, Math.cos(i + gt) * 150, -40 + Math.sin(i * 2 + gt) * 90, 16, '#ffc93c', 0.5 + 0.5 * Math.sin(gt * 4 + i));
  });
});
shot(68.9, 72.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.45, 0.06), 540, 1560, 0, 0, gt);
  fountainClose(ctx, gt, { px: -0.1 });
  goldKey(ctx, 300, RIM - 60, 0.85, -0.3, gt, 0.5);
  magicBell(ctx, 790, RIM - 30, 0.85, 0.1, gt, 1);
  drawLeo(ctx, 520, 2120, 0.8, leo(gt, { expr: gt > 70.6 ? 'worry' : 'neutral', look: [0.9, 0.3], turn: 0.35, headTilt: 0.05 }));
  // pensiero: chi risponderà alla campanella?
  thought(ctx, 660, 1250, easeBack(seg(gt, 69.3, 69.8)), (c) => {
    c.fillStyle = '#c8ecff'; c.fillRect(-250, -200, 500, 400);
    for (const [dx, sc] of [[-120, 0.9], [0, 1.1], [120, 0.8]]) { c.save(); c.translate(dx, 160); c.scale(sc, sc); c.fillStyle = '#4a5a8a'; c.fill(blob([[-50, 0], [-46, -120], [0, -170], [46, -120], [50, 0]], 0.6)); c.fill(circle(0, -190, 42)); c.restore(); }
    for (const [dx, dy] of [[-120, -110], [0, -150], [120, -90]]) txt(c, '?', dx, dy, { size: 80, fill: BLU, lw: 8, shadow: false, sc: 1 + 0.08 * Math.sin(gt * 5 + dx) });
  });
});
shot(72.9, 76.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.7, 2.2, 0.08), 560, 1640, 0, 0, gt);
  fountainClose(ctx, gt, { px: 0.05 });
  goldKey(ctx, 300, RIM - 60, 0.85, -0.3, gt, 0.8);
  magicBell(ctx, 790, RIM - 30, 0.85, 0.1, gt, 0.8);
  drawCat(ctx, 560, RIM - 20, 0.5, fuffi(gt, { look: [0, 0], wag: 1, halfEye: gt > 75.6 ? 0.8 : 0 }));
});
shot(76.6, SPLIT, 'cut', (ctx, gt, lt) => {
  // 1 s di silenzio: Leo decide
  cam(ctx, push(lt, 1.3, 2.4, 0.08), 540, 1020, 0, 0, gt);
  evenSky(ctx, gt, 0.9, 1800);
  glow(ctx, 160, 1250, 520, 'rgba(255,214,90,0.8)', 0.8 + 0.2 * Math.sin(gt * 5));
  glow(ctx, 920, 1250, 520, 'rgba(130,210,255,0.8)', 0.8 + 0.2 * Math.sin(gt * 5 + 2));
  drawLeo(ctx, 540, 1700, 0.85, leo(gt, { expr: 'determined', look: [Math.sin(gt * 3) * 0.6, 0] }));
});

// ---------------------------------------------------------------- schermata finale A / B
function panelKey(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe38a'); g.addColorStop(1, '#ffb347'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.translate(x + w / 2, y + h * 0.62); ctx.rotate(gt * 0.15); for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -90); ctx.lineTo(900, 90); ctx.fill(); } ctx.restore();
  const fx = x + w / 2, fy = y + h - 110;
  ctx.save(); ctx.translate(fx + 120, fy + 20); ctx.scale(0.42, 0.42); clockTower(ctx, 0, 0, 1, gt, { hh: 9, mm: 0, light: 1 }); ctx.restore();
  drawLeo(ctx, fx - 70, fy, 0.5, { t: gt, expr: 'determined', blink: blinkAt(gt, 21), turn: 0.4, look: [0.6, -0.4], hands: [[-150, -172], [170, -600]], extra: (c) => goldKey(c, 190, -660, 0.9, -0.8, gt, 1) });
}
function panelBell(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2f7a'); g.addColorStop(0.55, '#4f8fe0'); g.addColorStop(1, '#9fe0ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const fx = x + w / 2, fy = y + h - 110;
  for (const [dx, sc] of [[-150, 0.8], [0, 1], [150, 0.75]]) { ctx.save(); ctx.translate(fx + dx, fy - 330); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(30,40,90,0.55)'; ctx.fill(blob([[-50, 0], [-46, -120], [0, -170], [46, -120], [50, 0]], 0.6)); ctx.fill(circle(0, -190, 42)); ctx.restore(); txt(ctx, '?', fx + dx, fy - 560 * sc - 40, { size: 70, fill: '#fff', lw: 8, shadow: false, sc: 1 + 0.08 * Math.sin(gt * 5 + dx) }); }
  drawLeo(ctx, fx, fy, 0.5, { t: gt, expr: 'happy', blink: blinkAt(gt, 22), look: [0.4, -0.4], hands: [[-150, -172], [170, -600]], extra: (c) => magicBell(c, 190, -640, 0.8, 0.2, gt, 1, 1) });
}
E.choiceShot(SPLIT, { A: { label: 'LA CHIAVE', panel: panelKey }, B: { label: 'LA CAMPANELLA', panel: panelBell }, abAt: 81.2, commentsAt: 82.0, finalAt: 83.4 });
