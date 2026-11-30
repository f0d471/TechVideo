# 引擎架构说明

## 1. 段落语音与词级锚点时间轴 (`src/core/timeline.ts` + `tools/build_audio.py`)

传统 AI 视频按单句切碎配音会产生严重的机械停顿。本工作站改为**段落级连贯音频 + 词级对齐**：

- `videos/<id>/script.json` 定义若干自然段落 `segments`，每段可配置语义锚点字典 `cues: { "锚点名": "触发词组" }`。
- 如果 `videos/<id>/audio/<seg_id>.manual.wav` 存在，工具优先采用该真人录音或外部高表现力克隆音频；否则整段调用语音合成。
- `faster-whisper`（`word_timestamps=True`）扫描音频后，将每个锚点词组出现的精确起始时刻换算为全局帧号写入 `build/manifest.json` 的 `cues` 表。
- 画面组件通过 `useTimeline()` 获取：
  - `at(cue)`：读取任意锚点的精确帧号；
  - `springAt(cue, delay, preset)`：触发带质量、刚度与阻尼的物理弹簧过渡；
  - `progress(cue, duration, delay)`：平滑曲线插值；
  - `window(fromCue, toCue, fadeFrames)`：元素驻留区间包络。

## 2. 无限画布与虚拟摄像机 (`src/core/camera.tsx`)

- `<CameraRig keyframes={[...]} />` 维护统一的二维/准三维世界坐标系。镜头按关键帧自动叠加弹簧位移（`x`, `y`）、缩放倍率（`zoom`）与透视倾角（`rotateX`, `rotateZ`）。
- `<FocusGroup focus={0..1} />` 为非当前焦点的周边模块提供平滑暗化与高斯景深虚化。

## 3. 实时 3D 与离线 Blender 混合层 (`src/core/stage3d.tsx`)

- `<Stage3D>` 封装帧同步的 `@remotion/three` 画布，适合大规模并行线程网格（`InstancedMesh`）、显存数据块流动与自定义着色器。
- `<BlenderClip>` 基于 `OffthreadVideo` 实现帧精确合成，用于接入 `node tools/tv.mjs blender` 产出的高真实感 Cycles 光追硬件拆解镜头。

## 4. 自动拓扑与正交布线 (`src/core/graph.ts`)

- `useAutoLayout(spec)` 调用 `ELKjs` 的 `layered` 正交路由算法，自动计算硬件模块坐标、固定侧端口（`NORTH`/`SOUTH`/`EAST`/`WEST`）以及带圆角折线的总线 SVG 路径。

## 5. 声音设计 (`src/core/sfx.tsx` + `tools/synth_sfx.mjs`)

- `<SoundStage ambient={{volume: 0.06}} events={[...]} />` 将关键视觉状态跃迁与声音事件绑定，消除纯口播的干瘪感。
