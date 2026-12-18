# 引擎架构说明

[制作入口与能力边界](engineering/production.md) · [视觉规范](visual/visual-bible.md)

本页介绍单集 Remotion 引擎与当前单元共享 Canvas 2D 引擎。共享单元的批量渲染、思维导图导航与发布审计详见[仓库地图](repository-map.md)。

## 0. 第一单元审阅标杆与可复用组件 (`videos/ep01-review/` 与 `videos/_shared/review/`)

- **问题与原件**。`videos/ep01-review/` 从梵高《麦田与柏树》灰度图的逐点提亮与整体求和切入，确立无 AI 腔、透明底黑字字幕与单焦点制图标杆；EP02–04 审阅版由 `videos/_shared/review/` 驱动，开场用紧凑合屏路线带出主线与资料分工，正文原件视图通过 `desk(..., { chrome: false })` 去除旧页眉与冗余色条。
- **参数化渲染与增量缓存（`tools/catalog.mjs` + `tools/shots.mjs`）**：`review-ep01.mjs` 与 `review-series.mjs` 通过 `TV_CATALOG` JSON 配置直接驱动 `render.mjs`、`sound.mjs`、`release.mjs`、`check-shots.mjs` 与 `check-ep01.mjs`，不再在 `.cache/` 中动态修改脚本源码；`shots.mjs` 对审阅版启用段内相对缓存键并支持并发 FFmpeg NVENC 编码。
- **禁用装饰性 3D 芯片封装**：`ink.ts` 中的 `bench().chip()`、`objects.ts` 的 `pair()`/`focus()` 与 `SiliconPackage` 装饰性芯片外壳不再用于新制与翻新剧集，改由真实架构原图、平面存储槽位与确定性状态动画承担视觉表达。

## 1. 可执行对象建模与标准图版 (`videos/<id>/model/` + `defineModelSheet`)

下列第 1–5 节描述独立 TSX 剧集。EP01–09 保留共享绘制路径，模型与素材按[仓库地图](repository-map.md)定位。独立剧集的技术事实由原件和实验支撑，画面与测试共用同一对象模型。

- `model/MODEL.md` & `model/refs/`：记录从官方规范（A）、专利/论文（B）、经典教材（C）提取的真实结构框图，以及主动声明的尺度简化（D）。
- `model/sim.ts` & `model/sim.test.mjs`：纯函数状态机与 `node:test` 断言。片中出现的每一个字节偏移、地址位段、硬件队列拍数与元素坐标都必须由 `sim.ts` 算出，严禁在镜头代码里手填假数字。为同时兼容 `npm run typecheck`（`bundler` 解析模式）与 Node 24 原生 `node --test`，`sim.ts` 保持单文件自包含（不写无扩展名相对 TS 导入）。
- `model/objects.tsx` & `model/ModelSheet.tsx`：定义本集核心对象的**唯一标准视觉组件**。严格以硬件电路、流水线级间寄存器、栈帧与内存格、汇编连线、二维时空矩阵与论文级解析坐标图建模（禁止多段文字卡片 PPT 与慢速玩具进度条）。`defineModelSheet()` 将其注册为 `<id>-model` 合成，通过 `node tools/tv.mjs model <id>` 先跑单测、清理过期旧图、再批量导出高清图版（`out/<id>/model/*.png`）。正片 `scenes/*.tsx` 必须复用同一批组件。

## 2. 瑞士工程制图电影感主题与单焦点时序编排 (`src/core/theme.ts` + `src/core/motion.tsx` + `src/core/VideoShell.tsx`)

