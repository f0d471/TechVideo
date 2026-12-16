import {type Scene,seq} from '../unit1/model';
import {center,blue,green,clay,ink,gray,arrow,text,tile} from '../unit1/ink';
import {code} from './guide';
import {decodeAdd,atIndex} from './flow';
import {vector} from '../unit1/objects';
export function machine(s:Scene){
 const {q,id}=s;
 if(id==='start3'){vector(s,10,[-1,0,9][q],true,true);return true}
 if(id==='compile'||id==='compiler'){
 const host=id==='compile';
 const steps=host?['源代码','预处理与编译','汇编','链接']:['CUDA C++','虚拟指令','设备机器码','打包'];
 const samples=host?['add.c','add.s','add.o','app']:['vecAdd.cu','PTX','sm_89.cubin','fatbinary'];
 const command=host?['unsigned add(unsigned a, unsigned b) { return a + b; }','gcc -E add.c     →     gcc -S add.c','gcc -c add.c     →     objdump -d -Mintel add.o','gcc main.o add.o -o app']:['CPU    main()                           GPU    vecAdd()','CUDA C++   →   PTX   →   ptxas','CUBIN    /    IADD3 R7, R0, R7, RZ','主机目标文件  +  设备映像   →   应用程序'];
 for(let j=0;j<=q;j++){
 const x=293+j*441;
 if(j)arrow(x-261,456,x-185,456,clay,4);
 center(steps[j],x,307,38,j===q?blue:gray);tile(x,456,336,116,samples[j],j===q?blue:ink,true,40)
 }
 center(command[q],960,680,45,ink,1660);
 if(host&&q===1)center('预处理输出 .i      /      目标汇编 .s',960,806,32,gray);
 return true}
 if(id==='register'||id==='change'){
 const demo=id==='change',swap=demo&&q>0;
 const a=demo&&!q?19:10,d=demo&&!q?38:20;
 const b=swap?194:208,r=decodeAdd(b,a,d),x=swap?1405:514;
 center(demo?['01 D0     11 010 000','01 C2     11 000 010','ADD EDX, EAX'][q]:q===2?'ADD EAX, EDX':'32 位整数加法',960,241,50,ink);
 for(const [j,u] of [514,1405].entries()){
 center(j?'EDX':'EAX',u,345,37,clay);
 tile(u,448,272,104,j?d:a,clay,true,53);
 arrow(u,520,960+(j?1:-1)*145,602,gray,4)
 }
 tile(960,609,228,99,'+',blue,true,60);
 const show=demo?q!==1:q===2;
 if(show){arrow(960,673,x,763,green,4);tile(x,813,389,85,(swap?'EDX':'EAX')+'  ←  '+(swap?r.edx:r.eax),green,true,42);
 center(swap?'EAX = '+a:'EDX = '+d,swap?514:1405,813,39,gray)}
 else center(q?'寄存器读取':'输入与结果',960,797,43,blue);
 return true}
 if(id==='qualify'){
 code(['__host__ void run() {','  vecAdd<<<3,4>>>(A,B,C,n);','}','__global__ void vecAdd(...)','__device__ unsigned local_id()','__host__ __device__','unsigned add(unsigned a, unsigned b)'],[0,3,4,5][q],['主机函数','核函数','设备函数','两种编译目标'][q],['CPU 执行','主机发起，GPU 执行','设备上的函数调用','各自使用本地版本'][q],['run()','vecAdd<<<3,4>>>','local_id()','CPU  /  GPU'][q]);return true}
 if(id==='launch'){
 code(['hello_gpu<<<1,4>>>();','cudaGetLastError();','cudaDeviceSynchronize();','// GPU: printf(...)'],[0,3,2,1][q],['主机启动','设备端缓冲','同步与检查','按编号验证'][q],['CPU 可以继续执行','记录输出参数','等待设备完成','逐个比较结果'][q],['1 × 4','printf','0   1   2   3','C[i] = A[i] + B[i]'][q]);return true}
 if(id==='bounds'||id==='index'){
 const bound=id==='bounds';
 center(bound?'if (i < n)   C[i] = A[i] + B[i];':q===0?'for (i = 0; i < 10; ++i)':q<3?'threadIdx.x':'i = blockIdx.x * blockDim.x + threadIdx.x',960,264,49,blue);
 for(const i of seq(12)){
 const g=Math.floor(i/4),u=atIndex(i),x=181+136*i+45*g;
 if(!bound&&q<2&&i>=(q?4:10))continue;
 if(i%4===0&&(bound||q>0))text('Block '+g,x-50,382,34,gray);
 const on=bound?u.active:q===3?i===9:q===2?i%4===0:true;
 tile(x,509,114,104,q===0&&!bound?i:i%4,blue,on,41);
 arrow(x,584,x,645,gray,3);
 center(!bound&&q===2?i%4:!bound||u.active?i:'退出',x,701,35,on?green:clay)
 }
 center(bound?['3 × 4 = 12','0 ≤ i < 10','容量 12    /    有效长度 10','i ≥ 10    →    EXIT'][q]:['10 个独立输出','块内编号','重复下标','2 × 4 + 1 = 9'][q],960,834,42,ink);return true
 }
 if(id==='walk'){
 code(['0030   IMAD      R6, R6, …, R3','0080   IMAD.WIDE R4, R6, …','0090   IMAD.WIDE R2, R6, …','00A0   LDG.E     R4, [R4.64]','00B0   LDG.E     R3, [R2.64]','00C0   IMAD.WIDE R6, R6, …','00D0   IADD3     R9, R4, R3, RZ','00E0   STG.E     [R6.64], R9'],[0,1,3,5][q],['下标','输入地址','加载','输出地址'][q],['R6 = 2 × 4 + 1','B + 36 B   /   A + 36 B','R4 = 38   R3 = 19','R7 : R6'][q],['9 × 4 B = 36 B','IMAD.WIDE','LDG.E','C + 36 B'][q],1110);return true}
 if(id==='trace'||id==='store'){
 const load=id==='trace',v=atIndex(load&&q<3?10:9);
 code(load?['0010  S2R    R6, SR_CTAID.X','0020  S2R    R3, SR_TID.X','0030  IMAD   R6, R6, c[…], R3','0040  ISETP.GE.U32.AND P0, …','0050  @P0 EXIT','0080  IMAD.WIDE.U32 …']:['单次加法    sm_89','0080  IADD3 R7, R0, R7, RZ','','数组加法    sm_89','00D0  IADD3 R9, R4, R3, RZ','00E0  STG.E [R6.64], R9'],(load?[2,3,4,5]:[1,4,5,5])[q],load?'i = '+v.index:['R7   /   R9','R9 = 57','C[9] = 57','主机数组'][q],(load?['块号与块内编号','10 ≥ 10','跳过加载与存储','9 < 10，继续执行']:['两次独立编译','38 + 19 + 0','设备数组写入','两份独立的存储'])[q],(load?['2 × 4 + 2','P0 = 1','EXIT','P0 = 0']:['IADD3','R9 ← 57','C + 36 B','result[9] = ?'])[q]);
 return true
 }
 return false
}
