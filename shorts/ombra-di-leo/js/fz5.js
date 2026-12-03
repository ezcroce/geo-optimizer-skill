// IL GATTO DELL'OROLOGIO — Episodio 5/5 «Ogni cinquant'anni». Verticale 1080×1920, 24 fps, 90 s (86.0 di storia + schermata finale).
// Gancio: Leo si sveglia e Fuffi non è mai esistito. Colpo di scena: la foto del 1975 è cambiata — accanto a Bruno c'è Leo.
// Finale: a mezzanotte dalla porticina esce un gattino grigio, occhi verdi, macchia a cuore: Fuffi. Ultimo twist: la macchina scatta
// di nuovo e nella foto c'è un bambino sconosciuto… con la data 2075.
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, glow, sparkle, flat, rrect, circle, ellipse, line, tone, blob, rng } from './draw.js';
import { drawLeo, drawCat, drawNonno } from './characters.js';
import { room, vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { bedBack, bedFront, tabletFront } from './messaggio_bg.js';
import { piazza } from './giorno_bg.js';
import { fuffiP, oldPhoto, photoScene, album, nonnoRoom, towerWindow, towerFace, vintageCamera, photoWall, makeSeriesHUD, endCard } from './fz_bg.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const END = 86.0;
const CLUES = [28.1, 68.9];

// ora: mattina 7:42 → (stacco) pomeriggio → sera 22:00 → 00:00 a 60.3
const CK = [[0, 462], [12.9, 463], [19.2, 466], [21.39, 467], [21.4, 1000], [51.9, 1260], [53.76, 1320], [54.6, 1320], [54.8, 1380], [55.5, 1380], [55.7, 1440], [99, 1443]];
const MIN = (t) => { for (let i = 1; i < CK.length; i++) if (t < CK[i][0]) { const [a, x] = CK[i - 1], [b, y] = CK[i]; return x + (y - x) * (t - a) / (b - a); } return 1446; };
const E = createVideo({
  DUR, timeline: 'data/timeline_fz5.json', splitAt: 999, titleUntil: 2.0, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO', 96, '#fff'], ["DELL'OROLOGIO", 84, YEL], ['EPISODIO 5 · FINALE', 50, '#9fe0ff']],
  hud: { clockX: 856 },
  clock: (t) => { const m = Math.floor(MIN(t)) % 1440; return { time: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, red: false, pulse: t > 53.7 && t < 55.7 }; },
  scenes: [
    { t: 0, label: 'TUTTO DIVERSO', labelCol: '#9fe0ff' },
    { t: 21.4, label: 'IL NONNO' },
    { t: 51.9, label: 'MEZZANOTTE', labelCol: '#ff9aa8' },
    { t: 69.9, label: 'FUFFI', labelCol: YEL },
    { t: 76.2, label: 'CLICK!', labelCol: '#ff9aa8' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark, screen } = E;
const txtS = (ctx, ...a) => screen(ctx, () => txt(ctx, ...a));
const markS = (ctx, ...a) => screen(ctx, () => mark(ctx, ...a));
const HUD = makeSeriesHUD(E, { ep: 5, clues: CLUES, base: 11 });

const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const nonno = (t, o = {}) => ({ t, mouth: talk('nonno', t), blink: blinkAt(t, 13), ...o });
const kitten = (t, o = {}) => fuffiP(t, blinkAt(t, 41), o);
const OLD = photoScene('bruno', { cat: false });     // la foto com'era
const NEW = photoScene('leobruno', { cat: false });  // la foto cambiata: Leo accanto al nonno bambino
const NOVA = photoScene('nova', { kitten: true });   // la foto del 2075

function leoRoom(ctx, gt, o = {}) {
  room(ctx, gt, { noBed: true, night: 0, lamp: -1, windowFn: towerWindow(0, { hh: 7, mm: 42, light: 0 }) });
  bedBack(ctx);
}
/** angolo dove c'era la ciotola: solo il segno sul pavimento */
function bowlSpot(ctx, x, y, s, gt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.setLineDash([18, 14]); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(60,40,80,0.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 150, 40, 0, 0, TAU); ctx.stroke(); ctx.restore();
  ctx.restore();
}
/** schermo del tablet: galleria vuota */
const emptyGallery = (k) => (c, w, h) => {
  c.fillStyle = '#f4f6fb'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2a2440'; c.font = `700 ${Math.round(h * 0.07)}px Fredoka`; c.textAlign = 'left'; c.fillText('Foto', w * 0.06, h * 0.12);
  for (let i = 0; i < 9; i++) {
    const x = w * 0.06 + (i % 3) * w * 0.31, y = h * 0.18 + Math.floor(i / 3) * h * 0.22, a = clamp(1 - k * 1.6 + i * 0.08);
    c.globalAlpha = a; c.fillStyle = ['#b8bcc8', '#9fa4b4', '#c8ccd8'][i % 3]; c.fillRect(x, y, w * 0.27, h * 0.19);
    c.fillStyle = '#8a8fa2'; c.beginPath(); c.arc(x + w * 0.135, y + h * 0.1, w * 0.06, 0, TAU); c.fill(); c.globalAlpha = 1;
  }
  if (k > 0.7) { c.fillStyle = '#8a8fa2'; c.font = `700 ${Math.round(h * 0.06)}px Fredoka`; c.textAlign = 'center'; c.fillText('Nessuna foto', w / 2, h * 0.55); }
};
/** porticina ad arco alla base della torre (primo piano) · open 0..1 */
function smallDoor(ctx, x, y, s, gt, open) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // pietra
  ctx.fillStyle = '#9a8468'; ctx.fillRect(-900, -1600, 1800, 1700);
  const R = rng(33); for (let i = 0; i < 60; i++) tone(ctx, rrect(-900 + R() * 1700, -1600 + R() * 1600, 120 + R() * 90, 60, 10), '#a8926f', '#8a7458', 0, -4, 3);
  ctx.fillStyle = '#5a4a3c'; ctx.fillRect(-900, 0, 1800, 400);
  const arch = new Path2D(); arch.moveTo(-200, 0); arch.lineTo(-200, -380); arch.arc(0, -380, 200, Math.PI, 0); arch.lineTo(200, 0); arch.closePath();
  flat(ctx, arch, '#1a1020', 8);
  if (open > 0) { glow(ctx, 0, -250, 520, 'rgba(255,236,170,0.9)', open); ctx.save(); ctx.clip(arch); ctx.fillStyle = `rgba(255,244,200,${open})`; ctx.fillRect(-220, -600, 440, 620); ctx.restore(); }
  // anta che ruota verso di noi (si stringe in larghezza)
  ctx.save(); ctx.clip(arch); ctx.translate(-200, 0); ctx.scale(1 - open * 0.85, 1); ctx.translate(200, 0);
  tone(ctx, arch, '#7a4a2a', '#5a3418', -14, 0, 6);
  for (const xx of [-110, 0, 110]) line(ctx, [[xx, -560], [xx, 0]], 5, 'rgba(40,20,10,0.5)');
  flat(ctx, circle(130, -260, 16), '#e0b040', 4);
  ctx.restore();
  ctx.restore();
}
const white = (ctx, a) => { if (a > 0) screen(ctx, () => { ctx.fillStyle = `rgba(255,252,240,${clamp(a)})`; ctx.fillRect(0, 0, W, H); }); };
const NIGHT = 'rgba(20,20,70,0.3)';
const PZ = (ctx, gt, o = {}) => { const m = Math.floor(MIN(gt)) % 1440; piazza(ctx, gt, { n: 0.95, hh: Math.floor(m / 60), mm: m % 60, light: 1, noFountain: true, ...o }); tint(ctx, NIGHT); };

// ======================= SCENA 1 · TUTTO DIVERSO (0 – 21.4) · gancio
shot(0, 2.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 2.2, 0.06), 780, 1010, 0, 0, gt);
  leoRoom(ctx, gt);
  const open = seg(gt, 0.55, 0.75);
  drawLeo(ctx, 780, 1560, 0.8, leo(gt, { mouth: 0, blink: 1 - open, expr: 'neutral', headTilt: 0.16 * (1 - open), look: [-0.6, -0.4], noGroundShadow: true, breathe: 0.5 }));
  bedFront(ctx);
});
shot(2.1, 4.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.1, 0.06), 560, 1150, 0, 0, gt);
  leoRoom(ctx, gt);
  bowlSpot(ctx, 220, 1640, 0.8, gt);
  const lk = Math.sin(gt * 1.8);
  drawLeo(ctx, 780, 1560, 0.8, leo(gt, { mouth: 0, expr: 'worry', look: [lk, 0], turn: lk * 0.3, noGroundShadow: true }));
  bedFront(ctx);
  markS(ctx, '?', 860, 520, seg(gt, 2.86, 3.1));
});
shot(4.6, 6.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 2.6, 0.08), 260, 1600, 0, 0, gt);
  leoRoom(ctx, gt);
  bowlSpot(ctx, 260, 1650, 1, gt);
  const R = rng(3); for (let i = 0; i < 8; i++) sparkle(ctx, 160 + R() * 200, 1560 + R() * 80 - ((gt * 20 + i * 13) % 60), 8, '#fff6dd', 0.4);
});
shot(6.8, 10.0, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a3150'; ctx.fillRect(0, 0, W, H);
  cam(ctx, push(lt, 3.2, 1.0, 0.06), 540, 960, 0, 0, gt);
  leoRoom(ctx, gt); tint(ctx, 'rgba(20,10,40,0.45)');
  const k = seg(gt, 7.6, 8.8);
  tabletFront(ctx, 540, 1000, 0.82, gt, (c) => { c.save(); c.translate(-440, -570); emptyGallery(k)(c, 880, 1140); c.restore(); }, { rot: -0.03, glow: 0.5 });
  for (const s of [-1, 1]) flat(ctx, ellipse(540 + s * 400, 1260, 60, 46), '#ffd9bd', 6);
});
shot(10.0, 12.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.9, 0.06), 560, 1220, 0, 0, gt);
  leoRoom(ctx, gt);
  const call = gt > 11.3;
  drawLeo(ctx, 560, 1660, 0.85, leo(gt, { expr: 'worry', look: [call ? 0.8 : -0.8, -0.2], turn: call ? 0.3 : -0.3, hands: [[-60, -560], [60, -560]] }));
});
shot(12.9, 15.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.5, 0.06), 260, 820, 0, 0, gt);
  room(ctx, gt, { noBed: true, night: 0, lamp: -1, windowFn: towerWindow(0, { hh: 7, mm: 43, light: 0.3 }) });
  drawLeo(ctx, 220, 1500, 0.8, leo(gt, { back: true, mouth: 0, headTilt: 0.05 }));
});
shot(15.3, 19.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.9, 1.0, 0.1), 540, 1000, 0, 0, gt);
  const m = Math.floor(MIN(gt));
  piazza(ctx, gt, { n: 0.1, hh: Math.floor(m / 60), mm: m % 60, light: 0.2 });
  const k = easeBack(seg(gt, 15.78, 16.1)); if (k > 0) txtS(ctx, 'TIC TAC', 540, 560, { size: 110, fill: '#9fe0ff', sc: k, rot: -0.05 });
});
shot(19.2, 21.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.1, 540, 1250, 0, 0.12, gt);
  piazza(ctx, gt, { n: 0.1, hh: 7, mm: 46, light: 0.2, px: lt * 0.4, noFountain: true });
  drawLeo(ctx, lerp(150, 960, seg(gt, 19.2, 21.4)), 1780, 0.62, leo(gt, { walk: gt * 2.8, mouth: 0, turn: 0.5, expr: 'determined' }));
});

