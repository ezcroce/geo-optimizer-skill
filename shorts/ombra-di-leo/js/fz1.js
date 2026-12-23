// IL GATTO DELL'OROLOGIO — Episodio 1/5 «La foto del 1975». Verticale 1080×1920, 24 fps, 90 s (85.6 di storia + schermata finale).
// Gancio: una foto di 50 anni fa con dentro il gatto di Leo. Colpo di scena: l'orologio fermo da 50 anni riparte; nel muro della torre
// ci sono foto di ogni epoca con lo stesso gatto. Cliffhanger: la macchina fotografica scatta e nella foto c'è Leo… nel 1975.
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, glow, sparkle, flat, rrect, circle, ellipse, line } from './draw.js';
import { drawLeo, drawCat, drawNonno } from './characters.js';
import { room, vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { bedBack, bedFront } from './messaggio_bg.js';
import { piazza, clockTower } from './giorno_bg.js';
import { fuffiP, CHARM, oldPhoto, photoScene, album, nonnoRoom, towerWindow, towerFace, vintageCamera, towerInside, photoWall, WALL, rooftops, makeSeriesHUD, endCard } from './fz_bg.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const END = 85.6;
const CLUES = [18.0, 20.42, 22.1, 31.87, 63.11];

const clockAt = (t) => {
  if (t < 41.3) return { time: '16:30' };
  if (t < 46.6) return { time: t < 43.3 ? '23:58' : '23:59', red: true, pulse: true };
  return { time: t < 66 ? '00:00' : '00:01' };
};
const E = createVideo({
  DUR, timeline: 'data/timeline_fz1.json', splitAt: 999, titleUntil: 2.4, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO', 96, '#fff'], ["DELL'OROLOGIO", 84, YEL], ['EPISODIO 1', 54, '#9fe0ff']],
  hud: { clockX: 856 },
  clock: clockAt,
  scenes: [
    { t: 0, label: 'LA FOTO' },
    { t: 17.4, label: 'CONFRONTO', labelCol: '#ffe08a' },
    { t: 23.6, label: 'IL NONNO' },
    { t: 35.5, label: 'LA TORRE' },
    { t: 41.3, label: 'MEZZANOTTE', labelCol: '#ff9aa8' },
    { t: 56.3, label: 'DENTRO LA TORRE' },
    { t: 75.8, label: 'CLICK!', labelCol: YEL },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark, screen } = E;
const HUD = makeSeriesHUD(E, { ep: 1, clues: CLUES });

const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const nonno = (t, o = {}) => ({ t, mouth: talk('nonno', t), blink: blinkAt(t, 13), ...o });
const fuffi = (t, o = {}) => fuffiP(t, blinkAt(t, 41), o);
const PH = photoScene('bruno', { charm: true });            // la foto del 1975 (con il ciondolo d'oro al collare: indizio nascosto)
const LEOPH = photoScene('leo', { charm: true });           // la foto finale: Leo con Fuffi

// ------------------------------------------------------------------ cameretta di Leo di notte
function leoRoom(ctx, gt, o = {}) {
  room(ctx, gt, { noBed: true, night: 1, lamp: o.lamp ?? -0.4, windowFn: towerWindow(1, { hh: o.hh ?? 11, mm: o.mm ?? 59, light: o.light ?? 0.15, glowAt: o.glowAt, tremble: o.tremble }) });
  bedBack(ctx);
}
const sleepy = (gt, o = {}) => leo(gt, { expr: 'neutral', blink: 1, mouth: 0, headTilt: 0.16, noGroundShadow: true, breathe: 0.5, ...o });

// ======================= SCENA 1 · LA FOTO (0 – 17.4) · gancio
shot(0, 2.5, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2418'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.5, 1.0, 0.35), 560 + lt * 30, 1000 + lt * 40, -0.02, 0, gt);
  oldPhoto(ctx, 540, 900, 900, 1080, -0.03, PH, { cap: '1975' });
  vignette(ctx, 'rgba(20,8,10,0.6)', 1);
});
shot(2.5, 3.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.1, 2.0, 0.08), 280, 1180, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawCat(ctx, 280, 1340, 0.62, fuffi(gt, { look: [0.4, 0.1], tilt: 0.08 }));
});
shot(3.6, 5.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.5, 1.6, 0.06), 400, 1080, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawCat(ctx, 250, 1340, 0.62, fuffi(gt, { look: [0.6, 0.1], tilt: 0.12 }));
  // Leo affianca la foto al muso del gatto
  const k = easeOut(seg(gt, 3.6, 4.1));
  oldPhoto(ctx, lerp(900, 600, k), 1000, 380, 460, 0.06, PH, { cap: '1975' });
  flat(ctx, ellipse(lerp(900, 600, k) + 150, 1220, 60, 44), '#ffd9bd', 6);
});
shot(5.1, 7.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 0.95, 0.05), 540, 1080, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawNonno(ctx, 200, 1520, 0.8, nonno(gt, { look: [0.6, 0], expr: 'happy', hands: [[-120, -260], [150, -260]] }));
  drawCat(ctx, 390, 1300, 0.32, fuffi(gt, { look: [0.6, -0.4] }));
  drawLeo(ctx, 790, 1600, 0.82, leo(gt, { look: [-0.7, 0.2], turn: -0.3, expr: 'neutral', armsFront: true, hands: [[-120, -320], [60, -330]], extra: (c) => album(c, -40, -350, 0.3, gt, { main: PH }) }));
});
shot(7.6, 10.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.8, 0.06), 220, 900, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawNonno(ctx, 200, 1520, 0.8, nonno(gt, { look: [0.4, 0.3], expr: 'happy', headTilt: -0.05, hands: [[-120, -260], [160, -420]] }));
});
shot(10.0, 11.6, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2418'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 1.6, 1.15, 0.1), 540, 960, 0.02, 0, gt);
  album(ctx, 540, 960, 1.0, gt, { main: PH });
  const k = pulse(gt, 10.3, 1.2);
  if (k > 0) txt(ctx, '1975', 795, 1290, { size: 110, fill: YEL, sc: 0.8 + k * 0.3, rot: -0.08, a: Math.min(1, k * 2) });
});
shot(11.6, 14.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.6, 0.07), 320, 960, 0, 0, gt);
  nonnoRoom(ctx, gt, {});
  drawNonno(ctx, 200, 1520, 0.8, nonno(gt, { look: [0.7, 0.1], expr: 'happy', hands: [[-120, -260], [150, -260]] }));
  drawCat(ctx, 390, 1300, 0.32, fuffi(gt, { look: [-0.6, -0.4], tilt: -0.1 }));
});
shot(14.1, 17.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.4, 0.08), 700, 1050, 0, pulse(gt, 14.15, 0.3) * 0.4, gt);
  nonnoRoom(ctx, gt, {});
  const j = easeOut(seg(gt, 15.0, 15.6)), hop = Math.sin(seg(gt, 15.0, 15.6) * Math.PI) * 120;
  drawLeo(ctx, 760, 1600, 0.9, leo(gt, { expr: 'shock', look: [-0.5, 0], turn: -0.2, hands: gt > 15.8 ? [[-150, -172], [-260, -420]] : [[-150, -172], [150, -172]] }));
  drawCat(ctx, lerp(180, 420, j), 1600 - hop, 0.58, fuffi(gt, { look: [0.7, -0.4], tilt: 0.1, wag: 0.5 }));
  mark(ctx, '!', 900, 650, seg(gt, 14.2, 14.5));
});

