import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {CpuPioStallView, GpuDmaEngineView} from '../model/objects';

export const Act4PioVsDma: React.FC = () => {
  const {f, at} = useTimeline();

  const highlightFence = f >= at('fence_and_free');

  return (
    <>
      {/* Beat 4A: Full-Stage CPU PIO Stall */}
      <StageBeat from="seg4_pio_vs_dma" to="dma_engine">
        <HeroHeading
          kicker="04 / CPU PIO BOTTLENECK · 逐字搬运卡死流水线"
          title="CPU PIO 搬运 64 MB：3,200 万条指令占死核心"
          subtitle="用五级流水线循环逐字搬运，控制与数据挤在一条通道上，CPU 彻底无法腾手"
        />
        <CpuPioStallView width={1808} height={740} />
      </StageBeat>

      {/* Beat 4B: Full-Stage GPU Autonomous DMA Copy Engine */}
      <StageBeat from="dma_engine" to="seg5_complete_and_nsight">
        <HeroHeading
          kicker="04 / GPU DMA ENGINE · 控制面与数据面分离"
          title="GPU DMA 拷贝引擎：4 次 MMIO 唤醒满速突发搬运"
          subtitle="CPU 写完源址、目的址、长度与门铃即释放；DMA 跑满 PCIe 25 GB/s，算完等 Fence 回传"
        />
        <GpuDmaEngineView width={1808} height={740} highlightFence={highlightFence} />
      </StageBeat>
    </>
  );
};
