// Episode 01 可执行对象仿真器（仅使用可擦除 TS 语法，Node 24 可直接运行测试）。
// 片中每一个像素 RGB、官方原图面积占比、等面积 BCE 推演拍数与 ALU 利用率均由本模块严格计算得出。

export type ProcessorKind = 'cpu' | 'gpu';

/**
 * 统一科学比较标准：Mark D. Hill & Michael R. Marty (IEEE Computer, 2008)
 * 《Amdahl's Law in the Multicore Era》等面积预算（Iso-Area BCE）+ Pollack 定律模型：
 * - 固定两块芯片同制程、同硅片面积预算 TOTAL_AREA_BCE = 64 BCE（Base Core Equivalent）；
 * - 1 颗最简基础核占 1 BCE，单核性能为 1×，执行 1 次基本操作耗时 BASE_CORE_CYCLES = 4 拍；
 * - Pollack 定律（Pollack's Rule）：单核投入 r 个 BCE 面积时，单线程性能按平方根增长 perf(r) = sqrt(r)，
 *   即单步执行耗时按 1 / sqrt(r) 缩短。
 */
export const TOTAL_AREA_BCE = 64;
export const BASE_CORE_CYCLES = 4;

export function pollackSpeed(bcePerCore: number): number {
  if (bcePerCore < 1) {
    throw new Error('bcePerCore must be >= 1');
  }
  return Math.sqrt(bcePerCore);
}

export type ProcessorSpec = {
  kind: ProcessorKind;
  name: string;
  subtitle: string;
  cores: number;
  bcePerCore: number;
  totalBce: number;
  singleCoreSpeed: number; // sqrt(bcePerCore)
  aggregateThroughput: number; // cores * sqrt(bcePerCore)
  singleTaskLatency: number; // BASE_CORE_CYCLES / sqrt(bcePerCore)
  /** 直接由 NVIDIA CUDA Guide Fig. 1 官方原图统计的片上功能区面积比例（不含片外 DRAM） */
  areaShare: {
    alu: number;
    control: number;
    cache: number;
  };
};

export const CPU_SPEC: ProcessorSpec = {
  kind: 'cpu',
  name: 'CPU',
  subtitle: '低延迟优先（4 × 16 BCE）',
  cores: 4,
  bcePerCore: 16,
  totalBce: TOTAL_AREA_BCE,
  singleCoreSpeed: pollackSpeed(16), // 4×
  aggregateThroughput: 4 * pollackSpeed(16), // 16×
  singleTaskLatency: BASE_CORE_CYCLES / pollackSpeed(16), // 1 拍
  areaShare: {
    alu: 0.35,
    control: 0.16,
    cache: 0.49,
  },
};

export const GPU_SPEC: ProcessorSpec = {
  kind: 'gpu',
  name: 'GPU',
  subtitle: '高吞吐优先（64 × 1 BCE）',
  cores: 64,
  bcePerCore: 1,
  totalBce: TOTAL_AREA_BCE,
  singleCoreSpeed: pollackSpeed(1), // 1×
  aggregateThroughput: 64 * pollackSpeed(1), // 64×
  singleTaskLatency: BASE_CORE_CYCLES / pollackSpeed(1), // 4 拍
  areaShare: {
    alu: 0.81,
    control: 0.02,
    cache: 0.17,
  },
};

// ── 对象 ①A：真实 C 代码逐行执行与经典单核 CPU 数据通路仿真 ───────────────────
// 依据 Hennessy & Patterson《计算机组成与设计》Ch.4 与 CS:APP Ch.4（PC → 寄存器堆 → ALU → Branch MUX）。

export type CSourceLine = {
  pc: string;
  code: string;
  comment: string;
  isBranch?: boolean;
  isElseBranch?: boolean;
};

export const C_PROGRAM_LINES: readonly CSourceLine[] = [
  {pc: '0x00', code: 'int a = req.val;', comment: '读入输入值'},
  {pc: '0x04', code: 'int b = a * 2 + 1;', comment: '依赖上一行 a'},
  {pc: '0x08', code: 'if (b > 10)', comment: '比较并决定跳转', isBranch: true},
  {pc: '0x0C', code: '    out = b + 5;', comment: '成立分支'},
  {pc: '0x10', code: 'else out = b - 3;', comment: '未命中跳过', isElseBranch: true},
  {pc: '0x14', code: 'return out;', comment: '返回最终结果'},
];

