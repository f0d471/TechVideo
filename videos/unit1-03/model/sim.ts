// Episode 03 可执行硬件与编译模型（仅用可擦除 TS 语法，Node 24 可直接通过 node --test 运行）。
// 一切源码行号、汇编映射、线程坐标、块数向上取整与错误码状态均由本文件计算。


export const QUALIFIER_ROUTING = [
  {qualifier:'__host__', signature:'void hello_cpu()', executedOn:'CPU', action:'主机调用', example:'hello_cpu();'},
  {qualifier:'__global__', signature:'void hello_gpu()', executedOn:'GPU', action:'主机启动核函数', example:'hello_gpu<<<1, 4>>>();'},
  {qualifier:'__device__', signature:'unsigned local_id()', executedOn:'GPU', action:'设备函数调用', example:'return threadIdx.x;'},
] as const;

// Captured stdout from two separate launches, not a scheduling guarantee.
export const HELLO_OUTPUT = ['Hello from CPU','GPU 0','GPU 1','GPU 2','GPU 3'];
export const sampleAt = (i:number) => {
  const a=10+i, b=20+2*i;
  return {a,b,c:a+b,byteOffset:i*4};
};
export const TRACE = [
  ['0010','S2R R6, SR_CTAID.X','块号'],
  ['0020','S2R R3, SR_TID.X','块内编号'],
  ['0030','IMAD R6, R6, c[0x0][0x0], R3','全局下标'],
  ['0040','ISETP.GE.U32.AND P0, PT, R6, c[0x0][0x178], PT','比较'],
  ['0050','@P0 EXIT','条件退出'],
  ['00a0','LDG.E R4, [R4.64]','读 B'],
  ['00b0','LDG.E R3, [R2.64]','读 A'],
  ['00d0','IADD3 R9, R4, R3, RZ','求和'],
  ['00e0','STG.E [R6.64], R9','写 C'],
] as const;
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
 * 确定性模拟多 Block 拼接标尺与越界保护 `if (i < n)`。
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

// ── 01A：C++ 源程序 → 编译工具链 → x86-64 机器指令 → CPU 取指执行 ──────────────────────
// 本节字节、地址与文件规模全部取自真实工具链的一次编译（见 MODEL.md「01A 数据出处」）：
//   g++ 15.2.0 (x86_64-linux-gnu, glibc 2.43) + GNU objdump 2.46，命令 `g++ hello.cpp -o hello`
// 助记符由 decodeX86() 按 Intel SDM Vol. 2A 的编码规则从字节解出，不手抄。

export const HELLO_CPP_SOURCE = [
  '#include <stdio.h>',
  '',
  'void hello_cpu() {',
  '  printf("Hello from CPU\\n");',
  '}',
  '',
  'int main() {',
  '  hello_cpu();',
  '  return 0;',
  '}',
].join('\n');

export type HelloCppBlock = 'header' | 'hello_cpu' | 'main' | 'blank';

export type HelloCppLine = {
  no: number; // 屏幕行号，从 1 起
  code: string;
  block: HelloCppBlock;
};

const blockOfLine = (zeroBased: number, code: string): HelloCppBlock => {
  if (code.trim() === '') return 'blank';
  return zeroBased < 2 ? 'header' : zeroBased < 5 ? 'hello_cpu' : 'main';
};

export const HELLO_CPP_LINES: HelloCppLine[] = HELLO_CPP_SOURCE.split('\n').map((code, i) => ({
  no: i + 1,
  code,
  block: blockOfLine(i, code),
}));

/** 写出来的两行源码与它们各自的机器指令（行号为屏幕行号）。 */
export const CPP_LINE_OF = {helloCpuCall: 8, returnZero: 9} as const;
export const X86_EFFECT_OF_CPP_LINE: Record<number, X86Effect> = {8: 'call', 9: 'return-value'};

export type ToolchainStageId = 'preprocess' | 'compile' | 'assemble' | 'link';

export type ToolchainStage = {
  id: ToolchainStageId;
  index: 1 | 2 | 3 | 4;
  name: string;
  does: string;
  input: string;
  output: string;
  specimen: readonly string[];
};

/** 一次真实编译的产物规模：四阶段教学模型下各步的输入与输出文件。 */
export const TOOLCHAIN_PROVENANCE = {
  command: 'g++ -save-temps=obj hello.cpp -o hello',
  compiler: 'g++ (Ubuntu 15.2.0-16ubuntu1) 15.2.0',
  targetTriple: 'x86_64-linux-gnu',
  optimization: '-O0（g++ 默认）',
  libc: 'GNU C Library 2.43',
  binutils: 'GNU objdump (Binutils) 2.46',
} as const;

