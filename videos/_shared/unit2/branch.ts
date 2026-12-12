import {type Frame,c,ink,ivory,green,blue,clay,gold,gray,screen,rect,text,center,tile,line,label,arrow,poly,dot,bench,grad,seq,paper,asm,lines,note,colors,code,chip,photo,lattice,bits,signal,warp,reductions,mask,collect,two,schedule} from './kit';
export function branch(s:Frame){
const {id,q,u,r,t}=s;
if(id==='mask'){
 for(const i of seq(8)){
 const x=222+i*211;
 tile(x,332,156,79,'t = '+i,ink);
 const add=i%2===0;arrow(x,399,x,399+99*u,add?blue:clay);
 tile(x,564,170,91,(10+i)+(add?' + 20':' × 3'),add?blue:clay,q<2||add===(q===2),33);
 tile(x,749,163,91,add?30+i:3*(10+i),green,q<2||add===(q===2),43)}
 label('线程编号从左到右　/　显示前 8 个',q<2?'偶数加二十，奇数乘三':q===2?'加法参与位  01010101':'乘法参与位  10101010');return}
if(id==='vote'){
 const m=Math.max(0,q-1);
 for(const w of seq(2)){
 const v=mask(m,w),y=427+w*250;
 text('Warp '+w,123,y-90,35);text('0x'+v.toString(16).toUpperCase().padStart(8,'0'),1802,y-90,43,blue,'right');
 bits(v,110,y,1700,32,Math.ceil(u*32));
 for(const i of [0,7,15,23,31])center(i,110+1700*(31.5-i)/32,y+72,26,gray)}
 label(['__ballot_sync　/　全体参加','threadIdx.x < 32','threadIdx.x % 2 == 0','threadIdx.x < 10'][q],'实测条件投票　/　右端是 lane 0');return}
if(id==='paths'){
 const mixed=q>1;
 for(const w of [0,1]){let x=190+w*848;center('Warp '+w,x+320,279,32);
 for(const j of seq(8)){const short=j<3;
 if(!mixed&&short!==(w===0))continue;
 const y=335+j*57;
 text(short?'A':'B',x-54,y+21,25);
 for(const i of seq(32))rect(x+i*20,y,17,40,(!mixed||i%2===(short?0:1))&&i<u*32?short?blue:clay:'#c9cac3')}
 }
 center(mixed?'16 × 16 = 256':'8 × 32 = 256',960,841,44);
 label('每行一条束指令　/　每列一个位置','两路径模型　·　不含判断与跳转');return}
if(id==='predicate'){
 paper('sm_89　/　choose.sass',asm('choose',['0030','00a0','00f0','0120','0130','0140']),q===0?[0,1]:q+2,1080);
 for(const i of seq(2)){const x=1340+i*322;
 center('线程 '+i,x,326,31);tile(x,436,231,78,i?'P0 = 0':'P0 = 1',blue);
 tile(x,577,231,78,30+i,clay,q>0,39);
 tile(x,719,231,78,i&&q>1?'33':i?'31':'30',green,q>1,41)}
 label('偶数条件　/　谓词为假时覆盖 R9','0x14 = 20　·　IMAD 计算 3x + 0');return}
if(id==='active'||id==='stack'){
 if(id==='stack'){
 paper(q===2?'VX_ipdom_stack.sv':'VX_split_join.sv',q===2?lines('ipdom_stack',[65,66,67,109,110,114]):lines('split_join',[60,61,63,64,70]),q===2?[1,5]:q===0?0:4,1074);
 note(['原始  00111111','剩余  00101010','标记  0 → 1','恢复  00111111'],q,1212);label('Vortex　/　汇合逻辑节选','按原始成员范围取补集');return}
 const a=[63,21,42,63];for(const i of seq(4)){
 const y=325+i*144;text(['原始范围','偶数','奇数','重新汇合'][i],117,y,34);
 if(q>=2||i===0||q===1&&i<3)bits(a[i],402,y,827,8,i===q?Math.ceil(u*8):8)}
 if(q===3)note(['外层　0、2、4','内层　0','先恢复 2、4','再处理 1、3、5'],2,1290,480);
 label('8 位示意　/　无提前退出','00111111  &  ~00010101  =  00101010');return}
if(id==='volta'){
 if(!q){photo("v32",95,260,978,572,[.17,.18,.65,.106]);note(['共同取指位置','掩码选择成员','不同路径轮流推进','早期模型'],1)}
 else{photo(q===3?'v33':'v32',89,234,994,634,q===1?[.17,.18,.65,.315]:q===2?[.17,.286,.65,.137]:[.16,.58,.74,.24]);
 for(let j=0;j<6;j++){const y=343+j*82;tile(1208,y,150,63,'t'+j,ink,true,28);tile(1481,y,304,63,q===3?'共同同步点':j%2?'PC  B':'PC  A',q===3?green:j%2?clay:blue,true,28)}
 }
 label('NVIDIA Volta　/　印刷页 27–28','每线程保留进度　·　仍可成组执行');return}
if(id==='sync'){
 paper('完整线程束　/　共享数组示意',['score[lane] = value;','__syncwarp(0xffffffff);','peer = score[lane ^ 1];','__syncwarp(0xffffffff);','// 下一轮重用 score'],[0,1,3,1][q]);
 for(let j=0;j<4;j++){const x=1250+j*153;
 tile(x,379,136,75,'t'+j,blue);
 tile(x,698,126,76,10+j,clay);arrow(1250+(j^1)*153,633,x,447,blue,4)}
 if(q>0){rect(1177,526,612,37,ink);center('写后同步',1482,544,24,ivory)}
 label('只画前四人　/　全束执行','跨束的块级协作需相应范围的同步');return}
if(id==='route'){
 for(const j of seq(16)){const x=187+103*j,k=j%2?8+(j-1)/2:j/2,X=187+103*k;
 tile(x,333,91,72,j,colors[j%2],true,30);tile(X,721,91,72,j,colors[j%2],true,30);
 const p=q>1?1-u:u;line(x,395,X,661,'#69787e70');dot(x+(X-x)*p,395+266*p,9,colors[j%2])}
 label('按路径重排　/　缩小到 16 项示意','重排数据与恢复顺序也要付出代价');return}
throw Error(id)
}
