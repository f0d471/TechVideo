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
NORM_VERSION = "v2"
DIGIT_FOLD = str.maketrans("0123456789〇", "零一二三四五六七八九零")
HOMOPHONE_FOLD = str.maketrans("杭卓虫", "行着重")
TRAD_FOLD = str.maketrans(
    {
        "優": "优", "先": "先", "面": "面", "積": "积", "顆": "颗", "單": "单", "時": "时",
        "礎": "础", "運": "运", "條": "条", "語": "语", "數": "数", "據": "据", "賴": "赖",
        "轉": "转", "觀": "观", "個": "个", "經": "经", "換": "换", "併": "并", "實": "实",
        "過": "过", "邏": "逻", "輯": "辑", "進": "进", "壓": "压", "縮": "缩", "際": "际",
        "勢": "势", "還": "还", "會": "会", "這": "这", "論": "论", "貫": "贯", "構": "构",
        "結": "结", "顯": "显", "緩": "缓", "儲": "储", "處": "处", "線": "线", "執": "执",
        "態": "态", "寬": "宽", "帶": "带", "陣": "阵", "計": "计", "動": "动", "體": "体",
        "圖": "图", "塊": "块", "設": "设", "備": "备", "連": "连", "總": "总", "複": "复",
        "雜": "杂", "調": "调", "異": "异", "協": "协", "議": "议", "門": "门", "電": "电",
        "級": "级", "內": "内", "讀": "读", "寫": "写", "譯": "译", "碼": "码", "號": "号",
        "頂": "顶", "點": "点", "柵": "栅", "紋": "纹", "樣": "样", "專": "专", "業": "业",
        "應": "应", "學": "学", "習": "习", "訓": "训", "練": "练", "網": "网", "絡": "络",
        "張": "张", "標": "标", "識": "识", "區": "区", "邊": "边", "緣": "缘", "擴": "扩",
        "獨": "独", "傳": "传", "錯": "错", "誤": "误", "檢": "检", "驗": "验", "雙": "双",
        "負": "负", "載": "载", "滿": "满", "輪": "轮", "暫": "暂", "頻": "频", "庫": "库",
        "編": "编", "驅": "驱", "週": "周", "脈": "脉", "書": "书", "裡": "里", "幾": "几",
        "僅": "仅", "隨": "随", "後": "后", "遠": "远", "細": "细", "產": "产", "續": "续",
        "閉": "闭", "開": "开", "關": "关", "斷": "断", "選": "选", "擇": "择", "預": "预",
        "測": "测", "亂": "乱", "隊": "队", "訪": "访", "問": "问", "減": "减", "歸": "归",
        "納": "纳", "鏈": "链", "視": "视", "餘": "余", "組": "组", "兩": "两", "側": "侧",
        "決": "决", "顏": "颜", "環": "环", "歷": "历", "順": "顺", "規": "规", "啟": "启",
        "發": "发", "領": "领", "採": "采", "爾": "尔", "統": "统", "長": "长", "鋪": "铺",
        "補": "补", "藝": "艺", "擁": "拥", "醫": "医", "屆": "届", "萬": "万", "億": "亿",
        "為": "为", "與": "与", "於": "于", "無": "无", "對": "对", "從": "从", "當": "当",
        "實": "实", "寫": "写", "鐘": "钟", "拍": "拍", "齊": "齐",
    }
)
CN_DIGITS = {"零": 0, "〇": 0, "一": 1, "二": 2, "两": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}
CN_UNITS = {"十": 10, "百": 100, "千": 1000}


def sha(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:16]


