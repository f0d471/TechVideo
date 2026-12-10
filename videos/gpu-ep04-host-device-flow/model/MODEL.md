# 对象模型：数据怎样跨过主板进显卡：从五级流水看透 Host、Device、MMIO 与 DMA (`gpu-ep04-host-device-flow`)

> **第一道强制工序**：从 Ep 03 结尾实测 `cudaErrorIllegalAddress (700)` 出发，死死抱住**唯一母模型：【左侧 C/C++ 栈帧与双堆内存】↔【右侧 CPU 五级流水线 (`IF → ID → EX → MEM → WB`) + 地址比较器与系统总线】**，以第一性物理因果长出独立显存、`cudaMalloc((void**)&d_A)`、MMIO 门铃、DMA 拷贝引擎与计算常驻原则。

## 技术栈定位与前置锚点
- **上游衔接**：Ep 03 已经写完语法 100% 合法的 `vecAddKernel`，传入 `malloc()` 指针触发 `cudaErrorIllegalAddress (700)`；本集专门打通五层全栈的第 2 层（Host-Device 互连控制面 + 数据面）。
- **观众前置依赖**：基础 C++（栈帧、值传递 vs 二级指针 `&ptr`）与本科计组 **CPU 五级流水线（`IF → ID → EX → MEM → WB`）**。
- **核心母模型**：CPU `MEM` 级 `[Addr, Data]` 总线出口 + 硬件地址区间比较器 + GPU 独立物理显存与 DMA 状态机。

## 出处分级

| 级别 | 含义 | 本集来源 |
| --- | --- | --- |
| **A 官方文档** | CUDA Guide & Best Practices | `heterogeneous-programming.png`、`memory-spaces-on-cuda-device.png`、`timeline-comparison-for-copy-and-kernel-execution.png`；CUDA Runtime API (`cudaMalloc` / `cudaMemcpy` / `cudaFree`) |
| **C 教科书 / 体系结构** | 计组流水线 + PCIe + PMPP | Hennessy & Patterson CPU 5 级流水线与 MMIO/DMA 模型；Kirk & Hwu *PMPP 4th Ed.* Ch.2 |
| **D 定量性能基准** | 统一 PCIe 4.0 x16 与高带宽显存对照 | `PCIe 4.0 x16 = 25 GB/s` vs `VRAM = 1,000 GB/s`（`40×`），以 `N = 16,000,000` FP32（`64 MB/数组`）构造 4 轨 Nsight 时序波形与 $K = 1..100$ 算子常驻标度曲线 |

## 角色表（确定对象）

1. **带宽物理墙与双地址域（`BANDWIDTH_PHYSICS`）**：`PCIe = 25 GB/s` vs `VRAM = 1,000 GB/s`（`40×` 落差）；直读主板内存会让 `97.5%` GPU 算术单元停转饿死。
2. **C 语言 `main()` 栈帧与二级指针写回（`simulateStackAndDualHeap`）**：对比错误的值传递 `d_A` 与正确的 `(void**)&d_A` 写回显存地址 `0x7000_0000` 及 `cudaError_t` 返回值规范。
3. **CPU 五级流水线 + 总线地址区间译码器（`simulateCpu5StageMmio`）**：同一条 `MEM` 级 `Store [Addr], Data` 指令按物理地址区间分流至主机 `DDR RAM` 或显卡 `BAR0 MMIO Doorbell` 寄存器，直接揭示异步启动的物理本质。
4. **CPU PIO 锁死 vs GPU DMA 拷贝引擎（`simulatePioVsDma`）**：CPU 逐字节搬运锁死五级流水线 vs 仅写 3 条 MMIO 参数 + 1 次门铃唤醒独立 DMA 引擎突发传输 + `Fence` 完成信号。
5. **完整 36 行 `vecAdd.cu` 与 Nsight Systems 四轨波形（`NSIGHT_TIMELINE_SPEC`）**：`CPU API`、`PCIe H2D DMA`、`SM Kernel`、`PCIe D2H DMA` 毫秒级真实并发时序对照。
6. **算子串联论文级标度曲线（`computeOperatorChainScaling`）**：$K = 1..100$ 连续算子下，每步拷回重传 `7.872 K ms` vs `PyTorch .to("cuda")` 常驻显存 `7.68 + 0.192 K ms`（`50%` 算力交叉点 `K = 40`，`K = 100` 提速 `29.3×`）。
