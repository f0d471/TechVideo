import {drawCaption} from '../caption';
import {problem,feedback} from './question';
import {c,init,ground,finish,rect,line,dot,arrow,text,center,tile,screen,label,halftone,headerWithStage,sourceFrame,ink,blue,clay,green,gold,gray,ivory} from './ink';
import {seq,smooth,sumTree,slots,state,type Scene} from './model';
import {sampleAt} from '../../unit1-03/model/sim';
import {solidCover,sourcesWall} from './cover';
import {drawMindMapOverview,drawMindMapFocus} from './mindmap';
import {EP01_COVER,EP01_SOURCES,EP01_MINDMAP,EP01_NODE_IDS} from './ep01map';
import type {VideoManifest} from '../../../src/core/timeline';

export type Ep01Archive={
 media:Record<string,string>;
 code:Record<string,string>;
 imgs?:Record<string,HTMLImageElement>;
};

export async function prepareEp01(ep01?:Ep01Archive){
 if(!ep01||ep01.imgs)return;
 const imgs:Record<string,HTMLImageElement>={};
 await Promise.all(Object.entries(ep01.media).map(async([k,src])=>{
  const img=new Image();
  img.src=src;
  await img.decode();
  imgs[k]=img;
 }));
 ep01.imgs=imgs;
}

function drawCodePlate(code:string,ranges:string,titleText:string,x:number,y:number,w:number,h:number,focusRe:RegExp,t:number){
 screen(x,y,w,h);
 text(titleText,x+28,y+34,20,gold,'left',w-56,700);
 line(x+28,y+56,x+w-28,y+56,'#ffffff24',1);
 const pairs=ranges.split(',').map(p=>p.split('-').map(Number));
 const lines=code.split('\n').flatMap(raw=>{
  const n=parseInt(raw);
  if(!Number.isFinite(n))return [];
  if(!pairs.some(([a,b=a])=>n>=a&&n<=b))return [];
  const clean=raw.slice(7).trim().replace(/\s+/g,' ');
  return clean?[{n:String(n),s:clean}]:[];
 });
 const top=y+78,avail=h-96;
 const spacing=Math.min(54,avail/Math.max(1,lines.length));
 const fsize=Math.min(25,Math.max(18,Math.floor(spacing*0.56)));
 lines.forEach(({n,s},i)=>{
  const cy=top+(i+.5)*spacing;
  const hot=focusRe.test(s);
  if(hot)rect(x+16,cy-spacing*.44,(w-32)*Math.max(.1,t),spacing*.88,'#f1ba5026');
  text(n,x+78,cy,19,'#9ab2bc','right');
  text(s,x+102,cy,fsize,hot?gold:ivory,'left',w-122,hot?700:500);
 });
}

function drawSpecCard(heading:string,formula:string,bullets:string[],citation:string,x:number,y:number,w:number,h:number,t:number){
 screen(x,y,w,h);
 text(heading,x+36,y+54,28,gold,'left',w-72,700);
 line(x+36,y+88,x+w-36,y+88,'#ffffff26',1.5);
 rect(x+36,y+118,(w-72)*Math.max(.2,t),108,'#ffffff12');
 rect(x+36,y+118,8,108,gold);
 text(formula,x+66,y+172,34,ivory,'left',w-116,700);
 bullets.forEach((b,i)=>{
  const by=y+284+i*86;
  rect(x+36,by-14,10,28,i===0?gold:'#67a6c2');
  text(b,x+64,by,25,'#dce7ec','left',w-96,500);
 });
 text(citation,x+36,y+h-34,19,'#9ab2bc','left',w-72,500);
}

function drawSourceNotes(heading:string,points:string[],citation:string,bound:string,t:number){
 const x=1186,w=636,y=244;
 text(heading,x,y,34,ink,'left',w,700);
 rect(x,y+34,w*Math.max(.18,t),4,clay);
 points.forEach((pt,i)=>{
  const py=y+98+i*126;
  rect(x,py-20,38,38,blue);
  center(String(i+1),x+19,py-1,21,ivory,32);
  // Wrap long Chinese line cleanly into 2 lines without dangling leading punctuation
  if(pt.length>21){
   let cut=Math.ceil(pt.length/2);
   const noLead=/^[，。；：、！？）】》.,;:)\s]/;
   // Prefer breaking right after punctuation near midpoint
   const punc=pt.search(/[，；：、]/);
   if(punc>=8&&punc<=pt.length-6&&Math.abs(punc+1-cut)<=5)cut=punc+1;
   while(cut<pt.length-3&&noLead.test(pt.slice(cut)))cut++;
   text(pt.slice(0,cut).trimEnd(),x+56,py-15,24,ink,'left',w-56,500);
   text(pt.slice(cut).trimStart(),x+56,py+20,24,ink,'left',w-56,500);
  }else{
   text(pt,x+56,py,25,ink,'left',w-56,500);
  }
 });
 // Citation & boundary footer
 rect(98,886,10,56,blue);
 text(citation,128,914,26,blue,'left',960,700);
 text(bound,1822,914,22,gray,'right',700,500);
}

function drawContradictionPanel(
 s:Scene,
 nodeIdx:number,
 resolved:string,
 contradiction:string,
 nextQuestion:string,
){
 const flat=EP01_MINDMAP.branches.flatMap(b=>b.nodes.map(n=>({b,n})));
 const cur=flat[nodeIdx];
 const nxt=flat[nodeIdx+1];
 const enter=smooth(s.t);

 headerWithStage(`节点 ${cur.n.num} · ${cur.n.title}`,1,'contradiction',`机制已清 → 暴露核心矛盾`);

 // Top resolved box (pine green)
 rect(98,236,1724,104,'#edf6f2');
 rect(98,236,10,104,green);
 c.strokeStyle='#14705e55';c.lineWidth=1.5;c.strokeRect(98,236,1724,104);
 rect(130,268,142,40,green);
 center('已讲清机制',201,288,20,ivory,130);
 text(resolved,296,288,28,ink,'left',1500,700);

 // Center Hero Contradiction Card (terracotta)
 c.save();
 c.shadowColor='#15293834';c.shadowOffsetY=14;c.shadowBlur=28;
 rect(98,382,1724,250,'#fffdf8');
 c.restore();
 rect(98,382,12,250,clay);
 c.strokeStyle=clay;c.lineWidth=3;c.strokeRect(98,382,1724,250);
 rect(136,416,136,42,clay);
 center('核心矛盾',204,437,22,ivory,124);
 text(contradiction,136,512,38,ink,'left',1646,700);
 text(nextQuestion,136,576,30,clay,'left',1646,700);

 // Down arrow to next Mind Map node
 arrow(960,646,960,712,clay,5);

 // Next node preview banner
 if(nxt){
  const nw=1724*Math.max(.35,enter);
  rect(98,726,nw,132,ink);
  rect(98,726,12,132,nxt.b.color);
  text(`下一站 · 思维导图节点 ${nxt.n.num}（主干${nxt.b.num}：${nxt.b.title}）`,138,766,22,gold,'left',1580,700);
  text(nxt.n.title,138,816,36,ivory,'left',1120,700);
  text(`原资料：${nxt.n.sourceTag}`,1792,816,22,'#b7cbd4','right',560,500);
 }else{
  rect(98,726,1724,132,ink);
  rect(98,726,12,132,gold);
  text('全集 16 个节点全部贯通',138,766,22,gold,'left',1200,700);
  text('串行部分看响应时间，独立工作看吞吐量，还要算上数据搬运时间',138,816,34,ivory,'left',1620,700);
 }
 label('从矛盾走向下一个概念',nxt?`即将切回思维导图 → 节点 ${nxt.n.num}`:'回到总导图完成全集复盘',clay);
}

