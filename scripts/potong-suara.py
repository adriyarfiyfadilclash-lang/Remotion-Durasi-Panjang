"""Memotong rekaman per tokoh (hasil scripts/selaras-suara.py) menjadi satu berkas per kalimat + amplop mulut + waktu kata.
Pakai: python3 scripts/potong-suara.py jam"""
import json, re, subprocess, sys
from difflib import SequenceMatcher
from pathlib import Path
import numpy as np

c = sys.argv[1]; SR = 48000; D = Path(f"public/audio/{c}")
N = json.load(open(f"src/cerita/{c}Naskah.json")); teks = {b["id"]: b["teks"] for b in N["baris"]}; siapa = {b["id"]: b["siapa"] for b in N["baris"]}
P = json.load(open(f"suara/{c}-prompt.json")); W = json.load(open(f"suara/{c}-whisper.json"))
if Path(f"suara/{c}-kata.json").exists(): W.update(json.load(open(f"suara/{c}-kata.json")))  # waktu kata dari ElevenLabs, lebih tepat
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
    sunyi, j = [], 0
    while j < n:
        if db[j] < ambang:
            e = j
            while e < n and db[e] < ambang: e += 1
            sunyi.append((j / 100, e / 100)); j = e
        else: j += 1
    # Batas kalimat: susunan jeda terbaik untuk seluruh rekaman. Nilainya dari lama jeda, huruf yang waktunya cocok, dan laju bicara.
    cal = [(0.0, 0.0)] + [v for v in sunyi if v[1] - v[0] > 0.14 and v[0] > 0.05 and v[1] < n / 100 - 0.02] + [(n / 100, n / 100)]
    suara_ke = np.concatenate([[0], np.cumsum(db > ambang)]) / 100; kiri = np.array([v[1] for v in cal]); kanan = np.array([v[0] for v in cal])
    vk = suara_ke[np.minimum((kiri * 100).astype(int), n)]; vn = suara_ke[np.minimum((kanan * 100).astype(int), n)]
    laju = len(nas) / suara_ke[-1]; J = len(cal); biaya = np.full(J, 1e9); biaya[0] = 0; dari = []; o = 0
    for i in k["id"]:
        L = milik.count(i); q = np.sort(t[o: o + L][~np.isnan(t[o: o + L])]); o += L; baru = np.full(J, 1e9); asal = np.zeros(J, int)
        for e in range(1, J):
            b0 = np.arange(e); v = vn[e] - vk[b0]; dalam = np.searchsorted(q, kanan[e] + 0.25) - np.searchsorted(q, kiri[b0] - 0.25)
            z = biaya[b0] + np.where(v > 0.08, 2 * np.abs(np.log(np.maximum(v, 0.01) * laju / L)), 1e6) + 0.8 * (len(q) - dalam)
            asal[e] = int(z.argmin()); baru[e] = z.min() - (4 * min(cal[e][1] - cal[e][0], 0.9) if e < J - 1 else 0)
        biaya = baru; dari.append(asal)
    e = J - 1; batas = [n / 100]
    for asal in reversed(dari): e = asal[e]; batas.append((cal[e][0] + cal[e][1]) / 2)
    batas.reverse()
    for i, a, b in zip(k["id"], batas, batas[1:]):
        s = np.flatnonzero(db[int(a * 100): int(b * 100)] > ambang); a0 = max(a, a + s[0] / 100 - 0.05); b0 = min(b, a + s[-1] / 100 + 0.13)
        y = x[int(a0 * SR): int(b0 * SR)]; f = int(0.008 * SR); y[:f] *= np.linspace(0, 1, f); f = int(0.05 * SR); y[-f:] *= np.linspace(1, 0, f)
        ak = np.abs(y); rms = np.sqrt((y[ak > ak.max() * 0.05] ** 2).mean()); g = min(0.11 / rms, 0.9 / ak.max()); y = y * g
        naik = ["-af", "rubberband=pitch=1.06"] if siapa[i] == "nunu" else []
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", *naik, str(D / "baris" / f"{i}.wav")], input=y.astype(np.float32).tobytes(), check=True)
        d = len(y) / SR; detik[i] = round(d, 3); F = int(np.ceil(d * 30)); q = SR // 30
        e = np.array([np.sqrt((y[v * q: (v + 1) * q] ** 2).mean() + 1e-12) if v * q < len(y) else 0 for v in range(F)])
        e = np.convolve(np.clip(e / np.percentile(e, 92), 0, 1), [.25, .5, .25], "same"); mulut[i] = [round(float(v), 2) if v > .12 else 0 for v in e]
        o = milik.index(i); L = milik.count(i); u = t[o: o + L]; u[(u < a0) | (u > b0)] = np.nan; u[0] = np.nan_to_num(u[0], nan=a0 + 0.05)
        if L > 1: u[-1] = np.nan_to_num(u[-1], nan=b0 - 0.13)
        m = ~np.isnan(u); t[o: o + L] = np.interp(np.arange(L), np.flatnonzero(m), u[m])
        # waktu kata: titik awal huruf pertamanya, dijepit ke dalam potongan dan berurutan
        o = milik.index(i); hasil = []
        for w in teks[i].split():
            L = len(rapi(w)); v = min(max(t[min(o, len(t) - 1)] - a0, hasil[-1][1] + 0.05 if hasil else 0), d - 0.08); hasil.append([w, round(float(v), 2)]); o += L
        kata[i] = hasil
json.dump(detik, open(f"src/cerita/{c}Detik.json", "w")); json.dump(mulut, open(f"src/cerita/{c}Mulut.json", "w")); json.dump(kata, open(f"src/cerita/{c}Kata.json", "w"), ensure_ascii=False)
for b in N["baris"]: print(b["id"], detik[b["id"]], f"{len(rapi(b['teks'])) / detik[b['id']]:.1f}", b["teks"][:60])
print("jumlah", sum(detik.values()))
