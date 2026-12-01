// COPERTINA 1920x1080 — ricrea il poster di riferimento: cielo di tempesta, torri-castello,
// portale ciano centrale, Nimbo al centro, Fulvia a sinistra, Cirro a destra, Ugo in volo,
// Regina Vortice sul cerchio viola in alto a destra, speed lines dorate, titolo in alto a sinistra.
import { OUT, TAU, ellipse, circle, rrect, blob, line, flat, tone, sparkle, glow, speedlines, wash, paintedCloud, rng, noise1 } from './draw.js';
import { drawNimbo, drawFulvia, drawCirro, drawVortice, drawUgo } from './characters.js';
import { castleTowerFallback } from './thumb_helpers.js';

export const W = 1920, H = 1080, DUR = 0.001;
export const meta = { DUR, FPS: 24 };

export function draw(ctx, t = 2.6) {
  // --- cielo di tempesta
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#5a6488'); g.addColorStop(0.45, '#7a86a8'); g.addColorStop(1, '#8a94b4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // nuvole di tempesta morbide
  paintedCloud(ctx, 340, 150, 3.0, '#8a94b8', '#5a6488', 0.6);
  paintedCloud(ctx, 1200, 110, 3.4, '#95a0c2', '#5f6a92', 0.55);
  paintedCloud(ctx, 1750, 320, 2.6, '#8a94b8', '#5a6488', 0.5);
  paintedCloud(ctx, 120, 420, 2.4, '#95a0c2', '#606a90', 0.5);
  // mare di nuvole in basso
  const sea = blob([[-40, 880], [400, 830], [900, 880], [1400, 830], [1960, 870], [1960, 1120], [-40, 1120]], 0.4);
  const gs = ctx.createLinearGradient(0, 830, 0, 1120); gs.addColorStop(0, '#9aa4c4'); gs.addColorStop(1, '#6a74a0');
  ctx.fillStyle = gs; ctx.fill(sea);
  paintedCloud(ctx, 500, 980, 2.8, '#b0b8d4', '#7a84ac', 0.55);
  paintedCloud(ctx, 1450, 1000, 3.0, '#b0b8d4', '#7a84ac', 0.5);

  // --- cerchio magico viola con Vortice (alto a destra)
  ctx.save(); ctx.translate(1520, 300);
  ctx.rotate(-0.18);
  glow(ctx, 0, 0, 330, 'rgba(150,80,255,0.5)', 0.95);
  for (const [r, w, col] of [[300, 16, '#a86ae8'], [262, 8, '#d8b8ff'], [236, 14, '#8a4ad0']]) {
    ctx.lineWidth = w; ctx.strokeStyle = col; ctx.globalAlpha = 0.95;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.62, 0, 0, TAU); ctx.stroke();
  }
  // stella inscritta
  ctx.lineWidth = 10; ctx.strokeStyle = '#c49af0'; ctx.globalAlpha = 0.85;
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * TAU * 0.4; const x = Math.cos(a) * 250, y = Math.sin(a) * 250 * 0.62; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  ctx.restore(); ctx.globalAlpha = 1;
  speedlines(ctx, 1520, 300, 150, 420, 18, t, 'rgba(190,140,255,0.5)', 0.8, 6);
  drawVortice(ctx, 1520, 640, 0.62, { t, expr: 'smirk', blink: 0, turn: -0.2, hands: [[-200, -740], [210, -760]], raise: true, flap: 2.2 });

  // --- torri castello sui pilastri (sinistra)
  castleTowerFallback(ctx, 260, 620, 0.95, '#b0503c', '#8a3c2e', '#ffd04a');
  castleTowerFallback(ctx, 560, 560, 0.6, '#3f7ab8', '#2e5e94', '#e04a3f');
  castleTowerFallback(ctx, 880, 500, 0.4, '#3f8a6a', '#2e6a50', null);
  wash(ctx, 700, 500, 500, '#a8b0cc', 0.14);

  // --- portale ciano centrale (dietro Nimbo)
  const px = 985, py = 430;
  glow(ctx, px, py, 330, 'rgba(140,225,255,0.65)', 0.95);
  for (const [r, w, col] of [[268, 18, '#8ee0ff'], [232, 9, '#ffffff'], [206, 14, '#5ac8f0']]) {
    ctx.lineWidth = w; ctx.strokeStyle = col; ctx.globalAlpha = 0.95;
    ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // nuvola bianca dentro il portale
  tone(ctx, blob([[px - 150, py + 60], [px - 90, py - 40], [px - 10, py - 80], [px + 80, py - 30], [px + 150, py + 20], [px + 90, py + 90], [px - 60, py + 100]], 0.5), '#ffffff', '#dcecf8', 0, 8, 7);
  speedlines(ctx, px, py, 130, 400, 22, t, 'rgba(255,255,255,0.65)', 0.7, 7);
  // scintille
  const R = rng(6);
  for (let i = 0; i < 14; i++) sparkle(ctx, px + (R() - 0.5) * 700, py + (R() - 0.5) * 600, 6 + R() * 8, '#eaf8ff', 0.85);

  // --- speed lines dorate globali
  speedlines(ctx, 960, 540, 420, 1100, 26, t * 0.6, 'rgba(240,214,140,0.5)', 0.9, 8);

  // --- personaggi
  drawFulvia(ctx, 385, 1075, 1.02, { t, expr: 'happy', blink: 0, mouth: 0.45, turn: -0.1, hands: [[-150, -420], [200, -390]] });
  drawNimbo(ctx, 830, 1078, 1.06, { t, expr: 'awe', blink: 0, mouth: 0.35, turn: 0, hands: [[-160, -430], [250, -520]], glowEyes: true, glowCol: '#9fdcff' });
  drawUgo(ctx, 1235, 780, 1.0, { t, blink: 0 }, { flapSpeed: 10 });
  drawCirro(ctx, 1420, 1078, 0.95, { t, expr: 'smile', blink: 0, turn: 0.1, hands: [[-120, -350], [130, -330]] });

  // --- titolo in alto a sinistra (disegnato PER ULTIMO, mai occluso)
  ctx.textAlign = 'left';
  ctx.font = '400 128px Bangers'; ctx.lineJoin = 'round';
  ctx.lineWidth = 26; ctx.strokeStyle = '#2a3050';
  ctx.strokeText('SIGILLI', 60, 150); ctx.fillStyle = '#ffffff'; ctx.fillText('SIGILLI', 60, 150);
  ctx.lineWidth = 24; ctx.strokeText('DI TEMPESTA', 60, 268); ctx.fillStyle = '#ffd84d'; ctx.fillText('DI TEMPESTA', 60, 268);
  ctx.font = '800 40px Baloo'; ctx.lineWidth = 12; ctx.strokeStyle = '#2a3050';
  ctx.strokeText('EPISODIO 1 · IL TRATTO VUOTO', 66, 322); ctx.fillStyle = '#eaf2ff'; ctx.fillText('EPISODIO 1 · IL TRATTO VUOTO', 66, 322);
  ctx.textAlign = 'center';
  void OUT; void noise1; void circle; void ellipse; void rrect; void line;
}
