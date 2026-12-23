// Ambientazioni della Parte 2: aula, cortile della scuola, mondo delle ombre, pozzanghera.
import { OUT, TAU, tone, toneU, flat, ellipse, circle, rrect, blob, line, curve, clamp, lerp, noise1, glow, rng, sparkle } from './draw.js';
import { X0, X1, Y0, Y1, vgrad, vignette, mix, cloudS, kidDrawing, drawWallClock } from './backgrounds.js';
import { SHADOW } from './characters.js';

function brush(ctx, x, y, w, h, col, n, seed, a = 0.08) {
  const R = rng(seed); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = 0; i < n; i++) ctx.fill(ellipse(x + R() * w, y + R() * h, 30 + R() * 90, 8 + R() * 18, (R() - 0.5) * 0.6));
  ctx.restore();
}
function sky(ctx, x, y, w, h, cloudy, t) {
  ctx.fillStyle = vgrad(ctx, y, y + h, cloudy ? [[0, '#8a93a8'], [1, '#c4c7d2']] : [[0, '#6fc0ff'], [1, '#d4efff']]); ctx.fillRect(x, y, w, h);
  for (let i = 0; i < (cloudy ? 5 : 2); i++) cloudS(ctx, x + 40 + ((i * 170 + t * 8) % (w + 200)) - 100, y + 80 + (i % 2) * 140, cloudy ? 0.9 : 0.6, cloudy ? ['#e3e5ee', '#d0d3df'][i % 2] : '#fff');
}

