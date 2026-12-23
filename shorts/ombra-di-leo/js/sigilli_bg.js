// SIGILLI DI TEMPESTA · mondo di Vortea (16:9, 1920x1080): cielo in tempesta ad acquerello, oceano di nuvole, città sulle torri di pietra,
// l'arena del Torneo, i Sigilli che si disegnano a mezz'aria, il Calamo, Nib, il Maestro Orfeo, la Regina Malvia, le creature d'inchiostro.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeInOut, rng, noise1, tone, flat, ellipse, circle, rrect, blob, line, curve, glow, sparkle } from './draw.js';

export const W = 1920, H = 1080;
export const COL = {
  yel: '#ffe23d', yelG: 'rgba(255,226,61,1)', voidW: '#ffffff', voidB: '#5ad2ff', vio: '#7a2cc8', vioD: '#2a0a45',
  water: '#4fc3ff', wind: '#3fe0c0', fire: '#ff6a2a', earth: '#c08a4a', ink: '#120a1c',
};
export const MOODS = {
  day: { sky: ['#123a72', '#2f73b8', '#79b8dc', '#f6dca0'], cloud: ['#e9eef8', '#8ea6c8', '#4a6390'], rim: '#ffe3a0', haze: 'rgba(170,200,235,', far: '#6f8fbf' },
  violet: { sky: ['#0e0418', '#34105a', '#6d2390', '#b45aa0'], cloud: ['#7c5a9e', '#4a2a70', '#24103c'], rim: '#d79bff', haze: 'rgba(90,40,130,', far: '#3c2462' },
  sunset: { sky: ['#2a2456', '#73407c', '#e47458', '#ffc46e'], cloud: ['#ffd6b0', '#c27a86', '#6a3e6e'], rim: '#ffe0a0', haze: 'rgba(240,160,130,', far: '#8a5a7a' },
  night: { sky: ['#04030b', '#120a26', '#281646', '#47295c'], cloud: ['#4a3a6a', '#2a1e44', '#140c24'], rim: '#a98ad8', haze: 'rgba(40,24,70,', far: '#24183c' },
  storm: { sky: ['#0b1430', '#1d2f62', '#3c4f8c', '#7d8fc2'], cloud: ['#b8c4e6', '#5c6c9e', '#28345e'], rim: '#fff2b0', haze: 'rgba(80,100,160,', far: '#3a4a7a' },
};
const M = (m) => MOODS[m] || MOODS.day;

// ------------------------------------------------------------------ acquerello
/** macchia ad acquerello: riempimento trasparente + bordo di pigmento più scuro */
export function wash(ctx, path, col, a = 0.8, edge = 0.35) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.fill(path);
  ctx.globalAlpha *= edge; ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke(path); ctx.restore();
}
function cloudPath(x, y, w, h, seed, t = 0) {
  const R = rng(seed), n = 7 + Math.floor(R() * 4), p = new Path2D();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, cx = x - w / 2 + u * w + (R() - 0.5) * w * 0.08, top = Math.sin(u * Math.PI);
    const r = h * (0.35 + 0.45 * top) * (0.75 + R() * 0.5);
    p.addPath(circle(cx + Math.sin(t * 0.3 + i) * 4, y - r * 0.55 * top - h * 0.1, r));
  }
  p.addPath(ellipse(x, y, w * 0.52, h * 0.32));
  return p;
}
/** nuvola dipinta: base scura, corpo, luce del bordo */
export function paintCloud(ctx, x, y, w, h, mood, seed, t = 0, a = 1) {
  const C = M(mood).cloud, rim = M(mood).rim;
  ctx.save(); ctx.globalAlpha *= a;
  wash(ctx, cloudPath(x, y + h * 0.12, w, h, seed, t), C[2], 0.85);
  wash(ctx, cloudPath(x, y, w * 0.96, h * 0.92, seed, t), C[1], 0.85);
  wash(ctx, cloudPath(x - w * 0.04, y - h * 0.1, w * 0.86, h * 0.78, seed + 1, t), C[0], 0.8);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.18; wash(ctx, cloudPath(x - w * 0.08, y - h * 0.25, w * 0.6, h * 0.5, seed + 2, t), rim, 1, 0);
  ctx.restore();
}
/** cielo: gradiente + nuvole in tempesta che scorrono (px = parallasse) */
export function sky(ctx, t, mood = 'day', o = {}) {
  const S = M(mood).sky, g = ctx.createLinearGradient(0, -200, 0, 1100);
  g.addColorStop(0, S[0]); g.addColorStop(0.35, S[1]); g.addColorStop(0.7, S[2]); g.addColorStop(1, S[3]);
  ctx.fillStyle = g; ctx.fillRect(-1200, -1200, 4320, 3480);
  if (o.sun) { glow(ctx, o.sun[0], o.sun[1], 700, mood === 'sunset' ? 'rgba(255,190,110,0.9)' : 'rgba(255,240,190,0.8)', 0.9); ctx.fillStyle = mood === 'sunset' ? '#fff0c0' : '#fffbe8'; ctx.fill(circle(o.sun[0], o.sun[1], 80)); }
  if (mood === 'night' || mood === 'violet') { const R = rng(9); ctx.save(); for (let i = 0; i < 120; i++) { ctx.globalAlpha = (0.3 + R() * 0.6) * (0.6 + 0.4 * Math.sin(t * 2 + i)); ctx.fillStyle = '#fff'; ctx.fill(circle(R() * 2400 - 240, R() * 600 - 100, 1 + R() * 2.2)); } ctx.restore(); }
  const px = o.px || 0, drift = t * 18;
  const R = rng(o.seed || 3);
  for (let l = 0; l < 3; l++) {
    for (let i = 0; i < 6; i++) {
      const w = 500 + R() * 600 - l * 80, h = 200 + R() * 160, y = 80 + l * 150 + R() * 140;
      const x = ((R() * 3200 + drift * (0.5 + l * 0.4) - px * (0.2 + l * 0.2)) % 3200) - 600;
      paintCloud(ctx, x, y, w, h, mood, 100 + l * 10 + i, t, 0.55 + l * 0.15);
    }
  }
}
/** lampi lontani dentro le nuvole */
export function farFlash(ctx, t, x, y, period = 3.1, seed = 1, col = 'rgba(255,245,200,0.9)') {
  const ph = (t + seed * 0.77) % period; if (ph > 0.25) return;
  const a = ph < 0.06 ? 1 : (0.25 - ph) / 0.19;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 420, col, a * 0.6);
  const R = rng(seed + Math.floor(t / period)); let px = x, py = y - 120; const pts = [[px, py]];
  for (let i = 0; i < 7; i++) { px += (R() - 0.5) * 70; py += 40 + R() * 30; pts.push([px, py]); }
  ctx.globalAlpha = a; line(ctx, pts, 4, '#fff8d8'); ctx.restore();
}
/** oceano di nuvole sotto le torri */
export function cloudSea(ctx, y, t, mood = 'day', o = {}) {
  const C = M(mood).cloud, px = o.px || 0;
  for (let l = 0; l < 4; l++) {
    const R = rng(40 + l), yy = y + l * 70, sc = 0.7 + l * 0.35;
    const p = new Path2D(); p.moveTo(-800, 2400);
    for (let i = 0; i < 18; i++) { const x = -800 + i * 260 * sc - ((t * (8 + l * 10) + px * (0.3 + l * 0.25)) % (260 * sc)); p.addPath(circle(x, yy + Math.sin(i * 1.7 + l) * 20, (110 + R() * 70) * sc)); }
    p.addPath(rrect(-900, yy, 4000, 2400, 0));
    wash(ctx, p, l % 2 ? C[1] : C[0], 0.9 - l * 0.05);
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = C[2]; ctx.fillRect(-900, yy + 60 * sc, 4000, 2400); ctx.restore();
  }
}
/** velo atmosferico (lontananza) */
export function haze(ctx, mood, a, y0 = -1000, y1 = 2000) { ctx.save(); ctx.fillStyle = M(mood).haze + a + ')'; ctx.fillRect(-1200, y0, 4400, y1 - y0); ctx.restore(); }

