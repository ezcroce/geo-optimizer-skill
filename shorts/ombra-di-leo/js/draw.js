// Utilità di disegno: forme con ombra a due toni e contorno morbido, curve, easing.
export const OUT = '#3b2530';          // colore del contorno (marrone-prugna, più morbido del nero)
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const easeIn = (k) => Math.pow(clamp(k), 3);
export const easeInOut = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const easeBack = (k) => { k = clamp(k); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
/** rumore deterministico liscio 1D (per tremolii e movimenti "vivi") */
export function noise1(x) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  const h = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  return lerp(h(i), h(i + 1), u) * 2 - 1;
}
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/**
 * Forma a due toni: riempie `path` con `base`, poi dentro la forma disegna l'ombra (`shade`) come la stessa
 * forma spostata di (dx, dy) "sottratta" (ombra a mezzaluna sul lato opposto alla luce), infine il contorno.
 */
/** stile "3D morbido" (versione verticale di Sigilli): ombre sfumate, luce di bordo, contorni sottili e trasparenti */
export const STYLE = { soft: false };
export function setSoft(v) { STYLE.soft = !!v; }
const SOFT_OUT = 'rgba(45,22,34,0.42)';
function softTone(ctx, path, base, shade, dx, dy, lw) {
  ctx.fillStyle = base; ctx.fill(path);
  if (!dx && !dy) { dx = Math.max(3, lw) * 1.1; dy = Math.max(3, lw) * 1.6; }
  const d = Math.hypot(dx, dy);
  ctx.save(); ctx.clip(path); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // ombra sfumata (niente ctx.filter: con il raster software di Chromium fa sparire il resto del disegno):
  // 4 tratti sovrapposti sempre più larghi lungo il bordo spostato → gradiente morbido sul lato in ombra
  ctx.save(); ctx.translate(-dx * 1.6, -dy * 1.6); ctx.strokeStyle = shade; ctx.globalAlpha = 0.25;
  for (const k of [4.6, 3.4, 2.3, 1.3]) { ctx.lineWidth = d * k; ctx.stroke(path); }
  ctx.restore();
  // luce di bordo calda sul lato illuminato
  ctx.save(); ctx.translate(dx * 0.9, dy * 0.9); ctx.strokeStyle = '#fff4e2'; ctx.globalAlpha = 0.17;
  for (const k of [1.4, 0.7]) { ctx.lineWidth = d * k; ctx.stroke(path); }
  ctx.restore();
  ctx.restore();
  if (lw > 0) { ctx.lineWidth = lw * 0.5; ctx.strokeStyle = SOFT_OUT; ctx.stroke(path); }
}
export function tone(ctx, path, base, shade, dx = 0, dy = 0, lw = 6, outline = OUT) {
  if (STYLE.soft) return softTone(ctx, path, base, shade, dx, dy, outline === OUT ? lw : lw * 0.8);
  ctx.fillStyle = shade; ctx.fill(path);
  if (dx || dy) {
    ctx.save(); ctx.clip(path);
    ctx.translate(-dx, -dy); ctx.fillStyle = base; ctx.fill(path);
    ctx.restore();
  } else { ctx.fillStyle = base; ctx.fill(path); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(path); }
}
/** come tone() ma per forme fatte di più cerchi uniti: contorno solo esterno (niente archi interni) */
export function toneU(ctx, path, base, shade, dx = 0, dy = 0, lw = 6, outline = OUT) {
  if (lw > 0) { ctx.lineWidth = STYLE.soft ? lw : lw * 2; ctx.strokeStyle = STYLE.soft ? SOFT_OUT : outline; ctx.lineJoin = 'round'; ctx.stroke(path); }
  tone(ctx, path, base, shade, dx, dy, 0);
}
const _dk = {};
/** colore più scuro e un po' più caldo/saturo (per l'ombra morbida delle forme piatte) */
function darker(c) {
  if (_dk[c] !== undefined) return _dk[c];
  let r, g, b, m = /^#([0-9a-f]{6})$/i.exec(c);
  if (m) { const n = parseInt(m[1], 16); r = n >> 16; g = (n >> 8) & 255; b = n & 255; }
  else if ((m = /^#([0-9a-f]{3})$/i.exec(c))) { r = parseInt(m[1][0] + m[1][0], 16); g = parseInt(m[1][1] + m[1][1], 16); b = parseInt(m[1][2] + m[1][2], 16); }
  else if ((m = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(c))) { r = +m[1]; g = +m[2]; b = +m[3]; }
  else return (_dk[c] = null);
  const f = 0.74; return (_dk[c] = `rgb(${Math.round(r * f + 18)},${Math.round(g * f * 0.93)},${Math.round(b * f * 0.9 + 10)})`);
}
export function flat(ctx, path, fill, lw = 6, outline = OUT) {
  // stile morbido: anche le forme piatte "solide" (con contorno) prendono volume
  if (STYLE.soft && lw > 0 && outline === OUT && typeof fill === 'string') { const d = darker(fill); if (d) return softTone(ctx, path, fill, d, lw * 1.5, lw * 2.2, lw); }
  ctx.fillStyle = fill; ctx.fill(path);
  if (lw > 0) { const so = STYLE.soft && outline === OUT; ctx.lineWidth = so ? lw * 0.5 : lw; ctx.strokeStyle = so ? SOFT_OUT : outline; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(path); }
}
export function ellipse(cx, cy, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); return p; }
export function circle(cx, cy, r) { return ellipse(cx, cy, r, r); }
export function rrect(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
/** poligono morbido passante per i punti (curva chiusa di Catmull-Rom) */
export function blob(pts, tension = 0.5) {
  const p = new Path2D(), n = pts.length;
  const P = (i) => pts[(i + n) % n];
  p.moveTo(P(0)[0], P(0)[1]);
  for (let i = 0; i < n; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const t = tension / 3;
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t, p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t, p2[0], p2[1]);
  }
  p.closePath();
  return p;
}
/** contorno "peloso" a festoni attorno a un'ellisse (per Briciola) */
export function fluffy(cx, cy, rx, ry, n = 14, bump = 0.12, phase = 0) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = phase + i / (n * 2) * TAU, k = i % 2 ? 1 + bump : 1 - bump * 0.2;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return blob(pts, 0.9);
}
/** tubo (braccio/gamba) da A a B con spessore w, estremità tonde */
export function limb(ax, ay, bx, by, w) {
  const a = Math.atan2(by - ay, bx - ax), r = w / 2, H = Math.PI / 2;
  const p = new Path2D();
  p.moveTo(ax + Math.cos(a - H) * r, ay + Math.sin(a - H) * r);
  p.lineTo(bx + Math.cos(a - H) * r, by + Math.sin(a - H) * r);
  p.arc(bx, by, r, a - H, a + H, false);
  p.lineTo(ax + Math.cos(a + H) * r, ay + Math.sin(a + H) * r);
  p.arc(ax, ay, r, a + H, a + 3 * H, false);
  p.closePath();
  return p;
}
export function line(ctx, pts, lw = 6, col = OUT) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
export function curve(ctx, x0, y0, cx, cy, x1, y1, lw = 6, col = OUT) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
}
/** stella a 4 punte (scintilla) */
export function sparkle(ctx, x, y, r, col = '#ffe27a', a = 1) {
  if (r <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r, ang = i / 8 * TAU - Math.PI / 2; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}
/** alone morbido (luce) */
export function glow(ctx, x, y, r, col, a = 1) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
