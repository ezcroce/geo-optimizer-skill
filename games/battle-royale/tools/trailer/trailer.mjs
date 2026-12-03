// Trailer di Arena Royale: scene scriptate, un frame alla volta (il ciclo del gioco è fermo), JPEG in OUT/
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const exe = await chromium.executablePath();
const W = Number(process.env.W || 1280), H = Number(process.env.H || 720);
const STEP = Number(process.env.STEP || 1);          // anteprima: si disegna 1 frame ogni STEP
const OUT = process.env.OUT || '/tmp/trailer/frames';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, '--use-gl=angle', '--use-angle=swiftshader'], headless: true, protocolTimeout: 3600000, defaultViewport: { width: W, height: H } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
page.on('console', m => { if (/^(BOTS|BUILD)/.test(m.text())) console.log(m.text()); if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) errs.push(m.text()); });
const gfx = { preset: 'alto', scale: 1, shadows: process.env.SH || 'medium', texq: 'high', aniso: 8, aa: process.env.AA || 'fxaa', bloom: true, ao: false, view: 1, grass: 1, dynRes: false, fpsCap: 0 };
await page.evaluateOnNewDocument((g) => { localStorage.setItem('arenaRoyale', JSON.stringify({ fs: false, gfx: g, vol: 0, name: 'Tu', skin: 'recluta' })); localStorage.setItem('arenaNews', 'v99'); }, gfx);
await page.goto('http://localhost:8080/gioco.html', { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__game, { timeout: 300000 });
await page.evaluate(async () => {
  const g = window.__game, { G } = g;
  await g.startMatch();
  window.requestAnimationFrame = () => 0;   // ferma il ciclo del gioco: i frame li comandiamo noi
  await new Promise(r => setTimeout(r, 300));
  // orologio virtuale: vento, acqua e animazioni avanzano di 1/24 s per frame (non del tempo reale di disegno)
  { let vt = performance.now(); performance.now = () => (vt += 0.0005); window.__vtick = () => { vt += 1000 / 24; }; }
  for (const id of ['hud', 'crosshair', 'touch', 'msg', 'killfeed', 'minimap']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  const V = (x, y, z) => new g.camera.position.constructor(x, y, z);
  const sm = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const H = window.__H = {
    g, G, V, sm, cam: g.camera, ctl: false,
    hgt: (x, z) => g.terrainHeight(x, z),
    look(px, py, pz, tx, ty, tz, fov = 60) { const c = g.camera; c.position.set(px, py, pz); c.lookAt(tx, ty, tz); if (Math.abs(c.fov - fov) > 0.01) { c.fov = fov; c.updateProjectionMatrix(); } c.far = 4000; c.updateProjectionMatrix(); c.updateMatrixWorld(); H.ctl = true; },
    give(c, id, slot = 0) { const d = g.WEAPONS[id]; c.slots[slot] = { kind: 'weapon', id, rarity: 3, mag: d.mag }; c.ammo[d.ammo] = 999; c.active = -1; c.setActive(slot); },
    place(c, x, z, yaw = 0) { c.alive = true; c.mode = 'ground'; c.pos.set(x, H.hgt(x, z) + 0.05, z); c.vel.set(0, 0, 0); c.m.root.visible = true; c.onGround = true; c.yaw = yaw; if (c.glider) c.glider.visible = false; },
    hide(c) { c.alive = false; c.m.root.visible = false; c.pos.set(0, -500, 0); c.mode = 'ground'; },
    yawTo(a, b) { return Math.atan2(b.x - a.x, b.z - a.z); },
    fogK: 1,
    findOpen(xs, zs, rad = 13, avoid = null) {
      for (const x of xs) for (const z of zs) {
        if (avoid && Math.hypot(x - avoid[0], z - avoid[1]) < 60) continue;
        let ok = true; const h0 = H.hgt(x, z);
        if (h0 < g.WATER_LEVEL + 1) continue;
        for (const [dx, dz] of [[10, 0], [-10, 0], [0, 10], [0, -10], [16, 0]]) if (Math.abs(H.hgt(x + dx, z + dz) - h0) > 1.2 || H.hgt(x + dx, z + dz) < g.WATER_LEVEL + 1) ok = false;
        if (!ok) continue;
        for (const ch of g.world.chunks.values()) {
          if (Math.abs(ch.x0 + 12.5 - x) > 45 || Math.abs(ch.z0 + 12.5 - z) > 45) continue;
          for (const t of [...(ch.trees || []), ...(ch.rocks || []), ...(ch.houses || []), ...(ch.specials || []), ...(ch.props || [])]) if (t && t.x !== undefined && Math.hypot(t.x - x, t.z - z) < rad) { ok = false; break; }
          if (!ok) break;
        }
        if (ok) return [x, z];
      }
      return null;
    },
    range: (a, b, st) => { const r = []; for (let v = a; v <= b; v += st) r.push(v); return r; },
    warm() { for (let i = 0; i < 4; i++) g.world.update(g.camera.position, 4000); },
    step(dt) {
      H.ctl = false; window.__vtick();
      g.update(dt);
      g.pressed.clear(); g.mouse.leftPressed = false;
    },
    snap() {
      g.world.update(g.camera.position, 80);
      g.scene.fog.near *= H.fogK; g.scene.fog.far *= H.fogK;
      g.renderer.shadowMap.autoUpdate = true;
      g.gfx.render(g.scene, g.camera);
      return g.renderer.domElement.toDataURL('image/jpeg', 0.93);
    },
  };
  G.player.hp = 1e9; G.player.shield = 100;
});

// ── scene ── setup(H) una volta; frame(H, f, n, k) prima di ogni update (input), cam(H, f, n, k) dopo (telecamera)
const S = [];
const scene = (name, n, setup, frame, cam) => S.push({ name, n, setup: setup || '', frame: frame || '', cam: cam || '' });

// 1. apertura: dal cielo fotografico giù sull'isola (il bus vola già)
scene('intro', 96, `H.G.bus.t = 3; H.fogK = 1.7;`, ``, `
  const e = H.sm(k);
  const pz = 760 - 260 * e, py = 250 - 40 * e;
  H.look(-60, py, pz, 0, 420 - 420 * H.sm(k * 1.15), 0, 62);`);
// 2. il bus della battaglia
scene('bus', 84, `H.G.bus.t = 7; H.fogK = 1.4;`, ``, `
  const b = H.G.bus.pos, a = 2.2 + k * 0.9, d = 24 - k * 4;
  H.look(b.x + Math.cos(a) * d, b.y + 4 - k * 3, b.z + Math.sin(a) * d, b.x, b.y + 1, b.z, 55);`);
// 3. salto: il giocatore e decine di bot in caduta, poi i deltaplani
scene('jump', 108, `
  const G = H.G, p = G.player, b = G.bus.pos;
  const x0 = -20, z0 = 180, y0 = H.hgt(x0, z0) + 150;
  H.g.jumpFromBus(p); p.pos.set(x0, y0, z0); p.vel.set(0, -12, 0);
  H.jumpers = [];
  let i = 0;
  for (const c of G.chars) if (c !== p && c.alive && c.mode === 'bus' && i < 45) {
    H.g.jumpFromBus(c); i++;
    c.pos.set(x0 + (Math.random() - 0.5) * 120, y0 - 10 + Math.random() * 30, z0 + 20 + Math.random() * 110);
    c.vel.set(0, -10 - Math.random() * 10, 0); H.jumpers.push(c);
  }
  G.camYaw = 0; G.camPitch = -0.35; H.g.keys.KeyW = true;`,
`if (f === 30) H.g.pressed.add('Space');`,
`const p = H.G.player.pos, gl = H.G.player.mode === 'glide';
  const back = gl ? 9 : 7, up = gl ? 4.5 : 3 + k * 2;
  H.look(p.x + 2.5, p.y + up, p.z - back, p.x, p.y + (gl ? 1.5 : -2), p.z + 14, 68);`);
// 4. città dall'alto (gru che scende)
scene('town', 96, `H.fogK = 1.5; H.G.player.mode === 'ground' || H.place(H.G.player, -20, 180); H.g.keys.KeyW = false;
  for (const c of H.jumpers) H.hide(c);`, ``, `
  const t = H.g.TOWNS.find(t => t.name === 'Paese Pazzo'), e = H.sm(k);
  const a = 0.9 + k * 0.5, d = 150 - 70 * e;
  H.look(t.x + Math.cos(a) * d, t.h + 70 - 40 * e, t.z + Math.sin(a) * d, t.x, t.h + 4, t.z, 55);`);
// 5. fattoria con il silo nel deserto
scene('farm', 72, `H.fogK = 1.2;`, ``, `
  const sx = 153.2, sz = 358, sh = H.hgt(sx, sz);
  const a = -0.5 + k * 0.9, d = 30;
  H.look(sx + Math.cos(a) * d, sh + 7, sz + Math.sin(a) * d, sx, sh + 5, sz, 55);`);
// 6. castello
scene('castle', 72, `H.fogK = 1.5;`, ``, `
  const t = H.g.TOWNS.find(t => t.name === 'Castello Cosmico');
  const a = 2.4 + k * 0.6, d = 105;
  H.look(t.x + Math.cos(a) * d, t.h + 42, t.z + Math.sin(a) * d, t.x, t.h + 10, t.z, 55);`);
// 7. combattimento nel Colosseo (di lato, lontano dalla statua centrale)
scene('combat', 144, `
  H.fogK = 1;
  const G = H.G, p = G.player;
  for (const c of G.chars) if (c !== p && c.alive && c.mode === 'bus') H.hide(c);
  const sp = H.spotC = H.findOpen(H.range(-150, 150, 7), H.range(60, 230, 7), 17) || [-60, 120];
  console.log('BUILD COMBAT SPOT', JSON.stringify(sp));
  H.place(p, sp[0] - 6, sp[1], Math.PI / 2); H.give(p, 'ar', 0); H.give(p, 'rocket', 1); p.setActive(0);
  const cand = G.chars.filter(c => c !== p && !/garg|boss|mostro|demon/i.test(String(c.skin) + ' ' + (c.cos && JSON.stringify(c.cos))));
  const bots = [cand[3], cand[7]];
  H.bots = bots; console.log('BOTS', bots.map(c => c.skin + ' ' + JSON.stringify(c.cos)).join(' | '));
  H.place(bots[0], sp[0] + 5, sp[1] + 3, -Math.PI / 2); H.place(bots[1], sp[0] + 8, sp[1] - 4, -Math.PI / 2);
  for (const c of bots) { H.give(c, 'smg', 0); c.hp = 1e6; c.shield = 100; if (c.ai) { c.ai.target = p; c.ai.alert = 5; c.ai.lastSeen = G.time; } }
  G.camYaw = H.yawTo(p.pos, bots[0].pos); G.camPitch = 0;`,
`const G = H.G, p = G.player, tg = H.bots[f < 80 ? 0 : 1];
  const ty = H.yawTo(p.pos, tg.pos), d = Math.hypot(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z);
  let dy = ty - G.camYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  G.camYaw += dy * 0.3; G.camPitch = Math.atan2(tg.pos.y - p.pos.y - 0.3, d) * 0.8;
  H.g.mouse.right = f > 70; H.g.mouse.left = (f % 40) < 28;
  H.g.keys.KeyD = f < 60 && (f % 30) < 15; H.g.keys.KeyA = f < 60 && (f % 30) >= 15;`,
`if (f < 72) { const p = H.G.player.pos, m = H.bots[0].pos, m2 = H.bots[1].pos;
    const s = f / 71, dx = m.x - p.x, dz = m.z - p.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    const side = 1.3 - s * 0.6, back = 2.8;
    H.look(p.x - ux * back + uz * side, p.y + 1.9, p.z - uz * back - ux * side, p.x + (m.x - p.x) * 0.5, p.y + 0.9, p.z + (m.z - p.z) * 0.5, 50); }`);
// 8. razzo ed esplosione
scene('boom', 60, `
  const G = H.G, p = G.player; H.g.mouse.left = false; H.g.mouse.right = false; H.g.keys.KeyA = H.g.keys.KeyD = false;
  p.setActive(1); for (const c of H.bots) { c.hp = 100; c.shield = 0; }`,
`const G = H.G, p = G.player, tg = H.bots[0];
  G.camYaw = H.yawTo(p.pos, tg.pos); G.camPitch = -0.04; H.g.mouse.right = f < 14;
  if (f === 10) H.g.mouse.leftPressed = true;
  if (f === 22) H.g.explode(tg.pos.clone().add(H.V(0, 0.5, 0)), p, 200, 6);`,
`const p = H.G.player.pos, m = H.bots[0].pos;
  const dx = m.x - p.x, dz = m.z - p.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
  H.look(p.x - ux * 4 + uz * 1.6, p.y + 2.1, p.z - uz * 4 - ux * 1.6, m.x, m.y + 1, m.z, 48);`);
// 9. costruzione in un prato aperto
scene('build', 84, `
  const G = H.G, p = G.player;
  let best = H.findOpen(H.range(-150, 150, 7), H.range(60, 230, 7), 20, H.spotC);
  for (let x = 0; x < 0; x++) for (let z = 80; z <= 200; z += 6) {
    let ok = true; const h0 = H.hgt(x, z);
    if (h0 < H.g.WATER_LEVEL + 1) continue;
    for (const [dx, dz] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) if (Math.abs(H.hgt(x + dx, z + dz) - h0) > 1.2) ok = false;
    if (!ok) continue;
    for (const ch of H.g.world.chunks.values()) {
      if (Math.abs(ch.x0 + 12.5 - x) > 40 || Math.abs(ch.z0 + 12.5 - z) > 40) continue;
      for (const t of [...(ch.trees || []), ...(ch.rocks || []), ...(ch.houses || []), ...(ch.specials || [])]) if (Math.hypot(t.x - x, t.z - z) < 13) { ok = false; break; }
      if (!ok) break;
    }
    if (ok) { best = [x, z]; break; }
  }
  console.log('BUILD SPOT', JSON.stringify(best));
  best = best || [-60, 120];
  H.place(p, best[0], best[1], 0); p.mats = 999; p.setActive(0);
  for (const c of H.bots) H.hide(c);
  H.g.toggleBuild(true); H.g.setPiece('wall'); G.camYaw = 0; G.camPitch = -0.1;`,
`const G = H.G, p = G.player;
  if (f % 9 === 4 && f < 76) {
    const i = (f - 4) / 9; const pc = ['wall', 'wall', 'wall', 'wall', 'ramp', 'floor', 'wall', 'wall', 'ramp'][i] || 'wall';
    H.g.setPiece(pc); G.camYaw = [0, Math.PI / 2, Math.PI, -Math.PI / 2, 0, 0, Math.PI / 2, -Math.PI / 2, Math.PI][i] || 0;
    G.camPitch = pc === 'floor' ? 0.5 : -0.1;
    H.g.update(0.0001); H.g.placeWall(p);
  }`,
`const p = H.G.player.pos, a = -2.2 + k * 1.4, d = 8 - k * 1;
  H.look(p.x + Math.cos(a) * d, p.y + 9, p.z + Math.sin(a) * d, p.x, p.y + 1.2, p.z, 58);`);
// 10. la tempesta: dal Colosseo verso il muro viola che avanza
scene('storm', 84, `
  const G = H.G; H.g.toggleBuild(false); H.fogK = 1.3;
  G.storm.state = 'wait'; G.storm.timer = 999; G.storm.cx = 0; G.storm.cz = 0; G.storm.r = 120;`,
`H.G.storm.r = 120 - k * 22;`,
`const e = H.sm(k);
  H.look(-45 - 8 * e, 22, 60, -160, 6, 30, 62);`);
// 11. finale sul Colosseo
scene('end', 132, `H.fogK = 1.7; H.G.storm.r = 1200; H.G.storm.cx = 0; H.G.storm.cz = 0;`, ``, `
  const a = 0.6 + k * 0.5, d = 170 - k * 25;
  H.look(Math.cos(a) * d, 70 - k * 12, Math.sin(a) * d, 0, 18, 0, 55);`);

let fi = 0;
const timing = [];
const t00 = Date.now();
for (const sc of S) {
  const skip = ONLY && !ONLY.includes(sc.name);
  await page.evaluate(`(() => { const H = window.__H; { ${sc.setup} } { const f = 0, n = ${sc.n}, k = 0; ${sc.cam} } H.warm(); })()`);
  const t0 = Date.now();
  for (let f = 0; f < sc.n; f++) {
    const draw = !skip && (fi % STEP === 0);
    const url = await page.evaluate(`(() => { const H = window.__H, f = ${f}, n = ${sc.n}, k = ${f} / ${Math.max(1, sc.n - 1)};
      { ${sc.frame} }
      H.step(1 / 24);
      { ${sc.cam} }
      return ${draw ? 'H.snap()' : 'null'}; })()`);
    if (url) fs.writeFileSync(`${OUT}/${String(fi).padStart(5, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
    fi++;
    if (f % 24 === 0) console.log(sc.name, f, '/', sc.n, 'tot', fi, ((Date.now() - t00) / 1000).toFixed(0) + 's');
  }
  timing.push(`${sc.name}:${sc.n}f ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  fs.writeFileSync(`${OUT}/scenes.json`, JSON.stringify(S.map(s => ({ name: s.name, n: s.n }))));
}
console.log('timing', timing.join(' | '));
console.log(errs.slice(0, 15).join('\n') || 'no errors');
await browser.close();
