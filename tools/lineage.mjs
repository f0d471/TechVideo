import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {hash} from './shots.mjs';
const read=f=>JSON.parse(fs.readFileSync(f));
export async function verifyMovie(probe){
 const digest=createHash('sha256');
 for await(const chunk of fs.createReadStream(probe.file))digest.update(chunk);
 assert.equal(digest.digest('hex'),probe.sha,'Movie changed: '+probe.file);
}
export function localInputs(inputs,id){
 return Object.fromEntries(Object.entries(inputs).filter(([k])=>k.startsWith('videos/'+id+'/')));
}
export async function stage({i,id,inputs,published,records,cache,allowReuse,run}){
 const dir=cache+'/'+i,saved=records+'/'+i;
 if(!allowReuse){
  assert.deepEqual(read(dir+'/inputs.json'),inputs,'Stale build '+id);
  const probe=read(dir+'/probe.json');
  await verifyMovie(probe);
  const receipt=read(dir+'/streams.json');
  for(const [name,sha] of Object.entries(receipt))await verifyMovie({file:dir+'/'+name,sha});
  const perf=read(dir+'/film/performance.json');
  assert.ok(perf.shots?.length&&perf.profile);
  return {id,mode:'built',sha:probe.sha,renderer:perf.seed,encoder:perf.profile,shots:perf.shots,inputs:hash(JSON.stringify(inputs))};
 }
 const probe=read(saved+'/probe.json');
 assert.deepEqual(localInputs(inputs,id),localInputs(published,id),'Episode changed '+id);
 await verifyMovie(probe);
 const source=fs.existsSync(saved+'/origin.json')?read(saved+'/origin.json'):
  {id,mode:'legacy',sha:probe.sha,inputs:hash(JSON.stringify(published)),scope:'unit snapshot; exact original build revision unverified'};
 assert.equal(source.id,id);
 assert.equal(source.sha,probe.sha);
 fs.mkdirSync(dir+'/film',{recursive:true});
 execFileSync('ffmpeg',['-nostdin','-v','error','-y','-i',probe.file,'-map','0:v:0','-map_chapters','-1','-c:v','copy',dir+'/picture.mp4']);
 run('sound',i,'--pcm-only');
 fs.copyFileSync(saved+'/schedule.json',dir+'/film/schedule.json');
 fs.copyFileSync(saved+'/probe.json',dir+'/probe.json');
 // A reused clip has no fresh build receipt. Never replace it with today's source fingerprint.
 if(fs.existsSync(dir+'/inputs.json'))fs.unlinkSync(dir+'/inputs.json');
 return {id,mode:'reused',sha:probe.sha,origin:source.origin??source};
}
export function archiveInputs(records,inputs){
 const dest=records+'/snapshots/'+hash(JSON.stringify(inputs))+'.json';
 fs.mkdirSync(records+'/snapshots',{recursive:true});
 if(!fs.existsSync(dest))fs.writeFileSync(dest,JSON.stringify(inputs,null,2)+'\n');
 else assert.deepEqual(read(dest),inputs);
}
export function checkOrigin(records,slot,inputs){
 const root=records+'/'+slot;
 if(!fs.existsSync(root+'/origin.json'))return;
 const item=read(root+'/origin.json'),source=item.origin??item;
 const snap=source.inputs===hash(JSON.stringify(inputs))?inputs:read(records+'/snapshots/'+source.inputs+'.json');
 assert.equal(hash(JSON.stringify(snap)),source.inputs);
 assert.equal(source.sha,read(root+'/probe.json').sha);
 assert.equal(item.sha,source.sha);
 assert.equal(source.id,item.id);
 assert.deepEqual(localInputs(snap,item.id),localInputs(inputs,item.id));
}
