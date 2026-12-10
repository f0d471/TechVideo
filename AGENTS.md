# TechVideo Workstation (v2.0)

通用高质感 2D/3D 技术科普视频生成工作站。底层融合 **可执行硬件/系统对象建模引擎 (`model/`)** + **Remotion 4 (60fps 无损序列帧)** + **Three.js / React Three Fiber** + **Blender 无头物理渲染桥接** + **ELKjs 自动正交拓扑布局** + **整段语音与 faster-whisper 词级毫秒对齐引擎** + **程序化声音设计 (SFX)**。

## 核心架构与视觉原则

1. **先对象建模，后叙事成片（Object-First Deterministic Modeling）**：
   技术视频的本质是**几个确定对象的状态演化故事**，严禁在不同镜头里把同一个概念画成前后不一的示意卡通框。每集动工前必须先在 `videos/<id>/model/` 完成三件事：
   - **真实结构与第一性原理锚定（`MODEL.md` & `refs/`）**：每集先明确观众前置依赖与贯穿全集增长的**唯一核心母模型**（如 C++ 代码、CPU 五级流水线与总线），再从顶会论文、核心架构专利、官方手册与经典教材提取对应抽象层级的真实结构框图，明确出处分级（A 官方文档 / B 专利论文 / C 教材实现 / D 主动简化）；
   - **可执行仿真与单测（`sim.ts` & `sim.test.mjs`）**：把对象的状态、映射与物理不变量写成纯函数与 `node:test` 断言，片中一切坐标、拍数、地址均由仿真器算出；
   - **唯一标准画法、反 PPT 与图版定稿（`objects.tsx` & `ModelSheet.tsx`）**：严格以硬件电路/流水线级/内存格/汇编连线/二维时空占用矩阵/论文级坐标图表建模（**严禁以多段中文文字框充当 PPT 卡片，严禁以慢速玩具进度条伪装性能实测**），通过 `node tools/tv.mjs model <id>` 自动清理过期旧图并导出全套对象标准图版（`out/<id>/model/*.png`），正片 `scenes/*.tsx` 必须直接调用同一套对象组件做状态转移。
2. **瑞士建筑制图级电影感视觉规范（Anti-AI Swiss Editorial & Sharp Geometry）**：
   - **凌厉直角（Zero Radius）**：全片容器、文献图版、芯片模块、时序条、像素网格与字幕条一律采用 **`0px` 直角（CSS `borderRadius: 0` / SVG `rx={0}`）**，严禁大圆角塑料卡片（`12px–28px`）、胶囊徽章（`borderRadius: 999`）与弥散悬浮阴影（Drop Shadow）。
   - **纸墨质感与克制工程色（Archival Paper & Carbon Ink）**：默认 `daylight` 采用暖调档案纸底（`#F3F1EC` / `#FAF9F6`）配深碳墨黑（`#0C0E12`）、静态预烘焙 35mm 胶片颗粒与四角光学裁切标线；`HeroHeading` 默认固定锁定左上角页眉（`34px` 主标题 + 右侧短注，释放 `1808px` 全幅大舞台），字幕条采用白底黑字 `0px` 直角档案条（带 `3px` 左侧色标），靠 `1px` 细实线与 `2px` 顶部结构线建立秩序，严禁高饱和彩虹糖果色堆砌。
   - **按抽象层级精准配图与科学定量基准**：全芯片版图（如 `CUDA Guide Fig.1`、`AD102`）仅在需要建立晶体管面积占比或全芯片宏观方位时各用一次；编译流、线程网格、SM 内部数据通路、同步/异步执行与拷贝计算时序必须按层级选用对应的官方编译管线图、真实 PTX/SASS 汇编、白皮书内部通路框图、Nsight 多轨时序波形与论文级解析坐标图（通过 `<FigurePlate spotlights={...} imageAspect={...}>` 精确标定重点）。定量性能对比严格使用体系结构统一基准（等面积 Pollack 定律、二维 Core×Cycle 时空矩阵、Roofline 算术强度、算子常驻标度律）。
   - **单焦点时序展开（Single-Focus Motion）**：每个 `StageBeat` 只保留唯一核心视觉主体，采用干脆的平面滑切减速曲线（`cubic-bezier(0.16, 1, 0.3, 1)`，无果冻缩放回弹）。
