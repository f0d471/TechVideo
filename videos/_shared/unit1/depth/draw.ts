import {type Scene,seq} from '../model';
import {c,line,arrow,dot,rect,text,center,tile,green,blue,clay,ink,ivory,gold,gray,label,screen,bench} from '../ink';
import {budget,trace,units} from './sim';
import {optics} from './optics';
import {program} from './program';
import {system} from './system';
export const colors=[blue,clay,green,ink];
export function script(rows:string[],q:number,x=105,y=276,w=1020,h=530){
 screen(x,y,w,h);const dy=(h-52)/rows.length;
 rows.forEach((s,i)=>{const cy=y+26+dy*(i+.5);if(i===q){rect(x+6,cy-dy*.48,w-6,dy*.96,'#ffffff16');rect(x+6,cy-dy*.48,6,dy*.96,gold)}
 text(s,x+39,cy,Math.min(43,dy*.56),i===q?gold:ivory,'left',w-72)})
}
export function stack(x:number,y:number,n:number,d:number,t:number,col=blue){
 const b=bench(x,y,68,.32,.72);
 for(const i of seq(n)){const a=i%d-(d-1)/2,z=Math.floor(i/d)-(Math.ceil(n/d)-1)/2;
 b.slab(a,0,z,.93,.93,.14+.42*Math.max(0,Math.min(1,t*2-i/n)),col)}
}
export function deepView(s:Scene){
 const {q,t,id,ep}=s;
 if(ep===2)return optics(s);
 if(ep===3)return program(s);
 if(ep===4)return system(s);
 if(id==='tick'){
 const z=trace[q];const prev=q?trace[q-1].sum:0;
 const tags=['时钟 ↑','输入','有效','加法器','总分 Q','已接收'];
 tags.forEach((v,i)=>text(v,130,304+92*i,34,gray));
 for(const [i,a] of trace.entries()){
 const x=460+i*248;line(x-110,270,x-110,815,'#73868855');
 if(i>q)continue;
 [i+1,a.x,i===1?0:1,a.candidate,a.sum,a.n].forEach((v,k)=>tile(x,304+k*92,196,68,v,k===2?i===1?clay:green:k>3?clay:blue,i===q,40))
 }
 center('Q  ←  '+prev+(q===1?'':' + '+z.x),1570,402,44,blue);arrow(1570,465,1570,465+t*130);center(z.sum,1570,692,99,clay);
 label(q===1?'有效 = 0　两份状态都保持':'有效 = 1　边沿接收','计数器随有效输入一起前进');return
 }
 if(id==='rounding'){
 const x=930;line(158,512,1760,512,ink,4);
 [16777216,16777217,16777218].forEach((a,i)=>{const xx=340+590*i;line(xx,487,xx,537,ink,3);center(a,xx,597,48,i===1?clay:blue);center(i===1?'精确和':'可表示',xx,414,33,i===1?clay:green)});
 dot(x-(q===1?t:q>1?1:0)*590,512,17,clay);
 center(['2²⁴ + 1 − 2²⁴','16 777 217  →  16 777 216','16 777 216 − 16 777 216 = 0','( 2²⁴ − 2²⁴ ) + 1 = 1'][q],960,755,61,ink);
 label('IEEE 754　/　binary32','每一步取最接近值，中点取偶');return
 }
 if(id==='pipe'){
 const n=[1,4,6,13][q];const step=Math.round(([0,1,4,6][q])+(n-[0,1,4,6][q])*t);
 for(let i=0;i<13;i++){center(i+1,345+i*114,326,31,gray);for(let j=0;j<4;j++){
 let a=i-j;tile(345+i*114,422+100*j,102,80,a>=0&&a<10&&i<step?String.fromCharCode(65+a):'',a===0?clay:i===3?green:blue,a>=0&&a<10&&i<step,38);
 if(!i)text('阶段 '+(j+1),120,422+100*j,33)}}
 arrow(287,800,287+step*114,800,clay);label('第一份经过 4 拍','连续接收　/　10 份共 4 + 9 = 13 拍');return
 }
 if(id==='crossover'||id==='dynamic'){
 const dyn=id==='dynamic',n=dyn?4:[1,2,2,3][q];
 if(dyn&&q<3){
 for(let i=0;i<3;i++){
 const x=380+i*570;stack(x,460,i===1?4:16,i===1?2:4,i===q?t:1,colors[i]);
 center(['16 个小核','4 个大核','按阶段组合'][i],x,678,40,colors[i]);center(['1 × 16','2 × 4','2  →  16'][i],x,765,45,ink)}
 label('Hill & Marty  /  等资源示意','单核性能假设　P(r) = √r');return
 }
 const X=(f:number)=>185+1050*f,Y=(v:number)=>792-490*v;
 for(let i=0;i<=4;i++){const x=X(i/4),y=Y(i/4);line(185,y,1235,y,'#65777860');text(i/4,166,y,24,gray,'right');center(i*25+'%',x,838,26,gray)}
 for(let i=0;i<n;i++){
 const a=budget(0)[i],f=i===n-1?t:1;line(X(0),Y(a),X(f),Y(budget(f)[i]),colors[i],5);
 text(['16 × 小核','4 × 大核','1 大 + 12 小','动态组合'][i],1330,294+i*121,36,colors[i]);text(['1 − f + f / 16','(1 − f) / 2 + f / 8','(1 − f) / 2 + f / 14','(1 − f) / 2 + f / 16'][i],1330,346+i*121,30,gray)}
 const f=dyn||q===3?.8:8/9;
 if(q>=2||dyn){line(X(f),278,X(f),790,gray,2,[8,8]);center(f===.8?'80%':'8 / 9',X(f),250,32);budget(f).slice(0,n).forEach((a,i)=>dot(X(f),Y(a),9,colors[i]))}
 label('Hill & Marty　/　16 BCE　·　时间（秒）',dyn?'0.157 − 0.150 ≈ 7 ms':'横轴 f　/　可并行部分占基准时间的比例');return
 }
 if(id==='warp96'){
 const sizes=[32,48,96];for(const [i,b] of sizes.entries()){
 const y=345+i*191; text(b+' 人 / 块',104,y,34,ink);
 for(let j=0;j<units(b);j++){
 const x=380+j*309;const count=b===48&&j%2?16:32;
 for(const k of seq(32))rect(x+(k%16)*17,y-34+Math.floor(k/16)*40,14,34,k>=count?'#c3c4bd':i===[0,1,1,2][q]?k<32*t?blue:clay:'#7e9299');
 line(x,y+53,x+270,y+53,gray,2)
 }text(96/(units(b)*32)*100+'%',1660,y,41,green)}
 label('每段 32 个位置','有效线程数 ÷ 线程束总位置数');return
 }
 if(id==='twopass'){
 for(const i of seq(4)){const y=310+142*i;for(let j=0;j<8;j++)tile(150+j*76,y,66,68,10+i+3*j,blue,q===0||i===1,25);
 arrow(751,y,751+t*175,y);tile(1050,y,174,78,'最大值 '+(31+i),clay,q>0,28);
 if(q>=2)arrow(1170,y,1440,529,green)}
 if(q>=2)tile(1600,529,264,116,'局部示例　34',green,true,34);
 label('第一轮　/　每块写一个局部结果','第二轮　/　同流读取全部局部结果（局部示意）');return
 }
 const rows=['LD    R5, [addr]','ADD   R6, R5, R2','MUL   R7, R2, R3'];
 if(q>=2)rows.reverse(),rows.unshift(rows.pop()!);
 script(rows,q===0?0:1);
 center(q>=2?'R2  ×  R3':'R5  +  R2',1485,398,59,ink);
 for(let i=0;i<8;i++)tile(1240+i*72,556,64,70,i,clay,i===5,29);
 center(q>=2?'乘法可以先做':'R5 等待写回',1485,706,40,q>=2?green:clay);
 label('指令依赖示意　/　互不别名，无额外副作用','CUDA Programming Guide　§ 8.2.3')
}
