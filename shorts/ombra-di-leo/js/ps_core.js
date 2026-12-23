// IL PLAYER SBAGLIATO — struttura comune dei 3 episodi (derivata da hk_core.js: stessa regia, mondo PLAYWORLD, HUD da videogioco in ps_ui.js)
// Ogni episodio (hk1..hk5.js) fornisce: atmosfera nel tempo, coreografia (tracce dei personaggi), eventi, inquadrature,
// sovrimpressioni e suoni. Qui: luci/atmosfere, tracce e pose, camere, pixel che si dissolvono e si ricompongono,
// chat del Glitch nel cielo, timbri dei comandi, cartello finale A/B, effetto glitch sullo schermo.
// Tutto è funzione del tempo t: si può renderizzare a pezzi in parallelo.
import { THREE, boot, TL, shot, cam, render, post, subs, KEY, envLerp, raw, pose, faceTo, clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, wrapText, burst, updateFX, setStyle, W, H } from './vx_engine.js';
import { buildWorld, CITY, BATTLE, FOREST, ARENA, ABYSS, UNDER, setOf, posePixel, poseMonster, poseDragon2 } from './ps_world.js';
import { rr } from './nrb_engine.js';
export { THREE, TL, pose, faceTo, clamp, ease, lerp, lerp3, ramp, noise, seeded, outlined, wrapText, burst, W, H, KEY, rr, CITY, BATTLE, FOREST, ARENA, ABYSS, UNDER, setOf, posePixel, poseMonster, poseDragon2 };
export const meta = { DUR: 90, cues: [], mus: [] };
export let S = null, EP = null;
const V = new THREE.Vector3();

export async function start(ep, o = {}) {
  setStyle('rbx'); await boot(`data/timeline_ps${ep}.json`);
  S = buildWorld(o); initPix(S.scene);
}
export function setEpisode(e) { EP = e; if (e.cues) e.cues(); }