// ----------------------------------------------------------------------------------- AULA
/** o: { cloudy, boardText, clockH, clockM, noDesks } — pavimento a y=1400 */
export function classroom(ctx, t, o = {}) {
  const cl = o.cloudy ? 1 : 0;
  ctx.fillStyle = vgrad(ctx, Y0, 1400, [[0, mix('#bfe8d4', '#a9b8c4', cl)], [1, mix('#e8f6dc', '#c8d0d6', cl)]]); ctx.fillRect(X0, Y0, X1 - X0, 1800);
  brush(ctx, X0, Y0, X1 - X0, 1500, '#ffffff', 60, 41, 0.08);
  // zoccolo
  tone(ctx, rrect(X0, 1060, X1 - X0, 340, 0), mix('#ffd9a0', '#c9c0b0', cl), mix('#f0c080', '#b0a898', cl), 0, 0, 0); line(ctx, [[X0, 1060], [X1, 1060]], 6);
  // lavagna
  tone(ctx, rrect(90, 300, 820, 500, 18), '#c98d5c', '#a56c3f', 0, -8, 6);
  tone(ctx, rrect(115, 325, 770, 450, 10), '#2f6a52', '#285a46', 0, 0, 4);
  ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = '#f4f4ea'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.font = '700 70px Caveat'; ctx.fillStyle = '#f4f4ea'; ctx.textAlign = 'left'; ctx.fillText(o.boardText || 'Le ombre ☀', 160, 420);
  ctx.beginPath(); ctx.arc(720, 470, 50, 0, TAU); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(720 + Math.cos(a) * 64, 470 + Math.sin(a) * 64); ctx.lineTo(720 + Math.cos(a) * 88, 470 + Math.sin(a) * 88); ctx.stroke(); }
  // omino e la sua ombra disegnati col gesso
  ctx.beginPath(); ctx.arc(300, 560, 26, 0, TAU); ctx.moveTo(300, 586); ctx.lineTo(300, 660); ctx.moveTo(300, 610); ctx.lineTo(260, 640); ctx.moveTo(300, 610); ctx.lineTo(340, 640); ctx.moveTo(300, 660); ctx.lineTo(275, 710); ctx.moveTo(300, 660); ctx.lineTo(325, 710); ctx.stroke();
  ctx.globalAlpha = 0.4; ctx.fillStyle = '#f4f4ea'; ctx.beginPath(); ctx.moveTo(290, 712); ctx.lineTo(520, 735); ctx.lineTo(530, 712); ctx.lineTo(312, 704); ctx.fill();
  ctx.globalAlpha = 0.85; ctx.font = '700 54px Caveat'; ctx.fillText('2 + 3 = 5', 520, 650);
  ctx.restore();
  tone(ctx, rrect(110, 790, 780, 22, 6), '#c98d5c', '#a56c3f', 0, -4, 4);
  flat(ctx, rrect(200, 776, 60, 16, 5), '#fff', 3); flat(ctx, rrect(280, 778, 40, 14, 5), '#ffd34d', 3);
  // orologio
  drawWallClock(ctx, 500, 190, 62, o.clockH ?? 9, o.clockM ?? 0);
  // finestre (destra)
  for (const wx of [1010, 1330]) {
    ctx.save(); ctx.clip(rrect(wx - 130, 260, 260, 560, 20)); sky(ctx, wx - 130, 260, 260, 560, cl, t + wx);
    if (!cl) { glow(ctx, wx + 40, 380, 220, 'rgba(255,240,170,0.9)', wx === 1010 ? 1 : 0); if (wx === 1010) { ctx.fillStyle = '#fff1a8'; ctx.fill(circle(wx + 40, 380, 46)); } }
    ctx.fillStyle = mix('#8fd07a', '#7a8a80', cl); ctx.fill(blob([[wx - 140, 820], [wx - 120, 700], [wx - 20, 660], [wx + 80, 700], [wx + 140, 680], [wx + 140, 820]], 0.3));
    ctx.restore();
    ctx.lineWidth = 22; ctx.strokeStyle = '#fff8ee'; ctx.stroke(rrect(wx - 130, 260, 260, 560, 20)); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(rrect(wx - 141, 249, 282, 582, 26));
    line(ctx, [[wx, 260], [wx, 820]], 10, '#fff8ee'); line(ctx, [[wx - 130, 540], [wx + 130, 540]], 10, '#fff8ee');
  }
  // bacheca con disegni (sinistra)
  tone(ctx, rrect(-330, 330, 380, 420, 14), '#e0b080', '#c89060', 0, -6, 6);
  kidDrawing(ctx, -230, 450, 0.85, -0.06, 'sun', t); kidDrawing(ctx, -40, 470, 0.85, 0.05, 'house', t); kidDrawing(ctx, -150, 640, 0.85, 0.03, 'cat', t);
  // lettere dell'alfabeto in alto
  const L = 'ABCDEFG'; for (let i = 0; i < L.length; i++) { const x = 120 + i * 120, y = 110 + Math.sin(i * 1.3) * 8; flat(ctx, rrect(x - 40, y - 40, 80, 80, 14), ['#ff8f8f', '#ffd34d', '#7ccf6a', '#7fd0ff', '#b28cff', '#ff9ac0', '#ffb366'][i], 5); ctx.fillStyle = '#fff'; ctx.font = '40px Luckiest'; ctx.textAlign = 'center'; ctx.fillText(L[i], x, y + 16); }
  // pavimento
  const fy = 1400;
  ctx.fillStyle = vgrad(ctx, fy, Y1, [[0, mix('#e6b07a', '#b8a08a', cl)], [1, mix('#c88a58', '#998070', cl)]]); ctx.fillRect(X0, fy, X1 - X0, Y1 - fy);
  for (let i = 0; i < 9; i++) { const y = fy + 40 + i * i * 14 + i * 30; line(ctx, [[X0, y], [X1, y]], 3, 'rgba(90,40,20,0.2)'); }
  // macchie di sole dalla finestra
  if (!cl) { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff6c8'; for (const x of [700, 1000]) { ctx.beginPath(); ctx.moveTo(x, fy + 40); ctx.lineTo(x + 260, fy + 40); ctx.lineTo(x + 120, fy + 420); ctx.lineTo(x - 160, fy + 420); ctx.fill(); } ctx.restore(); }
  // banchi in fondo
  if (!o.noDesks) for (const [x, y, s] of [[-120, 1420, 0.7], [300, 1420, 0.7], [720, 1420, 0.7], [1140, 1420, 0.7]]) schoolDesk(ctx, x, y, s, cl);
  if (cl) { ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#6a7088'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore(); }
  else glow(ctx, 1100, 500, 1100, 'rgba(255,240,190,0.25)');
  vignette(ctx, cl ? 'rgba(40,40,70,0.5)' : 'rgba(60,70,40,0.35)');
}
/** banco di scuola: piano a (x, y) larghezza 420*s */
export function schoolDesk(ctx, x, y, s = 1, cl = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const dx of [-170, 170]) line(ctx, [[dx, 20], [dx, 330]], 14, '#7a8aa8');
  tone(ctx, rrect(-200, 140, 400, 30, 8), '#9aa8c0', '#7a88a0', 0, -4, 5);
  tone(ctx, rrect(-215, -20, 430, 46, 12), mix('#f2c48a', '#d0b898', cl), mix('#d8a46a', '#b09878', cl), 0, -10, 6);
  ctx.restore();
}

