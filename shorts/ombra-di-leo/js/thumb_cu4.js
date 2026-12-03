// Copertina episodio 4/5 di CHI È DAVVERO IL CUSTODE?
import { drawCat } from './characters.js';
import { snowNight, sepia, ettore, mimiG } from './cu_bg.js';
import { goldLantern } from './gd_bg2.js';
import { custodeL } from './gd_bg.js';
import { glow } from './draw.js';
import { frame } from './cu_thumb_kit.js';
export const W = 1080, H = 1920;
export function draw(ctx) {
  const t = 1.0;
  snowNight(ctx, t);
  ettore(ctx, 360, 1850, 1.05, { t, expr: 'worry', look: [0.8, -0.3], turn: 0.25, blink: 0, mouth: 0.3, hands: [[-150, -172], [190, -330]] });
  goldLantern(ctx, 360 + 200, 1850 - 370, 0.58, t, { k: 0.9 });
  drawCat(ctx, 800, 1640, 0.8, mimiG(t, { look: [-1, -0.2] }));
  sepia(ctx, 0.8);
  ctx.save(); ctx.globalAlpha = 0.35; custodeL(ctx, 800, 1500, 0.75, t, { lantern: [150, -540], lk: 0.5 }); ctx.restore();
  glow(ctx, 800 + 110, 1500 - 400, 160, 'rgba(130,220,255,0.8)', 0.7);
  frame(ctx, 'LA NOTTE', 'DELLA NEVE', 'ERA UN BAMBINO...', 'EPISODIO 4/5');
}
