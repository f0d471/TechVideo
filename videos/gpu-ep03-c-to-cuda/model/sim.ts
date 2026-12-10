// Episode 03 可执行硬件与编译模型（仅用可擦除 TS 语法，Node 24 可直接通过 node --test 运行）。
// 一切源码行号、汇编映射、线程坐标、块数向上取整与错误码状态均由本文件计算。

export type StackLayer = {
  id: number;
  name: string;
  zhName: string;
  role: string;
  examples: string;
  scope: 'ep01_02' | 'ep03' | 'ep04' | 'unit2_plus';
};

export const TECH_STACK_LAYERS: StackLayer[] = [
  {
    id: 5,
    name: 'AI FRAMEWORK / APP',
    zhName: 'L5 · AI 框架与数学算子层',
    role: 'PyTorch / TensorFlow / LLM 推理引擎',
    examples: 'y = x + bias, torch.matmul(A, B)',
    scope: 'unit2_plus',
  },
  {
    id: 4,
    name: 'CUDA C++ PROGRAMMING',
    zhName: 'L4 · CUDA C++ 核函数与 Runtime API',
    role: '在 C++ 上最小扩展并行函数标记与启动语法',
    examples: '__global__, <<<g, b>>>, cudaDeviceSynchronize()',
    scope: 'ep03',
  },
  {
    id: 3,
    name: 'NVCC & DUAL ISA',
    zhName: 'L3 · 编译分流与双架构指令集层',
    role: '把同一份 .cu 拆分成 x86/ARM 与 PTX/SASS',
    examples: 'cudafe++ / g++  +  cicc / ptxas (.fatbin)',
    scope: 'ep03',
  },
  {
    id: 2,
    name: 'HOST-DEVICE INTERCONNECT',
    zhName: 'L2 · CPU 五级流水、MMIO 门铃与 DMA 搬运',
    role: '物理显存分配、MMIO 发命令与 PCIe DMA 数据面',
    examples: 'cudaMalloc(&d_A), cudaMemcpy, BAR0 Doorbell',
    scope: 'ep04',
  },
  {
    id: 1,
    name: 'GPU SILICON & SM',
    zhName: 'L1 · GPU 调度器、SM 流水线与显存阵列',
    role: '高吞吐多核硅片、Warp 调度器与硬件特殊寄存器',
    examples: 'GigaThread, SM Warp Scheduler, VRAM (Ep 01–02)',
    scope: 'ep01_02',
  },
];

export type QualifierRule = {
  qualifier: '__host__' | '__global__' | '__device__';
  callableFrom: string;
  executedOn: 'CPU' | 'GPU';
  targetIsa: 'x86_64 / ARM64' | 'PTX -> SASS';
  decoderUnit: string;
  wrapperRole: string;
};

export const QUALIFIER_ROUTING: QualifierRule[] = [
  {
    qualifier: '__host__',
    callableFrom: 'CPU Host 代码',
    executedOn: 'CPU',
    targetIsa: 'x86_64 / ARM64',
    decoderUnit: 'CPU 五级流水线 ID 译码器',
    wrapperRole: '默认修饰符，等价于普通 C++ 函数',
  },
  {
    qualifier: '__global__',
    callableFrom: 'CPU Host via <<<g, b>>>',
    executedOn: 'GPU',
    targetIsa: 'PTX -> SASS',
    decoderUnit: 'GPU SM 取指/译码前端 + Host 启动存根',
    wrapperRole: '核函数入口：Host 发起配置请求，GPU 并行执行（返回 void）',
  },
  {
    qualifier: '__device__',
    callableFrom: 'GPU __global__ / __device__ 内调用',
    executedOn: 'GPU',
    targetIsa: 'PTX -> SASS',
    decoderUnit: '仅进入 GPU 设备前端（CPU 不可见）',
    wrapperRole: '显卡内部辅助子函数（通常直接内联进调用它的核函数 SASS）',
  },
];

export type HelloTimelineState = {
  syncCalled: boolean;
  threadCount: number;
  hostReturnTick: number;
  gpuStartTick: number;
  gpuDoneTick: number;
  stdoutFlushedCount: number;
  exitReason: string;
};

export const HELLO_THREAD_COUNT = 4;

/**
 * 确定性模拟最小程序 `hello_gpu<<<1, 4>>>()` 是否调用 `cudaDeviceSynchronize()` 时的输出差异。
 */
export const simulateHelloLaunch = (syncCalled: boolean, threadCount = HELLO_THREAD_COUNT): HelloTimelineState => {
  const gpuStartTick = 2;
  const gpuDoneTick = 7;
  if (!syncCalled) {
    return {
      syncCalled: false,
      threadCount,
      hostReturnTick: 3,
      gpuStartTick,
      gpuDoneTick,
      stdoutFlushedCount: 0,
      exitReason: 'Host 未等待即执行 return 0，进程退出并销毁设备输出缓冲，屏幕输出 0 行',
    };
  }
  return {
    syncCalled: true,
    threadCount,
    hostReturnTick: 8,
    gpuStartTick,
    gpuDoneTick,
    stdoutFlushedCount: threadCount,
    exitReason: `cudaDeviceSynchronize() 阻塞 CPU 至第 ${gpuDoneTick} 拍，冲刷 printf 缓冲，完整打印 ${threadCount} 行`,
  };
};

export const SINGLE_BLOCK_N = 8;

export type SingleBlockUnrollResult = {
  n: number;
  cpuCycles: number;
  gpuCycles: number;
  lanes: Array<{
    laneId: number;
    srTidX: number;
    readElements: string;
    writeTarget: string;
  }>;
};

