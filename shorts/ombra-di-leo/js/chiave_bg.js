// "La chiave senza luce": chiavi magiche, il Sindaco Filippo, Pip (cucciolo di nuvola), porte magiche,
// la Stanza delle Cose Perdute, il muro di casa, la Porta d'Alba, note musicali.
import { OUT, TAU, clamp, lerp, smooth, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow, fluffy, limb } from './draw.js';
import { X0, X1, Y0, Y1, vgrad } from './backgrounds.js';

const mix = (a, b, k) => { const p = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
export const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffd84a', '#6ad88a', '#5ab8ff', '#a77bff'];
export const KEYCOL = {
  leo: { c: '#b58d5e', s: '#8a6640', g: 'rgba(255,170,90,0.85)' },
  vento: { c: '#5fe3d2', s: '#2db3a6', g: 'rgba(110,240,225,0.9)' },
  eco: { c: '#b88cff', s: '#8a5ad8', g: 'rgba(190,150,255,0.9)' },
  colori: { c: '#ffffff', s: '#d8d0e8', g: 'rgba(255,200,240,0.9)' },
  fuoco: { c: '#ffa14d', s: '#e0732a', g: 'rgba(255,170,90,0.9)' },
  sole: { c: '#ffd447', s: '#e0a020', g: 'rgba(255,220,110,0.95)' },
};

// ---------------------------------------------------------------- stella a 5 punte
export function starPath(x, y, r, r2 = 0.45, rot = -Math.PI / 2) {
  const p = new Path2D();
  for (let i = 0; i < 10; i++) { const a = rot + i / 10 * TAU, rr = i % 2 ? r * r2 : r; i ? p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  p.closePath(); return p;
}
/** nota musicale */
export function note(ctx, x, y, s, col, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  flat(ctx, ellipse(0, 0, 22, 16, -0.4), col, 5); flat(ctx, rrect(14, -78, 9, 78, 4), col, 4);
  flat(ctx, blob([[18, -80], [50, -62], [46, -44], [22, -58]], 0.4), col, 4);
  ctx.restore();
}

// ---------------------------------------------------------------- le CHIAVI
/** kind: leo | vento | eco | colori | fuoco | sole · gk: bagliore · o: { heat (chiave di Leo che si scalda), sing (onde della nota) } */
export function magicKey(ctx, x, y, s, rot, t, kind, gk = 1, o = {}) {
  const K = KEYCOL[kind];
  if (gk > 0 && kind !== 'leo') {
    glow(ctx, x, y, 260 * s * (kind === 'sole' ? 1.4 : 1), K.g, gk * (0.7 + 0.3 * Math.sin(t * 4 + x)));
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.8, d = (150 + 40 * Math.sin(t * 3 + i)) * s; sparkle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 18 * s + 6, kind === 'colori' ? RAINBOW[i] : '#fffbe0', gk * (0.5 + 0.5 * Math.sin(t * 5 + i))); }
  }
  const heat = o.heat || 0;
  if (heat > 0) { glow(ctx, x, y, 240 * s, 'rgba(255,190,110,0.95)', heat * (0.75 + 0.25 * Math.sin(t * 9))); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const c = heat > 0 ? mix(K.c.length === 7 ? K.c : '#b58d5e', '#ffcf7a', heat * 0.8) : K.c, cs = heat > 0 ? mix(K.s, '#e0903a', heat * 0.8) : K.s;
  const bx = kind === 'leo' ? -95 : -130;
  // stelo e dentini
  const shaftL = kind === 'leo' ? 150 : 200;
  tone(ctx, rrect(bx + 40, -13, shaftL, 26, 11), c, cs, 0, 6, 6);
  const ex = bx + 40 + shaftL;
  tone(ctx, blob([[ex - 34, 10], [ex, 10], [ex, 54], [ex - 14, 54], [ex - 14, 34], [ex - 34, 34]], 0.05), c, cs, 0, 0, 5);
  if (kind !== 'leo') tone(ctx, rrect(ex - 70, 10, 16, 30, 5), c, cs, 0, 0, 5);
  // anello
  if (kind === 'leo') {
    tone(ctx, circle(bx, 0, 50), c, cs, 6, 6, 6);
    flat(ctx, starPath(bx, 2, 26), heat > 0.3 ? '#fff3c0' : '#3a2a22', 4);
    const R = rng(9); for (let i = 0; i < 7; i++) { const a = R() * TAU, d = 30 + R() * 14; ctx.fillStyle = 'rgba(170,80,40,0.55)'; ctx.fill(circle(bx + Math.cos(a) * d, Math.sin(a) * d, 4 + R() * 5)); }
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(170,80,40,0.45)'; ctx.fill(circle(bx + 70 + i * 34, (i % 2 ? -4 : 5), 4 + (i % 3))); }
  } else if (kind === 'sole') {
    for (let i = 0; i < 12; i++) { ctx.save(); ctx.translate(bx, 0); ctx.rotate(i / 12 * TAU + t * 0.4); tone(ctx, blob([[-12, -62], [0, -100], [12, -62]], 0.2), '#ffe27a', '#f0b030', 0, 0, 5); ctx.restore(); }
    tone(ctx, circle(bx, 0, 66), c, cs, 8, 8, 6);
    ctx.fillStyle = OUT; for (const q of [-1, 1]) ctx.fill(ellipse(bx + q * 22, -10, 7, 10));
    curve(ctx, bx - 22, 16, bx, 32, bx + 22, 16, 6); ctx.fillStyle = 'rgba(255,120,90,0.5)'; for (const q of [-1, 1]) ctx.fill(ellipse(bx + q * 40, 12, 10, 7));
  } else if (kind === 'fuoco') {
    tone(ctx, blob([[bx, -78], [bx + 30, -40], [bx + 52, 4], [bx + 30, 44], [bx - 30, 44], [bx - 52, 4], [bx - 30, -40]], 0.55), c, cs, 6, 6, 6);
    flat(ctx, blob([[bx, -30], [bx + 18, 0], [bx + 12, 24], [bx - 12, 24], [bx - 18, 0]], 0.6), '#fff1b0', 4);
  } else {
    const col = kind === 'colori' ? '#ffffff' : c;
    tone(ctx, circle(bx, 0, 56), col, cs, 6, 6, 6);
    if (kind === 'colori') for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(bx, 0); ctx.arc(bx, 0, 50, i / 6 * TAU + t, (i + 1) / 6 * TAU + t); ctx.closePath(); ctx.fillStyle = RAINBOW[i]; ctx.fill(); }
    flat(ctx, circle(bx, 0, 24), kind === 'colori' ? '#ffffff' : '#1a3040', 5);
    if (kind === 'vento') { ctx.lineWidth = 6; ctx.strokeStyle = '#e8fffb'; ctx.beginPath(); ctx.arc(bx, 0, 38, -1.2 + t * 2, 1.8 + t * 2); ctx.stroke(); }
    if (kind === 'eco') for (const r of [34, 42]) { ctx.lineWidth = 4; ctx.strokeStyle = '#efe4ff'; ctx.beginPath(); ctx.arc(bx, 0, r, -0.6, 0.6); ctx.stroke(); }
    if (kind === 'colori') { ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(bx, 0, 56, 0, TAU); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill(rrect(bx + 50, -9, shaftL - 30, 6, 3));
  ctx.restore();
  if (o.sing > 0) for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * o.sing; ctx.lineWidth = 5; ctx.strokeStyle = kind === 'leo' ? '#ffd9a0' : '#ffffff'; ctx.beginPath(); ctx.arc(x, y, (60 + k * 220) * s * 2, 0, TAU); ctx.stroke(); ctx.restore(); }
}

// ---------------------------------------------------------------- il SINDACO FILIPPO
/** p: { t, mouth, blink, look, hands, run (fase), sweat, worry, flip, extra } · alto ~1000 a s=1 */
export function sindaco(ctx, x, y, s, p = {}) {
  const t = p.t || 0, m = clamp(p.mouth || 0), running = p.run !== undefined;
  const bob = running ? -Math.abs(Math.sin(p.run * TAU)) * 22 : Math.sin(t * 2) * 3;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (p.flip ? -1 : 1), s);
  ctx.fillStyle = 'rgba(20,10,40,0.22)'; ctx.fill(ellipse(0, -6, 150, 24));
  // gambe
  for (const q of [-1, 1]) {
    const sw = running ? Math.sin(p.run * TAU + (q > 0 ? Math.PI : 0)) * 0.45 : 0;
    ctx.save(); ctx.translate(q * 40, -250 + bob); ctx.rotate(sw);
    tone(ctx, rrect(-24, 0, 48, 240, 20), '#5a5a6e', '#44445a', 0, 0, 5);
    tone(ctx, ellipse(q * 14, 244, 44, 20), '#2a2230', '#1a1420', 0, -4, 5);
    ctx.restore();
  }
  ctx.translate(0, bob);
  const hands = p.hands || [[-150, -330], [150, -330]];
  const arm = (q) => { const [hx, hy] = hands[q < 0 ? 0 : 1]; tone(ctx, limb(q * 105, -560, hx, hy, 44), '#2f3f7a', '#22305e', 0, 0, 5); tone(ctx, circle(hx, hy, 28), '#fff', '#e4e0ee', 0, 0, 5); };
  arm(-1);
  // redingote con pancia tonda
  tone(ctx, blob([[-105, -600], [105, -600], [150, -420], [140, -230], [0, -210], [-140, -230], [-150, -420]], 0.5), '#2f3f7a', '#22305e', 16, 0, 6);
  tone(ctx, blob([[-60, -590], [60, -590], [96, -400], [70, -260], [0, -250], [-70, -260], [-96, -400]], 0.5), '#fff6e8', '#e8dcc6', 0, -8, 5);
  for (let i = 0; i < 4; i++) flat(ctx, circle(0, -520 + i * 64, 9), '#ffc93c', 3);
  // catena vuota: pende dal gilet, con il gancio vuoto che dondola
  const sw = Math.sin(t * 3) * 0.15;
  ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = '#ffc93c'; ctx.setLineDash([12, 6]);
  ctx.beginPath(); ctx.moveTo(-70, -470); ctx.quadraticCurveTo(-10, -360, 60, -450); ctx.stroke(); ctx.setLineDash([]);
  ctx.translate(-10, -392); ctx.rotate(sw); line(ctx, [[0, 0], [0, 50]], 6, '#ffc93c'); ctx.lineWidth = 7; ctx.strokeStyle = '#ffc93c'; ctx.beginPath(); ctx.arc(0, 66, 16, -0.3, Math.PI * 1.6); ctx.stroke(); ctx.restore();
  // fiocco rosso
  tone(ctx, blob([[0, -592], [-46, -616], [-46, -570]], 0.3), '#e0484a', '#b83436', 0, 0, 5); tone(ctx, blob([[0, -592], [46, -616], [46, -570]], 0.3), '#e0484a', '#b83436', 0, 0, 5); flat(ctx, circle(0, -592, 12), '#e0484a', 4);
  arm(1);
  // testa
  const hy = -740;
  ctx.save(); ctx.translate(0, hy); ctx.rotate(p.tilt || 0);
  for (const q of [-1, 1]) tone(ctx, ellipse(q * 112, 10, 22, 30), '#ffd0b4', '#f0ae90', q * 4, 0, 5);
  tone(ctx, ellipse(0, 0, 116, 120), '#ffd0b4', '#f0ae90', 12, 8, 6);
  for (const q of [-1, 1]) tone(ctx, fluffy(q * 100, -20, 34, 50, 8, 0.2, q), '#ffffff', '#dfe3ee', 0, 0, 5);
  ctx.fillStyle = 'rgba(255,110,130,0.45)'; for (const q of [-1, 1]) ctx.fill(ellipse(q * 64, 34, 22, 13));
  const lk = p.look || [0, 0], bl = clamp(p.blink || 0), wo = p.worry ?? 1;
  for (const q of [-1, 1]) {
    const ex = q * 42 + lk[0] * 6, ey = -14 + lk[1] * 5;
    if (bl > 0.8) curve(ctx, ex - 12, ey, ex, ey + 7, ex + 12, ey, 5); else { flat(ctx, ellipse(ex, ey, 17, 21 * (1 - bl)), '#ffffff', 4); ctx.fillStyle = OUT; ctx.fill(circle(ex + lk[0] * 5, ey + 2 + lk[1] * 4, 10 * (1 - bl * 0.5))); ctx.fillStyle = '#fff'; ctx.fill(circle(ex + lk[0] * 5 - 4, ey - 3, 3.5)); }
    // sopracciglia preoccupate
    ctx.save(); ctx.translate(q * 44, -52); ctx.rotate(q * -0.35 * wo); tone(ctx, rrect(-24, -8, 48, 16, 8), '#ffffff', '#dfe3ee', 0, 0, 4); ctx.restore();
  }
  tone(ctx, ellipse(0, 24, 22, 18), '#ffb89a', '#f09a7a', 0, 0, 4);
  // bocca sotto i baffi
  if (m > 0.05) flat(ctx, ellipse(0, 72 + m * 4, 18 + m * 6, 6 + m * 18), '#7a2a3a', 4); else curve(ctx, -16, 74, 0, 68, 16, 74, 5);
  // baffoni bianchi (si sollevano quando parla)
  for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * 6, 48 - m * 4); ctx.rotate(q * (0.1 + m * 0.12)); tone(ctx, blob([[0, -6], [q * 40, -16], [q * 84, -4], [q * 104, -22], [q * 96, 10], [q * 50, 20], [0, 14]], 0.5), '#ffffff', '#dfe3ee', 0, 0, 5); ctx.restore(); }
  // cilindro
  ctx.save(); ctx.translate(0, -100); ctx.rotate(-0.06 + (running ? Math.sin(p.run * TAU) * 0.05 : 0));
  tone(ctx, rrect(-140, -14, 280, 30, 15), '#2a2236', '#1a1424', 0, 0, 6);
  tone(ctx, rrect(-90, -190, 180, 186, 20), '#2a2236', '#1a1424', 10, 0, 6);
  tone(ctx, rrect(-90, -50, 180, 30, 6), '#e0484a', '#b83436', 0, 0, 5);
  ctx.restore();
  ctx.restore();
  // goccioline di sudore (agitato)
  if (p.sweat) for (let i = 0; i < 2; i++) { const k = (t * 1.6 + i * 0.5) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * p.sweat; flat(ctx, blob([[150 + i * 30, hy - 60 + k * 60], [162 + i * 30, hy - 30 + k * 60], [138 + i * 30, hy - 30 + k * 60]], 0.6), '#bfe8ff', 4); ctx.restore(); }
  if (p.extra) p.extra(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------- PIP, cucciolo di nuvola
/** p: { cry (0..1), happy, look, blink } */
export function pip(ctx, x, y, s, t, p = {}) {
  const cry = p.cry ?? 1, b = Math.sin(t * 2.4) * 6;
  ctx.save(); ctx.translate(x, y + b); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,10,40,0.18)'; ctx.fill(ellipse(0, 130 - b, 100, 16));
  const body = fluffy(0, 0, 140, 100, 11, 0.16, t * 0.3);
  tone(ctx, body, '#a9bde0', '#8499c4', 16, 10, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill(ellipse(-50, -50, 46, 20, -0.3));
  // zampette
  for (const q of [-1, 1]) tone(ctx, ellipse(q * 50, 96, 26, 18), '#a9bde0', '#8499c4', 0, -4, 5);
  const lk = p.look || [0, 0], bl = clamp(p.blink || 0);
  for (const q of [-1, 1]) {
    const ex = q * 46 + lk[0] * 6, ey = 0 + lk[1] * 5;
    if (bl > 0.8) curve(ctx, ex - 16, ey, ex, ey + 8, ex + 16, ey, 5);
    else { flat(ctx, ellipse(ex, ey, 26, 30 * (1 - bl)), '#1e2a4a', 5); ctx.fillStyle = '#fff'; ctx.fill(circle(ex - 9, ey - 12, 9)); ctx.fill(circle(ex + 8, ey + 8, 4)); ctx.fillStyle = 'rgba(160,220,255,0.6)'; ctx.fill(ellipse(ex, ey + 22, 18, 8)); }
    if (cry > 0) { ctx.save(); ctx.translate(q * 46, -40); ctx.rotate(q * 0.3); tone(ctx, rrect(-20, -5, 40, 10, 5), '#6a7ea8', '#56688e', 0, 0, 4); ctx.restore(); }
  }
  ctx.fillStyle = 'rgba(255,140,170,0.5)'; for (const q of [-1, 1]) ctx.fill(ellipse(q * 86, 30, 18, 10));
  if (p.happy) curve(ctx, -16, 38, 0, 52, 16, 38, 5); else curve(ctx, -14, 46, 0, 36, 14, 46, 5);
  // lacrime di pioggia
  if (cry > 0) for (let i = 0; i < 4; i++) { const q = i % 2 ? 1 : -1, k = (t * 0.9 + i * 0.27) % 1; ctx.save(); ctx.globalAlpha = cry * (k < 0.85 ? 1 : (1 - k) / 0.15); flat(ctx, blob([[q * 60, 24 + k * 150], [q * 70, 44 + k * 150], [q * 60, 52 + k * 150], [q * 50, 44 + k * 150]], 0.6), '#8fd4ff', 4, '#3f86b8'); ctx.restore(); }
  ctx.restore();
}

// ---------------------------------------------------------------- PORTE MAGICHE
/** porta ad arco con base in (x, y), larghezza 360·s, altezza 560·s.
 *  o: { style: 'wood'|'gold'|'silver', draw (0..1 tracciato luminoso), open (0..1), inner(ctx,w,h) dentro l'apertura, light } */
export function magicDoor(ctx, x, y, s, t, o = {}) {
  const w = 360, h = 560, dr = o.draw ?? 1, op = o.open || 0, st = o.style || 'wood';
  const col = { wood: ['#5a3a2a', '#3e2618', '#ffd27a'], gold: ['#ffcf4a', '#e0a020', '#fff3b0'], silver: ['#bfe4ff', '#8fb8e0', '#ffffff'] }[st];
  const arch = new Path2D(); arch.moveTo(-w / 2, 0); arch.lineTo(-w / 2, -h + w / 2); arch.arc(0, -h + w / 2, w / 2, Math.PI, 0); arch.lineTo(w / 2, 0); arch.closePath();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (dr < 1) {
    // il contorno si disegna come una linea di luce
    const L = 2 * (h - w / 2) + Math.PI * w / 2 + w;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash([L * dr, L]); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(255,240,190,0.5)'; ctx.stroke(arch); ctx.lineWidth = 10; ctx.strokeStyle = '#fffbe8'; ctx.stroke(arch); ctx.restore();
    ctx.restore(); return;
  }
  glow(ctx, 0, -h / 2, h * 0.9, st === 'silver' ? 'rgba(170,220,255,0.6)' : 'rgba(255,220,130,0.6)', o.light ?? 0.6);
  // cornice
  ctx.save(); ctx.lineWidth = 44; ctx.strokeStyle = st === 'wood' ? '#9a8a7a' : col[1]; ctx.stroke(arch); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.save(); ctx.scale(1.12, 1.04); ctx.stroke(arch); ctx.restore(); ctx.restore();
  // apertura: luce o interno
  ctx.save(); ctx.clip(arch);
  ctx.fillStyle = st === 'silver' ? '#eaf7ff' : '#fffbea'; ctx.fillRect(-w, -h - 20, w * 2, h + 40);
  if (o.inner) o.inner(ctx, w, h);
  // anta che si apre (cerniera a sinistra)
  if (op < 1) {
    ctx.save(); ctx.translate(-w / 2, 0); ctx.scale(1 - op * 0.88, 1); ctx.translate(w / 2, 0);
    tone(ctx, arch, col[0], col[1], 22, 0, 6);
    for (let i = 0; i < 3; i++) { ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.moveTo(-w / 2 + (i + 1) * w / 4, -h + 60); ctx.lineTo(-w / 2 + (i + 1) * w / 4, 0); ctx.stroke(); }
    const R = rng(st.length * 7);
    for (let i = 0; i < 9; i++) { const sx = (R() - 0.5) * w * 0.7, sy = -60 - R() * (h - 140), r = 10 + R() * 12; flat(ctx, starPath(sx, sy, r), col[2], 3, st === 'wood' ? '#2a160c' : OUT); }
    flat(ctx, circle(w / 2 - 50, -h * 0.42, 16), st === 'wood' ? '#ffc93c' : '#ffffff', 4);
    flat(ctx, starPath(w / 2 - 50, -h * 0.42 + 44, 12), '#2a1a12', 3);
    ctx.restore();
  }
  ctx.restore();
  if (op > 0) for (let i = 0; i < 16; i++) { const k = (t * 0.5 + i / 16) % 1, a = -Math.PI / 2 + (i / 16 - 0.5) * 2.6; sparkle(ctx, Math.cos(a) * k * 420, -h * 0.45 + Math.sin(a) * k * 300 + k * 120, 12 + (i % 3) * 5, '#ffe27a', op * Math.sin(k * Math.PI)); }
  ctx.restore();
}

// ---------------------------------------------------------------- muro di casa (per la porta magica)
export function houseWall(ctx, t, o = {}) {
  const n = o.n ?? 0.6;
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, mix('#f7d6b0', '#9a7ab8', n)], [1, mix('#eac096', '#7a5a98', n)]]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  const R = rng(17);
  for (let i = 0; i < 40; i++) { const bx = X0 + R() * (X1 - X0), by = Y0 + R() * 1500; ctx.fillStyle = 'rgba(140,90,60,0.12)'; ctx.fill(rrect(bx, by, 70 + R() * 40, 30, 10)); }
  // finestrella con vaso di fiori
  const wx = o.winX ?? 880;
  tone(ctx, rrect(wx - 110, 380, 220, 260, 24), mix('#7fb8e8', '#2a3a7a', n), mix('#5a98d0', '#1a2a5a', n), 0, 0, 6);
  line(ctx, [[wx, 380], [wx, 640]], 8, '#fff'); line(ctx, [[wx - 110, 510], [wx + 110, 510]], 8, '#fff');
  tone(ctx, rrect(wx - 140, 640, 280, 50, 14), '#c86a4a', '#a8503a', 0, -6, 6);
  for (let i = 0; i < 5; i++) { flat(ctx, circle(wx - 100 + i * 50, 628, 20), ['#ff8fb1', '#ffd84a', '#ff6b6b', '#ffa94d', '#a77bff'][i], 4); }
  // marciapiede
  ctx.fillStyle = mix('#c9a888', '#5a4a80', n); ctx.fillRect(X0, 1540, X1 - X0, Y1 - 1540);
  tone(ctx, rrect(X0, 1520, X1 - X0, 40, 0), mix('#e0c4a4', '#7a6aa0', n), mix('#c0a080', '#5a4a80', n), 0, -6, 0);
  glow(ctx, 540, 900, 1100, 'rgba(255,170,120,0.18)', 1 - n * 0.5);
}

