# TechVideo · 从零看懂 GPU 体系结构

面向软件与硬件开发者，从可运行的程序出发，沿着语言规则、编译结果和设备行为追到硬件实现。先观察结果，拆解机制，再用体系结构概念解释它。用原始资料、反汇编、实测或 RTL 验证推导，标清教学模型的适用范围。

| 单元 | 集数 | 连续片 | 分章播放 | 资料与自测 |
| --- | --- | --- | --- | --- |
| [从程序到体系结构](docs/unit1-architecture.md) | 01–04 | [95 分 22 秒](out/Unit01/第一单元-从零看懂GPU体系结构.mp4) | [第一单元](out/Unit01/index.html) | [原件](out/Unit01/study.html) |
| [从线程块到执行单元](docs/unit2-architecture.md) | 05–09 | [51 分 45 秒](out/Unit02/第二单元-从线程块到执行单元.mp4) | [第二单元](out/Unit02/index.html) | [实验](out/Unit02/study.html) |

[课程表](docs/curriculum.md) · [逐章证据索引](docs/coverage.md) · [仓库地图与复现](docs/repository-map.md) · [制作约束](AGENTS.md)

播放链接依赖本地 out。Git 不包含成片、WAV、Whisper 模型和外部资料库。迁移机器前按仓库地图备份，恢复后运行交付核对。

## 工作站

Node.js 24+，本机 Chrome、FFmpeg、FFprobe、Poppler。新检出先运行 npm ci。以下命令在仓库根目录运行。

```powershell
npm run typecheck
npm test
npm run audit:releases
npm run studio
npm run unit -- 2 plates 5
```

最后一条命令为第二单元 EP05 生成章节图版。修改讲稿或配音前先读[制作流程](docs/workflow.md)。通用引擎也支持独立 Remotion 合成、Three.js 和 Blender，见[引擎说明](docs/architecture.md)。
