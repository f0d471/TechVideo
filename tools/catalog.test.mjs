import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {lessons} from '../videos/_shared/unit1/reading.mjs';
import {cuts} from '../videos/_shared/unit1/closeups.mjs';
import {edition} from './catalog.mjs';
test('Source cuts use real line ranges and every narrated beat has a unique anchor',()=>{
 assert.equal(cuts.length,lessons.length);
 for(const [k,rows] of cuts.entries()){
  const l=lessons[k];
  const take=JSON.parse(fs.readFileSync('videos/unit1-0'+l.ep+'/script.json')).segments.find(s=>s.id==='read_'+l.cue);
  assert.equal(take.id,'read_'+l.cue);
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
 assert.deepEqual(m.segments.filter(x=>x.id.startsWith('read_')).map(x=>x.id),lessons.filter(l=>l.ep===ep).map(l=>'read_'+l.cue));
});
