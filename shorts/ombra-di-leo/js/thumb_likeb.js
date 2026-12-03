// Copertina 1080x1920 · VERSIONE ANIME ANIMATA (tutto disegnato col codice): Leo lancia la palla di fuoco, il mostro d'ombra, 1.000? e LIVELLO NEMICO 999.
import { rrect, flat, glow } from './draw.js';
import { heart, RED, fireOrb, aura } from './like_bg.js';
import { drawHero, pose, handPos } from './anime_rig.js';
import { forestA, beastA } from './anime_world.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.6)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function draw(ctx) {
  const t = 3.3;
  forestA(ctx, t, { moon: 0.7, red: 0.25 });
  beastA(ctx, 820, 1500, 0.85, t, { jaw: 0.8, claw: 0.7 });
  ctx.fillStyle = 'rgba(10,4,25,0.25)'; ctx.fillRect(0, 0, W, H);
  const P = pose('reach'), sc = 1.12, x = 600, y = 2010;
  glow(ctx, 330, 1150, 800, 'rgba(255,110,30,1)', 0.4);
  aura(ctx, x, y, sc, t, 0.8, 'rgba(255,120,40,0.9)', '#ffb24a');
  drawHero(ctx, x, y, sc, P, { expr: 'angry', mouth: 0.75, turn: -0.15, gx: -0.5 }, { t, glowEyes: 'rgba(255,150,60,0.8)' });
  const [hx, hy] = handPos(P, -1); fireOrb(ctx, x + hx * sc, y + hy * sc - 10, 105, t, 1);
  const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(8,4,20,0.92)'); g.addColorStop(0.7, 'rgba(8,4,20,0.5)'); g.addColorStop(1, 'rgba(8,4,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
  txt(ctx, 'DIVENTO PIÙ', 540, 230, 110);
  txt(ctx, 'FORTE', 540, 360, 130);
  txt(ctx, 'CON I TUOI LIKE!', 540, 500, 112, '#ffd84a', 20, -0.03);
  ctx.save(); ctx.translate(280, 1700); ctx.rotate(-0.06);
  glow(ctx, 0, 0, 220, 'rgba(255,60,120,0.9)', 0.6);
  flat(ctx, rrect(-200, -72, 400, 144, 72), 'rgba(25,10,45,0.94)', 7, '#ff6b95');
  heart(ctx, -120, 0, 46);
  ctx.font = '800 76px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('1.000?', 50, 28);
  ctx.restore();
  ctx.save(); ctx.translate(800, 1720); ctx.rotate(0.07);
  glow(ctx, 0, 0, 240, 'rgba(255,40,60,0.9)', 0.7);
  flat(ctx, rrect(-190, -95, 380, 190, 30), '#2a0712', 7, RED);
  ctx.font = '800 40px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb3bd'; ctx.fillText('LIVELLO NEMICO', 0, -38);
  ctx.font = '96px Luckiest'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#150a28'; ctx.strokeText('999', 0, 62); ctx.fillStyle = '#ff3d55'; ctx.fillText('999', 0, 62);
  ctx.restore();
}
