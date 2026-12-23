// SIGILLI DI TEMPESTA — 1:30 con scelta A/B, VERSIONE VERTICALE 9:16 (1080x1920, 24 fps) in stile "3D morbido".
// Stessa storia, stesse voci e stesso audio di js/sigillib.js (audio/sigillib/mix.wav, data/timeline_sigillib.json).
// Come funziona:
//  · draw.js passa in modalità soft (setSoft): ogni forma bicolore diventa un volume sfumato con luce di bordo calda
//    e contorni sottili e trasparenti, al posto del cel-shading a due toni;
//  · il quadro 16:9 viene disegnato direttamente nel 9:16 con una trasformazione base e reinquadrato per inquadratura (centro x e zoom a keyframe,
//    con movimenti morbidi), sopra e sotto c'è lo stesso quadro sfocato come fondo;
//  · grading caldo da "ora dorata", bloom, vignettatura morbida, sottotitoli e titolo impaginati per il 9:16;
//  · la scelta finale A/B diventa due pannelli impilati (A sopra, B sotto) con Leo nel medaglione al centro.
import { TAU, clamp, lerp, smooth, easeOut, easeBack, flat, circle, rrect, glow, setSoft } from './draw.js';
import { createWide } from './wide.js';
import * as SB from './sigillib.js';
import * as EP from './sigilli.js';
const { leo, add } = EP;
const { T_A, T_B, T_COSA, T_SCRIVI, S1, SPLIT, REMAP } = SB;

export const W = 1080, H = 1920, FPS = 24, DUR = SB.DUR;
export const meta = { DUR, FPS };
// Chromium registra i comandi del canvas e li esegue tutti alla lettura: con migliaia di comandi (stile morbido + due passate)
// questo diventa ~10 volte più lento. Leggere 1 pixel dopo ogni blocco svuota la coda e tiene il rendering veloce.
const flush = (ctx) => ctx.getImageData(0, 0, 1, 1);
const SW = 1920, SH = 1080;
const seg = (t, a, b) => clamp((t - a) / (b - a));

// sottotitoli e testi impaginati per il verticale (stessa timeline del 16:9)
const V = createWide({ W, H, DUR, timeline: 'data/timeline_sigillib.json', maxChars: 30, subY: (t) => t < SB.S1 ? 1730 : 1872, subSize: 56 });

let small, sctx, blur, blctx, mid, mctx;
export async function init(ctx) {
  setSoft(true); SB.setPortrait(true);
  // canvas di appoggio in raster software (willReadFrequently): con la GPU emulata di Chromium headless sono molto più lenti
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
  [small, sctx] = mk(270, 480); [mid, mctx] = mk(270, 270); [blur, blctx] = mk(54, 54);
  await SB.init(ctx); await V.init(ctx); buildCuts();
}

