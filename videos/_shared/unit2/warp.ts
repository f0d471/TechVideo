import {type Frame,c,ink,ivory,green,blue,clay,gold,gray,screen,rect,text,center,tile,line,label,arrow,poly,dot,bench,grad,seq,paper,asm,lines,note,colors,code,chip,photo,lattice,bits,signal,warp,reductions,mask,collect,two,schedule} from './kit';
export function warpView(s:Frame){
const {id,q,u,r,t}=s;
if(id==='one'||id==='simt'){
 const sim=id==='simt';
 const indices=sim?[0,1,2,9]:[0,1,2,3];
 tile(935,302,sim?890:580,81,sim?'IADD3   R9, R2, R5, RZ':q===2?'标量　/　一次一对':'ADD',ink,true,41);
 for(const j of seq(4)){
 const i=indices[j],x=319+j*423,on=sim?i===9||i===0:q!==2||j===Math.min(3,Math.floor(r*4));
 line(935,346,935,383,gray);line(319,383,1588,383,gray);arrow(x,383,x,403,on?blue:gray);
 center((sim?'线程 ':'元素 ')+i,x,439,25,gray);
 tile(x-92,527,158,89,sim?'R2  '+(10+i):10+i,blue,on,34);tile(x+92,527,158,89,sim?'R5  '+(20+2*i):20+2*i,blue,on,34);
 poly([[x-145,604],[x-62,604],[x,645],[x+62,604],[x+145,604],[x+77,704],[x-77,704]],on?ink:'#abb3b5');
 center('+',x,666,46,ivory);tile(x,792,232,81,u>.44?(sim?'R9   ':'')+(30+3*i):'',green,on,40)}
 label(sim?'sum.sass　/　选取四条线程':'相同操作，各自的数据',sim?'寄存器号相同　·　线程状态独立':'逻辑数据通路');return}
if(id==='carry'){
 const a=[1,2,10,4294967295],b=[2,3,20,1];
 for(const i of seq(4)){let x=350+i*402;
 center('元素 '+(3-i),x,289,31,gray);
 for(const [j,v] of [a[i],b[i],i===3?0:a[i]+b[i]+(i===2&&q===1?1:0)].entries())tile(x,397+148*j,387,98,v, j===2?green:blue,true,43)
 if(i&&q>1)line(x-201,325,x-201,759,clay,6)}
 text('+',92,543,45);line(97,620,1803,620,ink,3);
 if(q===1){arrow(1510,790,1510-u*262,790,clay);center('进位 +1',1382,830,30,clay)}
 label(q===1?'128 位整数　/　进位穿过边界':'4 × 32 bit　/　分段计算','每个元素保留低 32 位');return}
if(id==='packed'){
 const a=code['vec.txt'].filter(x=>/paddd|lea |<add/.test(x)).map(x=>x.trim().replace(/\s+/g,' '));
 paper('x86-64　/　objdump -d -Mintel',q?a:['typedef unsigned vec','    __attribute__((vector_size(16)));','vec add4(vec a, vec b) {','    return a+b;','}'],[1,3,1,1][q]);
 for(const j of seq(3)){const n=q===1?1:4;for(let i=0;i<n;i++)tile(1257+i*153,393+j*161,137,92,[10+i,20+2*i,30+3*i][j],j===2?green:blue,true,42)}
 label('vec.c　/　GCC -O2 -msse2 -mno-avx',q===1?'LEA　/　一个整数':'PADDD　/　四个双字');return}
if(id==='lanes'){
 if(!q){photo('eth',92,256,1045,590);note(['32 个元素','8 条通路','4 批输入','延迟另计'],1)}
 else {for(let i=0;i<4;i++){text('第 '+(i+1)+' 批',111,366+i*129,33);
 for(let j=0;j<8;j++)tile(383+j*118,366+i*129,100,92,8*i+j,j===0?clay:blue,i<1+u*3,38);
 text('拍 '+(i+1)+' → '+(i+3),1390,366+i*129,38,i===3?green:ink)}
 }
 label('ETH Zürich　·　Lec 29a　/　PDF 89','四批 × 八条通路　·　三拍延迟为假设');return}
if(id==='crossrow'){
 const a=code['observed.txt'].slice(7,11).flatMap(l=>l.split(' ').map(Number));
 for(const i of seq(20))center(i,234+i*79,317,25);
 for(const j of seq(4)){center('y = '+j,113,410+j*108,27);
 for(const i of seq(20)){const v=warp(i,j,20);
 tile(234+i*79,410+j*108,72,91,a[v.i],colors[v.bundle],v.i<([20,32,64,80][q])*u,33)}}
 center(['t = 20y + x','20 + 11 = 31','20 + 12 = 32　→　lane 0','lane = t mod 32'][q],960,839,40);
 label('实测　/　coords　·　20 × 4','同色属于同一束　·　格内为 lane ID');return}
if(id==='shuffle'){
 for(const i of seq(16)){
 const x=170+i*104;
 tile(x,355,93,88,i+16,blue,true,32);
 arrow(x,427,x,427+u*156,gray,3);dot(x,427+u*156,7,clay);
 tile(x,665,93,88,i,green,true,32)}
 center(['上半组提供原始值','lane i  ←  lane ( i + 16 )','lane 20 + 16 ≥ 32　→　返回自身','参与范围   0xFFFFFFFF'][q],960,811,41,ink);
 label('__shfl_down_sync　/　宽度 32','箭头从来源指向接收者');return}
if(id==='reduce'){
 const a=reductions();
 if(q===3){paper('exchange.sass　/　交换指令',asm('exchange',['0040','0060','0080','00b0','00e0']),Math.floor(r*5));note(['16 → 8 → 4 → 2 → 1','lane 0','16 × 51','实测结果　816'],3)}
 else{
 const n=q===0?1:q===1?(r<.57?2:3):r<.37?4:5;
 for(let j=0;j<=n;j++){let y=288+j*102;const arr=a[j];text(j? 'Δ '+arr.length:'输入',98,y,28,gray);
 for(let i=0;i<arr.length;i++){const x=284+i*46;tile(x,y,43,68,arr[i],i?blue:clay,j!==n||i<arr.length*u,arr[i]>99?20:26)}
 if(j>0)text(a[j-1][0]+' + '+a[j-1][arr.length]+' = '+arr[0],1150,y,35,clay)
 }}
 label('只跟踪下一轮所需的低半组','10 + 11 + … + 41　=　816');return}
if(id==='issue'){
 paper('sum.sass　·　sm_89',asm('sum',['0080','0090','00a0','00b0','00c0']),q===0?[0,1]:q===1?2:3);
 note(['R2, R5　←　加载','R7:R6　输出地址','R9　等待两个源','其他束能先做吗？'],q);
 label('CUDA 13.3.73　/　probe.cu','指令顺序　·　未测周期');return}
throw Error(id)
}
