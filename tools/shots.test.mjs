import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,durationText} from './shots.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {hash} from './shots.mjs';
import {localInputs,checkOrigin,archiveInputs,stage} from './lineage.mjs';
import {brightness,accumulate} from '../src/core/workload.ts';
import {encoding} from './encoding.mjs';
test('EP01 ten points and stalled clock edge',()=>{
 const m=brightness(Array.from({length:10},(_,i)=>i+10));
 assert.equal(m.mean,14.5);assert.equal(m.output[9],29);
 assert.deepEqual(m.prefix.slice(0,3),[0,10,21]);
 assert.deepEqual(accumulate(10,1,11,false),{sum:10,index:1});
 assert.deepEqual(accumulate(10,1,11,true),{sum:21,index:2});
 assert.deepEqual(brightness([254]).output,[255]);
 assert.throws(()=>brightness([]));
});
const key=(start,text='B',seed='v1',id='unit1-01')=>layout({id,totalFrames:start+5,segments:[{id:'s',startFrame:start,durationFrames:5,captions:[{text,startFrame:start,endFrame:start+4}]}],cues:{op:start+1}},[start,start+1],seed)[0].id;
test('Local EP01 clock reuses shifted shots and invalidates changed captions, renderer and other global clocks',()=>{
 assert.equal(key(15),key(20));
 assert.equal(key(15,'B','v1','ep02-review'),key(20,'B','v1','ep02-review'));
 assert.notEqual(key(15),key(15,'C'));assert.notEqual(key(15),key(15,'B','v2'));
 assert.notEqual(key(15,'B','v1','unit2-05'),key(20,'B','v1','unit2-05'));
 assert.throws(()=>layout({totalFrames:5},[4,2],'v'));
});
test('Release guards compare the correct episode scope',()=>{
 assert.deepEqual(localInputs({'videos/unit1-01/a':1,'videos/unit1-02/b':2},'unit1-02'),{'videos/unit1-02/b':2});
 assert.throws(()=>encoding('bad'));
 assert.ok(encoding('cpu').filter.endsWith('fps=60'));
});

test('Mixed release rejects provenance drift and stale per-episode inputs',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'tv-origin-'));
 const inputs={'videos/unit1-01/script.json':'A','tools/render.mjs':'old'};
 const next={...inputs,'tools/render.mjs':'new'};
 try{
  fs.mkdirSync(root+'/1');
  archiveInputs(root,inputs);
  const legacy={mode:'legacy',id:'unit1-01',sha:'media',inputs:hash(JSON.stringify(inputs))};
  fs.writeFileSync(root+'/1/origin.json',JSON.stringify({mode:'reused',id:'unit1-01',sha:'media',origin:legacy}));
  fs.writeFileSync(root+'/1/probe.json',JSON.stringify({sha:'media'}));
  checkOrigin(root,1,next);
  const bad={...next,'videos/unit1-01/script.json':'B'};
  assert.throws(()=>checkOrigin(root,1,bad));
  await assert.rejects(stage({i:1,id:'unit1-01',inputs:bad,published:inputs,records:root,cache:root,allowReuse:true}),/Episode changed/);
  fs.writeFileSync(root+'/1/probe.json',JSON.stringify({sha:'replacement'}));
  assert.throws(()=>checkOrigin(root,1,next));
 }finally{fs.rmSync(root,{recursive:true,force:true})}
});

test('Absolute microsecond boundaries preserve 90 kHz PTS across 1,000 unequal shots',()=>{
 let f=0,us=0;
 for(let i=1;i<=1000;i++){
  const end=f+3721+i%7;
  us+=Math.round(Number(durationText(f,end))*1e6);
  assert.equal(Math.round(us*.09),end*1500);
  f=end;
 }
});
