// L'ANOMALIA — struttura comune dei 3 episodi: atmosfere, camere, fendenti luminosi, post-produzione "anime" (bloom, grading,
// linee di velocità, impact frame), finestre del Sistema (stile MMORPG olografico), sottotitoli, cartello finale, suoni/musica per ano_audio.py.
import { THREE, boot, TL, shot, cam, render, envLerp, raw, clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, wrapText, burst, updateFX, W, H, CAM } from './vx_engine.js';
import { pose, headPos, partPos, energyBlade, glowMat } from './ano_rig.js';
import { poseBeast, poseGolem } from './ano_mon.js';
import { buildWorld, updateWorld, CITY, FOREST, INFEST, DUNGEON, TEMPLE, ADMIN, T_WALL, T_ARENA, T_DOOR, assimTex } from './ano_world.js';
import { rr } from './nrb_engine.js';
export { THREE, TL, pose, poseBeast, poseGolem, clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, wrapText, burst, W, H, rr, CITY, FOREST, INFEST, DUNGEON, TEMPLE, ADMIN, T_WALL, T_ARENA, T_DOOR, headPos, partPos };
export const meta = { DUR: 90, cues: [], mus: [] };
export let S = null, EP = null;

export async function start(ep) {
  await boot(`data/timeline_ano${ep}.json`);
  S = buildWorld(); initSlash(S.scene);
  S.blade = energyBlade(); S.leo.hand.R.add(S.blade); S.blade.position.set(0, -0.03, 0.01); S.blade.rotation.x = -Math.PI / 2; S.blade.visible = false;
  S.handGlow = ['L', 'R'].map(sd => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.soft, color: '#4ab8ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sp.scale.setScalar(0.5); sp.visible = false; S.leo.hand[sd].add(sp); return sp; });
  S.eyeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.soft, color: '#4ab8ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 })); S.eyeGlow.position.set(0, 0.1, 0.12); S.eyeGlow.scale.set(0.34, 0.1, 1); S.leo.head.add(S.eyeGlow);
  S.kaelGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.soft, color: '#ffc040', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.6 })); S.kaelGlow.position.set(0, 0.1, 0.14); S.kaelGlow.scale.set(0.42, 0.16, 1); S.kael.head.add(S.kaelGlow);
}
export function setEpisode(e) { EP = e; if (e.cues) e.cues(); }
export const getEP = () => EP;

