// Copertina episodio 4/5 della serie IL GATTO CHE TUTTI HANNO DIMENTICATO
import { flat, rrect, glow } from './draw.js';
import { drawLeo, drawCat } from './characters.js';
import { bell, custodeL, blueLantern, fuffiG, GOLD } from './gd_bg.js';
import { libraryIn, goldLantern, upsideCity, drawPip, lanternTower, skyCat, confettiLights, desat } from './gd_bg2.js';
import { piazza } from './giorno_bg.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function frame(ctx, l1, l2, sub, badge) {
  txt(ctx, 'IL GATTO CHE TUTTI', 540, 115, 52, '#ffffff', 11); txt(ctx, 'HANNO DIMENTICATO', 540, 180, 52, '#ffffff', 11);
  txt(ctx, l1, 540, 330, 112); txt(ctx, l2, 540, 460, 112, GOLD, 20, -0.03); txt(ctx, sub, 540, 580, 70, '#9fe0ff', 14);
  ctx.save(); ctx.translate(540, 1790);
  glow(ctx, 0, 0, 300, 'rgba(255,214,90,0.5)', 0.6);
  flat(ctx, rrect(-300, -80, 600, 160, 80), 'rgba(25,12,50,0.94)', 8, '#ffd84a');
  ctx.font = '84px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd84a'; ctx.fillText(badge, 0, 32);
  ctx.restore();
}
export function draw(ctx) {
  const t = 1.0;
  lanternTower(ctx, t);
  ctx.fillStyle = 'rgba(20,14,60,0.25)'; ctx.fillRect(0, 0, W, H);
  custodeL(ctx, 820, 2000, 0.8, t, { front: 1, lantern: [150, -560] });
  drawLeo(ctx, 360, 1900, 1.2, { t, blink: 0, mouth: 0.5, expr: 'shock', look: [0, 0.1], hands: [[-150, -172], [150, -172]], tears: 0.6 });
  frame(ctx, 'ERO STATO', 'IO?!', 'LA VERITÀ SU FUFFI', 'EPISODIO 4/5');
}