export const simulateSingleBlockUnroll = (n = SINGLE_BLOCK_N): SingleBlockUnrollResult => ({
  n,
  cpuCycles: n,
  gpuCycles: 1,
  lanes: Array.from({length: n}, (_, idx) => ({
    laneId: idx,
    srTidX: idx,
    readElements: `A[${idx}] + B[${idx}]`,
    writeTarget: `C[${idx}]`,
  })),
});

export const HW_MAX_THREADS_PER_BLOCK = 1024;
export const DEMO_ARRAY_N = 10;
export const DEMO_BLOCK_DIM = 4;
export const PROD_ARRAY_N = 1000;
export const PROD_BLOCK_DIM = 256;

export const computeGridDim = (n: number, blockDim: number): number => Math.floor((n + blockDim - 1) / blockDim);

export type MultiBlockThreadSlot = {
  blockIdx: number;
  blockDim: number;
  threadIdx: number;
  globalIdx: number;
  inBounds: boolean;
  predicateP0Skip: boolean;
  writeEnable: boolean;
  activeBlockOffset: number;
};

export type MultiBlockGridResult = {
  n: number;
  blockDim: number;
  gridDim: number;
  totalThreads: number;
  maskedCount: number;
  threads: MultiBlockThreadSlot[];
};

/**
 * 确定性模拟多 Block 拼接标尺与越界写使能谓词 `if (i < n)`。
 */
export const simulateMultiBlockGrid = (
  n = DEMO_ARRAY_N,
  blockDim = DEMO_BLOCK_DIM,
): MultiBlockGridResult => {
  const gridDim = computeGridDim(n, blockDim);
  const totalThreads = gridDim * blockDim;
  const threads: MultiBlockThreadSlot[] = [];
  let maskedCount = 0;

  for (let b = 0; b < gridDim; b++) {
    for (let t = 0; t < blockDim; t++) {
      const globalIdx = b * blockDim + t;
      const inBounds = globalIdx < n;
      if (!inBounds) maskedCount++;
      threads.push({
        blockIdx: b,
        blockDim,
        threadIdx: t,
        globalIdx,
        inBounds,
        predicateP0Skip: !inBounds,
        writeEnable: inBounds,
        activeBlockOffset: b * blockDim,
      });
    }
  }

  return {
    n,
    blockDim,
    gridDim,
    totalThreads,
    maskedCount,
    threads,
  };
};

export type AssemblyWireRow = {
  id: string;
  cudaLine: string;
  ptxLine: string;
  sassLine: string;
  hwMechanism: string;
  accent: 'cobalt' | 'alu' | 'amber' | 'red';
};

/**
 * 真实 `cuobjdump --dump-ptx --dump-sass`（基于 sm_89 Ada 指令集）与 CUDA C++ 源码逐行硬连线对照。
 */
export const VECADD_PTX_SASS_TRACE: AssemblyWireRow[] = [
  {
    id: 'tid',
    cudaLine: 'threadIdx.x',
    ptxLine: 'mov.u32  %r1, %tid.x;',
    sassLine: 'S2R      R0, SR_TID.X;',
    hwMechanism: '单周期读片上只读特殊寄存器 SR_TID.X（块内编号）',
    accent: 'alu',
  },
  {
    id: 'ctaid',
    cudaLine: 'blockIdx.x * blockDim.x + threadIdx.x',
    ptxLine: 'mad.lo.s32 %r4, %r2, %r3, %r1;',
    sassLine: 'S2R R3, SR_CTAID.X;  IMAD R0, R3, c[0x0][0x0], R0;',
    hwMechanism: '读块号 SR_CTAID.X，乘常量内存里的 blockDim 后与 R0 相加得全局下标 i',
    accent: 'cobalt',
  },
  {
    id: 'bounds',
    cudaLine: 'if (i < n)',
    ptxLine: 'setp.ge.s32 %p1, %r4, %r5;  @%p1 bra DONE;',
    sassLine: 'ISETP.GE.AND P0, PT, R0, c[0x0][0x168], PT;',
    hwMechanism: '整数比较器把 (i >= n) 写入 1-bit 谓词寄存器 P0（越界则 P0 = 1）',
    accent: 'red',
  },
  {
    id: 'load_add_store',
    cudaLine: 'C[i] = A[i] + B[i];',
    ptxLine: 'ld.global.f32 %f1, [%rd4]; ... st.global.f32 [%rd6], %f3;',
    sassLine: '@!P0 LDG.E R4,[R2];  @!P0 FADD R5,R4,R6;  @!P0 STG.E [R8],R5;',
    hwMechanism: '@!P0 前缀控制单元：P0 = 1 时写使能 WE 拉低，物理屏蔽越界访存',
    accent: 'amber',
  },
];

export type IllegalPtrDiagnostic = {
  codeName: string;
  codeNumber: number;
  passingPointer: string;
  cpuAddrHex: string;
  faultReason: string;
};

export const ILLEGAL_PTR_TRACE: IllegalPtrDiagnostic = {
  codeName: 'cudaErrorIllegalAddress',
  codeNumber: 700,
  passingPointer: 'h_A = (float*)malloc(bytes)',
  cpuAddrHex: '0x0000_7FF8_A410_0000',
  faultReason: 'h_A 位于 CPU 主板内存条地址空间，GPU SM 访存单元无权限按该地址直接寻址，同步立刻抛出错误码 700',
};
