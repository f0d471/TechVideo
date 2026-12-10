import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {EP04_FIG_ASPECTS, MotherboardBandwidthAndVramView} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';

const SOURCES = sourcesJson as FigureSource[];
const FIG_MEM = SOURCES.find((s) => s.id === 'nv-device-mem-spaces')!;

export const Act1BandwidthWall: React.FC = () => {
  const {f, at} = useTimeline();

  const bwMode = f >= at('direct_starve') ? 'direct_starve' : 'isolated_vram';

  return (
    <>
      {/* Beat 1A: Full-Stage 40x Physical Bandwidth Wall */}
      <StageBeat from="seg1_bandwidth_wall" to="official_mem_spaces">
        <HeroHeading
          kicker="01 / 40× BANDWIDTH WALL · 独立显存的物理原因"
          title="40 倍带宽落差：PCIe 25 GB/s vs 显存 1,000 GB/s"
          subtitle="直接顺 PCIe 读主板内存会让 97.5% SM 算力空等，显卡必须配备独立高速显存"
        />
        <MotherboardBandwidthAndVramView width={1808} height={740} mode={bwMode} />
      </StageBeat>

      {/* Beat 1B: Full-Stage Official CUDA Memory Spaces Diagram */}
      <StageBeat from="official_mem_spaces" to="seg2_stack_and_malloc">
        <HeroHeading
          kicker="01 / MEMORY BOUNDARY · 官方独立存储边界"
          title="主机内存与显卡显存拥有两套彻底隔离的地址空间"
          subtitle="主机只能隔着外部总线与设备全局显存交换数据，SM 运算核心只从本地显存高频取数"
        />
        <div style={{width: 1808, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <FigurePlate
            episodeId="gpu-ep04-host-device-flow"
            source={FIG_MEM}
            width={1180}
            height={680}
            imageAspect={EP04_FIG_ASPECTS.memSpaces}
            imgBackground="#FFFFFF"
            caption="NVIDIA CUDA Best Practices (Ch. 9)：Host 经外部互连读写 Global DRAM，SM 仅访问本地显存"
          />
        </div>
      </StageBeat>
    </>
  );
};
