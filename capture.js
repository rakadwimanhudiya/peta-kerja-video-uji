// Menangkap layar situs Peta Kerja yang ASLI (ukuran ponsel) untuk dipasang di animasi episode.
// Pemakaian: node capture.js https://petakerjacimahi.netlify.app shots/
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require(fs.existsSync('/opt/npm-tools/node_modules/playwright') ? '/opt/npm-tools/node_modules/playwright' : 'playwright');
(async () => {
  const base = (process.argv[2] || process.env.SITE_URL || 'petakerjacimahi.netlify.app').replace(/\/$/, '').replace(/^(?!https?:)/, 'https://');
  const out = process.argv[3] || 'shots'; fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox'] }); const hasil = {};
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'id-ID', timezoneId: 'Asia/Jakarta', geolocation: { latitude: -6.8841, longitude: 107.5413 }, permissions: ['geolocation'] });
    const page = await ctx.newPage(); page.setDefaultTimeout(20000);
    await page.goto(base + '/', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => page.goto(base + '/', { waitUntil: 'load', timeout: 45000 }));
    await page.addStyleTag({ content: '*{animation-duration:0s !important;transition-duration:0s !important}#toastContainer{display:none !important}' }).catch(() => {});
    await page.waitForTimeout(3000);
    await page.evaluate(() => document.querySelectorAll('#surveyModal,#testimonialModal,#infoModal').forEach((m) => m.classList.add('hidden'))).catch(() => {});
    const shot = async (n, fn) => { try { const f = path.join(out, n + '.png'); await fn(f); hasil[n] = f; console.log('OK', n); } catch (e) { console.log('GAGAL', n, e.message); } };
    await shot('home', (f) => page.screenshot({ path: f }));
    await shot('list', async (f) => {
      const el = page.locator('#jobListContainer'); await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
      await page.evaluate(() => { const c = document.getElementById('jobListContainer'); if (c) { c.style.maxHeight = 'none'; c.style.overflow = 'visible'; c.style.background = '#f0fdfa'; [...c.children].slice(8).forEach((x) => x.remove()); } });
      await el.screenshot({ path: f });
    });
    await shot('detail', async (f) => { await page.reload({ waitUntil: 'networkidle' }).catch(() => {}); await page.waitForTimeout(2500); await page.evaluate(() => document.querySelectorAll('#surveyModal,#testimonialModal,#infoModal').forEach((m) => m.classList.add('hidden'))).catch(() => {}); await page.locator('#jobListContainer > *').first().click(); await page.waitForSelector('#jobDetailModal:not(.hidden)'); await page.waitForTimeout(800); await page.screenshot({ path: f }); });
    const p2 = await ctx.newPage(); p2.setDefaultTimeout(20000);
    await shot('cv', async (f) => { await p2.goto(base + '/cv-builder.html', { waitUntil: 'load', timeout: 40000 }); await p2.waitForTimeout(2000); await p2.screenshot({ path: f }); });
  } finally { await browser.close(); }
  console.log('Tertangkap:', Object.keys(hasil).join(', ') || '(tidak ada)');
})().catch((e) => { console.error(e); process.exit(1); });
