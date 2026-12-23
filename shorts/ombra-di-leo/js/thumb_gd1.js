// Copertina episodio 1/5 della serie IL GATTO CHE TUTTI HANNO DIMENTICATO
import { flat, rrect, glow } from './draw.js';
import { drawLeo } from './characters.js';
import { room } from './backgrounds.js';
import { ghostCat, bell, pawPrint, GOLD } from './gd_bg.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function draw(ctx) {
  const t = 1.0;
  room(ctx, t, { night: 1 });
  ctx.fillStyle = 'rgba(20,14,60,0.35)'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) pawPrint(ctx, 140 + i * 200, 1660 - (i % 2) * 40, 1.0, -0.2, GOLD, 1 - i * 0.15, 0.8);
  ghostCat(ctx, 800, 1640, 1.9, t, 0.95, { look: [-0.6, 0.1] });
  drawLeo(ctx, 360, 1900, 1.15, { t, blink: 0, mouth: 0.35, expr: 'shock', look: [0.7, -0.1], turn: 0.25, hands: [[-150, -172], [190, -500]], armsFront: true });
  bell(ctx, 360 + 200 * 1.15, 1900 - 560 * 1.15, 0.9, t, 0.6, { glow: 0.9 });
  txt(ctx, 'IL MIO GATTO', 540, 330, 112);
  txt(ctx, 'NON ESISTE PIÙ!', 540, 460, 112, GOLD, 20, -0.03);
  txt(ctx, 'PER TUTTI… TRANNE ME', 540, 580, 70, '#9fe0ff', 14);
  txt(ctx, 'IL GATTO CHE TUTTI', 540, 115, 52, '#ffffff', 11); txt(ctx, 'HANNO DIMENTICATO', 540, 180, 52, '#ffffff', 11);
  ctx.save(); ctx.translate(540, 1790);
  glow(ctx, 0, 0, 300, 'rgba(255,214,90,0.5)', 0.6);
  flat(ctx, rrect(-300, -80, 600, 160, 80), 'rgba(25,12,50,0.94)', 8, '#ffd84a');
  ctx.font = '84px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd84a'; ctx.fillText('EPISODIO 1/5', 0, 32);
  ctx.restore();
}
