// Kit comune agli episodi 2-5 di "Il gatto che tutti hanno dimenticato": tempi presi dalla timeline (le inquadrature seguono
// le battute, così cambiando una voce il montaggio si riallinea), personaggi, camera di Leo, mani, linee di velocità, schermata A/B.
import { rng, tone, flat, rrect, blob, circle, line, curve, glow } from './draw.js';
import { drawLeo, drawNonna } from './characters.js';
import { room } from './backgrounds.js';
import { ROSA, catSil, bell } from './gd_bg.js';

/** carica le battute: T(i) inizio, T1(i) fine, M(i, f) punto intermedio della battuta i */
export async function loadLines(id) {
  const TL = await (await fetch(`data/timeline_${id}.json`, { cache: 'no-store' })).json();
  const L = TL.lines;
  const T = (i) => L[i].t0, T1 = (i) => L[i].t1, M = (i, f = 0.5) => L[i].t0 + (L[i].t1 - L[i].t0) * f;
  /** tempo della parola n. k della battuta i (per sincronizzare un effetto su una parola precisa) */
  const W = (i, k) => { const ws = TL.words.filter(w => w.t0 >= L[i].t0 - 0.05 && w.t1 <= L[i].t1 + 0.05); return (ws[Math.min(k, ws.length - 1)] || { t0: L[i].t0 }).t0; };
  return { L, T, T1, M, W, n: L.length };
}

export function makeKit(E) {
  const { talk, blinkAt, screen } = E;
  const K = {};
  K.leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
  K.nar = (t, o = {}) => ({ t, mouth: 0, blink: blinkAt(t, 7), ...o });
  K.rosa = (t, o = {}) => ({ t, mouth: talk('nonna', t), blink: blinkAt(t, 13), pal: ROSA, ...o });
  K.tom = (t, o = {}) => ({ t, kid: 'tom', mouth: talk('tommaso', t), blink: blinkAt(t, 21), ...o });
  K.mia = (t, o = {}) => ({ t, kid: 'mia', mouth: talk('mia', t), blink: blinkAt(t, 23), ...o });
  K.pip = (t, o = {}) => ({ mouth: talk('pip', t), blink: blinkAt(t, 17), ...o });
  K.custode = (t) => talk('custode', t);
  const blankDrawing = (ctx, x, y, r) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r);
    ctx.fillStyle = 'rgba(80,30,40,0.18)'; ctx.fill(rrect(-86, -66, 180, 140, 6));
    tone(ctx, rrect(-90, -70, 180, 140, 6), '#fffaf0', '#efe6d4', 0, -6, 4);
    ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(90,80,120,0.6)'; ctx.stroke(catSil(0, 55, 110)); ctx.restore();
  };
  /** camera di Leo (o.full = il disegno del gatto c'è ancora: flashback e finale) */
  K.leoRoom = (gt, o = {}) => (ctx) => room(ctx, gt, { day: o.night ? 0 : 1, night: o.night || 0, ...(o.full ? {} : { skipDrawing: 'cat', blankDrawing }), lamp: o.lamp, dark: o.dark });
  /** mano di Leo (manica gialla) che entra dall'alto verso (x,y) */
  K.leoHand = (ctx, x, y, s, rot = 0.5, o = {}) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const sl = o.sleeve || ['#ffc93a', '#f09e26'], sk = o.skin || ['#ffd9bd', '#efb08f'];
    tone(ctx, blob([[-70, -60], [70, -60], [90, -700], [-90, -700]], 0.2), sl[0], sl[1], 0, 0, 6);
    tone(ctx, rrect(-80, -110, 160, 70, 30), sl[1], sl[1], 0, 0, 6);
    tone(ctx, blob([[-64, -60], [64, -60], [76, 30], [40, 80], [-40, 80], [-76, 30]], 0.6), sk[0], sk[1], 0, 8, 6);
    if (!o.fist) for (let i = 0; i < 4; i++) tone(ctx, rrect(-60 + i * 31, 40, 28, 70 + (i === 1 || i === 2 ? 14 : 0), 14), sk[0], sk[1], 0, 6, 5);
    ctx.restore();
  };
  K.speedLines = (ctx, k, dir = 1, seed = 3) => {
    if (k <= 0) return; screen(ctx, () => { const R = rng(seed); ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const y = R() * 1920, w = 200 + R() * 400, x = (R() * 1400) - 200; ctx.fillRect(dir > 0 ? x : 1080 - x - w, y, w, 5 + R() * 5); } ctx.restore(); });
  };
  /** cornice del "mi ricordo" (episodio precedente): bordo bianco, angoli tondi, etichetta IERI */
  K.recap = (ctx, gt, k = 1) => screen(ctx, () => {
    ctx.save(); ctx.globalAlpha = 0.85 * k; ctx.lineWidth = 26; ctx.strokeStyle = '#fff6e0'; ctx.strokeRect(13, 13, 1054, 1894); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#ffd9a0'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
  });
  K.nonnaPh = (c, x, y, s) => drawNonna(c, x, y, s, { t: 0, pal: ROSA, expr: 'happy', mouth: 0.4, noGroundShadow: true });
  /** il quaderno rosso aperto con una scritta blu (episodio 3) */
  K.bell = bell;
  return K;
}
