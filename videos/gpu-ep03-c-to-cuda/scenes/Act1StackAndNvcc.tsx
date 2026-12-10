import React from 'react';
import {FigurePlate} from '../../../src/core/figure';
import {FigureSource} from '../../../src/core/figureMeta';
import {HeroHeading, StageBeat} from '../../../src/core/motion';
import {useTimeline} from '../../../src/core/timeline';
import {
  CppAnchorCodeView,
  DualDecoderWallView,
  EP03_FIG_ASPECTS,
  NvccDualBranchDiagram,
  QualifierRoutingView,
} from '../model/objects';
import sourcesJson from '../model/refs/sources.json';

const SOURCES = sourcesJson as FigureSource[];
const FIG_NVCC = SOURCES.find((s) => s.id === 'nvcc-compilation-flow')!;

export const Act1StackAndNvcc: React.FC = () => {
  const {f, at} = useTimeline();

  const spanQual = Math.max(60, at('nvcc_split_flow') - at('cuda_qualifiers'));
  const relQual = f - at('cuda_qualifiers');
  const activeQual: -1 | 0 | 1 | 2 =
    relQual < spanQual * 0.3 ? 0 : relQual < spanQual * 0.65 ? 1 : 2;

  return (
    <>
      {/* Beat 1A: Single-Focus Standard C++ Anchor (hello.cpp -> g++ -> CPU) */}
      <StageBeat from="seg1_cpp_to_nvcc" to="isa_decoder_wall">
        <HeroHeading
          kicker="01 / C++ ANCHOR · 从标准 C++ 出发"
          title="起点：五行标准 C++ 程序 hello.cpp"
          subtitle="经 g++ 编译为 x86 机器码，只在主机 CPU 单线程运行"
        />
        <CppAnchorCodeView width={1808} height={740} />
      </StageBeat>

      {/* Beat 1B: Single-Focus CPU vs GPU Instruction Decoder Hardware Barrier */}
      <StageBeat from="isa_decoder_wall" to="cuda_qualifiers">
        <HeroHeading
          kicker="01 / HARDWARE ISA BARRIER · 芯片指令集壁垒"
          title="两颗芯片的指令译码器互不认识对方机器码"
          subtitle="CPU 只识别 x86 / ARM 指令，GPU SM 只识别显卡原生指令 SASS"
        />
        <DualDecoderWallView width={1808} height={740} />
      </StageBeat>

      {/* Beat 1C: Single-Focus Three CUDA Function Qualifiers Routing */}
      <StageBeat from="cuda_qualifiers" to="nvcc_split_flow">
        <HeroHeading
          kicker="01 / FUNCTION QUALIFIERS · 三个函数修饰符"
          title="在 C++ 上增加三个标记，指明代码跑在哪颗芯片"
          subtitle="__host__ 留给 CPU，__global__ 由 CPU 启动在 GPU 并行跑，__device__ 专供显卡内部调用"
        />
        <QualifierRoutingView width={1808} height={740} activeQualIdx={activeQual} />
      </StageBeat>

      {/* Beat 1D: Official NVCC Diagram + Clean Vector Dual-Branch Split */}
      <StageBeat from="nvcc_split_flow" to="seg2_hello_sync_trap">
        <HeroHeading
          kicker="01 / NVCC COMPILATION · 双路编译与打包"
          title="改后缀 .cu 交给 nvcc：拆成两路编译再合为一体"
          subtitle="主机函数走 C++ 编译器生成 CPU 机器码，核函数先转 PTX 再汇编为显卡机器码"
        />
        <div style={{width: 1808, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 36}}>
          <FigurePlate
            episodeId="gpu-ep03-c-to-cuda"
            source={FIG_NVCC}
            width={780}
            height={680}
            imageAspect={EP03_FIG_ASPECTS.nvccFlow}
            imgBackground="#FFFFFF"
            caption="NVIDIA nvcc 官方双路编译与打包流程"
          />
          <NvccDualBranchDiagram width={992} height={680} />
        </div>
      </StageBeat>
    </>
  );
};
