"""Menyatukan out/bagian + tambalan out/tambal + out/suara.wav menjadi satu video 30 fps.
Pakai: python3 scripts/gabung.py <keluaran.mp4> [crf]"""
import glob, json, re, subprocess, sys
N = -(-json.load(open("out/waktu.json"))["total"] // 2); T = 1920 * 1080 * 3 // 2
asal = [None] * N
for f in sorted(glob.glob("out/bagian/?????.mp4")) + sorted(glob.glob("out/tambal/?????-?????.mp4")):
    a = int(re.findall(r"(\d{5})[-.\d]*\.?mp4", f)[0]); n = int(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", f]))
    for i in range(n): asal[a + i] = (f, i)
kosong = [i for i, x in enumerate(asal) if x is None]; assert not kosong, ("gambar belum ada", kosong[:5], len(kosong))
ruas = []
for f, i in asal:
    if ruas and ruas[-1][0] == f and ruas[-1][2] == i: ruas[-1][2] += 1
    else: ruas.append([f, i, i + 1])
warna = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
E = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", "1920x1080", "-r", "15", "-i", "-", "-i", "out/suara.wav", "-map", "0:v", "-map", "1:a", "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", sys.argv[2] if len(sys.argv) > 2 else "20", "-pix_fmt", "yuv420p", *warna, "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-t", str(N / 15), "-movflags", "+faststart", sys.argv[1]], stdin=subprocess.PIPE)
tulis = 0
for f, a, b in ruas:
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-vf", f"trim=start_frame={a}:end_frame={b}", "-fps_mode", "passthrough", "-pix_fmt", "yuv420p", "-f", "rawvideo", "-"], stdout=subprocess.PIPE); n = 0
    while len(d := p.stdout.read(T)) == T: E.stdin.write(d); n += 1
    assert n == b - a and not d, (f, a, b, n); tulis += n
E.stdin.close(); assert E.wait() == 0 and tulis == N; print("SELESAI", sys.argv[1], tulis, "gambar", len(ruas), "ruas")
