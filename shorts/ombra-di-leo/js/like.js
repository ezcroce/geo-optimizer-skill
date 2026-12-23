// LEO – IL RAGAZZO CHE DIVENTA PIÙ FORTE CON I LIKE · Episodio 1. Verticale 1080x1920, 24 fps, ~121 s.
// Fantasy/anime: Aetheria, il cristallo che non reagisce, la creatura d'ombra, il Sistema, i like che sbloccano i poteri, il nemico di livello 999.
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, rng, noise1, flat, ellipse, circle, rrect, blob, line, sparkle, glow } from './draw.js';
import { drawLeo, KIDS } from './characters.js';
import { vgrad } from './backgrounds.js';
import { beastEyes, sky, kingdom, castle, mountains, dragon, hall, crystal, cape, oldMage, forest, eyesInDark, beast, fireOrb, explosion, bolt, sparks, aura, purpleOrb, speedLines,
  hooded, panel, heart, commentIcon, followIcon, iconStream, bigCounter, CYAN, VIOLET, RED, GOLD } from './like_bg.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL } from './engine.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 120.8;
export const meta = { DUR, FPS };
const END = 117.0;

// giovani maghi di Aetheria (tuniche dei loro ordini)
Object.assign(KIDS, {
  ryo: { hair: 'short', pal: { skin: '#f6d0b0', skinS: '#e2aa88', hair: '#d8442e', hairS: '#a8301e', hood: '#e8503c', hoodS: '#b8382a', jeans: '#3a2a4a', jeansS: '#2a1e38', iris: '#8a3a20', stripe: '#e8503c' }, cape: ['#ff6a4a', '#c8402a'] },
  elara: { hair: 'bob', lash: true, pal: { skin: '#ffe2cc', skinS: '#f0bc9c', hair: '#f2d27a', hairS: '#c9a54e', hood: '#3c9bff', hoodS: '#2a74cc', jeans: '#2a3a6a', jeansS: '#1e2a50', iris: '#3a6ab8', stripe: '#3c9bff' }, cape: ['#4aa8ff', '#2a78d0'] },
  brann: { hair: 'curly', pal: { skin: '#d9a07a', skinS: '#b97e58', hair: '#4a2e1e', hairS: '#301c10', hood: '#4fbf72', hoodS: '#36985a', jeans: '#4a3a2a', jeansS: '#36281c', iris: '#4a3a20', stripe: '#4fbf72' }, cape: ['#5fd68a', '#3aa860'] },
  nyx: { hair: 'pigtails', lash: true, pal: { skin: '#f3d4c0', skinS: '#ddae96', hair: '#2a1e3e', hairS: '#160e26', hood: '#7a52c8', hoodS: '#5a389e', jeans: '#2a1e3e', jeansS: '#1a1028', iris: '#6a3aa8', stripe: '#7a52c8' }, cape: ['#8a62d8', '#5e3ca8'] },
});

// ---------------------------------------------------------------- contatore dei like (parte della trama)
const likesAt = (t) => t < 45.8 ? 0 : t < 48.5 ? 100 * Math.pow((t - 45.8) / 2.7, 2) : t < 70.6 ? 100 : t < 75.7 ? 100 + 400 * Math.pow((t - 70.6) / 5.1, 1.6) : 500;
const targetAt = (t) => t < 50.0 ? 100 : t < 101.9 ? 500 : 1000;
const levelAt = (t) => t < 77.2 ? 1 : 2;
const IMPACTS = [23.8, 54.6, 81.0, 90.8];

const E = createVideo({
  DUR, timeline: 'data/timeline_like.json', splitAt: 1e9, titleUntil: 3.6, maxWords: 2, maxChars: 14, hudUntil: END,
  title: [['LEO', 170, YEL], ['IL RAGAZZO CHE DIVENTA', 62, '#fff'], ['PIÙ FORTE CON I LIKE', 80, '#ff7aa8']],
  subY: (n) => n > 1 ? 1590 : 1665,
  scenes: [
    { t: 0, label: "L'INIZIO" },
    { t: 12.6, label: 'IL SEGRETO' },
    { t: 36.3, label: 'PRIMA MISSIONE', labelSize: 54, labelCol: YEL },
    { t: 55.6, label: 'COLPO DI SCENA', labelSize: 54 },
    { t: 83.3, label: 'IL MISTERO', red: true },
    { t: 101.5, label: 'MISSIONE IMPOSSIBILE', labelSize: 44, labelCol: '#d9b8ff' },
  ],
  hudFn: (ctx, t) => likeHUD(ctx, t),
  post: (ctx, t) => {
    for (const a of IMPACTS) {   // impact frame: due fotogrammi in negativo, poi lampo bianco
      const d = t - a; if (d < 0 || d > 0.2) continue;
      ctx.save(); if (d < 0.09) { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); }
      else { ctx.globalAlpha = (0.2 - d) / 0.11 * 0.7; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); } ctx.restore();
    }
  },
});
export const CHIMES = E.CHIMES;
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, screen, mark } = E;

function likeHUD(ctx, t) {
  if (t < 25.1) return;
  const k = easeBack(seg(t, 25.1, 25.5)), v = Math.round(likesAt(t)), tg = targetAt(t);
  const bump = clamp(likesAt(t) - likesAt(t - 0.12)) > 0 ? 0.08 : 0;
  ctx.save(); ctx.translate(850, 168); ctx.scale(k * (1 + bump), k * (1 + bump));
  glow(ctx, 0, 0, 220, 'rgba(255,60,110,0.7)', 0.35 + bump * 3);
  flat(ctx, rrect(-165 + 5, -55 + 8, 330, 110, 30), 'rgba(0,0,0,0.35)', 0);
  flat(ctx, rrect(-165, -55, 330, 110, 30), 'rgba(22,12,42,0.92)', 5, 'rgba(255,120,160,0.7)');
  heart(ctx, -108, 2, 34, '#ff3b6b');
  ctx.font = '800 64px Baloo'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(String(v), -62, 24);
  ctx.font = '800 34px Baloo'; ctx.fillStyle = '#ffb0c8'; ctx.textAlign = 'right'; ctx.fillText('/' + tg, 150, 24);
  ctx.restore();
  // livello
  const lk = easeBack(seg(t, 25.4, 25.8)), lv = levelAt(t), lp = pulse(t, 77.2, 0.5);
  ctx.save(); ctx.translate(900, 268); ctx.scale(lk * (1 + lp * 0.4), lk * (1 + lp * 0.4));
  flat(ctx, rrect(-90, -36, 180, 72, 36), lv > 1 ? GOLD : CYAN, 5, '#ffffff');
  ctx.font = '800 46px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#10142e'; ctx.fillText('LV ' + lv, 0, 16);
  ctx.restore();
}

