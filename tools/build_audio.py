"""Continuous Paragraph Audio + Word-Level Forced Alignment Engine.

Usage (inside WSL/Linux bash from repo root):
  PYTHONPATH="~/pylibs/tts:~/pylibs/asr" python3 tools/build_audio.py <video-id>

Capabilities:
1. Synthesizes coherent multi-sentence paragraphs (preserving natural prosody across sentences),
   OR ingests human/cloned recordings placed at `videos/<id>/audio/<seg_id>.manual.wav`.
2. Runs `faster-whisper` (`word_timestamps=True`) to extract millisecond-accurate character/word
   timings from each audio segment.
3. Automatically resolves semantic `cues` (mapping cue names -> anchor words in the script)
   to exact global frame numbers, and generates phrase-synced `captions` + `.srt`.
"""
import asyncio
from difflib import SequenceMatcher
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import unicodedata
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def sha(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:16]


def wav_seconds(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / w.getframerate()


def load_lexicon():
    lex_path = os.path.join(ROOT, "tools", "lexicon.json")
    if not os.path.exists(lex_path):
        return []
    lex = json.load(open(lex_path, encoding="utf-8"))
    return [(re.compile(r["pattern"]), r["to"]) for r in lex.get("replace", [])]


def apply_lexicon(text: str, rules) -> str:
    for pat, to in rules:
        text = pat.sub(to, text)
    return text


async def synth_edge(text: str, voice: str, rate: str, mp3_path: str):
    import edge_tts

    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, voice, rate=rate).save(mp3_path)
            return
        except Exception as e:
            print(f"  TTS retry {attempt + 1}: {type(e).__name__}")
            await asyncio.sleep(2 + attempt * 2)
    raise RuntimeError(f"TTS synthesis failed for segment: {text[:40]}...")


def normalize_wav(src_path: str, wav_path: str):
    trim = (
        "silenceremove=start_periods=1:start_threshold=-48dB,"
        "areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", src_path, "-af", trim, "-ar", "48000", "-ac", "1", wav_path],
        check=True,
    )


def srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def split_caption_clauses(text: str) -> list[str]:
    parts = re.split(r"(?<=[，。；：？！,;?!])\s*|(?<!\d)\.(?!\d)\s*", text.strip())
    clauses = []
    for p in parts:
        if not p:
            continue
        clean = re.sub(r"[，。；：、,;]+$", "", p.strip())
        if clean:
            clauses.append(clean)
    return clauses or [text.strip()]


def alignment_key(text: str) -> str:
    folded = unicodedata.normalize("NFKC", text).casefold().replace("杭", "行")
    return "".join(char for char in folded if char.isalnum())


def timed_chars(words: list[dict]) -> tuple[str, list[int]]:
    tokens, frames = [], []
    for word in words:
        token = alignment_key(word["word"])
        start = word["startFrame"]
        span = word["endFrame"] - start
        tokens.append(token)
        frames.extend(start + round(span * i / len(token)) for i in range(len(token)))
    return "".join(tokens), frames


def frame_mapper(text: str, words: list[dict], start: int, end: int):
    expected = alignment_key(text)
    recognized, timestamps = timed_chars(words)
    marks = {0: start, len(expected): end}
    for block in SequenceMatcher(None, expected, recognized, autojunk=False).get_matching_blocks():
        for i in range(block.size):
            frame = timestamps[block.b + i]
            marks[block.a + i] = max(start, min(frame, end))
    points = sorted(marks.items())

    def frame_at(position: int) -> int:
        for (left, first), (right, last) in zip(points, points[1:]):
            if position <= right:
                return first + round((last - first) * (position - left) / (right - left))
        return end

    return frame_at


