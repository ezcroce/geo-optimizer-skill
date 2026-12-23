// IL MESSAGGIO DA ME STESSO — serie di Leo, episodio mistero con scelta A/B. Verticale 1080×1920, 24 fps, 120 s (114 di storia + 6 di schermata finale).
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow, noise1 } from './draw.js';
import { drawLeo, drawCat, FUFFI } from './characters.js';
import { room, X0, X1, Y0, Y1, vgrad, vignette } from './backgrounds.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL, BLU } from './engine.js';
import { chatScreen, tabletFront, tabletBack, avatar, duskWindow, bedBack, bedFront, blueDrawer, torch, mug, shards, dust, entryHall, door, peephole, handOnHandle, dizzy, bigClock, fmt, YEL_AV, BLU_AV, INK } from './messaggio_bg.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 120.0;
export const meta = { DUR, FPS };
export const END = 114.7;            // schermata finale A/B

// ------------------------------------------------------------------ tempo della storia: secondi dalle 21:00:00 (con i salti e i timelapse)
const CSK = [[0, 0], [4.95, 5], [5.0, 60], [23.4, 78.4], [25.6, 313.35], [30.95, 318.7], [31.0, 1020], [38.6, 1027.6], [41.45, 1206.9], [45.55, 1211], [45.6, 2100],
  [55.0, 2109.4], [58.75, 2400], [71.6, 2412.85], [72.4, 3000], [86.55, 3014.15], [86.6, 3300], [91.6, 3300], [99.8, 3589.9], [109.8, 3599.9], [130, 3599.9]];
export const CS = (t) => { for (let i = 1; i < CSK.length; i++) if (t < CSK[i][0]) { const [a, x] = CSK[i - 1], [b, y] = CSK[i]; return x + (y - x) * (t - a) / (b - a); } return 3599.9; };
const minuteFlip = (t) => { const m = Math.floor(CS(t) / 60); let lo = Math.max(0, t - 3); if (Math.floor(CS(lo) / 60) === m) return -9; for (let k = 0; k < 24; k++) { const mid = (lo + t) / 2; if (Math.floor(CS(mid) / 60) === m) t = mid; else lo = mid; } return t; };
// eventi previsti (secondi dalle 21:00)
const EV1 = 70.45, EV2 = 313.35, EV3 = 1206.9, EV4 = 2400, EV_END = 3600;
const timerFrom = (ev, cap) => (t) => Math.min(cap, ev - CS(t));
// contatore AVVERTIMENTI GIUSTI
const OK_AT = [16.45, 30.05, 44.95, 60.05];
const okCount = (t) => OK_AT.filter(a => t >= a).length;

const E = createVideo({
  DUR, timeline: 'data/timeline_messaggio.json', splitAt: 999, titleUntil: 2.3, maxWords: 2, maxChars: 13, hudUntil: END,
  title: [['IL MESSAGGIO', 92, '#fff'], ['DA ME STESSO', 92, YEL]],
  hud: { clockX: 856 },
  clock: (t) => { const c = CS(t), m = Math.floor(c / 60); return { time: `21:${String(m).padStart(2, '0')}`, red: c >= 3300, pulse: c >= 3300, flipAt: minuteFlip(t) }; },
  scenes: [
    { t: 0, label: 'SERA' },
    { t: 5.0, label: 'MESSAGGIO 1' },
    { t: 17.6, label: 'MESSAGGIO 2' },
    { t: 31.0, label: 'MESSAGGIO 3' },
    { t: 45.6, label: 'MESSAGGIO 4' },
    { t: 58.7, label: 'SI APRE?', labelCol: '#ffe08a' },
    { t: 110.3, label: 'SCEGLI', labelCol: YEL },
  ],
  hudExtra: (ctx, t) => counterHUD(ctx, t),
  post: (ctx, t) => bigCountdowns(ctx, t),
});
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark, screen } = E;

// ------------------------------------------------------------------ HUD: contatore sotto la sveglia
function counterHUD(ctx, t) {
  const n = okCount(t), last = OK_AT[n - 1] ?? -9, pop = pulse(t, last, 0.45);
  ctx.save(); ctx.translate(826, 300); const s = 1 + pop * 0.18; ctx.scale(s, s);
  if (pop > 0) glow(ctx, 0, 0, 230, 'rgba(80,230,130,0.8)', pop);
  flat(ctx, rrect(-200 + 4, -48 + 7, 400, 96, 26), 'rgba(0,0,0,0.35)', 0);
  flat(ctx, rrect(-200, -48, 400, 96, 26), 'rgba(22,12,42,0.92)', 4, n ? 'rgba(120,240,160,0.7)' : 'rgba(255,255,255,0.3)');
  ctx.font = '700 30px Fredoka'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.fillText('AVVERTIMENTI', -182, -6); ctx.fillText('GIUSTI:', -182, 28);
  flat(ctx, circle(72, 0, 30), n ? '#3cc46e' : '#4a405e', 4, '#ffffff');
  ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(59, 1); ctx.lineTo(69, 11); ctx.lineTo(86, -10); ctx.stroke();
  ctx.font = '800 76px Baloo'; ctx.textAlign = 'center'; ctx.fillStyle = n ? '#8dffb0' : '#ffffff'; ctx.fillText(String(n), 148, 26);
  ctx.restore();
  if (pop > 0) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + last; sparkle(ctx, 826 + 148 + Math.cos(a) * 80 * (1 - pop * 0.3), 300 + Math.sin(a) * 60, 20, '#8dffb0', pop); }
}
// ------------------------------------------------------------------ countdown grandi (scena 2: 10…1 · scena 9: 00:10 rosso)
function bigCountdowns(ctx, t) {
  if (t >= 5.55 && t < 15.45) {
    const n = Math.ceil(EV1 - CS(t) - 1e-6), ph = (EV1 - CS(t)) % 1, k = 1 - ph;
    const col = n <= 3 ? '#ff5468' : '#ffffff', sc = 1 + 0.25 * Math.max(0, 1 - k * 4);
    screen(ctx, () => txt(ctx, String(n), 540, t < 8.0 ? 1300 : 590, { size: t < 8.0 ? 170 : 210, fill: col, sc, lw: 18 }));
  }
  if (t >= 99.8 && t < 110.3 && !((t >= 102.2 && t < 103.2) || (t >= 106.8 && t < 107.6))) {
    const s = Math.max(0, EV_END - CS(t)), sc = 1 + 0.12 * Math.max(0, 1 - ((s % 1) * 4)) * (s > 0 ? 1 : 0);
    screen(ctx, () => { const a = t > 110.3 ? 0.55 + 0.45 * Math.round((Math.sin(t * 8) + 1) / 2) : 1; txt(ctx, '00:' + String(Math.ceil(s - 1e-6)).padStart(2, '0'), 540, 580, { size: 150, fill: '#ff5468', sc, lw: 16, a }); });
  }
}

// ------------------------------------------------------------------ personaggi
const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const altro = (t, o = {}) => ({ t, mouth: talk('altro', t), blink: blinkAt(t, 19), tornCuff: true, breathe: 2.2, expr: 'worry', ...o });
const fuffi = (t, o = {}) => ({ ...FUFFI, t, blink: blinkAt(t, 41), ...o });
/** Fuffi immobile nelle scene di tensione: coda ferma, nessun dondolio */
const fuffiStill = (t, o = {}) => ({ ...FUFFI, t: 0, tailT: 0, blink: blinkAt(t, 43), ...o });

