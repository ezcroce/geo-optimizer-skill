// Ambientazioni di "L'Ombra di Leo". Spazio "mondo" 1080x1920 (+ margini per zoom/pan).
// Casa = colori caldi (giallo, arancio, rosa); mistero = blu notte e viola.
import { OUT, TAU, tone, toneU, flat, ellipse, circle, rrect, blob, line, curve, clamp, lerp, noise1, glow, rng } from './draw.js';

export const X0 = -400, X1 = 1480, Y0 = -400, Y1 = 2320;
export function vgrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
export function vignette(ctx, col, k = 1) {
  const g = ctx.createRadialGradient(540, 960, 480, 540, 960, 1250);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col);
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = g; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore();
}
export function mix(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), ch = (p, s) => (p >> s) & 255;
  return `rgb(${Math.round(lerp(ch(pa, 16), ch(pb, 16), k))},${Math.round(lerp(ch(pa, 8), ch(pb, 8), k))},${Math.round(lerp(ch(pa, 0), ch(pb, 0), k))})`;
}
/** pennellate leggere (texture "dipinta") dentro un rettangolo */
function brush(ctx, x, y, w, h, col, n, seed, a = 0.08) {
  const R = rng(seed); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = 0; i < n; i++) ctx.fill(ellipse(x + R() * w, y + R() * h, 30 + R() * 90, 8 + R() * 18, (R() - 0.5) * 0.6));
  ctx.restore();
}
/** disegnino da bambino appeso con lo scotch */
export function kidDrawing(ctx, x, y, s, rot, kind, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(80,30,40,0.18)'; ctx.fill(rrect(-86, -66, 180, 140, 6));
  tone(ctx, rrect(-90, -70, 180, 140, 6), '#fffaf0', '#efe6d4', 0, -6, 4);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'sun') { ctx.fillStyle = '#ffcf3a'; ctx.fill(circle(-30, -15, 26)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(ctx, [[-30 + Math.cos(a) * 34, -15 + Math.sin(a) * 34], [-30 + Math.cos(a) * 48, -15 + Math.sin(a) * 48]], 5, '#ffa53a'); } line(ctx, [[-80, 50], [80, 50]], 6, '#5cc46a'); flat(ctx, blob([[30, 48], [30, 10], [55, -10], [80, 10], [80, 48]], 0.1), '#ff7a7a', 3); }
  else if (kind === 'rocket') { flat(ctx, blob([[0, -55], [22, -10], [22, 35], [-22, 35], [-22, -10]], 0.4), '#7ab8ff', 3); flat(ctx, circle(0, -5, 9), '#fff', 3); flat(ctx, blob([[-12, 38], [12, 38], [0, 62 + Math.sin(t * 12) * 3]], 0.3), '#ffa53a', 0); for (const [a, b] of [[-60, -40], [60, -30], [-50, 30], [55, 40]]) { ctx.fillStyle = '#ffcf3a'; ctx.fill(circle(a, b, 4)); } }
  else if (kind === 'cat') { flat(ctx, ellipse(0, 20, 40, 30), '#9aa0b2', 3); flat(ctx, circle(0, -20, 26), '#9aa0b2', 3); flat(ctx, blob([[-22, -34], [-14, -60], [-4, -42]], 0.2), '#9aa0b2', 3); flat(ctx, blob([[22, -34], [14, -60], [4, -42]], 0.2), '#9aa0b2', 3); ctx.fillStyle = '#ffd23f'; ctx.fill(circle(-9, -22, 5)); ctx.fill(circle(9, -22, 5)); }
  else if (kind === 'leo') { // autoritratto: Leo + ombra
    flat(ctx, circle(-30, -20, 22), '#ffd9bd', 3); flat(ctx, rrect(-48, 2, 36, 46, 8), '#ffc93a', 3); line(ctx, [[-44, -40], [-36, -52], [-28, -40], [-20, -52], [-14, -40]], 5, '#26222e');
    ctx.fillStyle = '#1a1424'; ctx.fill(circle(35, -20, 22)); ctx.fill(rrect(17, 2, 36, 46, 8)); ctx.fillStyle = '#fff'; ctx.fill(ellipse(28, -22, 5, 3)); ctx.fill(ellipse(42, -22, 5, 3));
  }
  else if (kind === 'house') { flat(ctx, rrect(-40, -5, 80, 60, 4), '#ff9ac0', 3); flat(ctx, blob([[-50, -5], [0, -50], [50, -5]], 0.05), '#d65a5a', 3); flat(ctx, rrect(-10, 20, 20, 35, 3), '#8a5a3c', 2); }
  ctx.fillStyle = 'rgba(255,255,240,0.7)'; ctx.save(); ctx.rotate(-0.2); ctx.fillRect(-30, -86, 60, 22); ctx.restore();
  ctx.restore();
}

