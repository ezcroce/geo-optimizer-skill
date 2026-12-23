// Copertina episodio 3/5 di CHI È DAVVERO IL CUSTODE?
import { drawNonna } from './characters.js';
import { ROSA } from './gd_bg.js';
import { attic, tinBox, crayonDrawing } from './cu_bg.js';
import { frame } from './cu_thumb_kit.js';
export const W = 1080, H = 1920;
export function draw(ctx) {
  const t = 1.0;
  attic(ctx, t, { blue: 0.7 });
  crayonDrawing(ctx, 740, 930, 0.72, 0.06, t);
  tinBox(ctx, 680, 1700, 1.15, t, { open: 1, button: true });
  drawNonna(ctx, 260, 2080, 1.05, { t, pal: ROSA, expr: 'shock', look: [0.8, -0.3], turn: 0.2, blink: 0, mouth: 0.4 });
  frame(ctx, 'LA SCATOLA', 'DI ROSA', 'CHI È QUEL BAMBINO?', 'EPISODIO 3/5', 120);
}
