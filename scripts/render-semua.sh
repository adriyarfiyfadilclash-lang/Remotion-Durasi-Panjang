#!/bin/bash
# Merender seluruh film per potongan 200 gambar, 4 potongan sekaligus. Potongan yang sudah jadi dilewati, jadi aman dilanjutkan.
cd "$(dirname "$0")/.."; export BUNDEL=$PWD/out/bundel; mkdir -p out/bagian
node scripts/waktu-film.mjs --diam; N=$(node -p 'Math.ceil(JSON.parse(require("fs").readFileSync("out/waktu.json")).total/2)')
satu() { o=$(printf "out/bagian/%05d.mp4" $1); [ -f $o ] && exit 0; for k in 1 2 3; do timeout 1500 node scripts/render-film.mjs $1 $(($1+199)) $o --paralel 1 > out/bagian/$1.txt 2>&1 && break; done; grep SELESAI out/bagian/$1.txt || echo "GAGAL $1"; }
export -f satu; seq 0 200 $((N-1)) | xargs -P 4 -I{} bash -c 'satu {}'
