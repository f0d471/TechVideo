# 第一单元 · 分集审阅

四集均可独立观看。每集使用纯色封面、问题实例、资料来源和本集内容导图。片内完整解释本集所需的输入与条件，课间分工只写入课程资料。审阅稿与历史发布记录分别保存。

| 设计书与思维导图 | 旁白 | 复核位置 | 独立任务 |
| --- | --- | --- | --- |
| [EP01](EP01.md) | [全文](EP01-narration.md) | 片尾 | 对比图像提亮与求平均的依赖 |
| [EP02](EP02.md) | [全文](EP02-narration.md) | 01:44、03:37、09:46、11:30、16:34 | 相机横移和走近分别改变什么？专用与共享通路各需要几拍？ |
| [EP03](EP03.md) | [全文](EP03-narration.md) | 06:58、10:08、11:59、17:21、18:19、25:54 | 分辨数据、寄存器编号和地址，定位最终存储 |
| [EP04](EP04.md) | [全文](EP04-narration.md) | 04:08、11:30、13:01、17:21、19:23、26:36 | 根据复制范围和流依赖判断 CPU 读取时机，重算三组实验 |

## 从上一稿到本次审阅

上表的复核时码由 `tools/series-docs.mjs` 按段落 ID 生成。每项对应一段可在 MP4 内复算的内容。网页控件供观众改输入，视频包含原始例子与结果。

