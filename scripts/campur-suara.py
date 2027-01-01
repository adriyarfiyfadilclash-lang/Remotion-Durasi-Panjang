"""Mencampur suara film: ucapan, efek, suasana tempat, dan musik buatan sendiri (sintesis, tanpa rekaman).
Masukan: out/waktu.json (dari scripts/waktu-film.mjs). Keluaran: out/suara.wav 48 kHz stereo, -14 LUFS."""
import json, os, re, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

# Film lain: CERITA=kosong python3 scripts/campur-suara.py memakai out/kosong/ dan public/audio/kosong/.
CERITA = os.environ.get("CERITA", "jam"); SR, D, OUT = 48000, f"public/audio/{CERITA}", "out" if CERITA == "jam" else f"out/{CERITA}"
W = json.load(open(f"{OUT}/waktu.json")); W.setdefault("adegan", W.get("gambar"))
N = int((W["total"] / 30 + 0.5) * SR)
dB = lambda x: 10 ** (x / 20)
acak = np.random.default_rng(7)

def baca(p):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)

def keras(x, jendela=0.1):
    n = int(jendela * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, "valid")[:: n // 4]) if len(x) > n else np.array([np.sqrt(np.mean(x ** 2))])
    return e

def tepi(x, a=0.004, b=0.02):
    x = x.copy(); i, j = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if i: x[:i] *= np.linspace(0, 1, i)
    if j: x[-j:] *= np.linspace(1, 0, j)
    return x

# ---- efek suara: dipotong tepat di awal bunyinya, lalu disamakan kerasnya ----
SFX = {}
def sfx(nama):
    if nama not in SFX:
        x = baca(f"{D}/sfx/{nama}.mp3"); a = np.abs(x); i = int(np.argmax(a > 0.12 * a.max())); x = x[max(0, i - int(0.004 * SR)):]
        SFX[nama] = x * dB(-18) / max(1e-6, keras(x).max())
    return SFX[nama]
def motif():
    satu = sfx("lonceng"); o = np.zeros(int(4.5 * SR))
    for t, k, l in ((0, 0.85, 0.42), (13 / 30, 0.85, 0.5), (29 / 30, 1.0, 3.2)):
        y = tepi(satu[: int(l * SR)], 0.001, min(0.12, l / 3)) * k; i = int(t * SR); o[i : i + len(y)] += y
    return o
def klakson2():
    satu = sfx("klakson"); o = np.zeros(int(2.3 * SR))
    for t, l in ((0, 0.19), (13 / 30, 0.19), (29 / 30, 0.95)):
        y = tepi(satu[: int(l * SR)], 0.008, 0.05); i = int(t * SR); o[i : i + len(y)] += y
    return o
if CERITA == "jam": SFX["motifLonceng"], SFX["klakson2"] = motif(), klakson2()

ucap, efek, ruang = np.zeros(N), np.zeros((2, N)), np.zeros((2, N))
def taruh(b, x, t, pan=0.0):
    i = int(round(t * SR)); s = max(0, -i); x = x[s : s + max(0, b.shape[-1] - max(i, 0))]; i = max(i, 0)
    if b.ndim == 1: b[i : i + len(x)] += x
    else:
        b[0, i : i + len(x)] += x * np.cos((pan + 1) * np.pi / 4) * 1.414; b[1, i : i + len(x)] += x * np.sin((pan + 1) * np.pi / 4) * 1.414

aktif = np.zeros(N // 480 + 2)
for d in W["dialog"]:
    x = baca(f"{D}/baris/{d['id']}.wav"); e = keras(x, 0.05); x = tepi(x * dB(-18) / np.sqrt(np.mean(e[e > 0.25 * e.max()] ** 2)), 0.003, 0.01)
    taruh(ucap, x, d["f"] / 30); a = int(d["f"] / 30 * 100); aktif[a : a + int(len(x) / 480)] = 1
for a in W["adegan"]:
    for k, (f, nama, *s) in enumerate(a.get("bunyi") or []):
        db, lama, o = (s[0] if s and s[0] is not None else -10), (s[1] if len(s) > 1 else None), (s[2] if len(s) > 2 else {})
        x = sfx(nama)[int(o.get("awal", 0) * SR):]
        if lama and lama * SR > len(x): x = np.tile(x, int(np.ceil(lama * SR / len(x))))
        x = x[: int(lama * SR)] if lama else x
        taruh(efek, tepi(x, max(0.003, o.get("masuk", 0)), o.get("keluar", 0.06)) * dB(db), f / 30, 0.25 * (-1) ** k if nama not in ("motifLonceng", "klakson2", "stempel") else 0)

# ---- suasana tempat ----
def ulang(x, n):
    c = int(1.5 * SR); o = np.zeros(n + len(x)); i = 0; m = np.ones(len(x)); m[:c] = np.sqrt(np.linspace(0, 1, c)); m[-c:] = np.sqrt(np.linspace(1, 0, c))
    while i < n: o[i : i + len(x)] += x * m; i += len(x) - c
    return o[:n]
halus = lambda g, t: np.convolve(np.pad(g, int(t * 50), "edge"), np.ones(int(t * 100) + 1) / (int(t * 100) + 1), "valid")[: len(g)]
naik = lambda g: np.interp(np.arange(N) / 480, np.arange(len(g)), g)
if CERITA == "jam":
    PG, ML = ulang(sfx("pagi"), N), ulang(sfx("malam"), N)
    gp, gm = np.zeros(N // 480 + 2), np.zeros(N // 480 + 2)
    for a in W["adegan"]:
        i, j = int(a["mulai"] / 0.3), int(a["akhir"] / 0.3); m = bool(a.get("malam")); d = a["di"]
        (gm if m else gp)[i:j] = {"kampung": 1, "kamar": 0.35, "kasur": 0.35, "bus": 0.12, "kantor": 0}[d]
    ruang += PG * naik(halus(gp, 0.3)) * dB(-15) + ML * naik(halus(gm, 0.3)) * dB(-15)
else:
    # Tiap gambar menyebut suasananya sendiri: {"angin": 0.8, "hujan": 1, ...}; 1 = -13 dB
    for nm, berkas, db in (("angin", "angin", -14), ("bising", "bising", -11), ("hujan", "hujan", -13), ("malam", "malam", -14), ("burung", "pagi", -15)):
        q = np.zeros(N // 480 + 2)
        for a in W["adegan"]: q[int(a["mulai"] / 0.3) : int(a["akhir"] / 0.3)] = a["suasana"].get(nm, 0)
        if q.any(): ruang += ulang(sfx(berkas), N) * naik(halus(q, 0.12)) * dB(db)

# ---- musik: nada petik, marimba, piano lembut, bantalan, bas, kocok ----
H = lambda m: 440 * 2 ** ((m - 69) / 12)
def nada(m, l, jenis):
    n = int(l * SR); t = np.arange(n) / SR; f = H(m)
    if jenis == "marimba": y = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22)
    elif jenis == "petik": y = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0002 * k * k)) / k ** 1.3 * np.exp(-t * (2.2 + 1.3 * k)) for k in range(1, 8))
    elif jenis == "piano": y = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.00025 * k * k) + k) / k ** 1.7 * np.exp(-t * (1.0 + 0.75 * k)) for k in range(1, 7)) * (1 - np.exp(-t * 180))
    elif jenis == "bas": y = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 3.2)
    elif jenis == "bantal": y = sum(np.sin(2 * np.pi * f * (1 + c) * t + p) + 0.25 * np.sin(4 * np.pi * f * (1 + c) * t) for c, p in ((-0.0025, 0), (0.0022, 1), (0, 2))) / 3 * np.minimum(1, t / 0.9) * np.minimum(1, (l - t) / 0.9)
    elif jenis == "suling": v = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t * 2); y = (np.sin(2 * np.pi * f * np.cumsum(v) / SR) + 0.12 * np.sin(4 * np.pi * f * np.cumsum(v) / SR)) * np.minimum(1, t / 0.07) * np.minimum(1, (l - t) / 0.12)
    return tepi(y, 0.002, 0.02)
