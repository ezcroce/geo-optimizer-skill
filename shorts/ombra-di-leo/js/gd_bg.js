// Serie "Il gatto che tutti hanno dimenticato": elementi comuni (Custode delle Lanterne, campanellino, impronte, quaderno rosso,
// frigo con le foto bucate, cuccia, altalena, retro della biblioteca, biglietto, HUD giorno/lanterne).
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, limb, line, curve, sparkle, glow } from './draw.js';
import { drawCat, drawLeo, FUFFI } from './characters.js';

export const GOLD = '#ffc93c', GOLDS = '#d99a1c', AZ = '#8fe6ff', AZS = '#3aa8e0';
/** Fuffi della serie: grigio, pancia chiara, occhi verdi, collare blu con campanellino dorato */
export const fuffiG = (t, blink = 0, o = {}) => ({ ...FUFFI, noCollar: false, pal: { eye: '#86dd5c', light: '#eeeaf4', collar: '#3d7be0', collarS: '#2a5cb0', bell: '#ffd34d' }, t, blink, ...o });
/** Nonna Rosa: chignon grigio, cardigan viola, occhiali rotondi */
export const ROSA = { hair: '#cfcbd8', hairS: '#a9a5b8', dress: '#8d5cc9', dressS: '#6c3fa8', shawl: '#a77be0', shawlS: '#8559c4' };

/** Fuffi "dimenticato": semitrasparente con alone dorato */
export function ghostCat(ctx, x, y, s, t, a, o = {}) {
  if (a <= 0.01) return;
  glow(ctx, x, y - 130 * s, 330 * s, 'rgba(255,226,140,0.8)', a * 0.7);
  ctx.save(); ctx.globalAlpha *= a * 0.55; drawCat(ctx, x, y, s, fuffiG(t, o.blink || 0, o)); ctx.restore();
  const R = rng(o.seed || 9);
  for (let i = 0; i < 8; i++) { const ph = (R() + t * 0.5) % 1; sparkle(ctx, x + (R() - 0.5) * 260 * s, y - 40 * s - ph * 300 * s, (12 + R() * 10) * s, '#fff2b0', a * Math.sin(ph * Math.PI)); }
}

