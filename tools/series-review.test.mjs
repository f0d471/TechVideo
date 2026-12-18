import {inspect} from './editorial.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {mixAt,decodeAdd,atIndex,transferBytes,copyAt} from '../videos/_shared/review/flow.ts';
import {design} from './series-design.mjs';
const read=f=>fs.readFileSync(f,'utf8');
const json=f=>JSON.parse(read(f));
test('EP02 oriented area, coverage, perspective correction and ordered blending',()=>{
 assert.deepEqual(mixAt(1,1).areas,[4,2,2]);
 assert.deepEqual(mixAt(1,1).w,[.5,.25,.25]);
 assert(!mixAt(3,2).inside);
 for(let y=0;y<5;y++)for(let x=0;x<5;x++){
  const E=(x,y)=>4*y-2*x;
  assert.equal(E(x+1,y),E(x,y)-2);assert.equal(E(x,y+1),E(x,y)+4);
 }
 const u=.75/3;assert.equal(u/(u+.25),.5);
 const over=(a,b)=>a.map((v,k)=>.5*(v+b[k]));
 const r=[1,0,0],b=[0,0,1],black=[0,0,0];
 assert.deepEqual(over(over(black,r),b),[.25,0,.5]);
 assert.deepEqual(over(over(black,b),r),[.5,0,.25]);
});
test('EP03 instruction fields and side effects agree with replay and real disassemblies',()=>{
 const folder='videos/unit1-03/model/refs/01b-v2/';
 assert.match(read(folder+'objdump.txt'),/01 d0\s+add\s+eax,edx/);
 assert.match(read(folder+'objdump-O2.txt'),/lea\s+eax,/);
 assert.deepEqual(decodeAdd(208,19,38),{to:0,src:2,mod:3,eax:57,edx:38,cf:false,zf:false});
 assert.equal(decodeAdd(194,10,20).edx,30);
 const flags=decodeAdd(208,0xffffffff,1);assert(flags.cf&&flags.zf);
 assert.throws(()=>decodeAdd(0,1,2));
 for(const file of ['cuobjdump','nvdisasm'])assert.match(read(folder+file+'.txt'),/IADD3 R7, R0, R7, RZ/);
 const listing=read('videos/unit1-04/model/refs/observed.sass.txt');
 assert.match(listing,/@P0 EXIT[\s\S]+LDG.E R4[\s\S]+IADD3 R9, R4, R3, RZ[\s\S]+STG.E \[R6.64\], R9/);
 assert.equal(atIndex(9).offset,36);assert(!atIndex(10).active);
});
test('EP04 byte range and guard values match the local CUDA driver run',()=>{
 const log=read('docs/production/series-lab.txt');
 for(let n=36;n<=40;n++)assert(log.includes('D2H '+n+' B: '+copyAt(n)));
 assert.equal(copyAt(48),'00000039');assert.throws(()=>copyAt(49));
 assert(log.includes('01 D0: EAX=57 EDX=38'));assert(log.includes('add_gpu(10,20)=30'));
 assert(log.includes('54, 57, 4294967295, 4294967295]'));
});
test('EP04 18 scan medians and 2 original medians use separate runs',()=>{
 const rows=read('videos/_shared/unit1/depth/samples.txt').trim().split(/\r?\n/).map(s=>s.split(' '));
 const med=rows.filter(r=>r[0]==='median');assert.equal(med.length,18);
 for(const [,n,k,m,time] of med){
 const set=rows.filter(r=>r[0]==='sample'&&r[1]===n&&r[2]===k&&r[3]===m);
 assert.equal(set.length,11);assert(set.every(r=>+r[6]===19+38*Number(k)));
 assert.equal(set.map(r=>+r[5]).sort((a,b)=>a-b)[5],+time)
 }
 const log=read('videos/unit1-04/model/refs/measured.txt').split(/\r?\n/);
 const times=['roundtrip','resident'].map(name=>log.filter(s=>s.includes(' '+name+' ')).map(r=>+r.split(' ')[2]).sort((a,b)=>a-b)[5]);
 assert.deepEqual(times,[35.9654,5.8172]);
 assert.deepEqual([0,1,2].map(m=>transferBytes(4e6,8,m)/1e6),[384,272,48]);
});
test('review scripts use aligned clauses and one continuous sequence per branch',()=>{
 for(const i of [2,3,4]){
 const dir='videos/ep0'+i+'-review/',m=json(dir+'build/manifest.json'),s=json(dir+'script.json');
 assert.equal(json(dir+'build/audio_qa.json').warningCount,0);
 assert.deepEqual(s.segments.slice(1,3).map(x=>x.id),['sources','route'+i]);assert.equal(m.fps,60);
 let frame=0;
 for(const [j,c] of m.segments.entries()){
 assert.equal(c.startFrame,frame);frame+=c.durationFrames;assert(c.words.length);
 const times=[c.startFrame,...Object.keys(s.segments[j].cues).map(k=>m.cues[k]),frame];
 for(let k=1;k<times.length;k++)assert(times[k]-times[k-1]>=60,c.id);
 for(const [k,p] of c.captions.entries()){
 assert(p.startFrame>=c.startFrame&&p.endFrame<=frame&&p.endFrame>p.startFrame);
 if(k)assert.equal(p.startFrame,c.captions[k-1].endFrame);
 }
 }
 assert.equal(frame,m.totalFrames);
 assert.equal(design[i].branches[0][0],m.segments[0].id);
 }
});
test('offline chapter navigation and three lab controls work without service calls',()=>{
 for(const ep of [2,3,4]){
 const el=()=>({children:[],get firstChild(){return this.children[0]},classList:{toggle(){}},append(...a){this.children.push(...a)},querySelector(){return this.output??=el()}});
 const elems={};const getElementById=k=>elems[k]??=el();
 const doc={getElementById,createElement:el};
 assert.equal(read('tools/series-screening.html').split('@EP@').length,2);
 const js=read('tools/series-screening.html').split('<script>')[1].split('</script>')[0].replace('@EP@',ep).replace('/*CHAPTERS*/',JSON.stringify([{title:'主题',start:0},{title:'资料来源',start:48}]));
 vm.runInNewContext(js,{document:doc},{timeout:2000});
 assert.equal(elems.srt.href,'EP0'+ep+'.srt');elems.list.children[1].onclick();assert.equal(elems.v.currentTime,48);
 if(ep===2)for(const n of [12,4,8,0,16]){
  elems.vertexJobs.value=n;elems.vertexJobs.oninput();
  assert(elems.rounds.textContent.includes('分区用 '+(n===8?2:n%16?3:4)+' 拍，共享用 2 拍'));
 }
 if(ep===2)assert(elems.lab.output.textContent.includes('0.500 / 0.250 / 0.250'));
 if(ep===3){
 elems.a.valueAsNumber=10;elems.b.valueAsNumber=20;elems.mod.selectedIndex=1;elems.lab.oninput();
 assert(elems.lab.output.textContent.includes('EDX = 30'));
 elems.mod.selectedIndex=0;elems.b.valueAsNumber=1;
 for(const a of [0x7fffffff,0xffffffff]){
  elems.a.valueAsNumber=a;elems.lab.oninput();
  const flags=addOne(a);
  for(const name of ['cf','zf','of'])assert(elems.lab.output.textContent.includes(name.toUpperCase()+' = '+flags[name]));
 }
 }
 if(ep===4){
 for(let n=36;n<=40;n++){elems.bytes.value=n;elems.phase.selectedIndex=0;elems.lab.oninput();assert(elems.lab.output.textContent.includes(copyAt(n)))}
 }
 }
});

