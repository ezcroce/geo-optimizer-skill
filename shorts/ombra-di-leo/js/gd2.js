// IL GATTO CHE TUTTI HANNO DIMENTICATO — Episodio 2/5 "La biblioteca che respira" (GIORNO 2/5 · LANTERNE 0/5 → 1/5)
// Apertura B (all'alba Mia segue Leo). Le inquadrature seguono le battute della timeline (T(i) = inizio della battuta i).
import { clamp, lerp, smooth, easeOut, easeInOut, easeBack, glow, sparkle, flat, tone, rrect, circle, ellipse, blob, line, fluffy } from './draw.js';
import { drawLeo, drawCat } from './characters.js';
import { street, vignette } from './backgrounds.js';
import { createVideo, YEL } from './engine.js';
import { torch } from './messaggio_bg.js';
import { memBubble } from './giorno_bg.js';
import { fuffiG, ghostCat, bell, notebook, swing, custodeL, mysteryNote, makeGdHUD, sunsetClock, shoePrint, AZ } from './gd_bg.js';
import { libraryIn, shelf, openBook, wallText, bookStack, goldLantern, spiralStair } from './gd_bg2.js';
import { loadLines, makeKit } from './gd_kit.js';

export const DUR = 90.0, FPS = 24, W = 1080, H = 1920;
export const meta = { DUR, FPS };
const { T, T1, M, n: NL } = await loadLines('gd2');
const c = (i) => T(i) - 0.25;                 // taglio un attimo prima della battuta i
const END = T(NL - 2) - 0.02;                // "Cosa facciamo?" apre la schermata A/B
const LIT = T(21) + 0.25;                     // LANTERNE 1/5

const E = createVideo({
  DUR, timeline: 'data/timeline_gd2.json', titleUntil: 1.9, titleY: 640, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL GATTO CHE TUTTI', 74, '#fff'], ['HANNO DIMENTICATO', 80, YEL], ['EPISODIO 2', 50, '#9fe0ff']],
  subY: (n, t) => t >= END - 0.05 ? 5000 : (n > 1 ? 1560 : 1640),
  hud: { clockX: 856 },
  clock: sunsetClock(0, END - 0.9, 6 * 60, 18 * 60),
  scenes: [
    { t: 0, label: 'IERI', labelCol: '#ffe08a' },
    { t: c(1), label: 'ALBA', labelCol: '#ffb38a' },
    { t: c(3), label: 'BIBLIOTECA', labelCol: '#9fe0ff' },
    { t: c(10), label: 'ENIGMA', labelCol: '#ffe08a' },
    { t: c(15), label: 'IL CUSTODE', labelCol: '#9fe0ff' },
    { t: c(18), label: 'LANTERNA', labelCol: '#ffe08a' },
    { t: c(22), label: 'LA SCALA', labelCol: '#c9b8ff' },
  ],
  hudExtra: (ctx, t) => HUD(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, txt, screen } = E;
const HUD = makeGdHUD(E, { day: 2, base: 0, lit: [LIT], pulses: [] });
const K = makeKit(E);
const { leo, nar, mia, leoHand, speedLines, recap } = K;

// ======================= IERI (mi ricordo) + ALBA
shot(0, M(0), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#2a2050'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.2, 0.08), 540, 1000, 0.02, 0, gt);
  mysteryNote(ctx, 540, 960, 1.0, -0.03, gt, { k: [1, 1, 1, 1], icons: 1 });
  recap(ctx, gt);
});
shot(M(0), c(1), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  K.leoRoom(gt, { night: 1, lamp: -0.6, dark: 0.15 })(ctx);
  drawLeo(ctx, 540, 2000, 1.5, nar(gt, { expr: 'determined', look: [0, 0.2], hands: [[-170, -300], [190, -500]], armsFront: true }));
  bell(ctx, 540 + 190 * 1.5, 2000 - 560 * 1.5, 0.9, gt, 0.3, { glow: 0.6 });
  recap(ctx, gt);
});
shot(c(1), M(1), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, 1.0, 540, 960, 0, 0, gt);
  street(ctx, gt, { px: lt * 0.12, sunset: 0.55 });
  E.tint(ctx, 'rgba(255,170,190,0.16)');
  drawLeo(ctx, 430, 1720, 0.8, nar(gt, { expr: 'determined', look: [0.6, 0], walk: gt * 2.4, backpack: true }));
});
shot(M(1), c(2), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.05), 540, 1100, 0, 0, gt);
  street(ctx, gt, { px: 0.3, sunset: 0.55 }); E.tint(ctx, 'rgba(255,170,190,0.16)');
  // dietro il cespuglio spuntano i codini rossi di Mia
  const up = easeOut(seg(gt, M(1) + 0.3, M(1) + 0.8));
  drawLeo(ctx, 640, 1900 - up * 260, 1.0, mia(gt, { expr: 'determined', look: [-0.6, 0], turn: -0.3 }));
  tone(ctx, fluffy(620, 1640, 380, 200, 12, 0.14), '#5cb860', '#43994a', 0, 18, 7);
  tone(ctx, fluffy(300, 1700, 260, 150, 10, 0.14), '#6cc870', '#52a856', 0, 14, 7);
});
shot(c(2), c(3), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 960, 0, 0, gt);
  street(ctx, gt, { px: 0.3, sunset: 0.55 }); E.tint(ctx, 'rgba(255,170,190,0.16)');
  drawLeo(ctx, 230, 1980, 1.15, nar(gt, { expr: 'shock', look: [0.6, -0.1], turn: 0.3 }));
  drawLeo(ctx, 720, 2000, 1.35, mia(gt, { expr: 'determined', look: [-0.5, 0], turn: -0.3, hands: [[-60, -330], [60, -330]] }));
});

