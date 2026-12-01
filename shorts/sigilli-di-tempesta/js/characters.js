// Personaggi di "Sigilli di Tempesta". Disegnati in codice, cel-shading a due toni, contorni spessi,
// proporzioni morbide (testa grande) come la copertina di riferimento.
// Coordinate locali: origin = punto tra i piedi, y verso l'alto NEGATIVO. Altezze: Nimbo 760, Fulvia 780,
// Cirro 800, Vortice 880 (fluttuante, senza gambe), Ugo 210, Bufera 1500, Bambino 470, extra ~740.
import { OUT, TAU, tone, flat, ellipse, circle, rrect, blob, limb, line, curve, clamp, lerp, noise1, sparkle, glow, fluffy } from './draw.js';
import { face, noseDot, legs, arms } from './kit.js';

export const PAL = {
  nimbo:   { skin: '#ffd7b0', skinS: '#eeb084', hair: '#26202b', hairS: '#171119', hood: '#e6b02a', hoodS: '#c4911e', coat: '#ffcf3e', coatS: '#e2ad26', pocket: '#e6b02a', pants: '#3a4666', pantsS: '#2a3450', boots: '#6a4a34', bootsS: '#4e3424', iris: '#f2a93b', irisHi: '#ffd98c', glowIris: '#eaf8ff' },
  fulvia:  { skin: '#ffd2ad', skinS: '#efad84', hair: '#e04a3f', hairS: '#b53126', coat: '#ffd04a', coatS: '#e0ab2c', emblem: '#fff', pants: '#3a4666', pantsS: '#2a3450', boots: '#5d3a26', bootsS: '#432818', iris: '#e8973f', irisHi: '#ffd28c' },
  cirro:   { skin: '#f2cdb2', skinS: '#d9ab8c', hair: '#2a3550', hairS: '#1c2438', scarf: '#9aa1b4', scarfS: '#767d8c', coat: '#4a6472', coatS: '#38505c', pants: '#2f3a4a', pantsS: '#222b38', boots: '#3a3a44', bootsS: '#282830', iris: '#7fd8ff', irisHi: '#c2ecff' },
  vortice: { skin: '#f2e4f0', skinS: '#d9c2dd', hair: '#1c1426', hairS: '#3a2450', gown: '#6a3aa0', gownS: '#4d2a78', gownD: '#38205c', wing: '#2a1830', wingS: '#1a0f22', iris: '#b48cff', irisHi: '#dcc2ff', crown: '#38244a' },
  ugo:     { body: '#8a6a4a', bodyS: '#6a4e34', disk: '#f2e8d8', diskS: '#d9c8ac', eye: '#e8973f', beak: '#e6a02a', beakS: '#c4821c', wing: '#6a4e34' },
  bufera:  { body: '#2a2438', bodyS: '#181326', puff: '#4a4058', horn: '#d8d2e0', hornS: '#a9a2bc', eye: '#ff2a3c', bolt: '#9fd8ff' },
  voce:    { glow: '#ffe9b0', glowS: '#e8c87a' },
};
const SKIN = { skin: '#ffd2ad', skinS: '#efad84' };