/** campanellino dorato del collare. ring 0..1 = oscilla e "suona" (onde) */
export function bell(ctx, x, y, s, t, ring = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.glow) glow(ctx, 0, 30, 260, 'rgba(255,214,90,0.85)', o.glow);
  if (ring > 0) for (let i = 0; i < 3; i++) {
    const ph = (t * 1.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = ring * (1 - ph); ctx.lineWidth = 8; ctx.strokeStyle = '#fff3b0';
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(0, 30, 90 + ph * 120, q > 0 ? -0.6 : Math.PI - 0.6, q > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
    ctx.restore();
  }
  ctx.rotate(Math.sin(t * 38) * 0.32 * ring + (o.rot || 0));
  ctx.lineWidth = 12; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(0, -62, 18, 0, TAU); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = GOLDS; ctx.beginPath(); ctx.arc(0, -62, 18, 0, TAU); ctx.stroke();
  const body = blob([[-62, 40], [-58, -10], [-36, -46], [0, -56], [36, -46], [58, -10], [62, 40], [0, 52]], 0.6);
  tone(ctx, body, GOLD, GOLDS, 14, 8, 7);
  line(ctx, [[-60, 14], [60, 14]], 6, GOLDS);
  flat(ctx, rrect(-34, 26, 68, 12, 6), OUT, 0);
  flat(ctx, circle(0, 46, 11), '#8a5a12', 4);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(ellipse(-26, -22, 14, 22, -0.5));
  if (o.star) {   // graffietto a forma di stella (serie del Custode, ep. 4)
    ctx.save(); ctx.translate(24, -8); ctx.lineWidth = 4; ctx.strokeStyle = '#9a6a12'; ctx.beginPath();
    for (let i = 0; i < 5; i++) { const a1 = -Math.PI / 2 + i * TAU / 5; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a1) * 15, Math.sin(a1) * 15); }
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

/** impronta di zampa (dorata = Fuffi) */
export function pawPrint(ctx, x, y, s, rot, col, a = 1, gl = 0.6) {
  if (a <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  if (gl) glow(ctx, 0, 0, 90, col, gl);
  ctx.fillStyle = col;
  ctx.fill(ellipse(0, 10, 26, 21));
  for (const [dx, dy] of [[-28, -18], [-10, -32], [10, -32], [28, -18]]) ctx.fill(ellipse(dx, dy, 9, 11));
  ctx.restore();
}
/** impronta di scarpa (azzurra = Custode) */
export function shoePrint(ctx, x, y, s, rot, col, a = 1, gl = 0.6) {
  if (a <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  if (gl) glow(ctx, 0, 0, 120, col, gl);
  ctx.fillStyle = col;
  ctx.fill(blob([[-22, -60], [0, -70], [22, -60], [26, -10], [18, 10], [-18, 10], [-26, -10]], 0.6));
  ctx.fill(ellipse(0, 46, 20, 22));
  ctx.restore();
}

/** sagoma di gatto seduto (per i "buchi" nelle foto e i disegni vuoti) — piedi in (x,y), alta ~h */
export function catSil(x, y, h) {
  const k = h / 300, p = new Path2D();
  p.addPath(ellipse(x, y - 80 * k, 78 * k, 84 * k));
  p.addPath(ellipse(x, y - 200 * k, 74 * k, 62 * k));
  p.addPath(blob([[x - 70 * k, y - 220 * k], [x - 56 * k, y - 292 * k], [x - 22 * k, y - 252 * k]], 0.2));
  p.addPath(blob([[x + 70 * k, y - 220 * k], [x + 56 * k, y - 292 * k], [x + 22 * k, y - 252 * k]], 0.2));
  p.addPath(blob([[x + 60 * k, y - 30 * k], [x + 130 * k, y - 60 * k], [x + 150 * k, y - 140 * k], [x + 128 * k, y - 146 * k], [x + 112 * k, y - 76 * k], [x + 56 * k, y - 56 * k]], 0.5));
  return p;
}
function dashed(ctx, path, col, lw = 5, dash = [16, 12]) { ctx.save(); ctx.setLineDash(dash); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(path); ctx.restore(); }

/** foto con un buco a forma di gatto. kind: 'nonna' (Leo e Nonna) | 'leo' (Leo abbraccia… il vuoto) */
export function holePhoto(ctx, x, y, w, h, rot, kind, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(30,10,40,0.25)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);
  flat(ctx, rrect(-w / 2, -h / 2, w, h, 8), '#fffdf6', 5);
  const ix = -w / 2 + 22, iy = -h / 2 + 22, iw = w - 44, ih = h - 110;
  ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
  const g = ctx.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, kind === 'nonna' ? '#9fdcff' : '#ffd59a'); g.addColorStop(1, kind === 'nonna' ? '#d9f2ff' : '#ffeccc'); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
  ctx.fillStyle = kind === 'nonna' ? '#8fd47a' : '#e8b884'; ctx.fillRect(ix, iy + ih * 0.78, iw, ih);
  const sc = ih / 1150;
  if (kind === 'nonna') {
    o.nonna && o.nonna(ctx, ix + iw * 0.24, iy + ih * 0.98, sc * 0.95);
    drawLeo(ctx, ix + iw * 0.76, iy + ih * 0.98, sc * 0.9, { t: 0, expr: 'happy', mouth: 0.5, noGroundShadow: true, hands: [[-150, -180], [150, -180]] });
  } else {
    drawLeo(ctx, ix + iw * 0.36, iy + ih * 0.99, sc * 1.05, { t: 0, expr: 'happy', mouth: 0.6, noGroundShadow: true, hands: [[-140, -300], [260, -300]], armsFront: true });
  }
  // il buco: la sagoma del gatto è stata "ritagliata" via
  const hx = kind === 'nonna' ? ix + iw * 0.5 : ix + iw * 0.68, hy = iy + ih * 0.97, hh = ih * (kind === 'nonna' ? 0.38 : 0.5);
  const hole = catSil(hx, hy, hh);
  // bordo di carta strappata (bianco) e, dentro, la superficie che sta sotto con un filo d'ombra in alto a sinistra
  ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#fffdf6'; ctx.stroke(hole);
  ctx.save(); ctx.clip(hole); ctx.fillStyle = 'rgba(30,20,60,0.35)'; ctx.fill(hole); ctx.translate(9, 11); ctx.fillStyle = o.under || '#eef2f8'; ctx.fill(hole); ctx.restore();
  dashed(ctx, hole, 'rgba(60,40,70,0.55)', 3, [6, 9]);
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.strokeRect(ix, iy, iw, ih);
  if (o.cap) { ctx.font = `600 ${Math.round(h * 0.075)}px Caveat`; ctx.textAlign = 'center'; ctx.fillStyle = '#3a3050'; ctx.fillText(o.cap, 0, h / 2 - 30); }
  ctx.restore();
}

/** frigo visto di fronte con le foto (centro in x, y = base) */
export function fridge(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, rrect(-300, -1400, 600, 1400, 46), '#eef2f8', '#cdd5e3', 18, 0, 7);
  line(ctx, [[-300, -900], [300, -900]], 7);
  flat(ctx, rrect(220, -1300, 34, 300, 17), '#b9c2d4', 5); flat(ctx, rrect(220, -820, 34, 360, 17), '#b9c2d4', 5);
  // calamite
  flat(ctx, circle(-200, -1320, 22), '#ff6b6b', 5); flat(ctx, circle(140, -1050, 20), '#5ec8ff', 5); flat(ctx, rrect(-230, -560, 60, 40, 10), '#ffd34d', 5);
  if (o.photos !== false) {
    holePhoto(ctx, -60, -1150, 300, 360, -0.06, 'nonna', t, { nonna: o.nonna, under: '#eef2f8' });
    holePhoto(ctx, 70, -680, 320, 380, 0.05, 'leo', t, { under: '#eef2f8' });
    flat(ctx, circle(-60, -1318, 16), '#ff6b6b', 4); flat(ctx, circle(70, -858, 16), '#5ec8ff', 4);
  }
  ctx.restore();
}

