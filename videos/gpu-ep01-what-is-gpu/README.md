# GPU 到底是什么？为什么有了 CPU 还要造一块 GPU (`gpu-ep01-what-is-gpu`)

> **系列地位**：正式系列《从零看懂 GPU 体系结构》第一单元第 1 集，同时确立全仓现行美术、固定报头、白底黑字字幕、官方原图阴影聚光与统一体系结构定量推演基准。

## 确定对象与一手出处

详见 [model/MODEL.md](./model/MODEL.md)、[model/sim.ts](./model/sim.ts)、[model/sim.test.mjs](./model/sim.test.mjs) 与 [model/objects.tsx](./model/objects.tsx)：

1. **串行依赖执行模型（`SerialCExecutionView`）**：真实 5 行 C 语言代码与单核 CPU 寄存器/ALU/PC 逐行状态演进（RAW 数据依赖 + 条件分支跳转）。
2. **大规模数据并行任务（`PixelGridView`）**：`16 × 16 = 256` 像素艺术肖像照片逐像素查表彩色替换（`out[i] = color_lut[i]`），像素间零依赖。
3. **官方架构原图与阴影聚光（`refs/` + `FIG1_SPOTLIGHTS`）**：
   - NVIDIA *CUDA C++ Programming Guide* Fig. 1（CPU 35% ALU / 16% Control / 49% Cache vs GPU 81% ALU / 2% Control / 17% Cache）；
   - NVIDIA *H100 (GH100)* 单 SM 微架构官方原图（登记于 [model/refs/sources.json](./model/refs/sources.json)）。
4. **软件映射对照（`CodeComparisonView`）**：CPU 顺序 `for` 循环 vs GPU 单块 `replace_gpu<<<1, 256>>>` 并行核函数（`int i = threadIdx.x;`，多块拼接留在 Ep 03 推导）。
5. **等面积理论论文曲线（`IsoAreaPollackChartView`）**：Hill & Marty (2008) `64 BCE` 等面积模型 + 波拉克定律 $\text{Perf}(r) = \sqrt{r}$ —— 左侧 log₂ 横轴双曲线图与右侧解析表定量证明：5 步串行依赖 CPU `5` 拍 vs GPU `20` 拍（`4.0×`）；`256` 像素并行替换 GPU `16` 拍 vs CPU `64` 拍（`4.0×` 理论下界）。
6. **片上多线程延迟隐藏（`LatencyHidingView`）**：单组线程访存停顿（20% ALU 利用率）vs 5 组常驻寄存器状态零开销轮转（100% ALU 利用率）。
7. **主机与设备异构协同（`HeterogeneousSystemView`）**：CPU Host（操作系统、分支调度）+ 高速互连总线 + GPU Device（大规模并行核函数）。

## 成片规格与常用命令

- **母带规格**：1080p60 · **16,990 帧（283.2s / 4m 43s）** · `-14.0 LUFS` · `out/gpu-ep01-what-is-gpu/gpu-ep01-what-is-gpu.mp4` + `.srt`

```bash
node tools/tv.mjs model gpu-ep01-what-is-gpu
node tools/tv.mjs audio gpu-ep01-what-is-gpu
node tools/tv.mjs stills gpu-ep01-what-is-gpu 1 45 5243 7529 10177 10792 15473 16383 --clean --purge
node tools/tv.mjs make gpu-ep01-what-is-gpu
```
