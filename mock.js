// Layar tiruan Peta Kerja HANYA untuk pratinjau bila situs asli tidak terjangkau. Produksi memakai capture.js (situs asli).
const fs = require('fs'), path = require('path');
const { chromium } = require(fs.existsSync('/opt/npm-tools/node_modules/playwright') ? '/opt/npm-tools/node_modules/playwright' : 'playwright');
const head = `<style>*{box-sizing:border-box;margin:0}body{font-family:'DejaVu Sans',sans-serif;background:#f0fdfa;width:390px}
.top{background:linear-gradient(135deg,#0f766e,#0d9488);color:#fff;padding:26px 18px}.top h1{font-size:21px}.top h2{font-size:15px;color:#99f6e4;margin-top:2px}.top p{font-size:11px;opacity:.9;margin-top:6px}
.stats{display:flex;gap:8px;margin-top:14px}.stats div{flex:1;background:rgba(255,255,255,.16);border-radius:12px;padding:10px;font-size:10px}.stats b{display:block;font-size:20px}
.bar{display:flex;gap:6px;padding:10px 12px;font-size:11px}.bar span{background:#fff;border-radius:16px;padding:6px 10px;box-shadow:0 1px 4px #0002;color:#0f766e;font-weight:700}
.map{height:320px;background:#dbeee9;position:relative;margin:4px 12px 8px;border-radius:16px;overflow:hidden}
.road{position:absolute;background:#fff}.pin{position:absolute;width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#0d9488;border:3px solid #fff;box-shadow:0 2px 8px #0005}
.card{background:#fff;border-radius:14px;margin:10px 12px;padding:14px;box-shadow:0 2px 8px #0001}.card b{font-size:15px;color:#134e4a}.card small{display:block;color:#64748b;margin-top:4px;font-size:12px}
.b{display:inline-block;background:#ccfbf1;color:#0f766e;border-radius:20px;padding:3px 10px;font-size:11px;margin-top:8px;margin-right:4px}.btn{display:block;background:#0d9488;color:#fff;text-align:center;border-radius:12px;padding:12px;margin:14px 12px;font-weight:700;font-size:14px}</style>`;
const loker = [['Staff Administrasi','PT Maju Bersama'],['Operator Produksi','PT Garmen Cimahi'],['Customer Service','CV Nusantara Jaya'],['Admin Gudang','PT Logistik Prima'],['Sales Executive','PT Sinar Mandiri'],['Kasir','Toko Sumber Rejeki'],['Teknisi Mesin','PT Karya Teknik'],['Staff Gudang','PT Gudang Raya']];
const cards = loker.map(([a, c], i) => `<div class="card"><b>${a}</b><small>${c} · ${((i + 1) * 0.7 + 0.5).toFixed(1)} km</small><span class="b">Penuh Waktu</span><span class="b">Rp 3,2 jt</span></div>`).join('');
const pins = [[60, 80], [150, 150], [230, 60], [300, 190], [100, 230], [210, 140], [40, 180], [270, 250]].map(([x, y]) => `<div class="pin" style="left:${x}px;top:${y}px"></div>`).join('');
const roads = `<div class="road" style="left:0;top:120px;width:100%;height:10px"></div><div class="road" style="left:0;top:220px;width:100%;height:8px"></div><div class="road" style="left:110px;top:0;width:9px;height:100%"></div><div class="road" style="left:240px;top:0;width:12px;height:100%"></div>`;
const hero = `<div class="top"><h1>PETA KERJA</h1><h2>Akselerasi Karir Digital</h2><p>Peta lowongan kerja di sekitar Cimahi</p><div class="stats"><div><b>8</b>Lowongan</div><div><b>5</b>Perusahaan</div><div><b>3</b>Kategori</div></div></div>`;
const pages = {
  home: `${head}${hero}<div class="bar"><span>Lokasi saya</span><span>GPS</span><span>Kategori</span></div><div class="map">${roads}${pins}</div>${cards}`,
  list: `${head}<div class="bar" style="padding-top:18px"><span>Terdekat</span><span>Semua kategori</span><span>Radius 5 km</span></div>${cards}${cards}`,
  detail: `${head}<div class="top"><h1>Staff Administrasi</h1><h2>PT Maju Bersama</h2><p>Cimahi Tengah · 2,0 km dari lokasi Anda</p></div><div class="card"><b>Persyaratan</b><small>Pendidikan minimal SMA/SMK<br>Maks. usia 30 tahun<br>Menguasai Ms. Office</small></div><div class="card"><b>Gaji</b><small>Rp 3.200.000 - 3.800.000</small></div><div class="card"><b>Cara melamar</b><small>Kirim CV via WhatsApp atau email</small></div><div class="btn">Lamar Sekarang</div>`,
  cv: `${head}<div class="top"><h1>Buat CV</h1><h2>Isi data, unduh PDF</h2></div><div class="card"><b>Data Diri</b><small>Nama, kontak, alamat</small></div><div class="card"><b>Pendidikan</b><small>SMA / SMK / D3 / S1</small></div><div class="card"><b>Pengalaman</b><small>Magang dan kerja</small></div><div class="card"><b>Pratinjau</b><small>Format rapi siap kirim</small></div><div class="btn">Unduh CV</div>`,
};
module.exports = async function mock(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  for (const [n, h] of Object.entries(pages)) { const p = await c.newPage(); await p.setContent(h); await p.screenshot({ path: path.join(dir, n + '.png'), fullPage: n === 'list' }); await p.close(); }
  await b.close();
};
if (require.main === module) module.exports(process.argv[2] || 'shots').then(() => console.log('mock ok'));
