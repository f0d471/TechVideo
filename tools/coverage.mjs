import {course} from './course-map.mjs';
import fs from 'node:fs';
import {lessons} from '../videos/_shared/unit1/reading.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const json=p=>JSON.parse(read(p));
const first='videos/_shared/unit1/';
const anchors=json('docs/knowledge/anchors.json');
const used=new Set();
const lines=['# 章节、讲稿与证据索引','','时间从各集开头算起。资料为核查入口，原图、源码、实验、教学模型分别标明。导读与延伸阅读不能据此认定原文已出镜。编号见[反向索引](research/reverse.md)。章节级关联不等于逐条结论已审。','','[第一单元资料表](../videos/_shared/unit1/sources.json) · [第二单元实验](../videos/_shared/unit2/refs/)','','| 集 | 时间 | 章 | 依据 |','| --- | --- | --- | --- |'];
for(const {unit,items} of course){
 if(unit>2){
  for(const {id,ep} of items){
   if(!fs.existsSync('videos/'+id+'/build/manifest.json'))continue;
   for(const seg of json('videos/'+id+'/build/manifest.json').segments){
    const key=ep+'/'+seg.id,a=anchors[key];
    if(a)used.add(key);
    if(!a&&seg.audio)throw Error('Unmapped audio '+key);
    const ref=a?[a.kind,...a.sources,a.locator].join(' · '):'无旁白，需人工核对';
    const time=new Date(seg.startFrame*1000/60).toISOString().slice(11,19);
    lines.push('| ['+ep+'](../videos/'+id+'/script.json) | '+time+' | '+seg.title+' | '+ref+' |');
   }
  }
  continue;
 }
 const notes=new Map(read('videos/_shared/unit'+unit+'/study.txt').trim().split(/\r?\n/).map(r=>{const [id,ref]=r.split('|');return [id,ref]}));
 const seen=new Set();
 for(const {id,ep} of items){
  const n=Number(ep);
  const folder='videos/'+id;
  const m=json(folder+'/build/manifest.json');
  for(const s of m.segments){
   const l=lessons.find(l=>unit===1&&l.ep===n&&(l.segId??('read_'+l.cue))===s.id);
   const refs=[];
   const key='0'+n+'/'+s.id, a=anchors[key];
   if(a){used.add(key);refs.push([a.kind,...a.sources,a.locator].join(' · '))}
   if(l)refs.push(...l.proof.map(p=>p.title));
   if(notes.has(s.id)){seen.add(s.id);refs.push(notes.get(s.id))}
   if(!refs.length&&s.audio)throw Error('Unmapped audio '+key);
   const time=new Date(s.startFrame*1000/60).toISOString().slice(14,19);
   lines.push('| [0'+n+'](../'+folder+'/script.json) | '+time+' | '+s.title+' | '+(refs.join(' · ')||'片头')+' |');
  }
 }
 for(const key of notes.keys())if(!seen.has(key))throw Error('Unlinked note '+key);
}
for(const key of Object.keys(anchors))if(!used.has(key))throw Error('Stale source '+key);
const file='docs/coverage.md',content=lines.join('\n')+'\n';
if(process.argv.includes('--check')){
 if(read(file).replaceAll('\r','')!==content)throw Error('Run node tools/coverage.mjs');
}else fs.writeFileSync(file,content);
