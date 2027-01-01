"""Memotong rekaman per tokoh menjadi satu berkas per kalimat, dengan waktu tiap kata (Whisper + penjajaran ke naskah).
Pakai: /opt/whisper-venv/bin/python scripts/selaras-suara.py jam"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from difflib import SequenceMatcher
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

c = sys.argv[1]; SR = 48000; D = Path(f"public/audio/{c}")
N = json.load(open(f"src/cerita/{c}Naskah.json")); teks = {b["id"]: b["teks"] for b in N["baris"]}
P = json.load(open(f"suara/{c}-prompt.json"))
M = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2, num_workers=2)
rapi = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
ANGKA = {"10": "sepuluh", "7": "tujuh", "50": "limapuluh", "650": "enamlimapuluh", "23": "duapuluhtiga", "2": "dua", "3": "tiga", "5": "lima", "8": "delapan", "30": "tigapuluh", "1": "satu", "12": "duabelas", "15": "limabelas", "4": "empat"}
def muat(p, sr): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
def dengar(k):
    x = muat(D / "mentah" / f"{k['berkas']}.mp3", 16000)
    s, _ = M.transcribe(x, language="id", word_timestamps=True, beam_size=5, vad_filter=False, condition_on_previous_text=False)
    return [(w.word.strip(), w.start, w.end) for g in s for w in g.words]
with ThreadPoolExecutor(2) as e: W = list(e.map(dengar, P))
json.dump({k["berkas"]: w for k, w in zip(P, W)}, open(f"suara/{c}-whisper.json", "w"), ensure_ascii=False)
