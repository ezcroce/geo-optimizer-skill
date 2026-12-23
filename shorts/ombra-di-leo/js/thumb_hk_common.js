// Copertine di «IL PAESE HACKERATO»: un fotogramma dell'episodio senza sottotitoli/chat + titolo grande e gancio
import * as K from './hk_core.js';
const { outlined, rr, W, H } = K;
export function makeThumb(mod, o) {
  return {
    async init() { await mod.init(); K.EP.skipSub = () => true; K.EP.overlays = () => {}; K.EP.end = () => {}; },
    draw(ctx) {
      const keep = K.EP.post; K.EP.post = (t) => Object.assign({}, keep ? keep(t) : {}, { glitch: 0, black: 0, flash: 0 });
      mod.draw(ctx, o.t);
      const g = ctx.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, 'rgba(0,0,0,0.78)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 820);
      const g2 = ctx.createLinearGradient(0, H - 620, 0, H); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,0.75)'); ctx.fillStyle = g2; ctx.fillRect(0, H - 620, W, 620);
      // etichetta episodio
      ctx.save(); ctx.font = '900 46px Mont'; const s = o.ep === 5 ? 'EPISODIO 5 · FINALE' : `EPISODIO ${o.ep}`; const w = ctx.measureText(s).width + 70;
      ctx.fillStyle = '#ff3aa8'; rr(ctx, W / 2 - w / 2, 70, w, 76, 38); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s, W / 2, 125); ctx.restore();
      ctx.save(); ctx.translate(W / 2, 330); ctx.rotate(-0.035);
      outlined(ctx, 'IL PAESE', 0, -60, '120px Luckiest', '#ffffff', 24);
      outlined(ctx, 'HACKERATO', 0, 85, '168px Luckiest', '#3af0ff', 30);
      ctx.restore();
      // comando in stile chat
      if (o.cmd) { ctx.save(); ctx.font = '800 64px Mont'; const tw = ctx.measureText(o.cmd).width + 80; ctx.translate(W / 2, 560); ctx.rotate(0.02); ctx.fillStyle = 'rgba(6,8,16,0.86)'; rr(ctx, -tw / 2, -58, tw, 100, 26); ctx.fill(); ctx.strokeStyle = o.cmdCol || '#3af0ff'; ctx.lineWidth = 7; rr(ctx, -tw / 2, -58, tw, 100, 26); ctx.stroke(); ctx.fillStyle = '#ffe46a'; ctx.textAlign = 'center'; ctx.fillText(o.cmd, 0, 14); ctx.restore(); }
      ctx.save(); ctx.translate(W / 2, 1720); ctx.rotate(0.03); o.hook.forEach((ln, i) => outlined(ctx, ln, 0, (i - (o.hook.length - 1)) * 110, (i === o.hook.length - 1 ? 104 : 84) + 'px Luckiest', i === o.hook.length - 1 ? '#ffd60a' : '#ffffff', 22)); ctx.restore();
    },
  };
}
