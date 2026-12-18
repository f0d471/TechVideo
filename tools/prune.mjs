// Only retire machine-generated shot entries. Never traverse links or touch backup/audio/source folders.
import fs from 'node:fs';
import path from 'node:path';
const apply=process.argv.includes('--apply');
const keep=new Set();
const read=f=>JSON.parse(fs.readFileSync(f));
const root='.cache/shots';
const age=30*24*3600*1000;
for(const p of ['releases/Unit0?/?/origin.json','.cache/Unit0?/?/{film,preview}/performance.json','.cache/ep*-review/*/{film,preview}/performance.json']){
 for(const f of fs.globSync(p)){
  const meta=read(f);
  for(const s of (meta.origin??meta).shots??[])keep.add(s.id);
 }
}
let bytes=0,count=0;
const safe=d=>fs.realpathSync(d)===path.resolve(d)&&!fs.lstatSync(d).isSymbolicLink();
if(fs.existsSync(root)&&safe(root))for(const episode of fs.readdirSync(root)){
 if(!/^(?:unit[12]-0[1-9]|ep\d{2}-review)$/.test(episode))continue;
 const dir=root+'/'+episode;
 if(!safe(dir))continue;
 for(const id of fs.readdirSync(dir)){
  if(!/^[a-f0-9]{64}$/.test(id)||keep.has(id))continue;
  const target=dir+'/'+id;
  if(!safe(target)||!fs.statSync(target).isDirectory())continue;
  const files=fs.readdirSync(target);
  if(!files.every(f=>/^(?:(?:\d+\.jpg|[a-f0-9]{64}\.mp4)(?:\.sha)?|timing\.ffconcat)$/.test(f)))continue;
  const entries=files.map(f=>target+'/'+f);
  if(!entries.every(f=>safe(f)&&fs.statSync(f).isFile()&&Date.now()-fs.statSync(f).mtimeMs>age))continue;
  if(Date.now()-fs.statSync(target).mtimeMs<age)continue;
  bytes+=entries.reduce((n,f)=>n+fs.statSync(f).size,0);
  console.log(apply?'retiring':'candidate',target);
  count++;
  if(apply){
   for(const f of entries)fs.unlinkSync(f);
   fs.rmdirSync(target);
  }
 }
}
console.log({apply,count,bytes,protected:keep.size});