// ======================= SCENA 2 · IL NONNO (21.4 – 51.9)
shot(21.4, 25.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.2, 1.7, 0.06), 300, 1060, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawNonno(ctx, 260, 1520, 0.85, nonno(gt, { look: [0.6, 0], expr: 'happy', hands: [[-120, -260], [150, -260]] }));
});
shot(25.6, 27.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.05, 0.06), 540, 1200, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawNonno(ctx, 220, 1520, 0.8, nonno(gt, { mouth: 0, look: [0.6, 0.3], expr: 'happy', hands: [[-120, -260], [160, -300]] }));
  drawLeo(ctx, 790, 1600, 0.82, leo(gt, { mouth: 0, look: [-0.7, 0.2], turn: -0.3, expr: 'neutral', armsFront: true, hands: [[-120, -320], [60, -330]], extra: (c) => album(c, -40, -350, 0.3, gt, { main: OLD }) }));
});
shot(27.4, 31.5, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2418'; ctx.fillRect(0, 0, W, H);
  cam(ctx, push(lt, 4.1, 1.35, 0.08), 790, 940, 0, 0, gt);
  album(ctx, 540, 960, 1.0, gt, { main: gt < 29.68 ? OLD : NEW, cap: '1975' });
  white(ctx, pulse(gt, 29.68, 0.5) * 0.8);
});
shot(31.5, 35.4, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2418'; ctx.fillRect(0, 0, W, H);
  cam(ctx, push(lt, 3.9, 1.0, 0.12), 540 + lt * 20, 900, 0, 0, gt);
  oldPhoto(ctx, 540, 800, 800, 960, -0.02, NEW, { cap: '1975' });
  vignette(ctx, 'rgba(20,8,10,0.55)', 1);
  if (gt > 33.6) { const k = easeBack(seg(gt, 33.6, 33.9)); screen(ctx, () => { ctx.save(); ctx.translate(345, 690); ctx.scale(k, k); ctx.lineWidth = 12; ctx.strokeStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(0, 0, 170, 0, TAU); ctx.stroke(); ctx.restore(); }); }
});
shot(35.4, 38.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.8, 0.06), 300, 1000, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawNonno(ctx, 260, 1520, 0.85, nonno(gt, { look: [0.6, 0.1], expr: 'happy', headTilt: -0.06, hands: [[-120, -260], [150, -260]], tears: 0.6 }));
});
shot(38.3, 41.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.15, 0.06), 520, 1150, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawNonno(ctx, 260, 1520, 0.8, nonno(gt, { look: [0.6, 0.1], expr: 'happy', hands: [[-120, -260], [180, -380]] }));
  drawLeo(ctx, 760, 1600, 0.78, leo(gt, { mouth: 0, look: [-0.7, 0.1], turn: -0.3, expr: 'happy', tears: smooth(seg(gt, 39.5, 40.5)) }));
});
shot(41.4, 44.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.9, 0.06), 720, 1180, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawLeo(ctx, 720, 1640, 0.82, leo(gt, { expr: 'worry', look: [-0.7, 0.1], turn: -0.3, tears: 0.6, hands: [[-150, -172], [150, -172]] }));
});
shot(44.5, 47.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.8, 0.06), 300, 1000, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawNonno(ctx, 260, 1520, 0.85, nonno(gt, { look: [0.6, -0.1], expr: 'happy', hands: [[-120, -260], [170, -460]] }));
});
shot(47.3, 51.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.6, 1.0, 0.1), 540 + lt * 30, 860, 0, 0, gt);
  photoWall(ctx, gt);
  vignette(ctx, 'rgba(20,8,10,0.5)', 1);
});

