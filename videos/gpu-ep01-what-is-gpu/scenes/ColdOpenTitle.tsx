import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  FIG1_ASPECT,
  MONO,
  OBJ_COLORS as C,
  SANS,
} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';

const SOURCES = sourcesJson as FigureSource[];
const FIG_CUDA_1 = SOURCES.find((s) => s.id === 'nv-cuda-fig1')!;

export const ColdOpenTitle: React.FC = () => {
  const {fps, progress} = useTimeline();
  const reveal = progress('cold_open', fps * 0.9);

  const indexRows: [string, string, string][] = [
    ['01', '两类负载', '单核串行 C 指令链与 256 像素艺术照片并行替换'],
    ['02', '原图拆解', 'NVIDIA 官方原图阴影聚光对照控制逻辑与 ALU 面积'],
    ['03', '等面积推演', 'Hill & Marty 64 BCE 与 Pollack 定律统一量化对比'],
    ['04', '延迟隐藏', '片上寄存器堆常驻多线程单拍轮转填满访存空隙'],
  ];

  return (
    <StageBeat from={0} to="seg1_workloads" fadeInFrames={14} layout="centered">
      <div
        style={{
          width: 1808,
          display: 'flex',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          gap: 44,
        }}
      >
        {/* 左侧瑞士非对称标题栏 */}
        <div
          style={{
            width: 650,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            paddingTop: 6,
            paddingBottom: 6,
          }}
        >
          <div>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20}}>
              <span style={{width: 10, height: 10, backgroundColor: C.cobalt, display: 'inline-block'}} />
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  color: C.cobalt,
                }}
              >
                SERIES 01 · EPISODE 01 // COMPUTER ARCHITECTURE
              </span>
            </div>

            <div
              style={{
                fontFamily: MONO,
                fontSize: 15.5,
                fontWeight: 600,
                letterSpacing: '0.06em',
                color: C.ink2,
                marginBottom: 12,
              }}
            >
              从零看懂 GPU 体系结构 · 第 01 讲
            </div>

            <div
              style={{
                fontFamily: SANS,
                fontSize: 60,
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: '-0.035em',
                color: C.ink,
              }}
            >
              GPU 到底是什么？
              <br />
              为什么有了 CPU
              <br />
              还要造一块 GPU
            </div>

            <div style={{width: 72, height: 3, backgroundColor: C.ink, margin: '26px 0 22px'}} />

            <div style={{fontFamily: SANS, fontSize: 20, lineHeight: 1.58, color: C.ink2}}>
              从串行与并行两类负载出发，基于官方原图与等面积 BCE 理论模型，拆解 GPU 架构的核心设计原则。
            </div>
          </div>

          {/* 底部建筑图纸式章节索引表 */}
          <div style={{marginTop: 28, borderTop: `2px solid ${C.ink}`, borderBottom: `1px solid ${C.line}`}}>
            {indexRows.map(([num, tag, desc], idx) => (
              <div
                key={num}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 14,
                  padding: '11px 0',
                  borderTop: idx === 0 ? 'none' : `1px solid ${C.hair}`,
                }}
              >
                <span style={{fontFamily: MONO, fontSize: 13.5, fontWeight: 700, color: C.cobalt, width: 26}}>
                  {num}
                </span>
                <span style={{fontFamily: SANS, fontSize: 15.5, fontWeight: 700, color: C.ink, width: 88}}>
                  {tag}
                </span>
                <span style={{fontFamily: SANS, fontSize: 15, color: C.ink2}}>{desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 右侧：直接呈现高清 NVIDIA 官方原图 */}
        <div style={{width: 1114, display: 'flex', alignItems: 'center', opacity: 0.35 + 0.65 * reveal}}>
          <FigurePlate
            episodeId="gpu-ep01-what-is-gpu"
            source={FIG_CUDA_1}
            width={1114}
            height={560}
            imageAspect={FIG1_ASPECT}
            imgBackground="#FFFFFF"
            caption="左：CPU（大控制逻辑与多级缓存，低延迟优先） · 右：GPU（精简控制与成片并行 ALU 阵列，高吞吐优先）"
          />
        </div>
      </div>
    </StageBeat>
  );
};
