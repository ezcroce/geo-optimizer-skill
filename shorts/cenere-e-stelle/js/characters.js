// Personaggi di "Cenere e Stelle". Disegnati in codice, cel-shading a due toni, contorni spessi.
// Coordinate locali: origin = punto tra i piedi, y verso l'alto NEGATIVO. Altezze: Ren 800, Kaira 810, Brokk 1050, Vexar 900, Isolde 730, Pip 240, Bestia 1500.
import { OUT, TAU, tone, toneU, flat, ellipse, circle, rrect, blob, limb, line, curve, clamp, lerp, noise1, sparkle, glow, fluffy } from './draw.js';
import { face, noseDot, legs, arms } from './kit.js';

export const PAL = {
  ren: { skin: '#ffd2ad', skinS: '#efad84', hair: '#2b2130', hairS: '#1b1420', tip: '#b7b3c6', scarf: '#e04a2f', scarfS: '#b23320', tunic: '#f3e6cf', tunicS: '#d6c4a4', belt: '#7a4a2b', pants: '#3c4668', pantsS: '#2c3450', boots: '#5d3a26', bootsS: '#432818', glove: '#4a3a4a', gloveS: '#372b37', iris: '#f2a93b', irisHi: '#ffd98c' },
  kaira: { skin: '#ffd2ad', skinS: '#efad84', hair: '#2e86e0', hairS: '#1f63b8', cape: '#57cdbd', capeS: '#3aa899', top: '#2f4f5f', topS: '#223c48', pants: '#33455e', pantsS: '#253349', boots: '#5d3a26', bootsS: '#432818', iris: '#4fb3ff', irisHi: '#a8dcff', brow: '#1f63b8' },
  brokk: { skin: '#e9b48a', skinS: '#cf8f63', hair: '#4a3428', hairS: '#33231a', armor: '#9aa1ae', armorS: '#767d8c', armorD: '#5d6472', moss: '#5f8f4f', mossS: '#456e38', pants: '#6a5238', pantsS: '#503c28', boots: '#4a3a30', bootsS: '#332720', iris: '#6b4a2c', irisHi: '#a87c4e', brow: '#33231a' },
  vexar: { skin: '#f2d7bd', skinS: '#d9b394', hair: '#eceaf4', hairS: '#c9c4da', cape: '#191422', capeS: '#0e0b14', gold: '#d4a531', goldS: '#a87c20', uni: '#2a2138', uniS: '#1d1728', boots: '#1d1728', bootsS: '#120e18', iris: '#ffcf4d', irisHi: '#ffe9a0', brow: '#c9c4da' },
  isolde: { skin: '#ecc9a8', skinS: '#d3a986', hair: '#cfd0da', hairS: '#a9abb8', robe: '#6a4a9c', robeS: '#4d3273', hat: '#584080', hatS: '#402d60', iris: '#9b6ff2', irisHi: '#c9adff', brow: '#8b8d9c' },
  pip: { body: '#c3c9d6', bodyS: '#9ba3b6', faceFur: '#f7ddba', faceFurS: '#dfbf9a', inner: '#ffb3ba', eye: '#26202b', smoke: '#9aa1b4', earTip: '#8a92a6' },
  beast: { body: '#181020', bodyS: '#0d0814', horn: '#d8d2e0', hornS: '#a9a2bc', eye: '#ff2a3c' },
};

