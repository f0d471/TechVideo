import {cell,bars,key,doc,spokenBy,line,arrow,center,text,blue,ink,green,gray,clay,ivory,type S,type Images} from './art';
import {transfer} from './model';
export function limits(s:S,imgs:Images){
 const {id,q,t}=s;
 if(id==='wait'){
  if(q===2){
   doc(imgs.rotate,'ETH Zürich  /  GPU 讲义  ·  14','GPU 指令调度','上方各组保存自己的进度','选择输入就绪的工作组',[.46,.18,.53,.66]);
   return;
  }
  for(let i=0;i<5;i++){
   const x=524+i*274;
   center('第 '+(i+1)+' 拍',x,298,28,gray);
   line(x-135,335,x-135,753,'#10253526',1.4);
   cell(x,435,259,90,i===4?'19 → 29':'空闲',i===4?clay:'#15293814',32,i===4?ivory:gray);
   if(q>0&&(q!==1||spokenBy(s,"另外四组",.25)))cell(x,687,259,90,i===4?'19 → 29':'处理 '+String.fromCharCode(65+i),i===4?clay:i<t*4?green:gray,32);
  }
  text('单组计算',109,433,33,ink);
  arrow(393,556,1482,556,clay,4);center('显存读取延迟    4 拍',925,518,28,clay);
  if(q)text('多组计算',109,685,33,ink);
  return;
 }
 if(id==='supply'){
  cell(312,481,348,186,'灰度 19',blue,43);cell(958,481,339,186,'加 10',green,43);cell(1604,481,348,186,'灰度 29',blue,43);
  for(let j=0;j<2;j++){
   const x=499+j*642;
   arrow(x,480,x+262,480,ink,5);center(j?'写回':'读取',x+130,384,31,gray);
   if(q)center('1 B',x+130,554,35,clay);
  }
  center(['带宽 = 传输字节数 ÷ 时间','处理 1 个点，读写合计 2 B','20 亿 B/s  ÷  2 B/点  =  10 亿点/s','算力翻倍，供给仍然只有每秒 10 亿个点'][q],960,728,48,ink);
  return;
 }
 if(id==='limit'){
  key(['确定参数','GPU 可加速部分']);
  bars(400,'原来',[.2,.8],[clay,blue],1100,'秒',1);
  if(q)bars(548,'处理快 4 倍',[.2,.2],[clay,blue],1100,'秒',q===1?t:1);
  if(q>1)bars(696,'处理耗时趋零',[.2],[clay,blue],1100,'秒',t);
  if(q>=1&&(q>=2||spokenBy(s,'二点五',.63)))text('1 ÷ 0.4 = 2.5 倍',1222,545,38,blue);
  if(q>=2&&spokenBy(s,'五倍',.65))text('1 ÷ 0.2 = 5 倍',1222,694,38,clay);
  return;
 }
 if(id==='transfer'){
  if(!q){
   doc(imgs.offload,'ETH Zürich  /  GPU 讲义  ·  23','主机与设备','数据送往设备，执行计算','结果返回主机，交给使用者');
   return;
  }
  if(q===1){
   [['CPU 处理','4 毫秒 / 张'],['GPU 处理','1 毫秒 / 张'],['来回传输','2 毫秒 / 张'],['整批准备','2 毫秒 / 批']].forEach(([a,v],i)=>{
    const x=321+i*425;
    center(a,x,389,37,gray);line(x-172,463,x+172,463,i===3?clay:blue,5);center(v,x,555,43,i===3?clay:ink);
   });
   center('批量处理时间模型',960,743,40,green);
  }else{
   const n=q===3?10:1;
   const predict=q===2&&spokenBy(s,'十张一起',.56);
   key(['整批准备','来回传输','GPU 计算']);
   bars(443,'CPU  ·  '+n+' 张',[n*4],[gray],n===10?27:210,'毫秒',1);
   bars(635,'GPU  ·  '+n+' 张',transfer(n,q===4),[clay,blue,green],n===10?27:210,'毫秒',t);
   if(predict)center("10 张图像共用一次准备时间",960,781,39,green);
   else center(['','','2 + 2 + 1 = 5   >   4','2 + 20 + 10 = 32   <   40','2 + 0 + 1 = 3   <   4'][q],960,781,39,ink);
  }
  return;
 }
}
