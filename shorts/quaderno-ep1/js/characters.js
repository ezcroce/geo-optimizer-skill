// Personaggi: ZOE, TOMMASO, BRICIOLA. Disegnati in coordinate locali (origine = punto tra i piedi, y verso l'alto negativo).
// Altezza bambini ~ 800 unità a scala 1. Ogni personaggio ha 5-6 colori + ombra a due toni.
import { OUT, TAU, tone, flat, ellipse, circle, rrect, blob, fluffy, limb, line, curve, clamp, lerp, noise1 } from './draw.js';

export const PAL = {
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
function face(ctx, cx, cy, r, f, pal, opts = {}) {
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
function legsAndShoes(ctx, P, p, hipY, colPants, colPantsS, shorts) {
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
    flat(ctx, rrect(fx - 38 + s * 6, fy + 24, 78, 12, 6), shorts ? P.cap : '#ff6b6b', 0);
    ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(sh);
  }
}
function arms(ctx, P, p, shY, shX, sleeve, sleeveS, short, back) {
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
      }
      if (!a.hide) tone(ctx, circle(a.hx, a.hy, 30), P.skin, P.skinS, a.s * 5, 4, 6);
      if (a.prop) a.prop(ctx, a);
    }
  };
}

// ---------------------------------------------------------------- ZOE
export function drawZoe(ctx, x, y, sc, p = {}) {
  const P = PAL.zoe, t = p.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (p.flip ? -1 : 1), sc);
  const br = Math.sin(t * 2.3) * (p.breathe ?? 1);
  const bob = (p.walk !== undefined && !Number.isNaN(p.walk)) ? -Math.abs(Math.sin(p.walk * TAU)) * 14 : 0;
  ctx.translate(0, bob + (p.bounce || 0));
  const lean = p.lean || 0;
  // ombra a terra
  ctx.fillStyle = 'rgba(30,10,40,0.22)'; ctx.fill(ellipse(0, -6 - bob, 150, 26));
  const hipY = -200;
  legsAndShoes(ctx, P, p, hipY, P.jeans, P.jeansS, false);
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean); ctx.translate(0, -hipY);
  // zaino dietro
  tone(ctx, rrect(-150, -400 + br * 2, 300, 230, 60), P.bag, P.bagS, 14, 0, 6);
  // busto (felpa)
  ctx.save(); ctx.translate(0, hipY); ctx.scale(1, 1 + br * 0.012); ctx.translate(0, -hipY);
  const torso = blob([[-98, -405], [98, -405], [124, -300], [130, -188], [0, -178], [-130, -188], [-124, -300]], 0.55);
  const drawArms = arms(ctx, P, p, -385, 104, P.hood, P.hoodS, false);
  tone(ctx, torso, P.hood, P.hoodS, 18, 0, 6);
  // tasca a marsupio
  const pk = blob([[-70, -290], [70, -290], [86, -212], [-86, -212]], 0.3);
  tone(ctx, pk, P.hood, P.hoodS, 0, -10, 5);
  // cappuccio sulle spalle (colletto)
  tone(ctx, blob([[-110, -418], [-40, -385], [0, -372], [40, -385], [110, -418], [60, -440], [-60, -440]], 0.7), P.hood, P.hoodS, 0, -10, 6);
  // cordini
  line(ctx, [[-28, -386], [-32, -330]], 6); line(ctx, [[28, -386], [32, -330]], 6);
  ctx.fillStyle = '#fff'; ctx.fill(circle(-32, -326, 7)); ctx.fill(circle(32, -326, 7));
  // spallacci dello zaino
  tone(ctx, rrect(-104, -415, 30, 170, 14), P.bag, P.bagS, 6, 0, 5);
  tone(ctx, rrect(74, -415, 30, 170, 14), P.bag, P.bagS, 6, 0, 5);
  ctx.restore();
  if (!p.armsFront) drawArms();
  // ---- testa
  const hx = 0, hy = -585 + br * 3, r = 178;
  ctx.save(); ctx.translate(hx, hy + 120); ctx.rotate(p.headTilt || 0); ctx.translate(-hx, -(hy + 120));
  // codini (dietro la testa) con elastico viola, oscillano
  const sw = p.sway ?? 1;
  for (const s of [-1, 1]) {
    const ang = s * 0.02 + Math.sin(t * 2.6 + s * 0.8) * 0.12 * sw - (p.pigKick || 0) * s + (p.turn || 0) * -0.15 + lean * -1.2;
    ctx.save(); ctx.translate(hx + s * r * 0.9, hy - r * 0.32); ctx.rotate(ang); ctx.scale(1.08, 1.08);
    const tail = blob([[0, -20], [s * 34, -8], [s * 70, 60], [s * 66, 150], [s * 40, 200], [s * 18, 140], [s * 8, 60], [-s * 18, 10]], 0.7);
    tone(ctx, tail, P.hair, P.hairS, -s * 10, 0, 6);
    curve(ctx, s * 30, 40, s * 50, 100, s * 40, 160, 4, P.hairS);
    flat(ctx, ellipse(s * 4, -6, 26, 22, s * 0.6), P.bag, 5);
    ctx.restore();
  }
  // orecchie
  for (const s of [-1, 1]) tone(ctx, ellipse(hx + s * r * 0.98 + (p.turn || 0) * -12, hy + r * 0.18, 30, 38), P.skin, P.skinS, s * 6, 0, 6);
  // testa
  const head = ellipse(hx, hy, r, r * 0.95);
  tone(ctx, head, P.skin, P.skinS, (p.turn || 0) * -10 + 14, 10, 6.5);
  // capelli: calotta + frangia
  const tn = (p.turn || 0) * 26;
  const hair = blob([[hx - r * 1.02, hy + r * 0.05], [hx - r * 0.95, hy - r * 0.55], [hx - r * 0.4, hy - r * 1.02], [hx + r * 0.35, hy - r * 1.03], [hx + r * 0.95, hy - r * 0.55], [hx + r * 1.02, hy + r * 0.05], [hx + r * 0.82, hy - r * 0.1], [hx + r * 0.55 + tn, hy - r * 0.3], [hx + r * 0.2 + tn, hy - r * 0.22], [hx - r * 0.1 + tn, hy - r * 0.42], [hx - r * 0.35 + tn, hy - r * 0.24], [hx - r * 0.7 + tn, hy - r * 0.32], [hx - r * 0.85, hy - r * 0.05]], 0.55);
  tone(ctx, hair, P.hair, P.hairS, -12, -10, 6.5);
  // ciuffo ribelle in cima che ondeggia
  const tf = Math.sin(t * 3.1) * 0.15 * sw + (p.pigKick || 0) * 0.5;
  ctx.save(); ctx.translate(hx + 10, hy - r * 0.98); ctx.rotate(tf);
  tone(ctx, blob([[-14, 6], [-8, -40], [20, -70], [12, -34], [16, 4]], 0.7), P.hair, P.hairS, 0, 0, 5.5);
  ctx.restore();
  // riflesso sui capelli
  ctx.save(); ctx.globalAlpha = 0.25; curve(ctx, hx - r * 0.55, hy - r * 0.62, hx - r * 0.25, hy - r * 0.9, hx + r * 0.1, hy - r * 0.9, 12, '#fff'); ctx.restore();
  face(ctx, hx, hy, r, p, P);
  ctx.restore();
  ctx.restore();
  if (p.armsFront) drawArms();
  if (p.extra) p.extra(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------- TOMMASO
export function drawTommaso(ctx, x, y, sc, p = {}) {
  const P = PAL.tom, t = p.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (p.flip ? -1 : 1), sc);
  const br = Math.sin(t * 2.1 + 1) * (p.breathe ?? 1);
  const bob = (p.walk !== undefined && !Number.isNaN(p.walk)) ? -Math.abs(Math.sin(p.walk * TAU)) * 14 : 0;
  ctx.translate(0, bob + (p.bounce || 0));
  ctx.fillStyle = 'rgba(30,10,40,0.22)'; ctx.fill(ellipse(0, -6 - bob, 150, 26));
  const hipY = -205;
  legsAndShoes(ctx, P, p, hipY, P.shorts, P.shortsS, true);
  // pantaloncini
  tone(ctx, blob([[-112, -232], [112, -232], [118, -130], [12, -126], [0, -150], [-12, -126], [-118, -130]], 0.3), P.shorts, P.shortsS, 12, 0, 6);
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(p.lean || 0); ctx.scale(1, 1 + br * 0.012); ctx.translate(0, -hipY);
  const drawArms = arms(ctx, P, p, -388, 104, P.tee, P.teeS, true);
  const torso = blob([[-96, -410], [96, -410], [118, -300], [116, -205], [0, -198], [-116, -205], [-118, -300]], 0.55);
  tone(ctx, torso, P.tee, P.teeS, 18, 0, 6);
  // striscia bianca + stella sulla maglietta
  ctx.save(); ctx.clip(torso); ctx.fillStyle = '#ffffff'; ctx.fillRect(-130, -300, 260, 22); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(torso);
  // colletto
  curve(ctx, -46, -410, 0, -372, 46, -410, 7);
  ctx.restore();
  if (!p.armsFront) drawArms();
  // testa
  const hx = 0, hy = -590 + br * 3, r = 172;
  ctx.save(); ctx.translate(hx, hy + 120); ctx.rotate(p.headTilt || 0); ctx.translate(-hx, -(hy + 120));
  for (const s of [-1, 1]) tone(ctx, ellipse(hx + s * r * 1.0 + (p.turn || 0) * -12, hy + r * 0.2, 32, 40), P.skin, P.skinS, s * 6, 0, 6);
  tone(ctx, ellipse(hx, hy + 6, r * 1.02, r * 0.96), P.skin, P.skinS, 14 + (p.turn || 0) * -10, 10, 6.5);
  // ciuffi che escono dal cappellino (lati) e oscillano
  const sw = p.sway ?? 1;
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(hx + s * r * 0.86, hy - r * 0.3); ctx.rotate(Math.sin(t * 2.8 + s) * 0.1 * sw);
    tone(ctx, blob([[0, -30], [s * 40, -10], [s * 56, 34], [s * 26, 18], [s * 34, 56], [0, 30], [-s * 18, 0]], 0.6), P.hair, P.hairS, 0, 0, 5.5);
    ctx.restore();
  }
  // cappellino blu: calotta + visiera
  const tn = (p.turn || 0) * 30;
  const dome = blob([[hx - r * 1.04, hy - r * 0.18], [hx - r * 0.9, hy - r * 0.75], [hx, hy - r * 1.12], [hx + r * 0.9, hy - r * 0.75], [hx + r * 1.04, hy - r * 0.18], [hx, hy - r * 0.32]], 0.6);
  tone(ctx, dome, P.cap, P.capS, -14, -8, 6.5);
  curve(ctx, hx + tn * 0.3, hy - r * 1.1, hx + tn * 0.6, hy - r * 0.7, hx + tn, hy - r * 0.3, 5, P.capS);
  flat(ctx, circle(hx + tn * 0.25, hy - r * 1.1, 13), P.capS, 5);
  const brim = blob([[hx - r * 0.95 + tn, hy - r * 0.28], [hx + tn, hy - r * 0.4], [hx + r * 0.95 + tn, hy - r * 0.28], [hx + r * 0.75 + tn, hy - r * 0.1], [hx + tn, hy - r * 0.16], [hx - r * 0.75 + tn, hy - r * 0.1]], 0.6);
  tone(ctx, brim, P.cap, P.capS, 0, -10, 6.5);
  // stellina gialla sul cappellino
  ctx.save(); ctx.translate(hx + tn * 0.5, hy - r * 0.62); ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 11 : 26, a = i / 10 * TAU - Math.PI / 2; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = '#ffd34d'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); ctx.restore();
  face(ctx, hx, hy + 8, r, p, P, { noLash: true, eyeY: 4 });
  // occhiali tondi
  const ox = (p.turn || 0) * r * 0.22, gy = hy + 8 + r * 0.14;
  ctx.save();
  for (const s of [-1, 1]) {
    const gx = hx + ox + s * r * 0.36;
    ctx.fillStyle = 'rgba(180,220,255,0.18)'; ctx.fill(circle(gx, gy, r * 0.3));
    ctx.save(); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(gx, gy, r * 0.22, -2.6, -1.6); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.arc(gx, gy, r * 0.3, 0, TAU); ctx.lineWidth = 9; ctx.strokeStyle = P.glass; ctx.stroke();
  }
  curve(ctx, hx + ox - r * 0.08, gy - 4, hx + ox, gy - 16, hx + ox + r * 0.08, gy - 4, 8, P.glass);
  ctx.restore();
  ctx.restore();
  if (p.armsFront) drawArms();
  if (p.extra) p.extra(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------- BRICIOLA (seduta / in piedi, vista frontale 3/4)
/** p: { t, blink, look, mouth (lingua fuori), ears (0 giù..1 su), wag (velocità coda), tilt, happy, run (fase) } */
export function drawBriciola(ctx, x, y, sc, p = {}) {
  const P = PAL.dog, t = p.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (p.flip ? -1 : 1), sc);
  const run = p.run;
  const running = run !== undefined && !Number.isNaN(run);
  const hop = running ? -Math.abs(Math.sin(run * TAU)) * 40 : 0;
  const br = Math.sin(t * 3.4) * 1;
  ctx.fillStyle = 'rgba(30,10,40,0.22)'; ctx.fill(ellipse(0, -4, 120 - hop * 0.6, 20));
  ctx.translate(0, hop + (p.bounce || 0));
  // coda (dietro) che scodinzola
  const wag = Math.sin(t * (p.wag ?? 9)) * 0.55;
  ctx.save(); ctx.translate(70, -110); ctx.rotate(-0.6 + wag);
  tone(ctx, fluffy(0, -60, 34, 70, 7, 0.16, t), P.fur, P.furS, 8, 0, 5.5);
  flat(ctx, fluffy(0, -112, 20, 22, 5, 0.18), P.light, 0);
  ctx.restore();
  // zampe posteriori + corpo
  const legs = running ? [Math.sin(run * TAU), Math.sin(run * TAU + 1.5)] : [0, 0];
  tone(ctx, fluffy(-58, -46, 46, 40, 6, 0.12), P.fur, P.furS, 6, 0, 5.5);
  tone(ctx, fluffy(58, -46, 46, 40, 6, 0.12), P.fur, P.furS, 6, 0, 5.5);
  const body = fluffy(0, -110 + br, 100, 92, 9, 0.1, 0.3);
  tone(ctx, body, P.fur, P.furS, 16, 4, 6);
  flat(ctx, fluffy(0, -100 + br, 56, 64, 7, 0.14), P.light, 0);
  // zampe anteriori
  for (const s of [-1, 1]) {
    const lift = running ? Math.max(0, legs[s < 0 ? 0 : 1]) * 26 : 0;
    tone(ctx, rrect(s * 38 - 22, -92 - lift, 44, 92, 22), P.fur, P.furS, s * 5, 0, 5.5);
    flat(ctx, ellipse(s * 38, -8 - lift, 26, 16), P.light, 5);
  }
  // testa
  ctx.save(); ctx.translate(0, -200 + br * 1.5); ctx.rotate(p.tilt || 0);
  const ears = p.ears ?? 0.3;
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 74, -40); ctx.rotate(s * (0.5 - ears * 0.9) + Math.sin(t * 4 + s) * 0.08 + wag * 0.08 * s);
    tone(ctx, blob([[0, -16], [s * 34, 0], [s * 40, 70 - ears * 70], [s * 18, 92 - ears * 80], [-s * 6, 50 - ears * 40]], 0.75), P.furS, '#a5652a', 0, 0, 5.5);
    ctx.restore();
  }
  const head = fluffy(0, 0, 96, 84, 10, 0.1, 0.2);
  tone(ctx, head, P.fur, P.furS, 10, 8, 6);
  // muso chiaro
  tone(ctx, ellipse(0, 34, 52, 38), P.light, P.lightS, 0, -6, 5);
  // ciuffo in testa
  ctx.save(); ctx.translate(0, -78); ctx.rotate(Math.sin(t * 3.3) * 0.15);
  tone(ctx, blob([[-20, 6], [-10, -26], [6, -34], [10, -12], [22, 6]], 0.7), P.fur, P.furS, 0, 0, 5);
  ctx.restore();
  // occhi grandi lucidi
  const blink = clamp(p.blink || 0), lk = p.look || [0, 0];
  for (const s of [-1, 1]) {
    const ex = s * 40, ey = -6;
    if (blink > 0.85 || p.happy) { curve(ctx, ex - 18, ey + 4, ex, ey - 14, ex + 18, ey + 4, 6); continue; }
    const ry = 24 * (1 - blink);
    flat(ctx, ellipse(ex, ey, 21, ry), '#2a1720', 0);
    ctx.save(); ctx.clip(ellipse(ex, ey, 21, ry));
    ctx.fillStyle = '#fff'; ctx.fill(circle(ex - 7 + lk[0] * 5, ey - 9 + lk[1] * 4, 8)); ctx.fill(circle(ex + 8 + lk[0] * 5, ey + 9, 3.5));
    ctx.restore();
  }
  // sopracciglia (macchie chiare)
  ctx.fillStyle = P.light; ctx.fill(ellipse(-40, -40 - ears * 6, 13, 8, 0.3)); ctx.fill(ellipse(40, -40 - ears * 6, 13, 8, -0.3));
  // naso + bocca
  flat(ctx, ellipse(0, 18, 18, 12), P.nose, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(ellipse(-5, 14, 6, 3.5));
  line(ctx, [[0, 28], [0, 38]], 4.5);
  const m = clamp(p.mouth ?? 0.6);
  if (m > 0.1) {
    const tg = blob([[-14, 42], [14, 42], [16, 42 + m * 34], [0, 50 + m * 40], [-16, 42 + m * 34]], 0.7);
    flat(ctx, tg, P.tongue, 4.5);
    line(ctx, [[0, 46], [0, 44 + m * 30]], 3, '#e0607a');
  }
  curve(ctx, -22, 36, -10, 48, 0, 38, 4.5); curve(ctx, 0, 38, 10, 48, 22, 36, 4.5);
  ctx.fillStyle = BLUSH; ctx.fill(ellipse(-62, 24, 14, 9)); ctx.fill(ellipse(62, 24, 14, 9));
  ctx.restore();
  // collare rosso + medaglietta
  tone(ctx, blob([[-70, -150], [0, -134], [70, -150], [72, -132], [0, -114], [-72, -132]], 0.6), P.collar, '#d63f50', 0, -6, 5);
  ctx.save(); ctx.translate(0, -112); ctx.rotate(Math.sin(t * 5) * 0.2);
  flat(ctx, circle(0, 14, 15), P.tag, 4.5); ctx.fillStyle = '#c99a1f'; ctx.fill(circle(0, 14, 5));
  ctx.restore();
  if (p.extra) p.extra(ctx);
  ctx.restore();
}
