// Tangkap tampilan asli yang bersih: peta awal, peta setelah kartu terdekat dipilih, rincian lowongan, logo.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const base = ((process.argv[2] || process.env.SITE_URL || '') || 'petakerjacimahi.netlify.app').replace(/\/$/, '').replace(/^(?!https?:)/, 'https://');
const out = process.argv[3] || 'aset'; fs.mkdirSync(out, { recursive: true });
const log = []; const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const HIDE = '*{animation-duration:0s !important;transition-duration:0s !important}#toastContainer{display:none !important}header,nav,.sticky,[class*=sticky]{display:none !important}';
async function open(browser, o) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'id-ID', timezoneId: 'Asia/Jakarta', geolocation: { latitude: -6.872, longitude: 107.542 }, permissions: ['geolocation'] }, o));
  const page = await ctx.newPage(); page.setDefaultTimeout(20000);
  await page.goto(base + '/', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => page.goto(base + '/', { waitUntil: 'load', timeout: 45000 }));
  await page.addStyleTag({ content: HIDE }).catch(() => {}); await page.waitForTimeout(3500);
  await page.evaluate(() => document.querySelectorAll('#surveyModal,#testimonialModal,#infoModal').forEach((m) => m.classList.add('hidden'))).catch(() => {});
  return { ctx, page };
}
const step = async (n, fn) => { try { await fn(); L('OK', n); } catch (e) { L('GAGAL', n, String(e.message).split('\n')[0]); } };
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    let { ctx, page } = await open(browser, { isMobile: true, hasTouch: true });
    const dists = await page.evaluate(() => [...document.querySelectorAll('#jobListContainer > *')].map((c) => (/JARAK\s*([\d.,]+\s*k?m)/i.exec(c.innerText) || [])[1])); L('jarak kartu:', JSON.stringify(dists));
    const mapBox = async () => page.evaluate(() => { const e = document.querySelector('.leaflet-container'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: Math.max(0, r.x), y: Math.max(0, r.y), width: Math.min(r.width, innerWidth), height: Math.min(r.height, innerHeight) }; });
    await step('peta-awal', async () => { const b = await mapBox(); await page.waitForTimeout(1200); await page.screenshot({ path: path.join(out, 'peta-awal.png'), clip: b }); L('kotak peta', JSON.stringify(b)); });
    await step('peta-dekat', async () => {
      await page.evaluate(() => { const c = document.querySelector('#jobListContainer > *'); c.click(); }); await page.waitForTimeout(3500);
      const b = await mapBox(); await page.waitForTimeout(1500); await page.screenshot({ path: path.join(out, 'peta-dekat.png'), clip: b });
    });
    await step('kartu', async () => { const b = await page.evaluate(() => { const c = document.querySelector('#jobListContainer > *'); c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: Math.max(0, r.x - 6), y: r.y - 24, width: Math.min(innerWidth, r.width + 12), height: r.height + 30 }; }); await page.waitForTimeout(500); await page.screenshot({ path: path.join(out, 'kartu.png'), clip: b }); });
    await ctx.close();
    for (const [nm, o] of [['m', { isMobile: true, hasTouch: true }], ['d', {}]]) {
      ({ ctx, page } = await open(browser, o));
      await step('detail-' + nm, async () => {
        await page.evaluate(() => { const c = document.querySelector('#jobListContainer > *'); const b = [...c.querySelectorAll('button,a')].find((x) => /detail/i.test(x.innerText)); (b || c).click(); });
        await page.waitForSelector('#jobDetailModal:not(.hidden)', { timeout: 10000 }); await page.waitForTimeout(2000);
        const b = await page.evaluate(() => { const e = document.querySelector('#jobDetailModal > div'); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, iw: innerWidth }; }); L('modal', nm, JSON.stringify(b));
        await page.screenshot({ path: path.join(out, 'detail-' + nm + '.png') });
      });
      await ctx.close();
    }
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n') + '\n');
})().catch((e) => { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n') + '\n' + String(e) + '\n'); });
