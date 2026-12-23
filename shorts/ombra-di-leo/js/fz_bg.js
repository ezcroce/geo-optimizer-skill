// IL GATTO DELL'OROLOGIO — serie di Leo in 5 episodi (verticale 2D, 90 s ciascuno).
// Scenografie, oggetti e HUD comuni: foto d'epoca, album, quadrante della torre con il buco a cuore, Cuore d'Oro,
// muro delle foto, macchina fotografica antica, città del 1975 (Fiat 500), tetti di notte, vicolo, scale della torre.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow, fluffy } from './draw.js';
import { drawLeo, drawCat, drawNonno, FUFFI, heartPath } from './characters.js';
import { X0, X1, Y0, Y1, vgrad, vignette, mix } from './backgrounds.js';
import { clockTower, streetLamp, gear, evenSky, houses, fountain } from './giorno_bg.js';

export const GOLD = '#ffc93c', GOLDS = '#d99a1c', SEPIA = 'rgb(150,104,58)';
export const fuffiP = (t, blink = 0, o = {}) => ({ ...FUFFI, heart: true, notch: true, t, blink, ...o });

// ---------------------------------------------------------------- cuore (Path2D)
export function heartP(x, y, r) {
  const p = new Path2D(); p.moveTo(x, y + r * 0.95); p.bezierCurveTo(x - r * 1.5, y + r * 0.05, x - r * 1.05, y - r * 1.15, x, y - r * 0.45);
  p.bezierCurveTo(x + r * 1.05, y - r * 1.15, x + r * 1.5, y + r * 0.05, x, y + r * 0.95); p.closePath(); return p;
}
/** il Cuore d'Oro: cuore dorato con un ingranaggio al centro · o: { glow, rot, spin } */
export function goldHeart(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  if (o.glow) glow(ctx, 0, 0, 260, 'rgba(255,214,90,0.85)', o.glow);
  // dentini attorno al bordo
  const teeth = new Path2D(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; teeth.addPath(circle(Math.cos(a) * 84, Math.sin(a) * 76 + 4, 12)); }
  tone(ctx, heartP(0, 0, 100), GOLD, GOLDS, 14, 10, 7);
  ctx.save(); ctx.globalAlpha = 0.5; flat(ctx, ellipse(-40, -36, 22, 12, -0.6), '#fff8d0', 0); ctx.restore();
  gear(ctx, 0, 6, 36, 8, (o.spin ?? 0.6) * t, '#fff1b0', '#e8b04a');
  flat(ctx, circle(0, 6, 9), '#b8781a', 3);
  if (o.glow) for (let i = 0; i < 4; i++) { const a = t * 1.3 + i * TAU / 4; sparkle(ctx, Math.cos(a) * 120, Math.sin(a) * 100, 16, '#fff6c0', (0.5 + 0.5 * Math.sin(t * 5 + i)) * o.glow); }
  ctx.restore();
}

// ---------------------------------------------------------------- foto d'epoca
/**
 * foto con bordo bianco: content(ctx, w, h) disegna nell'area interna (0..w, 0..h).
 * o: { sepia (0..1), cap (didascalia), flip (0..1: si gira mostrando il retro), back (testo del retro), write (0..1 scrittura), shadow, paper }
 */
export function oldPhoto(ctx, x, y, w, h, rot, content, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const fl = o.flip || 0, sx = Math.cos(fl * Math.PI); ctx.scale(Math.max(0.02, Math.abs(sx)), 1);
  if (o.shadow !== false) flat(ctx, rrect(-w / 2 + 8, -h / 2 + 12, w, h, 8), 'rgba(20,8,30,0.28)', 0);
  const paper = o.paper || '#f6ecd4';
  if (sx >= 0) {
    flat(ctx, rrect(-w / 2, -h / 2, w, h, 8), paper, 5);
    const m = w * 0.06, iw = w - m * 2, ih = h - m * 2 - (o.cap ? h * 0.1 : 0);
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + m, -h / 2 + m, iw, ih); ctx.clip(); ctx.translate(-w / 2 + m, -h / 2 + m);
    content(ctx, iw, ih);
    const sp = o.sepia ?? 1;
    if (sp > 0) {
      ctx.globalAlpha = sp; ctx.globalCompositeOperation = 'color'; ctx.fillStyle = SEPIA; ctx.fillRect(0, 0, iw, ih);
      ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(255,232,196)'; ctx.fillRect(0, 0, iw, ih);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.25 * sp; const g = ctx.createRadialGradient(iw / 2, ih / 2, Math.min(iw, ih) * 0.3, iw / 2, ih / 2, Math.max(iw, ih) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(70,40,10,1)'); ctx.fillStyle = g; ctx.fillRect(0, 0, iw, ih);
    }
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(80,50,20,0.35)'; ctx.strokeRect(-w / 2 + m, -h / 2 + m, iw, ih);
    if (o.cap) { ctx.font = `700 ${Math.round(h * 0.07)}px Fredoka`; ctx.textAlign = 'center'; ctx.fillStyle = '#5a3a22'; ctx.fillText(o.cap, 0, h / 2 - h * 0.05); }
  } else {
    // retro: carta ingiallita con la scritta a matita
    flat(ctx, rrect(-w / 2, -h / 2, w, h, 8), '#efe0bc', 5);
    ctx.save();
    ctx.globalAlpha = 0.25; for (let i = 0; i < 6; i++) line(ctx, [[-w / 2 + 30, -h / 2 + 60 + i * h / 7], [w / 2 - 30, -h / 2 + 60 + i * h / 7]], 2, '#a08050'); ctx.globalAlpha = 1;
    if (o.back) {
      const L = o.back.split('\n'), k = o.write ?? 1, tot = L.join('').length; let used = 0;
      ctx.font = `600 ${Math.round(w * 0.085)}px Fredoka`; ctx.textAlign = 'center'; ctx.fillStyle = '#4a4050';
      L.forEach((s, i) => { const n = clamp(Math.ceil(k * tot) - used, 0, s.length); used += s.length; ctx.fillText(s.slice(0, n), 0, -h * 0.12 + i * w * 0.12); });
    }
    ctx.restore();
  }
  ctx.restore();
}