// ------------------------------------------------------------------ NIMBO, 15 anni — il Tratto Vuoto
// Felpona gialla con cappuccio sulle spalle, capelli neri a punte morbide, occhi ambra grandi.
// opts.glowEyes: occhi che si accendono bianco-ciano (quando il Tratto si accende).
function nimboHair(ctx, hx, hy, r, wind = 0) {
  const wob = (i) => noise1(i * 3.1 + 2) * wind * 0.05;
  const pts = [[-1.04, -0.02], [-1.30 + wob(0), -0.72], [-0.62, -0.52], [-0.44 + wob(1), -1.30], [0.10, -0.84], [0.44 + wob(2), -1.38], [0.72, -0.80], [1.30 + wob(3), -0.78], [1.02, 0.00],
    [0.72, -0.42], [0.50, -0.22], [0.26, -0.46], [0.02, -0.24], [-0.22, -0.48], [-0.46, -0.24], [-0.70, -0.44]];
  tone(ctx, blob(pts.map(([x, y]) => [hx + x * r, hy + y * r]), 0.36), '#26202b', '#171119', 5, 7, 7);
}
function hoodNeck(ctx, ny) { // cappuccio raccolto sul collo
  tone(ctx, blob([[-96, ny + 30], [-70, ny - 34], [0, ny - 48], [70, ny - 34], [96, ny + 30], [52, ny + 52], [-52, ny + 52]], 0.5), '#e6b02a', '#c4911e', 0, 8, 7);
}
function glowEyes(ctx, cx, cy, r, col) { // sovrappone gli occhi accesi (bianco-ciano)
  const ex = r * 0.36, ey = cy + r * 0.10;
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    glow(ctx, x, ey, r * 0.42, 'rgba(190,235,255,0.75)', 0.95);
    ctx.fillStyle = '#f4fbff';
    ctx.fill(ellipse(x, ey, r * 0.21, r * 0.27));
    ctx.fillStyle = col; ctx.globalAlpha = 0.55;
    ctx.fill(circle(x, ey + r * 0.05, r * 0.13));
    ctx.globalAlpha = 1;
    ctx.lineWidth = r * 0.05; ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.ellipse(x, ey, r * 0.21, r * 0.27, 0, 0, TAU); ctx.stroke();
  }
}
export function drawNimbo(ctx, x, y, s, f, o = {}) {
  const P = PAL.nimbo;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  ctx.rotate((f.lean || 0) * 0.14);
  const breathe = Math.sin(t * 2.0) * 3;
  legs(ctx, P, f, { hipY: -300, legW: 44, spread: 46, pants: P.pants, pantsS: P.pantsS, boots: P.boots, bootsS: P.bootsS });
  // felpona gialla con tasca kangaroo
  const coat = blob([[-100, -560 + breathe], [100, -560 + breathe], [112, -460], [86, -312], [-86, -312], [-112, -460]], 0.44);
  tone(ctx, coat, P.coat, P.coatS, 7, 9, 7);
  tone(ctx, blob([[-56, -370], [56, -370], [62, -320], [-62, -320]], 0.5), P.pocket, '#c4911e', 0, 6, 6); // tasca
  // cappuccio sul collo
  hoodNeck(ctx, -568 + breathe);
  flat(ctx, limb(0, -556, 0, -590, 32), P.skin, 5);
  // testa grande (chibi)
  const hx = turn * 20, hy = -690 + breathe * 0.5, hr = 118;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.96), P.skin, P.skinS, turn * 8, 9, 7);
  for (const sd of [-1, 1]) flat(ctx, ellipse(sd * hr * 0.98, 4, 14, 22, sd * 0.2), P.skin, 5);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, { ...P, iris: o.glowEyes ? P.glowIris : P.iris, irisHi: '#ffffff' }, { bigEyes: true });
  if (o.glowEyes) glowEyes(ctx, 0, 0, hr, o.glowCol || '#bfe9ff');
  nimboHair(ctx, 0, -6, hr, o.wind ?? 1);
  ctx.restore();
  const drawArms = arms(ctx, P, { ...f, t }, { shX: 88, shY: -536 + breathe, armW: 42, sleeve: P.coat, sleeveS: P.coatS, glove: P.skin, gloveS: P.skinS, handR: 28, l1: 106, l2: 98 });
  drawArms();
  ctx.restore();
}