// ------------------------------------------------------------------ messaggi del tablet
const MSGS = [
  { t: 5.25, who: 'leo', text: 'Tra 10 secondi cadrà la tazza dal tavolo. Spostala.', timer: timerFrom(EV1, 10) },
  { t: 18.35, who: 'leo', text: 'Tra 4 minuti andrà via la luce. Prendi la torcia nel cassetto blu.', timer: timerFrom(EV2, 240) },
  { t: 32.4, who: 'me', text: 'Chi sei?' },
  { t: 34.0, who: 'leo', text: "Sono tu. Tra un'ora. Non ho molto tempo." },
  { t: 37.9, who: 'leo', text: 'Tra 3 minuti Fuffi scapperà dalla finestra. Chiudila.', timer: timerFrom(EV3, 180) },
  { t: 48.35, who: 'leo', text: 'Alle 21:40 suonerà il campanello. NON APRIRE. Qualunque cosa senti.', big: true, blue: true, red: new Set(['NON', 'APRIRE.']), timer: timerFrom(EV4, 9999) },
  { t: 79.2, who: 'leo', text: 'Non fidarti di lui. Ha il mio aspetto, ma non sono io.', blue: true },
];
const TYPING = [[33.3, 34.0], [78.6, 79.2]];
const chat = (o = {}) => (c, t) => chatScreen(c, t, { msgs: o.only ? MSGS.filter(o.only) : MSGS, typing: TYPING, typingBlue: t > 60, headerBlue: t > 47, ...o });
/** tablet a tutto schermo tenuto da Leo (pollici ai lati) davanti alla stanza sfocata */
function tabletShot(ctx, gt, lt, d, o = {}) {
  const z = push(lt, d, o.z0 || 1, o.k ?? 0.06);
  screen(ctx, () => {
    (o.bg || roomBlur)(ctx, gt);
    ctx.save(); ctx.translate(540, o.cy ?? 935); ctx.scale(z, z); ctx.translate(o.fx || 0, o.fy || 0);
    tabletFront(ctx, 0, 0, o.s ?? 0.86, gt, (c) => (o.screen || chat())(c, gt), { buzz: o.buzz ? o.buzz(gt) : 0, glow: o.glow ?? 0.8 });
    // pollici di Leo
    if (!o.noHands) for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 470, 260); ctx.rotate(sd * -0.2); tone(ctx, rrect(-60 + sd * 40, 40, 120, 500, 50), '#ffc93a', '#f09e26', 0, 10, 7); tone(ctx, ellipse(sd * -6, 20, 66, 84), '#ffd9bd', '#efb08f', sd * 6, 6, 7); tone(ctx, rrect(sd > 0 ? -90 : 10, -50, 80, 46, 23), '#ffd9bd', '#efb08f', 0, 6, 6); ctx.restore(); }
    ctx.restore();
  });
}
const roomBlur = (ctx, gt) => { ctx.save(); ctx.translate(540, 960); ctx.scale(1.4, 1.4); ctx.translate(-600, -1100); roomBase(ctx, gt, { noTable: true }); ctx.restore(); tint(ctx, 'rgba(25,12,45,0.55)'); };
const darkBlur = (ctx) => { ctx.fillStyle = '#07061a'; ctx.fillRect(0, 0, 1080, 1920); glow(ctx, 540, 900, 900, 'rgba(120,200,255,0.25)'); };
const hallBlur = (ctx, gt) => { ctx.save(); ctx.translate(540, 960); ctx.scale(1.3, 1.3); ctx.translate(-540, -1000); entryHall(ctx, gt, {}); ctx.restore(); tint(ctx, 'rgba(5,15,12,0.5)'); };

// ------------------------------------------------------------------ cameretta
const N0 = 0.32;    // sera: luce calda, finestra blu-viola
function sideTable(ctx, x = 380, y = 1560, cupState = null, gt = 0) {
  ctx.fillStyle = 'rgba(30,10,30,0.25)'; ctx.fill(ellipse(x, y + 4, 150, 26));
  tone(ctx, rrect(x - 18, y - 230, 36, 230, 10), '#c97a4a', '#a85e34', 6, 0, 6);
  tone(ctx, ellipse(x, y - 4, 90, 18), '#c97a4a', '#a85e34', 0, -4, 5);
  tone(ctx, ellipse(x, y - 238, 140, 34), '#f2a35e', '#d0823f', 0, -8, 6);
  if (cupState) cupState(ctx, x, y - 244);
}
function roomBase(ctx, gt, o = {}) {
  room(ctx, gt, { noBed: true, windowFn: duskWindow(o.n ?? N0), night: o.n ?? N0, lamp: 0.1, dark: o.dark || 0 });
  blueDrawer(ctx, o.drawer || 0, o.torchIn ?? true, gt);
  bedBack(ctx);
}
const cupIdle = (gt) => (c, x, y) => mug(c, x + 30, y, 0.5, 0);

// ======================= SCENA 1 · SERA (0 – 5.0) · gancio
shot(0, 1.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.0, 0.08), 640, 1150, 0, 0, gt);
  roomBase(ctx, gt);
  drawCat(ctx, 330, 1730, 0.5, fuffi(gt, { look: [0.6, -0.4], tilt: 0.1, wag: 0.2 }));
  const bz = gt > 0.5 ? 1 : 0;
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'neutral', mouth: 0, look: [0, 0.6], noGroundShadow: true, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt, { buzz: bz * (0.6 + 0.4 * Math.sin(gt * 20)) }) }));
  bedFront(ctx);
  sideTable(ctx, 330, 1520, cupIdle(gt), gt);
});
shot(1.9, 3.3, 'cut', (ctx, gt, lt) => {
  tabletShot(ctx, gt, lt, 1.4, { z0: 1.0, k: 0.08, screen: (c, t) => chatScreen(c, t, { lock: 2.05, lockTime: '21:00', msgs: [] }), buzz: (t) => (t < 2.6 ? 1 : 0) });
});
shot(3.3, 5.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.7, 2.3, 0.16), 740, 1080, 0, 0, gt);
  roomBase(ctx, gt);
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'shock', mouth: 0, look: [0, 0.5], noGroundShadow: true, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt, { glow: 1 }) }));
  bedFront(ctx);
  glow(ctx, 740, 1050, 260, 'rgba(150,225,255,0.35)');
});

