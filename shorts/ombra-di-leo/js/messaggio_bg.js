// IL MESSAGGIO DA ME STESSO — fondali e oggetti: tablet con chat, tazza, torcia, finestra, ingresso verde con la porta, spioncino.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow, noise1 } from './draw.js';
import { X0, X1, Y0, Y1, vgrad, mix, vignette } from './backgrounds.js';

export const YEL_AV = '#ffd34d', BLU_AV = '#a6dcf2';      // icona del mittente: gialla (msg 1-3) · appena più azzurra (msg 4-5)
export const INK = '#1c1530';

// ------------------------------------------------------------------ testo con a capo (cache)
const WRAP = new Map();
export function wrapWords(ctx, text, font, maxW) {
  const key = font + '|' + maxW + '|' + text;
  if (WRAP.has(key)) return WRAP.get(key);
  ctx.save(); ctx.font = font;
  const words = text.split(' '), lines = [[]]; let w = 0; const sp = ctx.measureText(' ').width;
  for (const s of words) { const ww = ctx.measureText(s).width; if (w + ww > maxW && lines[lines.length - 1].length) { lines.push([]); w = 0; } lines[lines.length - 1].push({ s, ww }); w += ww + sp; }
  ctx.restore();
  const out = { lines, sp, width: Math.max(...lines.map(L => L.reduce((a, x) => a + x.ww, 0) + sp * (L.length - 1))) };
  WRAP.set(key, out); return out;
}

// ------------------------------------------------------------------ icona del mittente: cerchio con il volto sorridente di Leo
export function avatar(ctx, x, y, r, col = YEL_AV, ring = '#ffffff') {
  ctx.save(); ctx.translate(x, y);
  flat(ctx, circle(0, 0, r), col, Math.max(2, r * 0.09), OUT);
  ctx.save(); ctx.clip(circle(0, 0, r * 0.96));
  const fr = r * 0.6, fy = r * 0.22;
  flat(ctx, ellipse(0, fy, fr, fr * 0.95), '#ffd9bd', r * 0.06);
  // capelli neri a punta
  ctx.fillStyle = '#26222e';
  ctx.fill(blob([[-fr * 1.05, fy], [-fr, fy - fr * 0.7], [-fr * 0.3, fy - fr * 1.25], [-fr * 0.1, fy - fr * 1.6], [fr * 0.2, fy - fr * 1.15], [fr * 0.6, fy - fr * 1.4], [fr * 0.75, fy - fr * 0.95], [fr * 1.05, fy - fr * 0.55], [fr * 1.05, fy], [fr * 0.8, fy - fr * 0.3], [fr * 0.3, fy - fr * 0.55], [-fr * 0.2, fy - fr * 0.35], [-fr * 0.8, fy - fr * 0.3]], 0.4));
  ctx.fillStyle = INK; ctx.fill(ellipse(-fr * 0.36, fy + fr * 0.12, fr * 0.11, fr * 0.16)); ctx.fill(ellipse(fr * 0.36, fy + fr * 0.12, fr * 0.11, fr * 0.16));
  ctx.fillStyle = 'rgba(255,130,150,0.5)'; ctx.fill(ellipse(-fr * 0.6, fy + fr * 0.42, fr * 0.16, fr * 0.1)); ctx.fill(ellipse(fr * 0.6, fy + fr * 0.42, fr * 0.16, fr * 0.1));
  curve(ctx, -fr * 0.28, fy + fr * 0.45, 0, fy + fr * 0.72, fr * 0.28, fy + fr * 0.45, Math.max(2, r * 0.07), INK);
  ctx.restore();
  ctx.lineWidth = Math.max(2, r * 0.08); ctx.strokeStyle = ring; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, TAU); ctx.globalAlpha = 0.5; ctx.stroke();
  ctx.restore();
}

