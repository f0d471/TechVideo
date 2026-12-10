# 数据怎样跨过主板进显卡：从五级流水看透 Host、Device、MMIO 与 DMA (`gpu-ep04-host-device-flow`)

> **系列地位**：正式系列《从零看懂 GPU 体系结构》第一单元收官第 4 集。从 Ep 03 结尾实测 `cudaErrorIllegalAddress (700)` 出发，每屏严格单焦点推演独立显存带宽壁垒、C 语言栈帧与二级指针写回、CPU 五级流水线 `MMIO` 门铃、`PIO` vs `DMA` 引擎、完整 `vecAdd.cu` 与 Nsight 四轨波形，以及算子常驻显存标度律。

## 确定对象与单焦点镜头设计

详见 [model/MODEL.md](./model/MODEL.md)、[model/sim.ts](./model/sim.ts)、[model/sim.test.mjs](./model/sim.test.mjs) 与 [model/objects.tsx](./model/objects.tsx)（共 10 个单焦点镜头）：

1. **40 倍物理带宽壁垒与官方独立显存边界（`MotherboardBandwidthAndVramView` + CUDA 官方存储通路图）**：`PCIe 4.0 x16 = 25 GB/s` vs `VRAM = 1,000 GB/s`（`40×` 落差）；直读主板 `DDR` 会令 `97.5%` 算术通道空等，显卡必须配备紧贴芯片的独立显存。
2. **C 语言栈帧与二级指针 `(void**)&d_A`（`CStackDoublePointerAndDualHeapView`）**：满幅放大 `main()` 栈格子，对比传值 `d_A` 失效 vs 二级指针 `&d_A` 把显存地址 `0x7000_0000` 写回栈帧并保留返回值传递 `cudaError_t`。
3. **CPU 五级流水线与三路地址译码器（`CpuFiveStageMmioPipelineView`）**：`MEM` 级访存指令按硬件地址区间译码分流至主机 DDR、显卡 `BAR0 MMIO` 门铃（写完 `WB` 立刻返回，解释核函数天生异步）与 `CPU MMU` 缺页拦截；讲到哪条路径仅高亮该路。
4. **控制面与数据面分离（`CpuPioStallView` + `GpuDmaEngineView`）**：独立满幅呈现 CPU 逐字节 `PIO` 搬运 `64 MB`（`3,200` 万条指令占死核心）与 GPU `DMA` 自主突发拷贝引擎（4 条极短 MMIO 唤醒、`Fence` 同步与 `cudaFree`）。
5. **完整 `vecAdd.cu`、Nsight 四轨波形与官方流重叠（`CompleteVecAddCodeView` + `NsightFourTrackWaveformView` + CUDA 官方重叠图）**：独立满幅拆解 36 行代码与 `N = 16,000,000` 实测四轨时序（`H2D 5.12 ms + Kernel 0.192 ms + D2H 2.56 ms = 7.872 ms`，搬运占 `97.6%`）。
6. **算子串联标度曲线（`ScientificResidencyPlotView`）**：$K = 1..100$ 连续算子下，每步重传 `7.872 K ms` vs 常驻显存 `7.68 + 0.192 K ms`（`K = 40` 追平 `50%`，`K = 100` 提速 `29.3×`），揭示 PyTorch `tensor.to("cuda")` 的硬件动因并衔接第二单元。

## 成片规格与常用命令

- **母带规格**：1080p60 · **26,631 帧（443.9s / 7m 24s）** · `-14.0 LUFS` · `out/gpu-ep04-host-device-flow/gpu-ep04-host-device-flow.mp4` + `.srt`

```bash
node tools/tv.mjs model gpu-ep04-host-device-flow
node tools/tv.mjs audio gpu-ep04-host-device-flow
node tools/tv.mjs stills gpu-ep04-host-device-flow 1 90 1500 2800 3750 6200 7300 10800 12400 13800 15600 17750 20800 21800 25400 --clean --purge
node tools/tv.mjs make gpu-ep04-host-device-flow
```
