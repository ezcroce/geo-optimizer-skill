// LEO – IL RAGAZZO CHE DIVENTA PIÙ FORTE CON I LIKE · mondo di Aetheria: fondali, creature, magie e interfaccia RPG.
import { TAU, clamp, lerp, smooth, easeOut, easeBack, rng, noise1, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow } from './draw.js';
import { vgrad } from './backgrounds.js';

export const ORDERS = [['FUOCO', '#ff5a3c'], ['ACQUA', '#3c9bff'], ['VENTO', '#5fd68a'], ['TERRA', '#c08a4a'], ['FULMINE', '#ffd83c'], ['OMBRA', '#7a52c8'], ['LUCE', '#fff2b0']];
export const CYAN = '#6ff3ff', VIOLET = '#b36bff', RED = '#ff4d6d', GOLD = '#ffd34d';
const XL = -600, XR = 1680, YT = -600, YB = 2520;

// ------------------------------------------------------------------ cielo
export function sky(ctx, t, o = {}) {
  const mode = o.mode || 'night';
  const st = mode === 'dawn'
    ? [[0, '#2a2470'], [0.35, '#6a4bb8'], [0.62, '#ff8fb0'], [0.8, '#ffc98a'], [1, '#ffe3a8']]
    : [[0, '#070a24'], [0.45, '#15235a'], [0.8, '#2b4880'], [1, '#3d5f94']];
  ctx.fillStyle = vgrad(ctx, YT, o.y1 || 1500, st); ctx.fillRect(XL, YT, XR - XL, YB - YT);
  const R = rng(o.seed || 11);
  for (let i = 0; i < 120; i++) { const x = XL + R() * (XR - XL), y = YT + R() * 1500, r = 1.5 + R() * 3.5; ctx.globalAlpha = (mode === 'dawn' ? 0.25 : 0.85) * (0.5 + 0.5 * Math.sin(t * (1 + R() * 3) + i)) * (y < 1100 ? 1 : 0.4); ctx.fillStyle = '#fff'; ctx.fill(circle(x, y, r)); }
  ctx.globalAlpha = 1;
  if (mode === 'dawn') { glow(ctx, o.sunX ?? 700, o.sunY ?? 1180, 900, 'rgba(255,220,160,0.95)', 0.8); flat(ctx, circle(o.sunX ?? 700, o.sunY ?? 1180, 120), '#fff4d6', 0); }
  else if (o.moon !== false) {
    const mx = o.moonX ?? 780, my = o.moonY ?? 420;
    glow(ctx, mx, my, 520, 'rgba(170,200,255,0.8)', 0.7); flat(ctx, circle(mx, my, 120), '#eef3ff', 0);
    ctx.fillStyle = 'rgba(160,180,220,0.35)'; ctx.fill(circle(mx - 34, my - 20, 26)); ctx.fill(circle(mx + 30, my + 34, 18)); ctx.fill(circle(mx + 40, my - 40, 12));
  }
  // nuvole morbide
  for (let i = 0; i < 7; i++) {
    const x = ((R() * 2200 + t * (12 + i * 4)) % 2600) - 700, y = 250 + R() * 900, w = 260 + R() * 260;
    ctx.fillStyle = mode === 'dawn' ? 'rgba(255,190,210,0.55)' : 'rgba(90,110,170,0.35)';
    for (const [dx, dy, r] of [[0, 0, 1], [0.5, -0.25, 0.8], [1, 0, 0.9], [0.45, 0.15, 1]]) ctx.fill(ellipse(x + dx * w, y + dy * w * 0.3, w * 0.45 * r, w * 0.2 * r));
  }
  if (o.black) {           // il cielo diventa nero: buio viola con lampi lontani
    const k = o.black;
    ctx.fillStyle = `rgba(6,2,14,${0.92 * k})`; ctx.fillRect(XL, YT, XR - XL, YB - YT);
    for (let i = 0; i < 6; i++) { const a = t * 0.3 + i; const x = 540 + Math.cos(a) * 700, y = 500 + Math.sin(a * 1.3) * 300; glow(ctx, x, y, 500, 'rgba(110,40,180,0.6)', k * 0.5); }
    const fl = Math.max(0, Math.sin(t * 2.7) * Math.sin(t * 7.1)); glow(ctx, 300, 300, 800, 'rgba(160,90,255,0.7)', k * fl * 0.6);
  }
}

