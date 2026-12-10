# 对象模型：GPU 的前世今生：从画像素的显卡到通用并行处理器 (`gpu-ep02-gpu-evolution-map`)

> **系列定位**：《从零看懂 GPU 体系结构》第一单元第 2 集。将四份公开一手资料（*PMPP* Ch.1–2、Lindholm et al. 2008、*NVIDIA Fermi* 白皮书、*NVIDIA Ada / Hopper* 与 *Arm Mali* 架构文档）融为一条因果连贯的零基础认知主线。不堆砌前置术语、不使用口语比喻，通过真实的 3D 渲染模拟、矩阵乘法可视化与官方芯片原图直接把每一步演化的动机与硬件结构讲清楚。

## 出处分级

| 级别 | 含义 | 本集来源 |
| :--- | :--- | :--- |
| **A 官方文档** | 厂商公开架构白皮书与训练教材 | *NVIDIA Fermi Compute Architecture Whitepaper (V1.1, p.3–5)*；*NVIDIA Ada GPU Architecture Whitepaper (V2.02, Fig. 1 AD102 全芯片 & Fig. 5 单个 SM)*；*Arm GPU Training Series (Module 1: Mobile GPU Architecture)* |
| **B 专利 / 论文** | 体系结构里程碑期刊论文 | Erik Lindholm et al., *"NVIDIA Tesla: A Unified Graphics and Computing Architecture,"* *IEEE Micro*, 2008；John Nickolls & William J. Dally, *"The GPU Computing Era,"* *IEEE Micro*, 2010 |
| **C 教科书 / 标准实现** | 经典并行计算教材 | David B. Kirk & Wen-mei W. Hwu, *Programming Massively Parallel Processors (PMPP, 4th Ed.)*, Ch. 1–2 |
| **D 示意简化** | 面向零基础直观理解的确定性可视化仿真 | 3D 渲染演示采用 12 顶点 / 20 面标准正二十面体与 `28×28` 真实点在三角形内光栅化；负载均衡采用 `32` 核心等算力（`8V+24P` vs `32U`）与 `320` 任务单位；矩阵运算采用确定性 `4×4` 浮点矩阵 |

## 确定对象清单

1. **真实 3D 渲染三步动态演示 (`RenderingPipelineDemoView`)**：
   - 在 `sim.ts` 中实时执行三维坐标旋转投影（顶点处理）、`28×28` 像素网格点在三角形内测试（光栅化）、以及固定漫反射 vs 可编程 Blinn-Phong 金属高光与边缘光着色（像素着色），直观展示“固定电路 → 可编程着色器”的画面动机与硬件分离结构。
2. **画面特征联动 + 32 Core × 30 Cycle 二维时空占用矩阵 (`LoadBalanceSimView`)**：
   - 左侧实时渲染真实画面特征（密集细碎三角网格 vs 大面积复杂光影），右侧以同刻度 2D 时空占用网格对照分离式 `8 顶点核 + 24 像素核` 与统一式 `32 通用核`（高几何 `30` 拍含 `24×26=624` 核拍闲置泡影，利用率 `33.3%` vs `10` 拍 `100%` 满载 `3.0×`）。
3. **矩阵乘法路径对照与计算 GPU 定型 (`GpgpuToCudaMatrixView`)**：
   - 以真实 `4×4` 浮点矩阵乘法 `A × B = C` 直观对比 2003 借壳图形接口（矩阵编码为彩色图像纹理 → 绘制全屏双三角形矩形 → 读回解码）与 2006 统一架构 + CUDA 原生 C 语言直接计算，并给出 2010 年补齐的三项核心能力（双精度计算、片上自动缓存、显存错误校验）。
4. **AD102 官方全芯片原图四大功能区阴影聚光 (`AD102_SPOTLIGHTS`)**：
   - 直接在 2K 官方芯片原图上逐区照亮：① 主机接口与全局调度、② 通用并行计算阵列（SM）、③ 中央片上缓存与两侧外部显存控制器。
5. **单块 SM 官方原图 + 通用核心与 AI 矩阵加速对照 (`SM_SPOTLIGHTS` + `MatrixAccelCompareView`)**：
   - 左侧聚光官方单块 SM 原图，右侧用 `4×4` 矩阵乘加图示直观对比通用标量核心逐元素计算与专用矩阵单元（Tensor Core）整块乘加，说明“通用核心处理灵活逻辑、专用电路处理规整高频运算”的分工原则。
6. **三类平台架构模块与定量规格矩阵 (`ThreeFormFactorsMatrixView`)**：
   - 同屏对照桌面全功能 GPU（AD102 架构模式）、数据中心计算 GPU（H100 架构模式）与移动端集成 SoC GPU 的功能模块取舍与定量总线/显存规格，避免重复张贴多张全芯片版图。
