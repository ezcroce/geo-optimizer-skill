// Versione verticale 9:16 (1080x1920) in stile "3D morbido" per gli episodi 16:9 di Sigilli di Tempesta (stessa tecnica di js/sigillib_v.js,
// resa generica): il modulo 16:9 viene disegnato direttamente nel 9:16 con una trasformazione base, reinquadrato per inquadratura
// (M.VKF: [inizio, centro x, zoom, ('pan')]), con fasce sfocate sopra e sotto, grading "ora dorata", bloom e sottotitoli impaginati;
// la scelta finale A/B diventa due pannelli impilati (A sopra = zona x 0–900 del 16:9, B sotto = zona x 1020–1920) con Leo nel medaglione.
import { TAU, clamp, lerp, smooth, easeOut, easeBack, flat, circle, rrect, glow, setSoft } from './draw.js';
import { createWide } from './wide.js';
import * as EP from './sigilli.js';

/**
 * cfg: { M (modulo 16:9 con setBase/setPortrait/draw/init/SHOTS/VKF/DUR/S1/T_A/T_B/T_COSA/T_SCRIVI), timeline, title, tag,
 *        A: [titolo, riga1, riga2], B: [titolo, riga1, riga2], colA, darkA, colB, darkB, medal (opzioni di Leo nel medaglione) }
 */
