# 01B V2 指令样本的官方资料与解释

- Intel SDM 卷 2 第 2 章给出 ModR/M 的 reg、r/m 及寄存器寻址表。ADD 条目中 01 /r 对应 ADD r/m32, r32。卷 1 的通用寄存器规则规定 64 位模式下写 32 位寄存器清零对应 64 位寄存器的高位。
- NVIDIA CUDA Binary Utilities 的 Ada 指令表将 IADD3 定义为三输入整数加法。实际 nvdisasm 指令、cuobjdump 指令及机器字均从同一文件取得。RZ 是常零操作数。应用代码按输入顺序加载到 R0 和 R7，最终写回 R7，寄存器分配由本次编译决定。
- Arm ISA 术语说明将体系结构可见行为与微架构分开。AArch64 与 x86-64 是两个 CPU ISA。处理器只需在依赖的 ISA 特性范围内兼容，操作系统及程序 ABI 是完整二进制程序能运行的其他前提。
- NVIDIA PTX ISA 文档将 PTX 定义为虚拟机器指令集。SASS 为 GPU 原生指令的文本表示。CUBIN 为包含目标机器代码及相关元数据的 ELF 文件，细节在 01D。
