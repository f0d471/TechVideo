# 创作工作流（Object-First 标准七步法）

任何高水准技术视频都不是“配一段旁白再贴几张示意框”，而是**几个确定对象的真实结构与状态演化故事**。每集严格按以下顺序推进：

1. **创建剧集骨架**
   ```bash
   node tools/tv.mjs new <id> "<标题>"
   ```

2. **真实结构查证与对象规格书 (`videos/<id>/model/MODEL.md` & `refs/`)**
   - 先明确前置依赖（观众只需基础 C/C++ 与 CPU 五级流水线）与贯穿全集生长的**唯一核心母模型**；不设机械时长上限，先把每一步物理因果讲透；
   - 检索官方文档/架构白皮书、顶会论文配图、核心专利框图、经典教材与开源 RTL，将高清原图留档至 `model/refs/`；
   - 凡计划在正片通过 `<FigurePlate>` 展示的外部原图，必须同步登记至 `model/refs/sources.json`（含来源 URL、作者署名与许可类型，优先公有领域与 CC0/CC-BY/Apache 等绿灯许可，经典厂商架构图按 `fair-use` 学术引证卡注明出处）；
   - 提炼全片仅需登场的 **3～6 个确定对象**，明确物理结构、状态变量、硬性不变量与出处分级（A 官方文档 / B 专利论文 / C 教科书 / D 主动简化）。**按抽象层级精准配图**：全芯片版图仅用于展示面积占比或全局方位；编译流、线程网格、微架构通路、拷贝与计算时序须选用对应官方编译管线图、真实 PTX/SASS 汇编、白皮书内部通路框图、Nsight 多轨时序波形、二维时空矩阵与论文级解析坐标图。

3. **可执行对象仿真与单测 (`videos/<id>/model/sim.ts` & `sim.test.mjs`)**
   - 将所有对象的地址映射、状态步进、冲突仲裁与性能定量推演写成纯函数仿真器；`sim.ts` 保持单文件自包含（不写无扩展名相对 TS 导入），以同时兼容 `tsc --noEmit` 与 Node 24 原生 `node --test`；
   - 将片中要讲的每一个具体算例与边界条件写成 `node:test` 断言，确保全片没有任何“手凑的假数字”。

4. **唯一标准画法与对象图版审校 (`videos/<id>/model/objects.tsx` & `ModelSheet.tsx`)**
   - 为每个对象编写唯一标准视觉组件（`objects.tsx`，严格 `0px` 直角、`1px` 细实线、档案纸墨克制色板；**严禁多段文字框 PPT 化与慢速玩具进度条**），并在 `ModelSheet.tsx` 中排版成标准对象图版；
   - 运行以下命令先跑单测、清理旧图、再出高清对象图版逐张目视审查：
     ```bash
     node tools/tv.mjs model <id>
     ```
   - 图版未达真实清晰、零遮挡、零卡通感之前，不进入脚本与分镜阶段。

5. **围绕对象状态演进编写旁白、双轨调音与原生音频听审 (`script.json` -> `audio`)**
   - 旁白只用主谓宾陈述句直接描述已建模对象的结构、动作与具体数值，每引入一个新软件抽象必先揭示旧模型撞上的物理死胡同；删除无信息量的演示口水话；屏幕显示文本写入 `text`（保持 `GeForce 256`、`AD102`、`着色器` 等标准写法），仅在 TTS 需额外韵律停顿或缩写分读时配置同段可选字段 `say` 与 `tools/lexicon.json`；
   - **严禁 AI 套话**：不得出现 `不是……而是……`、`不再……而是……`、`与其说……不如说……`，不得密集使用 `虽然/但是/然而/却/反观/恰恰/明明/岂不是` 等转折词，不得使用 `本质上/底层逻辑/答案藏在/拉满/交卷`、设问自答（`为什么……？因为……`）与生活化俗套比喻（`好比……`）；
   - 运行 `node tools/tv.mjs audio <id>` 生成 `build/manifest.json`（`faster-whisper` 词级对齐）、`build/captions.srt` 与 `build/audio_qa.json`（自动检测覆盖率与首尾吞字，确认 0 条 `[audio-qa WARN]`）；
   - **原生音频听审门禁**：直接在对话中使用多模态 `read_file` 逐段复听新生成的 `videos/<id>/audio/*.wav`（每批最多读取 1～2 个 `.wav` 或按集委派只读子代理分批听审，避免大体积 PCM 波形撑爆上下文），确认句尾实词完整、多音字与型号准确、无跨词破读后，再进入镜头微调与母版渲染。

6. **正片镜头编排 (`videos/<id>/Video.tsx` & `scenes/`)**
   - 所有镜头直接导入 `model/objects.tsx` 与 `model/sim.ts`，配合 `StageBeat`（默认 `masthead` 满幅舞台）与固定左上角 `34px` `HeroHeading` 实现**单拍单主体、无过度留白**的平滑状态转移；
   - **严守前后台词汇隔离**：只向观众展示真实领域/硬件名称与权威出处，严禁把 `OBJECT ①/④`、`Beat`、`Object-First` 等后台建模标记写进正片文字；
   - 接入 `SoundStage` 微音效。

7. **抽帧质检、审片版确认与纯净母版导出**
   ```bash
   npm run typecheck
   npm test
   node tools/tv.mjs stills <id> 1 <cue1> <cue2> ... --clean --purge  # 清理旧图并导出 1080p 纯净抽帧逐张质检
   node tools/tv.mjs review <id>                               # 可选：导出带右上角定位码的审片版 out/<id>/<id>.review.mp4
   node tools/tv.mjs render <id> && node tools/tv.mjs master <id> # 或已通过原生音频听审后运行 tv.mjs make <id> 压制 -14 LUFS 母版
   ```
   审片版输出至 `out/<id>/<id>.review.mp4`（右上角安全区显示 `P07/14 · 01:51.75 · F06705`），最终经 `-14 LUFS` 响度归一化与帧长核验的纯净成片输出至 `out/<id>/<id>.mp4`。