// ======================= SCENA 2 · MESSAGGIO 1 (5.0 – 17.6)
shot(5.0, 8.0, 'whoosh', (ctx, gt, lt) => tabletShot(ctx, gt, lt, 3.0, { buzz: (t) => (t < 5.6 ? 1 : 0) }));
shot(8.0, 9.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 1.0, 0.05), 560, 1180, 0, 0, gt);
  roomBase(ctx, gt);
  drawCat(ctx, 200, 1760, 0.5, fuffi(gt, { look: [0.8, -0.6], tilt: -0.1, wag: 0.4 }));
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'happy', mouth: 0.15, look: [-0.6, 0.2], turn: -0.25, noGroundShadow: true, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt) }));
  bedFront(ctx);
  sideTable(ctx, 330, 1520, cupIdle(gt), gt);
});
shot(9.6, 12.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 2.0, 0.08), 760, 1110, 0, 0, gt);
  roomBase(ctx, gt);
  const laugh = Math.sin(gt * 14) * 4;
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'happy', look: [-0.3, 0.1], headTilt: -0.08, bounce: laugh, noGroundShadow: true, armsFront: true, hands: [[-70, -300], [150, -560]], extra: (c) => tabletBack(c, -10, -310, 0.5, gt, { rot: -0.15 }) }));
  bedFront(ctx);
});
shot(12.0, 14.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.75, 0.08), 360, 1330, 0, 0, gt);
  roomBase(ctx, gt);
  // Fuffi salta sul tavolino
  const j = easeOut(seg(gt, 12.1, 12.7)), hop = Math.sin(seg(gt, 12.1, 12.7) * Math.PI) * 160;
  sideTable(ctx, 330, 1520, cupIdle(gt), gt);
  drawCat(ctx, lerp(170, 290, j), lerp(1700, 1276, j) - hop, 0.42, fuffi(gt, { look: [0.7, 0.2], tilt: 0.1, wag: 0.8, tailRot: -0.3 }));
});
shot(14.2, 15.45, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.25, 3.2, 0.1), 390, 1240, 0, 0, gt);
  roomBase(ctx, gt);
  const sw = smooth(seg(gt, 14.4, 15.2)), tilt = easeIn(seg(gt, 15.0, 15.45)) * 0.9;
  sideTable(ctx, 330, 1520, (c, x, y) => mug(c, x + 30 + tilt * 30, y, 0.5, tilt), gt);
  drawCat(ctx, 290, 1276, 0.42, fuffi(gt, { look: [-0.6, 0.4], tilt: 0.05, tailT: 0, tailRot: lerp(-0.4, 0.9, sw) + Math.sin(gt * 9) * 0.05 }));
});
shot(15.45, 16.4, 'flash', (ctx, gt, lt) => {
  cam(ctx, 2.2 + lt * 0.1, 380, 1420, 0, pulse(gt, 15.6, 0.4) * 0.7, gt);
  roomBase(ctx, gt);
  sideTable(ctx, 330, 1520, null, gt);
  const f = seg(gt, 15.45, 15.62);
  if (f < 1) mug(ctx, 390, lerp(1280, 1600, easeIn(f)), 0.5, 0.9 + f * 1.5);
  shards(ctx, 400, 1600, seg(gt, 15.6, 16.4), 5);
  drawCat(ctx, 290, 1276, 0.42, fuffi(gt, { look: [0.6, 0.8], tilt: 0.2, halfEye: 0.0 }));
  mark(ctx, '!', 470, 1250, easeBack(seg(gt, 15.7, 16.0)));
});
shot(16.4, 17.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.2, 2.2, 0.1), 740, 1090, 0, 0, gt);
  roomBase(ctx, gt);
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'shock', mouth: 0, look: [-0.8, 0.5], turn: -0.2, noGroundShadow: true, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt) }));
  bedFront(ctx);
});

// ======================= SCENA 3 · MESSAGGIO 2 (17.6 – 31.0)
shot(17.6, 20.6, 'whoosh', (ctx, gt, lt) => tabletShot(ctx, gt, lt, 3.0, { buzz: (t) => (t > 18.1 && t < 18.7 ? 1 : 0), fy: lerp(0, -60, smooth(seg(gt, 18.4, 19.0))) }));
shot(20.6, 23.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.6, 0.08), 330, 1260, 0, 0, gt);
  const op = smooth(seg(gt, 20.8, 21.3)) * (1 - smooth(seg(gt, 22.6, 23.0))), took = gt > 21.9;
  roomBase(ctx, gt, { drawer: op, torchIn: !took });
  bedFront(ctx);
  // Leo in piedi davanti alla scrivania, prende la torcia e la mette in tasca
  const reach = smooth(seg(gt, 21.1, 21.7)) * (1 - smooth(seg(gt, 22.0, 22.6)));
  const hand = [lerp(150, 60, reach), lerp(-172, -300, reach)];
  drawLeo(ctx, 470, 1760, 0.72, leo(gt, { expr: gt > 22.3 ? 'worry' : 'neutral', mouth: 0, look: [-0.7, 0.4], turn: -0.5, hands: [[-150, -172], hand], extra: took && gt < 22.6 ? (c) => torch(c, hand[0] + 10, hand[1], 0.5, -0.3, 0, gt) : null }));
  if (gt > 22.6) mark(ctx, '?', 640, 1080, easeBack(seg(gt, 22.6, 22.9)), 0.15, '#ffffff');
});
shot(23.4, 25.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.05, 0.05), 600, 1150, 0, 0, gt);
  roomBase(ctx, gt);
  const tap = Math.abs(Math.sin(gt * 18)) * 8;
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'worry', mouth: 0, look: [0.4, -0.6], bounce: tap * 0.3, noGroundShadow: true, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt) }));
  bedFront(ctx);
  sideTable(ctx, 330, 1520, null, gt);
  // il tempo vola: grande orologio con le lancette che corrono + linee di velocità
  const mins = CS(gt) / 60;
  bigClock(ctx, 540, 700, 190, mins, gt);
  screen(ctx, () => { ctx.save(); ctx.globalAlpha = 0.35; const R = rng(3); for (let i = 0; i < 14; i++) { const y = R() * 1920, x = ((R() * 1500 + gt * 2600) % 1500) - 200; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 260, 5); } ctx.restore(); });
});
shot(25.6, 27.3, 'cut', (ctx, gt, lt) => {
  // blackout: dissolvenza al nero, resta solo la luce del tablet sul viso
  const d = smooth(seg(gt, 25.6, 25.85));
  cam(ctx, push(lt, 1.7, 1.9, 0.06), 740, 1110, 0, pulse(gt, 25.6, 0.3) * 0.5, gt);
  roomBase(ctx, gt, { n: lerp(N0, 1, d), dark: d * 0.9 });
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'shock', mouth: 0, look: [0.3, -0.2], noGroundShadow: true, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt, { glow: 1.2 }) }));
  bedFront(ctx);
  tint(ctx, `rgba(10,8,40,${0.55 * d})`);
  glow(ctx, 740, 1110, 330, 'rgba(140,215,255,0.5)', d);
});
shot(27.3, 29.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 2.1, 0.08), 760, 1110, 0, 0.12, gt);
  roomBase(ctx, gt, { n: 1, dark: 0.9 });
  const on = gt > 27.6 ? 1 : 0, tr = Math.sin(gt * 30) * 2;
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: on ? 'happy' : 'worry', mouth: 0, bounce: tr, look: [0.6, 0.2], noGroundShadow: true, hands: [[-150, -172], [170, -470]], extra: (c) => { torch(c, 200, -480, 0.55, -0.35, on, gt, 1200); tabletBack(c, -90, -260, 0.5, gt, { rot: 0.5, glow: 0.6 }); } }));
  bedFront(ctx);
  tint(ctx, 'rgba(10,8,40,0.45)');
  if (on) glow(ctx, 900, 980, 420, 'rgba(255,240,180,0.35)');
});
shot(29.6, 31.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 1.1, 0.04), 520, 1200, 0, 0, gt);
  roomBase(ctx, gt, { n: 1, dark: 0.92 });
  sideTable(ctx, 330, 1520, null, gt);
  drawCat(ctx, 200, 1760, 0.5, fuffi(gt, { look: [0.6, -0.5] }));
  tint(ctx, 'rgba(8,6,35,0.55)');
  // il fascio della torcia esplora la stanza
  const a = lerp(-2.6, -3.5, smooth(seg(gt, 29.6, 31.0)));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(820, 1200); ctx.rotate(a);
  const g = ctx.createLinearGradient(0, 0, 1100, 0); g.addColorStop(0, 'rgba(255,245,190,0.5)'); g.addColorStop(1, 'rgba(255,245,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(1100, -330); ctx.lineTo(1100, 330); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill(); ctx.restore();
  for (const sx of [-24, 24]) { glow(ctx, 200 + sx * 0.5, 1610, 26, 'rgba(140,255,120,0.9)'); }
});

