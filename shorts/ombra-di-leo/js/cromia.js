// LEO E L'ULTIMO COLORE — serie di Leo, mondo di Cromìa, storia con scelta A/B. Verticale 1080x1920, 24 fps, 90 s.
// Leo (design della serie) ha il Dito di Luce; Fiocco (nuvoletta), il gufo Orsolo, la Nebbia Grigia (Nebbio). Barra del colore in alto a destra.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, limb, line, curve, sparkle, glow } from './draw.js';
import { drawLeo, PAL, KIDS } from './characters.js';
import { room } from './backgrounds.js';
import { COL, G, sky, puff, cloudSea, island, brushTree, lightFall, crystalBridge, sunTower, towerTop, sunSphere, fiocco, orsolo, nebbio, fogBank, critter, wardrobe, book, lightTrail, lightSolid, vgrad, X0, X1, Y0, Y1 } from './cromia_bg.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL, BLU } from './engine.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 90.0;
export const meta = { DUR, FPS };
const SPLIT = 84.4, FINAL = 88.75;

// barra del colore: 100% → 3%, scende a scatti (con rintocco) e piano in mezzo; rossa e pulsante sotto il 20%
const BAR = [[0, 100], [30.9, 92], [31.4, 70], [37.2, 64], [37.7, 55], [52.0, 47], [52.5, 40], [58.4, 33], [58.9, 25], [67.6, 21], [68.1, 15], [77.0, 8], [77.5, 3], [90, 3]];
export const DROPS = [30.9, 37.2, 52.0, 58.4, 67.6, 77.0];
const barAt = (t) => { for (let i = 1; i < BAR.length; i++) if (t < BAR[i][0]) { const [a, va] = BAR[i - 1], [b, vb] = BAR[i]; return lerp(va, vb, (t - a) / (b - a)); } return 3; };

KIDS.leoGrey = { hair: 'spiky', pal: { ...PAL.leo, hood: '#b9bcc6', hoodS: '#9598a6' } };

const E = createVideo({
  DUR, timeline: 'data/timeline_cromia.json', splitAt: SPLIT, maxWords: 2, maxChars: 13,
  subY: (n, t) => t > FINAL - 0.05 ? 5000 : t > SPLIT ? (n > 1 ? 1400 : 1470) : (n > 1 ? 1430 : 1500),
  scenes: [
    { t: 0, label: 'ULTIMO COLORE', labelSize: 52 },
    { t: 7.2, label: 'ALTRO MONDO', labelSize: 56 },
    { t: 12.8, label: 'CROMÌA' },
    { t: 20.4, label: 'IL POTERE' },
    { t: 29.4, label: 'IL GRIGIO ARRIVA', labelSize: 46 },
    { t: 36.3, label: 'SOLO DUE MODI', labelSize: 52 },
    { t: 46.8, label: 'CORRI!' },
    { t: 56.6, label: 'LA TORRE' },
    { t: 66.4, label: 'NON È CATTIVA', labelSize: 50 },
    { t: 76.4, label: '3%', labelCol: '#ff8a96' },
    { t: 79.9, label: 'SCEGLI', labelCol: YEL },
  ],
  hudFn: (ctx, t) => colorBar(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, screen } = E;

// ---------------------------------------------------------------- HUD: barra del colore
function colorBar(ctx, t) {
  const v = barAt(t), red = v < 20, beat = red ? Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.3)), 4) : 0;
  const drop = Math.max(0, ...DROPS.map(d => pulse(t, d, 0.5)));
  const ch = t > SPLIT, x = ch ? 878 : 862, y = 168;
  ctx.save(); ctx.translate(x, y); const s = (ch ? 0.86 : 1) * (1 + drop * 0.12 + beat * 0.07); ctx.scale(s, s);
  if (red) glow(ctx, 0, 0, 240, 'rgba(255,60,80,0.85)', 0.35 + beat * 0.6);
  flat(ctx, rrect(-165 + 5, -55 + 8, 330, 110, 30), 'rgba(0,0,0,0.35)', 0);
  flat(ctx, rrect(-165, -55, 330, 110, 30), red ? '#7a1426' : 'rgba(22,12,42,0.92)', 5, red ? '#ffd0d6' : 'rgba(255,255,255,0.35)');
  // sole
  ctx.save(); ctx.translate(-118, 0); ctx.rotate(t * 0.6);
  const sc = red ? '#ff6a7a' : '#ffd23f';
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(ctx, [[Math.cos(a) * 28, Math.sin(a) * 28], [Math.cos(a) * 38, Math.sin(a) * 38]], 6, sc); }
  ctx.fillStyle = sc; ctx.fill(circle(0, 0, 22)); ctx.restore();
  // barra
  const bx = -78, bw = 222, by = -26, bh = 30;
  flat(ctx, rrect(bx, by, bw, bh, 15), 'rgba(255,255,255,0.12)', 0);
  const fw = Math.max(bh * 0.6, bw * v / 100);
  const gr = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  if (red) { gr.addColorStop(0, '#ff3b55'); gr.addColorStop(1, '#ff7a6a'); } else { gr.addColorStop(0, '#ffb21f'); gr.addColorStop(1, '#ffe66a'); }
  ctx.save(); ctx.beginPath(); ctx.roundRect(bx, by, fw, bh, 15); ctx.fillStyle = gr; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(bx + 8, by + 5, Math.max(0, fw - 16), 6); ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke(rrect(bx, by, bw, bh, 15));
  ctx.font = '800 34px Baloo'; ctx.textAlign = 'left'; ctx.fillStyle = red ? '#ffd0d6' : '#ffe9a0'; ctx.fillText('COLORE', bx, 38);
  ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.fillText(`${Math.round(v)}%`, bx + bw, 38);
  ctx.restore();
}