/** ciondolo del collare: il Cuore d'Oro (per drawCat({charm})) */
export const CHARM = (c, x, y, s, t) => goldHeart(c, x, y, s * 0.55, t, { spin: 0 });
/** contenuto delle foto: bambino + Fuffi davanti alla torre. kind: 'bruno' | 'leo' | 'leobruno' | 'gio' | 'marta' | 'nova' | 'tommaso' · o: { t, cat (false = niente gatto), kitten } */
export function photoScene(kind, o = {}) {
  return (ctx, w, h) => {
    const t = o.t || 0;
    ctx.fillStyle = vgrad(ctx, 0, h, [[0, '#9fd2f0'], [0.7, '#e8f2f6'], [0.72, '#cdb79a'], [1, '#b8a080']]); ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w * 0.78, h * 0.74); ctx.scale(h / 2200, h / 2200); clockTower(ctx, 0, 0, 1, 0, { hh: 11, mm: 59, light: 0 }); ctx.restore();
    const k = h / 1000, base = h * 0.98;
    const pose = (kid, o2 = {}) => ({ t: 0, kid, expr: 'happy', blink: 0, look: [0.1, 0.2], mouth: 0, breathe: 0, ...o2 });
    if (kind === 'leobruno') {
      drawLeo(ctx, w * 0.3, base, 0.95 * k, pose(null, { hands: [[-150, -172], [140, -420]] }));
      drawLeo(ctx, w * 0.62, base, 0.88 * k, pose('bruno', { hands: [[-130, -420], [150, -172]] }));
      if (o.cat !== false) drawCat(ctx, w * 0.47, base + 2, 0.42 * k, fuffiP(0, 0, { look: [0, 0.2], charm: o.charm ? CHARM : undefined }));
      return;
    }
    const kid = kind === 'leo' ? null : kind;
    drawLeo(ctx, w * 0.38, base, (kind === 'leo' ? 0.95 : 0.9) * k, pose(kid, kind === 'leo' ? { expr: 'neutral', look: [0.3, 0.1] } : {}));
    if (o.cat !== false) drawCat(ctx, w * 0.7, base + 2, (o.kitten ? 0.5 : 0.72) * k, fuffiP(0, 0, { look: [-0.4, 0.2], tilt: 0.08, charm: o.charm ? CHARM : undefined }));
  };
}

/** album aperto (centro x,y; 1000×640 a s=1) · o: { main(ctx,w,h) contenuto della foto grande, mainSepia, flip, back, write, lift (0..1 la foto si stacca), t } */
export function album(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,8,30,0.3)'; ctx.fill(rrect(-520, -320, 1060, 680, 30));
  tone(ctx, rrect(-530, -335, 1060, 670, 26), '#7a3a2a', '#5a2618', 0, -10, 7);
  for (const q of [-1, 1]) tone(ctx, rrect(q < 0 ? -505 : 5, -310, 500, 620, 12), '#f3e6c8', '#e2d0aa', q * -10, 0, 5);
  line(ctx, [[0, -315], [0, 315]], 8, '#c8b088');
  // fotine sulla pagina sinistra
  const R = rng(9);
  const kinds = ['tommaso', 'gio', 'marta', 'bruno'];
  for (let i = 0; i < 4; i++) {
    const px = -380 + (i % 2) * 240, py = -150 + Math.floor(i / 2) * 290;
    oldPhoto(ctx, px, py, 200, 240, (R() - 0.5) * 0.12, i === 3 ? photoScene('bruno', { cat: false }) : (c, w, h) => { c.fillStyle = ['#c8d8e0', '#e8d0b0', '#d0e0c0', '#e0c8d8'][i]; c.fillRect(0, 0, w, h); drawLeo(c, w * 0.5, h, h / 1050, { kid: kinds[i], expr: 'happy', mouth: 0, breathe: 0 }); }, { sepia: 1, shadow: false });
    for (const [cx, cy] of [[-100, -120], [100, -120], [-100, 120], [100, 120]]) flat(ctx, blob([[px + cx * 1.0, py + cy], [px + cx * 0.8, py + cy], [px + cx, py + cy * 0.82]], 0.05), '#3b2a22', 0);
  }
  // foto grande sulla destra
  const lift = o.lift || 0;
  ctx.save(); ctx.translate(255, -20 - lift * 120); ctx.rotate(0.03 - lift * 0.1); ctx.scale(1 + lift * 0.25, 1 + lift * 0.25);
  oldPhoto(ctx, 0, 0, 400, 480, 0, o.main || photoScene('bruno', { t }), { sepia: o.mainSepia ?? 1, cap: o.cap ?? '1975', flip: o.flip, back: o.back, write: o.write });
  ctx.restore();
  if (!lift) for (const [cx, cy] of [[-200, -260], [200, -260], [-200, 220], [200, 220]]) flat(ctx, blob([[255 + cx, cy], [255 + cx * 0.82, cy], [255 + cx, cy + (cy < 0 ? 40 : -40)]], 0.05), '#3b2a22', 0);
  ctx.restore();
}