/** cuccia di Fuffi con il cuscino (avvallamento) e, se heat>0, onde di calore */
export function catBed(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,10,40,0.22)'; ctx.fill(ellipse(0, 10, 300, 50));
  tone(ctx, blob([[-290, -40], [-260, -150], [0, -170], [260, -150], [290, -40], [200, 10], [-200, 10]], 0.5), '#5e8fe0', '#4370c0', 0, -14, 7);
  tone(ctx, ellipse(0, -100, 220, 64), '#ffe1ec', '#f4bdd0', 0, -8, 6);
  ctx.fillStyle = 'rgba(190,120,150,0.45)'; ctx.fill(ellipse(-6, -96, 130, 34));     // avvallamento
  ctx.fillStyle = 'rgba(160,90,120,0.3)'; ctx.fill(ellipse(-10, -92, 80, 20));
  // pelo grigio
  for (const [dx, dy, r] of [[-50, -104, 0.3], [40, -94, -0.4], [10, -110, 0.9]]) curve(ctx, dx, dy, dx + 10, dy - 6, dx + 18, dy + 2, 3, '#8f95a8');
  const hk = o.heat || 0;
  if (hk > 0) for (let i = 0; i < 4; i++) {
    const ph = (t * 0.7 + i * 0.27) % 1, xx = -90 + i * 60;
    ctx.save(); ctx.globalAlpha = hk * Math.sin(ph * Math.PI) * 0.9; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.strokeStyle = '#ff9a4a';
    ctx.beginPath(); for (let k = 0; k <= 12; k++) { const yy = -130 - ph * 160 - k * 14, xw = xx + Math.sin(k * 0.9 + t * 4 + i) * 12; k ? ctx.lineTo(xw, yy) : ctx.moveTo(xw, yy); } ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
/** segno sul pavimento dove c'era la ciotola */
export function bowlGhost(ctx, x, y, s, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(ellipse(0, 0, 120, 34));
  dashed(ctx, ellipse(0, 0, 120, 34), 'rgba(60,40,70,0.55)', 5, [14, 10]);
  ctx.font = '700 40px Fredoka'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(60,40,70,0.0)';
  ctx.restore();
}

/** quaderno rosso aperto (centro x,y). o: { paw 0..1 (zampetta dorata che brilla), pen (penna blu, mano di Leo), penX, penY } */
export function notebook(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(30,10,40,0.3)'; ctx.fill(rrect(-470, -330, 960, 700, 30));
  tone(ctx, rrect(-480, -350, 960, 700, 30), '#e8424a', '#c22f38', 0, 10, 7);
  for (const q of [-1, 1]) {
    const px = q < 0 ? -455 : 5;
    flat(ctx, rrect(px, -325, 450, 650, 14), '#fffaf0', 5);
    ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 12; i++) line(ctx, [[px + 20, -270 + i * 50], [px + 430, -270 + i * 50]], 3, '#8fb0e8'); ctx.restore();
  }
  for (let i = 0; i < 9; i++) flat(ctx, circle(0, -290 + i * 72, 11), '#cfd3e0', 4);
  // disegni di Fuffi: cornicette con sole ed erba… e il gatto sparito (sagoma tratteggiata vuota)
  const frames = [[-330, -170, -0.04], [-130, 120, 0.05], [130, -170, 0.04], [330, 120, -0.05]];
  frames.forEach(([fx, fy, r], i) => {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(r);
    flat(ctx, rrect(-95, -120, 190, 240, 8), '#ffffff', 4, '#5a4a70');
    line(ctx, [[-90, 80], [-40, 72], [10, 84], [90, 74]], 6, '#4cbf72');
    flat(ctx, circle(60, -80, 18), '#ffd34d', 3, '#d99a1c');
    dashed(ctx, catSil(-10, 82, 150), 'rgba(90,80,120,0.55)', 4, [10, 8]);
    ctx.font = '700 30px Caveat'; ctx.textAlign = 'center'; ctx.fillStyle = '#3a5ad8'; ctx.fillText(['FUFFI', 'Fuffi ♥', 'IL MIO GATTO', 'Fuffi'][i], 0, 108);
    ctx.restore();
  });
  const pk = o.paw ?? 1;
  if (pk > 0) {
    glow(ctx, 390, 260, 150, 'rgba(255,214,90,0.95)', pk * (0.7 + 0.3 * Math.sin(t * 5)));
    pawPrint(ctx, 390, 262, 1.1, -0.3, GOLD, 1, 0);
    pawPrint(ctx, 390, 262, 1.1, -0.3, '#ffe7a0', 0.4 * pk, 0);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + t * 1.3; sparkle(ctx, 390 + Math.cos(a) * 70, 262 + Math.sin(a) * 60, 14, '#fff3b0', pk * (0.5 + 0.5 * Math.sin(t * 6 + i))); }
  }
  if (o.pen) {   // mano di Leo con la penna blu (indizio per l'episodio 3)
    ctx.save(); ctx.translate(o.penX ?? 260, o.penY ?? 40); ctx.rotate(-0.55);
    tone(ctx, rrect(-16, -230, 32, 250, 14), '#2f6bff', '#2152c8', 4, 0, 5);
    flat(ctx, blob([[-16, 20], [16, 20], [0, 60]], 0.2), '#f4e4c8', 4); flat(ctx, circle(0, 56, 5), '#1d3fa0', 0);
    tone(ctx, rrect(-20, -250, 40, 40, 12), '#1d3fa0', '#163080', 0, 0, 5);
    ctx.restore();
    ctx.save(); ctx.translate((o.penX ?? 260) + 70, (o.penY ?? 40) - 40);
    tone(ctx, blob([[-60, -20], [40, -50], [110, -10], [120, 70], [40, 110], [-40, 80]], 0.6), '#ffd9bd', '#efb08f', 0, 8, 6);
    tone(ctx, blob([[60, 60], [200, 30], [260, 120], [120, 170]], 0.5), '#ffc93a', '#f09e26', 0, 8, 6);
    ctx.restore();
  }
  ctx.restore();
}

