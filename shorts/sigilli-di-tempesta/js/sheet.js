// TAVOLA PERSONAGGI 1920x1080 — griglia 2×4: Nimbo, Fulvia, Cirro, Vortice / Ugo, Bambino, Bufera, i Tratti.
import { flat, rrect, blob, sparkle, glow, wash, blotches } from './draw.js';
import { drawNimbo, drawFulvia, drawCirro, drawVortice, drawUgo, drawBufera, drawBambino } from './characters.js';
import { sparkFlame } from './props.js';

export const W = 1920, H = 1080, DUR = 0.001;
export const meta = { DUR, FPS: 24 };

const TRATTI = [['#ffd84d', '#d8a828', 'FULMINE'], ['#6fd8ff', '#3a9ec8', 'PIOGGIA'], ['#b8f0d8', '#5ab89a', 'VENTO'], ['#c2ecff', '#7cc2e8', 'GELO'], ['#c9b8e8', '#8a76b8', 'NEBBIA']];

function panel(ctx, x, y, w, h) { flat(ctx, rrect(x, y, w, h, 20), 'rgba(240,246,255,0.6)', 6, 'rgba(60,70,110,0.5)'); }
function label(ctx, s, x, y, size, col = '#2a3050', font = '800 30px Baloo') {
  ctx.save();
  ctx.font = font.replace('30px', size + 'px'); ctx.textAlign = 'center';
  ctx.lineWidth = Math.max(5, size * 0.3); ctx.lineJoin = 'round'; ctx.strokeStyle = '#171d33';
  ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y);
  ctx.restore();
}
export function draw(ctx, t = 4.2) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#e8ecf8'); g.addColorStop(1, '#c9d2e8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  blotches(ctx, 0, 0, W, H, 3, '#ffffff', 0.25, 14, 100, 260);
  blotches(ctx, 0, 0, W, H, 5, '#a8b4d0', 0.10, 10, 120, 300);

  ctx.save();
  ctx.font = '400 62px Bangers'; ctx.textAlign = 'center';
  ctx.lineWidth = 10; ctx.strokeStyle = '#171d33'; ctx.fillStyle = '#ffd84d';
  ctx.strokeText('SIGILLI DI TEMPESTA', W / 2, 66); ctx.fillText('SIGILLI DI TEMPESTA', W / 2, 66);
  ctx.font = '700 21px Fredoka'; ctx.lineWidth = 5; ctx.fillStyle = '#3a4468';
  ctx.strokeText('TAVOLA PERSONAGGI · EP.1 "IL TRATTO VUOTO"', W / 2, 92); ctx.fillText('TAVOLA PERSONAGGI · EP.1 "IL TRATTO VUOTO"', W / 2, 92);
  ctx.restore();

  // riga 1: protagonisti + antagonista
  const r1 = 520, cx1 = [250, 730, 1210, 1690];
  for (const x of cx1) panel(ctx, x - 228, 100, 456, 484);
  drawNimbo(ctx, cx1[0], r1, 0.52, { t, expr: 'determined', blink: 0, look: [0.1, 0], turn: -0.1, headTilt: 0.03, hands: [[-140, -430], [170, -420]] });
  label(ctx, 'NIMBO', cx1[0], 548, 28, '#d8a828');
  label(ctx, '15 anni · il Tratto Vuoto', cx1[0], 572, 15, '#3a4468', '700 15px Fredoka');
  drawFulvia(ctx, cx1[1], r1, 0.52, { t, expr: 'smirk', blink: 0, look: [0.2, 0], turn: 0.12, headTilt: -0.05, hands: [[-120, -330], [190, -310]] });
  label(ctx, 'FULVIA', cx1[1], 548, 28, '#b53126');
  label(ctx, '15 · Tratto Fulmine · Compagnia del Fulmine', cx1[1], 572, 15, '#3a4468', '700 15px Fredoka');
  drawCirro(ctx, cx1[2], r1, 0.5, { t, expr: 'neutral', blink: 0.15, look: [0.15, 0], turn: -0.08, hands: [[-90, -360], [110, -330]] });
  label(ctx, 'CIRRO', cx1[2], 548, 28, '#38505c');
  label(ctx, '16 · Tratto Nebbia · Compagnia del Fulmine', cx1[2], 572, 15, '#3a4468', '700 15px Fredoka');
  drawVortice(ctx, cx1[3], r1, 0.44, { t, expr: 'smirk', blink: 0, look: [0.15, 0.05], turn: -0.18, headTilt: 0.06, hands: [[-90, -400], [120, -350]], raise: false });
  label(ctx, 'REGINA VORTICE', cx1[3], 548, 28, '#6a3aa0');
  label(ctx, 'il Tratto della Tempesta · il nemico', cx1[3], 572, 15, '#3a4468', '700 15px Fredoka');

  // riga 2
  const r2 = 950, cx2 = [250, 730, 1210, 1690];
  for (const x of cx2) panel(ctx, x - 228, 592, 456, 438);
  drawUgo(ctx, cx2[0] - 115, r2, 1.35, { t, blink: 0 });
  drawUgo(ctx, cx2[0] + 115, r2, 1.35, { t: t + 1.3, blink: 0.85, flip: true }, { flapSpeed: 12 });
  label(ctx, 'UGO', cx2[0], 982, 24, '#6a4e34');
  label(ctx, 'gufo famiglio · sente le tempeste', cx2[0], 1006, 15, '#3a4468', '700 15px Fredoka');
  drawBambino(ctx, cx2[1], r2, 0.62, { t, expr: 'happy', blink: 0, mouth: 0.5, hands: [[-90, -260], [100, -240]] });
  label(ctx, 'IL BAMBINO', cx2[1], 982, 24, '#a86e2e');
  label(ctx, 'salvato dal Tratto di Nimbo', cx2[1], 1006, 15, '#3a4468', '700 15px Fredoka');
  ctx.save();
  ctx.beginPath(); ctx.rect(cx2[2] - 222, 598, 444, 350); ctx.clip();
  drawBufera(ctx, cx2[2], 1150, 0.33, { t, blink: 0 });
  ctx.restore();
  label(ctx, 'BUFERA', cx2[2], 982, 22, '#3a2450');
  label(ctx, 'le bestie di nuvola della Regina', cx2[2], 1006, 15, '#3a4468', '700 15px Fredoka');
  // i Tratti
  label(ctx, 'I TRATTI DEI SIGILLI', cx2[3], 636, 22, '#3a4468');
  TRATTI.forEach(([c, cs, name], i) => {
    const x = cx2[3] - 170 + i * 85, y = 716;
    sparkFlame(ctx, x, y, 0.55, c, cs, t + i, { glowCol: c.replace(')', ',0.5)').replace('#', 'rgba(') === c ? undefined : undefined });
    label(ctx, name, x, y + 62, 14, '#3a4468', '700 14px Fredoka');
  });
  // il Tratto Vuoto: contorno tratteggiato vuoto
  ctx.save(); ctx.translate(cx2[3], 878);
  glow(ctx, 0, 0, 90, 'rgba(200,230,255,0.5)', 0.9);
  ctx.setLineDash([14, 12]); ctx.lineWidth = 8; ctx.strokeStyle = '#e8f2ff';
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]); ctx.lineWidth = 4; ctx.strokeStyle = '#9fb8e8';
  ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  label(ctx, 'IL TRATTO VUOTO', cx2[3], 972, 22, '#4a6090');
  label(ctx, 'il sigillo che disegna tutti i sigilli', cx2[3], 996, 14, '#3a4468', '700 14px Fredoka');

  ctx.lineWidth = 10; ctx.strokeStyle = '#171d33'; ctx.strokeRect(24, 20, W - 48, H - 40);
  void wash; void glow; void sparkle; void blob;
}
