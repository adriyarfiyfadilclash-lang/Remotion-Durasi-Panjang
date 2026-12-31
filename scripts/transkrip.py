"""Audio -> JSON subtitle per kata (format Caption milik Remotion).

Pakai: npm run transkrip -- public/audio/x.mp3 src/data/x.json [--naskah naskah.txt]
"""
import argparse
import json
from pathlib import Path

from faster_whisper import WhisperModel, decode_audio

p = argparse.ArgumentParser()
p.add_argument("audio", type=Path)
p.add_argument("keluaran", type=Path)
p.add_argument("--naskah", type=Path, help="naskah asli, membantu ejaan nama dan istilah")
p.add_argument("--bahasa", default="id")
p.add_argument("--model", default="small")
a = p.parse_args()

SR = 16000
suara = decode_audio(str(a.audio), sampling_rate=SR)
model = WhisperModel(a.model, device="cpu", compute_type="int8")
segmen, _ = model.transcribe(
    suara,
    language=a.bahasa,
    word_timestamps=True,
    hotwords=a.naskah.read_text("utf-8") if a.naskah else None,
)
captions = [
    {
        "text": k.word,
        "startMs": round(k.start * 1000),
        "endMs": round(k.end * 1000),
        "timestampMs": round((k.start + k.end) * 500),
        "confidence": round(float(k.probability), 3),
    }
    for s in segmen
    for k in s.words
]
if not captions:
    raise SystemExit("Tidak ada ucapan yang terdeteksi.")

publik = a.audio.resolve().relative_to(Path("public").resolve()).as_posix()
a.keluaran.parent.mkdir(parents=True, exist_ok=True)
a.keluaran.write_text(
    json.dumps(
        {"audio": publik, "durasiDetik": round(len(suara) / SR, 3), "captions": captions},
        ensure_ascii=False,
        indent=2,
    )
    + "\n",
    "utf-8",
)
print(f"{len(captions)} kata, {len(suara) / SR:.1f} detik -> {a.keluaran}")
print("".join(c["text"] for c in captions).strip())
