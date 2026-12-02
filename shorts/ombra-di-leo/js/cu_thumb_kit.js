// Cornice comune delle copertine di CHI È DAVVERO IL CUSTODE?
import { flat, rrect, glow } from './draw.js';
export function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function frame(ctx, l1, l2, sub, badge, s2 = 112) {
  txt(ctx, 'CHI È DAVVERO', 540, 115, 58, '#ffffff', 11); txt(ctx, 'IL CUSTODE?', 540, 185, 62, '#9fe0ff', 12);
  txt(ctx, l1, 540, 330, 112); txt(ctx, l2, 540, 460, s2, '#ffd84a', 20, -0.03); txt(ctx, sub, 540, 580, 62, '#bfe8ff', 14);
  ctx.save(); ctx.translate(540, 1790);
  glow(ctx, 0, 0, 300, 'rgba(255,214,90,0.45)', 0.6);
  flat(ctx, rrect(-300, -80, 600, 160, 80), 'rgba(25,12,50,0.94)', 8, '#ffd84a');
  ctx.font = '84px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd84a'; ctx.fillText(badge, 0, 32);
  ctx.restore();
}
