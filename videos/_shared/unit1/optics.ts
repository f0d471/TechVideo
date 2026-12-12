import {seq,type Scene} from './model';
import {ink,green,blue,gray,ivory,clay,gold,line,rect,center,text,arrow,dot,tile,poly,label,bench} from './ink';
export function optics(s:Scene){
 const {id,q,t,p}=s;
 const since=(word:string)=>Math.min(1,Math.max(0,(s.f-(s.seg.captions?.find(x=>x.text.includes(word))?.startFrame??s.f))/60));
 if(id==='lens'){
 const d=q===0?4:q===1?4+4*t:q===2?4+4*since('把距离改成八'):8;
 const x=205+180*d,h=75*2/d;
 poly([[205,530],[x,230],[x,830]],'#528fb81a');
 for(const sign of [-1,1])line(205,530,x,530+300*sign,blue,4);
 line(165,530,1780,530,gray,2,[10,10]);
 dot(205,530,14,ink);center('观察点',205,590,32);
 line(385,284,385,775,ink,2);center('投影面',385,250,31);
 line(385,530-h,385,530+h,clay,16);center((2/d).toFixed(2),475,445,36,clay);
 line(x,230,x,830,green,18);text('高 2',x+33,490,36,green);
 center('距离  '+d.toFixed(1), (205+x)/2,811,36);
 label('透视投影   /   侧视剖面','成像高度 = 物高 × 1 ÷ 距离');return true
 }
 if(id==='halfplane'){
 const y=q===0?0:2,x=277,b=708,a=135;
 const v=q===3?3-3*since('把点移到下面'):3;
 for(let i=-1;i<=5;i++)line(x+i*a,228,x+i*a,840,'#999b9466');
 for(let j=-1;j<=3;j++)line(x-a,b-j*a,x+5*a,b-j*a,'#999b9466');
 arrow(x-a,b,x+5*a,b,ink);arrow(x,b+a,x,228,ink);
 poly([[x,b],[x+4*a,b-y*a],[x+2*a,b-v*a]],v>=y/2?'#15705e28':'#bd512432');
 arrow(x,b,x+4*a,b-y*a,blue,7);
 line(x+2*a,b-v*a,x+2*a,b-a*y/2,clay,5);
 dot(x+2*a,b-v*a,12,clay);text('(2, '+v.toFixed(0)+')',x+2*a+24,b-v*a-28,29,clay);
 text('(4, '+y+')',x+4*a+16,b-y*a-22,32,blue);
 text('起点   (0, 0)',130,774,28);
 text('有向边   (4, '+y+')',1077,355,40);
 text('4 × y  −  '+y+' × x',1077,486,59,blue);
 if(q>=2)text('= '+(4*v-y*2).toFixed(1),1077,603,67,v>=1?green:clay)
 label('二维叉积   /   向右为 x 正向，向上为 y 正向',v>y/2?'正值   ·   点在有向边左侧':v===y/2?'零   ·   点在边上':'负值   ·   点在有向边右侧');return true
 }
 if(id==='texel'){
 const col=(i:number,j:number)=>[blue,'#eec274',clay,'#ede5cb'][(i%2)*2+j%2];
 for(const i of seq(8))for(const j of seq(8))rect(175+74*i,247+74*j,73,73,col(i,j));
 if(q>0){
 const pts:[[number,number],[number,number],[number,number]]=[[471,321],[249,765],[693,765]];
 poly(pts,'#ffffff28',ink,6);
 for(const [x,y] of pts)dot(x,y,12,ivory)
 arrow(815,533,1009,533);
 const f=q===3?1:0;
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)rect(1122+i*245,302+j*245,243,243,col(i+3,j+3));
 dot(471+37*f,543+37*f,10,ink);dot(1367+122*f,547+122*f,21,ink);dot(1367+122*f,547+122*f,14,q===2?'#b69e80':ivory)
 center(q===1?'纹理坐标定位':q===2?'四个相邻纹素参与过滤':'读取一个纹素',1367,840,35)
 }else text('每个格子保存一个颜色值',961,542,47);
 label('纹理   /   存储一张二维表','采样方式决定取回的值');return true
 }
 if(id==='packing'){
 const n=q===0?1:q===1?2:2+Math.round(2*t),m=q<2?24:12;
 for(let j=0;j<2;j++){
 const cap=j?48:96,per=j?m:24;
 text(j?'共享内存':'寄存器',140,340+268*j,42,j?blue:clay);
 for(const i of seq(cap/3)){
 const k=Math.floor(i*3/per);
 rect(409+i*42,278+268*j,39,130,k>=n?'#d3d2c9':j?blue:clay)

 }
 for(const k of seq(n)){
 const x=409+k*14*per;
 rect(x,278+268*j,6,130,ink);rect(x+per*7-55,317+268*j,110,56,j?blue:clay);center('块 '+k,x+per*7,346+268*j,31,ivory)
 }
 text('已用 '+n*per+' / '+cap,412,462+268*j,33);
 }
 center('min ( 96 ÷ 24 , 48 ÷ '+m+' ) = '+Math.min(4,48/m)+' 块',965,820,47);
 label('资源分配算例   /   按份计','仅考虑两种资源');return true
 }
 return false
}
