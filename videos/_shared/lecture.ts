import type {Scene} from './unit1/model';
const maps=[
 ['硬件选择',['程序','数据依赖','并行计算'],['性能','延迟','吞吐率'],['芯片','控制与缓存','计算通路'],['供数','存储带宽','传输时间']],
 ['架构演进',['绘制','顶点变换','覆盖与着色'],['分工','固定功能','可编程着色'],['共享','统一计算资源','数组与矩阵']],
 ['异构编程',['编译','类型与指令','符号与链接'],['指令集','编码与译码','寄存器与结果'],['CUDA','编译目标','线程与数组']],
 ['异构执行',['存储','分配与寻址','复制范围'],['执行','顺序与同步','命令提交'],['复用','传输路径','端到端时间']]
] as const;
export function plate(c:CanvasRenderingContext2D,s:Scene,ep:number){
 c.save();c.fillStyle='#162d3d';c.fillRect(0,0,1920,1080);c.textAlign='left';c.textBaseline='middle';
 const put=(v:string,y:number,size:number,color:string)=>{c.font='700 '+size+'px "Microsoft YaHei",sans-serif';c.fillStyle=color;c.fillText(v,163,y,1590)};
 put('GPU 体系结构     /     0'+ep,291,46,'#c9d6da');
 put(s.title,500,119,'#fffdf7');c.fillStyle='#e7b451';c.fillRect(168,650,167,9);
 put(['','数据并行、延迟与吞吐率','从固定图形管线到通用并行计算','编译、指令集与执行目标','数据的位置、执行顺序与传输开销'][ep],769,50,'#e1e9e6');c.restore()
}
export function treeView(c:CanvasRenderingContext2D,s:Scene,ep:number){
 const [root,...rows]=maps[ep-1];
 c.save();c.textAlign='left';c.textBaseline='middle';
 const label=(v:string,x:number,y:number,n:number,color:string,w=460)=>{c.font='700 '+n+'px "Microsoft YaHei",sans-serif';c.fillStyle=color;c.fillText(v,x,y,w)};
 const branch=(x:number,y:number,X:number,Y:number,color:string,w:number)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);const h=(x+X)/2;c.bezierCurveTo(h,y,h,Y,X,Y);c.stroke()};
 label(root,130,525,71,'#182f40',367);
 rows.forEach(([k,a,b],j)=>{
 const y=525+(j-(rows.length-1)/2)*(630/rows.length),on=s.q===j,col=on?'#a84727':'#476071';
 branch(516,525,720,y,col,on?6:2);label(k,755,y,on?57:48,col,276);
 [a,b].forEach((v,l)=>{const Y=y+(l-.5)*73;branch(1030,y,1230,Y,col,on?4:2);label(v,1265,Y,39,on?'#153e5b':'#52646c')});
 });c.restore()
}
