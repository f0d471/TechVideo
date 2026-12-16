import {rect,line,text,center,ink,blue,clay,gold,gray,green,ivory,cell,arrow,doc,key,bars,spokenBy,type Images,type S} from './art';
import {completion,price} from './model';
import {seq} from '../_shared/unit1/model';
export function machines(s:S,imgs:Images){
 const {id,q,t}=s;
 if(id==='race'||id==='chain'){
  const chain=id==='chain',n=chain?10:q<=1?1:10;
  const w=chain?64:128,x=385;
  const show=chain?q>0:q!==0;
  for(let i=0;i<(chain?20:10);i++){
   center(i+1,x+(i+.5)*w,281,25,gray);
   line(x+i*w,310,x+i*w,796,'#15293826',1.5);
  }
  text('电路模型  /  拍',107,281,26,gray);
  text('单路',114,388,46,blue);text('1 路 · 每次 1 拍',114,448,27,ink);
  text('四路',114,579,46,clay);text('4 路 · 每次 2 拍',114,639,27,ink);
  for(let i=0;i<4;i++)rect(x,497+73*i,w*(chain?20:10),64,'#1529380e');
  if(chain&&q===0){center("sum = sum + pixel[i]",1025,560,42,ink);return}
  const tick=chain&&q===1?Math.ceil(20*Math.min(1,s.age/(s.span*.84))):id==="race"&&q===2?Math.ceil(10*Math.min(1,s.age/(s.span*.8))):100;
  for(let i=0;i<n;i++){
   if(i>=Math.max(1,Math.ceil(t*n)))break;
   const lane=chain?0:i%4,slot=chain?i:Math.floor(i/4);
   const v=chain?'+'+(10+i):q<2?'29':20+i;
   if(tick>i)cell(x+w*(i+.5),385,w-5,67,v,blue,29);
   if(tick>=slot*2+2)cell(x+w*(slot*2+1),529+lane*73,2*w-6,64,v,clay,30);
  }
  if(!chain&&q===3)center('稳态吞吐率     单路  1 次 / 拍      四路  2 次 / 拍',957,870,36,ink);
  if(chain)center('其余三路空闲',1040,679,34,gray);
  if(show&&t>.83){
   for(const [y,end,col] of [[385,completion(n,1,1),blue],[529,completion(n,4,2,chain),clay]] as const){
    if(tick<end)continue;
    const xx=x+end*w;
    line(xx,y-48,xx,y+44,col,4);
    text(end+' 拍',xx+12,y,26,col);
   }
  }
  return;
 }
 if(id==='cpu'){
  if(q===0){
   const labels=['确定位置','取出灰度','加上 10','保存结果'],sub=['地址','19','19 + 10','29'];
   labels.forEach((a,i)=>{
    const x=282+450*i;
    cell(x,470,326,146,a,i>3*t?'#68757b':i===2?green:blue,40);
    center(sub[i],x,630,41,ink);
    if(i<3)arrow(x+170,470,x+273,470,gray,4);
   });
   return;
  }
  text('CPU 读取顺序',113,294,30,gray);
  const addresses=['A','D','B','F'];
  addresses.forEach((a,i)=>{
   const x=296+i*439;
   cell(x,425,288,106,'读 '+a,i===0?blue:i<=3*t?green:'#818b8e',40);
   center(i===3?'得到数值':'得到地址 '+addresses[i+1],x,543,30,ink);
   if(i<3)arrow(x+158,425,x+274,425,clay,4);
  });
  if(q>1){
   text(q===2?'CPU 缓存':'乱序执行',114,703,33,blue);
   if(q===2){
    for(let i=0;i<5;i++)cell(620+i*141,700,132,90,['C','D','A','E','G'][i],i===1?green:ivory,38,i===1?ivory:ink);
    text('命中 D，直接读取缓存副本',1303,704,30,green,'left',495);
   }else{
    cell(782,698,398,90,'另一个点  12 + 10',green,32);
    arrow(993,698,1203,698,green);text('无需等待地址 D',1250,699,36,ink);
   }
  }
  return;
 }
 if(id==='figure'){
  if(q===1&&spokenBy(s,'怎样让',.66)){
   doc(imgs.gpu,'ETH Zürich  /  GTX 285','共享控制','指令译码与计算通路','寄存器保存执行状态');return;
  }
  if(q<2){
   doc(imgs.allocation,'NVIDIA  /  CUDA 指南  ·  图 1',q?'GPU 侧':'CPU 侧',q?'更多通路处理不同数据':'让下一步尽快拿到输入',q?'控制电路与缓存':'控制、缓存和运算各占空间',q?[.50,.12,.47,.72]:[.045,.12,.43,.72]);
   return;
  }
  cell(960,306,332,92,'共同操作    + 10',blue,34);
  line(960,353,960,408,blue,4);line(302,408,1616,408,blue,4);
  for(let i=0;i<4;i++){
   const x=302+438*i,live=!i||q===2;
   arrow(x,408,x,490,live?blue:gray,3);
   cell(x,550,256,100,live?(10+i)+' + 10':'本轮不参与',live?green:gray,34);
   if(live&&t>.65){arrow(x,610,x,668,green,3);center(20+i,x,732,55,ink)}
  }
  return;
 }
 if(id==='budget'){
  if(q===0){
   doc(imgs.cores,'Hill & Marty  /  图 1','面积预算    16 BCE','左图  ·  十六个小核心','中图  ·  四个大核心');
   return;
  }
  for(const side of [0,1]){
   const n=side?2:4,sz=404/n,x=267+side*881,col=side?clay:blue;
   center(side?'4 核 × 每核 4 份':'16 核 × 每核 1 份',x+202,285,35,ink);
   for(const i of seq(n*n)){
    const on=i===0||q>=2;
    cell(x+(i%n+.5)*sz,354+(Math.floor(i/n)+.5)*sz,sz-6,sz-6,side?'× 2':'1',on?col:'#1529381b',side?45:33,on?ivory:gray);
   }
   center((q===1?'串行  ':'并行  ')+(q===1?side?2:1:side?8:16)+' 份工作 / 秒',x+202,809,30,col);
  }
  return;
 }
 if(id==='fraction'){
  const f=q===3?.96:.8;
  key(['串行部分','并行部分']);
  if(!q){
   bars(484,'基准核心',[.2,.8],[clay,blue],1070,'秒',t);
   center('先确定曝光参数，才能处理所有像素',960,703,39,ink);
  }else{
   bars(426,'16 个小核',price(f,1),[clay,blue],4280,'秒',q===1?t:1);
   if(q>=2)bars(600,'4 个大核',price(f,4),[clay,blue],4280,'秒',t);
   if(spokenBy(s,['','合计','合计','零点一四'][q],.73))center(q===1?'0.20 + 0.80 ÷ 16 = 0.25':q===2?'0.25 − 0.20 = 0.05 秒':'0.10 秒 < 0.14 秒，16 个小核耗时更短',959,755,39,ink);
  }
  return;
 }
 if(id==='cross'){
  const X=(v:number)=>135+850*v,Y=(v:number)=>773-v*936;
  text('时间差 / 秒',135,219,25,gray);line(135,274,135,773,gray,3);
  for(const v of [0,.25,.5])text(v,120,Y(v),21,gray,"right",80);line(135,773,1000,773,gray,3);
  for(const v of [0,.25,.5,.75,1])center(Math.round(v*100)+'%',X(v),806,23,gray);
  const u=q>1?1:t;line(X(0),Y(0),X(u),Y(u/16),blue,5);
  text('并行部分省下的时间',153,654,28,blue);
  if(q>=2){
   const v=q===2?t:1;line(X(0),Y(.5),X(v),Y((1-v)/2),clay,5);
   text('顺序部分多花的时间',350,306,29,clay);
  }
  if(q>=3){rect(X(8/9)-10,Y(1/18)-10,20,20,gold);text('8/9',X(8/9)-9,642,31,ink)}
  center('并行比例',562,868,27,gray);text('f   并行时间占比',1104,311,35,ink);
  if(q>=1)text('f / 8 − f / 16 = f / 16',1104,444,39,blue,'left',682);
  if(q>=2)text('f / 16 = (1 − f) / 2',1104,561,40,clay);
  if(q>=2&&q<3&&spokenBy(s,'同乘',.58))text('f = 8 × (1 − f)',1104,700,42,green);
  if(q>=3)text('9 f = 8     f ≈ 88.9%',1104,700,45,green,'left',680);
  return;
 }
}
