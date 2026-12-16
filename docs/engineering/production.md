# 制作入口、保护范围与恢复

环境为 Node.js 24+、Chrome、FFmpeg、FFprobe 和 Poppler。npm ci 根据锁文件恢复依赖。环境覆盖见 tools/env.cjs。原件库、WAV、许可与发布副本另行保存。完整目录见[仓库地图](../repository-map.md)。

详见[增量制作与复用](pipeline.md)。

## 单元入口

在根目录运行 npm run unit -- list 列出 12 单元，npm run unit -- 12 plan 67 查询具体集。单元号用 1–12，集号使用全系列编号。课程表决定先修关系、标题和新工程 ID，脚手架只在显式 new 后写入。

| 动作 | 第一、二单元 | 第三至十二单元 |
| --- | --- | --- |
| plan | 只读 | 只读，不要求已建工程 |
| new | 已有，不复建 | npm run unit -- 3 new 10 调用 tv.mjs 创建 unit3-10，更新注册表。随后替换模板、编写章节模型与真实讲稿 |
| plates | 每章一张核对图 | tv.mjs model 的对象图版和单测 |
| proof | 锚点抽帧 | tv.mjs review 审片视频，包含定位信息 |
| film | 现行 Canvas、混音和分集封装，写入正式输出 | 独立工程经核对讲稿与对齐、模型测试、类型检查、Remotion、master，生成 out/集 ID/集 ID.mp4 与 build.json |
| publish | 现行合片、原件页、播放器和发布记录 | 新单元全组检查输入和分集，使用 FFmpeg 重编码、合章与字幕偏移，生成 out/UnitXX 中的 MP4、SRT、章节元数据和 release.json。目录已存在时拒绝覆盖 |
| pages | 重生成学习页、配套图和字幕 | 未实现专用研读页，不能沿用旧单元模板 |

## 顺序与边界

- 新集先用 plan 确认课题，再用 new 创建。按[工作流](../workflow.md)完成研究和模型，准备讲稿及已授权音轨。node tools/tv.mjs audio unit3-10 会按缓存与录音状态选择实际音源，可能调用外部配音，不在无授权时执行。
- 单集使用 npm run unit -- 3 plates 10、npm run unit -- 3 proof 10、npm run unit -- 3 film 10。完整单元全部分集审核后用 npm run unit -- 3 publish。已有分集的 film 会更新该集文件，先保留可恢复副本。新单元合片失败先查看 out/.build- 开头的临时目录，核对日志和目标，不批量删除。
- tools/course.mjs 是公共路由。旧版 tools/unit.mjs、catalog.mjs 与 prepare.mjs 仅服务现有两个单元和共享资产。它们参与既有发布哈希，不能随意更新记录以消除差异。npm run studio 会准备现行共享资产，独立工程由 videos/registry.ts 注册。
- npm run audit:releases 核对前两单元，不能证明后续独立合片已通过人工审核。node tools/check-production.mjs 仅在临时目录检查两段合成素材的注册、拼接、章节、字幕和拒绝覆盖。新单元首次正式出片还需完整运行、复听、检查黑帧和归档。
- 迁移机器前保存源码、当前课程文件、视频、音频、资料库与原始实验。恢复时先验证 SHA-256，缺件列缺件，禁止自动重新配音、重写已发布哈希或回滚其他人的改动。

## 已发布版本与当前工作树

- npm run audit:releases 严格比较当前源码、素材与原发布输入。即使检测到漂移，也会先继续核对现有视频、播放器、章节与字幕，再报告所有变化。不能拿发布时的快照证明当前源码逐帧相同。
- 共用生产工具和绘制代码已有变化。第二单元原输入可在 Git 提交 fc81e28cb6a436faacd4b1b6d5eee9744fd2ffae 找到。npm run audit:published 仅允许第二单元发生差异的工具或绘制代码回查这个提交，仍须逐一通过原始 SHA-256。音频、讲稿、实验原件和媒体保持严格校验。该模式依赖本地 Git 中有此提交。
- 只有使用新代码重新制作、审看并确认更新发布版本后，才应重建当前单元的发布记录。历史核验不能冒充当前输入核验。隔离打包测试使用 npm run test:production。