// ------------------------------------------------------------------ regno: montagne, castelli, isole sospese, torri, draghi
export function mountains(ctx, t, o = {}) {
  const px = o.px || 0, base = o.y ?? 1500;
  const layers = o.night ? [['#1b2550', 0.2, 420], ['#141b3e', 0.45, 300], ['#0e1430', 0.8, 200]] : [['#9a7ad0', 0.2, 420], ['#7a5ab8', 0.45, 300], ['#5a3f98', 0.8, 200]];
  layers.forEach(([col, p, hh], li) => {
    const R = rng(31 + li); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(XL, YB);
    for (let x = XL; x <= XR + 200; x += 160 + R() * 120) ctx.lineTo(x - px * p * 400, base - li * -60 - hh * (0.5 + R()));
    ctx.lineTo(XR + 400, YB); ctx.closePath(); ctx.fill();
  });
}
export function castle(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wall = o.col || '#e9e1ff', wallS = o.colS || '#b6a8e6', roof = o.roof || '#5b4bd1', roofS = o.roofS || '#3d2fa0', win = o.win || '#ffd77a';
  const towers = o.towers || [[-150, 260, 46], [-60, 380, 58], [60, 330, 52], [160, 240, 44]];
  tone(ctx, rrect(-190, -170, 380, 170, 6), wall, wallS, 14, 0, 5);
  for (const [tx, th, tw] of towers) {
    tone(ctx, rrect(tx - tw, -th, tw * 2, th, 4), wall, wallS, tw * 0.35, 0, 5);
    tone(ctx, blob([[tx - tw * 1.25, -th], [tx, -th - tw * 2.6], [tx + tw * 1.25, -th]], 0.05), roof, roofS, tw * 0.4, 0, 5);
    flat(ctx, rrect(tx - 9, -th + 40, 18, 30, 9), win, 0);
    line(ctx, [[tx, -th - tw * 2.6], [tx, -th - tw * 2.6 - 40]], 4); flat(ctx, blob([[tx, -th - tw * 2.6 - 40], [tx + 34, -th - tw * 2.6 - 30], [tx, -th - tw * 2.6 - 20]], 0.1), o.flag || '#ff6b8a', 3);
  }
  flat(ctx, rrect(-28, -90, 56, 90, 28), '#3b2a55', 4);
  for (const wx of [-120, 110]) flat(ctx, rrect(wx - 10, -130, 20, 34, 10), win, 0);
  ctx.restore();
}
export function floatingIsland(ctx, x, y, s, t, o = {}) {
  const bob = Math.sin(t * 0.8 + x * 0.01) * 14;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  if (o.waterfall !== false) { ctx.fillStyle = 'rgba(180,230,255,0.55)'; ctx.fillRect(110, -10, 26, 360); for (let i = 0; i < 6; i++) { const k = (t * 1.2 + i / 6) % 1; ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.fillRect(112, -10 + k * 360, 22, 22); } }
  tone(ctx, blob([[-260, 0], [260, 0], [170, 120], [60, 300], [0, 380], [-80, 260], [-190, 110]], 0.5), o.rock || '#8a6a9a', o.rockS || '#5e4470', -30, 0, 6);
  tone(ctx, blob([[-275, 6], [-200, -26], [0, -36], [200, -26], [275, 6], [0, 26]], 0.6), '#7ad68a', '#4fae66', 0, -8, 6);
  for (const cx of [-200, -150, 190]) { flat(ctx, circle(cx, -40, 30), '#5fc07a', 4); }
  if (o.castle !== false) castle(ctx, 0, -20, o.cs || 0.75, o);
  ctx.restore();
  glow(ctx, x, y + bob + 180 * s, 260 * s, 'rgba(180,140,255,0.6)', 0.35);
}
export function magicTower(ctx, x, y, s, t, col = CYAN) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, blob([[-70, 0], [70, 0], [44, -700], [-44, -700]], 0.05), '#d8d0f2', '#a89cd0', 22, 0, 6);
  for (let i = 1; i < 6; i++) line(ctx, [[-66 + i * 4, -i * 120], [66 - i * 4, -i * 120]], 4, 'rgba(59,37,48,0.5)');
  tone(ctx, rrect(-70, -740, 140, 50, 12), '#b0a4dc', '#8a7cc0', 0, 0, 6);
  const fy = -840 + Math.sin(t * 2) * 12;
  glow(ctx, 0, fy, 260, col, 0.8);
  flat(ctx, blob([[0, fy - 70], [36, fy], [0, fy + 70], [-36, fy]], 0.05), '#ffffff', 5, col);
  ctx.save(); ctx.translate(0, fy); for (let i = 0; i < 3; i++) { ctx.rotate(t * 0.8 + i * 2.1); ctx.strokeStyle = col; ctx.globalAlpha = 0.6; ctx.lineWidth = 4; ctx.stroke(ellipse(0, 0, 120, 34)); } ctx.restore();
  ctx.restore();
}
export function dragon(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const f = Math.sin(t * (o.flap || 5)), body = o.col || '#3f8f8a', bodyS = o.colS || '#2a6663', belly = o.belly || '#f2d38a', wing = o.wing || '#5ab3a8';
  // ala dietro
  ctx.save(); ctx.translate(-10, -30); ctx.rotate(-0.3 - f * 0.6);
  tone(ctx, blob([[0, 0], [-80, -260], [-20, -230], [40, -300], [80, -220], [150, -250], [120, -40]], 0.25), wing, bodyS, 0, 0, 5); ctx.restore();
  // coda
  ctx.lineCap = 'round'; ctx.strokeStyle = '#3b2530'; ctx.lineWidth = 48; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-240, 40 + f * 20, -380, -30 + f * 30); ctx.stroke();
  ctx.strokeStyle = body; ctx.lineWidth = 38; ctx.stroke();
  flat(ctx, blob([[-380, -30 + f * 30], [-440, -70 + f * 30], [-420, -10 + f * 30]], 0.1), bodyS, 4);
  // corpo
  tone(ctx, ellipse(0, 0, 130, 64, -0.08), body, bodyS, 0, 18, 6);
  ctx.save(); ctx.clip(ellipse(0, 0, 130, 64, -0.08)); ctx.fillStyle = belly; ctx.fill(ellipse(10, 46, 120, 30)); ctx.restore();
  // collo e testa
  ctx.strokeStyle = '#3b2530'; ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(90, -20); ctx.quadraticCurveTo(170, -60, 210, -130); ctx.stroke(); ctx.strokeStyle = body; ctx.lineWidth = 40; ctx.stroke();
  ctx.save(); ctx.translate(220, -140);
  tone(ctx, blob([[-40, -30], [30, -40], [110, -10], [100, 20], [20, 30], [-40, 20]], 0.6), body, bodyS, 0, 10, 6);
  flat(ctx, blob([[-20, -34], [-60, -90], [0, -40]], 0.1), belly, 4); flat(ctx, blob([[10, -38], [-10, -96], [30, -40]], 0.1), belly, 4);
  flat(ctx, ellipse(30, -10, 14, 10), '#fff6c0', 3); flat(ctx, ellipse(33, -10, 4, 9), '#1a1020', 0);
  if (o.fire) { glow(ctx, 160, 0, 200, 'rgba(255,150,60,0.9)', o.fire); }
  ctx.restore();
  // zampe
  for (const lx of [-40, 50]) tone(ctx, rrect(lx - 14, 40, 28, 50, 14), body, bodyS, 0, 6, 5);
  // ala davanti
  ctx.save(); ctx.translate(20, -40); ctx.rotate(0.2 + f * 0.7);
  tone(ctx, blob([[0, 0], [-60, -300], [0, -260], [70, -340], [110, -250], [190, -280], [150, -40]], 0.25), wing, bodyS, -16, 0, 6);
  line(ctx, [[0, 0], [70, -330]], 5); line(ctx, [[0, 0], [185, -275]], 5);
  ctx.restore();
  ctx.restore();
}
export function kingdom(ctx, t, o = {}) {
  const px = o.px || 0;
  sky(ctx, t, { mode: 'dawn', sunX: 760, sunY: 1280 });
  mountains(ctx, t, { px, y: 1560 });
  ctx.save(); ctx.translate(-px * 120, 0);
  floatingIsland(ctx, 170, 760, 0.6, t, { cs: 0.7, roof: '#d14b6b', roofS: '#a03050' });
  floatingIsland(ctx, 880, 560, 0.75, t, { cs: 0.85 });
  floatingIsland(ctx, 620, 1040, 0.4, t, { castle: false, waterfall: true });
  ctx.restore();
  ctx.save(); ctx.translate(-px * 220, 0);
  magicTower(ctx, 40, 1820, 0.8, t, '#ff8a5c'); magicTower(ctx, 1060, 1860, 0.85, t, CYAN);
  tone(ctx, blob([[200, 1700], [420, 1420], [540, 1380], [680, 1430], [880, 1700]], 0.4), '#6a4fa8', '#523a8a', 30, 0, 6);
  castle(ctx, 540, 1460, 0.72, { towers: [[-210, 300, 50], [-100, 470, 62], [0, 600, 70], [110, 430, 60], [220, 290, 48]], flag: '#ffd34d' });
  ctx.restore();
  ctx.fillStyle = vgrad(ctx, 1500, 2400, [[0, 'rgba(255,190,200,0)'], [0.3, 'rgba(255,190,200,0.55)'], [1, '#6a4bb8']]); ctx.fillRect(XL, 1500, XR - XL, 1000);
}

