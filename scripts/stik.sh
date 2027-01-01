#!/bin/bash
# Gambar periksa gaya 2D: scripts/stik.sh [StikArfiy StikPemeran StikFinal] -> out/<nama>.jpg
cd "$(dirname "$0")/.."; npx remotion bundle src/index.ts --out-dir out/bundel-stik --public-dir out/pub >/dev/null 2>&1
for n in ${@:-StikArfiy StikPemeran StikFinal}; do npx remotion still out/bundel-stik $n out/$n.jpg --image-format jpeg --jpeg-quality 92 --gl swangle --browser-executable /opt/pw-browsers/chromium --timeout 180000 2>&1 | grep -iE "error|cannot" | head -5 & done; wait; ls -l out/Stik*.jpg out/Kosong*.jpg 2>/dev/null
