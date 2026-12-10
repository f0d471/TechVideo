// Episode 03 核心对象唯一标准视觉组件（ModelSheet.tsx 与 scenes/*.tsx 共用）。
// 严格遵循：单注意力焦点（Single-Focus）、0px 凌厉直角、1px 细实线、大字号高清晰度、零 PPT 文字卡片。
import React from 'react';
import {
  DEMO_ARRAY_N,
  DEMO_BLOCK_DIM,
  ILLEGAL_PTR_TRACE,
  SINGLE_BLOCK_N,
  VECADD_PTX_SASS_TRACE,
  simulateHelloLaunch,
  simulateMultiBlockGrid,
  simulateSingleBlockUnroll,
} from './sim';

export const C = {
  paper: '#F3F1EC',
  surface: '#FAF9F6',
  faint: '#ECE9E1',
  ink: '#0C0E12',
  inkSec: '#474C54',
  muted: '#737983',
  hair: 'rgba(12, 14, 18, 0.14)',
  hairStrong: 'rgba(12, 14, 18, 0.28)',
  cobalt: '#1847B8',
  cobaltSoft: 'rgba(24, 71, 184, 0.08)',
  alu: '#0B6E4F',
  aluSoft: 'rgba(11, 110, 79, 0.09)',
  amber: '#A85C08',
  amberSoft: 'rgba(168, 92, 8, 0.09)',
  red: '#C8321E',
  redSoft: 'rgba(200, 50, 30, 0.09)',
  termBg: '#11141A',
  termFg: '#E6EAEF',
} as const;

export const SANS = '"Inter", "Noto Sans SC", sans-serif';
export const MONO = '"JetBrains Mono", "Noto Sans SC", monospace';

export const EP03_FIG_ASPECTS = {
  components: 500 / 390,
  nvccFlow: 992 / 992,
  gridOfBlocks: 3620 / 1720,
} as const;

export const SvgDefs: React.FC = () => (
  <defs>
    <marker id="ep03-arr-ink" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.ink} />
    </marker>
    <marker id="ep03-arr-cobalt" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.cobalt} />
    </marker>
    <marker id="ep03-arr-alu" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.alu} />
    </marker>
    <marker id="ep03-arr-amber" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.amber} />
    </marker>
    <marker id="ep03-arr-red" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.red} />
    </marker>
  </defs>
);

// ── Object 1A: Single-Focus Standard C++ Anchor (hello.cpp -> g++ -> CPU x86) ─────────────
export const CppAnchorCodeView: React.FC<{
  width?: number;
  height?: number;
}> = ({width = 1760, height = 720}) => (
  <svg width={width} height={height} viewBox="0 0 1760 720">
    <SvgDefs />
    <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
    <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

    {/* Large centered hello.cpp code plate */}
    <rect x={120} y={76} width={960} height={470} rx={0} fill={C.termBg} stroke={C.cobalt} strokeWidth={2} />
    <rect x={120} y={76} width={960} height={48} rx={0} fill={C.cobalt} />
    <text x={152} y={108} fill="#FAF9F6" fontFamily={MONO} fontSize={20} fontWeight={700}>
      hello.cpp  // 标准 C++ 源码（5 行）
    </text>

    {[
      {no: '1', code: '#include <stdio.h>', color: '#9CA3AF'},
      {no: '2', code: 'void hello_cpu() {', color: '#93C5FD'},
      {no: '3', code: '  printf("Hello from CPU\\n");', color: '#FAF9F6'},
      {no: '4', code: '}', color: '#93C5FD'},
      {no: '5', code: 'int main() { hello_cpu(); return 0; }', color: '#6EE7B7'},
    ].map((line, idx) => (
      <g key={line.no}>
        <text x={152} y={194 + idx * 72} fill="#6B7280" fontFamily={MONO} fontSize={24}>
          {line.no}
        </text>
        <text x={204} y={194 + idx * 72} fill={line.color} fontFamily={MONO} fontSize={28} fontWeight={700}>
          {line.code}
        </text>
      </g>
    ))}

    {/* Single direct compilation arrow -> CPU */}
    <line x1={1080} y1={311} x2={1216} y2={311} stroke={C.cobalt} strokeWidth={3} markerEnd="url(#ep03-arr-cobalt)" />
    <rect x={1102} y={266} width={92} height={34} rx={0} fill={C.surface} stroke={C.cobalt} strokeWidth={1.4} />
    <text x={1148} y={289} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={18} fontWeight={700}>
      g++
    </text>

    <rect x={1232} y={176} width={408} height={270} rx={0} fill={C.cobaltSoft} stroke={C.cobalt} strokeWidth={2.2} />
    <rect x={1232} y={176} width={408} height={46} rx={0} fill={C.cobalt} />
    <text x={1436} y={207} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={19} fontWeight={700}>
      HOST CPU 执行目标
    </text>
    <text x={1436} y={288} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={32} fontWeight={700}>
      x86_64 / ARM64
    </text>
    <text x={1436} y={342} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={22} fontWeight={600}>
      全部编译为 CPU 机器码
    </text>
    <text x={1436} y={386} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={19} fontWeight={700}>
      仅在主机单线程顺序运行
    </text>

    {/* Clean bottom command strip */}
    <rect x={120} y={590} width={1520} height={68} rx={0} fill={C.paper} stroke={C.hairStrong} strokeWidth={1.2} />
    <text x={156} y={632} fill={C.cobalt} fontFamily={MONO} fontSize={22} fontWeight={700}>
      $ g++ hello.cpp -o hello &amp;&amp; ./hello
    </text>
    <text x={1604} y={632} textAnchor="end" fill={C.inkSec} fontFamily={MONO} fontSize={21} fontWeight={700}>
      STDOUT -&gt; Hello from CPU
    </text>
  </svg>
);

