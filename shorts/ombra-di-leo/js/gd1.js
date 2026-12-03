// IL GATTO CHE TUTTI HANNO DIMENTICATO — Episodio 1/5 «Nessuno si ricorda di Fuffi». Verticale 1080×1920, 24 fps, 90 s.
// Gancio: il gatto di Leo non esiste più per nessuno. Mini-colpo di scena (0:55): dietro la biblioteca, il Custode delle Lanterne
// con una piccola luce a forma di gatto. Finale: il biglietto (5 lanterne, 5 tramonti), un miagolio lontano, scelta A/B.
// Indizio nascosto (mai commentato): le impronte del Custode sono azzurre, quelle di Fuffi dorate · Leo usa una penna blu.
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, blob, line, curve, rng } from './draw.js';
import { drawLeo, drawNonna, drawCat } from './characters.js';
import { room, kitchen, street, vignette } from './backgrounds.js';
import { classroom, schoolyard } from './backgrounds2.js';
import { createVideo, YEL } from './engine.js';
import { torch } from './messaggio_bg.js';
import { fuffiG, ROSA, ghostCat, bell, pawPrint, shoePrint, catSil, holePhoto, fridge, catBed, bowlGhost, notebook, swing, libraryBack, blueLantern, custodeL, mysteryNote, makeGdHUD, sunsetClock, GOLD } from './gd_bg.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const END = 83.7;