| 集数 | 原件或推导 | 观众可以自行验证的关系 |
| --- | --- | --- |
| 02 | [顶点后处理](https://docs.vulkan.org/spec/latest/chapters/vertexpostproc.html)、Fermi 与 Ada | 相机平移后横向相对位置由 3 变成 1。着色负载变化时，16 项独立工作在 4+4 专用通路占 24 个位置，理想共享只需 16 个。 |
| 02 | [Hopper 图 4](https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/) | 验证同一排输入与两列相乘的复用。矩阵示例只计算输出，图中单元的位置、数量不作芯片布局解释。 |
| 03 | [未优化函数](../../videos/unit1-03/model/refs/01b-v2/objdump.txt)、[标志和复制实验](series-lab.txt) | 入参经两个栈槽进入 EDX 与 EAX。两次 ADD 的 CF、ZF、OF 分别为 110 和 001。微架构 A、B 是假设分段。 |
| 03 | [标量核函数](../../videos/unit1-03/model/refs/01b-v2/add.cu)、数组核函数和打印程序 | 标量 R7 与数组 R9 各自写出。CUDA 工具先转换启动语法，主机编译器接收处理后的主机代码。设备可用性与驱动可识别的 PTX 版本分别检查。 |
| 04 | 两轮运行与五份重新初始化的目标 | 主机从偏移 0 复制 36、37、38、39、40 字节，分别得到 FFFFFFFF、FFFFFF39、FFFF0039、FF000039、00000039。复制起点改为第十项时只需 4 B。 |
| 04 | [运行时同步](https://docs.nvidia.com/cuda/cuda-runtime-api/api-sync-behavior.html)、分块混合模型 | 可分页上传、同步回传与异步事件各自确定主机可用时间。复用红蓝混合，在忽略缓存与压缩的模型中分离局部访问和外部访问。 |

[教学检查](../quality/narration-review.md)列出防止改稿丢掉条件的检查。关键图形的渲染与输入分布见 [光栅化](../../videos/_shared/review/rasterLab.ts)、[指令](../../videos/_shared/review/instructionLab.ts)、[内存](../../videos/_shared/review/memoryLab.ts) 和 [状态函数](../../videos/_shared/review/labState.ts)。

## 研究与原件

- [图形专题移交](graphics-lab.json)保留 11 段完整讲稿、原件、锚点和检查要求。EP41 接受裁剪、边函数、公共边、反馈和面积推导。EP42 接受透视校正，EP43 接受混合。它们不计入本片覆盖。
- [C++ 复现实验](../../videos/ep03-review/experiment/verify.sh)在 WSL 使用 GCC 15.2 编译两个翻译单元。[实录](../../videos/ep03-review/experiment/trace.txt)中 0x14 的 01 D0 与 0x115B 的调用来自这次编译，下一条指令 0x1160 加 0x1F 得到 0x117F。puts 和 add_cpu 来自独立实验。

- [原件覆盖矩阵](../knowledge/matrix.md)登记使用范围。[图形原件索引](../../videos/_shared/unit1/sources.json)中的 U1-RASTER、U1-DEPTH、U1-G80、U1-TEX 对应 [Vulkan 覆盖规则](https://docs.vulkan.org/spec/latest/chapters/primsrast.html)、[片元测试](https://docs.vulkan.org/spec/latest/chapters/fragops.html)、[混合](https://docs.vulkan.org/spec/latest/chapters/framebuffer.html)、G80 演进与 [GPU Gems 2 第 31 章](https://developer.nvidia.com/gpugems/gpugems2/part-iv-general-purpose-computation-gpus-primer/chapter-31-mapping-computational)。画廊使用 EP01 的维米尔画作。八路排程由数学关系构造，专用电路与共享执行资源的划分可对照白皮书。
- [Intel SDM](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)卷 2 的 ADD、ModR/M 和卷 1 的通用寄存器定义用于 x86-64 译码。[GCC 15.2 与 CUDA 工具版本](../../videos/unit1-03/model/refs/01b-v2/experiment.log)、[两个寄存器的来源](../../videos/unit1-03/model/refs/01b-v2/objdump.txt)、[优化版本](../../videos/unit1-03/model/refs/01b-v2/objdump-O2.txt)、[设备反汇编](../../videos/unit1-03/model/refs/01b-v2/nvdisasm.txt)。独立字节测试直接指定 EAX、EDX 初值。编译函数的两个参数经栈加载，首参数装入 EDX。
- [nvcc 编译阶段](https://docs.nvidia.com/cuda/cuda-compiler-driver-nvcc/index.html)、[二进制工具](https://docs.nvidia.com/cuda/cuda-binary-utilities/)、[三种映像](../../videos/_shared/unit1/depth/images.txt)与[生成脚本](../../videos/_shared/unit1/depth/lab.sh)。标量实验的 R7 及数组实验的 R9 分属不同程序。[数组程序](../../videos/unit1-04/model/refs/observe.cu)与[反汇编](../../videos/unit1-04/model/refs/observed.sass.txt)配套使用。
- [CUDA Runtime 同步语义](https://docs.nvidia.com/cuda/cuda-runtime-api/api-sync-behavior.html)、[内存管理](https://docs.nvidia.com/cuda/cuda-runtime-api/group__CUDART__MEMORY.html)、[最佳实践](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html)。本集结论针对明确分配的两份存储。跨流次序图是推演，Vortex 的队尾提交是源码阅读。两者都没有拿来声称 NVIDIA 的内部电路结构。
- [双方案计时](../../videos/unit1-04/model/refs/measured.txt)与[三方案扫描](../../videos/_shared/unit1/depth/samples.txt)来自此前独立运行，均在 RTX 4060 Laptop 上记录。首尾时间不可拼接。检查 [scan.cu](../../videos/_shared/unit1/depth/scan.cu) 中的计时范围、预热、轮换次序和全数组校验。

## 本轮实验

在 x86-64 WSL 里从仓库根目录运行 `python3 -u tools/series-lab.py`，需要 GCC 和支持 PTX 9.3 的 CUDA 驱动。脚本使用独立临时目录，执行已有的 add.sm89.cubin，并将 [vecAdd 的 PTX](../../videos/unit1-03/model/refs/full/vector.ptx.txt) 交由驱动即时编译。记录包含两个输入哈希。另以 GCC 扩展汇编的条件码输出直接读取两次三十二位加一的进位、零和有符号溢出标志。此次 JIT 用于核对输出，片中指令和寄存器取自原工具链的反汇编。未重新跑性能实验。

[本次实机输出](series-lab.txt)中，01 C2 将 30 写入 EDX，01 D0 将 57 写入 EAX。设备运行 n=8 后，主机第十格为 FFFFFFFF。n=10 同步后再读仍是旧值。从开头分别回传 36、37、38、39、40 字节，五次独立目标的第十项逐字节变化。实验页用小端序重建这组结果。部分复制只用于观察字节范围。

## 生产与检查

1. 以 `tools/series-design.mjs` 维护每集的分支、样本和移交。每个分支必须引用真实段落，各段保留来源与教学任务。先核查首次引入的术语，再运行 `npm run editorial -- ep02-review`。EP03、04 同理。
2. 旧版媒体由 `node tools/prepare.mjs 2` 等单集入口生成。运行 `npm run review:series -- 2 prepare` 整理引用图，再运行 `npm run review:series -- 2 boards` 查看时间轴草图。相同指令的集号可选 2、3、4。
3. 配音前确认当轮授权。只使用本地白名单中的讲稿，语音对齐在本机运行。禁止通过直接编辑 manifest、词时间或 QA 警告数修正同步。数字锚点使用完整词组。对齐后运行 `node tools/series-docs.mjs`。
4. 依次执行 `proof`、`film`、`sound`、`release`、`check-shots` 和 `verify`，例如 `npm run review:series -- 3 proof`。本入口的 release 仅输出独立审阅目录。proof 检查全部渲染状态并保留每个讲解位置的代表帧。标题、字形、箭头端点和对象内容继续进行目视复核。
5. `npm run health` 校验文档、自动化测试与类型。每章首、中、尾帧与对应渲染状态比较。每章按三个区间选有声窗口对齐。摘要见各集 review.json。自动检查不判断观众掌握程度。
6. 执行 `node tools/series-index.mjs` 核对四集视频指纹和抽帧后生成本机审阅首页。
7. 正式合辑仍使用历史目录。更新合辑需要另行核对发布清单、证据索引、分集时轴和母版。禁止通过更新旧哈希消除差异。