// ======================= BIBLIOTECA che respira
shot(c(3), M(3), 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.05), 540, 980, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 1.6, dawn: 1 });
  drawLeo(ctx, 440, 1760, 0.7, nar(gt, { back: true }));
  drawLeo(ctx, 640, 1760, 0.68, mia(gt, { back: true, mouth: 0 }));
});
shot(M(3), c(4), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.7, 0.06), 600, 900, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 2.4, dawn: 1 });
});
shot(c(4), c(5), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 1050, 0, 0, gt);
  for (let i = 0; i < 9; i++) line(ctx, [[-100, 300 + i * 200], [1200, 340 + i * 200]], 6, 'rgba(60,30,20,0.25)');
  openBook(ctx, 540, 1250, 1.45, gt, { flip: ((gt - c(4)) * 0.9) % 1 });
  leoHand(ctx, 900, 1080, 1.0, 0.7);
});
shot(c(5), c(6), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 1, dawn: 1 });
  drawLeo(ctx, 560, 2000, 1.45, mia(gt, { expr: 'worry', look: [0, 0.1], hands: [[-200, -330], [200, -330]] }));
  openBook(ctx, 560, 2000 - 300 * 1.45, 0.55, gt, {});
});
shot(c(6), c(7), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 1000, -0.02, 0, gt);
  notebook(ctx, 540, 1000, 1.15, gt, { paw: 1 });
  leoHand(ctx, 140, 1480, 1.0, -2.4);
  leoHand(ctx, 960, 1500, 1.0, 2.4);
});
shot(c(7), c(8), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.07), 540, 960, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.8, dawn: 1 }); vignette(ctx, 'rgba(40,10,60,0.4)', 1);
  drawLeo(ctx, 400, 2020, 1.45, mia(gt, { expr: 'neutral', look: [0.5, -0.4], turn: 0.25, hands: [[-150, -172], [150, -172]] }));
  memBubble(ctx, 800, 640, 210, easeBack(seg(gt, c(7) + 0.4, c(7) + 0.9)), gt, (cx) => {
    cx.fillStyle = '#3a2e6a'; cx.fillRect(-220, -220, 440, 440);
    ghostCat(cx, 0, 150, 0.75, gt, 0.9, {}); bell(cx, 0, 30, 0.35, gt, 0.5, { glow: 0.3 });
  }, '#9fe0ff');
});
shot(c(8), T1(9) + 0.25, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3, 1.0, 0.05), 540, 1000, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.8, dawn: 1 });
  const sm = T(9) + 0.5 < gt;
  drawLeo(ctx, 300, 1940, 1.1, leo(gt, { expr: 'happy', look: [0.6, 0], turn: 0.3, hands: [[-150, -172], [220, -300]] }));
  drawLeo(ctx, 780, 1940, 1.1, mia(gt, { expr: sm ? 'happy' : 'determined', look: [-0.5, 0], turn: -0.3, hands: [[-60, -330], [60, -330]] }));
});