const E = createVideo({
  DUR, timeline: 'data/timeline_gd1.json', titleUntil: 1.95, titleY: 640, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO CHE TUTTI', 74, '#fff'], ['HANNO DIMENTICATO', 80, YEL], ['EPISODIO 1', 50, '#9fe0ff']],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0, END - 0.9),
  scenes: [
    { t: 0, label: 'MATTINA' },
    { t: 21.8, label: 'A SCUOLA' },
    { t: 37.4, label: 'CORTILE' },
    { t: 45.9, label: 'IMPRONTE', labelCol: '#ffe08a' },
    { t: 52.0, label: 'BIBLIOTECA', labelCol: '#9fe0ff' },
    { t: 66.8, label: 'TRAMONTO', labelCol: '#ffb38a' },
    { t: 77.4, label: 'NOTTE', labelCol: '#c9b8ff' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark, screen } = E;
const HUD = makeGdHUD(E, { day: 1, base: 0, lit: [], pulses: [71.0, 75.8] });

const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const nar = (t, o = {}) => ({ t, mouth: 0, blink: blinkAt(t, 7), ...o });
const rosa = (t, o = {}) => ({ t, mouth: talk('nonna', t), blink: blinkAt(t, 13), pal: ROSA, ...o });
const tom = (t, o = {}) => ({ t, kid: 'tom', mouth: talk('tommaso', t), blink: blinkAt(t, 21), ...o });
const mia = (t, o = {}) => ({ t, kid: 'mia', mouth: talk('mia', t), blink: blinkAt(t, 23), ...o });
const nonnaPh = (c, x, y, s) => drawNonna(c, x, y, s, { t: 0, pal: ROSA, expr: 'happy', mouth: 0.4, noGroundShadow: true });
// il disegno del gatto appeso in camera è diventato un foglio vuoto (sagoma tratteggiata)
const blankDrawing = (ctx, x, y, r) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(r);
  ctx.fillStyle = 'rgba(80,30,40,0.18)'; ctx.fill(rrect(-86, -66, 180, 140, 6));
  tone(ctx, rrect(-90, -70, 180, 140, 6), '#fffaf0', '#efe6d4', 0, -6, 4);
  ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(90,80,120,0.6)'; ctx.stroke(catSil(0, 55, 110)); ctx.restore();
};
const leoRoom = (gt, o = {}) => (ctx) => room(ctx, gt, { day: o.night ? 0 : 1, night: o.night || 0, skipDrawing: 'cat', blankDrawing, lamp: o.lamp, dark: o.dark });
// mano di Leo (manica gialla) che entra dall'alto a destra verso (x,y)
function leoHand(ctx, x, y, s, rot = 0.5, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  tone(ctx, blob([[-70, -60], [70, -60], [90, -700], [-90, -700]], 0.2), '#ffc93a', '#f09e26', 0, 0, 6);
  tone(ctx, rrect(-80, -110, 160, 70, 30), '#f09e26', '#d88a1c', 0, 0, 6);
  tone(ctx, blob([[-64, -60], [64, -60], [76, 30], [40, 80], [-40, 80], [-76, 30]], 0.6), '#ffd9bd', '#efb08f', 0, 8, 6);
  if (!o.fist) for (let i = 0; i < 4; i++) tone(ctx, rrect(-60 + i * 31, 40, 28, 70 + (i === 1 || i === 2 ? 14 : 0), 14), '#ffd9bd', '#efb08f', 0, 6, 5);
  ctx.restore();
}
// palmo aperto visto dall'alto (per il campanellino in mano)
function palm(ctx, x, y, s, close = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, blob([[-60, 300], [60, 300], [120, 560], [-120, 560]], 0.3), '#ffc93a', '#f09e26', 0, 0, 7);
  tone(ctx, blob([[-170, 40], [-120, -60], [0, -90], [130, -60], [180, 40], [130, 260], [0, 320], [-130, 260]], 0.6), '#ffd9bd', '#efb08f', 0, 10, 7);
  for (let i = 0; i < 4; i++) { const a = -0.5 + i * 0.33, len = 150 - Math.abs(i - 1.5) * 20 - close * 70; ctx.save(); ctx.translate(-105 + i * 70, -70); ctx.rotate(a * 0.3); tone(ctx, rrect(-30, -len, 60, len + 30, 30), '#ffd9bd', '#efb08f', 0, 6, 6); ctx.restore(); }
  ctx.save(); ctx.translate(170, 80); ctx.rotate(0.9 - close * 0.6); tone(ctx, rrect(-32, -130, 64, 150, 32), '#ffd9bd', '#efb08f', 0, 6, 6); ctx.restore();
  curve(ctx, -90, 120, 0, 170, 90, 110, 4, '#e0a080');
  ctx.restore();
}
function speedLines(ctx, k, dir = 1, seed = 3) {
  if (k <= 0) return; screen(ctx, () => { const R = rng(seed); ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const y = R() * 1920, w = 200 + R() * 400, x = (R() * 1400) - 200; ctx.fillRect(dir > 0 ? x : 1080 - x - w, y, w, 5 + R() * 5); } ctx.restore(); });
}
const ground = (ctx, col = '#a89cb8') => { ctx.fillStyle = col; ctx.fillRect(-500, -500, 2100, 2900); ctx.save(); ctx.globalAlpha = 0.18; for (let i = -6; i < 20; i++) line(ctx, [[-500, i * 160], [1600, i * 160 + 40]], 5, '#5a5070'); for (let i = -6; i < 16; i++) line(ctx, [[i * 180, -500], [i * 180 + 60, 2400]], 4, '#5a5070'); ctx.restore(); };

// ======================= GANCIO (0 – 5.4)
shot(0, 1.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.55, 0.1), 640, 1560, 0, 0, gt);
  leoRoom(gt)(ctx);
  catBed(ctx, 520, 1680, 0.95, gt, {});
  bowlGhost(ctx, 860, 1720, 1.0);
  vignette(ctx, 'rgba(40,10,30,0.5)', 1);
});
shot(1.9, 3.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 1.0, 0.06), 540, 960, 0, pulse(gt, 2.24, 0.3) * 0.4, gt);
  leoRoom(gt)(ctx);
  drawLeo(ctx, 540, 1960, 1.5, nar(gt, { expr: 'shock', look: [0, 0.5], headTilt: 0.05, hands: [[-170, -300], [170, -300]] }));
});
shot(3.3, 5.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 1.0, 0.07), 560, 1060, 0, 0, gt);
  leoRoom(gt)(ctx);
  drawLeo(ctx, 520, 1820, 1.2, nar(gt, { expr: 'worry', look: [0.5, -0.2], hands: [[-150, -172], [190, -500]], armsFront: true }));
  bell(ctx, 520 + 200 * 1.2, 1820 - 560 * 1.2, 0.75, gt, pulse(gt, 4.3, 0.8), { glow: 0.6 + 0.3 * pulse(gt, 4.3, 0.8) });
});

