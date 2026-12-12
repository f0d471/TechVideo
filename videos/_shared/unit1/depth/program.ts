import {type Scene,seq} from '../model';
import {c,line,arrow,dot,rect,text,center,tile,green,blue,clay,ink,ivory,gold,gray,label,screen,bench,poly,grad} from '../ink';
import {colors,script,stack} from './draw';
import {depthWeight,memorySegments,ringOffset} from './sim';
export function program(s:Scene){
const {q,t,id}=s;
if(id==='symbol'){
 script(['$ nm a.o','0000000000000000 T main','                 U puts','12: e8 00 00 00 00   call','13: R_X86_64_PLT32 puts-0x4','.rodata    47 50 55 00'],[1,2,4,5][q]);
 const y=435;center(['代码区已有定义','外部引用待解析','相对位移　/　4 B','只读字符串'][q],1488,330,42);
 for(const i of seq(q===3?4:5)){tile(1240+i*124,y+55,112,97,(q===3?['47','50','55','00','']:['E8','00','00','00','00'])[i],i===0?clay:blue,q===3?i<4:true,41)}
 if(q===3)['G','P','U','NUL'].forEach((v,i)=>center(v,1240+i*124,637,40,ink));
 else if(q===2){line(1310,610,1780,610,clay,4);center('0x13 ～ 0x16',1545,692,42,clay)}
 label('GCC 15.2　/　x86-64　·　-O0','symbol.c　→　nm + objdump -dr -Mintel');return
}
if(id==='flags'){
 const first=q!==3;
 for(let i=0;i<32;i++){const x=263+i*48;
 tile(x,346,43,66,i===0&&!first?0:1,blue,true,31);
 if(i===31)tile(x,457,43,65,1,blue,true,31);
 const lit=i>=32*(1-t);
 tile(x,629,43,66,i===0&&!first?1:0,green,lit,31)}
 center('+',146,461,54);line(121,532,1809,532,ink,4);tile(158,629,76,66,first?1:0,clay,true,36);
 center(first?'CF = 1       ZF = 1       OF = 0':'CF = 0       ZF = 0       OF = 1',968,780,47,ink);
 label(first?'0xFFFFFFFF + 1':'0x7FFFFFFF + 1','Intel SDM　ADD　/　32 位语义推演');return
}
if(id==='targets'){
 const names=['sm_89','compute_89','sm_89,compute_89'];
 ['-gencode  /  code','ELF','PTX','文件字节','运行编号'].forEach((v,i)=>text(v,[117,729,983,1243,1540][i],310,32,gray));
 for(let j=0;j<3;j++){
 if(j>q)continue; const y=432+136*j;
 rect(97,y-53,1710*t,106,j===q||q===3?'#ffffffbc':'#ffffff60');
 text(names[j],120,y,39);tile(764,y,150,68,j===1?0:2,blue,j!==1);tile(1018,y,150,68,+!!j,green,!!j);
 center([987528,979336,987528][j],1300,y,40,q===3&&j!==1?clay:ink);
 center('0 1 2 3',1620,y,39);
 }
 label('实测　/　nvcc 13.3.73　·　RTX 4060 Laptop','hello.cu　同一源码，分别检查 -lelf 与 -lptx');return
}
if(id==='linker'){
 for(const i of seq(2)){const y=369+i*315;tile(318,y,401,103,i?'helper.cu':'kernel.cu',blue);arrow(543,y,543+140*t,y);tile(879,y,313,102,i?'定义  f':'调用  f',clay,q>0&&!(q===3&&i===1));if(q>=2&&!(q===3&&i===1))arrow(1065,y,1317,526,green)}
 if(q>=2)tile(1530,527,384,110,q===3?'缺少 helper.o':'nvlink',q===3?clay:green);
 center(['跨文件引用设备函数','nvcc -arch=sm_89 -dc kernel.cu helper.cu','nvcc -arch=sm_89 kernel.o helper.o -o demo',"nvlink error : Undefined reference to '_Z14index_in_blockv'"][q],960,811,36);
 label('NVCC 手册　/　Separate Compilation','实测　/　sm_89 · kernel.cu + helper.cu');return
}
if(id==='events'){
 const order=[3,1,2,0];
 for(let i=0;i<4;i++){
 tile(310,330+i*141,312,82,'线程 '+order[i],blue,true,36);
 const y=330+(q>=2?order[i]:i)*141;arrow(499,330+i*141,499+752*t,330+i*141+(y-330-i*141)*t,colors[i],4);
 tile(1460,y,343,80,q>=2?'out['+order[i]+']':'记录 '+order[i],q>=2?green:clay)}
 label('一种可能的完成次序',q>=2?'写到固定下标　/　完成后按地址读取':'打印记录顺序无法复原执行时刻');return
}
if(id==='walk'){
 script(['0030  IMAD         R6, …','0080  IMAD.WIDE    R4, R6, …','0090  IMAD.WIDE    R2, R6, …','00a0  LDG.E        R4, [R4.64]','00b0  LDG.E        R3, [R2.64]','00c0  IMAD.WIDE    R6, R6, …','00d0  IADD3        R9, R4, R3, RZ','00e0  STG.E        [R6.64], R9'],[0,3,5,7][q],100,257,1060,582);
 center(q<2?'R6':'R7 : R6',1510,352,46,clay);center(q<2?'2 × 4 + 1 = 9':'C + 36 B',1510,494,61);
 arrow(1510,578,1510,578+88*t);
 center(['偏移  9 × 4 B','R4 = 38   R3 = 19','64 位输出地址','C[9]  ←  57'][q],1510,748,40,green);
 label('sm_89　/　vector.sass.txt　·　操作数节选','沿当前执行路径寻找上一次写入');return
}
if(id==='stride'){
 const ids=memorySegments(q>=2?8:1,q===1?1:0);
 for(const j of seq(32)){
 const x=153+(j%8)*209,y=316+Math.floor(j/8)*128;
 for(let k=0;k<8;k++){
 const addr=j*8+k;const active=ids.some((v,i)=>v===j&&i<32*t&&(q>=2?0:(i+q)%8)===k);
 rect(x+k*22,y,20,61,active?blue:'#c4c7bd')}
 center(j,x+87,y+83,25,ids.includes(j)?clay:gray)}
 center('32 × 4 B    /    '+new Set(ids).size+' 段 × 32 B',960,835,42);
 label('一次线程束读取　/　每小格 4 字节','CUDA Best Practices　·　合并访问，起点对齐');return
}
throw Error(s.id)
}