// ------------------------------------------------------------------ città sulle torri di pietra
export function stoneTower(ctx, x, y, w, h, mood = 'day', seed = 1, o = {}) {
  const R = rng(seed), lit = o.lit ?? 0.7;
  ctx.save(); ctx.translate(x, y);
  // colonna di roccia che si assottiglia verso il basso
  const col = blob([[-w * 0.5, -h], [w * 0.5, -h], [w * 0.42, -h * 0.6], [w * 0.3, -h * 0.25], [w * 0.12, 0], [-w * 0.1, -h * 0.05], [-w * 0.32, -h * 0.3], [-w * 0.44, -h * 0.62]], 0.35);
  tone(ctx, col, '#8a7f96', '#5e5470', w * 0.12, 0, 5);
  ctx.save(); ctx.clip(col); ctx.globalAlpha = 0.35; for (let i = 0; i < 9; i++) line(ctx, [[-w * 0.5, -h + i * h * 0.1 + R() * 20], [w * 0.5, -h + i * h * 0.1 + R() * 20]], 3, '#4a405a'); ctx.restore();
  // piattaforma e case con tetti a punta
  tone(ctx, rrect(-w * 0.62, -h - 26, w * 1.24, 40, 14), '#b0a4b8', '#7c708a', 0, 8, 5);
  const n = 3 + Math.floor(R() * 2);
  for (let i = 0; i < n; i++) {
    const hw = w * (0.18 + R() * 0.1), hx = -w * 0.5 + (i + 0.5) * (w / n), hh = w * (0.3 + R() * 0.4);
    tone(ctx, rrect(hx - hw / 2, -h - 26 - hh, hw, hh, 4), ['#f2e6d0', '#e8d6c0', '#d8e0ec'][i % 3], '#b8a890', 6, 0, 4);
    const roof = blob([[hx - hw * 0.62, -h - 26 - hh], [hx, -h - 26 - hh - hw * 0.8], [hx + hw * 0.62, -h - 26 - hh]], 0.05);
    tone(ctx, roof, ['#3a5aa8', '#c0443e', '#2f8a7a'][(i + seed) % 3], '#22305e', 6, 0, 4);
    if (lit > 0) { ctx.save(); ctx.globalAlpha = lit; ctx.fillStyle = '#ffd77a'; ctx.fillRect(hx - hw * 0.15, -h - 26 - hh * 0.65, hw * 0.3, hh * 0.25); ctx.restore(); }
  }
  if (o.banner) { line(ctx, [[w * 0.4, -h - 30], [w * 0.4, -h - 30 - w * 0.9]], 5); const wv = Math.sin(o.t * 4 + seed) * 10; flat(ctx, blob([[w * 0.4, -h - 30 - w * 0.9], [w * 0.4 + w * 0.5, -h - 30 - w * 0.82 + wv], [w * 0.4, -h - 30 - w * 0.68]], 0.3), o.banner, 4); }
  ctx.restore();
}
/** skyline di torri lontane */
export function towerCity(ctx, t, mood = 'day', o = {}) {
  const R = rng(o.seed || 11), px = o.px || 0, y = o.y ?? 760;
  for (let l = 0; l < 2; l++) {
    for (let i = 0; i < 7; i++) {
      const s = l ? 1 : 0.6, x = -300 + i * 380 + R() * 140 - px * (0.1 + l * 0.15), h = (420 + R() * 360) * s, w = (110 + R() * 70) * s;
      stoneTower(ctx, x, y + l * 60 + R() * 40, w, h, mood, i + l * 10, { lit: o.lit ?? 0.6, banner: R() > 0.5 ? ['#ffd34d', '#5ad2ff', '#ff6a5a'][i % 3] : null, t });
    }
    haze(ctx, mood, l ? 0.18 : 0.38);
  }
}

// ------------------------------------------------------------------ Sigilli
const ELC = { fulmine: ['#ffe23d', 'rgba(255,214,40,1)'], fiamma: ['#ff7a3a', 'rgba(255,110,40,1)'], acqua: ['#5ad2ff', 'rgba(80,200,255,1)'], vento: ['#3fe8c4', 'rgba(60,230,190,1)'], terra: ['#e0a860', 'rgba(220,160,80,1)'], vuoto: ['#ffffff', 'rgba(90,210,255,1)'], regina: ['#b35cff', 'rgba(130,40,220,1)'] };
export const elCol = (el) => ELC[el] || ELC.fulmine;
function partial(ctx, pts, k) {           // traccia una polilinea fino alla frazione k
  if (k <= 0) return null; let L = 0; const d = [];
  for (let i = 1; i < pts.length; i++) { const v = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(v); L += v; }
  let need = L * clamp(k); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); let tip = pts[0];
  for (let i = 1; i < pts.length; i++) { if (need <= 0) break; const f = Math.min(1, need / d[i - 1]); tip = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; ctx.lineTo(tip[0], tip[1]); need -= d[i - 1]; }
  return tip;
}
const ring = (r, a0 = -Math.PI / 2, n = 90, dir = 1) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + dir * i / n * TAU; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; };
function symbol(el, r) {
  if (el === 'fulmine') return [[-0.12, -0.6], [0.22, -0.6], [0.0, -0.1], [0.28, -0.1], [-0.18, 0.62], [-0.02, 0.06], [-0.3, 0.06], [-0.12, -0.6]].map(([x, y]) => [x * r, y * r]);
  if (el === 'fiamma') return [[0, 0.55], [-0.35, 0.2], [-0.2, -0.2], [-0.05, 0.05], [0, -0.6], [0.2, -0.15], [0.3, 0.05], [0.35, 0.2], [0, 0.55]].map(([x, y]) => [x * r, y * r]);
  if (el === 'acqua') { const p = []; for (let i = 0; i <= 40; i++) { const u = i / 40; p.push([(u - 0.5) * 1.1 * r, Math.sin(u * TAU * 1.5) * 0.18 * r]); } return p; }
  if (el === 'vento') { const p = []; for (let i = 0; i <= 50; i++) { const a = i / 50 * TAU * 1.6, rr = 0.06 + i / 50 * 0.5; p.push([Math.cos(a) * rr * r, Math.sin(a) * rr * r]); } return p; }
  if (el === 'terra') return [[-0.55, 0.35], [-0.2, -0.4], [0.05, 0.05], [0.25, -0.25], [0.55, 0.35], [-0.55, 0.35]].map(([x, y]) => [x * r, y * r]);
  if (el === 'regina') return [[0, -0.6], [0.16, -0.1], [0.6, 0], [0.16, 0.12], [0, 0.6], [-0.16, 0.12], [-0.6, 0], [-0.16, -0.1], [0, -0.6]].map(([x, y]) => [x * r, y * r]);
  return null;
}
/**
 * Sigillo che si disegna a mano e poi si attiva. k: 0..1 tracciamento (1 s), on: 0..1 attivazione (pulsa e ruota)
 * o: { tilt (schiacciamento prospettico 0..1), rot, lw, runes (bool), a, tipGlow }
 * Ritorna la punta del tratto [x,y] in coordinate mondo (per attaccarci il Calamo / la scia d'inchiostro).
 */