def wav_seconds(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / w.getframerate()


def restore_recording(vdir, stem, spec, wav_path, fps, seg_audio_start):
    """Copy an approved PCM slice and translate its archived alignment into the new cut."""
    with open(os.path.join(vdir, spec["alignment"]), encoding="utf-8") as f:
        clip = json.load(f)[stem]
    if clip["fps"] != fps:
        raise ValueError(f"{stem}: preserved alignment requires {clip['fps']} fps")
    source = os.path.join(vdir, "audio", spec["file"])
    with wave.open(source, "rb") as original:
        if original.getframerate() % fps or original.getnchannels() != 1 or original.getsampwidth() != 2:
            raise ValueError(f"{stem}: expected frame-aligned mono 16-bit PCM")
        samples_per_frame = original.getframerate() // fps
        first_sample = clip["firstSourceFrame"] * samples_per_frame
        last_sample = min(clip["endSourceFrame"] * samples_per_frame, original.getnframes())
        if not 0 <= first_sample < last_sample:
            raise ValueError(f"{stem}: invalid preserved audio range")
        original.setpos(first_sample)
        data = original.readframes(last_sample - first_sample)
        with wave.open(wav_path, "wb") as out:
            out.setparams(original.getparams())
            out.writeframes(data)

    def shift(entries):
        return [
            {**entry, "startFrame": entry["startFrame"] + seg_audio_start,
             "endFrame": entry["endFrame"] + seg_audio_start}
            for entry in entries
        ]

    return shift(clip["words"]), shift(clip["captions"]), clip["cues"]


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
        "silenceremove=start_periods=1:start_threshold=-65dB:start_silence=0.06:detection=peak,"
        "areverse,"
        "silenceremove=start_periods=1:start_threshold=-65dB:start_silence=0.06:detection=peak,"
        "areverse"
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
    # Never split on decimal points (3.14) or code/file/symbol dots (hello.cpp, threadIdx.x, tensor.to).
    # Only split on sentence-ending English periods followed by whitespace/end/CJK and not preceded by code tokens.
    parts = re.split(
        r"(?<=[，。；：？！,;?!])\s*|(?<![A-Za-z0-9_])\.(?=\s|$|[\u4e00-\u9fff])\s*",
        text.strip(),
    )
    clauses = []
    for p in parts:
        if not p:
            continue
        clean = re.sub(r"[，。；：、,;]+$", "", p.strip())
        if clean:
            clauses.append(clean)
    return clauses or [text.strip()]


def fold_chinese_numbers(text: str) -> str:
    text = re.sub(r"百分之([零〇一二两三四五六七八九十百千万点\d.]+)", r"\1", text)

    def _cn_to_digits(match: re.Match) -> str:
        token = match.group(0)
        total = 0
        current = 0
        for ch in token:
            if ch in CN_DIGITS:
                current = CN_DIGITS[ch]
            elif ch in CN_UNITS:
                unit = CN_UNITS[ch]
                total += (current if current > 0 else 1) * unit
                current = 0
        return str(total + current)

    return re.sub(r"(?=[零〇一二两三四五六七八九]*[十百千])[零〇一二两三四五六七八九十百千]+", _cn_to_digits, text)


def alignment_key(text: str) -> str:
    folded = unicodedata.normalize("NFKC", text).casefold().translate(TRAD_FOLD).translate(HOMOPHONE_FOLD)
    folded = fold_chinese_numbers(folded).translate(DIGIT_FOLD)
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
            initial_prompt="以下是计算机体系结构与 GPU 技术讲解：CUDA, GPU, CPU, ALU, Warp, SRAM, HBM, SM, GPC, Tensor Core, Shader, GeForce, Fermi, Ada, H100, AD102, Bank, Padding, XOR Swizzling, CUTLASS, Triton, FlashAttention, 着色器, 光栅化, 异或, 寄存器, 显存。",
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


def resolve_cue_frame(
    anchor: str,
    words: list[dict],
    visual_text: str,
    spoken_text: str,
    seg_audio_start_frame: int,
    total_audio_frames: int,
    vid: str = "",
    sid: str = "",
    cname: str = "",
) -> int:
    clean_anchor = alignment_key(anchor)
    if not clean_anchor:
        return seg_audio_start_frame
    end_frame = seg_audio_start_frame + total_audio_frames
    if alignment_key(spoken_text).find(clean_anchor) >= 0:
        return frame_mapper(spoken_text, words, seg_audio_start_frame, end_frame)(alignment_key(spoken_text).find(clean_anchor))
    if alignment_key(visual_text).find(clean_anchor) >= 0:
        return frame_mapper(visual_text, words, seg_audio_start_frame, end_frame)(alignment_key(visual_text).find(clean_anchor))
    raise ValueError(f"[{vid}/{sid}] cue '{cname}' anchor '{anchor}' not found in segment text/say")


def evaluate_audio_qa(sid: str, spoken_text: str, words: list[dict], audio_sec: float) -> dict:
    expected = alignment_key(spoken_text)
    recognized, _ = timed_chars(words)
    recognized_text = "".join(w["word"] for w in words)
    warnings = []
    if not words:
        return {
            "id": sid,
            "durationSec": round(audio_sec, 3),
            "expectedChars": len(expected),
            "recognizedChars": 0,
            "coverage": None,
            "headMatched": None,
            "tailMatched": None,
            "recognizedText": "",
            "warnings": ["faster-whisper skipped or produced no words"],
        }

    blocks = [b for b in SequenceMatcher(None, expected, recognized, autojunk=False).get_matching_blocks() if b.size > 0]
    matched_chars = sum(b.size for b in blocks)
    coverage = round(matched_chars / max(1, len(expected)), 4)
    head_len = min(3, len(expected))
    tail_len = min(3, len(expected))
    head_matched = any(b.a < head_len for b in blocks) if head_len > 0 else True
    tail_matched = any((b.a + b.size) > (len(expected) - tail_len) for b in blocks) if tail_len > 0 else True
    tail_unmatched = len(expected) - max((b.a + b.size for b in blocks), default=0)

    if coverage < 0.82:
        warnings.append(f"low ASR coverage {coverage:.1%} ({matched_chars}/{len(expected)})")
    if not head_matched:
        warnings.append("leading 3 chars unmatched (possible head clipping or mispronunciation)")
    if not tail_matched or tail_unmatched >= 2:
        warnings.append(f"trailing {tail_unmatched} char(s) unmatched (possible tail clipping or mispronunciation)")

    return {
        "id": sid,
        "durationSec": round(audio_sec, 3),
        "expectedChars": len(expected),
        "recognizedChars": len(recognized),
        "coverage": coverage,
        "headMatched": head_matched,
        "tailMatched": tail_matched,
        "tailUnmatchedChars": tail_unmatched,
        "recognizedText": recognized_text,
        "warnings": warnings,
    }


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

            use_cuda = os.environ.get("TV_ASR_DEVICE") == "cuda"
            whisper_model = WhisperModel(model_dir, device="cuda" if use_cuda else "cpu", compute_type="float16" if use_cuda else "int8")
        except Exception as e:
            print(f"Note: faster-whisper unavailable ({e}), falling back to proportional cue timing.")

    segments_out = []
    cues_out: dict[str, int] = {}
    srt_entries = []
    qa_entries = []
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
        segment_rate = seg.get("rate", rate)
        manual_wav = os.path.join(audio_dir, f"{sid}.manual.wav")
        wav_path = os.path.join(audio_dir, f"{sid}.wav")
        seg_audio_start = frame_cursor + lead_frames
        preserved = seg.get("preservedRecording")

        if preserved:
            words, captions, archived_cues = restore_recording(vdir, sid, preserved, wav_path, fps, seg_audio_start)
            print(f"[audio] preserved source take {sid}")
        elif os.path.exists(manual_wav):
            key = f"manual:{NORM_VERSION}:{os.path.getmtime(manual_wav)}"
            if cache.get(sid) != key or not os.path.exists(wav_path):
                normalize_wav(manual_wav, wav_path)
                cache[sid] = key
                print(f"[audio] normalized manual recording {sid}")
        else:
            key = sha(f"{NORM_VERSION}|{voice}|{segment_rate}|{spoken_text}")
            if cache.get(sid) != key or not os.path.exists(wav_path):
                mp3_path = os.path.join(audio_dir, f"{sid}.mp3")
                consent = os.environ.get("TV_TTS_ALLOWLIST")
                if consent:
                    scope = json.load(open(consent, encoding="utf-8"))
                    if scope["id"] != vid or scope["allowed"].get(sid) != seg.get("say", text):
                        raise PermissionError(f"Unexpected TTS text: {vid}/{sid}")
                asyncio.run(synth_edge(spoken_text, voice, segment_rate, mp3_path))
                normalize_wav(mp3_path, wav_path)
                os.remove(mp3_path)
                cache[sid] = key
                # A long episode may be interrupted during alignment or network synthesis.
                # Save only completed, normalized takes so a retry reuses the same recording.
                with open(cache_path + ".tmp", "w", encoding="utf-8") as snapshot:
                    json.dump(cache, snapshot, ensure_ascii=False, indent=2)
                os.replace(cache_path + ".tmp", cache_path)
                print(f"[audio] synthesized paragraph {sid}")

        sec = wav_seconds(wav_path)
        audio_frames = math.ceil(sec * fps)
        if not preserved:
            # Cache relative frames only. Never inherit another paragraph's absolute offsets.
            identity = [text, spoken_text, fps, os.environ.get("TV_ASR_DEVICE","cpu"),
                        hashlib.sha256(open(wav_path,"rb").read()).hexdigest(),
                        hashlib.sha256(open(__file__,"rb").read()).hexdigest(), model_dir]
            if whisper_model:
                import faster_whisper
                identity += [faster_whisper.__version__, os.stat(os.path.join(model_dir,"model.bin")).st_mtime_ns]
            digest = hashlib.sha256(json.dumps(identity).encode()).hexdigest()
            path = os.path.join(ROOT, ".cache", "alignment", vid, digest+".json")
            if whisper_model and os.path.isfile(path):
                pairs = json.load(open(path,encoding="utf-8"))
                print("[reuse] alignment",sid)
            else:
                pairs = align_segment(whisper_model, wav_path, text, 0, fps, sec)
                if pairs[0]:
                    os.makedirs(os.path.dirname(path),exist_ok=True)
                    with open(path+".tmp","w",encoding="utf-8") as f:
                        json.dump(pairs,f,ensure_ascii=False)
                    os.replace(path+".tmp",path)
            words, captions = [[{**item, "startFrame":item["startFrame"]+seg_audio_start,
                                 "endFrame":item["endFrame"]+seg_audio_start} for item in group] for group in pairs]

        qa = evaluate_audio_qa(sid, spoken_text, words, sec)
        cues_out[sid] = frame_cursor
        prev_cue = None
        for cname, anchor in seg.get("cues", {}).items():
            if preserved:
                cframe = seg_audio_start + archived_cues[cname]
            elif isinstance(anchor, (int, float)):
                cframe = seg_audio_start + round(float(anchor) * fps)
            else:
                spoken_anchor = apply_lexicon(str(anchor), rules)
                cframe = resolve_cue_frame(
                    spoken_anchor,
                    words,
                    text,
                    spoken_text,
                    seg_audio_start,
                    audio_frames,
                    vid=vid,
                    sid=sid,
                    cname=cname,
                )
            cues_out[cname] = cframe
            if prev_cue is not None and cframe < prev_cue[1]:
                msg = f"cue '{cname}' (frame {cframe}) precedes '{prev_cue[0]}' (frame {prev_cue[1]})"
                qa["warnings"].append(msg)
            prev_cue = (cname, cframe)

        for w in qa["warnings"]:
            print(f"[audio-qa WARN] {sid}: {w}")
        qa_entries.append(qa)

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
    json.dump(
        {
            "id": vid,
            "normVersion": NORM_VERSION,
            "warningCount": sum(len(q["warnings"]) for q in qa_entries),
            "segments": qa_entries,
        },
        open(os.path.join(build_dir, "audio_qa.json"), "w", encoding="utf-8"),
        ensure_ascii=False,
        indent=2,
    )
    open(os.path.join(build_dir, "captions.srt"), "w", encoding="utf-8").write("\n".join(srt_entries))
    warn_count = sum(len(q["warnings"]) for q in qa_entries)
    print(f"[manifest] {len(segments_out)} segments, {len(cues_out)} cues, {frame_cursor} frames ({frame_cursor / fps:.1f}s @ {fps}fps), qaWarnings={warn_count}")


if __name__ == "__main__":
    main()
