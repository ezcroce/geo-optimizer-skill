// Copertina 1080x1920 · LEO – versione animata con il design della serie: Leo (stesso look di leo-like.mp4) scatena il Fulmine Celeste contro la bestia d'ombra; 500 LIKE, LV 2 e il livello 999 del nemico.
import { flat, rrect, glow, sparkle } from './draw.js';
import { drawLeo } from './characters.js';
import { forest, beast, beastEyes, bolt, aura, speedLines, heart, RED } from './like_bg.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function add(ctx, fn) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); }
export function draw(ctx) {
  const t = 77.6;
  forest(ctx, t, { px: 0.3, flies: false, fog: true });
  const bo = { open: 0.9, claw: 0.6, eyeCol: '#ff3355' };
  beast(ctx, 660, 1560, 1.15, t, bo);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#9aa6e6'; ctx.fillRect(0, 0, W, H); ctx.restore();
  beastEyes(ctx, 660, 1560, 1.15, t, bo);
  ctx.save(); ctx.globalAlpha = 0.45; speedLines(ctx, 330, 1500, t, 0.6, 'rgba(190,230,255,0.8)', 60, 480); ctx.restore();
  // il fulmine celeste parte dalla mano di Leo verso la bestia
  glow(ctx, 560, 1100, 300, 'rgba(120,200,255,0.9)', 0.35);
  add(ctx, () => { bolt(ctx, 420, 1250, 700, 900, t, 11, 0.9, 0.85); bolt(ctx, 980, 430, 820, 1000, t, 5, 0.7, 0.6); });
  aura(ctx, 330, 1960, 0.95, t, 1, 'rgba(120,200,255,0.9)', '#bfe8ff');
  drawLeo(ctx, 330, 1960, 0.95, { t, expr: 'determined', mouth: 0.3, blink: 0, look: [0.6, -0.5], turn: 0.15, hands: [[-170, -190], [150, -560]] });
  glow(ctx, 420, 1250, 110, 'rgba(200,240,255,1)', 0.7);
  for (let i = 0; i < 14; i++) { const a = i * 2.39, r = 120 + (i * 53) % 460; sparkle(ctx, 540 + Math.cos(a) * r, 1150 + Math.sin(a) * r * 0.8, 9 + (i % 4) * 5, i % 3 ? '#bfe8ff' : '#ffffff', 0.85); }
  // titolo
  txt(ctx, 'PIÙ LIKE', 540, 250, 130);
  txt(ctx, '= PIÙ POTERE!', 540, 390, 118, '#ffd84a', 20, -0.03);
  // contatore like + livello di Leo
  ctx.save(); ctx.translate(290, 600); ctx.rotate(-0.06);
  glow(ctx, 0, 0, 220, 'rgba(255,60,120,0.9)', 0.6);
  flat(ctx, rrect(-200, -72, 400, 144, 72), 'rgba(25,10,45,0.94)', 7, '#ff6b95');
  heart(ctx, -120, 0, 46);
  ctx.font = '800 80px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('500', 40, 28);
  ctx.restore();
  ctx.save(); ctx.translate(250, 730); ctx.rotate(-0.06);
  flat(ctx, rrect(-95, -42, 190, 84, 42), '#ffd84a', 6, '#ffffff');
  ctx.font = '800 50px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#3a2a00'; ctx.fillText('LV 2', 0, 17);
  ctx.restore();
  // livello del nemico 999
  ctx.save(); ctx.translate(800, 640); ctx.rotate(0.07);
  glow(ctx, 0, 0, 240, 'rgba(255,40,60,0.9)', 0.7);
  flat(ctx, rrect(-190, -95, 380, 190, 30), '#2a0712', 7, RED);
  ctx.font = '800 40px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb3bd'; ctx.fillText('LIVELLO NEMICO', 0, -38);
  ctx.font = '96px Luckiest'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#150a28'; ctx.strokeText('999', 0, 62); ctx.fillStyle = '#ff3d55'; ctx.fillText('999', 0, 62);
  ctx.restore();
}