// ------------------------------------------------------------------ FULVIA, 15 anni — Compagnia del Fulmine
// Caschetto rosso, impermeabile giallo con fulmine bianco sul petto, aria sfacciata.
function fulviaHair(ctx, hx, hy, r, wind = 0) {
  const wob = noise1(wind) * 0.04;
  const pts = [[-1.06, 0.06], [-1.16 + wob, -0.80], [-0.52, -0.66], [0.02, -0.96], [0.56, -0.64], [1.14, -0.80], [1.05, 0.06],
    [0.86, -0.34], [0.62, -0.14], [0.38, -0.40], [0.12, -0.16], [-0.14, -0.42], [-0.40, -0.16], [-0.66, -0.38]];
  tone(ctx, blob(pts.map(([x, y]) => [hx + x * r, hy + y * r]), 0.4), '#e04a3f', '#b53126', 5, 7, 7);
}
function boltEmblem(ctx, x, y, s, col = '#fff') {
  const p = blob([[x - 12 * s, y - 34 * s], [x + 14 * s, y - 36 * s], [x - 2 * s, y - 6 * s], [x + 16 * s, y - 8 * s], [x - 12 * s, y + 34 * s], [x - 2 * s, y + 2 * s], [x - 18 * s, y + 4 * s]], 0.3);
  flat(ctx, p, col, 4);
}
export function drawFulvia(ctx, x, y, s, f, o = {}) {
  const P = PAL.fulvia;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  ctx.rotate((f.lean || 0) * 0.14);
  const breathe = Math.sin(t * 2.2) * 3;
  legs(ctx, P, f, { hipY: -310, legW: 42, spread: 44, pants: P.pants, pantsS: P.pantsS, boots: P.boots, bootsS: P.bootsS, cuff: P.coat });
  const coat = blob([[-96, -570 + breathe], [96, -570 + breathe], [108, -470], [84, -322], [-84, -322], [-108, -470]], 0.44);
  tone(ctx, coat, P.coat, P.coatS, -7, 9, 7);
  flat(ctx, limb(0, -566, 0, -600, 30), P.skin, 5);
  boltEmblem(ctx, -38, -452 + breathe, 0.9);
  const hx = turn * 20, hy = -700 + breathe * 0.5, hr = 114;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.96), P.skin, P.skinS, turn * 8, 9, 7);
  for (const sd of [-1, 1]) flat(ctx, ellipse(sd * hr * 0.98, 4, 14, 22, sd * 0.2), P.skin, 5);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, P, { bigEyes: true });
  fulviaHair(ctx, 0, -4, hr, o.wind ?? 1);
  ctx.restore();
  const drawArms = arms(ctx, P, { ...f, t }, { shX: 84, shY: -546 + breathe, armW: 40, sleeve: P.coat, sleeveS: P.coatS, glove: P.skin, gloveS: P.skinS, handR: 26, l1: 104, l2: 96 });
  drawArms();
  ctx.restore();
}

// ------------------------------------------------------------------ CIRRO, 16 anni — silenzioso, sciarpa grigia
function cirroHair(ctx, hx, hy, r) {
  const pts = [[-1.05, 0.04], [-1.10, -0.84], [-0.40, -0.62], [0.16, -0.92], [0.70, -0.58], [1.12, -0.76], [1.04, 0.04],
    [0.80, -0.36], [0.52, -0.16], [0.24, -0.42], [-0.04, -0.18], [-0.32, -0.44], [-0.60, -0.20], [-0.84, -0.40]];
  tone(ctx, blob(pts.map(([x, y]) => [hx + x * r, hy + y * r]), 0.4), '#2a3550', '#1c2438', 5, 7, 7);
}
export function drawCirro(ctx, x, y, s, f, o = {}) {
  const P = PAL.cirro;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  ctx.rotate((f.lean || 0) * 0.14);
  const breathe = Math.sin(t * 1.8) * 3;
  legs(ctx, P, f, { hipY: -330, legW: 44, spread: 46, pants: P.pants, pantsS: P.pantsS, boots: P.boots, bootsS: P.bootsS });
  const coat = blob([[-96, -590 + breathe], [96, -590 + breathe], [106, -480], [82, -338], [-82, -338], [-106, -480]], 0.44);
  tone(ctx, coat, P.coat, P.coatS, 7, 9, 7);
  flat(ctx, limb(0, -586, 0, -618, 30), P.skin, 5);
  // sciarpa grossa con coda al vento
  const ny = -604 + breathe, sway = noise1(t * 2.6) * (o.wind ?? 1) * 22;
  tone(ctx, blob([[-58, ny - 28], [58, ny - 28], [52, ny + 26], [-52, ny + 26]], 0.6), P.scarf, P.scarfS, 0, 8, 7);
  tone(ctx, blob([[-16, ny + 16], [-34 + sway, ny - 66], [-52 + sway, ny - 116], [-6 + sway, ny - 92], [2, ny + 12]], 0.5), P.scarf, P.scarfS, -5, 7, 7);
  const hx = turn * 20, hy = -712 + breathe * 0.5, hr = 112;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.96), P.skin, P.skinS, turn * 8, 9, 7);
  for (const sd of [-1, 1]) flat(ctx, ellipse(sd * hr * 0.98, 4, 14, 22, sd * 0.2), P.skin, 5);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, P, {});
  cirroHair(ctx, 0, -4, hr);
  ctx.restore();
  const drawArms = arms(ctx, P, { ...f, t }, { shX: 84, shY: -560 + breathe, armW: 42, sleeve: P.coat, sleeveS: P.coatS, glove: P.skin, gloveS: P.skinS, handR: 27, l1: 108, l2: 100 });
  drawArms();
  ctx.restore();
}

