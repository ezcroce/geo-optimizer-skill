// Copertina di «IL PAESE DOVE I COMMENTI DIVENTANO REALTÀ»: Leo a bocca aperta davanti al draghetto appena comparso
import * as E from './vx.js';
import { outlined, comment } from './vx_engine.js';
export const W = 1080, H = 1920;
export async function init(ctx) { await E.init(ctx); }
export function draw(ctx) {
  E.draw(ctx, 6.82);
  const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,0.72)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
  ctx.save(); ctx.translate(W / 2, 250); ctx.rotate(-0.035);
  outlined(ctx, 'IL PAESE DOVE', 0, -90, '104px Luckiest', '#ffffff', 22);
  outlined(ctx, 'I COMMENTI', 0, 30, '150px Luckiest', '#ffd60a', 28);
  outlined(ctx, 'DIVENTANO REALTÀ', 0, 140, '96px Luckiest', '#ffffff', 22);
  ctx.restore();
  comment(ctx, 1.0, 0, 9, { user: '@drago_fan_99', text: 'VOGLIO UN DRAGO!', likes: 230000, seed: 7, y: 1430 });
  ctx.save(); ctx.translate(W / 2, 1760); ctx.rotate(0.03); outlined(ctx, 'È SUCCESSO DAVVERO?!', 0, 0, '86px Luckiest', '#ffd60a', 20); ctx.restore();
}
