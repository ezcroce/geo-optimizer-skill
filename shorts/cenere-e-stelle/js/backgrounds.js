// Sfondi dipinti di "Cenere e Stelle": lavaggi ad acquerello, montagne spezzate, isole fluttuanti,
// piazza del villaggio (alba/notte), scogliera sul mare di nuvole, nave volante, torre, cielo stellato.
import { OUT, TAU, tone, flat, ellipse, circle, rrect, blob, limb, line, curve, clamp, lerp, noise1, rng, sparkle, glow, wash, blotches, paintedCloud, cometSymbol } from './draw.js';

export const W = 1920, H = 1080;

// ------------------------------------------------------------------ cielo e paesaggio lontano
export function sky(ctx, c0, c1, c2) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2 || c1);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export function islands(ctx, t, y, seed = 3, k = 1, o = {}) {
  const R = rng(seed);
  for (let i = 0; i < 4; i++) {
    const ix = 200 + R() * 1500, iy = y - 150 - R() * 260, s = (0.35 + R() * 0.5) * k;
    const bob = Math.sin(t * 0.5 + i * 2.1) * 10 * s;
    ctx.save(); ctx.translate(ix, iy + bob); ctx.scale(s, s);
    ctx.globalAlpha = o.far ? 0.55 : 0.85;
    // roccia rovesciata
    tone(ctx, blob([[-150, -40], [150, -40], [90, 80], [30, 150], [-60, 110]], 0.5), o.col || '#8a7f9e', o.colS || '#6a6180', 0, 10, 6);
    flat(ctx, ellipse(0, -42, 160, 34), o.top || '#9fd08a', 6);
    // cascata di cenere luminosa
    ctx.globalAlpha *= 0.5;
    for (const dx of [-40, 10, 60]) curve(ctx, dx, 40, dx + 8, 120, dx - 6 + noise1(t + dx) * 10, 210, 5, 'rgba(230,232,242,0.6)');
    ctx.restore();
  }
}
export function mountains(ctx, baseY, col, colS, seed = 7, hMax = 340) {
  const R = rng(seed);
  const pts = [[-60, baseY + 60]];
  let x = -60;
  while (x < W + 60) {
    const peak = baseY - hMax * (0.35 + R() * 0.65);
    const wSeg = 180 + R() * 260;
    pts.push([x + wSeg * 0.4, peak], [x + wSeg * 0.7, baseY - hMax * 0.25 * R()]);
    x += wSeg;
    pts.push([x, baseY - 20 - R() * 40]);
  }
  pts.push([W + 80, baseY + 60]);
  const p = blob(pts, 0.2);
  tone(ctx, p, col, colS, 0, 14, 0);
  ctx.save(); ctx.clip(p);
  blotches(ctx, 0, baseY - hMax, W, hMax + 80, seed + 1, colS, 0.5, 12, 60, 200);
  ctx.restore();
}
export function cloudSea(ctx, y, t, top = '#f6e7ea', bot = '#d8b8d0', a = 0.9) {
  ctx.save(); ctx.globalAlpha = a;
  const R = rng(31);
  for (let i = 0; i < 7; i++) {
    const cx = (i * 380 + R() * 160) % (W + 500) - 250 + Math.sin(t * 0.14 + i) * 18;
    paintedCloud(ctx, cx, y + R() * 60, 2.6 + R() * 1.6, top, bot, 0.5);
  }
  ctx.restore();
}
export function stars(ctx, t, seed = 5, n = 90, yMax = H * 0.6, col = '#fff') {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = R() * W, y = R() * yMax, tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + R() * 1.2) + i * 1.7));
    ctx.globalAlpha = 0.25 + tw * 0.6;
    ctx.fillStyle = col;
    const r = 1.5 + R() * 2.4;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    if (r > 3.2) sparkle(ctx, x, y, r * 2.4, col, tw * 0.5);
  }
  ctx.globalAlpha = 1;
}
export function constellation(ctx, pts, t, col = '#ffd84d', a = 0.8) {
  ctx.save(); ctx.globalAlpha = a;
  line(ctx, pts, 3, 'rgba(255,216,77,0.45)');
  pts.forEach(([x, y], i) => { const tw = 0.6 + 0.4 * Math.sin(t * 2 + i); sparkle(ctx, x, y, 14 * tw, col, 0.9); });
  ctx.restore();
}

