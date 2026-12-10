// Model Inspection Sheet for Episode 02 (`node tools/tv.mjs model gpu-ep02-gpu-evolution-map`)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {defineModelSheet} from '../../../src/core/VideoShell';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {
  C,
  GpgpuToCudaMatrixView,
  LoadBalanceSimView,
  MONO,
  MatrixAccelCompareView,
  RenderingPipelineDemoView,
  SANS,
  ThreeFormFactorsMatrixView,
} from './objects';
import sourcesJson from './refs/sources.json';
import {
  AD102_FULL_ASPECT,
  AD102_SPOTLIGHTS,
  ADA_SM_ASPECT,
  SM_SPOTLIGHTS,
} from './sim';

const SOURCES = sourcesJson as FigureSource[];
const FIG_AD102 = SOURCES.find((s) => s.id === 'nv-ada-ad102-full')!;
const FIG_SM = SOURCES.find((s) => s.id === 'nv-ada-sm')!;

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
      <div style={{fontFamily: MONO, fontSize: 13.5, fontWeight: 700, color: C.blue, letterSpacing: '0.08em'}}>
        {`MODEL SHEET · PLATE ${index}`}
      </div>
      <div style={{fontSize: 30, fontWeight: 700, color: C.ink, marginTop: 4}}>{title}</div>
      <div style={{fontSize: 16, color: C.inkSec, marginTop: 4}}>{subtitle}</div>
    </div>
    <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
  </AbsoluteFill>
);

const Plate0: React.FC = () => (
  <Plate
    index="01"
    title="真实 3D 渲染三步动态演示（固定功能管线）"
    subtitle="真实 3D 二十面体投影 + 28×28 离散光栅化 + 固定漫反射光照"
  >
    <RenderingPipelineDemoView
      width={1760}
      angleY={0.52}
      shaderMode="fixed"
      vertexWaveAmp={0}
      activeStep={-1}
      hardwareStage="fixed"
    />
  </Plate>
);

const Plate1: React.FC = () => (
  <Plate
    index="02"
    title="真实 3D 渲染三步动态演示（可编程着色器）"
    subtitle="顶点着色器波形形变 + 像素着色器自定义金属高光与边缘光 + 分离硬件隔离墙"
  >
    <RenderingPipelineDemoView
      width={1760}
      angleY={0.78}
      shaderMode="programmable"
      vertexWaveAmp={0.14}
      wavePhase={1.4}
      activeStep={-1}
      hardwareStage="split"
    />
  </Plate>
);

const Plate2: React.FC = () => (
  <Plate
    index="03"
    title="真实画面特征联动 + 32 核等算力负载失衡"
    subtitle="高几何密集网格：分离式 30 拍（利用率 33.3%）vs 统一式 10 拍（100% · 3.0×）"
  >
    <LoadBalanceSimView workloadId="geometry_heavy" cycle={18} width={1760} focusArch="both" />
  </Plate>
);

const Plate3: React.FC = () => (
  <Plate
    index="04"
    title="真实矩阵乘法图示：早期借壳图形接口 vs CUDA 原生通用计算 + 2010 定型"
    subtitle="4×4 浮点矩阵编码为图像纹理 vs 直接线性内存操作，并呈现 2010 年补齐的三项核心能力"
  >
    <GpgpuToCudaMatrixView width={1760} activeLane="both" showMaturityPillars={true} />
  </Plate>
);

const Plate4: React.FC = () => (
  <Plate
    index="05"
    title="AD102 官方全芯片原图三大宏观区域阴影聚光"
    subtitle="直接基于 NVIDIA Ada 白皮书原图识别主机调度、通用计算阵列与中央缓存显存接口"
  >
    <FigurePlate
      episodeId="gpu-ep02-gpu-evolution-map"
      source={FIG_AD102}
      width={1760}
      height={760}
      imageAspect={AD102_FULL_ASPECT}
      dimOpacity={0.68}
      spotlights={AD102_SPOTLIGHTS.overview}
    />
  </Plate>
);

const Plate5: React.FC = () => (
  <Plate
    index="06"
    title="单块 SM 官方原图 + 通用核心与 AI 矩阵计算单元图示"
    subtitle="左：NVIDIA Ada SM 官方架构原图聚光 · 右：标量逐元素计算 vs Tensor Core 整块矩阵乘加"
  >
    <div style={{width: 1780, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 28}}>
      <FigurePlate
        episodeId="gpu-ep02-gpu-evolution-map"
        source={FIG_SM}
        width={800}
        height={770}
        imageAspect={ADA_SM_ASPECT}
        dimOpacity={0.68}
        spotlights={SM_SPOTLIGHTS.generalAndTensor}
      />
      <MatrixAccelCompareView width={940} highlightStep={1} focusMode="both" />
    </div>
  </Plate>
);

const Plate6: React.FC = () => (
  <Plate
    index="07"
    title="桌面、数据中心与移动端三种 GPU 架构取舍矩阵"
    subtitle="同一套并行计算骨架在不同场景下围绕三维图形、AI 矩阵算力与片上 Tile SRAM 的电路取舍"
  >
    <ThreeFormFactorsMatrixView width={1808} activePlat={-1} />
  </Plate>
);

export const PLATES = [
  '01-3d-pipeline-fixed',
  '02-3d-pipeline-programmable',
  '03-load-balance-geo',
  '04-gpgpu-vs-cuda-matrix',
  '05-ad102-overview',
  '06-sm-and-matrix-accel',
  '07-three-form-factors',
];

const ALL = [Plate0, Plate1, Plate2, Plate3, Plate4, Plate5, Plate6];

const ModelSheet: React.FC<{plate: number}> = ({plate}) => {
  const P = ALL[Math.min(plate, ALL.length - 1)];
  return <P />;
};

export default defineModelSheet('gpu-ep02-gpu-evolution-map', PLATES, ModelSheet);