// ------------------------------------------------------------------ sala della cerimonia
export function hall(ctx, t, o = {}) {
  const px = o.px || 0;
  ctx.fillStyle = vgrad(ctx, YT, 1500, [[0, '#2a1d52'], [1, '#4b3a7e']]); ctx.fillRect(XL, YT, XR - XL, YB - YT);
  ctx.save(); ctx.translate(-px * 80, 0);
  // finestre gotiche con i colori dei sette ordini
  ORDERS.forEach(([n, c], i) => {
    const x = -260 + i * 267, y = 300;
    flat(ctx, blob([[x - 80, y + 600], [x - 80, y + 120], [x, y - 40], [x + 80, y + 120], [x + 80, y + 600]], 0.15), '#1a1236', 8, '#6b5a9e');
    ctx.save(); ctx.globalAlpha = 0.85; flat(ctx, blob([[x - 64, y + 590], [x - 64, y + 130], [x, y - 10], [x + 64, y + 130], [x + 64, y + 590]], 0.15), c, 0); ctx.restore();
    line(ctx, [[x, y], [x, y + 590]], 6, '#1a1236'); line(ctx, [[x - 64, y + 300], [x + 64, y + 300]], 6, '#1a1236');
    // raggi di luce
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x, y + 300, x + 260, 1700); g.addColorStop(0, c + '55'); g.addColorStop(1, c + '00'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - 60, y + 300); ctx.lineTo(x + 60, y + 300); ctx.lineTo(x + 330, 1750); ctx.lineTo(x + 90, 1750); ctx.fill(); ctx.restore();
  });
  // stendardi
  ORDERS.forEach(([n, c], i) => { if (i % 2) return; const x = -130 + i * 267; tone(ctx, blob([[x - 50, 1000], [x + 50, 1000], [x + 50, 1260], [x, 1220], [x - 50, 1260]], 0.05), c, 'rgba(0,0,0,0.25)', 14, 0, 5); flat(ctx, circle(x, 1100, 26), '#fff', 4); });
  ctx.restore();
  // pavimento
  ctx.fillStyle = vgrad(ctx, 1450, 2400, [[0, '#5c4a8e'], [1, '#2a1f4a']]); ctx.fillRect(XL, 1450, XR - XL, YB - 1450);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 3;
  for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 60, 1450); ctx.lineTo(540 + i * 320, 2500); ctx.stroke(); }
  for (let j = 0; j < 8; j++) { const y = 1450 + Math.pow(j / 8, 1.6) * 1000; ctx.beginPath(); ctx.moveTo(XL, y); ctx.lineTo(XR, y); ctx.stroke(); }
  // cerchio magico
  if (o.circle !== false) {
    ctx.save(); ctx.translate(540, 1720); ctx.scale(1, 0.32);
    ctx.strokeStyle = o.circleCol || 'rgba(140,220,255,0.7)'; ctx.lineWidth = 8; ctx.stroke(circle(0, 0, 420)); ctx.lineWidth = 4; ctx.stroke(circle(0, 0, 360));
    ctx.rotate(t * 0.3); for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(360, 0); ctx.lineTo(420, 0); ctx.stroke(); }
    ctx.restore();
  }
}
export function crystal(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  tone(ctx, blob([[-90, 0], [90, 0], [60, -40], [50, -300], [80, -330], [-80, -330], [-50, -300], [-60, -40]], 0.1), '#c9bfe6', '#9a8cc6', 18, 0, 6);
  const fy = -520 + Math.sin(t * 1.8) * 10, col = o.dead ? '#8b8f9e' : (o.col || '#9fe8ff'), k = o.dead ? 0 : (o.k ?? 1);
  if (k > 0) { glow(ctx, 0, fy, 420, col, 0.8 * k); }
  const P = blob([[0, fy - 190], [90, fy - 60], [70, fy + 120], [0, fy + 170], [-70, fy + 120], [-90, fy - 60]], 0.02);
  tone(ctx, P, o.dead ? '#a3a7b5' : '#ffffff', col, 40, 0, 7);
  ctx.save(); ctx.clip(P); ctx.globalAlpha = 0.5; ctx.fillStyle = col; ctx.fill(blob([[0, fy - 190], [20, fy], [0, fy + 170], [-70, fy + 120], [-90, fy - 60]], 0.02)); ctx.restore();
  line(ctx, [[0, fy - 190], [0, fy + 170]], 3, 'rgba(59,37,48,0.5)');
  if (o.crack) { const c = o.crack; line(ctx, [[-30, fy - 80], [-6, fy - 30], [-34, fy + 10], [-4, fy + 70 * c]], 5, '#3b2530'); }
  if (k > 0) for (let i = 0; i < 8; i++) { const a = t * 1.5 + i * 0.8; sparkle(ctx, Math.cos(a) * 160, fy + Math.sin(a * 1.3) * 160, 14, '#fff', 0.5 + 0.5 * Math.sin(t * 4 + i)); }
  ctx.restore();
}
export function cape(ctx, x, y, s, t, col, colS) {
  // mantello dietro un personaggio disegnato con drawLeo (stessa origine e scala)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = Math.sin(t * 2.5 + x) * 14;
  tone(ctx, blob([[-104, -400], [104, -400], [150 + w, -60], [60, -40 + w], [0, -60], [-60, -40 - w], [-150 - w, -60]], 0.35), col, colS, -30, 0, 6);
  ctx.restore();
}
export function oldMage(ctx, x, y, s, p = {}) {
  const t = p.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (p.flip ? -1 : 1), s);
  // bastone
  ctx.save(); ctx.rotate(p.staffRot ?? 0.08); line(ctx, [[230, 0], [230, -1050]], 26, '#3b2530'); line(ctx, [[230, 0], [230, -1050]], 16, '#8a5a3a');
  glow(ctx, 230, -1110, 220, 'rgba(140,220,255,0.9)', 0.8 + 0.2 * Math.sin(t * 5)); flat(ctx, blob([[230, -1190], [270, -1110], [230, -1040], [190, -1110]], 0.05), '#e8fbff', 5, '#3b9bd1'); ctx.restore();
  // tunica
  tone(ctx, blob([[-130, -620], [130, -620], [220, -40], [0, 0], [-220, -40]], 0.4), '#5a3fb8', '#3f2a8a', 30, 0, 6);
  line(ctx, [[-200, -36], [0, 0], [200, -36]], 14, GOLD);
  line(ctx, [[0, -600], [0, -10]], 12, GOLD);
  // maniche e mani
  const hands = p.hands || [[-200, -360], [210, -420]];
  for (const [hx, hy] of hands) { const sx = hx < 0 ? -110 : 110; ctx.save(); tone(ctx, blob([[sx * 0.9, -600], [sx * 1.25, -560], [hx * 1.1, hy + 40], [hx * 0.8, hy - 30]], 0.5), '#5a3fb8', '#3f2a8a', 0, 0, 6); ctx.restore(); tone(ctx, circle(hx, hy, 34), '#ffd9bd', '#efb08f', 0, 8, 5); }
  // testa
  const hy = -760, look = p.look || [0, 0];
  tone(ctx, ellipse(0, hy, 120, 132), '#ffd9bd', '#efb08f', 18, 0, 6);
  // barba
  tone(ctx, blob([[-120, hy - 10], [-80, hy + 60], [-110, hy + 150], [-60, hy + 280], [0, hy + 360], [60, hy + 280], [110, hy + 150], [80, hy + 60], [120, hy - 10], [60, hy + 30], [0, hy + 40], [-60, hy + 30]], 0.6), '#ffffff', '#d8d6e6', 16, 0, 6);
  // bocca (sotto i baffi)
  const m = p.mouth || 0;
  if (m > 0.05 || p.expr === 'shock') flat(ctx, ellipse(0, hy + 70, 26, 10 + 30 * Math.max(m, p.expr === 'shock' ? 0.5 : 0)), '#7a2a3a', 4);
  tone(ctx, blob([[0, hy + 36], [-50, hy + 30], [-110, hy + 60], [-60, hy + 56], [0, hy + 52], [60, hy + 56], [110, hy + 60], [50, hy + 30]], 0.7), '#ffffff', '#e2e0ee', 0, 0, 5);
  // occhi
  const sh = p.expr === 'shock', bl = p.blink || 0;
  for (const sx of [-1, 1]) {
    const ex = sx * 44, ey = hy - 20;
    if (bl > 0.6) { line(ctx, [[ex - 20, ey], [ex + 20, ey]], 6); continue; }
    flat(ctx, ellipse(ex, ey, 24, sh ? 30 : 24), '#fff', 5);
    flat(ctx, circle(ex + look[0] * 8, ey + look[1] * 8, sh ? 8 : 12), '#2a3a5a', 0);
    // sopracciglia folte
    tone(ctx, blob([[ex - 40 * sx, ey - (sh ? 58 : 40)], [ex + 34 * sx, ey - (sh ? 50 : 44)], [ex + 30 * sx, ey - (sh ? 36 : 30)], [ex - 30 * sx, ey - (sh ? 40 : 26)]], 0.6), '#ffffff', '#d8d6e6', 0, 0, 4);
  }
  tone(ctx, ellipse(0, hy + 10, 22, 18), '#ffc4a6', '#efa88a', 0, 6, 4);
  // cappello a punta con stelle
  tone(ctx, ellipse(0, hy - 90, 190, 40), '#4a2f9e', '#35207a', 0, 10, 6);
  tone(ctx, blob([[-110, hy - 100], [110, hy - 100], [60, hy - 300], [150, hy - 430], [-10, hy - 330], [-60, hy - 200]], 0.4), '#5a3fb8', '#3f2a8a', 24, 0, 6);
  line(ctx, [[-108, hy - 112], [108, hy - 112]], 14, GOLD);
  for (const [sx, sy] of [[-30, hy - 190], [30, hy - 260], [-10, hy - 150]]) sparkle(ctx, sx, sy, 18, GOLD, 1);
  ctx.restore();
}

