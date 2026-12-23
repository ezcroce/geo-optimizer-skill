// Mondo di Aetheria in STILE ANIME, tutto disegnato col codice: cieli dipinti, regno con isole volanti e torri dei 7 ordini,
// sala del cristallo, foresta notturna, mostri d'ombra, figura incappucciata, vecchio mago.
import { TAU, clamp, lerp, rng, noise1, tone, toneU, flat, ellipse, circle, rrect, blob, line, curve, glow, sparkle } from './draw.js';
import { INK } from './anime_rig.js';
import { ORDERS } from './like_bg.js';

const X0 = -500, X1 = 1580, Y0 = -700, Y1 = 2620;
export function vgrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); for (const [o, c] of stops) g.addColorStop(o, c); return g; }
export function fillAll(ctx, fill) { ctx.fillStyle = fill; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
export function softGlow(ctx, x, y, r, col, a = 1) { glow(ctx, x, y, r, col, a); }

// ---------------------------------------------------------------- nuvole dipinte (illuminate dall'alto)
export function cloud(ctx, x, y, s, top, bot, seed = 1, a = 1) {
  const R = rng(seed); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  const p = new Path2D(); const n = 7;
  for (let i = 0; i < n; i++) { const cx = (i / (n - 1) - 0.5) * 520, r = 70 + R() * 70 * (1 - Math.abs(i / (n - 1) - 0.5)); p.addPath(circle(cx, -r * 0.5, r)); }
  p.addPath(rrect(-300, -40, 600, 80, 40));
  ctx.fillStyle = vgrad(ctx, -150, 40, [[0, top], [1, bot]]); ctx.fill(p);
  ctx.restore();
}
export function stars(ctx, n, seed, a = 1, y1 = 1100) {
  const R = rng(seed); ctx.save();
  for (let i = 0; i < n; i++) { const x = R() * 1300 - 110, y = R() * y1 - 200, r = 1 + R() * 2.6; ctx.globalAlpha = a * (0.4 + R() * 0.6); ctx.fillStyle = '#fff'; ctx.fill(circle(x, y, r)); }
  ctx.restore();
}

// ---------------------------------------------------------------- castelli, isole, torri
function tower(ctx, x, y, w, h, roof, wall, wallS, t, win = '#ffd77a') {
  tone(ctx, rrect(x - w / 2, y - h, w, h, 4), wall, wallS, w * 0.3, 0, 3, INK);
  tone(ctx, blob([[x - w * 0.68, y - h], [x, y - h - w * 1.9], [x + w * 0.68, y - h]], 0.05), roof[0], roof[1], w * 0.25, 0, 3, INK);
  for (let i = 0; i < Math.floor(h / (w * 0.9)); i++) { const wy = y - h + w * 0.5 + i * w * 0.9; ctx.fillStyle = win; ctx.fill(rrect(x - w * 0.1, wy, w * 0.2, w * 0.34, w * 0.1)); }
  ctx.fillStyle = '#ffe9a8'; ctx.fill(blob([[x, y - h - w * 1.9], [x + 3, y - h - w * 1.9 - 30], [x + 22, y - h - w * 1.9 - 22], [x + 3, y - h - w * 1.9 - 14]], 0.1));
}
export function castleA(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const roof = o.roof || ['#4a6ce0', '#30489e'], wall = o.wall || '#f2ecf6', wallS = o.wallS || '#b9b0cf';
  tone(ctx, rrect(-160, -180, 320, 180, 8), wall, wallS, 70, 0, 3, INK);
  for (let i = -3; i <= 3; i++) flat(ctx, rrect(i * 44 - 14, -200, 28, 24, 2), wall, 3, INK);
  tower(ctx, -150, 0, 70, 300, roof, wall, wallS, t); tower(ctx, 150, 0, 70, 300, roof, wall, wallS, t);
  tower(ctx, -70, -150, 64, 230, roof, wall, wallS, t); tower(ctx, 70, -150, 64, 230, roof, wall, wallS, t);
  tower(ctx, 0, -170, 92, 360, roof, wall, wallS, t);
  ctx.fillStyle = '#3a2a40'; ctx.fill(blob([[-34, 0], [-34, -70], [0, -100], [34, -70], [34, 0]], 0.4));
  ctx.restore();
}
export function islandA(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 0.7 + x) * 10); ctx.scale(s, s);
  // cascata
  if (o.fall !== false) { const g = vgrad(ctx, 0, 700, [[0, 'rgba(230,245,255,0.9)'], [1, 'rgba(230,245,255,0)']]); ctx.fillStyle = g; ctx.fillRect(60, 10, 46, 700); ctx.globalAlpha = 0.6; for (let i = 0; i < 4; i++) { ctx.fillStyle = '#fff'; ctx.fillRect(66 + i * 10, ((t * 300 + i * 90) % 500), 4, 80); } ctx.globalAlpha = 1; }
  const rock = blob([[-260, 0], [260, 0], [200, 90], [120, 230], [40, 420], [-20, 330], [-110, 220], [-210, 90]], 0.35);
  tone(ctx, rock, '#8a6f9a', '#5d4670', 40, -20, 4, INK);
  ctx.save(); ctx.clip(rock); ctx.globalAlpha = 0.35; for (let i = 0; i < 5; i++) line(ctx, [[-180 + i * 80, 30], [-150 + i * 70, 200]], 3, '#4a3560'); ctx.restore();
  tone(ctx, blob([[-270, 4], [-240, -30], [0, -44], [240, -30], [270, 4], [0, 26]], 0.5), '#7fd07a', '#4fa25a', 0, 14, 4, INK);
  if (o.castle !== false) castleA(ctx, 0, -20, 0.62, t, o);
  ctx.restore();
}
/** torre di un ordine magico: cristallo colorato in cima e raggio di luce */
export function orderTower(ctx, x, y, s, col, t, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (k > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = vgrad(ctx, -1800, -560, [[0, 'rgba(0,0,0,0)'], [1, col]]); ctx.globalAlpha = 0.35 * k * (0.8 + 0.2 * Math.sin(t * 3 + x)); ctx.fillStyle = g; ctx.fillRect(-22, -1800, 44, 1240); ctx.restore(); }
  tone(ctx, blob([[-60, 0], [60, 0], [40, -460], [-40, -460]], 0.05), '#e8e2f2', '#a99fc4', 26, 0, 4, INK);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#ffd77a'; ctx.fill(rrect(-8, -400 + i * 90, 16, 30, 6)); }
  tone(ctx, rrect(-62, -500, 124, 50, 8), '#cfc6e2', '#9a90b8', 20, 0, 4, INK);
  glow(ctx, 0, -600, 170, col, 0.8 * k);
  tone(ctx, blob([[0, -680], [36, -600], [0, -520], [-36, -600]], 0.05), col, 'rgba(0,0,0,0.25)', 16, 0, 4, INK);
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(blob([[0, -668], [-24, -600], [-6, -600]], 0.05));
  ctx.restore();
}

