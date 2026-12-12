// 离线程序化材质贴图：固定种子的伪随机 + Canvas 2D，不读外部图片，不联网。
// 贴图在 Remotion 外层创建（等待字体就绪后才放行截图），再作为 props 传进 R3F 场景。
import {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {CanvasTexture, RepeatWrapping, Texture} from 'three';
import {PackageTextures} from './stage3d';

/** 线性同余伪随机（固定种子）：同一输入必得同一贴图，绝不用 Math.random。 */
const lcg = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};

const grey = (v: number) => {
  const g = Math.max(0, Math.min(255, Math.round(v * 255)));
  return `rgb(${g},${g},${g})`;
};

const canvasOf = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** 拉丝金属：横向细密条纹与随机短划，充当散热盖的粗糙度与凹凸。 */
const brushedCanvas = () => {
  const c = canvasOf(512, 512);
  const ctx = c.getContext('2d')!;
  const rand = lcg(0x5eed01);
  for (let y = 0; y < 512; y++) {
    ctx.fillStyle = grey(0.3 + rand() * 0.14);
    ctx.fillRect(0, y, 512, 1);
  }
  for (let i = 0; i < 2600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 24 + rand() * 150;
    ctx.fillStyle = grey(0.2 + rand() * 0.3);
    ctx.globalAlpha = 0.25 + rand() * 0.3;
    ctx.fillRect(x, y, len, 1);
    ctx.fillRect(x - 512, y, len, 1); // 左右无缝
  }
  ctx.globalAlpha = 1;
  return c;
};

/** 裸露硅片：低对比的抽象微结构，只表达“这是硅表面”，不代表任何真实版图。 */
const dieCanvas = () => {
  const c = canvasOf(512, 512);
  const ctx = c.getContext('2d')!;
  const rand = lcg(0xd1e);
  ctx.fillStyle = grey(0.5);
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = grey(0.44 + rand() * 0.12);
    ctx.fillRect(0, y, 512, 1);
  }
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = grey(0.38 + rand() * 0.26);
    ctx.fillRect(rand() * 512, rand() * 512, 28 + rand() * 84, 20 + rand() * 60);
  }
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = grey(0.62 + rand() * 0.2);
    ctx.fillRect(rand() * 512, 0, 1, 512);
  }
  ctx.globalAlpha = 1;
  return c;
};

/** 激光刻字：透明底深灰字，贴在散热盖表面。 */
const etchCanvas = (lines: string[]) => {
  const c = canvasOf(1024, 1024);
  const ctx = c.getContext('2d')!;
  const font = (px: number, weight = 600) => `${weight} ${px}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(38, 40, 42, 0.94)';
  ctx.font = font(104, 700);
  ctx.fillText(lines[0], 512, 462);
  ctx.fillStyle = 'rgba(52, 54, 56, 0.9)';
  ctx.font = font(60);
  lines.slice(1).forEach((line, i) => ctx.fillText(line, 512, 576 + i * 88));
  return c;
};

export const usePackageTextures = (etchLines?: string[]): PackageTextures => {
  const etchKey = (etchLines ?? []).join('\n');
  // 字体就绪前刻字会用回退字体，这里拦住截图，等 document.fonts.ready 后重建贴图
  const [fontsReady, setFontsReady] = useState(false);
  const [handle] = useState(() => delayRender('package textures: waiting for fonts'));
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) setFontsReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (fontsReady) continueRender(handle);
  }, [fontsReady, handle]);

  const textures = useMemo(() => {
    const brushed = new CanvasTexture(brushedCanvas());
    brushed.wrapS = brushed.wrapT = RepeatWrapping;
    const die = new CanvasTexture(dieCanvas());
    die.wrapS = die.wrapT = RepeatWrapping;
    const etch = etchLines?.length ? new CanvasTexture(etchCanvas(etchLines)) : null;
    return {brushed, die, etch};
  }, [fontsReady, etchKey, etchLines?.length]);

  useEffect(
    () => () => {
      textures.brushed.dispose();
      textures.die.dispose();
      textures.etch?.dispose();
    },
    [textures],
  );
  return textures;
};
