// Copertine 1080x1920 della serie IL GATTO DELL'OROLOGIO (episodi 1–5): stesso schema, badge "EPISODIO N/5" in alto.
import { flat, rrect, circle, glow, line, sparkle, ellipse } from './draw.js';
import { drawLeo, drawCat } from './characters.js';
import { piazza } from './giorno_bg.js';
import { fuffiP, CHARM, goldHeart, oldPhoto, photoScene, town75, car500, rooftops, shadowRunner, fadingHand, towerFace, lightCat } from './fz_bg.js';
export const W = 1080, H = 1920;
function txt(ctx, s, x, y, size, fill = '#fff', lw = 18, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px Luckiest`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(10,4,25,0.5)'; ctx.strokeText(s, 5, 9);
  ctx.lineWidth = lw; ctx.strokeStyle = '#150a28'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function badge(ctx, n) {
  ctx.save(); ctx.translate(540, 1790);
  glow(ctx, 0, 0, 300, 'rgba(255,214,90,0.5)', 0.6);
  flat(ctx, rrect(-300, -80, 600, 160, 80), 'rgba(25,12,50,0.94)', 8, '#ffd84a');
  ctx.font = '84px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd84a'; ctx.fillText(n === 5 ? 'FINALE 5/5' : `EPISODIO ${n}/5`, 0, 32);
  ctx.restore();
}
function series(ctx) { txt(ctx, "IL GATTO DELL'OROLOGIO", 540, 120, 62, '#9fe0ff', 12); }
const tint = (ctx, c) => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
const P = (o = {}) => ({ t: 0, blink: 0, mouth: 0, ...o });

export function cover(ctx, n) {
  const t = 1.0;
  if (n === 1) {
    ctx.fillStyle = '#3a2418'; ctx.fillRect(0, 0, W, H);
    oldPhoto(ctx, 500, 1110, 760, 900, -0.05, photoScene('bruno', { charm: true }), { cap: '1975' });
    ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(700, 1330, 180, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    drawCat(ctx, 900, 1700, 0.8, fuffiP(0, 0, { look: [-0.6, -0.4] }));
    txt(ctx, 'QUESTA FOTO', 540, 300, 110); txt(ctx, 'HA 50 ANNI…', 540, 420, 110);
    txt(ctx, 'E IL GATTO È IL MIO!', 540, 560, 84, '#ffd84a', 16, -0.03);
  } else if (n === 2) {
    ctx.save(); ctx.translate(540, 960); ctx.scale(1.25, 1.25); ctx.translate(-540, -1100); town75(ctx, t, { n: 0.35, hh: 6, mm: 0, noFountain: true }); ctx.restore();
    car500(ctx, 980, 1830, 0.8, '#7fc8e8', { flip: true });
    drawLeo(ctx, 330, 1880, 0.95, P({ expr: 'shock', mouth: 0.4, look: [0.6, -0.2], turn: 0.3, hands: [[-150, -172], [200, -360]] }));
    drawLeo(ctx, 720, 1580, 0.55, P({ kid: 'bruno', expr: 'happy', look: [-0.6, 0.1], turn: -0.3 }));
    txt(ctx, 'SONO FINITO', 540, 300, 104); txt(ctx, 'NEL 1975!', 540, 430, 130, '#ffd84a', 20, -0.03);
    txt(ctx, 'E QUEL BAMBINO…', 540, 560, 76, '#ffffff', 14);
  } else if (n === 3) {
    ctx.save(); ctx.translate(540, 960); ctx.scale(1.2, 1.2); ctx.translate(-540, -1050); town75(ctx, t, { n: 0.95, hh: 23, mm: 50, noFountain: true }); ctx.restore();
    tint(ctx, 'rgba(20,20,70,0.35)');
    fadingHand(ctx, 540, 1300, 1.5, t, 0.7);
    txt(ctx, 'STO', 540, 300, 130); txt(ctx, 'SPARENDO!', 540, 440, 140, '#9fe0ff', 20, -0.03);
    txt(ctx, 'HO 6 ORE PER TORNARE', 540, 570, 66, '#ff9aa8', 12);
  } else if (n === 4) {
    ctx.save(); ctx.translate(540, 960); ctx.scale(1.3, 1.3); ctx.translate(-540, -1150); rooftops(ctx, t, { hh: 23, mm: 55 }); ctx.restore();
    shadowRunner(ctx, 600, 1520, 1.35, 0.3, { flip: true });
    txt(ctx, 'CHI HA RUBATO', 540, 300, 104); txt(ctx, 'IL CUORE', 540, 430, 130, '#ffd84a', 20, -0.03); txt(ctx, 'DEL TEMPO?', 540, 560, 104);
  } else {
    piazza(ctx, t, { n: 0.95, hh: 0, mm: 0, light: 1, noFountain: true });
    tint(ctx, 'rgba(20,20,70,0.35)');
    glow(ctx, 540, 1350, 600, 'rgba(255,236,170,0.7)');
    lightCat(ctx, 540, 1600, 1.3, t, 0.35, { look: [0, 0.3] });
    drawCat(ctx, 540, 1600, 1.3, fuffiP(0, 0, { look: [0, 0.3] }));
    txt(ctx, 'È TORNATO', 540, 300, 120); txt(ctx, 'DOPO 50 ANNI?', 540, 440, 110, '#ffd84a', 18, -0.03);
    txt(ctx, 'IL FINALE', 540, 570, 76, '#ffffff', 14);
  }
  series(ctx); badge(ctx, n);
}
