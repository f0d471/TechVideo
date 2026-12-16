import {type Scene} from '../unit1/model';
import {center,blue,clay,gray,ink,ivory,gold,line,dot,rect,arrow,text,screen} from '../unit1/ink';
const plans=[
 [['Vulkan','光栅化与颜色混合'],['NVIDIA','统一着色架构'],['GPU Gems 2','纹理与数组计算']],
 [['Intel SDM','ADD 与操作数编码'],['CUDA Binary Utilities','设备指令反汇编'],['NVCC','编译与设备映像']],
 [['CUDA Runtime','复制与同步'],['Vortex','命令队列与电路'],['RTX 4060 Laptop','传输量与实测时间']]
];
const routes=[
 [['空间位置','顶点','投影','屏幕坐标'],['采样位置','覆盖','插值','片元着色'],['输出颜色','深度','混合','帧缓冲']],
 [['编译','源代码','目标文件','可执行文件'],['执行','指令译码','操作数','结果写回'],['异构计算','主机程序','设备函数','数组输出']],
 [['位置','主机数组','设备地址','独立存储'],['顺序','计算','回传','主机读取'],['代价','传输量','设备驻留','总时间']]
];
export function guide(s:Scene){
 const {q,t,ep,id}=s;
 if(id==='sources'){
 plans[ep-2].forEach(([name,role],j)=>{
 const y=303+216*j,on=q===j;
 line(156,y+96,1756,y+96,'#24344338',2);
 if(j>q)return;
 dot(187,y,on?12:6,on?clay:gray);text(name,252,y,52,on?ink:gray,'left',768);
 arrow(1050,y,1060+125*(on?t:1),y,on?clay:gray,3);text(role,1260,y,45,on?blue:gray,'left',530);
 });return true}
 if(id.startsWith('route')&&id!=='route'){
 routes[ep-2].forEach(([topic,...stages],j)=>{
 const y=310+212*j,on=q===j; text(topic,136,y,48,on?blue:gray);
 line(465,y,1700,y,'#455b6b44',3);
 stages.forEach((v,k)=>{const x=645+k*475;rect(x-178,y-48,356,96,on?ink:'#e5e1d8');center(v,x,y,39,on?ivory:gray);if(on)rect(x-178,y+48,t*356,5,clay)});
 });return true}
 return false
}
export function code(lines:string[],active:number,main:string,detail:string,eq:string,w=990){
 const y=225,h=600;screen(98,y,w,h);
 const step=(h-90)/lines.length;
 lines.forEach((v,j)=>{const cy=y+45+step*(j+.5);if(active===j)rect(117,cy-step*.46,w-38,step*.92,'#ffffff16');
 text(v,148,cy,Math.min(42,step*.57),active===j?gold:ivory,'left',w-90)});
 const X=w+184; text(main,X,354,54,blue,'left',1820-X);text(detail,X,495,38,ink,'left',1820-X);line(X,568,1798,568,'#53667777');text(eq,X,680,44,clay,'left',1820-X)
}
