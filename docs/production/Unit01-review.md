# 第一单元 · 分集审阅

EP01 保持原样。新制作的三集沿用同一组下标，让图像中的一个位置变成数组中的一项，最后追踪设备和主机两份存储。各集 MP4 直接包含完整讲解，实验页可供复算。正式发布记录与审阅稿分别管理。

| 设计书与思维导图 | 旁白 | 复核位置 | 独立任务 |
| --- | --- | --- | --- |
| [EP01](EP01.md) | [全文](EP01-narration.md) | 片尾 | 对比图像提亮与求平均的依赖 |
| [EP02](EP02.md) | [全文](EP02-narration.md) | 06:23、09:36、14:39、19:34 | 移动样本，计算覆盖和权重，再交换两次绘制顺序 |
| [EP03](EP03.md) | [全文](EP03-narration.md) | 07:00、08:23、11:08、23:10 | 分辨数据、寄存器编号和地址，定位最终存储 |
| [EP04](EP04.md) | [全文](EP04-narration.md) | 08:08、09:46、15:12、22:46 | 根据复制范围和流依赖判断 CPU 读取时机，重算三组实验 |

## 研究与原件

- [原件覆盖矩阵](../knowledge/matrix.md)登记使用范围。[图形原件索引](../../videos/_shared/unit1/sources.json)中的 U1-RASTER、U1-DEPTH、U1-G80、U1-TEX 对应 [Vulkan 覆盖规则](https://docs.vulkan.org/spec/latest/chapters/primsrast.html)、[片元测试](https://docs.vulkan.org/spec/latest/chapters/fragops.html)、[混合](https://docs.vulkan.org/spec/latest/chapters/framebuffer.html)、G80 演进与 [GPU Gems 2 第 31 章](https://developer.nvidia.com/gpugems/gpugems2/part-iv-general-purpose-computation-gpus-primer/chapter-31-mapping-computational)。复用 EP01 的[梵高作品](https://www.metmuseum.org/art/collection/search/436535)。光栅增量电路和八路排程由数学关系构造，专用电路与共享执行资源的划分可对照白皮书。
- [Intel SDM](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)卷 2 的 ADD、ModR/M 和卷 1 的通用寄存器定义用于 x86-64 译码。[GCC 15.2 与 CUDA 工具版本](../../videos/unit1-03/model/refs/01b-v2/experiment.log)、[两个寄存器的来源](../../videos/unit1-03/model/refs/01b-v2/objdump.txt)、[优化版本](../../videos/unit1-03/model/refs/01b-v2/objdump-O2.txt)、[设备反汇编](../../videos/unit1-03/model/refs/01b-v2/nvdisasm.txt)。独立字节测试直接指定 EAX、EDX 初值。编译函数的两个参数经栈加载，首参数装入 EDX。
- [nvcc 编译阶段](https://docs.nvidia.com/cuda/cuda-compiler-driver-nvcc/index.html)、[二进制工具](https://docs.nvidia.com/cuda/cuda-binary-utilities/)、[三种映像](../../videos/_shared/unit1/depth/images.txt)与[生成脚本](../../videos/_shared/unit1/depth/lab.sh)。标量实验的 R7 及数组实验的 R9 分属不同程序。[数组程序](../../videos/unit1-04/model/refs/observe.cu)与[反汇编](../../videos/unit1-04/model/refs/observed.sass.txt)配套使用。
- [CUDA Runtime 同步语义](https://docs.nvidia.com/cuda/cuda-runtime-api/api-sync-behavior.html)、[内存管理](https://docs.nvidia.com/cuda/cuda-runtime-api/group__CUDART__MEMORY.html)、[最佳实践](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html)。本集结论针对明确分配的两份存储。跨流次序图是推演，Vortex 的队尾提交是源码阅读。两者都没有拿来声称 NVIDIA 的内部电路结构。
- [双方案计时](../../videos/unit1-04/model/refs/measured.txt)与[三方案扫描](../../videos/_shared/unit1/depth/samples.txt)来自此前独立运行，均在 RTX 4060 Laptop 上记录。首尾时间不可拼接。检查 [scan.cu](../../videos/_shared/unit1/depth/scan.cu) 中的计时范围、预热、轮换次序和全数组校验。

## 本轮实验

在 x86-64 WSL 里从仓库根目录运行 `python3 -u tools/series-lab.py`，需要 GCC 和支持 PTX 9.3 的 CUDA 驱动。脚本使用独立临时目录，执行已有的 add.sm89.cubin，并将 [vecAdd 的 PTX](../../videos/unit1-03/model/refs/full/vector.ptx.txt) 交由驱动即时编译。记录包含两个输入哈希。此次 JIT 用于核对输出，片中指令和寄存器取自原工具链的反汇编。未重新跑性能实验。

[本次实机输出](series-lab.txt)中，01 C2 将 30 写入 EDX，01 D0 将 57 写入 EAX。设备运行 n=8 后，主机第十格为 FFFFFFFF。n=10 同步后再读仍是旧值。从开头分别回传 36、37、38、39、40 字节，五次独立目标的第十项逐字节变化。实验页用小端序重建这组结果。部分复制只用于观察字节范围。

## 生产与检查

1. 以 `tools/series-design.mjs` 维护每集的分支、样本和移交。每个分支必须引用真实段落，各段保留来源与教学任务。先核查首次引入的术语，再运行 `npm run editorial -- ep02-review`。EP03、04 同理。
2. 旧版媒体由 `node tools/prepare.mjs 2` 等单集入口生成。运行 `npm run review:series -- 2 prepare` 整理引用图，再运行 `npm run review:series -- 2 boards` 查看时间轴草图。相同指令的集号可选 2、3、4。
3. 配音前确认当轮授权。只使用本地白名单中的讲稿，语音对齐在本机运行。禁止通过直接编辑 manifest、词时间或 QA 警告数修正同步。数字锚点使用完整词组。对齐后运行 `node tools/series-docs.mjs`。
4. 依次执行 `proof`、`film`、`sound`、`release`、`check-shots` 和 `verify`，例如 `npm run review:series -- 3 proof`。本入口的 release 仅输出独立审阅目录。proof 检查全部渲染状态并保留每个讲解位置的代表帧。标题、字形、箭头端点和对象内容继续进行目视复核。
5. `npm run health` 校验文档、自动化测试与类型。每章首、中、尾帧与对应渲染状态比较。每章按三个区间选有声窗口对齐。摘要见各集 review.json。自动检查不判断观众掌握程度。
6. 执行 `node tools/series-index.mjs` 核对四集视频指纹和抽帧后生成本机审阅首页。
7. 正式合辑仍使用历史目录。更新合辑需要另行核对发布清单、证据索引、分集时轴和母版。禁止通过更新旧哈希消除差异。
