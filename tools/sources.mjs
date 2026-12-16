import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {lessons,books} from '../videos/_shared/unit1/reading.mjs';
const raw=path.resolve(process.env.TECHVIDEO_GPU_ARCHIVE||'../Raw/AI_Infra/GPU_Architecture');

export function renderPdfPage(bookKey,pageNum,crop=null,scaleTo=1400){
 const pdf=path.join(raw,books[bookKey]);
 const args=['-q','-singlefile','-f',String(pageNum),'-l',String(pageNum),'-jpeg','-jpegopt','quality=90','-scale-to',String(scaleTo)];
 if(crop){
  const meta=execFileSync('pdfinfo',['-f',String(pageNum),'-l',String(pageNum),pdf],{encoding:'utf8'});
  const [,w,h]=meta.match(/size:\s+([0-9.]+) x ([0-9.]+) pts/i);
  const [x,y,cw,ch]=crop.map((v,i)=>String(Math.floor(v*(i%2?+h:+w)*scaleTo/Math.max(+w,+h))));
  args.push('-x',x,'-y',y,'-W',cw,'-H',ch);
 }
 const b64=execFileSync('pdftoppm',[...args,pdf],{maxBuffer:8e6}).toString('base64');
 const pic='data:image/jpeg;base64,'+b64;
 if(!pic.includes('/9j/'))throw Error('Missing image '+bookKey+' p.'+pageNum);
 return pic;
}

export function readRtlLines(relPath,ranges){
 const file=path.join(raw,'05_open_rtl',relPath);
 const rows=fs.readFileSync(file,'utf8').split(/\r?\n/);
 return ranges.map(([a,b])=>{
  if(a<1||b>rows.length)throw Error('Source range out of bounds: '+relPath);
  return rows.slice(a-1,b).map((line,i)=>String(i+a).padStart(4,' ')+'   '+line.replace(/\t/g,'  ').replace(/ +$/,'')).join('\n');
 }).join('\n       ···\n');
}

export function ep01Assets(){
 return {
  media:{
   cover_cuda:renderPdfPage('cuda',1,null,900),
   cover_hill:renderPdfPage('hill',1,null,900),
   cover_eth:renderPdfPage('eth',1,null,900),
   cuda_p21:renderPdfPage('cuda',21,[0.06,0.16,0.88,0.74],1400),
   cuda_fig1:renderPdfPage('cuda',22,[0.06,0.03,0.88,0.39],1500),
   cuda_s33:renderPdfPage('cuda',22,[0.06,0.65,0.88,0.31],1400),
   cuda_p24:renderPdfPage('cuda',24,[0.06,0.06,0.88,0.44],1400),
   cuda_p162:renderPdfPage('cuda',162,[0.06,0.08,0.88,0.72],1400),
   hill_p2:renderPdfPage('hill',2,[0.04,0.05,0.48,0.38],1400),
   hill_fig1:renderPdfPage('hill',3,[0.06,0.08,0.88,0.26],1600),
   hill_curves:renderPdfPage('hill',3,[0.06,0.34,0.88,0.62],1500),
   eth_fgmt:renderPdfPage('eth',14,null,1500),
   eth_cpugpu:renderPdfPage('eth',22,null,1500),
   eth_hetero:renderPdfPage('eth',24,null,1500),
   eth_spmd:renderPdfPage('eth',25,null,1500),
  },
  code:{
   sb_table:readRtlLines('vortex/hw/rtl/core/VX_scoreboard_table.sv',[[76,79],[105,113],[130,142],[268,275],[303,310]]),
   sb_arb:readRtlLines('vortex/hw/rtl/core/VX_scoreboard.sv',[[168,172],[223,232]]),
  },
 };
}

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