// ----------------------------------------------------------------------------------- CAMERETTA DI LEO (sera, lampada accesa)
/** o: { night (0..1 → più blu), mirror (callback disegno riflesso), lamp, wallShadow (callback: disegnata dietro ai mobili, sopra la parete) } */
export function room(ctx, t, o = {}) {
  const n = o.night || 0;
  ctx.fillStyle = vgrad(ctx, Y0, 1400, [[0, mix('#ff9f6e', '#3b3378', n)], [1, mix('#ffc48a', '#5a4a96', n)]]); ctx.fillRect(X0, Y0, X1 - X0, 1820);
  brush(ctx, X0, Y0, X1 - X0, 1700, mix('#fff0c8', '#8a7ad0', n), 70, 3, 0.07);
  // carta da parati: righe verticali morbide
  ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = '#fff'; for (let x = X0; x < X1; x += 120) ctx.fillRect(x, Y0, 44, 1800); ctx.restore();
  // finestra (sinistra, notte fuori)
  const wx = 130, wy = 180, ww = 340, wh = 420;
  ctx.save(); ctx.clip(rrect(wx - ww / 2, wy, ww, wh, 30));
  if (o.windowFn) o.windowFn(ctx, wx, wy, ww, wh, t);
  else if (o.day) { ctx.fillStyle = vgrad(ctx, wy, wy + wh, [[0, '#7fc8ff'], [1, '#d8f0ff']]); ctx.fillRect(wx - ww / 2, wy, ww, wh); glow(ctx, wx + 70, wy + 110, 200, 'rgba(255,240,170,0.9)'); ctx.fillStyle = '#fff1a8'; ctx.fill(circle(wx + 70, wy + 110, 50)); cloudS(ctx, wx - 120 + Math.sin(t * 0.2) * 10, wy + 250, 0.55); ctx.fillStyle = '#8fd07a'; ctx.fill(blob([[wx - 200, wy + wh], [wx - 170, wy + 330], [wx - 60, wy + 300], [wx + 40, wy + 340], [wx + 200, wy + 310], [wx + 200, wy + wh]], 0.2)); } else {
  ctx.fillStyle = vgrad(ctx, wy, wy + wh, [[0, '#1b2a6b'], [1, '#4a3a8f']]); ctx.fillRect(wx - ww / 2, wy, ww, wh);
  const R2 = rng(4); for (let i = 0; i < 26; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,250,220,${0.3 + tw * 0.6})`; ctx.fill(circle(wx - ww / 2 + R2() * ww, wy + R2() * wh * 0.8, 2 + R2() * 2)); }
  ctx.fillStyle = '#fff4c8'; ctx.fill(circle(wx + 80, wy + 110, 46)); ctx.fillStyle = '#25337a'; ctx.fill(circle(wx + 102, wy + 96, 40));
  ctx.fillStyle = '#16204f'; ctx.fill(blob([[wx - 200, wy + wh], [wx - 170, wy + 330], [wx - 60, wy + 300], [wx + 40, wy + 340], [wx + 200, wy + 310], [wx + 200, wy + wh]], 0.2)); }
  ctx.restore();
  ctx.lineWidth = 24; ctx.strokeStyle = '#fff3e0'; ctx.stroke(rrect(wx - ww / 2, wy, ww, wh, 30)); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(rrect(wx - ww / 2 - 12, wy - 12, ww + 24, wh + 24, 36));
  line(ctx, [[wx, wy], [wx, wy + wh]], 12, '#fff3e0'); line(ctx, [[wx - ww / 2, wy + wh / 2], [wx + ww / 2, wy + wh / 2]], 12, '#fff3e0');
  for (const s of [-1, 1]) { const cx = wx + s * (ww / 2 + 30), sw = Math.sin(t * 0.9 + s) * 8; tone(ctx, blob([[cx - 50, wy - 40], [cx + 50, wy - 40], [cx + 46 + sw, wy + wh + 60], [cx - 56 + sw, wy + wh + 60]], 0.3), '#ff7fae', '#e05c8f', s * 18, 0, 6); }
  // disegni appesi (parete destra in alto)
  const dr = [[640, 330, -0.08, 'sun'], [850, 290, 0.06, 'rocket'], [1040, 360, -0.04, 'cat'], [740, 520, 0.05, 'house'], [960, 540, -0.07, 'leo']];
  for (const [x, y, r, k] of dr) { if (o.skipDrawing === k) { if (o.blankDrawing) o.blankDrawing(ctx, x, y, r); continue; } kidDrawing(ctx, x, y, 1, r + Math.sin(t * 1.3 + x) * 0.01, k, t); }
  // ghirlanda di lucine
  ctx.beginPath(); for (let i = 0; i <= 16; i++) { const x = 480 + i * 50, y = 170 + Math.sin(i / 16 * Math.PI) * 60; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = 3; ctx.strokeStyle = '#5a2a3a'; ctx.stroke();
  const cols = ['#ffe36b', '#ff8fb1', '#8fe3ff']; for (let i = 0; i <= 16; i++) { const x = 480 + i * 50, y = 182 + Math.sin(i / 16 * Math.PI) * 60, tw = 0.6 + 0.4 * Math.sin(t * 2.4 + i * 1.7); glow(ctx, x, y, 30, cols[i % 3], 0.5 * tw); ctx.fillStyle = cols[i % 3]; ctx.fill(ellipse(x, y, 8, 11)); }
  // specchio ovale sulla parete (destra, sopra il letto)
  if (!o.noMirror) mirror(ctx, 1130, 820, 0.8, t, o.mirror);
  // ombra proiettata sulla parete (dietro ai mobili)
  if (o.wallShadow) o.wallShadow(ctx);
  // pavimento
  const fy = 1400;
  ctx.fillStyle = vgrad(ctx, fy, Y1, [[0, mix('#d9825a', '#4a3570', n)], [1, mix('#b2603e', '#2e2050', n)]]); ctx.fillRect(X0, fy, X1 - X0, Y1 - fy);
  for (let i = 0; i < 9; i++) { const y = fy + 40 + i * i * 14 + i * 30; line(ctx, [[X0, y], [X1, y]], 3, 'rgba(80,20,20,0.22)'); }
  tone(ctx, rrect(X0, fy - 22, X1 - X0, 34, 0), mix('#fff0dc', '#8a7ab8', n), mix('#e8cdb0', '#6a5a98', n), 0, -8, 0);
  if (o.floorShadow) o.floorShadow(ctx);
  // tappeto tondo
  flat(ctx, ellipse(560, 1760, 440, 120), mix('#ffd34d', '#7a6ab8', n), 6); ctx.fillStyle = mix('#ffe58f', '#9a8ad0', n); ctx.fill(ellipse(560, 1760, 330, 86)); ctx.fillStyle = mix('#ffd34d', '#7a6ab8', n); ctx.fill(ellipse(560, 1760, 200, 50));
  // letto (destra)
  if (!o.noBed) {
    tone(ctx, rrect(840, 1150, 520, 340, 30), '#5aa0e0', '#3f80c0', 0, -14, 6);
    tone(ctx, rrect(800, 1300, 580, 230, 40), '#ff8f6e', '#e06f50', 0, -18, 6);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(circle(860 + i * 110, 1400 + (i % 2) * 40, 16)); }
    tone(ctx, rrect(880, 1210, 210, 100, 40), '#fffaf0', '#eadfce', 0, -10, 6);
  }
  // scrivania (sinistra) con lampada
  if (!o.noDesk) {
    tone(ctx, rrect(-140, 1090, 540, 44, 14), '#f2a35e', '#d0823f', 0, -10, 6);
    tone(ctx, rrect(-110, 1134, 480, 300, 10), '#e08f4e', '#be7038', 0, 0, 6);
    tone(ctx, rrect(150, 1160, 190, 120, 12), '#f2a35e', '#d0823f', 0, -8, 6); ctx.fillStyle = OUT; ctx.fill(circle(245, 1220, 9));
    const lg = 0.8 + 0.05 * Math.sin(t * 3) + (o.lamp ?? 0);
    glow(ctx, 60, 1000, 420, 'rgba(255,210,120,0.6)', lg);
    line(ctx, [[20, 1090], [20, 1010], [70, 940]], 12, '#ff6f91'); line(ctx, [[20, 1090], [20, 1010], [70, 940]], 4, OUT);
    tone(ctx, blob([[30, 910], [130, 900], [150, 970], [10, 985]], 0.4), '#ff6f91', '#d84f73', 0, -10, 6);
    tone(ctx, ellipse(20, 1088, 60, 14), '#ff6f91', '#d84f73', 0, -4, 5);
    tone(ctx, rrect(-70, 1020, 40, 70, 6), '#7ab8ff', '#5a98df', 4, 0, 5); tone(ctx, rrect(-30, 1030, 36, 60, 6), '#56c48c', '#3b9d6b', 4, 0, 5);
    // portamatite
    tone(ctx, rrect(300, 1020, 50, 70, 10), '#b28cff', '#8f6add', 4, 0, 5); line(ctx, [[312, 1020], [306, 975]], 8, '#ffcf3a'); line(ctx, [[330, 1020], [338, 985]], 8, '#ff6b6b');
  }
  // luce calda generale
  glow(ctx, 200, 900, 1300, 'rgba(255,170,90,0.25)', 1 - n * 0.8);
  if (o.day) glow(ctx, 130, 400, 900, 'rgba(255,245,200,0.35)');
  if (o.dark) { ctx.save(); ctx.globalAlpha = o.dark; ctx.fillStyle = '#0a0624'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore(); }
  vignette(ctx, mix('#5a1e30', '#0a0620', n).replace('rgb', 'rgba').replace(')', ',0.5)'));
}
/** specchio ovale con cornice; content(ctx) disegna dentro (riflesso) */
export function mirror(ctx, x, y, s, t, content) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const rx = 170, ry = 250;
  ctx.fillStyle = 'rgba(60,20,40,0.25)'; ctx.fill(ellipse(10, 14, rx + 30, ry + 30));
  tone(ctx, ellipse(0, 0, rx + 30, ry + 30), '#f5c04a', '#d49a2a', 0, -10, 6);
  const glass = ellipse(0, 0, rx, ry);
  ctx.save(); ctx.clip(glass);
  ctx.fillStyle = vgrad(ctx, -ry, ry, [[0, '#cfe9ff'], [1, '#9cc4ec']]); ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
  if (content) content(ctx);
  ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-rx, -60); ctx.lineTo(-rx + 90, -ry); ctx.lineTo(-rx + 150, -ry); ctx.lineTo(-rx, 40); ctx.fill();
  ctx.fillRect(40, -ry, 24, ry * 2);
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(glass);
  ctx.restore();
}

// ----------------------------------------------------------------------------------- STRADA VERSO SCUOLA (mattina, ombre lunghe)
/** o: { px: parallasse 0..1 } ; sole basso a destra → le ombre cadono verso sinistra */
export function street(ctx, t, o = {}) {
  const px = o.px || 0, cl = o.cloudy || 0, ss = o.sunset || 0;
  ctx.fillStyle = vgrad(ctx, Y0, 1300, cl ? [[0, '#8a93a8'], [0.6, '#b8bccb'], [1, '#c9c6cf']] : [[0, mix('#8fd0ff', '#ff8a6a', ss)], [0.6, mix('#ffe1b8', '#ffb070', ss)], [1, mix('#ffc8a8', '#ff9a7a', ss)]]); ctx.fillRect(X0, Y0, X1 - X0, 1800);
  if (!cl) { const sy = 880 + ss * 260; glow(ctx, 1150, sy, 700, ss ? 'rgba(255,170,90,0.95)' : 'rgba(255,230,160,0.9)', 0.9); ctx.fillStyle = ss ? '#ffd27a' : '#fff4c0'; ctx.fill(circle(1150, sy, 110)); }
  // nuvole
  for (let i = 0; i < (cl ? 9 : 4); i++) { const x = ((i * (cl ? 260 : 520) + t * 14 - px * 120) % 2000) - 500, y = 160 + (i % 2) * 180 + (cl ? (i % 3) * 90 : 0); cloudS(ctx, x, y, (0.9 + (i % 3) * 0.2) * (cl ? 1.5 : 1), cl ? ['#e3e5ee', '#d0d3df', '#f0f1f6'][i % 3] : '#ffffff'); }
  // case lontane (parallasse lenta)
  ctx.save(); ctx.translate(-px * 160, 0);
  const R = rng(13);
  for (let i = 0; i < 9; i++) { const x = -500 + i * 290, w = 230, h = 260 + R() * 200; ctx.fillStyle = ['#f6b3a0', '#ffd59a', '#c9b3f0', '#a8d8c8'][i % 4]; ctx.fill(rrect(x, 1180 - h, w, h + 40, 10)); ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 2; k++) ctx.fillRect(x + 40 + k * 100, 1180 - h + 50, 50, 60); }
  // scuola in fondo
  tone(ctx, rrect(1350, 860, 520, 340, 12), '#ffefb0', '#ead890', 0, -10, 6); flat(ctx, blob([[1330, 870], [1610, 740], [1890, 870]], 0.05), '#e06a5a', 6);
  ctx.fillStyle = OUT; ctx.font = '700 46px Fredoka'; ctx.textAlign = 'center'; ctx.fillText('SCUOLA', 1610, 950);
  ctx.restore();
  // case vicine (parallasse media)
  ctx.save(); ctx.translate(-px * 380, 0);
  const R3 = rng(23);
  for (let i = 0; i < 7; i++) {
    const x = -600 + i * 470, w = 420, h = 520 + R3() * 160, c = ['#ff9f7a', '#ffcf5a', '#ff8fb1', '#8fd3c0', '#b8a0ff'][i % 5];
    tone(ctx, rrect(x, 1300 - h, w, h, 14), c, mix(c, '#7a3a5a', 0.25), -16, 0, 6);
    flat(ctx, blob([[x - 20, 1310 - h], [x + w / 2, 1180 - h], [x + w + 20, 1310 - h]], 0.05), '#d0604e', 6);
    for (let k = 0; k < 2; k++) { tone(ctx, rrect(x + 60 + k * 190, 1300 - h + 90, 110, 130, 12), '#bfe6ff', '#8fc6ee', 0, 0, 5); line(ctx, [[x + 115 + k * 190, 1300 - h + 90], [x + 115 + k * 190, 1300 - h + 220]], 4); }
    tone(ctx, rrect(x + 150, 1080, 120, 220, 50), '#8a5a3c', '#6d4129', 0, 0, 5);
  }
  ctx.restore();
  // marciapiede e strada
  ctx.fillStyle = '#efd8c0'; ctx.fillRect(X0, 1300, X1 - X0, 500);
  ctx.save(); ctx.translate(-px * 700 % 240, 0); for (let x = X0 - 240; x < X1 + 240; x += 240) line(ctx, [[x, 1300], [x - 120, 1800]], 4, 'rgba(140,90,70,0.25)'); ctx.restore();
  line(ctx, [[X0, 1300], [X1, 1300]], 6, 'rgba(120,70,60,0.35)');
  tone(ctx, rrect(X0, 1790, X1 - X0, 40, 0), '#d8b8a0', '#c09a80', 0, -8, 0);
  ctx.fillStyle = '#6a6a88'; ctx.fillRect(X0, 1830, X1 - X0, 600);
  ctx.save(); ctx.translate(-px * 1000 % 300, 0); ctx.fillStyle = '#fff3c0'; for (let x = X0 - 300; x < X1 + 300; x += 300) ctx.fillRect(x, 2000, 160, 20); ctx.restore();
  // alberelli in primo piano (parallasse veloce) con ombre lunghe
  ctx.save(); ctx.translate(-px * 900, 0);
  for (const x of [-300, 600, 1500]) {
    if (!cl) ctx.save(); else { ctx.save(); ctx.globalAlpha = 0; }
    ctx.globalAlpha *= 0.28; ctx.fillStyle = '#5a2a5a'; ctx.beginPath(); ctx.moveTo(x - 14, 1600); ctx.lineTo(x - 520, 1640); ctx.lineTo(x - 560, 1580); ctx.lineTo(x + 14, 1590); ctx.fill(); ctx.restore();
    tone(ctx, rrect(x - 14, 1300, 28, 300, 10), '#9a6a45', '#7a4f31', 6, 0, 5);
    const cr = new Path2D(); for (const [dx, dy, r] of [[0, -40, 110], [-80, 20, 80], [80, 20, 85]]) cr.addPath(circle(x + dx + Math.sin(t + x) * 4, 1300 + dy, r));
    toneU(ctx, cr, '#7ccf6a', '#5aa850', -18, 12, 6);
  }
  ctx.restore();
  if (cl) { ctx.save(); ctx.globalAlpha = 0.28 * cl; ctx.fillStyle = '#8890a8'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore(); }
  if (ss) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.35 * ss; ctx.fillStyle = '#ff9a6a'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore(); }
  // velo di luce mattutina
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = cl ? 0 : 0.12; ctx.fillStyle = vgrad(ctx, 600, 1900, [[0, '#ffd090'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(X0, 600, X1 - X0, 1300); ctx.restore();
  vignette(ctx, 'rgba(120,50,60,0.35)');
}
export function cloudS(ctx, x, y, s, col = '#ffffff') {
  const p = new Path2D(); for (const [dx, dy, r] of [[0, 0, 60], [60, -30, 70], [130, -5, 58], [180, 15, 42], [-50, 15, 42], [70, 20, 60]]) p.addPath(circle(x + dx * s, y + dy * s, r * s));
  ctx.fillStyle = col; ctx.fill(p); ctx.fillStyle = 'rgba(255,170,150,0.25)'; ctx.fill(ellipse(x + 65 * s, y + 45 * s, 150 * s, 22 * s));
}

// ----------------------------------------------------------------------------------- CUCINA DELLA NONNA (calda)
export function kitchen(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, 1400, [[0, '#ffcf7a'], [1, '#ffb066']]); ctx.fillRect(X0, Y0, X1 - X0, 1800);
  brush(ctx, X0, Y0, X1 - X0, 1500, '#fff3d0', 60, 31, 0.08);
  // piastrelle dietro al piano
  ctx.save(); ctx.beginPath(); ctx.rect(X0, 820, X1 - X0, 300); ctx.clip();
  for (let y = 820; y < 1120; y += 70) for (let x = X0; x < X1; x += 70) { ctx.fillStyle = ((x + y) / 70) % 2 ? '#fff6e6' : '#ffe2c0'; ctx.fillRect(x + 3, y + 3, 64, 64); }
  ctx.restore();
  // finestra notte con tendina a quadretti
  const wx = 760, wy = 200;
  ctx.save(); ctx.clip(rrect(wx - 180, wy, 360, 380, 24)); ctx.fillStyle = vgrad(ctx, wy, wy + 380, o.sky === 'cloudy' ? [[0, '#8a93a8'], [1, '#c4c7d2']] : o.sky === 'day' ? [[0, '#ffb877'], [1, '#ffe0a8']] : [[0, '#2a2f7a'], [1, '#5a3f96']]); ctx.fillRect(wx - 180, wy, 360, 380);
  if (o.sky) { for (let i = 0; i < (o.sky === 'cloudy' ? 4 : 2); i++) cloudS(ctx, wx - 200 + i * 130 + Math.sin(t * 0.3 + i) * 10, wy + 90 + (i % 2) * 120, 0.7, o.sky === 'cloudy' ? '#e3e5ee' : '#fff4e0'); } else {
  ctx.fillStyle = '#fff4c8'; ctx.fill(circle(wx - 60, wy + 100, 40)); const R2 = rng(8); for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(255,250,220,${0.4 + 0.4 * Math.sin(t * 2 + i)})`; ctx.fill(circle(wx - 180 + R2() * 360, wy + R2() * 300, 2.5)); } } ctx.restore();
  ctx.lineWidth = 22; ctx.strokeStyle = '#fff3e0'; ctx.stroke(rrect(wx - 180, wy, 360, 380, 24)); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(rrect(wx - 191, wy - 11, 382, 402, 30));
  const cur = blob([[wx - 210, wy - 30], [wx + 210, wy - 30], [wx + 210, wy + 90 + Math.sin(t) * 4], [wx, wy + 120], [wx - 210, wy + 90 + Math.sin(t) * 4]], 0.4);
  tone(ctx, cur, '#ff8f8f', '#e06a6a', 0, -10, 6);
  ctx.save(); ctx.clip(cur); ctx.fillStyle = 'rgba(255,255,255,0.45)'; for (let x = wx - 220; x < wx + 220; x += 40) for (let y = wy - 40; y < wy + 130; y += 40) if (((x + y) / 40) % 2 === 0) ctx.fillRect(x, y, 20, 20); ctx.restore();
  // mensola con barattoli
  tone(ctx, rrect(-200, 560, 620, 28, 8), '#c98d5c', '#a56c3f', 0, -6, 5);
  for (const [x, c, h] of [[-120, '#ff6b6b', 110], [-20, '#ffd34d', 90], [80, '#7ccf6a', 120], [190, '#b28cff', 100], [300, '#ff9ac0', 80]]) { tone(ctx, rrect(x - 40, 560 - h, 80, h, 16), '#fff6ee', '#e8dccc', 0, -6, 5); flat(ctx, rrect(x - 44, 560 - h - 16, 88, 22, 8), c, 5); flat(ctx, rrect(x - 26, 560 - h / 2 - 16, 52, 34, 6), c, 3); }
  // orologio da cucina
  drawWallClock(ctx, 320, 300, 78, o.clockH ?? 22, o.clockM ?? 15);
  // lampada a sospensione
  line(ctx, [[540, Y0], [540, 160]], 6); tone(ctx, blob([[440, 240], [640, 240], [590, 150], [490, 150]], 0.3), '#ff7f50', '#e0602f', 0, -8, 6);
  glow(ctx, 540, 300, 900, 'rgba(255,220,140,0.55)', 0.9 + 0.04 * Math.sin(t * 2));
  ctx.fillStyle = '#fff6c8'; ctx.fill(ellipse(540, 244, 60, 14));
  // mobili bassi e piano di lavoro
  tone(ctx, rrect(X0, 1110, X1 - X0, 40, 6), '#f2e2c8', '#d8c4a6', 0, -8, 6);
  tone(ctx, rrect(X0, 1150, X1 - X0, 300, 0), '#7fc8b0', '#5fa890', 0, 0, 6);
  for (let x = -380; x < 1480; x += 260) { ctx.lineWidth = 5; ctx.strokeStyle = '#4f9078'; ctx.stroke(rrect(x + 20, 1180, 220, 230, 14)); flat(ctx, circle(x + 210, 1300, 10), '#ffd34d', 4); }
  // pavimento a scacchi
  const fy = 1450; ctx.fillStyle = '#e8a06a'; ctx.fillRect(X0, fy, X1 - X0, Y1 - fy);
  ctx.save(); ctx.beginPath(); ctx.rect(X0, fy, X1 - X0, Y1 - fy); ctx.clip(); ctx.fillStyle = '#d38552';
  for (let r = 0; r < 12; r++) { const y0 = fy + r * r * 10 + r * 40, y1 = fy + (r + 1) * (r + 1) * 10 + (r + 1) * 40; for (let c = -10; c < 12; c++) if ((r + c) % 2) { const x0 = 540 + (c * 140 - 540 + 70) * (1 + r * 0.25), x1 = 540 + ((c + 1) * 140 - 540 + 70) * (1 + r * 0.25); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); } }
  ctx.restore();
  vignette(ctx, 'rgba(110,40,30,0.45)');
}
export function drawWallClock(ctx, x, y, r, h, m, gl = 0) {
  if (gl > 0) glow(ctx, x, y, r * 2.4, 'rgba(255,220,120,0.9)', gl);
  tone(ctx, circle(x, y, r), '#fffaf0', '#ece0c8', 0, -10, 7);
  ctx.lineWidth = 12; ctx.strokeStyle = '#5aa0e0'; ctx.beginPath(); ctx.arc(x, y, r - 6, 0, TAU); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, [[x + Math.sin(a) * r * 0.7, y - Math.cos(a) * r * 0.7], [x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8]], i % 3 ? 4 : 7); }
  const am = m / 60 * TAU, ah = (h % 12 + m / 60) / 12 * TAU;
  line(ctx, [[x, y], [x + Math.sin(ah) * r * 0.45, y - Math.cos(ah) * r * 0.45]], 10);
  line(ctx, [[x, y], [x + Math.sin(am) * r * 0.66, y - Math.cos(am) * r * 0.66]], 7);
  ctx.fillStyle = '#ff6b6b'; ctx.fill(circle(x, y, 9));
}

