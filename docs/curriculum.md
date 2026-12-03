# 正式系列课程表：《从零看懂 GPU 体系结构》

> **定位**：以**计算机体系结构（Computer Architecture）**为中轴，同时服务**零基础入门 AI Infra（CUDA / 并行编程 / 算子优化）**与**数字 IC / 微架构设计（硬件通路 / 调度器 / SRAM / 流水线）**两个方向的系统性 GPU 公开课视频系列。全部内容严格基于公开权威学术文献、厂商架构白皮书与开源硬件实现。  
> **美术与工艺基准**：以已成片的第 1 集 [videos/gpu-ep01-what-is-gpu/](../videos/gpu-ep01-what-is-gpu/) 为全系列统一基准——暖调档案纸墨画布（`#F3F1EC` / `#0C0E12`）、`0px` 凌厉直角、固定左上角 `34px` 报头、`1808px` 满幅单焦点舞台、白底黑字 `0px` 字幕条、高清一手原图 SVG 阴影聚光、去 AI 味直白文案与统一体系结构定量推演（早期原理验证样片 `gpu-bank-swizzle` 保留归档，不再充当美术基准）。

---

## 一、系列叙事原则：纵向穿透四步法

计算机体系结构的价值，在于把上层软件写法与下层硬件电路焊在同一条因果链上。每一集不再机械按固定模板打卡，而是围绕核心机理做一次**自顶向下的纵向穿透**：

1. **真实任务与性能矛盾（Task & Bottleneck）**：从一个具体可见的计算、AI 或图形任务切入，直给代码现象与性能反差，不铺垫空洞大话。
2. **AI Infra / 软件视角（Software & Programming Model）**：平实展示开发者在 CUDA / C / API 层面写什么代码、下什么指令、看到什么执行语义，让零基础 AI Infra 读者先会用、知其然。
3. **体系结构与数字 IC 硬件落地（Microarchitecture & Circuit）**：沿着软件指令或访存请求向下穿透一层，打开硬件黑盒，结合一手原图与确定对象拆解微架构模块与电路原理（调度器、记分牌、多路选择器、寄存器堆 Bank、单端口 SRAM、交叉开关、脉动/点积阵列、命令队列等）。芯片层级位置仅在有助于理解时自然带出，不单列强制打卡步骤。
4. **统一科学标准的定量闭环（Quantitative Proof）**：采用规范的计算机体系结构统一基准（如等面积 BCE + 波拉克定律、同算力负载失衡、Roofline 算术强度、冲突拍数）完成精确推演，让软件读者看懂“为何这样写快 N 倍”，让硬件读者看懂“为了这 N 倍吞吐付出了什么面积、带宽或控制代价”。

---

## 二、两级公开权威参考资料架

单集制作时核查并留档一手公开资料至对应剧集的 `videos/<id>/model/refs/` 与 `MODEL.md`（标注 A/B/C/D 出处分级）：

### 第一级：系列主干教材、官方文档与架构白皮书
- **NVIDIA 官方教程与架构白皮书**：*CUDA C++ Programming Guide*、*NVIDIA Fermi (GF100)*、*Volta (GV100)*、*Ampere (GA100/GA102)*、*Ada Lovelace (AD102)* 与 *Hopper (GH100)* Architecture Whitepapers；CUTLASS / CuTe 官方文档。
- **经典并行计算与体系结构教材**：Kirk & Hwu, *Programming Massively Parallel Processors (PMPP, 4th Ed.)*；Hennessy & Patterson, *Computer Architecture: A Quantitative Approach*（Ch. 4 DLP / GPU）。
- **经典大学课程与里程碑论文**：Stanford CS149（Kayvon Fatahalian, *Parallel Computing*）、ETH Zürich *Computer Architecture*（Onur Mutlu, SIMD & GPU）、Hill & Marty (2008) *Amdahl's Law in the Multicore Era*、Lindholm et al. (2008) *NVIDIA Tesla*、Nickolls & Dally (2010) *The GPU Computing Era*、Williams et al. (2009) *Roofline*。
- **图形与移动端官方资料**：*Arm GPU Training Series*（Mali / Immortalis Module 1: Rendering Pipeline, IMR vs. TBDR）与 Fabian Giesen《*A trip through the Graphics Pipeline*》。