// ---------------------------------------------------------------- atmosfere
export const ENV = {
  sunset: { top: '#3550a8', mid: '#ff9c55', bot: '#5d4a3c', sunCol: '#ffd08a', sunI: 3.0, sunC: '#ffb070', hs: '#a9c4ff', hg: '#7a5a3a', hi: 1.15, fog: '#f2a878', fn: 90, ff: 380, torch: 0.5, cloud: '#ffc4a2', exp: 1.0 },
  day: { top: '#3f86f0', mid: '#bfe2ff', bot: '#7a9a6a', sunCol: '#fff6d8', sunI: 3.2, sunC: '#fff0d0', hs: '#cfe6ff', hg: '#6a7a4a', hi: 1.25, fog: '#cfe6ff', fn: 120, ff: 420, torch: 0.0, cloud: '#ffffff', exp: 1.0 },
  void: { top: '#2f7fff', mid: '#a8d8ff', bot: '#9a9aa0', sunCol: '#ffffff', sunI: 3.0, sunC: '#ffffff', hs: '#d8ecff', hg: '#8a8a90', hi: 1.35, fog: '#c8e4ff', fn: 140, ff: 520, torch: 0.0, cloud: '#ffffff', exp: 1.0 },
  glitch: { top: '#12062a', mid: '#6a1a7a', bot: '#20102a', sunCol: '#3af0ff', sunI: 1.5, sunC: '#c08aff', hs: '#8a7aff', hg: '#3a2040', hi: 0.95, fog: '#3a1850', fn: 70, ff: 320, torch: 1.2, cloud: '#5a3a7a', exp: 1.1 },
  night: { top: '#03050f', mid: '#13224a', bot: '#05060a', sunCol: '#aac4ff', sunI: 0.55, sunC: '#8aa4ff', hs: '#5a6aaa', hg: '#1a1a2a', hi: 0.55, fog: '#0a1028', fn: 50, ff: 260, torch: 2.0, cloud: '#1a2440', exp: 1.25 },
  hall: { top: '#000000', mid: '#000000', bot: '#000000', sunCol: '#000000', sunI: 0.0, sunC: '#000000', hs: '#6a5a7a', hg: '#2a1a1a', hi: 0.5, fog: '#140c18', fn: 30, ff: 140, torch: 1.7, cloud: '#000000', exp: 1.15 },
  playday: { top: '#3a7ae8', mid: '#a8d8ff', bot: '#7a9a6a', sunCol: '#fff6d8', sunI: 3.1, sunC: '#fff0d0', hs: '#cfe6ff', hg: '#6a7a4a', hi: 1.2, fog: '#bcdcff', fn: 110, ff: 420, torch: 0.0, cloud: '#ffffff', exp: 1.0 },
  battle: { top: '#1a0a34', mid: '#7a3a9a', bot: '#2a1830', sunCol: '#ffb0ff', sunI: 2.2, sunC: '#e0a0ff', hs: '#9a7ad8', hg: '#3a2a30', hi: 1.0, fog: '#5a2a70', fn: 50, ff: 260, torch: 0.0, cloud: '#6a3a8a', exp: 1.08 },
  blackout: { top: '#000000', mid: '#05020a', bot: '#000000', sunCol: '#000000', sunI: 0.25, sunC: '#6a4aff', hs: '#2a2050', hg: '#05050a', hi: 0.35, fog: '#000000', fn: 30, ff: 160, torch: 0.0, cloud: '#000000', exp: 1.2 },
  forest: { top: '#3f86f0', mid: '#cfe8c0', bot: '#5a7a4a', sunCol: '#fff6d8', sunI: 3.0, sunC: '#fff2c8', hs: '#d8f0c8', hg: '#4a6a3a', hi: 1.2, fog: '#b8d8b0', fn: 40, ff: 200, torch: 0.0, cloud: '#ffffff', exp: 1.0 },
  arena: { top: '#1a1030', mid: '#c0402a', bot: '#3a1a14', sunCol: '#ff8a5a', sunI: 2.4, sunC: '#ff9a6a', hs: '#ff9a8a', hg: '#4a2a1a', hi: 1.0, fog: '#5a2018', fn: 70, ff: 300, torch: 1.4, cloud: '#7a3020', exp: 1.05 },
  abyss: { top: '#000000', mid: '#02030a', bot: '#000000', sunCol: '#000000', sunI: 1.6, sunC: '#8ab8ff', hs: '#5a7aaa', hg: '#0a0a14', hi: 0.9, fog: '#000000', fn: 40, ff: 150, torch: 0.0, cloud: '#000000', exp: 1.1 },
  under: { top: '#02060a', mid: '#06141a', bot: '#020406', sunCol: '#000000', sunI: 0.7, sunC: '#5ad8ff', hs: '#4a9ab0', hg: '#0a1418', hi: 0.85, fog: '#041016', fn: 30, ff: 140, torch: 0.0, cloud: '#000000', exp: 1.15 },
  white: { top: '#ffffff', mid: '#ffffff', bot: '#f0f0f0', sunCol: '#000000', sunI: 2.0, sunC: '#ffffff', hs: '#ffffff', hg: '#d8d8e0', hi: 1.6, fog: '#ffffff', fn: 60, ff: 220, torch: 0.0, cloud: '#ffffff', exp: 1.0 },
  gold: { top: '#4a6ad0', mid: '#ffe0a0', bot: '#6b5a3a', sunCol: '#fff0b0', sunI: 3.3, sunC: '#ffe0a8', hs: '#ffe6c8', hg: '#7a603a', hi: 1.3, fog: '#ffe0b0', fn: 100, ff: 400, torch: 0.2, cloud: '#fff0d8', exp: 1.0 },
};
export function envAt(EK, t) { let i = 0; while (i < EK.length - 2 && EK[i + 1][0] <= t) i++; const [t0, a] = EK[i], [t1, b] = EK[i + 1]; return envLerp(ENV[a], ENV[b], t1 > t0 ? ease(clamp((t - t0) / (t1 - t0))) : 1); }
const SUN = new THREE.Vector3(-0.72, 0.42, 0.55).normalize();
let EXPO = 1;
function applyEnv(t, e, tgt) {
  S.sky.u.top.value.copy(raw(e.top)); S.sky.u.mid.value.copy(raw(e.mid)); S.sky.u.bot.value.copy(raw(e.bot)); S.sky.u.sunCol.value.copy(raw(e.sunCol)); S.sky.u.sunDir.value.copy(SUN);
  S.sun.color.set(e.sunC); S.sun.intensity = e.sunI; S.sun.target.position.set(...tgt); S.sun.position.set(tgt[0], tgt[1], tgt[2]).addScaledVector(SUN, 160); S.sun.target.updateMatrixWorld();
  S.hemi.color.set(e.hs); S.hemi.groundColor.set(e.hg); S.hemi.intensity = e.hi;
  S.scene.fog.color.set(e.fog); S.scene.fog.near = e.fn; S.scene.fog.far = e.ff;
  S.torchL.forEach((l, i) => { l.intensity = e.torch * 40 * (0.85 + 0.15 * noise(t * 7, i)); });
  S.hallL.forEach((l, i) => { l.intensity = (tgt[0] > 500 ? 1 : 0) * 26 * (0.85 + 0.15 * noise(t * 7, i + 5)); });
  S.flames.forEach(m => { m.material.emissiveIntensity = 1.6 + e.torch * 0.8 + 0.3 * noise(t * 8); });
  S.cloudMat.color.set(e.cloud); S.clouds.rotation.y = t * 0.004;
  S.codeTex.offset.y = -t * 0.12; S.lavaTex.offset.set(t * 0.03, Math.sin(t * 0.5) * 0.04);
  EXPO = e.exp;
}

