// Mesin episode "Kang Cimo": naskah JSON -> (suara TTS bila ada) -> animasi 2D sinematik -> MP4.
// Deterministik: waktu dimajukan manual per frame, sehingga hasil tidak tergantung kecepatan mesin.
// Pemakaian: node episode.js --script script.json --shots shots/ --out out/ep1.mp4 [--tts] [--fps 24] [--limit 12]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn, execFileSync, spawnSync } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const W = 1080, H = 1920, FPS = +arg('fps', 24);
const SCRIPT = JSON.parse(fs.readFileSync(arg('script', 'script.json'), 'utf8'));
const MUSIC = (() => { const m = arg('music', ''); const d = path.join(path.dirname(path.resolve(arg('script', 'script.json'))), 'musik.mp3'); return m && m !== true ? m : (fs.existsSync(d) ? d : ''); })();
const SHOTS = arg('shots', 'shots'), OUT = arg('out', 'out/episode.mp4'), USE_TTS = !!arg('tts', false), LIMIT = +arg('limit', 0);
const { chromium } = require(fs.existsSync('/opt/npm-tools/node_modules/playwright') ? '/opt/npm-tools/node_modules/playwright' : 'playwright');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ep-'));

// ---------- 1. Suara ----------
const VOICES = { cimo: { v: 'id-ID-ArdiNeural', rate: '+10%', pitch: '+8Hz' }, dani: { v: 'id-ID-ArdiNeural', rate: '+0%', pitch: '-6Hz' } };
function durasiAudio(f) { return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim(); }
function ttsLine(line, i) {
  const out = path.join(tmp, `l${i}.mp3`), v = VOICES[line.who] || VOICES.cimo;
  const r = spawnSync('python3', ['-c', `import asyncio,edge_tts,sys\nasync def m():\n  c=edge_tts.Communicate(sys.argv[1],sys.argv[2],rate=sys.argv[3],pitch=sys.argv[4]);await c.save(sys.argv[5])\nasyncio.run(m())`, line.text, v.v, v.rate, v.pitch, out], { timeout: 60000 });
  if (r.status !== 0 || !fs.existsSync(out) || fs.statSync(out).size < 500) throw new Error('TTS gagal: ' + String(r.stderr || '').split('\n').slice(-3).join(' '));
  return out;
}
const estDur = (t) => Math.max(1.2, t.split(/\s+/).length / 2.55 + 0.25); // kira-kira 150 kata per menit

// ---------- 2. Linimasa ----------
const flat = []; SCRIPT.scenes.forEach((s) => s.lines.forEach((l) => flat.push(l)));
let audioNote = 'suara: perkiraan waktu (tanpa audio)';
if (USE_TTS) {
  try { flat.forEach((l, i) => { l.file = ttsLine(l, i); l.dur = durasiAudio(l.file); }); audioNote = 'suara: TTS'; }
  catch (e) { console.log('TTS tidak tersedia:', e.message); flat.forEach((l) => { delete l.file; }); }
}
flat.forEach((l) => { if (!l.dur) l.dur = estDur(l.text); });
const TL = { scenes: [], lines: [] }; let T = 0;
SCRIPT.scenes.forEach((s) => {
  const t0 = T; T += s.pre || 1;
  s.lines.forEach((l, i) => { TL.lines.push({ who: l.who, text: l.text, t0: T, t1: T + l.dur, file: l.file }); T += l.dur + (i < s.lines.length - 1 ? 0.35 : 0); });
  T += s.post || 1.2; TL.scenes.push({ id: s.id, shot: s.shot, t0, t1: T });
});
const TOTAL = T;
console.log(`Durasi total ${TOTAL.toFixed(1)} detik, ${audioNote}`);

