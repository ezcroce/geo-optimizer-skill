// L'ANOMALIA — EP. 1 «LA CLASSE CHE NON ESISTE» (anime fantasy 3D, 9:16, 30 fps, 90 s)
// Gancio: un mostro gigante assalta una città, i giocatori combattono · il narratore presenta il mondo e il Sistema · titolo ·
// cerimonia delle classi nella piazza: guerriero, maga, assassino, arciere · Leo: il Sistema si blocca (CLASSE: ERRORE) · la folla ride ·
// «Senza una classe non sopravviverai...» · un mostro sfonda una casa ed entra nella piazza · tutti fuggono, Leo resta a terra ·
// schiva per un soffio, raccoglie una spada abbandonata, colpisce il cristallo sul petto · ASSIMILAZIONE · occhi blu ·
// sala oscura: «L'anomalia è riapparsa.»
import * as K from './ano_core.js';
const { pose, poseBeast, clamp, ease, lerp, W, H } = K;
export { W, H }; export const meta = K.meta;
let S, SHOTS;
const ENDT = 83.2;
// tempi
const CER = 12.7, GU = 13.2, MA = 19.45, AS = 20.25, AR = 21.38, LEO_IN = 22.6, ERR = 25.6, LAUGH = 28.0, BURST = 38.4, FLEE = 39.6, FALL = 41.6,
  LUNGE = 47.6, GRAB = 49.9, GUARD = 51.0, CLASH = 54.6, BITE = 56.6, LEAP = 58.7, STAB = 59.2, DISS = 59.6, ASSIM = 62.6, EYES = 71.5, PULL = 77.0, ADM = 79.0, BLK = 82.6;
const C0 = [0, 0.6, 0];                       // centro del cerchio (sopra i gradini)
const kf = (keys, t) => { let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1] || a; const u = b[0] > a[0] ? ease(clamp((t - a[0]) / (b[0] - a[0]))) : 1;
  return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u), ry: lerp(a[4], b[4], u), mv: t > a[0] && t < b[0] && Math.hypot(b[1] - a[1], b[3] - a[3]) > 0.05 }; };

// ---------------------------------------------------------------- tracce
const LEO = [[0, 0, 0, 6.2, Math.PI], [LEO_IN, 0, 0, 6.2, Math.PI], [LEO_IN + 1.5, 0, 0.6, 0, Math.PI], [FLEE + 0.8, 0, 0.6, 0, Math.PI], [FALL, 0.6, 0.6, 1.4, Math.PI / 2], [LUNGE, 0.6, 0.6, 1.4, Math.PI / 2],
  [LUNGE + 0.5, -0.6, 0.6, 3.0, Math.PI / 2], [GRAB, -0.6, 0.6, 3.0, Math.PI / 2], [GUARD, -0.2, 0.6, 2.4, Math.PI / 2 + 0.4], [CLASH, 0, 0.6, 2.0, Math.PI / 2 + 0.2], [CLASH + 0.35, -1.6, 0.6, 2.4, Math.PI / 2 + 0.2],
  [BITE, -1.6, 0.6, 2.4, Math.PI / 2 + 0.2], [BITE + 0.4, -1.4, 0.6, 3.6, Math.PI / 2], [LEAP - 0.1, 3.0, 0.6, 1.4, Math.PI / 2 + 0.25], [STAB, 4.6, 2.2, 0.9, Math.PI / 2 + 0.2], [DISS + 0.3, 4.4, 0.6, 1.0, Math.PI / 2 + 0.2], [99, 4.4, 0.6, 1.0, Math.PI / 2 + 0.2]];
const MON = [[0, 30, 0, -1, -Math.PI / 2], [BURST, 22, 0, -0.5, -Math.PI / 2], [BURST + 1.6, 12, 0, 0.5, -Math.PI / 2 - 0.1], [FALL + 1.6, 8.6, 0, 1.0, -Math.PI / 2], [LUNGE, 8.4, 0, 1.2, -Math.PI / 2], [LUNGE + 0.4, 5.6, 0, 1.6, -Math.PI / 2],
  [GUARD, 7.0, 0, 1.4, -Math.PI / 2], [CLASH, 5.4, 0, 1.6, -Math.PI / 2], [BITE, 5.8, 0, 2.0, -Math.PI / 2 - 0.15], [BITE + 0.5, 4.6, 0, 2.6, -Math.PI / 2 - 0.3], [LEAP, 7.4, 0, 1.0, -Math.PI / 2], [99, 7.4, 0, 1.0, -Math.PI / 2]];
const CANDS = () => [S.guer, S.npcs[1], S.npcs[2], S.npcs[3]];
const LINE = [[-2.6, 5.4], [-1.3, 5.6], [1.3, 5.6], [2.6, 5.4]];
const SLOT = [[GU, MA], [MA, AS], [AS, AR], [AR, LEO_IN]];
const PCOL = ['#ff8a3a', '#b86aff', '#7a4aff', '#6aff8a'];

