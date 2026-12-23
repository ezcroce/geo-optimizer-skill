// Rendering deterministico frame per frame con Chromium headless (Canvas 2D).
// Uso:  node render.mjs sheet out.png              -> tavola personaggi
//       node render.mjs still out.png 12.5 [13 ...]  -> singoli frame (anteprima)
//       FPS=30 FROM=0 TO=60 STEP=1 node render.mjs video /tmp/q/frames
//       M=p2a node render.mjs still out.jpg 10 20   -> altri episodi (js/p2a.js)
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const port = srv.address().port;

const [mode, out, ...rest] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true, protocolTimeout: 3600000 });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); else console.log('[page]', m.text()); });
const m = process.env.M || (['sheet', 'thumb'].includes(mode) ? mode : 'video');   // M=p2a / p2b / thumb_p2a ... per gli altri episodi
await page.goto(`http://127.0.0.1:${port}/stage.html?m=${m}`, { waitUntil: 'load' });
for (let i = 0; i < 600 && !errs.length; i++) { if (await page.evaluate(() => !!window.__ready)) break; await new Promise(r => setTimeout(r, 100)); }
if (errs.length) { console.error(errs.join('\n')); }
const { W, H } = await page.evaluate(() => ({ W: document.getElementById('c').width, H: document.getElementById('c').height }));
await page.setViewport({ width: W, height: H });
const grab = async (file, q = 92) => {
  const b64 = await page.evaluate((jpg, q) => (document.getElementById('c').getContext('2d').getImageData(0, 0, 1, 1), document.getElementById('c')).toDataURL(jpg ? 'image/jpeg' : 'image/png', q / 100).split(',')[1], file.endsWith('.jpg'), q);
  fs.writeFileSync(file, Buffer.from(b64, 'base64'));
};
if (['sheet', 'thumb'].includes(mode)) { await grab(out); console.log('ok', out); }
else if (mode === 'meta') { fs.writeFileSync(out, JSON.stringify(await page.evaluate(() => window.meta))); console.log('ok', out); }
else if (mode === 'still') {
  for (const [i, t] of rest.entries()) { await page.evaluate(t => window.frame(t), Number(t)); const f = rest.length > 1 ? out.replace(/(\.\w+)$/, `_${String(i).padStart(2, '0')}$1`) : out; await grab(f); }
  console.log('ok', rest.length);
} else if (mode === 'prof') {          // node render.mjs prof - t1 t2 ...  -> ms per disegno e per codifica JPEG
  for (const t of rest) {
    const d = await page.evaluate(t => { const c = document.getElementById('c').getContext('2d'); const a = performance.now(); window.frame(t); c.getImageData(0, 0, 1, 1); window.frame(t + 0.042); c.getImageData(0, 0, 1, 1); return (performance.now() - a) / 2; }, Number(t));
    const a = Date.now(); await grab('/tmp/_prof.jpg'); console.log('t', t, 'draw', d.toFixed(0) + 'ms', 'jpeg', (Date.now() - a) + 'ms');
  }
} else {
  const FPS = Number(process.env.FPS || 30), FROM = Number(process.env.FROM || 0), TO = Number(process.env.TO || (await page.evaluate(() => window.meta.DUR)) || 60), STEP = Number(process.env.STEP || 1);
  fs.mkdirSync(out, { recursive: true });
  const n0 = Math.round(FROM * FPS), n1 = Math.round(TO * FPS);
  const t0 = Date.now();
  for (let n = n0; n < n1; n += STEP) {
    await page.evaluate(t => window.frame(t), n / FPS);
    await grab(path.join(out, `f${String(n).padStart(5, '0')}.jpg`), Number(process.env.Q || 94));
    if (n % 150 === 0) console.log('frame', n, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  console.log('done', n1 - n0, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
if (errs.length) console.error('ERRORS:\n' + errs.join('\n'));
await browser.close(); srv.close();
