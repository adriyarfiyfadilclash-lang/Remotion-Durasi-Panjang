#!/usr/bin/env bash
# Render lembar tokoh ke out/. Pakai: npm run lembar-tokoh [skala] [nama lembar ...]
set -e
B=$(mktemp -d); npx remotion bundle --out-dir="$B" >/dev/null 2>&1
L=("${@:2}"); [ ${#L[@]} -gt 0 ] || L=(LembarTokoh LembarSiluet LembarSisi DekatTua DekatMuda)
printf '%s\n' "${L[@]}" | xargs -P 3 -I{} npx remotion still "$B" {} "out/{}.png" --scale="${1:-1}" --browser-executable=/opt/pw-browsers/chromium --log=error
rm -rf "$B"
