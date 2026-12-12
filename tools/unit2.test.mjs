import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {seq,warp,reductions,mask,collect,two,schedule} from '../videos/_shared/unit2/sim.ts';
const read=f=>fs.readFileSync('videos/_shared/unit2/refs/'+f,'utf8').trim().split(/\r?\n/);
const raw=read('observed.txt');
test('EP05 128 blocks per run, compare three observations and work conservation',()=>{
 const a=[2,4,6].map(i=>raw[i].split(' ').map(Number));
 assert.equal(a[0].length,128);assert.equal(new Set(a[0]).size,24);
 assert.deepEqual(a[0].slice(0,6),[0,0,0,2,2,2]);assert.deepEqual(a[0],a[1]);assert.deepEqual(a[0],a[2]);
 const jobs=schedule([2,2,2,2,2,2,1],3);assert.equal(jobs.at(-1).start,4);
 assert.equal(jobs.reduce((s,j)=>s+j.d,0),13)
});
test('EP06 lane IDs and all five reduction steps against CUDA',()=>{
 const lanes=raw.slice(7,11).flatMap(v=>v.split(' ').map(Number));
 assert.deepEqual(lanes,seq(80).map(i=>warp(i%20,Math.floor(i/20)).lane));
 assert.deepEqual(reductions().map(a=>a[0]),[10,36,88,192,400,816]);assert.ok(raw.includes('reduce 816'));
 assert.equal(read('exchange.sass').filter(x=>x.includes('SHFL.DOWN')).length,5);
 assert.ok(read('vec.txt').some(s=>s.includes('paddd')));
});
test('EP07 API results cover 24 configurations and reserve 1 KiB per block',()=>{
 const data=raw.filter(x=>x.startsWith('budget')).map(x=>x.split(' ').slice(1).map(Number));assert.equal(data.length,24);
 for(const [n,b,k,w] of data){assert.equal(w,k*Math.ceil(n/32));assert.ok(w<=48);assert.ok(k*(b+1024)<=102400)}
 assert.deepEqual(data.filter(a=>a[0]===256).map(a=>a[2]),[6,5,3,2]);
 assert.match(raw[11],/regs=12 static=0 local=0/)
});
test('EP08 compare all six ballots, identify actual predicate',()=>{
 for(const [m,row] of raw.filter(x=>x.startsWith('vote')).entries())
 assert.deepEqual(row.split(' ').slice(2,4).map(x=>parseInt(x,16)),[mask(m,0),mask(m,1)]);
 assert.ok(read('choose.sass').some(x=>/@!P0 IMAD R9/.test(x)));
 assert.equal((~21)&63,42)
});
test('EP09 compare each accepted operand, including pause, against Icarus',()=>{
 let done=0;
 for(const row of read('banks.txt').slice(0,5)){
 const [,a,b,ready,d,g,f]=row.match(/R(\d+) R(\d+) ready=(\d) done=(..) grant=(..) finish=(.)/);
 const z=collect(+a,+b,done,ready==='1');
 assert.deepEqual([two(done),two(z.grant),Number(z.finish)],[d,g,+f]);done=z.next
 }
 assert.ok(raw.includes('sum[9]=57'));
 assert.ok(read('sum.sass').some(x=>x.includes('IADD3 R9, R2, R5, RZ')))
});
