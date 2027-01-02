#!/usr/bin/env bash
# Memasang rea-video (pembedah video per adegan, github.com/JuneYaooo/rea-video, Apache-2.0). Jalankan sekali di setiap mesin baru.
# Versinya dikunci; ganti VERSI hanya setelah isi barunya dibaca.
set -euo pipefail
VERSI=52d2e0a; RUMAH=${REA_RUMAH:-/home/user/juneyaooo/rea-video}; V=/opt/rea-video-venv
if [ ! -d "$RUMAH/.git" ]; then GIT_LFS_SKIP_SMUDGE=1 git clone -q https://github.com/JuneYaooo/rea-video "$RUMAH"; git -C "$RUMAH" checkout -q "$VERSI"; fi
python3 -m venv "$V"
"$V/bin/pip" install -q -e "$RUMAH[ocr]"
# Dua paket opencv saling menimpa; sisakan yang tanpa jendela.
"$V/bin/pip" uninstall -q -y opencv-python || true
"$V/bin/pip" install -q --force-reinstall --no-deps "opencv-python-headless>=4.8,<5"
ln -sf "$V/bin/rea-video" /usr/local/bin/rea-video
rea-video --help >/dev/null && echo "rea-video siap. Panduan: $RUMAH/skills/rea-video/SKILL.md"
