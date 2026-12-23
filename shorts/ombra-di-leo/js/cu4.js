// CHI È DAVVERO IL CUSTODE? — Episodio 4/5 "La notte della neve" (GIORNO 4/5 · RICORDI 3→4)
// Indizio (mai commentato): nel flashback il campanellino di Mimì ha un graffietto a stella; lo stesso graffio c'è su quello di Fuffi.
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, line, rng } from './draw.js';
import { drawLeo, drawCat, drawNonna } from './characters.js';
import { vignette, drawWallClock } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { piazza, memBubble } from './giorno_bg.js';
import { fuffiG, ROSA, bell, custodeL, blueLantern, makeGdHUD, sunsetClock } from './gd_bg.js';
import { goldLantern, lanternTower, upsideCity, floatThing } from './gd_bg2.js';
import { ettore, mimiG, oldLamp, attic, crayonDrawing, snowNight, smallDoor, sepia, snow, snowGround, lampionaio } from './cu_bg.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('cu4');
const c = (i) => T(i) - 0.25;
const END = T(NL - 2) - 0.02;
const R4 = T(14) + 0.3;
const FB0 = c(4), FB1 = c(12);      // flashback seppia

const E = createVideo({
  DUR, timeline: 'data/timeline_cu4.json', titleUntil: 2.2, titleY: 620, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['CHI È DAVVERO', 84, '#fff'], ['IL CUSTODE?', 96, '#9fe0ff'], ['EPISODIO 4', 54, YEL]],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0.3, T1(17), 15 * 60, 17 * 60),
  scenes: [
    { t: 0, label: 'IERI', labelCol: '#ffe08a' },
    { t: c(1), label: 'LA TORRE', labelCol: '#9fe0ff' },
    { t: c(4), label: 'TANTI ANNI FA', labelCol: '#e8d8b8' },
    { t: c(12), label: 'LA TORRE', labelCol: '#9fe0ff' },
    { t: c(16), label: 'LA NEVE', labelCol: '#ffffff' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, screen } = E;
const HUD = makeGdHUD(E, { day: 4, base: 3, lit: [R4], label: 'RICORDI' });
const K = makeKit(E);
const { leo, nar, mia, rosa, recap } = K;
const cus = (gt) => K.custode(gt);
const et = (t, o = {}) => ({ t, mouth: talk('ettore', t), blink: blinkAt(t, 19), ...o });
const C = (ctx, x, y, s, gt, o = {}, a = 0.6) => { ctx.save(); ctx.globalAlpha = a; custodeL(ctx, x, y, s, gt, { mouth: cus(gt), lk: 0.3, ...o }); ctx.restore(); };
const tower = (ctx, gt) => lanternTower(ctx, gt);
const shoulderCat = (ctx, x, y, s, gt, o = {}) => drawCat(ctx, x + 150 * s, y - 470 * s + 40, 0.42 * s, fuffiG(gt, 0, o));
const FB = (ctx) => sepia(ctx, 1);
// Ettore con la lanternina a olio
const ettoreL = (ctx, x, y, s, gt, o = {}) => { ettore(ctx, x, y, s, et(gt, { hands: [[-150, -172], [190, -330]], ...o })); goldLantern(ctx, x + 190 * s * (o.flip ? -1 : 1), y - 330 * s - 20 * s, 0.55 * s, gt, { k: 0.8 }); };

// ======================= IERI
shot(0, c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 1000, 0, 0, gt);
  attic(ctx, gt, {});
  drawNonna(ctx, 360, 2000, 1.05, rosa(gt, { mouth: 0, expr: 'worry', look: [0.6, -0.2] }));
  crayonDrawing(ctx, 760, 1240, 0.75, 0.06, gt);
  recap(ctx, gt);
});

