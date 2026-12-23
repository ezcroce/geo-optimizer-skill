// Oggetti di scena: penna, cartoncino del nome, tazza fumante, i due disegni della scena 5, filo di luce.
import { OUT, TAU, tone, flat, ellipse, circle, rrect, blob, line, curve, clamp, lerp, glow, sparkle, rng } from './draw.js';
import { SHADOW } from './characters.js';

/** penna (punta in (x,y)); ink = colore del corpo */
export function pen(ctx, x, y, s = 1, rot = -0.6, body = '#5a7bff', ghost = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (ghost) glow(ctx, 0, -110, 160, 'rgba(255,255,255,0.8)', ghost);
  tone(ctx, rrect(-14, -230, 28, 190, 12), body, '#3a5bd0', 6, 0, 5);
  tone(ctx, blob([[-14, -42], [14, -42], [3, -4], [-3, -4]], 0.2), '#e8e8f0', '#c0c0d0', 0, 0, 5);
  flat(ctx, circle(0, -3, 3.5), OUT, 0);
  tone(ctx, rrect(-16, -250, 32, 36, 10), '#2a2f6a', '#1a1f50', 0, 0, 5);
  line(ctx, [[14, -240], [20, -170]], 6, '#c0c0d0');
  ctx.restore();
}
/** cartoncino bianco per il nome; text scritto fino a k (0..1) in grafia */
export function nameCard(ctx, x, y, s = 1, rot = 0, text = '', k = 0, glowK = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (glowK) glow(ctx, 0, 0, 260, 'rgba(170,225,255,0.9)', glowK);
  ctx.fillStyle = 'rgba(30,20,60,0.25)'; ctx.fill(rrect(-118, -68, 240, 150, 14));
  tone(ctx, rrect(-120, -75, 240, 150, 14), '#ffffff', '#e6ecf6', 0, -8, 5);
  for (let i = 0; i < 2; i++) line(ctx, [[-90, -10 + i * 46], [90, -10 + i * 46]], 3, '#bcd0ec');
  if (text && k > 0) {
    const n = Math.ceil(text.length * clamp(k));
    ctx.font = '700 64px Caveat'; ctx.textAlign = 'center'; ctx.fillStyle = '#2a3a8a'; ctx.fillText(text.slice(0, n), 0, 24);
  }
  ctx.restore();
}
/** tazza fumante */
export function cup(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(80,30,20,0.25)'; ctx.fill(ellipse(0, 6, 110, 22));
  tone(ctx, ellipse(0, 0, 100, 20), '#fff6ee', '#e8dccc', 0, 0, 5);
  ctx.lineWidth = 16; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(70, -60, 30, -1.2, 1.2); ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#ff8f6e'; ctx.stroke();
  tone(ctx, blob([[-60, -110], [60, -110], [52, -14], [0, -6], [-52, -14]], 0.4), '#ff8f6e', '#e06f50', 10, 0, 6);
  flat(ctx, ellipse(0, -110, 60, 14), '#8a4a2a', 5);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(circle(-20, -60, 10)); ctx.fill(circle(16, -50, 8));
  // vapore
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.45 + i / 3) % 1, x0 = -26 + i * 26;
    ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.7; ctx.beginPath();
    for (let k = 0; k <= 12; k++) { const yy = -130 - k * 14 - ph * 80, xx = x0 + Math.sin(k * 0.7 + t * 2 + i) * 14; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
/** filo di luce dorato ondulato tra due punti */
export function lightThread(ctx, ax, ay, bx, by, t, a = 1, w = 10, k = 1) {
  if (a <= 0 || k <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
  const N = 30, pts = [];
  for (let i = 0; i <= N * k; i++) { const u = i / N; const nx = -(by - ay), ny = bx - ax, L = Math.hypot(nx, ny) || 1; const wv = Math.sin(u * 12 - t * 6) * 10 * Math.sin(u * Math.PI); pts.push([lerp(ax, bx, u) + nx / L * wv, lerp(ay, by, u) + ny / L * wv]); }
  const path = () => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
  ctx.globalCompositeOperation = 'lighter';
  path(); ctx.lineWidth = w * 4; ctx.strokeStyle = 'rgba(255,190,70,0.25)'; ctx.stroke();
  path(); ctx.lineWidth = w * 1.8; ctx.strokeStyle = 'rgba(255,210,100,0.6)'; ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  path(); ctx.lineWidth = w * 0.7; ctx.strokeStyle = '#fff6c8'; ctx.stroke();
  for (let i = 0; i < 6; i++) { const p = pts[Math.floor(((t * 0.8 + i / 6) % 1) * (pts.length - 1))]; if (p) sparkle(ctx, p[0], p[1], 12, '#fff2a0', 0.9); }
  ctx.restore();
}
/** figurina "a pastello" di Leo (per i disegni) */
function crayonKid(ctx, x, y, s, black, eyes = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const body = black ? SHADOW : '#ffc93a', skin = black ? SHADOW : '#ffd9bd', legs = black ? SHADOW : '#3f63b8';
  line(ctx, [[-14, -10], [-18, 60]], 16, legs); line(ctx, [[14, -10], [18, 60]], 16, legs);
  flat(ctx, rrect(-34, -80, 68, 80, 18), body, 4); line(ctx, [[-34, -64], [-60, -20]], 14, body); line(ctx, [[34, -64], [60, -20]], 14, body);
  flat(ctx, circle(0, -118, 38), skin, 4);
  if (black) { if (eyes) { ctx.fillStyle = '#fff'; ctx.fill(ellipse(-13, -120, 8, 5)); ctx.fill(ellipse(13, -120, 8, 5)); } }
  else { ctx.fillStyle = OUT; ctx.fill(circle(-12, -120, 4)); ctx.fill(circle(12, -120, 4)); curve(ctx, -10, -102, 0, -94, 10, -102, 3); }
  line(ctx, [[-24, -150], [-14, -170], [-4, -152], [8, -172], [20, -150]], 7, black ? SHADOW : '#26222e');
  ctx.restore();
}
/** cartoncino disegnato a mano (scena 5). kind 'A' = lanterna + filo di luce ; 'B' = nome + ombra libera. anim 0..1 */
export function choiceDrawing(ctx, x, y, w, h, rot, kind, t, anim = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(70,25,10,0.3)'; ctx.fill(rrect(-w / 2 + 12, -h / 2 + 16, w, h, 16));
  tone(ctx, rrect(-w / 2, -h / 2, w, h, 16), '#fffaf0', '#efe4d0', 0, -10, 6);
  ctx.save(); ctx.clip(rrect(-w / 2, -h / 2, w, h, 16));
  const s = w / 420;
  ctx.scale(s, s);
  if (kind === 'A') {
    ctx.fillStyle = 'rgba(255,214,90,0.28)'; ctx.fill(circle(0, -40, 230));
    crayonKid(ctx, -90, 150, 1, false); crayonKid(ctx, 90, 150, 1, true);
    // lanterna disegnata
    ctx.save(); ctx.translate(0, -170); line(ctx, [[-30, -40], [0, -60], [30, -40]], 5, '#b8862a'); flat(ctx, rrect(-34, -40, 68, 90, 10), '#ffe08a', 5); flat(ctx, ellipse(0, 5, 10, 18), '#ffa53a', 0); flat(ctx, rrect(-44, 48, 88, 20, 6), '#e0ad44', 4);
    glow(ctx, 0, 0, 140, 'rgba(255,200,80,0.8)', 0.6 + 0.3 * Math.sin(t * 4)); ctx.restore();
    // filo di luce che lega i piedi
    lightThread(ctx, -72, 208, 72, 208, t, 1, 6, anim); lightThread(ctx, 0, -110, -60, 200, t, 0.6, 4, anim); lightThread(ctx, 0, -110, 60, 200, t, 0.6, 4, anim);
    ctx.font = '700 64px Caveat'; ctx.textAlign = 'center'; ctx.fillStyle = '#c08a10'; ctx.fillText('la luce', 0, 300);
  } else {
    ctx.fillStyle = 'rgba(150,215,255,0.3)'; ctx.fill(circle(0, -40, 230));
    // sole
    ctx.fillStyle = '#ffd34d'; ctx.fill(circle(150, -230, 34));
    crayonKid(ctx, -110, 150, 1, false);
    // cartoncino col nome
    ctx.save(); ctx.translate(-40, -150); ctx.rotate(-0.12); flat(ctx, rrect(-70, -40, 140, 80, 8), '#ffffff', 5); line(ctx, [[-50, 10], [50, 10]], 3, '#bcd0ec'); ctx.font = '700 46px Caveat'; ctx.textAlign = 'center'; ctx.fillStyle = '#2a3a8a'; ctx.fillText('...?', 0, 4); ctx.restore();
    // ombra libera che salta via, con stelline
    const jy = -Math.abs(Math.sin(t * 3)) * 30 * anim;
    crayonKid(ctx, 110, 150 + jy, 1, true);
    for (let i = 0; i < 4; i++) sparkle(ctx, 60 + i * 34, 0 - i * 26 + jy, 12, '#7fd0ff', 0.9 * anim);
    ctx.font = '700 64px Caveat'; ctx.textAlign = 'center'; ctx.fillStyle = '#2a7ac0'; ctx.fillText('un nome', 0, 300);
  }
  ctx.restore();
  ctx.restore();
}