- **设计令牌与静态胶片质感（`src/core/theme.ts` + `src/core/grainTexture.ts`）**：默认启用 **`daylight`** 暖调档案纸墨主题（档案纸画布 `#F3F1EC`、象牙图版面 `#FAF9F6`、深碳墨黑 `#0C0E12`、国际工程蓝 `#1847B8`、工业磷绿 `#0B6E4F`、瑞士朱红 `#C8321E`），彻底去除弥散卡片阴影、胶囊圆角与糖果粉彩；画布叠加预烘焙 64×64 静态 35mm 胶片颗粒平铺层与四角光学裁切标线。
- **单焦点节拍容器（`<StageBeat from to>`）**：强制执行 **One Beat, One Hero（一拍一主体）**。默认 `layout="masthead"`（`paddingTop: 116, paddingBottom: 74, paddingLeft/Right: 56`，释放 `1808px` 满幅主舞台；片头等居中构图可传 `layout="centered"`）。前序节拍在 `to` 到达前 `[endF - fadeOutFrames, endF]` 先行干净退场，后序节拍以平面滑切减速曲线进场（零果冻缩放回弹）；底部用透明底黑字字幕，历史深色封面保留透明底浅色字。每个 `<StageBeat>` 自动向 `VideoShell` 注册起止帧，全仓自动生成连续页码。
- **直角图版面与固定左上角报头（`<CeramicCard>` / `<HeroHeading>`）**：全量采用 `0px` 凌厉直角、`1px` 细实线边框与 `2px` 顶部结构线，禁止卡片套卡片。`<HeroHeading>` 默认 `pinned = true`，固定锁定在画面顶部（`left: 56, right: 56, top: 24`，`34px` 主标题 + 右侧对齐 `16px` 规格短注 + 底部贯通细线），把最大空间留给核心图解与原图。**前后台词汇隔离约束**：正片眉标（`kicker`）与图内标题仅使用面向观众的真实技术/硬件名词与文献出处，严禁将后台建模编号（如 `OBJECT ①/④`、`Beat`）或工作站方法论词汇（如 `Object-First`、`硬件对象推演`）印上银幕。
- **一手文献原图装裱与阴影聚光（`src/core/figure.tsx` + `src/core/figureMeta.ts`）**：`<FigurePlate>` 通过 `staticFile('<id>/model/refs/<file>')` 加载高清一手原图（官方架构白皮书框图、USPTO 专利线稿、CC0/CC-BY-SA 芯片裸片照或顶会论文配图），支持 `spotlights` + `dimOpacity` + `imageAspect` 实现像素精确的 SVG `<mask>` 深色暗影聚光，直接在官方原图上照亮重点模块并标注比例与功能，同时支持可选 `callouts`、图号与许可徽章。所有进入正片的原图均须在 `videos/<id>/model/refs/sources.json` 中通过 `validateFigureSources()` 校验。
- **审片烧录码与可选静态页码（`src/core/review.ts` + `VideoShell.tsx`）**：
  - **审片烧录（工程管线约束，`reviewHud`）**：由 Remotion `inputProps` 控制，默认在 `tv.mjs review <id>` 与 `tv.mjs stills <id>` 开启，在**右上角安全区**（`right: 28, top: 20`，确保暂停审片时不被播放器底部控制条与居中字幕遮挡）渲染 `0px` 直角等宽信息条，显示 `当前段落 · 活跃锚点` 与 `P07/14 · 01:51.75 · F06705`；`tv.mjs render` 与 `tv.mjs make` 强制关闭以保证发布母版纯净。
  - **静态页码（可选风格，`pageNumber`）**：`defineVideo(..., { pageNumber: true })` 默认关闭（`false`），避免与平台右下角水印冲突；开启后仅在右下角静默显示 `07 / 14`（仅在 `StageBeat` 切页时变化，绝不逐帧跳动）。

## 3. 双轨语音、发音词典、词级对齐与音频质检 (`src/core/timeline.ts` + `tools/build_audio.py` + `tools/lexicon.json`)