// ======================= LA TORRE
shot(c(1), c(2), 'whoosh', (ctx, gt, lt) => {
  const k = seg(gt, c(1), c(2));
  cam(ctx, push(lt, 4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  tower(ctx, gt);
  C(ctx, 760, 1900, 0.85, gt, { flip: true, lantern: [150, -520] }, 0.6);
  const x = lerp(-60, 330, easeOut(k));
  drawLeo(ctx, x, 2080, 1.0, nar(gt, { expr: 'worry', look: [1, -0.3], turn: 0.3, walk: k < 0.95 ? gt * 2.4 : undefined, hands: [[-150, -172], [230, -420]] }));
  crayonDrawing(ctx, x + 230, 2080 - 470, 0.32, -0.05, gt);
  shoulderCat(ctx, x, 2080, 1.0, gt, { look: [1, 0] });
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.12), 540, 900, 0, 0, gt);
  tower(ctx, gt); vignette(ctx, 'rgba(20,30,70,0.4)', 1);
  C(ctx, 540, 2300, 1.6, gt, { lk: 0.3, lantern: [170, -640] }, 0.62);
  crayonDrawing(ctx, 300, 1380, 0.55, -0.08, gt);
});
shot(c(3), FB0, 'cut', (ctx, gt, lt) => {
  const k = seg(gt, c(3), FB0);
  cam(ctx, push(lt, 3, 1.0, 0.2), 540, 900, 0, 0, gt);
  tower(ctx, gt);
  snow(ctx, gt, smooth(k), 4, 50);
  C(ctx, 540, 2200, 1.3, gt, { lk: 0.3, lantern: [170, -600] }, 0.62);
  sepia(ctx, smooth(seg(gt, FB0 - 1.0, FB0)));
});

