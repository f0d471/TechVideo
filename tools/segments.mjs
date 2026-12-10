// Segment-level Remotion render (`seg`) and lossless-video / sample-exact-audio stitching (`stitch`).
import fs from 'node:fs';
import path from 'node:path';
import {execSync, spawnSync} from 'node:child_process';
import {ROOT, findBin, loadManifest, outDir} from './common.mjs';

export const segsDir = (id) => path.join(outDir(id), 'segs');
export const segStatePath = (id) => path.join(segsDir(id), 'state.json');

export const segFilename = (idx, segId, preview = false) => {
  const num = String(idx).padStart(2, '0');
  return `${preview ? 'preview_' : ''}${num}_${segId}.mp4`;
};

export const readSegState = (id) => {
  const p = segStatePath(id);
  if (!fs.existsSync(p)) return {segments: {}};
  try {
    const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
    return {segments: parsed?.segments ?? {}};
  } catch {
    return {segments: {}};
  }
};

export const writeSegState = (id, state) => {
  const dir = segsDir(id);
  fs.mkdirSync(dir, {recursive: true});
  fs.writeFileSync(segStatePath(id), JSON.stringify(state, null, 2) + '\n');
};

export const assertContiguousManifest = (manifest) => {
  if (!Array.isArray(manifest?.segments) || manifest.segments.length === 0) {
    throw new Error(`Manifest for ${manifest?.id ?? 'unknown'} has no segments[]`);
  }
  let cursor = 0;
  for (let i = 0; i < manifest.segments.length; i++) {
    const seg = manifest.segments[i];
    if (seg.startFrame !== cursor) {
      throw new Error(
        `Non-contiguous manifest at segment #${i} (${seg.id}): expected startFrame=${cursor}, got ${seg.startFrame}`,
      );
    }
    if (!Number.isInteger(seg.durationFrames) || seg.durationFrames <= 0) {
      throw new Error(`Invalid durationFrames at segment #${i} (${seg.id}): ${seg.durationFrames}`);
    }
    cursor += seg.durationFrames;
  }
  if (cursor !== manifest.totalFrames) {
    throw new Error(`Manifest segments sum to ${cursor} frames, but totalFrames=${manifest.totalFrames}`);
  }
};

export const getSegmentStatus = (seg, idx, fps, state, dir) => {
  const expectedFile = segFilename(idx, seg.id, false);
  const fullPath = path.join(dir, expectedFile);
  const rec = state?.segments?.[seg.id];

  if (!fs.existsSync(fullPath)) {
    return {status: 'MISSING', reason: 'not rendered', file: expectedFile, fullPath, rec};
  }
  if (!rec) {
    return {status: 'STALE', reason: 'missing state metadata', file: expectedFile, fullPath, rec};
  }
  if (
    rec.index !== idx ||
    rec.startFrame !== seg.startFrame ||
    rec.durationFrames !== seg.durationFrames ||
    rec.fps !== fps ||
    rec.file !== expectedFile
  ) {
    const wasEnd = rec.startFrame + rec.durationFrames - 1;
    const nowEnd = seg.startFrame + seg.durationFrames - 1;
    return {
      status: 'STALE',
      reason: `timing changed (${rec.startFrame}..${wasEnd} -> ${seg.startFrame}..${nowEnd})`,
      file: expectedFile,
      fullPath,
      rec,
    };
  }
  if (rec.scale !== 1) {
    return {status: 'STALE', reason: `scale=${rec.scale} (need 1)`, file: expectedFile, fullPath, rec};
  }
  return {status: 'READY', reason: rec.encoder ?? 'x264', file: expectedFile, fullPath, rec};
};