def align_segment(model, wav_path: str, text: str, seg_audio_start_frame: int, fps: int, audio_sec: float):
    words_out = []
    if model is not None:
        segments, _ = model.transcribe(
            wav_path,
            language="zh",
            beam_size=5,
            word_timestamps=True,
            condition_on_previous_text=False,
            initial_prompt="以下是计算机体系结构与 GPU 技术讲解：CUDA, Warp, SRAM, Bank Conflict, Padding, XOR Swizzling, Tensor Core, Triton, FlashAttention。",
        )
        for s in segments:
            for w in s.words or []:
                token = w.word.strip()
                if not token or (w.end - w.start) < 0.015:
                    continue
                words_out.append(
                    {
                        "word": token,
                        "startFrame": seg_audio_start_frame + round(w.start * fps),
                        "endFrame": seg_audio_start_frame + round(w.end * fps),
                    }
                )

    # Use the same recognized speech to place both subtitles and visual cues.
    clauses = split_caption_clauses(text)
    audio_end = seg_audio_start_frame + math.ceil(audio_sec * fps)
    caption_frame = frame_mapper("".join(clauses), words_out, seg_audio_start_frame, audio_end)
    captions = []
    cursor = 0
    for idx, clause in enumerate(clauses):
        start = seg_audio_start_frame if idx == 0 else captions[-1]["endFrame"]
        cursor += len(alignment_key(clause))
        end = audio_end if idx == len(clauses) - 1 else min(audio_end, max(start + 1, caption_frame(cursor)))
        captions.append(
            {
                "text": clause,
                "startFrame": start,
                "endFrame": end,
            }
        )

    return words_out, captions


def resolve_cue_frame(anchor: str, words: list[dict], text: str, seg_audio_start_frame: int, total_audio_frames: int) -> int:
    clean_anchor = alignment_key(anchor)
    if not clean_anchor:
        return seg_audio_start_frame
    pos = alignment_key(text).find(clean_anchor)
    if pos >= 0:
        return frame_mapper(text, words, seg_audio_start_frame, seg_audio_start_frame + total_audio_frames)(pos)
    joined, char_to_frame = timed_chars(words)
    recognized_pos = joined.find(clean_anchor)
    if recognized_pos >= 0:
        return char_to_frame[recognized_pos]
    return seg_audio_start_frame


