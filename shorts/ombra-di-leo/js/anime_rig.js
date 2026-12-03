// Rig di personaggi in STILE ANIME (proporzioni da ragazzo ~6,5 teste, occhi anime con riflessi, capelli a punte, ombre nette a due toni).
// Disegnati interamente col codice: scheletro con angoli (anca, ginocchia, spalle, gomiti, testa) → posa interpolabile, corsa, bocca che parla.
// Coordinate: piedi in (0,0), y verso il basso, altezza del personaggio ≈ 1000 unità a scala 1.
import { TAU, clamp, lerp, tone, toneU, flat, ellipse, circle, rrect, blob, line, curve, glow } from './draw.js';

export const INK = '#1b1222';
export const PALS = {
  // stessi colori della serie: felpa gialla, jeans blu, capelli neri a punte, occhi castani
  leo: { skin: '#ffdcc2', skinS: '#efb08f', hair: '#26222e', hairS: '#121018', hairH: '#56607f', hood: '#ffc93a', hoodS: '#f09e26', hoodD: '#c97618', jeans: '#3f63b8', jeansS: '#2f4b8f', shoe: '#f8f6fc', shoeS: '#c9c6d8', sole: '#c9cfe0', iris: '#a0602e', irisD: '#3a1a0a', style: 'leo' },
  kidA: { skin: '#f6cfb0', skinS: '#dda57f', hair: '#7a4a2a', hairS: '#55301a', hairH: '#b07a4f', hood: '#5a6fd8', hoodS: '#3f52b0', hoodD: '#2e3d8a', jeans: '#3a3550', jeansS: '#29253a', shoe: '#5a3424', shoeS: '#3e2418', sole: '#2a1a10', iris: '#4a7a3a', irisD: '#1a2a10', style: 'short' },
  kidB: { skin: '#ffe0c8', skinS: '#f0b898', hair: '#e0703a', hairS: '#b24c1c', hairH: '#ffa870', hood: '#d84a6a', hoodS: '#b03050', hoodD: '#8a2038', jeans: '#3a3550', jeansS: '#29253a', shoe: '#5a3424', shoeS: '#3e2418', sole: '#2a1a10', iris: '#3a6ab0', irisD: '#10204a', style: 'long' },
  kidC: { skin: '#c98e63', skinS: '#a86f48', hair: '#1f1a26', hairS: '#0e0c14', hairH: '#4a4560', hood: '#4cae78', hoodS: '#328a5a', hoodD: '#246a44', jeans: '#3a3550', jeansS: '#29253a', shoe: '#5a3424', shoeS: '#3e2418', sole: '#2a1a10', iris: '#5a3420', irisD: '#1a0a04', style: 'short' },
};