// ------------------------------------------------------------------ REN, 15 anni — protagonista, Scintilla Grigia
// Design: capelli neri a punte con punte grigio cenere, occhi ambra, sciarpa rosso brace (ricordo di sua madre),
// tunica crema, cintura marrone, pantaloni blu scuro, stivali, guanti senza dita.
function renHair(ctx, hx, hy, r, f, wind = 0) {
  const wob = (i) => noise1(f.t * 2.2 + i * 3.1) * wind * 0.07;
  // massa unica: punte + frangia frastagliata, contorno continuo
  const pts = [
    [-1.02, -0.05],                       // lato sinistro basso
    [-1.48 + wob(0), -0.85],              // punta 1
    [-0.76, -0.60],                       // incavo
    [-0.60 + wob(1), -1.52],              // punta 2
    [-0.12, -0.98],                       // incavo
    [0.30 + wob(2), -1.68],               // punta 3
    [0.62, -0.94],                        // incavo
    [1.32 + wob(3), -0.95],               // punta 4
    [1.04, -0.08],                        // lato destro
    // frangia sulla fronte (valle/punta alternati)
    [0.80, -0.50], [0.60, -0.30], [0.36, -0.54], [0.14, -0.30], [-0.12, -0.56], [-0.38, -0.30], [-0.64, -0.52],
  ];
  const p = blob(pts.map(([x, y]) => [hx + x * r, hy + y * r]), 0.32);
  tone(ctx, p, '#2b2130', '#1b1420', 5, 7, 7);
  // punte grigio cenere
  const tips = [[-1.48, -0.85, -0.76, -0.60], [-0.60, -1.52, -0.12, -0.98], [0.30, -1.68, 0.62, -0.94], [1.32, -0.95, 1.04, -0.08]];
  for (const [tx, ty, nx, ny] of tips) {
    const tp = blob([[hx + (tx * 0.86 + nx * 0.14) * r, hy + (ty * 0.86 + ny * 0.14) * r], [hx + tx * r + wob(1) * r, hy + ty * r], [hx + (tx * 0.72 + nx * 0.28) * r, hy + (ty * 0.72 + ny * 0.28) * r]], 0.3);
    flat(ctx, tp, '#b7b3c6', 4);
  }
}
function scarf(ctx, nx, ny, f, wind = 0) {
  tone(ctx, blob([[nx - 62, ny - 26], [nx + 62, ny - 26], [nx + 56, ny + 26], [nx - 56, ny + 26]], 0.6), '#e04a2f', '#b23320', 0, 8, 7);
  const sway = noise1(f.t * 3.1) * wind * 26, sway2 = noise1(f.t * 3.1 + 7) * wind * 20;
  const tail1 = blob([[nx - 30, ny + 10], [nx - 46 + sway, ny - 90], [nx - 62 + sway, ny - 150], [nx - 18 + sway * 1.2, ny - 126], [nx - 4 + sway, ny - 70], [nx + 4, ny + 12]], 0.5);
  const tail2 = blob([[nx + 8, ny + 14], [nx + 26 + sway2, ny - 70], [nx + 50 + sway2, ny - 126], [nx + 4 + sway2, ny - 104], [nx - 6 + sway2, ny - 50], [nx - 6, ny + 14]], 0.5);
  tone(ctx, tail1, '#e04a2f', '#b23320', -5, 7, 7);
  tone(ctx, tail2, '#e04a2f', '#b23320', 5, 7, 7);
}
export function drawRen(ctx, x, y, s, f, o = {}) {
  const P = PAL.ren;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  ctx.rotate((f.lean || 0) * 0.14);
  const breathe = Math.sin(t * 2.0) * 3;
  legs(ctx, P, f, { hipY: -320, legW: 42, spread: 46, pants: P.pants, pantsS: P.pantsS, boots: P.boots, bootsS: P.bootsS, cuff: '#f3e6cf' });
  // tunica
  const tun = blob([[-92, -560 + breathe], [92, -560 + breathe], [104, -470], [78, -318], [-78, -318], [-104, -470]], 0.42);
  tone(ctx, tun, P.tunic, P.tunicS, 7, 9, 7);
  // cintura
  tone(ctx, rrect(-86, -348, 172, 38, 12), P.belt, '#5d3620', 0, 6, 6);
  flat(ctx, rrect(-20, -344, 40, 30, 6), '#d4a531', 5); flat(ctx, rrect(-10, -338, 20, 18, 4), '#7a4a2b', 0);
  // collo
  flat(ctx, limb(0, -560, 0, -588, 34), P.skin, 5);
  scarf(ctx, 0, -586 + breathe, f, o.scarfWind ?? 1);
  // testa
  const hx = turn * 20, hy = -700 + breathe * 0.5, hr = 95;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.94), P.skin, P.skinS, turn * 8, 9, 7);
  for (const sd of [-1, 1]) flat(ctx, ellipse(sd * hr * 0.98, 4, 14, 20, sd * 0.2), P.skin, 5);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, P, { bigEyes: true });
  renHair(ctx, 0, -8, hr, f, o.scarfWind ?? 1);
  ctx.restore();
  // braccia
  const drawArms = arms(ctx, P, { ...f, t }, { shX: 82, shY: -540 + breathe, armW: 40, sleeve: P.tunic, sleeveS: P.tunicS, cuff: P.belt, glove: P.glove, gloveS: P.gloveS, handR: 26, l1: 108, l2: 100 });
  drawArms();
  ctx.restore();
}

