// Episode 04 核心对象唯一标准视觉组件（ModelSheet.tsx 与 scenes/*.tsx 共用）。
// 严格遵循：单注意力焦点（Single-Focus）、0px 凌厉直角、大字号高清晰度、零多块堆砌与零 PPT 文字卡。
import React from 'react';
import {
  BANDWIDTH_PHYSICS,
  BENCHMARK_SPEC,
  Cpu5StageMode,
  NSIGHT_TIMELINE_SPEC,
  StackStep,
  computeOperatorChainScaling,
  simulateCpu5StageMmio,
  simulatePioVsDma,
  simulateStackAndDualHeap,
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
} as const;

export const SANS = '"Inter", "Noto Sans SC", sans-serif';
export const MONO = '"JetBrains Mono", "Noto Sans SC", monospace';

export const EP04_FIG_ASPECTS = {
  hetero: 432 / 596,
  memSpaces: 568 / 331,
  copyTimeline: 408 / 173,
} as const;

export const SvgDefs: React.FC = () => (
  <defs>
    <marker id="ep04-arr-ink" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.ink} />
    </marker>
    <marker id="ep04-arr-cobalt" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.cobalt} />
    </marker>
    <marker id="ep04-arr-alu" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.alu} />
    </marker>
    <marker id="ep04-arr-amber" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.amber} />
    </marker>
    <marker id="ep04-arr-red" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
      <path d="M0,0 L9,4.5 L0,9 Z" fill={C.red} />
    </marker>
  </defs>
);

// ── Object 1A: Full-Stage 40x Motherboard Bandwidth Wall (No PPT text block) ─────────────
export const MotherboardBandwidthAndVramView: React.FC<{
  width?: number;
  height?: number;
  mode?: 'direct_starve' | 'isolated_vram';
}> = ({width = 1760, height = 720, mode = 'isolated_vram'}) => (
  <svg width={width} height={height} viewBox="0 0 1760 720">
    <SvgDefs />
    <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
    <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

    {/* Left: Host System DDR */}
    <rect x={44} y={64} width={450} height={592} rx={0} fill={C.cobaltSoft} stroke={C.cobalt} strokeWidth={2.2} />
    <rect x={44} y={64} width={450} height={52} rx={0} fill={C.cobalt} />
    <text x={72} y={98} fill="#FAF9F6" fontFamily={MONO} fontSize={21} fontWeight={700}>
      HOST · 主板内存条 DDR
    </text>

    <rect x={76} y={156} width={386} height={164} rx={0} fill="#FFFFFF" stroke={C.cobalt} strokeWidth={1.8} />
    <text x={269} y={214} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={28} fontWeight={700}>
      h_A[], h_B[], h_C[]
    </text>
    <text x={269} y={266} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={19}>
      0x0000_0000 .. 7FFF_FFFF
    </text>

    <rect x={76} y={360} width={386} height={248} rx={0} fill="#FFFFFF" stroke={C.hairStrong} strokeWidth={1.6} />
    <text x={269} y={418} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={20} fontWeight={700}>
      主板 DDR 本地带宽
    </text>
    <text x={269} y={504} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={54} fontWeight={700}>
      ~100 GB/s
    </text>
    <text x={269} y={564} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={21}>
      归 CPU 内存控制器直接编址
    </text>

    {/* Middle: PCIe 4.0 x16 Narrow Physical Pipe */}
    <rect x={542} y={224} width={316} height={272} rx={0} fill={C.redSoft} stroke={C.red} strokeWidth={2.4} />
    <text x={700} y={276} textAnchor="middle" fill={C.red} fontFamily={MONO} fontSize={21} fontWeight={700}>
      PCIe 4.0 ×16 插槽
    </text>
    {/* Thin red bottleneck bar representing 1/40th width */}
    <rect x={568} y={338} width={264} height={18} rx={0} fill={C.red} />
    <text x={700} y={416} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={40} fontWeight={700}>
      {`${BANDWIDTH_PHYSICS.pcieGen4x16GBps} GB/s`}
    </text>
    <text x={700} y={462} textAnchor="middle" fill={C.red} fontFamily={SANS} fontSize={21} fontWeight={700}>
      比显存窄 40 倍
    </text>

    <line x1={494} y1={347} x2={556} y2={347} stroke={C.ink} strokeWidth={3} markerEnd="url(#ep04-arr-ink)" />
    <line x1={844} y1={347} x2={896} y2={347} stroke={C.ink} strokeWidth={3} markerEnd="url(#ep04-arr-ink)" />

    {/* Right: GPU Package with Ultra-Wide 1,000 GB/s VRAM Bus */}
    <rect x={906} y={64} width={810} height={592} rx={0} fill={C.aluSoft} stroke={C.alu} strokeWidth={2.2} />
    <rect x={906} y={64} width={810} height={52} rx={0} fill={C.alu} />
    <text x={936} y={98} fill="#FAF9F6" fontFamily={MONO} fontSize={21} fontWeight={700}>
      DEVICE · 显卡芯片 + 封装旁高速显存 VRAM
    </text>

    {/* SM Array */}
    <rect x={940} y={156} width={296} height={452} rx={0} fill="#FFFFFF" stroke={mode === 'direct_starve' ? C.red : C.alu} strokeWidth={2.4} />
    <text x={1088} y={214} textAnchor="middle" fill={C.alu} fontFamily={MONO} fontSize={22} fontWeight={700}>
      SM 算术阵列
    </text>
    <text x={1088} y={338} textAnchor="middle" fill={mode === 'direct_starve' ? C.red : C.alu} fontFamily={MONO} fontSize={48} fontWeight={700}>
      {mode === 'direct_starve' ? '2.5% 忙' : '100% 满载'}
    </text>
    <text x={1088} y={412} textAnchor="middle" fill={mode === 'direct_starve' ? C.red : C.ink} fontFamily={SANS} fontSize={24} fontWeight={700}>
      {mode === 'direct_starve' ? '97.5% 算力空等' : '从本地显存满速取数'}
    </text>
    <text x={1088} y={472} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={19}>
      {mode === 'direct_starve' ? '若直读主板 PCIe 内存' : '必须紧贴独立显存'}
    </text>

    {/* Huge 40x Wide Bus */}
    <rect x={1248} y={196} width={116} height={372} rx={0} fill={C.alu} />
    <text x={1306} y={366} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={36} fontWeight={700}>40×</text>
    <text x={1306} y={414} textAnchor="middle" fill="#FAF9F6" fontFamily={SANS} fontSize={21} fontWeight={700}>宽总线</text>

    {/* Device VRAM */}
    <rect x={1376} y={156} width={306} height={452} rx={0} fill="#FFFFFF" stroke={C.alu} strokeWidth={2.2} />
    <text x={1529} y={214} textAnchor="middle" fill={C.alu} fontFamily={MONO} fontSize={22} fontWeight={700}>
      DEVICE VRAM
    </text>
    <text x={1529} y={288} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={26} fontWeight={700}>
      d_A, d_B, d_C
    </text>
    <text x={1529} y={388} textAnchor="middle" fill={C.alu} fontFamily={MONO} fontSize={44} fontWeight={700}>
      1,000 GB/s
    </text>
    <text x={1529} y={462} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={21} fontWeight={600}>
      独立物理地址空间
    </text>
    <text x={1529} y={504} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={19}>
      @ 0x7000_0000
    </text>
  </svg>
);

