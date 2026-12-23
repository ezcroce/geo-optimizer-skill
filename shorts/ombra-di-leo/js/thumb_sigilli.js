// Copertina 1920x1080 · SIGILLI DI TEMPESTA: Leo (occhi bianchi) traccia il Sigillo Vuoto e ne esce la scarica gialla;
// Selene carica i fulmini, Dorian dietro con la sciarpa al vento, la Regina Malvia nel cielo viola con il Sigillo nero. Nib in volo.
import { TAU, clamp, rng, glow, sparkle } from './draw.js';
import { W, H, init as initEp, leo, selene, dorian, blackSigil, glowA, speed, add } from './sigilli.js';
import { sky, farFlash, cloudSea, towerCity, sigil, inkMotes, zap, nib, malvia } from './sigilli_bg.js';
export { W, H };
export async function init(ctx) { await initEp(ctx); }
function title(ctx, s, x, y, size, fill, rot = 0, lw = 18) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 8; ctx.strokeStyle = 'rgba(10,4,25,0.55)'; ctx.strokeText(s, 6, 10);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0);
  ctx.lineWidth = 3; ctx.strokeStyle = '#5ad2ff'; ctx.globalAlpha = 0.7; ctx.strokeText(s, 0, 0); ctx.restore();
}
export function draw(ctx) {
  const t = 99.1;
  // cielo: tempesta a sinistra, viola della Regina a destra
  sky(ctx, t, 'storm', { seed: 3 });
  ctx.save(); const g = ctx.createLinearGradient(900, 0, 1700, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.85; const gv = ctx.createLinearGradient(1000, 0, 1920, 0); gv.addColorStop(0, 'rgba(52,16,90,0)'); gv.addColorStop(0.45, 'rgba(52,16,90,0.75)'); gv.addColorStop(1, 'rgba(20,4,30,0.95)'); ctx.fillStyle = gv; ctx.fillRect(0, 0, W, H); ctx.restore();
  farFlash(ctx, 0.2, 260, 160, 3.1, 2);
  towerCity(ctx, t, 'storm', { y: 900 });
  cloudSea(ctx, 930, t, 'storm');
  blackSigil(ctx, 1680, 170, 520, 1, t, 1, { tilt: 0.45 });
  malvia(ctx, 1680, 600, 0.42, t, { arm: 1, look: [-0.7, 0.5], smile: 0.5, eyesGlow: 0.9 });
  // la scarica gialla dal cerchio verso la Regina
  const C = [1020, 470];
  // la scarica si schianta su uno scudo viola davanti alla Regina (il viso resta leggibile)
  const S = [1450, 330];
  add(ctx, () => { zap(ctx, C[0], C[1], S[0], S[1], t, 51, 2.4, 1, 'yel'); zap(ctx, C[0], C[1], S[0], S[1] + 10, t, 52, 1.3, 0.8, 'yel'); glow(ctx, S[0], S[1], 260, 'rgba(255,226,61,0.8)', 0.8); glow(ctx, S[0] + 30, S[1], 200, 'rgba(170,90,255,0.8)', 0.7); });
  ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(200,140,255,0.9)'; ctx.beginPath(); ctx.arc(S[0] + 150, S[1] + 20, 170, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  glowA(ctx, C[0], C[1], 640, 'rgba(90,210,255,0.8)', 0.9);
  sigil(ctx, C[0], C[1], 250, 1, 'vuoto', t, { on: 1, lw: 1.7, rot: -0.2 });
  // Dorian dietro, Selene a sinistra
  dorian(ctx, 1360, 1330, 0.7, t, { mouth: 0, blink: 0.55, look: [-0.4, -0.3], turn: -0.3, wind: 1 });
  selene(ctx, 300, 1260, 0.82, t, { mouth: 0.35, blink: 0, expr: 'determined', look: [0.7, -0.3], turn: 0.3, calamo: true, penAng: -1.2, spark: 1, hands: [[-150, -172], [190, -520]] });
  // Leo: occhi bianchi, il dito ancora sul cerchio
  leo(ctx, 690, 1330, 1.12, t, { expr: 'determined', mouth: 0.55, blink: 0, voidEyes: 1, look: [0.8, -0.4], turn: 0.3, calamo: false, hands: [[-150, -172], [300, -620]], tuftKick: 0.15 });
  add(ctx, () => glow(ctx, 690 + 300 * 1.12 + 10, 1330 - 620 * 1.12 - 20, 150, 'rgba(200,240,255,0.9)', 0.8));
  for (let i = 0; i < 22; i++) { const R = rng(i + 90), ph = R(); sparkle(ctx, 690 + (R() - 0.5) * 600, 1100 - ph * 900, 12 + R() * 14, '#e8f8ff', Math.sin(ph * Math.PI)); }
  inkMotes(ctx, C[0], C[1], t, '#dff6ff', 24, 260, 12);
  nib(ctx, 1180, 820, 0.5, t, { flap: 1, look: [-1, -0.4] });
  speed(ctx, t, 0.22, 'rgba(255,240,170,0.7)', C[0], C[1], 70, 520);
  // vignetta + titolo
  ctx.save(); const vg = ctx.createRadialGradient(900, 540, 560, 960, 540, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.restore();
  add(ctx, () => glow(ctx, 330, 170, 520, 'rgba(255,226,61,0.35)', 0.8));
  title(ctx, 'SIGILLI', 60, 190, 190, '#ffffff', -0.04);
  title(ctx, 'DI TEMPESTA', 70, 330, 128, '#ffe23d', -0.04, 16);
  ctx.save(); ctx.translate(80, 400); ctx.rotate(-0.04); ctx.font = '800 44px Baloo'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  ctx.lineWidth = 10; ctx.strokeStyle = '#150a28'; ctx.strokeText('EPISODIO 1 · IL TRATTO VUOTO', 0, 0); ctx.fillStyle = '#bfefff'; ctx.fillText('EPISODIO 1 · IL TRATTO VUOTO', 0, 0); ctx.restore();
}