// ======================= SCENA 3 · MEZZANOTTE (51.9 – 69.9)
shot(51.9, 53.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, 1.1, 540, 1250, 0, 0.1, gt);
  PZ(ctx, gt, { px: lt * 0.3 });
  drawLeo(ctx, lerp(200, 700, seg(gt, 51.9, 53.6)), 1780, 0.62, leo(gt, { walk: gt * 2.2, mouth: 0, turn: 0.4 }));
});
shot(53.6, 58.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.3, 1.0, 0.12), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#5a4a5a'; ctx.fillRect(-500, -500, 2100, 2900);
  const m = Math.floor(MIN(gt)) % 1440;
  towerFace(ctx, 540, 1000, 340, gt, { hh: Math.floor(m / 60), mm: m % 60, slot: 'heart' });
  tint(ctx, NIGHT);
  const lb = gt < 54.68 ? '22:00' : gt < 55.7 ? '23:00' : '00:00';
  const k = easeBack(seg(gt, gt < 54.68 ? 53.76 : gt < 55.7 ? 54.8 : 55.7, (gt < 54.68 ? 53.76 : gt < 55.7 ? 54.8 : 55.7) + 0.3));
  txtS(ctx, lb, 540, 1720, { size: 120, fill: lb === '00:00' ? '#ff8a96' : '#ffffff', sc: k, lw: 16 });
});
shot(58.9, 61.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 1.25, 0.06), 540, 1250, 0, 0, gt);
  PZ(ctx, gt, {});
  drawLeo(ctx, 540, 1800, 0.66, leo(gt, { back: true, mouth: 0 }));
  const ph = ((gt - 58.9) % 0.5) / 0.5;
  for (let i = 0; i < 2; i++) { ctx.save(); ctx.globalAlpha = 0.5 * (1 - ph); ctx.lineWidth = 8; ctx.strokeStyle = '#ffe8a0'; ctx.beginPath(); ctx.arc(540, 700, 140 + ph * 300 + i * 70, 0, TAU); ctx.stroke(); ctx.restore(); }
  if (gt > 60.3) txtS(ctx, '12', 540, 560, { size: 180, fill: '#fff', sc: 1 + (1 - seg(gt, 60.3, 60.6)) * 0.4, lw: 18 });
});
shot(61.0, 64.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 1.0, 0.06), 540, 960, 0, 0, gt);
  smallDoor(ctx, 540, 1500, 1.4, gt, smooth(seg(gt, 62.3, 63.4)));
  tint(ctx, 'rgba(20,20,70,0.2)');
});
shot(64.5, 66.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.0, 0.06), 540, 960, 0, 0, gt);
  smallDoor(ctx, 540, 1500, 1.4, gt, 1);
  const k = easeOut(seg(gt, 64.6, 66.0));
  drawCat(ctx, 540, lerp(1480, 1600, k), lerp(0.7, 1.0, k), kitten(gt, { look: [0, 0.3] }));
  tint(ctx, 'rgba(20,20,70,0.15)');
});
shot(66.4, 67.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 3.0, 0.05), 540, 1360, 0, 0, gt);
  smallDoor(ctx, 540, 1500, 1.4, gt, 1);
  drawCat(ctx, 540, 1600, 1.0, kitten(gt, { look: [0, 0.3] }));
  tint(ctx, 'rgba(20,20,70,0.15)');
});
shot(67.8, 69.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 2.6, 0.05), 540, 1420, 0, 0, gt);
  smallDoor(ctx, 540, 1500, 1.4, gt, 1);
  drawCat(ctx, 540, 1600, 1.0, kitten(gt, { look: [0, 0.3] }));
  tint(ctx, 'rgba(20,20,70,0.15)');
});

