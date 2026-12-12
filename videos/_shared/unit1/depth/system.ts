import {type Scene,seq} from '../model';
import {c,line,arrow,dot,rect,text,center,tile,green,blue,clay,ink,ivory,gold,gray,label,screen,bench,poly,grad} from '../ink';
import {colors,script,stack} from './draw';
import {depthWeight,memorySegments,ringOffset} from './sim';
import {samples} from './series';
export function system(s:Scene){
const {q,t,id}=s;
if(id==='streams2'){
 const bad=q===3;
 for(const [i,v] of ['计算流','复制流','主机'].entries()){const y=345+i*209;text(v,99,y,36);arrow(298,y,1815,y,gray,2)}
 tile(bad?850:576,345,422,90,'写入 C',blue);
 if(q){tile(bad?410:947,345,204,90,'记录 E',clay);tile(bad?410:947,554,204,90,'等待 E',clay);
 const x=bad?410:947;arrow(x,403,x,403+t*93,clay,4)}
 const x=q===0?823:bad?796:1274;
 tile(x,554,329,90,'复制到主机',green);
 if(q>=2){arrow(x,615,x,705,green);tile(x,763,316,83,'完成后读取',ink)}
 if(q===2)center('实测　30  33  36  39  42  45  48  51  54  57',770,847,29,green);
 label(['不同流间缺少依赖','记录事件 → 等待事件','回传完成后再读','记录过早，无法保证先写后读'][q],'cudaEventRecord　/　cudaStreamWaitEvent');return
}
if(id==='bytes'){
 script(['device.cpp   /   87–88, 101, 825–831','CP_RING_SIZE = 1u << 16','CP_CL_BYTES  = 64','off = tail & (size − 1)','memcpy(…, cl, 64)','tail += 64'],[1,3,5,3][q]);
 const old=q===3?1023:7;const a=old*64;const b=(old+1)*64;
 center('第 '+old+' 行',1476,322,38);tile(1476,457,508,105,a+' B',blue,true,49);
 arrow(1476,532,1476,532+112*t,clay);text('+ 64',1531,582,31,clay);
 tile(1476,731,508,105,b+' B',clay,true,49);
 label('64 KiB　/　1 024 行 × 64 B','下一行在环内的偏移　'+ringOffset(old+1)+' B');return
}
if(id==='emit'){
 const states=['S_IDLE','S_ISSUE_AR','S_WAIT_R','S_EMIT'];
 for(let j=0;j<4;j++){tile(323+425*j,349,346,90,states[j],blue,j===[2,3,3,0][q],37);if(j<3)arrow(506+j*425,348,558+j*425,348)}
 const msg=['arvalid && arready','rvalid && rready','cmd_out_ready','!has_cmd_w'][q];
 center(msg,959,523,53,ink);
 for(const j of seq(64))rect(169+25*j,648,22,64,q===0?'#b3b6b5':q>=3?gray:q===2&&j<16*t?clay:blue);
 center(['等待数据　/　head = 448','接收一行　/　64 B','推进 offset　/　示例长度 16 B','head = 448 + 64 = 512'][q],960,810,41);
 label('VX_cp_fetch.sv　127–154 行','按代码推演　/　队列取完与任务完成分开判断');return
}
if(id==='three'||id==='sweep'){
 const rows=(n:number,k:number,p:number)=>samples.filter(a=>a[0]===n&&a[1]===k&&a[2]===p).map(a=>a[4]).sort((a,b)=>a-b);
 const n=id==='sweep'&&q===3?40000:4000000;
 const max=n===40000?1.2:45;
 const titles=['逐步往返','只留 B','全部驻留'];
 if(id==='three'){
 const X=(v:number)=>464+v*26;
 for(let i=0;i<3;i++){
 const a=rows(n,8,i),y=352+i*175;const active=q===0||q===3||q===i+1;
 text(titles[i],122,y-13,40,active?colors[i]:gray); text([384,272,48][i]+' MB',123,y+44,30,gray);
 line(X(0),y,X(47),y,gray,2);
 a.forEach((v,j)=>{if(j<11*t)dot(X(v),y+(j%3-1)*22,9,active?colors[i]:gray)});
 line(X(a[5]),y-49,X(a[5]),y+49,ink,4);
 text(a[5].toFixed(2),1813,y,41,colors[i],'right')
 }
 center('每点为一次计时　/　竖线为中位数（ms）',960,830,32,gray)
 }else{
 const X=(v:number)=>230+(v-1)*150,Y=(v:number)=>785-483*v/max;
 for(let i=0;i<5;i++){line(225,Y(i*max/4),1300,Y(i*max/4),'#6c797955');text((i*max/4).toFixed(2),195,Y(i*max/4),26,gray,'right')}
 for(const k of [1,4,8])center(k+' 步',X(k),834,30,gray);
 for(const i of seq(3)){
 const a=[1,4,8].map(k=>rows(n,k,i)[5]);const end=Math.min(q,2);
 for(let j=0;j<=end;j++){const x=X([1,4,8][j]),y=Y(a[j]);dot(x,y,10,colors[i]);if(j){const prev=X(j===1?1:4);line(prev,Y(a[j-1]),prev+(x-prev)*t,Y(a[j-1])+(y-Y(a[j-1]))*t,colors[i],5)}}
 text(titles[i],1442,325+i*159,36,colors[i]);text(a[end].toFixed(3)+' ms',1442,387+i*159,42,ink)}
 }
 label('RTX 4060 Laptop　/　'+n.toLocaleString('en-US')+' 个元素','scan.cu　·　锁页缓冲　·　每组 11 次主机计时');return
}
throw Error(s.id)
}
