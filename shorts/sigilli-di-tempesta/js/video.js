// SIGILLI DI TEMPESTA — Ep.1 "Il Tratto Vuoto" — 1920x1080, 24 fps, ~68 s (short).
// Ogni frame è funzione pura del tempo t. Animazione "on twos" (12 fps) per pose/particelle,
// camera fluida; speed lines e flash bianchi sugli impatti; sottotitoli parola per parola (karaoke).
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, easeElastic, noise1, rng, tone, flat, ellipse, circle, rrect, blob, limb, line, curve, sparkle, glow, speedlines, dashlines, wash, vignette, cometSymbol } from './draw.js';
import { drawNimbo, drawFulvia, drawCirro, drawVortice, drawUgo, drawBufera, drawVoce, drawBambino, drawVillager } from './characters.js';
import { square, bridge, rainEye, vortexTop, finalSky, constellation } from './backgrounds.js';
import { sparkFlame, shockRing, dissolve } from './props.js';

export const W = 1920, H = 1080, DUR = 68.0, FPS = 24;
export const meta = { DUR, FPS };
let TL = null, GROUPS = [], bufA, bufB, cA, cB, GRAIN = null;

export async function init() {
  TL = await (await fetch('data/timeline.json', { cache: 'no-store' })).json();
  let g = null;
  TL.words.forEach((w, i) => {
    if (!g) { g = { words: [] }; GROUPS.push(g); }
    g.words.push(w);
    const chars = g.words.reduce((a, x) => a + x.w.length + 1, 0);
    const next = TL.words[i + 1];
    if (w.end || g.words.length >= 4 || chars > 18 || !next || next.t0 - w.t1 > 0.3) g = null;
  });
  GROUPS.forEach(g => { g.t0 = g.words[0].t0; });
  GROUPS.forEach((g, i) => { const last = g.words[g.words.length - 1]; const nx = GROUPS[i + 1]; g.t1 = Math.min(nx ? nx.t0 : 1e9, last.t1 + 0.5); });
  bufA = document.createElement('canvas'); bufA.width = W; bufA.height = H; cA = bufA.getContext('2d');
  bufB = document.createElement('canvas'); bufB.width = W; bufB.height = H; cB = bufB.getContext('2d');
  GRAIN = document.createElement('canvas'); GRAIN.width = 960; GRAIN.height = 540; const gc = GRAIN.getContext('2d'); const id = gc.createImageData(960, 540); const R = rng(77);
  for (let i = 0; i < id.data.length; i += 4) { const v = 110 + R() * 40; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  gc.putImageData(id, 0, 0);
}

// ------------------------------------------------------------------------------------------------ helper
const mouthAt = (who, t) => { if (!TL) return 0; const m = TL.mouth[who]; if (!m) return 0; const i = Math.floor(t * FPS); return m[Math.max(0, Math.min(m.length - 1, i))] || 0; };
const talk = (who, t, k = 0.95) => clamp(mouthAt(who, t) * k);
const BL = {};
function blinkAt(t, seed = 1) {
  if (!BL[seed]) { const R = rng(seed * 97 + 3); const arr = []; let x = 0.5 + R() * 1.5; while (x < DUR + 5) { arr.push(x); x += 1.8 + R() * 2.2; } BL[seed] = arr; }
  for (const b of BL[seed]) { const d = t - b; if (d >= 0 && d < 0.16) return Math.sin(d / 0.16 * Math.PI); if (b > t) break; }
  return 0;
}
const seg = (t, a, b) => clamp((t - a) / (b - a));
const pulse = (t, at, d = 0.4) => (t >= at && t < at + d) ? Math.sin((t - at) / d * Math.PI) : 0;
const q2 = (t) => Math.floor(t * 12) / 12;
function cam(ctx, z, cx, cy, rot = 0, shake = 0, t = 0) {
  const sx = noise1(t * 13 + 1.7) * shake * 26, sy = noise1(t * 11 + 9.1) * shake * 26, sr = noise1(t * 9 + 4) * shake * 0.014;
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(rot + sr); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
const push = (lt, d, z0, k = 0.08) => z0 * (1 + k * easeInOut(lt / d));
function txt(ctx, s, x, y, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || ''} ${o.size || 60}px ${o.font || 'Bangers'}`.trim(); ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
  if (o.sc !== undefined && o.sc !== 1) { ctx.translate(x, y); ctx.scale(o.sc, o.sc); x = 0; y = 0; }
  ctx.globalAlpha *= o.a ?? 1; ctx.lineJoin = 'round';
  if (o.shadow !== false) { ctx.lineWidth = o.lw || 14; ctx.strokeStyle = 'rgba(10,5,25,0.5)'; ctx.strokeText(s, x + 5, y + 8); }
  if (o.lw !== 0) { ctx.lineWidth = o.lw || 14; ctx.strokeStyle = o.stroke || '#170c2a'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = o.fill || '#fff'; ctx.fillText(s, x, y);
  ctx.restore();
}
function screen(ctx, fn) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); }
function tint(ctx, col) { screen(ctx, () => { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); }
function whiteFlash(ctx, a) { if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(240,242,255,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
const P = (t, seed = 1, extra = {}) => ({ t, blink: blinkAt(t, seed), ...extra });

// ------------------------------------------------------------------------------------------------ SCENE / HUD
const SCENES = [
  { t0: 0,   label: 'LA CERIMONIA',          loc: 'LE SETTE TORRI' },
  { t0: 13,  label: 'IL TRATTO VUOTO',       loc: 'PIAZZA DELLE TORRI' },
  { t0: 21,  label: 'LA PROMESSA',           loc: 'SCOGLIERA DEL VENTO' },
  { t0: 26,  label: 'IL SOGNO',              loc: 'NELLA MENTE DI NIMBO' },
  { t0: 33,  label: "L'ATTACCO",             loc: 'LE SETTE TORRI' },
  { t0: 38,  label: 'IL MIO TRATTO',         loc: 'PIAZZA DELLE TORRI' },
  { t0: 43,  label: 'I SALVATI',             loc: 'PIAZZA DELLE TORRI' },
  { t0: 47,  label: 'CHI SEI, RAGAZZO?',     loc: 'SALONE DEI SIGILLI' },
  { t0: 53,  label: 'IO SONO NIMBO',         loc: 'SALONE DEI SIGILLI' },
  { t0: 57,  label: 'LA COMPAGNIA DEL FULMINE', loc: 'VERSO IL CIELO' },
];
const sceneAt = (t) => { let s = SCENES[0]; for (const sc of SCENES) { if (t >= sc.t0) s = sc; } return s; };

function hudPill(ctx, s, x, y, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || '700'} ${o.size || 30}px ${o.font || 'Fredoka'}`;
  const w = ctx.measureText(s).width + 44, h = 56;
  ctx.translate(x, y);
  flat(ctx, rrect(-w / 2, -h / 2 + 5, w, h, h / 2), 'rgba(10,5,25,0.4)', 0);
  flat(ctx, rrect(-w / 2, -h / 2, w, h, h / 2), o.bg || '#221529', 5, o.stroke || 'rgba(255,255,255,0.35)');
  ctx.fillStyle = o.fg || '#f3e6cf'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s, 0, 1);
  ctx.restore();
  return w;
}
function topHUD(ctx, t) {
  const sc = sceneAt(t);
  const k = easeBack(seg(t, sc.t0 + 0.05, sc.t0 + 0.45));
  if (k > 0) {
    ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * -30);
    hudPill(ctx, sc.label, 250, 78, { size: 29, bg: '#1b2a4a', fg: '#ffd84d' });
    ctx.restore();
  }
  const k2 = easeBack(seg(t, sc.t0 + 0.2, sc.t0 + 0.6));
  if (k2 > 0) {
    ctx.save(); ctx.globalAlpha = k2 * 0.92; ctx.translate(0, (1 - k2) * -30);
    cometSymbol(ctx, W - 410, 78, 20, '#9fd8ff', k2);
    hudPill(ctx, sc.loc, W - 270, 78, { size: 22, bg: 'rgba(27,42,74,0.85)', fg: '#cfe6f2' });
    ctx.restore();
  }
}
function titleSeq(ctx, t) {
  if (t < 62.6) return;
  const slam = seg(t, 63.4, 63.62);
  if (slam <= 0) return;
  const pop = easeElastic(slam);
  const a = 1 - seg(t, 67.2, 68.0);
  ctx.save(); ctx.globalAlpha = a;
  const bw = 1240 * pop, bh = 360 * pop;
  ctx.save(); ctx.translate(W / 2, 380);
  ctx.rotate((1 - pop) * -0.12);
  flat(ctx, rrect(-bw / 2, -bh / 2 + 8, bw, bh, 26), 'rgba(10,5,25,0.45)', 0);
  flat(ctx, rrect(-bw / 2, -bh / 2, bw, bh, 26), '#1b2a4a', 8, '#ffd84d');
  ctx.restore();
  txt(ctx, 'SIGILLI DI', W / 2, 348, { size: 132, sc: pop, fill: '#f5f6fa', lw: 20 });
  txt(ctx, 'TEMPESTA', W / 2, 470, { size: 132, sc: easeElastic(seg(t, 63.52, 63.74)), fill: '#ffd84d', lw: 20 });
  const ka = seg(t, 66.0, 66.8);
  if (ka > 0) txt(ctx, 'EP. 1 — IL TRATTO VUOTO', W / 2, 548, { size: 50, font: 'Fredoka', weight: '700', fill: '#cfe6f2', lw: 10, a: ka });
  ctx.restore();
  whiteFlash(ctx, (1 - seg(t, 63.4, 63.75)) * 0.7);
}