// ======================= MATTINA · cucina (5.4 – 21.8)
shot(5.4, 8.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.05, 0.06), 540, 1180, 0, 0, gt);
  kitchen(ctx, gt, {});
  drawNonna(ctx, 800, 1720, 0.82, rosa(gt, { flip: true, turn: seg(gt, 7.6, 8.1) * 0.6 - 0.3, look: [-0.5, 0], hands: [[-160, -330], [120, -300]] }));
  const k = easeOut(seg(gt, 5.4, 6.4));
  drawLeo(ctx, lerp(-100, 300, k), 1780, 0.8, leo(gt, { walk: k < 1 ? gt * 1.6 : undefined, expr: 'worry', look: [0.6, 0], hands: [[-150, -172], [200, -420]] }));
});
shot(8.6, 11.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.0, 0.06), 540, 960, 0, 0, gt);
  kitchen(ctx, gt, {});
  drawNonna(ctx, 540, 2000, 1.55, rosa(gt, { expr: 'happy', look: [0.3, 0], headTilt: Math.sin(gt * 1.4) * 0.05 + 0.05, hands: [[-150, -300], [150, -300]] }));
});
shot(11.7, 13.9, 'cut', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, 12.6, 13.5));
  cam(ctx, lerp(1.0, 2.0, k), lerp(540, 470, k), lerp(980, 560, k), 0, pulse(gt, 13.48, 0.3) * 0.3, gt);
  kitchen(ctx, gt, {});
  fridge(ctx, 540, 1900, 1.2, gt, { nonna: nonnaPh });
});
shot(13.9, 16.0, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#eef2f8'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.1, 1.0, 0.1), 600, 980, 0, 0, gt);
  holePhoto(ctx, 540, 960, 820, 980, 0.03, 'leo', gt, { cap: 'Io e Fuffi ♥' });
  vignette(ctx, 'rgba(40,30,70,0.35)', 1);
});
shot(16.0, 18.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.06), 540, 1300, 0, 0, gt);
  leoRoom(gt)(ctx);
  catBed(ctx, 540, 1650, 2.0, gt, { heat: smooth(seg(gt, 17.3, 17.9)) });
  const k = easeOut(seg(gt, 16.1, 16.8));
  leoHand(ctx, lerp(900, 600, k), lerp(900, 1370, k), 1.1, 0.45);
});
shot(18.2, 19.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 1.0, 0.05), 540, 1000, 0, 0, gt);
  leoRoom(gt)(ctx);
  drawLeo(ctx, 540, 1900, 1.35, nar(gt, { expr: 'worry', look: [0.2, 0.6], headTilt: 0.12, hands: [[-60, -300], [60, -300]], armsFront: true }));
  bell(ctx, 540, 1900 - 330 * 1.35, 0.55, gt, 0, { glow: 0.5 });
});
shot(19.8, 21.8, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#f4b27a'; ctx.fillRect(0, 0, 1080, 1920);
  glow(ctx, 540, 900, 900, 'rgba(255,230,170,0.8)', 1);
  const R = rng(5); for (let i = 0; i < 9; i++) glow(ctx, R() * 1080, R() * 1920, 80 + R() * 80, 'rgba(255,240,200,0.6)', 0.6);
  cam(ctx, push(lt, 2.0, 1.0, 0.08), 540, 980, 0, 0, gt);
  palm(ctx, 540, 1100, 1.5, smooth(seg(gt, 21.3, 21.8)) * 0.6);
  const ring = Math.max(pulse(gt, 20.95, 0.9), 0);
  bell(ctx, 540, 1215, 1.35, gt, ring, { glow: 0.5 + ring * 0.5 });
});

