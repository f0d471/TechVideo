import {type Frame,c,ink,ivory,green,blue,clay,gold,gray,screen,rect,text,center,tile,line,label,arrow,poly,dot,bench,grad,seq,paper,asm,lines,note,colors,code,chip,photo,lattice,bits,signal,warp,reductions,mask,collect,two,schedule} from './kit';
export function dispatch(s:Frame){
const {id,q,u,r,t}=s;
if(id==='where'){
 if(q<2){chip(s.p);for(const i of seq(10))tile(1060+i%5*165,425+Math.floor(i/5)*122,146,98,30+3*i,i===9?clay:blue,i===9||q===0,48);
 center(q?'2 × 4 + 1   =   1 × 5 + 4':'19 + 38 = 57',1390,710,52)}
 else{photo('ad102-full-gpu',89,255,1100,597);note(['输出    C[9]','工作    (2, 1)','位置    SM  ?','条件    能放得下'],q)}
 label('逐项加法　/　第 10 个结果',q<2?'i = 9':'NVIDIA Ada　/　完整 AD102 逻辑图');return}
if(id==='launch'){
 for(const i of seq(4)){const y=311+i*144;const k=q===3?3-i:i;
 text('块 '+k,110,y+29,32,colors[k]);for(const j of seq(64)){
 const active=q===2?k===3:q===3?i<4*u:q===1?k<=u*4:j<64*u;
 rect(296+20*j,y,17,63,active?k===3&&j===63?gold:colors[k]:'#cbc9c3')}
 text(k*64+' – '+(k*64+63),1630,y+30,32)}
 label('sum  <<< 4, 64 >>>','3 × 64 + 63 = 255');return}
if(id==='image'){
 const target=q===0?-1:q===3?59:107;
 for(const i of seq(256)){const x=i%16,y=Math.floor(i/16),b=Math.floor(x/8)+2*Math.floor(y/4);
 const X=134+x*59,Y=265+y*37;rect(X,Y,56,34,i===target?clay:i===107&&q?green:b===3?blue:['#d2ddd9','#c2ced1'][b%2]);
 if(q>=2||b===3)center(q===1?(y%4)*8+x%8:i,X+28,Y+17,20,b===3||i===target?ivory:ink)}
 note(['图宽 16　块宽 8','x = 8 + 3　 y = 4 + 2','6 × 16 + 11 = 107','6 × 8 + 11 = 59'],q);
 label('16 × 16　/　每块覆盖 8 × 4',q===3?'少算 6 × 8 = 48 格':'块内编号  2 × 8 + 3 = 19');return}
if(id==='sm'){
 photo(q===0?'ad102-full-gpu':'sm',98,237,1038,625);
 note(['组内共用一片存储','分区保留线程状态','一个 SM 可放多个块','算术单元按操作使用'],q);
 label('NVIDIA Ada　/　图 '+(q?5:1),'官方逻辑框图　·　非物理版图');return}
if(id==='fit'){
 const n=[24,24,16,16][q],d=q===3?2:3,b=q===0?1:q===3?3:2;
 const B=bench(601,497,51,-.27,.94,29);
 for(const i of seq(64)){const x=(i%8-3.5)*1.53,z=(Math.floor(i/8)-3.5)*1.19;
 B.slab(x,0,z,1.37,1.04,i<b*n?.22+.56*u:.1,i<b*n?colors[Math.floor(i/n)]:'#ccd2cf')}
 center('共享存储',1474,319,38);for(const j of seq(6))tile(1474,407+j*70,466,54,j+1,colors[Math.floor(j/d)],j<d*b,25);
 center('线程位置   '+b*n+' / 64',596,823,38);
 label('缩小模型　/　每块 '+n+' 人 + '+d+' 份存储','min( ⌊64 / '+n+'⌋,  ⌊6 / '+d+'⌋ ) = '+Math.min(Math.floor(64/n),Math.floor(6/d)));return}
if(id==='waves'){
 const jobs=schedule([q<2?2:4,2,2,2,2,2,1],3);
 for(let i=0;i<3;i++)text('SM '+i,103,381+151*i,39);
 for(let i=0;i<=6;i++){line(348+i*235,301,348+i*235,780,'#51616b4a');center(i,348+i*235,816,27)}
 for(const a of jobs){const y=328+a.core*151,x=348+a.start*235;const w=235*Math.min(a.d,Math.max(0,u*6-a.start));if(w>8){rect(x+3,y,w-6,106,a.j===0?clay:a.j===6?green:blue);if(w>160)center('块 '+a.j,x+w/2,y+54,38,ivory)}}
 label('假设每台一次接一块　/　时间单位',q<2?'三台 × 5 份时间　·　使用 13 份':'先空出的资源可以继续接工作');return}
if(id==='probe'){
 paper(q===1?'sm_89   /   mapBlocks.sass':'probe.cu   /   mapBlocks',q===1?asm('mapBlocks',['0010','0030','0040','0070','0090']):['mapBlocks <<<128, 128>>> (out)','if (threadIdx.x == 0) {','    mov.u32  sm, %smid','    out[blockIdx.x] = sm','}'],[0,3,3,2][q]);
 note(['128 块 × 128 人','%smid　/　采样位置','一个块只写一个数','不同编号共 24 种'],q);
 label('RTX 4060 Laptop　/　记录逻辑节选','PTX ISA　§ 10.8　·　位置可能改变');return}
if(id==='map'){
 const data=code['observed.txt'][2].split(' ').map(Number);
 if(q===0){lattice(210,373,8,3,213,157,i=>['块 '+i+' → '+data[i],colors[data[i]%4],i<Math.max(6,u*24)],31)}
 else{
 const arr=seq(24).map(k=>seq(128).filter(i=>data[i]===k));
 for(const [j,a] of arr.entries()){
 const x=150+j*70;center(j,x,814,30,ink);
 for(const [k,v] of a.entries())tile(x,733-k*65,64,56,v,k%2?blue:green,v<=u*128,24)}
 text(q===1?'列底为 SM 号，格内为块号':'三次运行  /  128 个位置逐一相同',120,276,36)}
 label('实测　/　mapBlocks　·　sm_89','记录地点，未记录开始与结束时刻');return}
if(id==='dispatch'){
 if(!q){photo('fermi',105,230,883,632);note(['Fermi　/　2010','GigaThread','线程块 → SM','块内分组'],1,1094,650)}
 else{paper('Vortex　/　VX_cta_dispatch.sv　·　省略类型转换',['264   kmu_num_warps =','        … + (…)(|kmu_block_size[NT_BITS-1:0])','269   partial_tmask =','        (…(1) << block_size_r[NT_BITS-1:0]) − 1','270   part_warp_r = |block_size_r[NT_BITS-1:0]'],q===1?[0,1]:[2,3,4],1120);
 lattice(1318,394,8,3,65,89,i=>[i,blue,i<19],25);center(q===1?'19 = 2 × 8 + 3':'(1 << 3) − 1 = 7',1537,742,43)}
 label(q?'教学配置　/　8 个位置一组':'NVIDIA Fermi　/　第 18 页',q?'最后一组　00000111':'历史架构的派发层次');return}
throw Error(id)
}
