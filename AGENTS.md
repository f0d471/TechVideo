# TechVideo 制作规范

[项目定位](docs/vision.md) · [文档导航](docs/README.md) · [课程地图](docs/curriculum.md) · [制作流程](docs/workflow.md) · [质量验收](docs/quality/acceptance.md)

## 当前生产入口

先读[增量生产规范](docs/engineering/pipeline.md)，运行 npm run doctor。局部修改先走 TV_SHOT，正式发布前运行 npm run health 与媒体审计。历史成片复用必须记录原始来源，不手写 inputs.json 跳过检查。

以计算机体系结构为中心。开场点题，展示原件分工和问题导图，再从观众正在解决的任务开始，让一个可观察的差异引出问题。明确下一步缺少哪条知识，再读能回答它的原图、论文、手册或 RTL。沿同一份数据走通计算、存储与控制，回到开场验证答案。实测、模型和原件分别标识。

[目录与命令](docs/repository-map.md) · [现行集号](videos/README.md) · [证据索引](docs/coverage.md)

## 讲授与审片

动笔前读[中文标准](docs/teaching/language.md)、[术语](docs/teaching/terminology.md)、[叙事复核](docs/teaching/narrative-review.md)和[画面信息](docs/visual/information-design.md)。独立讲授每一集。第一段直接点题。先用纯色封面，再展示任务、资料来源和本集内容分支图。片尾回答本集问题。课程先修关系留在课程地图，集内仍要逐步推导。正文以研究对象作主语，正文小标题用概念名。概念进入推导前先说明名称与功能。模型用完立即解释它对实际硬件的意义。同步维护每集 editorial.json。配音前运行 npm run editorial -- <id>，逐项处理告警和反例，按[讲稿审查](docs/quality/narration-review.md)、[画面审查](docs/quality/visual-review.md)复核。旧稿指纹仅用于复现历史，禁止改指纹绕过检查。

## 审阅分支与原件复核

第一单元重制使用 [独立审阅流程](docs/production/Unit01-review.md)。确定本集要解释的差异，先写课题、问题、分支、原件、算例和验收，再编写逐段讲稿。调整知识范围时注明后续课程的主讲职责。EP01 维护 docs/production/EP01.md，EP02–04 同步维护 tools/series-design.mjs 和逐段 editorial.json。原始记录、模型、重新运行所得记录分开。词级对齐后重新生成设计书及全文，对照样本和字幕检查画面。禁止把历史时轴直接套给重写的段落。按段对读删改的条件和反例。EP02–04 的[机制检查](config/editorial/mechanisms.json)随原件与讲稿一同复核。视频内完成推导，网页只供改参。更换算例须同步切换输入、画面和旁白。

## 按任务选择入口

- 操作前查 Git 和未提交改动。EP01 为受保护标杆，除非用户明确要求重制该集，不能覆盖讲稿、画面、配音、成片或发布哈希。新集脚手架只能写入新的集号。
- 研究先读[证据方法](docs/research/methodology.md)和[原始资料](docs/knowledge/sources.md)。片内区分接口保证、具体实现、受控实测和推导。每份原图登记出处和许可。课程规划和实际讲稿分开维护。
- 写讲稿先读[认知设计](docs/teaching/design.md)、[文案](docs/teaching/narration.md)与[衔接](docs/knowledge/bridges.md)。先建立功能直觉，允许必要的自然连接与有意义的语音字幕强化。
- 做画面先读[视觉规范](docs/visual/visual-bible.md)和[动画](docs/visual/animation.md)。按课程表的核心问题、推导和交接点设计，旧片的节点数量不约束新片；导图定位、原件核对、机制推演与适用边界可以在同一连续镜头内完成。
- [工程分流](docs/engineering/production.md)以 npm run unit 为统一入口。EP01–09 共用 Canvas、Series.tsx 和 export.ts。EP10 起按总纲注册独立 Remotion 工程。下文独立工程的 model、objects 和 ModelSheet 在共享单元分别对应数值模型、共用绘制函数与图版。两类路径执行同等的证据和音画审查。

## 核心架构与视觉原则

