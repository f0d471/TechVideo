# 课程资料与证据边界

[课程表](../curriculum.md) · [本地资料库](../../../Raw/AI_Infra/GPU_Architecture/) · [哈希清单](inventory.json) · [RTL 路线](lab.md)

本页登记备课入口。集号表示建议使用范围。只有成片中实际展示、标明位置并解释过的内容，才进入[现行章节索引](../coverage.md)。集级引用仍需拆到具体节点。现有六组资料中，01–04 是原资料，05 是 Vortex，06 含补充 PDF 和网页正文。网页快照为 UTF-8 文本，保留 HTML 或上游 README 标记，图片和样式可能需要在线查看。SHA-256 标识本地副本。文档索引与硬件实现可能跨版本，开拍前固定对应的目标、软件版本和适用条件。

[按资料反查实际章节](../research/reverse.md) · [证据使用与待补字段](../research/methodology.md)

## 备课索引

| 编号 | 本地文件 | EP | 定位与用途 | 上游 |
| --- | --- | --- | --- | --- |
| S01 | [Hill_Marty_2008_Amdahls_Law_Multicore.pdf](../../../Raw/AI_Infra/GPU_Architecture/03_papers_and_patents/Hill_Marty_2008_Amdahls_Law_Multicore.pdf) | 01, 67 | 等面积预算和串行比例，图 1 的前提 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S02 | [ETH_Mutlu_Fall2025_Lec29a_SIMD.pdf](../../../Raw/AI_Infra/GPU_Architecture/04_university_lectures/ETH_Mutlu_Fall2025_Lec29a_SIMD.pdf) | 01, 06 | 向量通路和元素数 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S03 | [ETH_Mutlu_Fall2025_Lec29b_GPU.pdf](../../../Raw/AI_Infra/GPU_Architecture/04_university_lectures/ETH_Mutlu_Fall2025_Lec29b_GPU.pdf) | 01, 05, 07 | 线程组织与等待 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S04 | [ETH_Mutlu_Spring2026_Lec20b_GPU_Programming.pdf](../../../Raw/AI_Infra/GPU_Architecture/04_university_lectures/ETH_Mutlu_Spring2026_Lec20b_GPU_Programming.pdf) | 01, 02, 03, 04, 05 | 工作映射与程序示例 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S05 | [Caltech_CS179_2020_Lec04_GPU_Memory_Systems.pdf](../../../Raw/AI_Infra/GPU_Architecture/04_university_lectures/Caltech_CS179_2020_Lec04_GPU_Memory_Systems.pdf) | 10, 11, 12, 15 | 请求、缓存和访存布局 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S06 | [NVIDIA_Ada_AD102_Whitepaper.pdf](../../../Raw/AI_Infra/GPU_Architecture/01_nvidia_whitepapers/NVIDIA_Ada_AD102_Whitepaper.pdf) | 02, 04, 05, 07, 09, 17 | 资源总量、SM 图和显存接口，区分全芯与具体 SKU | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S07 | [NVIDIA_Ampere_GA100_Whitepaper.pdf](../../../Raw/AI_Infra/GPU_Architecture/01_nvidia_whitepapers/NVIDIA_Ampere_GA100_Whitepaper.pdf) | 12, 17, 58, 60 | GA100 的 L2、HBM 与异步复制 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S08 | [NVIDIA_Fermi_GF100_Whitepaper.pdf](../../../Raw/AI_Infra/GPU_Architecture/01_nvidia_whitepapers/NVIDIA_Fermi_GF100_Whitepaper.pdf) | 02, 05, 41 | 早期工作派发与图形计算组织 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S09 | [NVIDIA_Volta_GV100_Whitepaper.pdf](../../../Raw/AI_Infra/GPU_Architecture/01_nvidia_whitepapers/NVIDIA_Volta_GV100_Whitepaper.pdf) | 08, 58 | 图 21 的线程进度及初代 Tensor Core | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S10 | [CUDA_C_Programming_Guide.pdf](../../../Raw/AI_Infra/GPU_Architecture/02_nvidia_cuda_docs/CUDA_C_Programming_Guide.pdf) | 01, 02, 03, 04, 05, 06, 07, 08, 10, 14, 21, 23, 45, 48 | CUDA 13.4，线程、内存空间、协作与运行时接口 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S11 | [CUDA_C_Best_Practices_Guide.pdf](../../../Raw/AI_Infra/GPU_Architecture/02_nvidia_cuda_docs/CUDA_C_Best_Practices_Guide.pdf) | 01, 03, 04, 11, 14, 15, 34, 37, 38, 50, 54, 67 | 13.5，§4.1.3、§10.2.1、计时与优化循环 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S12 | [CUDA_Compiler_Driver_NVCC.pdf](../../../Raw/AI_Infra/GPU_Architecture/02_nvidia_cuda_docs/CUDA_Compiler_Driver_NVCC.pdf) | 03, 29, 31, 33 | NVCC 13.5，设备链接、目标映像、ptxas 资源报告 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S13 | [PTX_ISA.pdf](../../../Raw/AI_Infra/GPU_Architecture/02_nvidia_cuda_docs/PTX_ISA.pdf) | 03, 05, 06, 08, 10, 20, 22, 30, 58, 60 | 8.5，状态空间、内存模型、atom、mma。仅解释该版本所列目标 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S14 | [US8108625B1_NVIDIA_Shared_Memory_Bank.pdf](../../../Raw/AI_Infra/GPU_Architecture/03_papers_and_patents/US8108625B1_NVIDIA_Shared_Memory_Bank.pdf) | 15 | 共享存储专利作为可选结构，不代表在售芯片实现 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S15 | [Williams_Waterman_Patterson_2008_Roofline.pdf](../../../Raw/AI_Infra/GPU_Architecture/03_papers_and_patents/Williams_Waterman_Patterson_2008_Roofline.pdf) | 53 | UCB/EECS-2008-134 技术报告，算术强度和上界 | [原库说明](../../../Raw/AI_Infra/GPU_Architecture/README.md) |
| S16 | [CUDA_Binary_Utilities.pdf](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/CUDA_Binary_Utilities.pdf) | 03, 08, 09, 30, 33 | 13.5，cuobjdump 与 nvdisasm 参数和指令分类 | [来源](https://docs.nvidia.com/cuda/pdf/CUDA_Binary_Utilities.pdf) |
| S17 | [Floating_Point_on_NVIDIA_GPU.pdf](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Floating_Point_on_NVIDIA_GPU.pdf) | 01, 26, 57 | 13.5，FMA、舍入、点积和误差 | [来源](https://docs.nvidia.com/cuda/pdf/Floating_Point_on_NVIDIA_GPU.pdf) |
| S18 | [ProfilingGuide.pdf](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/ProfilingGuide.pdf) | 11, 12, 27, 31, 32, 50, 52, 53, 54, 59 | Memory Chart、Warp State、重放和指标分母 | [来源](https://docs.nvidia.com/nsight-compute/ProfilingGuide/) |
| S19 | [Hopper_Tuning_Guide.pdf](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Hopper_Tuning_Guide.pdf) | 57, 58, 60 | §1.4.1.2，TMA 的适用代际和资源条件 | [来源](https://docs.nvidia.com/cuda/hopper-tuning-guide/) |
| S20 | [rdna4-instruction-set-architecture.pdf](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/rdna4-instruction-set-architecture.pdf) | 06, 33 | Wave32、Wave64 与操作数，跨厂商对照 | [来源](https://gpuopen.com/download/rdna4-instruction-set-architecture.pdf) |
| S21 | [FlashAttention-2205.14135.pdf](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/FlashAttention-2205.14135.pdf) | 62 | 算法 1，分块与在线归一化 | [来源](https://arxiv.org/abs/2205.14135) |
| S22 | [Stanford_CS149.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Stanford_CS149.html.txt) | 01, 34, 35, 36, 39, 40, 54 | 2025 秋季课程表和作业入口，非全套讲义 | [来源](https://gfxcourses.stanford.edu/cs149/fall25/) |
| S23 | [ComputeSanitizer.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/ComputeSanitizer.html.txt) | 19, 21, 50 | memcheck、racecheck、synccheck 的适用范围 | [来源](https://docs.nvidia.com/compute-sanitizer/ComputeSanitizer/) |
| S24 | [CUDA_Advanced_Kernels.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/CUDA_Advanced_Kernels.html.txt) | 19, 20, 21, 22, 23 | 作用域、协作与同步 | [来源](https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/advanced-kernel-programming.html) |
| S25 | [CUDA_Memory_Model.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/CUDA_Memory_Model.html.txt) | 19, 20, 22 | CCCL 在线开发版，atomicity、thread scope 和同步示例，制作前对照目标版本 | [来源](https://nvidia.github.io/cccl/unstable/libcudacxx/extended_api/memory_model.html) |
| S26 | [CUDA_Unified.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/CUDA_Unified.html.txt) | 04, 18, 49 | 数据迁移、访问能力与平台限制 | [来源](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/unified-memory.html) |
| S27 | [CUDA_Async.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/CUDA_Async.html.txt) | 04, 47, 48, 51, 65 | 跨流依赖、并发条件和事件 | [来源](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/asynchronous-execution.html) |
| S28 | [CUDA_Graphs.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/CUDA_Graphs.html.txt) | 48, 56 | 捕获、实例化与执行 | [来源](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/cuda-graphs.html) |
| S29 | [CUDA_Multi_GPU.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/CUDA_Multi_GPU.html.txt) | 49, 63, 64 | 设备选择、对等访问与同步 | [来源](https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/multi-gpu-systems.html) |
| S30 | [CUTLASS_GEMM.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/CUTLASS_GEMM.html.txt) | 59, 60 | 分层分块、流水与尾处理 | [来源](https://docs.nvidia.com/cutlass/latest/media/docs/cpp/efficient_gemm.html) |
| S31 | [Linux_DRM_MM.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Linux_DRM_MM.html.txt) | 18, 45, 49 | GPU VA Manager，区分 Linux 通用框架与厂商驱动 | [来源](https://docs.kernel.org/gpu/drm-mm.html) |
| S32 | [Linux_DMA.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Linux_DMA.html.txt) | 04, 47 | DMA 映射、地址域和方向 | [来源](https://docs.kernel.org/core-api/dma-api-howto.html) |
| S33 | [NVIDIA_Kernel.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/NVIDIA_Kernel.html.txt) | 45, 46 | 开源内核模块 README，待固定源码版本与调用点 | [来源](https://raw.githubusercontent.com/NVIDIA/open-gpu-kernel-modules/main/README.md) |
| S34 | [LLVM_NVPTX.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/LLVM_NVPTX.html.txt) | 29, 30, 32 | LLVM NVPTX 后端与地址空间。不能据此推断 nvcc 内部算法 | [来源](https://llvm.org/docs/NVPTXUsage.html) |
| S35 | [Ramulator2.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Ramulator2.html.txt) | 16, 17 | Ramulator 2.1 使用说明，未安装或实跑模拟器 | [来源](https://raw.githubusercontent.com/CMU-SAFARI/ramulator2/main/README.md) |
| S36 | [Vulkan_Raster.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Vulkan_Raster.html.txt) | 02, 41 | 光栅化规则、覆盖样本 | [来源](https://docs.vulkan.org/spec/latest/chapters/primsrast.html) |
| S37 | [Vulkan_Fragments.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Vulkan_Fragments.html.txt) | 02, 43 | 片元测试与顺序限制 | [来源](https://docs.vulkan.org/spec/latest/chapters/fragops.html) |
| S38 | [Vulkan_Blend.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Vulkan_Blend.html.txt) | 02, 43, 44 | 颜色混合、附件读写 | [来源](https://docs.vulkan.org/spec/latest/chapters/framebuffer.html) |
| S39 | [GPU_Gems_Scan.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/GPU_Gems_Scan.html.txt) | 35 | 第 39 章，前缀和推导。历史实现需按目标设备重测 | [来源](https://developer.nvidia.com/gpugems/gpugems3/part-vi-gpu-computing/chapter-39-parallel-prefix-sum-scan-cuda) |
| S40 | [cuSPARSE.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/cuSPARSE.html.txt) | 39 | 12.6 CSR 格式，行偏移与列号约束 | [来源](https://docs.nvidia.com/cuda/cusparse/storage-formats.html) |
| S41 | [PyTorch_CUDA.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/PyTorch_CUDA.html.txt) | 48, 55, 56, 57, 61 | 2.15 CUDA semantics，流、存储分配器、精度开关 | [来源](https://docs.pytorch.org/docs/2.15/notes/cuda.html) |
| S42 | [PT_DDP.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/PT_DDP.html.txt) | 66 | 分桶、梯度与同步，按目标版本复核 | [来源](https://docs.pytorch.org/docs/2.15/notes/ddp.html) |
| S43 | [Triton_Matmul.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/Triton_Matmul.html.txt) | 59, 61 | 矩阵乘分块映射和自动调参 | [来源](https://triton-lang.org/main/getting-started/tutorials/03-matrix-multiplication.html) |
| S44 | [NCCL_Collectives.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/NCCL_Collectives.html.txt) | 63, 64, 65, 66 | 集合操作的输入、输出与 rank 约束 | [来源](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html) |
| S45 | [NCCL_Tests.html.txt](../../../Raw/AI_Infra/GPU_Architecture/06_course_references/NCCL_Tests.html.txt) | 64, 65, 67 | algbw 与 busbw 的定义，不能代替物理链路计数器 | [来源](https://raw.githubusercontent.com/NVIDIA/nccl-tests/master/doc/PERFORMANCE.md) |

## 证据的使用方式

- 接口保证从对应版本规范中找。白皮书只支持公开的芯片配置和结构。专利、推导模型与开源实现各自标明身份。模型覆盖范围必须小于或等于它实际验证的范围。
- 一次运行记录输入、编译器与参数、设备、二进制、观测点和反例。反汇编说明这次生成了什么。能否推断时序取决于额外的测量或 RTL 证据。
- 原图与摘录记录文档版本、印刷页与 PDF 页、图表编号、裁剪范围、版权和用途。网页取章节标题与版本。源码记录仓库、提交、路径、符号、有效行区间和条件编译项。画面内先读原件，再标出直觉模型。
- 手册中没说清楚的部分保留为待核问题。实验没有出现错误无法证明内存顺序总是成立。没有对应硬件时展示文档或模拟结果，报告明确写出缺测项。

## 开拍前仍需补齐的资料

| 优先级 | 对应集 | 必须再核对的材料 |
| --- | --- | --- |
| 第一批 | 10–18 | 选定 DRAM 型号或仿真配置的时序表、地址映射、控制器策略。固定 Ramulator 代码与配置。核对 SM 实测权限及访问指标名称 |
| 第一批 | 19–28 | 选定 CUDA 与 CCCL 稳定版本的内存模型，对照 PTX 版本；固定 RISC-V ISA 和 Vortex 构建配置，报告可运行的测试与波形 |
| 第二批 | 29–40 | [LLVM LangRef](https://llvm.org/docs/LangRef.html)、[CCCL 源码](https://github.com/NVIDIA/cccl) 及具体算法实现、PMPP 对应章节与课程作业。先写顺序参考解 |
| 第二批 | 41–49 | [Vulkan 采样规范](https://docs.vulkan.org/spec/latest/chapters/textures.html)、Arm 具体 GPU 技术资料、[CUDA Driver API](https://docs.nvidia.com/cuda/cuda-driver-api/)、[MPS](https://docs.nvidia.com/deploy/mps/) 与 [MIG](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/)。驱动 README 不能替代实际源码 |
| 第三批 | 50–62 | [Nsight Systems](https://docs.nvidia.com/nsight-systems/UserGuide/)、[PyTorch 源码](https://github.com/pytorch/pytorch)、[CUTLASS](https://github.com/NVIDIA/cutlass)、[Triton](https://github.com/triton-lang/triton) 的版本与调用点。Hopper 资料和实机测试分开，记录库选择与图断点 |
| 第三批 | 63–67 | [NCCL 源码](https://github.com/NVIDIA/nccl)、[nccl-tests](https://github.com/NVIDIA/nccl-tests)、真实设备对拓扑与多机环境。单卡只验数学参考和调度模型 |

主干教材 PMPP、Aamodt、Hennessy 与 Patterson、Weste 与 Harris 用于校核概念顺序。需通过合法馆藏或授权版本确认章节。课程表列出的其他书籍、厂商和项目也不得默认为已下载。
