import {PerspectiveCamera,Vector3} from 'three';
import {seq} from './model';
export const ink='#152938',blue='#175882',clay='#b65532',green='#14705e',gold='#f1ba50',gray='#57656a',ivory='#fffcf2';
export const palette=[blue,clay,green,gold];
export type Pt=[number,number];
type Pigment=string|CanvasGradient|CanvasPattern;
export let c:CanvasRenderingContext2D;
let stock:HTMLCanvasElement,mesh:CanvasPattern,grain:CanvasPattern;
export function init(ctx:CanvasRenderingContext2D,bg:HTMLImageElement){
 c=ctx;if(stock)return;
 const sheet=(w:number,h:number)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
 const noise=sheet(256,256),n=noise.getContext('2d')!;
 let seed=57;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<21500;i++){n.fillStyle=rand()>.52?'#0814210e':'#fff9eb1c';n.fillRect(rand()*256,rand()*256,1+rand()*2,1)}
 grain=c.createPattern(noise,'repeat')!;
 const dots=sheet(10,10);const d=dots.getContext('2d')!;
 for(const v of [0,5,10]){d.fillStyle='#0c253c45';d.beginPath();d.arc(v,v,1.35,0,7);d.fill()}
 mesh=c.createPattern(dots,'repeat')!;
 stock=sheet(1920,1080);const b=stock.getContext('2d')!;
 b.fillStyle='#f4f0e6';b.fillRect(0,0,1920,1080);b.globalAlpha=.43;b.drawImage(bg,0,0,1920,1080);
 b.globalAlpha=.48;b.fillStyle=grain;b.fillRect(0,0,1920,1080);
}
export function ground(){c.drawImage(stock,0,0)}
export function finish(){c.save();c.globalAlpha=.30;rect(0,0,1920,1080,grain);c.restore()}
export function rect(x:number,y:number,w:number,h:number,col:Pigment){c.fillStyle=col;c.fillRect(x,y,w,h)}
export function line(x:number,y:number,X:number,Y:number,col=ink,w=2,dash:number[]=[]){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.setLineDash(dash);c.stroke();c.setLineDash([])}
export function poly(pts:Pt[],col:Pigment,edge='',w=1.6){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
export function dot(x:number,y:number,r:number,col:Pigment){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
export function arrow(x:number,y:number,X:number,Y:number,col=blue,w=4){const a=Math.atan2(Y-y,X-x);line(x,y,X,Y,col,w);c.save();c.translate(X,Y);c.rotate(a);poly([[0,0],[-16,-8],[-16,8]],col);c.restore()}
export function grad(x:number,y:number,X:number,Y:number,...colors:string[]){const g=c.createLinearGradient(x,y,X,Y);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
export function text(s:string|number,x:number,y:number,size=34,color=ink,align:CanvasTextAlign='left',max=1760,bold=700){
 const v=String(s);if(!v)return;
 const face=/^[\x00-\x7F]+$/.test(v)?'"JetBrains Mono"':'"Inter","Noto Sans SC","Microsoft YaHei"';
 c.font=bold+' '+size+'px '+face;
 const measured=c.measureText(v).width;
 if(measured>max)c.font=bold+' '+Math.floor(size*max/measured)+'px '+face;
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(v,x,y,max)
}
export const center=(s:string|number,x:number,y:number,size=34,col=ink,max=1760)=>text(s,x,y,size,col,'center',max);
export function screen(x:number,y:number,w:number,h:number){
 poly([[x-14,y+18],[x+w-14,y+18],[x+w-14,y+h+18],[x-14,y+h+18]],mesh);
 rect(x,y,w,h,grad(x,y,x+w,y+h,'#11222e','#1e3945','#132736'));rect(x,y,6,h,gold);
}
export function title(s:string,ep:number,tag:string){
 text('GPU   /   0'+ep,98,78,25,blue);line(302,78,1600,78,'#47555b80',1.4);
 text(tag,1822,78,23,gray,'right',200);text(s,94,161,59,ink,'left',1690)
}
export type StageKind='map'|'sources'|'source'|'intuition'|'contradiction';
const STAGE_META:Record<StageKind,{label:string;bg:string;fg:string;bar:string}>={
 map:{label:'思维导图',bg:'#152938',fg:'#fffcf2',bar:'#f1ba50'},
 sources:{label:'资料来源',bg:'#175882',fg:'#fffcf2',bar:'#f1ba50'},
 source:{label:'原资料',bg:'#175882',fg:'#fffcf2',bar:'#f1ba50'},
 intuition:{label:'直觉推演',bg:'#14705e',fg:'#fffcf2',bar:'#f1ba50'},
 contradiction:{label:'核心矛盾',bg:'#b65532',fg:'#fffcf2',bar:'#f1ba50'},
};
export function headerWithStage(s:string,ep:number,kind:StageKind,subtag=''){
 const meta=STAGE_META[kind];
 text('GPU   /   0'+ep,98,74,25,blue);
 if(subtag)text(subtag,292,74,22,gray,'left',1080,500);
 const lineStart=subtag?Math.min(1380,318+subtag.length*22):302;
 const bw=176,bx=1822-bw,by=50,bh=46;
 if(bx-24>lineStart)line(lineStart,74,bx-24,74,'#47555b70',1.4);
 rect(bx,by,bw,bh,meta.bg);
 rect(bx,by,7,bh,meta.bar);
 center(meta.label,bx+bw/2+3,by+bh/2,23,meta.fg,bw-20);
 if(s)text(s,94,154,54,ink,'left',1720);
}
export function sourceFrame(img:HTMLImageElement,x:number,y:number,w:number,h:number,crop:[number,number,number,number]=[0,0,1,1],boxes:[number,number,number,number][]=[],t=1){
 c.save();c.shadowColor='#15293836';c.shadowOffsetY=14;c.shadowBlur=30;
 rect(x,y,w,h,'#ffffff');c.restore();
 c.strokeStyle='#15293828';c.lineWidth=1.5;c.strokeRect(x,y,w,h);
 const [a,b,xw,yh]=crop,iw=img.width*xw,ih=img.height*yh;
 const pad=14,scale=Math.min((w-pad*2)/iw,(h-pad*2)/ih),dw=iw*scale,dh=ih*scale;
 const X=x+(w-dw)/2,Y=y+(h-dh)/2;
 c.drawImage(img,img.width*a,img.height*b,iw,ih,X,Y,dw,dh);
 for(const [u,v,bw,bh] of boxes){
  c.save();c.strokeStyle='#cc5725';c.lineWidth=4;
  c.strokeRect(X+dw*u,Y+dh*v,dw*bw*t,dh*bh);
  c.fillStyle='#cc572514';c.fillRect(X+dw*u,Y+dh*v,dw*bw*t,dh*bh);
  c.restore();
 }
}
export function label(first:string,second:string,col=blue){
 rect(98,890,10,58,col);text(first,130,919,34,col,'left',760);
 text(second,1820,919,30,ink,'right',860,500)
}
export function tile(x:number,y:number,w:number,h:number,s:string|number,col=blue,lit=true,size=36){
 const fill=lit?col:'#d0d1c9';rect(x-w/2,y-h/2+7,w,h,lit?ink:'#959f9b');rect(x-w/2,y-h/2,w,h,fill);
 rect(x-w/2+2,y-h/2+1,w-4,2,'#ffffff65');center(s,x,y,size,lit&&col!==gold?ivory:ink,w-8)
}
export function halftone(x:number,y:number,w:number,h:number){rect(x,y,w,h,mesh)}
// Camera-space extrusion. No fake circuitry. The top and visible sides get separate
// inks, ambient contact, paper grain and broken specular bands in object space.
export function bench(ox:number,oy:number,unit:number,az:number,elev:number,distance=21){
 const cam=new PerspectiveCamera(2*Math.atan(540/(unit*distance))*180/Math.PI,16/9,.1,120);
 cam.position.set(Math.sin(az)*Math.cos(elev)*distance,Math.sin(elev)*distance,Math.cos(az)*Math.cos(elev)*distance);
 cam.lookAt(0,0,0);cam.updateMatrixWorld();
 const project=(x:number,y:number,z:number):Pt=>{const a=new Vector3(x,y,z).project(cam);return [ox+a.x*960,oy-a.y*540]};
 const ring=(x:number,y:number,z:number,w:number,d:number)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>project(x+a*w/2,y,z+b*d/2));
 function slab(x:number,y:number,z:number,w:number,d:number,h:number,color:string,metal=false,edge=1.5){
  const a=ring(x,y,z,w,d),b=ring(x,y+h,z,w,d);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;const [X,Y]=a[i],[u,v]=a[j],[l,r]=b[i];
   if((u-X)*(r-Y)-(v-Y)*(l-X)<=0)continue;
   const face=[a[i],a[j],b[j],b[i]];
   poly(face,color);poly(face,i%2?'#061421a3':'#0d233665',ink,edge);if(h>.17)poly(face,mesh)
  }
  const [X,Y]=b[0],[U,V]=b[2];
  poly(b,metal?grad(X,Y,U,V,'#747e84','#f5eddb','#a8aaa4','#fff9e9','#b6babb'):color,ink,edge);
  poly(b,grad(X,Y,U,V,'#fff7d834','#ffffff00','#1827352c'));
  if(metal){c.save();c.clip();for(let i=0;i<95;i++){const p=project(x-w/2,y+h,z-d*.5+i*d/95),q=project(x+w/2,y+h,z-d*.5+i*d/95);line(...p,...q,i%3?'#ffffff35':'#24374215',.85)}c.restore()}
  if(h>.2&&w>1){c.save();poly([b[0],b[3],[b[3][0]*.68+b[2][0]*.32,b[3][1]*.68+b[2][1]*.32]],mesh);c.restore()}
  line(...b[0],...b[1],'#fff7da99',1.5)
 }
 function shade(x:number,y:number,z:number,w:number,d:number,h:number){
  for(let i=8;i>=1;i--)poly(ring(x-h*.25-i*.017,y,z+h*.2+i*.012,w+i*.06,d+i*.045),'#1423300a');
 }
 function chip(gpu:boolean){
  const d=gpu?5.6:5.9,w=gpu?6.8:5.9;
  shade(0,0,0,w,d,1.1);slab(0,0,0,w,d,.21,gpu?'#235451':'#254558',false,2.4);
  poly(ring(0,.22,0,w-.26,d-.26),'#183339','#bfa678',1.2);
  const n=gpu?14:11;
  for(const sign of [-1,1]){
   for(const i of seq(n)){
    const x=(i-(n-1)/2)*.405,z=(d/2-.44)*sign;
    slab(x,.22,z,.25,.44,.09,'#b39970',false,.9);
    slab(x,.31,z,.23,.24,.025,'#d4cbb4',false,.6);
   }
   for(const i of seq(9))slab((w/2-.41)*sign,.22,(i-4)*.41,.36,.22,.09,'#ccb78b',false,1)
  }
  if(gpu){
    shade(0,.225,0,4.65,3.58,.45);slab(0,.23,0,4.65,3.58,.12,'#675c54');
    slab(0,.35,0,4.5,3.46,.18,'#273044',false,2.4);
    const b=ring(0,.54,0,4.43,3.39);
    poly(b,grad(...b[0],...b[2],'#101a2c','#24475c','#89adc0','#475468','#22273a','#544456'),'#9cabb7');
    c.save();c.clip();const [x,y]=b[0];poly([b[0],b[1],b[3]],mesh);line(x-100,y+200,x+680,y-110,'#fcf3df30',26);c.restore()
  }else{
    shade(0,.22,0,4.34,4.24,.5);slab(0,.22,0,4.34,4.24,.35,'#a7aaa9',true,2);
    slab(0,.57,0,4.19,4.09,.07,'#c4c9bf',true)
  }
  dot(...project(-w/2+.36,.23,d/2-.36),unit*.08,gold)
 }
 return {project,slab,shade,chip,ring}
}