// ======================= TANTI ANNI FA (flashback seppia)
shot(FB0, M(4, 0.5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.06), 540, 1000, 0, 0, gt);
  snowNight(ctx, gt);
  lampionaio(ctx, 760, 1960, 1.9, gt, {});
  ettoreL(ctx, 300, 1990, 0.95, gt, { mouth: 0, expr: 'happy', look: [1, -0.6], turn: 0.25 });
  FB(ctx);
});
shot(M(4, 0.5), c(5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.0, 0.08), 540, 1000, 0, 0, gt);
  snowNight(ctx, gt);
  const k = smooth(seg(gt, M(4, 0.5), T1(4)));
  oldLamp(ctx, 540, 2200, 1.6, gt, { lit: k, snow: true });
  ctx.save(); ctx.translate(380, 1400); ctx.rotate(0.35); line(ctx, [[0, 0], [0, -620]], 10, '#6a5a4a'); ctx.restore();
  FB(ctx);
});
shot(c(5), M(5, 0.5), 'cut', (ctx, gt, lt) => {
  const k = seg(gt, c(5), M(5, 0.5));
  cam(ctx, push(lt, 2.4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  snowNight(ctx, gt);
  drawCat(ctx, lerp(400, 1150, easeInOut(k)), 1900, 0.8, mimiG(gt, { look: [1, 0], walk: gt * 3.5 }));
  FB(ctx);
});
shot(M(5, 0.5), c(6), 'cut', (ctx, gt, lt) => {
  const k = seg(gt, M(5, 0.5), c(6));
  cam(ctx, push(lt, 2.4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  snowNight(ctx, gt);
  ettoreL(ctx, lerp(140, 640, k), 1950, 1.0, gt, { mouth: 0, expr: 'worry', look: [1, 0], turn: 0.35, walk: gt * 2.8 });
  FB(ctx);
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.1), 540, 960, 0, 0, gt);
  snowNight(ctx, gt);
  ettoreL(ctx, 520, 2080, 1.5, gt, { expr: 'worry', look: [0.6, -0.4], turn: 0.15 });
  FB(ctx);
});
shot(c(7), M(7, 0.5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  snowNight(ctx, gt);
  const k = seg(gt, c(7), M(7, 0.5));
  glow(ctx, 860, 1500, 360, 'rgba(130,220,255,0.95)', 0.8 + 0.2 * Math.sin(gt * 4));
  ettoreL(ctx, lerp(200, 520, k), 1950, 1.0, gt, { mouth: 0, expr: 'shock', look: [1, -0.2], turn: 0.3, walk: gt * 2.2 });
  FB(ctx);
  // la luce azzurra resta azzurra anche nel flashback
  screen(ctx, () => glow(ctx, 860, 1500, 260, 'rgba(130,220,255,0.9)', 0.7));
});
shot(M(7, 0.5), c(8), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.06), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.6, path: true });
  ettoreL(ctx, 540, 2000, 1.0, gt, { mouth: 0, expr: 'shock', look: [0, -0.6] });
  FB(ctx);
});
shot(c(8), M(8, 0.5), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.6, path: false });
  ettoreL(ctx, 320, 2000, 1.0, gt, { mouth: 0, expr: 'happy', look: [1, 0], turn: 0.3 });
  drawCat(ctx, 640, 1960, 0.8, mimiG(gt, { look: [-1, -0.2] }));
  FB(ctx);
});
shot(M(8, 0.5), c(9), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 1100, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.4, path: false });
  ettoreL(ctx, 260, 2000, 1.0, gt, { mouth: 0, expr: 'worry', look: [1, 0.1], turn: 0.3 });
  drawCat(ctx, 560, 1960, 0.8, mimiG(gt, { look: [1, 0] }));
  FB(ctx);
  screen(ctx, () => smallDoor(ctx, 840, 1830, 1.3, gt, 1));
});
shot(c(9), M(9, 0.6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.1), 540, 960, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.3, path: false });
  ettore(ctx, 400, 2100, 1.45, et(gt, { expr: 'worry', look: [0.7, 0.5], turn: 0.2, hands: [[-150, -172], [240, -260]] }));
  drawCat(ctx, 820, 2000, 1.0, mimiG(gt, { look: [-1, -0.4] }));
  FB(ctx);
});
shot(M(9, 0.6), c(10), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#2a2050'; ctx.fillRect(-600, -600, 2300, 3200);
  bell(ctx, 540, 900, 3.0, gt, 0.3, { glow: 0.7, star: true });
  FB(ctx);
});
shot(c(10), M(10, 0.5), 'cut', (ctx, gt, lt) => {
  const k = seg(gt, c(10), M(10, 0.5));
  cam(ctx, push(lt, 2.4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.3, path: false });
  ettoreL(ctx, 320, 2000, 1.0, gt, { mouth: 0, expr: 'worry', look: [1, 0.2], turn: 0.3, hands: [[-150, -172], [190, -330]] });
  FB(ctx);
  screen(ctx, () => {
    smallDoor(ctx, 800, 1830, 1.3, gt, 1);
    const a = 1 - smooth(seg(gt, c(10) + 1.0, c(10) + 2.0));
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; drawCat(ctx, lerp(600, 800, k), 1830, 0.7, mimiG(gt, { look: [1, 0], walk: gt * 3 })); ctx.restore(); }
  });
});
shot(M(10, 0.5), c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.04), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 1, path: true });
  ettoreL(ctx, 540, 2000, 1.0, gt, { mouth: 0, expr: 'happy', look: [0.2, -0.6] });
  const k = seg(gt, M(10, 0.5), c(11));
  ['umbrella', 'sock', 'umbrella'].forEach((kd, i) => floatThing(ctx, 200 + i * 340, lerp(1300, 700, k) - i * 60, 0.9, kd, gt, {}));
  FB(ctx);
});
shot(c(11), FB1, 'cut', (ctx, gt, lt) => {
  const k = smooth(seg(gt, T(11) + 0.3, T1(11)));
  cam(ctx, push(lt, 3.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  upsideCity(ctx, gt, { things: 0.3, path: false });
  ctx.save(); ctx.globalAlpha = 1 - k; ettoreL(ctx, 540, 2000, 1.0, gt, { mouth: 0, expr: 'worry', look: [0, 0] }); ctx.restore();
  C(ctx, 540, 2000, 0.85, gt, { lantern: [150, -540], mouth: 0 }, 0.6 * k);
  FB(ctx);
});

// ======================= LA TORRE
shot(FB1, c(13), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.08), 540, 1000, 0, 0, gt);
  tower(ctx, gt);
  const k = easeBack(seg(gt, T(12) + 1.2, T(12) + 1.8));
  drawLeo(ctx, 300, 2080, 1.2, nar(gt, { expr: 'shock', look: [0.8, -0.6], turn: 0.2 }));
  memBubble(ctx, 760, 1080, 230, k, gt, (c2) => {
    c2.fillStyle = '#e8d8b8'; c2.fillRect(-240, -240, 480, 480);
    drawLeo(c2, -60, 230, 0.4, { t: 0, kid: 'rosak', expr: 'happy', look: [1, 0] });
    drawCat(c2, 90, 210, 0.45, mimiG(gt, { look: [-1, -0.2] }));
  });
});
shot(c(13), M(13, 0.55), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.08), 540, 1000, 0, 0, gt);
  tower(ctx, gt);
  drawLeo(ctx, 540, 2080, 1.45, mia(gt, { expr: 'shock', look: [0.3, 0.2], hands: [[-200, -360], [200, -360]] }));
});
shot(M(13, 0.55), c(14), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#24305a'; ctx.fillRect(-600, -600, 2300, 3200); glow(ctx, 540, 900, 600, 'rgba(255,214,90,0.5)', 1);
  bell(ctx, 540, 900, 3.0, gt, 0.4 * Math.max(0, Math.sin((gt - M(13, 0.55)) * 4)), { glow: 0.8, star: true });
});
shot(c(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.1), 540, 960, 0, 0, gt);
  tower(ctx, gt);
  const k = smooth(seg(gt, R4 - 0.3, R4 + 0.5));
  drawLeo(ctx, 540, 2060, 1.4, nar(gt, { expr: k > 0.5 ? 'happy' : 'shock', look: [0.3, -0.7], hands: [[-150, -172], [230, -640]] }));
  goldLantern(ctx, 540 + 230 * 1.4, 2060 - 640 * 1.4 - 40, 1.0, gt, { k: 0.5 + 0.5 * k });
  if (k > 0) for (let i = 0; i < 6; i++) { const a = gt * 2 + i; sparkle(ctx, 860 + Math.cos(a) * 220, 1100 + Math.sin(a) * 180, 18, '#fff3b0', k); }
});
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.0, 0.12), 540, 900, 0, 0, gt);
  tower(ctx, gt); vignette(ctx, 'rgba(20,30,70,0.45)', 1);
  C(ctx, 540, 2300, 1.6, gt, { lk: 0.2 + 0.05 * Math.sin(gt * 9), lantern: [170, -640] }, 0.5);
});

