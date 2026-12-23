// LEO – IL RAGAZZO CHE DIVENTA PIÙ FORTE CON I LIKE · Episodio 1, VERSIONE ANIME. Verticale 1080x1920, 24 fps, 119,7 s.
// Ogni inquadratura è un'illustrazione anime (anime/hd/kNN_*.jpg) animata con zoom, panoramiche, tremolio, luci e particelle;
// sopra: interfaccia RPG, contatore dei like, frame d'impatto, sottotitoli dinamici (engine.js).
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, rng, noise1, flat, rrect, circle, blob, sparkle, glow } from './draw.js';
import { explosion, bolt, purpleOrb, speedLines, panel, heart, commentIcon, followIcon, iconStream, bigCounter, CYAN, VIOLET, RED, GOLD } from './like_bg.js';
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
const { shot, cam, seg, pulse, talk, txt, tint, screen, mark } = E;

// ---------------------------------------------------------------- illustrazioni
const NAMES = ['k01_kingdom', 'k02_dragon', 'k03_ceremony', 'k04_leo_touch', 'k06_mage', 'k07_mock', 'k08_forest_run', 'k09_eyes', 'k10_leo_scared', 'k11_beast', 'k12_attack',
  'k13_system', 'k14_leo_confused', 'k15_beast_ready', 'k16_fire_charge', 'k17_fireball', 'k18_relief', 'k19_three_monsters', 'k20_power_up', 'k21_lightning',
  'k24_hooded', 'k25_leo_terrified', 'k26_hooded_close', 'k27_leo_fists', 'k28_final'];
const IMG = {};
export async function init(ctx) {
  await E.init(ctx);
  await Promise.all(NAMES.map((n) => new Promise((res) => { const im = new Image(); im.onload = () => { IMG[n] = im; res(); }; im.onerror = () => res(); im.src = `anime/hd/${n}.jpg`; })));
}
/** disegna l'illustrazione a pieno schermo con la camera: zoom z0→z1, punto di fuoco (x,y) in coordinate 0..1 dell'immagine */
function plate(ctx, n, gt, lt, d, o = {}) {
  const im = IMG[n]; const iw = im ? im.width : 1440, ih = im ? im.height : 2580;
  const S = Math.max(W / iw, H / ih), dw = iw * S, dh = ih * S, ox = (W - dw) / 2, oy = (H - dh) / 2;
  const e = (o.ease || easeInOut)(clamp(lt / d));
  const z = (o.zf ? o.zf(gt, lt) : lerp(o.z0 ?? 1.04, o.z1 ?? 1.14, e));
  let cx = ox + dw * lerp(o.x0 ?? 0.5, o.x1 ?? o.x0 ?? 0.5, e), cy = oy + dh * lerp(o.y0 ?? 0.5, o.y1 ?? o.y0 ?? 0.5, e);
  const hw = W / 2 / z, hh = H / 2 / z;
  cx = clamp(cx, ox + hw, ox + dw - hw); cy = clamp(cy, oy + hh, oy + dh - hh);
  cam(ctx, z, cx, cy, o.rot || 0, o.shake || 0, gt);
  if (im) ctx.drawImage(im, ox, oy, dw, dh);
  else {   // segnaposto (illustrazione non ancora generata)
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1438'); g.addColorStop(1, '#05040c'); ctx.fillStyle = g; ctx.fillRect(ox, oy, dw, dh);
    txt(ctx, n, 540, 960, { size: 60, fill: '#888', lw: 0, shadow: false });
  }
  return { X: (u) => ox + dw * u, Y: (v) => oy + dh * v, z };
}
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
  if (kind === 'like') heart(ctx, -110, 0, 46, col); else if (kind === 'com') commentIcon(ctx, -110, 0, 44); else followIcon(ctx, -110, 0, 46);
  ctx.font = '62px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(kind === 'like' ? 'LIKE' : kind === 'com' ? 'COMMENTA' : 'SEGUI', 40, 22);
  ctx.restore();
  if (tap > 0) tapHand(ctx, x + 120 * s0, y + 60 * s0, tap);
};