// ======================= A SCUOLA (21.8 – 37.4)
shot(21.8, 24.7, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.0, 0.05), 540, 1180, 0, 0, gt);
  classroom(ctx, gt, {});
  drawLeo(ctx, 780, 1800, 0.82, tom(gt, { mouth: 0, flip: true, look: [-0.6, 0], turn: -0.3, expr: 'neutral' }));
  const k = easeOut(seg(gt, 21.9, 22.8));
  drawLeo(ctx, lerp(-120, 330, k), 1810, 0.84, leo(gt, { walk: k < 1 ? gt * 2 : undefined, expr: 'worry', look: [0.6, 0], hands: [[-150, -172], [190, -560]] }));
});
shot(24.7, 28.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.0, 0.06), 540, 960, 0, 0, gt);
  classroom(ctx, gt, {});
  const sh = smooth(seg(gt, 25.3, 25.7)) * (1 - smooth(seg(gt, 26.9, 27.4)));
  drawLeo(ctx, 540, 2000, 1.42, tom(gt, { expr: 'worry', look: [-0.2, -0.1], headTilt: -0.08 + sh * 0.06, hands: [[-200 - sh * 40, -420 - sh * 60], [200 + sh * 40, -420 - sh * 60]] }));
  mark(ctx, '?', 850, 640, easeBack(seg(gt, 25.3, 25.6)), 0.15);
});
shot(28.0, 31.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.0, 0.06), 540, 960, 0, 0, gt);
  classroom(ctx, gt, {});
  drawLeo(ctx, 540, 2000, 1.42, mia(gt, { expr: 'determined', look: [0.35, 0], headTilt: 0.07, hands: [[-60, -330], [60, -320]], armsFront: true }));
});
shot(31.0, 34.6, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#c98a52'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 14; i++) line(ctx, [[0, i * 150 + 40], [1080, i * 150 + 60]], 6, '#a06a38'); ctx.restore();
  cam(ctx, push(lt, 3.6, 0.95, 0.12), 540, 980, -0.04, 0, gt);
  notebook(ctx, 540, 980, 1.0, gt, { paw: 0, pen: true, penX: 250 - 20 * Math.sin(gt * 3), penY: 60 });
});
shot(34.6, 37.4, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#c98a52'; ctx.fillRect(0, 0, 1080, 1920);
  const k = easeInOut(seg(gt, 34.6, 35.6));
  cam(ctx, lerp(1.2, 2.2, k), lerp(640, 880, k), lerp(1060, 1230, k), -0.04, 0, gt);
  notebook(ctx, 540, 980, 1.0, gt, { paw: smooth(seg(gt, 35.3, 36.1)) });
});

// ======================= CORTILE (37.4 – 45.9)
shot(37.4, 39.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.07), 540, 1040, 0, 0, gt);
  schoolyard(ctx, gt, {});
  drawLeo(ctx, 540, 1900, 1.25, nar(gt, { expr: 'shock', look: [0.3, -0.3], hands: [[-150, -172], [180, -470]], armsFront: true, backpack: true }));
  const v = smooth(seg(gt, 37.5, 37.8));
  bell(ctx, 540 + 190 * 1.25 + Math.sin(gt * 60) * 6 * v, 1900 - 520 * 1.25, 0.7, gt, v, { glow: 0.5 + 0.5 * v });
});
shot(39.6, 41.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.05, 0.08), 640, 1260, 0, 0, gt);
  schoolyard(ctx, gt, {});
  swing(ctx, 700, 1760, 0.95, gt, Math.sin(gt * 2.2) * 0.12, (c, sx, sy) => ghostCat(c, sx, sy, 0.9, gt, smooth(seg(gt, 40.4, 41.2)) * 0.6, { seed: 5 }));
});
shot(41.4, 42.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 1.0, 0.08), 540, 960, 0, pulse(gt, 41.55, 0.35) * 0.4, gt);
  schoolyard(ctx, gt, {});
  drawLeo(ctx, 540, 2000, 1.5, leo(gt, { expr: 'shock', look: [0.4, -0.2], hands: [[-200, -470], [200, -470]], tuftKick: 0.3 }));
});
shot(42.8, 45.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.6, 0.06), 700, 1280, 0, 0, gt);
  schoolyard(ctx, gt, {});
  const a = (0.75 + 0.15 * Math.sin(gt * 9)) * (1 - smooth(seg(gt, 44.9, 45.5)));
  swing(ctx, 700, 1760, 0.95, gt, Math.sin(gt * 2.2) * 0.12, (c, sx, sy) => {
    ghostCat(c, sx, sy, 0.9, gt, a, { seed: 5, look: [-0.3, 0.1], blink: blinkAt(gt, 41) });
    if (gt > 44.9) { const k = seg(gt, 44.9, 45.7); for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; sparkle(c, sx + Math.cos(an) * 180 * k, sy - 130 + Math.sin(an) * 160 * k, 24, '#fff2b0', 1 - k); } }
  });
});

