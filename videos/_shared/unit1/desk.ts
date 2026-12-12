import {c,init,ground,finish,rect,line,text,center,screen,blue,ink,clay,ivory,gold,gray,green,arrow} from './ink';
import {smooth,type Scene} from './model';
type Evidence={title:string,file:string,code?:string,picture?:string,img?:HTMLImageElement,n?:number};
type Row=[number,string|number[]|null,string,string,string,string];
type Lesson={k:number,title:string,type:string,rows:Row[],proof:(Evidence|null)[]};
export async function prepare(archive:Record<string,Lesson>){
 for(const l of Object.values(archive))for(const p of l.proof)if(p?.picture){
  const image=new Image();image.src=p.picture;await image.decode();p.img=image;
 }
}
function source(p:Evidence,r:Row,k:number,q:number,t:number){
 const x=98,y=245,w=1040,h=595;
 c.save();c.shadowColor='#20323d48';c.shadowOffsetY=17;c.shadowBlur=36;
 rect(x,y,w,h,p.code?ink:'#fff');c.restore();
 if(p.code){
  screen(x,y,w,h);
  const ranges=String(r[1]).split(',').map(pair=>pair.split('-').map(Number));
  const rows=p.code.split('\n').flatMap(str=>{
    const n=parseInt(str);if(!ranges.some(([a,b=a])=>n>=a&&n<=b))return [];
    let v=str.slice(7).trim().replace(/\s+/g,' ').replace(/\/\/.*$/,'').replace(/\/\*.*?\*\//g,'').trim();
    if(!v)return [];
    const lines=[];
    while(v.length>52){
      let cut=v.lastIndexOf(' ',52);if(cut<24)cut=Math.max(...[',','(',')',';','+'].map(c=>v.lastIndexOf(c,51)+1));
      if(cut<18)cut=52;
      lines.push(v.slice(0,cut));v=v.slice(cut).trimStart();
    }
    return [...lines,v].map((s,i)=>({n:i?'':String(n),s:(i?'  ':'')+s}));
  });
  if(!rows.length)throw Error(p.title);
  const spacing=Math.min(63,510/rows.length),size=Math.min(32,spacing*.67,28);
  rows.forEach(({n,s},i)=>{
   const cy=y+h/2+(i-(rows.length-1)/2)*spacing;
   const focus=k===11&&q===2?/steady_clock|auto t=|double ms/.test(s):k===10&&q===0?/fence|append_/.test(s):/issue_fire|r_tail\[qid\]|r_tail_lo_staging|state <=|stg_opd_mask|wb_inuse_regs &=|add eax|lea eax|@P0|@%p1|cudaMemcpy\(result|swap\(|median_ms|arb_valid_in|arb_ready_in|inuse_regs <=|writeback_fire =|hold_ready =|cp_reg_write|result\[9\]=|return a|if \(i|hello_gpu<<<|cuobjdump|^ELF |^PTX /.test(s);
   if(focus)rect(x+16,cy-spacing*.47,(w-32)*t,spacing*.94,'#f6bf4721');
   text(n,x+78,cy,21,'#a4b9c1','right');text(s,x+108,cy,size,focus?gold:ivory,'left',w-132);
  });
 }else{
  const img=p.img!;
  const crop=k===4&&q===3?[.012,.019,.49,.194]:k===4&&q===4?[0,.47,1,.38]:Array.isArray(r[1])?r[1]:k===1?[.1,.532,.8,.236]:k===3&&q===0?[.09,.075,.82,.322]:[0,0,1,1];
  const [a,b,xw,yh]=crop,iw=img.width*xw,ih=img.height*yh;
  const scale=Math.min((w-24)/iw,(h-24)/ih)*(.96+.04*t),dw=iw*scale,dh=ih*scale;
  const X=x+(w-dw)/2,Y=y+(h-dh)/2;
  c.drawImage(img,img.width*a,img.height*b,iw,ih,X,Y,dw,dh);
  const mark=(u:number,v:number,j:number,l:number)=>{
    c.strokeStyle='#cc5725';c.lineWidth=4;c.strokeRect(X+dw*u,Y+dh*v,dw*j*t,dh*l);
  };
  if(k===0)mark(.08/xw,.11,.58/xw,.57);
  if(k===1)mark(.012,.38,.97,.32);
  if(k===3&&q===0)mark(.06,.49,.92,.15);
  if(k===3&&q===1)mark(.032,.076,.91,.065);
  if(k===4){
   if(!q)mark(.024,.08,.16,.33);
   if(q===1)mark(.035,.143,.138,.69);
   if(q===2)mark(.067,.06,.74,.665);
   if(q===3)mark(.08,.256,.89,.23);
   if(q===4)mark(.024,.747,.95,.088);
  }
  if(k===5){const left=q===2;mark((144+(left?1:5)*16.55)/420,(121+(left?3:2)*16.55)/315,16.55/420,16.55/315)}
  if(k===7&&q===1)mark(.60,.084,.35,.824);
  if(k===7&&q===2)mark(.059,.421,.86,.104);
  if(k===11)mark(.02,.732,.96,.126);
 }
 const ref=p.file?.split('/').at(-1);
 const src=p.code?(p.file.startsWith('vortex/')?'Vortex eec98f07   /   ':'本机实验   /   ')+ref+'   ·   L'+r[1]:p.title+(p.title.includes('PDF')?'':'   /   PDF '+p.n);
 text(src,98,902,25,blue,'left',1040);
}
function diagram(k:number,q:number,t:number){
 const x=1220,y=610,w=564;
 if(k===0){
  const vals=[[16,16],[16,8],[.25,.20],[.10,.14]][q];
  vals.forEach((v,i)=>{text(i?'4 大核':'16 小核',x,y+i*95,26);rect(x+120,y-13+i*95,320*t*v/Math.max(...vals),28,i?clay:blue);text(v,x+w,y+i*95,30,ink,'right')});
  text(['相同预算','峰值吞吐 · 相对值','耗时 · 秒','耗时 · 秒'][q],x,802,25,gray);return;
 }
 if(k===5){
  for(let i=0;i<32;i++){
   const a=x+i%8*68,b=y-40+Math.floor(i/8)*60;
   const hit=i===(q===2?25:21);
   rect(a,b,64,56,hit?gold:i<(q===2?25:21)*t?'#c1d3dc':'#fffaf0');
   center(i,a+32,b+28,23,hit?ink:gray);
  }return;
 }
 if(k===10){
  const phases=['队头','暂存低半','已提交队尾'];
  phases.forEach((v,i)=>{const a=x+i*192;text(v,a,y,25,gray);rect(a,y+35,166,99,i===1?clay:ink);center([448,q>=2?'512':'—',q>=3?512:448][i],a+83,y+84,50,ivory)});
  if(q===3)arrow(x+276,y+180,x+276+193*t,y+180,green,5);
  text(['空队列','准备写入','仍为空','出现工作','发读地址','等待读数据'][q],x,823,31,green);return;
 }
 if(k===1&&q>0){
  text('inuse_regs    /    位图节选',x,610,25,gray);
  for(let i=0;i<8;i++){
   const a=x+i*70;
   rect(a,671,64,76,i===5?clay:'#c6c8bd');
   center(i===5?(q===3?'0':'1'):'·',a+32,709,40,i===5?ivory:gray);
   center('r'+i,a+32,786,22);
  }return;
 }
 if(k===2&&q>=2){
  ['valid','ready','fire'].forEach((v,i)=>{
   center(v,x+80+200*i,615,29,gray);
   rect(x+200*i,673,160,94,i===2?(q===3?green:clay):ink);
   center(i===0||q===3?1:0,x+80+200*i,720,44,ivory);
  });
  center('∧',x+180,720,30);center('=',x+380,720,30);return;
 }
 if(k===8&&q===2){
   ['i = 10','i = 9'].forEach((v,i)=>{
    const y=628+i*106;
    text(v,x,y,30);arrow(x+131,y,x+222,y,blue,4);
    text(i?'LDG  →  IADD3  →  STG':'EXIT',x+248,y,29,i?green:clay,'left',327);
   });return;
 }
 if(k===11&&q>=3){
  for(let i=0;i<8;i++){
   const a=x+i*70;
   rect(a,650,59,56,blue);rect(a,710,59,56,clay);
   center('↑',a+29,678,31,ivory);center('↓',a+29,738,31,ivory);
  }
  text('假设方案   /   每轮各传 16 MB × 2',x,810,25,gray);return;
 }
 const stages=[
 [],['加载','标忙','释放','保存'],['就绪','仲裁','选中','交接'],['着色','覆盖','执行','负载'],
 ['芯片','集群','分区','寄存器','共享'],[],['源函数','-O0','-O2','实测'],['源码','设备','打包','查询','映像'],['条件','比较','退出','复查'],['初始化','同步','回传','推算'],[],['指南','换址','计时','预测','核算']
 ][k];
 const step=w/stages.length;
 stages.forEach((v,i)=>{
 const a=x+i*step;
 if(i)line(a-step*.5,666,a+step*.5,666,'#7b8990',2);
 });
 stages.forEach((v,i)=>{
 const a=x+(i+.5)*step;
 rect(a-12,654,24,24,i===q?clay:i<q?blue:'#abb3b2');
 center(v,a,729,i===q?31:25,i===q?ink:gray,step-5);
 });
}
export function desk(ctx:CanvasRenderingContext2D,bg:HTMLImageElement,s:Scene,l:Lesson){
 init(ctx,bg);c.save();ground();
 const r=l.rows[s.q],p=l.proof[r[0]]!,t=smooth(s.age/56);
 text('GPU   /   0'+s.ep,98,76,25,blue);
 line(301,76,1350,76,'#47555b80',1.4);text(l.type,1822,76,25,gray,'right',445);
 text(l.title,94,159,55,ink,'left',1730);
 if(l.k===11&&s.q===4){
  text('假设只改一处',98,324,34,blue);
  line(98,369,1104,369,gray,1);
  text('每一轮都上传 B',98,447,43,ink);text('8 × 16 MB',1104,447,45,ink,'right');
  text('仅第一轮上传 B',98,572,43,green);text('1 × 16 MB',1104,572,45,green,'right');
  text('减少的请求量',98,716,36,gray);text('7 × 16 MB',1104,716,42,blue,'right');
  text('由 observe.cu 第 39–46 行推演   /   保留每轮 A 上传与 C 回传',98,902,25,blue);
 }else source(p,r,l.k,s.q,t);
 text(r[2],1210,296,39,ink,'left',604);
 rect(1210,354,160*t,6,clay);
 const trigger:Record<string,string>={'0.3':'十六个小核只花','5.3':'两行各四十','9.3':'前九格','11.4':'三十二兆'};
 const marker=trigger[l.k+'.'+s.q];
 const answered=!marker||s.seg.captions?.some(v=>v.text.includes(marker)&&v.startFrame<=s.f);
 if(answered){
 text(r[3],1210,423,48,blue,'left',604);
 text(r[4],1210,500,33,ink,'left',604);
 diagram(l.k,s.q,t);
 }else{
 text(['0.3','5.3','9.3','11.4'].includes(l.k+'.'+s.q)?({0:'16 小核   与   4 大核',5:'每行 8 个数  +  8 B 填充',9:'只复制前 36 B',11:'8 次往返  +  1 次上传'} as Record<number,string>)[l.k]:'',1210,445,34,blue);
 rect(1210,550,550,3,gray);
 }

 text(['论文模型 · 理想均分','开源实现 · 非 NVIDIA RTL','接口逻辑推演','跨代对照','逻辑框图 · 非芯片版图','行主序 · 零起点','x86-64 · GCC 15.2','手册 13.5  /  实验 13.3.73','sm_89 · vecAdd','独立分配 · 同步回传','开源实现 · 状态推演','RTX 4060 Laptop · WSL'][l.k],1822,902,25,gray,'right',646);
 finish();
 if(s.cap){
  const v=s.cap.text;c.font='500 38px "Inter","Noto Sans SC"';const w=Math.min(1740,c.measureText(v).width+70);
  rect(960-w/2,975,w,75,'#102330f5');rect(960-w/2,975,6,75,gold);center(v,960,1011,38,ivory,w-44);
 }
 c.restore();
}
