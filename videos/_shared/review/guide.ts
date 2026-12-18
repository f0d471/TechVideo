import {type Scene} from '../unit1/model';
import {c,center,blue,clay,gray,ink,ivory,gold,green,line,dot,rect,text,screen,sourceFrame,poly} from '../unit1/ink';
import {treeView} from '../lecture';

const books=[
 [['NVIDIA  ·  Fermi','硬件分工的演变'],['NVIDIA  ·  Ada','专用电路与共享计算'],['CUDA 编程指南','从图形到数组']],
 [['GCC 15.2','编译输出'],['Intel SDM  ·  Vol. 2','加法指令编码'],['NVIDIA  ·  NVCC','主机与设备代码']],
 [['CUDA 编程指南','存储与复制'],['observe.cu  ·  节选','第十个元素'],['CUDA 优化指南','数据复用']]
];
export function guide(s:Scene,pages:HTMLImageElement[]){
 const {q,t,ep,id}=s;
 if(id==='sources'){
  books[ep-2].forEach(([name,role],j)=>{
   const x=111+584*j,on=q===j;
   c.save();c.globalAlpha=on?1:.62;
   if(pages[j])sourceFrame(pages[j],x,217,510,445);
   else{
    screen(x,217,510,445);
    const lines=ep===4?['cudaDeviceSynchronize();','printf("%08X", result[9]);','cudaMemcpy(result, C,','    sizeof result,','    cudaMemcpyDeviceToHost);','printf("%08X", result[9]);']:j===0?['g++  -O0  -S  -masm=intel','    add.cpp','', 'mov   edx, DWORD PTR -4[rbp]','mov   eax, DWORD PTR -8[rbp]','add   eax, edx']:['ADD','01  /r     ADD r/m32, r32','', 'ModR/M    11  010  000','01 D0     ADD EAX, EDX'];
    lines.forEach((v,k)=>text(v,x+24,282+k*62,k?26:31,k===lines.length-1?gold:ivory,'left',460));
   }
   text(name,x,726,30,gray,'left',510);text(role,x,804,42,on?blue:ink,'left',510);
   c.restore();
  });return true;
 }
 if(/^route[234]$/.test(id)){treeView(c,s,ep);return true}
 if(id==='worker'){
  for(let b=0;b<3;b++){
   const x=140+b*563;
   if(q<2&&b)continue;
   if(q){rect(x,307,508,280,'#f9f6eb');text('线程块  '+b,x+22,353,36,blue)}
   for(let k=0;k<(q?4:1);k++){
    const i=4*b+k,px=x+74+119*k;
    rect(px-49,409,98,81,i===9?clay:q===3&&i>=10?gray:blue);
    center(k,px,450,37,ivory);center('i = '+i,px,544,26);
    if(q>=2){line(px,586,px,636,ink,3);center(i<10?30+i*3:q===3?'退出':'?',px,688,34,i===9?clay:ink)}
   }
  }
  center(['C[i] = A[i] + B[i]','块内编号  0, 1, 2, 3','2 × 4 + 1 = 9','if (i >= 10) return;'][q],960,802,48,blue);return true
 }
 if(id==='surface'){
  const w=790,x=160,y=308;
  poly([[x,y],[x+w,y],[x,y+450]],'#aecbd577',blue,4);
  const a=q===0?t:q===1?.5:.5-.25*t,b=q===2?.5*t:0;
  dot(x+w*a,y+450*b,14,clay);
  for(let j=0;j<=4;j++)center((j/4).toString(),x+w*j/4,250,30,ink);
  text(['画布横坐标','两端之间的插值','三个顶点的权重'][q],1080,303,47);
  for(const [j,v] of [1-a-b,a,b].entries()){
   text('ABC'[j],1080,435+j*117,32);rect(1150,414+j*117,420*v,42,[blue,clay,green][j]);text(v.toFixed(2),1610,435+j*117,36);
   center('ABC'[j],[x,x+w,x][j]+(j===1?25:-25),j===2?781:311,30);
  }return true
 }
 if(id==='history'){
  const dates=['1999   GeForce 256','2001   GeForce 3','2005   GeForce 7800 GTX'];
  const rows=[['变换与光照','参数','固定公式'],['顶点程序','像素程序','可编程着色'],['顶点程序','像素程序','独立着色资源']];
  for(let j=0;j<3;j++){
   const x=354+593*j;center(j>0&&q<2?'':dates[j],x,288,38,q===j?blue:gray,525);
   line(x-298,359,x+288,359,gray,2);dot(x,359,q===j?15:8,q===j?clay:ink);
   if(j===0||q===2){center(rows[j][0],x,488,44,blue);center(rows[j][1],x,599,41,green);center(rows[j][2],x,738,34,ink)}
  }if(q===1){center('固定公式下的参数变化',1160,506,44);center('修改光照公式需要哪些运算？',1160,660,43,clay)}return true
 }
 if(id==='tensor'||id==='maps'&&q>0){
  if(id==='maps'&&q===1){
   for(let j=0;j<10;j++){
    const x=239+j*160;
    for(const [k,v] of [10+j,20+2*j,30+3*j].entries())if(k<2||j<=t*10)center(v,x,327+177*k,49,k===2?green:blue);
    line(x-58,590,x+58,590,ink,3);
   }center('C[i] = A[i] + B[i]',960,819,44);return true
  }
  if(q===3||id==='maps'){
   center('流式多处理器    SM',960,267,51);
   rect(272,344,1376,450,'#213646');
   for(let j=0;j<16;j++)rect(331+j*79,399,64,55,'#d18b69');
   center('寄存器',960,498,33,ivory);
   rect(332,563,572,167,blue);rect(988,563,572,167,green);
   center('通用算术',618,646,44,ivory);center('张量核心',1274,646,44,ivory);
   center('计算分工示意',960,848,28,gray);return true
  }
  const n=q===2?1:0;
  for(const [j,v] of [1,2].entries()){
   const x=220+170*j;
   center(v,x,458,65,blue);
   for(let k=0;k<2;k++)center(3+j+2*k,762+170*k,378+160*j,65,n===k?clay:gray)
   center(j<=n&&q?11+6*j:'?',1350+170*j,458,65,j===n?green:gray)
  }
  center('×',575,458,60);center('=',1130,458,60);
  center(n?'1 × 5 + 2 × 6 = 17':q?'1 × 3 + 2 × 4 = 11':'第 1 排  ×  第 1 列',960,750,54,ink);return true
 }
 return false;
}
export function code(lines:string[],active:number,main:string,detail:string,eq:string,w=990,t=1){
 const y=225,h=600;screen(98,y,w,h);
 const step=(h-90)/lines.length;
 lines.forEach((v,j)=>{
  const cy=y+45+step*(j+.5);
  if(active===j){
   const bw=Math.max(40,(w-38)*Math.min(1,t*1.35));
   rect(117,cy-step*.46,bw,step*.92,'#ffffff16');
   rect(117,cy-step*.46,6,step*.92,gold);
  }
  text(v,148,cy,Math.min(42,step*.57),active===j?gold:ivory,'left',w-90);
 });
 const X=w+184;
 text(main,X,354,54,blue,'left',1820-X);
 rect(X,412,(1798-X)*Math.max(.18,t),4,clay);
 text(detail,X,495,38,ink,'left',1820-X);
 line(X,568,1798,568,'#53667777');
 text(eq,X,680,44,clay,'left',1820-X);
}