function drawSourceBeat(s:Scene,nodeIdx:number,ep01:Ep01Archive){
 const imgs=ep01.imgs??{};
 const code=ep01.code??{};
 const flat=EP01_MINDMAP.branches.flatMap(b=>b.nodes.map(n=>({b,n})));
 const cur=flat[nodeIdx];
 const t=s.t;
 headerWithStage(`节点 ${cur.n.num} · ${cur.n.title}`,1,'source',cur.n.sourceTag);

 const x=98,y=232,w=1040,h=618;
 switch(nodeIdx){
  case 0: feedback(s);break;
  case 1: // n02
   drawSpecCard(
    'IEEE 754 binary32（单精度浮点数）规范',
    '1 bit 符号  +  8 bit 指数  +  23 bit 尾数（24 bit 有效精度）',
    [
     '在 [2²⁴, 2²⁵) 区间，相邻两个可表示浮点数的间距 ULP = 2',
     '精确和落在两数正中时，按「向最近偶数舍入」规则处理',
     '有限精度浮点加法不满足结合律：(a + b) + c ≠ a + (b + c)',
    ],
    'IEEE Std 754-2019 · Binary32 Floating-Point Arithmetic',
    x,y,w,h,t,
   );
   drawSourceNotes('原规范关键约束',[
    '32 位单精度浮点仅有 24 位有效精度，间距随数值变大',
    '到了 2²⁴ 附近，最小步长变成 2，+1 落在正中点被舍回偶数',
    '因此改写并行归约顺序时，浮点不能无条件等价于整数',
   ],'IEEE 754-2019 · binary32','标准浮点算术规则 · Math.fround 可复现',t);
   break;

  case 2: // n03
   if(imgs.cuda_p21)sourceFrame(imgs.cuda_p21,x,y,w,h,[0,0,1,1],[[0.03,0.44,0.94,0.22]],t);
   drawSourceNotes('CUDA 指南 §3.1 原文界定',[
    '高度并行计算把相同操作独立施加在大量数据元素上',
    '各元素之间不存在跨项数据依赖，可同时调度执行',
    '大量独立任务能利用并行算力，实际吞吐还取决于访存',
   ],'CUDA C++ Programming Guide 13.4 · §3.1 · PDF 21','NVIDIA 官方文档原文',t);
   break;

  case 3: // n04
   if(imgs.cuda_fig1)sourceFrame(imgs.cuda_fig1,x,y,w,h,[0,0,1,1],[[0.06,0.14,0.43,0.74],[0.51,0.14,0.44,0.74]],t);
   drawSourceNotes('CUDA 指南 §3.1 与 Fig. 1',[
    'CPU 目标：让单条操作序列以最低延迟尽快执行完',
    'GPU 目标：同时执行数千条并行线程，换取极高总吞吐',
    '资源分配示意：GPU 侧强调更多并行计算单元',
   ],'CUDA C++ Programming Guide 13.4 · Fig. 1 · PDF 22','NVIDIA 官方架构资源分配示意',t);
   break;

  case 4: // n05
   drawSpecCard(
    '指令/运算流水线（Pipelining）体系结构定义',
    'T_total = k + (N − 1) 拍   （k 级流水 · N 份独立任务）',
    [
     '将长组合逻辑切分为 k 个耗时均衡的阶段，级间插入流水寄存器',
     '单份任务穿过全段的端到端延迟仍为 k 拍，并未缩短',
     '填满流水线后，每拍稳定输出 1 份结果，吞吐提升至近 k 倍',
    ],
    'Hennessy & Patterson · Computer Architecture · Pipelining',
    x,y,w,h,t,
   );
   drawSourceNotes('原资料流水线规律',[
    '级间寄存器把前后阶段解耦，使多份任务同时驻留不同级',
    '第一份答案仍须等满 k 拍，单份延迟没有因此变短',
    '收益来自重叠执行：从第 k 拍起，稳态吞吐每拍出 1 个答案',
   ],'体系结构教材 · 流水线原理','理想无停顿 k 级等时模型',t);
   break;

  case 5: // n06
   if(imgs.hill_fig1)sourceFrame(imgs.hill_fig1,x,y,w,h,[0,0,1,1],[[0.07,0.08,0.58,0.62]],t);
   drawSourceNotes('Hill & Marty (2008) 刊页 34-35',[
    '把 1 个基准小核面积记作 1 BCE，总硅片预算固定为 n = 16 BCE',
    '图 1(a) 排 16 个 1-BCE 小核；图 1(b) 排 4 个 4-BCE 大核',
    '采用波拉克经验律 perf(r) = √r：4 倍面积只换 2 倍单核速度',
   ],'Hill & Marty · IEEE Computer 2008 · Fig. 1 · 刊页 35','等面积解析模型 · 忽略互连与功耗差异',t);
   break;

  case 6: // n07
   if(imgs.hill_curves)sourceFrame(imgs.hill_curves,x,y,w,h,[0,0,1,1],[[0.02,0.03,0.47,0.32],[0.02,0.66,0.47,0.32]],t);
   drawSourceNotes('对称、非对称与动态多核曲线',[
    '论文分别推导了对称多核、固定大小核（非对称）与动态多核公式',
    '曲线清晰显示：并行比例越高，小核阵列的加速比优势越陡峭',
    '动态多核理论上界最高，但需要硬件在串行/并行间动态重组',
   ],'Hill & Marty · IEEE Computer 2008 · 刊页 35 曲线组','n=16 BCE 理想均分解析公式',t);
   break;

  case 7: // n08
   if(imgs.eth_cpugpu)sourceFrame(imgs.eth_cpugpu,x,y,w,h,[0,0,1,1],[[0.12,0.38,0.36,0.46]],t);
   drawSourceNotes('ETH 讲义 p.22 · 设计哲学对照',[
    'CPU：少数几个复杂乱序执行（Out-of-Order）核心',
    'GPU：大量顺序执行、细粒度多线程（In-Order FGMT）核心',
    '左侧 CPU 芯片里，Control 与大容量 Cache 占据了绝大部分面积',
   ],'ETH Zürich Lec 20b · Slide 22（Hwu & Kirk）','官方课程架构对比图',t);
   break;

  case 8: // n09
   if(imgs.eth_spmd)sourceFrame(imgs.eth_spmd,x,y,w,h,[0,0,1,1],[[0.04,0.16,0.92,0.42]],t);
   drawSourceNotes('ETH 讲义 p.25 · SPMD 编程模型',[
    'SPMD：单程序多数据（Single Procedure, Multiple Data）',
    '一份源代码由成千上万个线程实例并发执行，各自持独立编号',
    '这是编程组织模型，线程编号并不一对一绑定固定物理核',
   ],'ETH Zürich Lec 20b · Slide 25 + CUDA Guide §3.3','编程模型抽象 · 非物理硬件拓扑',t);
   break;

  case 9: // n10
   if(imgs.cuda_s33)sourceFrame(imgs.cuda_s33,x,y,w,h,[0,0,1,1],[[0.04,0.52,0.92,0.30]],t);
   drawSourceNotes('CUDA 指南 §3.3 三大核心抽象',[
    '第一：层次化的线程组（Thread Blocks & Grid）',
    '第二：块内成员共享的片上高速存储（Shared Memories）',
    '第三：协调块内读写次序的栅栏同步（Barrier Synchronization）',
   ],'CUDA C++ Programming Guide 13.4 · §3.3 · PDF 22','NVIDIA 官方编程模型契约',t);
   break;

  case 10: // n11
   if(imgs.cuda_p24)sourceFrame(imgs.cuda_p24,x,y,w,h,[0,0,1,1],[[0.04,0.28,0.92,0.54]],t);
   drawSourceNotes('CUDA 指南 §3.3 · 自动可扩展性',[
    '每个线程块必须能够以任意顺序、并发或串行调度到任意 SM',
    '硬件不保证两个不同线程块同时驻留，也不提供跨块共享内存',
    '正是块间独立性，让同一份程序可在不同核数 GPU 上自动扩展',
   ],'CUDA C++ Programming Guide 13.4 · §3.3 · PDF 24','NVIDIA 官方可扩展性契约',t);
   break;

  case 11: // n12
   if(imgs.eth_fgmt)sourceFrame(imgs.eth_fgmt,x,y,w,h,[0,0,1,1],[[0.03,0.14,0.47,0.22]],t);
   drawSourceNotes('ETH 讲义 p.14 · Warp 定义',[
    'Warp（线程束）：执行同一条指令、处理不同数据的一组线程',
    'NVIDIA 硬件固定以 32 个连续线程打成一束，共享取指与译码',
    '线程束分配严格局限在单个线程块内部，空位绝不跨块拼凑',
   ],'ETH Zürich Lec 20b · Slide 14 + CUDA Best Practices','硬件 SIMT 分组规范（32 threads/warp）',t);
   break;

  case 12: // n13
   if(imgs.eth_fgmt)sourceFrame(imgs.eth_fgmt,x,y,w,h,[0,0,1,1],[[0.51,0.21,0.46,0.68]],t);
   drawSourceNotes('Tor Aamodt 经典 FGMT 流水线环',[
    '所有常驻线程束的寄存器值直接留在片上大寄存器堆（RF）中',
    '某束访存未命中转入右侧等待队列时，不阻塞其他就绪线程束',
    '调度器下一拍从上方就绪队列直接挑另一束进流水线，零切现场',
   ],'ETH Zürich Lec 20b · Slide 14（Slide credit: Tor Aamodt）','FGMT 微架构原理环图',t);
   break;

  case 13: // n14
   drawCodePlate(
    code.sb_table??'',
    '76-79,105-111,133-140,303-310',
    'Vortex RTL · hw/rtl/core/VX_scoreboard_table.sv',
    x,y,w,h,
    /inuse_regs|wb_inuse_regs|writeback_fire/,
    t,
   );
   drawSourceNotes('CUDA §8.2.3 + Vortex 记分牌源码',[
    'CUDA 指南 PDF 162 明确区分：驻留 ≠ 就绪，就绪需操作数齐备',
    'L133-140：指令发射且有写回时，在 inuse_regs 把目的寄存器置 1',
    'L79 & L108-111：仅当写回有效且最后一块到达，才清除该忙位',
   ],'CUDA Guide §8.2.3 · PDF 162 + Vortex eec98f07','开源 RISC-V SIMT 实现 · 非 NVIDIA 内部 RTL',t);
   break;

  case 14: // n15
   drawCodePlate(
    code.sb_arb??'',
    '168-172,223-232',
    'Vortex RTL · hw/rtl/core/VX_scoreboard.sv',
    x,y,w,h,
    /arb_valid_in|arb_ready_in|issue_fire/,
    t,
   );
   drawSourceNotes('Vortex 仲裁握手 + CUDA ILP',[
    'L169-172：候选线程束需同时满足有效、操作数就绪、无锁与非让出',
    'L224 & L232：仲裁选中且下游 ready_out 为 1，才产生 issue_fire',
    'CUDA §8.2.3 同时指出：同一线程内独立指令（ILP）也能填补空档',
   ],'Vortex VX_scoreboard.sv + CUDA Guide §8.2.3','接口握手逻辑 · 开源参考实现',t);
   break;

  case 15: // n16
   if(imgs.eth_hetero)sourceFrame(imgs.eth_hetero,x,y,w,h,[0,0,1,1],[[0.04,0.34,0.92,0.54]],t);
   drawSourceNotes('CUDA §3.1 结语 + ETH p.24 异构流',[
    '真实程序同时包含串行控制段与大规模数据并行段',
    '串行与轻并行代码留在主机 CPU，高并行 Kernel 下发给 GPU',
    '系统级最优解是 CPU 与 GPU 异构协作，而非单一方取代另一方',
   ],'ETH Zürich Lec 20b · Slide 24（Hwu & Kirk）+ CUDA Guide §3.1','异构程序标准执行结构',t);
   break;
 }
}

