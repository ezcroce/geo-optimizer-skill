// LA CHIAVE SENZA LUCE — serie di Leo, mondo delle Chiavi, storia con scelta A/B. Verticale 1080x1920, 24 fps, 90 s.
import { OUT, TAU, clamp, lerp, smooth, easeOut, easeInOut, easeBack, rng, tone, flat, ellipse, circle, rrect, blob, line, curve, sparkle, glow } from './draw.js';
import { drawLeo, drawCat, FUFFI } from './characters.js';
import { room, X0, X1, Y0, Y1, vgrad } from './backgrounds.js';
import { piazza, fountain, leaves, evenSky } from './giorno_bg.js';
import { magicKey, sindaco, pip, magicDoor, houseWall, portaAlba, lostRoom, lostItem, candles, note, starPath, RAINBOW } from './chiave_bg.js';
import { createVideo, W as VW, H as VH, FPS as VFPS, YEL, BLU } from './engine.js';

export const W = VW, H = VH, FPS = VFPS, DUR = 90.0;
export const meta = { DUR, FPS };
const SPLIT = 83.2;

// sveglia: 06:00 → 06:59 (alle 07:00 deve sorgere il sole), rossa e pulsante da 06:50
const KF = [[0, 0], [4.6, 10], [17.2, 20], [28, 35], [39, 45], [50.4, 50], [61.1, 57], [72.1, 58], [74.0, 59]];
const minAt = (t) => { if (t >= KF[KF.length - 1][0]) return 59; for (let i = 1; i < KF.length; i++) if (t < KF[i][0]) { const [a, ma] = KF[i - 1], [b, mb] = KF[i]; return ma + (mb - ma) * (t - a) / (b - a); } return 59; };
const changedAt = (t) => { const m = Math.floor(minAt(t)); for (let i = 1; i < KF.length; i++) { const [a, ma] = KF[i - 1], [b, mb] = KF[i]; if (m >= ma && m < mb + 1e-9 && mb > ma) return a + (b - a) * (m - ma) / (mb - ma); } return 0; };

const E = createVideo({
  DUR, timeline: 'data/timeline_chiave.json', splitAt: SPLIT, titleUntil: 2.5, maxWords: 2, maxChars: 13,
  title: [['LA CHIAVE', 112, '#fff'], ['SENZA LUCE', 112, YEL]],
  hud: { clockX: 860 },
  clock: (t) => { const m = Math.floor(minAt(t)); return { time: `06:${String(m).padStart(2, '0')}`, red: m >= 50, pulse: m >= 50, flipAt: changedAt(t) }; },
  scenes: [
    { t: 0, label: 'ALBA', time: '06:00' },
    { t: 4.6, label: 'IL GIORNO DELLE CHIAVI', time: '06:10', labelSize: 44 },
    { t: 17.2, label: 'LA TUA È STRANA', time: '06:20', labelSize: 54 },
    { t: 28.0, label: 'ALBA', time: '06:35' },
    { t: 39.0, label: 'PORTA NEL MURO', time: '06:45', labelSize: 54 },
    { t: 50.4, label: 'COSE PERDUTE', time: '06:50' },
    { t: 61.1, label: 'SCEGLI', time: '06:57', labelCol: YEL },
  ],
});
export const CHIMES = E.CHIMES;
export const init = E.init, draw = E.draw;
const { shot, cam, push, seg, pulse, talk, blinkAt, txt, tint, mark } = E;

const leo = (t, o = {}) => ({ t, mouth: talk('leo', t), blink: blinkAt(t, 7), ...o });
const fuffi = (t, o = {}) => ({ ...FUFFI, t, mouth: talk('fuffi', t, 1.1), blink: blinkAt(t, 41), ...o });
const mia = (t, o = {}) => ({ kid: 'mia', t, mouth: talk('mia', t), blink: blinkAt(t, 13), ...o });
const kid = (name, t, o = {}) => ({ kid: name, t, mouth: 0, blink: blinkAt(t, name.length * 5), ...o });
/** chiave impugnata per l'anello: (hx, hy) = mano, nello spazio del personaggio */
const keyAt = (hx, hy, s, rot, kind, gk = 1, o = {}) => (c, t) => { const bx = (kind === 'leo' ? -95 : -130) * s; magicKey(c, hx - bx * Math.cos(rot), hy - bx * Math.sin(rot), s, rot, t, kind, gk, o); };
const holdKey = (t, kind, gk = 1, o = {}, s = 0.7) => (c) => keyAt(235, -770, s, -1.1, kind, gk, o)(c, t);
/** chiave di Leo: si scalda e vibra dalla scena 5 */
const HEAT = 39.4;
const heatAt = (t) => smooth(seg(t, HEAT, HEAT + 0.8));
const vib = (t) => t > HEAT && t < 50.4 ? Math.sin(t * 60) * 4 * heatAt(t) : 0;

