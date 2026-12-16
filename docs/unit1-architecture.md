# 第一单元 · 从程序到体系结构

[分集节点与时间](units/Unit01.md) · [前后衔接](knowledge/bridges.md) · [核查入口](coverage.md) · [EP01 标杆](units/EP01.md) · [线程交互实验](unit1-thread-lab.html)

[四集连播](../out/Unit01/index.html) · [连续片](../out/Unit01/第一单元-从零看懂GPU体系结构.mp4) · [原件](../out/Unit01/study.html) · [分段自测](../out/Unit01/新增课程与实验核对.md)

四集从成绩数组、图形采样、编译和数据回传展开。见[逐章索引](coverage.md)和[推导及自测](../videos/_shared/unit1/study.txt)。

## 教学路径

1. **为什么会有 GPU？** 逐点提亮和求平均亮度都需要加法，先比较各自必须等待的输入。从十个灰度值推到使能寄存器、数据依赖、树形归约和舍入。接着讨论独立工作怎样用满有限算力、延迟和吞吐、面积预算与 8/9 交点、线程和线程块、Warp、延迟隐藏、记分牌、仲裁、带宽与异构分工。片尾回到照片，连接下一集的三角形。
2. **一幅画怎样变成一道题**。先移动相机，再挪动一个采样点，用差分代替重复乘法。把同一条边投影前后的中点对齐。交换绘制次序，观察混合如何引入顺序依赖。把右移一格分别写成分散写和聚集读。展开 Ada 分区与容量计算。
3. **一行加法的旅程**。由目标文件的四个占位字节引入重定位，沿 Intel 编码表查操作数，切换输入讨论两种溢出。更换 nvcc 映像组合，删去一个链接输入，观察工具输出。跟踪 R6 和一束线程的全部有效地址。
4. **第十个数**。区分写入、通知、发起读取、接收和消费。八格示意与 Vortex 实现用不同单位。再从固定输入到中间输出，逐步去掉复制，测两个规模与三个迭代次数。

## 原件与适用条件

- [Hill 与 Marty 论文](../../Raw/AI_Infra/GPU_Architecture/03_papers_and_patents/Hill_Marty_2008_Amdahls_Law_Multicore.pdf) 图 1、非对称与动态多核。用理想均分模型比较 16 份资源。动态组织时的 10 ms 为假设。
- [CUDA Programming Guide](../../Raw/AI_Infra/GPU_Architecture/02_nvidia_cuda_docs/CUDA_C_Programming_Guide.pdf) §8.2.3 与 §6.2.8.8。块、束与常驻语义来自指南。投影、计数、流水线和交换例子使用显式教学模型。
- [Vulkan 光栅化](https://docs.vulkan.org/spec/latest/chapters/primsrast.html)、[片元操作](https://docs.vulkan.org/spec/latest/chapters/fragops.html)、[混合](https://docs.vulkan.org/spec/latest/chapters/framebuffer.html) 与 [GPU Gems 2 §31.1.3](https://developer.nvidia.com/gpugems/gpugems2/part-iv-general-purpose-computation-gpus-primer/chapter-31-mapping-computational)。旧图形接口的输出位置限制适用于当时的计算路径。
- [Ada 白皮书](../../Raw/AI_Infra/GPU_Architecture/01_nvidia_whitepapers/NVIDIA_Ada_AD102_Whitepaper.pdf) 第 10–11 页。单个 SM 的资源总量只提供上界。矩阵展示复用，示例尺寸和分配图均不代表芯片物理布局。
- [Intel SDM](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html) 卷 2 ADD 与 ModR/M 表。[NVCC](https://docs.nvidia.com/cuda/cuda-compiler-driver-nvcc/index.html) GPU code 与 Separate Compilation。设备实验使用 nvcc 13.3.73，文档可能属于更新版本。没有测 JIT 缓存。
- [Vortex](../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/) eec98f0783e6ee7eb25775c87fb9792439464f27 的 device.cpp 第 87–101、825–831、922–938 行与 VX_cp_fetch.sv 第 127–154 行。64 B 为行长，64 KiB 环可存 1024 行。没有采集 NVIDIA 内部波形。
- [最佳实践](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html) §10.1 和 §10.2.1。以 CUDA 请求量对比端到端时间。未采集 PCIe 链路计数器、Nsight 轨迹或真实缓存请求量。

## 实验与复现

[本轮证据目录](../videos/_shared/unit1/depth/) 归档了脚本、编译清单与 198 个计时样本。在项目根目录、CUDA 13.3 的 Linux 环境中运行 lab.sh 或 link.sh。脚本会写入该目录的实验输出，复测时应使用单独副本保留原记录。series.ts 是 samples.txt 中 sample 行的数值快照，测试逐行比较。本地双流实验显式使用两个非阻塞流、记录事件、流等待和锁页目的缓冲。

[现行工程与发布命令](repository-map.md) · [讲稿](../videos/README.md)