3. **去 AI 味直接叙述文案铁律（Direct Declarative Copywriting）**：
   - **严禁 AI 对举与设问自答套话**：旁白与画面文字一律禁止出现 `不是……而是……`、`不再……而是……`、`不追求……而是追求……`、`与其说……不如说……`、`不仅……而且……`；禁止密集堆砌 `虽然/但是/然而/却/反观/恰恰/明明/岂不是/局势翻转` 等戏剧化连接词；禁止使用 `本质上`、`底层逻辑`、`答案藏在`、`拉满`、`交卷` 等空洞拔高词与设问自答句式（直接用主谓宾因果陈述，不用“为什么……？因为……”），同时禁用生活化俗套比喻（如 `好比……`）。
   - **主谓宾事实直陈**：主语直接落到具体硬件部件、代码行与时钟数据上，用动作动词和确定数值陈述事实；两组方案对比时直接并列各自结构与耗时，不靠转折词煽情。
4. **声画双轨解耦、词级对齐与原生音频质检门禁（Audio Dual-Track & Native Audio QA）**：`script.json` 按自然段落（`segments`）围绕已建模对象的状态变化组织文案，保持屏幕字幕 `text` 书面标准严谨，同时按需通过段落可选字段 `say` 与全局词典 `tools/lexicon.json`（多音字、硬件型号、缩略词分隔、冒号停顿转换）优化语音合成韵律；亦支持直接放入真人/音色克隆录音（`audio/<seg_id>.manual.wav`）。`build_audio.py` 使用 `-65dB peak + 60ms` 无损呼吸边界修剪音频（杜绝句尾吃字），由本地 `faster-whisper` 提取词级毫秒时间戳，严格校验并映射语义锚点（`cues`），同时生成 `build/audio_qa.json` 自动检查首尾截断与识别覆盖率。**硬性门禁**：每次新生成或修改配音后，交付 `tv.mjs render/master` 前必须对变更的 `videos/<id>/audio/*.wav` 直接调用多模态 `read_file` 进行原生听审（为防止未压缩 PCM 波形塞满主对话上下文，每次 `read_file` 分批最多读取 1～2 个 `.wav`，或按集委派只读子代理分批听审），确认零吞字、零多音字口误与零破词粘连。
5. **声音设计内置**：通过 `tools/synth_sfx.mjs` 生成 48kHz 程序化微音效（`tick`、`latch`、`pulse`、`whoosh`、`reveal`、`subdrop`、`ambient`），在舞台中由 `SoundStage` 声明式触发。
6. **审片定位与成片解耦（Review Burn-in vs. Clean Master）**：审片定位属于**工程管线约束**而非默认成片风格。`<StageBeat>` 会自动向 `VideoShell` 注册全片节拍页码（严禁镜头内手写硬编码页码）；`tv.mjs review` 与 `tv.mjs stills` 默认在**右上角播放器安全区**（避开播放器底部控制条与居中字幕）烧录审片定位码（`P07/14 · 01:51.75 · F06705` 及当前锚点），而 `tv.mjs render` / `tv.mjs make` 强制输出纯净母版（`reviewHud: false`）。若讲义类题材确需静态页码，可通过 `defineVideo(..., { pageNumber: true })` 显式开启极简静态页码（仅切页变化，不逐帧跳动）。
7. **前后台词汇隔离约束（Frontstage Hygiene）**：对象编号（如 `OBJECT ①/④`、`模型对象`）、节拍序号（`Beat 3`）、仿真内部字段以及工作站方法论术语（如 `Object-First`、`硬件对象推演`、`Canonical Object`）仅允许出现在后台文档（`MODEL.md`）、对象图版（`ModelSheet.tsx`）与代码注释中，**严禁泄露到面向观众的正片画面（`Video.tsx` / `scenes/*.tsx`）**；正片眉标（`kicker`）与图题必须使用面向观众的真实领域/硬件名词与权威出处，优先使用与正文一致的中文加必要英文专有名词。
8. **一手原图文献装裱与版权台账约束（Primary-Source Figures & Licensing）**：允许在关键认知节点通过 `src/core/figure.tsx` 的 `<FigurePlate>` 将一手原图（USPTO 公有领域专利线稿、CC0/CC-BY-SA 真实芯片裸片显微照 Die Shot、CC-BY 顶会论文配图或经典厂商官方文档引证图）引入正片以建立“论文感与真实硬件质感”，随后平滑衔接确定性矢量仿真。凡进入正片的外部原图，**必须在 `videos/<id>/model/refs/sources.json` 登记来源 URL、作者署名与许可类型**（优先绿灯宽松许可：`public-domain` / `cc0` / `cc-by` / `cc-by-sa` / `apache-2.0` / `mit`；极少数经典厂商图可按 `fair-use` 学术引证卡标注出处），严禁无出处网络截图混入正片。