// ------------------------------------------------------------------ KAIRA VENN, 17 anni — capitana della Compagnia Cometa
// Capelli blu corti a picchi, mantello verde acqua, corpetto scuro, due pugnali, stivali.
function kairaHair(ctx, hx, hy, r, f, wind = 0) {
  const wob = (i) => noise1(f.t * 2.6 + i * 2.3) * wind * 0.06;
  const pts = [
    [-1.04, -0.02],
    [-1.5 + wob(0), -0.72], [-0.80, -0.52],
    [-0.68 + wob(1), -1.42], [-0.18, -0.92],
    [0.28 + wob(2), -1.58], [0.60, -0.88],
    [1.34 + wob(3), -0.80], [1.04, 0.02],
    // frangia diagonale (più lunga sul lato destro)
    [0.72, -0.46], [0.48, -0.26], [0.18, -0.50], [-0.08, -0.28], [-0.36, -0.48], [-0.62, -0.26],
  ];
  const p = blob(pts.map(([x, y]) => [hx + x * r, hy + y * r]), 0.32);
  tone(ctx, p, '#2e86e0', '#1f63b8', 5, 7, 7);
  // ciuffo corto davanti all'orecchio (fermo alla mandibola)
  const lock = blob([[hx + r * 0.80, hy - r * 0.42], [hx + r * 1.04, hy - r * 0.05], [hx + r * 0.94, hy + r * 0.34], [hx + r * 0.66, hy + r * 0.22], [hx + r * 0.62, hy - r * 0.12]], 0.4);
  tone(ctx, lock, '#2e86e0', '#1f63b8', 4, 6, 6);
}
function dagger(ctx, hx, hy, ang, s = 1) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.scale(s, s);
  tone(ctx, rrect(-9, -78, 18, 66, 7), '#dfe6ef', '#aeb8c8', 0, 7, 6);
  tone(ctx, rrect(-13, -12, 26, 46, 10), '#5d3a26', '#432818', 0, 6, 6);
  flat(ctx, ellipse(0, -14, 26, 8), '#d4a531', 5);
  ctx.restore();
}
export function drawKaira(ctx, x, y, s, f, o = {}) {
  const P = PAL.kaira;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  ctx.rotate((f.lean || 0) * 0.14);
  const breathe = Math.sin(t * 2.2) * 3;
  const capeFlap = noise1(t * 2.4) * (o.capeWind ?? 1) * 20;
  // mantello (dietro, stretto alle spalle)
  const cape = blob([[-30, -590 + breathe], [-64 - capeFlap, -480], [-84 - capeFlap * 1.4, -320], [-64 - capeFlap, -140], [-28, -200], [-26, -430]], 0.42);
  tone(ctx, cape, P.cape, P.capeS, -8, 8, 7);
  legs(ctx, P, f, { hipY: -330, legW: 36, spread: 44, pants: P.pants, pantsS: P.pantsS, boots: P.boots, bootsS: P.bootsS, cuff: '#2f4f5f' });
  // corpetto
  const body = blob([[-74, -580 + breathe], [74, -580 + breathe], [84, -460], [62, -330], [-62, -330], [-84, -460]], 0.42);
  tone(ctx, body, P.top, P.topS, 7, 9, 7);
  // fascia chiara diagonale
  ctx.save(); ctx.clip(body);
  tone(ctx, blob([[-100, -480 + breathe], [100, -540 + breathe], [100, -500 + breathe], [-100, -440 + breathe]], 0.2), '#3c6274', '#315260', 0, 5, 0);
  ctx.restore();
  tone(ctx, rrect(-72, -350, 144, 34, 10), '#7a4a2b', '#5d3620', 0, 6, 6);
  flat(ctx, circle(0, -333, 16), '#d4a531', 5);
  // collo
  flat(ctx, limb(0, -580, 0, -606, 30), P.skin, 5);
  // spallina del mantello
  tone(ctx, circle(-52, -566 + breathe, 26), P.cape, P.capeS, -6, 6, 6);
  // testa
  const hx = turn * 20, hy = -718 + breathe * 0.5, hr = 90;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.94), P.skin, P.skinS, turn * 8, 9, 7);
  for (const sd of [-1, 1]) flat(ctx, ellipse(sd * hr * 0.98, 4, 13, 19, sd * 0.2), P.skin, 5);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, P, {});
  kairaHair(ctx, 0, -6, hr, f, o.capeWind ?? 1);
  ctx.restore();
  // braccia
  const drawArms = arms(ctx, P, { ...f, t }, {
    shX: 70, shY: -560 + breathe, armW: 36, sleeve: P.top, sleeveS: P.topS, cuff: '#7a4a2b', handR: 24, l1: 104, l2: 96,
  });
  drawArms();
  if (o.daggers) {
    // pugnali nelle mani (stesse costanti IK delle braccia di Kaira: shX=70, shY=-560, l1=104, l2=96)
    for (const sd of [-1, 1]) {
      const tgt = (f.hands && f.hands[sd < 0 ? 0 : 1]) || [sd * 150, -210];
      const [hx2, hy2] = handAt(sd, tgt);
      dagger(ctx, hx2, hy2, sd * 0.9 + 0.4, 0.9);
    }
  }
  ctx.restore();
}
// IK semplificato per posizionare props sulle mani (stesse costanti delle braccia di Kaira)
function handAt(sd, tgt) {
  const sx = sd * 70, sy = -560, l1 = 104, l2 = 96;
  let dx = tgt[0] - sx, dy = tgt[1] - sy, d = Math.hypot(dx, dy) || 1;
  const maxd = l1 + l2 - 0.5; if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
  return [sx + dx, sy + dy];
}

// ------------------------------------------------------------------ BROKK "IL MURO", 20 anni — gigante gentile in armatura di pietra
export function drawBrokk(ctx, x, y, s, f, o = {}) {
  const P = PAL.brokk;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  ctx.rotate((f.lean || 0) * 0.14);
  const breathe = Math.sin(t * 1.6) * 4;
  legs(ctx, P, f, { hipY: -480, legW: 66, spread: 58, pants: P.pants, pantsS: P.pantsS, boots: P.boots, bootsS: P.bootsS, bootH: 44, cuff: P.armorS });
  // braccia (dietro il torso? no: dopo, ma spallacci prima)
  // torso: tunica di cuoio con placche di pietra
  const body = blob([[-165, -860 + breathe], [165, -860 + breathe], [180, -700], [140, -470], [-140, -470], [-180, -700]], 0.42);
  tone(ctx, body, '#8a6a48', '#6e5236', 9, 12, 8);
  // placca pettorale di pietra
  tone(ctx, blob([[-110, -820 + breathe], [110, -820 + breathe], [126, -660], [86, -520], [-86, -520], [-126, -660]], 0.4), P.armor, P.armorS, 9, 12, 8);
  // fessure tra le pietre
  ctx.save(); ctx.clip(blob([[-110, -820 + breathe], [110, -820 + breathe], [126, -660], [86, -520], [-86, -520], [-126, -660]], 0.4));
  curve(ctx, -110, -690 + breathe, 0, -660 + breathe, 110, -690 + breathe, 8, P.armorD);
  line(ctx, [[-30, -820 + breathe], [-38, -540]], 8, P.armorD);
  line(ctx, [[38, -820 + breathe], [30, -540]], 8, P.armorD);
  ctx.restore();
  // muschio sulle spalle
  // cintura
  tone(ctx, rrect(-150, -500, 300, 52, 14), '#5d3a26', '#432818', 0, 7, 7);
  flat(ctx, rrect(-34, -492, 68, 36, 8), '#d4a531', 6);
  // spallacci di pietra (sopra le spalle)
  for (const sd of [-1, 1]) {
    tone(ctx, ellipse(sd * 152, -828 + breathe, 62, 46, sd * 0.15), P.armor, P.armorS, sd * 8, 9, 8);
    tone(ctx, ellipse(sd * 158, -856 + breathe, 40, 20, sd * 0.15), P.armorS, P.armorD, sd * 6, 6);
    flat(ctx, ellipse(sd * 148, -874 + breathe, 36, 12, sd * 0.15), P.moss, 0);
  }
  // collo
  flat(ctx, limb(0, -860, 0, -900, 46), P.skin, 6);
  // testa
  const hx = turn * 20, hy = -975 + breathe * 0.4, hr = 106;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.96), P.skin, P.skinS, turn * 9, 10, 8);
  for (const sd of [-1, 1]) flat(ctx, ellipse(sd * hr * 0.98, 6, 16, 23, sd * 0.2), P.skin, 6);
  // capelli corti a picchi
  tone(ctx, blob([
    [-hr * 0.98, -hr * 0.18], [-hr * 1.18, -hr * 0.62], [-hr * 0.6, -hr * 0.66],
    [-hr * 0.44, -hr * 1.16], [-hr * 0.05, -hr * 0.72],
    [hr * 0.3, -hr * 1.24], [hr * 0.5, -hr * 0.7],
    [hr * 1.05, -hr * 0.86], [hr * 0.96, -hr * 0.12],
  ], 0.32), P.hair, P.hairS, 6, 8, 7);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, P, {});
  // barba folta che copre mento e mascella
  tone(ctx, blob([
    [-hr * 0.72, hr * 0.18], [-hr * 0.78, hr * 0.62], [-hr * 0.4, hr * 1.18], [0, hr * 1.3], [hr * 0.42, hr * 1.14], [hr * 0.78, hr * 0.6], [hr * 0.72, hr * 0.18], [hr * 0.3, hr * 0.44], [-hr * 0.3, hr * 0.44],
  ], 0.35), P.hair, P.hairS, 0, 8, 7);
  // cicatrice sull'occhio sinistro (a destra guardando)
  ctx.save(); ctx.globalAlpha = 0.75; line(ctx, [[hr * 0.30, -hr * 0.52], [hr * 0.54, hr * 0.02]], 9, '#a86044');
  for (let i = 0; i < 3; i++) line(ctx, [[hr * (0.34 + i * 0.08), -hr * (0.40 - i * 0.16)], [hr * (0.38 + i * 0.08), -hr * (0.30 - i * 0.16)]], 5, '#a86044');
  ctx.restore();
  ctx.restore();
  // braccia massicce (maniche di cuoio, guanti di pelle)
  const drawArms = arms(ctx, P, { ...f, t }, { shX: 158, shY: -790 + breathe, armW: 58, sleeve: '#8a6a48', sleeveS: '#6e5236', cuff: P.armorS, glove: '#4a3a30', gloveS: '#332720', handR: 32, l1: 140, l2: 132 });
  drawArms();
  ctx.restore();
}

