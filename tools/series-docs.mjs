import {design} from './series-design.mjs';
import {inspect} from './editorial.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f));
const pad=i=>String(i).padStart(2,'0');
const clock=f=>pad(Math.floor(f/3600))+':'+pad(Math.floor(f/60)%60);
const write=(f,t)=>{
 if(process.argv.includes('--check'))assert.equal(read(f).replaceAll('\r',''),t,'Stale '+f);
 else fs.writeFileSync(f,t);
};
const overview='docs/production/Unit01-review.md';
let table=read(overview).replaceAll('\r','');
const screens={2:['lens','vertex','imbalance','read_unified','tensor'],3:['isa_decode','carryPair','stackPath','compiler','twoBuilds','walk'],4:['pointers','partial','ordering','read_control','returns','three']};
for(const i of [2,3,4]){
 const ep='EP0'+i,dir='videos/ep0'+i+'-review/',script=json(dir+'script.json'),m=json(dir+'build/manifest.json'),plan=json(dir+'editorial.json'),d=design[i];
 assert.deepEqual(inspect(script,plan),{errors:[],warnings:[]});
 assert.equal(m.segments.length,script.segments.length);assert.equal(m.id,script.id);
 const pos=d.branches.map(([id])=>m.segments.findIndex(s=>s.id===id));
 assert.equal(pos[0],0);
 const intro=['# '+ep+'　'+script.title,'','[第一单元审阅说明](Unit01-review.md) · [原件矩阵](../knowledge/matrix.md) · [完整旁白]('+ep+'-narration.md)','',d.question,'',d.before,'','## 思维导图','','```text',script.title];
 const stamps=screens[i].map(id=>{assert(Number.isInteger(m.cues[id]),id);return clock(m.cues[id])}).join('、');
 const row=table.split('\n').find(l=>l.startsWith('| ['+ep+']'));
 assert(row,ep);
 const columns=row.split('|');columns[3]=' '+stamps+' ';table=table.replace(row,columns.join('|'));
 const rows=[],narr=['# '+ep+'　完整旁白','','[教学设计]('+ep+'.md) · [讲稿数据](../../'+dir+'script.json)','','时间来自分集音频，区间左闭右开。正文保留完整旁白。',''];
 for(const [k,[id,title,subject,method,test]] of d.branches.entries()){
  const group=m.segments.slice(pos[k],pos[k+1]);
  assert(group.length&&group[0].id===id);
  const full=script.segments.slice(pos[k],pos[k+1]).map(t=>t.text).join('');
  assert(full.includes(subject),ep+' missing '+subject);
  intro.push((k===pos.length-1?'└─ ':'├─ ')+title+'　'+group.map(s=>s.title).join(' → '));
  rows.push('### '+clock(group[0].startFrame)+'　'+title,'',method+' '+test,'','| 时间 | 画面 | 讲解任务 | 资料与模型 |','| --- | --- | --- | --- |');
  for(const [n,s] of group.entries()){
   const t=script.segments[pos[k]+n];assert.equal(t.id,s.id);assert.equal(t.title,s.title);
   const strip=x=>x.replace(/[\s\p{P}]/gu,'');
   assert.equal(strip(t.text),strip(s.captions.map(c=>c.text).join('')),s.id);
   rows.push('| '+clock(s.startFrame)+' | '+t.title+' | '+plan[t.id].why+' | '+plan[t.id].source+' |');
   narr.push('## '+clock(s.startFrame)+'–'+clock(s.startFrame+s.durationFrames)+'　'+s.title,'',t.text,'');
  }rows.push('');
 }
 write('docs/production/'+ep+'.md',[...intro,'```','','## 分镜与验收','',...rows,'## 结论与课程分工','',d.after,'',d.handoff,''].join('\n'));
 write('docs/production/'+ep+'-narration.md',narr.join('\n'));
 console.log(ep,m.totalFrames,clock(m.totalFrames),m.segments.length,'chapters');
}

write(overview,table);