// ---------------------------------------------------------------- fondali
const dawnWindow = (c, wx, wy, ww, wh, t) => {
  c.fillStyle = vgrad(c, wy, wy + wh, [[0, '#6a5ab8'], [0.5, '#ff9fb8'], [1, '#ffd08a']]); c.fillRect(wx - ww / 2, wy, ww, wh);
  glow(c, wx, wy + wh, 260, 'rgba(255,230,160,0.8)');
  c.fillStyle = '#7a5a9a'; c.fill(blob([[wx - 200, wy + wh], [wx - 200, wy + 330], [wx - 120, wy + 300], [wx - 90, wy + 340], [wx - 10, wy + 290], [wx + 40, wy + 330], [wx + 110, wy + 280], [wx + 200, wy + 320], [wx + 200, wy + wh]], 0.1));
  for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(255,250,230,${0.4 + 0.4 * Math.sin(t * 2 + i)})`; c.fill(circle(wx - 140 + i * 55, wy + 40 + (i % 3) * 40, 3)); }
};
function bedBack(ctx) {
  tone(ctx, rrect(560, 1060, 560, 380, 40), '#5aa0e0', '#3f80c0', 0, -14, 6);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(circle(660 + i * 180, 1150, 18)); }
  tone(ctx, rrect(880, 1230, 230, 100, 44), '#fffaf0', '#eadfce', 0, -10, 6);
}
function bedFront(ctx) {
  tone(ctx, rrect(520, 1380, 640, 250, 46), '#ff8f6e', '#e06f50', 0, -18, 6);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(circle(590 + i * 120, 1470 + (i % 2) * 50, 16)); }
}
const myRoom = (ctx, t) => { room(ctx, t, { noBed: true, windowFn: dawnWindow, lamp: 0.05 }); tint(ctx, 'rgba(255,140,170,0.10)'); };
function bunting(ctx, y, t, px = 0) {
  for (let k = 0; k < 2; k++) {
    const y0 = y + k * 120, x0 = X0 - 100 - px * 300;
    ctx.lineWidth = 4; ctx.strokeStyle = '#5a3a4a'; ctx.beginPath(); ctx.moveTo(x0, y0); for (let x = x0; x < X1 + 200; x += 40) ctx.lineTo(x, y0 + Math.sin((x - x0) / 1400 * Math.PI) * 60); ctx.stroke();
    for (let i = 0; i < 18; i++) { const x = x0 + 40 + i * 80, yy = y0 + Math.sin((x - x0) / 1400 * Math.PI) * 60, sw = Math.sin(t * 2 + i) * 0.08; ctx.save(); ctx.translate(x, yy); ctx.rotate(sw); flat(ctx, blob([[-22, 0], [22, 0], [0, 46]], 0.1), RAINBOW[(i + k * 2) % 6], 3); ctx.restore(); }
  }
}
/** piazza di Aurora all'alba · n: 0.45 alba rosa → 0.8 viola scuro */
function aurora(ctx, gt, o = {}) {
  piazza(ctx, gt, { n: o.n ?? 0.45, noTower: true, noFountain: o.noFountain ?? true, fountainX: o.fountainX, lamps: o.lamps ?? true, px: o.px || 0, moonX: 980, moonY: 120 });
  portaAlba(ctx, 540 - (o.px || 0) * 160, 1318, 0.44, gt, { empty: o.empty });
  if (o.bunting !== false) bunting(ctx, 560, gt, o.px || 0);
}
/** i bambini della piazza con le loro chiavi (gk: quanto brillano) */
function kidsRow(ctx, gt, gk = 1, o = {}) {
  const L = [['sofia', 170, 1720, 0.42, 'colori'], ['gio', 900, 1700, 0.4, 'fuoco'], ['marta', 330, 1650, 0.34, 'eco'], ['tommaso', 760, 1640, 0.34, 'vento']];
  for (const [n, x, y, s, k] of L) drawLeo(ctx, x, y, s, kid(n, gt, { expr: o.worry ? 'worry' : 'happy', look: [x < 540 ? 0.5 : -0.5, -0.3], turn: x < 540 ? 0.3 : -0.3, flip: x > 540, hands: [[-150, -172], [235, -770]], extra: holdKey(gt, k, gk) }));
}

// ======================= SCENA 1 · ALBA (0 – 4.6) · gancio
shot(0, 2.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.0, 0.1), 680, 1080, 0, 0, gt);
  myRoom(ctx, gt); bedBack(ctx);
  drawCat(ctx, 1000, 1300, 0.55, fuffi(gt, { look: [-0.6, 0.1], tilt: 0.06, wag: 0.3 }));
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: 'neutral', look: [0, 0.6], headTilt: 0.05, noGroundShadow: true, armsFront: true, hands: [[-70, -420], [70, -420]], extra: (c) => magicKey(c, 0, -440, 0.55, 0, gt, 'leo', 0) }));
  bedFront(ctx);
});
shot(2.4, 4.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 2.0, 0.12), 740, 1020, 0, 0, gt);
  myRoom(ctx, gt); bedBack(ctx);
  const sad = smooth(seg(gt, 3.4, 3.9));
  drawLeo(ctx, 740, 1560, 0.8, leo(gt, { expr: sad > 0.5 ? 'worry' : 'neutral', look: [0, 0.7], headTilt: 0.05 + sad * 0.05, noGroundShadow: true, armsFront: true, hands: [[-70, -420], [70, -420]], extra: (c) => magicKey(c, 0, -440, 0.55, 0, gt, 'leo', 0) }));
  bedFront(ctx);
  // un piccolo tentativo di brillare che si spegne
  const f = pulse(gt, 3.0, 0.6); if (f > 0) sparkle(ctx, 740 - 0.8 * 50, 1560 - 0.8 * 440, 16, '#fff3c0', f * 0.6);
});

// ======================= SCENA 2 · IL GIORNO DELLE CHIAVI (4.6 – 17.2)
shot(4.6, 7.9, 'whoosh', (ctx, gt, lt) => {
  const px = lerp(-0.15, 0.15, lt / 3.3);
  cam(ctx, push(lt, 3.3, 0.95, 0.05), 540, 1250, 0, 0, gt);
  aurora(ctx, gt, { px });
  kidsRow(ctx, gt, 1);
  for (let i = 0; i < 6; i++) note(ctx, 200 + i * 140, 1050 - ((gt * 80 + i * 70) % 300), 0.6, RAINBOW[i], Math.sin(((gt * 80 + i * 70) % 300) / 300 * Math.PI));
});
shot(7.9, 11.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.5, 0.08), 540, 1350, 0, 0, gt);
  aurora(ctx, gt, { px: 0.1 });
  const up = easeBack(seg(gt, 8.6, 9.3));
  const L = [['sofia', 260, 1880, 0.55, 'colori'], ['tommaso', 540, 1840, 0.5, 'vento'], ['gio', 820, 1880, 0.55, 'fuoco']];
  for (const [n, x, y, s, k] of L) drawLeo(ctx, x, y, s, kid(n, gt, { expr: 'happy', mouth: 0.4, look: [0.4, -0.9], headTilt: -0.05, hands: [[-150, -172], [lerp(235, 210, up), lerp(-600, -900, up)]], extra: (c) => keyAt(lerp(235, 210, up), lerp(-600, -900, up), 0.7, -1.3, k, 0.4 + up * 0.6, { sing: up * 0.7 })(c, gt) }));
});
// "una vola" — Mia e la Chiave del Vento
shot(11.1, 12.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.1, 1.5, 0.08), 540, 1250, 0, 0, gt);
  aurora(ctx, gt, { px: -0.1, bunting: false });
  // finestra nel cielo
  const k = easeBack(seg(gt, 11.2, 11.6));
  if (k > 0) { ctx.save(); ctx.translate(560, 620); ctx.scale(k, k); flat(ctx, rrect(-150, -120, 300, 240, 24), '#bff6ef', 8, '#2db3a6'); ctx.lineWidth = 6; ctx.strokeStyle = '#2db3a6'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 30 + i * 30, gt * 4 + i, gt * 4 + i + 3.6); ctx.stroke(); } ctx.restore(); }
  leaves(ctx, gt, 16, 5, 2.2);
  drawLeo(ctx, 400, 1900, 0.6, mia(gt, { expr: 'happy', look: [0.6, -0.8], turn: 0.25, hands: [[-150, -172], [215, -880]], extra: (c) => keyAt(215, -880, 0.75, -1.3, 'vento', 1, { sing: 0.7 })(c, gt) }));
});
// "una canta" — Chiave dell'Eco
shot(12.2, 13.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.0, 1.5, 0.08), 540, 1250, 0, 0, gt);
  aurora(ctx, gt, { px: 0.15, bunting: false });
  tint(ctx, 'rgba(140,90,220,0.12)');
  for (let i = 0; i < 4; i++) { const k = ((gt - 12.2) * 1.4 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineWidth = 10; ctx.strokeStyle = '#c8a8ff'; ctx.beginPath(); ctx.arc(700, 980, 80 + k * 600, 0, TAU); ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 5; i++) { const ph = (gt * 1.3 + i * 0.2) % 1; note(ctx, 300 + i * 150, 900 - Math.abs(Math.sin(ph * Math.PI * 2)) * 240, 0.8, '#b88cff', 1); }
  drawLeo(ctx, 640, 1900, 0.6, kid('marta', gt, { expr: 'happy', mouth: 0.6, look: [0.5, -0.8], hands: [[-150, -172], [215, -880]], extra: (c) => keyAt(215, -880, 0.75, -1.3, 'eco', 1, { sing: 1 })(c, gt) }));
});
// "una cambia i colori" — la fontana arcobaleno
shot(13.2, 14.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.2, 1.25, 0.06), 600, 1500, 0, 0, gt);
  aurora(ctx, gt, { px: 0.05, noFountain: false, fountainX: 700, bunting: false });
  const k = smooth(seg(gt, 13.4, 14.0));
  // acqua che diventa arcobaleno
  ctx.save(); ctx.globalAlpha = k; ctx.translate(700, 1700); ctx.scale(0.8, 0.8);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = RAINBOW[i]; ctx.beginPath(); ctx.ellipse(0, -46, 290 - i * 40, 66 - i * 9, 0, 0, TAU); ctx.fill(); }
  for (let i = 0; i < 16; i++) { const kk = ((i / 16) + gt * 0.6) % 1, side = i % 2 ? 1 : -1; flat(ctx, ellipse(side * kk * 150, -260 - Math.sin(kk * Math.PI) * 120 + kk * 200, 10, 14), RAINBOW[i % 6], 3); }
  ctx.restore();
  drawLeo(ctx, 300, 1900, 0.58, kid('tommaso', gt, { expr: 'happy', mouth: 0.5, look: [0.8, -0.2], turn: 0.3, hands: [[-150, -172], [235, -770]], extra: holdKey(gt, 'colori', 1, { sing: 0.6 }) }));
});
// "e una accende il fuoco gentile" — le candeline
shot(14.4, 17.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 1.5, 0.06), 560, 1350, 0, 0, gt);
  aurora(ctx, gt, { px: -0.1, bunting: false, lamps: false });
  candles(ctx, 720, 1640, 1.1, gt, [easeBack(seg(gt, 15.2, 15.5)), easeBack(seg(gt, 15.6, 15.9)), easeBack(seg(gt, 16.0, 16.3))]);
  drawLeo(ctx, 330, 1900, 0.6, kid('gio', gt, { expr: 'happy', mouth: 0.4, look: [0.9, 0.2], turn: 0.35, hands: [[-150, -172], [235, -700]], extra: (c) => keyAt(235, -700, 0.75, -0.5, 'fuoco', 1, { sing: 0.6 })(c, gt) }));
});

// ======================= SCENA 3 · LA TUA È STRANA (17.2 – 28.0)
shot(17.2, 19.4, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.05, 0.06), 540, 1350, 0, 0, gt);
  aurora(ctx, gt, { px: 0 });
  kidsRow(ctx, gt, 0.6);
  const wk = clamp((gt - 17.2) / 1.6);
  const up = easeBack(seg(gt, 18.8, 19.3));
  drawLeo(ctx, 540, lerp(2050, 1950, wk), 0.7, leo(gt, { expr: 'neutral', walk: wk < 1 ? gt * 1.6 : undefined, look: [0, -0.4], hands: [[-150, -172], [lerp(150, 220, up), lerp(-172, -880, up)]], extra: (c) => keyAt(lerp(150, 220, up), lerp(-172, -880, up), 0.65, -1.3, 'leo', 0)(c, gt) }));
});
shot(19.4, 21.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.2, 1.6, 0.06), 600, 1400, 0, 0, gt);
  aurora(ctx, gt, { px: 0.05, bunting: false });
  tint(ctx, 'rgba(40,20,80,0.15)');
  drawLeo(ctx, 540, 1900, 0.7, leo(gt, { expr: 'neutral', look: [0.4, -0.9], headTilt: -0.05, hands: [[-150, -172], [220, -880]], extra: (c) => keyAt(220, -880, 0.65, -1.3, 'leo', 0)(c, gt) }));
  // "..." nel silenzio
  const k = seg(gt, 20.3, 21.2);
  for (let i = 0; i < 3; i++) if (k > i / 3) flat(ctx, circle(760 + i * 40, 1180, 12), '#ffffff', 4);
});
shot(21.6, 23.2, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 1.6, 0.06), 480, 1380, 0, 0, gt);
  aurora(ctx, gt, { px: -0.15, bunting: false });
  drawLeo(ctx, 420, 1960, 0.85, mia(gt, { expr: 'neutral', look: [0.7, 0.1], turn: 0.3, headTilt: 0.1, hands: [[-150, -172], [235, -770]], extra: holdKey(gt, 'vento', 0.8) }));
});
shot(23.2, 24.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.4, 1.7, 0.06), 560, 1340, 0, 0, gt);
  aurora(ctx, gt, { px: 0.15, bunting: false });
  const dn = smooth(seg(gt, 23.4, 24.0));
  drawLeo(ctx, 560, 1960, 0.85, leo(gt, { expr: 'worry', look: [-0.2, lerp(0, 0.9, dn)], headTilt: dn * 0.12, slump: dn, hands: [[-150, -172], [150, -230]], extra: (c) => keyAt(150, -230, 0.6, 0.2, 'leo', 0)(c, gt) }));
});
shot(24.6, 28.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.4, 1.55, 0.08), 600, 1360, 0, 0, gt);
  aurora(ctx, gt, { px: 0.1, bunting: false });
  const k = easeInOut(seg(gt, 24.7, 25.4));
  const lx = 520, ly = 1980, sc = 0.82;
  drawLeo(ctx, lx, ly, sc, leo(gt, { expr: gt > 26.8 ? 'neutral' : 'worry', look: [lerp(-0.2, 0.8, k), lerp(0.8, -0.2, k)], headTilt: lerp(0.12, 0.05, k), slump: 1 - k * 0.6, hands: [[-150, -172], [150, -230]], extra: (c) => keyAt(150, -230, 0.6, 0.2, 'leo', 0)(c, gt) }));
  const fx = lerp(900, lx + sc * 165, k), fy = lerp(ly, ly - sc * 420, k) - Math.sin(k * Math.PI) * 220;
  drawCat(ctx, fx, fy, 0.42, fuffi(gt, { look: [-0.8, 0.1], tilt: -0.1, wag: 0.6, flip: true }));
  if (gt > 26.6) sparkle(ctx, lx + sc * 120, ly - sc * 700, 14, '#fff3c0', pulse(gt, 26.8, 0.8));
});

// ======================= SCENA 4 · ALBA, il Sindaco (28.0 – 39.0)
shot(28.0, 30.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.6, 1.1, 0.05), 540, 1330, 0, 0.1, gt);
  aurora(ctx, gt, { n: 0.62, px: 0 });
  kidsRow(ctx, gt, 0.5, { worry: gt > 29.4 });
  const k = easeOut(seg(gt, 28.0, 29.4));
  sindaco(ctx, lerp(1250, 600, k), 1960, 0.72, { t: gt, mouth: talk('sindaco', gt), blink: blinkAt(gt, 31), run: k < 1 ? gt * 2.2 : undefined, look: [-0.5, 0], sweat: 1, hands: [[-170, -420], [180, -700]] });
});
shot(30.6, 33.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 1.55, 0.08), 560, 1290, 0, 0, gt);
  aurora(ctx, gt, { n: 0.66, px: 0.1, bunting: false });
  const up = smooth(seg(gt, 31.2, 31.6));
  sindaco(ctx, 560, 1960, 0.85, { t: gt, mouth: talk('sindaco', gt), blink: blinkAt(gt, 31), look: [0, 0], sweat: 1, hands: [[lerp(-170, -230, up), lerp(-420, -900, up)], [lerp(170, 230, up), lerp(-420, -900, up)]] });
  mark(ctx, '!', 780, 900, seg(gt, 30.9, 31.2), 0.12, '#ff8a96');
});
shot(33.9, 36.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 2.6, 0.08), 540, 1200, 0, 0, gt);
  aurora(ctx, gt, { n: 0.75, px: 0, bunting: false, lamps: false, empty: true });
  mark(ctx, '?', 640, 1080, seg(gt, 35.0, 35.3), 0.12, YEL);
});
shot(36.6, 39.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 1.15, 0.05), 540, 1450, 0, 0, gt);
  aurora(ctx, gt, { n: 0.75, px: -0.1, bunting: false });
  kidsRow(ctx, gt, 0.4, { worry: true });
  drawLeo(ctx, 480, 2050, 0.78, leo(gt, { expr: 'worry', look: [0.3, -0.6], hands: [[-150, -172], [150, -230]], extra: (c) => keyAt(150, -230, 0.6, 0.2, 'leo', 0)(c, gt) }));
  drawCat(ctx, 480 + 0.78 * 165, 2050 - 0.78 * 420, 0.4, fuffi(gt, { look: [-0.4, -0.6], wag: 0.4, flip: true }));
});

// ======================= SCENA 5 · PORTA NEL MURO (39.0 – 50.4)
shot(39.0, 41.5, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.7, 0.08), 600, 1330, 0, 0, gt);
  aurora(ctx, gt, { n: 0.72, px: 0.1, bunting: false });
  const h = heatAt(gt), lx = 520, ly = 2000, sc = 0.85;
  drawLeo(ctx, lx, ly, sc, leo(gt, { expr: h > 0.5 ? 'shock' : 'worry', mouth: h > 0.5 ? 0.3 : 0, look: [-0.3, 0.6], hands: [[-150, -172], [120 + vib(gt), -330]], extra: (c) => keyAt(120 + vib(gt), -330, 0.62, -0.3, 'leo', 0, { heat: h })(c, gt) }));
  drawCat(ctx, lx + sc * 165, ly - sc * 420, 0.44, fuffi(gt, { look: [-0.6, 0.5], wag: 1, flip: true }));
});
shot(41.5, 43.0, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.5, 1.0, 0.1), 540, 960, 0, 0, gt);
  ctx.fillStyle = vgrad(ctx, Y0, Y1, [[0, '#3a2a6a'], [1, '#1a1040']]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  glow(ctx, 540, 900, 700, 'rgba(255,170,90,0.4)');
  // mani di Leo con la chiave che vibra, si scalda e canta la sua nota
  ctx.save(); ctx.translate(Math.sin(gt * 60) * 5, 0);
  magicKey(ctx, 560, 900, 1.6, -0.25, gt, 'leo', 0, { heat: 1, sing: smooth(seg(gt, 41.8, 42.2)) });
  ctx.restore();
  tone(ctx, ellipse(400, 1010, 120, 90, 0.4), '#ffd9bd', '#efb08f', 0, 0, 6);
  for (let i = 0; i < 3; i++) note(ctx, 760 + i * 70, 700 - ((gt - 41.5) * 120 + i * 60) % 260, 0.9, '#ffcf7a', smooth(seg(gt, 41.9 + i * 0.2, 42.2 + i * 0.2)));
});
shot(43.0, 44.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.6, 0.9, 0.05), 540, 1150, 0, 0, gt);
  houseWall(ctx, gt, { n: 0.65, winX: 900 });
  const sk = smooth(seg(gt, 43.1, 43.6)), dk = smooth(seg(gt, 43.6, 44.5));
  if (sk > 0) { glow(ctx, 520, 900, 200, 'rgba(255,240,190,0.9)', sk); ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = '#fffbe8'; ctx.setLineDash([700 * sk, 800]); ctx.stroke(starPath(520, 900, 70)); ctx.restore(); }
  if (dk > 0) magicDoor(ctx, 520, 1530, 1.15, gt, { draw: dk });
  drawLeo(ctx, 300, 2060, 0.72, leo(gt, { back: true, headTilt: -0.05, hands: [[-150, -172], [230, -640]], extra: (c) => keyAt(230, -640, 0.6, -0.6, 'leo', 0, { heat: 1 })(c, gt) }));
  drawCat(ctx, 300 + 0.72 * 160, 2060 - 0.72 * 420, 0.36, fuffi(gt, { look: [0.3, -0.8], wag: 1 }));
});
shot(44.6, 45.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.3, 2.6, 0.06), 520 + 1.15 * 130, 1530 - 1.15 * 236, 0, pulse(gt, 45.2, 0.25) * 0.25, gt);
  houseWall(ctx, gt, { n: 0.65, winX: 900 });
  magicDoor(ctx, 520, 1530, 1.15, gt, { light: 0.4 });
  const rot = lerp(0, 1.3, easeBack(seg(gt, 45.0, 45.3)));
  magicKey(ctx, 520 + 1.15 * 130 + 50, 1530 - 1.15 * 236 - 10, 0.55, rot, gt, 'leo', 0, { heat: 1 });
  tone(ctx, ellipse(520 + 1.15 * 130 + 110, 1530 - 1.15 * 236 + 40, 60, 46, rot * 0.3), '#ffd9bd', '#efb08f', 0, 0, 5);
  const c = pulse(gt, 45.2, 0.5); if (c > 0) { txt(ctx, 'CLICK!', 640, 1060, { size: 90, fill: YEL, sc: easeBack(seg(gt, 45.2, 45.45)), rot: -0.1 }); }
});
shot(45.9, 48.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 0.95, 0.06), 540, 1200, 0, 0, gt);
  houseWall(ctx, gt, { n: 0.65, winX: 900 });
  const op = easeInOut(seg(gt, 46.0, 47.2));
  magicDoor(ctx, 520, 1530, 1.15, gt, { open: op, light: 0.6 + op * 0.4 });
  if (op > 0) glow(ctx, 520, 1200, 700, 'rgba(255,255,240,0.9)', op * 0.6);
  drawLeo(ctx, 360, 2080, 0.72, leo(gt, { back: true, headTilt: -0.08, hands: [[-150, -172], [200, -300]] }));
  drawCat(ctx, 360 + 0.72 * 160, 2080 - 0.72 * 420, 0.36, fuffi(gt, { look: [0.3, -0.8], wag: 1 }));
});
shot(48.6, 50.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.8, 1.25, 0.06), 540, 1400, 0, 0, gt);
  aurora(ctx, gt, { n: 0.7, px: 0.1, bunting: false });
  glow(ctx, 180, 1300, 700, 'rgba(255,250,230,0.8)', 0.7);
  for (const [n, x, y, s] of [['marta', 820, 1880, 0.5], ['tommaso', 620, 1900, 0.5]]) drawLeo(ctx, x, y, s, kid(n, gt, { expr: 'shock', mouth: 0.5, look: [-0.9, -0.1], turn: -0.3, flip: true }));
  drawLeo(ctx, 380, 1960, 0.62, mia(gt, { expr: 'shock', mouth: 0.6, look: [-0.9, -0.1], turn: -0.3, hands: [[-150, -172], [235, -770]], extra: holdKey(gt, 'vento', 0.6) }));
  for (let i = 0; i < 10; i++) sparkle(ctx, 100 + ((i * 97 + gt * 60) % 900), 900 + Math.sin(i * 2 + gt) * 300, 14, '#ffe27a', 0.5 + 0.5 * Math.sin(gt * 4 + i));
});

// ======================= SCENA 6 · COSE PERDUTE (50.4 – 61.1)
shot(50.4, 53.6, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.2, 1.0, 0.06), 540, 1050, 0, 0, gt);
  lostRoom(ctx, gt, { px: lerp(-0.2, 0.1, lt / 3.2) });
  const wk = clamp((gt - 50.4) / 2.4);
  drawLeo(ctx, lerp(380, 470, wk), 1900, 0.5, leo(gt, { back: true, walk: wk < 1 ? gt * 1.5 : undefined, headTilt: -0.12, hands: [[-150, -172], [180, -260]] }));
  drawCat(ctx, lerp(560, 640, wk), 1900, 0.32, fuffi(gt, { look: [0, -1], wag: 1, run: wk < 1 ? gt * 2 : undefined }));
});
shot(53.6, 54.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 0.8, 1.0, 0.04), 540, 960, 0, 0, gt);
  lostRoom(ctx, gt, { px: 0.3, dim: 0.25 });
  for (const [i, x, y, s] of [[0, 400, 900, 2.6], [8, 720, 760, 2.0], [0, 760, 1180, 1.6]]) lostItem(ctx, i, x, y + Math.sin(gt * 1.5 + x) * 20, s, gt, Math.sin(gt + x) * 0.3);
});
shot(54.4, 55.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.0, 1.0, 0.04), 540, 960, 0, 0, gt);
  lostRoom(ctx, gt, { px: 0.5, dim: 0.25 });
  for (const [i, x, y, s] of [[1, 520, 860, 2.6], [9, 830, 1180, 1.6], [1, 230, 1200, 1.4]]) lostItem(ctx, i, x, y + Math.sin(gt * 1.5 + x) * 20, s, gt, Math.sin(gt + x) * 0.25);
});
shot(55.4, 56.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 1.0, 1.0, 0.04), 540, 960, 0, 0, gt);
  lostRoom(ctx, gt, { px: 0.7, dim: 0.25 });
  for (const [i, x, y, s] of [[2, 420, 900, 2.6], [6, 790, 820, 1.8], [3, 760, 1200, 1.6], [7, 260, 1220, 1.4]]) lostItem(ctx, i, x, y + Math.sin(gt * 1.5 + x) * 20, s, gt, Math.sin(gt + x) * 0.25);
});
shot(56.4, 58.4, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.0, 1.05, 0.06), 540, lerp(900, 1100, smooth(lt / 2)), 0, 0, gt);
  lostRoom(ctx, gt, { px: lerp(0.2, -0.2, lt / 2), itemScale: 1.3 });
  for (const [i, x, y, s] of [[4, 300, 700, 1.6], [5, 800, 600, 1.6], [11, 560, 1000, 1.2]]) lostItem(ctx, i, x, y + Math.sin(gt * 1.5 + x) * 20, s, gt, Math.sin(gt + x) * 0.2);
});
shot(58.4, 61.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.7, 1.6, 0.08), 540, 1420, 0, 0, gt);
  lostRoom(ctx, gt, { px: 0.1, clearCenter: true });
  drawLeo(ctx, 540, 1980, 0.85, leo(gt, { expr: 'determined', look: [0.3, -0.3], hands: [[-150, -172], [150, -230]], extra: (c) => keyAt(150, -230, 0.6, 0.2, 'leo', 0, { heat: 0.4 })(c, gt) }));
  drawCat(ctx, 540 + 0.85 * 165, 1980 - 0.85 * 420, 0.44, fuffi(gt, { look: [-0.4, -0.3], wag: 0.6, flip: true }));
});

// ======================= SCENA 7 · SCEGLI (61.1 – 74.6)
const goldInner = (gt) => (c, w, h) => { c.fillStyle = vgrad(c, -h, 0, [[0, '#fff3b0'], [1, '#ffcf4a']]); c.fillRect(-w, -h - 20, w * 2, h + 40); glow(c, 0, -h * 0.4, 260, 'rgba(255,255,220,0.9)'); };
const smallDoors = (ctx, gt, o = {}) => {
  magicDoor(ctx, 330, 1560, o.s ?? 0.75, gt, { style: 'gold', light: 0.6 + 0.3 * Math.sin(gt * 3) });
  magicDoor(ctx, 750, 1560, o.s ?? 0.75, gt, { style: 'silver', light: 0.5 });
};
function goldLeak(ctx, x, y, s, gt, k = 1) {
  // luce calda dalle fessure
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.35 + Math.sin(gt + i) * 0.04; ctx.save(); ctx.translate(x, y - 420 * s); ctx.rotate(a); const g = ctx.createLinearGradient(0, 0, 600 * s, 0); g.addColorStop(0, `rgba(255,220,120,${0.35 * k})`); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(600 * s, -60 * s); ctx.lineTo(600 * s, 60 * s); ctx.lineTo(0, 10); ctx.fill(); ctx.restore(); }
  ctx.restore();
  glow(ctx, x, y - 10, 260 * s, 'rgba(255,210,110,0.9)', k * (0.7 + 0.3 * Math.sin(gt * 4)));
}
function drips(ctx, x, y, s, gt) {
  // goccioline che escono da sotto la porta azzurra: qualcuno piange
  ctx.fillStyle = 'rgba(140,210,255,0.55)'; ctx.fill(ellipse(x, y + 12, 170 * s, 22 * s));
  for (let i = 0; i < 5; i++) { const k = (gt * 0.8 + i / 5) % 1; ctx.save(); ctx.globalAlpha = 1 - k; flat(ctx, blob([[x - 120 * s + i * 60 * s, y + 4 + k * 60], [x - 110 * s + i * 60 * s, y + 24 + k * 60], [x - 130 * s + i * 60 * s, y + 24 + k * 60]], 0.6), '#8fd4ff', 3, '#3f86b8'); ctx.restore(); }
}
shot(61.1, 63.9, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.8, 0.95, 0.06), 540, 1240, 0, 0, gt);
  lostRoom(ctx, gt, { px: 0, dim: 0.15, clearCenter: true });
  smallDoors(ctx, gt);
  goldLeak(ctx, 330, 1560, 0.75, gt, 0.5); drips(ctx, 750, 1560, 0.75, gt);
  drawLeo(ctx, 540, 2080, 0.6, leo(gt, { back: true, headTilt: -0.04, hands: [[-150, -172], [180, -260]] }));
  drawCat(ctx, 540 + 0.6 * 160, 2080 - 0.6 * 420, 0.3, fuffi(gt, { look: [0, -1], wag: 0.8 }));
});
shot(63.9, 66.3, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.4, 2.2, 0.08), 330, 1290, 0, 0, gt);
  lostRoom(ctx, gt, { px: -0.1, dim: 0.2, clearCenter: true });
  smallDoors(ctx, gt);
  goldLeak(ctx, 330, 1560, 0.75, gt, 1);
  for (let i = 0; i < 8; i++) sparkle(ctx, 330 + Math.cos(i + gt) * 200, 1250 + Math.sin(i * 1.7 + gt) * 200, 14, '#fff3a0', 0.5 + 0.5 * Math.sin(gt * 5 + i));
});
shot(66.3, 69.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 3.3, 2.2, 0.08), 750, 1300, 0, 0, gt);
  lostRoom(ctx, gt, { px: 0.1, dim: 0.25, clearCenter: true });
  smallDoors(ctx, gt);
  drips(ctx, 750, 1560, 0.75, gt);
  // singhiozzi
  for (const [a, dx] of [[67.9, -60], [68.5, 70], [69.1, -20]]) { const k = seg(gt, a, a + 0.9); if (k > 0 && k < 1) txt(ctx, 'hic', 750 + dx, 1180 - k * 80, { size: 54, fill: '#cfeeff', lw: 9, a: Math.sin(k * Math.PI), font: 'Fredoka', weight: 700 }); }
});
shot(69.6, 72.1, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.8, 0.08), 600, 1500, 0, 0, gt);
  lostRoom(ctx, gt, { px: 0.05, dim: 0.15, clearCenter: true });
  const lx = 500, ly = 2000, sc = 0.85;
  drawLeo(ctx, lx, ly, sc, leo(gt, { expr: 'worry', look: [0.8, -0.3], hands: [[-150, -172], [150, -230]], extra: (c) => keyAt(150, -230, 0.6, 0.2, 'leo', 0, { heat: 0.4 })(c, gt) }));
  drawCat(ctx, lx + sc * 165, ly - sc * 420, 0.44, fuffi(gt, { look: [-0.7, 0], halfEye: 0.8, wag: 0.3, flip: true }));
});
shot(72.1, 74.6, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.5, 1.2, 0.06), 540, 1500, 0, 0, gt);
  lostRoom(ctx, gt, { px: 0, dim: 0.2, clearCenter: true });
  smallDoors(ctx, gt, { s: 0.6 });
  goldLeak(ctx, 330, 1560, 0.6, gt, 0.6); drips(ctx, 750, 1560, 0.6, gt);
  const side = Math.sin((gt - 72.1) * 2.6) > 0 ? -1 : 1;
  drawLeo(ctx, 540, 2010, 0.7, leo(gt, { expr: 'worry', look: [side * 0.9, -0.4], turn: side * 0.3, hands: [[-150, -172], [150, -230]] }));
});

// ======================= SCENA 8 · FINALE (74.6 – 83.2)
function closeLeo(ctx, gt, o = {}) {
  lostRoom(ctx, gt, { px: 0, dim: 0.3, clearCenter: true });
  glow(ctx, 120, 1150, 600, 'rgba(255,210,110,0.85)', (o.gold ?? 0.8) * (0.85 + 0.15 * Math.sin(gt * 4)));
  glow(ctx, 960, 1150, 600, 'rgba(150,210,255,0.85)', (o.blue ?? 0.8) * (0.85 + 0.15 * Math.sin(gt * 4 + 2)));
  drawLeo(ctx, 540, 1780, 0.95, leo(gt, { expr: 'determined', look: o.look || [0, 0], tears: o.tears || 0, hands: [[-150, -172], [120, -330]], extra: (c) => keyAt(120, -330, 0.7, -0.3, 'leo', 0, { heat: o.heat ?? 0.5 })(c, gt) }));
}
shot(74.6, 76.9, 'whoosh', (ctx, gt, lt) => {
  cam(ctx, push(lt, 2.3, 1.6, 0.06), 540, 1240, 0, 0, gt);
  closeLeo(ctx, gt, { gold: 1, blue: 0.3, look: [-0.6, -0.1] });
});
shot(76.9, 80.9, 'cut', (ctx, gt, lt) => {
  cam(ctx, push(lt, 4.0, 1.75, 0.08), 540, 1220, 0, 0, gt);
  closeLeo(ctx, gt, { gold: 0.4, blue: 1, look: gt < 78.9 ? [0.6, -0.1] : [0, 0], tears: smooth(seg(gt, 78.6, 79.4)) * 0.45 });
});
shot(80.9, SPLIT, 'cut', (ctx, gt, lt) => {
  // 1 s di silenzio: Leo guarda dritto verso di noi
  cam(ctx, push(lt, 2.3, 2.1, 0.1), 540, 1170, 0, 0, gt);
  closeLeo(ctx, gt, { gold: 0.8, blue: 0.8, look: [0, 0], tears: 0.45, heat: 0.6 + 0.4 * Math.sin(gt * 5) });
});

// ---------------------------------------------------------------- schermata finale A / B
function panelSun(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe38a'); g.addColorStop(1, '#ffb347'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.translate(x + w / 2, y + 640); ctx.rotate(gt * 0.15); for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -90); ctx.lineTo(900, 90); ctx.fill(); } ctx.restore();
  magicKey(ctx, x + w / 2 + 20, y + 640, 1.05, -0.5 + Math.sin(gt * 2) * 0.05, gt, 'sole', 1);
}
function panelPip(ctx, gt, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2a4a9a'); g.addColorStop(0.55, '#7fb8f0'); g.addColorStop(1, '#d8f0ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 12; i++) { const R = (i * 37) % 100 / 100; sparkle(ctx, x + 40 + R * (w - 80), y + 330 + ((i * 53) % 500), 10, '#ffffff', 0.4 + 0.4 * Math.sin(gt * 3 + i)); }
  pip(ctx, x + w / 2 - 10, y + 660, 1.2, gt, { cry: 1, look: [-0.2, 0.1], blink: blinkAt(gt, 91) });
}
function centerKey(ctx, gt, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(540, 1080); ctx.scale(k, k);
  glow(ctx, 0, 0, 220, 'rgba(255,190,110,0.9)', 0.6 + 0.4 * Math.sin(gt * 4));
  flat(ctx, circle(0, 0, 100), 'rgba(25,12,50,0.92)', 7, '#ffffff');
  magicKey(ctx, 10, 0, 0.5 * (1 + 0.06 * Math.sin(gt * 4)), -0.6, gt, 'leo', 0, { heat: 0.5 + 0.5 * Math.sin(gt * 4) });
  flat(ctx, rrect(-90, 120, 180, 66, 33), '#c8203a', 6, '#ffd0d6');
  txt(ctx, '06:59', 0, 168, { size: 50, lw: 0, shadow: false, font: 'Baloo', weight: 800 });
  ctx.restore();
}
E.choiceShot(SPLIT, { A: { label: 'LA CHIAVE DEL SOLE', panel: panelSun }, B: { label: 'IL PICCOLO PIP', panel: panelPip }, center: centerKey, abAt: 83.5, commentsAt: 84.4, finalAt: 85.6 });
