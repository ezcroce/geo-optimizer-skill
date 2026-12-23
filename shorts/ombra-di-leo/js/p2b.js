// L'OMBRA DI LEO — PARTE 2 · se vince B: "Il mondo delle ombre". Verticale 1080x1920, 24 fps.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeInOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow } from './draw.js';
import { drawLeo, drawOmbra, drawNonna, lantern, SHADOW } from './characters.js';
import { room, kitchen, garden, street, cloudS, drawWallClock, X0, X1, Y0, Y1, vgrad } from './backgrounds.js';
import { classroom, schoolDesk, schoolyard, shadowWorld, puddle } from './backgrounds2.js';
import { cup, nameCard, pen } from './props.js';
import { portal, whisper, shadowCat, shadowBird } from './props2.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL, BLU } from './engine.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 85.1;
export const meta = { DUR, FPS };
const E = createVideo({
  DUR, timeline: 'data/timeline_p2b.json', splitAt: 73.6, titleUntil: 2.5,
  title: [['AVETE SCELTO', 92, '#fff'], ['B: UN NOME', 124, BLU]],
  scenes: [
    { t: 0, label: 'HAI SCELTO B', time: '00:00', labelCol: BLU },
    { t: 8.7, label: 'SOLE PIENO', time: '16:00', icon: 'sun' },
    { t: 15.3, label: 'SENZA OMBRA', time: '08:00', icon: 'cloud' },
    { t: 19.9, label: "L'ALTRO MONDO", time: '02:00', icon: 'moon', labelCol: '#d8c4ff' },
    { t: 28.7, label: 'TOMMASO', time: '08:30', icon: 'cloud' },
    { t: 36.5, label: 'NON È LUI', time: '08:35', icon: 'cloud', labelCol: '#ff8a96' },
    { t: 41.9, label: "DOV'È TOMMASO?", time: '10:30', icon: 'cloud' },
    { t: 46.1, label: 'LA NONNA', time: '17:00', icon: 'cloud' },
    { t: 53.3, label: 'NERINO', time: '21:00', icon: 'moon', labelCol: BLU },
    { t: 59.5, label: 'MEZZANOTTE', time: '23:55', red: true },
    { t: 65.8, label: 'SCEGLI', time: '23:59', red: true, pulse: true, noChime: true },
  ],
});
export const CHIMES = E.CHIMES;
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, mouthAt, blinkAt, txt, tint, screen, blackSparks, mark } = E;

const KIDP = (kid, t, seed, o = {}) => ({ kid, t, blink: blinkAt(t, seed), ...o });
/** Nerino: l'ombra libera di Leo, con il cartellino del nome che brilla */
const nerinoCard = (gt, s = 0.5, x = 170, y = -330) => (c) => nameCard(c, x, y, s, 0.1, 'Nerino', 1, 0.5 + 0.3 * Math.sin(gt * 3));
/** finto Tommaso: sorriso fisso, niente battiti di ciglia, nessuna ombra */
const fakeTom = (gt, o = {}) => ({ kid: 'tommaso', t: gt, expr: 'happy', mouth: 0.55, blink: 0, look: [0, 0], noGroundShadow: true, ...o });

