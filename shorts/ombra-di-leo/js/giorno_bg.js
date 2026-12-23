// "Il giorno che non voleva arrivare": piazza con l'Orologio, vista dalla finestra, ingranaggi, abitanti congelati, chiave d'oro, campanella magica.
import { OUT, TAU, clamp, lerp, smooth, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow, fluffy, limb } from './draw.js';
import { X0, X1, Y0, Y1, vgrad, cloudS } from './backgrounds.js';
import { drawLeo } from './characters.js';

const mix = (a, b, k) => { const p = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const GOLD = '#ffc93c', GOLDS = '#d99a1c';

// ---------------------------------------------------------------- cielo serale → notte
export function evenSky(ctx, t, n = 0, y1 = 1400, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, y1, [[0, mix('#5a3f9e', '#141a4f', n)], [0.55, mix('#c76fa8', '#2e2a70', n)], [1, mix('#ffb07a', '#4a3a8f', n)]]);
  ctx.fillRect(X0, Y0, X1 - X0, y1 - Y0 + 40);
  const R = rng(17);
  for (let i = 0; i < 70; i++) { const x = X0 + R() * (X1 - X0), y = Y0 + R() * (y1 - Y0) * 0.6, tw = 0.5 + 0.5 * Math.sin(t * (1 + R() * 2) + i); ctx.fillStyle = `rgba(255,250,225,${(0.15 + 0.7 * tw) * (0.25 + n * 0.75)})`; ctx.fill(circle(x, y, 1.5 + R() * 2.5)); }
  const mx = o.moonX ?? 900, my = o.moonY ?? 260;
  glow(ctx, mx, my, 260, 'rgba(255,240,200,0.55)', 0.4 + n * 0.6); ctx.fillStyle = '#fff4c8'; ctx.fill(circle(mx, my, 60)); ctx.fillStyle = mix('#7a5ab0', '#1d2560', n); ctx.fill(circle(mx + 26, my - 14, 52));
  for (let i = 0; i < 4; i++) cloudS(ctx, ((i * 560 + t * 10) % 2200) - 500, 140 + (i % 2) * 220, 1.1 + (i % 2) * 0.4, mix('#ffc3b0', '#3b3a80', n));
}

// ---------------------------------------------------------------- la torre dell'Orologio della Piazza (piedi in x,y)
/** o: { hh, mm (lancette), light (0..1 luce al centro), flicker, hatch (0..1 sportellino aperto), tremble } */
export function clockTower(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // corpo in pietra
  const body = blob([[-150, 0], [-150, -760], [-170, -800], [170, -800], [150, -760], [150, 0]], 0.08);
  tone(ctx, body, '#cdb79a', '#a8916f', -22, 0, 7);
  const R = rng(5);
  for (let i = 0; i < 26; i++) { const bx = -130 + R() * 230, by = -40 - R() * 700; ctx.fillStyle = 'rgba(120,90,60,0.18)'; ctx.fill(rrect(bx, by, 40 + R() * 30, 20, 6)); }
  for (const yy of [-260, -520]) tone(ctx, rrect(-170, yy - 16, 340, 32, 8), '#b89f7e', '#957c5c', 0, -6, 6);
  // portoncino e sportellino degli ingranaggi
  tone(ctx, blob([[-60, 0], [-60, -150], [0, -200], [60, -150], [60, 0]], 0.5), '#8a5a3c', '#6d4129', 0, 0, 6);
  line(ctx, [[0, -195], [0, 0]], 5); ctx.fillStyle = GOLD; ctx.fill(circle(20, -80, 7)); ctx.fill(circle(-20, -80, 7));
  const hx = 0, hy = -380, hw = 90, hh = 80, op = clamp(o.hatch || 0);
  ctx.fillStyle = '#2a1a22'; ctx.fill(rrect(hx - hw / 2, hy - hh / 2, hw, hh, 10));
  if (op > 0) { glow(ctx, hx, hy, 70, 'rgba(255,200,90,0.6)', op * 0.6); ctx.fillStyle = GOLDS; for (let i = 0; i < 3; i++) ctx.fill(circle(hx - 22 + i * 22, hy + 6 - (i % 2) * 12, 12)); }
  ctx.save(); ctx.translate(hx - hw / 2, hy); ctx.scale(1 - op * 0.85, 1);
  tone(ctx, rrect(0, -hh / 2, hw, hh, 10), '#a0703f', '#80552c', 0, 0, 5); ctx.fillStyle = GOLD; ctx.fill(circle(hw - 14, 0, 6)); ctx.restore();
  // quadrante dorato
  const dy = -640, r = 130;
  tone(ctx, circle(0, dy, r + 26), '#8a5a3c', '#6d4129', 0, 0, 7);
  tone(ctx, circle(0, dy, r), '#fff1c4', '#f3dc98', 0, 10, 6);
  ctx.lineWidth = 10; ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.arc(0, dy, r - 8, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, [[Math.sin(a) * (r - 26), dy - Math.cos(a) * (r - 26)], [Math.sin(a) * (r - (i % 3 ? 38 : 50)), dy - Math.cos(a) * (r - (i % 3 ? 38 : 50))]], i % 3 ? 5 : 9, '#5a3a2a'); }
  const tr = (o.tremble || 0) * Math.sin(t * 40) * 0.03;
  const mA = ((o.mm ?? 58) / 60) * TAU + tr, hA = (((o.hh ?? 8) % 12) + (o.mm ?? 58) / 60) / 12 * TAU;
  line(ctx, [[0, dy], [Math.sin(hA) * r * 0.5, dy - Math.cos(hA) * r * 0.5]], 14, '#3b2530');
  line(ctx, [[0, dy], [Math.sin(mA) * r * 0.78, dy - Math.cos(mA) * r * 0.78]], 9, '#3b2530');
  // piccola luce calda al centro
  const L = clamp(o.light ?? 1) * (o.flicker ? 0.65 + 0.35 * Math.sin(t * 23) * Math.sin(t * 7.3) : 1);
  if (L > 0.02) glow(ctx, 0, dy, 120, 'rgba(255,200,80,0.95)', L);
  flat(ctx, circle(0, dy, 20), L > 0.02 ? mix('#8a6a40', '#ffe27a', clamp(L)) : '#6a5040', 5);
  // tetto in legno con banderuola
  tone(ctx, blob([[-200, -790], [0, -1010], [200, -790]], 0.06), '#c45a3c', '#a0432a', 0, 0, 7);
  line(ctx, [[0, -1010], [0, -1090]], 7); flat(ctx, blob([[0, -1090], [60, -1070], [0, -1050]], 0.1), GOLD, 4);
  ctx.restore();
}