// ======================= SCENA 1 · L'INIZIO (0 – 13.6)
shot(0, 2.6, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k01_kingdom', gt, lt, 2.6, { z0: 1.0, z1: 1.1, y0: 0.6, y1: 0.48, ease: easeOut });
  rays(ctx, 540, 260, gt, 0.5);
  motes(ctx, gt, 26, 3, '#fff2c0', { speed: 40, size: 4, a: 0.7 });
});
shot(2.6, 4.4, 'whoosh', (ctx, gt, lt) => {
  plate(ctx, 'k02_dragon', gt, lt, 1.8, { z0: 1.25, z1: 1.08, x0: 0.3, x1: 0.62, y0: 0.45, ease: easeOut, shake: 0.25 });
  speed(ctx, gt, 0.25 * (1 - seg(gt, 2.6, 4.0)), '#ffffff', 540, 960, 50, 560);
  motes(ctx, gt, 16, 5, '#ffffff', { speed: 260, size: 3, a: 0.5, wob: 8 });
});
shot(4.4, 6.6, 'cut', (ctx, gt, lt) => {
  const P = plate(ctx, 'k03_ceremony', gt, lt, 2.2, { z0: 1.02, z1: 1.12, x0: 0.5, y0: 0.42 });
  const f = pulse(gt, 4.5, 0.9);
  flash(ctx, 'rgba(255,140,60,1)', f * 0.35);
  glowS(ctx, 540, 820, 520, 'rgba(255,120,40,1)', 0.3 + 0.3 * f);
  motes(ctx, gt, 40, 7, '#ffb24a', { speed: 160, size: 5, a: 0.8, x0: 200, x1: 880 });
});
shot(6.6, 8.6, 'cut', (ctx, gt, lt) => {
  const P = plate(ctx, 'k04_leo_touch', gt, lt, 2.0, { z0: 1.06, z1: 1.2, x0: 0.45, y0: 0.42, x1: 0.55, y1: 0.5, shake: shakeAt(gt, 8.35, 0.5, 0.8) });
  crack(ctx, P.X(0.7), P.Y(0.58), 1.4, seg(gt, 8.3, 8.55));
  flash(ctx, 'rgba(160,220,255,1)', pulse(gt, 8.33, 0.25) * 0.4);
  grade(ctx, 'rgba(70,80,120,1)', seg(gt, 8.35, 8.6) * 0.3);
});
shot(8.6, 9.6, 'cut', (ctx, gt, lt) => {   // primo piano: il cristallo resta spento e si crepa
  const P = plate(ctx, 'k04_leo_touch', gt, lt, 1.0, { z0: 2.3, z1: 2.45, x0: 0.68, y0: 0.6, shake: 0.15 });
  crack(ctx, P.X(0.7), P.Y(0.58), 1.6, 1);
  grade(ctx, 'rgba(60,70,110,1)', 0.35);
  vign(ctx, 'rgba(0,0,0,1)', 0.6);
});
shot(9.6, 12.9, 'flash', (ctx, gt, lt) => {
  plate(ctx, 'k06_mage', gt, lt, 3.3, { zf: (g, l) => punch(g, 9.65, 1.45, 1.12) * (1 + 0.04 * l), x0: 0.45, y0: 0.32, shake: shakeAt(gt, 9.7, 0.6, 1) });
  speed(ctx, gt, 0.45 * (1 - seg(gt, 9.7, 10.6)), '#ffffff', 540, 700, 70, 460);
  mark(ctx, '!', 900, 560, seg(gt, 9.75, 10.0), 0.15, YEL);
});
shot(12.9, 14.6, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k07_mock', gt, lt, 1.7, { z0: 1.0, z1: 1.1, y0: 0.55 });
  for (const [a, x, y, r] of [[13.0, 230, 640, -0.2], [13.3, 850, 560, 0.18], [13.7, 300, 980, 0.1], [14.0, 820, 900, -0.12]]) sfxText(ctx, 'HA HA!', x, y, seg(gt, a, a + 0.25), 70, '#ffffff', r);
  glowS(ctx, 540, 1300, 300, 'rgba(180,220,255,1)', 0.15);
});

