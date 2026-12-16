import {bench,c,center,clay,gray,green,ink,ivory,blue,gold,grad,rect,line,text,screen,arrow,tile,halftone,poly} from './ink';
import {seq,smooth,type Scene} from './model';
import {sampleAt} from '../../unit1-03/model/sim';
export const units=['','为什么会有 GPU','图形与计算','从源码到指令','主机与设备'];
export const covers=['','为什么会有 GPU？','一幅画，怎样变成一道题？','一行加法的旅程','第十个数'];
export const straps=['','原资料精读 · 16 节点思维导图 · 第一性原理拆解','从一个三角形到一组线程','从 C++ 走到 GPU 的机器指令','在两次打印之间追踪 57'];
export function opening(s:Scene){
 const p=smooth(s.f/162);
 poly([[0,0],[890,0],[590,1080],[0,1080]],grad(0,0,600,950,'#203947','#102434'));
 c.save();c.beginPath();c.moveTo(0,600);c.lineTo(720,690);c.lineTo(580,1080);c.lineTo(0,1080);c.clip();halftone(0,600,750,480);c.restore();
 const a=bench(1340,575,103+14*p,-.43+p*.19,.70+.11*p);
 a.chip(s.ep!==1);
 text('TECHVIDEO   /   GPU',87,100,30,ivory);
 text('0'+s.ep,74,340,226,gold);
 text(covers[s.ep],86,560,68,ivory,'left',590);
 line(90,648,597,648,'#fcf8eb70');text(straps[s.ep],88,714,32,ivory,'left',540,500);
 text('计算机体系结构    /    第一单元',88,969,26,'#b8cbcd');
}
export function pair(s:Scene,a='CPU',b='GPU',same=false){
 const p=s.p;
 for(let i=0;i<2;i++){
  const x=506+i*900;
  const m=bench(x,515,70+p*6,(i?-.29:.31)*(1-.32*p),.83+.09*p);
  m.chip(i===1&&!same);center(i?b:a,x,837,37,i?green:blue,760)
 }
}
export function focus(s:Scene,main:string[],notes:string[],gpu=true){
 const q=Math.min(s.q,main.length-1);
 const m=bench(1320,559,95+10*s.p,-.34+.19*s.p,.66+.14*s.p);m.chip(gpu);
 const y=510-(main.length-1)*61;
 main.forEach((a,i)=>{
  const h=y+i*122;
  text(a,116,h,i===q?56:41,i===q?ink:gray,'left',666);
  if(i===q){rect(116,h+46,65+520*s.t,5,clay);line(838,h,893,h,ink,2);line(893,h,1000,558,ink,2)}
 });
 text(notes[q]??'',116,790,31,blue,'left',700,500)
}
export function deck(s:Scene,rows:string[],selected:number,hero:string,detail:string,footer='',w=1000){
 const h=580,y=250,dy=Math.min(87,470/rows.length);
 screen(96,y,w,h);const offset=y+h/2-dy*(rows.length-1)/2;
 rows.forEach((r,i)=>{
  const is=i===selected,Y=offset+i*dy;
  if(is){rect(101,Y-dy*.46,w-5,dy*.92,'#285768');rect(103,Y-dy*.46,7,dy*.92,gold)}
  text(String(i+1).padStart(2,'0'),133,Y,22,is?gold:'#a0b6bd');
  text(r,201,Y,Math.min(38,dy*.64),is?ivory:'#bbcbd1','left',w-144)
 });
 const x=96+w+78,cap=1800-x;
 text(hero,x,460,68,ink,'left',cap);
 rect(x,526,cap*(.22+.78*s.t),5,clay);
 text(detail,x,599,38,blue,'left',cap);
 text(footer,x,696,30,gray,'left',cap,500)
}
export function vector(_s:Scene,n:number,index:number,all=true,out=true){
 const step=Math.min(153,1480/n),x=(i:number)=>1020+(i-(n-1)/2)*step;
 for(const r of seq(3)){
  const y=360+170*r;
  text(['A','B','C'][r],116,y,58,[blue,blue,green][r]);
  for(const i of seq(n)){
   const v=sampleAt(i),u=x(i),hit=index===i;
   if(r===0)center(i,u,256,27,hit?clay:gray);
   if(r!==2)line(u,y+48,u,y+127,hit?clay:'#929c9c',hit?4:1);
   tile(u,y,step-14,94,r===2&&(!out||(!all&&!hit))?'':[v.a,v.b,v.c][r],hit?gold:r===2?green:blue,hit||all&&out||r!==2&&index<0,42)
  }
 }
 const v=sampleAt(Math.max(0,index));
 center(index<0?'C[i] = A[i] + B[i]':v.a+'  +  '+v.b+'  =  '+(out?v.c:'?'),960,821,49,ink)
}
export function stages(s:Scene,steps:string[],sub:string[],current=s.q){
 const dx=1630/steps.length,x=(i:number)=>960+(i-(steps.length-1)/2)*dx;
 for(const i of seq(steps.length)){
  const hot=i===current, xx=x(i);
  const a=bench(xx,553,dx*.106,0,.73);
  const h=hot?.83+s.t*.6:.5;
  a.shade(0,0,0,6.5,4.2,h);a.slab(0,0,0,6.5,4.2,h,hot?blue:'#c6cdca');
  center(steps[i],xx,553-h*dx*.074,36,hot?ivory:ink,dx*.63);
  center(sub[i],xx,733,32,hot?blue:gray,dx*.95);
  if(i<steps.length-1)arrow(xx+dx*.38,521,xx+dx*.61,521,i<current?green:ink);
 }
 center(steps[current]+'   /   '+sub[current],960,306,49,ink)
}