// SIGILLI DI TEMPESTA · Episodio pilota. 16:9 (1920x1080), 24 fps (animazione "on twos"), 180 s.
// Vortea, i Sigilli disegnati a mezz'aria, il Torneo del Tratto, la Regina Malvia e il Sigillo Vuoto. Protagonista: Leo (il Leo della serie).
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, rng, noise1, flat, tone, ellipse, circle, rrect, blob, line, curve, glow, sparkle } from './draw.js';
import { drawLeo, KIDS } from './characters.js';
import { cape, hooded, speedLines } from './like_bg.js';
import { createWide, W, H, FPS, q2 } from './wide.js';
import { sky, paintCloud, farFlash, cloudSea, haze, towerCity, stoneTower, sigil, inkMotes, zap, calamo, nib, orfeo, malvia, inkBeast, inkSplash, arenaWide, arenaGround, owlEmblem, judgeTable, judge, queenTower, queenBalcony, guildRoof, elCol, COL } from './sigilli_bg.js';

export { W, H, FPS };
export const DUR = 180;
export const meta = { DUR, FPS };
const IMPACTS = [22.75, 99.0, 108.3];

let PORTRAIT = false;
const E = createWide({
  DUR, timeline: 'data/timeline_sigilli.json', maxChars: 46, noSubs: () => PORTRAIT,
  post: (ctx, t) => {
    for (const a of IMPACTS) {   // impact frame: due fotogrammi in negativo, poi lampo bianco
      const d = t - a; if (d < 0 || d > 0.25) continue;
      ctx.save(); if (d < 0.084) { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); }
      else { ctx.globalAlpha = (0.25 - d) / 0.166 * 0.8; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); } ctx.restore();
    }
    if (!PORTRAIT) { ctx.save(); const g = ctx.createRadialGradient(960, 540, 620, 960, 540, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.38)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (t > 178.6) { ctx.save(); ctx.globalAlpha = clamp((t - 178.6) / 1.2); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },
});
export const draw = E.draw;
export const SHOTS = E.SHOTS;
/** versione verticale (js/sigillib_v.js): niente sottotitoli né vignettatura interni, li ridisegna il modulo 9:16 */
export function setPortrait(v) { PORTRAIT = !!v; }
/** trasformazione base [a,b,c,d,e,f] con cui il 16:9 viene disegnato direttamente nel canvas 9:16 (null = normale) */
export function setBase(m) { E.base = m; }
export async function init(ctx) { await E.init(ctx); }
const { shot, cam, push, seg, pulse, talk, txt, screen, tint, blinkAt, shakeAt } = E;

// ------------------------------------------------------------------ helper
const add = (ctx, fn) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); };
const glowA = (ctx, x, y, r, col, a) => { if (a > 0) add(ctx, () => glow(ctx, x, y, r, col, a)); };
const speed = (ctx, t, k, col = '#ffffff', cx = 960, cy = 540, n = 90, inner = 380) => { if (k > 0) screen(ctx, () => { ctx.globalAlpha = clamp(k); speedLines(ctx, cx, cy, t, 1, col, n, inner); }); };
const flash = (ctx, col, a) => { if (a > 0) screen(ctx, () => { ctx.globalAlpha = clamp(a); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); };
const grade = (ctx, col, a, op = 'multiply') => { if (a > 0) screen(ctx, () => { ctx.globalAlpha = clamp(a); ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); };
/** linee di velocità orizzontali (scatti laterali) */
function hLines(ctx, t, k, col = 'rgba(255,255,255,0.8)', dir = 1) { if (k <= 0) return; screen(ctx, () => { const R = rng(Math.floor(t * 12)); ctx.globalAlpha = k; ctx.fillStyle = col; for (let i = 0; i < 40; i++) { const y = R() * H, w = 200 + R() * 700, x = R() * W; ctx.fillRect(dir > 0 ? x - w : x, y, w, 2 + R() * 5); } }); }
/** scritta-effetto stile manga */
const sfx = (ctx, s, x, y, k, size, fill, rot = -0.08) => { if (k > 0) txt(ctx, s, x, y, { size, fill, sc: easeBack(clamp(k * 1.4)) * (1 + 0.04 * Math.sin(k * 30)), rot, lw: 12, a: clamp(2.2 - k * 2) }); };
const H2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const HANDS0 = [[-150, -172], [150, -172]];
/** punta di un oggetto tenuto in mano, in coordinate mondo */
const toWorld = (x, y, s, p, flip) => [x + p[0] * s * (flip ? -1 : 1), y + p[1] * s];

// ------------------------------------------------------------------ personaggi
/** LEO con il Calamo · o: { calamo (false = senza), penAng, penGlow, voidEyes (0..1), nib (Nib sulla spalla), soot, finger, ...drawLeo } ; ritorna la punta del Calamo/dito in coordinate mondo */
function leo(ctx, x, y, s, t, o = {}) {
  const ct = q2(t), ang = o.penAng ?? -1.0;
  let hands = o.hands || HANDS0;
  if (o.finger) { const h = hands[1], dx = h[0] - 102, dy = h[1] + 385, D = Math.hypot(dx, dy), m = Math.min(1, 216 / D); hands = [hands[0], [102 + dx * m, -385 + dy * m]]; }
  const rh = hands[1];
  let tipL = null;
  if (o.calamo !== false && !o.back) { tipL = [rh[0] + Math.cos(ang) * 190, rh[1] + Math.sin(ang) * 190]; }
  if (o.finger) { const d = [rh[0] - 102, rh[1] + 385], L = Math.hypot(d[0], d[1]); tipL = [rh[0] + d[0] / L * 62, rh[1] + d[1] / L * 62]; }
  drawLeo(ctx, x, y, s, { t: ct, mouth: o.mouth ?? talk('leo', t), blink: o.blink ?? blinkAt(t, 7), ...o, hands,
    extra: (c) => {
      if (o.soot) { c.save(); c.globalAlpha = o.soot * 0.6; c.fillStyle = '#3a3040'; c.fill(ellipse(-90, -520, 30, 18, 0.4)); c.fill(ellipse(70, -660, 40, 16, -0.3)); c.fill(ellipse(40, -470, 18, 10)); c.restore(); }
      if (o.voidEyes > 0) { const ey = -564 + Math.sin(ct * 2.3) * 3, tx = (o.turn || 0) * 176 * 0.22; c.save(); c.globalAlpha = clamp(o.voidEyes); add(c, () => glow(c, tx, ey, 260, 'rgba(90,210,255,0.9)', 0.8)); for (const q of [-1, 1]) { flat(c, ellipse(tx + q * 63, ey, 40, 49), '#ffffff', 7, '#5ad2ff'); } c.restore(); }
      if (o.calamo !== false && !o.back && !o.finger) calamo(c, rh[0], rh[1], ang, 0.9, { glow: o.penGlow });
      if (o.finger) { const d = [rh[0] - 102, rh[1] + 385], L = Math.hypot(d[0], d[1]); c.save(); c.lineCap = 'round'; c.lineWidth = 30; c.strokeStyle = '#3b2530'; c.beginPath(); c.moveTo(rh[0], rh[1]); c.lineTo(tipL[0], tipL[1]); c.stroke(); c.lineWidth = 20; c.strokeStyle = '#ffd9bd'; c.stroke(); c.restore(); if (o.penGlow) add(c, () => glow(c, tipL[0], tipL[1], 110, o.penGlow, 1)); }
      if (o.sweat) { c.save(); c.globalAlpha = o.sweat; flat(c, blob([[150, -700], [170, -650], [150, -625], [130, -650]], 0.7), '#bfe8ff', 4, '#3b6a9a'); flat(c, blob([[-160, -640], [-146, -600], [-160, -582], [-174, -600]], 0.7), '#bfe8ff', 4, '#3b6a9a'); c.restore(); }
      if (o.extra2) o.extra2(c);
    } });
  if (o.nib) nib(ctx, x + (o.flip ? -1 : 1) * 118 * s, y - 418 * s, s * 0.55, ct, { look: o.nibLook || [-0.6, 0.2], blink: blinkAt(t, 23), ...(o.nibO || {}) });
  return tipL ? toWorld(x, y, s, tipL, o.flip) : null;
}
/** SELENE ARK · o: { calamo, penAng, penGlow, crossed (braccia conserte), blush, ...drawLeo } */
function selene(ctx, x, y, s, t, o = {}) {
  const ct = q2(t), hands = o.crossed ? [[70, -300], [-70, -285]] : (o.hands || HANDS0), rh = hands[1], ang = o.penAng ?? -1.1;
  let tipL = null; if (o.calamo && !o.crossed) tipL = [rh[0] + Math.cos(ang) * 195, rh[1] + Math.sin(ang) * 195];
  drawLeo(ctx, x, y, s, { kid: 'selene', t: ct, mouth: o.mouth ?? talk('selene', t), blink: o.blink ?? blinkAt(t, 11), armsFront: !!o.crossed, ...o, hands,
    extra: (c) => {
      if (o.blush) { c.save(); c.globalAlpha = o.blush * 0.7; c.fillStyle = '#ff6a7a'; c.fill(ellipse(-102, -490, 40, 18)); c.fill(ellipse(102, -490, 40, 18)); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) line(c, [[q * 102 - 22 + i * 16, -500], [q * 102 - 30 + i * 16, -482]], 3, '#e04a5a'); c.restore(); }
      if (o.calamo && !o.crossed) calamo(c, rh[0], rh[1], ang, 0.9, { arrow: true, glow: o.penGlow });
      if (o.sweat) { c.save(); c.globalAlpha = o.sweat; flat(c, blob([[150, -700], [170, -650], [150, -625], [130, -650]], 0.7), '#bfe8ff', 4, '#3b6a9a'); c.restore(); }
      if (o.spark) { const R = rng(Math.floor(ct * 12)); add(c, () => { for (let i = 0; i < 3; i++) { const a = R() * TAU, r0 = 200 + R() * 60; zap(c, Math.cos(a) * r0, -585 + Math.sin(a) * r0, Math.cos(a) * (r0 + 80), -585 + Math.sin(a) * (r0 + 80), ct, i + 3, 0.25, o.spark); } }); }
    } });
  return tipL ? toWorld(x, y, s, tipL, o.flip) : null;
}
/** DORIAN "NEBBIA" · alto e magro, sciarpa grigia, occhi stanchi · o: { lying (sdraiato sulla panchina), ...drawLeo } */
function dorian(ctx, x, y, s, t, o = {}) {
  const ct = q2(t);
  ctx.save(); ctx.translate(x, y); if (o.lying) ctx.rotate(-Math.PI / 2); ctx.scale(0.92, 1.08);
  drawLeo(ctx, 0, 0, s, { kid: 'dorian', t: ct, mouth: o.mouth ?? talk('dorian', t), blink: o.lying ? 1 : Math.max(0.5, blinkAt(t, 31)), breathe: o.lying ? 2.2 : 1, ...o,
    extra: (c) => {
      // sciarpa grigia lunga
      const wv = Math.sin(ct * 3) * 14 + (o.wind || 0) * 40;
      tone(c, rrect(-118, -470, 236, 74, 36), '#9aa0ad', '#767c8a', 0, 8, 5.5);
      tone(c, blob([[60, -420], [110, -420], [130 + wv, -180], [90 + wv, -160], [70, -300]], 0.4), '#9aa0ad', '#767c8a', 0, 0, 5);
      if (o.back) tone(c, blob([[-60, -430], [0, -430], [-40 - wv * 2, -250], [-90 - wv * 2, -260]], 0.4), '#9aa0ad', '#767c8a', 0, 0, 5);
      if (!o.back) { c.save(); c.globalAlpha = 0.5; curve(c, -100, -505, -63, -495, -26, -505, 4, '#8a6a7a'); curve(c, 26, -505, 63, -495, 100, -505, 4, '#8a6a7a'); c.restore(); }
    } });
  ctx.restore();
}
/** apprendista con mantello (bambini della serie) */
const mage = (ctx, name, x, y, s, t, o = {}) => { const c = { mia: ['#4cc27a', '#33a061'], sofia: ['#ff8fb8', '#e06a96'], tommaso: ['#5cc98a', '#3ea56c'], marta: ['#7fd0ff', '#55aee6'], gio: ['#ff7a6b', '#e0574a'] }[name]; if (!o.back) cape(ctx, x, y, s, q2(t), c[0], c[1]); drawLeo(ctx, x, y, s, { kid: name, t: q2(t), mouth: 0, blink: blinkAt(t, name.length * 5), ...o }); if (o.back) cape(ctx, x, y, s, q2(t), c[0], c[1]); };
/** cartello del luogo */
function placeCard(ctx, s1, s2, k) { if (k <= 0) return; screen(ctx, () => { ctx.globalAlpha = k; flat(ctx, rrect(90, 90, 520, 120, 18), 'rgba(12,8,30,0.72)', 0); line(ctx, [[110, 150], [110 + 480 * k, 150]], 3, '#ffe23d'); txt(ctx, s1, 350, 140, { size: 56, lw: 0, shadow: false, fill: '#ffffff' }); txt(ctx, s2, 350, 190, { size: 28, font: 'Fredoka', weight: 700, lw: 0, shadow: false, fill: '#ffe9a8' }); }); }
/** indicatore Inchiostro d'Anima (sopra un personaggio) */
function inkGauge(ctx, x, y, v, a, t) { if (a <= 0) return; screen(ctx, () => { ctx.globalAlpha = a; flat(ctx, rrect(x - 170, y - 34, 340, 68, 34), 'rgba(12,8,30,0.85)', 4, v < 0.2 ? '#ff6a7a' : '#ffe23d'); txt(ctx, "INCHIOSTRO D'ANIMA", x, y - 46, { size: 26, font: 'Fredoka', weight: 700, lw: 6 }); flat(ctx, rrect(x - 150, y - 16, 300, 32, 16), 'rgba(255,255,255,0.12)', 0); if (v > 0.01) flat(ctx, rrect(x - 150, y - 16, 300 * v, 32, 16), v < 0.2 ? (Math.sin(t * 20) > 0 ? '#ff3b55' : '#ff8a9a') : '#ffe23d', 0); }); }

// ------------------------------------------------------------------ sfondi composti
function vista(ctx, t, mood = 'day', o = {}) {
  sky(ctx, t, mood, { px: o.px, seed: o.seed || 3, sun: o.sun });
  farFlash(ctx, t, 300 - (o.px || 0) * 0.1, 220, 3.3, 1); farFlash(ctx, t, 1600 - (o.px || 0) * 0.1, 180, 4.2, 4);
  towerCity(ctx, t, mood, { px: o.px, y: o.cityY ?? 820, lit: mood === 'day' ? 0.25 : 0.8 });
  cloudSea(ctx, o.seaY ?? 860, t, mood, { px: o.px });
}
/** cielo che vira dal giorno al viola (attacco della Regina) */
function skyShift(ctx, t, k, o = {}) { sky(ctx, t, 'day', o); if (k > 0) { ctx.save(); ctx.globalAlpha = k; sky(ctx, t, 'violet', o); ctx.restore(); } }
/** il grande Sigillo nero della Regina */
function blackSigil(ctx, x, y, r, k, t, open = 1, o = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, o.tilt ?? 0.35); ctx.rotate(t * 0.15);
  glowA(ctx, 0, 0, r * 1.6, 'rgba(130,40,220,0.8)', 0.8 * k);
  const p = new Path2D(); p.arc(0, 0, r * 0.95 * smooth(clamp((k - 0.4) / 0.6)), 0, TAU); ctx.fillStyle = `rgba(10,4,18,${0.92 * open})`; ctx.fill(p);
  ctx.restore();
  sigil(ctx, x, y, r, k, 'regina', t, { tilt: 1 - (o.tilt ?? 0.35), on: k >= 1 ? 1 : 0, spin: 0.25, lw: 1.4 });
}

