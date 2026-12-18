import {type Scene,seq} from '../unit1/model';
import {center,blue,green,clay,ink,gray,ivory,gold,arrow,text,tile,rect,screen,dot,line} from '../unit1/ink';
import {code} from './guide';
import {decodeAdd,atIndex} from './flow';
import {vector} from '../unit1/objects';
import {GPU_ADD,GPU_ADD_BYTES} from '../../unit1-03/model/isa';
export function machine(s:Scene){
 const {q,id,t}=s;
 if(id==='start3'){vector(s,10,[-1,0,9][q],true,true);return true}
 if(id==='compile'){
  const views=[
   ['程序节选',['#define WORD unsigned','WORD add(WORD a, WORD b) {','    return a + b;','}','int main() {','    printf("%u\\n", add(10, 20));','}'],2,'调用 add(10, 20)','输出    30'],
   ['源文件字符',['return a + b;','','a      +      b','61 20 2B 20 62'],3,'ASCII  /  十六进制','2B  →  +'],
   ['预处理',['#define WORD unsigned','WORD add(WORD a, WORD b)','', 'g++ -E -P add.cpp','','unsigned add(unsigned a,','             unsigned b)'],5,'宏展开','WORD  →  unsigned'],
   ['汇编',['g++ -O0 -S -masm=intel add.cpp','','mov  edx, DWORD PTR -4[rbp]','mov  eax, DWORD PTR -8[rbp]','add  eax, edx'],4,'整数加法','EAX ← EAX + EDX'],
   ['目标文件',['add.o      /      .text','','0e     8B 55 FC','11     8B 45 F8','14     01 D0        add eax, edx'],4,'两个指令字节','00000001  11010000'],
   ['链接',['main.o','0012   E8 00 00 00 00','0013   R_X86_64_PLT32  add − 4','','g++ main.o add.o -o run','115B   E8 1F 00 00 00'],5,'下一条指令  +  相对位移','1160h + 1Fh = 117Fh']
  ] as const;
  const [name,lines,j,d,v]=views[q];code([...lines],j,name,d,v,1000,t);return true
 }
 if(id==='register'||id==='change'){
  const demo=id==='change',swap=demo&&q>0;
  const a=demo&&!q?19:10,d=demo&&!q?38:20;
  const b=swap?194:208,r=decodeAdd(b,a,d),x=swap?1405:514;
  center(demo?['01 D0     11 010 000','01 C2     11 000 010','ADD EDX, EAX'][q]:q===2?'ADD EAX, EDX':'32 位整数加法',960,241,50,ink);
  const flowIn=Math.min(1,t*1.9),flowOut=Math.max(0,Math.min(1,(t-.42)*2.1));
  for(const [j,u] of [514,1405].entries()){
   center(j?'EDX':'EAX',u,345,37,clay);
   tile(u,448,272,104,j?d:a,clay,true,53);
   const tx=960+(j?1:-1)*145,ty=602;
   arrow(u,520,tx,ty,gray,4);
   dot(u+(tx-u)*flowIn,520+(ty-520)*flowIn,9,blue);
  }
  tile(960,609,228,99,'+',blue,true,60);
  const show=demo?q!==1:q===2;
  if(show){
   arrow(960,673,960+(x-960)*Math.max(.18,flowOut),673+90*Math.max(.18,flowOut),green,4);
   tile(x,813,389,85,(swap?'EDX':'EAX')+'  ←  '+(swap?r.edx:r.eax),green,flowOut>.35,42);
   center(swap?'EAX = '+a:'EDX = '+d,swap?514:1405,813,39,gray);
  }else center(q?'寄存器读取':'输入与结果',960,797,43,blue);
  return true;
 }
 if(id==='isa_gpu_add'){
  screen(99,240,1721,590);
  text(GPU_ADD.assembly,186,356,76,ivory);
  const items=[['目的 R7',green],['输入 R0 = 10',clay],['输入 R7 = 20',clay],['零寄存器 RZ = 0',blue]] as const;
  if(q>=1){
   const n=q===1?Math.min(4,1+Math.floor(t*4)):4;
   for(let i=0;i<n;i++)tile(371+i*384,515,342,92,items[i][0],items[i][1],true,34);
  }
  if(q===2)center('R7  ←  10 + 20 + 0  =  30    →    *out',960,692,48,gold);
  if(q>=3){
   center('sm_89    /    128 bit 原生指令编码（地址递增）',960,646,28,gold);
   center(GPU_ADD_BYTES.join('   '),960,736,40,ivory,1590);
  }
  return true;
 }
 if(id==='isa_microarch'){
  rect(260,224,1400,108,ink);
  rect(260,224,10,108,gold);
  center('共同 ISA 契约：  01 D0  →  ADD EAX, EDX   （EAX ← EAX + EDX，更新标志位）',960,278,34,ivory,1340);
  for(const [k,name,stages,cache] of [[0,'假设设计 A',['取指','译码','执行','写回'],'示意   /   分为四个阶段'],[1,'假设设计 B',['取指','译码','重命名','发射','执行','提交'],'示意   /   分为六个阶段']] as const){
   const bx=116+k*868,by=412,bw=820,bh=376;
   rect(bx,by,bw,bh,'#fffdf8');
   rect(bx,by,bw,8,k?green:blue);
   text(name,bx+36,by+58,38,k?green:blue,'left',740);
   text(cache,bx+36,by+116,28,gray,'left',740);
   const sw=(bw-72)/stages.length,active=Math.min(stages.length-1,Math.floor(t*stages.length));
   stages.forEach((st,j)=>{
    const sx=bx+36+j*sw;
    tile(sx+sw/2,by+224,sw-12,84,st,j===active?clay:k?green:blue,true,24);
   });
   line(bx+36,by+312,bx+bw-36,by+312,'#15293822',1.5);
   text(q>=2?'结果与标志一致 · 耗时可分别实测':'内部电路、流水级数与缓存容量可独立演进',bx+36,by+344,24,ink,'left',748);
  }
  return true;
 }
 if(id==='qualify'){
  code(['__host__ void run() {','  vecAdd<<<3,4>>>(A,B,C,n);','}','__global__ void vecAdd(...)','__device__ unsigned local_id()','__host__ __device__','unsigned add(unsigned a, unsigned b)'],[0,3,4,5][q],['主机函数','核函数','设备函数','两种编译目标'][q],['CPU 执行','主机发起，GPU 执行','设备上的函数调用','各自使用本地版本'][q],['run()','vecAdd<<<3,4>>>','local_id()','CPU  /  GPU'][q],990,t);return true;
 }
 if(id==='launch'){
  code(['hello_gpu<<<1,4>>>();','cudaGetLastError();','cudaDeviceSynchronize();','// GPU: printf(...)'],[0,3,2,1][q],['主机启动','设备端缓冲','同步与检查','按编号验证'][q],['CPU 可以继续执行','记录输出参数','等待设备完成','逐个比较结果'][q],['1 × 4','printf','0   1   2   3','C[i] = A[i] + B[i]'][q],990,t);return true;
 }
 if(id==='bounds'||id==='index'){
  const bound=id==='bounds';
  center(bound?'if (i < n)   C[i] = A[i] + B[i];':q===0?'for (i = 0; i < 10; ++i)':q<3?'threadIdx.x':'i = blockIdx.x * blockDim.x + threadIdx.x',960,264,49,blue);
  const shown=Math.max(1,Math.ceil(t*12));
  for(const i of seq(12)){
   const g=Math.floor(i/4),u=atIndex(i),x=181+136*i+45*g;
   if(!bound&&q<2&&i>=(q?4:10))continue;
   if(i%4===0&&(bound||q>0))text('Block '+g,x-50,382,34,gray);
   const on=bound?u.active:q===3?i===9:q===2?i%4===0:true;
   const lit=on&&i<shown;
   tile(x,509,114,104,q===0&&!bound?i:i%4,blue,lit||(!bound&&q<2),41);
   arrow(x,584,x,645,lit?clay:gray,3);
   center(!bound&&q===2?i%4:!bound||u.active?i:'退出',x,701,35,on?green:clay);
  }
  center(bound?['3 × 4 = 12','0 ≤ i < 10','容量 12    /    有效长度 10','i ≥ 10    →    EXIT'][q]:['10 个独立输出','块内编号','重复下标','2 × 4 + 1 = 9'][q],960,834,42,ink);return true;
 }
 if(id==='walk'){
  code(['0030   IMAD      R6, R6, …, R3','0080   IMAD.WIDE R4, R6, …','0090   IMAD.WIDE R2, R6, …','00A0   LDG.E     R4, [R4.64]','00B0   LDG.E     R3, [R2.64]','00C0   IMAD.WIDE R6, R6, …','00D0   IADD3     R9, R4, R3, RZ','00E0   STG.E     [R6.64], R9'],[0,1,3,5][q],['下标','输入地址','加载','输出地址'][q],['R6 = 2 × 4 + 1','B + 36 B   /   A + 36 B','R4 = 38   R3 = 19','R7 : R6'][q],['9 × 4 B = 36 B','IMAD.WIDE','LDG.E','C + 36 B'][q],1110,t);return true;
 }
 if(id==='trace'||id==='store'){
  const load=id==='trace',v=atIndex(load&&q<3?10:9);
  code(load?['0010  S2R    R6, SR_CTAID.X','0020  S2R    R3, SR_TID.X','0030  IMAD   R6, R6, c[…], R3','0040  ISETP.GE.U32.AND P0, …','0050  @P0 EXIT','0080  IMAD.WIDE.U32 …']:['单次加法    sm_89','0080  IADD3 R7, R0, R7, RZ','','数组加法    sm_89','00D0  IADD3 R9, R4, R3, RZ','00E0  STG.E [R6.64], R9'],(load?[2,3,4,5]:[1,4,5,5])[q],load?'i = '+v.index:['R7   /   R9','R9 = 57','C[9] = 57','设备数组'][q],(load?['块号与块内编号','10 ≥ 10','跳过加载与存储','9 < 10，继续执行']:['两次独立编译','38 + 19 + 0','设备数组写入','CPU 发起，GPU 写入'])[q],(load?['2 × 4 + 2','P0 = 1','EXIT','P0 = 0']:['IADD3','R9 ← 57','C + 36 B','C[9] = 57'])[q],990,t);
  return true;
 }
 return false;
}