// ======================= SCENA 0 · HAI SCELTO B (0 – 8.7)
shot(0, 2.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.0, 0.1), 540, 960, 0, 0, gt);
  garden(ctx, gt, { moonX: 820, moonY: 420 });
  tint(ctx, 'rgba(10,5,40,0.35)');
  const k = seg(gt, 0.6, 2.2);
  nameCard(ctx, 540, 1180, 2.4, -0.05, 'Nerino', k, smooth(seg(gt, 1.9, 2.4)));
  if (k > 0 && k < 1) pen(ctx, 540 - 230 + k * 470, 1180 + 30 + Math.sin(k * 30) * 14, 1.3, 0.5);
});
shot(2.7, 5.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.1), 560, 1300, 0, 0, gt);
  garden(ctx, gt, { moonX: 860, moonY: 380 });
  const ph = easeInOut(seg(gt, 3.3, 4.9)), ox = 740 + ph * 340, oy = 1700 - ph * 1000;
  ctx.save(); ctx.globalAlpha = 1 - smooth(seg(gt, 4.5, 4.95));
  drawOmbra(ctx, ox, oy, 0.8 * (1 - ph * 0.5), { t: gt, walk: ph > 0 ? gt * 2.2 : NaN, turn: ph > 0 ? -0.4 : 0.4, flip: ph === 0, hands: [[-150, -172], [170, -560 + Math.sin(gt * 10) * 40]], extra: nerinoCard(gt, 0.5, -150, -200) }, { eyes: 1, smile: 1 });
  for (let i = 0; i < 6; i++) sparkle(ctx, ox - 50 - i * 40, oy + 30 + i * 60, 16, BLU, ph > 0 ? 1 - i / 6 : 0);
  ctx.restore();
  drawLeo(ctx, 370, 1700, 0.8, { t: gt, expr: 'happy', mouth: talk('leo', gt), blink: blinkAt(gt, 2), look: [0.7, -0.5 * ph], turn: 0.3, hands: [[-150, -172], [170, -560 + Math.sin(gt * 9) * 40]] });
});
shot(5.0, 8.7, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.7, 1.15, 0.12), 640, 1240, 0, 0, gt);
  street(ctx, gt, { cloudy: 1, px: 0.3 });
  const eyes = pulse(gt, 7.2, 0.7);
  drawLeo(ctx, 900, 1600, 0.5, fakeTom(gt, { shadowEyes: eyes, turn: -0.3 }));
  drawLeo(ctx, 440, 1800, 0.85, { t: gt, expr: gt > 4.8 ? 'worry' : 'neutral', mouth: talk('leo', gt), blink: blinkAt(gt, 3), look: [gt > 6.5 ? 0.8 : 0, 0], backpack: true, noGroundShadow: true });
});

// ======================= SCENA 1 · SOLE PIENO (8.7 – 15.3)
shot(8.7, 11.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.05), 540, 1250, 0, 0, gt);
  street(ctx, gt, { px: (gt - 8.7) * 0.25 });
  const w = (t) => ({ t, walk: t * 1.6, turn: 0.55, look: [0.6, 0], blink: blinkAt(t, 4), expr: 'happy' });
  drawOmbra(ctx, 540, 1700, 0.8, { ...w(gt), hands: [[-150, -172], [170, -560 + Math.sin(gt * 9) * 40]] }, { squashY: -0.36, skewX: 1.3, eyes: 0, alpha: 0.85 });
  drawLeo(ctx, 540, 1700, 0.8, { ...w(gt), noGroundShadow: true });
  mark(ctx, '!', 300, 1180, seg(gt, 9.9, 10.2), -0.15, BLU);
});
shot(11.0, 13.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.5, 0.08), 560, 1240, 0, 0, gt);
  street(ctx, gt, { px: 0.7 });
  const hi = smooth(seg(gt, 11.5, 11.9)), clap = pulse(gt, 11.9, 0.4);
  drawOmbra(ctx, 760, 1720, 0.85, { t: gt, turn: -0.4, flip: true, hands: [[-150, -172], [lerp(150, 220, hi), lerp(-172, -560, hi)]], extra: nerinoCard(gt, 0.45, -170, -230) }, { eyes: 1, smile: 1 });
  drawLeo(ctx, 360, 1720, 0.85, { t: gt, expr: 'happy', mouth: 0.35, blink: blinkAt(gt, 5), look: [0.8, -0.2], turn: 0.4, hands: [[-150, -172], [lerp(150, 230, hi), lerp(-172, -560, hi)]] });
  if (clap > 0) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; sparkle(ctx, 560 + Math.cos(a) * 110 * (1 + clap), 1240 + Math.sin(a) * 110 * (1 + clap), 26, YEL, clap); }
});
shot(13.4, 15.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.1, 0.06), 540, 1280, 0, 0, gt);
  street(ctx, gt, { px: 1.0, sunset: smooth(seg(gt, 13.4, 14.6)) });
  for (const [x, ph] of [[360, 0], [720, 0.5]]) {
    const b = -Math.abs(Math.sin(gt * 5 + ph * Math.PI)) * 70;
    if (x === 720) drawOmbra(ctx, x, 1720, 0.75, { t: gt, bounce: b, turn: -0.3, flip: true, hands: [[-170, -560], [170, -560]] }, { eyes: 1, smile: 1 });
    else drawLeo(ctx, x, 1720, 0.75, { t: gt, bounce: b, expr: 'happy', mouth: 0.4, blink: blinkAt(gt, 6), turn: 0.3, hands: [[-170, -560], [170, -560]] });
  }
});

