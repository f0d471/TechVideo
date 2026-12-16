# TechVideo 文档导航

[讲授标准](teaching/language.md) · [视觉信息](visual/information-design.md) · [制作检查](quality/narration-review.md)

[第一单元新版审阅与复核](production/Unit01-review.md) · [EP02](production/EP02.md) · [EP03](production/EP03.md) · [EP04](production/EP04.md)

[EP01 新版教学设计与问题导图](production/EP01.md) · [完整旁白](production/EP01-narration.md) · [主讲责任与资料矩阵](knowledge/matrix.md)

[交互课程地图](guide.html) · [项目定位](vision.md) · [课程总纲](curriculum.md) · [单元与分集状态](units/README.md) · [工程地图](repository-map.md) · [升级路线](roadmap.md)

| 当前任务 | 先读 | 验收结果 |
| --- | --- | --- |
| 选题和接手 | [九层知识树](curriculum/knowledge-tree.md)、[衔接](knowledge/bridges.md)、[EP01 已发布记录](units/EP01.md) | 这次新增的理解、观众已知内容、下一集的问题 |
| 研究一个结论 | [研究与证据](research/methodology.md)、[本地资料](knowledge/sources.md)、[RTL 实验](knowledge/lab.md) | 一个条件明确、能被检验的主张 |
| 编写讲稿 | [教学方法](teaching/design.md)、[文案](teaching/narration.md)、[六层验收](knowledge/competencies.md) | 完整例题、迁移题和反例 |
| 做画面 | [视觉规范](visual/visual-bible.md)、[状态与镜头](visual/animation.md) | 原资料和自建推导可区分，每次运动都指向一次变化 |
| 性能与维护 | [增量、硬件、缓存、回滚](engineering/pipeline.md)、[性能对照](engineering/performance.md) | 基准、清理候选、分集来源 |
| 制作与发布 | [十二阶段流程](workflow.md)、[制作模板](production/templates.md)、[工程接口](architecture.md)、[命令与恢复](engineering/production.md) | 可复查的渲染、音画、学习资料和发布记录 |
| 检查遗漏 | [按时间查依据](coverage.md)、[按来源查节点](research/reverse.md)、[质量验收](quality/acceptance.md) | 缺口、范围、负责人和复核方法 |
| 动手与研发 | [实验入口](labs/README.md)、[持续研究](research/continuous-rd.md) | 原始结果、可复现实验和采用决定 |

## 哪一份文件决定什么

课程结构维护在 curriculum.md。当前讲稿、时间与成片分别以每集 script.json、build/manifest.json 和经核验的媒体为准。发布记录描述发布当时的版本。发现矛盾时先检查源文件，保留差异并定位原因。

资料与备课集号维护在 [inventory.json](knowledge/inventory.json)，章节补充定位在 [anchors.json](knowledge/anchors.json)，需要逐条核验的技术结论在 [claims.json](research/claims.json)。原件视图和自测分别读取 reading.mjs 和两单元的 study.txt。只改对应来源，再执行 npm run docs:build 和 npm run docs:check。重建会更新交互课程地图、首页片长、资料表、单元页、EP01 摘录及正反索引，不改讲稿、视频和发布哈希。

文档保留现有课程及工程入口，避免学习页、旧链接与检查工具失效。新增主题按职责分目录。命令从仓库根运行。
