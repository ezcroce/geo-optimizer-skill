// L'OMBRA DI LEO — video verticale 1080x1920, 24 fps, 90 s.
// Ogni frame è funzione pura del tempo t: inquadrature con push-in lento, transizioni, etichetta, orologio, sottotitoli parola per parola.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, noise1, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow } from './draw.js';
import { drawLeo, drawOmbra, drawNonna, drawCat, lantern, SHADOW, PAL } from './characters.js';
import { room, street, kitchen, tableTop, hallway, garden, fireflies, mirror, kidDrawing, vignette, X0, X1, Y0, Y1 } from './backgrounds.js';
import { pen, nameCard, cup, lightThread, choiceDrawing } from './props.js';

export const W = 1080, H = 1920, DUR = 90.0, FPS = 24;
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
    if (w.end || g.words.length >= 3 || chars > 15 || !next || next.t0 - w.t1 > 0.3) g = null;
  });
  GROUPS.forEach(g => { g.t0 = g.words[0].t0; });
  GROUPS.forEach((g, i) => { const last = g.words[g.words.length - 1]; const nx = GROUPS[i + 1]; g.t1 = Math.min(nx ? nx.t0 : 1e9, last.t1 + 0.5); });
  bufA = document.createElement('canvas'); bufA.width = W; bufA.height = H; cA = bufA.getContext('2d');
  bufB = document.createElement('canvas'); bufB.width = W; bufB.height = H; cB = bufB.getContext('2d');
  // grana "carta" leggera
  GRAIN = document.createElement('canvas'); GRAIN.width = 540; GRAIN.height = 960; const gc = GRAIN.getContext('2d'); const id = gc.createImageData(540, 960); const R = rng(77);
  for (let i = 0; i < id.data.length; i += 4) { const v = 110 + R() * 40; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  gc.putImageData(id, 0, 0);
}

