import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pixels,prefix,tree,completion,price,transfer} from '../videos/ep01-review/model.ts';
import {course} from './course-map.mjs';
const script=JSON.parse(fs.readFileSync('videos/ep01-review/script.json','utf8'));
const chapters=script.segments;
const add=a=>a.reduce((x,y)=>x+y,0);
test('Review: one question, evidence and five guiding questions before mechanisms',()=>{
 assert.deepEqual(chapters.slice(0,3).map(s=>s.id),['question','books','route']);
 assert.ok(chapters.at(-1).text.includes('三个顶点'));
 const draft=fs.readFileSync('docs/production/EP01-narration.md','utf8').replaceAll(/\s/g,'');
 for(const s of chapters){
  assert.ok(draft.includes(s.text.replaceAll(/\s/g,'')),s.id);
  assert.doesNotMatch(s.text,/直觉|第一性原理|主干|节点|核心矛盾|第.{1,6}页|原资料/);
  let last=0;for(const v of Object.values(s.cues)){const pos=s.text.indexOf(v);assert.ok(pos>last&&pos===s.text.lastIndexOf(v),v);last=pos}
 }
});
test('Trace the ten samples through both schedules, changing only dependency',()=>{
 assert.equal(pixels[9]+10,29);assert.equal(prefix.at(-1),145);
 assert.deepEqual(tree.map(row=>row.length),[10,5,3,2,1]);
 assert.ok(tree.every(a=>add(a)===145));
 assert.deepEqual([completion(10,1,1),completion(10,4,2),completion(10,4,2,true)],[10,6,20]);
});
test('Fixed budget reverses the ranking; batching changes the offload choice',()=>{
 for(const [p,a,b] of [[.8,.25,.20],[.96,.10,.14],[8/9,1/6,1/6]]){
  assert.ok(Math.abs(add(price(p,1))-a)<1e-10);
  assert.ok(Math.abs(add(price(p,4))-b)<1e-10);
 }
 assert.deepEqual([add(transfer(1)),add(transfer(10)),add(transfer(1,true))],[5,32,3]);
});
test('Course: each question has a scope and explicit handoff',()=>{
 const all=course.flatMap(g=>g.items);
 assert.equal(new Set(all.map(e=>e.question)).size,67);
 for(const e of all){
  assert.ok(e.story.length>8&&e.handoff.length>5);
  for(const [,n] of e.handoff.matchAll(/\b(\d\d)\b/g))assert(all.some(f=>f.ep===n));
 }
});
