// Kit condiviso dalle due Parti 2 di "Sigilli di Tempesta" (js/sigilli2a.js e js/sigilli2b.js, 16:9 anime) e dalle loro versioni verticali.
// · aiuti legati al motore dell'episodio (grading, linee di velocità, cartelli…), così funzionano anche con la trasformazione base del 9:16;
// · personaggi del pilota con labiale e battito di ciglia presi dalla timeline del nuovo episodio;
// · effetti nuovi: occhi viola del frammento, vene nere, crepa nel Sigillo nero, tabellone del Torneo, specchio della Regina;
// · la schermata finale con la scelta A/B (pannello A a sinistra, B a destra, Leo nel medaglione) e la sua versione impilata per il 9:16.
import { TAU, clamp, lerp, smooth, easeOut, easeBack, rng, flat, tone, circle, rrect, blob, line, curve, glow, sparkle, ellipse } from './draw.js';
import { drawLeo } from './characters.js';
import { speedLines } from './like_bg.js';
import { W, H, q2 } from './wide.js';
import * as EP from './sigilli.js';
import { sky, sigil, zap, arenaGround } from './sigilli_bg.js';

export const add = (ctx, fn) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); };
export const glowA = (ctx, x, y, r, col, a) => { if (a > 0) add(ctx, () => glow(ctx, x, y, r, col, a)); };