// ======================= SCENA 4 · FUFFI (69.9 – 76.2)
shot(69.9, 71.2, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.3, 1.9, 0.06), 540, 1320, 0, 0, gt);
  PZ(ctx, gt, {});
  drawLeo(ctx, 540, 1800, 0.85, leo(gt, { expr: 'happy', look: [0, 0.6], hands: [[-260, -330], [260, -330]], tears: 0.5 }));
});
shot(71.2, 76.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.0, 1.6, 0.06), 540, 1280, 0, 0, gt);
  PZ(ctx, gt, {});
  const j = seg(gt, 71.6, 72.3), jump = Math.sin(j * Math.PI) * 260;
  if (j < 1) { drawLeo(ctx, 540, 1800, 0.85, leo(gt, { mouth: 0, expr: 'happy', look: [0.3, 0.6], hands: [[-200, -360], [200, -360]] })); drawCat(ctx, lerp(820, 560, j), lerp(1820, 1500, j) - jump, 0.45, j > 0 ? { ...fuffiP(gt, 0), run: gt * 2 } : kitten(gt, { look: [-0.8, -0.6] })); }
  else drawLeo(ctx, 540, 1800, 0.85, leo(gt, { mouth: 0, expr: 'happy', blink: 1, look: [0.2, 0.6], headTilt: 0.08, armsFront: true, hands: [[-110, -330], [110, -330]], tears: 0.6, extra: (c) => drawCat(c, 0, -290, 0.85, kitten(gt, { look: [0, -0.6], halfEye: 0.6, blink: 0.9, wag: 0.3 })) }));
  if (j >= 1) for (let i = 0; i < 3; i++) { const k = (gt * 0.6 + i / 3) % 1; screen(ctx, () => { ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = '70px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ff8fb1'; ctx.fillText('♥', 700 + Math.sin(k * 6 + i) * 40, 760 - k * 200); ctx.restore(); }); }
});