def main():
    vid = sys.argv[1]
    vdir = os.path.join(ROOT, "videos", vid)
    script = json.load(open(os.path.join(vdir, "script.json"), encoding="utf-8"))

    fps = script.get("fps", 60)
    voice = script.get("voice", "zh-CN-YunyangNeural")
    rate = script.get("rate", "+4%")
    rules = load_lexicon()

    audio_dir = os.path.join(vdir, "audio")
    build_dir = os.path.join(vdir, "build")
    os.makedirs(audio_dir, exist_ok=True)
    os.makedirs(build_dir, exist_ok=True)

    cache_path = os.path.join(audio_dir, "cache.json")
    cache = json.load(open(cache_path, encoding="utf-8")) if os.path.exists(cache_path) else {}

    whisper_model = None
    model_dir = os.environ.get("WHISPER_MODEL", os.path.join(ROOT, "models", "faster-whisper-small"))
    if os.path.exists(os.path.join(model_dir, "model.bin")):
        try:
            from faster_whisper import WhisperModel

            whisper_model = WhisperModel(model_dir, device="cpu", compute_type="int8")
        except Exception as e:
            print(f"Note: faster-whisper unavailable ({e}), falling back to proportional cue timing.")

    segments_out = []
    cues_out: dict[str, int] = {}
    srt_entries = []
    frame_cursor = 0

    for seg in script.get("segments", []):
        sid = seg["id"]
        lead_frames = round(seg.get("pauseBeforeSec", 0.15) * fps)
        tail_frames = round(seg.get("pauseAfterSec", 0.35) * fps)

        if "durationSec" in seg and not seg.get("text"):
            dur_frames = round(seg["durationSec"] * fps)
            cues_out[sid] = frame_cursor
            for cname, offset_sec in seg.get("cues", {}).items():
                cues_out[cname] = frame_cursor + (round(float(offset_sec) * fps) if isinstance(offset_sec, (int, float)) else 0)
            segments_out.append(
                {
                    "id": sid,
                    "title": seg.get("title"),
                    "startFrame": frame_cursor,
                    "durationFrames": dur_frames,
                }
            )
            frame_cursor += dur_frames
            continue

        text = seg["text"]
        spoken_text = apply_lexicon(seg.get("say", text), rules)
        manual_wav = os.path.join(audio_dir, f"{sid}.manual.wav")
        wav_path = os.path.join(audio_dir, f"{sid}.wav")

        if os.path.exists(manual_wav):
            key = f"manual:{os.path.getmtime(manual_wav)}"
            if cache.get(sid) != key or not os.path.exists(wav_path):
                normalize_wav(manual_wav, wav_path)
                cache[sid] = key
                print(f"[audio] normalized manual recording {sid}")
        else:
            key = sha(f"{voice}|{rate}|{spoken_text}")
            if cache.get(sid) != key or not os.path.exists(wav_path):
                mp3_path = os.path.join(audio_dir, f"{sid}.mp3")
                asyncio.run(synth_edge(spoken_text, voice, rate, mp3_path))
                normalize_wav(mp3_path, wav_path)
                os.remove(mp3_path)
                cache[sid] = key
                print(f"[audio] synthesized paragraph {sid}")

        sec = wav_seconds(wav_path)
        audio_frames = math.ceil(sec * fps)
        seg_audio_start = frame_cursor + lead_frames
        words, captions = align_segment(whisper_model, wav_path, text, seg_audio_start, fps, sec)

        cues_out[sid] = frame_cursor
        for cname, anchor in seg.get("cues", {}).items():
            if isinstance(anchor, (int, float)):
                cues_out[cname] = seg_audio_start + round(float(anchor) * fps)
            else:
                spoken_anchor = apply_lexicon(str(anchor), rules)
                cues_out[cname] = resolve_cue_frame(spoken_anchor, words, spoken_text, seg_audio_start, audio_frames)

        for cap in captions:
            t0 = cap["startFrame"] / fps
            t1 = cap["endFrame"] / fps
            srt_entries.append(f"{len(srt_entries) + 1}\n{srt_time(t0)} --> {srt_time(t1)}\n{cap['text']}\n")

        total_seg_frames = lead_frames + audio_frames + tail_frames
        segments_out.append(
            {
                "id": sid,
                "title": seg.get("title"),
                "startFrame": frame_cursor,
                "durationFrames": total_seg_frames,
                "audio": f"{vid}/audio/{sid}.wav",
                "audioOffsetFrames": lead_frames,
                "audioDurationFrames": audio_frames,
                "words": words,
                "captions": captions,
            }
        )
        frame_cursor += total_seg_frames

    active_spoken_ids = {seg["id"] for seg in script.get("segments", []) if seg.get("text")}
    cache = {k: v for k, v in cache.items() if k in active_spoken_ids}
    for fname in os.listdir(audio_dir):
        if fname.endswith(".manual.wav") or fname == "cache.json":
            continue
        if fname.endswith(".wav") or fname.endswith(".mp3"):
            stem = fname.rsplit(".", 1)[0]
            if stem not in active_spoken_ids:
                os.remove(os.path.join(audio_dir, fname))

    json.dump(cache, open(cache_path, "w", encoding="utf-8"), indent=2)
    manifest = {
        "id": vid,
        "fps": fps,
        "totalFrames": frame_cursor,
        "cues": cues_out,
        "segments": segments_out,
    }
    json.dump(manifest, open(os.path.join(build_dir, "manifest.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    open(os.path.join(build_dir, "captions.srt"), "w", encoding="utf-8").write("\n".join(srt_entries))
    print(f"[manifest] {len(segments_out)} segments, {len(cues_out)} cues, {frame_cursor} frames ({frame_cursor / fps:.1f}s @ {fps}fps)")


if __name__ == "__main__":
    main()
