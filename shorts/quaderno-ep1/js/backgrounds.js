// Ambientazioni: cameretta di notte, parco di giorno (anche con pioggia), soffitta. Spazio "mondo" 1080x1920 (+ margini per i movimenti di camera).
import { OUT, TAU, tone, toneU, flat, ellipse, circle, rrect, blob, fluffy, line, curve, clamp, lerp, noise1, sparkle, glow, rng } from './draw.js';

function vgrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
const X0 = -400, X1 = 1480, Y0 = -400, Y1 = 2320;   // area coperta (margine per zoom/pan)

// ----------------------------------------------------------------------------------- CAMERETTA (notte)
export function bedroom(ctx, t, o = {}) {
  const clockH = o.clockH ?? 0, clockM = o.clockM ?? 0;
  // parete
  ctx.fillStyle = vgrad(ctx, Y0, 1500, [[0, '#24204f'], [1, '#3b3274']]); ctx.fillRect(X0, Y0, X1 - X0, 1900);
  // carta da parati: stelline tenui
  const R = rng(7); ctx.fillStyle = 'rgba(255,230,180,0.10)';
  for (let i = 0; i < 70; i++) { const x = X0 + R() * (X1 - X0), y = Y0 + R() * 1850; ctx.fill(circle(x, y, 3 + R() * 4)); }
  // finestra ad arco con cielo notturno
  const wx = 560, wy = 260, ww = 420, wh = 560;
  const win = new Path2D(); win.moveTo(wx - ww / 2, wy + wh); win.lineTo(wx - ww / 2, wy + ww / 2); win.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0); win.lineTo(wx + ww / 2, wy + wh); win.closePath();
  ctx.save(); ctx.clip(win);
  ctx.fillStyle = vgrad(ctx, wy, wy + wh, [[0, '#0f1a44'], [1, '#2c3f86']]); ctx.fillRect(wx - ww, wy, ww * 2, wh);
  const R2 = rng(3);
  for (let i = 0; i < 40; i++) { const x = wx - ww / 2 + R2() * ww, y = wy + R2() * wh * 0.9, tw = 0.5 + 0.5 * Math.sin(t * (1.5 + R2() * 3) + i); ctx.fillStyle = `rgba(255,250,220,${0.35 + tw * 0.6})`; ctx.fill(circle(x, y, 1.5 + R2() * 2.5)); }
  // luna crescente
  glow(ctx, wx + 90, wy + 170, 200, 'rgba(255,240,190,0.55)');
  ctx.fillStyle = '#fff4c8'; ctx.fill(circle(wx + 90, wy + 170, 70));
  ctx.fillStyle = '#16245a'; ctx.fill(circle(wx + 122, wy + 150, 62));
  // tetti lontani
  ctx.fillStyle = '#141b3f'; ctx.fill(blob([[wx - 260, wy + wh], [wx - 230, wy + 470], [wx - 120, wy + 430], [wx - 40, wy + 480], [wx + 60, wy + 450], [wx + 160, wy + 490], [wx + 260, wy + 460], [wx + 260, wy + wh]], 0.2));
  ctx.fillStyle = '#ffd36b'; for (const [a, b] of [[-150, 500], [-60, 520], [120, 525]]) ctx.fillRect(wx + a, wy + b, 18, 22);
  ctx.restore();
  ctx.lineWidth = 26; ctx.strokeStyle = '#f2e3ff'; ctx.stroke(win); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(win);
  line(ctx, [[wx, wy + 10], [wx, wy + wh]], 14, '#f2e3ff'); line(ctx, [[wx - ww / 2, wy + 330], [wx + ww / 2, wy + 330]], 14, '#f2e3ff');
  // davanzale
  tone(ctx, rrect(wx - ww / 2 - 40, wy + wh - 6, ww + 80, 40, 12), '#f2e3ff', '#c9b7e6', 0, -8, 6);
  // raggio di luna
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.09 + 0.02 * Math.sin(t * 0.7);
  ctx.fillStyle = '#bcd4ff'; ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy + wh); ctx.lineTo(wx + ww / 2, wy + 300); ctx.lineTo(wx + 420, 1900); ctx.lineTo(wx - 520, 1900); ctx.closePath(); ctx.fill(); ctx.restore();
  // tende che ondeggiano
  for (const s of [-1, 1]) {
    const cx = wx + s * (ww / 2 + 40), sway = Math.sin(t * 0.9 + s) * 10;
    const cur = blob([[cx - 70, wy - 60], [cx + 70, wy - 60], [cx + 60 + sway, wy + 300], [cx + 90 + sway * 1.5, wy + wh + 90], [cx - 80 + sway * 1.5, wy + wh + 90], [cx - 60 + sway, wy + 300]], 0.35);
    tone(ctx, cur, '#d36fae', '#a94e8b', s * 22, 0, 6);
    for (let k = -1; k <= 1; k++) curve(ctx, cx + k * 30, wy - 40, cx + k * 34 + sway, wy + 300, cx + k * 40 + sway * 1.5, wy + wh + 70, 4, '#a94e8b');
  }
  tone(ctx, rrect(wx - ww / 2 - 140, wy - 80, ww + 280, 26, 13), '#c9a06a', '#a27a48', 0, -6, 6);
  // lucine (ghirlanda) sulla parete
  ctx.beginPath(); ctx.moveTo(-60, 120);
  for (let i = 0; i <= 20; i++) { const x = -60 + i * 62, y = 120 + Math.sin(i / 20 * Math.PI * 3) * 40 + 30; ctx.lineTo(x, y); }
  ctx.lineWidth = 3; ctx.strokeStyle = '#1a1538'; ctx.stroke();
  const cols = ['#ffd36b', '#ff8fb1', '#8fe3ff', '#b7ff8f'];
  for (let i = 0; i <= 20; i++) { const x = -60 + i * 62, y = 120 + Math.sin(i / 20 * Math.PI * 3) * 40 + 44; const tw = 0.6 + 0.4 * Math.sin(t * 2.2 + i * 1.7); glow(ctx, x, y, 34, cols[i % 4], 0.5 * tw); ctx.fillStyle = cols[i % 4]; ctx.fill(ellipse(x, y, 9, 12)); }
  // orologio da parete (mostra l'ora della scena)
  drawWallClock(ctx, 170, 520, 92, clockH, clockM, o.clockGlow || 0);
  // poster
  ctx.save(); ctx.translate(900, 980); ctx.rotate(0.05);
  tone(ctx, rrect(-90, -120, 180, 240, 10), '#ffefc2', '#efd9a0', 0, -10, 6);
  ctx.fillStyle = '#7dd3a8'; ctx.fill(circle(0, -20, 55)); ctx.fillStyle = '#ffcb3d'; ctx.fill(circle(25, -45, 22));
  ctx.fillStyle = OUT; ctx.font = '700 30px Fredoka'; ctx.textAlign = 'center'; ctx.fillText('AVVENTURA', 0, 80);
  ctx.restore();
  // pavimento in legno
  const fy = 1380;
  ctx.fillStyle = vgrad(ctx, fy, Y1, [[0, '#5b3c5e'], [1, '#3c2442']]); ctx.fillRect(X0, fy, X1 - X0, Y1 - fy);
  for (let i = 0; i < 9; i++) { const y = fy + 40 + i * i * 14 + i * 30; line(ctx, [[X0, y], [X1, y]], 3, 'rgba(30,10,40,0.35)'); }
  tone(ctx, rrect(X0, fy - 20, X1 - X0, 34, 0), '#7a5579', '#5e3f5e', 0, -8, 0);
  // tappeto tondo
  flat(ctx, ellipse(560, 1720, 430, 120), '#e889a8', 6); ctx.fillStyle = '#f7b1c7'; ctx.fill(ellipse(560, 1720, 320, 84)); ctx.fillStyle = '#e889a8'; ctx.fill(ellipse(560, 1720, 200, 50));
  // letto (destra)
  if (!o.noBed) {
    tone(ctx, rrect(800, 1170, 520, 330, 30), '#8a5fb8', '#6c449a', 0, -14, 6);   // testata/struttura
    tone(ctx, rrect(760, 1300, 560, 220, 40), '#3fb8b0', '#2b928b', 0, -18, 6);   // coperta
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#ffffff55'; ctx.fill(circle(820 + i * 110, 1400 + (i % 2) * 40, 16)); }
    tone(ctx, rrect(840, 1220, 210, 100, 40), '#fff4fb', '#e3d3ee', 0, -10, 6);   // cuscino
    tone(ctx, rrect(780, 1490, 40, 110, 12), '#8a5fb8', '#6c449a', 6, 0, 6);
  }
  // scrivania (sinistra) con lampada
  if (!o.noDesk) {
    tone(ctx, rrect(-120, 1080, 520, 44, 14), '#c98d5c', '#a56c3f', 0, -10, 6);
    tone(ctx, rrect(-90, 1124, 460, 300, 10), '#b47a4b', '#94603a', 0, 0, 6);
    tone(ctx, rrect(150, 1150, 190, 120, 12), '#c98d5c', '#a56c3f', 0, -8, 6); ctx.fillStyle = OUT; ctx.fill(circle(245, 1210, 9));
    // lampada
    const lg = 0.75 + 0.05 * Math.sin(t * 3) + (o.lamp ?? 0);
    glow(ctx, 60, 990, 360, 'rgba(255,200,110,0.55)', lg);
    line(ctx, [[20, 1080], [20, 1000], [70, 930]], 12, '#ffb84d'); line(ctx, [[20, 1080], [20, 1000], [70, 930]], 4, OUT);
    tone(ctx, blob([[30, 900], [130, 890], [150, 960], [10, 975]], 0.4), '#ffb84d', '#e08f2a', 0, -10, 6);
    tone(ctx, ellipse(20, 1078, 60, 14), '#ffb84d', '#e08f2a', 0, -4, 5);
    // libri
    tone(ctx, rrect(-60, 1010, 40, 70, 6), '#ff6b6b', '#d64c4c', 4, 0, 5); tone(ctx, rrect(-20, 1020, 36, 60, 6), '#56c48c', '#3b9d6b', 4, 0, 5);
  }
  // vignetta notte
  vignette(ctx, 'rgba(10,6,30,0.55)');
}
export function drawWallClock(ctx, x, y, r, h, m, gl = 0) {
  if (gl > 0) glow(ctx, x, y, r * 2.4, 'rgba(255,220,120,0.9)', gl);
  tone(ctx, circle(x, y, r), '#fff7e6', '#e9dcc0', 0, -10, 7);
  ctx.lineWidth = 12; ctx.strokeStyle = '#ff8fb1'; ctx.beginPath(); ctx.arc(x, y, r - 6, 0, TAU); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, [[x + Math.sin(a) * r * 0.72, y - Math.cos(a) * r * 0.72], [x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8]], i % 3 ? 4 : 7); }
  const am = m / 60 * TAU, ah = (h % 12 + m / 60) / 12 * TAU;
  line(ctx, [[x, y], [x + Math.sin(ah) * r * 0.45, y - Math.cos(ah) * r * 0.45]], 10);
  line(ctx, [[x, y], [x + Math.sin(am) * r * 0.66, y - Math.cos(am) * r * 0.66]], 7);
  ctx.fillStyle = '#ff6b6b'; ctx.fill(circle(x, y, 9));
}
export function vignette(ctx, col, k = 1) {
  const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col);
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = g; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore();
}