/** altalena (base dei pali a y). ang = oscillazione del seggiolino. content(ctx, sx, sy) disegna chi ci sta seduto */
export function swing(ctx, x, y, s, t, ang, content) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const q of [-1, 1]) { tone(ctx, blob([[q * 300, 0], [q * 330, 0], [q * 250, -900], [q * 220, -900]], 0.1), '#e8524a', '#c23c36', 0, 0, 6); tone(ctx, blob([[q * 120, 0], [q * 150, 0], [q * 250, -900], [q * 220, -900]], 0.1), '#e8524a', '#c23c36', 0, 0, 6); }
  tone(ctx, rrect(-270, -930, 540, 40, 20), '#4a7fd8', '#3462b0', 0, 0, 6);
  ctx.save(); ctx.translate(0, -900); ctx.rotate(ang);
  for (const q of [-1, 1]) line(ctx, [[q * 90, 0], [q * 90, 640]], 6, '#7a7f90');
  tone(ctx, rrect(-120, 630, 240, 34, 12), '#ffd34d', '#e8b416', 0, 0, 6);
  if (content) content(ctx, 0, 632);
  ctx.restore();
  ctx.restore();
}

/** retro della biblioteca al tramonto: muro di mattoni, porta sul retro con lampada, bidoni, cassa di libri */
export function libraryBack(ctx, t, o = {}) {
  const dusk = o.dusk ?? 0.6, X0 = -500, X1 = 1580;
  const g = ctx.createLinearGradient(0, -400, 0, 1300); g.addColorStop(0, `rgb(${lerp(255, 90, dusk) | 0},${lerp(170, 80, dusk) | 0},${lerp(120, 170, dusk) | 0})`); g.addColorStop(1, `rgb(255,${lerp(200, 150, dusk) | 0},${lerp(150, 140, dusk) | 0})`);
  ctx.fillStyle = g; ctx.fillRect(X0, -500, X1 - X0, 1900);
  glow(ctx, 1150, 900, 700, 'rgba(255,170,100,0.85)', 0.8);
  // muro
  tone(ctx, rrect(-460, 160, 1300, 1380, 0), '#c8705a', '#a85846', 0, 0, 7);
  ctx.save(); ctx.beginPath(); ctx.rect(-460, 160, 1300, 1380); ctx.clip(); ctx.globalAlpha = 0.35;
  for (let r = 0; r < 30; r++) for (let c = -1; c < 15; c++) { const bx = -460 + c * 110 + (r % 2) * 55, by = 160 + r * 50; ctx.strokeStyle = '#7a3a2e'; ctx.lineWidth = 4; ctx.strokeRect(bx, by, 110, 50); }
  ctx.restore();
  // insegna BIBLIOTECA (retro)
  flat(ctx, rrect(-60, 230, 620, 110, 18), '#2f4a7a', 6);
  ctx.font = '72px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a8'; ctx.fillText('BIBLIOTECA', 250, 312);
  // porta sul retro ad arco
  tone(ctx, blob([[80, 1400], [80, 760], [250, 640], [420, 760], [420, 1400]], 0.25), '#6a4a8a', '#523670', 0, 0, 7);
  line(ctx, [[250, 700], [250, 1400]], 5);
  flat(ctx, circle(380, 1090, 14), GOLD, 4);
  glow(ctx, 250, 600, 260, 'rgba(255,214,120,0.9)', 0.9); flat(ctx, rrect(225, 560, 50, 60, 12), '#fff3c4', 5);
  // edera
  for (let i = 0; i < 18; i++) { const lx = 560 + (i % 6) * 45 + Math.sin(i) * 20, ly = 380 + Math.floor(i / 6) * 90 + (i % 2) * 30; tone(ctx, ellipse(lx, ly, 30, 20, i), '#4cbf72', '#36a05a', 0, 0, 4); }
  // finestra con libri
  flat(ctx, rrect(560, 700, 240, 260, 16), '#ffe6a0', 6);
  for (let i = 0; i < 6; i++) flat(ctx, rrect(580 + i * 36, 860, 28, 90, 4), ['#e8424a', '#5ec8ff', '#ffd34d', '#4cbf72', '#b48ae0', '#ff9a4a'][i], 3);
  line(ctx, [[560, 960], [800, 960]], 6);
  // marciapiede
  ctx.fillStyle = '#8a7f9a'; ctx.fillRect(X0, 1400, X1 - X0, 700); ctx.fillStyle = '#9d93ad'; ctx.fillRect(X0, 1400, X1 - X0, 40);
  ctx.save(); ctx.globalAlpha = 0.25; for (let i = -4; i < 14; i++) line(ctx, [[i * 140, 1440], [i * 140 - 80, 2100]], 4, '#5a5070'); ctx.restore();
  if (o.bins !== false) {
    // bidoni (nascondiglio di Leo)
    for (const [bx, col, colS] of [[-260, '#4a9a7a', '#357a5e'], [-60, '#5a7fc8', '#4262a6']]) {
      tone(ctx, blob([[bx - 90, 1480], [bx - 100, 1180], [bx + 100, 1180], [bx + 90, 1480]], 0.1), col, colS, 0, 0, 7);
      tone(ctx, rrect(bx - 115, 1150, 230, 46, 16), colS, colS, 0, 0, 6);
      for (const q of [-40, 0, 40]) line(ctx, [[bx + q, 1230], [bx + q, 1440]], 5, colS);
    }
  }
  // cassa di libri
  tone(ctx, rrect(880, 1300, 260, 150, 10), '#c08a4a', '#9a6a34', 0, 0, 6);
  for (let i = 0; i < 5; i++) flat(ctx, rrect(900 + i * 46, 1250, 38, 60, 4), ['#e8424a', '#ffd34d', '#5ec8ff', '#4cbf72', '#ff9a4a'][i], 3);
}