export const TOOLCHAIN_STAGES: ToolchainStage[] = [
  {
    id: 'preprocess',
    index: 1,
    name: '预处理',
    does: '展开头文件，保留 C++',
    input: 'hello.cpp',
    output: 'hello.ii',
    specimen: ['extern int printf (…);'],
  },
  {
    id: 'compile',
    index: 2,
    name: '编译',
    does: '将预处理后的源代码编译为目标汇编代码',
    input: 'hello.ii',
    output: 'hello.s',
    specimen: ['call _Z9hello_cpuv'],
  },
  {
    id: 'assemble',
    index: 3,
    name: '汇编',
    does: '编码指令，记录待链接引用',
    input: 'hello.s',
    output: 'hello.o',
    specimen: ['e8 00 00 00 00', 'R_X86_64_PLT32'],
  },
  {
    id: 'link',
    index: 4,
    name: '链接',
    does: '解析调用，写入共享库依赖',
    input: 'hello.o',
    output: 'hello',
    specimen: ['ELF64 · x86-64', 'NEEDED libc.so.6'],
  },
];

export type X86Effect = 'entry-mark' | 'prologue' | 'argument' | 'call' | 'return-value' | 'epilogue' | 'nop' | 'return';

export type X86Instruction = {
  addr: number;
  bytes: number[];
  text: string; // Intel 语法助记符
  effect: X86Effect;
  relTarget?: number;
};

/** 链接时的符号地址（PIE 文件内偏移；运行时由加载器加上基址，相对位移不变）。 */
export const MAIN_ENTRY_ADDR = 0x1163;
export const HELLO_CPU_ENTRY_ADDR = 0x1149;
const PUTS_PLT_ENTRY_ADDR = 0x1050;

/** `objdump -d -M intel --disassemble=main hello` 给出的 main() 全部 20 个字节。 */
export const MAIN_BYTES: number[] = [
  0xf3, 0x0f, 0x1e, 0xfa, 0x55, 0x48, 0x89, 0xe5, 0xe8, 0xd9, 0xff, 0xff, 0xff, 0xb8, 0x00, 0x00, 0x00, 0x00, 0x5d,
  0xc3,
];

/** hello_cpu() 的完整 .text 指令字节，来自同一次链接后的反汇编。 */
const HELLO_CPU_BYTES = [
  0xf3, 0x0f, 0x1e, 0xfa, 0x55, 0x48, 0x89, 0xe5, 0x48, 0x8d, 0x05, 0xac, 0x0e, 0x00, 0x00,
  0x48, 0x89, 0xc7, 0xe8, 0xf0, 0xfe, 0xff, 0xff, 0x90, 0x5d, 0xc3,
];

/** 同一次 objdump 的原文，留作解码器的对照（地址列已去掉）。 */
export const MAIN_OBJDUMP_INTEL = [
  'f3 0f 1e fa          endbr64',
  '55                  push   rbp',
  '48 89 e5            mov    rbp,rsp',
  'e8 d9 ff ff ff      call   1149 <_Z9hello_cpuv>',
  'b8 00 00 00 00      mov    eax,0x0',
  '5d                  pop    rbp',
  'c3                  ret',
];

const REG64 = ['rax', 'rcx', 'rdx', 'rbx', 'rsp', 'rbp', 'rsi', 'rdi'];
const REG32 = ['eax', 'ecx', 'edx', 'ebx', 'esp', 'ebp', 'esi', 'edi'];

const int32LE = (b: number[], at: number) => {
  const u = (b[at] | (b[at + 1] << 8) | (b[at + 2] << 16) | (b[at + 3] << 24)) >>> 0;
  return u >= 0x80000000 ? u - 0x100000000 : u;
};

/**
 * 只实现本程序两段反汇编所用的编码（Intel SDM Vol. 2A）：
 *   f3 0f 1e fa = ENDBR64；50+rd / 58+rd = PUSH / POP r64；REX.W 89 /r = MOV r/m64, r64；
 *   REX.W 8D /r = RIP 相对 LEA；e8 rel32 = CALL rel32；b8+rd imm32 = MOV r32, imm32；90 = NOP；c3 = RET。
 * symbols 给出“地址 → 函数名”，让 call 的目标像 objdump 一样带 <符号> 注记。
 * 遇到表外 opcode 直接报错，绝不猜。
 */
