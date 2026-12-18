# TechVideo · 从零看懂 GPU 体系结构

面向软件与硬件开发者，从可观察的软件行为追到编译、指令、硬件状态和结构取舍。先提出具体任务，再带着问题读原始资料，用能复算的例子验证解释。

**[第一单元新版审阅入口](out/Review/index.html)** · 四集共 93 分 59 秒，下表记录历史发布版。

| 单元 | 集数 | 连续片 | 分章播放 | 资料与自测 |
| --- | --- | --- | --- | --- |
| [从程序到体系结构](docs/unit1-architecture.md) | 01–04 | [94 分 43 秒](out/Unit01/第一单元-从零看懂GPU体系结构.mp4) | [第一单元](out/Unit01/index.html) | [原件](out/Unit01/study.html) |
| [从线程块到执行单元](docs/unit2-architecture.md) | 05–09 | 51 分 45 秒（视频已离线） | [字幕](out/Unit02/逐句字幕.srt) | [实验](out/Unit02/study.html) |

[交互课程地图](docs/guide.html) · [文档总入口](docs/README.md) · [课程表](docs/curriculum.md) · [12 单元导航](docs/units/README.md) · [逐章证据索引](docs/coverage.md) · [仓库地图与复现](docs/repository-map.md) · [制作约束](AGENTS.md)

播放链接依赖本地 out。Git 不包含成片、WAV、Whisper 模型和外部资料库。迁移机器前按仓库地图备份，恢复后运行交付核对。

## 工作站

Node.js 24+，本机 Chrome、FFmpeg、FFprobe、Poppler。新检出先运行 npm ci。以下命令在仓库根目录运行。

```powershell
npm run docs:local
npm run typecheck
npm test
npm run audit:published
npm run studio
npm run unit -- 2 plates 5
```

[发布版本与工作树差异](docs/engineering/production.md)说明了第二单元的历史输入。第二单元视频恢复后才能完成全量发布核验。严格检查当前源码用 npm run audit:releases。

最后一条命令为第二单元 EP05 生成章节图版。修改讲稿或配音前先读[制作流程](docs/workflow.md)。通用引擎也支持独立 Remotion 合成、Three.js 和 Blender，见[引擎说明](docs/architecture.md)。
