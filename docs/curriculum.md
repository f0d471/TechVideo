# 正式系列课程表：《从零看懂 GPU 体系结构》

> **定位与技术栈坐标**：以**计算机体系结构（Computer Architecture）**为中轴，贯通**五层全栈垂直路径**：
> 1. **AI 框架与算法层**（PyTorch `tensor.to("cuda")` / 算子串联）
> 2. **CUDA C++ 编程模型层**（`__global__`、`<<<grid, block>>>`、`cudaMalloc` / `cudaMemcpy`）
> 3. **编译与双指令集层**（`nvcc` 前端分流 $\to$ Host `x86/ARM` + Device `PTX/SASS`）
> 4. **主机-设备系统互连层**（CPU 五级流水 `MEM` 访存 $\to$ MMIO 地址译码门铃 + PCIe DMA 突发搬运）
> 5. **GPU 微架构与数字电路层**（GigaThread 调度器 $\to$ SM 流水线 / 寄存器堆 / SRAM / 显存控制器）
>
> **前置依赖声明**：零 CUDA 前置假设。观众只需掌握**基础 C/C++（`for` 循环、指针、函数）**与**本科计算机组成原理（CPU 五级流水线 `IF → ID → EX → MEM → WB` 与内存地址）**。不设单集时长上限，围绕单一核心母模型由第一性物理约束一步步推导长出全部软硬件抽象，严禁凭空跳出未解释名词。
>
> **美术与工艺基准**：以第 1 集 [videos/gpu-ep01-what-is-gpu/](../videos/gpu-ep01-what-is-gpu/) 为统一基准——暖调档案纸墨画布（`#F3F1EC` / `#0C0E12`）、`0px` 凌厉直角、固定左上角 `34px` 报头、`1808px` 满幅单焦点舞台、白底黑字 `0px` 字幕条、按抽象层级精准选配的一手原图（编译管线、微架构框图、Nsight 时序波形、二维时空矩阵与论文级解析坐标图），去 AI 味直白陈述文案与体系结构科学定量闭环。

---

## 一、系列叙事原则：第一性原理纵向穿透四步法

1. **真实任务与物理死胡同（Anchor & Physical Wall）**：死死锚定观众已懂的单一母模型（C++ 代码或 CPU 五级流水线与总线），让旧模型亲自撞上性能、带宽或译码死胡同，逼出新抽象层诞生的必要性。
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

> **设计逻辑**：第一单元（Ep 01–04）零假设打穿全局认知与 CUDA 第一课（硬件分工 → 演进与全局架构 → 从 C++ 到核函数与汇编 → 从 CPU 五级流水看透 MMIO 与 DMA）；第二、三单元（Ep 05–13）深入 SIMT 核心内部与五级存储层次；第四、五单元（Ep 14–16）覆盖图形专用硬件与驱动命令环；第六单元（Ep 17–21）直击 Roofline、Warp Shuffle、Tensor Core、TMA GEMM 与多卡 NVLink 集合通信。