// ------------------------------------------------------------------ LORD VEXAR ORDANE, 28 anni — antagonista
// Elegante, capelli bianchi lunghi, occhi dorati, mantello nero con ricami d'oro.
export function drawVexar(ctx, x, y, s, f, o = {}) {
  const P = PAL.vexar;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  ctx.rotate((f.lean || 0) * 0.12);
  const breathe = Math.sin(t * 1.7) * 3;
  const capeFlap = noise1(t * 1.8) * (o.capeWind ?? 1) * 24;
  // capelli lunghi DIETRO tutto (fino alla vita, stretti alle spalle)
  const hairBack = blob([[50, -700 + breathe], [50, -760 + breathe], [-50, -760 + breathe], [-50, -700 + breathe], [-80, -420], [-96, -160 + capeFlap * 0.3], [-56, -120], [56, -120], [92, -180 + capeFlap * 0.3], [78, -430]], 0.35);
  tone(ctx, hairBack, P.hair, P.hairS, 6, 8, 7);
  // mantello nero (dietro, ampio)
  const cape = blob([[-46, -640 + breathe], [-150 - capeFlap, -520], [-190 - capeFlap * 1.3, -300], [-150 - capeFlap, -60], [-60, -120], [-60, -400]], 0.4);
  tone(ctx, cape, P.cape, P.capeS, -8, 8, 7);
  ctx.save(); ctx.globalAlpha = 0.85; tone(ctx, blob([[-150 - capeFlap, -60], [-120 - capeFlap, -80], [-70, -140], [-46, -220]], 0.4), P.gold, P.goldS, 0, 6, 0); ctx.restore();
  legs(ctx, P, f, { hipY: -360, legW: 40, spread: 44, pants: P.uni, pantsS: P.uniS, boots: P.boots, bootsS: P.bootsS, cuff: P.gold });
  // uniforme
  const body = blob([[-80, -620 + breathe], [80, -620 + breathe], [92, -500], [66, -360], [-66, -360], [-92, -500]], 0.42);
  tone(ctx, body, P.uni, P.uniS, 7, 9, 7);
  ctx.save(); ctx.globalAlpha = 0.9;
  curve(ctx, -60, -560 + breathe, 0, -520 + breathe, 60, -560 + breathe, 6, P.gold);
  curve(ctx, -58, -520 + breathe, 0, -480 + breathe, 58, -520 + breathe, 5, P.gold);
  line(ctx, [[0, -600 + breathe], [0, -380 + breathe]], 5, P.gold);
  for (const gy of [-430, -470, -510]) flat(ctx, ellipse(0, gy + breathe, 10, 16), P.gold, 0);
  ctx.restore();
  // spalline dorate
  for (const sd of [-1, 1]) tone(ctx, ellipse(sd * 74, -600 + breathe, 30, 18, sd * 0.3), P.gold, P.goldS, sd * 5, 6, 6);
  // colletto alto
  tone(ctx, blob([[-58, -628 + breathe], [58, -628 + breathe], [46, -682 + breathe], [-46, -682 + breathe]], 0.4), P.uni, P.uniS, 0, 7, 7);
  line(ctx, [[-46, -678 + breathe], [-38, -640 + breathe]], 6, P.gold); line(ctx, [[46, -678 + breathe], [38, -640 + breathe]], 6, P.gold);
  // testa
  const hx = turn * 20, hy = -745 + breathe * 0.5, hr = 92;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.94), P.skin, P.skinS, turn * 8, 7);
  // orecchie
  for (const sd of [-1, 1]) flat(ctx, ellipse(sd * hr * 0.98, 4, 13, 19, sd * 0.2), P.skin, 5);
  // capelli: calotta sopra la testa (attaccatura alta)
  tone(ctx, blob([
    [-hr * 0.98, -hr * 0.52], [-hr * 1.02, -hr * 1.0], [-hr * 0.35, -hr * 1.24],
    [hr * 0.4, -hr * 1.24], [hr * 1.02, -hr * 0.98], [hr * 0.98, -hr * 0.5],
    [hr * 0.5, -hr * 0.74], [hr * 0.1, -hr * 0.82], [-hr * 0.4, -hr * 0.8], [-hr * 0.68, -hr * 0.68],
  ], 0.35), P.hair, P.hairS, 5, 7, 7);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, P, { noLash: true });
  // lock laterali corti che incorniciano il viso (fino alla mascella)
  for (const sd of [-1, 1]) {
    const lk = blob([[sd * hr * 0.86, -hr * 0.44], [sd * hr * 1.02, -hr * 0.02], [sd * hr * 0.94, hr * 0.6], [sd * hr * 0.72, hr * 0.45], [sd * hr * 0.68, -hr * 0.06]], 0.4);
    tone(ctx, lk, P.hair, P.hairS, sd * 4, 6, 6);
  }
  // frangia a cortina (solo sulla fronte, sottile)
  tone(ctx, blob([[-hr * 0.8, -hr * 0.54], [-hr * 0.05, -hr * 0.96], [hr * 0.66, -hr * 0.68], [hr * 0.4, -hr * 0.4], [hr * 0.08, -hr * 0.56], [-hr * 0.26, -hr * 0.38]], 0.45), P.hair, P.hairS, 5, 6, 6);
  ctx.restore();
  // braccia
  const drawArms = arms(ctx, P, { ...f, t }, { shX: 74, shY: -600 + breathe, armW: 38, sleeve: P.uni, sleeveS: P.uniS, cuff: P.gold, handR: 25, l1: 108, l2: 100 });
  drawArms();
  ctx.restore();
}