// ---------------------------------------------------------------- salotto del nonno
/** o: { n (0 pomeriggio … 1 notte), noChair, lampOn } — pavimento da y=1500 */
export function nonnoRoom(ctx, t, o = {}) {
  const n = o.n ?? 0;
  ctx.fillStyle = vgrad(ctx, Y0, 1500, [[0, mix('#c9a26a', '#3a3060', n)], [1, mix('#e6c48a', '#5a4a80', n)]]); ctx.fillRect(X0, Y0, X1 - X0, 1520 - Y0);
  // carta da parati a rombi
  ctx.save(); ctx.globalAlpha = 0.16; for (let yy = Y0; yy < 1500; yy += 110) for (let xx = X0 + ((yy / 110) % 2) * 55; xx < X1; xx += 110) flat(ctx, blob([[xx, yy - 30], [xx + 22, yy], [xx, yy + 30], [xx - 22, yy]], 0.1), '#7a4a2a', 0); ctx.restore();
  // battiscopa e pavimento in legno
  ctx.fillStyle = vgrad(ctx, 1500, Y1, [[0, mix('#a8683e', '#4a3050', n)], [1, mix('#7a4626', '#2a1a34', n)]]); ctx.fillRect(X0, 1500, X1 - X0, Y1 - 1500);
  for (let i = 0; i < 9; i++) line(ctx, [[X0, 1540 + i * i * 9 + i * 20], [X1, 1540 + i * i * 9 + i * 20]], 3, 'rgba(60,30,20,0.25)');
  tone(ctx, rrect(X0, 1480, X1 - X0, 34, 0), mix('#f0e0c0', '#6a5a80', n), mix('#d8c49c', '#4a3a60', n), 0, -6, 5);
  // finestra con la torre
  const wx = 230, wy = 560, ww = 330, wh = 460;
  tone(ctx, rrect(wx - ww / 2 - 26, wy - 26, ww + 52, wh + 52, 14), '#f2e4c8', '#d8c4a0', 0, -8, 6);
  ctx.save(); ctx.beginPath(); ctx.rect(wx - ww / 2, wy, ww, wh); ctx.clip();
  ctx.fillStyle = vgrad(ctx, wy, wy + wh, [[0, mix('#8fd0ff', '#141a4a', n)], [1, mix('#ffe1b8', '#3a3a7a', n)]]); ctx.fillRect(wx - ww / 2, wy, ww, wh);
  clockTower(ctx, wx + 30, wy + wh + 40, 0.42, t, { hh: 11, mm: 59, light: n });
  ctx.fillStyle = mix('#c09070', '#2a2050', n); ctx.fillRect(wx - ww / 2, wy + wh - 60, ww, 60);
  ctx.restore();
  line(ctx, [[wx, wy], [wx, wy + wh]], 10, '#f2e4c8'); line(ctx, [[wx - ww / 2, wy + wh * 0.45], [wx + ww / 2, wy + wh * 0.45]], 10, '#f2e4c8');
  for (const q of [-1, 1]) tone(ctx, blob([[wx + q * (ww / 2 + 40), wy - 40], [wx + q * (ww / 2 - 30), wy - 40], [wx + q * (ww / 2 + 10), wy + wh + 60], [wx + q * (ww / 2 + 70), wy + wh + 60]], 0.3), '#c0504a', '#9a3a36', 0, 0, 6);
  // libreria
  tone(ctx, rrect(700, 420, 330, 1080, 10), '#8a5a3c', '#6d4129', -10, 0, 6);
  const R = rng(13);
  for (let sh = 0; sh < 4; sh++) {
    const yy = 520 + sh * 250; tone(ctx, rrect(712, yy + 150, 306, 22, 4), '#6d4129', '#5a3220', 0, 0, 4);
    let xx = 726; while (xx < 990) { const bw = 26 + R() * 22, bh = 100 + R() * 46, c = ['#e05a4a', '#4a7ac9', '#f2c14e', '#5cae7a', '#a06ad0', '#e8e0c8'][Math.floor(R() * 6)]; tone(ctx, rrect(xx, yy + 150 - bh, bw, bh, 4), c, mix(c, '#000000', 0.25), 0, 0, 4); xx += bw + 4; }
  }
  // orologio a pendolo fermo sulle 11:59
  const cx = 560, cy = 640;
  tone(ctx, rrect(cx - 60, cy - 90, 120, 330, 18), '#7a4a2a', '#5a3218', 0, 0, 6);
  tone(ctx, circle(cx, cy - 20, 50), '#fff1c4', '#f3dc98', 0, 6, 5);
  line(ctx, [[cx, cy - 20], [cx - 5, cy - 56]], 6); line(ctx, [[cx, cy - 20], [cx - 2, cy - 62]], 4);
  flat(ctx, circle(cx, cy + 150, 22), GOLD, 4);
  // poltrona
  if (!o.noChair) {
    tone(ctx, rrect(-60, 1100, 420, 420, 80), '#4a7a6a', '#3a5f52', 16, 0, 7);
    tone(ctx, rrect(-90, 1290, 120, 240, 50), '#57887a', '#3a5f52', 0, 0, 6); tone(ctx, rrect(330, 1290, 120, 240, 50), '#57887a', '#3a5f52', 0, 0, 6);
    tone(ctx, rrect(0, 1330, 360, 140, 40), '#5f9282', '#447062', 0, -8, 6);
  }
  if (n > 0.3) glow(ctx, 540, 900, 900, 'rgba(255,190,110,0.25)', n);
}

// ---------------------------------------------------------------- finestra della cameretta di Leo con la torre (per room({windowFn}))
export function towerWindow(n = 1, o = {}) {
  return (c, wx, wy, ww, wh, t) => {
    c.fillStyle = vgrad(c, wy, wy + wh, [[0, mix('#9fd8ff', '#121848', n)], [0.7, mix('#ffe9c0', '#2c2a6a', n)], [1, mix('#ffd0a0', '#3a3a7a', n)]]); c.fillRect(wx - ww / 2, wy, ww, wh);
    const R = rng(4); if (n > 0.5) for (let i = 0; i < 16; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); c.fillStyle = `rgba(255,250,220,${(0.25 + tw * 0.5) * n})`; c.fill(circle(wx - ww / 2 + R() * ww, wy + R() * wh * 0.5, 3)); }
    if (n > 0.5) { c.fillStyle = '#fff4c8'; c.fill(circle(wx - 90, wy + 90, 30)); c.fillStyle = mix('#9fd8ff', '#121848', n); c.fill(circle(wx - 76, wy + 80, 26)); }
    clockTower(c, wx + 40, wy + wh + 30, 0.34, t, { hh: o.hh ?? 11, mm: o.mm ?? 59, light: o.light ?? n, tremble: o.tremble });
    c.fillStyle = mix('#c08a70', '#1a1640', n); c.fill(blob([[wx - 220, wy + wh], [wx - 180, wy + wh - 70], [wx - 60, wy + wh - 90], [wx + 220, wy + wh - 60], [wx + 220, wy + wh]], 0.2));
    if (o.glowAt) glow(c, wx + 40, wy + wh + 30 - 640 * 0.34, 90, 'rgba(255,220,120,0.9)', o.glowAt);
  };
}