// ---------------------------------------------------------------- tracce dei personaggi
// keys: [t, x, z, ry|null, {y, run, hop}] — tra due chiavi con posizione diversa il personaggio cammina (o corre) guardando dove va
export function track(keys) {
  const K = keys.map(k => ({ t: k[0], x: k[1], z: k[2], ry: k[3], o: k[4] || {} }));
  for (let i = 0; i < K.length; i++) { const p = K[i - 1]; K[i].cum = p ? p.cum + Math.hypot(K[i].x - p.x, K[i].z - p.z) : 0;
    if (K[i].ry == null) K[i].ry = p ? (Math.hypot(K[i].x - p.x, K[i].z - p.z) > 0.01 ? Math.atan2(K[i].x - p.x, K[i].z - p.z) : p.ry) : 0; }
  return (t) => {
    let i = 0; while (i < K.length - 1 && K[i + 1].t <= t) i++;
    const a = K[i], b = K[i + 1];
    if (!b || t < a.t) return { x: a.x, z: a.z, ry: a.ry, y: a.o.y ?? 0 };
    const L = Math.hypot(b.x - a.x, b.z - a.z), k = clamp((t - a.t) / (b.t - a.t));
    const y = lerp(a.o.y ?? 0, b.o.y ?? (a.o.y ?? 0), k) + (b.o.hop ? Math.sin(k * Math.PI) * b.o.hop : 0);
    if (L < 0.01) { const dd = Math.min(0.4, b.t - a.t); return { x: a.x, z: a.z, ry: a.ry + angDiff(a.ry, b.ry) * ease(clamp((t - (b.t - dd)) / dd)), y }; }
    const sp = L / (b.t - a.t), run = b.o.run ?? (sp > 3.2 ? 1 : 0);
    return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k), ry: Math.atan2(b.x - a.x, b.z - a.z), y, walk: (a.cum + L * k) * (run ? 2.2 : 2.9), run, moving: true };
  };
}
export const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
// azioni: [t0, t1, {…} | (t, u) => {…}] — sovrascrivono la posa base nell'intervallo
export function acts(list, t) { const o = {}; for (const [a, b, f] of list) if (t >= a && t < b) Object.assign(o, typeof f === 'function' ? f(t, t - a) : f); return o; }
// bocca sincronizzata: tutte le battute di quel personaggio (i comandi letti dal Glitch non muovono nessuna bocca)
export function mouth(t, who) {
  let m = 0;
  for (const l of TL.lines) { if (l.who !== who) continue; const k = Math.floor((t - l.a0) * 30); if (k >= 0 && k < l.env.length) m = Math.max(m, l.env[k]); }
  return m;
}
export function poseChar(A, who, tr, t, base, ov) {
  const s = tr(t); const p = Object.assign({ t, x: s.x, y: s.y, z: s.z, ry: s.ry, walk: s.walk, run: s.run, expr: 'neutral', mouth: who ? mouth(t, who) : 0 }, base || {}, ov || {});
  if (s.moving && p.walk == null) p.walk = s.walk;
  pose(A, p); return p;
}
export const L = (i) => TL.lines[i];          // battuta i dell'episodio