// ---------------------------------------------------------------- IL REGNO DI AETHERIA (alba)
export function kingdomA(ctx, t, o = {}) {
  const dk = o.dark || 0;
  fillAll(ctx, vgrad(ctx, -300, 1400, [[0, '#2a1d6a'], [0.35, '#7a4cc0'], [0.62, '#ff8fb0'], [0.82, '#ffc27a'], [1, '#ffe6b0']]));
  glow(ctx, 680, 1000, 900, 'rgba(255,230,160,1)', 0.75 * (1 - dk));
  glow(ctx, 680, 1000, 260, 'rgba(255,250,220,1)', 0.9 * (1 - dk));
  stars(ctx, 60, 3, 0.6, 500);
  for (const [cx, cy, s, sd, sp] of [[100, 260, 0.9, 2, 8], [880, 160, 1.1, 3, 12], [420, 520, 0.7, 4, 6], [980, 760, 0.8, 5, 10], [-60, 880, 1.0, 6, 7]]) cloud(ctx, ((cx + t * sp) % 1500) - 150, cy, s, '#ffe3f0', '#c58ad8', sd, 0.85);
  // montagne lontane
  for (const [yb, col, amp, sd] of [[1290, '#b07ac8', 150, 11], [1360, '#8a5cb0', 110, 12]]) {
    const R = rng(sd); ctx.beginPath(); ctx.moveTo(X0, yb + 300); for (let x = X0; x <= X1; x += 90) ctx.lineTo(x, yb - R() * amp - (x % 270 === 0 ? amp * 0.6 : 0)); ctx.lineTo(X1, yb + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  if (dk > 0) { ctx.save(); ctx.globalAlpha = dk; fillAll(ctx, vgrad(ctx, -300, 1500, [[0, 'rgba(4,0,12,1)'], [0.6, 'rgba(22,6,44,0.95)'], [1, 'rgba(40,12,70,0.85)']])); ctx.restore(); }
  if (o.behind) o.behind();
  // mare di nuvole
  for (let i = 0; i < 8; i++) cloud(ctx, -100 + i * 180 + Math.sin(t * 0.3 + i) * 20, 1420 + (i % 2) * 40, 0.9, '#fff3fa', '#d6a4e0', 20 + i, 1);
  // isole volanti
  islandA(ctx, 190, 720, 0.75, t, { roof: ['#e05a5a', '#a83a3a'] });
  islandA(ctx, 880, 520, 0.95, t, {});
  if (!o.noFront)   islandA(ctx, 520, 330, 0.45, t, { castle: true, roof: ['#5fd68a', '#3a9a5a'], fall: false });
  // le 7 torri degli ordini
  ORDERS.forEach(([n, col], i) => { const a = (i - 3) / 3.4; orderTower(ctx, 540 + a * 470, 1500 - Math.cos(a * 1.4) * 40, 0.72, col, t, 1 - dk); });
  if (o.noFront) { if (dk > 0) { ctx.save(); ctx.globalAlpha = dk * 0.72; fillAll(ctx, 'rgba(14,4,30,1)'); ctx.restore(); } return; }
  kingdomFront(ctx, t);
  if (dk > 0) { ctx.save(); ctx.globalAlpha = dk * 0.72; fillAll(ctx, 'rgba(14,4,30,1)'); ctx.restore(); }
  if (o.after) o.after();
}

/** primo piano del regno (roccia, castello reale, prato). D = versione notturna/oscura */
export function kingdomFront(ctx, t, D = false) {
  tone(ctx, blob([[180, 1560], [900, 1560], [820, 1700], [600, 1820], [420, 1800], [260, 1690]], 0.4), D ? '#2e2444' : '#8a6f9a', D ? '#1c1630' : '#5d4670', 60, -20, 4, INK);
  castleA(ctx, 540, 1560, 1.15, t, D ? { roof: ['#3a2a5a', '#241a3c'], wall: '#4a4066', wallS: '#2e2846' } : { roof: ['#ffcf4a', '#d89a20'] });
  // primo piano: prato con fiori
  tone(ctx, blob([[X0, 1760], [300, 1730], [700, 1760], [X1, 1720], [X1, Y1], [X0, Y1]], 0.5), D ? '#1a2238' : '#5aa86a', D ? '#121828' : '#3f8656', 0, 40, 0);
  const R = rng(9); for (let i = 0; i < 40; i++) { const fx = R() * 1200 - 60, fy = 1800 + R() * 160; ctx.fillStyle = D ? '#4a3a6a' : ['#ff9ac0', '#fff2a0', '#ffffff', '#b8a0ff'][i % 4]; ctx.fill(circle(fx, fy + Math.sin(t * 2 + i) * 2, 5 + R() * 4)); }
}

// ---------------------------------------------------------------- LA SALA DEL CRISTALLO
export function crowd(ctx, y, x0, x1, s, t, seed, laugh = 0) {
  const R = rng(seed);
  for (let x = x0; x < x1; x += 70 * s) {
    const h = (150 + R() * 40) * s, bob = laugh > 0 ? Math.abs(Math.sin(t * 9 + x)) * 10 * laugh * s : 0, col = ['#3a2a68', '#2e2456', '#46307a'][Math.floor(R() * 3)];
    ctx.fillStyle = col; ctx.fill(blob([[x - 40 * s, y], [x - 34 * s, y - h * 0.6 - bob], [x, y - h * 0.72 - bob], [x + 34 * s, y - h * 0.6 - bob], [x + 40 * s, y]], 0.5));
    ctx.fill(circle(x, y - h * 0.8 - bob, 26 * s));
  }
}
export function hallA(ctx, t, o = {}) {
  fillAll(ctx, vgrad(ctx, -200, 1900, [[0, '#1c1440'], [0.5, '#2e2264'], [1, '#140e2c']]));
  // vetrata
  ctx.save(); const win = blob([[300, 980], [300, 360], [540, 120], [780, 360], [780, 980]], 0.05);
  ctx.fillStyle = vgrad(ctx, 120, 980, [[0, '#fff3d0'], [1, '#ffd6f0']]); ctx.fill(win); ctx.clip(win); ctx.globalCompositeOperation = 'multiply';
  ORDERS.forEach(([n, col], i) => { ctx.fillStyle = col; ctx.globalAlpha = 0.55; ctx.fill(blob([[540, 560], [300 + i * 80, 120], [380 + i * 80, 120]], 0.05)); ctx.fill(blob([[540, 560], [260 + i * 90, 1000], [350 + i * 90, 1000]], 0.05)); });
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.5; ctx.strokeStyle = '#4a3a7a'; ctx.lineWidth = 8; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(540, 560); ctx.lineTo(300 + i * 60, i % 2 ? 120 : 1000); ctx.stroke(); } for (const r of [140, 300]) { ctx.beginPath(); ctx.arc(540, 560, r, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; ctx.fillStyle = '#fff6d0'; ctx.fill(circle(540, 560, 70)); glow(ctx, 540, 560, 400, 'rgba(255,240,200,1)', 0.5); ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = '#4a3a7a'; ctx.stroke(win); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(win);
  // raggi di luce dalla vetrata
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.07 + 0.03 * Math.sin(t * 1.3 + i); ctx.fillStyle = '#fff2c0'; ctx.beginPath(); ctx.moveTo(380 + i * 80, 400); ctx.lineTo(440 + i * 80, 400); ctx.lineTo(560 + i * 160 - 200, 1900); ctx.lineTo(380 + i * 160 - 260, 1900); ctx.closePath(); ctx.fill(); } ctx.restore();
  // pavimento in prospettiva
  ctx.fillStyle = vgrad(ctx, 1000, 1920, [[0, '#2a2050'], [1, '#4a3a80']]); ctx.fillRect(X0, 1000, X1 - X0, Y1 - 1000);
  ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#7a68b8'; ctx.lineWidth = 3;
  for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 30, 1000); ctx.lineTo(540 + i * 260, 2200); ctx.stroke(); }
  for (let j = 0; j < 9; j++) { const yy = 1000 + Math.pow(j / 8, 1.8) * 1000; ctx.beginPath(); ctx.moveTo(X0, yy); ctx.lineTo(X1, yy); ctx.stroke(); }
  ctx.restore();
  glow(ctx, 540, 1250, 520, 'rgba(160,140,255,1)', 0.25);
  // colonne con stendardi dei 7 ordini
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = 540 + s * (290 + i * 150), w = 70 + i * 34, top = 200 - i * 200, bot = 1050 + i * 260;
    tone(ctx, rrect(x - w / 2, top, w, bot - top, 6), '#5a4a96', '#3a2e6a', s * -w * 0.3, 0, 4, INK);
    const col = ORDERS[(i * 2 + (s > 0 ? 1 : 0)) % 7][1], bw = w * 0.8, by = top + 300 + i * 80;
    tone(ctx, blob([[x - bw / 2, by], [x + bw / 2, by], [x + bw / 2, by + 340 + i * 60], [x, by + 300 + i * 60], [x - bw / 2, by + 340 + i * 60]], 0.05), col, 'rgba(0,0,0,0.3)', bw * 0.2, 0, 4, INK);
  }
  crowd(ctx, 1240, -60, 300, 0.95, t, 31, o.laugh || 0);
  crowd(ctx, 1240, 790, 1160, 0.95, t, 32, o.laugh || 0);
}
/** cristallo magico su piedistallo. o: { lit (0..1), col, dark (grigio spento), crack (0..1) } */
export function crystalA(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, blob([[-150, 0], [150, 0], [120, -60], [80, -80], [-80, -80], [-120, -60]], 0.3), '#8a80b0', '#5e5688', 40, 0, 5, INK);
  tone(ctx, rrect(-90, -150, 180, 80, 12), '#a49ad0', '#6e65a0', 40, 0, 5, INK);
  const lit = o.lit || 0, col = o.col || '#7fe8ff', dark = o.dark || 0;
  if (lit > 0) glow(ctx, 0, -360, 420, col, lit * 0.9);
  const c1 = dark ? '#7a7f90' : '#bff6ff', c2 = dark ? '#5a5e70' : '#6fd6f0', c3 = dark ? '#40434f' : '#3fa0d0';
  const yb = -150, H = 420 + Math.sin(t * 1.2) * 4;
  const L = blob([[-80, yb], [-90, yb - H * 0.62], [0, yb - H], [0, yb]], 0.02), M = blob([[0, yb], [0, yb - H], [60, yb - H * 0.66], [55, yb]], 0.02), Rr = blob([[55, yb], [60, yb - H * 0.66], [100, yb - H * 0.5], [90, yb]], 0.02);
  flat(ctx, L, c1, 0); flat(ctx, M, c2, 0); flat(ctx, Rr, c3, 0);
  const all = blob([[-80, yb], [-90, yb - H * 0.62], [0, yb - H], [60, yb - H * 0.66], [100, yb - H * 0.5], [90, yb]], 0.02);
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(all); line(ctx, [[0, yb], [0, yb - H]], 3, INK); line(ctx, [[55, yb], [60, yb - H * 0.66]], 3, INK);
  if (!dark) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill(blob([[-60, yb - 40], [-66, yb - H * 0.55], [-40, yb - H * 0.6], [-36, yb - 60]], 0.05)); }
  if (lit > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = lit; ctx.fillStyle = col; ctx.fill(all); ctx.restore(); }
  if (o.crack > 0) { const R = rng(4); ctx.save(); ctx.clip(all); ctx.strokeStyle = '#ffffff'; ctx.shadowColor = '#bff6ff'; ctx.shadowBlur = 12; ctx.lineWidth = 4; for (let b = 0; b < 3; b++) { let px = 0, py = yb - H * 0.5, an = b * 2.1; ctx.beginPath(); ctx.moveTo(px, py); for (let i = 0; i < 6 * o.crack; i++) { an += (R() - 0.5) * 1.4; px += Math.cos(an) * 30; py += Math.sin(an) * 30; ctx.lineTo(px, py); } ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
/** vecchio mago: barba bianca, cappello a punta, bastone con cristallo. o: { mouth, shock (0..1), point (0..1), glow } */
export function mageA(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sh = o.shock || 0, tr = sh * Math.sin(t * 40) * 2;
  ctx.fillStyle = 'rgba(10,5,25,0.3)'; ctx.fill(ellipse(0, 0, 230, 30));
  // bastone
  line(ctx, [[210, -20], [230, -1080]], 22, INK); line(ctx, [[210, -20], [230, -1080]], 14, '#8a5a34');
  glow(ctx, 232, -1130, 200, 'rgba(120,230,255,1)', 0.6 + 0.3 * (o.glow ?? 0.5));
  tone(ctx, blob([[232, -1200], [262, -1130], [232, -1060], [202, -1130]], 0.05), '#bff6ff', '#5fc8e8', 10, 0, 5, INK);
  // tunica
  const robe = blob([[-140, -640], [140, -640], [190, -300], [240, 0], [-240, 0], [-190, -300]], 0.3);
  tone(ctx, robe, '#3f52c8', '#2a3890', 60, 0, 6, INK);
  line(ctx, [[0, -560], [0, 0]], 10, '#ffd34d'); line(ctx, [[-236, -12], [236, -12]], 10, '#ffd34d');
  for (const [sx, sy] of [[-110, -300], [120, -420], [-60, -150]]) { ctx.fillStyle = '#ffd34d'; ctx.save(); ctx.translate(sx, sy); sparkle(ctx, 0, 0, 18, '#ffd34d'); ctx.restore(); }
  // braccio destro (tiene il bastone)
  toneU(ctx, blob([[120, -620], [200, -500], [230, -420], [190, -380], [140, -470], [100, -560]], 0.4), '#3f52c8', '#2a3890', 14, 0, 6, INK);
  tone(ctx, ellipse(218, -400, 36, 40), '#f2c8a8', '#d8a080', 8, 4, 5, INK);
  // braccio sinistro alzato (indica / trema)
  const pa = lerp(-0.25, 2.1, o.point || 0);
  ctx.save(); ctx.translate(-130, -600); ctx.rotate(pa + tr * 0.01);
  toneU(ctx, blob([[-50, 0], [50, 0], [80, 280], [-80, 280]], 0.3), '#3f52c8', '#2a3890', 14, 0, 6, INK);
  tone(ctx, ellipse(0, 320, 38, 44), '#f2c8a8', '#d8a080', 8, 4, 5, INK);
  for (let i = 0; i < 4; i++) toneU(ctx, blob([[-24 + i * 16, 340], [-16 + i * 16, 340], [-18 + i * 18, 400], [-26 + i * 18, 400]], 0.5), '#f2c8a8', '#d8a080', 2, 2, 4, INK);
  ctx.restore();
  // testa
  ctx.save(); ctx.translate(tr, -790);
  tone(ctx, blob([[-100, -40], [-90, -110], [0, -140], [90, -110], [100, -40], [80, 60], [0, 100], [-80, 60]], 0.5), '#f2c8a8', '#d8a080', 16, 6, 6, INK);
  // barba lunga
  const bw = Math.sin(t * 1.6) * 8;
  tone(ctx, blob([[-104, 0], [-60, 70], [0, 80], [60, 70], [104, 0], [96, 140], [50, 300], [10 + bw, 430], [-30, 300], [-90, 150]], 0.5), '#f4f2fa', '#c9c4dc', 18, 0, 6, INK);
  ctx.save(); ctx.globalAlpha = 0.5; for (let i = -2; i <= 2; i++) curve(ctx, i * 26, 100, i * 30 + bw * 0.5, 220, i * 14 + bw, 340, 3, '#a9a4c4'); ctx.restore();
  // bocca dentro la barba
  const m = clamp(o.mouth || 0); ctx.fillStyle = '#4a1324'; ctx.fill(ellipse(0, 70, 22 + sh * 6, 6 + m * 26 + sh * 8)); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(ellipse(0, 70, 22 + sh * 6, 6 + m * 26 + sh * 8));
  tone(ctx, blob([[-90, 40], [-20, 30], [0, 44], [20, 30], [90, 40], [40, 64], [0, 56], [-40, 64]], 0.5), '#f4f2fa', '#c9c4dc', 0, 6, 5, INK);
  tone(ctx, blob([[-12, 0], [12, 0], [16, 34], [-16, 34]], 0.6), '#f2c8a8', '#d8a080', 6, 0, 4, INK);
  // occhi sgranati
  for (const q of [-1, 1]) {
    ctx.fillStyle = '#fff'; ctx.fill(ellipse(q * 44, -22, 26, 22 + sh * 8)); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(ellipse(q * 44, -22, 26, 22 + sh * 8));
    ctx.fillStyle = '#3a5aa0'; ctx.fill(circle(q * 44 + tr, -20, 12 - sh * 5)); ctx.fillStyle = INK; ctx.fill(circle(q * 44 + tr, -20, 6 - sh * 3));
    ctx.fillStyle = '#fff'; ctx.fill(circle(q * 44 - 4 + tr, -25, 3));
    tone(ctx, blob([[q * 14, -50 - sh * 16], [q * 70, -66 - sh * 20], [q * 104, -46], [q * 70, -54 - sh * 14]], 0.5), '#f4f2fa', '#c9c4dc', 0, 4, 4, INK);
    curve(ctx, q * 20, -4, q * 44, 6, q * 66, -4, 3, '#c08a70');
  }
  // cappello a punta
  const hb = Math.sin(t * 1.3) * 0.04;
  ctx.save(); ctx.translate(0, -100); ctx.rotate(hb);
  tone(ctx, blob([[-170, 10], [170, 10], [130, -30], [-130, -30]], 0.5), '#3f52c8', '#2a3890', 0, 10, 6, INK);
  tone(ctx, blob([[-110, -20], [110, -20], [60, -200], [140, -340], [20, -230]], 0.25), '#3f52c8', '#2a3890', 30, 0, 6, INK);
  line(ctx, [[-108, -30], [108, -30]], 12, '#ffd34d'); sparkle(ctx, 10, -130, 22, '#ffd34d');
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------- LA FORESTA DI NOTTE
function pine(ctx, x, y, h, col, rim) {
  const w = h * 0.36, p = new Path2D(); p.moveTo(x, y - h);
  for (let i = 1; i <= 5; i++) { const yy = y - h + h * i / 5.4, ww = w * i / 5; p.lineTo(x + ww, yy); p.lineTo(x + ww * 0.45, yy - h * 0.03); }
  p.lineTo(x + w * 0.15, y); p.lineTo(x - w * 0.15, y);
  for (let i = 5; i >= 1; i--) { const yy = y - h + h * i / 5.4, ww = w * i / 5; p.lineTo(x - ww * 0.45, yy - h * 0.03); p.lineTo(x - ww, yy); }
  p.closePath(); ctx.fillStyle = col; ctx.fill(p);
  if (rim) { ctx.save(); ctx.clip(p); ctx.translate(-10, 6); ctx.fillStyle = rim; ctx.globalAlpha = 0.5; ctx.lineWidth = 6; ctx.strokeStyle = rim; ctx.stroke(p); ctx.restore(); }
}
function trunk(ctx, x, y, w, col, rim, sd) {
  const R = rng(sd), p = blob([[x - w * 0.55, y + 80], [x - w * 0.42, y - 600], [x - w * 0.5, y - 1400], [x - w * 0.6, y - 2600], [x + w * 0.6, y - 2600], [x + w * 0.5, y - 1400], [x + w * 0.45, y - 600], [x + w * 0.6, y + 80], [x + w * 1.2, y + 120], [x - w * 1.2, y + 120]], 0.4);
  ctx.fillStyle = col; ctx.fill(p);
  ctx.save(); ctx.clip(p); ctx.globalAlpha = 0.45; ctx.strokeStyle = rim; ctx.lineWidth = 7; ctx.translate(-12, 0); ctx.stroke(p); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 6; i++) { const yy = y - R() * 1500; curve(ctx, x - w * 0.3, yy, x, yy - 40, x + w * 0.2, yy - 120, 4, '#000'); } ctx.restore();
}
/** o: { px (parallasse -1..1), moon (0..1), fog, red (luce rossa minacciosa 0..1), purple } */
export function forestA(ctx, t, o = {}) {
  const px = o.px || 0;
  fillAll(ctx, vgrad(ctx, -300, 1600, [[0, '#060a24'], [0.45, '#13265a'], [0.8, '#1c4070'], [1, '#14284a']]));
  stars(ctx, 120, 7, 0.8, 900);
  const mx = 760 - px * 40, my = 330;
  glow(ctx, mx, my, 520, 'rgba(170,210,255,1)', 0.45 * (o.moon ?? 1));
  ctx.fillStyle = '#eef4ff'; ctx.fill(circle(mx, my, 120)); ctx.fillStyle = 'rgba(170,190,230,0.22)'; ctx.fill(circle(mx - 34, my - 26, 30)); ctx.fill(circle(mx + 44, my + 34, 20)); ctx.fill(circle(mx + 20, my - 50, 12));
  for (const [cx, cy, s, sd] of [[200, 420, 0.8, 41], [900, 520, 0.9, 42]]) cloud(ctx, cx + Math.sin(t * 0.2) * 40, cy, s, 'rgba(120,150,200,0.55)', 'rgba(40,60,110,0.2)', sd, 1);
  // tre strati di pini (parallasse)
  const L = [[1250, 520, '#1c3666', '#5a7ab0', 0.25, 51], [1330, 700, '#112450', '#4a6aa8', 0.5, 52], [1420, 900, '#08142e', '#3a5a98', 0.9, 53]];
  for (const [yb, h, col, rim, k, sd] of L) { const R = rng(sd); for (let x = -260; x < 1400; x += 110 + R() * 60) pine(ctx, x + px * 120 * k, yb + R() * 60, h * (0.7 + R() * 0.5), col, rim); }
  // nebbia
  ctx.save(); for (let i = 0; i < 3; i++) { ctx.globalAlpha = (o.fog ?? 0.5) * 0.5; ctx.fillStyle = vgrad(ctx, 1300 + i * 140, 1500 + i * 140, [[0, 'rgba(140,170,220,0)'], [0.5, 'rgba(140,170,220,0.5)'], [1, 'rgba(140,170,220,0)']]); ctx.fillRect(X0 + Math.sin(t * 0.3 + i) * 100, 1300 + i * 140, X1 - X0, 200); } ctx.restore();
  // terreno e sentiero
  ctx.fillStyle = vgrad(ctx, 1450, 1920, [[0, '#0c1a36'], [1, '#050b1a']]); ctx.fill(blob([[X0, 1500], [300, 1470], [800, 1490], [X1, 1460], [X1, Y1], [X0, Y1]], 0.5));
  ctx.fillStyle = 'rgba(120,150,210,0.18)'; ctx.fill(blob([[460, 1480], [620, 1480], [900, 1920], [200, 1920]], 0.4));
  // raggi di luna
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.06 + 0.03 * Math.sin(t * 0.8 + i * 2); ctx.fillStyle = vgrad(ctx, my + 130, 1900, [[0, 'rgba(188,214,255,0)'], [0.2, 'rgba(188,214,255,1)'], [1, 'rgba(188,214,255,0.3)']]); ctx.beginPath(); ctx.moveTo(mx - 30 + i * 30, my + 130); ctx.lineTo(mx + i * 30, my + 130); ctx.lineTo(260 + i * 200, 1920); ctx.lineTo(80 + i * 200, 1920); ctx.closePath(); ctx.fill(); } ctx.restore();
  // tronchi enormi in primo piano ai lati
  trunk(ctx, -60 + px * 220, 1800, 220, '#050a18', '#6a8ac8', 61);
  trunk(ctx, 1160 + px * 220, 1840, 260, '#050a18', '#6a8ac8', 62);
  // erba
  const R = rng(71); ctx.strokeStyle = '#0a1830'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const gx = R() * 1300 - 110 + px * 260, gy = 1780 + R() * 160, h = 30 + R() * 50, sw = Math.sin(t * 2 + i) * 8; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + sw * 0.5, gy - h * 0.6, gx + sw, gy - h); ctx.stroke(); }
  if (o.red) { ctx.save(); ctx.globalAlpha = o.red; fillAll(ctx, 'rgba(120,0,40,0.35)'); ctx.restore(); }
  if (o.purple) glow(ctx, 540, 1200, 900, 'rgba(150,60,255,1)', o.purple * 0.4);
}