// ---------------------------------------------------------------- helper
const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const kid = (name, t, o = {}) => ({ kid: name, t, mouth: 0, blink: blinkAt(t, name.length * 5), ...o });
const mage = (ctx, name, x, y, s, t, o = {}) => { const c = KIDS[name].cape; if (!o.back) cape(ctx, x, y, s, t, c[0], c[1]); drawLeo(ctx, x, y, s, kid(name, t, o)); if (o.back) cape(ctx, x, y, s, t, c[0], c[1]); };
const BQ = [];
const bst = (ctx, ...a) => { beast(ctx, ...a); BQ.push(a); };
const night = (ctx, col = '#a9b6ec') => { tint(ctx, col, 'multiply'); while (BQ.length) beastEyes(ctx, ...BQ.shift()); };
const vign = (ctx, col, a) => screen(ctx, () => { if (a <= 0) return; const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
const sweat = (ctx, x, y, s, k = 1) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; flat(ctx, blob([[x, y - 40 * s], [x + 22 * s, y + 10 * s], [x, y + 30 * s], [x - 22 * s, y + 10 * s]], 0.7), '#bfe8ff', 4 * s, '#3b6a9a'); ctx.restore(); };
const bigText = (ctx, s, y, k, size, fill, rot = -0.04) => { if (k <= 0) return; screen(ctx, () => txt(ctx, s, 540, y, { size, fill, sc: easeBack(clamp(k)), rot, lw: 18 })); };
const shake = (t, a, b, amt = 1) => (t > a && t < b) ? amt * (1 - (t - a) / (b - a)) : 0;
/** Leo visto di schiena in primo piano, scuro (silhouette controluce) */
const leoBack = (ctx, x, y, s, t, o = {}) => drawLeo(ctx, x, y, s, leo(t, { back: true, mouth: 0, ...o }));

// ======================= SCENA 1 · L'INIZIO (0 – 12.6)
shot(0, 4.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 0.82, 0.12), 540, lerp(1180, 1020, smooth(lt / 4)), 0, 0, gt);
  kingdom(ctx, gt, { px: lt * 0.12 });
  dragon(ctx, lerp(1500, -500, (gt - 0.3) / 3.6), lerp(980, 620, (gt - 0.3) / 3.6), 0.3, gt, { flip: true, col: '#5a4a8a', colS: '#3e3266', wing: '#7a6ab0' });
  const k = (gt - 0.4) / 3.0; if (k > -0.1 && k < 1.2) dragon(ctx, lerp(-600, 1700, k), lerp(1300, 900, k) + Math.sin(gt * 3) * 30, 1.15, gt, { flap: 6 });
});
shot(4.0, 6.8, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.0, 0.06), lerp(500, 580, lt / 2.8), 1250, 0, 0, gt);
  hall(ctx, gt, { px: lt * 0.1 });
  const fire = smooth(seg(gt, 4.5, 4.8)) * (1 - smooth(seg(gt, 6.0, 6.6)));
  crystal(ctx, 540, 1640, 0.8, gt, { col: fire > 0.1 ? '#ff7a4a' : '#9fe8ff', k: 0.7 + fire * 0.6 });
  if (fire > 0) { for (let i = 0; i < 14; i++) sparkle(ctx, 540 + Math.cos(i + gt * 3) * 260 * fire, 1220 + Math.sin(i * 1.7 + gt * 3) * 200 * fire, 18, '#ffb24a', fire); }
  mage(ctx, 'ryo', 370, 1900, 0.55, gt, { turn: 0.4, look: [0.8, -0.4], expr: 'happy', mouth: 0.3, hands: [[-150, -172], [270, -560]] });
  for (const [n, x, s] of [['elara', 120, 0.5], ['brann', 860, 0.52], ['nyx', 1010, 0.48]]) mage(ctx, n, x, 1960, s, gt, { look: [x < 540 ? 0.6 : -0.6, -0.3], expr: 'happy' });
  drawLeo(ctx, 700, 2010, 0.52, leo(gt, { look: [-0.6, -0.3], turn: -0.2 }));
});
shot(6.8, 8.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.3, 1.25, 0.08), 540, 1500, 0, shake(gt, 7.5, 8.0, 0.5), gt);
  hall(ctx, gt, { circle: false });
  tint(ctx, 'rgba(20,10,50,0.35)');
  const fl = gt < 7.5 ? 0.5 + 0.5 * Math.sin(gt * 40) : 0;
  crystal(ctx, 330, 1950, 0.9, gt, { col: '#9fe8ff', k: fl, dead: gt >= 7.5, crack: smooth(seg(gt, 7.5, 7.8)) });
  drawLeo(ctx, 700, 1950, 0.85, leo(gt, { expr: gt < 7.5 ? 'worry' : 'shock', look: [-0.9, -0.3], turn: -0.3, hands: [[-330, -550], [150, -172]] }));
  if (gt > 7.5) txt(ctx, '. . .', 330, 1300, { size: 90, a: seg(gt, 7.6, 7.8) });
});
shot(8.1, 10.3, 'flash', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.1), 540, 1600, 0, shake(gt, 8.1, 8.7, 0.6), gt);
  hall(ctx, gt, { circle: false, px: 0.3 });
  tint(ctx, 'rgba(20,10,50,0.45)');
  oldMage(ctx, 540, 2350, 1.2, { t: gt, expr: 'shock', mouth: talk('mago', gt), blink: blinkAt(gt, 23), look: [0.3, 0.2], hands: [[-230, -380], [240, -470]] });
  speedLines(ctx, 540, 820, gt, 0.6 * (1 - seg(gt, 8.2, 9.0)));
});
shot(10.3, 12.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.0, 0.06), 540, 1150, 0, 0, gt);
  hall(ctx, gt, { circle: false });
  tint(ctx, 'rgba(20,10,50,0.3)');
  const laugh = (s) => 0.5 + 0.4 * Math.abs(Math.sin(gt * 9 + s));
  mage(ctx, 'brann', 330, 1640, 0.44, gt, { expr: 'happy', mouth: laugh(1), look: [0.7, 0.3], hands: [[-150, -172], [250, -420]] });
  mage(ctx, 'nyx', 760, 1640, 0.44, gt, { expr: 'happy', mouth: laugh(2), look: [-0.7, 0.3], turn: -0.2, flip: true });
  mage(ctx, 'ryo', 160, 1850, 0.56, gt, { expr: 'happy', mouth: laugh(3), look: [0.8, 0.2], turn: 0.3, hands: [[-150, -172], [280, -430]] });
  mage(ctx, 'elara', 930, 1850, 0.56, gt, { expr: 'happy', mouth: laugh(4), look: [-0.8, 0.2], turn: -0.3, hands: [[-260, -420], [150, -172]] });
  drawLeo(ctx, 540, 1960, 0.72, leo(gt, { expr: 'worry', look: [0, 0.9], slump: smooth(seg(gt, 10.6, 11.4)), headTilt: 0.12 * smooth(seg(gt, 10.6, 11.4)) }));
  for (const [x, y, a] of [[220, 980, 10.5], [860, 1020, 10.8], [300, 1180, 11.3], [800, 1240, 11.6]]) { const k = seg(gt, a, a + 0.2); if (k > 0) txt(ctx, 'HA HA!', x, y - (gt - a) * 40, { size: 64, fill: '#fff', sc: easeBack(k), rot: x < 540 ? -0.15 : 0.15 }); }
});