// ======================= SCENA 2 · CONFRONTO (17.4 – 23.6): foto | gatto vero, tre indizi
function compare(ctx, gt, lt, focus, label) {
  ctx.fillStyle = '#1a1030'; ctx.fillRect(0, 0, 1080, 1920);
  const z = 1 + 0.04 * easeInOut(clamp(lt / 2.2));
  // sopra: la foto (seppia)
  ctx.save(); ctx.beginPath(); ctx.rect(0, 430, 1080, 520); ctx.clip();
  ctx.translate(540, 690); ctx.scale(z, z); ctx.translate(-540, -690);
  oldPhoto(ctx, 540, 690, 1080, 1300, 0, (c, w, h) => { c.fillStyle = '#d8c8a8'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); focus(c, true); c.restore(); }, { cap: '', shadow: false });
  ctx.restore();
  // sotto: Fuffi vero
  ctx.save(); ctx.beginPath(); ctx.rect(0, 970, 1080, 520); ctx.clip();
  ctx.translate(540, 1230); ctx.scale(z, z); ctx.translate(-540, -1230);
  ctx.fillStyle = '#e6c48a'; ctx.fillRect(0, 970, 1080, 520); ctx.save(); ctx.translate(540, 1230); focus(ctx, false); ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 950, 1080, 20);
  txt(ctx, '1975', 120, 520, { size: 54, fill: '#ffe08a', lw: 10 }); txt(ctx, 'OGGI', 110, 1060, { size: 54, fill: '#9fe0ff', lw: 10 });
  const k = easeBack(seg(gt, label[1], label[1] + 0.3));
  if (k > 0) { ctx.save(); ctx.translate(540, 960); ctx.scale(k, k); glow(ctx, 0, 0, 160, 'rgba(255,214,90,0.7)', 0.7); flat(ctx, circle(0, 0, 62), '#3cc46e', 7, '#ffffff'); ctx.lineWidth = 14; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-28, 2); ctx.lineTo(-8, 24); ctx.lineTo(30, -22); ctx.stroke(); ctx.restore(); txt(ctx, 'UGUALI!', 540, 1790, { size: 90, fill: YEL, sc: k, rot: -0.05 }); }
}
const catFace = (gt, o = {}) => (c, old) => drawCat(c, 0, 380, 1.9, fuffiP(old ? 0 : gt, old ? 0 : blinkAt(gt, 41), { look: [0, 0.1], ...o }));
const catChest = (gt) => (c, old) => drawCat(c, 0, 230, 2.4, fuffiP(old ? 0 : gt, 0, { look: [0, 0.1] }));
const catEar = (gt) => (c, old) => drawCat(c, -135, 640, 2.6, fuffiP(old ? 0 : gt, 0, { look: [0, 0.1] }));
shot(17.4, 19.3, 'whoosh', (ctx, gt, lt) => compare(ctx, gt, lt, catFace(gt), ['OCCHI', 18.0]));
shot(19.3, 21.6, 'cut', (ctx, gt, lt) => compare(ctx, gt, lt, catChest(gt), ['CUORE', 20.42]));
shot(21.6, 23.6, 'cut', (ctx, gt, lt) => compare(ctx, gt, lt, catEar(gt), ['TACCA', 22.1]));