// ---------------------------------------------------------------- MOSTRI D'OMBRA
function jag(pts, amp, seed, t, step = 46) {
  const R = rng(seed); let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x; cy += y; } cx /= pts.length; cy /= pts.length;
  const out = []; const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], L = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.round(L / step));
    for (let j = 0; j < m; j++) {
      const k = j / m, x = lerp(ax, bx, k), y = lerp(ay, by, k), dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1;
      const sp = (j % 2 ? 1 : -0.25) * amp * (0.5 + R()) * (1 + 0.15 * Math.sin(t * 5 + i * 3 + j));
      out.push([x + dx / d * sp, y + dy / d * sp]);
    }
  }
  const p = new Path2D(); out.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p;
}
function rimFill(ctx, path, fill, rim, a = 0.8, lw = 7) {
  ctx.fillStyle = fill; ctx.fill(path);
  ctx.save(); ctx.clip(path); ctx.globalAlpha = a; ctx.lineWidth = lw * 2; ctx.strokeStyle = rim; ctx.stroke(path); ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.stroke(path);
}
export function smoke(ctx, x, y, w, t, col = 'rgba(70,20,120,1)', a = 0.6, seed = 1) {
  const R = rng(seed); ctx.save();
  for (let i = 0; i < 9; i++) { const ph = (t * 0.25 + R()) % 1, sx = x + (R() - 0.5) * w, sy = y - ph * 300, r = 60 + ph * 140; const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a * Math.sin(ph * Math.PI); ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2); }
  ctx.restore();
}
/** mostro d'ombra (lupo gigante). Piedi in (x,y), altezza ≈ 1100·s. o: { jaw, claw (alza l'artiglio), eye, rim, horns, seed, breathe } */
export function beastA(ctx, x, y, s, t, o = {}) {
  const eye = o.eye || '#e04bff', rim = o.rim || '#8a4dff', fur = '#120a1e', sd = o.seed || 3, jaw = clamp(o.jaw || 0), br = 1 + 0.015 * Math.sin(t * 2.2 + sd);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * br);
  smoke(ctx, 0, -60, 700, t, 'rgba(80,20,140,1)', 0.55, sd);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(ellipse(0, 0, 360, 40));
  const arm = (side, raise) => {
    const a = lerp(side * 0.32, side * 2.6, raise), sx = side * 290, sy = -800, ex = sx + Math.sin(a) * 300, ey = sy + Math.cos(a) * 300;
    const a2 = a - side * lerp(0.3, -0.35, raise), hx = ex + Math.sin(a2) * 260, hy = ey + Math.cos(a2) * 260;
    const nx = (an, w) => [Math.cos(an) * w, -Math.sin(an) * w];
    const [n1x, n1y] = nx(a, 80), [n2x, n2y] = nx((a + a2) / 2, 64), [n3x, n3y] = nx(a2, 50);
    const P = jag([[sx + n1x, sy + n1y], [ex + n2x, ey + n2y], [hx + n3x, hy + n3y], [hx - n3x, hy - n3y], [ex - n2x, ey - n2y], [sx - n1x, sy - n1y]], 22, sd + side * 7, t);
    rimFill(ctx, P, fur, rim);
    for (let i = 0; i < 4; i++) {
      const ca = a2 + (i - 1.5) * 0.28, bx = hx + Math.sin(ca) * 30, by = hy + Math.cos(ca) * 30, tx = hx + Math.sin(ca) * 120, ty = hy + Math.cos(ca) * 120;
      const c = new Path2D(); c.moveTo(bx + Math.cos(ca) * 12, by - Math.sin(ca) * 12); c.quadraticCurveTo((bx + tx) / 2 + side * 20, (by + ty) / 2, tx, ty); c.lineTo(bx - Math.cos(ca) * 12, by + Math.sin(ca) * 12); c.closePath();
      flat(ctx, c, '#e8e0f4', 3, '#000');
    }
  };
  arm(-1, 0);
  const body = jag([[-270, 0], [-150, 0], [-120, -200], [-50, -340], [50, -340], [120, -200], [150, 0], [270, 0], [250, -220], [240, -400], [310, -580], [340, -780], [260, -930], [120, -990], [-120, -990], [-260, -930], [-340, -780], [-310, -580], [-240, -400], [-250, -220]], 30, sd, t);
  rimFill(ctx, body, fur, rim);
  // piedi con artigli
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const fx = side * 210 + (i - 1) * 40; const c = new Path2D(); c.moveTo(fx - 10, -10); c.quadraticCurveTo(fx + side * 6, 10, fx + side * 16, 24); c.lineTo(fx + 10, -10); c.closePath(); flat(ctx, c, '#e8e0f4', 3, '#000'); }
  // petto: ciuffi più chiari
  ctx.save(); ctx.globalAlpha = 0.5; for (let i = 0; i < 6; i++) curve(ctx, -80 + i * 32, -820, -70 + i * 30, -700, -90 + i * 34, -600, 5, '#2a1840'); ctx.restore();
  arm(1, clamp(o.claw || 0));
  // testa
  ctx.save(); ctx.translate(0, -960 + jaw * 10);
  if (o.horns) for (const side of [-1, 1]) { const h = new Path2D(); h.moveTo(side * 90, -80); h.quadraticCurveTo(side * 260, -160, side * 230, -330); h.quadraticCurveTo(side * 200, -180, side * 60, -120); h.closePath(); flat(ctx, h, '#3a2a4a', 5, '#000'); ctx.save(); ctx.clip(h); ctx.globalAlpha = 0.6; ctx.lineWidth = 12; ctx.strokeStyle = rim; ctx.stroke(h); ctx.restore(); }
  else for (const side of [-1, 1]) { const ear = jag([[side * 70, -90], [side * 190, -260], [side * 170, -80]], 12, sd + side, t, 40); rimFill(ctx, ear, fur, rim); }
  const head = jag([[-170, -90], [-90, -150], [90, -150], [170, -90], [180, 20], [110, 70], [-110, 70], [-180, 20]], 20, sd + 3, t, 40);
  rimFill(ctx, head, fur, rim);
  // mascella inferiore
  const jy = 120 + jaw * 120;
  const lowJaw = blob([[-100, 60], [100, 60], [80, jy], [0, jy + 30], [-80, jy]], 0.4);
  ctx.save(); ctx.fillStyle = '#1a0a2a'; ctx.fill(blob([[-110, 50], [110, 50], [90, jy + 10], [0, jy + 40], [-90, jy + 10]], 0.4));
  glow(ctx, 0, (60 + jy) / 2 + 10, 160, eye, 0.6 * jaw); ctx.restore();
  rimFill(ctx, lowJaw, fur, rim, 0.6);
  // denti
  const teeth = (y0, dirn, n, w) => { for (let i = 0; i < n; i++) { const tx = -w + (i + 0.5) * (2 * w / n), big = i === 1 || i === n - 2; const p = new Path2D(); p.moveTo(tx - 13, y0); p.lineTo(tx, y0 + dirn * (big ? 64 : 34)); p.lineTo(tx + 13, y0); p.closePath(); flat(ctx, p, '#f4eefc', 3, '#000'); } };
  teeth(76, 1, 7, 100); teeth(jy - 4, -1, 6, 80);
  // muso
  rimFill(ctx, blob([[-110, -40], [110, -40], [96, 70], [0, 92], [-96, 70]], 0.5), fur, rim, 0.5);
  flat(ctx, ellipse(0, 30, 38, 24), '#05030a', 3, '#000'); ctx.fillStyle = 'rgba(200,150,255,0.5)'; ctx.fill(ellipse(-10, 22, 12, 6));
  // occhi luminosi
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(side * 82, -66); ctx.scale(side, 1);
    glow(ctx, 0, 0, 120, eye, 0.9);
    const e = new Path2D(); e.moveTo(-46, -4); e.quadraticCurveTo(0, -30, 44, -22); e.quadraticCurveTo(10, 18, -46, -4); e.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill(e); ctx.lineWidth = 8; ctx.strokeStyle = eye; ctx.stroke(e); ctx.fillStyle = eye; ctx.fill(ellipse(6, -8, 8, 12));
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}
/** figura incappucciata gigante. Base in (x,y), altezza ≈ 1700·s. o: { eyes (0..1), arms (0..1 alza le braccia), talk } */
export function hoodedA(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(t * 0.9) * 14, cl = '#160c26', rim = '#9a5cff';
  smoke(ctx, 0, -40, 1300, t, 'rgba(90,30,160,1)', 0.7, 9);
  // maniche
  for (const side of [-1, 1]) {
    const a = lerp(side * 0.25, side * 1.6, o.arms || 0);
    ctx.save(); ctx.translate(side * 360, -1250); ctx.rotate(-a * 0.6);
    const sl = jag([[-110, 0], [110, 0], [190, 620], [-90, 640]].map(([px, py]) => [px * side, py]), 26, 20 + side, t, 60);
    rimFill(ctx, sl, cl, rim, 0.7);
    // mano scheletrica scura
    for (let i = 0; i < 4; i++) { const fx = side * (10 + i * 34); line(ctx, [[fx, 640], [fx + side * 8, 760 + (i % 2) * 20]], 16, '#08040e'); }
    ctx.restore();
  }
  const cloak = jag([[0, -1720], [200, -1640], [290, -1460], [420, -1270], [520, -900], [600, -400], [680, 0], [-680, 0], [-600, -400], [-520, -900], [-420, -1270], [-290, -1460], [-200, -1640]], 26, 31, t, 70);
  rimFill(ctx, cloak, cl, rim, 0.75, 9);
  // pieghe
  ctx.save(); ctx.clip(cloak); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#2c1a48'; ctx.lineWidth = 10;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 60, -1250); ctx.quadraticCurveTo(i * 120 + sw, -700, i * 190 + sw * 2, 0); ctx.stroke(); }
  ctx.restore();
  // orlo strappato che ondeggia
  ctx.fillStyle = cl; for (let i = -12; i <= 12; i++) { const bx = i * 56, L = 60 + Math.abs(Math.sin(i * 1.7)) * 90 + Math.sin(t * 3 + i) * 20; ctx.beginPath(); ctx.moveTo(bx - 28, -4); ctx.lineTo(bx + Math.sin(t * 2 + i) * 14, L); ctx.lineTo(bx + 28, -4); ctx.closePath(); ctx.fill(); }
  // apertura del cappuccio: buio assoluto
  const hood = blob([[0, -1640], [150, -1560], [190, -1400], [130, -1240], [0, -1200], [-130, -1240], [-190, -1400], [-150, -1560]], 0.5);
  ctx.fillStyle = '#000000'; ctx.fill(hood);
  ctx.save(); ctx.clip(hood); const hg = ctx.createRadialGradient(0, -1420, 20, 0, -1420, 240); hg.addColorStop(0, 'rgba(60,10,90,0.6)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = hg; ctx.fillRect(-200, -1660, 400, 460); ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = '#2c1a48'; ctx.stroke(hood);
  // occhi viola
  const ek = o.eyes ?? 1, pul = 0.75 + 0.25 * Math.sin(t * 3) + (o.talk || 0) * 0.4;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(side * 62, -1430); ctx.scale(side, 1);
    glow(ctx, 0, 0, 170, 'rgba(190,90,255,1)', ek * pul);
    const e = new Path2D(); e.moveTo(-40, 8); e.quadraticCurveTo(0, -22, 44, -12); e.quadraticCurveTo(8, 16, -40, 8); e.closePath();
    ctx.globalAlpha = ek; ctx.fillStyle = '#f4e6ff'; ctx.fill(e); ctx.lineWidth = 6; ctx.strokeStyle = '#c070ff'; ctx.stroke(e);
    ctx.restore();
  }
  ctx.restore();
}
/** roccia/sporgenza in primo piano per l'ultima scena */
export function ledgeA(ctx, t, y = 1560) {
  const p = blob([[-200, y + 40], [200, y - 30], [520, y - 10], [760, y + 30], [1300, y + 60], [1300, 2400], [-200, 2400]], 0.4);
  tone(ctx, p, '#2a2040', '#140e24', 0, 40, 6, '#05030a');
  ctx.save(); ctx.clip(p); ctx.globalAlpha = 0.6; ctx.lineWidth = 10; ctx.strokeStyle = '#8a5cff'; ctx.stroke(p); ctx.restore();
}
