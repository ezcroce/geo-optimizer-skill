// Copertina 1080x1920 · VERSIONE ANIME: Leo carica la palla di fuoco (illustrazione k16), contatore 1.000? e LIVELLO NEMICO 999.
import { flat, rrect, glow } from './draw.js';
import { heart, RED } from './like_bg.js';
export const W = 1080, H = 1920;
let IM = null;
export async function init() { await new Promise((r) => { const im = new Image(); im.onload = () => { IM = im; r(); }; im.onerror = r; im.src = 'anime/hd/k16_fire_charge.jpg'; }); }
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.6)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
export function draw(ctx) {
  ctx.fillStyle = '#0c0614'; ctx.fillRect(0, 0, W, H);
  const top = 380;
  if (IM) { const dw = W, dh = IM.height * dw / IM.width; ctx.drawImage(IM, 0, top, dw, dh); }
  // il bordo superiore dell'illustrazione sfuma nel nero del titolo
  const g = ctx.createLinearGradient(0, top - 10, 0, top + 260); g.addColorStop(0, 'rgba(12,6,20,1)'); g.addColorStop(1, 'rgba(12,6,20,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, top + 260); ctx.fillStyle = '#0c0614'; ctx.fillRect(0, 0, W, top - 10);
  glow(ctx, 540, 380, 700, 'rgba(255,120,40,0.6)', 0.35);
  const v = ctx.createRadialGradient(540, 1100, 600, 540, 1000, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.5)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  txt(ctx, 'DIVENTO PIÙ', 540, 250, 110);
  txt(ctx, 'FORTE', 540, 380, 130);
  txt(ctx, 'CON I TUOI LIKE!', 540, 520, 112, '#ffd84a', 20, -0.03);
  ctx.save(); ctx.translate(280, 1640); ctx.rotate(-0.06);
  glow(ctx, 0, 0, 220, 'rgba(255,60,120,0.9)', 0.6);
  flat(ctx, rrect(-200, -72, 400, 144, 72), 'rgba(25,10,45,0.94)', 7, '#ff6b95');
  heart(ctx, -120, 0, 46);
  ctx.font = '800 76px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('1.000?', 50, 28);
  ctx.restore();
  ctx.save(); ctx.translate(800, 1660); ctx.rotate(0.07);
  glow(ctx, 0, 0, 240, 'rgba(255,40,60,0.9)', 0.7);
  flat(ctx, rrect(-190, -95, 380, 190, 30), '#2a0712', 7, RED);
  ctx.font = '800 40px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb3bd'; ctx.fillText('LIVELLO NEMICO', 0, -38);
  ctx.font = '96px Luckiest'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#150a28'; ctx.strokeText('999', 0, 62); ctx.fillStyle = '#ff3d55'; ctx.fillText('999', 0, 62);
  ctx.restore();
}
