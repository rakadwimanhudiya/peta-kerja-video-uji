# Suara narasi yang lebih hidup: kalimat dipecah per frasa, tiap frasa diberi nada dan kecepatan berbeda,
# lalu disambung dengan jeda napas. Pemakaian: python3 tts.py "teks" cimo keluaran.mp3 [--dry]
import asyncio, re, subprocess, sys, tempfile, os
import edge_tts

VOICE = 'id-ID-ArdiNeural'
BASE = {'cimo': (+6, +6), 'dani': (-8, -2)}   # (pitch Hz, rate %)

def rencana(teks, who):
    p0, r0 = BASE.get(who, BASE['cimo'])
    frasa = [f.strip() for f in re.findall(r'[^.,!?…]+[.,!?…]*', teks) if f.strip()]
    out = []
    for i, f in enumerate(frasa):
        akhir = f[-1] if f[-1] in '.,!?…' else '.'
        pitch, rate, jeda = p0, r0, 0.12
        if akhir == '!':  pitch += 12; rate += 8;  jeda = 0.30       # semangat
        elif akhir == '?': pitch += 16; rate += 2; jeda = 0.30       # naik di akhir
        elif akhir == '…' or f.endswith('...'): pitch -= 4; rate -= 10; jeda = 0.55  # menggantung
        elif akhir == '.': pitch += 2; rate -= 4;  jeda = 0.32       # tenang turun
        else:             pitch += 5 if i % 2 == 0 else -1; rate += 2; jeda = 0.14  # koma: bervariasi
        if i == 0: pitch += 3                                       # pembuka sedikit lebih tinggi
        if i == len(frasa) - 1: pitch -= 6; rate -= 6; jeda = 0.0   # penutup turun
        out.append((f, f'{pitch:+d}Hz', f'{rate:+d}%', jeda))
    return out

async def sintesis(f, who, pitch, rate, path):
    c = edge_tts.Communicate(re.sub(r'\.\.\.|…', ',', f).rstrip('.,'), VOICE, rate=rate, pitch=pitch)
    await c.save(path)

def main():
    teks, who, keluar = sys.argv[1], sys.argv[2], sys.argv[3]
    plan = rencana(teks, who)
    if '--dry' in sys.argv:
        for p in plan: print(p)
        return
    tmp = tempfile.mkdtemp(); bagian = []
    for i, (f, pitch, rate, jeda) in enumerate(plan):
        mp3 = os.path.join(tmp, f'p{i}.mp3'); asyncio.run(sintesis(f, who, pitch, rate, mp3))
        wav = os.path.join(tmp, f'p{i}.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ar', '24000', '-ac', '1', wav], check=True)
        bagian.append(wav)
        if jeda > 0:
            s = os.path.join(tmp, f's{i}.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', str(jeda), s], check=True); bagian.append(s)
    lst = os.path.join(tmp, 'l.txt'); open(lst, 'w').write('\n'.join(f"file '{b}'" for b in bagian))
    gab = os.path.join(tmp, 'gab.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, gab], check=True)
    # sentuhan akhir: buang dengung rendah, rapikan dinamika, sedikit kehangatan
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', gab, '-af', 'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=8:release=120,equalizer=f=180:t=q:w=1.2:g=2,loudnorm=I=-16:TP=-1.5:LRA=9', '-ar', '24000', '-b:a', '160k', keluar], check=True)

main()