function drawIntuitionBeat(s:Scene,nodeIdx:number,subStep:number){
 const flat=EP01_MINDMAP.branches.flatMap(b=>b.nodes.map(n=>({b,n})));
 const cur=flat[nodeIdx];
 const t=s.t;
 headerWithStage(`节点 ${cur.n.num} · ${cur.n.title}`,1,'intuition',cur.n.intuitionHint);

 switch(nodeIdx){
  case 1: { // n02: integer reduction tree (subStep 0) -> IEEE-754 rounding loss (subStep 1)
   if(subStep===0){
    const rows=sumTree(seq(10).map(i=>10+i));
    const pos=(r:number,i:number)=>[960+(i-(rows[r].length-1)/2)*Math.min(166*2**r,1480/Math.max(1,rows[r].length-1)),280+r*134] as const;
    const stage=Math.min(4,Math.floor(t*5));
    rows.forEach((row,r)=>row.forEach((v,i)=>{
     const [x,y]=pos(r,i),hot=r<=stage;
     if(r>0)for(const j of [2*i,2*i+1])if(rows[r-1][j]!==undefined){
      const [X,Y]=pos(r-1,j);line(X,Y+34,x,y-35,hot?blue:'#b5bab6',hot?3:1.2);
     }
     tile(x,y,116,64,hot?v:'',r===stage?gold:r===4?green:blue,hot,32);
    }));
    label('整数树形归约 · 4 层算出 145','10 → 5 → 3 → 2 → 1（步数由 10 拍压缩到 4 拍）',green);
   }else{
    // IEEE-754 number line at 2^24
    const y=420;
    line(160,y,1760,y,ink,4);
    const pts=[{x:320,lbl:'2²⁴ = 16,777,216',sub:'偶数尾数（可表示）',col:blue},{x:960,lbl:'2²⁴ + 1（精确和）',sub:'落在正中点 · 不可表示',col:clay},{x:1600,lbl:'2²⁴ + 2 = 16,777,218',sub:'下一可表示浮点（ULP = 2）',col:blue}];
    pts.forEach((pt,i)=>{
     line(pt.x,y-22,pt.x,y+22,pt.col,4);
     dot(pt.x,y,i===1?12:10,pt.col);
     center(pt.lbl,pt.x,y-58,30,pt.col);
     center(pt.sub,pt.x,y+52,23,gray);
    });
    // Round-to-even arrow back to 2^24
    c.beginPath();c.moveTo(960,y-106);c.quadraticCurveTo(640,y-196,340,y-106);
    c.strokeStyle=clay;c.lineWidth=5;c.stroke();
    center('向最近偶数舍入 → 吃掉 +1',650,y-168,28,clay);

    // Two bracket comparisons
    rect(140,584,780,210,'#fffdf8');rect(140,584,10,210,clay);
    text('原顺序：( 2²⁴ + 1 ) − 2²⁴',176,634,32,clay,'left',720,700);
    text('= 2²⁴ − 2²⁴  =  0   （精度丢失！）',176,714,34,ink,'left',720,700);

    rect(1000,584,780,210,'#edf6f2');rect(1000,584,10,210,green);
    text('换括号：( 2²⁴ − 2²⁴ ) + 1',1036,634,32,green,'left',720,700);
    text('= 0 + 1  =  1   （结果改变）',1036,714,34,ink,'left',720,700);
    label('单精度浮点不满足结合律','并行重排括号会直接改变浮点数值结果',clay);
   }
   break;
  }

  case 2: { // n03: 10 independent columns (subStep 0) -> 4 adders x 3 cycles schedule (subStep 1)
   if(subStep===0){
    const step=150,x=(i:number)=>1010+(i-4.5)*step;
    for(const r of seq(3)){
     const y=346+166*r;
     text(['A','B','C'][r],112,y,52,[blue,blue,green][r]);
     for(const i of seq(10)){
      const v=sampleAt(i),u=x(i),hit=i===9;
      if(r===0)center(i,u,248,26,hit?clay:gray);
      if(r!==2)line(u,y+46,u,y+120,hit?clay:'#929c9c',hit?4:1.4);
      tile(u,y,step-14,88,[v.a,v.b,v.c][r],hit?gold:r===2?green:blue,r!==2||i<Math.ceil(t*10),38);
     }
    }
    center('第 10 列：19 + 38 = 57（无需等待前 9 列）',960,818,42,ink);
    label('完全独立的数据并行','输入只读 · 输出互不重叠 · 10 项可同时启动',green);
   }else{
    // 4 adders x 3 cycles clean 2D matrix
    const gx=360,gy=300,cw=410,ch=122,gapX=36,gapY=20;
    for(let cIdx=0;cIdx<3;cIdx++)center(`第 ${cIdx+1} 拍`,gx+cIdx*(cw+gapX)+cw/2,gy-36,30,ink);
    for(let aIdx=0;aIdx<4;aIdx++)text(`加法器 ${aIdx}`,156,gy+aIdx*(ch+gapY)+ch/2,28,gray,'left',180,700);
    for(const sl of slots(10,4)){
     const bx=gx+sl.time*(cw+gapX),by=gy+sl.core*(ch+gapY);
     const idx=sl.time*4+sl.core;
     const lit=sl.valid&&(sl.time<Math.ceil(t*3));
     if(sl.valid){
      tile(bx+cw/2,by+ch/2,cw-10,ch-10,`C[${idx}] = A[${idx}] + B[${idx}]`,lit?(sl.time===2?gold:blue):'#ced0c9',lit,28);
     }else{
      halftone(bx+5,by+5,cw-10,ch-10);
      c.strokeStyle=clay;c.lineWidth=2.5;c.setLineDash([8,6]);c.strokeRect(bx+5,by+5,cw-10,ch-10);c.setLineDash([]);
      center('尾波空闲',bx+cw/2,by+ch/2,28,clay);
     }
    }
    label('4 个加法器排程 10 项任务','10 项工作 ÷ 12 个算力槽位 ≈ 83.3%（第 3 拍空 2 格）',blue);
   }
   break;
  }

  case 3: { // n04: Latency (1 task) vs Throughput (10 tasks)
   const n=subStep===0?1:Math.max(1,Math.ceil(t*10));
   for(const row of seq(2)){
    const y=354+row*226,w=row?4:1,d=row?2:1;
    text(row?'乙机 · 4 慢单元（单次 2t）':'甲机 · 1 快单元（单次 1t）',108,y-76,31,row?green:blue,'left',640,700);
    for(const i of seq(n))tile(310+(Math.floor(i/w)+.5)*136*d,y+(i%w)*58,136*d-10,50,i+1,row?green:blue,true,24);
    text(`${Math.ceil(n/w)*d} t`,1816,y+12,42,row&&subStep===1?green:!row&&subStep===0?blue:ink,'right');
   }
   label(subStep===0?'单任务比拼：响应延迟（Latency）':'批量任务比拼：总吞吐（Throughput）',subStep===0?'甲机 1 t 胜出（乙机 2 t）':'10 项任务：乙机 6 t 反超甲机 10 t（稳态吞吐 2×）',subStep===0?blue:green);
   break;
  }

  case 4: { // n05: 4-stage pipeline (subStep 0: 1 item = 4t; subStep 1: steady wave 1/cycle)
   const tasks=subStep===0?1:6;
   const maxCol=subStep===0?Math.min(4,Math.ceil(t*4)):Math.min(9,4+Math.ceil(t*5));
   const sx=280,sy=300,cw=164,ch=126;
   for(let col=0;col<9;col++)center(`T${col+1}`,sx+col*cw+cw/2,sy-36,26,col<maxCol?ink:gray);
   for(let st=0;st<4;st++)text(`第 ${st+1} 段`,112,sy+st*ch+ch/2,28,blue,'left',140,700);
   for(let st=0;st<4;st++){
    line(sx,sy+st*ch+ch,sx+9*cw,sy+st*ch+ch,'#15293818',1);
   }
   for(let item=0;item<tasks;item++){
    for(let st=0;st<4;st++){
     const col=item+st;
     if(col>=9||col>=maxCol)continue;
     const bx=sx+col*cw+cw/2,by=sy+st*ch+ch/2;
     const colFill=item===0?gold:st===3?green:blue;
     tile(bx,by,cw-14,ch-18,`任务 ${item+1}`,colFill,true,24);
    }
   }
   label(subStep===0?'单份任务穿过 4 段：延迟仍是 4 拍':'填满流水线后：每拍稳定交出 1 个答案',subStep===0?'级间寄存器锁存中间值，首份输出在 T4 结束':'20 份独立任务只需 4 + 19 = 23 拍（无需 80 拍）',green);
   break;
  }

  case 5: { // n06: Hill & Marty 16 BCE math at 80% vs 96%
   const is96=subStep===1;
   const f=is96?0.96:0.80,sPart=1-f;
   const tSmall=sPart+f/16;
   const tBig=sPart/2+f/8;

   // Left: 16 small cores vs 4 big cores equal-area visual
   rect(112,268,360,360,'#fffdf8');c.strokeStyle=ink;c.lineWidth=2.5;c.strokeRect(112,268,360,360);
   for(let r=0;r<4;r++)for(let col=0;col<4;col++)tile(112+45+col*90,268+45+r*90,78,78,'1',blue,true,24);
   center('16 小核（16 × 1 BCE）',292,668,26,blue);

   rect(526,268,360,360,'#fffdf8');c.strokeStyle=ink;c.lineWidth=2.5;c.strokeRect(526,268,360,360);
   for(let r=0;r<2;r++)for(let col=0;col<2;col++)tile(526+90+col*180,268+90+r*180,164,164,'4 BCE\n√4=2×',clay,true,28);
   center('4 大核（4 × 4 BCE · 总算力 8）',706,668,26,clay);

   // Right: exact arithmetic breakdown
   const rx=960,rw=850;
   text(is96?'并行比例 f = 96%（串行仅 4%）':'并行比例 f = 80%（串行占 20%）',rx,292,38,ink,'left',rw,700);
   rect(rx,328,rw*Math.max(.2,t),4,is96?green:clay);

   const rows=[
    {name:'16 小核',eq:is96?'0.04 + 0.96 / 16 = 0.10 s':'0.20 + 0.80 / 16 = 0.25 s',val:tSmall,col:blue,win:tSmall<tBig},
    {name:'4 大核',eq:is96?'0.04 / 2 + 0.96 / 8 = 0.14 s':'0.20 / 2 + 0.80 / 8 = 0.20 s',val:tBig,col:clay,win:tBig<tSmall},
   ];
   rows.forEach((rwItem,i)=>{
    const ry=414+i*186;
    text(rwItem.name,rx,ry,32,rwItem.col,'left',180,700);
    text(rwItem.eq,rx+180,ry,32,ink,'left',660,700);
    const barW=620*(rwItem.val/0.28)*Math.max(.15,t);
    rect(rx,ry+38,barW,44,rwItem.col);
    if(rwItem.win){
     rect(rx+barW+16,ry+42,106,36,green);
     center('更快',rx+barW+69,ry+60,21,ivory,90);
    }
   });
   label(is96?'96% 并行：16 小核 0.10 s 反超大核 0.14 s':'80% 并行：4 大核 0.20 s 击败小核 0.25 s','总面积严格相等（16 BCE）· 只改软件并行比例即反转胜负',is96?green:clay);
   break;
  }

  case 6: { // n07: 8/9 crossover curve (subStep 0) -> dynamic multicore 7.14 ms cost ceiling (subStep 1)
   if(subStep===0){
    const gx=220,gy=270,gw=1460,gh=510;
    rect(gx,gy,gw,gh,'#fffdf8');c.strokeStyle='#15293830';c.lineWidth=1.5;c.strokeRect(gx,gy,gw,gh);
    // Axes
    line(gx,gy+gh,gx+gw,gy+gh,ink,3);line(gx,gy,gx,gy+gh,ink,3);
    const px=(f:number)=>gx+f*gw;
    const py=(val:number)=>gy+gh-(val/1.05)*gh;
    for(const f of [0,0.2,0.4,0.6,0.8,8/9,1]){
     const x=px(f);
     line(x,gy,x,gy+gh,f===8/9?clay:'#15293814',f===8/9?2.5:1,f===8/9?[8,6]:[]);
     center(f===8/9?'8/9 ≈ 88.9%':`${Math.round(f*100)}%`,x,gy+gh+30,f===8/9?25:21,f===8/9?clay:gray);
    }
    for(const v of [0,0.25,0.5,0.75,1.0]){
     const y=py(v);
     line(gx,y,gx+gw,y,'#15293814',1);
     text(v.toFixed(2)+' s',gx-16,y,21,gray,'right');
    }
    // 16 small: (1-f) + f/16
    line(px(0),py(1),px(t),py((1-t)+t/16),blue,5);
    // 4 big: (1-f)/2 + f/8
    line(px(0),py(0.5),px(t),py((1-t)/2+t/8),clay,5);
    text('16 小核：(1−f) + f/16',px(0.18),py(0.87),28,blue,'left',420,700);
    text('4 大核：(1−f)/2 + f/8',px(0.18),py(0.50),28,clay,'left',420,700);
    if(t>0.85){
     const ix=px(8/9),iy=py((1-8/9)+(8/9)/16);
     dot(ix,iy,12,gold);dot(ix,iy,6,clay);
     rect(ix-280,iy-110,264,76,ink);rect(ix-280,iy-110,7,76,gold);
     text('精确交点 f = 8/9',ix-258,iy-84,23,gold,'left',230,700);
     text('耗时同为 1/6 ≈ 0.167 s',ix-258,iy-52,19,ivory,'left',230,500);
    }
    label('等面积临界切换点 f = 8/9 ≈ 88.9%','f < 8/9 选大核 · f > 8/9 选小核阵列（GPU 路线）',clay);
   }else{
    // Dynamic multicore vs fixed asymmetric 1+12 at f=80%
    const rows=[
     {name:'固定非对称（1 大核 + 12 小核）',eq:'0.20/2 + 0.80/14 = 0.15714 s',ms:157.14,col:blue},
     {name:'理想动态多核（串行合大核、并行拆 16 小核）',eq:'0.20/2 + 0.80/16 = 0.15000 s',ms:150.00,col:green},
     {name:'动态重组允许的最大额外开销上限',eq:'157.14 − 150.00 = 7.14 ms',ms:7.14,col:clay},
    ];
    rows.forEach((r,i)=>{
     const y=290+i*186;
     text(r.name,126,y,30,ink,'left',920,700);
     text(r.eq,1800,y,30,r.col,'right',760,700);
     const bw=(r.ms/165)*1580*Math.max(.15,t);
     rect(126,y+36,Math.max(24,bw),48,r.col);
    });
    label('动态大核的切换成本上限：7.14 ms','硬件动态重组、状态迁移与功耗开销超过 7.14 ms 即输给固定异构',clay);
   }
   break;
  }

  case 7: { // n08: Pointer chasing + CPU area spend (ZERO fake 3D chip!)
   // Top: Pointer chasing serial memory chain
   text('真实串行程序的痛点：指针追逐与密集分支（下一个地址依赖当前读取结果）',112,262,28,clay,'left',1680,700);
   const nodes=['ptr','*ptr','**ptr','if (cond)','next_ptr'];
   nodes.forEach((nd,i)=>{
    const x=230+i*355,y=366;
    if(i<nodes.length-1)arrow(x+110,y,x+238,y,clay,4);
    tile(x,y,216,86,nd,i===3?gold:ink,true,28);
    if(i<nodes.length-1)center('等内存返回',x+174,y-36,20,clay);
   });
   // Bottom: 3 CPU microarchitectural structures that eat silicon area to cut latency
   const blocks=[
    {title:'大容量多级缓存（L1 / L2 / L3）',desc:'赌热数据就在片上，把数百拍显存延迟压到几拍',cost:'占大块 SRAM 面积',col:blue},
    {title:'分支预测器（Branch Predictor）',desc:'不等条件算完就提前猜跳转方向，避免流水线排空',cost:'复杂预测表与恢复电路',col:clay},
    {title:'乱序执行引擎（Out-of-Order）',desc:'趁前面指令等内存时，动态重排后面无依赖指令提前算',cost:'重命名 / ROB / 发射队列',col:green},
   ];
   blocks.forEach((b,i)=>{
    const bx=112+i*582,by=526,bw=548,bh=292;
    rect(bx,by,bw,bh,'#fffdf8');rect(bx,by,bw,8,b.col);
    c.strokeStyle='#15293828';c.lineWidth=1.5;c.strokeRect(bx,by,bw,bh);
    text(b.title,bx+24,by+58,27,b.col,'left',bw-48,700);
    line(bx+24,by+94,bx+bw-24,by+94,'#15293818',1);
    text(b.desc.slice(0,18),bx+24,by+142,24,ink,'left',bw-48,500);
    text(b.desc.slice(18),bx+24,by+178,24,ink,'left',bw-48,500);
    rect(bx+24,by+224,bw-48,42,'#f2eee4');
    center(b.cost,bx+bw/2,by+245,21,gray,bw-60);
   });
   label('CPU 大核面积去向','缓存 + 分支预测 + 乱序执行：全部服务于压缩单线程延迟',blue);
   break;
  }

  case 8: { // n09: SPMD 10 threads mapping C[i]=A[i]+B[i]
   const step=152,x=(i:number)=>1010+(i-4.5)*step;
   for(const r of seq(3)){
    const y=322+124*r;
    text(['A','B','C'][r],112,y,46,[blue,blue,green][r]);
    for(const i of seq(10)){
     const v=sampleAt(i),u=x(i),hit=i===0||i===9;
     if(r===0)center(`i=${i}`,u,250,24,hit?clay:gray);
     tile(u,y,step-14,76,[v.a,v.b,v.c][r],hit?gold:r===2?green:blue,true,34);
    }
   }
   for(const i of seq(10)){
    const u=x(i),hit=i===0||i===9;
    arrow(u,704,u,616,hit?clay:blue,hit?4:2.5);
    tile(u,748,step-18,66,`线程 ${i}`,hit?clay:blue,true,24);
   }
   center('同一行代码：C[i] = A[i] + B[i]   ·   逻辑编号 ≠ 独占物理核',960,836,34,ink);
   label('SPMD 单程序多数据','一份代码按线程编号 i 独立寻址：0 号算 30，9 号算 57',green);
   break;
  }

  case 9: { // n10: Block Shared Memory + __syncthreads() barrier
   const step=152,x=(i:number)=>1010+(i-4.5)*step;
   for(const i of seq(10)){
    const u=x(i),v=sampleAt(i),done=i<9||t>0.55;
    center(`T${i}`,u,266,26,done?blue:clay);
    tile(u,340,step-16,74,v.c,done?blue:'#d0d1c9',done,34);
    arrow(u,384,u,468,done?blue:gray,3);
    tile(u,514,step-16,78,done?v.c:'?',done?(i===9?green:clay):'#d0d1c9',done,34);
   }
   text('Shared',112,514,32,clay);
   // Barrier line
   line(160,612,1780,612,green,7);
   rect(720,584,480,54,green);
   center('__syncthreads() 块内栅栏',960,611,28,ivory,450);
   // Thread 0 reads max 57 after barrier
   if(t>0.55){
    arrow(960,644,960,710,green,5);
    rect(560,714,800,88,'#edf6f2');c.strokeStyle=green;c.lineWidth=3;c.strokeRect(560,714,800,88);
    center('全块写完后放行 → 0 号线程读出最高分 = 57',960,758,32,green);
   }else{
    center('若 9 号线程未写完就抢跑比较 → 漏掉 57！',960,746,34,clay);
   }
   label('块内共享内存 + 栅栏同步','先写共享数组 → 全块栅栏等待 → 再安全归约',green);
   break;
  }

  case 10: { // n11: Cross-block isolation & 2-pass global reduction
   // Pass 1: 3 representative blocks out of 1000
   text('第一趟（Pass 1）：1000 个线程块各自在块内求出本班最高分（块间共享存储彼此隔离）',112,262,28,blue,'left',1680,700);
   for(const b of seq(3)){
    const bx=130+b*570,by=304,bw=490,bh=192;
    rect(bx,by,bw,bh,'#fffdf8');rect(bx,by,bw,7,blue);
    c.strokeStyle='#15293830';c.lineWidth=1.5;c.strokeRect(bx,by,bw,bh);
    text(b<2?`Block ${b}（共享内存独立）`:'Block 999（共享内存独立）',bx+20,by+38,24,ink,'left',bw-40,700);
    for(let i=0;i<6;i++)tile(bx+56+i*74,by+118,64,58,i===5?'max':i,i===5?green:blue,true,22);
    if(b<2){
     line(bx+bw+10,by+96,bx+bw+68,by+96,clay,3,[5,5]);
     center('✕ 隔离',bx+bw+39,by+64,20,clay);
    }
    arrow(bx+bw/2,by+bh+4,bx+bw/2,576,green,4);
   }
   // Global intermediate array
   rect(130,580,1660,96,ink);rect(130,580,10,96,gold);
   text('显存全局中间数组   block_max[ 0 .. 999 ]',168,628,32,ivory,'left',840,700);
   text('跨块可见 · 等 Pass 1 全部完成',1756,628,26,gold,'right',560,700);
   arrow(960,680,960,746,green,5);
   rect(430,750,1060,92,'#edf6f2');c.strokeStyle=green;c.lineWidth=3;c.strokeRect(430,750,1060,92);
   center('第二趟（Pass 2）：新启动 Kernel 归约 1000 个班冠军 → 全年级最高分',960,796,29,green);
   label('块间独立性与两阶段归约','不同块不共享片上内存、不保证同时驻留，跨块协作走全局数组两趟启动',blue);
   break;
  }

  case 11: { // n12: Warp 32-pack (40 threads) vs 96 threads (3x32 vs 2x48)
   if(subStep===0){
    for(let j=0;j<2;j++){
     const n=j?8:32;
     text(`Block 0   /   Warp ${j}（${n} / 32 活跃）`,126,304+j*258,34,ink,'left',760,700);
     for(let i=0;i<32;i++)tile(156+i*51,406+j*258,46,88,i<n?i+32*j:'',i===0?clay:blue,i<n&&i<=t*32,22);
    }
    center('40 个线程 = 1 满束（32）+ 1 尾束（8 活跃 + 24 空置）',960,812,38,clay);
    label('32 线程打成一束（Warp）','同束共享取指与译码逻辑 · 空位不能跨块合并',blue);
   }else{
    // 96 threads: 3 blocks of 32 (= 3 warps) vs 2 blocks of 48 (= 4 warps)
    text('方案 A：每块 32 人 × 3 块 = 3 束（96 / 96 满载，零浪费）',126,282,31,green,'left',1200,700);
    for(let b=0;b<3;b++){
     const bx=126+b*574;
     rect(bx,318,544,96,green);
     center(`Block ${b} · Warp 0（32 / 32）`,bx+272,366,26,ivory,520);
    }
    text('方案 B：每块 48 人 × 2 块 = 4 束（96 / 128，白白浪费 32 个槽位！）',126,506,31,clay,'left',1400,700);
    for(let b=0;b<2;b++){
     const bx=126+b*872;
     rect(bx,542,410,96,blue);center(`Block ${b} · Warp 0（32/32）`,bx+205,590,23,ivory,390);
     rect(bx+424,542,205,96,blue);center('16 活跃',bx+526,590,23,ivory,190);
     halftone(bx+629,542,205,96);c.strokeStyle=clay;c.lineWidth=2.5;c.strokeRect(bx+629,542,205,96);
     center('16 空置',bx+731,590,23,clay,190);
    }
    center('工程铁律：Block 线程数应设为 32 的整数倍',960,760,40,ink);
    label('块尺寸对齐 Warp 边界','96 人按 32 分块占 3 束 · 按 48 分块膨胀为 4 束',clay);
   }
   break;
  }

  case 12: { // n13: Latency vs Bandwidth (subStep 0) -> Single warp stall vs Multi-warp FGMT (subStep 1)
   if(subStep===0){
    for(const i of seq(10)){
     const X=214+i*162;
     for(const j of seq(4))rect(X+j*36,312,33,74,blue);
     center(10+i,X+68,274,30,ink);
    }
    for(const i of seq(13)){
     const x=174+i*129;center(`T${i+1}`,x,688,24,gray);
     tile(x,582,118,88,i<3?'等':i+7,i<3?clay:green,i<3||i<=t*13,32);
    }
    center('← 延迟（3 拍才到第 1 个数）→        ← 稳态带宽（之后每拍送 4 B）→',960,780,31,ink);
    label('先分清两个指标：延迟 vs 带宽','1 个 int = 4 字节（32 bit）· 延迟量首次到达，带宽量持续速率',blue);
   }else{
    for(const a of seq(2)){
     const y=366+a*286;
     text(a?'多组 Warp 常驻片上（延迟隐藏）':'仅 1 组 Warp（等内存全线空转）',112,y-82,34,a?green:clay,'left',920,700);
     const x=176,d=155;
     line(x,y+66,x+d*10,y+66,gray,2);
     for(const i of seq(10)){
      const end=i===9,mid=i>0&&!end,hot=!mid||(a===1&&i<=Math.ceil(t*8));
      if(!hot)halftone(x+d*i,y-42,d-9,88);
      else tile(x+d*(i+.5),y,d-10,84,end?'组 1 加法':mid?(i%2?'组 2 算':'组 3 算'):'组 1 读',mid?(i%2?blue:green):gold,true,27);
     }
     center(a?'组 1 等待时长未变短，但 8 个空拍被其他组无缝填满':'组 1 发出读请求后，算术单元连续空转 8 拍',950,y+104,26,a?green:clay);
    }
    label('细粒度多线程（FGMT）延迟隐藏','不缩短单组访存延迟，靠片上常驻多组插空维持算力满载',green);
   }
   break;
  }

  case 13: { // n14: Scoreboard inuse_regs bitmask live trace
   const step=t<0.35?0:t<0.7?1:2;
   // Left: 2 instructions
   screen(112,268,680,310);
   text('两条相邻指令（写后读 RAW 依赖）',146,316,24,gold,'left',600,700);
   rect(140,362,624,78,step===0?'#f1ba5030':'#ffffff10');
   text('1)  LOAD   R5, [addr]',164,401,32,step===0?gold:ivory,'left',580,700);
   rect(140,462,624,78,step===1?'#cc572544':step===2?'#14705e44':'#ffffff10');
   text('2)  ADD    R6, R5, R2',164,501,32,step===1?'#ff9d78':step===2?'#7ff0cb':ivory,'left',580,700);

   // Right: 8-bit inuse_regs bitmap
   text('记分牌忙位图   inuse_regs[7:0]',870,296,34,ink,'left',860,700);
   for(let r=0;r<8;r++){
    const bx=914+r*114,by=410;
    const busy=r===5&&step<2;
    center(`R${r}`,bx,by-68,26,r===5?clay:gray);
    tile(bx,by,98,94,busy?'1':'0',busy?clay:r===5&&step===2?green:'#d7d6ce',busy||r===5,42);
   }
   const msgs=[
    '① LOAD 发射瞬间：inuse_regs[5] ← 1（标记 R5 欠一次写回）',
    '② 下一拍检查 ADD：发现 busy[5] = 1 → 强制挡住，防止读到旧 R5 算错！',
    '③ 数据写回完成（wb_valid ∧ wb_eop）：上升沿将 busy[5] → 0，ADD 放行！',
   ];
   rect(112,642,1696,154,step===1?'#f9eee9':step===2?'#edf6f2':'#fffdf8');
   rect(112,642,12,154,step===1?clay:step===2?green:blue);
   text(msgs[step],156,719,33,ink,'left',1610,700);
   label('记分牌（Scoreboard）依赖保护','驻留代表有资源 · 就绪还要求目的寄存器忙位清零',step===2?green:clay);
   break;
  }

  case 14: { // n15: Arbitration backpressure (subStep 0) -> Intra-thread ILP (subStep 1)
   if(subStep===0){
    // 2 ready warps -> Arbiter -> Downstream ready_out=0 vs 1
    const pass=t>0.55;
    tile(270,382,290,94,'Warp A · 就绪',blue,true,28);
    tile(270,566,290,94,'Warp B · 就绪',green,true,28);
    arrow(418,382,630,454,blue,4);
    arrow(418,566,630,494,green,4);
    rect(634,376,280,196,ink);rect(634,376,8,196,gold);
    center('仲裁器',774,442,34,ivory);center('选中 Warp A',774,504,26,gold);
    arrow(918,474,1130,474,blue,5);center('valid_out = 1',1024,432,24,blue);

    rect(1134,376,260,196,pass?green:clay);
    center('下游执行口',1264,438,30,ivory);
    center(pass?'ready_out = 1':'ready_out = 0（拥塞）',1264,504,24,ivory,240);
    arrow(1398,474,1540,474,pass?green:clay,5);

    rect(1544,376,274,196,pass?'#edf6f2':'#f9eee9');
    c.strokeStyle=pass?green:clay;c.lineWidth=3.5;c.strokeRect(1544,376,274,196);
    center('issue_fire',1681,434,28,ink);
    center(pass?'1 ∧ 1 = 1':'1 ∧ 0 = 0',1681,506,42,pass?green:clay);
    center(pass?'本拍成功交接发射！':'虽已选中，下游反压导致本拍未发射',960,714,38,pass?green:clay);
    label('就绪 ≠ 选中 ≠ 真正发射','必须同时满足仲裁选中与下游不拥塞（issue_fire = valid ∧ ready）',pass?green:clay);
   }else{
    // Intra-thread ILP
    text('同一线程内部（不切线程束），也能靠指令级并行（ILP）填补等待空档',112,266,30,ink,'left',1680,700);
    screen(112,326,760,440);
    text('线程内部指令流',148,376,26,gold,'left',680,700);
    const ins=[
     {txt:'1) LOAD  R5, [A[i]]      // 等内存返回',col:gold},
     {txt:'2) MUL   R8, R2, R3      // 不依赖 R5，立刻发射！',col:'#7ff0cb'},
     {txt:'3) ADD   R6, R5, R4      // 依赖 R5，稍后执行',col:'#b5c8d1'},
    ];
    ins.forEach((it,i)=>{
     rect(144,424+i*104,696,80,i===1?'#14705e44':'#ffffff12');
     text(it.txt,168,464+i*104,25,it.col,'left',650,700);
    });
    // Right timeline showing MUL sliding into stall
    const sx=960,sy=420,dw=162;
    text('执行时间轴（单线程）',sx,352,30,ink,'left',600,700);
    tile(sx+dw*0.5,sy+74,dw-12,110,'LOAD R5',gold,true,26);
    tile(sx+dw*1.5,sy+74,dw-12,110,'MUL 填档',green,true,26);
    halftone(sx+dw*2,sy+19,dw-12,110);center('等待',sx+dw*2.5,sy+74,24,gray);
    halftone(sx+dw*3,sy+19,dw-12,110);center('等待',sx+dw*3.5,sy+74,24,gray);
    tile(sx+dw*4.5,sy+74,dw-12,110,'ADD R5',blue,true,26);
    center('两条路都能藏延迟：① 多 Warp 切换（TLP）  ② 线程内独立指令（ILP）',960,820,30,green);
    label('线程级并行 + 指令级并行','CUDA §8.2.3 指出两类延迟隐藏路径可叠加工作',green);
   }
   break;
  }

  case 15: { // n16: 12B/Op Bandwidth Wall (subStep 0) -> Amdahl 20% serial 5x ceiling (subStep 1)
   if(subStep===0){
    const n=Math.max(1,Math.ceil(t*10));
    text('读 A[i]',110,330,26,blue,'left',130,700);
    text('读 B[i]',110,476,26,blue,'left',130,700);
    text('写 C[i]',110,622,26,green,'left',130,700);
    for(const i of seq(n)){
     const x=292+i*158;
     for(const j of seq(3))tile(x,330+146*j,134,86,'4 B',j===2?green:blue,true,30);
    }
    rect(180,722,1560,116,ink);rect(180,722,10,116,gold);
    center('每 1 次加法耗 12 B 搬运   ·   若带宽 = 1.2 GB/s → 算力死锁在 1 亿次/秒',960,780,32,ivory,1500);
    label('物理上限一：内存带宽墙','算术单元再多，喂不进数据也只能空转',clay);
   }else{
    for(const j of seq(3)){
     const y=322+186*j;
     text(['原始 1 核耗时','4 核并行耗时','无限多核极限'][j],112,y,30,ink,'left',320,700);
     for(const i of seq(10)){
      const lit=i<[10,4,2][j];
      if(lit)tile(512+124*i,y,112,92,i<2?'串':'并',i<2?clay:blue,true,30);
      else halftone(456+124*i,y-46,112,92);
     }
    }
    label('物理上限二：阿姆达尔定律','20% 串行占比下，4 核加速 2.5×，无限核天花板永远停在 5×',clay);
   }
   break;
  }
 }
}

