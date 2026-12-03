import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  HeterogeneousSystemView,
  MONO,
  OBJ_COLORS as C,
  SvgDefs,
} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';

const SOURCES = sourcesJson as FigureSource[];
const FIG_HETERO = SOURCES.find((s) => s.id === 'nv-cuda-hetero')!;

export const Act5HeteroOutro: React.FC = () => {
  const {fps, progress} = useTimeline();
  const busProg = progress('hetero_pair', fps * 1.1);
  const nextProg = progress('next_ep', fps * 0.9);

  return (
    <StageBeat from="seg8_hetero_outro">
      <HeroHeading
        kicker="06 / HETEROGENEOUS ARCHITECTURE · 主机与设备协同"
        title="CPU 与 GPU 异构协同：主机负责控制调度，设备执行大规模并行"
        subtitle="CPU 运行操作系统与复杂分支，通过高速总线向 GPU 下发并行核函数与批量数据"
      />
      <div style={{width: 1808, display: 'flex', alignItems: 'stretch', gap: 28}}>
        <CeramicCard
          style={{
            width: 1230,
            padding: '26px 34px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <svg width={1162} height={580} viewBox="0 0 1162 580">
            <SvgDefs />
            <HeterogeneousSystemView
              x={8}
              y={26}
              width={1146}
              height={540}
              busProgress={busProg}
            />
          </svg>
        </CeramicCard>

        <FigurePlate
          episodeId="gpu-ep01-what-is-gpu"
          source={FIG_HETERO}
          width={550}
          height={524}
          imgBackground="#FFFFFF"
          compact
          caption="CUDA 异构执行流：主机串行代码与设备并行核函数交替运行"
        />
      </div>

      {/* 下集预告建筑底栏 */}
      <div
        style={{
          width: 1808,
          marginTop: 18,
          padding: '13px 22px',
          borderRadius: 0,
          background: '#FAF9F6',
          border: `1px solid ${C.line}`,
          borderLeft: `4px solid ${C.ink}`,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          opacity: 0.25 + 0.75 * nextProg,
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
          NEXT // EPISODE 02
        </span>
        <span style={{fontSize: 20, fontWeight: 600, color: C.ink}}>
          GPU 的前世今生：从早期固定管线图形卡到现代通用并行处理器与全芯片结构地图
        </span>
      </div>
    </StageBeat>
  );
};
