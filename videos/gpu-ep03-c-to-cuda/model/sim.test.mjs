import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateFigureSources} from '../../../src/core/figureMeta.ts';
import {
  DEMO_ARRAY_N,
  DEMO_BLOCK_DIM,
  HW_MAX_THREADS_PER_BLOCK,
  ILLEGAL_PTR_TRACE,
  PROD_ARRAY_N,
  PROD_BLOCK_DIM,
  QUALIFIER_ROUTING,
  TECH_STACK_LAYERS,
  VECADD_PTX_SASS_TRACE,
  computeGridDim,
  simulateHelloLaunch,
  simulateMultiBlockGrid,
  simulateSingleBlockUnroll,
} from './sim.ts';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('五层技术栈与三重函数限定符归属完整且自洽', () => {
  assert.equal(TECH_STACK_LAYERS.length, 5);
  assert.equal(QUALIFIER_ROUTING.length, 3);
  assert.equal(QUALIFIER_ROUTING.find((q) => q.qualifier === '__global__')?.executedOn, 'GPU');
  assert.equal(QUALIFIER_ROUTING.find((q) => q.qualifier === '__host__')?.executedOn, 'CPU');
});

test('最小 hello_gpu<<<1, 4>>> 同步机制：不调 cudaDeviceSynchronize() 输出 0 行，同步后输出 4 行', () => {
  const noSync = simulateHelloLaunch(false, 4);
  const withSync = simulateHelloLaunch(true, 4);
  assert.equal(noSync.stdoutFlushedCount, 0);
  assert.ok(noSync.hostReturnTick < noSync.gpuDoneTick);
  assert.equal(withSync.stdoutFlushedCount, 4);
  assert.ok(withSync.hostReturnTick > withSync.gpuDoneTick);
});

test('单块空间展开（N=8）：CPU for 循环需 8 拍，GPU <<<1, 8>>> 读取 SR_TID.X 1 拍算完', () => {
  const res = simulateSingleBlockUnroll(8);
  assert.equal(res.cpuCycles, 8);
  assert.equal(res.gpuCycles, 1);
  assert.equal(res.lanes[0].srTidX, 0);
  assert.equal(res.lanes[7].srTidX, 7);
});

test('多块向上取整公式与 1-bit 写使能谓词：N=10, B=4 -> 3 块 12 线程 (2 路屏蔽)；N=1000, B=256 -> 4 块 1024 线程 (24 路屏蔽)', () => {
  assert.equal(HW_MAX_THREADS_PER_BLOCK, 1024);
  assert.equal(computeGridDim(PROD_ARRAY_N, PROD_BLOCK_DIM), 4);
  assert.equal(4 * PROD_BLOCK_DIM - PROD_ARRAY_N, 24);

  const demo = simulateMultiBlockGrid(DEMO_ARRAY_N, DEMO_BLOCK_DIM);
  assert.equal(demo.gridDim, 3);
  assert.equal(demo.totalThreads, 12);
  assert.equal(demo.maskedCount, 2);
  assert.equal(demo.threads[9].globalIdx, 9);
  assert.equal(demo.threads[9].writeEnable, true);
  assert.equal(demo.threads[10].globalIdx, 10);
  assert.equal(demo.threads[10].writeEnable, false);
  assert.equal(demo.threads[11].predicateP0Skip, true);
});

test('真实 PTX / Ada SASS 硬连线包含 S2R / IMAD / ISETP / @!P0 STG 且收尾错误码为 700', () => {
  assert.equal(VECADD_PTX_SASS_TRACE.length, 4);
  assert.match(VECADD_PTX_SASS_TRACE[0].sassLine, /SR_TID\.X/);
  assert.match(VECADD_PTX_SASS_TRACE[2].sassLine, /ISETP\.GE\.AND P0/);
  assert.match(VECADD_PTX_SASS_TRACE[3].sassLine, /@!P0/);
  assert.equal(ILLEGAL_PTR_TRACE.codeNumber, 700);
});

test('Ep 03 一手参考图台账 sources.json 校验通过且磁盘文件全部存在', () => {
  const refsDir = path.join(DIR, 'refs');
  const sources = JSON.parse(fs.readFileSync(path.join(refsDir, 'sources.json'), 'utf8'));
  validateFigureSources(sources);
  for (const s of sources) {
    assert.ok(fs.existsSync(path.join(refsDir, s.file)), `Missing ref image ${s.file}`);
  }
});
