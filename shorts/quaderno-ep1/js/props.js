// Oggetti: il quaderno magico (aperto/chiuso), la penna che scrive da sola, la sveglia, scintille.
import { OUT, TAU, tone, flat, ellipse, circle, rrect, blob, line, curve, clamp, lerp, noise1, sparkle, glow, rng, easeInOut } from './draw.js';

export const INK = '#5b3aa8';
export const GOLD = '#ffcf4a';
const PAGE = '#fff6df', PAGE_S = '#f0e2bf', COVER = '#5a2f86', COVER_S = '#43226a';

/**
 * Quaderno aperto visto dall'alto (leggera prospettiva).
 * o: { t, lines:[{text, p (0..1), col, size, scribble, x, y}], glow, flip (0..1 pagina che gira), pen:true/false, penTap, dim }
 * restituisce la posizione della punta della penna (coord. locali) per gli effetti.
 */
export function notebookOpen(ctx, cx, cy, s, o = {}) {
  const t = o.t || 0, W = 420, H = 560;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const gl = o.glow ?? 0.6;
  // bagliore magico dietro
  glow(ctx, 0, 0, 760, 'rgba(255,200,90,0.85)', gl * (0.75 + 0.25 * Math.sin(t * 3)));
  // ombra + copertina
  ctx.fillStyle = 'rgba(20,10,30,0.35)'; ctx.fill(rrect(-W - 34, -H / 2 - 10, W * 2 + 68, H + 60, 30));
  tone(ctx, rrect(-W - 30, -H / 2 - 26, W * 2 + 60, H + 52, 28), COVER, COVER_S, 0, -14, 7);
  for (const [x, y] of [[-W - 30, -H / 2 - 26], [W + 30, -H / 2 - 26], [-W - 30, H / 2 + 26], [W + 30, H / 2 + 26]]) { flat(ctx, circle(x * 0.97, y * 0.95, 22), GOLD, 5); }
  // pagine (due) con curvatura verso il dorso
  for (const sd of [-1, 1]) {
    const pg = new Path2D();
    pg.moveTo(0, -H / 2 + 8); pg.quadraticCurveTo(sd * W * 0.5, -H / 2 - 16, sd * W, -H / 2); pg.lineTo(sd * W, H / 2); pg.quadraticCurveTo(sd * W * 0.5, H / 2 - 14, 0, H / 2 + 6); pg.closePath();
    // spessore pagine sotto
    ctx.save(); ctx.translate(sd * 6, 10); ctx.fillStyle = PAGE_S; ctx.fill(pg); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(pg); ctx.restore();
    ctx.fillStyle = PAGE; ctx.fill(pg);
    // ombra del dorso
    const g = ctx.createLinearGradient(0, 0, sd * 90, 0); g.addColorStop(0, 'rgba(120,80,40,0.35)'); g.addColorStop(1, 'rgba(120,80,40,0)');
    ctx.fillStyle = g; ctx.fill(pg);
    // righe
    ctx.save(); ctx.clip(pg);
    for (let i = 0; i < 11; i++) line(ctx, [[sd * 30, -H / 2 + 80 + i * 46], [sd * (W - 24), -H / 2 + 80 + i * 46]], 2.5, 'rgba(110,140,200,0.35)');
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(pg);
  }
  // simbolo: luna dorata in alto a sinistra
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#e2b54a'; ctx.fill(circle(-W + 70, -H / 2 + 52, 22)); ctx.fillStyle = PAGE; ctx.fill(circle(-W + 80, -H / 2 + 46, 19)); ctx.restore();
  // testo
  let tip = null, last = null;
  for (const L of (o.lines || [])) {
    const r = drawInk(ctx, L, t);
    if (!r) continue;
    if (r.active) tip = r.pos; else if (!L.static) last = r.pos;
  }
  if (!tip) tip = last;
  // pagina che gira
  if (o.flip > 0 && o.flip < 1) {
    const k = easeInOut(o.flip), ang = k * Math.PI, w = Math.cos(ang) * W;
    const lift = Math.sin(ang) * 60;
    const pg = new Path2D(); pg.moveTo(0, -H / 2 + 8); pg.quadraticCurveTo(w * 0.5, -H / 2 - 16 - lift, w, -H / 2 - lift * 0.5); pg.lineTo(w, H / 2 - lift * 0.5); pg.quadraticCurveTo(w * 0.5, H / 2 - 14 - lift, 0, H / 2 + 6); pg.closePath();
    ctx.fillStyle = k < 0.5 ? PAGE : '#f7ead0'; ctx.fill(pg);
    const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(120,80,40,0.25)'); g.addColorStop(1, 'rgba(255,255,255,0.15)'); ctx.fillStyle = g; ctx.fill(pg);
    ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(pg);
  }
  // penna
  if (o.pen !== false) {
    const px = o.penX ?? (tip ? tip[0] : 120), py = o.penY ?? (tip ? tip[1] : 0);
    pen(ctx, px, py, t, o.penTap || 0, o.penLift || 0);
    tip = [px, py];
  }
  ctx.restore();
  return tip ? [cx + tip[0] * s, cy + tip[1] * s] : null;
}

