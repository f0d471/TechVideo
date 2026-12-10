// Episode 04 可执行硬件与传输模型（仅用可擦除 TS 语法，Node 24 可直接通过 node --test 运行）。
// 一切流水线状态、地址译码、栈帧写回、Nsight 四轨毫秒时间戳与 K 步常驻标度均由本文件计算。

export const BANDWIDTH_PHYSICS = {
  pcieGen4x16GBps: 25.0,
  deviceVramGBps: 1000.0,
  bandwidthRatio: 40,
  aluUtilizationIfDirectPciePct: 2.5,
  aluStarvedPct: 97.5,
} as const;

export type StackStep = 'before_alloc' | 'by_value_bug' | 'by_ptr_success';

export type StackAndHeapState = {
  step: StackStep;
  stackSlots: Array<{
    varName: string;
    stackAddr: string;
    valueHex: string;
    note: string;
    tone: 'cobalt' | 'alu' | 'red' | 'muted';
  }>;
  returnValue: string;
  vramBlockAllocated: boolean;
  vramAddr: string;
};

export const simulateStackAndDualHeap = (step: StackStep): StackAndHeapState => {
  if (step === 'before_alloc') {
    return {
      step,
      stackSlots: [
        {varName: 'float *h_A', stackAddr: '0x7FFF_0010', valueHex: '0x7FF8_A410', note: '指向主机 DDR', tone: 'cobalt'},
        {varName: 'float *d_A', stackAddr: '0x7FFF_0018', valueHex: 'NULL / 未定', note: '等待写入显存首址', tone: 'muted'},
      ],
      returnValue: '(未调用)',
      vramBlockAllocated: false,
      vramAddr: '0x7000_0000',
    };
  }
  if (step === 'by_value_bug') {
    return {
      step,
      stackSlots: [
        {varName: 'float *h_A', stackAddr: '0x7FFF_0010', valueHex: '0x7FF8_A410', note: '指向主机 DDR', tone: 'cobalt'},
        {varName: 'float *d_A', stackAddr: '0x7FFF_0018', valueHex: 'NULL (未改!)', note: '值传递只改了形参副本', tone: 'red'},
      ],
      returnValue: '内存泄漏',
      vramBlockAllocated: true,
      vramAddr: '0x7000_0000',
    };
  }
  return {
    step,
    stackSlots: [
      {varName: 'float *h_A', stackAddr: '0x7FFF_0010', valueHex: '0x7FF8_A410', note: '主机 DDR 首址', tone: 'cobalt'},
      {varName: 'float *d_A', stackAddr: '0x7FFF_0018', valueHex: '0x7000_0000', note: '通过 &d_A 原地改写成功', tone: 'alu'},
    ],
    returnValue: 'cudaSuccess (0)',
    vramBlockAllocated: true,
    vramAddr: '0x7000_0000',
  };
};

export type Cpu5StageMode = 'host_ddr' | 'mmio_doorbell' | 'illegal_cpu_deref';

export type Cpu5StageState = {
  mode: Cpu5StageMode;
  instruction: string;
  stages: Array<{stage: 'IF' | 'ID' | 'EX' | 'MEM' | 'WB'; value: string; active: boolean}>;
  busAddrHex: string;
  busDataText: string;
  decoderTarget: 'HOST_DDR' | 'PCIE_MMIO_BAR0' | 'MMU_PAGE_FAULT';
  cpuBlocked: boolean;
  gpuTriggered: boolean;
};

export const simulateCpu5StageMmio = (mode: Cpu5StageMode): Cpu5StageState => {
  if (mode === 'host_ddr') {
    return {
      mode,
      instruction: 'SW x2, 0(h_A)   // h_A[0] = 1.5f',
      stages: [
        {stage: 'IF', value: 'SW @ 0x0040', active: true},
        {stage: 'ID', value: 'RS1=h_A', active: true},
        {stage: 'EX', value: 'EA=0x1040', active: true},
        {stage: 'MEM', value: 'ADDR->DDR', active: true},
        {stage: 'WB', value: 'RET OK', active: true},
      ],
      busAddrHex: '0x0000_1040',
      busDataText: 'float 1.5',
      decoderTarget: 'HOST_DDR',
      cpuBlocked: false,
      gpuTriggered: false,
    };
  }
  if (mode === 'mmio_doorbell') {
    return {
      mode,
      instruction: 'SW x5, 0(BAR0_BELL) // 敲响显卡门铃',
      stages: [
        {stage: 'IF', value: 'SW @ 0x008C', active: true},
        {stage: 'ID', value: 'RS1=BAR0', active: true},
        {stage: 'EX', value: 'EA=0xF000_0040', active: true},
        {stage: 'MEM', value: 'ADDR->PCIe', active: true},
        {stage: 'WB', value: '异步立即返回', active: true},
      ],
      busAddrHex: '0xF000_0040',
      busDataText: 'CMD_TOKEN=0x01',
      decoderTarget: 'PCIE_MMIO_BAR0',
      cpuBlocked: false,
      gpuTriggered: true,
    };
  }
  return {
    mode,
    instruction: 'LW x3, 0(d_A)   // CPU 试图直接解引用 *d_A',
    stages: [
      {stage: 'IF', value: 'LW @ 0x00A4', active: true},
      {stage: 'ID', value: 'RS1=d_A', active: true},
      {stage: 'EX', value: 'EA=0x7000_0000', active: true},
      {stage: 'MEM', value: 'MMU FAULT!', active: true},
      {stage: 'WB', value: 'TRAP SIGSEGV', active: false},
    ],
    busAddrHex: '0x7000_0000',
    busDataText: 'UNMAPPED',
    decoderTarget: 'MMU_PAGE_FAULT',
    cpuBlocked: true,
    gpuTriggered: false,
  };
};