// ==================================================================== SCENA 1 · L'arena dei tratti (0–18)
shot(0, 4.2, 'cut', (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 4.2, 1.0, 0.12), 960, lerp(500, 560, lt / 4.2), 0, 0, gt);
  vista(ctx, gt, 'day', { px: lt * 30, sun: [1500, 160] });
  arenaWide(ctx, 960, 650, 0.62, gt, 'day');
  // piccoli Sigilli che salgono dall'arena
  for (let i = 0; i < 8; i++) { const R = rng(i + 50), ph = (gt * 0.35 + R()) % 1; sigil(ctx, 500 + R() * 920, 560 - ph * 380, 22 + R() * 14, 1, ['fulmine', 'fiamma', 'acqua', 'vento', 'terra'][i % 5], gt, { on: 1, a: Math.sin(ph * Math.PI), runes: false }); }
  ctx.restore();
  placeCard(ctx, 'VORTEA', "l'arcipelago delle torri", smooth(seg(gt, 0.4, 0.9)) * (1 - seg(gt, 3.6, 4.1)));
});
shot(4.2, 7.4, 'cut', (ctx, gt, lt) => {
  ctx.save(); cam(ctx, 1.02, 960 + lt * 40, 540, 0, 0, gt);
  sky(ctx, gt, 'day', { px: lt * 30 }); arenaGround(ctx, gt, 'day', { hy: 520, px: lt * 40 });
  const kids = [['marta', 520, 'acqua', 4.5], ['gio', 980, 'fiamma', 4.9], ['tommaso', 1420, 'vento', 5.3]];
  for (const [n, x, el, t0] of kids) {
    const k = seg(gt, t0, t0 + 1.0), hand = H2([150, -172], [200, -560], smooth(seg(gt, t0 - 0.4, t0)));
    const sx = x + 260, sy = 360, tip = sigil(ctx, sx, sy, 130, k, el, gt, { on: smooth(seg(gt, t0 + 1.0, t0 + 1.3)) });
    mage(ctx, n, x, 1000, 0.72, gt, { back: true, hands: [[-150, -172], hand] });
    if (tip) inkMotes(ctx, tip[0], tip[1], gt, elCol(el)[0], 10, 90, x);
    if (k >= 1) { glowA(ctx, sx, sy, 300, elCol(el)[1].replace(',1)', ',0.5)'), 0.6 * (1 - seg(gt, t0 + 1.3, t0 + 2.4))); }
  }
  ctx.restore();
});
shot(7.4, 9.6, 'cut', (ctx, gt, lt) => {          // primo piano dal basso: un Sigillo di Fiamma si disegna e si accende
  ctx.save(); cam(ctx, push(lt, 2.2, 1.0, 0.1), 960, 540, -0.08, 0, gt);
  sky(ctx, gt, 'day', { seed: 5 }); paintCloud(ctx, 400, 900, 1200, 400, 'day', 7, gt);
  const k = seg(gt, 7.55, 8.55), on = smooth(seg(gt, 8.55, 8.9));
  const tip = sigil(ctx, 1150, 430, 330, k, 'fiamma', gt, { on, lw: 1.3 });
  const hand = tip || [1150 + 330 * Math.cos(gt * 3), 430 - 330];
  mage(ctx, 'marta', 520, 1640, 1.7, gt, { look: [0.6, -0.6], turn: 0.3, expr: 'determined', hands: [[-150, -172], [260, -520]] });
  if (tip) { calamo(ctx, tip[0] - 120, tip[1] + 150, -0.9, 1.2, { glow: 'rgba(255,140,60,0.9)' }); inkMotes(ctx, tip[0], tip[1], gt, '#ff9a4a', 16, 140, 3); }
  if (on > 0) { glowA(ctx, 1150, 430, 700, 'rgba(255,120,40,0.7)', on * (0.8 + 0.2 * Math.sin(gt * 20))); for (let i = 0; i < 18; i++) { const R = rng(i), ph = (gt * 1.4 + R()) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * on; ctx.fillStyle = i % 2 ? '#ffd34d' : '#ff6a2a'; ctx.fill(circle(1150 + (R() - 0.5) * 300, 430 - ph * 500, 10 + R() * 14)); ctx.restore(); } }
  ctx.restore();
  speed(ctx, gt, on * 0.35, 'rgba(255,220,160,0.7)', 1150, 430);
});
shot(9.6, 12.8, 'slide', (ctx, gt, lt) => {        // panoramica lungo la fila dei candidati fino a Leo
  const k = easeInOut(lt / 3.2);
  ctx.save(); cam(ctx, 1.0, lerp(400, 1700, k), 540, 0, 0, gt);
  sky(ctx, gt, 'day', { px: k * 500 }); arenaGround(ctx, gt, 'day', { hy: 500, px: k * 200 });
  const line1 = [['sofia', 0], ['gio', 330], ['mia', 660], ['tommaso', 990], ['marta', 1320]];
  for (const [n, x] of line1) mage(ctx, n, x, 1010, 0.8, gt, { turn: 0.35, look: [0.5, 0] });
  leo(ctx, 1720, 1010, 0.86, gt, { turn: 0.2, look: [0.3, -0.5], expr: 'happy', mouth: 0, hands: [[-150, -172], [190, -300]], penAng: -1.3, nib: true, nibLook: [-0.5, 0.3] });
  ctx.restore();
});
shot(12.8, 18, 'cut', (ctx, gt, lt) => {           // Leo parla a Nib: "Oggi entro nella Gilda del Gufo. Fidati."
  ctx.save(); cam(ctx, push(lt, 5.2, 1.0, 0.07), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'day', { seed: 8, px: 200 }); arenaGround(ctx, gt, 'day', { hy: 640, px: 300 });
  const lookN = gt < 15.9 ? [0.7, -0.3] : [0, -0.2], turn = gt < 15.9 ? 0.3 : 0;
  const glint = pulse(gt, 16.5, 0.5);
  leo(ctx, 900, 1330, 1.45, gt, { turn, look: lookN, expr: gt < 15.9 ? 'happy' : 'determined', headTilt: gt < 15.9 ? 0.08 : 0, hands: [[-150, -172], gt < 15.9 ? [190, -300] : [210, -520]], penAng: gt < 15.9 ? -1.3 : -1.45,
    penGlow: glint > 0 ? `rgba(255,240,180,${glint})` : null, nib: true, nibLook: [-0.7, 0.2], nibO: { happy: gt > 15.4 && gt < 16.6, mouth: gt > 15.5 && gt < 15.9 ? 0.6 : 0 } });
  if (glint > 0) add(ctx, () => { const tip = [900 + (210 + Math.cos(-1.45) * 190) * 1.45, 1330 + (-520 + Math.sin(-1.45) * 190) * 1.45]; sparkle(ctx, tip[0], tip[1], 60 * glint, '#fff', glint); });
  ctx.restore();
});

