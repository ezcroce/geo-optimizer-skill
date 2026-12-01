// SIGILLI DI TEMPESTA in 1:30 con problema finale e scelta A/B (16:9, 1920x1080, 24 fps).
// 0–68,45 s: montaggio dell'episodio lungo (js/sigilli.js) — ogni pezzo è un intervallo di tempo dell'originale, così labiale,
//            sottotitoli e animazioni restano identici; l'audio è rimontato con gli stessi tagli (tools/build_p2.py · base='sigilli').
// 68,45–90 s: inquadrature nuove: il Sigillo nero resta aperto, Orfeo dà l'allarme, un solo tratto d'inchiostro, 1 s di silenzio, scelta A/B.
import { TAU, clamp, lerp, smooth, easeOut, easeBack, rng, flat, tone, circle, rrect, blob, line, curve, glow, sparkle } from './draw.js';
import { createWide, W, H, FPS, q2 } from './wide.js';
import * as EP from './sigilli.js';
import { sky, sigil, zap, orfeo, malvia, arenaWide, arenaGround, inkMotes } from './sigilli_bg.js';
const { leo, selene, blackSigil, glowA, speed, add, battleBg, inkGauge, grade, sfx, hLines } = EP;
export { W, H, FPS };
export const DUR = 90;
export const meta = { DUR, FPS };

// pezzi tenuti dell'episodio lungo [inizio, fine] in secondi dell'originale (stessa lista in tools/audio_p2.py)
export const REMAP = [[1.8, 5.9], [13.0, 16.4], [20.7, 28.3], [38.3, 42.8], [44.0, 45.4], [46.0, 47.4], [49.2, 50.9], [55.0, 56.6], [58.2, 59.8], [60.8, 62.2], [63.2, 67.8],
  [68.2, 71.4], [72.2, 75.6], [76.6, 78.0], [80.3, 83.4], [84.2, 88.4], [91.0, 99.9], [100.4, 101.6], [108.0, 109.6], [110.4, 111.6], [113.0, 119.95]];
const N0 = []; { let n = 0; for (const [a, b] of REMAP) { N0.push(n); n += b - a; } }
const SPLIT = N0[N0.length - 1] + REMAP[REMAP.length - 1][1] - REMAP[REMAP.length - 1][0];   // 68,45
export const toOrig = (t) => { for (let i = REMAP.length - 1; i >= 0; i--) if (t >= N0[i]) return REMAP[i][0] + (t - N0[i]); return REMAP[0][0]; };

const T_A = 76.9, T_B = 81.08, T_COSA = 85.6, T_SCRIVI = 86.56, S0 = 75.7, S1 = 76.7;
let PORTRAIT = false;
/** versione verticale: il modulo 9:16 ridisegna sottotitoli, titoli dei pannelli, medaglione e scritta finale */
export function setPortrait(v) { PORTRAIT = !!v; EP.setPortrait(v); }
export function setBase(m) { E.base = m; EP.setBase(m); }
const E = createWide({
  DUR, timeline: 'data/timeline_sigillib.json', maxChars: 46, noSubs: () => PORTRAIT,
  post: (ctx, t) => {
    if (PORTRAIT) return;
    ctx.save(); const g = ctx.createRadialGradient(960, 540, 620, 960, 540, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.38)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  },
});
const { shot, cam, push, seg, pulse, talk, txt, screen, blinkAt, shakeAt } = E;
export { header, DIV, T_A, T_B, T_COSA, T_SCRIVI, S0, S1, SPLIT };
export async function init(ctx) { await EP.init(ctx); await E.init(ctx); }
export const SHOTS = E.SHOTS;
export function draw(ctx, t) { if (t < SPLIT) EP.draw(ctx, toOrig(t)); else E.draw(ctx, t); }