// ---------------------------------------------------------------- pose
// Angoli degli arti in radianti: 0 = verso il basso, positivo = verso destra dello schermo. Avambraccio/stinco: piega relativa.
// A = arto a sinistra dello schermo, B = a destra.
export const BASE = { hx: 0, drop: 0, lean: 0, thA: -0.05, knA: 0, thB: 0.05, knB: 0, uaA: -0.16, faA: 0.12, uaB: 0.16, faB: -0.12, hA: 'relax', hB: 'relax', reachA: 0, reachB: 0, tilt: 0, turn: 0, gx: 0, gy: 0, behindA: 0, behindB: 0 };
export const POSES = {
  stand: {},
  scared: { drop: 30, lean: -0.05, thA: -0.16, knA: 0.22, thB: 0.16, knB: -0.22, uaA: -0.55, faA: 2.75, uaB: 0.55, faB: -2.75, hA: 'open', hB: 'open', tilt: 0.04, gy: -0.2 },
  guard: { drop: 40, thA: -0.22, knA: 0.3, thB: 0.22, knB: -0.3, uaA: -0.35, faA: 2.6, uaB: 0.35, faB: -2.6, hA: 'fist', hB: 'fist' },
  fists: { drop: 22, thA: -0.2, knA: 0.18, thB: 0.2, knB: -0.18, uaA: -0.28, faA: 0.5, uaB: 0.28, faB: -0.5, hA: 'fist', hB: 'fist', tilt: 0.02 },
  reach: { drop: 30, lean: 0.04, thA: -0.24, knA: 0.25, thB: 0.18, knB: -0.1, uaA: -0.95, faA: -0.2, hA: 'palm', reachA: 1, uaB: 0.35, faB: -0.9, hB: 'fist' },
  touch: { lean: 0.06, uaB: -0.55, faB: -0.35, hB: 'open', tilt: 0.12, gy: 0.5 },
  thinking: { uaB: 0.3, faB: -2.75, hB: 'relax', tilt: -0.1, gx: -0.4, gy: -0.4 },
  sky: { drop: 25, thA: -0.2, knA: 0.15, thB: 0.2, knB: -0.15, uaB: 2.75, faB: 0.15, hB: 'open', uaA: -0.4, faA: 0.4, hA: 'fist', tilt: -0.05, gy: -1 },
  slump: { drop: 10, lean: 0.02, uaA: -0.08, faA: 0.05, uaB: 0.08, faB: -0.05, tilt: 0.16, gy: 0.9 },
  power: { drop: 35, thA: -0.26, knA: 0.25, thB: 0.26, knB: -0.25, uaA: -0.7, faA: 0.4, uaB: 0.7, faB: -0.4, hA: 'fist', hB: 'fist', tilt: -0.03, gy: -0.4 },
  point: { uaB: -2.1, faB: -0.1, hB: 'point', uaA: -0.16, faA: 0.12 },
  laugh: { lean: -0.05, uaA: -0.3, faA: 2.0, hA: 'fist', uaB: 0.3, faB: -1.9, hB: 'relax', tilt: -0.12 },
};
export function pose(name, over = {}) { return { ...BASE, ...(POSES[name] || {}), ...over }; }
export function mixPose(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[key] ?? BASE[key], vb = b[key] ?? BASE[key];
    o[key] = (typeof va === 'number' && typeof vb === 'number') ? lerp(va, vb, k) : (k < 0.5 ? va : vb);
  }
  return o;
}
/** ciclo di corsa (ph in cicli), vista di tre quarti */
export function runPose(ph, over = {}) {
  const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU);
  return { ...BASE, drop: 18 + Math.abs(c) * 22, lean: 0.14, thA: 0.65 * s, knA: -(0.25 + 0.95 * Math.max(0, -c)), thB: -0.65 * s, knB: -(0.25 + 0.95 * Math.max(0, c)),
    uaA: -0.75 * s, faA: 1.5, uaB: 0.75 * s, faB: 1.5, hA: 'fist', hB: 'fist', behindA: 1, tilt: 0.04, turn: 0.55, gx: 0.6, ...over };
}

// ---------------------------------------------------------------- geometria
const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const dir = (a) => [Math.sin(a), Math.cos(a)];
function taper(ax, ay, bx, by, wa, wb) {
  const a = Math.atan2(by - ay, bx - ax), H = Math.PI / 2, ra = wa / 2, rb = wb / 2, p = new Path2D();
  p.moveTo(ax + Math.cos(a - H) * ra, ay + Math.sin(a - H) * ra);
  p.lineTo(bx + Math.cos(a - H) * rb, by + Math.sin(a - H) * rb);
  p.arc(bx, by, rb, a - H, a + H, false);
  p.lineTo(ax + Math.cos(a + H) * ra, ay + Math.sin(a + H) * ra);
  p.arc(ax, ay, ra, a + H, a + 3 * H, false);
  p.closePath(); return p;
}
function joinPaths(...ps) { const p = new Path2D(); for (const q of ps) p.addPath(q); return p; }