// ======================= SCENA 2 · SENZA OMBRA (15.3 – 19.9) · giorno nuvoloso
shot(15.3, 17.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.05), 540, 1250, 0, 0, gt);
  street(ctx, gt, { cloudy: 1, px: (gt - 15.3) * 0.2 });
  drawLeo(ctx, 540, 1700, 0.8, { t: gt, walk: gt * 1.4, turn: 0.55, look: [0.6, 0.2], blink: blinkAt(gt, 7), expr: 'neutral', backpack: true, noGroundShadow: true });
});
shot(17.6, 19.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.55, 0.08), 540, 1420, 0, 0, gt);
  street(ctx, gt, { cloudy: 1, px: 0.5 });
  // dove dovrebbe esserci l'ombra: solo un contorno tratteggiato che svanisce
  const k = 0.5 + 0.5 * Math.sin(gt * 4);
  ctx.save(); ctx.globalAlpha = 0.22 * k; drawOmbra(ctx, 540, 1720, 0.85, { t: gt }, { squashY: -0.35, skewX: 0.3, eyes: 0, color: '#ffffff' }); ctx.restore();
  drawLeo(ctx, 540, 1720, 0.85, { t: gt, expr: 'worry', blink: blinkAt(gt, 8), look: [0, 0.9], headTilt: 0.12, backpack: true, noGroundShadow: true, hands: [[-150, -172], [150, -172]] });
  mark(ctx, '?', 830, 950, seg(gt, 18.3, 18.6));
});

// ======================= SCENA 3 · L'ALTRO MONDO (19.9 – 28.7) · il mondo delle ombre
const halo = (ctx, x, y, sc, gt) => glow(ctx, x, y - 560 * sc, 640 * sc, 'rgba(210,180,255,0.75)', 0.85 + 0.15 * Math.sin(gt * 3));
const citizens = (ctx, gt, k = 1) => {
  drawOmbra(ctx, 140 + ((gt * 40) % 300), 1620, 0.42, { kid: 'sofia', t: gt, walk: gt * 1.5, turn: 0.5 }, { eyes: 1, alpha: k });
  drawOmbra(ctx, 980 - ((gt * 30) % 260), 1600, 0.4, { kid: 'tommaso', t: gt, walk: gt * 1.3, turn: -0.5, flip: true }, { eyes: 1, alpha: k });
  shadowCat(ctx, 860, 1700, 0.4, gt, true);
  shadowBird(ctx, 200 + ((gt * 120) % 900), 800 + Math.sin(gt) * 60, 0.9, gt);
  shadowBird(ctx, 900 - ((gt * 90) % 800), 620 + Math.sin(gt * 1.3) * 50, 0.7, gt + 1);
};
shot(19.9, 23.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 1.02, 0.08), 540, 1220, 0, 0, gt);
  shadowWorld(ctx, gt, { px: (gt - 19.9) * 0.15 });
  citizens(ctx, gt);
  halo(ctx, 540, 1720, 0.72, gt);
  drawOmbra(ctx, 540, 1720, 0.72, { t: gt, turn: 0.1, hands: [[-150, -172], [170, -330]], extra: nerinoCard(gt) }, { eyes: 1, smile: 1, color: '#05030a' });
});
shot(23.4, 26.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.45, 0.08), 560, 1260, 0, 0, gt);
  shadowWorld(ctx, gt, { px: 0.6, moonX: 320, moonY: 560 });
  drawOmbra(ctx, 300, 1760, 0.6, { kid: 'marta', t: gt, turn: 0.4, hands: [[-150, -172], [170, -560 + Math.sin(gt * 9) * 40]] }, { eyes: 1, smile: 1 });
  shadowCat(ctx, 860, 1780, 0.55, gt, true);
  halo(ctx, 600, 1760, 0.75, gt);
  drawOmbra(ctx, 600, 1760, 0.75, { t: gt, turn: -0.2, hands: [[-150, -172], [170, -330]], extra: nerinoCard(gt, 0.55) }, { eyes: 1, smile: 1, color: '#05030a' });
  for (let i = 0; i < 6; i++) sparkle(ctx, 560 + Math.cos(i * 1.1 + gt) * 360, 1150 + Math.sin(i * 1.7) * 260, 20, '#d8c4ff', 0.5 + 0.5 * Math.sin(gt * 4 + i));
});
// le ombre sognano una vita tutta loro: una finestra rotonda sul nostro mondo
shot(26.0, 28.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.3, 0.1), 540, 1150, 0, 0, gt);
  shadowWorld(ctx, gt, { px: 0.9, moonX: 900, moonY: 300 });
  const wx = 600, wy = 980, r = 260;
  glow(ctx, wx, wy, 560, 'rgba(255,220,150,0.6)');
  ctx.save(); ctx.beginPath(); ctx.arc(wx, wy, r, 0, TAU); ctx.clip(); ctx.translate(wx, wy); ctx.scale(0.42, 0.42); ctx.translate(-540, -900); room(ctx, gt, { day: true, night: 0, noBed: true }); ctx.restore();
  ctx.lineWidth = 16; ctx.strokeStyle = '#e8dcff'; ctx.beginPath(); ctx.arc(wx, wy, r, 0, TAU); ctx.stroke();
  drawOmbra(ctx, 330, 1760, 0.85, { kid: 'sofia', t: gt, back: true, headTilt: 0.06, hands: [[-60, -560], [120, -600]] }, { eyes: 0 });
  for (let i = 0; i < 4; i++) { const k = (gt * 0.5 + i / 4) % 1; ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); txt(ctx, '♥', 280 + Math.sin(i * 2 + gt) * 60, 1100 - k * 300, { size: 60, fill: '#ff9ac0', lw: 6, shadow: false }); ctx.restore(); }
});