// ---------------------------------------------------------------- case della piazza
export function houses(ctx, t, n, base, sc, seed, px, lit = 1) {
  const R = rng(seed);
  ctx.save(); ctx.translate(-px, 0);
  for (let i = 0; i < 8; i++) {
    const w = 300 * sc, x = X0 - 100 + i * 290 * sc, h = (420 + R() * 260) * sc, c = ['#ff9f7a', '#ffcf5a', '#ff8fb1', '#8fd3c0', '#b8a0ff', '#f6b3a0'][i % 6];
    const cc = mix(c.length === 7 ? c : '#ff9f7a', '#3a2f70', n * 0.55);
    tone(ctx, rrect(x, base - h, w, h, 10 * sc), cc, mix(c, '#2a2050', 0.3 + n * 0.3), -14 * sc, 0, 6);
    flat(ctx, blob([[x - 16 * sc, base - h + 8], [x + w / 2, base - h - 110 * sc], [x + w + 16 * sc, base - h + 8]], 0.05), mix('#d0604e', '#5a3058', n * 0.6), 6);
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) {
      const wx = x + 50 * sc + k * 130 * sc, wy = base - h + 70 * sc + j * 150 * sc, on = (R() > 0.35) * lit;
      if (wy > base - 140 * sc) continue;
      if (on) glow(ctx, wx + 40 * sc, wy + 50 * sc, 110 * sc, 'rgba(255,200,110,0.55)', 0.4 + n * 0.5);
      tone(ctx, rrect(wx, wy, 80 * sc, 100 * sc, 10 * sc), on ? '#ffd98a' : mix('#bfe6ff', '#4a4a8a', n), on ? '#f0b860' : mix('#8fc6ee', '#3a3a70', n), 0, 0, 4);
      line(ctx, [[wx + 40 * sc, wy], [wx + 40 * sc, wy + 100 * sc]], 4 * sc);
    }
  }
  ctx.restore();
}
/** lampione con luce calda */
export function streetLamp(ctx, x, y, s, t, n = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(ctx, 0, -520, 260, 'rgba(255,200,110,0.7)', 0.5 + n * 0.5);
  line(ctx, [[0, 0], [0, -500]], 18, '#3b3550'); line(ctx, [[0, 0], [0, -500]], 6, '#5a5470');
  tone(ctx, blob([[-40, -500], [40, -500], [26, -570], [-26, -570]], 0.2), '#ffe7a0', '#f0c860', 0, 0, 5);
  flat(ctx, blob([[-50, -568], [50, -568], [0, -610]], 0.2), '#3b3550', 5);
  tone(ctx, rrect(-30, -20, 60, 24, 8), '#3b3550', '#2a2540', 0, 0, 4);
  ctx.restore();
}

// ---------------------------------------------------------------- fontana (con gocce sospese: il tempo è quasi fermo)
export function fountain(ctx, x, y, s, t, o = {}) {
  const frozen = o.frozen ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, ellipse(0, -30, 330, 90), '#c9b292', '#a8916f', 0, -10, 7);
  ctx.fillStyle = '#5aa8d8'; ctx.fill(ellipse(0, -46, 290, 66)); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill(ellipse(-90, -60, 90, 14));
  tone(ctx, rrect(-330, -40, 660, 90, 30), '#d8c2a2', '#b49d7c', 0, -12, 7);
  tone(ctx, rrect(-40, -230, 80, 190, 20), '#c9b292', '#a8916f', -8, 0, 6);
  tone(ctx, ellipse(0, -230, 110, 30), '#d8c2a2', '#b49d7c', 0, -6, 6);
  // getto d'acqua: gocce che quasi non si muovono
  const sp = 1 - frozen * 0.97;
  for (let i = 0; i < 16; i++) {
    const k = ((i / 16) + t * 0.6 * sp) % 1, side = i % 2 ? 1 : -1, dx = side * k * 150, dy = -260 - Math.sin(k * Math.PI) * 120 + k * 200;
    flat(ctx, ellipse(dx, dy, 9, 13), '#9fdcff', 3, '#3f86b8');
  }
  ctx.restore();
}

