// Copertina episodio 5/5 (finale) di CHI È DAVVERO IL CUSTODE?
import { drawNonna, drawCat } from './characters.js';
import { ROSA, custodeL, fuffiG } from './gd_bg.js';
import { piazza } from './giorno_bg.js';
import { goldLantern } from './gd_bg2.js';
import { snow, snowGround } from './cu_bg.js';
import { glow } from './draw.js';
import { frame } from './cu_thumb_kit.js';
export const W = 1080, H = 1920;
export function draw(ctx) {
  const t = 1.0;
  piazza(ctx, t, { n: 0.6 }); snowGround(ctx, 1760, 0.95);
  glow(ctx, 700, 1200, 700, 'rgba(255,214,90,0.4)', 1);
  custodeL(ctx, 720, 1880, 0.95, t, { hatOff: 1, flip: true, lanternOn: false, mouth: 0.3 });
  goldLantern(ctx, 720 - 150 * 0.95, 1880 - 560 * 0.95 - 20, 0.95, t, { k: 1 });
  drawNonna(ctx, 300, 2020, 1.05, { t, pal: ROSA, expr: 'happy', look: [0.8, -0.4], turn: 0.2, blink: 0, mouth: 0.4 });
  drawCat(ctx, 930, 1880, 0.55, fuffiG(t, 0, { look: [0.6, -0.4] }));
  snow(ctx, t, 1, 6, 70);
  frame(ctx, "L'ULTIMO", 'RICORDO', 'IL GRANDE FINALE', 'EPISODIO 5/5', 120);
}
