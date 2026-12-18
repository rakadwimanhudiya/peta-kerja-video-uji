// Tangkap bagian bersih dari situs asli: peta (zoom Cimahi), kartu terdekat, rincian lowongan (atas), dan logo.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const base = ((process.argv[2] || process.env.SITE_URL || '') || 'petakerjacimahi.netlify.app').replace(/\/$/, '').replace(/^(?!https?:)/, 'https://');
const out = process.argv[3] || 'aset'; fs.mkdirSync(out, { recursive: true });
const log = []; const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const CANDS = []; for (const dy of [0, 0.01, -0.01, 0.02, -0.02, 0.03]) for (const dx of [0, 0.01, -0.01, 0.02, -0.02]) CANDS.push([-6.872 + dy, 107.542 + dx]);
async function open(browser, lat, lng) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'id-ID', timezoneId: 'Asia/Jakarta', geolocation: { latitude: lat, longitude: lng }, permissions: ['geolocation'] });
  const page = await ctx.newPage(); page.setDefaultTimeout(20000);
  await page.goto(base + '/', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => page.goto(base + '/', { waitUntil: 'load', timeout: 45000 }));
  await page.addStyleTag({ content: '*{animation-duration:0s !important;transition-duration:0s !important}#toastContainer{display:none !important}' }).catch(() => {});
  await page.waitForTimeout(3500);
  await page.evaluate(() => document.querySelectorAll('#surveyModal,#testimonialModal,#infoModal').forEach((m) => m.classList.add('hidden'))).catch(() => {});
  return { ctx, page };
}
const firstDist = (page) => page.evaluate(() => { const c = document.getElementById('jobListContainer'); const t = c && c.children[0] ? c.children[0].innerText : ''; const m = /JARAK\s*([\d.,]+)\s*(m|km)/i.exec(t); if (!m) return null; const v = parseFloat(m[1].replace(',', '.')); return m[2].toLowerCase() === 'km' ? v : v / 1000; });
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  let best = null, ctx, page;
  try {
    for (const [lat, lng] of CANDS) {
      ({ ctx, page } = await open(browser, lat, lng)); const d = await firstDist(page); L('lokasi', lat.toFixed(3), lng.toFixed(3), 'terdekat km=', d);
      if (d && d >= 1.8 && d <= 2.4) { best = [lat, lng, d]; break; }
      if (d && (!best || Math.abs(d - 2) < Math.abs(best[2] - 2))) best = [lat, lng, d, true];
      await ctx.close();
    }
    if (best && best[3]) { L('tidak ada yang pas, pakai terdekat ke 2 km:', best.join(',')); ({ ctx, page } = await open(browser, best[0], best[1])); }
    L('LOKASI DIPAKAI', String(best));
    const shot = async (n, fn) => { try { await fn(path.join(out, n + '.png')); L('OK', n); } catch (e) { L('GAGAL', n, e.message.split('\n')[0]); } };
    L('teks lokasi:', await page.evaluate(() => (document.body.innerText.match(/Lokasi Anda:[^\n]*/) || [''])[0]));
    // logo
    const imgs = await page.evaluate(() => [...document.images].map((i) => i.currentSrc || i.src).filter(Boolean)); L('gambar:', JSON.stringify(imgs.slice(0, 12)));
    let n = 0; for (const u of imgs.slice(0, 8)) { try { const r = await page.request.get(u); if (!r.ok()) continue; const ct = r.headers()['content-type'] || ''; if (!/image/.test(ct)) continue; const buf = await r.body(); const ext = /svg/.test(ct) ? 'svg' : /png/.test(ct) ? 'png' : /webp/.test(ct) ? 'webp' : /jpe?g/.test(ct) ? 'jpg' : 'bin'; fs.writeFileSync(path.join(out, `logo-${n}.${ext}`), buf); L('LOGO', `logo-${n}.${ext}`, u, buf.length); n++; } catch (e) { L('lewati', u); } }
    // peta zoom Cimahi
    await shot('peta', async (f) => {
      const el = page.locator('.leaflet-container').first(); await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
      const ok = await page.evaluate((c) => { for (const k of Object.keys(window)) { try { const o = window[k]; if (o && o._leaflet_id !== undefined && typeof o.setView === 'function') { o.setView(c, 14, { animate: false }); return k; } } catch (e) {} } return null; }, [best ? best[0] : -6.872, best ? best[1] : 107.542]);
      L('instans peta:', ok); await page.waitForTimeout(3500);
      await page.addStyleTag({ content: 'header,.sticky,.fixed{position:static !important}' }).catch(() => {});
      await el.screenshot({ path: f });
    });
    // kartu terdekat 1-3
    for (let i = 0; i < 3; i++) await shot('kartu' + (i + 1), async (f) => { const c = page.locator('#jobListContainer').locator('xpath=./*').nth(i); await c.scrollIntoViewIfNeeded(); await page.waitForTimeout(400); await page.addStyleTag({ content: 'header,.sticky,.fixed{position:static !important}' }).catch(() => {}); await c.screenshot({ path: f }); });
    // rincian lowongan
    await shot('detail', async (f) => {
      const btn = page.locator('#jobListContainer').locator('xpath=./*').first().getByText('Detail', { exact: true }).first(); await btn.scrollIntoViewIfNeeded(); await btn.click(); await page.waitForSelector('#jobDetailModal:not(.hidden)', { timeout: 10000 }); await page.waitForTimeout(1500);
      const info = await page.evaluate(() => { const m = document.getElementById('jobDetailModal'); const kids = [...m.querySelectorAll('div')].filter((d) => d.offsetWidth > 250 && d.offsetHeight > 400).map((d) => [d.className.slice(0, 60), d.offsetWidth, d.offsetHeight]); return kids.slice(0, 6); }); L('modal:', JSON.stringify(info));
      await page.screenshot({ path: path.join(out, 'detail-layar.png') });
      const box = page.locator('#jobDetailModal div').filter({ hasText: 'JARAK DARI RUMAH' }).last(); await box.screenshot({ path: f });
    });
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n') + '\n');
})().catch((e) => { console.error(e); fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n') + '\n' + String(e) + '\n'); process.exit(0); });
