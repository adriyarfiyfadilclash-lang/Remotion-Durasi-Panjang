#!/bin/bash
# Lembar periksa dari potongan jadi: periksa-bagian.sh <keluaran.jpg> <potongan.mp4 ...> (satu contoh tiap 15 gambar = 1 detik)
o=$1; shift; d=$(mktemp -d); i=0
for f in "$@"; do a=$((10#$(basename $f .mp4))); ffmpeg -v error -i $f -vf "select='not(mod(n,15))',scale=400:-1,drawtext=text='%{eif\:$a+n*15\:d}':x=w-tw-6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.7" -fps_mode passthrough $d/$(basename $f .mp4)-%03d.jpg; done
n=$(ls $d | wc -l); ffmpeg -v error -y -pattern_type glob -i "$d/*.jpg" -vf "tile=8x$(((n+7)/8)):padding=3" -frames:v 1 -q:v 3 $o; rm -r $d; echo $n contoh