// ---------------------------------------------------------------- atmosfere
export const ENV = {
  golden: { top: '#3a5aa8', mid: '#ffc89a', bot: '#5a4a40', sunCol: '#ffe0a8', sunI: 2.6, sunC: '#ffe2b8', hs: '#c8d0ff', hg: '#5a4038', hi: 1.05, fog: '#e8c0a0', fn: 60, ff: 320, exp: 1.0, grade: 'rgba(255,170,90,0.06)', bloom: 0.35 },
  attack: { top: '#2a1418', mid: '#c8502a', bot: '#3a2018', sunCol: '#ff8a4a', sunI: 2.2, sunC: '#ffa070', hs: '#ff9a7a', hg: '#3a1a14', hi: 0.9, fog: '#6a3024', fn: 6, ff: 110, exp: 1.05, grade: 'rgba(255,80,30,0.08)', bloom: 0.45 },
  ritual: { top: '#141a40', mid: '#7a5aa8', bot: '#2a2438', sunCol: '#d8b8ff', sunI: 1.5, sunC: '#c8b0ff', hs: '#8aa0ff', hg: '#2a2030', hi: 0.95, fog: '#4a3a6a', fn: 50, ff: 260, exp: 1.08, grade: 'rgba(90,60,200,0.08)', bloom: 0.45 },
  error: { top: '#200810', mid: '#6a1a2a', bot: '#1a0a10', sunCol: '#ff3a4a', sunI: 1.2, sunC: '#ff6a7a', hs: '#ff7a8a', hg: '#2a0a10', hi: 0.8, fog: '#3a0a18', fn: 40, ff: 220, exp: 1.1, grade: 'rgba(255,20,40,0.12)', bloom: 0.5 },
  night: { top: '#03060f', mid: '#0f1c3a', bot: '#05060a', sunCol: '#9ab8ff', sunI: 0.9, sunC: '#8aa8ff', hs: '#3a5a9a', hg: '#10141a', hi: 0.7, fog: '#0a1428', fn: 14, ff: 95, exp: 1.25, grade: 'rgba(40,80,200,0.1)', bloom: 0.5 },
  infest: { top: '#0a0412', mid: '#2a0e3a', bot: '#08040c', sunCol: '#c06aff', sunI: 0.8, sunC: '#a070ff', hs: '#5a3a9a', hg: '#140a1a', hi: 0.75, fog: '#200a30', fn: 12, ff: 80, exp: 1.25, grade: 'rgba(140,40,255,0.1)', bloom: 0.55 },
  dusk: { top: '#1a2050', mid: '#d88a6a', bot: '#3a2a2a', sunCol: '#ffb88a', sunI: 1.8, sunC: '#ffb890', hs: '#9aa8ff', hg: '#3a2a2a', hi: 0.9, fog: '#8a6a7a', fn: 30, ff: 200, exp: 1.05, grade: 'rgba(255,120,90,0.06)', bloom: 0.4 },
  temple: { top: '#000000', mid: '#02060a', bot: '#000000', sunCol: '#000000', sunI: 0.55, sunC: '#7ab8ff', hs: '#3a6a9a', hg: '#0a1018', hi: 0.6, fog: '#02080e', fn: 14, ff: 75, exp: 1.3, grade: 'rgba(40,160,255,0.08)', bloom: 0.55 },
  templeRed: { top: '#000000', mid: '#0a0204', bot: '#000000', sunCol: '#000000', sunI: 0.5, sunC: '#ff6a7a', hs: '#9a3a4a', hg: '#18080a', hi: 0.6, fog: '#100206', fn: 14, ff: 75, exp: 1.3, grade: 'rgba(255,30,60,0.1)', bloom: 0.55 },
  gold: { top: '#000000', mid: '#0a0802', bot: '#000000', sunCol: '#000000', sunI: 0.6, sunC: '#ffd890', hs: '#9a7a3a', hg: '#181008', hi: 0.65, fog: '#0a0802', fn: 14, ff: 75, exp: 1.3, grade: 'rgba(255,190,60,0.1)', bloom: 0.6 },
  admin: { top: '#000000', mid: '#000000', bot: '#000000', sunCol: '#000000', sunI: 0.15, sunC: '#ff3a4a', hs: '#3a1018', hg: '#050204', hi: 0.25, fog: '#000000', fn: 10, ff: 60, exp: 1.2, grade: 'rgba(255,20,40,0.08)', bloom: 0.6 },
};
export function envAt(EK, t) { let i = 0; while (i < EK.length - 2 && EK[i + 1][0] <= t) i++; const [t0, a] = EK[i], [t1, b] = EK[i + 1]; const A = ENV[a], B = ENV[b], k = t1 > t0 ? ease(clamp((t - t0) / (t1 - t0))) : 1; const o = envLerp(strip(A), strip(B), k); o.grade = k < 0.5 ? A.grade : B.grade; return o; }
const strip = (e) => { const o = {}; for (const k in e) if (k !== 'grade') o[k] = e[k]; return o; };
const SUN = new THREE.Vector3(-0.6, 0.55, 0.58).normalize();
let CUR = null;
function applyEnv(t, e, tgt) {
  S.sky.u.top.value.copy(raw(e.top)); S.sky.u.mid.value.copy(raw(e.mid)); S.sky.u.bot.value.copy(raw(e.bot)); S.sky.u.sunCol.value.copy(raw(e.sunCol)); S.sky.u.sunDir.value.copy(SUN);
  S.sun.color.set(e.sunC); S.sun.intensity = e.sunI; S.sun.target.position.set(...tgt); S.sun.position.set(tgt[0], tgt[1], tgt[2]).addScaledVector(SUN, 120); S.sun.target.updateMatrixWorld();
  S.hemi.color.set(e.hs); S.hemi.groundColor.set(e.hg); S.hemi.intensity = e.hi;
  S.scene.fog.color.set(e.fog); S.scene.fog.near = e.fn; S.scene.fog.far = e.ff; CUR = e;
}
// luci puntiformi: L('magic', pos, intensità)
export function light(name, pos, I, col) { const l = S.lights[name]; l.position.set(...pos); l.intensity = I; if (col) l.color.set(col); }

