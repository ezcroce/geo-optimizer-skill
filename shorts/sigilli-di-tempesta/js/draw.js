// Utilità di disegno di "Cenere e Stelle": forme a due toni (cel shading), contorni spessi,
// texture ad acquerello, speed lines, particelle e stelle. Coordinate: origini ai piedi dei personaggi.
export const OUT = '#221529';          // contorno (prugna scurissima)
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const easeIn = (k) => Math.pow(clamp(k), 3);
export const easeInOut = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const easeBack = (k) => { k = clamp(k); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const easeElastic = (k) => { k = clamp(k); if (k === 0 || k === 1) return k; return Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (TAU / 3)) + 1; };

/** rumore deterministico liscio 1D */
export function noise1(x) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  const h = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  return lerp(h(i), h(i + 1), u) * 2 - 1;
}
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/**
 * Forma a due toni: riempie `path` con `shade`, poi dentro la forma ridisegna con `base` spostato di (dx,dy)
 * (ombra a mezzaluna), infine il contorno spesso. dx/dy = direzione della luce.
 */
export function tone(ctx, path, base, shade, dx = 0, dy = 0, lw = 6, outline = OUT) {
  ctx.fillStyle = shade; ctx.fill(path);
  if (dx || dy) {
    ctx.save(); ctx.clip(path);
    ctx.translate(-dx, -dy); ctx.fillStyle = base; ctx.fill(path);
    ctx.restore();
  } else { ctx.fillStyle = base; ctx.fill(path); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(path); }
}
/** tone() per forme di cerchi uniti: contorno doppio (solo esterno visibile) */
export function toneU(ctx, path, base, shade, dx = 0, dy = 0, lw = 6, outline = OUT) {
  if (lw > 0) { ctx.lineWidth = lw * 2; ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.stroke(path); }
  tone(ctx, path, base, shade, dx, dy, 0);
}
export function flat(ctx, path, fill, lw = 6, outline = OUT) {
  ctx.fillStyle = fill; ctx.fill(path);
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = outline; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(path); }
}
export function ellipse(cx, cy, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); return p; }
export function circle(cx, cy, r) { return ellipse(cx, cy, r, r); }
export function rrect(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
/** poligono morbido passante per i punti (Catmull-Rom chiusa) */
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
/** contorno "fluffy" a festoni attorno a un'ellisse (corpi nuvolosi) */
export function fluffy(cx, cy, rx, ry, n = 14, bump = 0.12, phase = 0) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = phase + i / (n * 2) * TAU, k = i % 2 ? 1 + bump : 1 - bump * 0.2;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return blob(pts, 0.9);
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

// ------------------------------------------------------------------ luce e particelle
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
/** alone morbido (luce additiva) */
export function glow(ctx, x, y, r, col, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
/** particella a scia di colore: piccolo cometa con coda */
export function comet(ctx, x, y, dx, dy, r, col, a = 1) {
  if (a <= 0) return;
  const len = 2.2, nx = dx, ny = dy, n = Math.hypot(nx, ny) || 1;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(x, y, x - nx / n * r * len, y - ny / n * r * len);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = r * 1.1;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - nx / n * r * len, y - ny / n * r * len); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, TAU); ctx.fill();
  ctx.restore();
}
/** palla di luce con alone (per le Scintille) */
export function ember(ctx, x, y, r, col, a = 1) {
  glow(ctx, x, y, r * 4, col, a * 0.85);
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.fill(circle(x, y, r)); ctx.restore();
  ctx.save(); ctx.globalAlpha *= a * 0.9; ctx.fillStyle = '#fff'; ctx.fill(circle(x - r * 0.2, y - r * 0.25, r * 0.45)); ctx.restore();
}