export type DependencyKind = 'load' | 'data-raw' | 'control-branch' | 'return';

export type CpuTraceStep = {
  step: number;
  lineIndex: number; // 对应 C_PROGRAM_LINES 下标
  pc: string;
  nextPc: string;
  shortLabel: string;
  depKind: DependencyKind;
  depNote: string;
  aluOp: string;
  aluResult: string;
  branchTaken: boolean | null; // 仅分支指令为 true/false
  reads: ('a' | 'b' | 'out')[];
  writes: 'a' | 'b' | 'out' | null;
  regsAfter: {a: number | null; b: number | null; out: number | null};
};

/** 确定性单核 CPU 指令轨迹仿真：给定输入 reqVal，精确算出每步 PC、寄存器、ALU 与分支目标 */
export function simulateCProgram(reqVal = 6): CpuTraceStep[] {
  const a = reqVal;
  const b = a * 2 + 1;
  const taken = b > 10;
  const out = taken ? b + 5 : b - 3;

  return [
    {
      step: 0,
      lineIndex: 0,
      pc: '0x00',
      nextPc: '0x04',
      shortLabel: 'a = req.val',
      depKind: 'load',
      depNote: '取指 0x00：从内存读入 req.val，写入寄存器 R1 (a)',
      aluOp: 'LOAD req.val',
      aluResult: `a = ${a}`,
      branchTaken: null,
      reads: [],
      writes: 'a',
      regsAfter: {a, b: null, out: null},
    },
    {
      step: 1,
      lineIndex: 1,
      pc: '0x04',
      nextPc: '0x08',
      shortLabel: 'b = a*2+1',
      depKind: 'data-raw',
      depNote: '数据依赖（RAW）：等 R1 (a) 写回寄存器堆，ALU 读取后再计算 b',
      aluOp: `${a} × 2 + 1`,
      aluResult: `b = ${b}`,
      branchTaken: null,
      reads: ['a'],
      writes: 'b',
      regsAfter: {a, b, out: null},
    },
    {
      step: 2,
      lineIndex: 2,
      pc: '0x08',
      nextPc: taken ? '0x0C' : '0x10',
      shortLabel: 'if (b > 10)',
      depKind: 'control-branch',
      depNote: `控制依赖：ALU 判定 ${b} > 10 为 ${taken ? 'True' : 'False'}，MUX 将下一跳 PC 设为 ${taken ? '0x0C' : '0x10'}`,
      aluOp: `CMP ${b} > 10`,
      aluResult: taken ? 'True → 0x0C' : 'False → 0x10',
      branchTaken: taken,
      reads: ['b'],
      writes: null,
      regsAfter: {a, b, out: null},
    },
    {
      step: 3,
      lineIndex: taken ? 3 : 4,
      pc: taken ? '0x0C' : '0x10',
      nextPc: '0x14',
      shortLabel: taken ? 'out = b+5' : 'out = b-3',
      depKind: 'data-raw',
      depNote: taken
        ? `PC 跳至 0x0C（跳过 0x10）：读取 R2 (b=${b})，ALU 算出 out = ${out}`
        : `PC 跳至 0x10（跳过 0x0C）：读取 R2 (b=${b})，ALU 算出 out = ${out}`,
      aluOp: taken ? `${b} + 5` : `${b} - 3`,
      aluResult: `out = ${out}`,
      branchTaken: null,
      reads: ['b'],
      writes: 'out',
      regsAfter: {a, b, out},
    },
    {
      step: 4,
      lineIndex: 5,
      pc: '0x14',
      nextPc: 'DONE',
      shortLabel: 'return out',
      depKind: 'return',
      depNote: `读取 R3 (out=${out}) 返回，5 步串行指令执行完毕`,
      aluOp: 'RET R3',
      aluResult: `return ${out}`,
      branchTaken: null,
      reads: ['out'],
      writes: null,
      regsAfter: {a, b, out},
    },
  ];
}