// ---------------------------------------------------------------- personaggi
const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const SH = (s) => [s * 102, -385];
/** mano che indica: dito puntato nella direzione spalla→mano */
const fingerDir = (hand, side = 1) => { const [sx, sy] = SH(side); const dx = hand[0] - sx, dy = hand[1] - sy, L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
const fingerTip = (hand, side = 1) => { const d = fingerDir(hand, side); return [hand[0] + d[0] * 62, hand[1] + d[1] * 62]; };
const fingerX = (hand, side = 1, glowK = 0, t = 0) => (c) => {
  const d = fingerDir(hand, side), a = [hand[0] + d[0] * 14, hand[1] + d[1] * 14], b = fingerTip(hand, side);
  tone(c, limb(a[0], a[1], b[0], b[1], 24), PAL.leo.skin, PAL.leo.skinS, 0, 3, 5);
  if (glowK > 0) { glow(c, b[0], b[1], 120, 'rgba(255,225,110,0.95)', glowK); sparkle(c, b[0], b[1], 34 + 6 * Math.sin(t * 25), '#fffbe0', glowK); }
};
/** posizione del dito nel mondo (Leo non specchiato) */
const tipW = (x, y, sc, hand, side = 1) => { const p = fingerTip(hand, side); return [x + p[0] * sc, y + p[1] * sc]; };
/** cappuccio tirato sulla testa (k 0..1) */
const hoodUp = (k) => (c) => {
  if (k <= 0) return;
  const dy = lerp(-150, 0, easeOut(k));
  const p = new Path2D(); p.addPath(ellipse(0, -600 + dy, 218, 212)); p.addPath(ellipse(0, -520 + dy * 0.6, 150, 128));
  c.save(); c.beginPath(); c.rect(-400, -1000, 800, 520 + dy * 0.3); c.clip();
  c.fillStyle = PAL.leo.hood; c.fill(p, 'evenodd'); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke(p);
  c.save(); c.clip(p, 'evenodd'); c.fillStyle = PAL.leo.hoodS; c.fill(ellipse(0, -500 + dy, 240, 120)); c.restore();
  c.restore();
};
const sweatX = (k, t) => (c) => { if (k <= 0) return; const d = (t * 0.8) % 1; c.save(); c.globalAlpha = k * (1 - d * 0.7); flat(c, blob([[205, -720 + d * 60], [222, -680 + d * 60], [205, -660 + d * 60], [188, -680 + d * 60]], 0.7), '#bfe8ff', 4, '#3b6a9a'); c.restore(); };
const both = (...fs) => (c) => fs.forEach(f => f && f(c));
const fio = (t, o = {}) => ({ blink: blinkAt(t, 23), ...o });
const ors = (t, o = {}) => ({ blink: blinkAt(t, 31), mouth: talk('orsolo', t), ...o });
const neb = (t, o = {}) => ({ blink: blinkAt(t, 53) * 0.6, mouth: talk('nebbio', t), ...o });

// ---------------------------------------------------------------- il mondo
/** paesaggio di Cromìa · o: { g (cielo), gi: { pink, green, blue, orange, purple }, px, tower: [x, y, s, lit, shake], sea } */
function world(ctx, t, o = {}) {
  const g = o.g || 0, gi = o.gi || {}, px = o.px || 0, gg = (k) => Math.max(g * 0.9, gi[k] ?? g);
  sky(ctx, t, { g, px });
  // lontane
  island(ctx, 120 - px * 40, 520, 0.42, COL.blue, t, { g: gg('blue'), trees: [[-90, 0.8], [60, 1, COL.purple]], seed: 1 });
  island(ctx, 980 - px * 40, 430, 0.38, COL.orange, t, { g: gg('orange'), trees: [[0, 0.9, COL.yellow]], seed: 2, fall: 120 });
  island(ctx, 600 - px * 70, 760, 0.5, COL.purple, t, { g: gg('purple'), trees: [[-120, 0.8, COL.pink], [100, 0.9, COL.blue]], seed: 3 });
  // medie
  if (!o.noMid) {
    crystalBridge(ctx, 330 - px * 110, 1150, 760 - px * 110, 1080, t, { g: gg('blue'), n: 9, sag: 0.06 });
    island(ctx, 210 - px * 110, 1160, 0.72, COL.green, t, { g: gg('green'), trees: [[-150, 0.9], [-30, 1.15, COL.yellow], [120, 0.85, COL.pink]], seed: 5, fall: -160 });
    island(ctx, 880 - px * 110, 1080, 0.7, COL.pink, t, { g: gg('pink'), trees: [[-130, 1.05, COL.purple], [40, 0.9], [150, 1.1, COL.orange]], seed: 6, fall: 180 });
  }
  if (o.tower) { const [tx, ty, ts, tl, tsh] = o.tower; sunTower(ctx, tx - px * 60, ty, ts, t, { lit: tl, shake: tsh, g: g * 0.8 }); }
  if (o.sea !== false) cloudSea(ctx, o.seaY ?? 1600, t, g * 0.9, px);
}
const gw = (ctx, g) => { if (g > 0) tint(ctx, `rgba(70,80,105,${0.18 * g})`); };
/** di nuovo la luce gialla sopra la velatura grigia: è l'unico colore rimasto */
const sunAgain = (ctx, x, y, s, t, lit = 1) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y - 1100 * s, 420 * s, 'rgba(255,200,60,0.55)', lit); ctx.restore(); sunSphere(ctx, x, y - 1100 * s, 150 * s, t, lit); };

// ======================= SCENA 0 · ULTIMO COLORE (0 – 7.2) · gancio, mondo grigio, una sola luce gialla
shot(0, 2.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.1), 540, 1120, 0, 0, gt);
  world(ctx, gt, { g: 0.92, tower: [820, 980, 0.32, 1], px: -lt * 0.05, noMid: true, seaY: 1500 });
  fogBank(ctx, 200, 1300, 0.8, gt, 0.5, 3);
  crystalBridge(ctx, -300, 1760, 1400, 1700, gt, { g: 0.5, n: 14, sag: 0.03 });
  glow(ctx, 540, 1100, 500, 'rgba(255,220,110,0.25)');
  gw(ctx, 0.6); sunAgain(ctx, 820, 980, 0.32, gt);
  drawLeo(ctx, 540, 1740, 0.82, leo(gt, { expr: 'determined', look: [0, 0.05], noGroundShadow: true }));
});
shot(2.6, 4.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.4, 0.12), 820, 700, 0, 0, gt);
  world(ctx, gt, { g: 0.95, tower: [820, 1200, 0.42, 1, 0.3], noMid: true, seaY: 1350 });
  fogBank(ctx, 380 + lt * 80, 1300, 0.9, gt, 0.75, 5); fogBank(ctx, 1250 - lt * 60, 1450, 0.8, gt, 0.6, 9);
  gw(ctx, 0.5); sunAgain(ctx, 820, 1200, 0.42, gt);
});
shot(4.6, 7.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.08), 540, 960, 0, 0, gt);
  world(ctx, gt, { g: 0.92, tower: [880, 900, 0.22, 1], noMid: true, seaY: 1450 });
  gw(ctx, 0.5); sunAgain(ctx, 880, 900, 0.22, gt);
  glow(ctx, 900, 700, 600, 'rgba(255,214,90,0.35)');
  drawLeo(ctx, 540, 1960, 1.4, leo(gt, { expr: 'determined', look: [0, 0], turn: 0.05, noGroundShadow: true }));
});