export const resolveSegmentTargets = (manifest, tokens, state, dir) => {
  const segs = manifest.segments;
  const fps = manifest.fps ?? 60;
  const picked = new Set();

  for (const raw of tokens) {
    if (raw === 'all') {
      segs.forEach((_, i) => picked.add(i));
      continue;
    }
    if (raw === 'stale') {
      segs.forEach((seg, i) => {
        const st = getSegmentStatus(seg, i, fps, state, dir);
        if (st.status !== 'READY') picked.add(i);
      });
      continue;
    }
    const rangeMatch = raw.match(/^(\d+)(?:-|\.\.)(\d+)$/);
    if (rangeMatch) {
      const a = Number(rangeMatch[1]);
      const b = Number(rangeMatch[2]);
      if (a > b || a < 0 || b >= segs.length) {
        throw new Error(`Segment range "${raw}" out of bounds (valid: 0..${segs.length - 1})`);
      }
      for (let i = a; i <= b; i++) picked.add(i);
      continue;
    }
    if (/^\d+$/.test(raw)) {
      const idx = Number(raw);
      if (idx < 0 || idx >= segs.length) {
        throw new Error(`Segment index ${idx} out of bounds (valid: 0..${segs.length - 1})`);
      }
      picked.add(idx);
      continue;
    }
    const byId = segs.findIndex((s) => s.id === raw);
    if (byId >= 0) {
      picked.add(byId);
      continue;
    }
    throw new Error(
      `Unknown segment "${raw}". Valid indices: 0..${segs.length - 1}, IDs: ${segs.map((s) => s.id).join(', ')}, or "all" / "stale".`,
    );
  }

  return [...picked].sort((a, b) => a - b);
};

