import {type Scene,seq} from '../unit1/model';
import {center,blue,green,clay,ink,gray,ivory,gold,arrow,text,tile,bench,rect,line,dot} from '../unit1/ink';
import {copyAt,atIndex} from './flow';
import {code} from './guide';
function memoryPanel(x:number,title:string,sub:string,val:string,col:string,bytes:string[],hot:boolean){
 rect(x,262,720,446,'#fffdf8');
 rect(x,262,720,10,col);
 text(title,x+36,326,38,col,'left',648);
 text(sub,x+36,382,26,gray,'left',648);
 rect(x+36,422,648,132,hot?col:'#1a3242');
 center(val,x+360,488,68,ivory,600);
 bytes.forEach((b,k)=>{
  const bx=x+36+k*166;
  rect(bx,584,150,74,'#e8e4da');
  center('+ '+(36+k)+' B',bx+75,606,19,gray);
  center(b,bx+75,638,28,hot?col:ink);
 });
}
export function storage(s:Scene){
 const {id,q,t}=s;
 if(id==='start4'||id==='close'){
  const intro=id==='start4';
  const copied=q>=1;
  const hostVal=intro?(copied&&t>.45?'00000039':'FFFFFFFF'):(q>=1?'00000039 (57)' :'FFFFFFFF');
  const devVal=intro?'00000039':'00000039 (57)';
  const hostBytes=copied&&(!intro||t>.45)?['39','00','00','00']:['FF','FF','FF','FF'];
  const devBytes=['39','00','00','00'];
  memoryPanel(112,'主机内存   /   result[9]','CPU 直接读取 · 第 10 项（偏移 36–39 B）',hostVal,blue,hostBytes,copied);
  memoryPanel(1088,'设备显存   /   C[9]','GPU 写入目标 · 19 + 38 = 57',devVal,green,devBytes,!intro||q===0);
  if(intro&&q>=1){
   const ax=1072-224*Math.min(1,t*1.35);
   arrow(1072,488,ax,488,clay,6);
   dot(ax,488,9,gold);
   center('48 B',960,444,30,clay);
  }else if(!intro&&q===1){
   const ax=1072-224*Math.min(1,t*1.35);
   arrow(1072,488,ax,488,clay,6);
   center('D2H',960,444,30,clay);
  }else{
   line(848,488,1072,488,'#15293840',3);
   center(intro?'独立存储':'不同路径',960,444,26,gray);
  }
  center(intro?['同步后主机仍读到 FFFFFFFF','cudaMemcpy(result, C, 48 B) → 00000039','两份存储 · 复制边界 · 完成顺序'][q]:['设备继续计算 → 直接读 C[9]','主机打印 → 需覆盖 [36, 39] 且等待完成','八次计算共用同一份设备存储'][q],960,796,42,blue);
  return true;
 }
 if(id==='location'){
  const n=[4,36,12,40][q],lit=Math.ceil(n*Math.max(.12,t));
  for(let i=0;i<12;i++){
   const x=116+i*141;
   center('C['+i+']',x+62,345,28,i===9?clay:ink);
   for(let j=0;j<4;j++){
    const off=i*4+j,on=off<lit;
    rect(x+31*j,409,29,121,on?off>=36?green:blue:'#cccac6');
    if(i===9||i===0)center(off,x+31*j+15,474,20,on?ivory:ink);
   }
   center('+'+i*4,x+62,575,28,gray);
  }
  center(['32 bit  =  4 B','9 × 4 B  =  36 B','12 B  =  3 × 4 B','40 B    →    [36, 39]'][q],960,740,60,blue);return true;
 }
 if(['first','second','wait','copy'].includes(id)){
  const first=id==='first',second=id==='second',copy=id==='copy';
  const sent=copy&&q>=2,valid=first?q>=2?8:0:second&&q<2?0:10;
  const host=sent?10:first?q>=3?8:-1:8;
  for(let j=0;j<2;j++){
   const x=494+j*932,col=j?green:blue,n=j?valid:host;
   center(j?'设备   C[9]':'主机   result[9]',x,266,40,col);
   const view=bench(x,484,86,j?-.09:.09,1.05,29);
   view.shade(0,0,0,7.42,3,.4);view.slab(0,0,0,7.42,3,.37,col);
   center(n<0?'—':n===10?'57':copyAt(0),x,452,n===10?108:81,ivory);
   for(let i=0;i<12;i++){
    const u=x+(i-5.5)*64;center(i,u,733,25,i===9?clay:gray);tile(u,796,58,56,n<0?'':i<n?atIndex(i).value:'FF…',i===9?gold:col,n>=0,24);
   }
  }
  if(copy||first&&q===3){
   const endX=1247-551*(q===1?t:1);
   arrow(1250,632,endX,632,clay,5);
   dot(endX,632,8,gold);
   center('48 B',960,578,33,clay);
  }else center(first?['cudaMemset(C, 0xff, 48)','FF FF FF FF','n = 8'][q]:second?['n = 10','2 × 4 + 1','STG.E   [R6.64], R9','i < 10'][q]:['cudaDeviceSynchronize()','C[9] = 57','printf    result[9]','等待完成'][q],960,645,36,clay);
  return true;
 }
 if(id==='access'){
  code(['unsigned a[12];','unsigned *A;','cudaMalloc(&A, sizeof a);','cudaMemcpy(A, a, sizeof a,','  cudaMemcpyHostToDevice);'],[1,2,0,3][q],['地址映射','本机设备属性','可访问范围','独立分配'][q],['指针与访问权限','pageableMemoryAccess = 0','平台能力与分配方式','设备地址与主机地址'][q],['CPU   /   GPU','RTX 4060 Laptop','映射与迁移','A   ←   a'][q],990,t);return true;
 }
 if(id==='reserve'){
  const lim=Math.max(1,Math.ceil(t*12));
  for(let j=0;j<3;j++){
   const y=320+j*205;text(['a','b','result'][j],96,y,36);
   for(const i of seq(12)){
    const x=345+125*i;const a=atIndex(i);
    if(!j)center(i,x,y-91,28,gray);
    tile(x,y,113,92,j===2?'—':j?a.b:a.a,i>=10?clay:i>=8?green:blue,(!q||i<10)&&i<lim,35);
   }
  }
  center(['12 × 4 B = 48 B','n = 8     →     n = 10','保护位置   [10]   [11]'][q],960,854,40,ink);return true;
 }
 return false;
}
