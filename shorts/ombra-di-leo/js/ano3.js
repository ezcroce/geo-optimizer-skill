// L'ANOMALIA — EP. 3 «IL LIVELLO NASCOSTO» (anime fantasy 3D, 9:16, 30 fps, 90 s)
// Ingresso di un dungeon sconosciuto: ZONA NON REGISTRATA / ACCESSO RISERVATO · Leo tocca la parete, si apre una porta segreta ·
// tempio sotterraneo: statue, iscrizioni luminose · il muro dei giocatori scomparsi: LEO — STATO: CANCELLATO · «Come è possibile?» ·
// il guardiano di pietra emerge dal pavimento · Aria lo affronta e viene scaraventata via · Leo unisce velocità, artiglio e la pietra del guardiano:
// TAGLIO DELL'ANOMALIA · LIVELLO 10 · nuova funzione: ANALISI DELLE ABILITÀ (può vedere e modificare i frammenti) ·
// una porta gigante con il simbolo dell'Assimilazione si apre lentamente · una voce nel buio: «Leo... finalmente.» «Chi sei?»
// «Questa volta non permetteremo al Sistema di cancellarti.» · schermo nero: NUOVA MISSIONE DISPONIBILE / OBIETTIVO: RICORDARE CHI SEI.
import * as K from './ano_core.js';
const { pose, poseGolem, clamp, ease, lerp, W, H } = K;
export { W, H }; export const meta = K.meta;
let S, SHOTS;
const D = K.DUNGEON, T = K.TEMPLE, TW = K.T_WALL, TA = K.T_ARENA, TD = K.T_DOOR, P = Math.PI;
const TOUCH = 10.4, OPEN = 11.4, IN = 13.6, WALL = 19.6, NAME = 26.0, RUMB = 36.2, RISE = 37.6, SLAM = 42.0, ARIA_ATK = 43.6, PUNCH = 46.9, DODGE = 49.5, GATHER = 51.0,
  LEAP = 56.3, CUT = 57.2, LV10 = 58.8, ANAL = 64.6, SYMB = 68.2, DOOR = 70.4, VOICE = 72.8, BLACK = 80.6, MISS = 82.3;
const kf = (keys, t) => { let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1] || a; const u = b[0] > a[0] ? (a[5] === 'lin' ? clamp((t - a[0]) / (b[0] - a[0])) : ease(clamp((t - a[0]) / (b[0] - a[0])))) : 1;
  return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u), ry: lerp(a[4], b[4], u), mv: t > a[0] && t < b[0] && Math.hypot(b[1] - a[1], b[3] - a[3]) > 0.05 }; };
// tracce: x, y, z relativi al set corrente (dungeon fino a IN, poi tempio)
const LEO_D = [[0, -0.7, 0, 4, P], [4.4, -0.7, 0, -3.5, P], [7.0, -0.7, 0, -3.5, P], [TOUCH - 0.2, -0.4, 0, -9.7, P], [99, -0.4, 0, -9.7, P]];
const ARIA_D = [[0, 0.8, 0, 5, P], [4.6, 0.8, 0, -3.2, P], [8.4, 0.8, 0, -3.2, P], [11.0, 0.9, 0, -7.6, P], [99, 0.9, 0, -7.6, P]];
const LEO_T = [[IN, -0.6, 0, 6, P], [WALL - 0.4, -0.8, 0, -17.5, P], [WALL + 0.8, -4.4, 0, -21.4, -P / 2], [RUMB, -4.4, 0, -21.4, -P / 2], [RUMB + 0.6, -4.4, 0, -21.4, -P - 0.3],
  [RISE - 0.1, -4.4, 0, -21.4, -P - 0.3], [RISE, -1.2, 0, -35.5, P], [DODGE, -1.2, 0, -35.5, P], [DODGE + 0.45, -2.8, 0, -35.2, P + 0.15], [LEAP, -2.8, 0, -35.2, P + 0.15],
  [CUT, -0.4, 3.0, -41.4, P, 'lin'], [CUT + 0.6, 0.4, 0, -46.0, P], [99, 0.4, 0, -46.0, P]];
const ARIA_T = [[IN, 0.8, 0, 7, P], [WALL, 0.6, 0, -17.0, P], [WALL + 1.6, -4.0, 0, -23.2, -P / 2 + 0.2], [RUMB + 0.6, -4.0, 0, -23.2, -P], [RISE - 0.1, -4.0, 0, -23.2, -P], [RISE, 1.4, 0, -35.5, P],
  [ARIA_ATK - 0.2, 1.4, 0, -35.5, P], [ARIA_ATK + 0.6, 1.0, 0, -38.6, P], [PUNCH, 1.0, 0, -38.6, P - 0.2], [PUNCH + 0.7, 3.8, 0, -33.2, P - 0.4], [65.6, 3.8, 0, -33.2, P - 0.4], [68.6, 1.7, 0, -46.4, P], [99, 1.7, 0, -46.4, P]];

