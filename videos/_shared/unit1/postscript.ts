import {type Scene,seq} from './model';
import {c,ink,blue,green,ivory,clay,gray,gold,arrow,rect,center,text,line,poly,dot,tile,bench,label} from './ink';
export function postscript(s:Scene){
 const {id,q,t,p}=s;
 if(id==='atlas'){
 const img=(c as CanvasRenderingContext2D & {atlas:HTMLImageElement}).atlas;
 const w=1480,h=w*img.height/img.width,x=220,y=248;
 c.drawImage(img,x,y,w,h);
 const [a,b,d,e]=[[.012,0,.975,.045],[.033,.09,.152,.33],[.032,.423,.94,.21],[.972,.08,.023,.84]][q];
 const X=x+a*w,Y=y+b*h,W=w*d,H=h*e;
 c.save();c.globalAlpha=.6*t;
 rect(x,y,w,Y-y,ink);rect(x,Y,X-x,H,ink);rect(X+W,Y,x+w-X-W,H,ink);rect(x,Y+H,w,y+h-Y-H,ink);c.restore();
 c.strokeStyle=gold;c.lineWidth=5;c.strokeRect(X-2,Y-2,W+4,H+4);
 label(['主机接口','图形处理集群','共享二级缓存','显存控制器'][q],'NVIDIA Ada   /   完整 AD102   ·   图 1');return true
 }
 if(id==='special'){
 if(q===4){
 poly([[804,771],[1220,252],[1609,695]],'#83b7b8ac',ink,4);
 line(269,318,1157,570,blue,5);line(1157,570,1740,735,gray,3,[10,12]);
 dot(269,318,16,ink);dot(1157,570,18,clay);
 center('光线',495,331,37,blue);center('交点',1157,630,38);
 label('RT Core   /   加速求交','交点属性交给着色程序');return true
 }
 const left=[[19,38],[10,20]],right=[[1,3],[2,1]];
 const cell=(x:number,y:number,num:number,on:boolean,col:string)=>tile(x,y,154,129,num,col,on,52);
 const col=q===1&&s.seg.captions?.some(v=>v.text.includes('右边这一列')&&v.startFrame<=s.f)?1:0;
 for(const i of seq(2))for(const j of seq(2)){
 const y=389+i*143;
 if(!i||q>=2)cell(246+j*170,y,left[i][j],true,i===0&&q===2?gray:blue);
 cell(825+j*170,y,right[i][j],q!==1||j===col,clay);
 if(q===1&&!i&&j<=col||q>=2)cell(1405+j*170,y,left[i][0]*right[0][j]+left[i][1]*right[1][j],q>=2||col===j,green);
 }
 for(const [i,l] of ['成绩','权重','加权总分'].entries())center(l,330+i*578,260,37);
 center('×',622,461,76);center('=',1202,461,76);
 if(q===3)center('A 为成绩，B 为权重，C 为已有的累加值',960,663,32,gray);
 center(q===0?'每行一个人   ·   每列一套权重':q===1?(col?'19 × 3 + 38 × 1 = 95':'19 × 1 + 38 × 2 = 95'):q===2?'10 × 1 + 20 × 2 = 50      10 × 3 + 20 × 1 = 50':'D = A × B + C',936,752,51);
 label(q===3?'Tensor Core   /   矩阵乘累加':'矩阵乘法   /   一行与一列','本例初始累加值为零');return true
 }
 if(id==='devices'){
 const a=bench(736,543,99,-.2+.10*p,.83,27);
 if(!q)a.chip(true);
 if(q===1||q===2){
 a.shade(0,0,0,9,6,.8);a.slab(0,0,0,9,6,.21,'#264d55');
 if(q===1){
 a.slab(0,.22,0,4.9,5,.36,ink);
 center('GPU',...a.project(0,.6,0),43,ivory);
 for(const x of [-3.4,3.4])for(const z of [-1.35,1.35])for(const i of seq(5))a.slab(x,.22+i*.18,z,1.36,2,.13,i===4?blue:'#ae9470');
 }else{
 for(const j of seq(2)){a.slab(j?1.96:-1.96,.22,0,3.82,4.97,.38,j?green:blue);center(j?'GPU':'CPU',...a.project(j?1.96:-1.96,.6,0),42,ivory)}
 }}
 if(q===3){for(const i of seq(8))for(const j of seq(5)){
 const x=168+i*129,y=297+j*100;
 rect(x,y,125,97,(i===4&&j===2)?gold:'#9db7bf');
 poly([[x,y+97],[x+125,y],[x+125,y+97]],i===4&&j===2?clay:'#6990a4')
 }}
 text(['独立显卡','H100 SXM','移动 SoC','Mali 分块渲染'][q],1275,377,55,ink,'left',550);
 text(['本地显存','封装内的 HBM3','共享系统内存','片上保留中间值'][q],1275,503,45,blue,'left',550);
 text(['主机与设备传输','宽接口传输数据','多个处理器访问','按需写回'][q],1275,595,33,gray);
 label('存储组织示意   /   位置与数量简化',['桌面图形','数据中心','移动设备','画面分块'][q]);return true
 }
 if(id==='traffic'){
 const add=q>=2?10:0,scale=1210/(add+2.56);
 for(const i of seq(2)){
 const y=350+i*224,ms=64/(i?1000:25);
 text(i?'1,000 GB/s':'25 GB/s',128,y+49,36);
 if(add)rect(428,y,scale*add,98,blue);
 rect(428+add*scale,y,Math.max(5,ms*scale*t),98,clay);
 text((ms+add).toFixed(3)+' ms',Math.max(655,428+(add+ms)*scale),y-38,34,ink,'right')
 }
 center(!add?'64 MB ÷ 带宽     ·     2.56 ÷ 0.064 = 40':q===2?'12.56 ÷ 10.064 ≈ 1.248':'传送减少，设备上仍有计算和读写',963,805,45);
 label('假设带宽   /   同一批 64 MB 数据',add?'蓝色为计算 10 ms   ·   橙色为传输':'十进制单位   ·   不计固定开销');return true
 }
 return false
}
