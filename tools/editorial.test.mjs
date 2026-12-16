import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inspect} from './editorial.mjs';
import {drawCaption} from '../videos/_shared/caption.ts';
const read=f=>JSON.parse(fs.readFileSync('videos/ep01-review/'+f+'.json'));
test('EP01 checks caption text, spoken aliases, section titles and declared dependencies',()=>{
 const s=read('script'),p=read('editorial');
 assert.deepEqual(inspect(s,p),{errors:[],warnings:[]});
 for(const text of ['算一笔账','图中数字不代表显卡数量','先给你一个有点反常的选择','先交一个，还是先交齐','刚才赢的机器现在输了']){
  const draft=structuredClone(s);draft.segments[1].say=text;
  assert(inspect(draft,p).errors.length,text);
 }
 const draft=structuredClone(s);draft.segments[1].title='三份资料，合起来看同一个选择';
 assert(inspect(draft,p).errors.length);
 p.point.definition='未解释的术语';p.race.subject=['未提到的硬件'];
 assert.equal(inspect(s,p).errors.length,2);
});
test('Transparent canvas captions leave artwork intact and preserve the whole line',()=>{
 const seen=[];
 const c={save(){},restore(){},getImageData:()=>({data:[230,224,205]}),measureText:()=>({width:580}),fillText(...args){seen.push(args)}};
 drawCaption(c,'GPU 可以同时处理多个像素');
 assert.equal(c.fillStyle,'#111516');
 assert.deepEqual(seen,[['GPU 可以同时处理多个像素',960,1002,1740]]);
});

test('Unregistered topics and blank subject names block a changed script',()=>{
 const plan=read('editorial');
 plan.removed=plan.sum;
 plan.race.subject=[''];
 assert.equal(inspect(read('script'),plan).errors.length,2);
});
