// Kit condiviso dei personaggi: volto anime (occhi grandi, ciglia spesse), braccia IK, gambe.
// Coordinate locali: origin = punto tra i piedi, y verso l'alto NEGATIVO. Altezza adulto ~800 unità a scala 1.
import { OUT, TAU, tone, flat, ellipse, circle, rrect, blob, limb, line, curve, clamp, lerp } from './draw.js';

const BLUSH = 'rgba(255,110,120,0.32)';

/** 2-bone IK: spalla S, mano target T, lunghezze l1 l2, gomito verso `side` (+1/-1). */
export function ik(sx, sy, tx, ty, l1, l2, side) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
  const maxd = l1 + l2 - 0.5; if (d > maxd) { tx = sx + dx / d * maxd; ty = sy + dy / d * maxd; dx = tx - sx; dy = ty - sy; d = maxd; }
  const a = Math.atan2(dy, dx), cosb = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), b = Math.acos(cosb);
  const ea = a + side * b;
  return { ex: sx + Math.cos(ea) * l1, ey: sy + Math.sin(ea) * l1, hx: tx, hy: ty };
}

/**
 * Volto anime. f: { blink (0..1), look:[x,y], expr, mouth (0..1), turn (-1..1), blush }
 * expr: neutral happy smile worry determined shock sad smirk angry awe
 * pal: { skin, skinS, iris, lash }   cx,cy = centro testa, r = raggio testa.
 */
