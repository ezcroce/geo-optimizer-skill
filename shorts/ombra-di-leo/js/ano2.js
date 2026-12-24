// L'ANOMALIA — EP. 2 «IL POTERE PROIBITO» (anime fantasy 3D, 9:16, 30 fps)
// Foresta Nera, notte: Leo inseguito da tre lupi d'ombra · VELOCITÀ AUMENTATA (frammento assimilato) · li abbatte uno dopo l'altro · LIVELLO 3 ·
// i frammenti entrano nella sua mano · arriva Aria (guerriera di alto livello, capelli d'argento) · «Il tuo potere è pericoloso» / «Allora insegnami» ·
// zona infestata: Leo circondato dalle ombre e dalla Madre delle ombre, Aria bloccata · Leo viene colpito (HP 28%) · unisce velocità + artiglio d'ombra:
// lama di energia blu · TAGLIO DELL'ANOMALIA · LIVELLO 5 · dal corpo della creatura emerge un simbolo rosso: «Tu sei uno dei cancellati...» ·
// Aria: «dobbiamo scoprire chi sei davvero» · un'ombra incappucciata dagli occhi d'oro li osserva da lontano.
import * as K from './ano_core.js';
const { pose, poseBeast, clamp, ease, lerp, W, H } = K;
export { W, H }; export const meta = K.meta;
let S, SHOTS;
const F = K.FOREST, I = K.INFEST;
const ENDT = 80.8;
const SPD = 2.9, TURN = 6.0, K1 = 10.0, K2 = 11.4, K3 = 12.9, LV3 = 14.4, FRAG = 15.8, ARIA = 22.4, ZONE = 41.6, RISE = 44.6, MOM = 46.6, HIT = 49.2,
  FUSE = 53.6, BLADE = 56.4, DASH = 58.5, CUT = 59.2, TECH = 61.4, SIGIL = 66.4, AWAKE = 71.0, SHADOW = 77.0;
const f = (x, z) => [F[0] + x, F[2] + z], ii = (x, z) => [I[0] + x, I[2] + z];
const kf = (keys, t) => { let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1] || a; const u = b[0] > a[0] ? (a[5] === 'lin' ? clamp((t - a[0]) / (b[0] - a[0])) : ease(clamp((t - a[0]) / (b[0] - a[0])))) : 1;
  return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u), ry: lerp(a[4], b[4], u), mv: t > a[0] && t < b[0] && Math.hypot(b[1] - a[1], b[3] - a[3]) > 0.05 }; };
const P = Math.PI;
// tracce (coordinate relative alla foresta fino a ZONE, poi alla zona infestata)
const LEO_F = [[0, 0, 0, 12, P, 'lin'], [SPD, 0, 0, 3.5, P, 'lin'], [TURN, 0.4, 0, -16, P], [TURN + 0.6, 0.4, 0, -16.5, 0], [K1 - 0.3, 0.4, 0, -16.5, 0, 'lin'], [K1 + 0.1, -1.2, 0, -13.5, 0.3], [K2 - 0.2, -1.2, 0, -13.5, -0.4, 'lin'], [K2 + 0.1, 1.4, 0, -12.6, -0.5],
  [K3 - 0.5, 1.4, 0, -12.6, 0.2], [K3, 0.2, 1.4, -11.4, 0.1], [K3 + 0.4, -0.2, 0, -10.6, 0], [99, -0.2, 0, -10.6, 0]];
const WOLF = [ // [t0 attacco, punto di partenza x, z]
  [K1, -1.8, -12.0], [K2, 2.4, -10.6], [K3, -0.4, -8.0]];
const LEO_I = [[ZONE, 0, 0, 9, P], [ZONE + 2.6, 0, 0, 3.0, P], [RISE + 1.4, 0, 0, 1.6, P], [MOM + 1.4, 0, 0, 1.6, P], [HIT - 0.4, 0.8, 0, 0.4, P - 0.2], [HIT, 0.8, 0, 0.4, P - 0.2], [HIT + 0.5, 1.8, 0, 3.4, P - 0.2],
  [DASH, 1.8, 0, 3.4, P + 0.3, 'lin'], [CUT, -3.2, 0, -8.6, P + 0.3, 'lin'], [CUT + 0.3, -3.6, 0, -9.6, P * 1.5], [SIGIL - 0.4, -3.6, 0, -9.6, P * 1.5], [SIGIL + 0.4, -3.6, 0, -9.6, 1.82], [AWAKE + 2.6, -3.6, 0, -9.6, 1.82], [AWAKE + 3.4, -3.6, 0, -9.6, 0.56], [99, -3.6, 0, -9.6, 0.56]];
const ARIA_I = [[ZONE, 2.4, 0, 12.5, P], [RISE, 2.4, 0, 12.5, P], [RISE + 2.0, 3.0, 0, 9.2, P - 0.1], [HIT + 2, 3.2, 0, 7.6, P - 0.2], [CUT, 3.2, 0, 7.6, P - 0.2], [AWAKE + 0.4, 3.2, 0, 7.6, P - 0.2], [AWAKE + 0.5, 3.2, 0, 7.6, P + 0.25], [AWAKE + 2.4, -2.6, 0, -8.0, P + 0.25], [AWAKE + 2.8, -2.6, 0, -8.0, P + 0.56], [99, -2.6, 0, -8.0, P + 0.56]];
const SH = [[-2.6, -1.4], [2.8, -0.6], [-3.0, 3.6], [3.4, 5.0], [0.4, -3.8]];  // ombre attorno a Leo (le ultime due bloccano Aria)
const MOMP = [0.0, -10.5];

