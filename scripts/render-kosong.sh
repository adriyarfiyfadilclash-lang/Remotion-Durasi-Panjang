#!/bin/bash
# Merender film "kosong" per potongan 150 gambar, 4 sekaligus; potongan yang sudah jadi dilewati.
# Dengan angka (awal-akhir ...): merender ulang rentang itu ke out/kosong/tambal.
cd "$(dirname "$0")/.."; export BUNDEL=$PWD/out/kosong/bundel$([ $# -gt 0 ] && echo -tambal) KOMPOSISI=Kosong; mkdir -p out/kosong/bagian out/kosong/tambal
node scripts/gerbang.mjs buka kosong render || exit 1
node scripts/waktu-kosong.mjs; N=$(node -p 'Math.ceil(JSON.parse(require("fs").readFileSync("out/kosong/waktu.json")).total/2)')
satu() { a=${1%-*}; b=${1#*-}; if [ "$2" = tambal ]; then o=$(printf "out/kosong/tambal/%05d-%05d.mp4" $a $b); else o=$(printf "out/kosong/bagian/%05d.mp4" $a); fi; [ -f $o ] && exit 0; for k in 1 2 3; do timeout 1700 node scripts/render-film.mjs $a $b $o --paralel 1 > $o.txt 2>&1 && break; done; grep SELESAI $o.txt || echo "GAGAL $1"; }
export -f satu
if [ $# -gt 0 ]; then printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'satu {} tambal'; else for a in $(seq 0 150 $((N-1))); do echo $a-$((a+149)); done | xargs -P 4 -I{} bash -c 'satu {}'; fi