// ------------------------------------------------------------------------------------------------ SOTTOTITOLI (karaoke)
const COLS = { yel: '#ffd84d', blu: '#7fd8ff', '' : '#ffffff' };
function subtitles(ctx, t) {
  const g = GROUPS.find(g => t >= g.t0 && t < g.t1);
  if (!g) return;
  const size = 62;
  ctx.save(); ctx.font = `${size}px Luckiest`; ctx.textBaseline = 'alphabetic';
  const words = g.words.map(w => ({ ...w, s: w.w.replace(/[.,:;…]+$/g, '').replace(/…/g, '') }));
  const space = size * 0.36, maxW = 1500;
  const lines = [[]]; let lw = 0;
  for (const w of words) { const ww = ctx.measureText(w.s).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += ww + space; }
  const baseY = H - 150, lh = size * 1.12;
  lines.slice(0, 2).forEach((L2, li) => {
    const tot = L2.reduce((a, w) => a + w.ww, 0) + space * (L2.length - 1);
    let x = W / 2 - tot / 2; const y = baseY + li * lh;
    for (const w of L2) {
      if (t >= w.t0 - 0.03) {
        const k = seg(t, w.t0 - 0.03, w.t0 + (w.pop ? 0.22 : 0.13));
        const sc = w.pop ? lerp(0.4, 1, easeBack(k)) * (1 + 0.12 * Math.sin(k * Math.PI)) : lerp(0.7, 1, easeOut(k));
        ctx.save(); ctx.translate(x + w.ww / 2, y - size * 0.35); ctx.scale(sc, sc); ctx.rotate(w.pop ? (1 - k) * -0.08 : 0);
        ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(10,4,25,0.55)'; ctx.strokeText(w.s, 4, size * 0.35 + 8);
        ctx.lineWidth = 13; ctx.strokeStyle = '#150a28'; ctx.strokeText(w.s, 0, size * 0.35);
        ctx.fillStyle = COLS[w.col] || '#fff'; ctx.fillText(w.s, 0, size * 0.35);
        ctx.restore();
      }
      x += w.ww + space;
    }
  });
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------ sigilli / effetti
function emptySigil(ctx, x, y, r, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.setLineDash([14, 12]); ctx.lineWidth = 8; ctx.strokeStyle = '#e8f2ff';
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.setLineDash([]); ctx.lineWidth = 3; ctx.strokeStyle = '#9fb8e8';
  ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, TAU); ctx.stroke();
  for (let i = 0; i < 6; i++) { const ang = t * 0.5 + i * TAU / 6; sparkle(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r, 6, '#bfe0ff', 0.6 + 0.4 * Math.sin(t * 3 + i)); }
  ctx.restore();
}
function boltSigil(ctx, x, y, r, col, colS, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  glow(ctx, x, y, r * 1.25, 'rgba(255,210,80,0.5)', 0.8);
  ctx.lineWidth = 12; ctx.strokeStyle = '#eaf6ff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = colS; ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0, TAU); ctx.stroke();
  const p = [[x - r * 0.32, y - r * 0.6], [x + r * 0.1, y - r * 0.5], [x - r * 0.08, y - r * 0.05], [x + r * 0.34, y + r * 0.1], [x - r * 0.18, y + r * 0.62]];
  ctx.lineWidth = 22; ctx.strokeStyle = colS; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.stroke();
  ctx.lineWidth = 9; ctx.strokeStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.stroke();
  ctx.restore();
}
function rainBurst(ctx, x, y, r, t, a = 1) {
  const R = rng(7);
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 40; i++) { const ph = ((t * 0.6 + R()) % 1), yy = y - ph * r, xx = x + (R() - 0.5) * r * 1.6, len = 18 + R() * 26; ctx.globalAlpha = a * (1 - ph); ctx.strokeStyle = 'rgba(180,220,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 6, yy + len); ctx.stroke(); }
  ctx.restore();
}
function fullSigilNimbo(ctx, x, y, r, t, k) {
  ctx.save(); ctx.globalAlpha = k;
  glow(ctx, x, y, r * 1.5, 'rgba(190,235,255,0.6)', 0.9);
  ctx.lineWidth = 14; ctx.strokeStyle = '#eaf8ff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = '#9fd8ff'; ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, TAU); ctx.stroke();
  for (const [ang, col] of [[0, '#ffd84d'], [TAU * 0.25, '#7fd8ff'], [TAU * 0.5, '#b8f0d8'], [TAU * 0.75, '#c2ecff']]) {
    const sx = x + Math.cos(ang) * r * 0.82, sy = y + Math.sin(ang) * r * 0.82;
    sparkle(ctx, sx, sy, 16, col, 0.9);
  }
  boltSigil(ctx, x, y, r * 0.55, '#ffd84d', '#d8a828', t, 1);
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------ INQUADRATURE
const SHOTS = [];
const shot = (t0, t1, tr, draw) => SHOTS.push({ t0, t1, tr, draw });
const nim = (x, y, s, t, seed, o = {}) => drawNimbo(ctx, x, y, s, P(q2(t), seed, { ...o, expr: o.expr || 'neutral', look: o.look || [0, 0], hands: o.hands || [[-140, -220], [140, -220]] }), o);

// ======================= SCENA 1 · LA CERIMONIA (0–13)
shot(0, 5.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.0, 1.06), 960, 600, 0, 0, gt);
  square(ctx, 'dawn');
  drawVillager(ctx, 380, 660, 0.62, P(q2(gt), 31, { expr: 'smile', hands: [[100, -350], [-90, -300]], turn: 0.25 }), { i: 4, hairCol: '#cfd0da', hatCol: '#584080', hatColS: '#402d60' });
  const KIDS = [[640, '#ff7a3c', '#c24f22'], [810, '#6fd8ff', '#3a9ec8'], [980, '#7ce07c', '#4aa858'], [1150, '#9b6ff2', '#6a44b8'], [1320, '#ffd84d', '#c8a028']];
  for (const [i, [kx, col, colS]] of KIDS.entries()) {
    drawVillager(ctx, kx, 760, 0.6, P(q2(gt), 40 + i, { expr: 'closedhappy', mouth: gt > 1 ? talk('narr', gt) : 0, hands: [[-70, -420], [70, -420]], headTilt: -0.05 }), { kid: true, hairCol: '#4a3428', coat: col, coatS: colS });
    sparkFlame(ctx, kx, 760 - 520 * 0.6 - 46, 0.62 + 0.1 * Math.sin(gt * 3 + i), col, colS, gt, {});
  }
  drawFulvia(ctx, 1520, 780, 0.6, P(q2(gt), 5, { expr: 'proud', look: [-0.2, 0.1], hands: [[-150, -430], [170, -420]] }));
  boltSigil(ctx, 1520, 780 - 520 * 0.6 - 60, 40, '#ffd84d', '#d8a828', gt, 0.9);
  drawNimbo(ctx, 1710, 790, 0.56, P(q2(gt), 1, { expr: 'awe', look: [-0.2, 0.15], hands: [[-110, -300], [120, -300]], turn: -0.15 }));
  emptySigil(ctx, 1710 + 120 * 0.56 + 18, 790 - 300 * 0.56 - 38, 24, gt, 0.8);
});
shot(5.0, 9.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.5, 0.14), 1180, 520, 0, 0, gt);
  square(ctx, 'dawn');
  for (const [i, [kx, col, colS]] of [[640, '#ff7a3c', '#c24f22'], [810, '#6fd8ff', '#3a9ec8'], [980, '#7ce07c', '#4aa858'], [1150, '#9b6ff2', '#6a44b8']].entries()) {
    drawVillager(ctx, kx, 790, 0.7, P(q2(gt), 40 + i, { expr: 'closedhappy', hands: [[-70, -420], [70, -420]], headTilt: -0.05 }), { kid: true, hairCol: '#4a3428', coat: col, coatS: colS });
    sparkFlame(ctx, kx, 790 - 520 * 0.7 - 44, 0.75, col, colS, gt, {});
  }
  drawFulvia(ctx, 1560, 810, 0.7, P(q2(gt), 5, { expr: 'proud', look: [0.1, 0.1], hands: [[-150, -430], [170, -420]] }));
  boltSigil(ctx, 1560, 810 - 520 * 0.7 - 66, 48, '#ffd84d', '#d8a828', gt, 1);
  drawNimbo(ctx, 1760, 815, 0.68, P(q2(gt), 1, { expr: 'worry', look: [0.3, 0.2], hands: [[-120, -430], [130, -430]], turn: 0.1 }));
});
shot(9.0, 13.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.8, 0.16), 960, 640, 0, pulse(gt, 12.0, 0.3) * 0.22, gt);
  square(ctx, 'dawn');
  ctx.save(); ctx.translate(0, 40);
  drawNimbo(ctx, 960, 880, 1.0, P(q2(gt), 1, { expr: gt > 11.6 ? 'determined' : 'sad', look: [0, gt > 11.6 ? -0.05 : 0.25], turn: 0, mouth: gt > 11.8 ? talk('narr', gt) : 0, hands: gt > 11.4 ? [[-150, -430], [160, -420]] : [[-100, -260], [100, -260]] }));
  ctx.restore();
  const hold = seg(gt, 9.6, 11.2);
  if (hold > 0 && hold < 1) emptySigil(ctx, 960 + 160 * 1.0 + 22, 880 + 40 - 430 * 1.0, 28 * hold, gt, (1 - hold) * 0.7);
});

