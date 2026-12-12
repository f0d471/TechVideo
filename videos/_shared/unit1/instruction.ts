import {seq,smooth,spoken,type Scene} from './model';
import {GPU_ADD,GPU_ADD_BYTES,X86_ADD,X86_FIELDS} from '../../unit1-03/model/isa';
import {TRACE,simulateMultiBlockGrid,HELLO_OUTPUT} from '../../unit1-03/model/sim';
import {bench,ink,green,blue,gray,ivory,clay,gold,line,rect,halftone,center,text,arrow,dot,tile,screen,label} from './ink';
import {deck,vector,stages,focus,pair} from './objects';
function decode(s:Scene){
 const {q,t}=s;
 const bits=X86_ADD.bytes.map(x=>x.toString(2).padStart(8,'0')).join('');
 const spread=q===0?0:q===1?t:1;
 const x=(i:number)=>153+i*102+(i>=8?84:0)+((i>=10?20:0)+(i>=13?20:0))*spread;
 const groups=[[0,7],[8,9],[10,12],[13,15]];
 const dest=X86_FIELDS.destination,src=X86_FIELDS.source;
 const labels=['Opcode','mod','reg','r/m'],values=[X86_ADD.form,'寄存器',src,dest];
 const hot=q===2?4:q===1?0:q-2;
 for(const b of [0,1]){
  const X=(x(8*b)+x(8*b+7))/2;
  center(b?'D0   /   ModRM':'01   /   Opcode',X,300,51,b?clay:blue);
  line(x(b*8)-44,352,x(b*8+7)+44,352,b?clay:blue,3)
 }
 for(const [k,[a,b]] of groups.entries()){
  const X=(x(a)+x(b))/2,active=q===0||hot===k||q===2&&k>0||q>=6;
  for(let i=a;i<=b;i++){
    const u=smooth((s.f-s.start-i*3)/42);
    const lift=hot===k?Math.sin(t*Math.PI)*10:0;
    tile(x(i),444-lift,91,112,u>.15?bits[i]:'',k===0?blue:k===1?gold:clay,active,58);
   }
  if(q>=1&&(k===0||q>=2)){
    line(x(a)-41,534,x(b)+41,534,active?ink:gray,3);
    line(X,534,X,562,ink);
    center(labels[k],X,595,32,gray);
    if(k===0||q>=k+2)center(values[k],X,660-(q===k+2?18*(1-t):0),40,k?clay:blue);
    if(k>0&&k===hot)rect(x(a)-40,701,(x(b)-x(a)+80)*t,5,clay);
  }
 }
 if(q>=5){
  screen(107,732,1705,115);
  text('ADD   EAX, EDX',155,788,49,ivory);
  if(q>=6)text(q===6&&!spoken(s,'再把 30 写回')?'EAX  ←  10 + 20':'EAX  ←  30',775,788,48,gold);
  if(q>=7)text('RAX[63:32] = 0',1364,788,33,ivory);
 }
 label('x86-64   /   本例无前缀，32 位操作数',q>=7?'更新 CF、PF、AF、ZF、SF、OF':'GCC -O0    ·    objdump -Mintel')
}
export function instruction(s:Scene){
 const {id,q,t,p}=s;
 if(id==='seg1_cpp_to_nvcc'){
  const assembler=q===5&&(spoken(s,'汇编器再把'));
  if(q<4)deck(s,['#include <cstdio>','void hello_cpu() {','  printf("Hello from CPU\\n");','}','int main() {','  hello_cpu();','  return 0;','}'],q<2?5:2,'hello.cpp','从一次函数调用开始','C++   /   源码摘录');
  else if(q<=7)stages(s,['预处理','编译','汇编','链接'],['hello.ii','hello.s','hello.o','hello'],[0,assembler?2:1,3,3][q-4]);
  else pair(s,'x86-64   /   hello','NVIDIA GPU   /   ?');
  label('g++   /   x86-64 Linux',q===5?(assembler?'将汇编代码转换为目标文件':'将预处理后的源代码编译为目标汇编代码'):q>=8?'这份可执行文件能直接交给 GPU 吗？':'g++ hello.cpp -o hello');return
 }
 if(id==='isa_decoder_wall'||id==='isa_native'){
  pair(s,'x86-64   /   CPU','sm_89   /   NVIDIA GPU');
  center(id==='isa_native'?'原生机器指令不能直接互换':'hello    →    x86-64',960,274,44,blue);
  label('原生执行的边界','目标架构决定了怎样解释机器码');return
 }
 if(id==='isa_bytes'){
  const list=['C = A + B','ADD EAX, EDX','01 D0'];
  const n=q<2?0:q-1;
  for(const i of seq(3)){
   const y=336+i*191;if(i>n)continue;
   if(i)arrow(960,y-131,960,y-78,gray,3);
   center(list[i],960,y,i===n?78+15*t:51,i===n?blue:gray)
  }
  label('输入 10、20   /   结果 30','指令选择受优化和上下文影响，示例来自一次编译');return
 }
 if(id==='isa_decode'){decode(s);return}
 if(id==='isa_gpu_add'){
  screen(99,255,1721,585);
  text(GPU_ADD.assembly,186,376,79,ivory);
  if(q>=2){
   for(const [i,a] of ['目的 R7','R0 = 10','R7 = 20','RZ = 0'].entries())tile(371+i*384,530,332,90,a,i===0?gold:clay,true,39);
   if(q===3)center('R7  ←  10 + 20 + 0  =  30',960,703,55,gold);
   if(q>=4){center('sm_89    /    地址递增',960,651,28,gold);center(GPU_ADD_BYTES.join('   '),960,747,42,ivory,1590)}
  }
  label('SASS   /   原生指令的汇编表示','仅比较 32 位加法结果   ·   寄存器由编译器分配');return
 }
 if(id==='isa_contract'){
  deck(s,['ADD r/m32, r32','01 D0    →    EAX, EDX','EAX ← 30     更新标志位'],q,['指令集合','编码规则','指令语义','ISA'][q],['能做哪些操作','如何选择寄存器','哪些状态发生变化','指令集架构'][q],q===3?'Instruction Set Architecture':'以 x86-64 ADD 为例',955);
  label('软件与处理器之间的指令契约','还包括寄存器、寻址和可见的内存行为');return
 }
 if(id==='isa_microarch'){
  pair(s,'x86-64   /   实现 A','x86-64   /   实现 B',true);
  center(q===1?'流水线、缓存、调度可以不同':'01 D0    →    ADD EAX, EDX',960,270,45,blue);
  label('ISA ≠ 微架构','共同支持的指令范围   ·   AArch64 是另一种 CPU ISA');return
 }
 if(id==='isa_cuda'||id==='seg1_cuda_tail'){
  const n=id==='isa_cuda'?-1:q<3?0:q<5?1:2;
  deck(s,['__host__ void hello_cpu()','__global__ void hello_gpu()','__device__ unsigned local_id()'],n,['执行目标','CPU','GPU','GPU'][n+1],['一份 CUDA 源码','主机调用普通函数','主机启动核函数','设备函数返回线程编号'][n+1],['由谁调用？在哪里执行？','hello_cpu();','hello_gpu<<<1, 4>>>();','return threadIdx.x;'][n+1],1070);
  label('CUDA C++   /   函数声明摘录','按本例的调用方式展开');return
 }
 if(id==='nvcc_split_flow'){
  const n=[0,1,2,3,4,5,6][q];
  deck(s,['hello.cu','主机侧   →   C++ 编译器','设备侧   →   PTX','sm_89    →   CUBIN','hello    +   设备映像','cuobjdump -lelf / -lptx','兼容 PTX   →   即时编译'],n,['nvcc','主机代码','虚拟 ISA','原生指令','嵌入','2 + 1','JIT'][q],['编译驱动程序','处理核函数启动语法','保留中间表示','二进制代码和元数据','设备映像进入主机程序','2 个 CUBIN、1 份 PTX','需要驱动和目标兼容'][q],'CUDA Toolkit 13.3   /   sm_89');
  label('同一份源码，两个执行目标','本次构建包含 PTX，其他构建选项可以不同');return
 }
 if(id==='seg2_hello_sync_trap'||id==='fix_sync'){
  const sync=id==='fix_sync';
  const rows=sync?['hello_cpu();','hello_gpu<<<1, 4>>>();','cudaGetLastError();','cudaDeviceSynchronize();','return 0;']:['hello_cpu();','hello_gpu<<<1, 4>>>();','threadIdx.x','printf("GPU %u\\n", local_id());'];
  const active=sync?(q?3:1):[0,1,1,1,2,3][q];
  deck(s,rows,active,'','','',1096);
  rect(1246,300,566,500,ivory);
  text('$ ./hello'+(sync?' sync':''),1290,363,34,gray);
  HELLO_OUTPUT.forEach((v,i)=>{if(!i||sync&&q>=4)text(v,1290,440+i*70,40,i?green:ink)});
  label(sync?'本次实测   /   打印顺序不保证':'本次实测   /   未看到设备端输出',sync?'保留关键调用   ·   省略错误处理':['启动 1 个块，每块 4 条线程','<<< 网格大小，块大小 >>>','第一个参数   /   1 个块','第二个参数   /   每块 4 条线程','块内编号   /   0、1、2、3','设备端打印请求'][q]);return
 }
 if(id==='trap_no_sync'){
   stages(s,['主机提交','设备执行','打印缓冲','终端'],['异步启动','工作可能尚未完成','暂存输出','退出不保证刷新'],[0,0,1,2,3,3][q]);
   label('主机返回与设备完成是两个事件','看不到输出，不能推断线程没有运行');return
 }
 if(id==='seg3_for_to_threadidx'||id==='gpu_space_unroll'){
  const gpu=id==='gpu_space_unroll',i=gpu?(q>=2?3:-1):[0,0,-1,-1,Math.floor(t*2),3,4,-1][q];
  const written=gpu?q>=4:q!==3&&(q!==5||spoken(s,'相加得到三十九'));
  vector(s,8,i,q>=5&&gpu||q===7&&!gpu||q===0,written);
  label(gpu?'i = threadIdx.x':'for (int i = 0; i < 8; ++i)',gpu?'独立工作   /   非时钟周期':'循环的逻辑次序   /   允许向量化');return
 }
 if(id==='seg4_multiblock_and_bounds'||id==='global_idx_ruler'||id==='bounds_we_gate'){
   const grid=id==='seg4_multiblock_and_bounds',bounds=id==='bounds_we_gate';
   const show=grid?q<4?2:3:3;
   const {threads}=simulateMultiBlockGrid(10,4);
   for(const i of seq(show)){
    const X=408+i*552;
    center('Block '+i,X,307,37,blue);line(X-244,349,X+244,349,blue);
    for(const slot of threads.slice(i*4,i*4+4)){
     const {threadIdx:j,globalIdx:n,inBounds:ok}=slot,x=X+(j-1.5)*126;
     const collision=!grid&&!bounds&&q<2;
     const focused=!grid&&!bounds&&q>=5&&n===9;
     tile(x,431,111,85,j,focused?gold:blue,true,34);
     const y=collision?219+j*126:x;
     if(!collision||j===0)arrow(x,502,y,617,collision||focused?clay:ok?green:clay,focused?8:4);
     if(!grid&&!bounds&&q>=2&&j===0)center('+'+4*i,x+47,562,26,blue);
     if(!collision||!i)tile(y,693,111,90,collision?j:bounds&&q>=5?ok?30+n*3:'FF…':n,ok?green:gold,true,32)
    }
   }
   center(grid?(q<2?'本机上限   /   1024 线程每块':q<4?'8 + 2 = 10':'⌈10 / 4⌉  =  3 Blocks'):bounds?q<5?'if (i < n)   C[i] = A[i] + B[i];':'C[10] = C[11] = 0xFFFFFFFF':q<2?'三个零号线程都写 C[0]':q>=5?'2 × 4 + 1 = 9':'i = blockIdx.x × blockDim.x + threadIdx.x',960,824,41);
   label(grid?'N = 10   /   每块 4 个线程':bounds?'逻辑长度 10   /   分配 12 格':'每块编号从 0 开始',bounds?'橙色两格只用来检查是否误写':'上方是块内编号，下方是全局位置');return
 }
 if(id==='seg5_ptx_and_sass'||id==='sass_pred_stg'){
   const last=id==='sass_pred_stg';
   const hot=last?[4,4,3,5,7,spoken(s,'再写回数组')?8:7,8][q]:[0,0,1,2,2,3,3][q];
   const nine=last&&q>=2;
   deck(s,TRACE.map(([a,b])=>a+'  '+b),hot,nine?'i = 9':'i = 10',last?['P0 = 1','退出，跳过读写','P0 = 0，继续','读入 38 和 19','R9 ← 38 + 19 + 0',spoken(s,'再写回数组')?'C[9] ← 57':'R9 ← 57','提前退出保护边界'][q]:['块 2   /   局部编号 2','cuobjdump -sass','S2R 读取线程坐标','IMAD 整数乘加','R6 ← 2 × 4 + 2','10 ≥ 10','P0 = 1'][q],'sm_89   /   vecAdd',1124);
   label('反汇编节选   /   左列为指令偏移','寄存器值按输入推演，非硬件采样');return
 }
 if(id==='seg6_malloc_crash_bridge'){
  if(q<=3){
   center('A + 9    →    基址 + 9 × 4 B',960,348,61);
   for(const i of seq(10)){const x=238+160*i;tile(x,597,138,117,10+i,i===9?gold:blue,true,40);center('+'+i*4,x,484,32,gray)}
   center('A[9]    /    +36 B',960,777,50,clay)
  }else deck(s,['malloc(...)','cudaDeviceGetAttribute(...)','pageableMemoryAccess = 0','cudaMalloc(...)'],q===4?0:q===5?1:q===8?3:2,'WSL','GeForce RTX 4060 Laptop','不同平台的能力可能不同');
  label('下标决定偏移','必须同时检查分配方式和设备访问能力');return
 }
 if(q<6){
  stages(s,['主机输入','设备数组','核函数','主机结果'],['A、B','设备分配','C = A + B','复制回主机'],[0,1,1,2,3,3][q]);
  label('本例两次输入复制','每次计算后复制一组结果')
 }else{pair(s);label('从一行加法到一组线程','下一集   /   第十个数')}
}