export function makeKit(E) {
  const { screen, talk, blinkAt, txt, seg } = E;
  const K = {};
  K.grade = (ctx, col, a, op = 'multiply') => { if (a > 0) screen(ctx, () => { ctx.globalAlpha = clamp(a); ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); };
  K.speed = (ctx, t, k, col = '#ffffff', cx = 960, cy = 540, n = 90, inner = 380) => { if (k > 0) screen(ctx, () => { ctx.globalAlpha = clamp(k); speedLines(ctx, cx, cy, t, 1, col, n, inner); }); };
  K.hLines = (ctx, t, k, col = 'rgba(255,255,255,0.8)', dir = 1) => { if (k <= 0) return; screen(ctx, () => { const R = rng(Math.floor(t * 12)); ctx.globalAlpha = k; ctx.fillStyle = col; for (let i = 0; i < 40; i++) { const y = R() * H, w = 200 + R() * 700, x = R() * W; ctx.fillRect(dir > 0 ? x - w : x, y, w, 2 + R() * 5); } }); };
  K.flash = (ctx, col, a) => { if (a > 0) screen(ctx, () => { ctx.globalAlpha = clamp(a); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); };
  K.sfx = (ctx, s, x, y, k, size, fill, rot = -0.08) => { if (k > 0) txt(ctx, s, x, y, { size, fill, sc: easeBack(clamp(k * 1.4)) * (1 + 0.04 * Math.sin(k * 30)), rot, lw: 12, a: clamp(2.2 - k * 2) }); };
  /** cartello del luogo (in alto a sinistra) */
  K.placeCard = (ctx, s1, s2, k) => { if (k <= 0) return; screen(ctx, () => { ctx.globalAlpha = k; flat(ctx, rrect(660, 70, 600, 130, 18), 'rgba(12,8,30,0.72)', 0); line(ctx, [[680, 134], [680 + 560 * k, 134]], 3, '#ffe23d'); txt(ctx, s1, 960, 124, { size: 56, lw: 0, shadow: false, fill: '#ffffff' }); txt(ctx, s2, 960, 178, { size: 32, lw: 0, shadow: false, font: 'Fredoka', weight: 700, fill: '#ffe9b0' }); }); };   // centrato: resta dentro anche nel 9:16
  K.vignette = (ctx) => screen(ctx, () => { const g = ctx.createRadialGradient(960, 540, 620, 960, 540, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.38)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
  // personaggi del pilota: bocca e ciglia seguono la timeline di questo episodio
  K.leo = (ctx, x, y, s, t, o = {}) => EP.leo(ctx, x, y, s, t, { mouth: talk('leo', t), blink: blinkAt(t, 7), ...o, extra2: (c) => { leoExtras(c, q2(t), o); if (o.extra2) o.extra2(c); } });
  K.selene = (ctx, x, y, s, t, o = {}) => EP.selene(ctx, x, y, s, t, { mouth: talk('selene', t), blink: blinkAt(t, 11), ...o });
  K.dorian = (ctx, x, y, s, t, o = {}) => EP.dorian(ctx, x, y, s, t, { mouth: talk('dorian', t), blink: o.lying ? 1 : Math.max(0.5, blinkAt(t, 31)), ...o });
  K.blackSigil = EP.blackSigil;
  /** fondo di battaglia (cielo viola + arena in rovina) */
  K.battleBg = (ctx, gt, px = 0, hy = 600, mood = 'violet') => { sky(ctx, gt, mood, { seed: 13, px }); arenaGround(ctx, gt, mood, { hy, px, ruin: 0.5 }); if (mood === 'violet') K.grade(ctx, 'rgba(110,60,170,1)', 0.42); };
  /** arena distrutta al tramonto */
  K.sunsetArena = (ctx, gt, o = {}) => { sky(ctx, gt, 'sunset', { seed: 17, sun: o.sun || [1500, 640], px: o.px || 0 }); arenaGround(ctx, gt, 'sunset', { hy: o.hy ?? 640, px: o.px || 0, ruin: 1 }); K.grade(ctx, 'rgba(255,170,120,1)', 0.25); };
  return K;
}

/** occhi viola (frammento della Regina), vene nere sulle guance, aura viola — in coordinate locali di drawLeo */
function leoExtras(c, ct, o) {
  const tx = (o.turn || 0) * 176 * 0.22, ey = -564 + Math.sin(ct * 2.3) * 3;
  if (o.veins > 0) { c.save(); c.globalAlpha = clamp(o.veins) * 0.9; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) curve(c, tx + q * (70 + i * 22), -500 + i * 10, tx + q * (95 + i * 26), -455 + i * 12, tx + q * (80 + i * 30), -410 + i * 16, 5, '#3a0a5a'); c.restore(); }
  if (o.vEyes > 0) {
    c.save(); c.globalAlpha = clamp(o.vEyes);
    add(c, () => glow(c, tx, ey, 260, 'rgba(170,70,255,0.9)', 0.8));
    for (const q of [-1, 1]) { flat(c, ellipse(tx + q * 63, ey, 40, 49), '#c48aff', 7, '#3a0a5a'); flat(c, ellipse(tx + q * 63 + 6, ey - 4, 14, 22), '#2a0646', 0); flat(c, circle(tx + q * 63 - 12, ey - 20, 8), '#ffffff', 0); }
    c.restore();
  }
  if (o.handVeins > 0 && o.hands) {      // vene nere che salgono dalla mano destra
    const h = o.hands[1]; c.save(); c.globalAlpha = clamp(o.handVeins); const R = rng(4);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.2, L = 60 + R() * 70 * o.handVeins; curve(c, h[0], h[1], h[0] + Math.cos(a) * L * 0.5 + 12, h[1] + Math.sin(a) * L * 0.5, h[0] + Math.cos(a) * L, h[1] + Math.sin(a) * L + 30, 6, '#3a0a5a'); }
    add(c, () => glow(c, h[0], h[1], 120, 'rgba(170,70,255,0.9)', 0.6 * o.handVeins)); c.restore();
  }
}

/** crepa luminosa che attraversa il Sigillo nero (k: 0..1 apertura) */
export function crack(ctx, x, y, r, k, t, col = 'rgba(255,240,170,0.95)', seed = 3) {
  if (k <= 0) return;
  const R = rng(seed), pts = []; for (let i = 0; i <= 9; i++) { const u = i / 9; pts.push([x + (u - 0.5) * r * 1.6 * k, y + (R() - 0.5) * r * 0.35 + (u - 0.5) * r * 0.25]); }
  add(ctx, () => { glow(ctx, x, y, r * 0.9 * k, col.replace(/[\d.]+\)$/, '0.6)'), 0.8); });
  const f = r / 250; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = '#140820'; ctx.lineWidth = 34 * k * f; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  add(ctx, () => { ctx.strokeStyle = col; ctx.lineWidth = 16 * k * f * (0.8 + 0.2 * Math.sin(t * 40)); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5 * k * f; ctx.stroke(); });
  for (let i = 2; i < 8; i += 2) { const p = pts[i], a = (R() - 0.5) * 2 + Math.PI / 2 * (i % 4 ? 1 : -1); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + Math.cos(a) * r * 0.2 * k, p[1] + Math.sin(a) * r * 0.2 * k); add(ctx, () => { ctx.strokeStyle = col; ctx.lineWidth = 7 * k * f; ctx.stroke(); }); }
  ctx.restore();
}

