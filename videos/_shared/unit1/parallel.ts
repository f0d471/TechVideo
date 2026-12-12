import {spoken,seq,slots,sumTree,clamp,smooth,type Scene} from './model';
import {ink,green,blue,gold,ivory,gray,clay,rect,text,line,center,tile,bench,arrow,label,poly,halftone} from './ink';
import {vector,focus,pair} from './objects';
export function parallel(s:Scene){
 const {id,q,t,p}=s;
 if(id==='race'||id==='chain'||id==='tree'){
  const tree=id==='tree',two=id==='race';
  const rows=sumTree(seq(10).map(i=>10+i));
  if(tree){
   const pos=(r:number,i:number)=>[960+(i-(rows[r].length-1)/2)*Math.min(166*2**r,1480/Math.max(1,rows[r].length-1)),280+r*135] as const;
   const stage=q===0?0:q===1?1+Number(spoken(s,'下一轮算出')):q===2?3+Number(t>.58):4;
   rows.forEach((row,r)=>row.forEach((v,i)=>{
    const [x,y]=pos(r,i),hot=r<=stage;
    if(r>0)for(const j of [2*i,2*i+1])if(rows[r-1][j]!==undefined){
     const [X,Y]=pos(r-1,j);line(X,Y+34,x,y-35,hot?blue:'#b5bab6',hot?3:1)
    }
    tile(x,y,117,66,hot?v:'',r===stage?gold:r===4?green:blue,hot,34)
   }));
   label('整数求和   /   最长路径 4 层',q<3?'10 → 5 → 3 → 2 → 1':'浮点运算要重新检查舍入误差');return
  }
  const step=160,active=two?10:q===0?Number(spoken(s,'第一步加十'))+Number(spoken(s,'第二步加十一'))+Number(spoken(s,'第三步再加十二')):q===1?3+Math.floor(7*smooth(s.age/(s.span*.88))):10;
  let total=0;const y=two?390:507;
  text('累加   /   sum += A[i]',120,y-126,39,ink);
  for(const i of seq(10)){
   const x=240+step*i;total+=10+i;
   const show=!two||i<Math.floor(11*smooth(s.age/(s.span*.65)))||q>0;
   if(i<9)arrow(x+58,y,x+99,y,i<active-1?blue:gray,3);
   tile(x,y,112,82,show&&i<active?total:'',i===active-1?gold:blue,show&&i<active,34);
   center('+ '+(10+i),x,y-74,26,gray);
   if(two){tile(x,717,119,88,30+3*i,green,q>1||q===1&&t>.3,38);center((10+i)+'+'+(20+2*i),x,634,30,blue)}
  }
  if(two)text('逐项相加   /   C[i] = A[i] + B[i]',120,551,37,ink);
  else center(!active?'sum = 0':active===10?'sum = 145':(active-1)*(18+active)/2+'  +  '+(9+active)+'  =  '+active*(19+active)/2,960,728,66);
  label(two?'同样的加法次数':'每一步都读上一步的结果',two?'先看输入是否就绪':'原顺序   /   10 个时间单位');return
 }
 if(id==='columns'){vector(s,10,q===0?(spoken(s,'第二列')?1:0):q===1?9:-1,q>1);label('10 组独立加法','只读输入   /   分开写入');return}
 if(id==='schedule'||id==='latency'||id==='hide'||id==='warps'){
   const warp=id==='hide'||id==='warps',lat=id==='latency';
   if(warp&&id==='warps'&&q===0){
    const a=bench(967,578,104,-.26+.23*p,.92,24);
    for(const i of seq(32)){
      const x=(i%8-3.5)*1.68,z=(Math.floor(i/8)-1.5)*1.52,h=.18+.5*smooth((s.age-i*2)/40);
      a.shade(x,0,z,1.51,1.3,h);a.slab(x,0,z,1.51,1.3,h,blue);center(i,...a.project(x,h,z),34,ivory);
    }
    label('Warp   /   同一个块里的 32 个线程','逻辑编号   ·   非物理布局');return
   }
   if(warp){
    for(const a of seq(2)){
     const y=366+a*300;
     text(a?'多组驻留':'只看第一组',112,y-85,36);
     const x=176,d=155;
     line(x,y+69,x+d*10,y+69,gray,2);
     const show=a===1&&(id==='hide'?q>=1:q>=2);
     for(const i of seq(10)){
       const end=i===9,mid=i>0&&!end,hot=!mid||show&&i<=(id==='hide'?8:q>2?8:Math.ceil(t*8));
       if(!hot)halftone(x+d*i,y-42,d-9,91);
       else tile(x+d*(i+.5),y,d-10,86,end?'加法':mid?(i%2?'组 2':'组 3'):'读请求',mid?(i%2?blue:green):gold,true,31)
     }
     center('第一组等待操作数',950,y+108,29,gray)
    }
    label(id==='warps'?'Warp   /   32 个线程':'相同的等待，不同的空档','发射机会示意   ·   非实测周期');return
   }
   if(lat){
    const n=q<2?1:Math.max(1,Math.ceil((q>2?1:t)*10));
    for(const row of seq(2)){
     const y=324+row*208,w=row?4:1,d=row?2:1;
     text(row?'乙   /   四个单元':'甲   /   一个单元',108,y-76,33);
     for(const i of seq(n))tile(306+(Math.floor(i/w)+.5)*139*d,y+(i%w)*77,139*d-10,62,i+1,row?green:blue,true,28);
     text(Math.ceil(n/w)*d+' t',1820,y,36,ink,'right')
    }
    label(q<2?'延迟   /   等一个结果':'完成整批所需时间',q<2?'甲 1 t    ·    乙 2 t':'稳态吞吐上限    甲 1 / t    ·    乙 2 / t');return
   }
   const a=bench(961,531,107,-.30+.15*p,.91,25);
   for(const {time,core,valid} of slots(10,4).sort((a,b)=>a.core-b.core||a.time-b.time)){
    const x=(time-1)*3.55,z=(core-1.5)*1.46,hot=valid&&(q>=2||q===1&&time<=Number(spoken(s,'第二拍再算'))+Number(spoken(s,'第三拍只剩'))||q===0&&time===0);
    a.shade(x,0,z,3.1,1.18,.38);a.slab(x,0,z,3.1,1.18,.35,hot?blue:'#ced0c9');
    center(valid?'C['+(time*4+core)+']':'空',...a.project(x,.37,z),32,hot?ivory:gray)
   }
   for(let j=-1;j<=1;j++)center('第 '+(j+2)+' 拍',...a.project(j*3.55,.3,-3.45),28,ink);
   label('排程示意   /   每拍最多 4 列','10 项工作   ÷   12 个位置   ≈   83.3%');return
 }
 if(id==='silicon'){focus(s,['下一次读取依赖地址','缓存   /   预测   /   乱序','缩短等待'],['先读出指针，才能解引用','尽早执行已经就绪的工作','这些结构占用面积和功耗'],false);label('高性能 CPU','封装示意   ·   不代表芯片内部结构');return}
 if(id==='array'){
  const a=bench(954,530,100,-.32+p*.28,.76+.22*p,25);
  for(const j of seq(4))for(const i of seq(10)){
   const x=(i-4.5)*1.34,z=(j-1.5)*1.52,h=.23+.55*(j===0?1:q>=1?(q>1?1:t):0);
   a.shade(x,0,z,1.16,1.26,h);a.slab(x,0,z,1.16,1.26,h,j===0?blue:q>=1?green:'#b9c2bd');
   center(j*10+i,...a.project(x,h,z),33,j===0||q>=1?ivory:ink)
  }
  label('线程编号   /   逻辑工作分组','一个线程不独占一个物理单元');return
 }
 if(id==='choice'){
  for(const j of seq(3)){
   const y=330+190*j;
   text(['原始耗时','4 个单元','并行部分趋近 0'][j],106,y,32);
   for(const i of seq(10)){
     const lit=i<[10,4,2][j]&&(j===0||q>0);
     if(lit)tile(508+125*i,y,115,97,i<2?'串':'并',i<2?clay:blue,true,32);
     else halftone(453+125*i,y-47,111,100)
   }
  }
  label('固定工作量   /   阿姆达尔定律',q===0?'串行部分占 20%':'10 ÷ (2 + 8/4) = 2.5 倍    ·    极限 5 倍');return
 }
 if(id==='budget'){
  const n=q>=1?10:1;
  for(const i of seq(n)){
    const x=212+i*166;if(q===1&&i>t*10)continue;
    for(const j of seq(3))tile(x,330+158*j,138,91,'4 B',j===2?green:blue,true,33)
  }
  if(q===0){text('A[i]   读取',345,330,42);text('B[i]   读取',345,488,42);text('C[i]   写入',345,646,42);text('12 B',1080,485,155,clay)}
  center(q>=2?'1.2 GB/s   ÷   12 B   =   100,000,000 /s':n+' × (4 + 4 + 4) = '+(12*n)+' B',960,810,51);
  label('每次加法的逻辑访问量','简化上限   /   假设全部经过同一接口');return
 }
 pair(s);label('先查依赖，再数并行工作','还要核对数据通路的上限')
}