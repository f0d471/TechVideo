# TechVideo Workstation (v2.0)

通用高质感技术科普视频生成工作站。专为芯片微架构、GPU 并行计算、AI Infra 底层原理与数字 IC 设计的**确定性硬件对象推演与电影级可视化**而设计。

## 核心设计哲学

1. **先对象建模，后叙事成片（Object-First Deterministic Modeling）**
   拒绝把技术概念画成前后不一的示意卡通框。每集先从顶会论文、核心专利、官方架构白皮书与经典教材查证真实结构，在 `videos/<id>/model/` 中完成**可执行纯函数仿真器（`sim.ts`）+ 硬件断言单测（`sim.test.mjs`）+ 唯一标准视觉组件（`objects.tsx`）+ 模型图版（`ModelSheet.tsx`）**，正片所有镜头直接调用同一套确定对象做真实状态演化。
2. **瑞士建筑制图电影感规范（Swiss Architectural & Sharp Geometry）**
   默认采用暖调档案纸底（`daylight` 主题：`#F3F1EC` / `#FAF9F6`）配深碳墨黑（`#0C0E12`）、静态预烘焙 35mm 胶片颗粒与四角光学裁切标线。全片容器、图版、模块与白底黑字字幕条一律采用 **`0px` 凌厉直角**（严禁圆角卡片与弥散阴影）；`HeroHeading` 默认锁定左上角 `34px` 报头，释放 `1808px` 满幅主舞台配合 `StageBeat` 单拍单主体时序展开。
3. **一手原图阴影聚光与统一科学标准**
   芯片架构拆解优先在高清一手官方原图上通过 `<FigurePlate spotlights={...} imageAspect={...}>` 的暗影遮罩聚光照亮关键结构，不重复手绘色块框图；性能定量对比统一采用计算机体系结构规范模型（如 Hill & Marty 等面积 BCE 模型、同算力负载均衡、Roofline 模型），不靠无统一标准的任意参数拼凑。
4. **去 AI 味直接叙述 + 自然段落配音词级对齐（Cue-Driven）**
   文案坚持主谓宾事实直陈，禁用 AI 对举套话与密集戏剧转折。按自然段落生成语音或接入真人录音（`.manual.wav`），由本地 `faster-whisper` 提取词级毫秒时间戳，把语义锚点（`cues`）精确映射为全局帧号，并内置专业术语发音词典（`tools/lexicon.json`）。
5. **混合渲染扩展与内置声音设计**
   支持高清矢量电路/阵列仿真，按需接入 `@remotion/three` 帧同步 3D 舞台、`ELKjs` 自动正交布线、`Blender` 无头渲染桥接，以及 48kHz 程序化微音效（`SoundStage`）与 EBU R128（`-14 LUFS`）母版响度归一化。

## 基准剧集与早期样片

- **正式基准剧集 · `gpu-ep01-what-is-gpu`**：[videos/gpu-ep01-what-is-gpu/](videos/gpu-ep01-what-is-gpu/) —— **《GPU 到底是什么？为什么有了 CPU 还要造一块 GPU》**（确立全系列现行美术、报头、字幕、原图聚光与科学定量基准）。
- **早期原理验证样片 · `gpu-bank-swizzle`（Legacy Demo）**：[videos/gpu-bank-swizzle/](videos/gpu-bank-swizzle/) —— **《GPU 共享内存 Bank 冲突与 XOR 异或编址》**（早期 Object-First 建模验证样片，保留供参考与单测回归；美术规范以 Ep 01 为准）。

## 快速上手

```bash
# 1. 安装前端与渲染依赖
npm install

# 2. （WSL / Linux）初始化语音与 faster-whisper 词级对齐环境
bash tools/setup_env.sh

# 3. 运行全仓核心与对象模型单测，并生成公共微音效
npm test
node tools/tv.mjs sfx

# 4. 导出基准剧集对象图版、审片版（带右上角页码/帧号定位）或新建剧集
node tools/tv.mjs model gpu-ep01-what-is-gpu
node tools/tv.mjs review gpu-ep01-what-is-gpu
node tools/tv.mjs new demo-topic "示例技术主题"
npm run studio
```

详细引擎参考、正式系列课程表与七步创作规范见 [AGENTS.md](AGENTS.md)、[docs/curriculum.md](docs/curriculum.md)、[docs/architecture.md](docs/architecture.md) 与 [docs/workflow.md](docs/workflow.md)。
