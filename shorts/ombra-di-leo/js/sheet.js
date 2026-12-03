// Tavola personaggi di "L'Ombra di Leo"
import { OUT, flat, rrect, circle, ellipse } from './draw.js';
import { drawLeo, drawOmbra, drawNonna, drawCat, lantern, PAL } from './characters.js';
export const W = 2400, H = 1400;
function label(ctx, txt, x, y, size = 46, col = OUT, font = 'Fredoka', w = 700) { ctx.font = `${w} ${size}px ${font}`; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(txt, x, y); }
export function draw(ctx, t = 1.3) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff1df'); g.addColorStop(1, '#ffdcc4'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  label(ctx, "L'OMBRA DI LEO", 1200, 100, 80, '#3a2466', 'Luckiest', 400);
  label(ctx, 'Tavola personaggi · 2D flat, contorni morbidi · l\'ombra è sempre nero pieno con occhi bianchi', 1200, 150, 30, '#7a5a8a', 'Fredoka', 600);
  const fy = 1060;
  flat(ctx, ellipse(1200, fy + 6, 1150, 34), 'rgba(160,110,140,0.18)', 0);
  // muro blu per l'ombra
  ctx.fillStyle = '#2b2a5a'; ctx.fill(rrect(560, 200, 520, 900, 30));
  drawLeo(ctx, 300, fy, 0.95, { t, expr: 'worry', look: [0.3, 0], hands: [[-150, -172], [130, -330]] });
  drawOmbra(ctx, 700, fy, 0.95, { t, hands: [[-150, -172], [130, -330]], turn: 0.2 }, { eyes: 1, smile: 1 });
  drawOmbra(ctx, 960, fy, 0.6, { t, hands: [[-150, -172], [150, -172]] }, { eyes: 1, sad: 1 });
  drawLeo(ctx, 1280, fy, 0.75, { t, back: true });
  drawNonna(ctx, 1650, fy, 0.95, { t, expr: 'happy', look: [-0.2, 0], hands: [[-150, -180], [170, -300]], extra: (c) => lantern(c, 170, -300, 0.7, 0, t) });
  drawCat(ctx, 2000, fy, 1.0, { t, look: [-0.5, 0] });
  drawCat(ctx, 2250, fy, 0.8, { t, hiss: 1 });
  drawCat(ctx, 2150, 1330, 0.6, { t, run: t * 2 });
  lantern(ctx, 1900, 300, 0.8, 1, t);
  label(ctx, 'LEO', 300, 1120, 52, '#e08a00', 'Luckiest', 400); label(ctx, '10 anni · curioso, coraggioso', 300, 1160, 26, '#6a4a5a', 'Fredoka', 600);
  label(ctx, "L'OMBRA", 820, 1120, 52, '#1d1530', 'Luckiest', 400); label(ctx, 'sorride · triste', 820, 1160, 26, '#6a4a5a', 'Fredoka', 600);
  label(ctx, 'di spalle', 1280, 1120, 34, '#6a4a5a', 'Fredoka', 700);
  label(ctx, 'NONNA ADA', 1650, 1120, 52, '#6c3fa8', 'Luckiest', 400); label(ctx, 'scialle viola · lanterna di ottone', 1650, 1160, 26, '#6a4a5a', 'Fredoka', 600);
  label(ctx, 'BRICIOLA', 2120, 1120, 52, '#767c90', 'Luckiest', 400); label(ctx, 'gatta grigia · vede l\'ombra per prima', 2120, 1160, 26, '#6a4a5a', 'Fredoka', 600);
  // espressioni Leo
  [['seria', { expr: 'neutral' }], ['spaventato', { expr: 'shock', mouth: 0.8 }], ['occhi lucidi', { expr: 'worry', tears: 1 }], ['deciso', { expr: 'determined' }], ['felice', { expr: 'happy', mouth: 0.6 }]].forEach(([n, e], i) => {
    const cx = 120 + i * 200, cy = 1270; ctx.save(); const cp = circle(cx, cy - 10, 80); ctx.fillStyle = '#ffe9a8'; ctx.fill(cp); ctx.clip(cp);
    drawLeo(ctx, cx, cy + 190, 0.33, { t, ...e }); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(circle(cx, cy - 10, 80)); label(ctx, n, cx, cy + 100, 26, '#6a4a5a');
  });
}
