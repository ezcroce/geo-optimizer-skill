// CROMÌA — mondo di isole colorate che galleggiano tra le nuvole + personaggi: Fiocco (nuvoletta), Orsolo (gufo), Nebbio (la Nebbia Grigia).
// Tutte le funzioni accettano un livello di "grigio" g (0 = colori vivi, 1 = spento in grigio-blu).
import { OUT, TAU, clamp, lerp, smooth, rng, tone, toneU, flat, ellipse, circle, rrect, blob, fluffy, line, curve, sparkle, glow } from './draw.js';

export const X0 = -500, X1 = 1580, Y0 = -500, Y1 = 2420;
export const COL = { pink: '#ff7eb6', green: '#5fd38a', blue: '#5ec8ff', orange: '#ffa04a', purple: '#b48cff', yellow: '#ffd23f' };

const hex = (h) => { const p = parseInt(h.slice(1), 16); return [(p >> 16) & 255, (p >> 8) & 255, p & 255]; };
const rgb = (c) => `rgb(${c.map(v => Math.round(clamp(v, 0, 255))).join(',')})`;
/** colore spento: mescola verso un grigio-blu freddo */
export function G(h, g = 0) {
  if (!g || h[0] !== '#') return h;
  const [r, gg, b] = hex(h), l = 0.3 * r + 0.59 * gg + 0.11 * b;
  const tg = [l * 0.78 + 22, l * 0.82 + 26, l * 0.9 + 44];
  return rgb([lerp(r, tg[0], g), lerp(gg, tg[1], g), lerp(b, tg[2], g)]);
}
const toHex = (c) => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const darkH = (h, k = 0.25) => toHex(hex(h).map(v => v * (1 - k)));
export const lightH = (h, k = 0.3) => toHex(hex(h).map(v => v + (255 - v) * k));
export const dark = darkH, light = lightH;
const darkG = (h, k, g) => G(darkH(h, k), g);
const lightG = (h, k, g) => G(lightH(h, k), g);
export const vgrad = (ctx, y0, y1, stops) => { const gr = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };

// ---------------------------------------------------------------- cielo e nuvole
export function puff(ctx, x, y, s, col, a = 1, seed = 1) {
  if (a <= 0) return; const R = rng(seed); const p = new Path2D();
  const n = 6; for (let i = 0; i < n; i++) { const k = i / (n - 1); p.addPath(circle(x + (k - 0.5) * 300 * s, y - Math.sin(k * Math.PI) * 60 * s - R() * 30 * s, (55 + R() * 45 + Math.sin(k * Math.PI) * 40) * s)); }
  p.addPath(ellipse(x, y + 10 * s, 190 * s, 50 * s));
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.fill(p); ctx.restore();
}
/** o: { g, px (parallasse -1..1), top, mid, bot (colori), stars, night } */
export function sky(ctx, t, o = {}) {
  const g = o.g || 0, px = o.px || 0;
  ctx.fillStyle = vgrad(ctx, Y0, 1900, [[0, G(o.top || '#5cb2ff', g)], [0.5, G(o.mid || '#ffaed8', g)], [1, G(o.bot || '#ffd9a8', g)]]);
  ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  // sole lontano / luce calda
  glow(ctx, 760 - px * 60, 420, 700, G('#fff3c4', g).replace('rgb', 'rgba').replace(')', ',0.55)'), 1 - g * 0.6);
  // nuvole lontane
  const R = rng(17);
  for (let i = 0; i < 9; i++) {
    const x = ((R() * 2200 + t * (6 + i) - px * 120 * (0.3 + i * 0.05)) % 2300) - 600, y = 200 + R() * 1500, s = 0.5 + R() * 0.7;
    puff(ctx, x, y, s, G(i % 3 ? '#fff6fb' : '#ffe9f4', g * 0.8), 0.55, i + 3);
  }
}
/** mare di nuvole in basso */
export function cloudSea(ctx, y, t, g = 0, px = 0, a = 1) {
  for (let k = 0; k < 3; k++) {
    const yy = y + k * 120, sp = (k + 1) * 10;
    ctx.save(); ctx.globalAlpha = a * (0.75 + k * 0.08);
    const p = new Path2D(); for (let i = -2; i < 14; i++) { const x = i * 190 + ((t * sp - px * 140 * (k + 1)) % 190); p.addPath(circle(x - 300, yy + Math.sin(i * 1.7 + k) * 20, 120 + (i * 37 % 50))); }
    p.addPath(rrect(X0, yy + 40, X1 - X0, Y1 - yy, 0));
    ctx.fillStyle = G(['#f0d2ff', '#ffe0f0', '#fff6fa'][k], g); ctx.fill(p); ctx.restore();
  }
}

