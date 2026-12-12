import {type Scene,seq} from '../model';
import {c,line,arrow,dot,rect,text,center,tile,green,blue,clay,ink,ivory,gold,gray,label,screen,bench,poly,grad} from '../ink';
import {colors,script,stack} from './draw';
import {depthWeight,memorySegments,ringOffset} from './sim';
export function optics(s:Scene){
const {q,t,id}=s;
if(id==='camera'||id==='perspective'){
 const persp=id==='perspective', x0=210,y0=770;
 const proj=(x:number,y:number):[number,number]=>[x0+x*191,y0-y*114];
 const eye=persp?0:q===0?2+2*t:4;
 for(let j=1;j<=4;j++){line(...proj(0,j),...proj(5,j),'#324b5938');text('z = '+j,105,y0-j*114,24,gray)}
 const A=proj(eye,0),B=proj(persp?3:5,persp?3:4),D=proj(persp?0:2,persp?1:0);
 if(persp){
 poly([A,D,B],'#2a70a221',blue);line(...D,...B,clay,9);
 const M=proj(1.5,2);if(q>0){line(...A,...M,green,4);dot(...M,12,green);text('实物中点',M[0]-112,M[1]-74,31,green)}
 }else{line(...D,...B,gray,2,[8,6]);line(...A,...B,blue,5);dot(...B,15,clay);text('桌角',B[0]-72,B[1]-56,34,clay)}
 dot(...A,16,ink);text('相机',A[0]-32,831,32);
 line(...proj(0,1),...proj(5,1),blue,4);dot(...proj(eye+(persp?.75:(5-eye)/4),1),12,green);
 if(persp){
 center(['u = 0   →   u = 1','1.5 ÷ 2 = 0.75','屏幕权重  ¼  /  ¾','校正后  ½  /  ½'][q],1500,306,42);
 for(let i=0;i<2;i++){
 const y=450+211*i;center(i?'透视校正':'直接插值',1500,y-63,30,gray);
 for(const j of seq(400)){const u=i?depthWeight(j/400):j/400;rect(1300+j,y,1,74,Math.floor(u*8)%2?clay:ivory)}
 const l=i?.75:.5;line(1300+l*400,y-8,1300+l*400,y+83,ink,6)}
 }else{script(['x = 5 − 2 = 3','x′ = (5 − 4) / 4','[ 5, 1 ]  →  5 − 2 × 1','x′ = x / w'],q,1250,294,556,500)}
 label(persp?'屏幕位置 ¾　/　纹理位置 ½':'相机侧视图　/　成像面 z = 1',persp?'权重分别除以 w，再归一化':'视图变换 → 投影 → 裁剪 → 透视除法');return
}
if(id==='increment'){
 for(let j=0;j<6;j++)for(let i=0;i<8;i++){
 const v=4*j-2*i;const x=210+i*119,y=772-j*90;
 const lit=q===0?i===2&&j===3:q===1?j===3&&i<=2+t*5:q===2?j===3&&i<=5:j>=1;
 tile(x,y,100,74,v,v===0?gold:v<0?clay:blue,lit,34)}
 for(let j=0;j<=3;j++)dot(210+j*238,804-j*90,5,clay);
 text('E = 4y − 2x',1220,333,55);
 text('向右一格',1220,450,34,gray);text('E ← E − 2',1220,516,53,blue);
 text('向上一格',1220,626,34,gray);text('E ← E + 4',1220,692,53,green);
 label('有向边  (0,0) → (4,2)','零值落在边上　/　覆盖规则另判');return
}
if(id==='depthtest'){
 const mix=q>=2;const first=q===3?clay:blue;
 for(const i of seq(2)){
 const x=190+i*865; const a=i?first===blue?clay:blue:first,b=a===blue?clay:blue;
 center((a===blue?'蓝 → 红':'红 → 蓝'),x+309,284,41);
 for(let j=0;j<2;j++){const z=j?b:a;const y=404+j*207;
 poly([[x,y+63],[x+220,y-39],[x+350,y+66],[x+126,y+147]],z,ink);
 center(mix?'α ½':z===blue?'0.7':'0.2',x+173,y+56,37,ivory);
 if(q||!j)arrow(x+370,y+54,x+520,547,ink,3)}
 if(mix){rect(x+525,460,153,170,'black');c.save();c.globalAlpha=.5;rect(x+525,460,153,170,a);rect(x+525,460,153,170,b);c.restore()}
 else rect(x+525,460,153,170,q?clay:a);
 center(mix?(b===blue?'½ 蓝 + ¼ 红':'½ 红 + ¼ 蓝'):q?'深度 0.2':a===blue?'深度 0.7':'深度 0.2',x+560,734,31)}
 label(mix?'黑底　/　关闭深度写入，按顺序混合':'深度初值 1　/　较小者通过并更新','Vulkan　·　Fragment Operations');return
}
if(id==='gather'){
 if(q===3){tile(940,340,247,91,'旧值 5',clay);for(const i of [0,1]){const x=539+i*811;arrow(950,408,x,528);tile(x,585,274,90,'5 + 1 = 6');arrow(x,660,940,739)}tile(940,795,247,91,'只留下 6',clay)}
 else{for(const i of seq(4)){const x=385+376*i,xx=385+376*((i+1)%4);tile(x,337,214,102,10*(i+1),blue,true,52);
 tile(x,750,214,102,q===2?(i===0?40:10*i):'out['+i+']',green,true,43);
 const from=q?xx:x,to=q?x:xx;arrow(from,q?668:420,from+(to-from)*t,q?668-248*t:420+248*t,i===3?clay:blue,5)}}
 label(q===3?'并发读改写　/　一次更新丢失':q?'Gather　/　输出决定读谁':'Scatter　/　输入决定写哪一格','GPU Gems 2　§ 31.1.3');return
}
if(id==='partition'||id==='capacity'){
 const cap=id==='capacity'; const n=q?65:64;
 for(const i of seq(4)){
 const x=318+i*424;
 center('分区 0'+(i+1),x,286,32);
 tile(x,376,383,69,'16 384 × 32 bit',clay,true,32);
 if(cap){
 const h=340;rect(x-191,445,382,h,'#adbaba55');
 for(const j of seq(4)){const w=382*n/64;rect(x-191,445+j*85,382,78,j===3&&q>0?'#b6553244':blue);center('块 '+j,x,482+j*85,32,j===3&&q>0?clay:ivory);if(q)rect(x+191,445+j*85,w-382,78,clay)}
 }else{
 tile(x,470,381,67,'Warp Scheduler',ink,q===2,28);
 for(const j of seq(32)){const a=j>=16&&q===1;rect(x-181+j%8*46,550+Math.floor(j/8)*40,41,34,a?clay:blue)}
 center(q===1?'16 FP32 + 16 INT32':'16 FP32 + 16 FP32',x,754,31);
 tile(x,824,380,56,'Texture',green,q===3,25)}
 }
 label(cap?'256 线程 × '+n+' 寄存器 × 4 块 = '+(256*n*4):'Ada　/　单个 SM 的运算能力示意',cap?'总量估算，按块均摊示意　/　上限 65 536':'NVIDIA Ada　·　图 5 与第 10 页');return
}
if(id==='matrix'){
 const A=[10,20,30,40],B=[1,2,3,4];
 const k=q===0?0:q===1?1:3;
 for(const j of seq(3))for(const i of seq(4)){
 const a=Math.floor(i/2),b=i%2;const v=j===0?A[i]:j===1?B[i]:A[a*2]*B[b]+A[a*2+1]*B[b+2];
 tile(231+593*j+190*b,422+a*176,164,145,j===2&&i>k?'':v,colors[j],q>1||(j===0?a===0:j===1?b===k:i===k),65)}
 center('×',623,512,72);center('=',1214,512,72);
 center(['10 × 1 + 20 × 3 = 70','10 × 2 + 20 × 4 = 100','8 个输入　·　16 次使用','矩阵乘加　/　输入复用'][q],960,794,50,blue);
 label('AB　/　每行与每列做内积','教学矩阵　·　不代表指令瓦片尺寸');return
}
throw Error(s.id)
}
