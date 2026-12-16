# 章节、讲稿与证据索引

时间从各集开头算起。资料为核查入口，原图、源码、实验、教学模型分别标明。导读与延伸阅读不能据此认定原文已出镜。编号见[反向索引](research/reverse.md)。章节级关联不等于逐条结论已审。

[第一单元资料表](../videos/_shared/unit1/sources.json) · [第二单元实验](../videos/_shared/unit2/refs/)

| 集 | 时间 | 章 | 依据 |
| --- | --- | --- | --- |
| [01](../videos/unit1-01/script.json) | 00:00 | 为什么会有 GPU？ | 片头 |
| [01](../videos/unit1-01/script.json) | 00:03 | 为什么给照片提亮，适合让 GPU 来算？ | 模型 · question.ts · 1920 × 1080 灰度逐点提亮与平均值，示意图缩采样 |
| [01](../videos/unit1-01/script.json) | 00:49 | 十个加法器，怎样才能一起工作？ | 模型 · src/core/workload.ts · 输入 10 到 19，逐点加十与前缀和 |
| [01](../videos/unit1-01/script.json) | 01:34 | 总和存在哪儿，下一步为什么要等？ | 模型 · question.ts feedback · 加法器、选择器、上升沿采样与保持，教学模型 · 同步电路推导 · sim.ts |
| [01](../videos/unit1-01/script.json) | 02:45 | 只要最后的和，能省掉几轮等待？ | 模型 · S17 · ep01.ts case 1 · binary32 在 2²⁴ 处向上间距 2，Math.fround 复核。S17 为延伸阅读 · IEEE 754 binary32 · Math.fround 复核 |
| [01](../videos/unit1-01/script.json) | 04:12 | 03 独立数据并行与阵列排程 | 原图 · S10 · §3.1 PDF 21 · 不同元素独立时可同时执行 |
| [01](../videos/unit1-01/script.json) | 05:29 | 04 延迟导向 vs 吞吐导向 | 原图 · S10 · Fig.1 PDF 22 · 资源取舍示意，不能用色块面积反推核数 |
| [01](../videos/unit1-01/script.json) | 06:42 | 05 流水线：吞吐上升与单份延迟不变 | 模型 · ep01.ts case 4 · 等长四段、无停顿模型；寄存器开销另计 · 四段等时教学模型 |
| [01](../videos/unit1-01/script.json) | 07:54 | 06 等面积硅片预算：16 小核 vs 4 大核 | 原图 · S01 · 论文图 1 PDF 3 · 对称组织的模型预算 · Hill & Marty · Amdahl’s Law in the Multicore Era · 2008 · 图 1，刊页 35 · 核面积与性能假设 · 刊页 34 |
| [01](../videos/unit1-01/script.json) | 09:19 | 07 8/9 临界切换点与动态大核代价 | 原图 · S01 · PDF 3 曲线 · 8/9 交点取决于课内速度假设 · Hill & Marty 2008 · 图 1、对称及动态多核模型 |
| [01](../videos/unit1-01/script.json) | 10:38 | 08 CPU 为何把面积花在缓存与乱序 | 原图 · S04 · Lec20b PDF 22 · 缓存与乱序的面积权衡 |
| [01](../videos/unit1-01/script.json) | 11:54 | 09 SPMD 线程映射：一份代码多份编号 | 原图 · S04 · Lec20b PDF 25 · 相同程序、不同编号和私有状态 |
| [01](../videos/unit1-01/script.json) | 13:02 | 10 块内共享存储与栅栏同步 | 原图 · S10 · §3.3 PDF 22 · 块内共享与同步，另核对屏障参与条件 |
| [01](../videos/unit1-01/script.json) | 14:11 | 11 跨块隔离与两阶段全局归约 | 原图 · S10 · PDF 24 · 独立块和分阶段归约 · CUDA Programming Guide §3.3 · Thread Hierarchy |
| [01](../videos/unit1-01/script.json) | 15:26 | 12 Warp 32 路打包与块尺寸对齐损耗 | 原图 · S04 · Lec20b PDF 14 · 分组和尾束，32 对应该目标 · CUDA Best Practices · Thread and Block Heuristics |
| [01](../videos/unit1-01/script.json) | 16:42 | 13 延迟、带宽与细粒度多线程延迟隐藏 | 原图 · S04 · Lec20b PDF 14 · 以就绪工作填补等待，单次访问延迟仍在 |
| [01](../videos/unit1-01/script.json) | 18:04 | 14 驻留、就绪与记分牌依赖检查 | 源码 · S10 · PDF 162、VX_scoreboard_table.sv 展示 L76–79、105–111、133–140、303–310 · CUDA Programming Guide 13.4 · §8.2.3 · PDF 162 · Vortex · 保留与释放目的寄存器 · CUDA Guide §8.2.3 + Vortex VX_scoreboard_table.sv |
| [01](../videos/unit1-01/script.json) | 19:26 | 15 仲裁反压握手与线程内指令级并行 | 源码 · S10 · VX_scoreboard.sv L168–172、223–232 · 候选与成功交接分开计数 · Vortex · 发射候选与握手 · Vortex · 执行单元拥塞也会影响就绪 · Vortex VX_scoreboard.sv + CUDA Guide §8.2.3 · ILP |
| [01](../videos/unit1-01/script.json) | 20:42 | 16 12B/Op 带宽墙、Amdahl 上限与异构分工 | 推导 · S04 · S11 · Lec20b PDF 24、Best Practices §4.1.3 · 每项 12 B 为逻辑读写量 |
| [01](../videos/unit1-01/script.json) | 22:06 | 再看这张照片，哪些工作交给 GPU？ | 模型 · workload.ts · 十个点的均值 14.5，回到逐点计算与归约 |
| [02](../videos/unit1-02/script.json) | 00:00 | 一幅画，怎样变成一道题？ | 片头 |
| [02](../videos/unit1-02/script.json) | 00:03 | 第一笔从哪里落下 | 推导 · S36 · 顶点、采样点和覆盖，参看 Rasterization |
| [02](../videos/unit1-02/script.json) | 00:25 | 远处的东西为什么显得小？ | 模型 · graphics.ts · 相似三角形与透视除法 |
| [02](../videos/unit1-02/script.json) | 01:11 | 三个顶点怎样落到屏幕上？ | 模型 · graphics.ts · 三个顶点的投影和屏幕变换 |
| [02](../videos/unit1-02/script.json) | 01:58 | 相机向右走，为什么整幅画向左移？ | 解析几何 · 相机与投影 |
| [02](../videos/unit1-02/script.json) | 03:17 | 把“在边的哪一侧”变成一次计算 | 推导 · S36 · 有向边函数的符号；边界归属另定 |
| [02](../videos/unit1-02/script.json) | 04:09 | 三条边，三个判断 | 推导 · S36 · model.ts sampleWeights · 三个半平面求交 |
| [02](../videos/unit1-02/script.json) | 04:44 | 已经算过一个点，右边那个还要重算吗？ | 有向面积推导 · 非产品电路 |
| [02](../videos/unit1-02/script.json) | 05:52 | 三个角之间的颜色 | 推导 · S36 · model.ts sampleWeights · 重心权重和为一 |
| [02](../videos/unit1-02/script.json) | 06:25 | 砖缝为什么会在斜面上滑动？ | 核查入口 · S36 · 见同栏原件或推演记录 · Vulkan Rasterization · perspective interpolation |
| [02](../videos/unit1-02/script.json) | 07:33 | 程序从哪儿取得表面花纹？ | 模型 · graphics.ts · 纹理坐标示例，采样器规范待定位 |
| [02](../videos/unit1-02/script.json) | 08:21 | 片元怎样成为像素 | 推导 · S37 · S38 · 片元测试与颜色混合顺序 |
| [02](../videos/unit1-02/script.json) | 08:54 | 同一个像素，先画谁会改变结果？ | 核查入口 · S37 · S38 · 见同栏原件或推演记录 · Vulkan · Fragment Operations 和 Framebuffer |
| [02](../videos/unit1-02/script.json) | 10:00 | 哪些步骤需要写程序？ | 导读 · S36 · S37 · 光栅化和片元操作的接口分工 |
| [02](../videos/unit1-02/script.json) | 10:31 | 画面一变，闲下来的是谁？ | 模型 · S08 · 固定顶点和片元资源的负载失衡示例，非实测 |
| [02](../videos/unit1-02/script.json) | 11:08 | 两种程序，共用一批计算电路 | 导读 · S08 · Fermi 统一着色资源，原图见相邻 read_unified |
| [02](../videos/unit1-02/script.json) | 11:51 | 统一了着色资源，哪些电路还保留？ | 核查入口 · S08 · S06 · 见同栏原件或推演记录 · NVIDIA Fermi 白皮书 · 第 4 页回顾 G80 · NVIDIA Ada · 图 2 · GPC 局部结构 |
| [02](../videos/unit1-02/script.json) | 12:43 | 把数据放进纹理 | 导读 · GPU Gems 2 第 31 章 §31.1.3 · 纹理存储输入 |
| [02](../videos/unit1-02/script.json) | 13:12 | 借用图形接口的代价 | 导读 · GPU Gems 2 第 31 章 §31.3 · 片元输出位置约束 |
| [02](../videos/unit1-02/script.json) | 13:38 | 把写入的问题改成读取的问题 | GPU Gems 2 §31.1.3、§31.3 |
| [02](../videos/unit1-02/script.json) | 14:53 | 把坐标交给计算程序 | 导读 · S10 · 线程层级 · 从坐标到数组下标 |
| [02](../videos/unit1-02/script.json) | 15:28 | 哪些资源决定一个块能不能留下来？ | 导读 · S10 · S06 · §8.2.3、Ada 图 5 · 块的驻留约束 |
| [02](../videos/unit1-02/script.json) | 16:13 | 从整颗 AD102 找到一条指令的执行资源 | 核查入口 · S06 · 见同栏原件或推演记录 · NVIDIA Ada · 图 1 · 完整 AD102 · 图 2 · 一个 GPC · 图 5 · 单个 Ada SM · 分区配置的文字说明 · 第 10 页 |
| [02](../videos/unit1-02/script.json) | 17:27 | 在一张 SM 图里找到乘法和加法 | 核查入口 · S06 · 见同栏原件或推演记录 · Ada AD102 白皮书 · 第 10 页和图 5 |
| [02](../videos/unit1-02/script.json) | 18:36 | 画出四个结果，只读进来八个数 | 核查入口 · S06 · 见同栏原件或推演记录 · 矩阵乘法推导 · Ada Tensor Core 适用范围 |
| [02](../videos/unit1-02/script.json) | 19:53 | 从屏幕坐标转到数组地址，先核对同一组下标 | 核查入口 · S04 · 见同栏原件或推演记录 · ETH Zürich · Onur Mutlu · GPU Programming · 2026 春 · 第 34 页 |
| [02](../videos/unit1-02/script.json) | 20:49 | 还有空位，为什么放不下第三个块？ | 模型 · S10 · §8.2.3 · 96 个单位的教学预算，非设备规格 |
| [02](../videos/unit1-02/script.json) | 21:38 | 多留一个临时值，为什么可能少放一个块？ | 核查入口 · S06 · 见同栏原件或推演记录 · Ada 图 5 · 总量上界 |
| [02](../videos/unit1-02/script.json) | 22:51 | 什么改变了，什么还在 | 导览 · S36 · S10 · 采样位置和计算下标的映射对照 |
| [03](../videos/unit1-03/script.json) | 00:00 | 片头 | 片头 |
| [03](../videos/unit1-03/script.json) | 00:03 | 一行函数调用怎样交到处理器手里？ | 模型 · model/sim.ts · MAIN_BYTES、MAIN_OBJDUMP_INTEL 与 decodeX86 |
| [03](../videos/unit1-03/script.json) | 01:30 | 同一串数字，按什么规则读？ | 导读 · S16 · 目标架构决定原生执行边界，见 01b-v2/architecture-notes.md |
| [03](../videos/unit1-03/script.json) | 01:51 | 目标文件有了调用指令，为什么还要链接？ | GCC 15.2 · symbol.c / link.txt |
| [03](../videos/unit1-03/script.json) | 03:05 | 从十加二十到两个字节 | 实验 · 01b-v2/observe-x86.c、objdump.txt · 01 D0 是一种合法编码 |
| [03](../videos/unit1-03/script.json) | 03:34 | 为什么两个字符能写下八个位？ | 推导 · model/isa.ts · 每位十六进制对应四位二进制 |
| [03](../videos/unit1-03/script.json) | 04:21 | 从每一位读出加法的含义 | Intel SDM 卷 2 ADD、ModR/M · 01b-v2 |
| [03](../videos/unit1-03/script.json) | 05:37 | 源代码没变，为什么反汇编里找不到 ADD？ | add.c · 同一个源函数 · GCC 15.2 · -O0 · Intel 语法 · 同一函数 · -O2 · 精确字节探针 · 独立指定寄存器初值 · 实际执行输出 |
| [03](../videos/unit1-03/script.json) | 06:37 | 低三十二位都是零，怎样看出发生了进位？ | Intel SDM ADD · 两组 32 位逻辑推演 |
| [03](../videos/unit1-03/script.json) | 07:41 | 显卡怎样算出同一个三十？ | 实验 · S16 · 01b-v2/nvdisasm.txt、cuobjdump.txt 与 add.sm89.cubin 同一目标 |
| [03](../videos/unit1-03/script.json) | 08:23 | 程序能依赖哪些规则？ | 导读 · 01b-v2/architecture-notes.md · Intel SDM 卷 2 ADD 和 ModR/M |
| [03](../videos/unit1-03/script.json) | 09:02 | 共享 ISA 的不同实现 | 推导 · model/isa.ts · 共同指令语义和实现自由度，微架构对照原文待定位 |
| [03](../videos/unit1-03/script.json) | 09:17 | 原生机器码的边界 | 推导 · S16 · 01b-v2 CPU 与 sm_89 输出对照，仅讨论原生执行 |
| [03](../videos/unit1-03/script.json) | 09:25 | 回到 CUDA 源码 | 导览 · S10 · 函数执行空间限定符 |
| [03](../videos/unit1-03/script.json) | 09:30 | 在声明上写明执行目标 | 源码 · S10 · full/hello.cu · 函数声明与执行位置 |
| [03](../videos/unit1-03/script.json) | 10:02 | 把两种目标装进一个程序 | 实验 · S12 · full/hello-images.txt · 编译流程与设备映像 |
| [03](../videos/unit1-03/script.json) | 10:39 | 一个 hello 文件，如何装下两类代码？ | 核查入口 · S12 · 见同栏原件或推演记录 · CUDA Compiler Driver 13.5 · 图 1，印刷页 12 · 本机 hello.cu · cuobjdump 的两次列表输出 · 实际构建和提取命令 |
| [03](../videos/unit1-03/script.json) | 11:42 | 同一份源码，装三种设备映像 | 核查入口 · S12 · 见同栏原件或推演记录 · NVCC 手册 · images.txt |
| [03](../videos/unit1-03/script.json) | 12:59 | 两个文件各自编译，设备上的函数去哪找？ | 核查入口 · S12 · 见同栏原件或推演记录 · NVCC 第 6 章 · helper.cu、kernel.cu、missing.log |
| [03](../videos/unit1-03/script.json) | 14:09 | 启动一次，谁来打印 | 实验 · S10 · full/direct.txt、sync.txt · 两次终端输出 |
| [03](../videos/unit1-03/script.json) | 14:32 | 从启动到输出 | 实验 · S10 · full/hello.cu · 启动、等待和打印，结果限本次运行 |
| [03](../videos/unit1-03/script.json) | 14:57 | 只改变一个条件 | 实验 · S10 · full/sync.txt · 完成等待与输出次序分开 |
| [03](../videos/unit1-03/script.json) | 15:19 | 打印顺序能告诉我们哪条线程先算完吗？ | hello.cu 记录与顺序示意 |
| [03](../videos/unit1-03/script.json) | 16:18 | 把编号变成下标 | 模型 · S10 · CUDA Thread Hierarchy · 循环变量对应工作索引 |
| [03](../videos/unit1-03/script.json) | 16:47 | 让线程选择自己的数据 | 推导 · S10 · model/sim.ts simulateMultiBlockGrid · 展开逻辑工作 |
| [03](../videos/unit1-03/script.json) | 17:17 | 把数组分给多个线程块 | 推导 · S10 · model/sim.ts · 向上取整和边界 |
| [03](../videos/unit1-03/script.json) | 17:44 | 只用块内编号会漏掉谁？ | 推导 · S10 · Thread Hierarchy · 块号、块宽与局部编号 |
| [03](../videos/unit1-03/script.json) | 18:28 | 三个块里都有零号线程 | 推导 · S10 · full/vector.cu · blockIdx.x × blockDim.x + threadIdx.x |
| [03](../videos/unit1-03/script.json) | 18:51 | 最后两条线程怎么办 | 实验 · S16 · full/vector.sass.txt · 谓词与越界退出 |
| [03](../videos/unit1-03/script.json) | 19:17 | 沿着第十号线程查反汇编 | 实验 · S13 · S16 · full/vector.ptx.txt 和 vector.sass.txt · 虚拟与原生指令 |
| [03](../videos/unit1-03/script.json) | 19:48 | 同一处判断，两条执行路径 | 实验 · S16 · full/vector.sass.txt · EXIT 和 STG.E |
| [03](../videos/unit1-03/script.json) | 20:16 | 同一行 if，为什么编译成了提前退出？ | 核查入口 · S13 · 见同栏原件与实测 · vector.cu · 读写都在条件内 · 同一文件中的 PTX · 同一文件的 sm_89 原生反汇编 · PTX ISA §10.1 · %tid · §10.2 · %ntid · §10.6 · %ctaid |
| [03](../videos/unit1-03/script.json) | 21:14 | 沿着 R6 追一次地址，为什么它后来变了？ | 核查入口 · S16 · 见同栏原件或推演记录 · vector.sass.txt · 0030–00e0 |
| [03](../videos/unit1-03/script.json) | 22:22 | 换一个下标公式，会读到多少段地址？ | 核查入口 · S11 · 见同栏原件或推演记录 · Best Practices §10.2.1.2、§10.2.1.4 |
| [03](../videos/unit1-03/script.json) | 23:27 | 下标正确，地址也要可访问 | 导读 · S10 · full/vector.cu · 设备指针与地址可达性 |
| [03](../videos/unit1-03/script.json) | 23:56 | 把一次计算完整走通 | 实验 · S10 · full/vector.cu、result.txt · 分配到回读 |
| [04](../videos/unit1-04/script.json) | 00:00 | 第十个数 | 片头 |
| [04](../videos/unit1-04/script.json) | 00:03 | 一个数，两份答案 | 实验 · measured.txt · 第十格哨兵和 57 |
| [04](../videos/unit1-04/script.json) | 00:28 | 先分清容量和长度 | 源码 · observe.cu · 分配容量与有效长度 |
| [04](../videos/unit1-04/script.json) | 00:51 | 地址和里面的数，各占多少地方？ | 推导 · observe.cu · 元素宽度和指针宽度 |
| [04](../videos/unit1-04/script.json) | 01:35 | 地址写在哪儿？ | 源码 · S10 · observe.cu · cudaMalloc 写回地址 |
| [04](../videos/unit1-04/script.json) | 02:08 | 地址和内容走不同的路 | 源码 · S10 · observe.cu · cudaMemcpy 输入方向 |
| [04](../videos/unit1-04/script.json) | 02:44 | 数值相同的地址够用吗？ | 导读 · S26 · CUDA Unified Memory · 数值与可访问性 |
| [04](../videos/unit1-04/script.json) | 03:20 | 八个 F 从哪里来 | 实验 · measured.txt · n=8 的输出与哨兵 |
| [04](../videos/unit1-04/script.json) | 03:49 | 追到设备的第十格 | 实验 · observed.sass.txt、measured.txt · n=10 输出 |
| [04](../videos/unit1-04/script.json) | 04:17 | 设备算完，主机手里有什么？ | 实验 · S27 · measured.txt · after synchronize before copy |
| [04](../videos/unit1-04/script.json) | 04:48 | 五十七到达主机 | 实验 · S27 · measured.txt · after copy 与保护区 |
| [04](../videos/unit1-04/script.json) | 05:19 | 同步返回时，CPU 读的究竟是哪份存储？ | 核查入口 · S11 · 见同栏原件与实测 · observe.cu · 初始化、启动、检查和回传 · 程序的三次打印 · CUDA Best Practices Guide 13.5 · 图 2 · 存储空间 |
| [04](../videos/unit1-04/script.json) | 06:09 | 谁必须等谁？ | 推导 · S27 · depth/kernel.cu、events.txt · 跨流事件依赖 |
| [04](../videos/unit1-04/script.json) | 07:01 | 两条流，怎样让复制等对那一次写入？ | 核查入口 · S10 · S27 · 见同栏原件或推演记录 · CUDA Guide §6.2.8.8 · kernel.cu / events.txt |
| [04](../videos/unit1-04/script.json) | 08:14 | 谁在搬运数据？ | 导读 · S32 · Linux DMA HOWTO · 地址域和搬运示意，非具体驱动跟踪 |
| [04](../videos/unit1-04/script.json) | 08:55 | 相同的计算，怎样安排存储？ | 导读 · S26 · CUDA Unified Memory · 物理存储与编程接口 |
| [04](../videos/unit1-04/script.json) | 10:01 | 命令怎么到达设备？ | 源码 · Vortex device.cpp L922–938 · 环形队列通知 |
| [04](../videos/unit1-04/script.json) | 10:46 | 两个计数器怎样管理一圈存储？ | 模型 · depth/sim.ts ringOffset · 八格逻辑模型与字节指针分栏 |
| [04](../videos/unit1-04/script.json) | 11:45 | 从八个格子换到程序真正使用的字节 | Vortex device.cpp 87–101、825–831 |
| [04](../videos/unit1-04/script.json) | 12:51 | 高半还是零，为什么要再写一次？ | ① 软件发布命令 · device.cpp · ② 寄存器写入 · VX_cp_axil_regfile.sv · ③ 取命令状态机 · VX_cp_fetch.sv · device.cpp 922–938、VX_cp_axil_regfile.sv 427–431 |
| [04](../videos/unit1-04/script.json) | 14:01 | 地址被接收了，为什么队头还没动？ | VX_cp_fetch.sv 127–154 |
| [04](../videos/unit1-04/script.json) | 15:04 | 把问题放大到四百万个数 | 实验 · observe.cu、timings.json · 输入规模 |
| [04](../videos/unit1-04/script.json) | 15:41 | 八次更新，哪些数据来回走了八次？ | 推导 · observe.cu · 八次更新的逻辑字节量 |
| [04](../videos/unit1-04/script.json) | 16:26 | 为什么两组实验都用锁页内存？ | 导读 · S11 · §10.1 · 页锁定缓冲区与传输 |
| [04](../videos/unit1-04/script.json) | 17:13 | 同一台机器，交替测量 | 实验 · timings.json · 本设备交替计时 |
| [04](../videos/unit1-04/script.json) | 17:51 | 复制量降到八分之一，实测为什么只快约六倍？ | 核查入口 · S11 · 见同栏原件或推演记录 · CUDA Best Practices Guide 13.5 · §10.1，印刷页 31 · 计时窗口与交换指针 · 全部 22 个样本和中位数 |
| [04](../videos/unit1-04/script.json) | 18:59 | 把两种节省分开测，时间各差多少？ | scan.cu / samples.txt · 主机端到端计时 |
| [04](../videos/unit1-04/script.json) | 20:16 | 只算一步，还能省掉中间的传输吗？ | 两种长度、三种步数、三种方案各 11 次 |
| [04](../videos/unit1-04/script.json) | 21:27 | 一块芯片上，谁算，谁存，谁搬？ | 原图 · S06 · AD102 图 1 · 芯片功能域，不推断实测时序 |
| [04](../videos/unit1-04/script.json) | 22:17 | 带宽相差四十倍，程序就会慢四十倍吗？ | 模型 · postscript.ts · 假设带宽与串行耗时估算 |
| [04](../videos/unit1-04/script.json) | 23:28 | 下一个使用者在哪里？ | 导览 · measured.txt · 下一使用者决定回传时机 |
| [05](../videos/unit2-05/script.json) | 00:00 | 第十个数，在芯片的什么地方算？ | 核查入口 · S06 · S13 · 见同栏原件或推演记录 · Ada 图 1 · PTX §10.8 |
| [05](../videos/unit2-05/script.json) | 01:08 | 一次启动到底交出了多少工作？ | probe.cu · sum |
| [05](../videos/unit2-05/script.json) | 02:18 | 二维索引里，哪一个宽度该乘进去？ | 二维行主序推导 |
| [05](../videos/unit2-05/script.json) | 03:27 | 一个块为什么要有一个安放它的地方？ | 核查入口 · S06 · 见同栏原件或推演记录 · Ada 图 1、5 · 普通块 |
| [05](../videos/unit2-05/script.json) | 04:37 | 还空着十六个位置，为什么装不下下一块？ | 64 个位置、6 份存储的教学模型 |
| [05](../videos/unit2-05/script.json) | 05:49 | 最后一个块，让谁来接？ | sim.ts · schedule |
| [05](../videos/unit2-05/script.json) | 06:56 | 让每个块留下执行地点 | probe.cu · mapBlocks / mapBlocks.sass |
| [05](../videos/unit2-05/script.json) | 08:05 | 三次运行，块号和处理器号能对上吗？ | 核查入口 · S13 · 见同栏原件或推演记录 · observed.txt · 第 2–7 行 |
| [05](../videos/unit2-05/script.json) | 09:17 | 派发一块工作，需要准备几组状态？ | Fermi 18 · VX_cta_dispatch.sv 264–270 |
| [06](../videos/unit2-06/script.json) | 00:00 | 同一条加法，哪些东西可以共用？ | 标量与并行通路示意 |
| [06](../videos/unit2-06/script.json) | 01:05 | 一百二十八位加法和四个三十二位加法 | x86 PADDD · 元素宽度推导 |
| [06](../videos/unit2-06/script.json) | 02:11 | 在 CPU 的目标文件里找四个加号 | 核查入口 · S02 · 见同栏原件或推演记录 · vec.c、vec.txt · GCC |
| [06](../videos/unit2-06/script.json) | 03:18 | 寄存器里有三十二个数，就要有三十二个加法器吗？ | ETH Lec29a PDF 89 |
| [06](../videos/unit2-06/script.json) | 04:22 | 程序里只写一个下标，硬件从哪里找到另外三十一个？ | sum.sass 00b0 |
| [06](../videos/unit2-06/script.json) | 05:34 | 第二行从几号位置开始？ | coords.sass、observed.txt 8–11 |
| [06](../videos/unit2-06/script.json) | 06:43 | 一条线程能直接拿到邻居的临时值吗？ | 核查入口 · S10 · 见同栏原件或推演记录 · CUDA Warp Shuffle Functions |
| [06](../videos/unit2-06/script.json) | 07:54 | 三十二个数，经过五次交换以后 | exchange.sass、probe.cu |
| [06](../videos/unit2-06/script.json) | 09:05 | 有三十二份状态，为什么加法还会等？ | sum.sass 0080–00c0 |
| [07](../videos/unit2-07/script.json) | 00:00 | 从一条等数据的加法开始 | CUDA §8.2.3 |
| [07](../videos/unit2-07/script.json) | 01:06 | 四十八束，是怎样算出来的？ | 核查入口 · S10 · 见同栏原件或推演记录 · build.txt、observed.txt |
| [07](../videos/unit2-07/script.json) | 02:18 | 把块缩小，反而只剩一半？ | observed.txt · 32/48/64 |
| [07](../videos/unit2-07/script.json) | 03:24 | 一块多要一份临时存储，谁得让位置？ | Ada Tuning Guide §1.4.1 · API |
| [07](../videos/unit2-07/script.json) | 04:39 | 四拍的间隔，几份独立工作能填上？ | 四拍单出口示意 |
| [07](../videos/unit2-07/script.json) | 05:47 | 寄存器里明明有数，怎样知道它过期了？ | VX_scoreboard_table.sv 79、110、133–138、219–220 |
| [07](../videos/unit2-07/script.json) | 06:58 | 两份工作都准备好了，为什么这一拍一条也没发？ | VX_scoreboard.sv 172、224、232 |
| [07](../videos/unit2-07/script.json) | 08:08 | 一直有工作，执行端为什么还会堵住？ | VX_scoreboard_table.sv 271 · 四格示意 |
| [07](../videos/unit2-07/script.json) | 09:19 | 一张执行记录，应该先数什么？ | 八拍推演 |
| [08](../videos/unit2-08/script.json) | 00:00 | 同一束里，有人加二十，有人乘三 | choose · 线程编号 |
| [08](../videos/unit2-08/script.json) | 01:09 | 怎样知道三十二个人分别选了哪边？ | observed.txt · vote |
| [08](../videos/unit2-08/script.json) | 02:19 | 同样是三十二人选加法，工作量会相同吗？ | 三条和五条的分支模型 |
| [08](../videos/unit2-08/script.json) | 03:25 | 写了条件，机器指令里却找不到对应的跳转 | choose.sass 0120–0140 |
| [08](../videos/unit2-08/script.json) | 04:33 | 谁还在执行，和谁满足条件是一回事吗？ | 八位成员示意 |
| [08](../videos/unit2-08/script.json) | 05:39 | 重汇聚栈到底存了什么？ | VX_split_join.sv 60–70 · VX_ipdom_stack.sv 65–68、109–114 |
| [08](../videos/unit2-08/script.json) | 06:49 | 一束线程为什么需要分别记住执行进度？ | 核查入口 · S09 · 见同栏原件或推演记录 · Volta 图 21、23 |
| [08](../videos/unit2-08/script.json) | 08:02 | 交换相邻两个数，需要等在哪一行？ | 核查入口 · S10 · 见同栏原件或推演记录 · CUDA Synchronization Functions |
| [08](../videos/unit2-08/script.json) | 09:07 | 调整数据顺序，能把分歧消掉吗？ | 重排成本推导 |
| [09](../videos/unit2-09/script.json) | 00:00 | 一条加法到底要读多少数据？ | sum.sass · 逻辑流量 |
| [09](../videos/unit2-09/script.json) | 01:07 | 每个人都有二号寄存器，名字为什么不会撞？ | 逻辑寄存器表 |
| [09](../videos/unit2-09/script.json) | 02:12 | 六万五千五百三十六个单位，分布在哪里？ | 核查入口 · S06 · 见同栏原件或推演记录 · Ada 图 5 · 设备属性 |
| [09](../videos/unit2-09/script.json) | 03:29 | 同一片存储要同时读两个位置，怎样接线？ | 四存储体教学模型 |
| [09](../videos/unit2-09/script.json) | 04:35 | 读开源代码，寄存器编号从哪里切开？ | VX_opc_gpr_bank.sv 25–26、73–97 |
| [09](../videos/unit2-09/script.json) | 05:50 | 两份请求只拿到一份，下一拍重读哪一个？ | VX_opc_unit.sv 93、96、187–193 |
| [09](../videos/unit2-09/script.json) | 07:00 | 让仿真器在中间插入一拍暂停 | banks.sv、banks.txt |
| [09](../videos/unit2-09/script.json) | 08:15 | 凑齐两个数以后，谁来接手？ | 核查入口 · S06 · 见同栏原件或推演记录 · Ada 图 5 |
| [09](../videos/unit2-09/script.json) | 09:24 | 五十七写进了寄存器，数组里就有了吗？ | sum.sass、observed.txt |
