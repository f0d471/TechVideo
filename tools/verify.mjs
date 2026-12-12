import {second,episodes,cache as batch,out as targetDir,edition} from './catalog.mjs';
// Compare the decoded master to a voiced window in each third of each source take.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const root=batch+'/';
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const info=read(root+'unit.json');
const mov=targetDir+(second?'/第二单元-从线程块到执行单元.mp4':'/第一单元-从零看懂GPU体系结构.mp4');
const hash=crypto.createHash('sha256');
for await(const chunk of fs.createReadStream(mov))hash.update(chunk);
assert.equal(hash.digest('hex'),info.sha);
const decode=file=>{
 const data=execFileSync('ffmpeg',['-v','error','-i',file,'-map','0:a:0','-ac','1','-ar','12000','-f','s16le','-'],{maxBuffer:250e6});
 return new Int16Array(data.buffer,data.byteOffset,data.length/2);
};
const y=decode(mov);
let start=0,tests=[],chapter=0;
for(const ep of episodes){
 const m=edition(ep);
 for(const s of m.segments){
  assert.ok(Math.abs((start+s.startFrame)/60-info.chapters[chapter++].start_time)<.002);
  if(!s.audio)continue;
  const x=decode('videos/'+s.audio);
  for(let j=0;j<3;j++){
   const n=Math.min(12000,Math.floor(x.length/3));
   let energy=-1,a;
   for(let i=Math.floor(j*x.length/3);i+n<=(j+1)*x.length/3;i+=1200){
    let sum=0;for(let k=0;k<n;k+=3)sum+=x[i+k]**2;
    if(sum>energy){energy=sum;a=i}
   }
   const k0=(start+s.startFrame+s.audioOffsetFrames)*200+a;
   let max=-2,peak;
   for(let lag=-240;lag<=240;lag++){
    let p=0,q=0,r=0;
    for(let k=0;k<n;k+=5){
     const l=x[a+k],v=y[k0+k+lag];p+=l*v;q+=l*l;r+=v*v;
    }
    const score=p/Math.sqrt(q*r);
    if(score>max){max=score;peak=lag}
   }
   tests.push({ep,id:s.id,third:j+1,peak,max});
  }
 }
 start+=m.totalFrames;
}
assert.equal(chapter,info.chapters.length);
fs.writeFileSync(root+'alignment-check.json',JSON.stringify(tests,null,2));
console.log('audio checks',tests.length,'max abs lag at 12 kHz',Math.max(...tests.map(t=>Math.abs(t.peak))),'min correlation',Math.min(...tests.map(t=>t.max)));
assert.deepEqual(tests.filter(t=>Math.abs(t.peak)>1||t.max<.85),[]);
