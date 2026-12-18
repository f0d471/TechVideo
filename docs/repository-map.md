# 仓库地图与复现

[文档总览](README.md) · [分流与发布](engineering/production.md) · [课程计划](units/README.md)

## 目录

```text
TechVideo/
├── README.md · AGENTS.md            观看入口与制作规范
├── package.json · package-lock.json  npm 命令和锁定依赖
├── remotion.config.js               Studio 入口、静态目录和浏览器配置
├── config/                          tsconfig.json、skills-lock.json、editorial 审稿规则
├── docs/                            课程表、制作说明、知识来源、第一单元审阅设计书与工作流
├── src/core/                        时间轴、摄影、版式、声音、图版、测试
├── videos/
│   ├── registry.ts                  九集正片和九套对象图版
│   ├── _template/                   通用独立单集脚手架
│   ├── _shared/
│   │   ├── sfx/                     通用音效
│   │   ├── media/                   根据原件生成的画面素材，可重建
│   │   ├── review/                  EP02–04 审阅版共用绘制与纯函数模型
│   │   ├── unit1/                   公共绘图、投影、映射、资料索引与精读
│   │   │   └── depth/               硬件推导、实验程序和测量记录
│   │   └── unit2/                   派发、线程束、发射、分支、操作数模型
│   │       └── refs/                CUDA、反汇编、向量与 RTL 实验
│   ├── ep01-review…ep04-review/     第一单元最新独立审阅版讲稿、editorial.json、配音与时轴
│   ├── unit1-01…04/                 历史正式发布版第一单元讲稿、音频、时轴和场景选择
│   └── unit2-05…09/                 第二单元各集讲稿、音频和时轴
├── tools/                           制作、审阅、合成、审计与测试工具
├── releases/Unit01、Unit02/          正式发布哈希、帧表、章节和对齐报告
├── out/Review/                      第一单元最新四集审阅成片、分镜与交互实验页
├── out/Unit01、Unit02/               历史正式分集、连续片、字幕、播放器和配套资料
├── .cache/                          可再生中间文件，渲染时创建
├── models/                          本地语音识别模型
├── node_modules/                    可通过 npm ci 恢复的依赖
├── .agents/skills/                  本地技能
└── .git/                            版本历史和索引
```

## 如何找一段讲解

1. 从[章节表](coverage.md)查集号和时间，打开 videos/对应集/script.json。每段有唯一 id、讲稿、语速和语义锚点。音频在 audio/，生成的词级时码、字幕和 QA 放在 build/。不要手写时码。
2. EP01 由 ep01.ts 与 ep01map.ts 驱动，原件由 tools/sources.mjs 的 ep01Assets 提供。第一单元其余各集使用 scenes.json 按段选择绘制函数。公共模型位于 _shared/unit1/model.ts，指令解码与实验见 unit1-03/model。原件视图使用 reading.mjs、closeups.mjs 和 desk.ts。第二单元复用同一时间状态与墨色绘图工具，按实际集号分派场景。两单元的 study.txt 保存专题或逐章自测。
3. prepare.mjs 从本机原件和实验生成 media。Studio 入口为 Series.tsx，批量导出入口为 export.ts，二者共享绘制函数、时间轴与采样规则。Studio 方便审看，正式发布还会通过 sound.mjs 混音和 FFmpeg 编码。
4. releases 下数字目录按单元内顺序编号，如 Unit02/1 对应 EP05。对外命令一律使用实际集号。inputs.json 是本地整理时核对过的生产输入快照，包含 WAV 和原件哈希，文本按 LF 归一化。它只能检测此后发生的变化。probe.json 和 unit.json 保存对应交付物的 SHA-256 与媒体信息。

## 第一、二单元命令

公共入口为 tools/course.mjs。执行 npm run unit -- list 查看全部单元。第三单元起的 new、渲染和合片见[独立生产](engineering/production.md)。

```powershell
npm run studio
npm run unit -- 1 proof 3
npm run unit -- 2 plates 5
npm run typecheck
npm test
npm run audit:releases
```

proof 导出语义锚点审片，plates 每章一帧。准备发布时才运行以下命令。film 会写入分集，publish 会写入连续片、发布记录和学习资料。省略集号即可处理整个单元。下面以第一单元为例。

```powershell
npm run unit -- 1 film
npm run unit -- 1 publish
npm run audit:releases
```

只更新研读页用 npm run unit -- 1 pages。制作和复用方式见[增量生产](engineering/pipeline.md)。技术图默认走确定性 Canvas 路径。共享单元优先探测 NVENC，保留 x264 对照和回退。

## 备份与恢复

当前工作树的严格核对与按历史版本核验分开执行，见[发布差异说明](engineering/production.md)。

- 本地必须另存 out、videos 各集 audio、tools/env.local.json 和原始资料库。对齐模型在 models/faster-whisper-small。共享音效可以用 node tools/tv.mjs sfx 生成。请勿把私有原件或环境配置直接提交到公开仓库。
- 默认资料根为 ../Raw/AI_Infra/GPU_Architecture，可用 TECHVIDEO_GPU_ARCHIVE 指定。现有学习页相对链接按默认同级布局生成。Windows 批量渲染使用 Chrome、FFmpeg、FFprobe 和 Poppler。实验复测放在独立副本，避免改写原始观测。
- 恢复工作区后运行 npm ci、npm run studio:assets、npm run audit:releases。审核原件、讲稿、对齐、字幕、模型和实际视频帧。对外发布前另核对引用许可。
