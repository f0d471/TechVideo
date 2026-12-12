import {type Scene,seq,smooth,med,cost,exposure} from './model';
import {sampleAt} from '../../unit1-03/model/sim';
import samples from '../../unit1-04/model/refs/timings.json';
import {c,ink,blue,gray,green,clay,gold,ivory,text,center,line,tile,arrow,rect,dot,poly,grad,screen,bench,halftone} from './ink';
import {label} from './ink';
import {pair,focus,deck,stages} from './objects';
const pretty=(v:number)=>v===0xffffffff?'FF…':String(v);
function trace(s:Scene){
 const {id,q,t,p}=s,one=id==='first',two=id==='second',wait=id==='wait',copy=id==='copy';
 const reached=(word:string)=>s.f>=(s.seg.captions?.find(x=>x.text.includes(word))?.startFrame??s.end);
 const done=one?reached('前八格'):two?reached('把结果写入设备数组'):true;
 const back=one?reached('所以主机'):copy&&reached('返回后');
 const {host,device}=exposure(one?8:10,done,back);
 const read=(v:number)=>v===0xffffffff?'FFFFFFFF':String(v);
 const focusDevice=two||one&&!back||wait&&q<=1;
 // The values are state transitions. The traveling indicator represents the copy range,
 // never an observable ordering of individual writes by a DMA engine.
 const sending=(copy&&q<2||one&&q===2)&&!back;
 for(const [j,row] of [host,device].entries()){
   const x=492+j*942,on=focusDevice?j===1:j===0;
   const col=j?green:blue;
   const val=row?read(row[9]):'—';
   center(j?'设备   /   C[9]':'主机   /   result[9]',x,272,40,col);
   const a=bench(x,507,88+(on?5:0),j?-.11:.11,1.04,30);
   a.shade(0,0,0,7.38,3.35,.45);a.slab(0,0,0,7.38,3.35,.34,on?col:'#46565b');
   center(val,x,475,val==='57'?133:89,on?ivory:'#e0e4e1',630);
   for(const i of seq(12)){
    const X=x+(i-5.5)*64;
    const hot=i===9;
    center(i,X,745,21,hot?clay:gray);
    tile(X,798,58,53,row?pretty(row[i]):'',hot?gold:col,!!row,25)
   }
 }
 if(sending){
   arrow(1059,506,860,506,blue,6);text('48 B',959,435,36,ink,'center');
   const end=s.seg.captions?.find(x=>x.text.includes(one?'所以主机':'返回后'))?.startFrame??s.end;
   const move=one?t:smooth((s.f-s.start)/(end-s.start));
   dot(1052-move*174,506,9,gold)
 }else if(wait){
   line(960,290,960,841,'#3048526b',2,[6,12]);center('≠',960,518,82,clay)
 }
 if(two&&q===2){
   rect(594,647,732,64,ink);
   center(reached('存储指令')?'STG.E   [R6.64], R9':'IADD3   R9, R4, R3, RZ',960,678,33,ivory);
 }
 label(one?'第一轮   /   n = 8':wait?'同步成功   /   尚未回传':copy?'设备 → 主机   /   48 B':'第二轮   /   n = 10',
 one?'FF… = 0xFFFFFFFF    ·    整组复制 12 格':two?'2 × 4 + 1 = 9     /     19 + 38 = 57':wait?'主机值为实测，设备值由程序和回传结果推得':!back?'箭头表示复制范围，不表示写入顺序':'0x39 = 3 × 16 + 9 = 57')
}
function timing(s:Scene){
 const {q,t}=s;
 const X=485,d=30;
 for(const j of seq(9)){
  const x=X+j*d*5;line(x,340,x,753,'#717f8052',1);
  center(j*5,x,300,26,gray)
 }
 text('ms',1756,300,28,gray);
 const sets=[samples.roundtrip,samples.resident];
 for(const [j,series] of sets.entries()){
  const y=430+j*215,col=j?green:blue;
  text(j?'设备常驻':'逐轮往返',116,y,44,col);
  const sorted=[...series].sort((a,b)=>a-b);
  const m=med(series);
  if(q>=1){
    const L=q===1?t:1;
    rect(X,y-26,d*m*L,53,col+'4a');line(X,y+27,X+d*m*L,y+27,col,3);
    for(const i of seq(11)){
     const x=X+d*sorted[i]*L;
     dot(x,y+(i-5)*10,6,col)
    }
    if(q>=2){
     line(X+d*m,y-64,X+d*m,y+58,col,4);
     text(m.toFixed(4)+' ms',X+d*m,y+98,32,col,'center')
    }
  }
 }
 if(q===0)center('2 轮预热   +   11 轮交替计时',1100,539,55);
 if(q>=1)center(q===3?'中位数之比    '+(med(sets[0])/med(sets[1])).toFixed(2)+' ×':'计时范围   /   首次上传到最后回传结束',960,818,44,ink);
 label('RTX 4060 Laptop   /   WSL   /   锁页内存','点为各轮时间，竖线为中位数   ·   不含分配与校验')
}
export function memory(s:Scene){
 const {q,t,id,p}=s;
 if(id==='mystery'){
  if(q===0||q===3){pair(s,'主机   /   result[9]','设备   /   C[9]');center(q===0?'19  +  38  =  57':'两次读取之间发生了什么？',960,261,47,blue)}
  else {
   screen(98,245,1710,591);
   text('result[9]    /    主机实测',200,354,38,ivory);
   text('FFFFFFFF',189,541,120,q===1?gold:ivory);
   if(q===2){arrow(903,537,1180,537,gold);center('57',1470,530,208,gold);text('0x00000039',1470,721,34,ivory,'center')}
   else text('cudaDeviceSynchronize()    →    cudaSuccess',195,717,38,ivory)
  }
  label('同一组输入   /   第二轮 n = 10','CUDA 13.3    ·    sm_89');return
 }
 if(id==='reserve'||id==='route'){
  const send=id==='route';
  if(send&&q<=1){
    deck(s,['cudaMemcpy(','  A,','  a,','  sizeof a,','  cudaMemcpyHostToDevice',');'],q===0?Math.min(4,1+Math.floor(t*4)):3,'48 B','主机 a  →  设备 A','12 × sizeof(unsigned)',937);
    label('目的地址在前，源地址在后','两个输入分别复制   ·   源数据保留');return
  }
  const n=q===2&&t<.55?8:10;
  for(const j of seq(send?2:3)){
   const Y=362+j*180;
   text((send?['a','A']:['A','B','C'])[j],98,Y,43,ink);
   for(const i of seq(12)){
    const x=258+i*135;
    if(!j)center(send?'+'+i*4:i,x,266,26,gray);
    tile(x,Y,122,103,send?sampleAt(i).a:'4 B',send&&i===9?gold:j===2?green:blue,send||q<2||i<n,35)
   }
  }
  if(send){center('9 × 4 B = 36 B',960,724,62);center('起点不同   /   偏移相同',960,820,36,blue)}
  label(send?'数组 a 与 A 的字节偏移':'分配容量   /   每组 12 格',send?'两份输入都在循环外复制':'逻辑长度 n   /   第一轮 8，第二轮 10');return
 }
 if(id==='address'){
   const lines=['unsigned *A;','cudaError_t status =','  cudaMalloc(&A, sizeof a);'];
   text(lines[0],112,301,40);if(q>0){text(lines[1],112,390,40);text(lines[2],112,471,40,blue)}
   const a=bench(1341,542,120,-.18+.12*p,.98);
   a.shade(0,0,0,6.12,3,.46);a.slab(0,0,0,6.12,3,.48,blue);
   center(q>=3?'设备地址':'尚未赋值',1340,493,49,ivory);
   center('主机指针变量 A',1340,775,37,blue);
   if(q>1){arrow(422,516,422,689,clay);text('&A   /   变量自身的地址',108,767,43,clay)}
   label('返回值   /   cudaError_t','分配空间与复制内容是两步');return
 }
 if(id==='access'){
  focus(s,['指针值','pageableMemoryAccess = 0','设备分配与显式复制','平台、分配与映射'],['地址数值不能证明可访问','本机查询结果','统一内存能力因系统而异','可访问性与速度是两个问题']);
  label('NVIDIA GeForce RTX 4060 Laptop GPU','WSL    ·    cudaDeviceGetAttribute');return
 }
 if(['first','second','wait','copy'].includes(id)){trace(s);return}
 if(id==='streams'){
  const seqs=['提交核函数','等待完成','同步回传','主机读取'];
  for(const j of seq(2)){
   const y=410+j*286;
   text(j?'只取最终结果':'实验观察路径',107,y-107,35);
   const list=j?[0,2,3]:[0,1,2,3];
   list.forEach((k,i)=>{
    const x=273+k*451;
    if(i)arrow(273+list[i-1]*451+166,y,x-164,y,gray);
    tile(x,y,312,106,seqs[k],k===1?gold:k===2?green:blue,j===0||q>0,39)
   });
  }
  label('同一默认流   /   同步式 D2H','跨流或异步复制需另查完成条件');return
 }
 if(id==='bus'){
   stages(s,['主机内存','锁页暂存','传输','设备内存'],['可分页输入','可能需要','PCIe','最终目标'],[2,2,1,3][q]);
   label('DMA   /   一种可能的数据通路','未测量总线事务次数和分包方式');return
 }
 if(id==='control'){
   stages(s,['主机','命令队列','设备通知','设备执行'],['组织请求','操作和地址','MMIO 示例','复制或计算'],[0,1,2,3][q]);
   label('控制路径示意   /   具体实现因驱动而异','通知不是数组内容   ·   异步语义见 CUDA 接口');return
 }
 if(id==='scale'||id==='volume'){
   const volume=id==='volume';
   if(!volume&&q<2){
    const a=sampleAt(9);const steps=q===0?1:Math.max(1,Math.ceil(t*8));
    center('A[9] = 19      B[9] = 38',960,325,47);
    for(const i of seq(9)){
     const x=190+i*192;
     if(i<8)arrow(x+70,548,x+120,548,gray,3);
     tile(x,548,136,116,i<=steps?a.a+i*a.b:'',i===steps?gold:blue,i<=steps,44);
     center(i===0?'初值':'+'+a.b,x,683,30,gray)
    }
    center('19  +  '+steps+' × 38  =  '+(a.a+steps*a.b),960,812,47);
   }else{
    for(const j of seq(2)){
      const y=390+j*301,color=j?green:blue;
      text(j?'设备常驻':'逐轮往返',105,y-99,36,color);
      for(const i of seq(8)){
        const x=231+i*181;
        tile(x,y,152,78,i+1,color,true,31);
        if(!j||!i)arrow(x-41,y-66,x-41,y-43,blue,4);
        if(!j||i===7)arrow(x+41,y+46,x+41,y+81,clay,4);
        if(j&&i<7)arrow(x+76,y,x+101,y,green,3);
      }
      text(cost(8,!!j)+' MB',1820,y,44,color,'right',218);
    }
    center('一次往返    /    16 MB + 16 MB + 16 MB',966,829,34,ink)
   }
   label('4,000,000 个元素   /   8 次相同加法','按请求字节计，1 MB = 1,000,000 B');return
 }
 if(id==='measure'){timing(s);return}
 pair(s,'主机   /   输出结果','GPU   /   继续计算');
 center(['57 交给谁？','依赖  →  下标  →  指令','谁将使用下一份结果？','下一站   /   SM 的资源限制'][q],960,260,48,ink);
 label('第一单元   /   从工作到数据','计算机体系结构    ·    GPU')
}