// ── Object 2: Single-Focus C Stack Frame & Double Pointer &d_A (Clean, Big, Crisp) ───────
export const CStackDoublePointerAndDualHeapView: React.FC<{
  width?: number;
  height?: number;
  step?: StackStep;
}> = ({width = 1760, height = 720, step = 'by_ptr_success'}) => {
  const st = simulateStackAndDualHeap(step);
  const col = step === 'by_value_bug' ? C.red : step === 'by_ptr_success' ? C.alu : C.cobalt;
  const dASlot = st.stackSlots[1];

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
      <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

      {/* Left: CPU main() Stack Frame */}
      <rect x={44} y={44} width={720} height={476} rx={0} fill="#FFFFFF" stroke={C.cobalt} strokeWidth={2.2} />
      <rect x={44} y={44} width={720} height={48} rx={0} fill={C.cobalt} />
      <text x={72} y={76} fill="#FAF9F6" fontFamily={MONO} fontSize={20} fontWeight={700}>
        CPU main() STACK FRAME  //  局部变量栈格子
      </text>

      {/* h_A cell (dimmed context) */}
      <g opacity={0.55}>
        <rect x={76} y={120} width={656} height={138} rx={0} fill={C.faint} stroke={C.cobalt} strokeWidth={1.4} />
        <text x={100} y={158} fill={C.cobalt} fontFamily={MONO} fontSize={19} fontWeight={700}>
          float *h_A   @ 栈地址 0x7FFF_0010
        </text>
        <rect x={100} y={176} width={280} height={60} rx={0} fill="#FFFFFF" stroke={C.cobalt} />
        <text x={240} y={214} textAnchor="middle" fill={C.cobalt} fontFamily={MONO} fontSize={24} fontWeight={700}>
          0x7FF8_A410
        </text>
        <text x={408} y={214} fill={C.inkSec} fontFamily={SANS} fontSize={20}>
          指向主板 DDR
        </text>
      </g>

      {/* d_A cell (primary focus!) */}
      <rect x={76} y={288} width={656} height={198} rx={0} fill={step === 'by_ptr_success' ? C.aluSoft : step === 'by_value_bug' ? C.redSoft : C.paper} stroke={col} strokeWidth={3} />
      <text x={100} y={334} fill={col} fontFamily={MONO} fontSize={22} fontWeight={700}>
        {`float *d_A   @ 栈自身地址 ${dASlot.stackAddr}`}
      </text>
      <rect x={100} y={362} width={332} height={88} rx={0} fill="#FFFFFF" stroke={col} strokeWidth={2.4} />
      <text x={266} y={418} textAnchor="middle" fill={col} fontFamily={MONO} fontSize={32} fontWeight={700}>
        {dASlot.valueHex}
      </text>
      <text x={456} y={400} fill={C.ink} fontFamily={SANS} fontSize={22} fontWeight={700}>
        {step === 'by_ptr_success' ? '已原地写回显存首址' : step === 'by_value_bug' ? '依然为 NULL !' : '初始值为空'}
      </text>
      <text x={456} y={436} fill={C.inkSec} fontFamily={MONO} fontSize={17}>
        {step === 'by_ptr_success' ? '-> 指向 GPU VRAM' : '&d_A = 0x7FFF_0018'}
      </text>

      {/* Arrow between Stack & cudaMalloc */}
      {step === 'by_ptr_success' ? (
        <>
          <line x1={878} y1={376} x2={748} y2={376} stroke={C.alu} strokeWidth={4} markerEnd="url(#ep04-arr-alu)" />
          <rect x={776} y={326} width={104} height={36} rx={0} fill={C.surface} stroke={C.alu} strokeWidth={1.5} />
          <text x={828} y={350} textAnchor="middle" fill={C.alu} fontFamily={MONO} fontSize={17} fontWeight={700}>
            *devPtr
          </text>
        </>
      ) : (
        <line x1={764} y1={376} x2={876} y2={376} stroke={col} strokeWidth={3.5} markerEnd={step === 'by_value_bug' ? 'url(#ep04-arr-red)' : 'url(#ep04-arr-cobalt)'} />
      )}

      {/* Right: cudaMalloc() Execution Box */}
      <rect x={896} y={44} width={820} height={476} rx={0} fill="#FFFFFF" stroke={col} strokeWidth={2.4} />
      <rect x={896} y={44} width={820} height={48} rx={0} fill={col} />
      <text x={924} y={76} fill="#FAF9F6" fontFamily={MONO} fontSize={20} fontWeight={700}>
        {step === 'by_value_bug'
          ? 'ERROR // 按值传入 d_A（仅修改形参副本）'
          : step === 'by_ptr_success'
            ? 'SUCCESS // 传二级指针 &d_A 原地写回显存地址'
            : 'CUDA RUNTIME API // cudaMalloc((void**)&d_A, bytes)'}
      </text>

      {/* Parameter frame */}
      <rect x={932} y={124} width={748} height={176} rx={0} fill={C.paper} stroke={col} strokeWidth={1.8} />
      <text x={960} y={168} fill={C.inkSec} fontFamily={MONO} fontSize={19} fontWeight={700}>
        {step === 'by_value_bug' ? '形参收到的只是值副本：' : '形参收到 d_A 的栈地址：'}
      </text>
      <text x={960} y={216} fill={C.ink} fontFamily={MONO} fontSize={26} fontWeight={700}>
        {step === 'by_value_bug' ? 'float* copy = NULL;' : 'void** devPtr = 0x7FFF_0018;'}
      </text>
      <text x={960} y={268} fill={col} fontFamily={MONO} fontSize={24} fontWeight={700}>
        {step === 'by_value_bug'
          ? 'copy = 0x7000_0000;  // 函数返回即销毁'
          : '*devPtr = 0x7000_0000;  // 写回 main 栈帧'}
      </text>

      {/* Return Register Box */}
      <rect x={932} y={336} width={748} height={150} rx={0} fill={step === 'by_ptr_success' ? C.aluSoft : C.cobaltSoft} stroke={col} strokeWidth={2} />
      <text x={960} y={380} fill={col} fontFamily={MONO} fontSize={19} fontWeight={700}>
        RETURN REGISTER  //  函数返回值专留给错误码
      </text>
      <text x={960} y={438} fill={C.ink} fontFamily={MONO} fontSize={32} fontWeight={700}>
        {`return  ${st.returnValue}`}
      </text>
      <text x={1652} y={438} textAnchor="end" fill={C.inkSec} fontFamily={SANS} fontSize={20} fontWeight={600}>
        仅登记页表 · PCIe 零数据流
      </text>

      {/* Crisp Single Bottom Signature Comparison Bar */}
      <rect x={44} y={554} width={1672} height={124} rx={0} fill={C.termBg} stroke={col} strokeWidth={2} />
      <text x={76} y={604} fill="#93C5FD" fontFamily={MONO} fontSize={22} fontWeight={700}>
        {'C    :  float* h_A = (float*)malloc(bytes);                // 返回值直接给指针'}
      </text>
      <text x={76} y={652} fill="#6EE7B7" fontFamily={MONO} fontSize={22} fontWeight={700}>
        {'CUDA :  cudaError_t err = cudaMalloc((void**)&d_A, bytes); // 返回值报告错误码，地址写回 &d_A'}
      </text>
    </svg>
  );
};