export function face(ctx, cx, cy, r, f, pal, opts = {}) {
  const turn = f.turn || 0, ox = turn * r * 0.22, expr = f.expr || 'neutral';
  const ex = r * 0.36, ey = cy + r * 0.10, eRx = r * (opts.bigEyes ? 0.24 : 0.21), eRy = r * (opts.bigEyes ? 0.32 : 0.27);
  const blink = clamp(f.blink || 0);
  const shockK = expr === 'shock' ? 1 : 0;
  const aweK = expr === 'awe' ? 1 : 0;
  if (f.blush) {
    ctx.fillStyle = BLUSH;
    ctx.fill(ellipse(cx + ox - r * 0.58, cy + r * 0.40, r * 0.16, r * 0.09));
    ctx.fill(ellipse(cx + ox + r * 0.58, cy + r * 0.40, r * 0.16, r * 0.09));
  }
  for (const s of [-1, 1]) {
    const k = 1 + s * turn * 0.12;
    const x = cx + ox + s * ex * (1 - Math.abs(turn) * 0.1), y = ey;
    const rx = eRx * k * (1 + shockK * 0.10), ry = eRy * (1 + shockK * 0.14) * (1 + aweK * 0.08);
    if (blink > 0.85 || expr === 'closedhappy') {                       // palpebra chiusa: archetto
      curve(ctx, x - rx, y + ry * 0.15, x, y + ry * (expr === 'closedhappy' ? -0.35 : 0.5), x + rx, y + ry * 0.15, r * 0.05);
    } else {
      const ryb = ry * (1 - blink);
      const eye = ellipse(x, y + (ry - ryb) * 0.6, rx, ryb);
      ctx.fillStyle = '#fff'; ctx.fill(eye);
      ctx.save(); ctx.clip(eye);
      const lx = (f.look ? f.look[0] : 0) * rx * 0.38 + turn * rx * 0.2, ly = (f.look ? f.look[1] : 0) * ry * 0.3;
      const ir = rx * (shockK ? 0.58 : aweK ? 0.95 : 0.86);
      // iride conalone chiaro in basso (stile anime)
      ctx.fillStyle = pal.iris; ctx.fill(circle(x + lx, y + ly + ry * 0.06, ir));
      ctx.fillStyle = pal.irisHi || '#fff'; ctx.globalAlpha = 0.45; ctx.fill(circle(x + lx, y + ly + ry * 0.06 + ir * 0.42, ir * 0.8)); ctx.globalAlpha = 1;
      ctx.fillStyle = '#1e1218'; ctx.fill(circle(x + lx, y + ly + ry * 0.06, ir * 0.5));
      ctx.fillStyle = '#fff'; ctx.fill(circle(x + lx - ir * 0.34, y + ly - ir * 0.28, ir * 0.3));
      ctx.fill(circle(x + lx + ir * 0.36, y + ly + ir * 0.4, ir * 0.16));
      // palpebra superiore in ombra
      if (expr === 'worry' || expr === 'determined' || expr === 'angry') { ctx.fillStyle = pal.skinS; ctx.fill(ellipse(x, y - ryb * 1.25, rx * 1.35, ryb * 0.5, s * (expr === 'worry' ? -0.28 : 0.3))); }
      ctx.restore();
      // ciglio superiore spesso (stile anime)
      ctx.lineWidth = r * 0.075; ctx.strokeStyle = pal.lash || OUT; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(x, y + (ry - ryb) * 0.6, rx, ryb, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      ctx.lineWidth = r * 0.035; ctx.strokeStyle = OUT; ctx.stroke(eye);
      // trattino ciglia esterno
      if (!opts.noLash) line(ctx, [[x + s * rx * 0.9, y - ryb * 0.62], [x + s * rx * 1.22, y - ryb * 0.9]], r * 0.04);
    }
    // sopracciglio
    const by = y - eRy - r * 0.10;
    let kb = 0, bx2 = 0;
    if (expr === 'worry') { kb = 0.3; bx2 = -s * 0.10; }
    else if (expr === 'angry') { kb = -0.42; bx2 = -s * 0.16; }
    else if (expr === 'determined') { kb = -0.3; }
    else if (expr === 'shock') { kb = 0.5; }
    else if (expr === 'sad') { kb = 0.34; bx2 = -s * 0.05; }
    else if (expr === 'awe') { kb = 0.45; }
    else if (expr === 'smirk') { kb = -0.18; bx2 = s * 0.06; }
    const tilt = (expr === 'worry' || expr === 'sad') ? 0.22 : (expr === 'angry' ? -0.3 : (expr === 'determined' ? -0.2 : 0));
    ctx.save();
    ctx.translate(x + bx2 * r, by + kb * r * 0.2);
    ctx.rotate((tilt * s) * (0.4 + 0.6) - (expr === 'smirk' ? s * 0.12 : 0));
    ctx.lineWidth = r * 0.075; ctx.strokeStyle = pal.brow || OUT; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-rx * 1.0, 0); ctx.quadraticCurveTo(0, -r * 0.05, rx * 1.0, 0); ctx.stroke();
    ctx.restore();
  }
  // bocca
  const mx = cx + ox, my = cy + r * 0.52, m = clamp(f.mouth || 0);
  if (m > 0.05) {
    const w0 = r * 0.30 * (1 + m * 0.35), h0 = r * 0.08 + m * r * 0.30;
    const p = blob([[mx - w0, my], [mx - w0 * 0.35, my + h0], [mx + w0 * 0.35, my + h0], [mx + w0, my]], 0.5);
    flat(ctx, p, '#5a2330', r * 0.045);
    ctx.save(); ctx.clip(p);
    ctx.fillStyle = '#ff8ea4'; ctx.fill(ellipse(mx, my + h0 * 1.05, w0 * 0.8, h0 * 0.65));
    ctx.restore();
    ctx.lineWidth = r * 0.04; ctx.strokeStyle = OUT; ctx.stroke(p);
  } else {
    if (expr === 'smile' || expr === 'happy' || expr === 'closedhappy') curve(ctx, mx - r * 0.20, my, mx, my + r * 0.16, mx + r * 0.20, my, r * 0.045);
    else if (expr === 'smirk') curve(ctx, mx - r * 0.14, my + r * 0.05, mx + r * 0.04, my - r * 0.02, mx + r * 0.22, my - r * 0.06, r * 0.045);
    else if (expr === 'sad' || expr === 'worry') curve(ctx, mx - r * 0.14, my + r * 0.05, mx, my - r * 0.06, mx + r * 0.14, my + r * 0.05, r * 0.045);
    else if (expr === 'determined') curve(ctx, mx - r * 0.16, my + r * 0.01, mx, my + r * 0.05, mx + r * 0.18, my - r * 0.03, r * 0.05);
    else if (expr === 'angry') { ctx.save(); ctx.translate(mx, my); ctx.rotate(0.06); line(ctx, [[-r * 0.16, 0], [r * 0.16, 0]], r * 0.05); ctx.restore(); }
    else if (expr === 'shock') flat(ctx, ellipse(mx, my + r * 0.05, r * 0.10, r * 0.14), '#5a2330', r * 0.04);
    else curve(ctx, mx - r * 0.14, my - r * 0.02, mx, my + r * 0.08, mx + r * 0.14, my - r * 0.02, r * 0.04);
  }
}