// ------------------------------------------------------------------ MAESTRA ISOLDE, 60 anni — mentore
export function drawIsolde(ctx, x, y, s, f, o = {}) {
  const P = PAL.isolde;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  const breathe = Math.sin(t * 1.4) * 3;
  // veste lunga
  const robe = blob([[-95, -560 + breathe], [95, -560 + breathe], [120, -360], [145, -20], [-145, -20], [-120, -360]], 0.42);
  tone(ctx, robe, P.robe, P.robeS, 8, 10, 8);
  for (const [sx, sy] of [[-60, -300], [55, -420], [25, -220]]) sparkle(ctx, sx, sy, 15, '#c9adff', 0.8);
  flat(ctx, ellipse(0, -28, 150, 22), '#402d60', 6);
  // testa
  const hx = turn * 20 + 6, hy = -640 + breathe, hr = 82;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate((f.headTilt || 0) + 0.05);
  tone(ctx, ellipse(0, 0, hr, hr * 0.96), P.skin, P.skinS, turn * 8, 7);
  // capelli grigi raccolti + chignon
  tone(ctx, blob([[-hr * 0.95, -hr * 0.25], [-hr * 0.6, -hr * 0.95], [hr * 0.5, -hr * 0.92], [hr * 0.95, -hr * 0.28], [hr * 0.55, -hr * 0.72], [0, -hr * 0.82], [-hr * 0.55, -hr * 0.68]], 0.4), P.hair, P.hairS, 6, 7, 6);
  tone(ctx, circle(-hr * 0.72, -hr * 0.72, hr * 0.32), P.hair, P.hairS, 5, 6, 6);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, P, { noLash: true });
  // rughe gentili
  ctx.save(); ctx.globalAlpha = 0.4; curve(ctx, -hr * 0.62, hr * 0.30, -hr * 0.45, hr * 0.36, -hr * 0.28, hr * 0.30, 4); curve(ctx, hr * 0.28, hr * 0.30, hr * 0.45, hr * 0.36, hr * 0.62, hr * 0.30, 4); ctx.restore();
  // cappello a punta
  tone(ctx, blob([[-hr * 1.3, -hr * 0.66], [hr * 1.3, -hr * 0.66], [hr * 1.12, -hr * 0.92], [-hr * 1.12, -hr * 0.92]], 0.35), P.hat, P.hatS, 0, 7, 7);
  const coneTipX = hr * (0.18 + noise1(t * 0.8) * 0.06);
  tone(ctx, blob([[-hr * 0.52, -hr * 0.86], [hr * 0.42, -hr * 0.86], [coneTipX, -hr * 2.45]], 0.4), P.hat, P.hatS, 6, 8, 7);
  flat(ctx, rrect(-hr * 0.6, -hr * 0.98, hr * 1.2, 20, 9), '#c9adff', 5);
  sparkle(ctx, coneTipX, -hr * 2.1, 20, '#c9adff', 0.95);
  ctx.restore();
  // braccia: una al bastone (davanti alla veste), una libera
  const drawArms = arms(ctx, P, { ...f, t }, { shX: 66, shY: -520 + breathe, armW: 32, sleeve: P.robe, sleeveS: P.robeS, glove: P.skin, gloveS: P.skinS, handR: 23, l1: 96, l2: 88 });
  drawArms();
  // bastone (davanti, nella mano destra) con cristallo viola
  const staffX = 104, staffTop = -700 + breathe;
  tone(ctx, limb(staffX, 0, staffX - 12, staffTop, 16), '#7a4a2b', '#5d3620', 6, 7);
  glow(ctx, staffX - 12, staffTop - 14, 90, 'rgba(155,111,242,0.7)', 0.8);
  tone(ctx, ellipse(staffX - 12, staffTop - 18, 26, 34), '#b48cff', '#8a5fd0', 0, 7);
  ctx.restore();
}

