# GPU 共享内存 Bank Conflict 与 XOR Swizzling (`gpu-bank-swizzle`)

本集遵循 **「先对象建模，后叙事成片」** 工程规范：全片不画任何临时的示意卡通框，只讲 `model/` 中严格建模并经单测验证的 **五个真实硬件对象**，正片所有镜头与静态模型图版共用同一套可执行仿真器与图形组件。

## 五个确定对象与权威出处

详见 [model/MODEL.md](./model/MODEL.md)、[model/sim.ts](./model/sim.ts)、[model/sim.test.mjs](./model/sim.test.mjs) 与 [model/objects.tsx](./model/objects.tsx)：

1. **① Warp (`WarpLaneStrip`)**：32 条 lane 同步发出的 32 个字节偏移请求（CUDA C++ Programming Guide, CC 5.x+）。
2. **② Tile (`LogicalTileView`)**：`float tile[32][32]` 逻辑矩阵，列身份色全片恒定。
3. **③ 硬件地址切片 (`AddressBitHeader` / `AddressBitRow`)**：12 位地址切为 `字线 [11:7] | Bank [6:2] | 字节 [1:0]`，以及 `Swizzle<5,0,5>` 字线异或入 Bank 位（NVIDIA 专利 **US 8,108,625 B1 FIG. 4**；CUTLASS CuTe `swizzle.hpp`）。
4. **④ 单端口 SRAM Bank 与 32-Bank 阵列 (`SramBankCircuit` / `BankArray32View`)**：
   - 单个 Bank 内部：独立行译码器 `304(b)` + 32 条水平字线 + **全行共用的 32 对垂直互补位线 `BL/BLB`** + 32 个差分灵敏放大器（**US 8,108,625 B1 FIG. 3**；Weste & Harris *CMOS VLSI Design* Ch.12）。直接从电路结构解释为何两条字线不能在同一拍同时打开。
   - 32 个独立 Bank 并排（**US 8,108,625 B1 FIG. 5**）：1024 个元素按 `place(layout, r, c)` 实时落位并在 `rowMajor`、`padded [32][33]`、`xor` 之间真实迁移。
5. **⑤ 地址冲突逻辑与交叉开关 (`ConflictCrossbarView`)**：`冲突检测 (702) · 广播选择 (706) · 优先级判决 (708) · 放行选择 (710)` + 地址交叉开关 `312` 多拍重发机制（**US 8,108,625 B1 FIG. 3 / 7**，专利原图存档于 [model/refs/](./model/refs/)）。

## 常用验证与构建命令

```bash
node tools/tv.mjs model gpu-bank-swizzle        # 运行 10 项硬件断言并导出 8 张标准对象模型图版至 out/gpu-bank-swizzle/model/
node tools/tv.mjs audio gpu-bank-swizzle        # 合成段落语音并运行 faster-whisper 词级对齐
node tools/tv.mjs stills gpu-bank-swizzle 1.0 120 3780 5420 5700 7250 8680 10950 11400
node tools/tv.mjs review gpu-bank-swizzle       # 导出带右上角页码/时间码/帧号的审片版 out/gpu-bank-swizzle/gpu-bank-swizzle.review.mp4
node tools/tv.mjs make gpu-bank-swizzle         # 全链路单测 -> 配音对齐 -> 类型检查 -> 渲染 -> -14 LUFS 纯净母版压制
```