/** Sigillo-specchio della Regina con dentro una scena (fn disegna in un quadro 400x400 centrato in 0,0) */
export function mirror(ctx, cx, cy, r, k, gt, fn, sh = 0) {
  sigil(ctx, cx, cy, r, k, 'regina', gt, { on: k >= 1 ? 1 : 0, spin: 0.2 });
  const img = smooth(seg01(k, 0.85, 1)) * (1 - sh); if (img <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.74, 0, TAU); ctx.clip(); ctx.globalAlpha = img;
  ctx.fillStyle = '#1a0a2e'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.translate(cx, cy); const sc = r * 0.74 / 200; ctx.scale(sc, sc); fn(ctx);
  ctx.globalCompositeOperation = 'color'; ctx.fillStyle = 'rgba(150,80,230,0.7)'; ctx.fillRect(-200, -200, 400, 400);
  ctx.restore();
}
const seg01 = (t, a, b) => clamp((t - a) / (b - a));

/** tabellone del Torneo: pietra con due nomi incisi che si illuminano · o: { sym (0..1 simbolo viola nell'angolo), names: [a, b], lit (0..1) } */
export function board(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, rrect(-520, -300, 1040, 600, 40), '#8a7a9a', '#5e5272', 0, 24, 8);
  tone(ctx, rrect(-470, -250, 940, 500, 26), '#2a2040', '#1a1430', 0, 0, 6);
  // stemma del Torneo in alto: penna incrociata
  ctx.save(); ctx.translate(0, -300); flat(ctx, circle(0, 0, 70), '#ffe23d', 8, '#5a3a10'); line(ctx, [[-36, 36], [36, -36]], 12, '#5a3a10'); line(ctx, [[-36, -36], [36, 36]], 12, '#5a3a10'); ctx.restore();
  const lit = o.lit ?? 1, [n1, n2] = o.names || ['LEO', 'SELENE ARK'];
  ctx.save(); ctx.font = '96px Luckiest'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const row = (s1, yy, col) => { ctx.globalAlpha = 0.35 + 0.65 * lit; ctx.lineWidth = 12; ctx.strokeStyle = '#120a1c'; ctx.strokeText(s1, 0, yy); ctx.fillStyle = col; ctx.fillText(s1, 0, yy); };
  if (lit > 0) add(ctx, () => { glow(ctx, 0, -110, 400, 'rgba(255,226,61,0.5)', 0.5 * lit); glow(ctx, 0, 190, 400, 'rgba(255,226,61,0.5)', 0.5 * lit); });
  row(n1, -80, '#ffffff'); ctx.font = '64px Luckiest'; row('VS', 40, '#ffe23d'); ctx.font = '96px Luckiest'; row(n2, 180, '#ffffff');
  ctx.restore();
  if (o.sym > 0) { sigil(ctx, 400, 190, 46, 1, 'regina', t, { on: 1, a: o.sym, lw: 1.2 }); glowA(ctx, 400, 190, 120, 'rgba(170,70,255,0.9)', 0.8 * o.sym * (0.7 + 0.3 * Math.sin(t * 6))); }
  ctx.restore();
}

