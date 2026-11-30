#!/usr/bin/env bash
# Two-pass EBU R128 loudness normalization (-14 LUFS, -1.5 dBTP) + stream verification.
set -euo pipefail
id=$1
raw=out/$id/raw.mp4
fin=out/$id/$id.mp4
[ -f "$raw" ] || { echo "Missing $raw, run render first"; exit 1; }

m=$(ffmpeg -hide_banner -i "$raw" -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$m" | grep "\"$1\"" | sed -E 's/.*: "([^"]+)".*/\1/'; }

ffmpeg -hide_banner -loglevel error -y -i "$raw" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" \
  -ar 48000 -c:a aac -b:a 256k "$fin"

if [ -f "videos/$id/build/captions.srt" ]; then
  cp "videos/$id/build/captions.srt" "out/$id/$id.srt"
fi

expect=$(python3 -c "import json;m=json.load(open('videos/$id/build/manifest.json'));print(m['totalFrames'])")
vframes=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of default=nw=1:nk=1 "$fin")
dur=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$fin")
[ "$vframes" = "$expect" ] && fcheck="exact" || fcheck="mismatch"
loud=$(ffmpeg -hide_banner -i "$fin" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2 | tr -s ' ' | tr '\n' ' ')

{
  echo "master    $fin"
  echo "sha256    $(sha256sum "$fin" | cut -d' ' -f1)"
  echo "frames    $vframes (manifest $expect, $fcheck); duration ${dur}s"
  echo "loudness  $loud"
} | tee "out/$id/probe.txt"
