# TechVideo Workstation

新一代通用 2D/3D 技术科普视频生成工作站。专为高复杂度系统架构、GPU/芯片微架构、算法与底层工程原理的高质感可视化而设计。

## 技术底座

- **混合渲染管线**：
  - **2D / 2.5D 动态图形**：Remotion 4（1080p60、无损 PNG 中间帧）+ 物理弹簧虚拟摄像机（`CameraRig`）+ `ELKjs` 自动正交拓扑布线。
  - **实时 3D 与着色器**：`@remotion/three` + `Three.js` + `@react-three/fiber`（帧精确同步的硬件阵列、体渲染与自定义 GLSL Shader）。
  - **离线物理光追桥接**：内置 `tools/blender_render.py` 与 `<BlenderClip />`，支持将 Blender Cycles / EEVEE 渲染的微距硬件拆解镜头无缝合成进主时间轴。
- **自然语音与词级对齐**：按完整段落生成语音或直接导入真人/克隆录音（`.manual.wav`），通过本地 `faster-whisper` 模型提取毫秒级字词时间戳，自动解算动画触发锚点（`cues`）。
- **程序化声音设计（SFX）**：零外部版权依赖，纯代码合成 48kHz 硬件时钟、锁存、数据脉冲、镜头推进与环境底噪。

## 快速上手

```bash
# 1. 安装前端与 3D 依赖
npm install

# 2. （WSL / Linux）初始化语音与 Whisper 词级对齐环境
bash tools/setup_env.sh

# 3. 生成内置程序化微音效
node tools/tv.mjs sfx

# 4. 新建视频项目并打开实时预览工作台
node tools/tv.mjs new demo-topic "示例技术主题"
npm run studio
```

详细架构与工作流说明见 [docs/architecture.md](docs/architecture.md) 与 [docs/workflow.md](docs/workflow.md)。