// ------------------------------------------------------------------ case del villaggio
function house(ctx, x, y, s, o = {}) {
  // x,y = base al centro casa; casa a graticcio con tetto in tegole
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = o.w || 380, h = o.h || 330;
  // muro
  tone(ctx, blob([[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]], 0.1), o.wall || '#f0dfc0', o.wallS || '#d8c2a0', 8, 10, 7);
  // travi
  for (const bx of [-w / 2 + 14, 0, w / 2 - 14]) line(ctx, [[bx, -h + 6], [bx, 0]], 12, '#7a5a38');
  line(ctx, [[-w / 2 + 6, -h * 0.62], [w / 2 - 6, -h * 0.62]], 12, '#7a5a38');
  // tetto
  tone(ctx, blob([[-w / 2 - 40, -h + 8], [0, -h - 150], [w / 2 + 40, -h + 8]], 0.1), o.roof || '#c96f4f', o.roofS || '#a35238', 0, 10, 7);
  // porta e finestre (lucide di notte)
  tone(ctx, rrect(-34, -110, 68, 110, 8), '#7a5a38', '#5d3f28', 0, 6);
  for (const wx of [-w * 0.28, w * 0.24]) {
    const lit = o.night ? '#ffd98c' : '#8fb6c8';
    tone(ctx, rrect(wx - 34, -h * 0.62 - 26, 68, 52, 8), lit, o.night ? '#d8a855' : '#6a94a8', 0, 6);
    line(ctx, [[wx, -h * 0.62 - 26], [wx, -h * 0.62 + 26]], 5);
    if (o.night) glow(ctx, wx, -h * 0.62, 90, 'rgba(255,200,110,0.5)', 0.7);
  }
  ctx.restore();
}
function well(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, blob([[-110, -10], [110, -10], [96, -110], [-96, -110]], 0.3), '#9aa2b0', '#7c8494', 8, 10, 7);
  for (const dx of [-60, 0, 60]) line(ctx, [[dx, -16], [dx, -100]], 5, '#7c8494');
  tone(ctx, rrect(-130, -300, 260, 30, 10), '#c96f4f', '#a35238', 0, 7);
  tone(ctx, blob([[-120, -300], [0, -400], [120, -300]], 0.1), '#c96f4f', '#a35238', 0, 8, 7);
  line(ctx, [[-90, -290], [-90, -130]], 10, '#7a5a38'); line(ctx, [[90, -290], [90, -130]], 10, '#7a5a38');
  ctx.restore();
}
function banner(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, [[0, 0], [0, -420]], 14, '#7a5a38');
  const flap = Math.sin(t * 2.2) * 10;
  tone(ctx, blob([[0, -420], [150 + flap, -400], [170 + flap, -330], [0, -310]], 0.3), '#3c6274', '#2f4f5f', 0, 8, 6);
  cometSymbol(ctx, 70 + flap * 0.5, -365, 34, '#7fd8c8', 1);
  ctx.restore();
}
function cobbles(ctx, y0, seed = 9, dark = 0) {
  const R = rng(seed);
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const x = R() * W, y = y0 + R() * (H - y0), r = 16 + R() * 34;
    ctx.fillStyle = dark ? 'rgba(40,32,64,0.34)' : 'rgba(120,108,130,0.18)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, R() * 3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function lamppost(ctx, x, y, s, lit = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, [[0, 0], [0, -330]], 14, '#4a3a4a');
  tone(ctx, blob([[-26, -330], [26, -330], [20, -380], [-20, -380]], 0.3), '#4a3a4a', '#372b37', 0, 6, 6);
  if (lit > 0) {
    glow(ctx, 0, -356, 170, 'rgba(255,190,100,0.8)', lit);
    flat(ctx, circle(0, -356, 20), '#ffd98c', 5);
    for (let i = 0; i < 3; i++) sparkle(ctx, (noise1(t * 2 + i * 3) * 30), -356 + Math.sin(t * 2.4 + i) * 26, 9, '#ffe8b0', lit * 0.8);
  } else flat(ctx, circle(0, -356, 20), '#d8c8a8', 5);
  ctx.restore();
}