// ---------------------------------------------------------------- mani
/** kind: relax | fist | open | point | palm (aperta verso la camera) */
function hand(ctx, x, y, a, kind, P, k = 1, lw = 5) {
  ctx.save(); ctx.translate(x, y);
  if (kind === 'palm') {
    ctx.scale(k, k);
    const sp = [-0.62, -0.22, 0.14, 0.5];
    for (let i = 0; i < 4; i++) { const an = sp[i], L = [62, 74, 70, 56][i]; const [dx, dy] = [Math.sin(an), -Math.cos(an)]; toneU(ctx, taper(dx * 18, dy * 18 - 6, dx * L, dy * L - 6, 21, 16), P.skin, P.skinS, 2, 3, lw * 0.9, INK); }
    toneU(ctx, taper(-24, 14, -62, -4, 22, 17), P.skin, P.skinS, 2, 3, lw * 0.9, INK);
    tone(ctx, ellipse(0, 8, 36, 34), P.skin, P.skinS, 3, 5, lw, INK);
    ctx.globalAlpha = 0.5; curve(ctx, -20, -2, 0, 14, 22, 2, 2.5, P.skinS); curve(ctx, -16, 22, 4, 16, 18, 30, 2.5, P.skinS); ctx.globalAlpha = 1;
    ctx.restore(); return;
  }
  ctx.rotate(-a);
  if (kind === 'fist') {
    tone(ctx, rrect(-28, -4, 56, 54, 20), P.skin, P.skinS, 6, 4, lw, INK);
    for (let i = 0; i < 3; i++) line(ctx, [[-14 + i * 14, 34], [-14 + i * 14, 48]], 2.5, P.skinS);
    tone(ctx, ellipse(-18, 18, 13, 18, 0.3), P.skin, P.skinS, 2, 2, lw * 0.8, INK);
  } else if (kind === 'open' || kind === 'point') {
    const sp = kind === 'point' ? [0] : [-0.32, -0.1, 0.12, 0.34], L = kind === 'point' ? [92] : [80, 90, 86, 72];
    for (let i = 0; i < sp.length; i++) { const [dx, dy] = dir(sp[i]); toneU(ctx, taper(dx * 30, 30 + dy * 10, dx * L[i], dy * L[i] + 6, 17, 13), P.skin, P.skinS, 2, 2, lw * 0.85, INK); }
    if (kind === 'point') tone(ctx, rrect(-22, 30, 40, 34, 14), P.skin, P.skinS, 4, 3, lw * 0.85, INK);
    toneU(ctx, taper(-18, 14, -42, 42, 18, 14), P.skin, P.skinS, 2, 2, lw * 0.85, INK);
    tone(ctx, ellipse(0, 28, 26, 30), P.skin, P.skinS, 4, 3, lw, INK);
  } else {
    tone(ctx, blob([[-22, -2], [22, -2], [26, 34], [16, 62], [-8, 64], [-24, 40]], 0.6), P.skin, P.skinS, 5, 3, lw, INK);
    toneU(ctx, taper(-20, 12, -30, 40, 16, 13), P.skin, P.skinS, 1, 1, lw * 0.8, INK);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- testa
const EXPR = {
  neutral: { bi: 0, bo: 0, lid: 0, iris: 1, m: 'line' },
  sad: { bi: -14, bo: 6, lid: -0.6, iris: 1, m: 'frown', shine: 1 },
  plead: { bi: -16, bo: 4, lid: -0.3, iris: 1.05, m: 'small', shine: 1 },
  shock: { bi: -18, bo: -12, lid: 0, iris: 0.62, m: 'o' },
  scared: { bi: -20, bo: 0, lid: 0, iris: 0.5, m: 'wobble', tremble: 1, sweat: 1 },
  angry: { bi: 14, bo: -6, lid: 0.7, iris: 0.9, m: 'shout' },
  determined: { bi: 12, bo: -4, lid: 0.45, iris: 0.95, m: 'set' },
  confused: { bi: 0, bo: 0, lid: 0, iris: 0.9, m: 'wavy', browSplit: 1 },
  happy: { bi: -6, bo: 0, lid: 0, iris: 1, m: 'smile', closed: 1 },
  smile: { bi: -4, bo: 0, lid: 0, iris: 1, m: 'smile' },
  laugh: { bi: -8, bo: 2, lid: 0, iris: 1, m: 'laugh', closed: 1 },
  smug: { bi: 6, bo: -6, lid: 0.4, iris: 1, m: 'smirk' },
};

function eye(ctx, P, ex, ey, s, wf, E, f, t) {
  const ew = 31 * wf, eh = 35, bl = clamp(f.blink || 0);
  ctx.save(); ctx.translate(ex, ey); ctx.scale(s, 1);
  if (E.closed || bl > 0.85) {
    // occhio chiuso: ^ ^ (felice) oppure linea (palpebra)
    ctx.beginPath(); if (E.closed) { ctx.moveTo(-ew, 6); ctx.quadraticCurveTo(0, -22, ew, 4); } else { ctx.moveTo(-ew, 2); ctx.quadraticCurveTo(0, 12, ew, 0); }
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); return;
  }
  ctx.scale(1, 1 - bl * 0.9);
  const sc = new Path2D(); sc.moveTo(-ew, 8); sc.bezierCurveTo(-ew * 0.7, -eh * 0.95, ew * 0.5, -eh * 1.05, ew, -6); sc.bezierCurveTo(ew * 0.9, eh * 0.75, -ew * 0.6, eh * 0.85, -ew, 8); sc.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill(sc);
  ctx.save(); ctx.clip(sc);
  const tr = E.tremble ? Math.sin(t * 47) * 2.2 : 0;
  const ix = (f.gx || 0) * ew * 0.42 * s + tr, iy = 5 + (f.gy || 0) * 9, irs = E.iris * (f.irisK ?? 1);
  const irx = 18 * irs * Math.max(0.7, wf), iry = 27 * irs;
  const ig = ctx.createLinearGradient(0, iy - iry, 0, iy + iry); ig.addColorStop(0, f.eyeCol ? f.eyeCol[1] : P.irisD); ig.addColorStop(0.55, f.eyeCol ? f.eyeCol[0] : P.iris); ig.addColorStop(1, f.eyeCol ? '#ffffff' : '#e3a46a');
  ctx.fillStyle = ig; ctx.fill(ellipse(ix, iy, irx, iry));
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(ellipse(ix, iy, irx, iry));
  ctx.fillStyle = INK; ctx.fill(ellipse(ix, iy + 1, irx * 0.42, iry * 0.42));
  // ombra della palpebra sull'occhio
  ctx.fillStyle = 'rgba(80,60,120,0.25)'; ctx.fill(ellipse(0, -eh * 0.75, ew * 1.3, eh * 0.45));
  // riflessi anime
  ctx.fillStyle = '#ffffff'; ctx.fill(ellipse(ix - irx * 0.35 * s, iy - iry * 0.42, irx * 0.42, iry * 0.3, -0.4));
  ctx.fill(circle(ix + irx * 0.4 * s, iy + iry * 0.45, Math.max(2, irx * 0.16)));
  if (E.shine) { ctx.globalAlpha = 0.85; ctx.fill(circle(ix + irx * 0.1 * s, iy - iry * 0.05, irx * 0.18)); ctx.globalAlpha = 1; }
  // palpebra (rabbia/tristezza): taglio diagonale
  if (E.lid) {
    const L = E.lid, y0 = L > 0 ? -eh * (1 - 0.75 * L) : -eh * 1.15, y1 = L > 0 ? -eh * 1.15 : -eh * (1 + 0.75 * L);
    const lp = new Path2D(); lp.moveTo(-ew - 4, -eh * 2); lp.lineTo(ew + 4, -eh * 2); lp.lineTo(ew + 4, y1); lp.lineTo(-ew - 4, y0); lp.closePath();
    ctx.fillStyle = P.skin; ctx.fill(lp); ctx.beginPath(); ctx.moveTo(-ew - 4, y0); ctx.lineTo(ew + 4, y1); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  }
  ctx.restore();
  // ciglia superiori spesse + codina esterna, palpebra inferiore sottile
  ctx.beginPath(); ctx.moveTo(-ew, 8); ctx.bezierCurveTo(-ew * 0.7, -eh * 0.95, ew * 0.5, -eh * 1.05, ew, -6); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ew * 0.75, -eh * 0.55); ctx.lineTo(ew + 12, -eh * 0.62); ctx.lineTo(ew, -2); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-ew * 0.4, eh * 0.62); ctx.quadraticCurveTo(ew * 0.3, eh * 0.75, ew * 0.85, eh * 0.2); ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
