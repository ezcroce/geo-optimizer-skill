// LEO – IL RAGAZZO CHE DIVENTA PIÙ FORTE CON I LIKE · Episodio 1, VERSIONE ANIMATA CON IL DESIGN DELLA SERIE. Verticale 1080x1920, 24 fps, 119,7 s.
// Stessi personaggi, mostri e sfondi di leo-like.mp4 (characters.js, like_bg.js), regia della versione animata (likeb) e nuovo doppiaggio + musica epica (likea).
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, rng, noise1, flat, rrect, circle, blob, sparkle, glow } from './draw.js';
import { explosion, bolt, sparks, aura, fireOrb, eyesInDark, dragon, purpleOrb, speedLines, panel, heart, commentIcon, followIcon, iconStream, bigCounter, CYAN, VIOLET, RED, GOLD } from './like_bg.js';
import { drawLeo, KIDS } from './characters.js';
import { vgrad } from './backgrounds.js';
import { kingdom, hall, crystal, cape, oldMage, forest, beast, beastEyes, hooded } from './like_bg.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL } from './engine.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 119.7;
export const meta = { DUR, FPS };
const END = 115.95;

// ---------------------------------------------------------------- il contatore dei like (motore della trama)
const likesAt = (t) => t < 45.3 ? 0 : t < 47.25 ? 100 * Math.pow((t - 45.3) / 1.95, 2) : t < 65.5 ? 100 : t < 71.3 ? 100 + 400 * Math.pow((t - 65.5) / 5.8, 1.6) : 500;
const targetAt = (t) => t < 60.3 ? 100 : t < 99.3 ? 500 : 1000;
const levelAt = (t) => t < 73.4 ? 1 : 2;
const IMPACTS = [24.5, 52.3, 77.65, 87.3];

const E = createVideo({
  DUR, timeline: 'data/timeline_likea.json', splitAt: 1e9, titleUntil: 2.5, maxWords: 2, maxChars: 14, hudUntil: END,
  title: [['LEO', 170, YEL], ['IL RAGAZZO CHE DIVENTA', 62, '#fff'], ['PIÙ FORTE CON I LIKE', 80, '#ff7aa8']],
  subY: (n) => n > 1 ? 1590 : 1665,
  scenes: [
    { t: 0, label: "L'INIZIO" },
    { t: 13.6, label: 'IL SEGRETO' },
    { t: 36.0, label: 'PRIMA MISSIONE', labelSize: 54, labelCol: YEL },
    { t: 54.5, label: 'COLPO DI SCENA', labelSize: 54 },
    { t: 79.7, label: 'IL MISTERO', red: true },
    { t: 99.3, label: 'MISSIONE IMPOSSIBILE', labelSize: 44, labelCol: '#d9b8ff' },
  ],
  hudFn: (ctx, t) => likeHUD(ctx, t),
  post: (ctx, t) => {
    for (const a of IMPACTS) {   // impact frame anime: due fotogrammi in negativo, poi lampo bianco
      const d = t - a; if (d < 0 || d > 0.22) continue;
      ctx.save(); if (d < 0.09) { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); }
      else { ctx.globalAlpha = (0.22 - d) / 0.13 * 0.75; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); } ctx.restore();
    }
    // grana e vignetta cinematografica leggere su tutto
    ctx.save(); const g = ctx.createRadialGradient(540, 900, 650, 540, 960, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  },
});
export const CHIMES = E.CHIMES;
export const draw = E.draw;
const { shot, cam, push, seg, pulse, talk, txt, tint, screen, mark, blinkAt } = E;

export async function init(ctx) { await E.init(ctx); }
const shakeAt = (t, a, d = 0.6, amt = 1) => (t > a && t < a + d) ? amt * Math.pow(1 - (t - a) / d, 2) : 0;
const punch = (gt, at, zBig, zEnd, d = 0.35) => (gt < at ? zBig : lerp(zBig, zEnd, easeOut((gt - at) / d)));

// ---------------------------------------------------------------- effetti luminosi (in "screen"/"lighter" sopra l'illustrazione)
function add(ctx, fn, op = 'lighter') { ctx.save(); ctx.globalCompositeOperation = op; fn(); ctx.restore(); }
function flash(ctx, col, a) { if (a <= 0) return; screen(ctx, () => { ctx.globalAlpha = clamp(a); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); }
function grade(ctx, col, a, op = 'multiply') { if (a <= 0) return; screen(ctx, () => { ctx.globalAlpha = clamp(a); ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); }
function vign(ctx, col, a) { if (a <= 0) return; screen(ctx, () => { const g = ctx.createRadialGradient(540, 960, 420, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col); ctx.globalAlpha = clamp(a); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }); }
/** particelle che salgono (braci, scintille, polvere magica) in coordinate schermo */
function motes(ctx, t, n, seed, col, o = {}) {
  const R = rng(seed), a0 = o.a ?? 1; if (a0 <= 0) return;
  screen(ctx, () => add(ctx, () => {
    for (let i = 0; i < n; i++) {
      const sp = (o.speed ?? 120) * (0.5 + R()), x0 = (o.x0 ?? 0) + R() * ((o.x1 ?? W) - (o.x0 ?? 0)), ph = R() * 50, sz = (o.size ?? 6) * (0.4 + R());
      const y = (o.y1 ?? H + 40) - (((t + ph) * sp) % ((o.y1 ?? H + 40) - (o.y0 ?? -40)));
      const x = x0 + Math.sin(t * (0.8 + R()) + i) * (o.wob ?? 30);
      const fl = 0.55 + 0.45 * Math.sin(t * 6 + i * 1.7);
      ctx.globalAlpha = a0 * fl; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, sz, 0, TAU); ctx.fill();
      ctx.globalAlpha = a0 * fl * 0.25; ctx.beginPath(); ctx.arc(x, y, sz * 3, 0, TAU); ctx.fill();
    }
  }));
}
/** raggi luminosi da un punto (schermo) */
function rays(ctx, x, y, t, a, col = 'rgba(255,230,170,1)', n = 14, len = 1600) {
  if (a <= 0) return;
  screen(ctx, () => add(ctx, () => {
    ctx.translate(x, y); ctx.rotate(t * 0.05);
    for (let i = 0; i < n; i++) {
      const an = i / n * TAU, w = 0.05 + 0.04 * Math.sin(i * 3.1 + t);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, len); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a * (0.25 + 0.2 * Math.sin(t * 2 + i)); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, len, an - w, an + w); ctx.closePath(); ctx.fill();
    }
  }));
}
function glowS(ctx, x, y, r, col, a) { if (a > 0) screen(ctx, () => add(ctx, () => glow(ctx, x, y, r, col, a))); }
/** linee di velocità anime (schermo) */
function speed(ctx, t, k, col = '#ffffff', cx = 540, cy = 960, n = 80, inner = 420) { if (k > 0) screen(ctx, () => { ctx.globalAlpha = clamp(k); speedLines(ctx, cx, cy, t, 1, col, n, inner); }); }
/** crepa luminosa (coordinate mondo) */
function crack(ctx, x, y, s, k, col = '#dff6ff') {
  if (k <= 0) return; const R = rng(5);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 14;
  for (let b = 0; b < 5; b++) {
    let px = 0, py = 0, an = b / 5 * TAU + R(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0);
    const L = 6 * k; for (let i = 0; i < L; i++) { an += (R() - 0.5) * 1.2; px += Math.cos(an) * 26; py += Math.sin(an) * 26; ctx.lineTo(px, py); }
    ctx.stroke();
  }
  ctx.restore();
}
const bigText = (ctx, s, y, k, size, fill, rot = -0.04) => { if (k <= 0) return; screen(ctx, () => txt(ctx, s, 540, y, { size, fill, sc: easeBack(clamp(k)), rot, lw: 18 })); };
const sfxText = (ctx, s, x, y, k, size, fill, rot) => { if (k > 0) screen(ctx, () => txt(ctx, s, x, y, { size, fill, sc: easeBack(clamp(k)) * (1 + 0.05 * Math.sin(k * 20)), rot, lw: 14, a: clamp(2 - k * 1.2) })); };