// ======================= SCENA 1 · ALTRO MONDO (7.2 – 12.8)
const skyInside = (gt) => (c, ix, iy, iw, ih) => {
  c.save(); c.translate(ix + iw / 2, iy + ih / 2); c.scale(0.5, 0.5); c.translate(-540, -960);
  world(c, gt, { px: 0 }); c.restore();
};
shot(7.2, 9.4, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.08), 540, 1150, 0, 0, gt);
  room(ctx, gt, { noBed: true, noMirror: true, day: true });
  const op = easeInOut(seg(gt, 7.8, 8.9));
  wardrobe(ctx, 680, 1500, 0.9, gt, op, skyInside(gt));
  const amaze = smooth(seg(gt, 8.4, 8.8));
  drawLeo(ctx, 300, 1790, 0.7, leo(gt, { expr: amaze ? 'happy' : 'neutral', mouth: amaze * 0.5, look: [0.7, -0.2], turn: 0.3, hands: [[-150, -172], [lerp(240, 200, op), lerp(-330, -260, op)]], armsFront: true }));
  if (op > 0.3) for (let i = 0; i < 6; i++) sparkle(ctx, 680 + Math.sin(gt * 2 + i) * 200, 1100 + i * 60, 14, '#fff6c0', op * 0.8);
});
shot(9.4, 11.0, 'cut', (ctx, gt, lt) => {
  const k = lt / 1.6;
  cam(ctx, 1.0, 540, 960, 0, 0.15, gt);
  sky(ctx, gt, { px: 0 }); ctx.save(); ctx.translate(0, -k * 500);
  island(ctx, 180, 900, 0.6, COL.green, gt, { trees: [[-100, 1], [80, 0.9, COL.pink]], seed: 2 });
  island(ctx, 900, 1300, 0.7, COL.pink, gt, { trees: [[-60, 1, COL.orange], [100, 0.9]], seed: 4, fall: 120 });
  island(ctx, 300, 1900, 0.65, COL.blue, gt, { trees: [[0, 1, COL.yellow]], seed: 8 }); ctx.restore();
  // linee di velocità verticali
  ctx.save(); ctx.globalAlpha = 0.5; const R = rng(Math.floor(gt * 10)); for (let i = 0; i < 16; i++) { const x = R() * 1080, y = R() * 1920; line(ctx, [[x, y], [x, y - 200 - R() * 200]], 4, '#ffffff'); } ctx.restore();
  ctx.save(); ctx.translate(540, 900 + k * 120); ctx.rotate(Math.sin(lt * 3) * 0.25 + 0.2);
  drawLeo(ctx, 0, 330, 0.72, leo(gt, { expr: 'happy', mouth: 0.6, look: [0, 0.4], hands: [[-230, -560], [230, -560]], noGroundShadow: true, tuftKick: 0.4 }));
  ctx.restore();
});
shot(11.0, 12.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.05, 0.06), 540, 1150, 0, 0, gt);
  world(ctx, gt, { px: 0.1 });
  const land = seg(gt, 11.0, 11.35), bounce = Math.sin(seg(gt, 11.35, 12.2) * Math.PI * 2) * (1 - seg(gt, 11.35, 12.2)) * 40;
  puff(ctx, 540, 1720 + bounce * 0.5, 1.8, '#ffffff', 1, 4);
  const y = lerp(900, 1660, easeIn(land)) + (land >= 1 ? bounce : 0);
  drawLeo(ctx, 540, y, 0.66, leo(gt, { expr: 'happy', mouth: 0.55, look: [0, -0.1], hands: [[-230, -380], [230, -380]], noGroundShadow: true, bounce: 0 }));
  if (land >= 1) for (let i = 0; i < 8; i++) sparkle(ctx, 540 + Math.cos(i) * 300, 1600 - Math.abs(Math.sin(i * 2)) * 200, 16, '#fff6c0', 1 - seg(gt, 11.4, 12.4));
});

// ======================= SCENA 2 · CROMÌA (12.8 – 20.4)
shot(12.8, 15.4, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.06), 540 + lt * 30, 1000, 0, 0, gt);
  world(ctx, gt, { px: lt * 0.12 - 0.15, tower: [560, 900, 0.18, 1] });
  // ponte di luce tra le isole
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.lineWidth = 16; ctx.strokeStyle = '#fff1a0'; ctx.beginPath(); ctx.moveTo(140, 520); ctx.quadraticCurveTo(560, 330, 980, 430); ctx.stroke(); ctx.restore();
  puff(ctx, 540, 1830, 1.6, '#ffffff', 1, 4);
  drawLeo(ctx, 540, 1800, 0.55, leo(gt, { back: true, mouth: 0, hands: [[-170, -200], [170, -200]], noGroundShadow: true }));
});
shot(15.4, 17.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.06), 540, 1050, 0, 0, gt);
  world(ctx, gt, { px: 0.05 });
  puff(ctx, 540, 1900, 1.9, '#ffffff', 1, 4);
  const hk = smooth(seg(gt, 16.3, 16.75));
  const surprise = seg(gt, 15.9, 16.2) > 0 && gt < 16.9;
  drawLeo(ctx, 540, 1880, 0.95, leo(gt, { expr: surprise ? 'shock' : 'happy', mouth: surprise ? 0.2 : 0.4, look: [0.4, -0.2], hands: [[-150, -172], [lerp(150, 120, hk), lerp(-172, -560, hk * 0.8)]], noGroundShadow: true, extra: hoodUp(hk) }));
  // Fiocco arriva in faccia e tira il cappuccio
  const fin = easeOut(seg(gt, 15.4, 16.0));
  const fx = lerp(1250, 700, fin) + hk * -120, fy = lerp(700, 980, fin) + hk * -90;
  fiocco(ctx, fx, fy, 1.15, gt, fio(gt, { look: [-0.8, 0.3], laugh: gt > 16.6 ? 1 : 0, flip: true }));
});
shot(17.8, 20.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.06), 540, 1050, 0, 0, gt);
  world(ctx, gt, { px: 0.1 });
  puff(ctx, 540, 1900, 1.9, '#ffffff', 1, 4);
  const hk = 1 - smooth(seg(gt, 18.0, 18.6));
  const lau = 0.5 + 0.3 * Math.abs(Math.sin(gt * 9));
  drawLeo(ctx, 540, 1880, 0.95, leo(gt, { expr: 'happy', mouth: lau, blink: 0.9, look: [0.3, -0.3], headTilt: Math.sin(gt * 6) * 0.04, hands: [[-150, -172], [lerp(150, 120, hk), lerp(-172, -560, hk * 0.8)]], noGroundShadow: true, extra: hoodUp(hk) }));
  const a = (gt - 17.8) * 2.4;
  fiocco(ctx, 540 + Math.cos(a) * 330, 900 + Math.sin(a) * 110, 1.0, gt, fio(gt, { laugh: 1, flip: Math.sin(a) > 0 }));
});

