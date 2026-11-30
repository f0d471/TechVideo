# TechVideo Workstation (v2.0)

通用高质感 2D/3D 技术科普视频生成工作站。底层融合 **Remotion 4 (60fps 无损序列帧)** + **Three.js / React Three Fiber (帧同步实时 3D 与 Shader)** + **Blender 无头物理渲染桥接** + **ELKjs 自动正交拓扑布局** + **整段语音与 faster-whisper 词级毫秒对齐引擎** + **程序化声音设计 (SFX)**。

## 核心架构与视觉原则

1. **明亮留白与单焦点时序展开（Single-Focus Daylight Motion）**：默认采用明亮日光瓷白画布（`daylight` 主题），严禁把多个抽象层堆砌成“网页仪表盘/Bento 补丁框”。每个叙事节拍（`StageBeat`）在画面中心只保留**唯一核心视觉主体（Single Hero）**，用**时间上的平滑演进**替代空间上的多框拼贴，非焦点元素主动降权退隐。
2. **自然连贯配音 + 词级强制对齐（Cue-Driven）**：`script.json` 按自然段落（`segments`）组织文案，支持整段连贯合成或直接放入真人/音色克隆录音（`audio/<seg_id>.manual.wav`）。由本地 `faster-whisper` 提取词级毫秒时间戳，把语义锚点（`cues`）精确映射为全局帧号，画面动作随关键词瞬间触发。
3. **数据与拓扑驱动，告别手算像素坐标**：复杂硬件通路、流水线与系统架构优先使用 `src/core/graph.ts`（`useAutoLayout` / ELKjs）自动计算节点与正交走线，或使用宏观代表通道加延续标记放大主体尺度。
4. **审美可插拔**：`src/core/theme.ts` 提供解耦的主题令牌（`ThemeProvider`，默认 `daylight` 明亮瓷白，可选深色预设），搭配 `src/core/motion.tsx`（`StageBeat`、`CeramicCard`、`HeroHeading`）实现物理阻尼进退场。
5. **声音设计内置**：通过 `tools/synth_sfx.mjs` 生成 48kHz 程序化微音效（时钟 `tick`、锁存 `latch`、数据脉冲 `pulse`、运镜 `whoosh`、揭示 `reveal`、转场 `subdrop` 与无缝环境底噪 `ambient`），在舞台中由 `SoundStage` 声明式触发。

## 目录结构

```
AGENTS.md              工作站架构原则与命令速查
README.md              快速开始与项目概览
docs/
  architecture.md      引擎模块与接口参考
  workflow.md          单集从叙事、配音对齐、2D/3D 编排到母版出片的标准流程
src/
  core/
    theme.ts           可插拔设计令牌与主题上下文
    timeline.ts        词级/锚点 Cue 时间轴与物理弹簧插值引擎
    camera.tsx         2D/2.5D 无限画布虚拟摄像机与景深焦点控制
    stage3d.tsx        帧同步 Three.js/R3F 3D 舞台与 Blender 视频叠层组件
    graph.ts           基于 ELKjs 的自动正交拓扑与硬件布线计算
    sfx.tsx            程序化微音效与背景底噪编排组件
    VideoShell.tsx     成片外壳：字体门控、画布挂载、流式字幕、音轨合成
  Root.tsx             Remotion Composition 注册入口
  index.ts             打包入口
tools/
  tv.mjs               统一命令行入口
  build_audio.py       整段配音/真人录音接入 + faster-whisper 词级对齐与字幕生成
  synth_sfx.mjs        纯 Node 程序化 48kHz WAV 微音效生成器
  blender_render.py    Blender 无头 Cycles/EEVEE 渲染桥接辅助库
  stills.mjs           指定 Cue 或帧号的高清抽帧检查工具
  master.sh            EBU R128 (-14 LUFS) 母版响度归一化与封装校验
videos/
  _shared/sfx/         生成的公共微音效库
  _template/           新剧集脚手架模板
  registry.ts          剧集注册表
```

## 常用命令

```bash
npm run studio                                  # 启动 Remotion Studio 实时预览
npm run typecheck                               # TypeScript 全量类型检查
node tools/tv.mjs sfx                           # 生成公共程序化微音效库
node tools/tv.mjs new <id> "<标题>"             # 从模板新建一集并自动注册
node tools/tv.mjs audio <id>                    # 合成/接入段落语音并运行词级 Cue 对齐
node tools/tv.mjs blender <id> <shot.py> [帧数] # 调用 Blender 无头渲染 3D 镜头
node tools/tv.mjs stills <id> 1.0 <cue|frame>   # 按 Cue 名或帧号导出高清静态帧自查
node tools/tv.mjs render <id>                   # 渲染全片无损源流 out/<id>/raw.mp4
node tools/tv.mjs master <id>                   # -14 LUFS 母版压制输出 out/<id>/<id>.mp4
node tools/tv.mjs make <id>                     # 全链路一键出片：sfx -> audio -> typecheck -> render -> master
```