// ======================= SCENA 2 · IL SEGRETO (12.6 – 36.3)
shot(12.6, 15.8, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.05), 540, 1200, 0, 0, gt);
  forest(ctx, gt, { px: lt * 0.25 });
  drawLeo(ctx, lerp(260, 640, lt / 3.2), 1880, 0.42, leo(gt, { walk: gt * 2.4, turn: 0.4, expr: 'worry', look: [0.6, 0], mouth: 0 }));
  night(ctx);
});
shot(15.8, 18.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.15, 0.12), 400, 1300, 0, 0, gt);
  forest(ctx, gt, { px: 0.8, flies: false });
  eyesInDark(ctx, 330, 1330, 1.1, gt, smooth(seg(gt, 16.3, 16.9)));
  drawLeo(ctx, 820, 1950, 0.5, leo(gt, { walk: gt * 1.6, turn: 0.4, look: [0.7, 0], mouth: 0 }));
  night(ctx, '#9aa6dc');
  eyesInDark(ctx, 330, 1330, 1.1, gt, smooth(seg(gt, 16.3, 16.9)) * 0.8);
});
shot(18.0, 20.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.7, 0.06), 540, 1250, 0, 0, gt);
  forest(ctx, gt, { px: 1.2, trunks: false });
  glow(ctx, 540, 1100, 500, 'rgba(150,180,255,0.6)', 0.5);
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'shock', look: [-0.9, -0.1], turn: lerp(0.4, -0.35, smooth(seg(gt, 18.0, 18.3))) }));
  night(ctx);
  sweat(ctx, 680, 1000, 1.2, seg(gt, 18.4, 18.6));
});
shot(20.0, 22.9, 'flash', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.9, 1.0, 0.08), 540, 1200, 0, shake(gt, 20.3, 21.8, 0.8), gt);
  forest(ctx, gt, { px: 0.3, flies: false });
  const rise = easeOut(seg(gt, 20.0, 20.8));
  bst(ctx, 560, 2000 + (1 - rise) * 500, 1.25, gt, { open: 0.3 + 0.7 * pulse(gt, 20.4, 1.4) });
  night(ctx, '#a0a2d8');
  leoBack(ctx, 260, 2300, 0.75, gt, { turn: 0.3 });
  tint(ctx, 'rgba(5,5,20,0.25)');
});
shot(22.9, 23.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 0.9, 1.15, 0.12), 600, 1150, -0.05, 0.3, gt);
  forest(ctx, gt, { px: 0.5, flies: false });
  bst(ctx, 600, 2050, 1.35, gt, { open: 0.9, claw: easeInOut(seg(gt, 22.9, 23.6)), lunge: seg(gt, 23.2, 23.8) });
  night(ctx, '#a0a2d8');
});
shot(23.8, 25.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.25 + lt * 0.05, 540, 1350, 0.06, shake(gt, 23.8, 24.4, 1), gt);
  forest(ctx, gt, { px: 0.9, flies: false });
  drawLeo(ctx, 520, 1980, 0.8, leo(gt, { expr: 'shock', look: [0.3, -0.8], lean: -0.32, slump: 1, hands: [[-260, -120], [260, -140]] }));
  night(ctx);
  screen(ctx, () => { ctx.fillStyle = 'rgba(10,0,20,0.55)'; ctx.fill(ellipse(540, 300, 900, 600)); });
  eyesInDark(ctx, 540, 380, 1.5, gt, 1);
});
// il tempo si ferma: compare il Sistema
const frozen = (ctx, gt) => {
  forest(ctx, 24.9, { px: 0.9, flies: false });
  bst(ctx, 600, 1700, 0.95, 24.9, { open: 0.9, lunge: 1, claw: 1 });
  night(ctx, '#8a9ad8');
  tint(ctx, 'rgba(60,110,200,0.35)');
};
shot(25.0, 30.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5, 1.0, 0.05), 540, 1200, 0, 0, gt);
  frozen(ctx, gt);
  glow(ctx, 540, 1300, 600, 'rgba(120,230,255,0.6)', 0.6 * seg(gt, 25.0, 25.5));
  drawLeo(ctx, 540, 1980, 0.78, leo(gt, { expr: 'shock', look: [0, -0.9], lean: -0.22, slump: 0.6, hands: [[-240, -140], [240, -150]], mouth: 0.3 }));
  screen(ctx, () => {
    panel(ctx, 540, 720, 920, 560, gt, seg(gt, 25.0, 25.45), { col: 'blu', title: 'SISTEMA ATTIVATO', lines: [['POTERE SPECIALE:', 56, '#bff8ff', 26.6], ['ENERGIA', 96, '#e2c4ff', 27.8], ["DELL'ETERNITÀ", 84, '#e2c4ff', 28.3]] });
    if (gt > 27.8) for (let i = 0; i < 10; i++) sparkle(ctx, 540 + Math.cos(i * 0.7 + gt) * 420, 800 + Math.sin(i * 1.3 + gt * 1.4) * 160, 16, '#e2c4ff', 0.5 + 0.5 * Math.sin(gt * 5 + i));
  });
});
shot(30.0, 33.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.0, 540, 1200, 0, 0, gt);
  frozen(ctx, gt);
  tint(ctx, 'rgba(5,10,30,0.45)');
  screen(ctx, () => panel(ctx, 540, 830, 940, 1000, gt, seg(gt, 29.95, 30.3), {
    col: 'blu', title: 'STATO DI LEO', bars: [['LIVELLO', 1, 0.04, 30.1], ['FORZA', 1, 0.04, 30.25], ['VELOCITÀ', 1, 0.04, 30.4], ['MAGIA', 1, 0.04, 30.55], ['ESPERIENZA', 0, 0, 30.7]],
    lines: [['', 20], ['IL TUO POTERE CRESCE', 52, '#ffffff', 30.9], ["CON L'ENERGIA", 52, '#ffffff', 31.8], ['GENERATA DAGLI ALTRI', 52, YEL, 32.4]] }));
});
shot(33.8, 36.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.65, 0.06), 540, 1240, 0, 0, gt);
  frozen(ctx, gt);
  glow(ctx, 540, 900, 700, 'rgba(110,230,255,0.7)', 0.45);
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'worry', look: [0.2, -0.5], headTilt: 0.1 }));
  mark(ctx, '?', 760, 1000, seg(gt, 34.0, 34.3), 0.15, CYAN);
});