// ======================= SCENA 2 · IL SEGRETO (13.6 – 36.0)
shot(14.6, 17.0, 'whoosh', (ctx, gt, lt) => {
  plate(ctx, 'k08_forest_run', gt, lt, 2.4, { z0: 1.0, z1: 1.12, y0: 0.6, y1: 0.55 });
  grade(ctx, 'rgba(120,140,220,1)', 0.15);
  motes(ctx, gt, 14, 11, '#cfe8ff', { speed: 20, size: 3, a: 0.6 });
});
shot(17.0, 18.9, 'cut', (ctx, gt, lt) => {
  const P = plate(ctx, 'k09_eyes', gt, lt, 1.9, { z0: 1.0, z1: 1.7, x0: 0.5, y0: 0.6, ease: easeIn });
  const e = 0.6 + 0.4 * pulse(gt, 17.15, 0.8);
  add(ctx, () => { glow(ctx, P.X(0.465), P.Y(0.598), 50, 'rgba(255,30,40,1)', e); glow(ctx, P.X(0.535), P.Y(0.598), 50, 'rgba(255,30,40,1)', e); });
  vign(ctx, 'rgba(0,0,0,1)', 0.5);
});
shot(18.9, 20.8, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k10_leo_scared', gt, lt, 1.9, { z0: 1.12, z1: 1.22, x0: 0.55, y0: 0.4, shake: 0.12 });
  vign(ctx, 'rgba(120,0,20,1)', 0.35 + 0.15 * Math.sin(gt * 7));
});
shot(20.8, 23.0, 'flash', (ctx, gt, lt) => {
  plate(ctx, 'k11_beast', gt, lt, 2.2, { zf: (g) => punch(g, 20.85, 1.5, 1.06, 0.4), x0: 0.62, y0: 0.32, shake: shakeAt(gt, 20.9, 1.3, 1.3) + 0.1 });
  speed(ctx, gt, 0.3 * (1 - seg(gt, 20.9, 21.8)), 'rgba(255,90,120,1)', 640, 600, 60, 460);
  motes(ctx, gt, 30, 13, '#b070ff', { speed: 90, size: 5, a: 0.6 });
  vign(ctx, 'rgba(90,0,30,1)', 0.45);
});
shot(23.0, 25.2, 'cut', (ctx, gt, lt) => {
  const frozen = seg(gt, 24.55, 24.9);
  plate(ctx, 'k12_attack', gt, lt, 1.5, { z0: 1.12, z1: 1.32, x0: 0.5, y0: 0.45, ease: easeIn, shake: (0.3 + shakeAt(gt, 24.5, 0.5, 1.5)) * (1 - frozen) });
  speed(ctx, gt, 0.4 * (1 - frozen), '#ffffff', 540, 900, 70, 420);
  grade(ctx, 'rgba(40,120,170,1)', frozen * 0.45, 'color');   // il tempo si ferma: colori freddi
  grade(ctx, 'rgba(10,30,60,1)', frozen * 0.35);
  motes(ctx, gt, 30, 17, '#9ff4ff', { speed: 25, size: 4, a: frozen });
});
shot(25.2, 29.7, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k13_system', gt, lt, 4.5, { z0: 1.0, z1: 1.08, y0: 0.55 });
  glowS(ctx, 540, 760, 650, 'rgba(110,230,255,1)', 0.3 * seg(gt, 25.2, 25.7));
  motes(ctx, gt, 34, 19, '#9ff4ff', { speed: 30, size: 4, a: 0.8 });
  screen(ctx, () => {
    panel(ctx, 540, 700, 920, 560, gt, seg(gt, 25.2, 25.6), { col: 'blu', title: 'SISTEMA ATTIVATO', lines: [['POTERE SPECIALE:', 56, '#bff8ff', 26.5], ['ENERGIA', 96, '#e2c4ff', 27.6], ["DELL'ETERNITÀ", 84, '#e2c4ff', 28.1]] });
    if (gt > 27.6) for (let i = 0; i < 10; i++) sparkle(ctx, 540 + Math.cos(i * 0.7 + gt) * 420, 780 + Math.sin(i * 1.3 + gt * 1.4) * 160, 16, '#e2c4ff', 0.5 + 0.5 * Math.sin(gt * 5 + i));
  });
});
shot(29.7, 33.4, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k13_system', gt, lt, 3.7, { z0: 1.1, z1: 1.16, y0: 0.6 });
  grade(ctx, 'rgba(5,10,30,1)', 0.45, 'source-over');
  screen(ctx, () => panel(ctx, 540, 820, 940, 1000, gt, seg(gt, 29.65, 30.0), {
    col: 'blu', title: 'STATO DI LEO', bars: [['LIVELLO', 1, 0.04, 29.8], ['FORZA', 1, 0.04, 29.95], ['VELOCITÀ', 1, 0.04, 30.1], ['MAGIA', 1, 0.04, 30.25], ['ESPERIENZA', 0, 0, 30.4]],
    lines: [['', 20], ['IL TUO POTERE CRESCE', 52, '#ffffff', 30.6], ["CON L'ENERGIA", 52, '#ffffff', 31.5], ['GENERATA DAGLI ALTRI', 52, YEL, 32.2]] }));
});
shot(33.4, 36.0, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k14_leo_confused', gt, lt, 2.6, { z0: 1.1, z1: 1.25, x0: 0.5, y0: 0.38 });
  glowS(ctx, 540, 700, 600, 'rgba(110,230,255,1)', 0.2);
  mark(ctx, '?', 860, 520, seg(gt, 33.6, 33.9), 0.15, CYAN);
});