// ======================= SCENA 3 · IL POTERE (20.4 – 29.4)
function branch(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, blob([[-900, -10], [300, -26], [320, 14], [-900, 30]], 0.2), '#b8794a', '#8f5a34', 0, 8, 6);
  for (const [lx, ly, c] of [[-500, -40, COL.green], [-200, -50, COL.pink], [220, -46, COL.green]]) tone(ctx, ellipse(lx, ly, 70, 30, -0.4), c, '#3da86a', 0, 6, 5);
  ctx.restore();
}
shot(20.4, 22.9, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.07), 600, 1050, 0, 0, gt);
  world(ctx, gt, { px: -0.1 });
  branch(ctx, 820, 1180, 1.0);
  const land = easeOut(seg(gt, 20.4, 21.2));
  orsolo(ctx, lerp(1100, 760, land), lerp(600, 1170, land), 1.05, gt, ors(gt, { wing: 1 - smooth(seg(gt, 21.0, 21.5)), look: [-0.6, 0.4], point: smooth(seg(gt, 21.6, 22.0)) * 0.7 }));
  drawLeo(ctx, 240, 2160, 0.8, leo(gt, { back: true, mouth: 0, noGroundShadow: true }));
});
// Leo indica l'aria: la linea di luce disegna un ponte
const BR3 = [[360, 1290], [470, 1200], [620, 1160], [770, 1170], [890, 1230]];
shot(22.9, 25.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.0, 0.05), 540, 1150, 0, 0, gt);
  sky(ctx, gt, { px: 0.05 });
  island(ctx, 980, 600, 0.4, COL.orange, gt, { trees: [[0, 1, COL.yellow]], seed: 2 });
  island(ctx, 1000, 1330, 0.6, COL.pink, gt, { trees: [[-60, 1, COL.purple], [90, 0.9]], seed: 6, fall: 100 });
  island(ctx, 140, 1450, 0.85, COL.green, gt, { trees: [[-150, 1], [-60, 0.9, COL.pink]], seed: 5 });
  cloudSea(ctx, 1700, gt);
  const up = smooth(seg(gt, 22.95, 23.3)), hand = [lerp(150, 230, up), lerp(-172, -520, up)];
  const sc = 0.62, lx = 230, ly = 1440;
  const k = seg(gt, 23.3, 24.6);
  // la linea parte dal dito
  const tip = tipW(lx, ly, sc, hand);
  const pts = [tip, ...BR3.slice(1)];
  const solid = smooth(seg(gt, 24.6, 25.0));
  if (solid > 0) { const p = new Path2D(); p.moveTo(BR3[0][0], BR3[0][1]); BR3.slice(1).forEach(q => p.lineTo(q[0], q[1])); for (let i = BR3.length - 1; i >= 0; i--) p.lineTo(BR3[i][0], BR3[i][1] + 34); p.closePath(); lightSolid(ctx, p, gt, solid); for (let i = 0; i < 8; i++) { const q = BR3[0], r = BR3[BR3.length - 1]; const x = lerp(q[0], r[0], (i + 0.5) / 8); line(ctx, [[x, 1170 + Math.abs(x - 625) * 0.25], [x, 1205 + Math.abs(x - 625) * 0.25]], 5, 'rgba(255,246,196,0.8)'); } }
  lightTrail(ctx, pts, k, gt, 1 - solid * 0.7);
  drawLeo(ctx, lx, ly, sc, leo(gt, { expr: k > 0.95 ? 'happy' : 'determined', mouth: k > 0.95 ? 0.5 : 0, look: [0.7, -0.6], turn: 0.3, armsFront: true, hands: [[-150, -172], hand], extra: fingerX(hand, 1, up * (1 - solid), gt), noGroundShadow: true }));
  fiocco(ctx, 420, 1000, 0.6, gt, fio(gt, { look: [0.8, 0.2], mouth: solid * 0.6 }));
});
shot(25.8, 27.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.0, 0.06), 600, 1000, 0, 0, gt);
  world(ctx, gt, { px: -0.2 });
  branch(ctx, 820, 1460, 1.5);
  orsolo(ctx, 640, 1450, 1.75, gt, ors(gt, { look: [-0.3, 0.3], point: 0.5 + 0.2 * Math.sin(gt * 3), brow: 0.6 }));
});
shot(27.7, 29.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.7, 1.08, 0.05), 600, 1200, 0, 0, gt);
  sky(ctx, gt, { px: 0.05 });
  island(ctx, 1000, 1330, 0.6, COL.pink, gt, { trees: [[-60, 1, COL.purple], [90, 0.9]], seed: 6, fall: 100 });
  island(ctx, 140, 1450, 0.85, COL.green, gt, { trees: [[-150, 1], [-60, 0.9, COL.pink]], seed: 5 });
  cloudSea(ctx, 1700, gt);
  const fade = 1 - smooth(seg(gt, 28.5, 29.0));
  const p = new Path2D(); p.moveTo(BR3[0][0], BR3[0][1]); BR3.slice(1).forEach(q => p.lineTo(q[0], q[1])); for (let i = BR3.length - 1; i >= 0; i--) p.lineTo(BR3[i][0], BR3[i][1] + 34); p.closePath();
  lightSolid(ctx, p, gt, fade, gt > 28.0 ? 1 : 0);
  if (fade < 1 && fade > 0) for (let i = 0; i < 10; i++) sparkle(ctx, 380 + i * 52, 1200 + Math.sin(i) * 40 - (1 - fade) * 80, 14, '#fff1a0', fade);
  drawLeo(ctx, 230, 1440, 0.62, leo(gt, { expr: fade < 0.5 ? 'worry' : 'happy', mouth: fade < 0.5 ? 0.3 : 0, look: [0.7, -0.3], turn: 0.3, noGroundShadow: true }));
});