/** lanterna azzurra senza fiamma. o: { cat 0..1 (piccola luce a forma di gatto dentro), k (luminosità) } */
export function blueLantern(ctx, x, y, s, t, o = {}) {
  const k = o.k ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.8) * 0.05 + (o.rot || 0));
  glow(ctx, 0, 110, 380, 'rgba(120,220,255,0.9)', 0.75 * k);
  ctx.lineWidth = 9; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, 26, Math.PI, 0); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = '#9fb2c8'; ctx.beginPath(); ctx.arc(0, 0, 26, Math.PI, 0); ctx.stroke();
  tone(ctx, blob([[-46, 20], [46, 20], [66, 62], [-66, 62]], 0.2), '#6f7f99', '#56647c', 0, -6, 6);
  const glass = rrect(-54, 60, 108, 150, 18);
  const gg = ctx.createRadialGradient(0, 135, 10, 0, 135, 100); gg.addColorStop(0, `rgba(230,250,255,${0.95 * k})`); gg.addColorStop(1, `rgba(90,190,240,${0.65 * k})`);
  ctx.fillStyle = gg; ctx.fill(glass);
  // luce che gira lenta (niente fiamma)
  ctx.save(); ctx.clip(glass); ctx.globalAlpha = 0.5 * k; ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 135, 30 + i * 12, 12 + i * 5, t * (0.8 + i * 0.3) + i, 0, Math.PI * 1.2); ctx.stroke(); }
  ctx.restore();
  const ck = o.cat || 0;
  if (ck > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ck); glow(ctx, 0, 140, 80 * Math.max(1, ck), 'rgba(255,200,80,1)', 0.9);
    const cs = catSil(-4, 182, 84 * Math.max(1, ck)); ctx.fillStyle = '#ffc93c'; ctx.fill(cs); ctx.lineWidth = 3; ctx.strokeStyle = '#b8780c'; ctx.stroke(cs);
    sparkle(ctx, 22, 108, 12, '#ffffff', ck * (0.5 + 0.5 * Math.sin(t * 7)));
    ctx.restore();
  }
  if (o.bellIn > 0) { ctx.save(); ctx.clip(glass); bell(ctx, 0, 110 + (1 - o.bellIn) * 120, 0.55, t, 0.3, { glow: 0.3 * o.bellIn }); ctx.restore(); }
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(glass);
  line(ctx, [[-18, 60], [-18, 210]], 5, '#56647c'); line(ctx, [[18, 60], [18, 210]], 5, '#56647c');
  tone(ctx, rrect(-70, 206, 140, 34, 10), '#6f7f99', '#56647c', 0, -6, 6);
  ctx.restore();
}