// ---------------------------------------------------------------- HUD: contatore dei like + livello
function likeHUD(ctx, t) {
  if (t < 25.2) return;
  const k = easeBack(seg(t, 25.2, 25.6)), v = Math.round(likesAt(t)), tg = targetAt(t);
  const bump = clamp(likesAt(t) - likesAt(t - 0.12)) > 0 ? 0.08 : 0;
  ctx.save(); ctx.translate(850, 168); ctx.scale(k * (1 + bump), k * (1 + bump));
  glow(ctx, 0, 0, 220, 'rgba(255,60,110,0.7)', 0.35 + bump * 3);
  flat(ctx, rrect(-165 + 5, -55 + 8, 330, 110, 30), 'rgba(0,0,0,0.35)', 0);
  flat(ctx, rrect(-165, -55, 330, 110, 30), 'rgba(22,12,42,0.92)', 5, 'rgba(255,120,160,0.7)');
  heart(ctx, -108, 2, 34, '#ff3b6b');
  ctx.font = '800 64px Baloo'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(String(v), -62, 24);
  ctx.font = '800 34px Baloo'; ctx.fillStyle = '#ffb0c8'; ctx.textAlign = 'right'; ctx.fillText('/' + tg, 150, 24);
  ctx.restore();
  const lk = easeBack(seg(t, 25.5, 25.9)), lv = levelAt(t), lp = pulse(t, 73.4, 0.5);
  ctx.save(); ctx.translate(900, 268); ctx.scale(lk * (1 + lp * 0.4), lk * (1 + lp * 0.4));
  flat(ctx, rrect(-90, -36, 180, 72, 36), lv > 1 ? GOLD : CYAN, 5, '#ffffff');
  ctx.font = '800 46px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#10142e'; ctx.fillText('LV ' + lv, 0, 16);
  ctx.restore();
}
const tapHand = (ctx, x, y, tap) => { const hx = x - tap * 20, hy = y - tap * 20; flat(ctx, blob([[hx, hy], [hx + 30, hy + 90], [hx + 90, hy + 110], [hx + 70, hy + 160], [hx - 10, hy + 150]], 0.5), '#ffd9bd', 6, '#3b2530'); };
const ctaButton = (ctx, kind, x, y, k, gt, tapAt, s0 = 1) => {
  if (k <= 0) return; const tap = pulse(gt, tapAt, 0.25) + pulse(gt, tapAt + 0.35, 0.25);
  ctx.save(); ctx.translate(x, y); const sc = s0 * easeBack(k) * (1 - tap * 0.12); ctx.scale(sc, sc);
  const col = kind === 'like' ? '#ff3b6b' : kind === 'com' ? '#3cc8ff' : '#ffb020';
  glow(ctx, 0, 0, 260, col, 0.6);
  flat(ctx, rrect(-200, -80, 400, 160, 80), '#ffffff', 8, col);
  if (kind === 'like') heart(ctx, -110, 0, 46, col); else if (kind === 'com') commentIcon(ctx, -132, 0, 38); else followIcon(ctx, -110, 0, 46);
  const lab = kind === 'like' ? 'LIKE' : kind === 'com' ? 'COMMENTA' : 'SEGUI';
  ctx.font = '62px Luckiest'; const fs = Math.min(62, 62 * 225 / ctx.measureText(lab).width);
  ctx.font = `${fs}px Luckiest`; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(lab, kind === 'com' ? 62 : 50, fs * 0.36);
  ctx.restore();
  if (tap > 0) tapHand(ctx, x + 120 * s0, y + 60 * s0, tap);
};



// giovani maghi di Aetheria (stessi del primo episodio)
Object.assign(KIDS, {
  ryo: { hair: 'short', pal: { skin: '#f6d0b0', skinS: '#e2aa88', hair: '#d8442e', hairS: '#a8301e', hood: '#e8503c', hoodS: '#b8382a', jeans: '#3a2a4a', jeansS: '#2a1e38', iris: '#8a3a20', stripe: '#e8503c' }, cape: ['#ff6a4a', '#c8402a'] },
  elara: { hair: 'bob', lash: true, pal: { skin: '#ffe2cc', skinS: '#f0bc9c', hair: '#f2d27a', hairS: '#c9a54e', hood: '#3c9bff', hoodS: '#2a74cc', jeans: '#2a3a6a', jeansS: '#1e2a50', iris: '#3a6ab8', stripe: '#3c9bff' }, cape: ['#4aa8ff', '#2a78d0'] },
  brann: { hair: 'curly', pal: { skin: '#d9a07a', skinS: '#b97e58', hair: '#4a2e1e', hairS: '#301c10', hood: '#4fbf72', hoodS: '#36985a', jeans: '#4a3a2a', jeansS: '#36281c', iris: '#4a3a20', stripe: '#4fbf72' }, cape: ['#5fd68a', '#3aa860'] },
  nyx: { hair: 'pigtails', lash: true, pal: { skin: '#f3d4c0', skinS: '#ddae96', hair: '#2a1e3e', hairS: '#160e26', iris: '#6a3aa8', hood: '#7a52c8', hoodS: '#5a389e', jeans: '#2a1e3e', jeansS: '#1a1028', stripe: '#7a52c8' }, cape: ['#8a62d8', '#5e3ca8'] },
});

// ---------------------------------------------------------------- helper (stesso design del primo episodio)
function view(ctx, gt, lt, d, o = {}) {
  const e = (o.ease || easeInOut)(clamp(lt / d));
  const z = o.zf ? o.zf(gt, lt) : lerp(o.z0 ?? 1.0, o.z1 ?? 1.06, e);
  cam(ctx, z, lerp(o.x0 ?? 540, o.x1 ?? o.x0 ?? 540, e), lerp(o.y0 ?? 960, o.y1 ?? o.y0 ?? 960, e), o.rot || 0, o.shake || 0, gt);
}
const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const kid = (name, t, o = {}) => ({ kid: name, t, mouth: 0, blink: blinkAt(t, name.length * 5), ...o });
const mage = (ctx, name, x, y, s, t, o = {}) => { const c = KIDS[name].cape; if (!o.back) cape(ctx, x, y, s, t, c[0], c[1]); drawLeo(ctx, x, y, s, kid(name, t, o)); if (o.back) cape(ctx, x, y, s, t, c[0], c[1]); };
const BQ = [];
const bst = (ctx, ...a) => { beast(ctx, ...a); BQ.push(a); };
const night = (ctx, col = '#a9b6ec') => { tint(ctx, col, 'multiply'); while (BQ.length) beastEyes(ctx, ...BQ.shift()); };
const leoBack = (ctx, x, y, s, t, o = {}) => drawLeo(ctx, x, y, s, leo(t, { back: true, mouth: 0, ...o }));
const sweat = (ctx, x, y, s, k = 1) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; flat(ctx, blob([[x, y - 40 * s], [x + 22 * s, y + 10 * s], [x, y + 30 * s], [x - 22 * s, y + 10 * s]], 0.7), '#bfe8ff', 4 * s, '#3b6a9a'); ctx.restore(); };
const H2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const HANDS0 = [[-150, -172], [150, -172]];
const handsMix = (h1, k) => [H2(HANDS0[0], h1[0], k), H2(HANDS0[1], h1[1], k)];
function dust(ctx, x, y, t, k = 1, col = 'rgba(160,180,230,0.5)') { const R = rng(Math.floor(t * 6)); for (let i = 0; i < 5; i++) { const a = R() * Math.PI, d = 30 + R() * 60; ctx.save(); ctx.globalAlpha = k * (1 - ((t * 6) % 1)); ctx.fillStyle = col; ctx.fill(circle(x + Math.cos(a) * d - 30, y - Math.sin(a) * d * 0.4, 16 + R() * 18)); ctx.restore(); } }
function darkKingdom(ctx, gt, dk, px = 0) {
  kingdom(ctx, gt, { px });
  if (dk > 0) { tint(ctx, `rgba(20,8,50,${0.55 * dk})`, 'multiply'); tint(ctx, `rgba(8,0,20,${0.55 * dk})`); }
}