// ======================= SCENA 3 · PRIMA MISSIONE (36.0 – 54.5)
shot(36.0, 39.9, 'flash', (ctx, gt, lt) => {
  plate(ctx, 'k15_beast_ready', gt, lt, 3.9, { z0: 1.0, z1: 1.08, y0: 0.45, shake: shakeAt(gt, 36.0, 0.5, 0.4) });
  grade(ctx, 'rgba(10,8,30,1)', 0.35, 'source-over');
  screen(ctx, () => {
    panel(ctx, 540, 700, 940, 640, gt, seg(gt, 36.1, 36.5), { col: 'gold', title: 'MISSIONE SPECIALE', lines: [['OTTIENI', 54, '#fff', 37.2], ['100 LIKE', 110, '#ff7aa8', 37.55], ['PER SBLOCCARE LA PRIMA ABILITÀ', 44, '#fff2c0', 38.6]], progress: [0, 100, 'LIKE'] });
    if (gt > 37.55) heart(ctx, 210, 790, 46, '#ff3b6b', seg(gt, 37.55, 37.75));
  });
});
shot(39.9, 43.0, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k15_beast_ready', gt, lt, 3.1, { zf: (g, l) => punch(g, 39.95, 1.35, 1.12) * (1 + 0.05 * l), x0: 0.5, y0: 0.32, shake: 0.2 + shakeAt(gt, 40.0, 1.2, 1.2) });
  vign(ctx, 'rgba(200,0,40,1)', 0.4 + 0.25 * Math.sin(gt * 8));
  motes(ctx, gt, 24, 23, '#b070ff', { speed: 100, size: 5, a: 0.6 });
});
shot(43.0, 45.3, 'cut', (ctx, gt, lt) => {   // "Aiutiamolo!": il pulsante mi piace
  plate(ctx, 'k10_leo_scared', gt, lt, 2.3, { z0: 1.25, z1: 1.38, x0: 0.55, y0: 0.38, shake: 0.08 });
  grade(ctx, 'rgba(10,8,30,1)', 0.25, 'source-over');
  const k = seg(gt, 44.85, 45.1);
  if (k > 0) screen(ctx, () => {
    const tap = pulse(gt, 45.35, 0.25) + pulse(gt, 45.65, 0.25);
    ctx.save(); ctx.translate(540, 1250); ctx.scale(easeBack(k) * (1 - tap * 0.12), easeBack(k) * (1 - tap * 0.12));
    glow(ctx, 0, 0, 300, 'rgba(255,60,110,0.9)', 0.7); flat(ctx, circle(0, 0, 130), '#ffffff', 8, '#ff3b6b'); heart(ctx, 0, 4, 70, '#ff3b6b'); ctx.restore();
    tapHand(ctx, 640, 1350, tap);
  });
});
shot(45.3, 49.2, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k15_beast_ready', gt, lt, 3.9, { z0: 1.15, z1: 1.2, y0: 0.5 });
  grade(ctx, 'rgba(25,0,35,1)', 0.6, 'source-over');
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
shot(49.2, 51.3, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k16_fire_charge', gt, lt, 2.1, { z0: 1.02, z1: 1.12, y0: 0.5 });
  glowS(ctx, 540, 1200, 700, 'rgba(255,120,40,1)', 0.2 + 0.15 * Math.sin(gt * 9));
  motes(ctx, gt, 50, 29, '#ffb24a', { speed: 220, size: 5, a: 0.9 });
  screen(ctx, () => panel(ctx, 540, 1170, 900, 440, gt, seg(gt, 49.2, 49.55), { col: 'red', title: 'NUOVA ABILITÀ', lines: [['SBLOCCATA:', 52, '#ffd0da', 49.4], ['PALLA DI FUOCO', 100, '#ffb24a', 50.4]] }));
});
shot(51.3, 52.3, 'cut', (ctx, gt, lt) => {   // "Palla… di… FUOCO!"
  plate(ctx, 'k16_fire_charge', gt, lt, 1.0, { zf: (g) => punch(g, 51.3, 1.9, 1.55, 0.3) + seg(g, 51.9, 52.3) * 0.25, x0: 0.3, y0: 0.42, shake: 0.25 + seg(gt, 51.9, 52.3) });
  speed(ctx, gt, 0.6, 'rgba(255,190,90,1)', 420, 900, 90, 360);
  motes(ctx, gt, 60, 31, '#ffd27a', { speed: 380, size: 5, a: 1 });
  flash(ctx, 'rgba(255,150,60,1)', seg(gt, 51.9, 52.3) * 0.5);
});
shot(52.3, 54.5, 'flash', (ctx, gt, lt) => {
  plate(ctx, 'k17_fireball', gt, lt, 2.2, { z0: 1.18, z1: 1.04, y0: 0.45, ease: easeOut, shake: shakeAt(gt, 52.3, 1.6, 1.6) });
  screen(ctx, () => add(ctx, () => explosion(ctx, 540, 820, 520, seg(gt, 52.3, 53.6), gt)));
  flash(ctx, 'rgba(255,170,80,1)', (1 - seg(gt, 52.3, 53.2)) * 0.45);
  motes(ctx, gt, 50, 37, '#ffb24a', { speed: 300, size: 6, a: 1 - seg(gt, 53.6, 54.5) });
});