export type PioVsDmaComparison = {
  nElements: number;
  bytesTotal: number;
  pioCpuInstructions: number;
  dmaMmioSetupStores: number;
  dmaDoorbellStores: number;
  cpuFreedPct: number;
};

export const simulatePioVsDma = (nElements = 16_000_000): PioVsDmaComparison => {
  const bytesTotal = nElements * 4;
  return {
    nElements,
    bytesTotal,
    pioCpuInstructions: 2 * nElements,
    dmaMmioSetupStores: 3,
    dmaDoorbellStores: 1,
    cpuFreedPct: 99.99,
  };
};

export const BENCHMARK_SPEC = {
  nElements: 16_000_000,
  bytesPerArrayMB: 64,
  h2dBytesMB: 128,
  d2hBytesMB: 64,
  totalPcieMB: 192,
  pcieBandwidthGBps: 25.0,
  vramBandwidthGBps: 1000.0,
  h2dMs: 5.12,
  kernelComputeMs: 0.192,
  d2hMs: 2.56,
  totalTransferMs: 7.68,
  singleStepTotalMs: 7.872,
  singleComputeSharePct: 2.44,
  singleTransferSharePct: 97.56,
} as const;

export type NsightEvent = {
  id: string;
  track: 'CPU API' | 'PCIe H2D DMA' | 'GPU SM Compute' | 'PCIe D2H DMA';
  label: string;
  startMs: number;
  durationMs: number;
  colorKey: 'cobalt' | 'amber' | 'alu' | 'red';
};

export const NSIGHT_TIMELINE_SPEC: NsightEvent[] = [
  {id: 'alloc', track: 'CPU API', label: 'cudaMalloc ×3 (page table)', startMs: 0.0, durationMs: 0.12, colorKey: 'cobalt'},
  {id: 'h2d_cpu', track: 'CPU API', label: 'cudaMemcpy H2D call', startMs: 0.14, durationMs: 5.14, colorKey: 'cobalt'},
  {id: 'h2d_dma', track: 'PCIe H2D DMA', label: 'DMA Burst 128 MB (d_A, d_B)', startMs: 0.16, durationMs: 5.12, colorKey: 'amber'},
  {id: 'launch_doorbell', track: 'CPU API', label: '<<<62500,256>>> MMIO Bell', startMs: 5.30, durationMs: 0.02, colorKey: 'red'},
  {id: 'sm_kernel', track: 'GPU SM Compute', label: 'vecAddKernel (1000 GB/s)', startMs: 5.33, durationMs: 0.192, colorKey: 'alu'},
  {id: 'd2h_cpu', track: 'CPU API', label: 'cudaMemcpy D2H Fence Wait', startMs: 5.34, durationMs: 2.75, colorKey: 'cobalt'},
  {id: 'd2h_dma', track: 'PCIe D2H DMA', label: 'DMA Burst 64 MB (d_C)', startMs: 5.53, durationMs: 2.56, colorKey: 'amber'},
];

export type OperatorChainPoint = {
  kSteps: number;
  pingPongMs: number;
  residentMs: number;
  pingPongComputePct: number;
  residentComputePct: number;
  speedup: number;
};

/**
 * K 步连续算子（如 PyTorch .to("cuda") 连续前向算子）的确定性耗时闭环。
 */
export const computeOperatorChainScaling = (kSteps: number): OperatorChainPoint => {
  const transferPerRound = BENCHMARK_SPEC.totalTransferMs; // 7.68 ms
  const computePerStep = BENCHMARK_SPEC.kernelComputeMs; // 0.192 ms
  const pingPongMs = Number(((transferPerRound + computePerStep) * kSteps).toFixed(3));
  const residentMs = Number((transferPerRound + computePerStep * kSteps).toFixed(3));
  const totalComputeMs = computePerStep * kSteps;

  return {
    kSteps,
    pingPongMs,
    residentMs,
    pingPongComputePct: Number(((totalComputeMs / pingPongMs) * 100).toFixed(1)),
    residentComputePct: Number(((totalComputeMs / residentMs) * 100).toFixed(1)),
    speedup: Number((pingPongMs / residentMs).toFixed(1)),
  };
};