// ======================= IMPRONTE (45.9 – 52.0)
const PAWS = [[540, 1800, -0.1], [620, 1600, 0.1], [520, 1400, -0.12], [610, 1200, 0.12], [510, 1000, -0.1], [600, 800, 0.1], [520, 600, -0.1], [600, 400, 0.08]];
shot(45.9, 49.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.7, 1.0, 0.08), 560, 1000 - lt * 30, 0, 0, gt);
  ground(ctx);
  PAWS.forEach(([x, y, r], i) => { const on = seg(gt, 47.4 + i * 0.22, 47.6 + i * 0.22); if (on > 0) pawPrint(ctx, x, y, 1.6, r, GOLD, smooth(on), 0.8 * on); if (on > 0 && on < 1) sparkle(ctx, x, y, 40, '#fff3b0', Math.sin(on * Math.PI)); });
  // le scarpe di Leo in basso
  for (const q of [-1, 1]) tone(ctx, ellipse(560 + q * 80, 2080, 70, 100), '#ffffff', '#d9d4e6', 0, -8, 6);
});
shot(49.6, 52.0, 'cut', (ctx, gt, lt) => {
  const lx = lerp(200, 820, seg(gt, 49.6, 52.0));
  cam(ctx, 1.0, lerp(400, 700, seg(gt, 49.6, 52.0)), 1150, 0, 0, gt);
  street(ctx, gt, { px: lx / 800, sunset: 0.3 });
  for (let i = 0; i < 9; i++) { const x = 100 + i * 150, fade = 1 - smooth(seg(gt, 50.2 + i * 0.12, 51.1 + i * 0.12)); pawPrint(ctx, x, 1700 + (i % 2) * 40, 0.8, Math.PI / 2, GOLD, fade * (x > lx - 100 ? 1 : 0.6), 0.6); }
  drawLeo(ctx, lx, 1760, 0.75, nar(gt, { walk: gt * 2.4, expr: 'determined', look: [0.6, 0.3], lean: 0.12, hands: [[-170, -250], [170, -150]] }));
});

