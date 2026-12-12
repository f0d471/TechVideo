import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {assertContiguousManifest} from './segments.mjs';
import {cost,exposure,med,sampleWeights,seq,slots,state,sumTree} from '../videos/_shared/unit1/model.ts';
const json=p=>JSON.parse(fs.readFileSync('videos/'+p+'.json'));
const evidence='videos/unit1-04/model/refs/';
const log=fs.readFileSync(evidence+'measured.txt','utf8');
test('Integer reduction preserves all leaves, including the unpaired item',()=>{
 const tree=sumTree(seq(10).map(x=>10+x));
 assert.deepEqual(tree.map(a=>a.length),[10,5,3,2,1]);
 for(const r of tree)assert.equal(r.reduce((x,y)=>x+y),145);
 assert.deepEqual(slots(10,4).filter(i=>!i.valid),[{core:2,time:2,valid:false},{core:3,time:2,valid:false}]);
});
test('Coverage and interpolated weights agree for all 216 sample centers',()=>{
 let hits=0;
 for(const x of seq(18))for(const y of seq(12)){
  const w=sampleWeights((x+.5)/18,(y+.5)/12);
  assert.ok(Math.abs(w.reduce((a,b)=>a+b)-1)<1e-9);
  if(w.every(t=>t>=0))hits++
 }
 assert.equal(hits,108);
 assert.ok(sampleWeights(15.5/18,7.5/12)[1]<0);
 assert.ok(sampleWeights(.5,2/3).every(w=>Math.abs(w-1/3)<1e-9))
});
test('Synchronized host value is the previous take until D2H, guard words survive',()=>{
 assert.match(log,/n=8 after copy result\[9\]=FFFFFFFF/);
 assert.match(log,/n=10 after synchronize before copy  result\[9\]=FFFFFFFF/);
 assert.match(log,/n=10 after copy result\[9\]=00000039 \(57\), guards=FFFFFFFF FFFFFFFF/);
 const prior=exposure(8,true,true),wait=exposure(10,true,false),copy=exposure(10,true,true);
 assert.deepEqual(prior.host,wait.host);assert.equal(wait.device[9],57);
 assert.deepEqual(copy.host,wait.device);assert.deepEqual(copy.host.slice(10),[0xffffffff,0xffffffff]);
 const sass=fs.readFileSync(evidence+'observed.sass.txt','utf8');
 assert.match(sass,/@P0 EXIT[^]*IADD3 R9, R4, R3, RZ[^]*STG.E \[R6.64\], R9/);
});
test('Both timing series match all real trials and request volumes',()=>{
 const sets=json('unit1-04/model/refs/timings');
 for(const [name,values] of Object.entries(sets)){
  const rows=log.split(/\r?\n/).filter(s=>s.includes(' '+name+' '));
  assert.equal(rows.length,11);assert.ok(rows.every(x=>x.endsWith('value9=323')));
  assert.deepEqual(rows.map(x=>+x.split(' ')[2]),values)
 }
 assert.equal(med(sets.roundtrip),35.9654);assert.equal(med(sets.resident),5.8172);
 assert.equal((med(sets.roundtrip)/med(sets.resident)).toFixed(2),'6.18');
 assert.equal(cost(8,true),48);assert.equal(cost(8,false),384)
});
for(const ep of [1,2,3,4])test('Unit I episode '+ep+' • narration and caption coverage, cuts and deterministic frames',()=>{
 const id='unit1-0'+ep;
 const m=json(id+'/build/manifest'),s=json(id+'/script'),qa=json(id+'/build/audio_qa');
 m.id='unit1-0'+ep;
 assertContiguousManifest(m);assert.equal(m.fps,60);assert.equal(qa.warningCount,0);
 assert.equal(qa.segments.length,m.segments.length-1);
 const clean=t=>t.replace(/[\s，。！？、：；,.!?;:]/g,'');
 for(const [k,seg] of m.segments.entries()){
  const first=seg.startFrame,last=first+seg.durationFrames-1;
  assert.equal(seg.id,s.segments[k].id);
  assert.equal(state(m,first).k,k);assert.equal(state(m,last).k,k);
  assert.deepEqual(state(m,last),state(m,last));
  if(!k)continue;
  const caps=seg.captions;
  assert.equal(clean(caps.map(x=>x.text).join('')),clean(s.segments[k].text));
  for(const [i,cap] of caps.entries()){
   assert.ok(cap.startFrame>=first&&cap.endFrame<=last+1&&cap.endFrame>cap.startFrame);
   if(i)assert.ok(cap.startFrame>=caps[i-1].endFrame);
   assert.equal(state(m,cap.startFrame).cap.text,cap.text);
  }
  assert.ok(seg.words.length>5);
  assert.ok(seg.audioOffsetFrames+seg.audioDurationFrames<=seg.durationFrames);
 }
});