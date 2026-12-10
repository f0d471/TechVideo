import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {C, EP03_FIG_ASPECTS, MONO, MultiBlockRulerAndMaskView} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';

const SOURCES = sourcesJson as FigureSource[];
const FIG_GRID = SOURCES.find((s) => s.id === 'nv-grid-of-blocks')!;

export const Act4MultiBlockAndBounds: React.FC = () => {
  const {f, at} = useTimeline();

  const inspectIdx = f >= at('bounds_we_gate') ? 10 : 6;

  return (
    <>
      {/* Beat 4A: Official Grid of Thread Blocks + Crisp Ceiling Formula */}
      <StageBeat from="seg4_multiblock_and_bounds" to="global_idx_ruler">
        <HeroHeading
          kicker="04 / THREAD HIERARCHY · 突破单块 1024 上限"
          title="多块拼装成 Grid：向上取整公式覆盖任意长数组"
          subtitle="单块最多 1,024 条线程（工程常用 256）；用 G = (N + B - 1) / B 自动算出所需块数"
        />
        <div style={{width: 1808, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 32}}>
          <FigurePlate
            episodeId="gpu-ep03-c-to-cuda"
            source={FIG_GRID}
            width={1140}
            height={580}
            imageAspect={EP03_FIG_ASPECTS.gridOfBlocks}
            imgBackground="#FFFFFF"
            caption="NVIDIA CUDA Guide Ch.2：多个相同大小的 Thread Block 组成 Grid"
          />
          <CeramicCard accentColor={C.cobalt} style={{width: 636, padding: '36px 36px'}}>
            <div style={{fontFamily: MONO, fontSize: 16, fontWeight: 700, color: C.cobalt}}>
              CEILING FORMULA // 向上取整网格块数
            </div>
            <pre
              style={{
                margin: '24px 0 0',
                padding: '28px 28px',
                background: C.termBg,
                borderLeft: `5px solid ${C.cobalt}`,
                fontFamily: MONO,
                fontSize: 22,
                lineHeight: 1.85,
                color: '#FAF9F6',
                borderRadius: 0,
              }}
            >
              {`G = (N + B - 1) / B;

// 示范: N=10,   B=4   -> G=3 (12 线程)
// 工程: N=1000, B=256 -> G=4 (1024 线程)`}
            </pre>
          </CeramicCard>
        </div>
      </StageBeat>

      {/* Beat 4B: Full-Stage Physical Ruler + Global Index + Write-Enable Predicate Gate */}
      <StageBeat from="global_idx_ruler" to="seg5_ptx_and_sass">
        <HeroHeading
          kicker="04 / COORDINATE & WE GATE · 全局坐标与越界屏蔽"
          title="blockIdx.x * blockDim.x + threadIdx.x 与写屏蔽"
          subtitle="越界通道 10 与 11 由比较器置起谓词位 P0=1，硬件直接拉低显存写使能 WE=0"
        />
        <MultiBlockRulerAndMaskView width={1808} height={740} inspectIndex={inspectIdx} />
      </StageBeat>
    </>
  );
};
