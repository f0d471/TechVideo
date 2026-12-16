# 第二单元 · 从线程块到执行单元

[分集节点与时间](units/Unit02.md) · [前后衔接](knowledge/bridges.md) · [核查入口](coverage.md) · [实验路线](knowledge/lab.md)

[连续版](../out/Unit02/第二单元-从线程块到执行单元.mp4)　[分章播放器](../out/Unit02/index.html)　[原件和自测](../out/Unit02/study.html)

第一单元最后一组数组的第十格是 57。第二单元围绕这次加法逐层追问，先查工作编号和硬件位置，再查同一条指令怎样使用多份状态，哪些条件会阻止发射，分支改变哪些成员，最后沿着两个寄存器读口走到设备输出。最后一次存储留下的两个加载问题引出第三单元。

## 叙事顺序与学习出口

沿主机收到的 57 倒推。EP05 先分开工作编号和真实采样位置；EP06 从各线程独立状态推到成束执行；EP07 用依赖与下游接收解释哪些束能发射；EP08 再判断一次发射中哪些成员有效；EP09 跟踪读口、已获授权的操作数和目的值。结尾保留两次加载，引出 EP10 的数据存放位置。

验收时换成每行 17 个位置，让观众计算行首 lane，画出相邻两束的活跃掩码，再让读端口停一拍，分别说明没有输入、没有授权和下游没有接收的区别。

## 技术依据

- [模型与依据](../videos/_shared/unit2/MODEL.md) · [实验工作区](../videos/_shared/unit2/refs/) · [逐章问题](../videos/_shared/unit2/study.txt) · [数值模型](../videos/_shared/unit2/sim.ts) · [回归](../tools/unit2.test.mjs)
- RTX 4060 Laptop GPU，CUDA 13.3.73，sm_89。128 块三次位置采样，20×4 线程二维坐标，三组投票、五步束内归约、256 项加法和 24 组 CUDA 驻留上限查询。原记录见 [observed.txt](../videos/_shared/unit2/refs/observed.txt)。[PTX §10.8](https://docs.nvidia.com/cuda/parallel-thread-execution/index.html#special-registers-smid) 解释位置采样的时刻与限制。[Ada 调优指南](https://docs.nvidia.com/cuda/ada-tuning-guide/index.html) 说明每块系统保留的 1 KiB。原件精读引用本地 ETH 讲义第 89 页、Fermi 第 18 页、Ada 图 1 和 5、Volta 印刷页 27–28。
- [probe.cu](../videos/_shared/unit2/refs/probe.cu) 中的 sum 参数顺序为 out、a、b。00b0 的操作数是 R2、R5、RZ。第 9 号位置两次加载得到 19、38。不同于第一单元另一次单独编译。cuobjdump 检查不同映像时可能对无目标函数的映像提示未找到，归档的五份 SASS 都已核查对应函数及指令。
- [Icarus Verilog 12 的逐拍记录](../videos/_shared/unit2/refs/banks.txt) 只验证两来源四体教学控制器，采样在上升沿前。常量位选择的敏感列表提示意味着仿真器扩大了组合逻辑敏感范围。未综合，未仿真整个 Vortex。
- 课堂算例的批次、队列深度、单出口和延迟可用来检验推理，没有记录 NVIDIA 内部每拍的线程束分配、寄存器体映射或流水线时序。时间轴以配音词级对齐为准，画面按动作和字幕变化采样，成片封装为 60 fps。

## 本地制作

实验在具备对应工具链的 WSL 运行。run.sh 会更新证据文件，复测建议另存副本。仿真从 refs 目录运行 `iverilog -g2012 -s tb -o /tmp/tv-banks banks.sv` 和 `vvp /tmp/tv-banks`。讲稿以每集 script.json 为准。配音沿用 tools/build_audio.py，在线合成需核对许可范围。

[现行工程与发布命令](repository-map.md) · [讲稿](../videos/README.md)
