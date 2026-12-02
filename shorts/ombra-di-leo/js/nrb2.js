// NON RISPONDERE AL BUIO — Episodio 2 «NON È ALEX»
// Riprende dalla fuga dalla casa. In camera di Leo: Mia ha notato l'orologio sul polso DESTRO (la copia è speculare).
// Ricerca: Valnera 1987, 14 scomparsi, voci dei figli. Una cassetta: un uomo nel bosco di Valnera (il "dottore", torna nell'ep. 4).
// La mamma di Leo chiama: è sotto il lampione, ma non muove la bocca. Dall'armadio, la voce di Leo: «Leo... non guardare fuori».
// Dettagli: nel video del 1987, tra gli alberi, una sagoma altissima (non si vede ancora) · le ore 03:17 sul telefono · la mano nell'armadio ha la manica di Leo.
import { THREE, boot, T, T1, say, cam, render, post, subs, titleCard, endCard, phoneUI, glitch, vhs, pose, flashlight, torch, faceTo, put,
  shot, lerp, lerp3, ramp, ease, clamp, noise, rr, outlined, imitatore, poseImit, W, H } from './nrb_engine.js';
import { makeAlex, makeMia, makeLeo, makeMom, makeDoc } from './nrb_cast.js';
import { setStreet, setHall, setBedroom, setForest } from './nrb_sets.js';
export { W, H };
export const meta = { DUR: 90, cues: [], mus: [] };
let TS, CL, MP, ST, HA, BR, FO, A, Mi, L, EA, Mo, D, I, LH, FA, FM, FL, FD, TB, TF, LP, SHOTS;
const hide = () => [A, Mi, L, EA, Mo, D, LH].forEach(c => { c.root.visible = false; });

export async function init() {
  await boot('nrb2');
  ST = setStreet(); HA = setHall(); BR = setBedroom(); FO = setForest();
  A = makeAlex(); Mi = makeMia(); L = makeLeo({ echo: true }); EA = makeAlex(true); Mo = makeMom(); D = makeDoc(); LH = makeLeo({ echo: true });
  I = imitatore(); FO.scene.add(I.root);
  FA = flashlight(A, 'R', { shadow: true, int: 130 }); FM = flashlight(Mi, 'R', { phone: true, int: 55, angle: 0.5, beamOp: 0.035, beamR: 4, beamL: 12 });
  FL = flashlight(L, 'R', { phone: true, int: 0 }); FL.set(0);
  FD = flashlight(D, 'R', { shadow: true, int: 140 });
  LP = new THREE.PointLight(0xbcd6ff, 0, 5, 1.6); LP.position.set(0, 0.6, 0.5); FL.g.add(LP);
  TB = torch(BR.scene, { int: 90, angle: 0.4, beamOp: 0 }); TS = torch(ST.scene, { int: 260, angle: 0.55, dist: 90, color: 0x9db4e0, beamOp: 0 });
  TF = torch(HA.scene, { int: 160, angle: 0.3 });
  CL = new THREE.PointLight(0x9ab0d8, 0, 4, 1.5); CL.position.set(6.2, 5.6, 2.9); BR.scene.add(CL);
  MP = flashlight(Mo, 'R', { phone: true, int: 0 }); MP.set(0); MP.screen.material.emissiveIntensity = 1.2;
  SHOTS = mkShots(); buildCues();
}