def kocok(l=0.06, k=90): n = int(l * SR); return np.diff(acak.standard_normal(n + 1)) * np.exp(-np.arange(n) / SR * k) * 0.35
AK = {"C": [48, 60, 64, 67], "G": [43, 59, 62, 67], "Am": [45, 60, 64, 69], "F": [41, 60, 65, 69], "Dm": [50, 62, 65, 69], "Em": [40, 59, 64, 67], "E": [40, 59, 64, 68], "Am2": [45, 57, 60, 64], "Bb": [46, 58, 62, 65]}
# Tema utama berasal dari irama lonceng: dua pendek, satu panjang.
TEMA = [[(0, 67, .5), (1, 67, .5), (2, 72, 2)], [(0, 71, .5), (1, 71, .5), (2, 67, 2)], [(0, 69, .5), (1, 69, .5), (2, 72, 1), (3, 76, 1)], [(0, 74, .5), (1, 72, .5), (2, 69, 2)], [(0, 67, .5), (1, 67, .5), (2, 76, 2)], [(0, 74, .5), (1, 74, .5), (2, 71, 2)], [(0, 69, 1), (1, 72, 1), (2, 74, 1), (3, 76, 1)], [(0, 72, 4)]]
def lagu(mood, n):
    L, P = {"ceria": (104, "C G Am F C G F C"), "judul": (104, "F G C C F G C C"), "jenaka": (116, "C C F G C Am Dm G"), "detektif": (96, "Am2 Am2 Dm E Am2 F Dm E"), "malam": (84, "Am2 F C G Am2 F Dm E"), "tegang": (100, "Am2 Am2 Bb E"), "lembut": (72, "C Em F G Am F Dm G"), "luka": (58, "Am F C G"), "rindu": (62, "F G Em Am F G C C"), "pulang": (70, "C G Am F C G F C")}[mood]
    b = 60 / L; P = P.split(); o = np.zeros(n + 6 * SR); K = np.zeros_like(o)
    def t(x, di, g):
        i = int(di * SR)
        if i < n: y = x[: len(o) - i]; o[i : i + len(y)] += y * g
    for bar in range(int(n / SR / (4 * b)) + 1):
        A, T0, m = AK[P[bar % len(P)]], bar * 4 * b, TEMA[bar % 8]
        if mood in ("ceria", "judul"):
            for q in range(8): t(nada(A[1 + [0, 2, 1, 2][q % 4]], .7, "petik"), T0 + q * b / 2 + (0.02 if q % 2 else 0), .2)
            for q in (0, 2): t(nada(A[0], .6, "bas"), T0 + q * b, .42)
            for q in (1, 3): t(kocok(), T0 + q * b, .3)
            for x, p, l in m: t(nada(p + 12 * (mood == "judul"), max(.6, l * b), "marimba" if mood == "judul" else "suling"), T0 + x * b, .26 if mood == "judul" else (.15 if bar % 16 > 7 or bar % 16 < 4 else 0))
        elif mood == "jenaka":
            for q in (0, 2): t(nada(A[0] + 12 * 0, .3, "bas"), T0 + q * b, .42)
            for q in (1, 3): [t(nada(x, .22, "petik"), T0 + q * b, .15) for x in A[1:]]
            S = [(0, 0), (.5, 1), (1, 2), (2, 1), (2.5, 3), (3.5, 2)] if bar % 2 == 0 else [(0, 3), (1, 2), (1.5, 1), (2, 0)]
            for x, d in S: t(nada([A[1], A[2], A[3], A[1] + 12][d] + 12, .5, "marimba"), T0 + x * b, .24)
            for q in range(4): t(kocok(.03, 160), T0 + (q + .5) * b, .18)
        elif mood == "detektif":
            for q, d in ((0, 0), (1, 7), (2, 0), (2.5, 3), (3, 7)): t(nada(A[0] + d, .45, "bas"), T0 + q * b, .42)
            for q in (1, 3): t(kocok(.05, 70), T0 + q * b, .28)
            for x, p in ([(0.5, 0), (1, 1), (2.5, 2)] if bar % 2 == 0 else [(0.5, 2), (1, 1), (1.5, 0)]): t(nada(A[1 + p] + 12, .5, "marimba"), T0 + x * b, .17)
        elif mood == "malam":
            for q in (0, 1.5, 3): t(nada(A[0], .5, "bas"), T0 + q * b, .36)
            for q in range(4): t(nada(A[1 + q % 3] + 12, .6, "marimba"), T0 + (q + .5) * b, .13)
        elif mood == "tegang":
            for q in range(8): t(nada(A[0], .18, "bas"), T0 + q * b / 2, .34 if q % 4 == 0 else .2)
            for q in range(4): t(kocok(.02, 200), T0 + q * b, .25)
            if bar % 2 == 0: t(nada(A[1] + 13, 4 * b, "bantal"), T0, .06)
        else:
            for x in A[1:]: t(nada(x, 4 * b + .9, "bantal"), T0, {"lembut": .07, "luka": .06, "rindu": .075, "pulang": .1}[mood])
            t(nada(A[0], 3, "piano"), T0, .24)
            if mood != "luka":
                for q in range(1, 8): t(nada(A[1 + [0, 1, 2, 1][q % 4]], 2, "piano"), T0 + q * b / 2, .085)
            else: t(nada(A[2] + 12, 3, "piano"), T0 + 2 * b, .14)
            if mood in ("rindu", "pulang") or bar % 4 < 2:
                for x, p, l in m: t(nada(p, 2.4, "piano"), T0 + x * b, .2 if mood != "luka" else .12)
            if mood == "pulang":
                for x, p, l in m: t(nada(p + 12, l * b + .2, "suling"), T0 + x * b, .07)
    return o[:n]