// ======================= SCENA 2 · IL TRATTO VUOTO (13–21)
shot(13.0, 17.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.05), 960, 600, 0, 0, gt);
  square(ctx, 'dawn');
  drawFulvia(ctx, 360, 880, 0.78, P(q2(gt), 5, { expr: 'smirk', look: [0.4, 0], hands: [[-120, -300], [150, -290]], turn: 0.15 }));
  drawCirro(ctx, 620, 880, 0.78, P(q2(gt), 3, { expr: 'neutral', look: [0.3, 0], hands: [[-90, -320], [110, -300]] }));
  drawNimbo(ctx, 980, 890, 0.8, P(q2(gt), 1, { expr: 'neutral', look: [0.2, 0], hands: [[-110, -290], [120, -280]], turn: 0.05 }));
  drawVillager(ctx, 1320, 900, 0.66, P(q2(gt), 44, { expr: 'neutral', hands: [[-80, -260], [80, -260]] }), { kid: true, coat: '#9aa1ae', coatS: '#767d8c' });
  drawVillager(ctx, 1620, 900, 0.66, P(q2(gt), 45, { expr: 'neutral', hands: [[-80, -260], [80, -260]], flip: true }), { kid: true, coat: '#4a7a9c', coatS: '#365c74' });
});
shot(17.0, 21.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.4, 0.14), 760, 600, 0, pulse(gt, 19.6, 0.25) * 0.2, gt);
  square(ctx, 'dawn');
  drawVillager(ctx, 560, 900, 0.9, P(q2(gt), 41, { expr: 'closedhappy', mouth: talk('ragazzo', gt), look: [0.4, 0], hands: [[300, -360], [-200, -300]], turn: 0.3, headTilt: 0.08, hairCol: '#6b4a2c' }), { kid: true, coat: '#c96f3f', coatS: '#a35230' });
  drawNimbo(ctx, 1280, 910, 0.76, P(q2(gt), 1, { expr: gt > 19.4 ? 'sad' : 'neutral', look: [-0.4, 0.2], hands: [[-90, -250], [90, -250]], turn: -0.25 }));
  const q = easeBack(seg(gt, 17.4, 17.9));
  if (q > 0) txt(ctx, '!', 980, 540, { size: 140, fill: '#ff6b5e', sc: q, rot: 0.14 });
});

