// Copertina episodio 1/5 di CHI È DAVVERO IL CUSTODE?
import { piazza } from './giorno_bg.js';
import { custodeL, fuffiG } from './gd_bg.js';
import { drawLeo, drawCat } from './characters.js';
import { goldLantern } from './gd_bg2.js';
import { oldLamp } from './cu_bg.js';
import { frame } from './cu_thumb_kit.js';
export const W = 1080, H = 1920;
export function draw(ctx) {
  const t = 1.0;
  piazza(ctx, t, { n: 0.7, lamps: false });
  oldLamp(ctx, 880, 1700, 1.0, t, { e: 1 });
  ctx.save(); ctx.globalAlpha = 0.55; custodeL(ctx, 560, 1820, 1.0, t, { lantern: [150, -560], lk: 0.35 }); ctx.restore();
  drawLeo(ctx, 230, 2020, 1.0, { t, expr: 'shock', look: [0.8, -0.5], turn: 0.3, blink: 0, mouth: 0.3, hands: [[-150, -172], [230, -520]] });
  goldLantern(ctx, 230 + 230, 2020 - 520 - 40, 0.8, t, { k: 0.9 });
  drawCat(ctx, 230 + 150, 2020 - 470 + 40, 0.42, fuffiG(t, 0, { look: [0.8, -0.3] }));
  frame(ctx, "L'UOMO", 'SENZA NOME', 'STA SPARENDO!', 'EPISODIO 1/5');
}
