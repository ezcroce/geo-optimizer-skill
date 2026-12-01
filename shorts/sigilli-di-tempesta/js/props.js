// Props di "Cenere e Stelle": la Scintilla (fiammella), il cannocchiale di luce di Vexar, corone d'esplosione.
import { TAU, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow, lerp, noise1 } from './draw.js';

/** fiammella di Scintilla: col, colS due toni; cenere=true per la Scintilla Grigia */
export function sparkFlame(ctx, x, y, s, col, colS, t, o = {}) {
  const flick = noise1(t * 9) * 0.16, flick2 = noise1(t * 9 + 5) * 0.1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.glow !== 0) glow(ctx, 0, -18, 120 * (o.glowK || 1), o.glowCol || 'rgba(255,255,255,0.5)', 0.9);
  const body = blob([[-24, 20], [-30, -10], [-12 + flick * 30, -58], [4 + flick2 * 24, -92], [20 + flick * 26, -40], [28, 4], [10, 22]], 0.4);
  tone(ctx, body, col, colS, 0, 9, 5);
  // nucleo chiaro
  ctx.save(); ctx.globalAlpha = 0.85;
  flat(ctx, blob([[-10, 12], [-13, -12], [-2 + flick * 20, -44], [10 + flick * 18, -16], [12, 10]], 0.4), '#fff', 0);
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const a = t * 2.4 + i * 2.1, r = 26 + (Math.sin(t * 3 + i) * 0.5 + 0.5) * 26;
    sparkle(ctx, Math.cos(a) * 24, -30 + Math.sin(a) * 30 - i * 12, 7, col, 0.8);
    void r;
  }
  ctx.restore();
}
/** cannocchiale di luce (Vexar) */
export function lightTelescope(ctx, x, y, s, ang, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  glow(ctx, 0, 0, 220, 'rgba(255,216,110,0.6)', 0.85);
  tone(ctx, blob([[-90, -26], [90, -20], [90, 20], [-90, 26]], 0.3), '#ffd84d', '#d8a840', 0, 8, 6);
  tone(ctx, rrect(-120, -34, 46, 68, 14), '#f2cf6a', '#d8a840', 0, 6);
  glow(ctx, -120, 0, 90, 'rgba(255,240,180,0.9)', 0.9);
  for (let i = 0; i < 3; i++) sparkle(ctx, -130 - i * 26, Math.sin(t * 3 + i) * 16, 12, '#ffe9a0', 0.7);
  ctx.restore();
}
/** onda d'urto a corona (esplosione Cenere) — disegnata anche come anello concentrico */
export function shockRing(ctx, x, y, r, a, col = '#c9cbd4') {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.lineWidth = 10; ctx.strokeStyle = col;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(x, y, r * 0.92, 0, TAU); ctx.stroke();
  ctx.restore();
}
/** fumo grigio-che-cenere in dissolvenza (bestia che si dissolve) */
export function dissolve(ctx, x, y, r, t, a = 1) {
  if (a <= 0) return;
  const R = Math.sin(t * 12.9898) * 43758.5453; void R;
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * TAU + noise1(t * 1.5 + i) * 0.4;
    const ph = ((i * 0.13 + t * 0.35) % 1);
    const rr = r * (0.3 + ph * 0.9);
    const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr - ph * r * 0.7;
    ctx.globalAlpha = a * (1 - ph) * 0.7;
    ctx.fillStyle = i % 3 ? '#cfd3e0' : '#b48cff';
    ctx.beginPath(); ctx.arc(px, py, 5 + (1 - ph) * 12, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