// ======================= SCENA 4 · IL GRIGIO ARRIVA (29.4 – 36.3) · barra → 70%
shot(29.4, 31.6, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.05), 540, 1050, 0, 0, gt);
  const fx = lerp(-700, 1200, easeInOut(seg(gt, 29.4, 31.6)));
  const gp = smooth((fx - 600) / 400), gg2 = smooth((fx - 0) / 400);
  world(ctx, gt, { g: smooth(seg(gt, 29.6, 31.6)) * 0.45, gi: { pink: gp, green: gg2, purple: smooth((fx - 400) / 400) }, px: 0 });
  fogBank(ctx, fx, 1050, 1.6, gt, 0.92, 2);
  fogBank(ctx, fx - 500, 1300, 1.4, gt, 0.85, 7);
});
shot(31.6, 33.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.0, 0.06), 540, 1150, 0, 0, gt);
  world(ctx, gt, { g: 0.6, gi: { pink: 1, green: 1, purple: 1 }, noMid: true });
  island(ctx, 540, 1500, 1.5, COL.blue, gt, { g: 0.2, seed: 9, flowers: true });
  fogBank(ctx, -200 + lt * 120, 1150, 1.3, gt, 0.9, 4);
  for (let i = 0; i < 5; i++) { const ph = gt * 1.6 + i * 0.37; critter(ctx, ((lt * 380 + i * 170) % 1300) - 100, 1480 + (i % 2) * 30, 0.8, [COL.pink, COL.green, COL.orange, COL.purple, COL.yellow][i], gt, { run: ph, scared: true }); }
  // Fiocco si nasconde nel cappuccio di Leo
  const hide = smooth(seg(gt, 32.6, 33.2));
  const LX = 640, LY = 1520, S = 0.78;
  fiocco(ctx, lerp(380, LX + 120 * S, hide), lerp(1000, LY - 470 * S, hide), lerp(0.7, 0.55, hide), gt, fio(gt, { look: [-0.6, 0.2], wing: hide < 1 ? 34 : 22 }));
  drawLeo(ctx, LX, LY, S, leo(gt, { expr: 'worry', mouth: 0, look: [-0.8, 0], turn: -0.3, flip: false, noGroundShadow: true }));
  gw(ctx, 0.4);
});
shot(33.6, 36.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.1, 0.12), 560, 900, 0, 0, gt);
  world(ctx, gt, { g: 0.9, tower: [560, 1450, 0.6, 1], noMid: true, seaY: 1650 });
  fogBank(ctx, 60, 1450, 1.2, gt, 0.7, 11); fogBank(ctx, 1100, 1400, 1.2, gt, 0.7, 13);
  gw(ctx, 0.5); sunAgain(ctx, 560, 1450, 0.6, gt);
});

// ======================= SCENA 5 · SOLO DUE MODI (36.3 – 46.8) · barra → 55%
/** illustrazioni del libro: A = Leo dona il giallo della felpa alla Torre · B = la Torre divide la luce con la Nebbia */
function pageA(c, gt, px, py, pw, ph) {
  c.save(); c.translate(px + pw / 2, py + ph * 0.55);
  c.save(); c.scale(0.42, 0.42); sunTower(c, 200, 600, 0.75, gt, { lit: 1 }); c.restore();
  drawLeo(c, -120, 230, 0.32, { t: gt, kid: 'leoGrey', expr: 'happy', look: [0.6, -0.4], turn: 0.3, armsFront: true, hands: [[-150, -172], [230, -480]], noGroundShadow: true });
  lightTrail(c, [[-30, 70], [20, -60], [70, -170], [84, -300]], 1, gt, 0.9);
  c.restore();
  E.txt(c, 'A', px + 52, py + 70, { size: 70, fill: YEL, lw: 10 });
}
function pageB(c, gt, px, py, pw, ph) {
  c.save(); c.translate(px + pw / 2, py + ph * 0.55);
  c.save(); c.scale(0.42, 0.42); sunTower(c, -230, 600, 0.75, gt, { lit: 0.8 }); c.restore();
  nebbio(c, 110, -80, 0.32, gt, { smile: 1, colK: 0.85, col: '#7fd8ff' });
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineWidth = 14; c.strokeStyle = 'rgba(255,220,90,0.8)'; c.beginPath(); c.moveTo(-96, -200); c.quadraticCurveTo(0, -260, 60, -120); c.stroke(); c.restore();
  c.restore();
  E.txt(c, 'B', px + pw - 52, py + 70, { size: 70, fill: BLU, lw: 10 });
}
const pages = (gt) => (c, side, px, py, pw, ph) => (side === 'L' ? pageA : pageB)(c, gt, px, py, pw, ph);
shot(36.3, 38.8, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 1150, 0, 0, gt);
  world(ctx, gt, { g: 0.5, gi: { pink: 1, green: 1, purple: 1 } });
  island(ctx, 540, 1640, 1.6, COL.blue, gt, { g: 0.25, seed: 9 });
  tone(ctx, rrect(560, 1380, 300, 240, 30), '#b8794a', '#8f5a34', 0, -10, 6);
  const op = easeOut(seg(gt, 36.8, 37.6));
  ctx.save(); ctx.translate(710, 1380); ctx.scale(lerp(0.2, 0.32, op), 0.32); book(ctx, 0, 0, 1, gt, pages(gt)); ctx.restore();
  orsolo(ctx, 870, 1380, 0.9, gt, ors(gt, { look: [-0.7, 0.3], point: 0.6 }));
  const LX = 280, LY = 1680;
  drawLeo(ctx, LX, LY, 0.66, leo(gt, { expr: 'worry', mouth: 0, look: [0.8, 0.1], turn: 0.35, noGroundShadow: true }));
  fiocco(ctx, LX + 120 * 0.66, LY - 470 * 0.66, 0.45, gt, fio(gt, { look: [0.7, 0.2] }));
  gw(ctx, 0.3);
});
shot(38.8, 41.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.05), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#4a3a5a'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); glow(ctx, 540, 900, 900, 'rgba(255,220,150,0.35)');
  book(ctx, 540, 960, 0.92, gt, pages(gt));
});
shot(41.2, 43.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.75, 0.07), 540 - 0.92 * 265, 960, 0, 0, gt);
  ctx.fillStyle = '#4a3a5a'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  book(ctx, 540, 960, 0.92, gt, pages(gt), { hiL: smooth(seg(gt, 41.4, 41.9)) });
});
shot(43.9, 46.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.75, 0.07), 540 + 0.92 * 265, 960, 0, 0, gt);
  ctx.fillStyle = '#4a3a5a'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  book(ctx, 540, 960, 0.92, gt, pages(gt), { hiR: smooth(seg(gt, 44.6, 45.1)) });
});

