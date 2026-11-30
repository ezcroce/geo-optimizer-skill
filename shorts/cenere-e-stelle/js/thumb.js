// COPERTINA 1920x1080 — "CENERE E STELLE": i protagonisti e la corona grigia, il titolo sopra tutti.
import { TAU, clamp, lerp, line, flat, ellipse, circle, rrect, blob, sparkle, glow, wash, speedlines } from './draw.js';
import { drawRen, drawKaira, drawBrokk, drawVexar, drawPip } from './characters.js';
import { sparkFlame, shockRing } from './props.js';
import { sky, mountains, cloudSea, islands, stars } from './backgrounds.js';

export const W = 1920, H = 1080, DUR = 0.001;
export const meta = { DUR, FPS: 24 };

export function draw(ctx, t = 3.7) {
  // cielo notturno stellato
  sky(ctx, '#141034', '#3a2a5e', '#8a5a7e');
  stars(ctx, t, 61, 120, H * 0.72, '#f0eeff');
  islands(ctx, t, H * 0.34, 9, 0.6, { far: true });
  mountains(ctx, H * 0.66, '#2c2352', '#1c1640', 27, 260);
  cloudSea(ctx, H * 0.70, t, '#6a5a9e', '#3a2a5e', 0.9);

  // esplosione corona grigia dietro i protagonisti
  const cx = W / 2, cy = H * 0.56;
  glow(ctx, cx, cy, 520, 'rgba(201,203,212,0.9)', 0.9);
  glow(ctx, cx, cy, 280, 'rgba(180,140,255,0.8)', 0.8);
  shockRing(ctx, cx, cy, 320, 0.9);
  speedlines(ctx, cx, cy, 360, 1000, 46, t, 'rgba(230,232,244,0.65)', 0.85, 8);

  // personaggi
  drawRen(ctx, W / 2, 1060, 1.08, {
    t, expr: 'determined', blink: 0, look: [0, 0.05], turn: 0, headTilt: 0.02,
    hands: [[-160, -430], [170, -420]], scarfWind: 2.2,
  });
  drawKaira(ctx, W * 0.27, 1060, 0.92, { t: t + 1, expr: 'smirk', blink: 0, look: [0.4, 0], turn: 0.35, headTilt: -0.06, hands: [[-90, -320], [160, -280]], daggers: true, capeWind: 2 });
  drawBrokk(ctx, W * 0.73, 1070, 0.8, { t, expr: 'happy', blink: 0, mouth: 0.4, turn: -0.3, hands: [[-160, -520], [120, -480]] });
  drawPip(ctx, W / 2 + 235, 660, 0.7, { t, expr: 'happy', blink: 0 }, { cenere: 0.8 });
  // Vexar in alto a destra, controluce dorato
  ctx.save(); ctx.globalAlpha = 0.95;
  drawVexar(ctx, W * 0.885, 500, 0.5, { t: t + 0.5, expr: 'smirk', blink: 0, look: [-0.5, 0.2], turn: -0.4, hands: [[-80, -380], [100, -320]] }, { capeWind: 1.6 });
  ctx.restore();
  glow(ctx, W * 0.885, 260, 190, 'rgba(255,216,110,0.85)', 0.85);
  // Scintilla grigia accanto a Ren
  sparkFlame(ctx, W / 2 - 235, 520, 1.1, '#c9cbd4', '#9aa0b4', t, { glowCol: 'rgba(180,140,255,0.7)', glowK: 1.4 });

  // titoli (sopra tutto)
  ctx.save();
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.font = '400 150px Bangers';
  const title = 'CENERE E STELLE';
  ctx.lineWidth = 24; ctx.strokeStyle = '#170c2a';
  ctx.strokeText(title, W / 2 + 7, 152 + 9);
  const g = ctx.createLinearGradient(0, 40, 0, 180);
  g.addColorStop(0, '#f5f6fa'); g.addColorStop(0.55, '#c9cbd4'); g.addColorStop(1, '#8a8ca0');
  ctx.fillStyle = g; ctx.fillText(title, W / 2, 152);
  ctx.font = '400 56px Bangers';
  ctx.lineWidth = 12;
  ctx.strokeText('EP. 1 · LA SCINTILLA GRIGIA', W / 2 + 4, 224 + 6);
  ctx.fillStyle = '#ffd84d'; ctx.fillText('EP. 1 · LA SCINTILLA GRIGIA', W / 2, 224);
  ctx.restore();

  // tagline in basso su cartellino
  ctx.save();
  ctx.font = '700 34px Fredoka'; ctx.textAlign = 'center';
  const tw = ctx.measureText('Una Scintilla grigia. Un destino dimenticato.').width + 60;
  flat(ctx, rrect(W / 2 - tw / 2, 962, tw, 66, 33), 'rgba(23,12,42,0.82)', 5, 'rgba(255,255,255,0.3)');
  ctx.lineWidth = 8; ctx.strokeStyle = '#170c2a'; ctx.fillStyle = '#f3e6cf';
  ctx.fillText('Una Scintilla grigia. Un destino dimenticato.', W / 2, 1006);
  ctx.restore();

  void lerp; void circle; void blob; void TAU; void clamp;
}