// ======================= ENIGMA
shot(T1(9) + 0.25, c(11), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.05), 540, 900, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.6, dawn: 0.5 });
  flat(ctx, rrect(90, 380, 900, 300, 30), 'rgba(40,20,40,0.72)', 0);
  wallText(ctx, 540, 520, ['La lanterna è nel libro', 'che nessuno apre.'], seg(gt, T(10), T(10) + 1.6), 84);
  drawLeo(ctx, 360, 1900, 0.85, nar(gt, { back: true }));
  drawLeo(ctx, 700, 1900, 0.82, mia(gt, { back: true, mouth: 0 }));
});
shot(c(11), c(12), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2440'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.5, 1.0, 0.06), 540, 900, 0, 0, gt);
  wallText(ctx, 540, 820, ['La lanterna', 'è nel libro', 'che nessuno', 'apre.'], 1, 120);
});
shot(c(12), c(13), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#4a2a22'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.4, 1.0, 0.05), 540, 1000, 0, 0, gt);
  const b = [{ title: 'COSE PERSE A NATALE', col: '#5a8ac8' }, { title: 'CALZINI SCOMPARSI', col: '#c8605a' }, { title: 'OMBRELLI DIMENTICATI', col: '#6aa86a' }, { title: 'CHIAVI SPARITE', col: '#a87ac8' }];
  bookStack(ctx, 540, 1500, 1.25, b.map((x, i) => ({ ...x, fade: 0.7 + 0.3 * pulse(gt, i < 1 ? T(12) + 0.1 : T(12) + 1.2, 0.8) })), gt);
  leoHand(ctx, 1000, 1000, 0.9, 1.9, { sleeve: ['#4cc27a', '#33a061'], skin: ['#ffdcc2', '#f0b494'] });
});
shot(c(13), c(14), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#4a2a22'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.2, 1.15, 0.12), 540, 1150, 0, 0, gt);
  const gk = smooth(seg(gt, T(13), T(13) + 0.8));
  bookStack(ctx, 540, 1500, 1.25, [{ title: 'CALZINI SCOMPARSI', col: '#c8605a' }, { title: 'LE COSE CHE NON HO DETTO', col: '#d99a1c', gk, leo: true }, { title: 'COSE PERSE A NATALE', col: '#5a8ac8' }], gt);
});
shot(c(14), M(14), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#3a2030'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.08), 540, 1100, 0, 0, gt);
  const up = easeOut(seg(gt, W14(), W14() + 1.0));
  openBook(ctx, 540, 1500, 1.4, gt, { glow: 0.4 + up * 0.6 });
  goldLantern(ctx, 540, 1350 - up * 420, 1.3 * (0.4 + 0.6 * up), gt, { k: 0.4 + up * 0.4 });
  for (let i = 0; i < 6; i++) sparkle(ctx, 540 + Math.sin(i * 2 + gt * 2) * 260, 1200 - ((gt * 140 + i * 90) % 500), 18, '#fff4c0', up);
});
shot(M(14), c(15), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.6, n: 0.3 });
  drawLeo(ctx, 380, 2000, 1.3, nar(gt, { expr: 'shock', look: [0.3, -0.6], hands: [[-60, -960], [60, -960]] }));
  goldLantern(ctx, 380, 560, 0.8, gt, { k: 0.6 });
  drawLeo(ctx, 830, 2000, 1.15, mia(gt, { expr: 'shock', look: [-0.5, -0.4], turn: -0.3, mouth: 0.3 }));
});

// ======================= IL CUSTODE · inseguimento comico
shot(c(15), c(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.0, 0.08), 540, 960, 0, pulse(gt, T(15), 0.3) * 0.3, gt);
  libraryIn(ctx, gt, { breath: 0.6, n: 0.3 });
  drawLeo(ctx, 560, 2020, 1.5, mia(gt, { expr: 'shock', look: [0.5, -0.1], turn: 0.3, hands: [[-150, -172], [330, -560]] }));
});
shot(c(16), M(16), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 1100, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.4, n: 0.5 });
  ctx.fillStyle = 'rgba(20,20,60,0.35)'; ctx.fillRect(-600, -600, 2300, 3200);
  custodeL(ctx, 560, 1540, 0.55, gt, { front: 1, lantern: [160, -560], mouth: 0 });
  for (let i = 0; i < 4; i++) shoePrint(ctx, 500 + (i % 2) * 70, 1600 + i * 80, 0.6, 0, AZ, 0.9, 0.7);
});
shot(M(16), c(17), 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.0, 540, 960, 0, Math.sin(gt * 30) * 0.15, gt);
  const k = easeInOut(seg(gt, M(16), c(17)));
  libraryIn(ctx, gt, { breath: 0.4, n: 0.4, shift: [-k * 160, k * 200, -k * 200, k * 180, -k * 140] });
  drawLeo(ctx, 340, 1940, 1.0, nar(gt, { expr: 'shock', look: [0.2, -0.2] }));
  drawLeo(ctx, 740, 1940, 0.98, mia(gt, { expr: 'shock', look: [-0.2, -0.2], mouth: 0.3 }));
});
shot(c(17), c(18), 'cut', (ctx, gt, lt) => {
  const px = lt * 600;
  cam(ctx, 1.0, 540, 960, 0, 0, gt);
  ctx.save(); ctx.translate(-(px % 600), 0);
  libraryIn(ctx, gt, { breath: 0, n: 0.3 });
  ctx.restore();
  drawLeo(ctx, 640, 1800, 0.9, leo(gt, { expr: 'shock', look: [0.6, 0], walk: gt * 3.4, lean: 0.12 }));
  goldLantern(ctx, 640 + 180, 1800 - 620, 0.45, gt, { k: 0.5 });
  drawLeo(ctx, 380, 1820, 0.88, mia(gt, { expr: 'determined', look: [0.6, 0], walk: gt * 3.4 + 0.5, lean: 0.12, mouth: 0 }));
  custodeL(ctx, -60 + lt * 60, 1800, 0.5, gt, { front: 1, walk: gt * 1.1, mouth: 0 });
  speedLines(ctx, 1, 1);
});

