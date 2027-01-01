"""Menyatukan out/bagian + tambalan out/tambal + out/suara.wav menjadi satu video 30 fps.
Pakai: python3 scripts/gabung.py <keluaran.mp4> [crf]   (batas kirim ke HP 400 MB; crf 25 kira-kira 360 MB untuk 14 menit)
Dikerjakan 4 bagian sekaligus, disatukan tanpa dikodekan ulang, lalu diberi suara."""
import glob, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
OUT = os.environ.get("OUT", "out")  # film "kosong": OUT=out/kosong
N = -(-json.load(open(f"{OUT}/waktu.json"))["total"] // 2); T = 1920 * 1080 * 3 // 2
asal = [None] * N
for f in sorted(glob.glob(f"{OUT}/bagian/?????.mp4")) + sorted(glob.glob(f"{OUT}/tambal/?????-?????.mp4")):
    a = int(re.findall(r"(\d{5})[-.\d]*\.?mp4", f)[0]); n = int(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", f]))
    for i in range(n): asal[a + i] = (f, i)
kosong = [i for i, x in enumerate(asal) if x is None]; assert not kosong, ("gambar belum ada", kosong[:5], len(kosong))
ruas = []
for f, i in asal:
    if ruas and ruas[-1][0] == f and ruas[-1][2] == i: ruas[-1][2] += 1
    else: ruas.append([f, i, i + 1])
warna = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
crf = sys.argv[2] if len(sys.argv) > 2 else "25"
def kerja(k):
    awal, akhir = N * k // 4, N * (k + 1) // 4; o = f"{sys.argv[1]}.{k}.mp4"; posisi = tulis = 0
    E = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", "1920x1080", "-r", "15", "-i", "-", "-vf", "fps=30", "-frames:v", str(2 * (akhir - awal)), "-c:v", "libx264", "-preset", "medium", "-crf", crf, "-pix_fmt", "yuv420p", *warna, o], stdin=subprocess.PIPE)
    for f, a, b in ruas:
        x, y = max(awal, posisi) - posisi + a, min(akhir, posisi + b - a) - posisi + a; posisi += b - a
        if x >= y: continue
        p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-vf", f"trim=start_frame={x}:end_frame={y}", "-fps_mode", "passthrough", "-pix_fmt", "yuv420p", "-f", "rawvideo", "-"], stdout=subprocess.PIPE); n = 0
        while len(d := p.stdout.read(T)) == T: E.stdin.write(d); n += 1
        assert n == y - x and not d, (f, x, y, n); tulis += n
    E.stdin.close(); assert E.wait() == 0 and tulis == akhir - awal
    return o
with ThreadPoolExecutor(4) as P: bagian = list(P.map(kerja, range(4)))
daftar = sys.argv[1] + ".txt"; open(daftar, "w").write("".join(f"file '{os.path.abspath(b)}'\n" for b in bagian))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", daftar, "-i", f"{OUT}/suara.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "224k", "-ar", "48000", "-t", str(N / 15), "-movflags", "+faststart", sys.argv[1]], check=True)
for b in bagian + [daftar]: os.remove(b)
print("SELESAI", sys.argv[1], N, "gambar", os.path.getsize(sys.argv[1]) // 2**20, "MiB")
