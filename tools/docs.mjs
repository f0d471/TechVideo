import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {course,pad} from './course-map.mjs';
import {EP01_MINDMAP} from '../videos/_shared/unit1/ep01map.ts';

const check=process.argv.includes('--check');
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','');
const json=p=>JSON.parse(read(p));
function emit(p,text){
 const value=text.trimEnd()+'\n';
 if(check){
  assert.ok(fs.existsSync(p)&&read(p)===value,'Stale '+p+' — npm run docs:build');
 }else if(!fs.existsSync(p)||read(p)!==value){
  fs.mkdirSync(path.dirname(path.resolve(p)),{recursive:true});
  fs.writeFileSync(p,value);
 }
}
const clock=f=>new Date(Math.round(f*1000/60)).toISOString().slice(11,19);
const inventory=json('docs/knowledge/inventory.json');
const anchors=json('docs/knowledge/anchors.json');
const claims=json('docs/research/claims.json');
const root='../../../Raw/AI_Infra/GPU_Architecture/';
const entries=inventory.map(r=>'| '+r.id+' | ['+path.basename(r.file)+']('+root+r.file+') | '+r.episodes.join(', ')+' | '+r.section+' | '+(r.url?'[来源]('+r.url+')':'[原库说明]('+root+'README.md)')+' |');
const sourcePage='docs/knowledge/sources.md';
const src=read(sourcePage);
emit(sourcePage,src.slice(0,src.indexOf('| S01 |'))+entries.join('\n')+'\n\n'+src.slice(src.indexOf('## 证据的使用方式')));
const media={};
const index=[],all=new Map();
for(const g of course){
 const summary=['# '+g.label+' · '+g.title,'','[总纲](../curriculum.md) · [验收层次](../knowledge/competencies.md) · [证据](../research/reverse.md)','','本表从课程规划和现行讲稿生成。无讲稿时只显示设计目标。',''];
 for(const e of g.items){
  const dir='videos/'+e.id;
  const current=fs.existsSync(dir+'/script.json')&&fs.existsSync(dir+'/build/manifest.json');
  const m=current?json(dir+'/build/manifest.json'):null;
  const script=current?json(dir+'/script.json'):null;
  const released=fs.existsSync('releases/'+g.label+'/'+(g.items.indexOf(e)+1)+'/probe.json')||fs.existsSync('out/'+g.label+'/release.json');
  const status=current?(released?'有发布记录':'工程中'):'规划';
  const refs=inventory.filter(r=>r.episodes.includes(e.ep)).map(r=>r.id).join('、');
  summary.push('## EP'+e.ep+'　'+(script?.title??e.title),'',status+' · 先修 '+e.requires.join('、').replace(/^$/,'无')+' · 资料 '+(refs||'见 RTL 路线')+'。','','**'+e.question+'**','',e.story+'。'+e.handoff+'。','',e.mechanism+'。核查 '+e.source+'。','', '**迁移题**　'+e.exercise+'。','');
  index.push('| '+e.ep+' | ['+(script?.title??e.title)+'](Unit'+pad(e.unit)+'.md) | '+status+' | '+(m?m.segments.length+' / '+m.totalFrames:'—')+' |');
  if(!m)continue;
  assert.equal(m.id,e.id);
  const probe='releases/'+g.label+'/'+(g.items.indexOf(e)+1)+'/probe.json';
  media[e.ep]={title:script.title,file:fs.existsSync(probe)?'../'+json(probe).file:null,
   times:m.segments.map(s=>[clock(s.startFrame),s.title,+(s.startFrame/60).toFixed(3)])};
  assert.deepEqual(m.segments.map(s=>s.id),script.segments.map(s=>s.id));
  summary.push('[讲稿](../../'+dir+'/script.json) · [时轴](../../'+dir+'/build/manifest.json)','','| 起点 | 节点 | 主题 |','| --- | --- | --- |');
  for(const s of m.segments){
   const key=e.ep+'/'+s.id;
   assert.ok(!all.has(key),key);
   all.set(key,{...s,ep:e.ep});
   summary.push('| '+clock(s.startFrame)+' | '+s.id+' | '+s.title+' |');
  }
  summary.push('');
 }
 emit('docs/units/'+g.label+'.md',summary.join('\n'));
}
emit('docs/units/README.md','# 单元与剧集状态\n\n由课程表、讲稿、时间轴及发布记录生成。状态不代表人工验收。\n\n| EP | 课题 | 状态 | 章数 / 帧数 |\n| --- | --- | --- | --- |\n'+index.join('\n'));
const ids=new Set();
for(const c of claims){
 assert.ok(!ids.has(c.id)&&all.has(c.node),c.id);
 ids.add(c.id);
 for(const k of ['statement','scope','basis','test','status'])assert.ok(c[k]?.trim(),c.id+' '+k);
 for(const p of c.files)assert.ok(fs.existsSync(p),p);
}
for(const [key,a] of Object.entries(anchors)){
 assert.ok(all.has(key)&&a.locator&&a.kind,key);
 for(const id of a.sources)assert.ok(inventory.some(r=>r.id===id&&r.episodes.includes(key.slice(0,2))),key+' '+id);
}
const reverse=['# 资料 → 讲解节点','','[章节 → 依据](../coverage.md) · [原始资料台账](../knowledge/sources.md) · [技术主张](claims.json)','','仅统计 anchors.json 显式建立的关联。一个编号可以对应多处。核查入口不等同于原文出镜，空白表示尚未建立直接映射。时间从各集开始。','','| 编号 | 备课范围 | 节点与身份 |','| --- | --- | --- |'];
for(const r of inventory){
 const matches=Object.entries(anchors).filter(([,a])=>a.sources.includes(r.id)).map(([k,a])=>{const s=all.get(k);return 'EP'+s.ep+' '+clock(s.startFrame)+' '+s.title+'（'+a.kind+'）'});
 reverse.push('| '+r.id+' | '+r.episodes.join(', ')+' | '+(matches.join('；')||'待映射')+' |');
}
reverse.push('','## 已拆出的技术主张','','仅列单独登记的主张。其余章节仍需逐条复核。','','| 主张 | 节点 | 适用条件 | 核验进度 |','| --- | --- | --- | --- |');
for(const c of claims)reverse.push('| '+c.statement+' | '+c.node+' | '+c.scope+' | '+c.status+' |');
emit('docs/research/reverse.md',reverse.join('\n'));
const map=['# EP01 · 当前正式版章节（新版另审）','','[新版教学设计](../production/EP01.md)。此处直接读取 ep01map.ts 与发布时轴。下表保留样片中的节点和文案，资料身份按实际绘制方式另列。后续各集可调整主干数量与呈现节奏。','','[第一单元](Unit01.md) · [讲稿](../../videos/unit1-01/script.json) · [原件定位](../knowledge/anchors.json)'];
for(const b of EP01_MINDMAP.branches){
 map.push('','## '+b.title,'','| 时间 | 节点 | 核查依据 | 直觉推演 | 矛盾与衔接 |','| --- | --- | --- | --- |');
 for(const n of b.nodes){
  const k='01/'+n.id,s=all.get(k),a=anchors[k];
  map.push('| '+clock(s.startFrame)+' | '+n.num+' '+n.title+' | '+a.kind+' · '+a.locator+' | '+n.intuitionHint+' | '+n.contraHint+' |');
 }
}
emit('docs/units/EP01.md',map.join('\n'));
const home=read('README.md').split('\n').map(line=>{
 const match=line.match(/out\/Unit(\d\d)\/[^)]*\.mp4/);
 if(!match)return line;
 const duration=Math.round(+json('releases/Unit'+match[1]+'/unit.json').streams[0].duration);
 return line.replace(/\d+ 分 \d+ 秒/,Math.floor(duration/60)+' 分 '+duration%60+' 秒');
});
emit('README.md',home.join('\n'));
console.log({units:course.length,episodes:index.length,segments:all.size,claims:claims.length});

const guideData=JSON.stringify({units:course,refs:inventory,media}).replaceAll('<','\\u003c');
emit('docs/guide.html',read('tools/course-guide.html').replace('/*COURSE*/',()=>guideData));

const candidate=json('videos/ep01-review/script.json');
const reviewTime=json('videos/ep01-review/build/manifest.json');
const narration=['# '+candidate.segments[0].title+' · 审阅稿','','[教学设计](EP01.md) · [配音与锚点](../../videos/ep01-review/script.json)'];
for(const s of candidate.segments){
 const indices=[0,...Object.values(s.cues).map(v=>s.text.indexOf(v)),s.text.length];
 for(let i=1;i<indices.length;i++)assert(indices[i]>indices[i-1],s.id+' non-unique cue order');
 const chapter=reviewTime.segments.find(a=>a.id===s.id);
 assert(chapter,s.id);
 narration.push('','## '+clock(chapter.startFrame)+'　'+s.title,'',indices.slice(1).map((end,i)=>s.text.slice(indices[i],end)).join('\n\n'));
}
emit('docs/production/EP01-narration.md',narration.join('\n'));