function stage(t) {
  const cityAtk = t < CER, ad = t >= ADM && t < BLK;
  // ---- gancio: battaglia in città (davanti alla porta nord)
  poseBeast(S.cityMon, { visible: cityAtk, x: 0, z: -52, ry: Math.sin(t * 0.8) * 0.2, t, roar: t < 1.6 ? 0.9 : t > 3.6 && t < 5.6 ? 0 : 0.35, lunge: t > 3.6 && t < 5.0 ? Math.sin((t - 3.6) / 1.4 * Math.PI) : 0, jaw: 0.2 });
  // ---- piazza
  const cand = CANDS();
  cand.forEach((A, i) => {
    const [a, b] = SLOT[i]; let p;
    if (cityAtk) { // i candidati combattono in città nel gancio
      const ph = [[-5, -38], [4, -36], [-2, -34], [6, -40]][i]; pose(A, { x: ph[0], z: ph[1] + (t > 1.6 ? -(t - 1.6) * 2.2 * (i === 0) : 0), ry: Math.PI, t, walk: i === 0 && t > 1.6 && t < 4 ? t * 12 : null, run: 1,
        aR: i === 0 ? [2.4, 0, 0.2, 0.6] : i === 1 ? [1.6, 0, 0.3, 0.1] : [1.2, 0, 0.1, 1.2], aL: i === 1 ? [1.6, 0, 0.3, 0.1] : [0.4, 0, 0.1, 1.0], expr: 'angry', head: [-0.3, 0, 0] }); return;
    }
    if (t >= a && t < b) {
      const walkIn = i === 0 ? clamp((t - GU) / 1.6) : 1; const st = LINE[i];
      p = { x: lerp(st[0], 0, ease(walkIn)), y: walkIn > 0.7 ? 0.6 : 0, z: lerp(st[1], 0, ease(walkIn)), ry: Math.PI, walk: walkIn < 1 ? t * 7 : null, t, expr: i === 0 ? 'smirk' : 'calm', head: [-0.25, 0, 0], aL: [0.2, 0, 0.35, 0.3], aR: [0.2, 0, 0.35, 0.3] };
    } else if (t < FLEE) p = { x: LINE[i][0], z: LINE[i][1], ry: Math.PI + (t > LEO_IN ? (LINE[i][0] > 0 ? 0.6 : -0.6) : 0), t, expr: t > LAUGH && t < 36 ? 'smirk' : 'calm', mouth: t > LAUGH && t < 31 ? 0.5 + 0.3 * Math.sin(t * 18 + i) : 0 };
    else { const u = t - FLEE; p = { x: LINE[i][0] - u * 5.5, z: LINE[i][1] + u * 1.5, ry: -Math.PI / 2 - 0.3, walk: t * 13, run: 1, t, expr: 'shock' }; }
    if (A === S.guer) { p.mouth = K.mouth(t, 'guer'); if (t > 31 && t < FLEE) { p.ry = Math.PI - 0.45; p.aR = [0.15, 0, 0.5, 1.6]; p.expr = 'smirk'; } if (t >= FLEE && t < FLEE + 1.8) { p.x = LINE[0][0] - 0.3; p.z = LINE[0][1]; p.walk = null; p.ry = -Math.PI / 2; p.expr = 'shock'; p.aR = [2.0, 0, 0.3, 0.2]; p.head = [0, 0.5, 0]; } else if (t >= FLEE + 1.8) { const u = t - FLEE - 1.8; p.x = LINE[0][0] - 0.3 - u * 6; p.z = LINE[0][1] + u; p.walk = t * 13; p.run = 1; } }
    pose(A, p);
  });
  // folla attorno al cerchio
  S.npcs.forEach((A, k) => {
    if (k >= 1 && k <= 3) return;
    const a = -Math.PI * 0.8 + (k / 15) * Math.PI * 1.6, R = 9.6 + (k % 3) * 1.1; const bx = Math.sin(a) * R, bz = Math.cos(a) * R;
    if (cityAtk) { pose(A, { x: bx * 0.6 + (k % 2 ? 3 : -3), z: -32 - (k % 4) * 2 + t * 1.5 * (k % 2 ? 1 : -1) * 0.2, ry: Math.PI + (k % 3 - 1) * 0.3, t, walk: k % 3 === 0 ? t * 12 : null, run: 1, aR: [k % 2 ? 2.0 : 1.4, 0, 0.2, 0.5], expr: 'angry' }); return; }
    if (t < FLEE) { const laugh = t > LAUGH && t < 32; pose(A, { x: bx, z: bz, ry: Math.atan2(-bx, -bz), t, expr: laugh ? 'smirk' : t > ERR ? 'shock' : 'calm', mouth: laugh ? 0.5 + 0.4 * Math.sin(t * 16 + k) : 0, lean: laugh ? 0.12 * Math.sin(t * 14 + k) : 0,
      aR: laugh && k % 3 === 0 ? [1.6, 0, 0.1, 1.8] : [0, 0, 0, 0.2] }); return; }
    const u = t - FLEE - (k % 4) * 0.12; const away = Math.atan2(bx, bz) + (k % 2 ? 0.4 : -0.4) - (bx > 0 ? 0.9 : 0);
    pose(A, { x: bx + Math.sin(away) * Math.max(0, u) * 6.5, z: bz + Math.cos(away) * Math.max(0, u) * 6.5, ry: away, t, walk: t * 13 + k, run: 1, expr: 'shock', aR: [0.4, 0, 0.3, 1.4] });
  });
  // ---- Leo
  const L = kf(LEO, t); const lp = { x: L.x, y: L.y, z: L.z, ry: L.ry, t, expr: 'calm', mouth: K.mouth(t, 'leo') };
  if (cityAtk) lp.visible = false;
  if (L.mv && t < FLEE) { lp.walk = t * 7; }
  if (t > LEO_IN + 1.5 && t < ERR) { lp.head = [-0.35, 0, 0]; lp.expr = 'calm'; lp.lookY = -0.6; }
  if (t >= ERR && t < LAUGH) { lp.expr = 'shock'; lp.head = [-0.3, 0, 0]; }
  if (t >= LAUGH && t < BURST) { lp.expr = t < 31 ? 'worry' : 'focus'; lp.head = t < 35.8 ? [0.15, 0, 0] : [0.5, 0, 0]; lp.ry = t > 31.4 && t < 35.8 ? lerp(Math.PI, Math.PI * 2 - 0.45, ease(clamp((t - 31.4) / 0.5))) : t >= 35.8 && t < 37.6 ? Math.PI * 2 - 0.45 : Math.PI; if (t > 35.8) { lp.aR = [0.9, 0, 0.1, 1.3]; lp.aL = [0.9, 0, 0.1, 1.3]; } if (t > 37.6) { lp.head = [-0.1, 0.4, 0]; lp.expr = 'shock'; } }
  if (t >= BURST && t < FALL) { lp.expr = 'shock'; lp.ry = Math.PI / 2 + 0.3; lp.head = [0, 0.3, 0]; if (t > FLEE + 0.8) { const u = clamp((t - FLEE - 0.8) / 1.2); lp.lean = -u * 0.6; lp.crouch = u * 0.9; lp.aL = [-0.4 * u, 0, 0.6 * u, 0]; lp.aR = [-0.4 * u, 0, 0.6 * u, 0]; } }
  if (t >= FALL && t < LUNGE) { const u = clamp((t - FALL) / 0.4); lp.crouch = 0.9 + 0.1 * u; lp.lean = -0.6; lp.y = 0.6 - 0.25 * u; lp.lL = [1.2, 0.2, 1.4]; lp.lR = [0.9, 0.1, 0.8]; lp.aL = [-0.8, 0, 0.6, 0.2]; lp.aR = [-0.8, 0, 0.6, 0.2];
    lp.expr = t > 45 ? 'pain' : 'shock'; if (t > 45.2) { const s = Math.sin(t * 9) * 0.08; lp.lean = -0.4 + s; lp.crouch = 0.8; } }
  if (t >= LUNGE && t < GRAB) { const u = clamp((t - LUNGE) / 0.5); lp.crouch = 0.9; lp.roll = Math.sin(u * Math.PI) * 1.2; lp.y = 0.35 + Math.sin(u * Math.PI) * 0.4; lp.expr = 'shock'; lp.aL = [1.2, 0, 0.5, 1.2]; lp.aR = [1.2, 0, 0.5, 1.2]; if (t > LUNGE + 0.5) { lp.roll = 0; lp.y = 0.35; lp.lean = 0.3; lp.head = [0.1, -0.5, 0]; lp.expr = 'focus'; lp.aR = [0.8, 0, 0.3, 0.2]; } }
  if (t >= GRAB && t < GUARD) { const u = clamp((t - GRAB) / 0.6); lp.crouch = 0.9 * (1 - u) + 0.2; lp.y = 0.35 + 0.25 * u; lp.expr = 'determined'; lp.aR = [0.6 + u * 0.8, 0, 0.3, 0.6]; }
  const guard = { aR: [1.1, 0.3, 0.25, 0.9], aL: [0.9, -0.3, 0.2, 1.4], lL: [0.35, 0.15, 0.3], lR: [-0.25, 0.15, 0.25], crouch: 0.25, expr: 'determined' };
  if (t >= GUARD && t < CLASH) Object.assign(lp, guard, { head: [t > 51.6 && t < 54.2 ? -0.35 : 0, 0, 0] });
  if (t >= CLASH && t < BITE) { const u = clamp((t - CLASH) / 0.35); Object.assign(lp, guard, { lean: -0.3 * (1 - u * 0.4), aR: [1.7, 0.2, 0.2, 0.6], expr: 'pain', crouch: 0.35 }); if (t > CLASH + 0.8) Object.assign(lp, guard, { expr: 'angry' }); }
  if (t >= BITE && t < LEAP - 0.1) { const run = t > BITE + 0.4; Object.assign(lp, run ? { walk: t * 14, run: 1, aR: [0.6, 0, 0.3, 1.2], expr: 'angry' } : { roll: -0.5 * Math.sin(clamp((t - BITE) / 0.4) * Math.PI), crouch: 0.5, expr: 'shock' }); }
  if (t >= LEAP - 0.1 && t < DISS) { const u = clamp((t - LEAP + 0.1) / 0.6); lp.aR = [2.0 + u * 0.4, 0, 0.1, 0.1]; lp.aL = [1.4, 0, 0.4, 0.8]; lp.lL = [0.9, 0, 1.2]; lp.lR = [-0.4, 0, 0.5]; lp.lean = -0.2; lp.expr = 'angry'; lp.mouth = Math.max(lp.mouth, 0.6); lp.head = [-0.4, 0, 0]; }
  if (t >= DISS && t < ASSIM) { const u = clamp((t - DISS) / 0.3); lp.crouch = 0.8 * u; lp.lL = [1.1, 0.1, 1.6]; lp.lR = [-0.6, 0.1, 1.8]; lp.aR = [0.5, 0, 0.6, 0.1]; lp.aL = [0.6, 0, 0.1, 0.6]; lp.expr = t > 61 ? 'shock' : 'pain'; lp.head = [t > 61 ? -0.2 : 0.3, 0, 0]; }
  if (t >= ASSIM && t < PULL + 1) { const u = clamp((t - ASSIM) / 2); lp.crouch = 0.8 * (1 - u) + 0.05; lp.aR = [0.9 + 0.3 * u, 0, 0.2, 1.4]; lp.aL = [0.9 + 0.3 * u, 0, 0.2, 1.4]; lp.head = [0.55, 0, 0]; lp.lookY = 0.8; lp.expr = t > 68.7 ? 'focus' : 'shock';
    lp.ry = Math.PI / 2 + 0.2 + u * 0.8; if (t > 70.4) { lp.aR = [0.45, 0, 0.25, 1.1]; lp.aL = [0.45, 0, 0.25, 1.1]; lp.head = [0.1, 0, 0]; lp.lookY = 0; } if (t > 74.4) { lp.head = [0, 0, 0]; lp.lookY = 0; lp.expr = 'worry'; } }
  if (t >= PULL + 1) { lp.ry = Math.PI; lp.head = [-0.4, 0, 0]; lp.expr = 'calm'; lp.aR = [0.3, 0, 0.2, 0.5]; lp.aL = [0.3, 0, 0.2, 0.5]; }
  lp.glow = t >= EYES ? clamp((t - EYES) / 1.2) : 0; lp.blink = t >= EYES ? false : undefined;
  pose(S.leo, lp);
  S.leoSword.visible = t >= GRAB + 0.25 && t < ASSIM + 1.2;
  S.eyeGlow.material.opacity = lp.glow * 0.45;
  const hg = t >= ASSIM ? clamp((t - ASSIM) / 1.5) : 0; S.handGlow.forEach(sp => { sp.visible = hg > 0.01; sp.material.opacity = hg * (0.7 + 0.3 * Math.sin(t * 6)); sp.scale.setScalar(0.45 + 0.1 * Math.sin(t * 5)); });
  // spada a terra (prima che Leo la raccolga)
  S.floorSword.visible = t >= FLEE && t < GRAB + 0.25;
  // ---- mostro della piazza
  const M = kf(MON, t); const mp = { visible: t >= BURST - 0.1 && t < DISS + 2.4, x: M.x, z: M.z, ry: M.ry, t, crystal: 1 };
  if (M.mv) { mp.walk = t * 6; mp.run = 0.6; }
  if (t < BURST + 1.6 && t >= BURST) { mp.roar = t > BURST + 0.6 ? Math.sin(clamp((t - BURST - 0.6) / 1.0) * Math.PI) : 0; }
  if (t >= FALL && t < LUNGE) { mp.headP = 0.2; mp.jaw = 0.25 + 0.1 * Math.sin(t * 4); mp.walk = null; }
  if (t >= LUNGE && t < LUNGE + 1.0) { mp.walk = null; mp.lunge = Math.sin(clamp((t - LUNGE) / 1.0) * Math.PI); }
  if (t >= GUARD - 0.6 && t < CLASH - 0.4) { mp.walk = null; mp.roar = Math.sin(clamp((t - GUARD + 0.4) / 3.2) * Math.PI) * 0.85; }
  if (t >= CLASH - 0.4 && t < BITE) { mp.walk = null; const u = clamp((t - CLASH + 0.4) / 0.8); mp.lunge = Math.sin(u * Math.PI) * 0.8; mp.roll = Math.sin(u * Math.PI) * 0.3; }
  if (t >= BITE && t < LEAP) { mp.walk = null; mp.lunge = Math.sin(clamp((t - BITE) / 0.9) * Math.PI); }
  if (t >= LEAP && t < DISS) { mp.walk = null; mp.roar = 0.9; mp.hit = t > STAB ? 1 : 0; }
  if (t >= DISS) { const u = clamp((t - DISS) / 2.2); mp.roar = 0.6; mp.hit = 1; mp.dead = u; mp.size = 1 - u * 0.25; mp.crystal = 0; }
  poseBeast(S.plazaMon, mp);
  // ---- casa sfondata: macerie che volano
  S.debris.forEach((d, i) => { const u = t - BURST; d.visible = u > 0 && u < 3; if (!d.visible) return; const r = d.userData; d.position.set(r.x - u * r.vx, Math.max(0.2, r.y + u * r.vy - 4.9 * u * u), r.z + u * r.vz); d.rotation.set(u * r.w, u * r.w * 0.7, 0); });
  // ---- luci
  if (cityAtk) { K.light('fire', [0, 5, -42], 34); K.light('fire2', [-8, 3, -40], 22); }
  if (t >= CER && t < ADM) K.light('ritual', [0, 4, 0], (t > ERR && t < LAUGH ? 0 : 7) + (t > GU && t < LEO_IN + 3 ? 8 : 0));
  if (t >= ERR && t < BURST) K.light('red', [0, 5, -8], 18 * (t < LAUGH ? 1 : 0.5));
  if (t >= ASSIM - 1 && t < ADM) K.light('magic', K.partPos(S.leo.hand.R, [0, -0.4, 0.8]), 1.5 * (t < ASSIM ? clamp((t - DISS) / 2) : 1));
  if (ad) K.light('screen', [K.ADMIN[0], 4, K.ADMIN[2] + 1], 16);
  // pilastro di luce del rituale
  const slot = SLOT.findIndex(([a, b]) => t >= a && t < b);
  const col = slot >= 0 ? PCOL[slot] : t >= LEO_IN + 1.5 && t < ERR ? '#6ae0ff' : t >= ERR && t < LAUGH ? '#ff2a3a' : '#6ae0ff';
  let op = 0; if (slot >= 0) op = slot === 0 ? clamp((t - GU - 1.4) / 0.4) * 0.55 : 0.55; if (t >= LEO_IN + 1.5 && t < LAUGH) op = t < ERR - 0.9 ? 0.5 : t < ERR ? 0.5 * (Math.sin(t * 60) > 0 ? 1 : 0.15) : 0.35 * (Math.sin(t * 40) > 0 ? 1 : 0.3);
  S.ritualCol.material.opacity = op; S.ritualCol.material.color.set(col); S.ritualMat.color.set(t >= ERR && t < BURST ? '#ff3a4a' : '#6ae0ff'); S.ritualMat.opacity = t >= CER ? (t > ERR && t < LAUGH ? 0.5 + 0.4 * (Math.sin(t * 50) > 0) : 0.75) : 0;
  S.sysCrystal.material.color.set(t >= ERR && t < BURST ? '#ff5a6a' : '#8ae8ff'); S.sysCrystal.material.emissive.set(t >= ERR && t < BURST ? '#ff1a2a' : '#2ab8ff');
  S.fireOn = (tt) => tt < CER ? 1 : 0;
  // schermo dell'amministratore
  if (ad) drawAdminScreen(t);
}
function drawAdminScreen(t) {
  const x = S.adminTex.userData.x, w = 1024, h = 512; const gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#2a060e'); gg.addColorStop(1, '#5a0c1a'); x.fillStyle = gg; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,60,80,0.25)'; x.lineWidth = 2; for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo(0, i * 22); x.lineTo(w, i * 22); x.stroke(); }
  // colonne di dati ai lati (fuori dal centro)
  x.font = '700 18px Mont'; x.fillStyle = 'rgba(255,120,140,0.5)'; x.textAlign = 'left'; const r = K.seeded(Math.floor(t * 8)); for (let i = 0; i < 20; i++) { x.fillText('0x' + Math.floor(r() * 1e8).toString(16).toUpperCase(), 20, 40 + i * 23); x.fillText('ERR_' + Math.floor(r() * 9999), 860, 40 + i * 23); }
  x.fillStyle = '#ff3a4a'; x.font = '900 40px Mont'; x.textAlign = 'center'; x.fillText('ANOMALIA RILEVATA', w / 2, 100);
  x.fillStyle = '#ff3a4a'; x.fillRect(300, 118, 424, 4);
  // ritratto di Leo stilizzato
  x.fillStyle = '#1a0408'; x.fillRect(300, 150, 130, 170); x.fillStyle = '#ff3a4a'; x.beginPath(); x.arc(365, 215, 38, 0, 7); x.fill(); x.fillRect(320, 262, 90, 58);
  x.fillStyle = '#1a0408'; x.beginPath(); x.arc(352, 215, 6, 0, 7); x.arc(378, 215, 6, 0, 7); x.fill();
  x.textAlign = 'left'; x.font = '800 30px Mont';
  [['NOME', 'LEO'], ['LIVELLO', '1'], ['CLASSE', 'ERRORE'], ['STATO', Math.sin(t * 6) > 0 ? '???' : '']].forEach(([k, v], i) => { x.fillStyle = '#ff8a9a'; x.fillText(k, 450, 180 + i * 44); x.fillStyle = '#ffffff'; x.fillText(v, 600, 180 + i * 44); });
  x.textAlign = 'center'; x.font = '900 30px Mont'; x.fillStyle = Math.sin(t * 5) > 0 ? '#ffffff' : '#ff3a4a'; x.fillText('PRIORITÀ: MASSIMA', w / 2, 380);
  S.adminTex.needsUpdate = true;
}

