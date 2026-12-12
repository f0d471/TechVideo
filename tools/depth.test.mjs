import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {budget,trace,units,depthWeight,memorySegments,ringOffset} from '../videos/_shared/unit1/depth/sim.ts';
import {samples} from '../videos/_shared/unit1/depth/series.ts';
test('EP01 stall, carry, break-even and warp counts',()=>{
 assert.deepEqual(trace.map(x=>[x.sum,x.n]),[[10,1],[10,1],[21,2],[32,3]]);
 assert.ok(Math.abs(budget(8/9)[0]-budget(8/9)[1])<1e-10);
 assert.deepEqual([32,48,96].map(x=>units(x)),[3,4,3]);
 assert.equal(Math.fround(2**24+1),2**24)
});
test('EP02 perspective, edge increments and occupancy limits',()=>{
 assert.equal(depthWeight(.75),.5);
 for(let x=0;x<7;x++)assert.equal(4*3-2*(x+1),4*3-2*x-2);
 assert.deepEqual([64,65].map(n=>Math.floor(65536/(256*n))),[4,3]);
});
test('EP03 load sectors and three file experiments',()=>{
 assert.deepEqual([[1,0],[1,1],[8,0]].map(args=>new Set(memorySegments(...args)).size),[4,5,32]);
 const raw=fs.readFileSync('videos/_shared/unit1/depth/images.txt','utf8');
 assert.equal(raw.match(/GPU 3/g).length,3);
 assert.equal(raw.match(/^PTX file/gm).length,2);
 assert.equal(raw.match(/^ELF file/gm).length,4)
});
test('EP04 Vortex byte counters and 198 timed GPU runs',()=>{
 assert.deepEqual([7,8,1023,1024].map(ringOffset),[448,512,65472,0]);
 const raw=fs.readFileSync('videos/_shared/unit1/depth/samples.txt','utf8').trim().split(/\r?\n/);
 assert.deepEqual(samples,raw.filter(x=>x.startsWith('sample')).map(x=>x.split(' ').slice(1).map(Number)));
 assert.equal(samples.length,198);
 for(const n of [40000,4000000])for(const k of [1,4,8])for(const p of [0,1,2]){
 const rows=samples.filter(a=>a[0]===n&&a[1]===k&&a[2]===p);
 assert.equal(rows.length,11);assert.ok(rows.every(x=>x[5]===19+38*k));
 const v=rows.map(x=>x[4]).sort((a,b)=>a-b)[5];
 assert.ok(raw.includes(['median',n,k,p,v.toFixed(6)].join(' ')))
 }
});
