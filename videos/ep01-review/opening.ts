import {c,line,text,center,ink,blue,clay,gold,gray,green,ivory,sourceFrame,spokenBy,cell,arrow,dot,type Images,type S} from './art';
import {sections,pixels,prefix,tree} from './model';

function painting(img:HTMLImageElement,x:number,y:number,h:number){
 c.save();c.shadowColor='#10263742';c.shadowBlur=28;c.shadowOffsetY=15;
 c.drawImage(img,x,y,h*img.width/img.height,h);c.restore();
}
const X=(i:number)=>196+170*i;
function samples(y:number,count:number,hot=-1){
 pixels.forEach((v,i)=>cell(X(i),y,139,94,v,i===hot?clay:i<count?blue:'#dee1df',42,i<count||i===hot?ivory:gray));
}
export function intro(s:S,imgs:Images){
 const {id,q,t}=s;
 if(id==='question'){
  if(q===0){
   text('为什么需要 GPU？',108,144,75,ink);
   sourceFrame(imgs.allocation,112,244,1696,613);
  }else if(q===1){
   painting(imgs.painting,104-14*t,91-11*t,795+22*t);
   text('梵高',1202,326,35,gray);
   text('麦田与柏树',1197,434,72,ink);
   text('1889    /    The Met',1202,542,29,blue);
  }else{
   text('CPU',115,230,79,blue);text('单项任务的延迟',115,344,41,ink);
   text('GPU',115,578,79,green);text('批量计算的吞吐率',115,692,41,ink);
   painting(imgs.painting,753,92,792);
  }
  return;
 }
 if(id==='books'){
  ['cuda','hill','eth'].forEach((k,i)=>{
   const x=110+i*584,on=q===0||q===i+1;
   c.save();c.globalAlpha=on?1:.46;
   sourceFrame(imgs[k],x,224,513,445);
   text(['NVIDIA  ·  CUDA 指南','Hill & Marty  ·  2008','ETH Zürich  ·  GPU 讲义'][i],x,733,29,gray,'left',510);
   text(['硬件资源分配','多核处理器模型','GPU 执行机制'][i],x,802,42,on?blue:ink,'left',510);
   c.restore();
  });return;
 }
 if(id==='route'){
  painting(imgs.painting,111,247,557);
  line(814,525,883,525,blue,3);line(883,265,883,785,blue,3);
  sections.forEach((v,i)=>{
   const y=265+i*130,on=i===q||(q===3&&i===4);
   line(883,y,962,y,blue,3);dot(962,y,on?11:6,on?clay:blue);
   text(v,1004,y,on?48:40,on?clay:ink,'left',790);
  });return;
 }
 if(id==='point'){
  const x=110,y=202,h=686,w=h*1920/1528;
  painting(q===0?imgs.painting:imgs.gray,x,y,h);
  if(q===0){
   text('计算 A',1110,346,40,blue);cell(1542,346,252,95,'结果',blue);
   arrow(1282,346,1392,346,blue);arrow(1542,416,1542,587,clay);
   cell(1542,652,252,95,'输入',clay);arrow(1405,652,1282,652,clay);text('计算 B',1110,652,40,clay);
  }else if(q===4){
   c.save();c.beginPath();c.rect(x,y,w*t,h);c.clip();c.drawImage(imgs.bright,x,y,w,h);c.restore();
   text('数据并行',1110,340,53,blue);text('1920 × 1528',1110,486,55,ink);
   text('输出 = min (灰度 + 10, 255)',1110,633,36,ink,'left',690);
  }else{
   const ax=x+w*.75,ay=y+800*h/1528;
   line(ax,ay,1086,363,clay,3);dot(ax,ay,10,gold);
   c.save();c.imageSmoothingEnabled=false;c.drawImage(imgs.gray,1437,799,8,3,1086,237,696,261);c.restore();
   for(let j=0;j<=8;j++)line(1086+j*87,237,1086+j*87,498,'#ffffff66',1);
   for(let j=0;j<=3;j++)line(1086,237+j*87,1782,237+j*87,'#ffffff66',1);
   for(let j=0;j<(q===3?2:1);j++){
    cell(1390.5+j*87,367.5,85,85,42+5*j,j?green:blue,36);
   }
   if(q===1){text('8 位灰度',1093,625,48,ink);text('0  黑色                 255  白色',1093,751,35,gray)}
   if(q>=2&&(q===3||spokenBy(s,'五十二',.25)))text('42 + 10 = 52',1101,624,57,blue);
   if(q===3&&spokenBy(s,'五十七',.31))text('47 + 10 = 57',1101,751,57,green);
   if(q===2)text('最大灰度值   255',1101,751,32,gray);
  }
  return;
 }
 if(id==='sum'){
  const second=spokenBy(s,"十一",.41);
  const n=[0,second?2:1,2+Math.floor(8*Math.min(1,s.age/(s.span*.62))),10][q];text('示例灰度值',124,223,29,gray);samples(346,10);
  for(let i=0;i<n;i++){
   const x=X(i);arrow(x,408,x,528,blue,3);
   if(i)arrow(x-110,582,x-62,582,clay,3);
   cell(x,582,110,82,prefix[i],clay,38);
  }
  if(q!==2||n===10)center(['sum = sum + pixel[i]',second?'0 + 10 = 10       10 + 11 = 21':'0 + 10 = 10','145 ÷ 10 = 14.5','每次加法都需要前一次的结果'][q],960,744,49,ink);
  return;
 }
 if(id==='tree'){
  const end=[spokenBy(s,'十和十一',.3)?1:0,spokenBy(s,'第二轮',.38)?2:1,spokenBy(s,'一百四十五',.28)?4:3,4][q];
  for(let j=0;j<=end;j++){
   const stride=2**j;
   const pos=(i:number,step:number)=>X((step*i+Math.min(9,step*(i+1)-1))/2);
   const y=281+j*126;
   tree[j].forEach((v,i)=>{
    const x=pos(i,stride);
    if(j>0)for(const k of [i*2,i*2+1])if(k<tree[j-1].length)line(pos(k,stride/2),y-90,x,y-36,j===end?clay:gray,3);
    cell(x,y,120,69,v,j===4?green:j===end?clay:blue,35);
   })
  }
  if(q<2)center(!end?'相邻元素分组':q?'第二轮    46     62     37':'十个输入，同时做五次加法',960,726,42,ink);
  return;
 }
}
export function recap(s:S,imgs:Images){
 painting(imgs.painting,111,211,674);
 const items=[['GPU','多条通路并行计算'],['CPU','缓存与指令调度'],['总时间','准备、传输与计算']];
 items.forEach(([a,b],i)=>{
  const y=275+i*214;
  text(a,1080,y,34,gray);text(b,1080,y+77,48,i===Math.min(s.q,2)?clay:ink);
 });
 if(s.q===3){
  c.beginPath();c.moveTo(273,644);c.lineTo(620,335);c.lineTo(813,622);c.closePath();
  c.fillStyle='#ffc04544';c.fill();c.strokeStyle=gold;c.lineWidth=4;c.stroke();
  for(const [x,y] of [[273,644],[620,335],[813,622]])dot(x,y,10,gold);
 }
}