// ------------------------------------------------------------------ REGINA VORTICE — antagonista, cerchio viola
// Vestito viola a campana (fluttua, niente gambe), pelle chiara, lunghi capelli neri, occhi viola,
// corona a punte scure, ali di pipistrello che battono. opts.raise: braccia alzate (invocazione).
function vortexWings(ctx, t, o = {}) {
  const flap = Math.sin(t * (o.flap || 2.6)) * 0.30;
  for (const s of [-1, 1]) {
    ctx.save(); ctx.scale(s, 1);
    const k = 1 + flap * s * 0.5;
    const pts = [[18, -320], [150 * k, -420], [300 * k, -380 + flap * 40], [360 * k, -260 + flap * 30], [260 * k, -240],
      [310 * k, -170 + flap * 24], [220 * k, -150], [240 * k, -80 + flap * 18], [150 * k, -120], [120 * k, -40], [60, -160]];
    const p = blob(pts, 0.35);
    tone(ctx, p, o.col || '#2a1830', o.colS || '#1a0f22', 6, 8, 7);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(180,140,255,0.35)';
    for (const rr of [[18, -320], [140, -330], [110, -190], [80, -70]]) line(ctx, [[24, -300], rr], 3, 'rgba(180,140,255,0.30)');
    ctx.restore();
  }
}
function vortexHair(ctx, hx, hy, r, t) {
  const sway = noise1(t * 1.6) * 0.08;
  const pts = [[-1.02, 0.10], [-1.10 - sway, -1.30], [-0.50, -0.80], [0.0, -1.44], [0.50, -0.80], [1.10 + sway, -1.30], [1.02, 0.10],
    [0.72, -0.40], [0.44, -0.16], [0.16, -0.44], [-0.12, -0.18], [-0.42, -0.46], [-0.72, -0.36]];
  tone(ctx, blob(pts.map(([x, y]) => [hx + x * r, hy + y * r]), 0.4), '#1c1426', '#3a2450', 5, 9, 7);
}
export function drawVortice(ctx, x, y, s, f, o = {}) {
  const P = PAL.vortice;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  const float = Math.sin(t * 1.4) * 10;
  ctx.translate(0, float);
  const breathe = Math.sin(t * 2.0) * 3;
  vortexWings(ctx, t, o);
  // vestito a campana che si affusola in punta
  const gown = blob([[-78, -560 + breathe], [78, -560 + breathe], [150, -300], [240, -40], [150, -6], [0, -14], [-150, -6], [-240, -40], [-150, -300]], 0.42);
  tone(ctx, gown, P.gown, P.gownS, 8, 10, 7);
  // fascia + pendente
  tone(ctx, rrect(-80, -430 + breathe, 160, 30, 12), P.gownD, '#2a1848', 0, 6, 6);
  glow(ctx, 0, -380 + breathe, 40, 'rgba(180,140,255,0.8)', 0.9);
  flat(ctx, circle(0, -380 + breathe, 16), '#d8b8ff', 4);
  flat(ctx, limb(0, -556, 0, -586, 26), P.skin, 5);
  const hx = turn * 18, hy = -672 + breathe * 0.5, hr = 100;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.97), P.skin, P.skinS, turn * 8, 9, 7);
  face(ctx, 0, 0, hr, { ...f, turn: 0, expr: f.expr || 'smirk' }, P, {});
  vortexHair(ctx, 0, -6, hr, t);
  // corona a punte scure
  const cr = blob([[-44, -hr * 1.02], [-30, -hr * 1.30], [-14, -hr * 1.06], [0, -hr * 1.42], [14, -hr * 1.06], [30, -hr * 1.30], [44, -hr * 1.02]], 0.4);
  tone(ctx, cr, P.crown, '#241536', 0, 6, 6);
  ctx.restore();
  const drawArms = arms(ctx, P, { ...f, t, hands: o.raise ? [[-230, -760], [230, -760]] : f.hands }, { shX: 66, shY: -520 + breathe, armW: 34, sleeve: P.gown, sleeveS: P.gownS, glove: P.skin, gloveS: P.skinS, handR: 24, l1: 120, l2: 110 });
  drawArms();
  ctx.restore();
}