// ==================================================================== SCENA 2 · Il test fallito (18–36)
function juryScene(ctx, gt, o = {}) {
  sky(ctx, gt, 'day', { seed: 12, px: 600 }); arenaGround(ctx, gt, 'day', { hy: 470, px: 500, crowd: o.crowd || 0 });
  orfeo(ctx, 1640, 860, 0.62, { t: q2(gt), look: [-0.6, 0.2], blink: blinkAt(gt, 41), hands: [[-150, -330], [60, -560]] });
  const ho = o.hatOff || 0;
  judge(ctx, 620, 760, 0.85, { t: q2(gt), robe: '#2f8a5a', hatOff: clamp(ho * 1.1), band: '#7fe08a', blink: blinkAt(gt, 17), laugh: o.laugh || 0, look: [0.2, 0.3] });
  judge(ctx, 960, 740, 0.95, { t: q2(gt), robe: '#7a2a5a', hatOff: ho, stern: true, mouth: talk('giudice', gt), blink: blinkAt(gt, 19), look: [0, 0.4], hair: '#8a8a9a' });
  judge(ctx, 1300, 760, 0.85, { t: q2(gt), robe: '#2a4a8a', hatOff: clamp(ho * 0.9), band: '#5ad2ff', blink: blinkAt(gt, 13), skin: '#c98e63', hair: '#2a2a3a', laugh: o.laugh || 0, look: [-0.2, 0.3] });
  judgeTable(ctx, 960, 700, 1100);
}
shot(18, 20.6, 'whoosh', (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 2.6, 1.0, 0.06), 960, 560, 0, 0, gt); juryScene(ctx, gt);
  leo(ctx, 960, 1600, 0.9, gt, { back: true, calamo: false, mouth: 0 });
  ctx.restore();
  placeCard(ctx, 'IL TEST', "Gilda del Gufo", smooth(seg(gt, 18.3, 18.7)) * (1 - seg(gt, 20.1, 20.5)));
});
shot(20.6, 22.75, 'cut', (ctx, gt, lt) => {        // Leo traccia: il tratto trema di luce bianca e non prende forma
  ctx.save(); cam(ctx, push(lt, 2.15, 1.0, 0.1), 960, 540, 0.05, shakeAt(gt, 22.2, 0.6, 0.6), gt);
  sky(ctx, gt, 'day', { seed: 14 }); arenaGround(ctx, gt, 'day', { hy: 760, px: 900 });
  const k = seg(gt, 20.9, 22.3), wob = (a) => 1 + 0.08 * Math.sin(a * 7 + gt * 30) + 0.05 * noise1(gt * 20 + a);
  const pts = []; for (let i = 0; i <= 80 * k; i++) { const a = -Math.PI / 2 + i / 80 * TAU; pts.push([1250 + Math.cos(a) * 260 * wob(a), 420 + Math.sin(a) * 260 * wob(a)]); }
  if (pts.length > 1) add(ctx, () => { line(ctx, pts, 40, 'rgba(160,220,255,0.35)'); line(ctx, pts, 16, 'rgba(255,255,255,0.95)'); });
  const tip = pts.length ? pts[pts.length - 1] : [1250, 160];
  const swell = smooth(seg(gt, 22.25, 22.75));
  glowA(ctx, 1250, 420, 300 + swell * 900, 'rgba(255,255,255,0.9)', 0.4 + swell);
  const hand = [lerp(190, 330, 0.5 + 0.5 * Math.cos(gt * 4.4)), lerp(-560, -420, 0.5 + 0.5 * Math.sin(gt * 4.4))];
  leo(ctx, 640, 1220, 1.25, gt, { turn: 0.35, look: [0.8, -0.4], expr: 'determined', mouth: 0.1, hands: [[-150, -172], hand], penAng: -0.6, penGlow: 'rgba(220,240,255,0.9)', nib: true, nibO: { flap: gt > 22.2 ? 1 : 0 } });
  if (tip) inkMotes(ctx, tip[0], tip[1], gt, '#e8f6ff', 18, 160, 9);
  ctx.restore();
});
shot(22.75, 25.1, 'flash', (ctx, gt, lt) => {      // esplosione di luce bianca: i cappelli della giuria volano via
  const k = seg(gt, 22.75, 23.6);
  ctx.save(); cam(ctx, lerp(1.08, 1.0, easeOut(lt / 0.6)), 960, 560, 0, shakeAt(gt, 22.75, 0.9, 1.2), gt); juryScene(ctx, gt, { hatOff: easeOut(k), laugh: seg(gt, 24.2, 24.6) });
  // onda di luce
  add(ctx, () => { glow(ctx, 960, 1100, 1600 * (0.3 + k), 'rgba(255,255,255,0.95)', 1 - k * 0.8); ctx.globalAlpha = 1 - k; ctx.lineWidth = 40; ctx.strokeStyle = 'rgba(200,240,255,0.9)'; ctx.stroke(ellipse(960, 1000, 1400 * k + 50, 500 * k + 20)); });
  for (let i = 0; i < 14; i++) { const R = rng(i + 5), px = 960 + (R() - 0.5) * 1600 * k, py = 700 - R() * 500 * k + k * k * 300; ctx.save(); ctx.translate(px, py); ctx.rotate(k * (R() - 0.5) * 12); ctx.globalAlpha = 1 - seg(gt, 24.2, 25.0); flat(ctx, rrect(-30, -20, 60, 40, 4), '#f6f0e0', 3); ctx.restore(); }
  ctx.restore();
  speed(ctx, gt, (1 - k) * 0.6, '#ffffff', 960, 900);
  sfx(ctx, 'BOOM!', 1500, 260, seg(gt, 22.8, 23.6), 150, '#ffffff', 0.12);
});
shot(25.1, 28.6, 'cut', (ctx, gt, lt) => {         // il giudice senza cappello: "Questo non è un Sigillo. È un pasticcio!"
  ctx.save(); cam(ctx, push(lt, 3.5, 1.0, 0.08), 960, 520, -0.04, gt > 27.3 && gt < 27.8 ? 0.4 : 0, gt);
  sky(ctx, gt, 'day', { seed: 15 }); arenaGround(ctx, gt, 'day', { hy: 820, px: 300 });
  judge(ctx, 960, 1450, 1.95, { t: q2(gt), robe: '#7a2a5a', hatOff: 1.6, stern: true, mouth: talk('giudice', gt), blink: blinkAt(gt, 19), look: [0, 0.2], hair: '#8a8a9a' });
  // capelli arruffati dall'esplosione
  ctx.save(); ctx.translate(960, 1450 - 440 * 1.95 - 96 * 1.95); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32; line(ctx, [[Math.cos(a) * 60, Math.sin(a) * 30 + 60], [Math.cos(a) * 170, Math.sin(a) * 120 + 40]], 14, '#8a8a9a'); } ctx.restore();
  ctx.restore();
  sfx(ctx, '!', 1420, 300, seg(gt, 27.25, 27.7), 220, '#ff5a5a', 0.15);
});
shot(28.6, 32.3, 'cut', (ctx, gt, lt) => {         // Leo, sporco di fuliggine: "Ma… la luce era bellissima, no?" · il pubblico ride
  ctx.save(); cam(ctx, push(lt, 3.7, 1.0, 0.06), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'day', { seed: 16 }); arenaGround(ctx, gt, 'day', { hy: 700, px: 700, crowd: 1 });
  leo(ctx, 960, 1330, 1.45, gt, { expr: 'happy', soot: 1, headTilt: -0.06, hands: [[-150, -172], [120, -760]], penAng: -2.2, look: [0.2, -0.1], nib: true, nibO: { happy: true } });
  ctx.restore();
  for (const [s, x, y, a0] of [['AHAHAH!', 300, 330, 29.4], ['HAHA!', 1600, 260, 29.9], ['AHAH!', 1660, 560, 30.6]]) sfx(ctx, s, x, y, seg(gt, a0, a0 + 1.4) * 0.8, 70, '#ffe9a8', (x < 900 ? -1 : 1) * 0.12);
});
shot(32.3, 36, 'slide', (ctx, gt, lt) => {         // Selene, braccia conserte: "Scappa prima di farti male."
  ctx.save(); cam(ctx, push(lt, 3.7, 1.0, 0.06), 960, 540, 0.03, 0, gt);
  sky(ctx, gt, 'day', { seed: 18, px: 900 }); arenaGround(ctx, gt, 'day', { hy: 700, px: 1100 });
  const away = smooth(seg(gt, 34.9, 35.4));
  selene(ctx, 1080, 1330, 1.45, gt, { crossed: true, expr: 'determined', look: [-0.7, 0], turn: lerp(-0.25, 0.4, away), headTilt: lerp(-0.08, 0.05, away), spark: 0.7, sway: 1 + away });
  ctx.restore();
});