// ----------------------------------------------------------------------------------- CORTILE DELLA SCUOLA
/** o: { sunX, sunY, cloudy } — terreno da y=1330 */
export function schoolyard(ctx, t, o = {}) {
  const cl = o.cloudy ? 1 : 0, sx = o.sunX ?? 180, sy = o.sunY ?? 260;
  ctx.fillStyle = vgrad(ctx, Y0, 1330, cl ? [[0, '#7f889e'], [1, '#c4c7d2']] : [[0, '#5cb4ff'], [0.7, '#bfe6ff'], [1, '#e8f6ff']]); ctx.fillRect(X0, Y0, X1 - X0, 1800);
  if (!cl) { glow(ctx, sx, sy, 600, 'rgba(255,240,170,0.95)'); ctx.fillStyle = '#fff3b0'; ctx.fill(circle(sx, sy, 100)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.2; line(ctx, [[sx + Math.cos(a) * 125, sy + Math.sin(a) * 125], [sx + Math.cos(a) * 160, sy + Math.sin(a) * 160]], 10, 'rgba(255,240,170,0.8)'); } }
  for (let i = 0; i < (cl ? 9 : 3); i++) { const x = ((i * (cl ? 260 : 600) + t * 10) % 2100) - 500, y = 140 + (i % 3) * 130; cloudS(ctx, x, y, cl ? 1.5 : 0.9, cl ? ['#e3e5ee', '#d0d3df', '#f0f1f6'][i % 3] : '#fff'); }
  // edificio della scuola
  const by = 700;
  tone(ctx, rrect(-300, by, 1680, 640, 14), mix('#ffcf8a', '#c8b8a0', cl), mix('#f0b060', '#a89880', cl), 0, -12, 6);
  flat(ctx, rrect(-320, by - 30, 1720, 50, 10), mix('#e06a5a', '#a07070', cl), 6);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) { const x = -240 + c * 190, y = by + 70 + r * 220; if (c === 4 && r === 1) continue; tone(ctx, rrect(x, y, 120, 140, 12), mix('#bfe6ff', '#c0c8d6', cl), mix('#8fc6ee', '#a0a8b6', cl), 0, 0, 5); line(ctx, [[x + 60, y], [x + 60, y + 140]], 4); }
  tone(ctx, rrect(470, by + 330, 160, 310, 60), '#8a5a3c', '#6d4129', 0, 0, 6); line(ctx, [[550, by + 340], [550, by + 640]], 5);
  flat(ctx, rrect(380, by + 255, 340, 66, 16), '#fff8ee', 5); ctx.fillStyle = OUT; ctx.font = '700 46px Fredoka'; ctx.textAlign = 'center'; ctx.fillText('SCUOLA', 550, by + 304);
  // alberi
  for (const [x, s] of [[-260, 1.1], [1300, 1.2]]) {
    tone(ctx, rrect(x - 30 * s, 1330 - 330 * s, 60 * s, 330 * s, 14), '#9a6a45', '#7a4f31', 8, 0, 6);
    const cr = new Path2D(); for (const [dx, dy, r] of [[0, -420, 170], [-120, -330, 120], [120, -330, 125], [0, -520, 120]]) cr.addPath(circle(x + dx * s + Math.sin(t * 0.7 + x) * 5, 1330 + dy * s, r * s));
    toneU(ctx, cr, mix('#7ccf6a', '#6a8a70', cl), mix('#5aa850', '#56705c', cl), -20 * s, 18 * s, 6);
  }
  // recinzione bassa
  for (let x = -380; x < 1480; x += 60) line(ctx, [[x, 1330], [x, 1240]], 6, mix('#7aa0d8', '#8a96aa', cl));
  line(ctx, [[X0, 1250], [X1, 1250]], 8, mix('#5a80c0', '#78849a', cl));
  // cortile
  const fy = 1330;
  ctx.fillStyle = vgrad(ctx, fy, Y1, cl ? [[0, '#a8a8b4'], [1, '#88889a']] : [[0, '#f0d8b8'], [1, '#e0b890']]); ctx.fillRect(X0, fy, X1 - X0, Y1 - fy);
  line(ctx, [[X0, fy], [X1, fy]], 6, 'rgba(90,60,50,0.35)');
  // campana (gioco) disegnata a terra
  ctx.save(); ctx.globalAlpha = 0.75; ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.font = '50px Luckiest'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  const hop = [[1180, 2050, 1], [1180, 1930, 2], [1120, 1830, 3], [1240, 1830, 4], [1180, 1740, 5]];
  for (const [x, y, n] of hop) { ctx.strokeRect(x - 55, y - 45, 110, 90); ctx.fillText(String(n), x, y + 18); }
  ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(160, 1900, 260, 70, 0, 0, TAU); ctx.stroke();
  ctx.restore();
  if (cl) { ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#6a7088'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore(); }
  vignette(ctx, cl ? 'rgba(40,40,70,0.5)' : 'rgba(120,80,40,0.3)');
}

