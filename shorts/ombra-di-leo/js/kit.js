// Personaggi: ZOE, TOMMASO, BRICIOLA. Disegnati in coordinate locali (origine = punto tra i piedi, y verso l'alto negativo).
// Altezza bambini ~ 800 unità a scala 1. Ogni personaggio ha 5-6 colori + ombra a due toni.
import { OUT, TAU, tone, flat, ellipse, circle, rrect, blob, fluffy, limb, line, curve, clamp, lerp, noise1 } from './draw.js';

export const PAL0 = {
  zoe: { skin: '#ffd2ad', skinS: '#f0ad84', hair: '#7b4a2c', hairS: '#5a321c', hood: '#ffcb3d', hoodS: '#f0a22b', bag: '#9a62e0', bagS: '#7341bb', jeans: '#4f63a8', jeansS: '#3c4b85', shoe: '#ffffff', shoeS: '#d9d4e6', iris: '#6b3b1f' },
  tom: { skin: '#e9b48a', skinS: '#cf8f63', hair: '#3e2a20', hairS: '#2a1b14', cap: '#3d8bff', capS: '#2667d1', tee: '#56c48c', teeS: '#3b9d6b', shorts: '#d9b06c', shortsS: '#b58b4b', shoe: '#ffffff', shoeS: '#d9d4e6', iris: '#3b2a1e', glass: '#2b2f4a' },
  dog: { fur: '#e3a35f', furS: '#c27e3c', light: '#fbe3bf', lightS: '#efc896', nose: '#3b2530', collar: '#ff5d6c', tag: '#ffd34d', tongue: '#ff8ea4' },
};
const BLUSH = 'rgba(255,120,130,0.35)';

/** 2-bone IK: spalla S, mano target T, lunghezze l1 l2, gomito verso `side` (+1/-1). */
function ik(sx, sy, tx, ty, l1, l2, side) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
  const maxd = l1 + l2 - 0.5; if (d > maxd) { tx = sx + dx / d * maxd; ty = sy + dy / d * maxd; dx = tx - sx; dy = ty - sy; d = maxd; }
  const a = Math.atan2(dy, dx), cosb = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), b = Math.acos(cosb);
  const ea = a + side * b;
  return { ex: sx + Math.cos(ea) * l1, ey: sy + Math.sin(ea) * l1, hx: tx, hy: ty };
}