const CONTRADICTIONS:[string,string,string][]=[
 ['10 项累加靠寄存器与使能沿时钟逐拍传递，形成 10 拍依赖链（逐项累加）','手头哪怕摆着 10 个空闲加法器，其余 9 个也只能干等','核心追问：能否改写算法顺序，打断这条串行链？'],
 ['整数求和可改 4 层树形归约，但 IEEE-754 浮点换括号会因舍入丢精度','归约任务始终受制于层级依赖与浮点精度边界','核心追问：现实中存在完全互不依赖的并行计算吗？'],
 ['数组逐项相加 10 项全独立，4 个加法器 3 拍排程（尾波空 2 格）','同一批独立工作在资源有限时，该做极快单核还是多核阵列？','核心追问：CPU 与 GPU 的设计目标究竟如何分化？'],
 ['单任务比响应延迟（甲机 1t 胜），批量任务比总吞吐（乙机 2× 胜）','除了多堆单元，单个执行单元内部能不能把耗时拆段重叠？','核心追问：流水线怎样拉高吞吐，又为何缩不短单份延迟？'],
 ['4 段流水线把 20 份任务从 80 拍压到 23 拍，但首份延迟仍是 4 拍','流水线与微架构终究吃面积：固定硅片上到底做大核还是小核？','核心追问：同等面积下 16 小核与 4 大核谁跑得更快？'],
 ['同为 16 BCE 面积：80% 并行时 4 大核胜，96% 并行时 16 小核反超','只改一个并行比例，硬件胜负就彻底翻转','核心追问：精确的切换临界点在哪？动态合大核行不行？'],
 ['交点精确落在 f = 8/9（88.9%）；动态合核额外开销不得超 7.14 ms','串行占比高时大核不可替代，它把多出来的 3 份面积花在哪了？','核心追问：CPU 大核内部到底装了什么特殊电路？'],
 ['CPU 用大缓存、分支预测与乱序执行，专门压缩指针追逐等单线程延迟','GPU 砍掉大缓存换满屏算术单元后，成千上万份工作怎么组织下发？','核心追问：一份代码怎样同时驱动成千上万个线程？'],
 ['SPMD 让一份代码按编号 i 各自取数，线程是逻辑工作编号而非独占物理核','各自算完互不干扰，但要汇总全班最高分时必须跨线程交换数据','核心追问：同块线程怎样安全共享数据而不抢跑算错？'],
 ['块内共享内存配合 __syncthreads() 栅栏，等最慢者写完再统一归约','单块共享内存与线程上限很小，1000 个班不能塞进同一个块','核心追问：不同线程块之间能否互相直接读共享内存？'],
 ['块间共享存储彻底隔离，靠两趟全局数组归约换来跨代自动扩展能力','上千线程执行同一指令，每人配一套取指译码电路面积承受不起','核心追问：硬件怎样打包线程来省下前端控制面积？'],
 ['硬件将连续 32 线程打成 Warp 共享前端；块尺寸不按 32 对齐会浪费槽位','砍掉大缓存又打包成束，一旦访存要等几百拍，整排算术单元全卡死？','核心追问：GPU 没有大缓存，靠什么机制藏住几百拍访存延迟？'],
 ['多组 Warp 状态常驻片上大寄存器堆，一遇访存等待立刻无缝切组插空','多组线程束留在片上交替推进，怎么防未写回的旧数据被提前算错？','核心追问：硬件电路如何跟踪哪条寄存器还欠一次写入？'],
 ['记分牌 inuse_regs 在加载发射时置 1 挡住依赖指令，写回完成再清零','就算操作数全都就绪，下游执行单元满载或出口争抢时还能发射吗？','核心追问：就绪、选中与真正发射之间还差哪几步？'],
 ['必须满足仲裁选中且下游 ready_out=1（issue_fire）；线程内 ILP 也能填档','把算术单元空档填到 100% 后，堆更多核心就能无限加速吗？','核心追问：到底哪两道物理天花板锁死了单边扩展？'],
 ['12 B/Op 带宽墙与 20% 串行 5× 天花板，决定了 CPU+GPU 异构协作是必然解','第一集 16 节点彻底贯通：为什么会有 GPU 已有完整定量答案','下集预告：GPU 如何从 3D 图形渲染管线演化出通用并行架构？'],
];