/** naso puntino + ombretto leggero */
export function noseDot(ctx, cx, cy, r) { ctx.fillStyle = 'rgba(120,70,60,0.5)'; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.045, r * 0.035, 0, 0, TAU); ctx.fill(); }

/** Gambe + stivali comuni. p.walk = fase (NaN = fermo). opts: {pants, pantsS, boots, bootsS, legW, hipY, spread, tall} */
export function legs(ctx, P, p, o) {
  const hipY = o.hipY, walk = p.walk, spread = o.spread || 52, w = o.legW || 46;
  for (const s of [-1, 1]) {
    let lift = 0, fx = s * spread;
    if (walk !== undefined && !Number.isNaN(walk)) { const ph = walk * TAU + (s > 0 ? Math.PI : 0); lift = Math.max(0, Math.sin(ph)) * (o.lift || 34); fx += Math.cos(ph) * 10; }
    const hx = s * (o.hipX || spread * 0.62), hy = hipY, fy = -(o.bootH || 34) - lift;
    tone(ctx, limb(hx, hy, fx, fy, w), o.pants, o.pantsS, s * 7, 0, 6);
    // stivallo
    const bh = o.bootH || 34;
    const sh = blob([[fx - w * 0.72 + s * 6, fy + 2], [fx + w * 0.62 + s * 12, fy - 2], [fx + w * 0.75 + s * 12, fy + bh * 0.9], [fx - w * 0.8 + s * 6, fy + bh]], 0.6);
    tone(ctx, sh, o.boots, o.bootsS, 0, -7, 6);
    if (o.cuff) flat(ctx, rrect(fx - w * 0.62, fy - 14, w * 1.28, 16, 7), o.cuff, 5);
    ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(sh);
  }
}

/** Braccia comuni con IK. Restituisce una closure che disegna (chiamare dopo il torso). */
export function arms(ctx, P, p, o) {
  const out = [];
  for (const s of [-1, 1]) {
    const tgt = (p.hands && p.hands[s < 0 ? 0 : 1]) || [s * (o.reach || 150), -(o.restY || 190) + Math.sin((p.t || 0) * 2.1 + s) * 5];
    const sx = s * o.shX, sy = o.shY;
    const kk = ik(sx, sy, tgt[0], tgt[1], o.l1 || 120, o.l2 || 112, s > 0 ? -1 : 1);
    out.push({ s, sx, sy, ...kk });
  }
  return () => {
    for (const a of out) {
      const w = o.armW || 46;
      const pth = new Path2D(); pth.moveTo(a.sx, a.sy); pth.quadraticCurveTo(a.ex, a.ey, a.hx, a.hy);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = w + 12; ctx.strokeStyle = OUT; ctx.stroke(pth);
      ctx.lineWidth = w; ctx.strokeStyle = o.sleeve; ctx.stroke(pth);
      ctx.save(); ctx.translate(a.s * w * 0.26, w * 0.08); ctx.lineWidth = w * 0.44; ctx.strokeStyle = o.sleeveS; ctx.stroke(pth); ctx.restore();
      if (o.cuff) { const dx = a.hx - a.ex, dy = a.hy - a.ey, L = Math.hypot(dx, dy) || 1; tone(ctx, limb(a.hx - dx / L * 24, a.hy - dy / L * 24, a.hx - dx / L * 10, a.hy - dy / L * 10, w + 4), o.cuff, o.cuffS || o.cuff, 0, 4, 5); }
      if (a.hide) continue;
      const handCol = o.glove || P.skin, handColS = o.gloveS || P.skinS;
      tone(ctx, circle(a.hx, a.hy, o.handR || 27), handCol, handColS, a.s * 5, 4, 6);
      if (a.prop) a.prop(ctx, a);
    }
  };
}

/** ciclo di camminata: restituisce hands che oscillano */
export const walkHands = (t, amp = 40, lift = 180) => [[-150 + Math.sin(t * TAU) * amp, -lift], [150 - Math.sin(t * TAU) * amp, -lift]];
