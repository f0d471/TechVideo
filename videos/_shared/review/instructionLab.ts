import {type Scene,track,slab,blue,green,clay,ink,gray,ivory,rect,line,text,center,dot} from './labInk';
import {addOne,arithmeticRuns} from './labState';

export function instructionLab(s:Scene){
 const {id,q,t,age,span}=s;
 if(id==='carryPair'){
  text('x86-64    /    ADD   32 bit',140,241,32,gray);
  for(const [i,name] of ['输入','结果','CF   进位','ZF   零','OF   溢出'].entries())center(name,[366,851,1240,1440,1640][i],341,31,gray);
  for(const [i,n] of ([0xffffffff,0x7fffffff] as const).entries()){
   const {value,cf,zf,of}=addOne(n),Y=452+i*142;
   slab(366,Y,415,n.toString(16).toUpperCase()+' + 1',ink,43);
   track(590,Y,654,Y,t);
   slab(851,Y,336,value.toString(16).toUpperCase().padStart(8,'0'),blue,44);
   if(q>0||t>.6)[cf,zf,of].forEach((v,j)=>slab(1240+j*200,Y,160,''+v,v?clay:gray,43));
  }
  center(['符号位以外的进位与有符号溢出','本机读回   /   32 位加法与标志','高 32 位    00000002 + CF → 00000003       低 32 位    00000000','编译器还要检查后续指令读取哪些标志'][q],960,763,39,ink,1660);
  return true;
 }
 if(id==='stackPath'){
  const listing=['mov  [rbp−4], edi','mov  [rbp−8], esi','mov  edx, [rbp−4]','mov  eax, [rbp−8]','add  eax, edx'];
  const opt=q===4,k=opt?-1:q===0?-1:q===3?4:(q-1)*2+Number(age>span*.46);
  rect(136,243,674,560,ink);
  text(opt?'GCC   -O2':'GCC   -O0',186,306,34,ivory);
  (opt?['lea  eax, [rdi+rsi]','ret']:listing).forEach((v,i)=>{
   const y=403+i*81;
   if(i===k||opt&&i===0)rect(149,y-33,648,67,'#31536a');
   text(v,184,y,39,i===k||opt&&i===0?'#f4d076':ivory);
  });
  const xs=[1107,1542];
  xs.forEach((x,i)=>{
   slab(x,306,314,i?'ESI   20':'EDI   10',clay);
   if(q>0&&!opt){
    track(x,362,x,444,t);
    slab(x,507,372,'[rbp−'+(i?8:4)+']   '+(k>=i?i?'20':'10':'…'),k>=i?blue:gray);
    if(q>=2){track(x,564,x,645,t);slab(x,701,314,k>=2+i?i?'EAX   20':'EDX   10':'…',k>=2+i?clay:gray)}
   }
   if(opt)track(x,369,1324,557,t);
  });
  if(q===0)center('函数入口  /  整数参数',1324,530,39);
  if(q===1)center('栈帧内的两个四字节位置',1324,695,35);
  if(q===3||opt)slab(1324,opt?622:815,644,'EAX    ←    '+(opt?'10 + 20':'20 + 10')+'    =    30',green,36);
  return true;
 }
 if(id==='twoBuilds'){
  text('sm_89   /   两份独立的反汇编记录',135,236,32,gray);
  for(const [i,r] of arithmeticRuns.entries()){
   if(i&&q===0)continue;
   const y=373+i*241;
   text(r.source,146,y,41,i?green:blue);text(i?'数组运算':'单次加法',146,y+67,30,gray);
   rect(536,y-65,1210,199,ink);
   text(r.at+'    '+r.op,600,y,44,q===i?'#f6d275':ivory);
   text(i?'00E0    '+r.write:'0090    '+r.write,600,y+79,41,q===2&&i?'#f6d275':ivory);
   if(q===i)line(600,y+31,600+781*t,y+31,clay,4);
  }
  if(q===3)center('下一项实验   /   hello.cu   ·   只打印编号',960,822,32,ink);
  return true;
 }
 if(id==='compiler'){
  const run=[['hello.cu','设备编译','PTX','ptxas','CUBIN'],['主机代码','CUDA 语法转换','标准 C++','主机编译','目标文件']];
  const count=[2,3,5,5][q];
  run.forEach((a,i)=>{
   const y=i?708:325;
   if(i&&q<3)return;
   for(let j=0;j<count;j++){
    const X=239+j*358;
    if(j)track(X-202,y,X-158,y,j===count-1?t:1);
    slab(X,y,295,a[j],i?green:j%2?ink:blue,35);
   }
  });
  if(q===3){
   track(1671,382,1671,468,t);slab(1671,528,296,'fatbinary',clay);
   track(1510,528,955,650,t,clay);
   text('启动语法   <<< … >>>   →   主机调用',131,525,36,ink);
  }else center(['设备与主机分别编译','虚拟寄存器   /   设备程序','目标 sm_89   /   设备代码与元数据'][q],960,645,43,ink);
  return true;
 }
 if(id==='flags'){
  const b=q===3,flags=addOne(b?0x7fffffff:0xffffffff);
  center(b?'例二    0x7FFFFFFF + 1':'例一    0xFFFFFFFF + 1',960,242,40);
  const k=q===0?0:q===1?Math.min(32,Math.ceil(32*age/(span*.86))):q===2?32:Math.min(32,Math.floor(32*age/(span*.5)));
  for(let j=0;j<32;j++){
   const x=259+j*48;
   slab(x,386,44,b&&j===0?'0':'1',blue,30);
   if(32-j<=k)slab(x,651,44,String(flags.value>>>31-j&1),green,30);
  }
  center('+ 1',1732,502,34,ink);line(115,561,1799,561,ink,3);
  if(k===32){slab(163,651,76,String(flags.cf),clay);center('CF = '+flags.cf+'           ZF = '+flags.zf+'           OF = '+flags.of,960,797,43)}
  else if(k)dot(1747-k*48,530,11,clay);
  return true;
 }
 return false;
}