// ======================= SCENA 3 · PRIMA MISSIONE (36.3 – 55.6)
shot(36.3, 41.0, 'flash', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.7, 1.0, 0.05), 540, 1250, 0, shake(gt, 36.3, 36.8, 0.4), gt);
  forest(ctx, gt, { px: 0.9, flies: false });
  const unf = smooth(seg(gt, 39.0, 40.5));
  bst(ctx, 600, 1720, 0.95, 24.9 + unf * (gt - 39), { open: 0.6 + 0.3 * Math.sin(gt * 3) * unf, eyes: 1 });
  night(ctx, '#9aa4dc');
  tint(ctx, `rgba(60,110,200,${0.35 * (1 - unf)})`);
  drawLeo(ctx, 540, 2060, 0.78, leo(gt, { expr: 'worry', look: [0, -0.9], lean: -0.15, slump: 0.4, mouth: 0 }));
  screen(ctx, () => {
    panel(ctx, 540, 700, 940, 640, gt, seg(gt, 36.4, 36.8), { col: 'gold', title: 'MISSIONE SPECIALE', lines: [['OTTIENI', 54, '#fff', 38.0], ['100 LIKE', 110, '#ff7aa8', 38.3], ['PER SBLOCCARE LA PRIMA ABILITÀ', 44, '#fff2c0', 39.3]], progress: [0, 100, 'LIKE'] });
    if (gt > 38.3) heart(ctx, 210, 790, 46, '#ff3b6b', seg(gt, 38.3, 38.5));
  });
});
shot(41.0, 43.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.05, 0.1), 540, 1150, 0.04, 0.4 + shake(gt, 41.4, 42.4, 0.8), gt);
  forest(ctx, gt, { px: 0.7, flies: false });
  bst(ctx, 540, 2000, 1.4, gt, { open: 0.5 + 0.5 * pulse(gt, 41.3, 1.4), claw: 0.4 + 0.3 * Math.sin(gt * 4), lunge: 0.4 });
  night(ctx, '#a0a2d8');
  leoBack(ctx, 300, 2350, 0.8, gt, { lean: 0.15 });
  vign(ctx, 'rgba(200,0,40,0.9)', 0.5 + 0.3 * Math.sin(gt * 8));
});
shot(43.7, 46.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.55, 0.08), 540, 1300, 0, 0, gt);
  forest(ctx, gt, { px: 1.0, flies: false, trunks: false });
  tint(ctx, 'rgba(5,10,30,0.35)');
  glow(ctx, 540, 1100, 600, 'rgba(255,90,140,0.6)', 0.4 * seg(gt, 45.6, 46.0));
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'worry', look: [0, 0], mouth: 0 }));
  night(ctx);
  // pulsante "mi piace" gigante: tocca per aiutare Leo
  const k = seg(gt, 45.7, 46.0);
  if (k > 0) screen(ctx, () => {
    const tap = pulse(gt, 46.2, 0.25) + pulse(gt, 46.5, 0.25);
    ctx.save(); ctx.translate(540, 1300); ctx.scale(easeBack(k) * (1 - tap * 0.12), easeBack(k) * (1 - tap * 0.12));
    glow(ctx, 0, 0, 300, 'rgba(255,60,110,0.9)', 0.7); flat(ctx, circle(0, 0, 130), '#ffffff', 8, '#ff3b6b'); heart(ctx, 0, 4, 70, '#ff3b6b'); ctx.restore();
    const hx = 640 - tap * 20, hy = 1400 - tap * 20; flat(ctx, blob([[hx, hy], [hx + 30, hy + 90], [hx + 90, hy + 110], [hx + 70, hy + 160], [hx - 10, hy + 150]], 0.5), '#ffd9bd', 6, '#3b2530');
  });
});
shot(46.8, 50.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.04), 540, 1200, 0, 0, gt);
  forest(ctx, gt, { px: 0.6, flies: false });
  night(ctx);
  tint(ctx, 'rgba(20,0,30,0.4)');
  const burst = pulse(gt, 48.5, 0.6);
  screen(ctx, () => {
    iconStream(ctx, gt, 45.9, 1 - seg(gt, 48.6, 49.0), 540, 800, ['like'], 46, 3);
    bigCounter(ctx, 540, 820, 1.25 + burst * 0.25, likesAt(gt), 100, gt, seg(gt, 46.8, 47.1));
    if (gt > 48.5) { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, d = 200 + (gt - 48.5) * 900; heart(ctx, 540 + Math.cos(a) * d, 820 + Math.sin(a) * d, 30, '#ff3b6b', 1 - seg(gt, 48.5, 49.4)); } }
  });
  bigText(ctx, '100 LIKE', 1330, seg(gt, 48.5, 48.8), 120, '#ff7aa8');
  bigText(ctx, 'RAGGIUNTI!', 1460, seg(gt, 48.7, 49.0), 100, YEL);
});
shot(50.0, 52.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.25, 0.06), 540, 1250, 0, 0, gt);
  forest(ctx, gt, { px: 0.8, flies: false });
  aura(ctx, 540, 1880, 0.85, gt, 0.5 + 0.3 * seg(gt, 51.5, 52.5), 'rgba(255,150,60,0.9)', '#ffb24a');
  drawLeo(ctx, 540, 1880, 0.85, leo(gt, { expr: 'determined', look: [0.2, 0.4], hands: [[-150, -172], [170, -470]], mouth: 0 }));
  night(ctx, '#c0b8e0');
  fireOrb(ctx, 540 + 170 * 0.85, 1880 - 470 * 0.85, 30 + 16 * seg(gt, 51.7, 52.4), gt, seg(gt, 51.6, 51.9));
  screen(ctx, () => panel(ctx, 540, 560, 920, 480, gt, seg(gt, 50.0, 50.35), { col: 'red', title: 'NUOVA ABILITÀ', lines: [['SBLOCCATA:', 52, '#ffd0da', 50.6], ['PALLA DI FUOCO', 100, '#ffb24a', 51.7]] }));
});
shot(52.8, 54.2, 'flash', (ctx, gt, lt) => {
  const zz = gt < 53.25 ? 1.2 : lerp(1.2, 1.6, easeOut(seg(gt, 53.25, 53.45)));
  cam(ctx, zz, 600, 1200, 0, 0.2 + 0.4 * seg(gt, 53.3, 54.2), gt);
  forest(ctx, gt, { px: 1.1, flies: false, trunks: false });
  tint(ctx, 'rgba(10,5,30,0.3)');
  aura(ctx, 500, 1900, 0.9, gt, 0.9, 'rgba(255,150,60,0.9)', '#ffb24a');
  drawLeo(ctx, 500, 1900, 0.9, leo(gt, { expr: 'determined', look: [0.6, -0.1], turn: 0.3, hands: [[-150, -172], [330, -520]] }));
  night(ctx, '#d0c4e8');
  fireOrb(ctx, 500 + 330 * 0.9 + 40, 1900 - 520 * 0.9, lerp(46, 150, easeOut(seg(gt, 52.9, 54.0))), gt, 1);
  speedLines(ctx, 860, 980, gt, 0.55 * seg(gt, 53.25, 53.4));
});
shot(54.2, 55.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.0, 540, 1200, 0, shake(gt, 54.6, 55.5, 1.2), gt);
  forest(ctx, gt, { px: 0.6, flies: false });
  bst(ctx, 680, 1780, 0.95, gt, { open: 0.9, dissolve: smooth(seg(gt, 54.65, 55.8)) });
  night(ctx, '#a0a2d8');
  const fk = seg(gt, 54.2, 54.62);
  if (fk < 1) fireOrb(ctx, lerp(120, 650, easeIn(fk)), lerp(1500, 1350, fk), lerp(150, 200, fk), gt, 1);
  explosion(ctx, 660, 1350, 420, seg(gt, 54.6, 55.5), gt);
  leoBack(ctx, 180, 2350, 0.8, gt, { hands: [[-150, -172], [300, -520]] });
});