// ------------------------------------------------------------------ laptop: articolo e lettore audio (in 3D sullo schermo e a tutto quadro)
function paintLap(mode, k = 1) {
  const c = BR.lap.image.getContext('2d'), w = 512, h = 320;
  c.fillStyle = '#0d1220'; c.fillRect(0, 0, w, h);
  if (mode === 'search') { c.fillStyle = '#e8eef8'; c.fillRect(40, 60, 432, 46); c.fillStyle = '#222'; c.font = '28px Bebas'; c.fillText('voci che imitano le persone'.slice(0, Math.floor(26 * k)), 54, 94); }
  else { c.fillStyle = '#f2ead8'; c.fillRect(30, 20, 452, 280); c.fillStyle = '#1a1a1a'; c.font = '54px Bebas'; c.fillText('VALNERA, 1987', 50, 80); c.fillStyle = '#a01818'; c.font = '34px Bebas'; c.fillText('14 SCOMPARSI NEL BOSCO', 50, 124);
    c.fillStyle = '#555'; for (let i = 0; i < 6; i++) c.fillRect(50, 150 + i * 22, 300 - (i % 3) * 40, 9); c.fillStyle = '#333'; c.fillRect(370, 150, 92, 120); if (mode === 'audio') { c.fillStyle = 'rgba(10,14,24,0.9)'; c.fillRect(60, 210, 392, 70); c.fillStyle = '#ff4d5a'; c.beginPath(); c.arc(100, 245, 18, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '30px Bebas'; c.fillText('ULTIMO MESSAGGIO', 130, 256); } }
  BR.lap.needsUpdate = true;
}
function articleUI(ctx, t, k, o = {}) {      // pagina dell'archivio a tutto quadro: testo grande, leggibile su telefono
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 760); ctx.rotate(-0.015); const s = lerp(0.94, 1, k); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; rr(ctx, -470, -560, 940, 1090, 26); ctx.fill();
  ctx.fillStyle = '#efe6d2'; rr(ctx, -450, -540, 900, 1050, 18); ctx.fill();
  ctx.fillStyle = '#2a2018'; ctx.font = '50px Typer'; ctx.textAlign = 'left'; ctx.fillText('IL GAZZETTINO DELLA VALLE', -400, -460);
  ctx.fillRect(-400, -440, 800, 5);
  ctx.font = '150px Bebas'; ctx.fillStyle = '#16120e'; ctx.fillText('VALNERA, 1987', -400, -300);
  ctx.font = '96px Bebas'; ctx.fillStyle = '#a01414'; ctx.fillText('14 SCOMPARSI NEL BOSCO', -400, -190);
  ctx.font = '50px Typer'; ctx.fillStyle = '#2a2018';
  ['«Li chiamavano con le voci', 'dei loro figli»'].forEach((r, i) => ctx.fillText(r, -400, -90 + i * 64));
  // foto sgranata del bosco con la sagoma lontana
  ctx.fillStyle = '#1b1d1c'; ctx.fillRect(-400, 70, 800, 360); ctx.fillStyle = '#2e322f'; for (let i = 0; i < 14; i++) ctx.fillRect(-390 + i * 58 + (i % 3) * 9, 70, 16 + (i % 4) * 6, 360);
  ctx.fillStyle = '#060606'; ctx.fillRect(176, 150, 12, 220); ctx.fillRect(170, 128, 24, 30); ctx.fillRect(160, 170, 7, 150); ctx.fillRect(196, 170, 7, 150);
  ctx.font = '40px Typer'; ctx.fillStyle = '#4a3a2a'; ctx.fillText('Le ricerche nel bosco, ore 03:17', -400, 485);
  if (o.mark) { ctx.strokeStyle = 'rgba(200,20,30,0.85)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(-150, -70, 300, 72 * clamp(o.mark), 0, 0, 7); ctx.stroke(); }
  ctx.restore();
}

// camera di Leo: Leo (-1.5, 5.5) appoggiato al muro vicino alla porta · Alex seduto sul bordo del letto (-3.6, 2.2) · Mia (1.8, 1.0)
function room(t, o = {}) {
  BR.update(t, { closet: o.closet ?? 0, lap: o.lap ?? 0.4 }); put(BR, A, Mi, L);
  FA.g.visible = false; FA.set(0); FM.set(0); FM.screen.material.emissiveIntensity = 0; FL.set(0); FL.g.visible = !!o.phone; LP.intensity = o.phone ? 3 : 0;
  TB.set([0, 20, 0], [0, 0, 0], 0); BR.out.visible = true; CL.intensity = 0;
}
const sitA = (t, o = {}) => pose(A, { x: -3.6, y: 0.35, z: 2.2, ry: o.ry ?? Math.PI / 2 + 0.3, t, expr: o.expr || 'fear', mouth: say(t, 2, 7), head: o.head || [0, 0.1, 0], lL: -1.45, lR: -1.45, aL: o.aL ?? [-0.6, 0, 0.1], aR: o.aR ?? [-0.6, 0, 0.1] });

const mkShots = () => [
  // 0 — GANCIO: corrono via dalla casa
  [0, (ctx, t, u) => {
    hide(); ST.update(t, { gate: 1.25, door: 1.15 }); put(ST, A, Mi, L); const z = -44 + u * 9, ph = u * 15;
    pose(Mi, { x: 1.2, z: z + 1.0, ry: 0, t, walk: ph, run: 1, expr: 'scream', mouth: say(t, 0) });
    pose(A, { x: 3.4, z: z - 0.5, ry: 0.05, t, walk: ph + 1.2, run: 1, expr: 'fear', aR: [0, 0, 0] });
    pose(L, { x: -1.2, z: z - 1.3, ry: -0.08, t, walk: ph + 2.4, run: 1, expr: 'scream' });
    FA.g.visible = true; FA.set(0.8); FM.set(0); FL.g.visible = false;
    cam([1.4, 4.6, z + 9.5 - u * 1.2], [1.2, 4.2, z - 6], 52, { t, shake: 0.22 }); render(ctx, ST.scene, { exposure: 1.3 });
    glitch(ctx, t, u < 0.18 ? 1 : 0);
  }],
  // 1 — Alex si volta: sulla porta della casa c'è ancora "lui". Immobile.
  [2.05, (ctx, t, u) => {
    hide(); ST.update(t, { gate: 1.25, door: 1.15 }); put(ST, EA, A);
    pose(A, { x: 3.4, z: -24 + u * 4, ry: Math.PI - 0.4, t, walk: u * 14, run: 1, expr: 'fear', head: [-0.5, 0, 0] });
    pose(EA, { x: 0.3, z: -61.2, ry: 0, t, expr: 'stare', aL: [0.05, 0, 0.05], aR: [0.05, 0, 0.05] });
    FA.set(0.8); TS.set([14, 26, -40], [0, 5, -62], 1, false);
    cam([8.2, 6.6, -19 + u * 4], [0.4, 5.4, -62], 30, { t, shake: 0.15 }); render(ctx, ST.scene, { exposure: 1.55 });
  }],
  // 2 — sotto il lampione che sfarfalla; titolo
  [3.65, (ctx, t, u) => {
    hide(); TS.set([0, 30, 0], [0, 0, 0], 0); ST.update(t); put(ST, A, Mi, L); const z = 2 + u * 7, ph = u * 15;
    pose(Mi, { x: 4.8, z: z + 0.8, ry: 0, t, walk: ph, run: 1, expr: 'fear' }); pose(A, { x: 6.8, z, ry: 0, t, walk: ph + 1.2, run: 1, expr: 'fear' }); pose(L, { x: 3.0, z: z - 1.4, ry: 0, t, walk: ph + 2.4, run: 1, expr: 'fear' });
    FA.set(0);
    cam([12, 2.2, 14], [4.8, 4.6, z], 44, { t, shake: 0.06 }); render(ctx, ST.scene, { exposure: 1.3 });
    titleCard(ctx, t, 3.8, 2, 'NON È ALEX', { y: 330 });
  }],
  // 3 — camera di Leo, porta appena chiusa. Leo: «C'era un altro Alex!»
  [5.0, (ctx, t, u) => {
    hide(); room(t);
    pose(L, { x: lerp(1.5, -0.8, ramp(u, 0, 0.8)), z: 5.8, ry: lerp(Math.PI, 2.6, ramp(u, 0.4, 1.4)), t, expr: 'scream', mouth: say(t, 1), walk: u * 9, amp: 0.3 * (1 - ramp(u, 0.5, 1.4)), aL: [-1.2, 0, 0.4], aR: [-1.2, 0, 0.4] });
    sitA(t, { expr: 'shock' }); pose(Mi, { x: 1.8, z: 1.0, ry: -2.4, t, expr: 'fear' });
    cam([3.2, 5.6, 3.0], [-0.6, 4.4, 6.2], 50, { t, shake: 0.05 }); render(ctx, BR.scene, { exposure: 1.45 });
  }],
  // 4 — Alex, seduto: «Aveva la mia faccia. La mia voce.»
  [8.3, (ctx, t, u) => {
    hide(); room(t); sitA(t, { expr: 'sad', head: [0, 0.25, 0], aL: [-1.25, 0.2, 0.2], aR: [-1.25, -0.2, 0.2] });
    cam(lerp3([1.6, 5.2, 4.6], [1.0, 5.1, 4.2], ease(u / 4)), [-3.6, 4.6, 2.2], 42, { t, shake: 0.02 }); render(ctx, BR.scene, { exposure: 1.5 });
  }],
  // 5 — silenzio. Mia fissa il polso di Alex: l'orologio è sul SINISTRO.
  [12.3, (ctx, t, u) => {
    hide(); room(t); sitA(t, { expr: 'sad', head: [0, 0.25, 0], aL: [-0.9, 0.1, 0.1], aR: [-0.9, -0.1, 0.1] });
    cam(lerp3([0.8, 4.2, 4.2], [0.4, 4.1, 3.9], ease(u / 2)), [-3.6, 3.4, 2.2], 44, { t, shake: 0.015 }); render(ctx, BR.scene, { exposure: 1.4 });
  }],
  [14.3, (ctx, t, u) => {
    hide(); room(t); sitA(t, { expr: 'sad' }); pose(Mi, { x: 1.8, z: 1.0, ry: -1.9, t, expr: 'worry', look: [-0.3, 0.2], head: [0, 0.18, 0] });
    cam([-1.5, 5.0, -0.1], [1.8, 4.7, 1.0], 40, { t, shake: 0.015 }); render(ctx, BR.scene, { exposure: 1.5 });
  }],
  // 6 — Mia: «No. Non era tutto uguale. L'orologio. Ce l'aveva sul polso destro.»
  [T(3) - 0.15, (ctx, t, u) => {
    hide(); room(t); pose(Mi, { x: 1.8, z: 1.0, ry: -1.6, t, expr: 'determined', mouth: say(t, 3), head: [0, 0.05, 0], aR: [-0.3, 0, 0.1] });
    cam(lerp3([-1.8, 5.0, 0.8], [-1.4, 4.95, 0.7], ease(u / 3)), [1.8, 4.7, 1.0], 40, { t, shake: 0.015 }); render(ctx, BR.scene, { exposure: 1.5 });
  }],
  [19.2, (ctx, t, u) => {             // ricordo: in cima alle scale, l'orologio sul polso DESTRO
    hide(); HA.update(t); HA.moonSpot.intensity = 12; put(HA, EA); pose(EA, { x: -8.2, y: 10, z: -9.2, ry: 0, t, expr: 'stare', head: [0, 0.06, 0.16], aL: [0.05, 0, 0.05], aR: [-0.55, 0, 0.1] });
    TF.set([-6, 13, -2], [-9.0, 12.6, -9.2], 1);
    cam(lerp3([-8.2, 13.2, -1.2], [-8.3, 13.1, -2.4], ease(u / 2.4)), [-8.5, 13.1, -9.2], 40, { t, shake: 0.01 }); render(ctx, HA.scene, { exposure: 1.3 });
    post(ctx, t, { tint: 'rgba(160,20,30,0.5)' }); glitch(ctx, t, u < 0.12 || u > 2.5 ? 0.8 : 0);
  }],
  // 7 — «Come in uno specchio.»
  [21.9, (ctx, t, u) => {
    hide(); room(t); pose(Mi, { x: 1.8, z: 1.0, ry: -1.4, t, expr: 'worry', mouth: say(t, 4), aR: [-1.6, 0, 0.3] });
    sitA(t, { ry: Math.PI / 2 + 0.6, expr: 'fear', aL: [-1.7, 0, -0.2], head: [0, 0.3, 0] });
    cam([-1.8, 5.0, 0.2], [1.6, 4.4, 1.0], 48, { t, shake: 0.02 }); render(ctx, BR.scene, { exposure: 1.5 });
  }],
  // 8 — Leo: «Bene. Un Alex allo specchio. Mi sento molto meglio.»
  [T(5) - 0.15, (ctx, t, u) => {
    hide(); room(t); pose(L, { x: -0.8, z: 5.8, ry: 2.6, t, expr: u < 2.6 ? 'smirk' : 'worry', mouth: say(t, 5), aL: [-0.4, 0, 0.6], aR: [-0.4, 0, 0.6] });
    cam([0.9, 5.0, 2.4], [-0.8, 4.6, 5.8], 40, { t, shake: 0.02 }); render(ctx, BR.scene, { exposure: 1.5 });
  }],
  // 9 — Mia alla scrivania: cerca. Si scrive e si legge.
  [28.0, (ctx, t, u) => {
    hide(); room(t, { lap: 1.2 }); paintLap('search', ramp(u, 0.3, 2.6));
    pose(Mi, { x: 4.2, z: -3.4, ry: Math.PI, t, expr: 'determined', aL: [-1.2, 0, 0], aR: [-1.2, 0, 0], lean: 0.25 });
    pose(A, { x: 6.4, z: -2.2, ry: Math.PI + 0.4, t, expr: 'worry' }); pose(L, { x: 1.8, z: -1.6, ry: Math.PI - 0.5, t, expr: 'worry' });
    cam([7.8, 7.4, -0.6], [4.0, 3.9, -6.6], 46, { t, shake: 0.02 }); render(ctx, BR.scene, { exposure: 1.45 });
  }],
  [31.2, (ctx, t, u, d) => {            // l'articolo
    hide(); room(t, { lap: 1.4 }); paintLap('article'); pose(Mi, { x: 4.2, z: -3.4, ry: Math.PI, t, expr: 'worry', lean: 0.25 });
    cam([4.0, 4.6, -4.2], [4.0, 4.4, -6.7], 40, { t }); render(ctx, BR.scene, { exposure: 1.3 });
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
    articleUI(ctx, t, ramp(u, 0, 0.35) * (1 - ramp(u, 4.9, 5.2)), { mark: ramp(u, 2.9, 3.6) });
  }],
  [36.4, (ctx, t, u) => {              // il volto di Mia illuminato dallo schermo
    hide(); room(t, { lap: 1.6 }); paintLap('article'); pose(Mi, { x: 4.2, z: -3.4, ry: Math.PI, t, expr: 'fear', mouth: say(t, 6), lean: 0.2 });
    pose(A, { x: 6.0, z: -2.6, ry: Math.PI + 0.3, t, expr: 'fear' });
    cam(lerp3([5.6, 5.0, -6.2], [5.4, 5.0, -6.4], ease(u / 4)), [4.1, 4.9, -3.6], 44, { t, shake: 0.01 }); render(ctx, BR.scene, { exposure: 1.35 });
  }],
  // 10 — Alex: «C'è un audio. L'ultimo messaggio di uno di loro.»
  [T(7) - 0.2, (ctx, t, u) => {
    hide(); room(t, { lap: 1.6 }); paintLap('audio'); pose(Mi, { x: 4.2, z: -3.4, ry: Math.PI, t, expr: 'worry', lean: 0.2 });
    pose(A, { x: 6.0, z: -2.6, ry: Math.PI + 0.3, t, expr: 'determined', mouth: say(t, 7), aR: [-1.3, 0.3, 0] });
    cam([8.6, 5.4, -6.6], [5.8, 4.7, -2.6], 42, { t, shake: 0.015 }); render(ctx, BR.scene, { exposure: 1.4 });
  }],
  // 11 — la cassetta del 1987: un uomo nel bosco di Valnera (VHS)
  [44.3, (ctx, t, u, d) => {
    hide(); FO.update(t); FO.phones.forEach(P => { P.g.visible = false; }); FO.things.visible = false; FO.hatch.visible = false; FO.beanie.visible = false;
    put(FO, D); pose(D, { x: 0.5, z: 10, ry: 0.15, t, expr: u > 5 ? 'fear' : 'worry', mouth: say(t, 8), head: [noise(t, 3) * 0.2, 0, 0], aR: [-1.3, 0.5, 0.3] }); FD.set(1);
    const show = u > 4.3 && u < 6.1;     // tra gli alberi, lontano, una sagoma altissima. Non si muove.
    poseImit(I, { x: -4.6, z: -1.5, ry: 0.2, t, visible: show });
    cam([1.2 + noise(t, 1) * 0.3, 4.9, 15.2], [0.4 + noise(t, 2) * 0.4, 4.4, 2], 50, { t, shake: 0.14 }); render(ctx, FO.scene, { exposure: 1.2 });
    vhs(ctx, t, 'OTT. 14 1987  03:17', { cam: 'PLAY ▶' }); glitch(ctx, t, u > 6.2 ? 1 : (Math.floor(t * 7) % 9 === 0 ? 0.4 : 0));
    if (u > 6.5) { ctx.fillStyle = `rgba(20,30,60,${0.85})`; ctx.fillRect(0, 0, W, H); outlined(ctx, 'NO SIGNAL', W / 2, 760, '120px VT', '#e8e8e8', '#000', 8); }
  }],
  // 12 — di nuovo la stanza. Silenzio. Il telefono di Leo vibra: MAMMA.
  [51.6, (ctx, t, u) => {
    hide(); room(t, { lap: 1.0, phone: true }); pose(L, { x: -0.6, z: 3.4, ry: lerp(3.6, 2.9, ramp(u, 1.2, 2.2)), t, expr: u > 1.6 ? 'worry' : 'fear', aR: [-1.3 * ramp(u, 1.4, 2.0), 0, 0.15] });
    pose(Mi, { x: 4.2, z: -3.4, ry: lerp(Math.PI, -0.5, ramp(u, 0.8, 1.6)), t, expr: 'fear' }); pose(A, { x: 6.0, z: -2.6, ry: lerp(Math.PI + 0.3, -0.9, ramp(u, 0.9, 1.7)), t, expr: 'fear' });
    cam([-1.4, 5.4, -1.6], [-0.6, 4.5, 3.4], 50, { t, shake: 0.02 }); render(ctx, BR.scene, { exposure: 1.45 });
  }],
  [54.2, (ctx, t, u) => {
    hide(); room(t, { phone: true }); pose(L, { x: -0.6, z: 3.4, ry: 2.9, t, expr: 'worry', aR: [-1.3, 0, 0.15] });
    cam([-0.2, 5.0, 1.0], [-0.6, 4.2, 3.4], 40, { t }); render(ctx, BR.scene, { exposure: 1.3 });
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
    phoneUI(ctx, t, { mode: u < 3.7 ? 'call' : 'active', name: 'MAMMA', scale: 0.85, y: 860, shake: u < 3.7 ? 4 : 0, sub: 'In chiamata', clock: '03:17' });
  }],
  // 13 — «Leo, sono qui fuori. Aprimi, tesoro.» — va alla finestra
  [T(10) + 0.4, (ctx, t, u) => {
    hide(); room(t, { phone: true }); const k = ease(u / 3.4);
    pose(L, { x: lerp(-0.6, -2.6, k), z: lerp(3.4, -5.6, k), ry: Math.PI, t, walk: u * 6, amp: 0.25 * (1 - ramp(u, 2.8, 3.4)), expr: 'worry', aR: [-1.3, 0, 0.15] });
    pose(Mi, { x: 2.6, z: -1.6, ry: faceTo([2.6, -1.6], [-3, -6]), t, expr: 'worry' }); pose(A, { x: 4.2, z: -0.8, ry: faceTo([4.2, -0.8], [-3, -6]), t, expr: 'fear' });
    cam([3.6, 6.2, 7.2], [-2.6, 4.8, -7.0], 48, { t, shake: 0.02 }); render(ctx, BR.scene, { exposure: 1.4 });
  }],
  // 14 — dalla finestra: la mamma sotto il lampione, col telefono all'orecchio. Guarda in su.
  [63.0, (ctx, t, u) => {
    hide(); room(t, { phone: true }); put(BR, Mo); BR.out.updateMatrixWorld();
    pose(Mo, { x: -0.8, y: -9, z: -21.5, ry: 0, t, expr: 'stare', head: [0, -0.42, 0.12], aR: [-2.75, 0, -0.45] });
    pose(L, { x: -2.6, z: -5.6, ry: Math.PI, t, expr: 'worry', aR: [-1.3, 0, 0.15] });
    cam(lerp3([-2.2, 6.6, -4.4], [-2.6, 6.3, -6.8], ease(u / 3.4)), [-1.0, -4.0, -21.5], 44, { t, shake: 0.02 }); render(ctx, BR.scene, { exposure: 1.45 });
  }],
  // 15 — Leo: «Mamma? Ma tu stanotte sei di turno.»
  [T(11) - 0.3, (ctx, t, u) => {
    hide(); room(t, { phone: true }); put(BR, Mo); pose(Mo, { x: -0.8, y: -9, z: -21.5, ry: 0, t, expr: 'stare', head: [0, -0.42, 0.12], aR: [-2.75, 0, -0.45] });
    pose(L, { x: -2.6, z: -5.6, ry: Math.PI + 0.25, t, expr: 'fear', mouth: say(t, 11), aR: [-1.3, 0, 0.15], head: [0, -0.15, 0] });
    TB.set([-3.6, 9, -12], [-2.6, 4.4, -5.6], 0.5);
    cam([-2.3, 5.3, -9.6], [-2.6, 4.8, -5.6], 42, { t, shake: 0.015 }); render(ctx, BR.scene, { exposure: 1.4 });
  }],
  // 16 — «Apri la finestra, Leo.» — da vicino: la bocca della mamma non si muove
  [T(12) - 0.3, (ctx, t, u) => {
    hide(); room(t, { phone: true }); put(BR, Mo); BR.out.visible = true;
    pose(Mo, { x: -0.8, y: -9, z: -21.5, ry: 0, t, expr: 'stare', head: [0, -0.42, lerp(0.12, 0.34, ramp(u, 0.4, 2.5))], aR: [-2.75, 0, -0.45] });
    cam(lerp3([-0.9, -0.6, -15.0], [-0.9, -1.4, -16.6], ease(u / 3.6)), [-0.8, -4.3, -21.5], 30, { t, shake: 0.01 }); render(ctx, BR.scene, { exposure: 1.5 });
  }],
  // 17 — Mia: «Leo... non muove la bocca.»
  [T(13) - 0.3, (ctx, t, u) => {
    hide(); room(t, { phone: true }); pose(Mi, { x: -0.6, z: -4.4, ry: Math.PI - 0.35, t, expr: 'fear', mouth: say(t, 13), look: [0, 0.3] });
    pose(L, { x: -2.6, z: -5.6, ry: Math.PI, t, expr: 'fear', aR: [-1.3, 0, 0.15] });
    TB.set([-1.6, 9, -12], [-0.6, 4.4, -4.4], 0.5);
    cam([-1.6, 5.3, -9.6], [-0.9, 4.8, -4.4], 42, { t, shake: 0.015 }); render(ctx, BR.scene, { exposure: 1.4 });
  }],
  // 18 — un cigolio dietro di loro. L'armadio. Silenzio.
  [77.0, (ctx, t, u) => {
    hide(); room(t, { closet: 0.03 * ramp(u, 1.0, 2.0), phone: true });
    pose(L, { x: -2.6, z: -5.6, ry: lerp(Math.PI, 1.0, ramp(u, 1.3, 2.6)), t, expr: 'fear', aR: [-1.3, 0, 0.15] });
    pose(Mi, { x: -0.6, z: -4.4, ry: lerp(Math.PI - 0.35, 1.2, ramp(u, 1.1, 2.3)), t, expr: 'fear' }); pose(A, { x: 1.4, z: -3.0, ry: lerp(Math.PI + 0.4, 1.4, ramp(u, 1.2, 2.4)), t, expr: 'fear' });
    cam([4.2, 7.2, 7.4], [-1.5, 4.0, -4.6], 52, { t, shake: 0.015 }); render(ctx, BR.scene, { exposure: 1.4 });
  }],
  [79.8, (ctx, t, u) => {               // fuori: la mamma non c'è più
    hide(); room(t, {}); cam([-3.2, 6.3, -6.8], [-1.0, -4.0, -21.5], 44, { t, shake: 0.02 }); render(ctx, BR.scene, { exposure: 1.45 });
  }],
  [81.3, (ctx, t, u) => {               // l'anta si apre piano, da sola
    hide(); room(t, { closet: lerp(0.03, 0.22, ramp(u, 0.2, 4)) }); put(BR, LH);
    pose(LH, { x: 7.0, z: 2.95, ry: -Math.PI / 2, t, expr: 'stare', head: [0, 0, 0.1], aL: [0.05, 0, 0.05], aR: [0.05, 0, 0.05] }); CL.intensity = 3 * ramp(u, 0.5, 2.5);
    cam(lerp3([1.4, 4.9, 2.3], [3.6, 4.9, 2.6], ease(u / 4.4)), [6.5, 4.75, 2.9], 40, { t, shake: 0.01 }); render(ctx, BR.scene, { exposure: 1.35 });
  }],
  [86.0, (ctx, t) => { endCard(ctx, t, 86.5, 'PROSSIMO EPISODIO', 'IL BOSCO DEGLI SCOMPARSI'); }],
];

export function draw(ctx, t) {
  const s = shot(t, SHOTS); s.f(ctx, t, s.u, s.d);
  if (t < 86.0) { subs(ctx, t); post(ctx, t, { black: t > 85.4 ? (t - 85.4) / 0.6 : 0 }); }
}

function buildCues() {
  const C = (t, s, v = 1, p = 0, d) => meta.cues.push({ t: +t.toFixed(3), s, v, p, ...(d ? { d } : {}) });
  const Mu = (t, m) => meta.mus.push({ t: +t.toFixed(3), m });
  C(0, 'steps_run', 0.7, 0, 5.0); C(0, 'breath', 0.5, 0, 5); C(0, 'glitch', 0.4); C(0, 'amb_street', 0.5, 0, 5.0); C(2.1, 'sting', 0.45); C(3.65, 'whoosh', 0.4);
  C(5.0, 'door_slam', 0.9, 0.3); C(5.1, 'amb_bed', 0.6, 0, 39.2); C(5.2, 'breath', 0.35, 0, 6);
  C(19.2, 'whoosh', 0.4); C(19.25, 'hit', 0.4); C(21.6, 'glitch', 0.4);
  C(28.3, 'typing', 0.5, 0.2, 2.6); C(31.2, 'click', 0.5); C(34.3, 'sting', 0.3);
  C(42.6, 'click', 0.6, 0.2); C(44.3, 'tape_in', 0.5); C(44.3, 'vhs', 0.7, 0, 7.2); C(44.3, 'amb_forest', 0.45, 0, 7.2); C(48.6, 'riser', 0.3, 0, 2); C(50.5, 'screech', 0.25); C(50.5, 'glitch', 0.8); C(50.9, 'static', 0.5, 0, 0.8);
  C(51.6, 'amb_bed', 0.6, 0, 34.4); for (let k = 0; k < 4; k++) C(52.4 + k * 1.0, 'vibrate', 0.6, -0.2); C(57.8, 'click', 0.5);
  C(59.0, 'static', 0.15, 0, 5); C(T(10) + 0.4, 'steps_wood', 0.3, 0, 3.2); C(63.0, 'wind_gust', 0.35); C(70.2, 'static', 0.15, 0, 2);
  C(77.6, 'closet', 0.55, 0.6); C(78.8, 'heartbeat', 0.55, 0, 7); C(79.8, 'wind_gust', 0.3); C(81.3, 'closet', 0.5, 0.4); C(82.7, 'whisper', 0.4, 0.5, 3);
  C(85.2, 'hit', 0.8); C(85.3, 'impact', 0.6);
  Mu(0, 'chase'); Mu(5.0, 'silence'); Mu(8.0, 'calm'); Mu(19.2, 'tense'); Mu(22.0, 'calm'); Mu(31.2, 'tense'); Mu(44.2, 'silence'); Mu(51.0, 'reveal'); Mu(51.7, 'silence');
  Mu(55.5, 'tense'); Mu(70.0, 'dread'); Mu(76.8, 'silence'); Mu(81.3, 'dread'); Mu(84.9, 'reveal'); Mu(86.0, 'silence'); Mu(86.4, 'end');
}