// ======================= SCENA 1 · L'INIZIO (0 – 13.6)
shot(0, 2.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 0.82, 0.12), 540, lerp(1180, 1020, smooth(lt / 2.6)), 0, 0, gt);
  kingdom(ctx, gt, { px: lt * 0.12 });
  dragon(ctx, lerp(1500, -500, gt / 3.6), lerp(980, 620, gt / 3.6), 0.3, gt, { flip: true, col: '#5a4a8a', colS: '#3e3266', wing: '#7a6ab0' });
});
shot(2.6, 4.4, 'whoosh', (ctx, gt, lt) => {   // il drago sfreccia davanti alla camera
  cam(ctx, push(lt, 1.8, 1.0, 0.05), 600, 1150, 0, 0.2, gt);
  kingdom(ctx, gt, { px: 0.3 + lt * 0.1 });
  const k = seg(gt, 2.6, 4.3);
  dragon(ctx, lerp(-600, 1700, k), lerp(1350, 950, k) + Math.sin(gt * 3) * 30, 1.3, gt, { flap: 7 });
  speed(ctx, gt, 0.3 * (1 - seg(gt, 2.6, 4.0)), '#ffffff', 540, 960, 50, 560);
});
shot(4.4, 6.6, 'cut', (ctx, gt, lt) => {   // la cerimonia: Ryo fa esplodere il cristallo di fuoco
  cam(ctx, push(lt, 2.2, 1.0, 0.06), lerp(500, 580, lt / 2.2), 1250, 0, 0, gt);
  hall(ctx, gt, { px: lt * 0.1 });
  const fire = smooth(seg(gt, 4.7, 5.0)) * (1 - smooth(seg(gt, 6.0, 6.6)));
  crystal(ctx, 540, 1640, 0.8, gt, { col: fire > 0.1 ? '#ff7a4a' : '#9fe8ff', k: 0.7 + fire * 0.6 });
  if (fire > 0) { for (let i = 0; i < 14; i++) sparkle(ctx, 540 + Math.cos(i + gt * 3) * 260 * fire, 1220 + Math.sin(i * 1.7 + gt * 3) * 200 * fire, 18, '#ffb24a', fire); }
  mage(ctx, 'ryo', 370, 1900, 0.55, gt, { turn: 0.4, look: [0.8, -0.4], expr: 'happy', mouth: 0.3, hands: [[-150, -172], [270, -560]] });
  for (const [n, x, s] of [['elara', 120, 0.5], ['brann', 860, 0.52], ['nyx', 1010, 0.48]]) mage(ctx, n, x, 1960, s, gt, { look: [x < 540 ? 0.6 : -0.6, -0.3], expr: 'happy', mouth: fire * 0.4 });
  drawLeo(ctx, 700, 2010, 0.52, leo(gt, { look: [-0.6, -0.3], turn: -0.2, mouth: 0 }));
  sfxText(ctx, 'WOW!', 860, 900, seg(gt, 5.0, 5.3), 80, '#ffb24a', 0.15);
});
function touchScene(ctx, gt) {
  hall(ctx, gt, { circle: false });
  tint(ctx, 'rgba(20,10,50,0.35)');
  const fl = gt < 8.3 ? (0.5 + 0.5 * Math.sin(gt * 40)) * seg(gt, 7.2, 7.6) : 0;
  crystal(ctx, 330, 1950, 0.9, gt, { col: '#9fe8ff', k: fl, dead: gt >= 8.3, crack: smooth(seg(gt, 8.3, 8.6)) });
  const r = easeInOut(seg(gt, 6.6, 7.2));
  drawLeo(ctx, 700, 1950, 0.85, leo(gt, { expr: gt < 8.3 ? 'worry' : 'shock', look: [-0.9, -0.3], turn: -0.3, hands: handsMix([[-330, -550], [150, -172]], r) }));
  if (gt > 8.35) txt(ctx, '. . .', 330, 1300, { size: 90, a: seg(gt, 8.4, 8.6) });
}
shot(6.6, 8.6, 'cut', (ctx, gt, lt) => {   // Leo tocca il cristallo: "Ti prego… brilla…"
  view(ctx, gt, lt, 2.0, { z0: 1.15, z1: 1.3, x0: 540, y0: 1500, shake: shakeAt(gt, 8.35, 0.5, 0.6) });
  touchScene(ctx, gt);
  flash(ctx, 'rgba(160,220,255,1)', pulse(gt, 8.33, 0.25) * 0.4);
});
shot(8.6, 9.6, 'cut', (ctx, gt, lt) => {   // primo piano: il cristallo resta spento e si crepa
  view(ctx, gt, lt, 1.0, { z0: 1.9, z1: 2.0, x0: 360, y0: 1480, shake: 0.12 });
  touchScene(ctx, gt);
  vign(ctx, 'rgba(0,0,0,1)', 0.55);
});
shot(9.6, 12.9, 'flash', (ctx, gt, lt) => {   // il mago: "Impossibile…"
  view(ctx, gt, lt, 3.3, { zf: (g, l) => punch(g, 9.65, 1.3, 1.0) * (1 + 0.04 * l), x0: 540, y0: 1600, shake: shakeAt(gt, 9.7, 0.6, 0.8) });
  hall(ctx, gt, { circle: false, px: 0.3 });
  tint(ctx, 'rgba(20,10,50,0.45)');
  const pt = easeOut(seg(gt, 10.4, 10.9));
  oldMage(ctx, 540, 2350, 1.2, { t: gt, expr: 'shock', mouth: talk('mago', gt), blink: blinkAt(gt, 23), look: [lerp(0.3, -0.6, pt), 0.2], hands: [H2([-230, -380], [-420, -760], pt), [240, -470]] });
  speed(ctx, gt, 0.6 * (1 - seg(gt, 9.7, 10.6)), '#ffffff', 540, 820, 70, 380);
  mark(ctx, '!', 880, 640, seg(gt, 9.75, 10.0), 0.15, YEL);
});
shot(12.9, 14.6, 'cut', (ctx, gt, lt) => {   // tutti ridono
  cam(ctx, push(lt, 1.7, 1.0, 0.06), 540, 1150, 0, 0, gt);
  hall(ctx, gt, { circle: false });
  tint(ctx, 'rgba(20,10,50,0.3)');
  const laugh = (s) => 0.5 + 0.4 * Math.abs(Math.sin(gt * 9 + s));
  mage(ctx, 'brann', 330, 1640, 0.44, gt, { expr: 'happy', mouth: laugh(1), look: [0.7, 0.3], hands: [[-150, -172], [250, -420]] });
  mage(ctx, 'nyx', 760, 1640, 0.44, gt, { expr: 'happy', mouth: laugh(2), look: [-0.7, 0.3], turn: -0.2, flip: true });
  mage(ctx, 'ryo', 160, 1850, 0.56, gt, { expr: 'happy', mouth: laugh(3), look: [0.8, 0.2], turn: 0.3, hands: [[-150, -172], [280, -430]] });
  mage(ctx, 'elara', 930, 1850, 0.56, gt, { expr: 'happy', mouth: laugh(4), look: [-0.8, 0.2], turn: -0.3, hands: [[-260, -420], [150, -172]] });
  const sl = smooth(seg(gt, 13.0, 13.6));
  drawLeo(ctx, 540, 1960, 0.72, leo(gt, { expr: 'worry', look: [0, 0.9], slump: sl, headTilt: 0.12 * sl, tears: sl, mouth: 0 }));
  for (const [x, y, a] of [[220, 980, 13.0], [860, 1020, 13.3], [300, 1180, 13.7], [800, 1240, 14.0]]) { const k = seg(gt, a, a + 0.2); if (k > 0) txt(ctx, 'HA HA!', x, y - (gt - a) * 40, { size: 64, fill: '#fff', sc: easeBack(k), rot: x < 540 ? -0.15 : 0.15 }); }
});

