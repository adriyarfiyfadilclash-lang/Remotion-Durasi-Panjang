#!/usr/bin/env bash
# Render semua lembar acuan tokoh ke out/. Pakai: npm run lembar-tokoh [skala]
set -e
B=$(mktemp -d); npx remotion bundle --out-dir="$B" >/dev/null 2>&1
printf '%s\n' LembarTokoh LembarSiluet LembarSisi DekatTua DekatMuda | xargs -P 3 -I{} npx remotion still "$B" {} "out/{}.png" --scale="${1:-1}" --browser-executable=/opt/pw-browsers/chromium --log=error
rm -rf "$B"
