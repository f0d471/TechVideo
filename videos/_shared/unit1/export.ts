import {unit2,prepare2,frames2} from '../unit2/draw';
import {drawEp01,prepareEp01} from './ep01';
import {desk,prepare} from './desk';
import {state} from './model';
import {draw,frames,background} from './draw';
async function run(){
 const config=await (await fetch('/spec')).json();
 const {m,mode}=config;
 const bg=new Image();bg.src='/videos/'+background;
 const canvas=document.createElement('canvas');
 canvas.width=1920;canvas.height=1080;
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:!config.accelerated})!;
 await Promise.all([bg.decode(), ...['500 38px Inter','700 42px Inter','700 52px "Noto Sans SC"','500 38px "Noto Sans SC"','700 38px "JetBrains Mono"'].map(font=>document.fonts.load(font,m.segments.map((s:any)=>s.title+s.captions?.map((c:any)=>c.text).join('')).join('')))]);
 await Promise.all([...document.fonts].map(f=>f.load()));
 const second=m.id.startsWith('unit2-');
 const isEp01=m.id==='unit1-01';
 if(second)await prepare2(config.archive);
 else if(isEp01&&config.archive?.ep01)await prepareEp01(config.archive.ep01);
 else if(config.archive)await prepare(config.archive);
 if(config.archive?.images)(ctx as CanvasRenderingContext2D & {atlas:HTMLImageElement}).atlas=config.archive.images.proof[0].img;
 const keys=second?frames2(m):frames(m);
 const list:number[]=mode==='film'?keys:config.samples;
 const pending:number[]=await (await fetch('/schedule',{method:'POST',body:JSON.stringify(list)})).json();
 let sent=Promise.resolve();
 for(const f of pending){
   if(second)unit2(ctx,bg,m,f);
   else if(isEp01)drawEp01(ctx,bg,m,f,config.archive?.ep01);
   else if(config.archive?.[state(m,f).id]){const s=state(m,f);desk(ctx,bg,s,config.archive[s.id])}
   else draw(ctx,bg,m,f);
   const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('JPEG encoding failed')),'image/jpeg',second?.93:.96));
   await sent;
   sent=(async()=>{
   for(let retry=0;;retry++){
     try{const res=await fetch('/frame/'+f,{method:'POST',body:blob});if(!res.ok)throw Error('write failed');break}
     catch(e){if(retry===5)throw e;await new Promise(r=>setTimeout(r,500))}
   }
   })();
 }
 await sent;
 await fetch('/end');
}
run().catch(e=>fetch('/error',{method:'POST',body:String(e)+' '+e.stack}));