// ======================= SCENA 4 · MESSAGGIO 3 (31.0 – 45.6)
shot(31.0, 32.2, 'flash', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.2, 1.25, 0.06), 700, 1150, 0, 0, gt);
  roomBase(ctx, gt);
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'determined', mouth: 0, look: [0, 0.7], noGroundShadow: true, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt) }));
  bedFront(ctx);
  sideTable(ctx, 330, 1520, null, gt);
});
shot(32.2, 33.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 2.0, 0.08), 740, 1080, 0, 0, gt);
  roomBase(ctx, gt);
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'determined', look: [0, 0.8], headTilt: 0.06, noGroundShadow: true, armsFront: true, hands: [[-70, -300], [40 + Math.sin(gt * 30) * 10, -330]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt) }));
  bedFront(ctx);
});
shot(33.6, 37.6, 'cut', (ctx, gt, lt) => tabletShot(ctx, gt, lt, 4.0, { k: 0.05 }));
shot(37.6, 39.2, 'cut', (ctx, gt, lt) => tabletShot(ctx, gt, lt, 1.6, { z0: 1.05, k: 0.06, buzz: (t) => (t < 38.2 ? 1 : 0) }));
// finestra vista da fuori: Fuffi sul davanzale con la finestra aperta
function windowOutside(ctx, gt, o = {}) {
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#1c1f55'], [1, '#2c2466']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.save(); ctx.globalAlpha = 0.25; for (let y = -200; y < 2200; y += 70) for (let x = -400 + ((y / 70) % 2) * 70; x < 1500; x += 140) { ctx.strokeStyle = '#0e1040'; ctx.lineWidth = 4; ctx.strokeRect(x, y, 140, 70); } ctx.restore();
  const wx = 540, wy = 420, ww = 760, wh = 900;
  ctx.save(); ctx.clip(rrect(wx - ww / 2, wy, ww, wh, 40));
  ctx.fillStyle = vgrad(ctx, wy, wy + wh, [[0, '#ff9f6e'], [1, '#ffc48a']]); ctx.fillRect(wx - ww / 2, wy, ww, wh);
  ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff'; for (let x = wx - ww / 2; x < wx + ww / 2; x += 110) ctx.fillRect(x, wy, 40, wh); ctx.restore();
  const cols = ['#ffe36b', '#ff8fb1', '#8fe3ff']; for (let i = 0; i < 10; i++) { const x = wx - ww / 2 + 40 + i * 76, y = wy + 80 + Math.sin(i / 9 * Math.PI) * 50; glow(ctx, x, y, 26, cols[i % 3], 0.5); ctx.fillStyle = cols[i % 3]; ctx.fill(ellipse(x, y, 8, 11)); }
  if (o.inside) o.inside(ctx);
  ctx.restore();
  ctx.lineWidth = 34; ctx.strokeStyle = '#fff3e0'; ctx.stroke(rrect(wx - ww / 2, wy, ww, wh, 40)); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(rrect(wx - ww / 2 - 17, wy - 17, ww + 34, wh + 34, 50));
  // anta destra: vetro chiuso; anta sinistra: aperta (k=1) → chiusa (k=0)
  const glass = (x0, x1) => { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#cfefff'; ctx.fillRect(x0, wy, x1 - x0, wh); ctx.globalAlpha = 0.35; line(ctx, [[x0 + 60, wy + 200], [x0 + 220, wy + 40]], 16, '#ffffff'); line(ctx, [[x0 + 60, wy + 330], [x0 + 320, wy + 70]], 8, '#ffffff'); ctx.restore(); };
  glass(wx, wx + ww / 2); line(ctx, [[wx, wy], [wx, wy + wh]], 20, '#fff3e0'); line(ctx, [[wx + 10, wy], [wx + 10, wy + wh]], 4, OUT);
  const op = o.open ?? 0;
  if (op < 0.05) glass(wx - ww / 2, wx);
  else { ctx.save(); ctx.translate(wx - ww / 2, wy); ctx.transform(1 - op * 0.75, -op * 0.18, 0, 1, 0, 0); ctx.globalAlpha = 0.9; ctx.lineWidth = 20; ctx.strokeStyle = '#fff3e0'; ctx.strokeRect(0, 0, ww / 2, wh); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.strokeRect(-10, -10, ww / 2 + 20, wh + 20); ctx.globalAlpha = 0.15; ctx.fillStyle = '#cfefff'; ctx.fillRect(0, 0, ww / 2, wh); ctx.restore(); }
  line(ctx, [[wx - ww / 2, wy + wh * 0.5], [wx + ww / 2, wy + wh * 0.5]], 0.001, 'rgba(0,0,0,0)');
  tone(ctx, rrect(wx - ww / 2 - 70, wy + wh + 10, ww + 140, 70, 16), '#fff3e0', '#e8d5bc', 0, -10, 6);
  glow(ctx, wx, wy + wh / 2, 900, 'rgba(255,170,100,0.18)');
  vignette(ctx, 'rgba(6,6,30,0.6)');
}
shot(39.2, 40.6, 'slide', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 1.0, 0.06), 540, 1000, 0, 0, gt);
  windowOutside(ctx, gt, { open: 1, inside: (c) => {
    const crouch = Math.sin(gt * 9) * 6;
    drawCat(c, 470, 1312, 0.75, fuffi(gt, { look: [0.2, 0.6], tilt: -0.05, wag: 1, bounce: crouch }));
  } });
});
shot(40.6, 41.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 0.9, 1.08, 0.08), 540, 1000, 0, 0, gt);
  const run = smooth(seg(gt, 40.6, 41.2)), shut = easeIn(seg(gt, 41.15, 41.45));
  windowOutside(ctx, gt, { open: 1 - shut, inside: (c) => {
    drawLeo(c, lerp(980, 640, run), 1840, 0.95, leo(gt, { expr: 'determined', mouth: 0.5, look: [-0.8, 0], turn: -0.5, walk: gt * 3.2, lean: -0.12, hands: [[-150, -172], [lerp(150, -230, run), lerp(-200, -620, run)]] }));
    drawCat(c, 470, 1312, 0.75, fuffi(gt, { look: [0.2, 0.6], wag: 1, bounce: Math.sin(gt * 9) * 6 }));
  } });
});
shot(41.5, 43.0, 'cut', (ctx, gt, lt) => {
  const hit = seg(gt, 41.62, 41.75), slide = easeIn(seg(gt, 42.05, 42.95));
  cam(ctx, 1.25 + lt * 0.04, 540, 900, 0, pulse(gt, 41.75, 0.3) * 0.6, gt);
  windowOutside(ctx, gt, { open: 0, inside: (c) => {} });
  // Fuffi spiaccicato sul vetro (dall'interno), poi scivola giù
  ctx.save(); ctx.translate(560, lerp(lerp(1300, 880, easeOut(hit)), 1260, slide));
  const sq = gt > 41.75 ? 1 : 0; ctx.scale(lerp(0.9, 1.4, sq) * 1.0, lerp(0.9, 0.78, sq));
  drawCat(ctx, 0, 140, 0.95, fuffi(gt, { look: [0, 0], blink: sq ? 0.9 : 0, tilt: 0, mouth: sq * 0.6 }));
  ctx.restore();
  if (gt > 42.0) { ctx.save(); ctx.globalAlpha = 0.25; line(ctx, [[480, 860], [480, lerp(860, 1180, slide)]], 30, '#ffffff'); line(ctx, [[640, 860], [640, lerp(860, 1160, slide)]], 26, '#ffffff'); ctx.restore(); }
  if (gt > 41.75 && gt < 42.5) screen(ctx, () => txt(ctx, 'BOING!', 700, 640, { size: 110, fill: YEL, rot: 0.12, sc: easeBack(seg(gt, 41.75, 41.95)) }));
});
shot(43.0, 45.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.15, 0.06), 520, 1250, 0, 0, gt);
  roomBase(ctx, gt);
  bedFront(ctx);
  drawLeo(ctx, 640, 1800, 0.78, leo(gt, { expr: 'happy', mouth: 0, look: [-0.6, 0.6], turn: -0.3, hands: [[-150, -172], [120, -470]], extra: (c) => tabletBack(c, 70, -470, 0.5, gt, { rot: -0.2 }) }));
  drawCat(ctx, 250, 1760, 0.55, fuffi(gt, { look: [0.3, 0.3], tilt: Math.sin(gt * 3) * 0.15, halfEye: 0.8 }));
  dizzy(ctx, 250, 1500, 90, gt);
});

