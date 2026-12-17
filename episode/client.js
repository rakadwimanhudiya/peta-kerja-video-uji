'use strict';
const D = window.DATA, W = 1080, H = 1920;
const $ = (s) => document.querySelector(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
const eio = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x) => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// ---------- tokoh ----------
function person(id, o) {
  const ol = '#1e293b', st = `stroke="${ol}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
  const arm = (side) => { const x = side < 0 ? -96 : 96; return `<g id="${id}_a${side < 0 ? 'L' : 'R'}"><rect x="${x - 22}" y="380" width="44" height="150" rx="22" fill="${o.jacket}" ${st}/><circle cx="${x}" cy="540" r="27" fill="${o.skin}" ${st}/></g>`; };
  const hair = o.iket
    ? `<path d="M-124 190 Q-120 80 0 78 Q120 80 124 190 Q100 130 0 126 Q-100 130 -124 190Z" fill="${o.hair}" ${st}/>
       <path d="M-128 160 Q0 100 128 160 L126 204 Q0 146 -126 204Z" fill="url(#batik_${id})" ${st}/>
       <path d="M-12 104 L-44 52 L16 66 L40 28 L36 100Z" fill="#7c2d12" ${st}/>`
    : `<path d="M-130 200 Q-140 70 0 66 Q140 70 130 200 Q118 112 30 118 Q-60 124 -104 150 Q-124 166 -130 200Z" fill="${o.hair}" ${st}/>`;
  const torsoExtra = o.iket
    ? `<path d="M-44 336 L0 420 L44 336" fill="#f8fafc" ${st}/><path d="M-34 338 L-6 470 M34 338 L6 470" stroke="#f97316" stroke-width="8" fill="none"/>
       <rect x="-36" y="466" width="72" height="92" rx="10" fill="#fff" ${st}/><path d="M0 485 a14 14 0 0 1 14 14 c0 12 -14 28 -14 28 s-14 -16 -14 -28 a14 14 0 0 1 14 -14z" fill="#0d9488"/><rect x="-22" y="536" width="44" height="7" rx="3" fill="#94a3b8"/>`
    : `<path d="M-46 334 L0 392 L46 334 Q0 352 -46 334Z" fill="#fff" ${st}/><path d="M-10 392 L0 410 L10 392 L7 440 L0 520 L-7 440Z" fill="#2563eb" ${st}/>`;
  return `<svg id="${id}" class="ch" viewBox="-230 0 460 730" xmlns="http://www.w3.org/2000/svg">
  <defs><pattern id="batik_${id}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#7c2d12"/><path d="M12 3 L21 12 L12 21 L3 12Z" fill="none" stroke="#fbbf24" stroke-width="2"/><circle cx="12" cy="12" r="2.5" fill="#fbbf24"/></pattern></defs>
  <ellipse cx="0" cy="702" rx="150" ry="20" fill="#000" opacity=".3"/>
  <g id="${id}_b">
   <rect x="-62" y="520" width="50" height="140" rx="14" fill="${o.pants}" ${st}/><rect x="12" y="520" width="50" height="140" rx="14" fill="${o.pants}" ${st}/>
   <path d="M-76 656 h74 q10 40 -20 44 h-60z" fill="${o.shoes}" ${st}/><path d="M2 656 h74 q-4 44 -34 44 h-40z" fill="${o.shoes}" ${st}/>
   ${arm(-1)}${arm(1)}
   <path d="M-100 370 q0 -40 100 -40 q100 0 100 40 v160 q0 14 -14 14 h-172 q-14 0 -14 -14z" fill="${o.jacket}" ${st}/>
   ${torsoExtra}
   <g id="${id}_h">
    <rect x="-18" y="300" width="36" height="44" fill="${o.skin}" ${st}/>
    <ellipse cx="0" cy="210" rx="128" ry="122" fill="${o.skin}" ${st}/>
    ${hair}
    <g id="${id}_e"><ellipse cx="-44" cy="236" rx="22" ry="28" fill="#fff" ${st} stroke-width="5"/><ellipse cx="44" cy="236" rx="22" ry="28" fill="#fff" ${st} stroke-width="5"/>
     <g id="${id}_p"><circle cx="-40" cy="240" r="13" fill="#1e293b"/><circle cx="48" cy="240" r="13" fill="#1e293b"/><circle cx="-35" cy="234" r="5" fill="#fff"/><circle cx="53" cy="234" r="5" fill="#fff"/></g></g>
    <g id="${id}_br"><path d="M-70 196 q26 -16 50 -4 M20 192 q24 -12 50 4" stroke="${o.brow || '#1e293b'}" stroke-width="7" fill="none" stroke-linecap="round"/></g>
    <ellipse cx="-84" cy="276" rx="18" ry="10" fill="#fb7185" opacity=".6"/><ellipse cx="84" cy="276" rx="18" ry="10" fill="#fb7185" opacity=".6"/>
    <g id="${id}_m0"><path d="M-34 282 q34 44 68 0 q-34 12 -68 0z" fill="#9f1239" ${st} stroke-width="5"/></g>
    <g id="${id}_m1" style="display:none"><ellipse cx="0" cy="292" rx="20" ry="14" fill="#9f1239" ${st} stroke-width="5"/></g>
    <g id="${id}_m2" style="display:none"><ellipse cx="0" cy="294" rx="26" ry="22" fill="#9f1239" ${st} stroke-width="5"/><ellipse cx="0" cy="312" rx="16" ry="9" fill="#fb7185"/></g>
   </g>
  </g></svg>`;
}
const CH = {
  cimo: { x: 0, y: 0, s: 1, flip: 1, aL: 0, aR: 0, head: 0, look: [0, 0], vis: false, brow: 0 },
  dani: { x: 0, y: 0, s: 1, flip: 1, aL: 0, aR: 0, head: 0, look: [0, 0], vis: false, brow: 0 },
};
$('#chars').innerHTML =
  person('dani', { skin: '#f1c27d', hair: '#2b1b12', jacket: '#f1f5f9', pants: '#475569', shoes: '#111827', iket: false }) +
  person('cimo', { skin: '#c68642', hair: '#1e293b', jacket: '#0d9488', pants: '#1e3a8a', shoes: '#f8fafc', iket: true });

// ---------- latar ----------
function skyline(seed, color, win, base, hmin, hmax, density, litP) {
  const r = rng(seed); let x = -20, out = '';
  while (x < W + 40) {
    const w = 70 + r() * 110, h = hmin + r() * (hmax - hmin);
    out += `<rect x="${x}" y="${base - h}" width="${w}" height="${h + 400}" fill="${color}"/>`;
    for (let wy = base - h + 24; wy < base - 20; wy += 38) for (let wx = x + 14; wx < x + w - 22; wx += 30) if (r() < density) out += `<rect x="${wx}" y="${wy}" width="14" height="20" rx="2" fill="${win}" opacity="${r() < litP ? .95 : .12}"/>`;
    x += w + 4 + r() * 10;
  }
  return out;
}
function mapSvg(c1, c2, seed) {
  const r = rng(seed); let s = `<rect width="${W + 400}" height="${H + 400}" fill="${c1}"/>`;
  for (let i = 0; i < 14; i++) s += `<line x1="${-200 + r() * 1400}" y1="-200" x2="${-200 + r() * 1400}" y2="${H + 200}" stroke="${c2}" stroke-width="${6 + r() * 10}" opacity=".45"/>`;
  for (let i = 0; i < 12; i++) s += `<line x1="-200" y1="${-200 + r() * 2300}" x2="${W + 200}" y2="${-200 + r() * 2300}" stroke="${c2}" stroke-width="${6 + r() * 10}" opacity=".45"/>`;
  return s;
}
const pinSvg = (c, sz) => `<svg width="${sz}" height="${sz * 1.4}" viewBox="0 0 40 56"><path d="M20 54 C8 36 2 28 2 20 a18 18 0 0 1 36 0 c0 8 -6 16 -18 34z" fill="${c}" stroke="#fff" stroke-width="3"/><circle cx="20" cy="20" r="7" fill="#fff"/></svg>`;
const BG = {};
BG.masalah = `<svg width="${W}" height="${H}"><defs><linearGradient id="gn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050816"/><stop offset=".55" stop-color="#18235a"/><stop offset="1" stop-color="#2b3a7a"/></linearGradient><radialGradient id="lamp"><stop offset="0" stop-color="#fde68a" stop-opacity=".95"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#gn)"/>
  <g id="sk1">${skyline(11, '#101842', '#fde68a', 1350, 260, 640, .35, .5)}</g><g id="sk2">${skyline(5, '#080d2b', '#fbbf24', 1500, 160, 420, .4, .6)}</g>
  <rect y="1500" width="${W}" height="420" fill="#0a0f26"/><rect y="1500" width="${W}" height="10" fill="#1e2a5a"/>
  <circle cx="110" cy="1060" r="260" fill="url(#lamp)"/><rect x="104" y="1040" width="12" height="470" fill="#0b1030"/><rect x="80" y="1030" width="60" height="22" rx="8" fill="#0b1030"/>
  <ellipse cx="110" cy="1700" rx="200" ry="40" fill="#fde68a" opacity=".15"/></svg>`;
BG.app = (c1, c2, id) => `<svg width="${W}" height="${H}" style="overflow:visible"><defs><linearGradient id="ga${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#ga${id})"/><g id="map${id}" opacity=".55" style="mix-blend-mode:soft-light">${mapSvg('#ffffff10', '#ffffff', 7 + id)}</g><circle cx="140" cy="260" r="360" fill="#fff" opacity=".10"/><circle cx="960" cy="1500" r="420" fill="#fff" opacity=".08"/></svg>`;
BG.penutup = `<svg width="${W}" height="${H}"><defs><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset=".4" stop-color="#f472b6"/><stop offset=".75" stop-color="#fb923c"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#gd)"/><circle id="sun" cx="540" cy="1100" r="230" fill="#fff7d6" opacity=".95"/>
  <g>${skyline(21, '#7c3a5a', '#fff', 1400, 220, 560, .2, .0)}</g><g>${skyline(8, '#4a2145', '#fff', 1520, 140, 380, .2, 0)}</g>
  <rect y="1520" width="${W}" height="400" fill="#35183a"/></svg>`;

const SCN = D.TL.scenes.map((s) => s.id);
$('#bgs').innerHTML = SCN.map((id) => {
  let html = '';
  if (id === 'masalah') html = BG.masalah; else if (id === 'penutup') html = BG.penutup;
  else html = BG.app({ peta: '#0f766e', terdekat: '#4f46e5', detail: '#be185d', cv: '#0369a1' }[id] || '#0f766e', { peta: '#1e1b4b', terdekat: '#0f766e', detail: '#7c3aed', cv: '#0f766e' }[id] || '#1e1b4b', SCN.indexOf(id));
  return `<div class="bg" id="bg_${id}">${html}</div>`;
}).join('');

// ---------- prop ----------
$('#props').innerHTML = `
<div id="phone"><div class="notch"></div><div class="scr"><img id="pimg"><div id="pover"></div></div></div>
<div id="miniphone" style="position:absolute;width:150px;height:270px;border-radius:30px;background:#0b0b12;border:6px solid #2b2b3a;display:none;box-shadow:0 0 60px #7dd3fc88"><div style="margin:10px;height:238px;border-radius:20px;background:linear-gradient(#60a5fa,#1d4ed8)"></div></div>
<div id="bubbles"></div><div id="tags"></div><div id="speechD" class="speech"></div>
<div id="paper" style="position:absolute;width:300px;height:400px;background:#fff;border-radius:16px;box-shadow:0 30px 60px #0007;display:none;padding:24px"><div style="height:46px;background:#0d9488;border-radius:8px;margin-bottom:18px"></div><div style="height:14px;background:#cbd5e1;border-radius:7px;margin:12px 0"></div><div style="height:14px;background:#cbd5e1;border-radius:7px;margin:12px 0;width:80%"></div><div style="height:14px;background:#cbd5e1;border-radius:7px;margin:12px 0"></div><div style="height:14px;background:#cbd5e1;border-radius:7px;margin:12px 0;width:60%"></div><div style="height:90px;background:#ccfbf1;border-radius:10px;margin-top:22px"></div></div>
<div id="pins"></div>`;
const phone = $('#phone'), pimg = $('#pimg');
function setShot(name) { if (pimg.dataset.n !== name) { pimg.src = D.IMG[name] || ''; pimg.dataset.n = name; } }
function phoneAt(x, y, s, rot, shot, scroll) {
  phone.style.display = 'block'; setShot(shot);
  phone.style.transform = `translate(${x - 280}px,${y}px) rotate(${rot}deg) scale(${s})`; phone.style.transformOrigin = '280px 560px';
  const nh = pimg.naturalHeight || 2000, nw = pimg.naturalWidth || 1170; const ih = nh * (528 / nw), sh = 1088;
  pimg.style.transform = `translateY(${-Math.max(0, ih - sh) * clamp(scroll)}px)`;
}
function tag(i, text, x, y, k, color) { const el = tagEl(i); el.textContent = text; el.style.display = 'block'; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.opacity = clamp(k * 3); el.style.transform = `scale(${.6 + .4 * back(k)}) translateX(${(1 - eo(k)) * 90}px)`; el.style.background = color || '#fff'; }
function tagEl(i) { let el = document.getElementById('tg' + i); if (!el) { el = document.createElement('div'); el.id = 'tg' + i; el.className = 'tag'; $('#tags').appendChild(el); } return el; }

// ---------- adegan ----------
const PINCOL = ['#f97316', '#ec4899', '#facc15', '#22d3ee', '#a78bfa', '#fb7185'];
function pinsLayer(lt, t0, n, seed, cx, cy, spread) {
  const r = rng(seed); let h = '';
  for (let i = 0; i < n; i++) {
    const ang = r() * 6.283, rad = 360 + r() * spread, px = cx + Math.cos(ang) * rad * 1.1, py = cy + Math.sin(ang) * rad * 1.3;
    const k = back((lt - t0 - i * 0.22) / .5); if (k <= 0) continue;
    const sz = 70 + r() * 30; h += `<div style="position:absolute;left:${px - sz / 2}px;top:${py - sz * 1.4 + (1 - clamp(k, 0, 1)) * -200}px;transform:scale(${clamp(k, 0, 1.15)});transform-origin:50% 100%;opacity:${clamp(k * 2)};filter:drop-shadow(0 8px 10px #0006)">${pinSvg(PINCOL[i % PINCOL.length], sz)}</div>`;
  }
  $('#pins').innerHTML = h;
}
const BUBTXT = ['Loker admin!!', 'Dicari staf gudang', 'Walk-in besok', 'Info lowongan SPG', 'Forward dari grup', 'Dicari kasir', 'Ada loker?'];
const SC = {};
SC.masalah = (lt, dur, t) => {
  const c = CH.cimo, d = CH.dani;
  c.vis = d.vis = true; c.x = 360; c.y = 1520; c.s = 1.05; d.x = 760; d.y = 1520; d.s = 1.0; d.flip = -1;
  const en = eo(lt / 1.2); c.x = lerp(140, 300, en); d.x = lerp(1250, 800, en);
  c.aR = 118 + Math.sin(t * 2) * 3; c.aL = 8; c.look = [2, 3]; c.head = -3;
  d.aL = 6; d.aR = 6; d.head = 8 + Math.sin(t * 1.4) * 2; d.look = [0, 7]; d.brow = 5;
  $('#bgs').style.transform = '';
  const mp = $('#miniphone'); mp.style.display = 'block'; mp.style.left = (c.x + 255 * c.s - 75 + 6) + 'px'; mp.style.top = (c.y - (700 - 300) * c.s - 190) + 'px'; mp.style.transform = 'rotate(-14deg)'; mp.style.opacity = eo(lt / 0.8);
  $('#sk1').style.transform = `translateX(${-lt * 6}px)`; $('#sk2').style.transform = `translateX(${-lt * 12}px)`;
  let h = '';
  BUBTXT.forEach((tx, i) => { const k = (lt - 2.2 - i * 0.7) / 3.6; if (k < 0 || k > 1) return; const a = clamp(Math.min(k * 5, (1 - k) * 4)); const bx = 440 + ((i * 97) % 340) - 40 * Math.sin(k * 6 + i), by = 1130 - k * 780;
    h += `<div class="bubble" style="display:block;left:${bx}px;top:${by}px;opacity:${a};transform:scale(${.7 + .3 * eo(k * 4)}) rotate(${Math.sin(i * 2) * 5}deg)">${tx}</div>`; });
  $('#bubbles').innerHTML = h;
  // desah Dani
  const sk = clamp((lt - 6.5) / 2); const sg = $('#speechD'); sg.style.display = 'none';
  const cam = $('#cam'); const z = 1 + .14 * eio(lt / dur); cam.style.transform = `translate(${-30 * eio(lt / dur)}px,${-60 * eio(lt / dur)}px) scale(${z})`;
  const ti = $('#title'); const a = lt < .6 ? 0 : lt < 1.2 ? (lt - .6) / .6 : lt < 2.8 ? 1 : clamp(1 - (lt - 2.8) / .5);
  ti.style.opacity = a; ti.style.top = (330 - (1 - a) * 0) + 'px';
  ti.innerHTML = `<div style="font-size:150px;font-weight:900;letter-spacing:-4px;text-shadow:0 10px 40px #000a">KANG CIMO</div><div style="font-size:48px;font-weight:700;margin-top:14px;color:#fde68a;letter-spacing:6px">EPISODE 1 · PETA DI TANGAN</div>`;
};
function appScene(lt, dur, t, o) {
  const c = CH.cimo; c.vis = true; c.s = .86; c.x = lerp(-120, 230, eo(lt / .9)); c.y = 1840; c.look = [6, 0]; c.aR = 150 + Math.sin(t * 2.2) * 5; c.aL = 10;
  const pk = back(lt / .9); const py = lerp(2000, 230, clamp(pk, 0, 1.05)); const fl = Math.sin(t * 1.3) * 14;
  phoneAt(660, py + fl, 1, Math.sin(t * .9) * 1.4, o.shot, o.scroll(lt, dur));
  const cam = $('#cam'), z = 1 + .06 * eio(lt / dur); cam.style.transform = `scale(${z})`;
}
SC.peta = (lt, dur, t) => { appScene(lt, dur, t, { shot: 'home', scroll: (l, d) => eio((l - 2) / (d - 3)) * .35 }); pinsLayer(lt, 1.2, 6, 3, 660, 780, 120); tag(0, 'Lowongan di satu peta', 260, 120, clamp((lt - 1.8) / .5), '#fde047'); };
SC.terdekat = (lt, dur, t) => {
  appScene(lt, dur, t, { shot: 'list', scroll: (l, d) => eio((l - 1.2) / (d - 3)) }); $('#pins').innerHTML = '';
  tag(0, 'Terdekat dulu', 40, 330, clamp((lt - 1.3) / .5)); tag(1, 'Pilih kategori', 640, 1290, clamp((lt - 2.8) / .5), '#fde047');
  const L = D.TL.lines.find((l) => l.who === 'dani'); const dn = CH.dani;
  const k = L ? clamp((t - (L.t0 - .4)) / .6) : 0; dn.vis = k > 0; dn.flip = -1; dn.s = .86; dn.x = lerp(1350, 940, eo(k)); dn.y = 1840; dn.look = [-6, 0]; dn.aL = 20;
  const sg = $('#speechD'); if (false) { sg.style.display = 'block'; sg.textContent = L.text; sg.style.left = '520px'; sg.style.top = '1240px'; sg.style.opacity = clamp((t - L.t0) / .25); sg.style.transform = `scale(${.8 + .2 * back((t - L.t0) / .35)})`; } else sg.style.display = 'none';
};
SC.detail = (lt, dur, t) => {
  appScene(lt, dur, t, { shot: 'detail', scroll: (l, d) => eio((l - 1.5) / (d - 3)) * .5 });
  tag(0, 'Syarat jelas', 40, 560, clamp((lt - 1.8) / .5)); tag(1, 'Cara melamar', 650, 1220, clamp((lt - 3.2) / .5), '#fde047');
  const hl = (i, top, h, k) => `<div class="hl" style="left:20px;right:20px;top:${top}px;height:${h}px;opacity:${clamp(k * 2) * (.6 + .4 * Math.sin(t * 6))}"></div>`;
  $('#pover').innerHTML = hl(0, 330, 150, (lt - 1.8) / .5) + hl(1, 640, 150, (lt - 3.2) / .5);
};
SC.cv = (lt, dur, t) => {
  appScene(lt, dur, t, { shot: 'cv', scroll: (l, d) => 0 }); tag(0, 'Buat CV gratis', 40, 560, clamp((lt - 1.6) / .5), '#fde047');
  const pp = $('#paper'); const k = clamp((lt - 3.6) / 1.6); if (k > 0) { pp.style.display = 'block'; const e = eo(k); pp.style.left = lerp(560, 620, e) + 'px'; pp.style.top = lerp(1000, 250, e) + 'px'; pp.style.transform = `rotate(${lerp(-4, 10, e)}deg) scale(${lerp(.4, 1.1, back(k))})`; pp.style.opacity = clamp(k * 3); } else pp.style.display = 'none';
};
SC.penutup = (lt, dur, t) => {
  const c = CH.cimo, d = CH.dani; c.vis = d.vis = true; c.s = 1.0; d.s = .95; c.x = lerp(150, 400, eo(lt / .9)); d.x = lerp(1200, 740, eo(lt / 1.1)); c.y = d.y = 1540; d.flip = -1;
  c.aL = 150 + Math.sin(t * 7) * 18; c.aR = 8; d.aR = 140 + Math.sin(t * 7 + 1) * 16; d.aL = 8; c.look = [0, -2]; d.look = [-3, -2];
  $('#sun').setAttribute('cy', 1180 - eio(lt / dur) * 200);
  const ti = $('#title'); const a = clamp((lt - 1.2) / .6); ti.style.opacity = a; ti.style.top = '300px';
  ti.innerHTML = `<div style="font-size:130px;font-weight:900;letter-spacing:-3px;text-shadow:0 10px 30px #0008">PETA KERJA</div><div style="font-size:42px;font-weight:700;margin-top:6px">aplikasi independen karya anak Cimahi</div><div style="display:inline-block;margin-top:30px;padding:16px 38px;border-radius:50px;background:#0f172a;font-size:46px;font-weight:800;color:#fde047">${D.site}</div>`;
  const e2 = $('#paper'); e2.style.display = 'none';
  tag(0, 'Episode 2 segera hadir', 330, 1700, clamp((lt - 3) / .6), '#fde047');
  const cam = $('#cam'); cam.style.transform = `scale(${1 + .05 * eio(lt / dur)})`;
};

// ---------- umum ----------
function lineAt(t) { return D.TL.lines.find((l) => t >= l.t0 && t < l.t1); }
function amp(t, line) {
  if (!line) return 0;
  if (D.ENV) return D.ENV[Math.min(D.ENV.length - 1, Math.floor(t * D.FPS))] || 0;
  const words = line.text.split(/\s+/), p = (t - line.t0) / (line.t1 - line.t0), wi = Math.floor(p * words.length), lw = p * words.length - wi;
  const syl = Math.max(1, Math.round(words[wi].length / 3)); const v = Math.abs(Math.sin(lw * Math.PI * syl)); return lw > .9 ? 0.05 : .15 + .85 * v;
}
function applyChars(t, spk) {
  for (const id of ['cimo', 'dani']) {
    const c = CH[id], el = $('#' + id); if (!c.vis) { el.style.display = 'none'; continue; } el.style.display = 'block';
    const talk = spk && spk.who === id, a = talk ? amp(t, spk) : 0;
    const bob = Math.sin(t * 2.2 + (id === 'dani' ? 1 : 0)) * 4 + (talk ? Math.sin(t * 9) * 2 : 0);
    el.style.transform = `translate(${c.x - 230}px,${c.y - 700 + bob * c.s}px) scale(${c.flip * c.s},${c.s})`;
    const set = (sfx, v) => { const n = document.getElementById(id + sfx); if (n) n.setAttribute('transform', v); };
    set('_aL', `rotate(${c.aL + (talk ? Math.sin(t * 5) * 5 : 0)} -96 392)`); set('_aR', `rotate(${-c.aR - (talk ? Math.sin(t * 5 + 1) * 5 : 0)} 96 392)`);
    set('_h', `rotate(${c.head + (talk ? Math.sin(t * 3) * 2.5 : 0)} 0 330)`);
    const bl = (t + (id === 'dani' ? 1.3 : 0)) % 3.4 < .13 ? .12 : 1; set('_e', `translate(0 236) scale(1 ${bl}) translate(0 -236)`);
    set('_p', `translate(${c.look[0]} ${c.look[1]})`); set('_br', `translate(0 ${-c.brow})`);
    const m = a < .16 ? 0 : a < .68 ? 1 : 2;
    for (let i = 0; i < 3; i++) document.getElementById(`${id}_m${i}`).style.display = i === m ? 'inline' : 'none';
  }
}
function caption(t, spk) {
  const cap = $('#cap'); const cs = document.getElementById('capt');
  if (!spk) { cap.style.opacity = 0; return; }
  const words = spk.text.split(/\s+/), chunks = []; let cur = [];
  words.forEach((w, i) => { cur.push(w); if (cur.length >= 4 || /[.,?!]$/.test(w) && cur.length >= 2 || i === words.length - 1) { chunks.push(cur); cur = []; } });
  const tot = chunks.reduce((s, c) => s + c.join(' ').length, 0); let acc = 0; const p = (t - spk.t0) / (spk.t1 - spk.t0) * tot; let idx = 0, st = 0;
  for (let i = 0; i < chunks.length; i++) { const l = chunks[i].join(' ').length; if (p >= acc && p < acc + l) { idx = i; st = (p - acc) / l; break; } acc += l; idx = i; }
  cs.textContent = chunks[idx].join(' '); cs.style.color = spk.who === 'dani' ? '#bae6fd' : '#fff';
  cap.style.opacity = 1; cap.style.transform = `scale(${.92 + .08 * clamp(st * 8)})`;
}
function fx(t, sc) {
  const g = $('#fx').getContext('2d'); g.clearRect(0, 0, W, H);
  if (sc.id === 'masalah') { // hujan tipis
    g.strokeStyle = 'rgba(180,200,255,.35)'; g.lineWidth = 2; g.beginPath(); const r = rng(77);
    for (let i = 0; i < 140; i++) { const x0 = r() * (W + 200), sp = 1400 + r() * 700, y = ((r() * H + t * sp) % (H + 100)) - 50, x = x0 - (y * .12); g.moveTo(x, y); g.lineTo(x - 7, y + 38); } g.stroke();
  } else if (sc.id !== 'penutup') { // debu cahaya
    const r = rng(41); for (let i = 0; i < 40; i++) { const x = (r() * W + Math.sin(t * .5 + i) * 30) % W, y = ((r() * H - t * (20 + r() * 40)) % H + H) % H, a = .15 + .25 * Math.abs(Math.sin(t + i)); g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(x, y, 2 + r() * 3, 0, 6.283); g.fill(); }
  } else { const r = rng(9); for (let i = 0; i < 50; i++) { const x = r() * W, y = ((r() * H + t * 60) % H), a = .3 + .4 * Math.abs(Math.sin(t * 2 + i)); g.fillStyle = `rgba(255,247,214,${a})`; g.fillRect(x, 1500 - ((y * .7) % 900), 4, 4); } }
}
window.frame = function (t) {
  const sc = D.TL.scenes.find((s) => t >= s.t0 && t < s.t1) || D.TL.scenes[D.TL.scenes.length - 1]; const lt = t - sc.t0, dur = sc.t1 - sc.t0;
  document.querySelectorAll('.bg').forEach((b) => { b.style.display = b.id === 'bg_' + sc.id ? 'block' : 'none'; });
  for (const k in CH) { CH[k].vis = false; CH[k].aL = CH[k].aR = 0; CH[k].head = 0; CH[k].brow = 0; CH[k].look = [0, 0]; CH[k].flip = 1; }
  phone.style.display = 'none'; $('#miniphone').style.display = 'none'; $('#bubbles').innerHTML = ''; $('#pins').innerHTML = ''; $('#paper').style.display = 'none'; $('#pover').innerHTML = '';
  document.querySelectorAll('.tag').forEach((e) => { e.style.display = 'none'; }); $('#speechD').style.display = 'none'; $('#title').style.opacity = 0; $('#cam').style.transform = '';
  SC[sc.id](lt, dur, t);
  const spk = lineAt(t); applyChars(t, spk); caption(t, spk); fx(t, sc);
  const m = SCN.indexOf(sc.id); const dEdge = Math.min(lt, dur - lt); $('#fade').style.opacity = dEdge < .3 ? (1 - dEdge / .3) * ((lt < dur - lt) ? (m === 0 ? 1 : 1) : (m === D.TL.scenes.length - 1 ? 1 : 1)) : 0;
};