export function sigil(ctx, x, y, r, k, el = 'fulmine', t = 0, o = {}) {
  if (k <= 0 && !(o.on > 0)) return null;
  const [c, g] = elCol(el), on = o.on || 0, lw = (o.lw || 1) * Math.max(3, r * 0.035), a = o.a ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 1 - (o.tilt || 0) * 0.7); ctx.rotate((o.rot || 0) + on * t * 0.6 * (o.spin ?? 1)); ctx.globalAlpha *= a;
  const glowA = 0.35 + 0.65 * on + 0.15 * Math.sin(t * 9) * on;
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 0, r * 1.9, g.replace(',1)', ',0.55)'), glowA * clamp(k * 1.5)); ctx.globalCompositeOperation = 'source-over';
  const segs = [[ring(r), 0, 0.42], [ring(r * 0.78, Math.PI / 2, 80, -1), 0.3, 0.62]];
  if (el !== 'vuoto' && o.runes !== false) {
    for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU - Math.PI / 2, a1 = a0 + TAU / 6; segs.push([[[Math.cos(a0) * r * 0.78, Math.sin(a0) * r * 0.78], [Math.cos(a1 + TAU / 12) * r * 0.78, Math.sin(a1 + TAU / 12) * r * 0.78]], 0.5 + i * 0.03, 0.72 + i * 0.03]); }
    const s = symbol(el, r * 0.62); if (s) segs.push([s, 0.72, 1.0]);
  }
  let tip = null;
  const stroke = (pts, kk, w, col) => { const tp = partial(ctx, pts, kk); if (!tp) return null; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); return tp; };
  for (const [pts, a0, a1] of segs) {
    const kk = clamp((k - a0) / (a1 - a0)); if (kk <= 0) continue;
    ctx.globalCompositeOperation = 'lighter'; stroke(pts, kk, lw * 3.2, g.replace(',1)', ',0.35)'));
    ctx.globalCompositeOperation = 'source-over'; const tp = stroke(pts, kk, lw * 1.5, el === 'vuoto' ? COL.voidB : g); stroke(pts, kk, lw * 0.7, el === 'vuoto' ? '#ffffff' : '#fffbe8');
    if (kk < 1) tip = tp; else if (!tip) tip = null;
  }
  // tacche delle rune sul cerchio esterno
  if (el !== 'vuoto' && k > 0.42 && o.runes !== false) { ctx.globalAlpha *= clamp((k - 0.42) * 4); for (let i = 0; i < 16; i++) { const aa = i / 16 * TAU; ctx.save(); ctx.rotate(aa); line(ctx, [[r * 0.84, 0], [r * 0.95, 0]], lw * 0.9, c); ctx.restore(); } }
  ctx.restore();
  if (tip) { const sy = 1 - (o.tilt || 0) * 0.7, rr = (o.rot || 0) + on * t * 0.6 * (o.spin ?? 1); const tx = tip[0] * Math.cos(rr) - tip[1] * Math.sin(rr), ty = (tip[0] * Math.sin(rr) + tip[1] * Math.cos(rr)) * sy; tip = [x + tx, y + ty];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, tip[0], tip[1], r * 0.35, g.replace(',1)', ',0.9)'), 1); sparkle(ctx, tip[0], tip[1], r * 0.12, '#fff', 1); ctx.restore(); }
  return tip;
}
/** scia d'inchiostro colorato: gocce e particelle che si staccano da un punto */
export function inkMotes(ctx, x, y, t, col, n = 14, spread = 160, seed = 1, a = 1) {
  if (a <= 0) return; const R = rng(seed);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const ph = (t * (0.6 + R() * 0.8) + R()) % 1, ang = R() * TAU, d = ph * spread * (0.4 + R()); ctx.globalAlpha = a * Math.sin(ph * Math.PI); ctx.fillStyle = col; ctx.fill(circle(x + Math.cos(ang) * d, y + Math.sin(ang) * d - ph * 40, (3 + R() * 7) * (1 - ph * 0.6))); }
  ctx.restore();
}
/** fulmine di un colore qualsiasi (giallo elettrico per Selene e il Sigillo Vuoto, viola con venature nere per la Regina) */
export function zap(ctx, x0, y0, x1, y1, t, seed, w = 1, a = 1, kind = 'yel') {
  if (a <= 0) return;
  const R = rng(seed + Math.floor(t * 12) * 7);
  const jag = (ax, ay, bx, by, n, amp) => { const p = [[ax, ay]]; for (let i = 1; i < n; i++) { const u = i / n, nx = -(by - ay), ny = bx - ax, L = Math.hypot(nx, ny) || 1, o = (R() - 0.5) * amp * Math.sin(u * Math.PI); p.push([lerp(ax, bx, u) + nx / L * o, lerp(ay, by, u) + ny / L * o]); } p.push([bx, by]); return p; };
  const C = kind === 'vio' ? ['rgba(150,60,255,0.35)', 'rgba(170,90,255,0.85)', '#f0d8ff', '#1a0630'] : kind === 'blue' ? ['rgba(90,200,255,0.35)', 'rgba(140,220,255,0.85)', '#ffffff', null] : ['rgba(255,200,40,0.35)', 'rgba(255,226,61,0.9)', '#fffbe0', null];
  const L = Math.hypot(x1 - x0, y1 - y0), main = jag(x0, y0, x1, y1, 12, Math.min(220, L * 0.25) * w);
  const draw = (pts, lw) => { ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; line(ctx, pts, lw * 4.5, C[0]); line(ctx, pts, lw * 2, C[1]); ctx.globalCompositeOperation = 'source-over'; line(ctx, pts, lw * 0.8, C[2]); if (C[3]) { ctx.globalAlpha = a * 0.8; line(ctx, pts.map(([x, y], i) => [x + (i % 2 ? 4 : -4) * w, y]), lw * 0.35, C[3]); } ctx.restore(); };
  draw(main, 12 * w);
  for (let b = 0; b < 4; b++) { const i = 2 + Math.floor(R() * 8), [bx, by] = main[Math.min(i, main.length - 1)]; draw(jag(bx, by, bx + (R() - 0.5) * L * 0.4, by + (R() - 0.3) * L * 0.3, 6, 60 * w), 5 * w); }
}
/** Calamo: penna-bacchetta. (x,y) = impugnatura, ang = direzione della punta. o: { arrow (Selene), glow (colore punta) } */
export function calamo(ctx, x, y, ang, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  line(ctx, [[-60, 0], [150, 0]], 26, OUT); line(ctx, [[-58, 0], [148, 0]], 16, o.arrow ? '#2b2f55' : '#8a5a3a'); line(ctx, [[-30, -3], [120, -3]], 4, 'rgba(255,255,255,0.35)');
  tone(ctx, rrect(-6, -12, 26, 24, 6), '#ffd34d', '#c89a20', 0, 0, 4);
  if (o.arrow) { flat(ctx, blob([[150, -26], [215, 0], [150, 26], [162, 0]], 0.05), '#ffe23d', 5); flat(ctx, blob([[-60, 0], [-92, -24], [-80, 0], [-92, 24]], 0.05), '#ff5a3a', 4); }
  else { flat(ctx, blob([[148, -14], [208, 0], [148, 14]], 0.15), '#d8dce8', 5); line(ctx, [[160, 0], [200, 0]], 3, '#6a7088'); }
  if (o.glow) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, o.arrow ? 215 : 208, 0, 70, o.glow, 1); }
  ctx.restore();
  const L = (o.arrow ? 215 : 208) * s; return [x + Math.cos(ang) * L, y + Math.sin(ang) * L];
}

