import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {hash} from './shots.mjs';
const epNum=Number(process.argv[2]||1);
const ep='EP'+String(epNum).padStart(2,'0');
const id='ep'+String(epNum).padStart(2,'0')+'-review';
const base='out/Review/'+ep+'/',dir='videos/'+id+'/';
const read=f=>JSON.parse(fs.readFileSync(f));
const info=read(base+'probe.json'),m=read(dir+'build/manifest.json');
assert.equal(info.sha,hash(fs.readFileSync(info.file)));
const stamp=f=>new Date(Math.round(f*1000/60)).toISOString().slice(11,23).replace('.',',');
const captions=m.segments.flatMap(s=>s.captions);
const srt=captions.map((c,i)=>[i+1,stamp(c.startFrame)+' --> '+stamp(c.endFrame),c.text].join('\n')).join('\n\n');
assert.equal(fs.readFileSync(base+ep+'.srt','utf8').trim().replaceAll('\r',''),srt);
const page=fs.readFileSync(base+'index.html','utf8');
const menu=JSON.parse(page.split('const segments=')[1].split(';\nconst el=')[0]);
assert.equal(menu.length,m.segments.length);
const decode=f=>{
 const buf=execFileSync('ffmpeg',['-v','error','-i',f,'-map','0:a:0','-ac','1','-ar','12000','-f','s16le','-'],{maxBuffer:1e8});
 return new Int16Array(buf.buffer,buf.byteOffset,buf.length/2);
};
const y=decode(info.file),windows=[];
for(const [i,s] of m.segments.entries()){
 assert.equal(menu[i].title,s.title);assert.equal(menu[i].start,s.startFrame/60);
 assert(Math.abs(Number(info.chapters[i].start_time)-s.startFrame/60)<.002);
 const x=decode('videos/'+s.audio);
 for(const part of [0,1,2]){
  const n=12000;
  let peakEnergy=-1,pos=0;
  for(let p=Math.floor(part*x.length/3);p+n<(part+1)*x.length/3;p+=1200){
   let e=0;for(let k=0;k<n;k+=4)e+=x[p+k]**2;
   if(e>peakEnergy){peakEnergy=e;pos=p}
  }
  const offset=(s.startFrame+s.audioOffsetFrames)*200+pos;
  let lag=0,score=-1;
  for(let delta=-240;delta<=240;delta++){
   let a=0,b=0,c=0;
   for(let k=0;k<n;k+=5){
    const u=x[pos+k],v=y[offset+k+delta];a+=u*v;b+=u*u;c+=v*v;
   }
   const correlation=a/Math.sqrt(b*c);
   if(correlation>score){score=correlation;lag=delta}
  }
  windows.push({id:s.id,part,lag,score});
 }
}
const samples=read('.cache/'+id+'/'+epNum+'/quality.json');
const summary={hash:info.sha,chapters:menu.length,captions:captions.length,windows:windows.length,maxLagSamples12k:Math.max(...windows.map(w=>Math.abs(w.lag))),minCorrelation:Math.min(...windows.map(w=>w.score)),samples:samples.length,minSSIM:Math.min(...samples.map(w=>w.ssim)),meanSSIM:samples.reduce((sum,w)=>sum+w.ssim,0)/samples.length};
fs.writeFileSync(base+'review.json',JSON.stringify({summary,windows,samples},null,2));
console.log(summary);
assert.equal(samples.length,menu.length*3);
assert(summary.maxLagSamples12k<=1&&summary.minCorrelation>.85&&summary.minSSIM>=.96);