// ======================= SCENA 3 · LA PROMESSA (21–26)
shot(21.0, 24.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.1), 900, 600, 0, 0, gt);
  square(ctx, 'dawn');
  const run = gt * 2.2;
  dashlines(ctx, W, H, 12, gt, 'rgba(255,255,255,0.45)', 1.4, false, seg(gt, 21.2, 21.8) * (1 - seg(gt, 23.6, 24)) * 0.7);
  ctx.save(); ctx.translate(0, 30);
  drawNimbo(ctx, 760 + (gt - 21) * 28, 880, 0.9, { t: q2(gt), walk: run, blink: blinkAt(gt, 1), expr: gt > 23.4 ? 'determined' : 'neutral', look: [0.5, 0], turn: 0.4, hands: [[-160 + Math.sin(run * TAU) * 46, -200], [160 - Math.sin(run * TAU) * 46, -200]], glowEyes: gt > 23.4 });
  ctx.restore();
});
shot(24.0, 26.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.5, 0.16), 760, 560, 0, pulse(gt, 25.2, 0.25) * 0.2, gt);
  square(ctx, 'dawn');
  drawNimbo(ctx, 760, 900, 1.0, P(q2(gt), 1, { expr: 'determined', look: [0, -0.1], hands: [[-170, -560], [180, -560]], glowEyes: gt > 24.6 }));
  const k = seg(gt, 24.4, 25.0);
  boltSigil(ctx, 760 + 180 * 1.0 + 22, 900 - 560 * 1.0, 56 + k * 18, '#ffd84d', '#d8a828', gt, 0.9 + 0.1 * k);
  if (k > 0) shockRing(ctx, 760 + 180, 900 - 560, 50 + k * 220, 1 - k, '#ffe9a0');
});

