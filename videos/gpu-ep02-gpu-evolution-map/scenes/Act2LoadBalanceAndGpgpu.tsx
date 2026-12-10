import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {LoadBalanceSimView} from '../model/objects';
import {WorkloadId} from '../model/sim';

export const Act2LoadBalanceAndGpgpu: React.FC = () => {
  const {f, fps, at} = useTimeline();

  let workloadId: WorkloadId = 'geometry_heavy';
  let focusArch: 'both' | 'split' | 'unified' = 'both';
  let cycle = 0;
  let title = '分离架构的效率瓶颈：32 核等算力负载失衡演示';
  let subtitle = '固定 32 个核心与 320 单位总任务，对比 8 顶点 + 24 像素分离方案与 32 通用核统一方案';

  const tGeo = at('sim_geo');
  const tGeoIdle = at('sim_geo_idle');
  const tPix = at('sim_pix');
  const tUni = at('sim_unified');

  if (f >= tUni) {
    workloadId = 'geometry_heavy';
    focusArch = 'unified';
    const dt = Math.max(0, (f - tUni) / fps);
    cycle = Math.min(30, Math.round(dt * 4.5));
    title = '统一架构：32 通用核 10 拍满载，提速 3 倍';
    subtitle = '拆除顶点与像素的物理隔离墙后，无论几何密集还是像素密集，全芯片核心均可满载运行';
  } else if (f >= tPix) {
    workloadId = 'pixel_heavy';
    focusArch = 'split';
    const dt = Math.max(0, (f - tPix) / fps);
    cycle = Math.min(12, Math.round(dt * 2.6));
    title = '近景表面：24 像素核跑 12 拍，8 顶点核闲 8 拍';
    subtitle = '大面积表面只有极少顶点，分离架构芯片利用率降至 83.3%，统一架构仅需 10 拍';
  } else if (f >= tGeoIdle) {
    workloadId = 'geometry_heavy';
    focusArch = 'split';
    cycle = 30;
    title = '远景模型：8 顶点核跑 30 拍，24 像素核闲 26 拍';
    subtitle = '大量细小三角形导致顶点核心严重过载，占芯片四分之三的像素核心大部分时间闲置';
  } else if (f >= tGeo) {
    workloadId = 'geometry_heavy';
    focusArch = 'split';
    const dt = Math.max(0, (f - tGeo) / fps);
    cycle = Math.min(30, Math.round(dt * 3.2));
    title = '远景高几何负载：240 顶点任务 + 80 像素任务';
    subtitle = '分离式架构下，8 个顶点核心成为短板，24 个像素核心在第 4 拍后提前结束等待';
  } else {
    workloadId = 'geometry_heavy';
    focusArch = 'both';
    cycle = 0;
  }

  return (
    <StageBeat from="seg2_load_imbalance" to="seg3_gpgpu_to_cuda">
      <HeroHeading
        kicker="02 / LOAD IMBALANCE · 硬件隔离引发的算力闲置（Lindholm et al., 2008）"
        title={title}
        subtitle={subtitle}
      />
      <LoadBalanceSimView
        workloadId={workloadId}
        cycle={cycle}
        width={1760}
        focusArch={focusArch}
      />
    </StageBeat>
  );
};