// ------------------------------------------------------------------ foresta di notte
function pine(ctx, x, y, h, col) {
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 4; i++) { const yy = y - h * (0.18 + i * 0.22), w = h * (0.32 - i * 0.06); ctx.moveTo(x - w, yy + h * 0.2); ctx.lineTo(x, yy - h * 0.18); ctx.lineTo(x + w, yy + h * 0.2); }
  ctx.fill(); ctx.fillRect(x - h * 0.03, y - h * 0.2, h * 0.06, h * 0.2);
}
export function forest(ctx, t, o = {}) {
  const px = o.px || 0;
  if (!o.noSky) sky(ctx, t, { mode: 'night', moonX: o.moonX ?? 760, moonY: o.moonY ?? 380, black: o.black, moon: o.moon });
  const layers = [['#1a2856', 0.15, 1350, 360, 22], ['#121d40', 0.35, 1480, 520, 14], ['#0b1330', 0.6, 1640, 700, 9]];
  layers.forEach(([col, p, base, h, n], li) => {
    const R = rng(70 + li); ctx.save(); ctx.translate(-px * p * 500, 0);
    ctx.fillStyle = col; ctx.fillRect(XL - 400, base - 10, XR - XL + 800, YB - base);
    for (let i = 0; i < n; i++) pine(ctx, XL - 300 + (i + R() * 0.6) * (XR - XL + 600) / n, base + R() * 30, h * (0.7 + R() * 0.6), col);
    ctx.restore();
    if (li === 0 && o.fog !== false) { ctx.fillStyle = vgrad(ctx, base - 200, base + 120, [[0, 'rgba(120,150,220,0)'], [0.6, 'rgba(120,150,220,0.25)'], [1, 'rgba(120,150,220,0)']]); ctx.fillRect(XL, base - 200, XR - XL, 320); }
  });
  // terreno
  ctx.fillStyle = vgrad(ctx, 1700, 2400, [[0, '#14203f'], [1, '#070b1c']]); ctx.fillRect(XL, 1700, XR - XL, YB - 1700);
  const R = rng(9); ctx.strokeStyle = '#22325e'; ctx.lineWidth = 5;
  for (let i = 0; i < 60; i++) { const x = XL + R() * (XR - XL) - px * 300, y = 1720 + R() * 600; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y - 26); ctx.moveTo(x, y); ctx.lineTo(x + 10, y - 22); ctx.stroke(); }
  // raggi di luna
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 * (1 - (o.black || 0));
  for (let i = 0; i < 3; i++) { const g = ctx.createLinearGradient(0, 300, 0, 1900); g.addColorStop(0, 'rgba(170,200,255,0.8)'); g.addColorStop(1, 'rgba(170,200,255,0)'); ctx.fillStyle = g; ctx.beginPath(); const x = 640 + i * 140 - px * 100; ctx.moveTo(x, 300); ctx.lineTo(x + 60, 300); ctx.lineTo(x - 200 + i * 40, 1900); ctx.lineTo(x - 360 + i * 40, 1900); ctx.fill(); }
  ctx.restore();
  // lucciole
  if (o.flies !== false) for (let i = 0; i < 18; i++) { const a = t * 0.5 + i * 1.7; sparkle(ctx, ((i * 137 + Math.sin(a) * 60 - px * 400) % 1300 + 1300) % 1300 - 110, 1200 + ((i * 89) % 600) + Math.cos(a * 1.3) * 40, 8, '#c8ff8a', 0.4 + 0.4 * Math.sin(t * 3 + i)); }
  // tronchi in primo piano ai lati
  if (o.trunks !== false) { ctx.save(); ctx.translate(-px * 120, 0); for (const [x, w] of [[-120, 170], [1210, 200]]) { ctx.fillStyle = '#05081a'; ctx.fillRect(x - w / 2, YT, w, YB - YT); } ctx.restore(); }
}
export function eyesInDark(ctx, x, y, s, t, k, col = RED) {
  if (k <= 0) return;
  for (const sx of [-1, 1]) {
    const ex = x + sx * 46 * s;
    glow(ctx, ex, y, 90 * s, col, k);
    ctx.save(); ctx.globalAlpha = k; ctx.translate(ex, y); ctx.rotate(sx * 0.3); flat(ctx, ellipse(0, 0, 26 * s, 8 * s * k + 1), '#fff', 0); ctx.restore();
  }
}