/** filo viola che tira (dalla mano/petto di Leo verso un punto lontano) */
export function thread(ctx, x0, y0, x1, y1, t, a = 1, seed = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.lineCap = 'round';
  for (let j = 0; j < 3; j++) {
    const p = new Path2D(); p.moveTo(x0, y0);
    for (let i = 1; i <= 20; i++) { const u = i / 20, w = Math.sin(u * 9 + t * 6 + j * 2 + seed) * 30 * Math.sin(u * Math.PI); p.lineTo(lerp(x0, x1, u) + w * 0.3, lerp(y0, y1, u) + w); }
    ctx.globalAlpha = a * (j ? 0.5 : 1); ctx.strokeStyle = '#140820'; ctx.lineWidth = 16 - j * 4; ctx.stroke(p);
    add(ctx, () => { ctx.strokeStyle = 'rgba(190,110,255,0.95)'; ctx.lineWidth = 6 - j * 1.5; ctx.stroke(p); });
  }
  ctx.restore();
}

// ------------------------------------------------------------------ schermata della scelta A/B (16:9)
export const DIV = (y) => 960 + (540 - y) * 0.07 + Math.sin(y * 0.03) * 10;
function panelPath(side) {
  const p = new Path2D(); p.moveTo(side < 0 ? -10 : 1930, -10);
  for (let y = -10; y <= 1090; y += 30) p.lineTo(DIV(y) + ((y / 30) % 2 ? 14 : -14), y);
  p.lineTo(side < 0 ? -10 : 1930, 1090); p.closePath(); return p;
}
/**
 * cfg: { E, K, T: {S1, T_A, T_B, T_COSA, T_SCRIVI}, portrait: () => bool, A: { draw(ctx, gt), title, sub, col, dark }, B: {...} }
 * A.draw / B.draw disegnano il contenuto del pannello in coordinate 16:9 (A nella zona x 0–900, B nella zona x 1020–1920: la versione verticale ritaglia quelle)
 */