// ---------------------------------------------------------------- quadrante della torre in primo piano
/** (cx,cy) centro, r raggio. o: { hh, mm, slot ('empty'|'heart'), glow, shake, light } */
export function towerFace(ctx, cx, cy, r, t, o = {}) {
  ctx.save(); ctx.translate(cx, cy);
  // pietra attorno
  ctx.fillStyle = '#b89f7e'; ctx.fillRect(-r * 2.4, -r * 2.4, r * 4.8, r * 4.8);
  const R = rng(21); for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(110,80,50,0.2)'; ctx.fill(rrect(-r * 2.4 + R() * r * 4.6, -r * 2.4 + R() * r * 4.6, 60 + R() * 70, 30, 8)); }
  tone(ctx, circle(0, 0, r * 1.2), '#8a5a3c', '#6d4129', 0, 0, 8);
  tone(ctx, circle(0, 0, r), '#fff1c4', '#f3dc98', 0, 14, 7);
  ctx.lineWidth = r * 0.06; ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, r * 0.93, 0, TAU); ctx.stroke();
  const NUM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.font = `${Math.round(r * 0.17)}px Luckiest`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5a3a22';
  NUM.forEach((s, i) => { const a = i / 12 * TAU; ctx.fillText(s, Math.sin(a) * r * 0.76, -Math.cos(a) * r * 0.76 + 2); });
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; line(ctx, [[Math.sin(a) * r * 0.9, -Math.cos(a) * r * 0.9], [Math.sin(a) * r * (i % 5 ? 0.87 : 0.84), -Math.cos(a) * r * (i % 5 ? 0.87 : 0.84)]], i % 5 ? 2 : 4, '#7a5a3a'); }
  const sh = (o.shake || 0) * Math.sin(t * 50) * 0.02;
  const mm = o.mm ?? 59, hh = o.hh ?? 11, mA = mm / 60 * TAU + sh, hA = ((hh % 12) + mm / 60) / 12 * TAU;
  // buco a forma di cuore al centro
  const slot = o.slot || 'empty';
  if (o.glow) glow(ctx, 0, 0, r * 0.9, 'rgba(255,214,90,0.9)', o.glow);
  if (slot === 'heart') goldHeart(ctx, 0, 0, r * 0.0034, t, { glow: o.glow || 0 });
  else { flat(ctx, heartP(0, 0, r * 0.34), '#2a1a22', 6); ctx.save(); ctx.globalAlpha = 0.6; flat(ctx, heartP(0, 6, r * 0.24), '#140a10', 0); ctx.restore(); }
  // lancette
  const hand = (a, L, w) => { ctx.save(); ctx.rotate(a); tone(ctx, blob([[-w * 0.5, r * 0.12], [w * 0.5, r * 0.12], [w * 0.35, -L * 0.8], [0, -L], [-w * 0.35, -L * 0.8]], 0.2), '#3b2530', '#2a1820', 0, 0, 4); ctx.restore(); };
  hand(hA, r * 0.52, r * 0.07); hand(mA, r * 0.8, r * 0.05);
  flat(ctx, circle(0, 0, r * 0.05), GOLD, 4);
  ctx.restore();
}

// ---------------------------------------------------------------- macchina fotografica antica su treppiede (piedi in x,y)
export function vintageCamera(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  for (const [a, b] of [[-150, 0], [150, 0], [30, 20]]) line(ctx, [[0, -420], [a, b]], 16, '#6d4129');
  for (const [a, b] of [[-150, 0], [150, 0], [30, 20]]) line(ctx, [[0, -420], [a, b]], 8, '#a0703f');
  tone(ctx, rrect(-150, -640, 240, 220, 16), '#8a5a3c', '#6d4129', -10, 0, 6);
  // soffietto
  for (let i = 0; i < 4; i++) tone(ctx, rrect(90 + i * 34, -620 + i * 12, 36, 180 - i * 24, 6), '#2a2230', '#1a1420', 0, 0, 4);
  tone(ctx, circle(240, -530, 52), '#c9a24a', '#a07a2a', 0, 0, 6); flat(ctx, circle(240, -530, 34), '#2a2a3a', 4);
  ctx.fillStyle = 'rgba(160,210,255,0.6)'; ctx.fill(ellipse(230, -540, 12, 8, -0.6));
  if (o.eye) { glow(ctx, 240, -530, 80, 'rgba(255,230,140,0.8)', o.eye); }
  // flash a padella in alto
  line(ctx, [[-40, -640], [-60, -740]], 8, '#5a5a6a');
  tone(ctx, blob([[-160, -760], [40, -760], [0, -720], [-120, -720]], 0.3), '#d8d8e0', '#a8a8b8', 0, 0, 5);
  const f = o.flash || 0;
  if (f > 0) { glow(ctx, -60, -760, 700, 'rgba(255,255,240,1)', f); glow(ctx, -60, -760, 200, 'rgba(255,255,255,1)', f); }
  ctx.restore();
}

// ---------------------------------------------------------------- dentro la torre: ingranaggi, travi, luce · o: { speed, dark, n }
export function towerInside(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#2a1a30'], [1, '#140a1c']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  glow(ctx, 540, 820, 1000, 'rgba(255,190,90,0.32)');
  const sp = o.speed ?? 0.5, a = t * sp;
  gear(ctx, 200, 520, 200, 16, a); gear(ctx, 560, 380, 120, 10, -a * 1.6 + 0.2, '#e8b04a', '#c08a2a'); gear(ctx, 900, 640, 170, 14, a * 1.15 + 0.1);
  gear(ctx, 380, 860, 110, 9, -a * 1.8); gear(ctx, 760, 1000, 130, 11, -a * 1.25 + 0.3, '#e8b04a', '#c08a2a');
  for (const xx of [60, 1020]) tone(ctx, rrect(xx - 34, Y0, 68, 1700, 6), '#5a3a28', '#432a1c', -8, 0, 6);
  tone(ctx, rrect(X0, 1180, X1 - X0, 56, 6), '#5a3a28', '#432a1c', 0, -8, 6);
  // pavimento di legno
  ctx.fillStyle = vgrad(ctx, 1500, Y1, [[0, '#5a3a28'], [1, '#2a1a14']]); ctx.fillRect(X0, 1500, X1 - X0, Y1 - 1500);
  for (let i = 0; i < 7; i++) line(ctx, [[X0, 1530 + i * i * 10 + i * 18], [X1, 1530 + i * i * 10 + i * 18]], 3, 'rgba(0,0,0,0.25)');
  // raggi di luce dalle fessure
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,220,150,0.06)'; ctx.beginPath(); ctx.moveTo(300 + i * 160, Y0); ctx.lineTo(380 + i * 160, Y0); ctx.lineTo(220 + i * 220, 1600); ctx.lineTo(80 + i * 220, 1600); ctx.closePath(); ctx.fill(); } ctx.restore();
  // polvere che brilla
  const R = rng(31); for (let i = 0; i < 24; i++) { const px = R() * 1080, py = (R() * 1600 + t * 20 * (0.5 + R())) % 1600; ctx.fillStyle = `rgba(255,230,170,${0.25 + 0.4 * Math.sin(t * 2 + i) ** 2})`; ctx.fill(circle(px, py, 3)); }
  if (o.dark) { ctx.fillStyle = `rgba(10,5,20,${o.dark})`; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
}