// ------------------------------------------------------------------ UGO — gufo famiglio (scie di nuvola)
export function drawUgo(ctx, x, y, s, f, o = {}) {
  const P = PAL.ugo;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0;
  const bob = Math.sin(t * 3.0) * 5, flap = Math.sin(t * (o.flapSpeed || 9));
  // ali
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.scale(sd, 1);
    const wp = blob([[26, -150 + bob], [78 + flap * 16, -180 + bob * 1.4], [104 + flap * 22, -120], [60, -96 + bob]], 0.5);
    tone(ctx, wp, P.wing, '#523c28', 5, 6, 6);
    ctx.restore();
  }
  // corpo
  const body = blob([[-44, -96 + bob], [44, -96 + bob], [52, -20], [0, 0], [-52, -20]], 0.5);
  tone(ctx, body, P.body, P.bodyS, 0, 7, 6);
  // dischi facciali + occhi enormi
  tone(ctx, blob([[-40, -128 + bob], [40, -128 + bob], [36, -66 + bob], [-36, -66 + bob]], 0.5), P.disk, P.diskS, 0, 6, 6);
  for (const sd of [-1, 1]) {
    const ex = sd * 18, ey = -100 + bob;
    tone(ctx, circle(ex, ey, 15), '#fff', '#e8e0d0', 0, 4, 4);
    ctx.fillStyle = P.eye; ctx.fill(circle(ex + sd * 2, ey + 1, 9.5));
    ctx.fillStyle = '#1e1218'; ctx.fill(circle(ex + sd * 2, ey + 1, 4.5));
    ctx.fillStyle = '#fff'; ctx.fill(circle(ex - 3 + sd * 2, ey - 3, 3));
    // ciuffetto sopracciglio
    line(ctx, [[ex - 10, ey - 16], [ex + 8, ey - 19]], 4);
  }
  // becco
  tone(ctx, blob([[-8, -92 + bob], [8, -92 + bob], [0, -76 + bob]], 0.3), P.beak, P.beakS, 0, 4, 4);
  // zampette
  for (const sd of [-1, 1]) line(ctx, [[sd * 12, -8], [sd * 14, 10]], 5, '#c4821c');
  ctx.restore();
}