// ======================= BIBLIOTECA (52.0 – 66.8)
shot(52.0, 54.9, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.0, 0.05), 480, 1100, 0, 0, gt);
  libraryBack(ctx, gt, { dusk: 0.55, bins: false });
  for (let i = 0; i < 6; i++) pawPrint(ctx, 380 + i * 90, 1620 - i * 30, 0.7, Math.PI / 2 - 0.2, GOLD, 0.8, 0.5);
  // Leo spunta da dietro il bidone
  const k = easeOut(seg(gt, 52.4, 53.2));
  drawLeo(ctx, 250, 1470 + (1 - k) * 260, 0.85, nar(gt, { expr: 'worry', look: [0.7, 0], turn: 0.3, hands: [[-120, -560], [130, -560]] }));
  for (const [bx, col, colS] of [[-400, '#4a9a7a', '#357a5e']]) { tone(ctx, blob([[bx - 90, 1480], [bx - 100, 1180], [bx + 100, 1180], [bx + 90, 1480]], 0.1), col, colS, 0, 0, 7); tone(ctx, rrect(bx - 115, 1150, 230, 46, 16), colS, colS, 0, 0, 6); }
});
shot(54.9, 57.0, 'cut', (ctx, gt, lt) => {
  // a terra: le impronte dorate di Fuffi arrivano… fino alle scarpe del Custode, che lascia impronte azzurre (indizio: mai commentato)
  cam(ctx, push(lt, 2.1, 1.0, 0.06), 540, 1100, 0, 0, gt);
  ground(ctx, '#8f86a3');
  glow(ctx, 640, 700, 700, 'rgba(120,220,255,0.6)', 0.7);
  for (let i = 0; i < 5; i++) pawPrint(ctx, 300 + i * 70, 1800 - i * 220, 1.2, -0.25 + (i % 2) * 0.2, GOLD, 0.95, 0.6);
  for (let i = 0; i < 4; i++) shoePrint(ctx, 820 - (i % 2) * 130, 1850 - i * 300, 1.2, 0.05, '#7fe0ff', 0.9, 0.7);
  // orlo del cappotto e scarpe in alto
  ctx.save(); ctx.translate(640, 640);
  tone(ctx, blob([[-260, -700], [260, -700], [300, 40], [-300, 40]], 0.2), '#8f95a8', '#6f7488', 20, 0, 7);
  for (const q of [-1, 1]) { tone(ctx, rrect(q * 90 - 40, 30, 80, 140, 20), '#3f4558', '#2e3344', 0, 0, 6); tone(ctx, ellipse(q * 100, 190, 100, 46), '#2e3344', '#1f2330', 0, -6, 6); }
  ctx.restore();
  blueLantern(ctx, 920, 220, 1.1, gt, { k: 0.9 });
});
shot(57.0, 59.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.05), 560, 1000, 0, 0, gt);
  libraryBack(ctx, gt, { dusk: 0.65, bins: false });
  custodeL(ctx, 560, 1660, 1.0, gt, { front: 1, flip: true, lantern: [150, -900], cat: 0.6 });
});
shot(59.5, 62.2, 'cut', (ctx, gt, lt) => {
  const g = ctx.createRadialGradient(540, 900, 50, 540, 900, 1100); g.addColorStop(0, '#2a4a8a'); g.addColorStop(1, '#120a30'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.7, 1.0, 0.1), 540, 1000, 0, 0, gt);
  blueLantern(ctx, 540, 560, 2.7, gt, { cat: smooth(seg(gt, 59.7, 60.6)) * (1 + 0.25 * pulse(gt, 61.18, 0.5)), k: 1 });
  line(ctx, [[540, -100], [540, 480]], 10, '#56647c');      // il manico sale verso la mano del Custode (fuori campo)
});
shot(62.2, 64.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 1.0, 0.06), 540, 1050, 0, pulse(gt, 62.82, 0.3) * 0.35, gt);
  libraryBack(ctx, gt, { dusk: 0.7, bins: false });
  const turned = gt > 62.75;
  custodeL(ctx, 520, 1520, 0.78, gt, { front: turned ? 1 : 0, flip: !turned, lantern: turned ? [150, -620] : [150, -620], cat: 0.4 });
  // Leo in primo piano, nascosto dietro il bidone
  drawLeo(ctx, 850, 2380, 1.45, nar(gt, { expr: 'shock', look: [-0.6, -0.2], turn: -0.3, hands: [[-150, -560], [150, -560]] }));
  tone(ctx, blob([[600, 2100], [590, 1700], [1100, 1700], [1090, 2100]], 0.1), '#5a7fc8', '#4262a6', 0, 0, 7);
  tone(ctx, rrect(570, 1660, 560, 60, 20), '#4262a6', '#4262a6', 0, 0, 6);
});
shot(64.3, 66.8, 'cut', (ctx, gt, lt) => {
  const lx = lerp(900, 120, seg(gt, 64.3, 66.8));
  cam(ctx, 1.0, lerp(700, 380, seg(gt, 64.3, 66.8)), 1150, 0, 0.15, gt);
  street(ctx, gt, { px: -lx / 600, sunset: 0.7 });
  drawLeo(ctx, lx, 1760, 0.8, nar(gt, { walk: gt * 3.2, flip: true, expr: 'shock', look: [-0.6, 0], lean: -0.15, hands: [[-170, -150], [170, -260]] }));
  speedLines(ctx, 0.8, -1, Math.floor(gt * 8));
});

