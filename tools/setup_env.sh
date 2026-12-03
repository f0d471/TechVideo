#!/usr/bin/env bash
# Initializes Python packages (TTS + faster-whisper alignment) and local Whisper model.
set -euo pipefail
MIRROR=${TECHVIDEO_PIP_INDEX:-https://pypi.tuna.tsinghua.edu.cn/simple}

need() { command -v "$1" >/dev/null || { echo "Missing $1, install $2 first"; exit 1; }; }
need python3 python3
need pip3 python3-pip
need ffmpeg ffmpeg

if ! PYTHONPATH=~/pylibs/tts python3 -c "import edge_tts" 2>/dev/null; then
  pip3 install -q -i "$MIRROR" --target ~/pylibs/tts "edge-tts==7.2.8"
fi
if ! PYTHONPATH=~/pylibs/asr python3 -c 'import av, faster_whisper; assert "metadata_errors" in av.open.__doc__' 2>/dev/null; then
  pip3 install -q --resume-retries 5 -i "$MIRROR" --target ~/pylibs/asr --upgrade "faster-whisper==1.2.1" "av==16.1.0"
fi

M=models/faster-whisper-small
SHA=3e305921506d8872816023e4c273e75d2419fb89b24da97b4fe7bce14170d671
mkdir -p "$M"
for f in config.json tokenizer.json vocabulary.txt model.bin; do
  [ -s "$M/$f" ] || curl -sL --retry 3 -o "$M/$f" "https://www.modelscope.cn/models/pengzhendong/faster-whisper-small/resolve/master/$f"
done
echo "$SHA  $M/model.bin" | sha256sum -c -

echo "Audio & Whisper forced-alignment environment ready."