// ---------------------------------------------------------------- la PORTA D'ALBA (sulla collina, dietro la piazza)
export function portaAlba(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, ellipse(0, 20, 420, 90), '#8fbf7a', '#6a9a5a', 0, -10, 6);
  const arch = new Path2D(); arch.moveTo(-170, 0); arch.lineTo(-170, -300); arch.arc(0, -300, 170, Math.PI, 0); arch.lineTo(170, 0); arch.closePath();
  ctx.save(); ctx.lineWidth = 60; ctx.strokeStyle = '#e8c87a'; ctx.stroke(arch); ctx.restore(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(arch);
  tone(ctx, arch, '#ffd76a', '#e0a83a', 18, 0, 6);
  // serratura a forma di sole (vuota)
  for (let i = 0; i < 10; i++) { ctx.save(); ctx.translate(0, -260); ctx.rotate(i / 10 * TAU); flat(ctx, blob([[-10, -50], [0, -82], [10, -50]], 0.2), '#fff1b0', 4); ctx.restore(); }
  flat(ctx, circle(0, -260, 46), '#fff1b0', 5); flat(ctx, rrect(-12, -280, 24, 60, 10), '#3a2a22', 4);
  if (o.empty) { glow(ctx, 0, -260, 130, 'rgba(255,120,140,0.6)', 0.4 + 0.3 * Math.sin(t * 4)); }
  ctx.restore();
}

