// IL QUADERNO CHE SCRIVE IL DOMANI — Episodio 1. Video verticale 1080x1920, 30 fps, 59 s.
// Ogni frame è funzione pura del tempo t: inquadrature (shot) con camera viva, transizioni, sottotitoli parola per parola.
import { toneU, OUT, TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, noise1, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow } from './draw.js';
import { drawZoe, drawTommaso, drawBriciola } from './characters.js';
import { bedroom, park, attic, chest, deskTop, vignette, drawWallClock, bench } from './backgrounds.js';
import { notebookOpen, notebookClosed, alarmClock, sparkles, pen, INK, GOLD } from './props.js';

export const W = 1080, H = 1920, DUR = 59.0;
export const meta = { DUR };
let TL = null, GROUPS = [], bufA, bufB, cA, cB;

export async function init() {
  TL = await (await fetch('data/timeline.json', { cache: 'no-store' })).json();
  // gruppi di sottotitoli: max 3 parole / ~18 caratteri, si spezza alla punteggiatura
  let g = null;
  TL.words.forEach((w, i) => {
    if (!g) { g = { words: [] }; GROUPS.push(g); }
    g.words.push(w);
    const chars = g.words.reduce((a, x) => a + x.w.length + 1, 0);
    const next = TL.words[i + 1];
    if (w.end || g.words.length >= 3 || chars > 16 || !next || next.t0 - w.t1 > 0.25) g = null;
  });
  GROUPS.forEach(g => { g.t0 = g.words[0].t0; });
  GROUPS.forEach((g, i) => { const last = g.words[g.words.length - 1]; const nx = GROUPS[i + 1]; g.t1 = Math.min(nx ? nx.t0 : 1e9, last.t1 + 0.45); });
  bufA = document.createElement('canvas'); bufA.width = W; bufA.height = H; cA = bufA.getContext('2d');
  bufB = document.createElement('canvas'); bufB.width = W; bufB.height = H; cB = bufB.getContext('2d');
}

