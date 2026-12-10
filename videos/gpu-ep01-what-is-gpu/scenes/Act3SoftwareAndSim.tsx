import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  IsoAreaPollackChartView,
  MONO,
  OBJ_COLORS as C,
  PixelGridView,
  SvgDefs,
} from '../model/objects';
import {PIXEL_COUNT} from '../model/sim';

export const Act3SoftwareAndSim: React.FC = () => {
  const {f, at, fps, progress} = useTimeline();

  // Beat 7: 软件视角 — CPU for 循环逐步扫描 256 像素
  const swCpuSpan = Math.max(fps * 3, at('sw_gpu') - at('sw_cpu') - Math.round(fps * 0.4));
  const cpuLoopProg = progress('sw_cpu', swCpuSpan);
  const cpuLoopDone = Math.min(PIXEL_COUNT, Math.floor(cpuLoopProg * 64) * 4);

  // Beat 8: 软件视角 — GPU Kernel 一次性派发 256 条线程（单块 threadIdx.x 模型，第 3 集再扩展多块坐标）
  const gpuLaunchProg = progress('sw_launch', fps * 1.1);
  const gpuLaunchDone = gpuLaunchProg > 0.28 ? PIXEL_COUNT : 0;

  // Beat 9: 论文级 Pollack 定律 + 64 BCE 等面积曲线与解析表联动焦点
  const highlightMode: 'curves' | 'serial' | 'parallel' | 'all' =
    f >= at('iso_parallel_case')
      ? 'parallel'
      : f >= at('iso_serial_case')
        ? 'serial'
        : 'curves';

  return (
    <>
      {/* ── Beat 7：软件视角（CPU 顺序循环） ── */}
      <StageBeat from="seg4_software" to="sw_gpu">
        <HeroHeading
          kicker="03 / PROGRAMMING MODEL · CPU 顺序循环"
          title="CPU 代码模型：for 循环按顺序遍历 256 个像素下标"
          subtitle="外层循环递增下标 i，由 4 颗大核分 64 批依次写入目标色彩"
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
          <CeramicCard
            accentColor={C.cobalt}
            style={{
              width: 976,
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
                  color: C.cobalt,
                }}
              >
                HOST CODE // SEQUENTIAL FOR-LOOP
              </div>
              <div style={{marginTop: 8, fontSize: 28, fontWeight: 700, color: C.ink}}>
                C++ 顺序遍历替换实现
              </div>
              <pre
                style={{
                  margin: '24px 0 0',
                  padding: '28px 30px',
                  borderRadius: 0,
                  background: C.faint,
                  borderLeft: `4px solid ${C.cobalt}`,
                  fontFamily: MONO,
                  fontSize: 22,
                  lineHeight: 1.78,
                  color: C.ink,
                  overflow: 'hidden',
                }}
              >
                {`void replace_cpu(const RGB* lut, RGB* out) {
  for (int i = 0; i < 256; i++) {
    out[i] = lut[i];
  }
}`}
              </pre>
            </div>
            <div
              style={{
                paddingTop: 22,
                borderTop: `1px solid ${C.hair}`,
                fontSize: 20,
                color: C.ink2,
                lineHeight: 1.62,
              }}
            >
              4 颗大核每批处理 4 个像素，共拆成 64 批从{' '}
              <code style={{fontFamily: MONO, fontWeight: 700}}>i = 0</code> 依次扫描到{' '}
              <code style={{fontFamily: MONO, fontWeight: 700}}>i = 255</code>。
            </div>
          </CeramicCard>

          <CeramicCard
            style={{
              width: 796,
              padding: '22px 34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={728} height={744} viewBox="0 0 728 744">
              <SvgDefs />
              <PixelGridView
                x={20}
                y={10}
                cellW={43}
                cellH={43}
                gap={1.2}
                completedCount={cpuLoopDone}
                activeStart={cpuLoopDone}
                activeEnd={Math.min(PIXEL_COUNT, cpuLoopDone + 4)}
                activeTone="cobalt"
              />
            </svg>
          </CeramicCard>
        </div>
      </StageBeat>

      {/* ── Beat 8：软件视角（GPU 单像素核函数，单块 256 线程模型） ── */}
      <StageBeat from="sw_gpu" to="seg5_iso_area_analysis">
        <HeroHeading
          kicker="03 / PROGRAMMING MODEL · GPU 并行核函数"
          kickerColor={C.alu}
          title="GPU 核函数模型：单像素算子一次派发 256 条线程"
          subtitle="每条线程以内置编号 threadIdx.x 定位像素下标，映射到片上并行通道同时写入"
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
          <CeramicCard
            accentColor={C.alu}
            style={{
              width: 976,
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
                DEVICE KERNEL // CUDA SIMT DISPATCH
              </div>
              <div style={{marginTop: 8, fontSize: 28, fontWeight: 700, color: C.ink}}>
                CUDA 核函数与单块 256 线程启动
              </div>
              <pre
                style={{
                  margin: '24px 0 0',
                  padding: '26px 28px',
                  borderRadius: 0,
                  background: C.faint,
                  borderLeft: `4px solid ${C.alu}`,
                  fontFamily: MONO,
                  fontSize: 20.5,
                  lineHeight: 1.74,
                  color: C.ink,
                  overflow: 'hidden',
                }}
              >
                {`__global__ void replace_gpu(const RGB* lut, RGB* out) {
  int i = threadIdx.x;
  out[i] = lut[i];
}

// 主机一次派发 256 条并行线程
replace_gpu<<<1, 256>>>(lut, out);`}
              </pre>
            </div>
            <div
              style={{
                paddingTop: 22,
                borderTop: `1px solid ${C.hair}`,
                fontSize: 20,
                color: C.alu,
                fontWeight: 700,
              }}
            >
              256 条线程按编号独立定位各自像素，一次性提交至 GPU 并行执行。
            </div>
          </CeramicCard>

          <CeramicCard
            accentColor={C.alu}
            style={{
              width: 796,
              padding: '22px 34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={728} height={744} viewBox="0 0 728 744">
              <SvgDefs />
              <PixelGridView
                x={20}
                y={10}
                cellW={43}
                cellH={43}
                gap={1.2}
                completedCount={gpuLaunchDone}
                activeStart={gpuLaunchProg > 0.05 ? 0 : -1}
                activeEnd={gpuLaunchProg > 0.05 ? PIXEL_COUNT : -1}
                activeTone="alu"
              />
            </svg>
          </CeramicCard>
        </div>
      </StageBeat>

      {/* ── Beat 9：论文级 Hill & Marty (2008) 64 BCE + Pollack 定律曲线与解析表 ── */}
      <StageBeat from="seg5_iso_area_analysis" to="seg7_latency_hiding">
        <HeroHeading
          kicker="04 / ISO-AREA ANALYSIS · HILL & MARTY (2008)"
          title="等面积 64 BCE 定量曲线：串行靠大核，并行靠阵列"
          subtitle="同制程同面积 N = 64 BCE · Pollack 定律 perf(r) = √r · 解析对照串行与并行两类负载"
        />
        <CeramicCard style={{width: 1808, padding: '26px 34px'}}>
          <svg width={1740} height={684} viewBox="0 0 1740 684">
            <SvgDefs />
            <IsoAreaPollackChartView
              x={0}
              y={0}
              width={1740}
              height={680}
              highlightMode={highlightMode}
            />
          </svg>
        </CeramicCard>
      </StageBeat>
    </>
  );
};
