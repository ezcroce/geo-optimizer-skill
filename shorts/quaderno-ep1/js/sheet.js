// Tavola personaggi e ambientazioni (da approvare prima di animare).
import { OUT, TAU, flat, rrect, circle, ellipse, line, sparkle } from './draw.js';
import { drawZoe, drawTommaso, drawBriciola, PAL } from './characters.js';
import { bedroom, park, attic } from './backgrounds.js';
import { notebookOpen, notebookClosed, alarmClock, sparkles } from './props.js';

export const W = 2400, H = 1500;

function label(ctx, txt, x, y, size = 46, col = OUT, font = 'Fredoka', w = 700, align = 'center') {
  ctx.font = `${w} ${size}px ${font}`; ctx.textAlign = align; ctx.fillStyle = col; ctx.fillText(txt, x, y);
}
function swatches(ctx, x, y, cols) {
  cols.forEach((c, i) => { flat(ctx, circle(x + i * 44, y, 17), c, 4); });
}
function panel(ctx, x, y, w, h, draw, title) {
  ctx.save(); ctx.fillStyle = 'rgba(40,20,60,0.25)'; ctx.fill(rrect(x + 8, y + 10, w, h, 26));
  const p = rrect(x, y, w, h, 26); ctx.save(); ctx.clip(p); draw(); ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(p); ctx.restore();
  if (title) { ctx.fillStyle = OUT; ctx.fill(rrect(x + 18, y + h - 62, ctx.measureText ? 0 : 0, 0, 0)); tag(ctx, title, x + w / 2, y + h - 22); }
}
function tag(ctx, txt, x, y) {
  ctx.font = '700 30px Fredoka'; const w = ctx.measureText(txt).width + 40;
  flat(ctx, rrect(x - w / 2, y - 34, w, 46, 23), '#fff6df', 4); label(ctx, txt, x, y, 30);
}

