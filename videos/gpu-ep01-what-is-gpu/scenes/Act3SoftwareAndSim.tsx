import React from 'react';
import {CeramicCard, HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  MONO,
  OBJ_COLORS as C,
  PixelGridView,
  SerialTraceStrip,
  SvgDefs,
  SvgText as T,
  ThroughputTimelineView,
} from '../model/objects';
import {
  CPU_SPEC,
  GPU_SPEC,
  PIXEL_COUNT,
  TOTAL_AREA_BCE,
  parallelStateAt,
  serialStateAt,
  simulateParallel,
  simulateSerial,
} from '../model/sim';

const SERIAL_CPU = simulateSerial(CPU_SPEC);
const SERIAL_GPU = simulateSerial(GPU_SPEC);
const PARALLEL_CPU = simulateParallel(CPU_SPEC);
const PARALLEL_GPU = simulateParallel(GPU_SPEC);

export const Act3SoftwareAndSim: React.FC = () => {
  const {at, fps, progress} = useTimeline();

  // Beat 7: 软件视角 — CPU for 循环逐步扫描 256 像素
  const swCpuSpan = Math.max(fps * 3, at('sw_gpu') - at('sw_cpu') - Math.round(fps * 0.4));
  const cpuLoopProg = progress('sw_cpu', swCpuSpan);
  const cpuLoopDone = Math.min(PIXEL_COUNT, Math.floor(cpuLoopProg * 64) * 4);

  // Beat 8: 软件视角 — GPU Kernel 一次性派发 256 条线程
  const gpuLaunchProg = progress('sw_launch', fps * 1.1);
  const gpuLaunchDone = gpuLaunchProg > 0.28 ? PIXEL_COUNT : 0;

  // Beat 9: 等面积 64 BCE 串行推演 — 5 条 C 指令（0 -> 20 拍）
  const serialSpan = Math.max(fps * 4, at('serial_result') - at('run_serial'));
  const serialClockProg = progress('run_serial', serialSpan);
  const serialCycle = serialClockProg * SERIAL_GPU.totalCycles;
  const cpuSer = serialStateAt(CPU_SPEC, serialCycle);
  const gpuSer = serialStateAt(GPU_SPEC, serialCycle);

  // Beat 10: 等面积 64 BCE 并行推演 — 256 像素艺术照片替换
  // 第一阶段精确走到第 16 拍（定格展示 GPU 16 拍完成全部 256 像素 vs CPU 完成 64 像素），
  // 第二阶段在旁白读完第 16 拍截面后继续推进到第 64 拍。
  const phase1Span = Math.max(fps * 2, at('gpu_finish') - at('run_parallel') - Math.round(fps * 0.3));
  const phase1 = progress('run_parallel', phase1Span);
  const phase2 = progress('gpu_finish', fps * 4.5, fps * 2.2);
  const parallelCycle = phase1 * 16 + phase2 * (PARALLEL_CPU.totalCycles - 16);
  const cpuPar = parallelStateAt(CPU_SPEC, parallelCycle);
  const gpuPar = parallelStateAt(GPU_SPEC, parallelCycle);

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

      {/* ── Beat 8：软件视角（GPU 单像素核函数） ── */}
      <StageBeat from="sw_gpu" to="seg5_sim_serial">
        <HeroHeading
          kicker="03 / PROGRAMMING MODEL · GPU 并行核函数"
          kickerColor={C.alu}
          title="GPU 代码模型：核函数定义单像素替换，一次派发 256 条线程"
          subtitle="每条线程通过全局编号定位像素下标，映射到片上并行通道同时写入"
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
                CUDA 核函数与并发网格启动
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
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  out[i] = lut[i];
}

