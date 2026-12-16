import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {lessons} from '../videos/_shared/unit1/reading.mjs';
import {cuts} from '../videos/_shared/unit1/closeups.mjs';
import {EP01_NODE_IDS} from '../videos/_shared/unit1/ep01map.ts';
import {edition} from './catalog.mjs';
test('Source cuts use real line ranges and every narrated beat has a unique anchor',()=>{
 assert.equal(cuts.length,lessons.length);
 for(const [k,rows] of cuts.entries()){
  const l=lessons[k];
  const segKey=l.segId??('read_'+l.cue);
  const take=JSON.parse(fs.readFileSync('videos/unit1-0'+l.ep+'/script.json')).segments.find(s=>s.id===segKey);
  assert.equal(take.id,segKey);
  if(l.segId){
   assert.ok(take.cues[l.srcCue],segKey+' missing '+l.srcCue);
   continue;
  }
  assert.equal(take.text,rows.map(r=>r[5]).join(''));
  for(const [j,[i,selection]] of rows.entries()){
   if(j)assert.equal(take.text.split(take.cues[take.id+(take.id==='read_control'?'_mark':'_')+j]).length,2);
   const ref=l.proof[i];assert.ok(ref);
   if(ref.lines){
    for(const pair of selection.split(',')){
     const [a,b=a]=pair.split('-').map(Number);
     for(let n=a;n<=b;n++)assert.ok(ref.lines.some(([lo,hi])=>lo<=n&&n<=hi),ref.file+' line '+n);
    }
   }else if(selection){
    const [x,y,w,h]=selection;
    assert.ok(x>=0&&y>=0&&x+w<=1&&y+h<=1&&w>0&&h>0)
   }
  }
 }
});
test('Published EP01 navigation matches its own recorded chapters',()=>{
 const script=JSON.parse(fs.readFileSync('videos/unit1-01/script.json','utf8'));
 const ids=script.segments.map(s=>s.id);
 assert.equal(ids[0],'cold_open');
 assert.match(script.segments[1].text,/照片.*像素.*平均亮度/);
 assert.match(script.segments[2].text,/总和.*存在哪儿/);
 assert.match(script.segments.at(-1).text,/开头那张照片/);
 assert.equal(ids[1],'sources_wall');
 assert.equal(ids[2],'mindmap_overview');
 assert.equal(ids.at(-1),'epilogue_map');
 assert.deepEqual(EP01_NODE_IDS,ids.filter(id=>/^n\d+_/.test(id)));
 for(const nid of EP01_NODE_IDS){
  const seg=script.segments.find(s=>s.id===nid);
  assert.ok(seg,'Missing EP01 mindmap node segment '+nid);
  const pref=nid.slice(0,3);
  assert.ok(seg.cues?.[pref+'_src'],nid+' missing primary-source cue');
  assert.ok(seg.cues?.[pref+'_int'],nid+' missing intuition cue');
  assert.ok(seg.cues?.[pref+'_con'],nid+' missing core-contradiction cue');
 }
 const ep01Src=fs.readFileSync('videos/_shared/unit1/ep01.ts','utf8');
 assert.doesNotMatch(ep01Src,/\.chip\(|pair\(|focus\(/,'ep01.ts must not render decorative 3D CPU/GPU chip shells');
});
for(const ep of [1,2,3,4])test('EP0'+ep+' preserves every cut, anchor and aligned caption',()=>{
 const m=edition(ep);
 let end=0;
 for(const s of m.segments){
  assert.equal(s.startFrame,end);
  assert.equal(m.cues[s.id],end);
  end+=s.durationFrames;
  let last=s.startFrame;
  for(const c of s.captions??[]){
   assert.ok(last<=c.startFrame&&c.startFrame<c.endFrame&&c.endFrame<=end,s.id+' '+JSON.stringify(c));
   last=c.endFrame
  }
 }
 assert.equal(m.totalFrames,end);
 const expected=lessons.filter(l=>l.ep===ep).map(l=>l.segId??('read_'+l.cue));
 for(const key of expected)assert.ok(m.segments.some(x=>x.id===key),ep+' missing '+key);
});