1. **先对象建模，后叙事成片（Object-First Deterministic Modeling）**：
   技术视频的本质是**几个确定对象的状态演化故事**，严禁在不同镜头里把同一个概念画成前后不一的示意卡通框。每集动工前必须先在单元共享目录或 `videos/<id>/model/` 完成三件事：
   - **真实结构与第一性原理锚定（`MODEL.md` & `refs/`）**：每集先明确观众前置依赖与贯穿全集增长的**唯一核心母模型**（如 C++ 代码、CPU 五级流水线与总线），再从顶会论文、核心架构专利、官方手册与经典教材提取对应抽象层级的真实结构框图，明确出处分级（A 官方文档 / B 专利论文 / C 教材实现 / D 主动简化）；
   - **可执行仿真与单测（`sim.ts` & `sim.test.mjs`）**：把对象的状态、映射与物理不变量写成纯函数与 `node:test` 断言，片中一切坐标、拍数、地址均由仿真器算出；
   - **唯一标准画法、反 PPT 与图版定稿（`objects.tsx` & `ModelSheet.tsx`）**：严格以硬件电路/流水线级/内存格/汇编连线/二维时空占用矩阵/论文级坐标图表建模（**严禁以多段中文文字框充当 PPT 卡片，严禁以慢速玩具进度条伪装性能实测**），通过 `node tools/tv.mjs model <id>` 自动清理过期旧图并导出全套对象标准图版（`out/<id>/model/*.png`），正片 `scenes/*.tsx` 必须直接调用同一套对象组件做状态转移。
2. **瑞士建筑制图级视觉规范与结构化导航（Anti-AI Swiss Editorial & Mindmap Navigation）**：
   - **片头**。标题后直接做一次可观察的操作。EP01 作为系列开篇可保留独立资料墙；常规剧集采用紧凑合屏路线交代主线，具体原件随需要回答的问题出现，禁止单独占 35 秒开场念资料清单打断推导。
   - **证据与讲解**。先指出具体困惑，再将资料定位、状态推演和适用条件联系起来。四种画面职责可以同屏，也可用连续动作完成。
   - **凌厉直角（Zero Radius）**：全片容器、文献图版、芯片模块、时序条、像素网格、思维导图节点卡一律采用 **`0px` 直角（CSS `borderRadius: 0` / SVG `rx={0}`）**，严禁大圆角塑料卡片（`12px–28px`）与胶囊徽章（`borderRadius: 999`）；纸面原件装裱允许克制的纸层自然落影，严禁夸张悬浮发光阴影。
   - **纸墨质感与克制工程色（Archival Paper & Carbon Ink）**：正文沿用暖调档案纸底（`#f4f0e6`）+ 窗格斜影与静态胶片颗粒，配深墨蓝（`#152938`）、制图蓝（`#175882`）、陶土红（`#b65532`）、松绿（`#14705e`）、琥珀金（`#f1ba50`），浅色画布字幕采用透明底黑字，禁用色条与固定总结栏，严禁高饱和彩虹糖果色堆砌与无意义 3D 芯片封装壳（禁用 `a.chip()` / `pair()` / `focus()` / `SiliconPackage` 装饰画面）。
   - **单焦点时序展开（Single-Focus Motion）**：每拍只保留唯一核心视觉主体，思维导图在「全局总览」与「当前主干放大」之间平滑联动，确保大字号清晰易读。
3. **去 AI 味直接叙述文案铁律（Direct Declarative Copywriting）**：
   - **严禁 AI 对举与设问自答套话**：旁白与画面文字一律禁止出现 `不是……而是……`、`不再……而是……`、`不追求……而是追求……`、`与其说……不如说……`、`不仅……而且……`；禁止密集堆砌 `虽然/但是/然而/却/反观/恰恰/明明/岂不是/局势翻转` 等戏剧化连接词；禁止使用 `本质上`、`底层逻辑`、`答案藏在`、`拉满`、`交卷` 等空洞拔高词与设问自答句式（直接用主谓宾因果陈述，不用“为什么……？因为……”），同时禁用生活化俗套比喻（如 `好比……`）。
   - **主谓宾事实直陈与自然承接**：主语直接落到具体硬件部件、代码行与时钟数据上，用动作动词和确定数值陈述事实；两组方案对比时直接并列各自结构与耗时，不靠转折词煽情；严禁每段第一句机械背诵“X 是……”百科词条定义，须先承接上一段留下的具体问题，再在段首自然落出概念名称与功能。
