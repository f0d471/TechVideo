import React from 'react';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {CpuFiveStageMmioPipelineView} from '../model/objects';
import {Cpu5StageMode} from '../model/sim';

export const Act3CpuFiveStageMmio: React.FC = () => {
  const {f, at} = useTimeline();

  let mode: Cpu5StageMode = 'host_ddr';
  if (f >= at('mmio_page_fault')) mode = 'illegal_cpu_deref';
  else if (f >= at('mmio_doorbell')) mode = 'mmio_doorbell';

  return (
    <StageBeat from="seg3_cpu5_mmio" to="seg4_pio_vs_dma">
      <HeroHeading
        kicker="03 / 5-STAGE PIPELINE & MMIO · 五级流水与门铃"
        title="CPU MEM 级与地址译码器：MMIO 门铃与异步返回"
        subtitle="地址命中 DDR 读写主存，命中 BAR0 敲响显卡门铃并立刻返回，解引用 *d_A 触发缺页"
      />
      <CpuFiveStageMmioPipelineView width={1808} height={740} mode={mode} />
    </StageBeat>
  );
};
