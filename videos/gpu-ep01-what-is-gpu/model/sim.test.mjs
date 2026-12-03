import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {validateFigureSources} from '../../../src/core/figureMeta.ts';
import {
  BASE_CORE_CYCLES,
  CPU_SPEC,
  DEFAULT_C_TRACE,
  FULL_HIDING_GROUPS,
  GPU_SPEC,
  GRID_COLS,
  GRID_ROWS,
  MEM_WAIT_CYCLES,
  PIPELINE_HORIZON,
  PIXEL_COUNT,
  SERIAL_STEPS,
  THREAD_PERIOD,
  TOTAL_AREA_BCE,
  buildPixelGrid,
  parallelStateAt,
  pollackSpeed,
  replacePixel,
  rgbToHex,
  serialStateAt,
  simulateCProgram,
  simulateLatencyHiding,
  simulateParallel,
  simulateSerial,
} from './sim.ts';

test('等面积 BCE 模型（Hill & Marty 2008 + Pollack 定律）：严格满足同面积 64 BCE 与 sqrt(r) 尺度律', () => {
  assert.equal(CPU_SPEC.cores * CPU_SPEC.bcePerCore, TOTAL_AREA_BCE);
  assert.equal(GPU_SPEC.cores * GPU_SPEC.bcePerCore, TOTAL_AREA_BCE);
  assert.equal(CPU_SPEC.totalBce, GPU_SPEC.totalBce);
  assert.equal(CPU_SPEC.singleCoreSpeed, pollackSpeed(CPU_SPEC.bcePerCore));
  assert.equal(GPU_SPEC.singleCoreSpeed, pollackSpeed(GPU_SPEC.bcePerCore));
  assert.equal(CPU_SPEC.singleTaskLatency, BASE_CORE_CYCLES / CPU_SPEC.singleCoreSpeed);
  assert.equal(GPU_SPEC.singleTaskLatency, BASE_CORE_CYCLES / GPU_SPEC.singleCoreSpeed);
  assert.equal(GPU_SPEC.aggregateThroughput / CPU_SPEC.aggregateThroughput, 4);

  const cpuSum = CPU_SPEC.areaShare.alu + CPU_SPEC.areaShare.control + CPU_SPEC.areaShare.cache;
  const gpuSum = GPU_SPEC.areaShare.alu + GPU_SPEC.areaShare.control + GPU_SPEC.areaShare.cache;
  assert.ok(Math.abs(cpuSum - 1) < 1e-9);
  assert.ok(Math.abs(gpuSum - 1) < 1e-9);
  assert.ok(CPU_SPEC.areaShare.control + CPU_SPEC.areaShare.cache >= 0.64);
  assert.ok(GPU_SPEC.areaShare.alu >= 0.80);
});

