import {type Scene,slab,track,blue,green,clay,gray,ink,ivory,rect,line,text,center} from './labInk';
import {memoryWord} from './labState';

export function memoryLab(s:Scene){
 const {id,q,t}=s;
 if(id==='pointers'){
  text('主机   /   unsigned a[12]',133,245,38,blue);
  text('设备   /   48 B',133,690,38,green);
  for(let j=0;j<12;j++){
   const x=198+j*136;
   slab(x,356,123,String(10+j),blue);
   if(q>0){
    const filled=q===3&&j<12*t;
    slab(x,790,123,filled?String(10+j):'?',filled?green:gray);
   }
  }
  slab(426,535,585,q?'A    设备起始地址':'A    尚未赋值',clay,37);
  if(q){line(506,592,506,722,clay,3);track(506,722,198,732,t,clay);}
  text(['unsigned *A','cudaMalloc(&A, sizeof a)','A 指向显存，输入仍在主机','cudaMemcpy(A, a, sizeof a, …)'][q],825,535,40,ink,'left',970);
  if(q===3){const x=198+Math.min(11,Math.floor(12*t))*136;line(x,413,x,455,blue,6);line(x,635,x,733,green,6)}
  return true;
 }
 if(id==='partial'){
  const n=q===0?0:Math.min(40,35+q),word=memoryWord(n);
  text(q===6?'单项复制    C + 9   →   result + 9':'从数组起点复制    '+n+' B',135,228,36,blue);
  const X=(j:number)=>520+j*178;
  for(let j=0;j<4;j++){
   const x=X(j),done=n>36+j;
   center('+'+(36+j)+' B',x,318,28,gray);
   slab(x,410,160,j?'00':'39',green,48);
   if(done)track(x,470,x,590,j===q-2?t:1,clay);
   slab(x,653,160,word.bytes[j],done?blue:gray,48);
  }
  text('设备    C[9]',131,410,37,green);text('主机    result[9]',131,653,32,blue);
  text('地址递增   →',131,316,28,gray);
  rect(1188,280,593,491,ink);
  text('本机读回    /    %08X',1230,340,31,ivory);
  for(let j=0;j<5;j++)if(j+1<=q)text((36+j)+' B     '+memoryWord(36+j).hex,1230,423+j*68,38,j+1===q?'#ffd377':ivory);
  text(q===6?'起点 +36 B    /    长度 4 B':'低地址存低位    '+word.hex,136,798,38,ink);
  return true;
 }
 if(id==='returns'){
  const down=q>=3;
  for(const [j,label] of ['主机线程',down?'设备显存':'暂存缓冲区',down?'主机结果':'设备显存'].entries()){
   const y=325+j*192;
   text(label,140,y,34);line(444,y,1765,y,gray,2)
  }
  slab(561,325,215,'调用',ink);
  if(!down){
   track(561,382,731,459,t);slab(906,517,369,'暂存输入',blue);
   if(q>0){
    track(1003,459,1143,381,t,clay);slab(1315,325,371,'主机可返回',clay);
    track(1020,574,1150,651,t,green);slab(1331,709,362,'DMA 传输',green);
    if(q===2)slab(1659,709,215,'核函数',ink);
   }
  }else{
   slab(791,517,320,'读取结果',green);track(951,570,1112,650,t,green);
   slab(1200,709,365,'主机数据就绪',blue);
   track(1387,677,1554,382,t,green);slab(1561,325,409,q===3?'同步回传返回':'完成事件后再读',ink);
  }
  center(down?'设备 → 主机   /   '+(q===3?'同步复制':'异步复制与完成事件'):'可分页主机内存 → 设备   /   同步复制的一种时序',960,842,33);
  return true;
 }
 if(id==='tileReuse'){
  const local=q>=3;
  text(q===4?'数组连续更新':'同一像素   /   线性颜色',138,244,35,ink);
  const a=q===4?'19 + 38':'蓝 × ½',b=q===4?'57 + 38':'红 × ½ + 蓝 × ¼';
  if(local)rect(105,315,1275,312,'#17596d16');
  slab(380,457,418,a,blue,43);
  if(q>0){
   if(q!==2)track(597,457,832,457,t,green);
   slab(1090,457,500,b,q===4?blue:'#783c57',37);
  }
  if(q===2){
   track(380,516,578,691,t);slab(748,750,661,'外部存储   /   中间颜色',ink);
   track(953,691,1090,516,t,clay);
  }
  if(local){
   text(q===4?'显存内复用':'片上颜色复用',151,568,31,green);
   track(1355,457,1460,457,t,green);slab(1630,457,300,q===4?'95':'最终颜色',ink);
   center(q===4?'中间值 57 无需回传':'只比较颜色读写，忽略缓存与压缩',960,754,37,ink);
  }
  return true;
 }
 return false;
}
