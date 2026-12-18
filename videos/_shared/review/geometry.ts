import {seq,type Scene} from '../unit1/model';
import {type Pt,blue,clay,ink,ivory,green,line,poly,dot,text,center,rect} from '../unit1/ink';
import {mixAt} from './flow';
import {graphics} from '../unit1/graphics';
export function geometry(s:Scene){
 const {id,q,t}=s;

 if(id==='sample'){
  const w=145,x=163,y=239;
  const sweep=q===0?1:Math.min(1,t*1.25);
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const X=x+w*i,Y=y+w*j;rect(X,Y,w-2,w-2,'#d7d5cf');
   const v=q===2?[.25,.75]:[.5];let n=0;
   for(const a of v)for(const b of v)if(j+b>(i+a)*.57+.32)n++;
   const reached=(i+j*.6)/8<=sweep;
   if(q&&reached)rect(X,Y,w-2,w-2,'rgba(39,118,147,'+n/v.length**2*.78+')');
   for(const a of v)for(const b of v)dot(X+w*a,Y+w*b,7,(q&&reached)&&j+b>(i+a)*.57+.32?ivory:ink);
  }
  const ex=x+w*6*Math.min(1,q===0?t*1.4:1),ey=y+(.32+(3.74-.32)*Math.min(1,q===0?t*1.4:1))*w;
  line(x,y+.32*w,ex,ey,clay,5);
  text(['像素中心','单点覆盖','多重采样'][q],1180,367,57);
  rect(1180,425,420*Math.max(.2,t),4,clay);
  text(['x = 0.5, 1.5, 2.5, …','每格 1 个样本','每格 4 个样本'][q],1180,505,37,blue);
  text(['列号从 0 开始','中心在边的哪一侧','2 / 4 = 50%'][q],1180,647,39,green);return true;
 }
 if(id==='increment'&&q===2){
  center('E(x + 1, y) = E(x, y) − 2',960,265,55,ink);
  const phase=t*5,n=Math.min(4,Math.floor(phase)),sub=phase-Math.floor(phase);
  for(const j of [0,1,2]){
   const x=[411,960,1509][j];
   rect(x-181,422,362,154,j===1?blue:green);
   center(['寄存器 Q','加法器','下一值 D'][j],x,364,36,ink);
   center([String(8-n*2),'− 2',String(6-n*2)][j],x,499,63,ivory);
   if(j<2)line(x+181,498,x+365,498,ink,5);
  }
  line(1509,576,1509,716,clay,4);line(1509,716,411,716,clay,4);line(411,716,411,578,clay,4);
  const px=1509-1098*Math.min(1,sub*1.4);
  dot(px,716,11,clay);
  center('时钟上升沿    D → Q',960,795,42,clay);return true;
 }
 if(id==='area'){
  const v:Pt[]=[[204,824],[1092,824],[204,256]],P=(x:number,y:number):Pt=>[204+222*x,824-142*y];
  const u=q===1?Math.sin(2*Math.PI*s.age/s.span):0;
  const p=P(1-u,1-u),cols=[clay,green,blue],r=mixAt(1-u,1-u);
  for(const j of seq(3)){
   poly([v[(j+1)%3],v[(j+2)%3],p],cols[j]+'ad',ivory,4);
   dot(...v[j],11,cols[j]);text(['A   (0, 0)','B   (4, 0)','C   (0, 4)'][j],v[j][0]-24,v[j][1]+(j===2?-34:43),30,cols[j]);
   text('ABC'[j],1230,342+j*114,41,cols[j]);
   if(q<2){
    rect(1320,328+j*114,Math.max(12,r.w[j]*320*Math.max(.2,t)),30,cols[j]);
    text(r.w[j].toFixed(2),1790,342+j*114,34,ink,'right');
   }else{
    text(r.areas[j]+' / 8  =  '+r.w[j].toFixed(2),1320,342+j*114,40,ink);
   }
  }
  dot(...p,12,ivory);if(q!==1)text('P   (1, 1)',p[0]+25,p[1]-38,34,ink);
  text(q===3?'λ = E(P) / E(顶点)':q===2?'权重之和 = 1':'总面积 = 4 × 4 ÷ 2',1210,732,40,blue);return true;
 }
 if(id==='fragment'||id==='edge'||id==='paint'){graphics(s);return true}
 return false
}