// ======================= SCENA 4 · IL SOGNO (26–33)
shot(26.0, 30.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.0), 960, 540, 0, 0, gt);
  rainEye(ctx, gt);
  drawVoce(ctx, 960, 1000, 1.0, P(q2(gt), 6, { expr: 'closedhappy', headTilt: Math.sin(gt * 0.6) * 0.05 }), { alpha: 0.9 });
  rainBurst(ctx, 960, 300, 1000, gt, 0.7);
  for (let i = 0; i < 5; i++) sparkle(ctx, 200 + i * 360 + noise1(i) * 60, 200 + noise1(i + 5) * 200, 14, '#fff6d8', 0.8);
  wash(ctx, 960, 520, 600, '#fff2d0', 0.2);
});
shot(30.0, 33.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.1), 960, 600, 0, 0, gt);
  square(ctx, 'night');
  ctx.save(); ctx.translate(0, 20);
  drawNimbo(ctx, 960, 880, 0.98, P(q2(gt), 1, { expr: 'awe', look: [0, -0.2], hands: [[-120, -300], [130, -290]], glowEyes: true, glowCol: '#9fdcff' }));
  ctx.restore();
  for (let i = 0; i < 30; i++) { const a = gt * 0.5 + i * 2.1, x = 200 + Math.cos(a) * 700 + i * 40, y = 150 + Math.sin(a * 1.3) * 280; glow(ctx, x, y, 26, 'rgba(255,240,200,0.7)', 0.5 + 0.5 * Math.sin(gt * 2 + i)); }
  wash(ctx, 960, 400, 700, '#5a4a8c', 0.12);
});

