// Rendering deterministico frame per frame con Chromium headless (Canvas 2D).
// Uso:  node render.mjs sheet out.png              -> tavola personaggi
//       node render.mjs thumb out.png              -> copertina
//       node render.mjs still out.png 12.5 [13 ...]  -> singoli frame (anteprima)
//       FPS=24 FROM=0 TO=180 node render.mjs video /tmp/frames
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureLibs } from './setup-libs.mjs';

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
// librerie condivise di chromium (estrate da @sparticuz/chromium anche fuori da Amazon Linux)
process.env.LD_LIBRARY_PATH = [process.env.LD_LIBRARY_PATH, await ensureLibs()].filter(Boolean).join(':');
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true, protocolTimeout: 3600000 });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); else console.log('[page]', m.text()); });
const m = ['sheet', 'thumb'].includes(mode) ? mode : 'video';
await page.goto(`http://127.0.0.1:${port}/stage.html?m=${m}`, { waitUntil: 'load' });
for (let i = 0; i < 600 && !errs.length; i++) { if (await page.evaluate(() => !!window.__ready)) break; await new Promise(r => setTimeout(r, 100)); }
if (errs.length) console.error(errs.join('\n'));
const { W, H } = await page.evaluate(() => ({ W: document.getElementById('c').width, H: document.getElementById('c').height }));
await page.setViewport({ width: W, height: H });
const grab = async (file, q = 92) => {
  const b64 = await page.evaluate((jpg, q) => document.getElementById('c').toDataURL(jpg ? 'image/jpeg' : 'image/png', q / 100).split(',')[1], file.endsWith('.jpg'), q);
  fs.writeFileSync(file, Buffer.from(b64, 'base64'));
};
if (['sheet', 'thumb'].includes(mode)) { await grab(out); console.log('ok', out); }
else if (mode === 'still') {
  for (const [i, t] of rest.entries()) { await page.evaluate(t => window.frame(t), Number(t)); const f = rest.length > 1 ? out.replace(/(\.\w+)$/, `_${String(i).padStart(2, '0')}$1`) : out; await grab(f); }
  console.log('ok', rest.length);
} else {
  const FPS = Number(process.env.FPS || 24), FROM = Number(process.env.FROM || 0), TO = Number(process.env.TO || (await page.evaluate(() => window.meta.DUR)) || 60), STEP = Number(process.env.STEP || 1);
  fs.mkdirSync(out, { recursive: true });
  const n0 = Math.round(FROM * FPS), n1 = Math.round(TO * FPS);
  const t0 = Date.now();
  for (let n = n0; n < n1; n += STEP) {
    const f = path.join(out, `f${String(n).padStart(5, '0')}.jpg`);
    if (fs.existsSync(f)) continue; // riprendibile: salta i frame già scritti
    await page.evaluate(t => window.frame(t), n / FPS);
    await grab(f, Number(process.env.Q || 94));
    if (n % 240 === 0) console.log('frame', n, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  console.log('done', n1 - n0, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
if (errs.length) console.error('ERRORS:\n' + errs.join('\n'));
await browser.close(); srv.close();