// ---------------------------------------------------------------- piazza intera
/** o: { n (0 sera → 1 notte), px (parallasse), towerX, towerS, hh, mm, light, flicker, hatch, noTower, noFountain, fountainX, lamps } */
export function piazza(ctx, t, o = {}) {
  const n = o.n ?? 0.6, px = o.px || 0;
  evenSky(ctx, t, n, 1400, o);
  houses(ctx, t, n, 1250, 0.7, 11, px * 90);
  houses(ctx, t, n, 1400, 1.0, 29, px * 300 + 980, 1);
  if (!o.noTower) clockTower(ctx, (o.towerX ?? 540) - px * 160, 1420, o.towerS ?? 1.0, t, o);
  // selciato
  ctx.fillStyle = vgrad(ctx, 1380, Y1, [[0, mix('#d8b896', '#6a5a8a', n * 0.7)], [1, mix('#b8906c', '#3e3460', n * 0.7)]]); ctx.fillRect(X0, 1380, X1 - X0, Y1 - 1380);
  ctx.save(); ctx.translate(-px * 600 % 120, 0);
  for (let j = 0; j < 12; j++) { const yy = 1410 + j * j * 7 + j * 26, h = 14 + j * 4; for (let i = -1; i < 22; i++) { const xx = X0 + i * (90 + j * 6) + (j % 2) * 45; ctx.fillStyle = 'rgba(60,30,40,0.12)'; ctx.fill(rrect(xx, yy, 70 + j * 5, h, h / 2)); } }
  ctx.restore();
  tone(ctx, rrect(X0, 1375, X1 - X0, 20, 0), mix('#e8d0b4', '#8a7ab0', n * 0.7), mix('#c9a888', '#6a5a90', n * 0.7), 0, -6, 0);
  if (o.lamps !== false) { streetLamp(ctx, 60 - px * 500, 1440, 0.9, t, n); streetLamp(ctx, 1040 - px * 500, 1440, 0.9, t, n); }
  if (!o.noFountain) fountain(ctx, (o.fountainX ?? 860) - px * 700, 1700, 0.8, t);
  glow(ctx, 540, 1100, 1300, 'rgba(255,170,90,0.18)', 1 - n * 0.5);
}

// ---------------------------------------------------------------- vista lontana dalla finestra: tetti e la torre dell'orologio
export function townView(ctx, t, o = {}) {
  evenSky(ctx, t, o.n ?? 0.2, 1500, { moonX: 860, moonY: 300 });
  houses(ctx, t, 0.3, 1320, 0.55, 41, 0);
  clockTower(ctx, o.towerX ?? 560, 1380, o.towerS ?? 0.62, t, o);
  houses(ctx, t, 0.35, 1600, 0.6, 53, 200);
  ctx.fillStyle = '#5a3a6a'; ctx.fillRect(X0, 1590, X1 - X0, 900);
}

// ---------------------------------------------------------------- ingranaggi dentro l'orologio, con il buco vuoto
export function gear(ctx, x, y, r, teeth, a, col = GOLD, colS = GOLDS) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const p = new Path2D();
  for (let i = 0; i < teeth * 2; i++) { const aa = i / (teeth * 2) * TAU, rr = i % 2 ? r : r * 1.18; const a2 = (i + 1) / (teeth * 2) * TAU; p.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); p.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr); }
  p.closePath(); tone(ctx, p, col, colS, 6, 6, 6);
  flat(ctx, circle(0, 0, r * 0.55), colS, 5); flat(ctx, circle(0, 0, r * 0.18), '#5a3a2a', 4);
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i / 4 * TAU); flat(ctx, rrect(-r * 0.08, r * 0.2, r * 0.16, r * 0.32, 4), col, 0); ctx.restore(); }
  ctx.restore();
}
/** pannello degli ingranaggi visto dallo sportellino. o: { speed, missingGlow } */
export function gearPanel(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#2a1a30'], [1, '#140a1c']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  glow(ctx, 540, 900, 900, 'rgba(255,190,90,0.35)');
  const sp = o.speed ?? 0.05, a = t * sp;
  gear(ctx, 260, 640, 170, 14, a); gear(ctx, 600, 470, 110, 10, -a * 1.5 + 0.2, '#e8b04a', '#c08a2a'); gear(ctx, 860, 760, 150, 12, a * 1.1 + 0.1);
  gear(ctx, 300, 1180, 120, 10, -a * 1.3);
  // il posto vuoto: perno + contorno tratteggiato che pulsa
  const gx = 620, gy = 1000, gr = 150, pk = 0.5 + 0.5 * Math.sin(t * 4);
  glow(ctx, gx, gy, 260, 'rgba(255,220,120,0.6)', (o.missingGlow ?? 1) * (0.4 + 0.4 * pk));
  ctx.save(); ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 30; ctx.lineWidth = 10; ctx.strokeStyle = `rgba(255,226,140,${0.6 + 0.4 * pk})`; ctx.beginPath(); ctx.arc(gx, gy, gr, 0, TAU); ctx.stroke(); ctx.restore();
  flat(ctx, circle(gx, gy, 22), '#6a4a3a', 5);
  // cornice dello sportellino
  ctx.save(); ctx.fillStyle = '#6d4129'; const fr = new Path2D(); fr.rect(X0, Y0, X1 - X0, Y1 - Y0); fr.addPath(rrect(110, 260, 860, 1180, 60)); ctx.fill(fr, 'evenodd'); ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = '#a0703f'; ctx.stroke(rrect(110, 260, 860, 1180, 60)); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(rrect(96, 246, 888, 1208, 68));
}

