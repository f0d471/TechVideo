const fs = require('node:fs');
const path = require('node:path');

const localPath = path.join(__dirname, 'env.local.json');
const local = fs.existsSync(localPath) ? JSON.parse(fs.readFileSync(localPath, 'utf8')) : {};

const CHROME_CANDIDATES = {
  win32: [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  ],
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
  linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'],
};

const findChrome = () => (CHROME_CANDIDATES[process.platform] || []).find((p) => fs.existsSync(p)) || null;

const findBlender = () => {
  if (process.platform === 'win32') {
    const base = 'C:/Program Files/Blender Foundation';
    if (fs.existsSync(base)) {
      const dirs = fs.readdirSync(base).filter((d) => d.startsWith('Blender')).sort().reverse();
      for (const d of dirs) {
        const exe = path.join(base, d, 'blender.exe');
        if (fs.existsSync(exe)) return exe;
      }
    }
    return null;
  }
  if (process.platform === 'darwin') {
    const macExe = '/Applications/Blender.app/Contents/MacOS/Blender';
    return fs.existsSync(macExe) ? macExe : null;
  }
  return 'blender';
};

const findFfprobe = () => {
  const bundled = path.join(__dirname, '..', 'node_modules', '@remotion', 'compositor-win32-x64-msvc', 'ffprobe.exe');
  if (process.platform === 'win32' && fs.existsSync(bundled)) return bundled;
  return 'ffprobe';
};

module.exports = {
  chrome: process.env.TECHVIDEO_CHROME || local.chrome || findChrome(),
  blender: process.env.TECHVIDEO_BLENDER || local.blender || findBlender(),
  ffprobe: process.env.TECHVIDEO_FFPROBE || local.ffprobe || findFfprobe(),
  pyTts: process.env.TECHVIDEO_PY_TTS || local.pyTts || '~/pylibs/tts',
  pyAsr: process.env.TECHVIDEO_PY_ASR || local.pyAsr || '~/pylibs/asr',
};
