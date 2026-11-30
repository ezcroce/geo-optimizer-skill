// TAVOLA PERSONAGGI 1920x1080 — griglia di pannelli: Ren, Kaira, Brokk, Vexar / Isolde, Pip, Divoratore, Scintille.
import { flat, rrect, blob, line, sparkle, glow, wash, blotches, rng } from './draw.js';
import { drawRen, drawKaira, drawBrokk, drawVexar, drawIsolde, drawPip, drawBeast } from './characters.js';
import { sparkFlame } from './props.js';

export const W = 1920, H = 1080, DUR = 0.001;
export const meta = { DUR, FPS: 24 };

const ELEMENTS = [['#ff7a3c', '#c24f22', 'FUOCO'], ['#6fd8ff', '#3a9ec8', 'VENTO'], ['#7ce07c', '#4aa858', 'RADICI'], ['#9b6ff2', '#6a44b8', 'OMBRA'], ['#ffd84d', '#c8a028', 'LUCE']];

function panel(ctx, x, y, w, h) {
  flat(ctx, rrect(x, y, w, h, 20), 'rgba(255,252,242,0.55)', 6, 'rgba(90,70,50,0.55)');
}
function label(ctx, s, x, y, size, col = '#3a2c20', font = '800 30px Baloo') {
  ctx.save();
  ctx.font = font.replace('30px', size + 'px'); ctx.textAlign = 'center';
  ctx.lineWidth = Math.max(5, size * 0.3); ctx.lineJoin = 'round'; ctx.strokeStyle = '#221529';
  ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y);
  ctx.restore();
}

