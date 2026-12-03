// Copertine delle Parti 2 di Sigilli di Tempesta: un fotogramma del video (scelto senza sottotitoli né flash) + etichetta della parte + badge "A O B?".
import { flat, rrect, glow } from './draw.js';
/** mod: modulo del video · t: secondo del fotogramma · o: { part ('A'|'B'), caption, badge: [x, y], vertical } */
export function makeThumb(mod, t, o) {
  const init = async (ctx) => { await mod.init(ctx); };
  const draw = (ctx) => {
    mod.draw(ctx, t);
    const W = mod.W, H = mod.H, V = !!o.vertical;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const tag = (s, x, y, size, fill) => { ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = '#140a24'; ctx.strokeText(s, x, y); ctx.fillStyle = fill; ctx.fillText(s, x, y); };
    // etichetta "PARTE 2 · A/B"
    const [lx, ly] = V ? [W / 2, 1560] : [W - 330, 150];
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(V ? -0.03 : 0.04);
    flat(ctx, rrect(-280, -62, 560, 112, 56), o.part === 'A' ? '#5a1a9a' : '#b07a00', 8, '#ffffff');
    tag(`PARTE 2 · ${o.part}`, 0, 22, 72, '#ffffff'); ctx.restore();
    // badge A O B?
    const [bx, by] = o.badge || (V ? [W / 2, 1720] : [330, 920]);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.05);
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 0, 340, 'rgba(255,210,90,0.5)', 0.8); ctx.globalCompositeOperation = 'source-over';
    flat(ctx, rrect(-260, -74, 520, 148, 74), '#140a24', 9, '#ffe23d');
    ctx.font = '104px Luckiest'; ctx.textAlign = 'left';
    const parts = [['A', '#d6a8ff'], [' O ', '#ffffff'], ['B', '#ffe23d'], ['?', '#ffffff']];
    const w = parts.reduce((a, [s]) => a + ctx.measureText(s).width, 0); let x = -w / 2;
    for (const [s, c] of parts) { ctx.fillStyle = c; ctx.fillText(s, x, 38); x += ctx.measureText(s).width; }
    ctx.restore();
    if (o.caption) { ctx.font = '700 46px Fredoka'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#1a0a1e'; const cy = V ? 1860 : 1040; ctx.strokeText(o.caption, W / 2, cy); ctx.fillStyle = '#ffe9b0'; ctx.fillText(o.caption, W / 2, cy); }
    ctx.restore();
  };
  return { W: mod.W, H: mod.H, init, draw };
}