/** muro delle foto: bambini di epoche diverse, sempre lo stesso gatto · o: { t, hl (indice evidenziato con la luce), focus } */
export const WALL = [
  { kind: 'gio', year: '1925', x: 250, y: 560, r: -0.06 }, { kind: 'marta', year: '1875', x: 560, y: 470, r: 0.05 }, { kind: 'tommaso', year: '1825', x: 850, y: 590, r: -0.03 },
  { kind: 'nova', year: '1775', x: 380, y: 900, r: 0.07, cat: true }, { kind: 'bruno', year: '1975', x: 720, y: 930, r: -0.05 },
  { kind: 'gio', year: '1725', x: 160, y: 1180, r: 0.04 }, { kind: 'marta', year: '1675', x: 560, y: 1250, r: -0.06 }, { kind: 'tommaso', year: '1625', x: 920, y: 1220, r: 0.05 },
];
export function photoWall(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#4a3022'], [1, '#2a1a14']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  for (let i = -3; i < 16; i++) line(ctx, [[i * 90, Y0], [i * 90, Y1]], 4, 'rgba(0,0,0,0.25)');
  glow(ctx, 540, 860, 900, 'rgba(255,190,100,0.3)');
  // fili con le mollette
  for (const yy of [400, 760, 1080]) curve(ctx, X0, yy, 540, yy + 60, X1, yy, 4, '#c8b088');
  WALL.forEach((p, i) => {
    oldPhoto(ctx, p.x, p.y, 250, 300, p.r + Math.sin(t * 1.2 + i) * 0.015, photoScene(p.kind, { t }), { sepia: 1, cap: p.year });
    tone(ctx, rrect(p.x - 12, p.y - 170, 24, 46, 6), '#d8c49c', '#b8a07a', 0, 0, 4);
  });
  if (o.dark) { ctx.fillStyle = `rgba(10,5,20,${o.dark})`; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
}

// ---------------------------------------------------------------- Fiat 500 (ruote in x,y) · col, o: { flip, t, drive (rotazione ruote) }
export function car500(ctx, x, y, s, col = '#7fc8e8', o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.fillStyle = 'rgba(20,10,40,0.25)'; ctx.fill(ellipse(0, 0, 300, 26));
  const dark = mix(col, '#000000', 0.25);
  tone(ctx, blob([[-280, -40], [-290, -150], [-200, -200], [-120, -330], [120, -330], [210, -200], [290, -160], [285, -40]], 0.45), col, dark, -16, 0, 7);
  for (const [a, b] of [[-140, -10], [20, 150]]) flat(ctx, blob([[a, -200], [a + 20, -300], [b - 10, -300], [b, -200]], 0.2), '#cfeaff', 5);
  ctx.save(); ctx.globalAlpha = 0.5; line(ctx, [[-90, -290], [-120, -220]], 8, '#ffffff'); ctx.restore();
  line(ctx, [[-270, -110], [270, -110]], 6, mix(col, '#ffffff', 0.4));
  flat(ctx, circle(262, -150, 22), '#fff6c0', 4); flat(ctx, rrect(-296, -96, 40, 20, 8), '#e05a4a', 3);
  for (const wx of [-170, 170]) { flat(ctx, circle(wx, -30, 56), '#2a2230', 6); flat(ctx, circle(wx, -30, 26), '#d8d8e0', 4); const a = (o.drive || 0); line(ctx, [[wx + Math.cos(a) * 20, -30 + Math.sin(a) * 20], [wx - Math.cos(a) * 20, -30 - Math.sin(a) * 20]], 4, '#8a8a9a'); }
  ctx.restore();
}

/** la città nel 1975: piazza calda e un po' seppiata, Fiat 500, manifesti · o: { n, px, cars: [[x,y,s,col,flip]], towerX, noFountain, poster } */
export function town75(ctx, t, o = {}) {
  ctx.save();
  evenSky(ctx, t, o.n ?? 0.15, 1400, { moonX: 900, moonY: 260 });
  const px = o.px || 0;
  houses(ctx, t, o.n ?? 0.15, 1250, 0.7, 11, px * 90);
  houses(ctx, t, o.n ?? 0.15, 1400, 1.0, 29, px * 300 + 980, 1);
  // manifesti anni '70 sul muro a sinistra
  if (o.poster !== false) {
    ctx.save(); ctx.translate(-px * 300, 0);
    tone(ctx, rrect(40, 1110, 170, 230, 6), '#ffb347', '#e08a2a', 0, 0, 5); flat(ctx, circle(125, 1190, 50), '#e0484a', 4); ctx.font = '40px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#2a1640'; ctx.fillText('1975', 125, 1305);
    tone(ctx, rrect(230, 1150, 140, 190, 6), '#7fd0c0', '#5aa898', 0, 0, 5); for (let i = 0; i < 3; i++) flat(ctx, rrect(250, 1180 + i * 46, 100, 26, 6), ['#ffd34d', '#ff8fb1', '#ffffff'][i], 3);
    ctx.restore();
  }
  if (!o.noTower) clockTower(ctx, (o.towerX ?? 540) - px * 160, 1420, o.towerS ?? 1.0, t, { hh: o.hh ?? 6, mm: o.mm ?? 0, light: 0.6 });
  ctx.fillStyle = vgrad(ctx, 1380, Y1, [[0, '#d8b896'], [1, '#b8906c']]); ctx.fillRect(X0, 1380, X1 - X0, Y1 - 1380);
  ctx.save(); ctx.translate(-px * 600 % 120, 0);
  for (let j = 0; j < 12; j++) { const yy = 1410 + j * j * 7 + j * 26, h = 14 + j * 4; for (let i = -1; i < 22; i++) { const xx = X0 + i * (90 + j * 6) + (j % 2) * 45; ctx.fillStyle = 'rgba(60,30,40,0.12)'; ctx.fill(rrect(xx, yy, 70 + j * 5, h, h / 2)); } }
  ctx.restore();
  tone(ctx, rrect(X0, 1375, X1 - X0, 20, 0), '#e8d0b4', '#c9a888', 0, -6, 0);
  streetLamp(ctx, 60 - px * 500, 1440, 0.9, t, o.n ?? 0.15); streetLamp(ctx, 1040 - px * 500, 1440, 0.9, t, o.n ?? 0.15);
  if (!o.noFountain) fountain(ctx, (o.fountainX ?? 860) - px * 700, 1700, 0.8, t);
  for (const c of (o.cars || [])) car500(ctx, c[0] - px * 600, c[1], c[2], c[3], { flip: c[4], drive: c[5] || 0 });
  ctx.restore();
  // filtro d'epoca: caldo e leggermente seppiato
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,225,180,0.35)'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.restore();
}