// ======================= SCENA 2 · IL SEGRETO (13.6 – 36.0)
shot(14.6, 17.0, 'whoosh', (ctx, gt, lt) => {   // Leo corre da solo nella foresta
  const k = seg(gt, 14.6, 17.0), lx = lerp(180, 760, k);
  cam(ctx, 1.0, lerp(470, 610, k), 1450, 0, 0, gt);
  forest(ctx, gt, { px: lt * 0.35 });
  drawLeo(ctx, lx, 1880, 0.5, leo(gt, { walk: gt * 3.6, lean: 0.08, turn: 0.4, expr: 'worry', look: [0.6, 0], mouth: 0, hands: [[-170 + Math.sin(gt * 22.6) * 50, -200], [170 - Math.sin(gt * 22.6) * 50, -200]] }));
  dust(ctx, lx - 30, 1880, gt, 0.7);
});
shot(17.0, 18.9, 'cut', (ctx, gt, lt) => {   // occhi rossi nel buio
  view(ctx, gt, lt, 1.9, { z0: 1.0, z1: 1.6, x0: 540, y0: 1300, ease: easeIn });
  forest(ctx, gt, { px: 0.8, flies: false });
  tint(ctx, 'rgba(0,0,15,0.5)');
  eyesInDark(ctx, 540, 1300, 1.2, gt, (0.6 + 0.4 * pulse(gt, 17.15, 0.8)) * smooth(seg(gt, 17.0, 17.3)));
  vign(ctx, 'rgba(0,0,0,1)', 0.5);
});
shot(18.9, 20.8, 'cut', (ctx, gt, lt) => {   // "Chi… chi c'è?!"
  view(ctx, gt, lt, 1.9, { z0: 1.0, z1: 1.06, y0: 1300, shake: 0.08 });
  forest(ctx, gt, { px: 1.2, trunks: false });
  const look = Math.sin(gt * 2.4);
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'shock', look: [look * 0.9, -0.1], turn: look * 0.35 }));
  sweat(ctx, 700, 1150, 1, 1);
  vign(ctx, 'rgba(120,0,20,1)', 0.35 + 0.15 * Math.sin(gt * 7));
});
shot(20.8, 23.0, 'flash', (ctx, gt, lt) => {   // la creatura d'ombra ruggisce
  view(ctx, gt, lt, 2.2, { zf: (g) => punch(g, 20.85, 1.25, 1.0, 0.4), x0: 540, y0: 1200, shake: shakeAt(gt, 20.9, 1.3, 1.0) });
  forest(ctx, gt, { px: 0.3, flies: false });
  const rise = easeOut(seg(gt, 20.8, 21.4));
  bst(ctx, 560, 2000 + (1 - rise) * 500, 1.25, gt, { open: 0.3 + 0.7 * pulse(gt, 21.0, 1.6) });
  night(ctx, '#a0a2d8');
  leoBack(ctx, 260, 2300, 0.75, gt, { turn: 0.3 });
  sfxText(ctx, 'GRAAAH!', 540, 560, seg(gt, 20.95, 21.25), 110, '#ff5a7a', -0.08);
  vign(ctx, 'rgba(90,0,30,1)', 0.4);
});
function attackScene(ctx, tt) {
  forest(ctx, tt, { px: 0.5, flies: false });
  const k = easeIn(seg(tt, 23.0, 24.5));
  bst(ctx, 600, 2050 + k * 150, lerp(1.2, 1.6, k), tt, { open: 0.9, claw: easeInOut(seg(tt, 23.1, 24.0)), lunge: seg(tt, 23.6, 24.5) });
  night(ctx, '#a0a2d8');
  leoBack(ctx, 300, 2350, 0.95, tt, { turn: 0.3, hands: [[-200, -500], [200, -520]] });
}
shot(23.0, 25.2, 'cut', (ctx, gt, lt) => {   // l'attacco… e il tempo si ferma
  const frozen = seg(gt, 24.55, 24.9), tt = Math.min(gt, 24.55);
  view(ctx, gt, lt, 1.5, { z0: 1.05, z1: 1.18, x0: 560, y0: 1250, ease: easeIn, shake: (0.3 + shakeAt(gt, 24.5, 0.5, 1.5)) * (1 - frozen) });
  attackScene(ctx, tt);
  speed(ctx, gt, 0.4 * (1 - frozen), '#ffffff', 540, 900, 70, 420);
  grade(ctx, 'rgba(60,110,200,1)', frozen * 0.45, 'color');
  tint(ctx, `rgba(60,110,200,${0.3 * frozen})`);
  motes(ctx, gt, 30, 17, '#9ff4ff', { speed: 25, size: 4, a: frozen });
});
const frozenBg = (ctx) => { attackScene(ctx, 24.55); grade(ctx, 'rgba(60,110,200,1)', 0.45, 'color'); tint(ctx, 'rgba(60,110,200,0.3)'); };
shot(25.2, 29.7, 'cut', (ctx, gt, lt) => {
  view(ctx, gt, lt, 4.5, { z0: 1.18, z1: 1.22, x0: 560, y0: 1250 });
  frozenBg(ctx);
  glowS(ctx, 540, 760, 650, 'rgba(110,230,255,1)', 0.3 * seg(gt, 25.2, 25.7));
  motes(ctx, gt, 34, 19, '#9ff4ff', { speed: 30, size: 4, a: 0.8 });
  screen(ctx, () => {
    panel(ctx, 540, 700, 920, 560, gt, seg(gt, 25.2, 25.6), { col: 'blu', title: 'SISTEMA ATTIVATO', lines: [['POTERE SPECIALE:', 56, '#bff8ff', 26.5], ['ENERGIA', 96, '#e2c4ff', 27.6], ["DELL'ETERNITÀ", 84, '#e2c4ff', 28.1]] });
    if (gt > 27.6) for (let i = 0; i < 10; i++) sparkle(ctx, 540 + Math.cos(i * 0.7 + gt) * 420, 780 + Math.sin(i * 1.3 + gt * 1.4) * 160, 16, '#e2c4ff', 0.5 + 0.5 * Math.sin(gt * 5 + i));
  });
});
shot(29.7, 33.4, 'cut', (ctx, gt, lt) => {
  view(ctx, gt, lt, 3.7, { z0: 1.22, z1: 1.25, x0: 560, y0: 1250 });
  frozenBg(ctx); tint(ctx, 'rgba(5,10,30,0.5)');
  screen(ctx, () => panel(ctx, 540, 820, 940, 1000, gt, seg(gt, 29.65, 30.0), {
    col: 'blu', title: 'STATO DI LEO', bars: [['LIVELLO', 1, 0.04, 29.8], ['FORZA', 1, 0.04, 29.95], ['VELOCITÀ', 1, 0.04, 30.1], ['MAGIA', 1, 0.04, 30.25], ['ESPERIENZA', 0, 0, 30.4]],
    lines: [['', 20], ['IL TUO POTERE CRESCE', 52, '#ffffff', 30.6], ["CON L'ENERGIA", 52, '#ffffff', 31.5], ['GENERATA DAGLI ALTRI', 52, YEL, 32.2]] }));
});
shot(33.4, 36.0, 'cut', (ctx, gt, lt) => {   // "Cosa? Che cosa significa?"
  view(ctx, gt, lt, 2.6, { z0: 1.0, z1: 1.06, y0: 1300 });
  forest(ctx, 24.55, { px: 1.0, flies: false, trunks: false });
  tint(ctx, 'rgba(60,110,200,0.3)');
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'worry', look: [0.2 + 0.2 * Math.sin(gt * 1.5), -0.5], headTilt: 0.1 + 0.04 * Math.sin(gt * 1.2) }));
  glowS(ctx, 540, 700, 600, 'rgba(110,230,255,1)', 0.2);
  motes(ctx, gt, 20, 21, '#9ff4ff', { speed: 25, size: 4, a: 0.7 });
  mark(ctx, '?', 870, 760, seg(gt, 33.6, 33.9), 0.15, CYAN);
});