// ======================= SCENA 4 · COLPO DI SCENA (54.5 – 79.7)
shot(54.5, 57.6, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k18_relief', gt, lt, 3.1, { z0: 1.04, z1: 1.14, y0: 0.42 });
  motes(ctx, gt, 22, 41, '#ffb24a', { speed: 50, size: 4, a: 0.7 });
});
shot(57.6, 60.3, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k19_three_monsters', gt, lt, 2.7, { zf: (g, l) => punch(g, 58.1, 1.3, 1.1) * (1 + 0.12 * seg(g, 59.25, 59.6)), y0: 0.4, shake: 0.15 + shakeAt(gt, 58.1, 1.0, 1) + shakeAt(gt, 59.3, 0.6, 0.8) });
  vign(ctx, 'rgba(110,0,40,1)', 0.45);
  motes(ctx, gt, 30, 43, '#b070ff', { speed: 90, size: 5, a: 0.6 });
});
shot(60.3, 64.2, 'flash', (ctx, gt, lt) => {
  plate(ctx, 'k19_three_monsters', gt, lt, 3.9, { z0: 1.0, z1: 1.06, y0: 0.45 });
  grade(ctx, 'rgba(10,8,30,1)', 0.35, 'source-over');
  screen(ctx, () => panel(ctx, 540, 760, 940, 700, gt, seg(gt, 60.3, 60.65), { col: 'gold', title: 'NUOVA MISSIONE', lines: [['RAGGIUNGI', 54, '#fff', 61.4], ['500 LIKE', 120, '#ff7aa8', 61.85], ['PER SBLOCCARE IL', 46, '#fff2c0', 62.6], ['LIVELLO 2', 84, GOLD, 63.3]], progress: [likesAt(gt), 500, 'LIKE'] }));
});
shot(64.2, 71.3, 'cut', (ctx, gt, lt) => {   // "Aspettate!": like, commenti e follower volano verso Leo
  const pw = seg(gt, 65.5, 71.3);
  plate(ctx, 'k20_power_up', gt, lt, 7.1, { z0: 1.2, z1: 1.05, y0: 0.5 });
  grade(ctx, 'rgba(10,8,30,1)', 0.55 * (1 - pw), 'source-over');
  glowS(ctx, 540, 1200, 700, 'rgba(255,210,110,1)', 0.15 + 0.35 * pw);
  motes(ctx, gt, 40, 47, '#ffe27a', { speed: 160 + 200 * pw, size: 5, a: 0.4 + 0.6 * pw });
  screen(ctx, () => {
    iconStream(ctx, gt, 65.3, 1, 540, 1150, ['like', 'com', 'like', 'fol'], 60, 11);
    iconStream(ctx, gt, 67.3, 1, 540, 1150, ['like', 'like', 'com', 'fol'], 60, 12);
    for (const [kind, x, y, a] of [['like', 270, 600, 67.8], ['com', 540, 520, 68.2], ['fol', 810, 600, 69.3]]) {
      const k = seg(gt, a, a + 0.25); if (k <= 0) continue; const s = easeBack(k) * (1 + 0.1 * pulse(gt, a, 0.3));
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); glow(ctx, 0, 0, 180, kind === 'like' ? '#ff3b6b' : kind === 'com' ? '#3cc8ff' : '#ffb020', 0.6);
      if (kind === 'like') heart(ctx, 0, 0, 70); else if (kind === 'com') commentIcon(ctx, 0, 0, 66); else followIcon(ctx, 0, 0, 66); ctx.restore();
    }
  });
});
shot(71.3, 76.7, 'flash', (ctx, gt, lt) => {
  plate(ctx, 'k20_power_up', gt, lt, 5.4, { z0: 1.05, z1: 1.18, y0: 0.42, shake: shakeAt(gt, 71.4, 0.8, 0.8) + shakeAt(gt, 73.4, 0.5, 0.5) });
  glowS(ctx, 540, 1100, 800, 'rgba(255,220,120,1)', 0.35 + 0.15 * Math.sin(gt * 6));
  rays(ctx, 540, 1000, gt, 0.6, 'rgba(255,230,150,1)', 16, 1500);
  motes(ctx, gt, 70, 53, '#fff2a8', { speed: 420, size: 5, a: 1 });
  bigText(ctx, '500 LIKE RAGGIUNTI!', 560, seg(gt, 71.4, 71.7) * (1 - seg(gt, 73.2, 73.4)), 84, '#ff7aa8');
  bigText(ctx, 'LIVELLO 2!', 560, seg(gt, 73.4, 73.7) * (1 - seg(gt, 74.1, 74.3)), 130, GOLD);
  screen(ctx, () => panel(ctx, 540, 600, 920, 480, gt, seg(gt, 74.2, 74.55), { col: 'blu', title: 'NUOVA ABILITÀ', lines: [['LIVELLO 2:', 52, '#bff8ff', 74.4], ['FULMINE CELESTE', 92, '#9fe0ff', 75.4]] }));
});
shot(76.7, 79.7, 'cut', (ctx, gt, lt) => {
  const hit = seg(gt, 77.6, 77.7);
  plate(ctx, 'k21_lightning', gt, lt, 3.0, { zf: (g, l) => g < 77.65 ? 1.2 + 0.08 * seg(g, 76.7, 77.6) : punch(g, 77.65, 1.18, 1.03, 0.5), x0: 0.42, y0: 0.42, shake: 0.15 + shakeAt(gt, 77.65, 1.6, 1.8) });
  if (gt > 77.6) screen(ctx, () => add(ctx, () => { const a = 1 - seg(gt, 77.7, 79.2); for (let i = 0; i < 3; i++) bolt(ctx, 540 + (i - 1) * 160, -50, 540 + (i - 1) * 90, 1500, gt, i * 7 + Math.floor(gt * 12), 1.6 - i * 0.3, a); }));
  flash(ctx, 'rgba(190,230,255,1)', hit * (1 - seg(gt, 77.7, 78.6)) * 0.8);
  speed(ctx, gt, 0.5 * seg(gt, 76.8, 77.6) * (1 - hit), '#cfeaff', 540, 900, 80, 380);
});