### 第二级：微架构专著、开源 RTL 与系统协议
- **GPU 微架构专著**：Aamodt, Fung & Rogers, *General-Purpose Graphics Processor Architectures*（Morgan & Claypool）。
- **开源 GPGPU / 图形硬件**：`vortexgpgpu/vortex`（MICRO'21 开源 RISC-V SIMT RTL 流水线）与 `Skybox`（ASPLOS'23 开源图形扩展）。
- **底层电路、专利与系统驱动**：NVIDIA 公开架构专利（如 `US 8,108,625 B1` 等）、Weste & Harris *CMOS VLSI Design*、PCIe / NVLink 公开架构文档、Linux Kernel DRM 驱动机制文档。

---

## 三、总课程表（6 个单元 · 20 集）

> **设计逻辑**：第 1–12 集打牢 AI Infra 与数字 IC 共同的地基（全局认知 → SIMT 核心内部 → 存储层次）；第 13–15 集精炼呈现图形渲染与主机驱动两大通用系统骨架；第 16–20 集直击现代 AI Infra 与数字 IC 含金量最高的五大核心（Roofline 性能模型、Warp 级通信、Tensor Core、GEMM 与 TMA 异步流水、多卡互连与集合通信）。

### 第一单元：GPU 是什么？从零建立全局认知（Ep 01 – 03）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 01** | `gpu-ep01-what-is-gpu`（已成片 · 基准） | **GPU 到底是什么？为什么有了 CPU 还要造一块 GPU** | 5 行 C 串行依赖 vs 256 像素照片替换；CUDA 核函数 vs `for` 循环；NVIDIA 官方图 CPU/GPU 硅片面积对比与 H100 结构；Hill & Marty 64 BCE 等面积波拉克定律推演与片上多线程延迟隐藏 | CUDA Guide Ch.1、PMPP Ch.1、Hill & Marty (2008)、NVIDIA H100 白皮书 |
| **Ep 02** | `gpu-ep02-gpu-evolution-map` | **GPU 的前世今生：从画像素的显卡到通用并行处理器** | 固定管线（NV10）→ 分离可编程（G70/G71）→ 统一着色器与原生通用计算（G80 / Fermi）；同算力 32 单元负载失衡定量推演；基于 AD102 官方原图建立全芯片六大功能域地图并对照 H100 与 Arm Mali | Lindholm (2008)、Nickolls & Dally (2010)、Fermi / Ada 白皮书、Arm GPU Training、PMPP Ch.1 |
| **Ep 03** | `gpu-ep03-host-device-flow` | **第一段 GPU 程序怎样跑起来：Host、Device 与数据搬运** | 以最基础的 CUDA 向量加法 `C[i] = A[i] + B[i]` 为例，走通 `cudaMalloc`、`cudaMemcpy`、PCIe DMA 引擎搬运、Kernel 启动、计算完成与结果拷回的软硬件全链路 | CUDA Guide Ch.2、PMPP Ch.2 |

