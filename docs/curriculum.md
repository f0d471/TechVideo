# 正式系列课程表：《从零看懂 GPU 体系结构》

> **定位与技术栈坐标**：以**计算机体系结构（Computer Architecture）**为中轴，贯通**五层全栈垂直路径**：
> 1. **AI 框架与算法层**（PyTorch `tensor.to("cuda")` / 算子串联）
> 2. **CUDA C++ 编程模型层**（`__global__`、`<<<grid, block>>>`、`cudaMalloc` / `cudaMemcpy`）
> 3. **编译与目标指令集层**（本例主机 x86-64，设备 sm_89，区分 PTX、原生编码与 SASS）
> 4. **主机与设备互连层**（指针可访问性、复制与同步、命令队列和 DMA 路径示意）
> 5. **GPU 微架构与数字电路层**（GigaThread 调度器 $\to$ SM 流水线 / 寄存器堆 / SRAM / 显存控制器）
>
> **前置依赖**　第一单元从数组、循环、函数和指针出发，不要求先学 CUDA 或某种流水线。
>
> **当前制作记录**　[第一单元](unit1-architecture.md) · [第二单元](unit2-architecture.md) · [目录与版本关系](repository-map.md)。纸墨背景、封装与工程示意共享空间，技术标签和字幕可重复强化重点。EP01–09 的 ID 与 Studio 合成及实际工程目录一致。

---

## 一、系列叙事原则：第一性原理纵向穿透四步法

1. **先呈现可复现的现象**　先展示源代码和运行结果，再拆解产生结果的机制，最后归纳可迁移的原则。
2. **AI Infra / 软件演化（Minimal Language & API Extension）**：从零行基础写起，展示开发者最少需要补充哪些关键字、寄存器内置变量或运行时接口来绕开硬件限制。
3. **体系结构与数字 IC 硬件落地（Microarchitecture, Assembly & Signal Trace）**：沿着软件指令或访存请求向下穿透，打开硬件黑盒与真实汇编（流水线级间寄存器、写使能谓词、MMIO 地址比较器、DMA 状态机、调度器、SRAM Bank、交叉开关、脉动阵列等），严禁多段文字框 PPT 化。
4. **科学图表定量闭环（Analytical & Empirical Closure）**：使用论文级解析坐标图、二维 Core×Cycle 时空矩阵或 Nsight Systems 多轨时序图给出精确定量结论（禁用慢速玩具进度条伪装实测）。

---

## 二、两级公开权威参考资料架

单集制作时核查并留档一手公开资料至对应剧集的 `videos/<id>/model/refs/` 与 `MODEL.md`（标注 A/B/C/D 出处分级）：

### 第一级：系列主干教材、官方文档与架构白皮书
- **NVIDIA 官方教程与架构白皮书**：*CUDA C++ Programming Guide*、*CUDA C++ Best Practices Guide*、*CUDA Compiler Driver NVCC*、*NVIDIA Fermi (GF100)*、*Volta (GV100)*、*Ampere (GA100/GA102)*、*Ada Lovelace (AD102)* 与 *Hopper (GH100)* Whitepapers；CUTLASS / CuTe 官方文档。
- **经典并行计算与体系结构教材**：Kirk & Hwu, *Programming Massively Parallel Processors (PMPP, 4th Ed.)*；Hennessy & Patterson, *Computer Architecture: A Quantitative Approach*（Ch. 4 DLP / GPU）。
- **经典大学课程与里程碑论文**：Stanford CS149（Kayvon Fatahalian）、ETH Zürich（Onur Mutlu）、Hill & Marty (2008) *Amdahl's Law in the Multicore Era*、Lindholm et al. (2008) *NVIDIA Tesla*、Nickolls & Dally (2010) *The GPU Computing Era*、Williams et al. (2009) *Roofline*。
- **图形与移动端官方资料**：*Arm GPU Training Series*（Mali / Immortalis）与 Fabian Giesen《*A trip through the Graphics Pipeline*》。

### 第二级：微架构专著、开源 RTL 与系统协议
- **GPU 微架构专著**：Aamodt, Fung & Rogers, *General-Purpose Graphics Processor Architectures*。
- **开源 GPGPU / 图形硬件**：`vortexgpgpu/vortex`（RISC-V SIMT RTL）与 `Skybox`。
- **底层电路、专利与系统驱动**：NVIDIA 公开架构专利（如 `US 8,108,625 B1`）、Weste & Harris *CMOS VLSI Design*、PCIe / NVLink 公开架构文档、Linux Kernel DRM 驱动机制文档。

---

## 三、总课程表（6 个单元 · 21 集）