test('a term used before its explanation fails even when the original segment is retained',()=>{
 const draft=json('videos/ep03-review/script.json');
 draft.segments[0].text+='读谓词。';
 assert(inspect(draft,null).errors.some(s=>s.includes('谓词')));
});

import {memoryWord,addOne,edgeStep,arithmeticRuns} from '../videos/_shared/review/labState.ts';

test('Review teaching states agree with independent CPU and GPU runs',()=>{
 const log=read('docs/production/series-lab.txt');
 for(const n of [0xffffffff,0x7fffffff]){
  const {value,cf,zf,of}=addOne(n);
  const hex=x=>x.toString(16).toUpperCase().padStart(8,'0');
  assert(log.includes(hex(n)+' + 1 = '+hex(value)+' CF='+cf+' ZF='+zf+' OF='+of));
 }
 for(let n=36;n<=40;n++){
  const state=memoryWord(n);
  assert.equal(state.hex,copyAt(n));
  assert.equal([...state.bytes].reverse().join(''),state.hex);
  assert(log.includes('D2H '+n+' B: '+state.hex));
 }
 for(let n=1;n<6;n++)assert.equal(edgeStep(n-1).D,edgeStep(n).Q);
});
test('Build provenance binds the instruction and store to one disassembly',()=>{
 for(const [i,run] of arithmeticRuns.entries()){
  const base=i?'videos/unit1-04/model/refs/':'videos/unit1-03/model/refs/01b-v2/';
  assert(fs.existsSync(base+run.source));
  const listing=read(base+(i?'observed.sass.txt':'nvdisasm.txt'));
  const pos=listing.indexOf(run.op);
  assert(pos>=0&&listing.indexOf(run.write)>pos);
  assert(listing.slice(pos-50,pos).toUpperCase().includes(run.at));
 }
});
test('Shortening a script must preserve conditions and in-film evidence',()=>{
 for(const [i,id] of [[2,'tensor'],[3,'twoBuilds'],[4,'partial']]){
  const dir='videos/ep0'+i+'-review/',script=json(dir+'script.json');
  assert.deepEqual(inspect(script,json(dir+'editorial.json')).errors,[]);
  script.segments=script.segments.filter(x=>x.id!==id);
  assert(inspect(script,null).errors.some(x=>x.includes(id)));
  for(const s of json(dir+'build/manifest.json').segments)for(const c of s.captions){
   assert(c.text.length<=36&&c.endFrame-c.startFrame<=450,s.id+' '+c.text);
  }
 }
});

