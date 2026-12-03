import React from 'react';
import {FigurePlate, FigureSpotlight} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  DieAreaBar,
  FIG1_ASPECT,
  FIG1_SPOTLIGHTS,
  H100_FULL_ASPECT,
  MONO,
  OBJ_COLORS as C,
  SvgDefs,
} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';
import {CPU_SPEC, GPU_SPEC} from '../model/sim';

const SOURCES = sourcesJson as FigureSource[];
const FIG_CUDA_1 = SOURCES.find((s) => s.id === 'nv-cuda-fig1')!;
const FIG_H100_FULL = SOURCES.find((s) => s.id === 'nv-h100-full')!;

export const Act2DiePartition: React.FC = () => {
  const {f, at} = useTimeline();

  // CPU 阴影聚光随旁白切换：cpuAll -> cpuAlu -> cpuControl -> cpuCache -> cpuAll
  const cpuSpotlights: readonly FigureSpotlight[] =
    f >= at('cpu_summary')
      ? FIG1_SPOTLIGHTS.cpuAll
      : f >= at('cpu_cache')
        ? FIG1_SPOTLIGHTS.cpuCache
        : f >= at('cpu_control')
          ? FIG1_SPOTLIGHTS.cpuControl
          : f >= at('cpu_alu')
            ? FIG1_SPOTLIGHTS.cpuAlu
            : FIG1_SPOTLIGHTS.cpuAll;

  const cpuStepIdx =
    f >= at('cpu_summary')
      ? 3
      : f >= at('cpu_cache')
        ? 2
        : f >= at('cpu_control')
          ? 1
          : 0;

  // GPU 阴影聚光随旁白切换：gpuAll -> gpuControlCache -> gpuAlu
  const gpuSpotlights: readonly FigureSpotlight[] =
    f >= at('gpu_alus')
      ? FIG1_SPOTLIGHTS.gpuAlu
      : f >= at('gpu_strip')
        ? FIG1_SPOTLIGHTS.gpuControlCache
        : FIG1_SPOTLIGHTS.gpuAll;

  const gpuStepIdx = f >= at('gpu_alus') ? 1 : 0;

  // Beat 6 H100 全芯片原图聚光：上半/下半 GPC SM 阵列 + 中央 L2 Cache
  const h100Spotlights: readonly FigureSpotlight[] = [
    {
      x: 0.064,
      y: 0.082,
      w: 0.872,
      h: 0.358,
      color: '#0B6E4F',
      label: '上方 4 组 GPC · 72 组 SM 并行计算阵列',
      labelPos: 'inside',
    },
    {
      x: 0.064,
      y: 0.445,
      w: 0.872,
      h: 0.104,
      color: '#1847B8',
      label: '中央共享 L2 Cache',
      labelPos: 'inside',
    },
    {
      x: 0.064,
      y: 0.556,
      w: 0.872,
      h: 0.358,
      color: '#0B6E4F',
      label: '下方 4 组 GPC · 72 组 SM 并行计算阵列（合计 144 SM）',
      labelPos: 'inside',
    },
  ];

  const cpuSpecs = [
    {
      idx: '01',
      tag: 'GREEN CORES // 35% DIE AREA',
      title: '四个绿色算术运算核心',
      desc: '单核流水线深度优化，面向低延迟执行单条指令流。',
      color: C.alu,
      active: cpuStepIdx === 0 || cpuStepIdx === 3,
    },
    {
      idx: '02',
      tag: 'YELLOW CONTROL // 16% DIE AREA',
      title: '大块黄色控制逻辑单元',
      desc: '内置分支预测器与乱序执行电路，提前预测跳转方向并重排指令队列。',
      color: C.control,
      active: cpuStepIdx === 1 || cpuStepIdx === 3,
    },
    {
      idx: '03',
      tag: 'L1 / L2 / L3 CACHE // 49% DIE AREA',
      title: '多级大容量片上缓存',
      desc: '占据片上近一半面积，将高频数据留在核心附近，减少主存访问次数。',
      color: C.cobalt,
      active: cpuStepIdx === 2 || cpuStepIdx === 3,
    },
  ];

  const gpuSpecs = [
    {
      idx: '01',
      tag: 'NARROW CONTROL & L2 // 19% DIE AREA',
      title: '极窄共享控制列与紧凑二级缓存',
      desc: '黄色控制逻辑与紫色一级缓冲压缩为最左侧极窄一列，省去三级缓存，每行多条通道共用一套控制逻辑。',
      color: C.control,
      active: gpuStepIdx === 0,
    },
    {
      idx: '02',
      tag: 'PARALLEL ALU ARRAY // 81% DIE AREA',
      title: '成片绿色算术逻辑单元阵列',
      desc: '81% 的片上面积平铺精简 ALU，配合底部高带宽显存接口，在同一周期并行吞吐海量数据。',
      color: C.alu,
      active: gpuStepIdx === 1,
    },
  ];

  return (
    <>
      {/* ── Beat 4：直接使用 NVIDIA 官方原图 + 阴影聚光演示 CPU 面积分配 ── */}
      <StageBeat from="seg2_cpu_die" to="seg3_gpu_die">
        <HeroHeading
          kicker="02 / SILICON FLOORPLAN · 官方原图 CPU 拆解"
          title="CPU 侧原图聚光：大块控制逻辑与多级缓存占片上 65% 面积"
          subtitle="直接采用 NVIDIA CUDA C++ Programming Guide Fig. 1 官方原图（非重点区压暗）"
        />
        <div
          style={{
            width: 1808,
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            gap: 32,
          }}
        >
          <div style={{width: 1260, display: 'flex', flexDirection: 'column', gap: 14}}>
            <FigurePlate
              episodeId="gpu-ep01-what-is-gpu"
              source={FIG_CUDA_1}
              width={1260}
              height={604}
              imageAspect={FIG1_ASPECT}
              imgBackground="#FFFFFF"
              spotlights={cpuSpotlights}
              dimOpacity={0.76}
              caption="高亮当前讲解模块，直接按原图几何尺寸对照算术核心、控制逻辑与三级缓存面积"
            />
            <CeramicCard accentColor={false} style={{width: 1260, padding: '12px 20px'}}>
              <svg width={1218} height={34} viewBox="0 0 1218 34">
                <SvgDefs />
                <DieAreaBar spec={CPU_SPEC} x={0} y={0} width={1218} height={34} />
              </svg>
            </CeramicCard>
          </div>

          <CeramicCard
            style={{
              width: 516,
              padding: '30px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {cpuSpecs.map((item, i) => (
              <React.Fragment key={item.idx}>
                {i > 0 ? <div style={{height: 1, backgroundColor: C.hair}} /> : null}
                <div
                  style={{
                    paddingLeft: 18,
                    borderLeft: `3px solid ${item.active ? item.color : C.hair}`,
                    opacity: item.active ? 1 : 0.34,
                  }}
                >
                  <div
                    style={{
                      fontFamily: MONO,
                      fontSize: 12.5,
                      fontWeight: 700,
                      letterSpacing: '0.07em',
                      color: item.color,
                    }}
                  >
                    {`${item.idx} // ${item.tag}`}
                  </div>
                  <div style={{marginTop: 8, fontSize: 22, fontWeight: 700, color: C.ink}}>
                    {item.title}
                  </div>
                  <div style={{marginTop: 8, fontSize: 17.5, color: C.ink2, lineHeight: 1.58}}>
                    {item.desc}
                  </div>
                </div>
              </React.Fragment>
            ))}
          </CeramicCard>
        </div>
      </StageBeat>

      {/* ── Beat 5：直接使用 NVIDIA 官方原图 + 阴影聚光演示 GPU 面积分配 ── */}
      <StageBeat from="seg3_gpu_die" to="gpu_summary">
        <HeroHeading
          kicker="02 / SILICON FLOORPLAN · 官方原图 GPU 拆解"
          kickerColor={C.alu}
          title="GPU 侧原图聚光：控制列极窄，81% 片上面积排布绿色 ALU 阵列"
          subtitle="控制逻辑压缩至最左侧极窄一列，成片算术逻辑单元构成高吞吐计算阵面"
        />
        <div
          style={{
            width: 1808,
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            gap: 32,
          }}
        >
          <div style={{width: 1260, display: 'flex', flexDirection: 'column', gap: 14}}>
            <FigurePlate
              episodeId="gpu-ep01-what-is-gpu"
              source={FIG_CUDA_1}
              width={1260}
              height={604}
              imageAspect={FIG1_ASPECT}
              imgBackground="#FFFFFF"
              spotlights={gpuSpotlights}
              dimOpacity={0.76}
              caption="左侧 CPU 整块压暗，右侧先后聚光极窄共享控制列与大片绿色并行 ALU 阵列"
            />
            <CeramicCard accentColor={C.alu} style={{width: 1260, padding: '12px 20px'}}>
              <svg width={1218} height={34} viewBox="0 0 1218 34">
                <SvgDefs />
                <DieAreaBar spec={GPU_SPEC} x={0} y={0} width={1218} height={34} />
              </svg>
            </CeramicCard>
          </div>

          <CeramicCard
            accentColor={C.alu}
            style={{
              width: 516,
              padding: '38px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-around',
            }}
          >
            {gpuSpecs.map((item, i) => (
              <React.Fragment key={item.idx}>
                {i > 0 ? <div style={{height: 1, backgroundColor: C.line}} /> : null}
                <div
                  style={{
                    paddingLeft: 18,
                    borderLeft: `3px solid ${item.active ? item.color : C.hair}`,
                    opacity: item.active ? 1 : 0.36,
                  }}
                >
                  <div
                    style={{
                      fontFamily: MONO,
                      fontSize: 13,
                      fontWeight: 700,
                      letterSpacing: '0.07em',
                      color: item.color,
                    }}
                  >
                    {`${item.idx} // ${item.tag}`}
                  </div>
                  <div style={{marginTop: 10, fontSize: 24, fontWeight: 700, color: C.ink}}>
                    {item.title}
                  </div>
                  <div style={{marginTop: 10, fontSize: 18, color: C.ink2, lineHeight: 1.64}}>
                    {item.desc}
                  </div>
                </div>
              </React.Fragment>
            ))}
          </CeramicCard>
        </div>
      </StageBeat>

      {/* ── Beat 6：全幅展示工业芯片 H100 144 SM 架构原图 ── */}
      <StageBeat from="gpu_summary" to="seg4_software">
        <HeroHeading
          kicker="02 / INDUSTRIAL SILICON · NVIDIA H100 全芯片结构"
          kickerColor={C.alu}
          title="工业级全芯片印证：8 组 GPC 平铺 144 组 SM 计算阵列"
          subtitle="NVIDIA Hopper Architecture In-Depth 原图：中央共享 L2 Cache，两侧连接高带宽 HBM3 显存"
        />
        <FigurePlate
          episodeId="gpu-ep01-what-is-gpu"
          source={FIG_H100_FULL}
          width={1808}
          height={690}
          imageAspect={H100_FULL_ASPECT}
          imgBackground="#1D1F21"
          spotlights={h100Spotlights}
          dimOpacity={0.55}
          caption="真实工业芯片完整复现同一面积分布：144 组 SM 计算单元占据绝大部分硅片，中央共享二级缓存，两侧连接高带宽 HBM3 显存"
        />
      </StageBeat>
    </>
  );
};