let NAMEBASE = null;
function buildNames() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = '#04080c'; x.fillRect(0, 0, 1024, 1024);
  x.strokeStyle = 'rgba(122,232,255,0.4)'; x.lineWidth = 6; x.strokeRect(14, 14, 996, 996);
  x.fillStyle = '#7ae8ff'; x.font = '900 46px Mont'; x.textAlign = 'center'; x.fillText('GIOCATORI SCOMPARSI', 512, 72);
  const syl = ['ka', 'ri', 'lo', 'mi', 'ne', 'to', 'sa', 'vi', 'da', 'ro', 'li', 'an', 'el', 'zu', 'mar', 'tes', 'gio', 'bru', 'fe', 'ul'];
  const r = K.seeded(77); x.font = '700 21px Mont'; x.textAlign = 'left';
  for (let col = 0; col < 4; col++) for (let row = 0; row < 36; row++) {
    if (col === 1 && row === 19) continue;                      // il posto di Leo (disegnato a parte)
    let n = ''; const k = 2 + Math.floor(r() * 2); for (let j = 0; j < k; j++) n += syl[Math.floor(r() * syl.length)];
    x.fillStyle = `rgba(122,232,255,${0.45 + r() * 0.4})`; x.fillText(n.toUpperCase() + (r() < 0.4 ? '_' + Math.floor(r() * 99) : ''), 40 + col * 246, 120 + row * 24);
    x.fillStyle = 'rgba(122,232,255,0.28)'; x.fillText('—', 196 + col * 246, 120 + row * 24);
  }
  NAMEBASE = c;
}
function drawNames(t) {
  const x = S.nameTex.userData.x; x.drawImage(NAMEBASE, 0, 0);
  const k = t > NAME ? clamp((t - NAME) / 0.6) : 0, pulse = 0.6 + 0.4 * Math.sin(t * 7);
  const X = 40 + 246, Y = 120 + 19 * 24;
  if (k > 0) { x.fillStyle = `rgba(255,40,60,${0.3 * k * pulse})`; x.fillRect(X - 12, Y - 22, 240, 30); }
  x.font = '900 21px Mont'; x.textAlign = 'left'; x.fillStyle = k > 0 ? `rgb(255,${Math.round(lerp(232, 70, k))},${Math.round(lerp(255, 90, k))})` : 'rgba(122,232,255,0.8)'; x.fillText('LEO', X, Y);
  x.fillStyle = k > 0 ? '#ff5a6a' : 'rgba(122,232,255,0.5)'; x.fillText(k > 0 ? 'CANCELLATO' : '—', X + 70, Y);
  S.nameTex.needsUpdate = true;
}