// ------------------------------------------------------------------ PIP — volpe-nuvola grigia con coda di fumo
export function drawPip(ctx, x, y, s, f, o = {}) {
  const P = PAL.pip;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0;
  const bob = Math.sin(t * 2.8) * 8;
  // coda di fumo (dietro, a destra in locale) + coda folta
  ctx.save(); ctx.globalAlpha = 0.6;
  for (const [dx, dy, r] of [[95, -95, 26], [135, -150, 19], [163, -200, 13]]) {
    const wob = noise1(t * 3 + dx) * 7;
    flat(ctx, circle(dx + wob, dy - bob * 0.4, r), P.smoke, 0);
  }
  ctx.restore();
  ctx.translate(0, bob);
  // coda folta
  toneU(ctx, blob([[62, -95], [118, -70], [132, -30], [96, -18], [58, -40]], 0.45), P.body, P.bodyS, 6, 6, 6);
  flat(ctx, blob([[104, -62], [130, -42], [122, -26], [98, -30]], 0.45), P.earTip, 0);
  // corpo nuvola
  toneU(ctx, fluffy(0, -105, 92, 76, 11, 0.09, t * 0.4), P.body, P.bodyS, 6, 9, 7);
  // orecchie a punta (volpe, dritte ma proporzionate)
  for (const sd of [-1, 1]) {
    const ear = blob([[sd * 28, -150], [sd * 50, -212], [sd * 74, -146]], 0.35);
    toneU(ctx, ear, P.body, P.bodyS, sd * 5, 6, 6);
    flat(ctx, blob([[sd * 36, -156], [sd * 51, -200], [sd * 65, -152]], 0.35), P.inner, 0);
    // punta grigia
    flat(ctx, blob([[sd * 44, -206], [sd * 51, -217], [sd * 59, -202]], 0.35), P.earTip, 0);
  }
  // muso volpe
  toneU(ctx, ellipse(0, -92, 52, 40), P.faceFur, P.faceFurS, 4, 6, 6);
  toneU(ctx, blob([[-18, -74], [18, -74], [0, -48]], 0.5), '#fff', P.faceFurS, 0, 5, 5);
  flat(ctx, blob([[-8, -62], [8, -62], [0, -50]], 0.4), '#3b2530', 0);
  // occhi grandi
  const blink = f.blink || 0;
  for (const sd of [-1, 1]) {
    const ex = sd * 32, ey = -108;
    if (blink > 0.85) curve(ctx, ex - 12, ey + 4, ex, ey + 8, ex + 12, ey + 4, 5);
    else {
      flat(ctx, ellipse(ex, ey, 14, 17 * (1 - blink)), P.eye, 5);
      ctx.fillStyle = '#fff'; ctx.fill(circle(ex - 4, ey - 5, 5)); ctx.fill(circle(ex + 4, ey + 5, 3));
    }
  }
  if ((f.expr || '') === 'happy') curve(ctx, -14, -66, 0, -56, 14, -66, 5);
  // zampette
  for (const sd of [-1, 1]) toneU(ctx, ellipse(sd * 40, -12, 22, 15), P.body, P.bodyS, sd * 4, 4, 6);
  if (o.cenere) { glow(ctx, 0, -105, 150, 'rgba(201,203,212,0.8)', 0.7 * o.cenere); pipAsh(ctx, t); }
  ctx.restore();
}
function pipAsh(ctx, t) {
  for (let i = 0; i < 5; i++) {
    const a = t * 1.4 + i * 1.3;
    sparkle(ctx, Math.cos(a) * 70, -105 + Math.sin(a) * 50, 7, '#e6e8f2', 0.5 + 0.4 * Math.sin(t * 3 + i));
  }
}

