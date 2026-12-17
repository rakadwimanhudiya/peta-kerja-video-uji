# Membuat musik latar ORISINAL (sintetis, bebas hak cipta) untuk episode. Pemakaian: python3 gen_music.py musik.wav [detik]
import sys, numpy as np
from scipy.io import wavfile
SR = 44100; BPM = 104; dur = float(sys.argv[2]) if len(sys.argv) > 2 else 90.0
beat = 60.0 / BPM; n = int(dur * SR); L = np.zeros(n); R = np.zeros(n)
def note(f): return 440.0 * 2 ** ((f - 69) / 12)
def env(t, a, d, s, r_len):  # ADSR sederhana pada array waktu t (detik), panjang total t[-1]
    e = np.minimum(t / a, 1.0) * (s + (1 - s) * np.exp(-t / d)); rel = np.clip((t[-1] - t) / r_len, 0, 1); return e * rel
def add(buf, start, sig, pan=0.5):
    i = int(start * SR); j = min(n, i + len(sig))
    if i >= n: return
    buf[0][i:j] += sig[:j - i] * (1 - pan) * 2 * 0.5; buf[1][i:j] += sig[:j - i] * pan * 2 * 0.5
bufs = (L, R)
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
bars = int(dur / (beat * 4)) + 1
rng = np.random.default_rng(3)
for b in range(bars):
    ch = chords[b % 4]; t0 = b * beat * 4
    # pad lembut
    tl = np.arange(int(beat * 4 * SR)) / SR
    pad = sum(np.sin(2 * np.pi * note(m) * tl) * .5 + np.sin(2 * np.pi * note(m) * 1.003 * tl) * .3 for m in ch) / len(ch)
    add(bufs, t0, pad * env(tl, 0.6, 3, .8, 0.8) * 0.22, 0.5)
    # bas
    for k in (0, 1.5, 2, 3.5):
        tb = np.arange(int(beat * 1.2 * SR)) / SR; f = note(ch[0] - 24)
        add(bufs, t0 + k * beat, np.sin(2 * np.pi * f * tb) * env(tb, .01, .5, .2, .2) * 0.33, .5)
    # arpeggio pluck (8 per bar)
    for k in range(8):
        m = ch[k % 3] + (12 if k % 2 else 0) + 12; tp = np.arange(int(beat * 1.0 * SR)) / SR; f = note(m)
        sig = (np.sin(2 * np.pi * f * tp) + .4 * np.sin(4 * np.pi * f * tp)) * np.exp(-tp * 7) * 0.16
        add(bufs, t0 + k * beat / 2, sig, 0.25 + 0.5 * (k % 2))
    # kick di tiap ketukan, hat di setengah ketukan
    for k in range(4):
        tk = np.arange(int(.25 * SR)) / SR; f = 110 * np.exp(-tk * 18) + 45; ph = 2 * np.pi * np.cumsum(f) / SR
        add(bufs, t0 + k * beat, np.sin(ph) * np.exp(-tk * 12) * 0.5, .5)
    for k in range(8):
        th = np.arange(int(.06 * SR)) / SR; h = rng.standard_normal(len(th)) * np.exp(-th * 70) * 0.07
        add(bufs, t0 + k * beat / 2 + beat / 4 * (k % 2 == 0) * 0, h, 0.6)
    for k in (1, 3):  # tepuk
        ts = np.arange(int(.15 * SR)) / SR; s = rng.standard_normal(len(ts)) * np.exp(-ts * 30) * 0.12
        add(bufs, t0 + k * beat, s, .5)
fade = np.clip((dur - np.arange(n) / SR) / 3.0, 0, 1) * np.clip(np.arange(n) / SR / 1.5, 0, 1)
out = np.stack([L * fade, R * fade], 1); out /= max(1e-6, np.abs(out).max()) / 0.85
wavfile.write(sys.argv[1], SR, (out * 32767).astype(np.int16)); print('musik', sys.argv[1], dur, 'detik')
