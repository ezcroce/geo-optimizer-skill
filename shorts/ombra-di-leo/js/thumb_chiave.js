// Copertina 1080x1920 · LA CHIAVE SENZA LUCE: Leo con la sua chiave spenta davanti alla porta magica che si apre, orologio 06:59.
import { TAU, flat, rrect, circle, glow, line, sparkle } from './draw.js';
import { drawLeo, drawCat, FUFFI } from './characters.js';
import { magicKey, magicDoor, houseWall } from './chiave_bg.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function draw(ctx) {
  const t = 47.0;
  ctx.save(); ctx.translate(540, 960); ctx.scale(1.12, 1.12); ctx.translate(-540, -1060);
  houseWall(ctx, t, { n: 0.65, winX: 1500 });
  magicDoor(ctx, 540, 1600, 1.25, t, { open: 0.85, light: 1 });
  glow(ctx, 540, 1250, 760, 'rgba(255,250,225,0.9)', 0.55);
  ctx.restore();
  // luce calda dalla porta + polvere d'oro
  ctx.fillStyle = 'rgba(255,140,170,0.08)'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 160 + (i * 53) % 420; sparkle(ctx, 540 + Math.cos(a) * r, 1150 + Math.sin(a) * r * 0.8, 12 + (i % 4) * 5, i % 3 ? '#ffe27a' : '#ffffff', 0.9); }
  // Leo guarda la sua chiave che si scalda
  const lx = 520, ly = 1830, s = 0.95;
  drawLeo(ctx, lx, ly, s, { t, expr: 'shock', mouth: 0.45, blink: 0, look: [0.55, -0.35], turn: 0.15, hands: [[-150, -172], [190, -420]],
    extra: (c) => { glow(c, 260, -500, 170, 'rgba(255,190,110,0.95)', 0.9); magicKey(c, 260 - 95 * 0.8 * Math.cos(-0.5), -500 - 95 * 0.8 * Math.sin(-0.5), 0.8, -0.5, t, 'leo', 0, { heat: 1 }); } });
  drawCat(ctx, 215, 1760, 0.6, { ...FUFFI, t, look: [0.9, -0.6], blink: 0, mouth: 0.3, wag: 1 });
  // titolo
  txt(ctx, 'LA MIA CHIAVE', 540, 290, 108);
  txt(ctx, 'NON BRILLA...', 540, 410, 108);
  txt(ctx, 'MA APRE PORTE!', 540, 550, 120, '#ffd84a', 20, -0.03);
  // orologio rosso 06:59
  ctx.save(); ctx.translate(800, 690); ctx.rotate(0.06);
  glow(ctx, 0, 0, 240, 'rgba(255,60,80,0.9)', 0.7);
  flat(ctx, rrect(-170, -70, 340, 140, 36), '#c8203a', 7, '#ffd0d6');
  flat(ctx, circle(-105, 0, 36), '#fff', 5); line(ctx, [[-105, 0], [-105, -22]], 6); line(ctx, [[-105, 0], [-89, 8]], 6);
  ctx.font = '800 80px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('06:59', 40, 28);
  ctx.restore();
  // A o B?
  ctx.save(); ctx.translate(540, 1790);
  flat(ctx, rrect(-250, -90, 500, 180, 90), 'rgba(25,12,50,0.92)', 9, '#fff');
  ctx.font = '130px Luckiest'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const [s2, x, c] of [['A', -125, '#ffd34d'], ['o', 0, '#fff'], ['B?', 120, '#9fd2ff']]) { ctx.lineWidth = 12; ctx.strokeStyle = '#150a28'; ctx.strokeText(s2, x, 46); ctx.fillStyle = c; ctx.fillText(s2, x, 46); }
  ctx.restore();
}
