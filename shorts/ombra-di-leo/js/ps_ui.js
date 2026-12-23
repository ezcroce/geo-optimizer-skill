// IL PLAYER SBAGLIATO — interfaccia del videogioco disegnata sopra il 3D: barra della salute e livello di Nico, minimappa,
// inventario, cartellini con nome e livello sopra i giocatori, notifiche di sistema/errore, missioni, schede statistiche,
// finestre d'errore a cascata, l'interfaccia misteriosa (nera e rossa), l'occhio digitale, la mappa con la coordinata nascosta,
// il pannello «DUE SESSIONI ATTIVE». Tutto in funzione del tempo t.
import { THREE, CAM, W, H, clamp, ease, lerp, seeded, outlined, wrapText } from './vx_engine.js';
import { rr } from './nrb_engine.js';
const V = new THREE.Vector3();
const pop = (t, t0, d = 0.18) => { const k = clamp((t - t0) / d); return k < 1 ? 0.5 + 0.5 * ease(k) + 0.12 * Math.sin(k * Math.PI) : 1; };
const fade = (t, t0, t1, a = 0.15, b = 0.2) => clamp((t - t0) / a) * clamp((t1 - t) / b);

export function project(p) { V.set(p[0], p[1], p[2]).project(CAM); return [(V.x * 0.5 + 0.5) * W, (-V.y * 0.5 + 0.5) * H, V.z < 1 && V.z > -1]; }
export function headTop(A, dy = 0.55) { A.root.updateMatrixWorld(true); const m = A.headMesh || A.root; m.getWorldPosition(V); return [V.x, V.y + dy * (A.o?.scale ?? 1), V.z]; }

// cartellino del giocatore: nome, livello, barra della vita
export function tag(ctx, pos, name, lv, o = {}) {
  const [x, y, ok] = project(pos); if (!ok || x < -200 || x > W + 200 || y < -100 || y > H) return;
  const d = CAM.position.distanceTo(V.set(pos[0], pos[1], pos[2])); const s = clamp((o.size ?? 1) * 9 / Math.max(3, d), 0.32, 1.25); if (s < 0.33 && !o.force) return;
  ctx.save(); ctx.globalAlpha = (o.a ?? 1) * clamp((40 - d) / 10); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = '900 40px Mont'; const lvs = lv == null ? '' : `LV ${lv}`; const nw = ctx.measureText(name).width; ctx.font = '900 34px Mont'; const lw = lv == null ? 0 : ctx.measureText(lvs).width + 26; const w = nw + lw + 40;
  ctx.fillStyle = 'rgba(8,10,18,0.7)'; rr(ctx, -w / 2, -58, w, 62, 18); ctx.fill();
  ctx.textAlign = 'left'; ctx.font = '900 40px Mont'; ctx.fillStyle = o.col ?? '#ffffff'; ctx.fillText(name, -w / 2 + 20, -13);
  if (lv != null) { ctx.font = '900 34px Mont'; ctx.fillStyle = o.lvCol ?? (lv === '???' || lv === 'ERR' ? '#ff4a4a' : lv >= 50 ? '#ffd60a' : '#9aff8a'); ctx.fillText(lvs, -w / 2 + 20 + nw + 22, -14); }
  if (o.hp != null) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; rr(ctx, -w / 2 + 10, 10, w - 20, 14, 7); ctx.fill(); ctx.fillStyle = o.hp < 0.3 ? '#ff4a4a' : '#5ee05a'; rr(ctx, -w / 2 + 12, 12, (w - 24) * clamp(o.hp), 10, 5); ctx.fill(); }
  ctx.restore();
}