// ======================= TRAMONTO · il biglietto (66.8 – 77.4)
shot(66.8, 70.3, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 1.0, 0.08), 760, 1250, 0, 0, gt);
  leoRoom(gt, { night: 0.45, lamp: 0.2 })(ctx);
  // biglietto sul cuscino, con una lieve luce azzurra
  glow(ctx, 985, 1240, 160, 'rgba(120,220,255,0.9)', 0.6 + 0.3 * Math.sin(gt * 3));
  ctx.save(); ctx.translate(985, 1240); ctx.rotate(-0.1); tone(ctx, rrect(-60, -40, 120, 80, 6), '#fff3d6', '#f0dcb0', 0, 4, 4); ctx.restore();
  const k = easeOut(seg(gt, 66.9, 68.2));
  drawLeo(ctx, lerp(200, 520, k), 1820, 0.82, nar(gt, { walk: k < 1 ? gt * 1.6 : undefined, expr: 'worry', look: [0.7, -0.2] }));
});
shot(70.3, 73.4, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#2a2050'; ctx.fillRect(0, 0, 1080, 1920);
  glow(ctx, 540, 900, 900, 'rgba(255,200,150,0.35)', 1);
  cam(ctx, push(lt, 3.1, 1.0, 0.05), 540, 960, 0, 0, gt);
  mysteryNote(ctx, 540, 960, 1.05, -0.03, gt, { k: [seg(gt, 70.3, 70.7), seg(gt, 71.85, 72.25), 0, 0], icons: seg(gt, 70.85, 71.5) });
});
shot(73.4, 74.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 1.0, 0.05), 540, 960, 0, 0, gt);
  leoRoom(gt, { night: 0.55, lamp: 0.2 })(ctx);
  drawLeo(ctx, 540, 2000, 1.5, nar(gt, { expr: 'worry', look: [0, 0.5], headTilt: -0.05, hands: [[-120, -330], [120, -330]], armsFront: true }));
  ctx.save(); ctx.translate(540, 2000 - 330 * 1.5); tone(ctx, rrect(-200, -60, 400, 260, 10), '#fff3d6', '#f0dcb0', 0, 6, 5); ctx.restore();
});
shot(74.8, 77.4, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#2a2050'; ctx.fillRect(0, 0, 1080, 1920);
  const k = easeInOut(seg(gt, 74.8, 75.8));
  cam(ctx, lerp(1.25, 1.6, k), 540, lerp(1060, 1120, k), 0.02, pulse(gt, 75.78, 0.35) * 0.4, gt);
  mysteryNote(ctx, 540, 960, 1.05, -0.03, gt, { k: [1, 1, 1, seg(gt, 74.8, 75.3)], icons: 1 });
});

