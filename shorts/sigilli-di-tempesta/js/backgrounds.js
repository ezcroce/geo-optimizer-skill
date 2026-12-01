// Sfondi di "Sigilli di Tempesta": le Sette Torri sulle isole di roccia, ponti di nuvola,
// l'occhio della tempesta, il cerchio di Vortice, il cielo finale. Stile acquerello via codice.
import { TAU, tone, flat, ellipse, circle, rrect, blob, line, curve, lerp, noise1, rng, wash, blotches, paintedCloud, glow, sparkle } from './draw.js';

export const W = 1920, H = 1080;

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [k, c] of stops) g.addColorStop(k, c);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function starField(ctx, seed, n, yMax, a) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = R() * W, y = R() * yMax, r = R() * 2.2 + 0.6;
    ctx.globalAlpha = a * (0.4 + R() * 0.6);
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    if (R() > 0.92) sparkle(ctx, x, y, 5, '#cfe0ff', a * 0.8);
  }
  ctx.globalAlpha = 1;
}
export function stars(ctx, seed, n, yMax = H, a = 1) { starField(ctx, seed, n, yMax, a); }
/** torre-castello su pilastro di roccia fluttuante */
function castleTower(ctx, x, baseY, s, roof, roofS, o = {}) {
  ctx.save(); ctx.translate(x, baseY); ctx.scale(s, s);
  // pilastro di roccia (se non sospeso puro)
  if (o.rock !== 0) {
    const rock = blob([[-70, 0], [-90, 90], [-40, 210 + noise1(x) * 40], [30, 180], [80, 60], [62, 0]], 0.4);
    tone(ctx, rock, '#6a6478', '#4a4556', 0, 10, 7);
    flat(ctx, blob([[-66, 120], [10, 160], [60, 80]], 0.4), '#524c62', 0);
  }
  // fusto pietra
  tone(ctx, rrect(-52, -260, 104, 260, 10), '#8d86a0', '#6e6884', -6, 9, 7);
  for (const [wx, wy] of [[-26, -210], [16, -160], [-20, -110], [20, -60]]) flat(ctx, rrect(wx, wy, 22, 30, 6), '#3a3550', 4); // finestre
  // coronamento + tetto conico colorato
  tone(ctx, rrect(-64, -300, 128, 44, 10), '#a49db8', '#827c98', 0, 8, 7);
  const roofP = blob([[-70, -296], [0, -430], [70, -296]], 0.4);
  tone(ctx, roofP, roof, roofS, 0, 8, 7);
  if (o.flag) { line(ctx, [[0, -430], [0, -470]], 4, '#4a4058'); flat(ctx, blob([[0, -470], [34 + noise1(x * 2) * 6, -462], [0, -448]], 0.4), o.flag, 4); }
  ctx.restore();
}
/** cortile delle Sette Torri. m: dawn | storm | night */
export function square(ctx, m) {
  if (m === 'dawn') sky(ctx, [[0, '#7f86b8'], [0.45, '#e8b8a0'], [0.75, '#f2d9b8'], [1, '#e8cfb0']]);
  else if (m === 'storm') sky(ctx, [[0, '#3a3f5c'], [0.5, '#4a5470'], [1, '#5a6478']]);
  else sky(ctx, [[0, '#242850'], [0.55, '#3a4168'], [1, '#50567c']]);
  // nuvole dipinte
  const cloudCol = m === 'dawn' ? ['#f2e0d0', '#d9b8a8'] : m === 'storm' ? ['#565e78', '#3a4054'] : ['#48507a', '#323859'];
  paintedCloud(ctx, 200, 210, 2.4, cloudCol[0], cloudCol[1], 0.5);
  paintedCloud(ctx, 1650, 170, 2.8, cloudCol[0], cloudCol[1], 0.45);
  paintedCloud(ctx, 980, 120, 1.8, cloudCol[0], cloudCol[1], 0.4);
  // torri sullo sfondo
  const roofs = m === 'dawn' ? ['#c96a4a', '#4a8ac2', '#5f8f4f', '#c9a03e', '#8a5aa0', '#c96a4a', '#4a8ac2'] : ['#8a5540', '#3f6a96', '#4a6e40', '#96782e', '#6a4a80', '#8a5540', '#3f6a96'];
  castleTower(ctx, 150, 640, 0.72, roofs[0], roofs[0], { flag: '#e04a3f' });
  castleTower(ctx, 430, 560, 0.55, roofs[1], roofs[1], { flag: '#ffd04a' });
  castleTower(ctx, 1530, 580, 0.62, roofs[2], roofs[2], { flag: '#57cdbd' });
  castleTower(ctx, 1800, 660, 0.85, roofs[3], roofs[3], { flag: '#e04a3f' });
  castleTower(ctx, 1080, 470, 0.34, roofs[4], roofs[4], {});
  // lontane
  for (const [x, y, s] of [[720, 400, 0.2], [1330, 380, 0.18]]) castleTower(ctx, x, y, s, roofs[5], roofs[5], {});
  wash(ctx, 960, 300, 700, m === 'dawn' ? '#f2d9b8' : '#6a7494', 0.16);
  blotches(ctx, 0, 0, W, H, 7, '#ffffff', 0.05, 18);
  // mare di nuvole sotto
  const sea = blob([[-40, 820], [300, 780], [700, 830], [1100, 780], [1500, 830], [1960, 790], [1960, 1120], [-40, 1120]], 0.4);
  const g = ctx.createLinearGradient(0, 760, 0, 1080);
  g.addColorStop(0, m === 'dawn' ? '#f2cfa8' : m === 'storm' ? '#4a5470' : '#3c4470');
  g.addColorStop(1, m === 'dawn' ? '#c98a6a' : m === 'storm' ? '#2e3450' : '#262c4e');
  ctx.fillStyle = g; ctx.fill(sea);
  // lastricato della piazza (soffice)
  const plaza = blob([[-40, 840], [520, 820], [1080, 840], [1700, 822], [1960, 840], [1960, 1120], [-40, 1120]], 0.3);
  ctx.fillStyle = m === 'dawn' ? '#a898b0' : m === 'storm' ? '#5a5570' : '#444a68'; ctx.fill(plaza);
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill(blob([[-40, 860], [1960, 850], [1960, 900], [-40, 905]], 0.3));
  const R = rng(11);
  for (let i = 0; i < 26; i++) {
    const px = R() * W, py = 880 + R() * 190, rw = 60 + R() * 90, rh = 16 + R() * 14;
    ctx.globalAlpha = 0.22; ctx.strokeStyle = m === 'dawn' ? '#7a6a8c' : '#34384e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(px, py, rw, rh, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // altare dei sigilli al centro
  tone(ctx, rrect(880, 780, 160, 90, 18), '#8d86a0', '#6e6884', 0, 8, 7);
  tone(ctx, rrect(850, 750, 220, 44, 16), '#a49db8', '#827c98', 0, 8, 7);
  glow(ctx, 960, 762, 60, 'rgba(255,255,255,0.35)', 0.8);
}
/** ponte di nuvola tra le torri, ora dorata (S2) o buia (S3 ingresso) */
export function bridge(ctx, m = 'dusk') {
  if (m === 'dusk') sky(ctx, [[0, '#5a4a88'], [0.4, '#c96a5a'], [0.7, '#f2a05a'], [1, '#f2c88a']]);
  else sky(ctx, [[0, '#2c3050'], [0.6, '#454e6c'], [1, '#586078']]);
  starField(ctx, 5, m === 'dusk' ? 40 : 90, 400, 0.5);
  const sun = m === 'dusk' ? [[1560, 420, '#ffe9a0']] : [];
  for (const [sx, sy, col] of sun) { glow(ctx, sx, sy, 260, 'rgba(255,233,160,0.7)', 0.9); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sx, sy, 90, 0, TAU); ctx.fill(); }
  // torri silhouette ai lati
  castleTower(ctx, 130, 700, 0.9, '#7a4a58', '#7a4a58', { flag: '#e04a3f', rock: 0 });
  castleTower(ctx, 1800, 640, 0.7, '#4a6a8a', '#4a6a8a', { rock: 0 });
  // mare di nuvole sotto + ponte
  const sea = blob([[-40, 900], [400, 850], [900, 900], [1400, 850], [1960, 890], [1960, 1120], [-40, 1120]], 0.4);
  const g = ctx.createLinearGradient(0, 850, 0, 1080);
  g.addColorStop(0, m === 'dusk' ? '#e8a06a' : '#3c4462'); g.addColorStop(1, m === 'dusk' ? '#a85a4a' : '#282e48');
  ctx.fillStyle = g; ctx.fill(sea);
  paintedCloud(ctx, 500, 950, 2.2, m === 'dusk' ? '#ffd9a8' : '#5a6484', m === 'dusk' ? '#c9805a' : '#3a4160', 0.5);
  paintedCloud(ctx, 1500, 1000, 2.6, m === 'dusk' ? '#ffd9a8' : '#5a6484', m === 'dusk' ? '#c9805a' : '#3a4160', 0.45);
  // ponte di nuvole (camminamento)
  const deck = blob([[-60, 760], [500, 730], [1200, 745], [1980, 725], [1980, 830], [1200, 845], [500, 835], [-60, 860]], 0.4);
  const gd = ctx.createLinearGradient(0, 720, 0, 870);
  gd.addColorStop(0, m === 'dusk' ? '#fff2d8' : '#6a7494'); gd.addColorStop(1, m === 'dusk' ? '#f2b888' : '#4a5270');
  ctx.fillStyle = gd; ctx.fill(deck);
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 9; i++) { const x = 100 + i * 210; ctx.strokeStyle = m === 'dusk' ? '#d99a68' : '#3a4160'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, 800 + noise1(i) * 14, 80, 16, 0, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;
  wash(ctx, 960, 500, 720, m === 'dusk' ? '#ffd9a8' : '#586078', 0.14);
}
/** occhio della tempesta: vuoto calmo dorato, pioggia di luce (S6) */
export function rainEye(ctx, t) {
  sky(ctx, [[0, '#f2e2c0'], [0.5, '#e8d2a8'], [1, '#d9c090']]);
  // anelli di nuvole lontani
  for (let i = 0; i < 4; i++) {
    const r = 380 + i * 180, a = 0.16 - i * 0.03;
    ctx.globalAlpha = a; ctx.strokeStyle = '#b89a70'; ctx.lineWidth = 60;
    ctx.beginPath(); ctx.arc(960, 520, r + noise1(t * 0.5 + i) * 12, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  wash(ctx, 960, 500, 620, '#fff2d0', 0.3);
  // pioggia di luce
  const R = rng(3);
  for (let i = 0; i < 60; i++) {
    const x = R() * W, ph = ((t * 0.10 + R()) % 1), y = ph * H, r = 4 + R() * 6;
    ctx.globalAlpha = (1 - ph) * 0.5 * (0.4 + R() * 0.6);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.6, r * 1.6, 0, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  glow(ctx, 960, 470, 300, 'rgba(255,240,200,0.5)', 0.8);
}
/** cima della torre con il cerchio magico viola di Vortice (S9) */
export function vortexTop(ctx, t, o = {}) {
  sky(ctx, [[0, '#2c2148'], [0.5, '#452e66'], [1, '#5a3f78']]);
  starField(ctx, 9, 70, 500, 0.55);
  paintedCloud(ctx, 300, 240, 2.2, '#54427c', '#3a2c5e', 0.5);
  paintedCloud(ctx, 1600, 200, 2.6, '#54427c', '#3a2c5e', 0.45);
  // piattaforma in cima alla torre
  tone(ctx, rrect(360, 830, 1200, 70, 26), '#8d86a0', '#6e6884', 0, 9, 7);
  tone(ctx, rrect(420, 900, 1080, 120, 30), '#7a7490', '#5c5674', 0, 9, 7);
  // cerchio magico viola (per Vortice in piedi al centro, y base ~830)
  const cy = 830, cx = 960, R0 = 330;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 0.4) * 0.02);
  glow(ctx, 0, 0, R0 * 1.2, 'rgba(150,90,255,0.30)', 0.9);
  ctx.globalAlpha = 0.9; ctx.lineWidth = 14; ctx.strokeStyle = '#a86ae8';
  ctx.beginPath(); ctx.arc(0, 0, R0, 0, TAU); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = '#d8b8ff';
  ctx.beginPath(); ctx.arc(0, 0, R0 * 0.84, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, R0 * 0.96, R0 * 0.34, 0, 0, TAU); ctx.stroke();
  // stella a 5 punte inscritta
  ctx.globalAlpha = 0.75; ctx.lineWidth = 9; ctx.strokeStyle = '#c49af0';
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * TAU * 0.4; const x = Math.cos(a) * R0 * 0.84, y = Math.sin(a) * R0 * 0.84; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  // rune
  ctx.globalAlpha = 0.9; ctx.fillStyle = '#e2ccff'; ctx.font = '600 26px Fredoka, sans-serif'; ctx.textAlign = 'center';
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 0.1; ctx.fillText(['ᛝ', 'ᛟ', 'ᚨ', 'ᛉ', 'ᚱ', 'ᛏ', 'ᚹ', 'ᛞ'][i], Math.cos(a) * R0 * 0.66, Math.sin(a) * R0 * 0.66 + 8); }
  ctx.restore(); ctx.globalAlpha = 1;
  wash(ctx, 960, 400, 700, '#6a4a9c', 0.15);
}
/** cielo finale: volo verso l'occhio della tempesta con costellazioni (S10) */
export function finalSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1c1836'); g.addColorStop(0.55, '#322a5e'); g.addColorStop(1, '#584a8a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  stars(ctx, 21, 130, 760, 0.9);
  // luna
  glow(ctx, 1560, 220, 160, 'rgba(230,235,255,0.5)', 0.9);
  ctx.fillStyle = '#e8ecff'; ctx.beginPath(); ctx.arc(1560, 220, 72, 0, TAU); ctx.fill();
  ctx.fillStyle = '#c9cff0'; ctx.beginPath(); ctx.arc(1540, 205, 14, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(1580, 245, 9, 0, TAU); ctx.fill();
  // torri lontane sagoma
  for (const [x, s] of [[120, 0.5], [330, 0.34], [1660, 0.44]]) {
    ctx.save(); ctx.translate(x, 980); ctx.scale(s, s); ctx.globalAlpha = 0.55;
    tone(ctx, rrect(-52, -260, 104, 260, 10), '#3a3258', '#2c2650', 0, 8, 7);
    tone(ctx, blob([[-70, -256], [0, -430], [70, -256]], 0.4), '#443a68', '#332c58', 0, 8, 7);
    ctx.restore();
  }
  // mare di nuvole notturno
  const sea = blob([[-40, 940], [500, 900], [1000, 945], [1500, 900], [1960, 935], [1960, 1120], [-40, 1120]], 0.4);
  const gs = ctx.createLinearGradient(0, 900, 0, 1080); gs.addColorStop(0, '#4a4278'); gs.addColorStop(1, '#2c2650');
  ctx.fillStyle = gs; ctx.fill(sea);
  paintedCloud(ctx, 700, 1000, 2.0, '#585090', '#3c3468', 0.5);
  paintedCloud(ctx, 1500, 1030, 2.4, '#585090', '#3c3468', 0.45);
  wash(ctx, 960, 400, 700, '#6a5aa8', 0.12);
}
/** costellazioni del cielo finale: Fulmine, Corona, Ugo */
export function constellation(ctx, kind, x, y, s, t, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  const pts = kind === 'bolt' ? [[-40, -60], [0, -20], [-20, 10], [30, 60]] : kind === 'owl' ? [[-40, -30], [40, -30], [-22, 10], [22, 10], [0, 44]] : [[-60, 10], [-30, -28], [10, -34], [44, -6], [36, 34], [-6, 44], [-44, 30], [-60, 10]];
  ctx.strokeStyle = 'rgba(220,230,255,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath();
  ctx.stroke();
  for (const [px, py] of pts) { sparkle(ctx, px, py, 7, '#dfe6ff', 0.9); }
  ctx.restore(); ctx.globalAlpha = 1;
}
