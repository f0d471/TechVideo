import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  CpuExecutionView,
  MONO,
  OBJ_COLORS as C,
  PixelGridView,
  SvgDefs,
} from '../model/objects';
import {PIXEL_COUNT, buildPixelGrid} from '../model/sim';

const GRID = buildPixelGrid();
const SAMPLE_COBALT = GRID[2 * 16 + 7]; // 群青头巾像素
const SAMPLE_GOLD = GRID[13 * 16 + 7]; // 赭金衣领像素

export const Act1Workloads: React.FC = () => {
  const {f, fps, at, progress} = useTimeline();

  // Beat 2: 真实 C 代码在单核 CPU 数据通路上逐行推进，对齐词级锚点
  const branchFrame = at('serial_branch');
  const rawFrame = at('serial_raw');
  const parallelFrame = at('parallel_task');
  const tailSpan = Math.max(fps * 3, parallelFrame - branchFrame);
  const step3Frame = branchFrame + Math.round(tailSpan * 0.48);
  const step4Frame = branchFrame + Math.round(tailSpan * 0.76);

  const cpuStepIndex =
    f >= step4Frame
      ? 4
      : f >= step3Frame
        ? 3
        : f >= branchFrame
          ? 2
          : f >= rawFrame
            ? 1
            : 0;

  // Beat 3: 256 像素艺术肖像黑白 → 彩色逐像素替换演示
  const pixelSweep = progress('parallel_task', fps * 4.2, fps * 0.8);
  const indepFlash = progress('pixel_indep', fps * 0.9);
  const completedPixels = Math.round(pixelSweep * PIXEL_COUNT);

  const sampleSwatches = [
    {label: 'HEADSCARF · p[2, 7]', px: SAMPLE_COBALT, role: '头巾群青像素'},
    {label: 'COAT · p[13, 7]', px: SAMPLE_GOLD, role: '外衣赭金像素'},
  ];

  return (
    <>
      {/* ── Beat 2：第一类任务 — C 语言代码在单核 CPU 数据通路上逐行执行 ── */}
      <StageBeat from="seg1_workloads" to="parallel_task">
        <HeroHeading
          kicker="01 / WORKLOAD A · 串行依赖负载"
          title="单核逐行执行：数据依赖与条件分支串起执行顺序"
          subtitle="左：C 语言指令序列与 PC · 右：Hennessy & Patterson Ch. 4 单核数据通路"
        />
        <CeramicCard style={{width: 1808, padding: '24px 26px'}}>
          <svg width={1756} height={520} viewBox="0 0 1756 520">
            <SvgDefs />
            <CpuExecutionView x={0} y={0} scale={1.14} stepIndex={cpuStepIndex} />
          </svg>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 3：第二类任务 — 256 像素艺术肖像逐像素色彩替换 ── */}
      <StageBeat from="parallel_task" to="seg2_cpu_die">
        <HeroHeading
          kicker="01 / WORKLOAD B · 大规模数据并行负载"
          kickerColor={C.alu}
          title="艺术肖像逐像素替换：256 个像素各自独立写入目标色彩"
          subtitle="黑白银盐原图 → 彩色肖像画（out[i] = color_lut[i]），像素之间零读写依赖"
        />
        <div
          style={{
            width: 1808,
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            gap: 36,
          }}
        >
          {/* 左侧大尺寸 16×16 艺术像素照片 */}
          <CeramicCard
            accentColor={C.alu}
            style={{
              width: 836,
              padding: '24px 44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={748} height={776} viewBox="0 0 748 776">
              <SvgDefs />
              <PixelGridView
                x={14}
                y={10}
                cellW={45}
                cellH={45}
                gap={1.2}
                completedCount={completedPixels}
                activeStart={indepFlash > 0.1 ? 0 : Math.max(0, completedPixels - 16)}
                activeEnd={indepFlash > 0.1 ? PIXEL_COUNT : completedPixels}
                highlightPixelId={SAMPLE_COBALT.id}
              />
            </svg>
          </CeramicCard>

          {/* 右侧规格说明栏 */}
          <CeramicCard
            style={{
              width: 936,
              padding: '38px 42px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 13.5,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: C.alu,
                }}
              >
                SPEC 01 // PER-PIXEL DIRECT REPLACEMENT
              </div>
              <div style={{marginTop: 8, fontSize: 28, fontWeight: 700, color: C.ink}}>
                每个像素执行同一替换算子
              </div>
              <div
                style={{
                  marginTop: 18,
                  padding: '18px 22px',
                  borderRadius: 0,
                  background: C.faint,
                  borderLeft: `4px solid ${C.alu}`,
                  fontFamily: MONO,
                  fontSize: 23,
                  fontWeight: 700,
                  color: C.ink,
                }}
              >
                out[i] = color_lut[i]
              </div>

              {/* 真实色卡对照：黑白输入 → 彩色替换输出 */}
              <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 16}}>
                {sampleSwatches.map((s) => (
                  <div
                    key={s.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 18px',
                      background: C.faint,
                      border: `1px solid ${C.hair}`,
                    }}
                  >
                    <div>
                      <div style={{fontFamily: MONO, fontSize: 13, fontWeight: 700, color: C.ink2}}>
                        {s.label}
                      </div>
                      <div style={{marginTop: 4, fontSize: 17, fontWeight: 700, color: C.ink}}>
                        {s.role}
                      </div>
                    </div>
                    <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontSize: 15.5}}>
                      <span
                        style={{
                          width: 34,
                          height: 34,
                          backgroundColor: s.px.monoHex,
                          border: `1px solid ${C.ink}`,
                          display: 'inline-block',
                        }}
                      />
                      <span style={{color: C.ink2, fontWeight: 600}}>{s.px.monoHex}</span>
                      <span style={{color: C.alu, fontWeight: 700}}>→</span>
                      <span
                        style={{
                          width: 34,
                          height: 34,
                          backgroundColor: s.px.colorHex,
                          border: `1px solid ${C.ink}`,
                          display: 'inline-block',
                        }}
                      />
                      <span style={{color: C.ink, fontWeight: 700}}>{s.px.colorHex}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{height: 1, backgroundColor: C.line, margin: '24px 0'}} />

            <div
              style={{
                paddingLeft: 20,
                borderLeft: `4px solid ${indepFlash > 0.1 ? C.alu : C.ink}`,
              }}
            >
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 13.5,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: indepFlash > 0.1 ? C.alu : C.ink2,
                }}
              >
                SPEC 02 // ZERO DATA DEPENDENCY
              </div>
              <div style={{marginTop: 8, fontSize: 26, fontWeight: 700, color: C.ink}}>
                像素之间没有任何读写依赖
              </div>
              <div style={{marginTop: 12, fontSize: 19.5, color: C.ink2, lineHeight: 1.62}}>
                替换第 0 号像素无需等待第 255 号像素的结果。所有像素按自身编号独立寻址，可直接映射到多条并行硬件通道同时写入。
              </div>
            </div>
          </CeramicCard>
        </div>
      </StageBeat>
    </>
  );
};
