import {execFileSync} from 'node:child_process';
import {requireFirstUnit,records as cache,out,edition} from './catalog.mjs';
requireFirstUnit();
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p));
const rows=read(cache+'/citations.json');
const dir=out+'/原件镜头';
fs.mkdirSync(dir,{recursive:true});
const choices=[0,0,0,0,3,2,2,4,2,2,3,2];
let offset=0;
const ff=(...args)=>execFileSync('ffmpeg',['-v','error','-y',...args],{stdio:'inherit'});
for(const ep of [1,2,3,4]){
 const film=read(cache+'/'+ep+'/probe.json').file;
 const m=edition(ep);
 for(const {frame,k,j} of rows.filter(r=>r.ep===ep&&r.j===choices[r.k])){
  const start=frame-offset;
  const clip=m.segments.find(s=>s.startFrame<=start&&s.endFrame>start);
  const cap=clip.captions.find(c=>c.startFrame>=start+80)??clip.captions.find(c=>c.startFrame>=start)??clip.captions[0];
  const f=cap.startFrame+Math.min(12,cap.endFrame-cap.startFrame-1);
  ff('-ss',(f/60).toFixed(6),'-i',film,'-frames:v','1','-q:v','2',dir+'/'+String(k+1).padStart(2,'0')+'.jpg');
 }
 offset+=m.totalFrames;
}
ff('-start_number','1','-i',dir+'/%02d.jpg','-vf','scale=640:360,tile=3x4','-frames:v','1','-q:v','2',out+'/第一单元-镜头索引.jpg');