// ---------------------------------------------------------------- la STANZA DELLE COSE PERDUTE
function sock(ctx, c) { tone(ctx, blob([[-22, -70], [22, -70], [24, 10], [60, 30], [56, 60], [-10, 56], [-26, 20]], 0.4), c, mix(c, '#000000', 0.2), 0, 0, 5); line(ctx, [[-22, -50], [22, -50]], 6, '#fff'); }
function umbrella(ctx, c) { tone(ctx, blob([[-90, 0], [-70, -50], [0, -78], [70, -50], [90, 0], [60, -10], [30, 0], [0, -10], [-30, 0], [-60, -10]], 0.5), c, mix(c, '#000000', 0.2), 0, 0, 5); line(ctx, [[0, -6], [0, 90]], 7); curve(ctx, 0, 90, 14, 110, 26, 90, 7); }
function teddy(ctx) { for (const q of [-1, 1]) tone(ctx, circle(q * 34, -76, 18), '#c98a5a', '#a86a3a', 0, 0, 5); tone(ctx, ellipse(0, 20, 50, 56), '#c98a5a', '#a86a3a', 0, 0, 5); tone(ctx, circle(0, -50, 44), '#c98a5a', '#a86a3a', 0, 0, 5); ctx.fillStyle = OUT; for (const q of [-1, 1]) ctx.fill(circle(q * 15, -56, 5)); flat(ctx, ellipse(0, -38, 14, 10), '#f0d0b0', 3); }
function ball(ctx) { tone(ctx, circle(0, 0, 50), '#ff6b6b', '#d84f50', 0, 0, 5); ctx.save(); ctx.clip(circle(0, 0, 50)); ctx.fillStyle = '#fff'; ctx.fillRect(-60, -10, 120, 20); ctx.restore(); }
function letter(ctx) { tone(ctx, rrect(-60, -40, 120, 80, 8), '#fff8ea', '#e8dcc6', 0, 0, 5); line(ctx, [[-60, -40], [0, 6], [60, -40]], 5); flat(ctx, circle(0, 6, 12), '#e0484a', 3); }
function lantern(ctx, t) { glow(ctx, 0, 0, 120, 'rgba(255,210,120,0.8)', 0.7 + 0.3 * Math.sin(t * 3)); tone(ctx, rrect(-34, -50, 68, 100, 16), '#ffe9a0', '#f0c860', 0, 0, 5); tone(ctx, rrect(-42, -64, 84, 18, 8), '#6d4129', '#4a2a1a', 0, 0, 4); tone(ctx, rrect(-42, 46, 84, 18, 8), '#6d4129', '#4a2a1a', 0, 0, 4); curve(ctx, -20, -64, 0, -100, 20, -64, 5); }
function boat(ctx) { tone(ctx, blob([[-70, 0], [70, 0], [50, 36], [-50, 36]], 0.2), '#5ab8ff', '#3a98df', 0, 0, 5); line(ctx, [[0, 0], [0, -90]], 6); tone(ctx, blob([[4, -88], [60, -16], [4, -16]], 0.1), '#ffffff', '#e0e0f0', 0, 0, 4); }
function mitten(ctx, c) { tone(ctx, blob([[-36, 50], [-40, -30], [-10, -60], [30, -40], [36, 50]], 0.5), c, mix(c, '#000000', 0.2), 0, 0, 5); tone(ctx, ellipse(-46, -6, 16, 28, -0.4), c, mix(c, '#000000', 0.2), 0, 0, 4); tone(ctx, rrect(-40, 40, 80, 22, 8), '#ffffff', '#e0e0f0', 0, 0, 4); }
const LOST = [(c, t) => sock(c, '#ff8fb1'), (c, t) => umbrella(c, '#a77bff'), (c) => teddy(c), (c) => ball(c), (c) => letter(c), (c, t) => lantern(c, t), (c) => boat(c), (c) => mitten(c, '#6ad88a'), (c, t) => sock(c, '#5ab8ff'), (c, t) => umbrella(c, '#ffa94d'), (c) => letter(c), (c, t) => lantern(c, t)];
/** o: { px (parallasse), dim, doors: false } */
export function lostRoom(ctx, t, o = {}) {
  const px = o.px || 0;
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#130c3a'], [0.5, '#2a1a6a'], [1, '#3b2080']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  glow(ctx, 540, 1000, 1100, 'rgba(120,90,255,0.25)');
  // archi lontani
  ctx.save(); ctx.globalAlpha = 0.35;
  for (let i = -2; i < 4; i++) { const ax = 540 + i * 420 - px * 120; ctx.lineWidth = 30; ctx.strokeStyle = '#5a4aa8'; ctx.beginPath(); ctx.moveTo(ax - 160, 1500); ctx.lineTo(ax - 160, 700); ctx.arc(ax, 700, 160, Math.PI, 0); ctx.lineTo(ax + 160, 1500); ctx.stroke(); }
  ctx.restore();
  // pavimento lucido
  ctx.fillStyle = vgrad(ctx, 1500, Y1, [[0, '#2a1a6a'], [1, '#1a1048']]); ctx.fillRect(X0, 1500, X1 - X0, Y1 - 1500);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 8; i++) ctx.fillRect(X0, 1520 + i * i * 12, X1 - X0, 3);
  // polvere dorata
  const R0 = rng(41); for (let i = 0; i < 70; i++) { const x = X0 + ((R0() * (X1 - X0) - px * 200 * (0.5 + R0())) % (X1 - X0) + (X1 - X0)) % (X1 - X0), y = Y0 + ((R0() * 1800 - t * 20 * (0.5 + R0())) % 1800 + 1800) % 1800; ctx.fillStyle = `rgba(255,224,140,${0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`; ctx.fill(circle(x, y, 2 + (i % 3) * 1.5)); }
  // cose perdute che fluttuano (due strati di parallasse)
  const R = rng(23);
  for (let layer = 0; layer < 2; layer++) {
    const sc = layer ? 1.0 : 0.6, pp = layer ? 520 : 220;
    for (let i = 0; i < (layer ? 9 : 12); i++) {
      const x = X0 + 60 + R() * (X1 - X0 - 120) - px * pp, y = 300 + R() * 1100 + Math.sin(t * 0.8 + i * 1.7) * 26, rot = Math.sin(t * 0.5 + i) * 0.3 + R() * 0.6 - 0.3;
      if (o.clearCenter && layer && Math.abs(x - 540) < 260 && y > 700) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc * (o.itemScale || 1), sc * (o.itemScale || 1)); if (!layer) ctx.globalAlpha = 0.6;
      LOST[(i + layer * 5) % LOST.length](ctx, t); ctx.restore();
    }
  }
  if (o.dim) { ctx.fillStyle = `rgba(10,5,30,${o.dim})`; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
}
export const lostItem = (ctx, i, x, y, s, t, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); LOST[i % LOST.length](ctx, t); ctx.restore(); };

