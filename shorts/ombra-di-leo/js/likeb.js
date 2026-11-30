// LEO – IL RAGAZZO CHE DIVENTA PIÙ FORTE CON I LIKE · Episodio 1, VERSIONE ANIME ANIMATA. Verticale 1080x1920, 24 fps, 119,7 s.
// Tutto disegnato e animato col codice, nessuna immagine: personaggi in stile anime con scheletro (anime_rig.js) che camminano,
// corrono, parlano (labiale sul doppiaggio), lanciano magie; mondo e mostri in anime_world.js. Stesso doppiaggio e musica di likea.
import { TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, rng, noise1, flat, rrect, circle, blob, sparkle, glow } from './draw.js';
import { explosion, bolt, sparks, aura, fireOrb, eyesInDark, dragon, purpleOrb, speedLines, panel, heart, commentIcon, followIcon, iconStream, bigCounter, CYAN, VIOLET, RED, GOLD } from './like_bg.js';
import { drawHero, drawBust, pose, mixPose, runPose, handPos } from './anime_rig.js';
import { kingdomA, kingdomFront, hallA, crystalA, mageA, forestA, beastA, hoodedA, ledgeA, smoke, stars, fillAll, vgrad } from './anime_world.js';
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
const { shot, cam, seg, pulse, talk, txt, tint, screen, mark, blinkAt } = E;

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
  if (kind === 'like') heart(ctx, -110, 0, 46, col); else if (kind === 'com') commentIcon(ctx, -110, 0, 44); else followIcon(ctx, -110, 0, 46);
  ctx.font = '62px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(kind === 'like' ? 'LIKE' : kind === 'com' ? 'COMMENTA' : 'SEGUI', 40, 22);
  ctx.restore();
  if (tap > 0) tapHand(ctx, x + 120 * s0, y + 60 * s0, tap);
};


