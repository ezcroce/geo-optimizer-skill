// Copertine di «IL PLAYER SBAGLIATO»: fotogramma dell'episodio (senza sottotitoli) + titolo e gancio grandi
import * as K from './ps_core.js';
const { outlined, rr, W, H } = K;
export function makeThumb(mod, o) {
  return {
    async init() { await mod.init(); K.EP.skipSub = () => true; K.EP.overlays = () => {}; K.EP.end = () => {}; },
    draw(ctx) {
      const keep = K.EP.post; K.EP.post = (t) => Object.assign({}, keep ? keep(t) : {}, { glitch: 0, black: 0, flash: 0 });
      mod.draw(ctx, o.t);
      const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,0.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
      const g2 = ctx.createLinearGradient(0, H - 640, 0, H); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,0.8)'); ctx.fillStyle = g2; ctx.fillRect(0, H - 640, W, 640);
      // etichetta episodio
      ctx.save(); ctx.font = '900 46px Mont'; const s = `EPISODIO ${o.ep}`; const w = ctx.measureText(s).width + 70;
      ctx.fillStyle = '#ff7a1a'; rr(ctx, W / 2 - w / 2, 70, w, 76, 38); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s, W / 2, 125); ctx.restore();
      // titolo
      ctx.save(); ctx.translate(W / 2, 320); ctx.rotate(-0.035);
      outlined(ctx, 'IL PLAYER', 0, -60, '124px Luckiest', '#ffffff', 24);
      outlined(ctx, 'SBAGLIATO', 0, 88, '172px Luckiest', '#ff7a1a', 30);
      ctx.restore();
      // messaggio di sistema in stile errore
      if (o.err) {
        ctx.save(); ctx.font = '800 54px Mont'; const tw = ctx.measureText(o.err).width + 90; ctx.translate(W / 2, 560); ctx.rotate(0.02);
        ctx.fillStyle = 'rgba(30,4,10,0.9)'; rr(ctx, -tw / 2, -56, tw, 96, 24); ctx.fill(); ctx.strokeStyle = o.errCol || '#ff3a4a'; ctx.lineWidth = 7; rr(ctx, -tw / 2, -56, tw, 96, 24); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(o.err, 0, 12); ctx.restore();
      }
      // gancio
      ctx.save(); ctx.translate(W / 2, 1730); ctx.rotate(0.03);
      o.hook.forEach((ln, i) => { const last = i === o.hook.length - 1; let fs = last ? 108 : 86; ctx.font = `${fs}px Luckiest`; const mw = ctx.measureText(ln).width; if (mw > 980) fs = Math.floor(fs * 980 / mw); outlined(ctx, ln, 0, (i - (o.hook.length - 1)) * 112, fs + 'px Luckiest', last ? '#ffd60a' : '#ffffff', 22); });
      ctx.restore();
    },
  };
}
