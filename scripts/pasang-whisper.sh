#!/usr/bin/env bash
# Memasang Whisper versi CPU. Jalankan sekali di setiap mesin baru.
set -euo pipefail
python3 -m venv /opt/whisper-venv
/opt/whisper-venv/bin/pip install -q faster-whisper==1.2.1 av==16.1.0
/opt/whisper-venv/bin/python -c "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8')"
echo "Whisper siap."
