import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  CompleteVecAddCodeView,
  EP04_FIG_ASPECTS,
  NsightFourTrackWaveformView,
  ScientificResidencyPlotView,
} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';

const SOURCES = sourcesJson as FigureSource[];
const FIG_COPY = SOURCES.find((s) => s.id === 'nv-copy-kernel-timeline')!;

export const Act5NsightAndScaling: React.FC = () => {
  const {f, at, fps, progress} = useTimeline();

  const playSpan = Math.max(fps * 6, at('official_copy_overlap') - at('nsight_h2d'));
  const playheadMs = f < at('nsight_h2d') ? 0.14 : Math.min(8.2, 0.14 + progress('nsight_h2d', playSpan) * 8.1);

  const scaleSpan = Math.max(fps * 4, at('unit2_ep05_bridge') - at('scaling_curves'));
  const maxK = Math.max(10, Math.round(10 + progress('scaling_curves', scaleSpan) * 90));

  return (
    <>
      {/* Beat 5A: Full-Stage Crisp 36-Line vecAdd.cu */}
      <StageBeat from="seg5_complete_and_nsight" to="nsight_waveform">
        <HeroHeading
          kicker="05 / COMPLETE PROGRAM · 完整 36 行向量加法"
          title="完整 vecAdd.cu：五步串联分配、搬运、计算与回收"
          subtitle="N = 16,000,000 FP32（单数组 64 MB），启动 62,500 个线程块"
        />
        <CompleteVecAddCodeView width={1808} height={740} />
      </StageBeat>

      {/* Beat 5B: Full-Stage Nsight Systems 4-Track Hardware Waveform */}
      <StageBeat from="nsight_waveform" to="official_copy_overlap">
        <HeroHeading
          kicker="05 / NSIGHT SYSTEMS TRACE · 四轨真实硬件时序"
          title="Nsight 四轨实测：97.6% 耗时花在跨总线数据搬运"
          subtitle="H2D 5.12 ms + 核函数 0.192 ms + D2H 2.56 ms = 7.872 ms（有效计算仅 2.4%）"
        />
        <NsightFourTrackWaveformView width={1808} height={740} playheadMs={playheadMs} />
      </StageBeat>

      {/* Beat 5C: Full-Stage Official CUDA Copy-Compute Overlap Figure */}
      <StageBeat from="official_copy_overlap" to="seg6_scaling_and_unit2">
        <HeroHeading
          kicker="05 / STREAM OVERLAP · 拷贝与计算分段重叠"
          title="官方执行流优化：切块异步拷贝与核函数并行重叠"
          subtitle="DMA 拷贝引擎与 SM 计算核心物理分离，后续可通过多流重叠进一步隐藏传输延迟"
        />
        <div style={{width: 1808, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <FigurePlate
            episodeId="gpu-ep04-host-device-flow"
            source={FIG_COPY}
            width={1420}
            height={660}
            imageAspect={EP04_FIG_ASPECTS.copyTimeline}
            imgBackground="#FFFFFF"
            caption="NVIDIA CUDA Best Practices：将整块 Copy data + Execute 拆成多段异步重叠隐藏传输时间"
          />
        </div>
      </StageBeat>

      {/* Beat 6: Full-Stage Paper-Grade Scaling Plot (K = 1..100) */}
      <StageBeat from="seg6_scaling_and_unit2">
        <HeroHeading
          kicker="06 / SCALING LAW · 算子常驻显存定量闭环"
          title="K=1..100 标度曲线：PyTorch 常驻显存加速 29.3×"
          subtitle="K=40 追平 50% 计算占比；K=100 省下 768 ms 往返，下一集拆解 62,500 块如何派发进 SM"
        />
        <ScientificResidencyPlotView width={1808} height={740} maxK={maxK} />
      </StageBeat>
    </>
  );
};
