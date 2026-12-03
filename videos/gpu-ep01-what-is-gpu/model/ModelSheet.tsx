// Episode 01 对象模型表（ModelSheet）：每张图版调用 ./objects.tsx 中唯一标准画法与官方原图聚光遮罩。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {defineModelSheet} from '../../../src/core/VideoShell';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {
  CpuExecutionView,
  DieAreaBar,
  FIG1_ASPECT,
  FIG1_SPOTLIGHTS,
  HeterogeneousSystemView,
  LatencyHidingPipelineView,
  MONO,
  OBJ_COLORS as C,
  PixelGridView,
  SANS,
  SvgDefs,
  SvgText as T,
  ThroughputTimelineView,
} from './objects';
import sourcesJson from './refs/sources.json';
import {
  CPU_SPEC,
  GPU_SPEC,
  PIPELINE_HORIZON,
  PIXEL_COUNT,
  SERIAL_STEPS,
  TOTAL_AREA_BCE,
  simulateLatencyHiding,
  simulateParallel,
  simulateSerial,
} from './sim';

const SOURCES = sourcesJson as FigureSource[];
const FIG_CUDA_1 = SOURCES.find((s) => s.id === 'nv-cuda-fig1')!;
const W = 1920;

type Tier = 'A' | 'B' | 'C' | 'D';
const TIER: Record<Tier, {name: string; color: string}> = {
  A: {name: '官方文档', color: C.cobalt},
  B: {name: '论文标准', color: C.violet},
  C: {name: '教材 / 课程', color: C.amber},
  D: {name: '示意简化', color: C.muted},
};

const Plate: React.FC<{
  index: string;
  object: string;
  title: string;
  sources: [Tier, string][];
  htmlContent?: React.ReactNode;
  children?: React.ReactNode;
}> = ({index, object, title, sources, htmlContent, children}) => (
  <AbsoluteFill
    style={{
      backgroundColor: '#F3F1EC',
      fontFamily: SANS,
      color: C.ink,
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 56,
        top: 26,
        paddingBottom: 10,
        borderBottom: `1px solid ${C.line}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
        <span style={{width: 8, height: 8, backgroundColor: C.cobalt, display: 'inline-block'}} />
        <span style={{fontFamily: MONO, fontSize: 13.5, fontWeight: 700, color: C.ink, letterSpacing: '0.08em'}}>
          {`PLATE ${index}`}
        </span>
        <span style={{fontFamily: MONO, fontSize: 13.5, fontWeight: 700, color: C.cobalt, letterSpacing: '0.08em'}}>
          {`// ${object}`}
        </span>
      </div>
      <div style={{fontSize: 30, fontWeight: 700, letterSpacing: '-0.025em'}}>{title}</div>
    </div>
    {htmlContent}
    {children ? (
      <svg
        width={W}
        height={1080}
        viewBox={`0 0 ${W} 1080`}
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
      >
        <SvgDefs />
        {children}
      </svg>
    ) : null}
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 56,
        bottom: 24,
        paddingTop: 10,
        borderTop: `1px solid ${C.hair}`,
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px 26px',
        fontSize: 14,
        color: C.ink2,
      }}
    >
      {sources.map(([t, s]) => (
        <span key={s} style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 11,
              fontWeight: 700,
              color: '#FAF9F6',
              background: TIER[t].color,
              borderRadius: 0,
              padding: '2px 6px',
            }}
          >
            {t} {TIER[t].name}
          </span>
          {s}
        </span>
      ))}
    </div>
  </AbsoluteFill>
);

// ── 图版 00：全集角色表 ──────────────────────────────────────────────────
const CAST: [string, string, string, string][] = [
  ['01', '两类计算负载', '5 条 C 指令单核数据通路与 16×16 艺术肖像照片逐像素色彩替换', 'CpuExecutionView + PixelGridView'],
  ['02', '官方硅片原图聚光', '直接采用 NVIDIA CUDA Guide Fig.1 原图，以阴影遮罩标定控制/缓存/ALU 面积对比', 'FigurePlate + FIG1_SPOTLIGHTS + DieAreaBar'],
  ['03', '等面积 BCE 推演', 'Hill & Marty (2008) 64 BCE + Pollack 定律：串行 5 vs 20 拍（CPU 4×）；并行 64 vs 16 拍（GPU 4×）', 'ThroughputTimelineView'],
  ['04', '多线程延迟隐藏', '1 组线程运行利用率 20%；5 组常驻片上寄存器单拍切换利用率 100%', 'LatencyHidingPipelineView'],
  ['05', '异构系统协同', '主机端 CPU 与设备端 GPU 通过 PCIe/NVLink 互连协同分工', 'HeterogeneousSystemView'],
];

