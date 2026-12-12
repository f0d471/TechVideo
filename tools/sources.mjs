import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {lessons,books} from '../videos/_shared/unit1/reading.mjs';
const raw=path.resolve(process.env.TECHVIDEO_GPU_ARCHIVE||'../Raw/AI_Infra/GPU_Architecture');
export function originals(dest){
const link=file=>path.relative(dest,file).replaceAll('\\','/').split('/').map(encodeURIComponent).join('/');
const data=structuredClone(lessons);
for(const topic of data){
 for(const e of topic.proof){
  if(e.book){
   const pdf=path.join(raw,books[e.book]);
   e.src=link(pdf)+'#page='+e.n;
   e.loc=path.basename(pdf)+' · PDF '+e.n;
   if(!e.image){
     const args=['-q','-singlefile','-f',String(e.n),'-l',String(e.n),'-jpeg','-jpegopt','quality=91','-scale-to','1850'];
     if(e.crop){
       const meta=execFileSync('pdfinfo',['-f',String(e.n),'-l',String(e.n),pdf],{encoding:'utf8'});
       const [,w,h]=meta.match(/size:\s+([0-9.]+) x ([0-9.]+) pts/i);
       const [x,y,cw,ch]=e.crop.map((v,i)=>String(Math.floor(v*(i%2?+h:+w)*1850/Math.max(+w,+h))));
       args.push('-x',x,'-y',y,'-W',cw,'-H',ch)
     }
     e.picture='data:image/jpeg;base64,'+execFileSync('pdftoppm',[...args,pdf],{maxBuffer:8e6}).toString('base64');
     if(!e.picture.includes('/9j/'))throw Error('Missing image '+e.title);
   }
  }
  if(e.image)e.picture='data:image/png;base64,'+fs.readFileSync('videos/'+e.file,'base64');
  if(e.lines){
   const v=e.file.startsWith('vortex/');
   const file=v?path.join(raw,'05_open_rtl',e.file):'videos/'+e.file;
   e.loc=(v?'Vortex eec98f07  /  ':'')+e.file;
   e.src=link(file);
   if(v)e.license=link(path.join(raw,'05_open_rtl/vortex/LICENSE'));
   const rows=fs.readFileSync(file,'utf8').split(/\r?\n/);
   e.code=e.lines.map(([a,b])=>{
    if(a<1||b>rows.length)throw Error('Source range out of bounds: '+e.file);
    return rows.slice(a-1,b).map((line,i)=>String(i+a).padStart(4,' ')+'   '+line.replace(/\t/g,'  ').replace(/ +$/,'')).join('\n');
   }).join('\n       ···\n');
  }
 }
}
 return data;
}
