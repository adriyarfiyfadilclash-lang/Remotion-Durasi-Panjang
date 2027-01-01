"""Menyusun naskah rekaman per tokoh: satu kali rekam untuk semua kalimatnya. Pakai: python3 scripts/prompt-suara.py jam"""
import json, sys
c = sys.argv[1]
N = json.load(open(f"src/cerita/{c}Naskah.json")); R = dict(l.rstrip("\n").split(" ", 1) for l in open(f"src/cerita/{c}Nada.txt") if l.strip())
grup = {}
for b in N["baris"]:
    s = "seno" if b["siapa"] == "pak sopir" else b["siapa"]
    g = grup.setdefault(s, [[]])
    if sum(len(x[1]) + 20 for x in g[-1]) > 1500: g.append([])
    g[-1].append((b["id"], f"{R.get(b['id'], '[calm]')} {b['teks']}"))
P = json.load(open(f"src/cerita/{c}Pemeran.json"))["suara"]; keluar = []
for s, g in grup.items():
    for i, x in enumerate(g): keluar.append({"berkas": f"{s.replace(' ', '-')}-{i + 1}", "suara": P[s][0], "id": [k for k, _ in x], "prompt": " [long pause]\n\n".join(t for _, t in x)})
json.dump(keluar, open(f"suara/{c}-prompt.json", "w"), ensure_ascii=False, indent=1)
for k in keluar: print(k["berkas"], k["suara"], len(k["id"]), len(k["prompt"]))