// ---------------------------------------------------------------- inquadrature
function mkShots() {
  const hd = (A, dy = 0) => K.headOf(A, dy);
  const mon = () => { const b = S.plazaMon; b.body.updateMatrixWorld(true); return K.partPos(b.head); };
  const crys = () => K.partPos(S.plazaMon.crystal);
  return [
    // gancio: la battaglia
    [0, (t, u) => ({ pos: [5, 1.2, -27], look: [0, 9 + u * 1.5, -50], fov: 52, shake: 0.25, tgt: [0, 0, -40] })],
    [1.6, (t, u) => ({ pos: [-6.8 + u * 0.4, 0.8, -32.5 - u * 1.2], look: [-1.5, 6.5, -52], fov: 48, shake: 0.12, tgt: [0, 0, -40] })],
    [3.6, (t, u) => ({ pos: [-9 + u * 1.2, 3, -30], look: [0, 4.5, -47], fov: 48, shake: 0.35, tgt: [0, 0, -40] })],
    [5.6, (t, u) => ({ pos: [30 - u * 6, 34 - u * 4, 18 - u * 6], look: [0, 6, -40], fov: 44, tgt: [0, 0, -30] })],
    // la piazza
    [8.4, (t, u) => ({ pos: [lerp(-14, -10, u), lerp(18, 13, u), lerp(16, 12, u)], look: [0, 2, -2], fov: 44, tgt: C0 })],
    [CER, (t, u) => ({ pos: [lerp(5, 3, u), lerp(7, 5.5, u), lerp(-15, -13, u)], look: [0, 1.5, 2], fov: 46, tgt: C0 })],
    [16.35, (t, u) => Object.assign(K.CU(S.guer, { d: 1.25 - u * 0.15, ang: 0.15 }), { tgt: C0 })],
    [MA, (t, u) => Object.assign(K.CU(S.npcs[1], { d: 1.2 - u * 0.1, ang: -0.2 }), { tgt: C0 })],
    [AS, (t, u) => Object.assign(K.CU(S.npcs[2], { d: 1.2, ang: 0.25, up: -0.15 }), { tgt: C0, roll: 0.06 })],
    [AR, (t, u) => Object.assign(K.CU(S.npcs[3], { d: 1.2, ang: -0.15, up: 0.15 }), { tgt: C0, roll: -0.05 })],
    [LEO_IN, (t, u) => ({ pos: [1.6, 1.4, 8.8 - u * 0.8], look: [0, 1.6, 0], fov: 40, tgt: C0 })],
    [24.4, (t, u) => Object.assign(K.CU(S.leo, { d: 1.25 - u * 0.2 }), { tgt: C0, shake: t > ERR ? 0.03 : 0 })],
    [26.4, (t, u) => ({ pos: [2.2, 0.9, -5.0], look: [0, 3.6, -9.5], fov: 44, tgt: C0, shake: 0.05 })],
    [LAUGH, (t, u) => ({ pos: [lerp(-6, 6, u), 2.2, 4.8], look: [lerp(-8, 8, u), 1.6, 9.5], fov: 40, tgt: C0 })],
    [30.0, (t, u) => Object.assign(K.CU(S.leo, { d: 1.3, ang: 0.3 }), { tgt: C0 })],
    [31.6, (t, u) => Object.assign(K.OTS(S.leo, S.guer, { side: -1 }), { tgt: C0 })],
    [33.6, (t, u) => Object.assign(K.CU(S.guer, { d: 1.35 + u * 0.15, ang: 0.2 }), { tgt: C0 })],
    [35.8, (t, u) => Object.assign(K.CU(S.leo, { d: 1.3 - u * 0.25, up: -0.05 }), { tgt: C0 })],
    [BURST, (t, u) => ({ pos: [-3, 2.0, 6.5], look: [14, 3.0, -0.5], fov: 46, tgt: C0, shake: 0.5 * (1 - u * 0.5) })],
    [FLEE, (t, u) => { const g = hd(S.guer); return { pos: [g[0] - 1.6, g[1] - 0.15, g[2] + 0.4], look: [g[0], g[1] - 0.1, g[2]], fov: 36, tgt: C0, shake: 0.12 }; }],
    [FLEE + 1.8, (t, u) => ({ pos: [-2.0, 1.0, 3.4], look: [8, 2.6, 0.6], fov: 44, tgt: C0, shake: 0.15 })],
    [45.2, (t, u) => Object.assign(K.CU(S.leo, { d: 1.35, ang: -0.45, up: 0.1 }), { tgt: C0, shake: 0.06 })],
    [LUNGE, (t, u) => ({ pos: [0.2, 1.7, 9.6], look: [1.0, 1.2, 1.8], fov: 50, tgt: C0, shake: u < 0.25 ? 0.3 : 0.05 })],
    [GRAB - 0.5, (t, u) => Object.assign(K.MS(S.leo, { ang: -0.7, d: 2.6, dy: -0.55, up: 0.3 }), { tgt: C0 })],
    [GUARD, (t, u) => { const l = hd(S.leo); return { pos: [l[0] - 1.6, l[1] - 0.6, l[2] + 1.4], look: [l[0], l[1] - 0.2, l[2]], fov: 38, tgt: C0 }; }],
    [52.2, (t, u) => { const l = hd(S.leo), c = crys(); return { pos: [l[0] - 0.8, l[1] + 0.15, l[2] + 0.35], look: c, fov: K.zoom(u, 44, 30, 0.8), tgt: C0 }; }],
    [CLASH - 0.3, (t, u) => ({ pos: [-1.0, 1.5, 6.6], look: [2.0, 1.7, 1.8], fov: 44, tgt: C0, shake: t > CLASH && t < CLASH + 0.5 ? 0.35 : 0.05 })],
    [BITE, (t, u) => { const l = hd(S.leo); return { pos: [l[0] - 2.4, 1.4, l[2] + 2.4], look: [l[0] + 1.5, 1.4, l[2] - 0.5], fov: 44, tgt: C0, shake: 0.12 }; }],
    [LEAP - 0.1, (t, u) => ({ pos: [2.6, 0.7, 4.0], look: [5.0, 2.6, 1.0], fov: 46, tgt: C0, shake: t > STAB ? 0.4 : 0.1 })],
    [DISS, (t, u) => ({ pos: [lerp(-3, -4.5, u), lerp(2.0, 3.0, u), lerp(6.5, 8, u)], look: [5, 1.8, 1.0], fov: 42, tgt: C0, shake: 0.15 * (1 - u) })],
    [ASSIM, (t, u) => Object.assign(K.MS(S.leo, { d: 2.6 - u * 0.4, dy: -0.3, ang: 0.3, ly: 0.45 }), { tgt: C0 })],
    [65.6, (t, u) => { const l = hd(S.leo, -0.5); return Object.assign(K.ORB(l, 3.0 - u * 0.4, S.leo.root.rotation.y - 0.9 + u * 1.3, 0.5, { fov: 40, ly: 0.85 }), { tgt: C0 }); }],
    [70.4, (t, u) => Object.assign(K.CU(S.leo, { d: 1.6 - u * 0.25, up: -0.05, ly: 0.05 }), { tgt: C0 })],
    [74.4, (t, u) => Object.assign(K.CU(S.leo, { d: 1.3, ang: 0.2 }), { tgt: C0 })],
    [PULL, (t, u) => { const l = hd(S.leo); return { pos: [l[0] + 2 + u * 6, l[1] + 1 + ease(u) * 22, l[2] + 3 + u * 10], look: [l[0], l[1] - 1, l[2]], fov: 40, tgt: C0 }; }],
    [ADM, (t, u) => ({ pos: [K.ADMIN[0] + 1.6 - u * 0.5, 1.15, K.ADMIN[2] - 7.8 + u * 1.2], look: [K.ADMIN[0] - 0.2, 2.8, K.ADMIN[2] + 4], fov: 52, tgt: K.ADMIN })],
    [81.2, (t, u) => ({ pos: [K.ADMIN[0], 4.2, K.ADMIN[2] - 1.0], look: [K.ADMIN[0], 5.2, K.ADMIN[2] + 11], fov: K.zoom(u, 60, 52, 1), tgt: K.ADMIN })],
    [BLK, (t, u) => ({ pos: [K.ADMIN[0], 2, K.ADMIN[2] - 7], look: [K.ADMIN[0], 2, K.ADMIN[2]], fov: 40, tgt: K.ADMIN })],
  ];
}
const EK = [[0, 'attack'], [8.2, 'attack'], [8.5, 'golden'], [CER, 'ritual'], [ERR - 0.05, 'ritual'], [ERR + 0.1, 'error'], [LAUGH + 2, 'error'], [LAUGH + 4, 'ritual'], [BURST, 'ritual'], [BURST + 0.5, 'dusk'], [ASSIM, 'dusk'], [ASSIM + 2, 'ritual'], [ADM - 0.01, 'ritual'], [ADM, 'admin'], [99, 'admin']];

