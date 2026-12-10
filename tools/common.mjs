import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import ENV from './env.cjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export {ENV};
export const CHROME = ENV.chrome;
export const BLENDER = ENV.blender;
export const PY_TTS = ENV.pyTts;
export const PY_ASR = ENV.pyAsr;

const IS_WIN = process.platform === 'win32';
export const toShellPath = (p) => (IS_WIN ? '/mnt/' + p[0].toLowerCase() + p.slice(2).split(path.sep).join('/') : p);
export const SHELL_ROOT = toShellPath(ROOT);

const bashLine = (cmd) =>
  IS_WIN
    ? `wsl -e bash -c "cd '${SHELL_ROOT}' && ${cmd.replace(/"/g, '\\"')}"`
    : `bash -c "${cmd.replace(/"/g, '\\"')}"`;

export const sh = (cmd, opts = {}) => execSync(bashLine(cmd), {stdio: 'inherit', cwd: ROOT, ...opts});
export const shOut = (cmd) => execSync(bashLine(cmd), {cwd: ROOT}).toString();

export const videoDir = (id) => path.join(ROOT, 'videos', id);
export const buildDir = (id) => path.join(videoDir(id), 'build');
export const outDir = (id) => path.join(ROOT, 'out', id);

export const findBin = (name) => {
  if (process.platform === 'win32') {
    const bundled = path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc', `${name}.exe`);
    if (fs.existsSync(bundled)) return bundled;
  }
  return name;
};

export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const loadScript = (id) => readJson(path.join(videoDir(id), 'script.json'));
export const loadManifest = (id) => readJson(path.join(buildDir(id), 'manifest.json'));

export const requireVideo = (id) => {
  if (!id || !fs.existsSync(path.join(videoDir(id), 'script.json'))) {
    throw new Error(`Episode not found: videos/${id}/script.json does not exist`);
  }
};