// ======================= SCENA 5 · CLICK! (76.2 – 86.0)
shot(76.2, 78.46, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.15, 0.06), 540, 1250, 0, 0, gt);
  PZ(ctx, gt, {});
  const r = smooth(seg(gt, 76.5, 77.6));
  vintageCamera(ctx, 820, 1720, 0.85, gt, { flip: r < 0.5, eye: r });
  drawLeo(ctx, 320, 1800, 0.62, leo(gt, { mouth: 0, expr: 'shock', look: [0.9, 0], turn: 0.3, armsFront: true, hands: [[-110, -330], [110, -330]], extra: (c) => drawCat(c, 0, -290, 0.85, kitten(gt, { look: [0.8, -0.2] })) }));
});
shot(78.46, 81.9, 'flash', (ctx, gt, lt) => {
  const w = 1 - smooth(seg(gt, 78.46, 79.4));
  cam(ctx, push(lt, 3.4, 1.15, 0.06), 540, 1250, 0, 0, gt);
  PZ(ctx, gt, {});
  vintageCamera(ctx, 820, 1720, 0.85, gt, { eye: 1, flash: w });
  drawLeo(ctx, 320, 1800, 0.62, leo(gt, { mouth: 0, expr: 'shock', blink: gt < 79 ? 1 : blinkAt(gt, 7), look: [0.6, -0.3], turn: 0.3, armsFront: true, hands: [[-110, -330], [110, -330]], extra: (c) => drawCat(c, 0, -290, 0.85, kitten(gt, { look: [0.8, -0.4] })) }));
  const k = seg(gt, 79.4, 81.6);
  if (k > 0) oldPhoto(ctx, lerp(760, 600, k) + Math.sin(gt * 5) * 30, lerp(1050, 1350, k), 240, 290, Math.sin(gt * 4) * 0.3, NOVA, { cap: ' ', sepia: 0 });
  white(ctx, w);
});
shot(81.9, END, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1a0e14'; ctx.fillRect(0, 0, W, H);
  cam(ctx, push(lt, 4.1, 1.0, 0.1), 540, 960, 0, 0, gt);
  oldPhoto(ctx, 540, 900, 820, 980, 0.02, NOVA, { cap: gt > 83.38 ? '13 novembre 2075' : ' ', sepia: 0 });
  for (const s of [-1, 1]) flat(ctx, ellipse(540 + s * 380, 1330, 70, 54), '#ffd9bd', 6);
  if (gt > 83.38) glow(ctx, 540, 1340, 260, 'rgba(255,214,90,0.6)', pulse(gt, 83.38, 1.2));
});
shot(END, DUR, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1a0e14'; ctx.fillRect(0, 0, W, H);
  cam(ctx, 1.1, 540, 960, 0, 0, gt);
  oldPhoto(ctx, 540, 900, 820, 980, 0.02, NOVA, { cap: '13 novembre 2075', sepia: 0 });
  endCard(ctx, gt, E, { t0: END, ep: 5, fin: true, next: 'Il gatto dell\u2019orologio tornerà…', q: 'Chi sarà il bambino del 2075?', hint: 'Riguarda l\u2019episodio 1: c\u2019era già un indizio!' });
});