// ==================================================================== SCENA 3 · Un'amicizia al contrario (36–54)
function bench(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); tone(ctx, rrect(-360, -120, 720, 40, 10), '#9a6a4a', '#7a4a2a', 0, 8, 6); for (const q of [-1, 1]) tone(ctx, rrect(q * 300 - 20, -80, 40, 80, 6), '#6a4a3a', '#4a2a1a', 0, 0, 5); ctx.restore(); }
function corridor(ctx, gt, px = 0) {
  sky(ctx, gt, 'day', { seed: 21, px }); towerCity(ctx, gt, 'day', { px, y: 760, lit: 0.2 }); cloudSea(ctx, 800, gt, 'day', { px });
  // balaustra di pietra
  tone(ctx, rrect(-400, 700, 2800, 60, 10), '#c8bcd0', '#9a8eaa', 0, 8, 6); for (let i = 0; i < 30; i++) tone(ctx, rrect(-380 + i * 100 - (px * 0.6) % 100, 760, 46, 140, 12), '#b8acc4', '#8a7e9a', 6, 0, 4);
  ctx.fillStyle = '#cfc2b0'; ctx.fillRect(-400, 900, 2800, 600);
}
shot(36, 38.2, 'cut', (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 2.2, 1.0, 0.05), 960, 540, 0, 0, gt); corridor(ctx, gt, 100);
  leo(ctx, 600, 1180, 0.95, gt, { turn: 0.45, look: [0.8, 0], expr: 'determined', mouth: 0, hands: [[-150, -172], [180, -200]], penAng: -1.4, nib: true, nibLook: [0.6, 0] });
  selene(ctx, 1340, 1180, 0.95, gt, { turn: -0.45, look: [-0.8, 0], expr: 'determined', mouth: 0, calamo: true, hands: [[-150, -172], [170, -200]], penAng: -1.5 });
  ctx.restore();
});
shot(38.2, 42.8, 'cut', (ctx, gt, lt) => {         // Selene: "Io vincerò il Torneo. Tu non arriverai nemmeno al primo turno."
  ctx.save(); cam(ctx, push(lt, 4.6, 1.0, 0.1), 960, 520, -0.07, 0, gt); corridor(ctx, gt, 400);
  selene(ctx, 900, 1640, 2.0, gt, { turn: -0.2, look: [-0.4, 0], expr: 'determined', calamo: true, hands: [[-150, -172], [230, -460]], penAng: -1.3, penGlow: 'rgba(255,226,61,0.8)', spark: 0.8 });
  ctx.restore();
});
shot(42.8, 46, 'cut', (ctx, gt, lt) => {           // Leo: "Scommettiamo?"
  ctx.save(); cam(ctx, push(lt, 3.2, 1.0, 0.1), 960, 520, 0.07, 0, gt); corridor(ctx, gt, -200);
  leo(ctx, 1000, 1640, 2.0, gt, { turn: 0.2, look: [0.4, 0], expr: gt > 43.6 ? 'happy' : 'determined', headTilt: 0.05, hands: [[-150, -172], [210, -470]], penAng: -1.2, penGlow: gt > 44.2 ? 'rgba(220,240,255,0.7)' : null, nib: true, nibLook: [-0.7, 0] });
  ctx.restore();
});
shot(46, 48.6, 'flash', (ctx, gt, lt) => {          // occhi negli occhi: scintille di fulmine tra i due
  ctx.fillStyle = '#1a1030'; ctx.fillRect(0, 0, W, H);
  const half = (x0, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, 960, H); ctx.clip(); fn(); ctx.restore(); };
  half(0, () => { ctx.save(); ctx.translate(-20 + lt * 10, 0); drawLeo(ctx, 480, 540 + 564 * 3.4, 3.4, { t: q2(gt), turn: 0.5, look: [1, 0], expr: 'determined', mouth: 0, blink: 0 }); ctx.restore(); });
  half(960, () => { ctx.save(); ctx.translate(20 - lt * 10, 0); drawLeo(ctx, 1440, 540 + 564 * 3.4, 3.4, { kid: 'selene', t: q2(gt), turn: -0.5, look: [-1, 0], expr: 'determined', mouth: 0, blink: 0 }); ctx.restore(); });
  ctx.fillStyle = '#120a1c'; ctx.fillRect(950, 0, 20, H);
  grade(ctx, 'rgba(40,30,90,1)', 0.25, 'multiply');
  add(ctx, () => { zap(ctx, 660, 520, 1260, 520, gt, 3, 0.9, 1, 'yel'); zap(ctx, 660, 540, 1260, 560, gt, 7, 0.5, 0.8, 'blue'); });
  speed(ctx, gt, 0.5, 'rgba(255,255,255,0.7)', 960, 540, 70, 500);
});
shot(48.6, 52.2, 'cut', (ctx, gt, lt) => {          // Dorian dorme sulla panchina: "Che rumorosi…"
  ctx.save(); cam(ctx, push(lt, 3.6, 1.0, 0.06), 960, 560, 0, 0, gt); corridor(ctx, gt, 600);
  // in fondo Leo e Selene che litigano
  ctx.save(); ctx.globalAlpha = 0.95; leo(ctx, 1380, 900, 0.42, gt, { turn: 0.45, look: [1, 0], expr: 'determined', mouth: 0.4 + 0.4 * Math.sin(gt * 18), calamo: false }); selene(ctx, 1640, 900, 0.42, gt, { turn: -0.45, look: [-1, 0], expr: 'determined', mouth: 0.4 + 0.4 * Math.sin(gt * 16 + 1), crossed: true }); ctx.restore();
  add(ctx, () => zap(ctx, 1450, 640, 1580, 640, gt, 11, 0.25, 0.9, 'yel'));
  bench(ctx, 700, 1030, 1.1);
  dorian(ctx, 1000, 898 - 130 * 0.62, 0.62, gt, { lying: true });
  for (let i = 0; i < 3; i++) { const ph = (gt * 0.5 + i / 3) % 1; txt(ctx, 'z', 420 + ph * 120 + i * 10, 640 - ph * 200, { size: 40 + ph * 30, font: 'Fredoka', weight: 700, a: Math.sin(ph * Math.PI), fill: '#cfe0ff', lw: 8 }); }
  ctx.restore();
});
shot(52.2, 54, 'cut', (ctx, gt, lt) => {            // Nib sospira: goccia di sudore
  ctx.save(); cam(ctx, push(lt, 1.8, 1.0, 0.06), 960, 540, 0, 0, gt); corridor(ctx, gt, 300);
  nib(ctx, 960, 1000, 2.6, q2(gt), { blink: 0.75, look: [0, 0.4], mouth: pulse(gt, 52.6, 0.8) * 0.6 });
  flat(ctx, blob([[1210, 420], [1240, 500], [1210, 540], [1180, 500]], 0.7), '#bfe8ff', 5, '#3b6a9a');
  ctx.restore();
  sfx(ctx, 'sigh…', 1400, 380, seg(gt, 52.5, 53.6) * 0.7, 70, '#ffffff', 0.1);
});

// ==================================================================== SCENA 4 · L'attacco della Regina (54–72)
shot(54, 56.8, 'cut', (ctx, gt, lt) => {            // il cielo si fa viola
  const k = smooth(seg(gt, 54.4, 56.6));
  ctx.save(); cam(ctx, push(lt, 2.8, 1.0, 0.05), 960, 520, 0, 0, gt);
  skyShift(ctx, gt, k, { seed: 3 }); towerCity(ctx, gt, k > 0.5 ? 'violet' : 'day', { y: 820, lit: k }); cloudSea(ctx, 860, gt, k > 0.5 ? 'violet' : 'day');
  arenaWide(ctx, 960, 680, 0.66, gt, 'day', { sigils: k < 0.4 });
  grade(ctx, 'rgba(120,70,190,1)', k * 0.45);
  ctx.restore();
});
shot(56.8, 60, 'cut', (ctx, gt, lt) => {            // dal basso: un enorme Sigillo nero si apre sopra l'arena
  ctx.save(); cam(ctx, push(lt, 3.2, 1.0, 0.08), 960, 540, 0.06, shakeAt(gt, 58.8, 1.0, 0.7), gt);
  sky(ctx, gt, 'violet', { seed: 4 });
  blackSigil(ctx, 960, 330, 700, seg(gt, 57.0, 58.8), gt, 1, { tilt: 0.42 });
  if (gt > 58.8) add(ctx, () => { zap(ctx, 600, 300, 300, 1100, gt, 21, 0.9, pulse(gt, 59.0, 0.5), 'vio'); zap(ctx, 1300, 320, 1700, 1100, gt, 22, 0.9, pulse(gt, 59.4, 0.5), 'vio'); });
  // bordo dell'arena e folla dal basso
  tone(ctx, rrect(-300, 900, 2520, 400, 0), '#6a5a7a', '#4a3a5a', 0, 0, 6);
  for (let i = 0; i < 26; i++) { ctx.fillStyle = '#1a1028'; ctx.fill(circle(i * 80 + 20, 930, 34)); ctx.fill(rrect(i * 80 - 16, 940, 72, 140, 20)); }
  ctx.restore();
});
shot(60, 63.2, 'whoosh', (ctx, gt, lt) => {        // creature d'inchiostro piovono giù
  ctx.save(); cam(ctx, push(lt, 3.2, 1.0, 0.05), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'violet', { seed: 4 }); arenaGround(ctx, gt, 'violet', { hy: 560, px: 300, crowd: 1.5 });
  grade(ctx, 'rgba(110,60,170,1)', 0.45);
  blackSigil(ctx, 960, -60, 900, 1, gt, 1, { tilt: 0.3 });
  const R = rng(61);
  for (let i = 0; i < 9; i++) {
    const x = 160 + i * 200 + R() * 80, t0 = 60.1 + R() * 2.2, land = t0 + 0.6, fy = 760 + R() * 240;
    if (gt < t0) continue;
    if (gt < land) { const k = (gt - t0) / 0.6; ctx.save(); ctx.fillStyle = COL.ink; ctx.fill(ellipse(x, lerp(-80, fy - 120, k * k), 30 + k * 20, 60 + k * 30)); ctx.restore(); }
    else { inkSplash(ctx, x, fy, 160, seg(gt, land, land + 0.6), i); inkBeast(ctx, x, fy, 0.75 + R() * 0.2, q2(gt), { squash: -0.3 * Math.max(0, 1 - (gt - land) * 4), flip: i % 2 }); }
  }
  ctx.restore();
});
shot(63.2, 65.8, 'cut', (ctx, gt, lt) => {          // la Regina Malvia appare sopra l'arena
  ctx.save(); cam(ctx, push(lt, 2.6, 1.0, 0.06), 960, 560, -0.05, 0, gt);
  sky(ctx, gt, 'violet', { seed: 9 }); blackSigil(ctx, 960, 260, 760, 1, gt, 1, { tilt: 0.5 });
  const hover = Math.sin(gt * 1.5) * 12;
  malvia(ctx, 960, 1030 + hover, 0.82, q2(gt), { mouth: talk('malvia', gt), blink: blinkAt(gt, 29), look: [0, 0.5], wings: easeOut(seg(gt, 63.2, 64.2)) });
  for (let i = 0; i < 6; i++) inkBeast(ctx, 160 + i * 320, 1180, 0.6, q2(gt), { a: 0.95, flip: i % 2 });
  ctx.restore();
});
shot(65.8, 68.1, 'cut', (ctx, gt, lt) => {          // primo piano della Regina: "…disegnare davvero."
  ctx.save(); cam(ctx, push(lt, 2.3, 1.0, 0.07), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'violet', { seed: 10 }); blackSigil(ctx, 960, 200, 900, 1, gt, 1, { tilt: 0.5 });
  malvia(ctx, 960, 540 + 930 * 2.3, 2.3, q2(gt), { mouth: talk('malvia', gt), blink: blinkAt(gt, 29), look: [0, 0.2], smile: 0.3, eyesGlow: pulse(gt, 66.9, 1.0), wings: 1 });
  ctx.restore();
});
shot(68.1, 72, 'cut', (ctx, gt, lt) => {            // Orfeo: "Tutti dietro di me! È la Regina Noctis!" · scudo d'acqua
  ctx.save(); cam(ctx, push(lt, 3.9, 1.0, 0.06), 960, 560, 0.04, shakeAt(gt, 70.5, 0.5, 0.4), gt);
  sky(ctx, gt, 'violet', { seed: 11 }); arenaGround(ctx, gt, 'violet', { hy: 600, px: 800, crowd: 0.8 }); grade(ctx, 'rgba(110,60,170,1)', 0.4);
  for (const [n, x, s] of [['sofia', 1450, 0.6], ['tommaso', 1650, 0.58], ['mia', 1250, 0.56]]) mage(ctx, n, x, 1040, s, gt, { expr: 'shock', look: [-0.6, -0.4] });
  leo(ctx, 1830, 1080, 0.62, gt, { expr: 'shock', look: [-0.7, -0.4], mouth: 0, nib: true });
  const k = seg(gt, 70.4, 71.4);
  orfeo(ctx, 700, 1150, 0.95, { t: q2(gt), mouth: talk('orfeo', gt), blink: blinkAt(gt, 41), look: [-0.4, -0.3], stern: true, hands: [[-200, -360], [-240, -640]], calamo: k > 0 ? 'rgba(90,200,255,0.9)' : null });
  sigil(ctx, 330, 520, 280, k, 'acqua', gt, { on: smooth(seg(gt, 71.4, 71.8)), tilt: 0.2 });
  ctx.restore();
});

