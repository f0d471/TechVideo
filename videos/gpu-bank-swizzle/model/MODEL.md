# 对象模型：GPU 共享内存 Bank 冲突与 XOR 编址

> 这份文档是本集的**第一道工序**。脚本、分镜、画面都只能讲这里定义的对象，只能对它们做 [sim.ts](./sim.ts) 里实现过的操作。
> 每个数字先过 [sim.test.mjs](./sim.test.mjs)，每种画法先在 [ModelSheet.tsx](./ModelSheet.tsx) 的图版里定稿。

## 出处分级

| 级别 | 含义 | 本集来源 |
| --- | --- | --- |
| **A 官方文档** | NVIDIA 公开承诺的行为契约 | CUDA C++ Programming Guide §Shared Memory (CC 5.x+)；CUDA Best Practices Guide §Shared Memory and Memory Banks；CUTLASS/CuTe `swizzle.hpp` |
| **B 专利 / 论文** | 公开的结构框图 | NVIDIA **US 8,108,625 B1**《Shared memory with parallel access and access conflict resolution mechanism》FIG. 3/4/5/7（原图存于 [refs/](./refs/)）；Gou & Gaydadjiev, *Elastic Pipeline*, CF'11；Jia et al., *Dissecting the NVIDIA Volta GPU Architecture via Microbenchmarking*, arXiv:1804.06826 |
| **C 电路教科书** | 通用 SRAM 电路 | Weste & Harris, *CMOS VLSI Design* Ch.12；OpenRAM 架构文档 |
| **D 示意简化** | 我们主动做的简化，片中必须能说清 | 见各对象的「简化」一栏 |

## 角色表

### ① Warp
- **是什么**：32 条 lane 同时执行一条共享内存 load。交给共享内存的只有 **32 个字节地址**。（A）
- **状态**：`lane → byte`。
- **标准画法**：一排 32 个 lane 槽位，槽位下写地址和算出的 Bank 号。
- **简化**：地址相对 tile 基址，基址按 128 B 对齐记为 0。（D）

### ② Tile（逻辑矩阵）
- **是什么**：程序员写的 `float tile[32][32]`，元素记为 `tile[r][c]`。
- **状态**：每个元素的身份 `(r, c)`，全片不变。
- **标准画法**：32×32 方格；**颜色 = 逻辑列号 c**。同一元素被搬进 Bank 后保持同一颜色，所以布局的效果直接显示为条纹形状。

### ③ 地址映射（布局函数）
- **是什么**：`(r, c) → byte → (字线, Bank, 字节)`。硬件把地址切成 `ROW | BANK | BYTE` 三段，Bank 按 32 位字交织。（B：专利 FIG. 4；A）
  - `bank = (byte >> 2) & 31`，`wordline = byte >> 7`
- **三种布局**（sim 中的 `Layout`）：

  | 布局 | 声明 | `tile[r][c]` 的位置 | 字线 | Bank |
  | --- | --- | --- | --- | --- |
  | 行主序 | `float tile[32][32]` | `r·32 + c` | `r` | `c` |
  | 补位 | `float tile[32][33]` | `r·33 + c` | `⌊(33r+c)/32⌋` | `(r+c) mod 32` |
  | XOR | `float tile[32][32]` | `r·32 + (c ⊕ r)` | `r` | `c ⊕ r` |

- **XOR 的地址解释**：把字线位 `[11:7]` 异或进 Bank 位 `[6:2]`，即 CuTe `Swizzle<5,0,5>`（按 float 偏移计）。（A，已由测试逐元素验证）
- **标准画法**：12 位地址位段，字线段蓝、Bank 段红、字节段灰。

