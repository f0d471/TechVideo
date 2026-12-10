import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {C, MONO, SANS} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';
import {AD102_FULL_ASPECT} from '../model/sim';

const SOURCES = sourcesJson as FigureSource[];
const FIG_AD102 = SOURCES.find((s) => s.id === 'nv-ada-ad102-full')!;

export const ColdOpenTitle: React.FC = () => {
  const {fps, progress} = useTimeline();
  const reveal = progress('cold_open', fps * 0.9);

  const indexRows: [string, string, string][] = [
    ['01', '渲染流程', '三维顶点、光栅化与像素着色：从固定电路到可编程着色器'],
    ['02', '负载失衡', '等算力 32 核对比：物理隔离如何造成算力闲置与效率瓶颈'],
    ['03', '通用计算', '从借壳图形接口算矩阵，到统一核心架构、CUDA 与计算定型'],
    ['04', '芯片地图', '官方全芯片与计算模块原图解剖，以及桌面、数据中心与移动端分化'],
  ];

  return (
    <StageBeat from={0} to="seg1_3d_and_programmable" fadeInFrames={14} layout="centered">
      <div
        style={{
          width: 1808,
          display: 'flex',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          gap: 44,
        }}
      >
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
              <span style={{width: 10, height: 10, backgroundColor: C.blue, display: 'inline-block'}} />
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  color: C.blue,
                }}
              >
                SERIES 01 · EPISODE 02 // COMPUTER ARCHITECTURE
              </span>
            </div>

            <div
              style={{
                fontFamily: MONO,
                fontSize: 15.5,
                fontWeight: 600,
                letterSpacing: '0.06em',
                color: C.inkSec,
                marginBottom: 12,
              }}
            >
              从零看懂 GPU 体系结构 · 第 02 讲
            </div>

            <div
              style={{
                fontFamily: SANS,
                fontSize: 56,
                fontWeight: 700,
                lineHeight: 1.16,
                letterSpacing: '-0.035em',
                color: C.ink,
              }}
            >
              GPU 的前世今生：
              <br />
              从画像素的显卡到
              <br />
              通用并行处理器
            </div>

            <div style={{width: 72, height: 3, backgroundColor: C.ink, margin: '26px 0 22px'}} />

            <div style={{fontFamily: SANS, fontSize: 20, lineHeight: 1.58, color: C.inkSec}}>
              从三维画面的绘制步骤出发，沿着负载瓶颈与科学计算需求，理清现代通用 GPU 的演化动机与真实芯片地图。
            </div>
          </div>

          <div style={{marginTop: 28, borderTop: `2px solid ${C.ink}`, borderBottom: `1px solid ${C.hairStrong}`}}>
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
                <span style={{fontFamily: MONO, fontSize: 13.5, fontWeight: 700, color: C.blue, width: 26}}>
                  {num}
                </span>
                <span style={{fontFamily: SANS, fontSize: 15.5, fontWeight: 700, color: C.ink, width: 88}}>
                  {tag}
                </span>
                <span style={{fontFamily: SANS, fontSize: 15, color: C.inkSec}}>{desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{width: 1114, display: 'flex', alignItems: 'center', opacity: 0.35 + 0.65 * reveal}}>
          <FigurePlate
            episodeId="gpu-ep02-gpu-evolution-map"
            source={FIG_AD102}
            width={1114}
            height={560}
            imageAspect={AD102_FULL_ASPECT}
            caption="NVIDIA AD102 官方全芯片架构原图：现代 GPU 以大规模通用并行计算阵列为主体，协同片上缓存与专用加速电路"
          />
        </div>
      </div>
    </StageBeat>
  );
};