// ======================= SCENA 4 · TOMMASO (28.7 – 36.5) · aula, giorno nuvoloso
shot(28.7, 31.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.08), 560, 1280, 0, 0, gt);
  classroom(ctx, gt, { cloudy: true, clockH: 8, clockM: 30, noDesks: true });
  const k = easeOut(seg(gt, 29.2, 31.2)), x = lerp(1250, 720, k);
  drawLeo(ctx, x, 1640, 0.62, fakeTom(gt, { walk: k < 0.98 ? gt * 1.3 : NaN, turn: -0.35 }));
  drawLeo(ctx, 270, 1980, 1.0, { t: gt, expr: 'neutral', blink: blinkAt(gt, 9), look: [0.9, -0.2], turn: 0.4, hands: [[-150, -330], [150, -330]], armsFront: true, noGroundShadow: true });
  schoolDesk(ctx, 270, 1680, 1.1, 1);
});
shot(31.6, 34.2, 'cut', (ctx, gt, lt) => {
  const kick = pulse(gt, 33.45, 0.35);
  cam(ctx, push(lt, 2.6, 2.1, 0.12) + kick * 0.15, 540, 1120, 0, 0, gt);
  classroom(ctx, gt, { cloudy: true, clockH: 8, clockM: 31, noDesks: true });
  drawLeo(ctx, 540, 1800, 1.0, fakeTom(gt, { mouth: 0.6, headTilt: 0.04 * Math.sin(gt * 0.8) }));
  for (let i = 0; i < 4; i++) sparkle(ctx, 540 + Math.cos(i * 1.6 + gt) * 260, 1130 + Math.sin(i * 1.6 + gt) * 160, 18, '#ffffff', 0.4 * (0.5 + 0.5 * Math.sin(gt * 3 + i)));
});
shot(34.2, 36.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.35, 0.08), 600, 1300, 0, 0, gt);
  classroom(ctx, gt, { cloudy: true, clockH: 8, clockM: 33, noDesks: true });
  drawLeo(ctx, 420, 1640, 0.62, KIDP('sofia', gt * 2.5, 51, { t: gt, expr: 'happy', look: [0.6, 0] }));
  drawLeo(ctx, 800, 1640, 0.62, fakeTom(gt, { turn: -0.2 }));
  drawLeo(ctx, 270, 2040, 1.0, { t: gt, expr: 'worry', blink: blinkAt(gt, 10), look: [0.9, -0.3], turn: 0.4, back: false, hands: [[-150, -330], [150, -330]], armsFront: true, noGroundShadow: true });
  schoolDesk(ctx, 270, 1740, 1.1, 1);
  mark(ctx, '?', 470, 1330, seg(gt, 35.3, 35.6), -0.1);
});