// ── Object 1B: Single-Focus CPU vs GPU Instruction Decoder Hardware Wall ──────────────────
export const DualDecoderWallView: React.FC<{
  width?: number;
  height?: number;
}> = ({width = 1760, height = 720}) => {
  const cpuStages = ['IF 取指', 'ID 译码 (x86)', 'EX 执行', 'MEM 访存', 'WB 写回'];
  const gpuStages = ['IF 取指', 'ID 译码 (SASS)', 'EX SIMT 阵列', 'MEM 显存', 'WB 写回'];

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
      <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

      {/* Host CPU Pipeline */}
      <rect x={56} y={68} width={1648} height={220} rx={0} fill={C.cobaltSoft} stroke={C.cobalt} strokeWidth={2} />
      <text x={88} y={114} fill={C.cobalt} fontFamily={MONO} fontSize={20} fontWeight={700}>
        HOST CPU FIVE-STAGE PIPELINE  //  只识别 x86_64 / ARM64 二进制指令
      </text>
      {cpuStages.map((st, idx) => {
        const bx = 88 + idx * 320;
        const isId = idx === 1;
        return (
          <g key={st}>
            <rect
              x={bx}
              y={144}
              width={276}
              height={112}
              rx={0}
              fill={isId ? C.cobalt : '#FFFFFF'}
              stroke={C.cobalt}
              strokeWidth={isId ? 3 : 1.5}
            />
            <text
              x={bx + 138}
              y={208}
              textAnchor="middle"
              fill={isId ? '#FAF9F6' : C.ink}
              fontFamily={MONO}
              fontSize={22}
              fontWeight={700}
            >
              {st}
            </text>
            {idx < 4 ? (
              <line
                x1={bx + 276}
                y1={200}
                x2={bx + 318}
                y2={200}
                stroke={C.cobalt}
                strokeWidth={2.6}
                markerEnd="url(#ep03-arr-cobalt)"
              />
            ) : null}
          </g>
        );
      })}

      {/* Hardware ISA Mismatch Barrier */}
      <line x1={56} y1={360} x2={1704} y2={360} stroke={C.red} strokeWidth={2.5} strokeDasharray="12 8" />
      <rect x={520} y={332} width={720} height={56} rx={0} fill={C.red} />
      <text x={880} y={368} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={22} fontWeight={700}>
        ISA 硬件屏障  //  两颗芯片的译码电路互不认识对方机器码
      </text>

      {/* Device GPU SM Pipeline */}
      <rect x={56} y={432} width={1648} height={220} rx={0} fill={C.aluSoft} stroke={C.alu} strokeWidth={2} />
      <text x={88} y={478} fill={C.alu} fontFamily={MONO} fontSize={20} fontWeight={700}>
        DEVICE GPU SM PIPELINE  //  只识别显卡原生机器码 SASS
      </text>
      {gpuStages.map((st, idx) => {
        const bx = 88 + idx * 320;
        const isId = idx === 1;
        return (
          <g key={st}>
            <rect
              x={bx}
              y={508}
              width={276}
              height={112}
              rx={0}
              fill={isId ? C.alu : '#FFFFFF'}
              stroke={C.alu}
              strokeWidth={isId ? 3 : 1.5}
            />
            <text
              x={bx + 138}
              y={572}
              textAnchor="middle"
              fill={isId ? '#FAF9F6' : C.ink}
              fontFamily={MONO}
              fontSize={22}
              fontWeight={700}
            >
              {st}
            </text>
            {idx < 4 ? (
              <line
                x1={bx + 276}
                y1={564}
                x2={bx + 318}
                y2={564}
                stroke={C.alu}
                strokeWidth={2.6}
                markerEnd="url(#ep03-arr-alu)"
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

// ── Object 1C: Single-Focus Three CUDA Function Qualifiers Routing ────────────────────────
export const QualifierRoutingView: React.FC<{
  width?: number;
  height?: number;
  activeQualIdx?: -1 | 0 | 1 | 2;
}> = ({width = 1760, height = 720, activeQualIdx = -1}) => {
  const rows = [
    {
      qual: '__host__',
      sig: '__host__   void main_helper()',
      caller: 'CPU 调用',
      target: 'CPU 译码器 (x86)',
      desc: '默认可省略，与普通 C++ 函数完全一致',
      color: C.cobalt,
      bg: C.cobaltSoft,
      marker: 'url(#ep03-arr-cobalt)',
    },
    {
      qual: '__global__',
      sig: '__global__ void hello_gpu()',
      caller: 'CPU 发起 <<<g, b>>>',
      target: 'GPU SM 并行执行',
      desc: '核函数入口：主机配置规模，显卡上千核心并行跑',
      color: C.amber,
      bg: C.amberSoft,
      marker: 'url(#ep03-arr-amber)',
    },
    {
      qual: '__device__',
      sig: '__device__ float add_one(float x)',
      caller: 'GPU 内部调用',
      target: 'GPU SM 内部执行',
      desc: '显卡内部辅助子函数，CPU 无法直接调用',
      color: C.alu,
      bg: C.aluSoft,
      marker: 'url(#ep03-arr-alu)',
    },
  ];

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
      <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

      <text x={56} y={54} fill={C.inkSec} fontFamily={MONO} fontSize={18} fontWeight={700}>
        CUDA C++ FUNCTION QUALIFIERS  //  一份源码内用三个标记指定执行芯片
      </text>

      {rows.map((r, idx) => {
        const y = 92 + idx * 200;
        const active = activeQualIdx === -1 || activeQualIdx === idx;
        return (
          <g key={r.qual} opacity={active ? 1 : 0.25}>
            {/* Left code declaration */}
            <rect x={56} y={y} width={680} height={164} rx={0} fill={C.termBg} stroke={r.color} strokeWidth={active ? 2.5 : 1.2} />
            <rect x={56} y={y} width={8} height={164} rx={0} fill={r.color} />
            <text x={92} y={y + 68} fill="#FAF9F6" fontFamily={MONO} fontSize={26} fontWeight={700}>
              {r.sig}
            </text>
            <text x={92} y={y + 122} fill="#9CA3AF" fontFamily={SANS} fontSize={20}>
              {r.desc}
            </text>

            {/* Arrow with caller label */}
            <line x1={736} y1={y + 82} x2={1064} y2={y + 82} stroke={r.color} strokeWidth={3} markerEnd={r.marker} />
            <rect x={782} y={y + 38} width={240} height={36} rx={0} fill={C.surface} stroke={r.color} strokeWidth={1.4} />
            <text x={902} y={y + 62} textAnchor="middle" fill={r.color} fontFamily={MONO} fontSize={17} fontWeight={700}>
              {r.caller}
            </text>

            {/* Right target chip */}
            <rect x={1084} y={y} width={620} height={164} rx={0} fill={r.bg} stroke={r.color} strokeWidth={active ? 2.5 : 1.2} />
            <rect x={1084} y={y} width={620} height={42} rx={0} fill={r.color} />
            <text x={1112} y={y + 29} fill="#FAF9F6" fontFamily={MONO} fontSize={18} fontWeight={700}>
              {`TARGET HARDWARE // ${r.qual}`}
            </text>
            <text x={1112} y={y + 112} fill={C.ink} fontFamily={SANS} fontSize={30} fontWeight={700}>
              {r.target}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ── Object 1D: Clean Vector NVCC Dual-Branch Split Diagram (Replaces 4 PPT Cards) ─────────
export const NvccDualBranchDiagram: React.FC<{
  width?: number;
  height?: number;
}> = ({width = 960, height = 660}) => (
  <svg width={width} height={height} viewBox="0 0 960 660">
    <SvgDefs />
    <rect x={0} y={0} width={960} height={660} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
    <line x1={0} y1={1} x2={960} y2={1} stroke={C.ink} strokeWidth={2.5} />

    {/* Top Source */}
    <rect x={280} y={32} width={400} height={74} rx={0} fill={C.termBg} stroke={C.ink} strokeWidth={2} />
    <text x={480} y={77} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={24} fontWeight={700}>
      hello.cu  (nvcc 输入)
    </text>

    {/* Split lines */}
    <path d="M480,106 L480,144 L230,144 L230,186" fill="none" stroke={C.cobalt} strokeWidth={3} markerEnd="url(#ep03-arr-cobalt)" />
    <path d="M480,106 L480,144 L730,144 L730,186" fill="none" stroke={C.alu} strokeWidth={3} markerEnd="url(#ep03-arr-alu)" />

    {/* Left Host Branch */}
    <rect x={44} y={196} width={372} height={110} rx={0} fill={C.cobaltSoft} stroke={C.cobalt} strokeWidth={2} />
    <text x={230} y={240} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={20} fontWeight={700}>
      Host C++ 编译器
    </text>
    <text x={230} y={278} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={20} fontWeight={600}>
      编译 main() 等主机函数
    </text>

    <line x1={230} y1={306} x2={230} y2={366} stroke={C.cobalt} strokeWidth={3} markerEnd="url(#ep03-arr-cobalt)" />

    <rect x={44} y={376} width={372} height={96} rx={0} fill="#FFFFFF" stroke={C.cobalt} strokeWidth={2} />
    <text x={230} y={418} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={22} fontWeight={700}>
      CPU 机器码 (.o)
    </text>
    <text x={230} y={450} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={17}>
      x86_64 / ARM64
    </text>

    {/* Right Device Branch */}
    <rect x={544} y={196} width={372} height={110} rx={0} fill={C.aluSoft} stroke={C.alu} strokeWidth={2} />
    <text x={730} y={240} textAnchor="middle" fill={C.alu} fontFamily={MONO} fontSize={20} fontWeight={700}>
      跨代虚拟汇编 PTX
    </text>
    <text x={730} y={278} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={20} fontWeight={600}>
      编译 __global__ 核函数
    </text>

    <line x1={730} y1={306} x2={730} y2={366} stroke={C.alu} strokeWidth={3} markerEnd="url(#ep03-arr-alu)" />

    <rect x={544} y={376} width={372} height={96} rx={0} fill="#FFFFFF" stroke={C.alu} strokeWidth={2} />
    <text x={730} y={418} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={22} fontWeight={700}>
      显卡原生机器码 SASS
    </text>
    <text x={730} y={450} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={17}>
      匹配目标 SM 架构 (.cubin)
    </text>

    {/* Merge lines */}
    <path d="M230,472 L230,520 L480,520 L480,554" fill="none" stroke={C.amber} strokeWidth={3} markerEnd="url(#ep03-arr-amber)" />
    <path d="M730,472 L730,520 L480,520" fill="none" stroke={C.amber} strokeWidth={3} />

    {/* Final Executable */}
    <rect x={160} y={564} width={640} height={72} rx={0} fill={C.amber} />
    <text x={480} y={608} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={23} fontWeight={700}>
      打包链接 -&gt; 单一可执行程序 ./hello
    </text>
  </svg>
);

// ── Object 2A: Single-Focus Minimal Hello GPU Kernel Code ─────────────────────────────────
export const HelloKernelCodeView: React.FC<{
  width?: number;
  height?: number;
  highlightLaunch?: boolean;
}> = ({width = 1760, height = 720, highlightLaunch = true}) => (
  <svg width={width} height={height} viewBox="0 0 1760 720">
    <SvgDefs />
    <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
    <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

    {/* Main big code box */}
    <rect x={80} y={64} width={1040} height={592} rx={0} fill={C.termBg} stroke={C.alu} strokeWidth={2} />
    <rect x={80} y={64} width={1040} height={48} rx={0} fill={C.alu} />
    <text x={112} y={96} fill="#FAF9F6" fontFamily={MONO} fontSize={20} fontWeight={700}>
      hello.cu  // 第一段最小 GPU 核函数
    </text>

    {/* Highlight bars */}
    <rect x={92} y={194} width={1016} height={56} rx={0} fill="rgba(11, 110, 79, 0.28)" stroke={C.alu} strokeWidth={1.5} />
    {highlightLaunch ? (
      <rect x={92} y={452} width={1016} height={56} rx={0} fill="rgba(168, 92, 8, 0.30)" stroke={C.amber} strokeWidth={1.5} />
    ) : null}

    {[
      {no: '1', code: '#include <stdio.h>', color: '#9CA3AF'},
      {no: '2', code: '__global__ void hello_gpu() {', color: '#6EE7B7'},
      {no: '3', code: '  printf("GPU tid=%d\\n", threadIdx.x);', color: '#FAF9F6'},
      {no: '4', code: '}', color: '#6EE7B7'},
      {no: '5', code: 'int main() {', color: '#93C5FD'},
      {no: '6', code: '  hello_gpu<<<1, 4>>>();', color: '#FBBF24'},
      {no: '7', code: '  return 0;', color: '#93C5FD'},
      {no: '8', code: '}', color: '#93C5FD'},
    ].map((line, idx) => (
      <g key={line.no}>
        <text x={114} y={168 + idx * 64} fill="#6B7280" fontFamily={MONO} fontSize={22}>
          {line.no}
        </text>
        <text x={164} y={168 + idx * 64} fill={line.color} fontFamily={MONO} fontSize={26} fontWeight={700}>
          {line.code}
        </text>
      </g>
    ))}

    {/* Two focused callout connectors on the right */}
    <line x1={1120} y1={222} x2={1204} y2={222} stroke={C.alu} strokeWidth={2.8} markerEnd="url(#ep03-arr-alu)" />
    <rect x={1220} y={150} width={460} height={144} rx={0} fill={C.aluSoft} stroke={C.alu} strokeWidth={2} />
    <text x={1248} y={194} fill={C.alu} fontFamily={MONO} fontSize={19} fontWeight={700}>
      [1] __global__ 核函数标记
    </text>
    <text x={1248} y={236} fill={C.ink} fontFamily={SANS} fontSize={23} fontWeight={700}>
      编译成显卡机器码
    </text>
    <text x={1248} y={270} fill={C.inkSec} fontFamily={MONO} fontSize={18}>
      读取每条线程编号 threadIdx.x
    </text>

    <line x1={1120} y1={480} x2={1204} y2={480} stroke={C.amber} strokeWidth={2.8} markerEnd="url(#ep03-arr-amber)" />
    <rect x={1220} y={408} width={460} height={144} rx={0} fill={C.amberSoft} stroke={C.amber} strokeWidth={2} />
    <text x={1248} y={452} fill={C.amber} fontFamily={MONO} fontSize={19} fontWeight={700}>
      [2] &lt;&lt;&lt;1, 4&gt;&gt;&gt; 启动配置
    </text>
    <text x={1248} y={494} fill={C.ink} fontFamily={SANS} fontSize={24} fontWeight={700}>
      启动 1 组、共 4 条并行线程
    </text>
    <text x={1248} y={528} fill={C.inkSec} fontFamily={MONO} fontSize={18}>
      由主机 main() 向显卡下发
    </text>
  </svg>
);

// ── Object 2B & 2C: Single-Focus Sync Trap vs Fix (1 Experiment per Frame!) ───────────────
export const HelloSyncSingleCaseView: React.FC<{
  width?: number;
  height?: number;
  mode: 'no_sync' | 'with_sync';
  cursorTick?: number;
}> = ({width = 1760, height = 720, mode, cursorTick = 8}) => {
  const isFixed = mode === 'with_sync';
  const state = simulateHelloLaunch(isFixed);
  const col = isFixed ? C.alu : C.red;
  const xStart = 310;
  const tickW = 166;
  const visibleTick = Math.min(8.2, Math.max(0, cursorTick));

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={col} strokeWidth={2} />
      <rect x={0} y={0} width={1760} height={54} rx={0} fill={col} />
      <text x={36} y={35} fill="#FAF9F6" fontFamily={MONO} fontSize={21} fontWeight={700}>
        {isFixed
          ? 'FIX // 加入 cudaDeviceSynchronize()：阻塞主机等待 GPU 冲刷完 4 行输出'
          : 'TRAP // 直接 return 0：主机在 t=3 抢先销毁进程与 stdout 缓冲区'}
      </text>

      {/* Time grid t=0..8 */}
      {Array.from({length: 9}, (_, t) => {
        const tx = xStart + t * tickW;
        return (
          <g key={t}>
            <line x1={tx} y1={84} x2={tx} y2={420} stroke={C.hairStrong} strokeDasharray="4 6" />
            <text x={tx + 6} y={104} fill={C.inkSec} fontFamily={MONO} fontSize={18} fontWeight={700}>
              {`t=${t}`}
            </text>
          </g>
        );
      })}

      {/* Track 1: Host CPU */}
      <text x={44} y={184} fill={C.cobalt} fontFamily={MONO} fontSize={22} fontWeight={700}>
        HOST CPU
      </text>
      <text x={44} y={212} fill={C.inkSec} fontFamily={MONO} fontSize={16}>
        main()
      </text>

      <rect x={xStart} y={142} width={tickW * 1.96} height={74} rx={0} fill={C.cobaltSoft} stroke={C.cobalt} strokeWidth={2} />
      <text x={xStart + tickW * 0.98} y={187} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={20} fontWeight={700}>
        launch &lt;&lt;&lt;1, 4&gt;&gt;&gt;
      </text>

      {isFixed ? (
        <>
          <rect
            x={xStart + tickW * 2}
            y={142}
            width={tickW * 5}
            height={74}
            rx={0}
            fill={C.amberSoft}
            stroke={C.amber}
            strokeWidth={2.2}
            strokeDasharray="8 5"
          />
          <text x={xStart + tickW * 4.5} y={187} textAnchor="middle" fill={C.amber} fontFamily={MONO} fontSize={22} fontWeight={700}>
            cudaDeviceSynchronize()  阻塞等待显卡完成
          </text>
          <rect x={xStart + tickW * 7} y={142} width={tickW * 1.15} height={74} rx={0} fill={C.alu} />
          <text x={xStart + tickW * 7.57} y={187} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={21} fontWeight={700}>
            return 0 ✓
          </text>
        </>
      ) : (
        <>
          <rect x={xStart + tickW * 2} y={142} width={tickW * 1.15} height={74} rx={0} fill={C.red} />
          <text x={xStart + tickW * 2.57} y={187} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={21} fontWeight={700}>
            return 0 !
          </text>
          <rect
            x={xStart + tickW * 3.2}
            y={142}
            width={tickW * 4.8}
            height={74}
            rx={0}
            fill={C.redSoft}
            stroke={C.red}
            strokeWidth={1.8}
            strokeDasharray="6 6"
          />
          <text x={xStart + tickW * 5.6} y={187} textAnchor="middle" fill={C.red} fontFamily={SANS} fontSize={22} fontWeight={700}>
            进程已结束 · stdout 输出缓冲区被系统回收
          </text>
        </>
      )}

      {/* Launch arrow CPU -> GPU */}
      <line
        x1={xStart + tickW * 2}
        y1={216}
        x2={xStart + tickW * 2}
        y2={308}
        stroke={C.ink}
        strokeWidth={3}
        markerEnd="url(#ep03-arr-ink)"
      />

      {/* Track 2: GPU Device */}
      <text x={44} y={356} fill={C.alu} fontFamily={MONO} fontSize={22} fontWeight={700}>
        GPU DEVICE
      </text>
      <text x={44} y={384} fill={C.inkSec} fontFamily={MONO} fontSize={16}>
        4 parallel lanes
      </text>

      <rect
        x={xStart + tickW * 2}
        y={316}
        width={tickW * 5}
        height={78}
        rx={0}
        fill={isFixed ? C.aluSoft : C.faint}
        stroke={isFixed ? C.alu : C.muted}
        strokeWidth={2.2}
      />
      <text
        x={xStart + tickW * 4.5}
        y={363}
        textAnchor="middle"
        fill={isFixed ? C.alu : C.inkSec}
        fontFamily={SANS}
        fontSize={22}
        fontWeight={700}
      >
        {isFixed
          ? 'T0..T3 并行执行 printf -> t=7 冲洗输出缓冲区回终端'
          : 't=2..7 显卡才刚拉起 4 条线程（但主机 t=3 已退出）'}
      </text>

      {isFixed ? (
        <line
          x1={xStart + tickW * 7}
          y1={316}
          x2={xStart + tickW * 7}
          y2={224}
          stroke={C.alu}
          strokeWidth={3}
          markerEnd="url(#ep03-arr-alu)"
        />
      ) : null}

      {/* Playhead */}
      <line x1={xStart + visibleTick * tickW} y1={80} x2={xStart + visibleTick * tickW} y2={424} stroke={C.amber} strokeWidth={3} />

      {/* Bottom Full-Width Crisp Terminal Output */}
      <rect x={44} y={452} width={1672} height={234} rx={0} fill={C.termBg} stroke={col} strokeWidth={2} />
      <rect x={44} y={452} width={1672} height={38} rx={0} fill="#1F242D" />
      <text x={68} y={477} fill="#9CA3AF" fontFamily={MONO} fontSize={17} fontWeight={700}>
        {`TERMINAL STDOUT  //  FLUSHED = ${visibleTick >= state.hostReturnTick ? state.stdoutFlushedCount : 0} LINES`}
      </text>
      <text x={72} y={528} fill="#93C5FD" fontFamily={MONO} fontSize={22} fontWeight={700}>
        $ nvcc hello.cu -o hello &amp;&amp; ./hello
      </text>
      {isFixed && visibleTick >= 7 ? (
        <>
          {['GPU tid=0', 'GPU tid=1', 'GPU tid=2', 'GPU tid=3'].map((line, i) => (
            <text key={line} x={72 + i * 320} y={592} fill="#6EE7B7" fontFamily={MONO} fontSize={28} fontWeight={700}>
              {line}
            </text>
          ))}
          <text x={72} y={652} fill="#9CA3AF" fontFamily={MONO} fontSize={19}>
            Process exited (0) · 4 条线程输出全部冲刷完成
          </text>
        </>
      ) : (
        <>
          <text x={72} y={596} fill="#F87171" fontFamily={MONO} fontSize={30} fontWeight={700}>
            (终端空白：无任何 GPU 输出)
          </text>
          <text x={72} y={650} fill="#9CA3AF" fontFamily={MONO} fontSize={19}>
            $ _   // CPU 发出启动命令后直接执行 return 0 退出了进程
          </text>
        </>
      )}
    </svg>
  );
};

// ── Object 3A: Single-Focus CPU Time-Domain For-Loop (Full 1760x720) ──────────────────────
export const CpuForLoopView: React.FC<{
  width?: number;
  height?: number;
  cpuStep?: number;
}> = ({width = 1760, height = 720, cpuStep = 5}) => {
  const unroll = simulateSingleBlockUnroll(SINGLE_BLOCK_N);
  const step = Math.min(7, Math.max(0, cpuStep));

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.cobalt} strokeWidth={2} />
      <rect x={0} y={0} width={1760} height={50} rx={0} fill={C.cobalt} />
      <text x={36} y={33} fill="#FAF9F6" fontFamily={MONO} fontSize={20} fontWeight={700}>
        CPU TIME-DOMAIN  //  1 颗核心复用同一套加法器，在时间轴上顺序执行 8 拍
      </text>

      {/* Top Left: Large Code */}
      <rect x={44} y={84} width={780} height={250} rx={0} fill={C.termBg} stroke={C.cobalt} strokeWidth={1.8} />
      <text x={74} y={142} fill="#93C5FD" fontFamily={MONO} fontSize={23} fontWeight={700}>
        void vecAddCPU(float* A, float* B, float* C) {'{'}
      </text>
      <rect x={64} y={162} width={740} height={46} rx={0} fill="rgba(24, 71, 184, 0.35)" stroke={C.cobalt} />
      <text x={74} y={194} fill="#FBBF24" fontFamily={MONO} fontSize={24} fontWeight={700}>
        {'  for (int i = 0; i < 8; i++)'}
      </text>
      <text x={74} y={248} fill="#FAF9F6" fontFamily={MONO} fontSize={24} fontWeight={700}>
        {'    C[i] = A[i] + B[i];'}
      </text>
      <text x={74} y={298} fill="#93C5FD" fontFamily={MONO} fontSize={23} fontWeight={700}>
        {'}'}
      </text>

      {/* Top Right: Loop Register -> Single FP32 ALU */}
      <rect x={872} y={84} width={280} height={250} rx={0} fill={C.cobaltSoft} stroke={C.cobalt} strokeWidth={2} />
      <text x={1012} y={128} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={18} fontWeight={700}>
        循环变量寄存器
      </text>
      <text x={1012} y={224} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={62} fontWeight={700}>
        {`i = ${step}`}
      </text>
      <text x={1012} y={294} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={18}>
        每拍自增 +1
      </text>

      <line x1={1152} y1={209} x2={1228} y2={209} stroke={C.cobalt} strokeWidth={3} markerEnd="url(#ep03-arr-cobalt)" />

      <rect x={1242} y={84} width={474} height={250} rx={0} fill="#FFFFFF" stroke={C.ink} strokeWidth={2.2} />
      <text x={1479} y={128} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={20} fontWeight={700}>
        SINGLE CPU FP32 ALU
      </text>
      <text x={1479} y={220} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={36} fontWeight={700}>
        {`C[${step}] = A[${step}] + B[${step}]`}
      </text>
      <text x={1479} y={294} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={20} fontWeight={600}>
        同一套浮点加法器串行复用 8 次
      </text>

      {/* Bottom: Huge 8-cycle Timeline */}
      <text x={44} y={404} fill={C.cobalt} fontFamily={MONO} fontSize={20} fontWeight={700}>
        EXECUTION TIMELINE  //  t = 0 .. 7（串行 8 个时钟节拍）
      </text>
      {unroll.lanes.map((_, t) => {
        const cx = 44 + t * 211;
        const done = t <= step;
        const curr = t === step;
        return (
          <g key={t}>
            <rect
              x={cx}
              y={430}
              width={196}
              height={240}
              rx={0}
              fill={curr ? C.cobalt : done ? C.cobaltSoft : '#FFFFFF'}
              stroke={curr ? C.ink : C.cobalt}
              strokeWidth={curr ? 3 : 1.5}
            />
            <text x={cx + 98} y={474} textAnchor="middle" fill={curr ? '#FAF9F6' : C.cobalt} fontFamily={MONO} fontSize={22} fontWeight={700}>
              {`t = ${t}`}
            </text>
            <line x1={cx + 22} y1={496} x2={cx + 174} y2={496} stroke={curr ? '#FAF9F6' : C.hairStrong} />
            <text x={cx + 98} y={562} textAnchor="middle" fill={curr ? '#FAF9F6' : C.ink} fontFamily={MONO} fontSize={32} fontWeight={700}>
              {`i = ${t}`}
            </text>
            <text x={cx + 98} y={626} textAnchor="middle" fill={curr ? '#FAF9F6' : C.inkSec} fontFamily={MONO} fontSize={22} fontWeight={700}>
              {`写 C[${t}]`}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ── Object 3B: Single-Focus GPU Space-Domain 8-Lane Unroll (Full 1760x720) ────────────────
export const GpuSpaceUnrollView: React.FC<{
  width?: number;
  height?: number;
  highlightSrTid?: boolean;
}> = ({width = 1760, height = 720, highlightSrTid = true}) => {
  const unroll = simulateSingleBlockUnroll(SINGLE_BLOCK_N);

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.alu} strokeWidth={2} />
      <rect x={0} y={0} width={1760} height={50} rx={0} fill={C.alu} />
      <text x={36} y={33} fill="#FAF9F6" fontFamily={MONO} fontSize={20} fontWeight={700}>
        GPU SPACE-DOMAIN  //  删掉 for 循环，t = 0 同时拉起 8 条通道读取只读寄存器 SR_TID.X
      </text>

      {/* Top Code: Wide & Crisp */}
      <rect x={44} y={76} width={1672} height={154} rx={0} fill={C.termBg} stroke={C.alu} strokeWidth={1.8} />
      <text x={74} y={118} fill="#6EE7B7" fontFamily={MONO} fontSize={22} fontWeight={700}>
        __global__ void vecAdd1Block(float* A, float* B, float* C) {'{'}
      </text>
      <rect x={64} y={132} width={1632} height={40} rx={0} fill="rgba(11, 110, 79, 0.34)" stroke={C.alu} />
      <text x={74} y={160} fill="#FBBF24" fontFamily={MONO} fontSize={23} fontWeight={700}>
        {'  int i = threadIdx.x;    // 无 for 循环！直接读取各通道硬件只读特殊寄存器 SR_TID.X'}
      </text>
      <text x={74} y={206} fill="#FAF9F6" fontFamily={MONO} fontSize={22} fontWeight={700}>
        {'  C[i] = A[i] + B[i];   }    // 主机启动：vecAdd1Block<<<1, 8>>>(d_A, d_B, d_C);'}
      </text>

      {/* Scheduler Bar */}
      <rect x={44} y={252} width={1672} height={48} rx={0} fill={C.ink} />
      <text x={880} y={284} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={20} fontWeight={700}>
        HARDWARE SCHEDULER  //  t = 0 将 0..7 编号写入 8 条通道的只读寄存器 SR_TID.X
      </text>

      {/* 8 Wide Crisp Lanes (200px wide each!) */}
      {unroll.lanes.map((lane) => {
        const lx = 44 + lane.laneId * 211;
        const lw = 196;
        return (
          <g key={lane.laneId}>
            <line x1={lx + lw / 2} y1={300} x2={lx + lw / 2} y2={336} stroke={C.alu} strokeWidth={2.5} markerEnd="url(#ep03-arr-alu)" />
            <rect x={lx} y={344} width={lw} height={340} rx={0} fill="#FFFFFF" stroke={C.alu} strokeWidth={1.8} />
            <rect x={lx} y={344} width={lw} height={36} rx={0} fill={C.alu} />
            <text x={lx + lw / 2} y={369} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={18} fontWeight={700}>
              {`LANE ${lane.laneId}`}
            </text>

            {/* SR_TID.X register box */}
            <rect
              x={lx + 14}
              y={396}
              width={lw - 28}
              height={96}
              rx={0}
              fill={highlightSrTid ? C.amberSoft : C.aluSoft}
              stroke={highlightSrTid ? C.amber : C.alu}
              strokeWidth={highlightSrTid ? 2.4 : 1.5}
            />
            <text x={lx + lw / 2} y={424} textAnchor="middle" fill={highlightSrTid ? C.amber : C.alu} fontFamily={MONO} fontSize={16} fontWeight={700}>
              SR_TID.X
            </text>
            <text x={lx + lw / 2} y={472} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={38} fontWeight={700}>
              {lane.srTidX}
            </text>

            <line x1={lx + lw / 2} y1={492} x2={lx + lw / 2} y2={520} stroke={C.alu} strokeWidth={2} markerEnd="url(#ep03-arr-alu)" />

            {/* FP32 ALU */}
            <rect x={lx + 14} y={528} width={lw - 28} height={68} rx={0} fill={C.faint} stroke={C.hairStrong} />
            <text x={lx + lw / 2} y={556} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={16} fontWeight={700}>
              FP32 ALU
            </text>
            <text x={lx + lw / 2} y={582} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={16} fontWeight={700}>
              {`A[${lane.laneId}]+B[${lane.laneId}]`}
            </text>

            {/* Result */}
            <rect x={lx + 14} y={612} width={lw - 28} height={54} rx={0} fill={C.alu} />
            <text x={lx + lw / 2} y={646} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={22} fontWeight={700}>
              {lane.writeTarget}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ── Object 4B: Multi-Block Physical Ruler + 1-Bit Write-Enable Mask (Clean & Spacious) ───
export const MultiBlockRulerAndMaskView: React.FC<{
  width?: number;
  height?: number;
  inspectIndex?: number;
}> = ({width = 1760, height = 720, inspectIndex = 10}) => {
  const sim = simulateMultiBlockGrid(DEMO_ARRAY_N, DEMO_BLOCK_DIM);
  const slot = sim.threads[Math.min(sim.threads.length - 1, Math.max(0, inspectIndex))];

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
      <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

      {/* Top: 3 Thread Blocks (N=10, B=4 -> 12 lanes) */}
      {[0, 1, 2].map((bIdx) => {
        const bx = 36 + bIdx * 572;
        const bw = 544;
        const bCol = bIdx === 0 ? C.cobalt : bIdx === 1 ? C.alu : C.amber;
        return (
          <g key={bIdx}>
            <rect x={bx} y={36} width={bw} height={316} rx={0} fill="#FFFFFF" stroke={bCol} strokeWidth={2} />
            <rect x={bx} y={36} width={bw} height={44} rx={0} fill={bCol} />
            <text x={bx + 20} y={65} fill="#FAF9F6" fontFamily={MONO} fontSize={18} fontWeight={700}>
              {`BLOCK ${bIdx}  //  blockIdx.x = ${bIdx}  (基址 +${bIdx * 4})`}
            </text>

            {sim.threads
              .filter((th) => th.blockIdx === bIdx)
              .map((th) => {
                const tx = bx + 16 + th.threadIdx * 130;
                const selected = th.globalIdx === slot.globalIdx;
                const valid = th.writeEnable;
                const cellStroke = selected ? C.ink : valid ? bCol : C.red;
                const cellBg = valid ? '#FAF9F6' : C.redSoft;
                return (
                  <g key={th.globalIdx}>
                    <rect
                      x={tx}
                      y={96}
                      width={120}
                      height={238}
                      rx={0}
                      fill={cellBg}
                      stroke={cellStroke}
                      strokeWidth={selected ? 3.5 : 1.4}
                    />
                    <text x={tx + 60} y={128} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={15} fontWeight={700}>
                      {`tid=${th.threadIdx}`}
                    </text>
                    <text x={tx + 60} y={176} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={30} fontWeight={700}>
                      {`i=${th.globalIdx}`}
                    </text>
                    <line x1={tx + 12} y1={196} x2={tx + 108} y2={196} stroke={C.hairStrong} />
                    <text x={tx + 60} y={228} textAnchor="middle" fill={valid ? C.alu : C.red} fontFamily={MONO} fontSize={15} fontWeight={700}>
                      {valid ? 'i < 10 ✓' : 'i < 10 ✕'}
                    </text>
                    <rect x={tx + 10} y={248} width={100} height={70} rx={0} fill={valid ? C.alu : C.red} />
                    <text x={tx + 60} y={278} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={17} fontWeight={700}>
                      {`WE=${valid ? '1' : '0'}`}
                    </text>
                    <text x={tx + 60} y={304} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={14}>
                      {valid ? `写 C[${th.globalIdx}]` : '屏蔽写入'}
                    </text>
                  </g>
                );
              })}
          </g>
        );
      })}

      {/* Bottom: Large Hardware Datapath for Currently Inspected Lane */}
      <rect x={36} y={392} width={1688} height={292} rx={0} fill="#FFFFFF" stroke={C.ink} strokeWidth={2} />
      <rect x={36} y={392} width={1688} height={44} rx={0} fill={C.ink} />
      <text x={60} y={421} fill="#FAF9F6" fontFamily={MONO} fontSize={18} fontWeight={700}>
        {`HARDWARE DATAPATH  //  当前检查通道：blockIdx.x = ${slot.blockIdx}, threadIdx.x = ${slot.threadIdx}`}
      </text>

      <rect x={64} y={468} width={300} height={184} rx={0} fill={C.faint} stroke={C.hairStrong} strokeWidth={1.4} />
      <text x={88} y={512} fill={C.cobalt} fontFamily={MONO} fontSize={20} fontWeight={700}>
        {`blockIdx.x  = ${slot.blockIdx}`}
      </text>
      <text x={88} y={556} fill={C.amber} fontFamily={MONO} fontSize={20} fontWeight={700}>
        {`blockDim.x  = ${slot.blockDim}`}
      </text>
      <text x={88} y={600} fill={C.alu} fontFamily={MONO} fontSize={20} fontWeight={700}>
        {`threadIdx.x = ${slot.threadIdx}`}
      </text>

      <line x1={364} y1={560} x2={428} y2={560} stroke={C.ink} strokeWidth={3} markerEnd="url(#ep03-arr-ink)" />

      <rect x={440} y={468} width={380} height={184} rx={0} fill={C.cobaltSoft} stroke={C.cobalt} strokeWidth={2} />
      <text x={630} y={510} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={18} fontWeight={700}>
        全局下标计算 (IMAD)
      </text>
      <text x={630} y={572} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={32} fontWeight={700}>
        {`${slot.blockIdx} × ${slot.blockDim} + ${slot.threadIdx} = ${slot.globalIdx}`}
      </text>
      <text x={630} y={620} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={17}>
        存入寄存器 R0
      </text>

      <line x1={820} y1={560} x2={884} y2={560} stroke={C.ink} strokeWidth={3} markerEnd="url(#ep03-arr-ink)" />

      <rect
        x={896}
        y={468}
        width={372}
        height={184}
        rx={0}
        fill={slot.writeEnable ? C.aluSoft : C.redSoft}
        stroke={slot.writeEnable ? C.alu : C.red}
        strokeWidth={2.2}
      />
      <text x={1082} y={510} textAnchor="middle" fill={slot.writeEnable ? C.alu : C.red} fontFamily={MONO} fontSize={18} fontWeight={700}>
        越界比较器 (ISETP)
      </text>
      <text x={1082} y={572} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={30} fontWeight={700}>
        {`${slot.globalIdx} < ${sim.n} -> ${slot.predicateP0Skip ? 'P0 = 1' : 'P0 = 0'}`}
      </text>
      <text x={1082} y={620} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={17}>
        {slot.predicateP0Skip ? '判定越界，置起跳过谓词' : '在界内，放行写操作'}
      </text>

      <line
        x1={1268}
        y1={560}
        x2={1332}
        y2={560}
        stroke={slot.writeEnable ? C.alu : C.red}
        strokeWidth={3}
        markerEnd={slot.writeEnable ? 'url(#ep03-arr-alu)' : 'url(#ep03-arr-red)'}
      />

      <rect x={1344} y={468} width={352} height={184} rx={0} fill={slot.writeEnable ? C.alu : C.red} />
      <text x={1520} y={514} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={18} fontWeight={700}>
        显存写使能门控
      </text>
      <text x={1520} y={576} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={34} fontWeight={700}>
        {slot.writeEnable ? `WE = 1 · 写 C[${slot.globalIdx}]` : 'WE = 0 · 屏蔽'}
      </text>
      <text x={1520} y={624} textAnchor="middle" fill="#FAF9F6" fontFamily={SANS} fontSize={18}>
        {slot.writeEnable ? '正常写入显存结果' : '硬件拉低写使能，杜绝越界踩踏'}
      </text>
    </svg>
  );
};

// ── Object 5: Single-Focus Row Highlighting PTX & Ada sm_89 SASS View ────────────────────
export const PtxSassWireInspectionView: React.FC<{
  width?: number;
  height?: number;
  activeRow?: number;
}> = ({width = 1760, height = 720, activeRow = -1}) => {
  const accentHex = (a: string) =>
    a === 'alu' ? C.alu : a === 'cobalt' ? C.cobalt : a === 'red' ? C.red : C.amber;

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
      <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

      <rect x={28} y={24} width={456} height={44} rx={0} fill={C.ink} />
      <text x={48} y={52} fill="#FAF9F6" fontFamily={MONO} fontSize={17} fontWeight={700}>1. CUDA C++ 源码</text>

      <rect x={520} y={24} width={446} height={44} rx={0} fill={C.cobalt} />
      <text x={540} y={52} fill="#FAF9F6" fontFamily={MONO} fontSize={17} fontWeight={700}>2. 跨代虚拟汇编 PTX</text>

      <rect x={1002} y={24} width={730} height={44} rx={0} fill={C.alu} />
      <text x={1022} y={52} fill="#FAF9F6" fontFamily={MONO} fontSize={17} fontWeight={700}>3. Ada sm_89 原生 SASS 机器码</text>

      {VECADD_PTX_SASS_TRACE.map((row, idx) => {
        const y = 92 + idx * 152;
        const active = activeRow === -1 || activeRow === idx;
        const col = accentHex(row.accent);
        const marker = `url(#ep03-arr-${row.accent})`;
        return (
          <g key={row.id} opacity={active ? 1 : 0.18}>
            <rect x={28} y={y} width={456} height={130} rx={0} fill="#FFFFFF" stroke={col} strokeWidth={active ? 3 : 1.2} />
            <rect x={28} y={y} width={7} height={130} rx={0} fill={col} />
            <text
              x={50}
              y={y + 73}
              fill={C.ink}
              fontFamily={MONO}
              fontSize={row.cudaLine.length > 26 ? 16.5 : 18}
              fontWeight={700}
            >
              {row.cudaLine}
            </text>

            <line x1={484} y1={y + 65} x2={514} y2={y + 65} stroke={col} strokeWidth={3} markerEnd={marker} />

            <rect x={520} y={y} width={446} height={130} rx={0} fill={C.faint} stroke={col} strokeWidth={active ? 3 : 1.2} />
            {row.ptxLine.includes('...') ? (
              <>
                <text x={540} y={y + 52} fill={col} fontFamily={MONO} fontSize={17} fontWeight={700}>
                  ld.global.f32 %f1, [%rd4];
                </text>
                <text x={540} y={y + 92} fill={col} fontFamily={MONO} fontSize={17} fontWeight={700}>
                  st.global.f32 [%rd6], %f3;
                </text>
              </>
            ) : (
              <text x={540} y={y + 73} fill={col} fontFamily={MONO} fontSize={17} fontWeight={700}>
                {row.ptxLine}
              </text>
            )}

            <line x1={966} y1={y + 65} x2={996} y2={y + 65} stroke={col} strokeWidth={3} markerEnd={marker} />

            <rect x={1002} y={y} width={730} height={130} rx={0} fill={C.termBg} stroke={col} strokeWidth={active ? 3 : 1.2} />
            <text x={1026} y={y + 52} fill="#6EE7B7" fontFamily={MONO} fontSize={17.5} fontWeight={700}>
              {row.sassLine}
            </text>
            <line x1={1026} y1={y + 70} x2={1708} y2={y + 70} stroke="rgba(255,255,255,0.18)" />
            <text x={1026} y={y + 104} fill="#E5E7EB" fontFamily={SANS} fontSize={18} fontWeight={600}>
              {row.hwMechanism}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ── Object 6: Clean Malloc Pointer Crash (700) & Physical Memory Wall (No PPT List) ──────
export const IllegalAddressCliffhangerView: React.FC<{
  width?: number;
  height?: number;
  showError?: boolean;
}> = ({width = 1760, height = 720, showError = true}) => (
  <svg width={width} height={height} viewBox="0 0 1760 720">
    <SvgDefs />
    <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
    <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

    {/* Left: Large Code + Large Error Terminal */}
    <rect x={36} y={36} width={860} height={330} rx={0} fill="#FFFFFF" stroke={C.cobalt} strokeWidth={2} />
    <rect x={36} y={36} width={860} height={42} rx={0} fill={C.cobalt} />
    <text x={60} y={64} fill="#FAF9F6" fontFamily={MONO} fontSize={18} fontWeight={700}>
      naive_fail.cu  // 直接传入 malloc() 主机内存指针
    </text>

    <text x={60} y={124} fill={C.ink} fontFamily={MONO} fontSize={20} fontWeight={700}>
      float *h_A = (float*)malloc(bytes);
    </text>
    <text x={60} y={162} fill={C.ink} fontFamily={MONO} fontSize={20}>
      float *h_B = ..., *h_C = ...;
    </text>
    <rect x={52} y={184} width={828} height={48} rx={0} fill={C.redSoft} stroke={C.red} strokeWidth={1.8} />
    <text x={64} y={216} fill={C.red} fontFamily={MONO} fontSize={21} fontWeight={700}>
      {'vecAddKernel<<<1, 8>>>(h_A, h_B, h_C, 8);'}
    </text>
    <text x={60} y={276} fill={C.ink} fontFamily={MONO} fontSize={20} fontWeight={700}>
      cudaError_t err = cudaDeviceSynchronize();
    </text>
    <text x={60} y={316} fill={C.inkSec} fontFamily={SANS} fontSize={19} fontWeight={600}>
      编译 100% 通过，一运行立即触发硬件访存异常
    </text>

    <rect x={36} y={396} width={860} height={288} rx={0} fill={C.termBg} stroke={C.red} strokeWidth={2.4} opacity={showError ? 1 : 0.25} />
    <rect x={36} y={396} width={860} height={40} rx={0} fill="#2A1215" />
    <text x={60} y={422} fill="#FCA5A5" fontFamily={MONO} fontSize={17} fontWeight={700}>
      RUNTIME HARDWARE TRAP  //  GPU MMU ADDRESS FAULT
    </text>
    <text x={60} y={484} fill="#93C5FD" fontFamily={MONO} fontSize={20}>
      $ nvcc naive_fail.cu -o naive_fail &amp;&amp; ./naive_fail
    </text>
    <text x={60} y={554} fill="#F87171" fontFamily={MONO} fontSize={30} fontWeight={700}>
      {`err = ${ILLEGAL_PTR_TRACE.codeNumber} (${ILLEGAL_PTR_TRACE.codeName})`}
    </text>
    <text x={60} y={608} fill="#E5E7EB" fontFamily={MONO} fontSize={21}>
      an illegal memory access was encountered
    </text>

    {/* Right: Single Crisp Physical Isolation Hardware Schematic */}
    <rect x={936} y={36} width={788} height={648} rx={0} fill="#FFFFFF" stroke={C.ink} strokeWidth={2} />
    <rect x={936} y={36} width={788} height={42} rx={0} fill={C.ink} />
    <text x={964} y={64} fill="#FAF9F6" fontFamily={MONO} fontSize={18} fontWeight={700}>
      PHYSICAL ISOLATION  //  主板内存与显卡显存彼此隔绝
    </text>

    {/* Host DDR Box */}
    <rect x={988} y={120} width={684} height={192} rx={0} fill={C.cobaltSoft} stroke={C.cobalt} strokeWidth={2.2} />
    <text x={1330} y={166} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={21} fontWeight={700}>
      HOST SYSTEM RAM (主板内存条 DDR)
    </text>
    <text x={1330} y={224} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={30} fontWeight={700}>
      {`h_A @ ${ILLEGAL_PTR_TRACE.cpuAddrHex}`}
    </text>
    <text x={1330} y={276} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={21} fontWeight={600}>
      malloc() 申请在主机物理地址空间
    </text>

    {/* Hard Fault Divider */}
    <line x1={988} y1={374} x2={1672} y2={374} stroke={C.red} strokeWidth={2.5} strokeDasharray="10 8" />
    <rect x={1156} y={346} width={348} height={56} rx={0} fill={C.red} />
    <text x={1330} y={382} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={22} fontWeight={700}>
      ✕  物理总线不可直接寻址
    </text>

    {/* GPU VRAM Box */}
    <rect x={988} y={436} width={684} height={204} rx={0} fill={C.aluSoft} stroke={C.alu} strokeWidth={2.2} />
    <text x={1330} y={482} textAnchor="middle" fill={C.alu} fontFamily={MONO} fontSize={21} fontWeight={700}>
      GPU DEVICE VRAM (独立显存)
    </text>
    <text x={1330} y={542} textAnchor="middle" fill={C.red} fontFamily={MONO} fontSize={28} fontWeight={700}>
      LDG.E [h_A]  -&gt;  越界异常 (700)
    </text>
    <text x={1330} y={596} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={21} fontWeight={600}>
      下一集：从 CPU 五级流水线打通主板到显存的数据通路
    </text>
  </svg>
);