// ---------------------------------------------------------------- camere
export const headOf = (A, dy = 0) => { A.root.updateMatrixWorld(true); A.headMesh.getWorldPosition(V); return [V.x, V.y + dy, V.z]; };
export const zoom = (u, a, b, d = 0.18) => lerp(a, b, ease(clamp(u / d)));
// primo piano: la camera davanti al viso (ang = giro attorno al personaggio, 0 = frontale)
export function CU(A, o = {}) { const h = headOf(A, o.dy ?? 0); const ry = A.root.rotation.y + (o.ang ?? 0), d = o.d ?? 2.0; return { pos: [h[0] + Math.sin(ry) * d, h[1] + (o.up ?? 0.05), h[2] + Math.cos(ry) * d], look: [h[0], h[1] + (o.ly ?? 0), h[2]], fov: o.fov ?? 34 }; }
export function MS(A, o = {}) { return CU(A, Object.assign({ d: 3.6, dy: -0.35, fov: 40, up: 0.1 }, o)); }
export function TWO(A, B, o = {}) { const a = headOf(A), b = headOf(B); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (o.dy ?? -0.2), (a[2] + b[2]) / 2]; let nx = -(b[2] - a[2]), nz = b[0] - a[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const sd = o.side ?? 1, d = o.d ?? 4.2;
  return { pos: [m[0] + nx * d * sd, m[1] + (o.up ?? 0.3), m[2] + nz * d * sd], look: m, fov: o.fov ?? 40 }; }
// due personaggi visti "da sud" (verso +z), cioè dalla parte in cui guardano di solito
export function TWOF(A, B, o = {}) { const a = headOf(A), b = headOf(B); const m = [(a[0] + b[0]) / 2 + (o.lx ?? 0), (a[1] + b[1]) / 2 + (o.dy ?? -0.25), (a[2] + b[2]) / 2];
  return { pos: [m[0] + (o.dx ?? 0.4), m[1] + (o.up ?? 0.15), m[2] + (o.d ?? 3.8)], look: m, fov: o.fov ?? 40 }; }
export function OTS(A, B, o = {}) { const a = headOf(A), b = headOf(B); const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; const sd = o.side ?? 1, bk = o.back ?? 1.3, sh = o.sh ?? 0.55;
  return { pos: [a[0] - dx / l * bk - dz / l * sh * sd, a[1] + (o.up ?? 0.25), a[2] - dz / l * bk + dx / l * sh * sd], look: [b[0], b[1] + (o.ly ?? -0.1), b[2]], fov: o.fov ?? 38 }; }

