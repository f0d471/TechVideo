# 从 C++ 到第一段 CUDA 程序：编译分流、核函数与线程坐标 (`gpu-ep03-c-to-cuda`)

> **系列地位**：正式系列《从零看懂 GPU 体系结构》第一单元第 3 集（CUDA 第一课）。零 CUDA 前置假设，开篇直接从五行标准 C++ 程序 `hello.cpp` 起步，每屏严格单焦点展开双指令集译码、修饰符、`nvcc` 双路编译、`hello.cu` 同步陷阱、单块/多块空间展开、`cuobjdump` 真实反汇编与 `malloc` 越界报错。

## 确定对象与单焦点镜头设计

详见 [model/MODEL.md](./model/MODEL.md)、[model/sim.ts](./model/sim.ts)、[model/sim.test.mjs](./model/sim.test.mjs) 与 [model/objects.tsx](./model/objects.tsx)（共 12 个单焦点镜头）：

1. **标准 C++ 起点与指令译码壁垒（`HelloCppAnchorView` + `DualIsaDecoderWallView`）**：5 行 `hello.cpp` 由 `g++` 编译为 x86/ARM 机器码；CPU 译码器与 GPU SM 译码器指令集互不兼容。
2. **三个函数修饰符与 `nvcc` 双路编译（`QualifiersFocusView` + `NvccDualSplitView` + CUDA 官方编译轨迹图）**：`__host__` / `__global__` / `__device__` 逐行聚焦，改后缀 `.cu` 交由 `nvcc` 拆为 CPU `.o` 与 GPU `PTX -> SASS (.cubin)` 再链接为单一可执行文件。
3. **最小核函数与同步陷阱（`HelloKernelCodeView` + `AsyncLaunchTrapView` + `SyncBarrierFixView`）**：`hello_gpu<<<1, 4>>>()` 独立拆屏呈现「不调 `cudaDeviceSynchronize()` 屏幕空白」与「补上同步后冲刷 4 行输出」两组时序。
4. **单块空间展开（`CpuTimeLoopView` + `GpuSpaceUnrollView`）**：独立满幅拆解 CPU `for (i = 0..7)` 8 拍时间复用 vs GPU `vecAdd1Block<<<1, 8>>>` 删掉循环后由 8 条通道同步读取私有只读特殊寄存器 `SR_TID.X`。
5. **多块拼装与 1-bit 写使能屏蔽（NVIDIA Grid 官方原图 + `MultiBlockRulerAndMaskView`）**：单块上限 `1024` 线程；向上取整 `G = (N + B - 1) / B`；`i = blockIdx.x * blockDim.x + threadIdx.x` 与 `if (i < n)` 越界屏蔽 `WE = 0`。
6. **真实 `cuobjdump` PTX & Ada `sm_89` SASS 单行聚焦（`PtxSassWireInspectionView`）**：讲到哪行只高亮该行（`S2R`、`IMAD`、`ISETP.GE.AND P0`、`@!P0 LDG/FADD/STG`）。
7. **`malloc` 指针实测报错 700（`IllegalAddressCliffhangerView`）**：直传主板 `DDR` 指针触发 `cudaErrorIllegalAddress (700)`，自然衔接到第 4 集的独立显存与总线搬运。

## 成片规格与常用命令

- **母带规格**：1080p60 · **25,212 帧（420.2s / 7m 00s）** · `-14.0 LUFS` · `out/gpu-ep03-c-to-cuda/gpu-ep03-c-to-cuda.mp4` + `.srt`

```bash
node tools/tv.mjs model gpu-ep03-c-to-cuda
node tools/tv.mjs audio gpu-ep03-c-to-cuda
node tools/tv.mjs stills gpu-ep03-c-to-cuda 1 90 900 1900 3100 4350 5700 7400 8700 10150 12100 14700 17500 20900 24000 --clean --purge
node tools/tv.mjs make gpu-ep03-c-to-cuda
```
