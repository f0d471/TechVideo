import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatAttributionLine,
  formatLicenseBadge,
  isGreenLightLicense,
  resolveRefAssetPath,
  validateFigureSources,
} from './figureMeta.ts';

test('validateFigureSources accepts valid green-light and fair-use entries', () => {
  const errs = validateFigureSources([
    {
      id: 'cpu-die',
      file: 'cpu-die.jpg',
      figLabel: 'Die Shot 1',
      title: '真实四核 CPU 硅片显微照',
      citation: 'Wikimedia Commons · Fritzchens Fritz',
      author: 'Fritzchens Fritz',
      license: 'cc0',
      licenseDetail: 'CC0 1.0 · Public Domain',
      url: 'https://commons.wikimedia.org/wiki/File:example.jpg',
    },
    {
      id: 'nv-fig1',
      file: 'nvidia-fig1.png',
      figLabel: 'Fig. 1',
      title: 'CPU vs GPU 晶体管分配示意图',
      citation: 'NVIDIA CUDA C++ Programming Guide (Ch. 1)',
      license: 'fair-use',
      licenseDetail: 'Academic Ref · NVIDIA Docs',
      url: 'https://docs.nvidia.com/cuda/',
    },
  ]);
  assert.deepEqual(errs, []);
});

test('validateFigureSources rejects missing CC-BY attribution, duplicates, and path traversal', () => {
  const errs = validateFigureSources([
    {
      id: 'dup',
      file: '../escape.png',
      figLabel: 'Fig. 1',
      title: 'Bad',
      citation: 'Somewhere',
      license: 'cc-by-sa',
      url: 'ftp://invalid',
    },
    {
      id: 'dup',
      file: 'ok.png',
      figLabel: 'Fig. 2',
      title: 'Dup',
      citation: '',
      license: 'public-domain',
      url: 'https://example.com',
    },
  ]);
  assert.ok(errs.some((e) => e.includes('Invalid ref file path')));
  assert.ok(errs.some((e) => e.includes('requires explicit author attribution')));
  assert.ok(errs.some((e) => e.includes('Duplicate source id')));
  assert.ok(errs.some((e) => e.includes('Missing citation')));
});

test('formatting helpers produce clean badges, attribution lines, and ref paths', () => {
  const src = {
    id: 'gpu-die',
    file: '/gpu-die.jpg',
    figLabel: 'Die Shot 2',
    title: 'GPU 裸片显微照',
    citation: 'Wikimedia Commons',
    author: 'Fritzchens Fritz',
    license: 'cc0',
    url: 'https://commons.wikimedia.org/',
  };
  assert.equal(isGreenLightLicense(src.license), true);
  assert.equal(isGreenLightLicense('fair-use'), false);
  assert.equal(formatLicenseBadge(src), 'CC0');
  assert.equal(formatAttributionLine(src), 'Wikimedia Commons · © Fritzchens Fritz');
  assert.equal(
    resolveRefAssetPath('gpu-ep01-what-is-gpu', src.file),
    'gpu-ep01-what-is-gpu/model/refs/gpu-die.jpg',
  );
});
