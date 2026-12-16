// Read-only validation. Run from the project root, with --local for the original archive.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(p,'utf8');
const local=process.argv.includes('--local');
const archive=process.env.TECHVIDEO_GPU_ARCHIVE||'../Raw/AI_Infra/GPU_Architecture';
const doc='docs/knowledge/';
const rows=file=>read(file).split(/\r?\n/).filter(l=>/^\| \d{2}(,\d{2})* \|/.test(l)).map(l=>l.split('|').slice(1,-1).map(v=>v.trim()));
const course=rows('docs/curriculum.md');
assert.equal(course.length,67);
const groups=read('docs/curriculum.md').split(/^### \d{2}　/m).slice(1);
assert.deepEqual(groups.map(g=>g.match(/^\| \d\d \|/gm)?.length),[4,5,9,5,5,5,7,4,5,5,8,5]);
const ids=new Set(),covered=new Set();
for(const [i,row] of course.entries()){
 const [ep,,deps]=row;
 assert.equal(row.length,9,ep);
 assert.ok(row.every(Boolean),ep);
 assert.equal(ep,String(i+1).padStart(2,'0'));
 if(!i)assert.equal(deps,'—');
 else for(const dep of deps.split(','))assert.ok(ids.has(dep),ep+' needs earlier EP '+dep);
 ids.add(ep);
}
assert.equal(new Set(course.map(r=>r[6])).size,course.length,'Duplicate core question');
for(const r of course)assert.ok(r[6].endsWith('？'),r[0]);
function mark(ep){assert.ok(ids.has(ep),ep);covered.add(ep)}
const files=JSON.parse(read(doc+'inventory.json'));
assert.equal(new Set(files.map(r=>r.id)).size,files.length);
assert.equal(new Set(files.map(r=>r.file)).size,files.length);
for(const r of files){
 r.episodes.forEach(mark);
 assert.ok(r.section&&/^[a-f0-9]{64}$/.test(r.sha256),r.id);
 assert.ok(read(doc+'sources.md').includes('('+ '../../../Raw/AI_Infra/GPU_Architecture/'+r.file+')'),r.file);
 if(local){
  const file=path.join(archive,r.file);
  assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),r.sha256,r.file);
 }
}
if(local){
 const dir=path.resolve(archive,'05_open_rtl/vortex');
 const head=execFileSync('git',['-c','safe.directory='+dir.replaceAll('\\','/'),'-C',dir,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
 assert.equal(head,read(doc+'lab.md').match(/[a-f0-9]{40}/)[0],'Vortex revision');
}
const matrix=read(doc+'matrix.md').split(/\r?\n/).filter(l=>/^\| S\d+ \|/.test(l)).map(l=>l.split('|').slice(1,-1).map(x=>x.trim()));
assert.deepEqual(matrix.map(r=>r[0]),files.map(r=>r.id),'Source coverage missing or duplicated');
for(const [i,r] of matrix.entries()){
 assert.ok(r.length===7&&r.every(Boolean)&&files[i].episodes.includes(r[1]),r[0]);
 if(r[2]!=='—')for(const ep of r[2].split(','))assert(ids.has(ep)&&ep!==r[1],r[0]+' invalid handoff');
}
const labs=rows(doc+'lab.md');
for(const [eps,rtl,test,goal] of labs){
 eps.split(',').forEach(mark);
 assert.ok(goal);
 if(local){
  const root=path.join(archive,'05_open_rtl/vortex');
  const name=x=>x.match(/^\[([^\]]+)\]/)[1];
  for(const entry of ['hw/rtl/'+name(rtl),'tests/regression/'+name(test)+'/Makefile'])
    assert.ok(fs.existsSync(path.join(root,entry)),entry);
 }
}
assert.deepEqual(covered,ids);
const bridges=rows(doc+'bridges.md').filter(row=>row.length===4);
assert.equal(bridges.length,9);
for(const [i,[ep,key]] of bridges.entries()){
 assert.equal(+ep,i+1);
 const dir='videos/unit'+(i<4?1:2)+'-'+ep+'/';
 const segs=file=>JSON.parse(read(dir+file)).segments;
 for(const f of ['script.json','build/manifest.json']){
  const list=segs(f);
  assert.equal(list.filter(s=>s.id===key).length,1,ep+' '+key);
  assert.equal(new Set(list.map(s=>s.id)).size,list.length,'Duplicate published chapter');
 }
}
console.log({units:groups.length,episodes:ids.size,bridges:bridges.length,sourceRecords:files.length,rtlPairs:labs.length,local});

let linkCount=0;
for(const file of ['AGENTS.md','README.md','videos/README.md',...fs.globSync('docs/**/*.{md,html}')]){
 const html=file.endsWith('.html');
 const pattern=html?/href="([^"]+)"/g:/\]\(([^)]+)\)/g;
 for(const [,href] of read(file).matchAll(pattern)){
  if(/^(#|https?:|data:)/.test(href))continue;
  const target=path.resolve(path.dirname(file),decodeURIComponent(href.split('#')[0]));
  const raw=path.resolve('../Raw/AI_Infra/GPU_Architecture');
  if(!local&&(target.startsWith(raw)||target.startsWith(path.resolve('out')+path.sep)))continue;
  const resolved=target.startsWith(raw)?path.resolve(archive,path.relative(raw,target)):target;
  assert.ok(fs.existsSync(resolved),file+' missing '+href);
  linkCount++;
 }
}
console.log('Local document links checked:',linkCount);
