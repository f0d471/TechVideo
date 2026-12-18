import {plate} from '../_shared/lecture';
import {state,smooth} from '../_shared/unit1/model';
import {init,ground,finish,heading,caption,type Images} from './art';
import {intro,recap} from './opening';
import {machines} from './machines';
import {limits} from './limits';
import type {VideoManifest} from '../../src/core/timeline';
const anim=96;
function frames(m:VideoManifest){
 const result=new Set<number>();
 for(const seg of m.segments){
  const s=state(m,seg.startFrame);
  for(const [i,v] of s.marks.entries()){
   const len=(s.marks[i+1]??s.end)-v;
   for(let k=0;k<=anim&&k<len;k+=4)result.add(v+k);
   if((s.id==='sum'&&i===2)||(s.id==="chain"&&i===1)||(s.id==="race"&&i===2))for(let k=0;k<len;k+=4)result.add(v+k);
  }
  if(!s.k)result.add(210);
  for(const c of seg.captions??[]){result.add(c.startFrame);result.add(c.endFrame)}
 }
 return [...result].filter(f=>f<m.totalFrames).sort((a,b)=>a-b);
}
async function main(){
 const {m,mode,samples,archive}=await (await fetch('/spec')).json();
 const bg=new Image();bg.src='/videos/unit1-03/model/refs/grey-studio-window-shadow.webp';
 const imgs:Images={};
 await Promise.all([bg.decode(),...[...document.fonts].map(f=>f.load()),...Object.entries(archive).map(async ([k,v])=>{
  const img=new Image();img.src=String(v);await img.decode();imgs[k]=img;
 })]);
 const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})!;
 init(ctx,bg);
 let boxes:number[][]=[];
 let current=0;
 const draw=ctx.fillText.bind(ctx);
 ctx.fillText=(v,x,y,max)=>{
  const metrics=ctx.measureText(v);
  const w=Math.min(metrics.width,max??Infinity);
  const left=x-(ctx.textAlign==='center'?w*.5:ctx.textAlign==='right'?w:0);
  const area=[left,y-metrics.actualBoundingBoxAscent,left+w,y+metrics.actualBoundingBoxDescent];
  if(area[0]<0||area[2]>1920||area[1]<0||area[3]>1080)throw Error('Text outside frame '+current+' '+v);
  for(const b of boxes)if(Math.min(area[2],b[2])-Math.max(area[0],b[0])>3&&Math.min(area[3],b[3])-Math.max(area[1],b[1])>3)throw Error('Text collision '+current+' '+v);
  if(area[1]<952&&area[3]>952)throw Error('Subtitle margin '+current+' '+v);
  if(area[3]>952&&y!==1002)throw Error('Reserved subtitle area '+current+' '+v);
  if(y===1002){
   const data=ctx.getImageData(Math.round(left),980,Math.ceil(w),44).data;
   for(let i=0;i<data.length;i+=64)if(data[i]*.21+data[i+1]*.72+data[i+2]*.07<135)throw Error('Dark caption area '+current);
  }
  boxes.push(area);draw(v,x,y,max??1920);
 };
 const list=mode==='film'?frames(m):samples;
 const todo:number[]=await (await fetch('/schedule',{method:'POST',body:JSON.stringify(list)})).json();
 let send=Promise.resolve();
 for(const f of todo){
  boxes=[];current=f;
  const s=state(m,f);s.t=smooth(s.age/anim);
  ctx.save();ground();
  if(s.k!==0)heading(s);
  ctx.save();
  if(s.k!==0){ctx.globalAlpha=.86+.14*s.t;ctx.translate(0,12*(1-s.t))}
  if(f<210)plate(ctx,s,1);else if(s.k<=5)intro(s,imgs);
  else if(s.k<=12)machines(s,imgs);
  else if(s.id==='answer')recap(s,imgs);
  else limits(s,imgs);
  ctx.restore();if(f>=210){finish();caption(s)};ctx.restore();
  const blob=await new Promise<Blob>((yes,no)=>canvas.toBlob(b=>b?yes(b):no(Error('JPEG')),'image/jpeg',.97));
  await send;
  send=(async()=>{const r=await fetch('/frame/'+f,{method:'POST',body:blob});if(!r.ok)throw Error('Frame '+f)})();
 }
 await send;await fetch('/end');
}
main().catch(e=>fetch('/error',{method:'POST',body:String(e)+' '+e.stack}));
