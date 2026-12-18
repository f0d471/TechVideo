import {type Scene,graphPaper,equation,track,slab,blue,green,clay,ink,gray,ivory,rect,line,text,center,dot} from './labInk';
import {poly,type Pt} from '../unit1/ink';
import {edgeStep} from './labState';

export function rasterLab(s:Scene){
 const {id,q,t,age,span}=s,phase=age/span;
 if(id==='clipPlane'){
  const w=360,x=184,cut=x+w;
  graphPaper(124,222,840,600,60);
  const a:Pt=[x,732],b:Pt=[x+2*w,732],c:Pt=[x,252],d:Pt=[cut,732],e:Pt=[cut,492];
  poly([a,b,c],'#ae5a3830',clay,3);
  if(q>=3)poly([a,d,e,c],blue+'b0',blue,5);
  line(cut,210,cut,770,ink,3,[10,9]);
  for(const v of [a,b,c])dot(...v,10,ink);
  if(q>=1)dot(x+w*(q===1?t:1),732,13,green);
  if(q>=2)dot(x+w*(q===2?t:1),252+240*(q===2?t:1),13,green);
  for(const j of [0,1,2])center('x = '+j,x+w*j,797,31,j===1?green:ink);
  text('右裁剪面    x = W',1070,294,34,gray);
  equation(['W = 1','(0 + 2) / 2 = 1','(1 − 1) / 2 = 0','3 − 1 + 2 = 4','x′ = x / W'][q],
   ['右端顶点超出范围','下边交点   (1, −1)','斜边交点   (1, 0)','保留两个原顶点和两个交点','裁剪完成后做透视除法'][q]);
  return true;
 }
 if(id==='seam'){
  const a:Pt=[178,256],b:Pt=[934,256],d:Pt=[178,800],e:Pt=[934,800];
  poly([a,d,e],blue+'76',blue,3);poly([a,b,e],clay+'68',clay,3);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)dot(556+151.2*i,528+108.8*j,6,ivory);
  for(let i=-1;i<=1;i++)dot(556+i*151.2,528,i?11:17,i?(i>0?clay:blue):[ink,ivory,ink,blue][q]);
  line(556,494,556,300,ink,2,[6,8]);center('E = 0',556,272,29);
  const count=[null,0,2,1][q];
  text('相邻采样点   /   覆盖次数',1080,306,34,ink);
  for(let j=0;j<3;j++)slab(1170+j*195,525,154,j===1?String(count??'?'):'1',j===1?(q===3?green:ink):gray);
  text(['共享同一条边','两侧排除，留下背景','两侧接收，重复混合','只由一个三角形接收'][q],1080,696,36,blue);
  return true;
 }
 if(id==='feedback'){
  const n=q===3?2+Number(phase>.08)+Number(phase>.23)+Number(phase>.77):q===4?0:Math.max(0,q-Number(q>0&&t<.43));
  const {Q,D}=edgeStep(n);
  text('y = 3     /     E = 4y − 2x',136,226,35,ink);
  text(q===4?'四路并行 · 同一起点':'上升沿采样 · 电路示意',1782,226,31,gray,'right');
  for(let i=0;i<6;i++){
   const X=289+i*265,hot=q===4?i<4:i===n;
   center('x = '+(2+i),X,319,29,gray);
   slab(X,410,240,String(edgeStep(i).Q),hot?blue:'#77858b',44);
  }
  if(q===4){
   for(let j=0;j<4;j++){
    const X=289+j*265;
    line(289,460,289,510,blue,3);line(289,510,X,510,blue,3);track(X,510,X,606,t);
    slab(X,674,206,'8 − '+j*2+' = '+(8-j*2),green,31);
   }
   center('4 个结果',1486,674,40,green);return true;
  }
  slab(380,652,370,'Q    '+Q,clay,46);slab(949,652,290,'加法器   −2',ink);
  slab(1520,652,370,'D    '+D,blue,46);
  track(575,652,790,652,t);track(1105,652,1320,652,t);
  line(1520,711,1520,809,green,4);line(1520,809,380,809,green,4);track(380,809,380,714,t,green);
  center('下一上升沿   D → Q',949,765,31,green);return true;
 }
 if(id==='doubleArea'){
  const H=q<2?1:q===2?1+3*t:4,h=H*118;
  graphPaper(120,218,826,590,59);
  const a:Pt=[238,749],b:Pt=[710,749],p:Pt=[238+(4-H)/3*118,749-h];
  poly([a,b,[238,277]],'#19395114',gray,3);poly([a,b,p],blue+'95',ink,4);
  if(q===4){
   rect(102,207,890,650,'#eeeae0');
   graphPaper(120,218,826,590,59);
   const O:Pt=[182,750],B:Pt=[710,616],C:Pt=[293,381],op:Pt=[821,247];
   poly([O,B,C],blue+'aa',ink,4);poly([B,op,C],clay+'83',ink,3);
   line(...B,...C,ivory,5);dot(...O,10,green);
   center('起点',182,794,30);text('(Δx, Δy)',757,636,31);center('(x, y)',289,334,31);
   equation('E = Δx·y − Δy·x','有向面积   /   相同底边与高度');
   return true;
  }
  line(p[0],p[1],p[0],749,ink,3,[6,6]);dot(...p,11,green);
  center('底 = 4',474,806,33);text('高 '+H.toFixed(1),143,749-h/2,27,ink,'left',90);
  text(['子三角形','水平边的边函数','整块三角形','对面顶点的权重','两条向量张成的面积'][q],1066,290,32,gray);
  equation(['4 × 1 ÷ 2 = 2','E = 4 × 1 = 4','E = 4 × 4 = 16','4 / 16 = 2 / 8','E = Δx·y − Δy·x'][q],
  ['底乘高后取一半','E = 2 × 面积','总面积   16 ÷ 2 = 8','λ = 1/4','以起点为原点，取有向面积'][q]);
  return true;
 }
 if(id==='workload'){
  const a=[4,12,4][Math.min(q,2)],b=q<2?2:6;
  text('单样本算例   /   每格调用一次',150,243,34,gray);
  for(let i=0;i<12;i++){
   const x=145+i%4*182,y=295+Math.floor(i/4)*162;
   rect(x,y,170,150,i<a?blue:'#15293812');
   if(i<a)for(let j=0;j<b;j++)if(t*18>i+j)center('×',x+60+(j%2)*50,y+33+42*Math.floor(j/2),35,ivory);
  }
  equation(a+' × '+b+' = '+(a*b),['4 次调用，每次 2 次乘法','扩大覆盖范围','增加每次调用的乘法','12 × 2 与 4 × 6 的乘法次数相同','将表面颜色换成数组元素'][q]);
  if(q>=3)text(q===3?'调用次数与指令数分别测量':'C[i] = A[i] + B[i]',1090,727,36,green);return true;
 }
 return false;
}
