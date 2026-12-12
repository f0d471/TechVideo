import {Config} from '@remotion/cli/config';
import env from './tools/env.cjs';

Config.setEntryPoint('src/index.ts');
Config.setPublicDir('videos');

if (env.chrome) {
  Config.setBrowserExecutable(env.chrome);
}

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(90);
Config.setChromiumOpenGlRenderer('angle');
Config.setConcurrency(10);
