// Oggetti di scena della Parte 2: avviso della foto, polaroid, lampadina-idea, macchina fotografica, portale, sussurri, ombra di gatto.
import { OUT, TAU, tone, flat, ellipse, circle, rrect, blob, line, curve, clamp, lerp, glow, sparkle, rng, easeBack, easeOut } from './draw.js';
import { SHADOW, drawCat } from './characters.js';

/** foglio di avviso della scuola: "Domani ore 10:00 FOTO DI CLASSE in cortile"; k = cerchio rosso attorno all'orario */
export function schoolNote(ctx, x, y, s, rot, t, k = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(40,20,40,0.25)'; ctx.fill(rrect(-262, -332, 540, 680, 14));
  tone(ctx, rrect(-270, -340, 540, 680, 14), '#fffdf4', '#efe8d6', 0, -8, 6);
  for (let i = 0; i < 11; i++) line(ctx, [[-230, -210 + i * 50], [230, -210 + i * 50]], 2.5, '#c8daf0');
  line(ctx, [[-200, -330], [-200, 330]], 3, '#ffb0b0');
  ctx.fillStyle = '#e04a5a'; ctx.font = '62px Luckiest'; ctx.textAlign = 'center'; ctx.fillText('AVVISO', 0, -250);
  ctx.fillStyle = '#2a3a8a'; ctx.font = '700 64px Caveat';
  ctx.fillText('Domani alle', 0, -140); ctx.font = '700 104px Caveat'; ctx.fillText('10:00', 0, -30);
  ctx.font = '74px Luckiest'; ctx.fillStyle = '#ff8a3d'; ctx.fillText('FOTO', 0, 80); ctx.fillText('DI CLASSE', 0, 160);
  ctx.fillStyle = '#2a3a8a'; ctx.font = '700 60px Caveat'; ctx.fillText('in cortile, al sole!', 0, 250);
  // sole disegnato
  ctx.fillStyle = '#ffcf3a'; ctx.fill(circle(190, 245, 22)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(ctx, [[190 + Math.cos(a) * 30, 245 + Math.sin(a) * 30], [190 + Math.cos(a) * 42, 245 + Math.sin(a) * 42]], 5, '#ffcf3a'); }
  if (k > 0) { ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = '#e8303f'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, -58, 170, 82, -0.05, -0.6, -0.6 + TAU * 1.05 * clamp(k)); ctx.stroke(); ctx.restore(); }
  // scotch
  ctx.fillStyle = 'rgba(255,255,240,0.75)'; ctx.save(); ctx.rotate(-0.06); ctx.fillRect(-60, -362, 120, 40); ctx.restore();
  ctx.restore();
}
/** polaroid: content(ctx) disegnato dentro l'area foto (−200..200, −200..200) */
export function polaroid(ctx, x, y, s, rot, content, cap = '') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,10,30,0.3)'; ctx.fill(rrect(-232, -222, 480, 560, 10));
  tone(ctx, rrect(-240, -240, 480, 560, 10), '#ffffff', '#ece8f0', 0, -8, 6);
  ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 400); ctx.clip(); content(ctx); ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.strokeRect(-200, -200, 400, 400);
  if (cap) { ctx.fillStyle = '#2a3a8a'; ctx.font = '700 56px Caveat'; ctx.textAlign = 'center'; ctx.fillText(cap, 0, 270); }
  ctx.restore();
}
/** lampadina dell'idea che si accende */
export function bulb(ctx, x, y, s, k, t) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * easeBack(k), s * easeBack(k)); ctx.rotate(Math.sin(t * 3) * 0.08);
  glow(ctx, 0, -10, 200, 'rgba(255,230,120,0.95)', k);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t; line(ctx, [[Math.cos(a) * 80, -10 + Math.sin(a) * 80], [Math.cos(a) * 106, -10 + Math.sin(a) * 106]], 9, '#ffe066'); }
  tone(ctx, blob([[-52, -40], [0, -78], [52, -40], [40, 14], [22, 40], [-22, 40], [-40, 14]], 0.7), '#fff3a0', '#ffd84a', 6, 0, 6);
  tone(ctx, rrect(-24, 40, 48, 36, 8), '#b8bfd0', '#98a0b4', 0, -4, 5); line(ctx, [[-24, 52], [24, 52]], 4); line(ctx, [[-24, 64], [24, 64]], 4);
  curve(ctx, -14, 20, 0, -18, 14, 20, 4, '#e0a020');
  ctx.restore();
}
/** macchina fotografica su treppiede (fotografo della scuola) */
export function tripodCamera(ctx, x, y, s, flash = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [dx, a] of [[-150, -0.25], [150, 0.25], [0, 0]]) line(ctx, [[0, -360], [dx, 0]], 18, '#4a4a5a');
  tone(ctx, rrect(-170, -560, 340, 210, 30), '#3a3a4a', '#2a2a36', 0, -10, 6);
  tone(ctx, rrect(-120, -600, 120, 50, 12), '#3a3a4a', '#2a2a36', 0, -6, 5);
  tone(ctx, circle(0, -455, 80), '#5a5a6a', '#4a4a5a', 0, 0, 6); flat(ctx, circle(0, -455, 54), '#1a1a28', 5); ctx.fillStyle = 'rgba(160,200,255,0.6)'; ctx.fill(circle(-16, -470, 16));
  flat(ctx, rrect(90, -540, 50, 30, 8), flash > 0 ? '#ffffff' : '#dfe6f0', 4);
  if (flash > 0) glow(ctx, 115, -525, 600, 'rgba(255,255,255,1)', flash);
  ctx.restore();
}
/** portale viola verso il mondo delle ombre */
export function portal(ctx, x, y, rx, ry, t, k = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(easeOut(k), easeOut(k));
  glow(ctx, 0, 0, rx * 2.2, 'rgba(170,120,255,0.8)', k);
  const p = ellipse(0, 0, rx, ry);
  ctx.save(); ctx.clip(p);
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, Math.max(rx, ry)); g.addColorStop(0, '#120a30'); g.addColorStop(0.6, '#3a1f72'); g.addColorStop(1, '#8a5ad0'); ctx.fillStyle = g; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
  ctx.strokeStyle = 'rgba(220,200,255,0.35)'; ctx.lineWidth = 6;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); for (let a = 0; a < TAU * 1.5; a += 0.1) { const r = (a / (TAU * 1.5)) * Math.max(rx, ry); ctx.lineTo(Math.cos(a + t * 1.2 + i * 1.25) * r * rx / ry, Math.sin(a + t * 1.2 + i * 1.25) * r); } ctx.stroke(); }
  const R = rng(4); for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * Math.sin(t * 3 + i)})`; ctx.fill(circle((R() - 0.5) * rx * 1.8, (R() - 0.5) * ry * 1.8, 2 + R() * 3)); }
  ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = '#e8dcff'; ctx.stroke(p); ctx.lineWidth = 4; ctx.strokeStyle = '#b48cff'; ctx.stroke(ellipse(0, 0, rx + 12, ry + 12));
  for (let i = 0; i < 6; i++) { const a = t * 0.8 + i / 6 * TAU; sparkle(ctx, Math.cos(a) * (rx + 26), Math.sin(a) * (ry + 26), 16, '#e8dcff', 0.8); }
  ctx.restore();
}
/** sussurro: archetti morbidi che escono da (x,y) verso dir (+1 destra / -1 sinistra) */
export function whisper(ctx, x, y, t, k, dir = 1, col = '#cfd8ff') {
  if (k <= 0.05) return;
  ctx.save(); ctx.globalAlpha = clamp(k) * 0.7; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const r = 30 + ((t * 70 + i * 30) % 90); ctx.globalAlpha = clamp(k) * 0.7 * (1 - r / 120); ctx.beginPath(); ctx.arc(x, y, r, dir > 0 ? -0.6 : Math.PI - 0.6, dir > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
  ctx.restore();
}
/** silhouette generica: disegna fn su un buffer e la riempie di nero ombra (+ occhi a cura del chiamante) */
let SB = null, SBX = null;
export function silhouette(ctx, fn, w = 900, h = 900, ox = 450, oy = 860, col = SHADOW) {
  if (!SB) { SB = document.createElement('canvas'); SB.width = 1200; SB.height = 1200; SBX = SB.getContext('2d'); }
  const c = SBX; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1200, 1200);
  c.save(); c.translate(ox, oy); fn(c); c.restore();
  c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, 1200, 1200); c.globalCompositeOperation = 'source-over';
  ctx.drawImage(SB, -ox, -oy);
}
/** ombra di gatto con occhi bianchi (abitante del mondo delle ombre) */
export function shadowCat(ctx, x, y, s, t, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), s);
  silhouette(ctx, (c) => drawCat(c, 0, 0, 1, { t, blink: 0 }));
  ctx.fillStyle = '#fff';
  for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * 38, -204 + Math.sin(t * 2.4) * 2); ctx.rotate(q * 0.2); const a = new Path2D(); a.moveTo(-20, 0); a.quadraticCurveTo(0, -22, 20, 0); a.quadraticCurveTo(0, 15, -20, 0); glow(ctx, 0, 0, 50, 'rgba(255,255,255,0.4)', 0.5); ctx.fill(a); ctx.restore(); }
  ctx.restore();
}
/** uccellino-ombra che vola */
export function shadowBird(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const f = Math.sin(t * 10) * 0.6;
  ctx.fillStyle = SHADOW; ctx.fill(ellipse(0, 0, 40, 26));
  for (const q of [-1, 1]) { ctx.save(); ctx.rotate(q * f); ctx.fill(blob([[0, -6], [q * 90, -40], [q * 70, 6]], 0.3)); ctx.restore(); }
  ctx.fill(circle(34, -14, 20)); ctx.fill(blob([[50, -18], [74, -10], [50, -6]], 0.1));
  ctx.fillStyle = '#fff'; ctx.fill(ellipse(40, -18, 7, 4.5, 0.2));
  ctx.restore();
}