// ------------------------------------------------------------------ DIVORATORE D'OMBRA — bestia con corna a spirale
// Vista 3/4: massa corporea larga, testa distinta in alto, 4 zampe, corna curve, spuntoni sul dorso.
export function drawBeast(ctx, x, y, s, f, o = {}) {
  const P = PAL.beast;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const t = f.t || 0;
  const breathe = Math.sin(t * 2.2) * 10;
  const roar = clamp(o.roar || 0);
  // fumo attorno
  ctx.save(); ctx.globalAlpha = 0.45;
  for (let i = 0; i < 6; i++) {
    const wx = Math.cos(i * 2.2 + t * 0.6) * 300, wy = -500 - Math.sin(i * 1.7 + t * 0.5) * 350;
    flat(ctx, circle(wx, wy, 70 + Math.sin(t * 2 + i) * 18), P.bodyS, 0);
  }
  ctx.restore();
  // zampe posteriori (le due esterne, più scure)
  for (const sd of [-1, 1]) tone(ctx, limb(sd * 290, -420, sd * 330, 0, 110), P.bodyS, P.bodyS, 0, 0, 8);
  // zampe anteriori (interne, più chiare)
  for (const sd of [-1, 1]) tone(ctx, limb(sd * 130, -450, sd * 160 + Math.sin(t * 3 + sd) * (o.stomp ? 20 : 0), 0, 120), P.body, P.bodyS, 10, 0, 8);
  // artigli
  for (const [cx2, col] of [[-330, P.bodyS], [-160, P.body], [160, P.body], [330, P.bodyS]]) {
    for (let i = 0; i < 3; i++) flat(ctx, blob([[cx2 - 40 + i * 34, 0], [cx2 - 30 + i * 34, -26], [cx2 - 14 + i * 34, 0]], 0.3), '#3a3450', 0);
    void col;
  }
  // corpo
  const body = blob([[-380, -420], [-350 - breathe, -760], [-160, -1010 + breathe], [180, -1040 + breathe * 1.2], [360, -860], [390, -560], [300, -340], [0, -300]], 0.45);
  tone(ctx, body, P.body, P.bodyS, 12, 14, 9);
  // spuntoni sul dorso
  for (let i = 0; i < 6; i++) {
    const k = i / 5, sx = -260 + k * 520, sy = -950 - Math.sin(Math.PI * k) * 120 + breathe * 0.5;
    tone(ctx, blob([[sx - 40, sy + 26], [sx + Math.sin(t * 3 + i) * 8, sy - 110], [sx + 40, sy + 22]], 0.4), P.body, P.bodyS, 0, 7, 7);
  }
  // testa (distinta, in alto al centro)
  const hx = 0, hy = -1230 + breathe * 0.6, hr = 175;
  tone(ctx, circle(hx, hy, hr), P.body, P.bodyS, 10, 12, 9);
  // corna a mezzaluna (partono dai lati della testa, spesse, si curano in fuori e in su)
  for (const sd of [-1, 1]) {
    const bx = hx + sd * hr * 0.5, by = hy - hr * 0.4;            // base dell'corno
    const P0 = [bx, by], C = [bx + sd * 190, by - 190], P1 = [bx + sd * 250, by - 380];
    const q = (k) => {
      const a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k;
      return [a * P0[0] + b * C[0] + c * P1[0], a * P0[1] + b * C[1] + c * P1[1]];
    };
    const pts = [];
    const N = 9;
    for (let i = 0; i <= N; i++) {                               // bordo esterno (spesso → sottile)
      const k = i / N, [x, y] = q(k);
      const w = lerp(48, 9, k);
      pts.push([x + sd * w, y]);
    }
    for (let i = N; i >= 0; i--) {                               // bordo interno
      const k = i / N, [x, y] = q(k);
      const w = lerp(48, 9, k);
      pts.push([x - sd * w * 0.45, y + w * 0.5]);
    }
    tone(ctx, blob(pts, 0.4), P.horn, P.hornS, sd * 6, 8, 7);
    // anelli sul corno
    for (const k of [0.3, 0.55, 0.78]) {
      const [x, y] = q(k), w = lerp(48, 9, k);
      line(ctx, [[x - sd * w * 0.5, y + 4], [x + sd * w * 0.7, y - 6]], 5, P.hornS);
    }
  }
  // muso/mascella
  tone(ctx, blob([[hx - 120, hy + 30], [hx + 120, hy + 10], [hx + 150, hy + 90], [hx + 20, hy + 160], [hx - 130, hy + 100]], 0.45), P.body, P.bodyS, 8, 10, 8);
  if (roar > 0.05) {
    const jaw = blob([[hx - 90, hy + 80], [hx + 100, hy + 70], [hx + 80, hy + 100 + roar * 80], [hx - 70, hy + 110 + roar * 70]], 0.4);
    ctx.save();
    flat(ctx, jaw, '#3a0d18', 6);
    ctx.clip(jaw); glow(ctx, hx, hy + 110, 160, 'rgba(255,42,60,0.9)', roar);
    ctx.restore();
    for (let i = 0; i < 5; i++) flat(ctx, blob([[hx - 70 + i * 42, hy + 76], [hx - 52 + i * 42, hy + 76], [hx - 61 + i * 42, hy + 104]], 0.4), '#e8e4f0', 4);
    // denti della mascella inferiore
    for (let i = 0; i < 4; i++) flat(ctx, blob([[hx - 58 + i * 42, hy + 96 + roar * 66], [hx - 40 + i * 42, hy + 96 + roar * 66], [hx - 49 + i * 42, hy + 72 + roar * 66]], 0.4), '#e8e4f0', 4);
  }
  // occhi rossi
  for (const sd of [-1, 1]) {
    const ex = hx + sd * 64, ey = hy - 26;
    glow(ctx, ex, ey, 90, 'rgba(255,42,60,0.85)', 0.9);
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(sd * 0.28);
    flat(ctx, ellipse(0, 0, 36, 17 * (1 - (f.blink || 0) * 0.9)), '#ff2a3c', 0);
    flat(ctx, ellipse(-8, 0, 12, 15 * (1 - (f.blink || 0) * 0.9)), '#ffd0d0', 0);
    ctx.restore();
  }
  // coda tentacolare
  tone(ctx, limb(340, -520, 520 + Math.sin(t * 1.6) * 40, -780 + Math.cos(t * 1.3) * 50, 70), P.body, P.bodyS, 0, 0, 8);
  ctx.restore();
}