def gema(x, l=1.6, k=0.16):
    n = int(l * SR); R = acak.standard_normal((2, n)) * np.exp(-np.arange(n) / SR * 3.6) * np.linspace(0, 1, n) ** 0.02; R = sosfilt(butter(2, 4200, "low", fs=SR, output="sos"), R); R /= np.sqrt((R ** 2).sum(1, keepdims=True))
    return np.stack([x + k * 2 * fftconvolve(x, r)[: len(x)] for r in R])
musik = np.zeros((2, N)); B = []
for a in W["adegan"]:
    if B and B[-1][0] == a["musik"]: B[-1][2] = a["akhir"]
    else: B.append([a["musik"], a["mulai"], a["akhir"]])
for m, i, j in B:
    if m == "henti": continue
    n = int((j - i) / 30 * SR); x = gema(lagu(m, n), 2.2 if m in ("rindu", "pulang", "luka", "lembut") else 1.2, .3 if m in ("rindu", "pulang", "luka", "lembut") else .14)
    x *= dB(-18) / max(1e-6, np.sqrt(np.mean(x ** 2))); a, b = int(min(.9, n / SR / 4) * SR) if m in ("rindu", "pulang", "luka", "lembut") else int(.05 * SR), int(.7 * SR); x[:, :a] *= np.linspace(0, 1, a); x[:, -b:] *= np.linspace(1, 0, b) ** 1.5
    s = int(i / 30 * SR); musik[:, s : s + n] += x[:, : N - s]