function stage(t) {
  const forest = t < ZONE;
  // ---------------- Leo
  let lp; const mo = K.mouth(t, 'leo');
  if (forest) {
    const L = kf(LEO_F, t); lp = { x: F[0] + L.x, y: L.y, z: F[2] + L.z, ry: L.ry, t, expr: 'determined', mouth: mo };
    if (t < TURN) { lp.walk = t * (t < SPD ? 13 : 20); lp.run = 1; lp.expr = t < SPD ? 'shock' : 'focus'; lp.aR = [0.5, 0, 0.2, 1.4]; if (t < SPD) lp.head = [0, t < 1.4 ? 0.8 : 0, 0]; }
    if (t >= TURN && t < TURN + 0.6) { lp.crouch = 0.6; lp.lean = 0.3; lp.aR = [0.3, 0, 0.6, 0.3]; lp.aL = [0.3, 0, 0.8, 0.3]; }
    const atk = (t0) => t >= t0 - 0.3 && t < t0 + 0.4;
    if (t >= TURN + 0.6 && t < LV3) { Object.assign(lp, { aR: [1.0, 0.3, 0.25, 0.9], aL: [0.7, -0.3, 0.25, 1.4], lL: [0.35, 0.15, 0.3], lR: [-0.25, 0.15, 0.25], crouch: 0.25, expr: 'determined' });
      for (const t0 of [K1, K2, K3]) if (atk(t0)) { const u = clamp((t - t0 + 0.3) / 0.5); Object.assign(lp, { aR: [lerp(2.4, 0.4, u), 0, lerp(0.1, 0.8, u), 0.1], aL: [0.4, 0, 0.6, 0.6], lean: 0.25, expr: 'angry', lL: [0.8, 0.1, 0.6], lR: [-0.5, 0.1, 0.4] }); } }
    if (t >= K3 - 0.5 && t < K3) { lp.lL = [1.0, 0, 1.4]; lp.lR = [0.2, 0, 1.4]; lp.aR = [2.6, 0, 0.1, 0.2]; }
    if (t >= LV3) { const u = clamp((t - LV3) / 1); Object.assign(lp, { aR: [0.3 - 0.2 * u, 0, 0.25, 0.4], aL: [0.2, 0, 0.2, 0.3], expr: 'calm', mouth: mo }); }
    if (t >= FRAG && t < ARIA) { lp.aL = [1.1, 0, 0.15, 1.5]; lp.head = [0.35, 0.15, 0]; lp.expr = t > 17 ? 'focus' : 'calm'; lp.lookY = 0.4; }
    if (t >= ARIA && t < ZONE) { lp.expr = t < 28.5 ? 'shock' : t < 31 ? 'smirk' : t < 37 ? 'worry' : 'determined'; lp.head = [-0.1, 0, 0]; lp.aR = [0.1, 0, 0.25, 0.3]; if (t < ARIA + 1.2) lp.head = [-0.6, 0, 0]; }
    lp.glow = t >= SPD && t < LV3 + 1 ? clamp((t - SPD) / 0.3) * clamp((LV3 + 1 - t) / 0.6) : 0;
  } else {
    const L = kf(LEO_I, t); lp = { x: I[0] + L.x, y: L.y, z: I[2] + L.z, ry: L.ry, t, expr: 'determined', mouth: mo };
    if (L.mv && t < HIT) lp.walk = t * 7;
    const guard = { aR: [1.0, 0.3, 0.25, 0.9], aL: [0.7, -0.3, 0.25, 1.4], lL: [0.35, 0.15, 0.3], lR: [-0.25, 0.15, 0.25], crouch: 0.3 };
    if (t >= RISE && t < HIT - 0.4) Object.assign(lp, guard, { expr: t > MOM ? 'shock' : 'focus', head: [t > MOM + 0.5 ? -0.4 : 0, Math.sin(t * 1.7) * 0.4, 0] });
    if (t >= HIT - 0.4 && t < HIT) Object.assign(lp, { aR: [2.3, 0, 0.1, 0.2], expr: 'angry', lean: 0.2 });
    if (t >= HIT && t < FUSE - 0.4) { const u = clamp((t - HIT) / 0.5); Object.assign(lp, { lean: -0.9 * Math.sin(u * P * 0.5), y: Math.sin(u * P) * 0.6, expr: 'pain', aR: [0.4, 0, 0.9, 0.2], aL: [0.4, 0, 0.9, 0.2] });
      if (t > HIT + 0.5) Object.assign(lp, { lean: -0.5, crouch: 1.0, y: 0, lL: [1.3, 0.2, 1.8], lR: [0.4, 0.1, 1.9], aL: [-0.6, 0, 0.5, 0.2], aR: [0.5, 0, 0.6, 0.6], expr: t > 52 ? 'angry' : 'pain', head: [t > 52 ? -0.25 : 0.25, 0, 0] }); }
    if (t >= FUSE - 0.4 && t < DASH) { const u = clamp((t - FUSE + 0.4) / 1.2); Object.assign(lp, guard, { crouch: lerp(1.0, 0.35, u), lean: lerp(-0.5, 0.15, u), expr: 'angry', aL: [lerp(0.4, 1.2, u), 0, 0.3, 1.2], aR: t > BLADE ? [1.6, 0.2, 0.2, 0.5] : [0.8, 0, 0.3, 1.2], head: [-0.2, 0, 0] }); }
    if (t >= DASH && t < CUT + 0.3) Object.assign(lp, { lean: 0.6, crouch: 0.5, aR: [0.3, 0, 1.2, 0.1], aL: [0.6, 0, 0.6, 0.8], lL: [1.2, 0.1, 0.8], lR: [-0.9, 0.1, 0.4], expr: 'angry', mouth: Math.max(mo, 0.6) });
    if (t >= CUT + 0.3 && t < AWAKE) { const u = clamp((t - CUT - 0.3) / 0.5); Object.assign(lp, { crouch: 0.7 - 0.4 * u, aR: [0.5, 0, 1.3 - 0.8 * u, 0.1], aL: [0.4, 0, 0.5, 0.6], lL: [0.9, 0.2, 1.1], lR: [-0.7, 0.2, 0.9], expr: t > 63 ? 'calm' : 'determined', head: [0, 0, 0] }); if (t > 66) Object.assign(lp, { crouch: 0, aR: [0.2, 0, 0.3, 0.4], lL: [0, 0, 0], lR: [0, 0, 0], expr: 'shock', head: [0.2, 0, 0] }); }
    if (t >= AWAKE) Object.assign(lp, { expr: t < 73.4 ? 'shock' : t < 76.8 ? 'worry' : 'determined', aR: [0.2, 0, 0.3, 0.4], head: [0.1, -0.3, 0] });
    lp.glow = (t >= FUSE && t < TECH + 2) ? clamp((t - FUSE) / 0.4) * clamp((TECH + 2 - t) / 1) : 0;
  }
  pose(S.leo, lp);
  S.eyeGlow.material.opacity = (lp.glow || 0) * 0.45;
  S.leoSword.visible = t >= TURN + 0.4;
  const bk = t >= BLADE && t < TECH + 3 ? clamp((t - BLADE) / 0.6) * clamp((TECH + 3 - t) / 0.6) : 0;
  S.blade.visible = bk > 0.02; S.blade.scale.set(1, Math.max(0.01, bk), 1); S.blade.userData.hal.material.opacity = 0.45 + 0.2 * Math.sin(t * 20);
  const hg = forest ? (t >= FRAG && t < ARIA ? clamp((t - FRAG) / 0.8) : 0) : (t >= FUSE && t < DASH ? clamp((t - FUSE) / 0.6) : 0);
  S.handGlow.forEach((sp, k) => { sp.visible = hg > 0.01 && (k === 0 || !forest); sp.material.opacity = hg * (0.6 + 0.3 * Math.sin(t * 7)); sp.material.color.set(k === 0 && !forest ? '#b46aff' : '#4ab8ff'); sp.scale.setScalar(0.45); });
  // ---------------- lupi
  S.wolves.forEach((B, k) => {
    const [t0, sx, sz] = WOLF[k]; const p = { t, crystal: 0 };
    if (t < TURN + 0.8) { const L = kf(LEO_F, t); p.x = F[0] + (k - 1) * 1.6; p.z = F[2] + L.z + 6 + k * 1.2 + (t < SPD ? 0 : (t - SPD) * 5); p.ry = P; p.walk = t * 16 + k; p.run = 1; if (t < 0.6) p.roar = 0.4; }
    else if (t < t0 - 0.5) { const u = clamp((t - TURN - 0.8) / 2.0); p.x = F[0] + lerp((k - 1) * 1.6, sx, u); p.z = F[2] + lerp(-16 + 13 + k * 1.2 + 15, sz, ease(u)); p.ry = P; if (u < 1) { p.walk = t * 14 + k; p.run = 1; } else { p.headP = 0.25; p.jaw = 0.3; p.roar = t > 7.2 && t < 8.4 && k === 1 ? 0.6 : 0; } }
    else if (t < t0 + 0.2) { const u = clamp((t - t0 + 0.5) / 0.7); p.x = F[0] + lerp(sx, sx * 0.5, u); p.z = F[2] + lerp(sz, sz - 2.2, u); p.ry = P; p.lunge = Math.sin(u * P); p.jump = Math.sin(u * P) * 1.0; }
    else { const u = clamp((t - t0 - 0.2) / 1.6); p.x = F[0] + sx * 0.5; p.z = F[2] + sz - 2.2 - u * 1.2; p.ry = P + 0.4; p.hit = 1; p.dead = u; p.size = 1 - u * 0.6; if (u >= 1) p.visible = false; }
    if (!forest) p.visible = false; poseBeast(B, p);
  });
  // ---------------- Aria
  if (t >= ARIA - 0.6 && t < ZONE) {
    const land = clamp((t - ARIA + 0.6) / 0.6); const ap = { x: F[0] + 0.3, y: (1 - land) * 4.5, z: F[2] - 7.6, ry: P, t, expr: 'calm', mouth: K.mouth(t, 'aria'), cape: 1 };
    if (land < 1) Object.assign(ap, { lL: [1.0, 0.1, 1.4], lR: [0.4, 0.1, 1.2], aR: [1.8, 0, 0.4, 0.4], aL: [0.6, 0, 0.8, 0.3] });
    else if (t < ARIA + 0.5) Object.assign(ap, { crouch: 0.8 * (1 - (t - ARIA) / 0.5), aR: [0.6, 0, 0.6, 0.2], expr: 'calm' });
    else { Object.assign(ap, { aR: [0.2, 0, 0.25, 0.3], aL: [0.15, 0, 0.2, 0.6], expr: t < 28.4 ? 'smirk' : t < 31 ? 'calm' : t < 36.2 ? 'determined' : t < 39.6 ? 'calm' : 'smirk', head: [0.05, 0, 0] }); if (t > 39.6) { ap.ry = P + clamp((t - 40.2) / 0.8) * 1.6; ap.walk = t > 40.2 ? t * 7 : null; ap.x += clamp((t - 40.2) / 1.4) * 1.5; } }
    pose(S.aria, ap);
  } else if (!forest) {
    const A = kf(ARIA_I, t); const ap = { x: I[0] + A.x, y: A.y, z: I[2] + A.z, ry: A.ry, t, expr: 'calm', mouth: K.mouth(t, 'aria'), cape: 1 };
    if (A.mv) { ap.walk = t * (t > AWAKE ? 13 : 9); ap.run = t > AWAKE ? 1 : 0; }
    if (t >= RISE + 2 && t < CUT + 0.4) { const sw = Math.sin(t * 4.4); Object.assign(ap, { aR: [1.6 + sw * 0.9, 0.2, 0.3 + 0.3 * sw, 0.4], aL: [0.6, 0, 0.5, 0.8], lL: [0.4, 0.15, 0.3], lR: [-0.3, 0.15, 0.3], crouch: 0.3, expr: t > 50.6 && t < 52.4 ? 'worry' : 'angry', lean: 0.15 * sw }); }
    if (t >= CUT + 0.4 && t < AWAKE) Object.assign(ap, { expr: 'shock', aR: [0.3, 0, 0.3, 0.3] });
    if (t >= AWAKE + 2.4) Object.assign(ap, { expr: t < 76.8 ? 'worry' : 'determined', aR: [0.2, 0, 0.25, 0.3], head: [0, 0.3, 0] });
    pose(S.aria, ap);
  }
  // ---------------- zona infestata: ombre e Madre
  S.shades.forEach((B, k) => {
    if (forest) return poseBeast(B, { visible: false });
    const [sx, sz] = SH[k]; const r = clamp((t - RISE - k * 0.25) / 1.2); const p = { t, x: I[0] + sx, z: I[2] + sz, y: -(1 - r) * 1.6 * B.o.scale, ry: Math.atan2(-sx, -sz + (k >= 3 ? 7.6 + sz * 0 : 1.6)), visible: r > 0, crystal: 0 };
    if (k >= 3) p.ry = Math.atan2(3.2 - sx, 7.6 - sz);
    p.roar = r < 1 ? 0.6 : 0.1 * Math.sin(t * 3 + k); p.headP = 0.2; p.jaw = 0.2;
    if (r >= 1 && t < CUT) p.lunge = Math.max(0, Math.sin(t * 2.3 + k * 1.7)) * 0.6;
    if (t >= CUT - 0.1 + k * 0.05) { const u = clamp((t - CUT - k * 0.08) / 1.4); p.hit = 1; p.dead = u; p.size = 1 - u * 0.7; if (u >= 1) p.visible = false; }
    poseBeast(B, p);
  });
  if (!forest) {
    const r = clamp((t - MOM) / 1.6); const mp = { t, x: I[0] + MOMP[0], z: I[2] + MOMP[1] - (1 - r) * 3, ry: 0, visible: r > 0, crystal: 0 };
    if (r < 1) { mp.walk = t * 5; } else mp.roar = t < MOM + 3.0 ? Math.sin(clamp((t - MOM - 1.6) / 1.4) * P) * 0.9 : 0;
    if (t >= HIT - 0.6 && t < HIT + 0.4) { mp.lunge = Math.sin(clamp((t - HIT + 0.6) / 1.0) * P); mp.headY = -0.3; }
    if (t >= FUSE && t < DASH) { mp.headP = 0.2; mp.jaw = 0.3; mp.roar = t > 57 ? 0.5 : 0; }
    if (t >= CUT) { const u = clamp((t - CUT) / 1.8); mp.hit = 1; mp.roar = 0.3; mp.dead = u * 0.8; }
    if (t >= SIGIL) { mp.dead = 0.8; mp.headP = 0.4; mp.roar = 0; mp.jaw = t > 68.5 && t < 70.9 ? K.mouth(t, 'mostro') * 0.8 : 0.05; }
    if (t >= 71.5) { const u = clamp((t - 71.5) / 2.0); mp.size = 1 - u * 0.98; if (u >= 1) mp.visible = false; }
    poseBeast(S.mother, mp);
    const sg = S.mother.sigil; const sk = t >= SIGIL ? clamp((t - SIGIL) / 1.2) * clamp((76 - t) / 1.0) : 0; sg.visible = sk > 0.01;
    sg.position.set(0, 1.0 + sk * 1.2, 0.3); sg.rotation.set(0, t * 0.6, 0); sg.scale.setScalar(0.4 + sk * 0.9); sg.material.opacity = sk;
  }
  // ---------------- Kael
  if (t >= SHADOW && t < ENDT) pose(S.kael, { x: I[0] - 2.4, y: 6.6, z: I[2] - 14.2, ry: 0.3, t, expr: 'calm', aR: [0.1, 0, 0.15, 0.2], aL: [0.1, 0, 0.15, 0.2], cape: 1, head: [0.25, 0, 0] });
  S.kaelGlow.material.opacity = 0.75 + 0.25 * Math.sin(t * 3);
  // ---------------- luci
  if (forest) { K.light('moon', [F[0] + 4, 14, F[2] - 6], 10); K.light('magic', K.partPos(S.leo.hand.L, [0, -0.2, 0.6]), hg * 1.2); }
  else {
    K.light('moon', [I[0] - 6, 16, I[2] - 4], 10); K.light('red', [I[0], 4, I[2] - 10], t >= SIGIL ? 16 * (S.mother.sigil.material.opacity) : 6);
    K.light('magic', K.partPos(S.leo.hand.R, [0, 0.6, 1.0]), (bk * 2.5) + hg * 1); K.light('magic2', [S.aria.root.position.x, 3.5, S.aria.root.position.z - 1.5], 1.5);
  }
}