// ------------------------------------------------------------------ NIB, il gufetto con la piuma a pennino
/** (x,y) = zampe · o: { blink, flap (0..1 ali aperte, battito), look:[x,y], mouth (becco), happy, write (scia dalla coda) } */
export function nib(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const fl = o.flap || 0, beat = fl ? Math.sin(t * 28) * 0.6 : 0, bob = Math.sin(t * 3) * 3;
  ctx.translate(0, bob);
  // coda con la piuma-pennino
  ctx.save(); ctx.translate(0, -30); ctx.rotate(Math.sin(t * 2.5) * 0.12);
  tone(ctx, blob([[-12, 0], [12, 0], [16, 50], [0, 78], [-16, 50]], 0.4), '#2b2f55', '#1d2040', 0, 0, 4);
  flat(ctx, blob([[-9, 52], [9, 52], [0, 92]], 0.1), '#ffd34d', 4); line(ctx, [[0, 60], [0, 84]], 2.5, '#8a6a10');
  ctx.restore();
  // ali
  for (const q of [-1, 1]) {
    ctx.save(); ctx.translate(q * 52, -88); ctx.rotate(q * (0.2 + fl * (1.1 + beat)));
    tone(ctx, blob([[0, -10], [q * 34, 10], [q * 40, 60], [q * 14, 70], [0, 40]], 0.5), '#8a5a3a', '#6a4028', 0, 0, 5);
    ctx.restore();
  }
  // corpo
  tone(ctx, ellipse(0, -90, 62, 72), '#a8744a', '#7a5032', 14, 0, 5.5);
  tone(ctx, ellipse(0, -72, 40, 46), '#f2dcb8', '#d8bc92', 0, 6, 4);
  for (let i = 0; i < 3; i++) curve(ctx, -16, -86 + i * 16, 0, -80 + i * 16, 16, -86 + i * 16, 3, '#c8a478');
  // ciuffetti
  for (const q of [-1, 1]) flat(ctx, blob([[q * 30, -148], [q * 58, -178], [q * 52, -138]], 0.2), '#8a5a3a', 4.5);
  // occhi grandi
  const look = o.look || [0, 0], bl = clamp(o.blink || 0);
  for (const q of [-1, 1]) {
    flat(ctx, circle(q * 25, -118, 25), '#f6e4c4', 4);
    if (bl > 0.7 || o.happy) curve(ctx, q * 25 - 14, -116, q * 25, -128 + (o.happy ? 0 : 10), q * 25 + 14, -116, 4.5);
    else { flat(ctx, circle(q * 25 + look[0] * 6, -118 + look[1] * 6, 16 * (1 - bl * 0.6)), '#ffb020', 0); ctx.fillStyle = '#1e1218'; ctx.fill(circle(q * 25 + look[0] * 7, -118 + look[1] * 7, 9)); ctx.fillStyle = '#fff'; ctx.fill(circle(q * 25 + look[0] * 7 - 4, -122 + look[1] * 7, 4)); }
  }
  // becco
  const m = clamp(o.mouth || 0);
  flat(ctx, blob([[-9, -100], [9, -100], [0, -84 + m * 4]], 0.2), '#ffb020', 3.5);
  if (m > 0.1) flat(ctx, blob([[-6, -86], [6, -86], [0, -78 + m * 8]], 0.2), '#e08a10', 3);
  // zampe
  for (const q of [-1, 1]) line(ctx, [[q * 14, -22], [q * 14, -2]], 5, '#ffb020');
  ctx.restore();
}

// ------------------------------------------------------------------ MAESTRO ORFEO CALVINO
/** (x,y) = piedi · p: { t, mouth, blink, look, expr ('shock'), hands, kneel (0..1), calamo (glow col), flip } */
export function orfeo(ctx, x, y, s, p = {}) {
  const t = p.t || 0, kn = p.kneel || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (p.flip ? -1 : 1), s); ctx.translate(0, kn * 220);
  const wv = Math.sin(t * 2.2) * 10;
  // mantello con macchie d'inchiostro
  const cl = blob([[-150, -640], [150, -640], [240 + wv, -40 - kn * 150], [80, -10 - kn * 180], [0, -30 - kn * 180], [-90, -10 - kn * 180], [-240 - wv, -40 - kn * 150]], 0.4);
  tone(ctx, cl, '#2f3f6e', '#1f2a4e', 34, 0, 6);
  ctx.save(); ctx.clip(cl); const R = rng(5); for (let i = 0; i < 14; i++) { const ix = (R() - 0.5) * 380, iy = -600 + R() * 560, rr = 10 + R() * 26; ctx.fillStyle = ['#120a1c', '#1a1030', '#3a1a5a'][i % 3]; ctx.fill(blob([[ix - rr, iy], [ix, iy - rr * 0.8], [ix + rr, iy], [ix + rr * 0.3, iy + rr * 1.4], [ix, iy + rr * 2.2], [ix - rr * 0.3, iy + rr]], 0.6)); } ctx.restore();
  // tunica sotto
  tone(ctx, blob([[-80, -600], [80, -600], [110, -60 - kn * 170], [-110, -60 - kn * 170]], 0.3), '#c8b48a', '#a8946a', 10, 0, 5);
  line(ctx, [[-96, -330], [96, -330]], 16, '#6a3a2a');
  // braccia + mani
  const hands = p.hands || [[-170, -340], [170, -340]];
  for (const [hx, hy] of hands) { const sx = hx < 0 ? -120 : 120; tone(ctx, blob([[sx * 0.85, -600], [sx * 1.2, -560], [hx * 1.08, hy + 30], [hx * 0.82, hy - 34]], 0.5), '#2f3f6e', '#1f2a4e', 0, 0, 5); flat(ctx, circle(hx, hy, 30), '#f2c8a8', 5); }
  if (p.calamo) calamo(ctx, hands[1][0], hands[1][1], -1.1, 1.2, { glow: p.calamo });
  // testa
  const hy = -760, look = p.look || [0, 0];
  tone(ctx, ellipse(0, hy, 112, 124), '#f2c8a8', '#dca888', 16, 0, 6);
  // barba lunga bianca
  tone(ctx, blob([[-112, hy - 10], [-84, hy + 70], [-118, hy + 170], [-60, hy + 300], [0, hy + 380], [60, hy + 300], [118, hy + 170], [84, hy + 70], [112, hy - 10], [60, hy + 36], [0, hy + 46], [-60, hy + 36]], 0.5), '#f6f4fa', '#d6d2e2', 14, 0, 6);
  const m = clamp(p.mouth || 0), sh = p.expr === 'shock';
  if (m > 0.05 || sh) flat(ctx, ellipse(0, hy + 72, 24, 9 + 28 * Math.max(m, sh ? 0.5 : 0)), '#7a2a3a', 4);
  tone(ctx, blob([[0, hy + 40], [-50, hy + 32], [-112, hy + 64], [-60, hy + 60], [0, hy + 56], [60, hy + 60], [112, hy + 64], [50, hy + 32]], 0.7), '#ffffff', '#e2e0ee', 0, 0, 5);
  const bl = p.blink || 0;
  for (const sx of [-1, 1]) {
    const ex = sx * 42, ey = hy - 18;
    if (bl > 0.6) line(ctx, [[ex - 20, ey], [ex + 20, ey]], 6);
    else { flat(ctx, ellipse(ex, ey, 22, sh ? 30 : 22), '#fff', 5); flat(ctx, circle(ex + look[0] * 8, ey + look[1] * 8, sh ? 7 : 11), '#2a3a5a', 0); ctx.fillStyle = '#fff'; ctx.fill(circle(ex + look[0] * 8 - 3, ey + look[1] * 8 - 4, 3.5)); }
    tone(ctx, blob([[ex - 38 * sx, ey - (sh ? 56 : 40)], [ex + 32 * sx, ey - (sh ? 48 : 44) - (p.stern ? -10 * sx : 0)], [ex + 28 * sx, ey - (sh ? 34 : 30)], [ex - 28 * sx, ey - (sh ? 38 : 26)]], 0.6), '#ffffff', '#d8d6e6', 0, 0, 4);
  }
  tone(ctx, ellipse(0, hy + 12, 22, 18), '#f0b090', '#d89070', 0, 6, 4);
  // cappello largo a tesa ampia, con piuma
  tone(ctx, ellipse(0, hy - 92, 250, 48), '#3a2a22', '#241812', 0, 12, 6);
  tone(ctx, blob([[-120, hy - 100], [120, hy - 100], [100, hy - 210], [20, hy - 250], [-100, hy - 210]], 0.45), '#4a362c', '#302018', 20, 0, 6);
  line(ctx, [[-118, hy - 122], [118, hy - 122]], 18, '#7a2a3a');
  flat(ctx, blob([[90, hy - 130], [190, hy - 300], [170, hy - 200], [110, hy - 120]], 0.4), '#f6f4fa', 4);
  ctx.restore();
}

