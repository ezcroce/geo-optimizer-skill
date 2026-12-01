// Test della pagina di deploy (tools/deploy-index.html): boot, gate, orologio audio.
// Uso: node test_deploy.mjs <url-della-pagina>
import puppeteer from 'puppeteer-core';
import { ensureLibs } from './setup-libs.mjs';
process.env.LD_LIBRARY_PATH = [process.env.LD_LIBRARY_PATH, await ensureLibs()].filter(Boolean).join(':');
const chromium = (await import('@sparticuz/chromium')).default;
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
await page.setViewport({ width: 1280, height: 900 });
await page.goto(process.argv[2], { waitUntil: 'networkidle2', timeout: 60000 });
await page.waitForFunction(() => document.getElementById('wait') && document.getElementById('wait').textContent.includes('pronto'), { timeout: 60000 });
await page.evaluate(() => document.getElementById('gate').click());
await new Promise(r => setTimeout(r, 6500)); // lascia correre ~6 s di animazione guidata dall'audio
const res = await page.evaluate(() => {
  const c = document.getElementById('c');
  const data = c.toDataURL('image/jpeg', 0.6);
  return { len: data.length, head: data.slice(0, 60), w: c.width, h: c.height };
});
console.log('canvas', res.w + 'x' + res.h, 'jpeg_b64_len', res.len);
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'NO PAGE ERRORS');
await browser.close();