// ------------------------------------------------------------------ BUFERA — bestia di nuvola della Regina
export function drawBufera(ctx, x, y, s, f, o = {}) {
  const P = PAL.bufera;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const t = f.t || 0, turn = f.turn || 0;
  const breathe = Math.sin(t * 1.6) * 8;
  // massa nuvolosa: 3 lobi + zampe di tempesta
  const main = blob([[-300, -780 + breathe], [-160, -1020], [60, -1060], [240, -940], [300, -720], [230, -470], [0, -420], [-240, -460]], 0.5);
  tone(ctx, main, P.body, P.bodyS, turn * 10, 10, 8);
  // protuberanze nuvola
  for (const [px, py, pr] of [[-220, -860, 90], [40, -980, 110], [230, -800, 85], [-60, -700, 100], [180, -620, 70]]) {
    tone(ctx, blob([[px - pr, py], [px - pr * 0.3, py - pr * 0.8], [px + pr * 0.5, py - pr * 0.7], [px + pr, py], [px + pr * 0.3, py + pr * 0.5], [px - pr * 0.4, py + pr * 0.5]], 0.5), P.puff, P.body, 0, 8, 6);
  }
  // fulmini nel corpo
  ctx.globalAlpha = 0.5 + Math.max(0, Math.sin(t * 7)) * 0.5;
  line(ctx, [[-120, -780], [-60, -700], [-110, -660], [-40, -580]], 6, P.bolt);
  line(ctx, [[120, -860], [170, -780], [130, -740], [190, -660]], 5, P.bolt);
  ctx.globalAlpha = 1;
  // corni ricurvi
  for (const sd of [-1, 1]) {
    const horn = blob([[sd * 120, -960], [sd * 230, -1120], [sd * 300, -1060], [sd * 190, -930]], 0.4);
    tone(ctx, horn, P.horn, P.hornS, sd * 5, 6, 7);
  }
  // occhi rossi affilati + bocca
  for (const sd of [-1, 1]) {
    const ex = sd * 90, ey = -800;
    glow(ctx, ex, ey, 60, 'rgba(255,42,60,0.5)', 0.9);
    const eye = blob([[ex - 55, ey], [ex - 10, ey - 34], [ex + 55, ey], [ex - 10, ey + 26]], 0.35);
    flat(ctx, eye, P.eye, 5);
    ctx.fillStyle = '#1a0510'; ctx.fill(circle(ex + sd * 8, ey - 2, 12));
  }
  const mp = blob([[-90, -640], [0, -600], [90, -640], [0, -560 + Math.sin(t * 3) * 12]], 0.4);
  flat(ctx, mp, '#12060f', 5);
  for (let i = 0; i < 4; i++) { // denti
    const tx = -60 + i * 40;
    flat(ctx, blob([[tx, -636], [tx + 14, -636], [tx + 7, -610]], 0.3), '#e8e2f0', 3);
  }
  // zampe nebbia
  for (const [lx, ly] of [[-170, 0], [-40, 0], [80, 0], [190, 0]]) {
    tone(ctx, limb(lx, -460, lx + 10, -60, 60), P.body, P.bodyS, 0, 6, 7);
    tone(ctx, blob([[lx - 44, -70], [lx + 60, -70], [lx + 70, 0], [lx - 54, 0]], 0.5), P.bodyS, '#0d0814', 0, 6, 6);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ LA VOCE NELLA PIOGGIA — figura luminosa che canta
export function drawVoce(ctx, x, y, s, f, o = {}) {
  const P = PAL.voce;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const t = f.t || 0;
  const a = o.alpha ?? 1;
  ctx.globalAlpha = a;
  glow(ctx, 0, -300, 320, 'rgba(255,233,176,0.55)', 0.95);
  // abito luminoso
  tone(ctx, blob([[-90, -430], [90, -430], [170, -160], [90, 0], [-90, 0], [-170, -160]], 0.45), P.glow, P.glowS, 0, 10, 6);
  flat(ctx, limb(0, -426, 0, -456, 24), '#fff2cf', 5);
  const hy = -540, hr = 86;
  ctx.save(); ctx.translate(0, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.96), '#fff2cf', '#ecd2a0', 0, 9, 6);
  face(ctx, 0, 0, hr, { ...f, expr: f.expr || 'closedhappy', blink: 0 }, { iris: '#e8c87a', irisHi: '#fff', lash: '#c9a050', brow: '#c9a050' }, { bigEyes: true });
  // capelli luminosi lunghi
  tone(ctx, blob([[-1.0, 0.1], [-1.2, -1.2], [0, -1.5], [1.2, -1.2], [1.0, 0.1], [0.5, -0.4], [-0.5, -0.4]].map(([px, py]) => [px * hr, py * hr + 6]), 0.4), '#ffe9b0', '#e8c87a', 0, 9, 6);
  ctx.restore();
  ctx.restore();
}

// ------------------------------------------------------------------ BAMBINO + ABITANTI
function simpleKid(ctx, x, y, s, f, P, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  const breathe = Math.sin(t * 2.0) * 2;
  legs(ctx, P, f, { hipY: o.hipY ?? -180, legW: 30, spread: 34, pants: P.pants, pantsS: P.pantsS, boots: P.boots, bootsS: P.bootsS, bootH: 22 });
  const tun = blob([[-64, -350 + breathe], [64, -350 + breathe], [72, -290], [56, -184], [-56, -184], [-72, -290]], 0.44);
  tone(ctx, tun, P.coat, P.coatS, 6, 7, 6);
  flat(ctx, limb(0, -346, 0, -368, 22), P.skin, 4);
  const hr = o.headR ?? 76;
  const hx = turn * 12, hy = -430 + breathe * 0.5;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.96), P.skin, P.skinS, turn * 6, 7, 6);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, P, { bigEyes: true });
  // capelli semplici
  const hs = o.hairStyle || 0;
  if (hs === 0) tone(ctx, blob([[-1.0, 0.0], [-0.9, -1.0], [-0.2, -0.7], [0.3, -1.1], [0.8, -0.7], [1.0, 0.0], [0.5, -0.35], [-0.5, -0.35]].map(([px, py]) => [px * hr, py * hr + 4]), 0.4), P.hair, P.hairS, 0, 6, 6);
  else if (hs === 1) { // codine
    tone(ctx, blob([[-1.05, 0.0], [-0.8, -1.05], [0.3, -1.15], [1.05, 0.0], [0.5, -0.4], [-0.5, -0.4]].map(([px, py]) => [px * hr, py * hr + 4]), 0.4), P.hair, P.hairS, 0, 6, 6);
    for (const sd of [-1, 1]) tone(ctx, blob([[sd * hr * 0.9, -hr * 0.5], [sd * hr * 1.5, -hr * 0.9], [sd * hr * 1.7, -hr * 0.3], [sd * hr * 1.0, -hr * 0.1]], 0.5), P.hair, P.hairS, sd * 4, 6, 6);
  } else { // cappello a cono
    tone(ctx, blob([[-1.15 * hr, -hr * 0.2], [0, -hr * 1.5], [1.15 * hr, -hr * 0.2]], 0.4), P.hat || '#584080', P.hatS || '#402d60', 0, 6, 6);
    tone(ctx, blob([[-1.0, -hr * 0.3], [1.0, -hr * 0.3], [1.0, -hr * 0.05], [-1.0, -hr * 0.05]].map(([px, py]) => [px * hr, py]), 0.5), P.hat || '#584080', P.hatS || '#402d60', 0, 6, 6);
  }
  ctx.restore();
  const drawArms = arms(ctx, P, { ...f, t }, { shX: 54, shY: -320 + breathe, armW: 30, sleeve: P.coat, sleeveS: P.coatS, glove: P.skin, gloveS: P.skinS, handR: 20, l1: 74, l2: 68 });
  drawArms();
  ctx.restore();
}
export function drawBambino(ctx, x, y, s, f, o = {}) {
  simpleKid(ctx, x, y, s, f, { ...SKIN, hair: '#5d4a3a', hairS: '#43331f', coat: '#c98a3e', coatS: '#a86e2e', pants: '#5a6a8a', pantsS: '#43526e', boots: '#5d3a26', bootsS: '#432818', iris: '#6b4a2c', irisHi: '#a87c4e' }, { ...o, hairStyle: 0 });
}
const VIL_COATS = [['#5f8f4f', '#456e38'], ['#8a5aa0', '#6a4278'], ['#4a7a9c', '#365c74'], ['#b0604a', '#8a4836'], ['#9aa1ae', '#767d8c']];
export function drawVillager(ctx, x, y, s, f, o = {}) {
  const i = Math.abs(o.i || 0) % VIL_COATS.length;
  simpleKid(ctx, x, y, s, f, { ...SKIN, hair: o.hairCol || '#4a3428', hairS: o.hairColS || '#33231a', coat: VIL_COATS[i][0], coatS: VIL_COATS[i][1], pants: '#3a4666', pantsS: '#2a3450', boots: '#5d3a26', bootsS: '#432818', iris: '#6b4a2c', irisHi: '#a87c4e', hat: o.hatCol, hatS: o.hatColS }, o);
}
