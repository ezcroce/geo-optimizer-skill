// Copertina episodio 3/5 della serie PIP E IL PAESE DEI DIMENTICATI
import { flat, rrect, glow, circle, ellipse } from './draw.js';
import { drawLeo, drawNonna } from './characters.js';
import { drawPip } from './gd_bg2.js';
import { upsideCity } from './gd_bg2.js';
import { classroom } from './backgrounds2.js';
import { skyBg, mammaCloud, windSpirit, kite, kiteHill, garden, rain, rainbow, leafWords, stormCloud, silverDrop } from './pp_bg.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function frame(ctx, l1, l2, sub, badge) {
  txt(ctx, 'PIP E IL PAESE', 540, 115, 56, '#ffffff', 11); txt(ctx, 'DEI DIMENTICATI', 540, 182, 56, '#9fe0ff', 11);
  txt(ctx, l1, 540, 330, 112); txt(ctx, l2, 540, 460, 112, '#ffd84a', 20, -0.03); txt(ctx, sub, 540, 580, 64, '#bfe8ff', 14);
  ctx.save(); ctx.translate(540, 1790);
  glow(ctx, 0, 0, 300, 'rgba(160,220,255,0.5)', 0.6);
  flat(ctx, rrect(-300, -80, 600, 160, 80), 'rgba(25,12,50,0.94)', 8, '#9fdcff');
  ctx.font = '84px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#9fdcff'; ctx.fillText(badge, 0, 32);
  ctx.restore();
}
const P = (o = {}) => ({ blink: 0, mouth: 0, ...o });
const K = (o) => ({ t: 1, blink: 0, mouth: 0, ...o });
export function draw(ctx) {
  const t = 1.0;
  garden(ctx, t, { can: true, wet: true });
  ctx.fillStyle = 'rgba(20,40,30,0.35)'; ctx.fillRect(0, 0, 1080, 1920);
  leafWords(ctx, 540, 820, "PIP SE N'È", 110, t, 1); leafWords(ctx, 540, 960, 'ANDATO...', 110, t, 1);
  drawLeo(ctx, 300, 1950, 1.15, K({ kid: 'mia', expr: 'sad', look: [0.6, -0.4], turn: 0.25 }));
  ctx.save(); ctx.globalAlpha = 0.8; drawPip(ctx, 770, 1300, 1.0, t, P({ look: [-0.3, 0.6], tear: 0.9 })); ctx.restore();
  frame(ctx, 'IL SEGRETO', 'DI PIP', 'SCRITTO DAL VENTO', 'EPISODIO 3/5');
}