// ======================= LANTERNA (si accende: miagolio)
shot(c(18), M(18), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#24183a'; ctx.fillRect(0, 0, 1080, 1920);
  const k = smooth(seg(gt, T(18) + 0.4, T(18) + 1.2));
  cam(ctx, push(lt, 2, 1.0, 0.08), 540, 1000, 0, 0, gt);
  goldLantern(ctx, 540, 600, 2.4, gt, { k, content: 'meow', ck: k });
});
shot(M(18), c(19), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.4, n: 0.6 });
  glow(ctx, 540, 1000, 900, 'rgba(255,214,90,0.4)', 1);
  drawLeo(ctx, 540, 2120, 1.5, nar(gt, { expr: 'happy', look: [0, -0.5], hands: [[-60, -900], [60, -900]], tears: 0.3 }));
  goldLantern(ctx, 540, 560, 0.9, gt, { k: 1, content: 'meow' });
  const mk = easeBack(seg(gt, M(18) + 0.1, M(18) + 0.5));
  if (mk > 0) txt(ctx, 'miao!', 820, 520, { size: 92, font: 'Fredoka', weight: 700, fill: '#ffe9a8', sc: mk, rot: 0.1, lw: 12 });
});
shot(c(19), c(20), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.05), 540, 960, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 1, n: 0.5, gk: smooth(seg(gt, T(19), T(19) + 0.7)) * (1 - 0.6 * seg(gt, T1(19), T1(19) + 0.6)) });
  drawLeo(ctx, 380, 1820, 0.75, nar(gt, { back: true }));
  drawLeo(ctx, 680, 1820, 0.73, mia(gt, { back: true, mouth: 0 }));
});
shot(c(20), c(21), 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.0, 0.08), 540, 900, 0, 0, gt);
  libraryIn(ctx, gt, { breath: 0.5, n: 0.5, gk: 0.25 });
  drawLeo(ctx, 540, 2040, 1.6, mia(gt, { expr: 'worry', look: [0, -0.2], tears: 0.9, hands: [[-150, -172], [120, -480]] }));
});
shot(c(21), c(22), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#1e1636'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 960, 0, 0, gt);
  goldLantern(ctx, 540, 520, 2.0, gt, { k: 1, content: 'meow' });
  const k = easeBack(seg(gt, LIT, LIT + 0.4));
  txt(ctx, '1/5', 540, 1380, { size: 150, fill: YEL, sc: k, lw: 18 });
});