// ------------------------------------------------------------------------------------------------ helper
const mouthAt = (t) => { if (!TL) return 0; const i = Math.floor(t * 30); return TL.mouth[Math.max(0, Math.min(TL.mouth.length - 1, i))] || 0; };
const BL = {};
function blinkAt(t, seed = 1) {
  if (!BL[seed]) { const R = rng(seed * 97 + 3); const arr = []; let x = 0.6 + R() * 1.5; while (x < DUR + 5) { arr.push(x); x += 2 + R() * 2; } BL[seed] = arr; }
  for (const b of BL[seed]) { const d = t - b; if (d >= 0 && d < 0.16) return Math.sin(d / 0.16 * Math.PI); if (b > t) break; }
  return 0;
}
const seg = (t, a, b) => clamp((t - a) / (b - a));
function cam(ctx, z, cx, cy, rot = 0, shake = 0, t = 0) {
  const sx = noise1(t * 13 + 1.7) * shake * 22, sy = noise1(t * 11 + 9.1) * shake * 22, sr = noise1(t * 9 + 4) * shake * 0.012;
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(rot + sr); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
function txt(ctx, s, x, y, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || ''} ${o.size || 60}px ${o.font || 'Luckiest'}`.trim(); ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
  if (o.sc && o.sc !== 1) { ctx.translate(x, y); ctx.scale(o.sc, o.sc); x = 0; y = 0; }
  ctx.globalAlpha *= o.a ?? 1;
  ctx.lineJoin = 'round';
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(20,6,30,0.55)'; ctx.lineWidth = o.lw || 14; ctx.strokeStyle = 'rgba(20,6,30,0.55)'; ctx.strokeText(s, x + 5, y + 8); }
  if (o.lw !== 0) { ctx.lineWidth = o.lw || 14; ctx.strokeStyle = o.stroke || '#1e0f2e'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = o.fill || '#fff'; ctx.fillText(s, x, y);
  ctx.restore();
}
/** righe scritte in sequenza con un unico avanzamento p (0..1) */
function seqLines(defs, p) {
  const tot = defs.reduce((a, d) => a + d.text.length, 0); let acc = 0;
  return defs.map(d => { const a = acc / tot, b = (acc + d.text.length) / tot; acc += d.text.length; return { ...d, p: clamp((p - a) / (b - a)) }; });
}
const ROWS = [-154, -62, 30, 122, 214];
const LEFT_PAGE = (k = 1) => [
  { text: 'Ieri:', p: 1, x: -380, y: ROWS[0], size: 60, col: '#7a5a9a', static: true },
  { text: 'Piove alle', p: 1, x: -380, y: ROWS[1], size: 66, static: true },
  { text: '15:00', p: 1, x: -380, y: ROWS[2], size: 66, underline: k, static: true, col: '#3a5bd0' },
];
function checkMark(ctx, x, y, k, s = 1) { if (k <= 0) return; const a = [x, y], b = [x + 22 * s, y + 24 * s], c = [x + 64 * s, y - 34 * s]; const pts = k < 0.4 ? [a, [lerp(a[0], b[0], k / 0.4), lerp(a[1], b[1], k / 0.4)]] : [a, b, [lerp(b[0], c[0], (k - 0.4) / 0.6), lerp(b[1], c[1], (k - 0.4) / 0.6)]]; line(ctx, pts, 9, '#2fae66'); }
function cloudDoodle(ctx, x, y, k, t) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, 22, Math.PI, 0); ctx.arc(x + 34, y - 6, 26, Math.PI * 1.1, 0.1); ctx.arc(x + 68, y + 4, 18, Math.PI * 1.3, Math.PI * 0.5); ctx.lineTo(x - 10, y + 22); ctx.arc(x - 6, y + 6, 16, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  for (let i = 0; i < 4; i++) { const yy = y + 40 + ((t * 60 + i * 13) % 30); line(ctx, [[x + i * 18, yy], [x + i * 18 - 6, yy + 14]], 5, INK); }
  ctx.restore();
}
/** quaderno in primo piano sul piano della scrivania */
function notebookShot(ctx, t, o) {
  deskTop(ctx, t, { lamp: o.lamp || 0 });
  const tip = notebookOpen(ctx, 540, 900, 1.15, { t, glow: o.glow ?? 0.7, lines: o.lines, flip: o.flip, pen: o.pen, penTap: o.penTap, penX: o.penX, penY: o.penY, penLift: o.penLift });
  if (o.after) o.after(ctx, tip);
  if (tip && (o.spark ?? 1) > 0) sparkles(ctx, tip[0], tip[1], 120, 10, t * 1.3, 2, o.spark ?? 1);
  sparkles(ctx, 540, 900, 560, o.nSpark || 12, t * 0.5, 8, 0.8);
  return tip;
}
// stato del quaderno nel frame di loop (t = 0) e nel finale: pagina destra vuota, penna all'inizio riga
const PEN0 = [36, ROWS[0] - 12];
function hookLines(p) { return [...LEFT_PAGE(), ...seqLines([{ text: 'Domani,', x: 36, y: ROWS[0], size: 70, glow: 1 }, { text: 'alle 16:00...', x: 36, y: ROWS[1], size: 70, glow: 1 }], p)]; }

// ------------------------------------------------------------------------------------------------ INQUADRATURE
// Ogni shot: [t0, t1, transizione d'ingresso, draw(ctx, gt, lt)]
const SHOTS = [];
const shot = (t0, t1, tr, draw) => SHOTS.push({ t0, t1, tr, draw });

// 1 · GANCIO: il quaderno scrive da solo (0 – 3.95)
function hook(ctx, gt, lt) {
  const p = smooth(seg(lt, 0.35, 3.7));
  const z = 1 + 0.12 * easeInOut(seg(lt, 0, 4.2));
  cam(ctx, z, 540, 900 - 40 * easeInOut(seg(lt, 0, 4.2)), -0.015 * easeInOut(seg(lt, 0, 4.2)), 0, gt);
  notebookShot(ctx, gt, { lines: hookLines(p), glow: 0.7 + 0.2 * p, penX: p <= 0 ? PEN0[0] : undefined, penY: p <= 0 ? PEN0[1] : undefined, spark: 0.5 + p * 0.5 });
}
shot(0, 3.95, 'cut', hook);

// 2 · SOFFITTA: Zoe trova il quaderno (3.95 – 6.05)
shot(3.95, 6.05, 'zoom', (ctx, gt, lt) => {
  const k = easeInOut(seg(lt, 0, 2.1));
  cam(ctx, lerp(1.55, 1.08, k), lerp(760, 600, k), lerp(480, 1240, k), 0, 0, gt);
  attic(ctx, gt, { noChest: true });
  const t = gt;
  drawZoe(ctx, 760, 1730, 0.95, {
    t, expr: 'happy', mouth: 0.35 + 0.1 * Math.sin(t * 3), blink: blinkAt(t, 1), look: [-0.2, 0.55], turn: -0.25, headTilt: -0.06 + Math.sin(t * 1.4) * 0.03, armsFront: true,
    hands: [[-95, -330 + Math.sin(t * 2) * 6], [70, -330 + Math.sin(t * 2) * 6]],
    extra: (c) => { notebookClosed(c, -12, -360 + Math.sin(t * 2) * 6, 0.42, -0.1, t, 0.9); },
  });
  chest(ctx, 330, 1700, t);
  sparkles(ctx, 750, 1360, 260, 16, t, 3);
  sparkles(ctx, 330, 1450, 300, 10, t * 0.8, 5);
});

// 3 · OROLOGIO: a mezzanotte... (6.05 – 8.25)
shot(6.05, 8.25, 'slide', (ctx, gt, lt) => {
  const midnight = 7.25;
  const k = easeInOut(seg(lt, 0, 2.2));
  const chime = Math.max(0, 1 - (gt - midnight) / 0.6) * (gt >= midnight ? 1 : 0);
  cam(ctx, lerp(2.15, 2.6, k), 210 + 20 * k, 640, 0.02 - 0.03 * k, chime * 0.6, gt);
  const h = gt < midnight ? 23 : 0, m = gt < midnight ? lerp(59, 60, easeIn(seg(gt, midnight - 0.25, midnight))) : 0;
  bedroom(ctx, gt, { clockH: h, clockM: m, clockGlow: gt >= midnight ? 0.9 - 0.3 * seg(gt, midnight, 8.25) : 0 });
  if (gt >= midnight) sparkles(ctx, 170, 520, 170, 14, gt, 6, 1);
  // scritta "00:00"
  if (gt >= midnight) txt(ctx, '00:00', 175, 690, { size: 64, fill: GOLD, sc: easeBack(seg(gt, midnight, midnight + 0.3)), lw: 10 });
});

// 4 · PAGINE CHE GIRANO DA SOLE (8.25 – 9.5)
shot(8.25, 9.5, 'zoom', (ctx, gt, lt) => {
  cam(ctx, 1.05 + 0.05 * lt, 540, 900, 0.02 * Math.sin(lt * 2), 0.15, gt);
  const f = (lt * 2.6) % 1;
  notebookShot(ctx, gt, { lines: [...LEFT_PAGE(0).map(l => ({ ...l, p: 0 })), { scribble: true, p: f, x: 40, y: ROWS[1], w: 330, size: 60 }], flip: f, glow: 1, pen: true, spark: 1.2, nSpark: 22 });
});

// 5 · "IERI HA SCRITTO: PIOVE ALLE 15:00" (9.5 – 12.35)
shot(9.5, 12.35, 'cut', (ctx, gt, lt) => {
  const k = easeInOut(seg(lt, 0, 2.85));
  cam(ctx, lerp(1.08, 1.42, k), lerp(540, 330, k), lerp(900, 860, k), lerp(0.01, -0.02, k), 0, gt);
  const pIeri = smooth(seg(gt, 9.6, 10.4)), pLine = smooth(seg(gt, 10.9, 12.15));
  const L = seqLines([{ text: 'Piove alle', x: -380, y: ROWS[1], size: 66 }, { text: '15:00', x: -380, y: ROWS[2], size: 66, glow: 0.6, col: '#3a5bd0' }], pLine);
  notebookShot(ctx, gt, {
    lines: [{ text: 'Ieri:', p: pIeri, x: -380, y: ROWS[0], size: 60, col: '#7a5a9a' }, ...L], glow: 0.6,
    after: (c) => { c.save(); c.translate(540, 900); c.scale(1.15, 1.15); cloudDoodle(c, -200, ROWS[2] - 30, seg(gt, 11.9, 12.3), gt); c.restore(); },
  });
});

// 6 · LA PIOGGIA ARRIVA DAVVERO (12.35 – 15.3)
shot(12.35, 15.3, 'slide', (ctx, gt, lt) => {
  const rain = smooth(seg(gt, 13.2, 13.9));
  const hit = Math.max(0, 1 - Math.abs(gt - 13.85) / 0.35);
  const k = easeInOut(seg(lt, 0, 2.95));
  cam(ctx, lerp(1.0, 1.28, k), 540, lerp(1150, 1180, k), 0, hit * 0.5, gt);
  park(ctx, gt, { rain });
  const t = gt, shocked = gt > 13.8;
  drawZoe(ctx, 540, 1760, 0.95, {
    t, blink: shocked ? 0 : blinkAt(t, 2), expr: shocked ? 'shock' : 'neutral', mouth: shocked ? 0.75 : 0, look: shocked ? [0, -0.9] : [0.5, 0.6],
    pigKick: shocked ? 0.25 * Math.max(0, 1 - (gt - 13.8) / 0.6) * Math.sin((gt - 13.8) * 20) : 0,
    hands: shocked ? [[-120, -770], [120, -770]] : [[-150, -172], [40, -330]],
    extra: shocked ? null : (c) => { flat(c, rrect(14, -345, 50, 34, 10), '#ff6b8a', 5); flat(c, circle(39, -328, 11), '#fff', 3); },
  });
  // pozzanghere e schizzi
  if (rain > 0) { const R = rng(31); for (let i = 0; i < 14; i++) { const x = R() * 1080, y = 1500 + R() * 400, ph = ((gt * 2 + R()) % 1); ctx.save(); ctx.globalAlpha = rain * (1 - ph); ctx.strokeStyle = '#e6f4ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 10 + ph * 40, 4 + ph * 12, 0, 0, TAU); ctx.stroke(); ctx.restore(); } }
  if (hit > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,255,${hit * 0.35})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
});

// 7 · STANOTTE LA PENNA SI MUOVE DI NUOVO (15.3 – 18.2)
function deskNotebook(ctx, t, glowK, writing = true) {
  ctx.save(); ctx.translate(205, 1062); ctx.scale(1, 0.38);
  notebookOpen(ctx, 0, 0, 0.23, { t, glow: 0, pen: false, lines: writing ? [{ scribble: true, p: (t * 0.6) % 1, x: 40, y: ROWS[1], w: 320, size: 60 }] : [] });
  ctx.restore();
  glow(ctx, 205, 1050, 330, 'rgba(255,200,90,0.9)', glowK * (0.75 + 0.25 * Math.sin(t * 4)));
  if (writing) pen(ctx, 205 + 30 + ((t * 0.6) % 1) * 70, 1035 + Math.sin(t * 9) * 4, t, 0, 0.1);
  sparkles(ctx, 205, 1000, 180, 14, t, 12, glowK);
}
shot(15.3, 18.2, 'flash', (ctx, gt, lt) => {
  const k = easeInOut(seg(lt, 0, 2.9));
  cam(ctx, lerp(1.0, 1.32, k), lerp(560, 400, k), lerp(1160, 1180, k), 0, 0, gt);
  bedroom(ctx, gt, { clockH: 0, clockM: 0 + lt * 0.3, lamp: -0.4 });
  deskNotebook(ctx, gt, smooth(seg(gt, 15.6, 16.6)) * 1.0);
  const turnK = smooth(seg(gt, 16.6, 17.2));
  drawZoe(ctx, 700, 1730, 0.86, { t: gt, blink: blinkAt(gt, 3), expr: turnK > 0.5 ? 'shock' : 'neutral', mouth: turnK > 0.5 ? 0.3 : 0, turn: -0.6 * turnK, look: [-1 * turnK, -0.1], lean: -0.04 * turnK, hands: [[-150, -172], [150, -172]] });
});

// 8 · "DOMANI, ALLE 16:00, BRICIOLA SCOMPARIRÀ DAL PARCO." (18.2 – 21.65)
shot(18.2, 21.65, 'zoom', (ctx, gt, lt) => {
  const k = easeInOut(seg(lt, 0, 3.45)), end = seg(gt, 20.9, 21.65);
  cam(ctx, lerp(1.1, 1.5, k), lerp(540, 760, k), lerp(900, 930, k), lerp(-0.02, 0.015, k), end * 0.5, gt);
  const A = seqLines([{ text: 'Domani,', x: 36, y: ROWS[0], size: 70, glow: 1 }, { text: 'alle 16:00,', x: 36, y: ROWS[1], size: 70, glow: 1 }], smooth(seg(gt, 18.35, 19.6)));
  const B = seqLines([{ text: 'Briciola', x: 36, y: ROWS[2], size: 74, glow: 1, col: '#c2324a', glowCol: '#ff8a5c' }, { text: 'scomparirà', x: 36, y: ROWS[3], size: 74, glow: 1, col: '#c2324a', glowCol: '#ff8a5c' }, { text: 'dal parco.', x: 36, y: ROWS[4], size: 70, glow: 1 }], smooth(seg(gt, 19.85, 21.45)));
  notebookShot(ctx, gt, { lines: [...LEFT_PAGE(), ...A, ...B], glow: 0.7 + 0.5 * end, spark: 1, nSpark: 16 });
  if (end > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(120,0,30,${end * 0.18})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
});

// 9 · SHOCK: "BRICIOLA!" (21.65 – 23.15) — bocca di Zoe sincronizzata con la voce
shot(21.65, 23.15, 'flash', (ctx, gt, lt) => {
  const k = easeOut(seg(lt, 0, 0.5)), sh = Math.max(0, 1 - lt / 0.9);
  cam(ctx, lerp(1.7, 2.05, k) + 0.03 * Math.sin(lt * 3), 540, 1235, 0, sh * 0.8, gt);
  bedroom(ctx, gt, { clockH: 0, clockM: 1 });
  // linee radiali "shock"
  ctx.save(); ctx.translate(540, 1190); ctx.rotate(lt * 0.4);
  for (let i = 0; i < 24; i++) { ctx.rotate(TAU / 24); ctx.fillStyle = i % 2 ? 'rgba(255,220,120,0.16)' : 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -70); ctx.lineTo(900, 70); ctx.fill(); }
  ctx.restore();
  const m = gt > 22.2 && gt < 22.95 ? 0.25 + mouthAt(gt) * 0.9 : 0.12;
  drawZoe(ctx, 540, 1720, 0.9, { t: gt, blink: 0, expr: 'shock', mouth: m, look: [0, -0.1], armsFront: true, hands: [[-150 - sh * 30, -500], [150 + sh * 30, -500]], pigKick: 0.35 * sh * Math.sin(lt * 18), bounce: -sh * 20 * Math.abs(Math.sin(lt * 9)) });
  const ex = easeBack(seg(lt, 0.05, 0.35));
  txt(ctx, '!', 760, 1010, { size: 150, fill: GOLD, sc: ex, rot: 0.2, lw: 14 });
  txt(ctx, '!', 330, 1040, { size: 110, fill: GOLD, sc: easeBack(seg(lt, 0.15, 0.45)), rot: -0.2, lw: 12 });
});

// 10 · RICORDO AL PARCO: Tommaso e Briciola (23.15 – 27.45)
shot(23.15, 27.45, 'zoom', (ctx, gt, lt) => {
  const k = easeInOut(seg(lt, 0, 4.3));
  cam(ctx, lerp(1.08, 1.2, k), lerp(640, 470, k), 1390, 0, 0, gt);
  park(ctx, gt, {});
  const love = seg(gt, 26.05, 26.4);
  // Briciola entra di corsa da destra e si ferma accanto a Tommaso
  const arrive = easeOut(seg(gt, 23.2, 24.4));
  const bx = lerp(1150, 640, arrive), running = arrive < 0.98;
  const jump = love > 0 ? Math.abs(Math.sin((gt - 26.05) * 7)) * -60 * (1 - seg(gt, 26.8, 27.4)) : 0;
  drawTommaso(ctx, 360, 1760, 0.88, { t: gt, blink: blinkAt(gt, 4), expr: 'happy', mouth: love > 0 ? 0.7 : 0.35, look: [0.8, 0.4], turn: 0.35, headTilt: 0.05 * Math.sin(gt * 2), hands: love > 0 ? [[-170, -560], [180, -560]] : [[-150, -172], [140, -230]] });
  drawBriciola(ctx, bx, 1780 + jump, 0.92, { t: gt, run: running ? gt * 2.2 : undefined, flip: running, blink: blinkAt(gt, 5), happy: love > 0, ears: running ? 0.9 : 0.4, mouth: 0.8, wag: love > 0 ? 18 : 10, look: [-0.8, -0.3], tilt: running ? 0 : -0.12 });
  // cuori
  if (love > 0) { const R = rng(41); for (let i = 0; i < 9; i++) { const ph = (((gt - 26.05) * 0.7 + R()) % 1), x = 480 + (R() - 0.5) * 420 + Math.sin(gt * 3 + i) * 20, y = 1250 - ph * 520; heart(ctx, x, y, 26 + R() * 22, 1 - ph); } }
  // cornice "ricordo" morbida
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(540, 960, 600, 540, 960, 1150); g.addColorStop(0, 'rgba(255,240,250,0)'); g.addColorStop(1, 'rgba(255,225,240,0.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
});
function heart(ctx, x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s / 30, s / 30);
  const p = new Path2D(); p.moveTo(0, 12); p.bezierCurveTo(-34, -10, -18, -36, 0, -20); p.bezierCurveTo(18, -36, 34, -10, 0, 12); p.closePath();
  flat(ctx, p, '#ff6b8a', 4); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(ellipse(-10, -16, 5, 3, -0.6));
  ctx.restore();
}

// 11 · ZOE NON RIESCE A DORMIRE: cammina avanti e indietro (27.45 – 30.05)
shot(27.45, 30.05, 'slide', (ctx, gt, lt) => {
  const ph = lt * 1.25, x = 560 + 240 * Math.sin(ph * Math.PI * 0.9 - 0.4), vx = Math.cos(ph * Math.PI * 0.9 - 0.4);
  cam(ctx, 1.18 + 0.04 * Math.sin(lt), 540 + (x - 560) * 0.35, 1240, 0, 0.05, gt);
  bedroom(ctx, gt, { clockH: 1, clockM: 10 + lt * 8 });
  deskNotebook(ctx, gt, 0.55, false);
  drawZoe(ctx, x, 1745, 0.85, { t: gt, walk: Math.abs(vx) > 0.15 ? lt * 1.9 : NaN, blink: blinkAt(gt, 6), expr: 'worry', mouth: 0, turn: vx * 0.55, look: [vx * 0.6, 0.3], lean: vx * 0.03, hands: [[-60, -330], [60, -330]], armsFront: true });
});

// 12 · TIC TAC: la sveglia, mancano 16 ore (30.05 – 33.55)
shot(30.05, 33.55, 'zoom', (ctx, gt, lt) => {
  const W0 = TL ? TL.words : [];
  const tic = 30.12, tac = 30.9;
  const hitT = Math.max(Math.max(0, 1 - Math.abs(gt - tic - 0.05) / 0.2), Math.max(0, 1 - Math.abs(gt - tac - 0.05) / 0.2));
  cam(ctx, 1 + 0.06 * easeInOut(seg(lt, 0, 3.5)) + hitT * 0.04, 540, 960, 0.03 * Math.sin(lt * 1.3), hitT * 0.4 + seg(gt, 32.0, 33.5) * 0.25, gt);
  bedroom(ctx, gt, { clockH: 2, clockM: 0 });
  ctx.fillStyle = 'rgba(18,8,40,0.6)'; ctx.fillRect(-400, -400, 1880, 2720);
  ctx.save(); ctx.translate(540, 900); ctx.rotate(gt * 0.25);
  for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.fillStyle = i % 2 ? 'rgba(160,110,255,0.18)' : 'rgba(255,200,120,0.08)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1300, -150); ctx.lineTo(1300, 150); ctx.fill(); }
  ctx.restore();
  const fast = seg(gt, 32.0, 33.55);
  const secs = Math.floor((gt - 30.0) * 1) + fast * fast * 800;
  const totalMin = 20 + fast * fast * 600;
  alarmClock(ctx, 540, 900, 1.45, Math.floor(totalMin / 60), totalMin % 60, (gt < 32 ? Math.floor((gt - 30.05) * 1.3) * 5 : secs) % 60, hitT * 1.2 + fast * 0.25, gt);
  if (gt > tic) txt(ctx, 'TIC', 260, 520, { size: 120, fill: GOLD, sc: easeBack(seg(gt, tic, tic + 0.25)), rot: -0.2, a: 1 - seg(gt, 31.6, 32.0) });
  if (gt > tac) txt(ctx, 'TAC', 820, 560, { size: 120, fill: '#7fd8ff', sc: easeBack(seg(gt, tac, tac + 0.25)), rot: 0.2, a: 1 - seg(gt, 31.6, 32.0) });
  // scie di movimento attorno alla sveglia quando il tempo corre
  if (fast > 0) for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = fast * 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(540, 900, 360 + i * 40, gt * 6 + i, gt * 6 + i + 1.2); ctx.stroke(); ctx.restore(); }
});

// 13 · IL QUADERNO BRILLA E LA PENNA BATTE DA SOLA (33.55 – 36.05)
shot(33.55, 36.05, 'flash', (ctx, gt, lt) => {
  const tapOn = gt > 35.15;
  const tap = tapOn ? ((gt - 35.15) * 3.3) % 1 : 0;
  const k = easeInOut(seg(lt, 0, 2.5));
  cam(ctx, lerp(1.05, 1.3, k), lerp(540, 700, k), lerp(900, 840, k), lerp(-0.03, 0.03, k), 0.12 + (tapOn ? 0.15 : 0), gt);
  const pulse = 0.5 + 0.5 * Math.sin(gt * 6);
  notebookShot(ctx, gt, { lines: [...LEFT_PAGE(), ...hookLines(1).slice(3), { text: 'Briciola', p: 1, x: 36, y: ROWS[2], size: 74, glow: 1, col: '#c2324a', glowCol: '#ff8a5c' }, { text: 'scomparirà', p: 1, x: 36, y: ROWS[3], size: 74, glow: 1, col: '#c2324a', glowCol: '#ff8a5c' }, { text: 'dal parco.', p: 1, x: 36, y: ROWS[4], size: 70, glow: 1 }],
    glow: 1.1 + 0.4 * pulse, penX: 330, penY: 250, penTap: tap, spark: 1.4, nSpark: 26, flip: gt < 34.6 ? ((gt - 33.55) * 2) % 1 * 0.18 : 0 });
  // colpi della penna: piccoli cerchi d'onda
  if (tapOn && tap < 0.35) { ctx.save(); ctx.globalAlpha = 1 - tap / 0.35; ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(540 + 330 * 1.15, 900 + 250 * 1.15, 30 + tap * 160, 10 + tap * 50, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
});

// 14 · TENSIONE: "come se aspettasse una risposta" (36.05 – 39.9). La musica si ferma a 39.0
shot(36.05, 39.9, 'slide', (ctx, gt, lt) => {
  const k = easeInOut(seg(gt, 36.05, 39.0)), freeze = seg(gt, 39.0, 39.9);
  const beat = Math.pow(Math.max(0, Math.sin(gt * Math.PI * 2 * 1.1)), 12);
  cam(ctx, lerp(1.15, 1.75, k) + 0.1 * easeOut(freeze) + beat * 0.012, lerp(560, 600, k), lerp(1300, 1200, k), 0, 0.1 + k * 0.35 * (1 - freeze), gt);
  bedroom(ctx, gt, { clockH: 3, clockM: lt * 10, lamp: -0.5 });
  deskNotebook(ctx, gt, 1.2, false);
  // luce dorata dal quaderno che illumina Zoe
  glow(ctx, 330, 1150, 700, 'rgba(255,190,80,0.5)', 0.6 + 0.3 * Math.sin(gt * 4));
  const det = gt > 38.5;
  drawZoe(ctx, 620, 1730, 0.92, { t: gt, blink: det ? 0 : blinkAt(gt, 7), expr: det ? 'determined' : 'worry', mouth: 0, turn: -0.45, look: [-0.9, det ? 0 : 0.2], headTilt: det ? 0 : 0.05, hands: det ? [[-150, -190], [150, -190]] : [[-40, -360], [40, -360]], armsFront: !det });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(540, 960, 380, 540, 960, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(40,0,30,${0.45 + 0.3 * beat + freeze * 0.25})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
});

// 15 · ZOE DEVE SCEGLIERE (39.9 – 41.45)
function choiceBg(ctx, gt) {
  const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#2b5bd6'); g.addColorStop(0.5, '#3a1f6b'); g.addColorStop(1, '#25a36b');
  ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, 2720);
  ctx.save(); ctx.translate(540, 1000); ctx.rotate(gt * 0.15);
  for (let i = 0; i < 20; i++) { ctx.rotate(TAU / 20); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1500, -130); ctx.lineTo(1500, 130); ctx.fill(); }
  ctx.restore();
  sparkles(ctx, 540, 900, 900, 30, gt * 0.4, 51, 0.8);
}
shot(39.9, 41.45, 'flash', (ctx, gt, lt) => {
  cam(ctx, 1.02 + 0.06 * easeOut(seg(lt, 0, 1.5)), 540, 1060, 0, 0, gt);
  choiceBg(ctx, gt);
  const look = Math.sin(lt * 4.2);
  drawZoe(ctx, 540, 1830, 1.12, { t: gt, blink: blinkAt(gt, 8), expr: 'determined', mouth: 0, turn: look * 0.4, look: [look, 0], hands: [[-60, -540], [150, -172]], armsFront: true });
  txt(ctx, 'COSA FA', 540, 380, { size: 110, sc: easeBack(seg(lt, 0, 0.3)) });
  txt(ctx, 'ZOE?', 540, 510, { size: 140, fill: '#7fd8ff', sc: easeBack(seg(lt, 0.1, 0.4)) });
});

// 16 · LE DUE SCELTE A / B (41.45 – 48.65)
function card(ctx, x, y, w, h, hl, letter, col, title, risk, scene, gt) {
  const s = lerp(0.94, 1.04, hl), a = lerp(0.55, 1, hl);
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2);
  ctx.globalAlpha = 1;
  if (hl > 0.5) glow(ctx, w / 2, h / 2, w * 0.9, col, (hl - 0.5) * 1.2);
  ctx.fillStyle = 'rgba(10,0,20,0.45)'; ctx.fill(rrect(10, 16, w, h, 40));
  const p = rrect(0, 0, w, h, 40);
  ctx.save(); ctx.clip(p); scene(ctx, w, h); ctx.restore();
  ctx.lineWidth = 12; ctx.strokeStyle = '#fff'; ctx.stroke(p); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(rrect(-6, -6, w + 12, h + 12, 44));
  // pannello titolo
  flat(ctx, rrect(18, h - 250, w - 36, 232, 30), 'rgba(30,12,50,0.85)', 0);
  txt(ctx, title[0], w / 2, h - 178, { size: 50, lw: 10 });
  txt(ctx, title[1], w / 2, h - 122, { size: 50, lw: 10, fill: col === '#3d8bff' ? '#7fd8ff' : '#9df0b5' });
  txt(ctx, risk, w / 2, h - 52, { size: 33, font: 'Fredoka', weight: 700, lw: 7, fill: '#ffe08a' });
  // bollino lettera
  const bs = 1 + 0.08 * Math.sin(gt * 8) * hl;
  ctx.save(); ctx.translate(w / 2, -10); ctx.scale(bs, bs);
  flat(ctx, circle(0, 0, 72), col, 8); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(ellipse(-20, -28, 28, 16, -0.5));
  txt(ctx, letter, 0, 30, { size: 96, lw: 10, shadow: false });
  ctx.restore();
  if (a < 1) { ctx.fillStyle = `rgba(20,8,40,${1 - a})`; ctx.fill(rrect(-8, -90, w + 16, h + 100, 44)); }
  ctx.restore();
}
function sceneA(ctx, w, h, gt, talk) {
  ctx.save(); ctx.scale(0.5, 0.5); ctx.translate(-80, -820); park(ctx, gt, { noBench: true }); ctx.restore();
  drawZoe(ctx, 130, 700, 0.5, { t: gt, blink: blinkAt(gt, 9), expr: 'happy', mouth: talk ? 0.15 + mouthAt(gt) * 0.8 : 0, turn: 0.5, look: [1, 0], hands: [[-150, -172], [190, -420 + Math.sin(gt * 5) * 30]] });
  drawTommaso(ctx, 330, 700, 0.5, { t: gt, blink: blinkAt(gt, 10), expr: 'worry', mouth: 0, turn: -0.4, look: [-1, -0.2], headTilt: -0.12, hands: [[-150, -172], [120, -560]] });
  // fumetto "?"
  const bob = Math.sin(gt * 3) * 8;
  flat(ctx, ellipse(370, 260 + bob, 52, 48), '#fff', 6); flat(ctx, blob([[350, 300 + bob], [366, 300 + bob], [345, 330 + bob]], 0.1), '#fff', 0);
  txt(ctx, '?', 370, 290 + bob, { size: 80, fill: '#3d8bff', lw: 0, shadow: false });
}
function sceneB(ctx, w, h, gt) {
  ctx.save(); ctx.scale(0.5, 0.5); ctx.translate(-160, -820); park(ctx, gt, { noBench: true }); ctx.restore();
  // Briciola che trotterella via lungo il sentiero
  const ph = (gt * 0.18) % 1;
  drawBriciola(ctx, lerp(330, 380, ph), 560 - ph * 30, 0.42, { t: gt, run: gt * 2, ears: 0.8, mouth: 0.6, flip: true, look: [-0.5, 0] });
  // Zoe nascosta dietro a un cespuglio che sbircia
  const peek = 0.5 + 0.5 * Math.sin(gt * 1.6);
  drawZoe(ctx, 140, 830 - peek * 40, 0.55, { t: gt, blink: blinkAt(gt, 11), expr: 'determined', mouth: 0, turn: 0.5, look: [1, -0.2], hands: [[-150, -172], [150, -172]] });
  const bush = new Path2D(); for (const [dx, dy, r] of [[0, 0, 90], [-100, 30, 70], [100, 30, 75], [0, 60, 90]]) bush.addPath(circle(140 + dx, 640 + dy, r));
  toneU(ctx, bush, '#5fbf5a', '#449a48', 18, 14, 6);
  // lente d'ingrandimento
  ctx.save(); ctx.translate(250, 520 - peek * 40); ctx.rotate(-0.5); line(ctx, [[0, 30], [0, 100]], 16, '#8b5a3c'); ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(200,240,255,0.5)'; ctx.fill(); ctx.restore();
}
shot(41.45, 48.65, 'zoom', (ctx, gt, lt) => {
  cam(ctx, 1.0 + 0.02 * Math.sin(lt * 0.8), 540, 960, 0, 0, gt);
  choiceBg(ctx, gt);
  const hlA = gt < 44.6 ? smooth(seg(gt, 41.5, 41.8)) : gt < 48.1 ? 1 - smooth(seg(gt, 44.6, 44.9)) : smooth(seg(gt, 48.1, 48.4));
  const hlB = gt < 44.6 ? 0.25 * smooth(seg(gt, 41.5, 41.8)) : smooth(seg(gt, 44.6, 44.9));
  const inA = easeBack(seg(lt, 0, 0.4)), inB = easeBack(seg(lt, 0.1, 0.5));
  ctx.save(); ctx.translate(lerp(-600, 0, inA), 0);
  card(ctx, 60, 300, 460, 760, hlA, 'A', '#3d8bff', ['DIRLO A', 'TOMMASO'], 'rischia di non essere creduta', (c, w, h) => sceneA(c, w, h, gt, gt > 41.5 && gt < 44.5), gt);
  ctx.restore();
  ctx.save(); ctx.translate(lerp(700, 0, inB), 0);
  card(ctx, 560, 300, 460, 760, hlB, 'B', '#2fae66', ['SEGUIRE BRICIOLA', 'IN SEGRETO'], 'rischia di farsi scoprire', (c, w, h) => sceneB(c, w, h, gt), gt);
  ctx.restore();
  const zl = Math.sin(gt * 1.3);
  drawZoe(ctx, 540, 2330 - easeOut(seg(lt, 0.2, 0.8)) * 120, 1.0, { t: gt, blink: blinkAt(gt, 13), expr: 'worry', mouth: 0, turn: zl * 0.5, look: [zl, -0.7], hands: [[-40, -470], [150, -172]], armsFront: true });
  txt(ctx, 'OPPURE', 540, 1150, { size: 54, fill: '#fff', a: 0.9 * seg(lt, 0.5, 0.8), lw: 10 });
});

// 17 · VOTA A O B NEI COMMENTI + PARTE 2 (48.65 – 55.45)
shot(48.65, 55.45, 'slide', (ctx, gt, lt) => {
  cam(ctx, 1.0 + 0.03 * easeInOut(seg(lt, 0, 6.8)), 540, 960, 0, 0, gt);
  choiceBg(ctx, gt);
  txt(ctx, 'COSA FAREBBE', 540, 300, { size: 92, sc: easeBack(seg(lt, 0.05, 0.35)) });
  txt(ctx, 'ZOE?', 540, 415, { size: 120, fill: '#7fd8ff', sc: easeBack(seg(lt, 0.15, 0.45)) });
  // pulsanti A e B che pulsano a turno
  for (const [i, L, col, lab] of [[0, 'A', '#3d8bff', 'DIRLO A TOMMASO'], [1, 'B', '#2fae66', 'SEGUIRLA IN SEGRETO']]) {
    const x = i ? 750 : 310, y = 655;
    const inK = easeBack(seg(lt, 0.3 + i * 0.12, 0.65 + i * 0.12));
    const beat = 1 + 0.07 * Math.max(0, Math.sin(gt * 5 - i * Math.PI));
    const voteFlash = seg(gt, i ? 50.95 : 50.55, (i ? 50.95 : 50.55) + 0.3);
    const s = inK * beat * (1 + 0.15 * Math.sin(voteFlash * Math.PI));
    if (s <= 0.01) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    glow(ctx, 0, 0, 260, col, 0.6);
    flat(ctx, circle(0, 14, 150), 'rgba(10,0,25,0.5)', 0);
    flat(ctx, circle(0, 0, 150), col, 12);
    ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 128, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill(ellipse(-45, -70, 60, 30, -0.5));
    txt(ctx, L, 0, 62, { size: 190, lw: 14 });
    ctx.restore();
    txt(ctx, lab, x, 870, { size: 40, font: 'Fredoka', weight: 700, lw: 9, a: inK > 0.5 ? 1 : 0 });
  }
  // "VOTA NEI COMMENTI" con icona fumetto
  const vk = easeBack(seg(gt, 50.3, 50.65));
  if (vk > 0) {
    ctx.save(); ctx.translate(540, 1000); ctx.scale(vk, vk);
    flat(ctx, rrect(-345, -62, 690, 124, 62), '#ffffff', 8);
    const ic = new Path2D(); ic.addPath(rrect(-318, -36, 86, 64, 20)); flat(ctx, ic, '#ff4f7a', 5); flat(ctx, blob([[-280, 24], [-258, 24], [-286, 50]], 0.1), '#ff4f7a', 0);
    ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) ctx.fill(circle(-278 + i * 21, -4, 6));
    txt(ctx, 'VOTA NEI COMMENTI', 50, 22, { size: 58, fill: '#3a1f6b', lw: 0, shadow: false });
    ctx.restore();
    // freccia che rimbalza verso il basso
    const by = 1085 + Math.abs(Math.sin(gt * 6)) * 20;
    ctx.save(); ctx.globalAlpha = vk * (1 - seg(gt, 52.6, 52.8)); flat(ctx, blob([[510, by], [570, by], [570, by + 40], [600, by + 40], [540, by + 95], [480, by + 40], [510, by + 40]], 0.05), GOLD, 6); ctx.restore();
  }
  // "PARTE 2" teaser
  const pk = easeBack(seg(gt, 52.75, 53.1));
  if (pk > 0) {
    ctx.save(); ctx.translate(540, 1135); ctx.rotate(-0.06 + 0.03 * Math.sin(gt * 4)); ctx.scale(pk * 0.85, pk * 0.85);
    glow(ctx, 0, 0, 260, 'rgba(255,210,80,0.9)', 0.6);
    flat(ctx, rrect(-170, -70, 340, 140, 30), '#ff4f7a', 8);
    txt(ctx, 'PARTE 2', 0, 26, { size: 76, lw: 10 });
    ctx.restore();
    sparkles(ctx, 540, 1135, 220, 12, gt, 61, pk);
  }
  // Zoe in basso che riflette, mano al mento
  const zin = easeOut(seg(lt, 0.2, 0.9));
  drawZoe(ctx, 300, 2260 - zin * 160, 1.05, { t: gt, blink: blinkAt(gt, 12), expr: gt > 52.7 ? 'happy' : 'neutral', mouth: 0, turn: 0.3, look: [0.7, -0.6], headTilt: 0.1, hands: [[-150, -172], [40, -470]], armsFront: true });
});

// 18 · FINALE: il quaderno scrive una riga illeggibile, poi torna come nel primo frame (loop) (55.45 – 59)
shot(55.45, DUR, 'zoom', (ctx, gt, lt) => {
  const tl = gt - DUR;   // tempo "ambientale" allineato al frame 0 → loop continuo
  if (gt >= DUR - 1 / 30 - 1e-6) return hook(ctx, 0, 0);
  const back = easeInOut(seg(gt, 57.9, 58.9));
  const z = lerp(1.32, 1.0, back), cx = lerp(640, 540, back), cy = lerp(860, 900, back);
  cam(ctx, z, cx, cy, 0, 0, tl);
  const flip = 0.45 + 0.55 * seg(gt, 55.45, 55.95);
  const p1 = seg(gt, 56.0, 56.95), p2 = seg(gt, 56.95, 57.9), vanish = seg(gt, 57.95, 58.6);
  const col = `rgba(91,58,168,${1 - vanish})`;
  const sc = p1 > 0 && vanish < 1 ? [{ scribble: true, p: p1, x: 40, y: ROWS[0], w: 330, size: 60, col }, ...(p2 > 0 ? [{ scribble: true, p: p2, x: 40, y: ROWS[1], w: 250, size: 60, col }] : [])] : [];
  let px = PEN0[0], py = PEN0[1];
  if (gt >= 56.0 && gt < 56.95) { px = 40 + 330 * p1; py = ROWS[0] - 18; }
  else if (gt >= 56.95 && gt < 58.0) { px = 40 + 250 * p2; py = ROWS[1] - 18; }
  else if (gt >= 58.0) { const r = smooth(seg(gt, 58.0, 58.85)); px = lerp(290, PEN0[0], r); py = lerp(ROWS[1] - 18, PEN0[1], r); }
  notebookShot(ctx, tl, {
    lines: [...LEFT_PAGE(), ...sc], flip: flip < 1 ? flip : 0, glow: 0.7 + 0.5 * (1 - back) * Math.sin(seg(gt, 56.0, 57.9) * Math.PI),
    penX: px, penY: py, spark: 0.5 + 0.5 * (1 - back),
  });
  // la riga illeggibile si dissolve in scintille dorate
  if (vanish > 0 && vanish < 1) sparkles(ctx, 540 + 230 * 1.15, 900 + ROWS[0] * 1.15 * 0.6, 260, 30, gt * 1.5, 71, Math.sin(vanish * Math.PI));
  // "?" luminoso
  const qk = Math.sin(seg(gt, 56.2, 58.0) * Math.PI);
  if (qk > 0) txt(ctx, '?', 900, 520, { size: 200, fill: GOLD, a: qk, sc: 0.8 + 0.2 * qk, rot: 0.15 });
});

// ------------------------------------------------------------------------------------------------ SOTTOTITOLI (stile TikTok)
const COLS = { char: '#7fd8ff', myst: '#ffd84a', '': '#ffffff' };
function subtitles(ctx, t) {
  const g = GROUPS.find(g => t >= g.t0 && t < g.t1);
  if (!g) return;
  const size = 96;
  ctx.save(); ctx.font = `${size}px Luckiest`; ctx.textBaseline = 'alphabetic';
  const words = g.words.map(w => ({ ...w, s: w.w.replace(/[.,:;…]+$/g, '').replace(/…/g, '') }));
  const space = size * 0.4, maxW = 900;
  // impaginazione: max 2 righe
  const lines = [[]]; let lw = 0;
  for (const w of words) { const ww = ctx.measureText(w.s).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += ww + space; }
  const baseY = lines.length > 1 ? 1300 : 1360, lh = size * 1.1;
  lines.slice(0, 2).forEach((L, li) => {
    const tot = L.reduce((a, w) => a + w.ww, 0) + space * (L.length - 1);
    let x = 525 - tot / 2; const y = baseY + li * lh;
    for (const w of L) {
      if (t >= w.t0 - 0.03) {
        const k = seg(t, w.t0 - 0.03, w.t0 + (w.pop ? 0.22 : 0.14));
        const sc = w.pop ? lerp(0.4, 1, easeBack(k)) * (1 + 0.12 * Math.sin(k * Math.PI)) : lerp(0.7, 1, easeOut(k));
        const cx = x + w.ww / 2, cy = y - size * 0.35;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.rotate(w.pop ? (1 - k) * -0.08 : 0);
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(15,5,25,0.55)'; ctx.strokeText(w.s, 4, size * 0.35 + 8);
        ctx.lineWidth = 18; ctx.strokeStyle = '#1b0c2a'; ctx.strokeText(w.s, 0, size * 0.35);
        ctx.fillStyle = COLS[w.col] || '#fff'; ctx.fillText(w.s, 0, size * 0.35);
        ctx.restore();
      }
      x += w.ww + space;
    }
  });
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------ COUNTDOWN (27.45 – 41.45)
function countdown(ctx, t) {
  const a = seg(t, 27.6, 27.9) * (1 - seg(t, 39.85, 40.0));
  if (a <= 0) return;
  const k = seg(t, 27.6, 39.0);
  const rem = Math.max(0, Math.round(57600 - (57600 - 3540) * (k * k * 0.55 + Math.pow(k, 4) * 0.45)));
  const hh = String(Math.floor(rem / 3600)).padStart(2, '0'), mm = String(Math.floor(rem / 60) % 60).padStart(2, '0'), ss = String(rem % 60).padStart(2, '0');
  const urgent = rem < 4 * 3600, blink = t > 39.0 ? (Math.floor(t * 4) % 2 ? 1 : 0.35) : 1;
  ctx.save(); ctx.translate(540, 300); const pop = 1 + 0.04 * Math.max(0, Math.sin(t * Math.PI * 2)) + (1 - easeBack(seg(t, 27.6, 27.95))) * -0.5; ctx.scale(pop, pop); ctx.globalAlpha = a;
  flat(ctx, rrect(-300, -95, 600, 190, 40), 'rgba(25,10,45,0.82)', 0);
  ctx.lineWidth = 6; ctx.strokeStyle = urgent ? '#ff5d6c' : GOLD; ctx.stroke(rrect(-300, -95, 600, 190, 40));
  // mini sveglia
  ctx.save(); ctx.translate(-215, 6); ctx.rotate(Math.sin(t * 30) * 0.08); flat(ctx, circle(0, 0, 52), urgent ? '#ff5d6c' : GOLD, 5); flat(ctx, circle(0, 0, 38), '#fff', 4);
  line(ctx, [[0, 0], [Math.sin(t * 9) * 28, -Math.cos(t * 9) * 28]], 6); line(ctx, [[0, 0], [Math.sin(t * 0.9) * 18, -Math.cos(t * 0.9) * 18]], 7); ctx.restore();
  txt(ctx, 'ALLE 16:00 MANCANO', 50, -38, { size: 34, font: 'Fredoka', weight: 700, lw: 0, shadow: false, fill: '#ffe08a' });
  ctx.globalAlpha = a * blink;
  txt(ctx, `${hh}:${mm}:${ss}`, 50, 62, { size: 92, font: 'Baloo', weight: 800, lw: 8, fill: urgent ? '#ff8a96' : '#fff', shadow: false });
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------ COMPOSIZIONE
function drawShot(c, s, t) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); s.draw(c, t, t - s.t0); c.restore(); }
const TRD = { slide: 0.38, zoom: 0.4, flash: 0.0, cut: 0 };
export function draw(ctx, t) {
  t = Math.min(t, DUR - 1e-6);
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1);
  const s = SHOTS[Math.max(0, i)], prev = SHOTS[i - 1];
  const d = TRD[s.tr] || 0, k = d ? (t - s.t0) / d : 1;
  if (prev && k < 1) {
    drawShot(cA, prev, t); drawShot(cB, s, t);
    const e = easeInOut(k);
    if (s.tr === 'slide') {
      ctx.save(); ctx.filter = `blur(${Math.sin(k * Math.PI) * 10}px)`;
      ctx.drawImage(bufA, -W * e, 0); ctx.drawImage(bufB, W * (1 - e), 0); ctx.restore();
    } else if (s.tr === 'zoom') {
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + e * 0.6, 1 + e * 0.6); ctx.drawImage(bufA, -W / 2, -H / 2); ctx.restore();
      ctx.save(); ctx.globalAlpha = e; ctx.translate(W / 2, H / 2); const z = lerp(0.82, 1, e); ctx.scale(z, z); ctx.drawImage(bufB, -W / 2, -H / 2); ctx.restore();
    }
  } else drawShot(ctx, s, t);
  // lampo di luce sui tagli "flash" (dorato) e leggero bagliore su tutti i tagli
  for (const sh of SHOTS) {
    if (sh.tr !== 'flash') continue;
    const dt = t - sh.t0; if (dt < -0.08 || dt > 0.3) continue;
    const a = dt < 0 ? (dt + 0.08) / 0.08 : 1 - dt / 0.3;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,236,190,${a * 0.85})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  countdown(ctx, t);
  subtitles(ctx, t);
}
