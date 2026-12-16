// Unified CLI for TechVideo Workstation v2.0
// Usage: node tools/tv.mjs <command> [args]
import fs from 'node:fs';
import path from 'node:path';
import {execSync,execFileSync} from 'node:child_process';
import {BLENDER, PY_ASR, PY_TTS, ROOT, buildDir, loadManifest, outDir, requireVideo, sh, videoDir} from './common.mjs';
import {generateAllSfx} from './synth_sfx.mjs';

const [cmd, id, ...rest] = process.argv.slice(2);

const HELP = `TechVideo Workstation CLI — node tools/tv.mjs <command> [episode-id] [options]

  new     <id> <title>               Scaffold a new episode from videos/_template and register it
  sfx                                Generate procedural studio micro-SFX WAVs in videos/_shared/sfx/
  audio   <id>                       Synthesize/ingest paragraph audio, align cues, and emit build/audio_qa.json
  blender <id> <shot.py> [frames]    Render a procedural 3D shot via headless Blender into videos/<id>/renders/
  stills  <id> <scale> <cue|frame>.. [--clean] [--purge]  Render inspection PNG frames to out/<id>/stills/
  model   <id> [--test-only]         Run model/*.test.mjs, then render object model plates to out/<id>/model/
  review  <id> [--scale=1] [--crf=20] [--nvenc] Render review cut with top-right page/timecode/frame burn-in
  seg     <id> [idx|segId|a-b|stale|all] [--scale=1] [--review] [--nvenc]  List or render individual segments to out/<id>/segs/
  stitch  <id> [--master]            Losslessly stitch all clean segments into out/<id>/raw.mp4 (and optionally master)
  render  <id> [--nvenc]             Render clean 1080p master stream to out/<id>/raw.mp4 (default x264 veryfast; --nvenc uses RTX NVENC)
  master  <id>                       Normalize loudness (-14 LUFS) and package clean out/<id>/<id>.mp4 + .srt
  make    <id>                       Full clean pipeline (run native WAV audio check first when script.json changes)
`;

const run = (c) => execSync(c, {stdio: 'inherit', cwd: ROOT});

