import {type Frame,c,ink,ivory,green,blue,clay,gold,gray,screen,rect,text,center,tile,line,label,arrow,poly,dot,bench,grad,seq,paper,asm,lines,note,colors,code,chip,photo,lattice,bits,signal,warp,reductions,mask,collect,two,schedule} from './kit';
export function operand(s:Frame){
const {id,q,u,r,t}=s;
if(id==='ports'){
 const width=q===2&&r>.5?8:q===1?1:32;
 const b=bench(584,532,63,-.27,.98,28);
 for(const i of seq(32)){
 const x=(i%8-3.5)*1.51,z=(Math.floor(i/8)-1.5)*2.37;
 for(let j=0;j<3;j++)b.slab(x,0,z+j*.62-.6,1.26,.56,i<width?.22+u*.48:.07,i<width?[blue,blue,clay][j]:'#c6c8c4')}
 note(['R2 + R5 + RZ → R9',width+' × 8 B = '+width*8+' B  读',width+' × 4 B = '+width*4+' B  写','容量与端口分别计'],q);
 label('每组两读一写　/　逻辑数据量','未计旁路、复用或具体端口实现');return}
if(id==='state'){
 const bank=q===2?1:0;
 for(const j of seq(2)){text('Warp '+j,120,335+j*285,32,gray);
 for(let k=0;k<3;k++){const y=320+j*280+k*72;
 text('R'+(k+1),331,y,28,ink);
 for(const i of seq(12))tile(479+i*111,y,98,61,k===1?10+i+j*32:'·',i===9?clay:blue,j===bank&&k===1&&i<12*u,28)}}
 label('只显示每束前 12 列　/　编号从零开始','逻辑索引　=　束、寄存器号、线程位置');return}
if(id==='capacity'){
 photo('sm',104,240,873,609);
 note(['每分区 16 384 × 4 B','4 × 64 KiB = 256 KiB','1 536 × '+(q===2&&r<.5?'42 = 64 512':'43 = 66 048'),'共享存储单独计算'],q,1028,751);
 label('Ada　·　图 5　/　单个 SM','总量上限 65 536 个 32 位单位');return}
if(id==='bank'){
 const n=q<2?1:4;
 for(const i of seq(n)){
 const x=q<2?933:341+i*412;
 for(let j=0;j<4;j++)tile(x,322+79*j,q<2?739:347,69,'R'+(j*n+i),blue,q<2?j===1||j===2:i===1||q===2,33);
 if(n===4)center('Bank '+i,x,653,34);
 const ports=q===1?2:1;
 for(let j=0;j<ports;j++){const X=x+(j-(ports-1)/2)*417;
 arrow(X,693,X,693+90*u,q===3&&i===1?clay:gray,5);center('读口 '+(i+j),X,827,32,ink)}}
 if(q===3){rect(575,282,355,7,clay);center('R1 + R5',750,250,30,clay)}
 label(q===3?'R1、R5 都选 Bank 1':'读端口数量与存储组织','每个 bank 每拍接受一个读地址的模型');return}
if(id==='address'){
 if(q<2){
 for(const j of seq(4)){center('Bank '+j,352+j*402,286,38);for(const k of seq(4)){
 const v=k*4+j;tile(352+j*402,395+k*105,361,84,'R'+v+'    '+v.toString(2).padStart(5,'0'),k===1?clay:blue,j===1&&k<4*u,34)}}
 center('R5   =   001  |  01         R9   =   010  |  01',960,820,40,ink)}
 else{
 paper('VX_opc_gpr_bank.sv',lines('opc_gpr_bank',q===2?[73,74,75,76,77]:[92,93,94,95,96,97]),q===2?1:[1,3],1107);
 note(['低两位选 bank','高位选局部行','组号 + 束槽 + 局部行','独立读地址与写地址'],q,1234,565)}
 label('Vortex　/　NUM_BANKS = 4','按编号取余只用于这份配置');return}
if(id==='collect'){
 if(q<2){
 for(let i=0;i<4;i++)tile(327+i*415,723,320,91,'Bank '+i,i===1?clay:blue,true,35);
 for(let j=0;j<2;j++){const x=570+j*790,b=j===0?1:q?1:2;
 tile(x,330,343,90,j===0?'R1':q?'R5':'R2',j&&q?clay:blue);
 const z=327+b*415;
 arrow(x,403,x+(z-x)*u,403+242*u,j&&q?clay:blue,5)}
 center(q?'第一个请求通过　/　done = 01':'两个请求可以一起接受',960,843,32)}
 else{paper('VX_opc_unit.sv　/　条件节选',['93    src_valid[i] = … && (src_regs[i] != 0)','      && ~opd_fetched_st1[i];',...lines('opc_unit',[187,190,191,193])],q===2?[0,2]:[3,4,5],1187);
 note(['已收下　01','还缺少　10','实际交接　10','合计　11'],q,1314,480)}
 label('优先级示意　/　每一位表示一个来源','请求接受和数据到达分开观察');return}
if(id==='sim'){
 const hot=[0,2,3,4][q];const rows=code['banks.txt'].slice(0,5);
 const tags=['来源','ready','done','grant','finish'];
 tags.forEach((v,i)=>center(v,316+i*318,306,35,gray));
 for(let j=0;j<5;j++){
 const a=rows[j].split(' ');[a.slice(0,2).join('  '),...a.slice(2).map(x=>x.split('=')[1])].forEach((v,i)=>{
 tile(316+i*318,396+j*93,295,79,v,j===2?clay:j===3?green:blue,j===hot||j===1&&q===1,38)})}
 label('Icarus Verilog 12　/　banks.sv　仿真输出','自建模型　·　上升沿之前采样');return}
if(id==='execute'){
 if(q===1){photo('sm',102,243,850,605);note(['整数加法','浮点与特殊运算','地址计算与访存','按指令分工'],1)}
 else{
 tile(964,317,494,83,q===3?'19 + 38':'操作数与指令',ink,true,39);
 for(let i=0;i<3;i++){const x=390+i*568;
 arrow(962,378,962+(x-962)*u,378+133*u,i===0?blue:gray);
 tile(x,600,456,114,['INT32','FP32','Load / Store'][i],colors[i],i===0||q!==3,43);
 center(['整数运算','浮点运算','地址与数据'][i],x,731,37,gray)}
 if(q===3)center('线程 9　·　R9 ← 57',388,831,38,clay)}
 label('执行资源分类　/　逻辑示意','指令类型、操作数和目标资源');return}
if(id==='return'){
 paper('probe.cu　/　sum.sass',asm('sum',['0080','0090','00a0','00b0','00c0']),[3,4,4,0][q]);
 note(['R9 = 19 + 38','C + 9 × 4 B','实测　C[9] = 57','两条加载去哪里取数？'],q);
 label('256 个结果逐项核对　/　sm_89','下一单元　·　存储层次');return}
throw Error(id)
}