// ---------------------------------------------------------------- abitanti congelati (buffi, non spaventosi)
function dotFace(ctx, x, y, r, o = {}) {
  ctx.fillStyle = OUT; for (const s of [-1, 1]) ctx.fill(ellipse(x + s * r * 0.34, y - r * 0.05, r * 0.11, r * (o.wide ? 0.2 : 0.15)));
  ctx.fillStyle = 'rgba(255,120,140,0.45)'; for (const s of [-1, 1]) ctx.fill(ellipse(x + s * r * 0.55, y + r * 0.25, r * 0.16, r * 0.1));
  if (o.mouth === 'o') flat(ctx, ellipse(x, y + r * 0.4, r * 0.13, r * 0.17), '#7a2a3a', 4); else curve(ctx, x - r * 0.18, y + r * 0.35, x, y + r * 0.47, x + r * 0.18, y + r * 0.35, 5);
}
/** kind: 'lady' | 'man' | 'kid' | 'pigeon' | 'dog'. slow: quanto avanza (lentissimo) */
export function townsfolk(ctx, x, y, s, kind, t, o = {}) {
  const sl = (o.slow ?? 0.04) * t, ph = Math.sin(sl);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  if (kind !== 'pigeon') { ctx.fillStyle = 'rgba(20,10,40,0.22)'; ctx.fill(ellipse(0, -4, 120, 20)); }
  if (kind === 'lady') {
    // signora a metà passo, borsa a metà oscillazione
    const wk = o.walk !== undefined ? Math.sin(o.walk * TAU) * 0.45 : null;
    if (wk !== null) ctx.translate(0, -Math.abs(Math.cos(o.walk * TAU)) * 12);
    ctx.save(); ctx.translate(-33, -170); ctx.rotate(wk !== null ? -wk : 0); tone(ctx, rrect(-17, 0, 34, 180, 16), '#5a4a7a', '#463a62', 0, 0, 5); ctx.restore();
    ctx.save(); ctx.translate(28, -170); ctx.rotate(wk !== null ? wk : -0.5 + ph * 0.05); tone(ctx, rrect(-17, 0, 34, 160, 16), '#5a4a7a', '#463a62', 0, 0, 5); flat(ctx, ellipse(4, 160, 30, 14), '#c0404a', 4); ctx.restore();
    if (wk === null) flat(ctx, ellipse(-34, -4, 32, 14), '#c0404a', 4);
    tone(ctx, blob([[-70, -420], [70, -420], [120, -150], [-120, -150]], 0.4), '#b86ad8', '#9a4fbc', 14, 0, 6);
    ctx.save(); ctx.translate(70, -390); ctx.rotate((wk !== null ? -1.0 + wk * 0.4 : -1.35) + ph * 0.05); tone(ctx, rrect(-16, 0, 32, 130, 16), '#b86ad8', '#9a4fbc', 0, 0, 5); ctx.translate(0, 140); ctx.rotate(1.1);
    tone(ctx, rrect(-50, -10, 100, 80, 18), '#ff8a5a', '#e06a3a', 0, -6, 5); curve(ctx, -30, -10, 0, -50, 30, -10, 6); ctx.restore();
    tone(ctx, circle(0, -500, 82), '#ffd6b8', '#f0b894', 8, 6, 6);
    tone(ctx, circle(0, -585, 40), '#8a5a4a', '#6d4438', 0, 0, 5); tone(ctx, blob([[-84, -510], [-70, -580], [0, -600], [70, -580], [84, -510], [40, -560], [-40, -560]], 0.6), '#8a5a4a', '#6d4438', 0, 0, 5);
    dotFace(ctx, 0, -490, 82, { mouth: 'o' });
  } else if (kind === 'man') {
    // signore con giornale, a metà sbadiglio
    for (const s2 of [-1, 1]) tone(ctx, rrect(s2 * 30 - 18, -200, 36, 200, 16), '#3f5a7a', '#2f4660', 0, 0, 5);
    for (const s2 of [-1, 1]) flat(ctx, ellipse(s2 * 34, -6, 34, 14), '#3b2530', 0);
    tone(ctx, rrect(-90, -470, 180, 300, 50), '#5ab08a', '#3f8f6c', 14, 0, 6);
    tone(ctx, circle(0, -550, 84), '#f2c8a8', '#dba888', 8, 6, 6);
    tone(ctx, rrect(-80, -660, 160, 70, 14), '#4a3a5a', '#362a44', 0, 0, 5); tone(ctx, rrect(-110, -600, 220, 22, 10), '#4a3a5a', '#362a44', 0, 0, 5);
    dotFace(ctx, 0, -540, 84, { mouth: 'o', wide: true });
    ctx.save(); ctx.translate(0, -330); ctx.rotate(ph * 0.02);
    tone(ctx, rrect(-150, -80, 300, 170, 8), '#f4f0e6', '#ddd6c6', 0, 0, 5); line(ctx, [[0, -80], [0, 90]], 4);
    for (let i = 0; i < 5; i++) { line(ctx, [[-130, -50 + i * 26], [-20, -50 + i * 26]], 5, '#b8b0a0'); line(ctx, [[20, -50 + i * 26], [130, -50 + i * 26]], 5, '#b8b0a0'); }
    ctx.restore();
  } else if (kind === 'kid') {
    // bimbo con il gelato che non cade
    drawLeo(ctx, 0, 0, 0.55, { kid: 'gio', t: 0, breathe: 0, expr: 'happy', mouth: 0.5, look: [0.4, -0.8], blink: 0, hands: [[150, -560], [-150, -172]] });
    const cx = 0.55 * 150, cy = 0.55 * -560;
    flat(ctx, blob([[cx - 22, cy - 10], [cx + 22, cy - 10], [cx, cy + 50]], 0.1), '#e8a860', 4);
    const fy = cy - 90 - sl * 6 + (o.scoop || 0);
    tone(ctx, circle(cx + 20, fy, 30), '#ff9ac0', '#e878a0', 4, 4, 5); tone(ctx, circle(cx - 6, fy - 34, 26), '#9fe0c8', '#78c4a8', 4, 4, 5);
    if ((o.scoop || 0) < 40) for (let i = 0; i < 3; i++) flat(ctx, ellipse(cx + 30 + i * 12, fy + 46 + i * 20, 5, 8), '#ff9ac0', 2);
    if (!o.scoop) line(ctx, [[cx + 60, fy - 20], [cx + 80, fy - 30]], 4, '#fff'); line(ctx, [[cx - 40, fy - 10], [cx - 64, fy - 6]], 4, '#fff');
  } else if (kind === 'pigeon') {
    // piccione bloccato in volo, piume sospese
    const flap = o.flap ? Math.sin(t * 18) * 0.6 * o.flap : ph * 0.06;
    ctx.save(); ctx.rotate(-0.12);
    for (const s2 of [-1, 1]) { ctx.save(); ctx.translate(s2 * 10, -20); ctx.rotate(s2 * (-0.9 + flap)); tone(ctx, blob([[0, 0], [s2 * 150, -60], [s2 * 190, -10], [s2 * 120, 30], [0, 26]], 0.5), '#a8b0c4', '#8890a8', 0, 0, 5); ctx.restore(); }
    tone(ctx, ellipse(0, 0, 70, 48), '#b8c0d4', '#9aa2b8', 0, 8, 5); flat(ctx, ellipse(10, 10, 40, 24), '#9a80c8', 0);
    tone(ctx, circle(62, -30, 34), '#a8b0c4', '#8890a8', 4, 4, 5); flat(ctx, circle(70, -36, 8), '#fff', 3); ctx.fillStyle = OUT; ctx.fill(circle(72, -36, 4));
    flat(ctx, blob([[92, -30], [116, -24], [92, -18]], 0.2), '#ffb347', 3);
    tone(ctx, blob([[-60, 0], [-120, -20], [-120, 30], [-60, 20]], 0.3), '#8890a8', '#6a7290', 0, 0, 4);
    ctx.restore();
    if (!o.flap) for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-80 + i * 60, 90 + i * 30 + sl * 4); ctx.rotate(i + sl * 0.2); flat(ctx, blob([[0, -16], [8, 0], [0, 16], [-8, 0]], 0.5), '#dfe3ee', 3); ctx.restore(); }
  } else if (kind === 'dog') {
    // cagnolino a metà salto, pallina ferma in aria
    ctx.save(); ctx.translate(0, -60); ctx.rotate(-0.25);
    tone(ctx, ellipse(0, -60, 90, 50), '#d8a060', '#b88040', 0, 8, 5);
    for (const [lx, a] of [[-60, 0.6], [-40, 0.9], [50, -0.7], [70, -0.4]]) { ctx.save(); ctx.translate(lx, -30); ctx.rotate(a); tone(ctx, rrect(-12, 0, 24, 60, 12), '#d8a060', '#b88040', 0, 0, 4); ctx.restore(); }
    tone(ctx, circle(90, -110, 46), '#d8a060', '#b88040', 4, 4, 5); tone(ctx, blob([[70, -150], [56, -100], [80, -110]], 0.3), '#8a5a3c', '#6d4129', 0, 0, 4);
    dotFace(ctx, 100, -110, 46, { mouth: 'o' }); line(ctx, [[-90, -70], [-130, -110]], 14, '#b88040');
    ctx.restore();
    tone(ctx, circle(210, -300 - sl * 3, 24), '#ff6b6b', '#d84f50', 3, 3, 4); curve(ctx, 192, -306 - sl * 3, 210, -296 - sl * 3, 228, -306 - sl * 3, 4, '#fff');
  }
  // "zzz" del tempo addormentato
  if (o.zzz) { const k = (t * 0.4 + (o.seed || 0)) % 1; ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * o.zzz; ctx.font = '700 60px Fredoka'; ctx.fillStyle = '#e8e0ff'; ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.textAlign = 'center'; const zx = 90 + k * 60, zy = (kind === 'pigeon' ? -120 : -680) - k * 100; ctx.strokeText('z', zx, zy); ctx.fillText('z', zx, zy); ctx.restore(); }
  ctx.restore();
}