// ======================= SCENA 3 · IL NONNO (23.6 – 35.5)
shot(23.6, 26.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.7, 0.08), 230, 920, 0, 0, gt);
  nonnoRoom(ctx, gt, { n: 0.1 });
  drawNonno(ctx, 200, 1520, 0.8, nonno(gt, { look: [-0.6, -0.3], expr: 'worry', headTilt: 0.04, hands: [[-120, -260], [150, -260]] }));
});
shot(26.4, 28.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 1.0, 0.25), 540, 760, 0, 0, gt);
  piazza(ctx, gt, { n: 0.05, hh: 11, mm: 59, light: 0, noFountain: true });
  tint(ctx, 'rgba(40,20,60,0.15)');
});
shot(28.0, 30.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.25, 0.06), 400, 1100, 0, 0, gt);
  nonnoRoom(ctx, gt, { n: 0.15 });
  drawNonno(ctx, 200, 1520, 0.8, nonno(gt, { look: [0.3, 0.6], expr: 'worry', headTilt: 0.08, hands: [[-120, -260], [150, -260]] }));
  drawCat(ctx, 400, 1300, 0.36, fuffi(gt, { look: [-0.8, -0.3], earsDown: 0.8, tailT: 0 }));
});
shot(30.5, 33.2, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2418'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.7, 1.0, 0.06), 540, 960, 0, 0, gt);
  const fl = easeInOut(seg(gt, 30.5, 31.0));
  oldPhoto(ctx, 540, 940, 760, 900, -0.03, PH, { cap: '1975', flip: fl, back: 'Fuffi tornerà…\nquando l\u2019orologio\nripartirà.', write: seg(gt, 30.8, 34.6) });
  flat(ctx, ellipse(170, 1300, 80, 60), '#ffd9bd', 6);
});
shot(33.2, 35.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.55, 0.06), 760, 980, 0, 0, gt);
  nonnoRoom(ctx, gt, { n: 0.15 });
  const look = gt > 34.6 ? [-0.9, -0.4] : [0, 0.8];
  drawLeo(ctx, 780, 1620, 0.9, leo(gt, { look, expr: gt > 34.6 ? 'worry' : 'neutral', armsFront: true, hands: [[-110, -330], [70, -330]], extra: (c) => oldPhoto(c, -20, -360, 230, 270, 0.05, PH, { flip: 1, back: 'Fuffi tornerà…\nquando l\u2019orologio\nripartirà.' }) }));
});