export const decodeX86 = (bytes: number[], base: number, symbols: Record<number, string> = {}): X86Instruction[] => {
  const out: X86Instruction[] = [];
  let i = 0;
  while (i < bytes.length) {
    const start = i;
    const op = bytes[i];
    let text: string;
    let effect: X86Effect;
    let relTarget: number | undefined;
    if (op === 0xf3 && bytes[i + 1] === 0x0f && bytes[i + 2] === 0x1e && bytes[i + 3] === 0xfa) {
      text = 'endbr64';
      effect = 'entry-mark';
      i += 4;
    } else if (op >= 0x50 && op <= 0x57) {
      text = `push   ${REG64[op - 0x50]}`;
      effect = 'prologue';
      i += 1;
    } else if (op >= 0x58 && op <= 0x5f) {
      text = `pop    ${REG64[op - 0x58]}`;
      effect = 'epilogue';
      i += 1;
    } else if (op === 0x48 && bytes[i + 1] === 0x89 && (bytes[i + 2] >> 6) === 3) {
      const modrm = bytes[i + 2];
      text = `mov    ${REG64[modrm & 7]},${REG64[(modrm >> 3) & 7]}`;
      effect = modrm === 0xc7 ? 'argument' : 'prologue';
      i += 3;
    } else if (op === 0x48 && bytes[i + 1] === 0x8d && (bytes[i + 2] & 0xc7) === 0x05) {
      const offset = int32LE(bytes, i + 3);
      const sign = offset < 0 ? '-' : '+';
      text = `lea    ${REG64[(bytes[i + 2] >> 3) & 7]},[rip${sign}0x${Math.abs(offset).toString(16)}]`;
      effect = 'argument';
      i += 7;
    } else if (op === 0xe8) {
      const nextIp = base + i + 5;
      relTarget = nextIp + int32LE(bytes, i + 1);
      text = `call   ${relTarget.toString(16)}${symbols[relTarget] ? ` <${symbols[relTarget]}>` : ''}`;
      effect = 'call';
      i += 5;
    } else if (op >= 0xb8 && op <= 0xbf) {
      text = `mov    ${REG32[op - 0xb8]},0x${(bytes[i + 1] | (bytes[i + 2] << 8) | (bytes[i + 3] << 16) | (bytes[i + 4] << 24)) >>> 0}`;
      effect = 'return-value';
      i += 5;
    } else if (op === 0x90) {
      text = 'nop';
      effect = 'nop';
      i += 1;
    } else if (op === 0xc3) {
      text = 'ret';
      effect = 'return';
      i += 1;
    } else {
      throw new Error(`decodeX86: 未实现的 opcode 0x${op.toString(16)} @ 0x${(base + i).toString(16)}`);
    }
    out.push({addr: base + start, bytes: bytes.slice(start, i), text, effect, relTarget});
  }
  return out;
};

/** main() 的机器指令：由真实字节解码得到，屏幕上的指令带只能来自这里。 */
export const MAIN_INSTRUCTIONS: X86Instruction[] = decodeX86(MAIN_BYTES, MAIN_ENTRY_ADDR, {
  [HELLO_CPU_ENTRY_ADDR]: 'hello_cpu',
});

export const HELLO_CPU_INSTRUCTIONS = decodeX86(HELLO_CPU_BYTES, HELLO_CPU_ENTRY_ADDR, {
  [PUTS_PLT_ENTRY_ADDR]: 'puts@plt',
});

export type FetchEvent = 'call-hello-cpu' | 'call-puts' | 'return-to-main' | 'return-to-runtime';
export type ProgramFunction = 'main' | 'hello_cpu';

export type FetchStep = {
  functionName: ProgramFunction;
  pc: number;
  instr: X86Instruction;
  event?: FetchEvent;
};

/**
 * 本例的 PC 控制流。应用函数按实际地址取指，库调用以一次带标准输出的返回表示。
 */
export const simulateFetchExecute = (): {steps: FetchStep[]; returnValue: number; stdout: string[]} => {
  const steps: FetchStep[] = [];
  const stdout: string[] = [];
  let functionName: ProgramFunction = 'main';
  let pc = MAIN_ENTRY_ADDR;
  let returnPc = 0;
  let returnValue = 0;
  for (let guard = 0; guard < 64; guard++) {
    const code = functionName === 'main' ? MAIN_INSTRUCTIONS : HELLO_CPU_INSTRUCTIONS;
    const instr = code.find((x) => x.addr === pc);
    if (!instr) throw new Error(`simulateFetchExecute: PC 0x${pc.toString(16)} 不在 ${functionName}() 的指令边界上`);
    const step: FetchStep = {functionName, pc, instr};
    steps.push(step);
    pc += instr.bytes.length;
    if (instr.effect === 'call') {
      if (instr.relTarget === HELLO_CPU_ENTRY_ADDR) {
        step.event = 'call-hello-cpu';
        returnPc = pc;
        pc = instr.relTarget;
        functionName = 'hello_cpu';
      } else if (instr.relTarget === PUTS_PLT_ENTRY_ADDR) {
        step.event = 'call-puts';
        stdout.push('Hello from CPU');
      } else {
        throw new Error(`simulateFetchExecute: 未建模的调用目标 ${instr.text}`);
      }
    } else if (instr.effect === 'return-value') {
      returnValue = int32LE(instr.bytes, 1);
    } else if (instr.effect === 'return') {
      if (functionName === 'main') {
        step.event = 'return-to-runtime';
        return {steps, returnValue, stdout};
      }
      step.event = 'return-to-main';
      functionName = 'main';
      pc = returnPc;
    }
  }
  throw new Error('simulateFetchExecute: main() 未在 64 条指令内返回');
};

export const FETCH_RUN = simulateFetchExecute();
