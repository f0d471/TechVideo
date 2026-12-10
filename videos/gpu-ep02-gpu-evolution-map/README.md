# GPU 的前世今生：从画像素的显卡到通用并行处理器 (`gpu-ep02-gpu-evolution-map`)

> **系列地位**：正式系列《从零看懂 GPU 体系结构》第一单元第 2 集。将一手公开资料（*PMPP* Ch.1–2、Lindholm et al. 2008、*NVIDIA Fermi* 白皮书、*NVIDIA Ada / Hopper* 与 *Arm Mali* 文档）融为一条因果清晰的全局认知主线，以真实 3D 渲染仿真、二维时空矩阵、矩阵乘法对比与官方芯片原图直讲每一步演化的动机与硬件分工。

## 确定对象与一手出处

详见 [model/MODEL.md](./model/MODEL.md)、[model/sim.ts](./model/sim.ts)、[model/sim.test.mjs](./model/sim.test.mjs) 与 [model/objects.tsx](./model/objects.tsx)：

1. **真实 3D 渲染三步动态演示（`RenderingPipelineDemoView`）**：3D 二十面体实时投影（顶点处理）、`28×28` 离散光栅化与固定光照 vs 可编程着色器（波形形变 + Blinn-Phong 金属高光与边缘光）。
2. **画面特征联动 + 32 核×30 拍二维时空占用矩阵（`LoadBalanceSimView`）**：远景细碎网格（`240V+80P`，分离式 `30` 拍 / `33.3%` / `624` 核拍闲置泡影 vs 统一式 `32×10` 密实矩阵 / `100%` / `3.0×`）与近景大面积反光面（`32V+288P`，分离式 `12` 拍 / `83.3%` vs 统一式 `10` 拍 / `100%`）。
3. **矩阵乘法路径对照与计算 GPU 定型（`GpgpuToCudaMatrixView`）**：真实 `4×4` 矩阵编码为图像纹理借壳绘制全屏矩形 vs CUDA C 原生显存数组计算，及 Fermi 架构（2010）补齐的三项核心能力（FP64、分级片上缓存、显存 ECC）。
4. **AD102 全芯片与 Ada SM 官方原图阴影聚光（`refs/sources.json` + `MatrixAccelCompareView`）**：全芯片三大宏观区域（Ep 05–13 全系列学习地图）及单块 SM 内标量核心（FMA）与 Tensor Core（`4×4` 整块矩阵乘累加）共存原则。
5. **三种 GPU 硬件形态对照矩阵（`ThreeFormFactorsMatrixView`）**：围绕桌面全功能 GPU（AD102）、数据中心计算 GPU（H100 / HBM3）与移动端集成 SoC GPU 的结构模块图与定量参数矩阵（接口、显存、算力侧重与图形电路取舍）。

## 成片规格与常用命令

- **母带规格**：1080p60 · **25,945 帧（432.4s / 7m 12s）** · `-14.0 LUFS` · `out/gpu-ep02-gpu-evolution-map/gpu-ep02-gpu-evolution-map.mp4` + `.srt`

```bash
node tools/tv.mjs model gpu-ep02-gpu-evolution-map
node tools/tv.mjs audio gpu-ep02-gpu-evolution-map
node tools/tv.mjs stills gpu-ep02-gpu-evolution-map 1 45 7196 8523 17911 20258 24227 25371 --clean --purge
node tools/tv.mjs make gpu-ep02-gpu-evolution-map
```