// ----------------------------------------------------------------------------------- MONDO DELLE OMBRE
/** mondo parallelo notturno: cielo viola, città-ombra con finestre bianche, luci sospese. Terreno da y=1450 */
export function shadowWorld(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, 1450, [[0, '#120a30'], [0.5, '#3a1f72'], [1, '#7a4ab8']]); ctx.fillRect(X0, Y0, X1 - X0, 1900);
  const R = rng(71);
  for (let i = 0; i < 120; i++) { const x = X0 + R() * (X1 - X0), y = Y0 + R() * 1500, tw = 0.5 + 0.5 * Math.sin(t * (1 + R() * 3) + i); ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.6 * tw})`; ctx.fill(circle(x, y, 1.5 + R() * 2.5)); }
  // luna "al contrario": anello bianco con l'interno scuro
  const mx = o.moonX ?? 760, my = o.moonY ?? 380;
  glow(ctx, mx, my, 420, 'rgba(200,170,255,0.6)'); ctx.fillStyle = '#f4ecff'; ctx.fill(circle(mx, my, 140)); ctx.fillStyle = '#2a1658'; ctx.fill(circle(mx + 34, my - 10, 128));
  // città lontana (sagome, parallasse)
  const px = o.px || 0;
  for (const [layer, col, base, sc, seed] of [[0, '#2a1650', 1260, 0.7, 3], [1, SHADOW, 1460, 1, 9]]) {
    ctx.save(); ctx.translate(-px * (layer ? 300 : 120), 0);
    const Rr = rng(seed);
    for (let i = 0; i < 9; i++) {
      const x = -520 + i * 280 + Rr() * 40, w = (170 + Rr() * 90) * sc, h = (300 + Rr() * 380) * sc, tilt = (Rr() - 0.5) * 0.08;
      ctx.save(); ctx.translate(x + w / 2, base); ctx.rotate(tilt);
      ctx.fillStyle = col; ctx.fill(rrect(-w / 2, -h, w, h + 10, 12 * sc)); ctx.fill(blob([[-w / 2 - 14 * sc, -h + 6], [0, -h - 110 * sc], [w / 2 + 14 * sc, -h + 6]], 0.05));
      if (layer) {
        // finestre: coppie di "occhi" bianchi che sbattono le palpebre
        for (let k = 0; k < 3; k++) {
          const wy = -h + 90 + k * 120; if (wy > -60) break;
          const bl = Math.sin(t * 1.3 + i * 2 + k) > 0.96 ? 0.15 : 1;
          ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = '#ffffff';
          for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * w * 0.2, wy); ctx.rotate(s * 0.18); const a = new Path2D(); a.moveTo(-22, 0); a.quadraticCurveTo(0, -24 * bl, 22, 0); a.quadraticCurveTo(0, 17 * bl, -22, 0); ctx.fill(a); ctx.restore(); }
          ctx.restore();
        }
      } else { ctx.fillStyle = 'rgba(220,200,255,0.35)'; for (let k = 0; k < 4; k++) ctx.fill(rrect(-w * 0.3 + (k % 2) * w * 0.35, -h + 60 + Math.floor(k / 2) * 110, 34 * sc, 46 * sc, 6)); }
      ctx.restore();
    }
    ctx.restore();
  }
  // alberi-ombra a spirale
  for (const [x, s] of [[-180, 1], [1260, 1.1]]) { ctx.fillStyle = SHADOW; ctx.fill(rrect(x - 18 * s, 1450 - 380 * s, 36 * s, 380 * s, 10)); ctx.lineWidth = 26 * s; ctx.strokeStyle = SHADOW; ctx.lineCap = 'round'; ctx.beginPath(); for (let a = 0; a < 4 * Math.PI; a += 0.1) { const r = 20 + a * 18; ctx.lineTo(x + Math.cos(a + t * 0.2) * r * s, 1450 - 470 * s + Math.sin(a + t * 0.2) * r * s); } ctx.stroke(); }
  // terreno con bordo viola luminoso
  ctx.fillStyle = vgrad(ctx, 1450, Y1, [[0, '#1a0f30'], [1, '#08050f']]); ctx.fillRect(X0, 1450, X1 - X0, Y1 - 1450);
  ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(190,150,255,0.7)'; ctx.beginPath(); for (let x = X0; x <= X1; x += 20) ctx.lineTo(x, 1452 + Math.sin(x * 0.01 + t) * 6); ctx.stroke(); ctx.restore();
  // luci sospese
  for (let i = 0; i < 30; i++) { const bx = X0 + 200 + R() * 1500, by = 300 + R() * 1500, x = bx + noise1(t * 0.3 + i * 5) * 80, y = by + noise1(t * 0.25 + i * 2) * 60 - ((t * 20 + i * 50) % 200); const k = 0.5 + 0.5 * Math.sin(t * 2 + i); glow(ctx, x, y, 34, 'rgba(210,190,255,0.9)', k * 0.8); ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fill(circle(x, y, 3.5)); }
  vignette(ctx, 'rgba(5,0,20,0.65)');
}

/** pozzanghera vista dall'alto (cortile nuvoloso) con dentro il mondo delle ombre; content(ctx) disegnato dentro */
export function puddle(ctx, x, y, rx, ry, t, content) {
  const p = blob([[x - rx, y], [x - rx * 0.7, y - ry * 0.9], [x, y - ry], [x + rx * 0.75, y - ry * 0.85], [x + rx, y + ry * 0.1], [x + rx * 0.6, y + ry * 0.9], [x - rx * 0.2, y + ry], [x - rx * 0.85, y + ry * 0.7]], 0.6);
  ctx.save(); ctx.clip(p);
  ctx.fillStyle = vgrad(ctx, y - ry, y + ry, [[0, '#2a1658'], [1, '#6a3fa8']]); ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  const R = rng(5); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * Math.sin(t * 2 + i)})`; ctx.fill(circle(x - rx + R() * rx * 2, y - ry + R() * ry * 2, 2 + R() * 2)); }
  if (content) content(ctx);
  // increspature
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) { const r = ((t * 0.6 + i / 3) % 1); ctx.globalAlpha = 1 - r; ctx.beginPath(); ctx.ellipse(x + rx * 0.2, y - ry * 0.1, rx * 0.2 + r * rx * 0.8, ry * 0.2 + r * ry * 0.8, 0, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 0.3; ctx.fillStyle = '#fff'; ctx.fill(ellipse(x - rx * 0.4, y - ry * 0.5, rx * 0.3, ry * 0.08, -0.2));
  ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(70,70,90,0.6)'; ctx.stroke(p);
}