// ------------------------------------------------------------------ REGINA MALVIA NOCTIS
/**
 * (x,y) = orlo dell'abito · o: { mouth, blink, look, smile, wings (0..1), dissolve (0..1 si sfalda in inchiostro), arm (0..1 braccio alzato), eyesGlow, cast (col) }
 */
export function malvia(ctx, x, y, s, t, o = {}) {
  const dis = clamp(o.dissolve || 0), A = 1 - Math.max(0, dis - 0.4) * 1.4;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const R = rng(13);
  // ali d'inchiostro
  const wg = o.wings ?? 1;
  if (wg > 0) for (const q of [-1, 1]) {
    ctx.save(); ctx.translate(q * 90, -760); ctx.rotate(q * (0.15 + Math.sin(t * 1.6) * 0.06)); ctx.scale(q * wg, wg); ctx.globalAlpha = A;
    const wpath = blob([[0, 0], [160, -160], [380, -240], [560, -150], [470, -60], [520, 40], [400, 60], [430, 170], [290, 150], [300, 280], [170, 200], [120, 300], [40, 160]], 0.35);
    ctx.fillStyle = '#100616'; ctx.fill(wpath); ctx.lineWidth = 7; ctx.strokeStyle = '#7a2cc8'; ctx.stroke(wpath);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 * A; for (let i = 0; i < 4; i++) curve(ctx, 20, 20, 200 + i * 60, -100 + i * 40, 380 + i * 30, -120 + i * 90, 5, '#b35cff');
    ctx.restore();
    for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i * 0.27 + q * 0.1) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * A; ctx.fillStyle = '#100616'; ctx.fill(ellipse(q * (200 + i * 80), -560 + ph * 300, 8, 16)); ctx.restore(); }
  }
  ctx.globalAlpha = A;
  // capelli lunghissimi dietro (fino all'orlo)
  const hs = Math.sin(t * 1.4) * 18;
  tone(ctx, blob([[-130, -1000], [130, -1000], [170, -700], [190 + hs, -300], [150 + hs, 20], [60, -40], [-60, -40], [-150 - hs, 20], [-190 - hs, -300], [-170, -700]], 0.4), '#14101e', '#05030a', 0, 0, 6);
  // abito viola scuro
  const dress = blob([[-90, -760], [90, -760], [120, -560], [230 + hs * 0.5, -20], [120, 10], [0, -10], [-120, 10], [-230 - hs * 0.5, -20], [-120, -560]], 0.35);
  tone(ctx, dress, '#4a1478', '#2a0a45', 40, 0, 6);
  ctx.save(); ctx.clip(dress); ctx.globalAlpha = 0.5 * A; for (let i = 0; i < 6; i++) curve(ctx, -200 + i * 80, -10, -120 + i * 50, -400, -40 + i * 16, -740, 4, '#9a4ae0'); ctx.restore();
  tone(ctx, blob([[-92, -770], [0, -700], [92, -770], [70, -800], [0, -760], [-70, -800]], 0.5), '#2a0a45', '#14051f', 0, 0, 5);
  // braccia
  const arm = clamp(o.arm || 0);
  const hl = [-150, -480], hr = [lerp(150, 260, arm), lerp(-480, -1060, arm)];
  for (const [hx, hy, q] of [[...hl, -1], [...hr, 1]]) { tone(ctx, blob([[q * 80, -740], [q * 110, -700], [hx + q * 14, hy + 10], [hx - q * 14, hy - 6]], 0.4), '#4a1478', '#2a0a45', 0, 0, 5); flat(ctx, ellipse(hx, hy, 22, 26), '#efe8f6', 4); }
  if (o.cast) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, hr[0], hr[1], 160, o.cast, 1); ctx.restore(); }
  // collo e testa (pelle pallida)
  tone(ctx, rrect(-26, -840, 52, 90, 20), '#efe8f6', '#d4c8e2', 0, 0, 5);
  const hy = -930;
  tone(ctx, ellipse(0, hy, 92, 108), '#f4eefa', '#d8cce6', 12, 0, 6);
  // frangia lunga e ciocche che incorniciano il viso
  tone(ctx, blob([[-100, hy + 40], [-104, hy - 40], [-60, hy - 108], [20, hy - 116], [96, hy - 70], [104, hy + 40], [80, hy + 140], [70, hy - 20], [30, hy - 60], [-20, hy - 40], [-66, hy - 10], [-76, hy + 150]], 0.45), '#14101e', '#05030a', 0, 0, 5.5);
  // tiara di spine nere
  for (let i = -2; i <= 2; i++) flat(ctx, blob([[i * 30 - 10, hy - 100], [i * 30, hy - 150 - (i === 0 ? 30 : 0)], [i * 30 + 10, hy - 100]], 0.1), '#2a0a45', 3.5, '#b35cff');
  // occhi viola, palpebre basse: calma gelida
  const look = o.look || [0, 0], bl = clamp(o.blink || 0), eg = o.eyesGlow || 0;
  for (const q of [-1, 1]) {
    const ex = q * 36, ey = hy + 4;
    if (bl > 0.8) { curve(ctx, ex - 20, ey, ex, ey + 6, ex + 20, ey, 5); continue; }
    const eye = new Path2D(); eye.moveTo(ex - 24, ey + 2); eye.quadraticCurveTo(ex, ey - 22 * (1 - bl), ex + 24, ey - 4 * q); eye.quadraticCurveTo(ex, ey + 14, ex - 24, ey + 2);
    ctx.fillStyle = '#fff'; ctx.fill(eye); ctx.save(); ctx.clip(eye); ctx.fillStyle = '#9a3ae0'; ctx.fill(circle(ex + look[0] * 6, ey + look[1] * 4, 12)); ctx.fillStyle = '#20062e'; ctx.fill(circle(ex + look[0] * 6, ey + look[1] * 4, 6)); ctx.fillStyle = '#fff'; ctx.fill(circle(ex + look[0] * 6 - 4, ey - 4, 3)); ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(eye); line(ctx, [[ex + q * 22, ey - 4], [ex + q * 34, ey - 12]], 4);
    if (eg > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, ex, ey, 60, 'rgba(190,90,255,1)', eg); ctx.restore(); }
    curve(ctx, ex - q * 22, ey - 24, ex, ey - 32, ex + q * 26, ey - 22, 4.5);
  }
  // bocca: labbra viola scuro, sorriso sottile
  const m = clamp(o.mouth || 0), sm = o.smile || 0, my = hy + 58;
  if (m > 0.08) flat(ctx, ellipse(0, my + 2, 16 + sm * 6, 4 + m * 14), '#4a1438', 3.5);
  else curve(ctx, -16 - sm * 6, my - sm * 4, 0, my + 3 + sm * 5, 16 + sm * 6, my - sm * 4, 4.5, '#5a1a48');
  ctx.restore();
  // dissolvenza in inchiostro
  if (dis > 0) { const Rr = rng(77); ctx.save(); for (let i = 0; i < 60; i++) { const ang = Rr() * TAU, d = dis * (100 + Rr() * 500) * s, bx = x + (Rr() - 0.5) * 300 * s + Math.cos(ang) * d, by = y - (200 + Rr() * 800) * s + Math.sin(ang) * d - dis * 100 * s; if (Math.abs(bx - x) < 120 * s && by < y - 780 * s && by > y - 1060 * s) continue; ctx.globalAlpha = Math.sin(dis * Math.PI) * 0.9; ctx.fillStyle = i % 4 ? '#100616' : '#5a1a9a'; ctx.fill(circle(bx, by, (10 + Rr() * 30) * s * (1 - dis * 0.4))); } ctx.restore(); }
}