> **设计逻辑**：第一单元（Ep 01–04）零假设打穿全局认知与 CUDA 第一课（硬件分工 → 演进与全局架构 → 从 C++ 到核函数与汇编 → 设备内存与数据回传）；第二、三单元（Ep 05–13）深入 SIMT 核心内部与五级存储层次；第四、五单元（Ep 14–16）覆盖图形专用硬件与驱动命令环；第六单元（Ep 17–21）直击 Roofline、Warp Shuffle、Tensor Core、TMA GEMM 与多卡 NVLink 集合通信。

### 第一单元：GPU 是什么？从零建立全局与 CUDA 基础（Ep 01 – 04）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 01** | `unit1-01` | **谁能先动手？** | 累加、归约与逐项加法。用同一批数据推导延迟、吞吐、并行上限、访存和线程束。 | CUDA Programming Guide、Best Practices Guide §4.1.3.1 |
| **Ep 02** | `unit1-02` | **一幅画，怎样变成一道题？** | 从覆盖、插值和深度测试到统一着色、纹理计算、核函数、网格与 SM。 | Vulkan、GPU Gems 2 第 31 章、Fermi 白皮书 |
| **Ep 03** | `unit1-03` | **一行加法的旅程** | x86-64 指令逐位译码、设备反汇编、函数限定符、nvcc、打印同步、线程坐标与越界退出。 | Intel SDM、CUDA Binary Utilities、[实验](../videos/unit1-03/model/refs/full/) |
| **Ep 04** | `unit1-04` | **第十个数** | 显式分配、指针与复制、同步和数据可见性、控制与数据通路、八步驻留实验。 | CUDA Runtime API、[实机记录](../videos/unit1-04/model/refs/measured.txt) |

### 第二单元：并行执行模型与 SIMT 核心内部（Ep 05 – 09）

[成片与证据](unit2-architecture.md)　源目录按集号使用 unit2-05 至 unit2-09，共享动画和实测记录在 videos/_shared/unit2。EP10 起为选题规划。

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 05** | `unit2-05` | **成千上万个线程怎么管：Grid、Block 与 SM 的硬件派发** | 区分工作坐标与采样位置，实测块分布，结合 Fermi 的 GigaThread 和资源预算解释完整块的驻留条件 | CUDA Guide Ch.2、PMPP Ch.3–4、Fermi 白皮书 |
| **Ep 06** | `unit2-06` | **一条指令驱动 32 条线程：标量、SIMD、SIMT 与 Warp** | 从标量和 SIMD 过渡到 SIMT，实测束内位置与交换。区分成组执行与每线程的独立进度 | ETH Mutlu Lec 29–30、Aamodt Ch.2、Vortex RTL |
| **Ep 07** | `unit2-07` | **如何用多线程掩盖访存延迟：Warp 调度器、记分牌与驻留率** | 常驻线程束之间的选择、记分牌依赖检查、下游背压和交接条件，区分理论驻留率与实际发射 | PMPP Ch.4、Aamodt Ch.3、Vortex `VX_issue` |
| **Ep 08** | `unit2-08` | **线程遇到 `if-else` 怎么办：活跃掩码与重汇聚机制** | SIMT 分支发散的吞吐代价；Active Mask（执行掩码）、经典 SIMT Reconvergence Stack 与 Volta 之后独立线程调度（ITS）微架构 | Aamodt Ch.3、PMPP Ch.4、Volta / Ada 白皮书 |
| **Ep 09** | `unit2-09` | **SM 计算核心内部：分体寄存器堆、操作数收集器与执行单元** | 为什么单颗 SM 能装下 65,536 个 32 位寄存器；以 Vortex 的分体存储与独立读写端口为例，检查操作数收集、仲裁和重试，再对照 Ada 的运算资源分类 | Aamodt Ch.3、Vortex `VX_execute` |

