import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateFigureSources} from '../../../src/core/figureMeta.ts';
import {
  BANDWIDTH_PHYSICS,
  BENCHMARK_SPEC,
  NSIGHT_TIMELINE_SPEC,
  computeOperatorChainScaling,
  simulateCpu5StageMmio,
  simulatePioVsDma,
  simulateStackAndDualHeap,
} from './sim.ts';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('带宽物理墙（PCIe 25 GB/s vs VRAM 1000 GB/s = 40×）与栈帧二级指针写回', () => {
  assert.equal(BANDWIDTH_PHYSICS.deviceVramGBps / BANDWIDTH_PHYSICS.pcieGen4x16GBps, 40);
  const bug = simulateStackAndDualHeap('by_value_bug');
  const ok = simulateStackAndDualHeap('by_ptr_success');
  assert.equal(bug.stackSlots[1].valueHex, 'NULL (未改!)');
  assert.equal(ok.stackSlots[1].valueHex, '0x7000_0000');
  assert.equal(ok.returnValue, 'cudaSuccess (0)');
});

test('CPU 五级流水线 MEM 级总线地址译码：主机 DDR、BAR0 MMIO 门铃与非法 CPU *d_A 报错', () => {
  const ddr = simulateCpu5StageMmio('host_ddr');
  const bell = simulateCpu5StageMmio('mmio_doorbell');
  const fault = simulateCpu5StageMmio('illegal_cpu_deref');
  assert.equal(ddr.decoderTarget, 'HOST_DDR');
  assert.equal(bell.decoderTarget, 'PCIE_MMIO_BAR0');
  assert.equal(bell.cpuBlocked, false);
  assert.equal(bell.gpuTriggered, true);
  assert.equal(fault.decoderTarget, 'MMU_PAGE_FAULT');
  assert.equal(fault.cpuBlocked, true);
});

test('PIO vs DMA 与 Nsight 4 轨时序事件', () => {
  const dma = simulatePioVsDma(16_000_000);
  assert.equal(dma.pioCpuInstructions, 32_000_000);
  assert.equal(dma.dmaMmioSetupStores + dma.dmaDoorbellStores, 4);
  assert.equal(NSIGHT_TIMELINE_SPEC.length, 7);
});

test('K 步算子串联标度律：K=40 达到 50% 计算占比交叉点，K=100 显存常驻加速 29.3×', () => {
  assert.ok(Math.abs(BENCHMARK_SPEC.singleTransferSharePct - 97.6) < 0.1);
  const k40 = computeOperatorChainScaling(40);
  assert.equal(k40.residentComputePct, 50.0);
  const k100 = computeOperatorChainScaling(100);
  assert.equal(k100.pingPongMs, 787.2);
  assert.equal(k100.residentMs, 26.88);
  assert.equal(k100.residentComputePct, 71.4);
  assert.equal(k100.speedup, 29.3);
});

test('Ep 04 一手参考图台账 sources.json 校验通过且磁盘文件全部存在', () => {
  const refsDir = path.join(DIR, 'refs');
  const sources = JSON.parse(fs.readFileSync(path.join(refsDir, 'sources.json'), 'utf8'));
  validateFigureSources(sources);
  for (const s of sources) {
    assert.ok(fs.existsSync(path.join(refsDir, s.file)), `Missing ref image ${s.file}`);
  }
});
