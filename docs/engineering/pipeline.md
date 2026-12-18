# 从一次修改到一份可复查的成片

[制作命令](production.md) · [实测](performance.md) · [质量验收](../quality/acceptance.md)

## EP01 独立审阅入口

[教学设计](../production/EP01.md)与[旁白](../production/EP01-narration.md)对应 videos/ep01-review。配音单独走授权和本地对齐流程。运行 npm run review:ep01 -- prepare、boards、proof、film、release、check-shots，各动作分别执行。boards 使用临时分镜时间，proof 和 film 使用实际词级对齐。release 只输出 out/Review/EP01，不能替代正式发布。执行 node tools/check-ep01.mjs 核对每段的三个语音窗口、章节、抽帧及字幕并生成 review.json。审阅后另行决定是否替换正式版。

## 先定位工作量

第一、二单元由 tools/course.mjs 路由到 unit.mjs，镜头粒度取 manifest 的 segment。段内 cue 调度状态变化。后续独立 Remotion 工程仍用 tv.mjs 的 seg、stitch 及整片流程，不能互换两条路径的缓存。修改前保留可恢复的分集、合片、讲稿、录音、发布记录和本地未提交组件。运行 npm run doctor，核对 FFmpeg、FFprobe、Chrome、Poppler、内存和真实 NVENC 探针。Blender 缺失只影响需要它的镜头。

以下为 PowerShell 示例。在同一工作树同时运行两份相同目标的构建可能竞争，逐个执行。

```powershell
npm run unit -- 1 plan 1
npm run unit -- 1 proof 1
$env:TV_SHOT = 'n01_serial_circuit'
try { npm run unit -- 1 film 1 } finally { Remove-Item Env:TV_SHOT }
```

打开 .cache/Unit01/1/proof/index.html 看带帧号的图鉴。单镜头无声画面写到 .cache/Unit01/1/preview/preview.mp4。它不更新正式记录。精读页、字幕、封装和发布各自检查。单独更新页面用 npm run unit -- 1 pages，前提是已发布的时间表仍然相符。

## 状态和表现

运行 npm run components 生成 .cache/components.html 和 components.json。查局部影响范围用 npm run components -- src/core/workload.ts。静态分析跟踪导入、再导出和字面量动态导入，输出行号与传递消费者。它不能证明 CLI 或按名称注册的组件无用。

- src/core/workload.ts 负责计算亮度、前缀和、平均值以及带使能的状态转移。question.ts 呈现原始灰度、逐点写回、反馈与保持。当前正式版 EP01 首两段的 ID 为保持旧引用沿用 sources_wall、mindmap_overview，显示内容以 script.json 为准。导图和文献封面在提问时出现。
- videos/_shared/unit1/model.ts 提供树形归约、槽位等纯计算。ink.ts 负责字形实测、引线、原件和图形绘制。Series.tsx 与 export.ts 复用同一个 drawEp01。优先引用已有对象，只有跨集可验证的行为进入 core。组件首次使用需给出输入、输出、样例、反例和至少一张真实图鉴。
- 每个镜头以“此时还不能解释什么”开场。例子先让观众看见两个可以同时提亮的点，再让第二次累加等待第一个和。碰到需要保留数据的具体问题才引入寄存器。

## 缓存与故障恢复

| 修改 | 无需重复的计算 | 重新检查 |
| --- | --- | --- |
| 旁白或发音 | 未变的录音与对齐 | 对应段及前后衔接、时间偏移、字幕 |
| 标题、字幕、cue | 未变的本地镜头 | 该段关键画面、编码和音画关系 |
| 编码参数 | 通过摘要验证的 JPEG | 全部相关片段编码、色彩、PTS |
| 来源与绘制代码 | 已验证的录音 | 当前绘制包或资料变更保守地使整集画面失效 |
| 更换音乐 | 未变化的画面 | 音频混合、峰值、响度与合片 |

tools/build_audio.py 用 WAV 内容、文本、发音、模型路径和时间戳、脚本摘要、设备、版本与 FPS 缓存局部对齐。词时相对段首保存，组装时只加一次全局偏移。清除 alignment 前先核对原始 WAV。在线配音须取得授权。限定文本时以 TV_TTS_ALLOWLIST 指向本地 JSON，id 为集 ID，allowed 将段 ID 映射到完整 say 或 text；词典转换后才合成。未授权时不要运行可能联网的语音任务。

tools/shots.mjs 按局部时间、标题、字幕、cue、稀疏帧序列和渲染种子定位缓存。EP01 使用局部相位，其他八集暂保留起始帧作为依赖。收到完整 JPEG 后写 SHA，编码根据帧摘要和 FFmpeg 配置复用分段 MP4。失败后重跑原命令，损坏或缺失的图片重新绘制。临时配置在 Chrome 退出时回收。每次构建的 performance.json 分开记录画面、总耗时和复用数，不含后续混音和全片检查。

## 发布与溯源

