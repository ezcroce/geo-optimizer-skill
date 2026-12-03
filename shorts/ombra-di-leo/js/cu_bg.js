// Fondali e oggetti della serie "CHI È DAVVERO IL CUSTODE?" (cu1–cu5)
import { OUT, clamp, lerp, smooth, glow, sparkle, flat, tone, rrect, circle, ellipse, blob, line, curve, rng, TAU } from './draw.js';
import { drawLeo, drawCat } from './characters.js';
import { fuffiG, bell } from './gd_bg.js';

const vg = (ctx, y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
const txtC = (ctx, s, x, y, size, fill = '#3b2530', font = 'Luckiest') => { ctx.save(); ctx.font = `${size}px ${font}`; ctx.textAlign = 'center'; ctx.fillStyle = fill; ctx.fillText(s, x, y); ctx.restore(); };

/** Mimì: la gatta di Ettore, grigia con il campanellino dorato (uguale a quello di Fuffi) */
export const mimiG = (t, o = {}) => fuffiG(t, o.blink || 0, { pal: { eye: '#e8c040', light: '#f2eee6', collar: '#c84848', collarS: '#a03434', bell: '#ffd34d' }, ...o });

/** Ettore bambino con la sciarpa azzurra (stessa tinta di quella del Custode). p come drawLeo */
export function ettore(ctx, x, y, s, p = {}) {
  drawLeo(ctx, x, y, s, { kid: 'ettore', ...p });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin((p.t || 0) * 3) * 6;
  tone(ctx, rrect(28, -426, 46, 140 + sw, 14), '#3d6fd1', '#2a52a8', 0, 0, 6);
  tone(ctx, rrect(-100, -470, 200, 54, 26), '#3d6fd1', '#2a52a8', 0, 0, 6);
  for (let i = 0; i < 3; i++) line(ctx, [[36 + i * 14, -300 + sw], [36 + i * 14, -276 + sw]], 4, '#2a52a8');
  ctx.restore();
}
/** neve che cade (k = intensità) */
export function snow(ctx, t, k = 1, seed = 5, n = 70) {
  if (k <= 0) return; const R = rng(seed);
  ctx.save(); ctx.globalAlpha = clamp(k);
  for (let i = 0; i < n; i++) {
    const sp = 40 + R() * 70, x0 = R() * 1300 - 110, ph = R() * 2200, sz = 5 + R() * 9;
    const y = ((ph + t * sp) % 2200) - 140, x = x0 + Math.sin(t * 0.8 + i) * 30;
    ctx.fillStyle = '#ffffff'; ctx.fill(circle(x, y, sz));
  }
  ctx.restore();
}
/** strato di neve sul terreno (y = bordo) */
export function snowGround(ctx, y, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k);
  tone(ctx, blob([[-300, y + 20], [200, y - 10], [600, y + 14], [1000, y - 8], [1400, y + 16], [1400, y + 900], [-300, y + 900]], 0.6), '#f4f8ff', '#d6e2f4', 0, 10, 0);
  ctx.restore();
}
/** il vecchio lampione di ferro con la E incisa. o: { lit (0..1), e (0..1 = la E si illumina), snow } */
export function oldLamp(ctx, x, y, s, t, o = {}) {
  const lit = o.lit ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0) glow(ctx, 0, -900, 420, 'rgba(255,200,110,0.85)', lit);
  tone(ctx, rrect(-60, -60, 120, 60, 12), '#3b3550', '#2a2540', 0, 0, 6);
  tone(ctx, blob([[-34, -60], [34, -60], [22, -260], [-22, -260]], 0.2), '#4a4466', '#35304c', 6, 0, 6);
  tone(ctx, rrect(-16, -820, 32, 580, 10), '#4a4466', '#35304c', 4, 0, 6);
  for (let i = 0; i < 3; i++) flat(ctx, rrect(-26, -300 - i * 180, 52, 18, 6), '#5a5478', 4);
  // braccetto ricciolo
  ctx.lineWidth = 12; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(-50, -800, 40, -0.2, Math.PI * 1.2); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = '#5a5478'; ctx.stroke();
  // lanterna
  tone(ctx, blob([[-60, -830], [60, -830], [44, -960], [-44, -960]], 0.15), lit > 0.3 ? '#ffe7a0' : '#cfd4e4', lit > 0.3 ? '#f0c860' : '#a8b0c8', 0, 0, 6);
  line(ctx, [[0, -830], [0, -960]], 4, '#3b3550');
  flat(ctx, blob([[-74, -956], [74, -956], [0, -1030]], 0.2), '#3b3550', 6);
  flat(ctx, circle(0, -1040, 14), '#3b3550', 5);
  if (o.snow) { tone(ctx, ellipse(0, -1000, 70, 16), '#ffffff', '#dfe8f6', 0, 0, 4); tone(ctx, ellipse(0, -66, 70, 14), '#ffffff', '#dfe8f6', 0, 0, 4); }
  // la E incisa
  const e = o.e ?? 0;
  ctx.save(); ctx.translate(0, -420);
  flat(ctx, rrect(-34, -44, 68, 88, 10), '#55507a', 4);
  if (e > 0) glow(ctx, 0, 0, 160, 'rgba(255,214,90,0.9)', e);
  ctx.font = '72px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = e > 0 ? `rgba(255,214,90,${0.4 + 0.6 * e})` : 'rgba(30,26,46,0.55)'; ctx.fillText('E', 0, 26);
  ctx.restore();
  ctx.restore();
}
/** archivio della biblioteca: scaffali di scatole e cartelle, lampadina appesa. o: { flicker (0..1), dust } */
export function archive(ctx, t, o = {}) {
  const fl = o.flicker ? (Math.sin(t * 37) > 0.2 ? 1 : 0.55) : 1;
  ctx.fillStyle = vg(ctx, -400, 2300, [[0, '#4a3226'], [0.6, '#6a4a36'], [1, '#3a281e']]); ctx.fillRect(-600, -600, 2300, 3200);
  const R = rng(8), COL = [['#c8a070', '#a07a50'], ['#b88a5a', '#8e6640'], ['#d8b888', '#b09060'], ['#9a7a5a', '#7a5c40']];
  for (const sx of [-60, 700]) {
    tone(ctx, rrect(sx, 160, 440, 1340, 10), '#5a3a2a', '#432a1e', 0, 0, 7);
    for (let r = 0; r < 5; r++) {
      const sy = 260 + r * 250; flat(ctx, rrect(sx - 10, sy + 160, 460, 24, 6), '#7a5236', 5);
      let xx = sx + 20; while (xx < sx + 400) { const w = 70 + R() * 70, h = 90 + R() * 60, c = COL[Math.floor(R() * 4)]; tone(ctx, rrect(xx, sy + 160 - h, w, h, 6), c[0], c[1], 0, 0, 5); flat(ctx, rrect(xx + w * 0.3, sy + 160 - h * 0.7, w * 0.4, 18, 4), '#f2e8d0', 3); xx += w + 8; }
    }
  }
  // tavolo
  tone(ctx, rrect(160, 1420, 760, 50, 12), '#8a5a3a', '#6a4428', 0, 0, 7); line(ctx, [[220, 1470], [220, 1700]], 22, '#6a4428'); line(ctx, [[860, 1470], [860, 1700]], 22, '#6a4428');
  tone(ctx, rrect(-400, 1650, 1900, 700, 0), '#5a3e2c', '#4a3224', 0, 0, 0);
  // lampadina
  line(ctx, [[540, -100], [540, 220]], 4, '#2a1a12');
  glow(ctx, 540, 260, 900, 'rgba(255,214,140,0.6)', 0.8 * fl);
  flat(ctx, circle(540, 260, 34), fl > 0.8 ? '#fff2c0' : '#d8c890', 5);
  // polvere luminosa
  if (o.dust !== false) { const D = rng(3); for (let i = 0; i < 26; i++) { const x = D() * 1080, y = (D() * 1500 + t * 12 * (0.5 + D())) % 1500 + 200; ctx.fillStyle = `rgba(255,240,200,${0.35 + 0.3 * Math.sin(t * 2 + i)})`; ctx.fill(circle(x, y, 3 + D() * 3)); } }
}
/** cartella "AURORA, TANTI ANNI FA" */
export function folder(ctx, x, y, s, rot, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  tone(ctx, rrect(-220, -150, 440, 300, 14), '#d8b070', '#b08850', 0, 0, 7);
  tone(ctx, rrect(-220, -180, 160, 50, 10), '#d8b070', '#b08850', 0, 0, 6);
  flat(ctx, rrect(-170, -70, 340, 130, 10), '#f6ecd4', 5);
  txtC(ctx, 'AURORA', 0, -10, 52); txtC(ctx, 'TANTI ANNI FA', 0, 42, 38, '#6a4a3a');
  ctx.restore();
}
/** il lampionaio, nonno di Ettore: cappotto, cappello, baffi bianchi, asta per accendere i lampioni */
export function lampionaio(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  tone(ctx, blob([[-70, -330], [70, -330], [90, -40], [-90, -40]], 0.3), '#5a5a6a', '#46465a', 0, 0, 5);
  line(ctx, [[-40, -40], [-40, 0]], 22, '#3a3a46'); line(ctx, [[40, -40], [40, 0]], 22, '#3a3a46');
  tone(ctx, ellipse(0, -390, 54, 60), '#f1d9c8', '#ddbfa8', 0, 0, 5);
  curve(ctx, -22, -352, 0, -336, 22, -352, 5, '#3b2530');   // sorriso
  tone(ctx, ellipse(-18, -372, 22, 10, 0.25), '#d8d8d8', '#b8b8b8', 0, 0, 3); tone(ctx, ellipse(18, -372, 22, 10, -0.25), '#d8d8d8', '#b8b8b8', 0, 0, 3);
  for (const q of [-1, 1]) flat(ctx, circle(q * 18, -400, 5), '#2a2a2a', 0);
  tone(ctx, rrect(-62, -470, 124, 46, 10), '#3a3a46', '#2a2a36', 0, 0, 5); tone(ctx, ellipse(0, -428, 80, 14), '#3a3a46', '#2a2a36', 0, 0, 5);
  line(ctx, [[60, -280], [110, -560]], 7, '#6a5a4a');   // l'asta per accendere
  ctx.restore();
}
/** contenuto della foto (lampionaio con la scala, il nipote con la lanterna, la gatta). Disegnato a colori e poi reso seppia. */
function photoScene(ctx, t, o) {
  ctx.fillStyle = '#c8c8c8'; ctx.fillRect(-300, -380, 600, 760);
  // strada e lampione
  ctx.fillStyle = '#9a9a9a'; ctx.fillRect(-300, 200, 600, 200);
  oldLamp(ctx, 190, 230, 0.48, 0, { lit: 0.6 });
  // la scala del lampionaio
  ctx.save(); ctx.translate(120, 230); ctx.rotate(0.12); line(ctx, [[-30, 0], [-30, -420]], 10, '#6a5a4a'); line(ctx, [[30, 0], [30, -420]], 10, '#6a5a4a'); for (let i = 1; i < 7; i++) line(ctx, [[-30, -i * 60], [30, -i * 60]], 7, '#6a5a4a'); ctx.restore();
  lampionaio(ctx, -30, 230, 1, 0, {});
  // il nipote con la lanterna e la gatta
  ettore(ctx, -170, 330, 0.36, { t: 0, expr: 'happy', look: [0.3, 0], mouth: 0, blink: 0, hands: [[-150, -172], [180, -330]] });
  drawCat(ctx, -150, 330 - 0.36 * 300, 0.3, mimiG(0, {}));
  if (o.rosa) drawLeo(ctx, -280, 330, 0.26, { t: 0, kid: 'rosak', expr: 'happy', look: [0.8, 0], mouth: 0, blink: 0, turn: 0.3 });   // indizio: Rosa da piccola che guarda
}
/** foto in bianco e nero incorniciata. o: { rosa (indizio), name: 0..1 nome sbiadito, glow } */
export function bwPhoto(ctx, x, y, s, rot, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (o.glow) glow(ctx, 0, 0, 500, 'rgba(255,214,90,0.6)', o.glow);
  tone(ctx, rrect(-330, -420, 660, 960, 18), '#f4ecdc', '#ddd2bc', 0, 0, 8);
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -390, 600, 770); ctx.clip();
  photoScene(ctx, t, o);
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(-300, -390, 600, 770);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#e8d8b8'; ctx.fillRect(-300, -390, 600, 770);
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.strokeRect(-300, -390, 600, 770);
  // didascalia sotto la foto: nome del bambino sbiadito
  const nm = o.name ?? 1;
  ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * (1 - nm); txtC(ctx, 'E . . . . .', 120, 462, 64, '#6a5a4a', 'Caveat'); ctx.restore();
  txtC(ctx, 'IL LAMPIONAIO', -120, 445, 34, '#6a5a4a'); txtC(ctx, 'E SUO NIPOTE', -120, 485, 34, '#6a5a4a');
  ctx.restore();
}
/** soffitta di notte. o: { blue (luce azzurra alla finestra 0..1), moon } */
export function attic(ctx, t, o = {}) {
  ctx.fillStyle = vg(ctx, -400, 2300, [[0, '#2a1e2e'], [0.5, '#4a3240'], [1, '#2e2028']]); ctx.fillRect(-600, -600, 2300, 3200);
  // tetto spiovente con travi
  flat(ctx, blob([[-200, 900], [540, -100], [1280, 900], [1280, -600], [-200, -600]], 0), '#1e1622', 0);
  for (let i = 0; i < 5; i++) { const k = i / 4; line(ctx, [[lerp(-100, 540, k) - 40, lerp(800, -40, k)], [lerp(1180, 540, k) + 40, lerp(800, -40, k)]], 22, '#5a3a2a'); }
  line(ctx, [[-200, 900], [540, -100]], 40, '#6a4430'); line(ctx, [[1280, 900], [540, -100]], 40, '#6a4430');
  // finestrella tonda
  const bx = 540, by = 420, bl = o.blue || 0;
  ctx.save(); ctx.beginPath(); ctx.arc(bx, by, 130, 0, TAU); ctx.clip(); ctx.fillStyle = '#1a2050'; ctx.fillRect(bx - 140, by - 140, 280, 280);
  flat(ctx, circle(bx + 50, by - 40, 34), '#fff4c8', 0); snow(ctx, t, o.snow || 0, 9, 14);
  if (bl > 0) { glow(ctx, bx, by, 200, 'rgba(130,220,255,0.95)', bl); }
  ctx.restore();
  ctx.lineWidth = 16; ctx.strokeStyle = '#6a4430'; ctx.beginPath(); ctx.arc(bx, by, 130, 0, TAU); ctx.stroke(); line(ctx, [[bx - 130, by], [bx + 130, by]], 10, '#6a4430'); line(ctx, [[bx, by - 130], [bx, by + 130]], 10, '#6a4430');
  if (bl > 0) glow(ctx, bx, by + 300, 500, 'rgba(130,220,255,0.35)', bl);
  // pavimento di assi e scatoloni
  tone(ctx, rrect(-400, 1500, 1900, 900, 0), '#6a4632', '#58392a', 0, 0, 0);
  for (let i = 0; i < 9; i++) line(ctx, [[-200 + i * 180, 1500], [-300 + i * 200, 2000]], 4, 'rgba(40,20,10,0.4)');
  tone(ctx, rrect(-40, 1240, 300, 270, 10), '#c89a62', '#a07a48', 0, 0, 6); line(ctx, [[-40, 1300], [260, 1300]], 5, '#8a6438');
  tone(ctx, rrect(820, 1180, 300, 330, 10), '#b88a58', '#8e6640', 0, 0, 6); tone(ctx, rrect(860, 1060, 220, 130, 10), '#c89a62', '#a07a48', 0, 0, 6);
  // ragnatela simpatica e polvere
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.arc(-40, -40, 60 * i, 0, Math.PI / 2); ctx.stroke(); }
  glow(ctx, 540, 1300, 700, 'rgba(255,200,120,0.25)', 1);
}
/** scatola di latta "ROSA". o: { open (0..1), bowl, drawing, button (indizio) } */
export function tinBox(ctx, x, y, s, t, o = {}) {
  const op = clamp(o.open || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(ctx, 0, -60, 340, 'rgba(255,214,140,0.5)', 0.5 + op * 0.5);
  tone(ctx, rrect(-240, -170, 480, 200, 24), '#c84848', '#a03434', 0, 0, 7);
  for (let i = 0; i < 9; i++) flat(ctx, circle(-200 + i * 50, -150, 6), '#ffd34d', 0);
  if (op > 0.2) {
    if (o.bowl !== false) { tone(ctx, ellipse(-80, -170, 110, 34), '#7ab8e8', '#5a98c8', 0, 0, 6); txtC(ctx, 'MIMÌ', -80, -158, 40, '#ffffff'); }
    if (o.button) flat(ctx, circle(140, -176, 20), '#8f95a8', 4, '#3b2530');   // bottone grigio (indizio)
  }
  ctx.save(); ctx.translate(-240 - op * 60, -170 - op * 150); ctx.rotate(-op * 0.35);
  tone(ctx, rrect(0, -60, 480, 64, 20), '#d85858', '#b03c3c', 0, 0, 7);
  flat(ctx, rrect(130, -50, 220, 44, 12), '#fff2d8', 4); txtC(ctx, 'ROSA', 240, -14, 40, '#c84848');
  ctx.restore();
  ctx.restore();
}
/** disegno a pastelli: un bambino con la lanterna sotto la neve. o: { sign (firma) } */
export function crayonDrawing(ctx, x, y, s, rot, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  tone(ctx, rrect(-300, -380, 600, 760, 10), '#fffaf0', '#efe6d4', 0, 0, 7);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const cr = (pts, w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); };
  cr([[-260, 200], [260, 190]], 10, '#9ad0ff');
  // bambino stilizzato con berretto azzurro e lanterna
  ctx.fillStyle = '#ffd8b8'; ctx.fill(circle(-40, -90, 60)); cr([[-90, -130], [-40, -170], [10, -130]], 22, '#3d6fd1');
  for (const q of [-1, 1]) { ctx.fillStyle = '#3b2530'; ctx.fill(circle(-40 + q * 20, -95, 6)); }
  cr([[-60, -60], [-40, -55], [-20, -60]], 5, '#c84848');
  cr([[-40, -30], [-40, 100]], 50, '#9a6a44'); cr([[-60, 100], [-80, 190]], 14, '#4a4038'); cr([[-20, 100], [0, 190]], 14, '#4a4038');
  cr([[-20, 0], [80, -20]], 12, '#9a6a44');
  ctx.fillStyle = '#ffd84a'; ctx.fill(rrect(70, -10, 60, 80, 10)); glow(ctx, 100, 30, 110, 'rgba(255,214,90,0.6)', 0.7);
  // gatta
  ctx.fillStyle = '#9a9aaa'; ctx.fill(ellipse(-170, 160, 60, 34)); ctx.fill(circle(-120, 128, 28)); ctx.fill(blob([[-140, 106], [-132, 84], [-122, 104]], 0)); ctx.fill(blob([[-116, 104], [-104, 84], [-100, 106]], 0));
  ctx.fillStyle = '#ffd34d'; ctx.fill(circle(-118, 156, 9));
  // neve
  const R = rng(4); for (let i = 0; i < 30; i++) { ctx.fillStyle = '#9ad0ff'; ctx.fill(circle(-270 + R() * 540, -350 + R() * 520, 6)); }
  if (o.sign !== false) { ctx.save(); ctx.font = '62px Caveat'; ctx.textAlign = 'right'; ctx.fillStyle = '#9a4ab8'; ctx.fillText('Rosa, 10 anni', 270, 330); ctx.restore(); }
  ctx.restore();
}
/** la notte della neve (flashback): strada di Aurora di tanti anni fa, lampioni accesi, neve */
export function snowNight(ctx, t, o = {}) {
  ctx.fillStyle = vg(ctx, -400, 2300, [[0, '#1a1e46'], [0.6, '#38386a'], [1, '#5a5080']]); ctx.fillRect(-600, -600, 2300, 3200);
  const R = rng(12);
  for (let i = 0; i < 9; i++) { const x = -60 + i * 140, h = 280 + R() * 240; tone(ctx, rrect(x, 1300 - h, 130, h + 40, 8), '#4a4070', '#3a3260', 0, 0, 5); flat(ctx, blob([[x - 10, 1300 - h], [x + 65, 1300 - h - 70], [x + 140, 1300 - h]], 0), '#3a3058', 5); tone(ctx, rrect(x - 10, 1300 - h - 30, 150, 30, 10), '#f4f8ff', '#d6e2f4', 0, 0, 4); for (let j = 0; j < 2; j++) flat(ctx, rrect(x + 22 + j * 54, 1340 - h + 60, 32, 44, 4), R() < 0.6 ? '#ffd88a' : '#2a2448', 3); }
  for (const lx of [160, 920]) oldLamp(ctx, lx, 1500, 0.62, t, { lit: 1, snow: true });
  snowGround(ctx, 1420, 1);
  snow(ctx, t, 1, 7, 90);
}
/** la porticina azzurra del paese dei dimenticati (ci passa solo un gatto) */
export function smallDoor(ctx, x, y, s, t, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(ctx, 0, -110, 300, 'rgba(130,220,255,0.9)', k);
  tone(ctx, blob([[-80, 0], [-80, -150], [-60, -200], [0, -222], [60, -200], [80, -150], [80, 0]], 0.5), '#cfefff', '#9fdcff', 0, 0, 6);
  ctx.save(); ctx.globalAlpha = 0.6; for (let i = 0; i < 3; i++) { ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -100, 30 + i * 14, 50 + i * 20, t + i, 0, 4); ctx.stroke(); } ctx.restore();
  ctx.restore();
}
/** effetto seppia (flashback) su tutto lo schermo */
export function sepia(ctx, k) {
  if (k <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = clamp(k) * 0.85; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = clamp(k) * 0.6; ctx.fillStyle = '#f0d0a0'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.restore();
}
/** impronte sulla neve (dorate o azzurre) lungo una linea */
export function prints(ctx, x0, y0, x1, y1, n, col, k = 1) {
  for (let i = 0; i < n; i++) {
    const a = (i + 1) / n; if (a > k) break; const x = lerp(x0, x1, a) + (i % 2 ? 22 : -22), y = lerp(y0, y1, a);
    glow(ctx, x, y, 50, col === 'gold' ? 'rgba(255,214,90,0.7)' : 'rgba(130,220,255,0.7)', 0.7);
    flat(ctx, ellipse(x, y, 20, 32), col === 'gold' ? '#ffd84a' : '#9fe0ff', 3, col === 'gold' ? '#c8901a' : '#3f86b8');
  }
}
/** la scritta sul vetro della lanterna gialla (luce tremolante) */
export function glassNote(ctx, x, y, lines, k, t) {
  ctx.save(); ctx.font = '700 104px Caveat'; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(255,214,90,0.9)'; ctx.shadowBlur = 20; ctx.fillStyle = '#fff6d0';
  const total = lines.reduce((a, l) => a + l.length, 0); let shown = Math.floor(total * clamp(k));
  lines.forEach((l, i) => { ctx.fillText(l.slice(0, Math.max(0, shown)), x, y + i * 125); shown -= l.length; });
  ctx.restore();
}
export { bell };