// ======================= SCENA 4 · LA TORRE (35.5 – 41.3)
shot(35.5, 38.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 0.95, 0.3), 540, 900 - lt * 40, 0, 0, gt);
  piazza(ctx, gt, { n: 0.05, hh: 11, mm: 59, light: 0 });
  drawLeo(ctx, 820, 1880, 0.5, leo(gt, { back: true, mouth: 0 }));
  drawCat(ctx, 960, 1890, 0.26, fuffi(gt, { look: [-0.6, -0.8] }));
});
shot(38.4, 41.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.0, 0.1), 540, 900, 0, 0, gt);
  towerFace(ctx, 540, 900, 380, gt, { hh: 11, mm: 59 });
  vignette(ctx, 'rgba(20,8,30,0.5)', 1);
});

// ======================= SCENA 5 · MEZZANOTTE (41.3 – 56.3)
shot(41.3, 44.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.2, 0.06), 470, 1000, 0, 0, gt);
  leoRoom(ctx, gt);
  drawCat(ctx, 140, 640, 0.42, fuffi(gt, { look: [-0.2, -0.6], tailT: gt * 0.3 }));
  drawLeo(ctx, 780, 1560, 0.8, sleepy(gt));
  bedFront(ctx);
  tint(ctx, 'rgba(10,10,50,0.25)');
});
shot(44.0, 45.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 2.4, 0.06), 780, 1010, 0, 0, gt);
  leoRoom(ctx, gt);
  const open = seg(gt, 44.25, 44.4);
  drawLeo(ctx, 780, 1560, 0.8, sleepy(gt, { blink: 1 - open, expr: open > 0.5 ? 'shock' : 'neutral', headTilt: 0.16 * (1 - open), look: [-0.8, -0.5] }));
  bedFront(ctx);
  tint(ctx, 'rgba(10,10,50,0.25)');
});
shot(45.6, 48.0, 'cut', (ctx, gt, lt) => {
  // dalla finestra: la torre si illumina, la lancetta scatta sulle 12 · DONG
  const sh = pulse(gt, 46.6, 0.5);
  cam(ctx, push(lt, 2.4, 2.6, 0.12), 170, 470, 0, sh * 0.5, gt);
  leoRoom(ctx, gt, { mm: gt < 46.6 ? 59 : 0, hh: gt < 46.6 ? 11 : 12, light: 0.15 + smooth(seg(gt, 46.2, 46.7)) * 0.85, glowAt: smooth(seg(gt, 46.3, 46.7)), tremble: gt < 46.6 ? seg(gt, 45.7, 46.6) : 0 });
  drawCat(ctx, 140, 640, 0.42, fuffi(gt, { look: [-0.2, -0.6], wag: seg(gt, 46.6, 47.0) }));
  if (sh > 0) { screen(ctx, () => { for (let i = 0; i < 3; i++) { ctx.lineWidth = 10 - i * 3; ctx.strokeStyle = `rgba(255,230,150,${sh * (0.8 - i * 0.2)})`; ctx.beginPath(); ctx.arc(540, 700, 200 + (1 - sh) * 500 + i * 60, 0, TAU); ctx.stroke(); } }); txt(ctx, 'DONG!', 520, 330, { size: 120, fill: YEL, sc: 0.7 + sh * 0.4, rot: -0.08 }); }
});
shot(48.0, 50.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.45, 0.08), 760, 1050, 0, pulse(gt, 48.1, 0.3) * 0.3, gt);
  leoRoom(ctx, gt, { mm: 0, hh: 12, light: 1 });
  drawLeo(ctx, 780, 1560, 0.8, leo(gt, { expr: 'shock', look: [-0.9, -0.5], turn: -0.25, noGroundShadow: true, hands: [[-150, -300], [-250, -460]] }));
  bedFront(ctx);
  glow(ctx, 160, 420, 300, 'rgba(255,220,120,0.5)');
  tint(ctx, 'rgba(10,10,50,0.2)');
});
shot(50.7, 52.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 2.0, 0.06), 220, 560, 0, 0, gt);
  leoRoom(ctx, gt, { mm: 0, hh: 12, light: 1 });
  const j = easeIn(seg(gt, 51.75, 52.3));
  if (j < 1) drawCat(ctx, 140 - j * 260, 640 - Math.sin(j * Math.PI) * 120, 0.42, fuffi(gt, { look: gt < 51.6 ? [0.9, 0.2] : [-0.9, -0.3], flip: gt > 51.6, wag: 0.6 }));
});
shot(52.6, 54.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.25, 540, 1150, 0, 0, gt);
  rooftops(ctx, gt, { hh: 12, mm: 1, px: lt * 0.3 });
  const x = lerp(1050, 300, seg(gt, 52.6, 54.3));
  drawCat(ctx, x, 1345, 0.6, { ...fuffiP(gt, 0), run: gt * 2.4, flip: true });
});
shot(54.3, 56.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.0, 0.06), 540, 1050, 0, 0.15, gt);
  piazza(ctx, gt, { n: 1, hh: 12, mm: 1, light: 1, px: lt * 0.15, noFountain: true });
  drawLeo(ctx, lerp(900, 620, seg(gt, 54.3, 56.3)), 1700, 0.62, leo(gt, { walk: gt * 2.4, expr: 'determined', turn: -0.4, flip: true, mouth: 0 }));
});

