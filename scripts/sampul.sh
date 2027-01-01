#!/bin/bash
# Merender gambar sampul YouTube ke out/sampul.png lalu JPG 1920x1080 (di bawah batas 2 MB).
cd "$(dirname "$0")/.."; npx remotion still src/index.ts Sampul out/sampul.png --public-dir out/pub --gl swangle --browser-executable /opt/pw-browsers/chromium --timeout 180000 2>&1 | grep -iE "error|out/|NaN" | grep -v computeBounding | tail -5
ffmpeg -v error -y -i out/sampul.png -q:v 2 out/sampul.jpg; ls -l out/sampul.jpg