// ==================================================================== SCENA 5 · Selene in pericolo (72–90)
function battleBg(ctx, gt, px = 0, hy = 600) { sky(ctx, gt, 'violet', { seed: 13, px }); arenaGround(ctx, gt, 'violet', { hy, px, ruin: 0.4 }); grade(ctx, 'rgba(110,60,170,1)', 0.42); }
shot(72, 74.4, 'whoosh', (ctx, gt, lt) => {        // Selene salta e traccia un Sigillo del Fulmine velocissimo
  ctx.save(); cam(ctx, push(lt, 2.4, 1.0, 0.08), 960, 540, -0.1, 0, gt); battleBg(ctx, gt, 200, 760);
  const jump = Math.sin(seg(gt, 72.1, 74.0) * Math.PI) * 120, k = seg(gt, 72.5, 73.2);
  const tip = sigil(ctx, 1320, 420, 260, k, 'fulmine', gt, { on: smooth(seg(gt, 73.2, 73.4)) });
  const hand = tip ? [lerp(260, 330, Math.cos(gt * 9) * 0.5 + 0.5), -520] : [260, -520];
  selene(ctx, 760, 1150 - jump, 1.15, gt, { expr: 'determined', mouth: 0.3, calamo: true, hands: [[-170, -250], hand], penAng: -0.4, penGlow: 'rgba(255,226,61,0.9)', look: [0.8, -0.3], turn: 0.3, sway: 2 });
  if (tip) inkMotes(ctx, tip[0], tip[1], gt, '#ffe23d', 18, 140, 4);
  ctx.restore();
  hLines(ctx, gt, 0.35, 'rgba(255,240,180,0.6)');
});
shot(74.4, 76.6, 'flash', (ctx, gt, lt) => {        // i fulmini gialli colpiscono le creature
  ctx.save(); cam(ctx, 1.0, 960, 540, 0, shakeAt(gt, 74.4, 0.8, 1), gt); battleBg(ctx, gt, 500);
  const hits = [[400, 900, 74.45], [800, 820, 74.75], [1200, 880, 75.05], [1600, 840, 75.35]];
  for (const [x, y, a] of hits) {
    if (gt < a) inkBeast(ctx, x, y, 0.8, q2(gt), {});
    else { inkSplash(ctx, x, y - 80, 260, seg(gt, a, a + 0.7), x); add(ctx, () => zap(ctx, x + 60, -60, x, y - 100, gt, x, 1.0, 1 - seg(gt, a + 0.15, a + 0.4), 'yel')); glowA(ctx, x, y - 100, 400, 'rgba(255,226,61,0.8)', 1 - seg(gt, a, a + 0.5)); }
  }
  ctx.restore();
  sfx(ctx, 'ZZAK!', 1500, 260, seg(gt, 74.5, 75.6), 130, '#ffe23d', 0.1);
});
shot(76.6, 78.6, 'cut', (ctx, gt, lt) => {          // un altro Sigillo si spezza: l'Inchiostro d'Anima è finito
  ctx.save(); cam(ctx, push(lt, 2.0, 1.0, 0.06), 960, 540, 0.05, 0, gt); battleBg(ctx, gt, 700, 760);
  const k = Math.min(seg(gt, 76.8, 77.6), 0.55), fade = seg(gt, 77.6, 78.1);
  ctx.save(); ctx.globalAlpha = 1 - fade; const tip = sigil(ctx, 1300, 440, 240, k, 'fulmine', gt, { a: 0.4 + 0.6 * (Math.sin(gt * 40) > 0 ? 1 : 0.3) }); ctx.restore();
  selene(ctx, 760, 1270, 1.35, gt, { expr: 'worry', mouth: 0.2, calamo: true, hands: [[-150, -172], [280, -480]], penAng: -0.5, look: [0.8, -0.3], turn: 0.3, sweat: 1 });
  ctx.restore();
  inkGauge(ctx, 760, 150, lerp(0.15, 0, seg(gt, 76.8, 77.8)), smooth(seg(gt, 76.7, 77.0)), gt);
});
shot(78.6, 83.4, 'cut', (ctx, gt, lt) => {          // Selene cade: "Non… riesco più a muovermi…"
  ctx.save(); cam(ctx, push(lt, 4.8, 1.0, 0.08), 960, 560, 0, 0, gt); battleBg(ctx, gt, 900, 620);
  const fall = easeIn(seg(gt, 78.7, 79.3));
  selene(ctx, 960, lerp(1340, 1540, fall), 1.4, gt, { expr: 'worry', slump: fall, blink: Math.max(0.35 * fall, blinkAt(gt, 11)), look: [0, 0.4], headTilt: 0.12 * fall, calamo: false, hands: [[-200, -120], [200, -120]] });
  // macerie in primo piano coprono le gambe
  for (let i = 0; i < 7; i++) { const R = rng(i + 70); tone(ctx, blob([[i * 300 - 80, 1100], [i * 300 - 40, 1000 - R() * 60], [i * 300 + 100, 980 - R() * 80], [i * 300 + 220, 1010], [i * 300 + 260, 1100]], 0.5), '#8a7a6a', '#5a4a3a', 0, 0, 6); }
  ctx.restore();
});
shot(83.4, 85.8, 'cut', (ctx, gt, lt) => {          // una creatura salta verso di lei
  const k = easeIn(seg(gt, 83.5, 85.6));
  ctx.save(); cam(ctx, lerp(1.0, 1.15, k), 960, 540, -0.12, 0, gt); battleBg(ctx, gt, 1100, 700);
  inkBeast(ctx, lerp(1300, 960, k), lerp(760, 1100, k), lerp(0.7, 2.2, k), q2(gt), { leap: 1 });
  ctx.restore();
  speed(ctx, gt, 0.3 + k * 0.5, 'rgba(255,255,255,0.75)', 960, 520);
});
shot(85.8, 88.4, 'flash', (ctx, gt, lt) => {        // Leo si lancia: "Non permetterò che ti facciano del male!"
  const k = easeOut(seg(gt, 85.8, 86.4));
  ctx.save(); cam(ctx, 1.0, 960, 540, 0, shakeAt(gt, 86.4, 0.5, 0.6), gt); battleBg(ctx, gt, 1300, 640);
  selene(ctx, 600, 1180, 0.82, gt, { expr: 'shock', slump: 1, look: [0.8, -0.4], calamo: false, mouth: 0, hands: [[-200, -120], [200, -120]] });
  inkBeast(ctx, 1500, 860, 1.1, q2(gt), { flip: 1 });
  leo(ctx, lerp(-300, 1020, k), 1060, 0.95, gt, { walk: k < 1 ? gt * 3 : undefined, lean: k < 1 ? 0.25 : 0, expr: 'determined', look: [0.8, 0], turn: 0.3, hands: k < 1 ? [[-210, -250], [210, -250]] : [[-260, -420], [260, -420]], calamo: false });
  nib(ctx, lerp(-200, 1100, k), lerp(400, 300, k), 0.5, q2(gt), { flap: 1 });
  ctx.restore();
  hLines(ctx, gt, (1 - seg(gt, 86.2, 86.6)) * 0.8, 'rgba(255,255,255,0.85)');
});
shot(88.4, 90, 'cut', (ctx, gt, lt) => {            // primissimo piano di Leo, deciso
  ctx.save(); cam(ctx, push(lt, 1.6, 1.0, 0.06), 960, 540, 0.06, 0, gt); battleBg(ctx, gt, 1500, 800);
  leo(ctx, 960, 540 + 585 * 2.7, 2.7, gt, { expr: 'determined', look: [0.2, -0.1], mouth: 0, calamo: false, halfDark: 0.6 });
  ctx.restore();
});