export const buildConcatList = (entries, fps) =>
  entries
    .map((e) => {
      const normalized = e.fullPath.replace(/\\/g, '/').replace(/'/g, "'\\''");
      const exactDur = (e.seg.durationFrames / fps).toFixed(6);
      return `file '${normalized}'\nduration ${exactDur}`;
    })
    .join('\n') + '\n';

export const buildAudioConcatFilter = (segments, fps, hasAudioFlags, sampleRate = 48000) => {
  const chains = segments.map((seg, i) => {
    const expectedSamples = Math.round((seg.durationFrames * sampleRate) / fps);
    if (hasAudioFlags[i]) {
      return `[${i + 1}:a:0]aresample=${sampleRate},aformat=sample_rates=${sampleRate}:channel_layouts=stereo,apad,atrim=end_sample=${expectedSamples},asetpts=PTS-STARTPTS[a${i}]`;
    }
    return `anullsrc=r=${sampleRate}:cl=stereo,atrim=end_sample=${expectedSamples},asetpts=PTS-STARTPTS[a${i}]`;
  });

  if (segments.length === 1) {
    return {filter: chains[0], outLabel: '[a0]'};
  }
  const inputs = segments.map((_, i) => `[a${i}]`).join('');
  return {
    filter: `${chains.join(';')};${inputs}concat=n=${segments.length}:v=0:a=1[aout]`,
    outLabel: '[aout]',
  };
};

export const listSegments = (id) => {
  const manifest = loadManifest(id);
  assertContiguousManifest(manifest);
  const fps = manifest.fps ?? 60;
  const dir = segsDir(id);
  const state = readSegState(id);
  const totalSec = (manifest.totalFrames / fps).toFixed(2);

  console.log(`Segments for ${id} (${manifest.segments.length} segs, ${manifest.totalFrames} frames, ${totalSec}s @ ${fps}fps):`);
  let readyCount = 0;
  for (let i = 0; i < manifest.segments.length; i++) {
    const seg = manifest.segments[i];
    const st = getSegmentStatus(seg, i, fps, state, dir);
    if (st.status === 'READY') readyCount++;
    const endFrame = seg.startFrame + seg.durationFrames - 1;
    const sec = (seg.durationFrames / fps).toFixed(2).padStart(6);
    const range = `${String(seg.startFrame).padStart(5)}..${String(endFrame).padEnd(5)}`;
    const tag = `[${st.status}]`.padEnd(9);
    const previewFile = path.join(dir, segFilename(i, seg.id, true));
    const previewNote = fs.existsSync(previewFile) ? ' (+preview)' : '';
    const detail = st.status === 'READY' ? st.reason : st.reason;
    console.log(
      `  ${String(i).padStart(2)}  ${seg.id.padEnd(28)} ${range} (${sec}s)  ${tag} ${detail}${previewNote}  ${seg.title ?? ''}`,
    );
  }
  console.log(`Ready for stitch: ${readyCount}/${manifest.segments.length}`);
};

export const renderSegments = (id, rawArgs) => {
  const manifest = loadManifest(id);
  assertContiguousManifest(manifest);
  const fps = manifest.fps ?? 60;

  const listOnly = rawArgs.includes('--list');
  const useNvenc = rawArgs.includes('--nvenc');
  const reviewHud = rawArgs.includes('--review');
  const scaleRaw = rawArgs.find((a) => a.startsWith('--scale='))?.split('=')[1];
  const crfRaw = rawArgs.find((a) => a.startsWith('--crf='))?.split('=')[1];
  const scale = scaleRaw ? Number(scaleRaw) : 1;
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error(`Invalid --scale value: ${scaleRaw}`);
  }
  const crf = crfRaw ?? (reviewHud || scale !== 1 ? '20' : '18');
  const tokens = rawArgs.filter((a) => !a.startsWith('--'));

  if (listOnly || tokens.length === 0) {
    listSegments(id);
    return;
  }

  const dir = segsDir(id);
  fs.mkdirSync(dir, {recursive: true});
  const state = readSegState(id);
  const indices = resolveSegmentTargets(manifest, tokens, state, dir);
  if (indices.length === 0) {
    console.log(`All ${manifest.segments.length} segments for ${id} are already up-to-date.`);
    return;
  }

  const isPreview = scale !== 1 || reviewHud;
  const encoder = useNvenc ? 'nvenc' : 'x264';
  const encFlags = useNvenc
    ? `--hardware-acceleration=if-possible --video-bitrate=${isPreview ? '10M' : '12M'}`
    : `--crf=${crf} --x264-preset=veryfast`;

  let propsFile = null;
  let bundleDir = null;
  if (reviewHud) {
    propsFile = path.join(dir, '.seg-review-props.json');
    fs.writeFileSync(propsFile, JSON.stringify({reviewHud: true}));
  }

  try {
    if (indices.length > 1) {
      bundleDir = path.join(dir, '.seg-bundle');
      fs.rmSync(bundleDir, {recursive: true, force: true});
      console.log(`Bundling once for ${indices.length} segments...`);
      execSync(`npx remotion bundle --out-dir="${bundleDir}"`, {stdio: 'inherit', cwd: ROOT});
    }

    for (const idx of indices) {
      const seg = manifest.segments[idx];
      const startFrame = seg.startFrame;
      const endFrame = seg.startFrame + seg.durationFrames - 1;
      const file = segFilename(idx, seg.id, isPreview);
      const relOut = path.posix.join('out', id, 'segs', file);
      const sec = (seg.durationFrames / fps).toFixed(2);
      const modeLabel = isPreview ? `preview scale=${scale}${reviewHud ? ' +HUD' : ''}` : `clean ${encoder}`;

      console.log(`\n[seg ${idx}/${manifest.segments.length - 1}] ${seg.id} (${startFrame}-${endFrame}, ${seg.durationFrames}f / ${sec}s, ${modeLabel})`);
      const entryArg = bundleDir ? `"${bundleDir}" ` : '';
      const propsFlag = propsFile ? ` --props="${propsFile}"` : '';
      const scaleFlag = scale !== 1 ? ` --scale=${scale}` : '';
      execSync(
        `npx remotion render ${entryArg}${id} "${relOut}" --frames=${startFrame}-${endFrame}${propsFlag} ${encFlags}${scaleFlag}`,
        {stdio: 'inherit', cwd: ROOT},
      );

      if (!isPreview) {
        state.segments[seg.id] = {
          index: idx,
          id: seg.id,
          file,
          startFrame,
          durationFrames: seg.durationFrames,
          fps,
          scale: 1,
          encoder,
          crf: useNvenc ? null : crf,
          renderedAt: new Date().toISOString(),
        };
        writeSegState(id, state);
      }
      console.log(`Saved ${path.join(dir, file)}`);
    }
  } finally {
    if (propsFile && fs.existsSync(propsFile)) fs.unlinkSync(propsFile);
    if (bundleDir && fs.existsSync(bundleDir)) fs.rmSync(bundleDir, {recursive: true, force: true});
  }
};

const probeSegment = (ffprobe, filePath) => {
  const res = spawnSync(
    ffprobe,
    ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,nb_frames,duration', '-of', 'json', filePath],
    {encoding: 'utf8'},
  );
  if (res.status !== 0) {
    throw new Error(`ffprobe failed for ${filePath}:\n${res.stderr}`);
  }
  const data = JSON.parse(res.stdout || '{}');
  const streams = data.streams ?? [];
  const video = streams.find((s) => s.codec_type === 'video');
  const audio = streams.find((s) => s.codec_type === 'audio');
  if (!video) {
    throw new Error(`No video stream found in ${filePath}`);
  }
  return {
    width: Number(video.width),
    height: Number(video.height),
    codec: video.codec_name,
    nbFrames: Number(video.nb_frames),
    videoDuration: Number(video.duration),
    audioDuration: audio ? Number(audio.duration) : 0,
    hasAudio: Boolean(audio),
  };
};