function mouthShape(ctx, P, mx, my, kind, m, t) {
  ctx.save(); ctx.translate(mx, my); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const dark = '#4a1324', tongue = '#e2667a';
  const open = (w, h, teeth, up = 0) => {
    const p = new Path2D(); p.moveTo(-w, -2 - up); p.quadraticCurveTo(0, 4 - up * 2, w, -2 - up); p.quadraticCurveTo(w * 0.6, h, 0, h); p.quadraticCurveTo(-w * 0.6, h, -w, -2 - up); p.closePath();
    ctx.fillStyle = dark; ctx.fill(p); ctx.save(); ctx.clip(p);
    ctx.fillStyle = tongue; ctx.fill(ellipse(0, h + 2, w * 0.6, h * 0.42));
    if (teeth) { ctx.fillStyle = '#fff'; ctx.fillRect(-w, -10, w * 2, 6 + h * 0.18); }
    ctx.restore(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke(p);
  };
  if (kind === 'shout') open(30 + m * 8, 30 + m * 26, true, 4);
  else if (kind === 'laugh') open(30, 32 + m * 10, true, 6);
  else if (m > 0.12 && (kind === 'wobble' || kind === 'o' || kind === 'frown')) {
    const w = 12 + m * 7, h = 7 + m * 18 + Math.sin(t * 40) * (kind === 'wobble' ? 1.5 : 0), q = ellipse(0, 8, w, h);
    ctx.fillStyle = dark; ctx.fill(q); ctx.save(); ctx.clip(q); ctx.fillStyle = tongue; ctx.fill(ellipse(0, 8 + h, w * 0.7, h * 0.5)); ctx.restore(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke(q);
  }
  else if (m > 0.12) open(15 + m * 10, 6 + m * 28, m > 0.45);
  else if (kind === 'smile') { curve(ctx, -22, -6, 0, 12, 22, -6, 4.5, INK); }
  else if (kind === 'smirk') { curve(ctx, -16, 2, 4, 6, 20, -8, 4.5, INK); }
  else if (kind === 'frown') { curve(ctx, -16, 6, 0, -6, 16, 6, 4.5, INK); }
  else if (kind === 'o') { ctx.fillStyle = dark; ctx.fill(ellipse(0, 4, 10, 13)); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(ellipse(0, 4, 10, 13)); }
  else if (kind === 'wobble') { ctx.beginPath(); ctx.moveTo(-20, 4); for (let i = 1; i <= 8; i++) ctx.lineTo(-20 + i * 5, 4 + (i % 2 ? -4 : 3) + Math.sin(t * 30) * 1); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (kind === 'wavy') { ctx.beginPath(); ctx.moveTo(-16, 2); ctx.quadraticCurveTo(-8, -4, 0, 2); ctx.quadraticCurveTo(8, 8, 16, 0); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (kind === 'set') { line(ctx, [[-16, 0], [16, -2]], 5, INK); }
  else if (kind === 'small') { curve(ctx, -9, 0, 0, 3, 9, 0, 4, INK); }
  else line(ctx, [[-13, 0], [13, 0]], 4.5, INK);
  ctx.restore();
}
function hairLeo(turn, t, wind) {
  // massa posteriore con le punte (tre grandi in alto: firma di Leo)
  const S = [[-28, 104], [-14, 150], [0, 116], [14, 175], [28, 122], [44, 190], [58, 128], [74, 215], [88, 132], [104, 222], [118, 130], [134, 200], [148, 122], [162, 176], [176, 114], [192, 150], [206, 104], [214, 110]];
  return S.map(([a, r], i) => { const big = r > 140; const an = (a + (big ? Math.sin(t * 3.1 + i) * 2 + wind * 6 : 0)) * Math.PI / 180; return [Math.cos(an) * r + turn * 10, -26 - Math.sin(an) * r]; });
}
function bangs(turn, style) {
  const o = turn * 22;
  if (style === 'long' || style === 'short') {
    return [[-104, 30], [-108, -60], [-70, -118], [0, -132], [70, -118], [108, -60], [104, 30], [86, -10 + 0], [70, -26], [40 + o, -20], [20 + o, -34], [0 + o, -16], [-22 + o, -34], [-44 + o, -18], [-72, -28], [-90, -6]];
  }
  return [[-104, 26], [-108, -62], [-70, -122], [0, -136], [70, -122], [108, -62], [102, 22], [88, -24], [76 + o * 0.4, 2], [60 + o, -44], [44 + o, 6], [24 + o, -46], [6 + o, 10], [-14 + o, -48], [-32 + o, 4], [-52 + o, -44], [-68 + o * 0.5, -2], [-82, -34], [-96, 10]];
}
/** testa anime: origine al centro della testa. f: { expr, mouth, blink, gx, gy, turn, sweat, tears, eyeCol, irisK, back } */
export function headA(ctx, P, f, t, lw = 5) {
  const E = { ...EXPR.neutral, ...(EXPR[f.expr] || {}) }, turn = clamp(f.turn || 0, -1, 1), wind = f.wind || 0, style = P.style;
  // capelli dietro
  if (style === 'long') tone(ctx, blob([[-112, -40], [-120, 60], [-118, 170], [-60, 200], [60, 200], [118, 170], [120, 60], [112, -40], [0, -140]], 0.5), P.hair, P.hairS, 14, 0, lw, INK);
  const back = style === 'leo' ? blob(hairLeo(turn, t, wind), 0.12) : blob([[-108, 20], [-112, -60], [-70, -128], [0, -142], [70, -128], [112, -60], [108, 20]], 0.6);
  tone(ctx, back, P.hair, P.hairS, 14, 6, lw, INK);
  if (f.back) {
    for (const s of [-1, 1]) tone(ctx, ellipse(s * 92, 14, 15, 24), P.skin, P.skinS, s * 4, 0, lw, INK);
    tone(ctx, blob([[-100, 40], [-106, -40], [-70, -110], [0, -128], [70, -110], [106, -40], [100, 40], [60, 80], [0, 92], [-60, 80]], 0.5), P.hair, P.hairS, 16, -4, lw, INK);
    ctx.globalAlpha = 0.5; for (let i = -2; i <= 2; i++) curve(ctx, i * 30, -100, i * 36, -20, i * 26, 70, 3, P.hairH); ctx.globalAlpha = 1;
    return;
  }
  // orecchie
  for (const s of [-1, 1]) { const sx = s * 92 - turn * 14 * (s === Math.sign(turn) ? 1.4 : 0.6); tone(ctx, ellipse(sx, 16, 15, 24), P.skin, P.skinS, s * 4, 0, lw, INK); ctx.globalAlpha = 0.6; curve(ctx, sx - s * 4, 2, sx + s * 4, 16, sx - s * 2, 30, 2.5, P.skinS); ctx.globalAlpha = 1; }
  // viso (mento a punta)
  const fx = turn * 8;
  const face = blob([[-94, -40], [-82, -100], [-40, -128], [0, -134], [40, -128], [82, -100], [94, -40], [88 + fx * 0.3, 26], [62 + fx, 70], [24 + fx * 1.5, 100], [fx * 1.8, 106], [-24 + fx * 1.5, 100], [-62 + fx, 70], [-88 + fx * 0.3, 26]], 0.5);
  tone(ctx, face, P.skin, P.skinS, turn > 0 ? -14 : 14, 6, lw, INK);
  // ombra dei capelli sulla fronte
  ctx.save(); ctx.clip(face); ctx.fillStyle = P.skinS; ctx.fill(blob(bangs(turn, style).map(([x, y]) => [x + 6, y + 14]), 0.12)); ctx.restore();
  // occhi
  const ox = turn * 30;
  for (const s of [-1, 1]) { const wf = 1 - 0.32 * Math.max(0, s * turn); eye(ctx, P, ox + s * 42 * (1 - 0.15 * Math.abs(turn)) , 22, s, wf, E, f, t); }
  // sopracciglia
  for (const s of [-1, 1]) {
    const bx = ox + s * 42, split = E.browSplit ? (s < 0 ? -14 : 8) : 0, bi = E.bi + split, bo = E.bo + split;
    ctx.save(); ctx.translate(bx, -30); ctx.scale(s, 1);
    ctx.beginPath(); ctx.moveTo(-24, bi * 0.9); ctx.quadraticCurveTo(0, -8 + (bi + bo) * 0.4, 28, 4 + bo); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  }
  // naso
  ctx.save(); ctx.globalAlpha = 0.8; line(ctx, [[ox * 1.15 + 2, 46], [ox * 1.15 + 7, 60], [ox * 1.15 - 1, 62]], 3.5, P.skinS); ctx.restore();
  // guance
  if (f.blush) { ctx.save(); ctx.globalAlpha = 0.35 * f.blush; ctx.fillStyle = '#ff7a8a'; ctx.fill(ellipse(ox - 56, 56, 20, 10)); ctx.fill(ellipse(ox + 56, 56, 20, 10)); ctx.restore(); }
  mouthShape(ctx, P, ox * 1.05, 80, E.m, clamp(f.mouth || 0), t);
  // ciuffo davanti
  tone(ctx, blob(bangs(turn, style), 0.12), P.hair, P.hairS, 10, 4, lw, INK);
  ctx.save(); ctx.globalAlpha = 0.55; for (const [x0, y0, x1, y1] of [[-60, -100, -40, -50], [-10, -118, 4, -60], [40, -108, 52, -56]]) line(ctx, [[x0 + ox * 0.5, y0], [x1 + ox * 0.5, y1]], 5, P.hairH); ctx.restore();
  // gocce di sudore / lacrime
  if (E.sweat || f.sweat) { const k = f.sweat ?? 1; ctx.save(); ctx.globalAlpha = k; flat(ctx, blob([[112, -40], [124, -6], [112, 6], [100, -6]], 0.6), '#bfe8ff', 3.5, INK); ctx.restore(); }
  if (f.tears) for (const s of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.85 * f.tears; ctx.fillStyle = '#bfe8ff'; ctx.fill(ellipse(ox + s * 50, 50 + ((t * 40) % 30), 5, 9)); ctx.restore(); }
}

// ---------------------------------------------------------------- personaggio completo
/** po: posa (vedi BASE). f: viso. o: { t, back, pal, lw, glowEyes, shadow } */
export function drawHero(ctx, x, y, sc, po = {}, f = {}, o = {}) {
  const p = { ...BASE, ...po }, P = PALS[o.pal || 'leo'] || PALS.leo, t = o.t || 0, lw = o.lw ?? 5, back = !!o.back;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (o.flip ? -1 : 1), sc);
  const br = Math.sin(t * 2.4) * (o.breathe ?? 1);
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(10,5,25,0.3)'; ctx.fill(ellipse(p.hx * 0.5, 0, 170, 26)); }
  const H = [p.hx, -470 + p.drop];
  const T = (lx, ly) => { const [rx, ry] = rot(lx, ly, p.lean); return [H[0] + rx, H[1] + ry]; };
  const TH = 240, SH = 232, UA = 186, FA = 170;
  // gambe
  const leg = (side) => {
    const th = side < 0 ? p.thA : p.thB, kn = side < 0 ? p.knA : p.knB, [hx, hy] = T(side * 48, 6);
    const [d1x, d1y] = dir(th), kx = hx + d1x * TH, ky = hy + d1y * TH, [d2x, d2y] = dir(th + kn), ax = kx + d2x * SH, ay = ky + d2y * SH;
    toneU(ctx, joinPaths(taper(hx, hy, kx, ky, 96, 78), taper(kx, ky, ax, ay, 76, 62)), P.jeans, P.jeansS, side * -12 + 10, 0, lw, INK);
    ctx.save(); ctx.globalAlpha = 0.35; curve(ctx, kx - 18, ky - 6, kx, ky + 6, kx + 18, ky - 4, 3, P.jeansS); ctx.restore();
    // scarpa
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(clamp((th + kn) * 0.5, -0.6, 0.6));
    const sh = blob([[-36, -14], [34, -14], [side * 20 + 48, 10], [side * 26 + 40, 34], [-40, 34], [-46, 12]], 0.5);
    tone(ctx, sh, P.shoe, P.shoeS, 0, -10, lw, INK);
    flat(ctx, rrect(-46, 24, 92 + 4, 14, 7), P.sole, lw * 0.7, INK);
    ctx.restore();
  };
  const arm = (side) => {
    const ua = side < 0 ? p.uaA : p.uaB, fa = side < 0 ? p.faA : p.faB, reach = side < 0 ? p.reachA : p.reachB, hk = side < 0 ? p.hA : p.hB;
    const [sx, sy] = T(side * 106, -262 - br * 2);
    const ul = UA * (1 - 0.55 * reach), fl = FA * (1 - 0.65 * reach);
    const [d1x, d1y] = dir(ua), ex = sx + d1x * ul, ey = sy + d1y * ul, [d2x, d2y] = dir(ua + fa), wx = ex + d2x * fl, wy = ey + d2y * fl;
    toneU(ctx, joinPaths(taper(sx, sy, ex, ey, 74 + reach * 10, 64 + reach * 14), taper(ex, ey, wx, wy, 64 + reach * 14, 58 + reach * 26)), P.hood, P.hoodS, side * 10, 6, lw, INK);
    ctx.save(); ctx.globalAlpha = 0.5; curve(ctx, ex - 16, ey - 4, ex, ey + 8, ex + 16, ey - 2, 3, P.hoodD); ctx.restore();
    // polsino
    flat(ctx, taper(wx - d2x * 14, wy - d2y * 14, wx, wy, 58 + reach * 26, 56 + reach * 26), P.hoodS, lw * 0.8, INK);
    hand(ctx, wx + d2x * 8, wy + d2y * 8, ua + fa, hk, P, 1 + reach * 1.25, lw);
  };
  // braccia dietro al corpo (corsa / vista di spalle)
  const bA = p.behindA || back, bB = p.behindB || back;
  if (bA) arm(-1); if (bB) arm(1);
  leg(-1); leg(1);
  // vita dei jeans
  ctx.save(); ctx.translate(H[0], H[1]); ctx.rotate(p.lean);
  tone(ctx, rrect(-104, -20, 208, 56, 18), P.jeans, P.jeansS, 10, 0, lw, INK);
  // felpa
  ctx.save(); ctx.scale(1, 1 + br * 0.008);
  const torso = blob([[-104, -290], [-124, -232], [-120, -120], [-112, -4], [-104, 30], [104, 30], [112, -4], [120, -120], [124, -232], [104, -290], [50, -306], [-50, -306]], 0.35);
  tone(ctx, torso, P.hood, P.hoodS, 26, 0, lw, INK);
  tone(ctx, rrect(-108, 6, 216, 34, 12), P.hoodS, P.hoodD, 0, -6, lw * 0.8, INK);
  if (!back) {
    tone(ctx, blob([[-72, -118], [72, -118], [92, -18], [-92, -18]], 0.2), P.hood, P.hoodS, 0, -12, lw * 0.8, INK);
    ctx.save(); ctx.globalAlpha = 0.45; curve(ctx, -90, -200, -60, -180, -40, -150, 3, P.hoodD); curve(ctx, 90, -210, 70, -170, 60, -140, 3, P.hoodD); ctx.restore();
    // cappuccio arrotolato dietro al collo
    tone(ctx, blob([[-96, -292], [-52, -332], [0, -340], [52, -332], [96, -292], [60, -280], [0, -270], [-60, -280]], 0.6), P.hood, P.hoodS, 10, -8, lw, INK);
  } else {
    tone(ctx, blob([[-96, -300], [96, -300], [80, -200], [0, -170], [-80, -200]], 0.55), P.hood, P.hoodS, 14, -10, lw, INK);
    ctx.save(); ctx.globalAlpha = 0.5; curve(ctx, -60, -230, 0, -200, 60, -230, 3, P.hoodD); ctx.restore();
  }
  ctx.restore();
  // collo
  tone(ctx, rrect(-30, -344, 60, 64, 20), P.skin, P.skinS, 0, 0, lw, INK);
  ctx.fillStyle = P.skinS; ctx.fill(rrect(-28, -344, 56, 24, 12));
  if (!back) { line(ctx, [[-26, -286], [-32, -206]], 4.5, '#f4f0fa'); line(ctx, [[26, -286], [32, -206]], 4.5, '#f4f0fa'); flat(ctx, rrect(-38, -210, 12, 18, 4), '#c9cfe0', 2.5, INK); flat(ctx, rrect(26, -210, 12, 18, 4), '#c9cfe0', 2.5, INK); }
  ctx.restore();
  if (!bA) arm(-1); if (!bB) arm(1);
  // testa
  const [nx, ny] = T(0, -320);
  ctx.save(); ctx.translate(nx, ny); ctx.rotate(p.lean + p.tilt); ctx.translate(0, -112 + br * 1.5); ctx.scale(1.13, 1.13);
  headA(ctx, P, { ...f, gx: f.gx ?? p.gx, gy: f.gy ?? p.gy, turn: f.turn ?? p.turn, back }, t, lw);
  if (o.glowEyes) { glow(ctx, -42, 22, 60, o.glowEyes, 0.8); glow(ctx, 42, 22, 60, o.glowEyes, 0.8); }
  ctx.restore();
  ctx.restore();
}
/** primo piano: solo testa+spalle, origine al centro della testa */
export function drawBust(ctx, x, y, sc, f = {}, o = {}) {
  const P = PALS[o.pal || 'leo'], t = o.t || 0, lw = o.lw ?? 5;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(o.tilt || 0);
  const br = Math.sin(t * 2.4) * 2;
  // spalle e felpa
  const sh = blob([[-262, 470], [-258, 320], [-236, 246], [-176, 206], [-70, 186], [70, 186], [176, 206], [236, 246], [258, 320], [262, 470]], 0.3);
  tone(ctx, sh, P.hood, P.hoodS, 34, 0, lw, INK);
  ctx.save(); ctx.globalAlpha = 0.55; curve(ctx, -176, 214, -192, 330, -186, 470, 4, P.hoodD); curve(ctx, 176, 214, 192, 330, 186, 470, 4, P.hoodD); ctx.restore();
  tone(ctx, blob([[-130, 190], [-70, 132], [0, 120], [70, 132], [130, 190], [70, 210], [0, 220], [-70, 210]], 0.6), P.hood, P.hoodS, 10, -8, lw, INK);
  tone(ctx, rrect(-32, 80, 64, 90, 22), P.skin, P.skinS, 0, 0, lw, INK); ctx.fillStyle = P.skinS; ctx.fill(rrect(-30, 80, 60, 34, 14));
  line(ctx, [[-30, 205], [-36, 330]], 5, '#f4f0fa'); line(ctx, [[30, 205], [36, 330]], 5, '#f4f0fa');
  ctx.translate(0, br);
  headA(ctx, P, f, t, lw);
  ctx.restore();
}
/** posizione del polso (coordinate locali del personaggio, prima della scala) — per mettere fuoco/fulmini nella mano */
export function handPos(po, side) {
  const p = { ...BASE, ...po }, H = [p.hx, -470 + p.drop];
  const T = (lx, ly) => { const [rx, ry] = rot(lx, ly, p.lean); return [H[0] + rx, H[1] + ry]; };
  const ua = side < 0 ? p.uaA : p.uaB, fa = side < 0 ? p.faA : p.faB, reach = side < 0 ? p.reachA : p.reachB;
  const [sx, sy] = T(side * 106, -262), ul = 186 * (1 - 0.55 * reach), fl = 170 * (1 - 0.65 * reach);
  const [d1x, d1y] = dir(ua), [d2x, d2y] = dir(ua + fa);
  return [sx + d1x * ul + d2x * (fl + 8), sy + d1y * ul + d2y * (fl + 8)];
}