### 第三单元：存储层次与片上片外数据搬运（Ep 10 – 13）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 10** | `gpu-ep10-memory-hierarchy` | **GPU 的五级存储金字塔：寄存器、共享内存、缓存与显存** | 寄存器 → Shared Memory / L1 → L2 → HBM/GDDR 显存的容量、带宽、延迟、作用域与 CUDA 声明方式；数据复用与局部性原理 | PMPP Ch.5、CUDA Guide Ch.2 & 5 |
| **Ep 11** | `gpu-ep11-coalescing-mshr` | **全局显存怎么读才快：内存合并单元与 MSHR 缓冲** | 32 条线程地址进入 Coalescing Unit 合并为 32B/128B 缓存行事务；连续访问 vs 跨步访问的带宽损耗定量对比；L1/L2 Cache 与 MSHR 如何跟踪在途访存 | PMPP Ch.5–6、Aamodt Ch.4 |
| **Ep 12** | `gpu-ep12-shared-memory-tiling` | **片上共享内存与分块计算：为什么软件要显式管理高速缓存** | Scratchpad 与硬件自动 Cache 的电路差异；矩阵乘法分块（Tiling）把显存访问量降低 $T$ 倍的定量推演，以及 `__syncthreads()` 硬件栅栏单元 | PMPP Ch.5、CUDA Guide |
| **Ep 13** | `gpu-bank-swizzle`（早期样片归档，后续按需翻新） | **片上 SRAM 的多体并行：Bank 冲突与地址交织** | 32 个独立单端口 SRAM Bank、位线共享物理限制、地址交叉开关与 XOR 编址（`Swizzle<5,0,5>`）消除 32 路列读冲突 | US 8,108,625 B1、Weste & Harris Ch.12、CUTLASS |

### 第四单元：图形渲染与桌面/移动端架构分叉（Ep 14 – 15）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 14** | `gpu-ep14-graphics-raster-tex` | **现代 GPU 为什么仍保留图形专用硬件：光栅化、纹理与 ROP** | 3D 渲染五阶段全景；Pineda 边函数硬件光栅化、Early-Z 剔除、TMU 四点双线性插值与 Mipmap、ROP 像素混合写入 | Fabian Giesen、Arm GPU Training、Skybox |
| **Ep 15** | `gpu-ep15-imr-vs-tbdr` | **桌面显卡与手机 GPU 的架构分叉：IMR 立即渲染 vs TBDR 分块渲染** | 桌面高带宽 IMR 管线与移动端低功耗 TBDR（Tiler 分块 + 片上 Tile Buffer）的数据流与外部访存带宽定量对比 | Arm GPU Training Module 1 |

### 第五单元：主机系统接口与驱动命令机制（Ep 16）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 16** | `gpu-ep16-driver-cmd-ring` | **CPU 怎么指挥 GPU 异步干活：驱动栈、命令环形队列与页锁定内存** | 用户态 CUDA Stream → 可分页与页锁定内存（`cudaMallocHost`）对 PCIe DMA 二次拷贝与缺页锁定的影响 → Command Ring Buffer → MMIO Doorbell → Fence 中断回告 | Linux DRM 文档、Fabian Giesen Part 1、CUDA Streams Guide、Mark Harris DMA 博客 |

### 第六单元：现代 AI Infra 核心架构与系统性能（Ep 17 – 21）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 17** | `gpu-ep17-roofline-perf` | **GPU 性能分析第一法则：算术强度、Roofline 模型与 Occupancy 权衡** | Compute-Bound vs Memory-Bound 判定界线；向量加法、归约、Softmax 与矩阵乘法在 Roofline 上的位置与寄存器-驻留率权衡 | Williams et al. (2009) *Roofline*、PMPP、NVIDIA Nsight |
| **Ep 18** | `gpu-ep18-warp-shuffle-reduce` | **Warp 级线程协作与规约：Shuffle 指令与硬件交叉互连** | 归约与 Softmax 绕开共享内存直接用 `__shfl_down_sync`；32 通道寄存器交叉互连网络如何省掉 SRAM 读写与栅栏开销 | CUDA Guide (Warp Shuffle)、PMPP Ch.10、Aamodt |
| **Ep 19** | `gpu-ep19-tensor-core` | **大模型时代的核心加速器：Tensor Core 矩阵乘加单元硬件原理** | Warp 级矩阵乘加（MMA）与点积/脉动阵列硬件通路如何在单周期完成小矩阵块乘累加，以及 FP16/BF16/FP8 混合精度累加设计 | NVIDIA Volta / Ampere / Hopper 白皮书 |
| **Ep 20** | `gpu-ep20-gemm-tma-pipeline` | **从 Naive 到极速 GEMM：分块、异步搬运（TMA）与双缓冲流水** | 串起前序全部软硬件技术：CUDA 矩阵乘法从 Naive → Shared Memory Tiling → 双缓冲 → Hopper 专用 TMA 硬件搬运引擎，完全重叠搬运与计算 | NVIDIA Hopper 白皮书、CUTLASS / CuTe、PMPP |
| **Ep 21** | `gpu-ep21-multigpu-recap` | **超越单卡与全系列收官：NVLink 互连、集合通信与全景回顾** | PCIe 瓶颈 vs NVLink / NVSwitch 高速互连拓扑；Ring AllReduce 带宽公式与硬件通信重叠；串联第 1–20 集软硬件契约完成全系列收官 | NVIDIA NVLink / Hopper 白皮书、NCCL 架构原理 |