// ----------------------------------------------------------------------------------- PARCO (giorno)
export function park(ctx, t, o = {}) {
  const rain = o.rain || 0;   // 0..1
  const sky = ctx.createLinearGradient(0, Y0, 0, 1300);
  sky.addColorStop(0, mix('#7fcbff', '#7d8aa6', rain)); sky.addColorStop(1, mix('#d8f2ff', '#b9c2d3', rain));
  ctx.fillStyle = sky; ctx.fillRect(X0, Y0, X1 - X0, 1800);
  // sole
  if (rain < 1) { glow(ctx, 860, 250, 300, 'rgba(255,240,170,0.9)', 1 - rain); ctx.save(); ctx.globalAlpha = 1 - rain; ctx.fillStyle = '#fff1a8'; ctx.fill(circle(860, 250, 90)); ctx.restore(); }
  // nuvole che scorrono
  const R = rng(11);
  for (let i = 0; i < 6; i++) {
    const sp = 12 + R() * 14, y = 120 + R() * 520, s = 0.7 + R() * 0.8;
    let x = ((R() * 1800 + t * sp) % 1900) - 500;
    cloud(ctx, x, y, s, mix('#ffffff', '#8a93a8', rain));
  }
  if (rain > 0) for (let i = 0; i < 4; i++) cloud(ctx, -200 + i * 420 + Math.sin(t * 0.3 + i) * 30, 150 + (i % 2) * 120 - (1 - rain) * 500, 1.6, '#6f7891');
  // colline lontane / vicine
  ctx.fillStyle = mix('#a6dd8a', '#7f9a7a', rain); ctx.fill(blob([[X0, 1200], [-100, 1020], [250, 1080], [600, 980], [950, 1060], [1300, 990], [X1, 1100], [X1, 1500], [X0, 1500]], 0.5));
  for (const [x, y, s] of [[60, 1080, 0.55], [340, 1060, 0.45], [1010, 1050, 0.5]]) tree(ctx, x, y, s, t, rain, true);
  ctx.fillStyle = mix('#79c95f', '#5f8a5a', rain); ctx.fill(blob([[X0, 1400], [0, 1260], [400, 1320], [800, 1250], [1200, 1300], [X1, 1260], [X1, Y1], [X0, Y1]], 0.5));
  // sentiero
  ctx.fillStyle = mix('#f2d9a6', '#c9b896', rain); ctx.fill(blob([[380, 1290], [520, 1290], [760, 1600], [1080, 2400], [-100, 2400], [250, 1600]], 0.4));
  ctx.fillStyle = mix('#e4c48a', '#b3a283', rain); for (let i = 0; i < 9; i++) { const y = 1350 + i * i * 12; ctx.fill(ellipse(470 + Math.sin(i * 2.1) * (60 + i * 25), y, 14 + i * 3, 6 + i)); }
  // alberi grandi ai lati
  tree(ctx, -40, 1500, 1.25, t, rain);
  tree(ctx, 1090, 1460, 1.15, t + 1, rain);
  // panchina + lampione
  if (!o.noBench) bench(ctx, 830, 1560, 0.9, rain);
  // cespugli
  for (const [x, y, s] of [[180, 1640, 1], [930, 1760, 1.1], [-40, 1880, 1.2]]) bush(ctx, x, y, s, rain, t);
  // fiori
  const R3 = rng(5);
  for (let i = 0; i < 28; i++) { const x = X0 + 300 + R3() * 1300, y = 1350 + R3() * 700; if (Math.abs(x - 500 - (y - 1300) * 0.25) < 220) continue; const c = ['#ff8fb1', '#fff', '#ffd34d', '#b28cff'][i % 4]; const sw = Math.sin(t * 2 + i) * 3; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; ctx.fillStyle = c; ctx.fill(circle(x + sw + Math.cos(a) * 8, y + Math.sin(a) * 8, 6)); } ctx.fillStyle = '#ffb02e'; ctx.fill(circle(x + sw, y, 5)); }
  if (rain > 0) rainFx(ctx, t, rain);
  vignette(ctx, `rgba(40,30,70,${0.25 + rain * 0.25})`);
}
function mix(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const r = Math.round(lerp(ch(pa, 16), ch(pb, 16), k)), g = Math.round(lerp(ch(pa, 8), ch(pb, 8), k)), bl = Math.round(lerp(ch(pa, 0), ch(pb, 0), k));
  return `rgb(${r},${g},${bl})`;
}
export function cloud(ctx, x, y, s, col = '#fff') {
  const p = new Path2D();
  for (const [dx, dy, r] of [[0, 0, 60], [60, -30, 70], [130, -5, 58], [180, 15, 42], [-50, 15, 42], [70, 20, 60]]) p.addPath(circle(x + dx * s, y + dy * s, r * s));
  ctx.fillStyle = col; ctx.fill(p);
  ctx.fillStyle = 'rgba(120,140,190,0.18)'; ctx.fill(ellipse(x + 65 * s, y + 45 * s, 150 * s, 22 * s));
}
export function tree(ctx, x, y, s, t, rain = 0, far = false) {
  const lw = far ? 0 : 6;
  tone(ctx, blob([[x - 24 * s, y], [x - 16 * s, y - 220 * s], [x + 16 * s, y - 220 * s], [x + 26 * s, y]], 0.3), far ? mix('#a07a5a', '#7d6f62', rain) : '#9a6a45', '#7a4f31', 8 * s, 0, lw);
  const sw = Math.sin(t * 0.8 + x) * 6 * s;
  const crown = new Path2D();
  for (const [dx, dy, r] of [[0, -300, 120], [-90, -240, 90], [90, -240, 95], [-50, -360, 85], [60, -370, 80]]) crown.addPath(circle(x + dx * s + sw, y + dy * s, r * s));
  const c1 = far ? mix('#8fcf7a', '#6f8f6d', rain) : mix('#5cb85c', '#4b7c56', rain), c2 = far ? mix('#7cbf68', '#617f60', rain) : mix('#3f9a4d', '#3a6446', rain);
  toneU(ctx, crown, c1, c2, 26 * s, 20 * s, lw);
  if (!far) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(ellipse(x - 50 * s + sw, y - 380 * s, 40 * s, 24 * s, -0.5)); }
}
function bush(ctx, x, y, s, rain, t) {
  const p = new Path2D();
  for (const [dx, dy, r] of [[0, -60, 70], [-70, -30, 55], [70, -32, 58], [0, -20, 60]]) p.addPath(circle(x + dx * s + Math.sin(t * 1.2 + x) * 2, y + dy * s, r * s));
  toneU(ctx, p, mix('#5fbf5a', '#4f7e55', rain), mix('#449a48', '#3d6544', rain), 18 * s, 14 * s, 6);
}
export function bench(ctx, x, y, s, rain = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const dx of [-120, 120]) tone(ctx, rrect(dx - 10, -80, 20, 90, 6), '#5a5a6e', '#45455a', 4, 0, 5);
  for (let i = 0; i < 2; i++) tone(ctx, rrect(-170, -175 + i * 40, 340, 28, 10), mix('#d0884a', '#9c7a5c', rain), '#a8652f', 0, -6, 5);
  tone(ctx, rrect(-180, -90, 360, 30, 10), mix('#d0884a', '#9c7a5c', rain), '#a8652f', 0, -6, 5);
  ctx.restore();
}
export function rainFx(ctx, t, k) {
  const R = rng(21);
  ctx.save(); ctx.globalAlpha = 0.65 * k; ctx.strokeStyle = '#dff1ff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 220 * k; i++) {
    const x0 = R() * 1900 - 400, sp = 1600 + R() * 600, ph = R();
    const y = ((ph * 2600 + t * sp) % 2600) - 400, x = x0 - (y + 400) * 0.18;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 12, y + 60); ctx.stroke();
  }
  ctx.restore();
}