const commands = {
  async new() {
    const title = rest.join(' ');
    if (!id || !/^[a-z0-9][a-z0-9-]*$/.test(id)) {
      throw new Error('Episode id must be lowercase alphanumeric with hyphens, e.g. gpu-warp-divergence');
    }
    if (!title) {
      throw new Error('Usage: node tools/tv.mjs new <id> "<Title>"');
    }
    const dst = videoDir(id);
    if (fs.existsSync(dst)) {
      throw new Error(`videos/${id} already exists`);
    }
    fs.cpSync(path.join(ROOT, 'videos/_template'), dst, {recursive: true});
    for (const f of [
      'script.json',
      'Video.tsx',
      'README.md',
      'model/MODEL.md',
      'model/objects.tsx',
      'model/ModelSheet.tsx',
    ]) {
      const p = path.join(dst, f);
      if (fs.existsSync(p)) {
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('__ID__', id).replaceAll('__TITLE__', title));
      }
    }

    const regPath = path.join(ROOT, 'videos/registry.ts');
    const ident = id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^[0-9]/, (c) => `v${c}`);
    let reg = fs.readFileSync(regPath, 'utf8');
    reg = reg.replace(
      /\n\/\/ tv\.mjs new/,
      `import ${ident} from './${id}/Video';\nimport ${ident}Model from './${id}/model/ModelSheet';\n\n// tv.mjs new`,
    );
    reg = reg.replace(
      /export const modelSheets: ModelSheetDef\[\] = \[([^\]]*)\];/,
      (_, items) => `export const modelSheets: ModelSheetDef[] = [${items.trim() ? `${items}, ` : ''}${ident}Model];`,
    );
    reg = reg.replace(
      /export const videos: VideoDef\[\] = \[([^\]]*)\];/,
      (_, items) => `export const videos: VideoDef[] = [${items.trim() ? `${items}, ` : ''}${ident}];`,
    );
    fs.writeFileSync(regPath, reg);

    const idxPath = path.join(ROOT, 'videos/README.md');
    if(!/^unit\d+-\d+$/.test(id))fs.appendFileSync(idxPath, `| \`${id}\` | ${title} | Draft |\n`);

    fs.mkdirSync(buildDir(id), {recursive: true});
    const placeholderManifest = {
      id,
      fps: 60,
      totalFrames: 360,
      cues: {intro: 0, hook: 90, main: 180},
      segments: [
        {
          id: 'intro',
          title: 'Intro',
          startFrame: 0,
          durationFrames: 360,
          captions: [{text: title, startFrame: 30, endFrame: 300}],
        },
      ],
    };
    fs.writeFileSync(path.join(buildDir(id), 'manifest.json'), JSON.stringify(placeholderManifest, null, 2) + '\n');
    console.log(`Created videos/${id} and registered in videos/registry.ts`);
  },

  async sfx() {
    generateAllSfx();
  },

  async audio() {
    execFileSync(process.execPath,["tools/editorial.mjs",id,"--production"],{stdio:"inherit"});
    requireVideo(id);
    const ttsPath = PY_TTS.replace(/^~/, '$HOME');
    const asrPath = PY_ASR.replace(/^~/, '$HOME');
    sh(`PYTHONPATH="${ttsPath}:${asrPath}" python3 tools/build_audio.py ${id}`);
    console.log(`[audio-qa] Check videos/${id}/build/audio_qa.json and run native audio QA on updated videos/${id}/audio/*.wav before render/master.`);
  },

  async blender() {
    requireVideo(id);
    const [shotFile, framesArg = '180'] = rest;
    if (!shotFile) throw new Error('Usage: node tools/tv.mjs blender <id> <shot.py> [frames]');
    if (!BLENDER) throw new Error('Blender executable not found. Set TECHVIDEO_BLENDER or configure tools/env.local.json');
    const scriptPath = path.join(videoDir(id), 'blender', shotFile);
    const shotName = path.basename(shotFile, '.py');
    const outPrefix = path.join(videoDir(id), 'renders', `${shotName}.mp4`);
    run(`"${BLENDER}" -b -P "${scriptPath}" -- --out "${outPrefix}" --fps 60 --frames ${framesArg}`);
  },

  async stills() {
    requireVideo(id);
    const clean = rest.includes('--clean');
    const purge = rest.includes('--purge');
    const args = rest.filter((a) => a !== '--clean' && a !== '--purge');
    const [scaleStr, ...targets] = args;
    if (!scaleStr || targets.length === 0) {
      throw new Error('Usage: node tools/tv.mjs stills <id> <scale> <cue|frame>... [--clean] [--purge]');
    }
    const m = loadManifest(id);
    const frames = targets.map((t) => ({
      frame: /^\d+$/.test(t) ? +t : (m.cues[t] ?? 0),
      name: t,
    }));
    const dir = path.join(outDir(id), 'stills');
    if (purge && fs.existsSync(dir)) {
      for (const f of fs.readdirSync(dir)) {
        if (f.endsWith('.png')) fs.unlinkSync(path.join(dir, f));
      }
    }
    const {renderStills} = await import('./stills.mjs');
    await renderStills(id, +scaleStr, frames, dir, {inputProps: {reviewHud: !clean}});
    console.log(`Saved ${frames.length} stills to out/${id}/stills/${clean ? ' (clean)' : ' (review HUD)'}`);
  },

  async model() {
    requireVideo(id);
    const modelDir = path.join(videoDir(id), 'model');
    const tests = fs.existsSync(modelDir) ? fs.readdirSync(modelDir).filter((f) => f.endsWith('.test.mjs')) : [];
    if (tests.length === 0) throw new Error(`videos/${id}/model/ 缺少 *.test.mjs：先建模、写断言，再出图`);
    run(`node --test ${tests.map((f) => `videos/${id}/model/${f}`).join(' ')}`);
    if (rest.includes('--test-only')) return;
    const src = fs.readFileSync(path.join(modelDir, 'ModelSheet.tsx'), 'utf8');
    const block = src.match(/export const PLATES\s*=\s*\[([^\]]*)\]/)?.[1] ?? '';
    const plates = [...block.matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    const dir = path.join(outDir(id), 'model');
    if (fs.existsSync(dir)) {
      const keep = new Set(plates.map((p) => `${p}.png`));
      for (const f of fs.readdirSync(dir)) {
        if (f.endsWith('.png') && !keep.has(f)) fs.unlinkSync(path.join(dir, f));
      }
    }
    const {renderStills} = await import('./stills.mjs');
    await renderStills(`${id}-model`, 1, plates.map((name, frame) => ({frame, name})), dir);
    console.log(`Saved ${plates.length} model plates to out/${id}/model/`);
  },

  async review() {
    requireVideo(id);
    const dir = outDir(id);
    fs.mkdirSync(dir, {recursive: true});
    const scaleArg = rest.find((a) => a.startsWith('--scale='))?.split('=')[1] ?? '1';
    const crfArg = rest.find((a) => a.startsWith('--crf='))?.split('=')[1] ?? '20';
    const useNvenc = rest.includes('--nvenc');
    const encFlags = useNvenc
      ? '--hardware-acceleration=if-possible --video-bitrate=10M'
      : `--crf=${crfArg} --x264-preset=veryfast`;
    const propsFile = path.join(dir, '.review-props.json');
    fs.writeFileSync(propsFile, JSON.stringify({reviewHud: true}));
    try {
      run(
        `npx remotion render ${id} out/${id}/${id}.review.mp4 --props="${propsFile}" ${encFlags} --scale=${scaleArg}`,
      );
      console.log(`Saved review cut to out/${id}/${id}.review.mp4`);
    } finally {
      if (fs.existsSync(propsFile)) fs.unlinkSync(propsFile);
    }
  },

  async seg() {
    requireVideo(id);
    const {renderSegments} = await import('./segments.mjs');
    renderSegments(id, rest);
  },

  async stitch() {
    requireVideo(id);
    const {stitchSegments} = await import('./segments.mjs');
    stitchSegments(id);
    if (rest.includes('--master')) {
      await commands.master();
    }
  },

  async render() {
    requireVideo(id);
    fs.mkdirSync(outDir(id), {recursive: true});
    const useNvenc = rest.includes('--nvenc');
    const encFlags = useNvenc
      ? '--hardware-acceleration=if-possible --video-bitrate=12M'
      : '--crf=18 --x264-preset=veryfast';
    run(`npx remotion render ${id} out/${id}/raw.mp4 ${encFlags}`);
  },

  async master() {
    requireVideo(id);
    const {masterEpisode} = await import('./master.mjs');
    await masterEpisode(id);
  },

  async make() {
    requireVideo(id);
    const modelDir = path.join(videoDir(id), 'model');
    const tests = fs.existsSync(modelDir) ? fs.readdirSync(modelDir).filter((f) => f.endsWith('.test.mjs')) : [];
    if (tests.length > 0) {
      run(`node --test ${tests.map((f) => `videos/${id}/model/${f}`).join(' ')}`);
    }
    generateAllSfx();
    await commands.audio();
    run('npm run typecheck');
    await commands.render();
    await commands.master();
  },
};

const main = async () => {
  if (!cmd || !commands[cmd]) {
    console.log(HELP);
    process.exit(cmd ? 1 : 0);
  }
  await commands[cmd]();
};

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