// ---------------------------------------------------------------- alberi-pennello, isole, ponti, cascate di luce
export function brushTree(ctx, x, y, s, col, t, g = 0, seed = 0) {
  const sw = Math.sin(t * 1.4 + seed) * 0.05;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(s, s);
  tone(ctx, rrect(-15, -170, 30, 172, 14), G('#b8794a', g), G('#8f5a34', g), 6, 0, 5);
  tone(ctx, rrect(-24, -210, 48, 50, 10), G('#e4e9f4', g), G('#b7bfd2', g), 6, 0, 5);
  line(ctx, [[-24, -186], [24, -186]], 4, G('#9aa3ba', g));
  const tuft = blob([[-46, -206], [46, -206], [52, -260], [30, -330], [6, -400], [-10, -390], [-34, -320], [-54, -258]], 0.6);
  tone(ctx, tuft, G(col, g), darkG(col, 0.22, g), 12, 0, 5);
  ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = lightG(col, 0.5, g); ctx.fill(ellipse(-18, -300, 9, 50, 0.1)); ctx.restore();
  // goccia di colore che cola
  const d = ((t * 0.35 + seed * 0.37) % 1);
  if (d < 0.7) { ctx.fillStyle = G(col, g); ctx.fill(ellipse(36, -214 + d * 140, 7, 11)); }
  ctx.restore();
}
/** isola che galleggia: (x,y) = centro del prato · o: { trees:[[dx, s, col]], fall (dx della cascata), g, w, seed, rock } */
export function island(ctx, x, y, s, col, t, o = {}) {
  const g = o.g || 0, w = o.w || 1, seed = o.seed || 0;
  const by = y + Math.sin(t * 0.7 + seed) * 12 * s;
  ctx.save(); ctx.translate(x, by); ctx.scale(s * w, s);
  if (o.fall !== undefined) lightFall(ctx, o.fall, 20, 900, t, col, g, seed);
  const rockC = o.rock || '#b49ad8';
  tone(ctx, blob([[-280, 0], [280, 0], [230, 90], [130, 190], [40, 360], [-10, 420], [-60, 300], [-170, 170], [-250, 80]], 0.5), G(rockC, g), darkG(rockC, 0.25, g), 26, 0, 6);
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = darkG(rockC, 0.4, g); for (let i = 0; i < 4; i++) ctx.fill(ellipse(-140 + i * 90, 90 + (i % 2) * 60, 40, 12, 0.2)); ctx.restore();
  // radici e cristalli appesi
  for (let i = 0; i < 3; i++) { const rx = -150 + i * 140, ry = 140 + (i % 2) * 80; line(ctx, [[rx, ry - 40], [rx + 10, ry + 30 + Math.sin(t + i) * 6]], 6, darkG(rockC, 0.4, g)); }
  tone(ctx, ellipse(0, 0, 290, 66), G(col, g), darkG(col, 0.2, g), 0, -14, 6);
  ctx.fillStyle = lightG(col, 0.35, g); ctx.fill(ellipse(-60, -16, 170, 26));
  ctx.restore();
  if (o.trees) for (const [dx, ts, tc] of o.trees) brushTree(ctx, x + dx * s * w, by - 10 * s, ts * s, tc || col, t, g, seed + dx);
  if (o.flowers !== false) { const R = rng(seed + 9); for (let i = 0; i < 7; i++) { const fx = x + (R() - 0.5) * 420 * s * w, fy = by - 8 * s + (R() - 0.5) * 40 * s; ctx.fillStyle = G(['#ffffff', '#fff27a', '#ffd0ea'][i % 3], g); ctx.fill(circle(fx, fy, 8 * s)); } }
}
/** cascata di luce che scende dal bordo di un'isola */
export function lightFall(ctx, x, y, h, t, col, g = 0, seed = 0) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, G('#fff6d8', g).replace('rgb', 'rgba').replace(')', ',0.7)')); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr; ctx.fill(blob([[x - 34, y], [x + 34, y], [x + 60, y + h], [x - 60, y + h]], 0.1));
  for (let i = 0; i < 6; i++) { const k = (t * 0.4 + i / 6 + seed * 0.1) % 1; sparkle(ctx, x + Math.sin(i * 2.1 + t) * 30, y + k * h, 12, G('#ffffff', g), (1 - k) * 0.8); }
  ctx.restore();
}
/** ponte di cristallo da (x0,y0) a (x1,y1) · o: { g, fall: (i, n) => caduta in px, glow, col } */
export function crystalBridge(ctx, x0, y0, x1, y1, t, o = {}) {
  const g = o.g || 0, n = o.n || 12, L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), sag = o.sag ?? 0.08;
  const col = o.col || '#bfeaff';
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, f = o.fall ? o.fall(i, n) : 0; if (f > 900) continue;
    const px = lerp(x0, x1, k), py = lerp(y0, y1, k) + Math.sin(k * Math.PI) * L * sag + f;
    ctx.save(); ctx.translate(px, py); ctx.rotate(a + (f ? f * 0.004 * (i % 2 ? 1 : -1) : 0)); ctx.globalAlpha = f ? clamp(1 - f / 900) : 1;
    const pw = L / n * 0.9;
    flat(ctx, blob([[-pw / 2, -14], [pw / 2, -14], [pw / 2 - 6, 18], [-pw / 2 + 6, 18]], 0.15), G(col, g), 4, G('#5a8fc8', g));
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-pw / 2 + 8, -10, pw * 0.5, 5);
    ctx.restore();
  }
  // corrimano luminoso
  if (!o.noRail) { ctx.save(); ctx.globalAlpha = 0.6; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const k = i / 20, f = o.fall ? o.fall(Math.min(n - 1, Math.floor(k * n)), n) : 0; const xx = lerp(x0, x1, k), yy = lerp(y0, y1, k) + Math.sin(k * Math.PI) * L * sag - 70 + f; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 6; ctx.strokeStyle = G('#e8f8ff', g); ctx.stroke(); ctx.restore(); }
}