// ------------------------------------------------------------------------------------------------ helper
const mouthAt = (who, t) => { if (!TL) return 0; const m = TL.mouth[who]; const i = Math.floor(t * FPS); return m[Math.max(0, Math.min(m.length - 1, i))] || 0; };
const talk = (who, t, k = 0.95) => clamp(mouthAt(who, t) * k);
const BL = {};
function blinkAt(t, seed = 1) {
  if (!BL[seed]) { const R = rng(seed * 97 + 3); const arr = []; let x = 0.5 + R() * 1.5; while (x < DUR + 5) { arr.push(x); x += 1.8 + R() * 2.2; } BL[seed] = arr; }
  for (const b of BL[seed]) { const d = t - b; if (d >= 0 && d < 0.16) return Math.sin(d / 0.16 * Math.PI); if (b > t) break; }
  return 0;
}
const seg = (t, a, b) => clamp((t - a) / (b - a));
const pulse = (t, at, d = 0.4) => (t >= at && t < at + d) ? Math.sin((t - at) / d * Math.PI) : 0;
function cam(ctx, z, cx, cy, rot = 0, shake = 0, t = 0) {
  const sx = noise1(t * 13 + 1.7) * shake * 22, sy = noise1(t * 11 + 9.1) * shake * 22, sr = noise1(t * 9 + 4) * shake * 0.012;
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(rot + sr); ctx.scale(z, z); ctx.translate(-cx, -cy);
}
/** push-in lento standard: z0 → z0*(1+k) nella durata dello shot */
const push = (lt, d, z0, k = 0.08) => z0 * (1 + k * easeInOut(lt / d));
function txt(ctx, s, x, y, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || ''} ${o.size || 60}px ${o.font || 'Luckiest'}`.trim(); ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
  if (o.sc !== undefined && o.sc !== 1) { ctx.translate(x, y); ctx.scale(o.sc, o.sc); x = 0; y = 0; }
  ctx.globalAlpha *= o.a ?? 1; ctx.lineJoin = 'round';
  if (o.shadow !== false) { ctx.lineWidth = o.lw || 14; ctx.strokeStyle = 'rgba(15,5,30,0.5)'; ctx.strokeText(s, x + 4, y + 7); }
  if (o.lw !== 0) { ctx.lineWidth = o.lw || 14; ctx.strokeStyle = o.stroke || '#170c2a'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = o.fill || '#fff'; ctx.fillText(s, x, y);
  ctx.restore();
}
function screen(ctx, fn) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); }
function tint(ctx, col, op = 'source-over') { screen(ctx, () => { ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }); }
function blackSparks(ctx, x, y, r, n, t, seed, a = 1) {
  if (a <= 0) return; const R = rng(seed);
  for (let i = 0; i < n; i++) { const ang = R() * TAU, d = r * (0.3 + 0.7 * ((R() + t * 0.6) % 1)); const k = Math.sin(((R() + t * 0.9) % 1) * Math.PI) * a; sparkle(ctx, x + Math.cos(ang) * d, y + Math.sin(ang) * d, 10 + R() * 14, '#1a1028', k); }
}

// pose di Leo ripetute
const IDLE = (t, s = 1) => ({ t, blink: blinkAt(t, s) });
// ombra sul muro della camera (lampada a sinistra → ombra a destra, più grande)
function wallShadowCB(pose, x, sc, o = {}) { return (ctx) => drawOmbra(ctx, x, 1420, sc, pose, { skewX: -0.06, ...o }); }

// ------------------------------------------------------------------------------------------------ INQUADRATURE
const SHOTS = [];
const shot = (t0, t1, tr, draw) => SHOTS.push({ t0, t1, tr, draw });

// ======================= SCENA 0 · MEZZANOTTE (0 – 8.7)
// Leo guarda in camera; l'ombra sul muro si muove sfasata
function leoHook(t) { return { t, blink: blinkAt(t, 1), expr: 'neutral', mouth: talk('leo', t), look: [0, 0], headTilt: Math.sin(t * 1.1) * 0.02, hands: [[-150, -172], [150, -172]] }; }
shot(0, 2.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.5), 520, 1080, 0, 0, gt);
  const sp = { ...leoHook(gt - 0.5), headTilt: 0.14 * Math.sin(gt * 1.6), turn: 0.35 * Math.sin(gt * 1.2), hands: [[-150, -172], [170 + 30 * Math.sin(gt * 2), -260 + 40 * Math.sin(gt * 2)]] };
  room(ctx, gt, { night: 0.15, wallShadow: wallShadowCB(sp, 760, 1.12, { eyes: 1 }), noBed: true });
  drawLeo(ctx, 430, 1760, 1.0, leoHook(gt));
});
shot(2.5, 4.1, 'flash', (ctx, gt, lt) => {
  const hit = Math.max(0, 1 - lt / 0.5);
  cam(ctx, push(lt, 1.6, 1.7, 0.12) + hit * 0.08, 740, 900, 0.02, hit * 0.9, gt);
  const sp = { ...leoHook(gt - 0.5), turn: -0.2 + 0.1 * Math.sin(gt), headTilt: -0.08 };
  room(ctx, gt, { night: 0.35, wallShadow: wallShadowCB(sp, 760, 1.12, { eyes: easeBack(seg(lt, 0.0, 0.25)), smile: 0 }), noBed: true });
  // Leo di spalle in primo piano, fuori fuoco
  drawLeo(ctx, 470, 1900, 1.15, { ...leoHook(gt), back: true });
  if (hit > 0) tint(ctx, `rgba(255,255,255,${hit * 0.25})`);
});
shot(4.1, 6.0, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.08), 560, 1180, 0, 0, gt);
  const wave = (t) => ({ ...leoHook(t), expr: 'neutral', mouth: talk('leo', t), hands: [[-150, -172], [190, -560 + Math.sin(t * 9) * 40]] });
  const delayed = { ...wave(gt - 0.5), mouth: 0 };
  room(ctx, gt, { night: 0.2, wallShadow: wallShadowCB(delayed, 720, 1.05, { eyes: 1 }) });
  drawCat(ctx, 1010, 1330, 0.55, { t: gt, look: [-0.8, -0.3], blink: blinkAt(gt, 5) });
  drawLeo(ctx, 430, 1760, 0.85, wave(gt));
});
shot(6.0, 8.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 2.0, 0.1), 450, 990, 0, pulse(gt, 6.65, 0.3) * 0.3, gt);
  const sp = { ...leoHook(gt - 0.5), turn: 0.15 };
  room(ctx, gt, { night: 0.25, wallShadow: wallShadowCB(sp, 760, 1.12, { eyes: 1 }), noBed: true });
  drawLeo(ctx, 430, 1760, 1.0, { ...leoHook(gt), expr: 'determined', look: [0, -0.05] });
});

// ======================= SCENA 1 · IN RITARDO (8.7 – 14.8) · flashback stamattina 08:00
function flashback(ctx, gt) {
  tint(ctx, 'rgba(255,200,130,0.16)', 'multiply');
  screen(ctx, () => { const g = ctx.createRadialGradient(540, 960, 600, 540, 960, 1150); g.addColorStop(0, 'rgba(255,240,210,0)'); g.addColorStop(1, 'rgba(255,225,180,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
}
// ombra a terra: sole basso a destra → ombra allungata verso sinistra-dietro
const groundShadow = (ctx, x, y, sc, pose, o = {}) => drawOmbra(ctx, x, y, sc, pose, { squashY: 0.3, skewX: 2.2, eyes: 0, ...o });
shot(8.7, 11.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.05), 540, 1250, 0, 0, gt);
  const w = (t) => ({ t, walk: t * 1.6, turn: 0.55, look: [0.6, 0], blink: blinkAt(t, 2), expr: 'happy', backpack: true, hands: [[-150 + Math.sin(t * 1.6 * TAU) * 40, -180], [150 - Math.sin(t * 1.6 * TAU) * 40, -180]] });
  street(ctx, gt, { px: (gt - 8.7) * 0.25 });
  groundShadow(ctx, 540, 1700, 0.8, w(gt - 0.5));
  drawLeo(ctx, 540, 1700, 0.8, { ...w(gt), noGroundShadow: true });
  flashback(ctx, gt);
});
// passi a scatti: l'ombra (anche la sua posizione) arriva mezzo secondo dopo
const stepX = (t) => 300 + 260 * smooth(seg(t, 11.05, 11.75)) + 240 * smooth(seg(t, 12.15, 12.85));
shot(11.0, 13.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 2.0), 300 + (stepX(gt) - 300) * 0.6, 1620, 0, 0, gt);
  const moving = (t) => (t > 11.05 && t < 11.75) || (t > 12.15 && t < 12.85);
  const p = (t) => ({ t, walk: moving(t) ? t * 1.7 : NaN, turn: 0.5, backpack: true, blink: blinkAt(t, 2), expr: t > 11.9 ? 'worry' : 'neutral', look: [-0.4, 0.6] });
  street(ctx, gt, { px: 0.6 + (stepX(gt) - 300) / 1200 });
  groundShadow(ctx, stepX(gt - 0.5), 1720, 0.8, p(gt - 0.5));
  if (gt - 0.5 > 11.05 && gt - 0.5 < 11.75 || gt - 0.5 > 12.15 && gt - 0.5 < 12.85) blackSparks(ctx, stepX(gt - 0.5) - 120, 1640, 60, 4, gt, 3, 0.4);
  drawLeo(ctx, stepX(gt), 1720, 0.8, { ...p(gt), noGroundShadow: true });
  flashback(ctx, gt);
});
shot(13.4, 14.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 2.0, 0.1), 560, 1060, 0, 0, gt);
  street(ctx, gt, { px: 1.2 });
  drawLeo(ctx, 560, 1720, 0.95, { t: gt, turn: -0.35, look: [-0.8, 0.7], headTilt: 0.1, blink: blinkAt(gt, 3), expr: 'worry', backpack: true, hands: [[-150, -172], [60, -560]] });
  const q = easeBack(seg(lt, 0.2, 0.5));
  if (q > 0) txt(ctx, '?', 840, 760, { size: 170, fill: '#ffd84a', sc: q, rot: 0.15 });
  flashback(ctx, gt);
});

// ======================= SCENA 2 · SORRIDE (14.8 – 20.6)
shot(14.8, 16.9, 'slide', (ctx, gt, lt) => {
  const hiss = smooth(seg(gt, 15.4, 15.65));
  cam(ctx, push(lt, 2.1, 1.7), 700, 1340, 0, pulse(gt, 15.45, 0.4) * 0.35, gt);
  const sp = { t: gt, blink: 0, turn: 0.2 };
  room(ctx, gt, { night: 0.45, wallShadow: wallShadowCB(sp, 460, 1.0, { eyes: 1 }), noBed: true, noDesk: false });
  drawCat(ctx, 760, 1640, 1.15, { t: gt, hiss, look: [-0.9, -0.3], blink: hiss > 0 ? 0 : blinkAt(gt, 5), flip: false });
});
// lo specchio: Leo preoccupato, e dietro di lui l'ombra sul muro che sorride
function mirrorContent(gt, smile) {
  return (c) => {
    c.save(); c.scale(-1, 1);
    c.fillStyle = 'rgba(255,190,120,0.5)'; c.fillRect(-200, -260, 400, 520);
    drawOmbra(c, 60, 330, 0.62, { t: gt - 0.5, turn: -0.1 }, { eyes: 1, smile });
    drawLeo(c, -40, 520, 0.72, { t: gt, expr: 'worry', blink: blinkAt(gt, 4), look: [0.1, 0], turn: 0.1, noGroundShadow: true });
    c.restore();
  };
}
shot(16.9, 18.6, 'cut', (ctx, gt, lt) => {
  const smile = smooth(seg(gt, 17.4, 17.7)) * (1 - smooth(seg(gt, 18.35, 18.6)));
  cam(ctx, push(lt, 1.7, 2.0, 0.12), 1130, 860, 0, 0, gt);
  room(ctx, gt, { night: 0.45, mirror: mirrorContent(gt, smile) });
});
shot(18.6, 20.6, 'cut', (ctx, gt, lt) => {
  const smile = 1 - smooth(seg(gt, 19.0, 19.5));
  cam(ctx, push(lt, 2.0, 1.85, 0.1), 520, 1000, 0, 0, gt);
  const sp = { t: gt - 0.5, turn: 0.25, headTilt: 0.06 };
  room(ctx, gt, { night: 0.5, wallShadow: wallShadowCB(sp, 760, 1.12, { eyes: 1, smile }), noBed: true });
  drawLeo(ctx, 430, 1760, 1.0, { t: gt, expr: 'worry', blink: blinkAt(gt, 4), look: [-0.1, 0.1], hands: [[-60, -330], [60, -330]], armsFront: true });
});

// ======================= SCENA 3 · COPIA TUTTO (20.6 – 30.2)
const drawArm = (t) => ({ t, turn: -0.55, look: [-0.8, 0.6], blink: blinkAt(t, 6), expr: 'neutral', headTilt: 0.08, hands: [[-200 + Math.sin(t * 5) * 30, -470 + Math.cos(t * 5) * 18], [140, -200]], armsFront: true });
shot(20.6, 23.1, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.25), 430, 1180, 0, 0, gt);
  room(ctx, gt, { night: 0.55, lamp: 0.2, wallShadow: wallShadowCB({ ...drawArm(gt - 0.5), mouth: 0 }, 650, 1.08, { eyes: 1 }), noBed: true });
  drawLeo(ctx, 400, 1700, 0.85, drawArm(gt));
});
// primo piano della scrivania: la mano-ombra tocca la penna → nel buio dietro appare una penna identica
shot(23.1, 25.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.1), 540, 960, 0, 0, gt);
  tableTop(ctx, gt); tint(ctx, 'rgba(40,20,80,0.35)', 'multiply');
  glow(ctx, 200, 500, 900, 'rgba(255,200,120,0.5)', 0.8);
  // foglio con disegno
  ctx.save(); ctx.translate(560, 1180); ctx.rotate(0.06); tone(ctx, rrect(-300, -220, 600, 440, 10), '#fffaf0', '#efe6d4', 0, -8, 5); kidDrawing(ctx, 0, 0, 1.9, 0, 'rocket', gt); ctx.restore();
  pen(ctx, 470, 760, 1.4, -0.9);
  // mano-ombra che arriva dall'alto
  const reach = easeInOut(seg(gt, 23.3, 24.2)) * (1 - easeInOut(seg(gt, 24.6, 25.4)));
  ctx.save(); ctx.fillStyle = SHADOW; const hx = lerp(820, 560, reach), hy = lerp(-100, 640, reach);
  ctx.lineCap = 'round'; ctx.lineWidth = 90; ctx.strokeStyle = SHADOW; ctx.beginPath(); ctx.moveTo(1150, -300); ctx.quadraticCurveTo(1000, 200, hx, hy); ctx.stroke(); ctx.fill(circle(hx, hy, 62));
  for (let i = 0; i < 4; i++) { const a = 2.2 + i * 0.32; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * 95, hy + Math.sin(a) * 95); ctx.stroke(); }
  ctx.restore();
  const copy = smooth(seg(gt, 24.25, 24.9));
  if (copy > 0) {
    ctx.save(); ctx.globalAlpha = copy; glow(ctx, 760, 520, 260, 'rgba(120,80,200,0.7)', copy * (1 - copy * 0.5)); pen(ctx, 760, 560, 1.4, -0.9, '#5a7bff', 0); ctx.restore();
    blackSparks(ctx, 700, 420, 160, 10, gt, 11, Math.sin(copy * Math.PI) + 0.2);
  }
});
// il disegno appeso viene copiato sul muro
shot(25.6, 28.0, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 2.1, 0.08), 820, 420, 0, 0, gt);
  const copy = smooth(seg(gt, 26.4, 27.0));
  room(ctx, gt, {
    night: 0.6, noBed: true,
    wallShadow: (c) => {
      // braccio dell'ombra che sale dal basso a toccare il disegno del razzo
      const reach = easeInOut(seg(gt, 25.7, 26.4)) * (1 - easeInOut(seg(gt, 26.9, 27.7)));
      c.save(); c.lineCap = 'round'; c.strokeStyle = SHADOW; c.lineWidth = 70; const hx = 850 - 40 * reach, hy = lerp(900, 400, reach);
      c.beginPath(); c.moveTo(980, 1300); c.quadraticCurveTo(900, 700, hx, hy); c.stroke(); c.fillStyle = SHADOW; c.fill(circle(hx, hy, 48)); c.restore();
      if (copy > 0) { c.save(); c.globalAlpha = copy; kidDrawing(c, 640, 330 + 10, 1, 0.07, 'rocket', gt); c.restore(); }
    },
  });
  if (copy > 0) blackSparks(ctx, 640, 340, 150, 10, gt, 13, Math.sin(copy * Math.PI) + 0.15);
});
// "...poteva copiare anche lui": Leo a bocca aperta, dietro di lui si forma una seconda sagoma
shot(28.0, 30.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.7, 0.18), 470, 1020, 0, pulse(gt, 29.0, 0.4) * 0.4, gt);
  const k = smooth(seg(gt, 28.4, 29.3));
  room(ctx, gt, { night: 0.65, noBed: true, wallShadow: wallShadowCB({ t: gt - 0.5, turn: 0.2 }, lerp(760, 690, k), 1.12, { eyes: 1 }) });
  // copia di Leo: sagoma con contorno bianco luminoso che compare
  if (k > 0) { ctx.save(); ctx.globalAlpha = 0.25 * k; drawLeo(ctx, 640, 1760, 1.0, { t: gt - 0.5, noFace: true, noGroundShadow: true }); ctx.restore(); blackSparks(ctx, 640, 1100, 260, 12, gt, 17, k * 0.7); }
  drawLeo(ctx, 400, 1760, 1.0, { t: gt, expr: 'shock', mouth: 0.75, blink: 0, look: [0.7, 0], turn: 0.25, hands: [[-150, -172], [150, -172]] });
});

// ======================= SCENA 4 · ANCHE A ME (30.2 – 36.4) · cucina
function kitchenTable(ctx, y = 1500) {
  tone(ctx, rrect(-200, y, 1480, 60, 18), '#c9874f', '#a86a38', 0, -10, 6);
  tone(ctx, rrect(-160, y + 60, 1400, 500, 0), '#b8773f', '#9a5f2f', 0, 0, 6);
}
shot(30.2, 32.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.2), 540, 1240, 0, 0, gt);
  kitchen(ctx, gt, { clockH: 22, clockM: 15 });
  drawNonna(ctx, 770, 1800, 0.95, { t: gt, expr: 'happy', mouth: talk('nonna', gt), blink: blinkAt(gt, 7), look: [-0.6, 0.1], turn: -0.3, hands: [[-150, -330], [150, -320]] });
  drawLeo(ctx, 300, 1790, 0.85, { t: gt, expr: 'worry', blink: blinkAt(gt, 8), look: [0.7, 0], turn: 0.35, hands: [[-10, -300], [130, -300]], armsFront: true, noGroundShadow: true });
  kitchenTable(ctx, 1540);
  cup(ctx, 360, 1550, 0.75, gt);
});
shot(32.4, 34.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 2.0, 0.1), 760, 1180, 0, 0, gt);
  kitchen(ctx, gt, { clockH: 22, clockM: 16 });
  drawNonna(ctx, 760, 1800, 0.95, { t: gt, expr: 'happy', mouth: talk('nonna', gt), blink: blinkAt(gt, 7), look: [-0.3, 0], turn: -0.15, headTilt: 0.05 * Math.sin(gt * 1.3), hands: [[-150, -330], [150, -320]] });
  kitchenTable(ctx, 1540);
});
// la Nonna tira fuori la lanterna spenta dallo scialle
shot(34.0, 36.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.45, 0.1), 600, 1200, 0, 0, gt);
  kitchen(ctx, gt, { clockH: 22, clockM: 16 });
  const out = easeInOut(seg(gt, 34.2, 35.3));
  const ly = lerp(-330, -470, out), lx = lerp(30, -110, out);
  drawNonna(ctx, 760, 1800, 0.95, { t: gt, expr: 'neutral', mouth: talk('nonna', gt), blink: blinkAt(gt, 7), look: [-0.4, 0.3], turn: -0.2, armsFront: true, hands: [[lx, ly], [150, -320]], extra: (c) => { if (out > 0.02) lantern(c, lx, ly - 10, 0.55, 0, gt); } });
  drawLeo(ctx, 240, 1790, 0.85, { t: gt, expr: 'shock', mouth: 0.2, blink: blinkAt(gt, 8), look: [0.8, -0.2], turn: 0.4, hands: [[-10, -300], [130, -300]], armsFront: true, noGroundShadow: true });
  kitchenTable(ctx, 1540);
  cup(ctx, 300, 1550, 0.75, gt);
  if (out > 0.6) sparkle(ctx, 760 - 110 * 0.95, 1800 - 420 * 0.95, 26 * Math.sin(seg(gt, 35.3, 35.9) * Math.PI), '#fff3b0');
});

// ======================= SCENA 5 · SOLO DUE MODI (36.4 – 45.6) · tavolo dall'alto
function nonnaHand(ctx, x, y, ang, s = 1, point = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.lineWidth = 98; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.moveTo(0, -900); ctx.lineTo(0, -60); ctx.stroke();
  ctx.lineWidth = 86; ctx.strokeStyle = PAL.nonna.shawl; ctx.stroke();
  tone(ctx, ellipse(0, -30, 56, 60), PAL.nonna.skin, PAL.nonna.skinS, 6, 4, 6);
  if (point) { tone(ctx, rrect(-12, -10, 24, 90, 12), PAL.nonna.skin, PAL.nonna.skinS, 0, 0, 5); }
  ctx.restore();
}
const CARD_A = [300, 1010], CARD_B = [780, 1010];
function tableScene(ctx, gt, o = {}) {
  tableTop(ctx, gt);
  lantern(ctx, 540, 260, 0.9, 0, gt * 0.2);
  cup(ctx, 920, 520, 0.6, gt);
  const inA = o.inA ?? 1, inB = o.inB ?? 1;
  choiceDrawing(ctx, CARD_A[0], lerp(-500, CARD_A[1], inA), 420, 600, -0.06, 'A', gt, o.animA ?? 1);
  choiceDrawing(ctx, CARD_B[0], lerp(-500, CARD_B[1], inB), 420, 600, 0.05, 'B', gt, o.animB ?? 1);
  return [inA, inB];
}
shot(36.4, 38.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.0, 0.06), 540, 900, 0, 0, gt);
  const inA = easeOut(seg(gt, 36.6, 37.3)), inB = easeOut(seg(gt, 37.0, 37.7));
  tableScene(ctx, gt, { inA, inB, animA: 0, animB: 0 });
  nonnaHand(ctx, CARD_A[0] + 40, lerp(-300, CARD_A[1] - 200, inA) - 40 * seg(gt, 37.3, 38.0), -0.15);
  nonnaHand(ctx, CARD_B[0] - 40, lerp(-300, CARD_B[1] - 200, inB) - 40 * seg(gt, 37.7, 38.4), 0.15);
});
shot(38.4, 40.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 2.1, 0.08), CARD_A[0], CARD_A[1] - 30, 0, 0, gt);
  tableScene(ctx, gt, { animA: easeOut(seg(gt, 38.6, 39.4)), animB: 0 });
  nonnaHand(ctx, CARD_A[0] + 180, 520 + 20 * Math.sin(gt * 2), -0.5, 0.8, true);
});
shot(40.0, 41.8, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 2.1, 0.08), CARD_B[0], CARD_B[1] - 30, 0, 0, gt);
  tableScene(ctx, gt, { animB: easeOut(seg(gt, 40.2, 40.9)) });
  nonnaHand(ctx, CARD_B[0] - 170, 530 + 20 * Math.sin(gt * 2), 0.5, 0.8, true);
});
shot(41.8, 43.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, lerp(1.25, 1.0, easeOut(lt / 2.0)), 540, 900, 0, 0, gt);
  tableScene(ctx, gt);
  const sway = Math.sin(gt * 1.6);
  nonnaHand(ctx, 540 + sway * 120, 560, sway * 0.2, 0.85, true);
});
shot(43.8, 45.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 2.0, 0.1), 540, 1080, 0, 0, gt);
  kitchen(ctx, gt, { clockH: 23, clockM: 0 });
  tint(ctx, 'rgba(60,30,90,0.25)', 'multiply');
  drawLeo(ctx, 540, 1860, 1.0, { t: gt, expr: 'worry', blink: blinkAt(gt, 9), look: [0, 0.9], headTilt: 0.04, noGroundShadow: true, hands: [[-60, -380], [60, -380]], armsFront: true });
  glow(ctx, 540, 1500, 700, 'rgba(255,190,90,0.55)', 0.7);
  kitchenTable(ctx, 1560);
});

// ======================= SCENA 6 · NON GUARDARE (45.6 – 51.6) · corridoio
const flickAt = (t) => { const f = [[45.9, 0.15], [46.3, 0.12], [47.1, 0.2], [47.5, 0.08], [48.6, 0.15], [49.2, 0.1], [50.4, 0.18], [50.9, 0.1]]; for (const [a, d] of f) if (t >= a && t < a + d) return 0.12; return 1; };
shot(45.6, 47.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.05), 540, 1150, 0, 0, gt);
  hallway(ctx, gt, { flick: flickAt(gt), stretch: 0.1 });
  drawLeo(ctx, 560, 1640, 0.62, { t: gt, expr: 'worry', blink: blinkAt(gt, 10), look: [-0.3, -0.5], hands: [[-60, -330], [60, -330]], armsFront: true });
  if (flickAt(gt) < 1) tint(ctx, 'rgba(10,5,30,0.45)');
});
shot(47.6, 49.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.15), 440, 1250, 0, 0, gt);
  const st = smooth(seg(gt, 47.7, 49.4));
  hallway(ctx, gt, { flick: flickAt(gt), stretch: st });
  // Briciola corre a nascondersi sotto il tavolino
  const run = easeOut(seg(gt, 47.8, 48.8)); const cx = lerp(1250, 300, run);
  drawCat(ctx, cx, 1480, 0.6, run < 0.99 ? { t: gt, run: gt * 3, flip: true } : { t: gt, look: [0.6, 0], blink: blinkAt(gt, 5) });
  if (flickAt(gt) < 1) tint(ctx, 'rgba(10,5,30,0.45)');
});
// Leo si copre gli occhi con una mano ma guarda tra le dita
function peekHand(c, open) {
  // mano grande davanti all'occhio destro (lato schermo destro), dita aperte con fessura
  c.save(); c.translate(70, -600); c.rotate(-0.15);
  const sk = PAL.leo.skin, ss = PAL.leo.skinS;
  tone(c, ellipse(0, 40, 82, 70), sk, ss, 6, 6, 6);
  const g = 14 + open * 22;
  [[-60 - g, -0.25], [-20 - g * 0.3, -0.08], [20 + g * 0.3, 0.08], [60 + g, 0.25]].forEach(([dx, a]) => { c.save(); c.translate(dx * 0.7, -10); c.rotate(a); tone(c, rrect(-17, -120, 34, 140, 17), sk, ss, 4, 0, 5); c.restore(); });
  c.restore();
}
shot(49.6, 51.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 2.0, 0.08), 560, 1020, 0, 0, gt);
  hallway(ctx, gt, { flick: flickAt(gt), stretch: 1 });
  const open = 0.5 + 0.5 * Math.sin(gt * 3);
  drawLeo(ctx, 560, 1760, 1.0, { t: gt, expr: 'worry', blink: 0, look: [0.4, -0.1], hands: [[-150, -172], [70, -560]], armsFront: true, extra: (c) => peekHand(c, open) });
  if (flickAt(gt) < 1) tint(ctx, 'rgba(10,5,30,0.45)');
});

// ======================= SCENA 7 · SI STACCA (51.6 – 60.6) · giardino
shot(51.6, 54.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0), 540, 1100, 0, 0, gt);
  const pose = { t: gt, back: true, hands: [[-150, -172], [150, -172]] };
  garden(ctx, gt, { moonX: 560, moonY: 520, floorShadow: (c) => drawOmbra(c, 560, 1470, 0.72, { ...pose, t: gt - 0.5 }, { squashY: -0.6, skewX: 0.15, eyes: 0 }) });
  drawLeo(ctx, 560, 1470, 0.72, { ...pose, noGroundShadow: true });
});
// vista laterale: l'ombra sdraiata sul prato si solleva come una sagoma di carta
shot(54.0, 56.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.15), 600, 1300, 0, 0, gt);
  const k = easeInOut(seg(gt, 54.6, 56.3));
  const leoP = { t: gt, turn: 0.6, look: [1, 0.3], expr: k > 0.3 ? 'shock' : 'worry', mouth: k > 0.3 ? 0.4 : 0, blink: k > 0.2 ? 0 : blinkAt(gt, 11), hands: [[-150, -172], [150, -172]] };
  garden(ctx, gt, { moonX: 900, moonY: 360, floorShadow: (c) => {
    const ax = lerp(380, 760, k), sq = lerp(0.3, 1, k), sk = lerp(-1.6, 0, k);
    c.save(); c.translate(ax, 1640); c.rotate(Math.sin(k * Math.PI) * 0.06); c.translate(-ax, -1640);
    drawOmbra(c, ax, 1640, 0.85, { ...leoP, t: gt - 0.5, flip: true, mouth: 0 }, { squashY: sq, skewX: sk, eyes: smooth(seg(gt, 55.6, 56.1)) });
    c.restore();
  } });
  drawLeo(ctx, 380, 1640, 0.85, { ...leoP, noGroundShadow: true });
  if (k > 0 && k < 1) blackSparks(ctx, lerp(500, 760, k), 1300, 260, 10, gt, 23, Math.sin(k * Math.PI) * 0.8);
});
shot(56.6, 58.6, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.2), 540, 1240, 0, 0, gt);
  garden(ctx, gt, { moonX: 540, moonY: 760 });
  drawLeo(ctx, 300, 1680, 0.82, { t: gt, turn: 0.6, look: [1, 0], expr: 'worry', blink: blinkAt(gt, 11), hands: [[-150, -172], [150, -172]] });
  drawOmbra(ctx, 790, 1680, 0.82, { t: gt - 0.5, turn: 0.6, flip: true, hands: [[-150, -172], [150, -172]] }, { eyes: 1 });
});
shot(58.6, 60.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 2.0, 0.1), 520, 1000, 0, 0, gt);
  garden(ctx, gt, { moonX: 760, moonY: 600 });
  drawLeo(ctx, 520, 1760, 1.0, { t: gt, turn: 0.3, look: [0.8, 0], expr: 'shock', mouth: 0.25, blink: blinkAt(gt, 12), hands: [[-150, -172], [150, -172]], halfDark: 0.6 });
});

// ======================= SCENA 8 · NON È CATTIVA (60.6 – 69.0)
function moonRim(ctx, gt) { garden(ctx, gt, { moonX: 300, moonY: 520, noFlies: false }); }
shot(60.6, 62.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 2.2, 0.08), 560, 1000, 0, 0, gt);
  moonRim(ctx, gt);
  drawOmbra(ctx, 560, 1760, 1.0, { t: gt, turn: -0.2, blink: blinkAt(gt, 13) }, { eyes: 1 });
});
shot(62.2, 65.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 2.5, 0.12), 560, 1000, 0, 0, gt);
  moonRim(ctx, gt);
  const sad = smooth(seg(gt, 62.6, 64.0));
  drawOmbra(ctx, 560, 1760, 1.0, { t: gt, turn: -0.2, headTilt: 0.08 * sad, blink: blinkAt(gt, 13) }, { eyes: 1, sad });
  // sussurro: piccoli anelli d'aria morbidi
  const m = mouthAt('ombra', gt); if (m > 0.2) { ctx.save(); ctx.globalAlpha = (m - 0.2) * 0.4; ctx.strokeStyle = '#cfd8ff'; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { const r = 40 + ((gt * 80 + i * 40) % 80); ctx.beginPath(); ctx.arc(560, 1180, r, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); } ctx.restore(); }
});
shot(65.4, 67.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 2.0, 0.08), 520, 1060, 0, 0, gt);
  garden(ctx, gt, { moonX: 860, moonY: 520 });
  const sl = smooth(seg(gt, 65.6, 66.6));
  drawLeo(ctx, 520, 1760, 1.0, { t: gt, turn: 0.2, look: [0.6, 0.2], expr: 'worry', blink: blinkAt(gt, 14), tears: 0.4 + 0.6 * sl, slump: sl, halfDark: 0.8 });
});
// lenta rotazione dei due volti, uno di fronte all'altro, metà luce e metà buio
shot(67.2, 69.0, 'cut', (ctx, gt, lt) => {
  const k = easeInOut(lt / 1.8);
  cam(ctx, lerp(1.9, 2.1, k), 540, 1000, lerp(-0.08, 0.08, k), 0, gt);
  garden(ctx, gt, { moonX: 540, moonY: 760, noFlies: true });
  drawLeo(ctx, 330, 1760, 1.0, { t: gt, turn: 0.7, look: [1, 0.1], expr: 'worry', blink: blinkAt(gt, 14), tears: 0.6, slump: 1, halfDark: 0.3 });
  drawOmbra(ctx, 760, 1760, 1.0, { t: gt - 0.5, turn: 0.7, flip: true, slump: 1 }, { eyes: 1, sad: 0.8 });
  screen(ctx, () => { const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(200,210,255,0.12)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(5,0,20,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); });
});

// ======================= SCENA 9 · 23:59 (69.0 – 77.2)
shot(69.0, 71.0, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.1), 560, 1250, 0, 0.05, gt);
  garden(ctx, gt, { moonX: 860, moonY: 420 });
  const run = easeOut(seg(gt, 69.0, 70.6)), nx = lerp(-200, 340, run);
  drawLeo(ctx, 640, 1680, 0.78, { t: gt, turn: -0.5, look: [-1, 0], expr: 'shock', mouth: 0.2, blink: blinkAt(gt, 15), hands: [[-150, -172], [150, -172]] });
  drawOmbra(ctx, 900, 1680, 0.78, { t: gt - 0.5, turn: -0.5, hands: [[-150, -172], [150, -172]] }, { eyes: 1, sad: 0.4 });
  drawNonna(ctx, nx, 1720, 0.78, { t: gt, walk: run < 0.98 ? gt * 2.4 : NaN, turn: 0.5, look: [1, 0], expr: 'determined', blink: blinkAt(gt, 7), lean: 0.08, hands: [[-150, -200], [170, -300]], extra: (c) => lantern(c, 170, -300, 0.6, 0, gt * 3) });
});
shot(71.0, 72.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 2.4, 0.1), 540, 960, 0, 0, gt);
  garden(ctx, gt, { moonX: 860, moonY: 420, noFlies: true });
  const lit = smooth(seg(gt, 71.55, 71.85)) * (1 - 0.6 * smooth(seg(gt, 72.3, 72.8)));
  tint(ctx, `rgba(10,5,30,${0.35 * (1 - lit)})`);
  lantern(ctx, 540, 760, 1.4, lit, gt);
  if (lit > 0) for (let i = 0; i < 8; i++) sparkle(ctx, 540 + Math.cos(i + gt) * 260, 980 + Math.sin(i * 1.7 + gt) * 220, 18, '#ffe9a0', lit);
});
shot(72.8, 74.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.7, 0.08), 540, 1210, 0, 0, gt);
  garden(ctx, gt, { moonX: 860, moonY: 420 });
  const card = easeBack(seg(gt, 73.6, 74.0));
  drawLeo(ctx, 540, 1700, 0.95, { t: gt, expr: 'worry', blink: blinkAt(gt, 16), look: [card > 0.5 ? -0.6 : 0.6, 0.6], hands: [[-190, -330], [190, -330]], armsFront: true,
    extra: (c) => { lantern(c, 190, -330, 0.55, 0.35, gt); if (card > 0) { c.save(); c.translate(-190, -330); c.scale(card, card); nameCard(c, 0, -40, 0.7, -0.1); pen(c, 60, -10, 0.55, 0.5); c.restore(); } } });
});
shot(74.6, 77.2, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.3, 0.1), 540, 1230, 0, 0, gt);
  garden(ctx, gt, { moonX: 540, moonY: 520 });
  drawOmbra(ctx, 830, 1700, 0.8, { t: gt - 0.5, turn: -0.5, hands: [[-150, -172], [150, -172]] }, { eyes: 1, sad: 0.3 });
  drawLeo(ctx, 430, 1720, 0.85, { t: gt, expr: 'determined', blink: blinkAt(gt, 16), look: [0, 0], hands: [[-190, -330], [190, -330]], armsFront: true,
    extra: (c) => { lantern(c, 190, -330, 0.55, 0.3, gt); nameCard(c, -190, -370, 0.7, -0.1); pen(c, -130, -340, 0.55, 0.5); } });
  drawNonna(ctx, 100, 1760, 0.72, { t: gt, expr: 'happy', blink: blinkAt(gt, 7), look: [1, -0.2], turn: 0.4, hands: [[-150, -200], [150, -200]] });
});

// ======================= SCENA 10 · SCEGLI (77.2 – 90)
// 77.2: silenzio di 1 s su Leo che guarda in camera, poi parla; a 82.5 lo schermo si divide in A / B
shot(77.2, 82.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 5.3, 1.9, 0.12), 540, 990, 0, 0, gt);
  garden(ctx, gt, { moonX: 820, moonY: 560 });
  drawOmbra(ctx, 860, 1780, 0.9, { t: gt - 0.5, turn: -0.3 }, { eyes: 1 });
  drawLeo(ctx, 480, 1780, 1.0, { t: gt, expr: 'determined', mouth: talk('leo', gt), blink: blinkAt(gt, 17), look: [0, 0], hands: [[-190, -330], [190, -330]], armsFront: true,
    extra: (c) => { lantern(c, 190, -330, 0.55, 0.3, gt); nameCard(c, -190, -370, 0.7, -0.1); } });
});
const YEL = '#ffd34d', BLU = '#7fd8ff';
function panelA(ctx, gt, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe38a'); g.addColorStop(1, '#ffb347'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.translate(x + w / 2, y + h * 0.62); ctx.rotate(gt * 0.15); for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -90); ctx.lineTo(900, 90); ctx.fill(); } ctx.restore();
  const fx = x + w / 2, fy = y + h - 50;
  ctx.fillStyle = 'rgba(160,90,20,0.25)'; ctx.fill(ellipse(fx, fy, 220, 30));
  // l'ombra abbraccia Leo; filo di luce che lega i piedi
  drawOmbra(ctx, fx + 85, fy, 0.62, { t: gt, turn: 0.6, flip: true, hands: [[-170, -320], [130, -330]] }, { eyes: 1, smile: 1 });
  drawLeo(ctx, fx - 85, fy, 0.62, { t: gt, expr: 'happy', mouth: 0.3, blink: blinkAt(gt, 18), turn: 0.4, look: [0.6, 0], noGroundShadow: true, hands: [[-170, -560], [180, -330]], armsFront: true, extra: (c) => lantern(c, -170, -560, 0.6, 1, gt) });
  lightThread(ctx, fx - 85, fy - 8, fx + 85, fy - 8, gt, 1, 7);
  lightThread(ctx, fx - 85 - 105, fy - 330, fx + 85, fy - 8, gt, 0.5, 4);
  ctx.restore();
}
function panelB(ctx, gt, x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2f7a'); g.addColorStop(0.55, '#4f8fe0'); g.addColorStop(1, '#9fe0ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const R = rng(91); for (let i = 0; i < 40; i++) { const sx = x + R() * w, sy = y + R() * h * 0.55; ctx.fillStyle = `rgba(255,255,230,${0.4 + 0.5 * Math.sin(gt * 3 + i)})`; ctx.fill(circle(sx, sy, 2 + R() * 3)); }
  const fx = x + w / 2, fy = y + h - 50;
  // l'ombra libera corre via nel cielo stellato salutando (ciclo)
  const ph = (gt * 0.32) % 1, ox = fx + 60 + ph * 220, oy = fy - ph * 480;
  ctx.save(); ctx.globalAlpha = Math.min(1, (1 - ph) * 3);
  drawOmbra(ctx, ox, oy, 0.55 * (1 - ph * 0.45), { t: gt, walk: gt * 2.2, turn: -0.4, hands: [[-150, -172], [170, -560 + Math.sin(gt * 10) * 40]] }, { eyes: 1, smile: 1 });
  for (let i = 0; i < 6; i++) sparkle(ctx, ox - 40 - i * 34, oy + 20 + i * 50, 12, BLU, 1 - i / 6);
  ctx.restore();
  ctx.fillStyle = 'rgba(20,40,90,0.25)'; ctx.fill(ellipse(fx - 90, fy, 180, 28));
  drawLeo(ctx, fx - 100, fy, 0.62, { t: gt, expr: 'happy', mouth: 0.2, blink: blinkAt(gt, 19), turn: 0.4, look: [0.7, -0.6], noGroundShadow: true, hands: [[-110, -330], [120, -350 + Math.sin(gt * 6) * 10]], armsFront: true,
    extra: (c) => { nameCard(c, -40, -380, 0.75, -0.08, 'Nerino', 0.4 + 0.6 * ((gt * 0.3) % 1)); pen(c, 110, -360, 0.5, 0.4); } });
  ctx.restore();
}
function choiceButton(ctx, x, y, letter, col, label, gt, ph, inK) {
  if (inK <= 0.01) return;
  const s = inK * (1 + 0.06 * Math.max(0, Math.sin(gt * 4.5 - ph)));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(ctx, 0, 0, 230, col, 0.6);
  flat(ctx, circle(0, 12, 115), 'rgba(10,0,25,0.45)', 0);
  flat(ctx, circle(0, 0, 115), col, 10);
  ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(ellipse(-36, -54, 44, 22, -0.5));
  txt(ctx, letter, 0, 50, { size: 150, lw: 12, stroke: '#2a1640' });
  ctx.restore();
  txt(ctx, label, x, y + 175, { size: 54, lw: 11, a: inK > 0.5 ? 1 : 0 });
}
shot(82.5, DUR, 'whoosh', (ctx, gt, lt) => {
  const top = 300, h = 1000;
  const inA = easeOut(seg(gt, 82.5, 82.9)), inB = easeOut(seg(gt, 82.6, 83.0));
  ctx.fillStyle = '#1b0f33'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a55'); g.addColorStop(1, '#120a26'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(lerp(-560, 0, inA), 0); panelA(ctx, gt, 0, top, 536, h); ctx.restore();
  ctx.save(); ctx.translate(lerp(560, 0, inB), 0); panelB(ctx, gt, 544, top, 536, h); ctx.restore();
  // linea divisoria luminosa
  ctx.fillStyle = '#fff'; ctx.fillRect(536, top, 8, h * Math.min(inA, inB));
  choiceButton(ctx, 268, top + 150, 'A', YEL, 'LA LUCE', gt, 0, easeBack(seg(gt, 82.75, 83.15)));
  choiceButton(ctx, 812, top + 150, 'B', BLU, 'UN NOME', gt, Math.PI, easeBack(seg(gt, 82.9, 83.3)));
  // "A o B?" al centro
  const q = easeBack(seg(gt, 83.95, 84.3));
  if (q > 0) {
    ctx.save(); ctx.translate(540, 168); const qs = q * 0.72 * (1 + 0.04 * Math.sin(gt * 5)); ctx.scale(qs, qs);
    flat(ctx, rrect(-200, -85, 400, 170, 85), 'rgba(25,12,50,0.92)', 8, '#fff');
    txt(ctx, 'A', -105, 40, { size: 112, fill: YEL, lw: 10, shadow: false }); txt(ctx, 'o', 0, 34, { size: 80, lw: 9, shadow: false }); txt(ctx, 'B?', 100, 40, { size: 112, fill: BLU, lw: 10, shadow: false });
    ctx.restore();
  }
  const c = easeBack(seg(gt, 84.85, 85.2));
  if (c > 0) {
    ctx.save(); ctx.translate(540, top + h + 75); ctx.scale(c, c);
    flat(ctx, rrect(-370, -52, 740, 104, 52), '#ffffff', 7);
    const ic = rrect(-345, -32, 76, 56, 18); flat(ctx, ic, '#ff4f7a', 5); flat(ctx, blob([[-312, 22], [-292, 22], [-318, 44]], 0.1), '#ff4f7a', 0); ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) ctx.fill(circle(-323 + i * 20, -4, 5.5));
    txt(ctx, 'SCRIVILO NEI COMMENTI', 40, 19, { size: 50, fill: '#2a1640', lw: 0, shadow: false });
    ctx.restore();
  }
  // testo finale dopo la voce
  const e = smooth(seg(gt, 86.8, 87.2));
  if (e > 0) {
    txt(ctx, 'VINCE LA SCELTA', 540, 1560, { size: 74, a: e, fill: YEL, lw: 13 });
    txt(ctx, 'CON PIÙ VOTI!', 540, 1645, { size: 74, a: e, fill: YEL, lw: 13 });
    txt(ctx, 'Nel prossimo video scopri cosa succede.', 540, 1730, { size: 44, font: 'Fredoka', weight: 700, a: e * smooth(seg(gt, 87.4, 87.8)), lw: 9 });
  }
});

// ------------------------------------------------------------------------------------------------ ETICHETTA IN ALTO, OROLOGIO, TITOLO
const SCENES = [
  [0, 'MEZZANOTTE', '21:00'], [8.7, 'IN RITARDO', '08:00'], [14.8, 'SORRIDE', '21:20'], [20.6, 'COPIA TUTTO', '21:40'], [30.2, 'ANCHE A ME', '22:15'],
  [36.4, 'SOLO DUE MODI', '23:00'], [45.6, 'NON GUARDARE', '23:30'], [51.6, 'SI STACCA', '23:45'], [60.6, 'NON È CATTIVA', '23:52'], [69.0, '23:59', '23:59'], [77.2, 'SCEGLI', '23:59'],
];
export const CHIMES = SCENES.slice(1, 10).map(s => s[0]);
const sceneAt = (t) => { let i = 0; SCENES.forEach((s, k) => { if (t >= s[0]) i = k; }); return i; };
function topLabel(ctx, t) {
  const i = sceneAt(t), [t0, label] = SCENES[i];
  const k = easeBack(seg(t, t0 + 0.05, t0 + 0.35));
  ctx.save(); ctx.font = '62px Luckiest'; const w = ctx.measureText(label).width + 80;
  const x = 60 + w / 2, y = 168;
  ctx.translate(x, y); ctx.scale(k, k);
  flat(ctx, rrect(-w / 2 + 5, -50 + 8, w, 100, 50), 'rgba(0,0,0,0.35)', 0);
  flat(ctx, rrect(-w / 2, -50, w, 100, 50), 'rgba(22,12,42,0.92)', 0);
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke(rrect(-w / 2, -50, w, 100, 50));
  flat(ctx, blob([[-w / 2 + 40, 44], [-w / 2 + 80, 44], [-w / 2 + 34, 76]], 0.1), 'rgba(22,12,42,0.92)', 0);
  txt(ctx, label, 0, 23, { size: 62, lw: 0, shadow: false, fill: i >= 8 && i <= 9 ? '#ff8a96' : '#ffffff' });
  ctx.restore();
}
function clockHUD(ctx, t) {
  const i = sceneAt(t), [t0, , time] = SCENES[i];
  const red = i >= 8, pulsing = i >= 9, flash = i === 1;
  const flip = pulse(t, t0, 0.35);
  const beat = pulsing ? Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.2)), 6) : 0;
  ctx.save(); ctx.translate(880, 168); const s = 1 + flip * 0.15 + beat * 0.08; ctx.scale(s, s);
  if (red) glow(ctx, 0, 0, 220, 'rgba(255,60,80,0.8)', 0.4 + beat * 0.6);
  const bg = red ? '#c8203a' : flash ? '#ffb347' : 'rgba(22,12,42,0.92)';
  flat(ctx, rrect(-150 + 5, -55 + 8, 300, 110, 30), 'rgba(0,0,0,0.35)', 0);
  flat(ctx, rrect(-150, -55, 300, 110, 30), bg, 5, red ? '#ffd0d6' : 'rgba(255,255,255,0.35)');
  // icona sveglia / sole per il flashback
  ctx.save(); ctx.translate(-92, 0);
  if (flash) { ctx.fillStyle = '#fff4c0'; ctx.fill(circle(0, 0, 22)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t; line(ctx, [[Math.cos(a) * 28, Math.sin(a) * 28], [Math.cos(a) * 38, Math.sin(a) * 38]], 5, '#fff4c0'); } }
  else { ctx.rotate(pulsing ? Math.sin(t * 40) * 0.12 : 0); flat(ctx, circle(0, 0, 32), '#fff', 4); line(ctx, [[0, 0], [0, -20]], 5); line(ctx, [[0, 0], [14, 6]], 5); flat(ctx, circle(-24, -26, 9), '#fff', 3); flat(ctx, circle(24, -26, 9), '#fff', 3); }
  ctx.restore();
  const colon = Math.floor(t * 2) % 2 ? ':' : ' ';
  const [hh, mm] = time.split(':');
  ctx.font = '800 66px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(hh, 0, 24); ctx.fillText(colon, 37, 20); ctx.fillText(mm, 80, 24);
  ctx.restore();
  if (flash) txt(ctx, 'STAMATTINA', 880, 268, { size: 40, font: 'Fredoka', weight: 700, lw: 8, fill: '#ffe08a' });
}
function title(ctx, t) {
  if (t > 2.3) return;
  const a = 1 - seg(t, 2.0, 2.3), k = easeBack(seg(t, 0.05, 0.4));
  ctx.save(); ctx.globalAlpha = a;
  txt(ctx, 'LA MIA OMBRA', 540, 430, { size: 96, sc: k, lw: 16 });
  txt(ctx, 'MI STA PER', 540, 535, { size: 96, sc: easeBack(seg(t, 0.15, 0.5)), lw: 16 });
  txt(ctx, 'SOSTITUIRE', 540, 655, { size: 122, fill: '#ffd84a', sc: easeBack(seg(t, 0.3, 0.65)), lw: 18 });
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------ SOTTOTITOLI (stile TikTok)
const COLS = { yel: '#ffd84a', blu: '#7fd8ff', '': '#ffffff' };
function subtitles(ctx, t) {
  const g = GROUPS.find(g => t >= g.t0 && t < g.t1);
  if (!g) return;
  const size = 92;
  ctx.save(); ctx.font = `${size}px Luckiest`; ctx.textBaseline = 'alphabetic';
  const words = g.words.map(w => ({ ...w, s: w.w.replace(/[.,:;…]+$/g, '').replace(/…/g, '') }));
  const space = size * 0.38, maxW = 920;
  const lines = [[]]; let lw = 0;
  for (const w of words) { const ww = ctx.measureText(w.s).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += ww + space; }
  const baseY = t > 82.5 ? (lines.length > 1 ? 1560 : 1620) : (lines.length > 1 ? 1430 : 1500), lh = size * 1.08;
  lines.slice(0, 2).forEach((L, li) => {
    const tot = L.reduce((a, w) => a + w.ww, 0) + space * (L.length - 1);
    let x = 540 - tot / 2; const y = baseY + li * lh;
    for (const w of L) {
      if (t >= w.t0 - 0.03) {
        const k = seg(t, w.t0 - 0.03, w.t0 + (w.pop ? 0.22 : 0.13));
        const sc = w.pop ? lerp(0.4, 1, easeBack(k)) * (1 + 0.12 * Math.sin(k * Math.PI)) : lerp(0.7, 1, easeOut(k));
        ctx.save(); ctx.translate(x + w.ww / 2, y - size * 0.35); ctx.scale(sc, sc); ctx.rotate(w.pop ? (1 - k) * -0.08 : 0);
        ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(10,4,25,0.55)'; ctx.strokeText(w.s, 4, size * 0.35 + 8);
        ctx.lineWidth = 18; ctx.strokeStyle = '#150a28'; ctx.strokeText(w.s, 0, size * 0.35);
        ctx.fillStyle = COLS[w.col] || '#fff'; ctx.fillText(w.s, 0, size * 0.35);
        ctx.restore();
      }
      x += w.ww + space;
    }
  });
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
    ctx.save(); if (s.tr === 'whoosh') ctx.filter = `blur(${Math.sin(k * Math.PI) * 16}px)`;
    ctx.drawImage(bufA, -W * e, 0); ctx.drawImage(bufB, W * (1 - e), 0); ctx.restore();
    if (s.tr === 'whoosh') { ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.5; ctx.fillStyle = '#fff'; const R = rng(5); for (let j = 0; j < 14; j++) { const y = R() * H, w = 200 + R() * 500; ctx.fillRect((1 - e) * W * 1.5 - w + R() * 300 - 300, y, w, 4 + R() * 6); } ctx.restore(); }
  } else drawShot(ctx, s, t);
  for (const sh of SHOTS) {
    if (sh.tr !== 'flash') continue;
    const dt = t - sh.t0; if (dt < -0.06 || dt > 0.25) continue;
    const a = dt < 0 ? (dt + 0.06) / 0.06 : 1 - dt / 0.25;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,220,${a * 0.6})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  // grana della carta
  if (GRAIN) { ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(GRAIN, 0, 0, W, H); ctx.restore(); }
  title(ctx, t);
  topLabel(ctx, t);
  clockHUD(ctx, t);
  subtitles(ctx, t);
}