// ---------------------------------------------------------------- volto (comune ai due bambini)
/** f: { blink, look:[x,y], expr, mouth (0..1), turn (-1..1) }  cx,cy = centro testa, r = raggio testa */
export function face(ctx, cx, cy, r, f, pal, opts = {}) {
  const turn = f.turn || 0, ox = turn * r * 0.22, expr = f.expr || 'neutral';
  const ex = r * 0.36, ey = cy + r * 0.12 + (opts.eyeY || 0), eRx = r * 0.21, eRy = r * 0.27;
  const blink = clamp(f.blink || 0);
  const shockK = expr === 'shock' ? 1 : 0;
  // guance
  ctx.fillStyle = BLUSH;
  ctx.fill(ellipse(cx + ox - r * 0.58, cy + r * 0.42, r * 0.15, r * 0.09));
  ctx.fill(ellipse(cx + ox + r * 0.58, cy + r * 0.42, r * 0.15, r * 0.09));
  for (const s of [-1, 1]) {
    const k = 1 + s * turn * 0.12;                    // occhio lontano un po' più stretto
    const x = cx + ox + s * ex * (1 - Math.abs(turn) * 0.1), y = ey;
    const rx = eRx * k * (1 + shockK * 0.08), ry = eRy * (1 + shockK * 0.12);
    if (blink > 0.85) {                              // palpebra chiusa: archetto
      curve(ctx, x - rx, y + ry * 0.1, x, y + ry * 0.55, x + rx, y + ry * 0.1, r * 0.045);
    } else {
      const ryb = ry * (1 - blink);
      const eye = ellipse(x, y + (ry - ryb) * 0.6, rx, ryb);
      ctx.fillStyle = '#fff'; ctx.fill(eye);
      ctx.save(); ctx.clip(eye);
      const lx = (f.look ? f.look[0] : 0) * rx * 0.38 + turn * rx * 0.2, ly = (f.look ? f.look[1] : 0) * ry * 0.3;
      const ir = rx * (shockK ? 0.62 : 0.78);
      ctx.fillStyle = pal.iris; ctx.fill(circle(x + lx, y + ly + ry * 0.08, ir));
      ctx.fillStyle = '#1e1218'; ctx.fill(circle(x + lx, y + ly + ry * 0.08, ir * 0.55));
      ctx.fillStyle = '#fff'; ctx.fill(circle(x + lx - ir * 0.32, y + ly - ir * 0.25, ir * 0.32));
      ctx.fill(circle(x + lx + ir * 0.35, y + ly + ir * 0.38, ir * 0.14));
      // palpebra superiore (ombra in alto) quando preoccupata
      if (expr === 'worry' || expr === 'determined') { ctx.fillStyle = pal.skinS; ctx.fill(ellipse(x, y - ry * 1.15, rx * 1.3, ry * 0.55, s * (expr === 'worry' ? -0.25 : 0.25))); }
      ctx.restore();
      ctx.lineWidth = r * 0.04; ctx.strokeStyle = OUT; ctx.stroke(eye);
      // ciglia (2 trattini esterni)
      if (!opts.noLash) { line(ctx, [[x + s * rx * 0.85, y - ryb * 0.55], [x + s * rx * 1.18, y - ryb * 0.8]], r * 0.035); }
    }
    // sopracciglio
    const by = y - eRy - r * 0.1 - shockK * r * 0.08;
    let kb = 0;
    if (expr === 'worry') kb = -0.7; else if (expr === 'determined') kb = 0.75; else if (expr === 'happy') kb = -0.15;
    const w = rx * 0.95, xi = x - s * w, xo = x + s * w;
    const yi = by + kb * w * 0.5, yo = by - kb * w * 0.15;
    curve(ctx, xi, yi, x, by - r * 0.07, xo, yo, r * 0.055, opts.browCol || OUT);
  }
  if (f.tears) {
    for (const s of [-1, 1]) {
      const x = cx + ox + s * ex, y = ey;
      ctx.save(); ctx.globalAlpha = f.tears;
      ctx.fillStyle = 'rgba(160,220,255,0.55)'; ctx.fill(ellipse(x, y + eRy * 0.75, eRx * 0.9, eRy * 0.22));
      const dy = ((f.t || 0) * 0.6 + (s > 0 ? 0.5 : 0)) % 1;
      const tx = x + s * eRx * 0.7, ty = y + eRy * 0.9 + dy * r * 0.35;
      const d = new Path2D(); d.moveTo(tx, ty - 16); d.quadraticCurveTo(tx + 11, ty + 2, tx, ty + 10); d.quadraticCurveTo(tx - 11, ty + 2, tx, ty - 16);
      ctx.globalAlpha = f.tears * (1 - dy); ctx.fillStyle = '#9fdcff'; ctx.fill(d); ctx.lineWidth = 3; ctx.strokeStyle = '#4a8fc0'; ctx.stroke(d);
      ctx.restore();
    }
  }
  // naso
  curve(ctx, cx + ox * 1.3 - r * 0.05, cy + r * 0.38, cx + ox * 1.3, cy + r * 0.45, cx + ox * 1.3 + r * 0.05, cy + r * 0.38, r * 0.035, pal.skinS === '#cf8f63' ? '#9b5f3a' : '#c27a55');
  // bocca
  const mx = cx + ox * 1.25, my = cy + r * 0.62, m = clamp(f.mouth || 0);
  if (expr === 'shock' && m < 0.2) {
    const p = ellipse(mx, my + r * 0.02, r * 0.08, r * 0.1); flat(ctx, p, '#7a2a3a', r * 0.035);
  } else if (m > 0.06) {
    const w = r * (expr === 'shock' ? 0.13 : 0.2) * (0.8 + m * 0.3), h = r * (0.07 + m * 0.2) * (expr === 'shock' ? 1.3 : 1);
    const p = new Path2D();
    if (expr === 'worry') { p.ellipse(mx, my + h * 0.3, w * 0.8, h * 0.8, 0, 0, TAU); }
    else { p.moveTo(mx - w, my - h * 0.15); p.quadraticCurveTo(mx, my - h * 0.35, mx + w, my - h * 0.15); p.quadraticCurveTo(mx + w * 0.9, my + h * 1.1, mx, my + h * 1.1); p.quadraticCurveTo(mx - w * 0.9, my + h * 1.1, mx - w, my - h * 0.15); p.closePath(); }
    ctx.fillStyle = '#7a2a3a'; ctx.fill(p);
    ctx.save(); ctx.clip(p); ctx.fillStyle = '#ff8b9a'; ctx.fill(ellipse(mx, my + h * 1.15, w * 0.7, h * 0.55));
    if (m > 0.35 && expr !== 'worry') { ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - h * 0.5, w * 2, h * 0.38); }
    ctx.restore();
    ctx.lineWidth = r * 0.035; ctx.strokeStyle = OUT; ctx.stroke(p);
  } else {
    if (expr === 'worry') curve(ctx, mx - r * 0.12, my + r * 0.05, mx, my - r * 0.04, mx + r * 0.12, my + r * 0.05, r * 0.04);
    else if (expr === 'determined') curve(ctx, mx - r * 0.12, my + r * 0.01, mx, my + r * 0.04, mx + r * 0.13, my - r * 0.03, r * 0.04);
    else curve(ctx, mx - r * 0.15, my - r * 0.02, mx, my + r * 0.12, mx + r * 0.15, my - r * 0.02, r * 0.04);
  }
}