// ---------------------------------------------------------------- pixel che si dissolvono / si ricompongono (cubetti istanziati)
let PIX = null; const PEV = []; const NP = 3200;
function initPix(scene) { PIX = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NP); PIX.frustumCulled = false; PIX.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(PIX); for (let k = 0; k < NP; k++) PIX.setColorAt(k, new THREE.Color(1, 1, 1)); }
// box: [cx, cy, cz, sx, sy, sz]; mode 'out' (si sbriciola), 'in' (si ricompone), 'up' (colonna di teletrasporto)
export function pix(t0, dur, box, o = {}) { PEV.push(Object.assign({ t0, dur, box, n: 160, cols: ['#3af0ff', '#ff3aa8', '#ffffff', '#7a5cff'], mode: 'out', size: 0.35, spd: 5, life: 1.1, seed: PEV.length * 131 + 7 }, o)); }
const _o = new THREE.Object3D(), _c = new THREE.Color();
function updatePix(t) {
  let k = 0;
  for (const e of PEV) {
    if (t < e.t0 - (e.mode === 'in' ? e.life : 0) || t > e.t0 + e.dur + e.life + 0.2) continue;
    const r = seeded(e.seed), [cx, cy, cz, sx, sy, sz] = e.box;
    for (let i = 0; i < e.n && k < NP; i++) {
      const u = r(), v = r(), w = r(), a = r() * 6.283, el = r(), ci = r(), sz2 = e.size * (0.5 + r());
      const px = cx + (u - 0.5) * sx, py = cy + (v - 0.5) * sy, pz = cz + (w - 0.5) * sz;
      const tr = e.t0 + (e.mode === 'out' ? (1 - v) * 0.6 + r() * 0.4 : r()) * e.dur;     // si sgretola dall'alto verso il basso
      const vx = Math.cos(a) * e.spd * (0.4 + el), vz = Math.sin(a) * e.spd * (0.4 + el), vy = e.spd * (0.3 + el * 0.9);
      let X, Y, Z, s;
      if (e.mode === 'in') { const d = tr - t; if (d < 0 || d > e.life) { if (d < 0 && d > -0.15) { X = px; Y = py; Z = pz; s = sz2 * (1 + d / 0.15); } else continue; } else { const q = d / e.life; X = px + vx * d * 1.2; Y = py + vy * d * 0.9 + q * q * 3; Z = pz + vz * d * 1.2; s = sz2 * (1 - q * 0.6); } }
      else if (e.mode === 'up') { const d = t - tr; if (d < 0 || d > e.life) continue; X = px + Math.cos(a + d * 6) * 0.3; Y = py + d * e.spd * 2.2; Z = pz + Math.sin(a + d * 6) * 0.3; s = sz2 * (1 - d / e.life); }
      else { const d = t - tr; if (d < -0.25 || d > e.life) continue; if (d < 0) { X = px; Y = py; Z = pz; s = sz2 * (0.6 + 0.4 * Math.sin(t * 40 + i)); } else { X = px + vx * d; Y = py + vy * d - 4.5 * d * d; Z = pz + vz * d; s = sz2 * (1 - d / e.life); } }
      _o.position.set(X, Y, Z); _o.rotation.set(t * 3 + i, t * 2 + i * 0.5, 0); _o.scale.setScalar(Math.max(0.0001, s)); _o.updateMatrix(); PIX.setMatrixAt(k, _o.matrix);
      _c.set(e.cols[Math.floor(ci * e.cols.length)]); PIX.setColorAt(k, _c); k++;
    }
  }
  for (let j = k; j < NP; j++) { _o.position.set(0, -999, 0); _o.scale.setScalar(0.0001); _o.updateMatrix(); PIX.setMatrixAt(j, _o.matrix); }
  PIX.instanceMatrix.needsUpdate = true; if (PIX.instanceColor) PIX.instanceColor.needsUpdate = true;
}
// visibilità di un oggetto che si dissolve ('out') o si ricompone ('in'): sfarfallio + scosse orizzontali
export function glitchVis(obj, t, t0, dur, mode = 'out', base) {
  const k = clamp((t - t0) / dur), fl = noise(t * 37, obj.id % 13) > (mode === 'out' ? 1 - 2 * k : 2 * k - 1);
  let vis = mode === 'out' ? (t < t0 ? true : t > t0 + dur ? false : !fl) : (t < t0 ? false : t > t0 + dur ? true : fl);
  obj.visible = vis; if (base) { const j = t > t0 && t < t0 + dur ? (noise(t * 50, 3) - 0.5) * 0.6 : 0; obj.position.x = base[0] + j; }
  return vis;
}

