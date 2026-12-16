import test from 'node:test';
import assert from 'node:assert/strict';
import {course,select,parseCourse} from './course-map.mjs';
import {readFileSync} from 'node:fs';
const text=readFileSync('docs/curriculum.md','utf8');
test('Course routes every episode exactly once, including two-digit units',()=>{
 const items=course.flatMap(g=>g.items);
 assert.equal(items.length,67);
 assert.equal(new Set(items.map(e=>e.id)).size,67);
 for(const e of items)assert.deepEqual(select(e.unit,+e.ep).items,[e]);
 assert.equal(select(3,10).items[0].id,'unit3-10');
 assert.equal(select(12,67).items[0].id,'unit12-67');
 assert.throws(()=>select(2,10));
 assert.throws(()=>select(0));
 assert.throws(()=>parseCourse(text.replace('| 03,09 |','| 67 |')));
});
test('Teaching trace distinguishes bytes from command slots',()=>{
 const html=readFileSync('tools/unit1-study.html','utf8');
 assert.match(html,/7 → 8 对应字节偏移 448 → 512/);
 assert.match(html,/\[512,448,'队列空'\],\[512,512,'可取命令'\]/);
});