// ---------- 3. Audio (bila ada) ----------
let ENV = null, narr = null;
if (TL.lines.every((l) => l.file)) {
  const parts = []; let cur = 0; const list = [];
  const sil = (d, n) => { const f = path.join(tmp, `s${n}.wav`); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', String(d), f]); return f; };
  TL.lines.forEach((l, i) => { if (l.t0 > cur) list.push(sil(l.t0 - cur, 'a' + i)); const w = path.join(tmp, `w${i}.wav`); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', l.file, '-ar', '24000', '-ac', '1', w]); list.push(w); cur = l.t0 + durasiAudio(w); });
  if (TOTAL > cur) list.push(sil(TOTAL - cur, 'end'));
  fs.writeFileSync(path.join(tmp, 'a.txt'), list.map((f) => `file '${f}'`).join('\n'));
  narr = path.join(tmp, 'narasi.wav'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'a.txt'), narr]);
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', narr, '-f', 's16le', '-ac', '1', '-ar', '8000', '-'], { maxBuffer: 1 << 28 });
  const n = Math.ceil(TOTAL * FPS), spf = 8000 / FPS; ENV = [];
  for (let f = 0; f < n; f++) { let s = 0, c = 0; for (let k = Math.floor(f * spf); k < Math.min(raw.length / 2, (f + 1) * spf); k++) { const v = raw.readInt16LE(k * 2) / 32768; s += v * v; c++; } ENV.push(c ? Math.sqrt(s / c) : 0); }
  const mx = Math.max(...ENV, 0.01); ENV = ENV.map((v) => Math.min(1, v / (mx * 0.8)));
}

// ---------- 4. Halaman ----------
const b64 = (f) => (fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : '');
const IMG = { home: b64(path.join(SHOTS, 'home.png')), list: b64(path.join(SHOTS, 'list.png')), detail: b64(path.join(SHOTS, 'detail.png')), cv: b64(path.join(SHOTS, 'cv.png')) };
const pageHtml = require('./stage')(JSON.stringify({ TL, ENV, TOTAL, FPS, IMG, site: SCRIPT.site, judul: SCRIPT.judul }));

(async () => {
  const htmlPath = path.join(tmp, 'stage.html'); fs.writeFileSync(htmlPath, pageHtml);
  const browser = await chromium.launch({ args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.log('ERR halaman:', e.message));
  await page.goto('file://' + htmlPath, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const AT = arg('at', '');
  if (AT) { for (const t of String(AT).split(',').map(Number)) { await page.evaluate((x) => window.frame(x), t); await page.screenshot({ path: path.join(path.dirname(OUT), `still_${t}.png`) }); } await browser.close(); return; }
  const silent = (narr || MUSIC) ? path.join(tmp, 'v.mp4') : OUT;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => { ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))); });
  const n = LIMIT ? Math.min(LIMIT * FPS, Math.ceil(TOTAL * FPS)) : Math.ceil(TOTAL * FPS);
  const t0 = Date.now();
  for (let f = 0; f < n; f++) {
    await page.evaluate((t) => window.frame(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 240 === 0) console.log(`frame ${f}/${n} (${((Date.now() - t0) / 1000).toFixed(0)} dtk)`);
  }
  ff.stdin.end(); await done; await browser.close();
  if (narr || MUSIC) {
    const inp = ['-y', '-loglevel', 'error', '-i', silent]; let fc;
    if (narr && MUSIC) { inp.push('-i', narr, '-stream_loop', '-1', '-i', MUSIC); fc = `[1:a]asplit=2[nv][sc];[2:a]atrim=0:${TOTAL.toFixed(2)},volume=0.30,afade=t=out:st=${(TOTAL - 3).toFixed(2)}:d=3[m];[m][sc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=500[d];[nv][d]amix=inputs=2:duration=first:normalize=0[a]`; }
    else if (narr) { inp.push('-i', narr); fc = '[1:a]anull[a]'; }
    else { inp.push('-stream_loop', '-1', '-i', MUSIC); fc = `[1:a]atrim=0:${TOTAL.toFixed(2)},volume=0.8,afade=t=out:st=${(TOTAL - 3).toFixed(2)}:d=3[a]`; }
    execFileSync('ffmpeg', [...inp, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', OUT]);
  }
  console.log('Selesai:', OUT, narr ? '(dengan suara)' : '(tanpa suara)');
})().catch((e) => { console.error(e); process.exit(1); });