// ======================= SCENA 5 · L'ATTACCO (33–38)
shot(33.0, 36.0, 'flash', (ctx, gt, lt) => {
  const hit = Math.max(0, 1 - lt / 0.5);
  cam(ctx, push(lt, 3.0, 1.1), 960, 560, -0.02, 0.4 * (1 - seg(gt, 34.5, 35.8)), gt);
  square(ctx, 'storm');
  drawVillager(ctx, 420, 900, 0.72, P(q2(gt), 51, { expr: 'shock', look: [0.5, -0.3], mouth: talk('abitante', gt), hands: [[-160, -300], [170, -320]], turn: 0.4, walk: gt * 2.4, hairCol: '#4a3428' }), { coat: '#8a6a48', coatS: '#6e5236' });
  drawVillager(ctx, 760, 920, 0.64, P(q2(gt), 52, { expr: 'shock', look: [0.3, -0.3], hands: [[-150, -300], [150, -300]], turn: 0.4, walk: gt * 2.2 + 1, flip: true, hairCol: '#6b4a2c' }), { kid: true, coat: '#b85a7a', coatS: '#94425c' });
  drawNimbo(ctx, 1380, 910, 0.7, P(q2(gt), 1, { expr: 'shock', look: [-0.4, -0.2], hands: [[-120, -300], [130, -300]], turn: -0.4 }));
  whiteFlash(ctx, hit * 0.5);
});
shot(36.0, 38.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.4, 0.16), 960, 420, 0, pulse(gt, 37.2, 0.3) * 0.25, gt);
  vortexTop(ctx, gt, {});
  const desc = seg(gt, 36.2, 37.2);
  const vy = lerp(-300, 560, easeIn(desc));
  drawVortice(ctx, 960, vy, 0.85, P(q2(gt), 7, { expr: 'smirk', look: [0, 0], hands: [[-150, -700], [150, -700]], raise: true, flap: 2.5 }));
  speedlines(ctx, 960, vy - 200, 30, gt, 'rgba(190,140,255,0.6)', desc * 0.9, 8);
});