/** Riga di inchiostro magico: testo che compare carattere per carattere, o scarabocchio illeggibile. */
function drawInk(ctx, L, t) {
  const size = L.size || 54, p = clamp(L.p ?? 1);
  if (p <= 0) return null;
  ctx.save();
  ctx.font = `700 ${size}px Caveat`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const col = L.col || INK;
  let tip;
  if (L.scribble) {
    // linea "corsiva" illeggibile, sfocata e luccicante
    const w = L.w || 340, n = Math.floor(w / 9 * p);
    ctx.filter = 'blur(2.2px)';
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const x = L.x + i * 9, y = L.y - size * 0.3 + Math.sin(i * 1.3) * size * 0.22 + Math.sin(i * 0.47) * size * 0.12 + noise1(i * 0.9 + 3) * size * 0.12;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      tip = [x, y];
    }
    ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.shadowColor = GOLD; ctx.shadowBlur = 22; ctx.stroke(); ctx.stroke();
    ctx.filter = 'none';
  } else {
    const txt = L.text, n = Math.floor(txt.length * p + 0.0001), vis = txt.slice(0, n);
    if (L.glow) { ctx.shadowColor = L.glowCol || GOLD; ctx.shadowBlur = 26 * L.glow; }
    ctx.fillStyle = col;
    ctx.fillText(vis, L.x, L.y);
    if (L.glow) ctx.fillText(vis, L.x, L.y);
    // carattere in arrivo che si "accende"
    const w = ctx.measureText(vis).width;
    if (n < txt.length) {
      const frac = txt.length * p - n, ch = txt[n];
      ctx.globalAlpha = frac; ctx.fillStyle = GOLD; ctx.fillText(ch, L.x + w, L.y); ctx.globalAlpha = 1;
    }
    tip = [L.x + w + 6, L.y - size * 0.2];
    if (L.underline) { const u = clamp(L.underline); line(ctx, [[L.x, L.y + 12], [L.x + w * u, L.y + 12 + Math.sin(u * 6) * 3]], 5, L.ulCol || '#e8504f'); }
  }
  ctx.restore();
  return { pos: tip, active: p < 1 };
}

/** Penna stilografica dorata che si muove da sola. (x,y) = punta. */
export function pen(ctx, x, y, t, tap = 0, lift = 0) {
  const wob = Math.sin(t * 22) * 4 * (1 - lift), tapY = -Math.abs(Math.sin(tap * Math.PI)) * 50;
  ctx.save(); ctx.translate(x + wob * 0.3, y + tapY - lift * 60); ctx.rotate(-0.75 + Math.sin(t * 9) * 0.05);
  // ombra della penna sulla pagina
  ctx.save(); ctx.rotate(0.75); ctx.globalAlpha = 0.18; ctx.fillStyle = '#2a1430'; ctx.fill(ellipse(40 - tapY * 0.5, 30 - tapY * 0.3, 130, 14, -0.6)); ctx.restore();
  tone(ctx, blob([[0, 0], [16, -40], [-16, -40]], 0.2), '#ffe28a', '#d9a62a', 4, 0, 5);              // pennino
  line(ctx, [[0, -6], [0, -34]], 3);
  tone(ctx, rrect(-20, -260, 40, 222, 18), '#6b3fb3', '#4e2b88', 8, 0, 5.5);                         // corpo
  tone(ctx, rrect(-22, -110, 44, 26, 8), GOLD, '#d9a62a', 0, -5, 5);                                 // anello
  tone(ctx, rrect(-21, -300, 42, 70, 16), GOLD, '#d9a62a', 6, 0, 5);                                 // cappuccio
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill(rrect(-12, -245, 8, 120, 4));
  ctx.restore();
}