export function choiceShot(cfg) {
  const { E, K, T, A, B } = cfg; const { cam, seg, screen, txt, talk, blinkAt } = E;
  function header(ctx, letter, x, title, sub, col, k, dark) {
    if (k <= 0) return;
    screen(ctx, () => {
      ctx.globalAlpha = clamp(k); const sc = easeBack(clamp(k * 1.2));
      ctx.save(); ctx.translate(x + 70, 110); ctx.scale(sc, sc);
      add(ctx, () => glow(ctx, 0, 0, 160, col.replace(')', ',0.7)').replace('rgb', 'rgba'), 0.8));
      flat(ctx, circle(0, 0, 66), dark, 8, '#fff'); txt(ctx, letter, 0, 30, { size: 92, fill: '#fff', lw: 10, shadow: false });
      ctx.restore();
      txt(ctx, title, x + 160, 132, { size: 62, align: 'left', fill: '#fff', lw: 12 });
      txt(ctx, sub, x + 160, 188, { size: 32, align: 'left', font: 'Fredoka', weight: 700, fill: '#ffe9b0', lw: 8 });
    });
  }
  return (ctx, gt) => {
    const fa = gt < T.T_B ? 1 : (gt < T.T_COSA ? 0.35 : 1), fb = gt < T.T_B ? 0.35 : 1;
    const pa = gt >= T.T_COSA ? 0.5 + 0.5 * Math.sin((gt - T.T_COSA) * 5) : 0, pb = gt >= T.T_COSA ? 0.5 + 0.5 * Math.sin((gt - T.T_COSA) * 5 + Math.PI) : 0;
    const open = easeOut(seg(gt, T.S1, T.S1 + 0.45));
    for (const [side, P, f, p, pc] of [[-1, A, fa, pa, 'rgba(150,70,255,'], [1, B, fb, pb, 'rgba(255,226,61,']]) {
      ctx.save(); ctx.translate(side * 260 * (1 - open), 0); ctx.clip(panelPath(side));
      ctx.save(); cam(ctx, 1.0 + 0.03 * Math.sin(gt * 0.5 + (side > 0 ? 1 : 0)), 960, 540, 0, 0, gt); P.draw(ctx, gt); ctx.restore();
      if (f < 1) { ctx.fillStyle = `rgba(8,4,18,${1 - f})`; ctx.fillRect(-300, 0, 2400, H); }
      if (p > 0) add(ctx, () => { ctx.fillStyle = `${P.pulse || pc}${(side < 0 ? 0.18 : 0.14) * p})`; ctx.fillRect(-300, 0, 2400, H); });
      ctx.restore();
    }
    if (cfg.portrait()) return;
    screen(ctx, () => { const p = new Path2D(); for (let y = -10; y <= 1090; y += 30) { const x = DIV(y) + ((y / 30) % 2 ? 14 : -14); y < 0 ? p.moveTo(x, y) : p.lineTo(x, y); }
      ctx.globalAlpha = open; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#140a24'; ctx.stroke(p); add(ctx, () => { ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(220,240,255,0.95)'; ctx.stroke(p); }); });
    header(ctx, 'A', 40, A.title, A.sub, A.col, seg(gt, T.T_A, T.T_A + 0.35) * (gt < T.T_B ? 1 : gt < T.T_COSA ? 0.55 : 1), A.dark);
    header(ctx, 'B', 1010, B.title, B.sub, B.col, seg(gt, T.T_B, T.T_B + 0.35), B.dark);
    screen(ctx, () => {
      const mx = 960, my = 640, r = 138, sc = easeBack(clamp(seg(gt, T.S1 + 0.1, T.S1 + 0.5) * 1.1));
      if (sc <= 0) return;
      ctx.translate(mx, my); ctx.scale(sc, sc); ctx.translate(-mx, -my);
      add(ctx, () => glow(ctx, mx, my, 260, 'rgba(120,220,255,0.6)', 0.7));
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.fillStyle = '#21163f'; ctx.fill(); ctx.clip();
      K.leo(ctx, mx, my + 20 + 564 * 0.62, 0.62, gt, { expr: 'determined', look: [0, 0], calamo: false, ...(cfg.medal || {}) });
      ctx.restore();
      ctx.lineWidth = 14; ctx.strokeStyle = '#140a24'; ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.stroke();
      ctx.lineWidth = 6; ctx.strokeStyle = '#8fe4ff'; ctx.stroke();
    });
    const kc = seg(gt, T.T_SCRIVI, T.T_SCRIVI + 0.35);
    if (kc > 0) screen(ctx, () => {
      const wob = 1 + 0.03 * Math.sin(gt * 6);
      ctx.save(); ctx.translate(960, 870); ctx.rotate(-0.02); ctx.scale(easeBack(kc) * wob, easeBack(kc) * wob);
      flat(ctx, rrect(-520, -66, 1040, 104, 52), '#140a24', 8, '#ffe23d');
      ctx.font = '62px Luckiest'; ctx.lineJoin = 'round';
      const parts = [['SCRIVI ', '#fff'], ['A', '#d6a8ff'], [' O ', '#fff'], ['B', '#ffe23d'], [' NEI COMMENTI!', '#fff']];
      const wsum = parts.reduce((a, [s]) => a + ctx.measureText(s).width, 0); let x = -wsum / 2; ctx.textAlign = 'left';
      for (const [s, c] of parts) { ctx.fillStyle = c; ctx.fillText(s, x, 8); x += ctx.measureText(s).width; }
      ctx.restore();
    });
    screen(ctx, () => { const g = ctx.createLinearGradient(0, 930, 0, 1080); g.addColorStop(0, 'rgba(8,4,18,0)'); g.addColorStop(1, 'rgba(8,4,18,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 930, W, 150); });
  };
}
export { TAU, clamp, lerp, smooth, easeOut, easeBack, rng, flat, tone, circle, rrect, blob, line, curve, glow, sparkle, ellipse, drawLeo };