// ======================= SCENA 6 · IL MIO TRATTO (38–43)
shot(38.0, 41.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.1, 0.06), 960, 600, 0, 0, gt);
  square(ctx, 'storm');
  drawVortice(ctx, 560, 800, 0.58, P(q2(gt), 7, { expr: 'smirk', look: [0.3, 0], hands: [[-100, -560], [100, -560]], raise: true, flap: 2.4, flip: true }));
  drawBufera(ctx, 560, 110, 0.36, P(q2(gt), 9, { blink: 0 }));
  drawNimbo(ctx, 1100, 880, 0.9, P(q2(gt), 1, { expr: 'determined', look: [-0.3, 0], hands: [[-130, -320], [140, -310]], turn: -0.1, glowEyes: gt > 39.5 }));
});
shot(41.0, 43.0, 'flash', (ctx, gt, lt) => {
  const hit = Math.max(0, 1 - lt / 0.5);
  cam(ctx, push(lt, 2.0, 1.7, 0.2), 960, 600, 0, 0.3, gt);
  square(ctx, 'storm');
  drawNimbo(ctx, 960, 900, 1.05, P(q2(gt), 1, { expr: 'determined', look: [0, -0.1], hands: [[-170, -520], [180, -520]], mouth: talk('nimbo', gt), glowEyes: true, glowCol: '#9fdcff' }));
  const k = seg(gt, 41.3, 42.6);
  fullSigilNimbo(ctx, 960, 340, 120 + k * 110, gt, k);
  shockRing(ctx, 960, 340, 60 + k * 460, 1 - k, '#bfe9ff');
  whiteFlash(ctx, hit * 0.4);
});

// ======================= SCENA 7 · I SALVATI (43–47)
shot(43.0, 47.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.25, 0.1), 960, 620, 0, 0, gt);
  square(ctx, 'storm');
  drawVortice(ctx, 960, 220, 0.5, P(q2(gt), 7, { expr: 'shock', look: [0, 0.1], hands: [[-100, -520], [100, -520]], raise: true, flap: 3, flip: true }));
  drawBufera(ctx, 960, 50, 0.3, P(q2(gt), 9, { blink: 0 }));
  drawNimbo(ctx, 800, 900, 0.95, P(q2(gt), 1, { expr: 'smile', look: [0.2, 0], hands: [[-120, -300], [120, -290]], mouth: talk('bambino', gt), glowEyes: gt < 45.5 }));
  drawBambino(ctx, 1180, 920, 0.6, P(q2(gt), 12, { expr: 'happy', mouth: talk('bambino', gt), hands: [[-90, -260], [120, -250]], look: [-0.3, 0] }));
  drawFulvia(ctx, 1440, 900, 0.8, P(q2(gt), 5, { expr: 'awe', look: [-0.3, 0], hands: [[-120, -300], [150, -290]] }));
  if (gt > 44.2) sparkle(ctx, 1000, 760, 18, '#ffd84d', (Math.sin(gt * 4) * 0.5 + 0.5));
});

// ======================= SCENA 8 · CHI SEI, RAGAZZO? (47–53)
shot(47.0, 50.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.4, 0.12), 820, 560, 0, 0, gt);
  square(ctx, 'night');
  drawNimbo(ctx, 720, 900, 0.96, P(q2(gt), 1, { expr: 'neutral', look: [0.3, 0], hands: [[-120, -300], [130, -290]], turn: 0.1, glowEyes: false }));
  drawFulvia(ctx, 1240, 900, 0.9, P(q2(gt), 5, { expr: gt > 48.6 ? 'awe' : 'smirk', look: [-0.4, 0], hands: [[-130, -320], [160, -330]], mouth: talk('fulvia', gt), turn: -0.12 }));
});
shot(50.0, 53.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.0, 1.5, 0.14), 820, 560, 0, 0, gt);
  square(ctx, 'night');
  drawNimbo(ctx, 820, 900, 1.0, P(q2(gt), 1, { expr: 'determined', look: [0, -0.05], hands: [[-130, -320], [150, -430]], mouth: talk('nimbo', gt), glowEyes: true, glowCol: '#9fdcff' }));
  drawFulvia(ctx, 1520, 900, 0.8, P(q2(gt), 5, { expr: 'awe', look: [-0.5, 0], hands: [[-120, -300], [150, -290]], turn: -0.15 }));
});

// ======================= SCENA 9 · IO SONO NIMBO (53–57)
shot(53.0, 57.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.2, 0.08), 960, 600, 0, pulse(gt, 55.6, 0.25) * 0.18, gt);
  square(ctx, 'night');
  drawNimbo(ctx, 880, 900, 0.96, P(q2(gt), 1, { expr: 'happy', look: [0.1, 0], hands: [[-130, -320], [160, -420]], mouth: talk('nimbo', gt), glowEyes: true, glowCol: '#9fdcff' }));
  drawFulvia(ctx, 1360, 900, 0.84, P(q2(gt), 5, { expr: 'smile', look: [-0.4, 0], hands: [[-120, -300], [150, -290]], turn: -0.1 }));
  const k = seg(gt, 55.4, 56.0);
  if (k > 0) { glow(ctx, 880, 480, 200 * k, 'rgba(190,235,255,0.6)', k); }
});

