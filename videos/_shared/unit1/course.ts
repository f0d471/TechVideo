import {seq,smooth,type Scene} from './model';
import {c,ink,green,blue,gray,ivory,clay,gold,line,rect,center,text,arrow,dot,tile,poly,label,halftone} from './ink';
import {postscript} from './postscript';
import {optics} from './optics';
import {transfer} from './transfer';
export function courseView(s:Scene){
 const {id,q,t}=s;
 if(id==='parts'||id==='select'){
 const at=(key:string)=>s.seg.captions?.some(v=>v.text.includes(key)&&s.f>=v.startFrame)??false;
 const sel=id==='select',count=sel&&q===3,enable=sel?q>=3||q===2&&at('改成一'):q>=2;
 const captured=sel?q===2&&at('存入二十一'):q>=4||q===3&&at('更新到二十一');
 const old=count?3:sel||q>=3?10:0;
 const input=count?1:sel||q===1||q>=3?11:10;
 const next=old+input,show=sel||q>=2;
 const wire=(x:number,y:number,X:number,Y:number,on=true)=>line(x,y,X,Y,on?blue:'#9da5a2',on?5:3);
 if(show){
 wire(1580,461,1700,461);wire(1700,461,1700,724);wire(1700,724,187,724);wire(187,724,187,393);arrow(187,393,449,393,blue,5);
 center(count?'下一列的编号':'把保存的值送回输入端',804,762,31,blue)
 }else arrow(187,393,449,393,blue,5)
 center(captured?next:old,307,342,67,blue);
 arrow(187,559,449,559,blue,5);center(captured?0:input,307,504,67,blue);
 poly([[453,307],[674,394],[674,542],[453,634],[453,510],[505,466],[453,425]],ink);
 center('+',579,464,87,ivory);center('加法器',560,677,32);
 const end=sel?950:show?1271:996;
 arrow(674,460,end,460,blue,5);
 center(next,811,410,66,blue);
 if(sel){
 wire(1112,724,1112,624,!enable);wire(1112,624,889,624,!enable);wire(889,624,889,552,!enable);arrow(889,552,950,552,enable?gray:blue);
 poly([[952,371],[1078,422],[1078,571],[952,622]],enable?green:ink);
 center(1,989,461,33,ivory);center(0,989,551,33,ivory);
 line(1015,315,1015,393,clay,4);center('选择器   '+Number(enable),1015,275,32,clay);
 arrow(1078,461,1271,461,enable?green:blue,5);center(enable?next:old,1172,412,45);
 }
 if(show){
 rect(1275,343,305,237,clay);center(count?'计数寄存器':'寄存器',1428,392,36,ivory);
 center(captured?next:old,1428,482,84,ivory);
 poly([[1370,580],[1390,557],[1410,580]],ivory);
 line(1390,580,1390,643,ink,4);center('↑  时钟上升沿',1390,673,29);
 }else text(q?'0 + 11 = 11':'0 + 10 = 10',1060,461,64)
 label(sel?'使能为 0 时保留旧值':'累加电路   /   分步观察',count?'计数器   ·   接受一次就加一':captured?'上升沿后，下一输入置零    Q = '+next:show?'沿前    D = '+(enable?next:old)+'     Q = '+old:'组合逻辑   ·   输出随输入而变');return true
 }
 if(id==='array'||id==='grouping'||id==='splitidx'){
 const split=id==='splitidx',group=id==='grouping',w=split&&q===3?5:4;
 const x=(i:number)=>248+i*161;
 if(group&&q===4){
 for(const j of seq(3)){
 const x=402+550*j;
 for(const i of seq(10))tile(x+(i%5-2)*94,379+Math.floor(i/5)*95,84,78,i,blue,true,32);
 arrow(x,540,x,630,green);center('本班最高分',x,696,40,green);center('班级  '+j,x,289,39)
 }
 label('网格   /   三个独立的块','块内编号从 0 开始');return true
 }
 const n=group&&q===1?9:10;
 for(const i of seq(10)){
 const a=x(i),lit=group||split||q>=3||!i||i===9;
 if(lit)rect(a-69,255,138,306,i===9?'#f5ce7f99':'#fffdf5a8');
 center(i,a,283,28,gray);
 center(10+i,a,360,46,lit?blue:gray);center(20+2*i,a,441,46,lit?blue:gray);
 line(a-60,484,a+60,484,ink,3);
 center(split&&!q&&i>=w?'—':group&&i>=n?'?':lit?30+3*i:'·',a,532,44,green)
 }
 for(const [i,v] of ['i','A','B','C'].entries())center(v,122,[283,360,441,532][i],34)
 if(split){
 for(const i of seq(Math.ceil(10/w)*w)){
 const a=154+136*i+36*Math.floor(i/w),bad=q===0,selected=bad?i%w===0:q===1?i%w===0:i===9;
 if(i%w===0){line(a-52,771,a+(w-1)*136+52,771,ink,3);center('块 '+Math.floor(i/w),a+(w-1)*68,816,30)}
 center(i%w,a,732,40,selected?clay:gray)
 if(selected){c.beginPath();c.moveTo(a,695);const X=x(bad?0:i);c.bezierCurveTo(a,615,X,646,X,565);c.strokeStyle=bad?clay:blue;c.lineWidth=5;c.setLineDash([2200*t,2300]);c.stroke();c.setLineDash([])}
 }
 label(q?'i = 块号 × 每块线程数 + 块内编号':'只用局部编号会重复写入',q===1?'0 × 4 = 0      1 × 4 = 4      2 × 4 = 8':q?'9 = '+Math.floor(9/w)+' × '+w+' + '+9%w:'遗漏 C[4] 至 C[9]');return true
 }
 if(group){
 for(const i of seq(10))if(q>0){
 arrow(x(i),570,x(i),641,i<n?blue:gray);
 tile(x(i),695,145,83,i<n?30+3*i:'空',i===n-1?green:clay,i<n)
 }
 if(q===0)center('最高分 = max ( C[0], … , C[9] )',960,691,54)
 if(q>=2){line(174,766,1770,766,green,6);center(q===3?'0 号线程比较十个数     →     57':'全组完成写入    ·    __syncthreads()',960,819,38,green)}
 label(q>=1?'共享内存   /   每人写一个位置':'从十个结果中选出一个',q===1?'提前比较会漏掉 57':'块内合作');return true
 }
 for(const i of seq(10))if(!i||i===9||q>=3){
 arrow(x(i),675,x(i),584);tile(x(i),720,133,70,'i = '+i,blue,true,29)
 }
 center('C[i] = A[i] + B[i]',960,812,46);label('线程   /   一份执行有自己的状态','相同代码，分别取数');return true
 }
 if(id==='warpform'){
 const split=q===3;
 for(let j=0;j<2;j++){
 const n=split?20:j?8:32;
 text('块 '+(split?j:0)+'    /    '+(split?'首束':'线程束 '+j),135,303+j*261,37);
 for(let i=0;i<32;i++)tile(164+i*51,409+j*261,46,91,i<n?(split?i:i+32*j):'',i===0?clay:blue,i<n&&(!q||i<=t*32),25)
 }
 center(split?'20 + 20':'32 + 8',960,814,52);
 label('40 个线程   /   每束 32 个位置','空位不能跨块合并');return true
 }
 if(id==='band'){
 for(const i of seq(10)){
 const X=226+i*162;
 for(const j of seq(4))rect(X+j*36,316,33,79,blue);
 center(10+i,X+70,274,34);if(q===0)center('4 B',X+70,455,29)
 }
 if(q){for(const i of seq(13)){
 const x=179+i*129;center(i+1,x,694,28);tile(x,589,120,90,i<3?'等':i+7,i<3?clay:green,i<3||i<=t*13,35)
 }center('时间  /  拍',960,780,33)}
 label('1 B = 8 bit',q?'等待 3 拍   ·   之后每拍 4 B':'32 位整数   ·   4 个字节');return true
 }
 return optics(s)||transfer(s)||postscript(s);
}