## 目录结构

```
AGENTS.md              工作站架构原则与命令速查
README.md              快速开始与项目概览
docs/
  architecture.md      引擎模块与接口参考
  curriculum.md        《从零看懂 GPU 体系结构》正式系列定位、参考资料架与 20 集课程表
  workflow.md          单集从真实结构查证、对象建模、配音对齐到母版出片的标准流程
src/
  core/
    theme.ts           可插拔设计令牌与主题上下文（暖调档案纸 daylight 默认基准）
    grainTexture.ts    预烘焙 64×64 静态 35mm 胶片颗粒 PNG 数据纹理
    motion.tsx         单焦点节拍容器 StageBeat（自动注册页码）、0px 直角图版 CeramicCard 与固定报头 HeroHeading
    figure.tsx         一手文献原图装裱组件 FigurePlate（支持 SVG 阴影聚光灯 spotlights、标注框与许可徽章）
    figureMeta.ts      原图版权台账与许可校验纯函数（附 figure.test.mjs）
    review.ts          页码解算、活跃锚点与等宽时间码/帧号格式化纯函数（附 review.test.mjs）
    timeline.ts        词级/锚点 Cue 时间轴与物理弹簧插值引擎
    camera.tsx         2D/2.5D 无限画布虚拟摄像机与景深焦点控制
    stage3d.tsx        帧同步 Three.js/R3F 3D 舞台与 Blender 视频叠层组件
    graph.ts           基于 ELKjs 的自动正交拓扑与硬件布线计算
    sfx.tsx            程序化微音效与背景底噪编排组件
    VideoShell.tsx     成片外壳与对象模型表（defineVideo / defineModelSheet）
  Root.tsx             Remotion Composition 注册入口（正片与 <id>-model 图版）
  index.ts             打包入口
tools/
  tv.mjs               统一命令行入口（含 model / audio / stills / review / render / master / make）
  build_audio.py       双轨语音合成 + 无损静音修剪 + faster-whisper 对齐与 audio_qa 质检
  lexicon.json         全局 GPU/IC/AI Infra 多音字、硬件型号与标点停顿发音词典
  synth_sfx.mjs        纯 Node 程序化 48kHz WAV 微音效生成器
  blender_render.py    Blender 无头 Cycles/EEVEE 渲染桥接辅助库
  stills.mjs           指定 Cue 或帧号的高清抽帧检查工具
  master.mjs           EBU R128 (-14 LUFS) 母版响度归一化与封装校验
videos/
  _shared/sfx/         生成的公共微音效库
  _template/           含 model/ 对象建模脚手架的新剧集模板
  registry.ts          剧集与对象模型表注册表
```

## 常用命令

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
