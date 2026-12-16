"""Offline verification. No synthesis. No changes to the reviewed audio or manifests."""
import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
from pathlib import Path
import build_audio as engine


async def forbidden(*args, **kwargs):
    raise AssertionError("TTS disabled during warm replay")


root = Path(engine.ROOT)
video = sys.argv[1]
if not video.replace("-", "").isalnum():
    raise ValueError(video)
source = root / "videos" / video
os.environ["WHISPER_MODEL"] = str(root / "models/faster-whisper-small")
engine.synth_edge = forbidden
engine.align_segment = lambda *args: (_ for _ in ()).throw(AssertionError("Unexpected ASR cache miss"))
with tempfile.TemporaryDirectory() as folder:
    workspace = Path(folder)
    engine.ROOT = str(workspace)
    target = workspace / "videos" / video
    target.mkdir(parents=True)
    shutil.copytree(source / "audio", target / "audio")
    shutil.copy(source / "script.json", target)
    shutil.copytree(root / ".cache/alignment" / video, workspace / ".cache/alignment" / video)
    (workspace / "tools").mkdir()
    shutil.copy(root / "tools/lexicon.json", workspace / "tools")
    log = io.StringIO()
    with contextlib.redirect_stdout(log):
        engine.main()
    for name in ("manifest.json", "audio_qa.json", "captions.srt"):
        actual = (target / "build" / name).read_bytes()
        expected = (source / "build" / name).read_bytes()
        if actual != expected:
            raise AssertionError(name)
    print(video, log.getvalue().count("[reuse] alignment"), "cached takes, byte-identical manifest, QA and SRT")
