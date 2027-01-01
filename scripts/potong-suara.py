"""Memotong rekaman per tokoh (hasil scripts/selaras-suara.py) menjadi satu berkas per kalimat + amplop mulut + waktu kata.
Pakai: python3 scripts/potong-suara.py jam"""
import json, re, subprocess, sys
from difflib import SequenceMatcher
from pathlib import Path
import numpy as np

c = sys.argv[1]; SR = 48000; D = Path(f"public/audio/{c}")
N = json.load(open(f"src/cerita/{c}Naskah.json")); teks = {b["id"]: b["teks"] for b in N["baris"]}; siapa = {b["id"]: b["siapa"] for b in N["baris"]}
P = json.load(open(f"suara/{c}-prompt.json")); W = json.load(open(f"suara/{c}-whisper.json"))
S = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas", "duabelas", "tigabelas", "empatbelas", "limabelas"]
def angka(n): n = int(n); return S[n] if n < 16 else (S[n // 10] + "puluh" + (S[n % 10] if n % 10 else "")) if n < 100 else str(n)
def rapi(s): return re.sub(r"[^a-z]", "", re.sub(r"\d+", lambda m: angka(m[0]) if len(m[0]) < 3 else "", s.lower()).replace("hp", "hape"))
def muat(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
(D / "baris").mkdir(parents=True, exist_ok=True); detik, mulut, kata = {}, {}, {}
for k in P:
    x = muat(D / "mentah" / f"{k['berkas']}.mp3"); h = SR // 100; n = len(x) // h
    db = 20 * np.log10(np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1)) + 1e-9); ambang = np.percentile(db, 90) - 33
    hw, ht = "", []
    for w, a, b in W[k["berkas"]]:
        q = rapi(w); hw += q; ht += [a + (b - a) * (i / max(1, len(q))) for i in range(len(q))]
    nas, milik = "", []
    for i in k["id"]: q = rapi(teks[i]); nas += q; milik += [i] * len(q)
    t = np.full(len(nas), np.nan)
    for m in SequenceMatcher(None, nas, hw, autojunk=False).get_matching_blocks():
        if m.size >= 2: t[m.a: m.a + m.size] = ht[m.b: m.b + m.size]
    ada = ~np.isnan(t); t = np.interp(np.arange(len(t)), np.flatnonzero(ada), t[ada])
    awal = {i: t[milik.index(i)] for i in k["id"]}; akhir = {i: t[len(milik) - 1 - milik[::-1].index(i)] for i in k["id"]}
    sunyi, j = [], 0
    while j < n:
        if db[j] < ambang:
            e = j
            while e < n and db[e] < ambang: e += 1
            sunyi.append((j / 100, e / 100)); j = e
        else: j += 1
    batas = [0.0]
    for p, q in zip(k["id"], k["id"][1:]):
        m = (akhir[p] + awal[q]) / 2; cal = [s for s in sunyi if s[1] - s[0] > 0.14 and s[1] > akhir[p] - 0.5 and s[0] < awal[q] + 0.6]
        b = max(cal, key=lambda s: s[1] - s[0] - 0.35 * abs((s[0] + s[1]) / 2 - m)) if cal else (m, m)
        batas.append((b[0] + b[1]) / 2)
    batas.append(n / 100)
    for i, a, b in zip(k["id"], batas, batas[1:]):
        s = np.flatnonzero(db[int(a * 100): int(b * 100)] > ambang); a0 = max(a, a + s[0] / 100 - 0.05); b0 = min(b, a + s[-1] / 100 + 0.13)
        y = x[int(a0 * SR): int(b0 * SR)]; f = int(0.008 * SR); y[:f] *= np.linspace(0, 1, f); f = int(0.05 * SR); y[-f:] *= np.linspace(1, 0, f)
        ak = np.abs(y); rms = np.sqrt((y[ak > ak.max() * 0.05] ** 2).mean()); g = min(0.11 / rms, 0.9 / ak.max()); y = y * g
        naik = ["-af", "rubberband=pitch=1.06"] if siapa[i] == "nunu" else []
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", *naik, str(D / "baris" / f"{i}.wav")], input=y.astype(np.float32).tobytes(), check=True)
        d = len(y) / SR; detik[i] = round(d, 3); F = int(np.ceil(d * 30)); q = SR // 30
        e = np.array([np.sqrt((y[v * q: (v + 1) * q] ** 2).mean() + 1e-12) if v * q < len(y) else 0 for v in range(F)])
        e = np.convolve(np.clip(e / np.percentile(e, 92), 0, 1), [.25, .5, .25], "same"); mulut[i] = [round(float(v), 2) if v > .12 else 0 for v in e]
        # waktu kata: titik awal huruf pertamanya, dijepit ke dalam potongan dan berurutan
        o = milik.index(i); hasil = []
        for w in teks[i].split():
            L = len(rapi(w)); v = min(max(t[min(o, len(t) - 1)] - a0, hasil[-1][1] + 0.05 if hasil else 0), d - 0.08); hasil.append([w, round(float(v), 2)]); o += L
        kata[i] = hasil
json.dump(detik, open(f"src/cerita/{c}Detik.json", "w")); json.dump(mulut, open(f"src/cerita/{c}Mulut.json", "w")); json.dump(kata, open(f"src/cerita/{c}Kata.json", "w"), ensure_ascii=False)
for b in N["baris"]: print(b["id"], detik[b["id"]], f"{len(rapi(b['teks'])) / detik[b['id']]:.1f}", b["teks"][:60])
print("jumlah", sum(detik.values()))