export function drawEp01(
 ctx:CanvasRenderingContext2D,
 bg:HTMLImageElement,
 m:VideoManifest,
 f:number,
 ep01?:Ep01Archive,
){
 const s=state(m,f);
 init(ctx,bg);
 c.save();

 if(s.id==='cold_open'){
  solidCover(s,EP01_COVER);
  c.restore();
  return;
 }

 ground();
 if(s.id==='sources_wall'||s.id==='mindmap_overview'){
  problem(s);
 }else if(s.id==='epilogue_map'){
  if(s.q===0)problem(s,true);
  else drawMindMapOverview(s,EP01_MINDMAP,{doneCount:16,heading:'下一集  /  从三角形到屏幕上的每一个点'});
 }else{
  const idx=EP01_NODE_IDS.indexOf(s.id);
  if(idx>=0){
   const totalQ=s.marks.length;
   const lastQ=totalQ-1;
   if(idx===0&&s.q>=2&&s.q<=3){feedback(s)}else if(s.q===0&&[3,5,8,13].includes(idx)){
    sourcesWall(s,1,['为什么吞吐量会改变芯片的设计？','同一块硅片上，能摆下几个核心？','一份程序，怎样分给许多线程？','怎么看出哪条指令在等数据？'][[3,5,8,13].indexOf(idx)],EP01_SOURCES,ep01?.imgs??{},[3,5,8,13].indexOf(idx));
   }else if(s.q===0){
    drawMindMapFocus(s,EP01_MINDMAP,idx);
   }else if(s.q===1){
    drawSourceBeat(s,idx,ep01??{media:{},code:{}});
   }else if(s.q===lastQ&&lastQ>=3){
    const [res,con,nxt]=CONTRADICTIONS[idx];
    drawContradictionPanel(s,idx,res,con,nxt);
   }else{
    drawIntuitionBeat(s,idx,s.q-2);
   }
  }
 }

 finish();
 drawCaption(c,s.cap?.text);
 c.restore();
}