// ==================================================================== SCENA 6 · Il Sigillo Vuoto (90–108)
shot(90, 92, 'cut', (ctx, gt, lt) => {              // la Regina alza il braccio: un fulmine viola si carica
  ctx.save(); cam(ctx, push(lt, 2.0, 1.0, 0.08), 960, 600, -0.06, 0, gt);
  sky(ctx, gt, 'violet', { seed: 9 }); blackSigil(ctx, 960, 200, 760, 1, gt, 1, { tilt: 0.5 });
  const arm = easeOut(seg(gt, 90.1, 90.8)), k = seg(gt, 90.6, 91.6);
  malvia(ctx, 900, 1100, 0.9, q2(gt), { arm, blink: 0, look: [0.3, 0.6], smile: 0.4, cast: 'rgba(170,80,255,0.9)', eyesGlow: 0.5 });
  const hx = 900 + 260 * 0.9, hy = 1100 - 1060 * 0.9;
  sigil(ctx, hx, hy - 120, 200, k, 'regina', gt, { on: smooth(seg(gt, 91.6, 91.9)) });
  if (k > 0.3) add(ctx, () => { for (let i = 0; i < 3; i++) zap(ctx, hx + Math.cos(gt * 7 + i * 2) * 240, hy - 120 + Math.sin(gt * 7 + i * 2) * 240, hx, hy - 120, gt, i + 30, 0.4, k, 'vio'); });
  ctx.restore();
});
shot(92, 93.6, 'cut', (ctx, gt, lt) => {            // primissimo piano sugli occhi: diventano bianchi
  const v = smooth(seg(gt, 92.6, 93.1));
  ctx.save(); cam(ctx, push(lt, 1.6, 1.0, 0.1), 960, 540, 0, 0, gt);
  ctx.fillStyle = '#1a1030'; ctx.fillRect(0, 0, W, H);
  leo(ctx, 960, 560 + 564 * 4.4, 4.4, gt, { expr: 'determined', blink: 0, mouth: 0, look: [0, -0.2], calamo: false, voidEyes: v });
  ctx.restore();
  glowA(ctx, 960, 560, 1200, 'rgba(90,210,255,0.6)', v * 0.6);
  speed(ctx, gt, v * 0.5, 'rgba(200,240,255,0.8)', 960, 560, 80, 520);
});
shot(93.6, 97.2, 'cut', (ctx, gt, lt) => {          // "Questo è il mio Sigillo… Vuoto!" · traccia un cerchio vuoto con il dito
  const k = seg(gt, 94.3, 96.3), on = smooth(seg(gt, 96.3, 96.6));
  ctx.save(); cam(ctx, push(lt, 3.6, 1.0, 0.08), 960, 560, 0.08, on * 0.4, gt); battleBg(ctx, gt, 1700, 860);
  glowA(ctx, 700, 700, 900, 'rgba(90,210,255,0.6)', 0.5 + on * 0.5);
  const cx = 1280, cy = 470, r = 300, a = -Math.PI / 2 + k * TAU;
  const tipW = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  sigil(ctx, cx, cy, r, k, 'vuoto', gt, { on, lw: 1.6 });
  // la mano segue la punta del cerchio (coord. locali di Leo)
  const s = 1.3, lx = 640, ly = 1290, handW = [tipW[0] - Math.cos(-0.5) * 50, tipW[1] + 40];
  const hand = k > 0 && k < 1 ? [(handW[0] - lx) / s, (handW[1] - ly) / s] : [300, -560];
  const clampH = [clamp(hand[0], 150, 520), clamp(hand[1], -760, -300)];
  leo(ctx, lx, ly, s, gt, { expr: 'determined', voidEyes: 1, look: [0.8, -0.4], turn: 0.3, hands: [[-150, -172], clampH], finger: true, penGlow: 'rgba(200,240,255,0.95)', tuftKick: Math.sin(gt * 8) * 0.15 });
  if (k > 0 && k < 1) inkMotes(ctx, tipW[0], tipW[1], gt, '#dff6ff', 20, 150, 12);
  // aura bianca
  for (let i = 0; i < 16; i++) { const R = rng(i + 90), ph = (gt * 1.2 + R()) % 1; sparkle(ctx, lx + (R() - 0.5) * 500, ly - 200 - ph * 900, 14 + R() * 14, '#e8f8ff', Math.sin(ph * Math.PI)); }
  ctx.restore();
  speed(ctx, gt, on * 0.6, 'rgba(200,240,255,0.85)', 1280, 470);
});
shot(97.2, 98.6, 'flash', (ctx, gt, lt) => {        // il fulmine viola della Regina finisce dentro il cerchio
  const k = seg(gt, 97.25, 97.7), conv = smooth(seg(gt, 97.7, 98.5));
  ctx.save(); cam(ctx, 1.0, 960, 540, -0.05, shakeAt(gt, 97.3, 1.0, 1), gt);
  sky(ctx, gt, 'violet', { seed: 9 }); blackSigil(ctx, 1500, 80, 600, 1, gt, 1, { tilt: 0.5 });
  malvia(ctx, 1560, 520, 0.48, q2(gt), { arm: 1, look: [-0.6, 0.6], smile: 0.4, eyesGlow: 0.6 });
  tone(ctx, rrect(-300, 900, 2520, 400, 0), '#6a5a7a', '#4a3a5a', 0, 0, 6);
  const C = [560, 600];
  sigil(ctx, C[0], C[1], 240, 1, 'vuoto', gt, { on: 1, lw: 1.5, rot: -0.3 });
  add(ctx, () => { zap(ctx, 1560 + 125, 520 - 510, lerp(1600, C[0], k), lerp(0, C[1], k), gt, 41, 1.2, 1 - conv * 0.7, 'vio'); });
  glowA(ctx, C[0], C[1], 500 + conv * 300, conv > 0.5 ? 'rgba(255,226,61,0.9)' : 'rgba(170,90,255,0.9)', 0.6 + conv * 0.4);
  leo(ctx, 360, 1080, 0.62, gt, { expr: 'determined', voidEyes: 1, finger: true, hands: [[-150, -172], [330, -480]], turn: 0.3, look: [1, -0.5], mouth: 0 });
  ctx.restore();
});
shot(98.6, 100.4, 'cut', (ctx, gt, lt) => {         // dal retro: l'enorme scarica gialla parte verso la Regina
  const k = seg(gt, 98.9, 99.2);
  ctx.save(); cam(ctx, push(lt, 1.8, 1.08, 0.06), 960, 540, 0, shakeAt(gt, 99.0, 1.2, 1.3), gt);
  sky(ctx, gt, 'violet', { seed: 4 }); blackSigil(ctx, 1100, 160, 500, 1, gt, 1, { tilt: 0.4 });
  malvia(ctx, 1120, 420, 0.3, q2(gt), { arm: 1, look: [0, 0.6] });
  sigil(ctx, 960, 560, 360, 1, 'vuoto', gt, { on: 1, lw: 1.6 });
  if (k > 0) add(ctx, () => { zap(ctx, 960, 560, lerp(960, 1120, k), lerp(560, 200, k), gt, 51, 3.0, 1, 'yel'); zap(ctx, 960, 560, lerp(960, 1120, k), lerp(560, 200, k), gt, 52, 1.6, 0.8, 'yel'); glow(ctx, 960, 560, 900, 'rgba(255,226,61,0.9)', 0.9); });
  leo(ctx, 760, 1500, 1.25, gt, { back: true, calamo: false, hands: [[-150, -172], [260, -560]], tuftKick: Math.sin(gt * 10) * 0.2 });
  ctx.restore();
  speed(ctx, gt, k * 0.8, 'rgba(255,240,170,0.85)', 1120, 220, 110, 200);
});
shot(100.4, 102.6, 'cut', (ctx, gt, lt) => {        // la scarica attraversa il cielo (inquadratura obliqua)
  ctx.save(); cam(ctx, 1.0, 960, 540, -0.22, 0.6, gt);
  sky(ctx, gt, 'violet', { seed: 6, px: lt * 200 });
  add(ctx, () => { zap(ctx, -400, 900, 2400, 100, gt, 61, 3.4, 1, 'yel'); zap(ctx, -400, 940, 2400, 160, gt, 62, 1.6, 0.8, 'yel'); glow(ctx, 960, 520, 1000, 'rgba(255,226,61,0.8)', 0.7); });
  ctx.restore();
  hLines(ctx, gt, 0.6, 'rgba(255,245,200,0.7)');
  sfx(ctx, 'VRAAAM!', 1360, 860, seg(gt, 100.45, 101.8), 150, '#ffe23d', -0.1);
});
shot(102.6, 106.2, 'cut', (ctx, gt, lt) => {        // Orfeo sconvolto: "Il Sigillo proibito… esiste ancora!"
  const fl = 0.5 + 0.5 * Math.sin(gt * 25);
  ctx.save(); cam(ctx, push(lt, 3.6, 1.0, 0.08), 960, 540, 0.05, 0, gt); battleBg(ctx, gt, 300, 900);
  orfeo(ctx, 960, 540 + 760 * 2.0, 2.0, { t: q2(gt), expr: 'shock', mouth: talk('orfeo', gt), blink: 0, look: [0.4, -0.3], hands: [[-200, -360], [200, -360]] });
  ctx.restore();
  grade(ctx, 'rgba(255,226,61,1)', 0.12 + fl * 0.1, 'screen');
});
shot(106.2, 108, 'cut', (ctx, gt, lt) => {          // Selene a terra guarda Leo, stupita
  ctx.save(); cam(ctx, push(lt, 1.8, 1.0, 0.06), 960, 540, 0, 0, gt); battleBg(ctx, gt, 1000, 900);
  selene(ctx, 960, 540 + 585 * 2.3, 2.3, gt, { expr: 'shock', blink: 0, mouth: 0, look: [0.4, -0.7], calamo: false, slump: 0.3 });
  ctx.restore();
  grade(ctx, 'rgba(255,226,61,1)', 0.18 + 0.08 * Math.sin(gt * 25), 'screen');
});

