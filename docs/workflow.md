# 创作工作流

1. **选题与视觉母版定义**
   明确核心认知冲突（观众直觉哪里容易错、哪个动态机制用文字讲不清但一看画面就懂），确定本片使用的主题令牌（`src/core/theme.ts`）与核心舞台结构（2D 自动拓扑、实时 Three.js 3D 阵列、或 Blender 微距镜头）。

2. **创建剧集骨架**
   ```bash
   node tools/tv.mjs new <id> "<标题>"
   ```

3. **编写叙事与 Cue 锚点 (`videos/<id>/script.json`)**
   将讲解写成呼吸自然的完整段落，并在 `cues` 中标记需要镜头推拉、状态步进或高亮的代码/硬件关键词。

4. **生成音轨与词级时间轴**
   - 若使用真人或外部克隆音频，放入 `videos/<id>/audio/<seg_id>.manual.wav`。
   - 运行 `node tools/tv.mjs audio <id>` 生成 `build/manifest.json` 与 `build/captions.srt`。

5. **舞台搭建与镜头编排 (`videos/<id>/Video.tsx` & `scenes/`)**
   - 搭建核心仿真数据结构与母版舞台组件；
   - 使用 `CameraRig` 编排宏观到微观的镜头轨迹；
   - 如需离线光追镜头，在 `videos/<id>/blender/` 编写 `bpy` 脚本并运行 `node tools/tv.mjs blender <id> <shot.py>`；
   - 接入 `SoundStage` 微音效。

6. **抽帧自查与母版导出**
   ```bash
   npm run typecheck
   node tools/tv.mjs stills <id> 1.0 <cue1> <cue2>
   node tools/tv.mjs make <id>
   ```
   最终经过 `-14 LUFS` 响度归一化的成片输出至 `out/<id>/<id>.mp4`。