export function draw(ctx, t = 1.3) {
  // sfondo carta calda
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff3e0'); g.addColorStop(1, '#ffe2cc'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,170,120,0.12)'; for (let i = 0; i < 40; i++) ctx.fill(circle((i * 263) % W, (i * 397) % H, 30 + (i % 5) * 12));
  label(ctx, 'IL QUADERNO CHE SCRIVE IL DOMANI', 760, 92, 70, '#5a2f86', 'Luckiest', 400);
  label(ctx, 'Tavola personaggi · Episodio 1 · stile 2D cartoon (contorni morbidi, ombre a 2 toni)', 760, 146, 30, '#7a5a8a', 'Fredoka', 600);

  // ---------- personaggi a figura intera
  const fy = 1010;
  flat(ctx, ellipse(760, fy + 6, 720, 36), 'rgba(160,110,140,0.18)', 0);
  drawZoe(ctx, 270, fy, 0.86, { t, expr: 'happy', mouth: 0.45, look: [0.2, 0], hands: [[-150, -230], [120, -330]] });
  drawTommaso(ctx, 720, fy, 0.86, { t, expr: 'neutral', mouth: 0, look: [-0.3, 0], turn: -0.15 });
  drawBriciola(ctx, 1170, fy, 1.25, { t, ears: 0.6, mouth: 0.7, look: [-0.3, 0] });
  label(ctx, 'ZOE', 270, 1080, 56, '#e08a00', 'Luckiest', 400);
  label(ctx, '11 anni · curiosa e coraggiosa', 270, 1120, 28, '#6a4a5a', 'Fredoka', 600);
  swatches(ctx, 270 - 110, 1160, [PAL.zoe.hair, PAL.zoe.skin, PAL.zoe.hood, PAL.zoe.bag, PAL.zoe.jeans, '#ffffff']);
  label(ctx, 'TOMMASO', 720, 1080, 56, '#2667d1', 'Luckiest', 400);
  label(ctx, '11 anni · migliore amico di Zoe', 720, 1120, 28, '#6a4a5a', 'Fredoka', 600);
  swatches(ctx, 720 - 110, 1160, [PAL.tom.hair, PAL.tom.skin, PAL.tom.cap, PAL.tom.tee, PAL.tom.shorts, PAL.tom.glass]);
  label(ctx, 'BRICIOLA', 1170, 1080, 56, '#c27e3c', 'Luckiest', 400);
  label(ctx, 'la cagnolina di Tommaso', 1170, 1120, 28, '#6a4a5a', 'Fredoka', 600);
  swatches(ctx, 1170 - 88, 1160, [PAL.dog.fur, PAL.dog.light, PAL.dog.nose, PAL.dog.collar, PAL.dog.tag]);

  // ---------- espressioni (Zoe x4, Tommaso x1, Briciola x2)
  const ex = [
    ['felice', (c, x, y) => drawZoe(c, x, y, 0.42, { t, expr: 'happy', mouth: 0.6 })],
    ['scioccata', (c, x, y) => drawZoe(c, x, y, 0.42, { t, expr: 'shock', mouth: 0.9, pigKick: 0.25 })],
    ['preoccupata', (c, x, y) => drawZoe(c, x, y, 0.42, { t, expr: 'worry', mouth: 0, look: [0.4, 0.3] })],
    ['decisa', (c, x, y) => drawZoe(c, x, y, 0.42, { t, expr: 'determined', mouth: 0, look: [-0.5, 0] })],
    ['dubbioso', (c, x, y) => drawTommaso(c, x, y, 0.42, { t, expr: 'worry', mouth: 0, look: [0.6, -0.4], headTilt: 0.12 })],
    ['felice', (c, x, y) => drawBriciola(c, x, y, 0.62, { t, happy: true, ears: 0.2, mouth: 0.9, tilt: 0.15 })],
    ["all'erta", (c, x, y) => drawBriciola(c, x, y, 0.62, { t, ears: 1, mouth: 0, look: [0.5, -0.6], tilt: -0.12 })],
  ];
  ex.forEach(([name, fn], i) => {
    const cx = 130 + i * 205, cy = 1320;
    ctx.save(); const cp = circle(cx, cy, 88); ctx.fillStyle = i < 4 ? '#ffe9a8' : i === 4 ? '#cfe3ff' : '#ffe0c2'; ctx.fill(cp); ctx.clip(cp);
    fn(ctx, cx, cy + (i < 5 ? 255 : 150));
    ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(circle(cx, cy, 88));
    label(ctx, name, cx, cy + 128, 26, '#6a4a5a', 'Fredoka', 600);
  });

  // ---------- ambientazioni (miniature 9:16)
  const S = 0.262, pw = 1080 * S, ph = 1920 * S, x0 = 1500, gap = 18;
  const sets = [['Cameretta · notte', (c) => bedroom(c, t, { clockH: 0, clockM: 0 })], ['Parco · giorno', (c) => park(c, t)], ['Soffitta', (c) => attic(c, t)]];
  sets.forEach(([name, fn], i) => {
    const x = x0 + i * (pw + gap), y = 40;
    panel(ctx, x, y, pw, ph, () => { ctx.translate(x, y); ctx.scale(S, S); fn(ctx); }, name);
  });
  // oggetti magici
  const y2 = 40 + ph + 30, w2 = pw * 3 + gap * 2, h2 = H - y2 - 30;
  panel(ctx, x0, y2, w2, h2, () => {
    const gg = ctx.createRadialGradient(x0 + w2 / 2, y2 + h2 / 2, 40, x0 + w2 / 2, y2 + h2 / 2, 700); gg.addColorStop(0, '#463a8c'); gg.addColorStop(1, '#1f1a45'); ctx.fillStyle = gg; ctx.fillRect(x0, y2, w2, h2);
    notebookOpen(ctx, x0 + 330, y2 + 400, 0.62, { t, glow: 0.8, lines: [{ text: 'Piove alle 15:00', p: 1, x: -380, y: -140, size: 64 }, { text: 'Domani, alle 16:00,', p: 1, x: 30, y: -140, size: 56, glow: 1 }, { text: 'Briciola scompa', p: 0.85, x: 30, y: -84, size: 56, glow: 1 }] });
    sparkles(ctx, x0 + 330, y2 + 400, 300, 14, t, 4);
    notebookClosed(ctx, x0 + 700, y2 + 470, 0.62, -0.12, t, 0.5);
    alarmClock(ctx, x0 + 700, y2 + 170, 0.42, 15, 59, 30, 0, t);
  }, 'Quaderno magico · penna dorata · sveglia');
}
