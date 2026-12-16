import {blue,c,center,clay,green,ink,ivory,gold,gray,line,rect,text,arrow} from './ink';
import {seq,type Scene} from './model';
import {brightness,accumulate} from '../../../src/core/workload';
const values=seq(10).map(i=>10+i);
const {prefix,output,mean}=brightness(values);
const xs=values.map((_,i)=>195+170*i);
function row(y:number,nums:number[],focus:number,count:number,col:string){
 for(const [i,x] of xs.entries()){
  const active=i===focus;
  rect(x-72,y-51,144,102,active?col:i<count?ivory:'#17273612');
  if(i<count)center(nums[i],x,y,active?55:45,active?ivory:ink);
  else line(x-15,y,x+15,y,gray);
 }
}
function photograph(){
 // Quantized grey values, enlarged as a contact print. Exact ten-sample crop along the bottom edge.
 for(let j=0;j<36;j++)for(let i=0;i<64;i++){
  const wave=2*Math.sin(i*.17);
  let g=210-j*2;
  if((i-43)**2+(j-10)**2<28)g=253;
  if(j>18+wave-Math.max(0,11-Math.abs(i-17)))g=112;
  if(j>22+3*Math.cos(i*.15)-Math.max(0,7-Math.abs(i-52)))g=70;
  if(j>=25)g=155-(j-25)*9+Math.round(13*Math.sin(i*.5+j*7));
  if(j>27+wave+i*.11||j>30-wave+(63-i)*.23)g=32;
  if(j===35&&i>=54)g=values[i-54];
  rect(114+i*16,255+j*16,16,16,'rgb('+g+','+g+','+g+')');
 }
}
export function problem(s:Scene,recap=false){
 const photo=s.id==='sources_wall';
 const q=s.q;
 text(recap?'再看开头的照片':photo?'为什么会有 GPU？':'十个点，最后要交出几个答案？',108,116,61,ink);
 line(110,190,1806,190,ink,2);
 if(photo){
  photograph();
  if(q===3){rect(114,255,1024*s.t,576,'rgba(255,255,255,0.065)');}
  text('灰度示意图  /  局部放大',115,880,27,gray);
  if(q>=2){
   c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(1120,813,20,20);
   line(1139,825,1210,635,clay,3);
  }
  text(q===4?'求平均亮度':'逐点提亮',1210,309,44,blue);
  text(q===0?'1920 × 1080':q===1?'2 073 600':q===4?'Σ xᵢ ÷ N':'19 + 10 = 29',1210,455,60,ink,'left',585);
  text(['一张照片','次加法，每点加 10','只读这个点的原值','不同点可以同时算','所有点汇成一个答案'][q],1210,570,33,clay,'left',590);
  if(q===3)for(let i=0;i<10;i++)rect(1210+i*57,700,43,60*s.t,green);
  if(q===4)text('先求总和，再除以点数',1210,710,32,ink);
  return;
 }
 const step=recap||q===2?10:q===3?1:q>=4?2:0;
 const parallel=q===1||recap;
 text('原始灰度',115,258,29,blue);
 row(370,values,parallel?-1:step-1,10,blue);
 if(!parallel&&!step)text('逐点提亮，还是计算平均亮度？',115,627,45,blue);
 if(parallel){
  for(const x of xs)arrow(x,435,x,446+85*s.t,blue,3);
  row(602,output,-1,Math.ceil(10*s.t),green);
  text('每点加 10    /    各自写回',117,730,36,green);
 }else if(step){
  for(let i=0;i<step;i++){
   arrow(xs[i],434,xs[i],548,blue,3);
   if(i>0)arrow(xs[i-1]+57,600,xs[i]-57,600,clay,3);
   center(prefix[i+1],xs[i],600,41,clay);
  }
  text(step===10?'145 ÷ 10 = '+mean:step===1?'0 + 10 = 10':'10 + 11 = 21',115,757,53,ink);
  text(step===10?'十个输入，一个平均值':step===1?'用一个变量保存总和':'第二步需要第一步留下的 10',870,757,36,clay);
 }
 if(recap)text('求平均    /    先分组求和，再合并为 145，最后除以 10',117,840,34,clay);
}
export function feedback(s:Scene){
 const enable=s.q<3;
 const i=s.q===2&&s.age<s.span*.48?0:1;
 const v=values[i],sum=prefix[i];
 const next=accumulate(sum,i,v,enable);
 text('下一次加法，从哪儿读到上一次的和？',110,125,54,ink);
 text('同步累加器示意  /  一个时钟周期内完成一次加法',114,215,28,gray);
 const y=490;
 text(enable?'输入  '+v:'输入无效',125,y,39,blue);arrow(317,y,472,y,blue,5);
 rect(490,410,259,160,blue);center(enable?sum+' + '+v:'—',620,y,46,ivory);
 arrow(750,y,935,y,enable?blue:gray,5);center(enable?sum+v:'—',842,y-52,37,blue);
 rect(949,395,235,190,ink);center('选择器',1066,y,44,ivory);
 text('使能 = '+Number(enable),960,337,34,clay);
 arrow(1186,y,1380,y,clay,5);center(next.sum,1282,y-52,37,clay);
 rect(1393,398,357,184,clay);center('寄存器 Q',1572,451,33,ivory);
 center('当前值 '+sum,1572,525,38,ivory);
 line(1572,582,1572,705,clay,5);line(1572,705,620,705,clay,5);
 for(const x of [620,1066])arrow(x,705,x,594,x===620||!enable?clay:gray,5);
 center('反馈旧值  '+sum,1350,753,30,clay);
 text('下一个上升沿',118,865,35,gray);
 text('Q  ←  '+next.sum+'      i  ←  '+next.index,520,865,42,ink);
 text(enable?'接收数据，索引前进':'暂停，两个值都保持',1120,865,36,green);
}