/** detriti dell'arena risucchiati a spirale verso il centro del Sigillo nero */
function suck(ctx, gt, cx, cy, n = 34, spread = 1100, y0 = 1150, seed = 5) {
  for (let i = 0; i < n; i++) {
    const R = rng(i * 13 + seed), ph = (gt * (0.35 + R() * 0.3) + R()) % 1, e = ph * ph;
    const sx = cx + (R() - 0.5) * spread * 2, a = R() * TAU + e * 5;
    const x = lerp(sx, cx, e) + Math.cos(a) * 140 * (1 - e), y = lerp(y0 + R() * 120, cy, e) + Math.sin(a) * 50 * (1 - e), r = (10 + R() * 26) * (1 - e * 0.85);
    ctx.save(); ctx.globalAlpha = Math.min(1, (1 - ph) * 3); ctx.translate(x, y); ctx.rotate(gt * 4 + i);
    flat(ctx, blob([[-r, -r * 0.4], [r * 0.2, -r], [r, -r * 0.1], [r * 0.4, r * 0.8], [-r * 0.7, r * 0.6]], 0.3), i % 3 ? '#6a5a7a' : '#4a3a5a', 4, '#1a1028');
    ctx.restore();
  }
}

// ------------------------------------------------------------------ il Sigillo nero resta aperto (68,45–70,6)
shot(SPLIT, 70.6, 'cut', (ctx, gt, lt) => {
  const gone = seg(gt, SPLIT, 69.5);
  ctx.save(); cam(ctx, push(lt, 2.2, 1.0, 0.1), 960, 540, -0.05, 0.35 + shakeAt(gt, 68.6, 0.8, 0.8), gt);
  sky(ctx, gt, 'violet', { seed: 9 });
  blackSigil(ctx, 960, 210, 780, 1, gt * 5, 1, { tilt: 0.5 });
  glowA(ctx, 960, 210, 600, 'rgba(170,80,255,0.8)', 0.5 + 0.2 * Math.sin(gt * 9));
  if (gone < 1) malvia(ctx, 960, 980, 0.8, q2(gt), { dissolve: lerp(0.45, 1, gone), smile: 0.9, wings: 0.6 * (1 - gone) });
  arenaWide(ctx, 960, 1260, 0.95, gt, 'violet', { sigils: false });
  suck(ctx, gt, 960, 230, 40, 1000, 1100, 7);
  ctx.restore();
  hLines(ctx, gt, 0.35, 'rgba(220,200,255,0.55)');
  sfx(ctx, 'VRRRMMM!', 1480, 640, seg(gt, 68.7, 69.9), 110, '#d6a8ff', 0.08);
});
// ------------------------------------------------------------------ Orfeo: "Il Sigillo nero sta inghiottendo l'arena! Leo, ..." (70,6–73,3)
shot(70.6, 73.3, 'cut', (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 2.7, 1.0, 0.07), 960, 560, 0.05, 0.25, gt);
  sky(ctx, gt, 'violet', { seed: 11 }); blackSigil(ctx, 1450, 40, 640, 1, gt * 5, 1, { tilt: 0.45 });
  arenaGround(ctx, gt, 'violet', { hy: 640, px: 800, ruin: 0.7 }); grade(ctx, 'rgba(110,60,170,1)', 0.4);
  suck(ctx, gt, 1450, 60, 26, 900, 1150, 3);
  const fl = 0.75 + 0.25 * Math.sin(gt * 37);
  orfeo(ctx, 700, 1150, 0.95, { t: q2(gt), mouth: talk('orfeo', gt), blink: blinkAt(gt, 41), look: [0.6, -0.4], stern: true, hands: [[-200, -360], [-240, -640]], calamo: 'rgba(90,200,255,0.9)' });
  sigil(ctx, 330, 520, 280, 1, 'acqua', gt, { on: 1, tilt: 0.2, a: fl });
  leo(ctx, 1560, 1130, 0.7, gt, { expr: 'worry', look: [-0.2, -0.7], mouth: 0, calamo: false, soot: 1, sweat: 1 });
  ctx.restore();
  hLines(ctx, gt, 0.25, 'rgba(220,200,255,0.5)');
});
// ------------------------------------------------------------------ Leo: un solo tratto d'inchiostro (73,3–75,7)
shot(73.3, S0, 'cut', (ctx, gt, lt) => {
  ctx.save(); cam(ctx, push(lt, 2.4, 1.0, 0.1), 960, 540, 0.04, 0.15, gt);
  battleBg(ctx, gt, 1500, 840);
  glowA(ctx, 960, -100, 900, 'rgba(170,80,255,0.8)', 0.6);
  leo(ctx, 960, 1360, 1.3, gt, { expr: 'worry', look: [0, -0.7], mouth: 0, calamo: false, soot: 1, sweat: 1, hands: [[-150, -172], [150, -172]] });
  ctx.restore();
  const blink = Math.sin(gt * 14) > 0 ? 1 : 0.55;
  inkGauge(ctx, 960, 150, 0.07, smooth(seg(gt, 73.4, 73.7)) * blink, gt);
  const k = seg(gt, 74.55, 74.9); if (k > 0) txt(ctx, '1 SOLO TRATTO', 960, 270, { size: 64, fill: '#ff6a7a', sc: easeBack(k), lw: 12 });
});
// ------------------------------------------------------------------ 1 secondo di silenzio: tutto si ferma (75,7–76,7)
shot(S0, S1, 'cut', (ctx, gt, lt) => {
  ctx.save(); cam(ctx, 1.0 + lt * 0.04, 960, 540, 0, 0, gt);
  ctx.fillStyle = '#140c24'; ctx.fillRect(0, 0, W, H);
  leo(ctx, 960, 560 + 564 * 4.4, 4.4, S0, { expr: 'determined', blink: 0, mouth: 0, look: [0, -0.1], calamo: false, soot: 1 });
  ctx.restore();
  grade(ctx, '#808080', 0.75, 'saturation');
});