export function makeVertical(cfg) {
  const M = cfg.M; const { T_A, T_B, T_COSA, T_SCRIVI, S1 } = M;
  const W = 1080, H = 1920, FPS = 24, DUR = M.DUR, SW = 1920, SH = 1080;
  const flush = (ctx) => ctx.getImageData(0, 0, 1, 1);
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const V = createWide({ W, H, DUR, timeline: cfg.timeline, maxChars: 30, subY: (t) => t < S1 ? 1730 : 1872, subSize: 56 });
  let small, sctx, blur, blctx, mid, mctx;
  async function init(ctx) {
    setSoft(true); M.setPortrait(true);
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
    [small, sctx] = mk(270, 480); [mid, mctx] = mk(270, 270); [blur, blctx] = mk(54, 54);
    await M.init(ctx); await V.init(ctx);
  }
  const KF = M.VKF.slice().sort((a, b) => a[0] - b[0]);
  function camAt(t) {
    let i = 0; while (i < KF.length - 1 && KF[i + 1][0] <= t) i++;
    const a = KF[i], b = KF[i + 1];
    if (b && b[3] === 'pan') { const k = smooth(seg(t, a[0], b[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
    return [a[1], a[2]];
  }
  function grade(ctx) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.3;
    sctx.drawImage(ctx.canvas, 0, 0, 270, 480); ctx.drawImage(small, 0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'soft-light';
    let g = ctx.createRadialGradient(W * 0.85, H * 0.1, 50, W * 0.6, H * 0.4, H * 1.0);
    g.addColorStop(0, 'rgba(255,190,90,0.9)'); g.addColorStop(0.55, 'rgba(255,150,80,0.35)'); g.addColorStop(1, 'rgba(60,40,120,0.5)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    g = ctx.createRadialGradient(W * 0.92, H * 0.06, 0, W * 0.92, H * 0.06, H * 0.6);
    g.addColorStop(0, 'rgba(255,200,120,0.15)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.78);
    g.addColorStop(0, 'rgba(20,8,20,0)'); g.addColorStop(1, 'rgba(20,8,20,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function edgeShadow(ctx, y, dir) {
    const g = ctx.createLinearGradient(0, y, 0, y + dir * 60); g.addColorStop(0, 'rgba(12,4,16,0.55)'); g.addColorStop(1, 'rgba(12,4,16,0)');
    ctx.fillStyle = g; ctx.fillRect(0, Math.min(y, y + dir * 60), W, 60);
    ctx.fillStyle = 'rgba(255,214,150,0.35)'; ctx.fillRect(0, y - 1.5, W, 3);
  }
  function compose(ctx, t) {
    const [cx, z] = camAt(t);
    const dw = SW * z, dh = SH * z, x = clamp(W / 2 - cx * z, W - dw, 0), y = Math.round((H - dh) / 2 - 40);
    ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, dh); ctx.clip();
    M.setBase([z, 0, 0, z, x, y]); M.draw(ctx, t);
    ctx.restore(); flush(ctx);
    mctx.drawImage(ctx.canvas, 0, y, W, dh, 0, 0, 270, 270); blctx.drawImage(mid, 0, 0, 54, 54);
    const bw = W * H / dh;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y); ctx.rect(0, y + dh, W, H - y - dh); ctx.clip();
    ctx.drawImage(blur, (W - bw) / 2, 0, bw, H); ctx.fillStyle = 'rgba(30,12,30,0.4)'; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    edgeShadow(ctx, y, -1); edgeShadow(ctx, y + dh, 1);
    return { top: y };
  }
  function title(ctx, t, top) {
    const k = Math.min(seg(t, 0.2, 0.9), 1 - seg(t, S1 - 1.2, S1 - 0.8)); if (k <= 0 || top < 150) return;
    const y = Math.min(top / 2 + 10, 190);
    ctx.save(); ctx.globalAlpha = k * 0.95;
    EP.add(ctx, () => glow(ctx, W / 2, y - 18, 320, 'rgba(255,200,110,0.5)', 0.5));
    V.txt(ctx, cfg.title, W / 2, y, { size: 72, fill: '#ffe9b0', lw: 12, stroke: '#2a1020' });
    V.txt(ctx, cfg.tag, W / 2, y + 50, { size: 32, font: 'Fredoka', weight: 700, fill: '#fff', lw: 7, stroke: '#2a1020' });
    ctx.restore();
  }
  const PA = { sx: 0, sy: 100 }, PB = { sx: 1020, sy: 200 }, VS = 1.2;
  function divPath(open) {
    const p = new Path2D(); const w = W * open, x0 = (W - w) / 2;
    for (let x = 0; x <= w + 1; x += 30) { const y = 960 + (x0 + x - 540) * 0.05 + ((x / 30) % 2 ? 12 : -12); x === 0 ? p.moveTo(x0 + x, y) : p.lineTo(x0 + x, y); }
    return p;
  }
  function choice(ctx, t) {
    ctx.fillStyle = '#120a20'; ctx.fillRect(0, 0, W, H);
    const open = easeOut(seg(t, S1, S1 + 0.45));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1000); ctx.clip();
    M.setBase([VS, 0, 0, VS, -PA.sx * VS, -PA.sy * VS - 120 * (1 - open)]); M.draw(ctx, t); ctx.restore(); flush(ctx);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 920, W, H - 920); ctx.clip();
    M.setBase([VS, 0, 0, VS, -PB.sx * VS, 940 - PB.sy * VS + 120 * (1 - open)]); M.draw(ctx, t); ctx.restore(); flush(ctx);
    const p = divPath(open);
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#140a24'; ctx.stroke(p); EP.add(ctx, () => { ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(220,240,255,0.95)'; ctx.stroke(p); }); ctx.restore();
    const mx = 905, my = 958, r = 132, sc = easeBack(clamp(seg(t, S1 + 0.1, S1 + 0.5) * 1.1));
    if (sc > 0) {
      ctx.save(); ctx.translate(mx, my); ctx.scale(sc, sc); ctx.translate(-mx, -my);
      EP.add(ctx, () => glow(ctx, mx, my, 250, 'rgba(120,220,255,0.6)', 0.7));
      ctx.save(); ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); const g = ctx.createRadialGradient(mx, my - 40, 10, mx, my, r); g.addColorStop(0, '#4a3a7a'); g.addColorStop(1, '#1a1030'); ctx.fillStyle = g; ctx.fill(); ctx.clip();
      EP.leo(ctx, mx, my + 20 + 564 * 0.6, 0.6, t, { expr: 'determined', mouth: V.talk('leo', t), blink: V.blinkAt(t, 7), look: [0, 0], calamo: false, ...(cfg.medal || {}) });
      ctx.restore();
      ctx.lineWidth = 12; ctx.strokeStyle = '#140a24'; ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = '#8fe4ff'; ctx.stroke();
      ctx.restore();
    }
  }
  function vheader(ctx, letter, x, y, [ti, s1, s2], col, k, dark) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = clamp(k); const sc = easeBack(clamp(k * 1.2));
    ctx.save(); ctx.translate(x + 62, y); ctx.scale(sc, sc);
    EP.add(ctx, () => glow(ctx, 0, 0, 150, col.replace(')', ',0.7)').replace('rgb', 'rgba'), 0.8));
    flat(ctx, circle(0, 0, 58), dark, 7, '#fff'); V.txt(ctx, letter, 0, 28, { size: 82, fill: '#fff', lw: 9, shadow: false });
    ctx.restore();
    V.txt(ctx, ti, x + 140, y + 12, { size: 56, align: 'left', fill: '#fff', lw: 11 });
    V.txt(ctx, s1, x + 140, y + 58, { size: 30, align: 'left', font: 'Fredoka', weight: 700, fill: '#ffe9b0', lw: 7 });
    if (s2) V.txt(ctx, s2, x + 140, y + 94, { size: 30, align: 'left', font: 'Fredoka', weight: 700, fill: '#ffe9b0', lw: 7 });
    ctx.restore();
  }
  function choiceText(ctx, t) {
    const kA = seg(t, T_A, T_A + 0.35) * (t < T_B ? 1 : t < T_COSA ? 0.55 : 1), kB = seg(t, T_B, T_B + 0.35);
    vheader(ctx, 'A', 30, 110, cfg.A, cfg.colA, kA, cfg.darkA);
    vheader(ctx, 'B', 30, 1090, cfg.B, cfg.colB, kB, cfg.darkB);
    const kc = seg(t, T_SCRIVI, T_SCRIVI + 0.35);
    if (kc > 0) {
      const wob = 1 + 0.03 * Math.sin(t * 6);
      ctx.save(); ctx.translate(W / 2, 1352); ctx.rotate(-0.02); ctx.scale(easeBack(kc) * wob, easeBack(kc) * wob);
      flat(ctx, rrect(-480, -110, 960, 210, 60), '#140a24', 8, '#ffe23d');
      V.txt(ctx, 'SCRIVI A O B', 0, -14, { size: 84, fill: '#fff', lw: 0, shadow: false });
      V.txt(ctx, 'NEI COMMENTI!', 0, 70, { size: 70, fill: '#ffe23d', lw: 0, shadow: false });
      ctx.restore();
    }
  }
  function draw(ctx, t) {
    t = Math.min(t, DUR - 1e-6);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    if (t < S1) { const { top } = compose(ctx, t); grade(ctx); flush(ctx); title(ctx, t, top); }
    else { choice(ctx, t); flush(ctx); grade(ctx); flush(ctx); choiceText(ctx, t); }
    V.subs(ctx, t);
  }
  return { W, H, FPS, DUR, meta: { DUR, FPS }, init, draw };
}