// ======================= SCENA 5 · NON È LUI (36.5 – 41.9)
shot(36.5, 38.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 3.0, 0.1), 540, 1240, 0, 0, gt);
  classroom(ctx, gt, { cloudy: true, clockH: 8, clockM: 35, noDesks: true });
  const se = smooth(seg(gt, 38.0, 38.3)) * (1 - smooth(seg(gt, 38.6, 38.85)));
  drawLeo(ctx, 540, 1800, 1.0, fakeTom(gt, { mouth: lerp(0.6, 0, se), shadowEyes: se }));
});
shot(38.9, 41.9, 'flash', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.3, 0.08), 600, 1260, 0, 0.15 * pulse(gt, 39.4, 0.4), gt);
  classroom(ctx, gt, { cloudy: true, clockH: 8, clockM: 35, noDesks: true });
  const flick = [39.35, 39.75, 40.45].some(a => gt > a && gt < a + 0.18) || (gt > 40.9 && gt < 41.3);
  if (flick) drawOmbra(ctx, 780, 1700, 0.75, { kid: 'tommaso', t: gt }, { eyes: 1, smile: 1 });
  else drawLeo(ctx, 780, 1700, 0.75, fakeTom(gt, { shadowEyes: 0.15 }));
  drawLeo(ctx, 300, 1980, 1.0, { t: gt, expr: 'shock', mouth: 0.3, blink: 0, look: [0.9, -0.3], turn: 0.4, hands: [[-60, -330], [60, -330]], armsFront: true, noGroundShadow: true });
  schoolDesk(ctx, 300, 1680, 1.1, 1);
});