/** Quaderno chiuso (copertina viola con luna e stelle dorate). */
export function notebookClosed(ctx, cx, cy, s, rot = 0, t = 0, gl = 0.6) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  glow(ctx, 0, 0, 420, 'rgba(255,200,90,0.9)', gl * (0.7 + 0.3 * Math.sin(t * 3)));
  tone(ctx, rrect(-150, -195, 300, 390, 24), PAGE, PAGE_S, -10, 0, 6);
  tone(ctx, rrect(-165, -205, 300, 400, 24), COVER, COVER_S, -16, -12, 6.5);
  flat(ctx, rrect(-150, -205, 26, 400, 8), COVER_S, 0);
  // luna e stelle
  ctx.fillStyle = GOLD; ctx.fill(circle(-10, -30, 70)); ctx.fillStyle = COVER; ctx.fill(circle(20, -50, 62));
  for (const [x, y, r] of [[60, 40, 22], [-70, 80, 14], [80, -120, 16]]) sparkle(ctx, x, y, r * (1 + 0.2 * Math.sin(t * 4 + x)), GOLD);
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(rrect(-165, -205, 300, 400, 24));
  // elastico
  flat(ctx, rrect(95, -205, 16, 400, 6), '#2b1640', 0);
  ctx.restore();
}

/** Sveglia a campanelle con lancette e tremolio. */
export function alarmClock(ctx, x, y, s, h, m, sec, shake = 0, t = 0) {
  ctx.save(); ctx.translate(x + Math.sin(t * 60) * shake * 8, y); ctx.rotate(Math.sin(t * 47) * shake * 0.06); ctx.scale(s, s);
  for (const sd of [-1, 1]) { tone(ctx, ellipse(sd * 110, -175, 70, 50, sd * 0.5), GOLD, '#d9a62a', sd * 8, 0, 6); }
  line(ctx, [[-120, -230], [0, -210], [120, -230]], 8);
  for (const sd of [-1, 1]) line(ctx, [[sd * 120, 160], [sd * 150, 230]], 18, OUT);
  tone(ctx, circle(0, 0, 200), '#ff6b8a', '#e04a6c', 18, 14, 7);
  tone(ctx, circle(0, 0, 165), '#fffaf0', '#efe4cf', 0, -8, 6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, [[Math.sin(a) * 130, -Math.cos(a) * 130], [Math.sin(a) * 150, -Math.cos(a) * 150]], i % 3 ? 5 : 10); }
  const am = (m + sec / 60) / 60 * TAU, ah = (h % 12 + m / 60) / 12 * TAU, as = sec / 60 * TAU;
  line(ctx, [[0, 0], [Math.sin(ah) * 80, -Math.cos(ah) * 80]], 16);
  line(ctx, [[0, 0], [Math.sin(am) * 120, -Math.cos(am) * 120]], 10);
  line(ctx, [[0, 0], [Math.sin(as) * 135, -Math.cos(as) * 135]], 4, '#e8504f');
  flat(ctx, circle(0, 0, 14), '#e8504f', 5);
  ctx.restore();
}

/** nuvola di scintille dorate attorno a un punto (deterministica nel tempo) */
export function sparkles(ctx, x, y, rad, n, t, seed = 1, k = 1, col) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const ph = R(), sp = 0.4 + R() * 0.8, life = (((t * sp + ph) % 1) + 1) % 1;
    const a = R() * TAU, d = rad * (0.3 + R() * 0.7) * (0.4 + life * 0.8);
    const sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d - life * rad * 0.5;
    sparkle(ctx, sx, sy, (10 + R() * 16) * Math.sin(life * Math.PI), col || (R() < 0.7 ? GOLD : '#fff2b0'), k);
  }
}
