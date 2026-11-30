// Cross-platform Node EBU R128 loudness mastering (-14 LUFS, -1.5 dBTP) using Remotion's bundled FFmpeg on Windows or system FFmpeg.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {ROOT, buildDir, loadManifest, outDir, sh} from './common.mjs';

const findBin = (name) => {
  if (process.platform === 'win32') {
    const bundled = path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc', `${name}.exe`);
    if (fs.existsSync(bundled)) return bundled;
  }
  return name;
};

export const masterEpisode = (id) => {
  const ffmpeg = findBin('ffmpeg');
  const ffprobe = findBin('ffprobe');
  const raw = path.join(outDir(id), 'raw.mp4');
  const fin = path.join(outDir(id), `${id}.mp4`);
  if (!fs.existsSync(raw)) {
    throw new Error(`Missing ${raw}, run render first`);
  }

  const nul = process.platform === 'win32' ? 'NUL' : '/dev/null';
  const p1 = spawnSync(
    ffmpeg,
    ['-hide_banner', '-i', raw, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', nul],
    {encoding: 'utf8'},
  );
  const stderr1 = p1.stderr || '';
  const jsonMatch = stderr1.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  if (!jsonMatch) {
    // Remotion's bundled slim ffmpeg omits loudnorm; fall back to full system/WSL ffmpeg via master.sh
    sh(`bash tools/master.sh ${id}`);
    return;
  }
  const stats = JSON.parse(jsonMatch[0]);

  const filter = [
    'loudnorm=I=-14:TP=-1.5:LRA=11',
    `measured_I=${stats.input_i}`,
    `measured_TP=${stats.input_tp}`,
    `measured_LRA=${stats.input_lra}`,
    `measured_thresh=${stats.input_thresh}`,
    `offset=${stats.target_offset}`,
    'linear=true',
  ].join(':');

  const p2 = spawnSync(
    ffmpeg,
    ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', filter, '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', fin],
    {encoding: 'utf8'},
  );
  if (p2.status !== 0) {
    throw new Error(`FFmpeg loudness pass 2 failed:\n${p2.stderr}`);
  }

  const srtSrc = path.join(buildDir(id), 'captions.srt');
  if (fs.existsSync(srtSrc)) {
    fs.copyFileSync(srtSrc, path.join(outDir(id), `${id}.srt`));
  }

  const manifest = loadManifest(id);
  const vframes = spawnSync(
    ffprobe,
    ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nk=1', fin],
    {encoding: 'utf8'},
  ).stdout.trim();
  const dur = spawnSync(
    ffprobe,
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', fin],
    {encoding: 'utf8'},
  ).stdout.trim();

  const sha = crypto.createHash('sha256').update(fs.readFileSync(fin)).digest('hex');
  const report = [
    `master    ${fin}`,
    `sha256    ${sha}`,
    `frames    ${vframes} (manifest ${manifest.totalFrames})`,
    `duration  ${Number(dur).toFixed(2)}s`,
    `input_I   ${stats.input_i} LUFS -> target -14.0 LUFS`,
  ].join('\n');

  fs.writeFileSync(path.join(outDir(id), 'probe.txt'), report + '\n');
  console.log(report);
};
