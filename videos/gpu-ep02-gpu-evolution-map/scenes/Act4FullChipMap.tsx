import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import sourcesJson from '../model/refs/sources.json';
import {AD102_FULL_ASPECT, AD102_SPOTLIGHTS, SpotlightRect} from '../model/sim';

const SOURCES = sourcesJson as FigureSource[];
const FIG_AD102 = SOURCES.find((s) => s.id === 'nv-ada-ad102-full')!;

export const Act4FullChipMap: React.FC = () => {
  const {f, at} = useTimeline();

  let spotlights: SpotlightRect[] | undefined;
  let title = '现代 GPU 全芯片架构原图：认识芯片内部的三个核心区域';
  let subtitle = '直接基于 NVIDIA Ada AD102 官方架构原图（Whitepaper V2.02 Fig. 1）建立全局结构地图';

  if (f >= at('map_overview')) {
    spotlights = AD102_SPOTLIGHTS.overview;
    title = 'GPU 全芯片架构地图：第 5 — 13 集逐区深入';
    subtitle = '主机调度入口 → 大规模通用并行计算阵列（SM） → 片上中央缓存与外部显存接口';
  } else if (f >= at('map_cache_mem')) {
    spotlights = AD102_SPOTLIGHTS.cacheAndMemory;
    title = '③ 中央共享缓存与显存控制器：高带宽数据供给';
    subtitle = '中央蓝色共享缓存暂存高频读写数据，左右边缘显存控制器连接芯片外部的高速显存';
  } else if (f >= at('map_compute')) {
    spotlights = AD102_SPOTLIGHTS.computeArrays;
    title = '② 通用并行计算阵列（流式多处理器 SM）：占据芯片主体面积';
    subtitle = '上下对称密集排布的通用计算模块，统一承担三维图形着色、通用并行与 AI 计算任务';
  } else if (f >= at('map_host_sched')) {
    spotlights = AD102_SPOTLIGHTS.hostAndSched;
    title = '① 主机接口与全局调度引擎：连接 CPU 接收命令并拆分派发任务';
    subtitle = '位于芯片最顶部，通过主板总线搬运数据，将并行工作自动分配到下方空闲计算模块';
  }

  return (
    <StageBeat from="seg4_full_chip_map" to="seg5_sm_and_matrix">
      <HeroHeading
        kicker="04 / FULL-CHIP ARCHITECTURE MAP · 官方全芯片原图解剖"
        title={title}
        subtitle={subtitle}
      />
      <FigurePlate
        episodeId="gpu-ep02-gpu-evolution-map"
        source={FIG_AD102}
        width={1780}
        height={780}
        imageAspect={AD102_FULL_ASPECT}
        dimOpacity={spotlights ? 0.7 : 0}
        spotlights={spotlights}
      />
    </StageBeat>
  );
};
