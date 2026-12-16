import {requireFirstUnit,episodes,out,records as cache,edition} from './catalog.mjs';
requireFirstUnit();
import {lessons,books} from '../videos/_shared/unit1/reading.mjs';
import {cuts} from '../videos/_shared/unit1/closeups.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const stamp=f=>new Date(Math.round(f*1000/60)).toISOString().slice(11,23).replace('.',',');
const subtitles=[],places=[],frames=[];
const displayTime=f=>stamp(f).slice(0,8);
let offset=0;
for(const ep of episodes){
 const movie=edition(ep);
 const keys=JSON.parse(fs.readFileSync(cache+'/'+ep+'/schedule.json'));
 const all=[];
 for(const s of movie.segments){
  const start=s.startFrame,end=start+s.durationFrames;
  const local=keys.filter(x=>x>=start&&x<end);
  assert.equal(local[0],start,s.id);
  all.push(...local);
  for(const cap of s.captions??[]){
   assert.ok(local.includes(cap.startFrame),s.id+' subtitle '+cap.startFrame);
   subtitles.push((subtitles.length+1)+'\n'+stamp(offset+cap.startFrame)+' --> '+stamp(offset+cap.endFrame)+'\n'+cap.text+'\n');
  }
  const k=lessons.findIndex(l=>l.ep===ep&&(l.segId??('read_'+l.cue))===s.id);
  if(k<0)continue;
  const lesson=lessons[k];
  places.push('## '+displayTime(offset+start)+'　'+lesson.title+'\n\n第 '+ep+' 集 '+stamp(start).slice(3,8)+'　·　'+lesson.type+'\n');
  if(lesson.segId){
   const mark=movie.cues[lesson.srcCue]??start;
   assert.ok(local.includes(mark));
   const proof=lesson.proof[0];
   const ref=proof.book?books[proof.book]+' · PDF '+proof.n:proof.file;
   places.push('**'+displayTime(offset+mark)+'　原资料精读**\n\n取材于 `'+ref+'`。\n');
   frames.push({ep,k,j:0,frame:offset+mark,heading:lesson.title,ref});
  }else{
   for(const [j,[i,range,heading,,,words]] of cuts[k].entries()){
    const update=s.id==='read_control';
    const mark=j?movie.cues[s.id+(update?'_mark':'_')+j]:s.startFrame;
    assert.ok(local.includes(mark));
    const proof=lesson.proof[i];
    const ref=proof.book?books[proof.book]+' · PDF '+proof.n:proof.file+' L'+range;
    places.push('**'+displayTime(offset+mark)+'　'+heading+'**\n\n'+words+'\n\n取材于 `'+ref+'`。\n');
    frames.push({ep,k,j,frame:offset+mark,heading,ref});
   }
  }
  places.push('适用范围　'+lesson.bound+'\n\n自测　'+lesson.ask+'\n\n核对　'+lesson.answer+'\n');
 }
 assert.deepEqual(keys,all);
 offset+=movie.totalFrames;
}
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(out+'/逐句字幕.srt',subtitles.join('\n'));
fs.writeFileSync(out+'/逐镜研读.md','# 第一单元 · 原件精读\n\n主标题使用连续版时间，分集时间另标。PDF 从第一页起计。源码保留原始行号，画面省略部分注释和空白。Vortex 版本为 eec98f0783e6ee7eb25775c87fb9792439464f27。原件路径及许可见同目录 study.html。\n\n'+places.join('\n'));
fs.writeFileSync(cache+'/citations.json',JSON.stringify(frames,null,2));
console.log({frames:offset,seconds:offset/60,captions:subtitles.length,references:frames.length});