// ======================= SCENA 6 · CORRI! (46.8 – 56.6) · barra → 40%
shot(46.8, 49.0, 'slide', (ctx, gt, lt) => {
  const cx = 540 + lt * 260;
  cam(ctx, 1.0, cx, 1100, 0, 0.12, gt);
  ctx.save(); ctx.translate(lt * 200, 0); sky(ctx, gt, { g: 0.55, px: lt * 0.3 }); ctx.restore();
  fogBank(ctx, cx - 650 + Math.sin(gt) * 30, 1250, 1.3, gt, 0.85, 3);
  const leoX = 420 + lt * 330;
  crystalBridge(ctx, -400, 1420, 1900, 1380, gt, { g: 0.35, n: 22, sag: 0.02, fall: (i) => { const bx = lerp(-400, 1900, (i + 0.5) / 22); const d = leoX - 260 - bx; return d > 0 ? d * d * 0.01 : 0; } });
  drawLeo(ctx, leoX, 1395, 0.6, leo(gt, { expr: 'determined', mouth: 0.35, walk: gt * 2.2, lean: 0.12, look: [1, 0], turn: 0.5, hands: [[-170 + Math.sin(gt * 13.8) * 60, -230], [170 - Math.sin(gt * 13.8) * 60, -230]], noGroundShadow: true }));
  fiocco(ctx, leoX + 230, 1050 + Math.sin(gt * 6) * 20, 0.6, gt, fio(gt, { look: [1, 0], wing: 36 }));
});
const STAIRS = [[520, 1400], [600, 1400], [600, 1320], [680, 1320], [680, 1240], [760, 1240], [760, 1160], [840, 1160], [840, 1080], [940, 1080]];
shot(49.0, 51.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 0.95, 0.05), 620, 1150, 0, 0.05, gt);
  sky(ctx, gt, { g: 0.55 });
  island(ctx, 1120, 1120, 0.8, COL.blue, gt, { g: 0.3, seed: 3, trees: [[-40, 1, COL.yellow]] });
  crystalBridge(ctx, -300, 1430, 520, 1420, gt, { g: 0.35, n: 8, sag: 0.01 });
  fogBank(ctx, 0, 1300, 1.1, gt, 0.7, 5);
  const up = smooth(seg(gt, 49.1, 49.4)), hand = [lerp(150, 230, up), lerp(-172, -440, up)];
  const k = seg(gt, 49.4, 50.3), solid = smooth(seg(gt, 50.3, 50.6));
  const climb = seg(gt, 50.6, 51.3);
  const lx = climb > 0 ? lerp(470, 760, climb) : 470, ly = climb > 0 ? lerp(1420, 1240, climb) : 1420;
  if (solid > 0) { const p = new Path2D(); p.moveTo(STAIRS[0][0], STAIRS[0][1]); STAIRS.slice(1).forEach(q => p.lineTo(q[0], q[1])); p.lineTo(940, 1110); p.lineTo(520, 1430); p.closePath(); lightSolid(ctx, p, gt, solid); }
  const tip = tipW(lx, ly, 0.55, hand);
  if (climb <= 0) lightTrail(ctx, [tip, ...STAIRS], k, gt, 1 - solid * 0.8);
  drawLeo(ctx, lx, ly, 0.55, leo(gt, { expr: 'determined', mouth: 0, look: [0.8, -0.5], turn: 0.4, walk: climb > 0 ? gt * 2.4 : NaN, armsFront: climb <= 0, hands: climb > 0 ? undefined : [[-150, -172], hand], extra: climb > 0 ? null : fingerX(hand, 1, up * (1 - solid), gt), noGroundShadow: true }));
  fiocco(ctx, lx - 160, ly - 480, 0.5, gt, fio(gt, { look: [0.8, -0.2] }));
});
shot(51.3, 53.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.05), 540, 1150, 0, 0.05 + 0.25 * pulse(gt, 52.4, 0.8), gt);
  sky(ctx, gt, { g: 0.6 });
  island(ctx, 360, 1560, 1.3, COL.blue, gt, { g: 0.35, seed: 3, trees: [[-160, 1, COL.yellow]] });
  // folata di nebbia da destra
  const gx = lerp(1600, 820, easeIn(seg(gt, 51.6, 52.4))) + seg(gt, 52.4, 53.9) * 40;
  const up = smooth(seg(gt, 51.5, 51.75)), hand = [lerp(150, 250, up), lerp(-172, -330, up)];
  const k = seg(gt, 51.75, 52.25), sh = smooth(seg(gt, 52.25, 52.45));
  const lx = 420, ly = 1500, sc = 0.7;
  const cx = 700, cy = 1170, R0 = 300;
  const arc = []; for (let i = 0; i <= 16; i++) { const a = -1.25 + i / 16 * 2.5; arc.push([cx + Math.cos(a) * R0 * 0.55, cy + Math.sin(a) * R0]); }
  // la nebbia si divide contro lo scudo
  const split = seg(gt, 52.4, 53.9);
  fogBank(ctx, Math.max(gx, 980) + 120, 1170 - split * 300, 0.7, gt, 0.9, 6);
  fogBank(ctx, Math.max(gx, 980) + 120, 1170 + split * 300, 0.7, gt, 0.9, 8);
  if (sh > 0) { const p = new Path2D(); arc.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); for (let i = arc.length - 1; i >= 0; i--) { const q = arc[i]; p.lineTo(q[0] - 46, q[1]); } p.closePath(); lightSolid(ctx, p, gt, sh); if (pulse(gt, 52.4, 0.5) > 0) glow(ctx, 760, 1170, 420, 'rgba(255,230,120,0.9)', pulse(gt, 52.4, 0.5)); }
  lightTrail(ctx, [tipW(lx, ly, sc, hand), ...arc], k, gt, 1 - sh * 0.8);
  drawLeo(ctx, lx, ly, sc, leo(gt, { expr: 'determined', mouth: 0, look: [0.9, -0.2], turn: 0.4, lean: -0.06 * split, armsFront: true, hands: [[-150, -172], hand], extra: fingerX(hand, 1, up * (1 - sh), gt), noGroundShadow: true }));
  fiocco(ctx, lx - 170, ly - 470, 0.5, gt, fio(gt, { look: [0.9, 0], squash: -0.05 }));
});
shot(53.9, 56.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.0, 0.15), 540, 1060, 0, 0, gt);
  sky(ctx, gt, { g: 0.5 });
  island(ctx, 1000, 900, 0.6, COL.purple, gt, { g: 0.6, seed: 2 });
  fogBank(ctx, 1200, 1200, 1.0, gt, 0.6, 9);
  const pant = Math.abs(Math.sin(gt * 7));
  drawLeo(ctx, 540, 1960, 1.4, leo(gt, { expr: 'happy', mouth: 0.25 + 0.3 * pant, look: [0, 0.05], noGroundShadow: true, bounce: pant * 8, extra: sweatX(1, gt) }));
  fiocco(ctx, 820, 1200, 0.75, gt, fio(gt, { look: [-0.7, 0.1], mouth: 0.3 }));
});

