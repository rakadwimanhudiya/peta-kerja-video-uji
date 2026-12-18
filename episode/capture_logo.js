// Mengunduh logo/ikon Peta Kerja dari situs (link rel=icon, apple-touch-icon, gambar ber-"logo") ke folder keluaran.
'use strict';
const fs = require('fs'), path = require('path');
(async () => {
  const base = (process.argv[2] || process.env.SITE_URL).replace(/\/$/, '').replace(/^(?!https?:)/, 'https://');
  const out = process.argv[3] || 'shots'; fs.mkdirSync(out, { recursive: true });
  const html = await (await fetch(base + '/')).text();
  const urls = new Set();
  for (const m of html.matchAll(/<link[^>]+rel=["'][^"']*(icon|apple-touch-icon)[^"']*["'][^>]*>/gi)) { const h = /href=["']([^"']+)["']/i.exec(m[0]); if (h) urls.add(h[1]); }
  for (const m of html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)) if (/logo|icon|brand/i.test(m[0])) urls.add(m[1]);
  urls.add('/favicon.ico'); urls.add('/logo.png'); urls.add('/logo.svg');
  let n = 0; const list = [];
  for (const u of urls) {
    try { const abs = new URL(u, base + '/').href; const r = await fetch(abs); if (!r.ok) continue; const ct = r.headers.get('content-type') || ''; if (!/image/.test(ct)) continue;
      const buf = Buffer.from(await r.arrayBuffer()); const ext = /svg/.test(ct) ? 'svg' : /png/.test(ct) ? 'png' : /jpe?g/.test(ct) ? 'jpg' : /webp/.test(ct) ? 'webp' : 'ico';
      const f = `logo-${n++}.${ext}`; fs.writeFileSync(path.join(out, f), buf); list.push(`${f} <- ${abs} (${buf.length} B)`); console.log('LOGO', f, abs, buf.length); } catch (e) { console.log('lewati', u, e.message); }
  }
  fs.writeFileSync(path.join(out, 'logo-daftar.txt'), list.join('\n') + '\n');
})();