// ---------------------------------------------------------------- corpo comune
/** p: { t, breathe, walk (fase, NaN=fermo), hands:[[x,y],[x,y]] (coord. locali), lean, headTilt, bounce } */
export function legsAndShoes(ctx, P, p, hipY, colPants, colPantsS, shorts) {
  const walk = p.walk;
  for (const s of [-1, 1]) {
    let lift = 0, fx = s * 52;
    if (walk !== undefined && !Number.isNaN(walk)) { const ph = walk * TAU + (s > 0 ? Math.PI : 0); lift = Math.max(0, Math.sin(ph)) * 38; fx += Math.cos(ph) * 8; }
    const hx = s * 46, hy = hipY;
    const fy = -38 - lift;
    if (shorts) {
      tone(ctx, limb(hx, hy + 40, fx, fy, 44), P.skin, P.skinS, s * 6, 0, 6);
      // calzino
      flat(ctx, rrect(fx - 22, fy - 50, 44, 46, 10), '#ffffff', 5);
    } else {
      tone(ctx, limb(hx, hy, fx, fy, 60), colPants, colPantsS, s * 8, 0, 6);
    }
    // scarpa
    const sh = blob([[fx - 34 + s * 6, fy + 2], [fx + 30 + s * 12, fy - 2], [fx + 40 + s * 12, fy + 28], [fx - 38 + s * 6, fy + 32]], 0.6);
    tone(ctx, sh, P.shoe, P.shoeS, 0, -8, 6);
    flat(ctx, rrect(fx - 38 + s * 6, fy + 24, 78, 12, 6), P.stripe || (shorts ? P.cap : '#ff6b6b'), 0);
    ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(sh);
  }
}
export function arms(ctx, P, p, shY, shX, sleeve, sleeveS, short, back) {
  const out = [];
  for (const s of [-1, 1]) {
    const tgt = (p.hands && p.hands[s < 0 ? 0 : 1]) || [s * 150, -172 + Math.sin((p.t || 0) * 2.1 + s) * 4];
    const sx = s * shX, sy = shY;
    const k = ik(sx, sy, tgt[0], tgt[1], 112, 108, s > 0 ? -1 : 1);
    out.push({ s, sx, sy, ...k });
  }
  return () => {
    for (const a of out) {
      // braccio "a spaghetto": un'unica linea morbida spalla-gomito-mano con contorno e ombra sul lato esterno
      const w = short ? 44 : 56;
      const pts = [[a.sx, a.sy], [a.ex, a.ey], [a.hx, a.hy]];
      const pth = new Path2D(); pth.moveTo(a.sx, a.sy); pth.quadraticCurveTo(a.ex, a.ey, a.hx, a.hy);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = w + 12; ctx.strokeStyle = OUT; ctx.stroke(pth);
      ctx.lineWidth = w; ctx.strokeStyle = short ? P.skin : sleeve; ctx.stroke(pth);
      ctx.save(); ctx.translate(a.s * w * 0.27, w * 0.08); ctx.lineWidth = w * 0.46; ctx.strokeStyle = short ? P.skinS : sleeveS; ctx.stroke(pth); ctx.restore();
      if (short) tone(ctx, ellipse(a.sx + a.s * 2, a.sy + 16, 36, 40), sleeve, sleeveS, a.s * 8, 0, 6);
      else {
        // polsino
        const dx = a.hx - a.ex, dy = a.hy - a.ey, L = Math.hypot(dx, dy) || 1;
        tone(ctx, limb(a.hx - dx / L * 26, a.hy - dy / L * 26, a.hx - dx / L * 12, a.hy - dy / L * 12, w + 6), sleeve, sleeveS, 0, 4, 5);
        if (p.tornCuff && a.s > 0) {     // polsino sinistro strappato con una macchia di cioccolato (l'altro Leo)
          const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, cx = a.hx - ux * 14, cy = a.hy - uy * 14, hw = (w + 6) / 2;
          const z = new Path2D(); z.moveTo(cx + nx * hw, cy + ny * hw);
          for (let i = 1; i <= 6; i++) { const k = 1 - i / 3; const d = i % 2 ? 13 : 2; z.lineTo(cx + nx * hw * k + ux * d, cy + ny * hw * k + uy * d); }
          z.lineTo(cx - nx * hw - ux * 4, cy - ny * hw - uy * 4); z.lineTo(cx - nx * hw + ux * 16, cy - ny * hw + uy * 16); z.lineTo(cx + nx * hw + ux * 16, cy + ny * hw + uy * 16); z.closePath();
          ctx.fillStyle = sleeveS; ctx.fill(z); ctx.lineWidth = 3.5; ctx.strokeStyle = OUT; ctx.stroke(z);
          line(ctx, [[cx - nx * hw * 0.2 + ux * 6, cy - ny * hw * 0.2 + uy * 6], [cx - nx * hw * 0.35 + ux * 26, cy - ny * hw * 0.35 + uy * 26]], 3, OUT);   // filo che pende
          // strappo a V sul bordo esterno del polsino + filo che sporge di lato (visibile anche oltre la mano)
          const ox = a.hx - ux * 20 + nx * hw * a.s, oy = a.hy - uy * 20 + ny * hw * a.s, sd = a.s;
          const v = new Path2D(); v.moveTo(ox - ux * 10, oy - uy * 10); v.lineTo(ox - nx * sd * 14 + ux * 1, oy - ny * sd * 14 + uy * 1); v.lineTo(ox + ux * 10, oy + uy * 10); v.closePath();
          ctx.fillStyle = '#7a4a10'; ctx.fill(v); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(v);
          ctx.lineCap = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.moveTo(ox + ux * 4, oy + uy * 4); ctx.quadraticCurveTo(ox + nx * sd * 14 + ux * 14, oy + ny * sd * 14 + uy * 14, ox + nx * sd * 8 + ux * 30, oy + ny * sd * 8 + uy * 30); ctx.stroke();
          const sx = a.hx - ux * 36 - nx * hw * 0.15 * a.s, sy = a.hy - uy * 36 - ny * hw * 0.15 * a.s;
          ctx.fillStyle = '#6b3a1e'; ctx.fill(blob([[sx - 12, sy - 4], [sx - 2, sy - 12], [sx + 12, sy - 6], [sx + 9, sy + 8], [sx - 6, sy + 10]], 0.7)); ctx.fill(circle(sx + 15, sy + 9, 3.5));
        }
      }
      if (!a.hide) tone(ctx, circle(a.hx, a.hy, 30), P.skin, P.skinS, a.s * 5, 4, 6);
      if (a.prop) a.prop(ctx, a);
    }
  };
}

