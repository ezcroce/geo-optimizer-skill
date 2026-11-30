// CENERE E STELLE — Ep.1 "La Scintilla Grigia" — 1920x1080, 24 fps, 180 s.
// Ogni frame è funzione pura del tempo t. Animazione "on twos" (12 fps) per pose e particelle,
// camera fluida; speed lines e flash bianchi sugli impatti; sottotitoli parola per parola.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, easeElastic, noise1, rng, tone, flat, ellipse, circle, rrect, blob, limb, line, curve, sparkle, glow, speedlines, dashlines, ashMotes, crownWave, wash, vignette, cometSymbol } from './draw.js';
import { drawRen, drawKaira, drawBrokk, drawVexar, drawPip, drawVillager, drawBeast, drawMemoryFigure } from './characters.js';
import { square, cliff, memoryVoid, tower, ship, finalSky, islands, cloudSea, stars } from './backgrounds.js';
import { sparkFlame, shockRing, dissolve } from './props.js';

export const W = 1920, H = 1080, DUR = 180.0, FPS = 24;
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
/** animazione on twos: quantizza il tempo delle pose a 12 fps */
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
function tint(ctx, col, op = 'source-over') { screen(ctx, () => { ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); }
function whiteFlash(ctx, a) { if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(240,242,255,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
/** particelle di cenere argentea che schizzano dal centro */
function ashBurst(ctx, x, y, r, n, t, seed, a = 1) {
  if (a <= 0) return; const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const ang = R() * TAU, sp = 0.4 + R() * 0.9, d = r * ((R() + t * sp * 0.5) % 1);
    const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d * 0.7 - t * 60 * sp;
    const k = Math.max(0, 1 - d / r) * a;
    if (k > 0) { ctx.globalAlpha = k; ctx.fillStyle = i % 4 === 0 ? '#b48cff' : '#e6e8f2'; ctx.beginPath(); ctx.arc(px, py, 3 + R() * 6, 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
// pose di base
const P = (t, seed = 1, extra = {}) => ({ t, blink: blinkAt(t, seed), ...extra });

// ------------------------------------------------------------------------------------------------ SCENE / HUD
const SCENES = [
  { t0: 0,   label: "L'ALBA SENZA LUCE", loc: "PIAZZA · CERIMONIA DELL'ALBA" },
  { t0: 19,  label: 'LA PROMESSA',        loc: 'SCOGLIERA A OVEST' },
  { t0: 36,  label: "L'ATTACCO",          loc: 'PIAZZA DEL VILLAGGIO' },
  { t0: 54,  label: 'IL VINCOLO',         loc: 'PIAZZA DEL VILLAGGIO' },
  { t0: 72,  label: 'CENERE',             loc: 'PIAZZA DEL VILLAGGIO' },
  { t0: 90,  label: 'IL RICORDO PERSO',   loc: 'NELLA MEMORIA' },
  { t0: 108, label: 'KAIRA E BROKK',      loc: 'PIAZZA DEL VILLAGGIO' },
  { t0: 126, label: "L'INVITO",           loc: 'LA COMPAGNIA COMETA' },
  { t0: 144, label: "L'OMBRA DORATA",     loc: 'LA TORRE DI ORDANE' },
  { t0: 162, label: 'CENERE E STELLE',    loc: 'VERSO IL CIELO' },
];
const sceneAt = (t) => { let s = SCENES[0]; for (const sc of SCENES) { if (t >= sc.t0) s = sc; } return s; };

function hudPill(ctx, s, x, y, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || '700'} ${o.size || 30}px ${o.font || 'Fredoka'}`;
  const w = ctx.measureText(s).width + 44, h = 56;
  ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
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
    hudPill(ctx, sc.label, 200, 78, { size: 31, bg: '#221529', fg: '#ffd84d' });
    ctx.restore();
  }
  const k2 = easeBack(seg(t, sc.t0 + 0.2, sc.t0 + 0.6));
  if (k2 > 0) {
    ctx.save(); ctx.globalAlpha = k2 * 0.92; ctx.translate(0, (1 - k2) * -30);
    cometSymbol(ctx, W - 410, 78, 20, '#7fd8c8', k2);
    hudPill(ctx, sc.loc, W - 270, 78, { size: 24, bg: 'rgba(34,21,41,0.85)', fg: '#cfe8e2' });
    ctx.restore();
  }
}
function titleSeq(ctx, t) {
  if (t < 167.6) return;
  const slam = seg(t, 168.4, 168.62);
  if (slam <= 0) return;
  const pop = easeElastic(slam);
  const a = 1 - seg(t, 178.4, 179.9);
  ctx.save(); ctx.globalAlpha = a;
  // banner scuro dietro il titolo
  const bw = 1160 * pop, bh = 330 * pop;
  ctx.save(); ctx.translate(W / 2, 400);
  ctx.rotate((1 - pop) * -0.12);
  flat(ctx, rrect(-bw / 2, -bh / 2 + 8, bw, bh, 26), 'rgba(10,5,25,0.45)', 0);
  flat(ctx, rrect(-bw / 2, -bh / 2, bw, bh, 26), '#221529', 8, '#d4a531');
  ctx.restore();
  txt(ctx, 'CENERE', W / 2, 372, { size: 150, sc: pop, fill: '#f5f6fa', lw: 20 });
  txt(ctx, 'E STELLE', W / 2, 496, { size: 150, sc: easeElastic(seg(t, 168.52, 168.74)), fill: '#ffd84d', lw: 20 });
  const ka = seg(t, 171.2, 172.0);
  if (ka > 0) txt(ctx, 'EP. 1 — LA SCINTILLA GRIGIA', W / 2, 570, { size: 54, font: 'Fredoka', weight: '700', fill: '#cfe8e2', lw: 10, a: ka });
  ctx.restore();
  whiteFlash(ctx, (1 - seg(t, 168.4, 168.75)) * 0.7);
}

// ------------------------------------------------------------------------------------------------ SOTTOTITOLI (stile karaoke)
const COLS = { yel: '#ffd84d', blu: '#7fd8ff', '': '#ffffff' };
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

// ------------------------------------------------------------------------------------------------ PERSONAGGI-POSE
function renRow(x, y, s, t, seed, o = {}) {
  return drawRen(ctx, x, y, s, P(q2(t), seed, { expr: 'neutral', look: [0, 0], hands: [[-140, -220], [140, -220]], ...o }));
}
/** arco di cerimonia in pietra con rune */
function arch(ctx, x, y, s, t, glowK = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, limb(-190, 0, -190, -460, 44), '#b0a8b8', '#8f879c', 8, 10, 8);
  tone(ctx, limb(190, 0, 190, -460, 44), '#b0a8b8', '#8f879c', 8, 10, 8);
  tone(ctx, blob([[-240, -460], [0, -540], [240, -460], [150, -430], [-150, -430]], 0.3), '#c0b8c8', '#9a92a8', 8, 10, 8);
  // cristallo appeso al centro
  line(ctx, [[0, -520], [0, -430]], 5, '#8f879c');
  tone(ctx, blob([[-18, -430], [18, -430], [0, -360]], 0.3), '#dfe6ef', '#aeb8c8', 0, 6, 6);
  glow(ctx, 0, -400, 60, 'rgba(255,220,140,0.8)', glowK);
  for (const rx of [-190, -95, 0, 95, 190]) {
    const lit = glowK > 0.01 && rx !== 0;
    if (lit) glow(ctx, rx, -330, 55, 'rgba(255,220,140,0.8)', glowK);
    sparkle(ctx, rx, -330, lit ? 13 : 9, lit ? '#ffe8b0' : '#8f879c', lit ? glowK : 0.7);
  }
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------ INQUADRATURE
const SHOTS = [];
const shot = (t0, t1, tr, draw) => SHOTS.push({ t0, t1, tr, draw });

// ======================= SCENA 1 · L'ALBA SENZA LUCE (0–19)
// fila di ragazzi davanti all'arco, scintille che si accendono una a una
const KIDROW = [
  { x: 640,  pal: { tunic: '#c96f3f', tunicS: '#a35230', hair: '#4a3428', hairS: '#33231a', hairStyle: 'spiky' }, col: '#ff7a3c', colS: '#c24f22', at: 2.2 },
  { x: 810,  pal: { tunic: '#5a8a4a', tunicS: '#446a38', hair: '#2a2a34', hairS: '#1c1c24', hairStyle: 'bun' }, col: '#6fd8ff', colS: '#3a9ec8', at: 3.0 },
  { x: 980,  pal: { tunic: '#b85a7a', tunicS: '#94425c', hair: '#6b4a2c', hairS: '#4e341e', hairStyle: 'long' }, col: '#7ce07c', colS: '#4aa858', at: 3.8 },
  { x: 1150, pal: { tunic: '#7a6aa8', tunicS: '#5e5088', hair: '#3e2a20', hairS: '#2a1b14', hairStyle: 'spiky' }, col: '#9b6ff2', colS: '#6a44b8', at: 5.4 },
  { x: 1320, pal: { tunic: '#c8a03a', tunicS: '#a87e2a', hair: '#2a2a34', hairS: '#1c1c24', hairStyle: 'long' }, col: '#ffd84d', colS: '#c8a028', at: 6.2 },
];
function kidPose(t, kid, seed, sparkOn) {
  const joy = sparkOn > 0.5;
  return { t: q2(t), blink: blinkAt(t, seed), expr: joy ? 'closedhappy' : 'awe', look: [0, 0.2], mouth: sparkOn > 0 && sparkOn < 0.4 ? 0.5 : 0, hands: joy ? [[-90, -400], [90, -400]] : [[-80, -240], [80, -240]], headTilt: joy ? -0.06 : 0 };
}
shot(0, 5.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.0, 1.06), 960, 600, 0, 0, gt);
  square(ctx, gt, { dawn: 1, px: 0 });
  arch(ctx, 980, 640, 1.0, gt, seg(gt, 1.8, 2.4));
  // anziana che officia (a sinistra dell'arco)
  drawVillager(ctx, 380, 660, 0.62, P(q2(gt), 31, { expr: 'smile', hands: [[100, -350], [-90, -300]], turn: 0.25 }), { tunic: '#4d3273', tunicS: '#3a2458', hair: '#cfd0da', hairS: '#a9abb8', hairStyle: 'bun', hat: '#584080', hatS: '#402d60' });
  // villageri ai lati
  drawVillager(ctx, 160, 800, 0.55, P(q2(gt), 32, { expr: 'smile', hands: [[-70, -260], [70, -260]] }), { tunic: '#8a6a48', tunicS: '#6e5236', hair: '#4a3428', hairS: '#33231a', hairStyle: 'bun' });
  drawVillager(ctx, 1830, 810, 0.52, P(q2(gt), 34, { expr: 'neutral', hands: [[-70, -260], [70, -260]], flip: true }), { tunic: '#3c6274', tunicS: '#2f4f5f', hair: '#2a2a34', hairS: '#1c1c24', hairStyle: 'spiky' });
  // fila dei ragazzi (attraverso l'arco)
  for (const [i, k] of KIDROW.entries()) {
    const on = seg(gt, k.at, k.at + 0.25);
    drawVillager(ctx, k.x, 760, 0.6, { ...kidPose(gt, k, 40 + i, on), hands: on > 0 ? [[-70, -420], [70, -420]] : [[-70, -260], [70, -260]], headTilt: on > 0 ? -0.05 : 0 }, { kid: true, ...k.pal, blush: on > 0 });
    if (on > 0) { sparkFlame(ctx, k.x, 760 - 520 * 0.6 - 40, 0.62 + on * 0.14, k.col, k.colS, gt, {}); if (on < 1) sparkle(ctx, k.x, 760 - 520 * 0.6 - 40, 30 * on, '#fff', 1 - on); }
  }
  // Ren in fondo alla fila, senza luce
  drawRen(ctx, 1520, 780, 0.62, P(q2(gt), 1, { expr: 'awe', look: [0.2, 0.15], hands: [[-100, -300], [110, -300]], turn: -0.15 }));
});
shot(5.2, 10.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.7, 1.5, 0.14), 1150, 520, 0, 0, gt);
  square(ctx, gt, { dawn: 1, px: 0.5 });
  arch(ctx, 760, 660, 0.85, gt, 1);
  for (const [i, k] of KIDROW.entries()) {
    const on = seg(gt, k.at, k.at + 0.25);
    drawVillager(ctx, k.x, 790, 0.72, { ...kidPose(gt, k, 40 + i, 1), hands: [[-70, -420], [70, -420]], headTilt: -0.05 }, { kid: true, ...k.pal, blush: true });
    if (on > 0) sparkFlame(ctx, k.x, 790 - 520 * 0.72 - 46, 0.75 + 0.1 * Math.sin(gt * 3 + i), k.col, k.colS, gt, {});
  }
  // Ren a destra, mani vuote alzate
  drawRen(ctx, 1560, 810, 0.72, P(q2(gt), 1, { expr: 'worry', look: [-0.2, 0.2], hands: [[-120, -430], [130, -430]], turn: 0.1 }));
});
shot(10.9, 13.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.35), 560, 560, -0.015, 0, gt);
  square(ctx, gt, { dawn: 1, px: 1 });
  // due ragazzi che ridono in primo piano
  drawVillager(ctx, 330, 880, 0.78, P(q2(gt), 41, { expr: 'closedhappy', mouth: talk('ragazzo', gt), look: [0.5, 0], hands: [[260, -380], [-60, -300]], turn: 0.3, headTilt: 0.06 }), { tunic: '#c96f3f', tunicS: '#a35230', hair: '#4a3428', hairS: '#33231a', hairStyle: 'spiky' });
  drawVillager(ctx, 830, 900, 0.72, P(q2(gt), 42, { expr: 'closedhappy', mouth: gt > 14 ? talk('ragazzo', gt - 0.1) : 0, look: [0.4, 0.1], hands: [[180, -340], [80, -320]], turn: 0.25, headTilt: -0.05 }), { tunic: '#4a5568', tunicS: '#37404f', hair: '#6b4a2c', hairS: '#4e341e', hairStyle: 'long' });
  // Ren in background che abbassa lo sguardo
  drawRen(ctx, 1420, 880, 0.6, P(q2(gt), 1, { expr: 'sad', look: [-0.3, 0.3], hands: [[-90, -250], [90, -250]], turn: -0.2 }));
  // puntino indicatore
  const q = easeBack(seg(gt, 11.1, 11.4));
  if (q > 0) txt(ctx, '!', 1060, 500, { size: 150, fill: '#ff6b5e', sc: q, rot: 0.12 });
});
shot(13.4, 19.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.6, 1.9, 0.18), 960, 640, 0, pulse(gt, 17.9, 0.3) * 0.25, gt);
  square(ctx, gt, { dawn: 1, px: 1.4 });
  ctx.save(); ctx.translate(0, 60);
  drawRen(ctx, 960, 860, 1.05, P(q2(gt), 1, {
    expr: gt > 16.8 ? 'determined' : 'sad', look: [0, gt > 16.8 ? -0.05 : 0.25], turn: 0,
    mouth: gt > 17.5 ? talk('ren', gt) : 0,
    hands: gt > 16.6 ? [[-150, -400 - seg(gt, 16.6, 17.4) * 20], [160, -390]] : [[-100, -260], [100, -260]],
    headTilt: 0,
  }), { scarfWind: 1.6 });
  ctx.restore();
  // niente scintilla: un vuoto pulsante sopra la mano
  const hold = seg(gt, 15.2, 16.6);
  if (hold > 0 && hold < 1) { ctx.save(); ctx.globalAlpha = (1 - hold) * 0.5; circleGlowVoid(ctx, 960 + 160 * 1.05 + 26, 860 + 60 - 430 * 1.05, 26 * hold); ctx.restore(); }
});
function circleGlowVoid(ctx, x, y, r) {
  ctx.strokeStyle = 'rgba(201,203,212,0.6)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(180,140,255,0.4)';
  ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, TAU); ctx.stroke();
}

// ======================= SCENA 2 · LA PROMESSA (19–36)
shot(19, 24.5, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.5, 1.12), 900, 620, 0, 0, gt);
  cliff(ctx, gt, { sunset: 1 });
  // corsa laterale: Ren attraversa, Pip dietro
  const run = gt * 2.1;
  const rx = 300 + (gt - 19) * 260, ry = 900 - (gt - 19) * 14;
  drawlines(ctx, gt);
  drawRen(ctx, rx, ry, 0.8, { t: q2(gt), walk: run, blink: blinkAt(gt, 2), expr: 'determined', look: [0.6, 0], turn: 0.5, scarfWind: 2.6, hands: [[-150 + Math.sin(run * TAU) * 44, -190], [150 - Math.sin(run * TAU) * 44, -190]] }, { scarfWind: 2.6 });
  drawPip(ctx, rx - 190 + Math.sin(gt * 3) * 20, ry - 240 + Math.sin(gt * 2.6) * 24, 0.62, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'happy' });
});
function drawlines(ctx, gt) { dashlines(ctx, W, H, 14, gt, 'rgba(255,255,255,0.5)', 1.6, false, seg(gt, 19.1, 19.5) * (1 - seg(gt, 23.8, 24.4)) * 0.8); }
shot(24.5, 30.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.5, 1.16), 960, 660, 0, 0, gt);
  cliff(ctx, gt, { sunset: 1 });
  // Ren sulla cima della scogliera, pugni al cielo
  const raised = seg(gt, 25.6, 26.4);
  drawRen(ctx, 780, 900, 0.9, P(q2(gt), 2, {
    expr: gt > 25.4 ? 'determined' : 'neutral', look: raised > 0 ? [0, -0.3] : [0.2, 0],
    mouth: gt > 21.5 && gt < 26.6 ? talk('ren', gt) : 0,
    hands: raised > 0 ? [[-170, -600 * raised - 150], [180, -600 * raised - 150]] : [[-140, -220], [140, -220]],
    lean: raised > 0 ? -0.12 * raised : 0, scarfWind: 2.2, blink: blinkAt(gt, 2),
  }), { scarfWind: 2.2 });
  drawPip(ctx, 1010, 900, 0.55, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'happy', flip: true });
  // vento di tramonto
  dashlines(ctx, W, H, 8, gt * 0.4, 'rgba(255,220,180,0.4)', 0.4, false, 0.5);
});
shot(30, 36.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 6.0, 1.02, -0.03), 960, 640, 0, 0, gt);
  cliff(ctx, gt, { sunset: 1 });
  // seduto sul bordo con Pip vicina, silhouette contro il sole
  const sitK = seg(gt, 30, 31);
  drawRen(ctx, 900, 880, 0.85, { t: q2(gt), blink: blinkAt(gt, 2), expr: 'smile', look: [0.15, 0.1], walk: NaN, hands: [[-90, -300 - 0], [110, -280]], headTilt: 0.04, lean: 0.06 * sitK, bendKnees: sitK }, { scarfWind: 1.4 });
  drawPip(ctx, 1120, 880, 0.52, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'happy' });
  if (gt > 31.2 && gt < 33.5) { // Pip si strofina al braccio
    drawPip(ctx, 1060 - seg(gt, 31.2, 32) * 60, 830, 0.5, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'happy' });
    sparkle(ctx, 1030, 760, 12, '#ffd0a0', Math.sin(gt * 3) * 0.5 + 0.5);
  }
  // lucciole
  for (let i = 0; i < 7; i++) {
    const a = gt * 0.7 + i * 2.2, x = 500 + Math.cos(a) * 300 + i * 60, y = 500 + Math.sin(a * 1.3) * 160;
    glow(ctx, x, y, 26, 'rgba(255,230,160,0.9)', 0.5 + 0.5 * Math.sin(gt * 2 + i));
  }
  vignette(ctx, W, H, 0.16);
});

// ======================= SCENA 3 · L'ATTACCO (36–54)
shot(36, 39.5, 'flash', (ctx, gt, lt) => {
  const hit = Math.max(0, 1 - lt / 0.5);
  cam(ctx, push(lt, 3.5, 1.1), 960, 560, -0.02, 0.5 * (1 - seg(gt, 38.4, 39.2)), gt);
  square(ctx, gt, { dusk: 1, ember: seg(gt, 36.3, 37.5) * 0.8 });
  // lacrima rossa nel cielo da cui scende la bestia
  const desc = seg(gt, 36.3, 38.0);
  const by = lerp(-500, 690, easeIn(desc));
  speedlines(ctx, 960, by - 300, 26, gt, 'rgba(255,60,50,0.6)', desc * 0.9, 7);
  drawBeast(ctx, 960, by, 0.40, { t: q2(gt), blink: 0 }, { roar: seg(gt, 37.9, 38.3) });
  // abitanti in fuga
  drawVillager(ctx, 380, 900, 0.55, { t: q2(gt), walk: gt * 2.4, blink: blinkAt(gt, 51), expr: 'shock', look: [0.4, -0.3], mouth: talk('abitante', gt), hands: [[-160, -300], [170, -320]], turn: 0.4 }, { tunic: '#8a6a48', tunicS: '#6e5236', hair: '#4a3428', hairS: '#33231a' });
  drawVillager(ctx, 620, 920, 0.5, { t: q2(gt), walk: gt * 2.2 + 1, blink: blinkAt(gt, 52), expr: 'shock', look: [0.3, -0.3], hands: [[-150, -300], [150, -300]], turn: 0.4, flip: true }, { kid: true, tunic: '#b85a7a', tunicS: '#94425c', hair: '#6b4a2c', hairS: '#4e341e' });
  drawVillager(ctx, 1500, 910, 0.55, { t: q2(gt), walk: gt * 2.3, blink: blinkAt(gt, 53), expr: 'shock', look: [-0.5, -0.2], hands: [[-160, -300], [160, -300]], turn: -0.5 }, { tunic: '#3c6274', tunicS: '#2f4f5f', hair: '#2a2a34', hairS: '#1c1c24', hairStyle: 'spiky' });
  whiteFlash(ctx, hit * 0.5);
});
shot(39.5, 46.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 6.5, 1.2, 0.1), 760, 560, 0.02, 0.35, gt);
  square(ctx, gt, { dusk: 1, ember: 1 });
  // la bestia marcia: zampate con onde d'urto
  const stompT = [41.2, 43.4, 45.6];
  let stompA = 0, stompAt = -1;
  for (const s of stompT) { if (gt >= s && gt < s + 0.8) { stompA = Math.sin((gt - s) / 0.8 * Math.PI); stompAt = s; } }
  const bx = 700 + (gt - 39.5) * 40;
  drawBeast(ctx, bx, 700, 0.44, { t: q2(gt), blink: blinkAt(gt, 61) * 0 }, { stomp: stompA > 0.3 });
  if (stompAt > 0) {
    shockRing(ctx, bx + 160 * 0.44, 880, 100 + stompA * 320, stompA, 'rgba(255,80,60,0.7)');
    speedlines(ctx, bx + 160 * 0.44, 860, 140, gt, 'rgba(255,60,40,0.5)', gt, stompA * 0.7, 6);
  }
  // magia che rimbalza: un mago lancia una sfera arancione
  const mb = seg(gt, 42.0, 43.0), fizz = seg(gt, 42.5, 43.4);
  drawVillager(ctx, 280, 900, 0.6, P(q2(gt), 55, { expr: 'determined', look: [0.6, -0.2], hands: [[250, -420], [-80, -280]], turn: 0.35 }), { tunic: '#8a5aa8', tunicS: '#6e4488', hair: '#cfd0da', hairS: '#a9abb8', hairStyle: 'long' });
  if (mb > 0 && fizz < 1) {
    const mx = lerp(400, 900, easeOut(mb)), my = lerp(560, 480, mb) - Math.sin(mb * Math.PI) * 60;
    emberBall(ctx, mx, my, 20 * (1 - fizz * 0.6), '#ff7a3c');
    if (fizz > 0) { for (let i = 0; i < 4; i++) sparkle(ctx, mx + i * 22, my - i * 14, 16 * fizz, '#ffb080', fizz); }
  }
  // fumo
  for (let i = 0; i < 5; i++) wash(ctx, 300 + i * 340 + noise1(gt * 0.5 + i) * 40, 940, 130, 'rgba(60,40,80,0.8)', 0.3);
});
function emberBall(ctx, x, y, r, col) {
  glow(ctx, x, y, r * 3.4, col, 0.9);
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.45, 0, TAU); ctx.fill();
}
shot(46, 54.0, 'cut', (ctx, gt, lt) => {
  // low angle drammatico: la bestia incombe sul gruppo del bambino
  const growl = seg(gt, 49.4, 50.4);
  const clawRaise = seg(gt, 51.8, 53.8);
  cam(ctx, 1.15 + clawRaise * 0.12, 800, 620, -0.04, 0.3 + clawRaise * 0.4, gt);
  square(ctx, gt, { night: 0.75, ember: 0.9 });
  drawBeast(ctx, 830, 640, 0.5, { t: q2(gt), blink: 0 }, { roar: growl * 0.8 });
  // artiglio che si alza (primo pianoastro)
  if (clawRaise > 0.02) {
    ctx.save();
    tone(ctx, blob([[1180, 300 + clawRaise * 260], [1500, 240 + clawRaise * 240], [1660, 420 + clawRaise * 200], [1440, 520 + clawRaise * 220]], 0.4), '#181020', '#0d0814', 10, 12, 9);
    for (let i = 0; i < 3; i++) tone(ctx, blob([[1260 + i * 120, 460 + clawRaise * 220], [1300 + i * 120, 380 + clawRaise * 230], [1330 + i * 120, 470 + clawRaise * 220]], 0.4), '#3a3450', '#2a2440', 0, 8, 6);
    ctx.restore();
    speedlines(ctx, 1400, 430 + clawRaise * 230, 16, gt, 'rgba(255,60,50,0.5)', gt, clawRaise * 0.6, 6);
  }
  // gruppo in basso: il bambino e due abitanti
  drawVillager(ctx, 420, 1000, 0.5, P(q2(gt), 56, { expr: 'shock', look: [0.4, -0.5], hands: [[-120, -280], [120, -280]] }), { kid: true, tunic: '#ffd84d', tunicS: '#d8a828', hair: '#4a3428', hairS: '#33231a', hairStyle: 'spiky', blush: true });
  drawVillager(ctx, 240, 1020, 0.55, P(q2(gt), 57, { expr: 'worry', look: [0.5, -0.3], hands: [[-110, -300], [140, -260]] }), { tunic: '#8a6a48', tunicS: '#6e5236', hair: '#4a3428', hairS: '#33231a' });
  drawVillager(ctx, 600, 1030, 0.5, P(q2(gt), 58, { expr: 'shock', look: [0.2, -0.4], hands: [[-120, -280], [110, -300]], flip: true }), { kid: true, tunic: '#b85a7a', tunicS: '#94425c', hair: '#6b4a2c', hairS: '#4e341e' });
  // accelerazione finale: lo schermo si stringe
  const tighten = seg(gt, 52.6, 54.0);
  if (tighten > 0) speedlines(ctx, 960, 620, 180, 26, gt, 'rgba(10,5,20,0.8)', tighten * 0.85, 10);
  if (gt > 53.6) tint(ctx, `rgba(40,8,20,${seg(gt, 53.6, 54.0) * 0.35})`);
});

// ======================= SCENA 4 · IL VINCOLO (54–72)
shot(54, 57.0, 'cut', (ctx, gt, lt) => {
  const hit = Math.max(0, 1 - lt / 0.45);
  cam(ctx, push(lt, 3.0, 1.5, 0.1), 900, 640, 0, hit * 0.8, gt);
  square(ctx, gt, { night: 0.8, ember: 0.85 });
  // Ren che si para davanti al bambino, polvere e speed lines
  const dive = seg(gt, 54.0, 54.6);
  drawlines2(ctx, gt, dive * 0.9);
  drawRen(ctx, 900, 950, 0.95, { t: q2(gt), blink: blinkAt(gt, 1), expr: 'determined', look: [0, -0.2], walk: NaN, hands: [[-230, -420], [240, -430]], lean: -0.1, scarfWind: 3 }, { scarfWind: 3 });
  // bambino protetto dietro
  drawVillager(ctx, 1150, 970, 0.52, P(q2(gt), 56, { expr: 'awe', look: [-0.5, -0.1], hands: [[-100, -300], [90, -280]], turn: -0.3 }), { kid: true, tunic: '#ffd84d', tunicS: '#d8a828', hair: '#4a3428', hairS: '#33231a', hairStyle: 'spiky', blush: true });
  // polvere d'atterraggio
  for (let i = 0; i < 5; i++) wash(ctx, 900 + Math.cos(i * 1.3) * 120 * dive, 950, 60 * (1 - dive * 0.5), 'rgba(200,190,210,0.7)', dive * 0.5);
  // la zampa con l'artiglio in alto
  tone(ctx, blob([[520 - hit * 30, 180], [900, 120], [1120, 300], [860, 400]], 0.4), '#181020', '#0d0814', 10, 12, 9);
  whiteFlash(ctx, hit * 0.45);
});
function drawlines2(ctx, gt, a) { dashlines(ctx, W, H, 16, gt * 2, 'rgba(255,255,255,0.55)', 2.2, false, a); }
shot(57, 62.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.0, 1.24, 0.1), 960, 560, 0, 0, gt);
  square(ctx, gt, { night: 0.8, ember: 0.7 });
  // Ren dichiara il Vincolo; mezzo busto
  drawRen(ctx, 960, 1060, 1.15, P(q2(gt), 1, {
    expr: 'determined', look: [0, 0.05], walk: NaN,
    mouth: talk('ren', gt),
    hands: [[-160, -480], [170, -480]], scarfWind: 1.8, blink: blinkAt(gt, 1),
  }), { scarfWind: 1.8 });
  // Pip si illumina di grigio
  const pipGlow = seg(gt, 59.2, 60.2);
  if (pipGlow > 0) drawPip(ctx, 1380, 1000, 0.5, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'neutral' }, { cenere: pipGlow });
  else drawPip(ctx, 1380, 1000, 0.5, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'worry' });
});
shot(62, 72.0, 'whoosh', (ctx, gt, lt) => {
  const silenceK = gt > 71.4 ? 1 : 0;
  cam(ctx, push(lt, 9.4, 1.05, 0.16), 960, 600, 0, seg(gt, 60.3, 61.2) * 0.35, gt);
  square(ctx, gt, { night: 0.85, ember: 0.55 });
  // potere che si accumula: anelli grigi, particelle che salgono, capelli che luccicano
  const power = seg(gt, 62.0, 71.2);
  drawRen(ctx, 960, 1010, 1.22, P(q2(gt), 1, {
    expr: gt > 70.2 ? 'determined' : 'determined', look: [0, -0.1], walk: NaN,
    hands: [[-190, -500], [200, -500]], scarfWind: 2.4 + power * 2, blink: gt > 69 ? 0 : blinkAt(gt, 1),
  }), { scarfWind: 2.4 + power * 2 });
  // fiammella grigia sul petto
  const fl = seg(gt, 62.4, 63.4);
  if (fl > 0) {
    sparkFlame(ctx, 960, 560, 0.85 + power * 0.55, '#c9cbd4', '#9aa0b4', gt, { glowCol: 'rgba(180,140,255,0.75)', glowK: 1 + power });
    if (fl < 1) sparkle(ctx, 960, 560, 40 * fl, '#fff', 1 - fl);
  }
  for (let i = 0; i < 3; i++) shockRing(ctx, 960, 560, (gt * 160 + i * 160) % 480 + 60, 0.28 * power, 'rgba(201,203,212,0.8)');
  ashMotes(ctx, 960, 700, 420, 26, gt, power, '#e6e8f2');
  // aria che vibra
  dashlines(ctx, W, H, 10, gt, 'rgba(230,232,244,0.4)', 1.2, true, power * 0.5 * (1 - silenceK));
  // NARRATORE
  // (voce in timeline)
  // il silenzio finale: tutto si ferma
  if (gt > 71.4) { tint(ctx, `rgba(12,6,24,${seg(gt, 71.4, 72.0) * 0.55})`); }
});

// ======================= SCENA 5 · CENERE (72–90)
shot(72, 75.5, 'flash', (ctx, gt, lt) => {
  const boom = seg(gt, 72.25, 72.5);
  cam(ctx, push(lt, 3.3, 1.0, 0.1), 960, 540, 0, boom * 1.2, gt);
  square(ctx, gt, { night: 0.7, ember: 0.3 });
  // la bestia si dissolve in cenere argentea (dietro l'esplosione)
  const dis = seg(gt, 73.0, 74.8);
  if (dis < 1) {
    ctx.save(); ctx.globalAlpha = 1 - dis;
    drawBeast(ctx, 960, lerp(640, 500, dis), 0.42 * (1 - dis * 0.25), { t: q2(gt), blink: 0 }, {});
    ctx.restore();
    dissolve(ctx, 960, 560, 320 * dis, gt, (1 - dis) * 0.9);
  }
  // esplosione a corona (davanti)
  const kr = seg(gt, 72.25, 74.6);
  crownWave(ctx, 960, 600, 140 + kr * 620, (1 - seg(gt, 73.8, 75.4)) * 1.0);
  shockRing(ctx, 960, 600, 200 + kr * 900, (1 - kr) * 0.9, 'rgba(230,232,244,0.9)');
  shockRing(ctx, 960, 600, 120 + kr * 640, (1 - kr) * 0.6, 'rgba(180,140,255,0.8)');
  speedlines(ctx, 960, 600, 200, 760, 40, gt, 'rgba(240,242,255,0.85)', (1 - seg(gt, 73.2, 74.6)) * 0.9, 9);
  ashBurst(ctx, 960, 600, 700, 40, gt - 72.25, 12, 1 - seg(gt, 74.0, 75.4));
  whiteFlash(ctx, Math.max(0, 1 - lt / 0.35) * 0.85);
});
shot(75.5, 80.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.5, 1.15, 0.08), 960, 620, 0, 0, gt);
  square(ctx, gt, { night: 0.6, ember: 0 });
  // craterese di cenere luminosa
  tone(ctx, ellipse(960, 940, 420, 80), '#6a6478', '#4e4860', 0, 8, 0);
  wash(ctx, 960, 940, 380, 'rgba(201,203,212,0.8)', 0.4);
  ashMotes(ctx, 960, 880, 360, 20, gt, 0.7, '#e6e8f2');
  // Ren in ginocchio che ansima
  const kneel = seg(gt, 75.6, 76.4);
  drawRen(ctx, 960, 1000, 1.0, { t: q2(gt), blink: blinkAt(gt, 1), expr: 'awe', look: [0, 0.15], walk: NaN, kneelK: kneel, mouth: gt > 77 ? talk('ren', gt) : 0, hands: [[-120, -330], [120, -330]], headTilt: 0.1, scarfWind: 0.8 }, { scarfWind: 0.8 });
  // folla al hands sui bordi
  drawVillager(ctx, 360, 950, 0.5, P(q2(gt), 57, { expr: 'shock', look: [0.6, 0], hands: [[-100, -280], [100, -280]] }), { tunic: '#8a6a48', tunicS: '#6e5236', hair: '#4a3428', hairS: '#33231a' });
  drawVillager(ctx, 1580, 950, 0.5, P(q2(gt), 58, { expr: 'shock', look: [-0.6, 0], hands: [[-100, -280], [100, -280]] }), { tunic: '#3c6274', tunicS: '#2f4f5f', hair: '#2a2a34', hairS: '#1c1c24', hairStyle: 'spiky' });
});
shot(80, 84.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.5, 1.3, 0.06), 820, 620, 0, 0, gt);
  square(ctx, gt, { night: 0.5 });
  tone(ctx, ellipse(960, 950, 400, 70), '#6a6478', '#4e4860', 0, 8, 0);
  wash(ctx, 960, 950, 360, 'rgba(201,203,212,0.7)', 0.35);
  // il bambino corre da Ren
  const run = seg(gt, 80.1, 81.2);
  const bx = lerp(1350, 1180, easeOut(run));
  drawVillager(ctx, bx, 990, 0.62, { t: q2(gt), blink: blinkAt(gt, 56), expr: 'happy', look: [-0.5, 0], walk: run > 0 && run < 1 ? gt * 2.6 : NaN, mouth: gt > 81 ? talk('bambino', gt) : 0, hands: [[-140, -350], [140, -350]], turn: -0.3 }, { kid: true, tunic: '#ffd84d', tunicS: '#d8a828', hair: '#4a3428', hairS: '#33231a', hairStyle: 'spiky', blush: true });
  // Ren che si rialza guarda il bambino
  drawRen(ctx, 760, 1010, 0.95, P(q2(gt), 1, { expr: 'smile', look: [0.4, 0], walk: NaN, kneelK: 0.4, mouth: gt > 77 && gt < 79.6 ? talk('ren', gt) : 0, hands: [[-110, -300], [110, -300]], headTilt: 0.04, scarfWind: 0.8 }), { scarfWind: 0.8 });
  drawVillager(ctx, 300, 960, 0.48, P(q2(gt), 57, { expr: 'awe', look: [0.6, 0], hands: [[-100, -280], [100, -280]] }), { tunic: '#8a6a48', tunicS: '#6e5236', hair: '#4a3428', hairS: '#33231a' });
  drawVillager(ctx, 1600, 960, 0.48, P(q2(gt), 58, { expr: 'awe', look: [-0.6, 0], hands: [[-100, -280], [100, -280]] }), { tunic: '#3c6274', tunicS: '#2f4f5f', hair: '#2a2a34', hairS: '#1c1c24', hairStyle: 'spiky' });
});
shot(84.5, 90.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.5, 1.45, 0.12), 960, 560, 0, 0, gt);
  square(ctx, gt, { night: 0.45 });
  // la Scintilla Grigia fluttua sopra la mano di Ren
  drawRen(ctx, 830, 1020, 1.1, P(q2(gt), 1, { expr: 'awe', look: [0.35, -0.2], walk: NaN, hands: [[150, -360], [-120, -300]], turn: 0.05, scarfWind: 0.9 }), { scarfWind: 0.9 });
  sparkFlame(ctx, 1060, 620, 0.9 + Math.sin(gt * 2) * 0.06, '#c9cbd4', '#9aa0b4', gt, { glowCol: 'rgba(180,140,255,0.7)', glowK: 1.3 });
  ashMotes(ctx, 1060, 660, 200, 12, gt, 0.6, '#cfd3e0');
  // Pip atterra sulla spalla
  const land = seg(gt, 86.0, 86.6);
  drawPip(ctx, 660, 700 - (1 - easeOut(land)) * 260, 0.5, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'neutral', flip: true }, { cenere: 0.5 });
  // folla che si fa da parte (paura e stupore)
  drawVillager(ctx, 300, 980, 0.45, P(q2(gt), 57, { expr: 'worry', look: [0.7, 0], hands: [[-130, -300], [90, -320]], turn: 0.2 }), { tunic: '#8a6a48', tunicS: '#6e5236', hair: '#4a3428', hairS: '#33231a' });
  drawVillager(ctx, 1660, 980, 0.45, P(q2(gt), 58, { expr: 'worry', look: [-0.7, 0], hands: [[-90, -320], [130, -300]], turn: -0.2 }), { tunic: '#3c6274', tunicS: '#2f4f5f', hair: '#2a2a34', hairS: '#1c1c24', hairStyle: 'spiky' });
  if (land >= 1 && gt < 87.4) for (let i = 0; i < 3; i++) wash(ctx, 660, 716, 40 * (1 - seg(gt, 86.6, 87.4)), 'rgba(210,205,225,0.6)', 0.4);
});

// ======================= SCENA 6 · IL RICORDO PERSO (90–108)
shot(90, 93.5, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 1.3, 0.05), 1060, 560, 0, 0, gt);
  square(ctx, gt, { night: 0.35 });
  drawRen(ctx, 830, 1020, 1.1, P(q2(gt), 1, { expr: 'worry', look: [0.4, -0.25], walk: NaN, hands: [[150, -360], [-120, -300]], scarfWind: 0.8 }), { scarfWind: 0.8 });
  // la scintilla pulsa e diventa bianca
  const pk = pulse(gt, 91.0, 1.6) + pulse(gt, 92.4, 1.1);
  sparkFlame(ctx, 1060, 620, 0.9 + pk * 0.3, '#c9cbd4', '#9aa0b4', gt, { glowCol: 'rgba(220,215,255,0.8)', glowK: 1.5 + pk * 2 });
  const white = seg(gt, 92.6, 93.5);
  if (white > 0) whiteFlash(ctx, white * 0.95);
});
shot(93.5, 99.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 6.0, 1.04, 0.02), 960, 620, 0, 0, gt);
  memoryVoid(ctx, gt, {});
  // Ren piccolo raggiunge la figura che canta
  const walk = seg(gt, 93.8, 95.6);
  drawMemoryFigure(ctx, 1240, 980, 1.0, { t: q2(gt) }, {});
  drawRen(ctx, lerp(560, 860, easeOut(walk)), 1000, 0.85, P(q2(gt), 1, { expr: 'smile', look: [0.5, 0], walk: walk > 0 && walk < 1 ? gt * 1.8 : NaN, hands: [[-120, -240], [120, -240]], turn: 0.35, scarfWind: 0.4, blush: true }), { scarfWind: 0.4 });
  // i bordi cominciano a bruciare come cenere
  const burn = seg(gt, 96.5, 99.5);
  burnEdges(ctx, gt, burn * 0.5);
  if (burn > 0.1) blurPulse(ctx, 0.5 * burn);
});
function burnEdges(ctx, gt, k) {
  if (k <= 0) return;
  const R = rng(88);
  ctx.save();
  for (let i = 0; i < 40; i++) {
    const side = i % 4;
    const p = R();
    let x, y;
    if (side === 0) { x = p * W; y = k * 140 * (0.4 + R()); }
    else if (side === 1) { x = p * W; y = H - k * 140 * (0.4 + R()); }
    else if (side === 2) { x = k * 220 * (0.4 + R()); y = p * H; }
    else { x = W - k * 220 * (0.4 + R()); y = p * H; }
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = i % 3 ? '#c9cbd4' : '#b48cff';
    ctx.beginPath(); ctx.arc(x, y, 6 + R() * 16, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function blurPulse(ctx, k) { tint(ctx, `rgba(255,240,220,${k * 0.16})`); }
shot(99.5, 104.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.5, 1.12, -0.02), 960, 600, 0, 0, gt);
  memoryVoid(ctx, gt, {});
  // la figura si sfalda in cenere, dal basso verso l'alto
  const dis = seg(gt, 99.6, 103.0);
  ctx.save(); ctx.globalAlpha = 1 - dis;
  ctx.translate(0, dis * 30); ctx.scale(1 - dis * 0.06, 1 - dis * 0.06);
  drawMemoryFigure(ctx, 1240, 980, 1.0, { t: q2(gt) }, {});
  ctx.restore();
  dissolve(ctx, 1240, 600, 340 * dis, gt, (1 - dis * 0.3) * 0.9);
  ashMotes(ctx, 1240, 560, 300, 22, gt, dis, '#e6e8f2');
  // Ren che si aggrappa
  drawRen(ctx, 620, 1010, 0.9, P(q2(gt), 1, { expr: gt > 101 ? 'sad' : 'shock', look: [0.6, 0.1], walk: NaN, hands: [[240, -430], [180, -350]], turn: 0.4, mouth: gt > 95 && gt < 98.6 ? talk('ren', gt) : 0, scarfWind: 0.4 }), { scarfWind: 0.4 });
  burnEdges(ctx, gt, 0.5 + seg(gt, 99.5, 103.4) * 0.5);
  const dark = seg(gt, 103.0, 104.0);
  if (dark > 0) tint(ctx, `rgba(24,14,40,${dark * 0.8})`);
});
shot(104, 108.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.5, 0.08), 960, 600, 0, 0, gt);
  square(ctx, gt, { night: 0.75 });
  // Ren vuoto, lo sguardo perso; Pip sulla spalla, triste
  drawRen(ctx, 960, 1030, 1.15, P(q2(gt), 1, { expr: 'sad', look: [-0.1, 0.35], walk: NaN, hands: [[-100, -260], [100, -260]], headTilt: 0.1, scarfWind: 0.6, blink: blinkAt(gt, 1) * 0.7 }), { scarfWind: 0.6 });
  drawPip(ctx, 700, 660, 0.48, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'neutral', flip: true });
  // Pip lecca la guancia
  if (gt > 105.2 && gt < 106.4) { drawPip(ctx, 712 + Math.sin(gt * 14) * 6, 640, 0.48, { t: q2(gt), blink: 0.9, flip: true }); }
  // la scintilla grigia ora è piccola, debole
  sparkFlame(ctx, 1210, 700, 0.55, '#c9cbd4', '#9aa0b4', gt, { glowCol: 'rgba(180,140,255,0.5)', glowK: 0.8 });
  vignette(ctx, W, H, 0.3);
});

// ======================= SCENA 7 · KAIRA E BROKK (108–126)
shot(108, 112.5, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.5, 1.05), 960, 560, 0, 0, gt);
  square(ctx, gt, { night: 0.5, px: 0 });
  // la nave volante arriva in picchiata e si ferma
  const arr = easeOut(seg(gt, 108.2, 110.0));
  ship(ctx, lerp(-700, 1180, arr), lerp(140, 330, arr) + Math.sin(gt * 1.2) * 8, 0.9, gt, { trail: arr < 0.98 });
  // Kaira salta giù e atterra
  const jump = seg(gt, 110.4, 110.9), land = seg(gt, 110.9, 111.5);
  const ky = lerp(360, 980, easeIn(jump));
  if (land <= 0) drawKaira(ctx, 900, ky, 0.85, { t: q2(gt), blink: blinkAt(gt, 3), expr: 'determined', look: [0, 0.3], walk: NaN, hands: [[-160, -300], [170, -280]], capeWind: 2.4 }, { capeWind: 2.4 });
  else {
    drawKaira(ctx, 900, 980, 0.85, { t: q2(gt), blink: blinkAt(gt, 3), expr: 'determined', walk: NaN, hands: [[-240, -160], [240, -160]], lean: (1 - easeOut(land)) * 0.2, capeWind: 2 }, { capeWind: 2 });
    if (land < 1) for (let i = 0; i < 4; i++) wash(ctx, 900 + Math.cos(i * 1.6) * 150 * (1 - land), 980, 50, 'rgba(210,205,225,0.7)', 0.5 * (1 - land));
    shockRing(ctx, 900, 975, 30 + land * 130, (1 - land) * 0.6, 'rgba(127,216,200,0.8)');
  }
  // Ren e Pip guardano dal basso
  drawRen(ctx, 480, 1020, 0.9, P(q2(gt), 1, { expr: 'shock', look: [0.5, -0.4], walk: NaN, hands: [[-110, -280], [110, -280]], turn: 0.15 }), { scarfWind: 1 });
  drawPip(ctx, 330, 800, 0.42, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'neutral' });
});
shot(112.5, 116.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.35, 0.05), 900, 600, 0, 0, gt);
  square(ctx, gt, { night: 0.45 });
  ship(ctx, 1560, 330, 0.75, gt, {});
  // Kaira esamina Ren, pugnali girati
  drawKaira(ctx, 880, 1000, 1.05, P(q2(gt), 3, {
    expr: 'smirk', look: [-0.35, 0.05], turn: -0.25, headTilt: -0.06,
    mouth: talk('kaira', gt),
    hands: [[-190, -430], [150, -380]], daggers: true, capeWind: 1.8, blink: blinkAt(gt, 3),
  }), { daggers: true, capeWind: 1.8 });
  // Ren in guardia esitante
  drawRen(ctx, 300, 1020, 0.85, P(q2(gt), 1, { expr: 'worry', look: [0.6, 0], walk: NaN, hands: [[-140, -350], [120, -330]], turn: 0.3, mouth: 0 }), { scarfWind: 1 });
  drawPip(ctx, 180, 800, 0.4, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'neutral' });
});
shot(116.5, 119.0, 'cut', (ctx, gt, lt) => {
  const hit = Math.max(0, 1 - lt / 0.4);
  cam(ctx, 1.1, 1100, 620, 0, hit * 1.1, gt);
  square(ctx, gt, { night: 0.45 });
  // Brokk atterra: terremoto, sassi che rimbalzano
  const land = seg(gt, 116.6, 117.3);
  drawBrokk(ctx, 1220, 990, 0.8, { t: q2(gt), blink: blinkAt(gt, 4), expr: 'happy', walk: NaN, mouth: 0.6, hands: [[-180, -300], [190, -320]], headTilt: -0.05, lean: (1 - easeOut(land)) * 0.14 });
  if (land < 1) {
    shockRing(ctx, 1220, 985, 40 + land * 220, (1 - land) * 0.8, 'rgba(159,224,138,0.7)');
    for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.4, d = (gt - 116.6) * 500; ctx.globalAlpha = Math.max(0, 1 - (gt - 116.6) * 1.6); tone(ctx, circle(1220 + Math.cos(a) * (100 + d), 970 - Math.abs(Math.sin(i * 2.2)) * 200 * (1 - (gt - 116.6)), 14 + i * 3), '#8a7f9e', '#6a6180', 0, 6, 5); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) wash(ctx, 1220 + Math.cos(i * 1.6) * 170 * (1 - land), 985, 60, 'rgba(210,205,225,0.7)', 0.5 * (1 - land));
  }
  // spiedino nella mano
  ctx.save(); ctx.translate(1220 + 0.8 * 190, 990 - 0.8 * 320); ctx.rotate(-0.4);
  line(ctx, [[0, 50], [0, -90]], 9, '#7a5a38');
  for (const [dy, r] of [[-72, 20], [-40, 24], [-8, 21]]) flat(ctx, circle(0, dy, r), '#e06a4f', 5);
  ctx.restore();
  // spallata di Ren
  drawRen(ctx, 420, 1030, 0.8, P(q2(gt), 1, { expr: 'shock', look: [0.7, -0.1], walk: NaN, hands: [[-100, -280], [100, -280]], turn: 0.25 }), { scarfWind: 1 });
  whiteFlash(ctx, hit * 0.3);
});
shot(119.0, 126.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 7.0, 1.18, 0.04), 960, 600, 0, 0, gt);
  square(ctx, gt, { night: 0.4 });
  ship(ctx, 1620, 320, 0.7, gt, {});
  // Brokk parla con la bocca piena, poi Ren si presenta
  drawBrokk(ctx, 1330, 1000, 0.75, P(q2(gt), 4, {
    expr: 'happy', blink: blinkAt(gt, 4), mouth: gt < 120.4 ? talk('brokk', gt) : 0.35,
    hands: [[-170, -340], [200, -300]], headTilt: -0.04,
  }));
  ctx.save(); ctx.translate(1330 + 0.75 * 200, 1000 - 0.75 * 300); ctx.rotate(-0.4);
  line(ctx, [[0, 50], [0, -90]], 9, '#7a5a38');
  for (const [dy, r] of [[-72, 20], [-40, 24], [-8, 21]]) flat(ctx, circle(0, dy, r), '#e06a4f', 5);
  ctx.restore();
  // Ren fa un passo avanti e si presenta
  const step = seg(gt, 120.8, 121.6);
  drawRen(ctx, lerp(560, 700, easeOut(step)), 1030, 0.95, P(q2(gt), 1, {
    expr: 'determined', look: [0.35, 0], walk: step > 0 && step < 1 ? gt * 1.6 : NaN,
    mouth: gt > 121.4 ? talk('ren', gt) : 0,
    hands: gt > 122.4 ? [[60, -560], [150, -200]] : [[-120, -260], [120, -260]],
    scarfWind: 1.4, blink: blinkAt(gt, 1),
  }), { scarfWind: 1.4 });
  drawKaira(ctx, 180, 1010, 0.8, P(q2(gt), 3, { expr: 'smirk', look: [0.5, 0], turn: 0.2, hands: [[-100, -300], [120, -280]], capeWind: 1.6 }), { capeWind: 1.6 });
  drawPip(ctx, 60, 790, 0.4, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'happy' });
  if (gt > 121.6 && gt < 122.2) sparkle(ctx, 700, 480, 40 * (1 - seg(gt, 121.6, 122.2)), '#ffe8b0', 0.8);
});

// ======================= SCENA 8 · L'INVITO (126–144)
shot(126, 131.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.5, 1.22, 0.04), 900, 580, 0, 0, gt);
  square(ctx, gt, { night: 0.3 });
  ship(ctx, 1500, 300, 0.85, gt, {});
  // simbolo della cometa che brilla sulla vela
  cometSymbol(ctx, 1500, 300, 46, '#7fd8c8', 0.5 + 0.5 * Math.sin(gt * 2));
  // Kaira porge la mano
  drawKaira(ctx, 1020, 1010, 1.05, P(q2(gt), 3, {
    expr: 'smile', look: [-0.45, 0], turn: -0.3, headTilt: -0.05,
    mouth: talk('kaira', gt), blink: blinkAt(gt, 3),
    hands: [[-330, -430], [140, -330]], capeWind: 2,
  }), { capeWind: 2 });
  // glow sulla mano tesa
  glow(ctx, 1020 - 330 * 1.05 + 0, 1010 - 430 * 1.05, 60, 'rgba(127,216,200,0.8)', 0.6 + 0.3 * Math.sin(gt * 3));
  drawRen(ctx, 460, 1030, 0.9, P(q2(gt), 1, { expr: 'awe', look: [0.6, 0], walk: NaN, hands: [[-110, -280], [110, -280]], turn: 0.2, scarfWind: 1.2 }), { scarfWind: 1.2 });
  drawPip(ctx, 320, 810, 0.4, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'neutral' });
});
shot(131.5, 136.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.5, 1.5, 0.1), 960, 600, 0, 0, gt);
  square(ctx, gt, { night: 0.3 });
  // Ren esita: micro-flashback
  drawRen(ctx, 960, 1040, 1.15, P(q2(gt), 1, { expr: 'worry', look: [0.2, 0.15], walk: NaN, hands: [[-100, -280], [100, -280]], headTilt: 0.06, scarfWind: 0.8 }), { scarfWind: 0.8 });
  // tre flash: derisione, bestia, cenere della madre
  const flashes = [[132.5, 'mock'], [133.1, 'beast'], [133.7, 'ash']];
  for (const [ft, kind] of flashes) {
    const k = pulse(gt, ft, 0.6);
    if (k > 0.02) {
      ctx.save(); ctx.globalAlpha = k * 0.85;
      flat(ctx, rrect(W / 2 - 330, 260, 660, 340, 30), '#f3e6cf', 8, '#221529');
      ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 324, 266, 648, 328); ctx.clip();
      if (kind === 'mock') { drawVillager(ctx, W / 2 - 150, 560, 0.45, P(q2(gt), 41, { expr: 'closedhappy', hands: [[160, -300], [-60, -260]] }), { tunic: '#c96f3f', tunicS: '#a35230', hair: '#4a3428', hairS: '#33231a', hairStyle: 'spiky' }); drawRen(ctx, W / 2 + 170, 580, 0.42, P(q2(gt), 1, { expr: 'sad', look: [-0.3, 0.3], hands: [[-80, -220], [80, -220]] }), { scarfWind: 0.5 }); }
      else if (kind === 'beast') { drawBeast(ctx, W / 2, 600, 0.22, { t: q2(gt), blink: 0 }, { roar: 0.6 }); }
      else { drawMemoryFigure(ctx, W / 2, 560, 0.5, { t: q2(gt) }, {}); dissolve(ctx, W / 2, 380, 120, gt, 0.7); }
      ctx.restore();
      ctx.restore();
    }
  }
  // decisione
  const resolve = seg(gt, 134.6, 135.6);
  if (resolve > 0) { drawRen(ctx, 960, 1040, 1.15, P(q2(gt), 1, { expr: 'determined', look: [0.3, -0.05], walk: NaN, hands: [[-140, -380], [150, -380]], scarfWind: 1.6, blink: 0 }), { scarfWind: 1.6 }); }
});
shot(136.0, 140.0, 'cut', (ctx, gt, lt) => {
  const hit = Math.max(0, 1 - lt / 0.4);
  cam(ctx, push(lt, 4.0, 1.25, 0.03), 960, 600, 0, hit * 0.3, gt);
  square(ctx, gt, { night: 0.25 });
  // stretta di mano: esplosione di scintille aqua + grigie
  const clasp = seg(gt, 138.9, 139.4);
  drawKaira(ctx, 1120, 1020, 1.0, P(q2(gt), 3, { expr: 'smile', look: [-0.5, 0], turn: -0.3, mouth: 0, hands: clasp > 0 ? [[-260, -430], [140, -330]] : [[-330, -430], [140, -330]], capeWind: 2 }), { capeWind: 2 });
  drawRen(ctx, 800, 1030, 1.0, P(q2(gt), 1, { expr: 'determined', look: [-0.4, 0], walk: NaN, mouth: gt < 138.4 ? talk('ren', gt) : 0, hands: clasp > 0 ? [[330, -420], [-120, -300]] : [[-130, -300], [280, -420]], turn: -0.25, scarfWind: 1.8, blink: blinkAt(gt, 1) }), { scarfWind: 1.8 });
  if (clasp > 0) {
    const hx = 800 + 330 * 1.0, hy = 1030 - 420 * 1.0;
    for (let i = 0; i < 5; i++) sparkle(ctx, hx + noise1(gt * 5 + i * 2) * 60, hy + noise1(gt * 4 + i) * 50, 16 + i * 4, i % 2 ? '#7fd8ff' : '#e6e8f2', (1 - seg(gt, 139.0, 139.8)));
    shockRing(ctx, hx, hy, 20 + seg(gt, 139.0, 139.8) * 160, (1 - seg(gt, 139.0, 139.9)) * 0.8, 'rgba(127,216,255,0.8)');
  }
  // Pip gira contenta
  drawPip(ctx, 480, 760 + Math.sin(gt * 6) * 16, 0.42, { t: q2(gt * 2), blink: blinkAt(gt, 9), expr: 'happy' });
  whiteFlash(ctx, hit * 0.35);
});
shot(140, 144.0, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.08), 960, 580, 0, 0, gt);
  square(ctx, gt, { night: 0.2, px: (gt - 140) * 0.3 });
  ship(ctx, 1420, 290, 0.9, gt, {});
  cometSymbol(ctx, 1420, 290, 50, '#7fd8c8', 0.5 + 0.5 * Math.sin(gt * 2.4));
  // il gruppo cammina verso la nave
  const walk = gt * 1.5;
  drawRen(ctx, 620 + (gt - 140) * 60, 1010, 0.85, { t: q2(gt), walk, blink: blinkAt(gt, 1), expr: 'determined', look: [0.5, 0], turn: 0.4, scarfWind: 1.8, hands: [[-140 + Math.sin(walk * TAU) * 40, -220], [140 - Math.sin(walk * TAU) * 40, -220]] }, { scarfWind: 1.8 });
  drawKaira(ctx, 860 + (gt - 140) * 60, 1000, 0.8, { t: q2(gt), walk: walk + 0.3, blink: blinkAt(gt, 3), expr: 'smirk', look: [0.5, 0], turn: 0.35, capeWind: 2.2, hands: [[-130 + Math.sin((walk + 0.3) * TAU) * 36, -210], [130 - Math.sin((walk + 0.3) * TAU) * 36, -210]] }, { capeWind: 2.2 });
  drawBrokk(ctx, 1130 + (gt - 140) * 60, 1030, 0.62, { t: q2(gt), walk: walk + 0.6, blink: blinkAt(gt, 4), expr: 'happy', mouth: 0.4, hands: [[-160, -280], [170, -260]] });
  drawPip(ctx, 500 + (gt - 140) * 60, 700 + Math.sin(gt * 3) * 20, 0.4, { t: q2(gt), blink: blinkAt(gt, 9), expr: 'happy' });
});

// ======================= SCENA 9 · L'OMBRA DORATA (144–162)
shot(144, 147.5, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 1.1), 1180, 560, 0, 0, gt);
  tower(ctx, gt, { feather: seg(gt, 145.2, 146.2) });
  // Vexar con il cannocchiale di luce
  const wx = 1240, wy = 1010;
  drawVexar(ctx, wx, wy, 1.05, P(q2(gt), 5, { expr: 'smirk', look: [-0.4, 0.1], turn: -0.3, headTilt: 0.04, hands: [[-260, -430], [200, -360]], capeWind: 1.6, blink: blinkAt(gt, 5) }), { capeWind: 1.6 });
  lightScope(ctx, wx - 260 * 1.05, wy - 430 * 1.05, gt, -0.12);
});
function lightScope(ctx, x, y, gt, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.sin(gt * 1.4) * 0.02);
  glow(ctx, 0, 0, 190, 'rgba(255,216,110,0.55)', 0.85);
  tone(ctx, blob([[-80, -20], [80, -16], [80, 16], [-80, 20]], 0.3), '#ffd84d', '#d8a840', 0, 7, 6);
  glow(ctx, -84, 0, 70, 'rgba(255,240,180,0.9)', 0.9);
  ctx.restore();
}
shot(147.5, 151.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.5, 1.18, 0.06), 960, 470, 0, 0, gt);
  tower(ctx, gt, { feather: 1 });
  // primo piano di Vexar: la Cenere è tornata (testa e busto in campo)
  drawVexar(ctx, 960, 1560, 1.45, P(q2(gt), 5, {
    expr: 'smirk', look: [-0.3, 0.1], turn: -0.25, headTilt: 0.05,
    mouth: talk('vexar', gt), blink: blinkAt(gt, 5),
    hands: [[-220, -560], [240, -500]], capeWind: 1.4,
  }), { capeWind: 1.4 });
  // occhio dorato che luccica
  glow(ctx, 960 + 36, 1560 - 745 * 1.45, 46, 'rgba(255,216,110,0.9)', 0.4 + 0.4 * Math.sin(gt * 2.2));
});
shot(151.0, 156.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.5, 1.15, 0.03), 1050, 580, 0, 0, gt);
  tower(ctx, gt, { feather: 1 });
  // Vexar di spallamento con il soldato che si inginocchia
  drawVexar(ctx, 700, 1030, 1.0, P(q2(gt), 5, { expr: 'smirk', look: [0.3, 0.1], turn: 0.3, mouth: gt > 153 ? talk('vexar', gt - 0.2) : 0, hands: [[-120, -350], [180, -330]], capeWind: 1.8, blink: blinkAt(gt, 5) }), { capeWind: 1.8 });
  const kneel = seg(gt, 150.8, 151.6);
  drawVillager(ctx, 1420, 1060 - (1 - easeOut(kneel)) * 0, 0.72, { t: q2(gt), blink: blinkAt(gt, 62), expr: 'worry', look: [-0.6, 0.1], walk: NaN, kneelK: kneel, mouth: gt > 150.8 && gt < 152.4 ? talk('soldato', gt) : 0, hands: [[-140, -300], [140, -300]], turn: -0.3 }, { tunic: '#8a7a5e', tunicS: '#6e6048', hair: '#3e2a20', hairS: '#2a1b14', hairStyle: 'hatless', pants: '#3e3428', pantsS: '#2e261e' });
  // elmo del soldato
  tone(ctx, blob([[1420 - 58, 1060 - 720 * 0.72], [1420 + 58, 1060 - 720 * 0.72], [1420 + 46, 1060 - 660 * 0.72], [1420 - 46, 1060 - 660 * 0.72]], 0.3), '#a8a2b4', '#847e94', 0, 6, 6);
});
shot(156.5, 162.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.5, 1.25, -0.02), 1120, 520, 0, 0, gt);
  tower(ctx, gt, { feather: 1.4 });
  // Vexar si volta: sorriso minaccioso, piume dorate
  drawVexar(ctx, 1150, 1080, 1.15, P(q2(gt), 5, { expr: 'smirk', look: [-0.25, 0.15], turn: -0.2, headTilt: 0.07, mouth: 0, hands: [[-100, -300], [240, -560]], capeWind: 2.2, blink: blinkAt(gt, 5) }), { capeWind: 2.2 });
  glow(ctx, 1150, 1080 - 745 * 1.15, 130, 'rgba(255,216,110,0.5)', 0.5);
  for (let i = 0; i < 6; i++) {
    const ph = ((i * 0.17 + gt * 0.08) % 1);
    featherDrop(ctx, 900 + Math.sin(i * 2.4) * 300 + Math.sin(gt * 0.8 + i) * 30, 160 + ph * 700, 0.9, gt * 0.7 + i, 0.85);
  }
});
function featherDrop(ctx, x, y, s, rot, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const f = blob([[0, 60], [26, 20], [34, -40], [12, -70], [-14, -50], [-20, 10]], 0.5);
  tone(ctx, f, '#f2cf6a', '#d8a840', 4, 8, 5);
  line(ctx, [[0, 62], [4, -60]], 4, '#c89830');
  glow(ctx, 0, 0, 70, 'rgba(255,216,110,0.7)', 0.8);
  ctx.restore();
}

// ======================= SCENA 10 · TITOLO (162–180)
shot(162, 168.5, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 6.5, 1.05, -0.02), 960, 560, 0, 0, gt);
  finalSky(ctx, gt, {});
  // la nave vola via verso l'orizzonte
  const dep = seg(gt, 162.2, 168.0);
  const sx = lerp(700, 1750, easeIn(dep)), sy = lerp(430, 300, dep), ss = lerp(0.8, 0.4, dep);
  ship(ctx, sx, sy + Math.sin(gt * 1.1) * 8, ss, gt, { trail: true });
  // Ren a prua guarda le stelle
  // (piccolo, sulla nave)
  if (dep < 0.4) drawRen(ctx, sx - 130, sy + 78, ss * 0.5, P(q2(gt), 1, { expr: 'awe', look: [0.3, -0.3], walk: NaN, hands: [[-90, -240], [100, -240]], scarfWind: 2.4 }), { scarfWind: 2.4 });
  // stelle che si accendono man mano
  const lit = seg(gt, 164.0, 168.0);
  for (let i = 0; i < 6; i++) { if (lit > i / 6) { const a = i * 1.7 + gt * 0.1; sparkle(ctx, 300 + Math.cos(a) * 400 + i * 90, 260 + Math.sin(a) * 140, 12, '#ffd84d', 0.8); } }
});
shot(168.5, 174.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.0, 960, 540, 0, 0, gt);
  finalSky(ctx, gt, {});
  // la nave piccola lontano, titolo grande
  ship(ctx, 1550, 330, 0.4, gt, { trail: true });
  // costellazioni che si accendono dietro il titolo
  const lit = seg(gt, 169.5, 173.5);
  for (let i = 0; i < 8; i++) {
    if (lit > i / 8) {
      const a = i * 1.3 + 0.6;
      sparkle(ctx, 200 + Math.cos(a) * 500 + i * 60, 200 + Math.sin(a * 1.4) * 120, 14, i % 3 ? '#7fd8c8' : '#ffd84d', 0.9);
    }
  }
  titleSeq(ctx, gt);
  // (i sottotitoli del narratore sono disegnati dal layer comune)
});
shot(174.0, 180.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.02, 960, 540, 0, 0, gt);
  finalSky(ctx, gt, {});
  // la nave sagoma verso la luna; tutte le costellazioni brillano
  const dep = seg(gt, 174.0, 179.0);
  ship(ctx, lerp(1500, 620, dep), lerp(330, 250, dep), lerp(0.4, 0.24, dep), gt, { trail: true });
  // costellazioni complete: Cometa, Corona, Lupo
  constellationDraw(ctx, [[300, 200], [400, 260], [520, 230], [600, 320]], gt, '#7fd8c8', seg(gt, 174, 175));
  constellationDraw(ctx, [[1300, 180], [1420, 250], [1540, 210], [1620, 320]], gt, '#ffd84d', seg(gt, 174.6, 175.6));
  constellationDraw(ctx, [[800, 160], [900, 230], [1000, 190], [1080, 280]], gt, '#c9adff', seg(gt, 175.2, 176.2));
  titleSeq(ctx, gt);
  // firma finale
  const fa = seg(gt, 177.0, 178.0);
  if (fa > 0) txt(ctx, 'FINE — EP. 1', W / 2, 950, { size: 44, font: 'Fredoka', weight: '700', fill: '#cfe8e2', lw: 8, a: fa * (1 - seg(gt, 179.2, 180)) });
  const fade = seg(gt, 178.8, 180.0);
  if (fade > 0) tint(ctx, `rgba(4,2,12,${fade})`);
});
function constellationDraw(ctx, pts, t, col, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  line(ctx, pts, 3, 'rgba(255,255,255,0.3)');
  pts.forEach(([x, y], i) => sparkle(ctx, x, y, 13 * (0.7 + 0.3 * Math.sin(t * 2 + i)), col, a));
  ctx.restore();
}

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
  // grana "carta"
  if (GRAIN) { ctx.save(); ctx.globalAlpha = 0.06; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(GRAIN, 0, 0, W, H); ctx.restore(); }
  topHUD(ctx, t);
  titleSeq(ctx, t);
  subtitles(ctx, t);
  vignette(ctx, W, H, 0.14);
}