function stage(t) {
  const dun = t < IN;
  // ---------------- Leo
  const mo = K.mouth(t, 'leo'); let lp;
  if (dun) {
    const L = kf(LEO_D, t); lp = { x: D[0] + L.x, z: D[2] + L.z, ry: L.ry, t, expr: 'calm', mouth: mo };
    if (L.mv) lp.walk = t * 6.5;
    if (t > 6.8 && t < TOUCH) { lp.expr = 'focus'; lp.head = [-0.15, 0, 0]; }
    if (t >= TOUCH) { const u = clamp((t - TOUCH) / 0.5); lp.aR = [1.3 * u, 0, 0.2, 0.3]; lp.expr = t > OPEN ? 'shock' : 'focus'; lp.glow = t > OPEN - 0.6 ? clamp((t - OPEN + 0.6) / 0.4) : 0; if (t > OPEN + 0.8) lp.aR = [0.2, 0, 0.25, 0.3]; }
  } else {
    const L = kf(LEO_T, t); lp = { x: T[0] + L.x, y: L.y, z: T[2] + L.z, ry: L.ry, t, expr: 'calm', mouth: mo };
    if (L.mv && t < RISE) lp.walk = t * 6.5;
    if (t < WALL) { lp.head = [-0.3, Math.sin(t * 0.8) * 0.5, 0]; lp.expr = 'calm'; }
    if (t >= WALL + 0.8 && t < RUMB) { lp.head = [-0.15, 0, 0]; lp.expr = t < NAME ? 'focus' : t < 31.5 ? 'shock' : 'determined'; lp.lookY = 0.2; if (t > NAME + 0.4 && t < 30) lp.aR = [1.2, 0, 0.15, 0.2]; }
    if (t >= RUMB && t < RISE) { lp.expr = 'shock'; lp.head = [0, 0.4, 0]; }
    const guard = { aR: [1.0, 0.3, 0.25, 0.9], aL: [0.7, -0.3, 0.25, 1.4], lL: [0.35, 0.15, 0.3], lR: [-0.25, 0.15, 0.25], crouch: 0.3 };
    if (t >= RISE && t < DODGE) Object.assign(lp, guard, { expr: t > 48.4 ? 'shock' : 'determined', head: [-0.45, 0, 0], lookY: 0.6 });
    if (t >= 48.4 && t < DODGE) { lp.head = [-0.1, 0.6, 0]; lp.lookY = 0; }
    if (t >= DODGE && t < GATHER) { const u = clamp((t - DODGE) / 0.45); Object.assign(lp, { y: Math.sin(u * P) * 0.5, roll: -Math.sin(u * P) * 0.6, crouch: 0.6, expr: 'angry', aR: [0.6, 0, 0.8, 0.3] }); if (u >= 1) Object.assign(lp, guard, { roll: 0, y: 0, expr: 'angry' }); }
    if (t >= GATHER && t < LEAP) { const u = clamp((t - GATHER) / 1.5); Object.assign(lp, guard, { crouch: 0.5, aR: [1.4, 0.2, 0.3, 0.5], aL: [0.9 + 0.3 * u, 0, 0.4, 1.0], expr: t > 55.8 ? 'angry' : 'focus', head: [-0.3, 0, 0], mouth: Math.max(mo, t > 55.9 ? 0.4 : 0) }); }
    if (t >= LEAP && t < CUT + 0.6) { const u = clamp((t - LEAP) / (CUT - LEAP)); Object.assign(lp, { aR: [lerp(2.8, 0.6, clamp((t - CUT + 0.15) / 0.3)), 0, 0.1, 0.1], aL: [1.2, 0, 0.5, 0.8], lL: [1.2, 0, 1.5], lR: [0.3, 0, 1.2], expr: 'angry', mouth: Math.max(mo, 0.5) }); lp.y += Math.sin(u * P) * 1.6; }
    if (t >= CUT + 0.6 && t < 66) { const u = clamp((t - CUT - 0.6) / 0.6); Object.assign(lp, { crouch: 0.8 - 0.5 * u, aR: [0.5, 0, 1.2 - 0.6 * u, 0.1], aL: [0.4, 0, 0.5, 0.6], lL: [0.9, 0.2, 1.1], lR: [-0.7, 0.2, 0.9], expr: t > LV10 + 1 ? 'calm' : 'determined' });
      if (t > 61.5) Object.assign(lp, { crouch: 0, lL: [0, 0, 0], lR: [0, 0, 0], aR: [0.3, 0, 0.25, 0.4], aL: [1.1, 0, 0.15, 1.5], head: [0.35, 0.15, 0], lookY: 0.4, expr: 'focus' }); }
    if (t >= 66) Object.assign(lp, { aR: [0.3, 0, 0.25, 0.4], aL: t < 69.4 ? [1.1, 0, 0.15, 1.5] : [0.2, 0, 0.2, 0.3], head: t < 69.4 ? [0.35, 0.15, 0] : [-0.15, 0, 0], lookY: t < 69.4 ? 0.4 : 0, expr: t < 69.4 ? 'focus' : t < 72.8 ? 'shock' : t < 75.6 ? 'worry' : 'determined' });
    lp.glow = (t >= GATHER && t < LV10 + 2) ? clamp((t - GATHER) / 0.4) * clamp((LV10 + 2 - t) / 1) : (t >= 61.5 && t < 69.4 ? 0.7 : 0);
  }
  pose(S.leo, lp);
  S.eyeGlow.material.opacity = (lp.glow || 0) * 0.45;
  S.leoSword.visible = true;
  const bk = t >= 54.2 && t < LV10 + 1.5 ? clamp((t - 54.2) / 0.6) * clamp((LV10 + 1.5 - t) / 0.6) : 0;
  S.blade.visible = bk > 0.02; S.blade.scale.set(1.15, Math.max(0.01, bk) * 1.2, 1.15); S.blade.userData.hal.material.opacity = 0.45 + 0.2 * Math.sin(t * 20); S.blade.userData.hal.material.color.set(t > 55.2 ? '#ffd24a' : '#2a9aff');
  const hg = !dun && ((t >= GATHER && t < LEAP) || (t >= 61.5 && t < 69.4)) ? 1 : (dun && t > TOUCH && t < OPEN + 1.5 ? 1 : 0);
  S.handGlow.forEach((sp, k) => { sp.visible = hg > 0 && (k === 0 || dun || t < LEAP); sp.material.opacity = 0.7 + 0.3 * Math.sin(t * 7); sp.material.color.set(k === 1 && !dun && t > 53.5 && t < LEAP ? '#ffcc55' : '#4ab8ff'); sp.scale.setScalar(dun ? 0.6 : 0.45); });
  // ---------------- Aria
  const am = K.mouth(t, 'aria'); let ap;
  if (dun) { const A = kf(ARIA_D, t); ap = { x: D[0] + A.x, z: D[2] + A.z, ry: A.ry, t, expr: 'calm', mouth: am, cape: 1 }; if (A.mv) ap.walk = t * 6.5; if (t > 4.6 && t < 7) ap.head = [-0.3, 0.3, 0]; if (t > OPEN) ap.expr = 'shock'; }
  else {
    const A = kf(ARIA_T, t); ap = { x: T[0] + A.x, z: T[2] + A.z, ry: A.ry, t, expr: 'calm', mouth: am, cape: 1 }; if (A.mv && (t < RISE || t > 65)) ap.walk = t * 6.5;
    if (t < WALL) ap.head = [-0.35, -Math.sin(t * 0.7) * 0.5, 0];
    if (t >= WALL + 1.6 && t < RUMB) { ap.expr = t < 22.8 ? 'focus' : t < 29.6 ? 'worry' : 'shock'; ap.head = [-0.1, t > 29.6 ? 0.6 : 0, 0]; }
    const sw = { aR: [1.0, 0.3, 0.25, 0.9], aL: [0.7, -0.3, 0.25, 1.4], lL: [0.35, 0.15, 0.3], lR: [-0.25, 0.15, 0.25], crouch: 0.3 };
    if (t >= RISE && t < ARIA_ATK) Object.assign(ap, sw, { expr: 'determined', head: [-0.45, 0, 0] });
    if (t >= ARIA_ATK - 0.2 && t < PUNCH) { const s2 = Math.sin((t - ARIA_ATK) * 5); Object.assign(ap, sw, { aR: [1.8 + s2 * 0.9, 0.2, 0.3 + 0.3 * s2, 0.3], lean: 0.2, expr: 'angry' }); if (t < ARIA_ATK + 0.6) { ap.walk = t * 13; ap.run = 1; } }
    if (t >= PUNCH && t < 65.6) { const u = clamp((t - PUNCH) / 0.7); Object.assign(ap, { y: Math.sin(u * P) * 1.2, pitch: -u * 1.45, expr: 'pain', aR: [0.3, 0, 1.2, 0.2], aL: [0.3, 0, 1.2, 0.2], lL: [0.5, 0.2, 0.5], lR: [0.2, 0.2, 0.3] }); if (u >= 1) { ap.y = 0.18; ap.pitch = -1.45; } if (t > 62) ap.expr = 'worry'; }
    if (t >= 63.8 && t < 65.6) { const u = clamp((t - 63.8) / 1.6); ap.pitch = lerp(-1.45, 0, ease(u)); ap.y = lerp(0.18, 0, u); ap.crouch = Math.sin(u * P) * 0.8; }
    if (t >= 65.6) Object.assign(ap, { pitch: 0, expr: t < 69.5 ? 'worry' : t < 72.8 ? 'determined' : 'shock', aR: [0.3, 0, 0.25, 0.3], head: t > 69.5 ? [-0.2, 0, 0] : [0, 0.4, 0] });
  }
  pose(S.aria, ap);
  S.ariaSword.visible = true;
  // ---------------- guardiano
  const gp = { visible: !dun && t >= RISE - 0.4, x: TA[0], z: TA[2], ry: 0, t, rise: clamp((t - RISE) / 3.2), rune: 1, look: 0.15 };
  if (t >= SLAM - 0.6 && t < SLAM + 1.0) gp.slamL = clamp((t - SLAM + 0.6) / 1.6);
  if (t >= 44.8 && t < 45.6) gp.stagger = Math.sin(clamp((t - 44.8) / 0.8) * P) * 0.5;
  if (t >= PUNCH - 0.8 && t < PUNCH + 0.6) { gp.punch = Math.sin(clamp((t - PUNCH + 0.8) / 1.4) * P); gp.twist = 0.35 * gp.punch; }
  if (t >= DODGE - 0.6 && t < DODGE + 1.0) { gp.slamR = clamp((t - DODGE + 0.6) / 1.6); gp.twist = -0.3; }
  if (t >= GATHER && t < CUT) { gp.headY = -0.2; gp.look = 0.3; gp.slamL = t > 54.4 && t < 56.0 ? clamp((t - 54.4) / 1.6) * 0.6 : 0; }
  if (t >= CUT) { const u = clamp((t - CUT) / 2.6); gp.stagger = Math.min(1, u * 3); gp.dead = clamp((t - CUT - 0.8) / 2.0); gp.rune = clamp(1 - (t - CUT) / 1.4); }
  poseGolem(S.golem, gp);
  // ---------------- Kael (nel buio oltre la porta)
  if (!dun && t >= VOICE - 0.4 && t < BLACK) pose(S.kael, { x: TD[0], z: TD[2] - 2.4 + clamp((t - 77.4) / 2.4) * 1.2, ry: 0, t, expr: 'calm', mouth: K.mouth(t, 'kael'), aR: [0.1, 0, 0.15, 0.2], aL: [0.1, 0, 0.15, 0.2], cape: 1, walk: t > 77.4 && t < 79.8 ? t * 4 : null });
  S.kaelGlow.material.opacity = 0.8 + 0.2 * Math.sin(t * 3);
  // ---------------- porta del dungeon, porta gigante, muro dei nomi
  const op = ease(clamp((t - OPEN) / 2.0)); S.dDoor.forEach(m => { m.position.x = m.userData.x0 + m.userData.s * op * 2.8; m.material.emissiveIntensity = t > TOUCH ? clamp((t - TOUCH) / 0.8) * 1.6 : 0; });
  S.dDark.visible = op > 0.01;
  const symK = t >= SYMB ? clamp((t - SYMB) / 1.2) : 0, dop = ease(clamp((t - DOOR) / 4.8));
  S.bigDoor.forEach((g, k) => { const s = k === 0 ? -1 : 1; g.rotation.y = s * dop * 1.35; g.userData.sym.material.opacity = symK * (0.85 + 0.15 * Math.sin(t * 4)); g.userData.sym.material.color.set(t > DOOR ? '#ffd890' : '#5ad8ff'); });
  S.doorDark.visible = dop > 0.01; S.doorDark.position.z = TD[2] - 6; S.doorRay.material.opacity = 0.22 * symK;
  if (!dun && t > WALL - 1 && t < RISE) drawNames(t);
  S.inscrK = dun ? 0 : 0.9;
  // ---------------- luci
  if (dun) { K.light('magic', [D[0], 3.2, D[2] - 9.6], t > TOUCH ? 10 * clamp((t - TOUCH) / 0.8) : 0); K.light('fire', [D[0], 4, D[2] - 9.0], 8); }
  else {
    K.light('temple', [T[0], 7, S.leo.root.position.z - 4], 16); K.light('temple2', [T[0], 7, S.leo.root.position.z + 8], 10);
    if (t > WALL && t < RISE) K.light('magic2', [TW[0] + 1.6, 4, TW[2]], 6, '#7ae8ff');
    if (t > NAME && t < RISE) K.light('red', [TW[0] + 1.0, 4.6, TW[2] + 0.6], 5 * clamp((t - NAME) / 0.6));
    if (t >= RISE && t < CUT + 1) K.light('red', [TA[0], 4, TA[2] + 1.5], 10 * gp.rise * gp.rune);
    K.light('magic', K.partPos(S.leo.hand.R, [0, 0.6, 1.0]), bk * 3 + hg * 1.2);
    if (t >= VOICE - 0.4) K.light('magic2', [TD[0] + 0.8, 3.4, TD[2] - 5.0], 6 * clamp((t - VOICE + 0.4) / 1.2), '#ffb860');
    if (t >= SYMB) K.light('gold', [TD[0], 5, TD[2] + 3], 22 * symK * (t > VOICE + 0.6 && (t < 75.6 || t > 77.1) ? 0.15 : 1));
  }
}