// ======================= SCENA 6 · DENTRO LA TORRE (56.3 – 75.8)
shot(56.3, 58.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.7, 0.1), 540, 1150, 0, 0, gt);
  piazza(ctx, gt, { n: 1, hh: 12, mm: 2, light: 1, noFountain: true });
  // la porticina aperta con la luce dorata
  ctx.save(); ctx.translate(540, 1420); glow(ctx, 0, -90, 260, 'rgba(255,200,90,0.9)'); flat(ctx, rrect(-60, -200, 120, 200, 50), '#ffe6a0', 6); ctx.restore();
  const k = seg(gt, 56.6, 57.6);
  if (k < 1) drawCat(ctx, lerp(760, 560, k), 1440, 0.22, { ...fuffiP(gt, 0), run: gt * 2.4, flip: true });
});
shot(58.6, 61.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.08), 540, 1000 - lt * 20, 0, 0, gt);
  towerInside(ctx, gt, { speed: 0.6 });
  drawLeo(ctx, 540, 1720, 0.62, leo(gt, { expr: 'shock', look: [0, -0.9], mouth: 0, hands: [[-150, -172], [150, -172]] }));
});
shot(61.8, 64.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, 0.95, 540, lerp(500, 900, easeInOut(lt / 2.2)), 0, 0, gt);
  photoWall(ctx, gt);
});
shot(64.0, 66.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.5, 0.06), 540, 1040, 0, 0, gt);
  photoWall(ctx, gt, { dark: 0.55 });
  drawLeo(ctx, 540, 1700, 0.85, leo(gt, { expr: 'shock', look: [lerp(-0.8, 0.8, seg(gt, 64.3, 66.0)), -0.5], mouth: 0, turn: lerp(-0.2, 0.2, seg(gt, 64.3, 66.0)) }));
});
shot(66.4, 69.4, 'cut', (ctx, gt, lt) => {
  // tre foto, sempre lo stesso gatto
  const i = gt < 67.4 ? 0 : gt < 68.3 ? 2 : 4, P = WALL[i];
  cam(ctx, 2.6 + 0.1 * ((gt - 66.4) % 1), P.x + 50, P.y + 40, 0, 0, gt);
  photoWall(ctx, gt);
});
shot(69.4, 71.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 2.4, 0.08), WALL[0].x, WALL[0].y, 0, 0, gt);
  photoWall(ctx, gt);
});
shot(71.6, 73.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.5, 2.4, 0.08), WALL[1].x, WALL[1].y, 0, 0, gt);
  photoWall(ctx, gt);
});
shot(73.1, 75.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.25, 0.06), 600, 1150, 0, 0, gt);
  towerInside(ctx, gt, { speed: 0.6 });
  drawLeo(ctx, 360, 1700, 0.8, leo(gt, { expr: 'worry', look: [0.9, -0.3], turn: 0.3, hands: [[-150, -172], [250, -330]] }));
  // Fuffi seduto sulla trave, tranquillissimo
  drawCat(ctx, 820, 1188, 0.55, fuffi(gt, { look: [-0.8, 0.3], tilt: pulse(gt, 74.6, 1.0) * 0.3 }));
  mark(ctx, '?', 820, 640, seg(gt, 74.8, 75.1));
});

