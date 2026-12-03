import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  H100_SM_ASPECT,
  LatencyHidingPipelineView,
  OBJ_COLORS as C,
  SvgDefs,
  SvgText as T,
} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';
import {PIPELINE_HORIZON} from '../model/sim';

const SOURCES = sourcesJson as FigureSource[];
const FIG_H100_SM = SOURCES.find((s) => s.id === 'nv-h100-sm')!;

export const Act4LatencyHiding: React.FC = () => {
  const {at, fps, progress} = useTimeline();

  // Beat 11: 单组线程在 4 拍显存延迟下停顿
  const singleSpan = Math.max(fps * 3, at('stall_20') - at('single_group'));
  const singleReveal = Math.max(
    1,
    Math.round(progress('single_group', singleSpan) * PIPELINE_HORIZON),
  );

  // Beat 12: 5 组线程常驻片上寄存器，单拍轮转填满空隙
  const fiveSpan = Math.max(fps * 6, at('full_100') - at('five_groups'));
  const fiveReveal = Math.max(
    1,
    Math.round(progress('five_groups', fiveSpan) * PIPELINE_HORIZON),
  );
  const smDim = 0.62 * progress('five_groups', fps * 0.9, fps * 0.3);

  return (
    <>
      {/* ── Beat 11：单组线程运行，ALU 利用率 20% ── */}
      <StageBeat from="seg7_latency_hiding" to="five_groups">
        <HeroHeading
          kicker="05 / MEMORY LATENCY · 单线程组访存停顿"
          kickerColor={C.red}
          title="省去大容量三级缓存后：单组线程运行，ALU 利用率仅 20%"
          subtitle="显存读取等待 4 拍、ALU 计算 1 拍：15 拍周期内工作 3 拍、停顿 12 拍"
        />
        <CeramicCard accentColor={C.red} style={{width: 1808, padding: '44px 36px'}}>
          <svg width={1736} height={382} viewBox="0 0 1736 382">
            <SvgDefs />
            <LatencyHidingPipelineView
              groupCount={1}
              x={0}
              y={10}
              width={1736}
              revealCycles={singleReveal}
            />
            <rect x={0} y={310} width={1736} height={60} rx={0} fill={C.faint} stroke={C.hair} strokeWidth={1} />
            <rect x={0} y={310} width={4} height={60} rx={0} fill={C.red} />
            <T x={24} y={347} s={19.5} w={700} c={C.ink}>
              单组线程每次发起显存读取后停顿 4 拍等待数据返回，运算单元在 80% 的周期内处于闲置状态
            </T>
          </svg>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 12：H100 SM 原图阴影聚光 + 片上常驻多线程轮转（5 组常驻达到 100% 满载） ── */}
      <StageBeat from="five_groups" to="seg8_hetero_outro">
        <HeroHeading
          kicker="05 / LATENCY HIDING · 片上常驻多线程轮转"
          kickerColor={C.alu}
          title="5 组线程常驻片上寄存器堆：单拍切换，ALU 利用率 100%"
          subtitle="左：H100 SM 分区内的调度器与片上寄存器堆原图 · 右：5 组线程轮转填满访存空隙"
        />
        <div style={{width: 1808, display: 'flex', alignItems: 'stretch', gap: 28}}>
          {/* 左侧：NVIDIA H100 SM 一手架构原图（聚光照亮调度器与寄存器堆） */}
          <FigurePlate
            episodeId="gpu-ep01-what-is-gpu"
            source={FIG_H100_SM}
            width={530}
            height={616}
            imageAspect={H100_SM_ASPECT}
            imgBackground="#2B2E30"
            compact
            dimOpacity={smDim}
            caption="SM 分区硬件：Warp 调度器紧邻大容量片上寄存器堆"
            spotlights={[
              {
                x: 0.045,
                y: 0.098,
                w: 0.445,
                h: 0.092,
                label: 'Warp 调度器 + 片上寄存器堆',
                color: '#0B6E4F',
                labelPos: 'bottom',
              },
              {
                x: 0.510,
                y: 0.098,
                w: 0.445,
                h: 0.092,
                color: '#0B6E4F',
                labelPos: 'none',
              },
            ]}
          />

          {/* 右侧：确定性 5 组常驻线程单拍切换仿真 */}
          <CeramicCard
            accentColor={C.alu}
            style={{
              width: 1250,
              padding: '32px 34px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <svg width={1182} height={600} viewBox="0 0 1182 600">
              <SvgDefs />
              <LatencyHidingPipelineView
                groupCount={5}
                x={0}
                y={12}
                width={1182}
                revealCycles={fiveReveal}
              />
              <rect x={0} y={534} width={1182} height={56} rx={0} fill={C.faint} stroke={C.hair} strokeWidth={1} />
              <rect x={0} y={534} width={4} height={56} rx={0} fill={C.alu} />
              <T x={22} y={569} s={18.5} w={700} c={C.ink}>
                5 组寄存器状态常驻片上 SRAM，显存等待期间单周期切换就绪线程组，15 拍连续满载执行
              </T>
            </svg>
          </CeramicCard>
        </div>
      </StageBeat>
    </>
  );
};