// ------------------------------------------------------------------ VILLAGGERI generici
export function drawVillager(ctx, x, y, s, f, o = {}) {
  const P = { skin: o.skin || '#ffd2ad', skinS: o.skinS || '#efad84', iris: o.iris || '#6b4a2c', irisHi: '#a87c4e', brow: o.hair || '#4a3428' };
  const kid = o.kid || false;
  const H = kid ? 520 : 780, hr = kid ? 86 : 78;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (f.flip) ctx.scale(-1, 1);
  const t = f.t || 0, turn = f.turn || 0;
  const breathe = Math.sin(t * 2) * 2;
  const tunic = o.tunic || '#c96f3f', tunicS = o.tunicS || '#a35230';
  if (!kid) legs(ctx, P, f, { hipY: -H * 0.42, legW: 38, spread: 42, pants: o.pants || '#4a5568', pantsS: o.pantsS || '#37404f', boots: '#5d3a26', bootsS: '#432818' });
  const body = blob([[-70 * (kid ? 1.1 : 1), -H * 0.72 + breathe], [70 * (kid ? 1.1 : 1), -H * 0.72 + breathe], [80 * (kid ? 1.1 : 1), -H * 0.58], [60 * (kid ? 1.1 : 1), -H * 0.42], [-60 * (kid ? 1.1 : 1), -H * 0.42], [-80 * (kid ? 1.1 : 1), -H * 0.58]], 0.42);
  tone(ctx, body, tunic, tunicS, 7, 9, 6);
  const hx = turn * 18, hy = -H + hr + 14 + breathe * 0.5;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(f.headTilt || 0);
  tone(ctx, ellipse(0, 0, hr, hr * 0.94), P.skin, P.skinS, turn * 8, 6);
  face(ctx, 0, 0, hr, { ...f, turn: 0 }, P, { bigEyes: kid });
  const hair = o.hair || '#4a3428', hairS = o.hairS || '#33231a';
  if (o.hairStyle === 'spiky') {
    tone(ctx, blob([[-hr * 0.9, -hr * 0.4], [-hr * 0.4, -hr * 1.15], [hr * 0.3, -hr * 1.05], [hr * 0.9, -hr * 0.4], [hr * 0.6, -hr * 0.8], [0, -hr * 0.95], [-hr * 0.6, -hr * 0.75]], 0.5), hair, hairS, 6, 7, 6);
    for (const sp of [[-0.7, -0.9, -1.1, -1.5], [0.1, -1.05, 0.2, -1.6], [0.7, -0.85, 1.05, -1.4]]) {
      tone(ctx, blob([[sp[0] * hr, sp[1] * hr], [sp[2] * hr, sp[3] * hr], [sp[0] * hr + hr * 0.25, sp[1] * hr + hr * 0.22]], 0.4), hair, hairS, 5, 6, 5);
    }
  } else if (o.hairStyle === 'bun') {
    tone(ctx, ellipse(0, -hr * 0.75, hr * 0.95, hr * 0.6), hair, hairS, 6, 7, 6);
    tone(ctx, circle(hr * 0.75, -hr * 0.85, hr * 0.34), hair, hairS, 5, 6);
  } else if (o.hairStyle === 'long') {
    tone(ctx, blob([[-hr * 0.95, -hr * 0.3], [-hr * 1.15, -hr * 1.3], [hr * 1.15, -hr * 1.3], [hr * 0.95, -hr * 0.3], [hr * 0.8, hr * 1.6], [-hr * 0.8, hr * 1.6]], 0.45), hair, hairS, 6, 7, 6);
    tone(ctx, ellipse(0, -hr * 0.5, hr * 1.0, hr * 0.72), hair, hairS, 6, 7, 6);
  } else {
    tone(ctx, ellipse(0, -hr * 0.55, hr * 0.98, hr * 0.7), hair, hairS, 6, 7, 6);
  }
  if (o.hat) tone(ctx, blob([[-hr * 1.15, -hr * 0.72], [hr * 1.15, -hr * 0.72], [hr * 1.0, -hr * 0.95], [-hr * 1.0, -hr * 0.95]], 0.4), o.hat, o.hatS || o.hat, 0, 6, 6);
  ctx.restore();
  const drawArms = arms(ctx, P, { ...f, t }, { shX: 66, shY: -H * 0.7 + breathe, armW: kid ? 30 : 34, sleeve: tunic, sleeveS: tunicS, glove: P.skin, gloveS: P.skinS, handR: kid ? 22 : 24, l1: kid ? 78 : 96, l2: kid ? 70 : 88 });
  drawArms();
  ctx.restore();
}

// ------------------------------------------------------------------ FIGURA DEL RICORDO (la madre, controluce caldo)
export function drawMemoryFigure(ctx, x, y, s, f, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const t = f.t || 0;
  const breathe = Math.sin(t * 1.3) * 4;
  const warm = 'rgba(255,214,150,1)';
  ctx.save(); ctx.globalAlpha = 0.92;
  const dress = blob([[-120, -520 + breathe], [120, -520 + breathe], [150, -300], [185, -10], [-185, -10], [-150, -300]], 0.42);
  ctx.fillStyle = warm; ctx.fill(dress);
  const head = ellipse(0, -590 + breathe, 88, 82);
  ctx.fillStyle = warm; ctx.fill(head);
  ctx.fillStyle = 'rgba(255,228,180,1)';
  ctx.fill(blob([[-95, -560 + breathe], [-70, -700 + breathe], [70, -700 + breathe], [95, -560 + breathe], [60, -660 + breathe], [0, -685 + breathe], [-60, -660 + breathe]], 0.5));
  ctx.fill(blob([[80, -640 + breathe], [135, -590 + breathe], [120, -480 + breathe], [70, -520 + breathe]], 0.5));
  ctx.restore();
  ctx.strokeStyle = 'rgba(120,70,40,0.85)'; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) { ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(sd * 34, -592 + breathe, 16, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -560 + breathe, 30, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.fillStyle = 'rgba(255,150,140,0.5)'; ctx.beginPath(); ctx.ellipse(sd * 55, -566 + breathe, 16, 9, 0, 0, TAU); ctx.fill(); }
  glow(ctx, 0, -320, 420, 'rgba(255,220,160,0.55)', 0.8);
  ctx.restore();
}