import {course} from './course-map.mjs';
test('Unit 1 openings identify the topic, evidence and map, without episode handoffs',()=>{
 for(const item of course[0].items){
  const dir='videos/ep'+item.ep+'-review/',script=json(dir+'script.json');
  assert.equal(script.title,item.title);
  assert.deepEqual(script.segments.slice(0,3).map(s=>s.title),[item.title,'资料来源','本集内容']);
  assert(json(dir+'build/manifest.json').segments[0].captions[0].startFrame>=210);
  for(const [k,v,rx] of [['pauseBeforeSec',undefined,/封面/],['text','下一集。',/跨集/],['say','一行行',/多音字/]]){
   const draft=structuredClone(script);
   draft.segments[0][k]=v;
   assert(inspect(draft,null).errors.some(e=>rx.test(e)));
  }
  script.segments.splice(1,1);
  assert(inspect(script,null).errors.some(e=>e.includes('独立展示')));
 }
});
test('Graphics derivations have a retained lesson and an explicit owner',()=>{
 const saved=json('docs/production/graphics-lab.json'),live=json('videos/ep02-review/script.json').segments;
 assert.equal(new Set(saved.map(s=>s.id)).size,11);
 for(const s of saved){
  assert(!live.some(t=>t.id===s.id));
  assert(s.plan&&s.text.length>100&&Object.keys(s.cues).length);
  assert.equal(s.owner,({perspective:42,depthtest:43})[s.id]??41);
 }
});
test('EP03 linked call and addition match the compiled example',()=>{
 const trace=read('videos/ep03-review/experiment/trace.txt');
 assert.match(trace,/01 d0\s+add\s+eax,edx/);
 const [,pc,off,dest]=trace.match(/([a-f0-9]+):\s+e8 (..) 00 00 00\s+call\s+([a-f0-9]+) <add/);
 assert.equal(parseInt(pc,16)+5+parseInt(off,16),parseInt(dest,16));
 assert.equal(trace.trim().split('\n').at(-1),'30');
});