// HUD del giocatore (in alto a sinistra) + minimappa (in alto a destra) + barra degli oggetti (in basso)
export function hud(ctx, t, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  const j = o.glitch ? (seeded(Math.floor(t * 20))() - 0.5) * 30 * o.glitch : 0;
  ctx.translate(j, 0);
  // ritratto
  ctx.fillStyle = 'rgba(8,10,18,0.62)'; rr(ctx, 34, 150, 470, 150, 30); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3; rr(ctx, 34, 150, 470, 150, 30); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(110, 225, 56, 0, 6.283); ctx.clip(); ctx.fillStyle = '#f07a1e'; ctx.fillRect(54, 169, 112, 112); ctx.fillStyle = '#f2c79b'; ctx.fillRect(78, 190, 64, 58); ctx.fillStyle = '#6b4426'; ctx.fillRect(74, 180, 72, 20); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(94, 212, 8, 13); ctx.fillRect(118, 212, 8, 13); ctx.restore();
  ctx.strokeStyle = '#ff9a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(110, 225, 56, 0, 6.283); ctx.stroke();
  ctx.font = '900 40px Mont'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(o.name ?? 'NICO', 184, 200);
  const lv = o.lv ?? '1'; ctx.font = '900 32px Mont'; ctx.fillStyle = lv === '1' ? '#9aff8a' : '#ff4a4a'; ctx.fillText(`LV ${lv}`, 380, 200);
  const hp = o.hp ?? 1; ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(ctx, 184, 216, 296, 26, 13); ctx.fill(); ctx.fillStyle = hp < 0.3 ? '#ff4a4a' : '#5ee05a'; rr(ctx, 187, 219, 290 * hp, 20, 10); ctx.fill();
  ctx.font = '800 20px Mont'; ctx.fillStyle = '#fff'; ctx.fillText(o.hpTxt ?? `${Math.round(hp * 100)}/100`, 196, 237);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(ctx, 184, 252, 296, 16, 8); ctx.fill(); ctx.fillStyle = '#5ab8ff'; rr(ctx, 186, 254, 292 * (o.xp ?? 0.04), 12, 6); ctx.fill();
  ctx.font = '800 18px Mont'; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillText(o.xpTxt ?? 'XP 3/100', 186, 290);
  // minimappa
  if (o.map !== false) { const cx = W - 130, cy = 240; ctx.fillStyle = 'rgba(8,10,18,0.62)'; ctx.beginPath(); ctx.arc(cx, cy, 92, 0, 6.283); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 84, 0, 6.283); ctx.clip();
    ctx.fillStyle = '#4a7a3a'; ctx.fillRect(cx - 90, cy - 90, 180, 180); ctx.fillStyle = '#8a8a8a'; ctx.fillRect(cx - 30, cy - 30, 60, 60); ctx.fillStyle = '#c0a070'; ctx.fillRect(cx - 6, cy - 90, 12, 180); ctx.fillStyle = '#3a6ad0'; ctx.fillRect(cx - 8, cy - 8, 16, 16);
    for (const [dx, dy, c] of o.dots || [[30, -40, '#ff4a4a'], [-40, 20, '#ffd60a'], [44, 30, '#ffffff']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 7, 0, 6.283); ctx.fill(); }
    ctx.restore(); ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx + 9, cy + 9); ctx.lineTo(cx - 9, cy + 9); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 88, 0, 6.283); ctx.stroke();
    ctx.font = '900 24px Mont'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('N', cx, cy - 64); }
  // obiettivo
  if (o.goal) { ctx.font = '800 30px Mont'; const w = ctx.measureText(o.goal).width + 70; ctx.fillStyle = 'rgba(8,10,18,0.55)'; rr(ctx, 34, 318, w, 56, 16); ctx.fill(); ctx.fillStyle = '#ffd60a'; ctx.textAlign = 'left'; ctx.fillText('◆', 50, 357); ctx.fillStyle = '#fff'; ctx.fillText(o.goal, 86, 357); }
  // barra degli oggetti
  if (o.bar !== false) { const n = 6, sw = 104, x0 = W / 2 - n * sw / 2, y0 = 1672; for (let k = 0; k < n; k++) { const sel = k === (o.sel ?? 0); ctx.fillStyle = sel ? 'rgba(255,214,10,0.35)' : 'rgba(8,10,18,0.55)'; rr(ctx, x0 + k * sw + 6, y0, sw - 12, sw - 12, 16); ctx.fill(); ctx.strokeStyle = sel ? '#ffd60a' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = sel ? 5 : 3; rr(ctx, x0 + k * sw + 6, y0, sw - 12, sw - 12, 16); ctx.stroke();
      const it = (o.items || ['apple', 'fish', 'potion', '', '', ''])[k]; if (it) item(ctx, it, x0 + k * sw + sw / 2, y0 + sw / 2 - 6, 34); ctx.font = '800 20px Mont'; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.textAlign = 'left'; ctx.fillText(String(k + 1), x0 + k * sw + 16, y0 + 26); } }
  ctx.restore();
}
export function item(ctx, it, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  if (it === 'apple') { ctx.fillStyle = '#e02a2a'; ctx.beginPath(); ctx.arc(0, 4, s * 0.8, 0, 6.283); ctx.fill(); ctx.fillStyle = '#3aa34a'; ctx.fillRect(2, -s * 0.95, s * 0.5, s * 0.25); ctx.fillStyle = '#5a3a1a'; ctx.fillRect(-2, -s * 0.9, 4, s * 0.4); }
  else if (it === 'fish') { ctx.fillStyle = '#4a9ad8'; ctx.beginPath(); ctx.ellipse(-4, 0, s * 0.85, s * 0.45, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.moveTo(s * 0.6, 0); ctx.lineTo(s * 1.1, -s * 0.5); ctx.lineTo(s * 1.1, s * 0.5); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-s * 0.45, -4, 5, 0, 6.283); ctx.fill(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(-s * 0.45, -4, 2.5, 0, 6.283); ctx.fill(); }
  else if (it === 'potion') { ctx.fillStyle = '#ff4ab0'; ctx.beginPath(); ctx.arc(0, 8, s * 0.6, 0, 6.283); ctx.fill(); ctx.fillStyle = '#ddd'; ctx.fillRect(-6, -s * 0.8, 12, s * 0.6); }
  else if (it === 'sword') { ctx.rotate(-0.8); ctx.fillStyle = '#dfe6ee'; ctx.fillRect(-4, -s, 8, s * 1.4); ctx.fillStyle = '#f2c230'; ctx.fillRect(-14, s * 0.35, 28, 6); ctx.fillStyle = '#5a3a1e'; ctx.fillRect(-4, s * 0.4, 8, 16); }
  else if (it === 'key') { ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(-10, 0, 10, 0, 6.283); ctx.stroke(); ctx.fillStyle = '#f2c230'; ctx.fillRect(0, -3, 26, 7); ctx.fillRect(18, 3, 5, 9); }
  else if (it === 'map') { ctx.fillStyle = '#e8d8a8'; ctx.fillRect(-s * 0.8, -s * 0.6, s * 1.6, s * 1.2); ctx.strokeStyle = '#a03020'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(-s * 0.6, s * 0.4); ctx.lineTo(s * 0.5, -s * 0.3); ctx.stroke(); }
  else if (it === '?') { ctx.font = `900 ${s * 1.6}px Mont`; ctx.textAlign = 'center'; ctx.fillStyle = '#ff4a4a'; ctx.fillText('?', 0, s * 0.55); }
  ctx.restore();
}

// notifica centrale: tipo 'error' (rossa), 'sys' (azzurra), 'mission' (oro), 'ok' (verde)
const NCOL = { error: ['#ff3a3a', '#3a0606', 'ERRORE'], sys: ['#3ad8ff', '#04141c', 'SISTEMA'], mission: ['#ffd60a', '#1c1404', 'MISSIONE'], ok: ['#5ee05a', '#061c06', 'NOTIFICA'], dark: ['#ff2a2a', '#000000', '???'] };
export function notif(ctx, t, t0, t1, o) {
  if (t < t0 || t > t1) return; const [col, bg, hd] = NCOL[o.type || 'sys']; const k = pop(t, t0), a = fade(t, t0, t1, 0.08, 0.2);
  const j = (o.type === 'error' || o.shake) && t - t0 < 0.4 ? (seeded(Math.floor(t * 30))() - 0.5) * 24 : 0;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 + j + (o.dx ?? 0), o.y ?? 600); ctx.rotate(o.rot ?? 0); ctx.scale(k * (o.sc ?? 1), k * (o.sc ?? 1));
  ctx.font = `${o.fs ?? 78}px Luckiest`; const lines = []; for (const ln of o.text.split('\n')) lines.push(...wrapText(ctx, ln, o.maxW ?? 860)); const w = Math.max(...lines.map(l => ctx.measureText(l).width), 360) + 90, lh = (o.fs ?? 78) * 1.12, h = lines.length * lh + 120;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, -w / 2 + 10, -h / 2 + 14, w, h, 28); ctx.fill();
  ctx.fillStyle = bg; ctx.globalAlpha = a * 0.92; rr(ctx, -w / 2, -h / 2, w, h, 28); ctx.fill(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 8; rr(ctx, -w / 2, -h / 2, w, h, 28); ctx.stroke();
  ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 28); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, 66); ctx.restore();
  ctx.font = '900 40px Mont'; ctx.textAlign = 'left'; ctx.fillStyle = bg; ctx.fillText((o.type === 'error' ? '⚠ ' : o.type === 'mission' ? '★ ' : o.type === 'dark' ? '' : '● ') + (o.head ?? hd), -w / 2 + 28, -h / 2 + 47);
  if (o.type === 'error') { ctx.textAlign = 'right'; ctx.fillText('✕', w / 2 - 26, -h / 2 + 48); }
  ctx.textAlign = 'center'; ctx.font = `${o.fs ?? 78}px Luckiest`; const tn = o.type_ ? Math.floor(clamp((t - t0) / Math.max(0.3, o.text.length * 0.03)) * 999) : 999; let used = 0;
  lines.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, tn - used)); used += ln.length; ctx.fillStyle = o.txtCol ?? '#ffffff'; ctx.fillText(part, 0, -h / 2 + 66 + 30 + (i + 0.78) * lh); });
  ctx.restore();
}
// piccolo avviso in alto (toast)
export function toast(ctx, t, t0, t1, text, o = {}) {
  if (t < t0 || t > t1) return; const k = ease(clamp((t - t0) / 0.2)), a = clamp((t1 - t) / 0.25);
  ctx.save(); ctx.globalAlpha = a; ctx.font = '900 44px Mont'; const w = ctx.measureText(text).width + 110; const y = (o.y ?? 420) - (1 - k) * 60;
  ctx.fillStyle = 'rgba(8,10,18,0.78)'; rr(ctx, W / 2 - w / 2, y, w, 84, 42); ctx.fill(); ctx.strokeStyle = o.col ?? '#ffd60a'; ctx.lineWidth = 5; rr(ctx, W / 2 - w / 2, y, w, 84, 42); ctx.stroke();
  ctx.fillStyle = o.col ?? '#ffd60a'; ctx.textAlign = 'left'; ctx.fillText(o.icon ?? '★', W / 2 - w / 2 + 30, y + 57); ctx.fillStyle = '#fff'; ctx.fillText(text, W / 2 - w / 2 + 84, y + 57); ctx.restore();
}
// scheda statistiche: rows [[etichetta, valore, colore]] che compaiono una per riga
export function statCard(ctx, t, t0, t1, o) {
  if (t < t0 || t > t1) return; const k = pop(t, t0, 0.2), a = fade(t, t0, t1, 0.1, 0.2), rows = o.rows, rowH = o.rowH ?? 86, w = o.w ?? 760, h = 150 + rows.length * rowH;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(o.x ?? W / 2, o.y ?? 760); ctx.rotate(o.rot ?? -0.02); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(6,8,16,0.88)'; rr(ctx, -w / 2, -h / 2, w, h, 30); ctx.fill(); ctx.strokeStyle = o.col ?? '#5ff0ff'; ctx.lineWidth = 6; rr(ctx, -w / 2, -h / 2, w, h, 30); ctx.stroke();
  ctx.font = `${o.tfs ?? 70}px Luckiest`; ctx.textAlign = 'center'; ctx.fillStyle = o.col ?? '#5ff0ff'; ctx.fillText(o.title, 0, -h / 2 + 92);
  rows.forEach(([lab, val, col], i) => { const tr = t0 + (o.d0 ?? 0.35) + i * (o.dt ?? 0.45); if (t < tr) return; const kk = ease(clamp((t - tr) / 0.15)); const y = -h / 2 + 150 + i * rowH + rowH * 0.62;
    ctx.globalAlpha = a * kk; ctx.textAlign = 'left'; ctx.font = `${o.fs ?? 58}px Luckiest`; ctx.fillStyle = '#ffffff'; ctx.fillText(lab, -w / 2 + 44, y);
    ctx.textAlign = 'right'; ctx.fillStyle = col ?? '#ffd60a'; let v = val; if (val.endsWith('...')) v = val.slice(0, -3) + '.'.repeat(1 + Math.floor((t * 3) % 3)); ctx.fillText(v, w / 2 - 44, y); });
  ctx.restore();
}
// inventario che si apre e poi si blocca
export function inventory(ctx, t, t0, t1, o = {}) {
  if (t < t0 || t > t1) return; const k = pop(t, t0, 0.2), a = fade(t, t0, t1, 0.08, 0.15), fr = o.freeze != null && t > o.freeze;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, o.y ?? 820); ctx.scale(k, k);
  const w = 780, h = 600; ctx.fillStyle = 'rgba(22,16,10,0.92)'; rr(ctx, -w / 2, -h / 2, w, h, 30); ctx.fill(); ctx.strokeStyle = '#c8a060'; ctx.lineWidth = 7; rr(ctx, -w / 2, -h / 2, w, h, 30); ctx.stroke();
  ctx.font = '70px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd88a'; ctx.fillText('INVENTARIO', 0, -h / 2 + 88);
  const its = ['apple', 'fish', 'potion', '', '', '', '', '', '', '', '', '']; for (let i = 0; i < 12; i++) { const cx = -w / 2 + 110 + (i % 4) * 187, cy = -h / 2 + 190 + Math.floor(i / 4) * 140; ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, cx - 70, cy - 58, 140, 120, 16); ctx.fill(); if (its[i]) item(ctx, its[i], cx, cy, 36); }
  if (fr) { const r = seeded(Math.floor(t * 18)); for (let i = 0; i < 9; i++) { const y = -h / 2 + r() * h, hh = 10 + r() * 50; ctx.fillStyle = ['rgba(255,40,80,0.55)', 'rgba(40,255,255,0.45)', 'rgba(255,255,255,0.4)'][i % 3]; ctx.fillRect(-w / 2 + (r() - 0.5) * 80, y, w, hh); }
    ctx.font = '900 46px Mont'; ctx.fillStyle = '#ff4a4a'; ctx.fillText('NON RISPONDE', 0, h / 2 - 34); }
  ctx.restore();
}
// finestre d'errore a cascata: list [{t, text}]
export function errStack(ctx, t, list, t1, o = {}) {
  if (t > t1) return; list.forEach((e, i) => { if (t < e.t) return; const k = pop(t, e.t, 0.12); const x = W / 2 + (i - (list.length - 1) / 2) * 34 + (o.dx ?? 0), y = (o.y ?? 560) + i * 150;
    ctx.save(); ctx.translate(x + (t - e.t < 0.25 ? (seeded(Math.floor(t * 40) + i)() - 0.5) * 20 : 0), y); ctx.rotate((i % 2 ? 1 : -1) * 0.025); ctx.scale(k, k);
    const w = 900, h = 140; ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, -w / 2 + 10, -h / 2 + 12, w, h, 16); ctx.fill(); ctx.fillStyle = '#1a0408'; rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.strokeStyle = '#ff3a3a'; ctx.lineWidth = 6; rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.stroke();
    ctx.fillStyle = '#ff3a3a'; ctx.beginPath(); ctx.moveTo(-w / 2 + 60, -30); ctx.lineTo(-w / 2 + 98, 36); ctx.lineTo(-w / 2 + 22, 36); ctx.fill(); ctx.fillStyle = '#1a0408'; ctx.font = '900 46px Mont'; ctx.textAlign = 'center'; ctx.fillText('!', -w / 2 + 60, 28);
    ctx.font = `${e.fs ?? 64}px Luckiest`; ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.fillText(e.text, -w / 2 + 128, 24); ctx.restore(); });
}
// l'interfaccia misteriosa (ep. 1): nero, griglia rossa, cerchio che scansiona, onda della voce, testi rossi
export function sysUI(ctx, t, t0, t1, o) {
  if (t < t0 || t > t1) return; const u = t - t0; ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.16; ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = (u * 30) % 60; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 1; const cx = W / 2, cy = 700; ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 5; for (const r of [150, 230]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.stroke(); }
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(u * 2.2); const g = ctx.createLinearGradient(0, 0, 230, 0); g.addColorStop(0, 'rgba(255,40,40,0.6)'); g.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 230, -0.5, 0); ctx.fill(); ctx.restore();
  const found = u > (o.found ?? 1.0); ctx.fillStyle = found ? '#ff2a2a' : 'rgba(255,40,40,0.4)'; ctx.beginPath(); ctx.arc(cx + 70, cy - 60, found ? 16 + 4 * Math.sin(u * 12) : 8, 0, 6.283); ctx.fill();
  ctx.font = '900 34px Mont'; ctx.textAlign = 'left'; ctx.fillStyle = '#ff5a5a'; ctx.fillText('SCANSIONE SERVER... ' + Math.min(100, Math.floor(u * 70)) + '%', 80, 340); ctx.textAlign = 'right'; ctx.fillText('ID: ????????', W - 80, 340);
  // onda della voce
  const vo = o.voice || 0; ctx.strokeStyle = '#ff3a3a'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = 120; x <= W - 120; x += 10) { const y = 1070 + Math.sin(x * 0.05 + u * 20) * vo * 70 * Math.sin((x - 120) / (W - 240) * Math.PI); x === 120 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  (o.lines || []).forEach((l) => { if (u < l.t) return; const n = Math.floor(clamp((u - l.t) / Math.max(0.3, l.text.length * 0.035)) * l.text.length); const fs = l.fs ?? 92; ctx.font = `${fs}px Luckiest`; ctx.textAlign = 'center';
    const jj = u - l.t < 0.3 ? (seeded(Math.floor(t * 30))() - 0.5) * 16 : 0; const s = l.text.slice(0, n); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#7a0000'; ctx.fillText(s, cx + jj + 5, l.y); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = l.col ?? '#ff2a2a'; ctx.fillText(s, cx + jj, l.y); });
  ctx.restore();
}
// l'occhio digitale che si apre nel buio
export function digitalEye(ctx, t, t0, o = {}) {
  if (t < t0) return; const u = t - t0, op = ease(clamp((u - 0.25) / 0.7)), cx = W / 2, cy = o.y ?? 820, rw = 330, rh = 170 * op;
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); if (op <= 0) { ctx.restore(); return; }
  ctx.beginPath(); ctx.moveTo(cx - rw, cy); ctx.quadraticCurveTo(cx, cy - rh * 2, cx + rw, cy); ctx.quadraticCurveTo(cx, cy + rh * 2, cx - rw, cy); ctx.closePath(); ctx.save(); ctx.clip();
  ctx.fillStyle = '#0a0004'; ctx.fillRect(cx - rw, cy - 400, rw * 2, 800); const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 170); g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, '#ff3a3a'); g.addColorStop(0.6, '#7a0010'); g.addColorStop(1, '#1a0004'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + Math.sin(u * 1.3) * 10, cy, 160, 0, 6.283); ctx.fill();
  ctx.strokeStyle = 'rgba(255,120,120,0.5)'; ctx.lineWidth = 3; for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70); ctx.lineTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150); ctx.stroke(); }
  ctx.fillStyle = '#000'; ctx.fillRect(cx - 18, cy - 70 * (0.6 + 0.4 * op), 36, 140 * (0.6 + 0.4 * op));
  const r = seeded(Math.floor(t * 12)); for (let k = 0; k < 14; k++) { ctx.fillStyle = r() < 0.5 ? 'rgba(255,40,40,0.5)' : 'rgba(0,0,0,0.7)'; ctx.fillRect(cx - rw + r() * rw * 2, cy - 200 + r() * 400, 20 + r() * 60, 6 + r() * 10); }
  ctx.restore(); ctx.strokeStyle = '#ff2a2a'; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
}
// mappa del mondo con la coordinata nascosta (ep. 2)
export function worldMap(ctx, t, t0, t1, o = {}) {
  if (t < t0 || t > t1) return; const k = pop(t, t0, 0.2), a = fade(t, t0, t1, 0.12, 0.2); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, o.y ?? 760); ctx.scale(k, k);
  const w = 900, h = 640; ctx.fillStyle = '#d8c48a'; rr(ctx, -w / 2, -h / 2, w, h, 20); ctx.fill(); ctx.strokeStyle = '#6a4a20'; ctx.lineWidth = 10; rr(ctx, -w / 2, -h / 2, w, h, 20); ctx.stroke();
  const r = seeded(9); for (let i = 0; i < 26; i++) { ctx.fillStyle = r() < 0.6 ? '#7aa860' : '#5a8ac8'; ctx.beginPath(); ctx.ellipse(-w / 2 + 60 + r() * (w - 120), -h / 2 + 60 + r() * (h - 160), 30 + r() * 60, 20 + r() * 40, r() * 3, 0, 6.283); ctx.fill(); }
  ctx.font = '50px Luckiest'; ctx.textAlign = 'center'; ctx.fillStyle = '#4a2a10'; ctx.fillText('MAPPA DI PLAYWORLD', 0, -h / 2 + 64);
  const u = t - t0; if (u > (o.reveal ?? 1.2)) { const kk = clamp((u - (o.reveal ?? 1.2)) / 0.5); ctx.globalAlpha = a * kk; ctx.fillStyle = '#1a0004'; rr(ctx, -w / 2 + 40, h / 2 - 140, w - 80, 110, 16); ctx.fill(); ctx.fillStyle = (u * 3) % 1 < 0.6 ? '#ff3a3a' : '#ffffff'; ctx.font = '62px Luckiest'; ctx.fillText('X: 0  Y: -0  Z: 0', 0, h / 2 - 64);
    ctx.fillStyle = '#ff3a3a'; ctx.beginPath(); ctx.arc(-60, 40, 14 + 5 * Math.sin(u * 10), 0, 6.283); ctx.fill(); }
  ctx.restore();
}
// pannello delle sessioni (ep. 3)
export function sessions(ctx, t, t0, o = {}) {
  if (t < t0) return; const u = t - t0; ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const rows = [['DUE SESSIONI ATTIVE', '#ffffff', 0.0, 96], ['PLAYER 1: NICO', '#ff9a3a', 0.9, 104], ['PLAYER 2: NICO', '#ff3a3a', 1.7, 104]];
  rows.forEach(([s, c, d, fs], i) => { if (u < d) return; const k = pop(t, t0 + d, 0.15); const y = (o.y ?? 560) + i * 170; ctx.save(); ctx.translate(W / 2 + (i === 2 && u - d < 0.6 ? (seeded(Math.floor(t * 30))() - 0.5) * 22 : 0), y); ctx.scale(k, k);
    if (i) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; rr(ctx, -440, -96, 880, 136, 22); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 6; rr(ctx, -440, -96, 880, 136, 22); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-380, -28, 16, 0, 6.283); ctx.fill(); }
    ctx.font = `${fs}px Luckiest`; ctx.textAlign = 'center'; ctx.fillStyle = c; ctx.fillText(s, i ? 30 : 0, 6); ctx.restore(); });
  ctx.restore();
}
