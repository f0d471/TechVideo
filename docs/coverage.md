# 章节、讲稿与证据索引

时间从各集开头算起。精读段列出选用的图、文档或代码，推导段列出自测依据。标记为“集级”的条目只指向本集资料组，仍需逐项核对技术主张。片头不计作知识点。

[第一单元资料表](../videos/_shared/unit1/sources.json) · [第二单元实验](../videos/_shared/unit2/refs/)

| 集 | 时间 | 章 | 依据 |
| --- | --- | --- | --- |
| [01](../videos/unit1-01/script.json) | 00:00 | 谁能先动手？ | 片头 |
| [01](../videos/unit1-01/script.json) | 00:03 | 十次加法能一起算吗？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 00:29 | 加法器算出了十，谁把十留下来？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 01:28 | 怎样让电路停在同一个数上？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 02:15 | 空了一拍，下一次读哪一列？ | 同步电路推导 · sim.ts |
| [01](../videos/unit1-01/script.json) | 03:38 | 一条不能跳过的依赖 | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 04:04 | 能不能改写算法？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 04:37 | 给加法换一对括号，会丢掉哪个数？ | IEEE 754 binary32 · Math.fround 复核 |
| [01](../videos/unit1-01/script.json) | 05:42 | 十个相互独立的结果 | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 06:08 | 四个加法器怎样处理十列数？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 06:35 | 等一个答案，还是一批答案 | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 07:06 | 第一份等四拍，为什么第五拍又有结果？ | 四段等时教学模型 |
| [01](../videos/unit1-01/script.json) | 08:19 | 同样一块面积，为什么不全做大核？ | Hill & Marty · Amdahl’s Law in the Multicore Era · 2008 · 图 1，刊页 35 · 核面积与性能假设 · 刊页 34 |
| [01](../videos/unit1-01/script.json) | 09:19 | 同一块硅片，程序改到哪一步才该换设计？ | Hill & Marty 2008 · 图 1、对称及非对称模型 |
| [01](../videos/unit1-01/script.json) | 10:33 | 大核只在需要的时候出现，代价在哪里？ | Hill & Marty · Dynamic Multicore Chips |
| [01](../videos/unit1-01/script.json) | 11:41 | 下一个数藏在哪里？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 12:22 | 同一行程序，十份执行 | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 13:13 | 什么时候需要一起等？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 14:20 | 一千个班，最高分存到哪里？ | CUDA Programming Guide · Thread Hierarchy |
| [01](../videos/unit1-01/script.json) | 15:24 | 谁一起用同一条指令？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 16:22 | 相同的九十六个人，为什么多占了一束？ | CUDA Best Practices · Thread and Block Heuristics |
| [01](../videos/unit1-01/script.json) | 17:21 | 有地方保存，什么时候能算？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 18:05 | 读请求已经发出，哪条加法能动？ | CUDA Programming Guide 13.4 · §8.2.3 · PDF 162 · Vortex · 保留与释放目的寄存器 |
| [01](../videos/unit1-01/script.json) | 19:04 | 一次等多久，一秒能送多少？ | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 19:41 | 等待还在，空档少了 | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 20:07 | 就绪、选中和真正发射差在哪一步？ | Vortex · 发射候选与握手 · Vortex · 执行单元拥塞也会影响就绪 |
| [01](../videos/unit1-01/script.json) | 20:58 | 等一次读取，有两处可以找工作 | CUDA Guide §8.2.3 · 依赖示意 |
| [01](../videos/unit1-01/script.json) | 22:00 | 一次加法要喂多少数据 | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 22:34 | 先找出不能并行的部分 | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [01](../videos/unit1-01/script.json) | 23:00 | 从十列到一整幅画 | 集级 · U1-SIMT / U1-CPU / U1-SCALE |
| [02](../videos/unit1-02/script.json) | 00:00 | 一幅画，怎样变成一道题？ | 片头 |
| [02](../videos/unit1-02/script.json) | 00:03 | 第一笔从哪里落下 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 00:25 | 远处的东西为什么显得小？ | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 01:11 | 三个顶点怎样落到屏幕上？ | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 01:58 | 相机向右走，为什么整幅画向左移？ | 解析几何 · 相机与投影 |
| [02](../videos/unit1-02/script.json) | 03:17 | 把“在边的哪一侧”变成一次计算 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 04:09 | 三条边，三个判断 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 04:44 | 已经算过一个点，右边那个还要重算吗？ | 有向面积推导 · 非产品电路 |
| [02](../videos/unit1-02/script.json) | 05:52 | 三个角之间的颜色 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 06:25 | 砖缝为什么会在斜面上滑动？ | Vulkan Rasterization · perspective interpolation |
| [02](../videos/unit1-02/script.json) | 07:33 | 程序从哪儿取得表面花纹？ | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 08:21 | 片元怎样成为像素 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 08:54 | 同一个像素，先画谁会改变结果？ | Vulkan · Fragment Operations 和 Framebuffer |
| [02](../videos/unit1-02/script.json) | 10:00 | 哪些步骤需要写程序？ | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 10:31 | 画面一变，闲下来的是谁？ | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 11:08 | 两种程序，共用一批计算电路 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 11:51 | 统一了着色资源，哪些电路还保留？ | NVIDIA Fermi 白皮书 · 第 4 页回顾 G80 · NVIDIA Ada · 图 2 · GPC 局部结构 |
| [02](../videos/unit1-02/script.json) | 12:43 | 把数据放进纹理 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 13:12 | 借用图形接口的代价 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 13:38 | 把写入的问题改成读取的问题 | GPU Gems 2 §31.1.3、§31.3 |
| [02](../videos/unit1-02/script.json) | 14:53 | 把坐标交给计算程序 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 15:28 | 哪些资源决定一个块能不能留下来？ | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 16:13 | 从整颗 AD102 找到一条指令的执行资源 | NVIDIA Ada · 图 1 · 完整 AD102 · 图 2 · 一个 GPC · 图 5 · 单个 Ada SM · 分区配置的文字说明 · 第 10 页 |
| [02](../videos/unit1-02/script.json) | 17:27 | 在一张 SM 图里找到乘法和加法 | Ada AD102 白皮书 · 第 10 页和图 5 |
| [02](../videos/unit1-02/script.json) | 18:36 | 画出四个结果，只读进来八个数 | 矩阵乘法推导 · Ada Tensor Core 适用范围 |
| [02](../videos/unit1-02/script.json) | 19:53 | 从屏幕坐标转到数组地址，先核对同一组下标 | ETH Zürich · Onur Mutlu · GPU Programming · 2026 春 · 第 34 页 |
| [02](../videos/unit1-02/script.json) | 20:49 | 还有空位，为什么放不下第三个块？ | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [02](../videos/unit1-02/script.json) | 21:38 | 多留一个临时值，为什么可能少放一个块？ | Ada 图 5 · 总量上界 |
| [02](../videos/unit1-02/script.json) | 22:51 | 什么改变了，什么还在 | 集级 · U1-SIMT / U1-RASTER / U1-DEPTH / U1-G80 / U1-TEX |
| [03](../videos/unit1-03/script.json) | 00:00 | 片头 | 片头 |
| [03](../videos/unit1-03/script.json) | 00:03 | 一行函数调用怎样交到处理器手里？ | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 01:30 | 同一串数字，按什么规则读？ | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 01:51 | 目标文件有了调用指令，为什么还要链接？ | GCC 15.2 · symbol.c / link.txt |
| [03](../videos/unit1-03/script.json) | 03:05 | 从十加二十到两个字节 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 03:34 | 为什么两个字符能写下八个位？ | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 04:21 | 从每一位读出加法的含义 | Intel SDM 卷 2 ADD、ModR/M · 01b-v2 |
| [03](../videos/unit1-03/script.json) | 05:37 | 源代码没变，为什么反汇编里找不到 ADD？ | add.c · 同一个源函数 · GCC 15.2 · -O0 · Intel 语法 · 同一函数 · -O2 · 精确字节探针 · 独立指定寄存器初值 · 实际执行输出 |
| [03](../videos/unit1-03/script.json) | 06:37 | 低三十二位都是零，怎样看出发生了进位？ | Intel SDM ADD · 两组 32 位逻辑推演 |
| [03](../videos/unit1-03/script.json) | 07:41 | 显卡怎样算出同一个三十？ | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 08:23 | 程序能依赖哪些规则？ | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 09:02 | 共享 ISA 的不同实现 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 09:17 | 原生机器码的边界 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 09:25 | 回到 CUDA 源码 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 09:30 | 在声明上写明执行目标 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 10:02 | 把两种目标装进一个程序 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 10:39 | 一个 hello 文件，如何装下两类代码？ | CUDA Compiler Driver 13.5 · 图 1，印刷页 12 · 本机 hello.cu · cuobjdump 的两次列表输出 · 实际构建和提取命令 |
| [03](../videos/unit1-03/script.json) | 11:42 | 同一份源码，装三种设备映像 | NVCC 手册 · images.txt |
| [03](../videos/unit1-03/script.json) | 12:59 | 两个文件各自编译，设备上的函数去哪找？ | NVCC 第 6 章 · helper.cu、kernel.cu、missing.log |
| [03](../videos/unit1-03/script.json) | 14:09 | 启动一次，谁来打印 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 14:32 | 从启动到输出 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 14:57 | 只改变一个条件 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 15:19 | 打印顺序能告诉我们哪条线程先算完吗？ | hello.cu 记录与顺序示意 |
| [03](../videos/unit1-03/script.json) | 16:18 | 把编号变成下标 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 16:47 | 让线程选择自己的数据 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 17:17 | 把数组分给多个线程块 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 17:44 | 只用块内编号会漏掉谁？ | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 18:28 | 三个块里都有零号线程 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 18:51 | 最后两条线程怎么办 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 19:17 | 沿着第十号线程查反汇编 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 19:48 | 同一处判断，两条执行路径 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 20:16 | 同一行 if，为什么编译成了提前退出？ | vector.cu · 读写都在条件内 · 同一文件中的 PTX · 同一文件的 sm_89 原生反汇编 · PTX ISA §10.1 · %tid · §10.2 · %ntid · §10.6 · %ctaid |
| [03](../videos/unit1-03/script.json) | 21:14 | 沿着 R6 追一次地址，为什么它后来变了？ | vector.sass.txt · 0030–00e0 |
| [03](../videos/unit1-03/script.json) | 22:22 | 换一个下标公式，会读到多少段地址？ | Best Practices §10.2.1.2、§10.2.1.4 |
| [03](../videos/unit1-03/script.json) | 23:27 | 下标正确，地址也要可访问 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [03](../videos/unit1-03/script.json) | 23:56 | 把一次计算完整走通 | 集级 · U1-SIMT / U1-ISA / U1-SYNC |
| [04](../videos/unit1-04/script.json) | 00:00 | 第十个数 | 片头 |
| [04](../videos/unit1-04/script.json) | 00:03 | 一个数，两份答案 | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 00:28 | 先分清容量和长度 | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 00:51 | 地址和里面的数，各占多少地方？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 01:35 | 地址写在哪儿？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 02:08 | 地址和内容走不同的路 | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 02:44 | 数值相同的地址够用吗？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 03:20 | 八个 F 从哪里来 | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 03:49 | 追到设备的第十格 | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 04:17 | 设备算完，主机手里有什么？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 04:48 | 五十七到达主机 | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 05:19 | 同步返回时，CPU 读的究竟是哪份存储？ | observe.cu · 初始化、启动、检查和回传 · 程序的三次打印 · CUDA Best Practices Guide 13.5 · 图 2 · 存储空间 |
| [04](../videos/unit1-04/script.json) | 06:09 | 谁必须等谁？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 07:01 | 两条流，怎样让复制等对那一次写入？ | CUDA Guide §6.2.8.8 · kernel.cu / events.txt |
| [04](../videos/unit1-04/script.json) | 08:14 | 谁在搬运数据？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 08:55 | 相同的计算，怎样安排存储？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 10:01 | 命令怎么到达设备？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 10:46 | 两个计数器怎样管理一圈存储？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 11:45 | 从八个格子换到程序真正使用的字节 | Vortex device.cpp 87–101、825–831 |
| [04](../videos/unit1-04/script.json) | 12:51 | 高半还是零，为什么要再写一次？ | ① 软件发布命令 · device.cpp · ② 寄存器写入 · VX_cp_axil_regfile.sv · ③ 取命令状态机 · VX_cp_fetch.sv · device.cpp 922–938、VX_cp_axil_regfile.sv 427–431 |
| [04](../videos/unit1-04/script.json) | 14:01 | 地址被接收了，为什么队头还没动？ | VX_cp_fetch.sv 127–154 |
| [04](../videos/unit1-04/script.json) | 15:04 | 把问题放大到四百万个数 | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 15:41 | 八次更新，哪些数据来回走了八次？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 16:26 | 为什么两组实验都用锁页内存？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 17:13 | 同一台机器，交替测量 | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 17:51 | 复制量降到八分之一，实测为什么只快约六倍？ | CUDA Best Practices Guide 13.5 · §10.1，印刷页 31 · 计时窗口与交换指针 · 全部 22 个样本和中位数 |
| [04](../videos/unit1-04/script.json) | 18:59 | 把两种节省分开测，时间各差多少？ | scan.cu / samples.txt · 主机端到端计时 |
| [04](../videos/unit1-04/script.json) | 20:16 | 只算一步，还能省掉中间的传输吗？ | 两种长度、三种步数、三种方案各 11 次 |
| [04](../videos/unit1-04/script.json) | 21:27 | 一块芯片上，谁算，谁存，谁搬？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 22:17 | 带宽相差四十倍，程序就会慢四十倍吗？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [04](../videos/unit1-04/script.json) | 23:28 | 下一个使用者在哪里？ | 集级 · U1-SCALE / U1-UM / U1-SYNC / U1-MEM / U1-MMIO / U1-EXP |
| [05](../videos/unit2-05/script.json) | 00:00 | 第十个数，在芯片的什么地方算？ | Ada 图 1 · PTX §10.8 |
| [05](../videos/unit2-05/script.json) | 01:08 | 一次启动到底交出了多少工作？ | probe.cu · sum |
| [05](../videos/unit2-05/script.json) | 02:18 | 二维索引里，哪一个宽度该乘进去？ | 二维行主序推导 |
| [05](../videos/unit2-05/script.json) | 03:27 | 一个块为什么要有一个安放它的地方？ | Ada 图 1、5 · 普通块 |
| [05](../videos/unit2-05/script.json) | 04:37 | 还空着十六个位置，为什么装不下下一块？ | 64 个位置、6 份存储的教学模型 |
| [05](../videos/unit2-05/script.json) | 05:49 | 最后一个块，让谁来接？ | sim.ts · schedule |
| [05](../videos/unit2-05/script.json) | 06:56 | 让每个块留下执行地点 | probe.cu · mapBlocks / mapBlocks.sass |
| [05](../videos/unit2-05/script.json) | 08:05 | 三次运行，块号和处理器号能对上吗？ | observed.txt · 第 2–7 行 |
| [05](../videos/unit2-05/script.json) | 09:17 | 派发一块工作，需要准备几组状态？ | Fermi 18 · VX_cta_dispatch.sv 264–270 |
| [06](../videos/unit2-06/script.json) | 00:00 | 同一条加法，哪些东西可以共用？ | 标量与并行通路示意 |
| [06](../videos/unit2-06/script.json) | 01:05 | 一百二十八位加法和四个三十二位加法 | x86 PADDD · 元素宽度推导 |
| [06](../videos/unit2-06/script.json) | 02:11 | 在 CPU 的目标文件里找四个加号 | vec.c、vec.txt · GCC |
| [06](../videos/unit2-06/script.json) | 03:18 | 寄存器里有三十二个数，就要有三十二个加法器吗？ | ETH Lec29a PDF 89 |
| [06](../videos/unit2-06/script.json) | 04:22 | 程序里只写一个下标，硬件从哪里找到另外三十一个？ | sum.sass 00b0 |
| [06](../videos/unit2-06/script.json) | 05:34 | 第二行从几号位置开始？ | coords.sass、observed.txt 8–11 |
| [06](../videos/unit2-06/script.json) | 06:43 | 一条线程能直接拿到邻居的临时值吗？ | CUDA Warp Shuffle Functions |
| [06](../videos/unit2-06/script.json) | 07:54 | 三十二个数，经过五次交换以后 | exchange.sass、probe.cu |
| [06](../videos/unit2-06/script.json) | 09:05 | 有三十二份状态，为什么加法还会等？ | sum.sass 0080–00c0 |
| [07](../videos/unit2-07/script.json) | 00:00 | 从一条等数据的加法开始 | CUDA §8.2.3 |
| [07](../videos/unit2-07/script.json) | 01:06 | 四十八束，是怎样算出来的？ | build.txt、observed.txt |
| [07](../videos/unit2-07/script.json) | 02:18 | 把块缩小，反而只剩一半？ | observed.txt · 32/48/64 |
| [07](../videos/unit2-07/script.json) | 03:24 | 一块多要一份临时存储，谁得让位置？ | Ada Tuning Guide §1.4.1 · API |
| [07](../videos/unit2-07/script.json) | 04:39 | 四拍的间隔，几份独立工作能填上？ | 四拍单出口示意 |
| [07](../videos/unit2-07/script.json) | 05:47 | 寄存器里明明有数，怎样知道它过期了？ | VX_scoreboard_table.sv 79、110、133–138、219–220 |
| [07](../videos/unit2-07/script.json) | 06:58 | 两份工作都准备好了，为什么这一拍一条也没发？ | VX_scoreboard.sv 172、224、232 |
| [07](../videos/unit2-07/script.json) | 08:08 | 一直有工作，执行端为什么还会堵住？ | VX_scoreboard_table.sv 271 · 四格示意 |
| [07](../videos/unit2-07/script.json) | 09:19 | 一张执行记录，应该先数什么？ | 八拍推演 |
| [08](../videos/unit2-08/script.json) | 00:00 | 同一束里，有人加二十，有人乘三 | choose · 线程编号 |
| [08](../videos/unit2-08/script.json) | 01:09 | 怎样知道三十二个人分别选了哪边？ | observed.txt · vote |
| [08](../videos/unit2-08/script.json) | 02:19 | 同样是三十二人选加法，工作量会相同吗？ | 三条和五条的分支模型 |
| [08](../videos/unit2-08/script.json) | 03:25 | 写了条件，机器指令里却找不到对应的跳转 | choose.sass 0120–0140 |
| [08](../videos/unit2-08/script.json) | 04:33 | 谁还在执行，和谁满足条件是一回事吗？ | 八位成员示意 |
| [08](../videos/unit2-08/script.json) | 05:39 | 重汇聚栈到底存了什么？ | VX_split_join.sv 60–70 · VX_ipdom_stack.sv 65–68、109–114 |
| [08](../videos/unit2-08/script.json) | 06:49 | 一束线程为什么需要分别记住执行进度？ | Volta 图 21、23 |
| [08](../videos/unit2-08/script.json) | 08:02 | 交换相邻两个数，需要等在哪一行？ | CUDA Synchronization Functions |
| [08](../videos/unit2-08/script.json) | 09:07 | 调整数据顺序，能把分歧消掉吗？ | 重排成本推导 |
| [09](../videos/unit2-09/script.json) | 00:00 | 一条加法到底要读多少数据？ | sum.sass · 逻辑流量 |
| [09](../videos/unit2-09/script.json) | 01:07 | 每个人都有二号寄存器，名字为什么不会撞？ | 逻辑寄存器表 |
| [09](../videos/unit2-09/script.json) | 02:12 | 六万五千五百三十六个单位，分布在哪里？ | Ada 图 5 · 设备属性 |
| [09](../videos/unit2-09/script.json) | 03:29 | 同一片存储要同时读两个位置，怎样接线？ | 四存储体教学模型 |
| [09](../videos/unit2-09/script.json) | 04:35 | 读开源代码，寄存器编号从哪里切开？ | VX_opc_gpr_bank.sv 25–26、73–97 |
| [09](../videos/unit2-09/script.json) | 05:50 | 两份请求只拿到一份，下一拍重读哪一个？ | VX_opc_unit.sv 93、96、187–193 |
| [09](../videos/unit2-09/script.json) | 07:00 | 让仿真器在中间插入一拍暂停 | banks.sv、banks.txt |
| [09](../videos/unit2-09/script.json) | 08:15 | 凑齐两个数以后，谁来接手？ | Ada 图 5 |
| [09](../videos/unit2-09/script.json) | 09:24 | 五十七写进了寄存器，数组里就有了吗？ | sum.sass、observed.txt |