```powershell
npm run unit -- 1 film 1
$env:TV_REUSE = 'unit1-02,unit1-03,unit1-04'
try { npm run unit -- 1 publish } finally { Remove-Item Env:TV_REUSE }
npm run docs:build
npm run health
npm run audit:published
```

film 会写入当前分集，publish 更新合片，先留回退副本。显式复用表示要求保留旧媒体，共用组件改动不会倒推到旧片。核对各集本地输入与媒体 SHA。origin.json 中 built 记录本轮编码及镜头，reused 指向旧来源。legacy 表示只有历史单元快照，不能证明旧片的精确生成版本。inputs.json 描述本轮组装环境。禁止手改记录消除差异。切换发布版本时同时恢复媒体、配音、工程与记录。旧版只在回退区保存。

## 维护与退役

每次改动运行 npm run health。发布前补做 npm run docs:local、npm run audit:releases 或明确说明历史复核范围。改编码、浏览器或驱动后重跑 npm run benchmark。升级组件前搜索 TS 导入、脚本动态入口、模板、录音、研究引用与发布快照。迁移、对照图鉴、验证后再退役。

- npm run audit:code 执行严格未使用检查与模块候选扫描。字符串扫描可能漏掉动态依赖，也可能把 CLI 和 peer 依赖报为未引用。@remotion/cli 由命令行使用，react-dom 供 React 渲染体系使用。均保留。
- npm run audit:assets 用 SHA 核对图像与字体并列出待查资源。npm run audit:docs 同时检查生成内容、链接、课程与文档命令。npm run audit:cache 按目录显示占用。报告位于 .cache/health-*.json。
- 审片目录只自动移除当前样本表之外的数字帧。保留可重复生成的有效镜头缓存。旧的镜头哈希目录先对照 performance.json 和发布记录，再由维护者决定是否移除。保留原始录音、原件、实验、发布快照与用户修改。禁止用清空整个缓存目录解决单个故障。

混音缓存核验 WAV、时轴和输出摘要。连续版单独核验 PCM、滤镜、FFmpeg 版本和 AAC 摘要。配音缓存自检在 WSL 配好模块路径后运行 python3 tools/check-alignment.py unit1-01，在临时目录拒绝任何语音合成与重新识别，逐字节对比时轴、音频 QA 与字幕。

在没有活动构建时执行 npm run cache:prune 预览，确认后运行 npm run cache:prune -- --apply。仅清理超过 30 天、未被当前发布或工作表引用、且目录内只有可识别机器产物的镜头。遇链接、未知内容或近期文件跳过。

## 讲稿审查与历史输入

配音前执行 npm run editorial -- ep01-review，其他集替换为对应目录名。检查项和适用范围见[讲稿复核](../quality/narration-review.md)。在新版中，原讲稿完整命中登记摘要才能复现。改动讲稿后需要逐段登记。画面、字幕与图例同时走[视觉复核](../quality/visual-review.md)。

npm run audit:releases 严格比较当前源码和发布时的输入，升级后会报告差异。npm run audit:published 校验存档。Unit01 的旧绘图入口与工具保存在 releases/Unit01/snapshots/pre-editorial.json，绑定整份输入清单的 SHA-256，逐个文件对照旧摘要。另列三个发布后新增文件。Unit02 继续按 Git 版本校验。两种命令均核验实际 MP4、字幕、章节，不更新发布摘要。新版本发布后旧清单不再适用。

## 仅重查画面相同的审阅片段

EP02–04 在已有完整 film 记录，且预期只清理无视觉影响的代码时，可在单次 film 进程设置环境变量 TV_RECHECK=1。先完成配音对齐与 proof。该选项按相同段落和相对帧序列重新绘制每一个计划状态，逐份核对新 JPEG、原 JPEG 及其 SHA-256。任一差异都应中止并取消该选项，改走普通 film。比较通过后，编码器仍会复核编码参数、FFmpeg 版本与片段哈希。performance.json 中 compared 应等于 drawn，reused 单独记录实际复用的编码段数。

请勿把环境变量设为永久默认值。此模式不处理历史正式片、EP01、局部预览或实际改画面的更新。重新合成后仍要执行 check-shots、verify 和浏览器审阅。测试见[比较用例](../../tools/review-reuse.test.mjs)。


## 审阅版的资源与验收

读取 [第一单元记录](../production/Unit01-review.md)。共享封面及导图位于 videos/_shared/lecture.ts。画廊用 Three.js 的 PerspectiveCamera 计算投影，Canvas 负责材质、线和文字。几何课堂与相机横移取相同场景数据，动作由配音锚点驱动。输出由逐段缓存组装为 60 fps，静止时复用帧。

完成四集 verify 后执行 node tools/check-lecture.mjs，从 MP4 取样验证纯色封面、提亮和相机运动。按集执行 ./tools/retire-review.ps1 -Episode 2 盘点，核对后追加 -Apply。只删除已验证成片目录对应的旧镜头摘要目录。成片、原件、当前快照、配音和带有未知文件的目录保留。仅在该集停止渲染后执行。
