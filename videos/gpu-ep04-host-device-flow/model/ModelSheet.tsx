// Episode 04 对象模型图版（node tools/tv.mjs model gpu-ep04-host-device-flow）
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {defineModelSheet} from '../../../src/core/VideoShell';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {
  C,
  CStackDoublePointerAndDualHeapView,
  CompleteVecAddCodeView,
  CpuFiveStageMmioPipelineView,
  CpuPioStallView,
  EP04_FIG_ASPECTS,
  GpuDmaEngineView,
  MONO,
  MotherboardBandwidthAndVramView,
  NsightFourTrackWaveformView,
  SANS,
  ScientificResidencyPlotView,
} from './objects';
import sourcesJson from './refs/sources.json';

const SOURCES = sourcesJson as FigureSource[];
const FIG_MEM = SOURCES.find((s) => s.id === 'nv-device-mem-spaces')!;
const FIG_COPY = SOURCES.find((s) => s.id === 'nv-copy-kernel-timeline')!;

const Plate: React.FC<{
  index: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}> = ({index, title, subtitle, children}) => (
  <AbsoluteFill
    style={{
      backgroundColor: C.paper,
      fontFamily: SANS,
      padding: '32px 56px',
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    <div style={{borderBottom: `2px solid ${C.ink}`, paddingBottom: 14, marginBottom: 22}}>
      <div style={{fontFamily: MONO, fontSize: 13.5, fontWeight: 700, color: C.cobalt, letterSpacing: '0.08em'}}>
        {`MODEL SHEET · EP04 · PLATE ${index}`}
      </div>
      <div style={{fontSize: 30, fontWeight: 700, color: C.ink, marginTop: 4}}>{title}</div>
      <div style={{fontSize: 16, color: C.inkSec, marginTop: 4}}>{subtitle}</div>
    </div>
    <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
  </AbsoluteFill>
);

const Plate0: React.FC = () => (
  <Plate index="01" title="40 倍物理带宽壁垒（满幅单焦点）" subtitle="主板 DDR 100 GB/s -> PCIe 25 GB/s -> 独立显存 VRAM 1,000 GB/s">
    <MotherboardBandwidthAndVramView width={1760} height={720} mode="isolated_vram" />
  </Plate>
);

const Plate1: React.FC = () => (
  <Plate index="02" title="C 栈帧与二级指针写回 cudaMalloc((void**)&d_A)" subtitle="单焦点放大 main() 栈帧 d_A 格子与 cudaMalloc 写回过程">
    <CStackDoublePointerAndDualHeapView width={1760} height={720} step="by_ptr_success" />
  </Plate>
);

const Plate2: React.FC = () => (
  <Plate index="03" title="CPU 五级流水线与三路物理地址译码" subtitle="单焦点高亮当前激活路径（BAR0 MMIO 门铃），其余路径自动退隐">
    <CpuFiveStageMmioPipelineView width={1760} height={720} mode="mmio_doorbell" />
  </Plate>
);

const Plate3: React.FC = () => (
  <Plate index="04" title="CPU PIO 搬运卡死（单独满幅）" subtitle="32,000,000 次窄读窄写占死五级流水线">
    <CpuPioStallView width={1760} height={720} />
  </Plate>
);

const Plate4: React.FC = () => (
  <Plate index="05" title="GPU DMA 自主拷贝引擎（单独满幅）" subtitle="CPU 仅写 4 次 MMIO 寄存器即脱身，DMA 引擎满速突发搬运 64 MB">
    <GpuDmaEngineView width={1760} height={720} highlightFence={false} />
  </Plate>
);

const Plate5: React.FC = () => (
  <Plate index="06" title="完整 36 行 vecAdd.cu（单独满幅大字号代码）" subtitle="与 Nsight 波形拆分为独立镜头，代码字号放大至 20.5px">
    <CompleteVecAddCodeView width={1760} height={720} />
  </Plate>
);

const Plate6: React.FC = () => (
  <Plate index="07" title="Nsight Systems 四轨真实硬件波形（单独满幅）" subtitle="H2D 5.12 ms + 核函数 0.192 ms + D2H 2.56 ms = 7.872 ms（97.6% 在搬运）">
    <NsightFourTrackWaveformView width={1760} height={720} playheadMs={8.1} />
  </Plate>
);

const Plate7: React.FC = () => (
  <Plate index="08" title="K = 1..100 算子常驻显存标度曲线" subtitle="去掉冗余底部文字栏，双图满幅呈现 K=40 (50%) 与 K=100 (71.4%, 29.3×)">
    <ScientificResidencyPlotView width={1760} height={720} maxK={100} />
  </Plate>
);

const Plate8: React.FC = () => (
  <Plate index="09" title="官方原图：独立显存空间 + 异步重叠时间线" subtitle="正片分别独立满幅呈现，此处集中核验装裱">
    <div style={{width: 1760, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 36}}>
      <FigurePlate
        episodeId="gpu-ep04-host-device-flow"
        source={FIG_MEM}
        width={800}
        height={480}
        imageAspect={EP04_FIG_ASPECTS.memSpaces}
        imgBackground="#FFFFFF"
      />
      <FigurePlate
        episodeId="gpu-ep04-host-device-flow"
        source={FIG_COPY}
        width={920}
        height={420}
        imageAspect={EP04_FIG_ASPECTS.copyTimeline}
        imgBackground="#FFFFFF"
      />
    </div>
  </Plate>
);

export const PLATES = [
  '01-bandwidth-wall',
  '02-c-stack-double-pointer',
  '03-cpu5-mmio-doorbell',
  '04-cpu-pio-stall',
  '05-gpu-dma-engine',
  '06-complete-vecadd-code',
  '07-nsight-waveform',
  '08-residency-scaling-plot',
  '09-official-figures',
];

const ALL = [Plate0, Plate1, Plate2, Plate3, Plate4, Plate5, Plate6, Plate7, Plate8];

const ModelSheet: React.FC<{plate: number}> = ({plate}) => {
  const P = ALL[Math.min(plate, ALL.length - 1)];
  return <P />;
};

export default defineModelSheet('gpu-ep04-host-device-flow', PLATES, ModelSheet);