// ======================= SCENA 3 · PRIMA MISSIONE (36.0 – 54.5)
shot(36.0, 39.9, 'flash', (ctx, gt, lt) => {
  view(ctx, gt, lt, 3.9, { z0: 1.0, z1: 1.06, y0: 1200, shake: shakeAt(gt, 36.0, 0.5, 0.4) });
  forest(ctx, gt, { px: 0.7, flies: false });
  bst(ctx, 540, 2150, 1.2, gt, { open: 0.3 + 0.2 * Math.abs(Math.sin(gt * 2.5)), claw: 0.9 });
  night(ctx, '#a0a2d8');
  tint(ctx, 'rgba(10,8,30,0.35)');
  screen(ctx, () => {
    panel(ctx, 540, 700, 940, 640, gt, seg(gt, 36.1, 36.5), { col: 'gold', title: 'MISSIONE SPECIALE', lines: [['OTTIENI', 54, '#fff', 37.2], ['100 LIKE', 110, '#ff7aa8', 37.55], ['PER SBLOCCARE LA PRIMA ABILITÀ', 44, '#fff2c0', 38.6]], progress: [0, 100, 'LIKE'] });
    if (gt > 37.55) heart(ctx, 210, 790, 46, '#ff3b6b', seg(gt, 37.55, 37.75));
  });
});
shot(39.9, 43.0, 'cut', (ctx, gt, lt) => {   // "Leo è in pericolo!"
  view(ctx, gt, lt, 3.1, { zf: (g, l) => punch(g, 39.95, 1.25, 1.05) * (1 + 0.04 * l), x0: 540, y0: 1100, shake: 0.2 + shakeAt(gt, 40.0, 1.2, 1.0) });
  forest(ctx, gt, { px: 0.4, flies: false });
  bst(ctx, 540, 2500, 1.8, gt, { open: 0.4 + 0.5 * Math.abs(Math.sin(gt * 2.2)), claw: 0.3 });
  night(ctx, '#a0a2d8');
  vign(ctx, 'rgba(200,0,40,1)', 0.4 + 0.25 * Math.sin(gt * 8));
});
shot(43.0, 45.3, 'cut', (ctx, gt, lt) => {   // "Aiutiamolo!": il pulsante mi piace
  view(ctx, gt, lt, 2.3, { z0: 1.0, z1: 1.06, y0: 1300, shake: 0.06 });
  forest(ctx, gt, { px: 0.9, flies: false, trunks: false });
  drawLeo(ctx, 540, 1980, 0.8, leo(gt, { expr: 'shock', look: [0.3, -0.8], lean: -0.15, slump: 0.4, hands: [[-260, -420], [260, -440]], mouth: 0.25 }));
  sweat(ctx, 680, 1450, 0.9, 1);
  const k = seg(gt, 44.85, 45.1);
  if (k > 0) screen(ctx, () => {
    const tap = pulse(gt, 45.35, 0.25) + pulse(gt, 45.65, 0.25);
    ctx.save(); ctx.translate(540, 900); ctx.scale(easeBack(k) * (1 - tap * 0.12), easeBack(k) * (1 - tap * 0.12));
    glow(ctx, 0, 0, 300, 'rgba(255,60,110,0.9)', 0.7); flat(ctx, circle(0, 0, 130), '#ffffff', 8, '#ff3b6b'); heart(ctx, 0, 4, 70, '#ff3b6b'); ctx.restore();
    tapHand(ctx, 640, 1000, tap);
  });
});
shot(45.3, 49.2, 'cut', (ctx, gt, lt) => {
  view(ctx, gt, lt, 3.9, { z0: 1.0, z1: 1.04, y0: 1200 });
  forest(ctx, gt, { px: 0.6, flies: false });
  drawLeo(ctx, 540, 1960, 0.6, leo(gt, { expr: 'worry', look: [0, -0.8], mouth: 0 }));
  tint(ctx, 'rgba(25,0,35,0.6)');
  const burst = pulse(gt, 47.3, 0.6);
  flash(ctx, 'rgba(255,80,140,1)', burst * 0.3);
  screen(ctx, () => {
    iconStream(ctx, gt, 45.2, 1 - seg(gt, 47.4, 47.8), 540, 800, ['like'], 46, 3);
    bigCounter(ctx, 540, 820, 1.25 + burst * 0.25, likesAt(gt), 100, gt, seg(gt, 45.3, 45.6));
    if (gt > 47.3) { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, d = 200 + (gt - 47.3) * 900; heart(ctx, 540 + Math.cos(a) * d, 820 + Math.sin(a) * d, 30, '#ff3b6b', 1 - seg(gt, 47.3, 48.2)); } }
  });
  bigText(ctx, '100 LIKE', 1330, seg(gt, 47.3, 47.6), 120, '#ff7aa8');
  bigText(ctx, 'RAGGIUNTI!', 1460, seg(gt, 47.45, 47.75), 100, YEL);
});
shot(49.2, 51.3, 'cut', (ctx, gt, lt) => {   // NUOVA ABILITÀ: aura di fuoco
  view(ctx, gt, lt, 2.1, { z0: 1.0, z1: 1.05, y0: 1200 });
  forest(ctx, gt, { px: 0.8, flies: false });
  aura(ctx, 540, 1880, 0.85, gt, 0.4 + 0.4 * seg(gt, 49.2, 50.0), 'rgba(255,150,60,0.9)', '#ffb24a');
  const r = easeOut(seg(gt, 50.3, 50.8));
  drawLeo(ctx, 540, 1880, 0.85, leo(gt, { expr: 'determined', look: [0.2, 0.4 - 0.6 * r], hands: handsMix([[-150, -172], [170, -470]], r), mouth: 0 }));
  fireOrb(ctx, 540 + 170 * 0.85, 1880 - 470 * 0.85, 26 + 14 * seg(gt, 50.6, 51.3), gt, seg(gt, 50.5, 50.8));
  motes(ctx, gt, 50, 29, '#ffb24a', { speed: 220, size: 5, a: 0.9 });
  screen(ctx, () => panel(ctx, 540, 640, 900, 440, gt, seg(gt, 49.2, 49.55), { col: 'red', title: 'NUOVA ABILITÀ', lines: [['SBLOCCATA:', 52, '#ffd0da', 49.4], ['PALLA DI FUOCO', 100, '#ffb24a', 50.4]] }));
});
shot(51.3, 52.3, 'cut', (ctx, gt, lt) => {   // "Palla… di… FUOCO!"
  view(ctx, gt, lt, 1.0, { zf: (g) => punch(g, 51.3, 1.45, 1.25, 0.3) + seg(g, 51.9, 52.3) * 0.12, x0: 640, y0: 1350, shake: 0.2 + seg(gt, 51.9, 52.3) });
  forest(ctx, gt, { px: 1.1, flies: false, trunks: false });
  aura(ctx, 500, 1900, 0.9, gt, 0.9, 'rgba(255,150,60,0.9)', '#ffb24a');
  drawLeo(ctx, 500, 1900, 0.9, leo(gt, { expr: 'determined', look: [0.6, -0.1], turn: 0.3, hands: [[-150, -172], [330, -520]], mouth: Math.max(talk('leo', gt), 0.15) }));
  fireOrb(ctx, 500 + 330 * 0.9 + 40, 1900 - 520 * 0.9, lerp(46, 150, easeOut(seg(gt, 51.3, 52.2))), gt, 1);
  speed(ctx, gt, 0.6, 'rgba(255,190,90,1)', 760, 1000, 90, 360);
  motes(ctx, gt, 60, 31, '#ffd27a', { speed: 380, size: 5, a: 1 });
  flash(ctx, 'rgba(255,150,60,1)', seg(gt, 51.9, 52.3) * 0.5);
});
shot(52.3, 54.5, 'flash', (ctx, gt, lt) => {   // la palla di fuoco colpisce il mostro
  view(ctx, gt, lt, 2.2, { z0: 1.12, z1: 1.0, y0: 1250, ease: easeOut, shake: shakeAt(gt, 52.3, 1.6, 1.4) });
  forest(ctx, gt, { px: 0.6, flies: false });
  const fk = seg(gt, 52.3, 52.5), gone = seg(gt, 52.9, 54.0);
  bst(ctx, 640, 2050, 1.15, gt, { open: 1, dissolve: gone, lunge: -0.4 * fk });
  night(ctx, '#a0a2d8');
  if (fk < 1) fireOrb(ctx, lerp(120, 640, easeIn(fk)), lerp(1600, 1350, fk), lerp(150, 200, fk), gt, 1);
  add(ctx, () => explosion(ctx, 640, 1350, 520, seg(gt, 52.45, 53.7), gt));
  flash(ctx, 'rgba(255,170,80,1)', (1 - seg(gt, 52.4, 53.2)) * 0.45);
  motes(ctx, gt, 50, 37, '#ffb24a', { speed: 300, size: 6, a: 1 - seg(gt, 53.6, 54.5) });
  sfxText(ctx, 'BOOM!', 540, 700, seg(gt, 52.5, 52.8), 140, '#ffb24a', -0.06);
});