// ── Object 3: Single-Focus CPU 5-Stage Pipeline -> 3 Clean Hardware Endpoints ────────────
export const CpuFiveStageMmioPipelineView: React.FC<{
  width?: number;
  height?: number;
  mode?: Cpu5StageMode;
}> = ({width = 1760, height = 720, mode = 'mmio_doorbell'}) => {
  const st = simulateCpu5StageMmio(mode);
  const activeCol = mode === 'host_ddr' ? C.cobalt : mode === 'mmio_doorbell' ? C.amber : C.red;

  const targets = [
    {
      id: 'HOST_DDR' as const,
      title: '1. 主板 DDR 内存条',
      range: '0x0000_0000 .. 7FFF_FFFF',
      result: '正常读写 h_A / h_B 主机数组',
      col: C.cobalt,
      bg: C.cobaltSoft,
      cx: 312,
      marker: 'url(#ep04-arr-cobalt)',
    },
    {
      id: 'PCIE_MMIO_BAR0' as const,
      title: '2. GPU BAR0 门铃寄存器 (MMIO)',
      range: '0xF000_0000 .. F000_FFFF',
      result: '穿透 PCIe 唤醒显卡，CPU 写完 WB 立刻返回',
      col: C.amber,
      bg: C.amberSoft,
      cx: 880,
      marker: 'url(#ep04-arr-amber)',
    },
    {
      id: 'MMU_PAGE_FAULT' as const,
      title: '3. CPU MMU 缺页拦截',
      range: '0x7000_0000 (仅显存物理地址)',
      result: '未映射进进程页表，直接解引用 *d_A 触发异常',
      col: C.red,
      bg: C.redSoft,
      cx: 1448,
      marker: 'url(#ep04-arr-red)',
    },
  ];

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
      <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

      {/* Top: Huge CPU 5-Stage Pipeline */}
      <rect x={44} y={32} width={1672} height={224} rx={0} fill="#FFFFFF" stroke={C.ink} strokeWidth={2} />
      <rect x={44} y={32} width={1672} height={44} rx={0} fill={C.ink} />
      <text x={72} y={61} fill="#FAF9F6" fontFamily={MONO} fontSize={19} fontWeight={700}>
        {`CPU 5-STAGE PIPELINE  //  当前指令：${st.instruction}`}
      </text>

      {st.stages.map((sg, idx) => {
        const bx = 72 + idx * 328;
        const isMem = sg.stage === 'MEM';
        const isWb = sg.stage === 'WB';
        const col = isMem ? activeCol : isWb && mode === 'illegal_cpu_deref' ? C.red : C.cobalt;
        return (
          <g key={sg.stage}>
            <rect
              x={bx}
              y={100}
              width={290}
              height={132}
              rx={0}
              fill={isMem ? `${activeCol}1A` : C.paper}
              stroke={col}
              strokeWidth={isMem ? 3.2 : 1.6}
            />
            <rect x={bx} y={100} width={290} height={38} rx={0} fill={col} />
            <text x={bx + 145} y={125} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={18} fontWeight={700}>
              {`${idx + 1}. ${sg.stage}`}
            </text>
            <text x={bx + 145} y={192} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={23} fontWeight={700}>
              {sg.value}
            </text>
            {idx < 4 ? (
              <line x1={bx + 290} y1={166} x2={bx + 324} y2={166} stroke={C.ink} strokeWidth={2.6} markerEnd="url(#ep04-arr-ink)" />
            ) : null}
          </g>
        );
      })}

      {/* MEM Stage Tap Wire -> Bus Address Decoder */}
      <line x1={1201} y1={232} x2={1201} y2={306} stroke={activeCol} strokeWidth={3.5} />
      <line x1={1201} y1={306} x2={880} y2={306} stroke={activeCol} strokeWidth={3.5} />
      <line x1={880} y1={306} x2={880} y2={336} stroke={activeCol} strokeWidth={3.5} markerEnd="url(#ep04-arr-ink)" />

      {/* Center Address Decoder Comparator Bar */}
      <rect x={440} y={346} width={880} height={64} rx={0} fill={activeCol} />
      <text x={880} y={386} textAnchor="middle" fill="#FAF9F6" fontFamily={MONO} fontSize={21} fontWeight={700}>
        {`硬件地址区间译码器  //  ADDR = ${st.busAddrHex}  |  DATA = ${st.busDataText}`}
      </text>

      {/* 3 Branch Wires -> 3 Hardware Targets (Strong Single-Focus Dimming) */}
      {targets.map((t) => {
        const hit = st.decoderTarget === t.id;
        return (
          <g key={t.id} opacity={hit ? 1 : 0.22}>
            <path
              d={`M880,410 L880,442 L${t.cx},442 L${t.cx},476`}
              fill="none"
              stroke={t.col}
              strokeWidth={hit ? 4 : 1.8}
              markerEnd={t.marker}
            />
            <rect
              x={t.cx - 268}
              y={488}
              width={536}
              height={200}
              rx={0}
              fill={hit ? t.bg : '#FFFFFF'}
              stroke={t.col}
              strokeWidth={hit ? 3.2 : 1.5}
            />
            <rect x={t.cx - 268} y={488} width={536} height={46} rx={0} fill={t.col} />
            <text x={t.cx} y={518} textAnchor="middle" fill="#FAF9F6" fontFamily={SANS} fontSize={21} fontWeight={700}>
              {t.title}
            </text>
            <text x={t.cx} y={576} textAnchor="middle" fill={t.col} fontFamily={MONO} fontSize={21} fontWeight={700}>
              {t.range}
            </text>
            <text x={t.cx} y={634} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={21} fontWeight={700}>
              {t.result}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ── Object 4A: Full-Stage CPU PIO Stall (Single Focus!) ───────────────────────────────────
export const CpuPioStallView: React.FC<{
  width?: number;
  height?: number;
}> = ({width = 1760, height = 720}) => {
  const res = simulatePioVsDma(16_000_000);

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.red} strokeWidth={2.2} />
      <rect x={0} y={0} width={1760} height={54} rx={0} fill={C.red} />
      <text x={36} y={35} fill="#FAF9F6" fontFamily={MONO} fontSize={21} fontWeight={700}>
        CPU PIO 搬运  //  搬运 64 MB 数组需连续执行 32,000,000 条窄读窄写指令
      </text>

      {/* Left: CPU Locked Loop */}
      <rect x={56} y={116} width={540} height={360} rx={0} fill={C.termBg} stroke={C.red} strokeWidth={2.2} />
      <text x={82} y={168} fill="#FCA5A5" fontFamily={MONO} fontSize={20} fontWeight={700}>
        CPU 5-STAGE LOCKED LOOP
      </text>
      <text x={82} y={244} fill="#FAF9F6" fontFamily={MONO} fontSize={21.5} fontWeight={700}>
        for (k = 0; k &lt; 16,000,000; k++) {'{'}
      </text>
      <text x={82} y={302} fill="#FBBF24" fontFamily={MONO} fontSize={21.5} fontWeight={700}>
        {'  LW  r1, DDR[k];'}
      </text>
      <text x={82} y={356} fill="#F87171" fontFamily={MONO} fontSize={21.5} fontWeight={700}>
        {'  SW  r1, PCIe[k];'}
      </text>
      <text x={82} y={414} fill="#FAF9F6" fontFamily={MONO} fontSize={21.5} fontWeight={700}>
        {'}'}
      </text>

      <line x1={596} y1={296} x2={684} y2={296} stroke={C.red} strokeWidth={4} markerEnd="url(#ep04-arr-red)" />

      {/* Center: Narrow Bus Choke */}
      <rect x={696} y={116} width={500} height={360} rx={0} fill={C.redSoft} stroke={C.red} strokeWidth={2.2} />
      <text x={946} y={176} textAnchor="middle" fill={C.red} fontFamily={MONO} fontSize={22} fontWeight={700}>
        单次仅搬 4 字节 · 无突发合并
      </text>
      <text x={946} y={292} textAnchor="middle" fill={C.ink} fontFamily={MONO} fontSize={50} fontWeight={700}>
        {`${(res.pioCpuInstructions / 1_000_000).toFixed(0)},000,000`}
      </text>
      <text x={946} y={354} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={25} fontWeight={700}>
        条 CPU 访存指令
      </text>
      <text x={946} y={416} textAnchor="middle" fill={C.inkSec} fontFamily={SANS} fontSize={21}>
        控制面与数据面挤在同一条流水线
      </text>

      <line x1={1196} y1={296} x2={1284} y2={296} stroke={C.red} strokeWidth={4} markerEnd="url(#ep04-arr-red)" />

      {/* Right: Pipeline Stalled */}
      <rect x={1296} y={116} width={408} height={360} rx={0} fill="#FFFFFF" stroke={C.red} strokeWidth={2.4} />
      <text x={1500} y={180} textAnchor="middle" fill={C.red} fontFamily={MONO} fontSize={22} fontWeight={700}>
        CPU 可用算力
      </text>
      <text x={1500} y={302} textAnchor="middle" fill={C.red} fontFamily={MONO} fontSize={82} fontWeight={700}>
        0%
      </text>
      <text x={1500} y={388} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={24} fontWeight={700}>
        五级流水线被彻底占死
      </text>

      {/* Bottom single-line takeaway */}
      <rect x={56} y={536} width={1648} height={116} rx={0} fill={C.paper} stroke={C.red} strokeWidth={2} />
      <text x={880} y={604} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={28} fontWeight={700}>
        必须将「发命令（控制面）」与「搬字节（数据面）」拆成两套独立硬件电路
      </text>
    </svg>
  );
};

// ── Object 4B: Full-Stage GPU Autonomous DMA Engine (Single Focus!) ──────────────────────
export const GpuDmaEngineView: React.FC<{
  width?: number;
  height?: number;
  highlightFence?: boolean;
}> = ({width = 1760, height = 720, highlightFence = false}) => (
  <svg width={width} height={height} viewBox="0 0 1760 720">
    <SvgDefs />
    <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.alu} strokeWidth={2.2} />
    <rect x={0} y={0} width={1760} height={54} rx={0} fill={C.alu} />
    <text x={36} y={35} fill="#FAF9F6" fontFamily={MONO} fontSize={21} fontWeight={700}>
      GPU DMA 拷贝引擎  //  CPU 仅写 4 次 MMIO 寄存器即脱身，独立状态机满速搬运 64 MB
    </text>

    {/* Step 1: CPU MMIO 4 Writes */}
    <rect x={44} y={108} width={450} height={440} rx={0} fill={C.cobaltSoft} stroke={C.cobalt} strokeWidth={2.2} />
    <rect x={44} y={108} width={450} height={46} rx={0} fill={C.cobalt} />
    <text x={68} y={138} fill="#FAF9F6" fontFamily={MONO} fontSize={19} fontWeight={700}>
      1. CPU 控制面 (4 条 Store)
    </text>
    {[
      {k: 'DMA_SRC', v: '&h_A (DDR)', col: C.ink},
      {k: 'DMA_DST', v: 'd_A  (VRAM)', col: C.ink},
      {k: 'DMA_LEN', v: '64 MB', col: C.ink},
      {k: 'DMA_BELL', v: '1  (释放 CPU)', col: C.amber},
    ].map((r, i) => (
      <g key={r.k}>
        <rect x={72} y={184 + i * 84} width={394} height={64} rx={0} fill="#FFFFFF" stroke={i === 3 ? C.amber : C.cobalt} strokeWidth={i === 3 ? 2.4 : 1.4} />
        <text x={92} y={224 + i * 84} fill={r.col} fontFamily={MONO} fontSize={20} fontWeight={700}>
          {`${r.k} = ${r.v}`}
        </text>
      </g>
    ))}

    <line x1={494} y1={328} x2={560} y2={328} stroke={C.amber} strokeWidth={4} markerEnd="url(#ep04-arr-amber)" />

    {/* Step 2: Autonomous GPU DMA Copy Engine */}
    <rect x={572} y={108} width={680} height={440} rx={0} fill={C.aluSoft} stroke={C.alu} strokeWidth={2.4} />
    <rect x={572} y={108} width={680} height={46} rx={0} fill={C.alu} />
    <text x={598} y={138} fill="#FAF9F6" fontFamily={MONO} fontSize={19} fontWeight={700}>
      2. GPU DMA COPY ENGINE (硬件突发状态机)
    </text>

    {[
      {title: 'SRC++ 突发读 DDR', desc: '自主递增源地址读取主板内存', col: C.cobalt},
      {title: 'PCIe 最大包猝发', desc: '跑满 25 GB/s，不占用 CPU 流水线', col: C.amber},
      {title: 'DST++ 直写 VRAM', desc: '写入显存，全程不占用下方 SM 算核', col: C.alu},
    ].map((st, i) => (
      <g key={st.title}>
        <rect x={604} y={184 + i * 116} width={616} height={92} rx={0} fill="#FFFFFF" stroke={st.col} strokeWidth={2} />
        <rect x={604} y={184 + i * 116} width={8} height={92} rx={0} fill={st.col} />
        <text x={634} y={222 + i * 116} fill={st.col} fontFamily={MONO} fontSize={22} fontWeight={700}>
          {st.title}
        </text>
        <text x={634} y={258 + i * 116} fill={C.ink} fontFamily={SANS} fontSize={20} fontWeight={600}>
          {st.desc}
        </text>
      </g>
    ))}

    <line x1={1252} y1={328} x2={1316} y2={328} stroke={C.alu} strokeWidth={4} markerEnd="url(#ep04-arr-alu)" />

    {/* Step 3: D2H Fence + cudaFree */}
    <rect x={1328} y={108} width={388} height={440} rx={0} fill={highlightFence ? C.amberSoft : '#FFFFFF'} stroke={highlightFence ? C.amber : C.ink} strokeWidth={highlightFence ? 3 : 2} />
    <rect x={1328} y={108} width={388} height={46} rx={0} fill={highlightFence ? C.amber : C.ink} />
    <text x={1352} y={138} fill="#FAF9F6" fontFamily={MONO} fontSize={19} fontWeight={700}>
      3. Fence 同步 + 回收
    </text>

    <text x={1354} y={214} fill={C.ink} fontFamily={MONO} fontSize={20} fontWeight={700}>
      cudaMemcpy(D2H)
    </text>
    <text x={1354} y={258} fill={C.inkSec} fontFamily={SANS} fontSize={21}>
      等待显卡写入 Fence 标志位
    </text>
    <text x={1354} y={300} fill={C.inkSec} fontFamily={SANS} fontSize={21}>
      DMA 将 d_C 回传主板 h_C
    </text>

    <line x1={1354} y1={346} x2={1690} y2={346} stroke={C.hairStrong} />

    <text x={1354} y={404} fill={C.alu} fontFamily={MONO} fontSize={22} fontWeight={700}>
      cudaFree(d_A/d_B/d_C)
    </text>
    <text x={1354} y={452} fill={C.inkSec} fontFamily={SANS} fontSize={21}>
      释放显存页表，闭环结束
    </text>

    {/* Bottom clean summary strip */}
    <rect x={44} y={584} width={1672} height={92} rx={0} fill={C.paper} stroke={C.alu} strokeWidth={1.8} />
    <text x={880} y={640} textAnchor="middle" fill={C.ink} fontFamily={SANS} fontSize={25} fontWeight={700}>
      CPU 只用 4 条极短 MMIO 指令唤醒引擎，64 MB 数据由 GPU DMA 自主突发搬运
    </text>
  </svg>
);

// ── Object 5A: Full-Stage Crisp 36-Line vecAdd.cu (Separate from Nsight Waveform!) ───────
export const CompleteVecAddCodeView: React.FC<{
  width?: number;
  height?: number;
}> = ({width = 1760, height = 720}) => {
  const steps = [
    {num: '1', label: 'cudaMalloc', desc: '登记显存页表，二级指针写回 d_A/B/C', col: C.cobalt},
    {num: '2', label: 'H2D DMA', desc: '输入 128 MB 突发搬进显存 (5.12 ms)', col: C.amber},
    {num: '3', label: 'Kernel', desc: 'MMIO 门铃启动 62,500 块 (0.192 ms)', col: C.alu},
    {num: '4', label: 'D2H DMA', desc: '等待 Fence 并搬回 64 MB (2.56 ms)', col: C.amber},
    {num: '5', label: 'cudaFree', desc: '释放显存空间，完成全部流程', col: C.muted},
  ];

  const lines = [
    {code: '__global__ void vecAddKernel(float* A, float* B, float* C, int n) {', col: '#6EE7B7'},
    {code: '  int i = blockIdx.x * blockDim.x + threadIdx.x;', col: '#FAF9F6'},
    {code: '  if (i < n) C[i] = A[i] + B[i];', col: '#FAF9F6'},
    {code: '}', col: '#6EE7B7'},
    {code: 'void runVecAdd(float* h_A, float* h_B, float* h_C, int n) {', col: '#93C5FD'},
    {code: '  size_t bytes = n * sizeof(float);  // 64 MB (N = 16,000,000)', col: '#9CA3AF'},
    {code: '  float *d_A, *d_B, *d_C;', col: '#FAF9F6'},
    {code: '  cudaMalloc((void**)&d_A, bytes);   // [1] 分配显存 (d_B/d_C 同理)', col: '#60A5FA'},
    {code: '  cudaMemcpy(d_A, h_A, bytes, HostToDevice); // [2] H2D 搬入', col: '#FBBF24'},
    {code: '  cudaMemcpy(d_B, h_B, bytes, HostToDevice);', col: '#FBBF24'},
    {code: '  int G = (n + 255) / 256;           // G = 62,500 Blocks', col: '#FAF9F6'},
    {code: '  vecAddKernel<<<G, 256>>>(d_A, d_B, d_C, n); // [3] 核函数计算', col: '#34D399'},
    {code: '  cudaMemcpy(h_C, d_C, bytes, DeviceToHost); // [4] Fence + D2H', col: '#FBBF24'},
    {code: '  cudaFree(d_A); cudaFree(d_B); cudaFree(d_C); // [5] 回收显存', col: '#9CA3AF'},
    {code: '}', col: '#93C5FD'},
  ];

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
      <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

      {/* Left: Huge Crisp Code Panel */}
      <rect x={36} y={32} width={1160} height={656} rx={0} fill={C.termBg} stroke={C.ink} strokeWidth={2} />
      <rect x={36} y={32} width={1160} height={44} rx={0} fill="#1F242D" />
      <text x={64} y={60} fill="#93C5FD" fontFamily={MONO} fontSize={18} fontWeight={700}>
        vecAdd.cu  // 完整可编译向量加法全流程（N = 16,000,000 FP32）
      </text>

      {lines.map((row, idx) => (
        <text key={idx} x={64} y={118 + idx * 38} fill={row.col} fontFamily={MONO} fontSize={20.5} fontWeight={idx === 11 ? 700 : 500}>
          {row.code}
        </text>
      ))}

      {/* Right: Clean 5-Step Hardware Action Legend */}
      {steps.map((s, i) => {
        const y = 32 + i * 134;
        return (
          <g key={s.num}>
            <rect x={1228} y={y} width={496} height={118} rx={0} fill="#FFFFFF" stroke={s.col} strokeWidth={2} />
            <rect x={1228} y={y} width={8} height={118} rx={0} fill={s.col} />
            <text x={1256} y={y + 44} fill={s.col} fontFamily={MONO} fontSize={21} fontWeight={700}>
              {`STEP ${s.num}  //  ${s.label}`}
            </text>
            <text x={1256} y={y + 88} fill={C.ink} fontFamily={SANS} fontSize={20} fontWeight={600}>
              {s.desc}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ── Object 5B: Full-Stage Nsight Systems 4-Track Hardware Waveform (1760x720!) ───────────
export const NsightFourTrackWaveformView: React.FC<{
  width?: number;
  height?: number;
  playheadMs?: number;
}> = ({width = 1760, height = 720, playheadMs = 8.1}) => {
  const maxMs = 8.4;
  const txStart = 290;
  const txWidth = 1410;
  const msToX = (ms: number) => txStart + (ms / maxMs) * txWidth;

  const tracks: Array<typeof NSIGHT_TIMELINE_SPEC[number]['track']> = [
    'CPU API',
    'PCIe H2D DMA',
    'GPU SM Compute',
    'PCIe D2H DMA',
  ];

  const colMap = {
    cobalt: C.cobalt,
    amber: C.amber,
    alu: C.alu,
    red: C.red,
  };

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.ink} strokeWidth={2} />
      <rect x={0} y={0} width={1760} height={50} rx={0} fill={C.ink} />
      <text x={36} y={33} fill="#FAF9F6" fontFamily={MONO} fontSize={19} fontWeight={700}>
        {`NSIGHT SYSTEMS 4-TRACK HARDWARE WAVEFORM  //  N = 16M FP32 (${BENCHMARK_SPEC.h2dMs} + ${BENCHMARK_SPEC.kernelComputeMs} + ${BENCHMARK_SPEC.d2hMs} = ${BENCHMARK_SPEC.singleStepTotalMs} ms)`}
      </text>

      {/* Millisecond Ruler */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((ms) => {
        const x = msToX(ms);
        return (
          <g key={ms}>
            <line x1={x} y1={96} x2={x} y2={560} stroke={C.hairStrong} strokeDasharray="4 6" />
            <text x={x} y={84} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={18} fontWeight={700}>
              {`${ms} ms`}
            </text>
          </g>
        );
      })}

      {/* 4 Large Hardware Tracks */}
      {tracks.map((tr, tIdx) => {
        const ty = 110 + tIdx * 112;
        return (
          <g key={tr}>
            <rect x={36} y={ty} width={1688} height={96} rx={0} fill="#FFFFFF" stroke={C.hairStrong} strokeWidth={1.4} />
            <text x={56} y={ty + 56} fill={C.ink} fontFamily={MONO} fontSize={21} fontWeight={700}>
              {tr}
            </text>
            <line x1={txStart - 16} y1={ty} x2={txStart - 16} y2={ty + 96} stroke={C.hairStrong} />

            {NSIGHT_TIMELINE_SPEC.filter((ev) => ev.track === tr).map((ev) => {
              const ex = msToX(ev.startMs);
              const ew = Math.max(10, (ev.durationMs / maxMs) * txWidth);
              const col = colMap[ev.colorKey];
              const clippedW = Math.max(0, Math.min(ew, msToX(playheadMs) - ex));
              const clipId = `ep04-full-ev-clip-${ev.id}`;
              return (
                <g key={ev.id}>
                  <defs>
                    <clipPath id={clipId}>
                      <rect x={ex} y={ty + 20} width={clippedW} height={54} />
                    </clipPath>
                  </defs>
                  <rect x={ex} y={ty + 20} width={ew} height={54} rx={0} fill={`${col}24`} stroke={col} strokeWidth={1.6} />
                  <rect x={ex} y={ty + 20} width={clippedW} height={54} rx={0} fill={col} />
                  {ew > 120 ? (
                    <>
                      <text x={ex + 12} y={ty + 55} fill={col} fontFamily={MONO} fontSize={18} fontWeight={700}>
                        {ev.label}
                      </text>
                      <text
                        x={ex + 12}
                        y={ty + 55}
                        fill="#FAF9F6"
                        fontFamily={MONO}
                        fontSize={18}
                        fontWeight={700}
                        clipPath={`url(#${clipId})`}
                      >
                        {ev.label}
                      </text>
                    </>
                  ) : (
                    <text x={ex + ew + 14} y={ty + 55} fill={col} fontFamily={MONO} fontSize={19} fontWeight={700}>
                      {ev.label}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Playhead Line */}
      <line x1={msToX(Math.min(maxMs, playheadMs))} y1={92} x2={msToX(Math.min(maxMs, playheadMs))} y2={564} stroke={C.red} strokeWidth={3} />

      {/* Bottom Clean Metric Strip */}
      <rect x={36} y={584} width={1688} height={106} rx={0} fill={C.redSoft} stroke={C.red} strokeWidth={2.2} />
      <text x={72} y={630} fill={C.red} fontFamily={MONO} fontSize={23} fontWeight={700}>
        PCIe 搬运总计 7.68 ms (H2D 5.12 + D2H 2.56) = 97.6%
      </text>
      <text x={72} y={670} fill={C.alu} fontFamily={MONO} fontSize={23} fontWeight={700}>
        GPU SM 计算全部 1,600 万元素仅 0.192 ms = 2.4%
      </text>
    </svg>
  );
};

// ── Object 6: Full-Stage Paper-Grade XY Analytical Scaling Plot (No Redundant Footer Box) ──
export const ScientificResidencyPlotView: React.FC<{
  width?: number;
  height?: number;
  maxK?: number;
}> = ({width = 1760, height = 720, maxK = 100}) => {
  const kSamples = [1, 10, 20, 40, 60, 80, 100];
  const plotX = 128;
  const plotY = 108;
  const plotW = 696;
  const plotH = 520;
  const maxMsY = 800;

  const kx = (k: number) => plotX + ((k - 1) / 99) * plotW;
  const my = (ms: number) => plotY + plotH - (ms / maxMsY) * plotH;

  const pingPoints = Array.from({length: 100}, (_, idx) => idx + 1)
    .filter((k) => k <= maxK)
    .map((k) => `${kx(k).toFixed(1)},${my(computeOperatorChainScaling(k).pingPongMs).toFixed(1)}`)
    .join(' ');
  const resPoints = Array.from({length: 100}, (_, idx) => idx + 1)
    .filter((k) => k <= maxK)
    .map((k) => `${kx(k).toFixed(1)},${my(computeOperatorChainScaling(k).residentMs).toFixed(1)}`)
    .join(' ');

  const cPlotX = 1006;
  const cPlotW = 668;
  const ckx = (k: number) => cPlotX + ((k - 1) / 99) * cPlotW;
  const cy = (pct: number) => plotY + plotH - (pct / 100) * plotH;
  const sharePoints = Array.from({length: 100}, (_, idx) => idx + 1)
    .filter((k) => k <= maxK)
    .map((k) => `${ckx(k).toFixed(1)},${cy(computeOperatorChainScaling(k).residentComputePct).toFixed(1)}`)
    .join(' ');

  const k100 = computeOperatorChainScaling(100);

  return (
    <svg width={width} height={height} viewBox="0 0 1760 720">
      <SvgDefs />
      <rect x={0} y={0} width={1760} height={720} rx={0} fill={C.surface} stroke={C.hairStrong} strokeWidth={1.2} />
      <line x1={0} y1={1} x2={1760} y2={1} stroke={C.ink} strokeWidth={2.5} />

      {/* Left Plot: End-to-End Latency ms */}
      <rect x={32} y={32} width={836} height={656} rx={0} fill="#FFFFFF" stroke={C.hairStrong} strokeWidth={1.5} />
      <text x={56} y={76} fill={C.ink} fontFamily={MONO} fontSize={20} fontWeight={700}>
        FIG A. 端到端总耗时 (ms) vs 算子步数 K
      </text>
      {[0, 200, 400, 600, 800].map((v) => (
        <g key={v}>
          <line x1={plotX} y1={my(v)} x2={plotX + plotW} y2={my(v)} stroke={C.hair} strokeDasharray="4 5" />
          <text x={plotX - 14} y={my(v) + 6} textAnchor="end" fill={C.inkSec} fontFamily={MONO} fontSize={17} fontWeight={700}>
            {v}
          </text>
        </g>
      ))}
      {[1, 20, 40, 60, 80, 100].map((k) => (
        <g key={k}>
          <line x1={kx(k)} y1={plotY} x2={kx(k)} y2={plotY + plotH} stroke={C.hair} strokeDasharray="4 5" />
          <text x={kx(k)} y={plotY + plotH + 30} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={17} fontWeight={700}>
            {`K=${k}`}
          </text>
        </g>
      ))}
      <line x1={plotX} y1={plotY} x2={plotX} y2={plotY + plotH} stroke={C.ink} strokeWidth={2.2} />
      <line x1={plotX} y1={plotY + plotH} x2={plotX + plotW} y2={plotY + plotH} stroke={C.ink} strokeWidth={2.2} />

      <polyline points={pingPoints} fill="none" stroke={C.red} strokeWidth={4} />
      <polyline points={resPoints} fill="none" stroke={C.alu} strokeWidth={4} />

      {kSamples
        .filter((k) => k <= maxK)
        .map((k) => {
          const s = computeOperatorChainScaling(k);
          return (
            <g key={k}>
              <circle cx={kx(k)} cy={my(s.pingPongMs)} r={6} fill={C.red} />
              <circle cx={kx(k)} cy={my(s.residentMs)} r={6} fill={C.alu} />
            </g>
          );
        })}

      {/* Legend */}
      <rect x={plotX + 18} y={plotY + 14} width={492} height={90} rx={0} fill={C.paper} stroke={C.hairStrong} strokeWidth={1.4} />
      <line x1={plotX + 36} y1={plotY + 44} x2={plotX + 74} y2={plotY + 44} stroke={C.red} strokeWidth={4} />
      <text x={plotX + 86} y={plotY + 50} fill={C.red} fontFamily={MONO} fontSize={16.5} fontWeight={700}>
        每步拷回: T = 7.872K ms (787.2 ms)
      </text>
      <line x1={plotX + 36} y1={plotY + 80} x2={plotX + 74} y2={plotY + 80} stroke={C.alu} strokeWidth={4} />
      <text x={plotX + 86} y={plotY + 86} fill={C.alu} fontFamily={MONO} fontSize={16.5} fontWeight={700}>
        显存常驻: T = 7.68+0.192K ms (26.88 ms)
      </text>

      {/* Right Plot: Compute Share % vs K */}
      <rect x={896} y={32} width={832} height={656} rx={0} fill="#FFFFFF" stroke={C.hairStrong} strokeWidth={1.5} />
      <text x={922} y={76} fill={C.ink} fontFamily={MONO} fontSize={20} fontWeight={700}>
        FIG B. 有效计算时间占比 (%) vs 常驻步数 K
      </text>

      {[0, 25, 50, 75, 100].map((pct) => (
        <g key={pct}>
          <line x1={cPlotX} y1={cy(pct)} x2={cPlotX + cPlotW} y2={cy(pct)} stroke={C.hair} strokeDasharray="4 5" />
          <text x={cPlotX - 14} y={cy(pct) + 6} textAnchor="end" fill={C.inkSec} fontFamily={MONO} fontSize={17} fontWeight={700}>
            {`${pct}%`}
          </text>
        </g>
      ))}
      {[1, 20, 40, 60, 80, 100].map((k) => (
        <g key={k}>
          <line x1={ckx(k)} y1={plotY} x2={ckx(k)} y2={plotY + plotH} stroke={C.hair} strokeDasharray="4 5" />
          <text x={ckx(k)} y={plotY + plotH + 30} textAnchor="middle" fill={C.inkSec} fontFamily={MONO} fontSize={17} fontWeight={700}>
            {`K=${k}`}
          </text>
        </g>
      ))}
      <line x1={cPlotX} y1={plotY} x2={cPlotX} y2={plotY + plotH} stroke={C.ink} strokeWidth={2.2} />
      <line x1={cPlotX} y1={plotY + plotH} x2={cPlotX + cPlotW} y2={plotY + plotH} stroke={C.ink} strokeWidth={2.2} />

      <polyline points={sharePoints} fill="none" stroke={C.cobalt} strokeWidth={4.5} />

      {maxK >= 40 ? (
        <g>
          <line x1={ckx(40)} y1={plotY} x2={ckx(40)} y2={plotY + plotH} stroke={C.amber} strokeWidth={2.2} strokeDasharray="6 6" />
          <circle cx={ckx(40)} cy={cy(50)} r={8} fill={C.amber} />
          <text x={ckx(40) + 16} y={cy(50) + 28} fill={C.amber} fontFamily={MONO} fontSize={20} fontWeight={700}>
            K = 40 · 有效计算追平 50.0%
          </text>
        </g>
      ) : null}

      {maxK >= 100 ? (
        <g>
          <circle cx={ckx(100)} cy={cy(k100.residentComputePct)} r={8.5} fill={C.alu} />
          <text x={ckx(100) - 6} y={cy(k100.residentComputePct) - 22} textAnchor="end" fill={C.alu} fontFamily={MONO} fontSize={18.5} fontWeight={700}>
            {`K=100 · ${k100.residentComputePct}% 有效计算 (${k100.speedup}×)`}
          </text>
        </g>
      ) : null}
    </svg>
  );
};
