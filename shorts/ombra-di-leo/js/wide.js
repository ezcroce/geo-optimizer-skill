// Motore per gli episodi orizzontali 16:9 (1920x1080) in stile anime: inquadrature con camera, transizioni (cut, whoosh, flash, ink, slide),
// animazione "on twos" (i personaggi si muovono a 12 pose al secondo), sottotitoli a frase in basso con parole chiave colorate.
import { clamp, lerp, easeOut, easeInOut, easeBack, noise1, rng } from './draw.js';

export const W = 1920, H = 1080, FPS = 24;
const W0 = W, H0 = H;
export const q2 = (t) => Math.floor(t * 12 + 1e-6) / 12;          // tempo "on twos"

export function createWide(cfg) {
  const W = cfg.W || W0, H = cfg.H || H0, ID = [1, 0, 0, 1, 0, 0];
  const DUR = cfg.DUR; let TL = null, GROUPS = [], bufA, bufB, cA, cB, GRAIN = null;
  const SHOTS = [], E = { DUR, SHOTS };
  E.init = async () => {
    TL = await (await fetch(cfg.timeline, { cache: 'no-store' })).json();
    // testo con maiuscole e punteggiatura del copione (stesso ordine delle parole della timeline)
    const orig = TL.lines.flatMap(l => l.text.split(/\s+/)); if (orig.length === TL.words.length) TL.words.forEach((w, i) => { w.s = orig[i]; });
    // gruppi di sottotitoli: una frase (o mezza, se lunga) alla volta
    let g = null;
    TL.words.forEach((w, i) => {
      if (!g) { g = { words: [] }; GROUPS.push(g); }
      g.words.push(w);
      const chars = g.words.reduce((a, x) => a + x.w.length + 1, 0), next = TL.words[i + 1];
      if (/[.!?]$/.test(w.w) || (/[,…:]$/.test(w.w) && chars > 22) || chars > (cfg.maxChars || 44) || !next || next.t0 - w.t1 > 0.45 || next.who !== w.who) g = null;
    });
    GROUPS.forEach((g) => { g.t0 = g.words[0].t0 - 0.05; });     // prima tutti gli inizi, poi le fini (servono gli inizi dei gruppi successivi)
    GROUPS.forEach((g, i) => { const last = g.words[g.words.length - 1]; const nx = GROUPS[i + 1]; g.t1 = Math.min(nx ? nx.t0 - 0.05 : 1e9, last.t1 + 0.55); });
    bufA = document.createElement('canvas'); bufA.width = W; bufA.height = H; cA = bufA.getContext('2d');
    bufB = document.createElement('canvas'); bufB.width = W; bufB.height = H; cB = bufB.getContext('2d');
    GRAIN = document.createElement('canvas'); GRAIN.width = 960; GRAIN.height = 540; const gc = GRAIN.getContext('2d'); const id = gc.createImageData(960, 540); const R = rng(77);
    for (let i = 0; i < id.data.length; i += 4) { const v = 112 + R() * 36; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    gc.putImageData(id, 0, 0);
  };
  E.mouthAt = (who, t) => { if (!TL || !TL.mouth[who]) return 0; const m = TL.mouth[who]; const i = Math.floor(t * FPS); return m[Math.max(0, Math.min(m.length - 1, i))] || 0; };
  E.talk = (who, t, k = 0.95) => clamp(E.mouthAt(who, q2(t)) * k);
  const BL = {};
  E.blinkAt = (t, seed = 1) => {
    t = q2(t);
    if (!BL[seed]) { const R = rng(seed * 97 + 3); const arr = []; let x = 0.5 + R() * 1.5; while (x < DUR + 5) { arr.push(x); x += 1.8 + R() * 2.4; } BL[seed] = arr; }
    for (const b of BL[seed]) { const d = t - b; if (d >= 0 && d < 0.17) return Math.sin(d / 0.17 * Math.PI); if (b > t) break; }
    return 0;
  };
  E.seg = (t, a, b) => clamp((t - a) / (b - a));
  E.pulse = (t, at, d = 0.4) => (t >= at && t < at + d) ? Math.sin((t - at) / d * Math.PI) : 0;
  E.shakeAt = (t, a, d = 0.6, amt = 1) => (t > a && t < a + d) ? amt * Math.pow(1 - (t - a) / d, 2) : 0;
  /** camera: zoom z centrato su (cx,cy), rotazione (dutch angle), tremolio */
  E.cam = (ctx, z, cx, cy, rot = 0, shake = 0, t = 0) => {
    const sx = noise1(t * 13 + 1.7) * shake * 26, sy = noise1(t * 11 + 9.1) * shake * 26, sr = noise1(t * 9 + 4) * shake * 0.012;
    ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(rot + sr); ctx.scale(z, z); ctx.translate(-cx, -cy);
  };
  E.push = (lt, d, z0, k = 0.08) => z0 * (1 + k * easeInOut(lt / d));
  E.txt = (ctx, s, x, y, o = {}) => {
    ctx.save(); ctx.font = `${o.weight || ''} ${o.size || 60}px ${o.font || 'Luckiest'}`.trim(); ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
    if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
    if (o.sc !== undefined && o.sc !== 1) { ctx.translate(x, y); ctx.scale(o.sc, o.sc); x = 0; y = 0; }
    ctx.globalAlpha *= o.a ?? 1; ctx.lineJoin = 'round';
    if (o.shadow !== false) { ctx.lineWidth = o.lw || 14; ctx.strokeStyle = 'rgba(15,5,30,0.5)'; ctx.strokeText(s, x + 4, y + 7); }
    if (o.lw !== 0) { ctx.lineWidth = o.lw || 14; ctx.strokeStyle = o.stroke || '#170c2a'; ctx.strokeText(s, x, y); }
    ctx.fillStyle = o.fill || '#fff'; ctx.fillText(s, x, y); ctx.restore();
  };
  E.base = null; E._cur = ID;     // E.base: trasformazione del canvas principale (es. reinquadratura verticale)
  E.screen = (ctx, fn) => { ctx.save(); ctx.setTransform(...E._cur); fn(); ctx.restore(); };
  E.tint = (ctx, col, op = 'source-over') => E.screen(ctx, () => { ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); });
  E.shot = (t0, t1, tr, draw) => SHOTS.push({ t0, t1, tr, draw });

  // ------------------------------------------------------------------ sottotitoli (frase intera, parole chiave colorate)
  const COLS = { yel: '#ffe23d', blu: '#8fe4ff', vio: '#d6a8ff', '': '#ffffff' };
  function subtitles(ctx, t) {
    const g = GROUPS.find(g => t >= g.t0 && t < g.t1); if (!g) return;
    const size = cfg.subSize || 54, a = Math.min(E.seg(t, g.t0, g.t0 + 0.12), 1 - E.seg(t, g.t1 - 0.12, g.t1));
    ctx.save(); ctx.font = `700 ${size}px Fredoka`; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = a;
    const words = g.words.map(w => ({ ...w, s: w.s || w.w }));
    const space = size * 0.3; const ws = words.map(w => ctx.measureText(w.s).width); const tot = ws.reduce((a, b) => a + b, 0) + space * (ws.length - 1);
    let x = W / 2 - tot / 2; const y = typeof cfg.subY === 'function' ? cfg.subY(t) : (cfg.subY || 1010);
    words.forEach((w, i) => {
      ctx.lineJoin = 'round'; ctx.lineWidth = 13; ctx.strokeStyle = 'rgba(8,4,20,0.9)'; ctx.strokeText(w.s, x, y);
      const lit = t >= w.t0 - 0.02;
      ctx.fillStyle = lit && w.col ? COLS[w.col] : '#ffffff'; ctx.fillText(w.s, x, y);
      x += ws[i] + space;
    });
    ctx.restore();
  }

  E.subs = (ctx, t) => subtitles(ctx, t);
  function drawShot(c, s, t, base = ID) { E._cur = base; c.save(); c.setTransform(...base); c.globalAlpha = 1; c.filter = 'none'; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); s.draw(c, t, t - s.t0); c.restore(); }
  const TRD = { slide: 0.28, whoosh: 0.3, ink: 0.5, flash: 0, cut: 0, fade: 0.6 };
  E.draw = (ctx, t) => {
    t = Math.min(t, DUR - 1e-6); const B = E.base || ID; ctx.save(); ctx.setTransform(...B);
    const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1), s = SHOTS[Math.max(0, i)], prev = SHOTS[i - 1];
    const d = TRD[s.tr] || 0, k = d ? (t - s.t0) / d : 1;
    if (prev && k < 1) {
      drawShot(cA, prev, t); drawShot(cB, s, t); const e = easeInOut(k);
      if (s.tr === 'ink') {         // macchia d'inchiostro che si allarga e rivela la nuova inquadratura
        ctx.drawImage(bufA, 0, 0); ctx.save(); const R = rng(31), p = new Path2D(), r = e * 1500;
        for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2, rr = r * (0.75 + R() * 0.5); p.addPath(new Path2D(`M ${W / 2} ${H / 2}`)); const c = new Path2D(); c.ellipse(W / 2 + Math.cos(a) * rr * 0.4, H / 2 + Math.sin(a) * rr * 0.3, rr * 0.55, rr * 0.45, a, 0, Math.PI * 2); p.addPath(c); }
        ctx.save(); ctx.lineWidth = 40 * (1 - e) + 6; ctx.strokeStyle = '#120a1c'; ctx.stroke(p); ctx.restore(); ctx.clip(p); ctx.drawImage(bufB, 0, 0); ctx.restore();
      } else if (s.tr === 'fade') { ctx.drawImage(bufA, 0, 0); ctx.save(); ctx.globalAlpha = e; ctx.drawImage(bufB, 0, 0); ctx.restore(); }
      else {
        ctx.save(); if (s.tr === 'whoosh') ctx.filter = `blur(${Math.sin(k * Math.PI) * 14}px)`;
        ctx.drawImage(bufA, -W * e, 0); ctx.drawImage(bufB, W * (1 - e), 0); ctx.restore();
        if (s.tr === 'whoosh') { ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.5; ctx.fillStyle = '#fff'; const R = rng(5); for (let j = 0; j < 16; j++) { const y = R() * H, w = 300 + R() * 700; ctx.fillRect((1 - e) * W * 1.5 - w + R() * 400 - 400, y, w, 4 + R() * 6); } ctx.restore(); }
      }
    } else drawShot(ctx, s, t, B);
    E._cur = B;
    for (const sh of SHOTS) {
      if (sh.tr !== 'flash') continue; const dt = t - sh.t0; if (dt < -0.05 || dt > 0.22) continue;
      const a = dt < 0 ? (dt + 0.05) / 0.05 : 1 - dt / 0.22; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,250,235,${a * 0.85})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    if (cfg.post) cfg.post(ctx, t);
    if (GRAIN) { ctx.save(); ctx.globalAlpha = 0.08; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(GRAIN, 0, 0, W, H); ctx.restore(); }
    if (!(cfg.noSubs && cfg.noSubs(t))) subtitles(ctx, t);
    ctx.restore();
  };
  return E;
}