// ---------------------------------------------------------------- tetti di notte con antenne · ridge = y della linea del tetto in primo piano
export function rooftops(ctx, t, o = {}) {
  const px = o.px || 0;
  ctx.fillStyle = vgrad(ctx, Y0, 1500, [[0, '#0e1240'], [0.6, '#2a2470'], [1, '#5a3a8a']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  const R = rng(61); for (let i = 0; i < 80; i++) { const x = X0 + R() * (X1 - X0), y = Y0 + R() * 1000, tw = 0.5 + 0.5 * Math.sin(t * (1 + R() * 3) + i); ctx.fillStyle = `rgba(255,250,230,${0.2 + 0.6 * tw})`; ctx.fill(circle(x, y, 2 + R() * 2)); }
  glow(ctx, 820, 330, 300, 'rgba(255,240,200,0.5)'); ctx.fillStyle = '#fff4c8'; ctx.fill(circle(820, 330, 80));
  if (o.tower !== false) clockTower(ctx, 300 - px * 100, 1300, 0.8, t, { hh: o.hh ?? 11, mm: o.mm ?? 50, light: 1 });
  houses(ctx, t, 0.9, 1250, 0.6, 71, px * 200);
  // tetti in primo piano: tegole a file
  ctx.save(); ctx.translate(-px * 500 % 400, 0);
  for (let k = -1; k < 5; k++) {
    const x0 = k * 400, ridge = o.ridge ?? 1360, top = ridge - 30 * ((k + 10) % 2);
    tone(ctx, blob([[x0 - 20, Y1], [x0 - 20, top + 120], [x0 + 200, top], [x0 + 420, top + 120], [x0 + 420, Y1]], 0.04), '#8a3a3a', '#6a2a2e', 0, 0, 6);
    ctx.save(); ctx.globalAlpha = 0.35; for (let r = 0; r < 8; r++) line(ctx, [[x0, top + 150 + r * 70], [x0 + 400, top + 150 + r * 70]], 4, '#3a1420'); ctx.restore();
    if (k % 2 === 0) { tone(ctx, rrect(x0 + 280, top - 40, 60, 120, 6), '#7a5a5a', '#5a3a3a', 0, 0, 5); line(ctx, [[x0 + 120, top + 40], [x0 + 120, top - 140]], 5, '#3b3550'); line(ctx, [[x0 + 70, top - 120], [x0 + 170, top - 120]], 5, '#3b3550'); line(ctx, [[x0 + 85, top - 90], [x0 + 155, top - 90]], 5, '#3b3550'); }
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(30,20,80,0.25)'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
}

// ---------------------------------------------------------------- vicolo di notte (prospettiva verso il fondo) · o: { lamp (0..1), stairs }
export function alley(ctx, t, o = {}) {
  ctx.fillStyle = '#1a1838'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.fillStyle = vgrad(ctx, Y0, 900, [[0, '#0e1240'], [1, '#3a2a70']]); ctx.fillRect(330, Y0, 420, 900);
  const R = rng(71); for (let i = 0; i < 20; i++) { ctx.fillStyle = 'rgba(255,250,230,0.6)'; ctx.fill(circle(340 + R() * 400, Y0 + R() * 700, 2)); }
  // muri laterali
  for (const q of [-1, 1]) {
    const a = q < 0 ? [[X0, Y0], [330, 300], [330, 1100], [X0, Y1]] : [[X1, Y0], [750, 300], [750, 1100], [X1, Y1]];
    tone(ctx, blob(a, 0), q < 0 ? '#c07a5a' : '#d8a060', q < 0 ? '#9a5a40' : '#b07a40', 0, 0, 6);
    ctx.fillStyle = 'rgba(20,10,50,0.45)'; ctx.fill(blob(a, 0));
    for (let i = 0; i < 4; i++) { const yy = 420 + i * 200, xx = q < 0 ? 200 - i * 10 : 880 + i * 10; const lit = (i + (q > 0)) % 2; tone(ctx, rrect(xx - 50, yy, 100, 130, 8), lit ? '#ffd98a' : '#3a3a6a', lit ? '#f0b860' : '#2a2a50', 0, 0, 4); if (lit) glow(ctx, xx, yy + 60, 120, 'rgba(255,200,110,0.4)'); }
  }
  // panni stesi
  curve(ctx, 330, 520, 540, 600, 750, 520, 3, '#d8d0c8');
  for (let i = 0; i < 4; i++) { const xx = 390 + i * 100, yy = 556 + Math.sin(i) * 8; flat(ctx, rrect(xx, yy, 60, 80 + (i % 2) * 20, 6), ['#ff8fb1', '#7fd0ff', '#ffd34d', '#ffffff'][i], 4); }
  // selciato in prospettiva
  ctx.fillStyle = vgrad(ctx, 1100, Y1, [[0, '#4a3a6a'], [1, '#2a2048']]); ctx.beginPath(); ctx.moveTo(330, 1100); ctx.lineTo(750, 1100); ctx.lineTo(X1, Y1); ctx.lineTo(X0, Y1); ctx.closePath(); ctx.fill();
  for (let j = 0; j < 9; j++) { const yy = 1110 + j * j * 12 + j * 20; line(ctx, [[540 - (210 + (yy - 1100) * 0.8), yy], [540 + 210 + (yy - 1100) * 0.8, yy]], 3, 'rgba(0,0,0,0.25)'); }
  if (o.stairs) for (let s = 0; s < 6; s++) { const yy = 1100 + s * 40, w = 420 + s * 60; tone(ctx, rrect(540 - w / 2, yy, w, 40, 4), '#8a7aa0', '#6a5a80', 0, -6, 4); }
  // bidoni
  for (const [bx, by, bs] of [[200, 1640, 1], [880, 1560, 0.85]]) { tone(ctx, rrect(bx - 80 * bs, by - 190 * bs, 160 * bs, 190 * bs, 14), '#6a8a9a', '#4a6a7a', -8, 0, 6); tone(ctx, rrect(bx - 92 * bs, by - 210 * bs, 184 * bs, 30 * bs, 12), '#7a9aaa', '#5a7a8a', 0, 0, 5); }
  if (o.lamp) streetLamp(ctx, 540, 1150, 0.7, t, 1);
}

// ---------------------------------------------------------------- scale a chiocciola della torre (vista laterale che sale) · o: { up (scorrimento), light }
export function towerStairs(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#3a2a40'], [1, '#1a1222']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  const up = o.up || 0;
  // pietre del muro
  const R = rng(81); ctx.save(); ctx.translate(0, up % 220);
  for (let r = -2; r < 12; r++) for (let c = -1; c < 7; c++) { const x = c * 200 + (r % 2) * 100, y = r * 110 + Y0; tone(ctx, rrect(x + 6, y + 6, 188, 98, 12), '#5a4a5a', '#4a3a4a', 0, -6, 4); }
  ctx.restore();
  // finestrella con la luna
  const wy = ((300 + up * 0.6) % 2400) - 300;
  ctx.fillStyle = '#141a4a'; ctx.fill(rrect(760, wy, 140, 220, 70)); ctx.fillStyle = '#fff4c8'; ctx.fill(circle(830, wy + 80, 26)); flat(ctx, rrect(760, wy, 140, 220, 70), 'rgba(0,0,0,0)', 8);
  // gradini in diagonale
  ctx.save(); ctx.translate(0, up % 120);
  for (let s = -3; s < 22; s++) { const x = -200 + s * 80, y = 2050 - s * 120; tone(ctx, rrect(x, y, 260, 44, 6), '#9a8aa0', '#7a6a80', 0, -8, 5); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x, y + 44, 260, 76); }
  ctx.restore();
  glow(ctx, 540, 400, 700, 'rgba(255,200,120,0.25)', o.light ?? 1);
}

// ---------------------------------------------------------------- giardino al tramonto del 1975 (siepe, erba, casetta) · o: { n }
export function garden75(ctx, t, o = {}) {
  const n = o.n ?? 0.4;
  ctx.fillStyle = vgrad(ctx, Y0, 1300, [[0, mix('#ff9a6a', '#2a2470', n)], [1, mix('#ffd8a0', '#6a4a8a', n)]]); ctx.fillRect(X0, Y0, X1 - X0, 1400 - Y0);
  glow(ctx, 860, 900, 600, 'rgba(255,190,110,0.6)', 1 - n * 0.6);
  // casa del nonno sullo sfondo
  tone(ctx, rrect(60, 650, 520, 600, 10), mix('#f2c88a', '#5a4a7a', n * 0.6), mix('#d8a868', '#3a3060', n * 0.6), -14, 0, 6);
  flat(ctx, blob([[30, 660], [320, 470], [610, 660]], 0.05), mix('#c4523c', '#5a3058', n * 0.5), 6);
  for (const wx of [140, 400]) { tone(ctx, rrect(wx, 760, 110, 130, 8), '#ffd98a', '#f0b860', 0, 0, 4); glow(ctx, wx + 55, 820, 120, 'rgba(255,200,110,0.5)', n); }
  tone(ctx, rrect(270, 1000, 110, 250, 8), '#8a5a3c', '#6d4129', 0, 0, 5);
  // siepe
  for (let i = 0; i < 8; i++) tone(ctx, fluffy(X0 + 40 + i * 170, 1290, 120, 90, 9, 0.12, i), mix('#4a9a5a', '#2a4a50', n * 0.6), mix('#357a46', '#1a3040', n * 0.6), 0, -10, 5);
  ctx.fillStyle = vgrad(ctx, 1300, Y1, [[0, mix('#6abf5a', '#2a5a4a', n * 0.6)], [1, mix('#4a9a44', '#1a3a34', n * 0.6)]]); ctx.fillRect(X0, 1300, X1 - X0, Y1 - 1300);
  const R = rng(91); for (let i = 0; i < 60; i++) { const x = X0 + R() * (X1 - X0), y = 1320 + R() * 600; line(ctx, [[x, y], [x + 4, y - 22]], 3, 'rgba(30,70,30,0.4)'); }
  for (let i = 0; i < 7; i++) { const x = X0 + R() * (X1 - X0), y = 1400 + R() * 500; flat(ctx, circle(x, y, 9), ['#ffffff', '#ffd34d', '#ff8fb1'][i % 3], 3); }
}

// ---------------------------------------------------------------- effetti
/** mano di Leo (manica gialla) che diventa trasparente · fade 0..1 */
export function fadingHand(ctx, x, y, s, t, fade = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, rrect(-120, 120, 240, 400, 60), '#ffc93a', '#f09e26', 0, 0, 7);
  ctx.globalAlpha = 1 - fade * 0.8;
  const hand = blob([[-100, 140], [-110, 0], [-150, -120], [-120, -140], [-70, -40], [-80, -220], [-40, -230], [-20, -80], [-10, -250], [30, -250], [30, -80], [60, -230], [100, -220], [80, -60], [110, -150], [140, -130], [110, 10], [100, 140]], 0.4);
  tone(ctx, hand, '#ffd9bd', '#efb08f', 10, 0, 7);
  ctx.globalAlpha = 1;
  if (fade > 0) {
    ctx.save(); ctx.setLineDash([16, 14]); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(190,230,255,${fade})`; ctx.stroke(hand); ctx.restore();
    const R = rng(3); for (let i = 0; i < 14; i++) { const k = (t * 0.7 + R()) % 1; sparkle(ctx, -120 + R() * 240, -200 + R() * 300 - k * 200, 10 + R() * 12, '#cfefff', fade * Math.sin(k * Math.PI)); }
  }
  ctx.restore();
}
/** Fuffi fatto di luce (episodio 4) */
export function lightCat(ctx, x, y, s, t, k = 1, o = {}) {
  glow(ctx, x, y - 200 * s, 520 * s, 'rgba(255,250,210,0.9)', k);
  ctx.save(); ctx.globalAlpha = k;
  drawCat(ctx, x, y, s, { ...fuffiP(t, 0, o), pal: { fur: '#fffbe6', furS: '#ffeaa0', light: '#ffffff', eye: '#86dd5c' } });
  ctx.restore();
  const R = rng(17); for (let i = 0; i < 18; i++) { const a = R() * TAU, d = (120 + R() * 260) * s, ph = (t * 0.6 + R()) % 1; sparkle(ctx, x + Math.cos(a) * d, y - 200 * s + Math.sin(a) * d - ph * 160 * s, (10 + R() * 14), '#fff6c0', k * Math.sin(ph * Math.PI)); }
}
/** ombra che corre sui tetti con qualcosa che brilla in bocca */
export function shadowRunner(ctx, x, y, s, t, o = {}) {
  drawCat(ctx, x, y, s, { t, run: t * 2.2, flip: o.flip, pal: { fur: '#16122a', furS: '#0e0a1e', eye: '#9cff70', nose: '#16122a', light: '#16122a' } });
  const f = o.flip ? -1 : 1, hop = -Math.abs(Math.sin(t * 2.2 * TAU)) * 30;
  const gx = x + f * 186 * s, gy = y + (hop - 104) * s;
  glow(ctx, gx, gy, 90 * s * 2, 'rgba(255,214,90,0.9)', 0.9); goldHeart(ctx, gx, gy, 0.18 * s * 2, t, {});
}

// ---------------------------------------------------------------- HUD della serie: contatore INDIZI + badge episodio
export function makeSeriesHUD(E, o) {
  const { seg, pulse, txt } = E;
  const CL = o.clues || [];
  return (ctx, t) => {
    const c = CL.filter(a => t >= a).length, n = (o.base || 0) + c, last = CL[c - 1] ?? -9, pop = pulse(t, last, 0.45);
    ctx.save(); ctx.translate(856, 300); const s = 1 + pop * 0.18; ctx.scale(s, s);
    if (pop > 0) glow(ctx, 0, 0, 230, 'rgba(255,214,90,0.8)', pop);
    flat(ctx, rrect(-150 + 4, -46 + 7, 300, 92, 26), 'rgba(0,0,0,0.35)', 0);
    flat(ctx, rrect(-150, -46, 300, 92, 26), 'rgba(22,12,42,0.92)', 4, n ? 'rgba(255,214,90,0.8)' : 'rgba(255,255,255,0.3)');
    // lente d'ingrandimento
    ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-108, -6, 18, 0, TAU); ctx.stroke(); line(ctx, [[-95, 7], [-80, 24]], 8, '#ffffff');
    ctx.font = '700 32px Fredoka'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.fillText('INDIZI', -74, 11);
    ctx.font = '800 64px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = n ? '#ffd84a' : '#ffffff'; ctx.fillText(String(n), 88, 24);
    ctx.restore();
    if (pop > 0) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + last; sparkle(ctx, 944 + Math.cos(a) * 70 * (1 - pop * 0.3), 300 + Math.sin(a) * 56, 18, '#ffe27a', pop); }
    // badge episodio sotto
    ctx.save(); ctx.translate(856, 392);
    flat(ctx, rrect(-118, -26, 236, 52, 26), 'rgba(22,12,42,0.75)', 0);
    ctx.font = '700 30px Fredoka'; ctx.textAlign = 'center'; ctx.fillStyle = '#9fe0ff'; ctx.fillText(`EPISODIO ${o.ep}/5`, 0, 11);
    ctx.restore();
  };
}

/**
 * schermata finale sopra l'ultima inquadratura: "CONTINUA…", prossimo episodio, domanda, invito a cercare l'indizio.
 * o: { t0, ep, next (testo), q (domanda), fin (episodio 5) }
 */
export function endCard(ctx, gt, E, o) {
  const { seg, txt, screen } = E;
  screen(ctx, () => {
    const a = smooth(seg(gt, o.t0, o.t0 + 0.5));
    ctx.fillStyle = `rgba(12,6,28,${0.55 * a})`; ctx.fillRect(0, 0, 1080, 1920);
    const k1 = easeBack(seg(gt, o.t0 + 0.1, o.t0 + 0.5));
    if (k1 > 0) txt(ctx, o.fin ? 'FINE…?' : 'CONTINUA…', 540, 560, { size: 128, fill: '#ffffff', sc: k1, lw: 18, rot: -0.04 });
    const k2 = easeBack(seg(gt, o.t0 + 0.45, o.t0 + 0.85));
    if (k2 > 0) {
      ctx.save(); ctx.translate(540, 760); ctx.scale(k2, k2);
      glow(ctx, 0, 0, 320, 'rgba(255,214,90,0.5)', 0.6);
      flat(ctx, rrect(-330, -70, 660, 140, 70), 'rgba(22,12,42,0.95)', 7, '#ffd84a');
      txt(ctx, o.fin ? 'LA SERIE COMPLETA: 5/5' : `EPISODIO ${o.ep + 1}/5`, 0, 26, { size: o.fin ? 58 : 76, fill: '#ffd84a', lw: 0, shadow: false });
      ctx.restore();
      txt(ctx, o.next, 540, 900, { size: 50, font: 'Fredoka', weight: 700, lw: 10, a: k2 > 0.6 ? 1 : 0, fill: '#ffffff' });
    }
    const k3 = smooth(seg(gt, o.t0 + 1.1, o.t0 + 1.5));
    if (k3 > 0) {
      ctx.save(); ctx.translate(540, 1460); ctx.scale(0.9 + 0.1 * k3, 0.9 + 0.1 * k3); ctx.globalAlpha = k3;
      flat(ctx, rrect(-460, -90, 920, 180, 44), 'rgba(22,12,42,0.92)', 6, '#ffffff');
      txt(ctx, o.q, 0, -12, { size: 52, font: 'Fredoka', weight: 700, lw: 0, shadow: false });
      txt(ctx, 'SCRIVILO NEI COMMENTI', 0, 60, { size: 54, fill: '#ffd84a', lw: 0, shadow: false });
      ctx.restore();
    }
    const h = seg(gt, o.t0 + 1.8, o.t0 + 2.1) * (0.6 + 0.4 * Math.round((Math.sin(gt * 6) + 1) / 2));
    if (h > 0) txt(ctx, o.hint || 'C\u2019è un indizio nascosto: l\u2019hai visto?', 540, 1690, { size: 40, font: 'Fredoka', weight: 700, lw: 8, a: h, fill: '#ffe9a8' });
  });
}
