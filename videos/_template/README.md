# __TITLE__ (`__ID__`)

## Structure
- `model/MODEL.md`: 第一道工序——从论文/专利/规范确立核心确定对象、不变量与出处分级
- `model/sim.ts` & `sim.test.mjs`: 可执行对象状态机与断言测试（`node --test`）
- `model/objects.tsx` & `ModelSheet.tsx`: 对象唯一标准画法与图版（`node tools/tv.mjs model __ID__`）
- `script.json`: 围绕确定对象状态演进编写的自然段落旁白与语义 `cues`
- `Video.tsx` & `scenes/`: 直接复用 `model/objects.tsx` 与 `sim.ts` 的正片镜头编排
- `audio/` & `build/`: 整段配音与 `faster-whisper` 词级对齐时间轴 `manifest.json` + `.srt`
