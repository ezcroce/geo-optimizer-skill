// Thumbnail 1080x1920: frame dello shock di Zoe + testo grande.
import { init as vInit, draw as vDraw } from './video.js';
import { rrect, flat, glow } from './draw.js';
import { notebookClosed } from './props.js';
export const W = 1080, H = 1920;
export async function init(ctx) { await vInit(ctx); }
function big(ctx, s, x, y, size, fill, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.26; ctx.strokeStyle = 'rgba(15,5,25,0.6)'; ctx.strokeText(s, 8, 12);
  ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#1b0c2a'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function draw(ctx) {
  vDraw(ctx, 22.02);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(20,6,40,0.85)'); g.addColorStop(1, 'rgba(20,6,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
  big(ctx, 'HA SCRITTO', 540, 300, 140, '#ffffff', -0.04);
  big(ctx, 'IL FUTURO?!', 540, 470, 160, '#ffd84a', -0.04);
  notebookClosed(ctx, 880, 1500, 0.75, 0.25, 1.0, 1.0);
  ctx.save(); ctx.translate(540, 1720); ctx.rotate(-0.03);
  flat(ctx, rrect(-300, -70, 600, 120, 60), '#ff4f7a', 8);
  big(ctx, 'A O B? DECIDI TU', 0, 18, 58, '#ffffff'); ctx.restore();
}