// ---------------------------------------------------------------- inquadrature
function mkShots() {
  const hd = (A, dy = 0) => K.headOf(A, dy); const lpos = () => S.leo.root.position; const ff = (x, y, z) => [F[0] + x, y, F[2] + z]; const iz = (x, y, z) => [I[0] + x, y, I[2] + z];
  const mom = () => K.partPos(S.mother.head);
  return [
    // inseguimento
    [0, (t, u) => { const p = lpos(); return { pos: [p.x + 0.7, 1.5, p.z - 3.4], look: [p.x - 0.2, 1.25, p.z + 4], fov: 44, shake: 0.12, tgt: [p.x, 0, p.z] }; }],
    [1.4, (t, u) => Object.assign(K.CU(S.leo, { d: 1.4, ang: 0.3 }), { shake: 0.1, tgt: [lpos().x, 0, lpos().z] })],
    [SPD, (t, u) => { const p = lpos(); return { pos: [p.x + 3.2, 0.7, p.z - 1.0 + u * 0.5], look: [p.x, 1.2, p.z - 0.5], fov: 46, shake: 0.08, tgt: [p.x, 0, p.z] }; }],
    [4.9, (t, u) => ({ pos: ff(-1.6, 0.6, -19), look: ff(0, 1.2, -10 + u * -6), fov: 50, tgt: ff(0, 0, -12) })],
    [TURN, (t, u) => ({ pos: ff(1.0, 0.9, -19.5), look: ff(0.4, 1.2, -14), fov: 46, tgt: ff(0, 0, -14) })],
    [7.1, (t, u) => Object.assign(K.CU(S.leo, { d: 1.35 - u * 0.1, ang: -0.25 }), { tgt: ff(0, 0, -14) })],
    [9.5, (t, u) => ({ pos: ff(3.6, 1.6, -18.4), look: ff(-0.4, 1.0, -12.6), fov: 46, tgt: ff(0, 0, -14), shake: t > K1 && t < K1 + 0.3 ? 0.3 : 0 })],
    [K2 - 0.5, (t, u) => ({ pos: ff(-3.0, 0.8, -15.8), look: ff(1.2, 1.2, -11.8), fov: 46, tgt: ff(0, 0, -14), shake: t > K2 && t < K2 + 0.3 ? 0.3 : 0 })],
    [K3 - 0.6, (t, u) => ({ pos: ff(0.8, 0.5, -15.5 - u), look: ff(0, 2.0, -10.5), fov: 50, tgt: ff(0, 0, -12), shake: t > K3 && t < K3 + 0.3 ? 0.4 : 0 })],
    [LV3 - 0.3, (t, u) => { const l = hd(S.leo, -0.6); return Object.assign(K.ORB(l, 3.4, 0.5 + u * 0.7, 0.4, { fov: 42, ly: 0.55 }), { tgt: ff(0, 0, -12) }); }],
    [FRAG + 0.4, (t, u) => { const h = K.partPos(S.leo.hand.L); return { pos: [h[0] + 0.25, h[1] + 0.15, h[2] + 1.0], look: [h[0], h[1] + 0.05, h[2]], fov: 38, tgt: ff(0, 0, -12) }; }],
    [18.8, (t, u) => Object.assign(K.CU(S.leo, { d: 1.35, ang: 0.3, ly: 0.05 }), { tgt: ff(0, 0, -12) })],
    [ARIA - 0.9, (t, u) => ({ pos: ff(-1.0, 1.4, -12.8), look: ff(0.3, 2.2 - u * 0.9, -7.6), fov: 48, tgt: ff(0, 0, -12) })],
    [23.4, (t, u) => Object.assign(K.CU(S.aria, { d: 1.45, ang: 0.2 }), { tgt: ff(0, 0, -12) })],
    [26.2, (t, u) => Object.assign(K.OTS(S.leo, S.aria, { side: 1 }), { tgt: ff(0, 0, -12) })],
    [28.9, (t, u) => Object.assign(K.CU(S.leo, { d: 1.35, ang: -0.2 }), { tgt: ff(0, 0, -12) })],
    [31.0, (t, u) => Object.assign(K.CU(S.aria, { d: 1.3 - u * 0.15, ang: -0.15 }), { tgt: ff(0, 0, -12) })],
    [33.8, (t, u) => Object.assign(K.OTS(S.aria, S.leo, { side: 1 }), { tgt: ff(0, 0, -12) })],
    [36.9, (t, u) => Object.assign(K.CU(S.leo, { d: 1.25 - u * 0.1, ang: 0.15 }), { tgt: ff(0, 0, -12) })],
    [39.5, (t, u) => Object.assign(K.OTS(S.leo, S.aria, { side: -1 }), { tgt: ff(0, 0, -12) })],
    // zona infestata
    [ZONE, (t, u) => ({ pos: iz(4 - u * 2, 3.0 - u, 17 - u * 3), look: iz(0, 1.2, 4.5), fov: 48, tgt: iz(0, 0, 0) })],
    [RISE, (t, u) => { const l = hd(S.leo, -0.5); return Object.assign(K.ORB(l, 4.4, P + 0.6 - u * 1.3, 0.9, { fov: 46, ly: 0 }), { tgt: iz(0, 0, 0) }); }],
    [MOM, (t, u) => ({ pos: iz(1.2, 0.6, 3.6), look: iz(0, 3.2 + u * 0.6, -10), fov: 50, tgt: iz(0, 0, 0), shake: t > MOM + 1.6 && t < MOM + 3 ? 0.2 : 0 })],
    [HIT - 0.6, (t, u) => ({ pos: iz(5.2, 1.6, 3.4), look: iz(0.8, 1.4, 0.2), fov: 48, tgt: iz(0, 0, 0), shake: t > HIT && t < HIT + 0.6 ? 0.45 : 0 })],
    [HIT + 1.2, (t, u) => Object.assign(K.CU(S.leo, { d: 1.4, ang: 0.4, up: 0.1 }), { tgt: iz(0, 0, 0), shake: 0.05 })],
    [50.7, (t, u) => Object.assign(K.CU(S.aria, { d: 1.6, ang: -0.3 }), { tgt: iz(0, 0, 0), shake: 0.06 })],
    [52.4, (t, u) => Object.assign(K.MS(S.leo, { d: 2.6, ang: 0.15, ly: 0.2 }), { tgt: iz(0, 0, 0) })],
    [55.0, (t, u) => { const h = K.partPos(S.leo.hand.R); return { pos: [h[0] + 0.9 - u * 0.3, h[1] + 0.4, h[2] - 1.4], look: [h[0], h[1] + 0.35, h[2]], fov: 40, tgt: iz(0, 0, 0) }; }],
    [57.6, (t, u) => Object.assign(K.CU(S.leo, { d: 1.15, ang: 0, ly: 0.04 }), { tgt: iz(0, 0, 0) })],
    [DASH, (t, u) => ({ pos: iz(-4.4, 1.0, 1.4), look: iz(-0.8, 1.4, -4.0), fov: 52, tgt: iz(0, 0, 0), shake: 0.15 })],
    [CUT, (t, u) => ({ pos: iz(-7.5 - u * 0.6, 1.0 + u * 0.5, -6.0 + u), look: iz(-1.5, 1.8, -10), fov: 50, tgt: iz(0, 0, 0), shake: t < CUT + 0.6 ? 0.5 : 0.08 })],
    [TECH, (t, u) => { const l = hd(S.leo, -0.45); return Object.assign(K.ORB(l, 3.2, S.leo.root.rotation.y - 0.4 + u * 0.7, 0.4, { fov: 42, ly: 0.75 }), { tgt: iz(0, 0, -8) }); }],
    [SIGIL, (t, u) => { const s = K.partPos(S.mother.sigil); return { pos: [s[0] + 2.6, 1.6, s[2] + 4.0 - u], look: [s[0], s[1] - 0.4, s[2]], fov: 44, tgt: iz(0, 0, -8) }; }],
    [68.5, (t, u) => { const m = mom(); return { pos: [m[0] + 1.0, m[1] + 0.25, m[2] + 2.8], look: m, fov: 38, tgt: iz(0, 0, -8) }; }],
    [AWAKE, (t, u) => Object.assign(K.CU(S.leo, { d: 1.3, ang: 0.3 }), { tgt: iz(0, 0, -8) })],
    [73.3, (t, u) => Object.assign(K.OTS(S.leo, S.aria, { side: 1, back: 1.1 - u * 0.2 }), { tgt: iz(0, 0, -8) })],
    [75.2, (t, u) => Object.assign(K.CU(S.aria, { d: 1.3, ang: 0.2 }), { tgt: iz(0, 0, -8) })],
    [SHADOW, (t, u) => { const k = hd(S.kael); return { pos: iz(-4.6 + u * 0.3, 0.9, -6.6 - u * 0.4), look: [k[0], k[1] - 0.6, k[2]], fov: K.zoom(u, 44, 36, 1), tgt: iz(0, 0, -8) }; }],
    [78.8, (t, u) => Object.assign(K.CU(S.kael, { d: 1.2 - u * 0.15, up: -0.06, ly: 0.02 }), { tgt: iz(0, 0, -8) })],
  ];
}
const EK = [[0, 'night'], [ZONE - 0.01, 'night'], [ZONE, 'infest'], [CUT, 'infest'], [CUT + 0.3, 'infest'], [SIGIL, 'infest'], [SIGIL + 1.5, 'templeRed'], [AWAKE + 3, 'templeRed'], [AWAKE + 4, 'infest'], [99, 'infest']];