// ======================= SCENA 4 · COLPO DI SCENA (54.5 – 79.7)
shot(54.5, 57.6, 'cut', (ctx, gt, lt) => {   // sollievo
  cam(ctx, push(lt, 3.1, 1.0, 0.06), 540, 1300, 0, 0, gt);
  forest(ctx, gt, { px: 0.9 });
  const pant = 1 - seg(gt, 55.6, 56.4);
  drawLeo(ctx, 540, 1880, 0.85, leo(gt, { expr: pant > 0.5 ? 'worry' : 'happy', look: [0.3, -0.2 + 0.5 * pant], mouth: pant > 0.5 ? 0.3 + 0.2 * Math.sin(gt * 9) : 0.2, slump: 0.5 * pant, lean: 0.06 * pant, hands: [[-170, -200], [170, -200]], breathe: 1 + 3 * pant }));
  sweat(ctx, 700, 1290, 0.9, pant);
  motes(ctx, gt, 22, 41, '#ffb24a', { speed: 50, size: 4, a: 0.7 });
});
function threeBeasts(ctx, gt, step = 1, fl = 0) {
  const st = (d) => Math.sin(clamp(step) * Math.PI * 0.5) * d, op = 0.4 + 0.4 * Math.abs(Math.sin(gt * 2.4));
  bst(ctx, 200 - fl * 250, 1800 + st(80), 0.8 * (1 - fl * 0.4), gt, { open: op, eyeCol: '#ff3355', dissolve: fl });
  bst(ctx, 880 + fl * 250, 1790 + st(80), 0.85 * (1 - fl * 0.4), gt + 1, { open: op, claw: 0.5, eyeCol: '#ff3355', dissolve: fl, flip: true });
  bst(ctx, 540, 1950 + st(100), 1.1 * (1 - fl * 0.4), gt + 2, { open: op + 0.2, eyeCol: '#ff3355', dissolve: fl });
}
shot(57.6, 60.3, 'cut', (ctx, gt, lt) => {   // altri tre mostri
  view(ctx, gt, lt, 2.7, { zf: (g) => punch(g, 58.1, 1.2, 1.02) * (1 + 0.1 * seg(g, 59.25, 59.6)), y0: 1250, shake: 0.12 + shakeAt(gt, 58.1, 1.0, 0.9) + shakeAt(gt, 59.3, 0.6, 0.7) });
  forest(ctx, gt, { px: 0.4, flies: false });
  threeBeasts(ctx, gt, seg(gt, 57.6, 59.3));
  night(ctx, '#a0a2d8');
  leoBack(ctx, 540, 2250, 0.75, gt, { hands: [[-200, -480], [200, -480]] });
  vign(ctx, 'rgba(110,0,40,1)', 0.45);
});
shot(60.3, 64.2, 'flash', (ctx, gt, lt) => {
  view(ctx, gt, lt, 3.9, { z0: 1.0, z1: 1.04, y0: 1250 });
  forest(ctx, gt, { px: 0.4, flies: false });
  threeBeasts(ctx, gt, 1);
  night(ctx, '#a0a2d8');
  tint(ctx, 'rgba(10,8,30,0.4)');
  screen(ctx, () => panel(ctx, 540, 760, 940, 700, gt, seg(gt, 60.3, 60.65), { col: 'gold', title: 'NUOVA MISSIONE', lines: [['RAGGIUNGI', 54, '#fff', 61.4], ['500 LIKE', 120, '#ff7aa8', 61.85], ['PER SBLOCCARE IL', 46, '#fff2c0', 62.6], ['LIVELLO 2', 84, GOLD, 63.3]], progress: [likesAt(gt), 500, 'LIKE'] }));
});
shot(64.2, 71.3, 'cut', (ctx, gt, lt) => {   // "Aspettate!": like, commenti e follower volano verso Leo
  const pw = seg(gt, 65.5, 71.3);
  cam(ctx, push(lt, 7.1, 1.0, 0.05), 540, 1300, 0, 0, gt);
  forest(ctx, gt, { px: 0.9, flies: false });
  tint(ctx, `rgba(10,8,30,${0.45 * (1 - pw)})`);
  aura(ctx, 540, 1900, 0.85, gt, 0.2 + 0.8 * pw);
  const f = easeOut(seg(gt, 65.0, 65.8));
  drawLeo(ctx, 540, 1900, 0.85, leo(gt, { expr: 'determined', look: [0, -0.4], mouth: 0, hands: handsMix([[-190, -230], [190, -230]], f) }));
  screen(ctx, () => {
    iconStream(ctx, gt, 65.3, 1, 540, 1350, ['like', 'com', 'like', 'fol'], 60, 11);
    iconStream(ctx, gt, 67.3, 1, 540, 1350, ['like', 'like', 'com', 'fol'], 60, 12);
    for (const [kind, x, y, a] of [['like', 270, 600, 67.8], ['com', 540, 520, 68.2], ['fol', 810, 600, 69.3]]) {
      const k = seg(gt, a, a + 0.25); if (k <= 0) continue; const s = easeBack(k) * (1 + 0.1 * pulse(gt, a, 0.3));
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); glow(ctx, 0, 0, 180, kind === 'like' ? '#ff3b6b' : kind === 'com' ? '#3cc8ff' : '#ffb020', 0.6);
      if (kind === 'like') heart(ctx, 0, 0, 70); else if (kind === 'com') commentIcon(ctx, 0, 0, 66); else followIcon(ctx, 0, 0, 66); ctx.restore();
    }
  });
});
shot(71.3, 76.7, 'flash', (ctx, gt, lt) => {   // colonna di luce: LIVELLO 2
  cam(ctx, push(lt, 5.4, 1.0, 0.06), 540, 1300, 0, shakeAt(gt, 71.4, 0.8, 0.6) + shakeAt(gt, 73.4, 0.5, 0.5), gt);
  forest(ctx, gt, { px: 0.9, flies: false });
  tint(ctx, 'rgba(10,6,30,0.35)');
  aura(ctx, 540, 1880, 0.85, gt, 1);
  drawLeo(ctx, 540, 1880, 0.85, leo(gt, { expr: 'determined', look: [0, -0.2], mouth: 0, bounce: -20 * pulse(gt, 73.4, 0.5), hands: [[-220, -260], [220, -260]] }));
  rays(ctx, 540, 1100, gt, 0.5, 'rgba(255,230,150,1)', 16, 1500);
  motes(ctx, gt, 70, 53, '#fff2a8', { speed: 420, size: 5, a: 1 });
  bigText(ctx, '500 LIKE RAGGIUNTI!', 560, seg(gt, 71.4, 71.7) * (1 - seg(gt, 73.2, 73.4)), 84, '#ff7aa8');
  bigText(ctx, 'LIVELLO 2!', 560, seg(gt, 73.4, 73.7) * (1 - seg(gt, 74.1, 74.3)), 130, GOLD);
  screen(ctx, () => panel(ctx, 540, 640, 920, 480, gt, seg(gt, 74.2, 74.55), { col: 'blu', title: 'NUOVA ABILITÀ', lines: [['LIVELLO 2:', 52, '#bff8ff', 74.4], ['FULMINE CELESTE', 92, '#9fe0ff', 75.4]] }));
});
shot(76.7, 77.65, 'cut', (ctx, gt, lt) => {   // "Fulmine… CELESTE!"
  view(ctx, gt, lt, 0.95, { z0: 1.1, z1: 1.22, x0: 580, y0: 1250, rot: -0.04, shake: 0.18 });
  forest(ctx, gt, { px: 0.8, flies: false, black: 0.35 });
  aura(ctx, 540, 1880, 0.85, gt, 0.9, 'rgba(140,210,255,0.9)', '#bfe8ff');
  const r = easeOut(seg(gt, 76.7, 77.0));
  drawLeo(ctx, 540, 1880, 0.85, leo(gt, { expr: 'determined', look: [0.2, -0.8], hands: handsMix([[-150, -172], [235, -800]], r), mouth: Math.max(talk('leo', gt), 0.15) }));
  const hx = 540 + 235 * 0.85, hy = 1880 - 800 * 0.85;
  add(ctx, () => { sparks(ctx, hx, hy - 30, 150, gt, 3, r); glow(ctx, hx, hy - 30, 240, 'rgba(150,220,255,1)', 0.8 * r); });
  speed(ctx, gt, 0.5, '#cfeaff', 540, 900, 80, 380);
});
shot(77.65, 79.7, 'flash', (ctx, gt, lt) => {   // il fulmine colpisce i mostri, che fuggono
  view(ctx, gt, lt, 2.05, { z0: 1.1, z1: 1.0, y0: 1250, shake: 0.12 + shakeAt(gt, 77.65, 1.6, 1.5) });
  forest(ctx, gt, { px: 0.4, flies: false, black: 0.4 });
  threeBeasts(ctx, gt, 1, easeIn(seg(gt, 78.4, 79.5)));
  night(ctx, '#a0a2d8');
  const a = 1 - seg(gt, 77.7, 79.0);
  screen(ctx, () => add(ctx, () => { for (let i = 0; i < 3; i++) bolt(ctx, 540 + (i - 1) * 200, -50, [200, 540, 880][i], 1400, gt, i * 7 + Math.floor(gt * 12), 1.4 - i * 0.2, a); }));
  flash(ctx, 'rgba(190,230,255,1)', (1 - seg(gt, 77.7, 78.6)) * 0.8);
  leoBack(ctx, 540, 2300, 0.75, gt, { hands: [[-150, -172], [235, -800]] });
  sfxText(ctx, 'KRAAK!', 540, 600, seg(gt, 77.7, 78.0), 130, '#bfe8ff', 0.06);
});