// ==================================================================== SCENA 7 · Il contrattacco (108–126)
shot(108, 110.2, 'flash', (ctx, gt, lt) => {        // la scarica colpisce la Regina
  const k = seg(gt, 108.3, 109.6);
  ctx.save(); cam(ctx, lerp(1.1, 1.0, easeOut(lt / 0.8)), 960, 540, 0, shakeAt(gt, 108.3, 1.5, 1.4), gt);
  sky(ctx, gt, 'violet', { seed: 9 }); blackSigil(ctx, 960, 180, 700, 1, gt, 1, { tilt: 0.5 });
  malvia(ctx, 960, 980, 0.8, q2(gt), { arm: 1 - k, look: [0, 0.5], eyesGlow: 0.3, dissolve: k * 0.25 });
  add(ctx, () => { zap(ctx, 0, 1080, 960, 560, gt, 71, 2.6, 1 - k, 'yel'); glow(ctx, 960, 560, 900 * (0.4 + k), 'rgba(255,226,61,0.95)', 1 - k * 0.6); glow(ctx, 960, 560, 400, 'rgba(255,255,255,0.95)', 1 - k); });
  ctx.restore();
  speed(ctx, gt, 1 - k, 'rgba(255,245,200,0.9)', 960, 560);
});
shot(110.2, 113, 'cut', (ctx, gt, lt) => {          // si dissolve in una nube d'inchiostro
  const d = smooth(seg(gt, 110.2, 112.2));
  ctx.save(); cam(ctx, push(lt, 2.8, 1.0, 0.05), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'violet', { seed: 9 }); blackSigil(ctx, 960, 180, 700, 1, gt, 1, { tilt: 0.5 });
  malvia(ctx, 960, 980, 0.8, q2(gt), { look: [0, 0.5], dissolve: lerp(0.25, 1, d), wings: 1 - d });
  ctx.restore();
});
shot(113, 114.6, 'cut', (ctx, gt, lt) => {          // …e si ricompone a metà, ridendo
  const r = smooth(seg(gt, 113, 114.4));
  ctx.save(); cam(ctx, push(lt, 1.6, 1.05, 0.06), 960, 500, 0, 0, gt);
  sky(ctx, gt, 'violet', { seed: 9 }); blackSigil(ctx, 960, 180, 700, 1, gt, 1, { tilt: 0.5 });
  malvia(ctx, 960, 980, 0.8, q2(gt), { look: [0, 0.5], dissolve: lerp(1, 0.4, r), smile: 1, mouth: 0.4 + 0.3 * Math.abs(Math.sin(gt * 12)) * r, wings: r * 0.6 });
  ctx.restore();
  sfx(ctx, 'fufufu…', 1450, 330, seg(gt, 113.3, 114.6) * 0.8, 64, '#d6a8ff', 0.1);
});
shot(114.6, 120.2, 'cut', (ctx, gt, lt) => {        // "Interessante. Un ragazzo che copia la mia magia… Ti troverò di nuovo."
  ctx.save(); cam(ctx, push(lt, 5.6, 1.0, 0.16), 960, lerp(560, 440, easeInOut(lt / 5.6)), -0.03, 0, gt);
  sky(ctx, gt, 'violet', { seed: 10 }); blackSigil(ctx, 960, 160, 800, 1, gt, 1, { tilt: 0.5 });
  malvia(ctx, 960, 540 + 930 * 1.5, 1.5, q2(gt), { mouth: talk('malvia', gt), blink: blinkAt(gt, 29), look: [0.2, 0.5], smile: 0.7, dissolve: 0.32, wings: 0.6, eyesGlow: smooth(seg(gt, 118.7, 119.2)) });
  ctx.restore();
});
shot(120.2, 122.8, 'cut', (ctx, gt, lt) => {        // la Regina sparisce, il Sigillo nero si chiude, il cielo torna in tempesta
  const k = smooth(seg(gt, 120.4, 122.4));
  ctx.save(); cam(ctx, push(lt, 2.6, 1.0, 0.04), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'violet', { seed: 9 }); ctx.save(); ctx.globalAlpha = k; sky(ctx, gt, 'storm', { seed: 9 }); ctx.restore();
  blackSigil(ctx, 960, 180, 700 * (1 - k * 0.95), 1, gt, 1 - k, { tilt: 0.5 });
  malvia(ctx, 960, 980, 0.8, q2(gt), { dissolve: lerp(0.4, 1, k), smile: 0.8, wings: 0.5 * (1 - k) });
  arenaWide(ctx, 960, 1180, 0.9, gt, 'storm', { sigils: false });
  ctx.restore();
});
shot(122.8, 126, 'cut', (ctx, gt, lt) => {          // Leo, esausto: "E io ti batterò." · poi crolla
  const fall = easeIn(seg(gt, 125.2, 125.9));
  ctx.save(); cam(ctx, push(lt, 3.2, 1.0, 0.06), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'storm', { seed: 15 }); arenaGround(ctx, gt, 'storm', { hy: 780, px: 600, ruin: 0.8 });
  ctx.save(); ctx.translate(960, 1330); ctx.rotate(fall * 0.5); ctx.translate(-960, -1330);
  leo(ctx, 960, 1330 + fall * 200, 1.45, gt, { expr: 'determined', slump: 0.6, sweat: 1, blink: Math.max(0.35, fall, blinkAt(gt, 7)), look: [0.3, -0.4], calamo: false, soot: 0.6, hands: [[-150, -120], [150, -120]] });
  ctx.restore();
  nib(ctx, 1320, 560 + Math.sin(gt * 3) * 10, 0.7, q2(gt), { flap: 1, look: [-0.8, 0.4], mouth: fall > 0 ? 0.8 : 0 });
  ctx.restore();
  sfx(ctx, 'LEO!', 1500, 360, seg(gt, 125.4, 126) * 0.9, 90, '#ffe9a8', 0.1);
});

// ==================================================================== SCENA 8 · Dopo la tempesta (126–144)
function sunsetArena(ctx, gt, o = {}) { sky(ctx, gt, 'sunset', { seed: 17, sun: [1500, 640], px: o.px || 0 }); arenaGround(ctx, gt, 'sunset', { hy: o.hy ?? 640, px: o.px || 0, ruin: 1 }); grade(ctx, 'rgba(255,170,120,1)', 0.25); }
shot(126, 129.4, 'fade', (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.4, 1.0, 0.06), 960, 560, 0, 0, gt);
  sky(ctx, gt, 'sunset', { seed: 17, sun: [1500, 600] }); towerCity(ctx, gt, 'sunset', { y: 820, lit: 0.6 }); cloudSea(ctx, 860, gt, 'sunset');
  arenaWide(ctx, 960, 700, 0.66, gt, 'sunset', { sigils: false });
  ctx.restore();
});
shot(129.4, 134.6, 'cut', (ctx, gt, lt) => {        // Orfeo si inginocchia accanto a Leo
  ctx.save(); cam(ctx, push(lt, 5.2, 1.0, 0.07), 960, 560, 0, 0, gt); sunsetArena(ctx, gt, { hy: 600 });
  leo(ctx, 640, 1420, 1.15, gt, { expr: 'neutral', slump: 0.5, mouth: 0, soot: 0.6, look: [0.8, -0.4], turn: 0.35, calamo: false, hands: [[-170, -120], [170, -120]] });
  orfeo(ctx, 1260, 1300, 1.2, { t: q2(gt), kneel: 1, mouth: talk('orfeo', gt), blink: blinkAt(gt, 41), look: [-0.7, 0.4], hands: [[-180, -300], [-260, -420]] });
  ctx.restore();
  glowA(ctx, 1500, 640, 600, 'rgba(255,190,110,0.5)', 0.4);
});
shot(134.6, 137.4, 'cut', (ctx, gt, lt) => {        // Leo, occhi lucidi, sorride · Nib gli atterra in testa
  const land = easeOut(seg(gt, 135.2, 136.0));
  ctx.save(); cam(ctx, push(lt, 2.8, 1.0, 0.08), 960, 520, 0, 0, gt); sunsetArena(ctx, gt, { hy: 800, px: 400 });
  leo(ctx, 960, 540 + 585 * 2.2, 2.2, gt, { expr: 'happy', mouth: 0, soot: 0.5, look: [0.3, -0.2], calamo: false, tears: 0.5 });
  nib(ctx, lerp(1400, 990, land), lerp(80, 540 - 176 * 2.2 + 30, land), 1.0, q2(gt), { flap: land < 1 ? 1 : 0, happy: land >= 1 });
  ctx.restore();
});
shot(137.4, 142.2, 'cut', (ctx, gt, lt) => {        // Selene, imbarazzata: "Grazie… per prima."
  ctx.save(); cam(ctx, push(lt, 4.8, 1.0, 0.06), 960, 540, 0, 0, gt); sunsetArena(ctx, gt, { hy: 760, px: 900 });
  selene(ctx, 1000, 1530, 1.8, gt, { expr: 'worry', look: [-0.8, 0.3], turn: -0.35, headTilt: -0.06, blush: 1, hands: [[-120, -150], [120, -150]], calamo: false, mouth: talk('selene', gt) * 0.7 });
  ctx.restore();
});
shot(142.2, 144, 'cut', (ctx, gt, lt) => {          // Leo ride, Selene si gira dall'altra parte
  ctx.save(); cam(ctx, push(lt, 1.8, 1.0, 0.05), 960, 560, 0, 0, gt); sunsetArena(ctx, gt, { hy: 640, px: 200 });
  leo(ctx, 760, 1180, 0.95, gt, { expr: 'happy', mouth: 0.5 + 0.3 * Math.sin(gt * 14), soot: 0.5, slump: 0.4, turn: 0.4, look: [0.8, 0], calamo: false, hands: [[-150, -172], [120, -760]], nib: true, nibO: { happy: true } });
  selene(ctx, 1200, 1180, 0.95, gt, { expr: 'determined', crossed: true, turn: 0.45, look: [1, 0], blush: 0.8, mouth: 0 });
  ctx.restore();
});

