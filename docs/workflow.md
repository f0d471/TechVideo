# 创作工作流（Object-First 标准七步法）

任何高水准技术视频都不是“配一段旁白再贴几张示意框”，而是**几个确定对象的真实结构与状态演化故事**。每集严格按以下顺序推进：

1. **创建剧集骨架**
   ```bash
   node tools/tv.mjs new <id> "<标题>"
   ```

2. **真实结构查证与对象规格书 (`videos/<id>/model/MODEL.md` & `refs/`)**
   - 检索官方文档/架构白皮书、顶会论文配图、核心专利框图、经典教材与开源 RTL，将高清原图留档至 `model/refs/`；
   - 凡计划在正片通过 `<FigurePlate>` 展示的外部原图，必须同步登记至 `model/refs/sources.json`（含来源 URL、作者署名与许可类型，优先公有领域与 CC0/CC-BY/Apache 等绿灯许可，经典厂商架构图按 `fair-use` 学术引证卡注明出处）；
   - 提炼全片仅需登场的 **3～6 个确定对象**，明确物理结构、状态变量、硬性不变量与出处分级（A 官方文档 / B 专利论文 / C 教科书 / D 主动简化）。架构拆解优先规划在高清一手原图上通过 `<FigurePlate spotlights={...} imageAspect={...}>` 做暗影聚光，不重复手绘替代色块图；定量性能对比必须选用统一的计算机体系结构标准（如等面积 BCE 模型、同算力均衡模型、Roofline 模型）。

3. **可执行对象仿真与单测 (`videos/<id>/model/sim.ts` & `sim.test.mjs`)**
   - 将所有对象的地址映射、状态步进、冲突仲裁与性能定量推演写成纯函数仿真器；`sim.ts` 保持单文件自包含（不写无扩展名相对 TS 导入），以同时兼容 `tsc --noEmit` 与 Node 24 原生 `node --test`；
   - 将片中要讲的每一个具体算例与边界条件写成 `node:test` 断言，确保全片没有任何“手凑的假数字”。

4. **唯一标准画法与对象图版审校 (`videos/<id>/model/objects.tsx` & `ModelSheet.tsx`)**
   - 为每个对象编写唯一标准视觉组件（`objects.tsx`，严格 `0px` 直角、`1px` 细实线、档案纸墨克制色板），并在 `ModelSheet.tsx` 中排版成标准对象图版；
   - 运行以下命令先跑单测、再出高清对象图版逐张目视审查：
     ```bash
     node tools/tv.mjs model <id>
     ```
   - 图版未达真实清晰、零遮挡、零卡通感之前，不进入脚本与分镜阶段。

5. **围绕对象状态演进编写去 AI 味旁白并生成词级时间轴 (`script.json` -> `audio`)**
   - 旁白只用主谓宾陈述句直接描述已建模对象的结构、动作与具体数值，删除无信息量的演示口水话；
   - **严禁 AI 套话**：不得出现 `不是……而是……`、`不再……而是……`、`与其说……不如说……`，不得密集使用 `虽然/但是/然而/却/反观/恰恰/明明/岂不是` 等转折词，不得使用 `本质上/底层逻辑/答案藏在/拉满/交卷` 及自问自答句式；
   - 运行 `node tools/tv.mjs audio <id>` 生成 `build/manifest.json`（`faster-whisper` 词级对齐）与 `build/captions.srt`。

6. **正片镜头编排 (`videos/<id>/Video.tsx` & `scenes/`)**
   - 所有镜头直接导入 `model/objects.tsx` 与 `model/sim.ts`，配合 `StageBeat`（默认 `masthead` 满幅舞台）与固定左上角 `34px` `HeroHeading` 实现**单拍单主体、无过度留白**的平滑状态转移；
   - **严守前后台词汇隔离**：只向观众展示真实领域/硬件名称与权威出处，严禁把 `OBJECT ①/④`、`Beat`、`Object-First` 等后台建模标记写进正片文字；
   - 接入 `SoundStage` 微音效。

7. **抽帧质检、审片版确认与纯净母版导出**
   ```bash
   npm run typecheck
   npm test
   node tools/tv.mjs stills <id> 1 <cue1> <cue2> ... --clean   # 全 1080p 纯净抽帧逐张目视质检
   node tools/tv.mjs review <id>                               # 可选：导出带右上角定位码的审片版 out/<id>/<id>.review.mp4
   node tools/tv.mjs make <id>                                 # 或分步 render + master，压制纯净无烧录的 -14 LUFS 母版
   ```
   审片版输出至 `out/<id>/<id>.review.mp4`（右上角安全区显示 `P07/14 · 01:51.75 · F06705`），最终经 `-14 LUFS` 响度归一化与帧长核验的纯净成片输出至 `out/<id>/<id>.mp4`。
