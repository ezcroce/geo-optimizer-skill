// Copertina 1080x1920: Leo spaventato davanti, l'ombra enorme che sorride sul muro, orologio 23:59 rosso.
import { OUT, TAU, flat, rrect, circle, ellipse, glow, line } from './draw.js';
import { drawLeo, drawOmbra } from './characters.js';
import { room } from './backgrounds.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function draw(ctx) {
  const t = 1.2;
  ctx.save(); ctx.translate(540, 960); ctx.scale(1.25, 1.25); ctx.translate(-560, -1150);
  room(ctx, t, { night: 0.55, noBed: true });
  ctx.restore();
  ctx.fillStyle = 'rgba(20,8,50,0.25)'; ctx.fillRect(0, 0, W, H);
  drawOmbra(ctx, 720, 1760, 1.2, { t, turn: -0.15, headTilt: -0.08, hands: [[-170, -420], [190, -440]] }, { eyes: 1, smile: 1 });
  drawLeo(ctx, 400, 2010, 1.12, { t, expr: 'shock', mouth: 0.7, blink: 0, look: [0.8, -0.3], turn: 0.3, hands: [[-140, -560], [150, -560]], armsFront: true, tuftKick: 0.15 });
  txt(ctx, 'LA MIA OMBRA', 540, 300, 112);
  txt(ctx, 'MI STA PER', 540, 420, 112);
  txt(ctx, 'SOSTITUIRE!', 540, 560, 138, '#ffd84a', 20, -0.03);
  // orologio rosso
  ctx.save(); ctx.translate(800, 690); ctx.rotate(0.06);
  glow(ctx, 0, 0, 260, 'rgba(255,60,80,0.9)', 0.8);
  flat(ctx, rrect(-170, -70, 340, 140, 36), '#c8203a', 7, '#ffd0d6');
  flat(ctx, circle(-105, 0, 36), '#fff', 5); line(ctx, [[-105, 0], [-105, -22]], 6); line(ctx, [[-105, 0], [-89, 8]], 6);
  ctx.font = '800 80px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('23:59', 40, 28);
  ctx.restore();
  // A o B?
  ctx.save(); ctx.translate(540, 1740);
  flat(ctx, rrect(-250, -90, 500, 180, 90), 'rgba(25,12,50,0.92)', 9, '#fff');
  ctx.font = '130px Luckiest'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const [s, x, c] of [['A', -125, '#ffd34d'], ['o', 0, '#fff'], ['B?', 120, '#7fd8ff']]) { ctx.lineWidth = 12; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, x, 46); ctx.fillStyle = c; ctx.fillText(s, x, 46); }
  ctx.restore();
}