// ------------------------------------------------------------------ mostro d'ombra
export function beast(ctx, x, y, s, t, o = {}) {
  const dis = o.dissolve || 0; if (dis >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.translate(0, -(o.lunge || 0) * 40); ctx.rotate((o.lunge || 0) * -0.08);
  ctx.globalAlpha = 1 - dis;
  const eyeCol = o.eyeCol || RED, base = o.col || '#120a26';
  glow(ctx, 0, -380, 620, 'rgba(120,40,200,0.55)', 0.6);
  // corpo fumoso
  const pts = [];
  for (let i = 0; i < 36; i++) {
    const a = Math.PI + i / 35 * Math.PI, top = Math.sin(i / 35 * Math.PI);
    const r = 1 + 0.13 * noise1(i * 0.9 + t * 3) + (i % 3 === 0 ? 0.1 * top : 0);
    pts.push([Math.cos(a) * 380 * r, -40 + Math.sin(a) * 560 * r]);
  }
  pts.push([340, 0], [-340, 0]);
  const body = blob(pts, 0.5);
  ctx.fillStyle = base; ctx.fill(body);
  ctx.save(); ctx.clip(body); const g = ctx.createRadialGradient(0, -520, 40, 0, -300, 560); g.addColorStop(0, 'rgba(90,40,160,0.65)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-500, -900, 1000, 900); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(170,110,255,0.8)'; ctx.stroke(body);
  // artigli
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(sx * 300, -30 - (o.claw && sx > 0 ? o.claw * 260 : 0)); ctx.rotate(sx * (o.claw && sx > 0 ? -0.9 * o.claw : 0));
    flat(ctx, blob([[-70, 0], [70, 0], [60, -120], [-60, -120]], 0.5), base, 5, 'rgba(170,110,255,0.8)');
    for (let i = -1; i <= 1; i++) flat(ctx, blob([[i * 40 - 12, 0], [i * 40 + 12, 0], [i * 46 + 4, 60]], 0.05), '#e9e4ff', 4, '#3b2530');
    ctx.restore();
  }
  // occhi
  const ey = -560, eo = o.eyes ?? 1;
  for (const sx of [-1, 1]) {
    glow(ctx, sx * 110, ey, 160, eyeCol, eo);
    ctx.save(); ctx.translate(sx * 110, ey); ctx.rotate(sx * 0.35); flat(ctx, ellipse(0, 0, 62, 20 * eo + 1), '#fff2f4', 0); flat(ctx, ellipse(0, 0, 50, 13 * eo + 1), eyeCol, 0); ctx.restore();
  }
  // bocca con zanne
  const op = o.open ?? 0.3, my = -360;
  const mouth = blob([[-170, my], [0, my - 30], [170, my], [120, my + 60 + op * 160], [0, my + 90 + op * 200], [-120, my + 60 + op * 160]], 0.5);
  ctx.fillStyle = '#3a0a1e'; ctx.fill(mouth); glow(ctx, 0, my + 80, 200, 'rgba(255,60,90,0.7)', 0.5 + op * 0.5);
  ctx.save(); ctx.clip(mouth); ctx.fillStyle = '#f4f0ff';
  for (let i = 0; i < 7; i++) { const tx = -150 + i * 50; ctx.beginPath(); ctx.moveTo(tx - 20, my - 30); ctx.lineTo(tx + 20, my - 30); ctx.lineTo(tx, my + 50); ctx.fill(); }
  for (let i = 0; i < 6; i++) { const tx = -125 + i * 50, by = my + 100 + op * 200; ctx.beginPath(); ctx.moveTo(tx - 18, by + 40); ctx.lineTo(tx + 18, by + 40); ctx.lineTo(tx, by - 30); ctx.fill(); }
  ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a0610'; ctx.stroke(mouth);
  ctx.restore();
  // fumo che sale / dissoluzione
  const R = rng(o.seed || 5);
  for (let i = 0; i < 26; i++) {
    const k = (t * 0.4 + R()) % 1, px = x + (R() - 0.5) * 760 * s, py = y - (200 + R() * 500) * s - k * 300 * s;
    ctx.fillStyle = `rgba(30,10,60,${0.45 * (1 - k) * (1 - dis)})`; ctx.fill(circle(px, py, (30 + R() * 40) * s * (1 - k * 0.5)));
  }
  if (dis > 0) for (let i = 0; i < 70; i++) {
    const a = R() * TAU, d = (100 + R() * 600) * s * (0.3 + dis), px = x + Math.cos(a) * d, py = y - 380 * s + Math.sin(a) * d * 0.8 - dis * 300 * s;
    sparkle(ctx, px, py, (10 + R() * 18) * s * 1.5, R() > 0.5 ? '#ffb24a' : '#b36bff', (1 - dis) * 1.2);
  }
}

/** solo gli occhi luminosi del mostro (si ridisegnano sopra la gradazione notturna) */
export function beastEyes(ctx, x, y, s, t, o = {}) {
  const dis = o.dissolve || 0; if (dis >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.translate(0, -(o.lunge || 0) * 40); ctx.rotate((o.lunge || 0) * -0.08);
  ctx.globalAlpha = 1 - dis; const eo = o.eyes ?? 1, eyeCol = o.eyeCol || RED;
  for (const sx of [-1, 1]) { glow(ctx, sx * 110, -560, 170, eyeCol, eo * 0.9); ctx.save(); ctx.translate(sx * 110, -560); ctx.rotate(sx * 0.35); flat(ctx, ellipse(0, 0, 62, 20 * eo + 1), '#fff2f4', 0); flat(ctx, ellipse(0, 0, 50, 13 * eo + 1), eyeCol, 0); flat(ctx, ellipse(0, 0, 30, 7 * eo + 1), '#ffffff', 0); ctx.restore(); }
  ctx.restore();
}

// ------------------------------------------------------------------ magie
export function fireOrb(ctx, x, y, r, t, k = 1) {
  if (k <= 0 || r <= 0) return;
  glow(ctx, x, y, r * 4, 'rgba(255,120,40,0.9)', k);
  glow(ctx, x, y, r * 2.2, 'rgba(255,200,80,0.95)', k);
  ctx.save(); ctx.globalAlpha = k;
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU + t * 3, rr = r * (1.05 + 0.35 * Math.abs(noise1(i * 1.3 + t * 6)));
    ctx.fillStyle = i % 2 ? '#ff7a2a' : '#ffb03a';
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.3) * r * 0.7, y + Math.sin(a - 0.3) * r * 0.7); ctx.quadraticCurveTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr * 1.4, x + Math.cos(a + 0.3) * r * 0.7, y + Math.sin(a + 0.3) * r * 0.7); ctx.fill();
  }
  ctx.fillStyle = '#ff9a2e'; ctx.fill(circle(x, y, r)); ctx.fillStyle = '#ffd25a'; ctx.fill(circle(x - r * 0.1, y - r * 0.1, r * 0.72)); ctx.fillStyle = '#fff6d0'; ctx.fill(circle(x - r * 0.15, y - r * 0.15, r * 0.42));
  ctx.restore();
  const R = rng(3);
  for (let i = 0; i < 12; i++) { const kk = (t * 1.6 + R()) % 1; sparkle(ctx, x + (R() - 0.5) * r * 2.4, y - kk * r * 2.4 + r, 6 + R() * 10, '#ffd36a', (1 - kk) * k); }
}
export function explosion(ctx, x, y, r, k, t) {
  if (k <= 0 || k >= 1) return;
  const e = easeOut(k);
  glow(ctx, x, y, r * 2.4 * e + 10, 'rgba(255,230,180,1)', (1 - k) * 1.3);
  ctx.save(); ctx.globalAlpha = (1 - k) * 0.6; ctx.strokeStyle = '#fff2c8'; ctx.lineWidth = 18 * (1 - k) + 2; ctx.stroke(circle(x, y, r * e * 1.6)); ctx.strokeStyle = '#ff9a3a'; ctx.lineWidth = 10 * (1 - k) + 2; ctx.stroke(circle(x, y, r * e * 1.2)); ctx.restore();
  const R = rng(17);
  for (let i = 0; i < 40; i++) { const a = R() * TAU, d = r * e * (0.6 + R() * 1.4); sparkle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, (14 + R() * 26) * (1 - k * 0.6), R() > 0.4 ? '#ffb24a' : '#fff2c8', 1 - k); }
  for (let i = 0; i < 10; i++) { const a = R() * TAU, d = r * e * (0.4 + R() * 0.9); ctx.fillStyle = `rgba(60,30,70,${0.5 * (1 - k)})`; ctx.fill(circle(x + Math.cos(a) * d, y + Math.sin(a) * d - k * 100, r * 0.3 * (0.5 + k))); }
}
function jag(R, x0, y0, x1, y1, n, amp) { const pts = [[x0, y0]]; for (let i = 1; i < n; i++) { const k = i / n; pts.push([lerp(x0, x1, k) + (R() - 0.5) * amp, lerp(y0, y1, k) + (R() - 0.5) * amp * 0.3]); } pts.push([x1, y1]); return pts; }
export function bolt(ctx, x0, y0, x1, y1, t, seed, w = 1, a = 1) {
  if (a <= 0) return;
  const R = rng(seed + Math.floor(t * 18) * 7);
  const main = jag(R, x0, y0, x1, y1, 12, 160 * w);
  const draw = (pts, lw) => { ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; line(ctx, pts, lw * 5, 'rgba(110,190,255,0.35)'); line(ctx, pts, lw * 2.2, 'rgba(150,220,255,0.8)'); line(ctx, pts, lw, '#ffffff'); ctx.restore(); };
  draw(main, 14 * w);
  for (let b = 0; b < 5; b++) { const i = 2 + Math.floor(R() * 8), [bx, by] = main[i]; draw(jag(R, bx, by, bx + (R() - 0.5) * 600 * w, by + 200 + R() * 400 * w, 6, 90 * w), 6 * w); }
  glow(ctx, x1, y1, 400 * w, 'rgba(160,220,255,0.9)', a);
}
export function sparks(ctx, x, y, r, t, seed, a = 1) {
  if (a <= 0) return; const R = rng(seed + Math.floor(t * 20));
  for (let i = 0; i < 5; i++) { const a0 = R() * TAU, pts = [[x + Math.cos(a0) * r * 0.3, y + Math.sin(a0) * r * 0.3]]; for (let j = 1; j < 5; j++) pts.push([x + Math.cos(a0 + (R() - 0.5) * 0.8) * r * j / 4, y + Math.sin(a0 + (R() - 0.5) * 0.8) * r * j / 4]); ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; line(ctx, pts, 10, 'rgba(120,200,255,0.5)'); line(ctx, pts, 4, '#ffffff'); ctx.restore(); }
}
export function aura(ctx, x, y, s, t, k, col = 'rgba(255,220,120,0.9)', pcol = '#ffe27a') {
  if (k <= 0) return;
  glow(ctx, x, y - 450 * s, 620 * s, col, 0.7 * k);
  ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col;
  for (let i = 0; i < 9; i++) { const ph = t * 4 + i * 0.7, xx = x + (i - 4) * 46 * s; ctx.beginPath(); ctx.moveTo(xx - 26 * s, y); ctx.quadraticCurveTo(xx + Math.sin(ph) * 40 * s, y - 500 * s, xx + Math.sin(ph * 1.3) * 20 * s, y - (850 + 120 * Math.sin(ph)) * s); ctx.quadraticCurveTo(xx + Math.sin(ph) * 30 * s, y - 500 * s, xx + 26 * s, y); ctx.fill(); }
  ctx.restore();
  const R = rng(41);
  for (let i = 0; i < 24; i++) { const kk = (t * 0.9 + R()) % 1; sparkle(ctx, x + (R() - 0.5) * 520 * s, y - kk * 1000 * s, (8 + R() * 12) * s * 1.6, pcol, Math.sin(kk * Math.PI) * k); }
}
export function purpleOrb(ctx, x, y, r, t, k = 1) {
  if (k <= 0) return;
  glow(ctx, x, y, r * 6, 'rgba(170,90,255,0.9)', k * (0.8 + 0.2 * Math.sin(t * 6)));
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#c99bff'; ctx.fill(circle(x, y, r)); ctx.fillStyle = '#ffffff'; ctx.fill(circle(x, y, r * 0.5)); ctx.restore();
  for (let i = 0; i < 8; i++) { const a = t * 2 + i * 0.8; sparkle(ctx, x + Math.cos(a) * r * 2.6, y + Math.sin(a) * r * 2.6, r * 0.6, '#e2c8ff', k * (0.5 + 0.5 * Math.sin(t * 5 + i))); }
}
export function speedLines(ctx, cx, cy, t, k, col = '#ffffff', n = 70, inner = 380) {
  if (k <= 0) return; const R = rng(Math.floor(t * 16));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = R() * TAU, r0 = inner + R() * 250, r1 = 1500, w = 0.004 + R() * 0.01; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1); ctx.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1); ctx.fill(); }
  ctx.restore();
}