/**
 * IL CUSTODE DELLE LANTERNE — alto e magro, cappotto grigio lungo, cappello a tesa larga che nasconde gli occhi, sciarpa blu,
 * lanterna azzurra. Mai minaccioso: forme morbide, sorriso gentile. Piedi in (x,y), alto ~1250 a s=1.
 * o: { front (0 = di spalle, 1 = di fronte), lantern: [x, y] mano della lanterna (relativa), cat, lk, walk, flip, mouth, hatTip (0..1) }
 */
export function custodeL(ctx, x, y, s, t, o = {}) {
  const fr = o.front ?? 1, br = Math.sin(t * 1.6);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const walking = o.walk !== undefined; const ph = walking ? o.walk * TAU : 0;
  ctx.fillStyle = 'rgba(20,10,40,0.25)'; ctx.fill(ellipse(0, -4, 190, 30));
  // gambe sottili e scarpe
  for (const q of [-1, 1]) {
    const sw = walking ? Math.sin(ph + (q > 0 ? Math.PI : 0)) * 40 : 0;
    tone(ctx, limb(q * 44, -240, q * 46 + sw, -40, 40), '#3f4558', '#2e3344', 0, 0, 6);
    tone(ctx, ellipse(q * 52 + sw + q * 10, -26, 62, 28), '#2e3344', '#1f2330', 0, -6, 6);
  }
  const L = o.lantern || [150, -560];
  // braccio dietro (senza lanterna)
  const coat = blob([[-120, -930], [120, -930], [150, -600], [190, -220], [0, -200 + br * 2], [-190, -220], [-150, -600]], 0.4);
  ctx.save(); ctx.translate(0, -560); ctx.scale(1, 1 + br * 0.006); ctx.translate(0, 560);
  tone(ctx, limb(-110, -900, -150, -540, 58), '#7c8296', '#62677a', 0, 0, 6);
  flat(ctx, circle(-150, -520, 34), '#f1d9c8', 5);
  tone(ctx, coat, '#8f95a8', '#6f7488', 20, 0, 7);
  if (fr > 0.5) {
    line(ctx, [[0, -880], [0, -210]], 5, '#6f7488');
    for (let i = 0; i < 4; i++) flat(ctx, circle(24, -820 + i * 150, 12), '#c9cedc', 4);
    tone(ctx, rrect(-118, -560, 80, 70, 14), '#7c8296', '#62677a', 0, 0, 5);      // tasca
    tone(ctx, rrect(40, -560, 80, 70, 14), '#7c8296', '#62677a', 0, 0, 5);
  } else {
    line(ctx, [[0, -700], [0, -210]], 5, '#6f7488');
  }
  // sciarpa blu
  tone(ctx, blob([[-110, -950], [110, -950], [100, -880], [-100, -880]], 0.5), '#3d6fd1', '#2a52a8', 0, 0, 6);
  if (fr > 0.5) tone(ctx, blob([[30, -900], [80, -900], [96, -720], [50, -730]], 0.4), '#3d6fd1', '#2a52a8', 0, 0, 5);
  ctx.restore();
  // testa: viso pallido sotto il cappello (occhi nascosti dall'ombra della tesa)
  const hy = -1030 + br * 2;
  tone(ctx, ellipse(0, hy, 84, 96), '#f1d9c8', '#ddbfa8', 8, 6, 6);
  const off = clamp(o.hatOff || 0);
  if (fr > 0.5) {
    if (off < 1) { ctx.save(); ctx.clip(ellipse(0, hy, 84, 96)); ctx.fillStyle = `rgba(40,40,80,${0.55 * (1 - off)})`; ctx.fillRect(-100, hy - 120, 200, 110); ctx.restore(); }
    if (off > 0) {
      // senza cappello: capelli grigi morbidi e occhi gentili, un po' tristi ma sorridenti
      ctx.save(); ctx.globalAlpha = off;
      tone(ctx, blob([[-84, hy - 30], [-70, hy - 92], [0, hy - 104], [70, hy - 92], [84, hy - 30], [50, hy - 70], [0, hy - 78], [-50, hy - 70]], 0.5), '#d8d8e4', '#b8b8c8', 0, 0, 5);
      for (const q of [-1, 1]) { curve(ctx, q * 30 - 18, hy - 18, q * 30, hy - 32, q * 30 + 18, hy - 18, 6); ctx.fillStyle = 'rgba(170,235,255,0.9)'; ctx.fill(circle(q * 30, hy - 22, 4)); curve(ctx, q * 30 - 20, hy - 52, q * 30, hy - 60 - (q > 0 ? 2 : 0), q * 30 + 20, hy - 54, 4, '#9a9aaa'); }
      ctx.restore();
    }
    flat(ctx, ellipse(0, hy + 20, 14, 10), '#e6b49c', 4);       // naso
    const m = clamp(o.mouth || 0);
    if (m > 0.08) flat(ctx, ellipse(0, hy + 58, 16, 4 + m * 12), '#7a3a4a', 4);
    else curve(ctx, -24, hy + 52, 0, hy + 64, 24, hy + 52, 5);    // sorriso gentile
    ctx.fillStyle = 'rgba(255,150,150,0.35)'; ctx.fill(ellipse(-50, hy + 36, 16, 9)); ctx.fill(ellipse(50, hy + 36, 16, 9));
    // due puntini di luce azzurra nell'ombra (occhi gentili, appena visibili)
    ctx.fillStyle = 'rgba(170,235,255,0.85)'; ctx.fill(circle(-30, hy - 26, 5)); ctx.fill(circle(30, hy - 26, 5));
  }
  // cappello a tesa larga
  const tip = o.hatTip || 0;
  // il cappello si alza e scende nella mano libera
  const hx0 = lerp(0, -170, off), hy0 = lerp(hy - 60 - tip * 30, -560, off) - Math.sin(off * Math.PI) * 140;
  ctx.save(); ctx.translate(hx0, hy0); ctx.rotate(tip * -0.2 - off * 1.3);
  tone(ctx, ellipse(0, 10, 200, 42), '#5a6076', '#454a5e', 0, -8, 7);
  tone(ctx, blob([[-96, 6], [-86, -120], [0, -140], [86, -120], [96, 6]], 0.5), '#6a7088', '#535870', 10, 0, 7);
  flat(ctx, rrect(-96, -36, 192, 30, 6), '#3d6fd1', 5);
  ctx.restore();
  // braccio con la lanterna
  tone(ctx, limb(110, -900, L[0], L[1] - 30, 58), '#8f95a8', '#6f7488', 0, 0, 6);
  flat(ctx, circle(L[0], L[1], 34), '#f1d9c8', 5);
  ctx.restore();
  // lanterna (fuori dalla scala del corpo per il flip corretto)
  const lx = x + L[0] * s * (o.flip ? -1 : 1), ly = y + L[1] * s;
  if (o.lanternOn !== false) blueLantern(ctx, lx, ly + 10 * s, s * 0.9, t, { cat: o.cat || 0, k: o.lk ?? 1, bellIn: o.bellIn || 0 });
}