export const stitchSegments = (id) => {
  const manifest = loadManifest(id);
  assertContiguousManifest(manifest);
  const fps = manifest.fps ?? 60;
  const dir = segsDir(id);
  const state = readSegState(id);

  const problems = [];
  const entries = [];
  const encoders = new Set();

  for (let i = 0; i < manifest.segments.length; i++) {
    const seg = manifest.segments[i];
    const st = getSegmentStatus(seg, i, fps, state, dir);
    if (st.status !== 'READY') {
      problems.push(`  #${i} ${seg.id}: ${st.status} (${st.reason})`);
    } else {
      encoders.add(st.rec.encoder ?? 'x264');
      entries.push({idx: i, seg, fullPath: st.fullPath, rec: st.rec});
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `Cannot stitch ${id}: ${problems.length} segment(s) not ready:\n${problems.join('\n')}\nRun: node tools/tv.mjs seg ${id} stale`,
    );
  }
  if (encoders.size > 1) {
    throw new Error(
      `Cannot lossless-stitch mixed encoders (${[...encoders].join(', ')}) for ${id}. Re-render mismatched segments with the same encoder.`,
    );
  }

  const ffmpeg = findBin('ffmpeg');
  const ffprobe = findBin('ffprobe');

  const probes = entries.map((e) => ({...e, probe: probeSegment(ffprobe, e.fullPath)}));
  const ref = probes[0].probe;
  for (const p of probes) {
    if (p.probe.nbFrames !== p.seg.durationFrames) {
      throw new Error(
        `Frame count mismatch in ${p.fullPath}: got ${p.probe.nbFrames}, manifest expects ${p.seg.durationFrames}`,
      );
    }
    if (p.probe.width !== ref.width || p.probe.height !== ref.height || p.probe.codec !== ref.codec) {
      throw new Error(
        `Stream mismatch in ${p.fullPath}: ${p.probe.codec} ${p.probe.width}x${p.probe.height} vs ${ref.codec} ${ref.width}x${ref.height}`,
      );
    }
  }

  const concatListPath = path.join(dir, '.concat.txt');
  fs.writeFileSync(concatListPath, buildConcatList(probes, fps));

  const {filter, outLabel} = buildAudioConcatFilter(
    manifest.segments,
    fps,
    probes.map((p) => p.probe.hasAudio),
  );

  const rawOut = path.join(outDir(id), 'raw.mp4');
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', concatListPath];
  for (const p of probes) {
    args.push('-i', p.fullPath);
  }
  args.push(
    '-filter_complex',
    filter,
    '-map',
    '0:v:0',
    '-map',
    outLabel,
    '-c:v',
    'copy',
    '-c:a',
    'aac',
    '-b:a',
    '320k',
    '-ar',
    '48000',
    '-movflags',
    '+faststart',
    rawOut,
  );

  const t0 = Date.now();
  try {
    const res = spawnSync(ffmpeg, args, {encoding: 'utf8'});
    if (res.status !== 0) {
      throw new Error(`FFmpeg stitch failed:\n${res.stderr}`);
    }
  } finally {
    if (fs.existsSync(concatListPath)) fs.unlinkSync(concatListPath);
  }

  const outProbe = probeSegment(ffprobe, rawOut);
  if (outProbe.nbFrames !== manifest.totalFrames) {
    throw new Error(
      `Stitched frame count mismatch in ${rawOut}: got ${outProbe.nbFrames}, expected ${manifest.totalFrames}`,
    );
  }
  const expectedSec = manifest.totalFrames / fps;
  if (Math.abs(outProbe.videoDuration - expectedSec) > 0.02 || Math.abs(outProbe.audioDuration - expectedSec) > 0.02) {
    throw new Error(
      `Stitched A/V duration drift in ${rawOut}: video=${outProbe.videoDuration.toFixed(4)}s, audio=${outProbe.audioDuration.toFixed(4)}s, expected=${expectedSec.toFixed(4)}s`,
    );
  }
  const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
  console.log(
    `Stitched ${probes.length} segments -> ${rawOut} (${outProbe.nbFrames}/${manifest.totalFrames} frames, video ${outProbe.videoDuration.toFixed(3)}s / audio ${outProbe.audioDuration.toFixed(3)}s, lossless video copy + sample-exact audio in ${elapsed}s)`,
  );
};
