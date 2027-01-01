#!/bin/bash
# Merender ulang rentang gambar tertentu (awal-akhir ...) ke out/tambal/, 4 sekaligus. Dipasang oleh scripts/gabung.py.
cd "$(dirname "$0")/.."; export BUNDEL=$PWD/out/bundel; mkdir -p out/tambal
satu() { a=${1%-*}; b=${1#*-}; o=$(printf "out/tambal/%05d-%05d.mp4" $a $b); [ -f $o ] && exit 0; for k in 1 2 3; do timeout 1500 node scripts/render-film.mjs $a $b $o --paralel 1 > out/tambal/$1.txt 2>&1 && break; done; grep SELESAI out/tambal/$1.txt || echo "GAGAL $1"; }
export -f satu; printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'satu {}'