test('艺术像素照片对象：16×16 = 256 像素，黑白原图逐像素独立替换为彩色肖像 RGB', () => {
  const grid = buildPixelGrid();
  assert.equal(grid.length, GRID_COLS * GRID_ROWS);
  assert.equal(grid.length, 256);
  for (const p of grid) {
    assert.deepEqual(p.colorRgb, replacePixel(p.id));
    assert.match(p.monoHex, /^#[0-9A-F]{6}$/);
    assert.match(p.colorHex, /^#[0-9A-F]{6}$/);
    assert.notEqual(p.monoHex, p.colorHex);
  }
  assert.equal(rgbToHex([6, 47, 136]), '#062F88');
});

test('真实 C 代码单核执行轨迹：精确验证数据依赖、分支跳转与两种分支路径', () => {
  assert.equal(SERIAL_STEPS, 5);
  assert.equal(DEFAULT_C_TRACE[0].regsAfter.a, 6);
  assert.equal(DEFAULT_C_TRACE[1].regsAfter.b, 13);
  assert.equal(DEFAULT_C_TRACE[2].branchTaken, true);
  assert.equal(DEFAULT_C_TRACE[2].nextPc, '0x0C');
  assert.equal(DEFAULT_C_TRACE[3].pc, '0x0C');
  assert.equal(DEFAULT_C_TRACE[3].regsAfter.out, 18);
  assert.equal(DEFAULT_C_TRACE[4].aluResult, 'return 18');

  const elseTrace = simulateCProgram(3);
  assert.equal(elseTrace[2].branchTaken, false);
  assert.equal(elseTrace[2].nextPc, '0x10');
  assert.equal(elseTrace[3].pc, '0x10');
  assert.equal(elseTrace[3].regsAfter.out, 4);
});

test('等面积串行推演（5 条 C 指令）：CPU 5 拍完成，GPU 20 拍完成，CPU 精确快 √16 = 4 倍', () => {
  const cpu = simulateSerial(CPU_SPEC);
  const gpu = simulateSerial(GPU_SPEC);
  assert.equal(cpu.effectiveParallelism, 1);
  assert.equal(gpu.effectiveParallelism, 1);
  assert.equal(cpu.totalCycles, 5);
  assert.equal(gpu.totalCycles, 20);
  assert.equal(gpu.totalCycles / cpu.totalCycles, 4);

  assert.deepEqual(serialStateAt(CPU_SPEC, 0), {completed: 0, activeStep: 0});
  assert.deepEqual(serialStateAt(CPU_SPEC, 5), {completed: 5, activeStep: -1});
  assert.deepEqual(serialStateAt(GPU_SPEC, 5), {completed: 1, activeStep: 1});
});

test('等面积并行推演（256 像素替换）：GPU 16 拍完成，CPU 64 拍完成，GPU 精确快 4 倍', () => {
  const cpu = simulateParallel(CPU_SPEC);
  const gpu = simulateParallel(GPU_SPEC);
  assert.equal(cpu.batches, 64);
  assert.equal(cpu.totalCycles, 64);
  assert.equal(gpu.batches, 4);
  assert.equal(gpu.totalCycles, 16);
  assert.equal(cpu.totalCycles / gpu.totalCycles, 4);

  // 第 16 拍截面：GPU 完成全部 256 像素，CPU 完成 16 批 × 4 核 = 64 像素
  assert.equal(parallelStateAt(GPU_SPEC, 16).completed, PIXEL_COUNT);
  assert.equal(parallelStateAt(CPU_SPEC, 16).completed, 64);
});

test('硬件多线程延迟隐藏：1 组线程 ALU 利用率 20%，5 组常驻线程达到 100% 满载零空转', () => {
  assert.equal(THREAD_PERIOD, MEM_WAIT_CYCLES + 1);
  assert.equal(FULL_HIDING_GROUPS, 5);

  const single = simulateLatencyHiding(1, PIPELINE_HORIZON);
  assert.equal(single.busyCycles, 3);
  assert.equal(single.stallCycles, 12);
  assert.ok(Math.abs(single.utilization - 0.2) < 1e-9);

  const hidden = simulateLatencyHiding(5, PIPELINE_HORIZON);
  assert.equal(hidden.busyCycles, 15);
  assert.equal(hidden.stallCycles, 0);
  assert.equal(hidden.utilization, 1);
  for (let t = 0; t < PIPELINE_HORIZON; t++) {
    assert.equal(hidden.aluOwner[t], t % 5);
    const execCount = hidden.rows.filter((r) => r[t] === 'exec').length;
    assert.equal(execCount, 1);
  }
});

test('一手原图版权台账 sources.json 校验通过且所有本地原图文件存在', () => {
  const refsDir = path.resolve(import.meta.dirname, 'refs');
  const sources = JSON.parse(fs.readFileSync(path.join(refsDir, 'sources.json'), 'utf8'));
  assert.ok(Array.isArray(sources) && sources.length >= 4);
  assert.deepEqual(validateFigureSources(sources), []);
  for (const s of sources) {
    assert.ok(fs.existsSync(path.join(refsDir, s.file)), `Missing ref image: ${s.file}`);
  }
});