// ======================= SCENA 5 · IL MISTERO (79.7 – 99.3)
shot(79.7, 83.8, 'whoosh', (ctx, gt, lt) => {   // il cielo di Aetheria diventa nero
  cam(ctx, push(lt, 4.1, 0.9, 0.06), 540, 1100, 0, 0, gt);
  darkKingdom(ctx, gt, smooth(seg(gt, 80.0, 82.6)), 0.3);
  if (gt > 82.5) screen(ctx, () => add(ctx, () => bolt(ctx, 200, -40, 380, 900, gt, 3 + Math.floor(gt * 10), 1.2, (1 - seg(gt, 82.5, 83.3)) * 0.9)));
  flash(ctx, 'rgba(180,120,255,1)', pulse(gt, 82.5, 0.3) * 0.5);
});
shot(83.8, 88.5, 'cut', (ctx, gt, lt) => {   // la figura incappucciata gigante sopra il castello
  cam(ctx, push(lt, 4.7, 0.9, 0.06), 540, 1100, 0, 0.1 + shakeAt(gt, 87.3, 1.0, 1.2), gt);
  darkKingdom(ctx, gt, 1, 0.3);
  const rise = easeOut(seg(gt, 83.8, 85.6));
  hooded(ctx, 540, lerp(1150, 640, rise), 0.75, gt, { eyes: smooth(seg(gt, 84.6, 85.0)), k: 0.4 + 0.6 * rise });
  const n = gt < 87.28 ? Math.floor(rng(Math.floor(gt * 20))() * 900) : 999;
  screen(ctx, () => {
    if (gt < 86.0) panel(ctx, 540, 1180, 860, 300, gt, seg(gt, 83.85, 84.1), { col: 'red', shake: 0.6, glitch: 0.4, title: 'ATTENZIONE', lines: [['PRESENZA RILEVATA', 62, '#ffd0da', 84.8]] });
    else {
      panel(ctx, 540, 1000, 940, 620, gt, seg(gt, 86.0, 86.3), { col: 'red', shake: 0.5 + pulse(gt, 87.3, 0.5), glitch: gt < 87.28 ? 0.6 : 0.2, title: 'LIVELLO DEL NEMICO', lines: [] });
      const sc = gt >= 87.28 ? 1 + 0.3 * pulse(gt, 87.28, 0.4) : 1;
      ctx.save(); ctx.translate(540, 1170); ctx.scale(sc, sc); glow(ctx, 0, -80, 420, 'rgba(255,40,80,0.9)', 0.6);
      ctx.font = '800 300px Baloo'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#2a0010'; ctx.strokeText(String(n), 0, 0); ctx.fillStyle = gt >= 87.28 ? '#ff4d6d' : '#ffd0da'; ctx.fillText(String(n), 0, 0); ctx.restore();
    }
  });
  grade(ctx, 'rgba(255,20,60,1)', pulse(gt, 87.3, 0.6) * 0.3, 'screen');
});
shot(88.5, 91.4, 'cut', (ctx, gt, lt) => {   // "Livello… 999?!"
  view(ctx, gt, lt, 2.9, { z0: 1.0, z1: 1.12, y0: 1300, ease: easeIn, shake: 0.12 });
  forest(ctx, gt, { px: 1.2, trunks: false, flies: false, black: 1 });
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'shock', look: [noise1(gt * 25) * 0.12, -1 + Math.abs(noise1(gt * 21)) * 0.1], mouth: Math.max(0.3, talk('leo', gt)) }));
  sweat(ctx, 700, 1150, 1, 1);
  for (const a of [89.3, 90.1, 90.9]) vign(ctx, 'rgba(160,0,50,1)', pulse(gt, a, 0.35) * 0.6);
  vign(ctx, 'rgba(40,0,60,1)', 0.4);
});
shot(91.4, 98.6, 'cut', (ctx, gt, lt) => {   // "Finalmente… ti ho trovato…"
  cam(ctx, push(lt, 7.2, 1.0, 0.15), 540, 900, 0, 0, gt);
  screen(ctx, () => { ctx.fillStyle = vgrad(ctx, 0, 1920, [[0, '#07020f'], [1, '#1c0832']]); ctx.fillRect(0, 0, W, H); });
  hooded(ctx, 540, 820, 1.25, gt, { eyes: 0.85 + 0.15 * Math.sin(gt * 3) + talk('figura', gt) * 0.3 });
  motes(ctx, gt, 26, 59, '#b070ff', { speed: 60, size: 5, a: 0.5 });
  vign(ctx, 'rgba(0,0,0,1)', 0.45);
});

