// Copertine di «L'ANOMALIA»: fotogramma dell'episodio (senza sottotitoli né interfaccia) + titolo, messaggio del Sistema e gancio
import * as K from './ano_core.js';
const { outlined, rr, W, H } = K;
export function makeThumb(mod, o) {
  return {
    async init() { await mod.init(); const E = K.getEP(); E.skipSub = () => true; E.overlays = () => {}; E.end = () => {}; const keep = E.post; E.post = (t) => Object.assign({}, keep ? keep(t) : {}, { glitch: 0, black: 0, flash: 0, impact: 0, speed: 0 }); },
    draw(ctx) {
      mod.draw(ctx, o.t);
      const g = ctx.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, 'rgba(0,4,12,0.88)'); g.addColorStop(1, 'rgba(0,4,12,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 820);
      const g2 = ctx.createLinearGradient(0, H - 700, 0, H); g2.addColorStop(0, 'rgba(0,4,12,0)'); g2.addColorStop(1, 'rgba(0,4,12,0.9)'); ctx.fillStyle = g2; ctx.fillRect(0, H - 700, W, 700);
      // etichetta episodio
      ctx.save(); ctx.font = '900 42px Mont'; const s = `EPISODIO ${o.ep}`; const w = ctx.measureText(s).width + 80;
      ctx.fillStyle = 'rgba(6,20,40,0.85)'; rr(ctx, W / 2 - w / 2, 76, w, 72, 14); ctx.fill(); ctx.strokeStyle = '#5ad8ff'; ctx.lineWidth = 4; rr(ctx, W / 2 - w / 2, 76, w, 72, 14); ctx.stroke();
      ctx.fillStyle = '#bff0ff'; ctx.textAlign = 'center'; ctx.fillText(s, W / 2, 128); ctx.restore();
      // titolo della serie con bagliore
      ctx.save(); ctx.textAlign = 'center'; ctx.font = '250px Bebas'; ctx.shadowColor = '#2a9aff'; ctx.shadowBlur = 50; ctx.fillStyle = '#ffffff'; ctx.fillText("L'ANOMALIA", W / 2, 390);
      ctx.shadowBlur = 0; ctx.font = '62px Bebas'; ctx.fillStyle = '#5ad8ff'; ctx.fillText(o.title, W / 2, 470); ctx.restore();
      // messaggio del Sistema
      if (o.sys) {
        ctx.save(); ctx.font = '800 50px Mont'; const tw = ctx.measureText(o.sys).width + 90; ctx.translate(W / 2, 600); const col = o.sysCol || '#ff3a4a';
        ctx.fillStyle = 'rgba(8,10,24,0.88)'; rr(ctx, -tw / 2, -54, tw, 92, 16); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 6; rr(ctx, -tw / 2, -54, tw, 92, 16); ctx.stroke();
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(o.sys, 0, 12); ctx.restore();
      }
      // gancio
      ctx.save(); ctx.textAlign = 'center';
      o.hook.forEach((ln, i) => { const last = i === o.hook.length - 1; let fs = last ? 150 : 104; ctx.font = `${fs}px Bebas`; const mw = ctx.measureText(ln).width; if (mw > 980) fs = Math.floor(fs * 980 / mw);
        ctx.font = `${fs}px Bebas`; ctx.shadowColor = last ? '#ffb020' : '#000'; ctx.shadowBlur = last ? 30 : 16; ctx.fillStyle = last ? '#ffd24a' : '#ffffff'; ctx.fillText(ln, W / 2, 1800 + (i - (o.hook.length - 1)) * (last ? 130 : 120)); });
      ctx.restore();
    },
  };
}
