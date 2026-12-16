// Single source of truth for EP01 ("为什么会有 GPU？") cover, source wall, and 16-node mind map.
import type {CoverSpec,SourceCardSpec} from './cover';
import type {MindMapSpec} from './mindmap';

export const EP01_COVER:CoverSpec={
 ep:1,
 unitLabel:'从零看懂 GPU 体系结构   ·   第一单元',
 question:'为什么会有 GPU？',
 subtitle:'同样花硅片与晶体管预算，计算机里已经有了 CPU，为什么还要再造一颗 GPU？',
 methodLine:'本集结构：真实资料封面  →  16 节点思维导图  →  原资料精读与第一性原理直觉拆解',
};

export const EP01_SOURCES:SourceCardSpec[]=[
 {
  num:'01',
  key:'cover_cuda',
  title:'CUDA C++ 编程指南',
  subtitle:'CUDA C++ Programming Guide',
  edition:'NVIDIA 官方手册 · Release 13.4',
  role:'晶体管分配、线程层级、驻留与发射',
  accent:'#175882',
 },
 {
  num:'02',
  key:'cover_hill',
  title:'多核时代的阿姆达尔定律',
  subtitle:"Amdahl's Law in the Multicore Era",
  edition:'Hill & Marty · IEEE Computer 2008',
  role:'等面积大小核模型、√r 律与 8/9 交点',
  accent:'#b65532',
 },
 {
  num:'03',
  key:'cover_eth',
  title:'ETH Zürich GPU 架构讲义',
  subtitle:'Digital Design & Computer Arch. Lec 20b',
  edition:'Prof. Onur Mutlu / Dr. Juan Gómez Luna',
  role:'CPU vs GPU 哲学、FGMT 环与异构结构',
  accent:'#14705e',
 },
 {
  num:'04',
  key:'rtl_vortex',
  title:'开源 RISC-V SIMT 硬件源码',
  subtitle:'Vortex GPGPU RTL (eec98f07)',
  edition:'VX_scoreboard_table.sv / VX_scoreboard.sv',
  role:'记分牌位图、仲裁锁定与 issue_fire 握手',
  accent:'#a86e18',
  codePreview:[
   'hw/rtl/core/VX_scoreboard_table.sv',
   '  inuse_regs_n |= stg_rd_mask;',
   '  wb_inuse_regs &= ~wb_rd_mask;',
   'hw/rtl/core/VX_scoreboard.sv',
   '  arb_valid_in[w] = valid && ready;',
   '  issue_fire = valid_out && ready_out;',
  ],
 },
];