// ==================================================================== SCENA 9 · L'ombra tra le nuvole (144–162)
shot(144, 147.6, 'ink', (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 3.6, 1.0, 0.1), 960, 520, 0, 0, gt);
  sky(ctx, gt, 'night', { seed: 19 }); farFlash(ctx, gt, 500, 260, 2.6, 3, 'rgba(200,140,255,0.9)'); farFlash(ctx, gt, 1500, 200, 3.4, 6, 'rgba(200,140,255,0.9)');
  queenTower(ctx, 960, 960, 0.8, gt); cloudSea(ctx, 880, gt, 'night');
  ctx.restore();
});
/** Sigillo-specchio viola che mostra il volto di Leo */
function mirror(ctx, cx, cy, r, k, gt, sh = 0) {
  sigil(ctx, cx, cy, r, k, 'regina', gt, { on: k >= 1 ? 1 : 0, spin: 0.2 });
  const img = smooth(seg(k, 0.85, 1)) * (1 - sh); if (img <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.74, 0, TAU); ctx.clip(); ctx.globalAlpha = img;
  ctx.fillStyle = '#1a0a2e'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const sc = r * 0.74 / 200; drawLeo(ctx, cx, cy + 585 * sc + 30 * sc, sc, { t: q2(gt), expr: 'determined', blink: 0, mouth: 0 });
  ctx.globalCompositeOperation = 'color'; ctx.fillStyle = 'rgba(150,80,230,0.75)'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}
shot(147.6, 152.6, 'cut', (ctx, gt, lt) => {        // "Il Sigillo Vuoto è sveglio. Presto sarà mio."
  const k = seg(gt, 147.8, 148.8);
  ctx.save(); cam(ctx, push(lt, 5.0, 1.0, 0.06), 960, 540, 0, 0, gt);
  queenBalcony(ctx, gt);
  malvia(ctx, 620, 1240, 0.95, q2(gt), { mouth: talk('malvia', gt), blink: blinkAt(gt, 29), look: [0.8, -0.2], smile: 0.4, arm: 0.55, cast: 'rgba(170,80,255,0.7)', wings: 0.7 });
  mirror(ctx, 1260, 430, 230, k, gt);
  ctx.restore();
});
shot(152.6, 156.6, 'cut', (ctx, gt, lt) => {        // il servitore: "Maestà, attacchiamo la Gilda?"
  ctx.save(); cam(ctx, push(lt, 4.0, 1.0, 0.05), 960, 560, 0, 0, gt);
  queenBalcony(ctx, gt); grade(ctx, 'rgba(60,30,90,1)', 0.35);
  hooded(ctx, 960, 760, 0.42, q2(gt), { k: 1, eyes: 0.7 + 0.3 * talk('servitore', gt) });
  ctx.restore();
});
shot(156.6, 160.6, 'cut', (ctx, gt, lt) => {        // "Aspettiamo. Lasciamo che diventi forte." · lo specchio si spezza in inchiostro
  const sh = seg(gt, 160.0, 160.5);
  ctx.save(); cam(ctx, push(lt, 4.0, 1.0, 0.1), 900, 500, 0.03, 0, gt);
  queenBalcony(ctx, gt);
  malvia(ctx, 760, 540 + 930 * 1.7, 1.7, q2(gt), { mouth: talk('malvia', gt), blink: blinkAt(gt, 29), look: [0.7, -0.1], smile: 0.9, eyesGlow: 0.3 });
  ctx.save(); ctx.globalAlpha = 1 - sh; mirror(ctx, 1450, 420, 200, 1, gt, sh); ctx.restore();
  inkSplash(ctx, 1450, 420, 300, sh * 0.99, 5, '#2a0a45');
  ctx.restore();
});
shot(160.6, 162, 'cut', (ctx, gt, lt) => {          // l'occhio viola che brilla, poi buio
  ctx.fillStyle = '#05020a'; ctx.fillRect(0, 0, W, H);
  ctx.save(); cam(ctx, push(lt, 1.4, 1.0, 0.12), 960, 540, 0, 0, gt);
  malvia(ctx, 960 + 36 * 6, 540 + 926 * 6, 6, q2(gt), { blink: 0, look: [0, 0], eyesGlow: 1, smile: 0.8 });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = seg(gt, 161.4, 161.95); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
});

// ==================================================================== SCENA 10 · Titolo (162–180)
function roof(ctx, gt, px = 0) {
  sky(ctx, gt, 'storm', { seed: 23, px });
  for (const [x, y, p, s] of [[300, 260, 2.2, 1], [1500, 200, 2.9, 2], [900, 160, 3.7, 3], [1800, 320, 4.4, 4]]) {
    const ph = (gt + s * 0.6) % p; if (ph < 0.25) add(ctx, () => { zap(ctx, x, -50, x + 80, y + 300, gt, s * 9, 0.7, ph < 0.08 ? 1 : (0.25 - ph) / 0.17, 'yel'); glow(ctx, x, y, 500, 'rgba(255,240,190,0.6)', 0.4); });
  }
  towerCity(ctx, gt, 'storm', { y: 900, lit: 0.9, px }); cloudSea(ctx, 930, gt, 'storm', { px });
  guildRoof(ctx, gt, { y: 820 });
}
shot(162, 165.6, 'flash', (ctx, gt, lt) => {        // i quattro sul tetto della Gilda, dal basso
  ctx.save(); cam(ctx, push(lt, 3.6, 1.0, 0.06), 960, 560, 0, 0, gt); roof(ctx, gt, lt * 20);
  dorian(ctx, 560, 900, 0.78, gt, { look: [0.2, -0.4], wind: 1, mouth: 0, calamo: false });
  leo(ctx, 960, 920, 0.86, gt, { expr: 'determined', look: [0, -0.5], mouth: 0, hands: [[-150, -172], [190, -300]], penAng: -1.3 });
  selene(ctx, 1340, 900, 0.8, gt, { expr: 'happy', look: [-0.2, -0.5], mouth: 0, calamo: true, hands: [[-150, -172], [170, -200]], penAng: -1.5, sway: 2 });
  nib(ctx, 1080, 160 + Math.sin(gt * 3) * 14, 0.55, q2(gt), { flap: 1 });
  ctx.restore();
});
// titolo scritto a mano dal Calamo: la scritta si rivela seguendo la punta luminosa
const TITLE_T0 = 166.0, TITLE_T1 = 170.0;
function drawnTitle(ctx, gt, x, y, k, glowK = 1) {
  ctx.save(); ctx.font = '230px Luckiest'; const w1 = ctx.measureText('SIGILLI').width; ctx.font = '170px Luckiest'; const w2 = ctx.measureText('DI TEMPESTA').width; ctx.restore();
  const rows = [['SIGILLI', 230, y, w1, 0, 0.45], ['DI TEMPESTA', 170, y + 190, w2, 0.5, 1.0]];
  let tip = null;
  for (const [s, size, yy, w, a0, a1] of rows) {
    const kk = clamp((k - a0) / (a1 - a0)); if (kk <= 0) continue;
    const x0 = x - w / 2 - 20, xr = x0 + (w + 40) * kk;
    add(ctx, () => glow(ctx, x0 + (xr - x0) * 0.5, yy - size * 0.35, Math.max(60, (xr - x0) * 0.7), 'rgba(255,226,61,0.45)', glowK * 0.8 * kk));
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 40, yy - size * 1.1, xr - x0 + 40, size * 1.5); ctx.clip();
    txt(ctx, s, x, yy, { size, fill: s === 'SIGILLI' ? '#ffffff' : '#ffe23d', stroke: '#1a0a2e', lw: 16 });
    ctx.lineWidth = 3; ctx.strokeStyle = '#5ad2ff'; ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.globalAlpha = 0.6; ctx.strokeText(s, x, yy);
    ctx.restore();
    if (kk < 1) tip = [xr, yy - size * 0.35 + Math.sin(gt * 20) * size * 0.3];
  }
  return tip;
}
shot(165.6, 170.2, 'cut', (ctx, gt, lt) => {        // di spalle: il Calamo di Leo scrive il titolo nel cielo di fulmini
  const k = seg(gt, TITLE_T0, TITLE_T1);
  ctx.save(); cam(ctx, push(lt, 4.6, 1.0, 0.05), 960, 540, 0, 0, gt); roof(ctx, gt, 100);
  const tip = drawnTitle(ctx, gt, 960, 300, k);
  if (tip) { inkMotes(ctx, tip[0], tip[1], gt, '#ffe23d', 22, 160, 17); add(ctx, () => { glow(ctx, tip[0], tip[1], 120, 'rgba(255,240,180,1)', 1); sparkle(ctx, tip[0], tip[1], 40, '#fff', 1); }); }
  const hand = tip ? [clamp((tip[0] - 960) / 0.95 * 0.25 + 200, 120, 330), -600] : [200, -560];
  dorian(ctx, 600, 1420, 0.8, gt, { back: true, mouth: 0, wind: 1 });
  selene(ctx, 1340, 1420, 0.78, gt, { back: true, mouth: 0, sway: 2 });
  leo(ctx, 960, 1440, 0.84, gt, { back: true, calamo: false, hands: [[-150, -172], hand] });
  nib(ctx, 1160, 820 + Math.sin(gt * 3) * 10, 0.45, q2(gt), { flap: 1, look: [0, -1] });
  ctx.restore();
});
shot(170.2, 180, 'cut', (ctx, gt, lt) => {          // il titolo completo · "Un tratto vuoto. Una tempesta in arrivo. E un sogno da disegnare."
  ctx.save(); cam(ctx, push(lt, 9.8, 1.0, 0.08), 960, 500, 0, 0, gt); roof(ctx, gt, 100 + lt * 10);
  drawnTitle(ctx, gt, 960, 300, 1, 0.8 + 0.2 * Math.sin(gt * 3));
  const ep = smooth(seg(gt, 176.2, 176.8));
  if (ep > 0) txt(ctx, 'EPISODIO 1 · IL TRATTO VUOTO', 960, 610, { size: 46, font: 'Fredoka', weight: 700, a: ep, lw: 9, fill: '#ffffff' });
  dorian(ctx, 600, 1420, 0.8, gt, { back: true, mouth: 0, wind: 1 });
  selene(ctx, 1340, 1420, 0.78, gt, { back: true, mouth: 0, sway: 2 });
  leo(ctx, 960, 1440, 0.84, gt, { back: true, calamo: false, hands: [[-150, -172], [200, -560]] });
  nib(ctx, 1160, 820 + Math.sin(gt * 3) * 10, 0.45, q2(gt), { flap: 1, look: [0, -1] });
  ctx.restore();
});

// tempi dei Sigilli che si disegnano (per il suono della penna) e degli impatti (per il mix audio)
export const SIGILS = [4.5, 4.9, 5.3, 7.55, 20.9, 70.4, 72.5, 76.8, 90.6, 94.3, 147.8, 166.0];
export { IMPACTS };
// per la copertina (js/thumb_sigilli.js)
export { leo, selene, dorian, blackSigil, glowA, speed, drawnTitle, add, battleBg, inkGauge, grade, sfx, hLines };
