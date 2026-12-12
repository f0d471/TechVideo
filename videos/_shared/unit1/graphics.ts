import {type Scene,spoken,seq,sampleWeights,smooth} from './model';
import {type Pt,c,text,ink,center,blue,gray,clay,green,ivory,line,gold,rect,poly,dot,grad,tile,arrow,bench,label,screen,halftone} from './ink';
import {vector,stages,focus} from './objects';
const mix=(weights:number[])=>'rgb('+seq(3).map(i=>Math.round(weights.reduce((sum,w,k)=>sum+w*[[232,173,62],[39,106,155],[192,82,56]][k][i],0))).join(',')+')';
function triangle(s:Scene){
 const {id,q,t,p}=s, vertex=id==='vertex',paint=id==='paint',edge=id==='edge',frag=id==='fragment';
 const reveal=vertex?q===3?1:q===2?t:0:id==='triangle'&&q===0?p:1;
 const X=645,Y=530;
 const view=bench(X,Y,64+14*reveal,-.59*(1-reveal)*(1-.52*p),1.554-.65*(1-reveal),24);
 const points:Pt[]=[view.project(0,.07,-3.55),view.project(-5.4,.07,3.55),view.project(5.4,.07,3.55)];
 const at=(x:number,y:number)=>view.project((x-.5)*10.8,.08,(y-.5)*7.1);
 view.shade(0,0,0,12,7.45,.67);view.slab(0,-.21,0,12,7.45,.21,'#152c3c');
 if(vertex&&q===0){for(const i of seq(5))poly(points.map(([x,y])=>[x,y-i*9]),'#537e92',ink)}
 if(vertex)poly(points,'#3d738888',ivory,3);
 const nx=18,ny=12;
 if(!vertex)for(const i of seq(nx))for(const j of seq(ny)){
  const x=(i+.5)/nx,y=(j+.5)/ny,weights=sampleWeights(x,y);
  const inside=weights.every(v=>v>=0);
  const ps=[at(i/nx,j/ny),at((i+1)/nx,j/ny),at((i+1)/nx,(j+1)/ny),at(i/nx,(j+1)/ny)];
  const filled=inside&&(!edge||q>=3)&&(!(id==='triangle'&&q===0)||t*ny>=j);
  poly(ps,filled?mix(weights):'#122a380d','#fefbf433',.9);
  if(edge||id==='triangle'&&q>0)dot(...at(x,y),3.2,filled?ink:'#c2d2d0')
 }
 for(const i of seq(3)){
   const a=points[i],b=points[(i+1)%3];
   line(...a,...b,edge&&i<=q?gold:ivory,edge&&i<=q?6:2.6);
   dot(...a,12,ivory);dot(...a,9,[gold,blue,clay][i])
 }
 if(frag&&q>0){
   const d=spoken(s,'换成零点二');
   const v=[at(.34,.28),at(.89,.37),at(.58,.93)];
   poly(v,d?green:'#dde4e233',ivory,4);
   dot(...at(.59,.62),13,ivory);dot(...at(.59,.62),7,ink);
 }
 const sx=1242;
 if(paint){
  const a=q<2?1/3:q===2?1/3+t/3:2/3,w=[a,(1-a)/2,(1-a)/2];
  const [x,y]=at(.5,1-a);
  for(const v of points)line(...v,x,y,ivory,2,[8,8]);
  dot(x,y,22,ivory);dot(x,y,17,mix(w));
  text('插值权重',sx,309,41);
  for(const i of seq(3)){
    const color=[gold,blue,clay][i];dot(sx+11,418+i*86,11,color);
    rect(sx+50,408+i*86,334,19,'#cccac1');rect(sx+50,408+i*86,w[i]*334,19,color);
    text(w[i].toFixed(3),sx+410,418+i*86,36)
  }
  rect(sx,688,534,73,mix(w));text('颜色',sx+25,724,30,ivory);
  label('同深度三角形   /   线性插值','三项权重之和 = 1    ·    显示值经舍入');return
 }
 if(edge){
   const out=q>=2&&q<3;const x=out?15.5/18:8.5/18,y=7.5/12;
   const v=at(x,y);
   dot(...v,18,ivory);dot(...v,11,out?clay:green);
   text('采样点 P',sx,319,48);
   for(const i of seq(3)){
    const done=q>0||t>.35||i===0;
    const active=done&&(i===0||q>0&&(i<2||t>.45)||q>1);
    text(['左边','底边','右边'][i],sx,445+i*91,35,gray);
    text(active?(out&&i===2?'外侧  ×':'内侧  ✓'):'…',sx+238,445+i*91,40,active&&out&&i===2?clay:green)
   }
   text(q===0?'逐边检查':out?'未覆盖':'被覆盖',sx,757,48,out?clay:ink);
   label('光栅化   /   单采样示意','检查采样点与相对顶点是否在同一侧');return
 }
 const items=vertex?['模型坐标','裁剪空间','屏幕坐标','三角形轮廓']:frag?['候选颜色','同一采样点',frag&&spoken(s,'换成零点二')?'0.2 < 0.4':'0.7 > 0.4','颜色输出']:['3 个顶点','每格 1 个样本','覆盖与颜色'];
 text(items[q]??'',sx,412,60,ink,'left',585);
 rect(sx,488,420*t,6,clay);
 text((vertex?['物体相对相机的位置','顶点着色器','裁剪、除法、视口变换','内部还有哪些采样点？']:frag?['片元着色器','比较深度',frag&&spoken(s,'换成零点二')?'通过深度测试':'舍弃较远的片元','还要考虑混合']:['中间的颜色从哪里来？','样本取在像素中心','先判断位置，再求属性'])[q],sx,581,38,blue,'left',575);
 label(vertex?'投影过程示意':frag?'单样本   /   深度比较 LESS':'从三角形到像素',vertex?'从空间位置得到屏幕轮廓':frag?'简化逻辑顺序   ·   硬件可提前测试':'18 × 12    /    放大观察')
}
export function graphics(s:Scene){
 const {id,q,t,p}=s;
 if(['triangle','vertex','paint','fragment','edge'].includes(id)){triangle(s);return}
 if(id==='imbalance'||id==='unified'){
   const free=id==='unified',rev=!free&&q>=2;
   const a=bench(950,568,103,-.18+.14*p,.92,28);
   for(const j of seq(3))for(const i of seq(8)){
    const x=(i-3.5)*1.65,z=(j-1)*1.81;
    const empty=free?j===2:j>0&&(rev?i<4:i>=4);
    const vert=free?j===0||i<4:i<4;
    const lit=free?q>0||j===0:q>1||q===1&&j<=Math.floor(3*t);
    const h=empty||!lit?.12:.62;
    a.shade(x,0,z,1.4,1.42,h);
    a.slab(x,0,z,1.4,1.42,h,empty||!lit?'#c3c9c3':vert?blue:green);
    center(!lit?'':empty?'—':vert?'顶点':'片元',...a.project(x,h,z),30,empty?gray:ivory)
   }
   for(const j of seq(3))center((j+1)+' t',...a.project(-7.3,.2,(j-1)*1.81),26,ink);
   center(free?'共享 8 个位置   /   2 拍':rev?'4 份顶点   +   12 份片元':'12 份顶点   +   4 份片元',960,266,39);
   label('等成本、已就绪的工作   /   排程模型',free&&q>=3?'2006    NVIDIA G80   ·   统一着色':'横向为计算位置，纵向为时间');return
 }
 if(id==='texture'||id==='cuda'){
   vector(s,10,q===0?-1:9,q>1,q>=2||id==='cuda'&&q===1);
   label(id==='texture'?'浮点纹理   /   对应位置取样':'CUDA   /   用编号选择位置',id==='texture'?'两张输入纹理 → 渲染目标':'i = threadIdx.x    ·    单块示例');return
 }
 if(id==='sm'){
   if(q===0||q===1){
    for(const i of seq(3)){
     const x=409+i*551;
     const a=bench(x,540,69,-.24+.15*p,.85);
     a.shade(0,0,0,6.8,5.34,.4);a.slab(0,0,0,6.8,5.34,.4,'#233c4b');
     for(const j of seq(4))for(const k of seq(8)){
      a.slab((k-3.5)*.77,.45,(j-1.5)*1.11,.67,.95,.24,i===0?blue:i===1?green:clay)
     }
     center('Block '+i,x,769,38)
    }
    center(q?'一个块由一个 SM 承载':'Grid   /   三个线程块',960,280,42)
   }else {
    const a=bench(644,584,100,-.22+.18*t,.80,25);
    a.shade(0,0,0,9.1,5.8,.6);a.slab(0,0,0,9.1,5.8,.35,'#213542');
    for(const j of seq(4))for(const k of seq(8)){
      const x=(k-3.5)*1.02,z=(j-1.5)*1.07+.44;
      a.slab(x,.36,z,.94,.9,.35,blue);
      a.slab(x,.72,z,.74,.50,.32*t,clay)
    }
    a.slab(0,.36,-2.18,7.92,.84,.35,green);
    center('共享内存',...a.project(0,.75,-2.18),30,ivory);
    text('32 条线程的示例块',1210,365,42);
    rect(1210,472,31,31,clay);text('寄存器   /   线程私有',1270,486,34);
    rect(1210,585,31,31,green);text('共享内存   /   块内可见',1270,598,34);
    text('读取其他线程的写入要正确同步',1210,735,30,blue)
   }
   label('SM   /   流式多处理器','逻辑组织示意    ·    非芯片版图');return
 }
 if(id==='fixed'){
   stages(s,['顶点','光栅化','片元','输出'],['位置变换','覆盖判断','颜色计算','深度与混合'],[1,2,1,2][q]);
   label('简化的图形流程','专用硬件与可编程资源共同工作');return
 }
 if(id==='borrow'){
   stages(s,['输入纹理','覆盖图形','片元程序','渲染目标'],['两组输入','确定工作范围','相同位置相加','存放结果'],[1,2,3][q]);
   label('早期通用计算的一条路径','数组下标与纹理坐标需要对应');return
 }
 if(q===0)triangle({...s,id:'triangle',q:2});else if(q===1){vector(s,10,9,true);label('数组下标   /   一组位置','C[i] = A[i] + B[i]')}else{focus(s,['三角形','数组','下一步   /   C++'],['覆盖区域','线程编号','怎样让显卡执行这段加法？']);label('从着色程序到核函数','同一段程序，作用于不同位置')}
}