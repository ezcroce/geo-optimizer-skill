// Helper per la copertina: torre-castello con tetto cono colorato e bandiera.
import { blob, rrect, tone, flat, line } from './draw.js';
import { noise1 } from './draw.js';
export function castleTowerFallback(ctx, x, baseY, s, roof, roofS, flag) {
  ctx.save(); ctx.translate(x, baseY); ctx.scale(s, s);
  const rock = blob([[-80, 0], [-100, 110], [-40, 260 + noise1(x) * 50], [40, 220], [95, 70], [70, 0]], 0.4);
  tone(ctx, rock, '#6a6478', '#4a4556', 0, 10, 7);
  flat(ctx, blob([[-76, 140], [10, 190], [70, 90]], 0.4), '#524c62', 0);
  tone(ctx, rrect(-58, -300, 116, 300, 10), '#9a94b0', '#7a7490', -6, 9, 7);
  for (const [wx, wy] of [[-28, -240], [16, -180], [-22, -120], [18, -60]]) flat(ctx, rrect(wx, wy, 24, 34, 7), '#3a3550', 4);
  tone(ctx, rrect(-72, -344, 144, 50, 12), '#b0aac2', '#8a84a0', 0, 8, 7);
  tone(ctx, blob([[-80, -338], [0, -500], [80, -338]], 0.4), roof, roofS, 0, 8, 7);
  if (flag) { line(ctx, [[0, -500], [0, -545]], 5, '#4a4058'); flat(ctx, blob([[0, -545], [40 + noise1(x * 2) * 7, -535], [0, -518]], 0.4), flag, 4); }
  ctx.restore();
}