// ---------------------------------------------------------------- la CHIAVE D'ORO e la CAMPANELLA MAGICA
export function goldKey(ctx, x, y, s, rot, t, gk = 1) {
  if (gk > 0) { glow(ctx, x, y, 260 * s, 'rgba(255,214,90,0.9)', gk * (0.7 + 0.3 * Math.sin(t * 4))); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.8, d = (150 + 40 * Math.sin(t * 3 + i)) * s; sparkle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 20 * s, '#fff2a0', gk * (0.5 + 0.5 * Math.sin(t * 5 + i * 2))); } }
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // anello a quadrifoglio
  const bow = new Path2D(); for (const [dx, dy] of [[-28, -28], [28, -28], [-28, 28], [28, 28]]) bow.addPath(circle(-130 + dx, dy, 38)); tone(ctx, bow, GOLD, GOLDS, 6, 6, 6);
  flat(ctx, circle(-130, 0, 30), '#fff3c0', 5); flat(ctx, circle(-130, 0, 14), GOLDS, 4);
  tone(ctx, rrect(-80, -14, 200, 28, 12), GOLD, GOLDS, 0, 6, 6);
  tone(ctx, blob([[70, 10], [100, 10], [100, 56], [84, 56], [84, 36], [70, 36]], 0.05), GOLD, GOLDS, 0, 0, 5);
  tone(ctx, blob([[104, 10], [124, 10], [124, 44], [104, 44]], 0.05), GOLD, GOLDS, 0, 0, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(rrect(-70, -10, 160, 6, 3));
  ctx.restore();
}
export function magicBell(ctx, x, y, s, rot, t, gk = 1, ring = 0) {
  if (gk > 0) { glow(ctx, x, y, 240 * s, 'rgba(130,210,255,0.9)', gk * (0.7 + 0.3 * Math.sin(t * 4 + 1))); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - t * 0.8, d = (140 + 40 * Math.sin(t * 3 + i)) * s; sparkle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 18 * s, '#c8f0ff', gk * (0.5 + 0.5 * Math.sin(t * 5 + i * 2))); } }
  const sw = ring ? Math.sin(t * 22) * 0.35 * ring : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + sw); ctx.scale(s, s);
  tone(ctx, rrect(-16, -190, 32, 90, 14), '#8a6ad0', '#6a4ab0', 0, 0, 5); tone(ctx, circle(0, -196, 22), '#8a6ad0', '#6a4ab0', 0, 0, 5);
  const b = blob([[-26, -104], [26, -104], [60, -40], [80, 30], [110, 52], [-110, 52], [-80, 30], [-60, -40]], 0.5);
  tone(ctx, b, '#dfe8f4', '#a8b8cc', 16, 0, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(ellipse(-34, -30, 12, 40, 0.3));
  tone(ctx, rrect(-112, 44, 224, 22, 11), '#c8d4e4', '#98a8bc', 0, -4, 5);
  flat(ctx, circle(0 + sw * 60, 78, 18), '#a8b8cc', 5);
  ctx.restore();
  if (ring > 0) for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * ring; ctx.lineWidth = 6; ctx.strokeStyle = '#bfefff'; ctx.beginPath(); ctx.arc(x, y - 40 * s, (90 + k * 220) * s, -2.4, -0.7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - 40 * s, (90 + k * 220) * s, 0.7 + Math.PI - 0.7, Math.PI + 0.75); ctx.stroke(); ctx.restore(); }
}