// ---------------------------------------------------------------- camere
export const headOf = (A, dy = 0) => { const h = headPos(A); return [h[0], h[1] + dy, h[2]]; };
export function CU(A, o = {}) { const h = headOf(A, o.dy ?? 0); const ry = A.root.rotation.y + (o.ang ?? 0), d = o.d ?? 1.2; return { pos: [h[0] + Math.sin(ry) * d, h[1] + (o.up ?? 0.02), h[2] + Math.cos(ry) * d], look: [h[0] + (o.lx ?? 0), h[1] + (o.ly ?? -0.03), h[2]], fov: o.fov ?? 32 }; }
export function MS(A, o = {}) { return CU(A, Object.assign({ d: 2.6, dy: -0.35, fov: 38, up: 0.15 }, o)); }
export function FULL(A, o = {}) { return CU(A, Object.assign({ d: 5.2, dy: -0.75, fov: 40, up: 0.4 }, o)); }
export function TWO(A, B, o = {}) { const a = headOf(A), b = headOf(B); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (o.dy ?? -0.25), (a[2] + b[2]) / 2]; let nx = -(b[2] - a[2]), nz = b[0] - a[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const sd = o.side ?? 1, d = o.d ?? 3.6;
  return { pos: [m[0] + nx * d * sd, m[1] + (o.up ?? 0.2), m[2] + nz * d * sd], look: m, fov: o.fov ?? 38 }; }
export function OTS(A, B, o = {}) { const a = headOf(A), b = headOf(B); const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; const sd = o.side ?? 1, bk = o.back ?? 1.0, sh = o.sh ?? 0.42;
  return { pos: [a[0] - dx / l * bk - dz / l * sh * sd, a[1] + (o.up ?? 0.12), a[2] - dz / l * bk + dx / l * sh * sd], look: [b[0], b[1] + (o.ly ?? -0.1), b[2]], fov: o.fov ?? 36 }; }
export function ORB(c, r, ang, h, o = {}) { return { pos: [c[0] + Math.sin(ang) * r, c[1] + h, c[2] + Math.cos(ang) * r], look: [c[0], c[1] + (o.ly ?? 0), c[2]], fov: o.fov ?? 40 }; }
export function zoom(u, a, b, d = 0.3) { return lerp(a, b, ease(clamp(u / d))); }

// ---------------------------------------------------------------- fendenti (archi luminosi additivi)
const SL = []; let SLM = [];
function initSlash(scene) {
  const tex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 256, 32);
    const g2 = x.createLinearGradient(0, 0, 0, 32); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, 256, 32); const t = new THREE.CanvasTexture(c); return t; })();
  for (let i = 0; i < 6; i++) { const g = new THREE.RingGeometry(0.75, 1, 48, 1, 0, Math.PI * 1.15); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.visible = false; scene.add(m); SLM.push(m); }
}
// slash(t0, pos, rot [x,y,z], {col, r, life})
export function slash(t0, pos, rot, o = {}) { SL.push(Object.assign({ t0, pos, rot, col: '#bfe8ff', r: 1.6, life: 0.32 }, o)); }
function updateSlash(t) {
  SLM.forEach(m => m.visible = false); let k = 0;
  for (const s of SL) { const dt = t - s.t0; if (dt < 0 || dt > s.life || k >= SLM.length) continue; const m = SLM[k++], u = dt / s.life;
    m.visible = true; m.position.set(...s.pos); m.rotation.set(...s.rot); m.rotateZ(-u * 1.2); m.scale.setScalar(s.r * (0.8 + 0.4 * u)); m.material.color.set(s.col); m.material.opacity = (1 - u) * (s.op ?? 1); }
}