// ----------------------------------------------------------------------------------- PIANO DEL TAVOLO VISTO DALL'ALTO (scena 5)
export function tableTop(ctx, t) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#d98a52'], [0.5, '#e8a064'], [1, '#c87844']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  const R = rng(19);
  for (let i = 0; i < 24; i++) { const y = Y0 + i * 120 + R() * 40; ctx.beginPath(); ctx.moveTo(X0, y); for (let x = X0; x <= X1; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.004 + i) * 16); ctx.lineWidth = 3 + R() * 4; ctx.strokeStyle = 'rgba(120,50,20,0.18)'; ctx.stroke(); }
  // tovaglietta a quadri
  ctx.save(); ctx.translate(540, 980); ctx.rotate(-0.03); ctx.fillStyle = '#fff2e0'; ctx.fill(rrect(-500, -620, 1000, 1240, 30));
  ctx.clip(rrect(-500, -620, 1000, 1240, 30)); ctx.fillStyle = 'rgba(255,110,110,0.35)'; for (let x = -500; x < 500; x += 100) ctx.fillRect(x, -620, 50, 1240); for (let y = -620; y < 620; y += 100) ctx.fillRect(-500, y, 1000, 50);
  ctx.restore();
  glow(ctx, 540, 600, 1100, 'rgba(255,220,150,0.5)', 0.8);
  vignette(ctx, 'rgba(90,30,20,0.55)');
}