// ------------------------------------------------------------------ PIAZZA DEL VILLAGGIO
// o: { dawn:0..1, night:0..1, dusk:0..1, ember:0..1 (bagliore rosso bestia), banner:true, px: parallasse }
export function square(ctx, t, o = {}) {
  const dawn = o.dawn || 0, night = o.night || 0, dusk = o.dusk || 0, ember = o.ember || 0;
  // cielo
  const c0 = mix3('#8fb6d8', '#2a1f4e', night, '#e89a5a', dusk);
  const c1 = mix3('#f2cf9e', '#4a3a7e', night, '#d86a4a', dusk);
  sky(ctx, c0, c1, mix3('#f7e3b8', '#5a4870', night, '#e8b070', dusk));
  if (night < 0.5) wash(ctx, W * 0.24, H * 0.28, 330, 'rgba(255,236,190,0.8)', (0.55 - night) * (dusk + 0.6));
  if (night > 0.3) stars(ctx, t, 11, 60 * night, H * 0.5, 'rgba(255,240,220,1)');
  // montagne spezzate + isole
  mountains(ctx, H * 0.62, mix3('#7a8ab0', '#2c2352', night, '#8a6a8a', dusk), mix3('#5a6a94', '#1c1640', night, '#6a4a6e', dusk), 7, 330);
  islands(ctx, t, H * 0.40, 3, 0.8, { far: true, col: mix3('#9a90b4', '#3a2f60', night), colS: mix3('#7a7094', '#2a2050', night), top: mix3('#9fd08a', '#4a5a7a', night) });
  // terra (piazzata)
  const gy = H * 0.66;
  tone(ctx, blob([[-80, gy + 40], [W + 80, gy + 40], [W + 80, H + 80], [-80, H + 80]], 0.1), mix3('#c8b898', '#3a3358', night, '#a8826a', dusk), mix3('#a89878', '#2a2444', night, '#8a6650', dusk), 0, 14, 0);
  cobbles(ctx, gy + 30, 9, night > 0.5);
  ctx.save(); ctx.clip(new Path2D()); ctx.restore();
  blotches(ctx, 0, gy, W, H - gy, 21, mix3('#b0a084', '#302a50', night), 0.35, 16, 80, 260);
  // case dietro (fila) — parallasse px
  const px = (o.px || 0) * 40;
  ctx.save(); ctx.translate(px, 0);
  house(ctx, W * 0.13, gy + 26, 1.05, { night: night > 0.5, roof: '#c96f4f' });
  house(ctx, W * 0.36, gy + 8, 0.8, { night: night > 0.5, roof: '#b86448', wall: '#e8d4b4' });
  house(ctx, W * 0.66, gy + 6, 0.9, { night: night > 0.5, roof: '#c96f4f', wall: '#f0dfc0' });
  house(ctx, W * 0.88, gy + 24, 1.15, { night: night > 0.5, roof: '#b86448' });
  if (o.banner) banner(ctx, W * 0.5, gy - 6, 1.0, t);
  well(ctx, W * 0.54, gy + 60, 0.85);
  lamppost(ctx, W * 0.08, gy + 90, 1.0, night, t);
  lamppost(ctx, W * 0.92, gy + 80, 1.0, night, t);
  ctx.restore();
  if (ember > 0) glow(ctx, W * 0.5, H * 0.52, 900, 'rgba(255,60,50,0.45)', ember);
  wash(ctx, W * 0.5, gy + 40, 700, 'rgba(255,255,255,0.12)', (1 - night) * 0.4);
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export function mix3(a, b, k, c, kc) {
  const A = hex(a), B = hex(b), C = c ? hex(c) : A;
  const kk = Math.min(k, 1 - (kc || 0));
  const m = (i) => Math.round(lerp(A[i], B[i], k) * (1 - (kc || 0)) + C[i] * (kc || 0));
  void kk;
  return `rgb(${m(0)},${m(1)},${m(2)})`;
}

// ------------------------------------------------------------------ SCOGLIERA AL TRAMONTO
export function cliff(ctx, t, o = {}) {
  const sunset = o.sunset ?? 1;
  sky(ctx, mix3('#7fb0d8', '#2a2050', o.night || 0), mix3('#f2c9a0', '#4a3a7e', o.night || 0), mix3('#f7dfc0', '#5a4870', o.night || 0));
  if (o.night) stars(ctx, t, 12, 50 * (o.night || 0), H * 0.5);
  // sole basso
  const sunY = H * (o.night ? 0.3 : 0.38), sunX = W * 0.68;
  if (!o.night) {
    glow(ctx, sunX, sunY, 420, 'rgba(255,220,150,0.9)', 0.9);
    wash(ctx, sunX, sunY, 700, 'rgba(255,200,120,0.8)', 0.5);
    flat(ctx, circle(sunX, sunY, 90), '#fff0c8', 0);
  } else flat(ctx, circle(W * 0.3, H * 0.24, 66), '#f2ecd8', 6);
  // isole lontane
  islands(ctx, t, H * 0.42, 5, 0.7, { far: true });
  // mare di nuvole
  cloudSea(ctx, H * 0.58, t, '#fdf1ea', '#d8b0c8', 0.95);
  mountains(ctx, H * 0.52, '#8a7aa8', '#6a5a8c', 13, 220);
  // scogliera in primo piano
  tone(ctx, blob([[-100, H + 60], [-60, H * 0.72], [W * 0.34, H * 0.80], [W * 0.62, H * 0.72], [W * 0.9, H * 0.82], [W + 100, H * 0.76], [W + 120, H + 60]], 0.2), '#7ba05f', '#5a7a44', 0, 16, 0);
  blotches(ctx, 0, H * 0.72, W, H * 0.3, 15, '#8fb468', 0.4, 14, 60, 200);
  // fili d'erba
  for (let i = 0; i < 26; i++) {
    const x = rng(41)() * W, y = H * (0.76 + rng(41)() * 0.2);
    const sway = Math.sin(t * 1.6 + x) * 8;
    curve(ctx, x, y, x + sway * 0.4, y - 26, x + sway, y - 44, 6, '#4f7a3a');
  }
  // fiori
  for (let i = 0; i < 10; i++) { const x = rng(42)() * W, y = H * (0.78 + rng(42)() * 0.18); sparkle(ctx, x, y, 7, '#ffd0e0', 0.8); }
}

// ------------------------------------------------------------------ VOID DEL RICORDO (scena 6, seppia caldo)
export function memoryVoid(ctx, t, o = {}) {
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 200, W / 2, H * 0.5, 1200);
  g.addColorStop(0, '#ffe8c8'); g.addColorStop(0.6, '#f2cf9e'); g.addColorStop(1, '#d8a878');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  blotches(ctx, 0, 0, W, H, 33, '#fff2d8', 0.35, 18, 100, 320);
  // pulviscolo dorato
  const R = rng(44);
  for (let i = 0; i < 40; i++) {
    const ph = ((R() + t * 0.05) % 1), x = R() * W, y = (H * 1.2 - ph * H * 1.4);
    ctx.globalAlpha = 0.35 * Math.sin(ph * Math.PI);
    ctx.fillStyle = '#fff8e0'; ctx.beginPath(); ctx.arc(x, y, 2 + R() * 3.5, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ NAVE VOLANTE DELLA COMPAGNIA COMETA
export function ship(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate((o.rot || 0) + Math.sin(t * 1.1) * 0.02);
  // roccia d'ancoraggio sotto
  tone(ctx, blob([[-60, 60], [60, 60], [40, 110], [-20, 130]], 0.5), '#8a7f9e', '#6a6180', 0, 8, 6);
  // scafo
  tone(ctx, blob([[-240, -20], [240, -20], [200, 60], [-200, 60]], 0.3), '#8a5a38', '#6a4028', 0, 10, 8);
  for (let i = -2; i <= 2; i++) line(ctx, [[i * 80, -14], [i * 90, 52]], 5, '#6a4028');
  flat(ctx, rrect(-250, -34, 500, 22, 10), '#a8724a', 7);
  // albero + vela col simbolo cometa
  line(ctx, [[0, -30], [0, -300]], 14, '#6a4028');
  tone(ctx, blob([[10, -290], [190, -240], [190, -90], [10, -60]], 0.25), '#f3e6cf', '#d8c8a8', 0, 9, 7);
  cometSymbol(ctx, 100, -175, 62, '#3c6274', 1);
  // vela dietro
  tone(ctx, blob([[-10, -260], [-140, -215], [-140, -110], [-10, -80]], 0.25), '#57cdbd', '#3aa899', 0, 8, 7);
  // bandierina
  const flap = Math.sin(t * 3) * 8;
  tone(ctx, blob([[0, -300], [70 + flap, -290], [0, -272]], 0.3), '#e04a2f', '#b23320', 0, 5, 4);
  // scia di nuvole
  if (o.trail) {
    ctx.save(); ctx.globalAlpha = 0.5;
    paintedCloud(ctx, -260 - Math.sin(t * 0.9) * 30, 10, 1.4, '#fdf1ea', '#d8b0c8', 0.5);
    paintedCloud(ctx, -420, 40, 1.0, '#fdf1ea', '#d8b0c8', 0.4);
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ TORRE DI VEXAR (interno con balcone, crepuscolo)
export function tower(ctx, t, o = {}) {
  // cielo del crepuscolo dalla finestra
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a1f4e'); g.addColorStop(0.6, '#8a4a5e'); g.addColorStop(1, '#d8894a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  stars(ctx, t, 21, 40, H * 0.35, 'rgba(255,236,210,1)');
  islands(ctx, t, H * 0.4, 8, 0.6, { far: true });
  cloudSea(ctx, H * 0.62, t, '#e8c8c0', '#a87890', 0.6);
  // parete di pietra scura con arco
  tone(ctx, blob([[-100, -60], [W + 100, -60], [W + 100, H + 60], [-100, H + 60]], 0.1), '#2c2438', '#1c1626', 0, 14, 0);
  blotches(ctx, 0, 0, W, H, 19, '#3a3050', 0.4, 16, 80, 240);
  // grande arco aperto al centro
  const arch = new Path2D();
  arch.moveTo(W * 0.30, H);
  arch.lineTo(W * 0.30, H * 0.34);
  arch.arc(W * 0.44, H * 0.34, W * 0.14, Math.PI, 0);
  arch.lineTo(W * 0.58, H);
  arch.closePath();
  ctx.save(); ctx.clip(arch);
  ctx.clearRect(0, 0, W, H);
  ctx.restore();
  // colonna di destra (dove sta Vexar)
  tone(ctx, rrect(W * 0.56, -40, 200, H + 80, 0), '#241c30', '#181222', 10, 0, 9);
  for (let y = 60; y < H; y += 190) line(ctx, [[W * 0.56 + 14, y], [W * 0.56 + 186, y]], 6, '#181222');
  // pavimento
  tone(ctx, blob([[-80, H * 0.86], [W + 80, H * 0.86], [W + 80, H + 60], [-80, H + 60]], 0.1), '#1e1828', '#141020', 0, 12, 0);
  // drappi dorati
  tone(ctx, blob([[W * 0.24, 0], [W * 0.30, 0], [W * 0.31, H * 0.62], [W * 0.235, H * 0.62]], 0.2), '#8a6a2c', '#6a4e1e', 8, 10, 7);
  tone(ctx, blob([[W * 0.585, 0], [W * 0.645, 0], [W * 0.66, H * 0.58], [W * 0.575, H * 0.58]], 0.2), '#8a6a2c', '#6a4e1e', 8, 10, 7);
  if (o.feather > 0) {
    for (let i = 0; i < 5; i++) {
      const ph = ((i * 0.23 + t * 0.1) % 1);
      feather(ctx, W * 0.4 + Math.sin(i * 2.4) * 220, H * 0.15 + ph * H * 0.7, 0.8 + Math.sin(t + i) * 0.1, t * 0.8 + i, o.feather);
    }
  }
}
/** piuma dorata che cade */
export function feather(ctx, x, y, s, rot, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const f = blob([[0, 60], [26, 20], [34, -40], [12, -70], [-14, -50], [-20, 10]], 0.5);
  tone(ctx, f, '#f2cf6a', '#d8a840', 4, 8, 5);
  line(ctx, [[0, 62], [4, -60]], 4, '#c89830');
  glow(ctx, 0, 0, 80, 'rgba(255,216,110,0.7)', 0.8);
  ctx.restore();
}

// ------------------------------------------------------------------ cielo finale (costellazioni)
export function finalSky(ctx, t, o = {}) {
  sky(ctx, '#0e0a24', '#241a4e', '#3a2a5e');
  stars(ctx, t, 51, 130, H * 0.75, '#eae8f8');
  // costellazioni: Cometa, Lupo, Corona
  constellation(ctx, [[W * 0.14, H * 0.18], [W * 0.20, H * 0.28], [W * 0.28, H * 0.24], [W * 0.33, H * 0.34]], t, '#7fd8c8');
  constellation(ctx, [[W * 0.62, H * 0.16], [W * 0.70, H * 0.24], [W * 0.78, H * 0.18], [W * 0.82, H * 0.30]], t, '#ffd84d');
  constellation(ctx, [[W * 0.42, H * 0.30], [W * 0.48, H * 0.40], [W * 0.40, H * 0.46], [W * 0.34, H * 0.38]], t, '#c9adff');
  cloudSea(ctx, H * 0.78, t, '#4a3a7e', '#2a2050', 0.8);
  mountains(ctx, H * 0.70, '#1c1640', '#120c2c', 17, 200);
  islands(ctx, t, H * 0.5, 23, 0.7, { far: true, col: '#2c2352', colS: '#1c1640', top: '#4a5a7a' });
}