// ======================= SCENA 5 · MESSAGGIO 4 (45.6 – 58.7) · icona più azzurra
shot(45.6, 48.3, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.5, 0.08), 740, 1150, 0, 0, gt);
  roomBase(ctx, gt);
  const up = easeBack(seg(gt, 45.9, 46.4));
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'happy', look: [0, -0.4], bounce: -up * 30 + Math.sin(gt * 10) * 4, noGroundShadow: true, hands: [[lerp(-70, -200, up), lerp(-300, -760, up)], [lerp(70, 200, up), lerp(-300, -760, up)]], extra: (c) => tabletBack(c, lerp(0, 210, up), lerp(-310, -830, up), 0.5, gt, { rot: up * 0.4 }) }));
  bedFront(ctx);
  for (let i = 0; i < 6; i++) sparkle(ctx, 540 + Math.cos(i + gt * 2) * 330, 900 + Math.sin(i * 1.7 + gt * 2) * 200, 22, '#ffe27a', up);
});
shot(48.3, 52.0, 'cut', (ctx, gt, lt) => tabletShot(ctx, gt, lt, 3.7, { z0: 1.0, k: 0.12, buzz: (t) => (t < 48.9 ? 1 : 0), fy: lerp(0, -80, smooth(seg(gt, 48.8, 50.0))) }));
shot(52.0, 54.6, 'cut', (ctx, gt, lt) => {
  tabletShot(ctx, gt, lt, 2.6, { z0: 1.28, k: 0.08, fx: 0, fy: -170 - 20 * lt, noHands: true });
  const k = easeBack(seg(gt, 53.9, 54.15));
  if (k > 0) screen(ctx, () => { tint(ctx, `rgba(255,60,80,${0.12 * k})`); txt(ctx, 'NON APRIRE', 540, 1335, { size: 128, fill: '#ff5468', sc: k * (1 + 0.04 * Math.sin(gt * 20)), rot: -0.05, lw: 16 }); });
});
shot(54.6, 56.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 2.2, 0.08), 330, 1340, 0, 0, gt);
  roomBase(ctx, gt);
  sideTable(ctx, 330, 1520, null, gt);
  drawCat(ctx, 330, 1276, 0.5, fuffiStill(gt, { look: [0.9, -0.2], tilt: 0 }));
});
shot(56.8, 58.7, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 2.3, 0.12), 740, 1080, 0, 0.08, gt);
  roomBase(ctx, gt);
  const gulp = pulse(gt, 57.4, 0.4);
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'worry', mouth: 0, look: [0, 0.6], bounce: gulp * 8, noGroundShadow: true, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt) }));
  bedFront(ctx);
  // gocciolina di sudore
  const sx = 860, sy = 940 + seg(gt, 57.0, 58.6) * 60; flat(ctx, blob([[sx, sy - 26], [sx + 16, sy + 4], [sx, sy + 18], [sx - 16, sy + 4]], 0.6), '#9fdcff', 4, '#4a8fc0');
});