4. **录音与对齐**。script.json 的 text 提供完整字幕，say 和词典处理发音。音轨变动后重新对齐并核对 QA。变更 WAV 在正式出片前逐段实际复听，记录工具或人工听审人、术语、断句与截断结果。不能复听时明确记为待审。仅在授权范围内向在线服务提交旁白。
5. **声音设计内置**：通过 `tools/synth_sfx.mjs` 生成 48kHz 程序化微音效（`tick`、`latch`、`pulse`、`whoosh`、`reveal`、`subdrop`、`ambient`），在舞台中由 `SoundStage` 声明式触发。
6. **审片定位与成片解耦（Review Burn-in vs. Clean Master）**：审片定位属于**工程管线约束**而非默认成片风格。`<StageBeat>` 会自动向 `VideoShell` 注册全片节拍页码（严禁镜头内手写硬编码页码）；`tv.mjs review` 与 `tv.mjs stills` 默认在**右上角播放器安全区**（避开播放器底部控制条与居中字幕）烧录审片定位码（`P07/14 · 01:51.75 · F06705` 及当前锚点），而 `tv.mjs render` / `tv.mjs make` 强制输出纯净母版（`reviewHud: false`）。若讲义类题材确需静态页码，可通过 `defineVideo(..., { pageNumber: true })` 显式开启极简静态页码（仅切页变化，不逐帧跳动）。
7. **前后台词汇隔离约束（Frontstage Hygiene）**：对象编号（如 `OBJECT ①/④`、`模型对象`）、节拍序号（`Beat 3`）、仿真内部字段以及工作站方法论术语（如 `Object-First`、`硬件对象推演`、`Canonical Object`）仅允许出现在后台文档（`MODEL.md`）、对象图版（`ModelSheet.tsx`）与代码注释中，**严禁泄露到面向观众的正片画面（`Video.tsx` / `scenes/*.tsx`）**；正片眉标（`kicker`）与图题必须使用面向观众的真实领域/硬件名词与权威出处，优先使用与正文一致的中文加必要英文专有名词。
8. **一手原图文献装裱与版权台账约束（Primary-Source Figures & Licensing）**：允许在关键认知节点通过 `src/core/figure.tsx` 的 `<FigurePlate>` 将一手原图（USPTO 公有领域专利线稿、CC0/CC-BY-SA 真实芯片裸片显微照 Die Shot、CC-BY 顶会论文配图或经典厂商官方文档引证图）引入正片以建立“论文感与真实硬件质感”，随后平滑衔接确定性矢量仿真。凡进入正片的外部原图，**必须在 `videos/<id>/model/refs/sources.json` 登记来源 URL、作者署名与许可类型**（优先绿灯宽松许可：`public-domain` / `cc0` / `cc-by` / `cc-by-sa` / `apache-2.0` / `mit`；极少数经典厂商图可按 `fair-use` 学术引证卡标注出处），严禁无出处网络截图混入正片。

9. **自足性检查**。每次加入基础知识前写清楚“为了回答哪个问题，必须先理解什么”。删除节点报数和流程播报，保留原件的具体内容。结尾换一个输入，检查推导能否迁移。
10. **语音、字幕与画面文字协同**：旁白解释因果；字幕完整呈现旁白；画面文字强调关键概念、定义和数据。同一术语或句子允许同时出现在三处，尤其适合解释字段、公式和定义。审片时检查文字遮挡、信息层次、无教学意义的堆叠与同屏焦点。

## 制作与核对

在根目录运行 npm run typecheck、npm test、npm run audit:releases。改动镜头后对照实帧，检查文字遮挡、前后段衔接和音画同步。知识点或资料变更后更新对应来源台账及自测，并运行 npm run docs:build 和 npm run docs:local。生成文件不要手改。

## 独立单集工具


```bash
npm run studio                                  # 启动 Remotion Studio 实时预览正片与 <id>-model 图版
npm run typecheck                               # TypeScript 全量类型检查
node tools/tv.mjs new <id> "<标题>"             # 从模板新建一集（自动初始化 model/ 对象建模骨架）
node tools/tv.mjs model <id> [--test-only]      # 运行 model/*.test.mjs 断言并渲染标准对象图版至 out/<id>/model/
node tools/tv.mjs sfx                           # 生成公共程序化微音效库
node tools/tv.mjs audio <id>                    # 合成/接入段落语音、词级 Cue 对齐并输出 audio_qa.json 质检报告
node tools/tv.mjs blender <id> <shot.py> [帧数] # 调用 Blender 无头渲染 3D 镜头
node tools/tv.mjs stills <id> 1.0 <cue|frame> [--clean] [--purge] # 导出高清静帧（--clean 隐藏审片码，--purge 清理旧图）
node tools/tv.mjs review <id>                   # 渲染带右上角页码/时间码/帧号的审片版 out/<id>/<id>.review.mp4
node tools/tv.mjs render <id>                   # 渲染纯净无烧录的全片无损源流 out/<id>/raw.mp4
node tools/tv.mjs master <id>                   # -14 LUFS 母版压制输出纯净 out/<id>/<id>.mp4
node tools/tv.mjs make <id>                     # 全链路纯净出片（script.json 变更后须先跑 audio 并原生复听 .wav 再用）
```