// ======================= SCENA 10 · LA COMPAGNIA DEL FULMINE (57–68)
shot(57.0, 61.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.05), 960, 600, 0, 0, gt);
  square(ctx, 'dawn');
  drawFulvia(ctx, 620, 900, 0.84, P(q2(gt), 5, { expr: 'smile', look: [0.3, 0], hands: [[-130, -320], [160, -340]], mouth: talk('fulvia', gt), turn: 0.1 }));
  drawNimbo(ctx, 980, 900, 0.86, P(q2(gt), 1, { expr: 'happy', look: [-0.2, 0], hands: [[-120, -300], [130, -290]], turn: -0.05, glowEyes: true }));
  drawCirro(ctx, 1320, 900, 0.84, P(q2(gt), 3, { expr: 'smile', look: [-0.2, 0], hands: [[-90, -320], [110, -300]], wind: 1.2 }));
  drawUgo(ctx, 1480, 720, 0.7, P(q2(gt), 8, {}), { flapSpeed: 9, flip: true });
});
shot(61.0, 68.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 7.0, 1.0, -0.02), 960, 540, 0, 0, gt);
  finalSky(ctx, gt);
  const dep = seg(gt, 61, 66);
  drawCirro(ctx, lerp(700, 620, dep), lerp(880, 700, dep), 0.8, P(q2(gt), 3, { expr: 'smile', look: [0, 0], hands: [[-90, -320], [110, -300]], wind: 1.6 }));
  drawFulvia(ctx, lerp(960, 960, dep), lerp(900, 760, dep), 0.84, P(q2(gt), 5, { expr: 'smile', look: [0, 0], hands: [[-130, -320], [160, -340]] }));
  drawNimbo(ctx, lerp(1220, 1320, dep), lerp(880, 720, dep), 0.86, P(q2(gt), 1, { expr: 'happy', look: [0, 0], hands: [[-120, -300], [130, -290]], glowEyes: true }));
  drawUgo(ctx, lerp(1340, 1480, dep), lerp(720, 620, dep), 0.7, P(q2(gt), 8, {}), { flapSpeed: 10, flip: true });
  constellation(ctx, 'bolt', 360, 240, 1.0, gt, 0.9);
  constellation(ctx, 'owl', 1500, 300, 1.0, gt, 0.9);
  constellation(ctx, 'crown', 980, 180, 1.0, gt, 0.9);
  dashlines(ctx, W, H, 14, gt, 'rgba(255,255,255,0.4)', 1.2, false, 0.5);
  if (gt >= 62.6) titleSeq(ctx, gt);
});

// ------------------------------------------------------------------------------------------------ COMPOSIZIONE
function drawShot(c, s, t) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); s.draw(c, t, t - s.t0); c.restore(); }
const TRD = { slide: 0.3, whoosh: 0.32, flash: 0, cut: 0 };
export function draw(ctx, t) {
  t = Math.min(t, DUR - 1e-6);
  const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1);
  const s = SHOTS[Math.max(0, i)], prev = SHOTS[i - 1];
  const d = TRD[s.tr] || 0, k = d ? (t - s.t0) / d : 1;
  if (prev && k < 1) {
    drawShot(cA, prev, t); drawShot(cB, s, t);
    const e = easeInOut(k);
    ctx.save(); if (s.tr === 'whoosh') ctx.filter = `blur(${Math.sin(k * Math.PI) * 14}px)`;
    ctx.drawImage(bufA, -W * e, 0); ctx.drawImage(bufB, W * (1 - e), 0); ctx.restore();
    if (s.tr === 'whoosh') { ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.5; ctx.fillStyle = '#fff'; const R = rng(5); for (let j = 0; j < 14; j++) { const y = R() * H, w = 200 + R() * 500; ctx.fillRect((1 - e) * W * 1.5 - w + R() * 300 - 300, y, w, 4 + R() * 6); } ctx.restore(); }
  } else drawShot(ctx, s, t);
  for (const sh of SHOTS) {
    if (sh.tr !== 'flash') continue;
    const dt = t - sh.t0; if (dt < -0.06 || dt > 0.25) continue;
    const a = dt < 0 ? (dt + 0.06) / 0.06 : 1 - dt / 0.25;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,220,${a * 0.6})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  if (GRAIN) { ctx.save(); ctx.globalAlpha = 0.06; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(GRAIN, 0, 0, W, H); ctx.restore(); }
  topHUD(ctx, t);
  subtitles(ctx, t);
  vignette(ctx, W, H, 0.14);
}