// ======================= SCENA 6 · SI APRE? (58.7 – 72.0) · il campanello
shot(58.7, 60.6, 'flash', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.9, 1.35, 0.06), 740, 1150, 0, pulse(gt, 58.8, 0.5) * 0.8, gt);
  roomBase(ctx, gt);
  const jump = easeOut(seg(gt, 58.75, 58.95)) * (1 - easeIn(seg(gt, 59.2, 59.6)));
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'shock', mouth: 0, look: [-0.8, -0.2], bounce: -jump * 70, noGroundShadow: true, armsFront: true, hands: [[-110, -330], [110, -330]], extra: (c) => tabletBack(c, 0, -340, 0.5, gt) }));
  bedFront(ctx);
  drawCat(ctx, 220, 1760, 0.5, fuffiStill(gt, { look: [-0.8, -0.5] }));
  screen(ctx, () => txt(ctx, 'DIN-DON!', 540, 560, { size: 130, fill: YEL, rot: -0.08, sc: easeBack(seg(gt, 58.75, 59.0)) * (1 + 0.05 * Math.sin(gt * 30)) }));
});
shot(60.6, 63.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.0, 0.1), 540, 1100, 0, 0.1, gt);
  entryHall(ctx, gt);
  const k = seg(gt, 60.6, 63.2);
  drawCat(ctx, lerp(380, 450, k), lerp(1900, 1700, k), 0.4, fuffiStill(gt, { run: undefined, look: [0.3, -0.6] }));
  drawLeo(ctx, lerp(560, 560, k), lerp(1820, 1560, k), lerp(0.62, 0.48, k), leo(gt, { back: true, walk: gt * 0.8, hands: [[-170, -260], [170, -260]] }));
  dust(ctx, gt, 20, 13, 'rgba(255,220,150,0.6)');
});
shot(63.2, 65.5, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.0, 0.08), 540, 1000, 0, 0.12, gt);
  ctx.fillStyle = '#1b3a32'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  door(ctx, 540, 1700, 1.25, gt, { light: 1 });
  // Leo con l'orecchio contro la porta
  drawLeo(ctx, 800, 2050, 1.05, leo(gt, { expr: 'worry', mouth: 0, look: [-0.9, 0], turn: -0.8, headTilt: -0.12, hands: [[-150, -172], [-120, -520]] }));
  tint(ctx, 'rgba(10,30,24,0.25)');
  const v = gt > 62.4 ? 0.6 + 0.4 * Math.sin(gt * 20) : 0; for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = v * (0.7 - i * 0.2); curve(ctx, 300 - i * 40, 700 - i * 30, 260 - i * 40, 800, 300 - i * 40, 900 + i * 30, 9, '#ffe08a'); ctx.restore(); }
});
shot(65.5, 68.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.6, 0.14), 520, 860, 0, 0.12, gt);
  ctx.fillStyle = '#1b3a32'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  door(ctx, 540, 1700, 1.25, gt, { light: 1, spyLit: true });
  const lean = smooth(seg(gt, 65.6, 67.0));
  drawLeo(ctx, lerp(700, 560, lean), lerp(1900, 1760, lean), 1.25, leo(gt, { back: true, headTilt: -0.06 * lean, hands: [[-200, -420], [200, -420]] }));
  tint(ctx, 'rgba(10,30,24,0.2)');
});
function otherLeoOutside(ctx, gt, o = {}) {
  drawLeo(ctx, 540 + (o.dx || 0), 1480 + (o.dy || 0), o.s ?? 0.9, altro(gt, { look: o.look || [0, 0.1], hands: o.hands || [[-150, -172], [100, -420]], headTilt: Math.sin(gt * 1.3) * 0.03 }));
  // luce del lampione sulla sua guancia
  glow(ctx, 330, 700, 420, 'rgba(255,200,90,0.2)');
}
shot(68.0, 70.4, 'cut', (ctx, gt, lt) => {
  const z = 1 + 0.04 * lt;
  peephole(ctx, 540, 860, 470, gt, (c) => { c.translate(540, 860); c.scale(z, z); c.translate(-540, -860); otherLeoOutside(c, gt, { hands: [[-150, -172], [100, -420]] }); });
  const k = easeBack(seg(gt, 69.0, 69.35));
  if (k > 0) screen(ctx, () => txt(ctx, 'IDENTICO', 540, 1395, { size: 120, fill: YEL, sc: k, rot: -0.04 }));
});
shot(70.4, 72.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 2.4, 0.12), 720, 1100, 0, 0.18, gt);
  entryHall(ctx, gt);
  drawLeo(ctx, 740, 1600, 0.8, leo(gt, { expr: 'shock', mouth: 0, look: [-0.4, -0.1], turn: -0.3, hands: [[-150, -172], [150, -172]] }));
  tint(ctx, 'rgba(10,30,24,0.2)');
});

// ======================= SCENA 7 · SI APRE? (72.0 – 86.6) · chi mente?
shot(72.0, 75.0, 'whoosh', (ctx, gt, lt) => {
  peephole(ctx, 540, 860, 470, gt, (c) => { const z = 1.05 + 0.04 * lt; c.translate(540, 860); c.scale(z, z); c.translate(-540, -860); otherLeoOutside(c, gt, { hands: [[-120, -400], [110, -400]], look: [0.2, 0] }); });
});
shot(75.0, 78.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.6, 1.15, 0.08), 520, 1050, 0, 0.12, gt);
  ctx.fillStyle = '#1b3a32'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  door(ctx, 420, 1700, 1.1, gt, { light: 0.8 + 0.2 * Math.sin(gt * 3) });
  drawLeo(ctx, 690, 1880, 0.95, leo(gt, { expr: 'worry', mouth: 0, look: [-0.8, -0.1], turn: -0.6, hands: [[-150, -172], [120, -330]], extra: (c) => tabletBack(c, 60, -330, 0.5, gt, { rot: -0.2, glow: 0.6 }) }));
  tint(ctx, 'rgba(10,30,24,0.25)');
  drawCat(ctx, 330, 1800, 0.45, fuffiStill(gt, { look: [0.2, -0.8] }));
});
shot(78.6, 80.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 2.1, 0.1), 800, 1300, 0, 0.12, gt);
  ctx.fillStyle = '#1b3a32'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  door(ctx, 420, 1700, 1.1, gt, { light: 0.9 });
  drawLeo(ctx, 870, 1880, 0.95, leo(gt, { expr: 'shock', mouth: 0, look: [0.3, 0.6], turn: -0.2, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt, { buzz: gt < 79.4 ? 1 : 0 }) }));
  tint(ctx, 'rgba(10,30,24,0.2)');
});
shot(80.2, 82.8, 'cut', (ctx, gt, lt) => tabletShot(ctx, gt, lt, 2.6, { bg: hallBlur, k: 0.08, fy: -40 }));
shot(82.8, 84.8, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 2.3, 0.1), 740, 1060, 0, 0.16, gt);
  entryHall(ctx, gt);
  const lk = Math.sin((gt - 82.8) * 3.2) > 0 ? -1 : 1;
  drawLeo(ctx, 740, 1600, 0.8, leo(gt, { expr: 'worry', mouth: 0, look: [lk * 0.9, 0], turn: lk * 0.35, armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt) }));
  tint(ctx, 'rgba(10,30,24,0.2)');
});
shot(84.8, 86.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.0, 0.05), 540, 1050, 0, 0.1, gt);
  ctx.fillStyle = '#1b3a32'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  // porta a sinistra (luce gialla) · tablet a destra (luce azzurra) · Leo nel mezzo
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 160, 1100, 600, 'rgba(255,190,80,0.35)'); glow(ctx, 940, 1100, 600, 'rgba(110,200,255,0.35)'); ctx.restore();
  door(ctx, 180, 1650, 0.8, gt, { light: 1 });
  tabletFront(ctx, 900, 1060, 0.3, gt, (c) => chat()(c, gt), { glow: 1.2 });
  drawLeo(ctx, 560, 1800, 0.62, leo(gt, { expr: 'worry', mouth: 0, look: [Math.sin(gt * 2.5) * 0.9, 0], turn: Math.sin(gt * 2.5) * 0.3 }));
});

