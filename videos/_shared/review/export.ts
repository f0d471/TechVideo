import {plate} from '../lecture';
import {gallery} from './gallery';
import {rasterLab} from './rasterLab';
import {instructionLab} from './instructionLab';
import {memoryLab} from './memoryLab';
import {state,seq,type Scene} from '../unit1/model';
import {init,c,ground,finish,text,ink} from '../unit1/ink';
import {drawCaption} from '../caption';
import {prepare,desk} from '../unit1/desk';
import {graphics} from '../unit1/graphics';
import {instruction} from '../unit1/instruction';
import {memory} from '../unit1/memory';
import {courseView} from '../unit1/course';
import {deepView} from '../unit1/depth/draw';
import {geometry} from './geometry';
import {machine} from './machine';
import {storage} from './storage';
import {guide} from './guide';
import type {VideoManifest} from '../../../src/core/timeline';
const detail=new Set('camera increment perspective depthtest gather symbol flags targets linker walk streams2 bytes three sweep'.split(' '));
const refs:Record<string,string[]>={
 read_unified:['着色资源','光栅引擎','流式多处理器','覆盖范围'],
 read_isa_decode:['函数接口','未优化的加法','有效地址计算','寄存器与标志'],
 read_nvcc_split_flow:['核函数启动','设备编译','主机链接','映像清单','文件内容'],
 read_wait:['第一轮回传','打印位置','终端输出','复制长度'],
 read_control:['发布次序','寄存器写入','低半暂存','完整队尾','读取条件','数据通道'],
 read_measure:['中间结果','指针交换','计时范围','固定输入','传输量']
};
function moments(m:VideoManifest){
 const list=new Set<number>();
 for(const seg of m.segments){
 const s=state(m,seg.startFrame);
 if(!s.k)list.add(210);
 if(['world','lens','camera','maps'].includes(s.id))s.marks.forEach((f,k)=>{
   const end=s.marks[k+1]??s.end;
   if(s.id==='world'&&(k===1||k===2)||s.id==='lens'&&k<3||s.id==='camera'&&k===1||s.id==='maps'&&!k)
   for(let n=f;n<end;n+=3)list.add(n)
 });
 s.marks.forEach((f,k)=>{
 if(['area','feedback','flags','stackPath','increment'].includes(seg.id)){const stop=s.marks[k+1]??s.end;for(let j=f;j<stop;j+=12)list.add(j)}
 const n=Math.min((s.marks[k+1]??s.end)-f-1,k===0?220:90);
 for(let j=0;j<n;j+=k===0&&s.id!=='world'?8:5)list.add(f+j);
 list.add(f+n);
 });
 for(const v of seg.captions??[]){list.add(v.startFrame);list.add(v.endFrame);if(['lens','halfplane'].includes(seg.id)&&/物体移动到八|移到右侧/.test(v.text))for(let n=0;n<=60;n+=4)list.add(v.startFrame+n)}
 }
 return [...list].filter(v=>v<m.totalFrames).sort((a,b)=>a-b);
}
function content(s:Scene,art:HTMLImageElement,pages:HTMLImageElement[]){
 if(guide(s,pages)||gallery(s,art)||rasterLab(s)||instructionLab(s)||memoryLab(s))return;
 if(s.id==='streams2'&&s.q===3)text('事件过早  /  复制可能先于写入',1200,223,32,ink);
 if(s.id==='depthtest')text(s.q<2?'深度 < 已存值    ·    写深度':'线性 RGB    ·    各占 ½    ·    关闭深度写入',1000,206,29,ink);
 // Adapt old visual trigger phrases to the new timeline without changing any captions.
 const triggers:Record<string,[string,string]>={halfplane:['移到右侧','把点移到下面'],fragment:['零点二','换成零点二'],isa_decode:['把三十写回','再把 30 写回'],wait:['所以屏幕','所以主机'],ring:['队尾推进到八','尾值八']};
 const map=triggers[s.id];
 if(map)s={...s,seg:{...s.seg,captions:s.seg.captions?.map(v=>({...v,text:v.text.replace(map[0],map[1])}))}};
 if(s.id==='bytes'&&s.q===2)s={...s,q:3};
 if(s.id==='measure')s={...s,q:[0,2,3,3][s.q]};
 if(s.ep===2&&geometry(s))return;
 if(s.ep===3&&machine(s))return;
 if(s.ep===4&&storage(s))return;
 if(detail.has(s.id)){deepView(s);return}
 if(courseView(s))return;
 if(s.ep===2)graphics(s);else if(s.ep===3)instruction(s);else memory(s);
}
async function run(){
 const {m,archive,mode,samples}=await (await fetch('/spec')).json();
 const bg=new Image();bg.src='/videos/unit1-03/model/refs/grey-studio-window-shadow.webp';
 await Promise.all([bg.decode(),prepare(archive),...[...document.fonts].map(f=>f.load())]);
 const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
 init(canvas.getContext('2d',{alpha:false,willReadFrequently:true})!,bg);
 const list=mode==='film'?moments(m):samples;
 const todo=await (await fetch('/schedule',{method:'POST',body:JSON.stringify(list)})).json();
 const original=c.fillText.bind(c);
 let frame=0,boxes:{r:number[],v:string}[]=[],source=false;
 c.fillText=(v,x,y,w)=>{
 if(v.startsWith('实测　30'))v='同一组输入   /   30  33  36  39  42  45  48  51  54  57';
 if(!source&&y>=890&&y<950)return;
 if(v==='undefined'||/NaN/.test(v))throw Error('Invalid content '+frame);
 const a=c.measureText(v),width=Math.min(w??1920,a.width);
 const l=x-(c.textAlign==='center'?width/2:c.textAlign==='right'?width:0);
 const r=[l,y-a.actualBoundingBoxAscent,l+width,y+a.actualBoundingBoxDescent];
 if(r[0]<-1||r[2]>1921||r[1]<0||r[3]>1080||y!==1002&&r[3]>951)throw Error('Boundary '+frame+' '+v);
 for(const b of boxes)if(Math.min(r[2],b.r[2])-Math.max(r[0],b.r[0])>4&&Math.min(r[3],b.r[3])-Math.max(r[1],b.r[1])>5)throw Error('Text collision '+frame+' '+v+' / '+b.v);
 if(y===1002){const pixels=c.getImageData(Math.floor(l),979,Math.ceil(width),46).data;for(let i=0;i<pixels.length;i+=80)if(pixels[i]*.21+pixels[i+1]*.72+pixels[i+2]*.07<135)throw Error('Contrast '+frame)}
 boxes.push({r,v});original(v,x,y,w??1920);
 };
 let pending=Promise.resolve();
 const validation=mode==='proof'?moments(m):[];
 const review=new Set(todo);
 for(const f of [...validation.filter(v=>!review.has(v)),...todo]){
 frame=f;boxes=[];
 let s=state(m,f);s.ep=Number(m.id[3]);
 source=!!refs[s.id];
 if(f<210){plate(c,s,s.ep)}else if(source){
 const l=archive[s.id];l.title=s.title;
 for(const j of seq(l.rows.length))l.rows[j][2]=refs[s.id][j];
 if(s.id==='read_wait'&&s.q===3){
 l.rows[3][2]='仅复制前 36 B';
 s={...s,seg:{...s.seg,captions:s.seg.captions?.map(v=>({...v,text:v.text.replace('三十六字节','前九格')}))}};
 }
 if(s.id==='read_measure'&&s.q===3)s.q=4;
 desk(c,bg,s,l,false);
 }else{
 c.save();ground();text(s.title,98,125,58,ink,'left',1710);
 c.save();c.beginPath();c.rect(0,174,1920,706);c.clip();
 content(s,archive.art?.proof[0].img,archive.books.proof.map((v:{img:HTMLImageElement})=>v.img));c.restore();finish();drawCaption(c,s.cap?.text);c.restore()
 }
 if(!boxes.length)throw Error('Missing content '+s.id+' '+f);
 if(!review.has(f))continue;
 const b=await new Promise<Blob>((yes,no)=>canvas.toBlob(x=>x?yes(x):no(Error('JPEG')),'image/jpeg',.96));
 await pending;pending=fetch('/frame/'+f,{method:'POST',body:b}).then(r=>{if(!r.ok)throw Error('Upload '+f)});
 }
 await pending;await fetch('/end');
}
run().catch(e=>fetch('/error',{method:'POST',body:String(e)+' '+e.stack}));