export function draw(ctx, t = 4.2) {
  // fondo studio: cartellino avventura
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f5e8d0'); g.addColorStop(1, '#d8c4a4');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  blotches(ctx, 0, 0, W, H, 3, '#fff6e0', 0.28, 14, 100, 260);
  blotches(ctx, 0, 0, W, H, 5, '#c8b490', 0.10, 10, 120, 300);

  // titolo
  ctx.save();
  ctx.font = '400 62px Bangers'; ctx.textAlign = 'center';
  ctx.lineWidth = 10; ctx.strokeStyle = '#221529'; ctx.fillStyle = '#ffdf7e';
  ctx.strokeText('CENERE E STELLE', W / 2, 66); ctx.fillText('CENERE E STELLE', W / 2, 66);
  ctx.font = '700 21px Fredoka'; ctx.lineWidth = 5; ctx.fillStyle = '#5a4632';
  ctx.strokeText('TAVOLA PERSONAGGI · EP.1 "LA SCINTILLA GRIGIA"', W / 2, 92); ctx.fillText('TAVOLA PERSONAGGI · EP.1 "LA SCINTILLA GRIGIA"', W / 2, 92);
  ctx.restore();

  // ------------------------------------------------------------ riga 1: protagonisti (pannelli 100..584)
  const r1 = 520;                                    // piedi
  const cx1 = [250, 730, 1210, 1690];
  for (const x of cx1) panel(ctx, x - 228, 100, 456, 484);
  drawRen(ctx, cx1[0], r1, 0.5, {
    t, expr: 'determined', blink: 0, look: [0.1, 0], turn: -0.1, headTilt: 0.03,
    hands: [[-140, -430], [150, -400]], scarfWind: 1.4,
  });
  label(ctx, 'REN', cx1[0], 548, 28, '#e04a2f');
  label(ctx, '15 anni · la Scintilla Grigia', cx1[0], 572, 15, '#3a2c20', '700 15px Fredoka');
  drawKaira(ctx, cx1[1], r1, 0.5, {
    t, expr: 'smirk', blink: 0, look: [0.2, 0], turn: 0.12, headTilt: -0.05,
    hands: [[-120, -330], [190, -300]], daggers: true, capeWind: 1.6,
  });
  label(ctx, 'KAIRA VENN', cx1[1], 548, 28, '#1f63b8');
  label(ctx, '17 · Scintilla Azzurra · cap. Cometa', cx1[1], 572, 15, '#3a2c20', '700 15px Fredoka');
  drawBrokk(ctx, cx1[2], r1, 0.40, {
    t, expr: 'happy', blink: 0, mouth: 0.5, turn: -0.08,
    hands: [[-230, -560], [210, -500]], headTilt: -0.04,
  });
  label(ctx, 'BROKK "IL MURO"', cx1[2], 548, 28, '#456e38');
  label(ctx, '20 · Scintilla Verde · Compagnia Cometa', cx1[2], 572, 15, '#3a2c20', '700 15px Fredoka');
  drawVexar(ctx, cx1[3], r1, 0.46, {
    t, expr: 'smirk', blink: 0, look: [0.15, 0.05], turn: -0.18, headTilt: 0.06,
    hands: [[-90, -400], [120, -340]], capeWind: 1.2,
  });
  label(ctx, 'LORD VEXAR ORDANE', cx1[3], 548, 28, '#a87c20');
  label(ctx, '28 · Scintilla Dorata · il nemico', cx1[3], 572, 15, '#3a2c20', '700 15px Fredoka');

  // ------------------------------------------------------------ riga 2 (pannelli 592..1030)
  const r2 = 950;
  const cx2 = [250, 730, 1210, 1690];
  for (const x of cx2) panel(ctx, x - 228, 592, 456, 438);
  drawIsolde(ctx, cx2[0], r2, 0.42, { t, expr: 'smile', blink: 0.2, look: [0.2, 0], hands: [[104, -430], [-90, -300]] });
  label(ctx, 'MAESTRA ISOLDE', cx2[0], 982, 24, '#6a44b8');
  label(ctx, '60 · Scintilla Viola · la mentore', cx2[0], 1006, 15, '#3a2c20', '700 15px Fredoka');
  drawPip(ctx, cx2[1] - 115, 950, 1.3, { t, expr: 'happy', blink: 0 });
  drawPip(ctx, cx2[1] + 115, 950, 1.3, { t: t + 1.7, blink: 0.9, flip: true }, { cenere: 1 });
  label(ctx, 'PIP', cx2[1], 982, 24, '#5d6472');
  label(ctx, 'volpe-nuvola · sente la Cenere', cx2[1], 1006, 15, '#3a2c20', '700 15px Fredoka');
  // bestia: mezzobusto
  ctx.save();
  ctx.beginPath(); ctx.rect(cx2[2] - 222, 598, 444, 350); ctx.clip();
  drawBeast(ctx, cx2[2], 1150, 0.33, { t, blink: 0 }, { roar: 0.6 });
  ctx.restore();
  label(ctx, "DIVORATORE D'OMBRA", cx2[2], 982, 22, '#8a2030');
  label(ctx, 'le bestie che mangiano la luce', cx2[2], 1006, 15, '#3a2c20', '700 15px Fredoka');
  // le Scintille
  label(ctx, 'LE SCINTILLE', cx2[3], 636, 22, '#3a2c20');
  ELEMENTS.forEach(([c, cs, name], i) => {
    const x = cx2[3] - 170 + i * 85, y = 716;
    sparkFlame(ctx, x, y, 0.55, c, cs, t + i, {});
    label(ctx, name, x, y + 62, 14, '#3a2c20', '700 14px Fredoka');
  });
  sparkFlame(ctx, cx2[3], 878, 0.82, '#c9cbd4', '#9aa0b4', t, { glowCol: 'rgba(180,140,255,0.7)' });
  label(ctx, 'CENERE', cx2[3], 972, 22, '#5d6472');
  label(ctx, 'la prima Scintilla · brucia i ricordi', cx2[3], 996, 14, '#3a2c20', '700 14px Fredoka');

  // bordo
  ctx.lineWidth = 10; ctx.strokeStyle = '#221529'; ctx.strokeRect(24, 20, W - 48, H - 40);
  void rng; void glow; void wash; void sparkle; void line; void blob;
}
