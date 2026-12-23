// Serie "Il gatto che tutti hanno dimenticato", episodi 2-5: biblioteca che respira, libri bianchi, lanterne d'oro, scala a chiocciola,
// città capovolta, Pip, ponte delle parole, mercato dei nomi, torre delle lanterne, tè del Custode, flashback, lanterne in cielo.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, fluffy, line, curve, sparkle, glow } from './draw.js';
import { catSil, bell, GOLD, GOLDS } from './gd_bg.js';

const vg = (ctx, y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const BOOKC = ['#e8837a', '#7ab8e8', '#f2c14e', '#8fd47a', '#c49ae8', '#f0a0c0', '#7ad4c8', '#e8a65a'];

/** un libro in piedi (dorso) */
function spineV(ctx, x, y, w, h, col, gk = 0) {
  tone(ctx, rrect(x, y - h, w, h, 4), col, 'rgba(0,0,0,0.18)', -w * 0.25, 0, 3);
  line(ctx, [[x + 4, y - h + 16], [x + w - 4, y - h + 16]], 3, 'rgba(255,255,255,0.55)');
  line(ctx, [[x + 4, y - 18], [x + w - 4, y - 18]], 3, 'rgba(255,255,255,0.55)');
  if (gk > 0) { ctx.save(); ctx.globalAlpha = gk; ctx.fillStyle = '#ffe9a0'; ctx.fill(rrect(x, y - h, w, h, 4)); ctx.restore(); }
}
/** scaffale alto (base in y). o: { seed, breath, gk, faded } */
export function shelf(ctx, x, y, w, h, t, o = {}) {
  const R = rng(o.seed || 1), br = (o.breath ?? 1) * Math.sin(t * 1.4 + (o.seed || 1));
  ctx.save(); ctx.translate(x + w / 2, y); ctx.scale(1 + br * 0.035, 1 + br * 0.018); ctx.translate(-(x + w / 2), -y);
  tone(ctx, rrect(x, y - h, w, h, 10), '#9a6440', '#7a4a2e', 0, 0, 6);
  flat(ctx, rrect(x + 18, y - h + 30, w - 36, h - 48, 6), '#4a2a22', 0);
  const rows = Math.round(h / 210), rh = (h - 60) / rows;
  for (let r = 0; r < rows; r++) {
    const by = y - h + 30 + (r + 1) * rh;
    let bx = x + 24;
    while (bx < x + w - 50) {
      const bw = 22 + R() * 20, bh = rh * (0.62 + R() * 0.28), c = BOOKC[Math.floor(R() * BOOKC.length)];
      ctx.save(); if (o.faded) ctx.globalAlpha = 0.75; spineV(ctx, bx, by - 6, bw, bh, c, (o.gk || 0) * (0.6 + 0.4 * Math.sin(t * 5 + bx))); ctx.restore();
      bx += bw + 3; if (R() < 0.08) bx += 30;
    }
    tone(ctx, rrect(x + 10, by - 8, w - 20, 22, 4), '#b07a52', '#8a5a3a', 0, -4, 5);
  }
  ctx.restore();
}
/** interno della biblioteca. o: { breath, gk (libri che brillano), shift: [dx per scaffale], dawn, n (buio 0..1), floorY } */
export function libraryIn(ctx, t, o = {}) {
  const n = o.n ?? 0, fy = o.floorY ?? 1500;
  ctx.fillStyle = vg(ctx, 0, fy, [[0, n ? '#2a1e48' : '#6a4870'], [1, n ? '#3a2a58' : '#8a5a6a']]); ctx.fillRect(-600, -600, 2300, fy + 600);
  // finestre alte con la luce dell'alba
  for (const wx of [170, 910]) {
    tone(ctx, rrect(wx - 90, 120, 180, 330, 90), n ? '#4a5a9a' : '#ffd9a8', n ? '#3a4a80' : '#ffbf80', 0, 0, 7);
    line(ctx, [[wx, 125], [wx, 445]], 6, '#7a4a3a'); line(ctx, [[wx - 88, 290], [wx + 88, 290]], 6, '#7a4a3a');
  }
  ctx.fillStyle = vg(ctx, fy, 2200, [[0, '#a8724a'], [1, '#7a4e32']]); ctx.fillRect(-600, fy, 2300, 1400);
  ctx.save(); ctx.globalAlpha = 0.25; for (let i = -4; i < 14; i++) line(ctx, [[i * 140, fy], [i * 260 - 700, 2400]], 4, '#5a3a24'); ctx.restore();
  const sh = o.shift || [];
  [[-150, 280, 1150], [150, 280, 1200], [450, 280, 1250], [750, 280, 1200], [1050, 280, 1150]].forEach(([sx, w, h], i) =>
    shelf(ctx, sx + (sh[i] || 0), fy + 20, w, h, t, { seed: 11 + i * 7, breath: o.breath ?? 1, gk: o.gk || 0, faded: true }));
  if (!n) { ctx.save(); ctx.globalAlpha = 0.14 + (o.dawn || 0) * 0.1; ctx.fillStyle = '#fff1c8';
    for (const wx of [170, 910]) { ctx.beginPath(); ctx.moveTo(wx - 90, 200); ctx.lineTo(wx + 90, 200); ctx.lineTo(wx + 420, fy + 300); ctx.lineTo(wx + 40, fy + 300); ctx.fill(); }
    ctx.restore(); }
  if (o.gk) glow(ctx, 540, 900, 1100, 'rgba(255,214,110,0.5)', o.gk);
}
/** libro aperto con le pagine bianche. o: { flip 0..1 (pagina che gira), glow, lantern (0..1: lanterna che esce) } */
export function openBook(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.glow) glow(ctx, 0, -60, 420, 'rgba(255,214,90,0.9)', o.glow);
  tone(ctx, blob([[-330, -10], [0, 20], [330, -10], [330, 40], [0, 70], [-330, 40]], 0.2), '#c0583a', '#9a4028', 0, 0, 6);
  for (const q of [-1, 1]) tone(ctx, blob([[0, 0], [q * 300, -40], [q * 310, -250], [q * 20, -230]].map(([a, b]) => [a, b]), 0.25), '#fffaf0', '#efe6d4', -q * 10, 0, 5);
  const f = o.flip ?? -1;
  if (f >= 0 && f <= 1) { const k = Math.cos(f * Math.PI); tone(ctx, blob([[0, 0], [k * 290, -40 - Math.sin(f * Math.PI) * 60], [k * 300, -250 - Math.sin(f * Math.PI) * 60], [0, -230]], 0.3), '#ffffff', '#f0ead8', 0, 0, 4); }
  line(ctx, [[0, 0], [10, -230]], 4, 'rgba(120,90,70,0.5)');
  ctx.restore();
}
/** scritta d'oro che compare sul muro (k 0..1 = quante lettere) */
export function wallText(ctx, x, y, lines, k, size = 74) {
  ctx.save(); ctx.font = `700 ${size}px Caveat`; ctx.textAlign = 'center';
  const tot = lines.reduce((a, l) => a + l.length, 0); let shown = Math.floor(tot * clamp(k));
  glow(ctx, x, y + lines.length * size * 0.4, 500, 'rgba(255,214,90,0.55)', clamp(k * 2));
  lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, shown)); shown -= l.length; if (!s) return;
    ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(90,50,10,0.55)'; ctx.strokeText(s, x, y + i * size * 1.05);
    ctx.fillStyle = '#ffe07a'; ctx.fillText(s, x, y + i * size * 1.05); });
  ctx.restore();
}
/** pila di libri sdraiati, dorsi con titoli grandi. books: [{ title, col, gk, leo }] */
export function bookStack(ctx, x, y, s, books, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  books.forEach((b, i) => {
    const by = -i * 128, w = 700 - (i % 2) * 40, dx = (i % 3 - 1) * 18;
    if (b.gk) glow(ctx, dx, by - 60, 480, 'rgba(255,214,90,0.9)', b.gk);
    tone(ctx, rrect(dx - w / 2, by - 118, w, 118, 12), b.col, 'rgba(0,0,0,0.16)', 0, -14, 6);
    line(ctx, [[dx - w / 2 + 30, by - 112], [dx - w / 2 + 30, by - 6]], 4, 'rgba(255,255,255,0.5)'); line(ctx, [[dx + w / 2 - 30, by - 112], [dx + w / 2 - 30, by - 6]], 4, 'rgba(255,255,255,0.5)');
    ctx.font = '700 50px Fredoka'; ctx.textAlign = 'center'; ctx.fillStyle = b.ink || '#fffaf0'; ctx.globalAlpha = b.fade ?? 0.92; ctx.fillText(b.title, dx, by - 44); ctx.globalAlpha = 1;
    if (b.leo) { ctx.save(); ctx.globalAlpha = 0.22; ctx.font = '700 24px Caveat'; ctx.fillStyle = '#5a3a10'; ctx.fillText('Leo', dx + w / 2 - 62, by - 22); ctx.restore(); }   // il nome di Leo, quasi illeggibile
    if (b.gk) { ctx.save(); ctx.globalAlpha = b.gk * 0.35; ctx.fillStyle = '#fff2b0'; ctx.fill(rrect(dx - w / 2, by - 118, w, 118, 12)); ctx.restore(); }
  });
  ctx.restore();
}
/** lanterna d'oro. o: { k (luce 0..1), content: 'meow'|'purr'|'shadow'|'name'|'memory', ck (forza del contenuto), rot } */
export function goldLantern(ctx, x, y, s, t, o = {}) {
  const k = o.k ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate((o.rot || 0) + Math.sin(t * 1.6) * 0.04);
  if (k > 0) glow(ctx, 0, 120, 420, 'rgba(255,206,90,0.95)', 0.85 * k);
  ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 28, Math.PI, 0); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(0, 0, 28, Math.PI, 0); ctx.stroke();
  tone(ctx, blob([[-48, 20], [48, 20], [70, 64], [-70, 64]], 0.2), GOLD, GOLDS, 0, -6, 6);
  const glass = rrect(-56, 62, 112, 150, 20);
  const gg = ctx.createRadialGradient(0, 137, 10, 0, 137, 100);
  gg.addColorStop(0, `rgba(255,248,210,${0.35 + 0.6 * k})`); gg.addColorStop(1, `rgba(240,170,60,${0.25 + 0.5 * k})`);
  ctx.fillStyle = gg; ctx.fill(glass);
  const ck = o.ck ?? k;
  if (o.content && ck > 0) {
    ctx.save(); ctx.clip(glass); ctx.globalAlpha = clamp(ck);
    if (o.content === 'meow') { for (let i = 0; i < 3; i++) { const r = 20 + ((t * 40 + i * 22) % 66); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,255,255,${1 - r / 86})`; ctx.beginPath(); ctx.arc(0, 137, r, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 137, r, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); } }
    if (o.content === 'purr') { ctx.lineWidth = 6; ctx.strokeStyle = '#fff6d0'; for (let j = 0; j < 3; j++) { ctx.beginPath(); for (let i = 0; i <= 20; i++) { const xx = -50 + i * 5; ctx.lineTo(xx, 105 + j * 30 + Math.sin(i * 1.3 + t * 12 + j) * 8); } ctx.stroke(); } }
    if (o.content === 'shadow') { ctx.fillStyle = 'rgba(40,30,60,0.85)'; ctx.fill(catSil(0, 205, 120)); }
    if (o.content === 'name') { ctx.font = '40px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#7a4a10'; ctx.fillText('FUFFI', 0, 152); }
    if (o.content === 'memory') { ctx.fillStyle = '#ff7a8a'; const hp = new Path2D(); hp.moveTo(0, 175); hp.bezierCurveTo(-60, 130, -30, 85, 0, 112); hp.bezierCurveTo(30, 85, 60, 130, 0, 175); ctx.fill(hp); }
    ctx.restore();
  }
  if (k > 0.3) { ctx.save(); ctx.clip(glass); ctx.globalAlpha = 0.5 * k; ctx.lineWidth = 5; ctx.strokeStyle = '#fff';
    for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(0, 137, 28 + i * 14, 10 + i * 6, t * (0.9 + i * 0.4) + i, 0, Math.PI * 1.1); ctx.stroke(); } ctx.restore(); }
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(glass);
  line(ctx, [[-20, 62], [-20, 212]], 5, GOLDS); line(ctx, [[20, 62], [20, 212]], 5, GOLDS);
  tone(ctx, rrect(-72, 208, 144, 36, 10), GOLD, GOLDS, 0, -6, 6);
  if (k > 0.5) sparkle(ctx, 52, 70, 16, '#fff', (k - 0.5) * 2 * (0.5 + 0.5 * Math.sin(t * 6)));
  ctx.restore();
}
/** scala a chiocciola che si apre nel pavimento (centro cx,cy). k 0..1 apertura */
export function spiralStair(ctx, cx, cy, s, t, k) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s * k, s * (0.4 + 0.6 * k));
  const hole = ellipse(0, 0, 360, 130);
  ctx.save(); ctx.clip(hole);
  ctx.fillStyle = vg(ctx, -130, 130, [[0, '#0e0a24'], [1, '#1a1440']]); ctx.fill(hole);
  glow(ctx, 0, 60, 260, 'rgba(120,200,255,0.8)', 0.6);
  for (let i = 0; i < 14; i++) {
    const a = i * 0.6 - t * 0.3, d = 1 - i / 16, rx = 300 * d, ry = 110 * d, yy = i * 10;
    const x0 = Math.cos(a) * rx * 0.3, y0 = yy + Math.sin(a) * ry * 0.3, x1 = Math.cos(a) * rx, y1 = yy + Math.sin(a) * ry;
    const x2 = Math.cos(a + 0.5) * rx, y2 = yy + Math.sin(a + 0.5) * ry, x3 = Math.cos(a + 0.5) * rx * 0.3, y3 = yy + Math.sin(a + 0.5) * ry * 0.3;
    ctx.globalAlpha = d; flat(ctx, blob([[x0, y0], [x1, y1], [x2, y2], [x3, y3]], 0.05), i % 2 ? '#8a6a5a' : '#a07a64', 3);
  }
  ctx.restore();
  ctx.lineWidth = 16; ctx.strokeStyle = '#5a3a2a'; ctx.stroke(hole); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(ellipse(0, 0, 368, 138));
  ctx.restore();
}
// ---------------------------------------------------------------- città capovolta sotto Aurora
function miniHouse(ctx, x, y, w, h, col, roof, lit) {
  tone(ctx, rrect(x - w / 2, y - h, w, h, 6), col, 'rgba(0,0,0,0.2)', -w * 0.18, 0, 5);
  tone(ctx, blob([[x - w / 2 - 20, y - h + 4], [x, y - h - w * 0.55], [x + w / 2 + 20, y - h + 4]], 0.05), roof, 'rgba(0,0,0,0.2)', 0, 8, 5);
  for (let i = 0; i < 2; i++) flat(ctx, rrect(x - w / 2 + 20 + i * (w - 80), y - h + 40, 40, 50, 6), lit ? '#ffe9a0' : '#3a3a6a', 4);
  flat(ctx, rrect(x - 26, y - 90, 52, 90, 20), '#5a3a5a', 4);
}
export function floatThing(ctx, x, y, s, kind, t, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.3 + x * 0.01) * 14); ctx.rotate(Math.sin(t * 0.9 + y) * 0.15 + (o.rot || 0)); ctx.scale(s, s);
  if (kind === 'umbrella') {
    tone(ctx, blob([[-120, 0], [-90, -70], [0, -100], [90, -70], [120, 0], [60, -14], [0, 0], [-60, -14]], 0.3), o.col || '#e8604a', 'rgba(0,0,0,0.2)', 0, 10, 5);
    line(ctx, [[0, -100], [0, 90]], 6); curve(ctx, 0, 90, 20, 116, 36, 90, 6);
  } else if (kind === 'sock') {
    tone(ctx, blob([[-30, -90], [30, -90], [32, 20], [80, 40], [70, 80], [-20, 70], [-34, 30]], 0.4), o.col || '#7ab8e8', 'rgba(0,0,0,0.2)', 0, 0, 5);
    for (let i = 0; i < 3; i++) line(ctx, [[-30, -70 + i * 26], [30, -70 + i * 26]], 6, 'rgba(255,255,255,0.7)');
  } else if (kind === 'teddy') {
    for (const q of [-1, 1]) flat(ctx, circle(q * 46, -70, 26), '#c08a5a', 5);
    tone(ctx, ellipse(0, 40, 64, 70), '#c08a5a', '#a06a40', 0, 0, 5); tone(ctx, circle(0, -30, 62), '#c08a5a', '#a06a40', 0, 0, 5);
    flat(ctx, ellipse(0, -14, 26, 18), '#f0d0a8', 4); ctx.fillStyle = OUT; ctx.fill(circle(-22, -42, 7)); ctx.fill(circle(22, -42, 7)); ctx.fill(ellipse(0, -20, 8, 6));
  } else if (kind === 'ball') {
    tone(ctx, circle(0, 0, 60), '#ff7aa8', '#e05a88', 0, 0, 5); curve(ctx, -58, -10, 0, 30, 58, -10, 6, '#fff');
  } else if (kind === 'nameL') {
    // lanterna di carta con un nome
    line(ctx, [[0, -150], [0, -96]], 4, 'rgba(255,255,255,0.6)');
    glow(ctx, 0, 0, 170, 'rgba(255,190,120,0.8)', 0.7);
    tone(ctx, ellipse(0, 0, 100, 96), o.col || '#ff9a6a', 'rgba(150,40,20,0.25)', 0, 0, 5);
    for (const q of [-0.5, 0, 0.5]) curve(ctx, q * 100, -94, q * 140, 0, q * 100, 94, 3, 'rgba(120,40,20,0.35)');
    flat(ctx, rrect(-40, -108, 80, 18, 5), '#7a3a2a', 4); flat(ctx, rrect(-40, 92, 80, 18, 5), '#7a3a2a', 4);
    ctx.font = '42px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#5a2010'; ctx.fillText(o.name || 'ANNA', 0, 16);
  }
  ctx.restore();
}
/** la città sotto Aurora: case appese a testa in giù, oggetti dimenticati che fluttuano. o: { things (0..1), path (terreno) } */
export function upsideCity(ctx, t, o = {}) {
  ctx.fillStyle = vg(ctx, -400, 2300, [[0, '#1c1a4a'], [0.5, '#3a2e78'], [1, '#5a3a7a']]); ctx.fillRect(-600, -600, 2300, 3100);
  const R = rng(5); ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 60; i++) { const a = 0.4 + 0.6 * Math.sin(t * 2 + i); ctx.globalAlpha = a; ctx.fill(circle(R() * 1200 - 60, 500 + R() * 1100, 2 + R() * 3)); } ctx.globalAlpha = 1;
  // case capovolte appese al "cielo"
  ctx.save(); ctx.translate(0, 560); ctx.scale(1, -1);
  const HC = [['#e8837a', '#8a3a4a'], ['#7ab8e8', '#3a5a9a'], ['#f2c14e', '#a0602a'], ['#8fd47a', '#3a7a4a'], ['#c49ae8', '#5a3a8a']];
  for (let i = -1; i < 8; i++) { const [c, r] = HC[(i + 5) % 5]; miniHouse(ctx, i * 170 + 40, 470 + (i % 2) * 40, 140, 220 + (i % 3) * 50, c, r, (i % 2) === 0); }
  ctx.restore();
  tone(ctx, blob([[-600, -600], [1700, -600], [1700, 70], [1300, 100], [900, 60], [500, 110], [100, 70], [-600, 90]], 0.4), '#3a3070', '#2a2258', 0, -10, 6);
  if (o.path !== false) {
    // terreno: isola di pietra viola con sentiero
    tone(ctx, blob([[-300, 1560], [200, 1500], [700, 1530], [1400, 1490], [1400, 2400], [-300, 2400]], 0.3), '#6a5a9a', '#54467e', 0, 20, 7);
    for (let i = 0; i < 8; i++) flat(ctx, ellipse(80 + i * 140, 1640 + (i % 2) * 30, 50, 18), '#8a7aba', 3);
  }
  const k = o.things ?? 1;
  if (k > 0) {
    ctx.save(); ctx.globalAlpha = clamp(k);
    floatThing(ctx, 160, 760, 0.9, 'umbrella', t, { col: '#e8604a' }); floatThing(ctx, 900, 700, 0.8, 'sock', t, { col: '#7ab8e8' });
    floatThing(ctx, 760, 1000, 0.75, 'teddy', t); floatThing(ctx, 300, 1130, 0.6, 'ball', t);
    floatThing(ctx, 520, 820, 0.85, 'nameL', t, { name: 'ANNA', col: '#ffb27a' }); floatThing(ctx, 120, 1360, 0.7, 'nameL', t, { name: 'BOBI', col: '#ff8fb8' });
    floatThing(ctx, 960, 1260, 0.7, 'nameL', t, { name: 'MARCO', col: '#9fe0a0' }); floatThing(ctx, 640, 1340, 0.55, 'umbrella', t, { col: '#f2c14e' });
    ctx.restore();
  }
}
/** PIP: cucciolo di nuvola grigio-azzurro, grande come un gatto. Centro (x,y). o: { blink, mouth, look, tear, hug, flip } */
export function drawPip(ctx, x, y, s, t, o = {}) {
  const bob = Math.sin(t * 2.2) * 10;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s * (o.flip ? -1 : 1), s * (1 - (o.hug || 0) * 0.06));
  ctx.fillStyle = 'rgba(20,20,60,0.18)'; ctx.fill(ellipse(0, 190 - bob, 120, 18));
  glow(ctx, 0, 0, 230, 'rgba(190,220,255,0.5)', 0.6);
  // codina e orecchie (sbuffi)
  tone(ctx, circle(-140, 40, 34), '#b9cbe6', '#93a8cc', 0, 0, 5);
  for (const q of [-1, 1]) tone(ctx, circle(q * 70, -112, 36), '#c4d4ec', '#9fb3d4', 0, 0, 5);
  tone(ctx, fluffy(0, 10, 150, 112, 8, 0.07, t * 0.4), '#c9d8ef', '#a3b6d6', 14, 12, 6);
  // piedini
  for (const q of [-1, 1]) tone(ctx, ellipse(q * 56, 118, 34, 24), '#b9cbe6', '#93a8cc', 0, 0, 5);
  const lk = o.look || [0, 0], bl = clamp(o.blink || 0);
  for (const q of [-1, 1]) {
    const ex = q * 50 + lk[0] * 10, ey = -6 + lk[1] * 8;
    tone(ctx, ellipse(ex, ey, 30, 36 * (1 - bl) + 2), '#ffffff', '#e4ecf8', 0, 0, 5);
    if (bl < 0.7) { flat(ctx, ellipse(ex + lk[0] * 8, ey + 4 + lk[1] * 6, 20, 25 * (1 - bl)), '#2a3a6a', 0); ctx.fillStyle = '#fff'; ctx.fill(circle(ex + lk[0] * 8 - 8, ey - 6, 8)); ctx.fill(circle(ex + lk[0] * 8 + 7, ey + 12, 4)); }
  }
  ctx.fillStyle = 'rgba(255,150,170,0.45)'; ctx.fill(ellipse(-86, 32, 18, 10)); ctx.fill(ellipse(86, 32, 18, 10));
  const m = clamp(o.mouth || 0);
  if (m > 0.1) flat(ctx, ellipse(0, 44, 12, 4 + m * 12), '#5a3a5a', 4); else curve(ctx, -14, 40, 0, 50, 14, 40, 5);
  if (o.tear) { for (const q of [-1, 1]) { const ph = (t * 0.9 + (q > 0 ? 0.5 : 0)) % 1; ctx.save(); ctx.globalAlpha = o.tear * (1 - ph); flat(ctx, ellipse(q * 64, 34 + ph * 120, 8, 12), '#9fdcff', 3, '#4a8fc0'); ctx.restore(); } }
  ctx.restore();
}
/** ponte delle parole sull'abisso. o: { n assi, gk: [k per asse], crack: { i, k } } */
export function wordBridge(ctx, x0, x1, y, t, o = {}) {
  ctx.fillStyle = vg(ctx, y, y + 900, [[0, 'rgba(20,14,50,0)'], [0.3, '#140e34'], [1, '#0a0820']]); ctx.fillRect(-600, y - 50, 2300, 1400);
  const n = o.n || 9, w = (x1 - x0) / n, sag = 60;
  const Y = (x) => y + Math.sin(clamp((x - x0) / (x1 - x0)) * Math.PI) * sag;
  for (let i = 0; i < n; i++) {
    const xa = x0 + i * w + 6, xm = xa + w / 2 - 6; let yy = Y(xm);
    const c = o.crack && o.crack.i === i ? o.crack.k : 0;
    ctx.save(); ctx.translate(xm, yy + c * c * 700); ctx.rotate(c * 0.8);
    const gk = (o.gk || [])[i] || 0;
    if (gk > 0) glow(ctx, 0, 0, 120, 'rgba(255,214,90,0.9)', gk);
    tone(ctx, rrect(-w / 2 + 6, -20, w - 12, 40, 8), gk > 0.5 ? '#f2c14e' : '#a0724a', gk > 0.5 ? '#d99a1c' : '#7a5232', 0, -6, 5);
    if (c > 0) { line(ctx, [[-10, -20], [6, 0], [-4, 20]], 4); }
    ctx.restore();
  }
  for (const dy of [-130, -60]) { ctx.beginPath(); for (let i = 0; i <= 30; i++) { const xx = lerp(x0, x1, i / 30); ctx.lineTo(xx, Y(xx) + dy + Math.sin(i / 30 * Math.PI) * 10); } ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#c8a070'; ctx.stroke(); }
  for (let i = 0; i <= n; i += 3) { const xx = x0 + i * w; line(ctx, [[xx, Y(xx) - 130], [xx, Y(xx)]], 5, '#c8a070'); }
  for (const xx of [x0, x1]) tone(ctx, rrect(xx - 22, y - 200, 44, 220, 10), '#8a6a4a', '#6a4e34', 0, 0, 6);
}
/** banco del mercato dei nomi. o: { names, hi (indice che brilla), col } */
export function nameStall(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const names = o.names || ['LUNA', 'ROCCO', 'FUFFI', 'NINA'];
  line(ctx, [[-300, -560], [-300, 0]], 14, '#6a4a3a'); line(ctx, [[300, -560], [300, 0]], 14, '#6a4a3a');
  for (let i = 0; i < 8; i++) tone(ctx, blob([[-340 + i * 85, -620], [-255 + i * 85, -620], [-255 + i * 85, -520], [-297 + i * 85, -490], [-340 + i * 85, -520]], 0.2), i % 2 ? '#fff4e0' : (o.col || '#e8604a'), 'rgba(0,0,0,0.12)', 0, 0, 5);
  line(ctx, [[-300, -460], [300, -460]], 4, '#e8d0a0');
  names.forEach((nm, i) => {
    const tx = -225 + i * 150, ty = -400 + Math.sin(t * 2 + i) * 6, hi = o.hi === i ? (o.hk ?? 1) : 0;
    line(ctx, [[tx, -460], [tx, ty - 40]], 3, '#e8d0a0');
    if (hi > 0) glow(ctx, tx, ty, 170, 'rgba(255,214,90,0.95)', hi);
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(Math.sin(t * 1.7 + i) * 0.06);
    tone(ctx, rrect(-68, -40, 136, 80, 14), hi > 0 ? '#ffd84a' : '#fff4d6', 'rgba(0,0,0,0.1)', 0, -6, 5);
    ctx.font = '34px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#4a2a3a'; ctx.fillText(nm, 0, 12); ctx.restore();
  });
  tone(ctx, rrect(-340, -200, 680, 200, 14), '#a0724a', '#7a5232', 0, -10, 6);
  tone(ctx, rrect(-360, -220, 720, 40, 10), '#c08a5a', '#a06a40', 0, -6, 6);
  ctx.restore();
}
/** interno della Torre delle Lanterne: mille lanterne sugli scaffali curvi e appese. o: { warm } */
export function lanternTower(ctx, t, o = {}) {
  ctx.fillStyle = vg(ctx, -400, 2300, [[0, '#14183a'], [0.6, '#24305a'], [1, '#3a3060']]); ctx.fillRect(-600, -600, 2300, 3100);
  glow(ctx, 540, 600, 1200, 'rgba(255,200,110,0.25)', 1);
  const R = rng(17), ICON = ['ball', 'star', 'note', 'heart', 'key'];
  for (let row = 0; row < 7; row++) {
    const yy = 240 + row * 190; ctx.lineWidth = 16; ctx.strokeStyle = '#3a2a3a'; ctx.beginPath(); ctx.ellipse(540, yy - 560, 900, 620, 0, 0.35 * Math.PI, 0.65 * Math.PI); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = lerp(0.37, 0.63, (i + 0.5) / 10) * Math.PI, lx = 540 + Math.cos(a) * 900, ly = yy - 560 + Math.sin(a) * 620 - 50;
      const blue = R() < 0.25, lit = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 1.3 + row);
      ctx.fillStyle = blue ? `rgba(140,220,255,${0.25 + 0.2 * lit})` : `rgba(255,200,100,${0.25 + 0.2 * lit})`; ctx.fill(circle(lx, ly, 44));
      flat(ctx, rrect(lx - 20, ly - 30, 40, 54, 9), blue ? '#cfefff' : '#ffe6a0', 3, '#3a2a3a');
      flat(ctx, rrect(lx - 24, ly - 38, 48, 10, 4), '#8a6a4a', 3); flat(ctx, rrect(lx - 24, ly + 22, 48, 10, 4), '#8a6a4a', 3);
      const ic = ICON[Math.floor(R() * ICON.length)]; ctx.fillStyle = 'rgba(90,60,40,0.6)';
      if (ic === 'ball' || ic === 'note') ctx.fill(circle(lx, ly - 2, 9)); else if (ic === 'heart') ctx.fill(ellipse(lx, ly, 9, 8)); else ctx.fill(rrect(lx - 8, ly - 8, 16, 16, 3));
    }
  }
  // lanterne appese al soffitto
  for (let i = 0; i < 7; i++) { const lx = 80 + i * 155, ly = 60 + (i % 3) * 70 + Math.sin(t + i) * 8; line(ctx, [[lx, -100], [lx, ly - 26]], 3, '#8a7a9a'); glow(ctx, lx, ly, 90, 'rgba(255,206,110,0.7)', 0.8); flat(ctx, rrect(lx - 18, ly - 24, 36, 48, 8), '#ffe6a0', 3, '#3a2a3a'); }
  // pavimento rotondo
  tone(ctx, ellipse(540, 1620, 900, 260), '#5a4060', '#4a3450', 0, 20, 7);
  tone(ctx, ellipse(540, 1630, 560, 150), '#7a4a6a', '#64385a', 0, 10, 5);
}
/** tavolino del tè. o: { pour 0..1 } */
export function teaTable(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, [[0, -20], [0, -250]], 26, '#6a4a3a'); tone(ctx, ellipse(0, -10, 120, 24), '#6a4a3a', '#4a3428', 0, 0, 5);
  tone(ctx, ellipse(0, -260, 300, 60), '#b07a52', '#8a5a3a', 0, 12, 6);
  for (const q of [-1, 1]) { tone(ctx, rrect(q * 170 - 42, -330, 84, 64, 18), '#fff4e8', '#e8d8c8', 0, 0, 5); flat(ctx, ellipse(q * 170, -328, 38, 8), '#c08a4a', 3);
    for (let i = 0; i < 2; i++) { const ph = (t * 0.5 + i * 0.5 + (q > 0 ? 0.25 : 0)) % 1; ctx.save(); ctx.globalAlpha = 0.5 * (1 - ph); curve(ctx, q * 170 - 10, -350 - ph * 120, q * 170 + 16, -380 - ph * 120, q * 170 - 6, -420 - ph * 120, 5, '#ffffff'); ctx.restore(); } }
  const p = o.pour || 0;
  ctx.save(); ctx.translate(0, -340 - p * 60); ctx.rotate(-p * 0.5);
  tone(ctx, ellipse(0, 0, 90, 74), '#7ab8e8', '#5a98c8', 0, 0, 6); tone(ctx, blob([[70, -10], [140, -60], [150, -50], [86, 20]], 0.3), '#7ab8e8', '#5a98c8', 0, 0, 5);
  ctx.lineWidth = 12; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(-90, 0, 40, 1.8, 4.5); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#7ab8e8'; ctx.stroke();
  flat(ctx, ellipse(0, -66, 50, 14), '#5a98c8', 5); flat(ctx, circle(0, -84, 14), '#f2c14e', 4);
  ctx.restore();
  if (p > 0.5) line(ctx, [[-135 + 0, -400], [-170, -332]], 6, 'rgba(200,130,60,0.85)');
  ctx.restore();
}
/** flashback: toglie il colore (saturazione) e aggiunge un velo blu */
export function desat(ctx, k) {
  if (k <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = clamp(k); ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.22 * k; ctx.fillStyle = '#3a4a8a'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.restore();
}
/** disegno di Leo e Fuffi strappato in due (k 0..1 = quanto è aperto lo strappo) */
export function tornDrawing(ctx, x, y, s, rot, k, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const tear = [[0, -260], [24, -170], [-14, -90], [20, 0], [-18, 90], [16, 180], [0, 260]];
  for (const q of [-1, 1]) {
    ctx.save(); ctx.translate(q * k * 90, k * 30 * q); ctx.rotate(q * k * 0.12);
    const pts = q < 0 ? [[-300, -260], ...tear, [-300, 260]] : [[300, -260], ...tear, [300, 260]];
    const p = blob(pts, 0.02); tone(ctx, p, '#fffaf0', '#efe6d4', 0, -8, 5);
    ctx.save(); ctx.clip(p);
    ctx.fillStyle = '#9fe0ff'; ctx.fillRect(-290, -250, 580, 330); ctx.fillStyle = '#8fd47a'; ctx.fillRect(-290, 80, 580, 170);
    flat(ctx, circle(200, -160, 50), '#ffd84a', 4);
    // Leo e Fuffi disegnati con i pastelli
    flat(ctx, circle(-120, -40, 54), '#ffdcc2', 4); flat(ctx, rrect(-170, 10, 100, 120, 20), '#ffc93a', 4); ctx.fillStyle = '#2a2030'; ctx.fill(blob([[-170, -60], [-140, -110], [-110, -80], [-80, -110], [-70, -50]], 0.4));
    flat(ctx, ellipse(90, 70, 70, 50), '#9a9aaa', 4); flat(ctx, circle(110, 0, 44), '#9a9aaa', 4); flat(ctx, blob([[80, -30], [86, -70], [104, -40]], 0.2), '#9a9aaa', 3); flat(ctx, blob([[120, -40], [140, -72], [146, -30]], 0.2), '#9a9aaa', 3);
    ctx.fillStyle = '#2a8a3a'; ctx.fill(circle(98, -4, 6)); ctx.fill(circle(124, -4, 6));
    ctx.restore(); ctx.restore();
  }
  ctx.restore();
}
/** le cinque lanterne che disegnano Fuffi nel cielo. k 0..1 = linea tracciata; fly 0..1 = lanterne arrivate */
export function skyCat(ctx, cx, cy, s, t, k, fly = 1) {
  const sil = catSil(0, 0, 900);
  const P = [[-250, -350], [210, -380], [330, 120], [0, 330], [-330, 120]];
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(0, 0);
  if (k > 0) {
    glow(ctx, 0, -100, 700, 'rgba(255,214,90,0.5)', k);
    ctx.save(); ctx.translate(0, 450); ctx.setLineDash([5200 * k, 6000]); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(255,214,90,0.45)'; ctx.stroke(sil); ctx.lineWidth = 11; ctx.strokeStyle = '#fff6c8'; ctx.stroke(sil); ctx.setLineDash([]);
    if (k > 0.95) { ctx.globalAlpha = (k - 0.95) * 20 * 0.35; ctx.fillStyle = '#ffe9a0'; ctx.fill(sil); }
    ctx.restore();
  }
  P.forEach(([x, y], i) => {
    const f = easeOut(clamp(fly * 1.6 - i * 0.15)), sx = lerp((i - 2) * 160, x, f), sy = lerp(900, y, f);
    goldLantern(ctx, sx, sy - 120, 0.55, t + i, { k: 1, content: ['meow', 'purr', 'shadow', 'name', 'memory'][i], ck: 1 });
  });
  ctx.restore();
}
/** stellina / scintille che cadono attorno (festa) */
export function confettiLights(ctx, t, k, seed = 3) {
  if (k <= 0) return; const R = rng(seed);
  for (let i = 0; i < 40; i++) { const x = R() * 1080, sp = 80 + R() * 120, y = ((R() * 1920 + t * sp) % 2100) - 100; sparkle(ctx, x, y, 10 + R() * 14, i % 3 ? '#ffe27a' : '#ffffff', k * (0.5 + 0.5 * Math.sin(t * 5 + i))); }
}
export { bell };
