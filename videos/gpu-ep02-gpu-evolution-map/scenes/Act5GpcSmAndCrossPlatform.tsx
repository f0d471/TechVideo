import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {C, MONO, MatrixAccelCompareView, SANS, ThreeFormFactorsMatrixView} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';
import {
  ADA_SM_ASPECT,
  SM_SPOTLIGHTS,
  SpotlightRect,
} from '../model/sim';

const SOURCES = sourcesJson as FigureSource[];
const FIG_SM = SOURCES.find((s) => s.id === 'nv-ada-sm')!;

export const Act5GpcSmAndCrossPlatform: React.FC = () => {
  const {f, fps, at, progress} = useTimeline();

  // Beat 5: Single SM Official Diagram (left) + Scalar vs AI Matrix Accelerator Diagram (right)
  let smSpots: SpotlightRect[] | undefined = SM_SPOTLIGHTS.generalAndTensor;
  let smDim = 0.68;
  let focusMode: 'both' | 'scalar' | 'tensor' = 'both';
  let smTitle = '放大单个流式多处理器 SM：通用并行核心与专用加速电路共存';
  let smSub = '左：NVIDIA Ada 单个 SM 官方架构原图 · 右：通用标量核心与 AI 矩阵单元（Tensor Core）计算对比';

  const seg5Elapsed = Math.max(0, (f - at('seg5_sm_and_matrix')) / fps);
  const matStep = Math.floor(seg5Elapsed * 1.4) % 4;

  if (f >= at('sm_bottom')) {
    smSpots = SM_SPOTLIGHTS.localMemAndGraphics;
    smDim = 0.72;
    focusMode = 'both';
    smTitle = 'SM 下半区：片上高速存储紧邻纹理采样与光线求交专用图形电路';
    smSub = '灵活多变的逻辑交给通用并行核心，高度规整且高频重复的矩阵与图形运算交给专用电路';
  } else if (f >= at('mat_tensor')) {
    smSpots = SM_SPOTLIGHTS.generalAndTensor;
    smDim = 0.68;
    focusMode = 'tensor';
    smTitle = 'AI 矩阵单元 Tensor Core：单指令 4×4 乘加';
    smSub = '神经网络训练与推理绝大部分算力集中在密集矩阵乘法，专用矩阵硬件可将能效提升一个数量级';
  } else if (f >= at('mat_scalar')) {
    smSpots = SM_SPOTLIGHTS.generalAndTensor;
    smDim = 0.68;
    focusMode = 'scalar';
    smTitle = '通用标量核心：逐标量乘加并支持条件分支';
    smSub = '既可执行图形着色与科学仿真，也可处理不规则逻辑，与专用矩阵单元协同工作';
  } else if (f >= at('sm_top')) {
    smSpots = SM_SPOTLIGHTS.generalAndTensor;
    smDim = 0.68;
    focusMode = 'both';
  } else {
    smSpots = undefined;
    smDim = 0;
    focusMode = 'both';
  }

  // Beat 6: Three Form Factors Architectural Block & Spec Matrix
  let activePlat: -1 | 0 | 1 | 2 = -1;
  if (f >= at('next_ep')) {
    activePlat = -1;
  } else if (f >= at('plat_mobile')) {
    activePlat = 2;
  } else if (f >= at('plat_dc')) {
    activePlat = 1;
  } else if (f >= at('plat_desktop')) {
    activePlat = 0;
  }

  const nextProg = progress('next_ep', fps * 0.9);

  return (
    <>
      {/* Beat 5: Single SM Official Diagram + Real Matrix Computation Comparison */}
      <StageBeat from="seg5_sm_and_matrix" to="seg6_three_platforms">
        <HeroHeading
          kicker="05 / GENERAL + SPECIALIZED · 单块 SM 官方原图与 AI 矩阵加速原理"
          title={smTitle}
          subtitle={smSub}
        />
        <div style={{width: 1808, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 28}}>
          <FigurePlate
            episodeId="gpu-ep02-gpu-evolution-map"
            source={FIG_SM}
            width={820}
            height={775}
            imageAspect={ADA_SM_ASPECT}
            dimOpacity={smDim}
            spotlights={smSpots}
          />
          <MatrixAccelCompareView width={950} highlightStep={matStep} focusMode={focusMode} />
        </div>
      </StageBeat>

      {/* Beat 6: Architectural Block & Quantitative Spec Matrix — Desktop AD102 vs Datacenter H100 vs Mobile SoC */}
      <StageBeat from="seg6_three_platforms">
        <HeroHeading
          kicker="06 / THREE GPU FORM FACTORS · 同一套并行骨架的三种硬件形态"
          title="桌面、数据中心与移动端三种 GPU 架构取舍"
          subtitle="三类产品共享大规模并行计算骨架，分别围绕三维渲染、人工智能算力与移动功耗增减对应电路"
        />

        <ThreeFormFactorsMatrixView width={1808} activePlat={activePlat} />

        {/* Episode 03 architectural footer strip */}
        <div
          style={{
            width: 1808,
            marginTop: 18,
            padding: '13px 22px',
            borderRadius: 0,
            background: '#FAF9F6',
            border: `1px solid ${C.hairStrong}`,
            borderLeft: `4px solid ${C.ink}`,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            opacity: 0.28 + 0.72 * nextProg,
          }}
        >
          <span
            style={{
              fontFamily: MONO,
              fontSize: 13.5,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#FAF9F6',
              background: C.ink,
              padding: '5px 12px',
              borderRadius: 0,
            }}
          >
            NEXT // EPISODE 03
          </span>
          <span style={{fontFamily: SANS, fontSize: 20, fontWeight: 600, color: C.ink}}>
            从 C++ 到第一段 CUDA 程序：编译分流、核函数与线程坐标
          </span>
        </div>
      </StageBeat>
    </>
  );
};
