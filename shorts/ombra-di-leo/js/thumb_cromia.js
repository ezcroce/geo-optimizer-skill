// Copertina 1080x1920 · LEO E L'ULTIMO COLORE: Leo sul ponte di cristallo indica e disegna con il Dito di Luce; dietro, il mondo grigio, la Torre del Sole (unica luce gialla) e Nebbio. Barra del colore al 3%.
import { TAU, flat, rrect, glow, circle, line, limb, tone } from './draw.js';
import { drawLeo, PAL } from './characters.js';
import { sky, island, cloudSea, crystalBridge, sunTower, nebbio, fiocco, fogBank, lightTrail, COL } from './cromia_bg.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function draw(ctx) {
  const t = 12.0, g = 0.9;
  sky(ctx, t, { g });
  island(ctx, 150, 760, 0.45, COL.pink, t, { g, trees: [[-80, 0.9], [60, 1]], seed: 1 });
  island(ctx, 1000, 980, 0.4, COL.green, t, { g, trees: [[0, 1]], seed: 2 });
  nebbio(ctx, 260, 1030, 0.75, t, { down: 0.5, look: [0.6, 0.3], a: 0.95 });
  sunTower(ctx, 800, 1450, 0.5, t, { lit: 1, g: 0.6 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 800, 900, 420, 'rgba(255,200,60,0.6)'); ctx.restore();
  fogBank(ctx, 300, 1450, 1.0, t, 0.65, 3);
  cloudSea(ctx, 1560, t, 0.8);
  crystalBridge(ctx, -300, 1800, 1400, 1760, t, { g: 0.4, n: 14, sag: 0.03 });
  // Leo indica la luce: la linea gialla parte dal dito
  const hand = [230, -500], sc = 0.92, lx = 400, ly = 1790;
  const d = [hand[0] - 102, hand[1] + 385], L = Math.hypot(d[0], d[1]), tip = [hand[0] + d[0] / L * 62, hand[1] + d[1] / L * 62];
  lightTrail(ctx, [[lx + tip[0] * sc, ly + tip[1] * sc], [700, 1150], [760, 1000], [790, 900]], 1, t, 1);
  drawLeo(ctx, lx, ly, sc, { t, expr: 'determined', mouth: 0.2, blink: 0, look: [0.6, -0.5], turn: 0.25, armsFront: true, hands: [[-150, -172], hand], noGroundShadow: true,
    extra: (c) => { tone(c, limb(hand[0] + d[0] / L * 14, hand[1] + d[1] / L * 14, tip[0], tip[1], 24), PAL.leo.skin, PAL.leo.skinS, 0, 3, 5); glow(c, tip[0], tip[1], 130, 'rgba(255,225,110,0.95)'); } });
  fiocco(ctx, 160, 1260, 0.75, t, { look: [0.6, -0.3] });
  // titolo
  txt(ctx, "L'ULTIMO", 540, 300, 128);
  txt(ctx, 'COLORE', 540, 440, 150, '#ffd84a', 20, -0.03);
  // barra del colore al 3%
  ctx.save(); ctx.translate(540, 600); ctx.rotate(-0.04);
  glow(ctx, 0, 0, 300, 'rgba(255,60,80,0.8)', 0.6);
  flat(ctx, rrect(-250, -62, 500, 124, 40), '#7a1426', 7, '#ffd0d6');
  ctx.fillStyle = '#ff6a7a'; ctx.fill(circle(-185, 0, 28)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(ctx, [[-185 + Math.cos(a) * 36, Math.sin(a) * 36], [-185 + Math.cos(a) * 48, Math.sin(a) * 48]], 7, '#ff6a7a'); }
  flat(ctx, rrect(-130, -24, 250, 48, 24), 'rgba(255,255,255,0.15)', 4, 'rgba(255,255,255,0.6)');
  flat(ctx, rrect(-130, -24, 34, 48, 24), '#ff3b55', 0);
  ctx.font = '800 62px Baloo'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText('3%', 140, 22);
  ctx.restore();
}
