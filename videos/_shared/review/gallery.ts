import {PerspectiveCamera,Vector3} from 'three';
import {c,grad,line,poly,ink,ivory,blue,green,clay,gold,center,text,dot,rect,type Pt} from '../unit1/ink';
import {smooth,type Scene} from '../unit1/model';
import {code} from './guide';

// Positive teaching depth points into the gallery. Three.js looks down -Z.
export function eye(q:number,u:number) {
 return {x:q<1?-1:q===1?2*smooth(u)-1:1,d:q<2?6:q===2?6-2*smooth(u):4};
}
export function gallery(s:Scene,img:HTMLImageElement){
 const {q,id,age,span}=s, u=age/span;
 if(id==='vertex'){
  const lines=['position = (1, 1, 0)     uv = (1, 1)','vec4 p = vec4(position, 1.0);','vec4 world = model * p;','vec4 viewPos = view * world;','gl_Position = projection * viewPos;'];
  if(q<4){
   code(lines,[0,2,3,4][q],['右上角','模型 → 房间','房间 → 相机','裁剪坐标'][q],['位置与图案坐标','画框中心位于 x = 4','相机位于 x = 2','前方距离 4'][q],['P = (1, 1, 0)','1 + 4 = 5','5 − 2 = 3','(3, 1, zc, 4)'][q],1045,s.t);
   const x=1510,y=260;
   rect(x-97,y-51,194,102,'#decbab');line(x-97,y+51,x+97,y-51,ink,2);dot(x+97,y-51,11,clay);
  }else{
   const x=570,y=520,w=330;
   rect(x-w,y-w*.8,2*w,w*1.6,'#f8f6ed');line(x-w,y,x+w,y,blue,2);line(x,y-w*.8,x,y+w*.8,blue,2);
   const a:Pt[]=[[x+w*.25,y-w*.25],[x+w*.75,y-w*.25],[x+w*.75,y+w*.25],[x+w*.25,y+w*.25]];
   if(q===5){poly(a,'#38769a44',blue,4);line(...a[0],...a[2],clay,3)}
   for(const p of q===5?a:[a[1]])dot(...p,11,clay);
   for(const k of [-1,0,1])center(''+k,x+w*k,817,29,blue);
   text(q===4?'−W ≤ x ≤ W':'四次顶点计算',1088,348,48);
   text(q===4?'−4 ≤ 3 ≤ 4':'两个三角形',1088,478,45,blue);
   text(q===4?'x / W = 3 / 4':'覆盖哪些像素？',1088,636,54,clay);
  }return true
 }
 if(id==='camera'){
  const shift=q===0?0:q===1?2*smooth(u*2):2,cam=2+shift;
  const X=(x:number)=>136+142*x,Y=(d:number)=>759-d*61;
  for(let j=0;j<9;j++)line(X(j),Y(0),X(j),Y(8),'#4d6a7730',2);
  for(let d=0;d<=8;d++)line(X(0),Y(d),X(8),Y(d),'#4d6a7730',2);
  const x=X(cam),y=Y(0);
  for(const d of q>=2?[8,4]:[4]){
   const color=d===4?clay:green;
   line(x,y,X(5),Y(d),color,4);dot(X(5),Y(d),12,color);dot(X(cam+(5-cam)/d),Y(1),10,color);text('Z = '+d,X(5)+30,Y(d),32,color)
  }
  line(x-138,Y(1),x+150,Y(1),blue,4);dot(x,y,14,ink);center('相机   '+cam.toFixed(1),x,817,32);
  text('相对横坐标',1360,299,42,blue);text('5 − '+cam.toFixed(1)+' = '+(5-cam).toFixed(1),1360,401,44);
  text('投影位置',1360,555,40,blue);text(q===0?'3 / 4 = 0.75':q===1?'0.75 → 0.25':'近处移动  2 / 4',1360,656,43,clay);
  if(q>=2)text('远处移动  2 / 8',1360,742,43,green);
  return true
 }
 if(!['world','lens','maps'].includes(id)||id==='maps'&&q>0)return false;
 const w=.85;
 const outer=id==='lens',e=eye(id==='maps'?2:q,u/(q===2?.34:.78));
 const z=outer?(q===0?4:q===1?4+4*smooth(u*2):q===2?4+4*smooth((u-.52)*4):8):e.d;
 const cam=new PerspectiveCamera(36,1740/684,.05,80);
 if(outer){
  const a=q===0?smooth(u*1.5):1;
  cam.position.set(1+9*a,3.4*Math.sin(Math.PI*a),.3-2.3*a);
  cam.lookAt(1-a,0,-4);
 }else{cam.position.set(e.x,0,0);cam.lookAt(e.x,0,-z)}
 cam.updateMatrixWorld();
 const at=(x:number,y:number,d:number):Pt=>{const p=new Vector3(x,y,-d).project(cam);return [960+p.x*870,529-p.y*342]};
 const plane=(d:number,w:number,h:number)=>[at(-w,h,d),at(w,h,d),at(w,-h,d),at(-w,-h,d)];
 c.save();c.beginPath();c.rect(90,187,1740,684);c.clip();
 if(!outer){
  rect(90,187,1740,684,grad(100,800,1650,187,'#dbcab3','#fff9e7','#c7b7a1'));
  const floor=at(0,-1.38,z)[1];
  rect(90,floor,1740,720,grad(0,floor,0,960,'#988371','#eddbc0'));
  for(let j=-8;j<=8;j++)line(...at(j,-1.38,z),...at(j,-1.38,.8),'#4d373746',2);
  for(let d=1;d<z;d+=.55)line(...at(-6,-1.38,d),...at(6,-1.38,d),'#4630203a',2);
  for(let j=-6;j<8;j+=1.2)poly([at(j,2,z),at(j+.96,2,z),at(j-.67,-1.38,z),at(j-1.63,-1.38,z)],'#fffdf440');
  rect(90,floor-10,1740,10,'#725d4f');
 }else{
  if(q||u>.13){
   for(const j of [-1,1]){
    const a=at(j*w,1,z),b=at(j*w,-1,z),o=at(0,0,0);
    poly([o,a,b],'#266c9b16','#266c9b65',1.5);
   }
  }
  poly([at(-1.5,-1.35,0),at(1.5,-1.35,0),at(1.5,-1.35,8),at(-1.5,-1.35,8)],'#cfbaa770');
  for(let j=0;j<=8;j++)line(...at(-1.5,-1.35,j),...at(1.5,-1.35,j),'#73543699',2);
 }
 const pts=plane(z,w,1);
 c.shadowColor='#44291259';c.shadowOffsetX=14;c.shadowOffsetY=18;c.shadowBlur=18;
 poly(plane(z,w+.07,1.07),grad(...pts[0],...pts[2],'#503b29','#e3bd7b','#493119'),'#412e20',3);
 c.shadowColor='transparent';poly(plane(z,w+.024,1.024),ivory);
 // Narrow strips project the canvas through the moving inspection camera.
 for(let j=0;j<80;j++){
  const [x,y]=at(w*(j/40-1),1,z),[xx,b]=at(w*((j+1)/40-1),-1,z);
  if(xx>x)c.drawImage(img,j*img.width/80,0,img.width/80,img.height,x,y,xx-x+.8,b-y)
 }
 if(!outer&&q>=3){
  poly([pts[0],pts[1],pts[3]],'#0a344f77',ivory,4);
  for(const p of pts)dot(...p,10,gold);
  text('4 个顶点',1205,411,52);text('2 个三角形',1205,531,49,blue);
  if(q>=4)text('着色范围随距离改变',1205,668,35,clay);
 }
 if(outer){
  const o=at(0,0,0),p=at(0,0,1);
  poly(plane(1,1.2,.96),'#548fbc38',blue,3);
  line(...o,...at(0,0,z),ink,2);
  for(const sign of [-1,1]){
   line(...o,...at(0,sign,z),clay,4);dot(...at(0,sign,z),8,clay);dot(...at(0,sign/z,1),8,blue)
  }
  line(...at(0,-1/z,1),...at(0,1/z,1),blue,7);
  if(q||u>.4){
   poly([at(0,.17,-.64),at(0,.17,-.25),at(0,-.17,-.25),at(0,-.17,-.64)],ink);
   poly([at(0,.07,-.25),at(0,.16,-.05),at(0,-.16,-.05),at(0,-.07,-.25)],blue);
  }
  dot(...o,9,ink);
  if(q||u>.62){
   center('观察点',o[0]-45,607,30);center('成像平面',p[0],353,31,blue);
   center('H = 2',at(0,0,z)[0],326,33,clay);
   center('Z = '+z.toFixed(1),960,764,36);
   center('h = H × 1 / Z = '+(2/z).toFixed(2),960,834,40,blue);
  }
 }
 c.restore();return true
}