// ---------------------------------------------------------------- post-produzione
let BC1 = null, BX1, BC2, BX2;
function bloom(ctx, k) {
  if (k <= 0) return;
  if (!BC1) { BC1 = document.createElement('canvas'); BC1.width = 180; BC1.height = 320; BX1 = BC1.getContext('2d'); BC2 = document.createElement('canvas'); BC2.width = 60; BC2.height = 107; BX2 = BC2.getContext('2d'); }
  BX1.globalCompositeOperation = 'copy'; BX1.imageSmoothingEnabled = true; BX1.drawImage(ctx.canvas, 0, 0, 180, 320);
  BX1.globalCompositeOperation = 'multiply'; BX1.drawImage(BC1, 0, 0); BX1.drawImage(BC1, 0, 0);
  BX2.globalCompositeOperation = 'copy'; BX2.drawImage(BC1, 0, 0, 60, 107);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = k * 0.6; ctx.drawImage(BC1, 0, 0, W, H); ctx.globalAlpha = k * 0.9; ctx.drawImage(BC2, 0, 0, W, H); ctx.restore();
}
export function speedLines(ctx, t, k, cx = W / 2, cy = H / 2, col = '255,255,255') {
  if (k <= 0.01) return; const r = seeded(Math.floor(t * 20) * 13 + 3); ctx.save(); ctx.globalAlpha = clamp(k);
  for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, r0 = 380 + r() * 380, r1 = 1500; const w = 2 + r() * 9;
    ctx.fillStyle = `rgba(${col},${0.25 + r() * 0.5})`; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a + w * 0.002) * r1, cy + Math.sin(a + w * 0.002) * r1); ctx.lineTo(cx + Math.cos(a - w * 0.002) * r1, cy + Math.sin(a - w * 0.002) * r1); ctx.fill(); }
  ctx.restore();
}
export function post(ctx, t, o = {}) {
  bloom(ctx, o.bloom ?? CUR?.bloom ?? 0.4);
  if (CUR?.grade) { ctx.fillStyle = CUR.grade; ctx.fillRect(0, 0, W, H); }
  if (o.tint) { ctx.fillStyle = o.tint; ctx.fillRect(0, 0, W, H); }
  const v = o.vig ?? 0.42; const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H / 2, H * 0.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${v})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (o.speed) speedLines(ctx, t, o.speed, o.scx, o.scy, o.speedCol);
  if (o.impact) { ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = `rgba(255,255,255,${clamp(o.impact)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (o.flash) { ctx.fillStyle = o.flashCol || '#ffffff'; ctx.globalAlpha = clamp(o.flash); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (o.glitch) glitch2D(ctx, t, o.glitch);
  if (o.black) { ctx.fillStyle = `rgba(0,0,0,${clamp(o.black)})`; ctx.fillRect(0, 0, W, H); }
  // grana leggera
  const r = seeded(Math.floor(t * 30)); ctx.save(); ctx.globalAlpha = 0.035; for (let i = 0; i < 160; i++) { ctx.fillStyle = r() < 0.5 ? '#fff' : '#000'; ctx.fillRect(r() * W, r() * H, 2, 2); } ctx.restore();
}
export function glitch2D(ctx, t, k) {
  if (k <= 0.01) return; const r = seeded(Math.floor(t * 24) * 7 + 1); const n = 2 + Math.floor(k * 9);
  for (let i = 0; i < n; i++) { const y = Math.floor(r() * H), h = 8 + Math.floor(r() * 90 * k), dx = Math.floor((r() - 0.5) * 140 * k); ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h); }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < Math.ceil(k * 4); i++) { ctx.globalAlpha = 0.2 * k; ctx.fillStyle = r() < 0.5 ? '#ff2a4a' : '#2ad8ff'; ctx.fillRect(0, r() * H, W, 6 + r() * 30); } ctx.restore();
}

// ---------------------------------------------------------------- finestre del Sistema (olografiche)
const BLUE = { fill: 'rgba(6,16,38,0.84)', edge: '#5ad8ff', glow: 'rgba(90,216,255,0.9)', title: '#bff0ff', text: '#ffffff' };
const RED = { fill: 'rgba(40,4,10,0.86)', edge: '#ff3a4a', glow: 'rgba(255,58,74,0.9)', title: '#ffb0b8', text: '#ffffff' };
const GOLD = { fill: 'rgba(30,20,4,0.86)', edge: '#ffc840', glow: 'rgba(255,200,64,0.9)', title: '#fff0b8', text: '#ffffff' };
export const STY = { blue: BLUE, red: RED, gold: GOLD };
function frame(ctx, x, y, w, h, st, t) {
  ctx.fillStyle = st.fill; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.save(); ctx.shadowColor = st.glow; ctx.shadowBlur = 22; ctx.strokeStyle = st.edge; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 14); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = st.edge; ctx.lineWidth = 8; const c = 34;
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx + sx * c, cy + sy * 6); ctx.lineTo(cx + sx * 6, cy + sy * 6); ctx.lineTo(cx + sx * 6, cy + sy * c); ctx.stroke(); }
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#ffffff'; for (let yy = y + 6; yy < y + h; yy += 7) ctx.fillRect(x + 4, yy, w - 8, 2); ctx.restore();
  const sy = y + ((t * 260) % h); ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = st.edge; ctx.fillRect(x + 4, sy, w - 8, 10); ctx.restore();
}
// o = { title, rows: [{k, v, vcol}] | lines: [str|{t,c,fs}], w, y, style, typed (s), glitch }
export function sysWindow(ctx, t, t0, t1, o) {
  if (t < t0 || t > t1) return; const st = STY[o.style || 'blue'];
  const kin = ease(clamp((t - t0) / 0.22)), kout = clamp((t1 - t) / 0.18), k = Math.min(kin, kout);
  const w = o.w ?? 880, lh = o.lh ?? 78, n = (o.rows || o.lines).length, h = (o.title ? 96 : 30) + n * lh + 30, x = W / 2 - w / 2 + (o.dx ?? 0), y = o.y ?? 560;
  ctx.save(); ctx.translate(W / 2, y + h / 2); ctx.scale(lerp(1.08, 1, kin), Math.max(0.02, k)); ctx.translate(-W / 2, -(y + h / 2)); ctx.globalAlpha = Math.min(1, k * 1.4);
  if (o.glitch) ctx.translate((seeded(Math.floor(t * 30))() - 0.5) * 30 * o.glitch, 0);
  frame(ctx, x, y, w, h, st, t);
  let yy = y + 30;
  if (o.title) { ctx.font = '900 46px Mont'; ctx.textAlign = 'center'; ctx.fillStyle = st.title; ctx.save(); ctx.shadowColor = st.glow; ctx.shadowBlur = 14; ctx.fillText(o.title, W / 2 + (o.dx ?? 0), yy + 46); ctx.restore();
    ctx.fillStyle = st.edge; ctx.fillRect(x + 50, yy + 68, w - 100, 3); yy += 96; }
  const typed = o.typed ?? 0.22;
  (o.rows || o.lines).forEach((r, i) => {
    const ti = t0 + 0.2 + i * typed; if (t < ti) return; const a = clamp((t - ti) / 0.12);
    ctx.globalAlpha = Math.min(1, k * 1.4) * a;
    if (o.rows) { ctx.textAlign = 'left'; ctx.font = '800 50px Mont'; ctx.fillStyle = st.title; ctx.fillText(r.k, x + 54, yy + i * lh + 50);
      ctx.textAlign = 'right'; ctx.font = `900 ${r.fs ?? 54}px Mont`; ctx.fillStyle = r.vcol || st.text; ctx.save(); if (r.vcol) { ctx.shadowColor = r.vcol; ctx.shadowBlur = 16; } ctx.fillText(r.v, x + w - 54, yy + i * lh + 50); ctx.restore(); }
    else { const L = typeof r === 'string' ? { t: r } : r; ctx.textAlign = 'center'; ctx.font = `900 ${L.fs ?? 54}px Mont`; ctx.fillStyle = L.c || st.text; ctx.save(); if (L.c) { ctx.shadowColor = L.c; ctx.shadowBlur = 18; } ctx.fillText(L.t, W / 2 + (o.dx ?? 0), yy + i * lh + 52); ctx.restore(); }
  });
  ctx.restore();
}
// notifica breve in alto (con icona "!")
export function notif(ctx, t, t0, t1, text, o = {}) {
  if (t < t0 || t > t1) return; const st = STY[o.style || 'blue']; const k = Math.min(ease(clamp((t - t0) / 0.18)), clamp((t1 - t) / 0.18));
  ctx.save(); ctx.font = '900 44px Mont'; const w = ctx.measureText(text).width + 150, h = 92, x = W / 2 - w / 2, y = (o.y ?? 250) - (1 - k) * 40; ctx.globalAlpha = k;
  frame(ctx, x, y, w, h, st, t); ctx.fillStyle = st.edge; ctx.beginPath(); ctx.arc(x + 52, y + h / 2, 22, 0, 7); ctx.fill(); ctx.fillStyle = '#000'; ctx.font = '900 34px Mont'; ctx.textAlign = 'center'; ctx.fillText(o.icon ?? '!', x + 52, y + h / 2 + 12);
  ctx.fillStyle = '#fff'; ctx.font = '900 44px Mont'; ctx.textAlign = 'left'; ctx.fillText(text, x + 92, y + h / 2 + 15); ctx.restore();
}
// stato del giocatore in alto a sinistra
export function hud(ctx, t, o) {
  const a = o.a ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  const x = 40, y = 70, w = 430; ctx.fillStyle = 'rgba(6,14,30,0.72)'; rr(ctx, x, y, w, 150, 16); ctx.fill(); ctx.strokeStyle = 'rgba(90,216,255,0.8)'; ctx.lineWidth = 3; rr(ctx, x, y, w, 150, 16); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 38px Mont'; ctx.textAlign = 'left'; ctx.fillText(o.name ?? 'LEO', x + 24, y + 48);
  ctx.font = '900 32px Mont'; ctx.fillStyle = o.lvCol ?? '#5ad8ff'; ctx.textAlign = 'right'; ctx.fillText('LV ' + o.lv, x + w - 24, y + 46);
  ctx.textAlign = 'left'; ctx.font = '800 24px Mont'; ctx.fillStyle = o.clsCol ?? '#9ab8d8'; ctx.fillText(o.cls ?? '', x + 24, y + 80);
  const bar = (yy, v, c1, c2, lab) => { ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(ctx, x + 70, yy, w - 94, 18, 9); ctx.fill(); const g = ctx.createLinearGradient(x + 70, 0, x + w - 24, 0); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; if (v > 0.01) { rr(ctx, x + 70, yy, (w - 94) * clamp(v), 18, 9); ctx.fill(); } ctx.fillStyle = '#cfe6ff'; ctx.font = '800 20px Mont'; ctx.fillText(lab, x + 24, yy + 16); };
  bar(y + 96, o.hp ?? 1, '#ff4a5a', '#ff9a7a', 'HP'); bar(y + 122, o.mp ?? 1, '#2a8aff', '#5ae8ff', 'MP');
  ctx.restore();
}
// etichetta sopra la testa
export function tag3(ctx, A, text, o = {}) {
  const h = headPos(A); const v = new THREE.Vector3(h[0], h[1] + (o.dy ?? 0.32) * A.o.scale, h[2]).project(CAM); if (v.z > 1 || v.z < -1) return;
  const X = (v.x * 0.5 + 0.5) * W, Y = (-v.y * 0.5 + 0.5) * H; ctx.save(); ctx.globalAlpha = o.a ?? 1; ctx.font = `900 ${o.fs ?? 34}px Mont`; ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 40; ctx.fillStyle = 'rgba(6,14,30,0.75)'; rr(ctx, X - w / 2, Y - 46, w, 56, 12); ctx.fill(); ctx.strokeStyle = o.col ?? '#5ad8ff'; ctx.lineWidth = 3; rr(ctx, X - w / 2, Y - 46, w, 56, 12); ctx.stroke();
  ctx.fillStyle = o.col ?? '#ffffff'; ctx.fillText(text, X, Y - 6); ctx.restore();
}
// grande scritta centrale con bagliore (LIVELLO 5, TAGLIO DELL'ANOMALIA...)
export function bigText(ctx, t, t0, t1, lines, o = {}) {
  if (t < t0 || t > t1) return; const k = ease(clamp((t - t0) / 0.2)), out = clamp((t1 - t) / 0.25); const sc = (o.sc ?? 1) * (0.7 + 0.3 * k) * (1 + 0.015 * Math.sin(t * 6));
  ctx.save(); ctx.globalAlpha = Math.min(k, out); ctx.translate(W / 2, o.y ?? 760); ctx.scale(sc, sc);
  lines.forEach((L, j) => { const fs = L.fs ?? 110; ctx.font = `${fs}px ${L.font ?? 'Bebas'}`; ctx.textAlign = 'center';
    const y = (j - (lines.length - 1) / 2) * fs * 0.95 + fs * 0.33; ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.14; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(L.t, 0, y);
    ctx.save(); ctx.shadowColor = L.c ?? '#5ad8ff'; ctx.shadowBlur = 30; ctx.fillStyle = L.c ?? '#ffffff'; ctx.fillText(L.t, 0, y); ctx.restore(); ctx.fillStyle = '#ffffff'; ctx.globalAlpha *= 0.5; ctx.fillText(L.t, 0, y); });
  ctx.restore();
}
// etichetta della serie nei primi secondi
export function badge(ctx, t, ep, title, t1 = 3.4) {
  if (t > t1) return; const a = clamp((t1 - t) / 0.3) * clamp(t / 0.2);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.font = '900 34px Mont'; ctx.fillStyle = '#bff0ff'; ctx.save(); ctx.shadowColor = '#5ad8ff'; ctx.shadowBlur = 16; ctx.fillText(`L'ANOMALIA · EPISODIO ${ep}`, W / 2, 112); ctx.restore();
  ctx.font = '58px Bebas'; ctx.fillStyle = '#ffffff'; ctx.fillText(title, W / 2, 172); ctx.restore();
}
// sottotitoli: bianchi, contorno scuro, 2 righe max, sincronizzati sulla battuta
export function subs(ctx, t, o = {}) {
  const skip = o.skip || (() => false);
  for (let i = 0; i < TL.lines.length; i++) {
    const l = TL.lines[i]; if (skip(i, l) || t < l.t0 - 0.05 || t > l.t1 + 0.35) continue;
    const words = l.text.split(' '); const chunks = []; let cur = [];
    for (const w of words) { cur.push(w); if (cur.join(' ').length >= 26 || /[.?!…]$/.test(w) && cur.join(' ').length > 8) { chunks.push(cur); cur = []; } }
    if (cur.length) chunks.push(cur);
    const tot = chunks.reduce((s, c) => s + c.join(' ').length + 2, 0); let acc = 0, ci = chunks.length - 1;
    for (let k = 0; k < chunks.length; k++) { acc += chunks[k].join(' ').length + 2; if (t < l.t0 + (l.t1 - l.t0) * acc / tot) { ci = k; break; } }
    const txt = chunks[ci].join(' '); const isSys = l.who === 'sys' || l.who === 'admin'; const fs = l.fx === 'urlo' ? 74 : 64;
    ctx.save(); ctx.font = `900 ${fs}px Mont`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const rows = wrapText(ctx, txt, 920), y0 = (o.y ?? 1500) - (rows.length - 1) * fs * 0.6;
    rows.forEach((r, j) => { const y = y0 + j * fs * 1.15; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(r, W / 2, y);
      ctx.fillStyle = isSys ? '#bff0ff' : l.who === 'kael' ? '#ffd87a' : l.who === 'mostro' ? '#ff8a9a' : '#ffffff'; ctx.fillText(r, W / 2, y); });
    if (o.names !== false) { const nm = { leo: 'LEO', aria: 'ARIA', kael: '???', sys: 'SISTEMA', admin: '???', mostro: '', guer: '', narr: '' }[l.who]; if (nm) { ctx.font = '900 30px Mont'; ctx.fillStyle = isSys ? '#5ad8ff' : l.who === 'aria' ? '#8ac8ff' : l.who === 'kael' ? '#ffc840' : '#9ab8d8'; ctx.fillText(nm, W / 2, y0 - fs * 0.95); } }
    ctx.restore();
  }
}
// cartello finale: domanda + "EPISODIO N →"
export function endCard(ctx, t, t0, o) {
  if (t < t0) return; ctx.fillStyle = '#03050c'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 50, W / 2, H * 0.42, 900); g.addColorStop(0, o.glow ?? 'rgba(40,120,255,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp((t - t0 - 0.1) / 0.35));
  ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.font = '900 34px Mont'; ctx.fillStyle = '#5ad8ff'; ctx.fillText(o.top ?? 'FINE EPISODIO', W / 2, 560); ctx.restore();
  o.q.forEach((ln, j) => { const kk = ease(clamp((t - t0 - 0.25 - j * 0.18) / 0.3)); ctx.save(); ctx.globalAlpha = kk; ctx.translate(W / 2, 720 + j * 140); ctx.scale(0.85 + 0.15 * kk, 0.85 + 0.15 * kk);
    ctx.font = `${ln.fs ?? 150}px Bebas`; ctx.textAlign = 'center'; ctx.save(); ctx.shadowColor = ln.c ?? '#5ad8ff'; ctx.shadowBlur = 34; ctx.fillStyle = ln.c ?? '#ffffff'; ctx.fillText(ln.t, 0, 50); ctx.restore(); ctx.restore(); });
  if (t > o.tNext) { const kk = ease(clamp((t - o.tNext) / 0.25)); ctx.save(); ctx.globalAlpha = kk; ctx.translate(W / 2, 1400); const s = o.next; ctx.font = '900 54px Mont'; const w = ctx.measureText(s).width + 90;
    ctx.fillStyle = 'rgba(6,16,38,0.9)'; rr(ctx, -w / 2, -60, w, 100, 50); ctx.fill(); ctx.save(); ctx.shadowColor = '#5ad8ff'; ctx.shadowBlur = 20; ctx.strokeStyle = '#5ad8ff'; ctx.lineWidth = 5; rr(ctx, -w / 2, -60, w, 100, 50); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(s, 0, 8); ctx.restore(); }
}

