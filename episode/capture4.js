// Ep2: daftar terurut terdekat + filter sektor. Tangkapan layar asli (layar penuh HP + kartu + peta).
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const base = ((process.argv[2] || process.env.SITE_URL || '') || 'petakerjacimahi.netlify.app').replace(/\/$/, '').replace(/^(?!https?:)/, 'https://');
const out = process.argv[3] || 'aset2'; fs.mkdirSync(out, { recursive: true });
const log = []; const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const HIDE = '*{animation-duration:0s !important;transition-duration:0s !important}#toastContainer{display:none !important}header{display:none !important}';
const step = async (n, fn) => { try { await fn(); L('OK', n); } catch (e) { L('GAGAL', n, String(e.message).split('\n')[0]); } };
const clean = (page) => page.evaluate(() => {
  const kill = (e) => e && e.remove();
  document.querySelectorAll('body *').forEach((e) => { const cs = getComputedStyle(e); if (cs.position === 'fixed' && !e.closest('.leaflet-container') && /Sudah pakai|Powered by|Netlify|Isi Sekarang|survei/i.test(e.innerText || e.textContent || '')) kill(e); });
  document.querySelectorAll('[id*=netlify i],[class*=netlify i],[id*=survey i],[id*=testimonial i],[id*=toast i]').forEach((e) => { e.style.setProperty('display', 'none', 'important'); });
  document.querySelectorAll('body > *').forEach((e) => { if (e.shadowRoot && /netlify/i.test(e.shadowRoot.innerHTML)) e.style.setProperty('display', 'none', 'important'); });
});
const rowScroll = (page, left) => page.evaluate((l) => { let e = document.getElementById('categoryFilter'); while (e && !(e.scrollWidth > e.clientWidth + 4)) e = e.parentElement; if (e) { e.scrollLeft = l ? e.scrollWidth : 0; return e.scrollWidth + '/' + e.clientWidth; } return 'tak ada baris geser'; }, left);
const setSel = (page, id, v) => page.evaluate(([i, val]) => { const s = document.getElementById(i); s.value = val; s.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'id-ID', timezoneId: 'Asia/Jakarta', geolocation: { latitude: -6.872, longitude: 107.542 }, permissions: ['geolocation'] });
    const page = await ctx.newPage(); page.setDefaultTimeout(20000);
    await page.goto(base + '/', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => page.goto(base + '/', { waitUntil: 'load', timeout: 45000 }));
    await page.addStyleTag({ content: HIDE }).catch(() => {}); await page.waitForTimeout(3500);
    await page.evaluate(() => document.querySelectorAll('#surveyModal,#testimonialModal,#infoModal').forEach((m) => m.classList.add('hidden'))).catch(() => {});
    const dists = () => page.evaluate(() => [...document.querySelectorAll('#jobListContainer > *')].map((c) => (/JARAK\s*([\d.,]+\s*k?m)/i.exec(c.innerText) || [])[1]));
    const toFilter = () => page.evaluate(() => { const s = document.getElementById('categoryFilter'); let e = s; while (e.parentElement && e.querySelectorAll('select').length < 3) e = e.parentElement; e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -8); });
    const filterBox = () => page.evaluate(() => { const s = document.getElementById('categoryFilter'); let e = s; while (e.parentElement && e.querySelectorAll('select').length < 3) e = e.parentElement; const r = e.getBoundingClientRect(); return { x: 0, y: Math.max(0, r.y - 6), width: innerWidth, height: Math.min(r.height + 12, innerHeight) }; });
    const listBox = (n) => page.evaluate((k) => { const c = [...document.querySelectorAll('#jobListContainer > *')]; const a = c[0], b = c[Math.min(k, c.length) - 1]; a.scrollIntoView({ block: 'start' }); window.scrollBy(0, -14); const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return { x: 0, y: Math.max(0, ra.y - 8), width: innerWidth, height: Math.min(rb.bottom - ra.y + 16, innerHeight - Math.max(0, ra.y - 8)) }; }, n);
    const mapBox = () => page.evaluate(() => { const e = document.querySelector('.leaflet-container'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: Math.max(0, r.x), y: Math.max(0, r.y), width: Math.min(r.width, innerWidth), height: Math.min(r.height, innerHeight) }; });

    const grab = async (nm) => {
      await clean(page);
      const info = await page.evaluate(() => { const l = document.querySelector('.leaflet-container'); let e = l; const ch = []; while (e && e !== document.body) { ch.push(e); e = e.parentElement; } const st = ch.find((x) => ['sticky', 'fixed'].includes(getComputedStyle(x).position)); const t = st || l.parentElement; t.dataset.hm = '1'; t.style.setProperty('visibility', 'hidden', 'important'); return (st ? 'sticky ' : 'fallback ') + t.tagName + ' ' + String(t.className).slice(0, 60); }); L('peta disembunyikan', info);
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
      const ban = await page.evaluateHandle(() => { const all = [...document.querySelectorAll('div,section')].filter((e) => /^Hasil lowongan kerja otomatis/.test((e.innerText || '').trim()) && e.innerText.length < 160); return all.sort((a, b) => a.innerText.length - b.innerText.length)[0] || null; });
      const be = ban.asElement(); if (be) { await be.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await be.screenshot({ path: path.join(out, 'banner-' + nm + '.png') }); L('OK banner', nm); } else L('GAGAL banner', nm);
      const cards = page.locator('#jobListContainer > *'); const n = Math.min(6, await cards.count());
      for (let i = 0; i < n; i++) { await cards.nth(i).scrollIntoViewIfNeeded(); await page.waitForTimeout(250); await cards.nth(i).screenshot({ path: path.join(out, 'kartu-' + nm + '-' + (i + 1) + '.png') }); }
      L('OK kartu', nm, n);
      await page.evaluate(() => { const t = document.querySelector('[data-hm]'); if (t) t.style.removeProperty('visibility'); });
    };
    L('semua jarak:', JSON.stringify(await dists()));
    await step('layar-filter-semua', async () => { await toFilter(); await page.waitForTimeout(900); await clean(page); L('baris', await rowScroll(page, false)); await page.screenshot({ path: path.join(out, 'layar-filter-semua.png') }); await rowScroll(page, true); await page.waitForTimeout(300); await page.screenshot({ path: path.join(out, 'layar-sektor-semua.png') }); await rowScroll(page, false); });
    await step('filter-bar-semua', async () => { await toFilter(); const b = await filterBox(); L('filterbox', JSON.stringify(b)); await page.screenshot({ path: path.join(out, 'filter-bar-semua.png'), clip: b }); });
    await step('daftar-semua', async () => { const b = await listBox(4); L('listbox', JSON.stringify(b)); await page.waitForTimeout(700); await page.screenshot({ path: path.join(out, 'daftar-semua.png'), clip: b }); });
    await step('peta-semua', async () => { const b = await mapBox(); await page.waitForTimeout(1500); await page.screenshot({ path: path.join(out, 'peta-semua.png'), clip: b }); });
    await step('kartu-semua', () => grab('semua'));
    for (const [nm, val] of [['retail', 'Perdagangan & Retail'], ['jasa', 'Jasa & Pelayanan']]) {
      await setSel(page, 'categoryFilter', val); await page.waitForTimeout(2500);
      L('jarak', nm, JSON.stringify(await dists()));
      await step('layar-filter-' + nm, async () => { await toFilter(); await page.waitForTimeout(900); await clean(page); await rowScroll(page, false); await page.screenshot({ path: path.join(out, 'layar-filter-' + nm + '.png') }); await rowScroll(page, true); await page.waitForTimeout(300); await page.screenshot({ path: path.join(out, 'layar-sektor-' + nm + '.png') }); await rowScroll(page, false); });
      await step('filter-bar-' + nm, async () => { await toFilter(); const b = await filterBox(); await page.screenshot({ path: path.join(out, 'filter-bar-' + nm + '.png'), clip: b }); });
      await step('daftar-' + nm, async () => { const b = await listBox(4); await page.waitForTimeout(700); await page.screenshot({ path: path.join(out, 'daftar-' + nm + '.png'), clip: b }); });
      if (nm === 'retail') await step('kartu-retail', () => grab('retail'));
      await step('peta-' + nm, async () => { const b = await mapBox(); await page.waitForTimeout(2500); await page.screenshot({ path: path.join(out, 'peta-' + nm + '.png'), clip: b }); });
    }
    await ctx.close();
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n') + '\n');
})().catch((e) => { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n') + '\n' + String(e) + '\n'); });