// ======================= SCENA 7 · LA TORRE (56.6 – 66.4) · barra → 25%
const topBg = (ctx, gt, g = 0.75) => { sky(ctx, gt, { g, top: '#6a7ab8', mid: '#a8a0c8', bot: '#c8c0d8' }); cloudSea(ctx, 1650, gt, 0.9); };
shot(56.6, 59.0, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.06), 540, 1150, 0, 0, gt);
  topBg(ctx, gt);
  towerTop(ctx, 540, 1480, 0.9, gt, { lit: 0.45, shake: 0.4, g: 0.3 });
  const arr = easeOut(seg(gt, 56.6, 57.6));
  drawLeo(ctx, lerp(-60, 230, arr), 1640, 0.62, leo(gt, { expr: 'worry', mouth: 0.2, look: [0.7, -0.6], turn: 0.4, walk: arr < 1 ? gt * 2 : NaN, noGroundShadow: true }));
  fiocco(ctx, lerp(-60, 230, arr) + 75, 1640 - 290, 0.4, gt, fio(gt, { look: [0.7, -0.4] }));
});
shot(59.0, 61.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.1), 540, 960, 0, 0.1, gt);
  topBg(ctx, gt, 0.85);
  towerTop(ctx, 540, 1560, 1.9, gt, { lit: 0.35, shake: 1, flicker: 1, g: 0.3, r: 150 });
});
shot(61.4, 64.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 0.9, 0.05), 540, 1050, 0, 0, gt);
  topBg(ctx, gt, 0.85);
  const rise = easeOut(seg(gt, 61.4, 63.2));
  nebbio(ctx, 540, lerp(1500, 760, rise), 1.45, gt, neb(gt, { down: 0.3, look: [0, 0.5] }));
  towerTop(ctx, 540, 1560, 0.95, gt, { lit: 0.35, shake: 0.6, flicker: 1, g: 0.3 });
});
shot(64.0, 66.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.05), 540, 1150, 0, 0, gt);
  topBg(ctx, gt, 0.85);
  nebbio(ctx, 620, 600, 1.25, gt, neb(gt, { down: 0.5, look: [-0.4, 0.8] }));
  towerTop(ctx, 760, 1500, 0.7, gt, { lit: 0.33, shake: 0.6, flicker: 1, g: 0.3 });
  drawLeo(ctx, 330, 1700, 0.62, leo(gt, { back: true, mouth: 0, noGroundShadow: true }));
  fiocco(ctx, 330 + 80, 1700 - 360, 0.38, gt, fio(gt, { look: [0.5, -0.8] }));
});