// ======================= SCENA 8 · SI APRE? (86.6 – 98.0) · 21:55, il silenzio
shot(86.6, 89.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.25, 0.06), 540, 1300, 0, 0.08, gt);
  ctx.fillStyle = '#1b3a32'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  door(ctx, 540, 1700, 1.1, gt, { light: 1 });
  const k = smooth(seg(gt, 86.6, 88.4));
  if (k < 1) drawCat(ctx, lerp(900, 560, k), 1840, 0.6, { ...FUFFI, t: gt, run: gt * 1.2, flip: true });
  else drawCat(ctx, 560, 1840, 0.6, fuffiStill(gt, { look: [0, -1], tilt: 0 }));
});
shot(89.4, 91.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 2.2, 0.08), 560, 1620, 0, 0.08, gt);
  ctx.fillStyle = '#1b3a32'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  door(ctx, 540, 1700, 1.1, gt, { light: 1 });
  const turn = smooth(seg(gt, 89.6, 90.0)), ears = smooth(seg(gt, 90.2, 90.6));
  drawCat(ctx, 560, 1840, 0.6, fuffiStill(gt, { look: [lerp(0, 1, turn), lerp(-1, 0.2, turn)], tilt: turn * 0.15, earsDown: ears }));
  glow(ctx, 900, 1600, 300, 'rgba(110,200,255,0.3)');
});
shot(91.4, 94.4, 'cut', (ctx, gt, lt) => tabletShot(ctx, gt, lt, 3.0, { bg: hallBlur, k: 0.06, screen: (c, t) => bigTimer(c, t) }));
function bigTimer(c, t) {
  c.save(); c.beginPath(); c.roundRect(-410, -540, 820, 1080, 34); c.clip();
  c.fillStyle = vgrad(c, -540, 540, [[0, '#0f1638'], [1, '#26205a']]); c.fillRect(-410, -540, 820, 1080);
  avatar(c, 0, -330, 90, BLU_AV);
  const s = Math.max(0, EV_END - CS(t)), red = s < 60;
  c.textAlign = 'center'; c.font = '800 230px Baloo'; c.fillStyle = red ? '#ff5468' : '#ffffff'; c.fillText(fmt(s), 0, 120);
  c.font = '700 44px Fredoka'; c.fillStyle = '#bfe6ff'; c.fillText('tempo rimasto', 0, 210);
  c.lineWidth = 18; c.strokeStyle = 'rgba(255,255,255,0.15)'; c.beginPath(); c.arc(0, 40, 320, 0, TAU); c.stroke();
  c.strokeStyle = red ? '#ff5468' : '#7fd8ff'; c.beginPath(); c.arc(0, 40, 320, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(s / 300)); c.stroke();
  c.restore();
}
shot(94.4, 96.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.7, 0.08), 540, 1500, 0, 0.12, gt);
  ctx.fillStyle = '#1b3a32'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  door(ctx, 540, 1700, 1.1, gt, { light: 0.7 + 0.3 * Math.abs(Math.sin(gt * 2)) });
  // un'ombra si muove dietro la fessura in basso
  const sx = 540 + Math.sin(gt * 1.6) * 160; ctx.fillStyle = 'rgba(10,20,15,0.6)'; ctx.fill(ellipse(sx, 1695, 90, 10));
});
shot(96.2, 98.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 2.5, 0.12), 740, 1060, 0, 0.2, gt);
  entryHall(ctx, gt);
  drawLeo(ctx, 740, 1600, 0.8, leo(gt, { expr: 'worry', mouth: 0, look: [0, 0.2], armsFront: true, hands: [[-70, -300], [70, -300]], extra: (c) => tabletBack(c, 0, -310, 0.5, gt) }));
  tint(ctx, 'rgba(60,0,10,0.18)');
  const sx = 870, sy = 930 + seg(gt, 96.4, 97.8) * 70; flat(ctx, blob([[sx, sy - 26], [sx + 16, sy + 4], [sx, sy + 18], [sx - 16, sy + 4]], 0.6), '#9fdcff', 4, '#4a8fc0');
});

// ======================= SCENA 9 · 21:59, countdown rosso (98.0 – 109.8) · tagli di 1 secondo
shot(98.0, 100.4, 'cut', (ctx, gt, lt) => { cam(ctx, push(lt, 2.4, 1.0, 0.06), 540, 960, 0, 0.12, gt); handOnHandle(ctx, gt, smooth(seg(gt, 98.0, 99.0)), 0); tint(ctx, 'rgba(60,0,10,0.15)'); });
shot(100.4, 102.2, 'cut', (ctx, gt, lt) => { cam(ctx, push(lt, 1.8, 1.05, 0.05), 540, 960, 0, 0.12, gt); handOnHandle(ctx, gt, 1 - smooth(seg(gt, 100.8, 101.6)), 0); tint(ctx, 'rgba(60,0,10,0.15)'); });
const FAST = [
  ['tablet', 102.2], ['spy', 103.2], ['fuffi', 104.2], ['clock', 105.2], ['handle', 106.0], ['tablet', 106.8], ['face', 107.6], ['spy', 108.4], ['face2', 109.1],
];
FAST.forEach(([kind, t0], i) => {
  const t1 = i + 1 < FAST.length ? FAST[i + 1][1] : 110.3;
  shot(t0, t1, 'cut', (ctx, gt, lt) => {
    if (kind === 'tablet') return tabletShot(ctx, gt, lt, t1 - t0, { bg: hallBlur, z0: 1.15, k: 0.1, screen: (c, t) => bigTimer(c, t), noHands: true });
    if (kind === 'spy') return peephole(ctx, 540, 860, 470, gt, (c) => { const z = 1.35 + 0.08 * lt; c.translate(540, 860); c.scale(z, z); c.translate(-540, -860); otherLeoOutside(c, gt, { hands: [[-150, -172], [150, -172]], look: [0, 0.3] }); });
    if (kind === 'fuffi') { cam(ctx, push(lt, 1, 2.6, 0.1), 560, 1600, 0, 0.1, gt); ctx.fillStyle = '#1b3a32'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); door(ctx, 540, 1700, 1.1, gt, {}); drawCat(ctx, 560, 1840, 0.6, fuffiStill(gt, { look: [0, -1], earsDown: 0.4 })); return; }
    if (kind === 'clock') { screen(ctx, () => { ctx.fillStyle = '#1a0610'; ctx.fillRect(0, 0, 1080, 1920); bigClock(ctx, 540, 900, 320 * push(lt, 0.8, 1, 0.1), 59 + (CS(gt) % 60) / 60, gt, true); }); return; }
    if (kind === 'handle') { cam(ctx, push(lt, 0.8, 1.3, 0.1), 600, 960, 0, 0.2, gt); handOnHandle(ctx, gt, 1, 0.15 * Math.sin(gt * 6)); tint(ctx, 'rgba(60,0,10,0.2)'); return; }
    // primissimi piani di Leo: tremolio, respiro
    cam(ctx, push(lt, t1 - t0, kind === 'face' ? 3.0 : 3.4, 0.1), 740, 1100, 0, 0.3, gt);
    entryHall(ctx, gt);
    drawLeo(ctx, 740, 1600, 0.8, leo(gt, { expr: 'worry', mouth: talk('narr', gt, 0.45), look: [kind === 'face' ? -0.7 : 0.7, 0.1], turn: kind === 'face' ? -0.2 : 0.2 }));
    tint(ctx, 'rgba(70,0,12,0.2)');
  });
});

// ======================= SCENA 10 · SCEGLI (110.3 – 114.7) · Leo guarda noi
shot(110.3, END, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, END - 110.3, 2.2, 0.12), 740, 1070, 0, 0.06, gt);
  entryHall(ctx, gt);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 520, 1000, 380, 'rgba(255,190,80,0.25)'); glow(ctx, 960, 1000, 380, 'rgba(110,200,255,0.25)'); ctx.restore();
  drawLeo(ctx, 740, 1600, 0.8, leo(gt, { expr: 'determined', mouth: talk('narr', gt), look: [0, 0.15], hands: [[-150, -172], [150, -172]] }));
});

