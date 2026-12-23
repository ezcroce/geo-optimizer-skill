// Fondali e oggetti della serie "PIP E IL PAESE DEI DIMENTICATI" (pp1–pp5)
import { clamp, lerp, smooth, glow, sparkle, flat, tone, rrect, circle, ellipse, blob, fluffy, line, curve, rng, TAU } from './draw.js';

const vg = (ctx, y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
export const DROP = '#bfe8ff', DROPS = '#6fb6e8';

/** percorso a goccia (punta in alto), centro della pancia in (x,y) */
export function dropPath(x, y, r) {
  const p = new Path2D(); p.moveTo(x, y - r * 1.9);
  p.bezierCurveTo(x + r * 0.35, y - r * 1.2, x + r, y - r * 0.55, x + r, y);
  p.arc(x, y, r, 0, Math.PI); p.bezierCurveTo(x - r, y - r * 0.55, x - r * 0.35, y - r * 1.2, x, y - r * 1.9); p.closePath(); return p;
}
/** icona dell'HUD: goccia di ricordo (accesa = argento-azzurra) */
export function dropIcon(ctx, x, y, s, lit, t = 0) {
  ctx.save(); ctx.translate(x, y + 4); ctx.scale(s, s);
  if (lit) glow(ctx, 0, 0, 34, 'rgba(160,220,255,0.9)', 0.8);
  flat(ctx, dropPath(0, 4, 13), lit ? DROP : '#3c3a5a', 4, lit ? '#2a5a8a' : '#6a6890');
  if (lit) { ctx.fillStyle = '#fff'; ctx.fill(ellipse(-4, 0, 3.5, 5)); }
  ctx.restore();
}
/** grande goccia di ricordo che brilla (k = comparsa) */
export function silverDrop(ctx, x, y, s, t, k = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 6); ctx.scale(s * (0.6 + 0.4 * k), s * (0.6 + 0.4 * k)); ctx.globalAlpha = clamp(k * 1.4);
  glow(ctx, 0, 0, 200, 'rgba(170,225,255,0.9)', 0.8 * k);
  tone(ctx, dropPath(0, 20, 60), '#d9f2ff', '#8fcbf0', 10, 10, 6, '#2a5a8a');
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(ellipse(-20, 0, 12, 20, -0.3)); ctx.fill(circle(18, 46, 6));
  for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * 1.6; sparkle(ctx, Math.cos(a) * 110, Math.sin(a) * 110, 12 + 6 * Math.sin(t * 4 + i), '#ffffff', 0.9 * k); }
  ctx.restore();
}
/** cielo con nuvole morbide. o: { n (0 giorno → 1 notte), sunset (0..1), clouds } */
export function skyBg(ctx, t, o = {}) {
  const n = o.n || 0, ss = o.sunset || 0;
  const top = n > 0.5 ? '#141238' : ss > 0.4 ? '#5a3a8a' : '#6cc4f2';
  const mid = n > 0.5 ? '#2c2462' : ss > 0.4 ? '#f08a5a' : '#a8e0fa';
  const bot = n > 0.5 ? '#4a3a7a' : ss > 0.4 ? '#ffd27a' : '#e4f6ff';
  ctx.fillStyle = vg(ctx, -400, 2300, [[0, top], [0.6, mid], [1, bot]]); ctx.fillRect(-600, -600, 2300, 3200);
  if (n > 0.5) { const R = rng(9); for (let i = 0; i < 50; i++) { const x = R() * 1300 - 100, y = R() * 1400 - 200; sparkle(ctx, x, y, 3 + R() * 6, '#fff7d0', 0.5 + 0.5 * Math.sin(t * 2 + i)); } }
  if (o.clouds !== false) {
    const R = rng(4);
    for (let i = 0; i < 6; i++) {
      const x = ((R() * 1500 + t * (8 + i * 3)) % 1700) - 300, y = 120 + R() * 900, w = 140 + R() * 120;
      ctx.save(); ctx.globalAlpha = n > 0.5 ? 0.25 : 0.75; flat(ctx, fluffy(x, y, w, w * 0.4, 9, 0.12, i), n > 0.5 ? '#6a5aa0' : ss > 0.4 ? '#ffc2a0' : '#ffffff', 0); ctx.restore();
    }
  }
}
/** Mamma Nuvola: grande nuvola gentile con il viso. o: { look, mouth, blink, tear, hole (indizio ep.1: buco a forma di Pip), k (opacità) } */
export function mammaCloud(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.2) * 8); ctx.scale(s, s); ctx.globalAlpha = o.k ?? 1;
  glow(ctx, 0, 0, 520, 'rgba(255,240,250,0.6)', 0.6);
  tone(ctx, fluffy(0, 0, 360, 200, 13, 0.1, t * 0.2), '#f4f1ff', '#cfc7ec', 18, 16, 7);
  tone(ctx, fluffy(-150, 70, 150, 90, 8, 0.12, 1), '#ece8fb', '#cfc7ec', 0, 8, 0);
  tone(ctx, fluffy(160, 80, 140, 80, 8, 0.12, 2), '#ece8fb', '#cfc7ec', 0, 8, 0);
  if (o.hole) {   // il posticino di Pip: un buco a forma di nuvoletta con le orecchie
    ctx.save(); ctx.globalAlpha *= 0.9;
    const hp = fluffy(230, -90, 58, 42, 8, 0.08, 0); hp.addPath(circle(200, -132, 16)); hp.addPath(circle(260, -132, 16));
    ctx.fillStyle = '#b7aee0'; ctx.fill(hp); ctx.setLineDash([7, 6]); ctx.lineWidth = 4; ctx.strokeStyle = '#8a80c0'; ctx.stroke(hp); ctx.setLineDash([]); ctx.restore();
  }
  const lk = o.look || [0, 0], bl = clamp(o.blink || 0);
  for (const q of [-1, 1]) {
    const ex = q * 90 + lk[0] * 12, ey = -10 + lk[1] * 8;
    if (bl > 0.6) curve(ctx, ex - 26, ey, ex, ey + 14, ex + 26, ey, 7);
    else { flat(ctx, ellipse(ex, ey, 22, 28), '#3a3a7a', 0); ctx.fillStyle = '#fff'; ctx.fill(circle(ex - 7, ey - 9, 8)); ctx.fill(circle(ex + 7, ey + 8, 4)); }
    curve(ctx, ex - 22, ey - 44, ex, ey - 54, ex + 22, ey - 44, 5);
  }
  ctx.fillStyle = 'rgba(255,150,190,0.45)'; ctx.fill(ellipse(-150, 40, 34, 18)); ctx.fill(ellipse(150, 40, 34, 18));
  const m = clamp(o.mouth || 0);
  if (m > 0.1) flat(ctx, ellipse(0, 60, 26, 6 + m * 20), '#6a3a6a', 5); else curve(ctx, -30, 52, 0, 72, 30, 52, 6);
  if (o.tear) { for (const q of [-1, 1]) { const ph = (t * 0.7 + (q > 0 ? 0.5 : 0)) % 1; ctx.save(); ctx.globalAlpha *= o.tear * (1 - ph); flat(ctx, dropPath(q * 110, 40 + ph * 260, 14), DROP, 4, DROPS); ctx.restore(); } }
  ctx.restore();
}
/** pioggerellina sotto una nuvoletta (x centro, y inizio, larghezza w, altezza h) */
export function rain(ctx, x, y, w, h, t, k = 1, big = false) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k);
  const R = rng(17), n = big ? 26 : 12;
  for (let i = 0; i < n; i++) {
    const xx = x - w / 2 + R() * w, sp = 0.8 + R() * 0.6, ph = ((t * sp + R()) % 1);
    const yy = y + ph * h, r = big ? 9 : 5 + R() * 3;
    flat(ctx, dropPath(xx, yy, r), DROP, 2.5, DROPS);
  }
  ctx.restore();
}
/** il Vento Smemorato: vortice di foglie con due occhi gentili. o: { look, blink, k } */
export function windSpirit(ctx, x, y, s, t, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp(k);
  glow(ctx, 0, 0, 340, 'rgba(200,255,220,0.35)', 0.7);
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {   // nastri d'aria
    ctx.save(); ctx.rotate(t * (1.2 + i * 0.15) + i); ctx.globalAlpha = clamp(k) * 0.55; ctx.lineWidth = 10 - i; ctx.strokeStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, 120 + i * 34, 0, 1.6 + i * 0.2); ctx.stroke(); ctx.restore();
  }
  const R = rng(5), cols = [['#f2a33a', '#c9741e'], ['#e85a3a', '#b8402a'], ['#9acd4a', '#6a9a2a'], ['#ffd84a', '#d8a020']];
  for (let i = 0; i < 18; i++) {
    const r = 70 + R() * 170, a = t * (1.6 + R() * 0.8) + R() * TAU, c = cols[i % 4];
    ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r * 0.75); ctx.rotate(a * 2);
    tone(ctx, blob([[0, -26], [14, -6], [10, 18], [0, 26], [-10, 18], [-14, -6]], 0.6), c[0], c[1], 0, 3, 3);
    line(ctx, [[0, -22], [0, 22]], 2.5); ctx.restore();
  }
  const lk = o.look || [0, 0], bl = clamp(o.blink || 0);
  for (const q of [-1, 1]) {
    const ex = q * 46 + lk[0] * 10, ey = lk[1] * 8;
    if (bl > 0.6) curve(ctx, ex - 18, ey, ex, ey + 10, ex + 18, ey, 6);
    else { tone(ctx, ellipse(ex, ey, 24, 30), '#ffffff', '#e0f4ea', 0, 0, 5); flat(ctx, ellipse(ex + lk[0] * 6, ey + 4, 14, 18), '#2a5a4a', 0); ctx.fillStyle = '#fff'; ctx.fill(circle(ex + lk[0] * 6 - 5, ey - 4, 6)); }
  }
  ctx.restore();
}
/** aquilone a rombo con coda (o.pip = disegno della nuvoletta sorridente) */
export function kite(ctx, x, y, s, rot, col, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 2 + x) * 0.08); ctx.scale(s, s);
  // coda
  ctx.lineWidth = 4; ctx.strokeStyle = '#3b2530'; ctx.beginPath(); ctx.moveTo(0, 150);
  for (let i = 1; i <= 6; i++) ctx.lineTo(Math.sin(t * 3 + i) * 26, 150 + i * 44); ctx.stroke();
  for (let i = 1; i <= 5; i++) { ctx.save(); ctx.translate(Math.sin(t * 3 + i) * 26, 150 + i * 44); tone(ctx, blob([[-16, -8], [16, 8], [-16, 8], [16, -8]], 0.1), col[0], col[1], 0, 0, 3); ctx.restore(); }
  const p = blob([[0, -150], [100, -10], [0, 150], [-100, -10]], 0);
  tone(ctx, p, col[0], col[1], 20, 0, 6); line(ctx, [[0, -150], [0, 150]], 3); line(ctx, [[-100, -10], [100, -10]], 3);
  if (o.pip) {
    tone(ctx, fluffy(0, 0, 50, 36, 8, 0.1, 0), '#ffffff', '#dfe8f6', 0, 0, 4);
    for (const q of [-1, 1]) { flat(ctx, circle(q * 16, -4, 5), '#2a3a6a', 0); }
    curve(ctx, -12, 10, 0, 20, 12, 10, 4);
  }
  ctx.restore();
}
/** la collina degli aquiloni. o: { sunset, n, kites (numero di aquiloni in cielo), crowd } */
export function kiteHill(ctx, t, o = {}) {
  skyBg(ctx, t, { sunset: o.sunset || 0, n: o.n || 0 });
  if (o.sunset) glow(ctx, 860, 1180, 520, 'rgba(255,170,90,0.8)', o.sunset);
  // città lontana
  ctx.save(); ctx.globalAlpha = 0.5; const R0 = rng(3);
  for (let i = 0; i < 14; i++) { const x = -40 + i * 82, h = 80 + R0() * 120; flat(ctx, rrect(x, 1330 - h, 70, h + 40, 6), o.sunset ? '#b0708a' : '#8fb6d8', 0); }
  ctx.restore();
  tone(ctx, blob([[-200, 1500], [300, 1300], [800, 1290], [1300, 1450], [1300, 2300], [-200, 2300]], 0.5), o.sunset ? '#8fbf5a' : '#8fd36a', o.sunset ? '#6a9a40' : '#62aa4a', 0, 18, 6);
  tone(ctx, blob([[-200, 1700], [500, 1580], [1300, 1680], [1300, 2300], [-200, 2300]], 0.5), o.sunset ? '#7aac4a' : '#7cc45a', o.sunset ? '#5a8a36' : '#58a03e', 0, 18, 6);
  const R = rng(8); for (let i = 0; i < 30; i++) { const x = R() * 1080, y = 1620 + R() * 300; flat(ctx, circle(x, y, 6), ['#ffffff', '#ffd84a', '#ff9ab0'][i % 3], 2); }
  const KC = [['#ff6a6a', '#d84848'], ['#ffd84a', '#e0a820'], ['#6ac8ff', '#3a9ad8'], ['#9a7aff', '#6a50d0'], ['#7ae07a', '#4ab04a']];
  for (let i = 0; i < (o.kites || 0); i++) { const R2 = rng(30 + i); kite(ctx, 80 + R2() * 920, 200 + R2() * 700, 0.35 + R2() * 0.25, -0.3 + R2() * 0.6, KC[i % 5], t); }
}
/** il giardino di Nonna Rosa con il geranio (o.wet: goccioline sulle foglie; o.can: l'annaffiatoio con la nuvoletta disegnata) */
export function garden(ctx, t, o = {}) {
  skyBg(ctx, t, { sunset: o.sunset || 0 });
  // casa
  tone(ctx, rrect(-60, 520, 700, 1100, 10), '#f7c9a0', '#e6aa80', 0, 0, 6);
  tone(ctx, blob([[-120, 560], [290, 260], [700, 560]], 0), '#d8644a', '#b44a34', 0, 0, 6);
  for (const [x, y] of [[80, 760], [380, 760]]) { tone(ctx, rrect(x, y, 170, 200, 14), '#bfe4ff', '#9ac8ec', 0, 0, 6); line(ctx, [[x + 85, y], [x + 85, y + 200]], 5); line(ctx, [[x, y + 100], [x + 170, y + 100]], 5); }
  // staccionata
  for (let i = 0; i < 12; i++) tone(ctx, blob([[i * 100 - 20, 1380], [i * 100 + 40, 1380], [i * 100 + 40, 1240], [i * 100 + 10, 1210], [i * 100 - 20, 1240]], 0), '#fff6e8', '#eadcc4', 0, 0, 5);
  tone(ctx, rrect(-100, 1280, 1300, 30, 8), '#fff6e8', '#eadcc4', 0, 0, 5);
  tone(ctx, rrect(-200, 1400, 1500, 900, 0), '#8fd36a', '#62aa4a', 0, 14, 6);
  // vaso con il geranio
  const gx = o.gx ?? 760, gy = o.gy ?? 1560;
  tone(ctx, blob([[gx - 110, gy - 120], [gx + 110, gy - 120], [gx + 80, gy + 40], [gx - 80, gy + 40]], 0.1), '#e08a5a', '#bf6a40', 0, 8, 6);
  for (let i = 0; i < 7; i++) { const a = -Math.PI + i * (Math.PI / 6), r = 120; tone(ctx, circle(gx + Math.cos(a) * r * 0.9, gy - 150 + Math.sin(a) * r * 0.6, 46), '#5ab04a', '#3e8a34', 0, 6, 5); }
  for (let i = 0; i < 5; i++) { const a = -Math.PI + 0.3 + i * 0.62; const fx = gx + Math.cos(a) * 90, fy = gy - 230 + Math.sin(a) * 60; for (let j = 0; j < 5; j++) flat(ctx, circle(fx + Math.cos(j * 1.26) * 16, fy + Math.sin(j * 1.26) * 16, 14), '#ff4a6a', 3); flat(ctx, circle(fx, fy, 7), '#ffd84a', 2); }
  if (o.wet) for (let i = 0; i < 8; i++) { const R = rng(40 + i); flat(ctx, dropPath(gx - 120 + R() * 240, gy - 260 + R() * 160, 7), DROP, 2.5, DROPS); }
  if (o.can !== false) {   // annaffiatoio (sopra c'è disegnata una nuvoletta: indizio)
    const cx = o.canX ?? 260, cy = o.canY ?? 1640;
    tone(ctx, rrect(cx - 90, cy - 110, 180, 140, 26), '#7ac0e8', '#4a92c0', 0, 8, 6);
    tone(ctx, blob([[cx + 80, cy - 40], [cx + 200, cy - 140], [cx + 214, cy - 124], [cx + 90, cy - 10]], 0.2), '#7ac0e8', '#4a92c0', 0, 0, 5);
    ctx.lineWidth = 10; ctx.strokeStyle = '#3b2530'; ctx.beginPath(); ctx.arc(cx - 10, cy - 110, 60, Math.PI, 0); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#4a92c0'; ctx.stroke();
    flat(ctx, fluffy(cx - 10, cy - 46, 34, 22, 7, 0.1, 0), '#ffffff', 3); flat(ctx, circle(cx - 20, cy - 48, 3), '#2a3a6a', 0); flat(ctx, circle(cx, cy - 48, 3), '#2a3a6a', 0);
  }
}
/** arcobaleno (k = apertura da sinistra a destra) */
export function rainbow(ctx, cx, cy, r, k = 1, w = 34) {
  if (k <= 0) return; const C = ['#ff5a5a', '#ff9a3a', '#ffd84a', '#6ad46a', '#4ab0ff', '#7a6aff', '#c46aff'];
  ctx.save(); ctx.lineCap = 'round'; glow(ctx, cx, cy - r * 0.6, r, 'rgba(255,255,255,0.4)', 0.5 * k);
  C.forEach((c, i) => { ctx.globalAlpha = 0.85; ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r - i * w, Math.PI, Math.PI + Math.PI * clamp(k)); ctx.stroke(); });
  ctx.restore();
}
/** vetro della finestra di notte con la pioggia e un messaggio scritto dalle gocce (k = quante righe/lettere) */
export function rainWindow(ctx, t, lines, k = 1) {
  ctx.fillStyle = vg(ctx, 0, 1920, [[0, '#1a2050'], [1, '#2c3a70']]); ctx.fillRect(-600, -600, 2300, 3200);
  tone(ctx, rrect(80, 260, 920, 1300, 30), '#3a4a8a', '#2a3670', 0, 0, 12);
  ctx.save(); ctx.beginPath(); ctx.rect(80, 260, 920, 1300); ctx.clip();
  const R = rng(21); for (let i = 0; i < 70; i++) { const x = 90 + R() * 900, sp = 0.15 + R() * 0.3, y = 260 + ((R() * 1300 + t * sp * 400) % 1300); ctx.globalAlpha = 0.6; flat(ctx, dropPath(x, y, 5 + R() * 6), 'rgba(200,235,255,0.7)', 0); }
  ctx.globalAlpha = 1; ctx.restore();
  line(ctx, [[540, 260], [540, 1560]], 14, '#5a3a3a'); line(ctx, [[80, 910], [1000, 910]], 14, '#5a3a3a');
  // scritta con le gocce
  const total = lines.reduce((a, l) => a + l.length, 0); let shown = Math.floor(total * clamp(k));
  ctx.save(); ctx.font = '78px Caveat'; ctx.textAlign = 'center'; ctx.fillStyle = '#e4f6ff'; ctx.shadowColor = 'rgba(160,220,255,0.9)'; ctx.shadowBlur = 18;
  lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, shown)); shown -= l.length; ctx.fillText(s, 540, 520 + i * 200); });
  ctx.restore();
}
/** parole fatte di foglie (il vento scrive). k = lettere visibili */
export function leafWords(ctx, x, y, text, size, t, k = 1) {
  const n = Math.floor(text.length * clamp(k));
  ctx.save(); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const s = text.slice(0, n), full = ctx.measureText(text).width, w = ctx.measureText(s).width;
  ctx.textAlign = 'left'; const x0 = x - full / 2;
  ctx.lineWidth = 16; ctx.strokeStyle = '#5a2a10'; ctx.strokeText(s, x0, y);
  const g = ctx.createLinearGradient(0, y - size, 0, y); g.addColorStop(0, '#ffb24a'); g.addColorStop(1, '#e05a2a'); ctx.fillStyle = g; ctx.fillText(s, x0, y);
  if (n < text.length) { const R = rng(n); for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(x0 + w + 20 + R() * 60, y - size / 2 + (R() - 0.5) * 80); ctx.rotate(t * 6 + i); tone(ctx, blob([[0, -16], [9, -4], [6, 11], [0, 16], [-6, 11], [-9, -4]], 0.6), '#f2a33a', '#c9741e', 0, 2, 2.5); ctx.restore(); } }
  ctx.restore();
}
/** i fratelli temporale (flashback): nuvoloni scuri con lampi e occhi allegri */
export function stormCloud(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.5 + x) * 8); ctx.scale(s, s);
  tone(ctx, fluffy(0, 0, 220, 130, 11, 0.12, t * 0.3 + x), '#6a6a9a', '#4a4a7a', 14, 14, 6);
  for (const q of [-1, 1]) { flat(ctx, ellipse(q * 60, -10, 16, 20), '#1a1a3a', 0); ctx.fillStyle = '#fff'; ctx.fill(circle(q * 60 - 5, -16, 6)); }
  curve(ctx, -30, 30, 0, 50, 30, 30, 6);
  if (o.bolt) { const f = (Math.sin(t * 9 + x) > 0.6) ? 1 : 0; if (f) { glow(ctx, 0, 240, 200, 'rgba(255,240,150,0.6)', 1); flat(ctx, blob([[-20, 110], [30, 110], [0, 200], [40, 200], [-40, 340], [-10, 230], [-40, 230]], 0), '#ffe84a', 5, '#c09020'); } }
  if (o.rain) rain(ctx, 0, 120, 360, 500, t, 1, true);
  ctx.restore();
}