const Plate0 = () => (
  <Plate
    index="00"
    object="CAST · 第一集确定硬件对象"
    title="任务结构、官方硅片原图、等面积 BCE 推演与硬件多线程"
    sources={[
      ['A', 'NVIDIA CUDA C++ Programming Guide Ch.1 (refs/nvidia-cuda-guide-fig1-cpu-vs-gpu.png)'],
      ['B', 'Hill & Marty (IEEE Computer, 2008): Amdahl’s Law in the Multicore Era (64 BCE + Pollack’s Rule)'],
    ]}
  >
    {CAST.map(([n, name, what, look], i) => {
      const y = 216 + i * 150;
      return (
        <g key={n}>
          <T x={56} y={y} s={34} w={700} c={C.cobalt} m>
            {n}
          </T>
          <T x={132} y={y} s={28} w={700}>
            {name}
          </T>
          <T x={470} y={y - 6} s={21} w={500}>
            {what}
          </T>
          <T x={470} y={y + 28} s={15.5} c={C.ink2} m>
            {`COMPONENT // ${look}`}
          </T>
          {i < CAST.length - 1 && <line x1={56} x2={1864} y1={y + 68} y2={y + 68} stroke={C.hair} />}
        </g>
      );
    })}
  </Plate>
);

// ── 图版 01：对象 ① 两类典型计算任务 ─────────────────────────────────────
const Plate1 = () => (
  <Plate
    index="01"
    object="WORKLOAD · C 代码单核数据通路与 16×16 艺术像素照片"
    title="串行依赖链逐行推进；256 像素黑白肖像逐像素独立替换为彩色"
    sources={[
      ['C', 'Hennessy & Patterson《计算机组成与设计》Ch.4 · CS:APP Ch.4 单核数据通路'],
      ['C', 'PMPP Ch.1：控制与数据依赖密集型任务 vs 大规模数据并行像素替换'],
    ]}
  >
    <CpuExecutionView x={56} y={142} scale={1.17} stepIndex={2} />
    <T x={56} y={708} s={18.5} w={700} c={C.alu}>
      并行负载对照：黑白艺术肖像逐像素替换为彩色肖像（out[i] = color_lut[i]，256 像素互不依赖）
    </T>
    <PixelGridView x={64} y={732} cellW={16} cellH={16} gap={0.8} completedCount={128} showFrameLabel={false} />
    <PixelGridView x={364} y={732} cellW={16} cellH={16} gap={0.8} completedCount={256} showFrameLabel={false} />
    <T x={680} y={818} s={19} c={C.ink2}>
      数据依赖（R1→ALU→R2）与条件跳转（ALU→MUX→PC）将串行并发度锁定为 1。
    </T>
    <T x={680} y={856} s={19} c={C.ink2}>
      左侧艺术肖像照片的 256 个像素彼此独立，所有核心可按编号同时写入目标色彩。
    </T>
  </Plate>
);

// ── 图版 02：官方 NVIDIA CUDA Guide Fig. 1 原图 + 阴影聚光遮罩 ─────────────
const Plate2 = () => (
  <Plate
    index="02"
    object="PRIMARY FIGURE · NVIDIA 原图阴影聚光标注"
    title="官方原图直接对照：压暗非重点区域，直观展示控制逻辑与 ALU 面积差"
    sources={[
      ['A', 'NVIDIA CUDA C++ Programming Guide Ch.1 Fig.1（1612×796 高清原图 + 精确阴影遮罩）'],
      ['C', '面积占比条直接按原图像素统计：CPU 35/16/49%，GPU 81/2/17%'],
    ]}
    htmlContent={
      <div
        style={{
          position: 'absolute',
          left: 56,
          right: 56,
          top: 124,
          display: 'flex',
          gap: 28,
        }}
      >
        <FigurePlate
          episodeId="gpu-ep01-what-is-gpu"
          source={FIG_CUDA_1}
          width={890}
          height={640}
          imageAspect={FIG1_ASPECT}
          imgBackground="#FFFFFF"
          spotlights={FIG1_SPOTLIGHTS.cpuControl}
          dimOpacity={0.74}
          caption="CPU 侧聚光：四个独立控制逻辑单元（Control）与下方 L2/L3 缓存占据大片硅片"
        />
        <FigurePlate
          episodeId="gpu-ep01-what-is-gpu"
          source={FIG_CUDA_1}
          width={890}
          height={640}
          imageAspect={FIG1_ASPECT}
          imgBackground="#FFFFFF"
          spotlights={FIG1_SPOTLIGHTS.gpuAlu}
          dimOpacity={0.74}
          caption="GPU 侧聚光：左侧控制列极窄，81% 片上面积铺满并行 ALU 阵列"
        />
      </div>
    }
  >
    <DieAreaBar spec={CPU_SPEC} x={56} y={918} width={890} height={30} />
    <DieAreaBar spec={GPU_SPEC} x={974} y={918} width={890} height={30} />
  </Plate>
);