// ------------------------------------------------------------------ stile anime
/** speed lines radiali (centro cx,cy; buco interno, tratti con spaziatura irregolare) */
export function speedlines(ctx, cx, cy, inner, outer, n, t, col = 'rgba(20,10,30,0.85)', a = 1, w = 7) {
  if (a <= 0) return;
  const R = rng(1234);
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ang = (i + 0.5) / n * TAU + R() * 0.02 + Math.sin(t * 3 + i) * 0.004;
    const r0 = inner + R() * (outer - inner) * 0.18, r1 = outer;
    ctx.lineWidth = w * (0.5 + R() * 0.8);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }
  ctx.restore();
}
/** speed lines orizzontali/verticali di scorrimento (per corse e voli) */
export function dashlines(ctx, w, h, n, t, col = 'rgba(255,255,255,0.5)', speed = 1, vertical = false, a = 1) {
  if (a <= 0) return;
  const R = rng(99);
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const p = ((R() + t * speed * (0.5 + R())) % 1);
    const off = R() * (vertical ? w : h), len = (0.08 + R() * 0.2) * (vertical ? h : w);
    ctx.lineWidth = 3 + R() * 6;
    ctx.beginPath();
    if (vertical) { const x = off; ctx.moveTo(x, p * (h + len) - len); ctx.lineTo(x, p * (h + len)); }
    else { const y = off; ctx.moveTo(p * (w + len) - len, y); ctx.lineTo(p * (w + len), y); }
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ acquerello
/** macchia morbida di colore (lavaggio acquerello) */
export function wash(ctx, x, y, r, col, a = 0.2) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, col); g.addColorStop(0.72, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
/** campo di macchie: texture pittorica deterministica su una bbox */
export function blotches(ctx, x0, y0, w, h, seed, col, a = 0.08, n = 24, rmin = 60, rmax = 220) {
  const R = rng(seed);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * w, y = y0 + R() * h, r = rmin + R() * (rmax - rmin);
    wash(ctx, x, y, r, col, a * (0.5 + R() * 0.8));
  }
  ctx.restore();
}
/** nuvola dipinta: gruppi di lavaggi sovrapposti */
export function paintedCloud(ctx, x, y, s, colTop, colBot, a = 0.5) {
  const puffs = [[0, 0, 1], [-0.8, 0.18, 0.75], [0.85, 0.22, 0.7], [-0.4, -0.25, 0.8], [0.45, -0.2, 0.72], [0, 0.3, 0.9]];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * 0.72);
  for (const [px, py, pr] of puffs) {
    const g = ctx.createLinearGradient(0, py * 60 - 60, 0, py * 60 + 60);
    g.addColorStop(0, colTop); g.addColorStop(1, colBot);
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px * 120, py * 90, pr * 95, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
/** onda coronale (l'esplosione della Cenere) */
export function crownWave(ctx, x, y, r, a = 1, col = '#c9cbd4', step = 12) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const p = new Path2D();
  for (let i = 0; i <= step * 2; i++) {
    const ang = i / (step * 2) * TAU - Math.PI / 2;
    const rr = i % 2 ? r : r * 0.78;
    const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr;
    if (i === 0) p.moveTo(px, py); else p.lineTo(px, py);
  }
  p.closePath();
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.55, col); g.addColorStop(1, 'rgba(180,140,255,0)');
  ctx.fillStyle = g; ctx.fill(p);
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke(p);
  ctx.restore();
}
/** sgocciolatura di cenere argentea: particelle che salgono/si dissolvono */
export function ashMotes(ctx, x, y, r, n, t, a = 1, col = '#cfd3e0') {
  const R = rng(777);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const ph = (R() + t * (0.10 + R() * 0.12)) % 1;
    const ang = R() * TAU, d = R() * r;
    const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d - ph * r * 0.9;
    ctx.globalAlpha = a * Math.sin(ph * Math.PI) * 0.8;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, 2.5 + R() * 3.5, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
export function vignette(ctx, W, H, k = 0.22, col = 'rgba(25,12,40,1)') {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col);
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
/** simbolo della Compagnia Cometa */
export function cometSymbol(ctx, x, y, r, col = '#57cdbd', a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(-0.5);
  ctx.strokeStyle = col; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, -0.6, Math.PI * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r * 0.55, -r * 0.28); ctx.lineTo(-r * 0.9, r * 0.42); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(r * 0.55, -r * 0.28, r * 0.22, 0, TAU); ctx.fill();
  ctx.restore();
}
