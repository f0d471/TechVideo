import {seq,smooth,type Scene} from './model';
import {ink,green,blue,gray,ivory,clay,gold,line,rect,center,text,arrow,dot,tile,poly,label,bench} from './ink';
export function transfer(s:Scene){
 const {id,q,t}=s;
 if(id==='hex'){
 if(!q){
 for(const i of seq(16)){
 const x=232+(i%8)*208,y=330+Math.floor(i/8)*301;
 center(i.toString(16).toUpperCase(),x,y,64,i===13?clay:ink);
 for(const j of seq(4)){
 const v=i>>(3-j)&1;tile(x+44*(j-1.5),y+84,38,59,v,v?blue:gray,true,26)
 }}
 }else {
 const bits=(q===1?'1101':q===2?'11010000':'0000000111010000');
 const d=bits.length===16?101:bits.length===8?169:260;
 for(const i of seq(bits.length)){
 const x=960+(i-(bits.length-1)/2)*d;
 if(i%4===0)center(parseInt(bits.slice(i,i+4),2).toString(16).toUpperCase(),x+1.5*d,332,69,clay)
 tile(x,498,d-13,119,bits[i],bits[i]==='1'?blue:gray,true,54)
 if(q<3)center(1<<(3-i%4),x,620,33)
 }
 center(['','8 + 4 + 1 = 13','D0   =   1101 0000','00000001      11   |   010   |   000'][q],960,764,51,blue)
 }
 label('十六进制   /   每个符号表示四位','0 → 0000      D → 1101      F → 1111');return true
 }
 if(id==='location'){
 for(const i of seq(10)){
 const x=125+168*i;
 const hot=q<2?i<2:i===9;
 center('C['+i+']',x+78,343,31,hot?blue:gray)
 for(let j=0;j<4;j++)rect(x+40*j,404,37,130,hot?blue:'#c8cfce')
 if(q!==1||i>3)center(1000+4*i,x+78,587,32,hot?blue:gray)
 }
 if(q===1)for(let i=0;i<4;i++){arrow(140+i*40,540,140+i*143,690);center(1000+i,140+i*143,736,30)}
 if(q===2){center('1000  +  9 × 4  =  1036',787,755,57);arrow(1715,622,1715,694);tile(1715,761,141,87,s.seg.captions?.some(v=>v.text.includes('五十八')&&v.startFrame<=s.f)?58:57,green)}
 if(q===3){tile(338,741,268,95,'C = 1000',clay);arrow(550,741,710,741);center('地址 = 起点 + 下标 × 元素大小',1211,741,48)}
 label('按字节编址   /   示例起点 1000','每格 1 B   ·   每个整数 4 B');return true
 }
 if(id==='ordering'){
 const async=q===3;
 for(const [j,l] of ['CPU','设备计算','设备 → 主机'].entries()){
 const y=320+j*187;text(l,108,y,32);arrow(346,y,1800,y,gray,2)
 }
 tile(489,320,228,73,'提交计算',blue,true,30);
 arrow(489,371,489,446,blue);
 rect(489,469,476,76,blue);center('写入设备数组',726,507,32,ivory);
 arrow(965,548,965,638,green);rect(965,656,412,76,green);center(async?'异步复制':'复制结果',1171,694,32,ivory);
 arrow(1377,652,1511,364,green);
 tile(1644,320,267,80,'读取 57',green);
 if(q){rect(619,285,746,70,async?ink:clay);center(async?'提交复制与事件，等事件完成':'同步复制调用   /   等待回传完成',990,320,31,ivory)}
 center('计算写完    →    复制完成    →    主机使用',965,820,42);
 label(async?'同一条流中记录事件':'同一条 CUDA 流','横向为时间   /   长度示意');return true
 }
 if(id==='ring'){
 const n=q===0?0:q===1?Number(s.seg.captions?.some(v=>v.text.includes('尾值八')&&v.startFrame<=s.f)):q===2?1:q===3?1+Math.floor(7*t):8;
 const pos=(i:number,r:number)=>[547+Math.sin(Math.PI*i/4)*r,543-Math.cos(Math.PI*i/4)*r] as const;
 for(const i of seq(8)){
 const full=(i+1)%8<n;
 const [x,y]=pos(i,235);
 const [a,b]=pos(i+.35,235),[X,Y]=pos(i+.65,235);arrow(a,b,X,Y,gray,3)
 tile(x,y,105,88,i,full?blue:q===1&&i===7?gold:gray,full||q===1&&i===7,40)
 }
 center('可取',547,506,34);center(n,547,588,70,green);
 center('头',...pos(7,335),35,clay);center('尾',...pos((7+n)%8,141),35,green);
 text('头   7',1040,328,50,clay);text('尾   '+(7+n),1428,328,50,green);
 text((7+n)+'  −  7   =   '+n,1040,474,61);
 text('尾对应的位置   '+(7+n)+' % 8 = '+(7+n)%8,1040,612,34,blue);
 text(n===8?'已满，等待空位':n?'设备可以取命令':'尚未发布新命令',1040,748,39);
 label('环形队列   /   8 个位置的算例','蓝色表示已发布的命令');return true
 }
 if(id==='pins'){
 for(const [j,x] of [282,941,1623].entries()){
 center(['程序地址','主机物理页','设备内存'][j],x,278,39)
 for(let i=0;i<4;i++)tile(x,386+i*126,285,89,j===0?'页 '+i:j===1?'页 '+[12,5,9,2][i]:'区段 '+i,j===1?clay:blue,j!==2||q>0,34)
 }
 for(const i of seq(4)){
 const y=386+i*126,Y=386+[2,0,3,1][i]*126;
 arrow(430,y,790,Y,blue,4);
 if(q>0)arrow(1094,Y,1470,y,green,4);
 }
 if(q>=1){line(772,322,1117,322,ink,5);line(772,827,1117,827,ink,5)}
 label('页映射示意   /   四页',q===0?'程序地址连续，物理页可以分散':'锁页期间保留物理页');return true
 }
 if(id==='volume'){
 const keep=q>=2,n=q===0?1:q===1?8:q===2?1+Math.floor(t*7):8;
 for(const i of seq(8)){
 const x=272+i*190,on=i<n;
 center('第 '+(i+1)+' 步',x,282,29,gray);
 if(on&&(!keep||!i)){arrow(x-37,359,x-37,483,blue,5);arrow(x+37,359,x+37,483,blue,5)}
 tile(x,565,153,109,keep?(i%2?'C → A':'A → C'):'A + B',blue,on,31);
 if(keep&&i<n-1)arrow(x+76,565,x+111,565,green);
 if(on&&(!keep||i===7))arrow(x,648,x,738,clay,5)
 }
 center(keep?'2 × 16 MB  +  16 MB  =  48 MB':n+' × (16 + 16 + 16) MB  =  '+48*n+' MB',960,820,46);
 label('每个竖箭头传送 16 MB',keep?'B 常驻   /   A 和 C 交替读写':'每一步上传两组、下载一组');return true
 }
 return false
}
