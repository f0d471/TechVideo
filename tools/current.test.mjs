import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildSync} from 'esbuild';

const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const plain=s=>s.replace(/[\s\p{P}]/gu,'');
for(const unit of [1,2]){
 const bundle=buildSync({entryPoints:['videos/_shared/unit'+unit+'/draw.ts'],bundle:true,platform:'node',format:'esm',write:false});
 const scene=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
 const frames=unit===1?scene.frames:scene.frames2;
 for(let i=1;i<=(unit===1?4:5);i++){
  const n=unit===1?i:i+4,id='unit'+unit+'-0'+n,dir='videos/'+id+'/';
  const script=read(dir+'script.json'),m=read(dir+'build/manifest.json'),qa=read(dir+'build/audio_qa.json');
  test(id+' published animation sampling and captions',()=>{
   const keys=frames(m);
   const record=read('releases/Unit0'+unit+'/'+i+'/schedule.json');
   assert.equal(keys.length,record.length);
   keys.forEach((f,j)=>assert.equal(f,record[j],id+' exposure '+j));
   const set=new Set(keys);
   for(const s of m.segments){
    assert.ok(set.has(s.startFrame));
    for(const c of s.captions??[])assert.ok(set.has(c.startFrame));
   }
  });
  test(id+' script, cue, audio and episode identity',()=>{
   for(const a of [script,m,qa])assert.equal(a.id,id);
   assert.equal(qa.warningCount,0);
   assert.deepEqual(qa.segments.map(x=>x.id),m.segments.filter(s=>s.audio).map(s=>s.id));
   assert.deepEqual(script.segments.map(x=>x.id),m.segments.map(s=>s.id));
   let next=0;
   for(const [j,s] of m.segments.entries()){
    const part=script.segments[j];
    assert.equal(m.cues[s.id],next);
    assert.equal(s.startFrame,next);
    next+=s.durationFrames;
    if(!part.text)continue;
    assert.equal(s.audio,id+'/audio/'+s.id+'.wav');
    assert.equal(plain(part.text),plain(s.captions.map(c=>c.text).join('')));
    for(const k of Object.keys(part.cues??{}))assert.ok(m.cues[k]>=s.startFrame&&m.cues[k]<next,k);
   }
   assert.equal(next,m.totalFrames);
  });
 }
}
