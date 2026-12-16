// Isolated pipeline check. Test media live only inside this unique working directory.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {seal,publish,preflight} from './course-publish.mjs';
const root=process.cwd();
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'techvideo-course-'));
const save=(p,d)=>fs.writeFileSync(p,JSON.stringify(d));
try{
 for(const f of ['tools','videos/_template','videos/registry.ts','videos/README.md','docs/curriculum.md','package-lock.json','remotion.config.js']){
  const dest=path.join(tmp,f);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.cpSync(f,dest,{recursive:true,filter:s=>!s.endsWith('.local.json')});
 }
 process.chdir(tmp);
 const items=[{id:'unit3-10'},{id:'unit3-11'}];
 for(const {id} of items){
  execFileSync(process.execPath,['tools/course.mjs','3','new',id.slice(-2)]);
  assert.ok(fs.readFileSync('videos/registry.ts','utf8').includes(id+'/Video'));
  const dir='videos/'+id;
  const file='out/'+id+'/'+id+'.mp4';
  fs.mkdirSync('out/'+id,{recursive:true});
  fs.mkdirSync(dir+'/audio');
  execFileSync('ffmpeg',['-v','error','-nostdin','-f','lavfi','-i','sine=d=0.5:r=48000',dir+'/audio/s.wav']);
  execFileSync('ffmpeg',['-v','error','-nostdin','-f','lavfi','-i','color=c=white:s=1920x1080:d=0.5:r=60','-i',dir+'/audio/s.wav','-c:v','libx264','-preset','ultrafast','-c:a','aac',file]);
  save(dir+'/script.json',{id,segments:[{id:'s',text:'检查'}]});
  save(dir+'/build/audio_qa.json',{warningCount:0});
  save(dir+'/build/manifest.json',{id,fps:60,totalFrames:30,segments:[{id:'s',title:'检查',startFrame:0,durationFrames:30,audio:id+'/audio/s.wav',captions:[{text:'检查',startFrame:1,endFrame:28}]}]});
  preflight(id);
  await seal(id);
 }
 const group={items,label:'Unit03'};
 await publish(group);
 const info=JSON.parse(fs.readFileSync('out/Unit03/release.json'));
 assert.equal(info.frames,60);
 assert.equal(info.chapters[1].start,30);
 assert.match(fs.readFileSync('out/Unit03/Unit03.srt','utf8'),/00:00:00,517/);
 await assert.rejects(publish(group),/already exists/);
 fs.appendFileSync('videos/unit3-10/Video.tsx','\n');
 await assert.rejects(publish({...group,label:'UnitTest'}),/Re-render changed episode/);
 console.log('Isolated EP10/11 registration, subtitle offsets, chapter concat, stale input and overwrite checks passed.');
}finally{
 process.chdir(root);
 if(path.dirname(tmp)===os.tmpdir()&&path.basename(tmp).startsWith('techvideo-course-'))fs.rmSync(tmp,{recursive:true,force:true});
}
