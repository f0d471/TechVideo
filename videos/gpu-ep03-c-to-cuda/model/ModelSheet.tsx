// Episode 03 对象模型图版（node tools/tv.mjs model gpu-ep03-c-to-cuda）
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {defineModelSheet} from '../../../src/core/VideoShell';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {
  C,
  CppAnchorCodeView,
  CpuForLoopView,
  DualDecoderWallView,
  EP03_FIG_ASPECTS,
  GpuSpaceUnrollView,
  HelloKernelCodeView,
  HelloSyncSingleCaseView,
  IllegalAddressCliffhangerView,
  MONO,
  MultiBlockRulerAndMaskView,
  NvccDualBranchDiagram,
  PtxSassWireInspectionView,
  QualifierRoutingView,
  SANS,
} from './objects';
import sourcesJson from './refs/sources.json';

const SOURCES = sourcesJson as FigureSource[];
const FIG_NVCC = SOURCES.find((s) => s.id === 'nvcc-compilation-flow')!;
const FIG_GRID = SOURCES.find((s) => s.id === 'nv-grid-of-blocks')!;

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
        {`MODEL SHEET · EP03 · PLATE ${index}`}
      </div>
      <div style={{fontSize: 30, fontWeight: 700, color: C.ink, marginTop: 4}}>{title}</div>
      <div style={{fontSize: 16, color: C.inkSec, marginTop: 4}}>{subtitle}</div>
    </div>
    <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
  </AbsoluteFill>
);

const Plate0: React.FC = () => (
  <Plate index="01" title="标准 C++ 起点：hello.cpp" subtitle="单焦点超大字号代码，仅在 CPU 上编译运行">
    <CppAnchorCodeView width={1760} height={720} />
  </Plate>
);

const Plate1: React.FC = () => (
  <Plate index="02" title="CPU 与 GPU 指令译码器硬件壁垒" subtitle="单焦点双流水线：x86 译码电路与 SASS 译码电路互不兼容">
    <DualDecoderWallView width={1760} height={720} />
  </Plate>
);

const Plate2: React.FC = () => (
  <Plate index="03" title="三重函数修饰符路由与 nvcc 双路编译" subtitle="__host__ / __global__ / __device__ 标记指定目标芯片">
    <QualifierRoutingView width={1760} height={720} activeQualIdx={1} />
  </Plate>
);

const Plate3: React.FC = () => (
  <Plate index="04" title="nvcc 官方编译轨迹与矢量双路分流" subtitle="左：官方原图 · 右：精简矢量双分支（Host x86 + Device PTX/SASS）">
    <div style={{width: 1760, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 32}}>
      <FigurePlate
        episodeId="gpu-ep03-c-to-cuda"
        source={FIG_NVCC}
        width={760}
        height={660}
        imageAspect={EP03_FIG_ASPECTS.nvccFlow}
        imgBackground="#FFFFFF"
      />
      <NvccDualBranchDiagram width={960} height={660} />
    </div>
  </Plate>
);

const Plate4: React.FC = () => (
  <Plate index="05" title="最小核函数代码与同步屏障（单实验满幅）" subtitle="每次只聚焦一个实验，彻底消除双实验上下压扁">
    <HelloSyncSingleCaseView width={1760} height={720} mode="with_sync" cursorTick={8} />
  </Plate>
);

const Plate5: React.FC = () => (
  <Plate index="06" title="CPU for 循环时间域 vs GPU 8 通道空间展开" subtitle="正片拆为 3A 与 3B 两镜各自满幅展示，此处展示 GPU 8 条超宽通道">
    <GpuSpaceUnrollView width={1760} height={720} highlightSrTid={true} />
  </Plate>
);

const Plate6: React.FC = () => (
  <Plate index="07" title="多块坐标标尺与硬件写使能谓词门" subtitle="N=10, B=4 -> 3 块 12 线程，越界通道 10/11 写使能 WE=0">
    <MultiBlockRulerAndMaskView width={1760} height={720} inspectIndex={10} />
  </Plate>
);

const Plate7: React.FC = () => (
  <Plate index="08" title="真实 cuobjdump PTX / SASS 反汇编单行聚焦" subtitle="当前讲到哪一行只高亮该行，其余行自动退隐">
    <PtxSassWireInspectionView width={1760} height={720} activeRow={2} />
  </Plate>
);

const Plate8: React.FC = () => (
  <Plate index="09" title="malloc 指针报错 700 与物理显存隔离" subtitle="去掉预告 PPT 列表，只保留代码报错与主机/显存物理隔离图">
    <IllegalAddressCliffhangerView width={1760} height={720} showError={true} />
  </Plate>
);

const Plate9: React.FC = () => (
  <Plate index="10" title="最小核函数代码与 CPU 时间域（辅助验证版）" subtitle="核函数代码与官方 Grid 原图检验">
    <div style={{width: 1760, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 28}}>
      <div style={{transform: 'scale(0.56)', transformOrigin: 'left center', width: 985, height: 403}}>
        <HelloKernelCodeView width={1760} height={720} />
      </div>
      <FigurePlate
        episodeId="gpu-ep03-c-to-cuda"
        source={FIG_GRID}
        width={740}
        height={420}
        imageAspect={EP03_FIG_ASPECTS.gridOfBlocks}
        imgBackground="#FFFFFF"
      />
    </div>
  </Plate>
);

export const PLATES = [
  '01-cpp-anchor',
  '02-decoder-wall',
  '03-qualifier-routing',
  '04-nvcc-split',
  '05-sync-single-case',
  '06-gpu-space-unroll',
  '07-multiblock-we',
  '08-ptx-sass-focus',
  '09-illegal-address',
  '10-kernel-and-grid',
];

const ALL = [Plate0, Plate1, Plate2, Plate3, Plate4, Plate5, Plate6, Plate7, Plate8, Plate9];

const ModelSheet: React.FC<{plate: number}> = ({plate}) => {
  const P = ALL[Math.min(plate, ALL.length - 1)];
  return <P />;
};

export default defineModelSheet('gpu-ep03-c-to-cuda', PLATES, ModelSheet);