// ---------------------------------------------------------------- inquadrature
function mkShots() {
  const hd = (A, dy = 0) => K.headOf(A, dy); const dz = (x, y, z) => [D[0] + x, y, D[2] + z]; const tz = (x, y, z) => [T[0] + x, y, T[2] + z];
  const gh = () => K.partPos(S.golem.head);
  return [
    [0, (t, u) => ({ pos: dz(2.6 - u * 1.2, 1.0 + u * 2.2, 9.0 - u * 2), look: dz(0, 4.6, -10.8), fov: 50, tgt: dz(0, 0, -6) })],
    [4.7, (t, u) => Object.assign(K.CU(S.aria, { d: 1.4, ang: 0.3 }), { tgt: dz(0, 0, -6) })],
    [6.8, (t, u) => Object.assign(K.CU(S.leo, { d: 1.35 - u * 0.15, ang: -0.25 }), { tgt: dz(0, 0, -6) })],
    [TOUCH - 0.3, (t, u) => ({ pos: dz(3.0, 1.5, -6.4), look: dz(-0.6, 1.7, -10.4), fov: 44, tgt: dz(0, 0, -6) })],
    [OPEN + 0.6, (t, u) => ({ pos: dz(0.3, 1.2, -2.0 + u), look: dz(0, 3.2, -11), fov: 48, tgt: dz(0, 0, -6) })],
    // tempio
    [IN, (t, u) => ({ pos: tz(1.4, 1.2 + u * 0.6, 7.2 - u * 3), look: tz(0, 3.0, -12), fov: 50, tgt: tz(0, 0, -6) })],
    [16.4, (t, u) => ({ pos: tz(4.0, 3.2, -4.0 - u * 3), look: tz(-0.2, 1.3, -10 - u * 4), fov: 46, tgt: tz(0, 0, -12) })],
    [WALL, (t, u) => ({ pos: tz(-1.2, 1.7, -18.6), look: tz(-7.0, 4.0 + u * 0.6, -22), fov: 48, tgt: tz(0, 0, -20) })],
    [22.6, (t, u) => Object.assign(K.CU(S.aria, { d: 1.35, ang: 0.35 }), { tgt: tz(0, 0, -20) })],
    [25.2, (t, u) => ({ pos: tz(-3.6, 4.0, -22.6), look: tz(-7.4, 4.4, -20.8), fov: K.zoom(u, 44, 18, 0.9), tgt: tz(0, 0, -20) })],
    [29.8, (t, u) => Object.assign(K.CU(S.aria, { d: 1.3, ang: -0.4 }), { tgt: tz(0, 0, -20) })],
    [31.4, (t, u) => Object.assign(K.CU(S.leo, { d: 1.35 - u * 0.2, ang: 0.4 }), { tgt: tz(0, 0, -20) })],
    [RUMB, (t, u) => ({ pos: tz(-2.0, 1.4, -18.0), look: tz(-4.2, 1.5, -22), fov: 46, tgt: tz(0, 0, -20), shake: 0.12 })],
    [RISE, (t, u) => ({ pos: tz(0.6, 0.9, -31.0 + u * 0.8), look: tz(0, 3.4 + u * 2.2, -42), fov: 52, tgt: tz(0, 0, -40), shake: 0.25 })],
    [40.6, (t, u) => { const g = gh(); return { pos: [g[0] + 2.0, g[1] - 1.8, g[2] + 5.4], look: g, fov: 44, tgt: tz(0, 0, -40) }; }],
    [SLAM - 0.4, (t, u) => ({ pos: tz(-4.0, 1.4, -30.6), look: tz(0.6, 2.4, -39), fov: 50, tgt: tz(0, 0, -40), shake: t > SLAM + 0.6 && t < SLAM + 1.2 ? 0.5 : 0 })],
    [43.3, (t, u) => Object.assign(K.CU(S.aria, { d: 1.5, ang: -0.5 }), { tgt: tz(0, 0, -40) })],
    [44.4, (t, u) => ({ pos: tz(4.6, 1.0, -34.4), look: tz(0.8, 2.0, -39.4), fov: 50, tgt: tz(0, 0, -40), shake: t > 44.8 && t < 45.3 ? 0.2 : 0 })],
    [PUNCH - 0.7, (t, u) => ({ pos: tz(-1.6, 1.9, -30.2), look: K.headOf(S.aria, -0.3), fov: 56, tgt: tz(0, 0, -40), shake: t > PUNCH && t < PUNCH + 0.5 ? 0.5 : 0 })],
    [48.4, (t, u) => Object.assign(K.CU(S.leo, { d: 1.3, ang: 0.6 }), { tgt: tz(0, 0, -40) })],
    [DODGE - 0.3, (t, u) => ({ pos: tz(-5.0, 1.0, -30.6), look: K.headOf(S.leo, -0.2), fov: 54, tgt: tz(0, 0, -40), shake: t > DODGE + 0.3 && t < DODGE + 0.9 ? 0.45 : 0 })],
    [GATHER, (t, u) => Object.assign(K.MS(S.leo, { d: 2.6 - u * 0.5, ang: 0.35, ly: 0.35 }), { tgt: tz(0, 0, -40) })],
    [53.6, (t, u) => { const h = K.partPos(S.leo.hand.R); return { pos: [h[0] + 1.0, h[1] + 0.5, h[2] - 1.4], look: [h[0], h[1] + 0.5, h[2] - 0.2], fov: 42, tgt: tz(0, 0, -40) }; }],
    [55.8, (t, u) => Object.assign(K.CU(S.leo, { d: 1.15, ly: 0.04 }), { tgt: tz(0, 0, -40) })],
    [LEAP, (t, u) => { const l = hd(S.leo, -0.3), g = gh(); return { pos: tz(-5.6, 0.9, -34.0), look: [lerp(l[0], g[0], 0.4), lerp(l[1], g[1], 0.4), lerp(l[2], g[2], 0.4)], fov: 56, tgt: tz(0, 0, -40), shake: t > CUT ? 0.5 : 0.1 }; }],
    [CUT + 0.5, (t, u) => { const l = hd(S.leo, -0.5); return { pos: tz(lerp(2.6, 3.4, u), lerp(1.0, 1.6, u), lerp(-49.6, -50.4, u)), look: [lerp(l[0], T[0], 0.3), l[1] + 0.9, l[2] + 0.5], fov: 52, tgt: tz(0, 0, -44), shake: 0.2 * (1 - u) }; }],
    [LV10 + 2.6, (t, u) => { const l = hd(S.leo, -0.45); return Object.assign(K.ORB(l, 3.0, S.leo.root.rotation.y - 0.5 + u * 0.8, 0.4, { fov: 42, ly: 0.75 }), { tgt: tz(0, 0, -44) }); }],
    [ANAL, (t, u) => { const h = K.partPos(S.leo.hand.L); return { pos: [h[0] - 0.4, h[1] + 0.25, h[2] - 1.1], look: [h[0], h[1] + 0.1, h[2]], fov: 40, tgt: tz(0, 0, -44) }; }],
    [66.6, (t, u) => Object.assign(K.CU(S.leo, { d: 1.35, ang: -0.2, ly: 0.05 }), { tgt: tz(0, 0, -44) })],
    [SYMB + 1.2, (t, u) => Object.assign(K.CU(S.aria, { d: 1.4, ang: 0.3 }), { tgt: tz(0, 0, -44) })],
    [DOOR + 0.8, (t, u) => ({ pos: tz(1.0 - u * 0.4, 1.5, -40.5 - u * 1.5), look: tz(0, 5.2, -60), fov: 50, tgt: tz(0, 0, -52) })],
    [VOICE + 1.0, (t, u) => { const k = hd(S.kael); return { pos: [k[0] + 0.3, k[1] - 0.1, k[2] + 4.0 - u * 1.2], look: [k[0], k[1] - 0.2, k[2]], fov: 40, tgt: tz(0, 0, -56) }; }],
    [75.6, (t, u) => Object.assign(K.CU(S.leo, { d: 1.3, ang: 0.15 }), { tgt: tz(0, 0, -50) })],
    [77.1, (t, u) => Object.assign(K.CU(S.kael, { d: 2.0 - u * 0.3, up: 0.18, ly: -0.12, fov: 34 }), { tgt: tz(0, 0, -56) })],
    [BLACK, (t, u) => ({ pos: tz(0, 2, -50), look: tz(0, 2, -60), fov: 40, tgt: tz(0, 0, -56) })],
  ];
}
const EK = [[0, 'dusk'], [IN - 0.01, 'dusk'], [IN, 'temple'], [NAME, 'temple'], [NAME + 0.6, 'templeRed'], [RUMB, 'templeRed'], [RISE + 1, 'templeRed'], [CUT, 'templeRed'], [CUT + 1.5, 'temple'], [SYMB, 'temple'], [SYMB + 2, 'gold'], [99, 'gold']];