// ---------------------------------------------------------------- foglie che volano (corsa)
export function leaves(ctx, t, n = 14, seed = 3, speed = 1) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const sp = (0.4 + R() * 0.6) * speed, k = (R() + t * sp * 0.35) % 1, x = X1 - k * (X1 - X0) * 1.1, y = 300 + R() * 1500 + Math.sin(t * 2 + i) * 60, r = t * (2 + R() * 3) + i;
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(r)));
    flat(ctx, blob([[0, -22], [14, 0], [0, 22], [-14, 0]], 0.6), ['#ff9f43', '#ffcf5a', '#e86a4a', '#c9a03a'][i % 4], 3); line(ctx, [[0, -18], [0, 18]], 2);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- IL CUSTODE DEL TEMPO: ometto minuscolo, barba bianca, lente sull'occhio
/** p: { t, mouth, blink, look, hands: [[x,y],[x,y]] (mani, coordinate locali), bow (0..1 inchino), hatTip, extra, heart } — piedi in (x,y), alto ~560 a s=1 */
export function custode(ctx, x, y, s, p = {}) {
  const t = p.t || 0, br = Math.sin(t * 2.2) * 3, m = clamp(p.mouth || 0), bow = p.bow || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (p.flip ? -1 : 1), s);
  ctx.fillStyle = 'rgba(20,10,40,0.22)'; ctx.fill(ellipse(0, -4, 90, 16));
  for (const q of [-1, 1]) { tone(ctx, rrect(q * 26 - 14, -110, 28, 100, 12), '#3b3550', '#2a2540', 0, 0, 5); tone(ctx, ellipse(q * 30 + q * 8, -8, 34, 16), '#8a5a3c', '#6d4129', 0, -4, 5); }
  ctx.save(); ctx.translate(0, -110); ctx.rotate(bow * 0.35); ctx.translate(0, 110);
  const sh = [-70, -270 + br], hands = p.hands || [[-80, -150], [80, -150]];
  const arm = (q) => { const [hx, hy] = hands[q < 0 ? 0 : 1]; tone(ctx, limb(q * 62, -260 + br, hx, hy, 34), '#3f8f9a', '#2f6f78', 0, 0, 5); tone(ctx, circle(hx, hy, 20), '#ffd6b8', '#f0b894', 0, 0, 5); };
  arm(-1);
  // giacca da orologiaio con bottoni d'ottone e catenella dell'orologio da taschino
  tone(ctx, blob([[-66, -280 + br], [66, -280 + br], [92, -110], [-92, -110]], 0.45), '#3f8f9a', '#2f6f78', 12, 0, 6);
  tone(ctx, blob([[-40, -200], [40, -200], [52, -112], [-52, -112]], 0.3), '#f2e6c8', '#ddd0ae', 0, -4, 4);
  for (let i = 0; i < 3; i++) flat(ctx, circle(0, -250 + i * 40 + br, 8), '#ffc93c', 3);
  curve(ctx, -40, -170, -10, -150, 22, -168, 4, '#ffc93c'); flat(ctx, circle(26, -168, 12), '#ffc93c', 3);
  arm(1);
  // testa
  const hy = -360 + br;
  ctx.save(); ctx.translate(0, hy); ctx.rotate(p.tilt || 0);
  for (const q of [-1, 1]) tone(ctx, ellipse(q * 82, 10, 18, 24), '#ffd6b8', '#f0b894', q * 4, 0, 5);
  tone(ctx, circle(0, 0, 82), '#ffd6b8', '#f0b894', 10, 6, 6);
  ctx.fillStyle = 'rgba(255,120,140,0.45)'; for (const q of [-1, 1]) ctx.fill(ellipse(q * 46, 20, 16, 10));
  // barba (si muove quando parla)
  const beard = fluffy(0, 64 + m * 6, 78, 70 + m * 8, 12, 0.1, t * 0.5);
  tone(ctx, beard, '#ffffff', '#dfe3ee', 0, 8, 5);
  if (m > 0.05) flat(ctx, ellipse(0, 46 + m * 6, 14 + m * 6, 4 + m * 14), '#7a2a3a', 4);
  for (const q of [-1, 1]) tone(ctx, blob([[0, 30], [q * 30, 22], [q * 62, 34], [q * 70, 20], [q * 40, 42], [0, 40]], 0.5), '#ffffff', '#dfe3ee', 0, 0, 4);
  tone(ctx, ellipse(0, 18, 20, 16), '#ffb89a', '#f09a7a', 0, 0, 4);
  const lk = p.look || [0, 0], bl = clamp(p.blink || 0);
  for (const q of [-1, 1]) {
    const ex = q * 32 + lk[0] * 5, ey = -14 + lk[1] * 4;
    if (bl > 0.8) curve(ctx, ex - 10, ey, ex, ey + 6, ex + 10, ey, 4); else { ctx.fillStyle = OUT; ctx.fill(ellipse(ex, ey, 8, 10 * (1 - bl))); ctx.fillStyle = '#fff'; ctx.fill(circle(ex - 3, ey - 4, 3)); }
    tone(ctx, fluffy(q * 34, -36, 24, 10, 6, 0.2), '#ffffff', '#dfe3ee', 0, 0, 4);
  }
  // lente (monocolo) sull'occhio destro
  ctx.lineWidth = 7; ctx.strokeStyle = '#ffc93c'; ctx.beginPath(); ctx.arc(32, -14, 24, 0, TAU); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(32, -14, 28, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(200,235,255,0.35)'; ctx.fill(circle(32, -14, 21)); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(ellipse(24, -22, 6, 3, -0.6));
  curve(ctx, 56, -8, 80, 40, 60, 90, 3, '#ffc93c');
  // cappellino con un ingranaggio
  ctx.save(); ctx.translate(0, -70); ctx.rotate(-0.08 - (p.hatTip || 0) * 0.5); ctx.translate((p.hatTip || 0) * 30, -(p.hatTip || 0) * 40);
  tone(ctx, rrect(-90, -10, 180, 24, 12), '#2f3f7a', '#22305e', 0, 0, 5); tone(ctx, rrect(-58, -80, 116, 76, 20), '#2f3f7a', '#22305e', 6, 0, 5);
  tone(ctx, rrect(-58, -26, 116, 16, 6), '#ffc93c', '#d99a1c', 0, 0, 4);
  ctx.restore();
  ctx.restore();
  ctx.restore();
  if (p.extra) p.extra(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------- bolla del ricordo
export function memBubble(ctx, x, y, r, k, t, fn, col = '#ffd84a') {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  glow(ctx, 0, 0, r * 1.6, col === '#ffd84a' ? 'rgba(255,214,90,0.6)' : 'rgba(130,210,255,0.6)');
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); fn(ctx); ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(ellipse(-r * 0.45, -r * 0.55, r * 0.28, r * 0.12, -0.6));
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 0.7; sparkle(ctx, Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, 16, '#fff', 0.5 + 0.5 * Math.sin(t * 4 + i)); }
  ctx.restore();
}
/** la clessidra del "minuto" */
export function hourglass(ctx, x, y, s, t, k = 1) {
  if (k <= 0) return;
  glow(ctx, x, y, 200 * s, 'rgba(160,220,255,0.8)', k * (0.7 + 0.3 * Math.sin(t * 4)));
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.rotate(Math.sin(t * 1.5) * 0.06);
  tone(ctx, rrect(-70, -110, 140, 22, 10), '#c08a4a', '#a06a2a', 0, 0, 5); tone(ctx, rrect(-70, 88, 140, 22, 10), '#c08a4a', '#a06a2a', 0, 0, 5);
  const g = blob([[-52, -88], [52, -88], [10, 0], [52, 88], [-52, 88], [-10, 0]], 0.25);
  flat(ctx, g, 'rgba(220,240,255,0.55)', 5);
  const f = (t * 0.25) % 1;
  ctx.save(); ctx.clip(g); ctx.fillStyle = '#ffd36b'; ctx.fillRect(-60, -88 + 70 * f, 120, 88 - 70 * f); ctx.fillRect(-60, 88 - 60 * f - 10, 120, 60 * f + 10); ctx.fillRect(-3, -10, 6, 98); ctx.restore();
  ctx.restore();
}
/** il gol più bello (dentro un ricordo) */
export function golScene(ctx, t, drawLeoFn) {
  ctx.fillStyle = vgrad(ctx, -300, 300, [[0, '#8fd0ff'], [0.55, '#d8f0ff'], [0.56, '#6cc46c'], [1, '#4aa04a']]); ctx.fillRect(-320, -320, 640, 640);
  ctx.save(); ctx.translate(120, 40);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { line(ctx, [[-90 + i * 30, -120], [-90 + i * 30, 40]], 3, 'rgba(255,255,255,0.7)'); } for (let j = 0; j < 6; j++) line(ctx, [[-90, -120 + j * 32], [90, -120 + j * 32]], 3, 'rgba(255,255,255,0.7)');
  line(ctx, [[-100, 40], [-100, -130], [100, -130], [100, 40]], 14, '#ffffff'); line(ctx, [[-100, 40], [-100, -130], [100, -130], [100, 40]], 4);
  ctx.restore();
  const k = (t * 0.6) % 1, bx = lerp(-60, 150, k), by = lerp(110, -40, k) - Math.sin(k * Math.PI) * 60;
  drawLeoFn(ctx, -130, 210, 0.4, k);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(t * 8); flat(ctx, circle(0, 0, 22), '#ffffff', 4); ctx.fillStyle = OUT; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.fill(circle(Math.cos(a) * 12, Math.sin(a) * 12, 5)); } ctx.restore();
}
/** effetto "riavvolgi": icona ◀◀ e righe orizzontali */
export function rewindFx(ctx, t, k = 1, W = 1080, H = 1920) {
  if (k <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 0.18 * k; ctx.fillStyle = '#9fd8ff'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.25 * k; ctx.fillStyle = '#fff'; const R = rng(Math.floor(t * 12)); for (let i = 0; i < 6; i++) ctx.fillRect(0, R() * H, W, 3 + R() * 8);
  ctx.globalAlpha = k * (0.75 + 0.25 * Math.sin(t * 8));
  ctx.translate(540, 330); const p = new Path2D(); for (const dx of [-10, 70]) { p.moveTo(dx, -50); p.lineTo(dx - 80, 0); p.lineTo(dx, 50); p.closePath(); }
  ctx.fillStyle = '#ffffff'; ctx.fill(p); ctx.lineWidth = 8; ctx.strokeStyle = '#1b3a6a'; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.fill(p);
  ctx.restore();
}