- `videos/<id>/script.json` 按呼吸自然的完整段落组织去 AI 味直白文案：`text` 专门用于干净标准的屏幕字幕与 `.srt`，同段可选字段 `say` 用于独立微调 TTS 停顿或英文边界。配置语义锚点 `cues: { "锚点名": "触发词组" }`。
- 对已审查的旁白片段，段落可配置 preservedRecording，从原始单声道 PCM 逐样本复制切片并平移已有对齐。新配音仍由 Whisper 提取词级锚点。
- 未启用 preservedRecording 时，若存在 `videos/<id>/audio/<seg_id>.manual.wav` 则优先接入真人/克隆录音，否则结合 `tools/lexicon.json`（内置冒号转逗号停顿、`行 háng/xíng`、`着 zhuó`、`重 chóng`、`GeForce 256/8800`、`Ada/Fermi/AD102`、`XOR/tx/ty` 等术语规则）合成整段音频，并自动清理已废弃段落的孤儿音频缓存。
- `normalize_wav()` 采用 `-65dB` 峰值门限并保留首尾 `60ms` 呼吸余量（`NORM_VERSION v2`），杜绝陈述句尾降调被静音裁剪吞字。
- 本地 `faster-whisper` 提取字词级毫秒时间戳，`alignment_key()` 自动折叠同音注音与数字形态，结合 `SequenceMatcher` 将视觉 `text` 分句与语义 `cues` 精确映射到全局帧号；锚点缺失时立即报错阻断，同时输出 `build/audio_qa.json`（记录每段识别覆盖率、首尾 3 字匹配状态与告警），配合渲染前原生 `.wav` 多模态听审构成双重质检闭环。
- 镜头组件通过 `useTimeline()` 调用 `at(cue)`、`progress(cue, duration, delay)`、`springAt(cue)` 驱动对象状态平滑演进。注意 `progress()` 默认带先快后慢的缓动（`Easing.bezier(0.22, 1, 0.36, 1)`）；需要线性行程（打字、沿轨滑动的位移）时显式传入第四个参数 `Easing.linear`。

## 4. 独立单集的程序化微音效与母版响度工程 (`src/core/sfx.tsx` + `tools/synth_sfx.mjs` + `tools/master.mjs` + `tools/master.sh`)

- `tools/synth_sfx.mjs` 纯代码合成 48kHz 微音效（`tick`、`latch`、`pulse`、`whoosh`、`reveal`、`subdrop`、`ambient`），由 `<SoundStage>` 绑定到关键 `cues`。
- `tools/master.mjs`（在 Remotion 精简 ffmpeg 缺少 `loudnorm` 时回退至 `tools/master.sh`）执行两遍 EBU R128 响度归一化（目标 `-14 LUFS`）并校验成片总帧数与 `manifest.totalFrames` 精确一致。

## 5. 按需选配的空间 / 3D / 拓扑扩展模块

以下模块仅在具体题材确实需要对应物理表达时选用，严禁用于无信息量的装饰背景：
- `src/core/camera.tsx`（`<CameraRig>` / `<FocusGroup>`）：超大连续图纸的 2D/2.5D 平移推拉。
- `src/core/graph.ts`（`useAutoLayout`）：基于 `ELKjs` 的大规模正交总线与有向图自动布线。
- `src/core/stage3d.tsx` & `tools/blender_render.py`（`<Stage3D>` / `<BlenderClip>`）：帧同步 Three.js 实时三维场或 Blender Cycles 离线光追微距镜头。
- **可选三维影棚**。以下工具供需要三维调度的镜头使用。
  - `src/core/cameraPath.ts`：位姿纯函数——`evalCameraPath()`（关键帧求值）、`orbit()`、`projectPoint()`、`cssMatrix3d()`、`pathMaxStep()`。`cameraPath.test.mjs` 断言它与 three 透视相机逐点一致、CSS 3D 矩阵与投影重合、机位无跳变。
  - `src/core/stage3d.tsx`：`<CinemaCamera pose>` 每次 render 按位姿摆相机；`<StudioLighting>` 把程序化柔光箱一次性烘焙成 PMREM 环境光（不联网、不下载 HDR，每台机器结果一致）；`<StudioFloor>`（`envMapIntensity` 只压低桌面自己的反射，不动照亮盖板的柔光箱）；`<StudioSlab>`（倒角薄板，信息载体的实体板身）；`<SiliconPackage>`（参数化封装：基板 + 贴片电容 + 金属盖或裸片，形态通用，上屏必须标注为示意）。
  - `src/core/worldPlane.tsx`：`<WorldStage pose>` + `<WorldPlane>` 把 DOM 信息面贴进三维世界，`offset` 把信息面抬到板身前表面；`<WorldLabel>` 是始终朝向观众的标注。
  - `src/core/studioTextures.ts`：`usePackageTextures()` 用固定种子程序化生成拉丝、裸片与刻字贴图，并等字体就绪后才放行渲染。
  - 可用 projectPoint() 计算屏幕投影，核对标题与字幕安全区。