// ----------------------------------------------------------------------------------- CORRIDOIO (luci che tremolano)
/** o: { flick: luminosità 0..1 (calcolata fuori), stretch: 0..1 allungamento ombre dei mobili } */
export function hallway(ctx, t, o = {}) {
  const L = o.flick ?? 1, st = o.stretch || 0;
  ctx.fillStyle = vgrad(ctx, Y0, 1500, [[0, mix('#1d1840', '#5a4a9a', L * 0.5)], [1, mix('#2d2560', '#7a62b0', L * 0.5)]]); ctx.fillRect(X0, Y0, X1 - X0, 1900);
  brush(ctx, X0, Y0, X1 - X0, 1600, '#8a7ad0', 60, 41, 0.06);
  // boiserie
  tone(ctx, rrect(X0, 1000, X1 - X0, 420, 0), mix('#3a2d6a', '#6a54a8', L * 0.5), mix('#2d2256', '#54428a', L * 0.5), 0, 0, 0);
  for (let x = -360; x < 1480; x += 300) { ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,10,50,0.5)'; ctx.stroke(rrect(x, 1040, 240, 330, 14)); }
  // porte
  for (const x of [-60, 900]) { tone(ctx, rrect(x - 140, 560, 280, 860, 20), mix('#4a3a7a', '#8a6ab8', L * 0.5), mix('#3a2c66', '#6a4f9a', L * 0.5), 0, 0, 6); flat(ctx, circle(x + 100, 1000, 14), '#e0b04a', 4); }
  // quadro
  ctx.save(); ctx.translate(430, 640); ctx.rotate(-0.03); tone(ctx, rrect(-130, -100, 260, 200, 10), '#c99a2e', '#a07a1e', 0, -6, 6); ctx.fillStyle = mix('#2a3a7a', '#6a8ad0', L * 0.5); ctx.fillRect(-105, -76, 210, 152); ctx.fillStyle = '#fff4c8'; ctx.fill(circle(40, -30, 22)); ctx.fillStyle = '#1a2450'; ctx.fill(blob([[-105, 76], [-60, 0], [0, 40], [60, -10], [105, 76]], 0.3)); ctx.restore();
  // pavimento
  const fy = 1420; ctx.fillStyle = vgrad(ctx, fy, Y1, [[0, mix('#2a2050', '#5a4888', L * 0.5)], [1, '#140f2e']]); ctx.fillRect(X0, fy, X1 - X0, Y1 - fy);
  for (let i = 0; i < 9; i++) { const y = fy + 40 + i * i * 14 + i * 30; line(ctx, [[X0, y], [X1, y]], 3, 'rgba(10,5,30,0.35)'); }
  // passatoia
  flat(ctx, blob([[300, fy + 20], [780, fy + 20], [1000, Y1], [80, Y1]], 0.05), mix('#7a3a6a', '#c0609a', L * 0.4), 0);
  // ombre dei mobili che si allungano (morbide, verso l'alto sulla parete)
  ctx.save(); ctx.fillStyle = 'rgba(8,4,20,0.75)';
  const sh = (x, w, h) => { ctx.beginPath(); ctx.moveTo(x - w / 2, 1420); ctx.lineTo(x + w / 2, 1420); ctx.lineTo(x + w / 2 + 40 + st * 120, 1420 - h - st * 420); ctx.lineTo(x - w / 2 + 40 + st * 120, 1420 - h - st * 420); ctx.closePath(); ctx.fill(); };
  sh(300, 120, 420); sh(760, 90, 520);
  // pomello/attaccapanni come sagome
  ctx.beginPath(); ctx.arc(760 + 40 + st * 120 + 50, 1420 - 520 - st * 420, 50, 0, TAU); ctx.fill();
  ctx.restore();
  // tavolino (sx) e attaccapanni (dx)
  tone(ctx, rrect(170, 1250, 260, 30, 10), '#8a5a3c', '#6d4129', 0, -6, 6);
  for (const dx of [190, 400]) tone(ctx, rrect(dx, 1280, 22, 180, 6), '#8a5a3c', '#6d4129', 4, 0, 5);
  tone(ctx, rrect(240, 1180, 70, 70, 14), '#e8a0c0', '#c880a0', 0, -6, 5); // vasetto
  tone(ctx, rrect(745, 900, 30, 560, 10), '#6d4129', '#4f2c1a', 4, 0, 5);
  for (const s of [-1, 1]) line(ctx, [[760, 920], [760 + s * 70, 880]], 12, '#6d4129');
  tone(ctx, blob([[690, 930], [830, 930], [850, 1150], [670, 1150]], 0.3), '#ffc93a', '#e0a020', 0, -8, 5);  // felpa appesa
  // plafoniere
  for (const x of [200, 760]) {
    const a = L * (0.85 + 0.15 * noise1(t * 7 + x));
    glow(ctx, x, 120, 700, 'rgba(200,180,255,0.55)', a);
    tone(ctx, ellipse(x, 100, 90, 34), a > 0.4 ? '#fff4d8' : '#8a80aa', '#cfc0a8', 0, 0, 5);
  }
  vignette(ctx, 'rgba(5,2,20,0.75)');
}

