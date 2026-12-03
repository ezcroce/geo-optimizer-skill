// Copertine 1080x1920 di NON RISPONDERE AL BUIO: un fotogramma dell'episodio + titolo grande leggibile sul telefono
import { W, H } from './nrb_engine.js';
export function cover(ctx, ep, l1, l2, tag) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  let g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
  g = ctx.createLinearGradient(0, 1080, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(0,0,0,0.78)'); g.addColorStop(1, 'rgba(0,0,0,0.95)'); ctx.fillStyle = g; ctx.fillRect(0, 1080, W, H - 1080);
  ctx.textAlign = 'center'; ctx.font = '124px Bebas';
  for (const [c, dx] of [['rgba(255,30,50,0.8)', -5], ['rgba(30,220,255,0.65)', 5], ['#f4f1ea', 0]]) { ctx.fillStyle = c; ctx.fillText('NON RISPONDERE AL BUIO', W / 2 + dx, 230); }
  ctx.fillStyle = '#b3141f'; ctx.fillRect(W / 2 - 200, 262, 400, 8);
  ctx.font = '210px Bebas'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round'; ctx.fillStyle = '#ffffff';
  ctx.strokeText(l1, W / 2, 1370); ctx.fillText(l1, W / 2, 1370); ctx.strokeText(l2, W / 2, 1560); ctx.fillText(l2, W / 2, 1560);
  ctx.font = '900 54px Mont'; const tw = ctx.measureText(tag).width + 60; ctx.fillStyle = '#b3141f'; ctx.fillRect(W / 2 - tw / 2, 1600, tw, 84); ctx.fillStyle = '#fff'; ctx.fillText(tag, W / 2, 1662);
  ctx.font = '900 46px Mont'; ctx.fillStyle = '#e8e2d6'; ctx.fillText(`EPISODIO ${ep}/5`, W / 2, 1790);
  ctx.restore();
}