// 主机一次派发 4 × 64 = 256 条并行线程
replace_gpu<<<4, 64>>>(lut, out);`}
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

      {/* ── Beat 9：等面积 BCE 理论推演 1 — 5 条 C 指令串行轨迹（CPU 5 拍 vs GPU 20 拍） ── */}
      <StageBeat from="seg5_sim_serial" to="seg6_sim_parallel">
        <HeroHeading
          kicker="04 / ISO-AREA ANALYSIS · HILL & MARTY (2008)"
          title="等面积串行推演（64 BCE）：CPU 耗时 5 拍，GPU 耗时 20 拍"
          subtitle="统一标准：同制程同面积 N = 64 BCE · Pollack 定律 perf(r) = √r · 串行并发度恒为 1"
        />
        <CeramicCard style={{width: 1808, padding: '24px 34px'}}>
          <svg width={1740} height={684} viewBox="0 0 1740 684">
            <SvgDefs />
            {/* 顶部等面积统一标准声明条 */}
            <rect x={0} y={0} width={1740} height={58} rx={0} fill={C.faint} stroke={C.line} strokeWidth={1} />
            <rect x={0} y={0} width={4} height={58} rx={0} fill={C.ink} />
            <T x={22} y={24} s={13} w={700} c={C.cobalt} m>
              {`UNIFIED ISO-AREA STANDARD // HILL & MARTY (IEEE COMPUTER, 2008) · TOTAL AREA = ${TOTAL_AREA_BCE} BCE · POLLACK'S RULE: Perf(r) = √r`}
            </T>
            <T x={22} y={46} s={15.5} w={600} c={C.ink}>
              CPU：4 颗 × 16 BCE 大核（单核速度 √16 = 4×，单步 1 拍）  ｜  GPU：64 颗 × 1 BCE 基础核（单核速度 √1 = 1×，单步 4 拍）
            </T>

            {/* 顶部实时 5 条真实 C 指令推进对照 */}
            <T x={0} y={96} s={16.5} w={700} c={C.cobalt} m>
              {`CPU TRACE // 已完成 ${cpuSer.completed}/5 条指令`}
            </T>
            <SerialTraceStrip
              x={0}
              y={110}
              width={842}
              completedCount={cpuSer.completed}
              activeStep={cpuSer.activeStep}
              accent={C.cobalt}
            />

            <T x={898} y={96} s={16.5} w={700} c={C.alu} m>
              {`GPU TRACE // 已完成 ${gpuSer.completed}/5 条指令（其余 63 颗基础核闲置）`}
            </T>
            <SerialTraceStrip
              x={898}
              y={110}
              width={842}
              completedCount={gpuSer.completed}
              activeStep={gpuSer.activeStep}
              accent={C.alu}
            />

            <line x1={0} y1={212} x2={1740} y2={212} stroke={C.line} strokeWidth={1.2} />

            {/* 中央统一时钟标尺 */}
            <ThroughputTimelineView
              mode="serial"
              x={0}
              y={246}
              width={1740}
              currentCycle={serialCycle}
            />

            {/* 底部结论条 */}
            <rect x={0} y={612} width={1740} height={60} rx={0} fill={C.faint} stroke={C.hair} strokeWidth={1} />
            <rect x={0} y={612} width={4} height={60} rx={0} fill={C.cobalt} />
            <T x={24} y={649} s={19.5} w={700} c={C.ink}>
              {`等面积 64 BCE 约束下：串行并发度恒为 1 · CPU 耗时 ${SERIAL_CPU.totalCycles} 拍，GPU 耗时 ${SERIAL_GPU.totalCycles} 拍（CPU 精确快 √16 = 4 倍）`}
            </T>
          </svg>
        </CeramicCard>
      </StageBeat>

      {/* ── Beat 10：等面积 BCE 理论推演 2 — 256 像素艺术照片并行替换（CPU 64 拍 vs GPU 16 拍） ── */}
      <StageBeat from="seg6_sim_parallel" to="seg7_latency_hiding">
        <HeroHeading
          kicker="04 / ISO-AREA ANALYSIS · 256 像素艺术肖像并行替换"
          kickerColor={C.alu}
          title="等面积并行推演（64 BCE）：GPU 16 拍完成，CPU 耗时 64 拍"
          subtitle="第 16 拍截面：GPU 4 批完成全部 256 像素；CPU 完成 16 批共 64 像素"
        />
        <CeramicCard accentColor={C.alu} style={{width: 1808, padding: '22px 34px'}}>
          <svg width={1740} height={748} viewBox="0 0 1740 748">
            <SvgDefs />
            {/* 上方双画幅 16×16 艺术肖像实时替换对比 */}
            <T x={0} y={20} s={16.5} w={700} c={C.cobalt} m>
              {`CPU (4 × 16 BCE · 64 BATCHES) // 已完成 ${cpuPar.completed}/${PIXEL_COUNT} 像素`}
            </T>
            <PixelGridView
              x={8}
              y={36}
              cellW={19.5}
              cellH={19.5}
              gap={0.9}
              completedCount={cpuPar.completed}
              activeStart={cpuPar.activeStart}
              activeEnd={cpuPar.activeEnd}
              activeTone="cobalt"
              showFrameLabel={false}
            />
            <T x={356} y={136} s={16} w={700} c={C.cobalt} m>
              AGGREGATE THROUGHPUT
            </T>
            <T x={356} y={176} s={34} w={700} c={C.ink} m>
              4 × √16 = 16×
            </T>
            <T x={356} y={214} s={16.5} c={C.ink2}>
              每批 4 像素 × 1 拍
            </T>
            <T x={356} y={244} s={16.5} c={C.ink2}>
              64 批总耗时 64 拍
            </T>

            <line x1={870} y1={16} x2={870} y2={358} stroke={C.hair} strokeWidth={1} />

            <T x={906} y={20} s={16.5} w={700} c={C.alu} m>
              {`GPU (64 × 1 BCE · 4 BATCHES) // 已完成 ${gpuPar.completed}/${PIXEL_COUNT} 像素`}
            </T>
            <PixelGridView
              x={914}
              y={36}
              cellW={19.5}
              cellH={19.5}
              gap={0.9}
              completedCount={gpuPar.completed}
              activeStart={gpuPar.completed < PIXEL_COUNT ? gpuPar.activeStart : -1}
              activeEnd={gpuPar.completed < PIXEL_COUNT ? gpuPar.activeEnd : -1}
              activeTone="alu"
              showFrameLabel={false}
            />
            <T x={1262} y={136} s={16} w={700} c={C.alu} m>
              AGGREGATE THROUGHPUT
            </T>
            <T x={1262} y={176} s={34} w={700} c={C.alu} m>
              64 × √1 = 64×
            </T>
            <T x={1262} y={214} s={16.5} c={C.ink2}>
              每批 64 像素 × 4 拍
            </T>
            <T x={1262} y={244} s={16.5} c={C.ink2}>
              4 批总耗时 16 拍（GPU 快 4×）
            </T>

            <line x1={0} y1={374} x2={1740} y2={374} stroke={C.line} strokeWidth={1.2} />

            {/* 下方统一时钟标尺 */}
            <ThroughputTimelineView
              mode="parallel"
              x={0}
              y={396}
              width={1740}
              currentCycle={parallelCycle}
            />

            <rect x={0} y={688} width={1740} height={54} rx={0} fill={C.faint} stroke={C.hair} strokeWidth={1} />
            <rect x={0} y={688} width={4} height={54} rx={0} fill={C.alu} />
            <T x={24} y={722} s={18.5} w={700} c={C.ink}>
              {`同面积 64 BCE 理论下界：GPU ${PARALLEL_GPU.totalCycles} 拍 vs CPU ${PARALLEL_CPU.totalCycles} 拍（GPU 快 4×）；真实 GPU 共享控制逻辑进一步压低单通道面积，优势更高`}
            </T>
          </svg>
        </CeramicCard>
      </StageBeat>
    </>
  );
};