export const EP01_MINDMAP:MindMapSpec={
 ep:1,
 rootLines:['为什么会有','GPU？'],
 subtitle:'5 主干 · 16 节点 · 零跳跃推导',
 branches:[
  {
   num:'一',
   title:'工作的两种形态',
   color:'#175882',
   tint:'#eaf2f7',
   nodes:[
    {id:'n01_serial_circuit',num:'01',title:'总和存在哪儿，下一步为什么要等？',sourceTag:'数字时序电路 · 寄存器/MUX/使能',intuitionHint:'10 项累加与时钟沿保持机制',contraHint:'10 步必须首尾相接，能否改写算法打断？'},
    {id:'n02_tree_rounding',num:'02',title:'只要最后的和，能省掉几轮等待？',sourceTag:'IEEE-754 binary32 舍入规范',intuitionHint:'4 层归约树与 (2²⁴+1)−2²⁴ 精度丢失',contraHint:'归约受精度限制，有没有天然独立的并行任务？'},
    {id:'n03_data_parallel',num:'03',title:'独立数据并行与阵列排程',sourceTag:'CUDA Guide §3.1 并行任务定义',intuitionHint:'10 项向量相加与 4 加法器尾波空闲',contraHint:'同一批工作，该做单核极快还是多核并行？'},
   ],
  },
  {
   num:'二',
   title:'CPU 与 GPU 的设计分化',
   color:'#b65532',
   tint:'#f9eee9',
   nodes:[
    {id:'n04_latency_throughput',num:'04',title:'延迟导向 vs 吞吐导向',sourceTag:'CUDA Guide §3.1 · Fig. 1 原图',intuitionHint:'甲乙两机对比：等 1 个答案 vs 等一批',contraHint:'单单元内部能不能把等待拆段重叠？'},
    {id:'n05_pipeline',num:'05',title:'流水线：吞吐上升与单份延迟不变',sourceTag:'计算机体系结构 · 流水线级间寄存',intuitionHint:'4 段流水线：首份等 4 拍、后续每拍 1 份',contraHint:'芯片面积有限，到底做大核还是小核？'},
    {id:'n06_area_budget',num:'06',title:'等面积硅片预算：16 小核 vs 4 大核',sourceTag:'Hill & Marty 2008 · 刊页 34-35 Fig. 1',intuitionHint:'16 BCE 下 80% 与 96% 并行占比算账',contraHint:'胜负为什么会翻转？精确临界点在哪？'},
    {id:'n07_crossover_dynamic',num:'07',title:'8/9 临界切换点与动态大核代价',sourceTag:'Hill & Marty 2008 · 对称/动态多核曲线',intuitionHint:'交点 f=8/9 与动态组合 7.14 ms 代价上限',contraHint:'串行依赖深时，大核把面积花在了什么电路上？'},
    {id:'n08_cpu_cache_ooo',num:'08',title:'CPU 为何把面积花在缓存与乱序',sourceTag:'CUDA Guide Fig. 1 + ETH Lec20b p.22',intuitionHint:'指针追逐与分支预测如何压缩单线程等待',contraHint:'GPU 砍掉大缓存换算力，几千任务怎么组织？'},
   ],
  },
  {
   num:'三',
   title:'GPU 的并行组织结构',
   color:'#14705e',
   tint:'#eaf5f1',
   nodes:[
    {id:'n09_spmd_threads',num:'09',title:'SPMD 线程映射：一份代码多份编号',sourceTag:'ETH Lec20b p.25 + CUDA Guide §3.3',intuitionHint:'同一份加法代码按编号 i 取数，非独占核',contraHint:'算完各自总分后，块内要交换数据怎么办？'},
    {id:'n10_block_sync',num:'10',title:'块内共享存储与栅栏同步',sourceTag:'CUDA Guide §3.3 / §5.2 块内协作',intuitionHint:'共享内存汇总最高分与 __syncthreads() 屏障',contraHint:'1000 个班不能共用一片共享内存怎么办？'},
    {id:'n11_grid_twopass',num:'11',title:'跨块隔离与两阶段全局归约',sourceTag:'CUDA Guide §3.3 可扩展块独立性',intuitionHint:'跨块隔离原因与两趟全局归约流程',contraHint:'上千线程跑相同指令，控制电路太费面积怎么办？'},
    {id:'n12_warp_alignment',num:'12',title:'Warp 32 路打包与块尺寸对齐损耗',sourceTag:'ETH Lec20b p.14 + CUDA Best Practices',intuitionHint:'32 线程共享译码；96 人按 32 vs 48 分块的损耗',contraHint:'砍掉大缓存后读内存要等几百拍，核心卡死怎么办？'},
   ],
  },
  {
   num:'四',
   title:'隐藏访存延迟的硬件机制',
   color:'#a86e18',
   tint:'#fbf4e4',
   nodes:[
    {id:'n13_fgmt_hiding',num:'13',title:'延迟、带宽与细粒度多线程延迟隐藏',sourceTag:'ETH Lec20b p.14 Aamodt FGMT 环图',intuitionHint:'响应延迟 vs 总带宽；多组 Warp 插空发射',contraHint:'多组常驻片上时，如何防旧数据被提前算错？'},
    {id:'n14_scoreboard',num:'14',title:'驻留、就绪与记分牌依赖检查',sourceTag:'CUDA Guide §8.2.3 + Vortex VX_scoreboard_table.sv',intuitionHint:'inuse_regs 目的位标忙与写回清零电路',contraHint:'操作数齐了，这一拍就一定能发射出去吗？'},
    {id:'n15_arbitration_ilp',num:'15',title:'仲裁反压握手与线程内指令级并行',sourceTag:'Vortex VX_scoreboard.sv + CUDA Guide §8.2.3',intuitionHint:'issue_fire 握手仲裁 + 线程内 ILP 独立指令',contraHint:'空档填满之后，堆更多算术单元能无限加速吗？'},
   ],
  },
  {
   num:'五',
   title:'物理上限与异构收口',
   color:'#3c4a6b',
   tint:'#eef0f6',
   nodes:[
    {id:'n16_limits_hetero',num:'16',title:'12B/Op 带宽墙、Amdahl 上限与异构分工',sourceTag:'CUDA Guide §3.1 + ETH Lec20b p.24 异构图',intuitionHint:'12B/Op 带宽封顶 + 20% 串行 5× 极限 → CPU+GPU 分工',contraHint:'GPU 是怎样从 3D 图形管线演化出这套结构的？→ 第 2 集'},
   ],
  },
 ],
};

export const EP01_NODE_IDS=EP01_MINDMAP.branches.flatMap(b=>b.nodes.map(n=>n.id));
