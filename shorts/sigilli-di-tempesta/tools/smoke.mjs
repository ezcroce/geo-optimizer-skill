// Smoke test: render stills of characters/backgrounds/thumb/sheet/video via headless Chromium.
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureLibs } from './setup-libs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT_HOST = '127.0.0.1';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };

const srv = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, PORT_HOST, r));
const port = srv.address().port;

process.env.LD_LIBRARY_PATH = [process.env.LD_LIBRARY_PATH, await ensureLibs()].filter(Boolean).join(':');
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true, protocolTimeout: 3600000 });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

await page.goto(`http://${PORT_HOST}:${port}/tools/smoke.html`, { waitUntil: 'load' });
for (let i = 0; i < 600; i++) { if (await page.evaluate(() => !!window.__render)) break; await new Promise(r => setTimeout(r, 100)); }
const out = await page.evaluate(() => window.__render());
const dir = path.join(ROOT, 'smoke_out');
fs.mkdirSync(dir, { recursive: true });
let n = 0;
for (const [k, v] of Object.entries(out)) {
  if (typeof v === 'string' && v.startsWith('data:image/png')) {
    fs.writeFileSync(path.join(dir, k + '.png'), Buffer.from(v.replace(/^data:image\/png;base64,/, ''), 'base64'));
    n++;
  } else if (v) console.log('NON-IMAGE', k, String(v).slice(0, 200));
}
console.log('WROTE', n, 'images to', dir);
console.log('STATS', JSON.stringify(out.grid_stats));
for (const k of ['sq_dawn_stats', 'vortex_stats', 'thumb_stats', 'thumb_title_lit', 'sheet_stats', 'frame16_stats', 'frame114_stats', 'frame134_stats']) {
  if (out[k] !== undefined) console.log(k, JSON.stringify(out[k]));
}
if (errs.length) { console.log('--- PAGE ERRORS ---'); errs.forEach(e => console.log(e)); }
await browser.close(); srv.close();