// ------------------------------------------------------------------ la scelta A / B (76,7–90)
const DIV = (y) => 960 + (540 - y) * 0.07 + Math.sin(y * 0.03) * 10;    // linea di separazione obliqua e un po' frastagliata
function panelPath(side) {
  const p = new Path2D(); p.moveTo(side < 0 ? -10 : 1930, -10);
  for (let y = -10; y <= 1090; y += 30) p.lineTo(DIV(y) + ((y / 30) % 2 ? 14 : -14), y);
  p.lineTo(side < 0 ? -10 : 1930, 1090); p.closePath(); return p;
}
function header(ctx, letter, x, title, sub, col, k, dark) {
  if (k <= 0) return;
  screen(ctx, () => {
    ctx.globalAlpha = k; const sc = easeBack(clamp(k * 1.2));
    ctx.save(); ctx.translate(x + 70, 110); ctx.scale(sc, sc);
    add(ctx, () => glow(ctx, 0, 0, 160, col.replace(')', ',0.7)').replace('rgb', 'rgba'), 0.8));
    flat(ctx, circle(0, 0, 66), dark, 8, '#fff'); txt(ctx, letter, 0, 30, { size: 92, fill: '#fff', lw: 10, shadow: false });
    ctx.restore();
    txt(ctx, title, x + 160, 132, { size: 62, align: 'left', fill: '#fff', lw: 12 });
    txt(ctx, sub, x + 160, 188, { size: 34, align: 'left', font: 'Fredoka', weight: 700, fill: '#ffe9b0', lw: 8 });
  });
}
shot(S1, DUR, 'flash', (ctx, gt, lt) => {
  const fa = gt < T_B ? 1 : (gt < T_COSA ? 0.35 : 1), fb = gt < T_B ? 0.35 : 1;   // pannello attivo mentre Leo lo spiega
  const pa = gt >= T_COSA ? 0.5 + 0.5 * Math.sin((gt - T_COSA) * 5) : 0, pb = gt >= T_COSA ? 0.5 + 0.5 * Math.sin((gt - T_COSA) * 5 + Math.PI) : 0;
  const open = easeOut(seg(gt, S1, S1 + 0.45));
  // ---------------- A · COPIO LA REGINA (sinistra, viola)
  ctx.save(); ctx.translate(-260 * (1 - open), 0); ctx.clip(panelPath(-1));
  ctx.save(); cam(ctx, 1.0 + 0.03 * Math.sin(gt * 0.5), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'violet', { seed: 4 }); arenaGround(ctx, gt, 'violet', { hy: 820, px: 300, ruin: 0.6 });
  blackSigil(ctx, 470, 150, 440, 1, gt * 2, 1, { tilt: 0.45 });
  add(ctx, () => { zap(ctx, 470, 200, 660, 520, gt, 61, 1.3, 0.9, 'vio'); zap(ctx, 470, 200, 640, 560, gt, 62, 0.8, 0.7, 'vio'); });
  sigil(ctx, 650, 560, 150, 1, 'regina', gt, { on: 1, lw: 1.4 });
  glowA(ctx, 360, 520, 420, 'rgba(150,60,255,0.8)', 0.7 + 0.2 * Math.sin(gt * 6));
  leo(ctx, 360, 1150, 0.82, gt, { expr: 'determined', voidEyes: 1, finger: true, hands: [[-150, -172], [300, -600]], look: [0.7, -0.5], turn: 0.3, mouth: 0,
    extra2: (c) => { c.save(); c.globalAlpha = 0.85; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) curve(c, q * (70 + i * 22), -500 + i * 10, q * (95 + i * 26), -455 + i * 12, q * (80 + i * 30), -410 + i * 16, 5, '#3a0a5a'); c.restore(); } });
  add(ctx, () => glow(ctx, 360 + 0.3 * 176 * 0.82 * 0.22, 1150 - 564 * 0.82, 160, 'rgba(170,70,255,0.9)', 0.6));
  inkMotes(ctx, 650, 560, gt, '#c08aff', 16, 180, 21);
  ctx.restore();
  if (fa < 1) { ctx.fillStyle = `rgba(8,4,18,${1 - fa})`; ctx.fillRect(-300, 0, 2400, H); }
  if (pa > 0) { add(ctx, () => { ctx.fillStyle = `rgba(150,70,255,${0.18 * pa})`; ctx.fillRect(-300, 0, 2400, H); }); }
  ctx.restore();
  // ---------------- B · INSIEME A SELENE (destra, giallo)
  ctx.save(); ctx.translate(260 * (1 - open), 0); ctx.clip(panelPath(1));
  ctx.save(); cam(ctx, 1.0 + 0.03 * Math.sin(gt * 0.5 + 1), 960, 540, 0, 0, gt);
  sky(ctx, gt, 'storm', { seed: 23 }); arenaGround(ctx, gt, 'storm', { hy: 820, px: 1200, ruin: 0.6 });
  const kb = seg(gt, T_B + 0.05, T_B + 1.05), onb = smooth(seg(gt, T_B + 1.05, T_B + 1.35));
  const kb2 = gt < T_B ? 1 : kb, onb2 = gt < T_B ? 1 : onb;     // prima che Leo lo spieghi il Sigillo è già acceso (in ombra)
  sigil(ctx, 1470, 400, 200, kb2, 'fulmine', gt, { on: onb2, lw: 1.3 });
  if (onb2 > 0) add(ctx, () => { zap(ctx, 1470, 400, 1080, -40, gt, 71, 1.6, onb2, 'yel'); glow(ctx, 1470, 400, 520, 'rgba(255,226,61,0.7)', onb2 * 0.7); });
  leo(ctx, 1250, 1150, 0.78, gt, { expr: 'determined', finger: true, hands: [[-150, -172], [300, -600]], look: [0.6, -0.6], turn: 0.3, mouth: 0, penGlow: 'rgba(255,240,170,0.9)' });
  selene(ctx, 1700, 1150, 0.76, gt, { expr: 'determined', calamo: true, flip: true, hands: [[-150, -172], [260, -560]], penAng: -1.4, look: [-0.6, -0.6], turn: -0.3, mouth: 0, blush: 0.4, penGlow: 'rgba(255,226,61,0.9)' });
  ctx.restore();
  if (fb < 1) { ctx.fillStyle = `rgba(8,4,18,${1 - fb})`; ctx.fillRect(-300, 0, 2400, H); }
  if (pb > 0) { add(ctx, () => { ctx.fillStyle = `rgba(255,226,61,${0.14 * pb})`; ctx.fillRect(-300, 0, 2400, H); }); }
  ctx.restore();
  if (PORTRAIT) return;
  // ---------------- linea di separazione
  screen(ctx, () => { const p = new Path2D(); for (let y = -10; y <= 1090; y += 30) { const x = DIV(y) + ((y / 30) % 2 ? 14 : -14); y < 0 ? p.moveTo(x, y) : p.lineTo(x, y); }
    ctx.globalAlpha = open; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#140a24'; ctx.stroke(p); add(ctx, () => { ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(220,240,255,0.95)'; ctx.stroke(p); }); });
  // ---------------- titoli dei pannelli
  header(ctx, 'A', 40, 'COPIO LA REGINA', 'Chiude il portale… ma il buio può restargli dentro', 'rgb(150,70,255)', seg(gt, T_A, T_A + 0.35) * (gt < T_B ? 1 : gt < T_COSA ? 0.55 : 1), '#5a1a9a');
  header(ctx, 'B', 1010, 'INSIEME A SELENE', 'Un fulmine più debole… ma non è solo', 'rgb(255,200,40)', seg(gt, T_B, T_B + 0.35) + (gt < T_B ? 0.0 : 0), '#b07a00');
  // ---------------- Leo nel medaglione al centro (parla in camera)
  screen(ctx, () => {
    const mx = 960, my = 640, r = 138, sc = easeBack(clamp(seg(gt, S1 + 0.1, S1 + 0.5) * 1.1));
    if (sc <= 0) return;
    ctx.translate(mx, my); ctx.scale(sc, sc); ctx.translate(-mx, -my);
    add(ctx, () => glow(ctx, mx, my, 260, 'rgba(120,220,255,0.6)', 0.7));
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.fillStyle = '#21163f'; ctx.fill(); ctx.clip();
    leo(ctx, mx, my + 20 + 564 * 0.62, 0.62, gt, { expr: 'determined', mouth: talk('leo', gt), blink: blinkAt(gt, 7), look: [0, 0], calamo: false, soot: 1 });
    ctx.restore();
    ctx.lineWidth = 14; ctx.strokeStyle = '#140a24'; ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = '#8fe4ff'; ctx.stroke();
  });
  // ---------------- "SCRIVI A O B NEI COMMENTI"
  const kc = seg(gt, T_SCRIVI, T_SCRIVI + 0.35);
  if (kc > 0) screen(ctx, () => {
    const wob = 1 + 0.03 * Math.sin(gt * 6);
    ctx.save(); ctx.translate(960, 870); ctx.rotate(-0.02); ctx.scale(easeBack(kc) * wob, easeBack(kc) * wob);
    flat(ctx, rrect(-520, -66, 1040, 104, 52), '#140a24', 8, '#ffe23d');
    ctx.font = '62px Luckiest'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const parts = [['SCRIVI ', '#fff'], ['A', '#d6a8ff'], [' O ', '#fff'], ['B', '#ffe23d'], [' NEI COMMENTI!', '#fff']];
    const wsum = parts.reduce((a, [s]) => a + ctx.measureText(s).width, 0); let x = -wsum / 2; ctx.textAlign = 'left';
    for (const [s, c] of parts) { ctx.fillStyle = c; ctx.fillText(s, x, 8); x += ctx.measureText(s).width; }
    ctx.restore();
  });
  // fascia scura in basso per i sottotitoli
  screen(ctx, () => { const g = ctx.createLinearGradient(0, 930, 0, 1080); g.addColorStop(0, 'rgba(8,4,18,0)'); g.addColorStop(1, 'rgba(8,4,18,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 930, W, 150); });
});
