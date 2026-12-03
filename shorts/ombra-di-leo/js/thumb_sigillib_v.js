// Copertina 1080x1920 della versione verticale in stile "3D morbido": un fotogramma del video (Leo di spalle con il
// Sigillo Vuoto davanti alla Regina, nessuna battuta in corso) + il badge "A O B?" nella fascia in basso.
import { W, H, init as init0, draw as draw0 } from './sigillib_v.js';
import { flat, rrect, glow } from './draw.js';
export { W, H };
export async function init(ctx) { await init0(ctx); }
export function draw(ctx) {
  draw0(ctx, 56.25);
  ctx.save(); ctx.translate(W / 2, 1690); ctx.rotate(-0.04);
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 0, 360, 'rgba(255,200,90,0.55)', 0.8); ctx.globalCompositeOperation = 'source-over';
  flat(ctx, rrect(-300, -86, 600, 172, 86), '#140a24', 10, '#ffe23d');
  ctx.font = '120px Luckiest'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const parts = [['A', '#d6a8ff'], [' O ', '#ffffff'], ['B', '#ffe23d'], ['?', '#ffffff']];
  const w = parts.reduce((a, [s]) => a + ctx.measureText(s).width, 0); let x = -w / 2;
  for (const [s, c] of parts) { ctx.fillStyle = c; ctx.fillText(s, x, 44); x += ctx.measureText(s).width; }
  ctx.restore();
  ctx.save(); ctx.font = '700 46px Fredoka'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = 10; ctx.strokeStyle = '#1a0a1e'; ctx.strokeText('Un solo tratto. Tu cosa sceglieresti?', W / 2, 1850);
  ctx.fillStyle = '#ffe9b0'; ctx.fillText('Un solo tratto. Tu cosa sceglieresti?', W / 2, 1850); ctx.restore();
}