// ------------------------------------------------------------------ creature d'inchiostro (occhi bianchi, gocciolanti, non spaventose)
/** (x,y) = base · o: { leap (0..1 in salto), blink, squash, a } */
export function inkBeast(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.globalAlpha *= o.a ?? 1;
  const lp = o.leap || 0, wob = Math.sin(t * 6 + x * 0.01) * 0.05, sq = 1 + wob + (o.squash || 0);
  ctx.scale(1 / sq, sq);
  if (!lp) { ctx.fillStyle = 'rgba(10,4,20,0.35)'; ctx.fill(ellipse(0, 0, 120, 20)); }
  const body = blob([[-110, -10], [-120, -110], [-70, -200 - lp * 40], [0, -230 - lp * 50], [70, -200 - lp * 40], [120, -110], [110, -10], [70, 6], [40, -14], [10, 10], [-30, -14], [-70, 8]], 0.5);
  ctx.fillStyle = COL.ink; ctx.fill(body); ctx.lineWidth = 6; ctx.strokeStyle = '#3a1a5a'; ctx.stroke(body);
  ctx.save(); ctx.clip(body); ctx.globalAlpha = 0.35; ctx.fillStyle = '#5a2a8a'; ctx.fill(ellipse(-40, -170, 50, 26, -0.4)); ctx.restore();
  // orecchie a punta d'inchiostro
  for (const q of [-1, 1]) { const e = blob([[q * 50, -200], [q * 90, -290 - lp * 30], [q * 96, -180]], 0.2); ctx.fillStyle = COL.ink; ctx.fill(e); ctx.strokeStyle = '#3a1a5a'; ctx.lineWidth = 5; ctx.stroke(e); }
  // gocce che cadono
  for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i * 0.33) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; ctx.fillStyle = COL.ink; ctx.fill(ellipse(-60 + i * 60, 10 + ph * 50, 6, 10)); ctx.restore(); }
  // zampette
  if (lp) for (const q of [-1, 1]) { ctx.fillStyle = COL.ink; ctx.fill(blob([[q * 60, -60], [q * 140, -100], [q * 160, -70], [q * 90, -30]], 0.4)); }
  // occhi bianchi senza pupille
  const bl = clamp(o.blink || 0);
  for (const q of [-1, 1]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, q * 40, -140, 60, 'rgba(255,255,255,0.5)', 0.5); ctx.restore(); ctx.fillStyle = '#fff'; ctx.fill(ellipse(q * 40, -140, 26, 30 * (1 - bl * 0.9))); }
  ctx.restore();
}
/** schizzo d'inchiostro (impatto o creatura che si dissolve) */
export function inkSplash(ctx, x, y, r, k, seed = 1, col = COL.ink) {
  if (k <= 0 || k >= 1) return; const R = rng(seed);
  ctx.save(); ctx.globalAlpha = 1 - k * k;
  for (let i = 0; i < 16; i++) { const a = R() * TAU, d = r * (0.2 + easeOut(k) * (0.6 + R())), rr = r * (0.06 + R() * 0.12) * (1 - k * 0.5); ctx.fillStyle = i % 5 ? col : '#5a2a8a'; ctx.fill(circle(x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * r * 0.4, rr)); }
  ctx.restore();
}

