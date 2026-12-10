# TechVideo Workstation (v2.0)

通用高质感技术科普视频生成工作站。专为芯片微架构、GPU 并行计算、AI Infra 底层原理与数字 IC 设计的**确定性硬件对象推演与电影级可视化**而设计。

## 核心设计哲学

1. **先对象建模，后叙事成片（Object-First Deterministic Modeling）**
   拒绝把技术概念画成前后不一的示意卡通框。每集先从顶会论文、核心专利、官方架构白皮书与经典教材查证真实结构，在 `videos/<id>/model/` 中完成**可执行纯函数仿真器（`sim.ts`）+ 硬件断言单测（`sim.test.mjs`）+ 唯一标准视觉组件（`objects.tsx`）+ 模型图版（`ModelSheet.tsx`）**，正片所有镜头直接调用同一套确定对象做真实状态演化。
2. **瑞士建筑制图电影感规范（Swiss Architectural & Sharp Geometry）**
   默认采用暖调档案纸底（`daylight` 主题：`#F3F1EC` / `#FAF9F6`）配深碳墨黑（`#0C0E12`）、静态预烘焙 35mm 胶片颗粒与四角光学裁切标线。全片容器、图版、模块与白底黑字字幕条一律采用 **`0px` 凌厉直角**（严禁圆角卡片与弥散阴影）；`HeroHeading` 默认锁定左上角 `34px` 报头，释放 `1808px` 满幅主舞台配合 `StageBeat` 单拍单主体时序展开。
3. **按抽象层级精准配图与论文级科学图表（反 PPT & 反假进度条）**
   全芯片版图仅用于展示晶体管面积占比或全芯片宏观方位；编译分流、线程网格、SM 内部数据通路、同步/异步执行与拷贝计算时序必须按层级选用对应的官方编译管线图、真实 PTX/SASS 汇编、白皮书内部通路框图、Nsight 多轨时序波形、二维时空矩阵与论文级解析坐标图。严禁以多段中文文字框充当 PPT 卡片，严禁以慢速玩具进度条伪装性能实测。
4. **去 AI 味直接叙述 + 声画双轨与原生音频质检闭环（Cue-Driven Audio QA）**
   文案坚持主谓宾事实直陈，禁用 AI 对举套话、设问自答与生活化比喻。屏幕字幕（`text`）与语音韵律（`say` + `tools/lexicon.json`）双轨解耦，采用无损峰值静音裁剪与 `faster-whisper` 词级对齐，输出 `build/audio_qa.json` 首尾截断自动检测报告，并在出片前通过原生多模态 `.wav` 听审把关零口误。
5. **混合渲染扩展与内置声音设计**
   支持高清矢量电路/阵列仿真，按需接入 `@remotion/three` 帧同步 3D 舞台、`ELKjs` 自动正交布线、`Blender` 无头渲染桥接，以及 48kHz 程序化微音效（`SoundStage`）与 EBU R128（`-14 LUFS`）母版响度归一化。

## 现有剧集与早期样片

- **第一集（Ep 01 · 系列基准）· `gpu-ep01-what-is-gpu`**：[videos/gpu-ep01-what-is-gpu/](videos/gpu-ep01-what-is-gpu/) —— **《GPU 到底是什么？为什么有了 CPU 还要造一块 GPU》**
- **第二集（Ep 02）· `gpu-ep02-gpu-evolution-map`**：[videos/gpu-ep02-gpu-evolution-map/](videos/gpu-ep02-gpu-evolution-map/) —— **《GPU 的前世今生：从画像素的显卡到通用并行处理器》**
- **第三集（Ep 03）· `gpu-ep03-c-to-cuda`**：[videos/gpu-ep03-c-to-cuda/](videos/gpu-ep03-c-to-cuda/) —— **《从 C++ 到第一段 CUDA 程序：编译分流、核函数与线程坐标》**
- **第四集（Ep 04）· `gpu-ep04-host-device-flow`**：[videos/gpu-ep04-host-device-flow/](videos/gpu-ep04-host-device-flow/) —— **《数据怎样跨过主板进显卡：从五级流水看透 Host、Device、MMIO 与 DMA》**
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
