# Episode 03 一手参考图档清单

| 文件名 | 尺寸 | 出处 | 本集用途 |
| --- | --- | --- | --- |
| `CUDA-components.png` | `500×390` | *NVIDIA CUDA C++ Best Practices Guide* (12.3.0) | 第 1 幕展示 Toolkit（编译器/Runtime）与 Driver 分层边界 |
| `cuda-compilation-from-cu-to-executable.png` | `992×992` | *NVIDIA CUDA Compiler Driver NVCC* (12.3.0) | 第 1 幕聚光标注 `.cu` → `cudafe++`（Host）+ `cicc -> .ptx -> ptxas -> .cubin -> fatbinary`（Device）完整分流链路 |
| `grid-of-thread-blocks.png` | `3620×1720` | *NVIDIA CUDA C++ Programming Guide* (12.3.0) | 第 4 幕展示多 Block 拼接成 Grid 的官方层次结构 |
