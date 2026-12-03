// Copertina 1080x1920 · IL MESSAGGIO DA ME STESSO: Leo nell'ingresso con il tablet acceso ("NON APRIRE"), la porta con lo spioncino illuminato, Fuffi immobile, orologio 21:59.
import { flat, rrect, circle, glow, line, sparkle } from './draw.js';
import { drawLeo, drawCat, FUFFI } from './characters.js';
import { entryHall, tabletFront, chatScreen } from './messaggio_bg.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
const MSG = [{ t: 0, who: 'leo', text: 'Alle 21:40 suonerà il campanello. NON APRIRE.', big: true, red: new Set(['NON', 'APRIRE.']) }];
export function draw(ctx) {
  const t = 66.0;
  ctx.save(); ctx.translate(540, 960); ctx.scale(1.35, 1.35); ctx.translate(-540, -1020);
  entryHall(ctx, t, {});
  ctx.restore();
  glow(ctx, 540, 1050, 520, 'rgba(255,200,90,0.35)');
  // Leo di spalle a tre quarti, tablet in mano che illumina il viso
  drawLeo(ctx, 360, 1900, 1.0, { t, expr: 'shock', mouth: 0.35, blink: 0, look: [0.75, -0.1], turn: 0.25, hands: [[-150, -172], [200, -330]] });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 520, 1250, 380, 'rgba(120,210,255,0.5)'); ctx.restore();
  tabletFront(ctx, 740, 1330, 0.4, 1, (c) => chatScreen(c, 1, { msgs: MSG, headerBlue: false }), { rot: 0.08, glow: 1.2 });
  drawCat(ctx, 900, 1830, 0.55, { ...FUFFI, t: 0, tailT: 0, look: [-0.9, -0.5], blink: 0 });
  // titolo
  txt(ctx, 'MI È ARRIVATO', 540, 290, 100);
  txt(ctx, 'UN MESSAGGIO...', 540, 400, 100);
  txt(ctx, 'DA ME STESSO!', 540, 540, 120, '#ffd84a', 20, -0.03);
  // orologio rosso 21:59
  ctx.save(); ctx.translate(800, 690); ctx.rotate(0.06);
  glow(ctx, 0, 0, 240, 'rgba(255,60,80,0.9)', 0.7);
  flat(ctx, rrect(-170, -70, 340, 140, 36), '#c8203a', 7, '#ffd0d6');
  flat(ctx, circle(-105, 0, 36), '#fff', 5); line(ctx, [[-105, 0], [-105, -22]], 6); line(ctx, [[-105, 0], [-89, 8]], 6);
  ctx.font = '800 80px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('21:59', 40, 28);
  ctx.restore();
  // DIN-DON
  txt(ctx, 'DIN-DON!', 270, 760, 84, '#ffd84a', 14, -0.1);
  // A o B?
  ctx.save(); ctx.translate(540, 1790);
  flat(ctx, rrect(-250, -90, 500, 180, 90), 'rgba(25,12,50,0.92)', 9, '#fff');
  ctx.font = '130px Luckiest'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const [s2, x, c] of [['A', -125, '#ffd34d'], ['o', 0, '#fff'], ['B?', 120, '#9fd2ff']]) { ctx.lineWidth = 12; ctx.strokeStyle = '#150a28'; ctx.strokeText(s2, x, 46); ctx.fillStyle = c; ctx.fillText(s2, x, 46); }
  ctx.restore();
}