// ======================= LA SCALA
shot(c(22), M(22), 'cut', (ctx, gt, lt) => {
  cam(ctx, 1.0, 540, 960, 0, Math.sin(gt * 25) * 0.25 * (1 - seg(gt, M(22) - 0.3, M(22))), gt);
  libraryIn(ctx, gt, { breath: 0.4, n: 0.7 });
  spiralStair(ctx, 540, 1700, 1.2, gt, easeOut(seg(gt, T(22) + 0.5, M(22))));
  drawLeo(ctx, 200, 1700, 0.75, nar(gt, { expr: 'shock', look: [0.5, 0.5], turn: 0.3 }));
  drawLeo(ctx, 900, 1700, 0.73, mia(gt, { expr: 'shock', look: [-0.5, 0.5], turn: -0.3, mouth: 0 }));
});
shot(M(22), c(23), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#7a4e32'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.05), 540, 1000, 0, 0, gt);
  spiralStair(ctx, 540, 1000, 2.2, gt, 1);
  goldLantern(ctx, 300, 300, 0.8, gt, { k: 1 });
});
shot(c(23), c(24), 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#0e0a24'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2, 1.0, 0.06), 540, 1000, 0, 0, gt);
  glow(ctx, 540, 1300, 700, 'rgba(120,200,255,0.5)', 1);
  stairWell(ctx, gt);
  custodeL(ctx, 540, 1650, 0.6, gt, { front: 1, mouth: K.custode(gt), lantern: [150, -560] });
});
shot(c(24), END, 'cut', (ctx, gt, lt) => {
  ctx.fillStyle = '#0e0a24'; ctx.fillRect(0, 0, 1080, 1920);
  cam(ctx, push(lt, 2.5, 1.0, 0.05), 540, 1000, 0, 0, gt);
  glow(ctx, 540, 1300, 700, 'rgba(120,200,255,0.5)', 1);
  const f = smooth(seg(gt, T(24) + 0.2, T(24) + 1.2));
  ctx.save(); ctx.globalAlpha = 1 - f; custodeL(ctx, 540, 1650, 0.6, gt, { front: 1, lantern: [150, -560] }); ctx.restore();
  for (let i = 0; i < 14; i++) sparkle(ctx, 540 + Math.sin(i * 1.7) * 200, 1500 - f * 500 - i * 50, 16, '#bfefff', f * (1 - f) * 4);
  for (let i = 0; i < 4; i++) shoePrint(ctx, 500 + (i % 2) * 80, 1700 + i * 60, 0.7, 0, AZ, 0.8, 0.8);
});

// ======================= SCELTA A / B
E.choiceShot(END, {
  abAt: END + 0.15, commentsAt: T(NL - 1) + 0.1, finalAt: T(NL - 1) + 1.5, nextText: 'Nel prossimo episodio…',
  center: (ctx, gt, k) => { if (k > 0) bell(ctx, 540, 430, 0.85 * k * (1 + 0.08 * Math.max(0, Math.sin(gt * 5))), gt, 0.4 + 0.3 * Math.sin(gt * 3), { glow: 0.7 }); },
  A: {
    label: 'SCENDI\nSUBITO', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffd84a'); g.addColorStop(1, '#f0a020'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      spiralStair(ctx, x + w / 2, y + h - 150, 0.75, gt, 1);
      drawLeo(ctx, x + w / 2 - 90, y + h - 110, 0.36, { t: gt, expr: 'determined', look: [0.4, 0.4], hands: [[-150, -172], [200, -300]] });
      drawLeo(ctx, x + w / 2 + 100, y + h - 110, 0.35, { t: gt, kid: 'mia', expr: 'determined', look: [-0.4, 0.4] });
    },
  },
  B: {
    label: 'PRIMA CHIAMA\nTOMMASO', panel: (ctx, gt, x, y, w, h) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fe6ff'); g.addColorStop(1, '#c8b8ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#8fd47a'; ctx.fillRect(x, y + h - 170, w, 170);
      drawLeo(ctx, x + w / 2 - 110, y + h - 40, 0.4, { t: gt, expr: 'happy', look: [0.6, 0], hands: [[-150, -172], [90, -560]] });
      tone(ctx, rrect(x + w / 2 - 110 + 22, y + h - 40 - 270, 30, 56, 8), '#3a3a5a', '#2a2a40', 0, 0, 4);
      drawLeo(ctx, x + w / 2 + 110, y + h - 40, 0.4, { t: gt, kid: 'tom', expr: 'shock', flip: true, look: [-0.6, 0], mouth: 0.3 });
    },
  },
});
function W14() { return T(14) + (T1(14) - T(14)) * 0.55; }

// pozzo della scala visto dall'alto: anelli di gradini che scendono verso la luce azzurra
function stairWell(ctx, gt) {
  for (let i = 0; i < 10; i++) {
    const y = 380 + i * 120, rx = 470 - i * 30, a0 = gt * 0.3 + i * 0.9;
    ctx.save(); ctx.globalAlpha = 1 - i * 0.07;
    ctx.lineWidth = 44 - i * 2; ctx.strokeStyle = i % 2 ? '#7a6460' : '#94786e'; ctx.beginPath(); ctx.ellipse(540, y, rx, 70 - i * 3, 0, a0 % (Math.PI * 2), a0 % (Math.PI * 2) + Math.PI * 1.3); ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#3b2530'; ctx.stroke();
    ctx.restore();
  }
  line(ctx, [[540, 300], [540, 1500]], 24, '#5a4a50');
}