// ======================= LA NEVE
shot(c(16), c(17), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  piazza(ctx, gt, { n: 0.8 });
  snowGround(ctx, 1760, smooth(seg(gt, c(16), T1(16))) * 0.9);
  snow(ctx, gt, smooth(seg(gt, c(16), c(16) + 1.2)), 6, 80);
});
shot(c(17), END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = '#24305a'; ctx.fillRect(-600, -600, 2300, 3200);
  snow(ctx, gt, 0.6, 2, 40);
  drawWallClock(ctx, 540, 960, 300, 5, 0, 0.6 + 0.4 * Math.sin(gt * 6));
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio...',
  center: (ctx, gt, k) => { if (k > 0) goldLantern(ctx, 540, 380, 0.75 * k, gt, { k: 0.9 }); },
  A: {
    label: 'IN PIAZZA,\nSOTTO LA NEVE', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5); piazza(ctx, gt, { n: 0.8 }); snowGround(ctx, 1760, 1); snow(ctx, gt, 1, 6, 60); ctx.restore();
    },
  },
  B: {
    label: 'NELLA TORRE\nDELLE LANTERNE', panel: (ctx, gt, x, y, w, h) => {
      ctx.save(); ctx.translate(x + w / 2 - 270, y + h - 960); ctx.scale(0.5, 0.5); lanternTower(ctx, gt); ctx.restore();
    },
  },
});