// ======================= SCENA 7 · CLICK! (75.8 – 85.6)
shot(75.8, 77.93, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 1.1, 0.1), 530, 1150, 0, 0, gt);
  towerInside(ctx, gt, { speed: 0.6, dark: 0.4 });
  // la macchina fotografica si gira da sola verso Leo
  const r = smooth(seg(gt, 76.2, 77.4));
  vintageCamera(ctx, 760, 1640, 0.95, gt, { flip: r < 0.5, eye: r });
  drawLeo(ctx, 260, 1720, 0.62, leo(gt, { expr: 'shock', look: [0.9, 0], turn: 0.3, mouth: 0 }));
});
shot(77.93, 80.2, 'flash', (ctx, gt, lt) => {
  const w = 1 - smooth(seg(gt, 77.93, 79.0));
  cam(ctx, push(lt, 2.3, 1.5, 0.06), 400, 1150, 0, 0, gt);
  towerInside(ctx, gt, { speed: 0.6, dark: 0.3 });
  drawLeo(ctx, 400, 1700, 0.8, leo(gt, { expr: 'shock', blink: gt < 78.6 ? 1 : blinkAt(gt, 7), look: [0.4, 0.2], mouth: 0, hands: [[-200, -500], [200, -500]] }));
  // la foto esce e scende piano
  const k = seg(gt, 78.6, 80.2);
  if (k > 0) oldPhoto(ctx, lerp(820, 600, k) + Math.sin(gt * 5) * 30, lerp(700, 1100, k), 220, 260, Math.sin(gt * 4) * 0.3, LEOPH, { cap: '' });
  screen(ctx, () => { ctx.fillStyle = `rgba(255,252,240,${w})`; ctx.fillRect(0, 0, 1080, 1920); });
});
shot(80.2, 82.2, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1a0e14'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.0, 1.0, 0.1), 540, 960, 0, 0, gt);
  oldPhoto(ctx, 540, 960, 820, 980, 0.02, LEOPH, { cap: ' ' });
  for (const s of [-1, 1]) flat(ctx, ellipse(540 + s * 380, 1380, 70, 54), '#ffd9bd', 6);
});
shot(82.2, END, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1a0e14'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 3.4, 1.6, 0.12), 540, 1240, 0, pulse(gt, 84.03, 0.3) * 0.3, gt);
  oldPhoto(ctx, 540, 960, 820, 980, 0.02, LEOPH, { cap: ' ' });
  // la data a penna sul bordo
  const k = seg(gt, 82.5, 84.1), S = '13 novembre 1975';
  ctx.save(); ctx.translate(540, 1395); ctx.rotate(0.02); ctx.font = '600 52px Fredoka'; ctx.textAlign = 'center'; ctx.fillStyle = '#3a2a5a'; ctx.fillText(S.slice(0, Math.ceil(k * S.length)), 0, 0); ctx.restore();
});
// schermata finale: CONTINUA
shot(END, DUR, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1a0e14'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, 1.75 + lt * 0.01, 540, 1240, 0, 0, gt);
  oldPhoto(ctx, 540, 960, 820, 980, 0.02, LEOPH, { cap: ' ' });
  ctx.save(); ctx.translate(540, 1395); ctx.rotate(0.02); ctx.font = '600 52px Fredoka'; ctx.textAlign = 'center'; ctx.fillStyle = '#3a2a5a'; ctx.fillText('13 novembre 1975', 0, 0); ctx.restore();
  endCard(ctx, gt, E, { t0: END, ep: 1, next: 'Leo è davvero finito nel 1975?', q: 'Chi è davvero Fuffi?' });
});