### ④ Bank
- **是什么**：一个独立寻址的 SRAM 阵列。**每个 Bank 自带行译码器**（B：专利 FIG. 3），每拍服务一个 32 位字（A）。
- **内部结构**（C）：行译码器 → 字线（每行 32 个位单元 = 一个 32 位字）→ 32 对位线 BL/BLB（所有行共用）→ 32 个灵敏放大器 → 数据交叉开关。
- **不变量**：**一遍只打开一条字线**。两个不同的字在同一个 Bank 里就是两条不同的字线，它们共用同一组位线和灵敏放大器，只能分两遍读。
- **关键对应**：行主序下 `tile[r][c]` 就在 **Bank c 的字线 r**。tile 的一行 = 32 个 Bank 的同一条字线；tile 的一列 = 一个 Bank 的 32 条字线。
- **标准画法**：单个 Bank 画成 32×32 位单元阵列（图版 04）；32 个 Bank 并排画成「Bank × 字线」网格，格子里填入元素颜色（图版 05）。
- **简化**：
  - 真实阵列可能折叠成更宽的物理行，经列选择器输出 32 位；NVIDIA 未公开电路。不影响「一遍一个字」的契约。（D）
  - 只画 tile 占用的 32 条字线。48 KB 共享内存时每个 Bank 有 384 条。（D）

### ⑤ 冲突逻辑 + 交叉开关
- **是什么**：地址冲突逻辑（冲突检测、广播选择、判决、选择）从 32 个请求里挑出一个**可满足集合**，即每个 Bank 至多一个目标字。地址交叉开关把它们送到各 Bank，数据交叉开关把读出的字送回 lane。未放行的请求重新发射，直到全部完成。（B：专利 FIG. 3/7）
- **多播**：多条 lane 读同一个字不算冲突。（A）
- **状态**：`Pass[]`，每遍包含 `{bank, wordline, lanes[]}` 和空闲 Bank 列表。
- **简化**：放行次序取 lane 号小者优先（专利的优先级排序）；NVIDIA 未公开实际次序。一遍记为一拍。（D）

## 由模型推出的事实（全部有测试）

| 场景 | 每个 Bank 最多收到的不同字 | 遍数 | 其他 |
| --- | --- | --- | --- |
| 行主序 · 横着读 | 1 | **1** | 32 个 Bank 各开字线 r |
| 行主序 · 竖着读第 2 列 | 32 | **32** | 只有 Bank 2 工作，依次开字线 0…31；每遍 31 个 Bank 空闲 |
| 补位 · 竖着读 | 1 | **1** | 第 2 列落到 Bank 2,3,4,…（对角线）；行起点 132 B 不对齐；多占 128 B |
| XOR · 竖着读 | 1 | **1** | 第 2 列落到 Bank 2,3,0,…；每行仍是同一条字线（行内置换），行起点对齐，不多占空间 |
| 32 lane 读同一个字 | 1 | **1** | 多播 |
| 步长 2 个字 | 2 | **2** | 偶数 Bank 各收 2 个字 |

## 故事 = 对象的状态变化

正片按下面的状态序列讲。每一步都是 sim 里的一次函数调用，画面就是这次调用结果的标准画法：

1. `warpRequest('rowMajor','row',2)` 与 `warpRequest('rowMajor','col',2)`：同一个 Warp，两组地址。
2. `place()` 拆地址位：Bank 位就是 c，字线位就是 r。
3. `bankImage('rowMajor')`：tile 填进 32 个 Bank，出现竖条纹，**一列就是一个 Bank**。
4. 进入 Bank 2 内部：`READ_PHASES` 一遍只开一条字线。
5. `arbitrate(col)`：32 遍，每遍 31 个 Bank 空闲。
6. `bankImage('padded')`：条纹变斜，`arbitrate` 降为 1 遍，代价是行起点偏离 128 B、多占一条 Bank 行。
7. `bankImage('xor')`：每条字线内部重排，`arbitrate` 降为 1 遍，行仍对齐。
8. 回到代码：`tile[r][c ^ r]`，即地址上的一次 `Swizzle<5,0,5>`。