// ------------------------------------------------------------------ figura incappucciata (livello 999)
export function hooded(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const k = o.k ?? 1; ctx.globalAlpha = k;
  glow(ctx, 0, 200, 1100, 'rgba(120,40,220,0.7)', 0.8);
  // viticci d'ombra
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * 0.32, ph = t * 1.5 + i; ctx.strokeStyle = 'rgba(40,10,80,0.8)'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 300); ctx.quadraticCurveTo(Math.cos(a) * 600 + Math.sin(ph) * 80, 300 + Math.sin(a) * 600, Math.cos(a) * 900 + Math.sin(ph * 1.2) * 120, 300 + Math.sin(a) * 900 + Math.cos(ph) * 60); ctx.stroke(); }
  // mantello
  const pts = [[-200, -40], [-330, 200], [-560, 900]];
  for (let i = 0; i <= 12; i++) { const xx = -560 + i * (1120 / 12); pts.push([xx, 900 + (i % 2 ? 90 : 0) + Math.sin(t * 3 + i) * 30]); }
  pts.push([560, 900], [330, 200], [200, -40]);
  const cl = blob(pts, 0.25);
  ctx.fillStyle = '#0d0618'; ctx.fill(cl); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(180,110,255,0.9)'; ctx.stroke(cl);
  // cappuccio
  const hood = blob([[-230, 120], [-250, -120], [-150, -330], [0, -420], [150, -330], [250, -120], [230, 120], [0, 60]], 0.5);
  ctx.fillStyle = '#160a2a'; ctx.fill(hood); ctx.lineWidth = 8; ctx.stroke(hood);
  const face = blob([[-140, 70], [-150, -110], [0, -230], [150, -110], [140, 70], [0, 40]], 0.5);
  ctx.fillStyle = '#020005'; ctx.fill(face);
  const eo = o.eyes ?? 1;
  for (const sx of [-1, 1]) { glow(ctx, sx * 62, -60, 200, 'rgba(200,120,255,1)', eo); ctx.save(); ctx.translate(sx * 62, -60); ctx.rotate(sx * 0.3); ctx.globalAlpha = k * eo; flat(ctx, ellipse(0, 0, 44, 12 * eo + 1), '#f4e8ff', 0); ctx.restore(); }
  ctx.restore();
}

