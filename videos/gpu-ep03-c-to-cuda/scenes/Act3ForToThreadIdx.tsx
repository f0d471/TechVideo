import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {CpuForLoopView, GpuSpaceUnrollView} from '../model/objects';

export const Act3ForToThreadIdx: React.FC = () => {
  const {f, at, fps, progress} = useTimeline();

  const cpuSpan = Math.max(fps * 3, at('gpu_space_unroll') - at('cpu_time_loop'));
  const cpuStep = Math.min(7, Math.floor(progress('cpu_time_loop', cpuSpan * 0.9) * 8));
  const highlightSr = f >= at('gpu_sr_tid');

  return (
    <>
      {/* Beat 3A: Single-Focus CPU Time-Domain For-Loop */}
      <StageBeat from="seg3_for_to_threadidx" to="gpu_space_unroll">
        <HeroHeading
          kicker="03 / CPU TIME-DOMAIN · 标准 C++ 循环写法"
          title="CPU 向量加法：1 套加法器在时间轴上顺序跑 8 拍"
          subtitle="循环变量 i 从 0 递增到 7，逐个计算 C[i] = A[i] + B[i]"
        />
        <CpuForLoopView width={1808} height={740} cpuStep={cpuStep} />
      </StageBeat>

      {/* Beat 3B: Single-Focus GPU Space-Domain 8-Lane Unroll */}
      <StageBeat from="gpu_space_unroll" to="seg4_multiblock_and_bounds">
        <HeroHeading
          kicker="03 / GPU SPACE-DOMAIN · 删掉 for 循环"
          title="GPU 空间展开：8 条通道读取只读寄存器 SR_TID.X"
          subtitle="<<<1, 8>>> 在 t=0 同步拉起 8 条通道，各自读出专属编号一拍算完 8 个元素"
        />
        <GpuSpaceUnrollView width={1808} height={740} highlightSrTid={highlightSr} />
      </StageBeat>
    </>
  );
};
