// Unified CLI for TechVideo Workstation v2.0
// Usage: node tools/tv.mjs <command> [args]
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {BLENDER, PY_ASR, PY_TTS, ROOT, buildDir, loadManifest, outDir, requireVideo, sh, videoDir} from './common.mjs';
import {generateAllSfx} from './synth_sfx.mjs';

const [cmd, id, ...rest] = process.argv.slice(2);

const HELP = `TechVideo Workstation CLI — node tools/tv.mjs <command> [episode-id] [options]

  new     <id> <title>               Scaffold a new episode from videos/_template and register it
  sfx                                Generate procedural studio micro-SFX WAVs in videos/_shared/sfx/
  audio   <id>                       Synthesize/ingest paragraph audio + run Whisper word-level cue alignment
  blender <id> <shot.py> [frames]    Render a procedural 3D shot via headless Blender into videos/<id>/renders/
  stills  <id> <scale> <cue|frame>.. Render high-res inspection PNG frames to out/<id>/stills/
  render  <id>                       Render full 1080p video to out/<id>/raw.mp4
  master  <id>                       Normalize loudness (-14 LUFS) and package out/<id>/<id>.mp4 + .srt
  make    <id>                       Full pipeline: sfx -> audio -> typecheck -> render -> master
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
    for (const f of ['script.json', 'Video.tsx', 'README.md']) {
      const p = path.join(dst, f);
      if (fs.existsSync(p)) {
        fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('__ID__', id).replaceAll('__TITLE__', title));
      }
    }

    const regPath = path.join(ROOT, 'videos/registry.ts');
    const ident = id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^[0-9]/, (c) => `v${c}`);
    let reg = fs.readFileSync(regPath, 'utf8');
    reg = reg.replace(
      /\nexport const videos: VideoDef\[\] = \[/,
      `import ${ident} from './${id}/Video';\n\nexport const videos: VideoDef[] = [`,
    );
    reg = reg.replace(/\];\s*$/, `${reg.includes('= [];') ? '' : ', '}${ident}];\n`).replace('[, ', '[');
    fs.writeFileSync(regPath, reg);

    const idxPath = path.join(ROOT, 'videos/README.md');
    fs.appendFileSync(idxPath, `| \`${id}\` | ${title} | Draft |\n`);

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
    requireVideo(id);
    const ttsPath = PY_TTS.replace(/^~/, '$HOME');
    const asrPath = PY_ASR.replace(/^~/, '$HOME');
    sh(`PYTHONPATH="${ttsPath}:${asrPath}" python3 tools/build_audio.py ${id}`);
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
    const [scaleStr, ...targets] = rest;
    if (!scaleStr || targets.length === 0) {
      throw new Error('Usage: node tools/tv.mjs stills <id> <scale> <cue|frame>...');
    }
    const m = loadManifest(id);
    const frames = targets.map((t) => ({
      frame: /^\d+$/.test(t) ? +t : (m.cues[t] ?? 0),
      name: t,
    }));
    const dir = path.join(outDir(id), 'stills');
    const {renderStills} = await import('./stills.mjs');
    await renderStills(id, +scaleStr, frames, dir);
    console.log(`Saved ${frames.length} stills to out/${id}/stills/`);
  },

  async render() {
    requireVideo(id);
    fs.mkdirSync(outDir(id), {recursive: true});
    run(`npx remotion render ${id} out/${id}/raw.mp4 --crf=18`);
  },

  async master() {
    requireVideo(id);
    const {masterEpisode} = await import('./master.mjs');
    masterEpisode(id);
  },

  async make() {
    requireVideo(id);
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