function overlays(ctx, t) {
  if (t >= ENDT) return;
  K.badge(ctx, t, 2, 'IL POTERE PROIBITO', 2.7);
  K.sysWindow(ctx, t, 3.0, 7.0, { title: 'ABILITÀ ASSIMILATA ATTIVATA', lines: [{ t: 'VELOCITÀ AUMENTATA', c: '#5ad8ff', fs: 66 }, { t: 'fonte: lupo d\u2019ombra', fs: 36, c: '#9ab8d8' }], y: 300, w: 900, lh: 80 });
  K.bigText(ctx, t, LV3, LV3 + 1.9, [{ t: 'LIVELLO AUMENTATO', fs: 70, c: '#bff0ff' }, { t: 'LV 3', fs: 190, c: '#5ad8ff' }], { y: 640 });
  if (t > FRAG + 0.6 && t < ARIA - 0.5) K.notif(ctx, t, FRAG + 0.6, ARIA - 0.5, 'FRAMMENTI ASSORBITI: 3', { y: 250 });
  // HUD
  const lv = t < LV3 ? 1 : t < TECH ? 3 : 5;
  const hp = forest(t) ? 0.9 : t < HIT ? 0.85 : t < HIT + 0.4 ? lerp(0.85, 0.28, (t - HIT) / 0.4) : 0.28;
  if (t > 3.0 && t < SHADOW && !(t > 23.3 && t < ZONE)) K.hud(ctx, t, { lv, cls: lv >= 5 ? 'CLASSE: ERRORE · TECNICHE: 1' : 'CLASSE: ERRORE · ABILITÀ: 2', clsCol: '#ff6a7a', hp, mp: t >= DASH && t < TECH ? 0.15 : 0.7, lvCol: t > LV3 && t < LV3 + 2 || t > TECH && t < TECH + 2 ? '#ffffff' : undefined });
  if (t > 23.6 && t < 26.0) K.tag3(ctx, S.aria, 'ARIA · LV 47 · SPADACCINA', { col: '#bff0ff', fs: 32 });
  K.sysWindow(ctx, t, 42.4, 44.6, { style: 'red', title: 'ATTENZIONE', lines: [{ t: 'ZONA INFESTATA', c: '#ff5a6a', fs: 74 }, { t: 'livello consigliato: 20+', fs: 36, c: '#ffb0b8' }], y: 300, w: 860, lh: 84 });
  if (t > MOM + 1.6 && t < HIT - 0.6) K.tag3(ctx, S.mother, 'MADRE DELLE OMBRE · LV 18', { col: '#ff5a6a', dy: -0.1 });
  if (t > HIT + 0.3 && t < HIT + 1.6) K.notif(ctx, t, HIT + 0.3, HIT + 1.6, 'HP CRITICI: 28%', { style: 'red', y: 250 });
  if (t > 55.2 && t < DASH) K.notif(ctx, t, 55.2, DASH, 'VELOCITÀ + ARTIGLIO D\u2019OMBRA', { y: 250, icon: '+' });
  K.sysWindow(ctx, t, TECH, TECH + 5.0, { title: 'NUOVA TECNICA CREATA', lines: [{ t: 'TAGLIO', fs: 96, c: '#5ad8ff' }, { t: 'DELL\u2019ANOMALIA', fs: 76, c: '#5ad8ff' }, { t: 'LIVELLO: 5', fs: 56, c: '#ffffff' }], y: 250, w: 900, lh: 96, typed: 0.4 });
  if (t > SIGIL + 0.8 && t < 68.4) K.notif(ctx, t, SIGIL + 0.8, 68.4, 'SIMBOLO SCONOSCIUTO', { style: 'red', y: 250, icon: '?' });
}
const forest = (t) => t < ZONE;
function end(ctx, t) {
  if (t < ENDT) return;
  K.endCard(ctx, t, ENDT, { q: [{ t: 'CHI SONO', fs: 140 }, { t: 'I CANCELLATI?', fs: 170, c: '#ff5a6a' }], glow: 'rgba(255,40,70,0.22)', next: 'EPISODIO 3 →', tNext: ENDT + 1.4 });
}
function post(t) {
  const o = { vig: 0.45 };
  if (t < 0.2) o.black = 1 - t / 0.2;
  if (t > SPD && t < TURN) { o.speed = 0.55; o.speedCol = '160,220,255'; }
  if (t > SPD && t < SPD + 0.25) o.flash = (SPD + 0.25 - t) * 1.6, o.flashCol = '#5ab8ff';
  for (const t0 of [K1, K2, K3]) { if (t > t0 && t < t0 + 0.08) o.impact = 1; if (t > t0 - 0.25 && t < t0 + 0.2) o.speed = 0.8; }
  if (t > LV3 && t < LV3 + 0.3) o.flash = (LV3 + 0.3 - t) * 1.5, o.flashCol = '#8ad8ff';
  if (t > ZONE - 0.3 && t < ZONE) o.black = (t - ZONE + 0.3) / 0.3; if (t > ZONE && t < ZONE + 0.3) o.black = 1 - (t - ZONE) / 0.3;
  if (t > 42.4 && t < 43.0) o.glitch = 0.4;
  if (t > HIT && t < HIT + 0.1) o.impact = 1; if (t > HIT && t < HIT + 0.5) o.tint = 'rgba(255,0,30,0.25)';
  if (t > 49.8 && t < 53) o.tint = `rgba(255,0,30,${0.1 + 0.06 * Math.sin(t * 8)})`;
  if (t > BLADE && t < BLADE + 0.3) o.flash = (BLADE + 0.3 - t) * 1.5, o.flashCol = '#5ab8ff';
  if (t > DASH && t < CUT) { o.speed = 1; o.speedCol = '150,210,255'; }
  if (t > CUT && t < CUT + 0.1) o.impact = 1; if (t > CUT + 0.1 && t < CUT + 0.5) o.flash = (CUT + 0.5 - t) * 2, o.flashCol = '#bfe8ff';
  if (t > TECH && t < TECH + 0.3) o.flash = (TECH + 0.3 - t) * 1.2, o.flashCol = '#8ad8ff';
  if (t > 68.6 && t < 70.8) o.glitch = 0.15;
  if (t > ENDT - 0.5 && t < ENDT) o.black = (t - ENDT + 0.5) / 0.5;
  return o;
}
function fx() {
  const B = K.burst;
  // scia blu della velocità
  for (let i = 0; i < 14; i++) { const tt = SPD + i * 0.22, z = lerp(3.5, -16, ease(clamp((tt - SPD) / (TURN - SPD)))); B(tt, [F[0], 1.0, F[2] + z + 0.6], { n: 18, col: ['#4ab8ff', '#bfefff'], spd: 1.2, size: 0.07, life: 0.6, grav: 0, ring: false, glow: 0.8, gs: 3 }); }
  // uccisioni
  WOLF.forEach(([t0, sx, sz], k) => { const p = [F[0] + sx * 0.6, 1.0, F[2] + sz - 1.6];
    K.slash(t0 - 0.12, p, [0.2, 0, k === 2 ? -1.5 : k ? 2.4 : 0.6], { col: '#bfe8ff', r: 1.6 });
    B(t0, p, { n: 70, col: ['#b46aff', '#ffffff', '#5a2a9a'], spd: 8, size: 0.08, life: 0.7, ring: true, ringR: 3.5, ringY: p[1], glow: 1.4, gs: 4 });
    B(t0 + 0.6, [p[0], 0.8, p[2] - 0.6], { n: 60, col: ['#4ab8ff', '#bfefff', '#1a6aff'], spd: 3, size: 0.1, life: 1.6, grav: -1, ring: false, glow: 1, gs: 4 }); });
  // frammenti che volano verso la mano
  for (let i = 0; i < 9; i++) B(FRAG + i * 0.45, [F[0] - 0.2 + Math.sin(i) * 1.5, 1.6 + Math.cos(i * 2) * 0.3, F[2] - 10.6 + Math.cos(i) * 1.5], { n: 14, col: ['#4ab8ff', '#e8fbff'], spd: 0.8, size: 0.06, life: 0.9, grav: 0, ring: false, glow: 0.8, gs: 3 });
  // arrivo di Aria
  B(ARIA, [F[0] + 0.3, 0.1, F[2] - 7.6], { n: 70, col: ['#bfe0ff', '#ffffff', '#8aa0c8'], spd: 5, size: 0.1, life: 0.9, grav: 4, ring: true, ringR: 4, ringY: 0.08, glow: 1, gs: 4 });
  // ombre che emergono
  SH.forEach(([sx, sz], k) => B(RISE + k * 0.25, [I[0] + sx, 0.2, I[2] + sz], { n: 40, col: ['#7a2aff', '#2a0a4a', '#c06aff'], spd: 2.5, shape: 'up', rad: 0.8, h0: 0.2, size: 0.14, life: 1.4, grav: 0, ring: true, ringR: 2.5, ringY: 0.08, glow: 0.6, gs: 4 }));
  B(MOM, [I[0], 0.3, I[2] - 12], { n: 120, col: ['#7a2aff', '#2a0a4a', '#ff2a6a'], spd: 4, shape: 'up', rad: 2.5, size: 0.2, life: 2.0, grav: 0, ring: true, ringR: 6, ringY: 0.08, glow: 0.6, gs: 5 });
  // colpo subito
  B(HIT, [I[0] + 0.9, 1.3, I[2] + 0.2], { n: 80, col: ['#ff2a4a', '#ffffff', '#7a2aff'], spd: 8, size: 0.09, life: 0.6, ring: true, ringR: 3, ringY: 1.3, glow: 1.4, gs: 5 });
  // Aria combatte
  for (let i = 0; i < 6; i++) { const t0 = RISE + 2.6 + i * 1.2; K.slash(t0, [I[0] + 3.2, 1.3, I[2] + 6.6], [0.3 * (i % 2 ? 1 : -1), P, i % 2 ? 2.2 : 0.8], { col: '#e8f0ff', r: 1.3, life: 0.28 }); B(t0 + 0.1, [I[0] + 3.2, 1.2, I[2] + 6.0], { n: 26, col: ['#ffffff', '#bfe0ff', '#7a2aff'], spd: 5, size: 0.06, life: 0.45, ring: false, glow: 1, gs: 3 }); }
  // fusione e lama
  for (let i = 0; i < 8; i++) B(FUSE + 0.4 + i * 0.35, [I[0] + 1.8 + Math.sin(i) * 0.7, 1.3, I[2] + 3.4 + Math.cos(i) * 0.7], { n: 12, col: i % 2 ? ['#b46aff', '#e0c0ff'] : ['#4ab8ff', '#e8fbff'], spd: 0.7, size: 0.05, life: 0.7, grav: -0.5, ring: false, glow: 0.8, gs: 3 });
  B(BLADE, [I[0] + 1.8, 1.6, I[2] + 3.0], { n: 80, col: ['#4ab8ff', '#ffffff', '#b46aff'], spd: 4, size: 0.07, life: 0.9, ring: true, ringR: 4, ringY: 0.1, glow: 1.6, gs: 5 });
  // il taglio
  for (let i = 0; i < 6; i++) { const u = i / 5; B(DASH + u * 0.7, [I[0] + lerp(1.8, -3.2, u), 1.2, I[2] + lerp(3.4, -8.6, u)], { n: 20, col: ['#4ab8ff', '#e8fbff'], spd: 1.5, size: 0.09, life: 0.7, grav: 0, ring: false, glow: 1.2, gs: 4 }); }
  K.slash(CUT - 0.15, [I[0], 2.2, I[2] - 8.8], [0, 0, 0.4], { col: '#5ad8ff', r: 4.2, life: 0.5 });
  K.slash(CUT - 0.05, [I[0] - 0.4, 1.4, I[2] - 3.0], [P / 2, 0, 0], { col: '#bfe8ff', r: 3.2, life: 0.4 });
  B(CUT, [I[0], 2.4, I[2] - 10], { n: 200, col: ['#4ab8ff', '#ffffff', '#ff2a6a'], spd: 13, size: 0.11, life: 1.1, ring: true, ringR: 10, ringY: 0.1, glow: 2, gs: 8 });
  SH.forEach(([sx, sz], k) => B(CUT + 0.3 + k * 0.1, [I[0] + sx, 0.9, I[2] + sz], { n: 50, col: ['#7a2aff', '#4ab8ff', '#e8fbff'], spd: 3, size: 0.1, life: 1.4, grav: -1, ring: false, glow: 1, gs: 4 }));
  B(SIGIL, [I[0], 2.0, I[2] - 10.2], { n: 90, col: ['#ff2a3a', '#ff9aaa', '#5a0010'], spd: 2.5, shape: 'up', rad: 1.5, size: 0.08, life: 2.2, grav: 0, ring: true, ringR: 4, ringY: 0.1, glow: 1.3, gs: 5 });
  B(71.6, [I[0], 1.2, I[2] - 10.5], { n: 140, col: ['#7a2aff', '#ff2a6a', '#e8fbff'], spd: 3, size: 0.12, life: 2.0, grav: -1.2, ring: false, glow: 1, gs: 5 });
}
function cues() {
  const C = K.C, Mu = K.Mu;
  Mu(0, 'boss'); Mu(LV3, 'silence'); Mu(LV3 + 0.6, 'wonder'); Mu(ARIA - 0.5, 'tension_soft'); Mu(ZONE, 'tension'); Mu(HIT, 'silence'); Mu(HIT + 0.8, 'tension_soft'); Mu(BLADE, 'boss'); Mu(CUT + 0.2, 'silence'); Mu(TECH, 'hope');
  Mu(SIGIL, 'tension'); Mu(SHADOW, 'tension_soft'); Mu(ENDT, 'tag');
  C(0, 'amb_night', 0.35, 0, ZONE); C(0, 'steps_run', 0.55, 0, TURN); C(0.1, 'roar', 0.7); C(1.3, 'roar_far', 0.5); C(SPD, 'speed', 0.8); C(SPD + 0.1, 'whoosh_big', 0.7); C(SPD + 0.2, 'ui_open', 0.5); C(4.8, 'whoosh', 0.5); C(TURN, 'land', 0.6); C(TURN + 0.4, 'sword', 0.6);
  C(7.4, 'roar', 0.6); [K1, K2, K3].forEach((t0, k) => { C(t0 - 0.4, 'roar', 0.5); C(t0 - 0.15, 'whoosh_big', 0.7); C(t0, 'hit', 0.9); C(t0 + 0.02, 'sword', 0.6); C(t0 + 0.6, 'dissolve', 0.5); }); C(K3 - 0.5, 'jump', 0.5);
  C(LV3, 'levelup', 0.9); C(LV3 + 0.05, 'magic_gold', 0.5); C(FRAG + 0.4, 'sparkle', 0.5, 0, 3.5); C(FRAG + 0.6, 'ui', 0.5);
  C(ARIA - 0.6, 'whoosh', 0.6); C(ARIA, 'land', 0.7); C(ARIA + 0.1, 'sword', 0.35); C(40.3, 'steps_run', 0.2, 0, 1.2);
  C(ZONE, 'void', 0.4, 0, 20); C(42.4, 'alarm', 0.5, 0, 1.6); C(42.4, 'err', 0.6); C(RISE, 'rumble', 0.6, 0, 2.0); SH.forEach((_, k) => C(RISE + k * 0.25, 'monster', 0.35)); C(MOM, 'quake', 0.5, 0, 2.5); C(MOM + 1.7, 'roar', 1.0);
  for (let i = 0; i < 6; i++) { const t0 = RISE + 2.6 + i * 1.2; C(t0, 'sword', 0.35, 0.4); C(t0 + 0.08, 'hit', 0.35, 0.4); }
  C(HIT - 0.6, 'roar', 0.7); C(HIT, 'impact', 1.0); C(HIT + 0.02, 'hit', 0.9); C(HIT + 0.5, 'land', 0.6); C(HIT + 0.4, 'alarm', 0.45, 0, 1.4); C(HIT + 1.0, 'heartbeat', 0.6, 0, 3.0);
  C(FUSE + 0.3, 'hum', 0.4, 0, 4.5); C(FUSE + 1.8, 'spell', 0.5); C(55.2, 'ui_open', 0.5); C(BLADE, 'magic_gold', 0.8); C(BLADE + 0.05, 'sword', 0.7);
  C(DASH, 'speed', 0.9); C(DASH + 0.05, 'whoosh_big', 1.0); C(CUT, 'impact', 1.0); C(CUT, 'zoom_hit', 0.9); C(CUT + 0.05, 'sword', 0.9); C(CUT + 0.4, 'roar', 0.8); C(CUT + 0.6, 'dissolve', 0.7);
  C(TECH, 'levelup', 0.9); C(TECH + 0.1, 'ui_open', 0.6); C(64.5, 'levelup', 0.5);
  C(SIGIL, 'eye', 0.7); C(SIGIL + 0.3, 'err_big', 0.5); C(SIGIL + 1.0, 'glitch', 0.4); C(71.6, 'dissolve', 0.7); C(AWAKE + 0.6, 'steps_run', 0.4, 0, 1.6);
  C(SHADOW, 'wind', 0.4, 0, 3.6); C(78.8, 'sting', 0.6); C(ENDT + 0.2, 'sting', 0.6);
}
export async function init() {
  await K.start(2); S = K.S; K.meta.DUR = 85;
  SHOTS = mkShots(); fx();
  K.setEpisode({ endT: ENDT, env: (t) => K.envAt(EK, t), shots: SHOTS, stage, overlays, end, post, cues, skipSub: (i) => [1, 3, 10, 14].includes(i) });
}
export function draw(ctx, t) { K.draw(ctx, t); }