/** biglietto misterioso (centro x,y). o: { k: [k riga1, k riga2, k riga3, k riga4], icons 0..1 } */
export function mysteryNote(ctx, x, y, s, rot, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(30,10,40,0.3)'; ctx.fill(rrect(-380, -440, 780, 900, 20));
  const edge = []; const R = rng(4);
  for (let i = 0; i <= 16; i++) edge.push([-400 + i * 50, -460 + R() * 14]);
  for (let i = 0; i <= 18; i++) edge.push([400 - R() * 10, -460 + i * 51]);
  for (let i = 16; i >= 0; i--) edge.push([-400 + i * 50, 460 - R() * 14]);
  tone(ctx, blob(edge, 0.1), '#fff3d6', '#f0dcb0', 0, 10, 6);
  glow(ctx, 0, -380, 200, 'rgba(120,220,255,0.6)', 0.5);
  blueLantern(ctx, 0, -430, 0.42, t, { k: 0.8 });
  const L = ['Cinque lanterne.', 'Cinque tramonti.', 'Se ne manca una,', 'Fuffi sparirà per sempre.'];
  const K = o.k || [1, 1, 1, 1];
  ctx.font = '700 78px Caveat'; ctx.textAlign = 'center';
  L.forEach((l, i) => { const k = clamp(K[i]); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = i === 3 ? '#2a52a8' : '#3a2a4a'; ctx.font = `700 ${i === 3 ? 70 : 78}px Caveat`; ctx.fillText(l, 0, -200 + i * 110 + (1 - k) * 20); ctx.restore(); });
  const ik = o.icons ?? 1;
  for (let i = 0; i < 5; i++) { const k = easeBack(clamp(ik * 5 - i)); if (k > 0) lanternIcon(ctx, -260 + i * 130, 330, 1.25 * k, 0, t); }
  ctx.restore();
}