// ------------------------------------------------------------------ interfaccia RPG
export const PCOL = { blu: ['rgba(14,40,96,0.82)', CYAN, '#bff8ff'], red: ['rgba(90,10,30,0.85)', '#ff5a7a', '#ffd0da'], gold: ['rgba(80,50,10,0.85)', GOLD, '#fff2c0'], violet: ['rgba(50,14,96,0.85)', VIOLET, '#ecd8ff'] };
export function panel(ctx, x, y, w, h, t, k, o = {}) {
  if (k <= 0) return;
  const [bg, edge, txtc] = PCOL[o.col || 'blu'];
  const e = easeOut(k), gl = o.glitch ?? (k < 1 ? 1 - k : 0);
  ctx.save(); ctx.translate(x + (o.shake ? Math.sin(t * 70) * 10 * o.shake : 0), y); ctx.scale(lerp(1.2, 1, e), e);
  glow(ctx, 0, 0, Math.max(w, h) * 0.8, edge, 0.35);
  const P = rrect(-w / 2, -h / 2, w, h, 26);
  ctx.fillStyle = bg; ctx.fill(P);
  ctx.save(); ctx.clip(P); ctx.globalAlpha = 0.12; ctx.fillStyle = edge; for (let yy = -h / 2 + ((t * 60) % 8); yy < h / 2; yy += 8) ctx.fillRect(-w / 2, yy, w, 2); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = edge; ctx.stroke(P); ctx.lineWidth = 2; ctx.globalAlpha = 0.6; ctx.stroke(rrect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 16)); ctx.globalAlpha = 1;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) line(ctx, [[sx * (w / 2 + 12), sy * (h / 2 - 50)], [sx * (w / 2 + 12), sy * (h / 2 + 12)], [sx * (w / 2 - 50), sy * (h / 2 + 12)]], 8, edge);
  // contenuto
  let yy = -h / 2 + 30;
  if (o.title) {
    flat(ctx, rrect(-w / 2 + 30, yy, w - 60, 86, 18), edge, 0);
    ctx.font = `800 ${o.titleSize || 64}px Baloo`; ctx.textAlign = 'center'; ctx.fillStyle = '#0a0a1e'; ctx.fillText(o.title, 0, yy + 64);
    yy += 120;
  }
  for (const L of (o.lines || [])) {
    const [s, size = 54, col = txtc, at = -1] = L; const vis = at < 0 ? 1 : clamp((t - at) / 0.25);
    if (vis <= 0) { yy += size * 1.25; continue; }
    ctx.globalAlpha = vis; ctx.font = `800 ${size}px Baloo`; ctx.textAlign = 'center';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = edge; ctx.globalAlpha = 0.35 * vis; ctx.fillText(s, 0, yy + size * 0.95 + 2); ctx.restore();
    ctx.fillStyle = col; ctx.fillText(s, 0, yy + size * 0.95); ctx.globalAlpha = 1;
    yy += size * 1.25;
  }
  if (o.bars) {
    for (const [lab, val, frac, at = -1] of o.bars) {
      const vis = at < 0 ? 1 : clamp((t - at) / 0.2); ctx.globalAlpha = vis;
      ctx.font = '800 50px Baloo'; ctx.textAlign = 'left'; ctx.fillStyle = txtc; ctx.fillText(lab, -w / 2 + 50, yy + 46);
      ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.fillText(String(val), w / 2 - 50, yy + 46);
      flat(ctx, rrect(-w / 2 + 330, yy + 16, w - 480, 30, 15), 'rgba(255,255,255,0.12)', 0);
      flat(ctx, rrect(-w / 2 + 330, yy + 16, Math.max(30, (w - 480) * frac), 30, 15), edge, 0);
      ctx.globalAlpha = 1; yy += 74;
    }
  }
  if (o.progress) {
    const [val, max, lab] = o.progress, fr = clamp(val / max);
    yy += 10; flat(ctx, rrect(-w / 2 + 50, yy, w - 100, 50, 25), 'rgba(255,255,255,0.12)', 3, edge);
    if (fr > 0) flat(ctx, rrect(-w / 2 + 50, yy, Math.max(50, (w - 100) * fr), 50, 25), edge, 0);
    ctx.font = '800 40px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(`${Math.round(val)} / ${max} ${lab || ''}`, 0, yy + 38);
  }
  ctx.restore();
  if (gl > 0) { // glitch: strisce spostate
    const R = rng(Math.floor(t * 30));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(${R() > 0.5 ? '255,60,120' : '60,240,255'},${0.35 * gl})`; ctx.fillRect(x - w / 2 + (R() - 0.5) * 80, y - h / 2 + R() * h, w * (0.4 + R() * 0.6), 6 + R() * 18); }
    ctx.restore();
  }
}
export function heartPath(x, y, r) {
  const p = new Path2D(); p.moveTo(x, y + r * 0.9);
  p.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.9, y - r * 1.25, x, y - r * 0.45);
  p.bezierCurveTo(x + r * 0.9, y - r * 1.25, x + r * 1.6, y - r * 0.1, x, y + r * 0.9); p.closePath(); return p;
}
export function heart(ctx, x, y, r, col = '#ff3b6b', a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; flat(ctx, heartPath(x, y, r), col, Math.max(2, r * 0.12), '#ffffff'); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill(ellipse(x - r * 0.45, y - r * 0.35, r * 0.22, r * 0.14, -0.6)); ctx.restore(); }
export function commentIcon(ctx, x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const p = rrect(x - r, y - r * 0.8, r * 2, r * 1.5, r * 0.5); p.moveTo(x - r * 0.4, y + r * 0.6); p.lineTo(x - r * 0.7, y + r * 1.1); p.lineTo(x, y + r * 0.6); flat(ctx, p, '#3cc8ff', Math.max(2, r * 0.12), '#fff'); for (let i = -1; i <= 1; i++) { ctx.fillStyle = '#fff'; ctx.fill(circle(x + i * r * 0.5, y - r * 0.05, r * 0.15)); } ctx.restore(); }
export function followIcon(ctx, x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; flat(ctx, circle(x, y, r), '#ffb020', Math.max(2, r * 0.12), '#fff'); ctx.fillStyle = '#fff'; ctx.fillRect(x - r * 0.5, y - r * 0.12, r, r * 0.24); ctx.fillRect(x - r * 0.12, y - r * 0.5, r * 0.24, r); ctx.restore(); }
/** pioggia di icone (cuori, commenti, follower) che salgono verso un punto */
export function iconStream(ctx, t, t0, k, tx, ty, kinds = ['like'], n = 30, seed = 1) {
  if (k <= 0) return; const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const st = t0 + R() * 4, kk = (t - st) / 1.1; const kind = kinds[i % kinds.length];
    if (kk < 0 || kk > 1) continue;
    const sx = 100 + R() * 880, sy = 2000, e = easeOut(kk), x = lerp(sx, tx, e) + Math.sin(kk * 6 + i) * 40 * (1 - e), y = lerp(sy, ty, e), r = lerp(48, 18, e), a = k * Math.min(1, (1 - kk) * 4);
    if (kind === 'like') heart(ctx, x, y, r, '#ff3b6b', a); else if (kind === 'com') commentIcon(ctx, x, y, r * 0.9, a); else followIcon(ctx, x, y, r * 0.9, a);
  }
}
export function bigCounter(ctx, x, y, s, val, target, t, k = 1, o = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * easeBack(clamp(k)), s * easeBack(clamp(k)));
  const beat = 1 + 0.06 * Math.pow(Math.max(0, Math.sin(t * 9)), 4) * (o.beat ?? 1);
  glow(ctx, 0, 0, 380, 'rgba(255,60,110,0.8)', 0.6);
  ctx.save(); ctx.scale(beat, beat); heart(ctx, 0, -10, 170, '#ff3b6b'); ctx.restore();
  ctx.font = '800 120px Baloo'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#2a0614'; const s1 = String(Math.round(val)); ctx.strokeText(s1, 0, 30); ctx.fillStyle = '#fff'; ctx.fillText(s1, 0, 30);
  ctx.font = '800 54px Baloo'; ctx.lineWidth = 10; const s2 = `/ ${target} LIKE`; ctx.strokeText(s2, 0, 240); ctx.fillStyle = '#ffd0dc'; ctx.fillText(s2, 0, 240);
  const fr = clamp(val / target); flat(ctx, rrect(-260, 270, 520, 40, 20), 'rgba(255,255,255,0.15)', 4, '#fff'); if (fr > 0) flat(ctx, rrect(-260, 270, Math.max(40, 520 * fr), 40, 20), '#ff3b6b', 0);
  ctx.restore();
}