// ---------------------------------------------------------------- la Torre del Sole e la sfera gialla
export function sunSphere(ctx, x, y, r, t, lit = 1, o = {}) {
  const sh = o.shake || 0, jx = Math.sin(t * 47) * sh * 6, jy = Math.cos(t * 39) * sh * 4;
  x += jx; y += jy;
  const fl = lit * (0.92 + 0.08 * Math.sin(t * 5)) * (o.flicker ? 0.7 + 0.3 * Math.abs(Math.sin(t * 19)) : 1);
  glow(ctx, x, y, r * (2.4 + fl * 2.4), `rgba(255,214,70,${0.35 + 0.5 * fl})`);
  if (fl > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 * fl; ctx.translate(x, y); ctx.rotate(t * 0.15);
    for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.moveTo(-r * 0.12, 0); ctx.lineTo(r * 0.12, 0); ctx.lineTo(0, -r * (2.2 + 0.4 * Math.sin(t * 2 + i))); ctx.fill(); } ctx.restore(); }
  const c1 = lerp(0, 1, fl);
  const base = rgb([lerp(214, 255, c1), lerp(190, 214, c1), lerp(104, 60, c1)]), sh2 = rgb([lerp(176, 245, c1), lerp(150, 160, c1), lerp(80, 30, c1)]);
  tone(ctx, circle(x, y, r), base, sh2, -r * 0.12, -r * 0.12, Math.max(4, r * 0.05));
  ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.4 * fl})`; ctx.fill(ellipse(x - r * 0.35, y - r * 0.38, r * 0.32, r * 0.18, -0.6));
  if (o.cracks) { ctx.save(); ctx.globalAlpha = o.cracks; line(ctx, [[x + r * 0.2, y - r * 0.9], [x + r * 0.05, y - r * 0.4], [x + r * 0.3, y - r * 0.1]], Math.max(3, r * 0.03), 'rgba(90,70,40,0.6)'); ctx.restore(); }
}
/** torre vista da lontano: (x,y) = base · o: { lit, g, shake } */
export function sunTower(ctx, x, y, s, t, o = {}) {
  const g = o.g || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  island(ctx, 0, 0, 1.15, '#ffe9a8', t, { g, rock: '#c9b08a', flowers: false, seed: 4 });
  const body = blob([[-120, 0], [120, 0], [95, -500], [80, -900], [-80, -900], [-95, -500]], 0.2);
  tone(ctx, body, G('#fff4dc', g), G('#e8d6b4', g), 26, 0, 7);
  for (let i = 0; i < 5; i++) { const yy = -120 - i * 170; line(ctx, [[-110 + i * 6, yy], [110 - i * 6, yy - 40]], 14, G('#f0c24a', g)); }
  for (let i = 0; i < 4; i++) flat(ctx, rrect(-22, -230 - i * 170, 44, 70, 22), G('#7a5aa8', g), 5);
  tone(ctx, blob([[-150, -900], [150, -900], [130, -960], [-130, -960]], 0.2), G('#f0c24a', g), G('#cf9a2a', g), 0, -8, 6);
  ctx.restore();
  sunSphere(ctx, x, y - 1100 * s, 150 * s, t, o.lit ?? 1, { shake: o.shake, flicker: o.flicker });
}
/** cima della torre (primo piano): pavimento rotondo con parapetto e piedistallo · (x,y) = centro del pavimento */
export function towerTop(ctx, x, y, s, t, o = {}) {
  const g = o.g || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // parapetto dietro
  for (let i = -6; i <= 6; i++) tone(ctx, rrect(i * 110 - 18, -150, 36, 150, 14), G('#fff4dc', g), G('#e2cfa8', g), 6, 0, 5);
  tone(ctx, rrect(-720, -180, 1440, 40, 20), G('#f0c24a', g), G('#cf9a2a', g), 0, -6, 6);
  tone(ctx, ellipse(0, 40, 760, 170), G('#fff1d2', g), G('#e8d2a8', g), 0, -24, 7);
  ctx.save(); ctx.globalAlpha = 0.5; ctx.lineWidth = 6; ctx.strokeStyle = G('#f0c24a', g); ctx.stroke(ellipse(0, 40, 520, 110)); ctx.stroke(ellipse(0, 40, 280, 60)); ctx.restore();
  // piedistallo
  tone(ctx, blob([[-110, 30], [110, 30], [70, -240], [-70, -240]], 0.2), G('#fff4dc', g), G('#e2cfa8', g), 16, 0, 6);
  tone(ctx, ellipse(0, -250, 120, 30), G('#f0c24a', g), G('#cf9a2a', g), 0, -6, 6);
  ctx.restore();
  sunSphere(ctx, x, y - (420 + Math.sin(t * 1.6) * 10) * s, (o.r || 170) * s, t, o.lit ?? 1, { shake: o.shake, flicker: o.flicker, cracks: o.cracks });
}

// ---------------------------------------------------------------- personaggi
/** FIOCCO: nuvoletta bianca con due alucce e occhi azzurri · o: { look:[x,y], blink, laugh (0..1), flip, wing (velocità), mouth, squash, hug } */
export function fiocco(ctx, x, y, s, t, o = {}) {
  const bob = Math.sin(t * 4.2) * 8, sq = 1 + Math.sin(t * 8.4) * 0.03 + (o.squash || 0);
  ctx.save(); ctx.translate(x, y + bob * s); ctx.scale(s * (o.flip ? -1 : 1) / sq, s * sq);
  const fl = Math.sin(t * (o.wing || 22)) * 0.6;
  for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * 78, -10); ctx.rotate(q * (-0.5 + fl)); flat(ctx, blob([[0, 0], [q * 50, -36], [q * 70, -6], [q * 46, 12]], 0.6), '#ffffff', 5, '#6a7fa8'); line(ctx, [[q * 18, -4], [q * 48, -14]], 3, '#c8d6ee'); ctx.restore(); }
  const body = new Path2D(); for (const [dx, dy, r] of [[-50, 10, 46], [0, -18, 60], [50, 8, 48], [-20, 26, 44], [26, 28, 44], [-72, 22, 30], [74, 22, 30]]) body.addPath(circle(dx, dy, r));
  toneU(ctx, body, '#ffffff', '#dce7f6', 0, -10, 5, '#6a7fa8');
  const lk = o.look || [0, 0], bl = clamp(o.blink || 0);
  ctx.fillStyle = 'rgba(255,140,180,0.45)'; ctx.fill(ellipse(-48, 30, 14, 8)); ctx.fill(ellipse(48, 30, 14, 8));
  if (o.laugh > 0.5) { for (const q of [-1, 1]) curve(ctx, q * 26 - 14, 4, q * 26, -10, q * 26 + 14, 4, 6, '#2a3a6a'); }
  else for (const q of [-1, 1]) {
    const ex = q * 26 + lk[0] * 6, ey = -2 + lk[1] * 5;
    if (bl > 0.8) { curve(ctx, ex - 14, ey, ex, ey + 8, ex + 14, ey, 5, '#2a3a6a'); continue; }
    flat(ctx, ellipse(ex, ey, 17, 20 * (1 - bl)), '#ffffff', 4, '#2a3a6a');
    ctx.fillStyle = '#3aa6f0'; ctx.fill(circle(ex + lk[0] * 5, ey + lk[1] * 5, 12 * (1 - bl * 0.5)));
    ctx.fillStyle = '#123060'; ctx.fill(circle(ex + lk[0] * 6, ey + lk[1] * 6, 6));
    ctx.fillStyle = '#fff'; ctx.fill(circle(ex + lk[0] * 5 - 4, ey + lk[1] * 5 - 5, 4));
  }
  const m = Math.max(o.laugh || 0, o.mouth || 0);
  if (m > 0.1) { const p = new Path2D(); p.moveTo(-12, 26); p.quadraticCurveTo(0, 26 + 22 * m, 12, 26); p.closePath(); flat(ctx, p, '#7a2a3a', 3.5, '#2a3a6a'); }
  else curve(ctx, -8, 26, 0, 32, 8, 26, 4, '#2a3a6a');
  ctx.restore();
}
/** ORSOLO: gufo marrone con occhialini tondi e cappello viola a punta · (x,y) = zampe · o: { blink, mouth, wing (0..1 ali aperte), point (ala che indica), look, lean } */
export function orsolo(ctx, x, y, s, t, o = {}) {
  const br = Math.sin(t * 2) * 4;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.lean || 0);
  // zampe
  for (const q of [-1, 1]) for (let k = -1; k <= 1; k++) flat(ctx, ellipse(q * 40 + k * 14, -6, 9, 16), '#f0a030', 4);
  const wg = clamp(o.wing || 0);
  // ali
  for (const q of [-1, 1]) {
    const up = q < 0 ? wg : Math.max(wg, o.point || 0);
    ctx.save(); ctx.translate(q * 105, -170 + br); ctx.rotate(q * (0.15 + up * 1.9) - (q > 0 && o.point ? 0 : 0));
    tone(ctx, blob([[0, -60], [q * 40, -30], [q * 54, 60], [q * 30, 130], [q * 6, 90], [-q * 10, 0]], 0.6), '#8a5a36', '#6a4226', q * 8, 0, 6);
    for (let i = 0; i < 3; i++) curve(ctx, q * 8, 20 + i * 30, q * 30, 30 + i * 30, q * 40, 20 + i * 30, 4, '#5a3620');
    ctx.restore();
  }
  // corpo
  const body = blob([[-110, -20], [110, -20], [130, -150], [110, -260], [70, -330], [0, -345], [-70, -330], [-110, -260], [-130, -150]], 0.7);
  ctx.save(); ctx.translate(0, br); tone(ctx, body, '#9a6a44', '#7a4f30', 18, 0, 7);
  tone(ctx, ellipse(0, -110, 80, 95), '#ecd2aa', '#d8b88a', 6, 0, 5);
  for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) curve(ctx, i * 34 - 12, -150 + r * 36, i * 34, -140 + r * 36, i * 34 + 12, -150 + r * 36, 3.5, '#b8936a');
  // ciuffi (orecchie)
  for (const q of [-1, 1]) tone(ctx, blob([[q * 60, -320], [q * 110, -360], [q * 100, -290]], 0.4), '#8a5a36', '#6a4226', 0, 0, 5);
  // dischi facciali
  for (const q of [-1, 1]) tone(ctx, circle(q * 46, -255, 52), '#c99a6a', '#b5845a', 0, 6, 5);
  const bl = clamp(o.blink || 0), lk = o.look || [0, 0];
  for (const q of [-1, 1]) {
    const ex = q * 46, ey = -255;
    if (bl > 0.8) curve(ctx, ex - 24, ey, ex, ey + 12, ex + 24, ey, 6);
    else { flat(ctx, ellipse(ex, ey, 30, 30 * (1 - bl)), '#ffd25a', 5); ctx.fillStyle = '#2a1a10'; ctx.fill(circle(ex + lk[0] * 8, ey + lk[1] * 8, 15 * (1 - bl * 0.5))); ctx.fillStyle = '#fff'; ctx.fill(circle(ex + lk[0] * 8 - 6, ey + lk[1] * 8 - 6, 5)); }
    if (bl < 0.8) curve(ctx, ex - 30, ey - 26, ex, ey - 32 - (o.brow || 0) * 8, ex + 30, ey - 26, 5);
    ctx.lineWidth = 7; ctx.strokeStyle = '#d8a83a'; ctx.beginPath(); ctx.arc(ex, ey, 40, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(ellipse(ex - 14, ey - 16, 12, 7, -0.6));
  }
  line(ctx, [[-8, -260], [8, -260]], 6, '#d8a83a');
  // becco
  const m = clamp(o.mouth || 0);
  flat(ctx, blob([[-16, -225], [16, -225], [0, -195 + m * 4]], 0.3), '#f0a030', 4);
  if (m > 0.1) flat(ctx, blob([[-11, -200], [11, -200], [0, -184 + m * 18]], 0.3), '#d88420', 4);
  // cappello viola a punta
  const sw = Math.sin(t * 1.8) * 0.06;
  ctx.save(); ctx.translate(0, -322);
  tone(ctx, ellipse(0, 0, 120, 26), '#8a5cd6', '#6a3fb0', 0, -6, 6);
  const tip = [80 + sw * 200, -260];
  tone(ctx, blob([[-74, -4], [74, -4], [40, -120], [tip[0], tip[1]], [-10, -150], [-50, -80]], 0.5), '#9a6ae0', '#7446c0', 14, 0, 6);
  flat(ctx, blob([[-72, -10], [72, -10], [64, -40], [-64, -40]], 0.2), '#ffd34d', 4);
  sparkle(ctx, 10, -95, 22, '#ffe680', 1);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}
/** NEBBIO: la Nebbia Grigia, grande nube con occhi stanchi e tristi · (x,y) = centro · o: { down (occhi bassi), blink, mouth, a, colK, col (colore suo, finale B), smile, look } */
export function nebbio(ctx, x, y, s, t, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return;
  const ck = clamp(o.colK || 0), col = o.col || '#7fd8ff';
  const base = ck ? mixHex('#aab0be', col, ck) : '#aab0be', shade = ck ? mixHex('#8a90a0', darkH(col, 0.2), ck) : '#8a90a0';
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  // sbuffi che si sfilacciano in basso
  for (let i = 0; i < 7; i++) { const ph = (t * 0.3 + i / 7) % 1; ctx.save(); ctx.globalAlpha *= (1 - ph) * 0.5; ctx.fillStyle = base; ctx.fill(circle(-300 + i * 100 + Math.sin(t + i) * 20, 200 + ph * 160, 70 * (1 - ph * 0.4))); ctx.restore(); }
  const body = fluffy(0, 0, 360 + Math.sin(t * 0.9) * 8, 250 + Math.cos(t * 0.8) * 6, 11, 0.14, t * 0.05);
  toneU(ctx, body, base, shade, 0, -28, 7, ck ? dark(col, 0.45) : '#5f6576');
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffffff'; ctx.fill(ellipse(-110, -150, 120, 40, -0.2)); ctx.restore();
  // occhi stanchi: palpebre pesanti, sopracciglia tristi
  const dn = clamp(o.down || 0), bl = clamp(o.blink || 0), lk = o.look || [0, 0], sm = clamp(o.smile || 0);
  for (const q of [-1, 1]) {
    const ex = q * 110, ey = -20;
    ctx.save();
    const eye = ellipse(ex, ey, 52, 58);
    flat(ctx, eye, '#f4f6fb', 5, '#3a3f50');
    ctx.save(); ctx.clip(eye);
    ctx.fillStyle = ck ? dark(col, 0.35) : '#4a5068'; ctx.fill(circle(ex + lk[0] * 10, ey + 14 + dn * 16 + lk[1] * 8, 26));
    ctx.fillStyle = '#fff'; ctx.fill(circle(ex + lk[0] * 10 - 9, ey + 4 + dn * 16, 8));
    // palpebra
    const lid = lerp(0.42, 0.7, dn) * (1 - sm * 0.6) + bl * 0.6;
    ctx.fillStyle = shade; ctx.beginPath(); ctx.moveTo(ex - 60, ey - 70); ctx.lineTo(ex + 60, ey - 70); ctx.lineTo(ex + 60, ey - 58 + lid * 116 + q * 10 * (1 - sm)); ctx.lineTo(ex - 60, ey - 58 + lid * 116 - q * 10 * (1 - sm)); ctx.fill();
    line(ctx, [[ex - 60, ey - 58 + lid * 116 - q * 10 * (1 - sm)], [ex + 60, ey - 58 + lid * 116 + q * 10 * (1 - sm)]], 5, '#3a3f50');
    ctx.restore();
    // sopracciglio triste (alto all'interno)
    line(ctx, [[ex - q * 50, ey - 88 - (1 - sm) * 18], [ex + q * 40, ey - 76 + (1 - sm) * 4]], 9, '#5a6072');
    ctx.restore();
  }
  // bocca
  const m = clamp(o.mouth || 0);
  if (m > 0.08) flat(ctx, ellipse(0, 110, 26, 10 + m * 20), '#4a4e60', 5, '#3a3f50');
  else if (sm > 0.2) curve(ctx, -46, 100, 0, 100 + 34 * sm, 46, 100, 7, '#3a3f50');
  else curve(ctx, -40, 118, 0, 98, 40, 118, 7, '#3a3f50');
  ctx.restore();
}
function mixHex(a, b, k) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }
/** banco di nebbia senza volto (avanza sulle isole) */
export function fogBank(ctx, x, y, s, t, a = 1, seed = 1) {
  if (a <= 0) return; const R = rng(seed);
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 14; i++) { const dx = (R() - 0.5) * 900, dy = (R() - 0.5) * 260; ctx.fillStyle = i % 2 ? '#9da3b2' : '#b4b9c6'; ctx.fill(circle(x + (dx + Math.sin(t * 0.6 + i) * 30) * s, y + dy * s, (120 + R() * 110) * s)); }
  ctx.restore();
}
/** piccole creature colorate (scappano dalla nebbia) */
export function critter(ctx, x, y, s, col, t, o = {}) {
  const run = o.run ?? 0, hop = run ? Math.abs(Math.sin(run * TAU)) * 26 : Math.abs(Math.sin(t * 3 + x)) * 6;
  ctx.save(); ctx.translate(x, y - hop * s); ctx.scale(s * (o.flip ? -1 : 1), s);
  for (const q of [-1, 1]) flat(ctx, ellipse(q * 22 + (run ? Math.sin(run * TAU + q) * 10 : 0), 2, 14, 9), dark(col, 0.25), 4);
  tone(ctx, ellipse(0, -48, 52, 48), col, dark(col, 0.2), 8, 0, 5);
  for (const q of [-1, 1]) { flat(ctx, ellipse(14 + q * 16, -56, 9, o.scared ? 12 : 10), '#fff', 3); ctx.fillStyle = '#2a1a30'; ctx.fill(circle(17 + q * 16, -55, 5)); }
  if (o.scared) flat(ctx, ellipse(18, -30, 7, 9), '#7a2a3a', 3); else curve(ctx, 8, -32, 18, -26, 28, -32, 4);
  ctx.restore();
}

// ---------------------------------------------------------------- l'armadio magico e il libro di Orsolo
export function wardrobe(ctx, x, y, s, t, open = 0, inside = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, rrect(-300, -900, 600, 900, 30), '#c98a56', '#a86c3e', 18, 0, 7);
  tone(ctx, rrect(-330, -950, 660, 70, 24), '#d9995f', '#b27742', 0, -10, 6);
  const ix = -260, iy = -860, iw = 520, ih = 820;
  if (open > 0.01) {
    ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
    if (inside) inside(ctx, ix, iy, iw, ih); ctx.restore();
    glow(ctx, 0, -450, 700, `rgba(255,240,200,${0.55 * open})`);
  } else flat(ctx, rrect(ix, iy, iw, ih, 10), '#5a3a2a', 0);
  // ante
  const ang = smooth(open);
  for (const q of [-1, 1]) {
    const w = 260 * Math.cos(ang * 1.35), hx = q * 260, edge = hx - q * w;
    const out = q * 260 * Math.sin(ang * 1.35) * 0.55;
    const p = blob([[hx, iy], [edge + out, iy - 30 * ang], [edge + out, iy + ih + 30 * ang], [hx, iy + ih]], 0.05);
    tone(ctx, p, ang > 0.6 ? '#b8784a' : '#d9995f', '#b27742', q * 10, 0, 6);
    if (w > 40) flat(ctx, circle(lerp(hx, edge + out, 0.85), -450, 14), '#ffd34d', 4);
  }
  ctx.restore();
}
/** libro aperto: (x,y) centro della rilegatura · pages(ctx, side, px, py, pw, ph) disegna l'illustrazione */
export function book(ctx, x, y, s, t, pages, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  flat(ctx, rrect(-560, -330, 1120, 680, 30), '#7a3a5a', 7);
  for (const q of [-1, 1]) {
    const p = blob([[0, -300], [q * 520, -310], [q * 530, 300], [0, 320]], 0.12);
    tone(ctx, p, '#fbf1d8', '#ead9b4', -q * 18, 0, 6);
    ctx.save(); ctx.clip(p);
    const px = q < 0 ? -500 : 30, py = -270, pw = 470, ph = 540;
    pages(ctx, q < 0 ? 'L' : 'R', px, py, pw, ph);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(240,215,170,0.35)'; ctx.fillRect(px - 40, py - 40, pw + 80, ph + 80);
    ctx.restore();
    const hi = q < 0 ? o.hiL : o.hiR;
    if (hi > 0) { ctx.save(); ctx.globalAlpha = hi; ctx.lineWidth = 12; ctx.strokeStyle = q < 0 ? '#ffd34d' : '#7fd8ff'; ctx.stroke(rrect(q < 0 ? -510 : 20, -285, 490, 570, 30)); ctx.restore(); }
  }
  line(ctx, [[0, -300], [0, 320]], 6, '#c9a87a');
  ctx.restore();
}

// ---------------------------------------------------------------- il Dito di Luce
/** linea di luce lungo pts, disegnata fino alla frazione k (0..1) · ritorna la punta */
export function lightTrail(ctx, pts, k, t, a = 1) {
  if (k <= 0 || a <= 0) return null;
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let rem = tot * clamp(k); const P = [pts[0]];
  for (let i = 1; i < pts.length && rem > 0; i++) { const d = L[i - 1]; if (rem >= d) { P.push(pts[i]); rem -= d; } else { const f = rem / d; P.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); rem = 0; } }
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const path = new Path2D(); path.moveTo(P[0][0], P[0][1]); for (const p of P.slice(1)) path.lineTo(p[0], p[1]);
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 46; ctx.strokeStyle = 'rgba(255,210,60,0.22)'; ctx.stroke(path);
  ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(255,220,80,0.55)'; ctx.stroke(path);
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineWidth = 9; ctx.strokeStyle = '#fff6c4'; ctx.stroke(path);
  const tip = P[P.length - 1];
  ctx.restore();
  if (k < 1) { glow(ctx, tip[0], tip[1], 90, 'rgba(255,230,120,0.9)', a); sparkle(ctx, tip[0], tip[1], 30 + 8 * Math.sin(t * 30), '#fffbe0', a); }
  const R = rng(Math.floor(t * 12)); for (let i = 0; i < 4; i++) { const p = P[Math.floor(R() * P.length)]; sparkle(ctx, p[0] + (R() - 0.5) * 40, p[1] + (R() - 0.5) * 40, 10 + R() * 10, '#fff1a0', a * 0.8); }
  return tip;
}
/** oggetto di luce solido (ponte, scala, scudo): riempimento giallo trasparente che sfarfalla */
export function lightSolid(ctx, path, t, a = 1, flick = 0) {
  if (a <= 0) return;
  const f = flick ? (0.6 + 0.4 * Math.abs(Math.sin(t * 23))) : 1;
  ctx.save(); ctx.globalAlpha *= a * f;
  ctx.fillStyle = 'rgba(255,224,90,0.62)'; ctx.fill(path); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,200,60,0.25)'; ctx.fill(path); ctx.restore();
  ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 34; ctx.strokeStyle = 'rgba(255,214,70,0.45)'; ctx.stroke(path);
  ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 9; ctx.strokeStyle = '#fff6c4'; ctx.stroke(path);
  ctx.restore();
}
