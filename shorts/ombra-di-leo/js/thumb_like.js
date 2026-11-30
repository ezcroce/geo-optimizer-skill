// Copertina 1080x1920 · LEO – IL RAGAZZO CHE DIVENTA PIÙ FORTE CON I LIKE: Leo con la palla di fuoco davanti alla figura incappucciata, livello 999 e il contatore dei like.
import { flat, rrect, glow, sparkle } from './draw.js';
import { drawLeo } from './characters.js';
import { forest, hooded, fireOrb, aura, speedLines, heart, RED } from './like_bg.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function draw(ctx) {
  const t = 96.0;
  forest(ctx, t, { px: 0.2, black: 1, flies: false, fog: true, trunks: false });
  hooded(ctx, 540, 1060, 1.0, t, { eyes: 1 });
  glow(ctx, 540, 900, 260, 'rgba(190,90,255,0.9)', 0.5);
  ctx.fillStyle = 'rgba(20,6,40,0.25)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.35; speedLines(ctx, 600, 1450, t, 0.5, 'rgba(255,190,255,0.7)', 50, 520); ctx.restore();
  aura(ctx, 500, 1960, 0.95, t, 0.95, 'rgba(255,150,60,0.9)', '#ffb24a');
  // Leo, deciso, carica la palla di fuoco
  drawLeo(ctx, 500, 1960, 0.95, { t, expr: 'determined', mouth: 0.25, blink: 0, look: [0.5, -0.3], turn: 0.1, hands: [[-170, -180], [230, -470]] });
  glow(ctx, 760, 1450, 340, 'rgba(255,170,60,0.95)', 0.9);
  fireOrb(ctx, 760, 1450, 120, t, 1);
  for (let i = 0; i < 22; i++) { const a = i * 2.39, r = 160 + (i * 61) % 420; sparkle(ctx, 640 + Math.cos(a) * r, 1400 + Math.sin(a) * r * 0.7, 10 + (i % 4) * 5, i % 3 ? '#ffd27a' : '#ffffff', 0.85); }
  // titolo
  txt(ctx, 'DIVENTO PIÙ', 540, 250, 110);
  txt(ctx, 'FORTE', 540, 380, 130);
  txt(ctx, 'CON I TUOI LIKE!', 540, 520, 112, '#ffd84a', 20, -0.03);
  // il contatore dei like
  ctx.save(); ctx.translate(280, 690); ctx.rotate(-0.06);
  glow(ctx, 0, 0, 220, 'rgba(255,60,120,0.9)', 0.6);
  flat(ctx, rrect(-200, -72, 400, 144, 72), 'rgba(25,10,45,0.94)', 7, '#ff6b95');
  heart(ctx, -120, 0, 46);
  ctx.font = '800 76px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('1.000?', 50, 28);
  ctx.restore();
  // livello del nemico 999
  ctx.save(); ctx.translate(810, 720); ctx.rotate(0.07);
  glow(ctx, 0, 0, 240, 'rgba(255,40,60,0.9)', 0.7);
  flat(ctx, rrect(-190, -95, 380, 190, 30), '#2a0712', 7, RED);
  ctx.font = '800 40px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb3bd'; ctx.fillText('LIVELLO NEMICO', 0, -38);
  ctx.font = '96px Luckiest'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#150a28'; ctx.strokeText('999', 0, 62); ctx.fillStyle = '#ff3d55'; ctx.fillText('999', 0, 62);
  ctx.restore();
}
