import fs from 'node:fs';
import {lessons} from '../videos/_shared/unit1/reading.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const json=p=>JSON.parse(read(p));
const first='videos/_shared/unit1/';
const sources=json(first+'sources.json');
const lines=['# 章节、讲稿与证据索引','','时间从各集开头算起。精读段列出选用的图、文档或代码，推导段列出自测依据。标记为“集级”的条目只指向本集资料组，仍需逐项核对技术主张。片头不计作知识点。','','[第一单元资料表](../videos/_shared/unit1/sources.json) · [第二单元实验](../videos/_shared/unit2/refs/)','','| 集 | 时间 | 章 | 依据 |','| --- | --- | --- | --- |'];
for(const unit of [1,2]){
 const notes=new Map(read('videos/_shared/unit'+unit+'/study.txt').trim().split(/\r?\n/).map(r=>{const [id,ref]=r.split('|');return [id,ref]}));
 const seen=new Set();
 for(let n=unit===1?1:5;n<=(unit===1?4:9);n++){
  const id='unit'+unit+'-0'+n;
  const folder='videos/'+id;
  const m=json(folder+'/build/manifest.json');
  for(const s of m.segments){
   const l=lessons.find(l=>unit===1&&l.ep===n&&'read_'+l.cue===s.id);
   const refs=[];
   if(l)refs.push(...l.proof.map(p=>p.title));
   if(notes.has(s.id)){seen.add(s.id);refs.push(notes.get(s.id))}
   if(!refs.length&&s.audio){
    if(unit===2)throw Error('No study reference: '+s.id);
    refs.push('集级 · '+sources.filter(x=>x.episode.split('/').includes('0'+n)).map(x=>x.id).join(' / '));
   }
   const time=new Date(s.startFrame*1000/60).toISOString().slice(14,19);
   lines.push('| [0'+n+'](../'+folder+'/script.json) | '+time+' | '+s.title+' | '+(refs.join(' · ')||'片头')+' |');
  }
 }
 for(const key of notes.keys())if(!seen.has(key))throw Error('Unlinked note '+key);
}
const file='docs/coverage.md',content=lines.join('\n')+'\n';
if(process.argv.includes('--check')){
 if(read(file).replaceAll('\r','')!==content)throw Error('Run node tools/coverage.mjs');
}else fs.writeFileSync(file,content);