// ======================= SCENA 5 · IL MISTERO (79.7 – 99.3)
shot(79.7, 83.8, 'whoosh', (ctx, gt, lt) => {   // il cielo di Aetheria diventa nero
  plate(ctx, 'k01_kingdom', gt, lt, 4.1, { z0: 1.15, z1: 1.05, y0: 0.45 });
  const dk = smooth(seg(gt, 80.0, 82.6));
  grade(ctx, 'rgba(90,60,150,1)', dk * 0.75, 'multiply');
  screen(ctx, () => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(5,0,15,0.95)'); g.addColorStop(0.5 * dk + 0.05, 'rgba(10,0,25,0.6)'); g.addColorStop(1, 'rgba(10,0,25,0)'); ctx.globalAlpha = dk; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
  if (gt > 82.5) screen(ctx, () => add(ctx, () => bolt(ctx, 200, -40, 380, 900, gt, 3 + Math.floor(gt * 10), 1.2, (1 - seg(gt, 82.5, 83.3)) * 0.9)));
  flash(ctx, 'rgba(180,120,255,1)', pulse(gt, 82.5, 0.3) * 0.5);
});
shot(83.8, 88.5, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k24_hooded', gt, lt, 4.7, { z0: 1.0, z1: 1.12, y0: 0.35, shake: 0.12 + shakeAt(gt, 87.3, 1.0, 1.4) });
  add(ctx, () => { const e = 0.6 + 0.4 * Math.sin(gt * 3); glow(ctx, 470, 380, 70, 'rgba(190,90,255,1)', e); glow(ctx, 610, 380, 70, 'rgba(190,90,255,1)', e); });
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
shot(88.5, 91.4, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k25_leo_terrified', gt, lt, 2.9, { z0: 1.15, z1: 1.32, x0: 0.5, y0: 0.38, ease: easeIn, shake: 0.18 });
  for (const a of [89.3, 90.1, 90.9]) vign(ctx, 'rgba(160,0,50,1)', pulse(gt, a, 0.35) * 0.6);
  vign(ctx, 'rgba(40,0,60,1)', 0.4);
});
shot(91.4, 98.6, 'cut', (ctx, gt, lt) => {
  const P = plate(ctx, 'k26_hooded_close', gt, lt, 7.2, { z0: 1.0, z1: 1.22, y0: 0.4 });
  const e = 0.55 + 0.25 * Math.sin(gt * 2.4) + talk('figura', gt) * 0.5;
  glowS(ctx, 540, 760, 520, 'rgba(160,70,255,1)', 0.18 * e);
  motes(ctx, gt, 26, 59, '#b070ff', { speed: 60, size: 5, a: 0.5 });
  vign(ctx, 'rgba(0,0,0,1)', 0.5);
});

// ======================= SCENA 6 · MISSIONE IMPOSSIBILE (99.3 – 116)
shot(98.6, 106.2, 'flash', (ctx, gt, lt) => {
  plate(ctx, 'k27_leo_fists', gt, lt, 7.6, { z0: 1.0, z1: 1.1, y0: 0.4, shake: shakeAt(gt, 98.6, 0.4, 0.5) });
  motes(ctx, gt, 30, 61, '#c9a0ff', { speed: 120, size: 5, a: 0.7 });
  grade(ctx, 'rgba(10,6,30,1)', 0.25 * seg(gt, 99.2, 99.6), 'source-over');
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
shot(106.2, 114.4, 'cut', (ctx, gt, lt) => {
  plate(ctx, 'k28_final', gt, lt, 8.2, { z0: 1.0, z1: 1.1, y0: 0.5 });
  grade(ctx, 'rgba(10,6,30,1)', 0.2, 'source-over');
  motes(ctx, gt, 24, 67, '#c9a0ff', { speed: 50, size: 4, a: 0.6 });
  screen(ctx, () => {
    ctaButton(ctx, 'like', 300, 800, seg(gt, 108.4, 108.7), gt, 108.9, 0.82);
    ctaButton(ctx, 'com', 780, 800, seg(gt, 109.5, 109.8), gt, 110.0, 0.82);
    ctaButton(ctx, 'fol', 540, 960, seg(gt, 111.75, 112.05), gt, 112.4, 0.8);
    const ik = seg(gt, 110.2, 110.5);
    if (ik > 0) for (const [s, x, y, c] of [['GHIACCIO?', 790, 620, '#9fe8ff'], ['OMBRA?', 290, 620, '#c9a8ff'], ['LUCE?', 540, 540, '#fff2b0']]) txt(ctx, s, x + Math.sin(gt * 2 + x) * 10, y, { size: 54, fill: c, sc: easeBack(ik), lw: 12 });
  });
});
shot(114.4, END, 'cut', (ctx, gt, lt) => {   // "Non ho paura di te." — la piccola luce viola
  const P = plate(ctx, 'k28_final', gt, lt, END - 114.4, { z0: 1.5, z1: 1.75, x0: 0.52, y0: 0.62, ease: easeOut });
  add(ctx, () => glow(ctx, P.X(0.6), P.Y(0.69), 120, 'rgba(190,100,255,1)', 0.5 + 0.4 * seg(gt, 114.6, 115.6) + 0.1 * Math.sin(gt * 9)));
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
