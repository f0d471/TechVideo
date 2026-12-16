# Vortex 实验路线

[课程表](../curriculum.md) · [本地工程](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/) · [上游版本](https://github.com/vortexgpgpu/vortex/tree/eec98f0783e6ee7eb25775c87fb9792439464f27)

Vortex 版本 `eec98f0783e6ee7eb25775c87fb9792439464f27`。下表为待验证的实验设计。源码路径和回归目录已核对。用例只提供起点，并不保证其默认配置会经过指定模块。CUDA 走 NVIDIA 工具链，Vortex 使用自己目标的程序和指令。两条路径比较输入、结果、约束与机制，各自保留反汇编。

[实验记录和状态](../labs/README.md) · [验收](../quality/acceptance.md)

## 一条贯穿全程的工作

固定无符号数组 A[i] = 10 + i，B[i] = 20 + 2i。先检查 256 个结果，再改成 259 项并在尾部设哨兵。C[9] = 19 + 38 = 57。每项四字节，第十格相对各自基址偏移 36 字节。第二次实验故意改变映射，保持数学结果。遇到工作项跨多次循环处理时，不要把数组下标当作物理通道号。

1. **程序**　记录输入、输出、参考循环、错误处理和退出码。独立构建目录中运行 CPU 参考、Vortex 功能模型，再运行同配置 RTL。先核对所选后端支持目标功能。
2. **指令**　保存编译参数和实际二进制。定位目标循环、加载、运算、存储的 PC，查找是否因优化合并或消失。实际指令与参考预测分列。
3. **状态**　在波形上选定动态工作身份。记录周期、核与束、PC、参与掩码、源目的、请求标签、地址、有效字节和返回数据。寄存器写回与存储完成各设一个观察点。
4. **干预**　只改一个变量，如返回延迟、Bank 数或队列深度。对 ready/valid 接口，边沿同时接受才计数，等待期间按接口协议检查负载稳定。分别记录取消、重试、合并和拆分，按同一层级对账。
5. **验收**　逐元素相等、哨兵不变、可解释的动态指令链、所有已接受且未取消的工作有归宿。归档版本、配置、命令、原始日志、波形范围、统计脚本、失败样本。只有 RTL 波形才能支持本配置的逐拍说法。

## 源码与候选测试

文件相对 hw/rtl，测试相对 tests/regression。具体信号名从本次构建的实例层级读取。先核实扩展开关、后端、实例是否存在及激励是否命中，再制作镜头。

| EP | RTL | 回归目录 | 新增观察或变体 |
| --- | --- | --- | --- |
| 07,28 | [core/VX_scoreboard_table.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_scoreboard_table.sv) | [raw_order](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/raw_order/) | 保存目的寄存器的占用，比较相关与无关指令 |
| 02,41 | [raster/VX_raster_edge.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/raster/VX_raster_edge.sv) | [gfx_setup_kernel](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/gfx_setup_kernel/) | 记录边系数与覆盖判断，在共享边上取样 |
| 03,24 | [core/VX_decode.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_decode.sv) | [basic](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/basic/) | 从本目标程序提取指令字、源目的和操作类型 |
| 04,46 | [cp/VX_cp_fetch.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/cp/VX_cp_fetch.sv) | [cp_host_alias](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/cp_host_alias/) | 区分队尾更新、地址接受与数据返回 |
| 05 | [core/VX_cta_dispatch.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_cta_dispatch.sv) | [occupancy](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/occupancy/) | 记录块被接收和释放的时刻，检查资源上限 |
| 06,34 | [core/VX_alu_shfl_lane.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_alu_shfl_lane.sv) | [dotproduct](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/dotproduct/) | 检查有效来源、lane 编号与求和中间值，先核对二进制是否含 shuffle |
| 07,32 | [core/VX_scoreboard.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_scoreboard.sv) | [raw_order](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/raw_order/) | 跟踪依赖解除与下游暂停的独立影响 |
| 08 | [core/VX_split_join.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_split_join.sv) | [diverge_loop](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/diverge_loop/) | 单步跟踪嵌套分支的参与集合与恢复位置 |
| 09 | [core/VX_opc_unit.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_opc_unit.sv) | [mixfu](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/mixfu/) | 记录输入接收位与重试，针对同体异址另造压力 |
| 10,11 | [core/VX_lsu_agu.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_lsu_agu.sv) | [sector_merge](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/sector_merge/) | 固定指令与掩码只改变基址或步长，分开线程地址与请求 |
| 12 | [cache/VX_cache_tags.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/cache/VX_cache_tags.sv) | [cache_ways](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/cache_ways/) | 构造组相同而标签不同的行，观察命中随替换策略变化 |
| 13 | [cache/VX_cache_mshr.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/cache/VX_cache_mshr.sv) | [chase](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/chase/) | 追踪分配、链接、填充、重放。另造 A/B/A/C 多请求输入 |
| 14,15 | [mem/VX_lmem_bank.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/mem/VX_lmem_bank.sv) | [lmem_access](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/lmem_access/) | 对照两种步长的读写冲突，核实配置中的体数与端口 |
| 16 | [mem/VX_mem_xbar.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/mem/VX_mem_xbar.sv) | [mstress](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/mstress/) | 改变目标集中程度，数成功交接并检查响应身份 |
| 17 | [mem/VX_mem_bus_delay.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/mem/VX_mem_bus_delay.sv) | [mstress](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/mstress/) | 只在接口注入延迟。DRAM 行命中实验另用内存模拟器 |
| 18,49 | [vm/VX_ptw_walker.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/vm/VX_ptw_walker.sv) | [vm_test](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/vm_test/) | 页内偏移保持，单独测试非法表项与权限，核实启用 VM |
| 18 | [vm/VX_tlb_mshr.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/vm/VX_tlb_mshr.sv) | [vm_sparse](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/vm_sparse/) | 将同页不同缓存行与不同页访问对照，分别统计在途翻译和数据缺失，检查两类等待能否合并 |
| 19,20 | [cache/VX_cache_amo.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/cache/VX_cache_amo.sv) | [fence](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/fence/) | 先核验 AMO 使能与反汇编，另写同址原子累加，对照串行参考 |
| 21 | [core/VX_bar_unit.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_bar_unit.sv) | [bar_vis](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/bar_vis/) | 记录到达集合、放行与读结果，改变屏障轮次 |
| 22 | [mem/VX_mem_req_pending.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/mem/VX_mem_req_pending.sv) | [fence_mp](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/fence_mp/) | 关联未完成计数与顺序实验，禁止从一次执行泛化语言保证 |
| 23 | [mem/VX_gbar_unit.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/mem/VX_gbar_unit.sv) | [gbar_phase](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/gbar_phase/) | 检查跨轮屏障状态和参与范围，进度反例用有限模型 |
| 24 | [core/VX_fetch.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_fetch.sv) | [lazy_fetch](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/lazy_fetch/) | 关联请求 PC、返回标识与指令缓冲 |
| 25 | [core/VX_alu_int_lane.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_alu_int_lane.sv) | [arith](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/arith/) | 比较符号扩展、进位与边界输入 |
| 26 | [fpu/VX_fp_rounding.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/fpu/VX_fp_rounding.sv) | [fp_flags](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/fp_flags/) | 核对所选 FPU 后端后，观察舍入位与异常标志 |
| 27,28 | [core/VX_commit.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_commit.sv) | [vecadd](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/vecadd/) | 关联同一条指令的接收、执行、写回与地址，按有效掩码比对 |
| 28 | [core/VX_core.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_core.sv) | [wb_drain](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/wb_drain/) | 检查停止发射后尚未写回的结果是否排空 |
| 38 | [mem/VX_lmem_unit.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/mem/VX_lmem_unit.sv) | [stencil3d](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/stencil3d/) | 建立邻域参考，核对实际实现是否使用片上局部存储 |
| 40 | [core/VX_scheduler.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_scheduler.sv) | [bfs](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/bfs/) | 统计不规则工作量与空闲，保留逐层 CPU 参考 |
| 42 | [tex/VX_tex_lerp.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/tex/VX_tex_lerp.sv) | [quad_lod](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/quad_lod/) | 检查过滤权重与缩放输入，确认纹理扩展开关 |
| 43 | [om/VX_om_blend.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/om/VX_om_blend.sv) | [gfx_pipeline_kernel](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/gfx_pipeline_kernel/) | 对调源与目标颜色，检查混合结果和写使能 |
| 44 | [raster/VX_raster_core.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/raster/VX_raster_core.sv) | [gfx_binsort_kernel](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/gfx_binsort_kernel/) | 区分软件分箱与硬件光栅化职责 |
| 46 | [cp/VX_cp_completion.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/cp/VX_cp_completion.sv) | [multikernel](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/multikernel/) | 对照提交、执行、完成三个事件 |
| 47 | [cp/VX_cp_dma.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/cp/VX_cp_dma.sv) | [cp_host_alias](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/cp_host_alias/) | 检查描述符、方向、长度与完成状态，区分仿真后端 |
| 58,59 | [tcu/VX_tcu_core.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/tcu/VX_tcu_core.sv) | [sgemm_tcu](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/sgemm_tcu/) | 核对 TCU 配置、矩阵形状和结果容差 |
| 60 | [tcu/VX_tcu_abuf.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/tcu/VX_tcu_abuf.sv) | [sgemm2_dxa](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/sgemm2_dxa/) | 用跟踪确认搬运与消费重叠，不能直接套用 Hopper 时序 |
| 62 | [core/VX_execute.sv](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/hw/rtl/core/VX_execute.sv) | [flash_attn](../../../Raw/AI_Infra/GPU_Architecture/05_open_rtl/vortex/tests/regression/flash_attn/) | 对照 softmax 与分块注意力，核实实际软件路径 |
