import {seq,type Scene} from '../unit1/model';
import {c,type Pt,grad,blue,clay,ink,ivory,green,line,poly,dot,text,center,rect} from '../unit1/ink';
import {mixAt} from './flow';
import {graphics} from '../unit1/graphics';
function gallery(s:Scene,painting:HTMLImageElement){
 const {q,t}=s;
 const p=q===0?t:1;
 const z=8-p*1.2;
 const project=(x:number,y:number,d:number):Pt=>[960+(x-.86*p)*1130/(z-d),550+(y-.38)*1130/(z-d)];
 const plane=(a:number,b:number,d:number,w:number,h:number)=>[project(a,b,d),project(a+w,b,d),project(a+w,b+h,d),project(a,b+h,d)];
 c.save();c.beginPath();c.rect(86,192,1748,716);c.clip();
 const floor=project(0,2.04,0)[1];
 rect(85,floor,1750,930-floor,grad(0,floor,0,920,'#998473','#e7d9c6'));
 for(let j=-10;j<=10;j++)line(...project(j,2.04,0),...project(j,2.04,4.2),'#61493748',1.7);
 for(const j of seq(5))line(...project(-10,2.04,j*.9),...project(10,2.04,j*.9),'#533e372a',2);
 rect(85,floor-9,1750,10,'#74655b');
 const a=plane(-1.92,-1.52,0,3.84,3.04);
 c.shadowColor='#3725196e';c.shadowBlur=27;c.shadowOffsetX=16;c.shadowOffsetY=23;
 poly(plane(-2.1,-1.7,0,4.2,3.4),grad(...a[0],...a[2],'#59391f','#bb8d51','#513322'),'#2b231b',5);
 c.shadowColor='transparent';poly(plane(-2,-1.6,0,4,3.2),ivory);
 c.drawImage(painting,...a[0],a[1][0]-a[0][0],a[2][1]-a[0][1]);
 if(q>0){
 const tri=[a[0],a[1],a[3]];poly(tri,q===1?'#2445614a':grad(...a[0],...a[2],'#b24930','#edd177','#256489'),ivory,4);
 for(const pt of a)dot(...pt,9,ivory);
 if(q===2)for(const j of seq(3))dot(...tri[j],12,[clay,green,blue][j]);
 }
 c.restore();
 if(!q)text('梵高《麦田与柏树》  ·  大都会艺术博物馆',1030,854,23,ink,'left',729);
 if(q>0){const end:Pt=[1410,345];line(...a[1],...end,clay,3);text(q===1?'两个三角形':'三个顶点',1440,345,44);text(q===1?'共用一条边':'位置与颜色',1440,422,32,blue)}
}
export function geometry(s:Scene,art:HTMLImageElement){
 const {id,q,t}=s;
 if(id==='world'){gallery(s,art);return true}
 if(id==='sample'){
 const w=145,x=163,y=239;
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){
 const X=x+w*i,Y=y+w*j;rect(X,Y,w-2,w-2,'#d7d5cf');
 const v=q===2?[.25,.75]:[.5];let n=0;
 for(const a of v)for(const b of v)if(j+b>(i+a)*.57+.32)n++;
 if(q)rect(X,Y,w-2,w-2,'rgba(39,118,147,'+n/v.length**2*.78+')');
 for(const a of v)for(const b of v)dot(X+w*a,Y+w*b,7,j+b>(i+a)*.57+.32?ivory:ink)
 }
 line(x,y+.32*w,x+w*6,y+3.74*w,clay,5);
 text(['像素中心','单点覆盖','多重采样'][q],1180,367,57);
 text(['x = 0.5, 1.5, 2.5, …','每格 1 个样本','每格 4 个样本'][q],1180,505,37,blue);
 text(['列号从 0 开始','中心在边的哪一侧','2 / 4 = 50%'][q],1180,647,39,green);return true
 }
 if(id==='increment'&&q===2){
 center('E(x + 1, y) = E(x, y) − 2',960,265,55,ink);
 const n=Math.min(4,Math.floor(t*5));
 for(const j of [0,1,2]){
 const x=[411,960,1509][j];
 rect(x-181,422,362,154,j===1?blue:green);
 center(['寄存器 Q','加法器','下一值 D'][j],x,364,36,ink);
 center([String(8-n*2),'− 2',String(6-n*2)][j],x,499,63,ivory);
 if(j<2)line(x+181,498,x+365,498,ink,5)
 }
 line(1509,576,1509,716,clay,4);line(1509,716,411,716,clay,4);line(411,716,411,578,clay,4);
 center('时钟上升沿    D → Q',960,795,42,clay);return true
 }
 if(id==='area'){
 const v:Pt[]=[[204,824],[1092,824],[204,227]],P=(x:number,y:number):Pt=>[204+222*x,824-149.25*y];
 const u=q===1?Math.sin(t*Math.PI):0;
 const p=P(1-u,1-u),cols=[clay,green,blue],r=mixAt(1-u,1-u);
 for(const j of seq(3)){
 poly([v[(j+1)%3],v[(j+2)%3],p],cols[j]+'ad',ivory,4);
 dot(...v[j],11,cols[j]);text(['A   (0, 0)','B   (4, 0)','C   (0, 4)'][j],v[j][0]-32,v[j][1]+(j===2?-39:43),30,cols[j]);
 text('ABC'[j],1250,342+j*114,41,cols[j]);if(q<2)rect(1346,328+j*114,r.w[j]*433,30,cols[j]);if(q>=2)text(r.areas[j]+' / 8  =  '+r.w[j].toFixed(2),1346,342+j*114,40,ink)
 }
 dot(...p,12,ivory);if(q!==1)text('P   (1, 1)',p[0]+25,p[1]-40,34,ink);
 text(q===3?'λ = E(P) / E(顶点)':q===2?'权重之和 = 1':'总面积 = 4 × 4 ÷ 2',1210,732,40,blue);return true
 }
 if(id==='maps'&&q===2){center('C[i] = A[i] + B[i];',960,438,92,blue);center('57  =  19  +  38',960,648,66,green);return true}
 if(id==='fragment'||id==='edge'||id==='vertex'||id==='paint'){graphics(s);return true}
 return false
}
