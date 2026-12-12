# Episode 03 一手参考图档清单

| 文件名 | 尺寸 | 出处 | 本集用途 |
| --- | --- | --- | --- |
| `CUDA-components.png` | `500×390` | *NVIDIA CUDA C++ Best Practices Guide* (12.3.0) | 参考资料，核对 Toolkit（编译器/Runtime）与 Driver 分层边界 |
| `cuda-compilation-from-cu-to-executable.png` | `992×992` | *NVIDIA CUDA Compiler Driver NVCC* (12.3.0) | 参考资料，核对 `.cu` → `cudafe++`（Host）+ `cicc -> .ptx -> ptxas -> .cubin -> fatbinary`（Device）完整分流链路 |
| `grid-of-thread-blocks.png` | `3620×1720` | *NVIDIA CUDA C++ Programming Guide* (12.3.0) | 参考资料，核对多 Block 拼接成 Grid 的官方层次结构 |
| `grey-studio-window-shadow.webp` | `1600×900` | [Picazo · Grey studio with a window shadow](https://picazo.io/backgrounds/studio/grey-studio-window-shadow) | 全片背景。按来源页的 Picazo 免费背景许可用于成片 |

01b-v2 存储标量指令实验。full 存储整集 hello.cu 和 vector.cu 的实际编译、设备回读与反汇编。官方文档链接见 sources.json。