const fmt = (s) => { s = Math.max(0, Math.ceil(s - 1e-6)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
export { fmt };
function clockIcon(ctx, x, y, r, col) { ctx.lineWidth = r * 0.22; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); line(ctx, [[x, y], [x, y - r * 0.6]], r * 0.22, col); line(ctx, [[x, y], [x + r * 0.45, y + r * 0.2]], r * 0.22, col); }

/**
 * Schermo della chat (coordinate locali: schermo 820×1080 centrato in 0,0).
 * o: { msgs:[{t, who:'leo'|'me', text, red:Set, big, timer:(t)=>sec|null, blue}], typing:[t0,t1], lock (notifica), lockTime, header }
 */
export function chatScreen(ctx, t, o) {
  const SW = 820, SH = 1080, x0 = -SW / 2, y0 = -SH / 2;
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, SW, SH, 34); ctx.clip();
  ctx.fillStyle = vgrad(ctx, y0, y0 + SH, [[0, '#e6f6ff'], [1, '#cfe9fb']]); ctx.fillRect(x0, y0, SW, SH);
  // motivo leggero
  ctx.save(); ctx.globalAlpha = 0.07; const R = rng(9); for (let i = 0; i < 40; i++) { ctx.fillStyle = '#3a8fd0'; ctx.fill(circle(x0 + R() * SW, y0 + R() * SH, 6 + R() * 14)); } ctx.restore();
  if (o.lock) { lockScreen(ctx, t, o); ctx.restore(); return; }
  // intestazione
  const av = o.headerBlue ? BLU_AV : YEL_AV;
  flat(ctx, rrect(x0 - 10, y0 - 10, SW + 20, 150, 0), '#ffffff', 0);
  ctx.fillStyle = 'rgba(40,90,140,0.15)'; ctx.fillRect(x0, y0 + 140, SW, 6);
  avatar(ctx, x0 + 92, y0 + 72, 48, av);
  ctx.font = '62px Luckiest'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText('LEO', x0 + 162, y0 + 88);
  ctx.font = '700 30px Fredoka'; ctx.fillStyle = '#2fae5a'; ctx.fillText('● online', x0 + 162, y0 + 124);
  // messaggi
  const top = y0 + 180, bot = y0 + SH - 40, items = [];
  for (const m of o.msgs) if (t >= m.t) items.push(m);
  const typing = o.typing && o.typing.find(([a, b]) => t >= a && t < b);
  let y = top; const lay = [];
  for (const m of items) {
    const big = m.big, fs = big ? 54 : 46, font = `700 ${fs}px Fredoka`, lh = fs * 1.22;
    const wr = wrapWords(ctx, m.text, font, m.who === 'me' ? 420 : 520);
    const bh = wr.lines.length * lh + 44, bw = wr.width + 56;
    const th = m.timer ? 74 : 0;
    lay.push({ m, y, bh, bw, wr, fs, font, lh, th }); y += bh + th + 30;
  }
  const tyH = typing ? 110 : 0; y += tyH;
  // scorrimento morbido: l'ultimo messaggio resta sempre visibile
  const last = items[items.length - 1], kIn = last ? easeOut(clamp((t - last.t) / 0.35)) : 1;
  const over = Math.max(0, y - bot), lastH = last ? lay[lay.length - 1].bh + lay[lay.length - 1].th + 30 : 0;
  const shift = over - (1 - kIn) * Math.min(over, lastH);
  ctx.save(); ctx.translate(0, -shift);
  for (const L of lay) {
    const { m } = L, k = easeBack(clamp((t - m.t) / 0.3));
    if (k <= 0) continue;
    const me = m.who === 'me';
    const bx = me ? -x0 - 30 - L.bw : x0 + 112, by = L.y;
    ctx.save(); ctx.translate(me ? bx + L.bw : bx, by); ctx.scale(k, k); ctx.translate(me ? -(bx + L.bw) : -bx, -by);
    if (!me) avatar(ctx, x0 + 62, by + 38, 34, m.blue ? BLU_AV : YEL_AV);
    const fill = me ? '#ffe27a' : (m.blue ? '#c9eeff' : '#bfe6ff'), stroke = me ? '#d9a514' : (m.blue ? '#86d4f2' : '#3a8fd0');
    const p = new Path2D(); p.roundRect(bx, by, L.bw, L.bh, 30);
    ctx.fillStyle = 'rgba(30,60,100,0.15)'; ctx.fill(rrect(bx + 4, by + 8, L.bw, L.bh, 30));
    ctx.fillStyle = fill; ctx.fill(p); ctx.lineWidth = m.blue ? 4 : 5; ctx.strokeStyle = stroke; ctx.stroke(p);
    // codina della nuvoletta
    ctx.fillStyle = fill; const tx = me ? bx + L.bw - 10 : bx + 10;
    ctx.beginPath(); ctx.moveTo(tx - (me ? 0 : 0), by + L.bh - 34); ctx.lineTo(tx + (me ? 30 : -30), by + L.bh + 6); ctx.lineTo(tx + (me ? -14 : 14), by + L.bh - 8); ctx.closePath(); ctx.fill();
    ctx.lineWidth = m.blue ? 4 : 5; ctx.strokeStyle = stroke; ctx.beginPath(); ctx.moveTo(tx, by + L.bh - 34); ctx.lineTo(tx + (me ? 30 : -30), by + L.bh + 6); ctx.lineTo(tx + (me ? -14 : 14), by + L.bh - 8); ctx.stroke();
    // testo (parole in rosso per NON APRIRE)
    ctx.font = L.font; ctx.textAlign = 'left'; let ly = by + 22 + L.fs;
    for (const ln of L.wr.lines) {
      let lx = bx + 28;
      for (const w of ln) { ctx.fillStyle = m.red && m.red.has(w.s) ? '#e0283a' : INK; ctx.fillText(w.s, lx, ly); if (m.red && m.red.has(w.s)) { ctx.fillRect(lx, ly + 6, w.ww, 4); } lx += w.ww + L.wr.sp; }
      ly += L.lh;
    }
    // timer sotto la previsione
    if (m.timer) {
      const s = m.timer(t), done = s <= 0.0001, urgent = !done && s <= 3.5;
      const txt = done ? '00:00' : 'tra ' + fmt(s);
      ctx.font = '800 40px Baloo'; const tw = ctx.measureText(txt).width;
      const px = bx, py = by + L.bh + 14, pw = tw + 100, beat = urgent ? 1 + 0.06 * Math.max(0, Math.sin(t * TAU * 2)) : 1;
      ctx.save(); ctx.translate(px + pw / 2, py + 28); ctx.scale(beat, beat); ctx.translate(-(px + pw / 2), -(py + 28));
      flat(ctx, rrect(px, py, pw, 56, 28), done ? '#3cc46e' : urgent ? '#ff5468' : '#ffffff', 4, done ? '#24924c' : urgent ? '#b8203a' : '#3a8fd0');
      clockIcon(ctx, px + 36, py + 28, 14, done || urgent ? '#fff' : '#3a8fd0');
      ctx.fillStyle = done || urgent ? '#fff' : INK; ctx.fillText(txt, px + 62, py + 42);
      if (done) { ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px + pw - 2 + 16, py + 28); ctx.lineTo(px + pw + 28, py + 40); ctx.lineTo(px + pw + 50, py + 14); ctx.strokeStyle = '#2fae5a'; ctx.lineWidth = 9; ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }
  if (typing) {
    const by = y - tyH + 10, bx = x0 + 112; avatar(ctx, x0 + 62, by + 38, 34, o.typingBlue ? BLU_AV : YEL_AV);
    flat(ctx, rrect(bx, by, 150, 80, 30), '#bfe6ff', 5, '#3a8fd0');
    for (let i = 0; i < 3; i++) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 8 - i * 0.9)); ctx.fillStyle = `rgba(28,21,48,${a})`; ctx.fill(circle(bx + 40 + i * 35, by + 40 - a * 6, 11)); }
  }
  ctx.restore();
  ctx.restore();
}
function lockScreen(ctx, t, o) {
  ctx.fillStyle = vgrad(ctx, -540, 540, [[0, '#2a2f7a'], [0.6, '#5a4aa8'], [1, '#ff9fb0']]); ctx.fillRect(-410, -540, 820, 1080);
  const R = rng(3); for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.5 * R()})`; ctx.fill(circle(-410 + R() * 820, -540 + R() * 600, 2 + R() * 3)); }
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '800 170px Baloo'; ctx.fillText(o.lockTime || '21:00', 0, -250);
  ctx.font = '700 40px Fredoka'; ctx.fillText('venerdì sera', 0, -180);
  const k = easeBack(clamp((t - o.lock) / 0.35));
  if (k > 0) {
    ctx.save(); ctx.translate(0, -10); ctx.scale(k, k);
    flat(ctx, rrect(-360, -110, 720, 220, 40), 'rgba(255,255,255,0.95)', 0);
    avatar(ctx, -260, 0, 70, YEL_AV);
    ctx.textAlign = 'left'; ctx.fillStyle = '#5a5f80'; ctx.font = '700 38px Fredoka'; ctx.fillText('Nuovo messaggio da:', -170, -22);
    ctx.fillStyle = INK; ctx.font = '84px Luckiest'; ctx.fillText('LEO', -170, 66);
    ctx.restore();
  }
}
/** tablet con cover rossa visto di fronte: (x,y) centro, s scala; screenFn(ctx) disegna lo schermo (coordinate locali) */
export function tabletFront(ctx, x, y, s, t, screenFn, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  const buzz = o.buzz || 0; if (buzz) ctx.translate(Math.sin(t * 90) * 7 * buzz, Math.cos(t * 77) * 3 * buzz);
  glow(ctx, 0, 0, 900, o.glowCol || 'rgba(150,220,255,0.35)', o.glow ?? 0.8);
  ctx.fillStyle = 'rgba(10,5,25,0.35)'; ctx.fill(rrect(-470 + 16, -600 + 26, 940, 1200, 72));
  tone(ctx, rrect(-470, -600, 940, 1200, 72), '#ef4b45', '#c9302e', 0, -16, 8);
  flat(ctx, rrect(-440, -570, 880, 1140, 54), '#1d1626', 0);
  ctx.fillStyle = '#3a3048'; ctx.fill(circle(0, -555, 7));
  ctx.save(); ctx.translate(0, 0); screenFn(ctx); ctx.restore();
  // riflesso del vetro
  ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-410, -540); ctx.lineTo(-120, -540); ctx.lineTo(-410, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  if (buzz) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = buzz * (0.6 - i * 0.15); curve(ctx, sd * (500 + i * 40), -120 - i * 20, sd * (530 + i * 40), 0, sd * (500 + i * 40), 120 + i * 20, 12, '#ffffff'); ctx.restore(); }
  ctx.restore();
}
/** tablet visto da dietro (cover rossa) in mano a Leo, nello spazio del personaggio */
export function tabletBack(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  const buzz = o.buzz || 0; if (buzz) ctx.translate(Math.sin(t * 90) * 6 * buzz, 0);
  tone(ctx, rrect(-150, -100, 300, 200, 26), '#ef4b45', '#c9302e', 0, -10, 6);
  flat(ctx, circle(-100, -58, 14), '#2a2030', 4); ctx.fillStyle = '#7a6a90'; ctx.fill(circle(-104, -62, 4));
  flat(ctx, circle(0, 0, 30), '#ff6a62', 0); ctx.lineWidth = 5; ctx.strokeStyle = '#c9302e'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.stroke();
  // luce dello schermo che sale verso il viso
  glow(ctx, 0, -140, 300, o.glowCol || 'rgba(150,225,255,0.55)', o.glow ?? 0.8);
  if (buzz) for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = buzz; curve(ctx, sd * 175, -50, sd * 195, 0, sd * 175, 50, 9, '#ffffff'); curve(ctx, sd * 205, -70, sd * 230, 0, sd * 205, 70, 8, '#ffffff'); ctx.restore(); }
  ctx.restore();
}

// ------------------------------------------------------------------ cameretta di sera
export function duskWindow(n = 0) {
  return (c, wx, wy, ww, wh, t) => {
    c.fillStyle = vgrad(c, wy, wy + wh, [[0, mix('#3b3a8f', '#141a4a', n)], [0.6, mix('#9a5ab0', '#2a2a6a', n)], [1, mix('#ff9a7a', '#3a3a7a', n)]]); c.fillRect(wx - ww / 2, wy, ww, wh);
    const R = rng(4); for (let i = 0; i < 18; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); c.fillStyle = `rgba(255,250,220,${(0.25 + tw * 0.5)})`; c.fill(circle(wx - ww / 2 + R() * ww, wy + R() * wh * 0.55, 2 + R() * 2)); }
    c.fillStyle = '#fff4c8'; c.fill(circle(wx + 80, wy + 100, 34)); c.fillStyle = mix('#3b3a8f', '#141a4a', n); c.fill(circle(wx + 96, wy + 90, 30));
    c.fillStyle = mix('#3a2a6a', '#10143a', n); c.fill(blob([[wx - 200, wy + wh], [wx - 170, wy + 330], [wx - 60, wy + 300], [wx + 40, wy + 340], [wx + 200, wy + 310], [wx + 200, wy + wh]], 0.2));
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(255,214,120,0.9)'; c.fillRect(wx - 150 + i * 62, wy + 350 + (i % 2) * 20, 12, 16); }
  };
}
export function bedBack(ctx) {
  tone(ctx, rrect(560, 1060, 560, 380, 40), '#5aa0e0', '#3f80c0', 0, -14, 6);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(circle(660 + i * 180, 1150, 18)); }
  tone(ctx, rrect(880, 1230, 230, 100, 44), '#fffaf0', '#eadfce', 0, -10, 6);
}
export function bedFront(ctx) {
  tone(ctx, rrect(520, 1380, 640, 250, 46), '#ff8f6e', '#e06f50', 0, -18, 6);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(circle(590 + i * 120, 1470 + (i % 2) * 50, 16)); }
}
/** cassetto blu della scrivania (sopra quello disegnato da room) · open 0..1 */
export function blueDrawer(ctx, open = 0, torchIn = true, t = 0) {
  const dx = open * 70;
  if (open > 0.02) { flat(ctx, rrect(150, 1160, 190, 120, 12), '#2a1a20', 6); if (torchIn) torch(ctx, 245, 1200 + 10, 0.45, 0.1, 0, t); }
  tone(ctx, rrect(150 + dx * 0.3, 1160 + dx, 190 + dx * 0.4, 120, 12), '#4a8ff0', '#2f6fd0', 0, -8, 6);
  flat(ctx, circle(245 + dx * 0.5, 1220 + dx, 10), '#ffd34d', 4);
}
/** torcia: corpo blu, testa argento · on: 0..1 fascio */
export function torch(ctx, x, y, s, rot, on = 0, t = 0, beamLen = 900) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (on > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(80, 0, 80 + beamLen, 0); g.addColorStop(0, `rgba(255,245,190,${0.55 * on})`); g.addColorStop(1, 'rgba(255,245,190,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(80, -30); ctx.lineTo(80 + beamLen, -beamLen * 0.32); ctx.lineTo(80 + beamLen, beamLen * 0.32); ctx.lineTo(80, 30); ctx.closePath(); ctx.fill();
    ctx.restore(); glow(ctx, 90, 0, 120, 'rgba(255,245,190,0.9)', on);
  }
  tone(ctx, rrect(-90, -26, 130, 52, 18), '#3d7be0', '#2a5cb8', 0, -8, 5);
  tone(ctx, blob([[30, -30], [80, -44], [90, 0], [80, 44], [30, 30]], 0.3), '#d8dde8', '#aab2c4', 0, -8, 5);
  flat(ctx, ellipse(88, 0, 10, 40), on > 0 ? '#fff8d0' : '#f0f4ff', 4);
  flat(ctx, rrect(-40, -36, 30, 14, 6), '#ffd34d', 3);
  ctx.restore();
}
/** tazza che cade: k 0..1 inclinazione, fall (px) */
export function mug(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.lineWidth = 16; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(66, -60, 30, -1.2, 1.2); ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#ff8fb8'; ctx.stroke();
  tone(ctx, blob([[-58, -112], [58, -112], [52, -6], [0, 0], [-52, -6]], 0.4), '#ff8fb8', '#e06a96', 10, 0, 6);
  flat(ctx, ellipse(0, -112, 58, 13), '#8a4a2a', 5);
  ctx.fillStyle = '#fff'; ctx.fill(circle(-16, -62, 12)); ctx.fill(circle(18, -62, 12)); curve(ctx, -14, -38, 0, -28, 14, -38, 5, OUT);   // faccina
  ctx.restore();
}
/** nuvoletta di cocci stilizzati · k 0..1 */
export function shards(ctx, x, y, k, seed = 5) {
  if (k <= 0 || k >= 1) return; const R = rng(seed);
  ctx.save(); ctx.globalAlpha = 1 - smooth((k - 0.6) / 0.4);
  for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * 0.7; flat(ctx, circle(x + Math.cos(a) * 60 * easeOut(k), y - 40 * easeOut(k) + Math.sin(a) * 30, 60 + 50 * easeOut(k)), '#ffffff', 5); }
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI * (0.1 + 0.8 * R()), d = 80 + 200 * R(), px = x + Math.cos(a) * d * easeOut(k), py = y + Math.sin(a) * d * easeOut(k) + 300 * k * k;
    ctx.save(); ctx.translate(px, py); ctx.rotate(k * 8 * (R() - 0.5)); flat(ctx, blob([[-16, -10], [18, -14], [6, 16]], 0.1), i % 3 ? '#ff8fb8' : '#ffffff', 4); ctx.restore();
  }
  ctx.restore();
}
/** granelli di polvere nell'aria */
export function dust(ctx, t, n = 24, seed = 11, col = 'rgba(255,240,200,0.7)', box = [0, 0, 1080, 1920]) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = box[0] + ((R() * box[2] + Math.sin(t * 0.3 + i) * 40 + t * 8) % box[2]), y = box[1] + ((R() * box[3] - t * (6 + R() * 10)) % box[3] + box[3]) % box[3]; ctx.fillStyle = col; ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t + i)); ctx.fill(circle(x, y, 2 + R() * 3)); }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ finestra in primo piano (scena 4) · open 0..1
export function windowCU(ctx, t, open = 0, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#ff9f6e'], [1, '#ffbf8a']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = '#fff'; for (let x = X0; x < X1; x += 120) ctx.fillRect(x, Y0, 44, Y1 - Y0); ctx.restore();
  const wx = 540, wy = 300, ww = 820, wh = 1000;
  ctx.save(); ctx.clip(rrect(wx - ww / 2, wy, ww, wh, 50)); duskWindow(0.3)(ctx, wx, wy, ww, wh, t);
  const R = rng(8); for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,214,120,0.95)'; ctx.fillRect(wx - 330 + i * 120, wy + 760 + (i % 2) * 40, 30, 40); }
  ctx.restore();
  ctx.lineWidth = 40; ctx.strokeStyle = '#fff3e0'; ctx.stroke(rrect(wx - ww / 2, wy, ww, wh, 50)); ctx.lineWidth = 8; ctx.strokeStyle = OUT; ctx.stroke(rrect(wx - ww / 2 - 20, wy - 20, ww + 40, wh + 40, 60));
  // anta destra fissa, anta sinistra che si apre verso l'interno
  line(ctx, [[wx, wy], [wx, wy + wh]], 22, '#fff3e0'); line(ctx, [[wx + 11, wy], [wx + 11, wy + wh]], 4, OUT);
  const pw = ww / 2 - 10, a = open * 1.25;
  ctx.save(); ctx.translate(wx - ww / 2, wy); ctx.transform(Math.cos(a), Math.sin(a) * 0.12, 0, 1, 0, 0);
  ctx.fillStyle = open > 0.05 ? 'rgba(200,235,255,0.18)' : 'rgba(200,235,255,0.12)'; ctx.fillRect(0, 0, pw, wh);
  ctx.lineWidth = 22; ctx.strokeStyle = '#fff3e0'; ctx.strokeRect(10, 10, pw - 10, wh - 20); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.strokeRect(0, 0, pw + 2, wh);
  line(ctx, [[10, wh / 2], [pw, wh / 2]], 18, '#fff3e0');
  ctx.globalAlpha = 0.35; line(ctx, [[60, 120], [180, 0]], 16, '#ffffff'); line(ctx, [[60, 220], [260, 20]], 8, '#ffffff');
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.3; line(ctx, [[wx + 70, wy + 160], [wx + 230, wy + 10]], 18, '#ffffff'); line(ctx, [[wx + 70, wy + 280], [wx + 330, wy + 30]], 9, '#ffffff'); ctx.restore();
  // davanzale
  tone(ctx, rrect(wx - ww / 2 - 60, wy + wh + 10, ww + 120, 70, 16), '#fff3e0', '#e8d5bc', 0, -10, 6);
  for (const s of [-1, 1]) { const cx = wx + s * (ww / 2 + 60), sw = Math.sin(t * 0.9 + s) * 10; tone(ctx, blob([[cx - 80, wy - 80], [cx + 80, wy - 80], [cx + 76 + sw, wy + wh + 120], [cx - 86 + sw, wy + wh + 120]], 0.3), '#ff7fae', '#e05c8f', s * 18, 0, 6); }
  const fy = wy + wh + 80; ctx.fillStyle = vgrad(ctx, fy, Y1, [[0, '#f2a35e'], [1, '#d0823f']]); ctx.fillRect(X0, fy, X1 - X0, Y1 - fy);
  glow(ctx, 540, 900, 1200, 'rgba(255,170,90,0.2)');
  vignette(ctx, 'rgba(90,30,48,0.45)');
}

// ------------------------------------------------------------------ ingresso: corridoio verde scuro, porta con lampione fuori
const DOOR = '#7a4a2e', DOORS = '#5c3420', BRASS = '#e6b94a';
/** corridoio lungo in prospettiva verso la porta · L luce 0..1 */
export function entryHall(ctx, t, o = {}) {
  const vx = 540, vy = 980, dw = 300, dh = 560;   // porta in fondo
  ctx.fillStyle = '#16302a'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  // pareti laterali
  const wl = new Path2D(); wl.moveTo(X0, Y0); wl.lineTo(vx - dw / 2 - 60, vy - dh / 2 - 60); wl.lineTo(vx - dw / 2 - 60, vy + dh / 2 + 10); wl.lineTo(X0, Y1); wl.closePath();
  const wr = new Path2D(); wr.moveTo(X1, Y0); wr.lineTo(vx + dw / 2 + 60, vy - dh / 2 - 60); wr.lineTo(vx + dw / 2 + 60, vy + dh / 2 + 10); wr.lineTo(X1, Y1); wr.closePath();
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#1f4a3e'], [1, '#2a5c4c']]); ctx.fill(wl); ctx.fill(wr);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill(wr);
  // boiserie (strisce in prospettiva)
  ctx.save(); ctx.globalAlpha = 0.25;
  for (const sd of [-1, 1]) for (const k of [0.62, 0.66]) { ctx.beginPath(); ctx.moveTo(sd < 0 ? X0 : X1, lerp(Y0, Y1, k)); ctx.lineTo(vx + sd * (dw / 2 + 60), lerp(vy - dh / 2 - 60, vy + dh / 2 + 10, k * 0.9)); ctx.lineWidth = 6; ctx.strokeStyle = '#0c1f1a'; ctx.stroke(); }
  ctx.restore();
  // soffitto e pavimento
  const ce = new Path2D(); ce.moveTo(X0, Y0); ce.lineTo(X1, Y0); ce.lineTo(vx + dw / 2 + 60, vy - dh / 2 - 60); ce.lineTo(vx - dw / 2 - 60, vy - dh / 2 - 60); ce.closePath(); ctx.fillStyle = '#10241f'; ctx.fill(ce);
  const fl = new Path2D(); fl.moveTo(X0, Y1); fl.lineTo(X1, Y1); fl.lineTo(vx + dw / 2 + 60, vy + dh / 2 + 10); fl.lineTo(vx - dw / 2 - 60, vy + dh / 2 + 10); fl.closePath();
  ctx.fillStyle = vgrad(ctx, vy, Y1, [[0, '#4a3226'], [1, '#2a1a14']]); ctx.fill(fl);
  ctx.save(); ctx.clip(fl); for (let i = -8; i <= 8; i++) line(ctx, [[vx + i * 30, vy + dh / 2 + 10], [vx + i * 300, Y1]], 3, 'rgba(15,8,5,0.35)'); ctx.restore();
  // passatoia
  ctx.fillStyle = '#6a2a3a'; ctx.beginPath(); ctx.moveTo(vx - 90, vy + dh / 2 + 14); ctx.lineTo(vx + 90, vy + dh / 2 + 14); ctx.lineTo(vx + 420, Y1); ctx.lineTo(vx - 420, Y1); ctx.closePath(); ctx.fill();
  // parete di fondo + porta
  flat(ctx, rrect(vx - dw / 2 - 60, vy - dh / 2 - 60, dw + 120, dh + 70, 0), '#24564a', 0);
  door(ctx, vx, vy + dh / 2, dw / 600, t, { light: o.light ?? 1 });
  // quadri e attaccapanni sulle pareti
  for (const [x, y, s] of [[60, 760, 1], [250, 860, 0.7]]) { ctx.save(); ctx.translate(x, y); ctx.transform(1, 0.25, 0, 1, 0, 0); ctx.scale(s, s); tone(ctx, rrect(-90, -110, 180, 220, 10), '#c99a2e', '#a07a1e', 0, -6, 5); ctx.fillStyle = '#ffd9a0'; ctx.fillRect(-70, -90, 140, 180); ctx.fillStyle = '#3a8a6a'; ctx.fill(blob([[-70, 90], [-30, 0], [10, 50], [70, -20], [70, 90]], 0.3)); ctx.restore(); }
  for (const [x, y, s] of [[930, 820, 1], [790, 900, 0.7]]) { ctx.save(); ctx.translate(x, y); ctx.transform(1, -0.25, 0, 1, 0, 0); ctx.scale(s, s); tone(ctx, rrect(-20, -20, 40, 40, 8), '#8a5a3c', '#6d4129', 0, 0, 5); line(ctx, [[0, 0], [40, 40]], 10, '#8a5a3c'); tone(ctx, blob([[-60, 30], [60, 30], [70, 260], [-70, 260]], 0.3), s > 0.8 ? '#4a6ab8' : '#c0506a', '#2f4b8f', 0, -8, 5); ctx.restore(); }
  // lampada da soffitto calda e fioca
  const fl2 = 0.9 + 0.1 * noise1(t * 3);
  glow(ctx, vx, 300, 700, 'rgba(255,210,120,0.28)', fl2 * (o.lamp ?? 1));
  line(ctx, [[vx, Y0], [vx, 230]], 5, '#0c1a16'); tone(ctx, blob([[vx - 70, 300], [vx + 70, 300], [vx + 40, 230], [vx - 40, 230]], 0.3), '#e8c070', '#c09040', 0, 0, 5);
  vignette(ctx, 'rgba(4,12,10,0.7)');
}
/** porta d'ingresso: (x,y) = centro della base · s scala (porta alta 1120 a s=1) · o.light (lampione dietro) */
export function door(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const L = o.light ?? 1;
  // stipite
  tone(ctx, rrect(-340, -1180, 680, 1190, 16), '#e8dcc0', '#c8b898', 0, -10, 7);
  tone(ctx, rrect(-300, -1140, 600, 1140, 10), DOOR, DOORS, 18, 0, 7);
  for (const [px, py, pw, ph] of [[-240, -1060, 200, 380], [40, -1060, 200, 380], [-240, -560, 200, 470], [40, -560, 200, 470]]) { ctx.lineWidth = 7; ctx.strokeStyle = DOORS; ctx.stroke(rrect(px, py, pw, ph, 12)); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,220,180,0.25)'; ctx.stroke(rrect(px + 6, py + 6, pw - 12, ph - 12, 8)); }
  // luce calda del lampione che passa sotto la porta
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, `rgba(255,200,90,${0.7 * L})`); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-300, 0); ctx.lineTo(300, 0); ctx.lineTo(420, 160); ctx.lineTo(-420, 160); ctx.closePath(); ctx.fill(); ctx.restore();
  flat(ctx, rrect(-300, -10, 600, 10, 3), `rgba(255,214,120,${0.9 * L})`, 0);
  // spioncino
  const sy = o.spyY ?? -700;
  flat(ctx, circle(0, sy, 30), BRASS, 6); flat(ctx, circle(0, sy, 15), o.spyLit ? '#ffd890' : '#2a1a10', 4);
  if (o.spyLit) glow(ctx, 0, sy, 60, 'rgba(255,214,120,0.8)', 0.6);
  // buca delle lettere e maniglia
  tone(ctx, rrect(-90, -620, 180, 40, 8), BRASS, '#b88a2a', 0, -6, 5);
  const hk = o.handle || 0;
  ctx.save(); ctx.translate(230, -520); flat(ctx, rrect(-20, -60, 40, 130, 14), BRASS, 5); ctx.rotate(hk * 0.5); tone(ctx, rrect(-110, -16, 130, 32, 16), BRASS, '#b88a2a', 0, -6, 5); ctx.restore();
  ctx.restore();
}
/** sguardo dallo spioncino: tutto nero tranne un cerchio con l'esterno (lampione giallo, verde scuro) · content(ctx) dentro */
export function peephole(ctx, cx, cy, r, t, content) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
  ctx.translate(cx, cy); ctx.scale(1.06, 1.06); ctx.translate(-cx, -cy);
  ctx.fillStyle = vgrad(ctx, cy - r, cy + r, [[0, '#0f2a24'], [0.55, '#1d4a3c'], [1, '#2a3a2a']]); ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  // lampione e alone giallo caldo
  glow(ctx, cx - r * 0.55, cy - r * 0.55, r * 1.3, 'rgba(255,200,90,0.75)');
  tone(ctx, rrect(cx - r * 0.6, cy - r * 0.9, 22, r * 1.6, 8), '#203a32', '#14261f', 0, 0, 4);
  flat(ctx, ellipse(cx - r * 0.55, cy - r * 0.6, 50, 34), '#ffe7a8', 4);
  // portico: muro e siepe
  ctx.fillStyle = '#2f5a48'; ctx.fillRect(cx - r, cy + r * 0.35, 2 * r, r);
  ctx.fillStyle = '#183a2c'; for (let i = 0; i < 9; i++) ctx.fill(circle(cx - r + i * r * 0.26, cy + r * 0.32, r * 0.16));
  if (content) content(ctx);
  ctx.restore();
  // vetro: distorsione e riflesso ad anello
  const g = ctx.createRadialGradient(cx, cy, r * 0.55, cx, cy, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.8, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0.92)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.18; ctx.lineWidth = 26; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.82, -2.6, -1.9); ctx.stroke(); ctx.restore();
  ctx.lineWidth = 16; ctx.strokeStyle = '#2a2018'; ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, TAU); ctx.stroke();
  ctx.restore();
}
/** mano di Leo (manica gialla) sulla maniglia, in primissimo piano · grab 0..1 · cuff: manica destra (intera) */
export function handOnHandle(ctx, t, grab = 1, press = 0) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, DOOR], [1, DOORS]]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  for (let i = 0; i < 6; i++) line(ctx, [[X0, 200 + i * 300 + Math.sin(i) * 30], [X1, 230 + i * 300]], 4, 'rgba(40,20,10,0.35)');
  ctx.lineWidth = 12; ctx.strokeStyle = DOORS; ctx.stroke(rrect(-60, 140, 520, 760, 30));
  ctx.save(); ctx.translate(700, 920);
  flat(ctx, rrect(-60, -200, 120, 420, 40), BRASS, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-36, -170, 16, 360);
  ctx.rotate(press * 0.35);
  tone(ctx, rrect(-460, -48, 480, 96, 48), BRASS, '#b88a2a', 0, -14, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-420, -30, 380, 12);
  ctx.restore();
  // mano: arriva da sinistra in basso
  const k = smooth(grab), hx = lerp(-120, 420, k), hy = lerp(1300, 935, k) + press * 60;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(lerp(-0.6, -0.08, k));
  const sleeve = new Path2D(); sleeve.moveTo(-700, 160); sleeve.lineTo(-160, -60); sleeve.lineTo(-120, 120); sleeve.lineTo(-640, 420); sleeve.closePath();
  tone(ctx, sleeve, '#ffc93a', '#f09e26', 0, 14, 7);
  tone(ctx, rrect(-190, -80, 90, 210, 30), '#ffc93a', '#f09e26', 0, 8, 7);
  tone(ctx, ellipse(10, 20, 130, 110), '#ffd9bd', '#efb08f', 10, 10, 7);
  for (let i = 0; i < 4; i++) tone(ctx, rrect(40 + i * 12 - 30, -70 + i * 48 - 20, 170 - i * 8, 52, 26), '#ffd9bd', '#efb08f', 0, 8, 6);
  tone(ctx, rrect(-40, -110, 120, 54, 27), '#ffd9bd', '#efb08f', 0, 8, 6);
  ctx.restore();
}
/** stelline che girano attorno alla testa (Fuffi stordito) */
export function dizzy(ctx, x, y, r, t, a = 1) {
  for (let i = 0; i < 4; i++) { const ang = t * 4 + i * TAU / 4; sparkle(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.35, 22, '#ffe27a', a); }
}
/** sveglia/orologio da parete grande (timelapse) */
export function bigClock(ctx, x, y, r, mins, t, red = false) {
  ctx.save(); ctx.translate(x, y);
  glow(ctx, 0, 0, r * 1.6, red ? 'rgba(255,80,90,0.6)' : 'rgba(255,230,160,0.6)');
  flat(ctx, circle(0, 0, r), red ? '#ff5468' : '#ffd34d', 10); flat(ctx, circle(0, 0, r * 0.84), '#fffaf0', 6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, [[Math.sin(a) * r * 0.7, -Math.cos(a) * r * 0.7], [Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78]], i % 3 ? 5 : 10); }
  const am = mins / 60 * TAU, ah = (9 + mins / 60) / 12 * TAU;
  line(ctx, [[0, 0], [Math.sin(ah) * r * 0.42, -Math.cos(ah) * r * 0.42]], 14); line(ctx, [[0, 0], [Math.sin(am) * r * 0.66, -Math.cos(am) * r * 0.66]], 9);
  flat(ctx, circle(0, 0, 12), OUT, 0);
  ctx.restore();
}