function overlays(ctx, t) {
  if (t < 3.4) K.badge(ctx, t + (t < 0.45 ? 0 : 0), 3, 'IL LIVELLO NASCOSTO', 3.4);
  K.sysWindow(ctx, t, 0.45, 4.6, { style: 'red', title: 'ZONA NON REGISTRATA', lines: [{ t: 'ACCESSO RISERVATO', c: '#ff5a6a', fs: 66 }], y: 300, w: 880, glitch: t < 1.0 ? 0.8 : 0.1 });
  const hp = t < SLAM + 0.7 ? 1 : t < DODGE + 0.6 ? 0.86 : 0.62; const lv = t < LV10 ? 5 : 10;
  if (t > 5 && t < VOICE && !(t > 13.4 && t < 14.4)) K.hud(ctx, t, { lv, cls: lv >= 10 ? 'CLASSE: ERRORE · ANALISI' : 'CLASSE: ERRORE · TECNICHE: 1', clsCol: '#ff6a7a', hp, mp: t > LEAP && t < LV10 ? 0.1 : 0.8, lvCol: t > LV10 && t < LV10 + 2 ? '#ffffff' : undefined });
  if (t > OPEN && t < OPEN + 2) K.notif(ctx, t, OPEN, OPEN + 2, 'ACCESSO CONCESSO: ???', { y: 250, icon: '?' });
  if (t > NAME + 0.7 && t < 29.6) K.sysWindow(ctx, t, NAME + 0.7, 29.6, { style: 'red', title: 'REGISTRO', rows: [{ k: 'NOME', v: 'LEO' }, { k: 'STATO', v: 'CANCELLATO', vcol: '#ff3a4a' }], y: 260, w: 840, typed: 0.4 });
  K.sysWindow(ctx, t, 37.7, 40.5, { style: 'red', title: 'INTRUSIONE RILEVATA', lines: [{ t: 'GUARDIANO ATTIVATO', c: '#ff5a6a', fs: 64 }], y: 260, w: 880, glitch: 0.2 });
  if (t > 40.6 && t < SLAM - 0.4) K.tag3(ctx, S.golem, 'GUARDIANO DEL TEMPIO · LV 25', { col: '#ff5a6a', dy: -0.3 });
  if (t > PUNCH + 0.5 && t < PUNCH + 2.2) K.tag3(ctx, S.aria, 'ARIA · HP 19%', { col: '#ff5a6a', dy: 0.1 });
  if (t > 53.8 && t < LEAP) K.notif(ctx, t, 53.8, LEAP, 'VELOCITÀ + ARTIGLIO + PIETRA', { y: 250, icon: '+' });
  K.bigText(ctx, t, LV10, LV10 + 1.8, [{ t: 'LIVELLO', fs: 90, c: '#bff0ff' }, { t: '10', fs: 230, c: '#5ad8ff' }], { y: 640 });
  K.sysWindow(ctx, t, LV10 + 1.8, ANAL - 0.1, { title: 'LIVELLO 10 RAGGIUNTO', lines: [{ t: 'NUOVA FUNZIONE SBLOCCATA', fs: 44, c: '#bff0ff' }, { t: 'ANALISI', fs: 92, c: '#5ad8ff' }, { t: 'DELLE ABILITÀ', fs: 66, c: '#5ad8ff' }], y: 250, w: 900, lh: 92, typed: 0.35 });
  const up = t > 67.6; K.sysWindow(ctx, t, ANAL, SYMB + 1.0, { title: 'ANALISI DELLE ABILITÀ', rows: [{ k: 'VELOCITÀ', v: up ? 'GRADO B' : 'GRADO C', vcol: up ? '#7affb0' : undefined, fs: 46 }, { k: 'ARTIGLIO D\u2019OMBRA', v: 'GRADO C', fs: 46 }, { k: 'PELLE DI PIETRA', v: 'NUOVO', vcol: '#ffd24a', fs: 46 }, { k: 'FRAMMENTO ???', v: 'BLOCCATO', vcol: '#ff6a7a', fs: 46 }], y: 250, w: 920, lh: 72, typed: 0.3 });
  if (t > 67.4 && t < 68.4) K.notif(ctx, t, 67.4, 68.4, 'FRAMMENTO MODIFICATO', { y: 1040, icon: '+' });
  // schermo nero finale
  if (t >= BLACK) {
    ctx.fillStyle = '#000'; ctx.globalAlpha = clamp((t - BLACK) / 0.5); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    K.sysWindow(ctx, t, MISS, 99, { title: 'NUOVA MISSIONE DISPONIBILE', lines: [{ t: 'OBIETTIVO:', fs: 44, c: '#bff0ff' }, { t: 'RICORDARE', fs: 100, c: '#5ad8ff' }, { t: 'CHI SEI', fs: 100, c: '#5ad8ff' }], y: 560, w: 920, lh: 104, typed: 0.6 });
    if (t > 86.4) { const k = ease(clamp((t - 86.4) / 0.5)); ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.font = '900 40px Mont'; ctx.fillStyle = '#5ad8ff'; ctx.fillText('FINE EPISODIO', W / 2, 1260); ctx.font = '70px Bebas'; ctx.fillStyle = '#ffffff'; ctx.fillText("L'ANOMALIA CONTINUA...", W / 2, 1350); ctx.restore(); }
  }
}
function end() {}
function post(t) {
  const o = { vig: 0.45 };
  if (t < 0.2) o.black = 1 - t / 0.2;
  if (t > 0.45 && t < 1.1) o.glitch = 0.5;
  if (t > OPEN && t < OPEN + 0.3) o.flash = (OPEN + 0.3 - t) * 1.6, o.flashCol = '#5ab8ff';
  if (t > IN - 0.3 && t < IN) o.black = (t - IN + 0.3) / 0.3; if (t > IN && t < IN + 0.4) o.black = 1 - (t - IN) / 0.4;
  if (t > NAME && t < NAME + 0.5) o.glitch = 0.4;
  if (t > 37.6 && t < 38.3) o.glitch = 0.4;
  if (t > SLAM + 0.6 && t < SLAM + 0.7) o.impact = 1;
  if (t > PUNCH && t < PUNCH + 0.1) o.impact = 1; if (t > PUNCH && t < PUNCH + 0.4) o.tint = 'rgba(255,0,30,0.2)';
  if (t > DODGE + 0.3 && t < DODGE + 0.4) o.impact = 1;
  if (t > LEAP && t < CUT) { o.speed = 1; o.speedCol = '255,230,160'; }
  if (t > CUT && t < CUT + 0.1) o.impact = 1; if (t > CUT + 0.1 && t < CUT + 0.6) o.flash = (CUT + 0.6 - t) * 1.8, o.flashCol = '#fff0c0';
  if (t > LV10 && t < LV10 + 0.3) o.flash = (LV10 + 0.3 - t) * 1.2, o.flashCol = '#8ad8ff';
  if (t > VOICE && t < VOICE + 0.4) o.glitch = 0.15;
  if (t > BLACK - 0.5 && t < BLACK) o.black = (t - BLACK + 0.5) / 0.5;
  return o;
}
function fx() {
  const B = K.burst;
  B(TOUCH + 0.1, [D[0] - 0.4, 1.8, D[2] - 10.4], { n: 60, col: ['#5ad8ff', '#e8fbff'], spd: 3, size: 0.06, life: 1.2, ring: true, ringR: 3, ringY: 1.8, glow: 1, gs: 4 });
  B(OPEN, [D[0], 3.5, D[2] - 10.5], { n: 120, col: ['#8a8a80', '#5ad8ff', '#c8c8c0'], spd: 4, size: 0.12, life: 1.6, grav: 3, ring: false, glow: 0.4, gs: 3 });
  for (let i = 0; i < 4; i++) B(RISE + i * 0.7, [TA[0], 0.4, TA[2]], { n: 70, col: ['#6a6a74', '#3a3a44', '#ff3a4a'], spd: 5, size: 0.3, life: 1.6, grav: 5, ring: true, ringR: 7, ringY: 0.05, glow: 0, gs: 3 });
  B(SLAM + 0.6, [TA[0] + 2.4, 0.3, TA[2] + 3.4], { n: 90, col: ['#8a8a94', '#3a3a44', '#ffffff'], spd: 7, size: 0.22, life: 1.2, grav: 8, ring: true, ringR: 6, ringY: 0.05, glow: 0, gs: 3 });
  [44.9, 45.6, 46.2].forEach((t0, k) => { K.slash(t0, [TA[0] + 1.0, 1.4, TA[2] + 3.0], [0.2, P, k % 2 ? 2.2 : 0.7], { col: '#e8f0ff', r: 1.4 }); B(t0 + 0.05, [TA[0] + 1.0, 1.2, TA[2] + 3.2], { n: 30, col: ['#ffffff', '#ffd890', '#8a8a94'], spd: 6, size: 0.07, life: 0.5, ring: false, glow: 1, gs: 3 }); });
  B(PUNCH, [TA[0] + 1.0, 1.4, TA[2] + 3.4], { n: 80, col: ['#ff3a4a', '#ffffff', '#8a8a94'], spd: 9, size: 0.1, life: 0.6, ring: true, ringR: 4, ringY: 1.4, glow: 1.2, gs: 5 });
  B(DODGE + 0.35, [TA[0] - 1.6, 0.3, TA[2] + 6.0], { n: 100, col: ['#8a8a94', '#3a3a44', '#ffffff'], spd: 8, size: 0.24, life: 1.3, grav: 8, ring: true, ringR: 7, ringY: 0.05, glow: 0, gs: 3 });
  for (let i = 0; i < 12; i++) { const a = i * 0.9; B(GATHER + 0.3 + i * 0.35, [T[0] - 2.8 + Math.cos(a) * 1.2, 1.2 + (i % 3) * 0.3, T[2] - 35.2 + Math.sin(a) * 1.2], { n: 10, col: i % 3 === 0 ? ['#ffcc55', '#fff0c0'] : i % 3 === 1 ? ['#b46aff', '#e0c0ff'] : ['#4ab8ff', '#e8fbff'], spd: 0.6, size: 0.07, life: 0.8, grav: -0.3, ring: false, glow: 0.9, gs: 3 }); }
  B(54.2, [T[0] - 2.8, 1.6, T[2] - 35.6], { n: 90, col: ['#ffcc55', '#4ab8ff', '#ffffff'], spd: 4, size: 0.08, life: 1.0, ring: true, ringR: 4, ringY: 0.05, glow: 1.6, gs: 5 });
  for (let i = 0; i < 6; i++) { const u = i / 5; B(LEAP + u * 0.9, [T[0] + lerp(-2.8, -0.4, u), 1.2 + Math.sin(u * P) * 2.6, T[2] + lerp(-35.2, -41.4, u)], { n: 16, col: ['#ffcc55', '#e8fbff'], spd: 1.2, size: 0.09, life: 0.6, grav: 0, ring: false, glow: 1.2, gs: 4 }); }
  K.slash(CUT - 0.12, [TA[0], 3.6, TA[2] + 0.6], [0, 0, -0.6], { col: '#ffd890', r: 3.6, life: 0.5 });
  K.slash(CUT - 0.02, [TA[0], 3.2, TA[2] + 0.8], [0, 0, 2.4], { col: '#5ad8ff', r: 3.0, life: 0.45 });
  B(CUT, [TA[0], 3.6, TA[2] + 0.8], { n: 220, col: ['#ffd890', '#ffffff', '#5ad8ff', '#ff3a4a'], spd: 13, size: 0.12, life: 1.2, ring: true, ringR: 9, ringY: 0.05, glow: 2, gs: 8 });
  for (let i = 0; i < 4; i++) B(CUT + 1.0 + i * 0.5, [TA[0] + (i - 1.5), 1.5 + i * 0.4, TA[2]], { n: 60, col: ['#6a6a74', '#3a3a44', '#8a8a94'], spd: 4, size: 0.3, life: 1.6, grav: 7, ring: false, glow: 0, gs: 3 });
  for (let i = 0; i < 6; i++) B(CUT + 1.4 + i * 0.35, [TA[0] + Math.sin(i) * 1.5, 2.0, TA[2] + Math.cos(i)], { n: 20, col: ['#4ab8ff', '#e8fbff', '#ffcc55'], spd: 1.2, size: 0.07, life: 1.0, grav: -0.8, ring: false, glow: 1, gs: 3 });
  B(LV10, [T[0] + 0.4, 0.2, T[2] - 46], { n: 80, col: ['#4ab8ff', '#e8fbff'], spd: 2.5, shape: 'up', rad: 1.4, size: 0.06, life: 2.0, grav: 0, ring: true, ringR: 5, ringY: 0.05, glow: 1.4, gs: 5 });
  B(SYMB, [TD[0], 7, TD[2] + 0.8], { n: 100, col: ['#5ad8ff', '#ffffff'], spd: 4, size: 0.08, life: 1.4, ring: false, glow: 1.2, gs: 5 });
  B(DOOR + 0.2, [TD[0], 0.5, TD[2] + 0.5], { n: 120, col: ['#8a8a94', '#ffd890'], spd: 2.5, size: 0.2, life: 2.6, grav: -0.2, ring: true, ringR: 6, ringY: 0.05, glow: 0.3, gs: 3 });
}
function cues() {
  const C = K.C, Mu = K.Mu;
  Mu(0, 'tension_soft'); Mu(OPEN, 'wonder'); Mu(NAME, 'silence'); Mu(NAME + 0.4, 'tension'); Mu(RUMB, 'silence'); Mu(RISE, 'boss'); Mu(PUNCH + 0.5, 'silence'); Mu(48.6, 'tension'); Mu(54.2, 'boss'); Mu(CUT + 0.2, 'silence'); Mu(LV10, 'hope');
  Mu(SYMB, 'wonder'); Mu(VOICE, 'tension_soft'); Mu(BLACK, 'silence'); Mu(MISS, 'tag');
  C(0, 'wind', 0.35, 0, IN); C(0.45, 'err_big', 0.6); C(0.5, 'glitch', 0.5); C(0.6, 'alarm', 0.3, 0, 1.4); C(TOUCH, 'hum', 0.5, 0, 2); C(TOUCH + 0.1, 'spell', 0.5); C(OPEN, 'door_big', 0.9); C(OPEN + 0.1, 'magic_gold', 0.5);
  C(IN, 'void', 0.3, 0, RISE - IN); C(IN + 0.2, 'sparkle', 0.3, 0, 3); C(WALL + 0.8, 'hum', 0.25, 0, 6); C(NAME, 'err_big', 0.7); C(NAME + 0.05, 'glitch', 0.5); C(NAME + 0.7, 'ui_open', 0.5);
  C(RUMB, 'rumble', 0.7, 0, 1.6); C(RUMB + 0.2, 'quake', 0.6, 0, 3); C(37.6, 'alarm', 0.5, 0, 2.6); C(37.65, 'err', 0.6); C(RISE + 0.5, 'thud_big', 0.7); C(40.4, 'roar', 0.9); C(40.6, 'eye', 0.5);
  C(SLAM - 0.4, 'whoosh_big', 0.5); C(SLAM + 0.6, 'impact', 1.0); C(SLAM + 0.62, 'thud_big', 0.9); C(ARIA_ATK, 'steps_run', 0.4, 0, 0.7);
  [44.9, 45.6, 46.2].forEach(t0 => { C(t0, 'sword', 0.6, 0.3); C(t0 + 0.05, 'hit', 0.5, 0.3); });
  C(PUNCH - 0.3, 'whoosh_big', 0.7); C(PUNCH, 'impact', 1.0); C(PUNCH + 0.02, 'hit', 0.9); C(PUNCH + 0.7, 'land', 0.7); C(PUNCH + 0.8, 'heartbeat', 0.5, 0, 2.4);
  C(DODGE - 0.2, 'whoosh_big', 0.6); C(DODGE + 0.35, 'impact', 0.9); C(DODGE + 0.36, 'thud_big', 0.8); C(DODGE + 0.1, 'jump', 0.4);
  C(GATHER, 'hum', 0.45, 0, 5.2); C(GATHER + 0.4, 'sparkle', 0.5, 0, 4.6); C(53.8, 'ui_open', 0.5); C(54.2, 'magic_gold', 0.9); C(54.25, 'sword', 0.7);
  C(LEAP, 'speed', 0.8); C(LEAP + 0.05, 'whoosh_big', 1.0); C(CUT, 'impact', 1.0); C(CUT, 'zoom_hit', 0.9); C(CUT + 0.05, 'sword', 0.9); C(CUT + 0.4, 'roar', 0.7); C(CUT + 1.0, 'rumble', 0.6, 0, 2.6); C(CUT + 2.4, 'thud_big', 0.9);
  C(LV10, 'levelup', 1.0); C(LV10 + 0.05, 'magic_gold', 0.6); C(LV10 + 1.8, 'ui_open', 0.6); C(ANAL, 'ui_open', 0.5); C(ANAL + 0.4, 'type', 0.25, 0, 1.6); C(67.6, 'levelup', 0.5); C(67.4, 'ui', 0.5);
  C(SYMB, 'magic_gold', 0.7); C(SYMB + 0.2, 'hum', 0.4, 0, 4); C(DOOR, 'door_big', 1.0); C(DOOR + 0.5, 'rumble', 0.5, 0, 4.4);
  C(VOICE - 0.2, 'eye', 0.5); C(VOICE + 0.1, 'whoosh', 0.3); C(77.4, 'steps_run', 0.15, 0, 2.4); C(BLACK - 0.4, 'sting', 0.6); C(MISS, 'ui_open', 0.7); C(MISS + 0.05, 'levelup', 0.6); C(86.4, 'sting', 0.6);
}
export async function init() {
  await K.start(3); S = K.S; K.meta.DUR = 90;
  buildNames(); drawNames(0);
  SHOTS = mkShots(); fx();
  K.setEpisode({ endT: 999, env: (t) => K.envAt(EK, t), shots: SHOTS, stage, overlays, end, post, cues, skipSub: (i) => [0, 8, 13, 19].includes(i), subY: (t) => t > BLACK ? 1700 : 1500 });
}
export function draw(ctx, t) { K.draw(ctx, t); }