// ======================= SCHERMATA FINALE A / B (114.7 – 120)
shot(END, DUR, 'whoosh', (ctx, gt, lt) => {
  screen(ctx, () => {
    const inA = easeOut(seg(gt, END, END + 0.4)), inB = easeOut(seg(gt, END + 0.1, END + 0.5));
    // metà A: giallo caldo, porta aperta con luce dorata
    ctx.save(); ctx.translate(lerp(-560, 0, inA), 0); ctx.beginPath(); ctx.rect(0, 0, 540, 1920); ctx.clip();
    ctx.fillStyle = vgrad(ctx, 0, 1920, [[0, '#ffcf5a'], [1, '#ff9a3c']]); ctx.fillRect(0, 0, 540, 1920);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.2 + Math.sin(gt + i) * 0.02; ctx.fillStyle = 'rgba(255,245,200,0.12)'; ctx.beginPath(); ctx.moveTo(270, 860); ctx.lineTo(270 + Math.cos(a - 0.06) * 1400, 860 + Math.sin(a - 0.06) * 1400); ctx.lineTo(270 + Math.cos(a + 0.06) * 1400, 860 + Math.sin(a + 0.06) * 1400); ctx.closePath(); ctx.fill(); } ctx.restore();
    ctx.save(); ctx.translate(270, 770); ctx.scale(0.56, 0.56); ctx.translate(-270, -870);
    flat(ctx, rrect(130, 620, 280, 500, 14), '#fff4c4', 7); glow(ctx, 270, 870, 300, 'rgba(255,255,220,0.9)');
    ctx.save(); ctx.translate(130, 620); ctx.transform(0.45, -0.12, 0, 1, 0, 0); tone(ctx, rrect(0, 0, 280, 500, 10), '#7a4a2e', '#5c3420', 10, 0, 6); flat(ctx, circle(240, 260, 14), '#e6b94a', 4); ctx.restore();
    ctx.restore();
    ctx.restore();
    // metà B: azzurro ghiaccio, tablet acceso
    ctx.save(); ctx.translate(lerp(560, 0, inB), 0); ctx.beginPath(); ctx.rect(540, 0, 540, 1920); ctx.clip();
    ctx.fillStyle = vgrad(ctx, 0, 1920, [[0, '#bff0ff'], [1, '#6fc8f0']]); ctx.fillRect(540, 0, 540, 1920);
    tabletFront(ctx, 810, 770, 0.25, gt, (c) => chatScreen(c, gt, { msgs: MSGS.filter(m => m.t === 48.35), headerBlue: true }), { glow: 1.0 });
    ctx.restore();
    ctx.fillStyle = '#fff'; ctx.fillRect(536, 0, 8, 1920 * Math.min(inA, inB));
    // titolo in alto
    txt(ctx, 'CHI DICE', 540, 175, { size: 84, sc: easeBack(seg(gt, END + 0.2, END + 0.5)) });
    txt(ctx, 'LA VERITÀ?', 540, 268, { size: 84, fill: YEL, sc: easeBack(seg(gt, END + 0.3, END + 0.6)) });
    // cerchi A (oro) e B (azzurro)
    const btn = (x, y, L, col, ph, k, label) => {
      if (k <= 0) return; const s = k * (1 + 0.06 * Math.max(0, Math.sin(gt * 4.5 - ph)));
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); glow(ctx, 0, 0, 200, col, 0.6);
      flat(ctx, circle(0, 10, 92), 'rgba(10,0,25,0.4)', 0); flat(ctx, circle(0, 0, 92), col, 9); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 76, 0, TAU); ctx.stroke();
      txt(ctx, L, 0, 42, { size: 124, lw: 11, stroke: '#2a1640' }); ctx.restore();
      txt(ctx, label, x, y + 150, { size: 54, lw: 12, a: k > 0.5 ? 1 : 0 });
    };
    btn(270, 410, 'A', '#ffb820', 0, easeBack(seg(gt, END + 0.3, END + 0.7)), 'APRI LA PORTA');
    btn(810, 410, 'B', '#36b6f0', Math.PI, easeBack(seg(gt, END + 0.45, END + 0.85)), 'NON APRIRE');
    // i due Leo identici al centro (sinistra: polsino strappato · destra: polsino intero)
    const fk = easeBack(seg(gt, END + 0.6, END + 1.0));
    if (fk > 0) {
      ctx.save(); ctx.translate(540, 1150); ctx.scale(fk, fk); ctx.translate(-540, -1150);
      flat(ctx, rrect(70, 920, 940, 450, 40), 'rgba(22,12,42,0.35)', 0);
      ctx.save(); ctx.beginPath(); ctx.roundRect(70, 920, 940, 450, 40); ctx.clip();
      const pose = (torn, s) => ({ t: gt + (torn ? 0 : 0.7), expr: 'worry', blink: blinkAt(gt, torn ? 23 : 29), look: [torn ? 0.5 : -0.5, 0.1], turn: torn ? 0.15 : -0.15, tornCuff: torn, hands: [[-150, -172], [110, -330]], mouth: 0 });
      drawLeo(ctx, 300, 1500, 0.62, pose(true)); drawLeo(ctx, 780, 1500, 0.62, pose(false));
      ctx.restore();
      txt(ctx, '?', 540, 1210, { size: 170, fill: '#ffffff', sc: 1 + 0.12 * Math.sin(gt * 5), rot: 0.08 });
      ctx.restore();
    }
    const c = easeBack(seg(gt, 116.2, 116.55));
    if (c > 0) {
      ctx.save(); ctx.translate(540, 1480); ctx.scale(c, c);
      flat(ctx, rrect(-450, -95, 900, 190, 44), 'rgba(22,12,42,0.92)', 6, '#ffffff');
      txt(ctx, 'Chi dice la verità?', 0, -18, { size: 54, font: 'Fredoka', weight: 700, lw: 0, shadow: false });
      ctx.font = '62px Luckiest'; const a1 = 'SCRIVILO NEI COMMENTI: ', w1 = ctx.measureText(a1).width, w2 = ctx.measureText('A O B?').width; const x0 = -(w1 + w2) / 2;
      txt(ctx, a1, x0 + w1 / 2, 62, { size: 62, lw: 0, shadow: false }); txt(ctx, 'A', x0 + w1 + ctx.measureText('A').width / 2, 62, { size: 62, fill: YEL, lw: 0, shadow: false });
      txt(ctx, 'O B?', x0 + w1 + ctx.measureText('A ').width + ctx.measureText('O B?').width / 2, 62, { size: 62, fill: '#7fd8ff', lw: 0, shadow: false });
      ctx.restore();
    }
    const e = smooth(seg(gt, 117.6, 118.0));
    if (e > 0) {
      txt(ctx, 'Vince la scelta con più voti.', 540, 1652, { size: 46, font: 'Fredoka', weight: 700, lw: 9, a: e });
      txt(ctx, 'PARTE 2 DOMANI', 540, 1732, { size: 70, fill: YEL, lw: 13, a: e, sc: 1 + 0.04 * Math.sin(gt * 4) });
    }
    const h = seg(gt, 118.3, 118.5) * (0.55 + 0.45 * Math.round((Math.sin(gt * 6) + 1) / 2));
    if (h > 0) { txt(ctx, 'Hai notato l\u2019indizio? Riguarda il video', 510, 1800, { size: 36, font: 'Fredoka', weight: 700, lw: 7, a: h, fill: '#ffe9a8' }); eyesIcon(ctx, 948, 1788, h); }
  });
});
function eyesIcon(ctx, x, y, a) {
  ctx.save(); ctx.globalAlpha = a; for (const s of [-1, 1]) { flat(ctx, ellipse(x + s * 22, y, 19, 25), '#ffffff', 4); flat(ctx, circle(x + s * 22 + 7, y + 4, 9), INK, 0); } ctx.restore();
}