### 第二单元：并行执行模型与 SIMT 核心内部（Ep 04 – 08）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 04** | `gpu-ep04-grid-block-sm` | **成千上万个线程怎么管：Grid、Block 与 SM 的硬件派发** | 软件三级索引（Thread / Block / Grid）与硬件实体（Core / SM / GPU）的精确映射；GigaThread Engine 全局分发器如何按寄存器与共享内存预算把 Block 派发到空闲 SM | CUDA Guide Ch.2、PMPP Ch.3–4、Fermi 白皮书 |
| **Ep 05** | `gpu-ep05-simd-simt-warp` | **一条指令驱动 32 条线程：标量、SIMD、SIMT 与 Warp** | 为什么 GPU 不给每条线程配独立取指译码器；32 线程组成 Warp 共享前端与 PC，用硬件数据通路对比标量核、CPU SIMD 向量单元与 GPU SIMT 阵列 | ETH Mutlu Lec 29–30、Aamodt Ch.2、Vortex RTL |
| **Ep 06** | `gpu-ep06-warp-scheduler` | **如何用多线程掩盖访存延迟：Warp 调度器、记分牌与驻留率** | 零开销上下文切换（常驻 Warp 状态全在片上寄存器堆）；Warp Scheduler、Scoreboard 依赖检查与多 Warp 交错发射流水线；驻留率（Occupancy）与硬件资源上限 | PMPP Ch.4、Aamodt Ch.3、Vortex `VX_issue` |
| **Ep 07** | `gpu-ep07-branch-divergence` | **线程遇到 `if-else` 怎么办：活跃掩码与重汇聚机制** | SIMT 分支发散（Branch Divergence）的吞吐代价；Active Mask（执行掩码）、经典 SIMT Reconvergence Stack 与 Volta 之后独立线程调度（ITS）微架构基础 | Aamodt Ch.3、PMPP Ch.4、Volta / Ada 白皮书 |
| **Ep 08** | `gpu-ep08-regfile-collector` | **SM 计算核心内部：分体寄存器堆、操作数收集器与执行单元** | 为什么单颗 SM 能装下 65,536 个 32 位寄存器；多 Bank 单端口寄存器堆、Operand Collector 拼装操作数与仲裁冲突，送入 INT32 / FP32 / SFU 执行管线 | Aamodt Ch.3、Vortex `VX_execute` |

### 第三单元：存储层次与片上片外数据搬运（Ep 09 – 12）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 09** | `gpu-ep09-memory-hierarchy` | **GPU 的五级存储金字塔：寄存器、共享内存、缓存与显存** | 寄存器 → Shared Memory / L1 → L2 → HBM/GDDR 显存的容量、带宽、延迟、作用域与 CUDA 声明方式；数据复用与局部性原理 | PMPP Ch.5、CUDA Guide Ch.2 & 5 |
| **Ep 10** | `gpu-ep10-coalescing-mshr` | **全局显存怎么读才快：内存合并单元与 MSHR 缓冲** | 32 条线程地址进入 Coalescing Unit 合并为 32B/128B 缓存行事务；连续访问 vs 跨步访问的带宽损耗定量对比；L1/L2 Cache 与 MSHR 如何跟踪在途访存 | PMPP Ch.5–6、Aamodt Ch.4 |
| **Ep 11** | `gpu-ep11-shared-memory-tiling` | **片上共享内存与分块计算：为什么软件要显式管理高速缓存** | Scratchpad（软件管理片上 SRAM）与硬件自动 Cache 的差异；矩阵乘法分块（Tiling）把显存访问量降低 $T$ 倍的定量推演，以及 `__syncthreads()` 硬件栅栏单元工作原理 | PMPP Ch.5、CUDA Guide |
| **Ep 12** | `gpu-bank-swizzle`（早期样片归档，后续按需翻新） | **片上 SRAM 的多体并行：Bank 冲突与地址交织** | 32 个独立单端口 SRAM Bank、位线共享物理限制、地址交叉开关与 XOR 编址（`Swizzle<5,0,5>`）消除 32 路列读冲突 | US 8,108,625 B1、Weste & Harris Ch.12、CUTLASS |