// ---------------------------------------------------------------- sovrimpressioni
const NAMEC = { SISTEMA: '#ffd60a', NICO: '#ff9a3a', PIXEL: '#5ff0ff', LUNA: '#c79bff', BRUTUS: '#ffd84a', '???': '#ff3a4a' };
// chat del Glitch (stile chat di Roblox) in alto: msgs = [{t, name, text, hold, err, ok}]
export function chat(ctx, t, msgs) {
  const act = msgs.filter(m => t >= m.t && t < m.t + (m.hold ?? 4)); if (!act.length) return;
  const show = act.slice(-3); const a0 = Math.min(...show.map(m => m.t)), a1 = Math.max(...show.map(m => m.t + (m.hold ?? 4)));
  const al = clamp((t - a0) / 0.15) * clamp((a1 - t) / 0.25);
  ctx.save(); ctx.globalAlpha = al; ctx.font = '800 58px Mont';
  const rows = []; for (const m of show) { const nm = `[${m.name}]: `; const nw = ctx.measureText(nm).width; const txt = m.text; const n = Math.floor(clamp((t - m.t) / Math.max(0.25, txt.length * 0.035)) * txt.length);
    const lines = wrapText(ctx, txt, 860 - nw); let used = 0; lines.forEach((ln, j) => { const part = ln.slice(0, Math.max(0, n - used)); used += ln.length + 1; rows.push({ nm: j ? '' : nm, nw, txt: part, m, typing: n < txt.length, last: j === lines.length - 1 }); }); }
  const h = 44 + rows.length * 74; const y0 = 150;
  ctx.fillStyle = 'rgba(10,12,20,0.62)'; rr(ctx, 50, y0, 980, h, 30); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; rr(ctx, 50, y0, 980, h, 30); ctx.stroke();
  rows.forEach((r, j) => { const y = y0 + 80 + j * 74; let x = 82;
    if (r.nm) { ctx.fillStyle = r.m.err ? '#ff4a4a' : NAMEC[r.m.name] || '#fff'; ctx.fillText(r.nm, x, y); }
    x += r.nw; const cmd = r.m.text.startsWith('/');
    ctx.fillStyle = r.m.err ? '#ff8080' : r.m.ok ? '#8aff9a' : cmd ? '#ffe46a' : '#ffffff'; ctx.fillText(r.txt, x, y);
    if (r.typing && r.last && (t * 3) % 1 < 0.6) { ctx.fillRect(x + ctx.measureText(r.txt).width + 4, y - 46, 6, 54); } });
  ctx.restore();
}
// timbro grande del comando (al centro), con separazione RGB e scosse quando "entra"
export function bigCmd(ctx, t, t0, t1, text, o = {}) {
  if (t < t0 || t > t1) return; const k = ease(clamp((t - t0) / 0.14)), out = clamp((t1 - t) / 0.2), j = t - t0 < 0.35 ? (seeded(Math.floor(t * 30))() - 0.5) * 26 : 0;
  ctx.save(); ctx.globalAlpha = out; ctx.translate(W / 2 + j, o.y ?? 560); ctx.rotate(o.rot ?? -0.03); const sc = (0.5 + 0.5 * k) * (o.sc ?? 1); ctx.scale(sc, sc);
  ctx.font = `${o.fs ?? 112}px Luckiest`; ctx.textAlign = 'center'; const w = ctx.measureText(text).width + 90, h = (o.fs ?? 112) * 1.35;
  const col = o.col ?? '#3af0ff';
  ctx.fillStyle = 'rgba(6,8,16,0.86)'; rr(ctx, -w / 2, -h / 2 - 10, w, h, 26); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 8; rr(ctx, -w / 2, -h / 2 - 10, w, h, 26); ctx.stroke();
  const y = (o.fs ?? 112) * 0.32;
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ff2a8a'; ctx.fillText(text, -5, y); ctx.fillStyle = '#2affff'; ctx.fillText(text, 5, y); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffffff'; ctx.fillText(text, 0, y);
  ctx.restore();
}
export function badge(ctx, t, ep, t1 = 3.6) {      // etichetta della serie nei primi secondi
  if (t > t1) return; const a = clamp((t1 - t) / 0.3);
  ctx.save(); ctx.globalAlpha = a; ctx.font = '900 40px Mont'; const s = `IL PLAYER SBAGLIATO · EP. ${ep}`; const w = ctx.measureText(s).width + 60;
  ctx.fillStyle = '#ff7a1a'; rr(ctx, W / 2 - w / 2, 64, w, 64, 32); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(s, W / 2, 110); ctx.restore();
}
// cartello finale: domanda A/B + "PARTE N"
export function endAB(ctx, t, t0, o) {
  if (t < t0) return; ctx.fillStyle = '#05050a'; ctx.fillRect(0, 0, W, H);
  const k = ease(clamp((t - t0 - 0.1) / 0.3));
  ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 470); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); o.q.forEach((ln, j) => { let fs = j === o.q.length - 1 ? 124 : 104; ctx.font = `${fs}px Luckiest`; const w = ctx.measureText(ln).width; if (w > 940) fs = Math.floor(fs * 940 / w); outlined(ctx, ln, 0, j * 128, `${fs}px Luckiest`, j === o.q.length - 1 ? '#ffd60a' : '#ffffff', 22); }); ctx.restore();
  if (o.A) [[o.A, 'A', '#2f7fff', 900], [o.B, 'B', '#ff3a5a', 1130]].forEach(([txt, l, col, y], i) => {
    const kk = ease(clamp((t - t0 - 0.5 - i * 0.25) / 0.25)); if (kk <= 0) return; ctx.save(); ctx.globalAlpha = kk; ctx.translate(W / 2 + (1 - kk) * (i ? 200 : -200), y);
    ctx.fillStyle = col; rr(ctx, -440, -85, 880, 170, 40); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(ctx, -440, 55, 880, 30, 0); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-350, 0, 58, 0, 6.283); ctx.fill(); ctx.fillStyle = col; ctx.font = '96px Luckiest'; ctx.textAlign = 'center'; ctx.fillText(l, -350, 34);
    ctx.font = `${txt.length > 18 ? 58 : 70}px Luckiest`; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.strokeText(txt, -265, 24); ctx.fillText(txt, -265, 24); ctx.restore(); });
  if (o.A && t > t0 + 1.1) { const a = clamp((t - t0 - 1.1) / 0.3); ctx.save(); ctx.globalAlpha = a; outlined(ctx, 'SCRIVI A O B NEI COMMENTI', W / 2, 1360, '62px Luckiest', '#ffffff', 16); ctx.restore(); }
  if (t > o.tNext) { const kk = ease(clamp((t - o.tNext) / 0.2)), pul = 1 + 0.04 * Math.sin((t - o.tNext) * 9); ctx.save(); ctx.translate(W / 2, o.A ? 1590 : 1250); ctx.rotate(-0.05); ctx.scale((0.4 + 0.6 * kk) * pul, (0.4 + 0.6 * kk) * pul); outlined(ctx, o.next, 0, 0, `${o.nextFs ?? 190}px Luckiest`, '#ffd60a', 32); ctx.restore(); }
}
// effetto glitch sullo schermo: fasce spostate, separazione colori, righe
export function glitch2D(ctx, t, k) {
  if (k <= 0.01) return; const r = seeded(Math.floor(t * 24) * 7 + 1); const n = 2 + Math.floor(k * 9);
  for (let i = 0; i < n; i++) { const y = Math.floor(r() * H), h = 8 + Math.floor(r() * 90 * k), dx = Math.floor((r() - 0.5) * 140 * k); ctx.drawImage(ctx.canvas, 0, y, W, h, dx, y, W, h); }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < Math.ceil(k * 4); i++) { ctx.globalAlpha = 0.18 * k; ctx.fillStyle = r() < 0.5 ? '#ff2a9a' : '#2affff'; ctx.fillRect(0, r() * H, W, 6 + r() * 30); } ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.08 * k; ctx.fillStyle = '#000'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2); ctx.restore();
}

