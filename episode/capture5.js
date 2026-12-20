// Ep3: halaman Buat CV. Data contoh saja (bukan data orang sungguhan). Tidak mengunduh / mengirim apa pun.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const base = ((process.argv[2] || process.env.SITE_URL || '') || 'petakerjacimahi.netlify.app').replace(/\/$/, '').replace(/^(?!https?:)/, 'https://');
const out = process.argv[3] || 'aset3'; fs.mkdirSync(out, { recursive: true });
const log = []; const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const HIDE = '*{animation-duration:0s !important;transition-duration:0s !important}#toastContainer{display:none !important}';
const step = async (n, fn) => { try { await fn(); L('OK', n); } catch (e) { L('GAGAL', n, String(e.message).split('\n')[0]); } };
const clean = (page) => page.evaluate(() => {
  document.querySelectorAll('body *').forEach((e) => { const cs = getComputedStyle(e); if (cs.position === 'fixed' && /Sudah pakai|Powered by|Netlify|Isi Sekarang|survei/i.test(e.innerText || e.textContent || '')) e.remove(); });
  document.querySelectorAll('[id*=netlify i],[class*=netlify i],[id*=survey i],[id*=testimonial i],[id*=toast i]').forEach((e) => e.style.setProperty('display', 'none', 'important'));
  document.querySelectorAll('body > *').forEach((e) => { if (e.shadowRoot && /netlify/i.test(e.shadowRoot.innerHTML)) e.style.setProperty('display', 'none', 'important'); });
});
const shot = async (page, nm, sel) => { await clean(page); if (sel) await page.evaluate((s) => { const e = document.querySelector(s); if (e) { e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -12); } }, sel); await page.waitForTimeout(500); await page.screenshot({ path: path.join(out, nm + '.png'), clip: { x: 0, y: 0, width: 390, height: 778 } }); };
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'id-ID', timezoneId: 'Asia/Jakarta' });
    const page = await ctx.newPage(); page.setDefaultTimeout(15000);
    await page.goto(base + '/cv-builder', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => page.goto(base + '/cv-builder', { waitUntil: 'load', timeout: 45000 }));
    await page.addStyleTag({ content: HIDE }).catch(() => {}); await page.waitForTimeout(2500);
    await page.evaluate(() => document.querySelectorAll('#surveyModal,#testimonialModal,#infoModal').forEach((m) => m.classList.add('hidden'))).catch(() => {});
    L('id/kelas pratinjau:', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[id],[class]')].filter((e) => /preview|pratinjau|hasil|result/i.test(e.id + ' ' + e.className)).slice(0, 15).map((e) => e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 40) + ' vis=' + !!e.offsetParent))));
    L('tombol:', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button,a')].filter((e) => e.offsetParent).map((e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)).slice(0, 40))));
    await page.setViewportSize({ width: 390, height: 860 });
    const noBadge = () => page.evaluate(() => { document.querySelectorAll('body > *').forEach((e) => { if (e.shadowRoot) e.style.setProperty('display', 'none', 'important'); }); document.querySelectorAll('body *').forEach((e) => { if (getComputedStyle(e).position === 'fixed' && /Powered by|Netlify/i.test(e.textContent || '')) e.style.setProperty('display', 'none', 'important'); }); });
    const at = async (nm, sel, off) => { await noBadge(); await clean(page); await page.evaluate(([s, o]) => { const e = document.querySelector(s); const y = e.getBoundingClientRect().top + scrollY - o; window.scrollTo(0, y); }, [sel, off]); await page.waitForTimeout(600); await noBadge(); await page.screenshot({ path: path.join(out, nm + '.png'), clip: { x: 0, y: 0, width: 390, height: 778 } }); };
    const tabs = await page.evaluateHandle(() => [...document.querySelectorAll('button')].find((b) => /CV \/ Resume/.test(b.textContent)));
    await tabs.asElement().evaluate((e) => e.setAttribute('id', 'tabCvX'));
    await at('v-A-kosong', '#tabCvX', 66);
    await page.fill('#cvNama', 'Budi Santoso'); await page.fill('#cvHp', '0812-3456-7890'); await page.fill('#cvEmail', 'budi.santoso@email.com');
    await page.fill('#cvJalan', 'Jl. Contoh No. 1'); await page.fill('#cvRT', '001'); await page.fill('#cvRW', '002');
    await page.fill('#cvKelurahan', 'Cibeber'); await page.fill('#cvKecamatan', 'Cimahi Selatan'); await page.fill('#cvKotaKab', 'Kota Cimahi');
    await page.selectOption('#cvProvinsi', { label: 'Jawa Barat' }).catch(() => {}); await page.fill('#cvTtl', 'Cimahi, 12 Mei 2005'); await page.selectOption('#cvGender', { index: 1 }).catch(() => {});
    await page.fill('#cvRingkasan', 'Lulusan SMK Teknik Komputer dan Jaringan, tertarik pada bidang IT support dan siap bekerja secara tim maupun mandiri.');
    await page.fill('input[placeholder="cth. SMK Teknik Komputer dan Jaringan"]', 'SMK Teknik Komputer dan Jaringan'); await page.fill('input[placeholder="cth. SMKN 1 Cimahi"]', 'SMKN 1 Cimahi'); await page.fill('input[placeholder="cth. 2026"]', '2026');
    await page.fill('#cvKeahlian', 'Microsoft Office, Komunikasi, Kerja Tim, Disiplin');
    await at('v-B-diri', '#cvNama', 150);
    await at('v-C-keahlian', 'input[placeholder="cth. SMK Teknik Komputer dan Jaringan"]', 170);
    await at('v-C2-keahlian', '#cvKeahlian', 330);
    await at('v-D-hasil', '#cvPreviewWrap', 60);
    await page.evaluate(() => window.scrollBy(0, 330)); await page.waitForTimeout(400); await noBadge(); await page.screenshot({ path: path.join(out, 'v-D2-hasil.png'), clip: { x: 0, y: 0, width: 390, height: 778 } });
    await ctx.close();
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(out, 'log.txt'), log.join('\n') + '\n');
})();