duk = naik(halus(np.maximum.reduce([np.roll(aktif, k) for k in range(-12, 26, 4)]), 0.35))
musik *= dB(-8.5) * (1 - duk) + dB(-15.5) * duk

s = sosfilt(butter(2, 75, "high", fs=SR, output="sos"), ucap)
mix = np.stack([s, s]) + efek + ruang + musik
# penahan puncak lembut, lalu keras akhir -14 LUFS
mix = np.tanh(mix * 1.05) / 1.05
os.makedirs(OUT, exist_ok=True)
p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", f"{OUT}/mentah.wav"], stdin=subprocess.PIPE); p.communicate(mix.T.astype(np.float32).tobytes())
u = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{OUT}/mentah.wav", "-af", "loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
J = json.loads(u[u.rindex("{") : u.rindex("}") + 1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{OUT}/mentah.wav", "-af", f"volume={-14 - float(J['input_i'])}dB,aresample=192000,alimiter=limit=0.84:attack=3:release=60:level=disabled,aresample=48000", "-ar", str(SR), "-c:a", "pcm_s16le", f"{OUT}/suara.wav"], check=True)
u = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{OUT}/suara.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("panjang", N / SR, "detik;", *re.findall(r"(?:I:|Peak:|LRA:)\s+-?[\d.]+ \w+", u)[-3:])
for nm, x in (("ucapan", ucap), ("efek", efek), ("suasana", ruang), ("musik", musik)): print(nm, round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1), "dB")