// ------------------------------------------------------------------ reinquadratura per inquadratura
// [t, centro x nel 16:9, zoom, (opz.) 'pan' = movimento morbido dal keyframe precedente]
// zoom 1 = si vedono 1080 px di larghezza del 16:9 (quadro alto 1080, fasce sfocate sopra e sotto); 1.3 = ~830 px, più vicino
// i tempi senza 'pan' vengono agganciati al taglio di inquadratura più vicino (entro 0,6 s), così il reinquadro cambia sempre sul taglio
const KF = [
  [0, 760, 1.0], [2.4, 800, 1.0], [4.1, 900, 1.38], [7.5, 900, 1.0], [9.55, 1100, 1.0], [11.9, 1030, 1.45], [15.1, 1150, 1.22],
  [19.6, 1030, 1.3], [21.0, 960, 1.0], [22.4, 1480, 1.1], [22.75, 1480, 1.1, 'hold'], [23.15, 830, 1.05, 'pan'],
  [24.1, 820, 1.0], [25.7, 960, 1.0], [27.3, 960, 1.0], [28.7, 990, 1.22], [31.3, 750, 1.3], [33.3, 760, 1.15], [36.5, 1060, 1.0],
  [38.7, 600, 1.05], [39.0, 600, 1.05, 'hold'], [39.5, 1450, 1.05, 'pan'], [39.9, 1000, 1.05], [41.3, 990, 1.3], [44.4, 1050, 1.1],
  [46.0, 1060, 1.0], [48.6, 930, 1.2], [49.6, 960, 1.0], [51.2, 900, 1.15], [51.9, 900, 1.15, 'hold'], [52.6, 960, 1.0, 'pan'],
  [54.8, 760, 1.0], [56.2, 860, 1.1], [57.5, 960, 1.0], [58.7, 960, 1.1], [60.3, 980, 1.15], [61.5, 955, 1.2], [63.1, 960, 1.3],
  [68.45, 960, 1.0], [70.6, 760, 1.1], [72.3, 760, 1.1, 'hold'], [72.9, 1250, 1.05, 'pan'], [73.3, 960, 1.2], [75.7, 960, 1.0],
];
let CUTS = [];
function buildCuts() {
  // tagli del montaggio: inizi dei pezzi rimontati + tagli dell'episodio lungo dentro ogni pezzo + inquadrature nuove dopo 68,45 s
  const set = []; let n = 0;
  for (const [a, b] of REMAP) { set.push(n); for (const sh of EP.SHOTS) if (sh.t0 > a + 0.01 && sh.t0 < b - 0.01) set.push(n + sh.t0 - a); n += b - a; }
  for (const sh of SB.SHOTS) if (sh.t0 >= SPLIT - 0.01) set.push(sh.t0);
  CUTS = set.sort((x, y) => x - y);
  for (const k of KF) if (!k[3] && k[0] > 0) { let best = k[0], bd = 0.6; for (const c of CUTS) { const d = Math.abs(c - k[0]); if (d < bd) { bd = d; best = c; } } k[0] = best; }
}
function camAt(t) {
  let i = 0; while (i < KF.length - 1 && KF[i + 1][0] <= t) i++;
  const a = KF[i], b = KF[i + 1];
  if (b && b[3] === 'pan') { const k = smooth(seg(t, a[0], b[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
  return [a[1], a[2]];
}

// ------------------------------------------------------------------ grading "ora dorata" + bloom + vignettatura
function grade(ctx, t) {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.3;
  sctx.drawImage(ctx.canvas, 0, 0, 270, 480); ctx.drawImage(small, 0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  let g = ctx.createRadialGradient(W * 0.85, H * 0.1, 50, W * 0.6, H * 0.4, H * 1.0);
  g.addColorStop(0, 'rgba(255,190,90,0.9)'); g.addColorStop(0.55, 'rgba(255,150,80,0.35)'); g.addColorStop(1, 'rgba(60,40,120,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  g = ctx.createRadialGradient(W * 0.92, H * 0.06, 0, W * 0.92, H * 0.06, H * 0.6);
  g.addColorStop(0, 'rgba(255,200,120,0.15)'); g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(20,8,20,0)'); g.addColorStop(1, 'rgba(20,8,20,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

function edgeShadow(ctx, y, dir) {
  const g = ctx.createLinearGradient(0, y, 0, y + dir * 60); g.addColorStop(0, 'rgba(12,4,16,0.55)'); g.addColorStop(1, 'rgba(12,4,16,0)');
  ctx.fillStyle = g; ctx.fillRect(0, Math.min(y, y + dir * 60), W, 60);
  ctx.fillStyle = 'rgba(255,214,150,0.35)'; ctx.fillRect(0, y - 1.5, W, 3);
}

// ------------------------------------------------------------------ parte principale: il 16:9 disegnato direttamente nel 9:16 con una trasformazione base
// (disegnarlo in un canvas fuori schermo e poi copiarlo è ~15 volte più lento)
function compose(ctx, t) {
  const [cx, z] = camAt(t);
  const dw = SW * z, dh = SH * z, x = clamp(W / 2 - cx * z, W - dw, 0), y = Math.round((H - dh) / 2 - 40);
  ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, dh); ctx.clip();
  SB.setBase([z, 0, 0, z, x, y]); SB.draw(ctx, t);
  ctx.restore(); flush(ctx);
  // fasce sopra e sotto: lo stesso quadro molto sfocato (rimpicciolito a 54 px e riallargato) e scurito
  mctx.drawImage(ctx.canvas, 0, y, W, dh, 0, 0, 270, 270); blctx.drawImage(mid, 0, 0, 54, 54);
  const bw = W * H / dh;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y); ctx.rect(0, y + dh, W, H - y - dh); ctx.clip();
  ctx.drawImage(blur, (W - bw) / 2, 0, bw, H); ctx.fillStyle = 'rgba(30,12,30,0.4)'; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  edgeShadow(ctx, y, -1); edgeShadow(ctx, y + dh, 1);
  return { top: y, bot: y + dh };
}

// ------------------------------------------------------------------ titolo in alto (nelle fasce sfocate)
function title(ctx, t, top) {
  const k = Math.min(seg(t, 0.2, 0.9), 1 - seg(t, S1 - 1.2, S1 - 0.8)); if (k <= 0 || top < 150) return;
  const y = Math.min(top / 2 + 10, 190);
  ctx.save(); ctx.globalAlpha = k * 0.95;
  add(ctx, () => glow(ctx, W / 2, y - 18, 320, 'rgba(255,200,110,0.5)', 0.5));
  V.txt(ctx, 'SIGILLI DI TEMPESTA', W / 2, y, { size: 72, fill: '#ffe9b0', lw: 12, stroke: '#2a1020' });
  V.txt(ctx, 'scegli tu come finisce', W / 2, y + 50, { size: 32, font: 'Fredoka', weight: 700, fill: '#fff', lw: 7, stroke: '#2a1020' });
  ctx.restore();
}

// ------------------------------------------------------------------ scelta A/B: due pannelli impilati
const PA = { sx: 0, sy: 100, top: 0 }, PB = { sx: 1020, sy: 200, top: 960 };   // 900x800 del 16:9 → 1080x960
const VS = 1.2;
function divPath(open) {
  const p = new Path2D(); const w = W * open, x0 = (W - w) / 2;
  for (let x = 0; x <= w + 1; x += 30) { const y = 960 + (x0 + x - 540) * 0.05 + ((x / 30) % 2 ? 12 : -12); x === 0 ? p.moveTo(x0 + x, y) : p.lineTo(x0 + x, y); }
  return p;
}
function choice(ctx, t) {
  ctx.fillStyle = '#120a20'; ctx.fillRect(0, 0, W, H);
  const open = easeOut(seg(t, S1, S1 + 0.45));
  // pannello A (sopra) e B (sotto), separati da una linea obliqua frastagliata
  // il 16:9 viene disegnato due volte, con due trasformazioni: la metà sinistra (A) sopra, la destra (B) sotto
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1000); ctx.clip();
  SB.setBase([VS, 0, 0, VS, -PA.sx * VS, -PA.sy * VS - 120 * (1 - open)]); SB.draw(ctx, t); ctx.restore(); flush(ctx);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 920, W, H - 920); ctx.clip();
  SB.setBase([VS, 0, 0, VS, -PB.sx * VS, 940 - PB.sy * VS + 120 * (1 - open)]); SB.draw(ctx, t); ctx.restore(); flush(ctx);
  const p = divPath(open);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#140a24'; ctx.stroke(p); add(ctx, () => { ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(220,240,255,0.95)'; ctx.stroke(p); }); ctx.restore();
  // Leo nel medaglione sulla linea (parla in camera)
  const mx = 905, my = 958, r = 132, sc = easeBack(clamp(seg(t, S1 + 0.1, S1 + 0.5) * 1.1));
  if (sc > 0) {
    ctx.save(); ctx.translate(mx, my); ctx.scale(sc, sc); ctx.translate(-mx, -my);
    add(ctx, () => glow(ctx, mx, my, 250, 'rgba(120,220,255,0.6)', 0.7));
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); const g = ctx.createRadialGradient(mx, my - 40, 10, mx, my, r); g.addColorStop(0, '#4a3a7a'); g.addColorStop(1, '#1a1030'); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    leo(ctx, mx, my + 20 + 564 * 0.6, 0.6, t, { expr: 'determined', mouth: V.talk('leo', t), blink: V.blinkAt(t, 7), look: [0, 0], calamo: false, soot: 1 });
    ctx.restore();
    ctx.lineWidth = 12; ctx.strokeStyle = '#140a24'; ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#8fe4ff'; ctx.stroke();
    ctx.restore();
  }
}
function vheader(ctx, letter, x, y, title, sub, col, k, dark) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k); const sc = easeBack(clamp(k * 1.2));
  ctx.save(); ctx.translate(x + 62, y); ctx.scale(sc, sc);
  add(ctx, () => glow(ctx, 0, 0, 150, col.replace(')', ',0.7)').replace('rgb', 'rgba'), 0.8));
  flat(ctx, circle(0, 0, 58), dark, 7, '#fff'); V.txt(ctx, letter, 0, 28, { size: 82, fill: '#fff', lw: 9, shadow: false });
  ctx.restore();
  V.txt(ctx, title, x + 140, y + 12, { size: 56, align: 'left', fill: '#fff', lw: 11 });
  V.txt(ctx, sub, x + 140, y + 58, { size: 30, align: 'left', font: 'Fredoka', weight: 700, fill: '#ffe9b0', lw: 7 });
  ctx.restore();
}
function choiceText(ctx, t) {
  const kA = seg(t, T_A, T_A + 0.35) * (t < T_B ? 1 : t < T_COSA ? 0.55 : 1), kB = seg(t, T_B, T_B + 0.35);
  vheader(ctx, 'A', 30, 110, 'COPIO LA REGINA', 'Chiude il portale… ma il buio', 'rgb(150,70,255)', kA, '#5a1a9a');
  if (kA > 0) V.txt(ctx, 'può restargli dentro', 170, 204, { size: 30, align: 'left', font: 'Fredoka', weight: 700, fill: '#ffe9b0', lw: 7 });
  vheader(ctx, 'B', 30, 1090, 'INSIEME A SELENE', 'Un fulmine più debole…', 'rgb(255,200,40)', kB, '#b07a00');
  if (kB > 0) V.txt(ctx, 'ma non è solo', 170, 1184, { size: 30, align: 'left', font: 'Fredoka', weight: 700, fill: '#ffe9b0', lw: 7 });
  const kc = seg(t, T_SCRIVI, T_SCRIVI + 0.35);
  if (kc > 0) {
    const wob = 1 + 0.03 * Math.sin(t * 6);
    ctx.save(); ctx.translate(W / 2, 1352); ctx.rotate(-0.02); ctx.scale(easeBack(kc) * wob, easeBack(kc) * wob);
    flat(ctx, rrect(-480, -110, 960, 210, 60), '#140a24', 8, '#ffe23d');
    ctx.textAlign = 'center';
    V.txt(ctx, 'SCRIVI A O B', 0, -14, { size: 84, fill: '#fff', lw: 0, shadow: false });
    V.txt(ctx, 'NEI COMMENTI!', 0, 70, { size: 70, fill: '#ffe23d', lw: 0, shadow: false });
    ctx.restore();
  }
}

export function draw(ctx, t) {
  t = Math.min(t, DUR - 1e-6);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (t < S1) {
    const { top } = compose(ctx, t);
    grade(ctx, t); flush(ctx);
    title(ctx, t, top);
  } else {
    choice(ctx, t); flush(ctx);
    grade(ctx, t); flush(ctx);
    choiceText(ctx, t);
  }
  V.subs(ctx, t);
}
