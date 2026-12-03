# 对象模型：GPU 到底是什么？为什么有了 CPU 还要造一块 GPU (`gpu-ep01-what-is-gpu`)

> **系列位置**：《从零看懂 GPU 体系结构》第 1 集（Unit 1 · Ep 01）  
> **定位**：面向软件研究者与硬件 / IC 研究者的零基础体系结构入门第一课；讲清串行低延迟与并行高吞吐两类任务、官方原图下的硅片面积分配、等面积 BCE 统一标准理论推演，以及硬件多线程隐藏显存延迟的核心机制。

---

## 一、出处分级与参考资料

| 级别 | 含义 | 本集来源 |
| --- | --- | --- |
| **A 官方文档** | 厂商公开规范 / 高清原图 | 1. **NVIDIA CUDA C++ Programming Guide (Ch. 1)** — `refs/nvidia-cuda-guide-fig1-cpu-vs-gpu.png`（1612×796 原图直接叠加阴影聚光遮罩演示，不重绘替代色块图）<br>2. **NVIDIA Hopper Architecture In-Depth (2022)** — H100 全芯片 144 SM 原图与单个 SM 结构原图<br>3. **NVIDIA CUDA Guide (Heterogeneous Programming)** — 异构执行流原图 |
| **B 学术论文** | 标准化定量分析模型 | **Mark D. Hill & Michael R. Marty (IEEE Computer, 2008)** — *"Amdahl's Law in the Multicore Era"*：采用等面积预算（**$N = 64\text{ BCE}$**）与 **Pollack 定律（$\text{Perf}(r) = \sqrt{r}$）**建立统一科学比较基准 |
| **C 教科书 / 课程** | 经典体系结构教材 | 1. **Hennessy & Patterson《计算机组成与设计》Ch. 4 & CS:APP Ch. 4**（单核 CPU 数据通路）<br>2. **Kirk & Hwu, *PMPP (4th Ed.)*, Ch. 1**（同面积/同功耗下延迟代价超线性 vs 吞吐代价线性）<br>3. **Stanford CS149 (Kayvon Fatahalian)**（片上常驻硬件多线程隐藏访存延迟） |

---

## 二、核心硬件对象

1. **两类计算负载**：
   - **串行依赖负载**：5 条真实 C 指令（`0x00..0x14`）在单核数据通路（`PC → 寄存器堆 → ALU → Branch MUX`）上逐行推进。
   - **数据并行负载**：`16 × 16 = 256` 像素古典明暗对照肖像艺术像素照，从黑白银盐像素原图逐像素独立替换为彩色艺术像素（`out[i] = color_lut[i]`）。
2. **官方原图硅片聚光（`FigurePlate` + `FIG1_SPOTLIGHTS`）**：
   - 直接在 NVIDIA 官方原图上以深色阴影遮罩分别照亮 CPU 的 Core（35%）、Control（16%）、L1/L2/L3 Cache（49%），以及 GPU 极窄的共享控制+L1 列与 L2（19%）和成片 ALU 阵列（81%）。
3. **等面积理论推演器（`ThroughputTimelineView`）**：
   - 统一物理标准：同制程、同硅片面积 **$N = 64\text{ BCE}$** + Pollack 定律 $\text{Perf}(r) = \sqrt{r}$：
     - **CPU（4 颗 × 16 BCE）**：单核速度 $\sqrt{16} = 4\times$（单步 **1 拍**），满载吞吐 `16×`；
     - **GPU（64 颗 × 1 BCE）**：单核速度 $\sqrt{1} = 1\times$（单步 **4 拍**），满载吞吐 `64×`；
     - **5 步串行 C 代码**：CPU **5 拍** vs GPU **20 拍**（CPU 快 **4 倍**）；
     - **256 像素艺术照片替换**：CPU **64 拍** vs GPU **16 拍**（GPU 快 **4 倍**；并补充真实 GPU 共享控制逻辑进一步压低单通道面积的工程事实）。
4. **硬件多线程延迟隐藏流水线（`LatencyHidingPipelineView`）**：
   - 显存等待 4 拍 + ALU 计算 1 拍：1 组线程利用率 `20%`，5 组常驻片上寄存器轮转达到 `100%`。
5. **异构协同系统框图（`HeterogeneousSystemView`）**：
   - Host CPU（操作系统/复杂分支/全局调度）↔ PCIe/NVLink ↔ Device GPU（并行 SM 阵列/片上寄存器堆/高带宽显存）。