// ----------------------------------------------------------------------------------- GIARDINO DI NOTTE (luna piena, lucciole)
export function garden(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, 1300, [[0, '#0e1240'], [0.6, '#2c2470'], [1, '#4a3a8a']]); ctx.fillRect(X0, Y0, X1 - X0, 1800);
  const R = rng(51);
  for (let i = 0; i < 90; i++) { const x = X0 + R() * (X1 - X0), y = Y0 + R() * 1400, tw = 0.5 + 0.5 * Math.sin(t * (1 + R() * 3) + i); ctx.fillStyle = `rgba(255,250,230,${0.25 + 0.6 * tw})`; ctx.fill(circle(x, y, 1.5 + R() * 2.5)); }
  // luna piena
  const mx = o.moonX ?? 760, my = o.moonY ?? 330;
  glow(ctx, mx, my, 520, 'rgba(220,220,255,0.6)'); ctx.fillStyle = '#fff8dc'; ctx.fill(circle(mx, my, 150));
  ctx.fillStyle = 'rgba(220,210,180,0.55)'; for (const [dx, dy, r] of [[-50, -30, 30], [40, 30, 22], [-10, 60, 16], [60, -50, 14]]) ctx.fill(circle(mx + dx, my + dy, r));
  // casa con finestra accesa (sx) e alberi
  tone(ctx, rrect(-420, 640, 600, 760, 10), '#3a3070', '#2c2458', 0, 0, 6);
  flat(ctx, blob([[-440, 650], [-120, 420], [200, 650]], 0.05), '#2a2050', 6);
  glow(ctx, 40, 900, 320, 'rgba(255,200,110,0.7)', 0.9); tone(ctx, rrect(-30, 820, 150, 170, 14), '#ffcf6a', '#f0a840', 0, 0, 5); line(ctx, [[45, 820], [45, 990]], 5); line(ctx, [[-30, 905], [120, 905]], 5);
  for (const [x, y, s] of [[1050, 1350, 1.3], [380, 1300, 0.9]]) {
    tone(ctx, rrect(x - 26 * s, y - 300 * s, 52 * s, 300 * s, 14), '#3a2a50', '#2a1c3c', 8, 0, 6);
    const cr = new Path2D(); for (const [dx, dy, r] of [[0, -380, 150], [-110, -300, 110], [110, -300, 115], [0, -470, 110]]) cr.addPath(circle(x + dx * s + Math.sin(t * 0.6 + x) * 5, y + dy * s, r * s));
    toneU(ctx, cr, '#2a4a6a', '#1e3652', -20 * s, 18 * s, 6);
  }
  // staccionata
  for (let x = -380; x < 1480; x += 90) { tone(ctx, blob([[x, 1400], [x, 1200], [x + 25, 1170], [x + 50, 1200], [x + 50, 1400]], 0.1), '#d8d0f0', '#a8a0d0', 0, 0, 5); }
  tone(ctx, rrect(X0, 1260, X1 - X0, 24, 6), '#d8d0f0', '#a8a0d0', 0, -4, 5);
  // prato
  const fy = 1380; ctx.fillStyle = vgrad(ctx, fy, Y1, [[0, '#2f6a6a'], [1, '#173a48']]); ctx.fillRect(X0, fy, X1 - X0, Y1 - fy);
  ctx.fillStyle = 'rgba(200,220,255,0.12)'; ctx.fill(ellipse(560, 1720, 520, 160));     // pozza di luce lunare
  const R3 = rng(61);
  for (let i = 0; i < 70; i++) { const x = X0 + R3() * (X1 - X0), y = fy + 20 + R3() * 900, sw = Math.sin(t * 1.5 + i) * 4; line(ctx, [[x, y], [x - 6 + sw, y - 26]], 4, '#4a8a7a'); line(ctx, [[x, y], [x + 8 + sw, y - 20]], 4, '#3f7a6a'); }
  // fiorellini notturni
  for (let i = 0; i < 16; i++) { const x = X0 + 200 + R3() * 1500, y = fy + 60 + R3() * 700; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; ctx.fillStyle = '#d8c8ff'; ctx.fill(circle(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 5)); } ctx.fillStyle = '#ffe08a'; ctx.fill(circle(x, y, 4)); }
  if (o.floorShadow) o.floorShadow(ctx);
  if (!o.noFlies) fireflies(ctx, t, 26, 61);
  vignette(ctx, 'rgba(5,2,25,0.6)');
}
export function fireflies(ctx, t, n = 20, seed = 7, a = 1) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const bx = X0 + 300 + R() * 1300, by = 500 + R() * 1500, x = bx + noise1(t * 0.3 + i * 7) * 120, y = by + noise1(t * 0.25 + i * 3) * 90;
    const k = (0.5 + 0.5 * Math.sin(t * (1.5 + R() * 2) + i * 2)) * a;
    glow(ctx, x, y, 40, 'rgba(220,255,140,0.9)', k); ctx.fillStyle = `rgba(250,255,200,${k})`; ctx.fill(circle(x, y, 4));
  }
}
