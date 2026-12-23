// Copertina episodio 2/5 di CHI È DAVVERO IL CUSTODE?
import { drawLeo } from './characters.js';
import { archive, bwPhoto } from './cu_bg.js';
import { frame } from './cu_thumb_kit.js';
export const W = 1080, H = 1920;
export function draw(ctx) {
  const t = 1.0;
  archive(ctx, t, {});
  bwPhoto(ctx, 560, 1130, 1.05, 0.05, t, { rosa: true, name: 0.7, glow: 0.6 });
  drawLeo(ctx, 150, 2080, 0.9, { t, kid: 'mia', expr: 'shock', look: [1, -0.4], turn: 0.3, blink: 0, mouth: 0.4 });
  drawLeo(ctx, 930, 2080, 0.9, { t, kid: 'tom', expr: 'shock', look: [-1, -0.4], turn: -0.3, blink: 0, mouth: 0.5 });
  frame(ctx, 'LA FOTO', 'SBIADITA', 'CHI È QUEL BAMBINO?', 'EPISODIO 2/5');
}
