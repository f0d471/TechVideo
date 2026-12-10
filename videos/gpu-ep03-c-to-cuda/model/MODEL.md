# 对象模型：从 C++ 到第一段 CUDA 程序 (`gpu-ep03-c-to-cuda`)

> **第一道强制工序**：零 CUDA 前置假设，死死锚定**【标准 C/C++ 代码】↔【CPU / GPU 指令译码器 (`ID`) 与并行通道寄存器】**这一单一母模型，每向前走一步只引入解决上一物理瓶颈的最小软件与硬件扩展。

## 技术栈定位与前置锚点
- **上游衔接**：Ep 01/02 已确立 CPU 低延迟大核 vs GPU 高吞吐 SM 阵列的分工；本集补齐“零基础写出一行可在显卡运行的代码”的语言层与编译指令层（五层全栈第 2–3 层）。
- **观众前置依赖**：基础 C++（`printf`、`for` 循环、`malloc` 与数组下标）与本科计组“取指 `IF` + 译码 `ID`”。
- **核心母模型**：左侧 `C++` 源码与运行态输出 $\leftrightarrow$ 右侧 `CPU ID / GPU ID` 双译码器、通道特殊寄存器 `%tid.x`/`%ctaid.x` 与谓词写使能 `P0/WE`。

## 出处分级

| 级别 | 含义 | 本集来源 |
| --- | --- | --- |
| **A 官方文档** | CUDA Toolkit & Compiler Driver 官方规范 | *CUDA C++ Programming Guide* Ch.2；*Best Practices Guide* (`CUDA-components.png`)；*NVCC Docs* (`cuda-compilation-from-cu-to-executable.png`)；`cuobjdump` PTX/SASS 指令集 (`S2R`, `IMAD`, `ISETP`, `@!P0 STG`) |
| **C 教科书 / 课程** | 经典并行教材演进脉络 | Kirk & Hwu, *PMPP 4th Ed.* Ch.2（`vecAdd` 单核循环 → 多 Block 与边界掩码）；NVIDIA DLI CUDA C++ 入门路径（`hello.cu` 与 `cudaDeviceSynchronize`） |
| **D 示意简化** | 清晰展示用小尺度算例 | 单块对比用 `N = 8` 通道；多块拼装用 `N = 10, blockDim = 4 -> gridDim = 3 (12 lanes, 2 masked)`，同时精确对应 `N = 1000, blockDim = 256 -> gridDim = 4 (1024 lanes, 24 masked)` 真实工程尺度 |

## 角色表（确定对象）

1. **五层全栈垂直定位（`TECH_STACK_LAYERS`）**：PyTorch 框架 → CUDA C++ 核函数与 Runtime → `nvcc` / PTX / SASS → CPU 访存总线 MMIO + DMA → GPU 微架构与硅片。
2. **双硬件译码器与 `nvcc` 分流轨迹（`QUALIFIER_ROUTING` & `NVCC_PIPELINE_STEPS`）**：CPU x86 `ID` 译码器 vs GPU SM `ID` 译码器；`__host__`、`__global__`、`__device__` 归属。
3. **异步启动与 `cudaDeviceSynchronize()` 阻塞栅栏（`simulateHelloLaunch`）**：展示省略同步导致 CPU 主线程先于 GPU 输出前 `return 0` 销毁缓冲区（`0` 行打印） vs 同步等待输出 `4` 行。
4. **单块空间展开与只读特殊寄存器 `%tid.x`（`simulateSingleBlockUnroll`）**：CPU `for (i = 0..7)` 8 拍串行遍历 vs GPU `<<<1, 8>>>` 单拍 8 通道并行读取预锁存 `%tid.x`。
5. **多块标尺、向上取整公式与 1-bit 写使能谓词（`simulateMultiBlockGrid`）**：突破单块 `1024` 线程上限，`gridDim = (N + B - 1) / B`，全局坐标 `blockIdx.x * blockDim.x + threadIdx.x`，越界线程 `P0 = (i >= N)` 关闭写使能 `WE = 0`。
6. **真实 `cuobjdump` PTX & Ada `sm_89` SASS 机器码（`VECADD_PTX_SASS_TRACE`）**：逐条连线验证上层 C++ 变量就是硬件寄存器与谓词指令。
7. **`malloc` 指针直传触发 `cudaErrorIllegalAddress (700)`（`ILLEGAL_PTR_TRACE`）**：直观暴露 GPU 无法直接解引用主板 `DDR` 指针的物理断裂点，精准引出 Ep 04。