// ======================= SCENA 4 · COLPO DI SCENA (55.6 – 83.3)
shot(55.8, 58.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.3, 0.05), 540, 1260, 0, 0, gt);
  forest(ctx, gt, { px: 0.9 });
  drawLeo(ctx, 540, 1880, 0.85, leo(gt, { expr: 'happy', look: [0.3, -0.2], mouth: 0.2, hands: [[-170, -200], [170, -200]] }));
  night(ctx);
  for (let i = 0; i < 14; i++) { const k = (gt * 0.3 + i / 14) % 1; sparkle(ctx, 100 + (i * 73) % 900, 1800 - k * 900, 12, '#ffb24a', (1 - k) * 0.8); }
  screen(ctx, () => { ctx.fillStyle = 'rgba(40,20,60,0.25)'; ctx.fillRect(0, 0, W, H * (1 - seg(gt, 55.8, 57))); });
});
shot(58.0, 60.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, lerp(1.25, 1.0, easeInOut(lt / 2.9)), 540, 1250, 0, shake(gt, 59.6, 60.9, 0.5), gt);
  forest(ctx, gt, { px: 0.4, flies: false });
  for (const [x, a] of [[540, 58.2], [200, 58.6], [880, 59.0]]) eyesInDark(ctx, x, 1250, 1.2, gt, smooth(seg(gt, a, a + 0.3)) * (1 - seg(gt, 59.6, 60.2)));
  const em = easeOut(seg(gt, 59.6, 60.6));
  bst(ctx, 200, 1800 + (1 - em) * 500, 0.85, gt + 1, { open: 0.5, seed: 8, eyeCol: '#ff5a3a' });
  bst(ctx, 880, 1800 + (1 - em) * 500, 0.85, gt + 2, { open: 0.5, seed: 9, flip: true, eyeCol: '#ff5a3a' });
  bst(ctx, 540, 1900 + (1 - em) * 600, 1.15, gt, { open: 0.7, seed: 7 });
  night(ctx, '#9aa2d8');
  leoBack(ctx, 540, 2420, 0.7, gt);
});
shot(60.9, 63.0, 'cut', (ctx, gt, lt) => {
  const zz = lerp(1.3, 1.85, easeOut(seg(gt, 60.95, 61.15)));
  cam(ctx, zz, 540, 1170, 0, 0.2, gt);
  forest(ctx, gt, { px: 1.2, trunks: false, flies: false });
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'shock', look: [noise1(gt * 20) * 0.15, -0.2], mouth: 0.6 }));
  night(ctx);
  sweat(ctx, 700, 1040, 1.1, 1); sweat(ctx, 380, 1080, 0.8, seg(gt, 61.6, 61.8));
  speedLines(ctx, 540, 900, gt, 0.6 * (1 - seg(gt, 61.0, 62.2)), '#ffffff', 80, 420);
});
shot(63.0, 67.0, 'flash', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.05), 540, 1250, 0, 0.25, gt);
  forest(ctx, gt, { px: 0.4, flies: false });
  for (const [x, s, sd] of [[200, 0.8, 8], [880, 0.8, 9], [540, 1.05, 7]]) bst(ctx, x, 1760, s, gt + sd, { open: 0.5 + 0.3 * Math.sin(gt * 3 + sd), seed: sd, flip: x > 540, eyeCol: sd === 7 ? RED : '#ff5a3a' });
  night(ctx, '#9aa2d8');
  tint(ctx, 'rgba(5,5,25,0.35)');
  screen(ctx, () => panel(ctx, 540, 760, 940, 700, gt, seg(gt, 63.0, 63.35), { col: 'gold', title: 'NUOVA MISSIONE', lines: [['RAGGIUNGI', 54, '#fff', 64.2], ['500 LIKE', 120, '#ff7aa8', 64.6], ['PER SBLOCCARE IL', 46, '#fff2c0', 65.3], ['LIVELLO 2', 84, GOLD, 66.0]], progress: [likesAt(gt), 500, 'LIKE'] }));
});
shot(67.0, 70.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.1), 540, 1300, 0, 0.5 + 0.4 * Math.abs(Math.sin(gt * 2.2)), gt);
  forest(ctx, gt, { px: 0.3, flies: false });
  const adv = lt / 3.2;
  for (const [x, s, sd] of [[220, 0.9, 8], [860, 0.9, 9], [540, 1.2, 7]]) bst(ctx, lerp(x, 540 + (x - 540) * 0.8, adv), 1900 + adv * 100, s * (1 + adv * 0.15), gt + sd, { open: 0.6 + 0.3 * Math.sin(gt * 4 + sd), seed: sd, flip: x > 540, eyeCol: sd === 7 ? RED : '#ff5a3a', claw: 0.3 });
  night(ctx, '#a0a2d8');
  leoBack(ctx, 540, 2450, 0.8, gt);
  vign(ctx, 'rgba(200,0,40,0.9)', 0.4 + 0.3 * Math.sin(gt * 9));
  mark(ctx, '!', 540, 900, seg(gt, 67.1, 67.35), 0, '#ff6b8a');
});
shot(70.2, 75.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.4, 1.2, 0.1), 540, 1300, 0, 0, gt);
  forest(ctx, gt, { px: 0.9, flies: false });
  const ak = smooth(seg(gt, 70.6, 75.6));
  aura(ctx, 540, 1900, 0.85, gt, 0.2 + 0.8 * ak);
  drawLeo(ctx, 540, 1900, 0.85, leo(gt, { expr: 'determined', look: [0, -0.4], mouth: 0, hands: [[-190, -230], [190, -230]] }));
  night(ctx, '#c4bce4');
  glow(ctx, 540, 1400, 500, 'rgba(255,220,120,0.8)', ak * 0.5);
  screen(ctx, () => {
    iconStream(ctx, gt, 70.4, 1, 540, 1250, ['like', 'com', 'like', 'fol'], 60, 11);
    // le tre icone grandi: like, commenti, follower
    for (const [kind, x, a] of [['like', 230, 71.0], ['com', 540, 71.7], ['fol', 850, 73.2]]) {
      const k = seg(gt, a, a + 0.25); if (k <= 0) continue; const sc = easeBack(k) * (1 + 0.08 * Math.sin(gt * 8));
      ctx.save(); ctx.translate(x, 560); ctx.scale(sc, sc);
      if (kind === 'like') heart(ctx, 0, 0, 90); else if (kind === 'com') commentIcon(ctx, 0, 0, 90); else followIcon(ctx, 0, 0, 90);
      ctx.restore();
      txt(ctx, kind === 'like' ? 'LIKE' : kind === 'com' ? 'COMMENTI' : 'FOLLOWER', x, 720, { size: 50, fill: kind === 'like' ? '#ff9ab8' : kind === 'com' ? '#8fe0ff' : '#ffd27a', sc: easeBack(k) });
    }
  });
});
shot(75.6, 77.6, 'flash', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.15, 0.08), 540, 1250, 0, shake(gt, 75.7, 76.6, 0.6), gt);
  forest(ctx, gt, { px: 0.9, flies: false });
  // colonna di luce del level up
  screen(ctx, () => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a = 1 - seg(gt, 76.0, 77.6) * 0.6; const g = ctx.createLinearGradient(260, 0, 820, 0); g.addColorStop(0, 'rgba(255,220,120,0)'); g.addColorStop(0.5, `rgba(255,240,190,${0.8 * a})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(260, 0, 560, H); ctx.restore(); });
  aura(ctx, 540, 1880, 0.85, gt, 1);
  drawLeo(ctx, 540, 1880, 0.85, leo(gt, { expr: 'determined', look: [0, -0.2], mouth: 0, bounce: -20 * pulse(gt, 75.7, 0.5), hands: [[-220, -260], [220, -260]] }));
  night(ctx, '#e0d8f0');
  bigText(ctx, '500 LIKE RAGGIUNTI!', 520, seg(gt, 75.7, 76.0), 84, '#ff7aa8');
  bigText(ctx, 'LIVELLO 2!', 680, seg(gt, 77.1, 77.35), 130, YEL);
});
shot(77.6, 80.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.2, 0.06), 540, 1250, 0, 0, gt);
  forest(ctx, gt, { px: 0.8, flies: false, black: 0.35 });
  screen(ctx, () => { for (let i = 0; i < 4; i++) glow(ctx, 540 + Math.cos(gt * 2 + i * 1.6) * 260, 220 + Math.sin(gt * 2 + i * 1.6) * 80, 300, 'rgba(120,190,255,0.7)', 0.6); });
  aura(ctx, 540, 1880, 0.85, gt, 0.9, 'rgba(140,210,255,0.9)', '#bfe8ff');
  drawLeo(ctx, 540, 1880, 0.85, leo(gt, { expr: 'determined', look: [0.2, -0.8], mouth: 0, hands: [[-150, -172], [235, -800]] }));
  night(ctx, '#c8d0f0');
  sparks(ctx, 540 + 235 * 0.85, 1880 - 800 * 0.85, 160, gt, 3, 0.4 + 0.6 * seg(gt, 78.6, 79.6));
  screen(ctx, () => panel(ctx, 540, 560, 920, 480, gt, seg(gt, 77.6, 77.95), { col: 'blu', title: 'NUOVA ABILITÀ', lines: [['LIVELLO 2:', 52, '#bff8ff', 78.0], ['FULMINE CELESTE', 92, '#9fe0ff', 79.0]] }));
});
shot(80.4, 83.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.1, 1.0, 0.04), 540, 1200, 0, shake(gt, 81.0, 82.2, 1.3), gt);
  forest(ctx, gt, { px: 0.4, flies: false, black: 0.4 });
  const flee = easeIn(seg(gt, 81.3, 83.0));
  for (const [x, s, sd] of [[220, 0.85, 8], [860, 0.85, 9], [540, 1.1, 7]]) bst(ctx, x + (x - 540) * flee * 2.5, 1820 - flee * 200, s * (1 - flee * 0.6), gt + sd, { open: 0.8, seed: sd, flip: x > 540, eyeCol: sd === 7 ? RED : '#ff5a3a', dissolve: flee * 0.9 });
  night(ctx, '#a8b0e0');
  leoBack(ctx, 540, 2400, 0.8, gt, { hands: [[-150, -172], [235, -800]] });
  sparks(ctx, 540 + 235 * 0.8, 2400 - 800 * 0.8, 160, gt, 5, gt < 81 ? 1 : 0.4);
  const bk = gt >= 81.0 && gt < 82.4 ? 1 - seg(gt, 81.6, 82.4) : 0;
  bolt(ctx, 520, -300, 540, 1500, gt, 21, 1.4, bk);
  bolt(ctx, 300, -300, 200, 1600, gt + 0.3, 33, 0.8, bk * 0.8); bolt(ctx, 800, -300, 880, 1600, gt + 0.6, 45, 0.8, bk * 0.8);
  if (bk > 0) tint(ctx, `rgba(160,220,255,${0.3 * bk})`, 'lighter');
});

// ======================= SCENA 5 · IL MISTERO (83.3 – 101.5)
shot(83.5, 86.9, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.25, 0.06), 540, 1250, 0, 0, gt);
  const bk = smooth(seg(gt, 84.2, 85.8));
  forest(ctx, gt, { px: 0.9, black: bk, flies: false });
  drawLeo(ctx, 540, 1900, 0.85, leo(gt, { expr: bk > 0.4 ? 'shock' : 'worry', look: [0, -0.45], mouth: 0, hands: [[-170, -200], [170, -200]] }));
  night(ctx, bk > 0 ? '#9a8ac8' : '#a9b6ec');
});
shot(86.9, 89.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.06), 540, 1100, 0, 0.2, gt);
  sky(ctx, gt, { mode: 'night', black: 1, moon: false });
  const rise = easeOut(seg(gt, 86.9, 88.4));
  hooded(ctx, 540, lerp(1150, 640, rise), 0.75, gt, { eyes: smooth(seg(gt, 87.6, 88.0)), k: 0.4 + 0.6 * rise });
  mountains(ctx, gt, { night: true, y: 1700 });
  castle(ctx, 540, 1580, 1.3, { col: '#2a2048', colS: '#1a1430', roof: '#160e2a', roofS: '#0e081c', win: '#b36bff', towers: [[-200, 300, 50], [-90, 470, 60], [0, 640, 70], [110, 430, 58], [220, 290, 46]], flag: '#5a2a8a' });
  screen(ctx, () => panel(ctx, 540, 1260, 860, 300, gt, seg(gt, 86.95, 87.2), { col: 'red', shake: 0.6, glitch: 0.4, title: 'ATTENZIONE', lines: [['PRESENZA RILEVATA', 62, '#ffd0da', 88.0]] }));
});
shot(89.1, 92.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1, 540, 960, 0, 0.3 + shake(gt, 90.8, 91.6, 1), gt);
  sky(ctx, gt, { mode: 'night', black: 1, moon: false });
  hooded(ctx, 540, 520, 0.6, gt, { k: 0.6 });
  tint(ctx, 'rgba(60,0,20,0.4)');
  const n = gt < 90.8 ? Math.floor(rng(Math.floor(gt * 20))() * 900) : 999;
  screen(ctx, () => {
    panel(ctx, 540, 900, 940, 700, gt, seg(gt, 89.1, 89.4), { col: 'red', shake: 0.5 + pulse(gt, 90.8, 0.5), glitch: gt < 90.8 ? 0.6 : 0.2, title: 'LIVELLO DEL NEMICO', lines: [] });
    const sc = gt >= 90.8 ? 1 + 0.3 * pulse(gt, 90.8, 0.4) : 1;
    ctx.save(); ctx.translate(540, 1080); ctx.scale(sc, sc); glow(ctx, 0, -80, 420, 'rgba(255,40,80,0.9)', 0.6);
    ctx.font = '800 300px Baloo'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#2a0010'; ctx.strokeText(String(n), 0, 0); ctx.fillStyle = gt >= 90.8 ? '#ff4d6d' : '#ffd0da'; ctx.fillText(String(n), 0, 0); ctx.restore();
  });
});
shot(92.4, 95.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.7, 0.1), 540, 1200, 0, 0.15, gt);
  sky(ctx, gt, { mode: 'night', black: 1, moon: false });
  glow(ctx, 540, 600, 800, 'rgba(170,80,255,0.7)', 0.6);
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'shock', look: [noise1(gt * 25) * 0.12, -1 + Math.abs(noise1(gt * 21)) * 0.1], mouth: Math.max(0.3, talk('leo', gt)) }));
  tint(ctx, '#b8a8e8', 'multiply');
  sweat(ctx, 700, 1000, 1.2, 1); sweat(ctx, 370, 1060, 0.9, 1);
});
shot(95.1, 98.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.12), 540, 960, 0, 0, gt);
  sky(ctx, gt, { mode: 'night', black: 1, moon: false });
  hooded(ctx, 540, 820, 1.25, gt, { eyes: 0.85 + 0.15 * Math.sin(gt * 3) + talk('figura', gt) * 0.3 });
  vign(ctx, 'rgba(0,0,0,1)', 0.6);
});
shot(98.3, 101.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.0, 0.06), 540, 1100, 0, 0.15, gt);
  sky(ctx, gt, { mode: 'night', black: 1, moon: false });
  hooded(ctx, 540, 520, 0.85, gt, { eyes: 1 });
  forest(ctx, gt, { px: 0.2, noSky: true, black: 1, flies: false, fog: false, trunks: false });
  glow(ctx, 540, 1700, 260, 'rgba(180,100,255,0.9)', 0.3 + 0.3 * Math.sin(gt * 4));
  leoBack(ctx, 540, 2080, 0.7, gt);
  tint(ctx, '#b0a0e0', 'multiply');
});

// ======================= SCENA 6 · MISSIONE IMPOSSIBILE (101.5 – 117)
shot(101.6, 106.4, 'flash', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.8, 1.3, 0.06), 540, 1300, 0, 0, gt);
  sky(ctx, gt, { mode: 'night', black: 1, moon: false });
  hooded(ctx, 540, 380, 0.7, gt, { k: 0.7 });
  glow(ctx, 540, 1500, 500, 'rgba(180,100,255,0.8)', 0.4);
  drawLeo(ctx, 540, 1960, 0.85, leo(gt, { expr: 'determined', look: [0, -0.6], mouth: 0, hands: [[-175, -190], [175, -190]], bounce: Math.sin(gt * 30) * 2 * seg(gt, 101.8, 102.3) }));
  tint(ctx, '#c0b4e8', 'multiply');
  screen(ctx, () => {
    panel(ctx, 540, 720, 960, 700, gt, seg(gt, 101.8, 102.15), { col: 'violet', title: 'MISSIONE IMPOSSIBILE', titleSize: 54, lines: [] });
    for (const [kind, label, val, max, y, a] of [['like', '1.000 LIKE', 500, 1000, 600, 103.2], ['com', '100 COMMENTI', 0, 100, 760, 103.9], ['fol', '50 NUOVI FOLLOWER', 0, 50, 920, 104.8]]) {
      const k = seg(gt, a, a + 0.25); if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - easeOut(k)) * 80, 0);
      if (kind === 'like') heart(ctx, 160, y, 44); else if (kind === 'com') commentIcon(ctx, 160, y, 42); else followIcon(ctx, 160, y, 42);
      ctx.font = '800 58px Baloo'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(label, 230, y + 20);
      flat(ctx, rrect(230, y + 40, 640, 22, 11), 'rgba(255,255,255,0.15)', 0); if (val > 0) flat(ctx, rrect(230, y + 40, 640 * val / max, 22, 11), VIOLET, 0);
      ctx.restore();
    }
  });
});
const ctaButton = (ctx, kind, x, y, k, gt, tapAt) => {
  if (k <= 0) return; const tap = pulse(gt, tapAt, 0.25) + pulse(gt, tapAt + 0.35, 0.25);
  ctx.save(); ctx.translate(x, y); const sc = easeBack(k) * (1 - tap * 0.12); ctx.scale(sc, sc);
  const col = kind === 'like' ? '#ff3b6b' : kind === 'com' ? '#3cc8ff' : '#ffb020';
  glow(ctx, 0, 0, 260, col, 0.6);
  flat(ctx, rrect(-200, -80, 400, 160, 80), '#ffffff', 8, col);
  if (kind === 'like') heart(ctx, -110, 0, 46, col); else if (kind === 'com') commentIcon(ctx, -110, 0, 44); else followIcon(ctx, -110, 0, 46);
  ctx.font = '62px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(kind === 'like' ? 'LIKE' : kind === 'com' ? 'COMMENTA' : 'SEGUI', 40, 22);
  ctx.restore();
  if (tap > 0) { const hx = x + 120 - tap * 20, hy = y + 60 - tap * 20; flat(ctx, blob([[hx, hy], [hx + 30, hy + 90], [hx + 90, hy + 110], [hx + 70, hy + 160], [hx - 10, hy + 150]], 0.5), '#ffd9bd', 6, '#3b2530'); }
};
shot(106.4, 114.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 8.4, 1.0, 0.06), 540, 1150, 0, 0, gt);
  sky(ctx, gt, { mode: 'night', black: 1, moon: false });
  hooded(ctx, 540, 460, 0.65, gt, { k: 0.75 });
  glow(ctx, 540, 1550, 400, 'rgba(180,100,255,0.8)', 0.35);
  drawLeo(ctx, 540, 1900, 0.62, leo(gt, { expr: 'determined', look: [0, -0.4], mouth: 0 }));
  tint(ctx, '#c4b8ec', 'multiply');
  screen(ctx, () => {
    ctaButton(ctx, 'like', 300, 980, seg(gt, 108.4, 108.7), gt, 108.9);
    ctaButton(ctx, 'com', 780, 980, seg(gt, 109.6, 109.9), gt, 110.1);
    ctaButton(ctx, 'fol', 540, 1200, seg(gt, 111.9, 112.2), gt, 112.5);
    // idee di poteri nei commenti
    const ik = seg(gt, 110.3, 110.6);
    if (ik > 0) for (const [s, x, y, c] of [['GHIACCIO?', 760, 760, '#9fe8ff'], ['OMBRA?', 340, 760, '#c9a8ff'], ['LUCE?', 560, 650, '#fff2b0']]) { txt(ctx, s, x + Math.sin(gt * 2 + x) * 10, y, { size: 54, fill: c, sc: easeBack(ik), lw: 12 }); }
  });
});
shot(114.8, END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.6, 0.12), 540, 1200, 0, 0, gt);
  sky(ctx, gt, { mode: 'night', black: 1, moon: false });
  glow(ctx, 540, 500, 700, 'rgba(170,80,255,0.6)', 0.5);
  const hx = 540 + 200 * 0.9, hy = 1830 - 360 * 0.9;
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'determined', look: [0, -0.7], hands: [[-150, -172], [200, -360]] }));
  tint(ctx, '#bcb0e8', 'multiply');
  purpleOrb(ctx, hx, hy - 20, 22 + 8 * seg(gt, 115.6, 116.8), gt, smooth(seg(gt, 115.4, 116.2)));
});
shot(END, DUR, 'cut', (ctx, gt, lt) => {
  screen(ctx, () => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const s1 = 'CONTINUA NEL', s2 = 'PROSSIMO EPISODIO...';
    const n = Math.floor(clamp((gt - END - 0.3) / 1.6) * (s1.length + s2.length));
    txt(ctx, s1.slice(0, Math.min(n, s1.length)), 540, 900, { size: 92, fill: '#ffffff', lw: 0, shadow: false });
    txt(ctx, s2.slice(0, Math.max(0, n - s1.length)), 540, 1020, { size: 92, fill: '#d9b8ff', lw: 0, shadow: false });
    purpleOrb(ctx, 540, 1200, 14, gt, seg(gt, END + 2.0, END + 2.6) * (0.7 + 0.3 * Math.sin(gt * 4)));
  });
});
