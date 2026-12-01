// Copertina 1920x1080 della versione 1:30 con scelta finale: la copertina dell'episodio + il badge "A o B?".
import { W, H, init as init0, draw as draw0 } from './thumb_sigilli.js';
import { flat, rrect, glow } from './draw.js';
export { W, H };
export async function init(ctx) { await init0(ctx); }
export function draw(ctx) {
  draw0(ctx);
  ctx.save(); ctx.translate(330, 520); ctx.rotate(-0.06);
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 0, 330, 'rgba(255,226,61,0.55)', 0.8); ctx.globalCompositeOperation = 'source-over';
  flat(ctx, rrect(-250, -70, 500, 140, 70), '#140a24', 9, '#ffe23d');
  ctx.font = '96px Luckiest'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const parts = [['A', '#d6a8ff'], [' O ', '#ffffff'], ['B', '#ffe23d'], ['?', '#ffffff']];
  const w = parts.reduce((a, [s]) => a + ctx.measureText(s).width, 0); let x = -w / 2;
  for (const [s, c] of parts) { ctx.fillStyle = c; ctx.fillText(s, x, 34); x += ctx.measureText(s).width; }
  ctx.restore();
}
