// Inspect decoded pixels, not HTML labels, metadata or differences between subtitle regions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const read=f=>JSON.parse(fs.readFileSync(f));
const result={};
for(const ep of process.argv.length>2?process.argv.slice(2).map(Number):[1,2,3,4]){
 assert([1,2,3,4].includes(ep));
 const path='out/Review/EP0'+ep+'/',probe=read(path+'probe.json');
 const m=read('videos/ep0'+ep+'-review/build/manifest.json');
 assert.equal(Number(probe.streams[0].nb_frames),m.totalFrames);
 const frame=(f,x,y,w,h)=>execFileSync('ffmpeg',['-v','error','-ss',(f/60).toFixed(6),'-i',probe.file,'-frames:v','1','-vf','crop='+[w,h,x,y].join(':'),'-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:6e6});
 const mean=b=>b.reduce((a,n)=>a+n,0)/b.length;
 const patch=frame(0,0,0,120,120);
 assert(patch.length===14400&&mean(patch)<70&&Math.max(...patch)-Math.min(...patch)<6,'cover');
 const summary=result[ep]={sha:probe.sha,lead:m.segments[0].captions[0].startFrame,coverGray:mean(patch)};
 assert(summary.lead>=210);
 if(ep===1){
  const point=m.segments.find(s=>s.id==='point');
  const times=['灰度值是四十二','把五十二','输出是五十七'].map(v=>point.captions.find(c=>c.text.includes(v)).startFrame+8);
  const levels=times.map(f=>[1356,1444].map(x=>mean(frame(f,x,346,12,36))));
  assert(levels[1][0]-levels[0][0]>5&&levels[2][1]-levels[1][1]>5,JSON.stringify(levels));
  assert(Math.abs(levels[1][1]-levels[0][1])<4);summary.pixels=levels;
 }
 if(ep===2){
  const extents=f=>{
   const w=1640,band=frame(f,140,500,w,30);
   const a=Array.from({length:w},(_,j)=>j).filter(j=>band[j]<100);
   assert(a.length>8);return {frame:f,x:140+(a.at(-1)+a[0])/2,width:1+a.at(-1)-a[0]}
  };
  const a=m.cues.world_1,b=m.cues.world_2,c=m.cues.world_3;
  const [start,mid,left,near]=[a-1,Math.floor((a+b)/2),b-1,c-1].map(extents);
  assert(start.x>mid.x&&mid.x>left.x&&start.x-left.x>250,JSON.stringify({start,mid,left}));
  assert(Math.abs(start.width-left.width)<10&&near.width>left.width*1.35,JSON.stringify({left,near}));
  summary.projection=[start,mid,left,near];
 }
 console.log(ep,summary);
 fs.writeFileSync(path+'visual-qa.json',JSON.stringify(summary,null,2));
}