// ---------------------------------------------------------------- candeline (Chiave del Fuoco Gentile)
export function candles(ctx, x, y, s, t, lit = [1, 1, 1]) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, rrect(-200, 0, 400, 40, 14), '#a86a4a', '#86503a', 0, -6, 6);
  [-120, 0, 120].forEach((cx, i) => {
    const hgt = [130, 170, 110][i];
    tone(ctx, rrect(cx - 26, -hgt, 52, hgt, 10), ['#fff2d8', '#ffd0e0', '#d8f0ff'][i], '#e0d0c0', 0, -6, 5); line(ctx, [[cx, -hgt], [cx, -hgt - 18]], 4);
    const k = lit[i] || 0;
    if (k > 0) { glow(ctx, cx, -hgt - 40, 90, 'rgba(255,190,90,0.9)', k); ctx.save(); ctx.translate(cx, -hgt - 18); ctx.scale(k * (1 + 0.08 * Math.sin(t * 14 + i)), k); tone(ctx, blob([[0, -56], [18, -16], [12, 4], [-12, 4], [-18, -16]], 0.6), '#ffb347', '#ff8a2a', 0, 0, 4); flat(ctx, blob([[0, -30], [8, -6], [-8, -6]], 0.6), '#fff3b0', 0); ctx.restore(); }
  });
  ctx.restore();
}