// ---------------------------------------------------------------- disegno di un fotogramma
export function acts(list, t) { const o = {}; for (const [a, b, f] of list) if (t >= a && t < b) Object.assign(o, typeof f === 'function' ? f(t, t - a) : f); return o; }
export function mouth(t, who) { let m = 0; for (const l of TL.lines) { if (l.who !== who) continue; const k = Math.floor((t - l.a0) * 30); if (k >= 0 && k < l.env.length) m = Math.max(m, l.env[k]); } return m; }
export const L = (i) => TL.lines[i];
function R3(ctx, t, c) {
  cam(c.pos, c.look, c.fov ?? 40, { t, shake: c.shake || 0, roll: c.roll || 0 });
  const e = EP.env(t, c); applyEnv(t, e, c.tgt || c.look);
  for (const l of Object.values(S.lights)) l.visible = l.intensity > 0.01;
  S.sky.mesh.position.set(...c.pos); updateFX(t); updateSlash(t); updateWorld(S, t, c.pos);
  render(ctx, S.scene, { exposure: (e.exp ?? 1) * (c.exp ?? 1) });
}
export function draw(ctx, t) {
  for (const l of Object.values(S.lights)) l.intensity = 0;
  for (const A of [S.leo, S.aria, S.kael, S.guer, ...S.npcs, S.cityMon, S.plazaMon, ...S.wolves, ...S.shades, S.mother, S.golem]) A.root.visible = false;
  const s = shot(t, EP.shots); EP.stage(t); const c = s.f(t, clamp(s.u / Math.max(0.01, s.d)), s.d); R3(ctx, t, c);
  if (t < EP.endT) post(ctx, t, EP.post ? EP.post(t) : {});
  EP.overlays(ctx, t);
  if (t < EP.endT) subs(ctx, t, { skip: EP.skipSub || (() => false), y: EP.subY ? EP.subY(t) : 1500 });
  EP.end(ctx, t);
}
export const C = (t, s, v = 1, p = 0, d) => meta.cues.push({ t: +t.toFixed(3), s, v, p, ...(d ? { d } : {}) });
export const Mu = (t, m) => meta.mus.push({ t: +t.toFixed(3), m });