// ======================= SCENA 6 · MISSIONE IMPOSSIBILE (99.3 – 116)
shot(98.6, 106.2, 'flash', (ctx, gt, lt) => {   // Leo stringe i pugni
  cam(ctx, 1.0, 540, 960, 0, shakeAt(gt, 98.6, 0.4, 0.4), gt);
  hooded(ctx, 540, 520, 0.85, gt, { eyes: 1 });
  forest(ctx, gt, { px: 0.2, noSky: true, black: 1, flies: false, fog: false, trunks: false });
  drawLeo(ctx, 540, 1060, 0.85, leo(gt, { expr: 'determined', look: [0, -0.3], mouth: 0, hands: [[-175, -190], [175, -190]], bounce: Math.sin(gt * 30) * 2 * seg(gt, 98.6, 99.2) }));
  motes(ctx, gt, 30, 61, '#c9a0ff', { speed: 120, size: 5, a: 0.7 });
  screen(ctx, () => {
    panel(ctx, 540, 1130, 960, 700, gt, seg(gt, 99.3, 99.65), { col: 'violet', title: 'MISSIONE IMPOSSIBILE', titleSize: 54, lines: [] });
    for (const [kind, label, val, max, y, a] of [['like', '1.000 LIKE', 500, 1000, 1010, 101.25], ['com', '100 COMMENTI', 0, 100, 1170, 101.77], ['fol', '50 NUOVI FOLLOWER', 0, 50, 1330, 103.0]]) {
      const k = seg(gt, a, a + 0.25); if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - easeOut(k)) * 80, 0);
      if (kind === 'like') heart(ctx, 160, y, 44); else if (kind === 'com') commentIcon(ctx, 160, y, 42); else followIcon(ctx, 160, y, 42);
      ctx.font = '800 58px Baloo'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(label, 230, y + 20);
      flat(ctx, rrect(230, y + 40, 640, 22, 11), 'rgba(255,255,255,0.15)', 0); if (val > 0) flat(ctx, rrect(230, y + 40, 640 * val / max, 22, 11), VIOLET, 0);
      ctx.restore();
    }
    const pk = seg(gt, 103.9, 104.2);
    if (pk > 0) txt(ctx, 'PER SBLOCCARE IL TUO PROSSIMO POTERE', 540, 1445, { size: 38, font: 'Baloo', weight: 800, fill: '#e8d4ff', lw: 0, shadow: false, a: pk });
  });
});
shot(106.2, 114.4, 'cut', (ctx, gt, lt) => {   // Leo di spalle davanti al gigante
  cam(ctx, push(lt, 8.2, 1.0, 0.05), 540, 960, 0, 0, gt);
  hooded(ctx, 540, 460, 0.65, gt, { k: 0.75 });
  forest(ctx, gt, { px: 0.2, noSky: true, black: 1, flies: false, fog: false, trunks: false });
  leoBack(ctx, 540, 1900, 0.7, gt, { hands: [[-175, -190], [175, -190]] });
  purpleOrb(ctx, 540 + 175 * 0.7, 1900 - 190 * 0.7, 12 + 4 * Math.sin(gt * 5), gt, 0.9);
  motes(ctx, gt, 24, 67, '#c9a0ff', { speed: 50, size: 4, a: 0.6 });
  screen(ctx, () => {
    ctaButton(ctx, 'like', 300, 800, seg(gt, 108.4, 108.7), gt, 108.9, 0.82);
    ctaButton(ctx, 'com', 780, 800, seg(gt, 109.5, 109.8), gt, 110.0, 0.82);
    ctaButton(ctx, 'fol', 540, 960, seg(gt, 111.75, 112.05), gt, 112.4, 0.8);
    const ik = seg(gt, 110.2, 110.5);
    if (ik > 0) for (const [s, x, y, c] of [['GHIACCIO?', 790, 620, '#9fe8ff'], ['OMBRA?', 290, 620, '#c9a8ff'], ['LUCE?', 540, 540, '#fff2b0']]) txt(ctx, s, x + Math.sin(gt * 2 + x) * 10, y, { size: 54, fill: c, sc: easeBack(ik), lw: 12 });
  });
});
shot(114.4, END, 'cut', (ctx, gt, lt) => {   // "Non ho paura di te."
  cam(ctx, push(lt, END - 114.4, 1.0, 0.08), 540, 1300, 0, 0, gt);
  forest(ctx, gt, { px: 1.0, trunks: false, flies: false, black: 1 });
  const k = 0.5 + 0.5 * seg(gt, 114.6, 115.6);
  glowS(ctx, 540, 1600, 700, 'rgba(170,90,255,1)', 0.3 * k);
  drawLeo(ctx, 540, 1830, 0.9, leo(gt, { expr: 'determined', look: [0, -0.1], hands: [[-150, -172], [120, -330]] }));
  purpleOrb(ctx, 540 + 120 * 0.9, 1830 - 330 * 0.9 - 30, 30 + 6 * Math.sin(gt * 6), gt, k);
  motes(ctx, gt, 30, 71, '#d6b0ff', { speed: 90, size: 4, a: 0.8 });
});
shot(END, DUR, 'cut', (ctx, gt, lt) => {
  screen(ctx, () => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const s1 = 'CONTINUA NEL', s2 = 'PROSSIMO EPISODIO...';
    const n = Math.floor(clamp((gt - END - 0.4) / 1.5) * (s1.length + s2.length));
    txt(ctx, s1.slice(0, Math.min(n, s1.length)), 540, 900, { size: 92, fill: '#ffffff', lw: 0, shadow: false });
    txt(ctx, s2.slice(0, Math.max(0, n - s1.length)), 540, 1020, { size: 92, fill: '#d9b8ff', lw: 0, shadow: false });
    purpleOrb(ctx, 540, 1200, 14, gt, seg(gt, END + 2.2, END + 2.8) * (0.7 + 0.3 * Math.sin(gt * 4)));
  });
});
