// Motore comune degli episodi (Parte 2 A/B): stessa grafica dell'Ep.1 — inquadrature con push-in, transizioni,
// etichetta in alto, orologio, titolo iniziale, sottotitoli parola per parola, schermata finale A/B.
import { TAU, clamp, lerp, smooth, easeOut, easeInOut, easeBack, noise1, rng, flat, ellipse, circle, rrect, blob, line, sparkle, glow } from './draw.js';

export const W = 1080, H = 1920, FPS = 24;
export const YEL = '#ffd34d', BLU = '#7fd8ff';

/**
 * cfg: { DUR, timeline, scenes: [{ t, label, time, red, pulse, icon ('clock'|'sun'|'cloud'|'moon'), sub }], title: [[testo, size, colore]], titleUntil, splitAt }
 */
export function createVideo(cfg) {
  const DUR = cfg.DUR;
  let TL = null, GROUPS = [], bufA, bufB, cA, cB, GRAIN = null;
  const SHOTS = [];
  const E = { DUR, SHOTS };

  E.init = async () => {
    TL = await (await fetch(cfg.timeline, { cache: 'no-store' })).json();
    let g = null;
    TL.words.forEach((w, i) => {
      if (!g) { g = { words: [] }; GROUPS.push(g); }
      g.words.push(w);
      const chars = g.words.reduce((a, x) => a + x.w.length + 1, 0);
      const next = TL.words[i + 1];
      if (w.end || g.words.length >= (cfg.maxWords || 3) || chars > (cfg.maxChars || 15) || !next || next.t0 - w.t1 > 0.3) g = null;
    });
    GROUPS.forEach(g => { g.t0 = g.words[0].t0; });
    GROUPS.forEach((g, i) => { const last = g.words[g.words.length - 1]; const nx = GROUPS[i + 1]; g.t1 = Math.min(nx ? nx.t0 : 1e9, last.t1 + 0.5); });
    bufA = document.createElement('canvas'); bufA.width = W; bufA.height = H; cA = bufA.getContext('2d');
    bufB = document.createElement('canvas'); bufB.width = W; bufB.height = H; cB = bufB.getContext('2d');
    GRAIN = document.createElement('canvas'); GRAIN.width = 540; GRAIN.height = 960; const gc = GRAIN.getContext('2d'); const id = gc.createImageData(540, 960); const R = rng(77);
    for (let i = 0; i < id.data.length; i += 4) { const v = 110 + R() * 40; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    gc.putImageData(id, 0, 0);
  };

  // ------------------------------------------------------------------ helper
  E.mouthAt = (who, t) => { if (!TL) return 0; const m = TL.mouth[who]; const i = Math.floor(t * FPS); return m[Math.max(0, Math.min(m.length - 1, i))] || 0; };
  E.talk = (who, t, k = 0.95) => clamp(E.mouthAt(who, t) * k);
  const BL = {};
  E.blinkAt = (t, seed = 1) => {
    if (!BL[seed]) { const R = rng(seed * 97 + 3); const arr = []; let x = 0.5 + R() * 1.5; while (x < DUR + 5) { arr.push(x); x += 1.8 + R() * 2.2; } BL[seed] = arr; }
    for (const b of BL[seed]) { const d = t - b; if (d >= 0 && d < 0.16) return Math.sin(d / 0.16 * Math.PI); if (b > t) break; }
    return 0;
  };
  E.seg = (t, a, b) => clamp((t - a) / (b - a));
  E.pulse = (t, at, d = 0.4) => (t >= at && t < at + d) ? Math.sin((t - at) / d * Math.PI) : 0;
  E.cam = (ctx, z, cx, cy, rot = 0, shake = 0, t = 0) => {
    const sx = noise1(t * 13 + 1.7) * shake * 22, sy = noise1(t * 11 + 9.1) * shake * 22, sr = noise1(t * 9 + 4) * shake * 0.012;
    ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(rot + sr); ctx.scale(z, z); ctx.translate(-cx, -cy);
  };
  E.push = (lt, d, z0, k = 0.08) => z0 * (1 + k * easeInOut(lt / d));
  E.txt = (ctx, s, x, y, o = {}) => {
    ctx.save();
    ctx.font = `${o.weight || ''} ${o.size || 60}px ${o.font || 'Luckiest'}`.trim(); ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'alphabetic';
    if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
    if (o.sc !== undefined && o.sc !== 1) { ctx.translate(x, y); ctx.scale(o.sc, o.sc); x = 0; y = 0; }
    ctx.globalAlpha *= o.a ?? 1; ctx.lineJoin = 'round';
    if (o.shadow !== false) { ctx.lineWidth = o.lw || 14; ctx.strokeStyle = 'rgba(15,5,30,0.5)'; ctx.strokeText(s, x + 4, y + 7); }
    if (o.lw !== 0) { ctx.lineWidth = o.lw || 14; ctx.strokeStyle = o.stroke || '#170c2a'; ctx.strokeText(s, x, y); }
    ctx.fillStyle = o.fill || '#fff'; ctx.fillText(s, x, y);
    ctx.restore();
  };
  E.screen = (ctx, fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
  E.tint = (ctx, col, op = 'source-over') => E.screen(ctx, () => { ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); });
  E.blackSparks = (ctx, x, y, r, n, t, seed, a = 1, col = '#1a1028') => {
    if (a <= 0) return; const R = rng(seed);
    for (let i = 0; i < n; i++) { const ang = R() * TAU, d = r * (0.3 + 0.7 * ((R() + t * 0.6) % 1)); const k = Math.sin(((R() + t * 0.9) % 1) * Math.PI) * a; sparkle(ctx, x + Math.cos(ang) * d, y + Math.sin(ang) * d, 10 + R() * 14, col, k); }
  };
  /** fumetto con "?" o "!" */
  E.mark = (ctx, s, x, y, k, rot = 0.12, col = '#ffd84a') => { if (k > 0) E.txt(ctx, s, x, y, { size: 170, fill: col, sc: easeBack(k), rot }); };
  E.shot = (t0, t1, tr, draw) => SHOTS.push({ t0, t1, tr, draw });

  // ------------------------------------------------------------------ schermata finale A / B
  function choiceButton(ctx, x, y, letter, col, label, gt, ph, inK) {
    if (inK <= 0.01) return;
    const s = inK * (1 + 0.06 * Math.max(0, Math.sin(gt * 4.5 - ph)));
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    glow(ctx, 0, 0, 230, col, 0.6);
    flat(ctx, circle(0, 12, 115), 'rgba(10,0,25,0.45)', 0);
    flat(ctx, circle(0, 0, 115), col, 10);
    ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(ellipse(-36, -54, 44, 22, -0.5));
    E.txt(ctx, letter, 0, 50, { size: 150, lw: 12, stroke: '#2a1640' });
    ctx.restore();
    const L2 = label.split('\n'); L2.forEach((l, i) => E.txt(ctx, l, x, y + 175 + i * 54, { size: L2.length > 1 || label.length > 10 ? 46 : 54, lw: 11, a: inK > 0.5 ? 1 : 0 }));
  }
  /** o: { A: {label, panel(ctx, gt, x, y, w, h)}, B: {...}, abAt, commentsAt, finalAt } */
  E.choiceShot = (t0, o) => E.shot(t0, DUR, 'whoosh', (ctx, gt) => {
    const top = o.top ?? 300, h = o.h ?? 1000, FY = o.finalY ?? 1560;
    const inA = easeOut(E.seg(gt, t0, t0 + 0.4)), inB = easeOut(E.seg(gt, t0 + 0.1, t0 + 0.5));
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a55'); g.addColorStop(1, '#120a26'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const clip = (x, w, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x, top, w, h); ctx.clip(); fn(); ctx.restore(); };
    ctx.save(); ctx.translate(lerp(-560, 0, inA), 0); clip(0, 536, () => o.A.panel(ctx, gt, 0, top, 536, h)); ctx.restore();
    ctx.save(); ctx.translate(lerp(560, 0, inB), 0); clip(544, 536, () => o.B.panel(ctx, gt, 544, top, 536, h)); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.fillRect(536, top, 8, h * Math.min(inA, inB));
    if (o.center) o.center(ctx, gt, easeBack(E.seg(gt, t0 + 0.5, t0 + 0.9)));
    choiceButton(ctx, 268, top + 150, 'A', YEL, o.A.label, gt, 0, easeBack(E.seg(gt, t0 + 0.25, t0 + 0.65)));
    choiceButton(ctx, 812, top + 150, 'B', BLU, o.B.label, gt, Math.PI, easeBack(E.seg(gt, t0 + 0.4, t0 + 0.8)));
    const q = easeBack(E.seg(gt, o.abAt, o.abAt + 0.35));
    if (q > 0) {
      ctx.save(); ctx.translate(540, 168); const qs = q * 0.72 * (1 + 0.04 * Math.sin(gt * 5)); ctx.scale(qs, qs);
      flat(ctx, rrect(-200, -85, 400, 170, 85), 'rgba(25,12,50,0.92)', 8, '#fff');
      E.txt(ctx, 'A', -105, 40, { size: 112, fill: YEL, lw: 10, shadow: false }); E.txt(ctx, 'o', 0, 34, { size: 80, lw: 9, shadow: false }); E.txt(ctx, 'B?', 100, 40, { size: 112, fill: BLU, lw: 10, shadow: false });
      ctx.restore();
    }
    const c = easeBack(E.seg(gt, o.commentsAt, o.commentsAt + 0.35));
    if (c > 0) {
      ctx.save(); ctx.translate(540, top + h + 75); ctx.scale(c, c);
      flat(ctx, rrect(-370, -52, 740, 104, 52), '#ffffff', 7);
      flat(ctx, rrect(-345, -32, 76, 56, 18), '#ff4f7a', 5); flat(ctx, blob([[-312, 22], [-292, 22], [-318, 44]], 0.1), '#ff4f7a', 0); ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) ctx.fill(circle(-323 + i * 20, -4, 5.5));
      E.txt(ctx, 'SCRIVILO NEI COMMENTI', 40, 19, { size: 50, fill: '#2a1640', lw: 0, shadow: false });
      ctx.restore();
    }
    const e = smooth(E.seg(gt, o.finalAt, o.finalAt + 0.4));
    if (e > 0) {
      E.txt(ctx, 'VINCE LA SCELTA', 540, FY, { size: 74, a: e, fill: YEL, lw: 13 });
      E.txt(ctx, 'CON PIÙ VOTI!', 540, FY + 85, { size: 74, a: e, fill: YEL, lw: 13 });
      E.txt(ctx, o.nextText || 'Nel prossimo video scopri cosa succede.', 540, FY + 170, { size: o.nextText ? 62 : 44, font: 'Fredoka', weight: 700, a: e * smooth(E.seg(gt, o.finalAt + 0.6, o.finalAt + 1.0)), lw: 9 });
    }
  });

  // ------------------------------------------------------------------ etichetta, orologio, titolo
  const SC = cfg.scenes;
  const HX = cfg.hud?.clockX ?? 880, HY = cfg.hud?.y ?? 168, LX = cfg.hud?.labelX ?? 60;
  E.CHIMES = SC.slice(1).filter((s, i) => !s.noChime).map(s => s.t);
  const sceneAt = (t) => { let i = 0; SC.forEach((s, k) => { if (t >= s.t) i = k; }); return i; };
  function topLabel(ctx, t) {
    const i = sceneAt(t), S = SC[i];
    const k = easeBack(E.seg(t, S.t + 0.05, S.t + 0.35));
    const LS = S.labelSize || 62; ctx.save(); ctx.font = `${LS}px Luckiest`; const w = ctx.measureText(S.label).width + 80;
    const x = LX + w / 2, y = HY;
    ctx.translate(x, y); ctx.scale(k, k);
    flat(ctx, rrect(-w / 2 + 5, -50 + 8, w, 100, 50), 'rgba(0,0,0,0.35)', 0);
    flat(ctx, rrect(-w / 2, -50, w, 100, 50), 'rgba(22,12,42,0.92)', 0);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke(rrect(-w / 2, -50, w, 100, 50));
    flat(ctx, blob([[-w / 2 + 40, 44], [-w / 2 + 80, 44], [-w / 2 + 34, 76]], 0.1), 'rgba(22,12,42,0.92)', 0);
    E.txt(ctx, S.label, 0, 23 * LS / 62, { size: LS, lw: 0, shadow: false, fill: S.labelCol || (S.red ? '#ff8a96' : '#ffffff') });
    ctx.restore();
  }
  function clockHUD(ctx, t) {
    const i = sceneAt(t), S0 = SC[i];
    // cfg.clock(t) -> { time, red, pulse, flipAt }: orologio che avanza in continuo (sovrascrive i valori della scena)
    const CK = cfg.clock ? cfg.clock(t) : null, S = CK ? { ...S0, ...CK } : S0;
    const red = !!S.red, pulsing = !!S.pulse, icon = S.icon || 'clock';
    const flip = Math.max(E.pulse(t, S0.t, 0.35), CK && CK.flipAt !== undefined ? E.pulse(t, CK.flipAt, 0.25) * 0.6 : 0);
    const beat = pulsing ? Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.2)), 6) : 0;
    ctx.save(); ctx.translate(HX, HY); const s = 1 + flip * 0.15 + beat * 0.08; ctx.scale(s, s);
    if (red) glow(ctx, 0, 0, 220, 'rgba(255,60,80,0.8)', 0.4 + beat * 0.6);
    const bg = red ? '#c8203a' : icon === 'sun' ? '#ffb347' : icon === 'cloud' ? '#6f7a96' : 'rgba(22,12,42,0.92)';
    flat(ctx, rrect(-150 + 5, -55 + 8, 300, 110, 30), 'rgba(0,0,0,0.35)', 0);
    flat(ctx, rrect(-150, -55, 300, 110, 30), bg, 5, red ? '#ffd0d6' : 'rgba(255,255,255,0.35)');
    ctx.save(); ctx.translate(-92, 0);
    if (icon === 'sun') { ctx.fillStyle = '#fff4c0'; ctx.fill(circle(0, 0, 22)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t; line(ctx, [[Math.cos(a) * 28, Math.sin(a) * 28], [Math.cos(a) * 38, Math.sin(a) * 38]], 5, '#fff4c0'); } }
    else if (icon === 'cloud') { const p = new Path2D(); for (const [dx, dy, r] of [[-14, 6, 16], [4, -6, 20], [20, 6, 15], [0, 10, 16]]) p.addPath(circle(dx, dy, r)); ctx.fillStyle = '#eef0f6'; ctx.fill(p); }
    else if (icon === 'moon') { ctx.fillStyle = '#fff4c8'; ctx.fill(circle(0, 0, 26)); ctx.fillStyle = bg === 'rgba(22,12,42,0.92)' ? '#1b1030' : bg; ctx.fill(circle(12, -8, 22)); }
    else { ctx.rotate(pulsing ? Math.sin(t * 40) * 0.12 : 0); flat(ctx, circle(0, 0, 32), '#fff', 4); line(ctx, [[0, 0], [0, -20]], 5); line(ctx, [[0, 0], [14, 6]], 5); flat(ctx, circle(-24, -26, 9), '#fff', 3); flat(ctx, circle(24, -26, 9), '#fff', 3); }
    ctx.restore();
    const colon = Math.floor(t * 2) % 2 ? ':' : ' ';
    const [hh, mm] = S.time.split(':');
    ctx.font = '800 66px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(hh, 0, 24); ctx.fillText(colon, 37, 20); ctx.fillText(mm, 80, 24);
    ctx.restore();
    if (S.sub) E.txt(ctx, S.sub, HX, HY + 100, { size: 40, font: 'Fredoka', weight: 700, lw: 8, fill: S.subCol || '#ffe08a' });
  }
  function title(ctx, t) {
    const until = cfg.titleUntil || 2.3;
    if (!cfg.title || t > until) return;
    const a = 1 - E.seg(t, until - 0.3, until);
    ctx.save(); ctx.globalAlpha = a;
    let y = cfg.titleY || 430;
    cfg.title.forEach(([s, size, fill], i) => { E.txt(ctx, s, 540, y, { size, fill: fill || '#fff', sc: easeBack(E.seg(t, 0.05 + i * 0.15, 0.4 + i * 0.15)), lw: size > 110 ? 18 : 16 }); y += size * 1.12; });
    ctx.restore();
  }

  // ------------------------------------------------------------------ sottotitoli
  const COLS = { yel: '#ffd84a', blu: '#7fd8ff', '': '#ffffff' };
  function subtitles(ctx, t) {
    const g = GROUPS.find(g => t >= g.t0 && t < g.t1);
    if (!g) return;
    const size = 92;
    ctx.save(); ctx.font = `${size}px Luckiest`; ctx.textBaseline = 'alphabetic';
    const words = g.words.map(w => ({ ...w, s: w.w.replace(/[.,:;…]+$/g, '').replace(/…/g, '') }));
    const space = size * 0.38, maxW = 920;
    const lines = [[]]; let lw = 0;
    for (const w of words) { const ww = ctx.measureText(w.s).width; if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += ww + space; }
    const baseY = cfg.subY ? cfg.subY(lines.length, t) : t > cfg.splitAt ? (lines.length > 1 ? 1560 : 1620) : (lines.length > 1 ? 1430 : 1500), lh = size * 1.08;
    lines.slice(0, 2).forEach((L, li) => {
      let tot = L.reduce((a, w) => a + w.ww, 0) + space * (L.length - 1);
      const fit = Math.min(1, 980 / tot); if (fit < 1) { for (const w of L) w.ww *= fit; tot *= fit; }   // parola singola troppo lunga: rimpicciolisci
      let x = 540 - tot / 2; const y = baseY + li * lh;
      for (const w of L) {
        if (t >= w.t0 - 0.03) {
          const k = E.seg(t, w.t0 - 0.03, w.t0 + (w.pop ? 0.22 : 0.13));
          const sc = w.pop ? lerp(0.4, 1, easeBack(k)) * (1 + 0.12 * Math.sin(k * Math.PI)) : lerp(0.7, 1, easeOut(k));
          ctx.save(); ctx.translate(x + w.ww / 2, y - size * 0.35); ctx.scale(sc * fit, sc * fit); ctx.rotate(w.pop ? (1 - k) * -0.08 : 0);
          ctx.textAlign = 'center'; ctx.lineJoin = 'round';
          ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(10,4,25,0.55)'; ctx.strokeText(w.s, 4, size * 0.35 + 8);
          ctx.lineWidth = 18; ctx.strokeStyle = '#150a28'; ctx.strokeText(w.s, 0, size * 0.35);
          ctx.fillStyle = COLS[w.col] || '#fff'; ctx.fillText(w.s, 0, size * 0.35);
          ctx.restore();
        }
        x += w.ww + space;
      }
    });
    ctx.restore();
  }

  // ------------------------------------------------------------------ composizione
  function drawShot(c, s, t) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); s.draw(c, t, t - s.t0); c.restore(); }
  const TRD = { slide: 0.3, whoosh: 0.32, flash: 0, cut: 0 };
  E.draw = (ctx, t) => {
    t = Math.min(t, DUR - 1e-6);
    const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1);
    const s = SHOTS[Math.max(0, i)], prev = SHOTS[i - 1];
    const d = TRD[s.tr] || 0, k = d ? (t - s.t0) / d : 1;
    if (prev && k < 1) {
      drawShot(cA, prev, t); drawShot(cB, s, t);
      const e = easeInOut(k);
      ctx.save(); if (s.tr === 'whoosh') ctx.filter = `blur(${Math.sin(k * Math.PI) * 16}px)`;
      ctx.drawImage(bufA, -W * e, 0); ctx.drawImage(bufB, W * (1 - e), 0); ctx.restore();
      if (s.tr === 'whoosh') { ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.5; ctx.fillStyle = '#fff'; const R = rng(5); for (let j = 0; j < 14; j++) { const y = R() * H, w = 200 + R() * 500; ctx.fillRect((1 - e) * W * 1.5 - w + R() * 300 - 300, y, w, 4 + R() * 6); } ctx.restore(); }
    } else drawShot(ctx, s, t);
    for (const sh of SHOTS) {
      if (sh.tr !== 'flash') continue;
      const dt = t - sh.t0; if (dt < -0.06 || dt > 0.25) continue;
      const a = dt < 0 ? (dt + 0.06) / 0.06 : 1 - dt / 0.25;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,220,${a * 0.6})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    if (GRAIN) { ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(GRAIN, 0, 0, W, H); ctx.restore(); }
    if (cfg.post) cfg.post(ctx, t);                       // effetti a tutto schermo sopra l'inquadratura (es. impact frame)
    if (cfg.hudUntil !== undefined && t >= cfg.hudUntil) return;
    title(ctx, t);
    topLabel(ctx, t);
    if (cfg.hudFn) cfg.hudFn(ctx, t); else clockHUD(ctx, t);   // HUD personalizzato (es. contatore dei like)
    if (cfg.hudExtra) cfg.hudExtra(ctx, t);                    // elementi fissi in più (es. contatore sotto l'orologio)
    subtitles(ctx, t);
  };
  return E;
}
