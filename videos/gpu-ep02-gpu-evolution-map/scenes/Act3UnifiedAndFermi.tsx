import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {GpgpuToCudaMatrixView} from '../model/objects';

export const Act3UnifiedAndFermi: React.FC = () => {
  const {f, at} = useTimeline();

  let activeLane: 'legacy' | 'cuda' | 'both' = 'legacy';
  let showMaturityPillars = false;
  let title = '早期 GPGPU：矩阵伪装成图像纹理才能计算';
  let subtitle = '缺乏任意地址读写与高精度小数支持，科学家被迫把矩阵乘法改写成绘制全屏矩形的图形程序';

  if (f >= at('fermi_pillars')) {
    activeLane = 'cuda';
    showMaturityPillars = true;
    title = '2010 Fermi 补齐双精度、缓存与 ECC';
    subtitle = '强化 64 位双精度计算、引入分级片上自动高速缓存、增加显存硬件纠错校验';
  } else if (f >= at('lane_cuda')) {
    activeLane = 'cuda';
    showMaturityPillars = false;
    title = '2006 CUDA 诞生：直接用 C 操作显存数组';
    subtitle = '拆除硬件隔离墙，开放自由内存读写，GPU 正式从图形加速卡转型为通用并行处理器';
  } else if (f >= at('lane_legacy')) {
    activeLane = 'legacy';
    showMaturityPillars = false;
  }

  return (
    <StageBeat from="seg3_gpgpu_to_cuda" to="seg4_full_chip_map">
      <HeroHeading
        kicker="03 / GENERAL-PURPOSE COMPUTING · 从借壳画图到 CUDA 与架构定型"
        title={title}
        subtitle={subtitle}
      />
      <GpgpuToCudaMatrixView
        width={1760}
        activeLane={activeLane}
        showMaturityPillars={showMaturityPillars}
      />
    </StageBeat>
  );
};
