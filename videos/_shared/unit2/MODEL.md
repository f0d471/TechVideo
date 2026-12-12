# 第二单元 · SIMT 执行

母模型是 256 个无符号数的逐项加法。第十个数始终为 19 + 38 = 57。从程序坐标、硬件位置、发射条件、活跃线程到源操作数和写回，逐集追踪不同层次。派发测试、二维坐标、条件投票和归约使用独立探针，见 refs/probe.cu 与 observed.txt。计时与调度次序不从块号推断。

- 05　PTX ISA §10.8、CUDA Guide Thread Hierarchy、Fermi 白皮书 GigaThread、VX_cta_dispatch.sv 264–270。smid 仅代表读出瞬间。图形布局为逻辑排列。
- 06　ETH Lec29a、29b，vec.c / vec.txt，coords.sass，exchange.sass。32 是 NVIDIA 的束宽，SIMD 通路数量和周期只用于算例。
- 07　CUDA Guide §8.2.3、Ada Tuning Guide §1.4.1、VX_scoreboard_table.sv 79–142、VX_scoreboard.sv 172–232。占用率 API 给上限。时空图按给定延迟模拟。
- 08　Volta 白皮书 Independent Thread Scheduling、CUDA Guide SIMT Architecture、choose.sass、VX_ipdom_stack.sv。投票条件与执行掩码分别标注。栈示意不代表 Ada 电路。
- 09　Ada 图 5、VX_opc_gpr_bank.sv 25–96、VX_opc_unit.sv 93–193 与 sum.sass。四存储体例子仅作模型，读口与写口分别讨论。Vortex 路径相对本地 GPU 原件库 05_open_rtl/vortex/hw/rtl/core，版本 eec98f0783e6ee7eb25775c87fb9792439464f27。