// ----------------------------------------------------------------------------------- SOFFITTA
export function attic(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, 1500, [[0, '#3a2433'], [1, '#6b4636']]); ctx.fillRect(X0, Y0, X1 - X0, 2000);
  // assi della parete
  for (let i = -6; i < 20; i++) line(ctx, [[i * 110, -400], [i * 110, 1420]], 4, 'rgba(30,12,20,0.35)');
  // finestrella tonda con raggio di luce
  const wx = 760, wy = 420;
  glow(ctx, wx, wy, 260, 'rgba(255,220,150,0.6)');
  flat(ctx, circle(wx, wy, 110), '#ffe9b8', 0);
  ctx.lineWidth = 22; ctx.strokeStyle = '#8b5a3c'; ctx.beginPath(); ctx.arc(wx, wy, 110, 0, TAU); ctx.stroke();
  line(ctx, [[wx - 110, wy], [wx + 110, wy]], 12, '#8b5a3c'); line(ctx, [[wx, wy - 110], [wx, wy + 110]], 12, '#8b5a3c');
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(wx, wy, 121, 0, TAU); ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + 0.03 * Math.sin(t * 0.8);
  const g = ctx.createLinearGradient(wx, wy, 300, 1600); g.addColorStop(0, '#ffe2a8'); g.addColorStop(1, 'rgba(255,226,168,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(wx - 90, wy - 60); ctx.lineTo(wx + 90, wy + 60); ctx.lineTo(560, 1750); ctx.lineTo(80, 1650); ctx.closePath(); ctx.fill(); ctx.restore();
  // travi del tetto inclinate
  for (const [a, b, c, d] of [[-300, 700, 700, -300], [1400, 700, 380, -300]]) { line(ctx, [[a, b], [c, d]], 64, '#5a3826'); line(ctx, [[a, b], [c, d]], 44, '#7a4e33'); }
  tone(ctx, rrect(X0, 30, X1 - X0, 50, 0), '#7a4e33', '#5a3826', 0, -10, 6);
  // ragnatela
  ctx.save(); ctx.globalAlpha = 0.5; for (let i = 0; i < 5; i++) curve(ctx, -10, 90 + i * 30, 30 + i * 18, 110 + i * 30, 60 + i * 30, 85, 2.5, '#e8dccf'); for (let i = 0; i < 4; i++) line(ctx, [[-10, 85], [40 + i * 30, 200 - i * 30]], 2.5, '#e8dccf'); ctx.restore();
  // pavimento
  const fy = 1400;
  ctx.fillStyle = vgrad(ctx, fy, Y1, [[0, '#7a5038'], [1, '#4a2e22']]); ctx.fillRect(X0, fy, X1 - X0, Y1 - fy);
  for (let i = 0; i < 9; i++) { const y = fy + 40 + i * i * 14 + i * 30; line(ctx, [[X0, y], [X1, y]], 3, 'rgba(30,10,10,0.35)'); }
  // scatoloni
  for (const [x, y, w, h] of [[-60, 1450, 260, 200], [40, 1290, 200, 170], [900, 1480, 280, 210], [980, 1320, 180, 160]]) {
    tone(ctx, rrect(x, y, w, h, 10), '#d4a066', '#b07e48', 0, -14, 6); line(ctx, [[x + w / 2, y], [x + w / 2, y + h * 0.4]], 5, '#b07e48'); flat(ctx, rrect(x + w / 2 - 30, y + h * 0.3, 60, 18, 4), '#fff3d6', 3);
  }
  // cavallo a dondolo (silhouette morbida)
  ctx.save(); ctx.translate(860, 1290); ctx.rotate(Math.sin(t * 0.9) * 0.04);
  tone(ctx, blob([[-90, 0], [70, 0], [100, -40], [120, -110], [80, -120], [60, -60], [-60, -60], [-80, -20]], 0.5), '#e8686e', '#c24b53', 0, -8, 5);
  ctx.restore();
  if (!o.noChest) chest(ctx, o.chestX ?? 540, 1640, t);
  // polvere che danza nel raggio
  const R = rng(9);
  for (let i = 0; i < 60; i++) { const bx = 120 + R() * 700, by = 400 + R() * 1300; const x = bx + noise1(t * 0.3 + i) * 40, y = by + noise1(t * 0.25 + i * 3) * 40; const a = 0.35 + 0.35 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,235,190,${a})`; ctx.fill(circle(x, y, 2 + R() * 3)); }
  vignette(ctx, 'rgba(20,6,10,0.6)');
}

export function chest(ctx, cx, cy, t) {
  glow(ctx, cx, cy - 120, 420, 'rgba(255,205,90,0.9)', 0.55 + 0.25 * Math.sin(t * 2.5));
  tone(ctx, blob([[cx - 210, cy - 210], [cx + 210, cy - 210], [cx + 230, cy - 380], [cx - 230, cy - 380]], 0.3), '#8b5a3c', '#6d4129', 0, -14, 6);
  tone(ctx, rrect(cx - 220, cy - 210, 440, 220, 18), '#9c6640', '#7a4b2d', 0, -16, 6);
  for (const dx of [-150, 150]) tone(ctx, rrect(cx + dx - 18, cy - 212, 36, 222, 6), '#e0b04a', '#b8862a', 0, 0, 5);
  tone(ctx, rrect(cx - 30, cy - 160, 60, 70, 10), '#e0b04a', '#b8862a', 0, -6, 5);
}

// ----------------------------------------------------------------------------------- PIANO DELLA SCRIVANIA (primi piani del quaderno)
export function deskTop(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#4a2f45'], [0.5, '#6b4250'], [1, '#3b2238']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  // venature del legno
  const R = rng(17);
  for (let i = 0; i < 26; i++) { const y = Y0 + i * 110 + R() * 40; ctx.beginPath(); ctx.moveTo(X0, y); for (let x = X0; x <= X1; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.004 + i) * 18); ctx.lineWidth = 3 + R() * 4; ctx.strokeStyle = 'rgba(30,10,30,0.22)'; ctx.stroke(); }
  for (let i = 0; i < 6; i++) line(ctx, [[X0, Y0 + i * 470 + 60], [X1, Y0 + i * 470 + 60]], 5, 'rgba(25,8,25,0.4)');
  // luce calda della lampada (alto sx) e luce di luna (dx)
  glow(ctx, -60, 120, 1100, 'rgba(255,190,110,0.55)', 0.8 + 0.05 * Math.sin(t * 3) + (o.lamp || 0));
  glow(ctx, 1250, 1500, 900, 'rgba(120,150,255,0.35)', 0.8);
  // matite e gomma
  ctx.save(); ctx.translate(130, 1640); ctx.rotate(-0.35);
  tone(ctx, rrect(-200, -18, 380, 36, 10), '#ffcb3d', '#f0a22b', 0, -8, 5); tone(ctx, blob([[180, -18], [240, 0], [180, 18]], 0.1), '#ffe2b8', '#e9c48f', 0, 0, 5); flat(ctx, blob([[226, -5], [240, 0], [226, 5]], 0.1), OUT, 0); tone(ctx, rrect(-230, -18, 40, 36, 8), '#ff8fb1', '#e06d93', 0, -6, 5);
  ctx.restore();
  ctx.save(); ctx.translate(900, 1700); ctx.rotate(0.3); tone(ctx, rrect(-70, -40, 140, 80, 18), '#8fe3ff', '#5fbfe0', 0, -10, 6); ctx.restore();
  ctx.save(); ctx.translate(930, 260); ctx.rotate(0.2); tone(ctx, rrect(-200, -18, 380, 36, 10), '#56c48c', '#3b9d6b', 0, -8, 5); tone(ctx, blob([[180, -18], [240, 0], [180, 18]], 0.1), '#ffe2b8', '#e9c48f', 0, 0, 5); ctx.restore();
  // polvere luminosa
  for (let i = 0; i < 40; i++) { const bx = R() * 1080, by = R() * 1920; const x = bx + noise1(t * 0.3 + i) * 40, y = by + noise1(t * 0.25 + i * 3) * 40; const a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,235,190,${a})`; ctx.fill(circle(x, y, 2 + R() * 3)); }
  vignette(ctx, 'rgba(15,5,25,0.7)');
}