// ======================= SCENA 8 · NON È CATTIVA (66.4 – 76.4) · barra → 15%
shot(66.4, 69.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.0, 0.07), 540, 900, 0, 0, gt);
  topBg(ctx, gt, 0.9);
  nebbio(ctx, 540, 860, 1.8, gt, neb(gt, { down: smooth(seg(gt, 66.6, 68.4)) * 0.8, look: [0, 0.6] }));
});
shot(69.2, 72.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.35, 0.06), 540, 860, 0, 0, gt);
  topBg(ctx, gt, 0.9);
  nebbio(ctx, 540, 900, 1.8, gt, neb(gt, { down: 0.9, look: [0, 0.8] }));
  // una lacrima grigia
  const d = seg(gt, 70.8, 72.2); if (d > 0) { ctx.save(); ctx.globalAlpha = 1 - d * 0.5; flat(ctx, blob([[540 + 200, 960 + d * 180], [540 + 216, 1000 + d * 180], [540 + 200, 1018 + d * 180], [540 + 184, 1000 + d * 180]], 0.7), '#d8dde8', 4, '#5a6072'); ctx.restore(); }
});
shot(72.3, 74.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.1, 1.0, 0.06), 540, 1000, 0, 0, gt);
  topBg(ctx, gt, 0.85);
  nebbio(ctx, 700, 500, 0.9, gt, neb(gt, { down: 0.9, a: 0.85 }));
  const dn = smooth(seg(gt, 72.5, 73.4)), hand = [lerp(250, 150, dn), lerp(-430, -172, dn)];
  drawLeo(ctx, 480, 1900, 1.3, leo(gt, { expr: dn > 0.5 ? 'neutral' : 'determined', mouth: 0, look: [0.4, -0.5 + dn * 0.2], turn: 0.2, armsFront: true, hands: [[-150, -172], hand], extra: dn < 0.6 ? fingerX(hand, 1, 0.5 * (1 - dn), gt) : null, noGroundShadow: true }));
});
shot(74.4, 76.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.0, 0.06), 540, 1100, 0, 0, gt);
  topBg(ctx, gt, 0.85);
  towerTop(ctx, 820, 1380, 0.55, gt, { lit: 0.28, shake: 0.6, flicker: 1, g: 0.3 });
  const LX = 560, LY = 1640, S = 0.72;
  drawLeo(ctx, LX, LY, S, leo(gt, { expr: 'neutral', mouth: 0, look: [-0.6, 0.5], turn: -0.2, hands: [[-215, -330], [150, -172]], noGroundShadow: true }));
  // Fiocco stringe la mano di Leo con la sua aluccia
  const hx = LX - 215 * S, hy = LY - 330 * S;
  fiocco(ctx, hx - 70, hy - 20 + Math.sin(gt * 3) * 6, 0.85, gt, fio(gt, { look: [0.6, -0.6], wing: 6, mouth: 0.25 }));
  ctx.fillStyle = '#ffffff'; ctx.lineWidth = 5; ctx.strokeStyle = '#6a7fa8'; const wp = ellipse(hx - 8, hy, 34, 22, 0.3); ctx.fill(wp); ctx.stroke(wp);
  sparkle(ctx, hx - 10, hy - 60, 16, '#ffffff', 0.7);
});

// ======================= SCENA 9 · 3% (76.4 – 79.9)
shot(76.4, 78.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.0, 0.14), 540, 900, 0, 0.35, gt);
  topBg(ctx, gt, 0.92);
  towerTop(ctx, 540, 1560, 1.9, gt, { lit: 0.16, shake: 2.2, flicker: 1, g: 0.35, r: 150, cracks: 1 });
  tint(ctx, `rgba(255,40,60,${0.1 + 0.08 * Math.sin(gt * 9)})`);
});
shot(78.2, 79.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.7, 1.0, 0.12), 540, 960, 0, 0, gt);
  topBg(ctx, gt, 0.9);
  const hand = [210, -470];
  drawLeo(ctx, 470, 1960, 1.4, leo(gt, { expr: 'determined', mouth: 0, look: [0.4, -0.3], turn: 0.15, armsFront: true, hands: [[-150, -172], hand], extra: fingerX(hand, 1, 0.6 + 0.4 * Math.sin(gt * 8), gt), noGroundShadow: true }));
});

// ======================= SCENA 10 · SCEGLI (79.9 – 90) · 1 s di silenzio, poi Leo guarda in camera
shot(79.9, SPLIT, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, SPLIT - 79.9, 1.0, 0.08), 540, 1000, 0, 0, gt);
  topBg(ctx, gt, 0.9);
  nebbio(ctx, 860, 640, 0.75, gt, neb(gt, { down: 0.8, a: 0.8 }));
  towerTop(ctx, 250, 1250, 0.5, gt, { lit: 0.16, shake: 1.5, flicker: 1, g: 0.35 });
  drawLeo(ctx, 540, 1960, 1.4, leo(gt, { expr: gt < 80.9 ? 'neutral' : 'determined', look: [0, 0], noGroundShadow: true }));
});
// pannelli della scelta (mini-scene: mondo 1080x1800 a scala 0.5 dentro il pannello)
const mini = (c, x, y, w, fn) => { c.save(); c.translate(x + w / 2 - 270, y + 30); c.scale(0.5, 0.5); fn(); c.restore(); };
E.choiceShot(SPLIT, {
  top: 300, h: 900, finalY: 1600, abAt: 87.1, commentsAt: 88.0, finalAt: FINAL,
  A: { label: 'IL MIO COLORE', panel: (c, gt, x, y, w, h) => mini(c, x, y, w, () => {
    world(c, gt, { px: 0, seaY: 1500 });
    sunTower(c, 780, 1720, 0.55, gt, { lit: 1 });
    const hand = [230, -480], tip = tipW(300, 1760, 0.95, hand);
    lightTrail(c, [tip, [560, 1240], [700, 1150], [770, 1130]], 1, gt, 0.85);
    drawLeo(c, 300, 1760, 0.95, { t: gt, kid: 'leoGrey', expr: 'happy', mouth: 0, blink: blinkAt(gt, 7), look: [0.6, -0.4], turn: 0.3, armsFront: true, hands: [[-150, -172], hand], extra: fingerX(hand, 1, 0, gt), noGroundShadow: true });
    fiocco(c, 130, 1050, 0.7, gt, { look: [0.6, 0], laugh: 1 });
  }) },
  B: { label: 'UN COLORE\nPER NEBBIO', panel: (c, gt, x, y, w, h) => mini(c, x, y, w, () => {
    world(c, gt, { px: 0, seaY: 1500 });
    tint(c, 'rgba(255,140,90,0.10)');
    nebbio(c, 780, 1180, 0.55, gt, { smile: 1, colK: 0.85, col: '#7fd8ff', blink: blinkAt(gt, 53) });
    sunSphere(c, 300, 1010, 105, gt, 1);
    lightTrail(c, Array.from({ length: 25 }, (_, i) => [300 + Math.cos(i / 24 * TAU) * 140, 1010 + Math.sin(i / 24 * TAU) * 140]), 1, gt, 0.9);
    const hand = [200, -500];
    drawLeo(c, 480, 1760, 0.95, { t: gt, expr: 'happy', mouth: 0, blink: blinkAt(gt, 7), look: [-0.3, -0.6], turn: -0.1, armsFront: true, hands: [[-150, -172], hand], extra: fingerX(hand, 1, 0.6, gt), noGroundShadow: true });
  }) },
});