/** iconcina di lanterna (spenta o accesa) */
export function lanternIcon(ctx, x, y, s, lit, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0) glow(ctx, 0, 0, 60, 'rgba(255,214,90,0.95)', lit);
  ctx.lineWidth = 5; ctx.strokeStyle = lit ? '#ffe9a8' : '#c9c3d8'; ctx.beginPath(); ctx.arc(0, -22, 9, Math.PI, 0); ctx.stroke();
  flat(ctx, rrect(-16, -22, 32, 8, 3), lit ? '#e0ad44' : '#7a7390', 3);
  flat(ctx, rrect(-14, -14, 28, 32, 7), lit ? '#ffd84a' : 'rgba(120,110,150,0.6)', 3, lit ? '#8a5a12' : '#3a3050');
  flat(ctx, rrect(-17, 17, 34, 7, 3), lit ? '#e0ad44' : '#7a7390', 3);
  ctx.restore();
}

/** HUD della serie sotto la sveglia: GIORNO X/5 e LANTERNE X/5 con 5 icone. o: { day, base, lit: [tempi], pulses: [tempi] } */
export function makeGdHUD(E, o) {
  const { pulse } = E;
  return (ctx, t) => {
    const lit = (o.lit || []).filter(a => t >= a).length, n = (o.base || 0) + lit;
    const pTimes = [...(o.lit || []), ...(o.pulses || [])];
    const pop = Math.max(0, ...pTimes.map(a => pulse(t, a, 0.5)));
    ctx.save(); ctx.translate(856, 288);
    flat(ctx, rrect(-150 + 4, -36 + 7, 300, 72, 24), 'rgba(0,0,0,0.35)', 0);
    flat(ctx, rrect(-150, -36, 300, 72, 24), 'rgba(22,12,42,0.92)', 4, 'rgba(255,255,255,0.3)');
    // sole che tramonta
    ctx.save(); ctx.beginPath(); ctx.rect(-136, -30, 60, 44); ctx.clip(); flat(ctx, circle(-106, 12, 20), '#ffb347', 3, '#ffe0a0'); ctx.restore(); line(ctx, [[-136, 14], [-76, 14]], 4, '#ffe0a0');
    ctx.font = '700 36px Fredoka'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(`GIORNO ${o.day}/5`, 30, 13);
    ctx.restore();
    ctx.save(); ctx.translate(856, 398); const s = 1 + pop * 0.14; ctx.scale(s, s);
    if (pop > 0) glow(ctx, 0, 0, 240, 'rgba(255,214,90,0.8)', pop);
    flat(ctx, rrect(-150 + 4, -58 + 7, 300, 116, 24), 'rgba(0,0,0,0.35)', 0);
    flat(ctx, rrect(-150, -58, 300, 116, 24), 'rgba(22,12,42,0.92)', 4, n ? (o.col || 'rgba(255,214,90,0.8)') : 'rgba(255,255,255,0.3)');
    ctx.font = '700 32px Fredoka'; ctx.textAlign = 'center'; ctx.fillStyle = n ? (o.col || '#ffd84a') : '#fff'; ctx.fillText(`${o.label || 'LANTERNE'} ${n}/5`, 0, -14);
    for (let i = 0; i < 5; i++) (o.icon || lanternIcon)(ctx, -104 + i * 52, 30, 0.9, i < n ? 1 : 0, t);
    ctx.restore();
  };
}

/** orologio del giorno: dalle 15:00 alle 18:00 nel corso dell'episodio; rosso e pulsante negli ultimi 10 minuti */
export function sunsetClock(t0, t1, from = 15 * 60, to = 18 * 60) {
  return (t) => {
    const m = Math.round(lerp(from, to, clamp((t - t0) / (t1 - t0))));
    const hh = String(Math.floor(m / 60)).padStart(2, '0'), mm = String(m % 60).padStart(2, '0');
    return { time: `${hh}:${mm}`, red: m >= to - 10, pulse: m >= to - 10 };
  };
}