export const DEFAULT_C_TRACE = simulateCProgram(6);
export const SERIAL_STEPS = DEFAULT_C_TRACE.length; // 5 条真实串行执行指令

// ── 对象 ①B：16×16 = 256 像素艺术肖像照片逐像素替换模型 ─────────────────────────
// 由古典明暗对照肖像摄影采样生成：输入为黑白银盐像素原图，逐像素直接替换为彩色艺术像素（out[i] = color_lut[i]）。

export const GRID_COLS = 16;
export const GRID_ROWS = 16;
export const PIXEL_COUNT = GRID_COLS * GRID_ROWS; // 256 像素（精准整除 CPU 4 核与 GPU 64 核）

export type RgbTriple = readonly [number, number, number];

export const ART_PHOTO_MONO_RGB: readonly RgbTriple[] = [
  [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [92,94,98], [114,116,120], [115,117,121], [94,96,100], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [90,92,96], [99,101,105], [120,122,126], [113,115,119], [107,109,113], [105,107,111], [88,90,94], [88,90,94], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [120,122,126], [136,138,142], [107,109,113], [106,108,112], [101,103,107], [92,94,98], [90,92,96], [87,89,93], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [180,182,186], [213,215,219], [101,103,107], [92,94,98], [94,96,100], [90,92,96], [90,92,96], [89,91,95], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [155,157,161], [179,181,185], [165,167,171], [98,100,104], [89,91,95], [90,92,96], [90,92,96], [87,89,93], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [98,100,104], [211,213,217], [224,226,230], [170,172,176], [103,105,109], [90,92,96], [90,92,96], [90,92,96], [88,90,94], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [92,94,98], [187,189,193], [203,205,209], [135,137,141], [107,109,113], [96,98,102], [90,92,96], [90,92,96], [86,88,92], [88,90,94], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [149,151,155], [183,185,189], [129,131,135], [107,109,113], [185,187,191], [90,92,96], [90,92,96], [90,92,96], [96,98,102], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [102,104,108], [112,114,118], [94,96,100], [101,103,107], [128,130,134], [97,99,103], [86,88,92], [90,92,96], [101,103,107], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [156,158,162], [175,177,181], [154,156,160], [120,122,126], [90,92,96], [99,101,105], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [90,92,96], [90,92,96], [118,120,124], [164,166,170], [176,178,182], [147,149,153], [122,124,128], [88,90,94], [90,92,96], [86,88,92], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [90,92,96], [107,109,113], [159,161,165], [177,179,183], [141,143,147], [166,168,172], [129,131,135], [108,110,114], [88,90,94], [87,89,93], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [90,92,96], [153,155,159], [163,165,169], [133,135,139], [167,169,173], [157,159,163], [107,109,113], [94,96,100], [92,94,98], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [90,92,96], [130,132,136], [136,138,142], [149,151,155], [133,135,139], [157,159,163], [141,143,147], [99,101,105], [91,93,97], [93,95,99], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
  [90,92,96], [90,92,96], [88,90,94], [151,153,157], [106,108,112], [144,146,150], [124,126,130], [162,164,168], [120,122,126], [96,98,102], [92,94,98], [89,91,95], [90,92,96], [90,92,96], [90,92,96], [90,92,96],
];

export const ART_PHOTO_COLOR_RGB: readonly RgbTriple[] = [
  [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [3,25,60], [10,62,146], [8,62,156], [1,24,82], [0,20,63], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [15,18,25], [17,34,59], [12,72,168], [6,59,155], [6,47,136], [4,45,128], [1,15,62], [0,15,53], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [71,62,53], [97,88,77], [16,48,106], [3,46,132], [4,36,112], [1,21,80], [15,18,25], [1,14,46], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [168,155,141], [225,202,182], [38,34,34], [1,20,76], [1,24,87], [15,18,25], [15,18,25], [1,17,56], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [140,113,93], [186,148,120], [166,126,94], [30,28,42], [1,15,65], [15,18,25], [15,18,25], [0,14,48], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [32,30,27], [227,198,176], [245,220,200], [176,133,103], [56,33,20], [15,18,25], [15,18,25], [15,18,25], [0,15,50], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [26,19,14], [197,159,134], [225,184,153], [121,78,50], [68,38,19], [40,24,17], [15,18,25], [15,18,25], [0,14,42], [0,15,65], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [133,101,85], [196,153,118], [115,69,39], [76,35,8], [179,162,139], [15,18,25], [15,18,25], [15,18,25], [1,28,98], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [43,36,30], [73,47,27], [45,19,1], [59,28,8], [106,69,39], [46,25,3], [22,11,1], [15,18,25], [1,36,119], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [149,114,79], [198,140,63], [176,107,14], [103,56,6], [15,18,25], [1,33,106], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [15,18,25], [15,18,25], [92,55,12], [189,122,36], [214,141,30], [157,98,17], [104,61,8], [24,13,1], [0,19,66], [0,12,54], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [15,18,25], [62,41,11], [183,113,25], [215,144,36], [140,89,22], [193,126,25], [125,70,5], [77,39,1], [19,14,15], [0,12,61], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [15,18,25], [169,107,21], [185,123,31], [124,78,19], [197,129,25], [181,111,13], [73,37,1], [42,20,0], [36,18,0], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [15,18,25], [116,74,15], [134,80,16], [157,102,22], [132,76,11], [183,112,13], [151,87,6], [55,26,0], [35,16,0], [39,19,0], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
  [15,18,25], [15,18,25], [23,15,4], [168,103,20], [67,38,7], [151,93,16], [108,64,8], [191,120,19], [102,56,3], [47,23,0], [38,18,0], [30,14,0], [15,18,25], [15,18,25], [15,18,25], [15,18,25],
];

export function rgbToHex([r, g, b]: RgbTriple): string {
  const h = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${h(r)}${h(g)}${h(b)}`;
}

export type PixelCell = {
  id: number;
  row: number;
  col: number;
  monoRgb: RgbTriple;
  colorRgb: RgbTriple;
  monoHex: string;
  colorHex: string;
};

export function replacePixel(id: number): RgbTriple {
  const idx = Math.max(0, Math.min(PIXEL_COUNT - 1, id));
  return ART_PHOTO_COLOR_RGB[idx];
}

export function buildPixelGrid(): PixelCell[] {
  const cells: PixelCell[] = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const id = row * GRID_COLS + col;
      const monoRgb = ART_PHOTO_MONO_RGB[id];
      const colorRgb = replacePixel(id);
      cells.push({
        id,
        row,
        col,
        monoRgb,
        colorRgb,
        monoHex: rgbToHex(monoRgb),
        colorHex: rgbToHex(colorRgb),
      });
    }
  }
  return cells;
}

// ── 对象 ④：等面积 BCE 理论推演（Hill & Marty 2008 + Pollack 定律） ────────────

export type WorkloadResult = {
  kind: ProcessorKind;
  totalTasks: number;
  effectiveParallelism: number;
  batches: number;
  singleTaskLatency: number;
  totalCycles: number;
};

/** 串行依赖链推演：每一步依赖前一步，有效并发度恒为 1 */
export function simulateSerial(spec: ProcessorSpec, steps = SERIAL_STEPS): WorkloadResult {
  const effectiveParallelism = 1;
  const batches = steps;
  return {
    kind: spec.kind,
    totalTasks: steps,
    effectiveParallelism,
    batches,
    singleTaskLatency: spec.singleTaskLatency,
    totalCycles: batches * spec.singleTaskLatency,
  };
}

/** 串行链在时刻 cycle（0..totalCycles）时已完成与正在执行的步骤 */
export function serialStateAt(spec: ProcessorSpec, cycle: number, steps = SERIAL_STEPS) {
  const c = Math.max(0, cycle);
  const completed = Math.min(steps, Math.floor(c / spec.singleTaskLatency));
  const activeStep = completed < steps ? completed : -1;
  return {completed, activeStep};
}

/** 数据并行像素替换推演：所有像素互相独立，有效并发度 = min(核心数, 总像素数) */
export function simulateParallel(spec: ProcessorSpec, totalTasks = PIXEL_COUNT): WorkloadResult {
  const effectiveParallelism = Math.min(spec.cores, totalTasks);
  const batches = Math.ceil(totalTasks / effectiveParallelism);
  return {
    kind: spec.kind,
    totalTasks,
    effectiveParallelism,
    batches,
    singleTaskLatency: spec.singleTaskLatency,
    totalCycles: batches * spec.singleTaskLatency,
  };
}

/** 数据并行像素替换在时刻 cycle 时的已完成数量与当前在途区间 [activeStart, activeEnd) */
export function parallelStateAt(spec: ProcessorSpec, cycle: number, totalTasks = PIXEL_COUNT) {
  const c = Math.max(0, cycle);
  const par = Math.min(spec.cores, totalTasks);
  const doneBatches = Math.floor(c / spec.singleTaskLatency);
  const completed = Math.min(totalTasks, doneBatches * par);
  const activeStart = completed;
  const activeEnd = Math.min(totalTasks, completed + par);
  const batchProgress =
    completed >= totalTasks ? 1 : (c % spec.singleTaskLatency) / spec.singleTaskLatency;
  return {completed, activeStart, activeEnd, batchProgress};
}

// ── 对象 ⑤：硬件多线程隐藏访存延迟仿真（Latency Hiding） ──────────────────────

export const MEM_WAIT_CYCLES = 4;
export const ALU_EXEC_CYCLES = 1;
export const THREAD_PERIOD = MEM_WAIT_CYCLES + ALU_EXEC_CYCLES; // 5 拍一循环
export const FULL_HIDING_GROUPS = THREAD_PERIOD; // 5 组常驻线程即可填满全部空隙
export const PIPELINE_HORIZON = 15; // 展示完整 3 个周期（15 拍）

export type GroupCellState = 'exec' | 'wait' | 'ready';

export type LatencyHidingTrace = {
  groupCount: number;
  horizon: number;
  /** rows[group][cycle] 表示该线程组在该拍的状态 */
  rows: GroupCellState[][];
  /** aluOwner[cycle] 表示该拍占用 ALU 的线程组编号，-1 表示 ALU 空转（STALL） */
  aluOwner: number[];
  busyCycles: number;
  stallCycles: number;
  utilization: number; // 0..1
};

/**
 * 确定性单发射硬件多线程调度器（零开销上下文切换）：
 * - 共有 groupCount 组常驻片上寄存器的就绪线程；
 * - 每组执行 1 拍 ALU 后触发一次访存，需等待 MEM_WAIT_CYCLES (4) 拍；
 * - 每拍从所有处于 ready 的线程组中按轮转顺序选出 1 组送入 ALU，若全部都在等访存则 ALU STALL。
 */
export function simulateLatencyHiding(
  groupCount: number,
  horizon = PIPELINE_HORIZON,
): LatencyHidingTrace {
  if (groupCount < 1) {
    throw new Error('groupCount must be >= 1');
  }
  const waitLeft = Array.from({length: groupCount}, () => 0);
  const rows: GroupCellState[][] = Array.from({length: groupCount}, () => []);
  const aluOwner: number[] = [];
  let rrCursor = 0;

  for (let t = 0; t < horizon; t++) {
    let picked = -1;
    for (let k = 0; k < groupCount; k++) {
      const g = (rrCursor + k) % groupCount;
      if (waitLeft[g] === 0) {
        picked = g;
        rrCursor = (g + 1) % groupCount;
        break;
      }
    }

    aluOwner.push(picked);
    for (let g = 0; g < groupCount; g++) {
      if (g === picked) {
        rows[g].push('exec');
        waitLeft[g] = MEM_WAIT_CYCLES;
      } else if (waitLeft[g] > 0) {
        rows[g].push('wait');
        waitLeft[g] -= 1;
      } else {
        rows[g].push('ready');
      }
    }
  }

  const busyCycles = aluOwner.filter((g) => g >= 0).length;
  const stallCycles = horizon - busyCycles;
  return {
    groupCount,
    horizon,
    rows,
    aluOwner,
    busyCycles,
    stallCycles,
    utilization: busyCycles / horizon,
  };
}