// ---------------------------------------------------------------- camera e personaggi
function view(ctx, gt, lt, d, o = {}) {
  const e = (o.ease || easeInOut)(clamp(lt / d));
  const z = o.zf ? o.zf(gt, lt) : lerp(o.z0 ?? 1.0, o.z1 ?? 1.06, e);
  cam(ctx, z, lerp(o.x0 ?? 540, o.x1 ?? o.x0 ?? 540, e), lerp(o.y0 ?? 960, o.y1 ?? o.y0 ?? 960, e), o.rot || 0, o.shake || 0, gt);
}
const lf = (gt, expr, o = {}) => ({ expr, mouth: talk('leo', gt), blink: blinkAt(gt, 1), ...o });
const at = (x, y, sc, p) => [x + p[0] * sc, y + p[1] * sc];
function dust(ctx, x, y, t, k = 1, col = 'rgba(160,180,230,0.5)') { const R = rng(Math.floor(t * 6)); for (let i = 0; i < 5; i++) { const a = R() * Math.PI, d = 30 + R() * 60; ctx.save(); ctx.globalAlpha = k * (1 - ((t * 6) % 1)); ctx.fillStyle = col; ctx.fill(circle(x + Math.cos(a) * d - 30, y - Math.sin(a) * d * 0.4, 16 + R() * 18)); ctx.restore(); } }
function birds(ctx, t, n, seed) { const R = rng(seed); ctx.save(); ctx.strokeStyle = '#3a2a5a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = ((R() * 1200 + t * (60 + R() * 40)) % 1400) - 160, y = 300 + R() * 500, w = 14 + R() * 10, f = Math.sin(t * 9 + i) * 8; ctx.beginPath(); ctx.moveTo(x - w, y - f); ctx.quadraticCurveTo(x - w * 0.4, y - 6, x, y); ctx.quadraticCurveTo(x + w * 0.4, y - 6, x + w, y - f); ctx.stroke(); } ctx.restore(); }

// ======================= SCENA 1 · L'INIZIO (0 – 13.6)
shot(0, 2.6, 'cut', (ctx, gt, lt) => {
  view(ctx, gt, lt, 2.6, { z0: 1.0, z1: 1.08, y0: 760, y1: 1000, ease: easeOut });
  kingdomA(ctx, gt);
  dragon(ctx, -100 + gt * 260, 470 + Math.sin(gt * 2) * 20, 0.3, gt);
  birds(ctx, gt, 9, 3);
  motes(ctx, gt, 26, 3, '#fff2c0', { speed: 40, size: 4, a: 0.7 });
});
shot(2.6, 4.4, 'whoosh', (ctx, gt, lt) => {   // il drago sfreccia davanti alla camera
  view(ctx, gt, lt, 1.8, { z0: 1.3, z1: 1.12, x0: 700, y0: 760, ease: easeOut, shake: 0.2 });
  kingdomA(ctx, gt);
  const k = seg(gt, 2.6, 4.3);
  dragon(ctx, lerp(-600, 1700, k), 820 - Math.sin(k * Math.PI) * 160, 1.5, gt, { flap: 7 });
  speed(ctx, gt, 0.3 * (1 - seg(gt, 2.6, 4.0)), '#ffffff', 540, 960, 50, 560);
  motes(ctx, gt, 16, 5, '#ffffff', { speed: 260, size: 3, a: 0.5, wob: 8 });
});
shot(4.4, 6.6, 'cut', (ctx, gt, lt) => {   // la cerimonia: un altro ragazzo fa esplodere il cristallo di fuoco
  view(ctx, gt, lt, 2.2, { z0: 1.0, z1: 1.1, y0: 1150 });
  const f = seg(gt, 4.7, 5.0) * (1 - 0.4 * seg(gt, 5.8, 6.6));
  hallA(ctx, gt, { laugh: f * 0.6 });
  aura(ctx, 540, 1400, 0.8, gt, f, 'rgba(255,120,40,0.9)', '#ffb24a');
  crystalA(ctx, 540, 1450, 0.85, gt, { lit: f, col: '#ff7a2a' });
  drawHero(ctx, 400, 1840, 0.72, pose('sky', { uaB: 2.45, faB: 0.1, uaA: -0.3, hA: 'relax', drop: 10 }), {}, { t: gt, pal: 'kidB', back: true });
  flash(ctx, 'rgba(255,140,60,1)', pulse(gt, 4.75, 0.6) * 0.4);
  motes(ctx, gt, 40, 7, '#ffb24a', { speed: 160, size: 5, a: f, x0: 250, x1: 830 });
  sfxText(ctx, 'WOW!', 860, 820, seg(gt, 5.0, 5.3), 80, '#ffb24a', 0.15);
});
function touchScene(ctx, gt) {
  hallA(ctx, gt);
  tint(ctx, 'rgba(20,10,50,0.25)');
  const hope = pulse(gt, 7.4, 0.9) * 0.35;
  crystalA(ctx, 760, 1520, 0.85, gt, { dark: 1, crack: seg(gt, 8.3, 8.55), lit: hope, col: '#9fe8ff' });
  mageA(ctx, 1010, 1760, 0.55, gt, { glow: 0.3 });
  const reach = seg(gt, 6.6, 7.3);
  drawHero(ctx, 380, 1820, 0.78, mixPose(pose('stand', { gx: 0.6 }), pose('touch', { uaB: 1.3, faB: 0.15, hB: 'open', tilt: 0.05, gx: 0.8, gy: 0.2 }), easeInOut(reach)), lf(gt, 'plead', { turn: 0.45, blink: 0 }), { t: gt });
}
shot(6.6, 8.6, 'cut', (ctx, gt, lt) => {   // Leo tocca il cristallo: "Ti prego… brilla…"
  view(ctx, gt, lt, 2.0, { z0: 1.0, z1: 1.16, x0: 540, x1: 600, y0: 1250, shake: shakeAt(gt, 8.35, 0.5, 0.8) });
  touchScene(ctx, gt);
  flash(ctx, 'rgba(160,220,255,1)', pulse(gt, 8.33, 0.25) * 0.4);
  grade(ctx, 'rgba(70,80,120,1)', seg(gt, 8.35, 8.6) * 0.3);
});
shot(8.6, 9.6, 'cut', (ctx, gt, lt) => {   // primo piano: il cristallo resta grigio e si crepa
  view(ctx, gt, lt, 1.0, { z0: 2.2, z1: 2.35, x0: 760, y0: 1230, shake: 0.15 });
  touchScene(ctx, gt);
  grade(ctx, 'rgba(60,70,110,1)', 0.35);
  vign(ctx, 'rgba(0,0,0,1)', 0.6);
});
shot(9.6, 12.9, 'flash', (ctx, gt, lt) => {   // il mago: "Impossibile…"
  view(ctx, gt, lt, 3.3, { zf: (g, l) => punch(g, 9.65, 1.45, 1.12) * (1 + 0.04 * l), x0: 540, y0: 960, shake: shakeAt(gt, 9.7, 0.6, 1) });
  hallA(ctx, gt); tint(ctx, 'rgba(15,8,40,0.35)');
  mageA(ctx, 520, 2350, 1.65, gt, { mouth: talk('mago', gt), shock: 1 - 0.5 * seg(gt, 11.5, 12.5), point: easeOut(seg(gt, 10.4, 10.9)), glow: 0.6 + 0.4 * talk('mago', gt) });
  speed(ctx, gt, 0.45 * (1 - seg(gt, 9.7, 10.6)), '#ffffff', 540, 900, 70, 460);
  mark(ctx, '!', 900, 560, seg(gt, 9.75, 10.0), 0.15, YEL);
});
shot(12.9, 14.6, 'cut', (ctx, gt, lt) => {   // tutti ridono
  view(ctx, gt, lt, 1.7, { z0: 1.0, z1: 1.1, y0: 1250 });
  hallA(ctx, gt, { laugh: 1 });
  const lm = (o) => 0.55 + 0.45 * Math.abs(Math.sin(gt * 11 + o));
  drawHero(ctx, 790, 1560, 0.5, pose('laugh'), { expr: 'laugh', mouth: lm(1) }, { t: gt + 1, pal: 'kidB' });
  drawHero(ctx, 170, 1800, 0.66, pose('laugh', { tilt: -0.18 + Math.sin(gt * 11) * 0.04 }), { expr: 'laugh', mouth: lm(0), turn: 0.4 }, { t: gt, pal: 'kidA' });
  drawHero(ctx, 910, 1790, 0.66, pose('point', { uaB: -2.0 }), { expr: 'laugh', mouth: lm(2), turn: 0.4 }, { t: gt + 2, pal: 'kidC', flip: true });
  drawHero(ctx, 530, 1880, 0.8, pose('slump'), { expr: 'sad', tears: 1, blink: blinkAt(gt, 1), gy: 0.9 }, { t: gt });
  for (const [a, x, y, r] of [[13.0, 230, 640, -0.2], [13.3, 850, 560, 0.18], [13.7, 300, 980, 0.1], [14.0, 820, 900, -0.12]]) sfxText(ctx, 'HA HA!', x, y, seg(gt, a, a + 0.25), 70, '#ffffff', r);
});

// ======================= SCENA 2 · IL SEGRETO (13.6 – 36.0)
shot(14.6, 17.0, 'whoosh', (ctx, gt, lt) => {   // Leo corre da solo nella foresta
  const k = seg(gt, 14.6, 17.0), lx = lerp(150, 760, k);
  view(ctx, gt, lt, 2.4, { z0: 1.15, z1: 1.2, x0: 420, x1: 640, y0: 1300, ease: (q) => q });
  forestA(ctx, gt, { px: -k * 0.9, fog: 0.6 });
  drawHero(ctx, lx, 1820, 0.62, runPose(gt * 1.7), { expr: 'sad', blink: blinkAt(gt, 1) }, { t: gt });
  dust(ctx, lx - 40, 1820, gt, 0.8);
  motes(ctx, gt, 14, 11, '#cfe8ff', { speed: 20, size: 3, a: 0.6 });
});
shot(17.0, 18.9, 'cut', (ctx, gt, lt) => {   // occhi rossi nel buio
  view(ctx, gt, lt, 1.9, { z0: 1.0, z1: 1.7, x0: 540, y0: 1180, ease: easeIn });
  forestA(ctx, gt, { moon: 0.5, fog: 0.9 });
  ctx.save(); ctx.globalAlpha = 0.5; beastA(ctx, 540, 1700, 0.6, gt, { eye: '#ff2a3a', rim: '#3a2a5a' }); ctx.restore();
  tint(ctx, 'rgba(0,0,10,0.55)');
  eyesInDark(ctx, 540, 1124, 1.0, gt, 0.6 + 0.4 * pulse(gt, 17.15, 0.8), '#ff2030');
  vign(ctx, 'rgba(0,0,0,1)', 0.5);
});
shot(18.9, 20.8, 'cut', (ctx, gt, lt) => {   // "Chi… chi c'è?!"
  view(ctx, gt, lt, 1.9, { z0: 1.0, z1: 1.08, y0: 1000, shake: 0.1 });
  forestA(ctx, gt, { moon: 0.7, fog: 0.7, px: 0.3 });
  const look = Math.sin(gt * 2.4);
  drawBust(ctx, 540, 1010, 1.9, lf(gt, 'scared', { turn: look * 0.45, gx: look * 0.9 }), { t: gt });
  vign(ctx, 'rgba(120,0,20,1)', 0.35 + 0.15 * Math.sin(gt * 7));
});
shot(20.8, 23.0, 'flash', (ctx, gt, lt) => {   // la creatura d'ombra ruggisce
  view(ctx, gt, lt, 2.2, { zf: (g) => punch(g, 20.85, 1.5, 1.06, 0.4), x0: 540, y0: 880, shake: shakeAt(gt, 20.9, 1.3, 1.3) + 0.1 });
  forestA(ctx, gt, { red: 0.5, moon: 0.6 });
  beastA(ctx, 540, 1900, 1.25, gt, { jaw: 0.55 + 0.45 * Math.abs(Math.sin(gt * 3)) });
  speed(ctx, gt, 0.3 * (1 - seg(gt, 20.9, 21.8)), 'rgba(255,90,120,1)', 540, 700, 60, 460);
  sfxText(ctx, 'GRAAAH!', 540, 420, seg(gt, 20.9, 21.2), 110, '#ff5a7a', -0.08);
  motes(ctx, gt, 30, 13, '#b070ff', { speed: 90, size: 5, a: 0.6 });
  vign(ctx, 'rgba(90,0,30,1)', 0.45);
});
function attackScene(ctx, tt) {
  forestA(ctx, tt, { red: 0.4, moon: 0.6 });
  const k = easeIn(seg(tt, 23.0, 24.5));
  beastA(ctx, 600, 1750 + k * 250, lerp(1.05, 1.75, k), tt, { jaw: 0.8, claw: seg(tt, 23.1, 24.1) });
  drawHero(ctx, 330, 2060, 1.0, pose('guard'), {}, { t: tt, back: true });
}
shot(23.0, 25.2, 'cut', (ctx, gt, lt) => {   // l'attacco… e il tempo si ferma
  const frozen = seg(gt, 24.55, 24.9), tt = Math.min(gt, 24.55);
  view(ctx, gt, lt, 1.5, { z0: 1.05, z1: 1.2, y0: 1000, ease: easeIn, shake: (0.3 + shakeAt(gt, 24.5, 0.5, 1.5)) * (1 - frozen) });
  attackScene(ctx, tt);
  speed(ctx, gt, 0.4 * (1 - frozen), '#ffffff', 540, 900, 70, 420);
  grade(ctx, 'rgba(40,120,170,1)', frozen * 0.45, 'color');
  grade(ctx, 'rgba(10,30,60,1)', frozen * 0.35);
  motes(ctx, gt, 30, 17, '#9ff4ff', { speed: 25, size: 4, a: frozen });
});
shot(25.2, 29.7, 'cut', (ctx, gt, lt) => {
  view(ctx, gt, lt, 4.5, { z0: 1.2, z1: 1.26, y0: 1000 });
  attackScene(ctx, 24.55);
  grade(ctx, 'rgba(40,120,170,1)', 0.45, 'color'); grade(ctx, 'rgba(10,30,60,1)', 0.5);
  glowS(ctx, 540, 760, 650, 'rgba(110,230,255,1)', 0.3 * seg(gt, 25.2, 25.7));
  motes(ctx, gt, 34, 19, '#9ff4ff', { speed: 30, size: 4, a: 0.8 });
  screen(ctx, () => {
    panel(ctx, 540, 700, 920, 560, gt, seg(gt, 25.2, 25.6), { col: 'blu', title: 'SISTEMA ATTIVATO', lines: [['POTERE SPECIALE:', 56, '#bff8ff', 26.5], ['ENERGIA', 96, '#e2c4ff', 27.6], ["DELL'ETERNITÀ", 84, '#e2c4ff', 28.1]] });
    if (gt > 27.6) for (let i = 0; i < 10; i++) sparkle(ctx, 540 + Math.cos(i * 0.7 + gt) * 420, 780 + Math.sin(i * 1.3 + gt * 1.4) * 160, 16, '#e2c4ff', 0.5 + 0.5 * Math.sin(gt * 5 + i));
  });
});
shot(29.7, 33.4, 'cut', (ctx, gt, lt) => {
  view(ctx, gt, lt, 3.7, { z0: 1.26, z1: 1.3, y0: 1000 });
  attackScene(ctx, 24.55);
  grade(ctx, 'rgba(40,120,170,1)', 0.45, 'color'); grade(ctx, 'rgba(5,10,30,1)', 0.6, 'source-over');
  screen(ctx, () => panel(ctx, 540, 820, 940, 1000, gt, seg(gt, 29.65, 30.0), {
    col: 'blu', title: 'STATO DI LEO', bars: [['LIVELLO', 1, 0.04, 29.8], ['FORZA', 1, 0.04, 29.95], ['VELOCITÀ', 1, 0.04, 30.1], ['MAGIA', 1, 0.04, 30.25], ['ESPERIENZA', 0, 0, 30.4]],
    lines: [['', 20], ['IL TUO POTERE CRESCE', 52, '#ffffff', 30.6], ["CON L'ENERGIA", 52, '#ffffff', 31.5], ['GENERATA DAGLI ALTRI', 52, YEL, 32.2]] }));
});
shot(33.4, 36.0, 'cut', (ctx, gt, lt) => {   // "Cosa? Che cosa significa?"
  view(ctx, gt, lt, 2.6, { z0: 1.0, z1: 1.08, y0: 1000 });
  forestA(ctx, 24.55, { moon: 0.6 });
  grade(ctx, 'rgba(40,120,170,1)', 0.45, 'color'); grade(ctx, 'rgba(10,30,60,1)', 0.3);
  drawBust(ctx, 540, 1010, 1.9, lf(gt, 'confused', { turn: -0.2 + 0.1 * Math.sin(gt * 1.5), gx: -0.4, gy: -0.3 }), { t: gt, tilt: 0.05 * Math.sin(gt * 1.2) });
  glowS(ctx, 540, 700, 600, 'rgba(110,230,255,1)', 0.2);
  motes(ctx, gt, 20, 21, '#9ff4ff', { speed: 25, size: 4, a: 0.7 });
  mark(ctx, '?', 870, 520, seg(gt, 33.6, 33.9), 0.15, CYAN);
});

// ======================= SCENA 3 · PRIMA MISSIONE (36.0 – 54.5)
function beastReady(ctx, gt, y = 2300, s = 1.1) {
  forestA(ctx, gt, { red: 0.3, moon: 0.6 });
  beastA(ctx, 540, y, s, gt, { jaw: 0.25 + 0.2 * Math.abs(Math.sin(gt * 2.5)), claw: 0.85 + 0.05 * Math.sin(gt * 3) });
}
shot(36.0, 39.9, 'flash', (ctx, gt, lt) => {
  view(ctx, gt, lt, 3.9, { z0: 1.0, z1: 1.08, shake: shakeAt(gt, 36.0, 0.5, 0.4) });
  beastReady(ctx, gt);
  grade(ctx, 'rgba(10,8,30,1)', 0.35, 'source-over');
  screen(ctx, () => {
    panel(ctx, 540, 700, 940, 640, gt, seg(gt, 36.1, 36.5), { col: 'gold', title: 'MISSIONE SPECIALE', lines: [['OTTIENI', 54, '#fff', 37.2], ['100 LIKE', 110, '#ff7aa8', 37.55], ['PER SBLOCCARE LA PRIMA ABILITÀ', 44, '#fff2c0', 38.6]], progress: [0, 100, 'LIKE'] });
    if (gt > 37.55) heart(ctx, 210, 790, 46, '#ff3b6b', seg(gt, 37.55, 37.75));
  });
});
shot(39.9, 43.0, 'cut', (ctx, gt, lt) => {   // "Leo è in pericolo!"
  view(ctx, gt, lt, 3.1, { zf: (g, l) => punch(g, 39.95, 1.35, 1.12) * (1 + 0.05 * l), x0: 540, y0: 900, shake: 0.2 + shakeAt(gt, 40.0, 1.2, 1.2) });
  forestA(ctx, gt, { red: 0.5, moon: 0.5 });
  beastA(ctx, 540, 2600, 1.8, gt, { jaw: 0.4 + 0.5 * Math.abs(Math.sin(gt * 2.2)), claw: 0.2 });
  vign(ctx, 'rgba(200,0,40,1)', 0.4 + 0.25 * Math.sin(gt * 8));
  motes(ctx, gt, 24, 23, '#b070ff', { speed: 100, size: 5, a: 0.6 });
});
shot(43.0, 45.3, 'cut', (ctx, gt, lt) => {   // "Aiutiamolo!": il pulsante mi piace
  view(ctx, gt, lt, 2.3, { z0: 1.0, z1: 1.08, y0: 1150, shake: 0.08 });
  forestA(ctx, gt, { red: 0.35, moon: 0.6 });
  drawHero(ctx, 540, 1840, 0.92, pose('scared'), lf(gt, 'scared', { gy: -0.5 }), { t: gt });
  grade(ctx, 'rgba(10,8,30,1)', 0.2, 'source-over');
  const k = seg(gt, 44.85, 45.1);
  if (k > 0) screen(ctx, () => {
    const tap = pulse(gt, 45.35, 0.25) + pulse(gt, 45.65, 0.25);
    ctx.save(); ctx.translate(540, 1330); ctx.scale(easeBack(k) * (1 - tap * 0.12), easeBack(k) * (1 - tap * 0.12));
    glow(ctx, 0, 0, 300, 'rgba(255,60,110,0.9)', 0.7); flat(ctx, circle(0, 0, 130), '#ffffff', 8, '#ff3b6b'); heart(ctx, 0, 4, 70, '#ff3b6b'); ctx.restore();
    tapHand(ctx, 640, 1430, tap);
  });
});
shot(45.3, 49.2, 'cut', (ctx, gt, lt) => {
  view(ctx, gt, lt, 3.9, { z0: 1.0, z1: 1.05, y0: 1150 });
  forestA(ctx, gt, { moon: 0.5 });
  drawHero(ctx, 540, 1880, 0.7, pose('guard'), { expr: 'determined', blink: blinkAt(gt, 1) }, { t: gt, glowEyes: null });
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
shot(49.2, 51.3, 'cut', (ctx, gt, lt) => {   // NUOVA ABILITÀ: aura di fuoco
  view(ctx, gt, lt, 2.1, { z0: 1.0, z1: 1.08, y0: 1000 });
  forestA(ctx, gt, { moon: 0.4 });
  glowS(ctx, 540, 1300, 800, 'rgba(255,110,30,1)', 0.25 + 0.1 * Math.sin(gt * 9));
  aura(ctx, 540, 1700, 1.0, gt, seg(gt, 49.2, 49.8), 'rgba(255,120,40,0.9)', '#ffb24a');
  drawHero(ctx, 540, 1700, 1.0, pose('power'), lf(gt, 'determined', { gy: -0.2 }), { t: gt });
  motes(ctx, gt, 50, 29, '#ffb24a', { speed: 220, size: 5, a: 0.9 });
  screen(ctx, () => panel(ctx, 540, 1170, 900, 440, gt, seg(gt, 49.2, 49.55), { col: 'red', title: 'NUOVA ABILITÀ', lines: [['SBLOCCATA:', 52, '#ffd0da', 49.4], ['PALLA DI FUOCO', 100, '#ffb24a', 50.4]] }));
});
const REACH = pose('reach');
shot(51.3, 52.3, 'cut', (ctx, gt, lt) => {   // "Palla… di… FUOCO!"
  view(ctx, gt, lt, 1.0, { zf: (g) => punch(g, 51.3, 1.6, 1.3, 0.3) + seg(g, 51.9, 52.3) * 0.15, x0: 470, y0: 820, shake: 0.25 + seg(gt, 51.9, 52.3) });
  forestA(ctx, gt, { moon: 0.4, px: 0.2 });
  glowS(ctx, 300, 900, 900, 'rgba(255,110,30,1)', 0.35);
  aura(ctx, 600, 1950, 1.25, gt, 0.8, 'rgba(255,120,40,0.9)', '#ffb24a');
  drawHero(ctx, 600, 1950, 1.25, REACH, lf(gt, 'angry', { turn: -0.15, gx: -0.5 }), { t: gt, glowEyes: 'rgba(255,150,60,0.8)' });
  const [hx, hy] = at(600, 1950, 1.25, handPos(REACH, -1));
  fireOrb(ctx, hx, hy - 10, 40 + 70 * seg(gt, 51.3, 52.2), gt, 1);
  speed(ctx, gt, 0.6, 'rgba(255,190,90,1)', 420, 900, 90, 360);
  motes(ctx, gt, 60, 31, '#ffd27a', { speed: 380, size: 5, a: 1 });
  flash(ctx, 'rgba(255,150,60,1)', seg(gt, 51.9, 52.3) * 0.5);
});
shot(52.3, 54.5, 'flash', (ctx, gt, lt) => {   // la palla di fuoco colpisce il mostro
  view(ctx, gt, lt, 2.2, { z0: 1.15, z1: 1.04, y0: 1000, ease: easeOut, shake: shakeAt(gt, 52.3, 1.6, 1.6) });
  forestA(ctx, gt, { moon: 0.5 });
  const hit = seg(gt, 52.3, 52.5), gone = seg(gt, 53.0, 54.2);
  ctx.save(); ctx.globalAlpha = 1 - gone; beastA(ctx, 540, 1950 - hit * 60, 1.15 * (1 - 0.1 * hit), gt, { jaw: 1, claw: 0.3 * (1 - hit) }); ctx.restore();
  smoke(ctx, 540, 1700, 700, gt, 'rgba(60,20,100,1)', gone, 5);
  if (hit < 1) fireOrb(ctx, lerp(80, 540, hit), lerp(1800, 1150, hit), 90, gt, 1);
  add(ctx, () => explosion(ctx, 540, 1150, 520, seg(gt, 52.45, 53.7), gt));
  flash(ctx, 'rgba(255,170,80,1)', (1 - seg(gt, 52.4, 53.2)) * 0.45);
  motes(ctx, gt, 50, 37, '#ffb24a', { speed: 300, size: 6, a: 1 - seg(gt, 53.6, 54.5) });
  sfxText(ctx, 'BOOM!', 540, 560, seg(gt, 52.5, 52.8), 140, '#ffb24a', -0.06);
});

// ======================= SCENA 4 · COLPO DI SCENA (54.5 – 79.7)
shot(54.5, 57.6, 'cut', (ctx, gt, lt) => {   // sollievo
  view(ctx, gt, lt, 3.1, { z0: 1.0, z1: 1.12, y0: 1150 });
  forestA(ctx, gt, { moon: 0.8 });
  smoke(ctx, 700, 1700, 600, gt, 'rgba(60,20,100,1)', 0.4 * (1 - seg(gt, 54.5, 56.5)), 5);
  const pant = 1 - seg(gt, 55.6, 56.4);
  drawHero(ctx, 540, 1850, 0.9, pose('slump', { lean: 0.06 * pant, tilt: 0.1 * pant - 0.04 * (1 - pant), gy: 0.4 * pant }), { expr: pant > 0.5 ? 'neutral' : 'smile', mouth: pant * (0.25 + 0.2 * Math.sin(gt * 9)), blink: blinkAt(gt, 1), sweat: pant }, { t: gt, breathe: 1 + 3 * pant });
  motes(ctx, gt, 22, 41, '#ffb24a', { speed: 50, size: 4, a: 0.7 });
});
function threeMonsters(ctx, gt, step = 1, o = {}) {
  const st = (d) => Math.sin(clamp(step) * Math.PI * 0.5) * d;
  const jaw = 0.4 + 0.4 * Math.abs(Math.sin(gt * 2.4));
  const fl = o.flee || 0;
  ctx.save(); ctx.globalAlpha = 1 - fl;
  beastA(ctx, 200 - fl * 200, 1700 + st(60) - fl * 300, 0.72 * (1 - fl * 0.5), gt, { eye: '#ff3355', rim: '#ff4a7a', seed: 5, jaw });
  beastA(ctx, 880 + fl * 200, 1690 + st(60) - fl * 300, 0.78 * (1 - fl * 0.5), gt + 1, { eye: '#ff3355', rim: '#ff4a7a', seed: 7, jaw, claw: 0.5 });
  beastA(ctx, 540, 1800 + st(80) - fl * 400, 1.0 * (1 - fl * 0.5), gt + 2, { horns: 1, eye: '#ff3355', rim: '#ff4a7a', seed: 9, jaw: jaw + 0.2 });
  ctx.restore();
}
shot(57.6, 60.3, 'cut', (ctx, gt, lt) => {   // altri tre mostri
  view(ctx, gt, lt, 2.7, { zf: (g) => punch(g, 58.1, 1.3, 1.1) * (1 + 0.12 * seg(g, 59.25, 59.6)), y0: 1100, shake: 0.15 + shakeAt(gt, 58.1, 1.0, 1) + shakeAt(gt, 59.3, 0.6, 0.8) });
  forestA(ctx, gt, { red: 0.4, moon: 0.4 });
  threeMonsters(ctx, gt, seg(gt, 57.6, 59.3));
  drawHero(ctx, 540, 2080, 0.8, pose('guard'), {}, { t: gt, back: true });
  vign(ctx, 'rgba(110,0,40,1)', 0.45);
  motes(ctx, gt, 30, 43, '#b070ff', { speed: 90, size: 5, a: 0.6 });
});
shot(60.3, 64.2, 'flash', (ctx, gt, lt) => {
  view(ctx, gt, lt, 3.9, { z0: 1.0, z1: 1.06, y0: 1100 });
  forestA(ctx, gt, { red: 0.4, moon: 0.4 });
  threeMonsters(ctx, gt, 1);
  grade(ctx, 'rgba(10,8,30,1)', 0.4, 'source-over');
  screen(ctx, () => panel(ctx, 540, 760, 940, 700, gt, seg(gt, 60.3, 60.65), { col: 'gold', title: 'NUOVA MISSIONE', lines: [['RAGGIUNGI', 54, '#fff', 61.4], ['500 LIKE', 120, '#ff7aa8', 61.85], ['PER SBLOCCARE IL', 46, '#fff2c0', 62.6], ['LIVELLO 2', 84, GOLD, 63.3]], progress: [likesAt(gt), 500, 'LIKE'] }));
});
shot(64.2, 71.3, 'cut', (ctx, gt, lt) => {   // "Aspettate!": like, commenti e follower volano verso Leo
  const pw = seg(gt, 65.5, 71.3);
  view(ctx, gt, lt, 7.1, { z0: 1.12, z1: 1.0, y0: 1150 });
  forestA(ctx, gt, { moon: 0.4 });
  grade(ctx, 'rgba(10,8,30,1)', 0.45 * (1 - pw), 'source-over');
  aura(ctx, 540, 1840, 0.95, gt, pw, 'rgba(255,220,120,0.9)', '#ffe27a');
  drawHero(ctx, 540, 1840, 0.95, mixPose(pose('guard'), pose('fists'), seg(gt, 65.0, 66.0)), lf(gt, 'determined', { gy: -0.3 }), { t: gt });
  motes(ctx, gt, 40, 47, '#ffe27a', { speed: 160 + 200 * pw, size: 5, a: 0.4 + 0.6 * pw });
  screen(ctx, () => {
    iconStream(ctx, gt, 65.3, 1, 540, 1250, ['like', 'com', 'like', 'fol'], 60, 11);
    iconStream(ctx, gt, 67.3, 1, 540, 1250, ['like', 'like', 'com', 'fol'], 60, 12);
    for (const [kind, x, y, a] of [['like', 270, 600, 67.8], ['com', 540, 520, 68.2], ['fol', 810, 600, 69.3]]) {
      const k = seg(gt, a, a + 0.25); if (k <= 0) continue; const s = easeBack(k) * (1 + 0.1 * pulse(gt, a, 0.3));
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); glow(ctx, 0, 0, 180, kind === 'like' ? '#ff3b6b' : kind === 'com' ? '#3cc8ff' : '#ffb020', 0.6);
      if (kind === 'like') heart(ctx, 0, 0, 70); else if (kind === 'com') commentIcon(ctx, 0, 0, 66); else followIcon(ctx, 0, 0, 66); ctx.restore();
    }
  });
});
shot(71.3, 76.7, 'flash', (ctx, gt, lt) => {   // colonna di luce: LIVELLO 2
  view(ctx, gt, lt, 5.4, { z0: 1.0, z1: 1.1, y0: 1150, shake: shakeAt(gt, 71.4, 0.8, 0.8) + shakeAt(gt, 73.4, 0.5, 0.5) });
  forestA(ctx, gt, { moon: 0.3 });
  tint(ctx, 'rgba(10,6,30,0.4)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = vgrad(ctx, -200, 1900, [[0, 'rgba(255,230,150,0)'], [0.5, 'rgba(255,230,150,0.35)'], [1, 'rgba(255,230,150,0.6)']]); ctx.fillRect(330 + Math.sin(gt * 8) * 6, -400, 420, 2400); ctx.restore();
  aura(ctx, 540, 1900, 1.0, gt, 1, 'rgba(255,220,120,0.9)', '#fff2a8');
  drawHero(ctx, 540, 1900, 0.95, pose('power', { tilt: -0.05, gy: -0.6 }), lf(gt, 'determined', { wind: 1 + Math.sin(gt * 10) }), { t: gt, glowEyes: 'rgba(255,230,140,0.7)' });
  rays(ctx, 540, 1000, gt, 0.5, 'rgba(255,230,150,1)', 16, 1500);
  motes(ctx, gt, 70, 53, '#fff2a8', { speed: 420, size: 5, a: 1 });
  bigText(ctx, '500 LIKE RAGGIUNTI!', 560, seg(gt, 71.4, 71.7) * (1 - seg(gt, 73.2, 73.4)), 84, '#ff7aa8');
  bigText(ctx, 'LIVELLO 2!', 560, seg(gt, 73.4, 73.7) * (1 - seg(gt, 74.1, 74.3)), 130, GOLD);
  screen(ctx, () => panel(ctx, 540, 600, 920, 480, gt, seg(gt, 74.2, 74.55), { col: 'blu', title: 'NUOVA ABILITÀ', lines: [['LIVELLO 2:', 52, '#bff8ff', 74.4], ['FULMINE CELESTE', 92, '#9fe0ff', 75.4]] }));
});
const SKY = pose('sky');
shot(76.7, 77.65, 'cut', (ctx, gt, lt) => {   // "Fulmine… CELESTE!" (dal basso)
  view(ctx, gt, lt, 0.95, { z0: 1.15, z1: 1.3, x0: 560, y0: 1000, rot: -0.06, shake: 0.2 });
  forestA(ctx, gt, { moon: 0.2 });
  tint(ctx, 'rgba(10,10,40,0.45)');
  drawHero(ctx, 540, 1980, 1.15, SKY, lf(gt, 'angry', { gy: -1 }), { t: gt, glowEyes: 'rgba(150,220,255,0.8)' });
  const [hx, hy] = at(540, 1980, 1.15, handPos(SKY, 1));
  add(ctx, () => { sparks(ctx, hx, hy - 40, 160, gt, 3, 1); glow(ctx, hx, hy - 40, 260, 'rgba(150,220,255,1)', 0.8); });
  speed(ctx, gt, 0.5, '#cfeaff', 540, 900, 80, 380);
});
shot(77.65, 79.7, 'flash', (ctx, gt, lt) => {   // il fulmine colpisce i mostri, che fuggono
  view(ctx, gt, lt, 2.05, { z0: 1.12, z1: 1.03, y0: 1100, shake: 0.15 + shakeAt(gt, 77.65, 1.6, 1.8) });
  forestA(ctx, gt, { moon: 0.3 });
  threeMonsters(ctx, gt, 1, { flee: easeIn(seg(gt, 78.5, 79.6)) });
  const a = 1 - seg(gt, 77.7, 79.0);
  screen(ctx, () => add(ctx, () => { for (let i = 0; i < 3; i++) bolt(ctx, 540 + (i - 1) * 200, -50, [200, 540, 880][i], 1300, gt, i * 7 + Math.floor(gt * 12), 1.5 - i * 0.2, a); }));
  flash(ctx, 'rgba(190,230,255,1)', (1 - seg(gt, 77.7, 78.6)) * 0.8);
  drawHero(ctx, 540, 2100, 0.8, SKY, {}, { t: gt, back: true });
  sfxText(ctx, 'KRAAK!', 540, 520, seg(gt, 77.7, 78.0), 130, '#bfe8ff', 0.06);
});

// ======================= SCENA 5 · IL MISTERO (79.7 – 99.3)
shot(79.7, 83.8, 'whoosh', (ctx, gt, lt) => {   // il cielo di Aetheria diventa nero
  view(ctx, gt, lt, 4.1, { z0: 1.12, z1: 1.03, y0: 1000 });
  const dk = smooth(seg(gt, 80.0, 82.6));
  kingdomA(ctx, gt, { dark: dk });
  if (gt > 82.5) screen(ctx, () => add(ctx, () => bolt(ctx, 200, -40, 380, 900, gt, 3 + Math.floor(gt * 10), 1.2, (1 - seg(gt, 82.5, 83.3)) * 0.9)));
  flash(ctx, 'rgba(180,120,255,1)', pulse(gt, 82.5, 0.3) * 0.5);
});
shot(83.8, 88.5, 'cut', (ctx, gt, lt) => {   // la figura incappucciata sopra il castello
  view(ctx, gt, lt, 4.7, { z0: 1.0, z1: 1.1, y0: 900, shake: 0.12 + shakeAt(gt, 87.3, 1.0, 1.4) });
  const rise = easeOut(seg(gt, 83.8, 85.5));
  kingdomA(ctx, gt, { dark: 1, noFront: true });
  hoodedA(ctx, 540, 1640 + (1 - rise) * 600, 0.95, gt, {});
  kingdomFront(ctx, gt, true);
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
  view(ctx, gt, lt, 2.9, { z0: 1.0, z1: 1.18, y0: 1000, ease: easeIn, shake: 0.18 });
  kingdomA(ctx, gt, { dark: 1 });
  drawBust(ctx, 540, 1010, 1.9, lf(gt, 'scared', { gy: -0.7, sweat: 1 }), { t: gt });
  for (const a of [89.3, 90.1, 90.9]) vign(ctx, 'rgba(160,0,50,1)', pulse(gt, a, 0.35) * 0.6);
  vign(ctx, 'rgba(40,0,60,1)', 0.4);
});
shot(91.4, 98.6, 'cut', (ctx, gt, lt) => {   // "Finalmente… ti ho trovato…"
  view(ctx, gt, lt, 7.2, { z0: 1.0, z1: 1.2, y0: 900 });
  fillAll(ctx, vgrad(ctx, -300, 2000, [[0, '#05010c'], [1, '#1c0832']]));
  stars(ctx, 40, 13, 0.3, 1600);
  hoodedA(ctx, 540, 4120, 2.3, gt, { talk: talk('figura', gt), arms: 0.3 * seg(gt, 93, 98) });
  glowS(ctx, 540, 760, 520, 'rgba(160,70,255,1)', 0.15 + 0.15 * talk('figura', gt));
  motes(ctx, gt, 26, 59, '#b070ff', { speed: 60, size: 5, a: 0.5 });
  vign(ctx, 'rgba(0,0,0,1)', 0.5);
});

// ======================= SCENA 6 · MISSIONE IMPOSSIBILE (99.3 – 116)
shot(98.6, 106.2, 'flash', (ctx, gt, lt) => {   // Leo stringe i pugni
  view(ctx, gt, lt, 7.6, { z0: 1.0, z1: 1.06, y0: 960, shake: shakeAt(gt, 98.6, 0.4, 0.5) });
  kingdomA(ctx, gt, { dark: 1 });
  tint(ctx, 'rgba(30,10,60,0.4)');
  drawBust(ctx, 540, 600, 1.3, { expr: 'determined', blink: blinkAt(gt, 1), gy: -0.1 }, { t: gt });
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
const FIN = pose('fists', { uaB: 0.5, faB: -0.6, hB: 'open' });
shot(106.2, 114.4, 'cut', (ctx, gt, lt) => {   // Leo di spalle davanti al gigante
  view(ctx, gt, lt, 8.2, { z0: 1.0, z1: 1.08, y0: 1000 });
  kingdomA(ctx, gt, { dark: 1, noFront: true });
  hoodedA(ctx, 540, 1640, 0.85, gt, {});
  kingdomFront(ctx, gt, true);
  ledgeA(ctx, gt, 1640);
  drawHero(ctx, 540, 1900, 0.75, FIN, {}, { t: gt, back: true });
  const [hx, hy] = at(540, 1900, 0.75, handPos(FIN, 1));
  purpleOrb(ctx, hx + 8, hy + 20, 12 + 4 * Math.sin(gt * 5), gt, 0.9);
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
  view(ctx, gt, lt, END - 114.4, { z0: 1.0, z1: 1.12, y0: 1000, ease: easeOut });
  kingdomA(ctx, gt, { dark: 1 });
  tint(ctx, 'rgba(30,10,60,0.45)');
  const k = 0.5 + 0.5 * seg(gt, 114.6, 115.6);
  glowS(ctx, 540, 1500, 700, 'rgba(170,90,255,1)', 0.3 * k);
  drawBust(ctx, 540, 1010, 1.9, lf(gt, 'determined', { gy: -0.1 }), { t: gt });
  purpleOrb(ctx, 540, 1440, 46 + 8 * Math.sin(gt * 6), gt, k);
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