// ── 图版 03：对象 ④ 等面积 64 BCE 理论推演 ────────────────────────────────
const Plate3 = () => {
  const sCpu = simulateSerial(CPU_SPEC);
  const sGpu = simulateSerial(GPU_SPEC);
  const pCpu = simulateParallel(CPU_SPEC);
  const pGpu = simulateParallel(GPU_SPEC);
  return (
    <Plate
      index="03"
      object="ISO-AREA ANALYSIS · HILL & MARTY (2008) 64 BCE"
      title="同面积 64 BCE + Pollack 定律：串行 CPU 快 4 倍，并行 GPU 快 4 倍"
      sources={[
        ['B', `Hill & Marty (IEEE Computer, 2008) 等面积预算 N = ${TOTAL_AREA_BCE} BCE；Pollack 定律 perf(r) = √r`],
        ['C', 'CPU：4 核 × 16 BCE（单核 4× 速度，1 拍/步）；GPU：64 核 × 1 BCE（单核 1× 速度，4 拍/步）'],
      ]}
    >
      <T x={56} y={164} s={21} w={700} c={C.cobalt}>
        {`算例 1：${SERIAL_STEPS} 条 C 指令串行轨迹 — CPU ${sCpu.totalCycles} 拍完成，GPU ${sGpu.totalCycles} 拍完成（CPU 速度为 √16 = 4×）`}
      </T>
      <ThroughputTimelineView mode="serial" x={56} y={188} width={1808} currentCycle={sGpu.totalCycles} />

      <line x1={56} y1={526} x2={1864} y2={526} stroke={C.line} strokeWidth={1.2} />

      <T x={56} y={576} s={21} w={700} c={C.alu}>
        {`算例 2：${PIXEL_COUNT} 像素艺术肖像替换 — CPU ${pCpu.totalCycles} 拍完成，GPU ${pGpu.totalCycles} 拍完成（GPU 速度为 64/16 = 4×）`}
      </T>
      <ThroughputTimelineView mode="parallel" x={56} y={600} width={1808} currentCycle={pCpu.totalCycles} />
    </Plate>
  );
};

// ── 图版 04：对象 ⑤ 硬件多线程隐藏延迟（20% vs 100%） ──────────────────────
const Plate4 = () => {
  const s1 = simulateLatencyHiding(1, PIPELINE_HORIZON);
  const s5 = simulateLatencyHiding(5, PIPELINE_HORIZON);
  return (
    <Plate
      index="04"
      object="LATENCY HIDING · 片上寄存器常驻多线程轮转"
      title="单组线程 ALU 利用率 20%；5 组常驻寄存器轮转达到 100% 满载"
      sources={[
        ['C', 'Stanford CS149 & PMPP Ch.1：大规模硬件多线程隐藏 DRAM 访问延迟'],
        ['D', `显存等待 4 拍 + ALU 计算 1 拍：1 组利用率 ${Math.round(s1.utilization * 100)}%，5 组常驻利用率 ${Math.round(s5.utilization * 100)}%`],
      ]}
    >
      <T x={56} y={164} s={20} w={700} c={C.red}>
        1 组线程运行：每执行 1 拍停顿 4 拍等待显存返回（15 拍忙碌 3 拍，利用率 20%）
      </T>
      <LatencyHidingPipelineView groupCount={1} x={56} y={176} width={1808} />

      <T x={56} y={480} s={20} w={700} c={C.alu}>
        5 组线程常驻片上寄存器堆：单周期零开销切换就绪组（15 拍忙碌 15 拍，利用率 100%）
      </T>
      <LatencyHidingPipelineView groupCount={5} x={56} y={492} width={1808} />
    </Plate>
  );
};

// ── 图版 05：异构协作全景 ─────────────────────────────────────────────────
const Plate5 = () => (
  <Plate
    index="05"
    object="HETEROGENEOUS SYSTEM · 主机与设备协同架构"
    title="CPU 与 GPU 异构协同：主机负责串行控制调度，设备执行大规模并行计算"
    sources={[
      ['A', 'NVIDIA CUDA Programming Guide Ch.1：Heterogeneous Programming (Host + Device)'],
      ['C', 'PMPP Ch.1：串行分支代码在 CPU 执行，数据并行核函数派发至 GPU 执行'],
    ]}
  >
    <HeterogeneousSystemView x={76} y={180} width={1768} height={740} />
  </Plate>
);

export const PLATES = [
  '00-cast',
  '01-workloads',
  '02-die-partition',
  '03-iso-area-bce',
  '04-latency-hiding',
  '05-heterogeneous',
];
const ALL = [Plate0, Plate1, Plate2, Plate3, Plate4, Plate5];

const ModelSheet: React.FC<{plate: number}> = ({plate}) => {
  const P = ALL[Math.min(plate, ALL.length - 1)];
  return <P />;
};

export default defineModelSheet('gpu-ep01-what-is-gpu', PLATES, ModelSheet);