### 第四单元：图形渲染与桌面/移动端架构分叉（Ep 13 – 14）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 13** | `gpu-ep13-graphics-raster-tex` | **现代 GPU 为什么仍保留图形专用硬件：光栅化、纹理与 ROP** | 3D 渲染五阶段全景；Pineda 边函数硬件光栅化、Early-Z 剔除、TMU 四点双线性插值与 Mipmap、ROP 像素混合写入——看清哪些规整运算靠固定电路换取数量级能效 | Fabian Giesen、Arm GPU Training、Skybox |
| **Ep 14** | `gpu-ep14-imr-vs-tbdr` | **桌面显卡与手机 GPU 的架构分叉：IMR 立即渲染 vs TBDR 分块渲染** | 桌面高带宽 IMR 管线与移动端低功耗 TBDR（Tiler 分块 + 片上 Tile Buffer）的数据流与外部访存带宽定量对比 | Arm GPU Training Module 1 |

### 第五单元：主机系统接口与驱动命令机制（Ep 15）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 15** | `gpu-ep15-driver-cmd-ring` | **CPU 怎么指挥 GPU 异步干活：驱动栈、命令环形队列与 Fence 同步** | 用户态 CUDA Stream / 图形 API → 驱动提交 Command Ring Buffer → MMIO Doorbell 寄存器唤醒 → GPU 命令处理器抓取执行 → PCIe DMA 与 Fence 中断回告全过程 | Linux DRM 文档、Fabian Giesen Part 1、CUDA Streams Guide |

### 第六单元：现代 AI Infra 核心架构与系统性能（Ep 16 – 20）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 16** | `gpu-ep16-roofline-perf` | **GPU 性能分析第一法则：算术强度、Roofline 模型与 Occupancy 权衡** | Compute-Bound vs Memory-Bound 的判定界线；用 Roofline 模型定量剖析向量加法、归约、Softmax 与矩阵乘法各自卡在带宽屋顶还是算力屋顶，以及寄存器用量与驻留率的真实权衡 | Williams et al. (2009) *Roofline*、PMPP、NVIDIA Nsight 原理 |
| **Ep 17** | `gpu-ep17-warp-shuffle-reduce` | **Warp 级线程协作与规约：Shuffle 指令与硬件交叉互连** | 并行归约（Reduction）与 Softmax 为什么绕开共享内存直接用 `__shfl_down_sync`；32 通道内部寄存器交叉互连网络如何省掉 SRAM 读写与 `__syncthreads()` 栅栏开销 | CUDA Guide (Warp Shuffle)、PMPP Ch.10、Aamodt |
| **Ep 18** | `gpu-ep18-tensor-core` | **大模型时代的核心加速器：Tensor Core 矩阵乘加单元硬件原理** | 为什么标量 FMA 算矩阵乘法受限于指令发射与寄存器带宽；Warp 级矩阵乘加（MMA）与点积/脉动阵列硬件通路如何在单周期完成小矩阵块乘累加，以及 FP16/BF16/FP8 混合精度累加设计 | NVIDIA Volta / Ampere / Hopper 白皮书 |
| **Ep 19** | `gpu-ep19-gemm-tma-pipeline` | **从 Naive 到极速 GEMM：分块、异步搬运（TMA）与双缓冲流水** | 串起第 9–18 集全部软硬件技术：CUDA 矩阵乘法从 Naive → Shared Memory Tiling → 双缓冲软件流水 → Hopper 专用异步张量搬运引擎（TMA），实现数据搬运与 Tensor Core 计算完全重叠 | NVIDIA Hopper 白皮书、CUTLASS / CuTe、PMPP |
| **Ep 20** | `gpu-ep20-multigpu-recap` | **超越单卡与全系列收官：NVLink 互连、集合通信与 GPU 体系结构全景** | 当大模型装不进单张 GPU 时：PCIe 瓶颈 vs NVLink / NVSwitch 高速互联拓扑；Ring AllReduce 的带宽公式与硬件通信重叠；串联第 1–19 集核心软硬件契约完成全系列收官 | NVIDIA NVLink / Hopper 白皮书、NCCL 架构原理、全系列回顾 |