// ======================= NOTTE (77.4 – 83.7)
shot(77.4, 80.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.05), 640, 1160, 0, 0, gt);
  leoRoom(gt, { night: 1, lamp: -0.6, dark: 0.15 })(ctx);
  // Leo seduto nel letto, sveglio
  drawLeo(ctx, 900, 1560, 0.8, nar(gt, { expr: 'worry', look: [-0.6, -0.2], turn: -0.3, hands: [[-140, -260], [140, -260]], noGroundShadow: true }));
  tone(ctx, rrect(640, 1330, 560, 260, 46), '#5a6ab8', '#46559a', 0, -16, 6);
  const mk = easeBack(seg(gt, 79.1, 79.4)) * (1 - seg(gt, 79.8, 80.0));
  if (mk > 0) txt(ctx, 'miao…', 330, 700, { size: 70, font: 'Fredoka', weight: 700, fill: '#e8e0ff', sc: mk, rot: -0.08, lw: 10 });
});
shot(80.0, 82.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 960, 0, 0, gt);
  leoRoom(gt, { night: 1, lamp: -0.6, dark: 0.2 })(ctx);
  const look = Math.sin((gt - 80) * 2.2) * 0.7;
  drawLeo(ctx, 540, 2000, 1.5, leo(gt, { expr: 'worry', look: [look, -0.2], turn: look * 0.4, headTilt: look * -0.06, hands: [[-170, -300], [170, -300]] }));
});
shot(82.5, END, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1a1438'; ctx.fillRect(0, 0, 1080, 1920);
  glow(ctx, 760, 400, 700, 'rgba(180,190,255,0.35)', 1);
  cam(ctx, push(lt, 1.2, 1.0, 0.06), 540, 1000, 0, 0, gt);
  tone(ctx, rrect(80, 1240, 920, 70, 18), '#8a6a5a', '#6a4e40', 0, -8, 6);       // comodino
  bell(ctx, 540, 1150, 1.2, gt, pulse(gt, 82.55, 0.7), { glow: 0.5, rot: 0.2 * pulse(gt, 82.55, 1.1) });
});

// ======================= SCELTA A / B (83.7 – 90)
E.choiceShot(END, {
  abAt: 83.85, commentsAt: 85.1, finalAt: 86.5, nextText: 'Nel prossimo episodio…',
  center: (ctx, gt, k) => { if (k > 0) bell(ctx, 540, 430, 0.85 * k * (1 + 0.08 * Math.max(0, Math.sin(gt * 5))), gt, 0.4 + 0.3 * Math.sin(gt * 3), { glow: 0.7 }); },
  A: {
    label: 'VAI ALLA\nBIBLIOTECA\nSTANOTTE', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffd84a'); g.addColorStop(1, '#f0a020'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.save(); ctx.translate(x + w / 2, y + h - 60);
      flat(ctx, rrect(-230, -470, 460, 300, 16), '#4a3a8a', 6); flat(ctx, blob([[-260, -470], [0, -620], [260, -470]], 0.05), '#3a2a70', 6);
      ctx.font = '40px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a8'; ctx.fillText('BIBLIOTECA', 0, -420);
      flat(ctx, rrect(-50, -300, 100, 130, 40), '#ffe9a8', 5);
      flat(ctx, circle(170, -640, 40), '#fff4c8', 4); ctx.fillStyle = '#f0b030'; ctx.fill(circle(188, -652, 34));
      ctx.restore();
      drawLeo(ctx, x + w / 2 - 90, y + h - 30, 0.4, { t: gt, expr: 'determined', look: [0.6, 0], hands: [[-150, -172], [200, -300]], blink: blinkAt(gt, 7) });
      torch(ctx, x + w / 2 - 90 + 80, y + h - 30 - 120, 0.3, -0.5, 1, gt, 300);
    },
  },
  B: {
    label: "ASPETTA L'ALBA\nE CHIEDI AIUTO\nA MIA", panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fe6ff'); g.addColorStop(1, '#ffc6d8'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      glow(ctx, x + w / 2, y + h - 260, 300, 'rgba(255,220,150,0.95)', 1); flat(ctx, circle(x + w / 2, y + h - 230, 80), '#ffe08a', 4);
      ctx.fillStyle = '#8fd47a'; ctx.fillRect(x, y + h - 210, w, 210);
      drawLeo(ctx, x + w / 2 - 110, y + h - 40, 0.4, { t: gt, expr: 'happy', look: [0.6, 0], blink: blinkAt(gt, 7) });
      drawLeo(ctx, x + w / 2 + 110, y + h - 40, 0.4, { t: gt, kid: 'mia', expr: 'determined', flip: true, look: [-0.6, 0], blink: blinkAt(gt, 23) });
    },
  },
});