// ------------------------------------------------------------------ l'arena del Torneo del Tratto
/** arena vista da lontano: un disco di pietra sospeso tra le nuvole, gradinate piene, cerchio di rune al centro */
export function arenaWide(ctx, x, y, s, t, mood = 'day', o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // cono di roccia sotto
  tone(ctx, blob([[-760, 40], [760, 40], [520, 300], [260, 520], [0, 640], [-240, 500], [-540, 280]], 0.4), '#7a6e8a', '#4e4462', 60, 0, 6);
  for (let i = 0; i < 5; i++) { const fx = -400 + i * 200; ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#dff2ff'; ctx.fillRect(fx, 160, 18, 260 + (i % 2) * 120); ctx.restore(); }
  // gradinate (anello)
  tone(ctx, ellipse(0, 0, 780, 250), '#b8a8c4', '#8a7a9a', 0, 18, 6);
  ctx.save(); ctx.clip(ellipse(0, 0, 780, 250)); const R = rng(4);
  for (let i = 0; i < 520; i++) { const a = R() * TAU, rr = 0.78 + R() * 0.2; const px = Math.cos(a) * 780 * rr, py = Math.sin(a) * 250 * rr; ctx.fillStyle = ['#ff6a5a', '#ffd34d', '#5ad2ff', '#7fe08a', '#f2e6d0', '#b06aff'][i % 6]; ctx.fill(circle(px, py - 6 + Math.sin(t * 6 + i) * 2, 7)); }
  ctx.restore();
  // campo
  tone(ctx, ellipse(0, 10, 560, 170), '#e8dcc8', '#c8b8a0', 0, 10, 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const k = 0.6 + 0.4 * Math.sin(t * 2);
  ctx.globalAlpha = k; ctx.lineWidth = 6; ctx.strokeStyle = '#5ad2ff'; ctx.stroke(ellipse(0, 10, 400, 120)); ctx.stroke(ellipse(0, 10, 320, 96)); ctx.restore();
  // stendardi delle gilde
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, bx = Math.cos(a) * 760, by = Math.sin(a) * 240 - 10; line(ctx, [[bx, by], [bx, by - 160]], 6); const wv = Math.sin(t * 4 + i) * 12; flat(ctx, blob([[bx, by - 160], [bx + 70, by - 150 + wv], [bx, by - 100]], 0.3), ['#ffd34d', '#5ad2ff', '#ff6a5a', '#7fe08a'][i % 4], 4); }
  // piccoli sigilli che si accendono qua e là
  if (o.sigils !== false) for (let i = 0; i < 12; i++) { const R2 = rng(200 + i), px = (R2() - 0.5) * 900, py = (R2() - 0.5) * 240, ph = (t * 0.5 + R2()) % 1; sigil(ctx, px, py - 60, 34, clamp(ph * 3), ['fulmine', 'fiamma', 'acqua', 'vento', 'terra'][i % 5], t, { on: ph > 0.33 ? 1 : 0, a: Math.sin(ph * Math.PI), lw: 1.2 }); }
  ctx.restore();
}
/** arena da vicino: pavimento in prospettiva con il cerchio di rune e le gradinate piene dietro. o: { hy (orizzonte), crowd (0..1 risate), ruin (0..1 danni) } */
export function arenaGround(ctx, t, mood = 'day', o = {}) {
  const hy = o.hy ?? 560, ruin = o.ruin || 0, px = o.px || 0;
  // muro delle gradinate
  tone(ctx, rrect(-600, hy - 300, 3200, 320, 0), '#9a8aaa', '#74668a', 0, 0, 0);
  for (let r = 0; r < 4; r++) { line(ctx, [[-600, hy - 300 + r * 80], [2600, hy - 300 + r * 80]], 5, '#5e5272'); }
  const R = rng(o.seed || 21);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 46; i++) {
    const cx = -560 + i * 70 + (r % 2) * 35 - px * 0.3, cy = hy - 260 + r * 80, ph = t * (o.crowd ? 9 : 2) + i + r;
    if (ruin > 0 && R() < ruin * 0.85) continue;
    const jump = o.crowd ? Math.abs(Math.sin(ph)) * 10 * o.crowd : 0;
    ctx.fillStyle = ['#ff6a5a', '#ffd34d', '#5ad2ff', '#7fe08a', '#f2e6d0', '#b06aff', '#ff9ad0'][(i + r) % 7]; ctx.fill(rrect(cx - 18, cy - 24 - jump, 36, 40, 10));
    ctx.fillStyle = ['#ffd9bd', '#f3c9a6', '#c98e63', '#ffe0c8'][(i * 3 + r) % 4]; ctx.fill(circle(cx, cy - 38 - jump, 15));
  }
  // stendardi
  for (let i = 0; i < 6; i++) { const bx = -200 + i * 420 - px * 0.3, wv = Math.sin(t * 3 + i) * 14; line(ctx, [[bx, hy - 300], [bx, hy - 470]], 8); const c = ['#ffd34d', '#5ad2ff', '#ff6a5a'][i % 3]; flat(ctx, blob([[bx, hy - 470], [bx + 110, hy - 450 + wv], [bx + 90, hy - 400 + wv], [bx, hy - 380]], 0.3), c, 5); if (i % 3 === 0) owlEmblem(ctx, bx + 50, hy - 428 + wv * 0.5, 0.35); }
  // pavimento di pietra
  const g = ctx.createLinearGradient(0, hy, 0, 1100); g.addColorStop(0, '#d8ccba'); g.addColorStop(1, '#b8a890'); ctx.fillStyle = g; ctx.fillRect(-600, hy, 3200, 1400);
  ctx.save(); ctx.globalAlpha = 0.3; for (let i = 0; i < 14; i++) { const yy = hy + Math.pow(i / 14, 1.8) * 800; line(ctx, [[-600, yy], [2600, yy]], 2.5, '#8a7a68'); } for (let i = -12; i <= 12; i++) line(ctx, [[960 + i * 60 - px * 0.5, hy], [960 + i * 380 - px, 1400]], 2.5, '#8a7a68'); ctx.restore();
  // cerchio di rune sul pavimento
  ctx.save(); ctx.translate(960 - px * 0.6, hy + 260); ctx.scale(1, 0.24); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(70,120,190,0.55)'; ctx.beginPath(); ctx.arc(0, 0, 820, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 700, 0, TAU); ctx.stroke(); ctx.restore();
  if (ruin > 0) { ctx.save(); ctx.globalAlpha = ruin; const R3 = rng(9); for (let i = 0; i < 8; i++) { const cx = R3() * 1920, cy = hy + 80 + R3() * 400; const p = []; let xx = cx, yy = cy; for (let j = 0; j < 6; j++) { p.push([xx, yy]); xx += (R3() - 0.5) * 120; yy += R3() * 40; } line(ctx, p, 5, '#5a4a3a'); flat(ctx, blob([[cx + 60, cy + 30], [cx + 120, cy + 10], [cx + 150, cy + 50], [cx + 90, cy + 70]], 0.5), '#9a8a78', 4); } for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(18,10,28,0.55)'; ctx.fill(ellipse(R3() * 1920, hy + 100 + R3() * 400, 80 + R3() * 60, 18)); } ctx.restore(); }
}
/** stemma della Gilda del Gufo */
export function owlEmblem(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  flat(ctx, circle(0, 0, 70), '#2b2f55', 6, '#ffd34d');
  flat(ctx, ellipse(0, 6, 34, 40), '#ffd34d', 0); for (const q of [-1, 1]) { flat(ctx, circle(q * 15, -6, 11), '#2b2f55', 0); flat(ctx, blob([[q * 18, -32], [q * 38, -52], [q * 34, -24]], 0.1), '#ffd34d', 0); }
  flat(ctx, blob([[-6, 6], [6, 6], [0, 18]], 0.1), '#2b2f55', 0);
  ctx.restore();
}
/** tavolo della giuria */
export function judgeTable(ctx, x, y, w, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, rrect(-w / 2, 0, w, 60, 10), '#6a3a2a', '#4a2418', 0, 10, 6);
  tone(ctx, rrect(-w / 2 + 20, 50, w - 40, 210, 6), '#2b2f55', '#1d2040', 0, 0, 6);
  line(ctx, [[-w / 2 + 20, 90], [w / 2 - 20, 90]], 10, '#ffd34d');
  owlEmblem(ctx, 0, 170, 0.8);
  ctx.restore();
}
/** giudice severo con cappello a cilindro (il cappello può volare via) · p: { t, mouth, blink, robe, hatOff (0..1), laugh, look } */
export function judge(ctx, x, y, s, p = {}) {
  const t = p.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, blob([[-150, 0], [-130, -300], [0, -340], [130, -300], [150, 0]], 0.4), p.robe || '#5a2a6a', '#3a1a48', 20, 0, 6);
  tone(ctx, blob([[-50, -330], [0, -260], [50, -330]], 0.2), '#ffffff', '#e0dcea', 0, 0, 4);
  const hy = -440, la = p.laugh || 0, sh = Math.sin(t * 30) * 4 * la;
  ctx.translate(sh, 0);
  tone(ctx, ellipse(0, hy, 96, 104), p.skin || '#f2c8a8', '#dca888', 12, 0, 6);
  if (p.mustache !== false) tone(ctx, blob([[0, hy + 30], [-70, hy + 44], [-90, hy + 30], [-40, hy + 20], [0, hy + 26], [40, hy + 20], [90, hy + 30], [70, hy + 44]], 0.5), p.hair || '#6a6a7a', '#4a4a5a', 0, 0, 4);
  const look = p.look || [0, 0], bl = p.blink || 0;
  for (const q of [-1, 1]) {
    const ex = q * 36, ey = hy - 14;
    if (la > 0.3 || bl > 0.6) curve(ctx, ex - 16, ey + 4, ex, ey - 10, ex + 16, ey + 4, 5);
    else { flat(ctx, ellipse(ex, ey, 18, 16), '#fff', 4); ctx.fillStyle = '#2a2a3a'; ctx.fill(circle(ex + look[0] * 6, ey + look[1] * 4, 8)); }
    line(ctx, [[ex - 22 * q, ey - 34 + (p.stern ? -8 : 0)], [ex + 20 * q, ey - 24 - (p.stern ? -10 : 0)]], 8, p.hair || '#6a6a7a');
  }
  const m = clamp(Math.max(p.mouth || 0, la * (0.6 + 0.4 * Math.abs(Math.sin(t * 14)))));
  if (m > 0.08) flat(ctx, ellipse(0, hy + 60, 22, 6 + m * 22), '#7a2a3a', 4); else line(ctx, [[-18, hy + 60], [18, hy + 60]], 5);
  // cilindro
  const ho = clamp(p.hatOff || 0), hx = ho * 260, hyy = hy - 96 - ho * 360 + ho * ho * 120, hr = ho * 2.4;
  ctx.save(); ctx.translate(hx, hyy); ctx.rotate(hr);
  tone(ctx, ellipse(0, 0, 120, 24), '#1e1a2a', '#0e0a18', 0, 6, 5); tone(ctx, rrect(-72, -150, 144, 150, 10), '#2a2438', '#1a1428', 14, 0, 5); line(ctx, [[-72, -26], [72, -26]], 16, p.band || '#ffd34d');
  ctx.restore();
  ctx.restore();
}
/** la torre lontana della Regina: guglia nera su un picco, finestra viola */
export function queenTower(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, blob([[-260, 0], [-120, -300], [-60, -720], [0, -1100], [60, -720], [120, -300], [260, 0]], 0.25), '#1a1028', '#0c0614', 30, 0, 6);
  for (const [bx, by, h] of [[-150, -200, 420], [150, -160, 380]]) tone(ctx, blob([[bx - 50, by], [bx - 20, by - h], [bx, by - h - 120], [bx + 20, by - h], [bx + 50, by]], 0.2), '#1a1028', '#0c0614', 10, 0, 5);
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -760, 260, 'rgba(160,70,255,0.9)', 0.7 + 0.3 * Math.sin(t * 2)); ctx.globalCompositeOperation = 'source-over';
  flat(ctx, rrect(-34, -820, 68, 120, 34), '#c89aff', 5, '#2a0a45');
  ctx.restore();
}
/** balcone della torre della Regina (interno scuro con colonne e drappi viola) */
export function queenBalcony(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#0c0616'); g.addColorStop(1, '#1e0e30'); ctx.fillStyle = g; ctx.fillRect(-400, -400, 2720, 1880);
  // finestra ad arco sul cielo in tempesta
  ctx.save(); const arch = new Path2D(); arch.moveTo(560, 1080); arch.lineTo(560, 380); arch.quadraticCurveTo(960, -60, 1360, 380); arch.lineTo(1360, 1080); arch.closePath(); ctx.clip(arch);
  sky(ctx, t, 'night', { seed: 7 }); farFlash(ctx, t, 1180, 300, 3.4, 2, 'rgba(200,140,255,0.9)'); farFlash(ctx, t, 700, 260, 4.1, 5, 'rgba(200,140,255,0.9)'); cloudSea(ctx, 820, t, 'night');
  ctx.restore();
  ctx.lineWidth = 26; ctx.strokeStyle = '#2a1838'; const arch2 = new Path2D(); arch2.moveTo(560, 1080); arch2.lineTo(560, 380); arch2.quadraticCurveTo(960, -60, 1360, 380); arch2.lineTo(1360, 1080); ctx.stroke(arch2);
  for (const cx of [380, 1540]) { tone(ctx, rrect(cx - 70, -100, 140, 1300, 10), '#2a1838', '#160c22', 20, 0, 6); }
  for (const q of [-1, 1]) { const wv = Math.sin(t * 1.3 + q) * 20; tone(ctx, blob([[960 + q * 980, -50], [960 + q * 560, -50], [960 + q * (640 + wv), 300], [960 + q * (720 + wv), 700], [960 + q * 980, 760]], 0.4), '#4a1478', '#2a0a45', 0, 0, 6); }
  tone(ctx, rrect(-200, 900, 2320, 300, 0), '#24142e', '#140a1e', 0, 0, 0);
}
/** tetto della Gilda del Gufo: tegole, statua del gufo, comignolo */
export function guildRoof(ctx, t, o = {}) {
  const y = o.y ?? 760;
  tone(ctx, blob([[-200, y + 40], [400, y - 40], [1500, y - 40], [2120, y + 40], [2120, 1300], [-200, 1300]], 0.1), '#3a5aa8', '#22305e', 0, 0, 6);
  ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 10; i++) line(ctx, [[-200, y + 40 + i * 50], [2120, y + 40 + i * 50]], 4, '#1a2448'); for (let i = 0; i < 40; i++) line(ctx, [[-200 + i * 60, y], [-200 + i * 60 - 30, 1300]], 3, '#1a2448'); ctx.restore();
  tone(ctx, rrect(1580, y - 260, 110, 240, 8), '#8a6a5a', '#6a4a3a', 14, 0, 6);
  // statua del gufo di pietra
  ctx.save(); ctx.translate(300, y - 20); ctx.scale(1.2, 1.2); tone(ctx, rrect(-70, -40, 140, 50, 8), '#9a90a8', '#6e6480', 0, 6, 5); tone(ctx, ellipse(0, -150, 80, 110), '#b0a6be', '#7e7490', 18, 0, 6); for (const q of [-1, 1]) { flat(ctx, circle(q * 32, -190, 26), '#d8d0e2', 4); flat(ctx, circle(q * 32, -190, 10), '#ffd34d', 3); flat(ctx, blob([[q * 40, -246], [q * 76, -290], [q * 72, -236]], 0.1), '#b0a6be', 4); } flat(ctx, blob([[-10, -166], [10, -166], [0, -146]], 0.1), '#ffd34d', 3); ctx.restore();
}