// ---------------------------------------------------------------- sovrimpressioni
const CLS = ['GUERRIERO', 'MAGA', 'ASSASSINO', 'ARCIERE'];
function overlays(ctx, t) {
  if (t >= ENDT) return;
  K.badge(ctx, t, 1, 'LA CLASSE CHE NON ESISTE', 3.6);
  // titolo della serie sulla veduta aerea
  if (t > 6.2 && t < 8.5) { const k = ease(clamp((t - 6.2) / 0.5)) * clamp((8.5 - t) / 0.3); ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.font = '210px Bebas'; ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.strokeText("L'ANOMALIA", W / 2, 820);
    ctx.save(); ctx.shadowColor = '#5ad8ff'; ctx.shadowBlur = 40; ctx.fillStyle = '#e8fbff'; ctx.fillText("L'ANOMALIA", W / 2, 820); ctx.restore(); ctx.font = '900 34px Mont'; ctx.fillStyle = '#bff0ff'; ctx.fillText('UN MONDO GOVERNATO DAL SISTEMA', W / 2, 890); ctx.restore(); }
  // cerimonia
  K.sysWindow(ctx, t, GU + 0.2, GU + 2.9, { title: 'CERIMONIA DELLE CLASSI', lines: [{ t: 'CANDIDATO 1 / 5', c: '#bff0ff' }], y: 300, w: 820 });
  SLOT.forEach(([a, b], i) => { const t0 = i === 0 ? 16.45 : a + 0.05; K.sysWindow(ctx, t, t0, b - 0.05, { title: 'CLASSE ASSEGNATA', lines: [{ t: CLS[i], c: PCOL[i], fs: 84 }], y: 300, w: 760, typed: 0.08 }); });
  K.sysWindow(ctx, t, LEO_IN + 0.05, 24.4, { title: 'ULTIMO CANDIDATO', lines: [{ t: 'LEO', fs: 84 }], y: 300, w: 700 });
  if (t > ERR && t < 26.4) K.notif(ctx, t, ERR, 26.4, 'ANALISI...', { style: 'red' });
  K.sysWindow(ctx, t, 26.4, 31.1, { style: 'red', title: 'ERRORE DEL SISTEMA', rows: [{ k: 'NOME', v: 'LEO' }, { k: 'LIVELLO', v: '1' }, { k: 'CLASSE', v: 'ERRORE', vcol: '#ff3a4a' }, { k: 'ABILITÀ', v: 'NESSUNA', vcol: '#ff8a9a' }], y: 470, w: 860, typed: 0.35, glitch: t < 27.2 ? 1 : 0.15 });
  // HUD di Leo
  const hp = t < CLASH ? 1 : t < CLASH + 0.4 ? lerp(1, 0.58, (t - CLASH) / 0.4) : t < BITE + 0.3 ? 0.58 : 0.46;
  if (t > LEO_IN + 1.5 && t < PULL) K.hud(ctx, t, { lv: 1, cls: t < ERR + 0.8 ? 'CLASSE: ...' : t < ASSIM + 4 ? 'CLASSE: ERRORE' : 'CLASSE: ERRORE · ABILITÀ: 1', clsCol: t > ERR + 0.8 ? '#ff6a7a' : undefined, hp, mp: t < ASSIM ? 0.0 : clamp((t - ASSIM) / 3), a: t < LEO_IN + 2 ? (t - LEO_IN - 1.5) / 0.5 : 1 });
  // mostro
  if (t > BURST + 0.6 && t < BURST + 3) K.notif(ctx, t, BURST + 0.6, BURST + 3, 'ATTENZIONE: MOSTRO LV 12 NELLA ZONA SICURA', { style: 'red', y: 250 });
  if (t > 51.9 && t < CLASH - 0.3) reticle(ctx, t, 51.9);
  if (t > CLASH && t < CLASH + 1.6) K.notif(ctx, t, CLASH + 0.1, CLASH + 1.6, 'HP -42%', { style: 'red', y: 250 });
  // assimilazione
  K.sysWindow(ctx, t, 62.7, 68.6, { title: 'NEMICO SCONFITTO', lines: [{ t: 'ABILITÀ SPECIALE SBLOCCATA', fs: 46, c: '#bff0ff' }, { t: 'ASSIMILAZIONE', fs: 92, c: '#5ad8ff' }], y: 260, w: 900, lh: 100, typed: 0.5 });
  K.sysWindow(ctx, t, 68.75, 74.3, { title: 'ASSIMILAZIONE · GRADO ???', lines: [{ t: 'Consente di acquisire', fs: 48 }, { t: 'frammenti delle abilità', fs: 48 }, { t: 'delle creature sconfitte.', fs: 48 }], y: 260, w: 900, lh: 70, typed: 0.4 });
  if (t > ADM + 0.3 && t < BLK) { ctx.save(); ctx.globalAlpha = 0.85 * clamp((t - ADM - 0.3) / 0.4); ctx.font = '900 30px Mont'; ctx.fillStyle = '#ff5a6a'; ctx.textAlign = 'left'; ctx.fillText('● REGISTRAZIONE · LIVELLO AMMINISTRATORE', 60, 120); ctx.restore(); }
}
function reticle(ctx, t, t0) {
  const c = K.partPos(S.plazaMon.crystal); const v = new K.THREE.Vector3(...c); v.project(camRef()); const X = (v.x * 0.5 + 0.5) * W, Y = (-v.y * 0.5 + 0.5) * H;
  const k = ease(clamp((t - t0) / 0.3)), r = lerp(260, 90, k) + 6 * Math.sin(t * 8); ctx.save(); ctx.strokeStyle = '#ff3a4a'; ctx.lineWidth = 6; ctx.shadowColor = '#ff3a4a'; ctx.shadowBlur = 16; ctx.globalAlpha = k;
  ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + t; ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * (r - 24), Y + Math.sin(a) * (r - 24)); ctx.lineTo(X + Math.cos(a) * (r + 30), Y + Math.sin(a) * (r + 30)); ctx.stroke(); }
  ctx.font = '900 38px Mont'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText('PUNTO DEBOLE', X, Y - r - 26); ctx.restore();
}
let CAMREF = null; const camRef = () => CAMREF;
function end(ctx, t) {
  if (t < ENDT) return;
  K.endCard(ctx, t, ENDT, { q: [{ t: 'CHI HA GIÀ VISTO', fs: 130 }, { t: 'QUESTO POTERE', fs: 150, c: '#5ad8ff' }, { t: 'PRIMA DI OGGI?', fs: 130 }], next: 'EPISODIO 2 →', tNext: ENDT + 1.6 });
}
function post(t) {
  const o = { vig: 0.42 };
  if (t < 0.25) o.black = 1 - t / 0.25;
  if (t > 3.9 && t < 4.05) o.impact = 1;
  if (t > 8.25 && t < 8.6) o.flash = (8.6 - t) / 0.35 * 0.8;
  if (t > ERR - 0.1 && t < ERR + 1.4) o.glitch = 0.7; if (t > 26.4 && t < 27.4) o.glitch = 0.35;
  if (t > BURST && t < BURST + 0.25) o.flash = (BURST + 0.25 - t) * 3;
  if (t > LUNGE + 0.05 && t < LUNGE + 0.7) { o.speed = 0.8; }
  if (t > CLASH && t < CLASH + 0.12) o.impact = 1; if (t > CLASH && t < CLASH + 0.5) { o.speed = 0.6; }
  if (t > LEAP && t < STAB) { o.speed = 1; o.scy = H * 0.4; }
  if (t > STAB && t < STAB + 0.1) o.impact = 1; if (t > STAB + 0.1 && t < STAB + 0.45) o.flash = (STAB + 0.45 - t) * 2.4;
  if (t > ASSIM && t < ASSIM + 0.4) o.flash = (ASSIM + 0.4 - t) * 1.2, o.flashCol = '#8ad8ff';
  if (t > EYES && t < EYES + 0.3) o.flash = 0.3, o.flashCol = '#5ab8ff';
  if (t > ADM - 0.25 && t < ADM) o.black = (t - ADM + 0.25) / 0.25;
  if (t > BLK - 0.6) o.glitch = (t - BLK + 0.6) * 1.2; if (t > BLK) o.black = 1;
  return o;
}
function fx() {
  const B = K.burst;
  // gancio
  for (let i = 0; i < 4; i++) B(1.0 + i * 0.7, [(i % 2 ? 3 : -4), 4 + i, -44], { n: 40, col: ['#ff9a3a', '#ffd06a', '#ff5a2a'], spd: 6, size: 0.25, life: 0.9, ring: false, glow: 1, gs: 5 });
  B(2.2, [4, 2.2, -36], { n: 50, col: ['#8a6aff', '#c8b0ff', '#ffffff'], spd: 7, size: 0.18, life: 0.8, glow: 1, gs: 4 });
  B(4.0, [-5, 1, -38], { n: 80, col: ['#8a7a6a', '#5a4a40', '#ffb070'], spd: 9, size: 0.35, life: 1.2, grav: 12, ring: true, ringR: 6, glow: 0 });
  K.slash(2.3, [-5, 2.2, -40], [0, 0.3, 0.6], { col: '#ffd08a', r: 2.0 });
  // cerimonia: pilastri
  [GU + 1.5, MA, AS, AR].forEach((t0, i) => B(t0 + 0.05, [0, 0.8, 0], { n: 50, col: [PCOL[i], '#ffffff'], spd: 3, shape: 'up', rad: 1.2, h0: 0.5, size: 0.08, life: 1.4, grav: 0, ring: true, ringR: 4, ringY: 0.65, glow: 1.2, gs: 4 }));
  B(ERR, [0, 1.5, 0], { n: 60, col: ['#ff2a3a', '#ff8a9a', '#ffffff'], spd: 5, size: 0.1, life: 0.8, ring: true, ringR: 6, ringY: 0.65, glow: 1, gs: 5 });
  // la casa sfondata
  B(BURST, [19, 2.5, -0.5], { n: 120, col: ['#e8dcc4', '#8a7a6a', '#5a3a26'], spd: 10, size: 0.35, life: 1.6, grav: 9, ring: true, ringR: 8, ringY: 0.1, glow: 0 });
  B(BURST + 0.1, [17, 1.0, -0.5], { n: 70, col: ['#9a8a7a', '#c8b8a8'], spd: 4, size: 0.6, life: 2.0, grav: -0.5, ring: false, glow: 0 });
  // combattimento
  B(LUNGE + 0.35, [2.2, 1.0, 1.6], { n: 40, col: ['#c8b8a8', '#8a7a6a'], spd: 5, size: 0.15, life: 0.7, ring: false, glow: 0 });
  B(CLASH + 0.02, [1.0, 1.6, 2.0], { n: 60, col: ['#ffffff', '#ffe08a', '#ffb03a'], spd: 9, size: 0.06, life: 0.5, ring: false, glow: 1.3, gs: 3 });
  K.slash(CLASH - 0.05, [1.4, 1.6, 2.0], [0.3, Math.PI / 2, 2.2], { col: '#ff8a6a', r: 1.6 });
  K.slash(STAB - 0.15, [4.9, 2.6, 0.9], [0, Math.PI / 2, -0.8], { col: '#bfe8ff', r: 1.8 });
  B(STAB, [5.2, 2.4, 0.9], { n: 140, col: ['#ff4a6a', '#ffffff', '#ff9aaa'], spd: 12, size: 0.1, life: 0.9, ring: true, ringR: 7, ringY: 2.4, glow: 2, gs: 8 });
  // dissoluzione in frammenti blu e assorbimento
  for (let i = 0; i < 5; i++) B(DISS + 0.2 + i * 0.4, [7.0 - i * 0.2, 1.2 + i * 0.2, 1.0], { n: 90, col: ['#4ab8ff', '#bfefff', '#1a6aff'], spd: 4, size: 0.12, life: 1.6, grav: -1, ring: false, glow: 1.2, gs: 5 });
  for (let i = 0; i < 10; i++) B(ASSIM - 0.6 + i * 0.32, [4.4 + 1.2 * Math.cos(i), 1.4 + 0.3 * Math.sin(i * 2), 1.0 + 1.2 * Math.sin(i)], { n: 22, col: ['#4ab8ff', '#e8fbff'], spd: 1.2, size: 0.06, life: 0.6, grav: 0, ring: false, glow: 0 });
  B(ASSIM, [4.4, 1.2, 1.0], { n: 60, col: ['#4ab8ff', '#e8fbff'], spd: 2.5, shape: 'up', rad: 1.6, size: 0.06, life: 2.2, grav: 0, ring: true, ringR: 5, ringY: 0.65, glow: 1.4, gs: 5 });
  B(EYES, [4.4, 1.6, 1.0], { n: 40, col: ['#4ab8ff', '#e8fbff'], spd: 3, size: 0.05, life: 1.0, ring: true, ringR: 3, ringY: 0.65, glow: 1, gs: 4 });
}
function cues() {
  const C = K.C, Mu = K.Mu;
  Mu(0, 'boss'); Mu(8.35, 'silence'); Mu(8.6, 'tension_soft'); Mu(CER, 'wonder'); Mu(LEO_IN, 'tension_soft'); Mu(ERR, 'silence'); Mu(26.4, 'tension'); Mu(LAUGH + 3.6, 'tension_soft'); Mu(36.4, 'silence'); Mu(BURST, 'boss');
  Mu(STAB, 'silence'); Mu(DISS + 1.2, 'wonder'); Mu(ASSIM, 'hope'); Mu(PULL, 'tension_soft'); Mu(ADM, 'tension'); Mu(BLK + 0.3, 'silence'); Mu(ENDT, 'tag');
  C(0, 'roar', 0.9); C(0, 'amb_night', 0.2, 0, 8); C(0.4, 'quake', 0.4, 0, 2); C(1.0, 'thunder_far', 0.4); C(1.7, 'whoosh', 0.5); C(2.2, 'spell', 0.6); C(2.3, 'sword', 0.6); C(3.9, 'impact', 0.9); C(4.0, 'thud_big', 0.7); C(5.0, 'roar_far', 0.5);
  C(6.2, 'sting', 0.6); C(8.3, 'whoosh_big', 0.6);
  C(CER, 'magic_gold', 0.5); C(GU + 1.5, 'levelup', 0.55); [MA, AS, AR].forEach(t0 => { C(t0, 'zoom_hit', 0.5); C(t0 + 0.05, 'spell', 0.45); }); C(LEO_IN + 1.4, 'portal', 0.4);
  C(ERR - 0.6, 'loading', 0.4, 0, 0.6); C(ERR, 'err_big', 0.9); C(ERR + 0.05, 'glitch', 0.7); C(26.4, 'err', 0.7); C(27.2, 'glitch', 0.4);
  C(LAUGH, 'cheer_small', 0.45, 0, 3.2);
  C(36.6, 'heartbeat', 0.5, 0, 1.8); C(37.4, 'rumble', 0.6, 0, 1.2);
  C(BURST, 'thud_big', 1.0); C(BURST, 'impact', 0.9); C(BURST + 0.7, 'roar', 1.0); C(FLEE, 'crowd_panic', 0.6, 0, 3.5); C(FLEE + 0.9, 'monster_step', 0.6); C(FALL, 'land', 0.6);
  C(LUNGE + 0.1, 'whoosh_big', 0.8); C(LUNGE + 0.35, 'roar', 0.6); C(LUNGE + 0.4, 'thud_big', 0.5); C(GRAB + 0.25, 'sword', 0.4); C(GUARD - 0.4, 'roar', 0.7); C(52.0, 'zoom_hit', 0.6);
  C(CLASH, 'hit', 0.9); C(CLASH + 0.02, 'sword', 0.8); C(CLASH + 0.1, 'impact', 0.7); C(BITE, 'roar', 0.6); C(BITE + 0.1, 'whoosh', 0.6); C(BITE + 0.45, 'steps_run', 0.5, 0, 2.0);
  C(LEAP, 'jump', 0.6); C(LEAP + 0.05, 'whoosh_big', 0.7); C(STAB, 'impact', 1.0); C(STAB, 'hit', 0.9); C(STAB + 0.05, 'zoom_hit', 0.8); C(STAB + 0.3, 'roar', 0.9);
  C(DISS + 0.3, 'sparkle', 0.5, 0, 2.5); C(DISS + 0.4, 'delete_big', 0.6); C(ASSIM - 0.3, 'magic_gold', 0.6); C(ASSIM, 'levelup', 0.8); C(ASSIM + 0.1, 'ui_open', 0.6); C(68.75, 'ui_open', 0.5); C(EYES, 'spell', 0.6); C(EYES + 0.05, 'hum', 0.3, 0, 5);
  C(PULL, 'whoosh', 0.5); C(ADM, 'hum', 0.35, 0, 3.6); C(ADM + 0.2, 'type', 0.3, 0, 1.5); C(81.2, 'zoom_hit', 0.5); C(BLK - 0.6, 'glitch', 0.6); C(ENDT + 0.2, 'sting', 0.6);
}
export async function init() {
  await K.start(1); S = K.S; K.meta.DUR = 87;
  // spada abbandonata sul pavimento della piazza
  const sw = K.S.leoSword.clone(); sw.visible = false; sw.position.set(-0.4, 0.64, 3.25); sw.rotation.set(-Math.PI / 2, 0, 0.7); S.scene.add(sw); S.floorSword = sw; sw.traverse(m => { m.visible = true; }); sw.visible = false;
  // macerie della casa sfondata
  S.debris = []; for (let i = 0; i < 16; i++) { const r = K.seeded(i + 5); const m = new K.THREE.Mesh(new K.THREE.BoxGeometry(0.5 + r() * 0.7, 0.3 + r() * 0.5, 0.4 + r() * 0.6), new K.THREE.MeshToonMaterial({ color: i % 3 ? '#e8dcc4' : '#5a3a26' })); m.userData = { x: 20 + r() * 2, y: 1 + r() * 3, z: -2 + r() * 3, vx: 4 + r() * 6, vy: 2 + r() * 4, vz: (r() - 0.5) * 4, w: 2 + r() * 4 }; m.castShadow = true; S.scene.add(m); S.debris.push(m); }
  SHOTS = mkShots(); fx();
  K.setEpisode({ endT: ENDT, env: (t) => K.envAt(EK, t), shots: SHOTS, stage, overlays, end, post, cues, skipSub: (i, l) => [3, 4, 5, 6, 7, 14, 15].includes(i) });
  CAMREF = (await import('./vx_engine.js')).CAM;
}
export function draw(ctx, t) { K.draw(ctx, t); }