// ---------------------------------------------------------------- disegno di un fotogramma
function R3(ctx, t, c, tgt) {
  cam(c.pos, c.look, c.fov ?? 40, { t, shake: c.shake || 0, roll: c.roll || 0 });
  const e = EP.env(t, c); applyEnv(t, e, tgt || c.tgt || c.look);
  for (const l of [S.fxL, S.fxL2, S.lavaL, S.screenL, ...S.torchL, ...S.hallL, ...S.extraL]) if (l) l.visible = l.intensity > 0.01;   // luci spente = niente costo nello shader
  S.sky.mesh.position.set(...c.pos); updateFX(t); updatePix(t);
  render(ctx, S.scene, { exposure: EXPO * (c.exp ?? 1) });
}
export function draw(ctx, t) {
  const s = shot(t, EP.shots); EP.stage(t); const c = s.f(t, s.u, s.d); R3(ctx, t, c);
  if (t < EP.endT) { const p = EP.post ? EP.post(t) : {}; post(ctx, t, Object.assign({ vig: 0.22, flash: 0, black: 0 }, p)); glitch2D(ctx, t, p.glitch || 0); }
  EP.overlays(ctx, t);
  if (t < EP.endT) subs(ctx, t, { skip: EP.skipSub || (() => false), y: EP.subY ? EP.subY(t) : 1450 });
  EP.end(ctx, t);
}
// suoni e musica (esportati per hk_audio.py)
export const C = (t, s, v = 1, p = 0, d) => meta.cues.push({ t: +t.toFixed(3), s, v, p, ...(d ? { d } : {}) });
export const Mu = (t, m) => meta.mus.push({ t: +t.toFixed(3), m });