### 第一单元：GPU 是什么？从零建立全局与 CUDA 基础（Ep 01 – 04）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 01** | `gpu-ep01-what-is-gpu`（已成片 · 基准） | **GPU 到底是什么？为什么有了 CPU 还要造一块 GPU** | 5 行 C 串行依赖 vs 256 像素照片替换；CUDA Guide Fig.1 硅片面积占比；单块入门核函数与 `for` 循环对照；Hill & Marty (2008) 波拉克定律解析曲线定量权衡；H100 SM 调度器与 5 组片上常驻多线程延迟隐藏 | CUDA Guide Ch.1、PMPP Ch.1、Hill & Marty (2008)、NVIDIA H100 SM 原图 |
| **Ep 02** | `gpu-ep02-gpu-evolution-map` | **GPU 的前世今生：从画像素的显卡到通用并行处理器** | 固定管线（NV10）→ 分离可编程（G70/G71）→ 统一着色器与原生通用计算（G80 / Fermi）；二维 32 Core × 30 Cycle 时空占用矩阵揭露 33.3% 气泡；AD102 全芯片方位地图；Fermi/Ada SM 内部数据通路（取指/调度/寄存器/标量与 Tensor 阵列）及桌面/数据中心/移动端架构参数矩阵 | Lindholm (2008)、Nickolls & Dally (2010)、Fermi & Ada 白皮书、Arm GPU Training、PMPP Ch.1 |
| **Ep 03** | `gpu-ep03-c-to-cuda` | **从 C++ 到第一段 CUDA 程序：编译分流、核函数与线程坐标** | 五层全栈地图定位；`hello.cpp` → `hello.cu`；CPU vs GPU `ID` 译码级不兼容逼出 `__global__` / `__device__` / `__host__` 与 `nvcc` 双路线编译打包；`hello_gpu<<<1,4>>>()` 缺少 `cudaDeviceSynchronize()` 无输出的同步陷阱；C++ `for` 循环时间域到单块 `threadIdx.x` 特殊寄存器空间展开；多块拼装 `blockIdx.x * blockDim.x + threadIdx.x`、向上取整 `(N+B-1)/B` 与 `if (i < N)` 写使能谓词；逐行拆解 `cuobjdump` 真实 PTX/SASS 指令（`S2R` / `IMAD` / `ISETP` / `@!P0 STG`）；传入 CPU `malloc` 指针触发 `cudaErrorIllegalAddress` 报错收尾 | CUDA Guide Ch.2 & 4、CUDA Best Practices (`CUDA-components`)、NVCC Docs、PMPP Ch.2 |
| **Ep 04** | `gpu-ep04-host-device-flow` | **数据怎样跨过主板进显卡：从五级流水看透 Host、Device、MMIO 与 DMA** | 从 Ep 03 `IllegalAddress` 出发，抱定 CPU 五级流水线（`IF→ID→EX→MEM→WB`）+ 系统总线：PCIe `25 GB/s` vs 显存 `1,000 GB/s`（`40×`）物理墙逼出独立 VRAM；C 栈帧与二级指针 `&d_A` 回写显存地址；`MEM` 级访存与地址区间比较器揭示 MMIO 门铃寄存器与异步发射本质（对照 `sync-vs-async`）；CPU PIO 卡死对比 GPU DMA 拷贝引擎突发搬运（`cudaMemcpy` H2D/D2H + Fence + `cudaFree`）；完整 36 行 `vecAdd.cu` 与 Nsight Systems 四轨并发时序图；`K = 1..100` 算子串联论文级标度曲线（PyTorch 常驻原理 `29.3×` 加速） | CUDA Guide Ch.2 (`heterogeneous-programming`)、Best Practices (`sync-vs-async`, `timeline-comparison`)、PMPP Ch.2、计组 5 级流水与总线模型 |

### 第二单元：并行执行模型与 SIMT 核心内部（Ep 05 – 09）

| 集号 | 剧集 ID | 标题 | 核心问题、软件契约与硬件对象 | 主要公开参考资料 |
| :--- | :--- | :--- | :--- | :--- |
| **Ep 05** | `gpu-ep05-grid-block-sm` | **成千上万个线程怎么管：Grid、Block 与 SM 的硬件派发** | 软件三级索引（Thread / Block / Grid）与硬件实体（Core / SM / GPU）的精确映射；GigaThread Engine 全局分发器如何按寄存器与共享内存预算把 Block 派发到空闲 SM | CUDA Guide Ch.2、PMPP Ch.3–4、Fermi 白皮书 |
| **Ep 06** | `gpu-ep06-simd-simt-warp` | **一条指令驱动 32 条线程：标量、SIMD、SIMT 与 Warp** | 为什么 GPU 不给每条线程配独立取指译码器；32 线程组成 Warp 共享前端与 PC，用硬件数据通路对比标量核、CPU SIMD 向量单元与 GPU SIMT 阵列 | ETH Mutlu Lec 29–30、Aamodt Ch.2、Vortex RTL |
| **Ep 07** | `gpu-ep07-warp-scheduler` | **如何用多线程掩盖访存延迟：Warp 调度器、记分牌与驻留率** | 零开销上下文切换（常驻 Warp 状态全在片上寄存器堆）；Warp Scheduler、Scoreboard 依赖检查与多 Warp 交错发射流水线；驻留率（Occupancy）与硬件资源上限 | PMPP Ch.4、Aamodt Ch.3、Vortex `VX_issue` |
| **Ep 08** | `gpu-ep08-branch-divergence` | **线程遇到 `if-else` 怎么办：活跃掩码与重汇聚机制** | SIMT 分支发散的吞吐代价；Active Mask（执行掩码）、经典 SIMT Reconvergence Stack 与 Volta 之后独立线程调度（ITS）微架构 | Aamodt Ch.3、PMPP Ch.4、Volta / Ada 白皮书 |
| **Ep 09** | `gpu-ep09-regfile-collector` | **SM 计算核心内部：分体寄存器堆、操作数收集器与执行单元** | 为什么单颗 SM 能装下 65,536 个 32 位寄存器；多 Bank 单端口寄存器堆、Operand Collector 拼装操作数与仲裁冲突，送入 INT32 / FP32 / SFU 执行管线 | Aamodt Ch.3、Vortex `VX_execute` |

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