// ======================= SCENA 6 · DOV'È TOMMASO? (41.9 – 46.1) · la pozzanghera
const realTom = (gt) => (c) => {
  drawLeo(c, 540, 1500, 0.8, { kid: 'tommaso', t: gt, expr: 'worry', mouth: 0.2 + 0.2 * Math.sin(gt * 5), blink: blinkAt(gt, 52), look: [0, -0.6], hands: [[-200, -640 + Math.sin(gt * 6) * 20], [200, -640 + Math.sin(gt * 6 + 1) * 20]], armsFront: true, noGroundShadow: true });
};
shot(41.9, 43.9, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.2, 0.08), 540, 1380, 0, 0, gt);
  schoolyard(ctx, gt, { cloudy: true });
  puddle(ctx, 560, 1960, 300, 110, gt, (c) => { c.save(); c.translate(560, 1960); c.scale(0.2, 0.08); c.translate(-540, -1200); realTom(gt)(c); c.restore(); });
  drawLeo(ctx, 480, 1820, 0.85, { t: gt, expr: 'worry', blink: blinkAt(gt, 11), look: [0.2, 0.9], headTilt: 0.15, hands: [[-150, -172], [150, -172]], noGroundShadow: true });
});
shot(43.9, 46.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.08), 540, 960, 0, 0, gt);
  ctx.fillStyle = vgrad(ctx, 0, 1920, [[0, '#9a9aa8'], [1, '#7c7c8c']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  const R = rng(3); for (let i = 0; i < 300; i++) { ctx.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '40,40,60'},0.12)`; ctx.fill(circle(X0 + R() * (X1 - X0), Y0 + R() * (Y1 - Y0), 3 + R() * 6)); }
  puddle(ctx, 540, 1000, 470, 400, gt, (c) => { c.save(); c.translate(540, 1000); c.scale(0.85, 0.85); c.translate(-540, -1100); realTom(gt)(c); c.restore(); });
  // scarpe di Leo sul bordo
  for (const q of [-1, 1]) tone(ctx, ellipse(540 + q * 70, 1530, 60, 34), '#ffffff', '#d9d4e6', 0, -8, 6);
});

// ======================= SCENA 7 · LA NONNA (46.1 – 53.3)
function kitchenTable(ctx, y = 1540) {
  tone(ctx, rrect(-200, y, 1480, 60, 18), '#c9874f', '#a86a38', 0, -10, 6);
  tone(ctx, rrect(-160, y + 60, 1400, 500, 0), '#b8773f', '#9a5f2f', 0, 0, 6);
}
shot(46.1, 49.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.2), 540, 1240, 0, 0, gt);
  kitchen(ctx, gt, { clockH: 17, clockM: 0, sky: 'cloudy' });
  drawNonna(ctx, 770, 1800, 0.95, { t: gt, expr: 'neutral', mouth: talk('nonna', gt), blink: blinkAt(gt, 15), look: [-0.6, 0.1], turn: -0.3, armsFront: true, hands: [[-110, -470], [150, -320]], extra: (c) => lantern(c, -110, -480, 0.55, 0, gt) });
  drawLeo(ctx, 300, 1790, 0.85, { t: gt, expr: 'worry', blink: blinkAt(gt, 16), look: [0.7, 0], turn: 0.35, hands: [[-10, -300], [130, -300]], armsFront: true, noGroundShadow: true });
  kitchenTable(ctx, 1540);
  cup(ctx, 360, 1550, 0.75, gt);
});
shot(49.4, 53.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.9, 1.6, 0.1), 720, 1000, 0, 0, gt);
  kitchen(ctx, gt, { clockH: 17, clockM: 5, sky: 'cloudy' });
  drawNonna(ctx, 640, 1800, 0.95, { t: gt, expr: 'worry', mouth: talk('nonna', gt), blink: blinkAt(gt, 15), look: [0.6, -0.6], turn: 0.25, armsFront: true, hands: [[-150, -460], [150, -320]], extra: (c) => lantern(c, -150, -470, 0.55, 0, gt) });
  kitchenTable(ctx, 1540);
});

// ======================= SCENA 8 · NERINO (53.3 – 59.5) · cameretta al buio
shot(53.3, 55.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.2, 0.08), 600, 1260, 0, 0, gt);
  const appear = smooth(seg(gt, 53.9, 55.0));
  room(ctx, gt, { night: 0.9, lamp: -0.6, dark: 0.35, noBed: true, wallShadow: (c) => drawOmbra(c, 820, 1420, 1.0, { t: gt, turn: -0.2, extra: nerinoCard(gt, 0.5, -170, -320) }, { eyes: appear, smile: appear * 0.6, alpha: 0.4 + 0.6 * appear, color: '#05030a' }) });
  drawLeo(ctx, 360, 1760, 0.9, { t: gt, expr: appear > 0.3 ? 'shock' : 'worry', mouth: appear > 0.3 ? 0.25 : 0, blink: blinkAt(gt, 17), look: [0.9, -0.3], turn: 0.4, halfDark: 0.6, hands: [[-60, -330], [60, -330]], armsFront: true });
});
shot(55.6, 59.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.9, 1.9, 0.1), 560, 1060, 0, 0, gt);
  room(ctx, gt, { night: 0.9, lamp: -0.6, dark: 0.45, noBed: true });
  portal(ctx, 560, 1040, 330, 440, gt, smooth(seg(gt, 56.5, 57.3)));
  const reach = smooth(seg(gt, 56.4, 57.0));
  drawOmbra(ctx, 560, 1780, 1.0, { t: gt, turn: 0, headTilt: -0.05, hands: [[-150, -172], [lerp(150, 120, reach), lerp(-172, -520, reach)]], extra: nerinoCard(gt, 0.5, -170, -300) }, { eyes: 1, smile: 0.6, sad: 0.25, color: '#05030a' });
  whisper(ctx, 560, 1300, gt, mouthAt('ombra', gt) * 1.3, 1, '#d8c4ff');
});

// ======================= SCENA 9 · MEZZANOTTE (59.5 – 65.8)
shot(59.5, 62.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = vgrad(ctx, 0, 1920, [[0, '#3b3378'], [1, '#5a4a96']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  // finestra grande: la luna coperta dalle nuvole
  const wx = 540, wy = 860, ww = 760, wh = 900;
  ctx.save(); ctx.clip(rrect(wx - ww / 2, wy - wh / 2, ww, wh, 40));
  ctx.fillStyle = vgrad(ctx, wy - wh / 2, wy + wh / 2, [[0, '#141a48'], [1, '#2e2a6a']]); ctx.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
  glow(ctx, 600, 620, 300, 'rgba(220,220,255,0.35)'); ctx.fillStyle = '#e8e4d0'; ctx.fill(circle(600, 620, 110));
  for (let i = 0; i < 7; i++) cloudS(ctx, 120 + ((i * 190 + gt * 25) % 1100) - 150, 520 + (i % 3) * 170, 1.5, ['#5a5a80', '#6a6a90', '#4a4a70'][i % 3]);
  ctx.restore();
  ctx.lineWidth = 30; ctx.strokeStyle = '#8a7ab8'; ctx.stroke(rrect(wx - ww / 2, wy - wh / 2, ww, wh, 40)); line(ctx, [[wx, wy - wh / 2], [wx, wy + wh / 2]], 18, '#8a7ab8'); line(ctx, [[wx - ww / 2, wy], [wx + ww / 2, wy]], 18, '#8a7ab8');
  drawWallClock(ctx, 540, 1740, 110, 23, 55);
});
shot(62.4, 65.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.25, 0.08), 540, 1280, 0, 0, gt);
  room(ctx, gt, { night: 0.9, lamp: -0.4, dark: 0.3, noBed: true });
  portal(ctx, 860, 1060, 230, 320, gt, 1);
  drawLeo(ctx, 440, 1760, 0.9, { t: gt, expr: 'worry', blink: blinkAt(gt, 18), look: [gt < 64 ? 0.9 : -0.4, -0.2], turn: gt < 64 ? 0.4 : -0.1, hands: [[-190, -330], [150, -172]], armsFront: true, halfDark: 0.4, extra: (c) => lantern(c, -190, -330, 0.5, 0, gt) });
});

// ======================= SCENA 10 · SCEGLI (65.8 – 85.1)
shot(65.8, 73.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 7.8, 1.85, 0.12), 540, 1000, 0, 0, gt);
  room(ctx, gt, { night: 0.9, lamp: -0.4, dark: 0.25, noBed: true });
  portal(ctx, 880, 1000, 200, 290, gt, 1);
  drawLeo(ctx, 520, 1780, 1.0, { t: gt, expr: 'determined', mouth: talk('leo', gt), blink: blinkAt(gt, 20), look: [0, 0], hands: [[-190, -330], [150, -172]], armsFront: true, halfDark: 0.3, extra: (c) => lantern(c, -190, -330, 0.5, 0, gt) });
});
function panelShadows(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe38a'); g.addColorStop(1, '#ffb347'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.translate(x + w / 2, y + h * 0.62); ctx.rotate(gt * 0.15); for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -90); ctx.lineTo(900, 90); ctx.fill(); } ctx.restore();
  const fx = x + w / 2, fy = y + h - 120;
  portal(ctx, fx + 40, fy - 260, 170, 250, gt, 1);
  drawOmbra(ctx, fx + 95, fy, 0.5, { t: gt, turn: 0.5, flip: true, hands: [[-150, -330], [150, -172]] }, { eyes: 1, smile: 1, color: '#05030a' });
  drawLeo(ctx, fx - 70, fy, 0.5, { t: gt, expr: 'determined', blink: blinkAt(gt, 21), turn: 0.5, look: [0.8, 0], hands: [[-150, -172], [190, -330]], noGroundShadow: true });
  for (let i = 0; i < 5; i++) sparkle(ctx, x + 60 + i * 100, y + 430 + Math.sin(gt * 3 + i) * 30, 20, '#fff', 0.6 + 0.4 * Math.sin(gt * 5 + i));
}
function panelTrap(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2f7a'); g.addColorStop(0.55, '#4f8fe0'); g.addColorStop(1, '#9fe0ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const fx = x + w / 2, fy = y + h - 120;
  // cerchio di luce della lanterna: l'ombra-Tommaso resta intrappolata
  const pul = 0.85 + 0.15 * Math.sin(gt * 5);
  glow(ctx, fx + 60, fy - 20, 320, 'rgba(255,220,120,0.9)', pul);
  ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,240,170,0.95)'; ctx.beginPath(); ctx.ellipse(fx + 60, fy - 10, 170, 40, 0, 0, TAU); ctx.stroke(); ctx.restore();
  drawOmbra(ctx, fx + 60, fy - 10, 0.45, { kid: 'tommaso', t: gt, hands: [[-170, -560 + Math.sin(gt * 8) * 30], [170, -560 + Math.sin(gt * 8 + 1) * 30]] }, { eyes: 1 });
  lantern(ctx, fx + 60, fy - 400, 0.7, 1, gt);
  drawLeo(ctx, fx - 140, fy + 30, 0.5, { t: gt, expr: 'determined', blink: blinkAt(gt, 22), turn: 0.5, look: [0.8, -0.3], hands: [[-150, -172], [170, -330]], noGroundShadow: true });
}
E.choiceShot(73.6, { A: { label: 'NELLE OMBRE', panel: panelShadows }, B: { label: 'LA TRAPPOLA', panel: panelTrap }, abAt: 74.3, commentsAt: 75.3, finalAt: 78.0 });
